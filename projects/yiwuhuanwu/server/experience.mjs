import { must, mask } from './service.mjs';
import {incomeSummary} from './income-summary.mjs';
import { day, now } from './db.mjs';

export function experience(s, provider) {
  const start = () => new Date(`${day()}T00:00:00+08:00`).toISOString();
  const pendingRefund = "('requested','awaiting_return','return_shipped','processing')";
  const count = (sql, ...args) => s.one(sql, ...args).n;
  function offerList(u,q={}){
    s.requirePermission(u,'acquisition_read');const args=[];let where='1=1';const status=q.status||'submitted';
    if(status!=='all'){where+=' AND o.status=?';args.push(status);}
    if(q.search){const text=String(q.search).trim(),id=/^#O?(\d+)$/i.exec(text);if(id){where+=' AND o.id=?';args.push(Number(id[1]));}else{where+=' AND o.title LIKE ?';args.push(`%${text}%`);}}
    const p=s.page(q);
    const items=s.all(`SELECT o.id,o.user_id,o.category_id,o.title,substr(o.description,1,160) description,o.price,o.quantity,o.image,o.emoji,o.status,o.created_at,u.name owner,c.name category,a.id acquisition_id,a.status acquisition_status,a.batch_id FROM offers o JOIN users u ON u.id=o.user_id JOIN categories c ON c.id=o.category_id LEFT JOIN acquisitions a ON a.offer_id=o.id WHERE ${where} ORDER BY o.id DESC LIMIT ? OFFSET ?`,...args,p.limit,p.offset);
    return q.paged==='1'?{items,total:count(`SELECT COUNT(*) n FROM offers o WHERE ${where}`,...args),...p}:items;
  }
  function acquisitionList(u,q={}){
    s.requirePermission(u,'acquisition_read');const args=[];let where='1=1';
    if(q.status){where+=' AND a.status=?';args.push(q.status);}
    if(q.batch_id){where+=' AND a.batch_id=?';args.push(Number(q.batch_id));}
    if(q.search){const text=String(q.search).trim(),id=/^#?A(\d+)$/i.exec(text);if(id){where+=' AND a.id=?';args.push(Number(id[1]));}else{where+=' AND o.title LIKE ?';args.push(`%${text}%`);}}
    const p=s.page(q),items=s.all(`SELECT a.id,a.offer_id,a.batch_id,a.price,a.status,a.quantity,a.created_at,o.title,o.image,o.user_id,u.name owner,b.name batch_name FROM acquisitions a JOIN offers o ON o.id=a.offer_id JOIN users u ON u.id=o.user_id JOIN batches b ON b.id=a.batch_id WHERE ${where} ORDER BY a.id DESC LIMIT ? OFFSET ?`,...args,p.limit,p.offset);
    return q.paged==='1'?{items,total:count(`SELECT COUNT(*) n FROM acquisitions a ${where.includes('o.title')?'JOIN offers o ON o.id=a.offer_id':''} WHERE ${where}`,...args),...p}:items;
  }
  function acquisitionSummary(u,q={}){
    s.requirePermission(u,'acquisition_read');const statDay=/^\d{4}-\d{2}-\d{2}$/.test(q.day||'')?q.day:day(),from=new Date(`${statDay}T00:00:00+08:00`);must(!Number.isNaN(+from),'统计日期无效');const to=new Date(+from+86400000).toISOString();
    const counts=Object.fromEntries(s.all('SELECT status,COUNT(*) n FROM acquisitions GROUP BY status').map(x=>[x.status,x.n]));
    const received=s.one(`SELECT COALESCE(SUM(a.quantity),0) n FROM ledger l JOIN acquisitions a ON a.id=CAST(l.ref AS INTEGER) JOIN offers o ON o.id=a.offer_id WHERE l.kind IN ('acquisition_issue','acquisition_reissue_in') AND l.created_at>=? AND l.created_at<? AND a.status='completed' AND l.user_id=o.user_id`,from.toISOString(),to).n;
    return {...counts,tasks_total:Object.values(counts).reduce((a,b)=>a+b,0),submitted:count("SELECT COUNT(*) n FROM offers WHERE status='submitted'"),received_today:received,stat_day:statDay};
  }
  function orderList(u,q={},admin=false) {
    const params=[];let where='1=1';
    if(!admin){const manage=q.manage==='1';if(manage&&!q.personal&&!s.can(u,'orders'))s.requireMerchant(u);where=manage?'o.seller_id=?':'o.buyer_id=?';params.push(manage&&s.can(u,'orders')?1:u.id);}
    else s.requirePermission(u,'orders');
    if(q.personal)where+=" AND p.kind='personal'";
    if(q.status==='after_sale')where+=` AND EXISTS(SELECT 1 FROM refunds r WHERE r.order_id=o.id AND r.status IN ${pendingRefund})`;
    else if(q.status){where+=' AND o.status=?';params.push(q.status);}
    if(q.today==='1'){where+=" AND o.status='completed' AND o.completed_at>=?";params.push(start());}
    if(q.search){const text=String(q.search).trim(),id=/^#?(?:ZY)?(\d{1,10})$/i.exec(text);if(id){where+=' AND o.id=?';params.push(Number(id[1]));}else{where+=' AND (o.title LIKE ? OR o.address LIKE ?)';params.push(`%${text}%`,`%${text}%`);}}
    const p=s.page(q);
    return s.all(`SELECT o.*,p.image,p.emoji,p.condition,p.seller_id AS current_seller_id,(SELECT id FROM refunds WHERE order_id=o.id ORDER BY id DESC LIMIT 1) refund_id,(SELECT status FROM refunds WHERE order_id=o.id ORDER BY id DESC LIMIT 1) refund_status FROM orders o JOIN products p ON p.id=o.product_id WHERE ${where} ORDER BY o.id DESC LIMIT ? OFFSET ?`,...params,p.limit,p.offset);
  }
  function orderDetail(u,id){const o=s.one("SELECT o.*,p.image,p.emoji,p.condition,p.kind,CASE WHEN o.seller_id=1 THEN '易物自营' WHEN p.kind='personal' THEN u.name WHEN json_valid(u.merchant_info) THEN COALESCE(NULLIF(json_extract(u.merchant_info,'$.shop_name'),''),u.name) ELSE u.name END AS seller_name,u.account_status seller_account_status,u.merchant_status seller_merchant_status,b.name buyer_name,(SELECT id FROM refunds WHERE order_id=o.id ORDER BY id DESC LIMIT 1) refund_id,(SELECT status FROM refunds WHERE order_id=o.id ORDER BY id DESC LIMIT 1) refund_status FROM orders o JOIN products p ON p.id=o.product_id JOIN users u ON u.id=o.seller_id JOIN users b ON b.id=o.buyer_id WHERE o.id=?",id);s.orderAccess(u,o);o.can_contact_seller=o.seller_account_status==='active'&&(o.kind==='personal'||o.seller_id===1||o.seller_merchant_status==='approved');delete o.seller_account_status;delete o.seller_merchant_status;return o;}
  function orderCounts(u,manage){const owner=manage&&s.can(u,'orders')?1:u.id,col=manage?'seller_id':'buyer_id';if(manage&&!s.can(u,'orders'))s.requireMerchant(u);const states=Object.fromEntries(s.all(`SELECT status,COUNT(*) n FROM orders WHERE ${col}=? GROUP BY status`,owner).map(x=>[x.status,x.n]));return{...states,after_sale:count(`SELECT COUNT(*) n FROM refunds r JOIN orders o ON o.id=r.order_id WHERE o.${col}=? AND r.status IN ${pendingRefund}`,owner),today_completed:count(`SELECT COUNT(*) n FROM orders WHERE ${col}=? AND status='completed' AND completed_at>=?`,owner,start())};}
  function dashboard(u,merchant=false){
    if(merchant){s.requireMerchant(u);const orders=orderCounts(u,true);return{orders,income:incomeSummary(s,'seller_id=?',[u.id]),recent_orders:orderList(u,{manage:'1',status:'paid',limit:2}),pending_products:count("SELECT COUNT(*) n FROM products WHERE seller_id=? AND (status='pending' OR pending_edit IS NOT NULL)",u.id),products:count('SELECT COUNT(*) n FROM products WHERE seller_id=?',u.id)};}
    s.requirePermission(u,'dashboard');
    const can=p=>s.can(u,p),tasks={products:0,offers:0,acquisitions:0,refunds:0,withdrawals:0,overdue:0,realnames:0};
    if(can('realname_review'))tasks.realnames=count("SELECT COUNT(*) n FROM realname_applications WHERE source='manual' AND status='pending'");
    if(can('products'))tasks.products=count("SELECT COUNT(*) n FROM products WHERE status='pending' OR pending_edit IS NOT NULL");
    if(can('acquisition_read')){tasks.market_receive=count("SELECT COUNT(*) n FROM market_acquisitions WHERE status='awaiting_delivery'");tasks.acquisitions=count("SELECT COUNT(*) n FROM acquisitions WHERE status='verify'");}
    if(can('refund_read')){tasks.refunds=count(`SELECT COUNT(*) n FROM refunds WHERE status IN ${pendingRefund}`);tasks.overdue=count("SELECT COUNT(*) n FROM refunds WHERE due_at<>'' AND due_at<? AND (status='requested' OR (timeout_scope='completion' AND status IN ('awaiting_return','return_shipped','processing')))",now());}
    if(can('withdraw_review'))tasks.withdrawals=count("SELECT COUNT(*) n FROM withdrawals WHERE status='requested'");
    const recent=[];

    if(can('acquisition_read'))for(const a of s.all("SELECT a.id,a.status,o.title,u.name FROM acquisitions a JOIN offers o ON o.id=a.offer_id JOIN users u ON u.id=o.user_id WHERE a.status='verify' ORDER BY a.id DESC LIMIT 2"))recent.push({...a,kind:'acquisition',name:mask(a.name)});
    if(can('withdraw_review'))for(const w of s.all("SELECT w.id,w.status,w.amount,w.channel,u.name FROM withdrawals w JOIN users u ON u.id=w.user_id WHERE w.status='requested' ORDER BY w.id DESC LIMIT 2"))recent.push({...w,kind:'withdrawal',name:mask(w.name)});
    const today=can('orders')?s.one("SELECT COUNT(*) orders,COALESCE(SUM(goods-refunded_goods),0) goods,COALESCE(SUM(service-refunded_service),0) service FROM orders WHERE status='completed' AND completed_at>=?",start()):null;
    return{today,new_users:can('users')?count("SELECT COUNT(*) n FROM users WHERE role='user' AND created_at>=?",start()):null,tasks,total:tasks.products+(tasks.market_receive||0)+tasks.acquisitions+tasks.refunds+tasks.withdrawals+tasks.realnames,recent,channels:provider.capabilities()};
  }
  async function route({path,method,q,u,send,portal,data={}}){
    let m;
    if(path==='/api/admin/acquisitions'&&method==='GET'){must(u,'请先登录 ERP 后台',401);send(acquisitionList(u,q));return true;}
    if(path==='/api/admin/offers'&&method==='GET'){must(u,'请先登录 ERP 后台',401);send(offerList(u,q));return true;}
    if((m=path.match(/^\/api\/admin\/offers\/(\d+)(\/assign)?$/))){
      must(u,'请先登录 ERP 后台',401);
      if(method==='POST'&&m[2]){send(s.assignOffer(u,Number(m[1]),Number(data.batch_id)));return true;}
      if(method==='GET'&&!m[2]){s.requirePermission(u,'acquisition_read');const offer=s.one('SELECT o.id,o.user_id,o.category_id,o.title,o.description,o.price,o.quantity,o.image,o.emoji,o.handover,o.status,o.created_at,u.name owner,u.phone,c.name category,a.id acquisition_id,a.status acquisition_status,a.batch_id FROM offers o JOIN users u ON u.id=o.user_id JOIN categories c ON c.id=o.category_id LEFT JOIN acquisitions a ON a.offer_id=o.id WHERE o.id=?',Number(m[1]));must(offer,'出让申请不存在',404);send(offer);return true;}
    }
    if(method==='GET'&&(m=path.match(/^\/api\/products\/(\d+)$/))){
      const id=Number(m[1]);
      if(q.order){
        const orderId=Number(q.order);must(Number.isSafeInteger(orderId)&&orderId>0,'订单商品不存在或无权查看',404);
        must(portal==='client'&&u,'请先登录后查看订单商品',401);
        const o=s.one('SELECT id,title,quantity,goods,shipping,service,status FROM orders WHERE id=? AND buyer_id=? AND product_id=?',orderId,u.id,id);must(o,'订单商品不存在或无权查看',404);
        const p=s.one("SELECT p.id,p.kind,p.seller_id,p.category_id,p.title,p.description,p.emoji,p.color,p.image,p.price,p.shipping,p.stock,p.status,p.condition,p.original_price,p.created_at,CASE WHEN p.seller_id=1 THEN '易物自营' WHEN p.kind='personal' THEN u.name WHEN json_valid(u.merchant_info) THEN COALESCE(NULLIF(json_extract(u.merchant_info,'$.shop_name'),''),u.name) ELSE u.name END seller_name,c.name category,u.account_status seller_account_status,u.merchant_status seller_merchant_status FROM products p JOIN users u ON u.id=p.seller_id JOIN categories c ON c.id=p.category_id WHERE p.id=?",id);must(p,'订单商品不存在',404);
        const sellerAvailable=p.seller_account_status==='active'&&(p.kind==='personal'||p.seller_id===1||p.seller_merchant_status==='approved');
        delete p.seller_account_status;delete p.seller_merchant_status;delete p.off_source;delete p.off_reason;delete p.off_at;
        send({...p,title:o.title,description:`订单 #${o.id} 的商品资料。金额为该订单 ${o.quantity} 件的原始合计，可返回订单查看履约及售后进度。`,price:o.goods,shipping:o.shipping,service_fee:o.service,stock:0,historical:true,order_id:o.id,order_quantity:o.quantity,order_status:o.status,can_contact_seller:sellerAvailable});return true;
      }
      const p=s.one("SELECT p.id,p.kind,p.seller_id,p.category_id,p.title,p.description,p.emoji,p.color,p.image,p.price,p.shipping,p.stock,p.status,p.condition,p.original_price,p.created_at,CASE WHEN p.seller_id=1 THEN '易物自营' WHEN p.kind='personal' THEN u.name WHEN json_valid(u.merchant_info) THEN COALESCE(NULLIF(json_extract(u.merchant_info,'$.shop_name'),''),u.name) ELSE u.name END seller_name,c.name category FROM products p JOIN users u ON u.id=p.seller_id JOIN categories c ON c.id=p.category_id WHERE p.id=? AND u.account_status='active' AND p.status='on' AND (p.kind='personal' OR p.seller_id=1 OR u.merchant_status='approved')",id);must(p,'商品已下架或不存在',404);send(p);return true;
    }
    const matches=['/api/wallet-pending','/api/orders','/api/admin/orders','/api/order-counts','/api/merchant/dashboard','/api/admin/workbench','/api/admin/acquisition-summary'].includes(path)||/^\/api\/orders\/\d+(\/refund-quote)?$/.test(path);
    if(method!=='GET'||!matches)return false;
    must(u,'请先登录',401);
    if(path==='/api/wallet-pending'){const wallets=s.wallets(u.id);send({cash_frozen:wallets.find(x=>x.asset==='cash').frozen,credit_frozen:wallets.find(x=>x.asset==='credit').frozen,withdrawals:s.all("SELECT id,amount,fee,status FROM withdrawals WHERE user_id=? AND status IN ('requested','processing','awaiting_channel') ORDER BY id DESC LIMIT 20",u.id)});return true;}
    if(path==='/api/orders'||path==='/api/admin/orders'){send(orderList(u,q,path.includes('/admin/')));return true;}
    if(path==='/api/order-counts'){send(orderCounts(u,q.manage==='1'));return true;}
    if(path==='/api/merchant/dashboard'){must(portal==='merchant','请进入商家端',403);send(dashboard(u,true));return true;}
    if(path==='/api/admin/workbench'){send(dashboard(u));return true;}
    if(path==='/api/admin/acquisition-summary'){send(acquisitionSummary(u,q));return true;}
    m=path.match(/^\/api\/orders\/(\d+)(\/refund-quote)?$/);const o=orderDetail(u,Number(m[1]));
    if(m[2]){must(o.buyer_id===u.id,'只能为本人订单申请售后',403);send(s.refundQuote(o,Number(q.quantity)||1));}else send(o);
    return true;
  }
  return{route,orderList,offerList,acquisitionList,acquisitionSummary,dashboard};
}
