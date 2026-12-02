/* Account pages use the blog service; browser storage holds only UI preferences and prefills. */
(() => {
  'use strict';
  const auth=window.BlogServerAuth;
  const ENTRY_KEY='tiannan.blog.login-entry.v1';
  const PREFILL_KEY='fanren.blog.auth.prefill.v1';
  const params=new URLSearchParams(location.search);
  const validEntry=value=>value==='map'||value==='blog';
  const phoneValue=value=>String(value||'').replace(/[\s-]/g,'').replace(/^\+86/,'');
  const isPhone=value=>/^1[3-9][0-9]{9}$/.test(phoneValue(value));
  if(location.protocol==='file:'){
    const page=location.pathname.split('/').pop();
    const target=new URL(['register.html','forgot-password.html','recovery-code.html'].includes(page)?`http://127.0.0.1:8788/login/${page}`:'http://127.0.0.1:8788/login/');
    if(validEntry(params.get('entry')))target.searchParams.set('entry',params.get('entry'));
    location.replace(target.href);return;
  }
  const read=(storage,key)=>{try{return storage.getItem(key)}catch{return null}};
  const write=(storage,key,value)=>{try{storage.setItem(key,value)}catch{}};
  let preferred=null;
  try{preferred=read(localStorage,ENTRY_KEY)}catch{}
  let entry=validEntry(params.get('entry'))?params.get('entry'):validEntry(preferred)?preferred:'blog';
  const loginForm=document.getElementById('login-form');
  const registerForm=document.getElementById('register-form');
  const recoveryForm=document.getElementById('recovery-form');
  const recoverySetupForm=document.getElementById('recovery-setup-form');
  const message=document.getElementById('form-message');
  let busy=false;

  function destination(){
    if(entry==='blog')return location.protocol==='file:'?'http://127.0.0.1:8788/#home':new URL('../#home',location.href).href;
    if(location.protocol==='file:')return 'http://127.0.0.1:8788/tiannan/#map';
    return new URL('../tiannan/#map',location.href).href;
  }
  function accountLink(file){const url=new URL(file,location.href);url.search='';url.hash='';url.searchParams.set('entry',entry);return url;}
  function syncEntry(){
    document.querySelectorAll('input[name="entry"]').forEach(input=>{input.checked=input.value===entry});
    document.querySelectorAll('[data-entry-link]').forEach(link=>{link.href=destination();link.textContent=`以访客身份进入${entry==='map'?'天南地图':'我的博客'}`});
    document.querySelectorAll('[data-register-link]').forEach(link=>{link.href=accountLink('register.html').href});
    document.querySelectorAll('[data-forgot-link]').forEach(link=>{link.href=accountLink('forgot-password.html').href});
    document.querySelectorAll('[data-recovery-setup-link]').forEach(link=>{link.href=accountLink('recovery-code.html').href});
    document.querySelectorAll('[data-login-link]').forEach(link=>{const url=accountLink('index.html');if(document.getElementById('register-success')&&!document.getElementById('register-success').hidden)url.searchParams.set('registered','1');if(document.getElementById('recovery-success')&&!document.getElementById('recovery-success').hidden)url.searchParams.set('recovered','1');link.href=url.href});
    try{write(localStorage,ENTRY_KEY,entry)}catch{}
  }
  document.querySelectorAll('input[name="entry"]').forEach(input=>input.addEventListener('change',()=>{if(input.checked&&validEntry(input.value)){entry=input.value;syncEntry()}}));
  syncEntry();
  document.addEventListener('click',event=>{
    if(busy&&event.target.closest?.('[data-entry-link],[data-register-link],[data-login-link],[data-forgot-link],[data-recovery-setup-link],[data-home]')){event.preventDefault();showMessage('正在完成本次验证，请稍候。','status');}
  },true);
  document.querySelectorAll('[data-entry-link]').forEach(link=>link.addEventListener('click',async event=>{
    event.preventDefault();if(busy)return;
    busy=true;setNavigationBusy(true);showMessage('正在以访客身份进入…','status');
    try{requireAuth();await auth.logout();location.assign(destination());}
    catch(error){busy=false;setNavigationBusy(false);showMessage(error.message||'未能退出当前账号，请重试。');}
  }));

  function showMessage(text,kind='error'){if(!message)return;message.textContent=text;message.dataset.kind=kind;message.hidden=!text;}
  function errorFor(input,text){
    const node=document.querySelector(`[data-error-for="${input.id}"]`);
    if(node)node.textContent=text;
    input.setAttribute('aria-invalid',text?'true':'false');
  }
  function clearErrors(form){form.querySelectorAll('input').forEach(input=>errorFor(input,''));showMessage('');}
  document.querySelectorAll('#login-form input,#register-form input,#recovery-form input,#recovery-setup-form input').forEach(input=>input.addEventListener('input',()=>{errorFor(input,'');if(!busy)showMessage('')}));
  document.querySelectorAll('[data-password-toggle]').forEach(button=>button.addEventListener('click',()=>{
    const input=document.getElementById(button.dataset.passwordToggle);if(!input)return;
    const visible=input.type==='password';input.type=visible?'text':'password';button.setAttribute('aria-pressed',String(visible));
    button.setAttribute('aria-label',`${visible?'隐藏':'显示'}${input.id.endsWith('confirm')?'确认密码':input.id==='recovery-code'?'恢复码':'密码'}`);
  }));
  function setBusy(form,state,label){
    busy=state;form.setAttribute('aria-busy',String(state));
    form.querySelectorAll('button').forEach(button=>{button.disabled=state});
    setNavigationBusy(state);
    const button=form.querySelector('[type=submit]');if(button){if(state)button.dataset.normalLabel=button.textContent;button.textContent=state?label:(button.dataset.normalLabel||button.textContent)}
  }
  function setNavigationBusy(state){document.querySelectorAll('[data-entry-link],[data-register-link],[data-login-link],[data-forgot-link],[data-recovery-setup-link],[data-home]').forEach(link=>{link.setAttribute('aria-disabled',String(state))});}
  function requireAuth(){if(!auth)throw new Error('博客账号功能未能加载，请刷新页面重试。');}
  if(loginForm){
    const username=document.getElementById('username'),password=document.getElementById('password');
    let prefill=null;
    try{prefill=read(sessionStorage,PREFILL_KEY);if(prefill&&isPhone(prefill))username.value=prefill;}catch{}
    if(params.get('registered')==='1'&&prefill&&isPhone(prefill))showMessage('请输入刚注册账号的密码，完成登录。','status');
    if(params.get('recovered')==='1'&&prefill&&isPhone(prefill))showMessage('请使用新密码登录。','status');
    loginForm.addEventListener('submit',async event=>{
      event.preventDefault();if(busy)return;clearErrors(loginForm);
      let first=null;
      if(!isPhone(username.value)){errorFor(username,'请输入注册时使用的中国大陆11位手机号。');first=username;}
      if(Array.from(password.value).length<8||Array.from(password.value).length>128){errorFor(password,'请输入8—128个字符的密码。');first=first||password;}
      if(first){first.focus();return;}
      setBusy(loginForm,true,'正在验证…');
      let navigating=false;
      try{requireAuth();await auth.login({username:username.value,password:password.value});password.value='';showMessage('验证成功，正在进入…','success');location.assign(destination());navigating=true;}
      catch(error){if(error.code==='USERNAME_INVALID'){errorFor(username,error.message);username.focus();}else{password.focus();}showMessage(error.message||'登录未完成，请重试。');}
      finally{if(!navigating)setBusy(loginForm,false);}
    });
  }
  if(registerForm){
    const nickname=document.getElementById('register-nickname'),username=document.getElementById('register-username'),password=document.getElementById('register-password'),confirm=document.getElementById('register-confirm');
    registerForm.addEventListener('submit',async event=>{
      event.preventDefault();if(busy)return;clearErrors(registerForm);let first=null;
      const invalid=(input,text)=>{errorFor(input,text);first=first||input};
      if(!nickname.value.trim()||Array.from(nickname.value.trim()).length>20)invalid(nickname,'请输入1—20个字符的昵称。');
      if(!isPhone(username.value))invalid(username,'请输入中国大陆11位手机号。');
      if(Array.from(password.value).length<8||Array.from(password.value).length>128)invalid(password,'密码需为8—128个字符。');
      if(!confirm.value)invalid(confirm,'请再次输入密码。');
      else if(confirm.value!==password.value)invalid(confirm,'两次输入的密码不一致。');
      if(first){first.focus();return;}
      setBusy(registerForm,true,'正在记下名帖…');
      try{
        requireAuth();const result=await auth.registerWithRecovery({username:username.value,nickname:nickname.value,password:password.value});const account=result.account;
        try{write(sessionStorage,PREFILL_KEY,account.username)}catch{}
        password.value='';confirm.value='';registerForm.hidden=true;
        const success=document.getElementById('register-success');success.querySelector('p').textContent=`手机号 ${account.username} 已注册到博客服务。请保存下方恢复码，忘记密码时凭它找回。`;revealRecoveryCode(result);success.hidden=false;syncEntry();success.focus();
      }catch(error){
        if(error.code==='USERNAME_TAKEN'||error.code==='USERNAME_INVALID'){errorFor(username,error.message);username.focus();}
        else if(error.code==='NICKNAME_INVALID'||error.code==='NICKNAME_TAKEN'){errorFor(nickname,error.message);nickname.focus();}
        else if(error.code==='PASSWORD_INVALID'){errorFor(password,error.message);password.focus();}
        showMessage(error.message||'注册未完成，请重试。');
      }finally{setBusy(registerForm,false);}
    });
  }
  let recoveryResult=null;
  function revealRecoveryCode(result){
    recoveryResult=result;
    const output=document.getElementById('saved-recovery-code');if(output)output.value=result.recoveryCode;
  }
  document.querySelector('[data-copy-recovery]')?.addEventListener('click',async()=>{
    if(!recoveryResult)return;
    const output=document.getElementById('saved-recovery-code');
    const status=document.getElementById('recovery-copy-status');
    try{await navigator.clipboard.writeText(recoveryResult.recoveryCode);status.textContent='恢复码已复制，请保存在安全的位置。';}
    catch{output.focus();output.select();status.textContent='请复制选中的恢复码，或点击保存文件。';}
  });
  document.querySelector('[data-download-recovery]')?.addEventListener('click',()=>{
    if(!recoveryResult)return;
    const text=`博客账号恢复码\n手机号（登录账号）：${recoveryResult.account.username}\n恢复码：${recoveryResult.recoveryCode}\n\n请妥善保存，勿向他人提供。账号保存在博客服务中，可换浏览器登录。手机号未接入短信验证；忘记密码时凭此恢复码核验。\n每次找回密码或重新生成恢复码后，旧码立即失效。\n`;
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download=`博客恢复码-${recoveryResult.account.username}.txt`;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    const status=document.getElementById('recovery-copy-status');status.textContent='恢复码文件已开始保存，请妥善保管。';
  });
  function validUsername(input){if(!isPhone(input.value)){errorFor(input,'请输入注册时使用的中国大陆11位手机号。');return false;}return true;}
  function finishRecovery(form,result){
    form.querySelectorAll('input[autocomplete="new-password"],input[autocomplete="current-password"],input[data-sensitive]').forEach(input=>{input.value=''});
    try{write(sessionStorage,PREFILL_KEY,result.account.username)}catch{}
    revealRecoveryCode(result);form.hidden=true;
    const success=document.getElementById(form===recoveryForm?'recovery-success':'recovery-setup-success');
    success.hidden=false;syncEntry();success.focus();
    document.getElementById('recovery-help')?.setAttribute('hidden','');
  }
  if(recoveryForm){
    const username=document.getElementById('recovery-username'),code=document.getElementById('recovery-code'),password=document.getElementById('recovery-password'),confirm=document.getElementById('recovery-confirm');
    recoveryForm.addEventListener('submit',async event=>{
      event.preventDefault();if(busy)return;clearErrors(recoveryForm);let first=null;
      const invalid=(input,text)=>{errorFor(input,text);first=first||input};
      if(!validUsername(username))first=username;
      if(!auth?.isRecoveryCodeValid(code.value))invalid(code,'请输入保存的完整恢复码（8组，每组4位）。');
      if(Array.from(password.value).length<8||Array.from(password.value).length>128)invalid(password,'密码需为8—128个字符。');
      if(!confirm.value)invalid(confirm,'请再次输入新密码。');else if(confirm.value!==password.value)invalid(confirm,'两次输入的密码不一致。');
      if(first){first.focus();return;}
      setBusy(recoveryForm,true,'正在找回…');
      try{requireAuth();finishRecovery(recoveryForm,await auth.resetPassword({username:username.value,recoveryCode:code.value,newPassword:password.value}));}
      catch(error){if(error.code==='RECOVERY_INVALID'||error.code==='INVALID_RECOVERY'){errorFor(code,error.message);code.focus();}else if(error.code==='USERNAME_INVALID'){errorFor(username,error.message);username.focus();}else if(error.code==='PASSWORD_INVALID'){errorFor(password,error.message);password.focus();}showMessage(error.message||'找回未完成，请重试。');}
      finally{setBusy(recoveryForm,false);}
    });
  }
  if(recoverySetupForm){
    const username=document.getElementById('setup-username'),password=document.getElementById('setup-password');
    try{const prefill=read(sessionStorage,PREFILL_KEY);if(prefill&&isPhone(prefill))username.value=prefill;}catch{}
    (async()=>{try{requireAuth();const session=await auth.getSession();if(session&&isPhone(session.username)&&!username.value&&!busy)username.value=session.username;}catch(error){showMessage(error.message||'暂时无法读取登录状态，请稍后重试。');}})();
    recoverySetupForm.addEventListener('submit',async event=>{
      event.preventDefault();if(busy)return;clearErrors(recoverySetupForm);let first=null;
      if(!validUsername(username))first=username;
      if(Array.from(password.value).length<8||Array.from(password.value).length>128){errorFor(password,'请输入当前8—128个字符的密码。');first=first||password;}
      if(first){first.focus();return;}
      setBusy(recoverySetupForm,true,'正在生成…');
      try{requireAuth();finishRecovery(recoverySetupForm,await auth.createRecoveryCode({username:username.value,password:password.value}));}
      catch(error){if(error.code==='USERNAME_INVALID'){errorFor(username,error.message);username.focus();}else{password.focus();}showMessage(error.message||'恢复码未能生成，请重试。');}
      finally{setBusy(recoverySetupForm,false);}
    });
  }
})();
