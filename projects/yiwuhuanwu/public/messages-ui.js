// 消息分类在服务端筛选后分页，避免只筛选当前20条造成遗漏。
export function messagesUI(c){
 const {api,listApi,state,esc,date,icon,dialog,load,portal,toast}=c;
 const mobile=['client','merchant'].includes(portal),offsetKey=mobile?'notifications':'messages';
 let category='',unread=false,activeMessage=null,markingAll=false;
 const groups=[['','全部消息','message'],['account','账号安全','identity'],['product','商品动态','box'],['order','订单进度','truck'],['other','其他通知','bell']];
 const typeOf=m=>['account','account-help','merchant','realname'].includes(m.related_type)?'account':['product','market-acquisition'].includes(m.related_type)?'product':m.related_type==='order'||m.order_id?'order':'other';
 const query=()=>new URLSearchParams({category,unread:unread?'1':'',system:mobile?'1':''}).toString();
 function destination(m){
  const type=m.related_type,id=Number(m.related_id);
  if(type==='market-acquisition')return ['platform-acquisitions','查看平台收购'];
  if(type==='conversation'&&id)return [`conversations/${id}`,'打开聊天'];
  if(type==='report'&&id)return [`reports/${id}`,'查看举报进度'];
  if(type==='order'&&id)return [`order-detail/${id}`,'查看订单'];
  if(!type&&m.order_id)return ['','查看退款详情',m.order_id];
  if(type==='product')return [portal==='client'?'direct-products':portal==='erp'?'product-reviews':'manage','管理商品'];
  if(type==='account-help')return [portal==='erp'?'account-help':'login','查看找回申请',portal==='erp'?'':'contact'];
  if(type==='acquisition')return [portal==='erp'?'acquisitions':'offers','查看收购进度'];
  if(type==='account')return portal==='erp'?['','修改本人密码','password']:['account-info','账号设置'];
  if(type==='merchant'&&portal==='client')return ['merchant-apply','查看入驻进度'];
  if(type==='realname'&&portal!=='erp')return ['realname','查看实名状态'];
  return null;
 }
 async function render(){
  const q=query(),[initial,summary]=await Promise.all([listApi(`/messages?${q}`),api(`/messages/summary?${q}`)]);let rows=initial;
  if((state.offsets[offsetKey]||0)>0&&(state.offsets[offsetKey]||0)>=summary.total){state.offsets[offsetKey]=Math.max(0,Math.floor((summary.total-1)/20)*20);state.pageHasNext=false;rows=await listApi(`/messages?${q}`);}
  state.messages=rows;
  return `<section class="message-center"><header class="message-heading"><div>${mobile?`<div class="message-title-row"><button data-action="page-back" data-id="#messages" aria-label="返回上一页">${icon('back')}</button><h1>系统通知</h1></div>`:`<span class="message-eyebrow">与你有关的每一步</span><h1>我的消息</h1><a class="message-chat-link" href="#conversations">在线会话 ${icon('message')}</a>`}<p>账号安全、商品动态与订单进度，都在这里。</p></div><span class="message-bell">${icon('bell')}<b>${Number(summary.unread)||0}</b><small>条未读</small></span></header><nav class="message-tabs" aria-label="消息分类">${groups.map(([key,label,glyph])=>`<button data-action="message-category" data-id="${key||'all'}" aria-pressed="${category===key}" class="${category===key?'active':''}">${icon(glyph)}<span>${label}</span><small>${Number(summary.counts?.[key||'all'])||0}</small></button>`).join('')}</nav><div class="message-tools"><span>${unread?'未读消息':'消息记录'} · 共 ${Number(summary.total)||0} 条 <button class="message-refresh" data-action="reload" aria-label="刷新消息">${icon('cycle')}</button></span><div class="message-tool-actions"><button class="secondary message-read-all" data-action="message-read-all" title="将所有分类、所有页的未读消息标为已读" ${!Number(summary.unread)||markingAll?'disabled':''}>一键全部已读</button><button data-action="message-unread" aria-pressed="${unread}" class="message-toggle ${unread?'active':''}"><span aria-hidden="true"></span>只看未读</button></div></div>${!mobile?'<div class="erp-inbox-update" data-erp-inbox-update hidden><button data-action="reload">有新消息，点击刷新</button></div>':''}<div class="message-list">${rows.map(m=>{const group=groups.find(g=>g[0]===typeOf(m));return `<article class="message-card ${m.seen?'is-read':'is-unread'}"><div class="message-symbol ${typeOf(m)}">${icon(group[2])}</div><div class="message-content"><div class="message-meta"><span>${group[1]}</span><time datetime="${esc(m.created_at)}">${date(m.created_at)}</time></div><h2>${!m.seen?'<i aria-label="未读"></i>':''}${esc(m.title)}</h2><p>${esc(m.body)}</p><footer><button data-action="message-detail" data-id="${m.id}">查看详情 ${icon('chevron')}</button>${!m.seen?`<button class="message-read" data-action="read-message" data-id="${m.id}">${icon('check')}标为已读</button>`:'<span>已读</span>'}</footer></div></article>`;}).join('')||`<div class="message-empty">${icon(unread?'check':'message')}<h2>${unread?'未读消息已看完':'这里还没有消息'}</h2><p>${unread?'后续的新动态会在这里提醒你。':'后续的账号操作、商品审核和订单变化会自动送达。'}</p></div>`}</div></section>`;
 }
 async function click(action,id){
  if(action==='message-read-all'){
   if(markingAll)return true;markingAll=true;
   const button=document.querySelector('[data-action="message-read-all"]');if(button){button.disabled=true;button.setAttribute('aria-busy','true');button.textContent='正在标记…';}
   try{const result=await api('/messages/read-all'+(mobile?'?system=1':''),{});state.offsets[offsetKey]=0;state.offsets.notifications=0;markingAll=false;await load();toast(result.updated?`已将 ${result.updated} 条消息标为已读`:'没有未读消息');}
   finally{markingAll=false;if(button?.isConnected){button.disabled=false;button.removeAttribute('aria-busy');button.textContent='一键全部已读';}}
   return true;
  }
  if(action==='message-category'){category=id==='all'?'':id;state.offsets[offsetKey]=0;await load();return true;}
  if(action==='message-unread'){unread=!unread;state.offsets[offsetKey]=0;await load();return true;}
  if(action==='message-detail'){
   const m=state.messages?.find(m=>m.id==id);if(!m)return true;
   if(!m.seen){await api(`/messages/${m.id}/read`,{});m.seen=1;await load();}
   activeMessage=m;const dest=destination(m);dialog('消息详情',`<article class="message-detail"><small>${date(m.created_at)}</small><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>${dest?`<button class="primary" data-action="message-go" data-id="${m.id}">${dest[1]}</button>`:''}</article>`);return true;
  }
  if(action==='message-go'){
   const m=activeMessage?.id==id?activeMessage:state.messages?.find(m=>m.id==id),dest=m&&destination(m);if(!dest)return true;
   document.querySelector('#dialog').close();
   if(dest[2]==='contact')await c.click('auth-mode','contact');else if(dest[2]==='password')await c.click('change-password','');else if(dest[2])await c.click('refund-details',dest[2]);else location.hash=dest[0];return true;
  }
  return false;
 }
 function afterRender(){const tabs=document.querySelector('.message-tabs'),active=tabs?.querySelector('.active');if(active)tabs.scrollLeft=active.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2;}
 return{render,click,afterRender};
}
