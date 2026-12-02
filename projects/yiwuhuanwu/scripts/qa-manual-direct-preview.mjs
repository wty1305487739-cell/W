// 一次性内存QA，姓名、身份证、商品及订单均为虚构测试数据。
import {createApplication} from '../server/index.mjs';
import {realnames} from '../server/realnames.mjs';
import{mkdtempSync,rmSync}from'node:fs';import{tmpdir}from'node:os';import{join}from'node:path';
const dir=mkdtempSync(join(tmpdir(),'yiwu-manual-qa-'));
const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads')});
const s=app.service,user=id=>s.one('SELECT * FROM users WHERE id=?',id);
await realnames(s,{capabilities:()=>({realname:false})}).submit(user(4),{name:'虚构测试人',id_number:'000000000000000000'});
const p=s.saveProduct(user(4),{title:'个人直售测试咖啡杯',description:'虚构QA商品，用于核对个人发货和收入入口',category_id:4,price:12.5,shipping:3,stock:3,status:'on',condition:'九成新'},undefined,{personal:true});
s.checkout(user(5),{product_id:p.id,quantity:2,address:'虚构收件人 00000000000 临时QA测试地址',request_key:'qa-personal-order'});
app.server.listen(3031,'127.0.0.1',()=>console.log('仅内存QA：http://127.0.0.1:3031/client/preview 和 /erp#realnames；停止后丢弃。'));
const stop=()=>app.server.close(()=>{app.db.close();rmSync(dir,{recursive:true,force:true});process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
