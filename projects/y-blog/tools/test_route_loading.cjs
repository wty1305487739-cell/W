'use strict';
const assert=require('node:assert/strict');
const {createDeferredLoading}=require('../示例/凡人栏目示例/route-loading.js');
let time=0,seq=0,visible=false,shows=0;const jobs=new Map();
const loader=createDeferredLoading({show(){visible=true;shows++;},hide(){visible=false;},schedule(fn,ms){const id=++seq;jobs.set(id,{fn,at:time+ms});return id;},cancel:id=>jobs.delete(id)});
function advance(ms){time+=ms;for(const [id,job]of [...jobs])if(job.at<=time){jobs.delete(id);job.fn();}}
loader.start(1);advance(100);loader.finish(1);advance(1000);assert.equal(shows,0,'fast responses must never show a loader');
loader.start(2);advance(699);assert.equal(visible,false);advance(1);assert.equal(visible,true,'pending slow requests should show at the threshold');
advance(2000);assert.equal(visible,true,'do not hide before the response arrives');loader.finish(2);assert.equal(visible,false,'hide immediately on completion');
loader.start(3);advance(200);loader.start(4);loader.finish(3);advance(700);assert.equal(visible,true,'an old response cannot cancel the new pending request');
loader.finish(4);assert.equal(visible,false);loader.start(5);advance(700);assert.equal(visible,true);loader.finish(5);assert.equal(visible,false,'failure settlement also clears the loader');
loader.start(6);loader.finish();advance(1000);assert.equal(visible,false,'leaving the page cancels pending timers');
assert.equal(jobs.size,0);console.log('延迟加载提示：快速响应、700ms阈值、持续等待、成功/失败收起、过期响应与离开取消均通过。');
