import{must}from'./service.mjs';import{now}from'./db.mjs';
export function userManagement(s){
  const sentence=text=>/[。！？.!?]$/.test(text)?text:text+'。';
  const info=user=>{let data={};try{data=JSON.parse(user.merchant_info||'{}');}catch{}return{id:user.id,status:user.merchant_status,info:data};};
  async function route({method,path,u,data,q,portal,send}){
    if(path==='/api/merchant/application'&&method==='GET'){must(u,'请先登录',401);must(portal==='client','请从客户端查看入驻资料',403);send(info(s.one('SELECT id,merchant_status,merchant_info FROM users WHERE id=?',u.id)));return true;}
    if(path==='/api/merchant/apply'&&method==='POST'){
      must(u,'请先登录',401);must(portal==='client','请从客户端提交入驻资料',403);const current=s.one('SELECT id,merchant_status FROM users WHERE id=?',u.id);must(current.merchant_status!=='approved','商家身份已经通过审核');
      const text=(key,max)=>String(data[key]||'').trim().slice(0,max),shop_name=text('shop_name',60),contact_name=text('contact_name',30),contact_phone=text('contact_phone',20),business_scope=text('business_scope',500),shop_address=text('shop_address',300),contact=text('contact',500)||[contact_name,contact_phone,business_scope,shop_address].filter(Boolean).join(' · ');
      must(shop_name,'请填写商家名称');if(data.contact_phone!==undefined)must(/^1\d{10}$/.test(contact_phone)&&contact_name,'请分别填写联系人及有效手机号');
      s.tx(()=>{s.run("UPDATE users SET merchant_status='pending',merchant_info=? WHERE id=?",JSON.stringify({shop_name,contact_name,contact_phone,business_scope,shop_address,contact,submitted_at:now()}),u.id);s.audit(u,'merchant_apply',{user_id:u.id,previous_status:current.merchant_status});});send({status:'pending'});return true;
    }
    const accountStatus=path.match(/^\/api\/admin\/users\/(\d+)\/account-status$/);
    if(accountStatus&&method==='POST'){
      must(u&&portal==='erp','请先登录ERP后台',401);s.requirePermission(u,'user_ban');
      const status=String(data.status||''),reason=String(data.reason||'').trim();
      must(['active','banned'].includes(status),'请选择封禁或解封');must(reason.length>=2&&reason.length<=500,'请填写2至500字处理原因');
      const result=s.tx(()=>{
        const target=s.one('SELECT id,role,staff_role,account_status FROM users WHERE id=?',Number(accountStatus[1]));
        must(target,'用户不存在',404);must(target.id!==u.id&&target.role==='user'&&!target.staff_role,'此处仅能处理客户或商家账号，不能封禁平台账号',403);
        if(target.account_status===status)return{ok:true,status,changed:false,products_off:0};
        const at=now();s.run('UPDATE users SET account_status=?,account_status_reason=?,account_status_at=?,account_status_by=?,auth_version=auth_version+1 WHERE id=?',status,reason,at,u.id,target.id);
        // 清除全部旧会话；解封后也必须重新登录，不恢复已撤销的会话。
        s.run('DELETE FROM sessions WHERE user_id=?',target.id);
        const productsOff=status==='banned'?Number(s.run("UPDATE products SET status='off',pending_edit=NULL,off_source='account_ban',off_reason=?,off_at=? WHERE seller_id=? AND status='on'",reason,at,target.id).changes):0;
        s.audit(u,status==='banned'?'account_banned':'account_unbanned',{user_id:target.id,before:target.account_status,status,reason,products_off:productsOff});
        s.notify(target.id,`account-status-${target.id}-${at}`,status==='banned'?'账号已被平台封禁':'平台已解除账号封禁',status==='banned'?`平台封禁原因：${sentence(reason)}登录和账号操作已暂停，在售商品因账号封禁由平台下架（${productsOff}件）。历史订单与资产记录保留。`:`平台处理原因：${sentence(reason)}现在可重新登录，已下架商品需自行重新提交上架。`,null,{type:'account',id:target.id});
        return{ok:true,status,changed:true,products_off:productsOff};
      });send(result);return true;
    }
    const detail=path.match(/^\/api\/admin\/users\/(\d+)$/),review=path.match(/^\/api\/admin\/users\/(\d+)\/merchant$/);
    if(!detail&&!review&&path!=='/api/admin/users')return false;
    must(u&&portal==='erp','请先登录ERP后台',401);
    if(path==='/api/admin/users'&&method==='GET'){
      s.requirePermission(u,'users');const args=[],where=["role!='system'"];
      if(q.merchant_status){where.push('merchant_status=?');args.push(q.merchant_status);}
      if(q.search){const value=String(q.search).trim();if(/^#?\d{1,8}$/.test(value)){where.push('id=?');args.push(Number(value.replace('#','')));}else if(/^1\d{10}$/.test(value)){where.push('phone=?');args.push(value);}else{where.push('(name LIKE ? OR merchant_info LIKE ?)');args.push(`%${value}%`,`%${value}%`);}}
      const page=s.page(q),columns='id,phone,name,role,merchant_status,merchant_info,realname_status,staff_role,account_status,account_status_reason,account_status_at,account_status_by,created_at';send(s.all(`SELECT ${columns} FROM users WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`,...args,page.limit,page.offset));return true;
    }
    if(detail&&method==='GET'){must(s.can(u,'users')||s.can(u,'merchant_review'),'没有用户或商家查询权限',403);const user=s.one("SELECT id,phone,email,username,name,role,merchant_status,merchant_info,realname_status,staff_role,account_status,account_status_reason,account_status_at,account_status_by,created_at FROM users WHERE id=? AND role!='system'",Number(detail[1]));must(user,'用户不存在',404);if(!s.can(u,'users'))must(user.merchant_status!=='none','该账号没有入驻资料',403);send({...user,merchant:info(user)});return true;}
    if(review&&method==='POST'){
      s.requirePermission(u,'merchant_review');const status=String(data.status),note=String(data.note||'').trim().slice(0,500);must(['approved','rejected','disabled'].includes(status),'请选择通过、驳回或停用');must(status!=='rejected'||note,'请填写驳回原因');
      const result=s.tx(()=>{const target=s.one("SELECT id,merchant_status,merchant_info FROM users WHERE id=? AND role='user'",Number(review[1]));must(target,'普通用户账号不存在',404);if(target.merchant_status===status)return{ok:true,status};const merchant=info(target).info;merchant.review_note=note;merchant.reviewed_at=now();merchant.reviewer_id=u.id;
        s.run('UPDATE users SET merchant_status=?,merchant_info=? WHERE id=?',status,JSON.stringify(merchant),target.id);s.audit(u,'merchant_review',{id:target.id,before:target.merchant_status,status,note});s.notify(target.id,`merchant-${target.id}-${status}-${merchant.reviewed_at}`,status==='approved'?'商家入驻审核通过':status==='rejected'?'商家入驻未通过':'商家身份已停用',status==='approved'?'入驻资料审核通过，可使用该手机号单独登录商家端。':note||'请联系平台核对处理原因。',null,{type:'merchant',id:target.id});return{ok:true,status};});send(result);return true;
    }
    return false;
  }
  return{route};
}
