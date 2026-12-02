// 恢复到新目录；不覆盖已有业务目录，不启动服务、不执行验证断言。
import{existsSync,mkdirSync,copyFileSync,cpSync,readFileSync,chmodSync}from'node:fs';import{resolve,join}from'node:path';
const[sourceArg,targetArg]=process.argv.slice(2);if(!sourceArg||!targetArg)throw Error('用法：node scripts/restore.mjs 备份目录 新恢复目录');const source=resolve(sourceArg),target=resolve(targetArg);
if(existsSync(target))throw Error('恢复目标已存在，请选择新的空目录；不会覆盖当前业务库');
const manifest=JSON.parse(readFileSync(join(source,'manifest.json'),'utf8'));for(const name of ['app.sqlite','recipient.key'])if(!existsSync(join(source,name)))throw Error('备份缺少数据库或对应资料密钥');
mkdirSync(target,{recursive:true,mode:0o700});for(const name of ['app.sqlite','recipient.key']){copyFileSync(join(source,name),join(target,name));chmodSync(join(target,name),0o600);}if(manifest.files.uploads)cpSync(join(source,'uploads'),join(target,'uploads'),{recursive:true});console.log(`已恢复文件至 ${target}；尚未切换生产服务。请按本次约定通过页面核对业务记录及加密资料。`);
