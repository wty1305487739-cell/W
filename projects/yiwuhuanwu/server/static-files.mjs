import {readFileSync,statSync} from 'node:fs';
import {extname} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';

const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
const cache=new Map();let cachedBytes=0;
const limit=32*1024*1024;
function representation(file,stat){
  const signature=`${stat.size}:${stat.mtimeMs}:${stat.ctimeMs}`,prior=cache.get(file);
  if(prior?.signature===signature){cache.delete(file);cache.set(file,prior);return prior;}
  if(prior){cachedBytes-=prior.size;cache.delete(file);}
  const raw=readFileSync(file),compressible=/\.(html|js|css|svg)$/.test(file)&&raw.length>=512;
  const variants={identity:raw};
  if(compressible){variants.gzip=gzipSync(raw,{level:6});variants.br=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:4}});}
  const etags=Object.fromEntries(Object.entries(variants).map(([encoding,bytes])=>[encoding,`"${createHash('sha256').update(bytes).digest('hex').slice(0,24)}"`]));
  const record={signature,variants,etags,compressible,size:Object.values(variants).reduce((n,b)=>n+b.length,0)};
  if(record.size<=limit){while(cache.size&&(cachedBytes+record.size>limit)){const key=cache.keys().next().value;cachedBytes-=cache.get(key).size;cache.delete(key);}cache.set(file,record);cachedBytes+=record.size;}
  return record;
}
function selectEncoding(header,variants){
  const accepted=new Map(String(header||'').toLowerCase().split(',').map(part=>{const [name,...params]=part.trim().split(';');const quality=params.find(p=>p.trim().startsWith('q='));return[name,quality?Number(quality.trim().slice(2)):1];}));
  return ['br','gzip'].filter(name=>variants[name]&&(accepted.get(name)??accepted.get('*')??0)>0).sort((a,b)=>(accepted.get(b)??accepted.get('*')??0)-(accepted.get(a)??accepted.get('*')??0))[0]||'identity';
}
export function serveStatic(req,res,file,{privateFile=false,requestPath=''}={}){
  const stat=statSync(file);if(!stat.isFile())return false;
  const record=representation(file,stat),encoding=selectEncoding(req.headers['accept-encoding'],record.variants),bytes=record.variants[encoding],etag=record.etags[encoding];
  const immutable=/^\/app-ui\/assets\/.+-[\w-]{8,}\.(?:js|css)$/.test(requestPath)||/^\/assets\/(?:reference-crops|brand)\/.+-[a-f0-9]{12}\.(?:webp|png|svg)$/.test(requestPath);
  const headers={'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':privateFile?'private, no-store':immutable?'public, max-age=31536000, immutable':'no-cache','ETag':etag,'Last-Modified':stat.mtime.toUTCString()};
  if(record.compressible)headers.Vary='Accept-Encoding';
  if(encoding!=='identity')headers['Content-Encoding']=encoding;
  const matches=String(req.headers['if-none-match']||'').split(',').some(value=>value.trim()==='*'||value.trim().replace(/^W\//,'')===etag);
  const since=!req.headers['if-none-match']&&Date.parse(req.headers['if-modified-since']||'');
  if(!privateFile&&(req.method==='GET'||req.method==='HEAD')&&(matches||Number.isFinite(since)&&Math.floor(stat.mtimeMs/1000)<=Math.floor(since/1000))){res.writeHead(304,headers);res.end();return true;}
  res.writeHead(200,{...headers,'Content-Length':bytes.length});res.end(req.method==='HEAD'?undefined:bytes);return true;
}
