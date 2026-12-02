// One-time, narrowly scoped removal of the original four fixture accounts.
// No real order/history cleanup: any such reference aborts the transaction.
import {DatabaseSync, backup} from 'node:sqlite';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const accounts = [
  [3, '13800000001', '平台运营', 'admin'],
  [4, '13800000002', '林同学', 'user'],
  [5, '13800000003', '陈同学', 'user'],
  [6, '13800000004', '青禾生活', 'user']
];
const products = [
  [1, 6, '九成新 · 复古电饭煲'], [2, 1, '随行蓝牙音箱'],
  [3, 6, '实木阅读边几'], [4, 1, '城市骑行头盔'],
  [5, 6, '生活美学书籍三册'], [6, 6, '手冲咖啡套装']
];
const requireThat = (condition, text) => {if (!condition) throw new Error(text);};

export function retireDemo(db, {apply = false} = {}) {
  const ids = accounts.map(a=>a[0]), marks = ids.map(()=>'?').join(',');
  const candidates = db.prepare(`SELECT id,phone,name,role,email,username FROM users WHERE id IN (${marks})`).all(...ids);
  if (!candidates.length && db.prepare("SELECT value FROM settings WHERE key='_demo_disabled'").get()?.value === 'true') return {alreadyRetired:true, users:0, products:0, ledger:0};
  requireThat(candidates.length === accounts.length, '示例账号已发生变化，请人工核对，未删除数据');
  for (const [id,phone,name,role] of accounts) {
    const u = candidates.find(u=>u.id === id);
    requireThat(u && u.phone === phone && u.name === name && u.role === role && !u.email && !u.username, '存在改为本人资料的账号，未删除数据');
  }
  requireThat(db.prepare(`SELECT count(*) n FROM users WHERE role='admin' AND account_status='active' AND password<>'' AND id NOT IN (${marks})`).get(...ids).n > 0, '请先创建本人ERP管理员，避免删除后无法管理');
  for (const [id,seller,title] of products) {
    const p = db.prepare('SELECT seller_id,title FROM products WHERE id=?').get(id);
    requireThat(p && p.seller_id === seller && p.title === title, '示例商品已变化，请人工核对，未删除数据');
  }
  requireThat(db.prepare(`SELECT count(*) n FROM products WHERE seller_id IN (${marks}) AND id NOT IN (1,2,3,4,5,6)`).get(...ids).n === 0, '示例账号存在新增商品，请先核对');
  const ledger = db.prepare(`SELECT user_id,asset,amount,balance,frozen,frozen_delta,kind,ref FROM ledger WHERE user_id IN (${marks})`).all(...ids);
  requireThat(ledger.length === 8 && ledger.every(l=>l.kind==='demo_opening' && l.ref===`demo-${l.user_id}-${l.asset}` && ['cash','credit'].includes(l.asset) && l.amount===(l.asset==='cash'?50000:200000) && l.balance===l.amount && l.frozen===0 && l.frozen_delta===0), '示例账号存在后续账务，未删除数据');
  const wallets=db.prepare(`SELECT user_id,asset,available,frozen FROM wallets WHERE user_id IN (${marks})`).all(...ids);
  requireThat(wallets.length===8 && wallets.every(w=>w.available===(w.asset==='cash'?50000:200000) && w.frozen===0), '示例余额已变化，未删除数据');
  // Foreign-key checks in the deletion transaction also reject related real business history.
  const result = {users:candidates.length, products:products.length, ledger:ledger.length};
  if (!apply) return {...result, dryRun:true};
  db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE;');
  try {
    db.prepare(`DELETE FROM sessions WHERE user_id IN (${marks})`).run(...ids);
    db.prepare(`DELETE FROM ledger WHERE user_id IN (${marks})`).run(...ids);
    db.prepare(`DELETE FROM wallets WHERE user_id IN (${marks})`).run(...ids);
    db.exec('DELETE FROM products WHERE id IN (1,2,3,4,5,6)');
    db.prepare(`UPDATE users SET inviter_id=NULL WHERE inviter_id IN (${marks})`).run(...ids);
    db.prepare(`DELETE FROM users WHERE id IN (${marks})`).run(...ids);
    db.prepare("INSERT INTO settings(key,value,updated_at) VALUES('_demo_disabled','true',?) ON CONFLICT(key) DO UPDATE SET value='true',updated_at=excluded.updated_at").run(new Date().toISOString());
    requireThat(db.prepare('PRAGMA foreign_key_check').all().length===0, '外键核对失败');
    db.exec('COMMIT');
    return {...result, applied:true};
  } catch (e) {db.exec('ROLLBACK'); throw e;}
}

if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  requireThat(process.env.DB_PATH, '请用DB_PATH明确指定数据库；默认仅检查，--apply才执行');
  const apply=process.argv.includes('--apply'), db=new DatabaseSync(process.env.DB_PATH,{readOnly:!apply});
  try {
    const report=retireDemo(db);
    if(apply && !report.alreadyRetired) {
      const backupPath=process.env.DEMO_BACKUP_PATH;
      requireThat(backupPath && !existsSync(backupPath), '请用DEMO_BACKUP_PATH指定一个尚不存在的备份文件');
      await backup(db,backupPath);
      console.log(JSON.stringify(retireDemo(db,{apply:true})));
    } else console.log(JSON.stringify(report));
  } finally {db.close();}
}
