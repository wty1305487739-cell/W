(() => {
  'use strict';
  const W=1672,H=941;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=null;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=value=>JSON.parse(JSON.stringify(value));
  function invert(m){
    const[a,b,c,d,e,f,g,h,i]=m;
    const v=[e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d];
    const determinant=a*v[0]+b*v[3]+c*v[6];
    if(Math.abs(determinant)<1e-12)throw new Error('Paper projection is singular');
    return v.map(x=>x/determinant);
  }
  function multiply(a,b){return Array.from({length:9},(_,i)=>{const row=Math.floor(i/3),col=i%3;return a[row*3]*b[col]+a[row*3+1]*b[col+3]+a[row*3+2]*b[col+6]})}
  function cssMatrix(m){const k=Math.max(Math.abs(m[8]),1e-8);m=m.map(x=>x/k);return `matrix3d(${[m[0],m[3],0,m[6],m[1],m[4],0,m[7],0,0,1,0,m[2],m[5],0,m[8]].join(',')})`}
  function read(key,fallback){
    try{
      const value=JSON.parse(localStorage.getItem(`tiannan.environment.${key}`));
      if(value===null||Array.isArray(value)!==Array.isArray(fallback)||typeof value!==typeof fallback)return clone(fallback);
      return value;
    }catch(_){return clone(fallback)}
  }
  function save(key,value){try{localStorage.setItem(`tiannan.environment.${key}`,JSON.stringify(value));return true}catch(_){return false}}
  function render(realm,container){
    const controller=new AbortController(),signal=controller.signal;
    let target=null,userCleanup=null,closed=false,lastWidth=0,lastHeight=0,cameraSerial=0,masked=[],readerState=null;
    container.className='realm-content immersive-content';container.dataset.realm=realm.id;
    delete container.dataset.moduleError;
    container.innerHTML=`<h1 class="sr-only">${esc(realm.name)} · ${esc(realm.label)}</h1><div class="env-viewport"><div class="env-camera"><div class="env-world" data-realm="${esc(realm.id)}"><img class="env-scene" src="${esc(realm.art)}" width="1672" height="941" alt="${esc(realm.name)}，${esc(realm.label)}融入真实器物与建筑空间" draggable="false"></div></div></div><p class="env-object-caption" aria-live="polite"></p>`;
    const viewport=container.querySelector('.env-viewport'),camera=container.querySelector('.env-camera'),world=container.querySelector('.env-world'),caption=container.querySelector('.env-object-caption');
    const roomUI=document.createElement('div');roomUI.className='env-room-ui';roomUI.dataset.realm=realm.id;container.append(roomUI);
    const resetButton=document.getElementById('env-reset');
    function listen(el,event,fn,options={}){el.addEventListener(event,fn,{...options,signal});return fn}
    function notify(message){document.getElementById('announcer').textContent=message}
    function updateCamera(animate=true){
      if(target?.type==='reader')return Promise.resolve();
      const width=viewport.clientWidth||innerWidth,height=viewport.clientHeight||innerHeight;
      lastWidth=width;lastHeight=height;
      let scale,x,y;
      if(target?.type==='face'){
        const {surface,options}=target;
        const logicalW=parseFloat(surface.style.width),logicalH=parseFloat(surface.style.height);
        const [rx,ry,rw,rh]=options.rect||[0,0,logicalW,logicalH];
        const margin=Math.max(12,Number(options.margin)||24);
        scale=Math.min((width-margin*2)/rw,(height-78-margin*2)/rh);
        x=(width-rw*scale)/2-rx*scale;y=(height-rh*scale)/2+22-ry*scale;
        const h=AtlasProjective.rectToQuad(logicalW,logicalH,JSON.parse(surface.dataset.quad));
        const matrix=multiply([scale,0,x,0,scale,y,0,0,1],invert(h.homography));
        camera.style.transitionDuration=animate&&!reduced.matches?'850ms':'0ms';
        camera.style.transform=cssMatrix(matrix);
        camera.dataset.scale=scale.toFixed(5);camera.dataset.zoomed='true';camera.dataset.mode='face';
        const pad=Math.min(22,rw*.035,rh*.035);
        const corners=[[rx-pad,ry-pad],[rx+rw+pad,ry-pad],[rx+rw+pad,ry+rh+pad],[rx-pad,ry+rh+pad]].map(([px,py])=>h.project(px,py));
        world.style.clipPath=`polygon(${corners.map(p=>`${p.x/W*100}% ${p.y/H*100}%`).join(',')})`;
        if(resetButton)resetButton.hidden=false;world.dataset.view='reading';
        return new Promise(resolve=>setTimeout(resolve,animate&&!reduced.matches?870:0));
      }else if(target){
        const [tx,ty,tw,th]=target;
        scale=Math.min((width-48)/tw,(height-110)/th,2.8);
        scale=Math.max(.18,scale);
        x=width/2-(tx+tw/2)*scale;y=height/2+14-(ty+th/2)*scale;
      }else{scale=Math.min(width/W,height/H);x=(width-W*scale)/2;y=(height-H*scale)/2}
      camera.style.transitionDuration=animate&&!reduced.matches?'850ms':'0ms';
      camera.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;
      camera.dataset.scale=scale.toFixed(5);camera.dataset.zoomed=String(Boolean(target));camera.dataset.mode=target?'detail':'room';
      if(resetButton)resetButton.hidden=!target;
      world.dataset.view=target?'detail':'room';
      return new Promise(resolve=>setTimeout(resolve,animate&&!reduced.matches?870:0));
    }
    function clearFace(){
      world.classList.remove('is-facing');camera.classList.remove('is-facing');document.getElementById('realm-view').classList.remove('is-reading');
      world.style.clipPath='';
      for(const {node,inert,aria} of masked){node.inert=inert;if(aria===null)node.removeAttribute('aria-hidden');else node.setAttribute('aria-hidden',aria)}
      masked=[];for(const el of world.querySelectorAll('.face-active'))el.classList.remove('face-active');
    }
    function clearReader(){
      if(!readerState)return;
      const state=readerState;readerState=null;
      state.surface.classList.remove('reader-surface');state.surface.style.cssText=state.cssText;
      if(state.parent.isConnected)state.parent.insertBefore(state.surface,state.next?.parentNode===state.parent?state.next:null);
      state.overlay.remove();world.inert=state.worldInert;roomUI.inert=state.uiInert;document.getElementById('realm-nav').inert=state.navInert;
      document.getElementById('realm-view').classList.remove('is-reading');
    }
    async function reset(){
      const serial=++cameraSerial,wasFacing=world.classList.contains('is-facing'),changed=Boolean(target);
      const previousFocus=readerState?.previousFocus;
      const wasReader=Boolean(readerState);
      clearReader();
      target=null;caption.textContent='';
      if(wasReader){updateCamera(false);if(changed)world.dispatchEvent(new CustomEvent('env:reset'));const restore=previousFocus?.isConnected&&!previousFocus.closest('[inert]')?previousFocus:world.querySelector('.object-hotspot');restore?.focus({preventScroll:true});return;}
      await updateCamera(true);
      if(closed||serial!==cameraSerial)return;
      if(wasFacing)clearFace();
      if(changed)world.dispatchEvent(new CustomEvent('env:reset'));
      if(previousFocus?.isConnected&&!previousFocus.closest('[inert]'))previousFocus.focus({preventScroll:true});
    }
    async function focus(rect){
      if(!rect)return reset();
      if(readerState||world.classList.contains('is-facing'))await reset();
      if(closed)return;cameraSerial++;target=rect.map(Number);caption.textContent='';return updateCamera(true);
    }
    function face(surface,options={}){
      if(!surface||!surface.isConnected)return Promise.resolve();
      if(readerState?.surface===surface)return Promise.resolve();
      cameraSerial++;clearReader();clearFace();caption.textContent='';
      const overlay=document.createElement('section');overlay.className='env-reader-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','env-reader-title');
      const theme=window.READER_THEMES?.[realm.id]||{};
      overlay.dataset.realm=realm.id;
      for(const key of ['banner','paper','soft','ink','muted','accent','rule'])if(theme[key])overlay.style.setProperty(`--reader-${key}`,theme[key]);
      overlay.innerHTML=`<div class="env-reader-book"><header class="env-reader-header"><div class="env-reader-identity"><div class="env-reader-heading"><h2 id="env-reader-title">${esc(realm.name)} · ${esc(realm.label)}</h2></div></div><div class="env-reader-header-actions"><button type="button" class="env-reader-close" aria-label="返回${esc(realm.name)}场景">返回场景 <span aria-hidden="true">×</span></button></div></header><div class="reader-world env-world" data-realm="${esc(realm.id)}"></div></div>`;
      const state={overlay,surface,parent:surface.parentNode,next:surface.nextSibling,cssText:surface.style.cssText,worldInert:world.inert,uiInert:roomUI.inert,navInert:document.getElementById('realm-nav').inert,previousFocus:document.activeElement};
      readerState=state;target={type:'reader',surface,options};
      surface.classList.add('reader-surface');overlay.querySelector('.reader-world').append(surface);
      document.getElementById('realm-view').append(overlay);world.inert=true;roomUI.inert=true;document.getElementById('realm-nav').inert=true;document.getElementById('realm-view').classList.add('is-reading');
      const closeButton=overlay.querySelector('.env-reader-close');listen(closeButton,'click',reset);
      listen(overlay,'keydown',event=>{if(event.key!=='Tab')return;const items=[...overlay.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');if(!items.length)return;const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}});
      if(resetButton)resetButton.hidden=true;
      requestAnimationFrame(()=>{if(readerState===state)closeButton.focus({preventScroll:true})});
      return Promise.resolve();
    }
    function surface({quad,width=600,height=700,className='',label=''}){
      const projected=AtlasProjective.rectToQuad(width,height,quad);
      const el=document.createElement('div');el.className=`env-surface env-ink ${className}`;
      Object.assign(el.style,{width:`${width}px`,height:`${height}px`,transform:projected.css});
      el.dataset.quad=JSON.stringify(quad);if(label)el.setAttribute('aria-label',label);
      listen(el,'click',event=>{
        if(el.dataset.selfContained==='true')return;
        if(event.target.closest('button,input,textarea,select,a,[role="button"],[role="slider"]'))return;
        queueMicrotask(()=>{
          if(closed||readerState||document.body.classList.contains('flight-active')||el.closest('.reader-world'))return;
          const candidates=[...world.querySelectorAll('.object-hotspot')].filter(button=>{const r=button.getBoundingClientRect();return event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom}).sort((a,b)=>a.getBoundingClientRect().width*a.getBoundingClientRect().height-b.getBoundingClientRect().width*b.getBoundingClientRect().height);
          if(candidates[0])candidates[0].click();else el.querySelector('button:not([disabled])')?.click();
        });
      });
      world.append(el);return el;
    }
    function hotspot({rect,polygon,label='',className='',onClick}){
      const el=document.createElement('button');el.type='button';el.className=`object-hotspot ${className}`;el.setAttribute('aria-label',label);el.dataset.objectLabel=label;
      let box=rect;
      if(polygon){const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);box=[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)];el.style.clipPath=`polygon(${polygon.map(([x,y])=>`${(x-box[0])/box[2]*100}% ${(y-box[1])/box[3]*100}%`).join(',')})`}
      if(!box||box.length!==4)throw new TypeError('Object hotspot needs a rectangle or polygon');
      Object.assign(el.style,{left:`${box[0]}px`,top:`${box[1]}px`,width:`${box[2]}px`,height:`${box[3]}px`});
      el.dataset.rect=JSON.stringify(box);
      listen(el,'pointerenter',()=>{caption.textContent=label});listen(el,'pointerleave',()=>{caption.textContent=''});
      listen(el,'focus',()=>{caption.textContent=label});listen(el,'blur',()=>{caption.textContent=''});
      if(onClick)listen(el,'click',onClick);
      world.append(el);return el;
    }
    const ctx={realm,stage:world,roomUI,data:window.REALM_CONTENT[realm.id]||{},surface,hotspot,focus,face,reset,listen,read,save,esc,notify,onReset:fn=>listen(world,'env:reset',fn)};
    try{userCleanup=window.ENV_MODULES?.[realm.id]?.(ctx)||null;container.dataset.moduleReady=String(Boolean(window.ENV_MODULES?.[realm.id]))}
    catch(error){container.dataset.moduleError=String(error.message);notify(`${realm.name}的物件尚未就绪`)}
    listen(window,'resize',()=>updateCamera(false));
    listen(document,'keydown',event=>{if(event.key==='Escape'&&target&&!document.body.classList.contains('flight-active')){event.preventDefault();reset()}});
    if(resetButton)listen(resetButton,'click',reset);
    // Keyboard users can always bring an off-centre object back into the view.
    listen(world,'focusin',event=>{
      if(world.dataset.instrument==='physical')return;
      if(target?.type==='face'||target?.type==='reader')return;
      if(event.target===world)return;
      const b=event.target.getBoundingClientRect();
      if(b.left>=10&&b.right<=innerWidth-10&&b.top>=65&&b.bottom<=innerHeight-15)return;
      const element=event.target.closest('.object-hotspot');
      if(element){focus(JSON.parse(element.dataset.rect));return}
      const paper=event.target.closest('.env-surface');if(!paper)return;
      const rect=paper.getBoundingClientRect(),bounds=world.getBoundingClientRect(),scale=bounds.width/W;
      focus([(rect.x-bounds.x)/scale-12,(rect.y-bounds.y)/scale-12,rect.width/scale+24,rect.height/scale+24]);
    });
    updateCamera(false);
    function cleanup(){if(closed)return;closed=true;cameraSerial++;clearReader();clearFace();controller.abort();if(typeof userCleanup==='function')userCleanup();if(resetButton)resetButton.hidden=true;if(active?.world===world)active=null}
    active={world,reset,prepareExit:async()=>{for(const audio of world.querySelectorAll('audio'))audio.pause();if(target)await reset()},cleanup};
    return cleanup;
  }
  window.RealmPages={render,prepareExit:()=>active?.prepareExit(),resetView:()=>active?.reset()};
})();
