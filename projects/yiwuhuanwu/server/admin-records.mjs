import{must}from'./service.mjs';
export function adminRecords(s){
 async function route({path,method,u,q,portal,send}){
  const match=path.match(/^\/api\/admin\/records\/(withdrawals|commissions|signins|transfers|ledger|audit)$/);if(!match||method!=='GET')return false;
  must(u&&portal==='erp','请先登录ERP后台',401);const entity=match[1],permission={withdrawals:'withdraw_review',commissions:'commissions',signins:'issuance_read',transfers:'finance',ledger:'reconcile',audit:'audit'}[entity];if(entity==='withdrawals')must(s.can(u,'withdraw_review')||s.can(u,'withdraw_pay'),'没有提现管理权限',403);else s.requirePermission(u,permission);
  const page=s.page(q),where=[],args=[];let table,cols,alias,dateCol;
  if(entity==='withdrawals'){alias='w';table='withdrawals w JOIN users u ON u.id=w.user_id';cols='w.id,w.user_id,u.name,w.amount,w.fee,w.channel,w.recipient,w.status,w.note,w.voucher,w.created_at,w.updated_at,w.channel_status,w.channel_ref,w.channel_transaction_id,w.paid_at,w.paid_amount';if(q.channel){where.push('w.channel=?');args.push(q.channel);}}
  if(entity==='commissions'){alias='c';table='commissions c JOIN users u ON u.id=c.user_id JOIN orders o ON o.id=c.order_id';cols='c.*,u.name,o.service order_service,o.refunded_service,o.buyer_id,o.status order_status';if(q.order){where.push('c.order_id=?');args.push(Number(q.order));}}
  if(entity==='signins'){alias='r';table='signins r JOIN users u ON u.id=r.user_id';cols='r.*,u.name';}
  if(entity==='transfers'){alias='t';table='transfers t JOIN users a ON a.id=t.sender_id JOIN users b ON b.id=t.recipient_id';cols='t.id,t.sender_id,t.recipient_id,t.asset,t.amount,t.fee,t.created_at,a.name sender,b.name recipient';if(q.user){where.push('(t.sender_id=? OR t.recipient_id=?)');args.push(Number(q.user),Number(q.user));}}
  if(entity==='ledger'){alias='l';table='ledger l JOIN users u ON u.id=l.user_id';cols='l.*,u.name';for(const key of ['asset','ref','kind'])if(q[key]){where.push(`l.${key}=?`);args.push(q[key]);}}
  if(entity==='audit'){alias='a';table='audit a';cols='a.*';if(q.action){where.push('a.action=?');args.push(q.action);}}
  if(q.user&&entity!=='transfers'){where.push(`${alias}.${entity==='audit'?'actor_id':'user_id'}=?`);args.push(Number(q.user));}
  if(q.id&&entity!=='signins'){where.push(`${alias}.id=?`);args.push(Number(q.id));}
  if(q.status&&['withdrawals','commissions'].includes(entity)){where.push(`${alias}.status=?`);args.push(q.status);}
  dateCol=entity==='signins'?'r.day':`${alias}.created_at`;
  for(const key of ['from','to'])if(q[key]){must(/^\d{4}-\d{2}-\d{2}$/.test(q[key]),'请选择正确日期');let value=q[key];if(entity!=='signins'){const d=new Date(value+'T00:00:00+08:00');must(Number.isFinite(+d),'日期无效');value=new Date(+d+(key==='to'?86400000:0)).toISOString();}where.push(`${dateCol}${key==='from'?'>=':entity==='signins'?'<=':'<'}?`);args.push(value);}
  const condition=where.length?' WHERE '+where.join(' AND '):'',order=entity==='signins'?'r.day DESC,r.user_id DESC':`${alias}.id DESC`;
  const items=s.all(`SELECT ${cols} FROM ${table}${condition} ORDER BY ${order} LIMIT ? OFFSET ?`,...args,page.limit,page.offset);if(entity==='audit')s.auditIntegrity(items);send({items,total:s.one(`SELECT COUNT(*) n FROM ${table}${condition}`,...args).n,...page});return true;
 }
 return{route};
}
