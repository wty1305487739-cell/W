import{mobileChatUnread,mobileChatScope}from'./trade-contact.mjs';
import{must}from'./errors.mjs';

const categories={
 account:"related_type IN ('account','account-help','merchant','realname')",
 product:"related_type IN ('product','market-acquisition')",
 order:"(related_type='order' OR (related_type='' AND order_id IS NOT NULL))",
 other:"(related_type NOT IN ('account','account-help','merchant','realname','product','market-acquisition','order') AND (related_type<>'' OR order_id IS NULL))"
};
export function messageCenter(s){
 function route({method,path,u,q,send,portal}){
  const read=/^\/api\/messages\/(\d+)\/read$/.exec(path);
  if(path!=='/api/messages'&&path!=='/api/messages/summary'&&path!=='/api/messages/status'&&path!=='/api/messages/read-all'&&!read)return false;
  must(u,'请先登录',401);
  if(method==='GET'&&path==='/api/messages/status'){
   must(portal==='erp','请从ERP查看通知',403);s.requireAdmin(u);
   const after=Math.max(0,Number(q.after)||0),latest=s.one('SELECT id,title,related_type,related_id FROM messages WHERE user_id=? ORDER BY id DESC LIMIT 1',u.id);
   send({unread:s.one('SELECT COUNT(*) n FROM messages WHERE user_id=? AND seen=0',u.id).n,latest_id:latest?.id||0,new_count:s.one('SELECT COUNT(*) n FROM messages WHERE user_id=? AND id>?',u.id,after).n,latest:latest||null});return true;
  }
  const mobile=['client','merchant'].includes(portal),system=mobile&&q.system==='1',scope=system?" AND related_type<>'conversation'":'';
  if(method==='POST'&&path==='/api/messages/read-all'){const result=s.tx(()=>{const chats=mobile&&!system?mobileChatUnread(s,u.id,portal):0,r=s.run('UPDATE messages SET seen=1 WHERE user_id=? AND seen=0'+scope,u.id);if(mobile&&!system){const own=mobileChatScope(u.id,portal);s.run(`INSERT INTO conversation_reads(conversation_id,user_id,portal,last_id) SELECT t.id,?,?,t.last_message_id FROM conversations t WHERE ${own.where} ON CONFLICT(conversation_id,user_id,portal) DO UPDATE SET last_id=MAX(last_id,excluded.last_id)`,u.id,portal,...own.args);}return{ok:true,updated:Number(r.changes),chat_updated:chats};});send(result);return true;}
  const category=Object.hasOwn(categories,q.category)?categories[q.category]:'',unread=q.unread==='1',filter=[category,unread?'seen=0':''].filter(Boolean).join(' AND ')||'1=1';
  if(method==='GET'&&path==='/api/messages'){
   const page=s.page(q);
   send(s.all(`SELECT id,user_id,title,body,order_id,CASE WHEN related_type='' AND order_id IS NOT NULL THEN 'order' ELSE related_type END AS related_type,COALESCE(related_id,order_id) AS related_id,ref,seen,created_at FROM messages WHERE user_id=?${scope} AND ${filter} ORDER BY id DESC LIMIT ? OFFSET ?`,u.id,page.limit,page.offset));return true;
  }
  if(method==='GET'&&path==='/api/messages/summary'){
   const count=condition=>`COALESCE(SUM(CASE WHEN ${condition} THEN 1 ELSE 0 END),0)`;
   const countsWhere=unread?'seen=0':'1=1',row=s.one(`SELECT ${count(filter)} AS total,${count('seen=0')} AS unread,${count(countsWhere)} AS all_count,${Object.entries(categories).map(([key,where])=>`${count(`${countsWhere} AND ${where}`)} AS ${key}_count`).join(',')} FROM messages WHERE user_id=?${scope}`,u.id);
   send({total:row.total,unread:row.unread,counts:{all:row.all_count,...Object.fromEntries(Object.keys(categories).map(key=>[key,row[`${key}_count`]]))}});return true;
  }
  if(method==='POST'&&read){s.run('UPDATE messages SET seen=1 WHERE id=? AND user_id=?',Number(read[1]),u.id);send({ok:true});return true;}
  return false;
 }
 return{route};
}
