// 仅为 Computer Use 人工核对创建/tmp虚构数据，不接触业务库。
import {createApplication} from '../server/index.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';import {tmpdir} from 'node:os';
const dir=mkdtempSync(join(tmpdir(),'yiwu-account-ban-qa-'));
const app=createApplication({database:join(dir,'qa.sqlite'),dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads'),demo:true,jobs:false});
const at=new Date().toISOString(),password=app.db.prepare('SELECT password FROM users WHERE id=3').get().password;
app.db.prepare("INSERT INTO users(id,phone,name,username,password,role,staff_role,created_at) VALUES(7,'13800000005','封禁核对客服','qa_support',?,'user','support',?)").run(password,at);
app.db.prepare("INSERT INTO products(id,seller_id,category_id,title,description,price,stock,status,kind,created_at) VALUES(7,5,4,'封禁核对个人商品','仅人工验证封禁及解封后不自动上架',10000,1,'on','personal',?)").run(at);
app.db.prepare("INSERT INTO orders(buyer_id,seller_id,product_id,title,quantity,goods,shipping,service,rule,status,address,request_key,created_at,completed_at) VALUES(5,6,1,'封禁核对历史订单',1,20000,1000,200,'{}','completed','虚构测试地址','ban-qa-order',?,?)").run(at,at);
const snapshot={wallets:app.db.prepare('SELECT * FROM wallets ORDER BY user_id,asset').all(),orders:app.db.prepare('SELECT * FROM orders ORDER BY id').all()};
writeFileSync(join(dir,'before.json'),JSON.stringify(snapshot));
app.server.listen(3036,'127.0.0.1',()=>console.log(`账号封禁人工QA：http://127.0.0.1:3036/client/preview /merchant/preview /erp；虚构目录 ${dir}。默认demo123456；客服账号qa_support。`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
