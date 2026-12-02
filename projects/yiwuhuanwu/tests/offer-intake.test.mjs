import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApplication} from '../server/index.mjs';

async function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'yiwu-offer-intake-'));
  const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads')});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(async()=>{await new Promise(r=>app.server.close(r));app.db.close();rmSync(dir,{recursive:true,force:true});});
  const base=`http://127.0.0.1:${app.server.address().port}`,cookies={};
  async function req(actor,path,data){const portal=actor==='admin'||actor==='warehouse'?'erp':actor==='merchant'?'merchant':'client';const r=await fetch(`${base}/api/${portal}${path}`,{method:data===undefined?'GET':'POST',headers:{Cookie:cookies[actor]||'','Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});const cookie=r.headers.get('set-cookie');if(cookie)cookies[actor]=cookie.split(';')[0];return{status:r.status,data:await r.json()};}
  const ok=async(actor,path,data)=>{const r=await req(actor,path,data);assert.equal(r.status,200,JSON.stringify(r.data));return r.data;};
  for(const[actor,phone]of Object.entries({admin:'13800000001',buyer:'13800000003',merchant:'13800000004'}))await ok(actor,'/login',{phone,password:'demo123456'});
  const offer=async(data={})=>ok('buyer','/offers',{title:'54564654654',description:'测试出让说明',category_id:4,price:132,quantity:1,...data});
  const batch=async(data={})=>ok('admin','/admin/batches',{name:'测试收购批次',budget:1000,price_cap:200,manual:true,source:'new',...data});
  return{app,s:app.service,ok,req,offer,batch};
}

test('申请受理：没有批次时ERP立即看到用户申请，工作台和收购页待办一致',async t=>{
  const f=await fixture(t),before=f.s.wallets(5),o=await f.offer();
  const rows=await f.ok('admin','/admin/offers');assert.equal(rows.length,1);assert.equal(rows[0].id,o.id);assert.equal(rows[0].title,'54564654654');assert.equal(rows[0].status,'submitted');assert.equal(rows[0].acquisition_id,null);
  assert.equal((await f.ok('admin','/admin/acquisition-summary')).submitted,1);const d=await f.ok('admin','/admin/workbench');assert.equal(d.tasks.offers,1);assert.equal(d.total,1);assert.equal(d.recent[0].kind,'offer');
  assert.deepEqual(f.s.wallets(5),before);assert.equal(f.s.one('SELECT COUNT(*) n FROM batches').n,0);assert.equal(f.s.one('SELECT COUNT(*) n FROM acquisitions').n,0);
});

test('申请受理：名称及#申请编号查询、状态筛选和分页有效，详情包含交接说明',async t=>{
  const f=await fixture(t);for(let i=0;i<24;i++)await f.offer({title:`出让查询${i}`,handover:'测试交接点'});
  const page=await f.ok('admin','/admin/offers?limit=20'),next=await f.ok('admin','/admin/offers?limit=20&offset=20');assert.equal(page.length,20);assert.equal(next.length,4);
  assert.equal((await f.ok('admin','/admin/offers?search=出让查询23')).length,1);
  assert.equal((await f.ok('admin','/admin/offers?search=%23O1'))[0].id,1);
  assert.equal((await f.ok('admin','/admin/offers/1')).handover,'测试交接点');
  await f.ok('buyer','/offers/1/cancel',{});assert.equal((await f.ok('admin','/admin/offers?status=canceled')).length,1);assert.equal((await f.ok('admin','/admin/offers?status=all&limit=100')).length,24);
});

test('申请受理：加入已有批次只生成一次任务，客户端对应状态同步且不提前发放',async t=>{
  const f=await fixture(t),b=await f.batch(),o=await f.offer(),before=f.s.wallets(5);
  const task=await f.ok('admin',`/admin/offers/${o.id}/assign`,{batch_id:b.id});assert.equal(task.status,'verify');assert.equal(task.price,13200);
  assert.equal((await f.ok('admin',`/admin/offers/${o.id}/assign`,{batch_id:b.id})).id,task.id);
  assert.equal(f.s.one('SELECT allocated FROM batches WHERE id=?',b.id).allocated,13200);assert.equal(f.s.one('SELECT COUNT(*) n FROM acquisitions').n,1);assert.equal((await f.ok('admin','/admin/offers')).length,0);
  const mine=(await f.ok('buyer','/offers'))[0];assert.equal(mine.status,'processing');assert.equal(mine.acquisition_status,'verify');assert.equal(mine.acquisition_id,task.id);assert.deepEqual(f.s.wallets(5),before);
});

test('申请受理：为单条申请新建批次不抢先收购其他较早申请',async t=>{
  const f=await fixture(t),old=await f.offer({title:'较早的25易货额申请',price:25}),target=await f.offer();
  const b=await f.batch({offer_id:target.id,budget:132,price_cap:132});assert.equal(b.count,1);assert.equal(b.allocated,13200);assert(b.acquisition_id);
  assert.equal(f.s.one('SELECT offer_id FROM acquisitions WHERE id=?',b.acquisition_id).offer_id,target.id);assert.equal(f.s.one('SELECT status FROM offers WHERE id=?',old.id).status,'submitted');
});

test('申请受理：取消后不能进入批次，失败的新建批次整体回滚',async t=>{
  const f=await fixture(t),o=await f.offer();await f.ok('buyer',`/offers/${o.id}/cancel`,{});
  assert.equal((await f.req('admin','/admin/batches',{offer_id:o.id,name:'不能生成的批次',budget:132,price_cap:132})).status,400);
  assert.equal(f.s.one('SELECT COUNT(*) n FROM batches').n,0);assert.equal(f.s.one('SELECT COUNT(*) n FROM acquisitions').n,0);
});

test('申请受理：执行状态、分类、单价和剩余额度沿用批次规则',async t=>{
  const f=await fixture(t),batches=[];
  for(const data of [{price_cap:130},{category_id:5},{budget:120},{}])batches.push(await f.batch(data));
  f.s.run("UPDATE batches SET status='paused' WHERE id=?",batches[3].id);const o=await f.offer(),wallet=f.s.wallets(5);
  for(const b of batches)assert.equal((await f.req('admin',`/admin/offers/${o.id}/assign`,{batch_id:b.id})).status,400);
  assert.equal((await f.ok('admin','/admin/batches?status=active')).length,3);assert.equal(f.s.one('SELECT COUNT(*) n FROM acquisitions').n,0);assert.deepEqual(f.s.wallets(5),wallet);
});

test('申请受理：回收再投放预占与取消释放一致，重复加入不重复扣额度',async t=>{
  const f=await fixture(t);f.s.change(1,'credit',100000,0,'test_opening','offer-intake','独立测试准备');const b=await f.batch({source:'recovery'}),o=await f.offer();
  await f.ok('admin',`/admin/offers/${o.id}/assign`,{batch_id:b.id});await f.ok('admin',`/admin/offers/${o.id}/assign`,{batch_id:b.id});
  assert.deepEqual({...f.s.one("SELECT available,frozen FROM wallets WHERE user_id=1 AND asset='credit'")},{available:86800,frozen:13200});
  await f.ok('buyer',`/offers/${o.id}/cancel`,{});assert.deepEqual({...f.s.one("SELECT available,frozen FROM wallets WHERE user_id=1 AND asset='credit'")},{available:100000,frozen:0});assert.equal(f.s.one('SELECT allocated FROM batches WHERE id=?',b.id).allocated,0);
});

test('申请受理：核实、货主确认和验收入库闭环通过，验收前不发放、验收后仅发一次',async t=>{
  const f=await fixture(t),o=await f.offer(),before=f.s.wallets(5).find(w=>w.asset==='credit').available,b=await f.batch({offer_id:o.id,budget:132,price_cap:132}),id=b.acquisition_id;
  await f.ok('admin',`/acquisitions/${id}`,{action:'verify'});await f.ok('buyer',`/acquisitions/${id}`,{action:'confirm'});assert.equal(f.s.wallets(5).find(w=>w.asset==='credit').available,before);
  await f.ok('admin',`/acquisitions/${id}`,{action:'accept'});await f.ok('admin',`/acquisitions/${id}`,{action:'accept'});assert.equal(f.s.wallets(5).find(w=>w.asset==='credit').available,before+13200);
  assert.equal((await f.ok('admin','/admin/offers?status=acquired'))[0].acquisition_status,'completed');
});

test('申请受理：ERP岗位可按权限查看，客户端和商家端无法调用后台入口',async t=>{
  const f=await fixture(t),b=await f.batch({manual:false}),o=await f.offer();
  assert.equal((await f.req('guest','/admin/offers')).status,401);assert.equal((await f.req('buyer','/admin/offers')).status,403);assert.equal((await f.req('merchant','/admin/offers')).status,403);
  f.s.run("UPDATE users SET staff_role='warehouse' WHERE id=4");await f.ok('warehouse','/login',{phone:'13800000002',password:'demo123456'});assert.equal((await f.ok('warehouse','/admin/offers')).length,1);
  assert.equal((await f.req('warehouse',`/admin/offers/${o.id}/assign`,{batch_id:b.id})).status,403);
  assert.equal((await f.ok('admin',`/admin/offers/${o.id}/assign`,{batch_id:b.id})).status,'awaiting_seller');
});
