import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { upgrade } from './upgrade.mjs';

export const PLATFORM = 1;
export const ESCROW = 2;
export const now = () => new Date().toISOString();
export const day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `scrypt-v1$${salt}$${scryptSync(password,salt,32,{N:32768,r:8,p:3,maxmem:64*1024*1024}).toString('hex')}`;
}
export function checkPassword(password, stored) {
  const modern=/^scrypt-v1\$[a-f0-9]{32}\$[a-f0-9]{64}$/.test(stored||'');
  if(!modern&&!/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(stored||''))return false;
  const parts=stored.split(modern?'$':':'),salt=parts[modern?1:0],hash=parts[modern?2:1];
  return timingSafeEqual(Buffer.from(hash,'hex'),scryptSync(password,salt,32,modern?{N:32768,r:8,p:3,maxmem:64*1024*1024}:{}));
}
export const defaults = {
  auth_window_minutes:{label:'账号接口限流窗口（分钟）',group:'用户与实名',value:15,min:1,max:60},
  auth_ip_limit:{label:'每IP每类账号接口请求上限',group:'用户与实名',value:60,min:10,max:300},
  auth_account_limit:{label:'每账号登录请求上限',group:'用户与实名',value:10,min:3,max:30},
  auth_register_limit:{label:'每邮箱注册请求上限',group:'用户与实名',value:10,min:3,max:30},
  auth_recovery_limit:{label:'每账号密码和账号安全操作请求上限',group:'用户与实名',value:5,min:3,max:15},
  report_daily_limit:{label:'每账号24小时举报提交上限',group:'用户与实名',value:5,min:1,max:50},
  report_attachment_daily_limit:{label:'每账号24小时举报凭证上传上限',group:'用户与实名',value:30,min:3,max:300},
  chat_minute_limit:{label:'每账号每分钟聊天发送上限',group:'用户与实名',value:30,min:5,max:120},
  erp_session_hours:{label:'ERP登录最长有效小时数',group:'用户与实名',value:8,min:1,max:24},
  erp_idle_minutes:{label:'ERP无操作会话有效分钟数',group:'用户与实名',value:30,min:5,max:240},
  realname_mode: {label:'实名认证处理方式',group:'用户与实名',value:'manual',options:['manual','gateway']},
  product_review: { label: '商家与个人商品先审后上架', group: '商品与收购', value: true },
  discount: { label: '平台商品售价 / 收购价', group: '商品与收购', value: 0.5, min: 0.01, max: 10 },
  service_mode: { label: '订单服务费方式', group: '费用与结算', value: 'fixed', options: ['fixed', 'rate'] },
  service_value: { label: '服务费：固定元 / 比例', group: '费用与结算', value: 0, min: 0, max: 10000 },
  transfer_mode: { label: '易货额转让手续费方式', group: '费用与结算', value: 'fixed', options: ['fixed', 'rate'] },
  transfer_value: { label: '转让手续费：固定元 / 比例', group: '费用与结算', value: 0, min: 0, max: 10000 },
  commission_l1: { label: '一级佣金比例', group: '分销与签到', value: 0, min: 0, max: 1 },
  commission_l2: { label: '二级佣金比例', group: '分销与签到', value: 0, min: 0, max: 1 },
  settlement_days: { label: '佣金结算等待天数', group: '费用与结算', value: 0, min: 0, max: 365 },
  signin_reward: { label: '每日签到奖励易货额', group: '分销与签到', value: 0, min: 0, max: 10000 },
  creator_enabled: { label: '创客预留开关（不限制分销）', group: '分销与签到', value: false },
  referral_stat: { label: '直属用户易货额统计', group: '分销与签到', value: 'balance', options: ['balance', 'acquired'] },
  order_limit: { label: '启用一单限制', group: '订单与退款', value: false },
  limit_scope: { label: '一单限制范围', group: '订单与退款', value: 'platform', options: ['platform', 'merchant', 'product'] },
  limit_period: { label: '一单限制时段', group: '订单与退款', value: 'active', options: ['active', 'day', 'all'] },
  limit_statuses: { label: '占用限制的订单状态（逗号分隔）', group: '订单与退款', value: 'paid,shipped' },
  refund_hours: { label: '退款处理超时小时数', group: '订单与退款', value: 48, min: 1, max: 8760 },
  refund_shipping: { label: '默认退还运费', group: '订单与退款', value: true },
  refund_service: { label: '默认退还服务费', group: '订单与退款', value: true },
  withdraw_min: { label: '最低提现金额（元）', group: '提现', value: 1, min: 0.01, max: 100000 },
  withdraw_max: { label: '单笔提现上限（元）', group: '提现', value: 5000, min: 1, max: 1000000 }
};
Object.assign(defaults, {
  commission_projects:{label:'参与计佣的订单手续费项目',group:'分销与签到',value:'service',options:['service','none']},
  refund_clock_start:{label:'退款超时计时起点',group:'订单与退款',value:'request',options:['request','review']},
  refund_timeout_scope:{label:'退款超时结束节点',group:'订单与退款',value:'completion',options:['review','completion']},
  transfer_monthly:{label:'现金转账每月累计上限元（0不限）',group:'费用与结算',value:0,min:0,max:10000000},
  credit_transfer_monthly:{label:'易货额转让每月累计上限（0不限）',group:'费用与结算',value:0,min:0,max:10000000},
  order_timeout_minutes:{label:'未付款订单关闭分钟数',group:'订单与退款',value:30,min:1,max:10080},
  auto_receive_days:{label:'发货后自动收货天数（0关闭）',group:'订单与退款',value:7,min:0,max:90},
  merchant_settlement_days:{label:'收货后商家结算等待天数',group:'费用与结算',value:0,min:0,max:365},
  withdrawal_fee_mode:{label:'提现手续费方式',group:'提现',value:'fixed',options:['fixed','rate']},
  withdrawal_fee_value:{label:'提现手续费：固定元/比例',group:'提现',value:0,min:0,max:10000},
  withdrawal_daily:{label:'提现每日累计上限元（0不限）',group:'提现',value:0,min:0,max:10000000},
  withdrawal_monthly:{label:'提现每月累计上限元（0不限）',group:'提现',value:0,min:0,max:10000000},
  cash_transfer_mode:{label:'现金转账手续费方式',group:'费用与结算',value:'fixed',options:['fixed','rate']},
  cash_transfer_value:{label:'现金转账手续费：固定元/比例',group:'费用与结算',value:0,min:0,max:10000},
  transfer_daily:{label:'现金转账每日累计上限元（0不限）',group:'费用与结算',value:0,min:0,max:10000000},
  credit_transfer_daily:{label:'易货额转让每日累计上限（0不限）',group:'费用与结算',value:0,min:0,max:10000000},
  trade_policy:{label:'退款订单公开展示',group:'公开与帮助',value:'net',options:['net','hide','original']},
  brand_name:{label:'平台名称',group:'公开与帮助',value:'淘佰'},
  brand_logo:{label:'平台Logo图片路径',group:'公开与帮助',value:''},
  icp_number:{label:'ICP备案号',group:'公开与帮助',value:''},
  support_contact:{label:'业务客服联系方式',group:'公开与帮助',value:''},
  acquisition_address:{label:'平台收购物品交接指引',group:'商品与收购',value:''},
  platform_return_address:{label:'平台自营商品退货地址与联系人',group:'订单与退款',value:''},
  withdrawal_hours:{label:'提现预计处理小时数',group:'提现',value:48,min:1,max:8760}
});
export function openDatabase(path = 'data/app.sqlite') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const orderColumns = new Set(db.prepare('PRAGMA table_info(orders)').all().map(c => c.name));
  if (!orderColumns.has('shipping_settled')) {
    db.exec('ALTER TABLE orders ADD COLUMN shipping_settled INTEGER NOT NULL DEFAULT 0');
    db.exec('UPDATE orders SET shipping_settled=shipping-refunded_shipping WHERE completed_at IS NOT NULL');
  }
  if (!orderColumns.has('restocked_quantity')) db.exec('ALTER TABLE orders ADD COLUMN restocked_quantity INTEGER NOT NULL DEFAULT 0');
  upgrade(db);
  for (const [key, def] of Object.entries(defaults)) db.prepare('INSERT OR IGNORE INTO settings(key,value,updated_at) VALUES(?,?,?)').run(key, JSON.stringify(def.value), now());
  // 最新业务约定：外部销售方必须审核，不影响既有在售商品。
  db.prepare("UPDATE settings SET value='true',updated_at=? WHERE key='product_review' AND value<>'true'").run(now());
  for (const [id, name] of [[PLATFORM, '平台账户'], [ESCROW, '订单待结算账户']]) {
    db.prepare("INSERT OR IGNORE INTO users(id,phone,name,password,role,created_at) VALUES(?,?,?,'','system',?)").run(id, `system-${id}`, name, now());
    for (const asset of ['credit', 'cash']) db.prepare('INSERT OR IGNORE INTO wallets(user_id,asset) VALUES(?,?)').run(id, asset);
  }
  return db;
}
export function seedDemo(db) {
  // Once a database has been handed over, an old APP_DEMO=1 command must never recreate fixtures.
  if (db.prepare("SELECT value FROM settings WHERE key='_demo_disabled'").get()?.value === 'true') return false;
  if (db.prepare('SELECT id FROM users WHERE phone=?').get('13800000001')) return true;
  db.exec('BEGIN IMMEDIATE');
  try {
    const pass = hashPassword('demo123456');
    for (const [id, phone, name, role, merchant, inviter] of [
      [3, '13800000001', '平台运营', 'admin', 'none', null],
      [4, '13800000002', '林同学', 'user', 'none', 6],
      [5, '13800000003', '陈同学', 'user', 'none', 4],
      [6, '13800000004', '青禾生活', 'user', 'approved', null]
    ]) {
      db.prepare('INSERT INTO users(id,phone,name,password,role,merchant_status,inviter_id,created_at) VALUES(?,?,?,?,?,?,?,?)').run(id, phone, name, pass, role, merchant, inviter, now());
      for (const asset of ['credit', 'cash']) {
        const amount = asset === 'credit' ? 200000 : 50000;
        db.prepare('INSERT INTO wallets(user_id,asset,available) VALUES(?,?,?)').run(id, asset, amount);
        db.prepare('INSERT INTO ledger(user_id,asset,amount,frozen_delta,balance,frozen,kind,ref,note,created_at) VALUES(?,?,?,0,?,0,?,?,?,?)').run(id, asset, amount, amount, 'demo_opening', `demo-${id}-${asset}`, '本地体验期初数据，非真实资金', now());
      }
    }
    // The invitation parent is inserted after the user it references.
    const cats = [[1, null, '数码家电'], [2, null, '居家生活'], [3, null, '运动户外'], [4, 1, '生活电器'], [5, 1, '数码设备'], [6, 2, '家具好物'], [7, 2, '图书文创'], [8, 3, '运动装备']];
    for (const [id, parent, name] of cats) db.prepare('INSERT INTO categories(id,parent_id,name,sort) VALUES(?,?,?,?)').run(id, parent, name, id);
    const products = [
      [6, 4, '九成新 · 复古电饭煲', '让每一顿饭，都有家的温度。功能正常，内胆完好。', '🍚', '#ede8d9', 20000, 1000, 2],
      [1, 5, '随行蓝牙音箱', '干净饱满的声音，陪你去任何地方。平台收购好物。', '🔊', '#dfece5', 15000, 800, 3],
      [6, 6, '实木阅读边几', '温润木色，小空间也能拥有阅读一角。', '🪑', '#eee1d5', 36000, 1500, 1],
      [1, 8, '城市骑行头盔', '轻量透气，开启下一段城市漫游。', '🚲', '#dfe6ef', 12000, 800, 4],
      [6, 7, '生活美学书籍三册', '把时间留给阅读，书页洁净，品相良好。', '📚', '#e9dfeb', 8000, 600, 5],
      [6, 4, '手冲咖啡套装', '滤杯与分享壶组合，开启你的清晨仪式。', '☕', '#e5ddcf', 18000, 1000, 2]
    ];
    for (const p of products) db.prepare("INSERT INTO products(seller_id,category_id,title,description,emoji,color,price,shipping,stock,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,'on',?)").run(...p, now());
    for (const [key, value] of Object.entries({ service_value: 2, signin_reward: 5, commission_l1: .1, commission_l2: .05 })) db.prepare('UPDATE settings SET value=? WHERE key=?').run(JSON.stringify(value), key);
    db.exec('COMMIT');
    return true;
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
