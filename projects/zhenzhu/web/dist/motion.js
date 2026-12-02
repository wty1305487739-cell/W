(function () {
  'use strict';
  // Motion timings match the user's reference site's public-motion.js.
  const ease='cubic-bezier(.22,1,.36,1)', spring='cubic-bezier(.22,1.2,.36,1)';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const running=new Set(), closing=new WeakMap();
  let previous=null, rows=new Map(), selected=new Map(), observer=null;
  const enabled=()=>!reduced.matches&&!document.body.classList.contains('reduce-motion');
  function animate(node,frames,options={}) {
    if(!node||!node.animate||!enabled())return null;
    const animation=node.animate(frames,{duration:550,easing:ease,fill:'backwards',...options});
    running.add(animation);
    animation.finished.catch(()=>{}).finally(()=>running.delete(animation));
    return animation;
  }
  function cancelContent(){
    observer?.disconnect();observer=null;
    running.forEach(a=>{if(!a.effect?.target?.closest('dialog'))a.cancel();});
    document.querySelectorAll('.glass-exiting-row').forEach(n=>n.remove());
  }
  function beforeRender(){
    cancelContent();rows=new Map();selected=new Map();
    if(!enabled())return;
    document.querySelectorAll('.transaction-row[data-id]').forEach(n=>{
      const rect=n.getBoundingClientRect();
      if(rect.width&&rect.bottom>0&&rect.top<innerHeight)rows.set(n.dataset.id,{rect,node:n.cloneNode(true)});
    });
    ['#desktop-nav','#mobile-nav','.filter-tabs','.status-tabs','.assistant-modes'].forEach(selector=>{
      const n=document.querySelector(selector+' [aria-current="page"],'+selector+' [aria-pressed="true"]');
      if(n&&n.getBoundingClientRect().width)selected.set(selector,{key:n.dataset.page||n.dataset.filter||n.dataset.status||n.dataset.mode,rect:n.getBoundingClientRect()});
    });
  }
  function reveal(nodes){
    if(!enabled()||!nodes.length)return;
    if(!('IntersectionObserver' in window)){nodes.forEach((n,i)=>animate(n,[{opacity:0,translate:'0 30px'},{opacity:1,translate:'0 0'}],{delay:Math.min(i%6*70,300)}));return;}
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return;observer?.unobserve(entry.target);
      const i=nodes.indexOf(entry.target);
      animate(entry.target,[{opacity:0,translate:'0 30px'},{opacity:1,translate:'0 0'}],{duration:entry.target.matches('.hero-card,.family-hero')?500:550,delay:Math.min(i%6*70,300)});
    }),{threshold:.08});
    nodes.forEach(n=>observer.observe(n));
  }
  function selectionMove(){
    selected.forEach((old,selector)=>{
      const button=document.querySelector(selector+' [aria-current="page"],'+selector+' [aria-pressed="true"]');
      if(!button||(button.dataset.page||button.dataset.filter||button.dataset.status||button.dataset.mode)===old.key)return;
      const now=button.getBoundingClientRect();if(!now.width)return;
      const plate=document.createElement('span');plate.className='glass-selection-trail';plate.setAttribute('aria-hidden','true');
      Object.assign(plate.style,{left:now.left+'px',top:now.top+'px',width:now.width+'px',height:now.height+'px'});document.body.append(plate);
      const a=animate(plate,[{transform:`translate(${old.rect.left-now.left}px,${old.rect.top-now.top}px) scale(${old.rect.width/now.width},${old.rect.height/now.height})`,opacity:.75},{transform:'none',opacity:0}],{duration:400});
      if(a)a.finished.catch(()=>{}).then(()=>plate.remove());else plate.remove();
    });
  }
  function listChange(){
    const next=new Set(), added=[];
    document.querySelectorAll('.transaction-row[data-id]').forEach(n=>{
      const old=rows.get(n.dataset.id);next.add(n.dataset.id);
      if(!old){added.push(n);return;}
      const rect=n.getBoundingClientRect(),x=old.rect.left-rect.left,y=old.rect.top-rect.top;
      if(Math.abs(x)>1||Math.abs(y)>1)animate(n,[{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:400});
    });
    if(rows.size<=20)rows.forEach((old,id)=>{
      if(next.has(id))return;
      const node=old.node;node.classList.add('glass-exiting-row');node.setAttribute('aria-hidden','true');node.inert=true;
      node.removeAttribute('id');node.removeAttribute('data-action');
      Object.assign(node.style,{left:old.rect.left+'px',top:old.rect.top+'px',width:old.rect.width+'px',height:old.rect.height+'px'});document.body.append(node);
      const a=animate(node,[{opacity:.65,transform:'none'},{opacity:0,transform:'translateY(-12px) scale(.95)'}],{duration:200});
      if(a)a.finished.catch(()=>{}).then(()=>node.remove());else node.remove();
    });
    reveal(added);
    if(!next.size)animate(document.querySelector('.empty-state'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:220});
  }
  function afterRender(ui,mode,stage){
    const next={page:ui.page,mode,stage,scope:ui.book+':'+ui.month,filter:[ui.filter,ui.status,ui.category,ui.search].join(':')};
    const routeChanged=!previous||previous.page!==next.page||previous.scope!==next.scope;
    const modeChanged=!!previous&&previous.mode!==next.mode;
    if(enabled()){
      selectionMove();
      if(ui.page==='chat'){
        if(routeChanged||modeChanged)animate(document.querySelector('.bank-scene,.online-dialogue'),[{opacity:0},{opacity:1}],{duration:350});
        if(mode==='bank'&&stage==='counter'&&previous?.stage!=='counter')animate(document.querySelector('.bank-live-dialogue'),[{opacity:0},{opacity:1}],{duration:350});
      }else if(routeChanged){
        // New settings routes opt into the same approved reveal as existing pages.
        reveal([...document.querySelectorAll('#view .card,#view .hero-card,#view .review-strip,#view .settings-intro,#view [data-motion-reveal]')]);
        animate(document.querySelector('.page-heading,#view [data-motion-heading]'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:220});
      }else if(next.filter!==previous.filter)listChange();
    }
    previous=next;rows.clear();selected.clear();
  }
  function dialogEnter(dialog){
    closing.get(dialog)?.cancel();closing.delete(dialog);
    dialog.getAnimations?.().forEach(a=>a.cancel());
    animate(dialog,[{opacity:0,transform:'translateY(12px) scale(.9)'},{opacity:1,transform:'none'}],{duration:350,easing:spring});
  }
  function dialogExit(dialog){
    if(!dialog.open||closing.has(dialog))return;
    dialog.getAnimations?.().forEach(a=>a.cancel());
    const a=animate(dialog,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:160});
    if(!a){dialog.close();return;}
    closing.set(dialog,a);
    a.finished.then(()=>{if(closing.get(dialog)===a){closing.delete(dialog);dialog.close();}}).catch(()=>{});
  }
  document.addEventListener('toggle',event=>{
    if(event.target.tagName!=='DETAILS'||!event.target.open)return;
    const node=event.target.querySelector('.m-ledger-menu,.chat-preferences-body,.chat-conversation');
    animate(node,[{opacity:0,transform:'translateY(-8px) scale(.96)'},{opacity:1,transform:'none'}],{duration:200});
  },true);
  reduced.addEventListener('change',()=>{if(!enabled()){running.forEach(a=>a.finish());cancelContent();}});
  window.PigMotion={beforeRender,afterRender,dialogEnter,dialogExit,enabled};
}());
