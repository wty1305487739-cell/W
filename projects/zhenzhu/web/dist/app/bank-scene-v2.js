(function(){
'use strict';
const room='assets-v2/watercolor-counter-seamless.png',figure='assets-v2/concierge-watercolor.png';
let activeVideo=null,finishActive=null,controller=null,epoch=0,stallTimer=null;
let faceId=0;
const moods={neutral:'平静',attentive:'认真倾听',happy:'开心',concerned:'担心',angry:'严肃提醒',thinking:'思考'};
function safeMood(mood){return Object.hasOwn(moods,mood)?mood:'neutral';}
function face(){const id='teller-face-'+(++faceId);return `<svg class="teller-expression" viewBox="0 0 1055 1491" aria-hidden="true"><defs>
<filter id="${id}-soft"><feGaussianBlur stdDeviation="3"/></filter>
<mask id="${id}-brow-left" maskUnits="userSpaceOnUse"><ellipse cx="392" cy="326" rx="47" ry="27" fill="white" filter="url(#${id}-soft)"/></mask>
<mask id="${id}-brow-right" maskUnits="userSpaceOnUse"><ellipse cx="648" cy="297" rx="43" ry="23" fill="white" filter="url(#${id}-soft)"/></mask>
<mask id="${id}-mouth" maskUnits="userSpaceOnUse"><path d="M489 559 Q548 610 616 544 L625 574 Q560 629 486 590Z" fill="white" filter="url(#${id}-soft)"/></mask>
</defs><g class="expression-repaint"><g mask="url(#${id}-brow-left)"><image href="${figure}" width="1055" height="1491" transform="translate(-138 0)"/></g><g mask="url(#${id}-brow-right)"><image href="${figure}" width="1055" height="1491" transform="translate(118 -24)"/></g><g mask="url(#${id}-mouth)"><image href="${figure}" width="1055" height="1491" transform="translate(0 -59)"/></g></g>
<g class="expression-lines" fill="none" stroke="#876048" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
<g data-expression="angry"><path d="M365 318 Q393 329 423 348 M617 321 Q649 307 676 289"/><path d="M513 594 Q558 568 596 587"/></g>
<g data-expression="concerned"><path d="M363 340 Q392 327 422 312 M617 286 Q647 292 677 313"/><path d="M520 586 Q557 572 588 583"/></g>
<g data-expression="thinking"><path d="M365 327 Q394 312 422 324 M619 301 L675 304"/><path d="M539 588 Q561 596 580 580"/></g>
</g></svg>`;}
function portrait(value='attentive'){const mood=safeMood(value);return `<div class="counter-figure mood-${mood}" role="img" aria-label="小猪柜员008：${moods[mood]}"><img class="teller-painting" src="${figure}" alt="" width="1055" height="1491">${face()}<svg class="teller-eyelids" viewBox="0 0 1055 1491" aria-hidden="true"><g fill="#ffc0b1"><ellipse cx="419" cy="446" rx="39" ry="42"/><ellipse cx="655" cy="421" rx="39" ry="42"/></g><g stroke="#6b3c24" stroke-width="8" stroke-linecap="round" fill="none"><path d="M388 449q30 16 62-1M624 424q30 16 62-2"/></g></svg><span class="teller-mood-mark" aria-hidden="true">${mood==='happy'?'♡':mood==='concerned'?'!':mood==='thinking'?'…':''}</span></div>`;}
function setMood(root,value){const mood=safeMood(value),clerk=root.matches?.('.counter-figure')?root:root.querySelector('.counter-figure');if(!clerk)return;clerk.className='counter-figure mood-'+mood;clerk.setAttribute('aria-label','小猪柜员008：'+moods[mood]);clerk.querySelector('.teller-mood-mark').textContent=mood==='happy'?'♡':mood==='concerned'?'!':mood==='thinking'?'…':'';}
function counter(mood='attentive',mini=false){return `<div class="counter-room counter-room--original${mini?' counter-room--mini':''}"><div class="counter-artboard"><img class="counter-background" src="${room}" alt="初版水彩银行03号柜台，保留原大厅布局">${portrait(mood)}<img class="counter-foreground" src="${room}" alt="" aria-hidden="true"></div></div>`;}
function entrance(entering=false){return `<div class="entrance-scene original-video-scene" aria-label="初版连续走入珍猪银行的动画">${entering?'<video id="entrance-video" src="assets-v2/original-entry-watercolor.mp4" poster="assets-v2/watercolor-entry-first.png" muted playsinline preload="auto" aria-label="沿用原来的镜头，连续走进珍猪银行大厅"></video>':'<img class="original-entry-poster" src="assets-v2/watercolor-entry-first.png" alt="原来的珍猪银行门面与入口">'}</div>`;}
function layout(){}
function cancel(){clearTimeout(stallTimer);epoch++;controller?.abort();controller=null;if(activeVideo)activeVideo.pause();activeVideo=null;finishActive=null;}
function start(root,onArrive){cancel();const scene=root.querySelector('.original-video-scene'),video=scene?.querySelector('video');if(!video)return;const token=epoch;controller=new AbortController();const signal=controller.signal;activeVideo=video;let done=false;
 function finish(){clearTimeout(stallTimer);if(done||token!==epoch||!scene.isConnected)return;done=true;video.pause();controller?.abort();controller=null;activeVideo=null;finishActive=null;scene.classList.add('has-arrived');scene.innerHTML=counter('happy');onArrive();}
 function failure(){clearTimeout(stallTimer);if(done||token!==epoch||!scene.isConnected||scene.querySelector('.entry-video-error'))return;const box=document.createElement('div');box.className='entry-video-error';box.setAttribute('role','status');box.innerHTML='<span>入场动画暂时未加载完成</span><button type="button" class="button">重新播放</button>';box.querySelector('button').addEventListener('click',()=>{box.remove();video.load();video.play().catch(failure);},{once:true});scene.append(box);}
 finishActive=finish;
 // The original camera is at its final pose at 10.4 s. Match that exact frame to the interactive counter.
 video.addEventListener('timeupdate',()=>{clearTimeout(stallTimer);if(video.currentTime>=10.5)finish();},{signal});
 video.addEventListener('waiting',()=>{clearTimeout(stallTimer);stallTimer=setTimeout(failure,10000);},{signal});
 video.addEventListener('playing',()=>clearTimeout(stallTimer),{signal});
 video.addEventListener('ended',finish,{signal});video.addEventListener('error',failure,{signal});
 stallTimer=setTimeout(failure,10000);video.play().catch(failure);
}
function skip(){finishActive?.();}
window.SketchBank={counter,entrance,layout,start,cancel,skip,setMood};
}());
