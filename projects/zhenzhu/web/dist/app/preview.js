(function(){
'use strict';
const $=id=>document.getElementById(id),motion=window.PigMotion,store=window.SketchStore;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,n=20)=>window.SketchArt.icon(name,n);
const currency=n=>Number(n).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const pages={ledger:'账本',stats:'统计',chat:'问账',family:'家庭',settings:'设置'};
const icons={ledger:'ledger',stats:'home',chat:'help',family:'family',settings:'settings'};
let statsPeriod='month';
function routePage(){const value=location.hash.slice(1);return value==='overview'?'stats':value.split('/')[0];}
function motionContext(){return ui.page==='stats'?{...ui,month:ui.month+':'+statsPeriod}:ui.page==='settings'?{...ui,month:ui.month+':'+window.SketchSettings.resolve()}:ui;}
const ui={page:pages[routePage()]?routePage():'ledger',book:'personal',month:window.LedgerStats.today().slice(0,7),limit:50,filter:'all',status:'all',category:'',search:''};
let storageState=store.snapshot();
const data=storageState.entries.slice();
const prefs=store.preferences();document.body.classList.toggle('reduce-motion',prefs.reduced);
let masked=prefs.masked,mode=new URLSearchParams(location.search).get('scene')==='bank'?'bank':'online',stage='exterior',dialogFocus=null,toastTimer=null,draft='',bankDraft='',speech='欢迎光临珍猪银行！\n今天想聊哪笔小账呀？';
let bankResponse=null,bankReply=null,bankMood='attentive',focusMain=false;
let chatLimit=100,pendingChat=false,chatError='',bankSession=crypto.randomUUID();
const local=window.SketchLocal;
function syncData(){storageState=store.snapshot();data.splice(0,data.length,...storageState.entries);}
function savePreferences(){if(!store.savePreferences({masked,reduced:document.body.classList.contains('reduce-motion')}))notify('设置已在本页生效，但浏览器未能保存。');}
function ordered(records){return records.slice().sort((a,b)=>b.date.localeCompare(a.date));}
function dateScope(){return ui.month.replace('-','年')+'月';}
function responseAction(){return '';}

function fitInput(el){if(!el)return;el.style.height='auto';el.style.height=Math.min(110,el.scrollHeight)+'px';el.style.overflowY=el.scrollHeight>110?'auto':'hidden';}
const chat=store.onlineMessages(ui.book);
const onlineDrafts=new Map();
function selectBook(book){onlineDrafts.set(ui.book,draft);ui.book=book;draft=onlineDrafts.get(book)||'';chatLimit=100;chatError='';bankDraft='';bankReply=null;bankResponse=null;bankSession=crypto.randomUUID();stage='exterior';syncChats();}
const dialog=$('preview-dialog');
const statusTickets=new Map();
let trashPurgeTickets=[];
const money=n=>masked?'••••':currency(n);
const pendingIds=()=>new Set(storageState.conflicts.map(c=>c.id));
const excludedIds=()=>new Set([...storageState.conflicts,...storageState.refundIssues].map(r=>r.id));
const usableRecords=()=>data.filter(r=>!excludedIds().has(r.id));
const visibleRecords=()=>data.filter(r=>r.date.startsWith(ui.month)&&(ui.book!=='family'||r.shared)).sort((a,b)=>b.date.localeCompare(a.date));
const monthLabel=()=>Number(ui.month.slice(5))+'月';
const summary=()=>{const list=scopeRecords();return {expense:list.filter(r=>r.type==='expense').reduce((n,r)=>n+Math.round(r.amount*100),0)/100,income:list.filter(r=>r.type==='income').reduce((n,r)=>n+Math.round(r.amount*100),0)/100,refund:list.filter(r=>r.type==='refund').reduce((n,r)=>n+Math.round(r.amount*100),0)/100};};
const scopeRecords=()=>visibleRecords().filter(r=>!excludedIds().has(r.id));
function heading(title,subtitle,action=true){return '<header class="page-heading"><h1>'+title+'</h1>'+(action&&ui.page==='ledger'?'<div class="ledger-heading-actions">'+window.SketchConflictUI.header()+'<button class="button primary" data-action="add">'+icon('plus',18)+'记一笔</button></div>':'')+'</header>';}
function toolbar(){return '<div class="toolbar"><label class="book-picker">'+icon('ledger',18)+(ui.page==='family'?'<span class="fixed-book">家庭账本</span>':'<select id="book-select" aria-label="选择账本"><option value="personal"'+(ui.book==='personal'?' selected':'')+'>我的账本</option><option value="family"'+(ui.book==='family'?' selected':'')+'>家庭账本</option></select>')+'</label><div class="month-picker"><button class="icon-button" data-action="month-prev" aria-label="上个月">'+icon('chevronLeft',17)+'</button><strong>'+ui.month.replace('-','年')+'月</strong><button class="icon-button" data-action="month-next" aria-label="下个月">'+icon('chevronRight',17)+'</button></div><button class="privacy-button" data-action="privacy" aria-label="'+(masked?'显示金额':'隐藏金额')+'" aria-pressed="'+masked+'">'+icon(masked?'eyeOff':'eye',21)+'<span>'+ (masked?'显示金额':'隐藏金额')+'</span></button></div>';}
function totals(){const s=summary();return '<div class="summary-strip'+(Math.max(s.expense,s.income)>99999?' summary-large':'')+'"><div><span>净支出</span><strong><small>¥</small>'+money(s.expense-s.refund)+'</strong></div><div><span>收入</span><strong class="green-number"><small>¥</small>'+money(s.income)+'</strong></div><div><span>结余</span><strong><small>¥</small>'+money(s.income-s.expense+s.refund)+'</strong></div></div>';}
function row(r){return '<button class="transaction-row'+(r.amount>99999?' amount-large':'')+'" data-action="detail" data-id="'+esc(r.id)+'" aria-label="查看'+esc(r.description)+'"><span class="tx-icon '+esc(r.icon)+'">'+icon(r.icon,22)+'</span><span class="tx-main"><span class="tx-name">'+esc(r.description)+'</span><span class="tx-meta">'+(r.type==='refund'?'退款 · ':'')+esc(r.category)+' <span>·</span> '+esc(r.account)+(r.shared?' <span>·</span> 家庭共享':'')+'</span>'+window.SketchConflictUI.marker(r.id)+'</span><span class="tx-amount '+r.type+'">'+(masked?'••••':(r.type==='expense'?'−':r.type==='transfer'?'':'+')+currency(r.amount))+'</span><span class="row-arrow">'+icon('chevronRight',14)+'</span></button>';}
function list(records){let day='';return records.length?'<div class="transaction-list">'+records.slice(0,ui.limit).map(r=>{const title=day===r.day?'':'<div class="date-label">'+Number(ui.month.slice(5))+'月'+r.day+'日</div>';day=r.day;return title+row(r);}).join('')+'</div>'+(records.length>ui.limit?'<button class="button load-more" data-action="more-records">查看更多</button>':''):emptyRecords();}
function emptyRecords(){const filtered=ui.search||ui.filter!=='all';return '<div class="empty-state">'+icon(filtered?'search':'ledger',56)+'<h2>'+(filtered?'没有匹配的账单':'还没有账单')+'</h2><button class="button'+(filtered?'':' primary')+'" data-action="'+(filtered?'reset-filters':'add')+'">'+(filtered?'清除筛选':'记第一笔')+'</button></div>';}
function filterBar(){return '<div class="search-filter"><div class="filter-tabs" aria-label="账目类型">'+[['all','全部'],['expense','消费'],['income','收入'],['refund','退款'],['transfer','转账']].map(([v,t])=>'<button data-action="filter" data-filter="'+v+'" aria-pressed="'+(ui.filter===v)+'">'+t+'</button>').join('')+'</div><label class="search-field">'+icon('search',17)+'<input id="ledger-search" type="search" aria-label="搜索账目" placeholder="搜索账单" value="'+esc(ui.search)+'"></label></div>';}
function notes(){return '<aside class="side-notes"><section class="card budget-note" data-paper="pink" data-seed="19"><span class="tape rose" aria-hidden="true"></span><h2>给花钱留点余地</h2><p>月度预算尚未设置</p><p>收支统计会按你实际记录的账单计算。</p></section><p class="tiny-note">'+icon('leaf',25)+'<span>不必每一笔都完美，<br>愿意开始，就很棒。</span></p></aside>';}

function ledger(){const records=visibleRecords().filter(r=>(ui.filter==='all'||r.type===ui.filter)&&(!ui.search||(r.description+r.category+r.account).includes(ui.search)));return heading('账本','')+toolbar()+window.SketchConflictUI.strip()+'<section class="card ledger-sheet" data-paper="paper" data-seed="7">'+totals()+filterBar()+list(records)+(records.length?'<div class="sheet-bottom"><span>'+records.length+' 笔</span></div>':'')+'</section>';}
function stats(){return window.SketchConflictUI.strip()+window.LedgerStats.render(usableRecords(),{period:statsPeriod,book:ui.book,masked,icon});}
function family(){const listShared=data.filter(r=>r.date.startsWith(ui.month)&&r.shared).sort((a,b)=>b.date.localeCompare(a.date));return heading('家庭','')+toolbar()+'<section class="card family-intro" data-paper="green" data-seed="16"><div><div class="clarity-title"><h2>家庭账本</h2>'+window.ClarityUI.info('家庭账本共享范围','这里只展示你主动标记为家庭共享的账单，个人账单不会自动共享。')+'</div><div class="family-stats"><div><strong>¥ '+money(listShared.filter(r=>['expense','refund'].includes(r.type)&&!excludedIds().has(r.id)).reduce((a,r)=>a+(r.type==='refund'?-1:1)*Math.round(r.amount*100),0)/100)+'</strong><small>本月共享净支出</small></div><div><strong>'+listShared.length+' 笔</strong><small>共享账单</small></div></div></div>'+window.SketchArt.mascot('standing',160)+'</section><section class="card ledger-sheet" data-paper="paper" data-seed="23"><div class="sheet-title"><h2>共享明细</h2></div>'+list(listShared)+'</section>';}
function settings(){return window.SketchSettings.render({icon,masked,reduced:document.body.classList.contains('reduce-motion'),state:storageState,local,sync:window.SketchSync,trashContent});}
function trashContent(){storageState.trash.forEach(r=>statusTickets.set('restore:'+r.id,store.capture(r)));return storageState.trash.length?'<button class="button" data-action="empty-trash" style="margin-bottom:16px">清空回收站</button><p class="dialog-copy">移出的账目不会计入统计，可以在这里恢复。</p><div class="trash-list">'+storageState.trash.map(r=>'<div class="trash-item"><span><strong>'+esc(r.description)+'</strong><small>'+esc(r.date)+' · '+(masked?'••••':'¥ '+currency(r.amount))+'</small></span><button class="button" data-action="restore-trial" data-id="'+esc(r.id)+'">恢复</button></div>').join('')+'</div>':'<p class="dialog-copy">回收站是空的。已移出的账目会出现在这里。</p>';}
function showTrash(){openDialog('回收站',trashContent());}
function exportRecords(){local.download();}
function queryChips(){return '<div class="query-chips" aria-label="试试这些问题">'+[['我的账户余额','plus','查账户'],['微信零钱还有多少','wallet','查零钱'],['本月花了多少','shopping','查支出']].map(([q,i,label])=>'<button type="button" data-action="query" data-query="'+q+'">'+icon(i,25)+label+'</button>').join('')+'</div>';}
function composer(bank=false){return '<div class="chat-dock">'+(pendingChat?'<span class="sr-only" role="status">正在回复…</span>':'')+(chatError?'<p class="chat-error" role="alert">'+esc(chatError)+'</p>':'')+queryChips()+'<form id="chat-form" class="chat-composer"><label class="sr-only" for="chat-input">和猪管家聊聊</label><textarea id="chat-input" maxlength="300" rows="1" placeholder="输入问题或记账内容">'+esc(bank?bankDraft:draft)+'</textarea><button class="button primary" type="submit"'+(!pendingChat&&(bank?bankDraft:draft).trim()?'':' disabled')+'>'+icon('salary',26)+'<span>发送</span></button></form></div>';}
function receipt(r,bank=false){if(!r?.rows)return '';if(masked)return '<p class="receipt-source">账目信息已隐藏</p>';return '<section class="account-slip'+(bank?' account-slip--counter':'')+'" data-paper="paper" data-seed="51" aria-label="账户查询结果">'+(bank?'<header><strong>查账小纸条</strong><button type="button" class="icon-button" data-action="close-receipt" aria-label="收起查询结果">'+icon('close',18)+'</button></header>':'')+'<span class="data-source-label">本地记录</span><div class="receipt-rows">'+r.rows.map(v=>'<div class="receipt-row">'+icon(v.icon,35)+'<span>'+esc(v.label)+'</span><strong>'+esc(v.value)+'</strong></div>').join('')+'</div>'+(r.foot?'<p class="receipt-total">'+esc(r.foot)+'</p>':'')+'<p class="receipt-source">'+esc(r.source||'本机记录')+'</p></section>';}
function bankDialogue(){const text=masked?'账目信息已隐藏，可以在设置中显示金额后查看。':bankReply?readableResponse(bankReply):speech;return '<div class="bank-live-dialogue"><div class="bank-reply bank-reply--text" role="status" aria-live="polite"><p>'+esc(text).replace(/\n/g,'<br>')+'</p></div>'+composer(true)+'</div>';}
function chatPage(){const modes='<div class="assistant-modes" aria-label="选择聊天方式" data-paper="paper" data-seed="61"><button data-action="mode" data-mode="online" aria-pressed="'+(mode==='online')+'">'+icon('help',29)+'<span>在线管家</span></button><button data-action="mode" data-mode="bank" aria-pressed="'+(mode==='bank')+'">'+icon('bank',29)+'<span>银行柜台</span></button></div>';
 const online='<div class="online-dialogue"><div class="chat-thread" id="chat-thread" role="log" aria-label="聊天记录">'+(!chat.length?'<div class="chat-empty"><span class="clarity-chat-avatar">'+icon('help',72)+'</span><h1>想查哪笔账？</h1></div>':'')+(masked?'<div class="chat-privacy">'+icon('eyeOff',30)+'<p>问账记录中的金额和内容已隐藏。</p><button class="button" data-action="privacy">显示问账记录</button></div>':(chat.length>chatLimit?'<button class="button" data-action="earlier-chat">查看更早的聊天</button>':'')+chat.slice(-chatLimit).map(m=>'<article class="chat-message chat-message--'+m.role+'">'+(m.role==='assistant'?'<span class="message-name"><span class="assistant-avatar"><img src="assets-v2/concierge-watercolor.png" alt=""></span>珍猪管家</span>':'')+'<div class="chat-bubble">'+(m.title?'<strong>'+esc(m.title)+'</strong>':'')+'<p>'+esc(m.text)+'</p>'+receipt(m)+responseAction(m)+(m.source&&!m.rows?'<small class="receipt-source">'+esc(m.source)+'</small>':'')+'</div></article>').join(''))+'</div>'+composer()+'</div>';
 const bank='<div class="bank-scene">'+(stage==='counter'?window.SketchBank.counter(bankMood):window.SketchBank.entrance(stage==='entering'))+'</div>'+(stage==='exterior'?'<button class="button enter-bank" data-action="bank-enter">'+icon('bank',42)+'<span>进入珍猪银行</span>'+icon('arrowRight',22)+'</button>':'')+(stage==='entering'?'<button class="button skip-bank" data-action="bank-skip">直接到柜台</button>':'')+(stage==='counter'?bankDialogue():'');
 return '<section class="chat-page">'+modes+(mode==='online'?online:bank)+'</section>';}
function drawPaper(root=document){
 root.querySelectorAll('.button,.assistant-modes button,.query-chips button').forEach((el)=>{el.dataset.paper=el.getAttribute('aria-pressed')==='true'?'green':'control';el.dataset.seed='73';});
 root.querySelectorAll('[data-paper]').forEach((el,i)=>{
  let svg=el.querySelector(':scope > .rough-frame');if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('rough-frame');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');el.prepend(svg);}
  const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.replaceChildren();
  if(!window.rough){el.style.border='1px solid #9a886c';return;}
  const r=rough.svg(svg),seed=Number(el.dataset.seed)||21+i;
  svg.append(r.rectangle(3,3,w-6,h-6,{seed,roughness:1.15,bowing:.65,stroke:'#94836c',strokeWidth:.8}));
  if(['pink','yellow'].includes(el.dataset.paper))svg.append(r.line(12,h-8,w-12,h-10,{seed:seed+2,stroke:'#b59c7780',strokeWidth:3,roughness:2.4}));
 });
}
function render(){
 const keepScene=ui.page==='chat'&&mode==='bank'&&stage==='counter'&&document.querySelector('.entrance-scene.has-arrived')?document.querySelector('.bank-scene'):null;
 window.SketchBank.cancel();motion.beforeRender();const focus=document.activeElement;const searchPos=focus?.id==='ledger-search'?focus.selectionStart:null;const focusId=focus?.id,focusAction=focus?.dataset?.action,focusData=focus?.dataset?{...focus.dataset}:{};
 document.body.dataset.page=ui.page;document.title=(ui.page==='settings'?window.SketchSettings.title():pages[ui.page])+' · 珍猪理财';
 $('desktop-nav').innerHTML=Object.entries(pages).map(([p,n])=>'<button class="nav-link'+(ui.page===p?' active':'')+'" data-action="navigate" data-page="'+p+'"'+(ui.page===p?' aria-current="page"':'')+'>'+icon(icons[p],22)+n+'</button>').join('');
 $('mobile-nav').innerHTML=Object.entries(pages).map(([p,n])=>'<button data-action="navigate" data-page="'+p+'" class="nav-'+p+(ui.page===p?' active':'')+'"'+(ui.page===p?' aria-current="page"':'')+'>'+icon(icons[p],p==='chat'?30:22)+'<span>'+n+'</span></button>').join('');
 $('view').innerHTML=({ledger,stats,family,settings,chat:chatPage}[ui.page])();if(storageState.error&&ui.page!=='chat')$('view').insertAdjacentHTML('afterbegin','<p class="storage-warning" role="status">'+esc(storageState.error)+' <button data-action="export-records">导出原数据</button></p>');
 if(keepScene){document.querySelector('.bank-scene').replaceWith(keepScene);window.SketchBank.setMood(keepScene,bankMood);}
 $('view').setAttribute('aria-label',ui.page==='settings'?window.SketchSettings.title():pages[ui.page]);drawPaper();if(ui.page==='settings'&&window.SketchSettings.resolve().startsWith('settings/ai'))local.refreshStatus();
 if(searchPos!==null&&$('ledger-search')){$('ledger-search').focus({preventScroll:true});try{$('ledger-search').setSelectionRange(searchPos,searchPos);}catch(_){}}
 if(ui.page==='chat'){
  fitInput($('chat-input'));const thread=$('chat-thread');if(thread)thread.scrollTop=thread.scrollHeight;
  if(mode==='bank'){if(stage==='entering')window.SketchBank.start($('view'),finishEntry);else if(stage==='exterior')window.SketchBank.layout($('view'));}
 }
 if(searchPos===null&&focusId&&$(focusId))$(focusId).focus({preventScroll:true});else if(searchPos===null&&focusAction){const target=[...document.querySelectorAll('[data-action]')].find(n=>n.dataset.action===focusAction&&['page','filter','period','mode','id'].every(k=>!focusData[k]||n.dataset[k]===focusData[k]));target?.focus({preventScroll:true});}if(focusMain){$('view').focus({preventScroll:true});focusMain=false;}observeDock();
 motion.afterRender(motionContext(),mode,stage);
}
function navigate(page){if(!pages[page])return;focusMain=true;if(ui.page==='chat'&&page!=='chat'){stage='exterior';bankDraft='';}ui.page=page;if(location.hash.slice(1)!==page)location.hash=page;else render();window.scrollTo({top:0,behavior:'instant'});}
function openDialog(title,html){const wasOpen=dialog.open;if(!wasOpen)dialogFocus=document.activeElement;$('dialog-title').textContent=title;$('dialog-content').innerHTML=html;if(!wasOpen)dialog.showModal();else dialog.querySelector('[data-action=close-dialog]').focus();drawPaper(dialog);motion.dialogEnter(dialog);}
function notify(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3500);}
function openAdd(record=null){window.SketchEntry.open({book:ui.book,record,onSave:saved=>{syncData();ui.month=saved.date.slice(0,7);selectBook(saved.shared?'family':'personal');ui.filter='all';ui.search='';ui.limit=50;navigate('ledger');notify((record?'已修改':'已记下')+(masked?'这笔账':' ¥ '+currency(saved.amount))+'，账本和统计已更新');requestAnimationFrame(()=>document.querySelector('.page-heading [data-action=add]')?.focus({preventScroll:true}));}});}
function finishEntry(){if(ui.page!=='chat'||mode!=='bank'||stage!=='entering')return;stage='counter';bankReply=null;bankMood='happy';speech='欢迎光临，今天想查什么？';const page=document.querySelector('.chat-page');page.querySelector('.skip-bank')?.remove();page.insertAdjacentHTML('beforeend',bankDialogue());drawPaper(page);fitInput($('chat-input'));observeDock();motion.afterRender(motionContext(),mode,stage);}
function ledgerContext(){
 const records=scopeRecords(),s=summary();
 return {book:ui.book,month:ui.month,summary:{expense:Math.round(s.expense*100),income:Math.round(s.income*100),refund:Math.round(s.refund*100),pending:storageState.conflicts.length,confirmedCount:records.length,budget:null,categoryTotals:[]},
 records:records.slice(0,20).map(r=>({date:r.date,description:r.description,amount:Math.round(r.amount*100),type:r.type,category:r.category,shared:!!r.shared,status:'confirmed'}))};
}
function storedMessage(role,text,channel,session,extra={}){return {id:'msg-'+crypto.randomUUID(),channel,session,at:Date.now(),role,text,...extra};}
function readableResponse(r){return [r.text,...(r.rows||[]).map(row=>row.label+'：'+row.value),r.foot].filter(Boolean).join('\n')||r.title||'已收到。';}
function syncChats(){chat.splice(0,chat.length,...store.onlineMessages(ui.book));}
async function send(){
 const text=String(mode==='bank'?bankDraft:draft).trim();if(!text||pendingChat)return;
 const channel=mode,session=channel==='bank'?bankSession:'online-'+ui.book,p=store.preferences(),requestContext={book:ui.book,month:ui.month,channel,session,chatEpoch:store.chatEpoch()};
 pendingChat=true;chatError='';
 try{
  const userMessage=storedMessage('user',text,channel,session);requestContext.requestId=userMessage.id;
  await store.appendMessages([userMessage],requestContext.chatEpoch);
  if(channel==='online')draft='';else bankDraft='';
  syncChats();syncData();render();
  let response;
  if(p.aiEnabled){
   response=await window.SketchLedgerAI.run(text,requestContext);
  }else response=window.SketchAccounts.answer(text,{records:usableRecords(),month:ui.month,book:ui.book,masked});
  if(store.chatEpoch()!==requestContext.chatEpoch)return;
  if(!response.saved){const answerMessage=storedMessage('assistant',readableResponse(response),channel,session,{title:response.title||'',source:response.source||'本地查账'});await store.appendMessages([answerMessage],requestContext.chatEpoch);response.id=answerMessage.id;}
  if(channel==='bank'&&bankSession===session&&mode==='bank'&&stage==='counter'){bankReply=response;bankResponse=response.rows?response:null;speech=response.title;bankMood=response.mood;}
  syncChats();syncData();
 }catch(error){chatError=error.message+' 你可以重新发送；已保存的记录会保留。';notify(error.message);}
 finally{pendingChat=false;render();$('chat-input')?.focus({preventScroll:true});}
}
local.init({esc,icon,openDialog,notify,clearChatView(){onlineDrafts.clear();draft='';bankDraft='';bankResponse=null;bankReply=null;bankSession=crypto.randomUUID();chatError='';speech='欢迎光临，今天想查什么？';},refresh(){syncData();syncChats();const p=store.preferences();masked=p.masked;document.body.classList.toggle('reduce-motion',p.reduced);render();}});
function refreshSyncedData(){syncData();syncChats();if(!document.querySelector('dialog[open]')&&!(ui.page==='chat'&&stage==='entering'))render();}
window.SketchConflictUI.init({esc,openDialog,notify,masked:()=>masked,refresh:refreshSyncedData});
window.SketchSync.init({esc,openDialog,notify,refresh:refreshSyncedData,inbox:()=>window.SketchConflictUI.inbox()});
window.SketchLedgerAI.init({context:()=>({book:ui.book,month:ui.month,channel:mode,session:mode==='bank'?bankSession:'online-'+ui.book}),openDialog,notify,refresh:refreshSyncedData});
$('brand-pig').innerHTML=window.SketchArt.icon('plus',58);$('note-pig').innerHTML=window.SketchArt.mascot('portrait',140);dialog.querySelector('.icon-button').innerHTML=icon('close',22);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 if(a==='earlier-chat'){const oldHeight=$('chat-thread')?.scrollHeight||0;chatLimit+=100;render();if($('chat-thread'))$('chat-thread').scrollTop=$('chat-thread').scrollHeight-oldHeight;return;}
 if(a==='query'){if(mode==='bank')bankDraft=b.dataset.query;else draft=b.dataset.query;send();return;}
 if(a==='close-receipt'){bankResponse=null;render();return;}
 if(a==='navigate'){navigate(b.dataset.page);return;}
 if(a==='stats-period'){statsPeriod=b.dataset.period;render();return;}
 if(a==='skip-content'){e.preventDefault();$('view').focus();return;}
 if(a==='more-records'){ui.limit+=50;render();return;}
 if(a==='reset-filters'){ui.filter='all';ui.search='';ui.limit=50;render();return;}
 if(a==='export-records'){exportRecords();return;}
 if(a==='trash'){syncData();showTrash();return;}
 if(a==='empty-trash'){syncData();if(!storageState.trash.length){render();return;}trashPurgeTickets=storageState.trash.map(r=>store.capture(r));openDialog('永久删除回收站记录？','<p class="dialog-copy">将永久删除以下 '+trashPurgeTickets.length+' 笔账目及其账单版本记录，无法在回收站恢复。已导出的备份不受影响。</p><ul>'+trashPurgeTickets.map(t=>'<li>'+esc(t.record.description)+' · ¥ '+currency(t.record.amount)+'</li>').join('')+'</ul><div class="detail-actions"><button class="button" data-action="close-dialog">取消</button><button class="button" data-action="confirm-empty-trash">永久删除</button></div>');return;}
 if(a==='confirm-empty-trash'){b.disabled=true;try{const result=await store.purgeTrash(trashPurgeTickets);trashPurgeTickets=[];statusTickets.clear();syncData();dialog.close();render();notify('已永久删除 '+result.deleted+' 笔账目');}catch(error){b.disabled=false;notify(error.message);}return;}
 if(a==='restore-trial'){b.disabled=true;try{const result=await store.restore(b.dataset.id,statusTickets.get('restore:'+b.dataset.id));syncData();render();if(result.queued){window.SketchConflictUI.inbox();notify('账单已经变化，恢复请求已放入消息，尚未执行。');}else{if(location.hash!=='#settings/data/trash')showTrash();notify('已恢复这笔账目，统计已更新');}}catch(error){b.disabled=false;notify(error.message);}return;}
 if(a==='edit-trial'){const record=data.find(r=>r.id===b.dataset.id&&r.origin==='local-preview');if(record){dialog.close();openAdd(record);}return;}
 if(a==='delete-trial'){b.disabled=true;try{const result=await store.remove(b.dataset.id,statusTickets.get('delete:'+b.dataset.id));syncData();dialog.close();render();notify(result.queued?'账单已经变化，删除请求已放入消息，尚未执行。':'已移入回收站，可在设置里恢复');}catch(error){b.disabled=false;notify(error.message);}return;}
 if(a==='filter'){ui.filter=b.dataset.filter;ui.limit=50;render();return;}
 if(a==='add'){openAdd();return;}
 if(a==='close-dialog'){motion.dialogExit(dialog);return;}
 if(a==='privacy'){masked=!masked;savePreferences();render();return;}
 if(a==='detail'&&pendingIds().has(b.dataset.id)){window.SketchConflictUI.open(b.dataset.id);return;}
 if(a==='detail'){const r=data.find(r=>r.id===b.dataset.id);if(!r)return;if(r.origin==='local-preview')statusTickets.set('delete:'+r.id,store.capture(r));if(masked){notify('先显示金额，再查看这笔账。');return;}openDialog(r.description,'<div class="detail-amount">'+(r.type==='expense'?'−':r.type==='transfer'?'':'+')+'¥ '+currency(r.amount)+'</div><dl>'+[...(r.type==='refund'?[['原支出',data.find(v=>v.id===r.refundOf)?.description||'待关联']]:[]),['日期',r.date.replace('-','年').replace('-','月')+'日'],['分类',r.category],['账户',r.type==='transfer'?r.account+' → '+r.toAccount:r.account],['共享范围',r.shared?'家庭账本':'我的账本']].map(([k,v])=>'<div class="detail-line"><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="dialog-copy" style="margin-top:20px">'+'移入回收站后不计入统计，可在设置中恢复。'+'</p>'+(r.origin==='local-preview'?'<div class="detail-actions"><button class="button primary" data-action="edit-trial" data-id="'+esc(r.id)+'">修改</button><button class="button" data-action="delete-trial" data-id="'+esc(r.id)+'">移到回收站</button></div>':''));return;}
 if(a==='about'){openDialog('把日子，画进小账本','<p class="dialog-copy">这次尝试纸张纹理、彩铅线条和手账便签。页面保留原有切换动画，银行使用你选定的小猪插画。</p><p class="dialog-copy" style="margin-top:12px">账目与聊天保存在当前浏览器，可在设置里导出和导入。关闭 AI 时使用本地查账规则；启用后由本机服务连接火山方舟。清除网站数据仍会删除本地资料，请保留独立备份。</p>');return;}
 if(a==='month-next'||a==='month-prev'){const d=new Date(ui.month+'-15T12:00:00');d.setMonth(d.getMonth()+(a==='month-next'?1:-1));const next=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');if(next<'1900-01'||next>'2100-12')return;ui.month=next;ui.limit=50;render();return;}
 if(a==='visit-bank'){e.preventDefault();mode='bank';stage='exterior';bankResponse=null;bankReply=null;bankMood='attentive';speech='欢迎光临珍猪银行！\n今天想聊哪笔小账呀？';navigate('chat');return;}
 if(a==='mode'){if(mode===b.dataset.mode)return;mode=b.dataset.mode;stage='exterior';bankDraft='';bankResponse=null;bankReply=null;bankMood='attentive';speech='欢迎光临珍猪银行！\n今天想聊哪笔小账呀？';render();return;}
 if(a==='bank-enter'){bankSession=crypto.randomUUID();bankResponse=null;bankReply=null;speech='欢迎光临，今天想查什么？';stage=motion.enabled()?'entering':'counter';bankMood='happy';render();return;}
 if(a==='bank-skip'){window.SketchBank.skip();}
});
document.addEventListener('input',e=>{if(e.target.id==='ledger-search'){ui.search=e.target.value;ui.limit=50;if(!e.isComposing)render();}if(e.target.id==='chat-input'){fitInput(e.target);if(mode==='bank')bankDraft=e.target.value;else draft=e.target.value;document.querySelector('#chat-form [type=submit]').disabled=pendingChat||!e.target.value.trim();}});
document.addEventListener('compositionend',e=>{if(e.target.id==='ledger-search'){ui.search=e.target.value;ui.limit=50;render();}});
document.addEventListener('change',e=>{if(e.target.id==='book-select'){selectBook(e.target.value);ui.limit=50;render();}if(e.target.id==='reduce-motion'){document.body.classList.toggle('reduce-motion',e.target.checked);savePreferences();render();}if(e.target.id==='mask-amounts'){masked=e.target.checked;savePreferences();render();}});
document.addEventListener('submit',e=>{if(e.target.id==='chat-form'){e.preventDefault();send();}});
document.addEventListener('keydown',e=>{if(e.target.id==='chat-input'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send();}});
dialog.addEventListener('cancel',e=>{e.preventDefault();motion.dialogExit(dialog);});dialog.addEventListener('close',()=>{if(!dialog.open){syncData();render();}if(!document.querySelector('#entry-dialog[open]'))(dialogFocus?.isConnected?dialogFocus:$('view')).focus({preventScroll:true});});
window.addEventListener('hashchange',()=>{const p=routePage();if(pages[p]){if(dialog.open)dialog.close();window.SketchEntry.close?.();focusMain=true;if(ui.page==='chat'&&p!=='chat'){stage='exterior';bankDraft='';}ui.page=p;render();window.scrollTo({top:0,behavior:'instant'});}});
let dockObserver=null;
function observeDock(){dockObserver?.disconnect();const dock=document.querySelector('.bank-live-dialogue .chat-dock');if(!dock)return;const update=()=>document.querySelector('.bank-live-dialogue')?.style.setProperty('--dock-height',dock.offsetHeight+'px');update();if(window.ResizeObserver){dockObserver=new ResizeObserver(update);dockObserver.observe(dock);}}
window.addEventListener('storage',e=>{if(e.key===store.KEY){syncData();syncChats();const p=store.preferences();masked=p.masked;document.body.classList.toggle('reduce-motion',p.reduced);if(!document.querySelector('dialog[open]')&&!(ui.page==='chat'&&stage==='entering'))render();notify('另一窗口的记录已更新');}if(e.key===store.PREFS){const p=store.preferences();masked=p.masked;document.body.classList.toggle('reduce-motion',p.reduced);if(dialog.open)dialog.close();render();}});
window.addEventListener('pageshow',e=>{syncData();syncChats();if(e.persisted){const p=store.preferences();masked=p.masked;document.body.classList.toggle('reduce-motion',p.reduced);if(dialog.open)dialog.close();render();}});
let resizing=0;window.addEventListener('resize',()=>{cancelAnimationFrame(resizing);resizing=requestAnimationFrame(()=>{if(stage==='counter'&&document.querySelector('.entrance-scene.has-arrived')){document.querySelector('.bank-scene').remove();render();return;}drawPaper();if(ui.page==='chat'&&mode==='bank'&&stage==='exterior')window.SketchBank.layout($('view'));});});
render();
if(document.fonts)document.fonts.ready.then(()=>drawPaper());
}());
