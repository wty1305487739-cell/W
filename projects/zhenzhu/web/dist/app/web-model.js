/* Browser-only model transport. No API key is shipped with this application. */
(() => {
  'use strict';
  const KEY = 'zhenzhu.web.model.v1';
  const ENDPOINT = 'https://ark.cn-beijing.volces.com/api/v3/responses';
  const validModel = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v);
  const validKey = v => typeof v === 'string' && v.length >= 10 && v.length <= 512 && !/[\r\n]/.test(v);
  let verifiedGeneration = '', lastError = '';
  function read() {
    try {
      const c = JSON.parse(localStorage.getItem(KEY) || 'null');
      return c && validKey(c.key) && validModel(c.model) && typeof c.generation === 'string' ? c : null;
    } catch (_) { return null; }
  }
  async function request(action, payload = {}) {
    const c = read();
    if (action === 'modelStatus') return {configured:!!c, model:c?.model || 'doubao-seed-evolving', connectionVerified:!!c && verifiedGeneration === c.generation, connectionError:lastError};
    if (action === 'modelSave') {
      const key = typeof payload.key === 'string' ? payload.key.trim() || c?.key : c?.key;
      const model = payload.model?.trim();
      if (!validKey(key)) throw Error('请填写有效的火山方舟 API 密钥。');
      if (!validModel(model)) throw Error('请填写有效的模型 ID。');
      const next = {key, model, generation:crypto.randomUUID()};
      try { localStorage.setItem(KEY, JSON.stringify(next)); }
      catch (_) { throw Error('浏览器未能保存连接信息，请检查存储空间或隐私模式。'); }
      verifiedGeneration = ''; lastError = '';
      return {configured:true, model};
    }
    if (action === 'modelForget') {
      localStorage.removeItem(KEY); verifiedGeneration = ''; lastError = '';
      return {configured:false};
    }
    if (action === 'modelVerified') {
      if (c && payload.generation === c.generation) { verifiedGeneration = c.generation; lastError = ''; }
      return {connectionVerified:!!c && verifiedGeneration === c.generation};
    }
    if (action !== 'modelRespond') throw Error('不支持的模型操作。');
    if (!c) throw Error('请先在「设置 → AI 管家 → 模型连接」填写你自己的密钥。');
    if (navigator.onLine === false) throw Error('当前离线，AI 暂时不可用；本地账本照常使用。');
    const body = JSON.stringify({...payload, model:c.model, store:false, stream:false});
    if (body.length > 160000) throw Error('本次请求过长，请缩小账单或日期范围。');
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 70000);
    try {
      const response = await fetch(ENDPOINT, {method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer ' + c.key}, body, signal:controller.signal, credentials:'omit', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer'});
      if (!response.ok) {
        const message = response.status === 401 || response.status === 403 ? '密钥无效或没有该模型的访问权限，请检查连接配置。' : response.status === 429 ? '模型请求次数或额度受限，请稍后再试。' : '模型服务暂时无法回复，请检查模型 ID 后重试。';
        throw Error(message);
      }
      const text = await response.text();
      if (text.length > 1000000) throw Error('模型返回内容过大。');
      let result;
      try { result = JSON.parse(text); } catch (_) { throw Error('模型返回格式无效，请重试。'); }
      if (!result || !Array.isArray(result.output)) throw Error('模型返回格式无效，请重试。');
      if (read()?.generation !== c.generation) throw Error('连接配置已变化，本次结果未采用，请重新发送。');
      return {response:result, generation:c.generation, model:c.model};
    } catch (e) {
      lastError = e.name === 'AbortError' ? '模型回复超时，请稍后重试。' : e instanceof TypeError ? '无法连接火山方舟，请检查网络后重试；账本仍可使用。' : e.message;
      verifiedGeneration = ''; throw Error(lastError);
    } finally { clearTimeout(timer); }
  }
  window.ZhenzhuWebModel = Object.freeze({request});
})();
