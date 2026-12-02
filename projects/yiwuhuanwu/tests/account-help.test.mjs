// 回归源码：本轮未运行命令功能测试，实际验收通过Computer Use页面点击。
import{test}from'node:test';import assert from'node:assert/strict';import{openDatabase,seedDemo}from'../server/db.mjs';import{service}from'../server/service.mjs';import{accountHelp}from'../server/account-help.mjs';
function fixture(t){const db=openDatabase(':memory:');seedDemo(db);t.after(()=>db.close());const s=service(db),help=accountHelp(s,{send:async()=>({ok:true})});async function req(path,method='GET',data={},cookie='',u=null,portal='client'){let result;await help.route({path,method,data,portal,u,q:{},req:{clientIP:'qa',headers:{cookie}},send:(body,status=200,headers={})=>result={body,status,headers}});return result;}return{s,req};}
test('未登录留言只凭本人HttpOnly访客凭据读取，知道邮箱不能读对话',async t=>{
 const f=fixture(t),r=await f.req('/api/auth/support','POST',{email:'visitor@example.test',message:'申请帮助'});const cookie=r.headers['Set-Cookie'].split(';')[0];
 assert.match(r.headers['Set-Cookie'],/HttpOnly; SameSite=Lax/);assert.equal((await f.req('/api/auth/support')).body.thread,null);
 assert.equal((await f.req('/api/auth/support','GET',{},cookie)).body.messages[0].body,'申请帮助');
 assert.ok(!JSON.stringify(f.s.all('SELECT * FROM account_help_threads')).includes(cookie.split('=')[1]));
});
test('ERP回复仅平台管理员可操作，留言中的恢复凭据会被隐藏',async t=>{
 const f=fixture(t),r=await f.req('/api/auth/support','POST',{email:'visitor@example.test',message:'遗失 '+('YW-'+'a'.repeat(43))});const cookie=r.headers['Set-Cookie'].split(';')[0],id=r.body.thread_id;
 await assert.rejects(f.req(`/api/admin/account-help/${id}`,'POST',{reply:'收到'},'',{id:4,role:'user',staff_role:'support'},'erp'),{status:403});
 await f.req(`/api/admin/account-help/${id}`,'POST',{reply:'已收到申请'},'',{id:3,role:'admin'},'erp');
 const thread=(await f.req('/api/auth/support','GET',{},cookie)).body;assert.equal(thread.thread.status,'replied');assert.equal(thread.messages.at(-1).body,'已收到申请');assert.ok(thread.messages[0].body.includes('[凭据已隐藏]'));
});
test('临时密码仅本申请访客领取一次，列表不返回密码原文',async t=>{
 const f=fixture(t),created=await f.req('/api/auth/support','POST',{account:'13800000002',message:'请求管理员帮助'}),cookie=created.headers['Set-Cookie'].split(';')[0],id=created.body.thread_id;
 const message=Number(f.s.run("INSERT INTO account_help_messages(thread_id,sender,body,secret,credential_user_id,created_at) VALUES(?,'admin','已重置',?,4,datetime('now'))",id,f.s.encrypt('TemporaryPassword123')).lastInsertRowid);
 assert.ok(!JSON.stringify((await f.req('/api/auth/support','GET',{},cookie)).body).includes('TemporaryPassword123'));
 await assert.rejects(f.req('/api/auth/support/password','POST',{message_id:message}));
 assert.equal((await f.req('/api/auth/support/password','POST',{message_id:message},cookie)).body.password,'TemporaryPassword123');
 await assert.rejects(f.req('/api/auth/support/password','POST',{message_id:message},cookie));
});
