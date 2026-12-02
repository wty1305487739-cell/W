// 一次性内存环境，实名与电子提现均为本地模拟，不接触用户业务库和真实渠道。
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApplication } from '../server/index.mjs';
const directory=mkdtempSync(join(tmpdir(),'yiwu-member-qa-'));
const provider={appid:'qa-member-app',mchid:'qa-member-mch',capabilities:()=>({bank:true,realname:true,wechat_withdrawal:true,alipay_withdrawal:true}),gateway:async(kind,data)=>({matched:!data.name.includes('不匹配'),message:data.name.includes('不匹配')?'虚构测试资料不匹配':''}),transfer:async w=>({out_bill_no:`YWW${w.id}`,state:'WAIT_USER_CONFIRM',transfer_amount:w.amount}),transferStatus:async w=>({out_bill_no:`YWW${w.id}`,state:'SUCCESS',transfer_amount:w.amount}),alipayTransfer:async w=>({out_biz_no:`YWA${w.id}`,status:'DEALING',trans_amount:(w.amount/100).toFixed(2)}),alipayTransferStatus:async w=>({out_biz_no:`YWA${w.id}`,status:'SUCCESS',trans_amount:(w.amount/100).toFixed(2)})};
const app=createApplication({database:':memory:',demo:true,provider,jobs:false,dataKeyPath:join(directory,'key'),uploadsRoot:join(directory,'uploads')}),s=app.service;
const buyer=s.one('SELECT * FROM users WHERE id=5'),merchant=s.one('SELECT * FROM users WHERE id=6');
const order=s.checkout(buyer,{product_id:1,address:'QA 虚构收货人及测试地址',request_key:'member-qa-order'});
s.run("UPDATE orders SET status='shipped' WHERE id=?",order.id);s.completeOrder(buyer,order.id);
s.run("INSERT INTO identities(user_id,appid,openid) VALUES(6,'qa-member-app','qa-only-openid')");
app.server.listen(Number(process.env.QA_PORT||3010),'127.0.0.1',()=>console.log(`一次性个人中心 QA：http://127.0.0.1:${process.env.QA_PORT||3010}/merchant#wallet；所有渠道均为模拟，关闭后数据丢弃。`));
const stop=()=>app.server.close(()=>{app.db.close();rmSync(directory,{recursive:true,force:true});process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
