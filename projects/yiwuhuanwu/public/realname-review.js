export function realnameReviewUI(c){
  const {api,state,esc,date,icon,btn,field,select,dialog,load,portal}=c;
  const names={pending:'待审核',passed:'已通过',failed:'未通过'},sourceName=s=>s==='manual'?'平台人工审核':'接口核验';
  function filters(){return state.realnameFilters||{status:'pending',source:'manual'};}
  async function render(view){
    if(portal!=='erp'||view!=='realnames')return null;
    const f=filters(),offset=state.offsets.realnames||0,result=await api(`/admin/realnames?${new URLSearchParams({...f,limit:20,offset})}`);state.customPager=true;
    return `<section class="realname-review-page"><div class="erp-page-heading"><div><h1>实名认证审核</h1><p>核对用户提交的姓名和身份证资料，审核结果同步到用户端。</p></div>${c.can('settings')?btn('审核方式设置','realname-settings','','secondary'):''}</div><div class="realname-review-counts">${[['pending','待审核'],['passed','已通过'],['failed','未通过']].map(([status,label])=>`<button data-action="realname-status" data-id="${status}" class="${f.status===status?'active':''}"><strong>${result.counts[status]||0}</strong><span>${label}</span></button>`).join('')}</div><section class="erp-table-panel"><form class="erp-table-filter" data-form="realname-filter"><label>${icon('search')}<input name="search" aria-label="搜索用户或实名申请" placeholder="用户编号 / 手机号 / 昵称 / #R申请编号" value="${esc(f.search||'')}"></label><select name="source" aria-label="审核来源">${[['manual','人工审核'],['gateway','接口核验'],['all','全部来源']].map(([value,label])=>`<option value="${value}" ${f.source===value?'selected':''}>${label}</option>`).join('')}</select><button class="secondary" type="submit">查询</button>${btn('全部记录','realname-status','all','text-button')}</form><div class="erp-table-scroll"><table class="erp-task-table realname-table"><thead><tr><th>用户</th><th>实名资料</th><th>提交时间</th><th>状态</th><th>操作</th></tr></thead><tbody>${result.items.map(r=>`<tr><td><strong>${esc(r.name)}</strong><small class="realname-line">#${r.user_id} · ${esc(r.phone)}</small></td><td>${esc(r.name_mask||'旧接口记录')}<small class="realname-line">${esc(r.id_mask||'详情中查看')}</small></td><td>${r.submitted_at?date(r.submitted_at):'原记录未记载'}<small class="realname-line">${sourceName(r.source)} · #R${r.id}</small></td><td><span class="badge ${r.status==='pending'?'warn':''}">${names[r.status]||esc(r.status)}</span>${r.reviewed_at?`<small class="realname-line">${esc(r.reviewer||'接口返回')}<br>${date(r.reviewed_at)}</small>`:''}</td><td>${btn(r.source==='manual'&&r.status==='pending'?'审核资料':'查看记录','realname-detail',r.id,r.source==='manual'&&r.status==='pending'?'primary':'text-button')}</td></tr>`).join('')}</tbody></table>${!result.items.length?'<div class="empty">暂无符合条件的实名记录</div>':''}</div><footer class="erp-pagination"><span>共 ${result.total} 条 · 每页20条</span><div><button data-action="realname-page" data-id="${Math.max(0,offset-20)}" ${!offset?'disabled':''}>上一页</button><span>第 ${Math.floor(offset/20)+1} 页</span><button data-action="realname-page" data-id="${offset+20}" ${offset+20>=result.total?'disabled':''}>下一页</button></div></footer></section></section>`;
  }
  async function click(action,id){
    if(action==='realname-detail'){
      const r=await api(`/admin/realnames/${id}`);dialog(`实名申请 #R${r.id}`,`<dl class="realname-review-detail"><dt>用户</dt><dd>${esc(r.name)} · #${r.user_id}</dd><dt>提交姓名</dt><dd>${esc(r.identity.name)}</dd><dt>身份证号码</dt><dd class="identity-number">${esc(r.identity.id_number)}</dd><dt>审核来源</dt><dd>${sourceName(r.source)}</dd><dt>状态</dt><dd>${names[r.status]||esc(r.status)}</dd><dt>提交时间</dt><dd>${r.submitted_at?date(r.submitted_at):'旧记录未记载'}</dd>${r.reviewed_at?`<dt>处理时间</dt><dd>${date(r.reviewed_at)}</dd><dt>处理人</dt><dd>${esc(r.reviewer||'接口返回')}</dd>`:''}${r.note?`<dt>处理说明</dt><dd>${esc(r.note)}</dd>`:''}</dl>${r.source==='manual'&&r.status==='pending'?`<form data-form="realname-review"><input type="hidden" name="id" value="${r.id}">${select('审核结果','action',[['approve','通过'],['reject','驳回']],'approve')}<label>审核说明（驳回时填写）<textarea name="note" placeholder="填写具体原因，方便用户修改后重新提交"></textarea></label><p class="form-error" role="alert"></p><button type="submit" class="primary full">保存审核结果</button></form>`:''}`);return true;
    }
    if(action==='realname-status'){state.realnameFilters={...filters(),status:id};state.offsets.realnames=0;await load();return true;}
    if(action==='realname-page'){state.offsets.realnames=Number(id);await load();return true;}
    if(action==='realname-user'){state.realnameFilters={status:'all',source:'all',search:id};state.offsets.realnames=0;location.hash='realnames';return true;}
    if(action==='realname-settings'){state.settingGroup='用户与实名';location.hash='settings';return true;}
    return false;
  }
  async function submit(type,data){
    if(type==='realname-filter'){state.realnameFilters={...filters(),search:data.search.trim(),source:data.source};state.offsets.realnames=0;return{message:'已更新实名记录筛选'};}
    if(type==='realname-review'){await api(`/admin/realnames/${data.id}`,{action:data.action,note:data.note});return{message:data.action==='approve'?'实名认证审核已通过':'已驳回，原因已通知用户'};}
    return false;
  }
  return{render,click,submit};
}
