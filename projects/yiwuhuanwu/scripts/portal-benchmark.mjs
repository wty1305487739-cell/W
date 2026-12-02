import { performance } from 'node:perf_hooks';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { openDatabase, seedDemo } from '../server/db.mjs';

// 独立内存库，不读取或写入用户预览账户。
const db = openDatabase(':memory:'); seedDemo(db);
const size = 100000;
const insert = db.prepare('INSERT INTO sessions(token,user_id,expires_at,portal) VALUES(?,?,?,?)');
db.exec('BEGIN');
for (let i = 0; i < size; i++) insert.run(`benchmark-${i}`,3,'2030-01-01T00:00:00Z',['client','merchant','erp'][i%3]);
db.exec('COMMIT');
const sql = 'SELECT u.id,u.phone,u.name,u.role,u.merchant_status,u.realname_status,u.inviter_id,u.staff_role FROM sessions t JOIN users u ON u.id=t.user_id WHERE t.token=? AND t.portal=? AND t.expires_at>?';
const args = ['benchmark-99998','erp',new Date().toISOString()];
const plan = db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...args);
assert.ok(!plan.some(row => /SCAN /.test(row.detail)));
const results = [];
for (const [name,portal] of [['本端有效会话','erp'],['其他端令牌拒绝','client']]) {
  const times=[];
  for(let i=0;i<2000;i++) { const start=performance.now(),row=db.prepare(sql).get(args[0],portal,args[2]); times.push(performance.now()-start); assert.equal(!!row,portal==='erp'); }
  times.sort((a,b)=>a-b);
  results.push({name,iterations:2000,returned_rows:portal==='erp'?1:0,median_ms:+times[1000].toFixed(4),p95_ms:+times[1900].toFixed(4)});
}
const result={scope:'本机 Node.js 24 + SQLite 独立内存库，10万条合成会话；按实际服务每次 prepare + get 测量数据库查询，不包括密码验证、网络和浏览器。不是生产容量或登录接口并发承诺。',session_rows:size,plan,results};
writeFileSync('docs/阶段交付/证据/三端分离_会话查询性能.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));db.close();
