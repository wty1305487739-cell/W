(function () {
  'use strict';
  // First clean user release. Keep this key on later upgrades: never reset user data.
  // Old preview data stays under v2 for recovery, and is not auto-imported.
  const KEY = 'zhenzhu.clarity-preview.local.data.v3';
  const LEGACY_KEY = 'zhenzhu.clarity-preview.sketch.entries.v1';
  const PREFS = 'zhenzhu.clarity-preview.preferences.v2';
  const E = window.LedgerSyncEngine;
  const freshId = () => 'rev-'+crypto.randomUUID();
  const deviceDefault = {id:'device-'+crypto.randomUUID(),name:'本机'};
  const accounts = ['日常银行卡', '微信零钱', '储蓄账户', '现金', '信用卡'];
  const categories = {
    expense: [['餐饮','food'], ['购物','shopping'], ['交通','transport'], ['居家','homeBill'], ['日用','leaf'], ['其他','ledger']],
    income: [['工资','salary'], ['奖金','salary'], ['其他收入','wallet']],
    transfer: [['账户转账','bank']]
  };
  categories.refund=categories.expense;
  const categoryType=type=>type==='refund'?'expense':type;
  function parseAmount(value) {
    const text = String(value).trim();
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(text)) return null;
    const [whole, fraction = ''] = text.split('.');
    const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    return cents > 0 && Number.isSafeInteger(cents) ? cents : null;
  }
  // Never insert raw storage attributes into HTML. Rebuild the permitted shape.
  function normalize(record) {
    if (!record || typeof record !== 'object' || !/^local-[a-zA-Z0-9-]{1,80}$/.test(record.id)) return null;
    const custom=record.customCategory?window.CustomCategories.normalize(record.customCategory):null;
    if(record.customCategory&&(!custom||custom.type!==categoryType(record.type)||custom.name!==record.category))return null;
    const category = custom?[custom.name,custom.id]:categories[record.type]?.find(([name]) => name === record.category);
    if (!category || typeof record.amount !== 'number' || parseAmount(record.amount) === null) return null;
    if (!Number.isFinite(window.LedgerStats.parseDate(record.date)) || record.date < '1900-01-01' || record.date > window.LedgerStats.today()) return null;
    if (!accounts.includes(record.account) || typeof record.shared !== 'boolean') return null;
    if (typeof record.description !== 'string' || !record.description.trim() || record.description.length > 80) return null;
    if (record.type === 'transfer' && (!accounts.includes(record.toAccount) || record.toAccount === record.account)) return null;
    if(record.type==='refund'&&record.refundOf!==undefined&&record.refundOf!==''&&!/^local-[a-zA-Z0-9-]{1,80}$/.test(record.refundOf))return null;
    if (record.deletedAt !== undefined && (!Number.isFinite(record.deletedAt) || record.deletedAt <= 0)) return null;
    return {
      id: record.id, date: record.date, day: record.date.slice(-2), type: record.type,
      amount: parseAmount(record.amount) / 100, category: category[0], icon: category[1],
      ...(custom?{customCategory:custom}:{}),
      account: record.account, shared: record.shared, description: record.description,
      origin: 'local-preview',
      ...(record.type==='refund'?{refundOf:record.refundOf||''}:{}),
      ...(record.type === 'transfer' ? {fromAccount: record.account, toAccount: record.toAccount} : {}),
      ...(record.deletedAt ? {deletedAt: record.deletedAt} : {})
    };
  }
  const MAX_RECORDS = 1000, MAX_MESSAGES = 4000, MAX_FILE_BYTES = 8 * 1024 * 1024;
  const fail = text => { throw new Error(text); };
  const clone = value => JSON.parse(JSON.stringify(value));
  function customCatalog(items=[],records=[]) {
    if(!Array.isArray(items)||items.length>64)fail('自定义分类最多保存 64 个。');
    const byId=new Map();
    for(const value of [...items,...records.map(r=>r.customCategory).filter(Boolean)]){
      const c=window.CustomCategories.normalize(value);if(!c)fail('自定义分类的名称或图片无效。');
      const old=byId.get(c.id);if(old&&JSON.stringify(old)!==JSON.stringify(c))fail('同一个自定义分类的图片或名称不同，未覆盖原数据。');
      byId.set(c.id,c);
    }
    if(byId.size>64)fail('自定义分类最多保存 64 个。');
    return [...byId.values()];
  }
  const changed = text => { const error=new Error(text);error.code='ledger_changed';throw error; };
  function matchRecords(records,f={}) {return records.filter(r=>(!f.start||r.date>=f.start)&&(!f.end||r.date<=f.end)&&(!f.keyword||r.description.toLocaleLowerCase().includes(f.keyword.toLocaleLowerCase()))&&(!f.type||r.type===f.type)&&(!f.category||r.category===f.category)&&(!f.account||r.account===f.account||r.toAccount===f.account)&&(!f.amount||Math.round(r.amount*100)===parseAmount(f.amount)));}
  function sameBill(a,b){return ['date','type','account','toAccount','amount','shared','refundOf'].every(k=>a[k]===b[k])&&a.description.trim().toLocaleLowerCase()===b.description.trim().toLocaleLowerCase();}
  function categoryOptions(type){return [...(categories[type]||[]).map(([name])=>({id:name,name,type})),...read().customCategories.filter(c=>c.type===categoryType(type))];}
  function validCategory(r){return !!(r.customCategory?window.CustomCategories.normalize(r.customCategory)&&r.customCategory.type===categoryType(r.type)&&r.customCategory.name===r.category:categories[r.type]?.some(c=>c[0]===r.category));}
  function cleanReview(r){
    const before=normalize(r?.before);
    if(!r||!/^review-[a-zA-Z0-9-]{1,100}$/.test(r.id)||!before||!['delete','restore'].includes(r.kind)||!['pending','done','dismissed'].includes(r.state)||!Number.isSafeInteger(r.at)||r.at<=0||!Array.isArray(r.heads)||r.heads.length>20000||r.heads.some(h=>!/^rev-[a-zA-Z0-9-]{1,100}$/.test(h)))fail('待核对操作格式无效。');
    return {id:r.id,kind:r.kind,state:r.state,at:r.at,before,heads:r.heads.slice().sort()};
  }
  function cleanRequest(r){
    if(!r||!/^req-[a-zA-Z0-9-]{1,100}$/.test(r.id)||!['personal','family'].includes(r.book)||!['online','bank'].includes(r.channel)||!['ambiguous','changed','conflict','duplicate'].includes(r.reason)||!['pending','done','dismissed'].includes(r.state)||!Number.isSafeInteger(r.at)||r.at<=0||typeof r.text!=='string'||r.text.length>1000||!['create','update','delete'].includes(r.plan?.operation)||!Array.isArray(r.targets)||r.targets.length>1000)fail('待处理记账请求格式无效。');
    const plan={operation:r.plan.operation};
    for(const [key,fields] of [['filter',['start','end','keyword','type','category','account','amount']],['changes',['date','description','type','category','account','toAccount','amount']]]){
      const raw=r.plan[key]||{};if(typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!fields.includes(k)))fail('待处理请求含未知字段。');plan[key]={};
      for(const k of fields){const v=raw[k]??'';if(typeof v!=='string'||v.length>100)fail('待处理请求字段无效。');plan[key][k]=v;}
    }
    const targets=r.targets.map(t=>{const record=normalize(t.record);if(!record||!Array.isArray(t.heads)||t.heads.some(h=>typeof h!=='string'||!/^rev-[a-zA-Z0-9-]{1,100}$/.test(h)))fail('待处理请求的原账单无效。');return {record,heads:t.heads};});
    if(new Set(targets.map(t=>t.record.id)).size!==targets.length||r.book==='family'&&targets.some(t=>!t.record.shared))fail('待处理请求账单重复或不在授权范围。');
    return {id:r.id,book:r.book,channel:r.channel,reason:r.reason,state:r.state,at:r.at,text:r.text,plan,targets};
  }
  function cleanPrefs(value = {}) {
    return {masked: value?.masked === true, reduced: value?.reduced === true,
      aiEnabled: value?.aiEnabled === true, shareLedger: value?.shareLedger === true, chatOperations: value?.chatOperations === true};
  }
  function cleanMessage(m) {
    if (!m || !/^msg-[a-zA-Z0-9-]{1,90}$/.test(m.id) || !['user','assistant'].includes(m.role)
        || !['online','bank'].includes(m.channel) || typeof m.text !== 'string' || !m.text.trim() || m.text.length > 5000
        || !Number.isSafeInteger(m.at) || m.at <= 0 || !/^[a-zA-Z0-9-]{1,100}$/.test(m.session)) fail('聊天记录格式不正确，未导入任何数据。');
    const out = {id:m.id,channel:m.channel,session:m.session,at:m.at,role:m.role,text:m.text};
    for (const k of ['title','source']) if (m[k] !== undefined) {
      if (typeof m[k] !== 'string' || m[k].length > 400) fail('聊天说明格式不正确。');
      out[k] = m[k];
    }
    // Persist the readable answer, not executable actions or untrusted markup.
    return out;
  }
  // Canonical data stays expanded in memory; disk/files/wire store each image once.
  // Legacy snapshots are untouched: this is not a migration of the retired app.
  function packImages(value) {
    const resources=Object.create(null), refs=new Map();
    function visit(v,key='') {
      if(key==='legacySnapshot')return v;
      if(Array.isArray(v))return v.map(x=>visit(x));
      if(!v||typeof v!=='object')return v;
      const out={};
      for(const [k,x] of Object.entries(v))out[k]=visit(x,k);
      if(/^custom-/.test(v.id||'')&&typeof v.image==='string'&&v.image){
        let ref=refs.get(v.image);if(!ref){ref='image-'+refs.size;refs.set(v.image,ref);resources[ref]=v.image;}
        delete out.image;out.imageRef=ref;
      }
      return out;
    }
    return {...visit(value),resources};
  }
  function unpackImages(value) {
    const resources=value?.resources;
    if(resources===undefined)return value;
    if(!resources||typeof resources!=='object'||Array.isArray(resources)||Object.keys(resources).length>20000)fail('分类图片资源表无效。');
    for(const [key,image] of Object.entries(resources))if(!/^image-[0-9]+$/.test(key)||!window.CustomCategories.normalize({id:'custom-check',type:'expense',name:'检查',image})||!image)fail('分类图片资源损坏。');
    function visit(v,key=''){
      if(key==='legacySnapshot')return v;
      if(Array.isArray(v))return v.map(x=>visit(x));
      if(!v||typeof v!=='object')return v;
      const out={};for(const [k,x] of Object.entries(v))if(k!=='resources')out[k]=visit(x,k);
      if(Object.prototype.hasOwnProperty.call(v,'imageRef')){
        if(!/^custom-/.test(v.id||'')||v.image!==undefined||typeof v.imageRef!=='string'||!Object.prototype.hasOwnProperty.call(resources,v.imageRef))fail('分类图片引用缺失，未写入任何资料。');
        delete out.imageRef;out.image=resources[v.imageRef];
      }
      return out;
    }
    return visit(value);
  }
  function cleanBundle(b) {
    b=unpackImages(b);
    if (!b || ![2,3,4,5,6].includes(b.version) || !Array.isArray(b.records) || !Array.isArray(b.messages)
        || b.records.length > MAX_RECORDS || b.messages.length > MAX_MESSAGES
        || !b.preferences || typeof b.preferences !== 'object' || Array.isArray(b.preferences)) fail('资料版本、数量或结构不正确。');
    if(b.chatEpoch!==undefined&&(!Number.isSafeInteger(b.chatEpoch)||b.chatEpoch<0))fail('聊天版本无效。');
    const ids = new Set();
    const records = b.records.map(r => {
      const clean = normalize(r);
      if (!clean || ids.has(clean.id)) fail('账目无效或编号重复，已保留原数据。');
      ids.add(clean.id); return clean;
    });
    ids.clear();
    const messages = b.messages.map(m => {
      const clean = cleanMessage(m);
      if (ids.has(clean.id)) fail('聊天编号重复，已保留原数据。');
      ids.add(clean.id); return clean;
    });
    const device=b.sync?.device||deviceDefault;
    if(!/^device-[a-zA-Z0-9-]{1,80}$/.test(device.id)||typeof device.name!=='string'||!device.name.trim()||device.name.length>40)fail('设备信息无效。');
    const revisions=E.merge([],b.sync?.revisions||[],normalize);
    const recordIds=new Set(records.map(r=>r.id));
    if(revisions.some(v=>!recordIds.has(v.record.id)))fail('版本缺少对应账目，已停止写入。');
    for(const record of records){
      const h=E.heads(revisions,record.id);if(!h.length)continue;
      if(h.every(v=>E.same(v.record,h[0].record))&&!E.same(record,h[0].record))fail('账目与版本内容不一致，未写入。');
      if(h.some(v=>!E.same(v.record,h[0].record))&&!revisions.some(v=>v.record.id===record.id&&E.same(v.record,record)))fail('冲突账目缺少原版本，未写入。');
    }
    const operations=b.operations||[];
    if(!Array.isArray(operations)||operations.length>5000)fail('聊天操作记录格式无效。');
    const opIds=new Set();
    const checkedOperations=operations.map(o=>{
      if(!o||!/^op-[a-zA-Z0-9-]{1,100}$/.test(o.id)||opIds.has(o.id)||typeof o.signature!=='string'||o.signature.length>256000||!Number.isSafeInteger(o.at)||o.at<=0||!normalize(o.after)||!['create','update','delete','restore'].includes(o.kind)||(o.before!==null&&!normalize(o.before))||(o.revisionId!==undefined&&!/^rev-[a-zA-Z0-9-]{1,100}$/.test(o.revisionId))||(o.book!==undefined&&!['personal','family'].includes(o.book))||(o.before&&o.before.id!==o.after.id))fail('聊天操作回执无效。');
      opIds.add(o.id);return {id:o.id,signature:o.signature,at:o.at,kind:o.kind,before:o.before?normalize(o.before):null,after:normalize(o.after),...(o.revisionId?{revisionId:o.revisionId}:{}),...(o.book?{book:o.book}:{})};
    });
    if(b.requests!==undefined&&(!Array.isArray(b.requests)||b.requests.length>1000))fail('账单待处理消息超出容量。');
    const requests=(b.requests||[]).map(cleanRequest);if(new Set(requests.map(r=>r.id)).size!==requests.length)fail('待处理消息编号重复。');
    if(b.reviewRequests!==undefined&&(!Array.isArray(b.reviewRequests)||b.reviewRequests.length>1000))fail('待核对操作超出容量。');
    const reviewRequests=(b.reviewRequests||[]).map(cleanReview);if(new Set(reviewRequests.map(r=>r.id)).size!==reviewRequests.length)fail('待核对操作编号重复。');
    return {version:6,chatEpoch:b.chatEpoch||0,records,messages,requests,reviewRequests,customCategories:customCatalog(b.customCategories||[],records),operations:checkedOperations,preferences:cleanPrefs(b.preferences),sync:{device:{id:device.id,name:device.name},revisions},...(Object.prototype.hasOwnProperty.call(b,'legacySnapshot')?{legacySnapshot:b.legacySnapshot}:{})};
  }
  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw !== null) {
        return cleanBundle(JSON.parse(raw));
      }
      const preferences = JSON.parse(localStorage.getItem(PREFS) || '{}');
      return cleanBundle({version:5,records:[],messages:[],preferences});
    } catch (_) { fail('本地资料无法完整读取，已停止写入以保护原数据。请导出原始资料后排查。'); }
  }
  function refundProblems(records,conflicts=[]) {
    const pending=new Set(conflicts.map(c=>c.id)),rows=records.filter(r=>!r.deletedAt), byId=new Map(rows.map(r=>[r.id,r])), sums=new Map();
    for(const r of rows)if(r.type==='refund')sums.set(r.refundOf,(sums.get(r.refundOf)||0)+parseAmount(r.amount));
    return rows.filter(r=>r.type==='refund').flatMap(r=>{
      const original=byId.get(r.refundOf);let reason='';
      if(!original||original.type!=='expense')reason='原支出缺失，请关联原账单';
      else if(pending.has(original.id)||pending.has(r.id))reason='原支出或退款存在不同版本';
      else if(original.shared!==r.shared)reason='退款与原支出的共享范围不同';
      else if(r.date<original.date)reason='退款日期早于原支出';
      else if(sums.get(r.refundOf)>parseAmount(original.amount))reason='累计退款超过原支出，可能重复退款';
      return reason?[{id:r.id,originalId:r.refundOf,reason,record:r,original:original||null}]:[];
    });
  }
  function validateRefundChange(b,after) {
    if(after.deletedAt){
      if(b.records.some(r=>!r.deletedAt&&r.type==='refund'&&r.refundOf===after.id))fail('这笔支出已有退款，请先处理关联退款，再删除原支出。');
      return;
    }
    const next=[...b.records.filter(r=>r.id!==after.id),after];
    const issue=refundProblems(next,E.conflicts(b.sync.revisions)).find(i=>i.id===after.id||i.originalId===after.id);
    if(issue)fail(issue.reason+'，本次未保存。');
  }
  function snapshot() {
    try { const b = read(),conflicts=E.conflicts(b.sync.revisions),pending=new Set(conflicts.map(c=>c.id));window.CustomCategories.remember(b.customCategories); return {entries:b.records.filter(r=>!r.deletedAt||pending.has(r.id)),trash:b.records.filter(r=>r.deletedAt&&!pending.has(r.id)),messages:b.messages,customCategories:b.customCategories,conflicts,refundIssues:refundProblems(b.records,conflicts),requests:b.requests.filter(r=>r.state==='pending'),reviewRequests:b.reviewRequests.filter(r=>r.state==='pending'),revisions:b.sync.revisions,error:''}; }
    catch (error) { return {entries:[],trash:[],messages:[],customCategories:[],conflicts:[],refundIssues:[],requests:[],reviewRequests:[],revisions:[],error:error.message}; }
  }
  function write(b) {
    const clean = cleanBundle(b);
    try { localStorage.setItem(KEY,JSON.stringify(packImages(clean))); }
    catch (_) { fail('本机未能保存，原记录未改动。请检查空间与存储权限，导出备份后再试。'); }
    window.dispatchEvent?.(new Event('zhenzhu-data-written'));
  }
  async function mutate(change) {
    const run = () => { const b = read(); const result = change(b); write(b); return result; };
    return navigator.locks?.request ? navigator.locks.request(KEY,run) : run();
  }
  function addCustomCategory(value){
    const c=window.CustomCategories.normalize(value);if(!c)return Promise.reject(new Error('请填写分类名称；如选择照片，请使用有效图片。'));
    return mutate(b=>{
      if(b.customCategories.length>=64)fail('自定义分类已达 64 个。');
      if(categories[c.type].some(item=>item[0]===c.name)||b.customCategories.some(item=>item.type===c.type&&item.name.toLocaleLowerCase()===c.name.toLocaleLowerCase()))fail('已经有这个分类名称了，换一个名字吧。');
      b.customCategories.push(c);
    });
  }
  function save(record, expected = null) {
    const clean = normalize(record);
    if (!clean) return Promise.reject(new Error('记录信息不完整，请核对后重试。'));
    return mutate(b => {
      validateRefundChange(b,clean);
      E.ensure(b.sync.revisions,b.records,freshId);
      const rows=b.records, index=rows.findIndex(r=>r.id===clean.id);
      if (expected) {
        if (index<0 || JSON.stringify(rows[index])!==JSON.stringify(normalize(expected))) fail('这笔账已在另一窗口修改或删除，请关闭后重新查看。');
        if(rows[index].shared&&!clean.shared&&window.SketchSync?.locksFamily?.())fail('这笔账正在共享。请先在设备连接中解除配对，再调整所属账本；对方已有副本不会远程删除。');
        E.commit(b.sync.revisions,clean,b.sync.device,freshId);
        rows[index]=clean;
      } else {
        if (index>=0) fail('这笔账已经保存。');
        if (rows.length>=MAX_RECORDS) fail('当前网页版已达 1,000 笔上限，请先导出备份。');
        E.commit(b.sync.revisions,clean,b.sync.device,freshId);
        rows.unshift(clean);
      }
    });
  }
  function capture(record){const clean=normalize(record);if(!clean)fail('请重新打开账单。');return {record:clean,heads:E.heads(read().sync.revisions,clean.id).map(v=>v.id).sort()};}
  function matchesTicket(b,r,ticket){return r&&ticket&&E.same(r,normalize(ticket.record))&&Array.isArray(ticket.heads)&&E.same(E.heads(b.sync.revisions,r.id).map(v=>v.id).sort(),ticket.heads.slice().sort());}
  function applyStatus(b,r,kind){
    if(kind==='restore'&&!r.deletedAt||kind==='delete'&&r.deletedAt)fail('账单状态已经变化，请重新查看。');
    const after={...r};if(kind==='delete')after.deletedAt=Date.now();else delete after.deletedAt;
    validateRefundChange(b,after);
    E.ensure(b.sync.revisions,b.records,freshId);E.commit(b.sync.revisions,after,b.sync.device,freshId);b.records=b.records.map(v=>v.id===r.id?after:v);return {applied:true};
  }
  function changeStatus(id,ticket,kind){return mutate(b=>{
    if(b.preferences.masked)fail('请先显示金额，再处理账目。');
    if(!ticket||normalize(ticket.record)?.id!==id||!Array.isArray(ticket.heads))fail('请重新打开这笔账后操作。');
    const r=b.records.find(v=>v.id===id);
    if(!matchesTicket(b,r,ticket)||E.conflicts(b.sync.revisions).some(c=>c.id===id)){
      const old=b.reviewRequests.find(v=>v.state==='pending'&&v.kind===kind&&E.same(v.before,normalize(ticket.record))&&E.same(v.heads,ticket.heads.slice().sort()));
      if(old)return {queued:true,id:old.id};
      if(b.reviewRequests.length>=1000)fail('待核对操作已满，请先备份并处理消息。');
      const request=cleanReview({id:'review-'+crypto.randomUUID(),kind,state:'pending',at:Date.now(),before:ticket.record,heads:ticket.heads});b.reviewRequests.push(request);return {queued:true,id:request.id};
    }
    return applyStatus(b,r,kind);
  });}
  const remove=(id,ticket)=>changeStatus(id,ticket,'delete'),restore=(id,ticket)=>changeStatus(id,ticket,'restore');
  function purgeTrash(tickets) { return mutate(b => {
    if (b.preferences.masked) fail('请先显示金额，再永久删除账目。');
    const paired=localStorage.getItem('zhenzhu.clarity-preview.paired-device.v2');
    if (paired && paired!=='null') fail('请先解除设备配对，再永久删除本机回收站记录。');
    if (b.legacySnapshot) fail('资料含旧版快照，暂不执行永久删除。');
    if (!Array.isArray(tickets)||!tickets.length) fail('回收站已变化，请重新打开。');
    const conflicts=new Set(E.conflicts(b.sync.revisions).map(c=>c.id));
    const trash=b.records.filter(r=>r.deletedAt&&!conflicts.has(r.id));
    const ids=new Set(tickets.map(t=>t?.record?.id));
    if(ids.size!==tickets.length||trash.length!==tickets.length||trash.some(r=>!ids.has(r.id))) changed('回收站已变化，请重新确认要删除的账目。');
    for(const ticket of tickets){const r=trash.find(r=>r.id===ticket.record.id);if(!matchesTicket(b,r,ticket))changed('账目已在另一窗口修改，尚未永久删除。');}
    if(b.records.some(r=>r.type==='refund'&&ids.has(r.refundOf)&&!ids.has(r.id)))fail('仍有退款关联回收站里的原支出，请先核对关联退款，再永久删除。');
    b.records=b.records.filter(r=>!ids.has(r.id));
    b.sync.revisions=b.sync.revisions.filter(v=>!ids.has(v.record.id));
    b.operations=b.operations.filter(o=>!ids.has(o.after.id)&&!ids.has(o.before?.id));
    b.requests=b.requests.filter(r=>!r.targets.some(t=>ids.has(t.record.id)));
    b.reviewRequests=b.reviewRequests.filter(r=>!ids.has(r.before.id));
    return {deleted:ids.size};
  }); }
  function resolveReview(id,ticket){return mutate(b=>{
    if(b.preferences.masked)fail('请先显示金额，再核对账目。');const request=b.reviewRequests.find(r=>r.id===id&&r.state==='pending');if(!request)fail('这条消息已经处理。');
    if(!ticket){request.state='dismissed';return {dismissed:true};}
    const r=b.records.find(v=>v.id===request.before.id);if(!matchesTicket(b,r,ticket)||E.conflicts(b.sync.revisions).some(c=>c.id===r?.id))changed('账单又发生变化，请重新打开消息比较。');
    const result=applyStatus(b,r,request.kind);request.state='done';return result;
  });}
  function preferences() { try { return read().preferences; } catch (_) { return cleanPrefs(); } }
  function savePreferences(p) {
    try { const b=read(); b.preferences=cleanPrefs({...b.preferences,...p}); write(b); return true; }
    catch (_) { return false; }
  }
  function messages(channel,session) { return read().messages.filter(m=>m.channel===channel&&(!session||m.session===session)); }
  function onlineMessages(book,state=snapshot()){if(!['personal','family'].includes(book))fail('请选择账本。');return state.messages.filter(m=>m.channel==='online'&&m.session==='online-'+book);}
  function chatEpoch(){return read().chatEpoch;}
  function clearChatHistory(expected){return mutate(b=>{
    if(!Array.isArray(expected)||!E.same(b.messages,expected))fail('聊天记录已变化，请重新查看后清空。');
    const count=b.messages.length;b.messages=[];b.chatEpoch++;
    return count;
  });}
  function appendMessages(items,expectedEpoch) {
    const clean=items.map(cleanMessage);
    return mutate(b=>{
      if(expectedEpoch!==undefined&&b.chatEpoch!==expectedEpoch)fail('聊天记录已清空，本次旧回复不再保存。');
      if(b.messages.length+clean.length>MAX_MESSAGES)fail('聊天存储已达 4,000 条，请先导出备份；本次尚未保存。');
      const seen=new Set(b.messages.map(m=>m.id));
      for(const m of clean){if(seen.has(m.id))fail('聊天编号重复，请重试。');seen.add(m.id);b.messages.push(m);}
    });
  }
  function updateAssistantMessage(id,text){return mutate(b=>{const m=b.messages.find(m=>m.id===id&&m.role==='assistant');if(!m)fail('未找到本次回复。');const clean=cleanMessage({...m,text});b.messages=b.messages.map(m=>m.id===id?clean:m);});}
  function backup() {
    try {
      const b=read();
      E.ensure(b.sync.revisions,b.records,freshId);
      return JSON.stringify(packImages({application:'珍猪理财',version:6,exportedAt:new Date().toISOString(),
        records:b.records,messages:b.messages,requests:b.requests,reviewRequests:b.reviewRequests,operations:b.operations,customCategories:b.customCategories,sync:{revisions:b.sync.revisions},preferences:{masked:b.preferences.masked,reduced:b.preferences.reduced}}),null,2);
    } catch (_) {
      // A damaged source can still be rescued. This is deliberately not an importable backup.
      return JSON.stringify({application:'珍猪理财原始资料救援',version:1,exportedAt:new Date().toISOString(),
        raw:localStorage.getItem(KEY),legacyRecords:localStorage.getItem(LEGACY_KEY),legacyPreferences:localStorage.getItem(PREFS)},null,2);
    }
  }
  function parseBackup(text) {
    if(typeof text!=='string'||new Blob([text]).size>MAX_FILE_BYTES)fail('请选择不超过 8 MB 的珍猪理财 JSON 备份。');
    let value;try{value=JSON.parse(text);}catch(_){fail('文件不是完整的 JSON 备份，未更改本机数据。');}
    if(value?.application==='珍猪理财手绘试阅'&&value.version===1){
      let records;try{records=value.records===null?[]:JSON.parse(value.records);}catch(_){fail('旧版备份账目损坏。');}
      value={version:2,records,messages:[],preferences:cleanPrefs(value.preferences)};
    }else if(value?.application!=='珍猪理财'||![2,3,4,5,6].includes(value.version))fail('不是支持的珍猪理财备份，或备份版本较新。');
    const clean=cleanBundle(value);delete clean.legacySnapshot;
    // A file must never enable API calls or consent to sending ledger data.
    clean.preferences.aiEnabled=false;clean.preferences.shareLedger=false;clean.preferences.chatOperations=false;
    return clean;
  }
  function merge(current,incoming) {
    const result=clone(current), counts={records:0,messages:0,requests:0,reviewRequests:0,operations:0,duplicates:0,conflicts:0};
    result.customCategories=customCatalog([...(current.customCategories||[]),...(incoming.customCategories||[])].filter((v,i,a)=>a.findIndex(w=>w.id===v.id&&JSON.stringify(w)===JSON.stringify(v))===i));
    E.ensure(result.sync.revisions,result.records,freshId);
    const map=new Map(result.records.map(r=>[r.id,r]));
    let incomingRevisions=clone(incoming.sync.revisions);
    for(const item of incoming.records){
      const old=map.get(item.id);
      if(old&&E.same(old,item))counts.duplicates++;
      if(!old){result.records.push(item);map.set(item.id,item);counts.records++;}
      if(!incomingRevisions.some(v=>v.record.id===item.id)&&(!old||!E.same(old,item))){
        // Files without revision metadata cannot safely overwrite any version.
        // Give them an independent branch and ask the user instead.
        const fileDevice='device-'+crypto.randomUUID();
        incomingRevisions.push({id:freshId(),record:item,clock:{[fileDevice]:1},at:Date.now(),by:'导入的备份'});
      }
    }
    result.sync.revisions=E.merge(result.sync.revisions,incomingRevisions,normalize);
    result.records=E.project(result.records,result.sync.revisions);
    counts.conflicts=E.conflicts(result.sync.revisions).length;
    const messages=new Map(result.messages.map(m=>[m.id,m]));
    for(const item of incoming.messages){const old=messages.get(item.id);if(old){if(!E.same(old,item))fail('同一聊天编号内容不同，已取消导入，保留原数据。');counts.duplicates++;}else{result.messages.push(item);messages.set(item.id,item);counts.messages++;}}
    for(const item of incoming.requests){const old=result.requests.find(r=>r.id===item.id);if(old){if(!E.same({...old,state:'pending'},{...item,state:'pending'}))fail('同一待处理消息内容不同，已停止导入。');if(old.state==='pending'&&item.state!=='pending')old.state=item.state;}else{result.requests.push(item);counts.requests++;}}
    for(const item of incoming.operations){const old=result.operations.find(o=>o.id===item.id);if(old){if(!E.same(old,item))fail('同一处理历史编号内容不同，已取消导入。');counts.duplicates++;}else{result.operations.push(item);counts.operations++;}}
    for(const item of incoming.reviewRequests){const old=result.reviewRequests.find(o=>o.id===item.id);if(old){if(!E.same({...old,state:'pending'},{...item,state:'pending'}))fail('同一核对操作编号内容不同，已取消导入。');if(old.state==='pending'&&item.state!=='pending')old.state=item.state;counts.duplicates++;}else{result.reviewRequests.push(item);counts.reviewRequests++;}}
    cleanBundle(result);return {result,counts};
  }
  function inspectImport(text){const incoming=parseBackup(text);const {counts}=merge(read(),incoming);return {...counts,totalRecords:incoming.records.length,totalMessages:incoming.messages.length};}
  function importBackup(text,withPreferences=false){
    const incoming=parseBackup(text);
    return mutate(b=>{const {result,counts}=merge(b,incoming);b.records=result.records;b.messages=result.messages;b.requests=result.requests;b.reviewRequests=result.reviewRequests;b.operations=result.operations;b.sync=result.sync;b.customCategories=result.customCategories;
      if(withPreferences)b.preferences={...b.preferences,masked:incoming.preferences.masked,reduced:incoming.preferences.reduced};
      return counts;
    });
  }
  async function clearTemporaryCache(){
    // Exact app-owned cache only. Never call localStorage.clear(), delete databases,
    // unregister workers, or clear another application's caches on this origin.
    if(!window.caches)return 0;
    let cleared=0;
    for(const name of ['zhenzhu-clarity-preview-temporary-media-v1'])if(await window.caches.delete(name))cleared++;
    return cleared;
  }
  function device(){return clone(read().sync.device);}
  function prepareSync(name){return mutate(b=>{if(name){if(typeof name!=='string'||!name.trim()||name.length>40)fail('请填写 1–40 字的设备名称。');b.sync.device.name=name.trim();}E.ensure(b.sync.revisions,b.records,freshId);return clone(b.sync.device);});}
  function syncPacket(scope){if(!['family','all'].includes(scope))fail('未授权的账本范围。');const b=read();return {version:1,revisions:b.sync.revisions.filter(v=>scope==='all'||v.record.shared)};}
  function packSync(revisions){return packImages({version:2,revisions});}
  function receiveSync(packet,scope){
    try{packet=unpackImages(packet);}catch(error){return Promise.reject(error);}
    if(![1,2].includes(packet?.version)||!Array.isArray(packet.revisions)||packet.revisions.length>2000||!['family','all'].includes(scope))return Promise.reject(new Error('同步资料格式或范围不正确。'));
    const incoming=packet.revisions.map(v=>E.revision(v,normalize));
    if(scope==='family'&&incoming.some(v=>!v.record.shared))return Promise.reject(new Error('收到未授权的个人账目，未写入。'));
    return mutate(b=>{E.ensure(b.sync.revisions,b.records,freshId);
      if(scope==='family'&&incoming.some(v=>b.records.some(r=>r.id===v.record.id&&!r.shared)))fail('共享记录与本机私人记录编号冲突，未写入。');
      b.sync.revisions=E.merge(b.sync.revisions,incoming,normalize);b.records=E.project(b.records,b.sync.revisions);
      return {ack:incoming.map(v=>v.id),conflicts:E.conflicts(b.sync.revisions).length};
    });
  }
  function resolveConflict(id,revisionId,expectedHeads){return mutate(b=>{
    const current=E.heads(b.sync.revisions,id),chosen=current.find(v=>v.id===revisionId);
    if(!chosen)fail('所选版本已变化，请重新查看。');
    E.commit(b.sync.revisions,chosen.record,b.sync.device,freshId,expectedHeads);
    b.records=E.project(b.records,b.sync.revisions);
  });}
  async function applyChatOperation(command,message,canApply) {
    // Keep idempotency receipts bounded even when a review contains many photos.
    command=clone(command);if(message)message=clone(message);
    const legacySignature=JSON.stringify(command),digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(legacySignature));
    const signature='sha256:'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
    return mutate(b=>{
    if(canApply&&!canApply())fail('当前账本或会话已切换，本次没有记账。');
    if(!command||!/^op-[a-zA-Z0-9-]{1,100}$/.test(command.id)||!['create','update','delete','restore'].includes(command.kind)||!['personal','family'].includes(command.book))fail('操作确认单无效。');
    const prior=b.operations.find(o=>o.id===command.id);
    if(prior){if(prior.signature!==signature&&prior.signature!==legacySignature)fail('重复操作编号内容不同，已停止。');return {...clone(prior),duplicate:true};}
    if(!b.preferences.chatOperations||b.preferences.masked)fail('请先开启自动聊天记账并显示金额。');
    if(command.kind!=='create'&&!b.preferences.shareLedger)fail('账本读取权限已关闭，请重新开启后核对。');
    if(b.operations.length>=5000)fail('当前操作历史已达上限，请先备份。');
    const before=command.before?normalize(command.before):null;
    let after=normalize(command.after);
    if(!after||command.kind==='create'&&before||command.kind!=='create'&&!before||before&&before.id!==after.id)fail('操作账目不完整。');
    const current=b.records.find(r=>r.id===after.id);
    if(command.requestId){const request=b.requests.find(r=>r.id===command.requestId);if(!request||request.state!=='pending'||JSON.stringify(request)!==command.requestSignature)changed('这条待处理消息已经变化，请重新打开。');}
    if(command.matchRecords){const now=matchRecords(b.records.filter(r=>!r.deletedAt&&(command.book!=='family'||r.shared)),command.matchFilter).sort((a,b)=>a.id.localeCompare(b.id));const expected=command.matchRecords.map(normalize).sort((a,b)=>(a?.id||'').localeCompare(b?.id||''));if(expected.some(r=>!r)||!E.same(now,expected))changed('候选账单已变化，已停止自动修改。');}
    if(command.matchIds){const ids=matchRecords(b.records.filter(r=>!r.deletedAt&&(command.book!=='family'||r.shared)),command.matchFilter).map(r=>r.id).sort();if(!E.same(ids,command.matchIds.slice().sort()))changed('匹配账单发生变化，已停止自动修改。');}
    if(command.refundOriginal){const original=normalize(command.refundOriginal);if(!original||after.refundOf!==original.id||!E.same(b.records.find(r=>r.id===original.id),original))changed('退款原支出已变化，请重新核对。');}
    if(command.kind==='create'){
      if(current)fail('此账目已存在，请勿重复新增。');
      if(b.records.length>=MAX_RECORDS)fail('当前网页版账目达到上限，请先备份。');
      if(after.deletedAt)fail('新增账目不能已删除。');
      if(command.guardDuplicate&&b.records.some(r=>!r.deletedAt&&sameBill(r,after)))changed('已有相同的账单，待你核对后再记。');
    }else{
      if(!current||!E.same(current,before))changed('这笔账已被修改或删除，请在账本消息核对。');
      if(!Array.isArray(command.heads)||!E.same(E.heads(b.sync.revisions,current.id).map(v=>v.id).sort(),command.heads.slice().sort()))changed('这笔账的版本已变化，请在账本消息核对。');
      if(E.conflicts(b.sync.revisions).some(c=>c.id===current.id))changed('这笔账有冲突，请先在账本消息中处理。');
      if(command.kind==='delete'){after={...before,deletedAt:Date.now()};}
      if(command.kind==='update'&&(before.deletedAt||after.deletedAt))fail('不能修改回收站中的账目。');
      if(command.kind==='restore'&&(!before.deletedAt||after.deletedAt))fail('恢复操作无效。');
      if(before.shared&&!after.shared&&window.SketchSync?.locksFamily?.())fail('当前账目正在共享，请先解除配对后调整范围。');
    }
    if(command.book==='family'&&(!after.shared||before&&!before.shared))fail('这笔账不在授权家庭账本内。');
    try{validateRefundChange(b,after);}catch(error){if(after.type==='refund')changed(error.message);throw error;}
    if(message){if(b.messages.length>=MAX_MESSAGES)fail('聊天存储已满，本次没有修改账目，请先备份。');const m=cleanMessage(message);if(b.messages.some(v=>v.id===m.id))fail('操作回执已存在。');b.messages.push(m);}
    E.ensure(b.sync.revisions,b.records,freshId);const revision=E.commit(b.sync.revisions,after,b.sync.device,freshId);
    b.records=current?b.records.map(r=>r.id===after.id?after:r):[after,...b.records];
    const receipt={id:command.id,signature,kind:command.kind,before,after,book:command.book,revisionId:revision.id,at:Date.now()};b.operations.push(receipt);if(command.requestId)b.requests.find(r=>r.id===command.requestId).state='done';return clone(receipt);
  });}
  function queueRequest(request,message,canApply){const clean=cleanRequest(request);return mutate(b=>{if(canApply&&!canApply())fail('会话已变化，本次旧请求不再保存。');if(!b.preferences.chatOperations||b.preferences.masked)fail('自动聊天记账已关闭或金额已隐藏。');const prior=b.requests.find(r=>r.id===clean.id);if(prior){if(!E.same({...prior,state:'pending'},{...clean,state:'pending'}))fail('重复请求内容不同。');return clone(prior);}if(b.requests.length>=1000)fail('待处理消息存储已满，请先备份。');if(message){if(b.messages.length>=MAX_MESSAGES)fail('聊天存储已满，本次未能保存待处理消息。');const m=cleanMessage(message);if(b.messages.some(x=>x.id===m.id))fail('聊天回执已存在。');b.messages.push(m);}b.requests.push(clean);return clone(clean);});}
  function dismissRequest(id){return mutate(b=>{const r=b.requests.find(r=>r.id===id);if(r?.state==='pending')r.state='dismissed';});}
  function operationHistory(){return clone(read().operations.slice().sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id)).slice(0,30));}
  function operationReceipt(id){const r=read().operations.find(o=>o.id===id);return r?clone(r):null;}
  function revisionHistory(id){return clone(read().sync.revisions.filter(v=>v.record.id===id));}
  window.SketchStore={KEY,LEGACY_KEY,PREFS,accounts,categories,categoryOptions,validCategory,refundProblems,parseAmount,normalize,snapshot,save,remove,restore,purgeTrash,capture,resolveReview,addCustomCategory,
    preferences,savePreferences,backup,messages,onlineMessages,appendMessages,chatEpoch,clearChatHistory,updateAssistantMessage,parseBackup,inspectImport,importBackup,clearTemporaryCache,MAX_FILE_BYTES,
    device,prepareSync,syncPacket,packSync,receiveSync,resolveConflict,revisionHistory,applyChatOperation,operationReceipt,queueRequest,dismissRequest,operationHistory,matchRecords,sameBill};
}());
