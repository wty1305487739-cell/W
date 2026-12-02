// 预览更新时保留原服务，共用同一业务库；到期任务由原3006服务继续处理，避免启动第二个任务调度器。
import { createApplication } from '../server/index.mjs';
const app=createApplication({jobs:false});
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||3008);
app.server.listen(port,host,()=>console.log(`个人中心新版预览：http://${host}:${port}\n沿用原业务数据库；本进程不重复启动定时任务。`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
