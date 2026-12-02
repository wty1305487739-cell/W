import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApplication} from '../server/index.mjs';
import {productPublishUI,productDraftValues} from '../public/product-publish.js';
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),'yiwu-product-page-')),app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads')});
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(async()=>{await new Promise(r=>app.server.close(r));app.db.close();rmSync(dir,{recursive:true,force:true});});
 const base=`http://127.0.0.1:${app.server.address().port}/api/merchant`;const login=await fetch(base+'/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:'13800000004',password:'demo123456'})});const cookie=login.headers.get('set-cookie').split(';')[0];
 const api=async(path,data)=>{const r=await fetch(base+path,{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok){const error=new Error(result.error);error.status=r.status;throw error;}return result;};
 const state={offsets:{manage:20},filters:{manage:'status=pending',market:'search=保留'}},form={hasAttribute:name=>name==='data-product-page',dataset:{draftKey:'product-page-test'}},drafts={clearCalls:0,clear(f){this.clearCalls++;delete f.dataset.draftKey;}},ui=productPublishUI({portal:'merchant',state,drafts,api});
 const data={id:'',title:'独立商品页自动测试',category_id:'4',price:'45.5',shipping:'8.25',stock:'3',condition:'九成新',description:'独立临时数据库样本',status:'on',image:''};return{app,state,form,drafts,ui,data};
}
test('商品独立页：编辑回填采用待审修改且保持金额换算和零库存',()=>{
 const values=productDraftValues({id:6,title:'原商品',category_id:4,price:18000,shipping:1000,stock:2,status:'on',review_note:'补充说明',pending_edit:JSON.stringify({title:'待审修改',price:19950,shipping:0,stock:0,condition:'八成新',description:'新说明'})});
 assert.equal(values.title,'待审修改');assert.equal(values.price,'199.5');assert.equal(values.shipping,'0');assert.equal(values.stock,'0');assert.equal(values.condition,'八成新');assert.equal(values.review_note,'补充说明');assert.equal(values.id,'6');
});
test('商品独立页：新商品按ERP开关进入审核，清理草稿并返回未筛选的商品管理',async t=>{
 const f=await fixture(t);f.app.service.settingsUpdate(f.app.service.one('SELECT * FROM users WHERE id=3'),{product_review:true});
 const result=await f.ui.submit('product',f.data,f.form),p=f.app.service.one('SELECT * FROM products WHERE id=?',result.product.id);
 assert.equal(p.status,'pending');assert.equal(p.seller_id,6);assert.equal(p.price,4550);assert.equal(p.shipping,825);assert.equal(p.stock,3);assert.equal(result.navigate,'manage');assert.equal(result.message,'商品已提交审核');assert.equal(f.drafts.clearCalls,1);assert.equal(f.form.dataset.draftKey,undefined);assert.equal(f.state.offsets.manage,0);assert.equal(f.state.filters.manage,'');assert.equal(f.state.filters.market,'search=保留');
});
test('商品独立页：编辑按原ID更新，支持零运费、零库存和保存为下架',async t=>{
 const f=await fixture(t),before=f.app.service.one('SELECT COUNT(*) n FROM products').n,result=await f.ui.submit('product',{...f.data,id:'6',title:'已编辑商品',shipping:'0',stock:'0',status:'off'},f.form),p=f.app.service.one('SELECT * FROM products WHERE id=6');
 assert.equal(f.app.service.one('SELECT COUNT(*) n FROM products').n,before);assert.equal(p.title,'已编辑商品');assert.equal(p.status,'off');assert.equal(p.shipping,0);assert.equal(p.stock,0);assert.equal(p.price,4550);assert.equal(result.message,'商品已保存为下架');assert.equal(result.navigate,'manage');
});
test('商品独立页：接口拒绝时保留草稿与当前筛选，不误报保存成功',async t=>{
 const f=await fixture(t),before=f.app.service.one('SELECT COUNT(*) n FROM products').n;
 await assert.rejects(f.ui.submit('product',{...f.data,stock:'-1'},f.form),/商品价格或库存不正确/);assert.equal(f.app.service.one('SELECT COUNT(*) n FROM products').n,before);assert.equal(f.drafts.clearCalls,0);assert.equal(f.form.dataset.draftKey,'product-page-test');assert.equal(f.state.offsets.manage,20);assert.equal(f.state.filters.manage,'status=pending');
});
