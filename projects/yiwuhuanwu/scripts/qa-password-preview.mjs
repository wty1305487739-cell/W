// 账号改版人工QA专用：虚构数据和旧字段迁移夹具只写/tmp，不接运营库，不运行短信或自动任务。
import {createApplication} from '../server/index.mjs';
import {openDatabase,seedDemo} from '../server/db.mjs';
import {mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const folder=mkdtempSync(join(tmpdir(),'yiwu-password-qa-'));
const database=join(folder,'qa.sqlite'),legacy=openDatabase(database);seedDemo(legacy);
legacy.exec("DROP INDEX users_email_unique; DROP INDEX users_username_unique; ALTER TABLE users DROP COLUMN email; ALTER TABLE users DROP COLUMN username;");
legacy.prepare("INSERT OR REPLACE INTO settings(key,value,updated_at) VALUES('erp_mfa','true',datetime('now'))").run();
legacy.prepare("UPDATE settings SET value=? WHERE key='support_contact'").run(JSON.stringify('人工QA管理员：qa-admin@example.test（虚构联系方式）'));
legacy.close();
const provider={capabilities:()=>({sms:true,bank:true}),gateway:async()=>{throw Error('本QA禁止发送短信');}};
const app=createApplication({database,demo:false,jobs:false,provider,dataKeyPath:join(folder,'key'),uploadsRoot:join(folder,'uploads')});
app.server.listen(3032,'127.0.0.1',()=>console.log('账号改版人工QA：http://127.0.0.1:3032/client/preview /merchant/preview /erp；虚构旧账号密码 demo123456；历史短信联合认证配置只作迁移夹具。'));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
