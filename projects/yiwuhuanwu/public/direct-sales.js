import {productModeration,moderationLabel} from './product-moderation.js';
import {productDraftValues} from './product-publish.js';
import {productVisual} from './product-visual.js';
export function directSalesUI(c){
  const{api,listApi,state,esc,money,date,btn,heading,badge,empty,drafts,load,portal,design}=c;
  const tabs=view=>`<nav class="direct-sales-nav" aria-label="我的出让"><a href="#direct-products" ${view==='direct-products'?'aria-current="page"':''}>我的商品</a><a href="#direct-orders" ${view==='direct-orders'?'aria-current="page"':''}>卖出订单</a><a href="#direct-refunds" ${view==='direct-refunds'?'aria-current="page"':''}>售后</a><a href="#direct-income" ${view==='direct-income'?'aria-current="page"':''}>收入</a></nav>`;
  async function render(view){
    if(portal!=='client'||!['direct-products','direct-orders','direct-refunds','direct-income'].includes(view))return null;
    if(!state.boot.user)return `${heading('我的出让')}<p>登录后管理出让商品和订单。</p>${btn('登录','login','','primary')}`;
    const prefix=tabs(view);
    if(view==='direct-products'){
      const rows=await listApi('/selling/products');state.personalProducts=rows;
      return `${prefix}${heading('我的出让商品','平台审核后上架，由你发货并处理售后','<a class="primary" href="#direct-publish">发布商品</a>')}<div class="direct-product-list">${rows.map(p=>`<article class="card"><div class="direct-product-main">${productVisual(p,esc)}<div><h2>${esc(p.title)}</h2>${badge(p.pending_edit?'pending_edit':moderationLabel(p)||p.status)}<p>${money(p.price)} 易货额/件 · 运费 ¥${money(p.shipping)}<br>剩余 ${p.stock} 件${p.review_note?'<br>'+esc(p.review_note):''}</p></div></div>${productModeration(p,esc)}<div class="actions">${btn('编辑商品','direct-edit',p.id)}${p.status==='on'?btn('下架商品','direct-off',p.id):''}${p.status==='pending'||p.pending_edit?btn(p.pending_edit?'撤回修改':'取消上架申请','direct-withdraw',p.id):''}</div></article>`).join('')||empty('还没有出让商品，发布后可在这里编辑或下架。')}</div>`;
    }
    if(view==='direct-orders'){
      const status=state.directOrderStatus||'',rows=await listApi(`/selling/orders?status=${status}`);state.orders=rows;
      return `${prefix}${heading('卖出订单','待发货订单可登记物流，收货后按订单规则结算')}<div class="design-tabs">${[['','全部'],['paid','待发货'],['shipped','待收货'],['completed','已完成'],['after_sale','售后中']].map(([s,t])=>`<button class="${s===status?'active':''}" data-action="direct-order-status" data-id="${s}">${t}</button>`).join('')}</div>${rows.map(o=>design.orderCard(o,true)).join('')||empty('暂无符合条件的卖出订单')}`;
    }
    if(view==='direct-refunds'){
      const rows=await listApi('/selling/refunds');state.refunds=rows;
      return `${prefix}${heading('出让售后','处理本人售出商品的退款和退货')} ${rows.map(r=>`<article class="card"><div class="card-title"><h3>${esc(r.title)} · 退款 #${r.id}</h3>${badge(r.status)}</div><p>订单 #${r.order_id} · ${esc(r.reason)}<br>货款 ${money(r.goods)} 易货额 · 运费 ¥${money(r.shipping)} · 服务费 ¥${money(r.service)}<br>${esc(r.note)}${r.return_logistics?'<br>退货物流：'+esc(r.return_logistics):''}</p><div class="actions">${['requested','awaiting_return','return_shipped','processing'].includes(r.status)?btn(['awaiting_return','return_shipped'].includes(r.status)?'验收并退款':'通过申请','approve-refund',r.id,'primary')+btn('驳回','reject-refund',r.id):''}${btn('详情','refund-details',r.order_id)}</div></article>`).join('')||empty('暂无出让售后记录')}`;
    }
    const r=await api(`/selling/income?limit=21&offset=${state.offsets[view]||0}`);state.pageHasNext=r.orders.length>20;
    return `${prefix}${heading('出让收入','货款结算为易货额，运费结算到现金钱包')}<div class="stats">${[['settled_credit','已结算易货额'],['pending_credit','待结算易货额'],['settled_cash','已结算现金运费'],['pending_cash','待结算现金运费']].map(([k,t])=>`<div class="stat"><small>${t}</small><strong>${money(r.summary[k])}${k.endsWith('cash')?' 元':''}</strong></div>`).join('')}</div>${r.orders.slice(0,20).map(o=>`<article class="card"><h3>#${o.id} ${esc(o.title)}</h3>${badge(o.status)}<p>净货款 ${money(o.goods-o.refunded_goods)} 易货额 · 净运费 ¥${money(o.shipping-o.refunded_shipping)}<br>已结算 ${money(o.goods_settled)} 易货额 / ¥${money(o.shipping_settled)}<br>${date(o.created_at)}</p></article>`).join('')}`;
  }
  async function click(action,id){
    if(!action.startsWith('direct-'))return false;
    if(action==='direct-edit'){const p=state.personalProducts.find(x=>x.id==id);if(p){drafts.seed('product',p.id,productDraftValues(p));location.hash=`direct-publish/${p.id}`;}return true;}
    if(action==='direct-off'||action==='direct-withdraw'){await api(`/selling/products/${id}/status`,{action:action==='direct-off'?'off':'withdraw'});await load();return true;}
    if(action==='direct-order-status'){state.directOrderStatus=id;state.offsets['direct-orders']=0;await load();return true;}
    return false;
  }
  return{render,click};
}
