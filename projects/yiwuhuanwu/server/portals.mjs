import { must } from './service.mjs';

export const cookieName = portal => `yiwu_${portal}`;
export const cookiePath = portal => `/api/${portal}`;
export const hasPortalRole = (user, portal) => user.account_status !== 'banned' && (portal === 'erp'
  ? user.role === 'admin' || !!user.staff_role
  : portal === 'merchant' ? user.merchant_status === 'approved' : user.role !== 'system');

export function portalProfile(user, portal, service) {
  // 个人和商家会话只携带本端身份，不能继承平台员工权限。
  const profile = { ...user };
  if (portal !== 'erp') { profile.role = 'user'; profile.staff_role = ''; }
  if(portal==='merchant'){let merchant={};try{merchant=JSON.parse(user.merchant_info||'{}');}catch{}profile.shop_name=merchant.shop_name||user.name;}
  delete profile.merchant_info;
  profile.permissions = portal === 'erp' ? service.permissions(profile) : [];
  return profile;
}

export function checkPortalRoute(portal, path, method, data, query, user, service) {
  const binding=method==='GET'&&['/api/auth/wechat','/api/auth/wechat/callback'].includes(path);
  const merchantBinding=portal==='merchant'&&binding;
  if(binding)must(user,'操作未完成，请检查填写信息或稍后再试。',401);
  if (path === '/api/register' || path.startsWith('/api/auth/wechat')) {
    must(portal === 'client'||merchantBinding, '请使用本端的邮箱密码登录', 403);
  }
  if (path.startsWith('/api/admin/')) {
    must(user, '请先登录 ERP 后台', 401);
    must(portal === 'erp', '此接口仅供独立 ERP 后台使用', 403);
  }
  const managesGoods = path.startsWith('/api/manage/') || path === '/api/income'
    
    || path === '/api/orders' && query.manage === '1';
  const processesAcquisition = /^\/api\/acquisitions\/\d+$/.test(path) && method === 'POST' && data.action !== 'confirm';
  const processesRefund = /^\/api\/refunds\/\d+$/.test(path) && method === 'POST';
  const shipping=/^\/api\/orders\/\d+\/ship$/.test(path)&&method==='POST';
  if(portal==='client'&&(shipping||processesRefund)){
    must(user,'请先登录',401);const id=Number(path.split('/')[3]);
    const own=shipping?service.one("SELECT o.id FROM orders o JOIN products p ON p.id=o.product_id WHERE o.id=? AND o.seller_id=? AND p.kind='personal'",id,user.id):service.one("SELECT r.id FROM refunds r JOIN orders o ON o.id=r.order_id JOIN products p ON p.id=o.product_id WHERE r.id=? AND o.seller_id=? AND p.kind='personal'",id,user.id);
    must(own,'请在对应的独立工作台操作',403);
  }
  if (managesGoods || processesAcquisition) {
    must(user, '请先登录', 401);
    must(portal !== 'client', '请在对应的独立工作台操作', 403);
    if (processesAcquisition) must(portal === 'erp', '收购处理仅供 ERP 后台使用', 403);
  }
}
