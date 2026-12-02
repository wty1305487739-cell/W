(function () {
  'use strict';
  let ready=false,notice='';
  function update(){document.querySelectorAll('[data-offline-label]').forEach(el=>el.textContent=navigator.onLine===false?'外网离线 · 账本可用':notice);const node=document.getElementById('offline-resource-status');if(node)node.textContent=ready?'离线页面、插画和入场动画已保存。':notice||'正在准备离线资源…';}
  async function register(){
    if(!('serviceWorker' in navigator)){notice='此浏览器暂不支持离线页面';update();return;}
    try{await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});const registration=await navigator.serviceWorker.ready;const channel=new MessageChannel();channel.port1.onmessage=e=>{ready=e.data?.ready===true;update();};registration.active?.postMessage({kind:'offline-status'},[channel.port2]);}
    catch(_){notice='离线资源未准备完成，请保留页面并检查本机空间';update();}
  }
  addEventListener('online',update);addEventListener('offline',update);
  document.addEventListener('DOMContentLoaded',()=>{register();const view=document.getElementById('view');if(view)new MutationObserver(update).observe(view,{childList:true});});
}());
