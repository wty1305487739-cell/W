import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../server/index.mjs';

async function fixture(t) {
  const app=createApplication({database:':memory:',demo:true,jobs:false});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{await new Promise(resolve=>app.server.close(resolve));app.db.close();});
  const origin=`http://127.0.0.1:${app.server.address().port}`,cookies={};
  async function req(actor,path,data){const portal=actor==='admin'?'erp':actor==='merchant'?'merchant':'client';const r=await fetch(`${origin}/api/${portal}${path}`,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Cookie:cookies[actor]||''},body:data===undefined?undefined:JSON.stringify(data)});if(r.headers.get('set-cookie'))cookies[actor]=r.headers.get('set-cookie').split(';')[0];return{status:r.status,data:await r.json()};}
  async function ok(actor,path,data){const r=await req(actor,path,data);assert.equal(r.status,200,`${path}: ${JSON.stringify(r.data)}`);return r.data;}
  for(const[actor,phone]of Object.entries({admin:'13800000001',buyer:'13800000003',other:'13800000002',merchant:'13800000004'}))await ok(actor,'/login',{phone,password:'demo123456'});
  const offer=()=>ok('buyer','/offers',{title:'测试出让物品',description:'虚构测试物品',category_id:4,quantity:1,price:40});
  const buy=(extra={})=>ok('buyer','/orders',{product_id:1,address:'测试收货人 虚构收货地址',request_key:crypto.randomUUID(),...extra});
  return{app,s:app.service,req,ok,offer,buy};
}
const card={account_name:'虚构测试户',card_number:'0000000012345678',bank_name:'虚构测试银行',branch_name:'测试支行'};
const address={name:'虚构收货人',phone:'13800000003',province:'测试省',city:'测试市',district:'测试区',detail:'测试街道8号101室',is_default:true};

test('分栏银行卡：保存、脱敏列表、本人编辑回填及他人无法读取',async t=>{
  const f=await fixture(t),p=await f.ok('buyer','/payout-profiles',{...card,is_default:true});
  const list=await f.ok('buyer','/payout-profiles');assert.equal(list[0].id,p.id);assert.ok(!JSON.stringify(list).includes(card.card_number));assert.equal(list[0].secret,undefined);
  const detail=await f.ok('buyer',`/payout-profiles/${p.id}`);for(const[k,v]of Object.entries(card))assert.equal(detail[k],v);
  assert.equal((await f.req('other',`/payout-profiles/${p.id}`)).status,404);
  await f.ok('buyer','/payout-profiles',{id:p.id,...card,branch_name:'更新支行',is_default:true});
  assert.equal((await f.ok('buyer',`/payout-profiles/${p.id}`)).branch_name,'更新支行');
  assert.equal(f.s.one('SELECT COUNT(*) n FROM payout_profiles').n,1);
  assert.ok(!f.s.one('SELECT secret FROM payout_profiles').secret.includes(card.card_number));
});

test('分栏银行卡：基本资料缺失不会覆盖原卡或重置默认卡',async t=>{
  const f=await fixture(t),p=await f.ok('buyer','/payout-profiles',{...card,is_default:true});
  const before=f.s.one('SELECT * FROM payout_profiles WHERE id=?',p.id);
  for(const bad of [{account_name:''},{card_number:'abc'},{bank_name:''}])assert.equal((await f.req('buyer','/payout-profiles',{id:p.id,...card,...bad,is_default:true})).status,400);
  assert.deepEqual(f.s.one('SELECT * FROM payout_profiles WHERE id=?',p.id),before);
});

test('分栏银行卡：保存卡与手填卡提现均保存独立快照，资料修改删除不改变旧申请',async t=>{
  const f=await fixture(t),p=await f.ok('buyer','/payout-profiles',card);
  const saved=await f.ok('buyer','/withdrawals',{channel:'bank',profile_id:p.id,amount:10,request_key:'saved-card'});
  const manual=await f.ok('buyer','/withdrawals',{channel:'bank',...card,amount:10,request_key:'manual-card'});
  await f.ok('buyer','/payout-profiles',{id:p.id,...card,account_name:'新测试户'});
  await f.ok('buyer',`/payout-profiles/${p.id}/delete`,{});
  for(const w of [saved,manual]){
    const row=f.s.one('SELECT * FROM withdrawals WHERE id=?',w.id);assert.deepEqual(JSON.parse(f.s.decrypt(row.recipient_encrypted)),card);
    assert.ok(!row.recipient.includes(card.card_number));
    assert.deepEqual(JSON.parse((await f.ok('admin',`/admin/withdrawals/${w.id}/recipient`)).recipient),card);
  }
});

test('旧银行卡：原收款文本保留，可重新分栏保存，原提现快照不变',async t=>{
  const f=await fixture(t),legacy='虚构测试户 0000000012345678 虚构银行';
  const p=await f.ok('buyer','/payout-profiles',{recipient:legacy});
  assert.equal((await f.ok('buyer',`/payout-profiles/${p.id}`)).legacy_recipient,legacy);
  const w=await f.ok('buyer','/withdrawals',{channel:'bank',profile_id:p.id,amount:10});
  await f.ok('buyer','/payout-profiles',{id:p.id,...card});
  assert.equal((await f.ok('buyer',`/payout-profiles/${p.id}`)).account_name,card.account_name);
  assert.equal(f.s.decrypt(f.s.one('SELECT recipient_encrypted FROM withdrawals WHERE id=?',w.id).recipient_encrypted),legacy);
});

test('分栏地址：收货人、电话、省市区、详细地址保存并用于下单快照',async t=>{
  const f=await fixture(t),a=await f.ok('buyer','/addresses',address),list=await f.ok('buyer','/addresses');
  for(const key of ['name','phone','province','city','district','detail'])assert.equal(list[0][key],address[key]);
  const order=await f.buy({address_id:a.id,address:''});
  for(const key of ['name','phone','province','city','district','detail'])assert.ok(order.address.includes(address[key]));
  await f.ok('buyer','/addresses',{...address,id:a.id,detail:'地址簿更新后的门牌号'});
  assert.equal(f.s.one('SELECT address FROM orders WHERE id=?',order.id).address,order.address);
});

test('下单分栏地址：选中默认地址后修改仅影响本单，不会被旧地址覆盖',async t=>{
  const f=await fixture(t),a=await f.ok('buyer','/addresses',address);
  const order=await f.buy({address_id:a.id,shipping_name:'本单收货人',shipping_phone:'13800000003',province:'另一个省',city:'另一个市',district:'另一个区',detail:'本次订单门牌号'});
  assert.ok(order.address.includes('本单收货人'));assert.ok(order.address.includes('本次订单门牌号'));assert.ok(!order.address.includes(address.detail));
  assert.equal((await f.ok('buyer','/addresses'))[0].detail,address.detail);
  const balance=f.s.wallets(5),stock=f.s.one('SELECT stock FROM products WHERE id=1').stock;
  assert.equal((await f.req('buyer','/orders',{product_id:1,shipping_name:'缺电话',shipping_phone:'',detail:'测试详细地址'})).status,400);
  assert.deepEqual(f.s.wallets(5),balance);assert.equal(f.s.one('SELECT stock FROM products WHERE id=1').stock,stock);
});

test('取消出让：待收购可取消，重复请求只记录一次，取消后不再匹配批次',async t=>{
  const f=await fixture(t),o=await f.offer(),before=f.s.wallets(5),ledger=f.s.one('SELECT COUNT(*) n FROM ledger').n;
  const replies=await Promise.all([f.req('buyer',`/offers/${o.id}/cancel`,{}),f.req('buyer',`/offers/${o.id}/cancel`,{})]);assert.ok(replies.every(r=>r.status===200));
  const row=(await f.ok('buyer','/offers'))[0];assert.equal(row.status,'canceled');assert.ok(row.canceled_at);
  assert.equal((await f.ok('admin','/admin/batches',{budget:100,price_cap:100,manual:false})).count,0);
  assert.deepEqual(f.s.wallets(5),before);assert.equal(f.s.one('SELECT COUNT(*) n FROM ledger').n,ledger);
  assert.equal(f.s.one("SELECT COUNT(*) n FROM audit WHERE action='offer_cancel'").n,1);
});

test('取消出让：待核实、待货主确认和待交接均可取消并释放批次额度',async t=>{
  const f=await fixture(t);
  for(const status of ['verify','awaiting_seller','awaiting_delivery']){
    const o=await f.offer(),batch=await f.ok('admin','/admin/batches',{budget:100,price_cap:100,manual:status==='verify'});
    const task=f.s.one('SELECT * FROM acquisitions WHERE offer_id=?',o.id);
    if(status==='awaiting_delivery')await f.ok('buyer',`/acquisitions/${task.id}`,{action:'confirm'});
    assert.equal(f.s.one('SELECT status FROM acquisitions WHERE id=?',task.id).status,status);
    await f.ok('buyer',`/offers/${o.id}/cancel`,{});
    assert.equal(f.s.one('SELECT status FROM acquisitions WHERE id=?',task.id).status,'canceled');
    assert.equal(f.s.one('SELECT allocated FROM batches WHERE id=?',batch.id).allocated,0);
    assert.equal((await f.req('admin',`/acquisitions/${task.id}`,{action:'accept'})).status,400);
  }
  assert.equal(f.s.one("SELECT COUNT(*) n FROM ledger WHERE kind='acquisition_issue'").n,0);
});

test('取消出让：回收批次改价后按当前报价释放，重复取消不重复解冻',async t=>{
  const f=await fixture(t);f.s.change(1,'credit',10000,0,'test_opening','cancel-recovery');
  const o=await f.offer(),batch=await f.ok('admin','/admin/batches',{budget:100,price_cap:100,source:'recovery',manual:true});
  const a=f.s.one('SELECT id FROM acquisitions WHERE offer_id=?',o.id);
  await f.ok('admin',`/acquisitions/${a.id}`,{action:'quote',price:65});
  assert.equal(f.s.wallets(1).find(x=>x.asset==='credit').frozen,6500);
  await f.ok('buyer',`/offers/${o.id}/cancel`,{});await f.ok('buyer',`/offers/${o.id}/cancel`,{});
  const wallet=f.s.wallets(1).find(x=>x.asset==='credit');assert.equal(wallet.available,10000);assert.equal(wallet.frozen,0);
  assert.equal(f.s.one('SELECT allocated FROM batches WHERE id=?',batch.id).allocated,0);
  assert.equal(f.s.one("SELECT COUNT(*) n FROM ledger WHERE kind='offer_cancel_release'").n,1);
});

test('取消出让：他人不能取消，收购完成后不能撤销已发放资产',async t=>{
  const f=await fixture(t),o=await f.offer();
  assert.equal((await f.req('other',`/offers/${o.id}/cancel`,{})).status,404);
  await f.ok('admin','/admin/batches',{budget:100,price_cap:100,manual:false});
  const a=f.s.one('SELECT id FROM acquisitions WHERE offer_id=?',o.id);await f.ok('buyer',`/acquisitions/${a.id}`,{action:'confirm'});await f.ok('admin',`/acquisitions/${a.id}`,{action:'accept'});
  const before=f.s.wallets(5);assert.equal((await f.req('buyer',`/offers/${o.id}/cancel`,{})).status,400);assert.deepEqual(f.s.wallets(5),before);assert.equal(f.s.one('SELECT status FROM offers WHERE id=?',o.id).status,'acquired');
});

test('取消与收购并发：只完成其中一个结果，取消不重复发放或保留占额',async t=>{
  const f=await fixture(t),o=await f.offer();await f.ok('admin','/admin/batches',{budget:100,price_cap:100,manual:false});
  const a=f.s.one('SELECT id FROM acquisitions WHERE offer_id=?',o.id);await f.ok('buyer',`/acquisitions/${a.id}`,{action:'confirm'});
  const replies=await Promise.all([f.req('buyer',`/offers/${o.id}/cancel`,{}),f.req('admin',`/acquisitions/${a.id}`,{action:'accept'})]);
  assert.deepEqual(replies.map(r=>r.status).sort(),[200,400]);const task=f.s.one('SELECT * FROM acquisitions WHERE id=?',a.id),batch=f.s.one('SELECT * FROM batches WHERE id=?',task.batch_id);
  assert.equal(batch.allocated,task.status==='completed'?4000:0);assert.equal(batch.spent,task.status==='completed'?4000:0);
  assert.equal(f.s.one("SELECT COUNT(*) n FROM ledger WHERE kind='acquisition_issue'").n,task.status==='completed'?1:0);
});

test('商品待审核：可取消申请，关闭审核开关不会重新上架，允许重新发布',async t=>{
  const f=await fixture(t);await f.ok('admin','/admin/settings',{product_review:true});
  const data={title:'待审核测试商品',category_id:4,price:50,shipping:0,stock:3},p=await f.ok('merchant','/manage/products',data);
  await f.ok('merchant',`/manage/products/${p.id}/status`,{action:'withdraw'});await f.ok('merchant',`/manage/products/${p.id}/status`,{action:'withdraw'});
  assert.equal(f.s.one('SELECT status FROM products WHERE id=?',p.id).status,'canceled');
  assert.equal((await f.req('admin',`/admin/products/${p.id}/review`,{action:'approve'})).status,400);
  await f.ok('admin','/admin/settings',{product_review:false});assert.equal(f.s.one('SELECT status FROM products WHERE id=?',p.id).status,'canceled');
  assert.equal((await f.ok('merchant',`/manage/products/${p.id}`,data)).status,'on');
});

test('商品修改待审：撤回修改保留原售价和实际扣减后的库存',async t=>{
  const f=await fixture(t);await f.ok('admin','/admin/settings',{product_review:true});
  await f.ok('merchant','/manage/products/1',{title:'待审新标题',category_id:4,price:300,shipping:10,stock:4});
  const o=await f.buy();await f.ok('merchant','/manage/products/1/status',{action:'withdraw'});await f.ok('merchant','/manage/products/1/status',{action:'withdraw'});
  const p=f.s.one('SELECT * FROM products WHERE id=1');assert.equal(p.price,20000);assert.equal(p.stock,3);assert.equal(p.status,'on');assert.equal(p.pending_edit,null);assert.notEqual(p.title,'待审新标题');
  await f.ok('merchant',`/orders/${o.id}/ship`,{logistics:'测试物流单号'});assert.equal((await f.ok('buyer',`/orders/${o.id}/complete`,{})).status,'completed');
});

test('商品下架：无需重填商品字段，不影响已有订单，非本商家无法下架',async t=>{
  const f=await fixture(t),o=await f.buy();await f.ok('merchant','/manage/products/1/status',{action:'off'});
  assert.equal((await f.req('buyer','/orders',{product_id:1,address:'测试地址及收货人',request_key:'off-order'})).status,400);
  assert.equal((await f.req('merchant','/manage/products/2/status',{action:'off'})).status,403);
  await f.ok('merchant',`/orders/${o.id}/ship`,{logistics:'测试物流单号'});assert.equal((await f.ok('buyer',`/orders/${o.id}/complete`,{})).status,'completed');
  assert.equal(f.s.one('SELECT status FROM products WHERE id=1').status,'off');
});
