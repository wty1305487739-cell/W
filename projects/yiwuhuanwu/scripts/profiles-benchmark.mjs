import { openDatabase, seedDemo } from '../server/db.mjs';
import { performance } from 'node:perf_hooks';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db=openDatabase(':memory:');seedDemo(db);
const address=db.prepare('INSERT INTO addresses(user_id,name,phone,address,is_default) VALUES(5,?,?,?,?)'),card=db.prepare('INSERT INTO payout_profiles(user_id,label,secret,is_default) VALUES(5,?,?,?)'),offer=db.prepare("INSERT INTO offers(user_id,category_id,title,description,price,status,created_at) VALUES(5,4,?,'虚构性能样本',100,'submitted','2026-10-27T00:00:00Z')");
db.exec('BEGIN');for(let i=0;i<100000;i++){address.run('虚构收货人','13800000003',`合成地址${i}`,i===0?1:0);card.run(`合成脱敏卡${i}`,'synthetic-ciphertext',i===0?1:0);offer.run(`合成出让物品${i}`);}db.exec('COMMIT');
const statements=[
 ['地址分页','SELECT id,name,phone,address,province,city,district,detail,is_default FROM addresses WHERE user_id=? ORDER BY is_default DESC,id DESC LIMIT ? OFFSET ?',[5,20,0]],
 ['银行卡分页','SELECT id,label,is_default FROM payout_profiles WHERE user_id=? ORDER BY is_default DESC,id DESC LIMIT ? OFFSET ?',[5,20,0]],
 ['本人银行卡编辑','SELECT id,label,secret,is_default FROM payout_profiles WHERE id=? AND user_id=?',[50000,5]],
 ['出让物品分页及收购状态','SELECT o.*,a.id AS acquisition_id,a.status AS acquisition_status,a.price AS acquisition_price FROM offers o LEFT JOIN acquisitions a ON a.offer_id=o.id WHERE o.user_id=? ORDER BY o.id DESC LIMIT ? OFFSET ?',[5,20,0]],
 ['取消申请定位','SELECT id,user_id,status FROM offers WHERE id=?',[50000]]
];
const cases=statements.map(([name,sql,args])=>{const times=[];let rows;for(let i=0;i<200;i++){const start=performance.now();rows=db.prepare(sql).all(...args);times.push(performance.now()-start);}times.sort((a,b)=>a-b);const plan=db.prepare('EXPLAIN QUERY PLAN '+sql).all(...args);assert.ok(!plan.some(r=>/SCAN |TEMP B-TREE/.test(r.detail)));return{name,returned:rows.length,iterations:200,median_ms:+times[100].toFixed(4),p95_ms:+times[190].toFixed(4),plan};});
const result={scope:'本机 Node.js 24 + SQLite 独立内存库；地址、银行卡资料、出让物品各10万行。同一测试账号集中数据，银行卡为合成占位密文，分页不解密；每次 prepare + all，包含语句准备。不是正式服务器容量测试，不包含网络或银行卡解密耗时。',rows_per_table:100000,cases};
writeFileSync('docs/阶段交付/证据/资料分栏与取消_查询性能_2026-10-27.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));db.close();
