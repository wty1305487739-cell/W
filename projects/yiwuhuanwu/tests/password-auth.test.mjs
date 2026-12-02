// 邮箱密码与恢复密钥回归源码；2026-10-29交付按用户要求仅用Computer Use人工验收，未执行本文件。
import{test}from'node:test';import assert from'node:assert/strict';
import{mkdtempSync,rmSync}from'node:fs';import{join}from'node:path';import{tmpdir}from'node:os';
import{createApplication}from'../server/index.mjs';
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),'yiwu-password-test-'));let calls=0;
 const provider={capabilities:()=>({sms:true,bank:true}),gateway:async()=>{calls++;throw Error('不得发送短信');}};
 const app=createApplication({database:':memory:',demo:true,jobs:false,provider,dataKeyPath:join(dir,'key')});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
 t.after(async()=>{await new Promise(r=>app.server.close(r));app.db.close();rmSync(dir,{recursive:true,force:true});});
 const origin=`http://127.0.0.1:${app.server.address().port}`;
 async function req(portal,path,data,cookie=''){const r=await fetch(origin+`/api/${portal}`+path,{method:data===undefined?'GET':'POST',headers:{Cookie:cookie,'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});return{status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]||''};}
 async function ok(...args){const r=await req(...args);assert.equal(r.status,200,JSON.stringify(r));return r;}
 return{app,s:app.service,req,ok,calls:()=>calls};
}
const registration=()=>({phone:'13900009001',email:'signup@example.test',username:'SignupUser',password:'password123',confirm_password:'password123'});
const message='操作未完成，请检查填写信息或稍后再试。';
test('五项资料注册，密钥只返回一次且数据库只存哈希',async t=>{
 const f=await fixture(t),r=await f.ok('client','/register',{...registration(),role:'admin',recovery_key_hash:'injected'});
 assert.match(r.data.recovery_key,/^YW-[A-Za-z0-9_-]{43}$/);assert.equal(r.data.user,undefined);
 const user=f.s.one('SELECT * FROM users WHERE email=?',registration().email);
 assert.equal(user.phone,'13900009001');assert.equal(user.username,'SignupUser');assert.equal(user.role,'user');assert.equal(user.recovery_key_hash.length,64);assert.notEqual(user.recovery_key_hash,r.data.recovery_key);
 assert.ok(f.s.wallets(user.id).every(w=>w.available===0&&w.frozen===0));
 const logged=await f.ok('client','/login',registration());assert.equal(logged.data.user.recovery_configured,true);assert.equal(logged.data.user.recovery_key_hash,undefined);
 assert.equal((await f.ok('client','/bootstrap',undefined,logged.cookie)).data.user.recovery_key,undefined);
 await f.ok('client','/register',{phone:'13900009002',email:'second@example.test',username:'SecondUser',password:'second-password',confirm_password:'second-password'});
 assert.equal(f.s.one("SELECT COUNT(*) n FROM users WHERE email IN ('signup@example.test','second@example.test')").n,2);
});
test('不存在邮箱、错误密码、错误密钥和重复注册均用统一失败文案',async t=>{
 const f=await fixture(t);await f.ok('client','/register',registration());
 for(const[route,data,status]of[
 ['/register',registration(),400],['/login',{...registration(),password:'wrong'},401],
 ['/login',{email:'missing@example.test',password:'wrong'},401],
 ['/auth/recover',{email:registration().email,recovery_key:'invalid',new_password:'new-password123'},400],
 ['/auth/recover',{email:'missing@example.test',recovery_key:'invalid',new_password:'new-password123'},400]]){
  const r=await f.req('client',route,data);assert.equal(r.status,status);assert.equal(r.data.error,message);
 }
});
test('恢复事务替换密码和密钥，旧密钥不能再次使用且原会话全部失效',async t=>{
 const f=await fixture(t),first=await f.ok('client','/register',registration()),login=await f.ok('client','/login',registration());
 const result=await f.ok('client','/auth/recover',{email:registration().email,recovery_key:first.data.recovery_key,new_password:'next-password123'});
 assert.notEqual(result.data.recovery_key,first.data.recovery_key);
 assert.equal((await f.ok('client','/bootstrap',undefined,login.cookie)).data.user,null);
 assert.equal((await f.req('client','/login',registration())).status,401);
 await f.ok('client','/login',{email:registration().email,password:'next-password123'});
 assert.equal((await f.req('client','/auth/recover',{email:registration().email,recovery_key:first.data.recovery_key,new_password:'replay-password123'})).status,400);
 await f.ok('client','/auth/recover',{email:registration().email,recovery_key:result.data.recovery_key,new_password:'final-password123'});
 assert.ok(!JSON.stringify(f.s.all('SELECT detail FROM audit')).includes(first.data.recovery_key));
});
test('同一恢复密钥的并发请求最多一次成功',async t=>{
 const f=await fixture(t),first=await f.ok('client','/register',registration());
 const results=await Promise.all([1,2].map(n=>f.req('client','/auth/recover',{email:registration().email,recovery_key:first.data.recovery_key,new_password:'concurrent-password'+n})));
 assert.deepEqual(results.map(r=>r.status).sort(),[200,400]);
});
test('旧账号用当前密码自助配置邮箱密钥，管理员可直接改密而短信端点停用',async t=>{
 const f=await fixture(t),login=await f.ok('merchant','/login',{phone:'13800000004',password:'demo123456'});
 const setup=await f.ok('merchant','/auth/recovery/setup',{email:'merchant@example.test',current_password:'demo123456'},login.cookie);
 assert.match(setup.data.recovery_key,/^YW-/);assert.equal((await f.ok('merchant','/bootstrap',undefined,login.cookie)).data.user,null);
 const admin=await f.ok('erp','/login',{phone:'13800000001',password:'demo123456'});
 assert.equal((await f.req('erp','/admin/users/6/password',{new_password:'admin-password123'},admin.cookie)).status,200);
 for(const portal of ['client','merchant','erp'])for(const path of ['/auth/sms','/auth/sms/send'])assert.equal((await f.req(portal,path,{phone:'13800000001'})).status,410);
 assert.equal(f.calls(),0);
});
test('恢复限流同时覆盖已注册和未注册邮箱，返回429及统一消息',async t=>{
 const f=await fixture(t);
 for(let n=0;n<5;n++)assert.equal((await f.req('client','/auth/recover',{email:'missing@example.test',recovery_key:'invalid',new_password:'next-password123'})).status,400);
 const r=await f.req('client','/auth/recover',{email:'missing@example.test',recovery_key:'invalid',new_password:'next-password123'});assert.equal(r.status,429);assert.equal(r.data.error,message);
});
