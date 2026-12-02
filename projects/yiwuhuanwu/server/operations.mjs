import {incomeSummary} from './income-summary.mjs';
import { randomBytes } from 'node:crypto';
import { cents,must,BusinessError,mask } from './service.mjs';
import {permissionCatalog} from './upgrade.mjs';
import { now,day } from './db.mjs';
import { shippingAddress, bankDetails, bankFromSecret, bankLabel } from './contact-details.mjs';

const rootActor={id:1,role:'admin'};
const oauthCookie=(state,portal='client',clear=false)=>`yiwu_wechat_state_${portal}=${state}; Path=/api/${portal}/auth/wechat; HttpOnly; SameSite=Lax; Max-Age=${clear?0:600}${process.env.COOKIE_SECURE==='1'||process.env.NODE_ENV==='production'?'; Secure':''}`;
export function operations(s,p){
  const {one,all,run,tx}=s;
  const page=q=>[s.page(q).limit,s.page(q).offset];
  const boundary=(v,end=false)=>{must(/^\d{4}-\d{2}-\d{2}$/.test(v),'日期格式应为年-月-日');const d=new Date(`${v}T00:00:00+08:00`);must(Number.isFinite(+d),'日期不正确');return new Date(+d+(end?86400000:0)).toISOString();};
  const filters=(q,owner,alias='l')=>{let where=owner===undefined?'1=1':`${alias}.user_id=?`;const args=owner===undefined?[]:[owner];for(const [key,col]of [['asset','asset'],['ref','ref'],['kind','kind']])if(q[key]){where+=` AND ${alias}.${col}=?`;args.push(q[key]);}if(q.user&&owner===undefined){where+=` AND ${alias}.user_id=?`;args.push(Number(q.user));}if(q.from){where+=` AND ${alias}.created_at>=?`;args.push(boundary(q.from));}if(q.to){where+=` AND ${alias}.created_at<?`;args.push(boundary(q.to,true));}return{where,args};};
  function ledger(u,q,admin=false){if(admin)s.requirePermission(u,'reconcile');const f=filters(q,admin?undefined:u.id);return all(`SELECT l.*,u.name FROM ledger l JOIN users u ON u.id=l.user_id WHERE ${f.where} ORDER BY ${q.from||q.to?'l.created_at DESC,l.id DESC':'l.id DESC'} LIMIT ? OFFSET ?`,...f.args,...page(q));}
  function withdrawalList(u,q,admin=false){if(admin)must(s.can(u,'withdraw_review')||s.can(u,'withdraw_pay'),'没有提现管理权限',403);let where=admin?'1=1':'w.user_id=?',args=admin?[]:[u.id];if(q.status){where+=' AND w.status=?';args.push(q.status);}if(q.from){where+=' AND w.created_at>=?';args.push(boundary(q.from));}if(q.to){where+=' AND w.created_at<?';args.push(boundary(q.to,true));}return all(`SELECT w.id,w.user_id,u.name,w.amount,w.fee,w.channel,w.recipient,w.status,w.note,w.voucher,w.created_at,w.updated_at,w.channel_status,w.channel_ref,w.channel_transaction_id,w.paid_at,w.paid_amount FROM withdrawals w JOIN users u ON u.id=w.user_id WHERE ${where} ORDER BY w.id DESC LIMIT ? OFFSET ?`,...args,...page(q));}
  function reconciliation(u,q){s.requirePermission(u,'reconcile');const from=boundary(q.from||day()),to=boundary(q.to||q.from||day(),true),owner=Number(q.user)||null;return all(`SELECT w.user_id,u.name,w.asset,
    COALESCE((SELECT balance+frozen FROM ledger WHERE user_id=w.user_id AND asset=w.asset AND created_at<? ORDER BY created_at DESC,id DESC LIMIT 1),0) opening,
    (SELECT json_object('movement',COALESCE(SUM(amount+frozen_delta),0),'income',COALESCE(SUM(CASE WHEN amount+frozen_delta>0 THEN amount+frozen_delta ELSE 0 END),0),'outgoing',COALESCE(SUM(CASE WHEN amount+frozen_delta<0 THEN -(amount+frozen_delta) ELSE 0 END),0),'frozen_change',COALESCE(SUM(frozen_delta),0)) FROM ledger WHERE user_id=w.user_id AND asset=w.asset AND created_at>=? AND created_at<?) period,
    COALESCE((SELECT balance FROM ledger WHERE user_id=w.user_id AND asset=w.asset AND created_at<? ORDER BY created_at DESC,id DESC LIMIT 1),0) available,
    COALESCE((SELECT frozen FROM ledger WHERE user_id=w.user_id AND asset=w.asset AND created_at<? ORDER BY created_at DESC,id DESC LIMIT 1),0) frozen,
    w.available current_available,w.frozen current_frozen,
    w.available+w.frozen-COALESCE((SELECT balance+frozen FROM ledger WHERE user_id=w.user_id AND asset=w.asset ORDER BY id DESC LIMIT 1),0) difference
    FROM wallets w JOIN users u ON u.id=w.user_id WHERE (? IS NULL OR w.user_id=?) AND (?='' OR w.asset=?) ORDER BY w.user_id,w.asset LIMIT ? OFFSET ?`,from,from,to,to,to,owner,owner,q.asset||'',q.asset||'',...page(q)).map(r=>{const period=JSON.parse(r.period),result={...r,...period,period_difference:r.available+r.frozen-r.opening-period.movement};delete result.period;return result;});}
  function income(u,q){s.requireMerchant(u);const f={where:'seller_id=?',args:[u.id]};if(q.from){f.where+=' AND created_at>=?';f.args.push(boundary(q.from));}if(q.to){f.where+=' AND created_at<?';f.args.push(boundary(q.to,true));}
    const summary=incomeSummary(s,f.where,f.args);
    return{summary,orders:all(`SELECT id,title,status,goods,shipping,refunded_goods,refunded_shipping,goods_settled,shipping_settled,settlement_due_at,settled_at,created_at FROM orders WHERE ${f.where} ORDER BY id DESC LIMIT ? OFFSET ?`,...f.args,...page(q))};
  }
  function job(kind,ref,fn){try{const value=fn();run("INSERT INTO job_runs(kind,ref,status,detail,created_at) VALUES(?,?,'completed',?,?)",kind,String(ref),JSON.stringify(value||{}),now());return value;}catch(e){run("INSERT INTO job_runs(kind,ref,status,detail,created_at) VALUES(?,?,'failed',?,?)",kind,String(ref),e.message,now());return{error:e.message};}}
  async function syncPayment(id){const o=one('SELECT * FROM orders WHERE id=?',id);must(o?.payment_method==='wechat','不是微信支付订单');const result=await p.paymentStatus(o);must((!result.mchid||result.mchid===p.mchid)&&(!result.appid||result.appid===p.appid),'支付主体不一致');if(result.trade_state==='SUCCESS')return s.confirmPayment(id,result);if(['CLOSED','REVOKED'].includes(result.trade_state)&&o.status==='unpaid')return s.closeOrder(id);return{...o,channel_state:result.trade_state};}
  async function closePayment(id){let o=one('SELECT * FROM orders WHERE id=?',id);if(o.status!=='unpaid')return o;const result=await p.paymentStatus(o);must((!result.mchid||result.mchid===p.mchid)&&(!result.appid||result.appid===p.appid),'支付主体不一致');if(result.trade_state==='SUCCESS')return s.confirmPayment(id,result);if(!['CLOSED','REVOKED'].includes(result.trade_state))await p.closePayment(o);return s.closeOrder(id);}
  async function createOrder(u,data,ip,insideWechat=false){const o=s.checkout(u,data);if(o.status!=='unpaid')return o;try{return{...o,payment:await p.createPayment(o,{openid:insideWechat?one('SELECT openid FROM identities WHERE user_id=? AND appid=?',u.id,p.appid)?.openid:undefined,ip})};}catch(e){run('UPDATE orders SET payment_note=? WHERE id=?',e.message,o.id);throw new BusinessError(`订单已创建，支付结果待核对：${e.message}。可在订单页重试或查单。`,502);}}
  const withdrawalRef=w=>`${w.channel==='alipay'?'YWA':'YWW'}${w.id}`;
  function withdrawalResult(w,result){
    if(w.channel==='alipay')result={...result,out_bill_no:result.out_biz_no,transfer_amount:result.trans_amount===undefined?undefined:cents(result.trans_amount),state:result.status,fail_reason:result.fail_reason||result.sub_msg};
    must(result.out_bill_no===withdrawalRef(w),'提现渠道单号不一致');
    if(result.transfer_amount!==undefined)must(result.transfer_amount===w.amount,'提现渠道金额不一致');
    return tx(()=>{
      const latest=one('SELECT * FROM withdrawals WHERE id=?',w.id);
      if(['completed','failed','rejected','canceled'].includes(latest.status))return latest;
      const state=result.state||result.status,label=w.channel==='alipay'?'支付宝':'微信';let status='awaiting_channel';
      if(state==='SUCCESS'){
        status='completed';s.change(w.user_id,'cash',0,-(w.amount+w.fee),'withdraw_paid',w.id,`${label}提现渠道成功`);
        if(w.fee)s.change(1,'cash',w.fee,0,'withdraw_fee',w.id,'提现手续费');
      }else if(['FAIL','CANCELLED','CLOSED','REFUND'].includes(state)){
        status='failed';s.change(w.user_id,'cash',w.amount+w.fee,-(w.amount+w.fee),'withdraw_release',w.id,`${label}确认未付款或退回，金额释放`);
      }
      run('UPDATE withdrawals SET status=?,channel_status=?,channel_ref=?,channel_transaction_id=?,note=?,updated_at=? WHERE id=?',status,state||'UNKNOWN',withdrawalRef(w),result.transfer_bill_no||result.order_id||latest.channel_transaction_id||'',JSON.stringify({fail_reason:result.fail_reason,package_info:result.package_info,mch_id:w.channel==='wechat'?p.mchid:undefined,app_id:w.channel==='wechat'?p.appid:undefined}),now(),w.id);
      return one('SELECT * FROM withdrawals WHERE id=?',w.id);
    });
  }
  async function syncWithdrawal(id){
    const w=one('SELECT * FROM withdrawals WHERE id=?',id);must(w&&['wechat','alipay'].includes(w.channel)&&w.channel_ref,'尚未向渠道发起转账');
    if(['completed','failed','canceled','rejected'].includes(w.status))return w;
    const result=w.channel==='alipay'?await p.alipayTransferStatus(w):await p.transferStatus(w);
    return withdrawalResult(w,result);
  }
  async function withdrawalAction(u,id,data){
    const original=one('SELECT * FROM withdrawals WHERE id=?',id);must(original,'提现申请不存在',404);
    let recipient,openid,name='';
    if(data.action==='approve'&&original.channel!=='bank'){
      const cap=original.channel==='alipay'?'alipay_withdrawal':'wechat_withdrawal';must(p.capabilities()[cap],`${original.channel==='alipay'?'支付宝':'微信'}提现暂未开通`,503);
      if(original.channel==='alipay')recipient=JSON.parse(s.decrypt(original.recipient_encrypted));
      else{
        const stored=s.decrypt(original.recipient_encrypted);const snapshot=stored?JSON.parse(stored):null;must(!snapshot?.appid||snapshot.appid===p.appid,'微信应用已变化，请先核对该提现申请');openid=snapshot?.openid||one('SELECT openid FROM identities WHERE user_id=? AND appid=? ORDER BY rowid DESC LIMIT 1',original.user_id,p.appid)?.openid;must(openid,'提现用户尚未绑定本人微信');
        const identity=one("SELECT realname_secret FROM users WHERE id=? AND realname_status='passed'",original.user_id);if(identity?.realname_secret)name=JSON.parse(s.decrypt(identity.realname_secret)).name;
      }
    }
    const w=s.withdrawalAction(u,id,data);if(w.channel==='bank'||data.action!=='approve')return w;
    run("UPDATE withdrawals SET channel_ref=?,channel_status='SENDING' WHERE id=?",withdrawalRef(w),w.id);
    try{
      const result=w.channel==='alipay'?await p.alipayTransfer(w,recipient):await p.transfer(w,openid,name);
      return withdrawalResult(w,result);
    }catch(e){
      run('UPDATE withdrawals SET note=? WHERE id=?',`渠道结果待查询：${e.message}`,w.id);
      throw new BusinessError('渠道结果未明，请查询原单；本申请不会重复发起付款',502);
    }
  }
  function refundResult(r,result){must(result.out_refund_no===`YWR${r.id}`,'渠道退款单号不一致');if(result.status==='SUCCESS'){must(result.amount?.refund===r.shipping+r.service,'渠道退款金额不一致');const v=s.refundAction(rootActor,r.id,{action:'approve',channel_confirmed:true,restock:r.restock_quantity>0,restock_quantity:r.restock_quantity});run('UPDATE refunds SET channel_status=?,channel_ref=? WHERE id=?','SUCCESS',result.refund_id||`YWR${r.id}`,r.id);return v;}run('UPDATE refunds SET channel_status=?,note=?,updated_at=? WHERE id=?',result.status||'UNKNOWN',result.status==='CLOSED'||result.status==='ABNORMAL'?'渠道退款失败，请财务查明原因后处理':'渠道退款处理中',now(),r.id);if(['CLOSED','ABNORMAL'].includes(result.status)){const order=one('SELECT buyer_id,title FROM orders WHERE id=?',r.order_id);s.notify(order.buyer_id,`refund-${r.id}-channel-${result.status}`,'退款渠道异常，平台正在处理',`${order.title} 的现金退款尚未完成；平台将核对原退款单，不会将失败误报为到账。`,r.order_id);}return one('SELECT * FROM refunds WHERE id=?',r.id);}
  async function refundAction(u,id,input){const data={...input};delete data.channel_confirmed;const r=one('SELECT * FROM refunds WHERE id=?',id),o=r&&one('SELECT * FROM orders WHERE id=?',r.order_id);must(r,'退款不存在',404);s.orderAccess(u,o);must(s.can(u,'refund_process')||s.sellerOwns(u,o),'没有退款处理权限',403);
    if(r.status==='completed')return r;
    if(data.action==='reject'||o.payment_method!=='wechat'||r.shipping+r.service===0||r.type==='return'&&r.status==='requested')return s.refundAction(u,id,data);
    if(r.status==='processing')return refundResult(r,await p.refundStatus(r));
    must(['requested','awaiting_return','return_shipped'].includes(r.status),'当前状态不可退款');
    s.markRefundReviewed(r.id);
    const quantity=data.restock?Number(data.restock_quantity||1):0;must(Number.isInteger(quantity)&&quantity>=0&&quantity<=o.quantity-o.restocked_quantity,'退货入库数量不正确');
    run("UPDATE refunds SET status='processing',channel_ref=?,updated_at=?,restock_quantity=? WHERE id=?",`YWR${r.id}`,now(),quantity,r.id);r.restock_quantity=quantity;
    s.notify(o.buyer_id,`refund-${r.id}-processing`,'退款渠道处理中',`${o.title} 的现金费用正按原支付渠道退回。`,o.id);
    try{return refundResult(r,await p.refund(o,r));}catch(e){run('UPDATE refunds SET note=? WHERE id=?',`结果待查：${e.message}`,r.id);throw new BusinessError('原路退款结果未明，请查询该退款单',502);}}
  async function runJobs(u,at=now()){s.requirePermission(u,'jobs');const results=[];
    for(const o of all("SELECT id FROM orders WHERE status='unpaid' AND expires_at<=? ORDER BY expires_at LIMIT 100",at)){try{const value=await closePayment(o.id);results.push(job('close_payment',o.id,()=>({status:value.status})));}catch(e){results.push(job('close_payment',o.id,()=>{throw e;}));}}
    for(const o of all("SELECT id FROM orders WHERE status='shipped' AND auto_receive_at<=? AND NOT EXISTS(SELECT 1 FROM refunds r WHERE r.order_id=orders.id AND r.status IN ('requested','awaiting_return','return_shipped','processing')) ORDER BY auto_receive_at LIMIT 100",at))results.push(job('auto_receive',o.id,()=>s.completeOrder(rootActor,o.id)));
    for(const o of all("SELECT id FROM orders WHERE status='completed' AND settled_at IS NULL AND settlement_due_at<=? AND NOT EXISTS(SELECT 1 FROM refunds r WHERE r.order_id=orders.id AND r.status IN ('requested','awaiting_return','return_shipped','processing')) ORDER BY settlement_due_at LIMIT 100",at))results.push(job('merchant_settle',o.id,()=>tx(()=>s.settleOrder(o.id))));
    if(one("SELECT id FROM commissions WHERE status='pending' AND eligible_at<=? AND NOT EXISTS(SELECT 1 FROM refunds r WHERE r.order_id=commissions.order_id AND r.status IN ('requested','awaiting_return','return_shipped','processing')) LIMIT 1",at))results.push(job('commission_settle','due',()=>s.settleCommissions(rootActor,at)));
    for(const r of all("SELECT * FROM refunds WHERE status='processing' ORDER BY id LIMIT 50"))try{refundResult(r,await p.refundStatus(r));}catch(e){results.push(job('refund_query',r.id,()=>{throw e;}));}
    for(const w of all("SELECT id FROM withdrawals WHERE status='awaiting_channel' AND channel_ref<>'' ORDER BY id LIMIT 50"))try{await syncWithdrawal(w.id);}catch(e){results.push(job('withdraw_query',w.id,()=>{throw e;}));}
    return{handled:results.length,failed:results.filter(x=>x?.error).length};}
  async function route({method,path,u,data,q,send,login,req,portal='client'}){
    let m;
    if(method==='GET'&&path==='/api/auth/wechat'){
      const state=randomBytes(20).toString('hex');const location=p.oauthUrl(state,portal);run("INSERT INTO identity_challenges(id,kind,secret,expires_at,payload) VALUES(?,'oauth','',?,?)",state,new Date(Date.now()+600000).toISOString(),JSON.stringify({user_id:u?.id,portal}));send({},302,{Location:location,'Set-Cookie':oauthCookie(state,portal)});return true;
    }
    if(method==='GET'&&path==='/api/auth/wechat/callback'){
      must(new RegExp(`(?:^|;\\s*)yiwu_wechat_state_${portal}=([^;]+)`).exec(req.headers.cookie||'')?.[1]===q.state,'请在发起微信授权的原浏览器完成操作',401);const c=one("SELECT * FROM identity_challenges WHERE id=? AND kind='oauth' AND expires_at>?",q.state,now());must(c,'登录请求已失效');const state=JSON.parse(c.payload);must((state.portal||'client')===portal,'微信授权入口不一致');const result=await p.oauthIdentity(q.code);must(result.openid&&!result.errcode,'微信授权未成功',502);const bound=one('SELECT user_id FROM identities WHERE appid=? AND openid=?',p.appid,result.openid);run('DELETE FROM identity_challenges WHERE id=?',c.id);
      if(state.user_id){must(u?.id===state.user_id,'请在原登录环境完成绑定');must(!bound||bound.user_id===u.id,'该微信已绑定其他账户');run('INSERT OR IGNORE INTO identities(user_id,appid,openid) VALUES(?,?,?)',u.id,p.appid,result.openid);send({},302,{Location:`/${portal}#wallet`,'Set-Cookie':oauthCookie('',portal,true)});}
      else throw new BusinessError('操作未完成，请检查填写信息或稍后再试。',401);return true;
    }
    if(method==='POST'&&['/api/payments/notify','/api/refunds/notify','/api/withdrawals/notify'].includes(path)){
      const r=p.notification(req.headers,req.rawBody);must((!r.mchid||r.mchid===p.mchid)&&(!r.appid||r.appid===p.appid),'渠道主体不一致');
      if(path==='/api/payments/notify'){const o=one('SELECT id FROM orders WHERE payment_ref=?',r.out_trade_no);must(o,'支付单不存在',404);s.confirmPayment(o.id,r);}
      else if(path==='/api/refunds/notify'){const r0=one('SELECT * FROM refunds WHERE id=?',Number(String(r.out_refund_no).replace(/^YWR/,'')));must(r0,'退款不存在',404);refundResult(r0,{...r,status:r.refund_status});}
      else{const w=one('SELECT * FROM withdrawals WHERE id=?',Number(String(r.out_bill_no).replace(/^YWW/,'')));must(w,'提现不存在',404);withdrawalResult(w,r);}
      send({code:'SUCCESS',message:'成功'});return true;
    }
    if(method==='GET'&&path==='/api/help'){const c=s.config();send({name:c.brand_name,logo:c.brand_logo,icp:c.icp_number,contact:c.support_contact,service_mode:c.service_mode,service_value:c.service_value,transfer_mode:c.transfer_mode,transfer_value:c.transfer_value,cash_transfer_mode:c.cash_transfer_mode,cash_transfer_value:c.cash_transfer_value,withdrawal_fee_mode:c.withdrawal_fee_mode,withdrawal_fee_value:c.withdrawal_fee_value,withdraw_min:c.withdraw_min,withdraw_max:c.withdraw_max,withdrawal_hours:c.withdrawal_hours,refund_hours:c.refund_hours,refund_service:c.refund_service,refund_shipping:c.refund_shipping,merchant_settlement_days:c.merchant_settlement_days,settlement_days:c.settlement_days});return true;}
    const paths=['/api/profile','/api/realname','/api/transfer-quote','/api/history','/api/commission-history','/api/income','/api/addresses','/api/payout-profiles'];
    if(paths.includes(path)||/^\/api\/payout-profiles\/\d+$/.test(path)||/^\/api\/(addresses|payout-profiles|acquisitions|withdrawals|refunds|orders)\/\d+\/(detail|cancel|return|pay|query|delete)$/.test(path)||path.startsWith('/api/admin/staff')||['/api/admin/reconciliation','/api/admin/issuance','/api/admin/jobs'].includes(path))must(u,'请先登录',401);
    else return false;
    if(method==='GET'&&path==='/api/profile'){
      const profile=one("SELECT id,name,phone,email,username,avatar,realname_status,realname_note,(recovery_key_hash<>'') AS recovery_configured FROM users WHERE id=?",u.id);
      send({...profile,wechat_bound:!!one('SELECT user_id FROM identities WHERE user_id=? AND (? IS NULL OR appid=?) LIMIT 1',u.id,p.appid||null,p.appid||null),unread:one('SELECT COUNT(*) n FROM messages WHERE user_id=? AND seen=0',u.id).n});return true;
    }
    if(method==='POST'&&path==='/api/profile'){
      const name=String(data.name||'').trim(),avatar=data.avatar===undefined?null:String(data.avatar||'');
      must(name&&name.length<=30,'请填写1至30字的昵称');must(!avatar||/^\/uploads\/[a-f0-9]{32}\.(png|jpg|webp)$/.test(avatar),'请使用上传的头像图片');
      send(one('UPDATE users SET name=?,avatar=COALESCE(?,avatar) WHERE id=? RETURNING id,name,phone,avatar',name,avatar,u.id));return true;
    }
    if(method==='GET'&&path==='/api/history'){send(ledger(u,q));return true;}
    if(method==='GET'&&path==='/api/commission-history'){let where='user_id=?',args=[u.id];if(q.status){where+=' AND status=?';args.push(q.status);}if(q.from){where+=' AND created_at>=?';args.push(boundary(q.from));}if(q.to){where+=' AND created_at<?';args.push(boundary(q.to,true));}send(all(`SELECT * FROM commissions WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,...args,...page(q)));return true;}
    if(method==='GET'&&path==='/api/transfer-quote'){send(s.transferQuote(u,q));return true;}
    if(method==='GET'&&path==='/api/income'){send(income(u,q));return true;}
    if(method==='POST'&&(m=path.match(/^\/api\/withdrawals\/(\d+)\/cancel$/))){send(s.cancelWithdrawal(u,Number(m[1])));return true;}
    if(method==='POST'&&(m=path.match(/^\/api\/withdrawals\/(\d+)\/query$/))){const w=one('SELECT * FROM withdrawals WHERE id=?',Number(m[1]));must(w&&(w.user_id===u.id||s.can(u,'withdraw_pay')),'无权查询',403);send(await syncWithdrawal(w.id));return true;}
    if(method==='GET'&&(m=path.match(/^\/api\/acquisitions\/(\d+)\/detail$/))){const a=one('SELECT a.*,o.title,o.description,o.image,o.handover,o.user_id,u.name,u.phone,b.name batch_name,b.source FROM acquisitions a JOIN offers o ON o.id=a.offer_id JOIN users u ON u.id=o.user_id JOIN batches b ON b.id=a.batch_id WHERE a.id=?',Number(m[1]));must(a&&(a.user_id===u.id||s.can(u,'acquisition_read')),'无权查看',403);a.issue=one("SELECT id,amount,created_at FROM ledger WHERE user_id=? AND asset='credit' AND kind IN ('acquisition_issue','acquisition_reissue_in') AND ref=? ORDER BY id DESC LIMIT 1",a.user_id,String(a.id));if(!s.can(u,'issuance_read')){delete a.batch_name;delete a.source;}send(a);return true;}
    if(method==='POST'&&(m=path.match(/^\/api\/refunds\/(\d+)\/return$/))){const result=tx(()=>{const r=one('SELECT * FROM refunds WHERE id=? AND user_id=?',Number(m[1]),u.id);must(r&&['awaiting_return','return_shipped'].includes(r.status),'当前申请不可填写退货信息');must(String(data.logistics||data.note||'').trim(),'请填写退货物流或线下交接信息');run("UPDATE refunds SET status='return_shipped',return_logistics=?,return_note=?,updated_at=? WHERE id=?",String(data.logistics||'').slice(0,300),String(data.note||'').slice(0,500),now(),r.id);const o=one('SELECT id,seller_id,title FROM orders WHERE id=?',r.order_id);s.notify(o.seller_id,`refund-${r.id}-return-shipped`,'买家已提交退货信息',`${o.title} 的买家已提交退货物流或交接信息，请核对并处理售后。`,o.id);return{ok:true};});send(result);return true;}
    if(method==='POST'&&(m=path.match(/^\/api\/orders\/(\d+)\/(pay|query|cancel)$/))){const o=one('SELECT * FROM orders WHERE id=?',Number(m[1]));must(o?.buyer_id===u.id,'无权操作',403);if(m[2]==='query')send(await syncPayment(o.id));else if(m[2]==='cancel')send(await closePayment(o.id));else{must(o.status==='unpaid','订单无需支付');send({...o,payment:await p.createPayment(o,{openid:/MicroMessenger/i.test(req.headers['user-agent']||'')?one('SELECT openid FROM identities WHERE user_id=? AND appid=?',u.id,p.appid)?.openid:undefined,ip:req.clientIP})});}return true;}
    if(method==='GET'&&(m=path.match(/^\/api\/payout-profiles\/(\d+)$/))){
      const row=one('SELECT id,label,secret,is_default FROM payout_profiles WHERE id=? AND user_id=?',Number(m[1]),u.id);must(row,'银行卡资料不存在',404);
      const secret=s.decrypt(row.secret),details=bankFromSecret(secret);
      send({id:row.id,label:row.label,is_default:row.is_default,...(details||{legacy_recipient:secret})});return true;
    }
    if(['/api/addresses','/api/payout-profiles'].includes(path)){
      const bank=path.endsWith('payout-profiles'),table=bank?'payout_profiles':'addresses';
      if(method==='GET'){send(all(`SELECT ${bank?'id,label,is_default':'id,name,phone,address,province,city,district,detail,is_default'} FROM ${table} WHERE user_id=? ORDER BY is_default DESC,id DESC LIMIT ? OFFSET ?`,u.id,...page(q)));return true;}
      if(method==='POST'){send(tx(()=>{
        let id=Number(data.id)||null;must(!id||one(`SELECT id FROM ${table} WHERE id=? AND user_id=?`,id,u.id),'资料不存在',404);
        if(data.is_default)run(`UPDATE ${table} SET is_default=0 WHERE user_id=? AND is_default=1`,u.id);
        if(bank){
          const details=data.recipient?bankFromSecret(data.recipient):bankDetails(data);
          must(details||String(data.recipient||'').trim(),'请分别填写户名、银行卡号和开户银行');
          const label=details?bankLabel(details):String(data.recipient).replace(/\d{8,}/g,n=>`${n.slice(0,4)}****${n.slice(-4)}`);
          const secret=s.encrypt(details?JSON.stringify(details):String(data.recipient));
          if(id)run('UPDATE payout_profiles SET label=?,secret=?,is_default=? WHERE id=?',label,secret,data.is_default?1:0,id);
          else id=Number(run('INSERT INTO payout_profiles(user_id,label,secret,is_default) VALUES(?,?,?,?)',u.id,label,secret,data.is_default?1:0).lastInsertRowid);
        }else{
          const a=shippingAddress(data),values=[a.name,a.phone,a.address,a.province,a.city,a.district,a.detail,data.is_default?1:0];
          if(id)run('UPDATE addresses SET name=?,phone=?,address=?,province=?,city=?,district=?,detail=?,is_default=? WHERE id=?',...values,id);
          else id=Number(run('INSERT INTO addresses(user_id,name,phone,address,province,city,district,detail,is_default) VALUES(?,?,?,?,?,?,?,?,?)',u.id,...values).lastInsertRowid);
        }
        return{ok:true,id};
      }));return true;}
    }
    if(method==='POST'&&(m=path.match(/^\/api\/(addresses|payout-profiles)\/(\d+)\/delete$/))){run(`DELETE FROM ${m[1]==='addresses'?'addresses':'payout_profiles'} WHERE id=? AND user_id=?`,Number(m[2]),u.id);send({ok:true});return true;}
    if(path.startsWith('/api/admin/staff')){must(u.role==='admin','需要管理员管理岗位',403);
      if(method==='GET'){send({catalog:permissionCatalog,roles:all('SELECT * FROM staff_roles ORDER BY id').map(r=>({...r,permissions:JSON.parse(r.permissions)})),staff:all("SELECT id,name,phone,staff_role FROM users WHERE staff_role<>'' ORDER BY id DESC")});return true;}
      if(method==='POST'&&path==='/api/admin/staff/roles'){must(one('SELECT id FROM staff_roles WHERE id=?',data.id),'岗位不存在');const allowed=new Set(Object.keys(permissionCatalog));must(Array.isArray(data.permissions)&&data.permissions.every(v=>allowed.has(v)),'权限项目不正确');run('UPDATE staff_roles SET permissions=? WHERE id=?',JSON.stringify(data.permissions),data.id);s.audit(u,'staff_role_update',data);send({ok:true});return true;}
      if(method==='POST'){must(!data.role||one('SELECT id FROM staff_roles WHERE id=?',data.role),'岗位不存在');let id=Number(data.id);if(!id)id=s.createUser(data);must(one("SELECT id FROM users WHERE id=? AND role='user'",id),'只能为独立普通账号分配岗位');run('UPDATE users SET staff_role=? WHERE id=?',data.role||'',id);s.audit(u,'staff_assign',{id,role:data.role});send({id});return true;}
    }
    if(method==='GET'&&path==='/api/admin/reconciliation'){send(reconciliation(u,q));return true;}
    if(method==='GET'&&path==='/api/admin/issuance'){s.requirePermission(u,'issuance_read');send({new_issue:one("SELECT COALESCE(SUM(amount),0) n FROM ledger WHERE kind='acquisition_issue'").n,signin_issue:one("SELECT COALESCE(SUM(amount),0) n FROM ledger WHERE kind='signin_issue'").n,reissued:one("SELECT COALESCE(SUM(amount),0) n FROM ledger WHERE kind='acquisition_reissue_in'").n,recovered_gross:one("SELECT COALESCE(SUM(amount),0) n FROM ledger WHERE user_id=1 AND kind='settlement_goods_in'").n,recovered_refunded:one("SELECT COALESCE(-SUM(amount),0) n FROM ledger WHERE user_id=1 AND kind='refund_goods_out'").n,platform_credit:s.wallets(1).find(w=>w.asset==='credit'),detail:all("SELECT l.*,u.name FROM ledger l JOIN users u ON u.id=l.user_id WHERE l.kind IN ('acquisition_issue','signin_issue','acquisition_reissue_in','batch_recovery_reserve','batch_recovery_release','market_purchase_reserve','market_purchase_release','acquisition_reissue_out') ORDER BY l.id DESC LIMIT ? OFFSET ?",...page(q))});return true;}
    if(path==='/api/admin/jobs'){s.requirePermission(u,'jobs');if(method==='POST')send(await runJobs(u));else send(all('SELECT * FROM job_runs ORDER BY id DESC LIMIT ? OFFSET ?',...page(q)));return true;}
    return false;
  }
  return{route,ledger,withdrawalList,income,reconciliation,runJobs,createOrder,refundAction,withdrawalAction,syncPayment,syncWithdrawal};
}
