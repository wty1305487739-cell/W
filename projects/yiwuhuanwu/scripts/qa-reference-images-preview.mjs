// Local Computer Use comparison only: in-memory demo, no real DB, jobs or deployment.
import {createApplication} from '../server/index.mjs';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),dir=mkdtempSync(join(tmpdir(),'yiwu-reference-images-'));
const app=createApplication({database:':memory:',dataKeyPath:join(dir,'key'),uploadsRoot:join(dir,'uploads'),demo:true,jobs:false});
const handler=app.server.listeners('request')[0],catalogue=JSON.parse(readFileSync(join(root,'scripts/reference-image-crops.json'),'utf8'));
const queue=[],bytesPerSecond=375000; // 3,000,000 bits/s shared by all reference-image responses.
const limiter=setInterval(()=>{let budget=bytesPerSecond/50;while(budget>0&&queue.length){const item=queue.shift();if(item.res.destroyed)continue;const count=Math.min(budget,item.bytes.length-item.offset);item.res.write(item.bytes.subarray(item.offset,item.offset+count));item.offset+=count;budget-=count;if(item.offset===item.bytes.length)item.res.end();else queue.push(item);}},20);
const audit=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>参考图本地加载核对</title><style>body{margin:20px;background:#f5f6fa;font:14px system-ui;color:#262626}header{max-width:1000px;margin:auto}nav{display:flex;gap:14px;flex-wrap:wrap;margin:12px 0}iframe{display:block;width:390px;height:844px;max-width:100%;margin:20px auto;border:0;border-radius:24px;background:white}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 monospace;background:white;padding:14px;border-radius:12px}#ready{color:#23604e}</style><header><h1>参考图本地加载核对</h1><p>仅参考图共享3 Mbps限速，缓存关闭；其他资源不在此限速范围。内存虚构资料，不访问业务数据库。</p><nav><a href="/_image-audit?view=home">实际首页</a><a href="/_image-audit?view=pair">首页两张参考图</a><a href="/_image-audit?view=gallery">全部12个区域</a></nav><strong id="ready" hidden>测量完成</strong><pre id="metrics">等待图片加载…</pre></header><iframe id="image-test-frame" title="隔离图片核对"></iframe><script>
const mode=new URLSearchParams(location.search).get('view')||'home',frame=document.querySelector('iframe');frame.src=mode==='home'?'/client#market':'/_reference-gallery?set='+mode;
let previous='',done=false;setInterval(()=>{try{const d=frame.contentDocument,w=frame.contentWindow;if(!d)return;const route=w.location.href;if(route!==previous){previous=route;done=false;document.querySelector('#ready').hidden=true;}if(done)return;const expected=[...new Set([...d.querySelectorAll('svg.reference-svg image')].map(el=>new URL(el.getAttribute('href'),w.location.href).href))];if(!expected.length)return;const all=w.performance.getEntriesByType('resource'),rows=expected.map(url=>all.filter(r=>r.name===url).at(-1));if(rows.some(r=>!r))return;const report={mode,route:route.split('/').slice(3).join('/'),rate_bits_per_second:3000000,expected_images:expected.length,encoded_bytes:rows.reduce((n,r)=>n+r.encodedBodySize,0),reference_window_ms:Math.round(Math.max(...rows.map(r=>r.responseEnd))-Math.min(...rows.map(r=>r.startTime))),last_reference_from_navigation_ms:Math.round(Math.max(...rows.map(r=>r.responseEnd))),resources:rows.map(r=>({file:new URL(r.name).pathname,bytes:r.encodedBodySize,transfer_bytes:r.transferSize,duration_ms:Math.round(r.duration)}))};document.querySelector('#metrics').textContent=JSON.stringify(report,null,2);document.querySelector('#ready').hidden=false;done=true;}catch{}},100);
</script></html>`;
const gallery=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/design.css"><link rel="stylesheet" href="/v3.css"><link rel="stylesheet" href="/commerce-theme.css"><title>参考图区域核对</title><body class="commerce-theme"><main id="crops" style="padding:12px"></main><dialog id="dialog"></dialog><script type="module">
import{referencePhoto}from'/product-visual.js';import{installProductImageViewer}from'/product-image-viewer.js';
const rows=${JSON.stringify(catalogue.crops)},mode=new URLSearchParams(location.search).get('set'),selected=mode==='pair'?rows.filter(r=>['home-rice-cooker','v3-coffee'].includes(r.id)):rows,esc=t=>String(t).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
document.querySelector('main').innerHTML=selected.map(r=>'<section style="margin-bottom:16px"><h2 style="font-size:14px">'+esc(r.label)+'</h2><button class="design-enlarge" data-action="large-photo" aria-label="查看'+esc(r.label)+'">'+referencePhoto(r.source,r.rect,r.label,esc)+'</button></section>').join('');installProductImageViewer();
</script></body></html>`;
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/_image-audit'||path==='/_reference-gallery'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(path==='/_image-audit'?audit:gallery);return;}
 if(/^\/assets\/(reference-(home|detail|orders|v3|erp)\.png|reference-crops\/[a-z0-9-]+\.webp)$/.test(path)){
  const bytes=readFileSync(join(root,'public',path.slice(1)));res.writeHead(200,{'Content-Type':path.endsWith('.webp')?'image/webp':'image/png','Content-Length':bytes.length,'Cache-Control':'no-store'});queue.push({res,bytes,offset:0});return;
 }
 handler(req,res);
});
server.listen(Number(process.env.PORT||3038),'127.0.0.1',()=>console.log('本地无业务库图片核对：http://127.0.0.1:'+Number(process.env.PORT||3038)+'/_image-audit?view=home；参考图共享3 Mbps，jobs=false。'));
process.on('SIGINT',()=>{clearInterval(limiter);server.close(()=>{app.db.close();process.exit(0);});});
