// 与原预览共用业务数据库。默认不重复调度；仅在没有其他任务进程时设置 PREVIEW_JOBS=1。
import {createApplication} from '../server/index.mjs';
const jobs=process.env.PREVIEW_JOBS==='1';
const app=createApplication({jobs});
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||3013);
app.server.listen(port,host,()=>console.log(`V0.14.0 红白商城与搜索动效预览：http://${host}:${port}\n独立入口：/client /merchant /erp\n${jobs?'本进程启用自动任务。':'本进程不重复运行自动任务。'}`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
