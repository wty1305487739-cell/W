'use strict';
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const source = fs.readFileSync('示例/凡人栏目示例/cultivation-timer.js', 'utf8');
const key = 'fanren-column-demo.cultivation.v1';
function browser(store = new Map(), {visible = true, focus = true, failWrite = false} = {}) {
  let now = 0, tick;
  const listeners = {}, attrs = {};
  const output = {textContent: '', setAttribute: (k,v) => attrs[k] = v};
  const doc = {visibilityState: visible ? 'visible' : 'hidden', hasFocus: () => focus,
    getElementById: () => output, addEventListener: (k,fn) => listeners[k] = fn};
  const context = {document: doc, performance:{now:()=>now}, localStorage:{
    getItem:k=>store.get(k) || null, setItem:(k,v)=>{if(failWrite)throw Error('quota'); store.set(k,v);}
  }, setInterval:fn=>{tick=fn;}, window:{addEventListener:(k,fn)=>listeners[k]=fn}};
  vm.runInNewContext(source, context);
  return {
    seconds(n) {for(let i=0;i<n;i++){now+=1000; tick();}},
    suspend(ms) {now+=ms; tick();},
    visibility(value) {doc.visibilityState=value?'visible':'hidden'; listeners.visibilitychange();},
    focus(value) {focus=value; listeners[value?'focus':'blur']();},
    leave() {listeners.pagehide();}, text:()=>output.textContent,
    ms:()=>JSON.parse(store.get(key)||'{"milliseconds":0}').milliseconds,
    attrs
  };
}
const shared=new Map(), tab=browser(shared);
tab.seconds(7); assert.match(tab.text(),/00 分 07 秒/);
tab.visibility(false); const before=tab.ms(); tab.seconds(20); assert.equal(tab.ms(),before);
tab.visibility(true); tab.seconds(3); tab.focus(false); assert.equal(tab.ms(),10000);
tab.seconds(8); assert.equal(tab.ms(),10000);
tab.focus(true); tab.seconds(2); tab.leave(); assert.equal(tab.ms(),12000);
const refreshed=browser(shared); assert.match(refreshed.text(),/00 分 12 秒/);
refreshed.seconds(3); refreshed.leave(); assert.equal(refreshed.ms(),15000);
const unfocused=browser(new Map(),{focus:false}); unfocused.seconds(8); assert.equal(unfocused.ms(),0);
const background=browser(new Map(),{visible:false}); background.seconds(8); assert.equal(background.ms(),0);
const corrupted=browser(new Map([[key,'not JSON']])); corrupted.seconds(2); assert.match(corrupted.text(),/00 分 02 秒/);
const quota=browser(new Map([[key,JSON.stringify({milliseconds:60000})]]),{failWrite:true}); quota.seconds(12); assert.match(quota.text(),/01 分 12 秒/);
const sleeper=browser(); sleeper.suspend(3600000); assert.match(sleeper.text(),/00 分 05 秒/);
const old=browser(new Map([[key,JSON.stringify({milliseconds:90061000})]])); assert.equal(old.text(),'1 天 01 时 01 分 01 秒');
console.log('修炼时间：停留累计、失焦/后台暂停、离开保存、刷新延续、异常存储与休眠等 12 项场景通过。');
