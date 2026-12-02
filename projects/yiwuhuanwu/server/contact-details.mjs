import { must } from './errors.mjs';

export function shippingAddress(data) {
  const text = key => String(data[key] || '').trim();
  const name = text('name'), phone = text('phone');
  const province = text('province'), city = text('city'), district = text('district');
  const detail = String(data.detail ?? data.address ?? '').trim();
  const address = [province,city,district,detail].filter(Boolean).join(' ');
  must(name && /^1\d{10}$/.test(phone) && detail && address.length >= 5, '请分别填写收货人、手机号和详细地址');
  return { name, phone, province, city, district, detail, address };
}

export function bankDetails(data) {
  const account_name = String(data.account_name || '').trim();
  const card_number = String(data.card_number || '').replace(/\s/g, '');
  const bank_name = String(data.bank_name || '').trim();
  const branch_name = String(data.branch_name || '').trim();
  must(account_name, '请填写收款户名');
  must(/^\d{12,25}$/.test(card_number), '请填写正确的银行卡号');
  must(bank_name, '请填写开户银行');
  return { account_name, card_number, bank_name, branch_name };
}

export function bankFromSecret(secret) {
  try { const data = JSON.parse(secret); return data?.card_number ? bankDetails(data) : null; }
  catch (error) { if (error.status) throw error; return null; }
}

export const bankLabel = details => `${details.account_name} · ${details.bank_name}${details.branch_name ? ' ' + details.branch_name : ''} · ${details.card_number.slice(0,4)}****${details.card_number.slice(-4)}`;
