import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase,seedDemo } from '../server/db.mjs';

test('迁移：旧版数据库增加退款字段，保留账号、余额及已结算运费', t => {
  const directory = mkdtempSync(join(tmpdir(), 'yiwu-migration-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = join(directory, 'legacy.sqlite');
  const legacy = new DatabaseSync(path);
  const schema = readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8').replace('shipping_settled INTEGER NOT NULL DEFAULT 0,', '').replace('restocked_quantity INTEGER NOT NULL DEFAULT 0,', '').replace(",portal TEXT NOT NULL DEFAULT 'legacy'", '');
  legacy.exec(schema);
  legacy.exec("INSERT INTO users(id,phone,name,password,role,created_at) VALUES(1,'system-1','平台账户','','system','2026-10-25T00:00:00Z'),(2,'system-2','待结算账户','','system','2026-10-25T00:00:00Z')");
  seedDemo(legacy);
  legacy.prepare('INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)').run('legacy-token',3,'2030-01-01T00:00:00Z');
  legacy.prepare("INSERT INTO orders(buyer_id,seller_id,product_id,title,quantity,goods,shipping,service,rule,status,address,refunded_shipping,request_key,created_at,completed_at) VALUES(5,6,1,'旧订单',1,20000,1000,200,'{}','completed','旧地址',200,'legacy','2026-10-25T00:00:00Z','2026-10-25T01:00:00Z')").run();
  const before = legacy.prepare("SELECT available FROM wallets WHERE user_id=5 AND asset='cash'").get().available;
  legacy.close();
  const upgraded = openDatabase(path);
  assert.equal(upgraded.prepare('SELECT COUNT(*) AS n FROM users').get().n, 6);
  assert.equal(upgraded.prepare('SELECT portal FROM sessions WHERE token=?').get('legacy-token').portal, 'legacy');
  const order = upgraded.prepare('SELECT * FROM orders WHERE request_key=?').get('legacy');
  assert.equal(order.shipping_settled, 800); assert.equal(order.restocked_quantity, 0);
  assert.equal(upgraded.prepare("SELECT available FROM wallets WHERE user_id=5 AND asset='cash'").get().available, before);
  upgraded.close();
  const reopened = openDatabase(path); assert.equal(reopened.prepare('SELECT COUNT(*) AS n FROM orders').get().n, 1); reopened.close();
});

test('迁移：旧地址、银行卡密文和出让申请保留，新增分栏及取消字段可重复升级',t=>{
  const directory=mkdtempSync(join(tmpdir(),'yiwu-contact-migration-'));t.after(()=>rmSync(directory,{recursive:true,force:true}));
  const path=join(directory,'legacy.sqlite'),legacy=new DatabaseSync(path);
  legacy.exec(readFileSync(new URL('../server/schema.sql',import.meta.url),'utf8'));
  legacy.exec("INSERT INTO users(id,phone,name,password,role,created_at) VALUES(1,'system-1','平台账户','','system','2026-10-25T00:00:00Z'),(2,'system-2','待结算账户','','system','2026-10-25T00:00:00Z')");seedDemo(legacy);
  legacy.exec("CREATE TABLE addresses(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL,name TEXT NOT NULL,phone TEXT NOT NULL,address TEXT NOT NULL,is_default INTEGER NOT NULL DEFAULT 0); CREATE TABLE payout_profiles(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL,label TEXT NOT NULL,secret TEXT NOT NULL,is_default INTEGER NOT NULL DEFAULT 0)");
  legacy.prepare('INSERT INTO addresses(user_id,name,phone,address,is_default) VALUES(?,?,?,?,1)').run(5,'旧收货人','13800000003','旧版完整详细地址8号');
  legacy.prepare('INSERT INTO payout_profiles(user_id,label,secret,is_default) VALUES(?,?,?,1)').run(5,'旧版脱敏卡资料','legacy-ciphertext-must-not-change');
  legacy.prepare('INSERT INTO offers(user_id,category_id,title,description,price,created_at) VALUES(5,4,?,?,100,?)').run('旧出让物品','原说明','2026-10-26T00:00:00Z');legacy.close();
  for(let i=0;i<2;i++){
    const upgraded=openDatabase(path),address=upgraded.prepare('SELECT * FROM addresses').get();
    assert.equal(address.address,'旧版完整详细地址8号');assert.equal(address.province,'');assert.equal(address.detail,'');assert.equal(address.is_default,1);
    assert.equal(upgraded.prepare('SELECT secret FROM payout_profiles').get().secret,'legacy-ciphertext-must-not-change');
    const offer=upgraded.prepare('SELECT status,canceled_at FROM offers').get();assert.equal(offer.status,'submitted');assert.equal(offer.canceled_at,null);
    assert.equal(upgraded.prepare('PRAGMA quick_check').get().quick_check,'ok');upgraded.close();
  }
});
