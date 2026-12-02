(function () {
  'use strict';
  const KEY='zhenzhu.clarity-preview.relay-config.v1';
  const storage=window.ZhenzhuStorage||localStorage;
  // Deployment default contains no credentials; saved user configuration takes precedence.
  let endpoint='https://120.55.183.216';
  function normalize(value){
    const u=new URL(value);
    const local=location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname);
    if(u.username||u.password||u.search||u.hash||u.pathname!=='/'||
       (u.protocol!=='https:'&&!(local&&u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname))))throw Error('请填写 HTTPS 中转站地址，不要附带路径或账号密码。');
    return u.origin;
  }
  try{const v=JSON.parse(storage.getItem(KEY)||'null');if(v?.endpoint)endpoint=normalize(v.endpoint);}catch(_){}
  async function call(base,action,body){
    if(window.ZhenzhuNative)return window.ZhenzhuNative.request('relayRequest',{endpoint:base,action,body:body||{}});
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);
    try{
      const response=await fetch(base+(action==='health'?'/health':'/api/sync/'+action),{method:action==='health'?'GET':'POST',
        headers:action==='health'?{}:{'Content-Type':'application/json'},body:action==='health'?undefined:JSON.stringify(body),
        signal:c.signal,cache:'no-store',credentials:'omit',redirect:'error'});
      const result=await response.json();if(!response.ok)throw Error(result.error||'中转站暂时不可用。');return result;
    }catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw Error('暂时连不上中转站。账目保留在本机，恢复连接后会重试。');throw e;}
    finally{clearTimeout(timer);}
  }
  async function configure(value){
    const next=normalize(value),r=await call(next,'health');
    if(r.service!=='zhenzhu-relay'||r.protocol!==1)throw Error('这个地址不是兼容的珍猪中转站。');
    storage.setItem(KEY,JSON.stringify({endpoint:next}));endpoint=next;return next;
  }
  function request(action,body,expected){
    if(!endpoint)throw Error('请先配置中转站地址。');
    if(expected!==endpoint)throw Error('当前中转站与配对地址不同，请先解除旧配对。');
    return call(endpoint,action,body);
  }
  window.ZhenzhuRelay={endpoint:()=>endpoint,normalize,configure,request};
}());
