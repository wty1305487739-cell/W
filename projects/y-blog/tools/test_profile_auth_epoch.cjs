/* Exercise the actual profile request function with delayed responses in a VM. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../site/profile-account.js'),'utf8');
const start=source.indexOf('  async function request('),end=source.indexOf('\n  function accept(',start);
assert.ok(start>=0&&end>start);
const requestSource=source.slice(start,end);
let responder;const context={identityEpoch:1,changes:0,fetch:(...args)=>responder(...args),authChanged:()=>{context.changes++;context.identityEpoch++;},Error};vm.createContext(context);vm.runInContext(requestSource,context);
const response=(status,value={message:'需要重新登录',code:'AUTH_REQUIRED'})=>({status,ok:status===200,json:async()=>value});
const tests=[];async function test(name,fn){await fn();tests.push({name,result:'passed'});}
(async()=>{
await test('当前身份收到401触发清理并刷新身份',async()=>{responder=async()=>response(401);await assert.rejects(context.request('/api/heartbeat'),e=>e.status===401);assert.ok(context.changes===1);});
await test('上一代延迟401不会清理刚登录的新身份',async()=>{let resolve;responder=()=>new Promise(done=>{resolve=done;});const p=context.request('/api/checkin');context.identityEpoch++;const before=context.changes;resolve(response(401));await assert.rejects(p,e=>e.status===401);assert.ok(context.changes===before);});
await test('认证状态接口401不递归请求自身',async()=>{const before=context.changes;responder=async()=>response(401);await assert.rejects(context.request('/api/auth/session'));assert.ok(context.changes===before);});
await test('注册昵称重名错误代码保留用于字段提示',async()=>{responder=async()=>response(409,{message:'昵称已使用',code:'NICKNAME_TAKEN'});await assert.rejects(context.request('/api/account',{method:'PATCH',body:'{}'}),e=>e.code==='NICKNAME_TAKEN'&&e.status===409);});
await test('成功的服务端档案返回不改身份代次',async()=>{const before=context.changes;responder=async()=>response(200,{profile:{id:1}});const result=await context.request('/api/account');assert.ok(result.profile.id===1&&context.changes===before);});
const adminSource=fs.readFileSync(path.join(__dirname,'../site/admin/admin.js'),'utf8');
const aStart=adminSource.indexOf('  async function request('),aEnd=adminSource.indexOf('\n  function saveLabel(',aStart);
const admin={authEpoch:1,changes:0,locks:0,fetch:(...args)=>responder(...args),clearAdminIdentity:()=>{admin.authEpoch++;admin.changes++;},locked:()=>{admin.locks++;},notifySaved:()=>{},Error};vm.createContext(admin);vm.runInContext(adminSource.slice(aStart,aEnd),admin);
await test('管理端当前代401清除身份并显示登录',async()=>{responder=async()=>response(401);await assert.rejects(admin.request('/api/admin'));assert.ok(admin.changes===1&&admin.locks===1);});
await test('管理端当前代403清除身份并显示登录',async()=>{responder=async()=>response(403);await assert.rejects(admin.request('/api/admin/content',{method:'POST',body:'{}'}));assert.ok(admin.changes===2&&admin.locks===2);});
await test('管理端旧代延迟403不关闭新登录界面',async()=>{let resolve;responder=()=>new Promise(done=>{resolve=done;});const p=admin.request('/api/admin');admin.authEpoch++;const before=admin.changes;resolve(response(403));await assert.rejects(p);assert.ok(admin.changes===before);});
await test('管理端网络故障不冒充账号注销',async()=>{const before=admin.changes;responder=async()=>{throw new TypeError('network');};await assert.rejects(admin.request('/api/admin'));assert.ok(admin.changes===before);});
fs.writeFileSync(path.join(__dirname,'../验证/服务端账号-档案身份代次验证.json'),JSON.stringify({date:'2026-11-05',result:'passed',scope:'Actual request function extracted into isolated VM, delayed synthetic responses',count:tests.length,tests},null,2)+'\n');console.log(JSON.stringify({result:'passed',tests:tests.length}));
})().catch(()=>{console.error('档案身份代次验证失败，不输出账号或凭据。');process.exitCode=1;});
