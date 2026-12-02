/* Facade contract tests only: isolated mock server and synthetic identities; no browser data. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../site/login/server-auth.js'),'utf8');
const username='199'+String(1).padStart(8,'0'),password='isolated frontend fixture',recoveryCode=Array(8).fill('ABCD').join('-');
const identity={id:42,username,nickname:'测试道友',createdAt:'2026-11-05T00:00:00'};
function make(){
 const calls=[],writes=[],events=[];let respond=async()=>({account:identity});
 const window={fetch:async(url,options)=>{calls.push({url,options});return respond(url,options);},setTimeout,clearTimeout,localStorage:{setItem:(k,v)=>writes.push({key:k,value:v}),getItem:()=>{throw Error('credential storage must not be read');}},dispatchEvent:e=>events.push(e.type),BlogLocalAuth:{login(){throw Error('local fallback forbidden');}}};
 const context={window,AbortController,Event,Date,Math,Number,Object,JSON,Array,String,Error};vm.runInNewContext(source,context);
 return {auth:window.BlogServerAuth,calls,writes,events,set(fn){respond=fn;}};
}
const response=(value,status=200)=>({ok:status>=200&&status<300,status,json:async()=>value});
const tests=[];let currentTest='初始化';async function test(name,fn){currentTest=name;await fn();tests.push({name,result:'passed'});}async function rejects(p,code,status){await assert.rejects(p,e=>e.code===code&&(status===undefined||e.status===status));}
(async()=>{
 const x=make();
 await test('真实后端生成的base32恢复码可通过表单共用校验',async()=>{
  const codes=JSON.parse(fs.readFileSync(0,'utf8'));
  assert.ok(codes.length===32&&codes.every(code=>x.auth.isRecoveryCodeValid(code)&&x.auth.isRecoveryCodeValid(code.toLowerCase().replaceAll('-',' '))));
  assert.ok(!x.auth.isRecoveryCodeValid(Array(10).fill('ABCD').join('-')));
  assert.ok(!x.auth.isRecoveryCodeValid('invalid'));
  const ui=fs.readFileSync(path.join(__dirname,'../site/login/account-ui.js'),'utf8');assert.ok(ui.includes('auth?.isRecoveryCodeValid(code.value)'));
 });
 await test('注册只向同源博客认证接口发送字段',async()=>{x.set(async()=>response({account:identity,recoveryCode}));const result=await x.auth.registerWithRecovery({username,nickname:'测试道友',password,role:'owner'});assert.ok(result.account.id===identity.id);const call=x.calls.at(-1);assert.ok(call.url==='/api/auth/register');assert.ok(call.options.method==='POST');assert.ok(Object.keys(JSON.parse(call.options.body)).sort().join(',')==='nickname,password,username');assert.ok(call.options.credentials==='same-origin'&&call.options.mode==='same-origin');assert.ok(x.events.length===0);});
 await test('登录使用服务端cookie而不保存身份凭据',async()=>{x.set(async()=>response({account:identity,profile:{id:42,isOwner:false}}));await x.auth.login({username,password});assert.ok(x.calls.at(-1).url==='/api/auth/login');assert.ok(x.events.at(-1)==='blog:auth-change');assert.ok(x.writes.every(v=>v.key==='fanren.blog.auth-change.v1'&&!v.value.includes(username)&&!v.value.includes(password)));});
 await test('注册兼容方法只返回公开账号',async()=>{x.set(async()=>response({account:identity,recoveryCode}));const a=await x.auth.register({username,nickname:'测试道友',password});assert.ok(a.id===identity.id&&!('recoveryCode' in a));});
 await test('读取会话总是询问服务端且不生成访客',async()=>{x.set(async()=>response({account:null}));assert.ok(await x.auth.getSession()===null);const call=x.calls.at(-1);assert.ok(call.url==='/api/auth/session'&&call.options.method==='GET'&&!('body' in call.options));});
 await test('新前端上下文也读取同一服务端身份',async()=>{const fresh=make();fresh.set(async()=>response({account:identity}));const current=await fresh.auth.getSession();assert.ok(current.id===identity.id);});
 await test('peek仅检查当前已登录身份且不枚举账号',async()=>{x.set(async()=>response({account:identity}));assert.ok((await x.auth.peekAccount('+86 '+username)).username===username);assert.ok(await x.auth.peekAccount('not_current')===null);assert.ok(x.calls.at(-1).url==='/api/auth/session');});
 await test('生成恢复码验证服务端当前密码',async()=>{x.set(async()=>response({account:identity,recoveryCode}));await x.auth.createRecoveryCode({username,password});assert.ok(x.calls.at(-1).url==='/api/auth/recovery-code');assert.ok(Object.keys(JSON.parse(x.calls.at(-1).options.body)).sort().join(',')==='password,username');});
 await test('密码重设仅发给服务端且发出身份变更通知',async()=>{x.set(async()=>response({account:identity,recoveryCode}));const n=x.events.length;await x.auth.resetPassword({username,recoveryCode,newPassword:password});assert.ok(x.calls.at(-1).url==='/api/auth/reset-password');assert.ok(x.events.length===n+1);});
 await test('退出必须等服务端确认后才通知身份变化',async()=>{let resolve;const n=x.events.length;x.set(()=>new Promise(done=>{resolve=done;}));const pending=x.auth.logout();await Promise.resolve();assert.ok(x.events.length===n);resolve(response({ok:true}));assert.ok(await pending===true);assert.ok(x.events.length===n+1);assert.ok(x.calls.at(-1).url==='/api/auth/logout');});
 for(const code of ['NICKNAME_TAKEN','USERNAME_TAKEN','NICKNAME_INVALID','USERNAME_INVALID','PASSWORD_INVALID','INVALID_CREDENTIALS','INVALID_RECOVERY','RATE_LIMITED'])await test('原样保留字段错误代码 '+code,async()=>{x.set(async()=>response({code,message:'验证未通过'},code==='RATE_LIMITED'?429:409));await rejects(x.auth.registerWithRecovery({username,nickname:'测试道友',password}),code);});
 await test('服务端错误不回退浏览器本机账号',async()=>{x.set(async()=>response({message:'暂时不可用'},503));await rejects(x.auth.login({username,password}),'REQUEST_FAILED',503);});
 await test('网络失败不回退本机数据',async()=>{x.set(async()=>{throw new TypeError('network');});await rejects(x.auth.login({username,password}),'NETWORK_ERROR');});
 await test('超时DOMException转为清晰服务错误',async()=>{x.set(async()=>{throw new DOMException('aborted','AbortError');});await rejects(x.auth.login({username,password}),'SERVICE_TIMEOUT');});
 await test('返回非JSON内容不宣称登录成功',async()=>{x.set(async()=>({ok:true,status:200,json:async()=>{throw Error('not json');}}));await rejects(x.auth.login({username,password}),'SERVICE_UNAVAILABLE');});
 await test('无有效服务端账号不宣称登录成功',async()=>{x.set(async()=>response({account:{id:'wrong'}}));await rejects(x.auth.login({username,password}),'RESPONSE_INVALID');});
 await test('恢复码缺失不宣称保存完成',async()=>{x.set(async()=>response({account:identity}));await rejects(x.auth.registerWithRecovery({username,nickname:'测试道友',password}),'RESPONSE_INVALID');});
 await test('客户端仅写无身份数据的跨标签通知',async()=>{assert.ok(x.writes.length>0&&x.writes.every(v=>v.key==='fanren.blog.auth-change.v1'&&!v.value.includes(username)&&!v.value.includes(password)&&!v.value.includes(recoveryCode)));});
 fs.writeFileSync(path.join(__dirname,'../验证/服务端账号-前端合约验证.json'),JSON.stringify({date:'2026-11-05',result:'passed',scope:'VM + isolated mock responses, synthetic identifiers, no production browser accounts',count:tests.length,tests},null,2)+'\n');console.log(JSON.stringify({result:'passed',tests:tests.length}));
})().catch(()=>{console.error('服务端账号前端合约验证失败：'+currentTest+'。不输出测试标识或凭据。');process.exitCode=1;});
