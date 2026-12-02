import {must,mask} from './service.mjs';
import {now} from './db.mjs';
const idMask=n=>n?String(n).slice(0,3)+'***********'+String(n).slice(-4):'';
export function realnames(s,provider){
  const mode=()=>s.config().realname_mode||'manual';
  function info(u){
    const user=s.one('SELECT realname_status,realname_note,realname_secret,realname_request_id FROM users WHERE id=?',u.id);
    const r=user.realname_request_id?s.one('SELECT id,source,status,submitted_at,reviewed_at,imported FROM realname_applications WHERE id=?',user.realname_request_id):null;
    const identity=user.realname_secret?JSON.parse(s.decrypt(user.realname_secret)):{};
    const available=mode()==='manual'||!!provider.capabilities().realname;
    return {status:user.realname_status,note:user.realname_note,name:identity.name?mask(identity.name):'',id_number:idMask(identity.id_number),mode:mode(),source:r?.source||'',application_id:r?.id||null,submitted_at:r?.submitted_at||'',reviewed_at:r?.reviewed_at||'',available,can_submit:available&&!(r?.source==='manual'&&r.status==='pending'),history:s.all('SELECT id,source,status,note,submitted_at,reviewed_at,imported FROM realname_applications WHERE user_id=? ORDER BY id DESC LIMIT 20',u.id)};
  }
  async function submit(u,data){
    const source=mode();must(source==='manual'||provider.capabilities().realname,'实名核验暂未开通',503);
    const identity={name:String(data.name||'').trim(),id_number:String(data.id_number||'').trim().toUpperCase()};
    must(identity.name&&/^\d{17}[\dX]$/.test(identity.id_number),'请填写姓名与18位身份证号');
    const created=s.tx(()=>{
      const current=s.one('SELECT r.id,r.source,r.status,r.secret FROM users u LEFT JOIN realname_applications r ON r.id=u.realname_request_id WHERE u.id=?',u.id);
      if(current?.source==='manual'&&current.status==='pending'){
        must(JSON.stringify(JSON.parse(s.decrypt(current.secret)))===JSON.stringify(identity),'资料正在审核，请等待平台处理');
        return {id:current.id,repeated:true};
      }
      const secret=s.encrypt(JSON.stringify(identity));
      const id=Number(s.run("INSERT INTO realname_applications(user_id,source,status,secret,name_mask,id_mask,submitted_at) VALUES(?,?,'pending',?,?,?,?)",u.id,source,secret,mask(identity.name),idMask(identity.id_number),now()).lastInsertRowid);
      s.run("UPDATE users SET realname_status='pending',realname_secret=?,realname_note='',realname_request_id=? WHERE id=?",secret,id,u.id);
      s.audit(u,'realname_submit',{application_id:id,source});return{id};
    });
    if(source==='manual'||created.repeated)return{status:'pending',source:'manual',id:created.id};
    try{
      const result=await provider.gateway('realname',{...identity,request_id:`RN${created.id}`});
      const status=result.matched===true?'passed':result.matched===false?'failed':'pending',note=String(result.message||'');
      s.tx(()=>{s.run('UPDATE realname_applications SET status=?,note=?,reviewed_at=? WHERE id=?',status,note,status==='pending'?'':now(),created.id);s.run('UPDATE users SET realname_status=?,realname_note=? WHERE id=? AND realname_request_id=?',status,note,u.id,created.id);});
      return{status,source,id:created.id};
    }catch(error){
      const note='核验服务未完成，请稍后重试';s.tx(()=>{s.run("UPDATE realname_applications SET status='failed',note=?,reviewed_at=? WHERE id=?",note,now(),created.id);s.run("UPDATE users SET realname_status='failed',realname_note=? WHERE id=? AND realname_request_id=?",note,u.id,created.id);});throw error;
    }
  }
  function list(u,q={}){
    s.requirePermission(u,'realname_review');const args=[],base=[];
    if((q.source||'manual')!=='all'){base.push('r.source=?');args.push(q.source||'manual');}
    const counts=Object.fromEntries(s.all(`SELECT r.status,COUNT(*) n FROM realname_applications r ${base.length?'WHERE '+base.join(' AND '):''} GROUP BY r.status`,...args).map(x=>[x.status,x.n]));
    const where=[...base];if((q.status||'pending')!=='all'){where.push('r.status=?');args.push(q.status||'pending');}
    if(q.search){const text=String(q.search).trim(),id=/^#R(\d+)$/i.exec(text);if(id){where.push('r.id=?');args.push(Number(id[1]));}else if(/^1\d{10}$/.test(text)){where.push('u.phone=?');args.push(text);}else if(/^\d+$/.test(text)){where.push('r.user_id=?');args.push(Number(text));}else{where.push('u.name LIKE ?');args.push(`%${text}%`);}}
    const condition=where.length?'WHERE '+where.join(' AND '):'',page=s.page(q);
    const items=s.all(`SELECT r.id,r.user_id,r.source,r.status,r.name_mask,r.id_mask,r.submitted_at,r.reviewed_at,r.note,r.imported,u.name,u.phone,v.name reviewer FROM realname_applications r JOIN users u ON u.id=r.user_id LEFT JOIN users v ON v.id=r.reviewer_id ${condition} ORDER BY r.id DESC LIMIT ? OFFSET ?`,...args,page.limit,page.offset).map(r=>({...r,phone:r.phone?r.phone.slice(0,3)+'****'+r.phone.slice(-4):''}));
    return {items,total:s.one(`SELECT COUNT(*) n FROM realname_applications r ${condition.includes('u.')?'JOIN users u ON u.id=r.user_id':''} ${condition}`,...args).n,counts,...page};
  }
  function detail(u,id){
    s.requirePermission(u,'realname_review');const r=s.one('SELECT r.*,u.name,u.phone,v.name reviewer FROM realname_applications r JOIN users u ON u.id=r.user_id LEFT JOIN users v ON v.id=r.reviewer_id WHERE r.id=?',id);must(r,'实名申请不存在',404);
    const identity=JSON.parse(s.decrypt(r.secret));delete r.secret;s.audit(u,'realname_view',{application_id:id,user_id:r.user_id});return{...r,identity};
  }
  function review(u,id,data){
    s.requirePermission(u,'realname_review');must(['approve','reject'].includes(data.action),'请选择通过或驳回');const status=data.action==='approve'?'passed':'failed',note=String(data.note||'').trim();must(status!=='failed'||note,'请填写驳回原因');
    return s.tx(()=>{
      const r=s.one('SELECT r.*,u.realname_request_id FROM realname_applications r JOIN users u ON u.id=r.user_id WHERE r.id=?',id);must(r,'实名申请不存在',404);must(r.source==='manual','接口核验记录不能改为人工审核结果');
      if(r.status===status)return{id,status:r.status,note:r.note};must(r.status==='pending','该申请已处理，请查看审核记录');must(r.realname_request_id===id,'该申请已被新的实名资料替代');
      const at=now();s.run('UPDATE realname_applications SET status=?,note=?,reviewer_id=?,reviewed_at=? WHERE id=?',status,note,u.id,at,id);
      s.run('UPDATE users SET realname_status=?,realname_note=? WHERE id=? AND realname_request_id=?',status,note,r.user_id,id);
      s.notify(r.user_id,`realname-${id}-${status}`,status==='passed'?'实名认证审核通过':'实名认证未通过',status==='passed'?'你的实名认证已通过平台人工审核。':`审核未通过：${note}。请核对后重新提交。`,null,{type:'realname',id});
      s.audit(u,'realname_review',{application_id:id,user_id:r.user_id,status,note});return{id,status,note,reviewed_at:at};
    });
  }
  async function route({path,method,u,data,q,send}){
    const admin=path==='/api/admin/realnames'||/^\/api\/admin\/realnames\/\d+$/.test(path);if(path!=='/api/realname'&&!admin)return false;
    must(u,'请先登录',401);
    if(path==='/api/realname'){if(method==='GET'){send(info(u));return true;}if(method==='POST'){send(await submit(u,data));return true;}}
    if(path==='/api/admin/realnames'&&method==='GET'){send(list(u,q));return true;}
    const m=path.match(/^\/api\/admin\/realnames\/(\d+)$/);if(m&&method==='GET'){send(detail(u,Number(m[1])));return true;}if(m&&method==='POST'){send(review(u,Number(m[1]),data));return true;}
    return false;
  }
  return{route,info,submit,list,detail,review};
}
