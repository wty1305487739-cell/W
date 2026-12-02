// Disposable UI test only. All funds and external channel responses are simulated.
import {createApplication} from '../server/index.mjs';
import {providers} from '../server/providers.mjs';
const provider=providers({}),base=provider.capabilities();
provider.appid='qa-wechat-app';provider.mchid='qa-wechat-merchant';
provider.capabilities=()=>({...base,wechat_withdrawal:true,alipay_withdrawal:true});
provider.transfer=async w=>({out_bill_no:`YWW${w.id}`,state:'WAIT_USER_CONFIRM',transfer_amount:w.amount,package_info:'QA-ONLY-NOT-A-REAL-PAYMENT'});
provider.transferStatus=async w=>({out_bill_no:`YWW${w.id}`,state:'SUCCESS',transfer_amount:w.amount,transfer_bill_no:`QA-WX-${w.id}`});
provider.alipayTransfer=async w=>({out_biz_no:`YWA${w.id}`,status:'SUCCESS',trans_amount:(w.amount/100).toFixed(2),order_id:`QA-ALIPAY-${w.id}`});
provider.alipayTransferStatus=provider.alipayTransfer;
const app=createApplication({database:':memory:',demo:true,jobs:false,provider});
app.service.run('INSERT INTO identities(user_id,appid,openid) VALUES(5,?,?)',provider.appid,'qa-buyer-openid');
const port=Number(process.env.QA_PORT||3004);app.server.listen(port,'127.0.0.1',()=>console.log(`仅本地内存模拟提现UI：http://127.0.0.1:${port}/client#wallet；不会发起真实打款，退出后丢弃。`));
const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
