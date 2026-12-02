/* The room is the player. Audio ownership belongs to the persistent music session. */
(() => {
  'use strict';
  window.ENV_MODULES ||= {};
  const W=1672,H=941,PAGE_SIZE=6;
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  const time=value=>Number.isFinite(value)?`${Math.floor(value/60).toString().padStart(2,'0')}:${Math.floor(value%60).toString().padStart(2,'0')}`:'--:--';
  const put=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  function inverseCss(m){
    const[a,b,c,d,e,f,g,h,i]=m;
    const v=[e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d];
    const k=v[8];const n=v.map(value=>value/k);
    return `matrix3d(${[n[0],n[3],0,n[6],n[1],n[4],0,n[7],0,0,1,0,n[2],n[5],0,n[8]].join(',')})`;
  }
  window.ENV_MODULES.baiqiao=ctx=>{
    const music=window.TiannanMusic;
    if(!music)throw new Error('Music session is unavailable');
    const world=ctx.stage;
    world.classList.add('instrument-world');world.dataset.instrument='physical';
    world.style.setProperty('--instrument-clean-scene',"url('assets/instrument/baiqiao-book-cover.png')");
    let state=music.getState(),dead=false,raf=0,listPage=0,listSignature='',lastSelectedIndex=state.index,dialDrag=null,knobDrag=null,preview=null,bookOpen=false,popup=null,trackQuery='';
    const point=event=>{const b=world.getBoundingClientRect();return{x:(event.clientX-b.left)/b.width*W,y:(event.clientY-b.top)/b.height*H};};
    const needle=document.createElement('div');needle.className='instrument-needle-layer';needle.setAttribute('aria-hidden','true');
    needle.innerHTML='<img src="assets/instrument/progress-needle.png" width="1672" height="941" alt="" draggable="false">';
    world.append(needle);
    const hub=document.createElement('div');hub.className='instrument-hub-cover';hub.setAttribute('aria-hidden','true');world.append(hub);
    const knobTexture=ctx.surface({quad:[[1340,577],[1527,582],[1531,669],[1337,666]],width:190,height:190,className:'instrument-knob-texture',label:'可转动的音量轮顶盖'});
    knobTexture.setAttribute('aria-hidden','true');
    knobTexture.innerHTML='<img class="instrument-knob-rotor" src="assets/instrument/volume-cap.png" width="190" height="190" alt="" draggable="false">';
    const rotor=knobTexture.querySelector('img');
    const jade=ctx.surface({quad:[[744,416],[889,417],[889,526],[744,525]],width:145,height:110,className:'instrument-jade-light',label:'玉佩播放状态'});
    jade.setAttribute('aria-hidden','true');
    const bookQuad=[[251,648],[589,624],[713,849],[297,908]];
    const book=ctx.surface({quad:bookQuad,width:420,height:440,className:'instrument-book',label:'桌上的曲目册'});book.dataset.selfContained='true';book.dataset.open='false';
    book.innerHTML='<div class="instrument-book-space"><div class="instrument-book-pages" aria-label="曲目册内页" aria-hidden="true"><div class="instrument-score"></div></div><div class="instrument-book-cover"><div class="instrument-cover-front"><button type="button" class="instrument-open-book" aria-label="打开曲目册，查看歌曲列表" aria-expanded="false"><span class="instrument-cover-texture" aria-hidden="true"><img src="assets/instrument/baiqiao-book-cover.png" width="1672" height="941" alt="" draggable="false"></span></button></div><div class="instrument-cover-back" aria-hidden="true"></div></div></div>';
    const pages=book.querySelector('.instrument-book-pages'),cover=book.querySelector('.instrument-book-cover'),openButton=book.querySelector('.instrument-open-book'),score=book.querySelector('.instrument-score');
    pages.inert=true;
    book.querySelector('.instrument-cover-texture img').style.transform=inverseCss(AtlasProjective.rectToQuad(420,440,bookQuad).homography);
    score.innerHTML='<header class="instrument-score-head"><span>曲目</span><span class="instrument-score-time">00:00 / --:--</span><button type="button" data-score="close" aria-label="合上曲目册">合上</button></header><div class="instrument-track-list" aria-label="歌单曲目"></div><footer class="instrument-score-foot"><button type="button" data-score="previous" aria-label="歌单前一页">前页</button><button type="button" data-score="add">添曲</button><button type="button" data-score="next" aria-label="歌单后一页">后页</button><span class="instrument-score-volume">音量</span></footer><p class="instrument-score-message" role="status" aria-live="polite"></p>';
    const list=score.querySelector('.instrument-track-list'),message=score.querySelector('.instrument-score-message');
    const fileInput=document.createElement('input');fileInput.type='file';fileInput.accept='audio/*,.m4a,.mp3,.wav,.ogg,.flac,.aac';fileInput.multiple=true;fileInput.hidden=true;fileInput.setAttribute('aria-label','选择要加入曲册的本地歌曲');world.append(fileInput);
    const icons={play:'M8 5v14l11-7Z',pause:'M8 5v14M16 5v14',previous:'M6 5v14M18 6l-9 6 9 6Z',next:'M18 5v14M6 6l9 6-9 6Z',volume:'M11 4 5 9H2v6h3l6 5V4Zm5 4c3 2 3 6 0 8m3-11c6 4 6 10 0 14',muted:'M11 4 5 9H2v6h3l6 5V4Zm5 5 6 6m0-6-6 6',loop:'M4 9a7 7 0 0 1 12-5l3 3m0-5v5h-5M20 15A7 7 0 0 1 8 20l-3-3m0 5v-5h5',search:'m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',plus:'M12 5v14M5 12h14'};
    const icon=name=>`<svg viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
    function pageForSelected(index){
      if(!trackQuery)return Math.floor(index/PAGE_SIZE);
      const filtered=state.tracks.map((track,originalIndex)=>({track,originalIndex})).filter(({track})=>`${track.title} ${track.artist}`.toLocaleLowerCase().includes(trackQuery));
      const position=filtered.findIndex(track=>track.originalIndex===index);
      return position<0?listPage:Math.floor(position/PAGE_SIZE);
    }
    function updatePopup(){
      if(!popup)return;
      const live=music.getState(),track=live.track||{},p=popup;
      put(p.title,track.title||'选择歌曲');put(p.artist,track.artist||'本地音乐');
      const coverSrc=track.coverUrl||'assets/tracks/mini-cover-original.jpg';if(p.cover.getAttribute('src')!==coverSrc)p.cover.src=coverSrc;
      put(p.status,live.error?'播放失败':live.loading?'载入中':live.paused?'已暂停':'正在播放');
      const duration=music.audio.duration,ready=Number.isFinite(duration)&&duration>0;
      const current=p.seeking&&ready?Number(p.seek.value)/1000*duration:music.audio.currentTime||0;
      put(p.current,time(current));put(p.duration,ready?time(duration):'--:--');p.seek.disabled=!ready;
      if(!p.seeking)p.seek.value=String(ready?Math.round(current/duration*1000):0);
      p.seek.setAttribute('aria-valuetext',`${time(current)}，共${ready?time(duration):'--:--'}`);p.seek.style.setProperty('--progress',`${ready?current/duration*100:0}%`);
      const playing=!live.paused;p.play.setAttribute('aria-label',`${playing?'暂停':'播放'}当前歌曲`);p.play.setAttribute('aria-pressed',String(playing));
      if(p.playing!==playing){p.playing=playing;p.play.innerHTML=icon(playing?'pause':'play');}
      p.previous.disabled=live.tracks.length<2;p.next.disabled=live.tracks.length<2;p.loop.setAttribute('aria-pressed',String(live.loop));
      p.volume.value=String(Math.round(live.volume*100));put(p.volumeValue,`${Math.round(live.volume*100)}%`);p.mute.setAttribute('aria-label',live.muted?'取消静音':'静音');p.mute.setAttribute('aria-pressed',String(live.muted));
      if(p.muted!==live.muted){p.muted=live.muted;p.mute.innerHTML=icon(live.muted?'muted':'volume');}
      put(p.count,`${live.tracks.length} 首歌曲`);
    }
    function restoreFloating(restoreFocus=true){
      if(!popup)return;
      const p=popup;popup=null;bookOpen=false;trackQuery='';
      pages.append(score);world.append(fileInput);book.classList.remove('is-open');book.dataset.open='false';pages.inert=true;pages.setAttribute('aria-hidden','true');cover.inert=false;openButton.setAttribute('aria-expanded','false');
      world.inert=p.worldInert;ctx.roomUI.inert=p.uiInert;p.nav.inert=p.navInert;p.controller.abort();p.overlay.remove();
      if(restoreFocus&&!dead&&openButton.isConnected)openButton.focus({preventScroll:true});
    }
    function setBookOpen(value){
      if(!value){restoreFloating();return;}
      if(popup||dead)return;bookOpen=true;trackQuery='';
      const overlay=document.createElement('section');overlay.className='instrument-music-dialog';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','instrument-music-title');
      overlay.innerHTML=`<div class="instrument-music-window"><header class="music-window-header"><div><p>百巧院 · 音乐</p><h2 id="instrument-music-title">曲目</h2></div><button type="button" class="music-window-close" aria-label="关闭歌单">×</button></header><div class="music-window-body"><aside class="music-current-panel" aria-label="当前曲目播放器"><img class="music-current-cover" alt="当前曲目封面"><div class="music-current-info"><span class="music-current-status" aria-live="polite">已暂停</span><h3 class="music-current-title"></h3><p class="music-current-artist"></p></div><div class="music-current-progress"><div><span class="music-current-time">00:00</span><span class="music-current-duration">--:--</span></div><input class="music-popup-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="歌单播放进度"></div><div class="music-current-transport"><button type="button" data-popup="previous" aria-label="上一曲">${icon('previous')}</button><button type="button" data-popup="play" class="music-popup-play" aria-label="播放当前歌曲">${icon('play')}</button><button type="button" data-popup="next" aria-label="下一曲">${icon('next')}</button><button type="button" data-popup="loop" class="music-popup-loop" aria-label="单曲循环" aria-pressed="false">${icon('loop')}</button></div><div class="music-current-volume"><button type="button" data-popup="mute" aria-label="静音">${icon('volume')}</button><input class="music-popup-volume" type="range" min="0" max="100" step="1" value="0" aria-label="歌单音量"><output class="music-popup-volume-value">0%</output></div></aside><section class="music-library-panel" aria-label="歌曲列表"><div class="music-library-heading"><div><h3>歌曲列表</h3><span class="music-library-count"></span></div><button type="button" data-popup="add" class="music-library-add">${icon('plus')}<span>添加歌曲</span></button></div><label class="music-library-search">${icon('search')}<input type="search" placeholder="搜索歌曲或歌手" aria-label="搜索歌曲"></label><div class="music-library-content"></div></section></div></div>`;
      const nav=document.getElementById('realm-nav'),p={overlay,nav,controller:new AbortController(),worldInert:world.inert,uiInert:ctx.roomUI.inert,navInert:nav.inert,seeking:false};
      popup=p;
      const q=selector=>overlay.querySelector(selector),on=(el,type,fn,options={})=>el.addEventListener(type,fn,{...options,signal:p.controller.signal});
      Object.assign(p,{title:q('.music-current-title'),artist:q('.music-current-artist'),cover:q('.music-current-cover'),status:q('.music-current-status'),current:q('.music-current-time'),duration:q('.music-current-duration'),seek:q('.music-popup-seek'),play:q('[data-popup=play]'),previous:q('[data-popup=previous]'),next:q('[data-popup=next]'),loop:q('[data-popup=loop]'),volume:q('.music-popup-volume'),volumeValue:q('.music-popup-volume-value'),mute:q('[data-popup=mute]'),count:q('.music-library-count')});
      document.body.append(overlay);q('.music-library-content').append(score);overlay.append(fileInput);world.inert=true;ctx.roomUI.inert=true;nav.inert=true;book.dataset.open='true';openButton.setAttribute('aria-expanded','true');
      listPage=Math.floor(music.getState().index/PAGE_SIZE);update(music.getState());
      on(q('.music-window-close'),'click',()=>setBookOpen(false));on(overlay,'click',event=>{if(event.target===overlay)setBookOpen(false);});
      on(overlay,'click',event=>{const button=event.target.closest('[data-popup]');if(!button)return;const action=button.dataset.popup;if(action==='play')music.toggle();else if(action==='previous')music.previous();else if(action==='next')music.next();else if(action==='mute')music.toggleMuted();else if(action==='add')fileInput.click();else if(action==='loop')music.audio.loop=!music.audio.loop;updatePopup();});
      on(q('[aria-label="搜索歌曲"]'),'input',event=>{trackQuery=event.target.value.trim().toLocaleLowerCase();listPage=0;renderList();});
      on(p.volume,'input',()=>{music.setVolume(Number(p.volume.value)/100);updatePopup();});
      const commit=()=>{if(!p.seeking)return;p.seeking=false;music.seek(Number(p.seek.value)/1000*music.audio.duration);updatePopup();};
      on(p.seek,'pointerdown',()=>{if(!p.seek.disabled)p.seeking=true;});on(p.seek,'input',()=>{if(!p.seeking)music.seek(Number(p.seek.value)/1000*music.audio.duration);updatePopup();});on(p.seek,'change',commit);on(p.seek,'pointerup',commit);on(p.seek,'pointercancel',()=>{p.seeking=false;updatePopup();});
      on(overlay,'keydown',event=>{if(event.key!=='Tab')return;const items=[...overlay.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled)')].filter(el=>!el.hidden&&!el.closest('[inert]')&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');if(!items.length)return;if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0].focus();}});
      q('.music-window-close').focus({preventScroll:true});
    }
    ctx.listen(window,'hashchange',()=>{if(location.hash.slice(1)!=='baiqiao')restoreFloating(false);});
    ctx.listen(openButton,'click',()=>setBookOpen(true));
    const play=ctx.hotspot({rect:[733,411,174,121],label:'琴中玉佩，播放或暂停',className:'instrument-play-jade',onClick:()=>music.toggle()});
    play.style.clipPath='ellipse(49% 47% at 50% 50%)';play.setAttribute('aria-pressed','false');
    const previous=ctx.hotspot({polygon:[[261,437],[691,437],[690,550],[253,573]],label:'琴左侧，上一曲',className:'instrument-previous',onClick:()=>music.previous()});
    const next=ctx.hotspot({polygon:[[944,435],[1476,432],[1503,536],[944,558]],label:'琴右侧，下一曲',className:'instrument-next',onClick:()=>music.next()});
    const progress=ctx.hotspot({polygon:[[532,367],[531,255],[584,142],[684,74],[810,48],[937,78],[1047,160],[1103,281],[1104,413],[987,413],[819,383],[641,413],[528,413]],label:'大盘金针，调整播放进度',className:'instrument-progress'});
    progress.setAttribute('role','slider');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','100');progress.setAttribute('aria-valuenow','0');
    const volume=ctx.hotspot({rect:[1323,574,224,153],label:'右侧音量轮，拖动旋转或滚轮调节音量',className:'instrument-volume'});
    volume.style.clipPath='ellipse(49% 49% at 50% 50%)';volume.setAttribute('role','slider');volume.setAttribute('aria-valuemin','0');volume.setAttribute('aria-valuemax','100');
    function drawNeedle(){
      const audio=music.audio,ready=Number.isFinite(audio.duration)&&audio.duration>0;
      const fraction=preview!==null?preview:ready?clamp(audio.currentTime/audio.duration,0,1):0;
      const angle=-195+fraction*210;
      needle.style.transform=`rotate(${angle+43.7}deg)`;needle.dataset.angle=angle.toFixed(4);needle.dataset.progress=fraction.toFixed(6);
    }
    function frame(){if(dead)return;drawNeedle();if(!music.audio.paused||dialDrag)raf=requestAnimationFrame(frame);else raf=0;}
    function schedule(){if(!raf)raf=requestAnimationFrame(frame);}
    function renderList(){
      const tracks=state.tracks||[];
      const matches=tracks.map((track,originalIndex)=>({...track,originalIndex})).filter(track=>!trackQuery||`${track.title} ${track.artist}`.toLocaleLowerCase().includes(trackQuery));
      const maxPage=Math.max(0,Math.ceil(matches.length/PAGE_SIZE)-1);listPage=clamp(listPage,0,maxPage);
      const visible=matches.slice(listPage*PAGE_SIZE,(listPage+1)*PAGE_SIZE);
      const signature=JSON.stringify([listPage,trackQuery,...visible.map(t=>[t.id,t.title,t.artist,t.originalIndex])]);
      if(signature!==listSignature){
        listSignature=signature;
        list.innerHTML=visible.map((track,n)=>`<button type="button" class="instrument-track" data-track-index="${track.originalIndex}" aria-label="播放《${ctx.esc(track.title)}》"><span>${ctx.esc(track.title)}</span><small>${ctx.esc(track.artist||'本地曲目')}</small></button>`).join('')||'<p class="instrument-list-empty">没有匹配的歌曲</p>';
      }
      for(const button of list.querySelectorAll('[data-track-index]')){
        const selected=Number(button.dataset.trackIndex)===state.index;
        button.dataset.selected=String(selected);button.setAttribute('aria-current',selected?'true':'false');button.setAttribute('aria-pressed',String(selected&&!state.paused));
        const track=tracks[Number(button.dataset.trackIndex)];button.setAttribute('aria-label',`${selected&&!state.paused?'暂停':'播放'}《${track.title}》`);
      }
      score.querySelector('[data-score=previous]').disabled=listPage===0;
      score.querySelector('[data-score=next]').disabled=listPage===maxPage;
      score.querySelector('.instrument-score-foot').dataset.pageLabel=`${listPage+1} / ${maxPage+1}`;
      previous.setAttribute('aria-disabled',String(tracks.length<2));next.setAttribute('aria-disabled',String(tracks.length<2));
    }
    function update(snapshot){
      if(dead)return;state=snapshot;
      if(state.index!==lastSelectedIndex){listPage=pageForSelected(state.index);lastSelectedIndex=state.index;}
      const track=state.track,playing=!state.paused;
      play.setAttribute('aria-label',`琴中玉佩，${playing?'暂停':'播放'}${track?.title||'音乐'}`);play.setAttribute('aria-pressed',String(playing));
      play.dataset.playing=String(playing);jade.classList.toggle('is-playing',playing);jade.classList.toggle('is-buffering',Boolean(state.loading));
      const pct=Math.round(clamp(state.volume??0,0,1)*100);
      volume.setAttribute('aria-valuenow',String(pct));volume.setAttribute('aria-valuetext',`${state.muted?'已静音，':''}音量百分之${pct}`);volume.dataset.volume=String(pct);
      rotor.style.transform=`rotate(${-135+(state.volume||0)*270}deg)`;rotor.dataset.angle=String(-135+(state.volume||0)*270);
      knobTexture.classList.toggle('is-muted',Boolean(state.muted));
      const fraction=state.duration>0?clamp(state.currentTime/state.duration,0,1):0;
      progress.setAttribute('aria-valuenow',String(Math.round(fraction*100)));progress.setAttribute('aria-valuetext',`${time(state.currentTime)}，共${time(state.duration)}`);progress.setAttribute('aria-disabled',String(!state.ready));
      put(score.querySelector('.instrument-score-time'),`${time(state.currentTime)} / ${state.ready?time(state.duration):'--:--'}`);
      put(score.querySelector('.instrument-score-volume'),state.muted?'静音':`音量 ${pct}%`);
      const fallback=state.loading?'曲目载入中':playing?(state.muted?'正在播放 · 已静音':pct===0?(popup?'正在播放 · 当前音量为0':'正在播放 · 转动右侧轮子开启声音'):`正在播放 · ${track?.title||''}`):popup?'选择歌曲或点击播放':'点击玉佩播放，左右琴面切曲';
      put(message,state.error||state.message||fallback);
      world.dataset.musicState=state.error?'error':playing?'playing':'paused';world.dataset.trackId=track?.id||'';world.dataset.trackCount=String(state.tracks.length);
      renderList();drawNeedle();updatePopup();if(playing)schedule();
    }
    ctx.listen(score,'click',event=>{
      const trackButton=event.target.closest('[data-track-index]');
      if(trackButton){const index=Number(trackButton.dataset.trackIndex);if(index===state.index)music.toggle();else music.select(index,{autoplay:true});return;}
      const button=event.target.closest('[data-score]');if(!button)return;
      if(button.dataset.score==='close'){setBookOpen(false);return;}
      if(button.dataset.score==='add'){fileInput.click();return;}
      listPage+=button.dataset.score==='previous'?-1:1;renderList();
    });
    ctx.listen(fileInput,'change',async()=>{
      const files=[...(fileInput.files||[])];if(!files.length)return;
      try{await music.addFiles(files);if(dead)return;state=music.getState();listPage=Math.max(0,Math.ceil(state.tracks.length/PAGE_SIZE)-1);renderList();score.querySelector('[data-score=add]')?.focus({preventScroll:true});}
      catch(error){if(!dead)put(message,error.message||'歌曲未能加入，请重试');}
      finally{fileInput.value='';}
    });
    function fractionAt(event){const p=point(event);let angle=Math.atan2(p.y-330,p.x-819)*180/Math.PI;if(angle>30)angle-=360;return clamp((angle+195)/210,0,1);}
    ctx.listen(progress,'pointerdown',event=>{
      if(event.button!==0||!state.ready)return;event.preventDefault();dialDrag={pointer:event.pointerId};preview=fractionAt(event);progress.setPointerCapture(event.pointerId);drawNeedle();schedule();
    });
    ctx.listen(progress,'pointermove',event=>{if(dialDrag?.pointer!==event.pointerId)return;preview=fractionAt(event);drawNeedle();put(message,`松手定位至 ${time(preview*state.duration)}`);});
    const finishSeek=event=>{
      if(dialDrag?.pointer!==event.pointerId)return;
      const target=preview*state.duration;dialDrag=null;preview=null;if(progress.hasPointerCapture(event.pointerId))progress.releasePointerCapture(event.pointerId);music.seek(target);drawNeedle();
    };
    ctx.listen(progress,'pointerup',finishSeek);ctx.listen(progress,'pointercancel',event=>{if(dialDrag?.pointer!==event.pointerId)return;dialDrag=null;preview=null;drawNeedle();});
    ctx.listen(progress,'keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();
      music.seek(event.key==='Home'?0:event.key==='End'?music.audio.duration:music.audio.currentTime+(['ArrowLeft','ArrowDown'].includes(event.key)?-5:5));
    });
    function knobAngle(event){const p=point(event);return Math.atan2((p.y-622)/46,(p.x-1432)/94);}
    function turnVolume(value){
      const angle=-135+clamp(value,0,1)*270;
      rotor.style.transform=`rotate(${angle}deg)`;rotor.dataset.angle=String(angle);
      music.setVolume(value);
    }
    ctx.listen(volume,'pointerdown',event=>{if(event.button!==0)return;event.preventDefault();knobDrag={pointer:event.pointerId,last:knobAngle(event),value:music.audio.volume,x:event.clientX,y:event.clientY,moved:false};world.classList.add('is-turning-wheel');volume.setPointerCapture(event.pointerId);});
    ctx.listen(volume,'pointermove',event=>{
      if(knobDrag?.pointer!==event.pointerId)return;
      if(Math.hypot(event.clientX-knobDrag.x,event.clientY-knobDrag.y)>3)knobDrag.moved=true;
      if(!knobDrag.moved)return;
      const angle=knobAngle(event);let delta=angle-knobDrag.last;if(delta>Math.PI)delta-=Math.PI*2;if(delta<-Math.PI)delta+=Math.PI*2;
      knobDrag.last=angle;knobDrag.value=clamp(knobDrag.value+delta/(Math.PI*1.5),0,1);turnVolume(knobDrag.value);
    });
    const finishVolume=event=>{if(knobDrag?.pointer!==event.pointerId)return;if(!knobDrag.moved&&event.type==='pointerup'){const p=point(event);if(Math.hypot((p.x-1432)/94,(p.y-622)/46)>.3)turnVolume(clamp((knobAngle(event)*180/Math.PI+135)/270,0,1));}knobDrag=null;world.classList.remove('is-turning-wheel');if(volume.hasPointerCapture(event.pointerId))volume.releasePointerCapture(event.pointerId);};
    ctx.listen(volume,'pointerup',finishVolume);ctx.listen(volume,'pointercancel',finishVolume);
    ctx.listen(volume,'wheel',event=>{event.preventDefault();turnVolume(clamp(music.audio.volume+(event.deltaY<0?.05:-.05),0,1));},{passive:false});
    ctx.listen(volume,'keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();
      turnVolume(event.key==='Home'?0:event.key==='End'?1:clamp(music.audio.volume+(['ArrowLeft','ArrowDown'].includes(event.key)?-.05:.05),0,1));
    });
    ctx.listen(document,'keydown',event=>{
      if(event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey||document.body.classList.contains('flight-active'))return;
      if(event.key==='Escape'&&bookOpen){event.preventDefault();setBookOpen(false);return;}
      if(event.target.closest('input,textarea,select,[contenteditable=true]'))return;
      const key=event.key.toLowerCase();
      if(key==='k'||(event.code==='Space'&&!event.target.closest('button,a'))){event.preventDefault();music.toggle();}
      else if(key==='j'||key==='l'){event.preventDefault();music.seek(music.audio.currentTime+(key==='j'?-10:10));}
      else if(key==='m'){event.preventDefault();music.toggleMuted();}
    });
    const unsubscribe=music.subscribe(update);
    return()=>{dead=true;cancelAnimationFrame(raf);restoreFloating(false);unsubscribe();world.classList.remove('instrument-world','is-turning-wheel');delete world.dataset.instrument;};
  };
})();
