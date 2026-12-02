/* Public UI motion adapted from local Kirameku. All media/data remain local demo sources. */
(() => {
  'use strict';
  const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)'), key='fanren-column-demo.motion.enabled';
  let preference=true;try{preference=localStorage.getItem(key)!=='false';}catch{}
  const enabled=()=>preference&&!reduced.matches;
  const animations=new Set(), closing=new WeakMap();let observer=null, routeController=null;
  let oldCards=new Map(), routeRoot='', previousPath='', replyOpen=new Set();
  const e=v=>window.DemoUI.e(v);
  function animate(node,frames,options={}){
    if(!node||!enabled())return null;
    const a=node.animate(frames,{duration:500,easing:'cubic-bezier(.22,1,.36,1)',...options});animations.add(a);
    a.finished.catch(()=>{}).finally(()=>animations.delete(a));return a;
  }
  function panelEnter(node){if(!node)return;closing.get(node)?.animation?.cancel();closing.delete(node);node.hidden=false;animate(node,[{opacity:0,transform:'translateY(-8px) scale(.96)'},{opacity:1,transform:'none'}],{duration:200});}
  function panelExit(node){
    if(!node||node.hidden)return;const ticket={};closing.get(node)?.animation?.cancel();closing.set(node,ticket);
    const a=animate(node,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px) scale(.96)'}],{duration:150});ticket.animation=a;
    const finish=()=>{if(closing.get(node)===ticket){node.hidden=true;closing.delete(node);}};if(a)a.finished.catch(()=>{}).then(finish);else finish();
  }
  function dialogEnter(d){
    closing.get(d)?.animation?.cancel();closing.delete(d);
    if(d.dataset.kind!=='lightbox')animate(d,[{opacity:0,transform:'translateY(12px) scale(.9)'},{opacity:1,transform:'none'}],{duration:350,easing:'cubic-bezier(.22,1.2,.36,1)'});
  }
  function dialogExit(d){
    if(!d.open)return;const ticket={};closing.get(d)?.animation?.cancel();closing.set(d,ticket);
    const a=animate(d,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:160});ticket.animation=a;
    const finish=()=>{if(closing.get(d)===ticket){d.close();closing.delete(d);}};if(a)a.finished.catch(()=>{}).then(finish);else finish();
  }
  window.DemoMotion={enabled,animate,panelEnter,panelExit,dialogEnter,dialogExit};

  function cardKey(n){return n.dataset.bookKey||n.querySelector('a[href]')?.getAttribute('href')||n.getAttribute('href')||'';}
  function beforeRender(){
    oldCards=new Map();document.querySelectorAll('.post-card,.project-card,.novel-card,.bookmark-card').forEach(n=>{const r=n.getBoundingClientRect();if(r.width&&r.height)oldCards.set(cardKey(n),{rect:r,node:n.cloneNode(true)});});
    observer?.disconnect();routeController?.abort();animations.forEach(a=>a.cancel());
  }
  function flipCards(){
    const next=new Set();document.querySelectorAll('.post-card,.project-card,.novel-card,.bookmark-card').forEach(n=>{
      const k=cardKey(n),old=oldCards.get(k);next.add(k);if(!old)return;const now=n.getBoundingClientRect();
      if(Math.abs(old.rect.left-now.left)>1 || Math.abs(old.rect.top-now.top)>1)animate(n,[{transform:`translate(${old.rect.left-now.left}px,${old.rect.top-now.top}px)`},{transform:'none'}],{duration:400});
    });
    if(enabled())oldCards.forEach((old,k)=>{
      if(next.has(k)||!k||old.rect.bottom<0||old.rect.top>innerHeight||oldCards.size>20)return;
      const clone=old.node;clone.classList.add('motion-exiting-card');clone.setAttribute('aria-hidden','true');clone.inert=true;
      Object.assign(clone.style,{position:'fixed',left:old.rect.left+'px',top:old.rect.top+'px',width:old.rect.width+'px',height:old.rect.height+'px',margin:'0',zIndex:'20',pointerEvents:'none'});document.body.append(clone);
      const a=animate(clone,[{opacity:.65,transform:'none'},{opacity:0,transform:'translateY(-12px) scale(.95)'}],{duration:200});if(a)a.finished.catch(()=>{}).then(()=>clone.remove());else clone.remove();
    });oldCards.clear();
  }
  function mountDetails(signal){
    document.querySelectorAll('details.reply-list').forEach(details=>{
      const summary=details.querySelector('summary');if(!summary)return;const id=(location.hash.split('?')[0])+':'+details.closest('[data-comment-id]')?.dataset.commentId;
      let contents=details.querySelector(':scope > .details-contents');if(!contents){contents=document.createElement('div');contents.className='details-contents';while(summary.nextSibling)contents.append(summary.nextSibling);details.append(contents);}
      if(replyOpen.has(id))details.open=true;
      let busy=false;summary.addEventListener('click',event=>{
        if(!enabled())return;event.preventDefault();if(busy)return;busy=true;
        if(details.open){const a=animate(contents,[{height:contents.scrollHeight+'px',opacity:1},{height:'0px',opacity:0}],{duration:300});a?.finished.catch(()=>{}).then(()=>{details.open=false;replyOpen.delete(id);busy=false;});if(!a){details.open=false;busy=false;}}
        else{details.open=true;replyOpen.add(id);const a=animate(contents,[{height:'0px',opacity:0},{height:contents.scrollHeight+'px',opacity:1}],{duration:300});a?.finished.catch(()=>{}).then(()=>busy=false);if(!a)busy=false;}
      },{signal});
    });
  }
  function mountTilt(signal){
    if(!enabled()||!fine.matches)return;
    document.querySelectorAll('.post-card').forEach(card=>{
      card.classList.add('has-kira-tilt');card.querySelector('.kira-card-glare')?.remove();const glare=document.createElement('span');glare.className='kira-card-glare';glare.setAttribute('aria-hidden','true');card.append(glare);
      let rect=null,raf=0,pointer=null;
      card.addEventListener('pointerenter',()=>rect=card.getBoundingClientRect(),{signal});
      card.addEventListener('pointermove',event=>{
        pointer=event;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!rect||!enabled())return;const x=(pointer.clientX-rect.left)/rect.width,y=(pointer.clientY-rect.top)/rect.height;card.style.setProperty('--tilt-x',((y-.5)*-12)+'deg');card.style.setProperty('--tilt-y',((x-.5)*12)+'deg');card.style.setProperty('--glare-x',x*100+'%');card.style.setProperty('--glare-y',y*100+'%');card.style.setProperty('--glare-opacity','.15');});
      },{signal});
      card.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);raf=0;card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');card.style.setProperty('--glare-opacity','0');},{signal});
      signal.addEventListener('abort',()=>cancelAnimationFrame(raf),{once:true});
    });
  }
  function mount(event){
    observer?.disconnect();routeController?.abort();routeController=new AbortController();const signal=routeController.signal;
    routeRoot=event?.detail?.root||location.hash.slice(1).split(/[/?]/)[0]||'articles';
    if(previousPath===location.hash.split('?')[0])flipCards();else oldCards.clear();previousPath=location.hash.split('?')[0];mountDetails(signal);mountTilt(signal);mountReading();
    if(!enabled())return;
    const root=routeRoot==='home'?$('#home-overview'):$('#panel-content');if(!root)return;
    const nodes=[...root.querySelectorAll('.section-hero,.post-card,.project-card,.album-motion-item,.bookmark-card,.novel-card,.moment-day-group,.comment-item,.message-board>.section-card,.about-profile,.about-layout>.section-card,.feature-grid,.signal-quote,.home-content,.reader-page,.novel-detail,.chapter-list,.music-page-grid,.track-row,.article-detail,.article-toc')];
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;observer?.unobserve(entry.target);const i=nodes.indexOf(entry.target);animate(entry.target,[{opacity:0,translate:'0 30px'},{opacity:1,translate:'0 0'}],{duration:entry.target.matches('.section-hero')?500:550,delay:Math.min(i%6*.07,.3)*1000});}),{threshold:.08});
    nodes.forEach(n=>observer.observe(n));
  }

  /* Reading progress / moving active table of contents / smooth back to top. */
  const progress=document.createElement('div');progress.className='motion-reading-progress';progress.hidden=true;progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','阅读进度');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','100');progress.innerHTML='<span></span>';document.body.append(progress);
  const tools=document.createElement('div');tools.className='motion-reading-tools';tools.innerHTML='<button type="button" class="motion-toc-toggle" aria-label="打开文章目录" aria-expanded="false" hidden>目录</button><button type="button" class="motion-back-top" aria-label="回到顶部" hidden>↑</button>';document.body.append(tools);
  const toc=document.createElement('nav');toc.className='motion-floating-toc widget-card';toc.setAttribute('aria-label','文章目录');toc.hidden=true;document.body.append(toc);
  let headings=[],scrollRaf=0;
  function mountReading(){
    const body=$('.article-detail .article-body')||$('.reader-page');progress.hidden=!body;headings=body?[...body.querySelectorAll('h2,h3')]:[];
    tools.querySelector('.motion-toc-toggle').hidden=!headings.length;toc.hidden=true;tools.querySelector('.motion-toc-toggle').setAttribute('aria-expanded','false');
    toc.innerHTML='<h3 class="widget-heading">卷中目录</h3>'+headings.map(h=>`<button type="button" data-reading-heading="${e(h.id)}">${e(h.textContent)}</button>`).join('');updateReading();
  }
  function updateReading(){
    scrollRaf=0;const max=document.documentElement.scrollHeight-innerHeight,value=max>0?Math.max(0,Math.min(100,scrollY/max*100)):0;
    if(!progress.hidden){progress.querySelector('span').style.width=value+'%';progress.setAttribute('aria-valuenow',String(Math.round(value)));}
    const back=tools.querySelector('.motion-back-top'),show=scrollY>300;
    if(back.hidden===show){back.hidden=!show;if(show)animate(back,[{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0'}],{duration:250});}
    let active='';headings.forEach(h=>{if(h.getBoundingClientRect().top<=120)active=h.id;});
    document.querySelectorAll('[data-reading-heading],.article-toc [data-action="toc"]').forEach(n=>n.classList.toggle('is-active',(n.dataset.readingHeading||n.dataset.id)===active));
  }
  window.addEventListener('scroll',()=>{if(!scrollRaf)scrollRaf=requestAnimationFrame(updateReading);},{passive:true});
  tools.querySelector('.motion-back-top').addEventListener('click',()=>scrollTo({top:0,behavior:enabled()?'smooth':'instant'}));
  tools.querySelector('.motion-toc-toggle').addEventListener('click',event=>{const show=toc.hidden;if(show)panelEnter(toc);else panelExit(toc);event.currentTarget.setAttribute('aria-expanded',String(show));});
  toc.addEventListener('click',event=>{const b=event.target.closest('[data-reading-heading]');if(!b)return;document.getElementById(b.dataset.readingHeading)?.scrollIntoView({block:'start',behavior:enabled()?'smooth':'instant'});panelExit(toc);tools.querySelector('.motion-toc-toggle').setAttribute('aria-expanded','false');});
  document.addEventListener('pointerdown',event=>{if(!toc.hidden&&!toc.contains(event.target)&&!tools.contains(event.target)){panelExit(toc);tools.querySelector('.motion-toc-toggle').setAttribute('aria-expanded','false');}});

  /* Shared draggable floating player. It controls the existing single music element. */
  const audio=$('#audio-player'), player=document.createElement('aside');player.className='motion-floating-player';player.setAttribute('aria-label','悬浮音乐播放器');player.hidden=true;
  player.innerHTML='<button type="button" class="floating-cover" data-motion-action="floating-expand" aria-label="展开悬浮播放器" title="点击展开，拖动封面移动"><img alt="当前歌曲封面" draggable="false"><span class="floating-disc-center"></span></button><div class="floating-controls" hidden><div class="floating-song"><strong></strong><small></small></div><div class="floating-main-controls"><button type="button" data-motion-action="floating-prev" aria-label="悬浮播放器上一曲">Ⅰ‹</button><button type="button" data-motion-action="floating-play" aria-label="悬浮播放器播放">▷</button><button type="button" data-motion-action="floating-next" aria-label="悬浮播放器下一曲">›Ⅰ</button><button type="button" data-motion-action="floating-mode" aria-label="切换悬浮播放模式">循环</button><button type="button" data-motion-action="floating-list" aria-label="展开播放列表" aria-expanded="false">列表</button></div><label class="sr-only" for="floating-progress">悬浮歌曲进度</label><input type="range" id="floating-progress" min="0" max="100" step=".1" value="0"><div class="floating-volume"><span id="floating-time">00:00</span><button type="button" data-motion-action="floating-mute" aria-label="悬浮播放器静音">音量</button><label class="sr-only" for="floating-volume">悬浮音量</label><input id="floating-volume" type="range" min="0" max="1" step=".05" value="1"></div></div><div class="floating-track-list" hidden></div>';
  document.body.append(player);let floatingExpanded=false,fx=innerWidth-92,fy=innerHeight-110,drag=null,suppress=0;
  const time=t=>Number.isFinite(t)?Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0'):'00:00';
  function floatingPlace(){const r=player.getBoundingClientRect();fx=Math.max(10,Math.min(innerWidth-r.width-10,fx));fy=Math.max(76,Math.min(innerHeight-r.height-12,fy));player.style.transform=`translate3d(${fx}px,${fy}px,0)`;player.classList.toggle('list-below',fy<300);}
  function expandFloating(show){floatingExpanded=show;player.classList.toggle('is-expanded',show);player.querySelector('.floating-controls').hidden=!show;player.querySelector('.floating-cover').setAttribute('aria-label',show?'收起悬浮播放器':'展开悬浮播放器');if(!show)player.querySelector('.floating-track-list').hidden=true;floatingPlace();animate(player,[{opacity:.4,scale:'.94'},{opacity:1,scale:'1'}],{duration:220});}
  function syncFloating(){
    if(!window.DemoPlayer)return;const tracks=window.DemoPlayer.getTracks(),index=window.DemoPlayer.getTrackIndex(),track=tracks[index];if(!track)return;
    const cover=player.querySelector('img');if(cover.getAttribute('src')!==track.coverUrl)cover.src=track.coverUrl;
    player.querySelector('.floating-song strong').textContent=track.title;player.querySelector('.floating-song small').textContent=track.artist;
    const play=player.querySelector('[data-motion-action="floating-play"]');play.textContent=audio.paused?'▷':'Ⅱ';play.setAttribute('aria-label',audio.paused?'悬浮播放器播放':'悬浮播放器暂停');player.classList.toggle('is-playing',!audio.paused);
    const percent=Number.isFinite(audio.duration)?audio.currentTime/audio.duration*100:0;player.style.setProperty('--floating-progress',percent+'%');player.querySelector('#floating-progress').value=percent;player.querySelector('#floating-progress').disabled=!Number.isFinite(audio.duration);player.querySelector('#floating-time').textContent=time(audio.currentTime)+' / '+time(audio.duration);player.querySelector('#floating-volume').value=audio.volume;
    const mode=window.DemoPlayer.getMode?.()||'list';player.querySelector('[data-motion-action="floating-mode"]').textContent=({list:'循环',single:'单曲',random:'随机'})[mode];player.querySelector('[data-motion-action="floating-mute"]').textContent=audio.muted?'已静音':'音量';
    if(!player.querySelector('.floating-track-list').hidden)player.querySelectorAll('[data-floating-track]').forEach(b=>b.classList.toggle('is-active',Number(b.dataset.floatingTrack)===index));
  }
  setTimeout(()=>{player.hidden=false;floatingPlace();syncFloating();animate(player,[{opacity:0,scale:'.5'},{opacity:1,scale:'1'}],{duration:400});},500);
  player.addEventListener('pointerdown',event=>{if(!event.target.closest('.floating-cover')||event.button!==0)return;drag={id:event.pointerId,x:event.clientX,y:event.clientY,fx,fy,moved:false};});
  window.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(Math.hypot(dx,dy)>5&&!drag.moved){drag.moved=true;player.setPointerCapture(event.pointerId);}if(!drag.moved)return;event.preventDefault();fx=drag.fx+dx;fy=drag.fy+dy;floatingPlace();},{passive:false});
  const endFloating=event=>{if(!drag||drag.id!==event.pointerId)return;if(drag.moved)suppress=performance.now()+250;if(player.hasPointerCapture(event.pointerId))player.releasePointerCapture(event.pointerId);drag=null;};window.addEventListener('pointerup',endFloating);window.addEventListener('pointercancel',endFloating);
  player.addEventListener('click',event=>{
    if(performance.now()<suppress){event.preventDefault();event.stopPropagation();return;}
    const b=event.target.closest('[data-motion-action],[data-floating-track]');if(!b)return;
    if(b.dataset.floatingTrack!==undefined){window.DemoPlayer.select(Number(b.dataset.floatingTrack),true);syncFloating();return;}
    const action=b.dataset.motionAction;
    if(action==='floating-expand')expandFloating(!floatingExpanded);
    if(action==='floating-play')$('#play-toggle').click();if(action==='floating-prev')$('#prev-track').click();if(action==='floating-next')$('#next-track').click();
    if(action==='floating-mute')audio.muted=!audio.muted;
    if(action==='floating-mode'){const modes=['list','single','random'];window.DemoPlayer.setMode(modes[(modes.indexOf(window.DemoPlayer.getMode())+1)%3]);}
    if(action==='floating-list'){const list=player.querySelector('.floating-track-list');list.hidden=!list.hidden;b.setAttribute('aria-expanded',String(!list.hidden));if(!list.hidden){list.innerHTML=window.DemoPlayer.getTracks().map((t,i)=>`<button type="button" data-floating-track="${i}"><span>${e(t.title)}</span><small>${e(t.artist)}</small></button>`).join('');panelEnter(list);}}
    syncFloating();
  });
  player.querySelector('#floating-progress').addEventListener('input',event=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(event.target.value)/100*audio.duration;});
  player.querySelector('#floating-volume').addEventListener('input',event=>audio.volume=Number(event.target.value));
  document.addEventListener('pointerdown',event=>{if(floatingExpanded&&!player.contains(event.target))expandFloating(false);});
  ['play','pause','timeupdate','loadedmetadata','volumechange','ended'].forEach(type=>audio.addEventListener(type,syncFloating));document.addEventListener('blog:track-change',syncFloating);document.addEventListener('blog:playback-mode',syncFloating);window.addEventListener('resize',floatingPlace);

  /* A hold-Tab radial menu, plus a visible launcher for keyboard and touch users. */
  const radial=document.createElement('dialog');radial.className='motion-radial-dialog';radial.setAttribute('aria-label','掌天传送阵');radial.innerHTML='<button type="button" class="radial-close" aria-label="关闭快捷导航">×</button><div class="radial-orbit"><div class="radial-center"><strong>掌天传送阵</strong><span>选择一处山海</span></div></div><p class="radial-tip">按住 Tab 移动鼠标，松开跳转；也可直接点击栏目</p>';document.body.append(radial);
  const items=[...document.querySelectorAll('#main-nav [data-page-link]')].map(n=>({page:n.dataset.pageLink,label:n.textContent.trim()}));let cx=innerWidth/2,cy=innerHeight/2,radius=140,active=-1,held=false,holdTimer=0,lastMouse={x:innerWidth/2,y:innerHeight/2};
  items.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.className='radial-item';b.dataset.radialPage=item.page;b.innerHTML=`<svg aria-hidden="true"><use href="./assets/fanren-navigation-icons.svg#${item.page}"/></svg><span>${e(item.label)}</span>`;b.addEventListener('click',()=>selectRadial(i));radial.querySelector('.radial-orbit').append(b);});
  function setActive(i){active=i;radial.querySelectorAll('.radial-item').forEach((n,index)=>n.classList.toggle('is-active',index===i));radial.querySelector('.radial-center span').textContent=i<0?'选择一处山海':items[i].label;if(i>=0)window.dispatchEvent(new CustomEvent('radial-nav-hover',{detail:{label:items[i].label}}));}
  function openRadial(asHeld=false){
    if(document.querySelector('dialog[open]')||document.body.classList.contains('is-wallpaper-only'))return;
    radius=innerWidth<500?108:140;const margin=radius+48;cx=Math.max(margin,Math.min(innerWidth-margin,lastMouse.x));cy=Math.max(margin,Math.min(innerHeight-margin,lastMouse.y));if(innerHeight<margin*2)cy=innerHeight/2;
    const orbit=radial.querySelector('.radial-orbit');orbit.style.left=cx+'px';orbit.style.top=cy+'px';held=asHeld;setActive(-1);
    radial.querySelectorAll('.radial-item').forEach((n,i)=>{const angle=i/items.length*Math.PI*2-Math.PI/2;n.style.left=Math.cos(angle)*radius+'px';n.style.top=Math.sin(angle)*radius+'px';});radial.showModal();animate(orbit,[{opacity:0,scale:'.6',rotate:'-25deg'},{opacity:1,scale:'1',rotate:'0deg'}],{duration:300});
  }
  function closeRadial(){if(radial.open)radial.close();held=false;setActive(-1);}
  function selectRadial(i){const page=items[i]?.page;closeRadial();if(page)window.DemoUI.go(page);}
  radial.querySelector('.radial-close').addEventListener('click',closeRadial);radial.addEventListener('click',event=>{if(event.target===radial)closeRadial();});radial.addEventListener('cancel',()=>held=false);
  document.addEventListener('pointermove',event=>{
    lastMouse={x:event.clientX,y:event.clientY};if(!radial.open||event.pointerType==='touch')return;
    const dx=event.clientX-cx,dy=event.clientY-cy;if(Math.hypot(dx,dy)<30){setActive(-1);return;}
    let angle=Math.atan2(dy,dx)+Math.PI/2;if(angle<0)angle+=Math.PI*2;setActive(Math.round(angle/(2*Math.PI)*items.length)%items.length);
  },{passive:true});
  window.addEventListener('keydown',event=>{
    const input=event.target.closest?.('input,textarea,select,[contenteditable="true"]');
    if(event.altKey&&event.key.toLowerCase()==='q'&&!input){event.preventDefault();openRadial();return;}
    if(radial.open&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(event.key)){event.preventDefault();if(event.key==='Enter'){if(active>=0)selectRadial(active);}else setActive((active+(event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:1)+items.length)%items.length);return;}
    if(event.key==='Tab'&&!input&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey){if(event.repeat){event.preventDefault();return;}clearTimeout(holdTimer);holdTimer=setTimeout(()=>openRadial(true),280);}
  },true);
  window.addEventListener('keyup',event=>{if(event.key!=='Tab')return;clearTimeout(holdTimer);if(radial.open&&held){event.preventDefault();if(active>=0)selectRadial(active);else closeRadial();}},true);
  window.addEventListener('blur',()=>{clearTimeout(holdTimer);closeRadial();});

  /* Preferences, panel entrance, press feedback and the original seven-click easter egg. */
  const settings=$('#settings-panel'), controls=document.createElement('fieldset');controls.className='kira-effects-settings';controls.id='interface-motion-settings';controls.innerHTML='<legend>界面动效</legend><label class="kira-effects-option"><span>栏目与卡片动效</span><input id="interface-motion-enabled" class="kira-effects-switch" type="checkbox" role="switch"></label><p class="kira-effects-note">包括相册、时光河流与卡片过渡。系统减少动态时自动暂停。</p><button type="button" class="secondary-button" id="open-radial-menu">打开快捷导航</button><p class="kira-effects-note">也可长按 Tab 或使用 Alt + Q</p>';settings.append(controls);
  const switcher=controls.querySelector('input');switcher.checked=preference;switcher.disabled=reduced.matches;
  function syncEnabled(){document.body.classList.toggle('is-motion-paused',!enabled());switcher.disabled=reduced.matches;if(!enabled()){animations.forEach(a=>a.cancel());}document.dispatchEvent(new CustomEvent('blog:motion-change'));}
  switcher.addEventListener('change',()=>{preference=switcher.checked;try{localStorage.setItem(key,String(preference));}catch{}syncEnabled();});controls.querySelector('#open-radial-menu').addEventListener('click',()=>openRadial());reduced.addEventListener?.('change',syncEnabled);syncEnabled();
  document.addEventListener('click',event=>{
    const like=event.target.closest('[data-action="like"]');if(like)animate(like,[{scale:'1'},{scale:'1.18'},{scale:'1'}],{duration:300});
    if(event.target.closest('#theme-toggle'))document.querySelectorAll('#theme-toggle .icon').forEach(icon=>{if(getComputedStyle(icon).display!=='none')animate(icon,[{rotate:'-90deg',scale:'.5'},{rotate:'0deg',scale:'1'}],{duration:350});});
  });
  let clicks=[],konami=[];
  function celebration(){if(!enabled())return;const layer=document.createElement('div');layer.className='jade-celebration';layer.setAttribute('aria-hidden','true');for(let i=0;i<90;i++){const p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;--confetti-x:${(Math.random()-.5)*250}px;--confetti-turn:${Math.random()*1000}deg;animation-delay:${Math.floor(i/30)*.35}s;animation-duration:${3+Math.random()*2}s;background:${['#d7be78','#96b89b','#f2e3b3','#b69b57'][i%4]}`;layer.append(p);}document.body.append(layer);setTimeout(()=>layer.remove(),6500);animate($('.brand'),[{rotate:'0deg'},{rotate:'360deg'}],{duration:500,iterations:3});}
  $('.brand').addEventListener('click',()=>{const now=performance.now();clicks=clicks.filter(t=>now-t<2000);clicks.push(now);if(clicks.length>=7){clicks=[];celebration();}});
  window.addEventListener('keydown',event=>{if(event.target.closest?.('input,textarea,[contenteditable="true"]'))return;konami.push(event.key);konami=konami.slice(-11);if(konami.join(',')==='ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,5,2,0'){konami=[];celebration();}});
  document.addEventListener('demo:before-render',beforeRender);document.addEventListener('demo:route-ready',mount);document.addEventListener('blog:motion-change',()=>mount());
  mount();syncFloating();
})();
