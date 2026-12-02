import {must} from './service.mjs';
import {experience} from './experience.mjs';
import {incomeSummary} from './income-summary.mjs';

export function directSales(s,provider){
  async function route({path,method,u,data,q,send,portal}){
    if(!path.startsWith('/api/selling/'))return false;
    must(portal==='client','请在客户端管理个人出让',403);must(u,'请先登录',401);
    const m=path.match(/^\/api\/selling\/products(?:\/(\d+)(\/status)?)?$/);
    if(m){
      if(method==='GET'&&!m[1])send(s.products(u,{...q,manage:true,personal:true}));
      else if(method==='POST')send(m[2]?s.productStatus(u,Number(m[1]),data.action,{personal:true}):s.saveProduct(u,data,Number(m[1])||undefined,{personal:true}));
      else return false;return true;
    }
    if(method!=='GET')return false;
    if(path==='/api/selling/orders'){send(experience(s,provider).orderList(u,{...q,manage:'1',personal:true}));return true;}
    if(path==='/api/selling/refunds'){
      send(s.all("SELECT r.*,o.title FROM refunds r JOIN orders o ON o.id=r.order_id JOIN products p ON p.id=o.product_id WHERE o.seller_id=? AND p.kind='personal' ORDER BY r.id DESC LIMIT ? OFFSET ?",u.id,s.page(q).limit,s.page(q).offset));return true;
    }
    if(path==='/api/selling/income'){
      const where="seller_id=? AND product_id IN (SELECT id FROM products WHERE seller_id=? AND kind='personal')",args=[u.id,u.id];
      send({summary:incomeSummary(s,where,args),orders:s.all(`SELECT id,title,status,goods,shipping,refunded_goods,refunded_shipping,goods_settled,shipping_settled,settled_at,created_at FROM orders WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,...args,s.page(q).limit,s.page(q).offset)});return true;
    }
    return false;
  }
  return{route};
}
