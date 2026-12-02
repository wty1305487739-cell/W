import { randomBytes,sign,verify,createDecipheriv,publicEncrypt,constants } from 'node:crypto';
import {alipayProvider} from './alipay.mjs';
import { readFileSync } from 'node:fs';
import { BusinessError,must } from './service.mjs';

export function providers(env=process.env, transport=fetch) {
  const alipay=alipayProvider(env,transport);
  const read = name => env[name] ? readFileSync(env[name],'utf8') : '';
  const enabled = name => env[name]==='1';
  const configured = () => !!(env.WECHAT_MCH_ID&&env.WECHAT_APP_ID&&env.WECHAT_SERIAL&&env.WECHAT_PRIVATE_KEY_FILE&&env.WECHAT_PLATFORM_KEY_FILE&&env.WECHAT_PLATFORM_KEY_ID&&env.WECHAT_API_V3_KEY&&env.PUBLIC_ORIGIN);
  const capabilities=()=>({bank:true,alipay_withdrawal:alipay.available(),wechat_payment:enabled('WECHAT_PAY_ENABLED')&&configured(),wechat_withdrawal:enabled('WECHAT_TRANSFER_ENABLED')&&configured()&&!!env.WECHAT_TRANSFER_SCENE&&!!env.WECHAT_TRANSFER_REPORT,realname:!!(env.REALNAME_GATEWAY_URL&&env.REALNAME_GATEWAY_TOKEN),wechat_merchant_bind:!!(env.WECHAT_APP_ID&&env.WECHAT_APP_SECRET&&env.MERCHANT_PUBLIC_ORIGIN),wechat_login:!!(env.WECHAT_APP_ID&&env.WECHAT_APP_SECRET&&env.PUBLIC_ORIGIN)});
  async function json(url,options={}) {
    const r=await transport(url,{...options,signal:AbortSignal.timeout(15000)});
    const result=await r.json();
    if(!r.ok)throw new BusinessError(result.message||result.error||'外部服务返回失败',502);
    return result;
  }
  function authorization(method,path,text) {
    const timestamp=String(Math.floor(Date.now()/1000)),nonce=randomBytes(16).toString('hex');
    const signature=sign('RSA-SHA256',Buffer.from(`${method}\n${path}\n${timestamp}\n${nonce}\n${text}\n`),read('WECHAT_PRIVATE_KEY_FILE')).toString('base64');
    return `WECHATPAY2-SHA256-RSA2048 mchid="${env.WECHAT_MCH_ID}",nonce_str="${nonce}",timestamp="${timestamp}",serial_no="${env.WECHAT_SERIAL}",signature="${signature}"`;
  }
  async function wechat(method,path,data) {
    must(configured(),'微信商户配置尚未完成',503);
    const text=data?JSON.stringify(data):'';
    const r=await transport(`https://api.mch.weixin.qq.com${path}`,{method,headers:{Accept:'application/json','Content-Type':'application/json',Authorization:authorization(method,path,text),'Wechatpay-Serial':env.WECHAT_PLATFORM_KEY_ID},body:text||undefined,signal:AbortSignal.timeout(15000)});
    const response=await r.text();
    if(response){const signature=r.headers.get('Wechatpay-Signature'),timestamp=r.headers.get('Wechatpay-Timestamp'),nonce=r.headers.get('Wechatpay-Nonce'),serial=r.headers.get('Wechatpay-Serial');must(signature&&serial===env.WECHAT_PLATFORM_KEY_ID&&verify('RSA-SHA256',Buffer.from(`${timestamp}\n${nonce}\n${response}\n`),read('WECHAT_PLATFORM_KEY_FILE'),Buffer.from(signature,'base64')),'微信响应签名不一致，请核对渠道结果',502);}
    let result={};try{result=response?JSON.parse(response):{};}catch{throw new BusinessError('微信渠道结果无法解析，请查单核对',502);}
    if(!r.ok)throw new BusinessError(result.message||'微信渠道请求失败',502);
    return result;
  }
  function notification(headers,raw) {
    const signature=headers['wechatpay-signature'],timestamp=headers['wechatpay-timestamp'],nonce=headers['wechatpay-nonce'];
    must(headers['wechatpay-serial']===env.WECHAT_PLATFORM_KEY_ID&&signature&&Math.abs(Date.now()/1000-Number(timestamp))<300,'渠道通知凭据不正确',401);
    must(verify('RSA-SHA256',Buffer.from(`${timestamp}\n${nonce}\n${raw}\n`),read('WECHAT_PLATFORM_KEY_FILE'),Buffer.from(signature,'base64')),'渠道通知验签失败',401);
    const resource=JSON.parse(raw).resource,ciphertext=Buffer.from(resource.ciphertext,'base64');
    const cipher=createDecipheriv('aes-256-gcm',Buffer.from(env.WECHAT_API_V3_KEY),Buffer.from(resource.nonce));
    cipher.setAAD(Buffer.from(resource.associated_data||''));cipher.setAuthTag(ciphertext.subarray(-16));
    return JSON.parse(Buffer.concat([cipher.update(ciphertext.subarray(0,-16)),cipher.final()]).toString('utf8'));
  }
  async function createPayment(order,{openid,ip='127.0.0.1'}={}) {
    must(capabilities().wechat_payment,'微信支付暂未开通',503);
    const base={appid:env.WECHAT_APP_ID,mchid:env.WECHAT_MCH_ID,description:order.title.slice(0,100),out_trade_no:order.payment_ref,notify_url:`${env.PUBLIC_ORIGIN}/api/payments/notify`,amount:{total:order.shipping+order.service,currency:'CNY'}};
    if(openid){const r=await wechat('POST','/v3/pay/transactions/jsapi',{...base,payer:{openid}});const timeStamp=String(Math.floor(Date.now()/1000)),nonceStr=randomBytes(16).toString('hex'),pkg=`prepay_id=${r.prepay_id}`;return{kind:'jsapi',appId:env.WECHAT_APP_ID,timeStamp,nonceStr,package:pkg,signType:'RSA',paySign:sign('RSA-SHA256',Buffer.from(`${env.WECHAT_APP_ID}\n${timeStamp}\n${nonceStr}\n${pkg}\n`),read('WECHAT_PRIVATE_KEY_FILE')).toString('base64')};}
    const r=await wechat('POST','/v3/pay/transactions/h5',{...base,scene_info:{payer_client_ip:ip,h5_info:{type:'Wap'}}});
    return{kind:'h5',url:`${r.h5_url}&redirect_url=${encodeURIComponent(`${env.PUBLIC_ORIGIN}/client#orders`)}`};
  }
  const paymentStatus=order=>wechat('GET',`/v3/pay/transactions/out-trade-no/${encodeURIComponent(order.payment_ref)}?mchid=${encodeURIComponent(env.WECHAT_MCH_ID)}`);
  const closePayment=order=>wechat('POST',`/v3/pay/transactions/out-trade-no/${encodeURIComponent(order.payment_ref)}/close`,{mchid:env.WECHAT_MCH_ID});
  const refund=(order,r)=>wechat('POST','/v3/refund/domestic/refunds',{out_trade_no:order.payment_ref,out_refund_no:`YWR${r.id}`,reason:r.reason.slice(0,80),notify_url:`${env.PUBLIC_ORIGIN}/api/refunds/notify`,amount:{refund:r.shipping+r.service,total:order.shipping+order.service,currency:'CNY'}});
  const refundStatus=r=>wechat('GET',`/v3/refund/domestic/refunds/YWR${r.id}`);
  async function transfer(w,openid,name='') {
    must(capabilities().wechat_withdrawal,'微信零钱包提现暂未开通',503);
    const data={appid:env.WECHAT_APP_ID,out_bill_no:`YWW${w.id}`,transfer_scene_id:env.WECHAT_TRANSFER_SCENE,openid,transfer_amount:w.amount,transfer_remark:'平台现金提现',notify_url:`${env.PUBLIC_ORIGIN}/api/withdrawals/notify`};
    if(name)data.user_name=publicEncrypt({key:read('WECHAT_PLATFORM_KEY_FILE'),padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha1'},Buffer.from(name)).toString('base64');
    if(env.WECHAT_TRANSFER_REPORT)data.transfer_scene_report_infos=JSON.parse(env.WECHAT_TRANSFER_REPORT);
    return wechat('POST','/v3/fund-app/mch-transfer/transfer-bills',data);
  }
  const transferStatus=w=>wechat('GET',`/v3/fund-app/mch-transfer/transfer-bills/out-bill-no/YWW${w.id}`);
  async function gateway(kind,payload) {
    must(kind==='realname'&&capabilities().realname,'实名核验服务暂未开通',503);
    return json(env.REALNAME_GATEWAY_URL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${env.REALNAME_GATEWAY_TOKEN}`},body:JSON.stringify(payload)});
  }
  function oauthUrl(state,portal='client') {must(capabilities()[portal==='merchant'?'wechat_merchant_bind':'wechat_login'],'微信授权暂未开通',503);const origin=portal==='merchant'?env.MERCHANT_PUBLIC_ORIGIN:env.PUBLIC_ORIGIN;return `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${encodeURIComponent(env.WECHAT_APP_ID)}&redirect_uri=${encodeURIComponent(`${origin.replace(/\/$/,'')}/api/${portal}/auth/wechat/callback`)}&response_type=code&scope=snsapi_base&state=${state}#wechat_redirect`;}
  const oauthIdentity=code=>json(`https://api.weixin.qq.com/sns/oauth2/access_token?appid=${encodeURIComponent(env.WECHAT_APP_ID)}&secret=${encodeURIComponent(env.WECHAT_APP_SECRET)}&code=${encodeURIComponent(code)}&grant_type=authorization_code`);
  return{alipayTransfer:alipay.transfer,alipayTransferStatus:alipay.query,capabilities,createPayment,paymentStatus,closePayment,refund,refundStatus,transfer,transferStatus,notification,gateway,oauthUrl,oauthIdentity,appid:env.WECHAT_APP_ID,mchid:env.WECHAT_MCH_ID};
}
