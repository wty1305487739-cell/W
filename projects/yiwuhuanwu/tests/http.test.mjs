import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../server/index.mjs';
test('HTTP 三端独立入口与登录，普通用户无ERP权限，订单真实写入',async t=>{
 const app=createApplication({database:':memory:',demo:true});await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{await new Promise(resolve=>app.server.close(resolve));app.db.close();});
 const origin=`http://127.0.0.1:${app.server.address().port}`;let cookie='',portal='client';
 const call=async(path,data)=>{const r=await fetch(origin+path.replace('/api/',`/api/${portal}/`),{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:data===undefined?undefined:JSON.stringify(data)});return{status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')};};
 assert.equal((await fetch(origin+'/client')).status,200);assert.equal((await fetch(origin+'/merchant')).status,200);assert.equal((await fetch(origin+'/erp')).status,200);
 assert.equal((await call('/api/admin/settings')).status,401);
 const login=await call('/api/login',{phone:'13800000003',password:'demo123456'});assert.equal(login.status,200);cookie=login.cookie.split(';')[0];
 assert.equal((await call('/api/admin/settings')).status,403);
 assert.equal((await call('/api/manage/products')).status,403);
 const cfg=await call('/api/bootstrap');assert.equal(cfg.data.channels.wechat_payment,false);assert.ok(!JSON.stringify(cfg.data).includes('issuance'));
 const o=await call('/api/orders',{product_id:1,quantity:1,address:'收货人 联系方式 完整地址',request_key:'http-order'});assert.equal(o.status,200);assert.equal(o.data.goods,20000);
 const wallet=await call('/api/wallet');assert.equal(wallet.data.accounts.find(x=>x.asset==='credit').available,180000);
 const unavailable=await call('/api/orders',{product_id:2,address:'有效收货地址',payment:'wechat'});assert.equal(unavailable.status,503);
 const qr=await fetch(origin+'/api/client/receive-qr',{headers:{Cookie:cookie}});assert.equal(qr.status,200);assert.match(await qr.text(),/<svg/);
 const withdrawal=await call('/api/withdrawals',{amount:1,channel:'bank',recipient:'陈同学 6222000012345678 某银行',request_key:'http-withdraw'});assert.equal(withdrawal.status,200);assert.ok(!JSON.stringify(withdrawal.data).includes('6222000012345678'));
 portal='erp';cookie='';
 const adminLogin=await call('/api/login',{phone:'13800000001',password:'demo123456'});cookie=adminLogin.cookie.split(';')[0];
 for(const route of ['stats','settings','users','orders','signins','transfers','referral/4','batches','acquisitions','refunds','withdrawals','commissions','ledger','audit']){const result=await call(`/api/admin/${route}`);assert.equal(result.status,200,`ERP ${route}: ${JSON.stringify(result.data)}`);}
});
