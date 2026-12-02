// 本轮改版专用的可丢弃内存数据，退出进程后测试交易不会保留。
import {createApplication} from '../server/index.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const folder=mkdtempSync(join(tmpdir(),'yiwu-design-qa-'));
const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(folder,'key'),uploadsRoot:join(folder,'uploads')});
const s=app.service,buyer=s.one('SELECT * FROM users WHERE id=5'),merchant=s.one('SELECT * FROM users WHERE id=6'),admin=s.one('SELECT * FROM users WHERE id=3');
for(let i=0;i<24;i++)s.saveProduct(merchant,{title:`体验查找商品 ${String(i+1).padStart(2,'0')}`,category_id:4,price:1,shipping:0,stock:10,description:'独立测试环境中的查找样本',condition:'九成新'});
s.run('UPDATE products SET stock=20 WHERE id=6');
s.run('UPDATE products SET condition=? WHERE id IN (1,6)','九成新');
s.run('INSERT INTO addresses(user_id,name,phone,address,province,city,district,detail,is_default) VALUES(?,?,?,?,?,?,?,?,1)',5,'虚构收货人','13800000003','上海市 徐汇区 测试路88号','上海市','上海市','徐汇区','测试路88号');
const main=s.checkout(buyer,{product_id:6,quantity:2,address:'虚构收货人 13800000003 上海市徐汇区测试路88号',request_key:'qa-main-order'});
for(let i=0;i<19;i++){
 const o=s.checkout(buyer,{product_id:7+i%24,quantity:1,address:`虚构收货人 13800000003 测试路${i+1}号`,request_key:`qa-orders-${i}`});
 if(i%3!==0){s.run("UPDATE orders SET status='shipped',logistics=? WHERE id=?",'虚构物流 QA-'+o.id,o.id);if(i%3===2)s.completeOrder(buyer,o.id);}
}
const other=s.one('SELECT * FROM users WHERE id=4');
const platformCoffee=s.saveProduct(admin,{title:'手冲咖啡套装',category_id:4,price:180,shipping:10,stock:5,condition:'九成新',description:'平台自营履约的独立QA商品'});
s.checkout(other,{product_id:2,quantity:1,address:'虚构收货人 测试路66号 13800000002',request_key:'qa-platform-speaker'});
s.checkout(other,{product_id:platformCoffee.id,quantity:1,address:'虚构收货人 测试路88号 13800000002',request_key:'qa-platform-coffee'});
for(const[title,price,image]of [['手冲咖啡套装',150,''],['复古电饭煲',260,'']])s.run('INSERT INTO offers(user_id,category_id,title,description,price,quantity,image,created_at) VALUES(?,?,?,?,?,?,?,?)',5,4,title,'独立QA收购样本',price*100,1,image,new Date().toISOString());
const batch=s.batchCreate(admin,{name:'十月好物收购',budget:50000,price_cap:1000,manual:true,source:'new'});
const last=s.one('SELECT id FROM acquisitions ORDER BY id DESC LIMIT 1');s.acquisitionAction(admin,last.id,{action:'verify'});s.acquisitionAction(buyer,last.id,{action:'confirm'});
const port=Number(process.env.PORT||3011);app.server.listen(port,'127.0.0.1',()=>console.log(`独立改版QA：http://127.0.0.1:${port}\n31件商品，22笔订单（含2笔自营），2个收购任务；内存库，非实际运营数据。主售后测试订单#${main.id}，批次#${batch.id}`));
const stop=signal=>{console.log('独立QA停止：'+signal);app.server.close(()=>{app.db.close();rmSync(folder,{recursive:true,force:true});process.exit(0);});};process.on('SIGINT',stop);process.on('SIGTERM',stop);
