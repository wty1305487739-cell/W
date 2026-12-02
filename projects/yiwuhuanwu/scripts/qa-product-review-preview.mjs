// 仅为 Computer Use 人工审核流程提供隔离虚构环境，不执行功能测试。
import {createApplication} from '../server/index.mjs';
import {mkdtempSync} from 'node:fs';
import {join,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
const dir=process.env.QA_DIR?resolve(process.env.QA_DIR):mkdtempSync(join(tmpdir(),'yiwu-product-review-qa-'));
if(!dir.startsWith(resolve(tmpdir())+sep))throw new Error('QA_DIR必须位于临时目录');
const app=createApplication({database:join(dir,'qa.sqlite'),dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads'),demo:true,jobs:false});
app.server.listen(3036,'127.0.0.1',()=>console.log(`商品审核人工QA：http://127.0.0.1:3036/client/preview /merchant/preview /erp#product-reviews；虚构目录 ${dir}，PID ${process.pid}；不运行自动任务或测试脚本。`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});
process.on('SIGINT',stop);process.on('SIGTERM',stop);
