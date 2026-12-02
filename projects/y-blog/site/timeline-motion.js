/* Time river interaction adapted from Kirameku app/timeline/page.tsx. */
(() => {
  'use strict';
  let controller=null, inertia=0, id=0;
  const e=value=>window.DemoUI.e(value);
  const reduced=()=>(matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('is-motion-paused'));
  function wave(x){return 38*.5*Math.sin(x/650*Math.PI*2)+38*.3*Math.sin(x/(650*.6)*Math.PI*2+1)+38*.2*Math.sin(x/(650*1.5)*Math.PI*2+2.5);}
  function cleanup(){controller?.abort();controller=null;cancelAnimationFrame(inertia);inertia=0;}
  async function render(q){
    cleanup();
    const rows=(await window.DemoAPI.getPosts({status:'published',page:1,size:200})).sort((a,b)=>String(b.published_at||b.created_at).localeCompare(String(a.published_at||a.created_at)));
    const years=[...new Set(rows.map(p=>String(p.published_at||p.created_at).slice(0,4)))];
    const chosen=q.get('year'), posts=rows.filter(p=>!chosen||String(p.published_at||p.created_at).startsWith(chosen));
    const cardW=280, gap=330, padding=200, total=Math.max(900,posts.length*gap+padding*2), riverY=315, pathId='time-river-'+(++id);
    const path=Array.from({length:Math.ceil(total/20)+1},(_,i)=>{const x=Math.min(total,i*20);return `${i?'L':'M'}${x.toFixed(1)},${(riverY+wave(x)).toFixed(1)}`;}).join(' ');
    const svg=`<svg class="time-river-art" width="${total}" height="650" viewBox="0 0 ${total} 650" aria-hidden="true"><defs><linearGradient id="${pathId}-gradient"><stop stop-color="#719d8f" stop-opacity=".25"/><stop offset=".45" stop-color="#c7b67e"/><stop offset="1" stop-color="#86b6a4" stop-opacity=".4"/></linearGradient></defs><path class="time-river-glow" d="${path}" fill="none" stroke="url(#${pathId}-gradient)" stroke-width="16"/><path id="${pathId}" class="time-river-line" d="${path}" fill="none" stroke="url(#${pathId}-gradient)" stroke-width="3" pathLength="1"/>${posts.map((p,i)=>{const x=padding+i*gap+cardW/2,y=riverY+wave(x),up=i%2===0;return `<path d="M${x} ${y}V${up?247:385}" stroke="var(--gold)" stroke-opacity=".35" stroke-dasharray="3 5"/><circle cx="${x}" cy="${y}" r="7" fill="var(--gold)"/><circle cx="${x}" cy="${y}" r="14" fill="none" stroke="var(--gold)" stroke-opacity=".25"/>`;}).join('')}${reduced()?'':Array.from({length:3},(_,i)=>`<circle class="river-particle" r="3" fill="var(--gold)" opacity=".8"><animateMotion dur="${8+i*1.5}s" repeatCount="indefinite" begin="${i*2}s"><mpath href="#${pathId}"/></animateMotion></circle>`).join('')}</svg>`;
    return window.DemoUI.hero('岁月有痕','时光如河，记录是岸。沿着流光，翻阅走过的每一程山海。','成长 · 时光河流',`<strong>${posts.length}</strong>篇记录`,window.DEMO_DATA.art.mountain)+`<div class="section-toolbar"><div class="section-tabs">${['全部',...years].map(y=>`<button type="button" class="${(chosen||'全部')===y?'is-active':''}" data-action="route" data-route="growth${y==='全部'?'':'?year='+y}">${y}</button>`).join('')}</div><span class="section-count">按住拖动，或用方向键翻阅</span></div><section class="time-river-viewport" role="region" aria-label="可横向拖动的文章时间河流" tabindex="0"><div class="time-river-track" style="width:${total}px">${svg}${posts.map((p,i)=>{const when=String(p.published_at||p.created_at||'').slice(0,16).replace('T',' ');return `<article class="river-article ${i%2?'is-below':'is-above'}" style="left:${padding+i*gap}px;width:${cardW}px"><a draggable="false" data-demo-link href="#articles/${e(p.slug)}"><time>${e(when)}</time><span class="tag">${e(p.category)}</span><h3>${e(p.title)}</h3><p>${e(p.description)}</p><span class="river-article-stats">阅读 ${p.views} · 喜欢 ${p.likes}</span></a></article>`;}).join('')}</div></section><div class="river-bottom-tools"><button type="button" class="secondary-button" data-river-step="-1">上一程</button><p>一页有一页的来路，一程有一程的风景。</p><button type="button" class="secondary-button" data-river-step="1">下一程</button></div>`;
  }
  function mount(){
    controller?.abort();controller=new AbortController();const signal=controller.signal;
    const viewport=document.querySelector('.time-river-viewport');if(!viewport)return;
    let drag=null, suppressUntil=0;
    function stop(){cancelAnimationFrame(inertia);inertia=0;}
    viewport.addEventListener('pointerdown',event=>{
      if(event.button!==0 || event.target.closest('button'))return;
      stop();drag={id:event.pointerId,x:event.clientX,start:viewport.scrollLeft,last:viewport.scrollLeft,time:performance.now(),velocity:0,moved:false};
    },{signal});
    window.addEventListener('pointermove',event=>{
      if(!drag || event.pointerId!==drag.id)return;
      const dx=event.clientX-drag.x;
      if(Math.abs(dx)>5&&!drag.moved){drag.moved=true;viewport.classList.add('is-dragging');viewport.setPointerCapture(event.pointerId);}
      if(!drag.moved)return;
      event.preventDefault();viewport.scrollLeft=drag.start-dx;
      const now=performance.now();drag.velocity=(viewport.scrollLeft-drag.last)/Math.max(1,now-drag.time);drag.last=viewport.scrollLeft;drag.time=now;
    },{signal,passive:false});
    function end(event){
      if(!drag || event.pointerId!==drag.id)return;
      const current=drag;drag=null;viewport.classList.remove('is-dragging');
      if(viewport.hasPointerCapture(event.pointerId))viewport.releasePointerCapture(event.pointerId);
      if(!current.moved)return;suppressUntil=performance.now()+250;
      if(reduced() || event.type==='pointercancel')return;
      let velocity=Math.max(-2.5,Math.min(2.5,current.velocity))*16;
      const coast=()=>{const before=viewport.scrollLeft;viewport.scrollLeft+=velocity;velocity*=.92;if(Math.abs(velocity)>.25 && viewport.scrollLeft!==before && !document.hidden)inertia=requestAnimationFrame(coast);else inertia=0;};
      inertia=requestAnimationFrame(coast);
    }
    window.addEventListener('pointerup',end,{signal});window.addEventListener('pointercancel',end,{signal});
    viewport.addEventListener('click',event=>{if(performance.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();}},{signal,capture:true});
    viewport.addEventListener('keydown',event=>{if(event.target!==viewport)return;const actions={ArrowRight:330,ArrowLeft:-330};if(event.key in actions){event.preventDefault();viewport.scrollBy({left:actions[event.key],behavior:reduced()?'instant':'smooth'});}if(event.key==='Home'){event.preventDefault();viewport.scrollTo({left:0,behavior:'smooth'});}if(event.key==='End'){event.preventDefault();viewport.scrollTo({left:viewport.scrollWidth,behavior:'smooth'});}},{signal});
    document.querySelectorAll('[data-river-step]').forEach(button=>button.addEventListener('click',()=>viewport.scrollBy({left:Number(button.dataset.riverStep)*330,behavior:reduced()?'instant':'smooth'}),{signal}));
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();},{signal});
    viewport.scrollLeft=80;
  }
  window.TimelineDemo={render,mount,cleanup};
})();
