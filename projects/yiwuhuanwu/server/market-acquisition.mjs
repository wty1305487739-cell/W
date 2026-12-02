import {must,cents} from './service.mjs';
import {now} from './db.mjs';
export function marketAcquisition(s){
 const get=id=>s.one('SELECT a.*,b.name batch_name,b.source,b.status batch_status FROM market_acquisitions a JOIN batches b ON b.id=a.batch_id WHERE a.id=?',id);
 async function route({path,method,u,portal,q,data,send}){
  const seller=path==='/api/platform-acquisitions',match=path.match(/^\/api\/admin\/market-acquisitions(?:\/(\d+))?$/);
  if(!seller&&!match&&path!=='/api/admin/market-products'&&path!=='/api/admin/market-batches')return false;
  must(u,'请先登录',401);
  if(seller){must(method==='GET','不支持的操作',405);must(['client','merchant'].includes(portal),'请使用本人账号',403);const p=s.page(q);send(s.all('SELECT id,source_product_id,title,price,status,note,created_at,received_at FROM market_acquisitions WHERE seller_id=? ORDER BY id DESC LIMIT ? OFFSET ?',u.id,p.limit,p.offset));return true;}
  must(portal==='erp','请从ERP处理',403);s.requirePermission(u,'acquisition_read');
  if(path==='/api/admin/market-products'&&method==='GET'){send(s.products(u,{...q,source:'external',manage:false,personal:false}));return true;}
  if(path==='/api/admin/market-batches'&&method==='POST'){must(false,'商城已改为直接收购，无需新建批次，请刷新页面',410);}
  if(match&&!match[1]&&method==='GET'){
   const p=s.page(q),where=q.status?" WHERE a.status=?":'',args=q.status?[q.status]:[];
   must(!q.status||['awaiting_delivery','completed','canceled'].includes(q.status),'收购状态不正确');
   send({items:s.all(`SELECT a.*,u.name seller_name,b.name batch_name FROM market_acquisitions a JOIN users u ON u.id=a.seller_id JOIN batches b ON b.id=a.batch_id${where} ORDER BY a.id DESC LIMIT ? OFFSET ?`,...args,p.limit,p.offset),total:s.one(`SELECT COUNT(*) n FROM market_acquisitions a${where}`,...args).n});return true;
  }
  if(match&&!match[1]&&method==='POST'){
   s.requirePermission(u,'acquisition_verify');s.requirePermission(u,'issuance');
   const key=String(data.request_key||''),price=cents(data.price),enteredNote=String(data.note||'').trim();
   must(/^[\w-]{8,100}$/.test(key)&&price>0,'请填写大于零的收购易货额');must(enteredNote.length<=1000,'交接备注最多1000字');
   const note=enteredNote||String(s.config().acquisition_address||'').trim().slice(0,1000)||'平台直接收购，请与平台确认交接方式。';
   const result=s.tx(()=>{
    const previous=s.one('SELECT id,status FROM market_acquisitions WHERE request_key=?',key);if(previous)return previous;
    const p=s.one("SELECT p.* FROM products p JOIN users u ON u.id=p.seller_id JOIN categories c ON c.id=p.category_id JOIN categories parent ON parent.id=c.parent_id WHERE p.id=? AND p.seller_id<>1 AND p.status='on' AND p.stock>0 AND u.account_status='active' AND (p.kind='personal' OR u.merchant_status='approved') AND c.enabled=1 AND parent.enabled=1",Number(data.product_id));must(p,'商品已下架、库存不足或销售方不可用，请刷新');
    must(s.run("UPDATE products SET stock=stock-1 WHERE id=? AND stock>0 AND status='on'",p.id).changes===1,'商品库存已变化');
    // Keep an internal accounting record; operators never create or select a batch.
    const at=now(),batchId=Number(s.run("INSERT INTO batches(name,budget,price_cap,manual,source,status,market_direct,created_at) VALUES('商城直接收购',?,?,1,'new','active',1,?)",price,price,at).lastInsertRowid);
    const id=Number(s.run('INSERT INTO market_acquisitions(source_product_id,seller_id,batch_id,created_by,title,description,image,emoji,color,condition,category_id,price,note,created_at,request_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',p.id,p.seller_id,batchId,u.id,p.title,p.description,p.image,p.emoji,p.color,p.condition,p.category_id,price,note,at,key).lastInsertRowid);
    s.run('UPDATE batches SET name=?,allocated=? WHERE id=?',`商城收购 #M${id}`,price,batchId);s.audit(u,'market_acquisition_created',{id,source_product_id:p.id,price,direct:true});
    s.notify(p.seller_id,`market-acquire-${id}`,'平台已收购你的商品',`“${p.title}”1件已被平台预订，收购价${price/100}易货额，验收入库后到账。交接说明：${note}`,null,{type:'market-acquisition',id});return{id,status:'awaiting_delivery'};
   });send(result);return true;
  }
  if(match?.[1]&&method==='POST'){
   must(['receive','cancel'].includes(data.action),'请选择验收入库或取消');s.requirePermission(u,data.action==='receive'?'acquisition_receive':'acquisition_verify');
   const result=s.tx(()=>{
    const a=get(Number(match[1]));must(a,'收购记录不存在',404);
    if(a.status==='completed'&&data.action==='receive')return{id:a.id,status:a.status,product_id:a.product_id};
    if(a.status==='canceled'&&data.action==='cancel')return{id:a.id,status:a.status};
    must(a.status==='awaiting_delivery','收购已结束，请刷新');const ref=`market-${a.id}`;
    if(data.action==='cancel'){
     s.requirePermission(u,'issuance');const reason=String(data.reason||'').trim();must(reason.length>=2&&reason.length<=500,'请填写2至500字取消原因');
     s.run('UPDATE products SET stock=stock+1 WHERE id=?',a.source_product_id);s.run('UPDATE batches SET allocated=allocated-? WHERE id=?',a.price,a.batch_id);
     if(a.source==='recovery')s.change(1,'credit',a.price,-a.price,'market_purchase_release',ref,a.title);
     s.run("UPDATE market_acquisitions SET status='canceled',note=note||char(10)||? WHERE id=?",'平台取消原因：'+reason,a.id);
     s.notify(a.seller_id,`market-cancel-${a.id}`,'平台收购已取消',`“${a.title}”收购取消，库存已释放。原因：${reason}`,null,{type:'market-acquisition',id:a.id});
    }else{
     const resale=cents(data.resale_price),shipping=cents(data.shipping||0);must(resale>0&&shipping>=0,'请填写自营上架易货额和现金运费');
     if(a.source==='recovery'){s.change(1,'credit',0,-a.price,'acquisition_reissue_out',ref,a.title);s.change(a.seller_id,'credit',a.price,0,'acquisition_reissue_in',ref,a.title);}else s.change(a.seller_id,'credit',a.price,0,'acquisition_issue',ref,a.title);
     const id=Number(s.run("INSERT INTO products(seller_id,category_id,title,description,image,emoji,color,condition,price,shipping,stock,status,original_price,created_at) VALUES(1,?,?,?,?,?,?,?,?,?,1,'off',?,?)",a.category_id,a.title,a.description,a.image,a.emoji,a.color,a.condition,resale,shipping,a.price,now()).lastInsertRowid);
     s.run("UPDATE market_acquisitions SET status='completed',product_id=?,received_at=? WHERE id=?",id,now(),a.id);s.run('UPDATE batches SET spent=spent+? WHERE id=?',a.price,a.batch_id);
     s.notify(a.seller_id,`market-received-${a.id}`,'平台收购已入库，易货额到账',`“${a.title}”已由平台验收入库，${a.price/100}易货额已到账。`,null,{type:'market-acquisition',id:a.id});
    }
    s.audit(u,'market_acquisition_'+data.action,{id:a.id,price:a.price});return get(a.id);
   });send(result);return true;
  }
  return false;
 }
 return{route};
}
