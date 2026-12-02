/* Accounts live in the blog service. Cookies, not browser-local credential copies, identify a session. */
(function exposeServerAuth(global) {
  'use strict';
  const AUTH_EVENT_KEY = 'fanren.blog.auth-change.v1';
  const isRecoveryCodeValid = value => typeof value === 'string' && /^[A-Z2-7]{32}$/.test(value.replace(/[\s-]/g,'').toUpperCase());
  function fail(code, message, status = 0) {
    const error = new Error(message);error.code = code;error.status = status;return error;
  }
  function announce() {
    try { global.localStorage.setItem(AUTH_EVENT_KEY, `${Date.now()}:${Math.random().toString(16).slice(2)}`); } catch (_) { /* The server cookie still determines identity. */ }
    global.dispatchEvent?.(new Event('blog:auth-change'));
  }
  async function request(endpoint, body) {
    const controller = new AbortController();
    const timeout = global.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await global.fetch(`/api/auth/${endpoint}`, {
        method: body === undefined ? 'GET' : 'POST',credentials:'same-origin',mode:'same-origin',cache:'no-store',
        headers: {'Content-Type':'application/json'},signal:controller.signal,
        ...(body === undefined ? {} : {body:JSON.stringify(body)})
      });
      let value;
      try { value = await response.json(); } catch (_) { throw fail('SERVICE_UNAVAILABLE', '账号服务暂时未能返回结果，请稍后重试。', response.status); }
      if (!response.ok) throw fail(typeof value?.code === 'string' ? value.code : 'REQUEST_FAILED', value?.message || '操作未完成，请重试。', response.status);
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw fail('RESPONSE_INVALID', '账号服务返回格式不正确，请稍后重试。');
      return value;
    } catch (error) {
      if (typeof error?.code === 'string') throw error;
      if (error?.name === 'AbortError') throw fail('SERVICE_TIMEOUT', '账号服务响应超时，请稍后重试。');
      throw fail('NETWORK_ERROR', '暂时无法连接博客账号服务，请检查连接后重试。');
    } finally { global.clearTimeout(timeout); }
  }
  function account(value) {
    if (!value || !Number.isInteger(value.id) || typeof value.username !== 'string' || typeof value.nickname !== 'string') throw fail('RESPONSE_INVALID', '账号服务返回格式不正确，请稍后重试。');
    return value;
  }
  function recovery(value) {
    account(value.account);
    if (!isRecoveryCodeValid(value.recoveryCode)) throw fail('RESPONSE_INVALID', '恢复码未能完整读取，请稍后重试。');
    return value;
  }
  async function registerWithRecovery(input = {}) { return recovery(await request('register', {username:input.username,nickname:input.nickname,password:input.password})); }
  async function login(input = {}) {
    const result = await request('login', {username:input.username,password:input.password});
    const identity = account(result.account);announce();return identity;
  }
  async function logout() { await request('logout', {});announce();return true; }
  async function getSession() {
    const result = await request('session');
    if (result.account === null) return null;
    return account(result.account);
  }
  async function peekAccount(username) {
    const current = await getSession();
    const normalized = String(username || '').replace(/[\s-]/g, '').replace(/^\+86/, '').toLowerCase();
    return current && current.username.toLowerCase() === normalized ? {username:current.username,nickname:current.nickname} : null;
  }
  async function createRecoveryCode(input = {}) { return recovery(await request('recovery-code', {username:input.username,password:input.password})); }
  async function resetPassword(input = {}) {
    const result = recovery(await request('reset-password', {username:input.username,recoveryCode:input.recoveryCode,newPassword:input.newPassword}));
    announce();return result;
  }
  global.BlogServerAuth = Object.freeze({registerWithRecovery,register:async input=>(await registerWithRecovery(input)).account,login,logout,getSession,peekAccount,createRecoveryCode,resetPassword,isRecoveryCodeValid});
})(window);
