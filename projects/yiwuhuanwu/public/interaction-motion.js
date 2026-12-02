// Immediate visual feedback only: native clicks, form validation and requests keep their own timing.
let uninstall=null;
const activeFeedback=new Set(),lastFeedback=new WeakMap(),pageAnimations=new WeakMap();
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const controlSelector='button,a[href],summary,[role="button"],[data-action],[data-motion-feedback]';
function eligible(target){
 const control=target instanceof Element?target.closest(controlSelector):null;
 if(!control||control.closest('.product-image-viewer,[data-motion="none"],[data-no-motion],.v3-press-active,.is-pressing')||control.matches(':disabled,[disabled],[aria-disabled="true"],[aria-busy="true"]')||control.closest('[inert]'))return null;
 // Native selects, text inputs and drag surfaces retain their own interaction feedback.
 if(control.matches('input,select,textarea')||target.closest('input,select,textarea,[contenteditable="true"],[draggable="true"]'))return null;
 return control;
}
function feedback(control,point){
 if(!control?.isConnected)return;
 const rect=control.getBoundingClientRect();if(rect.width<2||rect.height<2)return;
 for(const item of [...activeFeedback])if(item.control===control)item.dispose();
 lastFeedback.set(control,performance.now());
 const layer=document.createElement('div');layer.className='im-feedback-layer';layer.setAttribute('aria-hidden','true');
 const style=getComputedStyle(control),textChannels=style.color.startsWith('rgb')?style.color.match(/[\d.]+/g)?.slice(0,3).map(Number):null;
 // Light labels on a red/dark themed surface need a white wave, including active category buttons.
 const filled=control.matches('.primary,.auth-submit,[data-motion-filled]')||textChannels?.length===3&&textChannels.every(channel=>channel>=220);
 layer.style.left=`${rect.left}px`;layer.style.top=`${rect.top}px`;layer.style.width=`${rect.width}px`;layer.style.height=`${rect.height}px`;layer.style.borderRadius=style.borderRadius;
 if(filled)layer.classList.add('im-feedback-on-red');
 const ripple=document.createElement('span');ripple.className='im-feedback-ripple';
 const size=Math.min(1200,Math.hypot(rect.width,rect.height)*2),x=point?.x??rect.left+rect.width/2,y=point?.y??rect.top+rect.height/2;
 ripple.style.width=`${size}px`;ripple.style.height=`${size}px`;ripple.style.left=`${x-rect.left-size/2}px`;ripple.style.top=`${y-rect.top-size/2}px`;layer.append(ripple);
 let timer,pop;
 const record={layer,control,dispose(){clearTimeout(timer);pop?.cancel();activeFeedback.delete(record);if(typeof layer.hidePopover==='function'){try{layer.hidePopover();}catch{}}layer.remove();}};
 activeFeedback.add(record);while(activeFeedback.size>12)activeFeedback.values().next().value.dispose();
 document.body.append(layer);
 // A manual popover places this pointer-transparent effect above a native dialog without changing it.
 let raised=false;
 if(typeof layer.showPopover==='function'){layer.setAttribute('popover','manual');try{layer.showPopover();raised=true;}catch{layer.removeAttribute('popover');}}
 if(!raised){
  const modal=control.closest('dialog[open]');if(modal){modal.append(layer);const box=modal.getBoundingClientRect();layer.classList.add('im-feedback-in-dialog');layer.style.left=`${rect.left-box.left+modal.scrollLeft-modal.clientLeft}px`;layer.style.top=`${rect.top-box.top+modal.scrollTop-modal.clientTop}px`;}
 }
 if(reducedMotion()||typeof ripple.animate!=='function'){
  layer.classList.add('im-feedback-still');timer=setTimeout(()=>record.dispose(),100);return record;
 }
 if(control.matches('button,a[href],summary,[role=button]')){const base=style.transform==='none'?'':style.transform+' ';pop=control.animate([{transform:base+'scale(1)'},{transform:base+'scale(.96)',offset:.25},{transform:base+'scale(1.035)',offset:.72},{transform:base+'scale(1)'}],{duration:230,easing:'cubic-bezier(.2,.7,.2,1)'});}
 const rippleAnimation=ripple.animate([{transform:'scale(.12)',opacity:.75},{transform:'scale(.7)',opacity:.42,offset:.58},{transform:'scale(1)',opacity:0}],{duration:260,easing:'cubic-bezier(.16,.7,.3,1)'});
 layer.animate([{opacity:1},{opacity:1,offset:.62},{opacity:0}],{duration:260,easing:'ease-out'});
 rippleAnimation.finished.then(()=>record.dispose(),()=>record.dispose());timer=setTimeout(()=>record.dispose(),340);return record;
}
export function installInteractionMotion(){
 if(uninstall)return uninstall;
 let invalidAt=-Infinity,press=null;
 const pointer=event=>{if(event.button!==0||event.isPrimary===false)return;const control=eligible(event.target);if(control)press={id:event.pointerId,x:event.clientX,y:event.clientY,record:feedback(control,{x:event.clientX,y:event.clientY})};};
 const move=event=>{if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>8){press.record?.dispose();press=null;}};
 const cancel=event=>{if(press?.id===event.pointerId){if(event.type==='pointercancel')press.record?.dispose();press=null;}};
 const keyboard=event=>{
  if(event.repeat||!['Enter',' '].includes(event.key))return;const control=eligible(event.target);if(!control)return;
  if(event.key===' '&&control.matches('a[href]')&&!control.matches('[role="button"]'))return;
  feedback(control);
 };
 const click=event=>{
  if(event.detail!==0)return;const control=eligible(event.target);if(control&&performance.now()-(lastFeedback.get(control)||-Infinity)>650)feedback(control);
 };
 const invalid=event=>{const target=event.target,now=performance.now();if(now-invalidAt<100||!(target instanceof Element)||target.closest('.product-image-viewer,[data-motion="none"],[data-no-motion]'))return;invalidAt=now;feedback(target);};
 document.addEventListener('pointerdown',pointer,{capture:true,passive:true});document.addEventListener('pointermove',move,{capture:true,passive:true});document.addEventListener('pointerup',cancel,true);document.addEventListener('pointercancel',cancel,true);document.addEventListener('keydown',keyboard,true);document.addEventListener('click',click,true);document.addEventListener('invalid',invalid,true);
 uninstall=()=>{document.removeEventListener('pointerdown',pointer,true);document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',cancel,true);document.removeEventListener('pointercancel',cancel,true);document.removeEventListener('keydown',keyboard,true);document.removeEventListener('click',click,true);document.removeEventListener('invalid',invalid,true);for(const item of [...activeFeedback])item.dispose();uninstall=null;};
 return uninstall;
}
function oldRootEntrance(animation,root){
 if(animation.effect?.target!==root||typeof animation.effect.getKeyframes!=='function')return false;
 const duration=animation.effect.getTiming().duration,frames=animation.effect.getKeyframes();
 // Replace the existing v3 170/230ms root fade/translation, without touching descendants or busy spinners.
 return typeof duration==='number'&&duration<=300&&frames.some(frame=>typeof frame.transform==='string'&&frame.transform.includes('translate')&&Object.hasOwn(frame,'opacity'));
}
export function animatePageTransition(root,{key=''}={}){
 // The new page owns its transition; an old control must never leave a wave over new content.
 for(const item of [...activeFeedback])if(!item.control.isConnected)item.dispose();
 if(!(root instanceof Element)||!root.isConnected)return null;
 const previous=pageAnimations.get(root);previous?.animations.forEach(animation=>animation.cancel());
 for(const animation of root.getAnimations())if(oldRootEntrance(animation,root))animation.cancel();
 if(reducedMotion()||typeof root.animate!=='function')return null;
 // Opacity on the page keeps fixed payment bars and navigation attached to the viewport.
 const entrance=root.animate([{opacity:.9},{opacity:1}],{duration:180,easing:'cubic-bezier(.2,.7,.2,1)'}),animations=[entrance];
 const heading=root.querySelector('h1,h2');
 if(heading&&!heading.closest('dialog,[aria-busy="true"]'))animations.push(heading.animate([{opacity:.9,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'cubic-bezier(.16,.8,.25,1)'}));
 const record={key,animations};pageAnimations.set(root,record);
 Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{if(pageAnimations.get(root)===record)pageAnimations.delete(root);});
 return entrance;
}
