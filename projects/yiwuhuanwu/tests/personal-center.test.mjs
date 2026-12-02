import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApplication } from '../server/index.mjs';

async function fixture(t,{enabled=true}={}) {
  const dir=mkdtempSync(join(tmpdir(),'yiwu-member-test-'));let match=true,broken=false;
  const provider={appid:'member-app',mchid:'member-mch',capabilities:()=>({bank:true,realname:enabled,wechat_withdrawal:enabled,alipay_withdrawal:enabled}),
    gateway:async()=>{if(broken)throw Object.assign(new Error('模拟网关不可达'),{status:502});return{matched:match,message:match===false?'虚构资料不匹配':''};},
    transfer:async w=>({out_bill_no:`YWW${w.id}`,state:'WAIT_USER_CONFIRM',transfer_amount:w.amount}),
    transferStatus:async w=>({out_bill_no:`YWW${w.id}`,state:'SUCCESS',transfer_amount:w.amount,transfer_bill_no:`WX-TEST-${w.id}`}),
    alipayTransfer:async w=>({out_biz_no:`YWA${w.id}`,status:'DEALING',trans_amount:(w.amount/100).toFixed(2)}),
    alipayTransferStatus:async w=>({out_biz_no:`YWA${w.id}`,status:'SUCCESS',trans_amount:(w.amount/100).toFixed(2),order_id:`ALI-TEST-${w.id}`})};
  const app=createApplication({database:':memory:',demo:true,jobs:false,provider,dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads')});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(async()=>{await new Promise(r=>app.server.close(r));app.db.close();rmSync(dir,{recursive:true,force:true});});
  app.service.run("UPDATE settings SET value='\"gateway\"' WHERE key='realname_mode'");
  const origin=`http://127.0.0.1:${app.server.address().port}`,cookies={};
  async function req(actor,path,data){const portal=actor==='admin'?'erp':actor==='merchant'?'merchant':'client';const r=await fetch(`${origin}/api/${portal}${path}`,{method:data===undefined?'GET':'POST',headers:{Cookie:cookies[actor]||'','Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});const cookie=r.headers.get('set-cookie');if(cookie)cookies[actor]=cookie.split(';')[0];return{status:r.status,data:await r.json()};}
  const ok=async(actor,path,data)=>{const result=await req(actor,path,data);assert.equal(result.status,200,`${path}: ${JSON.stringify(result.data)}`);return result.data;};
  for(const[actor,phone]of Object.entries({admin:'13800000001',buyer:'13800000003',merchant:'13800000004',merchantClient:'13800000004'}))await ok(actor,'/login',{phone,password:'demo123456'});
  return{app,s:app.service,origin,req,ok,match:value=>match=value,broken:value=>broken=value};
}
const identity={name:'虚构实名人',id_number:'000000000000000000'};

test('个人中心：本人资料可保存，昵称不改变手机号、商家权限和资产',async t=>{
  const f=await fixture(t),before=f.s.one('SELECT phone,role,merchant_status,inviter_id FROM users WHERE id=6'),wallet=f.s.wallets(6);
  const result=await f.ok('merchant','/profile',{name:'新的测试昵称',id:5,phone:'13911112222',role:'admin',merchant_status:'disabled'});
  assert.equal(result.id,6);assert.equal(result.name,'新的测试昵称');
  assert.deepEqual(f.s.one('SELECT phone,role,merchant_status,inviter_id FROM users WHERE id=6'),before);assert.deepEqual(f.s.wallets(6),wallet);
  assert.equal(f.s.one('SELECT name FROM users WHERE id=5').name,'陈同学');
  assert.equal((await f.ok('merchant','/bootstrap')).user.name,'新的测试昵称');
});

test('个人中心：头像上传、保存及重读可用，单独改昵称不会清空头像',async t=>{
  const f=await fixture(t),png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN1cAAAAASUVORK5CYII=';
  const uploaded=await f.ok('buyer','/upload',{base64:png});
  await f.ok('buyer','/profile',{name:'测试头像用户',avatar:uploaded.url});
  assert.equal((await f.ok('buyer','/profile')).avatar,uploaded.url);
  assert.equal((await f.ok('buyer','/bootstrap')).user.avatar,uploaded.url);
  const image=await fetch(f.origin+uploaded.url);assert.equal(image.status,200);assert.equal(Buffer.from(await image.arrayBuffer()).toString('base64'),png);
  await f.ok('buyer','/profile',{name:'只修改昵称'});assert.equal((await f.ok('buyer','/profile')).avatar,uploaded.url);
});

test('个人中心：无效昵称或头像不覆盖资料，未登录不能修改或查询实名',async t=>{
  const f=await fixture(t),before=await f.ok('buyer','/profile');
  for(const data of [{name:''},{name:'x'.repeat(31)},{name:'测试',avatar:'https://outside.invalid/avatar.png'}])assert.equal((await f.req('buyer','/profile',data)).status,400);
  assert.deepEqual(await f.ok('buyer','/profile'),before);
  assert.equal((await f.req('guest','/profile',{name:'不应保存'})).status,401);assert.equal((await f.req('guest','/realname')).status,401);
});

test('个人中心：三端会话仍独立，同一账号个人资料同步但退出不串端',async t=>{
  const f=await fixture(t);await f.ok('merchantClient','/profile',{name:'同账号新昵称'});
  assert.equal((await f.ok('merchant','/profile')).name,'同账号新昵称');
  await f.ok('merchantClient','/logout',{});assert.equal((await f.req('merchantClient','/profile')).status,401);
  assert.equal((await f.ok('merchant','/profile')).id,6);assert.equal((await f.req('merchant','/admin/settings')).status,403);
});

test('个人中心：按页面完整字段保存后，原会话可连续访问资料、实名和钱包',async t=>{
  const f=await fixture(t);
  for(const name of ['首次保存','再次保存']){
    await f.ok('merchant','/profile',{name,avatar:''});
    assert.equal((await f.ok('merchant','/bootstrap')).user.id,6);
    assert.equal((await f.ok('merchant','/profile')).name,name);
    assert.equal((await f.ok('merchant','/realname')).status,'unverified');
    assert.equal((await f.ok('merchant','/wallet')).accounts.length,2);
  }
});

test('实名认证：渠道未开通返回503，不保存身份证或假报已认证',async t=>{
  const f=await fixture(t,{enabled:false}),before=f.s.one('SELECT realname_status,realname_secret FROM users WHERE id=6');
  const info=await f.ok('merchant','/realname');assert.equal(info.available,false);assert.equal(info.status,'unverified');assert.equal(info.id_number,'');
  assert.equal((await f.req('merchant','/realname',identity)).status,503);
  assert.deepEqual(f.s.one('SELECT realname_status,realname_secret FROM users WHERE id=6'),before);
});

test('实名认证：商家可提交，真实结果决定状态，资料加密且查询只返回掩码',async t=>{
  const f=await fixture(t);assert.equal((await f.ok('merchant','/realname',identity)).status,'passed');
  const info=await f.ok('merchant','/realname');assert.equal(info.status,'passed');assert.equal(info.name,'虚＊＊');assert.equal(info.id_number,'000***********0000');
  assert.ok(!JSON.stringify(info).includes(identity.id_number));
  const stored=f.s.one('SELECT realname_secret FROM users WHERE id=6').realname_secret;assert.ok(!stored.includes(identity.id_number));assert.deepEqual(JSON.parse(f.s.decrypt(stored)),identity);
  await f.ok('merchant','/profile',{name:'昵称与实名分开'});assert.equal((await f.ok('merchant','/realname')).name,'虚＊＊');assert.equal((await f.ok('merchant','/realname')).status,'passed');
  const profile=await f.ok('merchant','/profile');assert.equal(profile.password,undefined);assert.equal(profile.realname_secret,undefined);
});

test('实名认证：不匹配、处理中及网关失败均不会显示为通过',async t=>{
  const f=await fixture(t);f.match(false);assert.equal((await f.ok('buyer','/realname',identity)).status,'failed');assert.equal((await f.ok('buyer','/realname')).note,'虚构资料不匹配');
  f.match(undefined);assert.equal((await f.ok('buyer','/realname',identity)).status,'pending');
  f.broken(true);assert.equal((await f.req('buyer','/realname',identity)).status,502);assert.equal((await f.ok('buyer','/realname')).status,'failed');
  assert.equal(f.s.wallets(5).find(x=>x.asset==='cash').available,50000);
});

test('个人中心：实名认证通过不影响银行卡分栏保存及撤销提现释放金额',async t=>{
  const f=await fixture(t);await f.ok('merchant','/realname',identity);
  const card=await f.ok('merchant','/payout-profiles',{account_name:'虚构实名人',card_number:'0000000012345678',bank_name:'虚构测试银行'});
  const w=await f.ok('merchant','/withdrawals',{channel:'bank',profile_id:card.id,amount:10,request_key:'member-bank'});
  assert.equal((await f.ok('merchant','/wallet')).accounts.find(a=>a.asset==='cash').frozen,1000);
  await f.ok('merchant',`/withdrawals/${w.id}/cancel`,{});await f.ok('merchant',`/withdrawals/${w.id}/cancel`,{});
  const cash=(await f.ok('merchant','/wallet')).accounts.find(a=>a.asset==='cash');assert.equal(cash.available,50000);assert.equal(cash.frozen,0);
});

test('个人中心：微信与支付宝提现模拟申请审核查询到账，重复查询不重复扣款',async t=>{
  const f=await fixture(t);await f.ok('merchant','/realname',identity);await f.ok('admin','/admin/settings',{withdrawal_fee_value:1});
  f.s.run("INSERT INTO identities(user_id,appid,openid) VALUES(6,'member-app','member-openid')");
  for(const channel of ['wechat','alipay']){
    const w=await f.ok('merchant','/withdrawals',{channel,amount:10,alipay_account:'member-test@example.com',alipay_name:'虚构实名人',request_key:`member-${channel}`});
    assert.equal((await f.ok('admin',`/admin/withdrawals/${w.id}`,{action:'approve'})).status,'awaiting_channel');
    assert.equal((await f.ok('merchant',`/withdrawals/${w.id}/query`,{})).status,'completed');
    await f.ok('merchant',`/withdrawals/${w.id}/query`,{});
  }
  const cash=(await f.ok('merchant','/wallet')).accounts.find(a=>a.asset==='cash');assert.equal(cash.available,47800);assert.equal(cash.frozen,0);
  assert.equal((await f.ok('merchant','/withdrawals')).length,2);assert.equal(f.s.wallets(1).find(a=>a.asset==='cash').available,200);
});

test('个人中心：当前未开通的真实电子通道保持余额及申请表不变',async t=>{
  const f=await fixture(t,{enabled:false}),before=f.s.wallets(6);
  for(const channel of ['wechat','alipay'])assert.equal((await f.req('merchant','/withdrawals',{channel,amount:10,alipay_account:'member-test@example.com',alipay_name:'虚构测试人'})).status,503);
  assert.deepEqual(f.s.wallets(6),before);assert.equal((await f.ok('merchant','/withdrawals')).length,0);
});

test('个人中心：商家收入与钱包到账、退款冲回保持一致',async t=>{
  const f=await fixture(t);await f.ok('admin','/admin/settings',{merchant_settlement_days:0});
  const order=await f.ok('buyer','/orders',{product_id:1,address:'虚构收货人 测试收货地址',request_key:'member-income'});
  await f.ok('merchant',`/orders/${order.id}/ship`,{logistics:'测试物流TEST'});await f.ok('buyer',`/orders/${order.id}/complete`,{});
  const income=await f.ok('merchant','/income');assert.equal(income.summary.settled_credit,20000);assert.equal(income.summary.settled_cash,1000);
  let wallet=await f.ok('merchant','/wallet');assert.equal(wallet.accounts.find(a=>a.asset==='cash').available,51000);
  const refund=await f.ok('buyer','/refunds',{order_id:order.id,goods:50,shipping:5,service:0,reason:'测试收入冲回'});
  await f.ok('merchant',`/refunds/${refund.id}`,{action:'approve'});
  const after=await f.ok('merchant','/income');assert.equal(after.summary.settled_credit,15000);assert.equal(after.summary.settled_cash,500);
  wallet=await f.ok('merchant','/wallet');assert.equal(wallet.accounts.find(a=>a.asset==='cash').available,50500);assert.equal(wallet.accounts.find(a=>a.asset==='credit').available,215000);
});
