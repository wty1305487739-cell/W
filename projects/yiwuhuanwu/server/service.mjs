import { randomUUID,randomBytes,createCipheriv,createDecipheriv,createHash,createHmac } from 'node:crypto';
import { PLATFORM, ESCROW, defaults, now, day, hashPassword } from './db.mjs';
import { BusinessError, must } from './errors.mjs';
import { bankDetails, bankFromSecret, bankLabel } from './contact-details.mjs';
export { BusinessError, must } from './errors.mjs';

export function cents(value) {
  const text = String(value ?? '');
  must(/^\d+(\.\d{1,2})?$/.test(text), '金额请填写非负数，最多两位小数');
  const [whole, fraction = ''] = text.split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  must(Number.isSafeInteger(amount) && amount <= 100000000000, '金额超出支持范围');
  return amount;
}
export const mask = (value) => value ? `${String(value).slice(0, 1)}＊＊` : '匿名用户';
export function service(db, {dataKey=randomBytes(32),channels=()=>({}),wechatAppId} = {}) {
  const one = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const id = (result) => Number(result.lastInsertRowid);
  const encrypt = text => { const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',dataKey,iv);const encrypted=Buffer.concat([c.update(text,'utf8'),c.final()]);return Buffer.concat([iv,c.getAuthTag(),encrypted]).toString('base64'); };
  const decrypt = text => {const b=Buffer.from(text,'base64'),c=createDecipheriv('aes-256-gcm',dataKey,b.subarray(0,12));c.setAuthTag(b.subarray(12,28));return Buffer.concat([c.update(b.subarray(28)),c.final()]).toString('utf8');};
  const tx = (fn) => { db.exec('BEGIN IMMEDIATE'); try { const result = fn(); db.exec('COMMIT'); return result; } catch (e) { db.exec('ROLLBACK'); throw e; } };
  const config = () => Object.fromEntries(all('SELECT key,value FROM settings').map(r => [r.key, JSON.parse(r.value)]));
  const auditKey=createHash('sha256').update(dataKey).update('yiwu-audit-v1').digest();
  const auditDigest=r=>createHmac('sha256',auditKey).update(JSON.stringify([r.actor_id,r.action,r.detail,r.created_at,r.prev_hash])).digest('hex');
  const safeAudit=value=>typeof value==='string'?value.replace(/\d{16,23}[Xx]?/g,n=>n.slice(0,3)+'********'+n.slice(-4)):Array.isArray(value)?value.map(safeAudit):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,/recovery_key|password|secret|token|private_key|api_key/i.test(k)?'[已隐藏]':safeAudit(v)])):value;
  const audit=(user,action,detail)=>{const r={actor_id:user.id,action,detail:JSON.stringify(safeAudit(detail)),created_at:now(),prev_hash:one('SELECT entry_hash FROM audit ORDER BY id DESC LIMIT 1')?.entry_hash||''};return run('INSERT INTO audit(actor_id,action,detail,created_at,prev_hash,entry_hash) VALUES(?,?,?,?,?,?)',r.actor_id,r.action,r.detail,r.created_at,r.prev_hash,auditDigest(r));};
  const auditIntegrity=rows=>{if(!rows.length)return rows;const links=new Map(all(`SELECT a.id,p.entry_hash expected_prev FROM audit a LEFT JOIN audit p ON p.id=(SELECT MAX(id) FROM audit WHERE id<a.id) WHERE a.id IN (${rows.map(()=>'?').join(',')})`,...rows.map(r=>r.id)).map(r=>[r.id,r.expected_prev||'']));for(const r of rows){r.integrity=!r.entry_hash?'legacy':r.entry_hash===auditDigest(r)&&r.prev_hash===links.get(r.id)?'verified':'mismatch';delete r.prev_hash;delete r.entry_hash;}return rows;};
  const notify = (user, ref, title, body, order = null, related = null) => run('INSERT OR IGNORE INTO messages(user_id,title,body,order_id,related_type,related_id,ref,created_at) VALUES(?,?,?,?,?,?,?,?)', user, title, body, order, related?.type||(order?'order':''), related?.id??order, ref, now());
  const notifyStaff = (permission, ref, title, body, related) => run(`INSERT OR IGNORE INTO messages(user_id,title,body,related_type,related_id,ref,created_at) SELECT id,?,?,?,?,?,? FROM users WHERE role='admin' OR staff_role IN (SELECT id FROM staff_roles WHERE EXISTS(SELECT 1 FROM json_each(permissions) WHERE value IN ('*',?)))`,title,body,related.type,related.id,ref,now(),permission);
  const orderNotice = (order,event,title,body) => notifyStaff('orders',`order-${order.id}-${event}`,title,`订单 #${order.id} · ${order.seller_id===PLATFORM?'平台自营':'商城商品'}“${order.title}” × ${order.quantity}。${body}`,{type:'order',id:order.id});
  function productNotice(product,event,title,body,review=false){
    const ref=`product-${product.id}-${event}-${randomUUID()}`,related={type:'product',id:product.id};
    notify(product.seller_id,ref,title,body,null,related);
    if(review)notifyStaff('products',ref,'收到商品审核申请',`商品“${product.title}”已提交${event==='edit-submitted'?'修改':''}审核，请查看商品资料。`,related);
  }
  const wallets = (user) => all('SELECT asset,available,frozen FROM wallets WHERE user_id=?', user);
  const change = (user, asset, amount, frozen, kind, ref, note = '', debt = false) => {
    run('INSERT OR IGNORE INTO wallets(user_id,asset) VALUES(?,?)', user, asset);
    const w = one('SELECT available,frozen FROM wallets WHERE user_id=? AND asset=?', user, asset);
    must(debt || amount >= 0 || w.available + amount >= 0, asset === 'credit' ? '易货额余额不足' : '现金可用余额不足');
    must(w.frozen + frozen >= 0, '冻结金额不一致');
    run('UPDATE wallets SET available=available+?,frozen=frozen+? WHERE user_id=? AND asset=?', amount, frozen, user, asset);
    run('INSERT INTO ledger(user_id,asset,amount,frozen_delta,balance,frozen,kind,ref,note,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)', user, asset, amount, frozen, w.available + amount, w.frozen + frozen, kind, String(ref), note, now());
  };
  const move = (from, to, asset, amount, kind, ref, note = '', debt = false) => {
    if (!amount || from === to) return;
    change(from, asset, -amount, 0, `${kind}_out`, ref, note, debt);
    change(to, asset, amount, 0, `${kind}_in`, ref, note);
  };
  const fee = (amount, mode, value) => mode === 'rate' ? Math.round(amount * value) : cents(value);
  const page = (q = {}) => {
    const limit = Number(q.limit), offset = Number(q.offset);
    return { limit: Number.isFinite(limit) && limit > 0 ? Math.min(50, Math.max(1, Math.floor(limit))) : 20, offset: Number.isFinite(offset) && offset > 0 ? Math.floor(offset) : 0 };
  };
  const validCategory = categoryId => one('SELECT c.id FROM categories c JOIN categories p ON p.id=c.parent_id WHERE c.id=? AND c.enabled=1 AND p.enabled=1', categoryId);
  const productReviewVersion=p=>createHash('sha256').update(JSON.stringify([p.id,p.seller_id,p.status,p.pending_edit,p.title,p.description,p.category_id,p.price,p.shipping,p.image,p.condition])).digest('hex');
  const publishable = (sellerId, categoryId,kind) => !!one("SELECT id FROM users WHERE id=? AND account_status='active' AND (?='personal' OR id=? OR merchant_status='approved')",sellerId,kind,PLATFORM) && validCategory(categoryId);
  const permissions = u => u?.role==='admin'?['*']:u?.staff_role?JSON.parse(one('SELECT permissions FROM staff_roles WHERE id=?',u.staff_role)?.permissions||'[]'):[];
  const can = (u, permission) => permissions(u).some(p=>p==='*'||p===permission);
  const requirePermission = (u,permission) => must(can(u,permission),'此账号未获相应岗位授权',403);
  const requireAdmin = (u) => must(u?.role === 'admin'||u?.staff_role, '需要平台人员权限', 403);
  const requireMerchant = (u) => must(u?.merchant_status === 'approved', '商家身份尚未开通或已停用', 403);
  const sellerOwns = (u,order) => !!order&&order.seller_id===u.id&&(u.merchant_status==='approved'||!!one("SELECT id FROM products WHERE id=? AND seller_id=? AND kind='personal'",order.product_id,u.id));
  const orderAccess = (u, order) => must(order && (can(u,'orders') || can(u,'refund_read') || order.buyer_id === u.id || sellerOwns(u,order)), '无权查看此订单', 403);
  function createUser(data,{passwordHash,recoveryKeyHash=''}={}) {
    const phone=String(data.phone||'').trim()||null,email=String(data.email||'').trim().toLowerCase(),username=String(data.username||'').trim();
    must(phone?/^1\d{10}$/.test(phone):!!email, '请填写有效邮箱或手机号');
    must(typeof data.password === 'string' && data.password.length >= 8&&data.password.length<=128, '登录密码请填写8至128位');
    must(!email||email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'请填写有效邮箱');
    must(!username||/^[\p{L}\p{N}_-]{2,30}$/u.test(username)&&!/^1\d{10}$/.test(username),'用户名请填写2至30位中文、字母、数字、下划线或短横线，不能使用手机号');
    must(!phone||!one('SELECT id FROM users WHERE phone=?',phone),'手机号已注册');
    must(!email||!one("SELECT id FROM users WHERE email<>'' AND email=? COLLATE NOCASE",email),'邮箱已注册');
    must(!username||!one("SELECT id FROM users WHERE username<>'' AND username=? COLLATE NOCASE",username),'用户名已注册');
    const inviter = data.invite ? one("SELECT id FROM users WHERE id=? AND role='user'", Number(data.invite)) : null;
    must(!data.invite || inviter, '邀请码不存在');
    const password=passwordHash||hashPassword(data.password);
    return tx(() => {
      const userId = id(run('INSERT INTO users(phone,email,username,name,password,inviter_id,recovery_key_hash,recovery_key_issued_at,created_at) VALUES(?,?,?,?,?,?,?,?,?)',phone,email,username,String(data.name||username||'易物用户').slice(0,30),password,inviter?.id??null,recoveryKeyHash,recoveryKeyHash?now():'',now()));
      for (const asset of ['credit', 'cash']) run('INSERT INTO wallets(user_id,asset) VALUES(?,?)', userId, asset);
      return userId;
    });
  }
  function products(u, q = {}) {
    const p = page(q); const params = []; let where,orderBy='p.id DESC';
    if (q.manage) {
      must(u, '请先登录', 401);
      if(q.personal){where="p.seller_id=? AND p.kind='personal'";params.push(u.id);}
      else if (can(u,'products')) where = '1=1';
      else { requireMerchant(u); where = 'p.seller_id=?'; params.push(u.id); }
    } else {
      where = "s.account_status='active' AND p.status='on' AND p.stock>0 AND (p.kind='personal' OR p.seller_id=1 OR s.merchant_status='approved')";
      if(q.source==='external')where+=" AND p.seller_id<>1 AND c.enabled=1 AND EXISTS(SELECT 1 FROM categories parent WHERE parent.id=c.parent_id AND parent.enabled=1)";
      else if(q.source==='platform')where+=' AND p.seller_id=1';
      else if(q.source==='merchant')where+=" AND p.seller_id<>1 AND p.kind<>'personal'";
      else if(q.source==='personal')where+=" AND p.kind='personal'";
      if(q.sort==='price-asc')orderBy='p.price ASC,p.id ASC';
      else if(q.sort==='price-desc')orderBy='p.price DESC,p.id DESC';
    }
    if(q.search){where+=' AND p.title LIKE ?';params.push(`%${String(q.search).slice(0,100)}%`);}
    if(q.status){where+=' AND '+(q.status==='pending_edit'?'p.pending_edit IS NOT NULL':q.status==='pending'?"(p.status='pending' OR p.pending_edit IS NOT NULL)":'p.status=?');if(!['pending_edit','pending'].includes(q.status))params.push(q.status);}
    if (q.category) { where += ' AND (p.category_id=? OR c.parent_id=?)'; params.push(Number(q.category), Number(q.category)); }
    const columns=q.manage?'p.*':'p.id,p.kind,p.seller_id,p.category_id,p.title,p.description,p.emoji,p.color,p.image,p.price,p.shipping,p.stock,p.status,p.condition,p.original_price,p.created_at';
    return all(`SELECT ${columns},c.name AS category,CASE WHEN p.seller_id=1 THEN '易物自营' WHEN p.kind='personal' THEN s.name WHEN json_valid(s.merchant_info) THEN COALESCE(NULLIF(json_extract(s.merchant_info,'$.shop_name'),''),s.name) ELSE s.name END AS seller_name FROM products p JOIN categories c ON c.id=p.category_id JOIN users s ON s.id=p.seller_id WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, ...params, p.limit, p.offset);
  }
  function saveProduct(u, data, productId,{personal=false}={}) {
    if (!personal&&!can(u,'products')) requireMerchant(u);
    const old = productId ? one('SELECT * FROM products WHERE id=?', productId) : null;
    if(personal)must(u&&u.role!=='system'&&(!productId||old?.kind==='personal'&&old.seller_id===u.id),'只能维护本人直接出让的商品',403);
    must(!productId || old && (can(u,'products') || old.seller_id === u.id), '商品不存在或不属于本商家', 403);
    const cat = one('SELECT c.id,c.enabled,p.enabled AS parent_enabled FROM categories c JOIN categories p ON p.id=c.parent_id WHERE c.id=?', Number(data.category_id));
    must(cat && (cat.enabled && cat.parent_enabled || old && data.status === 'off' && cat.id === old.category_id), '请选择已启用的二级分类');
    must(String(data.title || '').trim(), '请填写商品名称');
    const price = cents(data.price), shipping = cents(data.shipping || 0), stock = Number(data.stock);
    must(price > 0 && Number.isInteger(stock) && stock >= 0, '商品价格或库存不正确');
    const payload = { condition:String(data.condition??old?.condition??'').trim().slice(0,30), title: String(data.title).slice(0, 100), description: String(data.description || '').slice(0, 3000), category_id: cat.id, price, shipping, stock, emoji: String(data.emoji || '📦').slice(0, 12), image: String(data.image || '').slice(0, 1000) };
    must(!payload.image || /^\/uploads\//.test(payload.image), '请使用平台上传的商品图片');
    const review = data.status !== 'off' && (personal || !can(u,'products'));
    if(old&&old.seller_id!==PLATFORM&&(old.status!=='on'||old.pending_edit)&&can(u,'products')&&!personal&&data.status!=='off')must(false,'请通过商品审核页面明确通过或驳回，不能通过保存编辑直接上架');
    const platformOff=old&&data.status==='off'&&can(u,'products')&&!personal,offReason=String(data.off_reason||'').trim();
    const offChanged=old&&data.status==='off'&&(old.status!=='off'||platformOff&&offReason&&offReason!==old.off_reason);
    if(platformOff&&(old.status!=='off'||offReason))must(offReason.length>=2&&offReason.length<=500,'请填写2至500字平台下架原因');
    return tx(() => {
      if(old)run('UPDATE products SET rejected_edit=NULL WHERE id=?',old.id);
      if(data.status!=='off')must(one("SELECT id FROM users WHERE id=? AND account_status='active'",old?.seller_id||(personal?u.id:can(u,'products')?PLATFORM:u.id)),'该销售方账号已封禁，解封后才能提交或上架商品');
      if (old && old.status === 'on' && review) {
        run("UPDATE products SET pending_edit=?,stock=?,review_note='' WHERE id=?", JSON.stringify(payload), stock, old.id);
        productNotice({...old,title:payload.title},'edit-submitted','商品修改已提交审核',`“${payload.title}”的修改资料已提交，原在售资料继续展示。`,true);
        return { id: old.id, status: 'pending_edit' };
      }
      const status = data.status === 'off' ? 'off' : review ? 'pending' : 'on';
      if (old) run('UPDATE products SET title=?,description=?,category_id=?,price=?,shipping=?,stock=?,emoji=?,image=?,status=?,review_note=?,pending_edit=NULL WHERE id=?', payload.title, payload.description, payload.category_id, price, shipping, stock, payload.emoji, payload.image, status, '', old.id);
      else productId = id(run('INSERT INTO products(seller_id,category_id,title,description,price,shipping,stock,emoji,image,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)', !personal&&can(u,'products') ? PLATFORM : u.id, cat.id, payload.title, payload.description, price, shipping, stock, payload.emoji, payload.image, status, now()));
      if(personal)run("UPDATE products SET kind='personal' WHERE id=?",productId||old.id);
      run('UPDATE products SET condition=? WHERE id=?',payload.condition,productId||old.id);
      if(status==='on')run("UPDATE products SET off_source='',off_reason='',off_at='' WHERE id=?",productId||old.id);
      else if(status==='off'&&offChanged)run('UPDATE products SET off_source=?,off_reason=?,off_at=? WHERE id=?',platformOff?'platform':'seller',platformOff?offReason:'卖家自行下架',now(),productId||old.id);
      const product={id:productId||old.id,seller_id:old?.seller_id||(personal?u.id:can(u,'products')?PLATFORM:u.id),title:payload.title};
      if(status==='pending')productNotice(product,'submitted','商品已提交审核',`“${payload.title}”已提交上架审核，审核结果会在消息中通知。`,true);
      else if(status==='on')productNotice(product,old?.status==='on'?'updated':'published',old?.status==='on'?'商品资料已更新':old?.status==='off'?'商品已重新上架':'商品已上架',`“${payload.title}”${old?.status==='on'?'的资料已保存':'已上架，可在商品页查看'}。`);
      else if(offChanged||!old)productNotice(product,'off',platformOff?'商品已被平台下架':'商品已自行下架',`“${payload.title}”${platformOff?`已被平台下架。下架原因：${offReason}`:'由卖家自行下架'}${platformOff?'':'。'}`);
      return { id: productId, status };
    });
  }
  function productStatus(u, productId, action,{personal=false,reason=''}={}) {
    if(!personal&&!can(u,'products')) requireMerchant(u);
    must(['withdraw','off'].includes(action), '不支持的商品操作');
    return tx(() => {
      const product = one('SELECT id,title,kind,seller_id,status,pending_edit,review_note,off_source,off_reason FROM products WHERE id=?',productId);
      if(personal)must(product?.kind==='personal'&&product.seller_id===u.id,'只能维护本人直接出让的商品',403);
      must(product && (can(u,'products') || product.seller_id === u.id), '商品不存在或不属于本商家',403);
      if (action === 'off') {
        const platformOff=can(u,'products')&&!personal;reason=String(reason).trim();
        if(platformOff)must(reason.length>=2&&reason.length<=500,'请填写2至500字平台下架原因');
        if (product.status === 'off' && !product.pending_edit&&(!platformOff||product.off_source==='platform'&&product.off_reason===reason)) return {id:product.id,status:'off'};
        run("UPDATE products SET status='off',pending_edit=NULL,review_note='',off_source=?,off_reason=?,off_at=? WHERE id=?",platformOff?'platform':'seller',platformOff?reason:'卖家自行下架',now(),product.id);
      } else if (product.pending_edit) {
        run("UPDATE products SET pending_edit=NULL,review_note='已撤回修改申请' WHERE id=?",product.id);
      } else {
        if (product.status === 'canceled' || product.status === 'on' && product.review_note === '已撤回修改申请') return {id:product.id,status:product.status};
        must(product.status === 'pending', '当前没有待撤回的上架申请');
        run("UPDATE products SET status='canceled',review_note='已取消上架申请' WHERE id=?",product.id);
      }
      const platformOff=action==='off'&&can(u,'products')&&!personal;
      productNotice(product,action==='off'?'off':'withdrawn',action==='off'?platformOff?'商品已被平台下架':'商品已自行下架':'商品审核申请已撤回',`“${product.title}”${action==='off'?platformOff?`已被平台下架。下架原因：${reason}`:'由卖家自行下架':product.pending_edit?'的修改申请已撤回，原在售资料继续展示':'的上架申请已撤回'}${platformOff?'':'。'}`);
      audit(u,'product_status',{id:product.id,action,...(platformOff?{source:'platform',reason}:{})});
      return one('SELECT id,status,pending_edit FROM products WHERE id=?',product.id);
    });
  }
  function checkout(u, data) {
    const request = String(data.request_key || randomUUID());
    return tx(() => {
      const existing = one('SELECT * FROM orders WHERE buyer_id=? AND request_key=?', u.id, request);
      if (existing) return existing;
      const p = one("SELECT p.* FROM products p JOIN users u ON u.id=p.seller_id WHERE p.id=? AND u.account_status='active' AND p.status='on' AND (p.kind='personal' OR p.seller_id=1 OR u.merchant_status='approved')", Number(data.product_id));
      must(!p||p.seller_id!==u.id,'不能购买自己发布的商品');
      const quantity = Number(data.quantity || 1);
      must(p && Number.isInteger(quantity) && quantity > 0 && quantity <= p.stock, '商品库存不足或已下架');
      must(String(data.address || '').trim().length >= 5, '请填写收货人、手机号和详细地址');
      must(!data.payment||['balance','wechat'].includes(data.payment),'支付方式不正确');
      if(data.payment==='wechat')must(channels().wechat_payment,'微信支付尚未开通',503);
      const cfg = config();
      if (cfg.order_limit) {
        const statuses = cfg.limit_statuses.split(',').map(s => s.trim()).filter(Boolean);
        if (statuses.length) {
          let sql = `SELECT id FROM orders WHERE buyer_id=? AND status IN (${statuses.map(() => '?').join(',')})`; const args = [u.id, ...statuses];
          if (cfg.limit_scope === 'merchant') { sql += ' AND seller_id=?'; args.push(p.seller_id); }
          if (cfg.limit_scope === 'product') { sql += ' AND product_id=?'; args.push(p.id); }
          if (cfg.limit_period === 'day') { sql += ' AND created_at>=?'; args.push(`${day()}T00:00:00+08:00`); args[args.length - 1] = new Date(args.at(-1)).toISOString(); }
          must(!one(`${sql} LIMIT 1`, ...args), '当前订单达到 ERP 配置的一单限制，请完成或处理已有订单');
        }
      }
      const goods = p.price * quantity, shipping = p.shipping * quantity, charge = fee(goods, cfg.service_mode, cfg.service_value);
      const orderId = id(run('INSERT INTO orders(buyer_id,seller_id,product_id,title,quantity,goods,shipping,service,rule,address,request_key,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)', u.id, p.seller_id, p.id, p.title, quantity, goods, shipping, charge, JSON.stringify(cfg), String(data.address).slice(0, 500), request, now()));
      if(data.payment==='wechat'&&shipping+charge>0){
        change(u.id,'credit',-goods,goods,'payment_reserve',orderId,p.title);
        run("UPDATE orders SET status='unpaid',payment_method='wechat',payment_ref=?,expires_at=? WHERE id=?",`YWO${orderId}`,new Date(Date.now()+cfg.order_timeout_minutes*60000).toISOString(),orderId);
      }else{
        move(u.id, ESCROW, 'credit', goods, 'order_goods', orderId, p.title);
        move(u.id, ESCROW, 'cash', shipping, 'order_shipping', orderId, p.title);
        move(u.id, PLATFORM, 'cash', charge, 'order_service', orderId, p.title);
        run('UPDATE orders SET paid_at=? WHERE id=?',now(),orderId);
      }
      run('UPDATE products SET stock=stock-? WHERE id=?', quantity, p.id);
      const noticeOrder={id:orderId,seller_id:p.seller_id,title:p.title,quantity};
      if(data.payment==='wechat'&&shipping+charge>0){notify(u.id,`order-${orderId}-unpaid`,'订单已提交，等待付款',`${p.title} 已生成待付款订单，请在支付期限内完成付款。`,orderId);orderNotice(noticeOrder,'unpaid','新订单待付款','等待买家付款，付款成功后再安排发货。');}
      else{
        notify(u.id,`order-${orderId}-paid`,'订单付款成功',`${p.title} 已付款，等待销售方发货。`,orderId);
        notify(p.seller_id,`order-${orderId}-paid`,'新订单待发货',`${p.title}，${quantity}件，买家已付款，请及时处理发货。`,orderId);
        orderNotice(noticeOrder,'paid','新订单待发货','买家已付款，请及时跟进发货。');
      }
      return one('SELECT * FROM orders WHERE id=?', orderId);
    });
  }
  function completeOrder(u, orderId) {
    return tx(() => {
      const o = one('SELECT * FROM orders WHERE id=?', orderId); orderAccess(u, o);
      must(u.id === o.buyer_id || can(u,'order_complete'), '由买家确认收货', 403);
      must(o.status === 'shipped' || o.status === 'completed', '订单尚未发货');
      if (o.status === 'completed') return o;
      must(!activeRefund(o.id),'售后处理中，暂缓确认收货');
      const due=new Date(Date.now()+(JSON.parse(o.rule).merchant_settlement_days||0)*86400000).toISOString();
      run("UPDATE orders SET status='completed',completed_at=?,settlement_due_at=? WHERE id=?",now(),due,o.id);
      if(due<=now())settleOrder(o.id);
      const cfg = JSON.parse(o.rule); let child = one('SELECT inviter_id FROM users WHERE id=?', o.buyer_id);
      for (let level = 1; level <= 2 && child?.inviter_id; level++) {
        const recipient = child.inviter_id, rate = cfg.commission_projects==='none'?0:cfg[`commission_l${level}`], amount = Math.round((o.service - o.refunded_service) * rate);
        if (amount > 0) run('INSERT OR IGNORE INTO commissions(order_id,user_id,level,rate,amount,eligible_at,created_at) VALUES(?,?,?,?,?,?,?)', o.id, recipient, level, rate, amount, new Date(Date.now() + cfg.settlement_days * 86400000).toISOString(), now());
        child = one('SELECT inviter_id FROM users WHERE id=?', recipient);
      }
      notify(o.buyer_id,`order-${o.id}-completed`,'订单已确认收货',`${o.title} 已确认收货，交易完成。`,o.id);
      notify(o.seller_id,`order-${o.id}-completed`,'订单交易完成',`${o.title} 已确认收货，货款按该订单结算规则处理。`,o.id);
      orderNotice(o,'completed','订单已确认收货','收货已完成，货款按该订单结算规则处理。');
      return one('SELECT * FROM orders WHERE id=?', o.id);
    });
  }
  const activeRefund = orderId => one("SELECT id FROM refunds WHERE order_id=? AND status IN ('requested','awaiting_return','return_shipped','processing') LIMIT 1",orderId);
  function settleOrder(orderId){
    const o=one('SELECT * FROM orders WHERE id=?',orderId);
    if(!o||o.settled_at||o.status!=='completed'||activeRefund(o.id))return {settled:false};
    move(ESCROW,o.seller_id,'credit',o.goods-o.refunded_goods,'settlement_goods',o.id,o.title);
    move(ESCROW,o.seller_id,'cash',o.shipping-o.refunded_shipping,'settlement_shipping',o.id,o.title);
    run('UPDATE orders SET settled_at=?,goods_settled=?,shipping_settled=? WHERE id=?',now(),o.goods-o.refunded_goods,o.shipping-o.refunded_shipping,o.id);
    notify(o.seller_id,`order-${o.id}-settled`,'订单货款已结算',`${o.title} 的订单货款已结算至你的账户，可查看订单和收入明细。`,o.id);
    return {settled:true};
  }
  function closeOrder(orderId){return tx(()=>{
    const o=one('SELECT * FROM orders WHERE id=?',orderId);must(o,'订单不存在',404);
    if(o.status==='closed')return o;must(o.status==='unpaid','只有未付款订单可关闭');
    change(o.buyer_id,'credit',o.goods,-o.goods,'payment_release',o.id,'未付款订单关闭');
    run('UPDATE products SET stock=stock+? WHERE id=?',o.quantity,o.product_id);
    run("UPDATE orders SET status='closed' WHERE id=?",o.id);
    const expired=o.expires_at&&o.expires_at<=now();
    notify(o.buyer_id,`order-${o.id}-closed`,expired?'订单超时已关闭':'未付款订单已关闭',`${o.title} 的未付款订单已关闭，预占易货额已释放，可重新选购。`,o.id);
    orderNotice(o,'closed',expired?'订单超时已关闭':'未付款订单已关闭','订单未付款已关闭，预占库存和易货额已释放。');
    return one('SELECT * FROM orders WHERE id=?',o.id);
  });}
  function confirmPayment(orderId,result){return tx(()=>{
    const o=one('SELECT * FROM orders WHERE id=?',orderId);must(o,'订单不存在',404);
    must(result.out_trade_no===o.payment_ref&&result.amount?.total===o.shipping+o.service,'支付订单或金额不一致');
    if(o.status!=='unpaid'){must(o.transaction_id===result.transaction_id,'订单状态与渠道不一致，请财务核对');return o;}
    must(result.trade_state==='SUCCESS'&&result.transaction_id,'支付尚未成功');
    change(o.buyer_id,'credit',0,-o.goods,'payment_goods_out',o.id,o.title);change(ESCROW,'credit',o.goods,0,'payment_goods_in',o.id,o.title);
    if(o.shipping)change(ESCROW,'cash',o.shipping,0,'external_shipping_in',o.id,o.title);
    if(o.service)change(PLATFORM,'cash',o.service,0,'external_service_in',o.id,o.title);
    run("UPDATE orders SET status='paid',paid_at=?,transaction_id=?,payment_note='' WHERE id=?",now(),result.transaction_id,o.id);
    notify(o.buyer_id,`order-${o.id}-paid`,'订单付款成功',`${o.title} 已付款，等待销售方发货。`,o.id);
    notify(o.seller_id,`order-${o.id}-paid`,'新订单待发货',`${o.title}，${o.quantity}件，买家已付款，请及时处理发货。`,o.id);
    orderNotice(o,'paid','新订单待发货','买家已付款，请及时跟进发货。');
    return one('SELECT * FROM orders WHERE id=?',o.id);
  });}
  function refundQuote(o,quantity=1) {
    const remaining={goods:o.goods-o.refunded_goods,shipping:o.shipping-o.refunded_shipping,service:o.service-o.refunded_service},policy=JSON.parse(o.rule);
    const used=one("SELECT COALESCE(SUM(quantity),0) n FROM refunds WHERE order_id=? AND status='completed'",o.id).n;
    const maxQuantity=Math.max(0,Math.min(o.quantity-used,Math.ceil(remaining.goods/(o.goods/o.quantity))));
    must(Number.isInteger(quantity)&&quantity>=1&&quantity<=Math.max(1,maxQuantity),'售后件数超出剩余可申请数量');
    const share=amount=>Math.min(amount,Math.round(amount*quantity/Math.max(1,maxQuantity)));
    return {quantity,max_quantity:maxQuantity,goods:share(remaining.goods),shipping:policy.refund_shipping?share(remaining.shipping):0,service:policy.refund_service?share(remaining.service):0,max_goods:remaining.goods,max_shipping:policy.refund_shipping?remaining.shipping:0,max_service:policy.refund_service?remaining.service:0,refund_shipping:!!policy.refund_shipping,refund_service:!!policy.refund_service,basis:'按订单剩余可退金额和件数分摊，最后一次退还剩余分摊尾差；以销售方审核结果为准'};
  }
  function applyRefund(u, data) {
    return tx(() => {
      const o = one('SELECT * FROM orders WHERE id=?', Number(data.order_id));
      must(o?.buyer_id === u.id, '订单不存在', 404);
      must(['paid','shipped','completed','refunded'].includes(o.status),'此订单尚未付款或已关闭');
      const refundable = JSON.parse(o.rule);
      must(o.refunded_goods < o.goods || refundable.refund_shipping && o.refunded_shipping < o.shipping || refundable.refund_service && o.refunded_service < o.service, '订单已完成可退项目退款');
      must(!activeRefund(o.id), '此订单已有退款正在处理');
      const quote=data.quantity!==undefined?refundQuote(o,Number(data.quantity)):null;
      const goods = quote&&data.amount_mode!=='custom'?quote.goods:cents(data.goods), shipping = quote&&data.amount_mode!=='custom'?quote.shipping:cents(data.shipping || 0), charge = quote&&data.amount_mode!=='custom'?quote.service:cents(data.service || 0);
      const policy=JSON.parse(o.rule);
      must(policy.refund_shipping||shipping===0,'该订单的运费规则为不退还运费');
      must(policy.refund_service||charge===0,'该订单的服务费规则为不退还服务费');
      must(goods + shipping + charge > 0 && goods <= o.goods - o.refunded_goods && shipping <= o.shipping - o.refunded_shipping && charge <= o.service - o.refunded_service, '退款金额超过订单剩余金额');
      must(String(data.reason || '').trim(), '请填写退款说明');
      const refundId = id(run('INSERT INTO refunds(order_id,user_id,goods,shipping,service,type,reason,due_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)', o.id, u.id, goods, shipping, charge, data.type === 'return' ? 'return' : 'refund', String(data.reason).slice(0, 500), new Date(Date.now() + config().refund_hours * 3600000).toISOString(), now(), now()));
      if(quote)run('UPDATE refunds SET quantity=? WHERE id=?',quote.quantity,refundId);
      const timeRule=config();run('UPDATE refunds SET clock_start=?,timeout_scope=?,timeout_hours=?,due_at=? WHERE id=?',timeRule.refund_clock_start,timeRule.refund_timeout_scope,timeRule.refund_hours,timeRule.refund_clock_start==='review'?'':new Date(Date.now()+timeRule.refund_hours*3600000).toISOString(),refundId);
      notify(u.id, `refund-${refundId}-requested`, '退款申请已提交', `${o.title}：${data.reason}`, o.id);
      notify(o.seller_id,`refund-${refundId}-requested`,'收到售后申请',`${o.title} 收到买家售后申请，请查看订单并处理。`,o.id);
      return { id: refundId };
    });
  }
  function markRefundReviewed(refundId){const r=one('SELECT * FROM refunds WHERE id=?',refundId);if(r&&!r.reviewed_at)run('UPDATE refunds SET reviewed_at=?,due_at=? WHERE id=?',now(),r.clock_start==='review'?new Date(Date.now()+r.timeout_hours*3600000).toISOString():r.due_at,refundId);}
  function refundAction(u, refundId, data) {
    return tx(() => {
      const r = one('SELECT * FROM refunds WHERE id=?', refundId); must(r, '退款记录不存在', 404);
      const o = one('SELECT * FROM orders WHERE id=?', r.order_id); orderAccess(u, o);
      must(can(u,'refund_process') || sellerOwns(u,o), '需要销售方处理', 403);
      if (r.status === 'completed') return r;
      must(['requested','awaiting_return','return_shipped','processing'].includes(r.status), '退款已结束');
      let status;
      if(data.action==='reject'){must(r.status!=='processing','渠道处理中请先查单');status='rejected';}
      else if(o.payment_method==='wechat'&&(r.shipping+r.service)>0&&!data.channel_confirmed&&!(r.type==='return'&&r.status==='requested'))throw new BusinessError('该订单须原路退款，请由渠道退款接口处理');
      else if (r.type === 'return' && r.status === 'requested') {
        const returnAddress=String(data.return_address||(o.seller_id===PLATFORM?config().platform_return_address:'')||'').trim();must(returnAddress,'请提供退货地址和交接指引');
        status='awaiting_return';run('UPDATE refunds SET return_address=? WHERE id=?',returnAddress.slice(0,1000),r.id);
      }
      else {
        status = 'completed';
        if(r.status==='requested')notify(o.buyer_id,`refund-${r.id}-approved`,'退款审核通过',`${o.title} 的退款申请已通过，正在处理到账。`,o.id);
        const settled = o.goods_settled > 0;
        move(settled ? o.seller_id : ESCROW, o.buyer_id, 'credit', r.goods, 'refund_goods', r.id, o.title, settled);
        const shippingWasSettled = o.shipping_settled > 0;
        if(o.payment_method==='wechat'){
          if(r.shipping)change(shippingWasSettled?o.seller_id:ESCROW,'cash',-r.shipping,0,'external_shipping_refund',r.id,o.title,shippingWasSettled);
          if(r.service)change(PLATFORM,'cash',-r.service,0,'external_service_refund',r.id,o.title,true);
        }else{
          move(shippingWasSettled ? o.seller_id : ESCROW, o.buyer_id, 'cash', r.shipping, 'refund_shipping', r.id, o.title, shippingWasSettled);
          move(PLATFORM, o.buyer_id, 'cash', r.service, 'refund_service', r.id, o.title, true);
        }
        if(settled)run('UPDATE orders SET goods_settled=MAX(0,goods_settled-?) WHERE id=?',r.goods,o.id);
        const remainingFee = o.service - o.refunded_service - r.service;
        for (const c of all('SELECT * FROM commissions WHERE order_id=?', o.id)) {
          const target = Math.round(remainingFee * c.rate), reversal = c.amount - target;
          if (reversal > 0 && c.status === 'settled') move(c.user_id, PLATFORM, 'cash', reversal, 'commission_reversal', `${r.id}-${c.id}`, '退款佣金冲回；余额不足部分待后续抵扣', true);
          run('UPDATE commissions SET amount=?,status=? WHERE id=?', target, target === 0 ? 'reversed' : c.status, c.id);
        }
        const goodsFinished = o.refunded_goods + r.goods === o.goods;
        let shippingSettled = Math.max(0, o.shipping_settled - (shippingWasSettled ? r.shipping : 0));
        const retainedShipping = o.shipping - o.refunded_shipping - r.shipping;
        if (goodsFinished && !o.settled_at && !shippingWasSettled && retainedShipping > 0) {
          move(ESCROW, o.seller_id, 'cash', retainedShipping, 'refund_retained_shipping', r.id, '商品已退完，按订单规则结算保留运费');
          shippingSettled = retainedShipping;
        }
        let restocked = 0;
        if (data.restock) {
          const inferred = Math.floor(r.goods / (o.goods / o.quantity));
          restocked = Number(data.restock_quantity ?? inferred);
          must(r.goods > 0 && Number.isInteger(restocked) && restocked > 0 && restocked <= o.quantity - o.restocked_quantity, '请填写实际验收可重新入库的件数，不得超过订单尚未回库数量');
          run('UPDATE products SET stock=stock+? WHERE id=?', restocked, o.product_id);
        }
        run('UPDATE orders SET refunded_goods=refunded_goods+?,refunded_shipping=refunded_shipping+?,refunded_service=refunded_service+?,shipping_settled=?,restocked_quantity=restocked_quantity+?,status=? WHERE id=?', r.goods, r.shipping, r.service, shippingSettled, restocked, goodsFinished ? 'refunded' : o.status, o.id);
      }
      markRefundReviewed(r.id);
      run('UPDATE refunds SET status=?,note=?,updated_at=? WHERE id=?', status, String(data.note || '').slice(0, 500), now(), r.id);
      notify(o.buyer_id, `refund-${r.id}-${status}`, status === 'completed' ? '退款已到账' : status === 'rejected' ? '退款申请被驳回' : '退款审核通过，请退回商品', `${o.title}：易货额 ${(r.goods / 100).toFixed(2)}，现金 ${((r.shipping + r.service) / 100).toFixed(2)}。${data.note || ''}`, o.id);
      notify(o.seller_id,`refund-${r.id}-${status}`,status==='completed'?'订单退款已完成':status==='rejected'?'售后申请已驳回':'已通知买家退货',`${o.title} 的售后申请已更新，请查看订单售后记录。`,o.id);
      audit(u, 'refund', { id: r.id, status });
      return one('SELECT * FROM refunds WHERE id=?', r.id);
    });
  }
  function batchCreate(u, data) {
    requirePermission(u,'issuance');
    return tx(() => {
      const budget = cents(data.budget), cap = cents(data.price_cap); must(budget > 0 && cap > 0, '额度和收购上限须大于零');
      const source = data.source === 'recovery' ? 'recovery' : 'new';
      if (source === 'recovery') must(one("SELECT available FROM wallets WHERE user_id=1 AND asset='credit'").available >= budget, '平台回收易货额不足');
      const batchId = id(run('INSERT INTO batches(name,budget,price_cap,category_id,manual,source,created_at) VALUES(?,?,?,?,?,?,?)', String(data.name || '收购投放批次'), budget, cap, Number(data.category_id) || null, data.manual === false ? 0 : 1, source, now()));
      if(data.market_only){audit(u,'market_batch_create',{id:batchId,budget,cap,source});return{id:batchId,allocated:0,count:0};}
      if(data.offer_id){
        const task=allocateOffer(u,Number(data.offer_id),batchId);
        audit(u,'batch_create',{id:batchId,allocated:task.price,count:1});
        return{id:batchId,allocated:task.price,count:1,acquisition_id:task.id,status:task.status};
      }
      let allocated = 0, count = 0, cursor=0;
      while(allocated<budget){
        const offers=all("SELECT id,price,quantity FROM offers WHERE status='submitted' AND id>? AND price<=? AND (? IS NULL OR category_id=?) ORDER BY id LIMIT 200",cursor,Math.min(cap,budget-allocated),Number(data.category_id)||null,Number(data.category_id)||null);
        if(!offers.length)break;
        for(const o of offers){cursor=o.id;if(allocated+o.price*o.quantity>budget)continue;
          run('INSERT INTO acquisitions(offer_id,batch_id,price,status,created_at,quantity) VALUES(?,?,?,?,?,?)',o.id,batchId,o.price*o.quantity,data.manual===false?'awaiting_seller':'verify',now(),o.quantity);
          run("UPDATE offers SET status='processing' WHERE id=?",o.id);allocated+=o.price*o.quantity;count++;
        }
      }
      if(source==='recovery'&&allocated)change(PLATFORM,'credit',-allocated,allocated,'batch_recovery_reserve',batchId,'收购批次回收额度预占');
      run('UPDATE batches SET allocated=? WHERE id=?', allocated, batchId); audit(u, 'batch_create', { id: batchId, allocated, count });
      return { id: batchId, allocated, count };
    });
  }
  function allocateOffer(u,offerId,batchId){
    const offer=one('SELECT id,status,price,quantity,category_id FROM offers WHERE id=?',offerId);must(offer,'出让申请不存在',404);
    const existing=one('SELECT * FROM acquisitions WHERE offer_id=?',offer.id);
    if(existing){must(existing.batch_id===batchId&&!['canceled','rejected'].includes(existing.status),'该申请已有收购任务，请查看原任务');return existing;}
    must(offer.status==='submitted','该申请已取消或已处理，请刷新列表');
    const batch=one('SELECT * FROM batches WHERE id=?',batchId);must(batch,'收购批次不存在',404);must(batch.status==='active','该批次已暂停，请选择执行中的批次');
    const total=offer.price*offer.quantity;
    must(offer.price<=batch.price_cap,'期望单价超过该批次收购上限');
    must(!batch.category_id||batch.category_id===offer.category_id,'物品分类不符合该批次范围');
    must(batch.allocated+total<=batch.budget,'该批次剩余额度不足');
    const taskId=id(run('INSERT INTO acquisitions(offer_id,batch_id,price,status,created_at,quantity) VALUES(?,?,?,?,?,?)',offer.id,batch.id,total,batch.manual?'verify':'awaiting_seller',now(),offer.quantity));
    if(batch.source==='recovery')change(PLATFORM,'credit',-total,total,'offer_batch_reserve',taskId,'出让申请加入回收再投放批次');
    run("UPDATE offers SET status='processing' WHERE id=?",offer.id);run('UPDATE batches SET allocated=allocated+? WHERE id=?',total,batch.id);
    audit(u,'offer_assign_batch',{offer_id:offer.id,batch_id:batch.id,acquisition_id:taskId});
    return one('SELECT * FROM acquisitions WHERE id=?',taskId);
  }
  function assignOffer(u,offerId,batchId){requirePermission(u,'issuance');return tx(()=>allocateOffer(u,offerId,batchId));}
  function cancelOffer(u, offerId) {
    return tx(() => {
      const offer = one('SELECT id,user_id,status FROM offers WHERE id=?',offerId);
      must(offer && offer.user_id === u.id, '出让申请不存在或不属于本人',404);
      if (offer.status === 'canceled') return {id:offer.id,status:'canceled'};
      must(['submitted','processing'].includes(offer.status), '该申请已结束；已收购入库的物品请联系平台处理');
      const task = one('SELECT a.id,a.status,a.price,a.batch_id,b.source FROM acquisitions a JOIN batches b ON b.id=a.batch_id WHERE a.offer_id=?',offer.id);
      if (task) {
        must(['verify','awaiting_seller','awaiting_delivery'].includes(task.status), '该收购任务已结束');
        run("UPDATE acquisitions SET status='canceled',note=CASE WHEN note='' THEN '货主已取消出让申请' ELSE note || char(10) || '货主已取消出让申请' END WHERE id=?",task.id);
        run('UPDATE batches SET allocated=allocated-? WHERE id=?',task.price,task.batch_id);
        if (task.source === 'recovery') change(PLATFORM,'credit',task.price,-task.price,'offer_cancel_release',task.id,'货主取消出让，释放收购额度');
      }
      run("UPDATE offers SET status='canceled',canceled_at=? WHERE id=?",now(),offer.id);
      audit(u,'offer_cancel',{id:offer.id,acquisition_id:task?.id||null});
      return {id:offer.id,status:'canceled'};
    });
  }
  function acquisitionAction(u, acquisitionId, data) {
    return tx(() => {
      const a = one('SELECT a.*,o.user_id,o.title,o.description,o.category_id,o.emoji,o.image,b.source,b.budget,b.allocated,b.price_cap,b.status AS batch_status FROM acquisitions a JOIN offers o ON o.id=a.offer_id JOIN batches b ON b.id=a.batch_id WHERE a.id=?', acquisitionId); must(a, '收购任务不存在', 404);
      must(can(u,data.action==='accept'?'acquisition_receive':'acquisition_verify')||a.user_id===u.id&&data.action==='confirm','无权处理此收购任务',403);
      if (a.status === 'completed') return {id:a.id,status:a.status,product_id:a.product_id};
      if (data.action === 'confirm') {
        must(a.user_id === u.id, '不是本人的收购任务', 403); must(a.status === 'awaiting_seller', '当前状态不能确认');
        run("UPDATE acquisitions SET status='awaiting_delivery',confirmed_at=? WHERE id=?", now(),a.id);
      } else {
        requireAdmin(u);
        if (['verify','quote'].includes(data.action)) {
          must(['verify','awaiting_seller','awaiting_delivery'].includes(a.status),'任务已结束');
          const price=data.price===undefined?a.price:cents(data.price),delta=price-a.price;
          must(price>0&&price<=a.price_cap*a.quantity&&a.allocated+delta<=a.budget,'报价超出批次单价上限或可用额度');
          if(a.source==='recovery'&&delta)change(PLATFORM,'credit',-delta,delta,'quote_reserve',`${a.id}-${randomUUID()}`,'收购报价调整');
          run('UPDATE batches SET allocated=allocated+? WHERE id=?',delta,a.batch_id);
          run("UPDATE acquisitions SET price=?,status='awaiting_seller',note=?,instructions=?,confirmed_at=NULL WHERE id=?",price,String(data.note||''),String(data.instructions||config().acquisition_address),a.id);
          notify(a.user_id,`quote-${a.id}-${randomUUID()}`,'收购报价待确认',`${a.title}，${a.quantity}件，总额${price/100}易货额。${data.note||''}`,null,{type:'acquisition',id:a.id});
        }
        else if (data.action === 'accept') {
          must(a.batch_status==='active','投放批次已暂停，请先在ERP启用');
          must(a.status === 'awaiting_delivery', '货主尚未确认交接');
          if (a.source === 'recovery') {change(PLATFORM,'credit',0,-a.price,'acquisition_reissue_out',a.id,a.title);change(a.user_id,'credit',a.price,0,'acquisition_reissue_in',a.id,a.title);}
          else change(a.user_id, 'credit', a.price, 0, 'acquisition_issue', a.id, a.title);
          const productId = id(run("INSERT INTO products(seller_id,category_id,title,description,emoji,image,price,stock,status,created_at,original_price) VALUES(1,?,?,?,?,?,?,?,'on',?,?)", a.category_id, a.title, a.description, a.emoji,a.image, Math.max(1,Math.round(a.price / a.quantity * config().discount)),a.quantity,now(),Math.round(a.price/a.quantity)));
          run("UPDATE acquisitions SET status='completed',product_id=? WHERE id=?", productId, a.id);
          run('UPDATE batches SET spent=spent+? WHERE id=?', a.price, a.batch_id);
          run("UPDATE offers SET status='acquired' WHERE id=?", a.offer_id);
          notify(a.user_id, `acquisition-${a.id}`, '物品已验收入库，易货额到账', `${a.title}，发放 ${(a.price / 100).toFixed(2)} 易货额。`,null,{type:'acquisition',id:a.id});
        } else if(data.action==='reject'){
          must(['verify','awaiting_seller','awaiting_delivery'].includes(a.status),'任务已结束');
          run("UPDATE acquisitions SET status='rejected',note=? WHERE id=?",String(data.note||'核实未通过'),a.id);
          run("UPDATE offers SET status='rejected' WHERE id=?",a.offer_id);notify(a.user_id,`acquisition-rejected-${a.id}`,'收购申请未通过',`${a.title}：${String(data.note||'核实未通过')}。可修改资料后重新发布。`,null,{type:'acquisition',id:a.id});
          run('UPDATE batches SET allocated=allocated-? WHERE id=?',a.price,a.batch_id);
          if(a.source==='recovery')change(PLATFORM,'credit',a.price,-a.price,'batch_recovery_release',a.id,'收购驳回释放额度');
        }else throw new BusinessError('不支持的收购操作');
        audit(u, 'acquisition', { id: a.id, action: data.action });
      }
      return one('SELECT * FROM acquisitions WHERE id=?', a.id);
    });
  }
  function transfer(u, data) {
    return tx(() => {
      const request = String(data.request_key || randomUUID()); const existing = one('SELECT * FROM transfers WHERE sender_id=? AND request_key=?', u.id, request); if (existing) return existing;
      const recipient = resolveRecipient(data.recipient); must(recipient.id !== u.id, '无需转给自己');
      const asset = data.asset === 'cash' ? 'cash' : 'credit', amount = cents(data.amount); must(amount > 0, '转账金额须大于零');
      const quote=transferQuote(u,data),charge=quote.fee;
      if(data.quote_version)must(data.quote_version===quote.version,'手续费规则已更新，请重新确认转账');
      const cfg=config();
      for(const [key,start]of [[asset==='cash'?'transfer_daily':'credit_transfer_daily',day()],[asset==='cash'?'transfer_monthly':'credit_transfer_monthly',day().slice(0,7)+'-01']])if(cfg[key]){
        const total=one('SELECT COALESCE(SUM(amount),0) n FROM transfers WHERE sender_id=? AND asset=? AND created_at>=?',u.id,asset,new Date(`${start}T00:00:00+08:00`).toISOString()).n;must(total+amount<=cents(cfg[key]),'已达到配置的转账累计额度');
      }
      const transferId = id(run('INSERT INTO transfers(sender_id,recipient_id,asset,amount,fee,request_key,created_at) VALUES(?,?,?,?,?,?,?)', u.id, recipient.id, asset, amount, charge, request, now()));
      move(u.id, recipient.id, asset, amount, 'transfer', transferId, `平台内${asset === 'cash' ? '现金' : '易货额'}转账`);
      move(u.id, PLATFORM, 'cash', charge, 'transfer_fee', transferId, asset==='cash'?'现金转账手续费':'易货额转让手续费');
      return one('SELECT * FROM transfers WHERE id=?', transferId);
    });
  }
  function transferQuote(u,data){
    const recipient=resolveRecipient(data.recipient),asset=data.asset==='cash'?'cash':'credit',amount=cents(data.amount);must(amount>0,'金额须大于零');must(recipient.id!==u.id,'无需转给自己');
    const cfg=config(),mode=asset==='credit'?cfg.transfer_mode:cfg.cash_transfer_mode,value=asset==='credit'?cfg.transfer_value:cfg.cash_transfer_value,charge=fee(amount,mode,value);
    const balance=Object.fromEntries(wallets(u.id).map(w=>[w.asset,w.available]));
    return {recipient,asset,amount,fee:charge,cash_debit:charge+(asset==='cash'?amount:0),credit_debit:asset==='credit'?amount:0,sufficient:balance[asset]>=amount&&(balance.cash>=charge+(asset==='cash'?amount:0)),version:createHash('sha256').update(JSON.stringify([asset,mode,value])).digest('hex')};
  }
  function resolveRecipient(value) {
    let text = String(value || '').trim();
    if (/^https?:\/\//i.test(text)) {
      try { text = new URL(text).searchParams.get('receive') || ''; } catch { throw new BusinessError('平台收款链接无效'); }
    } else text = text.replace(/^pay:/, '');
    must(/^\d+$/.test(text), '请填写有效的平台账户、手机号或收款链接');
    const u = /^1\d{10}$/.test(text) ? one("SELECT id,name,phone FROM users WHERE phone=? AND role='user'", text) : one("SELECT id,name,phone FROM users WHERE id=? AND role='user'", Number(text));
    must(u, '收款账户不存在'); return { id: u.id, name: mask(u.name), phone: u.phone?`${u.phone.slice(0, 3)}****${u.phone.slice(-4)}`:'' };
  }
  function withdraw(u, data) {
    return tx(() => {
      const request = String(data.request_key || randomUUID()), existing = one('SELECT * FROM withdrawals WHERE user_id=? AND request_key=?', u.id, request); if (existing) return existing;
      const amount = cents(data.amount), cfg = config(); must(amount >= cents(cfg.withdraw_min) && amount <= cents(cfg.withdraw_max), '金额不符合 ERP 提现额度');
      const channel = data.channel || 'wechat';must(['wechat','alipay','bank'].includes(channel),'请选择微信或支付宝等有效提现方式');
      let wechatRecipient;
      if(channel==='wechat'){must(channels().wechat_withdrawal,'微信零钱包提现暂未开通，请稍后再试',503);wechatRecipient=one(`SELECT openid,appid FROM identities WHERE user_id=?${wechatAppId?' AND appid=?':''} ORDER BY rowid DESC LIMIT 1`,u.id,...(wechatAppId?[wechatAppId]:[]));must(wechatRecipient,'请先绑定本人微信');if(amount>=200000)must(one("SELECT id FROM users WHERE id=? AND realname_status='passed' AND realname_secret<>''",u.id),'该金额需先完成姓名实名核验');}
      let alipayRecipient;
      if(channel==='alipay'){
        must(channels().alipay_withdrawal,'支付宝提现暂未开通，请稍后再试',503);
        const account=String(data.alipay_account||'').trim(),name=String(data.alipay_name||'').trim();
        must(/^1\d{10}$/.test(account)||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account),'请填写支付宝绑定的手机号或邮箱');
        must(name&&name.length<=100,'请填写支付宝实名姓名');must(amount>=10,'支付宝提现金额至少0.10元');
        alipayRecipient={account,name};
      }
      const charge=fee(amount,cfg.withdrawal_fee_mode,cfg.withdrawal_fee_value);
      for(const [key,start] of [['withdrawal_daily',day()],['withdrawal_monthly',day().slice(0,7)+'-01']])if(cfg[key]){
        const total=one("SELECT COALESCE(SUM(amount),0) n FROM withdrawals WHERE user_id=? AND status NOT IN ('rejected','canceled','failed') AND created_at>=?",u.id,new Date(`${start}T00:00:00+08:00`).toISOString()).n;
        must(total+amount<=cents(cfg[key]),'已达到提现累计额度');
      }
      const bankRecipient = channel === 'bank' ? (data.recipient ? bankFromSecret(data.recipient) : bankDetails(data)) : null;
      must(channel !== 'bank' || bankRecipient || String(data.recipient || '').trim(), '请分别填写收款户名、银行卡号和开户银行');
      const recipient = channel==='alipay'?`支付宝 ${/^1\d{10}$/.test(alipayRecipient.account)?alipayRecipient.account.slice(0,3)+'****'+alipayRecipient.account.slice(-4):alipayRecipient.account.slice(0,2)+'***@'+alipayRecipient.account.split('@')[1]} · ${mask(alipayRecipient.name)}`:channel==='wechat'?'本人微信零钱':bankRecipient?bankLabel(bankRecipient):String(data.recipient).replace(/\d{8,}/g,n=>`${n.slice(0,4)}****${n.slice(-4)}`).slice(0,300);
      const secret=channel==='alipay'?JSON.stringify(alipayRecipient):channel==='bank'?(bankRecipient?JSON.stringify(bankRecipient):String(data.recipient)):JSON.stringify(wechatRecipient);
      const withdrawalId = id(run('INSERT INTO withdrawals(user_id,amount,channel,recipient,recipient_encrypted,request_key,created_at,updated_at,fee) VALUES(?,?,?,?,?,?,?,?,?)', u.id, amount, channel, recipient,encrypt(secret), request, now(), now(),charge));
      change(u.id, 'cash', -(amount+charge), amount+charge, 'withdraw_freeze', withdrawalId, channel === 'bank' ? '人工银行卡提现' : channel==='alipay'?'支付宝提现申请':'微信提现申请');
      return one('SELECT * FROM withdrawals WHERE id=?', withdrawalId);
    });
  }
  function withdrawalAction(u, withdrawalId, data) {
    must(['approve','reject','paid','failed'].includes(data.action),'不支持的提现操作');
    requirePermission(u,['paid','failed'].includes(data.action)?'withdraw_pay':'withdraw_review');
    return tx(() => {
      const w = one('SELECT * FROM withdrawals WHERE id=?', withdrawalId); must(w, '申请不存在', 404);
      must(!['completed','rejected','canceled','failed'].includes(w.status), '申请已结束'); let status;
      if (data.action === 'reject') { must(!w.channel_ref,'已发起渠道转账，请先查单'); status = 'rejected'; change(w.user_id, 'cash', w.amount+w.fee, -(w.amount+w.fee), 'withdraw_release', w.id, '提现驳回，金额已释放'); }
      else if(data.action==='failed'){
        must(w.status==='awaiting_channel'&&w.channel_ref,'当前申请未进入渠道待核对状态');must(String(data.note||'').trim()&&String(data.voucher||'').trim(),'请登记已核实未打款的说明和核对凭据');
        status='failed';change(w.user_id,'cash',w.amount+w.fee,-(w.amount+w.fee),'withdraw_release',w.id,'财务核实未打款，释放预占');
      }else if (data.action === 'paid') {
        must(w.channel === 'bank' && w.status === 'processing', '仅银行卡人工打款可登记完成');
        must(String(data.voucher || '').trim(), '请登记打款凭证或银行回单编号');const actualAmount=cents(data.paid_amount??w.amount/100),actualAt=data.paid_at?new Date(String(data.paid_at).length===16?data.paid_at+':00+08:00':data.paid_at):new Date();must(actualAmount===w.amount,'实际打款金额应与本次申请金额一致，请先核对回单');must(Number.isFinite(+actualAt),'请填写有效的实际打款时间');run('UPDATE withdrawals SET paid_amount=?,paid_at=? WHERE id=?',actualAmount,actualAt.toISOString(),w.id);
        status = 'completed'; change(w.user_id, 'cash', 0, -(w.amount+w.fee), 'withdraw_paid', w.id, '人工打款完成');if(w.fee)change(PLATFORM,'cash',w.fee,0,'withdraw_fee',w.id,'提现手续费');
      } else { must(w.status === 'requested', '已完成审核'); status = w.channel === 'bank' ? 'processing' : 'awaiting_channel'; }
      run('UPDATE withdrawals SET status=?,note=?,voucher=?,updated_at=? WHERE id=?', status, String(data.note || '').slice(0, 300), String(data.voucher || '').slice(0, 500), now(), w.id);
      if(data.action==='failed')run("UPDATE withdrawals SET channel_status='MANUAL_CONFIRMED_UNPAID' WHERE id=?",w.id);
      audit(u, 'withdrawal', { id: w.id, status }); return one('SELECT * FROM withdrawals WHERE id=?', w.id);
    });
  }
  function cancelWithdrawal(u,withdrawalId){return tx(()=>{const w=one('SELECT * FROM withdrawals WHERE id=? AND user_id=?',withdrawalId,u.id);must(w,'申请不存在',404);if(w.status==='canceled')return w;must(['requested','awaiting_channel'].includes(w.status)&&!w.channel_ref,'申请已进入打款流程，请联系财务');change(u.id,'cash',w.amount+w.fee,-(w.amount+w.fee),'withdraw_cancel',w.id,'用户撤销未打款申请');run("UPDATE withdrawals SET status='canceled',updated_at=? WHERE id=?",now(),w.id);return one('SELECT * FROM withdrawals WHERE id=?',w.id);});}
  function settingsUpdate(u, changes) {
    requirePermission(u,'settings');
    return tx(() => {
      const old = config();
      must(!Object.hasOwn(changes,'product_review')||changes.product_review===true,'商家与个人商品必须经平台审核后上架');
      for (const [key, value] of Object.entries(changes)) {
        const d = defaults[key]; must(d, `未知配置 ${key}`);
        must(typeof value === typeof d.value && (!d.options || d.options.includes(value)), `${d.label}格式不正确`);
        if (typeof value === 'number') must(Number.isFinite(value) && value >= d.min && value <= d.max, `${d.label}超出范围`);
      }
      const next = { ...old, ...changes };must(next.refund_clock_start!=='review'||next.refund_timeout_scope==='completion','审核后开始计时应统计到退款结束');must(next.withdraw_min<=next.withdraw_max,'提现下限不能超过上限');for(const prefix of ['service','transfer','cash_transfer','withdrawal_fee'])if(next[`${prefix}_mode`]==='rate')must(next[`${prefix}_value`]<=1,'比例请填写0到1之间的数'); must(next.commission_l1 + next.commission_l2 <= 1, '两级佣金合计不能超过手续费收入');
      for (const [key, value] of Object.entries(changes)) run('UPDATE settings SET value=?,updated_at=? WHERE key=?', JSON.stringify(value), now(), key);
      audit(u, 'settings', { before: old, changed: changes }); return config();
    });
  }
  function reviewProduct(u, productId, data) {
    requirePermission(u,'products');
    return tx(() => {
      const p = one('SELECT * FROM products WHERE id=?', productId); must(p, '商品不存在', 404);
      must(['approve','reject'].includes(data.action),'请选择通过或驳回');
      const approve = data.action === 'approve',note=String(data.note||'').trim();
      must(approve||note.length>=2,'请填写具体驳回原因（至少2字）');
      must(note.length<=500,'审核说明最多500字');
      must(p.status === 'pending' || p.pending_edit, '此商品当前没有待审核内容');
      must(data.review_version===productReviewVersion(p),'商品资料已更新，请关闭后重新打开审核');
      if (approve) {
        const categoryId = p.pending_edit ? JSON.parse(p.pending_edit).category_id : p.category_id;
        must(publishable(p.seller_id, categoryId,p.kind), '分类已停用、商家身份未开通或销售方账号已封禁，请修正后再上架');
      }
      if (p.pending_edit) {
        if (approve) { const e = JSON.parse(p.pending_edit); run('UPDATE products SET title=?,description=?,category_id=?,price=?,shipping=?,emoji=?,image=?,condition=? WHERE id=?', e.title, e.description, e.category_id, e.price, e.shipping, e.emoji, e.image, e.condition||'', p.id); }
        run('UPDATE products SET pending_edit=NULL,rejected_edit=?,review_note=? WHERE id=?', approve?null:p.pending_edit,note,p.id);
      } else run('UPDATE products SET status=?,review_note=? WHERE id=?', approve ? 'on' : 'rejected', note, p.id);
      run("UPDATE products SET reviewed_at=?,reviewed_by=? WHERE id=?",now(),u.id,p.id);
      if(approve)run("UPDATE products SET rejected_edit=NULL,off_source='',off_reason='',off_at='' WHERE id=?",p.id);
      const title=p.pending_edit?JSON.parse(p.pending_edit).title:p.title;
      productNotice(p,approve?'approved':'rejected',approve?p.pending_edit?'商品修改审核通过':'商品审核通过，已上架':p.pending_edit?'商品修改未通过审核':'商品上架申请未通过',`“${title}”${approve?p.pending_edit?'的修改资料已生效':'已审核通过并上架':`审核未通过：${note}。${p.pending_edit?'原在售资料继续展示':'请修改资料后重新提交'}`}。`);
      audit(u, 'product_review', { id:p.id,approve,note,submission:p.pending_edit?'edit':'listing',seller_id:p.seller_id,title }); return one('SELECT id,status,review_note,reviewed_at,reviewed_by FROM products WHERE id=?',p.id);
    });
  }
  function settleCommissions(u,at=now()) {
    requirePermission(u,'commissions');
    return tx(() => {
      let count = 0;
      for (const c of all("SELECT * FROM commissions WHERE status='pending' AND eligible_at<=? AND NOT EXISTS (SELECT 1 FROM refunds r WHERE r.order_id=commissions.order_id AND r.status IN ('requested','awaiting_return','return_shipped','processing')) ORDER BY eligible_at,id LIMIT 200", at)) {
        move(PLATFORM, c.user_id, 'cash', c.amount, 'commission_settle', c.id, `订单 #${c.order_id} ${c.level}级佣金`);
        run("UPDATE commissions SET status='settled' WHERE id=?", c.id); count++;
      }
      audit(u, 'commission_settle', { count }); return { count };
    });
  }
  function signin(u) {
    return tx(() => {
      const existing = one('SELECT * FROM signins WHERE user_id=? AND day=?', u.id, day()); if (existing) return { ...existing, already: true };
      const reward = cents(config().signin_reward);
      run('INSERT INTO signins(user_id,day,amount,created_at) VALUES(?,?,?,?)', u.id, day(), reward, now());
      change(u.id, 'credit', reward, 0, 'signin_issue', `${u.id}-${day()}`, '每日签到奖励'); return { amount: reward, already: false };
    });
  }
  function referral(u,q={}) {
    const p=page(q),stat=config().referral_stat;
    const kinds="'acquisition_issue','acquisition_reissue_in','signin_issue','settlement_goods_in','transfer_in','demo_opening'";
    const rows=stat==='balance'?all("SELECT u.id,u.name,u.phone,w.available AS balance,0 AS acquired FROM users u JOIN wallets w ON w.user_id=u.id AND w.asset='credit' WHERE u.inviter_id=? ORDER BY u.id DESC LIMIT ? OFFSET ?",u.id,p.limit,p.offset):all(`WITH direct AS (SELECT id,name,phone FROM users WHERE inviter_id=? ORDER BY id DESC LIMIT ? OFFSET ?) SELECT d.id,d.name,d.phone,w.available AS balance,COALESCE(SUM(CASE WHEN l.amount>0 AND l.kind IN (${kinds}) THEN l.amount ELSE 0 END),0) AS acquired FROM direct d JOIN wallets w ON w.user_id=d.id AND w.asset='credit' LEFT JOIN ledger l ON l.user_id=d.id AND l.asset='credit' GROUP BY d.id ORDER BY d.id DESC`,u.id,p.limit,p.offset);
    const total=stat==='balance'?one("SELECT COALESCE(SUM(w.available),0) AS n FROM users u JOIN wallets w ON w.user_id=u.id AND w.asset='credit' WHERE u.inviter_id=?",u.id).n:one(`SELECT COALESCE(SUM(l.amount),0) AS n FROM users u JOIN ledger l ON l.user_id=u.id AND l.asset='credit' WHERE u.inviter_id=? AND l.amount>0 AND l.kind IN (${kinds})`,u.id).n;
    return {count:one('SELECT COUNT(*) AS n FROM users WHERE inviter_id=?',u.id).n,total,users:rows.map(r=>({...r,name:mask(r.name),phone:r.phone?`${r.phone.slice(0,3)}****${r.phone.slice(-4)}`:''})),commissions:all('SELECT * FROM commissions WHERE user_id=? ORDER BY id DESC LIMIT 50',u.id),stat};
  }
  return { db, one, all, run, tx, config, audit,auditIntegrity, notify, notifyStaff, orderNotice, wallets, change, move, page, createUser, products, saveProduct, productStatus, cancelOffer, checkout, completeOrder, applyRefund, refundQuote, refundAction, batchCreate, assignOffer, acquisitionAction, transfer, resolveRecipient, withdraw, withdrawalAction, settingsUpdate, productReviewVersion, reviewProduct, settleCommissions, signin, referral, requireAdmin,requireMerchant,sellerOwns,orderAccess,decrypt,encrypt,permissions,can,requirePermission,fee,transferQuote,cancelWithdrawal,activeRefund,settleOrder,closeOrder,confirmPayment,markRefundReviewed };
}
