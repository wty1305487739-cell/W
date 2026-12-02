export function productDraftValues(product){
  let p=product;if(p.pending_edit||p.rejected_edit){try{p={...p,...JSON.parse(p.pending_edit||p.rejected_edit)};}catch{}}
  return {id:String(p.id),title:p.title||'',category_id:String(p.category_id),price:String((p.price||0)/100),shipping:String((p.shipping||0)/100),stock:String(p.stock??1),condition:p.condition||'',emoji:p.emoji||'📦',image:p.image||'',description:p.description||'',status:p.status==='off'?'off':'on',review_note:p.review_note||''};
}
export function productPublishUI({portal,state,esc,icon,field,select,drafts,toast,api}){
  const pageForm=()=>document.querySelector('[data-product-page]');
  function render(view){
    const personal=portal==='client'&&view==='direct-publish';
    if(!personal&&(portal!=='merchant'||view!=='product-publish'))return null;
    if(personal&&!state.boot.user)return `<section class="card"><h1>个人出让</h1><p>登录后提交闲置商品，平台审核通过后上架。</p><button class="primary full" data-action="login">登录后发布</button></section>`;
    const list=personal?'direct-products':'manage';
    const source=state.routeId||'',seed=drafts.read('product',source),editing=!!source;
    const header=`<header class="offer-page-header">${!personal?`<button type="button" class="publish-page-back" data-action="page-back" data-id="#manage" aria-label="返回上一页">${icon('back')}</button>`:''}<h1>${personal?'个人出让':editing?'编辑商品':'发布商品'}</h1><a href="#${list}">${personal?'我的商品':'商品管理'}</a></header>`;
    if(editing&&!seed)return `<section class="offer-publish-page product-publish-page">${header}<div class="card"><h2>从商品管理继续编辑</h2><p>请在商品管理中选择需要编辑的商品。</p><a class="primary full" href="#${list}">前往商品管理</a></div></section>`;
    const cats=state.boot.categories,active=c=>c.enabled&&cats.find(p=>p.id===c.parent_id)?.enabled;
    const options=cats.filter(c=>c.parent_id&&(active(c)||c.id==seed?.category_id)).sort((a,b)=>(cats.find(p=>p.id===a.parent_id)?.sort||0)-(cats.find(p=>p.id===b.parent_id)?.sort||0)||a.parent_id-b.parent_id||a.sort-b.sort||a.id-b.id).map(c=>[c.id,`${cats.find(p=>p.id===c.parent_id)?.name||''} / ${c.name}${active(c)?'':'（已停用）'}`]);
    return `<section class="offer-publish-page product-publish-page">${header}<div class="offer-page-intro"><span>${icon('box')} ${personal?'用户出让 · 自行发货':'淘佰商家 · 商品发布'}</span><h2>${editing?'编辑商品信息':'发布一件好商品'}</h2><p>${personal?'商品上架后由其他用户购买，你负责发货和售后；买家收货后结算易货额货款和现金运费。':'商品款使用易货额，现金运费单独填写。'}</p></div><form data-form="product" data-product-page><input type="hidden" name="id" value="${esc(source)}"><input type="hidden" name="emoji" value="📦"><input type="hidden" name="image" value=""><input type="hidden" name="review_note" value="${esc(seed?.review_note||'')}">${seed?.review_note?`<p class="notice">审核说明：${esc(seed.review_note)}</p>`:''}<section class="offer-form-card"><h2>商品图片 <small>选填</small></h2><div id="product-photo-preview" class="offer-photo-preview"></div><label class="offer-photo-input"><input name="photo" type="file" accept="image/png,image/jpeg,image/webp" aria-label="上传商品图片"><span>${icon('plus')}<b>上传商品照片</b><small>选择相册照片或拍摄</small></span></label><button type="button" class="text-button" data-action="product-remove-photo" hidden>移除图片</button></section><section class="offer-form-card"><h2>商品信息</h2>${field('商品名称','title','text','','required placeholder="填写商品名称"')}<label>商品分类<select name="category_id" aria-label="商品分类" required><option value="">请选择商品分类</option>${options.map(([id,name])=>`<option value="${id}">${esc(name)}</option>`).join('')}</select></label>${field('成色','condition','text','','placeholder="例如：九成新，有轻微使用痕迹"')}<label>商品说明<textarea name="description" rows="5" placeholder="填写功能、使用情况和配件信息。"></textarea></label></section><section class="offer-form-card"><h2>价格与库存</h2>${field('商品价格（易货额）','price','number','','required min="0.01" step="0.01" inputmode="decimal" placeholder="填写易货额价格"')}<div class="offer-value-fields">${field('现金运费（元）','shipping','number',0,'min="0" step="0.01" inputmode="decimal" required')}${field('库存（件）','stock','number',1,'min="0" step="1" inputmode="numeric" required')}</div><p class="hint">商品价格与现金运费分别展示和结算。</p></section><section class="offer-form-card"><h2>发布状态</h2>${select('保存后状态','status',[['on',editing?'提交修改审核':'提交上架审核'],['off','保存为下架']],'on')}<p class="hint">商家与个人商品均需平台审核后上架。修改在售资料时，审核前仍展示原版本；保存为下架时不进入审核。</p></section><p class="offer-draft-note">${icon('clock')} 未提交的内容会在本浏览器暂存。</p><p class="form-error" role="alert"></p><div class="offer-page-submit"><button type="button" class="secondary" data-action="product-save-draft">保存草稿</button><button type="submit" class="primary">${editing?'保存修改':'发布商品'} ${icon('arrow')}</button></div></form></section>`;
  }
  function updatePhoto(form=pageForm()){
    if(!form?.hasAttribute('data-product-page'))return;
    const image=form.elements.image.value,preview=form.querySelector('#product-photo-preview');
    preview.innerHTML=image?`<img src="${esc(image)}" alt="商品照片预览">`:'';preview.hidden=!image;
    form.querySelector('[data-action=product-remove-photo]').hidden=!image;
    form.querySelector('.offer-photo-input b').textContent=image?'更换商品照片':'上传商品照片';
  }
  function updateSubmit(form=pageForm()){
    if(!form)return;const label=form.elements.status.value==='off'?'保存商品':form.elements.id.value?'提交修改审核':'提交上架审核';
    form.querySelector('[type=submit]').innerHTML=`${label} ${icon('arrow')}`;
  }
  function afterRender(){const form=pageForm();if(form){drafts.attach(form);updatePhoto(form);updateSubmit(form);}}
  function click(action){
    if(!['product-save-draft','product-remove-photo'].includes(action))return false;
    const form=pageForm();if(!form)return false;
    if(action==='product-remove-photo'){form.elements.image.value='';form.elements.photo.value='';updatePhoto(form);}
    drafts.save(form);toast(action==='product-save-draft'?'草稿已保存':'图片已移除');return true;
  }
  function change(event){if(event.target.name==='status'&&event.target.form?.hasAttribute('data-product-page'))updateSubmit(event.target.form);}
  async function submit(type,data,form){
    if(!['merchant','client'].includes(portal)||type!=='product'||!form.hasAttribute('data-product-page'))return false;
    const personal=portal==='client';
    const result=await api(`/${personal?'selling':'manage'}/products${data.id?`/${data.id}`:''}`,data);
    drafts.clear(form);state.offsets[personal?'direct-products':'manage']=0;state.filters||={};state.filters.manage='';
    return {navigate:personal?'direct-products':'manage',message:({pending:'商品已提交审核',pending_edit:'修改已提交审核',off:'商品已保存为下架',on:data.id?'商品修改已保存':'商品已上架'})[result.status]||'商品已保存',product:result};
  }
  return{render,afterRender,updatePhoto,click,change,submit};
}
