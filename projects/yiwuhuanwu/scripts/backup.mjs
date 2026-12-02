// 文件备份动作。源库只读；恢复验证另行执行，不在本脚本中伪装成已验收。
import{DatabaseSync,backup}from'node:sqlite';import{mkdirSync,copyFileSync,existsSync,cpSync,writeFileSync,chmodSync}from'node:fs';import{resolve,join}from'node:path';import{fileURLToPath}from'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));if(existsSync(join(root,'.env')))process.loadEnvFile(join(root,'.env'));
const source=resolve(process.env.DB_PATH||join(root,'data/app.sqlite')),key=resolve(process.env.DATA_KEY_PATH||join(root,'data/recipient.key')),uploads=resolve(process.env.UPLOADS_PATH||join(root,'public/uploads')),target=resolve(process.env.BACKUP_DIR||join(root,'backups'),new Date().toISOString().replace(/[:.]/g,'-'));
if(!existsSync(key))throw Error('备份未开始：找不到当前数据库对应的资料密钥');mkdirSync(target,{recursive:true,mode:0o700});const db=new DatabaseSync(source,{readOnly:true});
try{await backup(db,join(target,'app.sqlite'));}finally{db.close();}
chmodSync(join(target,'app.sqlite'),0o600);copyFileSync(key,join(target,'recipient.key'));chmodSync(join(target,'recipient.key'),0o600);
if(existsSync(uploads))cpSync(uploads,join(target,'uploads'),{recursive:true});
writeFileSync(join(target,'manifest.json'),JSON.stringify({created_at:new Date().toISOString(),database:source,key_source:key,uploads_source:uploads,files:{database:'app.sqlite',key:'recipient.key',uploads:existsSync(uploads)?'uploads':null},scope:'数据库、对应加密密钥与上传文件；本脚本不验证生产切换'},null,2),{mode:0o600});
console.log(`备份完成：${target}。使用当前DB_PATH、DATA_KEY_PATH、UPLOADS_PATH，未切换或修改源业务库。`);
