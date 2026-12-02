/* Progressive native playback; retain full resolution/fps and reuse the earlier HQ cache. */
(() => {
  'use strict';
  const intro=document.querySelector('#intro-video'),loop=document.querySelector('#loop-video');
  if(!intro||!loop)return;
  const button=document.querySelector('#motion-toggle'),label=document.querySelector('#motion-label');
  const skip=document.querySelector('#skip-intro'),caption=document.querySelector('#scene-caption');
  const message=document.querySelector('#media-message'),status=document.querySelector('#background-status');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clips=new Map(),compatibility=new WeakSet();
  const av1=typeof intro.canPlayType==='function'&&Boolean(intro.canPlayType('video/mp4; codecs="av01.0.12M.08"'));
  const entered=performance.now();let saved=null;
  try{saved=sessionStorage.getItem('tiannan.login.motion.v1')}catch{}
  let pausedByUser=reduced.matches||saved==='paused';
  let active=intro,target=intro,sceneName='intro',operation=0,pending=null,timer,messageTimer,disposed=false;
  document.body.dataset.videoQuality='1080p-hq';
  window.LoginBackground=Object.freeze({get active(){return active},get sceneName(){return sceneName}});
  function notify(text){clearTimeout(messageTimer);message.textContent=text;message.hidden=false;messageTimer=setTimeout(()=>message.hidden=true,6000)}
  function sync(){
    document.body.dataset.motionPaused=String(pausedByUser||active.paused);
    button.setAttribute('aria-pressed',String(pausedByUser));
    button.setAttribute('aria-label',pausedByUser?'播放背景画面':'暂停背景画面');
    label.textContent=pausedByUser?'播放画面':'暂停画面';
  }
  function clearStatus(){if(status){status.hidden=true;status.textContent=''}}
  function bufferedAhead(video){
    for(let i=0;i<video.buffered.length;i++){
      if(video.buffered.start(i)<=video.currentTime+.05&&video.buffered.end(i)>video.currentTime)return video.buffered.end(i)-video.currentTime;
    }
    return 0;
  }
  function complete(video){return Number.isFinite(video.duration)&&bufferedAhead(video)>=video.duration-video.currentTime-.15}
  function ready(video){
    if(video.readyState<2)return false;
    const clip=clips.get(video),ahead=bufferedAhead(video),remaining=video.duration-video.currentTime;
    if(clip?.blob||complete(video))return true;
    if(!clip||!Number.isFinite(remaining))return false;
    const elapsed=Math.max(.25,(performance.now()-clip.began)/1000);
    const speed=(video.currentTime+ahead)/elapsed;
    // With adequate throughput only a short lead is needed. On a genuinely slow
    // connection keep enough reserve to avoid repeated stalls instead of lowering fps.
    const confidence=clip.fast ? .95 : .8;
    const lead=Math.min(remaining,Math.max(clip.fast?4:5,remaining*Math.max(0,1-speed*confidence)+2));
    return ahead>=lead;
  }
  function release(video){
    video.pause();video.preload='none';
    if(video.getAttribute('src')){video.removeAttribute('src');video.load()}
    const clip=clips.get(video);if(clip?.url)URL.revokeObjectURL(clip.url);
    clips.delete(video);
  }
  async function prepare(video){
    const existing=clips.get(video);if(existing)return existing.promise;
    const clip={began:performance.now(),url:null,blob:false,fast:false,promise:null};clips.set(video,clip);
    const original=new URL(video.getAttribute('data-src'),location.href).href;
    const efficient=av1&&!compatibility.has(video)&&video.getAttribute('data-src-fast');
    const source=efficient?new URL(efficient,location.href).href:original;
    clip.promise=(async()=>{
      // People who already downloaded yesterday's full clip should not download it again.
      let response;try{response=await(await caches.open('y-blog-login-hq-v2')).match(original)}catch{}
      if(response){const blob=await response.blob();if(clips.get(video)!==clip||disposed)return;clip.url=URL.createObjectURL(blob);clip.blob=true}
      if(clips.get(video)!==clip||disposed)return;
      clip.began=performance.now();clip.fast=Boolean(efficient)&&!clip.blob;video.preload='auto';
      video.setAttribute('src',clip.url||source);video.dataset.delivery=clip.blob?'saved-cache':'progressive';
      video.dataset.encoding=clip.fast?'av1':'h264';
      video.load();
    })();
    return clip.promise;
  }
  function activate(video){
    const previous=active;active=video;sceneName=video===intro?'intro':'loop';document.body.dataset.scene=sceneName;
    if(previous!==video){video.classList.add('is-visible');previous.classList.remove('is-visible');previous.pause();setTimeout(()=>{if(previous!==active&&previous!==target)release(previous)},1100)}
    caption.textContent=sceneName==='intro'?'阴魔斩 · 片头':'韩立 VS 温天仁 · 循环';skip.textContent=sceneName==='intro'?'跳过片头 →':'重播片头 ↻';
    document.dispatchEvent(new CustomEvent('login:scenechange'));sync();
  }
  async function attempt(){
    const request=pending;if(!request||request.starting||pausedByUser||disposed||document.hidden)return;
    const {video,ticket,restart}=request;
    if(restart&&video.readyState>=1){video.currentTime=0;request.restart=false}
    if(!ready(video))return;
    request.starting=true;activate(video);clearStatus();
    try{
      await video.play();
      if(ticket!==operation||pausedByUser||document.hidden||disposed)video.pause();
      else if(pending===request)pending=null;
    }catch(error){
      if(ticket!==operation)return;
      pausedByUser=true;pending=null;
      notify(error.name==='NotAllowedError'?'点击播放按钮，即可播放背景画面。':'背景播放暂时未就绪，点击播放按钮重试。');
    }finally{sync()}
  }
  function watch(){
    clearTimeout(timer);
    if(!pending||pausedByUser||document.hidden||disposed)return;
    if(performance.now()-pending.began>900&&status){status.textContent='正在缓冲高清背景…';status.hidden=false}
    attempt();timer=setTimeout(watch,500);
  }
  async function openScene(video,{restart=false}={}){
    const ticket=++operation;target=video;clearTimeout(timer);pending=null;
    if(video!==active){active.pause();if(!complete(active))release(active)}
    if(pausedByUser){if(video.getAttribute('data-poster'))video.poster=video.getAttribute('data-poster');activate(video);clearStatus();return}
    pending={video,ticket,restart,began:performance.now(),starting:false};sync();
    try{await prepare(video);if(ticket===operation&&!disposed)watch()}
    catch(error){if(ticket!==operation)return;pending=null;pausedByUser=true;clearStatus();notify('背景暂时无法加载，点击播放按钮重试。登录不受影响。');sync()}
  }
  function prefetchLoop(){
    // Only load the second stream after the first is completely buffered.
    if(active===intro&&target===intro&&!pausedByUser&&!document.hidden&&complete(intro))prepare(loop).catch(()=>{});
  }
  [intro,loop].forEach(video=>{
    video.muted=true;video.defaultMuted=true;
    for(const event of ['loadeddata','loadedmetadata','canplay','progress'])video.addEventListener(event,()=>{attempt();prefetchLoop()});
    for(const event of ['playing','pause','ended'])video.addEventListener(event,sync);
    video.addEventListener('playing',()=>{if(!video.dataset.startupMs)video.dataset.startupMs=String(Math.round(performance.now()-entered));clearStatus()});
    video.addEventListener('waiting',()=>{
      if(video===active&&video===target&&!pausedByUser&&!pending){video.pause();pending={video,ticket:++operation,restart:false,began:performance.now(),starting:false};watch()}
    });
    video.addEventListener('error',()=>{
      if(video!==target||disposed)return;
      if(clips.get(video)?.fast&&[3,4].includes(video.error?.code)){
        compatibility.add(video);release(video);openScene(video);return;
      }
      pending=null;pausedByUser=true;clearStatus();notify('高清背景暂时无法加载，点击播放按钮重试。登录不受影响。');sync();
    });
    video.addEventListener('timeupdate',()=>{prefetchLoop();const q=video.getVideoPlaybackQuality?.();if(q){video.dataset.decodedFrames=String(q.totalVideoFrames);video.dataset.droppedFrames=String(q.droppedVideoFrames)}});
  });
  loop.loop=true;intro.addEventListener('ended',()=>openScene(loop));
  button.addEventListener('click',()=>{
    pausedByUser=!pausedByUser;try{sessionStorage.setItem('tiannan.login.motion.v1',pausedByUser?'paused':'playing')}catch{}
    if(pausedByUser){++operation;pending=null;clearTimeout(timer);active.pause();clearStatus()}
    else{if(target.error)release(target);openScene(target)}sync();
  });
  skip.addEventListener('click',()=>openScene(target===intro?loop:intro,{restart:true}));
  reduced.addEventListener('change',event=>{if(event.matches){pausedByUser=true;++operation;pending=null;active.pause();clearTimeout(timer);clearStatus();sync()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){active.pause();clearTimeout(timer)}else if(!pausedByUser)openScene(target)});
  window.addEventListener('pagehide',()=>{disposed=true;++operation;pending=null;clearTimeout(timer);for(const video of [intro,loop])release(video)});
  window.addEventListener('pageshow',event=>{if(event.persisted){disposed=false;if(!pausedByUser)openScene(target)}});
  function begin(){if(!pausedByUser)openScene(intro);else sync()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin,{once:true});else begin();
})();
