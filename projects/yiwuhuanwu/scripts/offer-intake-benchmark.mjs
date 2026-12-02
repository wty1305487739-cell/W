import {performance} from 'node:perf_hooks';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApplication} from '../server/index.mjs';
import {experience} from '../server/experience.mjs';
const folder=mkdtempSync(join(tmpdir(),'yiwu-offer-bench-'));
const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(folder,'key')});
const {db,service:s}=app,n=100000;
db.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<?) INSERT INTO offers(user_id,category_id,title,description,price,quantity,created_at) SELECT 5,4,'出让物品'||i,'测试说明',13200,1,? FROM n`).run(n,new Date().toISOString());
const user=s.one('SELECT * FROM users WHERE id=3'),x=experience(s,{capabilities:()=>({})}),trace=[],prepare=db.prepare.bind(db);let recording=false;
db.prepare=sql=>{const statement=prepare(sql);if(!recording)return statement;return new Proxy(statement,{get(target,key){if(['get','all'].includes(key))return(...args)=>{trace.push({sql,args});return target[key](...args);};const value=target[key];return typeof value==='function'?value.bind(target):value;}});};
const cases=[['待收购首页',()=>x.offerList(user,{limit:20})],['待收购第二页',()=>x.offerList(user,{limit:20,offset:20})],['申请编号精确查找',()=>x.offerList(user,{search:'#O99999',limit:20})],['名称查找',()=>x.offerList(user,{search:'物品999',limit:20})],['名称查找无结果',()=>x.offerList(user,{search:'未找到物品',limit:20})],['待办计数',()=>s.one("SELECT COUNT(*) n FROM offers WHERE status='submitted'")]];
const results=[];
for(const[name,fn]of cases){trace.length=0;recording=true;const value=fn();recording=false;const plans=trace.map(({sql,args})=>({sql,plan:prepare('EXPLAIN QUERY PLAN '+sql).all(...args).map(r=>r.detail)})),times=[];for(let i=0;i<40;i++){const t=performance.now();fn();times.push(performance.now()-t);}times.sort((a,b)=>a-b);results.push({name,rows:Array.isArray(value)?value.length:1,queries:plans.length,median_ms:+times[20].toFixed(3),p95_ms:+times[38].toFixed(3),plans});}
console.log(JSON.stringify({date:new Date().toISOString(),data:'10万条出让申请，6个体验及系统账号；内存SQLite',users:s.one('SELECT COUNT(*) n FROM users').n,offers:n,iterations:40,limitations:'仅测单进程顺序SQL，未包含HTTP、并发、图片和真机；名称包含查找无结果仍需遍历状态索引中的候选记录。',results},null,2));
db.close();rmSync(folder,{recursive:true,force:true});
