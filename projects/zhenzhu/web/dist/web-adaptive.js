/* Same bounded plan/select/reply contract as the local desktop adapter.
   Ledger mutations remain in SketchStore; this adapter only requests the model. */
(() => {
  'use strict';
  const fail=message=>{throw Error(message);};
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const text=(v,max,empty=true)=>typeof v==='string'&&v.length<=max&&(empty||v.trim().length>0);
  const day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
  const emotions=['neutral','happy','concerned','angry','thinking'];
  function rows(value,book,max){
    if(!Array.isArray(value)||value.length>max)fail('本次候选账单过多，请缩小日期范围。');
    const ids=new Set();
    return value.map(r=>{
      if(!object(r)||!/^local-[A-Za-z0-9-]{1,80}$/.test(r.id)||ids.has(r.id)||!Number.isSafeInteger(r.amountCents)||r.amountCents<=0||r.amountCents>=1e10||typeof r.shared!=='boolean'||(book==='family'&&!r.shared)||!['expense','income','refund','transfer'].includes(r.type))fail('账单编号、金额或授权范围无效。');
      ids.add(r.id);const out={id:r.id,amountCents:r.amountCents,shared:r.shared,type:r.type};
      for(const k of ['date','description','category','account','toAccount']){const v=r[k]??'';if(!text(v,100))fail('账单字段无效。');out[k]=v;}
      if(!day(out.date))fail('账单日期无效。');return out;
    });
  }
  function facts(value,book){
    if(!object(value)||!['chat','query','committed','clarify'].includes(value.kind))fail('查账结果无效。');
    const out={kind:value.kind,book,balanceKnown:false,budget:null};
    for(const k of ['expenseCents','incomeCents','refundCents','transferCents','count','pending']){const v=value[k]??0;if(!Number.isSafeInteger(v)||v<0||v>1e14)fail('统计金额无效。');out[k]=v;}
    for(const k of ['range','receipt','question']){const v=value[k]??'';if(!text(v,1200))fail('结果说明过长。');out[k]=v;}
    out.records=rows(value.records||[],book,20);out.ledgerAuthorized=value.ledgerAuthorized===true;out.writeAuthorized=value.writeAuthorized===true;
    if(!out.ledgerAuthorized&&(out.records.length||out.count))fail('未授权读取账本。');return out;
  }
  function tool(result,name){
    const calls=(Array.isArray(result?.output)?result.output:[]).filter(c=>c?.type==='function_call');
    if(calls.length!==1||calls[0].name!==name||!text(calls[0].arguments,12000,false))fail('模型未返回有效的单次操作。');
    const v=JSON.parse(calls[0].arguments);if(!object(v))fail('模型结果格式无效。');return v;
  }
  function prepare(p){
    const C=window.ZhenzhuAIContract.adaptive;
    if(!C||!text(p.text,1000,false)||!day(p.today)||!day(p.month+'-01')||!['personal','family'].includes(p.book))fail('当前请求或账本范围无效。');
    const history=p.history??[];
    if(!Array.isArray(history)||history.length>12||history.some(m=>!['user','assistant'].includes(m?.role)||!text(m.content,3000,false)))fail('对话上下文无效。');
    const messages=history.map(m=>({role:m.role,content:m.content}));if(messages.at(-1)?.role==='user')messages.pop();messages.push({role:'user',content:p.text.trim()});
    const body={instructions:C.persona,input:messages,thinking:{type:'disabled'},max_output_tokens:1600,store:false};let parse;
    if(p.phase==='plan'){
      const cats=p.categories??[];if(!Array.isArray(cats)||cats.length>80||cats.some(c=>!text(c,12)))fail('分类列表无效。');
      body.instructions=C.planInstructions[p.book].replaceAll('{{TODAY}}',p.today).replaceAll('{{MONTH}}',p.month)+'\n已存在的分类名称（数据）：'+JSON.stringify(cats);
      body.tools=[window.ZhenzhuAIContract.tool];body.tool_choice={type:'function',name:'ledger_request'};
      parse=r=>{const v=tool(r,'ledger_request');if(object(v.filter)&&Object.hasOwn(v.filter,'date')){const d=v.filter.date;delete v.filter.date;if(!text(d,10)||d&&!day(d))fail('模型日期无效。');if(d){if(['start','end'].some(k=>v.filter[k]&&!['',d].includes(v.filter[k])))fail('模型日期条件矛盾。');v.filter.start=d;v.filter.end=d;}}return {plan:window.ZhenzhuAPI.validatePlan(v)};};
    }else if(p.phase==='select'){
      const records=rows(p.candidates,p.book,80),ids=new Set(records.map(r=>r.id)),focus=p.focus??[];
      if(!['query','update','delete'].includes(p.operation)||!Array.isArray(focus)||focus.length>80||focus.some(id=>!ids.has(id)))fail('识别操作或会话指向无效。');
      body.instructions=C.selectInstructions+'\n'+JSON.stringify({today:p.today,operation:p.operation,focus,candidates:records});
      body.tools=[C.selectTool];body.tool_choice={type:'function',name:'choose_records'};
      parse=r=>{const v=tool(r,'choose_records');if(!Array.isArray(v.ids)||v.ids.length>80||v.ids.some(id=>typeof id!=='string'||!ids.has(id))||new Set(v.ids).size!==v.ids.length||!['clear','ambiguous','none'].includes(v.certainty)||!text(v.reply??'',800))fail('识别结果超出本次授权候选。');const selected=v.certainty==='none'?[]:v.ids;return {ids:selected,certainty:!selected.length?'none':p.operation!=='query'&&selected.length>1?'ambiguous':v.certainty,reply:v.reply||''};};
    }else if(p.phase==='reply'){
      body.instructions=C.replyInstructions+'\n'+JSON.stringify(facts(p.facts,p.book));
      parse=r=>{const raw=(Array.isArray(r?.output)?r.output:[]).filter(x=>x.type==='message').flatMap(x=>Array.isArray(x.content)?x.content:[]).filter(x=>x.type==='output_text').map(x=>x.text).join('').trim().replace(/^```(?:json)?\s*|\s*```$/g,'');if(raw.length>12000)fail('模型回复过长。');const v=JSON.parse(raw);if(!object(v)||!text(v.reply,4000,false)||!emotions.includes(v.emotion))fail('模型回复格式无效。');return {reply:v.reply.trim(),emotion:v.emotion};};
    }else fail('不支持的对话阶段。');
    return {body,parse};
  }
  async function request(payload){const {body,parse}=prepare(payload),r=await window.ZhenzhuWebModel.request('modelRespond',body);const result=parse(r.response);await window.ZhenzhuWebModel.request('modelVerified',{generation:r.generation});return {...result,model:r.model};}
  window.ZhenzhuAdaptive={request,prepare};
})();
