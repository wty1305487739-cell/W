(function(){
'use strict';
const store=window.SketchStore,E=window.LedgerSyncEngine;
let ui,active=null;
const followups=new Map();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'¥ '+Number(v).toFixed(2),clone=v=>JSON.parse(JSON.stringify(v));
const kinds={expense:'支出',income:'收入',transfer:'转账',refund:'退款'};
const reasons={ambiguous:'多笔账目匹配',changed:'账目已被再次修改',conflict:'账目有不同版本',duplicate:'可能重复记账'};
const names={create:'新增',update:'修改',delete:'移入回收站',restore:'恢复'};
function authorized(ctx,write=false){const p=store.preferences();if(p.masked)throw Error('金额已隐藏，请先显示金额再办理。');if(write&&!p.chatOperations)throw Error('请在设置中开启“自动处理聊天记账”，我才能按你的指令记账。');if(!write&&!p.shareLedger)throw Error('请在设置中开启“让 AI 读取所选账本”，再发起查询。');if(!['family','personal'].includes(ctx.book))throw Error('请选择账本。');}
function matching(plan,ctx,state=store.snapshot()){
 authorized(ctx);if(state.error)throw Error(state.error);
 const queryExpense=plan.operation==='query'&&plan.filter?.type==='expense',filter=queryExpense?{...plan.filter,type:''}:plan.filter||{};
 const rows=store.matchRecords(state.entries.filter(r=>!r.deletedAt&&(ctx.book!=='family'||r.shared)&&(!queryExpense||['expense','refund'].includes(r.type))),filter).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
 const pending=new Set([...state.conflicts,...state.refundIssues].map(c=>c.id));
 // A deleted head may also carry a conflicting active version; include those candidates.
 const conflicts=state.conflicts.filter(c=>c.versions.some(v=>(ctx.book!=='family'||v.record.shared)&&(!queryExpense||['expense','refund'].includes(v.record.type))&&store.matchRecords([v.record],filter).length));
 const pendingRows=conflicts.map(c=>state.entries.find(r=>r.id===c.id&&(ctx.book!=='family'||r.shared))||c.versions.find(v=>ctx.book!=='family'||v.record.shared).record);
 const refundRows=state.refundIssues.filter(i=>!conflicts.some(c=>c.id===i.id)&&(ctx.book!=='family'||i.record.shared)&&store.matchRecords([i.record],filter).length).map(i=>i.record);pendingRows.push(...refundRows);
 return {rows:rows.filter(r=>!pending.has(r.id)),pending:conflicts.length+refundRows.length,pendingRows};
}
function totals(rows){const t={expense:0,income:0,refund:0,transfer:0};for(const r of rows)t[r.type]+=Math.round(r.amount*100);return t;}
function buildRecord(plan,ctx,before=null){
 const changes=Object.fromEntries(Object.entries(plan.changes||{}).filter(([,v])=>v!==''));
 const r={...(before||{id:'local-'+crypto.randomUUID(),date:window.LedgerStats.today(),description:'',type:'expense',category:'',account:'',shared:ctx.book==='family'}),...changes};
 if(r.customCategory&&(r.customCategory.type!==(r.type==='refund'?'expense':r.type)||![r.customCategory.id,r.customCategory.name].includes(r.category)))delete r.customCategory;
 if(r.customCategory)r.category=r.customCategory.name;
 else{
  const matches=store.categoryOptions(r.type).filter(c=>c.id===r.category||c.name===r.category);
  if(matches.length===1){r.category=matches[0].name;if(matches[0].id.startsWith('custom-'))r.customCategory=matches[0];}
 }
 if(changes.amount!==undefined)r.amount=Number(changes.amount);if(r.type!=='transfer'){delete r.toAccount;delete r.fromAccount;}if(r.type!=='refund')delete r.refundOf;return r;
}
function refundRecord(plan,ctx,original){const r=buildRecord(plan,ctx);r.refundOf=original.id;r.shared=original.shared;r.category=original.category;if(original.customCategory)r.customCategory=clone(original.customCategory);else delete r.customCategory;if(!r.description)r.description=original.description.slice(0,78)+'退款';return r;}
function makeCommand(kind,record,ctx,before=null){const after=store.normalize(record);if(!after)throw Error('账目信息不完整，请核对金额、日期、分类和账户。');return {id:'op-'+crypto.randomUUID(),kind,book:ctx.book,before:before?clone(before):null,after,heads:before?E.heads(store.revisionHistory(before.id),before.id).map(v=>v.id):[]};}
const contextKey=ctx=>[ctx.book,ctx.month,ctx.channel,ctx.session,ctx.chatEpoch??store.chatEpoch()].join(':');
function sameContext(ctx){const now=ui.context();return (ctx.chatEpoch===undefined||ctx.chatEpoch===store.chatEpoch())&&now.book===ctx.book&&now.month===ctx.month&&now.channel===ctx.channel&&(ctx.channel!=='bank'||now.session===ctx.session);}
function heads(state,id){return E.heads(state.revisions||[],id).map(v=>v.id).sort();}
function candidates(found){return [...new Map([...found.rows,...found.pendingRows].map(r=>[r.id,r])).values()];}
function identity(ctx){return /^msg-[a-zA-Z0-9-]{1,90}$/.test(ctx.requestId||'')?ctx.requestId.slice(4):crypto.randomUUID();}
function needed(r){const out=[];if(store.parseAmount(r.amount)===null)out.push('金额');if(!r.description?.trim())out.push('这笔账的用途');if(!['expense','income','refund','transfer'].includes(r.type))out.push('收支类型');if(r.type==='refund'&&!r.refundOf)out.push('对应的原支出');if(!store.validCategory(r))out.push('分类');if(!store.accounts.includes(r.account))out.push('付款或收款账户');if(r.type==='transfer'&&(!store.accounts.includes(r.toAccount)||r.toAccount===r.account))out.push('不同的转入账户');if(!Number.isFinite(window.LedgerStats.parseDate(r.date))||r.date<'1900-01-01'||r.date>window.LedgerStats.today())out.push('正确的记账日期');return out;}
function spoken(kind,r){if(kind==='delete')return '“'+r.description+'”这笔 '+money(r.amount)+' 已移入回收站，需要时可以在账本里恢复。';if(kind==='update')return '改好了，“'+r.description+'”现在是 '+money(r.amount)+'，'+r.date+'，'+r.account+'。';return '记好了，“'+r.description+'”'+money(r.amount)+'，记在 '+r.date+' 的'+kinds[r.type]+'里，账户是'+r.account+(r.toAccount?' → '+r.toAccount:'')+'。';}
function message(text,ctx,source='本机记账'){return {id:'msg-'+crypto.randomUUID(),channel:ctx.channel,session:ctx.session,role:'assistant',at:Date.now(),text,source};}
function ask(text,original,ctx){followups.set(contextKey(ctx),{text:original,at:Date.now()});return {text,mood:'thinking',source:'等待补充，尚未记账'};}
async function queue(plan,ctx,text,state,rows,reason){
 authorized(ctx,true);const request={id:'req-'+identity(ctx),book:ctx.book,channel:ctx.channel,at:Date.now(),text,reason,state:'pending',plan:{operation:plan.operation,filter:plan.filter||{},changes:plan.changes||{}},targets:rows.map(record=>({record,heads:heads(state,record.id)}))};
 const reply=reason==='duplicate'?'这笔和已有账单相同，我先没重复记。已放到账本右上角“消息”，等你核对。':reason==='ambiguous'?'找到了几笔相似账单，我先没改。已放到账本右上角“消息”，你之后选一下是哪笔就好。':'这笔账有不同修改，我先保留原记录。已放到账本右上角“消息”，等你核对。';
 const m=message(reply,ctx,'已保留在账本消息');await store.queueRequest(request,m,()=>sameContext(ctx)&&store.preferences().aiEnabled);return {...m,saved:true,mood:'concerned'};
}
function recentHistory(ctx){return store.messages(ctx.channel,ctx.session).slice(-8).map(m=>({role:m.role,content:m.text.slice(0,2500)}));}
function wireRecord(r){return {id:r.id,date:r.date,description:r.description,category:r.category,account:r.account,toAccount:r.toAccount||'',type:r.type,shared:r.shared,amountCents:Math.round(r.amount*100)};}
function assertContext(ctx,read=false,write=false){if(!sameContext(ctx)||!store.preferences().aiEnabled)throw Error('当前会话或 AI 设置已变化，本次没有执行新的账单操作。');if(store.preferences().masked)throw Error('金额已隐藏，请先显示金额再继续。');if(read)authorized(ctx);if(write)authorized(ctx,true);}
function scope(state,ctx){return state.entries.filter(r=>!r.deletedAt&&(ctx.book!=='family'||r.shared));}
function hardFilter(plan){const f={...plan.filter};delete f.keyword;delete f.category;return f;}
function pool(plan,ctx,state){return matching({...plan,filter:hardFilter(plan)},ctx,state);}
function factsFor(ctx,state,kind,rows=null,extras={}){
 const authorizedRead=store.preferences().shareLedger&&!store.preferences().masked;
 let selected=rows||scope(state,ctx).filter(r=>r.date.startsWith(ctx.month));
 const unresolved=new Set([...state.conflicts,...state.refundIssues].map(c=>c.id));selected=authorizedRead?selected.filter(r=>!unresolved.has(r.id)):[];
 const t=totals(selected);
 return {kind,ledgerAuthorized:!!authorizedRead,writeAuthorized:store.preferences().chatOperations&&!store.preferences().masked,range:ctx.month,count:selected.length,expenseCents:t.expense,incomeCents:t.income,refundCents:t.refund,transferCents:t.transfer,pending:authorizedRead?new Set([...state.conflicts.filter(c=>c.versions.some(v=>ctx.book!=='family'||v.record.shared)),...state.refundIssues.filter(i=>ctx.book!=='family'||i.record.shared)].map(i=>i.id)).size:0,records:kind==='chat'?[]:selected.slice(0,20).map(wireRecord),...extras};
}
async function converse(text,ctx,facts,fallback){
 try{assertContext(ctx);const history=recentHistory(ctx);if(facts.kind==='committed'&&history.at(-1)?.role==='assistant')history.pop();const result=await window.SketchLocal.adaptive('reply',text,{today:window.LedgerStats.today(),month:ctx.month,book:ctx.book,history,facts});assertContext(ctx,facts.ledgerAuthorized);return {text:result.reply,mood:result.emotion,source:'豆包 · 珍猪管家'};}
 catch(error){const p=store.preferences();if(!sameContext(ctx)||!p.aiEnabled||p.masked||facts.ledgerAuthorized&&!p.shareLedger)throw error;if(fallback)return {...fallback,source:'本机处理结果 · 个性回复暂不可用'};throw error;}
}
const focusedRecords=new Map();
async function selectRecords(text,plan,ctx,state){
 const found=pool(plan,ctx,state),rows=candidates(found);
 if(rows.length>80)return {...found,rows:[],certainty:'narrow',reply:'范围有点大，告诉我大概哪天、金额或账户，我就能继续找。'};
 if(!rows.length)return {...found,rows:[],certainty:'none'};
 if(plan.operation==='query'&&!plan.filter.keyword&&!plan.filter.category)return {...found,certainty:'clear'};
 const ids=new Set(rows.map(r=>r.id)),focus=(focusedRecords.get(contextKey(ctx))||[]).filter(id=>ids.has(id));
 const selected=await window.SketchLocal.adaptive('select',text,{today:window.LedgerStats.today(),month:ctx.month,book:ctx.book,history:recentHistory(ctx),operation:plan.operation,candidates:rows.map(wireRecord),focus});
 assertContext(ctx,true);
 if(!Array.isArray(selected.ids)||selected.ids.some(id=>!ids.has(id))||new Set(selected.ids).size!==selected.ids.length)throw Error('账单识别结果不在本次授权范围，未作修改。');
 const chosen=new Set(selected.ids),pending=new Set([...state.conflicts,...state.refundIssues].map(c=>c.id));
 return {rows:found.rows.filter(r=>chosen.has(r.id)),pendingRows:found.pendingRows.filter(r=>chosen.has(r.id)),pending:[...chosen].filter(id=>pending.has(id)).length,certainty:selected.certainty,reply:selected.reply};
}
async function run(text,ctx){
 ctx={...ctx,chatEpoch:ctx.chatEpoch??store.chatEpoch()};
 assertContext(ctx);
 const baseline=store.snapshot();if(baseline.error)throw Error(baseline.error);
 const key=contextKey(ctx),prior=followups.get(key);
 const input=prior&&Date.now()-prior.at<15*60*1000?('上次未完成的请求：'+prior.text+'\n这次说：'+text).slice(-1000):text;
 const p=store.preferences();
 const categories=p.shareLedger?[...new Set(['expense','income','transfer'].flatMap(type=>store.categoryOptions(type).map(c=>c.name)))]:[];
 const result=await window.SketchLocal.adaptive('plan',input,{today:window.LedgerStats.today(),month:ctx.month,book:ctx.book,history:recentHistory(ctx),categories}),plan=result.plan;
 assertContext(ctx);followups.delete(key);
 if(plan.operation==='clarify')return ask(plan.reply||'你指的是哪一笔？大概日期、用途或金额都可以。',input,ctx);
 if(plan.operation==='chat')return converse(text,ctx,factsFor(ctx,baseline,'chat'),{text:plan.reply||'我在，接着说。',mood:plan.emotion});
 if(plan.operation==='query'){
  authorized(ctx);
  // Unfiltered totals stay entirely local, including queries over more than 80 bills.
  const found=!plan.filter.keyword&&!plan.filter.category?matching(plan,ctx,baseline):await selectRecords(input,plan,ctx,baseline);
  if(found.certainty==='narrow')return ask(found.reply,input,ctx);
  if(found.certainty==='ambiguous')return ask(found.reply||'你想查哪一种？给我再补一个线索就好。',input,ctx);
  if(plan.filter.type==='expense'){const originals=new Set(found.rows.filter(r=>r.type==='expense').map(r=>r.id)),ids=new Set(found.rows.map(r=>r.id)),unresolved=new Set([...baseline.conflicts,...baseline.refundIssues].map(r=>r.id));const refunds=store.matchRecords(scope(baseline,ctx).filter(r=>r.type==='refund'&&originals.has(r.refundOf)),{...plan.filter,type:'refund',keyword:'',category:''});for(const r of refunds)if(!ids.has(r.id)){if(unresolved.has(r.id)){if(!found.pendingRows.some(v=>v.id===r.id))found.pending++;}else found.rows.push(r);}}
  const t=totals(found.rows),f=plan.filter,range=(f.start||'最早记录')+' 至 '+(f.end||'今天');
  focusedRecords.set(key,found.rows.map(r=>r.id).slice(0,80));
  const fallback={text:'查到 '+found.rows.length+' 笔，支出 '+money(t.expense/100)+'，退款 '+money(t.refund/100)+'，净支出 '+money((t.expense-t.refund)/100)+'，收入 '+money(t.income/100)+(found.pending?'；另有 '+found.pending+' 笔冲突待核对':'')+'。',mood:'neutral'};
  const response=await converse(text,ctx,factsFor(ctx,baseline,'query',found.rows,{range,pending:found.pending}),fallback);
  return response;
 }
 authorized(ctx,true);
 let before=null,record,expected=[],guardRows=null,refundOriginal=null,guardFilter=null;
 if(plan.operation==='create'&&plan.changes.type==='refund'){
  authorized(ctx);const originalPlan={...plan,operation:'update',filter:{...plan.filter,type:'expense'}};
  const chosen=await selectRecords(input,originalPlan,ctx,baseline),rows=candidates(chosen);
  if(chosen.certainty==='narrow')return ask(chosen.reply,input,ctx);
  if(chosen.pending)return queue(plan,ctx,input,baseline,rows,'conflict');
  if(chosen.certainty==='ambiguous'||rows.length>1)return queue(plan,ctx,input,baseline,rows,'ambiguous');
  if(chosen.certainty==='none'||rows.length!==1)return ask('这笔退款对应哪笔支出？告诉我用途、日期或原金额，我会保留原支出另记退款。',input,ctx);
  refundOriginal=rows[0];guardFilter=hardFilter(originalPlan);guardRows=pool(originalPlan,ctx,baseline).rows;
  record=refundRecord(plan,ctx,refundOriginal);
 }else if(plan.operation==='create')record=buildRecord(plan,ctx);
 else{
  authorized(ctx);const chosen=await selectRecords(input,plan,ctx,baseline),oldRows=candidates(chosen);
  if(chosen.certainty==='narrow')return ask(chosen.reply,input,ctx);
  if(chosen.pending)return queue(plan,ctx,input,baseline,oldRows,'conflict');
  if(chosen.certainty==='ambiguous'||oldRows.length>1)return queue(plan,ctx,input,baseline,oldRows,'ambiguous');
  if(chosen.certainty==='none'||oldRows.length!==1)return ask('这次没找到能确定的那笔账。大概哪天、多少钱，或者是什么用途？不需要照抄名称。',input,ctx);
  const current=store.snapshot(),oldPool=candidates(pool(plan,ctx,baseline)),newPool=candidates(pool(plan,ctx,current));
  if(!E.same(oldPool,newPool))return queue(plan,ctx,input,baseline,oldRows,'changed');
  before=oldRows[0];expected=heads(baseline,before.id);guardRows=pool(plan,ctx,baseline).rows;
  record=plan.operation==='delete'?before:buildRecord(plan,ctx,before);
 }
 const missing=plan.operation==='delete'?[]:needed(record);
 if(missing.length)return ask('还差'+missing.join('、')+'，告诉我就好。',input,ctx);
 const command=makeCommand(plan.operation,record,ctx,before);command.id='op-'+identity(ctx);
 if(plan.operation==='create'){command.after.id='local-ai-'+identity(ctx);command.guardDuplicate=true;if(refundOriginal){command.matchRecords=guardRows;command.matchFilter=guardFilter;}}
 else{command.heads=expected;command.matchIds=guardRows.map(r=>r.id);command.matchRecords=guardRows;command.matchFilter=hardFilter(plan);}
 const m=message(spoken(command.kind,command.after),ctx);
 try{await store.applyChatOperation(command,m,()=>sameContext(ctx)&&store.preferences().aiEnabled);}
 catch(error){if(error.code!=='ledger_changed')throw error;const state=store.snapshot(),rows=refundOriginal?[refundOriginal]:before?[before]:state.entries.filter(r=>store.sameBill(r,command.after));return queue(plan,ctx,input,baseline,rows,command.kind==='create'&&!refundOriginal?'duplicate':'changed');}
 focusedRecords.set(key,command.kind==='delete'?[]:[command.after.id]);
 let response;try{response=await converse(text,ctx,factsFor(ctx,store.snapshot(),'committed',null,{receipt:m.text}),{text:'',mood:command.after.type==='income'?'happy':'neutral'});}catch(_){return {...m,saved:true,mood:'neutral'};}
 const comment=(response.text.match(/[^。！？\n]+[。！？\n]?/gu)||[]).filter(sentence=>!/(?:记好了|改好了|删好了|已(?:经)?[^。！？]*(?:入账|记入|移入|回收站|改成|改为|删除)|金额[^。！？]*改|账户[^。！？]*改)/u.test(sentence)).join('').trim();
 const spokenReply={...m,text:m.text+(comment?'\n'+comment:''),mood:response.mood,saved:true,source:response.source};
 try{await store.updateAssistantMessage(m.id,spokenReply.text);}catch(_){return {...m,saved:true,mood:spokenReply.mood};}
 return spokenReply;
}

function summary(r,label=''){return '<div class="ai-before">'+(label?'<small>'+esc(label)+'</small>':'')+'<strong>'+esc(r.description)+'</strong><span>'+money(r.amount)+'</span><p>'+esc(r.date+' · '+kinds[r.type]+' · '+r.category+' · '+r.account+(r.toAccount?' → '+r.toAccount:'')+(r.deletedAt?' · 已移入回收站':''))+'</p></div>';}
function inboxCards(){const items=store.snapshot().requests;return items.length?'<h3>AI 记账待核对</h3><p class="dialog-copy">这些请求尚未执行，不会把同一笔账重复统计。先放着也会保留。</p><div class="conflict-inbox">'+items.map(r=>'<button class="conflict-item" data-ledger-ai="request" data-request="'+esc(r.id)+'"><span><strong>'+esc(reasons[r.reason])+'</strong><small>'+esc(r.text)+'</small><small>'+new Date(r.at).toLocaleString('zh-CN')+' · '+(r.book==='family'?'家庭账本':'我的账本')+'</small></span><span>核对 ›</span></button>').join('')+'</div>':'';}
function currentRequest(id){const r=store.snapshot().requests.find(r=>r.id===id);if(!r)throw Error('这条消息已经处理，请返回账本消息。');authorized(r,true);if(r.plan.operation!=='create')authorized(r);return r;}
function openRequest(id){const r=currentRequest(id);active={request:r};const intro='<p class="dialog-copy">你说：'+esc(r.text)+'</p><p class="dialog-copy">'+esc(reasons[r.reason])+'。原账目保持不变，等你决定。</p>';
 if(r.plan.operation==='create'&&r.plan.changes.type!=='refund'){const record=buildRecord(r.plan,r);active.draft=record;ui.openDialog('核对可能重复的账单',intro+r.targets.map(t=>summary(t.record,'已有账单')).join('')+summary(record,'准备新增')+'<div class="storage-actions"><button class="button" data-ledger-ai="dismiss">保持现有账单</button><button class="button primary" data-ledger-ai="new-duplicate">这是另一笔，继续记账</button></div><p id="ai-ledger-error" role="alert"></p>');return;}
 const state=store.snapshot();ui.openDialog('选择需要处理的账单',intro+'<div class="ai-query-list">'+r.targets.map(t=>{const c=state.conflicts.find(c=>c.id===t.record.id),now=[...state.entries,...state.trash].find(v=>v.id===t.record.id);return '<article><strong>'+esc(t.record.description)+'</strong><span>'+money(t.record.amount)+'</span><small>'+esc(t.record.date+' · '+t.record.account)+'</small>'+(c?'<small>此账有不同版本，请先处理版本冲突，再返回本条请求。</small><button class="button" data-conflict="open" data-id="'+esc(t.record.id)+'">查看不同版本</button>':!now||now.deletedAt?'<small>此账已删除，本次不能直接修改。</small>':'<button class="button" data-ledger-ai="pick" data-record="'+esc(t.record.id)+'">核对这笔账</button>')+'</article>';}).join('')+'</div><div class="storage-actions"><button class="button" data-ledger-ai="dismiss">不执行这次请求</button><button class="button" data-action="close-dialog">稍后处理</button></div><p id="ai-ledger-error" role="alert"></p>');}
function choose(id){const r=currentRequest(active.request.id),target=r.targets.find(t=>t.record.id===id),state=store.snapshot(),before=state.entries.find(v=>v.id===id);if(!target||!before||before.deletedAt||r.book==='family'&&!before.shared||state.conflicts.some(c=>c.id===id))throw Error('账单已变化或仍有不同版本，请重新打开消息核对。');active={request:r,before:clone(before),heads:heads(state,id),original:target.record};
 if(r.plan.operation==='create'&&r.plan.changes.type==='refund'){active.refundOriginal=clone(before);active.before=null;showForm(refundRecord(r.plan,r,before));return;}
 if(r.plan.operation==='delete'){active.command=makeCommand('delete',before,r,before);ui.openDialog('在账本中处理删除请求',summary(before,'当前账目')+'<p class="dialog-copy">处理后移入回收站，可恢复。</p><div class="storage-actions"><button class="button" data-action="close-dialog">稍后处理</button><button class="button primary" data-ledger-ai="confirm">采用这笔，移入回收站</button></div><p id="ai-ledger-error" role="alert"></p>');return;}showForm(buildRecord(r.plan,r,before));}
function options(values,current){return '<option value="">请选择</option>'+values.map(v=>'<option value="'+esc(v)+'"'+(v===current?' selected':'')+'>'+esc(v)+'</option>').join('');}
function categoryChoices(type,record={}){return '<option value="">请选择</option>'+store.categoryOptions(type).map(c=>'<option value="'+esc(c.id)+'"'+((record.customCategory?.id||record.category)===c.id?' selected':'')+'>'+esc(c.name)+'</option>').join('');}
function showForm(r){active.draft=r;active.command=null;const a=active;ui.openDialog('在账本中处理这次修改',(a.original&&!E.same(a.original,a.before)?summary(a.original,'发出请求时的原版本'):'')+(a.before?summary(a.before,'现在的账目'):'')+'<p class="dialog-copy">准备采用的内容 · '+(a.request.book==='family'?'家庭账本':'我的账本')+'</p><form id="ai-ledger-form" class="local-form ai-ledger-form"><label>金额（元）<input name="amount" inputmode="decimal" required maxlength="10" value="'+esc(r.amount??'')+'"></label><label>账目备注<input name="description" maxlength="80" required value="'+esc(r.description)+'"></label><div class="ai-form-grid"><label>收支类型<select name="type">'+(r.type==='refund'?['refund']:['expense','income','transfer']).map(t=>'<option value="'+t+'"'+(r.type===t?' selected':'')+'>'+kinds[t]+'</option>').join('')+'</select></label><label>分类<select name="category" required>'+categoryChoices(r.type,r)+'</select></label><label>日期<input name="date" type="date" required min="1900-01-01" max="'+window.LedgerStats.today()+'" value="'+esc(r.date)+'"></label><label>付款或收款账户<select name="account" required>'+options(store.accounts,r.account)+'</select></label></div><label id="ai-to-account"'+(r.type==='transfer'?'':' hidden')+'>转入账户<select name="toAccount"'+(r.type==='transfer'?' required':'')+'>'+options(store.accounts,r.toAccount)+'</select></label><p id="ai-ledger-error" role="alert"></p><div class="storage-actions"><button class="button" type="button" data-action="close-dialog">稍后处理</button><button class="button primary" type="submit">采用这次修改</button></div></form>');}
async function resolve(command){const r=currentRequest(active.request.id);command.requestId=r.id;command.requestSignature=JSON.stringify(r);await store.applyChatOperation(command);ui.refresh();window.SketchConflictUI.inbox();ui.notify('已按你选择的内容处理账目。');}
function history(){const items=store.operationHistory();ui.openDialog('聊天记账处理记录','<p class="dialog-copy">这里查看已完成的记账。撤销只在账目之后没有再被修改时执行。</p><div class="ai-query-list">'+items.map(r=>'<article><strong>'+esc(names[r.kind]+' · '+r.after.description)+'</strong><span>'+money(r.after.amount)+'</span><small>'+new Date(r.at).toLocaleString('zh-CN')+'</small><button class="button" data-ledger-ai="undo-preview" data-operation="'+esc(r.id)+'">撤销这次处理</button></article>').join('')+'</div>');}
function undoPreview(id){const r=store.operationReceipt(id);if(!r)throw Error('未找到处理记录。');authorized({book:r.book||'personal'},true);active={receipt:r};ui.openDialog('撤销这次处理',summary(r.after)+'<p class="dialog-copy">撤销也会产生新的账目版本；如果账单已再次变化，会保留现状并停止撤销。</p><div class="storage-actions"><button class="button" data-action="close-dialog">返回</button><button class="button primary" data-ledger-ai="undo">确认撤销</button></div><p id="ai-ledger-error" role="alert"></p>');}
function error(e){const el=document.getElementById('ai-ledger-error');if(el){el.textContent=e.message;el.setAttribute('tabindex','-1');el.focus();}else ui.notify(e.message);}
function init(callbacks){ui=callbacks;
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-ledger-ai]');if(!b)return;b.disabled=true;try{switch(b.dataset.ledgerAi){case 'request':openRequest(b.dataset.request);break;case 'pick':choose(b.dataset.record);break;case 'new-duplicate':showForm(active.draft);break;case 'dismiss':await store.dismissRequest(active.request.id);ui.refresh();window.SketchConflictUI.inbox();break;case 'confirm':await resolve(active.command);break;case 'history':history();break;case 'undo-preview':undoPreview(b.dataset.operation);break;case 'undo':{const r=active.receipt,state=store.snapshot(),now=[...state.entries,...state.trash].find(x=>x.id===r.after.id);if(!now||!E.same(now,r.after)||!E.same(heads(state,now.id),[r.revisionId]))throw Error('账目已再次变化，不能直接撤销，请在账本核对。');const kind=!r.before||r.before.deletedAt?'delete':r.after.deletedAt?'restore':'update';await store.applyChatOperation(makeCommand(kind,r.before||r.after,{book:r.book||'personal'},r.after));ui.refresh();history();ui.notify('已撤销这次处理。');break;}}}catch(err){error(err);}finally{if(b.isConnected)b.disabled=false;}});
 document.addEventListener('change',e=>{if(e.target.name!=='type'||e.target.form?.id!=='ai-ledger-form')return;const form=e.target.form,type=e.target.value;form.elements.category.innerHTML=categoryChoices(type);document.getElementById('ai-to-account').hidden=type!=='transfer';form.elements.toAccount.required=type==='transfer';});
 document.addEventListener('submit',async e=>{if(e.target.id!=='ai-ledger-form')return;e.preventDefault();const form=e.target,b=form.querySelector('[type=submit]');b.disabled=true;try{const values=Object.fromEntries(new FormData(form).entries()),raw=buildRecord({changes:values},active.request,active.draft);if(store.parseAmount(values.amount)===null)throw Error('金额必须大于0，最多两位小数。');if(raw.type!=='transfer'){delete raw.toAccount;delete raw.fromAccount;}const cmd=makeCommand(active.before?'update':'create',raw,active.request,active.before||null);if(active.before)cmd.heads=active.heads;if(active.refundOriginal){cmd.refundOriginal=active.refundOriginal;}await resolve(cmd);}catch(err){error(err);}finally{if(b.isConnected)b.disabled=false;}});
}
window.SketchLedgerAI={init,run,bind(){},actions(){return '';},matching,totals,buildRecord,makeCommand,inboxCards,openRequest,history};
}());
