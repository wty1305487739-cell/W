import {performance} from 'node:perf_hooks';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApplication} from '../server/index.mjs';
import {experience} from '../server/experience.mjs';
const folder=mkdtempSync(join(tmpdir(),'yiwu-experience-bench-'));
const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(folder,'key')});
const {db,service:s}=app,admin=s.one('SELECT * FROM users WHERE id=3'),merchant=s.one('SELECT * FROM users WHERE id=6');
const amount=100000,stamp=new Date().toISOString();
db.exec('BEGIN');
db.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<?) INSERT INTO products(seller_id,category_id,title,price,shipping,stock,created_at) SELECT 6,4,'性能商品'||i,100,0,5,? FROM n`).run(amount,stamp);
db.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<?) INSERT INTO orders(buyer_id,seller_id,product_id,title,quantity,goods,shipping,service,rule,status,address,request_key,created_at,completed_at) SELECT 5,6,6,'性能订单'||i,1,100,0,200,'{}',CASE i%3 WHEN 0 THEN 'completed' WHEN 1 THEN 'paid' ELSE 'shipped' END,'测试收货人','bench-'||i,?,CASE WHEN i%3=0 THEN ? ELSE NULL END FROM n`).run(amount,stamp,stamp);
db.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<?) INSERT INTO refunds(order_id,user_id,goods,shipping,service,reason,status,due_at,created_at,updated_at) SELECT i,5,100,0,0,'性能样本',CASE i%3 WHEN 0 THEN 'requested' ELSE 'completed' END,?,?,? FROM n`).run(amount,stamp,stamp,stamp);
db.prepare(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<?) INSERT INTO users(id,phone,name,password,created_at) SELECT i+1000,'bench-'||i,'性能用户'||i,'',? FROM n`).run(amount,stamp);
db.exec('COMMIT');
const trace=[],originalPrepare=db.prepare.bind(db);let capture=false;
db.prepare=sql=>{const statement=originalPrepare(sql);if(!capture)return statement;return new Proxy(statement,{get(target,key){if(['get','all'].includes(key))return(...args)=>{trace.push({sql,args});return target[key](...args);};const value=target[key];return typeof value==='function'?value.bind(target):value;}});};
const x=experience(s,{capabilities:()=>({})}),cases=[
 ['商家待办',()=>x.dashboard(merchant,true)],['ERP工作台',()=>x.dashboard(admin)],
 ['订单状态分页',()=>x.orderList(merchant,{manage:'1',status:'paid',limit:20})],['订单号搜索',()=>x.orderList(merchant,{manage:'1',search:'90000',limit:20})],
 ['订单名称搜索',()=>x.orderList(merchant,{manage:'1',search:'性能订单999',limit:20})],
 ['商品名称搜索命中',()=>s.products(null,{search:'性能商品999',limit:20})],['商品名称搜索无结果',()=>s.products(null,{search:'不存在的品名',limit:20})]
];
const results=[];
for(const[name,fn]of cases){trace.length=0;capture=true;const value=fn();capture=false;const queries=trace.map(({sql,args})=>({sql,plan:originalPrepare('EXPLAIN QUERY PLAN '+sql).all(...args).map(r=>r.detail)}));const times=[];for(let i=0;i<40;i++){const t=performance.now();fn();times.push(performance.now()-t);}times.sort((a,b)=>a-b);results.push({name,rows:Array.isArray(value)?value.length:null,queries:queries.length,median_ms:+times[20].toFixed(3),p95_ms:+times[38].toFixed(3),plans:queries});}
console.log(JSON.stringify({date:stamp,environment:'Node24 / 内存SQLite / 单进程顺序查询 / 每项40次',rows:{products:amount+6,orders:amount,refunds:amount,users:amount+6},limitations:'不包含HTTP传输、图片加载、手机渲染、并发或真实外部渠道；名称包含匹配在未命中时仍需遍历候选索引条目。',results},null,2));
db.close();rmSync(folder,{recursive:true,force:true});
