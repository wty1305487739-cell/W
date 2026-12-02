import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createApplication } from '../server/index.mjs';

async function fixture(t) {
  const app = createApplication({ database: ':memory:', demo: true, jobs: false });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => app.server.close(resolve)); app.db.close(); });
  const origin = `http://127.0.0.1:${app.server.address().port}`;
  async function request(portal, path, data, cookie = '') {
    const response = await fetch(`${origin}/api/${portal}${path}`, {
      method: data === undefined ? 'GET' : 'POST',
      headers: { Cookie: cookie, 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data)
    });
    return { status: response.status, data: await response.json(), cookie: response.headers.get('set-cookie') };
  }
  async function login(portal, phone) {
    const result = await request(portal, '/login', { phone, password: 'demo123456' });
    assert.equal(result.status, 200);
    assert.match(result.cookie, new RegExp(`^yiwu_${portal}=.+; Path=/api/${portal};`));
    return result.cookie.split(';')[0];
  }
  return { app, origin, request, login };
}

test('分端：三端独立入口，ERP预览进入电脑端，客户与商家使用手机预览', async t => {
  const f = await fixture(t);
  for (const [portal, name] of [['client','客户端'],['merchant','商家端'],['erp','ERP 后台']]) {
    const response = await fetch(`${f.origin}/${portal}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(`<title>易物 · ${name}</title>`));
    assert.ok(html.includes(`src="/${portal}/entry.js"`));
    const entry = await (await fetch(`${f.origin}/${portal}/entry.js`)).text();
    assert.ok(entry.includes(`startApp('${portal}')`));
    const preview = await (await fetch(`${f.origin}/${portal}/preview`)).text();
    assert.ok(preview.includes(portal==='erp'?`src="/erp/entry.js"`:`src="/${portal}"`));
    for (const other of ['client','merchant','erp'].filter(p => p !== portal)) assert.ok(!preview.includes(`href="/${other}"`));
  }
  const oldPreview = await fetch(`${f.origin}/mobile-preview.html`, { redirect: 'manual' });
  assert.equal(oldPreview.headers.get('location'), '/client/preview');
});

test('分端：任一端登录均不会让其他端自动登录，复制并改名令牌也不能串用', async t => {
  const f = await fixture(t);
  for (const [portal, phone] of [['client','13800000001'],['merchant','13800000004'],['erp','13800000001']]) {
    const cookie = await f.login(portal, phone);
    assert.ok((await f.request(portal, '/bootstrap', undefined, cookie)).data.user);
    for (const other of ['client','merchant','erp'].filter(p => p !== portal)) {
      assert.equal((await f.request(other, '/bootstrap', undefined, cookie)).data.user, null);
      const renamed = cookie.replace(`yiwu_${portal}=`, `yiwu_${other}=`);
      assert.equal((await f.request(other, '/bootstrap', undefined, renamed)).data.user, null);
    }
  }
});

test('分端：运营账号登录客户端只获得个人身份，ERP 必须再登录', async t => {
  const f = await fixture(t), clientCookie = await f.login('client', '13800000001');
  const profile = (await f.request('client', '/bootstrap', undefined, clientCookie)).data.user;
  assert.equal(profile.role, 'user'); assert.equal(profile.staff_role, ''); assert.deepEqual(profile.permissions, []);
  assert.equal((await f.request('client', '/admin/settings', undefined, clientCookie)).status, 403);
  assert.equal((await f.request('erp', '/admin/settings', undefined, clientCookie)).status, 401);
  const erpCookie = await f.login('erp', '13800000001');
  assert.equal((await f.request('erp', '/admin/settings', undefined, erpCookie)).status, 200);
  assert.equal((await f.request('client', '/admin/settings', undefined, `${clientCookie}; ${erpCookie}`)).status, 403);
});

test('分端：普通账号不能登录 ERP 或商家端，后台不提供用户注册，未接短信渠道不能短信登录', async t => {
  const f = await fixture(t), before = f.app.service.one('SELECT COUNT(*) n FROM users').n;
  for (const portal of ['merchant','erp']) {
    const result = await f.request(portal, '/login', { phone:'13800000003', password:'demo123456' });
    assert.equal(result.status, 401); assert.equal(result.cookie, null);
    assert.equal((await f.request(portal, '/register', { phone:'13911110000', password:'test123456', name:'不应注册' })).status, 403);
    assert.equal((await f.request(portal, '/auth/sms', {})).status, 410);
  }
  assert.equal(f.app.service.one('SELECT COUNT(*) n FROM users').n, before);
});

test('分端：同一商家账号在客户端仍需另行登录，个人会话不能管理商品或发货', async t => {
  const f = await fixture(t), clientCookie = await f.login('client', '13800000004');
  assert.equal((await f.request('client', '/manage/products', undefined, clientCookie)).status, 403);
  assert.equal((await f.request('client', '/orders?manage=1', undefined, clientCookie)).status, 403);
  assert.equal((await f.request('client', '/orders/1/ship', { logistics:'测试' }, clientCookie)).status, 403);
  const merchantCookie = await f.login('merchant', '13800000004');
  assert.equal((await f.request('merchant', '/manage/products', undefined, merchantCookie)).status, 200);
  assert.equal((await f.request('merchant', '/admin/settings', undefined, merchantCookie)).status, 403);
});

test('分端：三端同时登录可保持不同账号，退出一个端只删除该端会话', async t => {
  const f = await fixture(t);
  const client = await f.login('client', '13800000003'), merchant = await f.login('merchant', '13800000004'), erp = await f.login('erp', '13800000001');
  const cookies = `${client}; ${merchant}; ${erp}`;
  for (const [portal, id] of [['client',5],['merchant',6],['erp',3]]) assert.equal((await f.request(portal, '/bootstrap', undefined, cookies)).data.user.id, id);
  const logout = await f.request('erp', '/logout', {}, cookies);
  assert.match(logout.cookie, /^yiwu_erp=; Path=\/api\/erp;.*Max-Age=0/);
  assert.equal((await f.request('erp', '/bootstrap', undefined, cookies)).data.user, null);
  assert.equal((await f.request('client', '/bootstrap', undefined, cookies)).data.user.id, 5);
  assert.equal((await f.request('merchant', '/bootstrap', undefined, cookies)).data.user.id, 6);
  await f.request('client', '/logout', {}, cookies);
  assert.equal((await f.request('merchant', '/bootstrap', undefined, cookies)).data.user.id, 6);
});

test('分端：某端过期、商家停用均不会注销其他端，也不会继续保留停用商家权限', async t => {
  const f = await fixture(t), client = await f.login('client', '13800000004'), merchant = await f.login('merchant', '13800000004');
  f.app.service.run("UPDATE sessions SET expires_at='2020-01-01T00:00:00Z' WHERE portal='merchant'");
  assert.equal((await f.request('merchant', '/manage/products', undefined, merchant)).status, 401);
  assert.equal((await f.request('client', '/bootstrap', undefined, client)).data.user.id, 6);
  const fresh = await f.login('merchant', '13800000004');
  f.app.service.run("UPDATE users SET merchant_status='disabled' WHERE id=6");
  assert.equal((await f.request('merchant', '/bootstrap', undefined, fresh)).data.user, null);
  assert.equal((await f.request('merchant', '/manage/products', undefined, fresh)).status, 401);
  assert.equal((await f.request('client', '/bootstrap', undefined, client)).data.user.id, 6);
});

test('分端：旧版共享登录失效，旧后台接口不能绕过新的独立入口', async t => {
  const f = await fixture(t), token = 'legacy-admin-session';
  f.app.service.run('INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)', createHash('sha256').update(token).digest('hex'), 3, new Date(Date.now()+60000).toISOString());
  for (const portal of ['client','merchant','erp']) {
    assert.equal((await f.request(portal, '/bootstrap', undefined, `session=${token}; yiwu_${portal}=${token}`)).data.user, null);
  }
  for (const path of ['/api/bootstrap','/api/admin/settings','/api/login']) assert.equal((await fetch(f.origin+path)).status, 404);
});
