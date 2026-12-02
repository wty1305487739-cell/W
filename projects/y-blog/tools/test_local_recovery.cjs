/* Real WebCrypto tests in isolated VM/memory storage; never reads browser data. */
'use strict';
const assert = require('node:assert/strict');
const {webcrypto} = require('node:crypto');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../site/login/local-auth.js'),'utf8');
const KEY='tiannan.blog.local-auth.accounts.v1';
const SESSION='tiannan.blog.local-auth.session.v1';
const FIRST='199'+String(1).padStart(8,'0'), OTHER='199'+String(2).padStart(8,'0');
class MemoryStorage {
  constructor(){this.map=new Map();this.failWrite=false;}
  getItem(k){return this.map.has(k)?this.map.get(k):null;}
  setItem(k,v){if(this.failWrite)throw Object.assign(new Error(),{name:'QuotaExceededError'});this.map.set(k,String(v));}
  removeItem(k){this.map.delete(k);}
}
const shared = new MemoryStorage();
let queue=Promise.resolve();
const locks={request(_name,_options,task){const p=queue.then(task);queue=p.catch(()=>{});return p;}};
function context(storage=shared,extra={}){
 const window={localStorage:storage,sessionStorage:new MemoryStorage(),isSecureContext:true,crypto:webcrypto,TextEncoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),navigator:{locks},setTimeout,setInterval,clearInterval,...extra};
 vm.runInNewContext(source,{window,Uint8Array,Set,Date,JSON,Promise,Error,Number,Array,Object,String,Math});return {auth:window.BlogLocalAuth,window};
}
const tests=[];
async function test(name,fn){await fn();tests.push({name,result:'passed'});}
async function rejects(p,code){await assert.rejects(p,e=>e.code===code);}
(async()=>{
const a=context(), b=context();
let registered,originalCode,nextCode,account2;
await test('注册同时生成160位随机恢复码',async()=>{registered=await a.auth.registerWithRecovery({username:FIRST,nickname:'云间',password:'原密码 river 123'});originalCode=registered.recoveryCode;assert.match(originalCode,/^(?:[A-F0-9]{4}-){9}[A-F0-9]{4}$/);assert.equal(registered.account.username,FIRST);});
await test('密码与原始恢复码均不写入账号库',async()=>{const raw=shared.getItem(KEY);assert.ok(!raw.includes('原密码 river 123'));assert.ok(!raw.includes(originalCode));assert.ok(!raw.includes(originalCode.replaceAll('-','')));const stored=JSON.parse(raw).accounts[0];assert.equal(stored.recovery.iterations,600000);assert.equal(stored.recovery.algorithm,'PBKDF2');assert.notEqual(stored.recovery.salt,stored.credential.salt);});
await test('旧register接口仍只返回公开身份',async()=>{account2=await a.auth.register({username:OTHER,nickname:'青竹',password:'other-password'});assert.equal(Object.keys(account2).sort().join(','),'createdAt,id,nickname,username');});
await test('未留恢复码的账号不能仅凭手机号找回',async()=>{await rejects(a.auth.resetPassword({username:OTHER,recoveryCode:originalCode,newPassword:'new-password'}),'RECOVERY_INVALID');});
await test('原密码错误不能设置恢复码',async()=>{await rejects(a.auth.createRecoveryCode({username:OTHER,password:'incorrect-password'}),'INVALID_CREDENTIALS');});
let legacyCode;
await test('已有账号凭原密码生成恢复码',async()=>{const x=await a.auth.createRecoveryCode({username:OTHER,password:'other-password'});legacyCode=x.recoveryCode;assert.match(legacyCode,/^(?:[A-F0-9]{4}-){9}[A-F0-9]{4}$/);assert.notEqual(legacyCode,originalCode);});
await test('生成恢复码不改变账号密码',async()=>{await a.auth.login({username:OTHER,password:'other-password'});assert.equal(a.auth.getSession().id,account2.id);});
await test('原有登录保持四个公开会话字段',async()=>{assert.equal(Object.keys(JSON.parse(a.window.sessionStorage.getItem(SESSION))).sort().join(','),'createdAt,id,nickname,username');});
await test('恢复码不能跨账号使用',async()=>{await rejects(a.auth.resetPassword({username:OTHER,recoveryCode:originalCode,newPassword:'new-password'}),'RECOVERY_INVALID');});
await test('损坏格式恢复码拒绝',async()=>{await rejects(a.auth.resetPassword({username:FIRST,recoveryCode:'0000',newPassword:'new-password'}),'RECOVERY_INVALID');});
await test('不存在账号不泄露独立错误',async()=>{await rejects(a.auth.resetPassword({username:'unknown_name',recoveryCode:originalCode,newPassword:'new-password'}),'RECOVERY_INVALID');});
await test('新密码约束生效',async()=>{await rejects(a.auth.resetPassword({username:FIRST,recoveryCode:originalCode,newPassword:'short'}),'PASSWORD_INVALID');});
await test('错误恢复码不写入任何账号修改',async()=>{const before=shared.getItem(KEY);await rejects(a.auth.resetPassword({username:FIRST,recoveryCode:'0000-0000-0000-0000-0000-0000-0000-0000-0000-0000',newPassword:'new-password'}),'RECOVERY_INVALID');assert.equal(shared.getItem(KEY),before);});
await a.auth.login({username:FIRST,password:'原密码 river 123'});await b.auth.login({username:FIRST,password:'原密码 river 123'});
await test('忽略大小写短横线空格并找回轮换恢复码',async()=>{const result=await a.auth.resetPassword({username:'+86 '+FIRST,recoveryCode:originalCode.toLowerCase().replaceAll('-',' '),newPassword:' 新密码 🏔️ river 456 '});nextCode=result.recoveryCode;assert.notEqual(nextCode,originalCode);assert.equal(result.account.id,registered.account.id);});
await test('当前标签本机会话立即撤销',async()=>{assert.equal(a.auth.getSession(),null);});
await test('另一标签旧会话按修订号撤销',async()=>{assert.equal(b.auth.getSession(),null);});
await test('原密码已失效',async()=>{await rejects(a.auth.login({username:FIRST,password:'原密码 river 123'}),'INVALID_CREDENTIALS');});
await test('新密码含Unicode及两端空格保持原样',async()=>{await a.auth.login({username:FIRST,password:' 新密码 🏔️ river 456 '});assert.equal(a.auth.getSession().username,FIRST);await rejects(a.auth.login({username:FIRST,password:'新密码 🏔️ river 456'}),'INVALID_CREDENTIALS');});
await test('恢复不影响其他账号',async()=>{await b.auth.login({username:OTHER,password:'other-password'});assert.equal(b.auth.getSession().id,account2.id);});
await test('一次性旧恢复码不能重用',async()=>{await rejects(a.auth.resetPassword({username:FIRST,recoveryCode:originalCode,newPassword:'third-password'}),'RECOVERY_INVALID');});
await test('重新打开服务仍可用新密码登录',async()=>{const reopened=context();await reopened.auth.login({username:FIRST,password:' 新密码 🏔️ river 456 '});assert.equal(reopened.auth.getSession().id,registered.account.id);});
await test('写入失败不消耗恢复码且不改密码',async()=>{const before=shared.getItem(KEY);shared.failWrite=true;await rejects(a.auth.resetPassword({username:FIRST,recoveryCode:nextCode,newPassword:'third-password'}),'STORAGE_FULL');shared.failWrite=false;assert.equal(shared.getItem(KEY),before);await a.auth.login({username:FIRST,password:' 新密码 🏔️ river 456 '});});
await test('并发使用同一恢复码最多成功一次',async()=>{const results=await Promise.allSettled([a.auth.resetPassword({username:FIRST,recoveryCode:nextCode,newPassword:'third-password'}),b.auth.resetPassword({username:FIRST,recoveryCode:nextCode,newPassword:'third-password'})]);assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(results.filter(x=>x.status==='rejected'&&x.reason.code==='RECOVERY_INVALID').length,1);});
await test('新恢复码可以再次设置密码',async()=>{const latest=await a.auth.createRecoveryCode({username:FIRST,password:'third-password'});const changed=await a.auth.resetPassword({username:FIRST,recoveryCode:latest.recoveryCode,newPassword:'fourth-password'});assert.notEqual(latest.recoveryCode,changed.recoveryCode);await a.auth.login({username:FIRST,password:'fourth-password'});});
await test('旧版本账号无revision字段保持兼容',async()=>{const store=new MemoryStorage();const old=JSON.parse(shared.getItem(KEY));delete old.accounts[1].credentialRevision;delete old.accounts[1].recovery;old.accounts[1].username='other_account';store.setItem(KEY,JSON.stringify(old));const legacy=context(store);await legacy.auth.login({username:'OTHER_ACCOUNT',password:'other-password'});assert.equal(legacy.auth.getSession().id,account2.id);const code=await legacy.auth.createRecoveryCode({username:'OTHER_ACCOUNT',password:'other-password'});await legacy.auth.resetPassword({username:'other_account',recoveryCode:code.recoveryCode,newPassword:'legacy-new-password'});assert.equal(legacy.auth.getSession(),null);});
await test('损坏恢复资料拒绝而不覆写',async()=>{const store=new MemoryStorage();const data=JSON.parse(shared.getItem(KEY));data.accounts[0].recovery.digest='invalid';const raw=JSON.stringify(data);store.setItem(KEY,raw);const bad=context(store);await rejects(bad.auth.createRecoveryCode({username:FIRST,password:'fourth-password'}),'ACCOUNT_DATA_INVALID');assert.equal(store.getItem(KEY),raw);});
await test('非安全上下文拒绝恢复操作',async()=>{const insecure=context(shared,{isSecureContext:false});await rejects(insecure.auth.resetPassword({username:OTHER,recoveryCode:legacyCode,newPassword:'unused-password'}),'SECURE_CONTEXT_REQUIRED');});
const report={date:'2026-11-05',result:'passed',scope:'Node VM, memory-only storage, native node:crypto WebCrypto; no production accounts',count:tests.length,tests};
fs.writeFileSync(path.join(__dirname,'../验证/忘记密码-服务验证.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({result:'passed',tests:tests.length}));
})().catch(()=>{console.error('恢复流程验证失败；请在隔离环境检查断言，不输出测试标识或凭据。');process.exitCode=1;});
