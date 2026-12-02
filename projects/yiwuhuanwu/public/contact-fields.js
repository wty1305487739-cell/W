export function addressFields(field, esc, data = {}, checkout = false) {
  return `<div class="contact-fields">${field('收货人',checkout?'shipping_name':'name','text',data.name||'','required autocomplete="shipping name"')}${field('联系电话',checkout?'shipping_phone':'phone','tel',data.phone||'','required pattern="1[0-9]{10}" maxlength="11" inputmode="tel" autocomplete="shipping tel"')}<div class="address-region">${field('省 / 直辖市','province','text',data.province||'','autocomplete="shipping address-level1"')}${field('市','city','text',data.city||'','autocomplete="shipping address-level2"')}${field('区 / 县','district','text',data.district||'','autocomplete="shipping address-level3"')}</div><label>详细地址<textarea name="detail" required autocomplete="shipping street-address" placeholder="街道、小区、楼栋及门牌号">${esc(data.detail||data.address||'')}</textarea></label></div>`;
}

export function bankFields(field, data = {}, required = true) {
  const needed=required?'required':'';
  return `<div class="contact-fields bank-fields">${field('户名','account_name','text',data.account_name||'',needed)}${field('银行卡号','card_number','text',data.card_number||'',`${needed} inputmode="numeric"`)}${field('开户行','bank_name','text',data.bank_name||'',needed)}${field('开户支行（选填）','branch_name','text',data.branch_name||'')}</div>`;
}
