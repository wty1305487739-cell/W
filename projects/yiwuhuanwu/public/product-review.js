// 复用现有审核权限和事务；审核时只读核对提交内容。
export function productReviewUI({portal,api,state,esc,money,date,select,dialog}){
  async function open(id){
    const p=await api(`/admin/directory/products/${id}`);
    if(p.status!=='pending'&&!p.pending_edit)throw new Error('该商品已处理或申请已撤回，请刷新列表');
    const proposed=p.pending_edit?{...p,...JSON.parse(p.pending_edit)}:p;
    const source=p.kind==='personal'?'个人出让':p.seller_id===1?'平台自营':'商家商品';
    const card=(r,title)=>`<section class="product-review-version"><h3>${title}</h3>${r.image?`<img src="${esc(r.image)}" alt="${esc(r.title)}商品照片">`:'<p class="hint">未上传商品图片</p>'}<dl><dt>商品名称</dt><dd>${esc(r.title)}</dd><dt>商品分类</dt><dd>${esc(state.boot.categories.find(c=>c.id===Number(r.category_id))?.name||'未找到分类')}</dd><dt>成色</dt><dd>${esc(r.condition||'未填写')}</dd><dt>易货额单价</dt><dd>${money(r.price)} 易货额 / 件</dd><dt>现金运费</dt><dd>¥${money(r.shipping)} / 件</dd><dt>当前库存</dt><dd>${p.stock} 件</dd></dl><h4>完整商品说明</h4><p class="product-review-description">${esc(r.description||'未填写')}</p></section>`;
    dialog(`商品合规审核 #${p.id}`,`<input type="hidden" name="id" value="${p.id}"><input type="hidden" name="review_version" value="${p.review_version}"><p class="notice">${source} · 销售方 ${esc(p.seller_name)}。请核对名称、图片、说明及价格是否符合平台要求。</p>${p.review_note?`<p>上次审核说明：${esc(p.review_note)}</p>`:''}${p.reviewed_at?`<p class="hint">上次审核：${date(p.reviewed_at)} · 人员 #${p.reviewed_by}</p>`:''}<div class="product-review-versions">${p.pending_edit?card(p,'原在售资料'):''}${card(proposed,p.pending_edit?'本次待审修改':'本次上架申请')}</div>${p.pending_edit?'<p class="hint">本次只审核待审资料。通过后替换原版本；驳回后原版本继续在售，修改资料会保留供卖家修正重提。库存以当前实际库存为准。</p>':''}${select('审核结论','action',[['approve','通过并上架'],['reject','驳回，修改后重提']],'approve')}<label>审核说明（驳回必填）<textarea name="note" rows="3" maxlength="500" placeholder="请写明具体不符合要求的内容和修改建议"></textarea></label>`,'product-review');
    document.querySelector('#dialog [type=submit]').textContent='提交审核结果';
  }
  async function click(action,id){if(portal!=='erp'||action!=='review-product')return false;await open(id);return true;}
  async function submit(type,data){
    if(portal!=='erp'||type!=='product-review')return false;
    if(data.action==='reject'&&String(data.note||'').trim().length<2)throw new Error('请填写具体驳回原因（至少2字）');
    await api(`/admin/products/${data.id}/review`,{action:data.action,note:data.note,review_version:data.review_version});
    return {message:data.action==='approve'?'审核通过，商品已上架':'已驳回，原因已通知发布者'};
  }
  return {open,click,submit};
}
