/* Public-page interactions adapted from Kirameku moments/friends/novel. */
(() => {
  'use strict';
  const e=value=>window.DemoUI.e(value);
  const reduced=()=>(matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('is-motion-paused'));
  let controller=null, overlay=null, expanded=null;
  const orderKey='fanren-column-demo.bookshelf-order.v1', sortKey='fanren-column-demo.bookshelf-sort.v1';
  function anim(node,frames,options={}){if(!node || reduced())return null;return node.animate(frames,{duration:400,easing:'cubic-bezier(.22,1,.36,1)',...options});}
  function cleanup(){controller?.abort();controller=null;overlay?.remove();overlay=null;expanded=null;document.querySelector('.book-drag-ghost')?.remove();document.body.classList.remove('is-moment-focused');}
  function renderMoments(rows){
    const groups=new Map();rows.forEach(m=>{const day=String(m.created_at).slice(0,10);if(!groups.has(day))groups.set(day,[]);groups.get(day).push(m);});
    return `<div class="moment-day-list">${[...groups].map(([day,items])=>`<section class="moment-day-group"><div class="moment-day-label"><h3>${e(day)}</h3><span>${items.length} 条瞬间</span></div><div class="moment-stack" style="height:${116+(items.length-1)*18}px" data-stack-count="${items.length}">${items.map((m,i)=>{
      const full=window.DemoUI.renderMoment(m,true), inner=full.slice(full.indexOf('>')+1,full.lastIndexOf('</article>'));
      return `<article class="moment-card kira-moment-card" style="--moment-rotation:${[-1.8,1.4,-.8,2][i%4]}deg;--moment-x:${i%2?4:-4}px;top:${i*18}px;z-index:${items.length-i}" data-moment-id="${m.id}"><button type="button" class="moment-summary" aria-expanded="false" aria-controls="moment-full-${m.id}" data-moment-expand="${m.id}"><span class="home-entry-meta">${e(String(m.created_at).slice(11,16))} · ${e(m.mood || '随心')}</span><span class="moment-summary-content">${e(m.content)}</span><span class="moment-summary-state">点击收起</span></button><div class="moment-full" id="moment-full-${m.id}" hidden><div class="moment-full-content">${inner}<a class="text-button" data-demo-link href="#moments/${m.id}">只看这条 · ${m.comments_count} 条评论</a></div></div></article>`;
    }).join('')}</div></section>`).join('')}</div>`;
  }
  function renderFriends(rows){
    return `<section class="section-card friend-hall"><header class="friend-hall-heading"><div><span class="eyebrow">一瓶一信 · 山海同行</span><h3>拾起一只掌天瓶</h3></div><p>轻触掌天瓶，展开道友的来信。</p></header><div class="friend-constellation" aria-label="漂流瓶友链">${rows.map((f,i)=>`<article class="drifting-friend" style="--bottle-rotation:${[-7,5,-3][i%3]}deg;--bottle-scale:1;--bottle-duration:${4+i*.5}s;--bottle-delay:${i*.3}s"><button type="button" class="friend-bottle" data-action="friend" data-id="${f.id}" aria-label="查看${e(f.name)}的友链" title="轻触查看名片，也可拖动或用方向键微调位置"><span class="friend-bottle-art"><img src="${e(window.DEMO_DATA.art.bottle)}" alt="" draggable="false"></span><span class="friend-details"><strong>${e(f.name)}</strong><small>${e(f.description)}</small><em>拾取来信</em></span></button></article>`).join('')}</div></section>`;
  }
  function mountMoments(signal){
    const stacks=[...document.querySelectorAll('.moment-stack')];if(!stacks.length)return;
    overlay=document.createElement('div');overlay.className='kira-moment-backdrop';overlay.hidden=true;document.querySelector('#panel-content').prepend(overlay);
    function close(){
      if(!expanded)return;const card=expanded, stack=card.closest('.moment-stack'), full=card.querySelector('.moment-full'), before=stack.getBoundingClientRect().height;
      card.classList.remove('is-expanded');card.style.zIndex=String(Number(stack.dataset.stackCount)-[...stack.children].indexOf(card));card.querySelector('.moment-summary').setAttribute('aria-expanded','false');
      const a=anim(full,[{height:full.scrollHeight+'px',opacity:1},{height:'0px',opacity:0}],{duration:300});
      if(a)a.finished.catch(()=>{}).then(()=>{if(!card.classList.contains('is-expanded'))full.hidden=true;});else full.hidden=true;
      const height=116+(Number(stack.dataset.stackCount)-1)*18;stack.style.height=height+'px';anim(stack,[{height:before+'px'},{height:height+'px'}]);
      overlay.hidden=true;expanded=null;document.body.classList.remove('is-moment-focused');
    }
    document.addEventListener('click',event=>{
      const button=event.target.closest('[data-moment-expand]');if(!button)return;
      const card=button.closest('.kira-moment-card');if(expanded===card){close();return;}close();
      const stack=card.closest('.moment-stack'), before=stack.getBoundingClientRect().height, full=card.querySelector('.moment-full');
      expanded=card;card.classList.add('is-expanded');card.style.zIndex='45';button.setAttribute('aria-expanded','true');full.hidden=false;
      overlay.hidden=false;document.body.classList.add('is-moment-focused');
      const fullHeight=full.scrollHeight, height=card.scrollHeight+parseFloat(card.style.top)+20;
      anim(full,[{height:'0px',opacity:0},{height:fullHeight+'px',opacity:1}],{duration:400});
      stack.style.height=height+'px';anim(stack,[{height:before+'px'},{height:height+'px'}]);
      card.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'nearest'});
    },{signal});
    overlay.addEventListener('click',close,{signal});
    document.addEventListener('keydown',event=>{if(event.key==='Escape')close();},{signal});
  }
  function mountFriends(signal){
    const scene=document.querySelector('.friend-constellation');if(!scene)return;
    let drag=null,suppressUntil=0;
    function move(node,x,y){node.dataset.offsetX=Math.max(-24,Math.min(24,x));node.dataset.offsetY=Math.max(-16,Math.min(16,y));node.style.translate=`${node.dataset.offsetX}px ${node.dataset.offsetY}px`;}
    scene.addEventListener('pointerdown',event=>{
      const button=event.target.closest('.friend-bottle');if(!button||event.button!==0)return;
      const node=button.closest('.drifting-friend');drag={node,button,id:event.pointerId,x:event.clientX,y:event.clientY,left:Number(node.dataset.offsetX)||0,top:Number(node.dataset.offsetY)||0,moved:false};
    },{signal});
    window.addEventListener('pointermove',event=>{
      if(!drag||event.pointerId!==drag.id)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(Math.hypot(dx,dy)>4&&!drag.moved){drag.moved=true;drag.button.setPointerCapture(event.pointerId);drag.node.classList.add('is-dragging');}
      if(!drag.moved)return;event.preventDefault();move(drag.node,drag.left+dx,drag.top+dy);
    },{signal,passive:false});
    const end=event=>{if(!drag||event.pointerId!==drag.id)return;if(drag.moved)suppressUntil=performance.now()+300;drag.node.classList.remove('is-dragging');if(drag.button.hasPointerCapture(event.pointerId))drag.button.releasePointerCapture(event.pointerId);drag=null;};
    window.addEventListener('pointerup',end,{signal});window.addEventListener('pointercancel',end,{signal});
    scene.addEventListener('click',event=>{if(performance.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();}},{signal,capture:true});
    scene.addEventListener('keydown',event=>{const button=event.target.closest('.friend-bottle');if(!button)return;const d={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[event.key];if(!d)return;event.preventDefault();const node=button.closest('.drifting-friend');move(node,(Number(node.dataset.offsetX)||0)+d[0],(Number(node.dataset.offsetY)||0)+d[1]);},{signal});
  }
  function mountBooks(signal){
    const grid=document.querySelector('.novel-grid');if(!/^#novels(?:\?|$)/.test(location.hash)||!grid || !grid.querySelector('[data-book-key]'))return;
    let drag=null;
    const positions=()=>new Map([...grid.children].map(n=>[n,n.getBoundingClientRect()]));
    function flip(before,except){[...grid.children].forEach(n=>{const a=before.get(n);if(!a || n===except)return;const b=n.getBoundingClientRect();anim(n,[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:220});});}
    function persist(){document.querySelectorAll('[data-action="novel-sort"]').forEach(b=>{const active=b.dataset.sort==='manual';b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});try{localStorage.setItem(orderKey,JSON.stringify([...grid.querySelectorAll('[data-book-key]')].map(n=>n.dataset.bookKey)));localStorage.setItem(sortKey,JSON.stringify('manual'));}catch{}}
    grid.addEventListener('pointerdown',event=>{
      const handle=event.target.closest('.book-sort-handle');if(!handle || event.button!==0)return;
      const node=handle.closest('[data-book-key]'), rect=node.getBoundingClientRect();drag={handle,node,rect,id:event.pointerId,x:event.clientX,y:event.clientY,moved:false,ghost:null};
    },{signal});
    window.addEventListener('pointermove',event=>{
      if(!drag || drag.id!==event.pointerId)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(!drag.moved && Math.hypot(dx,dy)>5){drag.moved=true;drag.handle.setPointerCapture(event.pointerId);drag.ghost=drag.node.cloneNode(true);drag.ghost.classList.add('book-drag-ghost');drag.ghost.setAttribute('aria-hidden','true');drag.ghost.inert=true;Object.assign(drag.ghost.style,{position:'fixed',left:drag.rect.left+'px',top:drag.rect.top+'px',width:drag.rect.width+'px',height:drag.rect.height+'px',margin:'0'});document.body.append(drag.ghost);drag.node.classList.add('is-sorting');}
      if(!drag.moved)return;event.preventDefault();drag.ghost.style.transform=`translate(${dx}px,${dy}px) rotate(2deg)`;
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('.novel-card[data-book-key]');
      if(target && target!==drag.node && target.parentElement===grid){const before=positions(), nodes=[...grid.children];grid.insertBefore(drag.node,nodes.indexOf(target)>nodes.indexOf(drag.node)?target.nextSibling:target);flip(before,drag.node);}
    },{signal,passive:false});
    const end=async event=>{
      if(!drag || event.pointerId!==drag.id)return;const d=drag;drag=null;d.ghost?.remove();d.node.classList.remove('is-sorting');if(d.handle.hasPointerCapture(event.pointerId))d.handle.releasePointerCapture(event.pointerId);
      if(d.moved){persist();window.DemoUI.toast('书卷顺序已保存在当前浏览器');await window.DemoUI.refresh();}
    };
    window.addEventListener('pointerup',end,{signal});window.addEventListener('pointercancel',end,{signal});
    grid.addEventListener('keydown',async event=>{const h=event.target.closest('.book-sort-handle');if(!h || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const n=h.closest('[data-book-key]'), previous=['ArrowLeft','ArrowUp'].includes(event.key), target=previous?n.previousElementSibling:n.nextElementSibling;if(!target)return;const before=positions();grid.insertBefore(n,previous?target:target.nextSibling);flip(before);persist();window.DemoUI.toast('书卷顺序已保存');},{signal});
  }
  function mount(){cleanup();controller=new AbortController();const signal=controller.signal;mountMoments(signal);mountFriends(signal);mountBooks(signal);}
  document.addEventListener('demo:before-render',cleanup);
  document.addEventListener('demo:route-ready',mount);
  window.SectionDynamics={renderMoments,renderFriends};
})();
