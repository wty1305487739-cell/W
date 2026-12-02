import{randomBytes,createHash}from'node:crypto';
import{must}from'./errors.mjs';import{now}from'./db.mjs';import{authLimits}from'./auth-limits.mjs';import{AUTH_ERROR,normalizeEmail,validEmail}from'./auth-crypto.mjs';
const digest=v=>createHash('sha256').update('yiwu-account-help-v1\0').update(v).digest('hex');
const message=v=>String(v||'').trim().slice(0,2000).replace(/(?:YW|ER)-[A-Za-z0-9_-]{43}/g,'[凭据已隐藏]');
export function accountHelp(s,credentials){
 const limits=authLimits(s),messages=id=>s.all('SELECT * FROM (SELECT id,sender,body,(length(secret)>0) AS password_available,created_at FROM account_help_messages WHERE thread_id=? ORDER BY id DESC LIMIT 50) ORDER BY id',id);
 function owner(token){return token?s.one('SELECT id,email,status,created_at,updated_at FROM account_help_threads WHERE access_hash=? AND access_expires>?',digest(token),now()):null;}
 const cookie=(portal,value)=>`yiwu_help_${portal}=${value}; Path=/api/${portal}/auth/support; HttpOnly; SameSite=Lax; Max-Age=604800${process.env.COOKIE_SECURE==='1'||process.env.NODE_ENV==='production'?'; Secure':''}`;
 const admin=(u,portal)=>must(portal==='erp'&&u?.role==='admin','仅平台管理员可处理账号找回申请',403);
 async function route({path,method,portal,u,data,q,req,send}){
  if(['/api/auth/support','/api/auth/support/password'].includes(path)){
   must(portal==='client'||portal==='merchant','ERP不提供联系管理员找回入口',403);
   const token=new RegExp(`(?:^|;\\s*)yiwu_help_${portal}=([A-Za-z0-9_-]{43})(?:;|$)`).exec(req.headers.cookie||'')?.[1],thread=owner(token);
   if(path==='/api/auth/support/password'){
    must(method==='POST'&&thread,'找回申请已失效，请重新联系管理员');limits.consume('help-password','thread:'+thread.id,req.clientIP);
    let password;s.tx(()=>{const item=s.one("SELECT id,secret FROM account_help_messages WHERE id=? AND thread_id=? AND secret<>''",Number(data.message_id),thread.id);must(item,'临时密码已领取或已被更新，请联系管理员重新重置');password=s.decrypt(item.secret);s.run("UPDATE account_help_messages SET secret='' WHERE id=?",item.id);s.audit({id:0},'temporary_password_received',{thread_id:thread.id,message_id:item.id});});send({password});return true;
   }
   if(method==='GET'){limits.consume('help-read',token?digest(token):'none:'+req.clientIP,req.clientIP);send({thread,messages:thread?messages(thread.id):[]});return true;}
   if(method==='POST'){
    const supplied=String(data.account||data.email||'').trim(),email=supplied.includes('@')?normalizeEmail(supplied):supplied,body=message(data.message);limits.consume('help-write',email,req.clientIP);must((validEmail(email)||/^1\d{10}$/.test(email)||/^[\p{L}\p{N}_-]{2,30}$/u.test(email))&&body,AUTH_ERROR);
    let access=token,id=thread?.email===email?thread.id:null;
    s.tx(()=>{
     if(!id){access=randomBytes(32).toString('base64url');id=Number(s.run("INSERT INTO account_help_threads(email,access_hash,access_expires,status,created_at,updated_at) VALUES(?,?,?,'open',?,?)",email,digest(access),new Date(Date.now()+7*86400000).toISOString(),now(),now()).lastInsertRowid);}
     s.run("INSERT INTO account_help_messages(thread_id,sender,body,created_at) VALUES(?,'visitor',?,?)",id,body,now());
     s.run("UPDATE account_help_threads SET status='open',updated_at=? WHERE id=?",now(),id);
     const target=findUser(email);if(target)s.notify(target.id,`account-help-submitted-${id}`,'账号找回申请已提交',`账号找回申请 #${id} 已提交，请在原浏览器的“联系管理员”页面查看处理结果。如非本人提交，请留意账号安全。`,null,{type:'account-help',id});
     s.run("INSERT INTO messages(user_id,title,body,related_type,related_id,ref,created_at) SELECT id,'收到账号找回留言',?,'account-help',?,?,? FROM users WHERE role='admin'",`有新的账号找回留言，请到ERP“账号找回”查看申请 #${id}。`,id,`account-help-${id}-${randomBytes(8).toString('hex')}`,now());
     s.audit({id:0},'account_help_message',{thread_id:id});
    });
    send({ok:true,thread_id:id},200,{'Set-Cookie':cookie(portal,access)});return true;
   }
  }
  const match=/^\/api\/admin\/account-help(?:\/(\d+)(\/reset-password)?)?$/.exec(path);if(!match)return false;admin(u,portal);
  if(!match[1]&&method==='GET'){
   const p=s.page(q),where=q.status==='open'||q.status==='replied'?' WHERE status=?':'',args=where?[q.status]:[];
   send({items:s.all(`SELECT id,email,status,created_at,updated_at FROM account_help_threads${where} ORDER BY updated_at DESC,id DESC LIMIT ? OFFSET ?`,...args,p.limit,p.offset),total:s.one(`SELECT COUNT(*) n FROM account_help_threads${where}`,...args).n,...p});return true;
  }
  const id=Number(match[1]),thread=s.one('SELECT id,email,status,created_at,updated_at FROM account_help_threads WHERE id=?',id);must(thread,'找回申请不存在',404);
  if(method==='GET'){
   const user=findUser(thread.email);send({thread,messages:messages(id),user_id:user?.id||null});return true;
  }
  if(method==='POST'&&match[2]){
   const target=findUser(thread.email);must(target,'未找到该账号，请先回复用户核对手机号、用户名或邮箱');
   const result=await credentials.adminReset({u,portal,id:target.id,data,threadId:id,ip:req.clientIP});send(result);return true;
  }
  if(method==='POST'){const body=message(data.reply);must(body,'请填写回复内容');reply(u,id,body);send({ok:true});return true;}
  return false;
 }
 function findUser(account){return /^1\d{10}$/.test(account)?s.one("SELECT id FROM users WHERE phone=? AND role!='system'",account):account.includes('@')?s.one("SELECT id FROM users WHERE email<>'' AND email=? COLLATE NOCASE AND role!='system'",account):s.one("SELECT id FROM users WHERE username<>'' AND username=? COLLATE NOCASE AND role!='system'",account);}
 function reply(u,id,body){s.tx(()=>{const sent=s.run("INSERT INTO account_help_messages(thread_id,sender,body,created_at) VALUES(?,'admin',?,?)",id,body,now());s.run("UPDATE account_help_threads SET status='replied',updated_at=? WHERE id=?",now(),id);const thread=s.one('SELECT email FROM account_help_threads WHERE id=?',id),target=findUser(thread.email);if(target)s.notify(target.id,`account-help-reply-${sent.lastInsertRowid}`,'账号找回申请收到回复',`管理员已回复找回申请 #${id}，请回到提交申请的浏览器查看回复。`,null,{type:'account-help',id});s.audit(u,'account_help_reply',{thread_id:id});});}
 return{route};
}
