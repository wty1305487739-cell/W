'use strict';
const CACHE='zhenzhu-web-offline-e4e9c66b0fe6';
const FILES=['manifest.webmanifest','icons/app-icon.png','web-model.js','web-app.js','../ai-contract.js','../web-adaptive.js','../web-api.js','cloud-relay.js','clarity.css','clarity-ui.js','mobile-fit.css','vendor/selected-pig/first-picture.webp','custom-categories.js','custom-categories.css','settings-pages.js','settings-pages.css','assets-v2/watercolor-counter-seamless.png','cute-icons.js','airy-chat.css','market-icons.js','soft-select.js','soft-controls.css','vendor/fluent/leaf.svg','vendor/fluent/shopping.svg','vendor/fluent/refund.svg','vendor/fluent/bank.svg','vendor/fluent/food.svg','vendor/fluent/wallet.svg','vendor/fluent/ledger.svg','vendor/fluent/salary.svg','vendor/fluent/home.svg','vendor/fluent/settings.svg','vendor/fluent/transport.svg','vendor/fluent/family.svg','vendor/fluent/homeBill.svg','playful.css','playful-icons.js','index.html','preview.css','upgrade.css','finance-pages.css','audit.css','interface.css','sync.css','ledger-assistant.css','ledger-assistant.js','paper-grain.svg','vendor/zhenzhu-kai-subset.ttf','vendor/rough-4.6.6.js','vendor/qrcode.min.js','../avatar.js','../motion.js','illustrations.js','accounts-demo.js','bank-scene-v2.js','ledger-stats.js','sync-engine.js','preview-store.js','entry-sheet.js','local-settings.js','device-sync.js','sync-ui.js','offline.js','preview.js','assets-v2/watercolor-counter-empty.png','assets-v2/concierge-watercolor.png','assets-v2/watercolor-entry-first.png','assets-v2/original-entry-watercolor.mp4'];
const urls=FILES.map(path=>new URL(path,self.location.href).href),allowed=new Set(urls);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Fetch complete assets (including the original movie). A partial install is
  // never reported as offline-ready, and the previous cache remains available.
  for(const url of urls){const response=await fetch(new Request(url,{cache:'reload'}));if(!response.ok)throw new Error('offline asset unavailable');await cache.put(url,response);}
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('zhenzhu-web-offline-')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data?.kind==='offline-status')event.waitUntil((async()=>{const cache=await caches.open(CACHE);const ready=(await Promise.all(urls.map(url=>cache.match(url)))).every(Boolean);event.ports[0]?.postMessage({ready});})());});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
  url.search='';url.hash='';
  if(req.mode==='navigate'&&url.pathname===new URL('./',self.location.href).pathname)url.pathname+='index.html';
  if(!allowed.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE),cached=await cache.match(url.href);
    if(!cached)return fetch(req);
    const range=req.headers.get('Range');
    if(range&&url.pathname.endsWith('.mp4')){
      const blob=await cached.blob(),match=/^bytes=(\d+)-(\d*)$/.exec(range);
      if(!match)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
      const start=Number(match[1]),end=Math.min(match[2]?Number(match[2]):blob.size-1,blob.size-1);
      if(start>end||start>=blob.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
      return new Response(blob.slice(start,end+1,'video/mp4'),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${start}-${end}/${blob.size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
    }
    return cached;
  })());
});
