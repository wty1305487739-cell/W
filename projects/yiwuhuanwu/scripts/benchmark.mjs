import { performance } from 'node:perf_hooks';
import { writeFileSync,mkdirSync } from 'node:fs';
import { openDatabase,seedDemo } from '../server/db.mjs';
const db=openDatabase(':memory:');seedDemo(db);
db.exec('BEGIN');const insert=db.prepare('INSERT INTO ledger(user_id,asset,amount,frozen_delta,balance,frozen,kind,ref,note,created_at) VALUES(4,?,1,0,1,0,?,?,?,?)');
for(let i=0;i<100000;i++)insert.run(i%2?'credit':'cash','benchmark',String(i),'查询数据','2026-10-26T00:00:00.000Z');
db.exec('COMMIT');
const sql="SELECT id,amount,balance,kind,created_at FROM ledger WHERE user_id=? AND asset=? ORDER BY id DESC LIMIT ?";
const statement=db.prepare(sql);const times=[];
for(let i=0;i<200;i++){const start=performance.now();statement.all(4,'credit',20);times.push(performance.now()-start);}
times.sort((a,b)=>a-b);
const result={scope:'本地SQLite内存数据库，单进程顺序查询；不代表生产服务器或并发指标',rows:100000,returned:20,iterations:200,median_ms:Number(times[100].toFixed(4)),p95_ms:Number(times[190].toFixed(4)),query:sql,plan:db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(4,'credit',20)};
mkdirSync('docs/阶段交付/证据',{recursive:true});writeFileSync('docs/阶段交付/证据/查询性能.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));db.close();
