import{BusinessError,must}from'./errors.mjs';import{now}from'./db.mjs';import{authLimits}from'./auth-limits.mjs';
import{AUTH_ERROR,validPassword,hashLoginPassword,verifyLoginPassword}from'./auth-crypto.mjs';
export function clearHelpPasswords(s,userId){s.run("UPDATE account_help_messages SET secret='' WHERE credential_user_id=? AND secret<>''",userId);}
export function accountCredentials(s){
 const limits=authLimits(s);
 async function selfPassword({u,data,ip}){
  must(u,'请先登录',401);limits.consume('password-change','user:'+u.id,ip);
  const current=s.one('SELECT id,email,password,auth_version FROM users WHERE id=?',u.id);
  const verified=await verifyLoginPassword(String(data.current_password||''),current?.password);
  must(verified&&String(data.current_password||'').length<=128,'当前密码不正确');
  must(validPassword(data.new_password),'新密码请填写8至128位');must(data.new_password===data.confirm_password,'两次输入的新密码不一致');
  const hashed=await hashLoginPassword(data.new_password);
  s.tx(()=>{must(s.run('UPDATE users SET password=?,auth_version=auth_version+1 WHERE id=? AND password=? AND auth_version=?',hashed,current.id,current.password,current.auth_version).changes===1,'账号已更新，请重新登录后操作');
   clearHelpPasswords(s,current.id);s.run('DELETE FROM password_email_resets WHERE user_id=?',current.id);s.run('DELETE FROM sessions WHERE user_id=?',current.id);s.audit(u,'password_changed',{user_id:current.id});s.notify(current.id,`password-changed-${current.id}-${now()}`,'登录密码已修改','你已修改登录密码，三端旧登录状态已失效。如非本人操作，请联系平台管理员。',null,{type:'account',id:current.id});});
  return{ok:true};
 }
 async function identifiers({u,data,ip}){
  must(u,'请先登录',401);limits.consume('identifiers','user:'+u.id,ip);
  const current=s.one('SELECT id,email,password FROM users WHERE id=?',u.id),verified=await verifyLoginPassword(String(data.current_password||''),current?.password);
  must(verified&&String(data.current_password||'').length<=128,'当前密码不正确');
  const phone=String(data.phone||'').trim()||null,username=String(data.username||'').trim();
  must(!phone||/^1\d{10}$/.test(phone),'手机号请填写11位有效号码');
  must(!username||/^[\p{L}\p{N}_-]{2,30}$/u.test(username)&&!/^1\d{10}$/.test(username),'用户名请填写2至30位中文、字母、数字、下划线或短横线，不能使用手机号');
  must(phone||username||current.email,'至少保留一种登录账号');
  must(!phone||!s.one('SELECT id FROM users WHERE phone=? AND id<>?',phone,u.id),'该手机号已被其他账号使用');
  must(!username||!s.one("SELECT id FROM users WHERE username<>'' AND username=? COLLATE NOCASE AND id<>?",username,u.id),'该用户名已被其他账号使用');
  try{s.tx(()=>{must(s.run('UPDATE users SET phone=?,username=? WHERE id=? AND password=?',phone,username,u.id,current.password).changes===1,'账号已更新，请重新登录后操作');s.audit(u,'login_identifiers_updated',{user_id:u.id});s.notify(u.id,`identifiers-updated-${u.id}-${now()}`,'登录账号资料已更新','手机号和用户名已保存，可在个人资料中查看当前登录账号。如非本人操作，请联系平台管理员。',null,{type:'account',id:u.id});});}
  catch(error){if([1555,2067].includes(error.errcode))throw new BusinessError('手机号或用户名已被使用，请换一个');throw error;}
  return{ok:true,phone,username};
 }
 async function adminReset({u,portal,id,data,ip,threadId=null}){
  must(portal==='erp'&&u?.role==='admin','仅平台管理员可直接重置密码',403);limits.consume('admin-reset','user:'+id,ip);
  must(validPassword(data.new_password),'新密码请填写8至128位');
  const target=s.one("SELECT id,email,phone,username,password,auth_version FROM users WHERE id=? AND role!='system'",id);must(target,'账号不存在',404);
  if(threadId){const thread=s.one('SELECT email,access_expires FROM account_help_threads WHERE id=?',threadId);must(thread&&[target.email,target.phone,target.username].filter(Boolean).some(v=>v.toLowerCase()===thread.email.toLowerCase()),'申请与账号不匹配，请先核对用户资料');must(thread.access_expires>now(),'申请已过期，请用户重新提交找回申请');}
  const hashed=await hashLoginPassword(data.new_password);
  s.tx(()=>{
   if(threadId)must(s.one('SELECT id FROM account_help_threads WHERE id=? AND access_expires>?',threadId,now()),'申请已过期，请用户重新提交找回申请');
   must(s.run("UPDATE users SET password=?,recovery_key_hash='',recovery_key_issued_at='',auth_version=auth_version+1 WHERE id=? AND password=? AND auth_version=?",hashed,id,target.password,target.auth_version).changes===1,'账号已更新，请刷新后重试');
   clearHelpPasswords(s,target.id);s.run('DELETE FROM password_email_resets WHERE user_id=?',id);s.run('DELETE FROM sessions WHERE user_id=?',id);
   if(threadId){s.run("INSERT INTO account_help_messages(thread_id,sender,body,secret,credential_user_id,created_at) VALUES(?,'admin',?,?,?,?)",threadId,'管理员已直接重置你的登录密码。请点击“查看临时密码”，保存后返回登录；登录后可自行修改密码。',s.encrypt(data.new_password),id,now());s.run("UPDATE account_help_threads SET status='replied',updated_at=? WHERE id=?",now(),threadId);}
   s.audit(u,'admin_password_reset',{user_id:id,thread_id:threadId});s.notify(id,`admin-password-reset-${id}-${now()}`,'登录密码已由管理员重置','原密码、恢复密钥及全部旧登录状态已失效，请使用管理员提供的新密码登录，并自行修改密码。',null,{type:threadId?'account-help':'account',id:threadId||id});
  });
  return{ok:true,delivered:!!threadId};
 }
 return{selfPassword,identifiers,adminReset};
}
