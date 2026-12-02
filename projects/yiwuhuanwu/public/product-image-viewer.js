// Shared image viewer. Product data stays in the page; the viewer only clones its image.
let installed=false,activeViewer=null;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const svgIcon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const icons={close:'M6 6l12 12M18 6L6 18',minus:'M5 12h14',plus:'M5 12h14M12 5v14'};
function control(action,label,icon){return `<button type="button" data-image-control="${action}" aria-label="${label}" title="${label}">${svgIcon(icons[icon])}</button>`;}
function itemFromElement(element){
 if(element.matches('.photo-empty')||element.querySelector('.photo-empty'))return null;
 const image=element.matches('img,svg')?element:element.querySelector('img,svg');
 if(!image)return null;
 const photo=element.matches('[data-product-image],.good-photo')?element:element.querySelector('[data-product-image],.good-photo');
 return {element:image,alt:image.getAttribute('alt')||image.getAttribute('aria-label')||photo?.getAttribute('aria-label')||element.getAttribute('aria-label')||'商品图片'};
}
export function installProductImageViewer(){
 if(installed)return;installed=true;
 document.addEventListener('click',event=>{
  const trigger=event.target instanceof Element?event.target.closest('[data-action="large-photo"],button[data-product-image-viewer]'):null;
  if(!trigger)return;
  const gallery=trigger.closest('[data-product-image-gallery]');
  const nodes=gallery?[...gallery.querySelectorAll('[data-product-image]')]:[trigger];
  const items=nodes.map(itemFromElement).filter(Boolean);
  if(!items.length)return; // Keep the existing empty-image fallback.
  event.preventDefault();event.stopImmediatePropagation();
  const current=gallery?nodes.findIndex(node=>node===trigger||trigger.contains(node)||node.contains(trigger)):0;
  openProductImageViewer({items,index:Math.max(0,current),trigger});
 },true);
}
// items: [{src, alt}] or [{element: HTMLImageElement|SVGElement, alt}].
export function openProductImageViewer({items,index=0,trigger=document.activeElement}={}){
 if(!items?.length)return null;
 activeViewer?.close();
 const viewer=document.createElement('dialog');viewer.className='product-image-viewer';viewer.setAttribute('aria-labelledby','product-image-viewer-title');
 viewer.innerHTML=`<header class="piv-header"><div><span>PRODUCT GALLERY</span><h2 id="product-image-viewer-title">商品图片</h2></div>${control('close','关闭商品图片','close')}</header><div class="piv-stage" role="group" aria-label="商品图片查看区域"><div class="piv-media"></div><p class="piv-loading" role="status">正在加载图片…</p></div><footer class="piv-footer"><p class="piv-caption"></p><div class="piv-toolbar" aria-label="图片缩放工具">${control('minus','缩小商品图片','minus')}<output class="piv-scale" aria-live="polite" aria-label="图片缩放比例">100%</output>${control('plus','放大商品图片','plus')}</div><p class="piv-hint">滚轮缩放 · 放大后可拖动，手机可双指缩放</p></footer>`;
 document.body.append(viewer);
 const stage=viewer.querySelector('.piv-stage'),media=viewer.querySelector('.piv-media'),loading=viewer.querySelector('.piv-loading'),caption=viewer.querySelector('.piv-caption'),scaleLabel=viewer.querySelector('.piv-scale');
 const button=action=>viewer.querySelector(`[data-image-control="${action}"]`);
 let current=clamp(index,0,items.length-1),scale=1,x=0,y=0,width=0,height=0,ratio=1,gesture=null,closed=false,loadVersion=0;
 const pointers=new Map(),scrollBefore=document.body.style.overflow;
 document.body.style.overflow='hidden';
 function paint(){
  const bounds=stage.getBoundingClientRect();
  x=clamp(x,-Math.max(0,(width*scale-bounds.width)/2),Math.max(0,(width*scale-bounds.width)/2));
  y=clamp(y,-Math.max(0,(height*scale-bounds.height)/2),Math.max(0,(height*scale-bounds.height)/2));
  media.style.width=`${width}px`;media.style.height=`${height}px`;media.style.transform=`translate(${x}px,${y}px) scale(${scale})`;
  scaleLabel.value=`${Math.round(scale*100)}%`;button('minus').disabled=scale<=1;button('plus').disabled=scale>=4;
  viewer.classList.toggle('piv-zoomed',scale>1);
 }
 function measure(){const b=stage.getBoundingClientRect(),fit=Math.min(Math.max(1,b.width-32)/ratio,Math.max(1,b.height-32));height=fit;width=fit*ratio;paint();}
 function zoom(value,clientX,clientY){
  const next=clamp(value,1,4),b=stage.getBoundingClientRect(),anchorX=clientX==null?0:clientX-b.left-b.width/2,anchorY=clientY==null?0:clientY-b.top-b.height/2;
  x=anchorX-(anchorX-x)*next/scale;y=anchorY-(anchorY-y)*next/scale;scale=next;if(scale===1)x=y=0;paint();
 }
 function show(){
  const item=items[current],version=++loadVersion;scale=1;x=y=0;gesture=null;pointers.clear();media.replaceChildren();loading.hidden=false;loading.textContent='正在加载图片…';ratio=1;
  caption.textContent=`${item.alt||'商品图片'}${items.length>1?` · ${current+1} / ${items.length}`:''}`;
  let asset;
  if(item.element){asset=item.element.cloneNode(true);asset.removeAttribute('id');for(const child of asset.querySelectorAll('[id]'))child.removeAttribute('id');}
  else{asset=document.createElement('img');asset.src=String(item.src||'');}
  asset.removeAttribute('class');asset.classList.add('piv-asset');asset.removeAttribute('style');asset.removeAttribute('aria-hidden');
  if(asset.tagName.toLowerCase()==='img'){
   asset.alt=item.alt||'商品图片';asset.loading='eager';asset.draggable=false;
   const ready=()=>{if(closed||version!==loadVersion)return;ratio=asset.naturalWidth/asset.naturalHeight||1;loading.hidden=true;measure();};
   asset.addEventListener('load',ready,{once:true});asset.addEventListener('error',()=>{if(version!==loadVersion)return;loading.hidden=false;loading.textContent='图片暂时无法加载，请关闭后重试。';},{once:true});
   media.append(asset);if(asset.complete&&asset.naturalWidth)ready();
  }else{
   const box=asset.viewBox?.baseVal;ratio=box?.width/box?.height||1;asset.setAttribute('preserveAspectRatio','xMidYMid meet');asset.setAttribute('role','img');asset.setAttribute('aria-label',item.alt||'商品图片');media.append(asset);loading.hidden=true;
  }
  measure();
 }
 function close(){
  if(closed)return;closed=true;observer.disconnect();window.removeEventListener('hashchange',close);window.removeEventListener('pagehide',close);viewer.close();viewer.remove();document.body.style.overflow=scrollBefore;pointers.clear();if(activeViewer?.element===viewer)activeViewer=null;if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true});
 }
 const observer=new ResizeObserver(measure);observer.observe(stage);
 viewer.addEventListener('cancel',event=>{event.preventDefault();close();});
 viewer.addEventListener('click',event=>{
  const action=event.target.closest('[data-image-control]')?.dataset.imageControl;if(!action)return;
  if(action==='close')close();else if(action==='plus')zoom(scale+.5);else if(action==='minus')zoom(scale-.5);
 });
 viewer.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();close();return;}
  if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key))event.preventDefault();else return;
  if(event.key==='+'||event.key==='=')zoom(scale+.5);else if(event.key==='-')zoom(scale-.5);else if(event.key==='0'||event.key==='Home')zoom(1);
  else if(scale>1){if(event.key==='ArrowLeft')x-=60;if(event.key==='ArrowRight')x+=60;if(event.key==='ArrowUp')y-=60;if(event.key==='ArrowDown')y+=60;paint();}
  else if(event.key==='ArrowLeft'&&current>0){current--;show();}else if(event.key==='ArrowRight'&&current<items.length-1){current++;show();}
 });
 stage.addEventListener('wheel',event=>{event.preventDefault();zoom(scale*Math.exp(-event.deltaY*.002),event.clientX,event.clientY);},{passive:false});

 function resetGesture(){
  const points=[...pointers.values()];if(points.length>=2){const[a,b]=points,rect=stage.getBoundingClientRect();gesture={kind:'pinch',distance:Math.hypot(b.x-a.x,b.y-a.y)||1,scale,x,y,midX:(a.x+b.x)/2-rect.left-rect.width/2,midY:(a.y+b.y)/2-rect.top-rect.height/2};}
  else if(points.length===1)gesture={kind:'pan',start:points[0],x,y};else gesture=null;
 }
 stage.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse'&&event.button!==0)return;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});stage.setPointerCapture(event.pointerId);resetGesture();});
 stage.addEventListener('pointermove',event=>{
  if(!pointers.has(event.pointerId)||!gesture)return;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(gesture.kind==='pinch'&&pointers.size>=2){const[a,b]=[...pointers.values()],rect=stage.getBoundingClientRect(),next=clamp(gesture.scale*Math.hypot(b.x-a.x,b.y-a.y)/gesture.distance,1,4),midX=(a.x+b.x)/2-rect.left-rect.width/2,midY=(a.y+b.y)/2-rect.top-rect.height/2;x=midX-(gesture.midX-gesture.x)*next/gesture.scale;y=midY-(gesture.midY-gesture.y)*next/gesture.scale;scale=next;paint();}
  else if(scale>1){x=gesture.x+event.clientX-gesture.start.x;y=gesture.y+event.clientY-gesture.start.y;paint();}
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,event=>{if(pointers.delete(event.pointerId))resetGesture();});
 window.addEventListener('hashchange',close);window.addEventListener('pagehide',close);
 activeViewer={element:viewer,close};viewer.showModal();show();button('close').focus();return activeViewer;
}
