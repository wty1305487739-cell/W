/* Phone/nickname policy tests. All identifiers are synthetic and stay in VM memory. */
'use strict';
const assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../site/login/local-auth.js'),'utf8');
const KEY='tiannan.blog.local-auth.accounts.v1';
const phone=n=>'199'+String(n).padStart(8,'0');
const password='isolated fixture password';
class MemoryStorage{
 constructor(){this.map=new Map();this.failWrite=false;}
 getItem(k){return this.map.has(k)?this.map.get(k):null;}
 setItem(k,v){if(this.failWrite)throw Object.assign(new Error(),{name:'QuotaExceededError'});this.map.set(k,String(v));}
 removeItem(k){this.map.delete(k);}
}
function family(){
 const storage=new MemoryStorage();let queue=Promise.resolve();
 const locks={request(_name,_options,task){const p=queue.then(task);queue=p.catch(()=>{});return p;}};
 function make(options={}){
  const crypto=options.afterDerive?{getRandomValues:x=>webcrypto.getRandomValues(x),subtle:{importKey:(...a)=>webcrypto.subtle.importKey(...a),deriveBits:async(...a)=>{const bits=await webcrypto.subtle.deriveBits(...a);await options.afterDerive();return bits;}}}:webcrypto;
  const window={localStorage:storage,sessionStorage:new MemoryStorage(),isSecureContext:true,crypto,TextEncoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),navigator:options.noLocks?{}:{locks},setTimeout,setInterval,clearInterval};
  vm.runInNewContext(source,{window,Uint8Array,Set,Date,JSON,Promise,Error,Number,Array,Object,String,Math});return {auth:window.BlogLocalAuth,window};
 }
 return {storage,make};
}
async function rejected(p,code){await assert.rejects(p,e=>e.code===code);}
const tests=[];async function test(name,fn){await fn();tests.push({name,result:'passed'});}
(async()=>{
 const f=family(),a=f.make(),b=f.make();
 const register=(username,nickname,auth=a.auth)=>auth.register({username,nickname,password});
 await test('注册必须提供手机号',async()=>{await rejected(register('','匿名'),'USERNAME_INVALID');await rejected(register(undefined,'匿名'),'USERNAME_INVALID');});
 await test('新注册拒绝字母账号',async()=>{await rejected(register('letters_only','匿名'),'USERNAME_INVALID');});
 await test('仅接受中国大陆11位范围',async()=>{for(const x of ['12000000000','1234567890','123456789012','+85212345678','008619900000001'])await rejected(register(x,'匿名'),'USERNAME_INVALID');});
 await test('手机号参数类型验证',async()=>{await rejected(register(123,'匿名'),'USERNAME_INVALID');await rejected(register({},'匿名'),'USERNAME_INVALID');});
 let initial;
 await test('去掉国家码空格短横线并作为username保存',async()=>{const p=phone(1),formatted='+86 '+p.slice(0,3)+'-'+p.slice(3,7)+' '+p.slice(7);initial=await a.auth.registerWithRecovery({username:formatted,nickname:' Alpha ',password});assert.ok(initial.account.username===p);assert.ok(initial.account.nickname==='Alpha');const record=JSON.parse(f.storage.getItem(KEY)).accounts[0];assert.ok(record.username===p);assert.ok(!('phone' in record));});
 await test('手机号是唯一登录账号且不返回凭据',async()=>{assert.ok(Object.keys(initial.account).sort().join(',')==='createdAt,id,nickname,username');assert.ok(a.auth.peekAccount('+86 '+phone(1)).username===phone(1));});
 await test('手机号重复包含格式别名时明确拒绝',async()=>{await rejected(register('+86 '+phone(1),'另一个名称'),'USERNAME_TAKEN');});
 await test('昵称完全重名拒绝',async()=>{await rejected(register(phone(2),'Alpha'),'NICKNAME_TAKEN');});
 await test('昵称忽略字母大小写',async()=>{await rejected(register(phone(2),'aLPHA'),'NICKNAME_TAKEN');});
 await test('昵称忽略全半角差异',async()=>{await rejected(register(phone(2),'Ａｌｐｈａ'),'NICKNAME_TAKEN');});
 await test('昵称忽略首尾空格',async()=>{await rejected(register(phone(2),'　 Alpha \t'),'NICKNAME_TAKEN');});
 await test('昵称NFKC兼容字符等价比较',async()=>{await register(phone(3),'圈①');await rejected(register(phone(4),'圈1'),'NICKNAME_TAKEN');});
 await test('新昵称仅trim保存不改旧显示名',async()=>{await register(phone(5),'　仙山Ａ　');const record=JSON.parse(f.storage.getItem(KEY)).accounts.find(x=>x.username===phone(5));assert.ok(record.nickname==='仙山Ａ');await rejected(register(phone(6),'仙山a'),'NICKNAME_TAKEN');assert.ok(JSON.parse(f.storage.getItem(KEY)).accounts.find(x=>x.username===phone(5)).nickname==='仙山Ａ');});
 await test('昵称空白或超长仍拒绝',async()=>{await rejected(register(phone(6),'   '),'NICKNAME_INVALID');await rejected(register(phone(6),'山'.repeat(21)),'NICKNAME_INVALID');});
 let legacyCode;
 await test('构造历史非手机号账号且既有凭据不变',async()=>{const records=JSON.parse(f.storage.getItem(KEY));const legacy={...records.accounts[0],id:webcrypto.randomUUID(),username:'legacy_reader',nickname:'旧名Ａ'};delete legacy.credentialRevision;records.accounts.push(legacy);const historicalDuplicate={...legacy,id:webcrypto.randomUUID(),username:'legacy_writer',nickname:'旧名a'};records.accounts.push(historicalDuplicate);f.storage.setItem(KEY,JSON.stringify(records));assert.ok(a.auth.peekAccount('legacy_reader').nickname==='旧名Ａ');assert.ok(a.auth.peekAccount('legacy_writer').nickname==='旧名a');legacyCode=initial.recoveryCode;});
 await test('历史重复昵称不使整个库报损坏',async()=>{await a.auth.login({username:'LEGACY_READER',password});assert.ok(a.auth.getSession().username==='legacy_reader');await b.auth.login({username:'legacy_writer',password});assert.ok(b.auth.getSession().username==='legacy_writer');});
 await test('新注册也避让历史规范化重名',async()=>{await rejected(register(phone(7),' 旧名ａ '),'NICKNAME_TAKEN');});
 await test('兼容旧非手机号账号原恢复码',async()=>{const result=await a.auth.resetPassword({username:'LEGACY_READER',recoveryCode:legacyCode,newPassword:'legacy changed password'});assert.ok(result.account.username==='legacy_reader');assert.ok(result.recoveryCode!==legacyCode);await a.auth.login({username:'legacy_reader',password:'legacy changed password'});});
 await test('手机账号可使用友好格式登录',async()=>{await a.auth.login({username:'+86 '+phone(1),password});assert.ok(a.auth.getSession().id===initial.account.id);});
 await test('手机账号恢复码找回并撤销旧会话',async()=>{await b.auth.login({username:phone(1),password});const result=await a.auth.resetPassword({username:'+86 '+phone(1),recoveryCode:initial.recoveryCode,newPassword:'phone changed password'});assert.ok(result.recoveryCode!==initial.recoveryCode);assert.ok(a.auth.getSession()===null);assert.ok(b.auth.getSession()===null);await rejected(a.auth.login({username:phone(1),password}),'INVALID_CREDENTIALS');await a.auth.login({username:phone(1),password:'phone changed password'});});
 await test('手机恢复不影响历史其他账号密码',async()=>{await b.auth.login({username:'legacy_writer',password});assert.ok(b.auth.getSession().username==='legacy_writer');});
 await test('并发相同手机号仅有一次成功',async()=>{const results=await Promise.allSettled([register(phone(8),'并发甲',a.auth),register('+86 '+phone(8),'并发乙',b.auth)]);assert.ok(results.filter(x=>x.status==='fulfilled').length===1);assert.ok(results.filter(x=>x.status==='rejected'&&x.reason.code==='USERNAME_TAKEN').length===1);});
 await test('并发等价昵称不同手机号仅有一次成功',async()=>{const results=await Promise.allSettled([register(phone(9),'并发Ｃ',a.auth),register(phone(10),' 并发c ',b.auth)]);assert.ok(results.filter(x=>x.status==='fulfilled').length===1);assert.ok(results.filter(x=>x.status==='rejected'&&x.reason.code==='NICKNAME_TAKEN').length===1);});
 await test('派生运算后再次检查手机号冲突',async()=>{let once=false;const injected=f.make({afterDerive:async()=>{if(once)return;once=true;const data=JSON.parse(f.storage.getItem(KEY));data.accounts.push({...data.accounts[0],id:webcrypto.randomUUID(),username:phone(11),nickname:'外部一'});f.storage.setItem(KEY,JSON.stringify(data));}});await rejected(register(phone(11),'本次一',injected.auth),'USERNAME_TAKEN');assert.ok(JSON.parse(f.storage.getItem(KEY)).accounts.filter(x=>x.username===phone(11)).length===1);});
 await test('派生运算后再次检查昵称冲突',async()=>{let once=false;const injected=f.make({afterDerive:async()=>{if(once)return;once=true;const data=JSON.parse(f.storage.getItem(KEY));data.accounts.push({...data.accounts[0],id:webcrypto.randomUUID(),username:phone(12),nickname:'外部Ａ'});f.storage.setItem(KEY,JSON.stringify(data));}});await rejected(register(phone(13),'外部a',injected.auth),'NICKNAME_TAKEN');assert.ok(!JSON.parse(f.storage.getItem(KEY)).accounts.some(x=>x.username===phone(13)));});
 await test('恢复码与密码原文不写入本机库',async()=>{const raw=f.storage.getItem(KEY);assert.ok(!raw.includes(password));assert.ok(!raw.includes(initial.recoveryCode));assert.ok(!raw.includes('phone changed password'));});
 await test('存储写入失败不接受注册',async()=>{const before=f.storage.getItem(KEY);f.storage.failWrite=true;await rejected(register(phone(14),'写入测试'),'STORAGE_FULL');f.storage.failWrite=false;assert.ok(f.storage.getItem(KEY)===before);});
 await test('无WebLocks的协作锁仍执行手机号昵称约束',async()=>{const g=family(),c=g.make({noLocks:true}),d=g.make({noLocks:true});const result=await Promise.allSettled([c.auth.register({username:phone(15),nickname:'协作Ａ',password}),d.auth.register({username:phone(16),nickname:'协作a',password})]);assert.ok(result.filter(x=>x.status==='fulfilled').length===1);assert.ok(result.filter(x=>x.status==='rejected'&&x.reason.code==='NICKNAME_TAKEN').length===1);});
 const report={date:'2026-11-05',result:'passed',scope:'Native WebCrypto in Node VM, synthetic identifiers, memory-only storage; no production browser access',count:tests.length,tests};fs.writeFileSync(path.join(__dirname,'../验证/手机号注册-服务验证.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({result:'passed',tests:tests.length}));
})().catch(()=>{console.error('手机号注册服务验证失败；请在隔离环境检查断言，不输出测试标识或凭据。');process.exitCode=1;});
