import { performance } from 'node:perf_hooks';
import { mkdirSync, writeFileSync } from 'node:fs';
import { openDatabase, seedDemo } from '../server/db.mjs';
import { service } from '../server/service.mjs';

const db = openDatabase(':memory:'); seedDemo(db); const s = service(db);
const stamp = '2026-10-26T00:00:00.000Z';
db.exec('BEGIN');
const product = db.prepare("INSERT INTO products(seller_id,category_id,title,price,shipping,stock,status,created_at) VALUES(6,4,?,20000,1000,10,'on',?)");
const order = db.prepare("INSERT INTO orders(buyer_id,seller_id,product_id,title,quantity,goods,shipping,service,rule,status,address,request_key,created_at) VALUES(5,6,1,'性能测试订单',1,20000,1000,200,'{}',?,'合成测试地址',?,?)");
const refund = db.prepare("INSERT INTO refunds(order_id,user_id,goods,shipping,service,reason,status,due_at,created_at,updated_at) VALUES(?,5,100,0,0,'性能测试',?,'2026-10-25T00:00:00.000Z',?,?)");
const ledger = db.prepare("INSERT INTO ledger(user_id,asset,amount,frozen_delta,balance,frozen,kind,ref,note,created_at) VALUES(5,?,1,0,1,0,'signin_issue',?,'合成性能记录',?)");
for (let i = 0; i < 100000; i++) {
  product.run(`测试商品${i}`, stamp);
  order.run(i % 2 ? 'paid' : 'completed', `perf-${i}`, stamp);
  refund.run(i + 1, i % 5 ? 'completed' : 'requested', stamp, stamp);
  ledger.run(i % 2 ? 'cash' : 'credit', `perf-${i}`, stamp);
}
for (let i = 0; i < 1000; i++) {
  const r = db.prepare("INSERT INTO users(phone,name,password,inviter_id,created_at) VALUES(?,?,'',4,?)").run(`perf-user-${i}`, `性能用户${i}`, stamp);
  db.prepare("INSERT INTO wallets(user_id,asset,available) VALUES(?,'credit',100)").run(Number(r.lastInsertRowid));
}
db.exec('COMMIT');
const cases = [];
function measure(name, fn, plan = null) {
  const samples = []; let result;
  for (let i = 0; i < 25; i++) { const start = performance.now(); result = fn(); samples.push(performance.now() - start); }
  samples.sort((a,b) => a-b);
  cases.push({ name, returned: Array.isArray(result) ? result.length : result.users.length, median_ms: +samples[12].toFixed(3), p95_ms: +samples[23].toFixed(3), plan });
}
function query(name, sql, args) { const st = db.prepare(sql); measure(name, () => st.all(...args), db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...args)); }
query('实际资产页流水：用户全部资产混合分页', 'SELECT * FROM ledger WHERE user_id=? ORDER BY id DESC LIMIT ? OFFSET ?', [5,20,0]);
query('商品首页：关联分类和商家', "SELECT p.*,c.name AS category,u.name AS seller_name FROM products p JOIN categories c ON c.id=p.category_id JOIN users u ON u.id=p.seller_id WHERE p.status='on' AND p.stock>0 AND (p.seller_id=1 OR u.merchant_status='approved') ORDER BY p.id DESC LIMIT ? OFFSET ?", [20,0]);
query('商家订单分页', 'SELECT * FROM orders WHERE seller_id=? ORDER BY id DESC LIMIT ? OFFSET ?', [6,20,0]);
query('ERP超时退款筛选', "SELECT r.*,o.title FROM refunds r JOIN orders o ON o.id=r.order_id WHERE r.status IN ('requested','awaiting_return') AND r.due_at<? ORDER BY r.id DESC LIMIT ? OFFSET ?", [stamp,20,0]);
measure('1001名直属用户：当前余额列表与全体合计', () => s.referral({id:4}));
s.settingsUpdate({id:3,role:'admin'}, {referral_stat:'acquired'});
measure('1001名直属用户：累计获取列表与全体合计', () => s.referral({id:4}));
const result = { scope: '本地 SQLite 内存、单进程顺序查询；各10万条合成商品/订单/退款/流水，1001名直属用户；不代表生产磁盘或并发性能', iterations_per_case: 25, cases };
mkdirSync('docs/阶段交付/证据',{recursive:true});
writeFileSync(process.env.PERF_OUTPUT || 'docs/阶段交付/证据/全面查询性能.json', JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2)); db.close();
