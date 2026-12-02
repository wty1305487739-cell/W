(() => {
  'use strict';
  if(window.TiannanMusic)return;
  const COVER='assets/tracks/mini-cover-original.jpg';
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  const finite=value=>Number.isFinite(value)?value:0;
  const format=seconds=>`${Math.floor(finite(seconds)/60).toString().padStart(2,'0')}:${Math.floor(finite(seconds)%60).toString().padStart(2,'0')}`;
  function readPreference(name,fallback){for(const key of [`tiannan.environment.baiqiao.${name}`,`baiqiao.${name}`]){try{const raw=localStorage.getItem(key);if(raw!==null){const value=JSON.parse(raw);if(typeof value===typeof fallback)return value;}}catch{}}return fallback;}
  function savePreference(name,value){try{localStorage.setItem(`tiannan.environment.baiqiao.${name}`,JSON.stringify(value));}catch{}}
  const audio=document.createElement('audio');audio.id='tiannan-music-audio';audio.hidden=true;audio.preload='metadata';audio.setAttribute('aria-hidden','true');
  const initialVolume=Number(readPreference('volume',.65));audio.volume=Number.isFinite(initialVolume)?clamp(initialVolume,0,1):.65;
  audio.muted=Boolean(readPreference('muted',false));audio.loop=Boolean(readPreference('loop',false));
  let tracks=[{id:'bufan-local',title:'不凡',artist:'王铮亮',src:'assets/bufan.m4a',coverUrl:COVER,local:false,duration:218.26757369614512,sha256:'9c5b95942a92a1a4c84b0f13201d66de9814e172a3860c7801951ff817ed153b'}];
  let index=0,message='',lastError=null,loading=true,hasPlayed=false,playSerial=0,lastPublished=0,publishTimer=0;
  const subscribers=new Set(),objectURLs=new Map(),blobRecords=new Map();
  const mount=()=>{if(!audio.isConnected)document.body.append(audio);};
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
  audio.src=tracks[0].src;
  function getState(){const duration=finite(audio.duration);return{tracks:tracks.map(track=>({...track})),index,track:tracks[index]?{...tracks[index]}:null,paused:audio.paused,volume:audio.volume,muted:audio.muted,loop:audio.loop,currentTime:finite(audio.currentTime),duration,ready:duration>0,loading,error:lastError,message};}
  function flush(){publishTimer=0;lastPublished=performance.now();const state=getState();for(const fn of subscribers){try{fn(state);}catch(error){console.error('TiannanMusic subscriber:',error);}}}
  function emit(){if(publishTimer)return;publishTimer=setTimeout(flush,Math.max(0,100-(performance.now()-lastPublished)));}
  function subscribe(fn){if(typeof fn!=='function')throw new TypeError('subscribe needs a function');subscribers.add(fn);fn(getState());return()=>subscribers.delete(fn);}
  async function play(){
    if(!tracks[index]){message='请先添加一首歌曲。';emit();return false;}
    const token=++playSerial;lastError=null;message='';
    if(audio.error){loading=true;audio.load();}
    try{const request=audio.play();emit();await request;if(token!==playSerial)return false;hasPlayed=true;loading=false;emit();return true;}
    catch(error){if(token!==playSerial||error.name==='AbortError')return false;loading=false;lastError='歌曲暂时无法播放，请重试或选择其他音频。';message=lastError;emit();return false;}
  }
  function pause(){++playSerial;audio.pause();message='已暂停';emit();}
  function toggle(){return audio.paused?play():pause();}
  async function select(nextIndex,{autoplay=true}={}){
    nextIndex=Number(nextIndex);
    if(!Number.isInteger(nextIndex)||nextIndex<0||nextIndex>=tracks.length){message='没有找到这首歌曲。';emit();return false;}
    if(nextIndex!==index||!audio.getAttribute('src')){++playSerial;audio.pause();index=nextIndex;lastError=null;loading=true;message='';audio.src=tracks[index].src;audio.load();emit();}
    if(autoplay)return play();pause();return true;
  }
  function step(direction){if(tracks.length<2){message='当前只有一首歌曲，请先添加其他歌曲。';emit();return Promise.resolve(false);}return select((index+direction+tracks.length)%tracks.length,{autoplay:true});}
  function seek(seconds){const duration=finite(audio.duration);seconds=Number(seconds);if(!(duration>0)||!Number.isFinite(seconds)){message='歌曲还在载入，稍后可调整进度。';emit();return false;}audio.currentTime=clamp(seconds,0,duration);message=`已定位 ${format(audio.currentTime)}`;emit();return true;}
  function setVolume(value){value=Number(value);if(!Number.isFinite(value))return audio.volume;audio.volume=clamp(value,0,1);if(audio.volume>0&&audio.muted)audio.muted=false;savePreference('volume',audio.volume);savePreference('muted',audio.muted);message=`音量 ${Math.round(audio.volume*100)}%`;emit();return audio.volume;}
  function toggleMuted(){audio.muted=!audio.muted;savePreference('muted',audio.muted);message=audio.muted?'已静音，音量设置保留':`已恢复 ${Math.round(audio.volume*100)}% 音量`;emit();return audio.muted;}
  const loopObserver=new MutationObserver(()=>{savePreference('loop',audio.loop);emit();});loopObserver.observe(audio,{attributes:true,attributeFilter:['loop']});
  audio.addEventListener('volumechange',()=>{savePreference('volume',audio.volume);savePreference('muted',audio.muted);emit();});
  audio.addEventListener('loadstart',()=>{loading=true;lastError=null;emit();});
  audio.addEventListener('loadedmetadata',()=>{loading=false;lastError=null;if(tracks[index]&&Number.isFinite(audio.duration)){tracks[index].duration=audio.duration;const record=blobRecords.get(tracks[index].id);if(record){record.duration=audio.duration;putRecord(record).catch(()=>{});}}emit();});
  audio.addEventListener('canplay',()=>{loading=false;lastError=null;emit();});
  audio.addEventListener('waiting',()=>{if(!audio.paused)loading=true;emit();});
  audio.addEventListener('playing',()=>{hasPlayed=true;loading=false;lastError=null;message='';emit();});
  audio.addEventListener('play',emit);
  for(const event of ['pause','timeupdate','durationchange','seeking','seeked','progress'])audio.addEventListener(event,emit);
  audio.addEventListener('error',()=>{loading=false;lastError='这首音频未能载入或解码，请重试或选择其他歌曲。';message=lastError;emit();});
  audio.addEventListener('ended',()=>{if(audio.loop){audio.currentTime=0;play();}else if(index+1<tracks.length)select(index+1,{autoplay:true});else{message='歌曲已播完';emit();}});

  let databasePromise;
  function database(){if(databasePromise)return databasePromise;databasePromise=new Promise((resolve,reject)=>{if(!window.indexedDB){reject(new Error('IndexedDB unavailable'));return;}const request=indexedDB.open('tiannan-music-library',1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('tracks'))request.result.createObjectStore('tracks',{keyPath:'id'});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Library unavailable'));request.onblocked=()=>reject(new Error('Library busy'));});return databasePromise;}
  async function getRecords(){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('tracks','readonly'),request=tx.objectStore('tracks').getAll();request.onsuccess=()=>resolve(request.result||[]);request.onerror=()=>reject(request.error);});}
  async function putRecord(record){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').put(record);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('Save failed'));tx.onabort=()=>reject(tx.error||new Error('Save aborted'));});}
  function normalise(raw,local=false){if(!raw||typeof raw!=='object')return null;const src=String(raw.src||raw.audioUrl||'');if(!src)return null;return{id:String(raw.id||src),title:String(raw.title||raw.name||'未命名音频'),artist:String(raw.artist||'本地添加'),album:String(raw.album||''),src,coverUrl:String(raw.coverUrl||raw.cover||COVER),duration:Math.max(0,Number(raw.duration)||0),sha256:String(raw.sha256||''),local,fingerprint:String(raw.fingerprint||'')};}
  function merge(incoming){const current=tracks[index],all=[];const ids=new Set(),hashes=new Set(),sources=new Set();for(const row of incoming){const track=normalise(row,row.local);if(!track||ids.has(track.id)||(track.sha256&&hashes.has(track.sha256))||sources.has(track.src))continue;ids.add(track.id);if(track.sha256)hashes.add(track.sha256);sources.add(track.src);all.push(track);}if(!all.length)return;tracks=all;const found=tracks.findIndex(track=>track.id===current?.id||track.src===current?.src||(track.sha256&&track.sha256===current?.sha256));index=found>=0?found:0;if(found<0&&audio.paused){audio.src=tracks[index].src;audio.load();}emit();}
  function fromRecord(record){if(!(record?.blob instanceof Blob))return null;let url=objectURLs.get(record.id);if(!url){url=URL.createObjectURL(record.blob);objectURLs.set(record.id,url);}blobRecords.set(record.id,record);return normalise({...record,src:url,coverUrl:COVER},true);}
  async function digest(file){if(!crypto.subtle)return '';const data=await file.arrayBuffer();return[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(byte=>byte.toString(16).padStart(2,'0')).join('');}
  async function addFiles(fileList){
    await libraryReady;
    let added=0,skipped=0,persisted=true;const errors=[];
    for(const file of Array.from(fileList||[])){
      if(!(file instanceof Blob)||!file.size||(!String(file.type).startsWith('audio/')&&!/\.(mp3|m4a|aac|wav|ogg|oga|flac|webm|opus)$/i.test(file.name||''))){skipped++;continue;}
      try{
        const hash=await digest(file),fingerprint=`${file.name}|${file.size}|${file.lastModified||0}`;
        if(tracks.some(track=>(hash&&track.sha256===hash)||track.fingerprint===fingerprint)){skipped++;continue;}
        const id=hash?`local-${hash}`:`local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const record={id,title:String(file.name||'本地音频').replace(/\.[^.]+$/,''),artist:'本地添加',fileName:String(file.name||''),mimeType:file.type,size:file.size,fingerprint,sha256:hash,addedAt:Date.now(),duration:0,blob:file};
        try{await putRecord(record);}catch(error){persisted=false;errors.push('当前浏览器未能保存部分音频，刷新后需重新添加。');}
        const track=fromRecord(record);if(track){tracks.push(track);added++;}
      }catch(error){skipped++;errors.push(`未能读取 ${file.name||'音频文件'}`);}
    }
    message=added?`已添加 ${added} 首歌曲${persisted?'，已保存在本浏览器':'；部分文件未能持久保存'}${skipped?`，跳过 ${skipped} 个重复或不支持的文件`:''}`:skipped?'没有添加新歌曲：文件重复或格式不支持。':'请选择音频文件。';emit();return{added,skipped,persisted,errors};
  }
  const libraryReady=(async()=>{
    const results=await Promise.allSettled([fetch('assets/tracks/tracks.json',{cache:'no-cache'}).then(response=>{if(!response.ok)throw new Error('Track manifest unavailable');return response.json();}),getRecords()]);
    let builtins=tracks.filter(track=>!track.local);
    if(results[0].status==='fulfilled'){const raw=results[0].value;const list=Array.isArray(raw)?raw:raw.tracks;if(Array.isArray(list)){const found=list.map(row=>normalise(row,false)).filter(Boolean);if(found.length)builtins=found;}}
    const locals=results[1].status==='fulfilled'?results[1].value.sort((a,b)=>(a.addedAt||0)-(b.addedAt||0)||String(a.fileName||a.title||'').localeCompare(String(b.fileName||b.title||''))).map(fromRecord).filter(Boolean):[];
    merge([...builtins,...tracks.filter(track=>track.local),...locals]);
  })();
  window.TiannanMusic={audio,getState,subscribe,toggle,play,pause,select,next:()=>step(1),previous:()=>step(-1),seek,setVolume,toggleMuted,addFiles};

  // Reuse the original blog's round cover / centre-hole styling and its illustration asset.
  function createMini(){
    if(document.getElementById('tiannan-mini-music'))return;
    const mini=document.createElement('aside');mini.id='tiannan-mini-music';mini.className='tn-music-mini';mini.hidden=true;mini.setAttribute('aria-label','悬浮音乐播放器');
    mini.innerHTML='<button type="button" class="tn-mini-cover" aria-label="悬浮播放器播放"><img src="assets/tracks/mini-cover-original.jpg" alt="当前歌曲封面" draggable="false"><span class="tn-mini-hole" aria-hidden="true"></span><span class="tn-mini-action" aria-hidden="true"></span></button><a class="tn-mini-return" href="#baiqiao" aria-label="返回百巧院音乐" title="返回百巧院音乐"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></a><span class="tn-mini-status" role="status" aria-live="polite"></span>';
    document.body.append(mini);
    const cover=mini.querySelector('.tn-mini-cover'),image=mini.querySelector('img'),action=mini.querySelector('.tn-mini-action'),status=mini.querySelector('.tn-mini-status');
    let drag=null,suppress=0,position=null,lastPaused=null;
    const show=state=>{
      mini.hidden=!hasPlayed||location.hash.slice(1)==='baiqiao';
      mini.classList.toggle('is-playing',!state.paused&&!state.loading);mini.classList.toggle('is-paused',state.paused);
      const src=state.track?.coverUrl||COVER;if(image.getAttribute('src')!==src)image.src=src;
      const title=state.track?.title||'音乐';cover.setAttribute('aria-label',state.paused?'悬浮播放器播放':'悬浮播放器暂停');cover.title=`${title} · ${state.track?.artist||''}｜点击${state.paused?'播放':'暂停'}，拖动移动`;
      if(lastPaused!==state.paused){lastPaused=state.paused;action.innerHTML=state.paused?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';}
      const text=state.error||state.message||`${title}，${state.paused?'已暂停':'播放中'}`;if(status.textContent!==text)status.textContent=text;
    };
    function place(){if(!position)return;const width=mini.offsetWidth||110,height=mini.offsetHeight||76;position.x=clamp(position.x,10,Math.max(10,innerWidth-width-10));position.y=clamp(position.y,65,Math.max(65,innerHeight-height-10));mini.classList.toggle('is-left-edge',position.x<82);Object.assign(mini.style,{left:`${position.x}px`,top:`${position.y}px`,right:'auto',bottom:'auto'});}
    cover.addEventListener('click',event=>{if(performance.now()<suppress){event.preventDefault();return;}toggle();});
    cover.addEventListener('pointerdown',event=>{if(event.button!==0)return;const rect=mini.getBoundingClientRect();drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:rect.x,startY:rect.y,moved:false};});
    window.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(Math.hypot(dx,dy)>5&&!drag.moved){drag.moved=true;cover.setPointerCapture(event.pointerId);}if(!drag.moved)return;event.preventDefault();position={x:drag.startX+dx,y:drag.startY+dy};place();},{passive:false});
    const release=event=>{if(!drag||event.pointerId!==drag.id)return;if(drag.moved)suppress=performance.now()+250;if(cover.hasPointerCapture(event.pointerId))cover.releasePointerCapture(event.pointerId);drag=null;};window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
    image.addEventListener('error',()=>{if(image.getAttribute('src')!==COVER)image.src=COVER;});
    window.addEventListener('resize',place);window.addEventListener('hashchange',()=>show(getState()));subscribe(show);
  }
  if(document.body)createMini();else document.addEventListener('DOMContentLoaded',createMini,{once:true});
})();
