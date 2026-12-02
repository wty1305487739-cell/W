import {AccountBannedError,BusinessError,must} from './errors.mjs';
import {now} from './db.mjs';
import {hasPortalRole} from './portals.mjs';
import {authLimits} from './auth-limits.mjs';
import {clearHelpPasswords} from './account-credentials.mjs';
import {AUTH_ERROR,normalizeEmail,validEmail,validPassword,hashLoginPassword,verifyLoginPassword,newRecoveryKey,recoveryMatches} from './auth-crypto.mjs';

export function passwordAuth(s){
  const limits=authLimits(s);
  async function guarded(status,work){
    try{return await work();}catch(error){
      if(error.status===429)throw error;
      if(!error.status&&!['SQLITE_CONSTRAINT_UNIQUE'].includes(error.code)&&![1555,2067].includes(error.errcode)){
        console.error({event:'account_operation_failed',error:error.name});
        throw new BusinessError(AUTH_ERROR,500);
      }
      throw new BusinessError(AUTH_ERROR,status);
    }
  }
  const byEmail=email=>s.one("SELECT * FROM users WHERE email<>'' AND email=? COLLATE NOCASE",email);
  async function register({data,portal,ip}){
    return guarded(400,async()=>{
      const email=normalizeEmail(data.email),password=data.password;
      limits.consume('register',email,ip);
      must(portal==='client'&&validEmail(email)&&validPassword(password)&&/^1\d{10}$/.test(String(data.phone||'').trim())&&/^[\p{L}\p{N}_-]{2,30}$/u.test(String(data.username||'').trim())&&password===data.confirm_password,AUTH_ERROR);
      const passwordHash=await hashLoginPassword(password),secret=newRecoveryKey();
      // 用户自行填写手机号、用户名和邮箱；不发送短信，不接受客户端传入角色或凭据摘要。
      const id=s.createUser({email,password,phone:data.phone,username:data.username,name:data.username,invite:data.invite},{passwordHash,recoveryKeyHash:secret.hash});
      s.audit({id},'account_registered',{user_id:id});
      return{ok:true,recovery_key:secret.key};
    });
  }
  async function authenticate({data,portal,ip}){
    const user=await guarded(401,async()=>{
      const account=String(data.email||data.account||data.phone||'').trim(),password=String(data.password||'');
      limits.consume('login',account,ip);
      let user=/^1\d{10}$/.test(account)?s.one('SELECT * FROM users WHERE phone=?',account):account.includes('@')?byEmail(normalizeEmail(account)):s.one("SELECT * FROM users WHERE username<>'' AND username=? COLLATE NOCASE",account.slice(0,254));
      const verified=await verifyLoginPassword(password,user?.password);
      must(account&&account.length<=254&&password&&password.length<=128&&verified&&user&&hasPortalRole({...user,account_status:'active'},portal),AUTH_ERROR,401);
      // 异步派生期间若密码已被重置，不能继续使用先前读到的凭据。
      must(s.one('SELECT password FROM users WHERE id=?',user.id)?.password===user.password,AUTH_ERROR,401);
      if(!user.password.startsWith('scrypt-v1$')){
        const next=await hashLoginPassword(password);
        must(s.run('UPDATE users SET password=? WHERE id=? AND password=?',next,user.id,user.password).changes===1,AUTH_ERROR,401);
        user={...user,password:next};
      }
      return user;
    });
    // 只有密码及端身份均验证通过才展示封禁原因，错误账号/密码仍用统一提示。
    const current=s.one('SELECT password,auth_version,account_status,account_status_reason FROM users WHERE id=?',user.id);
    must(current&&current.password===user.password&&current.auth_version===user.auth_version,AUTH_ERROR,401);
    if(current.account_status==='banned')throw new AccountBannedError(current.account_status_reason);
    return user;
  }
  async function recover({data,ip}){
    return guarded(400,async()=>{
      const email=normalizeEmail(data.email);limits.consume('recover',email,ip);
      const user=byEmail(email),password=data.new_password,valid=validEmail(email)&&validPassword(password);
      const matches=recoveryMatches(data.recovery_key,user?.recovery_key_hash);
      // 邮箱不存在、密钥不对/已使用与正常请求做相同参数的密码派生。
      const nextPassword=await hashLoginPassword(valid?password:'invalid-recovery-password'),secret=newRecoveryKey();
      must(valid&&matches&&user&&user.role!=='system',AUTH_ERROR);
      s.tx(()=>{
        const changed=s.run("UPDATE users SET password=?,recovery_key_hash=?,recovery_key_issued_at=?,auth_version=auth_version+1 WHERE id=? AND email=? COLLATE NOCASE AND recovery_key_hash=? AND recovery_key_hash<>''",nextPassword,secret.hash,now(),user.id,email,user.recovery_key_hash);
        must(changed.changes===1,AUTH_ERROR);
        clearHelpPasswords(s,user.id);s.run('DELETE FROM password_email_resets WHERE user_id=?',user.id);
        s.run('DELETE FROM sessions WHERE user_id=?',user.id);
        s.audit({id:user.id},'password_recovered',{user_id:user.id});
        s.notify(user.id,`password-recovered-${user.id}-${now()}`,'账号密码已重置','你已使用恢复密钥重置密码。旧恢复密钥及原登录状态已失效，请保存本次生成的新密钥。',null,{type:'account',id:user.id});
      });
      return{ok:true,recovery_key:secret.key};
    });
  }
  async function setup({data,u,ip}){
    return guarded(400,async()=>{
      const email=normalizeEmail(data.email);limits.consume('setup',u?'user:'+u.id:email,ip);
      const current=u?s.one('SELECT * FROM users WHERE id=?',u.id):null;
      const verified=await verifyLoginPassword(String(data.current_password||''),current?.password);
      must(current&&verified&&String(data.current_password||'').length<=128&&validEmail(email)&&(!current.email||normalizeEmail(current.email)===email),AUTH_ERROR);
      const used=byEmail(email);must(!used||used.id===current.id,AUTH_ERROR);
      const secret=newRecoveryKey();
      s.tx(()=>{
        must(s.run('UPDATE users SET email=?,recovery_key_hash=?,recovery_key_issued_at=?,auth_version=auth_version+1 WHERE id=? AND password=? AND recovery_key_hash=?',email,secret.hash,now(),current.id,current.password,current.recovery_key_hash).changes===1,AUTH_ERROR);
        clearHelpPasswords(s,current.id);s.run('DELETE FROM password_email_resets WHERE user_id=?',current.id);
        s.run('DELETE FROM sessions WHERE user_id=?',current.id);
        s.audit(current,'recovery_key_rotated',{user_id:current.id});
        s.notify(current.id,`recovery-key-updated-${current.id}-${now()}`,'账号恢复方式已更新','账号恢复邮箱与恢复密钥已设置，旧恢复密钥和三端旧登录状态已失效。请妥善保管本次新密钥。',null,{type:'account',id:current.id});
      });
      return{ok:true,recovery_key:secret.key};
    });
  }
  return{register,authenticate,recover,setup};
}
