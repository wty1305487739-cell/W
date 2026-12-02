/* Show a loader only when a pending content request takes longer than 700 ms. */
(function (scope) {
  'use strict';
  function createDeferredLoading({show,hide,schedule=setTimeout,cancel=clearTimeout,delay=700}) {
    let timer=null, active=null;
    function finish(token) {
      if(token!==undefined && token!==active)return;
      active=null;if(timer!==null)cancel(timer);timer=null;hide();
    }
    function start(token) {
      finish();active=token;
      timer=schedule(()=>{timer=null;if(active===token)show();},delay);
    }
    return {start,finish};
  }
  if(typeof module==='object' && module.exports){module.exports={createDeferredLoading};return;}
  const panel=document.createElement('div');panel.className='jade-route-portal';panel.hidden=true;
  panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');
  panel.innerHTML='<span class="portal-rings" aria-hidden="true"><i></i><i></i><i></i><b></b></span><p>内容加载中，请稍候…</p>';
  document.body.append(panel);
  const loader=createDeferredLoading({show:()=>{panel.hidden=false;},hide:()=>{panel.hidden=true;}});
  document.addEventListener('demo:before-render',event=>loader.start(event.detail.token));
  document.addEventListener('demo:route-settled',event=>loader.finish(event.detail.token));
  window.addEventListener('pagehide',()=>loader.finish());
})(typeof window==='object'?window:this);
