(() => {
  'use strict';
  const N = window.ZhenzhuWebModel;
  const emotions = ['neutral', 'happy', 'concerned', 'angry', 'thinking'];
  const fail = text => { throw Error(text); };
  const isObject = x => x && typeof x === 'object' && !Array.isArray(x);
  function validDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const d = new Date(s + 'T00:00:00Z');
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }
  function validatePlan(value) {
    if (!isObject(value) || Object.keys(value).some(k => !['operation','filter','changes','reply','emotion'].includes(k)) ||
        !['query','create','update','delete','clarify','chat'].includes(value.operation)) fail('模型操作格式无效，没有修改账本。');
    const out = {operation: value.operation};
    for (const [name, keys] of [['filter',['start','end','keyword','type','category','account','amount']],
                                ['changes',['date','description','type','category','account','toAccount','amount']]]) {
      const raw = value[name] ?? {};
      if (!isObject(raw) || Object.keys(raw).some(k => !keys.includes(k))) fail('模型提出了不支持的账本字段。');
      out[name] = {};
      for (const k of keys) {
        const v = raw[k] ?? '';
        if (typeof v !== 'string' || v.length > 100) fail('模型账目字段无效。');
        out[name][k] = v.trim();
        if (v && ['date','start','end'].includes(k) && !validDate(v.trim())) fail('模型日期无效。');
        if (v && k === 'amount' && !/^\d{1,7}(\.\d{1,2})?$/.test(v.trim())) fail('模型金额无效。');
      }
    }
    const f = out.filter, c = out.changes;
    if (f.start && f.end && f.start > f.end) fail('模型日期范围相反。');
    if (!['','expense','income','refund','transfer'].includes(f.type) || !['','expense','income','refund','transfer'].includes(c.type)) fail('模型收支类型无效。');
    if (['query','delete','chat','clarify'].includes(out.operation) && Object.values(c).some(Boolean)) fail('模型混合查询与写入，已停止。');
    if (typeof (value.reply ?? '') !== 'string' || (value.reply ?? '').length > 800) fail('模型回复格式无效。');
    out.reply = value.reply ?? '';
    out.emotion = emotions.includes(value.emotion) ? value.emotion : 'neutral';
    return out;
  }
  function extractPlan(result) {
    const calls = Array.isArray(result?.output) ? result.output.filter(v => v?.type === 'function_call') : [];
    if (calls.length !== 1 || calls[0].name !== 'ledger_request' || typeof calls[0].arguments !== 'string' || calls[0].arguments.length > 12000) fail('模型没有返回有效的单笔账本调用，未操作账本。');
    return validatePlan(JSON.parse(calls[0].arguments));
  }
  function extractReply(result) {
    const text = (Array.isArray(result?.output) ? result.output : []).filter(x => x?.type === 'message')
      .flatMap(x => Array.isArray(x.content) ? x.content : []).filter(x => x?.type === 'output_text' && typeof x.text === 'string')
      .map(x => x.text).join('\n').trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1').trim();
    if (!text || text.length > 12000) fail('模型回复为空或过长。');
    if (/^[{[]/.test(text)) {
      const p = JSON.parse(text);
      if (!isObject(p) || typeof p.reply !== 'string' || !p.reply.trim() || p.reply.length > 4000) fail('模型回复格式无效。');
      return {reply: p.reply.trim(), emotion: emotions.includes(p.emotion) ? p.emotion : 'neutral'};
    }
    if (text.length > 4000) fail('模型回复过长。');
    return {reply: text, emotion: 'neutral'};
  }
  async function api(path, payload = {}) {
    if (path === '/api/status') return N.request('modelStatus');
    if (path === '/api/key') return N.request('modelSave', payload);
    if (path === '/api/adaptive-assistant') return window.ZhenzhuAdaptive.request(payload);
    const C = window.ZhenzhuAIContract;
    let body;
    if (path === '/api/ledger-plan') {
      if (typeof payload.text !== 'string' || !payload.text.trim() || payload.text.length > 1000 || !validDate(payload.today) ||
          !validDate(payload.month + '-01') || !['personal','family'].includes(payload.book)) fail('当前记账请求或账本范围无效。');
      const instructions = C.planInstructions.replaceAll('{{TODAY}}', payload.today).replaceAll('{{MONTH}}', payload.month).replaceAll('{{BOOK}}', payload.book);
      body = {instructions: C.persona + '\n' + instructions, input: [{role:'user',content:payload.text.trim()}],
        tools: [C.tool], tool_choice: {type:'function',name:'ledger_request'}, thinking: {type:'disabled'}, max_output_tokens:1600};
    } else if (path === '/api/chat') {
      // Query/write workflows use ledger-plan and execute locally. This route is only conversation / connectivity testing.
      if (!Array.isArray(payload.messages) || !payload.messages.length || payload.messages.length > 24 ||
          payload.messages.some(m => !['user','assistant'].includes(m?.role) || typeof m.content !== 'string' || !m.content.trim() || m.content.length > 5000)) fail('对话内容格式不正确。');
      body = {instructions: C.persona + '\n你是珍猪银行柜员008。只回复当前对话。没有执行账本工具，不得声称已经记账或修改账目；不编造真实银行余额。必要支出要理解，不羞辱用户。只返回JSON：{"reply":"简短中文回复","emotion":"neutral|happy|concerned|angry|thinking"}。',
        input: payload.messages.map(m => ({role:m.role,content:m.content})), thinking:{type:'disabled'}, max_output_tokens:1024};
    } else fail('不支持的模型请求。');
    const response = await N.request('modelRespond', body);
    const result = path === '/api/ledger-plan' ? {plan: extractPlan(response.response), functionCalling:true} : extractReply(response.response);
    await N.request('modelVerified', {generation:response.generation});
    return {...result, model:response.model};
  }
  window.ZhenzhuAPI = Object.freeze({request:api, validatePlan, extractPlan, extractReply});
})();
