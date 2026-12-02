import {PLATFORM_AVATAR} from '../public/identity-ui.js';
import {randomUUID} from 'node:crypto';
import {must} from './errors.mjs';
import {now} from './db.mjs';
export const reportCategories={prohibited:'违禁或危险商品',counterfeit:'假冒品牌或盗版',misleading:'虚假宣传或描述不符',fraud:'价格或交易欺诈',offsite:'诱导站外交易',copyright:'盗用图片或侵权',harassment:'骚扰或不当内容',other:'其他问题'};
export function mobileChatScope(userId,portal){return portal==='merchant'?{where:"t.seller_id=? AND t.channel='seller'",args:[userId]}:{where:"(t.buyer_id=? OR (t.seller_id=? AND t.channel='seller'))",args:[userId,userId]};}
export function mobileChatUnread(s,userId,portal){
 if(!['client','merchant'].includes(portal))return 0;
 const scope=mobileChatScope(userId,portal);
 return s.one(`SELECT COUNT(*) n FROM conversations t LEFT JOIN conversation_reads r ON r.conversation_id=t.id AND r.user_id=? AND r.portal=? JOIN conversation_messages x ON x.conversation_id=t.id AND x.id>COALESCE(r.last_id,0) WHERE ${scope.where} AND NOT(x.sender_id=? AND x.sender_portal=?)`,userId,portal,...scope.args,userId,portal).n;
}
export const clientChatUnread=(s,userId)=>mobileChatUnread(s,userId,'client');
export function tradeContact(s){
 const page=q=>s.page(q),count=(sql,...args)=>s.one(sql,...args).n;
 function conversation(u,portal,id){
  const t=s.one('SELECT * FROM conversations WHERE id=?',id);must(t,'会话不存在或无权访问',404);
  if(portal==='erp'){s.requirePermission(u,'conversations');must(t.channel==='platform','会话不存在或无权访问',404);}
  else must(portal==='client'&&(t.buyer_id===u.id||t.channel==='seller'&&t.seller_id===u.id)||portal==='merchant'&&t.channel==='seller'&&t.seller_id===u.id,'会话不存在或无权访问',404);
  return t;
 }
 const own=(u,portal)=>portal==='erp'?{where:"t.channel='platform'",args:[]}:mobileChatScope(u.id,portal);
 const card=(t,u,portal)=>{const{seller_account_status,seller_merchant_status,buyer_avatar,seller_avatar,...fields}=t;return({...fields,order_id:portal==='client'&&t.buyer_id===u.id?t.order_id:null,product_available:t.product_status==='on'&&seller_account_status==='active'&&(t.kind==='personal'||t.seller_id===1||seller_merchant_status==='approved'),peer_avatar:portal==='erp'||t.buyer_id!==u.id?buyer_avatar:t.channel==='platform'?PLATFORM_AVATAR:seller_avatar,peer_name:portal==='erp'?t.buyer_name:t.buyer_id===u.id?t.channel==='platform'?'平台客服':t.seller_name:t.buyer_name});};
 const columns="t.id,t.buyer_id,t.seller_id,t.product_id,t.channel,t.created_at,t.updated_at,t.last_message_id,p.title,p.image,p.price,p.status product_status,p.kind,v.account_status seller_account_status,v.merchant_status seller_merchant_status,(SELECT id FROM orders WHERE buyer_id=t.buyer_id AND product_id=t.product_id ORDER BY id DESC LIMIT 1) order_id,b.name buyer_name,b.avatar buyer_avatar,v.name seller_name,v.avatar seller_avatar,m.body last_body";
 const joins='conversations t JOIN products p ON p.id=t.product_id JOIN users b ON b.id=t.buyer_id JOIN users v ON v.id=t.seller_id LEFT JOIN conversation_messages m ON m.id=t.last_message_id';
 async function route({path,method,u,portal,data,q,send,sendImage}){
  const evidence=path.match(/^\/api\/report-evidence(?:\/([a-f0-9-]{36}))?$/);
  if(evidence){
   must(u,'请先登录',401);
   if(method==='POST'&&!evidence[1]){
    must(portal==='client','请从客户端上传举报凭证',403);const b=Buffer.from(String(data.base64||''),'base64');
    const mime=b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':b[0]===255&&b[1]===216&&b[2]===255?'image/jpeg':b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'image/webp':'';
    must(mime&&b.length<=5*1024*1024,'请上传5MB以内的PNG、JPG或WebP图片');
    must(count('SELECT COUNT(*) n FROM report_evidence WHERE user_id=? AND created_at>=?',u.id,new Date(Date.now()-86400000).toISOString())<s.config().report_attachment_daily_limit,'今天凭证上传较多，请稍后再试',429);
    const id=randomUUID();s.run('INSERT INTO report_evidence(id,user_id,mime,body,created_at) VALUES(?,?,?,?,?)',id,u.id,mime,b,now());send({id});return true;
   }
   if(method==='GET'&&evidence[1]){
    if(portal==='erp')s.requirePermission(u,'reports');const row=s.one(`SELECT mime,body FROM report_evidence WHERE id=?${portal==='erp'?'':' AND user_id=?'}`,evidence[1],...(portal==='erp'?[]:[u.id]));must(row,'凭证不存在或无权访问',404);sendImage(row.body,row.mime);return true;
   }
   return false;
  }
  if(!['/api/reports','/api/report-categories','/api/conversations'].includes(path)&&!/^\/api\/(reports|conversations)\/\d+(?:\/(messages|read))?$/.test(path))return false;
  must(u,'请先登录',401);
  if(path==='/api/report-categories'&&method==='GET'){send(reportCategories);return true;}
  if(path.startsWith('/api/reports')){
   if(portal==='erp')s.requirePermission(u,'reports');else must(portal==='client','请从客户端查看本人举报',403);
   if(path==='/api/reports'&&method==='POST'){
    must(portal==='client','请从客户端提交举报',403);const p=s.one('SELECT p.id,p.seller_id,p.status,p.kind,v.account_status,v.merchant_status FROM products p JOIN users v ON v.id=p.seller_id WHERE p.id=?',Number(data.product_id));must(p&&p.seller_id!==u.id,'商品不存在或不能举报自己的商品');must(p.status==='on'&&p.account_status==='active'&&(p.kind==='personal'||p.seller_id===1||p.merchant_status==='approved')||s.one('SELECT id FROM orders WHERE buyer_id=? AND product_id=? LIMIT 1',u.id,p.id),'商品不存在或无权举报',404);
    const category=String(data.category||''),detail=String(data.detail||'').trim(),images=Array.isArray(data.images)?data.images:[];
    must(Object.hasOwn(reportCategories,category)&&detail.length>=10&&detail.length<=2000,'请选择举报类型并填写10至2000字情况说明');
    must(images.length<=3&&images.every(v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v)&&s.one('SELECT id FROM report_evidence WHERE id=? AND user_id=?',v,u.id)),'最多上传3张本人提交的凭证');
    const result=s.tx(()=>{
     const old=s.one("SELECT id FROM product_reports WHERE reporter_id=? AND product_id=? AND status='pending'",u.id,p.id);if(old)return{id:old.id,duplicate:true};
     must(count('SELECT COUNT(*) n FROM product_reports WHERE reporter_id=? AND created_at>=?',u.id,new Date(Date.now()-86400000).toISOString())<s.config().report_daily_limit,'今天提交较多，请稍后再试',429);
     const at=now(),r=s.run('INSERT INTO product_reports(reporter_id,product_id,seller_id,category,detail,images,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)',u.id,p.id,p.seller_id,category,detail,JSON.stringify(images),at,at),id=Number(r.lastInsertRowid);
     s.audit(u,'report_submitted',{report_id:id,product_id:p.id,category});s.notify(u.id,`report-${id}`,'商品举报已提交','平台将核对举报内容，可在“我的举报”查看处理结果。',null,{type:'report',id});s.notifyStaff('reports',`report-review-${id}`,'收到商品举报',`商品 #${p.id}：${reportCategories[category]}`,{type:'report',id});return{id,duplicate:false};
    });send(result);return true;
   }
   const match=path.match(/^\/api\/reports\/(\d+)$/);
   if(match&&method==='POST'){
    must(portal==='erp','仅ERP可处理举报',403);const status=String(data.status||''),resolution=String(data.resolution||'').trim();must(['resolved','dismissed'].includes(status)&&resolution.length>=2&&resolution.length<=1000,'请选择处理结果并填写2至1000字说明');
    const result=s.tx(()=>{const r=s.one('SELECT id,reporter_id,status FROM product_reports WHERE id=?',Number(match[1]));must(r,'举报不存在',404);must(r.status==='pending','该举报已处理，请刷新');s.run('UPDATE product_reports SET status=?,resolution=?,reviewer_id=?,updated_at=? WHERE id=?',status,resolution,u.id,now(),r.id);s.audit(u,'report_reviewed',{report_id:r.id,status,resolution});s.notify(r.reporter_id,`report-result-${r.id}`,'商品举报已有处理结果',resolution,null,{type:'report',id:r.id});return{ok:true};});send(result);return true;
   }
   if(method==='GET'){
    const args=[],where=[];if(portal!=='erp'){where.push('r.reporter_id=?');args.push(u.id);}if(match){where.push('r.id=?');args.push(Number(match[1]));}else if(q.status){must(['pending','resolved','dismissed'].includes(q.status),'处理状态不正确');where.push('r.status=?');args.push(q.status);}
    const condition=where.length?' WHERE '+where.join(' AND '):'',p=page(q),rows=s.all(`SELECT r.*,p.title,p.image,p.price,u.name reporter_name FROM product_reports r JOIN products p ON p.id=r.product_id JOIN users u ON u.id=r.reporter_id${condition} ORDER BY r.id DESC LIMIT ? OFFSET ?`,...args,p.limit,p.offset);
    if(match){must(rows[0],'举报不存在或无权访问',404);send(rows[0]);}else send({items:rows,total:count(`SELECT COUNT(*) n FROM product_reports r${condition}`,...args),...p});return true;
   }
   return false;
  }
  if(portal==='erp')s.requirePermission(u,'conversations');
  if(path==='/api/conversations'&&method==='POST'){
   must(portal==='client','请从商品页联系销售方或平台',403);const p=s.one('SELECT p.id,p.seller_id,p.status,p.kind,u.account_status,u.merchant_status FROM products p JOIN users u ON u.id=p.seller_id WHERE p.id=?',Number(data.product_id)),channel=String(data.channel||'seller');
   must(p&&['seller','platform'].includes(channel),'商品不存在');must(p.status==='on'&&p.account_status==='active'&&(p.kind==='personal'||p.seller_id===1||p.merchant_status==='approved')||s.one('SELECT id FROM orders WHERE buyer_id=? AND product_id=? LIMIT 1',u.id,p.id),'商品已下架，请从已有订单联系平台');
   must(channel==='platform'||p.seller_id!==u.id,'不能与自己创建会话');const actual=channel==='platform'||p.seller_id===1?'platform':'seller',at=now();
   const result=s.tx(()=>{s.run('INSERT OR IGNORE INTO conversations(buyer_id,seller_id,product_id,channel,created_at,updated_at) VALUES(?,?,?,?,?,?)',u.id,p.seller_id,p.id,actual,at,at);return s.one('SELECT id FROM conversations WHERE buyer_id=? AND product_id=? AND channel=?',u.id,p.id,actual);});send(result);return true;
  }
  if(path==='/api/conversations'&&method==='GET'){
   const p=page(q),scope=own(u,portal),items=s.all(`SELECT ${columns},(SELECT COUNT(*) FROM conversation_messages x WHERE x.conversation_id=t.id AND x.id>COALESCE((SELECT last_id FROM conversation_reads WHERE conversation_id=t.id AND user_id=? AND portal=?),0) AND NOT(x.sender_id=? AND x.sender_portal=?)) unread FROM ${joins} WHERE ${scope.where} ORDER BY t.updated_at DESC,t.id DESC LIMIT ? OFFSET ?`,u.id,portal,u.id,portal,...scope.args,p.limit,p.offset).map(t=>card(t,u,portal));send({items,total:count(`SELECT COUNT(*) n FROM conversations t WHERE ${scope.where}`,...scope.args),unread:mobileChatUnread(s,u.id,portal),...p});return true;
  }
  const m=path.match(/^\/api\/conversations\/(\d+)(?:\/(messages|read))?$/);if(!m)return false;const t=conversation(u,portal,Number(m[1]));
  if(method==='GET'&&!m[2]){
   const before=Math.max(0,Number(q.before)||0),after=Math.max(0,Number(q.after)||0),args=[t.id],terms=['m.conversation_id=?'];if(before){terms.push('m.id<?');args.push(before);}if(after){terms.push('m.id>?');args.push(after);}
   const rows=s.all(`SELECT m.id,m.sender_id,m.sender_portal,m.body,m.created_at,u.name sender_name,CASE WHEN m.sender_portal='erp' THEN '${PLATFORM_AVATAR}' ELSE u.avatar END sender_avatar FROM conversation_messages m JOIN users u ON u.id=m.sender_id WHERE ${terms.join(' AND ')} ORDER BY m.id ${after?'ASC':'DESC'} LIMIT 51`,...args);const has_more=rows.length>50,items=rows.slice(0,50);if(!after)items.reverse();send({conversation:card(s.one(`SELECT ${columns} FROM ${joins} WHERE t.id=?`,t.id),u,portal),items,has_more});return true;
  }
  if(method==='POST'&&m[2]==='messages'){
   const body=String(data.body||'').trim(),key=String(data.request_key||'');must(body.length>=1&&body.length<=2000&&/^[a-zA-Z0-9-]{8,100}$/.test(key),'消息请填写1至2000字');
   const result=s.tx(()=>{const old=s.one('SELECT id FROM conversation_messages WHERE conversation_id=? AND sender_id=? AND request_key=?',t.id,u.id,key);if(old)return old;
    must(count('SELECT COUNT(*) n FROM conversation_messages WHERE sender_id=? AND created_at>=?',u.id,new Date(Date.now()-60000).toISOString())<s.config().chat_minute_limit,'发送较快，请稍后再试',429);
    const at=now(),id=Number(s.run('INSERT INTO conversation_messages(conversation_id,sender_id,sender_portal,body,request_key,created_at) VALUES(?,?,?,?,?,?)',t.id,u.id,portal,body,key,at).lastInsertRowid);s.run('UPDATE conversations SET last_message_id=?,updated_at=? WHERE id=?',id,at,t.id);
    if(portal==='erp')s.notify(t.buyer_id,`chat-${id}`,'平台客服回复了你',body.slice(0,100),null,{type:'conversation',id:t.id});
    else if(t.channel==='platform')s.notifyStaff('conversations',`chat-${id}`,'收到客户咨询',body.slice(0,100),{type:'conversation',id:t.id});
    else s.notify(u.id===t.buyer_id?t.seller_id:t.buyer_id,`chat-${id}`,'你收到一条商品咨询',body.slice(0,100),null,{type:'conversation',id:t.id});return{id};});send(result);return true;
  }
  if(method==='POST'&&m[2]==='read'){
   const id=Math.min(t.last_message_id,Math.max(0,Number(data.last_id)||0));s.run('INSERT INTO conversation_reads(conversation_id,user_id,portal,last_id) VALUES(?,?,?,?) ON CONFLICT(conversation_id,user_id,portal) DO UPDATE SET last_id=MAX(last_id,excluded.last_id)',t.id,u.id,portal,id);s.run("UPDATE messages SET seen=1 WHERE user_id=? AND related_type='conversation' AND related_id=? AND ref IN (SELECT 'chat-'||id FROM conversation_messages WHERE conversation_id=? AND id<=?)",u.id,t.id,t.id,id);send({ok:true,...(['client','merchant'].includes(portal)?{unread:mobileChatUnread(s,u.id,portal)+count("SELECT COUNT(*) n FROM messages WHERE user_id=? AND seen=0 AND related_type<>'conversation'",u.id)}:{})});return true;
  }
  return false;
 }
 return{route};
}
