import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApplication} from '../server/index.mjs';
import {experienceUI} from '../public/experience-ui.js';

async function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'yiwu-experience-test-'));
  const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads')});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
  t.after(async()=>{await new Promise(r=>app.server.close(r));app.db.close();rmSync(dir,{recursive:true,force:true});});
  const base=`http://127.0.0.1:${app.server.address().port}`,cookies={};
  async function req(actor,path,data){const portal=actor==='admin'?'erp':actor==='merchant'?'merchant':'client';const r=await fetch(`${base}/api/${portal}${path}`,{method:data===undefined?'GET':'POST',headers:{Cookie:cookies[actor]||'','Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});const cookie=r.headers.get('set-cookie');if(cookie)cookies[actor]=cookie.split(';')[0];return{status:r.status,data:await r.json()};}
  const ok=async(actor,path,data)=>{const r=await req(actor,path,data);assert.equal(r.status,200,JSON.stringify(r.data));return r.data;};
  for(const[actor,phone]of Object.entries({admin:'13800000001',buyer:'13800000003',merchant:'13800000004',other:'13800000002'}))await ok(actor,'/login',{phone,password:'demo123456'});
  const order=async(quantity=1)=>ok('buyer','/orders',{product_id:6,quantity,address:'虚构收货人 测试路88号 13800000003',request_key:crypto.randomUUID()});
  return{app,s:app.service,req,ok,order,base};
}

test('体验改版：30件商品按名称和分类搜索，分页不混入其他结果',async t=>{
  const f=await fixture(t),merchant=f.s.one('SELECT * FROM users WHERE id=6');
  for(let i=1;i<=24;i++)f.s.saveProduct(merchant,{title:`搜索样本 ${i}`,category_id:4,price:1,shipping:0,stock:3,description:'测试',condition:'九成新'});
  assert.equal(f.s.one('SELECT COUNT(*) n FROM products').n,30);
  const a=await f.ok('guest','/products?search=搜索样本&category=1&limit=20'),b=await f.ok('guest','/products?search=搜索样本&category=1&limit=20&offset=20');
  assert.equal(a.length,20);assert.equal(b.length,4);assert.equal(new Set([...a,...b].map(p=>p.id)).size,24);assert(a.every(p=>p.title.includes('搜索样本')));
  assert.deepEqual(await f.ok('guest','/products?search=搜索样本&category=2'),[]);
});

test('体验改版：独立商品详情可分享读取，下架后不可继续下单',async t=>{
  const f=await fixture(t),p=await f.ok('guest','/products/6');assert.equal(p.title,'手冲咖啡套装');assert.equal(p.seller_name,'青禾生活');
  await f.ok('merchant','/manage/products/6/status',{action:'off'});
  assert.equal((await f.req('guest','/products/6')).status,404);assert.equal((await f.req('buyer','/orders',{product_id:6,quantity:1,address:'测试有效地址',request_key:'off'})).status,400);
});

test('体验改版：20笔订单状态筛选、搜索和分页返回正确，商家仅看本人订单',async t=>{
  const f=await fixture(t);f.s.run('UPDATE products SET stock=50,price=100 WHERE id=6');
  for(let i=0;i<20;i++){const o=await f.order();if(i%2)f.s.run("UPDATE orders SET status='shipped',logistics='测试物流' WHERE id=?",o.id);f.s.run('UPDATE orders SET address=? WHERE id=?',`测试收货人${i} 测试路88号`,o.id);}
  const paid=await f.ok('merchant','/orders?manage=1&status=paid&limit=20');assert.equal(paid.length,10);assert(paid.every(o=>o.seller_id===6&&o.status==='paid'));assert('image' in paid[0]);
  assert.equal((await f.ok('buyer','/orders?status=shipped')).length,10);
  const search=await f.ok('buyer','/orders?search=测试收货人19');assert.equal(search.length,1);assert.equal(search[0].address,'测试收货人19 测试路88号');
  assert.equal((await f.ok('buyer','/orders?limit=12&offset=12')).length,8);
  assert.deepEqual(await f.ok('other','/orders'),[]);assert.equal((await f.ok('buyer','/orders?search=%23ZY1')).length,1);assert.equal((await f.ok('buyer','/orders?search=1'))[0].id,1);
});

test('体验改版：商家待办随发货和售后变化，数字与对应列表一致',async t=>{
  const f=await fixture(t),o=await f.order();let d=await f.ok('merchant','/merchant/dashboard');assert.equal(d.orders.paid,1);
  await f.ok('merchant',`/orders/${o.id}/ship`,{logistics:'虚构快递 QA001'});d=await f.ok('merchant','/merchant/dashboard');assert.equal(d.orders.shipped,1);assert.equal(d.orders.paid||0,0);
  await f.ok('buyer','/refunds',{order_id:o.id,quantity:1,reason:'虚构测试'});d=await f.ok('merchant','/merchant/dashboard');assert.equal(d.orders.after_sale,1);assert.equal((await f.ok('buyer',`/orders/${o.id}`)).refund_status,'requested');
  assert.equal((await f.ok('merchant','/orders?manage=1&status=after_sale')).length,1);
});

test('体验改版：两件退一件由服务端计算180易货额、10元运费及1元服务费',async t=>{
  const f=await fixture(t),o=await f.order(2),quote=await f.ok('buyer',`/orders/${o.id}/refund-quote?quantity=1`);
  assert.deepEqual([quote.goods,quote.shipping,quote.service,quote.max_quantity],[18000,1000,100,2]);
  const r=await f.ok('buyer','/refunds',{order_id:o.id,quantity:1,goods:99999,shipping:99999,service:99999,reason:'按件测试'});
  const stored=f.s.one('SELECT * FROM refunds WHERE id=?',r.id);assert.deepEqual([stored.goods,stored.shipping,stored.service,stored.quantity],[18000,1000,100,1]);
  await f.ok('merchant',`/refunds/${r.id}`,{action:'approve'});
  const remaining=await f.ok('buyer',`/orders/${o.id}/refund-quote?quantity=1`);assert.deepEqual([remaining.goods,remaining.shipping,remaining.service,remaining.max_quantity],[18000,1000,100,1]);
  const r2=await f.ok('buyer','/refunds',{order_id:o.id,quantity:1,reason:'退剩余一件'});await f.ok('merchant',`/refunds/${r2.id}`,{action:'approve'});
  assert.equal(f.s.one('SELECT refunded_goods FROM orders WHERE id=?',o.id).refunded_goods,36000);
  assert.equal((await f.req('buyer','/refunds',{order_id:o.id,quantity:1,reason:'不能多退'})).status,400);
});

test('体验改版：非法件数及协商金额上限不导致多退，历史金额退款仍兼容',async t=>{
  const f=await fixture(t),o=await f.order(2);
  for(const quantity of [0,-1,1.5,3])assert.equal((await f.req('buyer','/refunds',{order_id:o.id,quantity,reason:'无效件数'})).status,400);
  assert.equal((await f.req('buyer','/refunds',{order_id:o.id,quantity:1,amount_mode:'custom',goods:99999,reason:'超额'})).status,400);
  const r=await f.ok('buyer','/refunds',{order_id:o.id,goods:10,shipping:0,service:0,reason:'兼容原金额方式'});assert.equal(f.s.one('SELECT quantity FROM refunds WHERE id=?',r.id).quantity,0);
});

test('体验改版：退款政策快照控制建议金额，后改ERP不重算旧订单',async t=>{
  const f=await fixture(t);await f.ok('admin','/admin/settings',{refund_shipping:false,refund_service:false});const o=await f.order(2);
  await f.ok('admin','/admin/settings',{refund_shipping:true,refund_service:true});const q=await f.ok('buyer',`/orders/${o.id}/refund-quote?quantity=1`);assert.equal(q.shipping,0);assert.equal(q.service,0);
});

test('体验改版：仅保存费用分组的10%参数，订单金额正确且其他配置和旧规则不变',async t=>{
  const f=await fixture(t),old=await f.order();const before=f.s.config();
  await f.ok('admin','/admin/settings',{service_mode:'rate',service_value:0.1,merchant_settlement_days:2,settlement_days:1});
  const after=f.s.config();assert.equal(after.signin_reward,before.signin_reward);assert.equal(after.withdraw_min,before.withdraw_min);assert.equal(after.order_limit,before.order_limit);
  assert.equal(JSON.parse(f.s.one('SELECT rule FROM orders WHERE id=?',old.id).rule).service_value,2);
  const next=await f.order();assert.equal(next.service,1800);assert.equal(next.goods,18000);
});

test('体验改版：成色和其他商品资料一起进入修改审核，通过后才更新',async t=>{
  const f=await fixture(t);await f.ok('admin','/admin/settings',{product_review:true});
  const data={title:'手冲咖啡套装',description:'修改说明',category_id:4,price:180,shipping:10,stock:2,condition:'八成新，有使用痕迹'};
  await f.ok('merchant','/manage/products/6',data);assert.equal((await f.ok('guest','/products/6')).condition,'');
  await f.ok('admin','/admin/products/6/review',{action:'approve'});assert.equal((await f.ok('guest','/products/6')).condition,data.condition);
});

test('体验改版：ERP工作台显示实际今日完成净额和待办，不返回其他岗位无权查看的数据',async t=>{
  const f=await fixture(t),o=await f.order();await f.ok('merchant',`/orders/${o.id}/ship`,{logistics:'虚构物流'});await f.ok('buyer',`/orders/${o.id}/complete`,{});
  const old=await f.order();await f.ok('merchant',`/orders/${old.id}/ship`,{logistics:'往日样本'});await f.ok('buyer',`/orders/${old.id}/complete`,{});f.s.run('UPDATE orders SET completed_at=? WHERE id=?',new Date(Date.now()-86400000).toISOString(),old.id);assert.equal((await f.ok('merchant','/orders?manage=1&status=completed&today=1')).length,1);
  let d=await f.ok('admin','/admin/workbench');assert.deepEqual(d.today,{orders:1,goods:18000,service:200});
  const r=await f.ok('buyer','/refunds',{order_id:o.id,quantity:1,reason:'测试退款'});d=await f.ok('admin','/admin/workbench');assert.equal(d.tasks.refunds,1);
  await f.ok('merchant',`/refunds/${r.id}`,{action:'approve'});d=await f.ok('admin','/admin/workbench');assert.equal(d.tasks.refunds,0);
  f.s.run("UPDATE users SET staff_role='warehouse' WHERE id=4");const login=await fetch(f.base+'/api/erp/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:'13800000002',password:'demo123456'})});const cookie=login.headers.get('set-cookie').split(';')[0];
  const response=await fetch(f.base+'/api/erp/admin/workbench',{headers:{Cookie:cookie}});assert.equal(response.status,200);const warehouse=await response.json();assert.equal(warehouse.tasks.withdrawals,0);assert.equal(warehouse.new_users,null);assert.equal(warehouse.tasks.refunds,0);
  assert.equal((await f.req('buyer','/admin/workbench')).status,403);
});

test('体验改版：收购待办按状态与任务号查找，验收入库后数量更新',async t=>{
  const f=await fixture(t);await f.ok('buyer','/offers',{category_id:4,title:'收购查找测试',description:'品相说明',price:100,quantity:2});
  await f.ok('admin','/admin/batches',{name:'测试批次',budget:1000,price_cap:200,manual:true,source:'new'});
  const tasks=await f.ok('admin','/admin/acquisitions?status=verify&search=收购查找');assert.equal(tasks.length,1);assert.equal(tasks[0].quantity,2);
  const a=tasks[0];await f.ok('admin',`/acquisitions/${a.id}`,{action:'verify'});await f.ok('buyer',`/acquisitions/${a.id}`,{action:'confirm'});
  assert.equal((await f.ok('admin','/admin/acquisition-summary')).awaiting_delivery,1);await f.ok('admin',`/acquisitions/${a.id}`,{action:'accept'});
  assert.equal((await f.ok('admin','/admin/acquisition-summary')).completed,1);assert.equal((await f.ok('admin',`/admin/acquisitions?search=A${a.id}`)).length,1);
});

test('体验改版：待处理余额明细只列本人占款，撤销后归零',async t=>{
  const f=await fixture(t),w=await f.ok('buyer','/withdrawals',{amount:20,channel:'bank',account_name:'虚构收款人',card_number:'6222000000000000000',bank_name:'测试银行',request_key:'holds-test'});
  const p=await f.ok('buyer','/wallet-pending');assert.equal(p.cash_frozen,2000);assert.equal(p.withdrawals[0].id,w.id);assert.equal((await f.ok('other','/wallet-pending')).withdrawals.length,0);
  await f.ok('buyer',`/withdrawals/${w.id}/cancel`,{});assert.equal((await f.ok('buyer','/wallet-pending')).cash_frozen,0);
});

test('体验改版：订单详情按归属返回，跨用户无法查询；详情查询不修改资产',async t=>{
  const f=await fixture(t),o=await f.order(),wallet=f.s.wallets(5);assert.equal((await f.ok('buyer',`/orders/${o.id}`)).seller_name,'青禾生活');assert.equal((await f.ok('merchant',`/orders/${o.id}`)).buyer_id,5);
  assert.equal((await f.req('other',`/orders/${o.id}`)).status,403);assert.equal((await f.req('guest',`/orders/${o.id}`)).status,401);assert.deepEqual(f.s.wallets(5),wallet);
});

test('体验改版：真实内存接口下单后，前端控制器定位到该笔兑换结果并清理本次草稿',async t=>{
  const f=await fixture(t),oldLocation=globalThis.location,oldStorage=globalThis.sessionStorage;
  const removed=[];globalThis.location=new URL('http://localhost/client#checkout/6');globalThis.sessionStorage={removeItem:key=>removed.push(key)};
  t.after(()=>{if(oldLocation===undefined)delete globalThis.location;else globalThis.location=oldLocation;if(oldStorage===undefined)delete globalThis.sessionStorage;else globalThis.sessionStorage=oldStorage;});
  const state={checkoutDraft:{product_id:6},pendingCheckout:6,orderRequestKey:'result-route-test'};let paymentOrder;
  const ui=experienceUI({portal:'client',state,api:(path,data)=>f.ok('buyer',path,data),pay:async result=>{paymentOrder=result;}});
  const result=await ui.submit('order',{product_id:6,quantity:1,address:'虚构收货人 测试路88号 13800000003'},{dataset:{requestKey:'result-route-test'}});
  assert.equal(result.message,'兑换成功，等待销售方发货');assert.equal(globalThis.location.hash,`#order-success/${paymentOrder.id}`);assert.equal(paymentOrder.status,'paid');
  assert.equal(state.checkoutDraft,null);assert.equal(state.pendingCheckout,null);assert.equal(state.orderRequestKey,null);assert.deepEqual(removed,['yiwu-client-checkout']);
  assert.equal((await f.ok('buyer',`/orders/${paymentOrder.id}`)).goods,18000);
});

 test('体验改版：三件分次退款，最后一件包含服务费分摊尾差',async t=>{
  const f=await fixture(t);f.s.run('UPDATE products SET stock=3 WHERE id=6');const o=await f.order(3),fees=[];
  for(let i=0;i<3;i++){const q=await f.ok('buyer',`/orders/${o.id}/refund-quote?quantity=1`);fees.push(q.service);const r=await f.ok('buyer','/refunds',{order_id:o.id,quantity:1,reason:'分次退款尾差验证'});await f.ok('merchant',`/refunds/${r.id}`,{action:'approve'});}
  assert.deepEqual(fees,[67,67,66]);assert.equal(f.s.one('SELECT refunded_service FROM orders WHERE id=?',o.id).refunded_service,200);
});

test('体验改版：公开商品列表和详情仅返回展示字段，不包含未审核的修改稿',async t=>{
  const f=await fixture(t);await f.ok('admin','/admin/settings',{product_review:true});
  await f.ok('merchant','/manage/products/6',{title:'尚未审核的新名称',description:'未发布内容',category_id:4,price:190,shipping:11,stock:2});
  const detail=await f.ok('guest','/products/6'),list=await f.ok('guest','/products?search=咖啡');
  assert.equal(detail.title,'手冲咖啡套装');assert.equal(list[0].title,'手冲咖啡套装');
  for(const p of [detail,...list]){assert.equal('pending_edit' in p,false);assert.equal('review_note' in p,false);}
  assert((await f.ok('merchant','/manage/products')).find(p=>p.id===6).pending_edit);
});
