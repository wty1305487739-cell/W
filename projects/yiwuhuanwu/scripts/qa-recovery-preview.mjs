// 仅人工QA夹具。虚构旧账号、旧NOT NULL手机号结构和旧密码哈希只写/tmp，绝不输出恢复密钥。
import{createApplication}from'../server/index.mjs';
import{openDatabase,seedDemo}from'../server/db.mjs';
import{existsSync,mkdirSync,mkdtempSync}from'node:fs';import{join}from'node:path';import{tmpdir}from'node:os';
import{randomBytes,scryptSync}from'node:crypto';
const folder=process.env.QA_STORAGE_DIR||mkdtempSync(join(tmpdir(),'yiwu-recovery-qa-'));
if(!folder.startsWith('/tmp/yiwu-recovery-'))throw Error('QA仅写/tmp/yiwu-recovery-目录');mkdirSync(folder,{recursive:true});
const database=join(folder,'qa.sqlite');
if(!existsSync(database)){
  const db=openDatabase(database);seedDemo(db);
  const salt=randomBytes(16).toString('hex'),legacy=salt+':'+scryptSync('demo123456',salt,32).toString('hex');
  db.prepare("UPDATE users SET password=? WHERE role!='system'").run(legacy);
  const original=db.prepare("SELECT sql FROM sqlite_master WHERE name='users' AND type='table'").get().sql;
  const old=original.replace(/^CREATE TABLE users/i,'CREATE TABLE users_qa_legacy').replace(/phone TEXT UNIQUE/i,'phone TEXT NOT NULL UNIQUE');
  const cols=db.prepare('PRAGMA table_info(users)').all().map(c=>'"'+c.name+'"').join(',');
  db.exec('PRAGMA foreign_keys=OFF;BEGIN IMMEDIATE');db.exec(old);db.exec(`INSERT INTO users_qa_legacy(${cols}) SELECT ${cols} FROM users;DROP TABLE users;ALTER TABLE users_qa_legacy RENAME TO users;COMMIT;`);db.close();
}
const provider={capabilities:()=>({bank:true}),gateway:async()=>{throw Error('本QA不调用任何短信或实名网关');}};
const app=createApplication({database,demo:false,jobs:false,provider,dataKeyPath:join(folder,'key'),uploadsRoot:join(folder,'uploads')});
app.server.listen(3033,'127.0.0.1',()=>console.log(`恢复密钥人工QA：http://127.0.0.1:3033/client/preview /merchant/preview /erp；虚构旧账号密码demo123456；数据目录 ${folder}；不输出密钥。`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
