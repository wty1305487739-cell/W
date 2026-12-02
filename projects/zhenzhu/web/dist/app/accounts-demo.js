(function () {
  'use strict';
  const seed = [
    {id:'bank',name:'日常银行卡',kind:'asset',opening:0,icon:'bank'},
    {id:'wechat',name:'微信零钱',kind:'asset',opening:0,icon:'wallet'},
    {id:'saving',name:'储蓄账户',kind:'asset',opening:0,icon:'plus'},
    {id:'cash',name:'现金',kind:'asset',opening:0,icon:'salary'},
    {id:'credit',name:'信用卡',kind:'liability',opening:0,icon:'refund'}
  ];
  const cents = r => Math.round(Number(r.amount) * 100);
  const currency = c => (c / 100).toLocaleString('zh-CN', {minimumFractionDigits:2,maximumFractionDigits:2});
  const iso = n => new Date(n).toISOString().slice(0,10);
  function balances(records) {
    const all = seed.map(a => ({...a,balance:a.opening}));
    for (const r of records) {
      const a = all.find(a => a.name === r.account), value = cents(r);
      if (!a || r.deletedAt || !Number.isSafeInteger(value) || value <= 0) continue;
      if (r.type === 'transfer') {
        const from = all.find(a => a.name === (r.fromAccount || r.account)), to = all.find(a => a.name === r.toAccount);
        if (from && to && from !== to) { from.balance += from.kind === 'liability' ? value : -value; to.balance += to.kind === 'liability' ? -value : value; }
      } else if (r.type === 'expense') a.balance += a.kind === 'liability' ? value : -value;
      else if (r.type === 'income' || r.type === 'refund') a.balance += a.kind === 'liability' ? -value : value;
    }
    return all;
  }
  function queryRange(q, today = window.LedgerStats.today()) {
    const now = window.LedgerStats.parseDate(today), day = 86400000;
    if (/上周|本周|这周/.test(q)) { const monday=now-((new Date(now).getUTCDay()+6)%7)*day-(/上周/.test(q)?7*day:0);return {start:iso(monday),end:/上周/.test(q)?iso(monday+6*day):today,label:/上周/.test(q)?'上周':'本周'}; }
    if (/近一周|近1周|最近7天|近7天/.test(q)) return {start:iso(now-6*day),end:today,label:'近7天'};
    if (/近一月|近1月|最近30天|近30天/.test(q)) return {start:iso(now-29*day),end:today,label:'近30天'};
    if (/近一年|近1年|最近365天/.test(q)) return {start:iso(now-364*day),end:today,label:'近365天'};
    if (/昨天|昨日/.test(q)) { const date=iso(now-day); return {start:date,end:date,label:'昨天'}; }
    if (/今天|今日/.test(q)) return {start:today,end:today,label:'今天'};
    if (/去年|今年|本年/.test(q)) { const year=Number(today.slice(0,4))-(/去年/.test(q)?1:0); return {start:year+'-01-01',end:year+'-12-31',label:year+'年'}; }
    let month=today.slice(0,7), explicit=q.match(/(\d{4})[年\-/](\d{1,2})月?/);
    if (explicit && Number(explicit[2]) >= 1 && Number(explicit[2]) <= 12) month=explicit[1]+'-'+explicit[2].padStart(2,'0');
    else if (/上月|上个月/.test(q)) month=iso(Date.UTC(Number(today.slice(0,4)),Number(today.slice(5,7))-2,1)).slice(0,7);
    const next=Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7)),1);
    return {start:month+'-01',end:iso(next-day),label:month.replace('-','年')+'月'};
  }
  function answer(q, {records,book='personal',masked=false,today=window.LedgerStats.today()}) {
    const explicitMonth=q.match(/(\d{4})[年\-/](\d{1,2})月?/);
    if(explicitMonth&&(Number(explicitMonth[2])<1||Number(explicitMonth[2])>12))return {kind:'plain',mood:'attentive',title:'先确认一下查询月份',text:'月份需要在 1 到 12 月之间，例如“2026年11月支出”。',source:'尚未执行这次查询'};
    const money=c=>masked?'••••':currency(c), all=balances(records), range=queryRange(q,today);
    const current=records.filter(r=>!r.deletedAt&&r.date>=range.start&&r.date<=range.end&&(book!=='family'||r.shared)).sort((a,b)=>b.date.localeCompare(a.date));
    const qAccount=/微信|零钱/.test(q)?'wechat':/储蓄账户|小金库/.test(q)?'saving':/信用卡/.test(q)?'credit':/银行卡|储蓄卡/.test(q)?'bank':/现金/.test(q)?'cash':null;
    const source=(book==='family'?'家庭共享账本':'我的账本')+' · '+range.start+' — '+range.end+' · 本机记录';
    // A statement about a new transaction is not a request to total past records.
    if (/(?:存(?:了|入|钱)?|取(?:了|出|钱)?|花(?:了|费)?|买(?:了)?|付(?:了|款)?|赚(?:了)?|收入(?:了)?|工资(?:到账|收入)?|消费|转账)\s*[¥￥]?\s*\d+(?:\.\d{1,2})?/.test(q)&&!/多少|查询|统计|合计|总共|明细|账单|余额|预算/.test(q)) {
      return {kind:'record',mood:/存|赚|收入|工资/.test(q)?'happy':'concerned',title:'先核对这一笔，再放进账本',text:'这条消息还没有记账。请在账本右上角点“记一笔”：收款选收入，付款选支出，自己账户间移动选转账。核对金额后保存。',action:'ledger',source:'存取仅作记账，不会移动真实资金'};
    }
    if (/余额|存款|资产|待还|欠款|欠多少/.test(q)||(/账户/.test(q)&&!/支出|花了|消费|收入|工资|预算|明细|账单/.test(q))||(qAccount&&/多少|查询|看看/.test(q)&&!/支出|花了|消费|收入|工资|预算/.test(q))) {
      if (book==='family') return {kind:'plain',mood:'attentive',title:'共享账目不能代表账户余额',text:'家庭账本只包含主动共享的收支，无法推算成员的个人账户余额。请回到账本切换“我的账本”，再来查账户。',action:'ledger',source:'当前范围：家庭共享账本'};
      const selected=qAccount?all.filter(a=>a.id===qAccount):all;
      const assets=all.reduce((n,a)=>n+(a.kind==='asset'?a.balance:Math.max(0,-a.balance)),0),debt=all.reduce((n,a)=>n+(a.kind==='liability'?Math.max(0,a.balance):0),0);
      return {kind:'accounts',mood:'attentive',title:'已记账目对应的账户变动',text:'尚未设置期初余额。下面是从 0 元起算的已记收支变动，不能代表账户实际余额。',rows:selected.map(a=>({label:a.name,value:(a.kind==='liability'?(a.balance<0?'溢缴款 ¥ ':'待还 ¥ '):'¥ ')+money(a.kind==='liability'?Math.abs(a.balance):a.balance),icon:a.icon})),foot:'已记资产变动 ¥ '+money(assets)+'；已记待还变动 ¥ '+money(debt)+'；净变动 ¥ '+money(assets-debt),source:'截至 '+today+' · 仅汇总已记账目 · 未设置期初余额'};
    }
    if (/预算|还能花|还可花/.test(q)) return {kind:'plain',mood:'attentive',title:'月度预算尚未设置',text:'目前没有设置预算金额，可以先查询已记录的收入和支出。',source:'本机账本'};
    if (/花了|支出|消费|收入|工资|退款|明细|账单/.test(q)) {
      const type=/退款/.test(q)?'refund':/收入|工资/.test(q)?'income':'expense'; let selected=current.filter(r=>r.type===type);
      if(qAccount)selected=selected.filter(r=>r.account===all.find(a=>a.id===qAccount).name);
      const amount=selected.reduce((n,r)=>n+cents(r),0),refund=current.filter(r=>r.type==='refund'&&(!qAccount||r.account===all.find(a=>a.id===qAccount).name)).reduce((n,r)=>n+cents(r),0);
      return {kind:'transactions',mood:'attentive',title:selected.length?'翻到账本的这一页啦':'这段时间还没有对应记录',text:range.label+'共 '+selected.length+' 笔'+(type==='income'?'收入':type==='refund'?'退款':'消费')+'，合计 ¥ '+money(amount)+(type==='expense'?'；同期退款 ¥ '+money(refund)+'，净支出 ¥ '+money(amount-refund):'')+'。',rows:selected.slice(0,4).map(r=>({label:r.description,value:'¥ '+money(cents(r)),icon:r.icon})),source:source+(selected.length>4?'；仅列出最近4笔':'')};
    }
    if (/存|赚|取钱|记账/.test(q)) return {kind:'plain',mood:'happy',title:'愿意记下来，就是好的开始',text:'存取钱在这里是记账。去账本右上角点“记一笔”，核对类型、账户和金额后保存。',action:'ledger',source:'仅保存在本地账本'};
    return {kind:'plain',mood:'attentive',title:'小账本翻开啦，我在听',text:'可以问“我的账户余额”“微信零钱还有多少”“本月花了多少”或“预算还剩多少”。当前使用本地查账；需要 AI 时，可以在设置中配置模型连接并开启 AI。',source:'本地查账'};
  }
  window.SketchAccounts={balances,answer,currency,queryRange};
}());
