import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { createApplication } from '../server/index.mjs';

async function fixture(t) {
  const app = createApplication({ database: ':memory:', demo: true });
  await new Promise((done, reject) => { app.server.once('error', reject); app.server.listen(0, '127.0.0.1', done); });
  t.after(async () => { await new Promise(done => app.server.close(done)); app.db.close(); });
  const origin = `http://127.0.0.1:${app.server.address().port}`;
  const cookies = {};
  async function req(actor, path, data, portal = actor === 'admin' ? 'erp' : ['merchant','buyerShop'].includes(actor) ? 'merchant' : 'client') {
    const key = `${actor}:${portal}`;
    const response = await fetch(origin + `/api/${portal}` + path, { method: data === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookies[key] || '' }, body: data === undefined ? undefined : JSON.stringify(data) });
    const value = await response.json();
    if (response.headers.get('set-cookie')) cookies[key] = response.headers.get('set-cookie').split(';')[0];
    return { status: response.status, value };
  }
  const phones = { admin: '13800000001', inviter: '13800000002', buyer: '13800000003', merchant: '13800000004' };
  for (const [name, phone] of Object.entries(phones)) assert.equal((await req(name, '/login', { phone, password: 'demo123456' })).status, 200);
  const ok = async (actor, path, data) => { const r = await req(actor, path, data); assert.equal(r.status, 200, `${path}: ${JSON.stringify(r.value)}`); return r.value; };
  const buy = (data = {}) => ok('buyer', '/orders', { product_id: 1, quantity: 1, address: '功能测试买家 13800000003 测试收货地址', request_key: 'functional-order', ...data });
  const ship = order => ok('merchant', `/orders/${order.id}/ship`, { logistics: '测试物流 TEST0001' });
  const complete = async order => { await ship(order); return ok('buyer', `/orders/${order.id}/complete`, {}); };
  const account = async (actor, asset) => (await ok(actor, '/wallet')).accounts.find(a => a.asset === asset);
  return { app, origin, cookies, req, ok, buy, ship, complete, account };
}

test('功能：注册、邀请绑定、密码错误和退出会话', async t => {
  const f = await fixture(t);
  const registered = await f.ok('new', '/register', { phone:'13900001001',username:'FunctionalUser',email:'functional@example.test',password:'password123',confirm_password:'password123',invite:4 });
  assert.match(registered.recovery_key,/^YW-/);
  const logged = await f.ok('new', '/login', {email:'functional@example.test',password:'password123'});
  assert.equal(logged.user.inviter_id, 4);
  assert.equal((await f.ok('new', '/wallet')).accounts.every(a => a.available === 0), true);
  assert.equal((await f.req('new', '/login', { email:'functional@example.test', password: 'wrong' })).status, 401);
  assert.equal((await f.ok('inviter', '/referral')).count, 2);
  await f.ok('new', '/logout', {});
  assert.equal((await f.req('new', '/wallet')).status, 401);
});

test('功能：商家申请、审核开通、停用及数据归属', async t => {
  const f = await fixture(t);
  await f.ok('buyer', '/merchant/apply', { shop_name: '测试入驻商家', contact: '测试联系方式' });
  assert.equal((await f.req('buyer', '/manage/products')).status, 403);
  await f.ok('admin', '/admin/users/5/merchant', { status: 'approved' });
  assert.equal((await f.ok('buyer', '/bootstrap')).user.merchant_status, 'approved');
  assert.equal((await f.req('buyer', '/manage/products')).status, 403);
  await f.ok('buyerShop', '/login', {phone:'13800000003',password:'demo123456'});
  const product = await f.ok('buyerShop', '/manage/products', { title: '本店商品', category_id: 4, price: 10, stock: 1, shipping: 0 });
  assert.equal((await f.ok('buyerShop', '/manage/products')).length, 1);
  assert.equal((await f.req('merchant', `/manage/products/${product.id}`, { title: '越店编辑', category_id: 4, price: 10, stock: 1, shipping: 0 })).status, 403);
  await f.ok('admin', '/admin/users/5/merchant', { status: 'disabled' });
  assert.equal((await f.req('buyerShop', '/manage/products')).status, 401);
  assert.equal((await f.ok('buyer', '/bootstrap')).user.id,5);
  assert.ok(!(await f.ok('buyer', '/products')).some(p => p.id === product.id));
});

test('功能：一级二级分类新增、筛选、停用及保留商品关联', async t => {
  const f = await fixture(t);
  await f.ok('admin', '/admin/categories', { name: '功能测试一级', sort: 11 });
  let categories = (await f.ok('admin', '/bootstrap')).categories;
  const parent = categories.find(c => c.name === '功能测试一级');
  await f.ok('admin', '/admin/categories', { name: '功能测试二级', parent_id: parent.id, sort: 12 });
  categories = (await f.ok('admin', '/bootstrap')).categories;
  const child = categories.find(c => c.name === '功能测试二级');
  const p = await f.ok('merchant', '/manage/products', { title: '分类测试商品', category_id: child.id, price: 10, stock: 2, shipping: 0 });
  assert.equal((await f.ok('buyer', `/products?category=${parent.id}`))[0].id, p.id);
  await f.ok('admin', '/admin/categories', { id: child.id, name: child.name, parent_id: parent.id, enabled: false });
  assert.equal(f.app.service.one('SELECT category_id FROM products WHERE id=?', p.id).category_id, child.id);
  assert.equal((await f.req('merchant', '/manage/products', { title: '不可使用停用分类', category_id: child.id, price: 10, stock: 1 })).status, 400);
});

test('功能：图片上传、商品图片读取和商品库存维护', async t => {
  const f = await fixture(t);
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN1cAAAAASUVORK5CYII=';
  const uploaded = await f.ok('merchant', '/upload', { base64: png });
  t.after(() => unlinkSync(resolve('public', '.' + uploaded.url)));
  const image = await fetch(f.origin + uploaded.url);
  assert.equal(image.status, 200); assert.match(image.headers.get('content-type'), /image\/png/);
  const p = await f.ok('merchant', '/manage/products', { title: '带图片商品', image: uploaded.url, category_id: 4, price: 12.50, shipping: 3, stock: 3 });
  const stored = (await f.ok('merchant', '/manage/products')).find(x => x.id === p.id);
  assert.equal(stored.image, uploaded.url); assert.equal(stored.price, 1250); assert.equal(stored.stock, 3);
});

test('功能：审核开启仍可立即下架已上架商品', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { product_review: true });
  await f.ok('merchant', '/manage/products/1', { title: '电饭煲下架', category_id: 4, price: 200, shipping: 10, stock: 2, status: 'off' });
  assert.equal(f.app.service.one('SELECT status FROM products WHERE id=1').status, 'off');
  assert.ok(!(await f.ok('buyer', '/products')).some(p => p.id === 1));
});

test('功能：商品审核驳回、重新提交、通过及关闭审核自动上架', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { product_review: true });
  const payload = { title: '审核流程商品', category_id: 4, price: 20, shipping: 0, stock: 1 };
  const p = await f.ok('merchant', '/manage/products', payload); assert.equal(p.status, 'pending');
  await f.ok('admin', `/admin/products/${p.id}/review`, { action: 'reject', note: '补充说明' });
  assert.equal(f.app.service.one('SELECT status FROM products WHERE id=?', p.id).status, 'rejected');
  await f.ok('merchant', `/manage/products/${p.id}`, { ...payload, description: '已补充' });
  await f.ok('admin', `/admin/products/${p.id}/review`, { action: 'approve' });
  assert.ok((await f.ok('buyer', '/products')).some(x => x.id === p.id));
  const pending = await f.ok('merchant', '/manage/products', { ...payload, title: '开关切换商品' });
  await f.ok('admin', '/admin/settings', { product_review: false });
  assert.equal(f.app.service.one('SELECT status FROM products WHERE id=?', pending.id).status, 'on');
});

test('功能：待审期间停用分类，不得直接审核上架', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { product_review: true });
  const p = await f.ok('merchant', '/manage/products', { title: '分类停用待审商品', category_id: 4, price: 10, stock: 1 });
  await f.ok('admin', '/admin/categories', { id: 4, name: '生活电器', parent_id: 1, enabled: false });
  assert.equal((await f.req('admin', `/admin/products/${p.id}/review`, { action: 'approve' })).status, 400);
  assert.equal(f.app.service.one('SELECT status FROM products WHERE id=?', p.id).status, 'pending');
});

test('功能：比例服务费、多件运费及完整发货收货流程', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { service_mode: 'rate', service_value: .01 });
  const o = await f.buy({ quantity: 2 }); assert.equal(o.goods, 40000); assert.equal(o.shipping, 2000); assert.equal(o.service, 400);
  assert.equal((await f.account('buyer', 'cash')).available, 47600);
  await f.complete(o); assert.equal((await f.account('merchant', 'credit')).available, 240000); assert.equal((await f.account('merchant', 'cash')).available, 52000);
});

test('功能：平台自营成交款进入平台回收账户', async t => {
  const f = await fixture(t); const o = await f.buy({ product_id: 2 });
  await f.ok('admin', `/orders/${o.id}/ship`, { logistics: '平台测试物流' }); await f.ok('buyer', `/orders/${o.id}/complete`, {});
  assert.equal(f.app.service.one("SELECT available FROM wallets WHERE user_id=1 AND asset='credit'").available, 15000);
  assert.equal((await f.ok('buyer', '/trades'))[0].goods, 15000);
});

test('功能：一单限制商品范围允许另一商品，同商品限制可关闭', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { order_limit: true, limit_scope: 'product' }); await f.buy();
  assert.equal((await f.req('buyer', '/orders', { product_id: 1, address: '测试收货详细地址', request_key: 'blocked' })).status, 400);
  assert.ok((await f.buy({ product_id: 2, request_key: 'other-product' })).id);
  await f.ok('admin', '/admin/settings', { order_limit: false }); assert.ok((await f.buy({ request_key: 'limit-off' })).id);
});

test('功能：并行重复下单只扣一次，最后一件库存只售出一次', async t => {
  const f = await fixture(t);
  const replies = await Promise.all(Array.from({ length: 8 }, () => f.req('buyer', '/orders', { product_id: 1, address: '并行测试收货地址', request_key: 'same-key' })));
  assert.equal(new Set(replies.map(r => r.value.id)).size, 1); assert.equal((await f.account('buyer', 'credit')).available, 180000);
  const attempts = await Promise.all(['last-one-a', 'last-one-b'].map(request_key => f.req('buyer', '/orders', { product_id: 3, address: '最后一件库存测试', request_key })));
  assert.deepEqual(attempts.map(r => r.status).sort(), [200, 400]);
});

test('功能：退货退款先等待验收，消息已读及按订单查询', async t => {
  const f = await fixture(t); const o = await f.buy(); await f.complete(o);
  const r = await f.ok('buyer', '/refunds', { order_id: o.id, type: 'return', goods: 200, shipping: 10, service: 2, reason: '功能测试退货' });
  const waiting = await f.ok('merchant', `/refunds/${r.id}`, { action: 'approve',return_address:'测试仓库 联系电话13800000004' }); assert.equal(waiting.status, 'awaiting_return');
  assert.equal((await f.account('buyer', 'credit')).available, 180000);
  await f.ok('merchant', `/refunds/${r.id}`, { action: 'approve', restock: true, restock_quantity: 1 });
  assert.equal((await f.account('buyer', 'credit')).available, 200000);
  assert.equal((await f.ok('buyer', `/refunds?order=${o.id}`)).length, 1);
  assert.equal((await f.ok('buyer', `/refunds?order=${o.id + 999}`)).length, 0);
  const messages = await f.ok('buyer', '/messages'); assert.ok(messages.some(m => m.title === '退款已到账'));
  await f.ok('buyer', `/messages/${messages[0].id}/read`, {}); assert.equal((await f.ok('buyer', '/messages'))[0].seen, 1);
});

test('功能：不退运费和服务费时退完商品，订单结束并释放限单', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { order_limit: true, refund_shipping: false, refund_service: false });
  const o = await f.buy(); const r = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 200, shipping: 0, service: 0, reason: '商品全退费用按约定保留' });
  await f.ok('merchant', `/refunds/${r.id}`, { action: 'approve', restock: true });
  assert.equal((await f.ok('buyer', '/orders'))[0].status, 'refunded');
  assert.equal(f.app.service.one("SELECT available FROM wallets WHERE user_id=2 AND asset='cash'").available, 0);
  assert.ok((await f.buy({ request_key: 'after-goods-refund' })).id);
});

test('功能：多件商品部分退货按实际件数恢复库存，不重复补库存', async t => {
  const f = await fixture(t); const o = await f.buy({ quantity: 2 });
  const r1 = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 200, shipping: 0, service: 0, reason: '先退一件' });
  await f.ok('merchant', `/refunds/${r1.id}`, { action: 'approve', restock: true, restock_quantity: 1 });
  assert.equal(f.app.service.one('SELECT stock FROM products WHERE id=1').stock, 1);
  const r2 = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 200, shipping: 20, service: 2, reason: '退剩余一件' });
  await f.ok('merchant', `/refunds/${r2.id}`, { action: 'approve', restock: true, restock_quantity: 1 });
  assert.equal(f.app.service.one('SELECT stock FROM products WHERE id=1').stock, 2);
  await f.ok('merchant', `/refunds/${r2.id}`, { action: 'approve', restock: true, restock_quantity: 1 });
  assert.equal(f.app.service.one('SELECT stock FROM products WHERE id=1').stock, 2);
});

test('功能：ERP退款日期按北京时间自然日筛选，结束日包含当天晚间', async t => {
  const f = await fixture(t); const o = await f.buy();
  const r = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 10, reason: '日期筛选测试' });
  const time = '2026-10-26T10:30:00.000Z'; f.app.service.run('UPDATE refunds SET created_at=?,due_at=? WHERE id=?', time, '2026-10-26T11:30:00.000Z', r.id);
  const sameDay = await f.ok('admin', '/admin/refunds?from=2026-10-26&to=2026-10-26'); assert.equal(sameDay.length, 1);
  f.app.service.run('UPDATE refunds SET created_at=? WHERE id=?', '2026-10-25T16:30:00.000Z', r.id);
  assert.equal((await f.ok('admin', '/admin/refunds?from=2026-10-26&to=2026-10-26')).length, 1);
  assert.equal((await f.ok('admin', '/admin/refunds?from=2026-10-25&to=2026-10-25')).length, 0);
});

test('功能：退款驳回可重申，超时与组合筛选结果正确', async t => {
  const f = await fixture(t); const o = await f.buy();
  const r = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 10, reason: '退款被驳回' });
  await f.ok('merchant', `/refunds/${r.id}`, { action: 'reject', note: '请补充说明' });
  const again = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 10, reason: '补充后的申请' });
  f.app.service.run('UPDATE refunds SET due_at=? WHERE id=?', '2020-01-01T00:00:00.000Z', again.id);
  const rows = await f.ok('admin', `/admin/refunds?overdue=1&status=requested&order=${o.id}&user=5`); assert.equal(rows.length, 1); assert.equal(rows[0].overdue, 1);
});

test('功能：收购发布、ERP报价核实、货主确认、验收入库全过程', async t => {
  const f = await fixture(t);
  const offer = await f.ok('buyer', '/offers', { title: '功能测试收购物品', description: '九成新，1件', category_id: 4, price: 1000, emoji: '📦' });
  const batch = await f.ok('admin', '/admin/batches', { name: '功能测试批次', budget: 1000, price_cap: 1000, manual: true }); assert.equal(batch.count, 1);
  const task = (await f.ok('admin', '/admin/acquisitions')).find(a => a.offer_id === offer.id);
  await f.ok('admin', `/acquisitions/${task.id}`, { action: 'verify' }); await f.ok('buyer', `/acquisitions/${task.id}`, { action: 'confirm' });
  const received = await f.ok('admin', `/acquisitions/${task.id}`, { action: 'accept' });
  assert.equal((await f.account('buyer', 'credit')).available, 300000);
  assert.equal((await f.ok('buyer', '/products')).find(p => p.id === received.product_id).price, 50000);
  assert.equal((await f.req('inviter', `/acquisitions/${task.id}`, { action: 'confirm' })).status, 403);
});

test('功能：回收收购驳回释放预占，批次启停可恢复', async t => {
  const f = await fixture(t); f.app.service.change(1, 'credit', 10000, 0, 'functional_opening', 'recovery');
  await f.ok('buyer', '/offers', { title: '待驳回收购物品', description: '测试', category_id: 4, price: 100 });
  const b = await f.ok('admin', '/admin/batches', { budget: 100, price_cap: 100, source: 'recovery', manual: true });
  await f.ok('admin', `/admin/batches/${b.id}`, { status: 'paused' }); await f.ok('admin', `/admin/batches/${b.id}`, { status: 'active' });
  const a = (await f.ok('admin', '/admin/acquisitions'))[0]; await f.ok('admin', `/acquisitions/${a.id}`, { action: 'reject', note: '实物不符' });
  const balance = f.app.service.one("SELECT * FROM wallets WHERE user_id=1 AND asset='credit'"); assert.equal(balance.available, 10000); assert.equal(balance.frozen, 0);
});

test('功能：现金与易货额转账、余额不足回滚及账户手机号入口', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { transfer_value: 1 });
  const found = await f.ok('buyer', '/recipient?account=13800000002'); assert.equal(found.id, 4); assert.match(found.phone, /\*\*\*\*/);
  await f.ok('buyer', '/transfers', { recipient: 4, asset: 'cash', amount: 20, request_key: 'cash-transfer' });
  assert.equal((await f.account('inviter', 'cash')).available, 52000);
  await f.ok('buyer', '/transfers', { recipient: '13800000002', asset: 'credit', amount: 100, request_key: 'credit-transfer' });
  assert.equal((await f.account('buyer', 'cash')).available, 47900);
  const before = (await f.account('inviter', 'credit')).available;
  assert.equal((await f.req('buyer', '/transfers', { recipient: 4, asset: 'credit', amount: 99999 })).status, 400);
  assert.equal((await f.account('inviter', 'credit')).available, before);
});

test('功能：原生扫码得到完整收款链接后可定位收款人', async t => {
  const f = await fixture(t); const url = 'http://127.0.0.1:3000/client?receive=4#wallet';
  const recipient = await f.ok('buyer', `/recipient?account=${encodeURIComponent(url)}`); assert.equal(recipient.id, 4);
  const paid = await f.ok('buyer', '/transfers', { recipient: url, asset: 'cash', amount: 1, request_key: 'qr-link-transfer' }); assert.equal(paid.recipient_id, 4);
});

test('功能：提现审核、完整资料查看、回单登记与驳回释放', async t => {
  const f = await fixture(t); const w = await f.ok('buyer', '/withdrawals', { amount: 100, channel: 'bank', recipient: '测试买家 6222000012345678 测试银行', request_key: 'bank' });
  assert.equal((await f.account('buyer', 'cash')).frozen, 10000);
  const full = await f.ok('admin', `/admin/withdrawals/${w.id}/recipient`); assert.ok(full.recipient.includes('6222000012345678'));
  assert.equal((await f.req('merchant', `/admin/withdrawals/${w.id}/recipient`)).status, 403);
  await f.ok('admin', `/admin/withdrawals/${w.id}`, { action: 'approve' }); await f.ok('admin', `/admin/withdrawals/${w.id}`, { action: 'paid', voucher: '测试回单QA001', note: '测试模拟登记，不是真实打款' });
  assert.equal((await f.account('buyer', 'cash')).frozen, 0);
  const rejected = await f.ok('buyer', '/withdrawals', { amount: 50, channel: 'bank', recipient: '测试资料', request_key: 'bank-reject' }); await f.ok('admin', `/admin/withdrawals/${rejected.id}`, { action: 'reject' }); assert.equal((await f.account('buyer', 'cash')).available, 40000);
});

test('功能：佣金到期前不结算，取消冻结期后结算不重复', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { settlement_days: 1 }); const o = await f.buy(); await f.complete(o);
  assert.equal((await f.ok('admin', '/admin/commissions/settle', {})).count, 0);
  f.app.service.run("UPDATE commissions SET eligible_at='2020-01-01T00:00:00.000Z'"); assert.equal((await f.ok('admin', '/admin/commissions/settle', {})).count, 2);
  assert.equal((await f.ok('admin', '/admin/commissions/settle', {})).count, 0);
  assert.equal((await f.account('inviter', 'cash')).available, 50020);
});

test('功能：签到、创客预留与前后台分销同口径', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { signin_reward: 8, creator_enabled: true });
  const r = await f.ok('buyer', '/signin', {}); assert.equal(r.amount, 800);
  assert.equal((await f.ok('buyer', '/signin', {})).already, true);
  const user = await f.ok('inviter', '/referral'); const erp = await f.ok('admin', '/admin/referral/4'); assert.equal(user.total, 200800); assert.equal(erp.total, user.total);
});

test('功能：成交记录脱敏，部分退款更新净额，全退后移除', async t => {
  const f = await fixture(t); const o = await f.buy(); await f.complete(o);
  let trades = await f.ok('buyer', '/trades'); assert.equal(trades[0].buyer, '陈＊＊'); assert.equal(trades[0].goods, 20000); assert.ok(!JSON.stringify(trades).includes('13800000003'));
  const r = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 100, shipping: 0, service: 0, reason: '成交净额' }); await f.ok('merchant', `/refunds/${r.id}`, { action: 'approve' });
  trades = await f.ok('buyer', '/trades'); assert.equal(trades[0].goods, 10000);
  const rest = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 100, shipping: 10, service: 2, reason: '全退' }); await f.ok('merchant', `/refunds/${rest.id}`, { action: 'approve' }); assert.equal((await f.ok('buyer', '/trades')).length, 0);
});

test('功能：分页参数、空列表和外部渠道未接入结果明确', async t => {
  const f = await fixture(t); assert.equal((await f.ok('buyer', '/products?limit=2')).length, 2); assert.equal((await f.ok('buyer', '/products?offset=999')).length, 0);
  const fraction = await f.req('buyer', '/products?limit=2.5'); assert.notEqual(fraction.status, 500);
  await f.ok('admin','/admin/settings',{realname_mode:'gateway'});
  for (const path of ['/auth/wechat', '/realname']) assert.equal((await f.req('buyer', path, {})).status, 503);
  const before=await f.account('buyer','cash');assert.equal((await f.req('buyer','/withdrawals',{amount:10,channel:'wechat',request_key:'wechat-unavailable'})).status,503);assert.deepEqual(await f.account('buyer','cash'),before);assert.equal((await f.ok('buyer','/withdrawals')).length,0);
});

test('功能：退完商品后费用可继续售后，库存不会因退费用重复增加', async t => {
  const f = await fixture(t); const o = await f.buy();
  const goods = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 200, shipping: 0, service: 0, reason: '先处理商品' });
  await f.ok('merchant', `/refunds/${goods.id}`, { action: 'approve', restock: true, restock_quantity: 1 });
  assert.equal((await f.ok('buyer', '/orders'))[0].status, 'refunded');
  assert.equal((await f.account('merchant', 'cash')).available, 51000);
  const expenses = await f.ok('buyer', '/refunds', { order_id: o.id, goods: 0, shipping: 10, service: 2, reason: '补退费用' });
  assert.equal((await f.req('merchant', `/refunds/${expenses.id}`, { action: 'approve', restock: true, restock_quantity: 1 })).status, 400);
  assert.equal(f.app.service.one('SELECT stock FROM products WHERE id=1').stock, 2);
  await f.ok('merchant', `/refunds/${expenses.id}`, { action: 'approve', restock: false });
  assert.equal((await f.account('buyer', 'cash')).available, 50000);
  assert.equal((await f.account('merchant', 'cash')).available, 50000);
  assert.equal(f.app.service.one("SELECT available FROM wallets WHERE user_id=2 AND asset='cash'").available, 0);
  assert.equal(f.app.service.one('SELECT stock FROM products WHERE id=1').stock, 2);
});

test('功能：关闭审核不让停用分类待审商品绕过校验，修正分类后可重发', async t => {
  const f = await fixture(t); await f.ok('admin', '/admin/settings', { product_review: true });
  const p = await f.ok('merchant', '/manage/products', { title: '开关校验商品', category_id: 4, price: 10, stock: 1 });
  await f.ok('admin', '/admin/categories', { id: 4, parent_id: 1, name: '生活电器', enabled: false });
  await f.ok('admin', '/admin/settings', { product_review: false });
  assert.equal(f.app.service.one('SELECT status FROM products WHERE id=?', p.id).status, 'pending');
  const corrected = await f.ok('merchant', `/manage/products/${p.id}`, { title: '开关校验商品', category_id: 5, price: 10, stock: 1 });
  assert.equal(corrected.status, 'on');
});
