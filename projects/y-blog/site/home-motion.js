/* Kirameku home crossfade and draggable chatter deck, preserving the three-photo layout. */
(() => {
  'use strict';
  const e=v=>window.DemoUI.e(v), enabled=()=>window.DemoMotion?.enabled() ?? !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let controller=null,timer=0,generation=0;
  function renderGallery(rows){
    return `<div class="home-gallery">${rows.slice(0,3).map((p,i)=>`<div class="home-gallery-tile motion-gallery-tile" data-gallery-index="${i}"><a data-demo-link class="home-gallery-link" href="#photos/${p.album_id}" aria-label="打开${e(p.caption)}的相册"><img src="${e(p.url)}" alt="${e(p.caption)}" draggable="false"><span class="home-gallery-caption"><small>${String(i+1).padStart(2,'0')} / 山海入画</small><strong>${e(p.caption)}</strong></span></a><div class="home-gallery-dots" aria-label="选择照片">${rows.map((r,j)=>`<button type="button" data-gallery-photo="${j}" aria-label="切换到${e(r.caption)}" aria-pressed="${i===j}"></button>`).join('')}</div></div>`).join('')}</div>`;
  }
  function renderChatters(rows){
    const sorted=[...rows].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))),day=String(sorted[0]?.created_at).slice(0,10),latest=sorted.filter(m=>String(m.created_at).startsWith(day)).slice(0,3);
    return `<div class="home-chatter-deck" aria-label="最新动态，可拖动卡片切换">${latest.map((m,i)=>`<a class="home-entry home-moment-entry home-chatter-card" data-demo-link href="#moments/${m.id}" data-chatter-index="${i}" style="--deck-depth:${i}"><span class="home-entry-meta"><time>${e(day)}</time><span>·</span><span>${e(m.mood)}</span></span><p>${e(m.content).replace(/\n/g,'<br>')}</p></a>`).join('')}</div>${latest.length>1?'<div class="home-deck-tools"><span>拖动卡片，翻阅瞬间</span><button type="button" class="text-button" data-home-chatter-next aria-label="切换下一条首页动态">下一条</button></div>':''}`;
  }
  function cleanup(){generation++;controller?.abort();controller=null;clearTimeout(timer);timer=0;}
  function mount(){
    cleanup();if(document.querySelector('#home-overview')?.hidden)return;const epoch=generation;controller=new AbortController();const signal=controller.signal,rows=window.DEMO_DATA.photos;
    const tiles=[...document.querySelectorAll('.motion-gallery-tile')];
    async function change(tile,index){
      index=(index+rows.length)%rows.length;if(index===Number(tile.dataset.galleryIndex))return;tile.setAttribute('aria-busy','true');const p=rows[index],preload=new Image();preload.src=p.url;try{await preload.decode();}catch{tile.setAttribute('aria-busy','false');window.DemoUI.toast('这张照片暂时无法载入');return;}
      if(signal.aborted || epoch!==generation)return;const anchor=tile.querySelector('.home-gallery-link'),old=[...anchor.querySelectorAll('img')],img=document.createElement('img');img.src=p.url;img.alt=p.caption;img.draggable=false;anchor.insertBefore(img,anchor.querySelector('.home-gallery-caption'));
      tile.setAttribute('aria-busy','false');tile.dataset.galleryIndex=index;anchor.href='#photos/'+p.album_id;anchor.setAttribute('aria-label','打开'+p.caption+'的相册');anchor.querySelector('strong').textContent=p.caption;
      tile.querySelectorAll('[data-gallery-photo]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.galleryPhoto)===index)));
      if(enabled()){const a=img.animate([{opacity:0},{opacity:1}],{duration:1200,easing:'ease-in-out'});a.finished.catch(()=>{}).then(()=>old.forEach(n=>n.remove()));signal.addEventListener('abort',()=>a.cancel(),{once:true});}else old.forEach(n=>n.remove());
      const next=new Image();next.src=rows[(index+1)%rows.length].url;
    }
    tiles.forEach(tile=>{
      tile.addEventListener('click',event=>{const b=event.target.closest('[data-gallery-photo]');if(b){event.preventDefault();change(tile,Number(b.dataset.galleryPhoto));}},{signal});
      let start=null,suppress=0;tile.addEventListener('pointerdown',event=>{if(event.target.closest('button')||event.button!==0)return;start={x:event.clientX,y:event.clientY,id:event.pointerId};},{signal});
      tile.addEventListener('pointerup',event=>{if(!start||start.id!==event.pointerId)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){suppress=performance.now()+350;change(tile,Number(tile.dataset.galleryIndex)+(dx<0?1:-1));}start=null;},{signal});
      tile.addEventListener('pointercancel',()=>start=null,{signal});tile.addEventListener('click',event=>{if(performance.now()<suppress){event.preventDefault();event.stopImmediatePropagation();}},{signal,capture:true});
    });
    function cycle(){clearTimeout(timer);timer=setTimeout(()=>{if(!signal.aborted&&enabled()&&!document.hidden&&document.hasFocus()){tiles.forEach(t=>{const r=t.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&!t.matches(':hover,:focus-within'))change(t,Number(t.dataset.galleryIndex)+1);});}if(!signal.aborted)cycle();},4000);}
    cycle();
    const deck=document.querySelector('.home-chatter-deck');if(!deck)return;let cards=[...deck.children],drag=null,suppress=0;
    function place(){cards.forEach((n,i)=>{n.style.setProperty('--deck-depth',i);n.style.zIndex=cards.length-i;n.style.pointerEvents=i?'none':'auto';n.tabIndex=i?-1:0;n.setAttribute('aria-hidden',String(i>0));});deck.style.height=Math.max(210,...cards.map((n,i)=>n.offsetHeight+i*8))+'px';}
    function next(dx=0,dy=0){const first=cards.shift();if(!first)return;cards.push(first);first.style.transform='';place();if(enabled())cards.forEach((c,i)=>c.animate([{translate:i===0?'0 12px':'0 -6px',opacity:i===0?.5:1},{translate:'0 0',opacity:i===0?1:.6}],{duration:400,easing:'cubic-bezier(.22,1.2,.36,1)'}));}
    place();window.addEventListener('resize',place,{signal});document.querySelector('[data-home-chatter-next]')?.addEventListener('click',()=>next(),{signal});
    deck.addEventListener('dragstart',event=>event.preventDefault(),{signal});deck.addEventListener('pointerdown',event=>{if(cards.length<2||event.button!==0)return;const n=event.target.closest('.home-chatter-card');if(n!==cards[0])return;drag={node:n,id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,dy:0,moved:false};},{signal});
    window.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;drag.dx=event.clientX-drag.x;drag.dy=event.clientY-drag.y;if(!drag.moved&&Math.hypot(drag.dx,drag.dy)>5){drag.moved=true;drag.node.setPointerCapture(event.pointerId);drag.node.classList.add('is-dragging');}if(!drag.moved)return;event.preventDefault();drag.node.style.transform=`translate(${drag.dx}px,${drag.dy}px) rotate(${drag.dx*.06}deg)`;},{signal,passive:false});
    function end(event){if(!drag||drag.id!==event.pointerId)return;const d=drag;drag=null;d.node.classList.remove('is-dragging');if(d.node.hasPointerCapture(event.pointerId))d.node.releasePointerCapture(event.pointerId);if(!d.moved)return;suppress=performance.now()+350;const previous=d.node.style.transform;if(event.type!=='pointercancel'&&Math.hypot(d.dx,d.dy)>80){const a=enabled()?d.node.animate([{transform:previous,opacity:1},{transform:`translate(${d.dx*2}px,${d.dy*2}px) rotate(${d.dx*.1}deg)`,opacity:0}],{duration:180}):null;if(a)a.finished.catch(()=>{}).then(()=>{if(!signal.aborted)next(d.dx,d.dy);});else next();}else{d.node.style.transform='';if(enabled())d.node.animate([{transform:previous},{transform:'translate(0,0) rotate(0deg)'}],{duration:400,easing:'cubic-bezier(.22,1.2,.36,1)'});}}
    window.addEventListener('pointerup',end,{signal});window.addEventListener('pointercancel',end,{signal});deck.addEventListener('click',event=>{if(performance.now()<suppress){event.preventDefault();event.stopImmediatePropagation();}},{signal,capture:true});
  }
  document.addEventListener('demo:before-render',cleanup);document.addEventListener('demo:route-ready',event=>{if(event.detail.root==='home')mount();});
  window.HomeMotion={renderGallery,renderChatters};
})();
