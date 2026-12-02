(() => {
  'use strict';
  const art=document.getElementById('map-art');
  const layer=document.createElement('canvas');
  layer.id='map-clean-layer';layer.width=3840;layer.height=2160;
  layer.setAttribute('aria-hidden','true');layer.dataset.status='loading';
  art.after(layer);

  // Original pixels stay visible everywhere except the explicitly removed flags.
  // The same surface is passed to the flight proxy, so markers cannot reappear
  // when the camera starts moving.
  const ready=(async()=>{
    try{
      const response=await fetch('assets/map-cleanup.json');
      if(!response.ok)throw new Error('Map cleanup record unavailable');
      const record=await response.json();
      const clean=new Image();clean.src=record.asset;
      await Promise.all([art.decode(),clean.decode()]);
      const ctx=layer.getContext('2d');
      const surface=document.createElement('canvas');surface.width=3840;surface.height=2160;
      const composed=surface.getContext('2d');composed.drawImage(art,0,0,3840,2160);
      for(const region of record.regions){
        const [x,y,w,h]=region.rect;
        const patch=document.createElement('canvas');patch.width=w;patch.height=h;
        const p=patch.getContext('2d');
        p.drawImage(clean,x/3840*clean.naturalWidth,y/2160*clean.naturalHeight,w/3840*clean.naturalWidth,h/2160*clean.naturalHeight,0,0,w,h);
        p.globalCompositeOperation='destination-in';
        const feather=Math.min(8,w/8,h/8);
        const horizontal=p.createLinearGradient(0,0,w,0);
        horizontal.addColorStop(0,'transparent');horizontal.addColorStop(feather/w,'#000');horizontal.addColorStop(1-feather/w,'#000');horizontal.addColorStop(1,'transparent');
        p.fillStyle=horizontal;p.fillRect(0,0,w,h);
        const vertical=p.createLinearGradient(0,0,0,h);
        vertical.addColorStop(0,'transparent');vertical.addColorStop(feather/h,'#000');vertical.addColorStop(1-feather/h,'#000');vertical.addColorStop(1,'transparent');
        p.fillStyle=vertical;p.fillRect(0,0,w,h);
        ctx.drawImage(patch,x,y);composed.drawImage(patch,x,y);
      }
      layer.dataset.status='ready';layer.dataset.cleanedRegions=String(record.regions.length);
      return surface;
    }catch(error){
      layer.dataset.status='unavailable';console.warn('Map cleanup could not load; displaying original map.',error);
      return art;
    }
  })();
  window.TiannanMapSurface={ready};
})();
