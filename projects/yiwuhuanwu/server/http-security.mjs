import{must}from'./errors.mjs';
export function responseSecurity(res){
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','SAMEORIGIN');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
}
export function sameOriginRequest(req,portal){
 if(!portal||!['POST','PUT','PATCH','DELETE'].includes(req.method))return;
 must(req.headers['sec-fetch-site']!=='cross-site','请从本平台页面提交操作',403);
 if(req.headers.origin){const proto=process.env.TRUST_PROXY==='1'&&req.headers['x-forwarded-proto']==='https'?'https':req.socket.encrypted?'https':'http';must(req.headers.origin===`${proto}://${req.headers.host}`,'请求来源不一致，请刷新页面后重试',403);}
}
