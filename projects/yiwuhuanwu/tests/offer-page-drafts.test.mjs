import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formDrafts} from '../public/form-drafts.js';
function setup(t){
 const old=globalThis.sessionStorage,data=new Map();globalThis.sessionStorage={getItem:key=>data.get(key)||null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
 t.after(()=>{if(old===undefined)delete globalThis.sessionStorage;else globalThis.sessionStorage=old;});
 const state={boot:{user:{id:4}}},drafts=formDrafts({portal:'client',state,toast:()=>{}});return{state,drafts,data};
}
test('独立出让页：新申请、不同重新发布来源及不同账号的草稿互相隔离',t=>{
 const {state,drafts}=setup(t);drafts.seed('offer','new',{title:'新物品'});drafts.seed('offer',8,{title:'第8条申请'});drafts.seed('offer',9,{title:'第9条申请'});
 assert.equal(drafts.read('offer').title,'新物品');assert.equal(drafts.read('offer',8).title,'第8条申请');assert.equal(drafts.read('offer',9).title,'第9条申请');
 state.boot.user.id=5;assert.equal(drafts.read('offer'),null);assert.equal(drafts.read('offer',8),null);drafts.seed('offer',8,{title:'另一个账号'});state.boot.user.id=4;assert.equal(drafts.read('offer',8).title,'第8条申请');
});
test('独立出让页：再次从原申请进入不会覆盖已修改的草稿',t=>{
 const {drafts}=setup(t);drafts.seed('offer',8,{title:'用户修改后的物品',description:'修改内容',image:'/uploads/test.png',price:'132',quantity:'2'});drafts.seed('offer',8,{title:'原申请内容'});
 const restored=drafts.read('offer',8);assert.equal(restored.title,'用户修改后的物品');assert.equal(restored.quantity,'2');assert.equal(restored.image,'/uploads/test.png');
});
test('独立出让页：提交成功后清理草稿，跳转离开不会重新保存已发布内容',t=>{
 const {drafts}=setup(t);drafts.seed('offer','new',{title:'已提交物品'});const form={dataset:{draftKey:'yiwu-draft-client-4-offer-new'}};drafts.clear(form);assert.equal(drafts.read('offer'),null);assert.equal(form.dataset.draftKey,undefined);drafts.save(form);assert.equal(drafts.read('offer'),null);
});
