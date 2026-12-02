import {productVisual} from './product-visual.js';
export function marketAcquisitionUI(c){
 const {api,state,portal,esc,money,date,icon,btn,heading,dialog,load,toast}=c;
 let tab='products',offset=0,search='',status='';
 const label=s=>({awaiting_delivery:'待交接验收',completed:'已入库结算',canceled:'已取消'}[s]||s);
 async function render(view){
  if(view==='platform-acquisitions'&&portal!=='erp'){
   if(!state.boot.user)return null;const rows=await c.listApi('/platform-acquisitions');
   return `<section class="trade-page"><header class="trade-heading"><button data-action="page-back" data-id="#wallet" aria-label="返回上一页">${icon('back')}</button><h1>平台收购记录</h1><span></span></header>${rows.map(a=>`<article class="card"><div class="card-title"><h2>${esc(a.title)}</h2><span class="badge">${label(a.status)}</span></div><p>收购编号 #M${a.id} · 数量1件</p><p class="price">${money(a.price)} 易货额</p><p>${a.status==='completed'?'平台已验收入库，易货额已到账。':a.status==='canceled'?'收购已取消，库存已释放。':'平台已占用1件库存，验收入库后结算。'}</p><p class="market-handover">${esc(a.note)}</p><small>${date(a.created_at)}</small></article>`).join('')||'<div class="empty">暂无平台收购记录</div>'}</section>`;
  }
  if(portal!=='erp'||view!=='market-acquisitions')return null;
  state.customPager=true;
  const rows=await api(tab==='products'?`/admin/market-products?search=${encodeURIComponent(search)}&limit=21&offset=${offset}`:`/admin/market-acquisitions?status=${status}&limit=20&offset=${offset}`);
  const items=tab==='products'?rows.slice(0,20):rows.items,more=tab==='products'?rows.length>20:offset+20<rows.total;state.marketBuyRows=items;
  return `<section class="market-buy-page">${heading('商城收购','选好商品，确认收购；收到实物后入库并上架自营',btn('刷新列表','reload','','secondary'))}<nav class="design-tabs" aria-label="商城收购栏目">${[['products','出售中的商品'],['records','收购记录']].map(([id,text])=>`<button data-action="market-buy-tab" data-id="${id}" class="${tab===id?'active':''}">${text}</button>`).join('')}<a href="#acquisitions">历史收购任务</a></nav>${tab==='products'?`<form class="market-buy-search" data-form="market-buy-search">${icon('search')}<input name="search" value="${esc(search)}" aria-label="搜索出售商品" placeholder="搜索出售商品"><button class="market-buy-search-submit" type="submit">搜索</button>${search?'<button type="button" class="market-buy-search-clear" data-action="market-buy-clear">清空</button>':''}</form>`:`<nav class="design-tabs" aria-label="收购状态">${[['','全部'],['awaiting_delivery','待验收'],['completed','已入库'],['canceled','已取消']].map(([id,t])=>`<button data-action="market-buy-status" data-id="${id}" class="${status===id?'active':''}">${t}</button>`).join('')}</nav>`}<div class="market-buy-grid">${items.map(a=>tab==='products'?`<article class="card market-buy-product">${productVisual(a,esc)}<h2>${esc(a.title)}</h2><small>${esc(a.seller_name)} · ${esc(a.category)}</small><p><strong>${money(a.price)}</strong> 易货额 · 可收购${a.stock}件</p><p>原商品现金运费 ¥${money(a.shipping)}</p><div class="actions">${btn('查看商品','market-buy-detail',a.id)}${c.can('acquisition_verify')&&c.can('issuance')?btn('收购1件','market-buy',a.id,'primary'):''}</div></article>`:`<article class="card"><div class="card-title"><h2>${esc(a.title)}</h2><span class="badge">${label(a.status)}</span></div><p>#M${a.id} · ${esc(a.seller_name)} · 1件</p><p>收购价 <strong>${money(a.price)} 易货额</strong></p><small>${date(a.created_at)}</small><p class="market-handover">${esc(a.note)}</p><div class="actions">${a.status==='awaiting_delivery'?`${c.can('acquisition_receive')?btn('验收入库','market-buy-receive',a.id,'primary'):''}${c.can('acquisition_verify')&&c.can('issuance')?btn('取消收购','market-buy-cancel',a.id):''}`:a.product_id?`<button class="primary" data-action="market-buy-product" data-id="${a.product_id}">查看自营商品</button>`:''}</div></article>`).join('')||`<div class="empty">${tab==='products'?'暂无可收购的在售商品。这里只显示有库存的商家或个人商品，平台自营不重复收购。':'暂无符合条件的收购记录'}</div>`}</div><div class="trade-pager">${offset?btn('上一页','market-buy-page',offset-20):''}<span>第${Math.floor(offset/20)+1}页</span>${more?btn('下一页','market-buy-page',offset+20):''}</div></section>`;
 }
 async function click(action,id){
  if(!action.startsWith('market-'))return false;
  if(action==='market-buy-clear'){search='';offset=0;await load();return true;}
  if(action==='market-buy-tab'){tab=id;offset=0;await load();return true;}
  if(action==='market-buy-status'){status=id;offset=0;await load();return true;}
  if(action==='market-buy-page'){offset=Math.max(0,Number(id));await load();return true;}
  if(action==='market-buy-product'){document.querySelector('#dialog').close();state.adminFilters||={};state.adminFilters.manage={search:'#'+id};location.hash='manage';return true;}
  const a=state.marketBuyRows?.find(p=>p.id==id);
  if(action==='market-buy-detail'&&a){dialog('出售商品资料',`${productVisual(a,esc)}<h3>${esc(a.title)}</h3><p>${esc(a.description)}</p><p>成色：${esc(a.condition||'见商品说明')}</p><p>销售方：${esc(a.seller_name)} · 库存${a.stock}件</p><p>标价${money(a.price)}易货额，现金运费¥${money(a.shipping)}</p>`);return true;}
  if(action==='market-buy'&&a){dialog('确认收购',`<input type="hidden" name="product_id" value="${a.id}"><div class="market-acquire-summary">${productVisual(a,esc)}<div><h3>${esc(a.title)}</h3><p>${esc(a.seller_name)} · 收购1件</p><small>商品标价 ${money(a.price)} 易货额 · 原运费 ¥${money(a.shipping)}</small></div></div><label class="market-acquire-price">收购价（易货额）<input type="number" name="price" aria-label="收购价（易货额）" aria-describedby="market-buy-price-help" value="${a.price/100}" min="0.01" step="0.01" inputmode="decimal" required><small id="market-buy-price-help">验收后向卖家发放此金额</small></label><details class="market-acquire-extra"><summary>交接备注（选填）</summary><label>交接备注<textarea name="note" aria-label="交接备注" maxlength="1000" placeholder="需要时填写交接地址、时间或运费安排"></textarea></label></details><p class="market-acquire-hint">确认后占用1件库存，收到实物后验收入库。运费与卖家在交接时核对。</p>`,'market-buy');document.querySelector('#dialog [type=submit]').textContent='确认收购';return true;}
  if(action==='market-buy-receive'&&a){dialog('验收入库并结算',`<input type="hidden" name="id" value="${a.id}"><p>${esc(a.title)} · 1件；向卖家结算${money(a.price)}易货额。</p><label>自营上架价（易货额）<input name="resale_price" type="number" value="${a.price/100}" min="0.01" step="0.01" required></label><label>自营现金运费（元）<input name="shipping" type="number" value="0" min="0" step="0.01" required></label><p class="hint">确认实物已收到再提交。入库后保存为下架，请在商品管理核对后上架。</p>`,'market-buy-receive');return true;}
  if(action==='market-buy-cancel'&&a){dialog('取消收购',`<input type="hidden" name="id" value="${a.id}"><label>取消原因<textarea name="reason" required minlength="2" maxlength="500"></textarea></label><p>取消后恢复原商品1件库存，不向卖家发放易货额。</p>`,'market-buy-cancel');return true;}
  return false;
 }
 async function submit(type,data,form){
  if(type==='market-buy-search'){search=String(data.search||'').trim();offset=0;await load();return true;}
  if(!['market-buy','market-buy-receive','market-buy-cancel'].includes(type))return false;
  if(type==='market-buy')await api('/admin/market-acquisitions',{...data,request_key:form.dataset.requestKey});
  else await api(`/admin/market-acquisitions/${data.id}`,{...data,action:type==='market-buy-receive'?'receive':'cancel'});
  document.querySelector('#dialog').close();tab='records';offset=0;await load();toast(type==='market-buy-receive'?'已入库结算，自营商品待上架':type==='market-buy-cancel'?'收购已取消，库存已释放':'已确认收购，等待交接验收');return true;
 }
 return{render,click,submit};
}
