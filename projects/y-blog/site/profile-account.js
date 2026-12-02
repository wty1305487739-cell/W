/* Personal profiles, cultivation UI and real-time activity reporting. */
(() => {
  'use strict';
  const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let state=null, lastPaint=performance.now(), busy=false, checkinBusy=false, lastBeat=0, lastAudioTime=0, musicMoving=false, selectedAvatar='',resetAvatar=false, previewURL='',identityEpoch=0,identityPending=null,identityTransition=true;
  const active=()=>document.visibilityState==='visible'&&document.hasFocus();
  const tabId=crypto.randomUUID();
  async function request(path,options={}) {
    const requestEpoch=identityEpoch;
    const response=await fetch(path,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json',...options.headers}});
    let result;try{result=await response.json();}catch{throw new Error('个人档案服务尚未连接，请刷新页面后重试。');}
    if(!response.ok){if(response.status===401&&!path.startsWith('/api/auth/')&&requestEpoch===identityEpoch)authChanged();const error=new Error(result.message||'暂时无法保存，请稍后重试。');error.code=result.code;error.status=response.status;throw error;}
    return result;
  }
  function accept(next,epoch=identityEpoch,trustedIdentity=false) {
    if(epoch!==identityEpoch||(identityTransition&&!trustedIdentity))return;
    if(!next?.profile)return;
    if(state&&state.profile.id!==next.profile.id&&!trustedIdentity){authChanged();return;}
    if(state&&state.serverTime>next.serverTime)return;
    state=next;lastPaint=performance.now();service.state=next;
    paint();document.dispatchEvent(new CustomEvent('blog:account-update',{detail:next}));
  }
  const service=window.BlogAccount={state:null,authAccount:null,authProfileId:null,request,accept,openProfile,renderGrowth,refresh:refreshIdentity};
  async function refreshIdentity(){
    if(identityPending?.epoch===identityEpoch)return identityPending.promise;
    const epoch=identityEpoch;
    const promise=(async()=>{
      const session=await request('/api/auth/session');
      if(epoch!==identityEpoch)return state;
      const view=session.accountView||await request('/api/account');
      if(epoch!==identityEpoch)return state;
      service.authAccount=session.account||null;
      service.authProfileId=session.profile?.id||view.profile?.id||null;
      identityTransition=false;service.error=null;accept(view,epoch,true);service.ready=Promise.resolve(view);return view;
    })();
    identityPending={epoch,promise};
    try{return await promise;}finally{if(identityPending?.promise===promise)identityPending=null;}
  }
  function clearIdentity(){
    identityEpoch++;identityTransition=true;state=null;service.state=null;service.authAccount=null;service.authProfileId=null;
    const admin=$('#admin-entry');if(admin)admin.hidden=true;
    document.querySelectorAll('[data-account-title]').forEach(n=>{n.textContent='';n.hidden=true;});
    document.querySelectorAll('[data-account-realm]').forEach(n=>{n.textContent='';});
    document.querySelectorAll('#owner-name,[data-account-name]').forEach(n=>{n.textContent='尚未登录';});
    const avatar=$('#profile-avatar');if(avatar){avatar.replaceChildren(document.createTextNode('客'));avatar.dataset.avatar='';avatar.setAttribute('aria-label','登录或查看个人档案');}
    service.ready=Promise.resolve(null);
    $('#profile-save').disabled=true;paintAuth();
  }
  function announceAuth(){try{localStorage.setItem('fanren.blog.auth-change.v1',`${Date.now()}:${Math.random().toString(16).slice(2)}`);}catch{}}
  function paintAuth(){
    const account=service.authAccount;
    const text=$('#profile-auth-status'),logout=$('#profile-logout'),login=$('#profile-login'),recovery=$('#profile-recovery');
    if(text)text.textContent=account?'登录账号：'+account.username.replace(/^(\d{3})\d+(\d{4})$/,'$1****$2'):'访客档案 · 登录后可在其他浏览器继续使用自己的账号。';
    if(logout)logout.hidden=!account;if(login)login.hidden=!!account;if(recovery)recovery.hidden=!account;
    const name=$('#profile-nickname');if(name)name.maxLength=account?40:48;
    const label=$('#profile-name-label');if(label)label.textContent=account?'昵称 · 1—20字，不可重名':'名字 · 1—24字';
  }
  const dialog=document.createElement('dialog');dialog.id='profile-dialog';dialog.className='profile-dialog';
  dialog.setAttribute('aria-labelledby','profile-dialog-title');
  dialog.innerHTML=`<form id="profile-form"><header><div><span class="eyebrow">一人一卷 · 修行有记</span><h2 id="profile-dialog-title">我的档案</h2></div><button type="button" class="profile-close" data-profile-close aria-label="关闭个人档案">×</button></header><div class="profile-editor-avatar"><img id="profile-avatar-preview" alt="头像预览"><div><label for="profile-avatar-file" class="secondary-button">更换头像</label><input class="sr-only" id="profile-avatar-file" type="file" accept="image/png,image/jpeg,image/webp"><button type="button" class="text-button" id="profile-avatar-reset">使用默认头像</button><small>PNG、JPEG、WebP，自动适配清晰圆形头像</small></div></div><label class="profile-field-label" id="profile-name-label" for="profile-nickname">名字</label><input id="profile-nickname" name="name" maxlength="48" required autocomplete="nickname"><div class="profile-editor-realm"><span class="realm-badge" data-account-realm></span><span data-account-title></span><span>修为随累计灵气提升</span></div><p class="profile-storage-note" id="profile-auth-status"></p><div class="section-toolbar"><a class="secondary-button" id="profile-login" href="/login/?entry=blog">登录 / 注册</a><a class="text-button" id="profile-recovery" href="/login/recovery-code.html?entry=blog" hidden>设置恢复码</a><button type="button" class="text-button" id="profile-logout" hidden>退出登录</button></div><p class="profile-form-message" id="profile-form-message" role="status" aria-live="polite"></p><footer><button type="button" class="secondary-button" data-profile-close>取消</button><button type="submit" class="primary-button" id="profile-save">保存修改</button></footer><p class="profile-storage-note">账号、资料和修炼记录保存在博客服务中。</p></form>`;
  document.body.append(dialog);
  const profileMessage=text=>$('#profile-form-message').textContent=text;
  function releasePreview(){if(previewURL)URL.revokeObjectURL(previewURL);previewURL='';}
  async function openProfile(){
    selectedAvatar='';resetAvatar=false;releasePreview();$('#profile-avatar-file').value='';profileMessage('');
    try{await service.refresh();}catch(e){profileMessage(e.message);}
    $('#profile-nickname').value=state?.profile.name||'';
    $('#profile-avatar-preview').src=state?.profile.avatar||'/assets/backgrounds/night-dragon-static.jpg';
    $('#profile-save').disabled=!state;
    if(!dialog.open)dialog.showModal();$('#profile-nickname').focus();
  }
  dialog.querySelectorAll('[data-profile-close]').forEach(b=>b.addEventListener('click',()=>dialog.close()));
  dialog.addEventListener('close',()=>{releasePreview();$('#profile-avatar')?.focus({preventScroll:true});});
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  $('#profile-avatar').addEventListener('click',openProfile);
  $('#profile-logout').addEventListener('click',async()=>{
    const button=$('#profile-logout');button.disabled=true;profileMessage('正在退出…');
    try{await request('/api/auth/logout',{method:'POST',body:'{}'});clearIdentity();announceAuth();await service.refresh();dialog.close();window.DemoUI?.refresh();window.DemoUI?.toast('已退出登录。');}
    catch(e){profileMessage(e.message||'退出未完成，请重试。');}
    finally{button.disabled=false;}
  });
  $('#profile-avatar-reset').addEventListener('click',()=>{selectedAvatar='';resetAvatar=true;releasePreview();$('#profile-avatar-preview').src=state?.profile.isOwner?'/assets/backgrounds/night-dragon-static.jpg':'/assets/zhangtian-bottle-jade-hd.png';profileMessage('保存后恢复默认头像。');});
  $('#profile-avatar-file').addEventListener('change',async event=>{
    const file=event.target.files[0];if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024){profileMessage('请选择8MB以内的PNG、JPEG或WebP图片。');event.target.value='';return;}
    const save=$('#profile-save');save.disabled=true;profileMessage('正在准备头像…');
    try {
      const bitmap=await createImageBitmap(file),side=Math.min(bitmap.width,bitmap.height);
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
      canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,512,512);bitmap.close();
      selectedAvatar=canvas.toDataURL('image/webp',.9);resetAvatar=false;$('#profile-avatar-preview').src=selectedAvatar;profileMessage('头像已准备，点击保存生效。');
    }catch{profileMessage('这张图片无法读取，请换一张。');selectedAvatar='';}
    finally{save.disabled=false;}
  });
  $('#profile-form').addEventListener('submit',async event=>{
    event.preventDefault();const name=$('#profile-nickname').value.trim(),maximum=service.authAccount?20:24,epoch=identityEpoch;
    if(!name||Array.from(name).length>maximum){profileMessage(`名字需要1至${maximum}个字符，注册账号昵称不可重名。`);$('#profile-nickname').focus();return;}
    const button=$('#profile-save');button.disabled=true;profileMessage('正在保存…');
    try{const result=await request('/api/account',{method:'PATCH',body:JSON.stringify({name,...(selectedAvatar?{avatarData:selectedAvatar}:{}),...(resetAvatar?{resetAvatar:true}:{})})});if(epoch!==identityEpoch)return;accept(result,epoch);if(service.authAccount)service.authAccount={...service.authAccount,nickname:name};dialog.close();window.DemoUI?.toast('档案已更新。');}
    catch(e){if(epoch===identityEpoch){profileMessage(e.message);if(e.code==='NICKNAME_TAKEN'||e.code==='NICKNAME_INVALID')$('#profile-nickname').focus();}}finally{button.disabled=!state;}
  });
  function setText(selector,value){document.querySelectorAll(selector).forEach(n=>{if(n.textContent!==String(value))n.textContent=value;});}
  function paint(){
    if(!state)return;paintAuth();const p=state.profile,owner=state.owner;
    setText('#owner-name,[data-account-name]',p.name);setText('[data-account-realm]',p.realm);
    document.querySelectorAll('[data-account-title]').forEach(n=>{n.textContent=p.isOwner?'太上长老':'';n.hidden=!p.isOwner;});
    const avatar=$('#profile-avatar');
    avatar.dataset.accountRendered='true';avatar.setAttribute('aria-label','修改'+p.name+'的个人档案');
    if(avatar.dataset.avatar!==p.avatar){const img=new Image();img.alt=p.name+'的头像';if(p.avatar==='/assets/backgrounds/night-dragon-static.jpg')img.className='theme-avatar';img.src=p.avatar;avatar.replaceChildren(img);avatar.dataset.avatar=p.avatar;}
    if($('#owner-bio'))$('#owner-bio').textContent=p.bio||window.BLOG_CONFIG.ownerBio||'';
    setText('[data-owner-name]',owner.name);
    document.querySelectorAll('[data-owner-avatar]').forEach(n=>{if(n.getAttribute('src')!==owner.avatar)n.src=owner.avatar;});
    setText('[data-account-qi]',state.progress.qi.toLocaleString('zh-CN'));setText('[data-today-qi]',state.dailyEarned);
    setText('[data-progress-hint]',state.progress.maxed?'已臻化神后期，灵气仍可继续积累。':`距离${state.realms[state.progress.levelIndex+1].name}还需 ${state.progress.needed.toLocaleString('zh-CN')} 灵气`);
    document.querySelectorAll('[data-realm-progress]').forEach(n=>{n.value=state.progress.percent;n.setAttribute('aria-label',p.realm+'修炼进度');});
    for(const [key,task] of Object.entries(state.daily)){
      setText(`[data-task-earned="${key}"]`,task.earned);
      document.querySelectorAll(`[data-task-progress="${key}"]`).forEach(n=>n.value=task.earned);
      if(key==='forum'||key==='comments')setText(`[data-task-count="${key}"]`,`${task.rewardedCount} / 10 条已获奖`);
    }
    document.querySelectorAll('[data-checkin]').forEach(b=>{b.textContent=state.daily.checkin.checked?'今日已签到':'签到 · +100 灵气';b.disabled=checkinBusy||state.daily.checkin.checked;});
    setText('[data-cultivation-day]',state.day);paintClock();
  }
  function paintClock(){
    if(!state)return;
    const total=state.lifetimeDwellMs+(active()?Math.min(6000,performance.now()-lastPaint):0),sec=Math.floor(total/1000),pad=n=>String(n).padStart(2,'0');
    const days=Math.floor(sec/86400),hours=Math.floor(sec/3600)%24,minutes=Math.floor(sec/60)%60,seconds=sec%60;
    const output=$('#cultivation-time');output.textContent=`${days} 天 ${pad(hours)} 时 ${pad(minutes)} 分 ${pad(seconds)} 秒`;output.setAttribute('datetime',`P${days}DT${hours}H${minutes}M${seconds}S`);
  }
  const taskSpecs=[['dwell','驻足修炼','每分钟 +5 · 每日最多500',500],['reading','阅卷悟道','读文章每10秒 +1 · 每日最多200',200],['forum','论坛论道','每日前10条 +50 · 之后仍可回复',500],['comments','评论交流','每日前10条 +20 · 之后仍可回复',200],['music','听音养神','累计听满20分钟 · 每日最多100',100]];
  function renderGrowth(){
    return `<section class="section-card cultivation-panel"><header class="cultivation-heading"><div><span class="eyebrow">日有寸进 · 道心不改</span><h2>修行日课</h2><p><span data-account-name>${esc(state?.profile.name||'道友')}</span><span class="realm-badge" data-account-realm>${esc(state?.profile.realm||'正在连接')}</span></p></div><button type="button" class="primary-button" data-checkin>签到 · +100 灵气</button></header><div class="cultivation-summary"><div><span>累计灵气</span><strong data-account-qi>—</strong></div><div><span>今日获得</span><strong><span data-today-qi>0</span><small> / 1600</small></strong></div><div class="realm-progress-copy"><p data-progress-hint></p><progress data-realm-progress max="100" value="0"></progress></div></div><div class="daily-task-grid">${taskSpecs.map(([key,title,rule,cap])=>`<article class="daily-task"><div><h3>${title}</h3><p>${rule}</p></div><div class="daily-task-value"><strong data-task-earned="${key}">0</strong><span> / ${cap} 灵气</span></div><progress data-task-progress="${key}" value="0" max="${cap}" aria-label="${title}每日灵气"></progress>${['forum','comments'].includes(key)?`<small data-task-count="${key}">0 / 10 条已获奖</small>`:''}</article>`).join('')}</div><div class="cultivation-rule-note"><p>每日0点按北京时间重置奖励额度。停留与阅读在页面可见且处于前台时累计，听音按实际播放时间累计。</p><p role="status" data-cultivation-status></p></div><details class="realm-ladder"><summary>查看境界与灵气门槛</summary><p>累计灵气达标自动晋级，不扣除灵气。</p><ol>${(state?.realms||[]).map(r=>`<li><span>${esc(r.name)}</span><strong>${r.threshold.toLocaleString('zh-CN')}</strong></li>`).join('')}</ol></details></section>`;
  }
  document.addEventListener('click',async event=>{
    if(event.target.closest('[data-action="edit-profile"]')){event.preventDefault();openProfile();}
    const button=event.target.closest('[data-checkin]');if(!button||checkinBusy||state?.daily.checkin.checked)return;
    checkinBusy=true;paint();const epoch=identityEpoch;
    try{const next=await request('/api/checkin',{method:'POST',body:'{}'});if(epoch!==identityEpoch)return;accept(next,epoch);window.DemoUI?.toast(next.reward?'签到成功，获得100灵气。':'今天已经签到。');setText('[data-cultivation-status]','今日签到已完成。');}
    catch(e){setText('[data-cultivation-status]',e.message);}finally{checkinBusy=false;paint();}
  });
  function activity(){
    const body=$('.article-detail .article-body'),article=$('.article-detail');let reading=false;
    if(active()&&body&&article?.dataset.postId){const r=body.getBoundingClientRect();reading=r.bottom>$('.site-header').getBoundingClientRect().bottom&&r.top<innerHeight;}
    return {tabId,active:active(),postId:reading?Number(article.dataset.postId):0,music:musicMoving};
  }
  async function beat(){
    if(!state||busy)return;busy=true;lastBeat=performance.now();const epoch=identityEpoch;
    try{const next=await request('/api/heartbeat',{method:'POST',body:JSON.stringify(activity()),keepalive:true});if(epoch!==identityEpoch)return;accept(next,epoch);setText('[data-cultivation-status]','');}
    catch{setText('[data-cultivation-status]','连接暂时中断，修炼计时等待恢复。');}finally{busy=false;}
  }
  const audio=$('#audio-player');
  ['pause','play','seeked','ended'].forEach(name=>audio.addEventListener(name,()=>{musicMoving=!audio.paused&&!audio.ended&&audio.readyState>=2;beat();}));
  audio.addEventListener('timeupdate',()=>{musicMoving=!audio.paused&&!audio.ended&&!audio.seeking&&audio.currentTime!==lastAudioTime;lastAudioTime=audio.currentTime;if(performance.now()-lastBeat>=5000)beat();});
  setInterval(()=>{paintClock();if(performance.now()-lastBeat>=5000)beat();},1000);
  ['focus','blur','pageshow'].forEach(name=>window.addEventListener(name,beat));document.addEventListener('visibilitychange',beat);
  window.addEventListener('pagehide',()=>{if(state)fetch('/api/heartbeat',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({tabId,active:false,music:false,postId:0}),keepalive:true}).catch(()=>{});});
  document.addEventListener('demo:route-ready',()=>{paint();beat();});
  service.ready=(async()=>{
    try {
      if(location.hash.startsWith('#owner-setup='))history.replaceState(null,'',location.pathname+'#home');
      const connect=()=>service.refresh();
      if(navigator.locks)await navigator.locks.request('fanren-account-initialize',connect);else await connect();
      beat();return state;
    }catch(e){service.error=e.message;$('#profile-avatar').title=e.message;return null;}
  })();
  async function authChanged(){clearIdentity();if(dialog.open)dialog.close();try{await service.refresh();window.DemoUI?.refresh();}catch(e){service.error=e.message;$('#profile-avatar').title=e.message;}}
  window.addEventListener('storage',event=>{if(event.key==='fanren.blog.auth-change.v1')authChanged();});
  window.addEventListener('blog:auth-change',authChanged);
  window.addEventListener('focus',()=>{service.refresh().catch(()=>{});});
})();
