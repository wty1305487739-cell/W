import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApplication} from '../server/index.mjs';
import {upgrade} from '../server/upgrade.mjs';
import {productPublishUI} from '../public/product-publish.js';

async function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'yiwu-direct-'));
  const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads')});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
  t.after(async()=>{await new Promise(r=>app.server.close(r));app.db.close();rmSync(dir,{recursive:true,force:true});});
  const origin=`http://127.0.0.1:${app.server.address().port}`,cookies={};
  async function req(actor,path,data){const portal=actor==='admin'||actor==='support'?'erp':actor==='merchant'?'merchant':'client';const r=await fetch(`${origin}/api/${portal}${path}`,{method:data===undefined?'GET':'POST',headers:{Cookie:cookies[actor]||'','Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});if(r.headers.get('set-cookie'))cookies[actor]=r.headers.get('set-cookie').split(';')[0];return{status:r.status,data:await r.json()};}
  async function ok(...args){const r=await req(...args);assert.equal(r.status,200,JSON.stringify(r));return r.data;}
  for(const[actor,phone]of Object.entries({admin:'13800000001',seller:'13800000002',buyer:'13800000003',merchant:'13800000004',merchantClient:'13800000004'}))await ok(actor,'/login',{phone,password:'demo123456'});
  return{app,s:app.service,ok,req};
}
const identity={name:'虚构测试人',id_number:'000000000000000000'};
const product={title:'直售测试咖啡杯',category_id:4,description:'仅供自动测试的虚构物品',condition:'九成新',price:12.5,shipping:3,stock:3,status:'on'};

test('实名人工审核：无外部Key也可提交，ERP待审可见，审核后本人状态和通知同步',async t=>{
  const f=await fixture(t);const before=f.s.wallets(4);
  assert.equal((await f.ok('seller','/realname')).mode,'manual');assert.equal((await f.ok('seller','/realname')).available,true);
  const r=await f.ok('seller','/realname',identity);assert.equal(r.status,'pending');
  const list=await f.ok('admin','/admin/realnames');assert.equal(list.total,1);assert.equal(list.counts.pending,1);assert.equal(list.items[0].id,r.id);assert.ok(!JSON.stringify(list).includes(identity.id_number));
  const detail=await f.ok('admin',`/admin/realnames/${r.id}`);assert.deepEqual(detail.identity,identity);assert.equal(detail.secret,undefined);
  await f.ok('admin',`/admin/realnames/${r.id}`,{action:'approve'});
  const info=await f.ok('seller','/realname');assert.equal(info.status,'passed');assert.equal(info.source,'manual');assert.equal(info.history.length,1);assert.ok(info.reviewed_at);assert.ok(!JSON.stringify(info).includes(identity.id_number));
  assert.equal((await f.ok('seller','/bootstrap')).user.realname_status,'passed');assert.equal(f.s.one("SELECT COUNT(*) n FROM messages WHERE user_id=4 AND ref LIKE 'realname-%'").n,1);assert.deepEqual(f.s.wallets(4),before);
});
test('实名人工审核：同资料重复提交不重复建单，驳回原因可见，重提保留历史',async t=>{
  const f=await fixture(t),r=await f.ok('seller','/realname',identity);
  assert.equal((await f.ok('seller','/realname',identity)).id,r.id);assert.equal((await f.req('seller','/realname',{...identity,name:'另一个虚构人'})).status,400);
  assert.equal((await f.req('admin',`/admin/realnames/${r.id}`,{action:'reject'})).status,400);
  await f.ok('admin',`/admin/realnames/${r.id}`,{action:'reject',note:'测试：姓名需核对'});
  assert.equal((await f.ok('seller','/realname')).note,'测试：姓名需核对');
  const next=await f.ok('seller','/realname',identity);assert.notEqual(next.id,r.id);assert.equal((await f.ok('seller','/realname')).history.length,2);
  await f.ok('admin',`/admin/realnames/${next.id}`,{action:'approve'});await f.ok('admin',`/admin/realnames/${next.id}`,{action:'approve'});
  assert.equal(f.s.one("SELECT COUNT(*) n FROM messages WHERE user_id=4 AND ref LIKE 'realname-%'").n,2);
});
test('实名人工审核：普通用户与未授权员工不能读取完整资料或审核，非法动作无效',async t=>{
  const f=await fixture(t),r=await f.ok('seller','/realname',identity);
  f.s.run("UPDATE users SET staff_role='support' WHERE id=5");await f.ok('support','/login',{phone:'13800000003',password:'demo123456'});
  assert.equal((await f.req('buyer',`/admin/realnames/${r.id}`)).status,403);assert.equal((await f.req('support',`/admin/realnames/${r.id}`)).status,403);
  assert.equal((await f.req('support',`/admin/realnames/${r.id}`,{action:'approve'})).status,403);assert.equal((await f.req('admin',`/admin/realnames/${r.id}`,{action:'other'})).status,400);
  assert.equal((await f.ok('buyer','/realname')).history.length,0);assert.equal((await f.ok('seller','/realname')).status,'pending');
});
test('实名人工审核：筛选分页与接口模式保留，旧资料迁移两次不重复',async t=>{
  const f=await fixture(t);await f.ok('seller','/realname',identity);await f.ok('buyer','/realname',identity);
  assert.equal((await f.ok('admin','/admin/realnames?limit=1')).items.length,1);assert.equal((await f.ok('admin','/admin/realnames?search=13800000002')).items[0].user_id,4);
  assert.equal((await f.ok('admin','/admin/realnames?search=4')).total,1);assert.equal((await f.ok('admin','/admin/realnames?offset=50')).items.length,0);
  f.s.run("UPDATE users SET realname_secret=?,realname_status='passed',realname_request_id=NULL WHERE id=6",f.s.encrypt(JSON.stringify(identity)));
  upgrade(f.app.db);upgrade(f.app.db);assert.equal(f.s.one('SELECT COUNT(*) n FROM realname_applications WHERE user_id=6').n,1);assert.equal(f.s.one('SELECT source FROM realname_applications WHERE user_id=6').source,'gateway');
  await f.ok('admin','/admin/settings',{realname_mode:'gateway'});assert.equal((await f.ok('merchant','/realname')).available,false);assert.equal((await f.req('merchant','/realname',identity)).status,503);
});
test('直接出让：普通用户上架进商城，与平台收购完全分开且不获得商家权限',async t=>{
  const f=await fixture(t),before=f.s.one('SELECT COUNT(*) n FROM offers').n;
  const p=await f.ok('seller','/selling/products',product);assert.equal(p.status,'on');assert.equal((await f.ok('buyer',`/products/${p.id}`)).kind,'personal');
  assert.ok((await f.ok('buyer','/products')).some(x=>x.id===p.id));assert.equal((await f.ok('seller','/selling/products'))[0].id,p.id);assert.equal((await f.ok('buyer','/selling/products')).length,0);
  assert.equal(f.s.one('SELECT COUNT(*) n FROM offers').n,before);assert.equal(f.s.one('SELECT merchant_status FROM users WHERE id=4').merchant_status,'none');
  assert.equal((await f.req('seller','/manage/products')).status,403);assert.equal((await f.req('seller','/admin/settings')).status,403);
});
test('直接出让：审核开关、取消申请、编辑、下架及重新上架保留历史',async t=>{
  const f=await fixture(t);await f.ok('admin','/admin/settings',{product_review:true});const p=await f.ok('seller','/selling/products',product);assert.equal(p.status,'pending');assert.equal((await f.req('buyer',`/products/${p.id}`)).status,404);
  await f.ok('seller',`/selling/products/${p.id}/status`,{action:'withdraw'});assert.equal(f.s.one('SELECT status FROM products WHERE id=?',p.id).status,'canceled');
  await f.ok('seller',`/selling/products/${p.id}`,product);await f.ok('admin',`/admin/products/${p.id}/review`,{action:'approve'});assert.equal((await f.ok('buyer',`/products/${p.id}`)).status,'on');
  await f.ok('seller',`/selling/products/${p.id}`,{...product,price:15});assert.ok(f.s.one('SELECT pending_edit FROM products WHERE id=?',p.id).pending_edit);
  await f.ok('admin','/admin/settings',{product_review:false});assert.equal((await f.ok('buyer',`/products/${p.id}`)).price,1500);
  await f.ok('seller',`/selling/products/${p.id}/status`,{action:'off'});assert.equal((await f.req('buyer',`/products/${p.id}`)).status,404);
});
test('直接出让：买家下单卖家发货收货结算，货款和运费准确入账且可查收入',async t=>{
  const f=await fixture(t),p=await f.ok('seller','/selling/products',product),before=f.s.wallets(4);
  const o=await f.ok('buyer','/orders',{product_id:p.id,quantity:2,address:'虚构测试人 00000000000 测试地址',request_key:'personal-order'});
  assert.equal(o.seller_id,4);assert.equal(o.goods,2500);assert.equal(o.shipping,600);assert.equal((await f.ok('seller','/selling/orders'))[0].id,o.id);
  assert.equal((await f.ok('seller','/selling/income')).summary.pending_credit,2500);
  await f.ok('seller',`/orders/${o.id}/ship`,{logistics:'测试物流 TEST123'});await f.ok('buyer',`/orders/${o.id}/complete`,{});await f.ok('buyer',`/orders/${o.id}/complete`,{});
  const income=await f.ok('seller','/selling/income');assert.equal(income.summary.settled_credit,2500);assert.equal(income.summary.settled_cash,600);
  const after=f.s.wallets(4);assert.equal(after.find(x=>x.asset==='credit').available-before.find(x=>x.asset==='credit').available,2500);assert.equal(after.find(x=>x.asset==='cash').available-before.find(x=>x.asset==='cash').available,600);
});
test('直接出让：退款和退货由发布者处理，库存、收入和双方流水同步',async t=>{
  const f=await fixture(t),p=await f.ok('seller','/selling/products',product);
  const o=await f.ok('buyer','/orders',{product_id:p.id,address:'虚构测试人 测试收货地址',request_key:'personal-refund'});
  await f.ok('seller',`/orders/${o.id}/ship`,{logistics:'测试物流'});await f.ok('buyer',`/orders/${o.id}/complete`,{});
  const r=await f.ok('buyer','/refunds',{order_id:o.id,goods:12.5,shipping:3,service:2,type:'return',reason:'测试退货',quantity:1});
  assert.equal((await f.ok('seller','/selling/refunds'))[0].id,r.id);
  await f.ok('seller',`/refunds/${r.id}`,{action:'approve',return_address:'虚构退货地址'});await f.ok('buyer',`/refunds/${r.id}/return`,{logistics:'TEST-RETURN'});
  await f.ok('seller',`/refunds/${r.id}`,{action:'approve',restock:true,restock_quantity:1});
  assert.equal((await f.ok('seller','/selling/income')).summary.settled_credit,0);assert.equal(f.s.one('SELECT stock FROM products WHERE id=?',p.id).stock,3);assert.equal((await f.ok('seller',`/refunds?order=${o.id}`))[0].status,'completed');
});
test('直接出让：不能改他人物品、购买本人商品、从客户端处理商家订单',async t=>{
  const f=await fixture(t),p=await f.ok('seller','/selling/products',product);
  assert.equal((await f.req('buyer',`/selling/products/${p.id}`,product)).status,403);assert.equal((await f.req('buyer',`/selling/products/${p.id}/status`,{action:'off'})).status,403);
  assert.equal((await f.req('seller','/orders',{product_id:p.id,address:'本人不能购买自己的商品'})).status,400);
  assert.equal((await f.req('merchantClient','/selling/products/1',product)).status,403);
  const o=await f.ok('buyer','/orders',{product_id:1,address:'测试商家订单地址'});
  assert.equal((await f.req('merchantClient',`/orders/${o.id}/ship`,{logistics:'不应该成功'})).status,403);
  const r=await f.ok('buyer','/refunds',{order_id:o.id,goods:10,reason:'测试商家端隔离'});assert.equal((await f.req('merchantClient',`/refunds/${r.id}`,{action:'approve'})).status,403);
});
test('直接出让独立页：页面提交实际接口，成功清理草稿并返回个人商品列表，失败保留输入',async t=>{
  const f=await fixture(t),state={offsets:{'direct-products':40},filters:{}},form={hasAttribute:n=>n==='data-product-page'},drafts={cleared:0,clear(){this.cleared++;}};
  const ui=productPublishUI({portal:'client',state,form,drafts,api:async(path,data)=>{const r=await f.req('seller',path,data);if(r.status!==200)throw new Error(r.data.error);return r.data;}});
  const result=await ui.submit('product',product,form);assert.equal(result.navigate,'direct-products');assert.equal(state.offsets['direct-products'],0);assert.equal(drafts.cleared,1);assert.equal(f.s.one('SELECT kind FROM products WHERE id=?',result.product.id).kind,'personal');
  await assert.rejects(ui.submit('product',{...product,stock:-1},form),/商品价格或库存不正确/);assert.equal(drafts.cleared,1);
});
