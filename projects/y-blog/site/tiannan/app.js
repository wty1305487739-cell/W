(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const atlas=$('atlas'),stage=$('scene-stage'),camera=$('scene-camera'),nativeMap=$('native-map');
  const view=$('realm-view'),flight=$('flight'),content=$('realm-content'),tip=$('map-tooltip');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const realms=window.REALMS, buttons=new Map(), decoded=new Map(), imageCache=new Map();
  const JOURNEY_MS=12000;
  let current=null,pending=null,cleanup=null,busy=false,epoch=0,anims=[],geometry=null,touchSelected=null,journeyMode='in',motionFrame=0,proxyReady=false,motionCancel=null;
  const clouds=window.CloudVolume?.create($('volume-clouds'));
  $('volume-clouds').dataset.renderer=clouds?.ready?'webgl-volume':'unavailable';
  let mapPan={x:0,y:0},pointerStart=null,dragged=false;

  function preload(realm){
    if(decoded.has(realm.id))return decoded.get(realm.id);
    const p=new Promise(resolve=>{const im=new Image();imageCache.set(realm.id,im);const timeout=setTimeout(()=>{decoded.delete(realm.id);resolve(false)},7000);im.onload=async()=>{clearTimeout(timeout);try{await im.decode()}catch(_){}resolve(true)};im.onerror=()=>{clearTimeout(timeout);decoded.delete(realm.id);resolve(false)};im.src=realm.art});
    decoded.set(realm.id,p);return p;
  }
  function layout(){
    const w=innerWidth,h=innerHeight;
    // Keep the entire map inside a phone viewport, while the foreground extends below it.
    const scale=w<650?Math.min(h/1120,(w-45)/505):Math.max(w/1405,h/1120);
    const sw=1405*scale,sh=1120*scale;
    const left=(w-sw)/2+mapPan.x,top=(h-sh)/2+mapPan.y;
    Object.assign(stage.style,{left:`${left}px`,top:`${top}px`,width:`${sw}px`,height:`${sh}px`});
    geometry=AtlasProjective.rectToQuad(3840,2160,[[234,179],[1141,178],[1213,688],[190,689]].map(([x,y])=>[x*scale,y*scale]));
    nativeMap.style.transform=geometry.css;
    // Source-space button sizes compensate for the projected map scale.
    for(const r of realms){
      const b=buttons.get(r.id),bw=Math.max(170,44/scale*4),bh=Math.max(200,45/scale*4);
      b.style.width=`${bw}px`;b.style.height=`${bh}px`;
      // Clip overlapping hit areas at their nearest-place boundary.
      let polygon=[[-bw/2,-bh/2],[bw/2,-bh/2],[bw/2,bh/2],[-bw/2,bh/2]];
      const px=r.x*38.4,py=r.y*21.6;
      for(const other of realms){if(other===r)continue;const dx=other.x*38.4-px,dy=other.y*21.6-py,limit=(dx*dx+dy*dy)/2;const next=[];
        for(let i=0;i<polygon.length;i++){const a=polygon[i],c=polygon[(i+1)%polygon.length],av=a[0]*dx+a[1]*dy-limit,cv=c[0]*dx+c[1]*dy-limit;
          if(av<=0)next.push(a);if((av<=0)!==(cv<=0)){const t=av/(av-cv);next.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t])}}
        polygon=next;
      }
      b.style.clipPath=`polygon(${polygon.map(([x,y])=>`${(x+bw/2)/bw*100}% ${(y+bh/2)/bh*100}%`).join(',')})`;
    }
    hideTip();
  }
  function showTip(r,b){
    if(busy)return;
    const box=b.getBoundingClientRect();
    $('tooltip-name').textContent=r.name;$('tooltip-label').textContent=r.label;
    tip.dataset.realm=r.id;
    tip.style.setProperty('--gate-accent',r.accent);
    tip.hidden=false;
    const bounds=tip.getBoundingClientRect(),margin=16,gap=12;
    const center=box.x+box.width/2;
    const x=Math.max(margin,Math.min(innerWidth-bounds.width-margin,center-bounds.width/2));
    const above=box.y-bounds.height-gap;
    const top=above>=margin?above:Math.min(innerHeight-bounds.height-margin,box.bottom+gap);
    tip.dataset.side=above>=margin?'above':'below';
    tip.style.setProperty('--tip-arrow-x',`${Math.max(22,Math.min(bounds.width-22,center-x))}px`);
    tip.style.left=`${x}px`;tip.style.top=`${Math.max(margin,top)}px`;
    preload(r);
  }
  function hideTip(){tip.hidden=true}
  for(const r of realms){
    const b=document.createElement('button');b.type='button';b.className='map-gate';b.dataset.realm=r.id;
    b.style.left=`${r.x}%`;b.style.top=`${r.y}%`;b.setAttribute('aria-label',`${r.name} · ${r.label}`);b.setAttribute('aria-describedby','map-tooltip');
    b.addEventListener('pointerenter',()=>showTip(r,b));b.addEventListener('pointerleave',()=>{if(touchSelected!==r.id)hideTip()});
    b.addEventListener('focus',()=>showTip(r,b));b.addEventListener('blur',hideTip);
    b.addEventListener('click',e=>{if(dragged){e.preventDefault();return}if(e.pointerType==='touch'&&touchSelected!==r.id){touchSelected=r.id;showTip(r,b);return}navigate(r)});
    $('realm-hotspots').append(b);buttons.set(r.id,b);
  }
  // A small, deterministic speed-line field. It conveys motion without a render loop.
  for(let i=0;i<30;i++){
    const angle=i/30*Math.PI*2, c=Math.cos(angle),s=Math.sin(angle);
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d',`M ${500+c*210} ${290+s*145} L ${500+c*790} ${290+s*560}`);
    p.style.animationDelay=`${-i*.031}s`;$('flight-streams').append(p);
  }
  function animate(el,keyframes,options){
    const a=el.animate(keyframes,{fill:'forwards',...options});anims.push(a);return a.finished.catch(()=>{});
  }
  function clearAnimations(){if(motionFrame)cancelAnimationFrame(motionFrame);motionFrame=0;if(motionCancel){motionCancel();motionCancel=null}for(const a of anims)a.cancel();anims=[];clouds?.stop();stage.classList.remove('in-motion')}
  function setScene(r){
    if(cleanup){cleanup();cleanup=null}
    current=r;
    document.documentElement.style.setProperty('--accent',r.accent);
    $('realm-art').src=r.art;$('nav-place').textContent=`${r.name} · ${r.label}`;
    content.dataset.realm=r.id;
    if(window.RealmPages)cleanup=window.RealmPages.render(r,content);
    else content.innerHTML=`<div style="padding:12vh 8vw"><p>${r.label}</p><h1 style="font-size:60px;font-family:serif;font-weight:400">${r.name}</h1><p>${r.mood}</p></div>`;
    view.scrollTop=0;
    document.title=`${r.name} · ${r.label} — 天南入境`;
  }
  function finish(r,token){
    if(token!==epoch)return;
    clearAnimations();flight.hidden=true;atlas.hidden=true;view.hidden=false;view.inert=false;atlas.inert=false;content.style.opacity='';content.style.transform='';content.style.setProperty('--objects-reveal','1');$('realm-nav').style.opacity='';
    busy=false;pending=null;document.body.classList.remove('flight-active');
    camera.style.transform='';camera.style.opacity='';content.style.opacity='';content.style.transform='';
    for(const b of buttons.values()){b.disabled=false;b.classList.remove('selected')}
    $('announcer').textContent=`已进入${r.name}，${r.label}页面`;
    content.focus({preventScroll:true});
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
  function prepareFlight(r){
    $('flight-art').src=r.approachArt||r.art;
    $('flight-room-art').src=r.art;
    document.querySelector('.flight-room-atmosphere').style.backgroundImage=`url("${r.art}")`;
    $('flight-name').textContent=r.name;
    $('flight-destination').textContent=`${r.label} · ${r.mood}`;
    flight.hidden=false;
  }
  function renderJourney(t,r){
    const point=geometry.project(r.x*38.4,r.y*21.6);
    const cx=parseFloat(stage.style.left)+point.x,cy=parseFloat(stage.style.top)+point.y;
    const move=smooth(t/.26),zoom=1+2.1*move;
    camera.style.transform=`translate3d(${(innerWidth/2-cx*3.1)*move}px,${(innerHeight/2-cy*3.1)*move}px,0) scale(${zoom})`;
    atlas.hidden=t>.29;
    flight.hidden=false;
    flight.style.opacity=String(smooth((t-.10)/.15)*(1-smooth((t-.92)/.08)));
    const approach=smooth((t-.44)/.50);
    const roomReveal=smooth((t-.68)/.20);
    $('flight-world').style.opacity=String(smooth((t-.40)/.21)*(1-roomReveal));
    $('flight-room').style.opacity=String(roomReveal);
    $('flight-world').style.transform=`translate3d(0,${-12*(1-approach)}%,0) scale(${1+.6*approach}) rotateX(${13*(1-approach)}deg)`;
    $('cloud-whiteout').style.opacity=clouds?.ready?'0':String(smooth((t-.18)/.12)*(1-smooth((t-.68)/.16)));
    const ui=smooth((t-.91)/.09);
    view.hidden=t<.86;content.style.opacity='1';content.style.transform='none';content.style.setProperty('--objects-reveal',String(ui));$('realm-nav').style.opacity=String(ui);
    $('flight-title').style.opacity=String(smooth((t-.22)/.13)*(1-smooth((t-.68)/.15)));
    $('flight-title').style.transform=`translate3d(0,${8*(1-smooth((t-.22)/.13))}px,0)`;
    clouds?.render?.(t,t*12);
    flight.dataset.direction=journeyMode;flight.dataset.progress=t.toFixed(4);
  }
  function runJourney(r,reverse,token){
    if(proxyReady)stage.classList.add('in-motion');
    renderJourney(reverse?1:0,r);
    let elapsed=0,last=0;
    return new Promise(resolve=>{
      motionCancel=()=>resolve(false);
      function frame(now){
        if(token!==epoch){resolve(false);return}
        // One clock drives every visual layer. A delayed frame cannot make the camera jump ahead.
        if(last)elapsed+=Math.min(40,Math.max(0,now-last));last=now;
        const progress=clamp(elapsed/JOURNEY_MS);
        renderJourney(reverse?1-progress:progress,r);
        if(progress<1)motionFrame=requestAnimationFrame(frame);
        else{motionFrame=0;motionCancel=null;resolve(true)}
      }
      motionFrame=requestAnimationFrame(frame);
    });
  }
  async function travel(r,{replay=false}={}){
    const token=++epoch;clearAnimations();journeyMode='in';busy=true;pending=r;
    document.body.classList.add('flight-active');view.inert=true;atlas.inert=true;hideTip();
    for(const b of buttons.values())b.disabled=true;
    buttons.get(r.id).classList.add('selected');
    const available=await preload(r);
    if(token!==epoch)return;
    setScene(r);
    if(!available||reduced.matches){finish(r,token);return}
    prepareFlight(r);
    const completed=await runJourney(r,false,token);
    if(completed)finish(r,token);
  }
  async function returnJourney(){
    if(!current){goMap();return}
    const r=current,token=++epoch;clearAnimations();journeyMode='out';busy=true;pending=r;
    hideTip();document.body.classList.add('flight-active');view.inert=true;atlas.inert=true;
    await window.RealmPages?.prepareExit?.();
    if(token!==epoch)return;
    if(reduced.matches){goMap();return}
    prepareFlight(r);
    $('flight-name').textContent='归天南';$('flight-destination').textContent=`离开${r.name} · 山河在卷中`;
    const completed=await runJourney(r,true,token);
    if(!completed)return;
    goMap();$('announcer').textContent=`已离开${r.name}，返回天南地图`;
  }
  function goMap(){
    epoch++;clearAnimations();busy=false;flight.hidden=true;view.hidden=true;atlas.hidden=false;view.inert=false;atlas.inert=false;content.style.setProperty('--objects-reveal','1');$('realm-nav').style.opacity='';
    if(cleanup){cleanup();cleanup=null}
    current=null;pending=null;document.body.classList.remove('flight-active');
    document.documentElement.style.setProperty('--accent','#d5be87');
    camera.style.transform='';camera.style.opacity='';content.style.opacity='';content.style.transform='';camera.style.filter='';
    for(const b of buttons.values()){b.disabled=false;b.classList.remove('selected')}
    document.title='天南入境 · 山海之间';hideTip();layout();
  }
  function navigate(r){if(busy)return;if(location.hash===`#${r.id}`)travel(r);else location.hash=r.id}
  function route(){const id=location.hash.slice(1);const r=realms.find(r=>r.id===id);if(!r){if(id==='map'&&current&&!busy)returnJourney();else goMap();return}travel(r)}
  $('replay-flight').addEventListener('click',()=>{if(!busy&&current)travel(current,{replay:true})});
  function skip(){if(!busy||!pending)return;if(journeyMode==='out'){goMap();return}const r=pending,token=++epoch;if(current!==r)setScene(r);finish(r,token)}
  $('skip-flight').addEventListener('click',skip);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&busy){e.preventDefault();skip()}});
  window.addEventListener('hashchange',route);
  window.addEventListener('resize',()=>{clouds?.resize();if(busy)skip();layout()});
  atlas.addEventListener('pointerdown',e=>{pointerStart={x:e.clientX,y:e.clientY};dragged=false});
  atlas.addEventListener('pointermove',e=>{if(!pointerStart||!e.buttons||busy)return;if(Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>12)dragged=true});
  window.addEventListener('pointerup',()=>{pointerStart=null;setTimeout(()=>dragged=false,0)});
  layout();if(location.hash&&location.hash!=='#map')route();
  // Decode one image at a time while idle, keeping its decoded pixels warm for the camera.
  let warmIndex=0;
  const idle=window.requestIdleCallback?fn=>requestIdleCallback(fn,{timeout:2200}):fn=>setTimeout(fn,1100);
  function warmNext(){
    if(warmIndex>=realms.length)return;
    if(busy){setTimeout(()=>idle(warmNext),1600);return}
    preload(realms[warmIndex++]).then(()=>idle(warmNext));
  }
  idle(warmNext);

  // Flatten the already-composed map once. Flights move one small GPU surface,
  // rather than rerasterizing a projected 4K image and eleven clipped controls.
  async function buildMotionProxy(){
    if(busy){setTimeout(()=>idle(buildMotionProxy),1500);return}
    const base=$('entry-art'),mapArt=$('map-art');
    try{await Promise.all([base.decode(),mapArt.decode()])}catch(_){return}
    const map=await (window.TiannanMapSurface?.ready||Promise.resolve(mapArt));
    if(busy){setTimeout(()=>idle(buildMotionProxy),1500);return}
    const canvas=document.createElement('canvas');canvas.id='map-motion-proxy';canvas.width=1896;canvas.height=1512;
    const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
    ctx.scale(canvas.width/1405,canvas.height/1120);ctx.drawImage(base,0,0,1405,1120);
    const project=AtlasProjective.rectToQuad(3840,2160,[[234,179],[1141,178],[1213,688],[190,689]]).project;
    function triangle(source,target){
      const [a,b,c]=source,[p,q,r]=target;
      const den=a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]);
      if(Math.abs(den)<.0001)return;
      const axis=k=>[(p[k]*(b[1]-c[1])+q[k]*(c[1]-a[1])+r[k]*(a[1]-b[1]))/den,(p[k]*(c[0]-b[0])+q[k]*(a[0]-c[0])+r[k]*(b[0]-a[0]))/den,(p[k]*(b[0]*c[1]-c[0]*b[1])+q[k]*(c[0]*a[1]-a[0]*c[1])+r[k]*(a[0]*b[1]-b[0]*a[1]))/den];
      const x=axis(0),y=axis(1),mx=(p[0]+q[0]+r[0])/3,my=(p[1]+q[1]+r[1])/3;
      ctx.save();ctx.beginPath();
      [p,q,r].forEach((v,i)=>{const dx=v[0]-mx,dy=v[1]-my,d=Math.hypot(dx,dy),px=v[0]+dx/d*.35,py=v[1]+dy/d*.35;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});
      ctx.closePath();ctx.clip();ctx.transform(x[0],y[0],x[1],y[1],x[2],y[2]);
      const sx=Math.min(...source.map(v=>v[0])),sy=Math.min(...source.map(v=>v[1])),sw=Math.max(...source.map(v=>v[0]))-sx,sh=Math.max(...source.map(v=>v[1]))-sy;
      ctx.drawImage(map,sx,sy,sw,sh,sx,sy,sw,sh);ctx.restore();
    }
    for(let row=0;row<18;row++)for(let col=0;col<32;col++){
      const source=[[col*120,row*120],[(col+1)*120,row*120],[(col+1)*120,(row+1)*120],[col*120,(row+1)*120]];
      const target=source.map(([x,y])=>{const p=project(x,y);return[p.x,p.y]});
      triangle([source[0],source[1],source[2]],[target[0],target[1],target[2]]);
      triangle([source[0],source[2],source[3]],[target[0],target[2],target[3]]);
    }
    const patchSource=[[3290,250],[3730,250],[3730,320],[3290,320]];
    const patchTarget=[[3350,167],[3740,167],[3740,235],[3350,235]].map(([x,y])=>{const p=project(x,y);return[p.x,p.y]});
    triangle([patchSource[0],patchSource[1],patchSource[2]],[patchTarget[0],patchTarget[1],patchTarget[2]]);
    triangle([patchSource[0],patchSource[2],patchSource[3]],[patchTarget[0],patchTarget[2],patchTarget[3]]);
    stage.append(canvas);proxyReady=true;canvas.dataset.ready='true';
  }
  idle(buildMotionProxy);
})();
