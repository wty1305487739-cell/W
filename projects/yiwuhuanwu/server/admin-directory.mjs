import{must}from'./service.mjs';import{day}from'./db.mjs';import{experience}from'./experience.mjs';
const activeRefund="('requested','awaiting_return','return_shipped','processing')";
export function adminDirectory(s,provider){
  const count=(sql,...args)=>s.one(sql,...args).n;
  function boundary(value,end=false){must(/^\d{4}-\d{2}-\d{2}$/.test(value),'请选择正确日期');const date=new Date(value+'T00:00:00+08:00');must(Number.isFinite(+date),'日期无效');return new Date(+date+(end?86400000:0)).toISOString();}
  function overview(u,q){
    s.requirePermission(u,'dashboard');const days=[7,30,90].includes(Number(q.days))?Number(q.days):30,to=day(),start=new Date(`${to}T00:00:00+08:00`),from=new Date(+start-(days-1)*86400000).toISOString(),end=new Date(+start+86400000).toISOString();
    const can=p=>s.can(u,p),orders=can('orders'),finance=orders||can('reconcile')||can('finance_read');
    const base=experience(s,provider).dashboard(u),result={range:{days,from:new Date(Date.parse(from)+28800000).toISOString().slice(0,10),to},tasks:base.tasks,total:base.total,capabilities:{orders,finance,users:can('users'),acquisitions:can('acquisition_read')},generated_at:new Date().toISOString()};
    if(can('users')||can('merchant_review')){result.tasks.merchants=count("SELECT COUNT(*) n FROM users WHERE merchant_status='pending'");result.total+=result.tasks.merchants;}
    if(orders){
      result.order_summary=s.one('SELECT COUNT(*) total,COALESCE(SUM(CASE WHEN status=\'paid\' THEN 1 ELSE 0 END),0) awaiting_shipment,COALESCE(SUM(CASE WHEN status=\'completed\' THEN 1 ELSE 0 END),0) completed FROM orders WHERE created_at>=? AND created_at<?',from,end);
      result.order_states=s.all('SELECT status name,COUNT(*) value FROM orders WHERE created_at>=? AND created_at<? GROUP BY status',from,end);
      result.order_sources=s.all("SELECT CASE WHEN o.seller_id=1 THEN 'platform' WHEN p.kind='personal' THEN 'personal' ELSE 'merchant' END name,COUNT(*) value FROM orders o JOIN products p ON p.id=o.product_id WHERE o.created_at>=? AND o.created_at<? GROUP BY 1",from,end);
      result.recent_orders=directory(u,'orders',{limit:6}).items;
    }
    if(finance){
      result.sales_summary=s.one("SELECT COUNT(*) orders,COALESCE(SUM(goods-refunded_goods),0) credit,COALESCE(SUM(service-refunded_service),0) service_cash,COALESCE(SUM(shipping-refunded_shipping),0) shipping_cash FROM orders WHERE status IN ('completed','refunded') AND completed_at>=? AND completed_at<?",from,end);
      result.trend=s.all("SELECT date(completed_at,'+8 hours') date,COUNT(*) orders,COALESCE(SUM(goods-refunded_goods),0) credit,COALESCE(SUM(service-refunded_service),0) service_cash FROM orders WHERE status IN ('completed','refunded') AND completed_at>=? AND completed_at<? GROUP BY 1 ORDER BY 1",from,end);
    }
    if(can('users'))result.user_summary=s.one("SELECT COUNT(*) total,COALESCE(SUM(CASE WHEN created_at>=? AND created_at<? THEN 1 ELSE 0 END),0) registered,COALESCE(SUM(CASE WHEN merchant_status='approved' THEN 1 ELSE 0 END),0) merchants FROM users WHERE role='user'",from,end);
    if(can('acquisition_read')){result.acquisition_states=s.all('SELECT status name,COUNT(*) value FROM (SELECT status FROM acquisitions UNION ALL SELECT status FROM market_acquisitions) GROUP BY status');result.tasks.acquisition_receive=count("SELECT COUNT(*) n FROM acquisitions WHERE status='awaiting_delivery'");}
    if(can('withdraw_pay'))result.tasks.bank_payments=count("SELECT COUNT(*) n FROM withdrawals WHERE status='processing' AND channel='bank'");
    if(can('commissions'))result.tasks.commissions=count("SELECT COUNT(*) n FROM commissions WHERE status='pending' AND eligible_at<=? AND NOT EXISTS(SELECT 1 FROM refunds r WHERE r.order_id=commissions.order_id AND r.status IN ('requested','awaiting_return','return_shipped','processing'))",new Date().toISOString());
    if(can('products'))result.product_summary=s.one("SELECT COUNT(*) total,COALESCE(SUM(CASE WHEN status='on' AND stock>0 THEN 1 ELSE 0 END),0) on_sale,COALESCE(SUM(CASE WHEN stock=0 THEN 1 ELSE 0 END),0) empty FROM products");
    return result;
  }
  function directory(u,entity,q={}){
    const permission={users:'users',merchants:'merchant_review',products:'products',orders:'orders'}[entity];must(permission,'管理列表不存在',404);
    if(entity==='merchants')must(s.can(u,'users')||s.can(u,'merchant_review'),'没有用户或商家查询权限',403);else s.requirePermission(u,permission);
    const where=[],args=[],page=s.page(q);let table,columns,alias;
    if(entity==='users'||entity==='merchants'){
      alias='u';table='users u';columns='u.id,u.phone,u.email,u.username,u.name,u.role,u.staff_role,u.account_status,u.account_status_reason,u.account_status_at,u.account_status_by,u.realname_status,u.merchant_status,u.merchant_info,u.created_at';where.push("u.role!='system'");if(entity==='merchants')where.push("u.role='user' AND u.merchant_status!='none'");
      if(q.account_status){must(['active','banned'].includes(q.account_status),'账号状态不正确');where.push('u.account_status=?');args.push(q.account_status);}
      if(entity==='users'&&['user','admin'].includes(q.role)){where.push('u.role=?');args.push(q.role);}if(q.status){where.push('u.merchant_status=?');args.push(q.status);}if(q.realname){where.push('u.realname_status=?');args.push(q.realname);}
      if(q.search){const term=String(q.search).trim();if(/^#?\d{1,8}$/.test(term)){where.push('u.id=?');args.push(Number(term.replace('#','')));}else if(/^1\d{10}$/.test(term)){where.push('u.phone=?');args.push(term);}else{where.push('(u.name LIKE ? OR u.username LIKE ? OR u.email LIKE ? OR u.merchant_info LIKE ?)');args.push(`%${term}%`,`%${term}%`,`%${term}%`,`%${term}%`);}}
    }else if(entity==='products'){
      alias='p';table='products p JOIN users u ON u.id=p.seller_id JOIN categories c ON c.id=p.category_id';columns="p.id,p.seller_id,p.category_id,p.title,p.price,p.shipping,p.stock,p.status,p.kind,p.pending_edit,p.review_note,p.off_source,p.off_reason,p.off_at,p.image,p.condition,p.emoji,p.created_at,CASE WHEN p.seller_id=1 THEN '易物自营' WHEN p.kind='personal' THEN u.name WHEN json_valid(u.merchant_info) THEN COALESCE(NULLIF(json_extract(u.merchant_info,'$.shop_name'),''),u.name) ELSE u.name END seller_name,c.name category";
      if(q.status){where.push(q.status==='pending'?"(p.status='pending' OR p.pending_edit IS NOT NULL)":q.status==='empty'?'p.stock=0':'p.status=?');if(!['pending','empty'].includes(q.status))args.push(q.status);}
      if(q.source==='platform')where.push('p.seller_id=1');else if(q.source==='personal')where.push("p.kind='personal'");else if(q.source==='merchant')where.push("p.seller_id!=1 AND p.kind!='personal'");
      if(q.search){const term=String(q.search).trim();if(/^#?\d+$/.test(term)){where.push('p.id=?');args.push(Number(term.replace('#','')));}else{where.push('(p.title LIKE ? OR u.name LIKE ?)');args.push(`%${term}%`,`%${term}%`);}}
    }else{
      alias='o';table='orders o JOIN products p ON p.id=o.product_id JOIN users b ON b.id=o.buyer_id JOIN users v ON v.id=o.seller_id';columns="o.id,o.buyer_id,o.seller_id,o.product_id,o.title,o.quantity,o.goods,o.shipping,o.service,o.status,o.refunded_goods,o.refunded_shipping,o.refunded_service,o.payment_method,o.created_at,o.completed_at,o.settled_at,b.name buyer_name,CASE WHEN o.seller_id=1 THEN '易物自营' WHEN p.kind='personal' THEN v.name WHEN json_valid(v.merchant_info) THEN COALESCE(NULLIF(json_extract(v.merchant_info,'$.shop_name'),''),v.name) ELSE v.name END seller_name,p.kind,(SELECT status FROM refunds WHERE order_id=o.id ORDER BY id DESC LIMIT 1) refund_status";
      if(q.status==='after_sale')where.push(`EXISTS(SELECT 1 FROM refunds r WHERE r.order_id=o.id AND r.status IN ${activeRefund})`);else if(q.status){where.push('o.status=?');args.push(q.status);}
      if(q.source==='platform')where.push('o.seller_id=1');else if(q.source==='personal')where.push("p.kind='personal'");else if(q.source==='merchant')where.push("o.seller_id!=1 AND p.kind!='personal'");
      for(const key of ['buyer_id','seller_id'])if(q[key]){where.push(`o.${key}=?`);args.push(Number(q[key]));}
      if(q.search){const term=String(q.search).trim();if(/^#?(?:ZY)?\d+$/i.test(term)){where.push('o.id=?');args.push(Number(term.replace(/^#?(?:ZY)?/i,'')));}else{where.push('(o.title LIKE ? OR b.name LIKE ? OR v.name LIKE ?)');args.push(`%${term}%`,`%${term}%`,`%${term}%`);}}
    }
    const dateCol=entity==='orders'&&q.time==='completed'?'o.completed_at':`${alias}.created_at`;
    if(q.from){must(/^\d{4}-\d{2}-\d{2}$/.test(q.from),'请选择正确的开始日期');where.push(`${dateCol}>=?`);args.push(boundary(q.from));}
    if(q.to){must(/^\d{4}-\d{2}-\d{2}$/.test(q.to),'请选择正确的结束日期');where.push(`${dateCol}<?`);args.push(boundary(q.to,true));}
    const condition=where.length?' WHERE '+where.join(' AND '):'',items=s.all(`SELECT ${columns} FROM ${table}${condition} ORDER BY ${alias}.id DESC LIMIT ? OFFSET ?`,...args,page.limit,page.offset);
    return{items,total:count(`SELECT COUNT(*) n FROM ${table}${condition}`,...args),...page};
  }
  function userDetail(u,id){
    must(s.can(u,'users')||s.can(u,'merchant_review'),'没有用户查询权限',403);const p=s.one("SELECT id,phone,email,username,name,role,staff_role,account_status,account_status_reason,account_status_at,account_status_by,merchant_status,merchant_info,realname_status,created_at FROM users WHERE id=? AND role!='system'",id);must(p,'用户不存在',404);if(!s.can(u,'users'))must(p.merchant_status!=='none','该账号没有商家入驻资料',403);
    if(s.can(u,'orders')){p.bought=s.all('SELECT id,title,status,goods,created_at FROM orders WHERE buyer_id=? ORDER BY id DESC LIMIT 5',id);p.sold=s.all('SELECT id,title,status,goods,created_at FROM orders WHERE seller_id=? ORDER BY id DESC LIMIT 5',id);p.order_counts={bought:count('SELECT COUNT(*) n FROM orders WHERE buyer_id=?',id),sold:count('SELECT COUNT(*) n FROM orders WHERE seller_id=?',id)};}
    if(s.can(u,'reconcile')||s.can(u,'finance_read'))p.wallets=s.wallets(id);
    if(s.can(u,'acquisition_read'))p.offers=s.all('SELECT id,title,status,price,quantity FROM offers WHERE user_id=? ORDER BY id DESC LIMIT 5',id);
    return p;
  }
  async function route({path,method,u,q,portal,send}){
    if(!path.startsWith('/api/admin/directory/')&&path!=='/api/admin/overview')return false;must(u&&portal==='erp','请先登录ERP后台',401);if(method!=='GET')return false;
    if(path==='/api/admin/overview'){send(overview(u,q));return true;}
    const match=path.match(/^\/api\/admin\/directory\/(users|merchants|products|orders)(?:\/(\d+))?$/);if(!match)return false;
    if(!match[2]){send(directory(u,match[1],q));return true;}
    if(match[1]==='users'||match[1]==='merchants'){send(userDetail(u,Number(match[2])));return true;}
    if(match[1]==='products'){s.requirePermission(u,'products');const p=s.one("SELECT p.*,CASE WHEN p.seller_id=1 THEN '易物自营' WHEN p.kind='personal' THEN u.name WHEN json_valid(u.merchant_info) THEN COALESCE(NULLIF(json_extract(u.merchant_info,'$.shop_name'),''),u.name) ELSE u.name END seller_name,c.name category FROM products p JOIN users u ON u.id=p.seller_id JOIN categories c ON c.id=p.category_id WHERE p.id=?",Number(match[2]));must(p,'商品不存在',404);p.review_version=s.productReviewVersion(p);p.acquisition=s.one('SELECT id,offer_id,batch_id,status,price,quantity FROM acquisitions WHERE product_id=?',p.id);send(p);return true;}
    return false;
  }
  return{route};
}
