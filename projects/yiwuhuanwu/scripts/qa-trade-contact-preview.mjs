// /tmp虚构资料，用于Computer Use人工核对；不接真实支付或真实客户。
import {createApplication} from '../server/index.mjs';import{mkdtempSync}from'node:fs';import{join}from'node:path';import{tmpdir}from'node:os';
const dir=mkdtempSync(join(tmpdir(),'yiwu-trade-contact-qa-'));
const app=createApplication({database:join(dir,'qa.sqlite'),dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads'),demo:true,jobs:false});
const at=new Date().toISOString();
app.db.prepare("INSERT INTO addresses(user_id,name,phone,address,province,city,district,detail,is_default) VALUES(5,'虚构收货人','13800000003','虚构省 虚构市 虚构区 测试路1号','虚构省','虚构市','虚构区','测试路1号',1)").run();
app.db.prepare("INSERT INTO conversations(id,buyer_id,seller_id,product_id,channel,created_at,updated_at) VALUES(1,5,6,6,'seller',?,?)").run(at,at);
for(let i=0;i<53;i++){const mine=i%2===0;app.db.prepare('INSERT INTO conversation_messages(conversation_id,sender_id,sender_portal,body,request_key,created_at) VALUES(1,?,?,?,?,?)').run(mine?5:6,mine?'client':'merchant',`分页演示消息 ${i+1}`,`fixture-page-${i}`,new Date(Date.now()-3600000+i*1000).toISOString());}
app.db.prepare('UPDATE conversations SET last_message_id=53 WHERE id=1').run();
app.server.listen(3036,'127.0.0.1',()=>console.log(`商品/举报/会话人工QA：http://127.0.0.1:3036/client/preview /merchant/preview /erp；目录 ${dir}，仅虚构账号demo123456。`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
