// 仅虚构资料/tmp人工QA，不修改3017业务库，不调用短信或邮件。
import{createApplication}from'../server/index.mjs';import{mkdtempSync}from'node:fs';import{join}from'node:path';import{tmpdir}from'node:os';
const dir=mkdtempSync(join(tmpdir(),'yiwu-account-controls-qa-'));
const app=createApplication({database:join(dir,'qa.sqlite'),dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads'),demo:true,jobs:false});
app.server.listen(3036,'127.0.0.1',()=>console.log('账号控制人工QA：http://127.0.0.1:3036/client/preview /merchant/preview /erp；虚构旧账号密码demo123456；目录 '+dir+'。不输出临时密码或恢复密钥。'));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
