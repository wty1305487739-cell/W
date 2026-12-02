import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApplication} from '../server/index.mjs';
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),'yiwu-v3-')),app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads')});
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(async()=>{await new Promise(r=>app.server.close(r));app.db.close();rmSync(dir,{recursive:true,force:true});});
 const base=`http://127.0.0.1:${app.server.address().port}`,cookies={};
 async function req(portal,path,data){const r=await fetch(`${base}/api/${portal}${path}`,{method:data===undefined?'GET':'POST',headers:{Cookie:cookies[portal]||'','Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});if(r.headers.get('set-cookie'))cookies[portal]=r.headers.get('set-cookie').split(';')[0];const result=await r.json();assert.equal(r.status,200,JSON.stringify(result));return result;}
 await req('erp','/login',{phone:'13800000001',password:'demo123456'});await req('merchant','/login',{phone:'13800000004',password:'demo123456'});await req('client','/login',{phone:'13800000003',password:'demo123456'});
 const offer=async(i,quantity=1)=>req('client','/offers',{title:`桌面测试${i}`,category_id:4,price:10,quantity,description:'测试资料'});
 const batch=async(o)=>req('erp','/admin/batches',{offer_id:o.id,name:'测试批次'+o.id,budget:1000,price_cap:100,manual:true,source:'new'});
 return {app,s:app.service,base,req,offer,batch};
}
test('电脑收购：分页总数、筛选批次、状态及精确编号与返回列表一致',async t=>{
 const f=await fixture(t);for(let i=0;i<12;i++)await f.batch(await f.offer(i));
 const page=await f.req('erp','/admin/acquisitions?paged=1&limit=10');assert.equal(page.total,12);assert.equal(page.items.length,10);assert.equal(page.items[0].id,12);
 const next=await f.req('erp','/admin/acquisitions?paged=1&limit=10&offset=10');assert.equal(next.total,12);assert.equal(next.items.length,2);
 const filtered=await f.req('erp','/admin/acquisitions?paged=1&batch_id=3&status=verify');assert.equal(filtered.total,1);assert.equal(filtered.items[0].batch_id,3);
 const precise=await f.req('erp','/admin/acquisitions?paged=1&search=%23A4');assert.equal(precise.total,1);assert.equal(precise.items[0].id,4);
 assert(Array.isArray(await f.req('erp','/admin/acquisitions?limit=5')));
});
test('电脑收购：出让申请分页独立统计，取消后待办及列表同步',async t=>{
 const f=await fixture(t);for(let i=0;i<13;i++)await f.offer(i);
 const p=await f.req('erp','/admin/offers?paged=1&limit=10');assert.equal(p.items.length,10);assert.equal(p.total,13);
 await f.req('client','/offers/13/cancel',{});const canceled=await f.req('erp','/admin/offers?status=canceled&paged=1');assert.equal(canceled.total,1);assert.equal(canceled.items[0].id,13);
 const summary=await f.req('erp','/admin/acquisition-summary');assert.equal(summary.submitted,12);assert.equal(summary.tasks_total,0);
});
test('电脑收购：入库按实际发放日期和件数统计，未验收与重复请求不增加',async t=>{
 const f=await fixture(t),b=await f.batch(await f.offer(1,3)),id=b.acquisition_id;
 assert.equal((await f.req('erp','/admin/acquisition-summary')).received_today,0);
 await f.req('erp',`/acquisitions/${id}`,{action:'verify'});await f.req('client',`/acquisitions/${id}`,{action:'confirm'});
 await f.req('erp',`/acquisitions/${id}`,{action:'accept'});await f.req('erp',`/acquisitions/${id}`,{action:'accept'});
 const d=await f.req('erp','/admin/acquisition-summary');assert.equal(d.received_today,3);assert.equal(d.completed,1);assert.equal(d.tasks_total,1);
 assert.equal((await f.req('erp','/admin/acquisition-summary?day=2000-01-01')).received_today,0);
});
test('商家概览：收入与明细一致，最近待发货仅返回本商家两笔',async t=>{
 const f=await fixture(t),buyer=f.s.one('SELECT * FROM users WHERE id=5');f.s.run('UPDATE products SET stock=20 WHERE id=6');
 for(let i=0;i<3;i++)f.s.checkout(buyer,{product_id:6,quantity:1,address:'测试收货信息',request_key:'v3-order-'+i});
 const d=await f.req('merchant','/merchant/dashboard'),income=await f.req('merchant','/income');assert.deepEqual(d.income,income.summary);assert.equal(d.orders.paid,3);assert.equal(d.recent_orders.length,2);assert(d.recent_orders.every(o=>o.seller_id===6&&o.status==='paid'));assert.equal(d.income.pending_credit,54000);
});
test('电脑入口：ERP旧手机预览重定向到桌面登录页，其他端不受影响',async t=>{
 const f=await fixture(t);const r=await fetch(f.base+'/erp/preview',{redirect:'manual'});assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/erp');
 const html=await(await fetch(f.base+'/erp')).text();assert(html.includes('/v3.css'));assert(!html.includes('<iframe'));
 for(const p of ['client','merchant'])assert((await(await fetch(f.base+'/'+p+'/preview')).text()).includes('height:844px'));
});
