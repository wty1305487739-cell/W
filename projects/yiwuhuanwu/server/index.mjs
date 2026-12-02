import {marketAcquisition} from './market-acquisition.mjs';
import {ensureMarketplaceCategories} from './marketplace-categories.mjs';
import {tradeContact,mobileChatUnread} from './trade-contact.mjs';
import {responseSecurity,sameOriginRequest} from './http-security.mjs';
import {AUTH_ERROR} from './auth-crypto.mjs';
import {AccountBannedError} from './errors.mjs';
import {adminRecords} from './admin-records.mjs';
import {adminDirectory} from './admin-directory.mjs';
import {userManagement} from './user-management.mjs';
import {passwordAuth} from './password-auth.mjs';
import {accountCredentials} from './account-credentials.mjs';
import {accountHelp} from './account-help.mjs';
import {messageCenter} from './messages.mjs';
import {realnames} from './realnames.mjs';
import {directSales} from './direct-sales.mjs';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes, createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { openDatabase, seedDemo, now, day, defaults, PLATFORM } from './db.mjs';
import { providers } from './providers.mjs';
import { operations } from './operations.mjs';
import { service, BusinessError, must, cents, mask } from './service.mjs';
import { cookieName, cookiePath, hasPortalRole, portalProfile, checkPortalRoute } from './portals.mjs';
import { shippingAddress } from './contact-details.mjs';
import { experience } from './experience.mjs';
import { serveStatic } from './static-files.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const publicRoot = resolve(root, 'public');
if(existsSync(resolve(root,'.env')))process.loadEnvFile(resolve(root,'.env'));
const tokenHash = value => createHash('sha256').update(value).digest('hex');
const accountPath=value=>/^\/api\/(client|merchant|erp)\/(login|register|auth\/(recover|recovery\/setup|email-reset\/complete|support(?:\/password)?))(\?|$)/.test(value);
function dateBoundary(value, end = false) {
  must(/^\d{4}-\d{2}-\d{2}$/.test(value), '查询日期请使用年-月-日格式');
  const date = new Date(`${value}T00:00:00+08:00`);
  must(Number.isFinite(date.getTime()), '查询日期不正确');
  return new Date(date.getTime() + (end ? 86400000 : 0)).toISOString();
}
async function body(req) {
  const chunks=[];let size=0;const limit=accountPath(req.url)||/^\/api\/(client|merchant|erp)\/auth\/(password|identifiers)(\?|$)/.test(req.url)?16384:7500000;
  for await(const chunk of req){size+=chunk.length;if(size>limit)throw new BusinessError('文件或请求过大',413);chunks.push(chunk);}
  const text=Buffer.concat(chunks).toString('utf8');req.rawBody=text;if(!text)return{};
  try{const data=JSON.parse(text);must(data&&typeof data==='object'&&!Array.isArray(data),'请求格式不正确');return data;}catch{throw new BusinessError('请求格式不正确');}
}
export function createApplication({ database = process.env.DB_PATH || resolve(root, 'data/app.sqlite'), demo = process.env.APP_DEMO === '1',provider=providers(),dataKeyPath=process.env.DATA_KEY_PATH||resolve(root,'data/recipient.key'),uploadsRoot=process.env.UPLOADS_PATH||resolve(publicRoot,'uploads'),jobs=true,jobIntervalMs=30000 } = {}) {
  must(!(process.env.NODE_ENV==='production'&&demo),'生产环境不能使用体验数据');const db = openDatabase(database); if (demo) demo=seedDemo(db)!==false;ensureMarketplaceCategories(db);
  const keyPath=dataKeyPath;mkdirSync(resolve(keyPath,'..'),{recursive:true});
  if(!existsSync(keyPath))writeFileSync(keyPath,randomBytes(32),{mode:0o600});
  const s = service(db,{dataKey:readFileSync(keyPath),channels:()=>provider.capabilities(),wechatAppId:provider.appid});
  const ops=operations(s,provider);
  const passwords=passwordAuth(s);
  const credentials=accountCredentials(s);
  const help=accountHelp(s,credentials);
  const inbox=messageCenter(s);
  const trade=tradeContact(s);
  const marketBuyer=marketAcquisition(s);
  const identity=realnames(s,provider);
  const server = createServer(async (req, res) => {
    responseSecurity(res);const method = req.method;let url,path;
    const send = (data, status = 200, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(data)); };
    try {
      try{url=new URL(req.url,'http://localhost');path=url.pathname;}catch{throw new BusinessError('请求地址不正确',400);}
      if (!path.startsWith('/api/')) {
        if(path==='/'||path==='/mobile-preview.html'){res.writeHead(302,{Location:path==='/'?'/client':'/client/preview'});res.end();return;}
        const entry = path.match(/^\/(client|merchant|erp)(?:\/|\/index\.html)?$/);
        if(/^\/erp\/preview\/?$/.test(path)){res.writeHead(302,{Location:'/erp'});res.end();return;}
        const preview = path.match(/^\/(client|merchant|erp)\/preview\/?$/);
        const builtEntry=entry&&process.env.APP_WEB_BUILD==='1'?resolve(publicRoot,'app-ui',entry[1],'index.html'):null;
        const file = path.startsWith('/uploads/')?resolve(uploadsRoot,decodeURIComponent(path).slice(9)):entry?builtEntry&&existsSync(builtEntry)?builtEntry:resolve(publicRoot,entry[1],'index.html'):preview?resolve(publicRoot,preview[1],'preview.html'):resolve(publicRoot, `.${decodeURIComponent(path)}`);
        must((file.startsWith(`${publicRoot}/`)||file.startsWith(`${uploadsRoot}/`)) && existsSync(file), '页面不存在', 404);
        must(serveStatic(req,res,file,{privateFile:path.startsWith('/uploads/'),requestPath:path}),'页面不存在',404);return;
      }
      req.clientIP=process.env.TRUST_PROXY==='1'?String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',')[0].trim():req.socket.remoteAddress;
      const data = ['POST','PUT','PATCH'].includes(method) ? await body(req) : {};
      if(path==='/api/auth/wechat/callback'){res.writeHead(302,{Location:`/api/client/auth/wechat/callback${url.search}`});res.end();return;}
      const scoped=path.match(/^\/api\/(client|merchant|erp)(\/.*)$/);
      const portal=scoped?.[1];
      const publicEndpoint=path==='/api/health'||['/api/payments/notify','/api/refunds/notify','/api/withdrawals/notify'].includes(path);
      must(portal||publicEndpoint,'请使用对应网页的独立接口入口',404);
      if(scoped)path=`/api${scoped[2]}`;sameOriginRequest(req,portal);
      const cookie = portal ? new RegExp(`(?:^|;\\s*)${cookieName(portal)}=([^;]+)`).exec(req.headers.cookie || '')?.[1] : null;
      const account = cookie ? s.one("SELECT u.id,u.phone,u.email,u.username,u.name,u.role,u.account_status,u.merchant_status,u.realname_status,u.inviter_id,u.staff_role,u.avatar,u.merchant_info,(u.recovery_key_hash<>'') AS recovery_configured FROM sessions t JOIN users u ON u.id=t.user_id WHERE t.token=? AND t.portal=? AND t.expires_at>? AND (t.portal!='erp' OR t.last_seen_at='' OR t.last_seen_at>?)", tokenHash(cookie), portal, now(),new Date(Date.now()-s.config().erp_idle_minutes*60000).toISOString()) : null;
      if(account&&portal==='erp'&&path!=='/api/messages/status')s.run("UPDATE sessions SET last_seen_at=? WHERE token=? AND (last_seen_at='' OR last_seen_at<?)",now(),tokenHash(cookie),new Date(Date.now()-60000).toISOString());
      const u = account && hasPortalRole(account,portal) ? portalProfile(account,portal,s) : null;
      const login=(user,redirect)=>{
        must(hasPortalRole(user,portal),AUTH_ERROR,401);
        const token=randomBytes(32).toString('hex');
        // 密码复核与会话插入放在同一短事务，和跨进程恢复事务串行，阻止旧密码验完后补建会话。
        s.tx(()=>{
          const current=s.one('SELECT password,auth_version,account_status,role,staff_role,merchant_status FROM users WHERE id=?',user.id);
          must(current&&hasPortalRole(current,portal),AUTH_ERROR,401);
          if(path==='/api/login')must(current.password===user.password&&current.auth_version===user.auth_version,AUTH_ERROR,401);
          s.run('INSERT INTO sessions(token,user_id,expires_at,portal,last_seen_at) VALUES(?,?,?,?,?)',tokenHash(token),user.id,new Date(Date.now()+(portal==='erp'?s.config().erp_session_hours*3600000:7*86400000)).toISOString(),portal,now());
          s.audit(user,'login',{portal,method:'password',ip:req.clientIP});
        });
        const profile=portalProfile({...Object.fromEntries(['id','name','phone','email','username','inviter_id','role','merchant_status','realname_status','staff_role','avatar','merchant_info'].map(k=>[k,user[k]])),recovery_configured:!!user.recovery_key_hash},portal,s);
        send(redirect?{}:{user:profile},redirect?302:200,{'Set-Cookie':`${cookieName(portal)}=${token}; Path=${cookiePath(portal)}; HttpOnly; SameSite=Lax; Max-Age=604800${process.env.COOKIE_SECURE==='1'||process.env.NODE_ENV==='production'?'; Secure':''}`,...(redirect?{Location:redirect}:{}),...(path==='/api/auth/wechat/callback'?{'Set-Cookie':[`${cookieName(portal)}=${token}; Path=${cookiePath(portal)}; HttpOnly; SameSite=Lax; Max-Age=604800${process.env.COOKIE_SECURE==='1'||process.env.NODE_ENV==='production'?'; Secure':''}`,'yiwu_wechat_state_client=; Path=/api/client/auth/wechat; HttpOnly; SameSite=Lax; Max-Age=0']}:{} )});
      };
      const q = Object.fromEntries(url.searchParams);
      if(portal)checkPortalRoute(portal,path,method,data,q,u,s);
      if(await help.route({path,method,portal,u,data,q,req,send}))return;
      if(await marketBuyer.route({path,method,portal,u,data,q,send}))return;
      let m;
      if(method==='POST'&&(m=path.match(/^\/api\/admin\/users\/(\d+)\/password$/)))return send(await credentials.adminReset({u,portal,id:Number(m[1]),data,ip:req.clientIP}));
      if(method==='POST'&&path==='/api/auth/identifiers')return send(await credentials.identifiers({u,data,ip:req.clientIP}));
      if(method==='POST'&&path==='/api/auth/password'){const result=await credentials.selfPassword({u,data,ip:req.clientIP});return send(result,200,{'Set-Cookie':`${cookieName(portal)}=; Path=${cookiePath(portal)}; HttpOnly; SameSite=Lax; Max-Age=0`});}
      if(method==='POST'&&(['/api/auth/sms','/api/auth/sms/send'].includes(path)||/^\/api\/admin\/users\/\d+\/email-reset$/.test(path)||path==='/api/auth/email-reset/complete'))throw new BusinessError(AUTH_ERROR,410);
      if(method==='POST'&&path==='/api/auth/wechat'){must(u,AUTH_ERROR,401);must(provider.capabilities().wechat_login,'微信绑定暂未开通',503);return send({url:'/api/client/auth/wechat'});}
      if(method==='POST'&&['/api/register','/api/auth/recover','/api/auth/recovery/setup'].includes(path)){
        must(portal!=='erp','ERP不提供注册或找回入口',403);
        const result=path==='/api/register'?await passwords.register({data,portal,ip:req.clientIP}):path==='/api/auth/recover'?await passwords.recover({data,ip:req.clientIP}):await passwords.setup({data,u,ip:req.clientIP});
        if(cookie&&path==='/api/register')s.run('DELETE FROM sessions WHERE token=? AND portal=?',tokenHash(cookie),portal);
        return send(result,200,{'Set-Cookie':`${cookieName(portal)}=; Path=${cookiePath(portal)}; HttpOnly; SameSite=Lax; Max-Age=0${process.env.COOKIE_SECURE==='1'||process.env.NODE_ENV==='production'?'; Secure':''}`});
      }
      if(await trade.route({method,path,u,portal,data,q,send,sendImage:(bytes,mime)=>{res.writeHead(200,{'Content-Type':mime,'Cache-Control':'private, no-store'});res.end(bytes);}}))return;
      if(await adminRecords(s).route({path,method,u,q,portal,send}))return;
      if(await adminDirectory(s,provider).route({path,method,u,q,portal,send}))return;
      if(await userManagement(s).route({method,path,u,data,q,portal,send}))return;
      if(await directSales(s,provider).route({method,path,u,data,q,send,portal}))return;
      if(await identity.route({method,path,u,data,q,send,portal}))return;
      if(await experience(s,provider).route({method,path,u,data,q,send,portal}))return;
      if(await ops.route({method,path,u,data,q,send,login,req,portal}))return;
      if (method === 'GET' && path === '/api/health') return send({ status: 'ok', database: 'sqlite', demo,version:'0.14.0' });
      if (method === 'GET' && path === '/api/bootstrap') {
        const cfg = s.config();
        const {sms,...channels}=provider.capabilities();
        const notices=u?s.one("SELECT COUNT(*) total,COALESCE(SUM(related_type<>'conversation'),0) system FROM messages WHERE user_id=? AND seen=0",u.id):{total:0,system:0};
        return send({ account_help_pending:portal==='erp'&&u?.role==='admin'?s.one("SELECT COUNT(*) n FROM account_help_threads WHERE status='open'").n:0,user: u, portal, demo,version:'0.14.0',message_cursor:u?s.one('SELECT COALESCE(MAX(id),0) id FROM messages WHERE user_id=?',u.id).id:0,system_unread:notices.system,unread:u?['client','merchant'].includes(portal)?mobileChatUnread(s,u.id,portal)+notices.system:notices.total:0, categories: s.all('SELECT * FROM categories ORDER BY sort,id'), settings: Object.fromEntries(['realname_mode','service_mode','service_value','transfer_mode','transfer_value','signin_reward','product_review','refund_service','refund_shipping','withdraw_min','withdraw_max','withdrawal_fee_mode','withdrawal_fee_value','cash_transfer_mode','cash_transfer_value','brand_name','brand_logo','icp_number','support_contact'].map(k => [k, cfg[k]])), channels });
      }
      if (method === 'POST' && path==='/api/login') {
        const user=await passwords.authenticate({data,portal,ip:req.clientIP});
        login(user);return;
      }
      if (method === 'POST' && path === '/api/logout') { if(u)s.audit(u,'logout',{portal});if (cookie) s.run('DELETE FROM sessions WHERE token=? AND portal=?', tokenHash(cookie),portal); return send({ ok: true }, 200, { 'Set-Cookie': `${cookieName(portal)}=; Path=${cookiePath(portal)}; HttpOnly; SameSite=Lax; Max-Age=0` }); }
      if (method === 'GET' && path === '/api/products') return send(s.products(u, {...q,manage:false,personal:false}));
      if (method === 'GET' && path === '/api/trades') {const policy=s.config().trade_policy;return send(s.all("SELECT o.id,o.title,CASE WHEN ?='original' THEN o.goods ELSE o.goods-o.refunded_goods END AS goods,o.completed_at,b.name AS buyer,s.name AS seller,EXISTS(SELECT 1 FROM refunds r WHERE r.order_id=o.id AND r.status IN ('requested','awaiting_return','return_shipped','processing')) after_sale FROM orders o JOIN users b ON b.id=o.buyer_id JOIN users s ON s.id=o.seller_id WHERE o.completed_at IS NOT NULL AND o.status IN ('completed','refunded') AND (?='original' OR (?='net' AND o.goods>o.refunded_goods) OR (?='hide' AND o.refunded_goods=0 AND o.refunded_shipping=0 AND o.refunded_service=0)) ORDER BY o.completed_at DESC,o.id DESC LIMIT 30",policy,policy,policy,policy).map(r => ({ ...r, buyer: mask(r.buyer), seller: mask(r.seller) })));}
      must(u, '请先登录', 401);
      if(inbox.route({method,path,u,q,send,portal}))return;
      if(method==='GET'&&path==='/api/receive-qr'){
        const target=`${process.env.PUBLIC_ORIGIN||`http://${req.headers.host}`}/client?receive=${u.id}#wallet`;
        try{const {stdout}=await promisify(execFile)(process.env.PYTHON_BIN||'python3',['-c','import sys,qrcode,qrcode.image.svg; sys.stdout.buffer.write(qrcode.make(sys.argv[1],image_factory=qrcode.image.svg.SvgPathImage).to_string())',target],{maxBuffer:1000000});res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'no-store'});res.end(stdout);return;}catch{throw new BusinessError('收款二维码组件未安装，请使用平台账户或手机号收款',503);}
      }

      if (method === 'GET' && path === '/api/wallet') return send({ accounts: s.wallets(u.id), ledger: s.all('SELECT * FROM ledger WHERE user_id=? ORDER BY id DESC LIMIT ? OFFSET ?', u.id, s.page(q).limit, s.page(q).offset), signed: !!s.one('SELECT day FROM signins WHERE user_id=? AND day=?', u.id, day()) });
      if (method === 'POST' && path === '/api/signin') return send(s.signin(u));
      if (method === 'GET' && path === '/api/referral') return send(s.referral(u,q));
      if (method === 'GET' && path === '/api/recipient') return send(s.resolveRecipient(q.account));
      if (method === 'POST' && path === '/api/transfers') return send(s.transfer(u, data));
      if (method === 'POST' && path === '/api/withdrawals') {if(data.profile_id){must(data.channel==='bank','微信或支付宝提现不使用银行卡资料');const profile=s.one('SELECT secret FROM payout_profiles WHERE id=? AND user_id=?',Number(data.profile_id),u.id);must(profile,'银行卡资料不存在');data.recipient=s.decrypt(profile.secret);}return send(s.withdraw(u,data));}
      if (method === 'GET' && path === '/api/withdrawals') return send(ops.withdrawalList(u,q));
      if (method === 'GET' && path === '/api/offers') return send(s.all('SELECT o.*,a.id AS acquisition_id,a.status AS acquisition_status,a.price AS acquisition_price FROM offers o LEFT JOIN acquisitions a ON a.offer_id=o.id WHERE o.user_id=? ORDER BY o.id DESC LIMIT ? OFFSET ?', u.id, s.page(q).limit, s.page(q).offset));
      if (method === 'POST' && (m = path.match(/^\/api\/offers\/(\d+)\/cancel$/))) return send(s.cancelOffer(u,Number(m[1])));
      if (method === 'POST' && path === '/api/offers') {
        must(String(data.title || '').trim() && String(data.description || '').trim(), '请填写物品名称、成色和说明');
        must(s.one('SELECT c.id FROM categories c JOIN categories p ON p.id=c.parent_id WHERE c.id=? AND c.enabled=1 AND p.enabled=1', Number(data.category_id)), '请选择可用二级分类');
        const quantity=Number(data.quantity||1);must(Number.isInteger(quantity)&&quantity>0&&quantity<=100000,'物品数量不正确');
        const amount = cents(data.price); must(amount > 0, '期望收购价须大于零');
        const image=String(data.image||'');must(!image||image.startsWith('/uploads/'),'请使用上传图片');
        const result = s.run('INSERT INTO offers(user_id,category_id,title,description,price,emoji,image,created_at,quantity,handover) VALUES(?,?,?,?,?,?,?,?,?,?)', u.id, Number(data.category_id), String(data.title).slice(0,100), String(data.description).slice(0,3000), amount, String(data.emoji || '📦').slice(0,12),image, now(),quantity,String(data.handover||'').slice(0,1000)); return send({ id: Number(result.lastInsertRowid) });
      }
      if (method === 'POST' && (m = path.match(/^\/api\/acquisitions\/(\d+)$/))) return send(s.acquisitionAction(u, Number(m[1]), data));
      if (method === 'GET' && path === '/api/orders') {
        const p = s.page(q); let where = 'buyer_id=?', owner = u.id;
        if (q.manage === '1') { if (s.can(u,'orders')) { where = 'seller_id=?'; owner = 1; } else { s.requireMerchant(u); where = 'seller_id=?'; } }
        return send(s.all(`SELECT orders.*,(SELECT id FROM refunds WHERE order_id=orders.id ORDER BY id DESC LIMIT 1) AS refund_id,(SELECT status FROM refunds WHERE order_id=orders.id ORDER BY id DESC LIMIT 1) AS refund_status FROM orders WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, owner, p.limit, p.offset));
      }
      if (method === 'POST' && path === '/api/orders') {
        if(data.address_id){const a=s.one('SELECT name,phone,address FROM addresses WHERE id=? AND user_id=?',Number(data.address_id),u.id);must(a,'收货地址不存在');data.address=`${a.name} ${a.phone} ${a.address}`;}
        if(data.shipping_name!==undefined||data.shipping_phone!==undefined){const a=shippingAddress({...data,name:data.shipping_name,phone:data.shipping_phone});data.address=`${a.name} ${a.phone} ${a.address}`;}
        return send(await ops.createOrder(u,data,req.clientIP,/MicroMessenger/i.test(req.headers['user-agent']||'')));
      }
      if (method === 'POST' && (m = path.match(/^\/api\/orders\/(\d+)\/complete$/))) return send(s.completeOrder(u, Number(m[1])));
      if (method === 'POST' && (m = path.match(/^\/api\/orders\/(\d+)\/ship$/))) {
        return send(s.tx(()=>{const o = s.one('SELECT * FROM orders WHERE id=?', Number(m[1])); s.orderAccess(u,o); must(s.can(u,'shipping') || s.sellerOwns(u,o), '需要销售方发货', 403); must(o.status === 'paid', '当前订单不能发货'); must(String(data.logistics || '').trim(), '请填写物流公司和单号'); const days=JSON.parse(o.rule).auto_receive_days??7;s.run("UPDATE orders SET status='shipped',logistics=?,shipped_at=?,auto_receive_at=? WHERE id=?",String(data.logistics).slice(0,200),now(),days?new Date(Date.now()+days*86400000).toISOString():null,o.id);s.notify(o.buyer_id,`order-${o.id}-shipped`,'订单已发货',`${o.title} 已发货，请查看物流并留意收货。`,o.id);s.notify(o.seller_id,`order-${o.id}-shipped`,'订单发货已登记',`${o.title} 已登记发货，等待买家收货。`,o.id);s.orderNotice(o,'shipped','订单已发货',`物流：${String(data.logistics).trim().slice(0,200)}。等待买家收货。`);return{ok:true};}));
      }
      if (method === 'POST' && path === '/api/refunds') return send(s.applyRefund(u, data));
      if (method === 'GET' && path === '/api/refunds') return send(s.all("SELECT r.*,o.title FROM refunds r JOIN orders o ON o.id=r.order_id WHERE (r.user_id=? OR (o.seller_id=? AND (?=1 OR EXISTS(SELECT 1 FROM products p WHERE p.id=o.product_id AND p.kind='personal')))) AND (? IS NULL OR r.order_id=?) ORDER BY r.id DESC LIMIT ? OFFSET ?",u.id,u.id,u.merchant_status==='approved'?1:0,Number(q.order)||null,Number(q.order)||null,s.page(q).limit,s.page(q).offset));
      if (method === 'POST' && (m = path.match(/^\/api\/refunds\/(\d+)$/))) return send(await ops.refundAction(u, Number(m[1]), data));
      if (method === 'GET' && path === '/api/manage/products') return send(s.products(u,{...q,manage:true}));
      if (method === 'POST' && path === '/api/manage/products') return send(s.saveProduct(u,data));
      if (method === 'POST' && (m=path.match(/^\/api\/manage\/products\/(\d+)\/status$/))) return send(s.productStatus(u,Number(m[1]),data.action,{reason:data.reason}));
      if (method === 'POST' && (m=path.match(/^\/api\/manage\/products\/(\d+)$/))) return send(s.saveProduct(u,data,Number(m[1])));
      if (method === 'POST' && path === '/api/upload') {
        const buffer=Buffer.from(String(data.base64||''),'base64');
        let extension;
        if(buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) extension='png';
        else if(buffer[0]===255&&buffer[1]===216&&buffer[2]===255) extension='jpg';
        else if(buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP') extension='webp';
        must(extension&&buffer.length<=5*1024*1024,'请上传 5MB 内的 PNG、JPEG 或 WebP 图片');
        const name=`${randomBytes(16).toString('hex')}.${extension}`;mkdirSync(uploadsRoot,{recursive:true});writeFileSync(resolve(uploadsRoot,name),buffer);return send({url:`/uploads/${name}`});
      }
      if(path.startsWith('/api/admin/')) {
        s.requireAdmin(u);
        const section=path.split('/')[3];
        const permission={settings:'settings',stats:'dashboard',users:method==='POST'?'merchant_review':'users',orders:'orders',signins:'issuance_read',transfers:'finance',referral:'users',categories:'categories',products:'products',batches:method==='POST'?'issuance':'acquisition_read',acquisitions:'acquisition_read',refunds:'refund_read',withdrawals:path.endsWith('/recipient')?'recipient_read':method==='POST'?(['paid','failed'].includes(data.action)?'withdraw_pay':'withdraw_review'):null,commissions:'commissions',ledger:'reconcile',audit:'audit'}[section];
        if(permission)s.requirePermission(u,permission);
        if(method==='GET'&&path==='/api/admin/settings') return send({values:s.config(),definitions:defaults});
        if(method==='POST'&&path==='/api/admin/settings') return send(s.settingsUpdate(u,data));
        if(method==='GET'&&path==='/api/admin/stats') return send({users:s.one("SELECT COUNT(*) AS n FROM users WHERE role='user'").n,orders:s.one('SELECT COUNT(*) AS n FROM orders').n,products:s.one('SELECT COUNT(*) AS n FROM products').n,pending_refunds:s.one("SELECT COUNT(*) AS n FROM refunds WHERE status IN ('requested','awaiting_return','return_shipped','processing')").n,issuance:s.can(u,'issuance_read')?s.one("SELECT COALESCE(SUM(amount),0) AS total FROM ledger WHERE kind IN ('acquisition_issue','signin_issue')").total:null,recovery:s.can(u,'issuance_read')?s.wallets(PLATFORM):[],channels:provider.capabilities()});
        if(method==='GET'&&path==='/api/admin/orders')return send(s.all('SELECT orders.*,(SELECT id FROM refunds WHERE order_id=orders.id ORDER BY id DESC LIMIT 1) AS refund_id,(SELECT status FROM refunds WHERE order_id=orders.id ORDER BY id DESC LIMIT 1) AS refund_status FROM orders ORDER BY id DESC LIMIT ? OFFSET ?',s.page(q).limit,s.page(q).offset));
        if(method==='GET'&&path==='/api/admin/signins')return send(s.all('SELECT s.*,u.name FROM signins s JOIN users u ON u.id=s.user_id ORDER BY s.day DESC,s.user_id DESC LIMIT ? OFFSET ?',s.page(q).limit,s.page(q).offset));
        if(method==='GET'&&path==='/api/admin/transfers')return send(s.all('SELECT t.*,s.name AS sender,r.name AS recipient FROM transfers t JOIN users s ON s.id=t.sender_id JOIN users r ON r.id=t.recipient_id ORDER BY t.id DESC LIMIT ? OFFSET ?',s.page(q).limit,s.page(q).offset));
        if(method==='GET'&&(m=path.match(/^\/api\/admin\/referral\/(\d+)$/))){const target=s.one('SELECT id FROM users WHERE id=?',Number(m[1]));must(target,'用户不存在',404);return send(s.referral(target,q));}
        if(method==='POST'&&path==='/api/admin/categories') {
          const parent=Number(data.parent_id)||null;must(String(data.name||'').trim(),'请填写分类名称');
          if(parent)must(s.one('SELECT id FROM categories WHERE id=? AND parent_id IS NULL',parent),'上级须为一级分类');
          if(data.id){must(parent!==Number(data.id),'分类不能关联自身');must(!parent||!s.one('SELECT id FROM categories WHERE parent_id=?',Number(data.id)),'已有下级分类，不能改为二级分类');s.run('UPDATE categories SET name=?,parent_id=?,sort=?,enabled=? WHERE id=?',String(data.name),parent,Number(data.sort)||0,data.enabled===false?0:1,Number(data.id));}
          else s.run('INSERT INTO categories(name,parent_id,sort,enabled) VALUES(?,?,?,?)',String(data.name),parent,Number(data.sort)||0,data.enabled===false?0:1);return send({ok:true});
        }
        if(method==='POST'&&(m=path.match(/^\/api\/admin\/products\/(\d+)\/review$/)))return send(s.reviewProduct(u,Number(m[1]),data));
        if(method==='POST'&&path==='/api/admin/batches')return send(s.batchCreate(u,data));
        if(method==='GET'&&path==='/api/admin/batches')return send(s.all(`SELECT ${s.can(u,'issuance_read')?'*':'id,name,status,manual,created_at'} FROM batches WHERE market_direct=0 ${q.status?'AND status=?':''} ORDER BY id DESC LIMIT ? OFFSET ?`,...(q.status?[q.status]:[]),s.page(q).limit,s.page(q).offset));
        if(method==='POST'&&(m=path.match(/^\/api\/admin\/batches\/(\d+)$/))){must(['active','paused'].includes(data.status),'请选择启用或暂停');s.run('UPDATE batches SET status=? WHERE id=?',data.status,Number(m[1]));s.audit(u,'batch_status',{id:Number(m[1]),status:data.status});return send({ok:true});}
        if(method==='GET'&&path==='/api/admin/refunds'){
          let where='1=1';const args=[];if(q.status){where+=' AND r.status=?';args.push(q.status);}if(q.order){where+=' AND r.order_id=?';args.push(Number(q.order));}if(q.user){where+=' AND r.user_id=?';args.push(Number(q.user));}if(q.from){where+=' AND r.created_at>=?';args.push(dateBoundary(q.from));}if(q.to){where+=' AND r.created_at<?';args.push(dateBoundary(q.to,true));}if(q.overdue==='1'){where+=" AND r.due_at<>'' AND (r.status='requested' OR (r.timeout_scope='completion' AND r.status IN ('awaiting_return','return_shipped','processing'))) AND r.due_at<?";args.push(now());}
          return send(s.all(`SELECT r.*,o.title,CASE WHEN r.due_at<>'' AND (r.status='requested' OR (r.timeout_scope='completion' AND r.status IN ('awaiting_return','return_shipped','processing'))) AND r.due_at<? THEN 1 ELSE 0 END AS overdue FROM refunds r JOIN orders o ON o.id=r.order_id WHERE ${where} ORDER BY r.id DESC LIMIT ? OFFSET ?`,now(),...args,s.page(q).limit,s.page(q).offset));
        }
        if(method==='GET'&&path==='/api/admin/withdrawals')return send(ops.withdrawalList(u,q,true));
        if(method==='POST'&&(m=path.match(/^\/api\/admin\/withdrawals\/(\d+)$/)))return send(await ops.withdrawalAction(u,Number(m[1]),data));
        if(method==='GET'&&(m=path.match(/^\/api\/admin\/withdrawals\/(\d+)\/recipient$/))){const w=s.one('SELECT recipient_encrypted FROM withdrawals WHERE id=?',Number(m[1]));must(w,'提现记录不存在',404);s.audit(u,'withdrawal_recipient_view',{id:Number(m[1])});return send({recipient:s.decrypt(w.recipient_encrypted)});}
        if(method==='POST'&&path==='/api/admin/commissions/settle')return send(s.settleCommissions(u));
        if(method==='GET'&&path==='/api/admin/commissions')return send(s.all('SELECT c.*,u.name FROM commissions c JOIN users u ON u.id=c.user_id ORDER BY c.id DESC LIMIT ? OFFSET ?',s.page(q).limit,s.page(q).offset));
        if(method==='GET'&&path==='/api/admin/ledger')return send(ops.ledger(u,q,true));
        if(method==='GET'&&path==='/api/admin/audit')return send(s.all('SELECT * FROM audit ORDER BY id DESC LIMIT ? OFFSET ?',s.page(q).limit,s.page(q).offset));
      }
      throw new BusinessError('接口不存在',404);
    }catch(error){if(!error.status)console.error({event:'request_error',path:url?.pathname||'',error:error.name});send({error:error instanceof AccountBannedError?error.message:accountPath(url?.pathname||'')?AUTH_ERROR:error.status?error.message:'服务处理失败，请查看后台日志'},error.status||500,error.retryAfter?{'Retry-After':String(error.retryAfter)}:{});}
  });
  let running=false;
  const timer=jobs?setInterval(async()=>{if(running)return;running=true;try{await ops.runJobs({id:1,role:'admin'});}catch(e){console.error('定时任务失败',e.message);}finally{running=false;}},jobIntervalMs):null;
  timer?.unref();server.on('close',()=>clearInterval(timer));
  return {server,db,service:s,operations:ops};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const app=createApplication();const port=Number(process.env.PORT||3000),host=process.env.HOST||'127.0.0.1';
  app.server.listen(port,host,()=>console.log(`Local: http://${host}:${port}\n三端入口：/client /merchant /erp\nAPP_DEMO=${process.env.APP_DEMO==='1'?'1（体验数据）':'0'}`));
  const stop=()=>app.server.close(()=>{app.db.close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
}
