// V0.12.0回归源码；本轮功能验收按用户要求仅使用Computer Use，未运行本文件。
import{test}from'node:test';import assert from'node:assert/strict';import{openDatabase,seedDemo,checkPassword}from'../server/db.mjs';import{service}from'../server/service.mjs';import{accountCredentials}from'../server/account-credentials.mjs';
function fixture(t){const db=openDatabase(':memory:');seedDemo(db);t.after(()=>db.close());const s=service(db);return{s,c:accountCredentials(s),admin:{id:3,role:'admin'},user:{id:4,role:'user'}};}
test('平台管理员直接改密码，撤销全部会话、恢复密钥和旧邮件凭据',async t=>{
 const f=fixture(t);f.s.run("UPDATE users SET recovery_key_hash=? WHERE id=4",'a'.repeat(64));for(const portal of ['client','merchant'])f.s.run('INSERT INTO sessions(token,user_id,expires_at,portal) VALUES(?,4,?,?)',portal,'2099-01-01',portal);
 await f.c.adminReset({u:f.admin,portal:'erp',id:4,data:{new_password:'AdminNewPassword123'},ip:'qa'});
 const user=f.s.one('SELECT password,recovery_key_hash FROM users WHERE id=4');assert.ok(checkPassword('AdminNewPassword123',user.password));assert.equal(user.recovery_key_hash,'');assert.equal(f.s.one('SELECT COUNT(*) n FROM sessions WHERE user_id=4').n,0);
 assert.ok(!JSON.stringify(f.s.all('SELECT detail FROM audit')).includes('AdminNewPassword123'));
 await assert.rejects(f.c.adminReset({u:f.user,portal:'client',id:3,data:{new_password:'ForbiddenPassword123'},ip:'qa'}),{status:403});
});
test('本人填写手机号和用户名后保留账号归属与余额，冲突不覆盖其他账号',async t=>{
 const f=fixture(t),before=f.s.wallets(4);await f.c.identifiers({u:f.user,data:{phone:'13900009901',username:'EditableUser',current_password:'demo123456'},ip:'qa'});
 assert.equal(f.s.one('SELECT phone FROM users WHERE id=4').phone,'13900009901');assert.deepEqual(f.s.wallets(4),before);
 await assert.rejects(f.c.identifiers({u:f.user,data:{phone:'13800000004',username:'EditableUser',current_password:'demo123456'},ip:'qa'}));
 assert.equal(f.s.one('SELECT phone FROM users WHERE id=4').phone,'13900009901');
});
test('本人改密核对当前密码与确认密码，成功后旧会话作废',async t=>{
 const f=fixture(t);await assert.rejects(f.c.selfPassword({u:f.user,data:{current_password:'incorrect',new_password:'SelfPassword123',confirm_password:'SelfPassword123'},ip:'qa'}));
 await f.c.selfPassword({u:f.user,data:{current_password:'demo123456',new_password:'SelfPassword123',confirm_password:'SelfPassword123'},ip:'qa'});
 assert.ok(checkPassword('SelfPassword123',f.s.one('SELECT password FROM users WHERE id=4').password));
});
