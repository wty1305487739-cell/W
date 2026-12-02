import {sign,verify} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {BusinessError,must} from './service.mjs';

// Alipay signs the original response object, including its JSON escapes.
function signedResponse(raw,node){
  const match=new RegExp(`"${node}"\\s*:\\s*`).exec(raw);must(match,'支付宝响应缺少业务结果',502);
  const start=match.index+match[0].length;must(raw[start]==='{','支付宝业务结果格式不正确',502);
  let depth=0,quoted=false,escaped=false;
  for(let i=start;i<raw.length;i++){
    const c=raw[i];
    if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;}
    else if(c==='"')quoted=true;
    else if(c==='{')depth++;
    else if(c==='}'&&--depth===0)return raw.slice(start,i+1);
  }
  throw new BusinessError('支付宝业务结果未完整返回，请查单核对',502);
}
export function alipayProvider(env,transport){
  const available=()=>env.ALIPAY_TRANSFER_ENABLED==='1'&&!!(env.ALIPAY_APP_ID&&env.ALIPAY_PRIVATE_KEY_FILE&&env.ALIPAY_PUBLIC_KEY_FILE&&env.ALIPAY_TRANSFER_SCENE_NAME&&env.ALIPAY_TRANSFER_REPORT);
  const read=name=>readFileSync(env[name],'utf8');
  async function call(method,biz){
    must(available(),'支付宝提现暂未开通',503);
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
    const params={app_id:env.ALIPAY_APP_ID,method,format:'JSON',charset:'utf-8',sign_type:'RSA2',timestamp:`${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`,version:'1.0',biz_content:JSON.stringify(biz)};
    const content=Object.keys(params).sort().map(k=>`${k}=${params[k]}`).join('&');
    params.sign=sign('RSA-SHA256',Buffer.from(content),read('ALIPAY_PRIVATE_KEY_FILE')).toString('base64');
    const response=await transport(env.ALIPAY_GATEWAY_URL||'https://openapi.alipay.com/gateway.do',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=utf-8'},body:new URLSearchParams(params).toString(),signal:AbortSignal.timeout(15000)});
    const raw=await response.text();let envelope;
    try{envelope=JSON.parse(raw);}catch{throw new BusinessError('支付宝渠道结果无法解析，请查询原单',502);}
    const node=method.replaceAll('.','_')+'_response',payload=signedResponse(raw,node);
    must(envelope.sign&&verify('RSA-SHA256',Buffer.from(payload),read('ALIPAY_PUBLIC_KEY_FILE'),Buffer.from(envelope.sign,'base64')),'支付宝返回验签失败，请查询原单',502);
    must(response.ok,'支付宝渠道请求未完成，请查询原单',502);
    const result=envelope[node];
    // Business rejection without a final transfer state is reconciled by query, never called paid.
    if(result.code!=='10000')throw new BusinessError(`支付宝未确认付款：${result.sub_code||result.code} ${result.sub_msg||result.msg||''}`,502);
    return result;
  }
  async function transfer(w,recipient){
    const report=JSON.parse(env.ALIPAY_TRANSFER_REPORT||'[]');must(Array.isArray(report)&&report.length,'请先配置支付宝获批转账场景资料',503);
    return call('alipay.fund.trans.uni.transfer',{out_biz_no:`YWA${w.id}`,trans_amount:(w.amount/100).toFixed(2),product_code:'TRANS_ACCOUNT_NO_PWD',biz_scene:'DIRECT_TRANSFER',order_title:'平台现金提现',remark:'平台现金提现',payee_info:{identity:recipient.account,identity_type:'ALIPAY_LOGON_ID',name:recipient.name},transfer_scene_name:env.ALIPAY_TRANSFER_SCENE_NAME,transfer_scene_report_infos:report});
  }
  const query=w=>call('alipay.fund.trans.common.query',{out_biz_no:`YWA${w.id}`,product_code:'TRANS_ACCOUNT_NO_PWD',biz_scene:'DIRECT_TRANSFER'});
  return{available,transfer,query};
}
