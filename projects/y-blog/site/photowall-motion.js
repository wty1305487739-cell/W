/* Interaction port of Kirameku's AlbumCard/PhotoCard, retaining this site's own skin. */
(() => {
  'use strict';
  let albums=[], openId=null, generation=0, controller=null, running=new Set(), transitioning=false;
  const ui=()=>window.DemoUI;
  const e=value=>ui().e(value);
  const reduced=()=>(matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('is-motion-paused'));
  const animate=(node,frames,options={})=>{
    if(!node || reduced())return Promise.resolve();
    const animation=node.animate(frames,{duration:400,easing:'cubic-bezier(.25,.1,.25,1)',...options});
    running.add(animation);
    return animation.finished.catch(()=>{}).finally(()=>running.delete(animation));
  };
  function cleanup(){generation++;transitioning=false;controller?.abort();controller=null;running.forEach(a=>a.cancel());running.clear();}
  function photoHTML(photo,index,albumId){
    const seed=String(photo.id), rotation=((seed.charCodeAt(0)+seed.charCodeAt(seed.length-1))%7-3)*.8;
    return `<button type="button" class="motion-photo" data-action="album-photo" data-album="${albumId}" data-index="${index}" style="--photo-rotation:${rotation}deg;--photo-delay:${index*.08}s" aria-label="查看${e(photo.caption || '照片 '+(index+1))}"><span class="photo-mount"><span class="photo-image-window ${photo.orientation==='portrait'?'is-portrait':''}"><img src="${e(photo.url)}" alt="${e(photo.caption || '照片')}" loading="lazy" draggable="false"></span><span class="photo-handwritten">${e(photo.caption || '山海一瞬')}</span></span><span class="photo-tape" aria-hidden="true"></span></button>`;
  }
  function albumHTML(album){
    const expanded=String(openId)===String(album.id), hide=openId!==null&&!expanded;
    const covers=album.photos.slice(0,3).reverse();
    return `<section class="album-motion-item ${expanded?'is-open':''}" data-album-id="${album.id}" ${hide?'hidden':''}><article class="album-card motion-album"><button type="button" class="album-toggle" data-action="album-toggle" data-id="${album.id}" aria-expanded="${expanded}" aria-controls="album-pictures-${album.id}" aria-label="${expanded?'收起':'展开'}相册${e(album.title)}"><span class="album-stack" aria-hidden="true">${covers.map((photo,i)=>`<span class="album-cover" style="--stack-angle:${[-4,0,3][i]}deg;--fan-angle:${[-12,0,12][i]}deg;--fan-y:${[-4,-10,-4][i]}px;--rest-y:${i*12}px;--cover-scale:${1-i*.04};z-index:${i+1}"><img src="${e(photo.url)}" alt="" draggable="false"></span>`).join('')}<span class="album-photo-count">${album.photo_count} 张</span></span><span class="album-name">${e(album.title)}</span><time class="album-date">${e(String(album.updated_at || album.created_at || '').replace('T',' ').slice(0,19))}</time><span class="album-state-hint">${expanded?'点击收起相册':'点击展开画卷'}</span></button><div class="album-expansion" id="album-pictures-${album.id}" ${expanded?'':'hidden'}><div class="motion-photo-grid" style="--photo-columns:${Math.min(4,Math.max(1,album.photos.length))}">${album.photos.map((p,i)=>photoHTML(p,i,album.id)).join('')}</div></div></article></section>`;
  }
  async function render(parts){
    cleanup();
    const rows=await window.DemoAPI.getAlbums();
    rows.sort((a,b)=>String(b.updated_at || b.created_at).localeCompare(String(a.updated_at || a.created_at)));
    albums=await Promise.all(rows.map(async album=>({...album,photos:(await window.DemoAPI.getAlbumPhotos(album.id)).reverse()})));
    openId=parts?.[1]&&albums.some(a=>String(a.id)===String(parts[1]))?Number(parts[1]):null;
    return ui().hero('山海入画','轻触相册展开画卷，再点照片细看每一帧光影。','照片墙 · 光影',`<strong>${albums.length}</strong>本相册`,window.DEMO_DATA.art.snow)+`<div class="album-motion-grid" aria-label="相册">${albums.map(albumHTML).join('')}</div>`;
  }
  async function toggle(id){
    if(transitioning)return;transitioning=true;
    try {
    const own=generation, grid=document.querySelector('.album-motion-grid');if(!grid)return;
    const item=grid.querySelector(`[data-album-id="${id}"]`);if(!item)return;
    running.forEach(a=>{try{a.finish();}catch{}});
    if(String(openId)===String(id)){
      const expansion=item.querySelector('.album-expansion');
      await animate(expansion,[{height:expansion.scrollHeight+'px',opacity:1},{height:'0px',opacity:0}]);
      if(own!==generation)return;
      expansion.hidden=true;
      const before=item.getBoundingClientRect();
      openId=null;item.classList.remove('is-open');
      grid.querySelectorAll('.album-motion-item').forEach(n=>n.hidden=false);
      const after=item.getBoundingClientRect();
      animate(item,[{transform:`translate(${before.left-after.left}px,${before.top-after.top}px) scaleX(${before.width/after.width})`,transformOrigin:'top left'},{transform:'none',transformOrigin:'top left'}],{duration:450,easing:'cubic-bezier(.22,1,.36,1)'});
      grid.querySelectorAll('.album-motion-item').forEach((n,i)=>{if(n!==item)animate(n,[{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{duration:400,delay:i*80});});
      history.replaceState(null,'','#photos');
    }else{
      const before=item.getBoundingClientRect();
      const others=[...grid.querySelectorAll('.album-motion-item')].filter(n=>n!==item);
      await Promise.all(others.filter(n=>!n.hidden).map(n=>animate(n,[{opacity:1},{opacity:0}],{duration:150})));
      if(own!==generation)return;
      openId=Number(id);others.forEach(n=>n.hidden=true);item.hidden=false;item.classList.add('is-open');
      const after=item.getBoundingClientRect();
      animate(item,[{transform:`translate(${before.left-after.left}px,${before.top-after.top}px) scaleX(${before.width/after.width})`,transformOrigin:'top left'},{transform:'none',transformOrigin:'top left'}],{duration:450,easing:'cubic-bezier(.22,1,.36,1)'});
      const expansion=item.querySelector('.album-expansion');expansion.hidden=false;
      animate(expansion,[{height:'0px',opacity:0},{height:expansion.scrollHeight+'px',opacity:1}]);
      expansion.querySelectorAll('.motion-photo').forEach((n,i)=>animate(n,[{opacity:0,transform:'translateY(30px) rotate(calc(var(--photo-rotation) * 2))'},{opacity:1,transform:'translateY(0) rotate(var(--photo-rotation))'}],{duration:600,delay:i*80,easing:'ease-out'}));
      history.replaceState(null,'','#photos/'+id);
    }
    grid.querySelectorAll('.album-toggle').forEach(button=>{
      const active=String(button.dataset.id)===String(openId);button.setAttribute('aria-expanded',String(active));
      const a=albums.find(a=>String(a.id)===button.dataset.id);button.setAttribute('aria-label',(active?'收起':'展开')+'相册'+a.title);
      button.querySelector('.album-state-hint').textContent=active?'点击收起相册':'点击展开画卷';
    });
    } finally { transitioning=false; }
  }
  function mount(){
    controller?.abort();controller=new AbortController();const signal=controller.signal;
    const grid=document.querySelector('.album-motion-grid');if(!grid)return;
    grid.addEventListener('click',event=>{
      const button=event.target.closest('[data-action]');if(!button)return;
      if(button.dataset.action==='album-toggle')toggle(button.dataset.id);
      if(button.dataset.action==='album-photo'){
        const album=albums.find(a=>String(a.id)===button.dataset.album);
        if(album)ui().openLightbox(album.photos,Number(button.dataset.index));
      }
    },{signal});
    document.addEventListener('pointerdown',event=>{
      if(openId===null || document.querySelector('dialog[open]'))return;
      if(event.target.closest('.album-motion-item.is-open') || event.target.closest('.yinyue-companion,.yinyue-recall'))return;
      toggle(openId);
    },{signal});
  }
  window.PhotoWallDemo={render,mount,cleanup};
})();
