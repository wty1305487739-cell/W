export function offerPublishUI({portal,state,esc,icon,btn,field,drafts,toast}){
  const pageForm=()=>document.querySelector('[data-offer-page]');
  function render(view){
    if(portal!=='client'||view!=='offer-publish')return null;
    const source=state.routeId||'',user=state.boot.user;
    const header=`<header class="offer-page-header"><h1>出让闲置</h1><a href="#offers">我的出让</a></header>`;
    if(!user)return `<section class="offer-publish-page">${header}<div class="offer-login card">${icon('box')}<h2>让闲置，继续流动</h2><p>登录后发布物品，查看平台报价与收购进度。</p>${btn('登录后发布','login','','primary full')}</div></section>`;
    if(source&&!drafts.read('offer',source))return `<section class="offer-publish-page">${header}<div class="card"><h2>从原申请重新发布</h2><p>请在“我的出让”中选择需要重新发布的物品。</p><a class="primary full" href="#offers">前往我的出让</a></div></section>`;
    const enabled=state.boot.categories.filter(c=>c.parent_id&&c.enabled&&state.boot.categories.find(p=>p.id===c.parent_id)?.enabled);
    return `<section class="offer-publish-page">${header}<div class="offer-page-intro"><span>${icon('cycle')} 闲置好物 · 继续流动</span><h2>${source?'重新发布你的闲置':'发布你的闲置好物'}</h2><p>${source?'已带入原申请内容，修改后将生成一条新的出让申请。':'填写物品信息，平台核实报价，验收入库后发放易货额。'}</p></div><form data-form="offer" data-offer-page><input type="hidden" name="id" value="${esc(source)}"><input type="hidden" name="emoji" value="📦"><input type="hidden" name="image" value=""><section class="offer-form-card"><h2>物品图片 <small>选填</small></h2><div id="offer-photo-preview" class="offer-photo-preview"></div><label class="offer-photo-input"><input name="photo" type="file" accept="image/png,image/jpeg,image/webp" aria-label="上传物品图片"><span>${icon('plus')}<b>上传实物照片</b><small>选择相册照片或拍摄</small></span></label><button type="button" class="text-button" data-action="offer-remove-photo" hidden>移除图片</button></section><section class="offer-form-card"><h2>物品信息</h2>${field('物品名称','title','text','','required placeholder="例如：闲置手冲咖啡套装"')}<label>物品分类<select name="category_id" aria-label="物品分类" required><option value="">请选择物品分类</option>${enabled.map(c=>`<option value="${c.id}">${esc(state.boot.categories.find(p=>p.id===c.parent_id).name)} / ${esc(c.name)}</option>`).join('')}</select></label><div class="offer-value-fields">${field('期望单价（易货额/件）','price','number','','required min="0.01" step="0.01" inputmode="decimal" placeholder="填写期望单价"')}${field('物品数量（件）','quantity','number',1,'required min="1" step="1" inputmode="numeric"')}</div><label>成色与物品说明<textarea name="description" required rows="5" placeholder="说明使用情况、功能和配件，方便平台了解物品。"></textarea></label></section><section class="offer-form-card"><h2>交接说明 <small>选填</small></h2>${field('交接地点、方式与联系方式','handover','text','','placeholder="例如：所在城市、可邮寄或当面交接"')}<p class="hint">具体交接信息可在确认平台报价时核对。</p></section><p class="offer-draft-note">${icon('clock')} 未提交的内容会在本浏览器暂存。</p><p class="form-error" role="alert"></p><div class="offer-page-submit"><button type="button" class="secondary" data-action="offer-save-draft">保存草稿</button><button type="submit" class="primary">发布出让申请 ${icon('arrow')}</button></div></form></section>`;
  }
  function updatePhoto(form=pageForm()){
    if(!form?.hasAttribute('data-offer-page'))return;
    const image=form.elements.image.value,preview=form.querySelector('#offer-photo-preview');
    preview.innerHTML=image?`<img src="${esc(image)}" alt="待出让物品照片">`:'';
    preview.hidden=!image;form.querySelector('[data-action=offer-remove-photo]').hidden=!image;
    form.querySelector('.offer-photo-input b').textContent=image?'更换实物照片':'上传实物照片';
  }
  function afterRender(){const form=pageForm();if(form){drafts.attach(form);updatePhoto(form);}}
  function click(action){
    if(!['offer-save-draft','offer-remove-photo'].includes(action))return false;
    const form=pageForm();if(!form)return false;
    if(action==='offer-remove-photo'){form.elements.image.value='';form.elements.photo.value='';updatePhoto(form);}
    drafts.save(form);toast(action==='offer-save-draft'?'草稿已保存':'图片已移除');return true;
  }
  return{render,afterRender,updatePhoto,click};
}
