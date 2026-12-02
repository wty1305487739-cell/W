export function accountHelpUI({api,esc,state,portal,load,dialog,toast}){
 const status=value=>value==='open'?'待管理员回复':'管理员已回复';
 const conversation=items=>`<div class="account-help-messages">${items.map(m=>`<article class="account-help-message ${m.sender==='admin'?'from-admin':''}"><header><strong>${m.sender==='admin'?'管理员':'用户'}</strong><small>${esc(new Date(m.created_at).toLocaleString('zh-CN'))}</small></header><p>${esc(m.body)}</p></article>`).join('')}</div>`;
 async function render(view){
  if(portal!=='erp'||view!=='account-help')return null;
  const offset=state.helpOffset||0,result=await api(`/admin/account-help?offset=${offset}&limit=20`);let detail='';
  if(state.helpAdminId){const d=await api(`/admin/account-help/${state.helpAdminId}`);detail=`<section class="card account-help-detail"><h2>申请 #${d.thread.id} · ${esc(d.thread.email)}</h2><p class="hint">${status(d.thread.status)} · 管理员可直接重置密码，并发回这条申请。</p>${conversation(d.messages)}<form data-form="help-admin-reply"><input type="hidden" name="id" value="${d.thread.id}"><label>回复用户<textarea name="reply" aria-label="回复用户" maxlength="2000" required placeholder="说明处理进展或请用户补充找回信息，请勿索取密码或密钥"></textarea></label><p class="form-error" role="alert"></p><button class="primary" type="submit">发送回复</button></form><div class="actions"><button class="secondary" data-action="help-send" data-id="${d.thread.id}" ${!d.user_id?'disabled':''}>重置并发送新密码</button><button class="secondary" data-action="help-refresh">刷新申请</button></div>${!d.user_id?'<p class="hint">没有匹配的账号，请先回复用户核对手机号、用户名或邮箱。</p>':''}</section>`;}
  return `<section class="account-help-admin"><div class="page-heading"><div><p class="eyebrow">账号与支持</p><h1>账号找回</h1><p>接收登录页留言，回复用户并直接处理密码恢复。</p></div><button class="secondary" data-action="help-refresh">刷新列表</button></div><div class="card"><p>共 ${result.total} 条申请 · 每页20条</p><div class="table-scroll"><table><thead><tr><th>申请</th><th>找回账号</th><th>状态</th><th>最新留言时间</th><th>操作</th></tr></thead><tbody>${result.items.map(t=>`<tr><td>#${t.id}</td><td>${esc(t.email)}</td><td>${status(t.status)}</td><td>${esc(new Date(t.updated_at).toLocaleString('zh-CN'))}</td><td><button class="secondary" data-action="help-open" data-id="${t.id}">查看并回复</button></td></tr>`).join('')||'<tr><td colspan="5">暂无找回申请</td></tr>'}</tbody></table></div><div class="actions"><button class="secondary" data-action="help-page" data-id="-1" ${offset===0?'disabled':''}>上一页</button><button class="secondary" data-action="help-page" data-id="1" ${offset+20>=result.total?'disabled':''}>下一页</button></div></div>${detail}</section>`;
 }
 async function click(action,id){
  if(!action.startsWith('help-'))return false;
  if(action==='help-open'){state.helpAdminId=Number(id);await load();}
  if(action==='help-refresh')await load();
  if(action==='help-page'){state.helpOffset=Math.max(0,(state.helpOffset||0)+Number(id)*20);state.helpAdminId=null;await load();}
  if(action==='help-send'){const d=await api(`/admin/account-help/${id}`);dialog('直接重置并发送新密码',`<input type="hidden" name="id" value="${d.thread.id}"><p>找回申请 #${d.thread.id} · ${esc(d.thread.email)}</p><p>请核对申请人的账号归属。提交后立即替换该账号密码、退出全部旧会话，并将新密码发回本申请。</p><label>新密码<input type="password" name="new_password" aria-label="新密码" autocomplete="new-password" minlength="8" maxlength="128" required placeholder="设置8至128位新密码"></label><label class="check-label"><input type="checkbox" name="show_password">显示新密码</label>`,'help-admin-reset');document.querySelector('#dialog [type=submit]').textContent='重置并发送给用户';}

  return true;
 }
 async function submit(type,data){
  if(type==='help-admin-reply'){await api(`/admin/account-help/${data.id}`,{reply:data.reply});return{message:'回复已发送，用户可在联系页面查看'};}
  if(type==='help-admin-reset'){await api(`/admin/account-help/${data.id}/reset-password`,{new_password:data.new_password});return{message:'密码已直接重置并发送给用户，用户可在联系页领取'};}
  return null;
 }
 return{render,click,submit};
}
