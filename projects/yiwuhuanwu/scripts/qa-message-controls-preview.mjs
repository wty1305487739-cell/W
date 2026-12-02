// Disposable fixtures for manual Computer Use checks; never open the business DB.
import {createApplication} from '../server/index.mjs';
import {mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const dir=mkdtempSync(join(tmpdir(),'yiwu-message-controls-qa-'));
const app=createApplication({database:join(dir,'qa.sqlite'),dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads'),demo:true,jobs:false});
const types=['account','product','order',''];
const insert=app.db.prepare('INSERT INTO messages(user_id,title,body,related_type,ref,seen,created_at) VALUES(?,?,?,?,?,?,?)');
const now=new Date().toISOString();
for(let i=0;i<65;i++)insert.run(5,`批量已读演示消息 ${i+1}`,'仅用于分页、分类和一键已读人工核对的虚构消息。',types[i%types.length],`qa-message-controls-client-${i}`,i<5?1:0,now);
for(const [id,count,name] of [[4,3,'另一个用户'],[6,4,'商家'],[3,3,'ERP']])for(let i=0;i<count;i++)insert.run(id,`${name}未读演示消息 ${i+1}`,'用于核对账号隔离的虚构消息。','account',`qa-message-controls-${id}-${i}`,0,now);
app.server.listen(3036,'127.0.0.1',()=>console.log(`消息与看图人工QA：http://127.0.0.1:3036/client/preview /merchant/preview /erp；虚构资料目录 ${dir}。用户5有65条消息（60条未读）；其他账号未读保留用于隔离核对。`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
