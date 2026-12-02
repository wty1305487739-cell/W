export const permissionCatalog = {"dashboard": "概览", "users": "用户查询", "user_ban": "客户账号封禁与解封", "reports": "商品举报处理", "conversations": "平台在线客服", "realname_review": "实名认证审核", "merchant_review": "商家审核", "products": "商品管理及审核", "categories": "分类管理", "acquisition_read": "收购资料查询", "acquisition_verify": "收购核实与报价", "acquisition_receive": "实物验收并发放易货额", "issuance": "收购发行批次配置", "issuance_read": "发行额度查询", "orders": "订单查询", "order_complete": "代确认收货", "shipping": "发货", "refund_read": "售后查询", "refund_process": "售后退款处理", "settings": "运营参数配置", "jobs": "执行到期任务", "rules": "规则帮助", "finance": "转账查询", "finance_read": "财务读取", "withdraw_review": "提现审核", "withdraw_pay": "打款登记", "recipient_read": "完整收款资料查看", "commissions": "佣金结算", "reconcile": "资金对账及流水", "audit": "操作日志查看"};
export const roleDefinitions = {
  operations: {name:'运营',permissions:['dashboard','users','realname_review','merchant_review','products','categories','acquisition_read','acquisition_verify','issuance','issuance_read','orders','order_complete','shipping','refund_read','settings','jobs','rules']},
  warehouse: {name:'仓库',permissions:['dashboard','acquisition_read','acquisition_verify','acquisition_receive','orders','shipping']},
  finance: {name:'财务',permissions:['dashboard','finance','refund_read','refund_process','withdraw_review','withdraw_pay','recipient_read','commissions','reconcile','issuance_read','jobs']},
  support: {name:'客服',permissions:['dashboard','users','orders','refund_read','rules']},
  auditor: {name:'审计',permissions:['dashboard','finance_read','reconcile','issuance_read','audit']}
};
import {emailAccountMigration} from './email-account-migration.mjs';
export function upgrade(db) {
  const fields = {
    messages:{related_type:"TEXT NOT NULL DEFAULT ''",related_id:'INTEGER'},
    account_help_messages:{credential_user_id:"INTEGER REFERENCES users(id)",secret:"TEXT NOT NULL DEFAULT ''"},
    audit:{prev_hash:"TEXT NOT NULL DEFAULT ''",entry_hash:"TEXT NOT NULL DEFAULT ''"},
    sessions:{last_seen_at:"TEXT NOT NULL DEFAULT ''",portal:"TEXT NOT NULL DEFAULT 'legacy'"},
    users:{account_status:"TEXT NOT NULL DEFAULT 'active'",account_status_reason:"TEXT NOT NULL DEFAULT ''",account_status_at:"TEXT NOT NULL DEFAULT ''",account_status_by:"INTEGER REFERENCES users(id)",auth_version:"INTEGER NOT NULL DEFAULT 0",email:"TEXT NOT NULL DEFAULT ''",username:"TEXT NOT NULL DEFAULT ''",recovery_key_hash:"TEXT NOT NULL DEFAULT ''",recovery_key_issued_at:"TEXT NOT NULL DEFAULT ''",realname_request_id:'INTEGER',staff_role:"TEXT NOT NULL DEFAULT ''",realname_secret:"TEXT NOT NULL DEFAULT ''",realname_note:"TEXT NOT NULL DEFAULT ''",avatar:"TEXT NOT NULL DEFAULT ''"},
    offers:{quantity:'INTEGER NOT NULL DEFAULT 1',handover:"TEXT NOT NULL DEFAULT ''",canceled_at:'TEXT'},
    batches:{market_direct:'INTEGER NOT NULL DEFAULT 0'},
    acquisitions:{quantity:'INTEGER NOT NULL DEFAULT 1',instructions:"TEXT NOT NULL DEFAULT ''",confirmed_at:'TEXT'},
    products:{reviewed_at:"TEXT NOT NULL DEFAULT ''",reviewed_by:"INTEGER REFERENCES users(id)",rejected_edit:"TEXT",off_source:"TEXT NOT NULL DEFAULT ''",off_reason:"TEXT NOT NULL DEFAULT ''",off_at:"TEXT NOT NULL DEFAULT ''",kind:"TEXT NOT NULL DEFAULT 'merchant'",original_price:'INTEGER NOT NULL DEFAULT 0',condition:"TEXT NOT NULL DEFAULT ''"},
    orders:{payment_method:"TEXT NOT NULL DEFAULT 'balance'",payment_ref:"TEXT NOT NULL DEFAULT ''",transaction_id:"TEXT NOT NULL DEFAULT ''",expires_at:'TEXT',paid_at:'TEXT',shipped_at:'TEXT',auto_receive_at:'TEXT',settlement_due_at:'TEXT',settled_at:'TEXT',goods_settled:'INTEGER NOT NULL DEFAULT 0',payment_note:"TEXT NOT NULL DEFAULT ''"},
    withdrawals:{paid_at:"TEXT NOT NULL DEFAULT ''",paid_amount:"INTEGER NOT NULL DEFAULT 0",channel_transaction_id:"TEXT NOT NULL DEFAULT ''",fee:'INTEGER NOT NULL DEFAULT 0',channel_ref:"TEXT NOT NULL DEFAULT ''",channel_status:"TEXT NOT NULL DEFAULT ''"},
    refunds:{quantity:'INTEGER NOT NULL DEFAULT 0',clock_start:"TEXT NOT NULL DEFAULT 'request'",timeout_scope:"TEXT NOT NULL DEFAULT 'completion'",timeout_hours:'REAL NOT NULL DEFAULT 48',reviewed_at:'TEXT',return_address:"TEXT NOT NULL DEFAULT ''",return_logistics:"TEXT NOT NULL DEFAULT ''",return_note:"TEXT NOT NULL DEFAULT ''",channel_ref:"TEXT NOT NULL DEFAULT ''",channel_status:"TEXT NOT NULL DEFAULT ''",restock_quantity:'INTEGER NOT NULL DEFAULT 0'}
  };
  for(const [table,columns] of Object.entries(fields)) {
    const existing=new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(c=>c.name));
    if(table==='account_help_messages'&&!existing.size)continue;
    for(const [name,type] of Object.entries(columns)) if(!existing.has(name)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
      if(table==='orders'&&name==='settled_at')db.exec('UPDATE orders SET settled_at=completed_at WHERE completed_at IS NOT NULL');
      if(table==='orders'&&name==='goods_settled')db.exec('UPDATE orders SET goods_settled=goods-refunded_goods WHERE settled_at IS NOT NULL');
    }
  }
  emailAccountMigration(db);
  db.exec(`CREATE INDEX IF NOT EXISTS batches_manual_recent ON batches(market_direct,id DESC);
    CREATE TABLE IF NOT EXISTS auth_rate_limits(bucket TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS auth_limits_expiry ON auth_rate_limits(expires_at);
    CREATE TABLE IF NOT EXISTS password_email_resets(token_hash TEXT PRIMARY KEY,user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),email TEXT NOT NULL,auth_version INTEGER NOT NULL,expires_at TEXT NOT NULL,created_by INTEGER NOT NULL REFERENCES users(id));
    CREATE TABLE IF NOT EXISTS account_help_threads(id INTEGER PRIMARY KEY,email TEXT NOT NULL,access_hash TEXT NOT NULL UNIQUE,access_expires TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'open',created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS account_help_email ON account_help_threads(email COLLATE NOCASE,id);
    CREATE INDEX IF NOT EXISTS account_help_status ON account_help_threads(status,updated_at DESC,id DESC);
    CREATE INDEX IF NOT EXISTS account_help_recent ON account_help_threads(updated_at DESC,id DESC);
    CREATE TABLE IF NOT EXISTS account_help_messages(id INTEGER PRIMARY KEY,thread_id INTEGER NOT NULL REFERENCES account_help_threads(id),sender TEXT NOT NULL,body TEXT NOT NULL,secret TEXT NOT NULL DEFAULT '',credential_user_id INTEGER REFERENCES users(id),created_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS account_help_credential_user ON account_help_messages(credential_user_id) WHERE credential_user_id IS NOT NULL;
    CREATE INDEX IF NOT EXISTS account_help_thread_messages ON account_help_messages(thread_id,id DESC);
    CREATE INDEX IF NOT EXISTS email_resets_expiry ON password_email_resets(expires_at);
    CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS users_account_status ON users(account_status,id DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users(email COLLATE NOCASE) WHERE email<>'';
    CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users(username COLLATE NOCASE) WHERE username<>'';
    DELETE FROM settings WHERE key IN ('erp_mfa','sms_attempt_limit','sms_valid_minutes','sms_resend_seconds','login_attempt_limit','login_window_minutes','email_reset_minutes');
    CREATE TABLE IF NOT EXISTS staff_roles(id TEXT PRIMARY KEY,name TEXT NOT NULL,permissions TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS addresses(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),name TEXT NOT NULL,phone TEXT NOT NULL,address TEXT NOT NULL,is_default INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS addresses_user ON addresses(user_id,id DESC);
    CREATE TABLE IF NOT EXISTS payout_profiles(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),label TEXT NOT NULL,secret TEXT NOT NULL,is_default INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS payouts_user ON payout_profiles(user_id,id DESC);
    CREATE TABLE IF NOT EXISTS job_runs(id INTEGER PRIMARY KEY,kind TEXT NOT NULL,ref TEXT NOT NULL,status TEXT NOT NULL,detail TEXT NOT NULL,created_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS refunds_active_order ON refunds(order_id) WHERE status IN ('requested','awaiting_return','return_shipped','processing');
    CREATE INDEX IF NOT EXISTS users_created ON users(role,created_at);
    CREATE INDEX IF NOT EXISTS users_staff_role ON users(staff_role,id);
    CREATE INDEX IF NOT EXISTS products_seller_pending ON products(seller_id,id) WHERE status='pending' OR pending_edit IS NOT NULL;
    CREATE INDEX IF NOT EXISTS products_pending ON products(id) WHERE status='pending' OR pending_edit IS NOT NULL;
    CREATE INDEX IF NOT EXISTS products_status_price ON products(status,price,id);
    CREATE INDEX IF NOT EXISTS withdrawals_state ON withdrawals(status,id DESC);
    CREATE INDEX IF NOT EXISTS orders_seller_completed ON orders(seller_id,status,completed_at);
    CREATE INDEX IF NOT EXISTS jobs_recent ON job_runs(id DESC);
    CREATE INDEX IF NOT EXISTS refunds_order ON refunds(order_id,id DESC);
    CREATE INDEX IF NOT EXISTS transfers_period ON transfers(sender_id,asset,created_at);
    CREATE INDEX IF NOT EXISTS withdrawal_period ON withdrawals(user_id,created_at);
    CREATE INDEX IF NOT EXISTS ledger_owner_business ON ledger(user_id,ref,id);
    CREATE INDEX IF NOT EXISTS acquisition_batch_state ON acquisitions(batch_id,status,id DESC);
    CREATE INDEX IF NOT EXISTS acquisition_batch ON acquisitions(batch_id,id DESC);
    CREATE INDEX IF NOT EXISTS ledger_acquisition_day ON ledger(created_at,ref,user_id) WHERE kind IN ('acquisition_issue','acquisition_reissue_in');
    CREATE INDEX IF NOT EXISTS ledger_created ON ledger(created_at,id);
    CREATE INDEX IF NOT EXISTS ledger_business ON ledger(ref,id);
    CREATE INDEX IF NOT EXISTS ledger_account_period ON ledger(user_id,asset,created_at,id);
    CREATE INDEX IF NOT EXISTS ledger_kind_amount ON ledger(kind,amount,id);
    CREATE INDEX IF NOT EXISTS ledger_period ON ledger(user_id,created_at,id);
    CREATE INDEX IF NOT EXISTS messages_unread ON messages(user_id,seen,id);
    CREATE INDEX IF NOT EXISTS messages_related ON messages(user_id,related_type,id DESC);
    CREATE INDEX IF NOT EXISTS orders_pending_payment ON orders(status,expires_at,id);
    CREATE INDEX IF NOT EXISTS orders_auto_receive ON orders(status,auto_receive_at,id);
    CREATE INDEX IF NOT EXISTS orders_due_settlement ON orders(status,settlement_due_at,id);
    CREATE TABLE IF NOT EXISTS identities(user_id INTEGER NOT NULL REFERENCES users(id),appid TEXT NOT NULL,openid TEXT NOT NULL,PRIMARY KEY(appid,openid));
    CREATE INDEX IF NOT EXISTS identities_user ON identities(user_id,appid);
    CREATE TABLE IF NOT EXISTS identity_challenges(id TEXT PRIMARY KEY,phone TEXT NOT NULL DEFAULT '',kind TEXT NOT NULL,secret TEXT NOT NULL,expires_at TEXT NOT NULL,payload TEXT NOT NULL DEFAULT '{}');`);
  const challengeFields=new Set(db.prepare('PRAGMA table_info(identity_challenges)').all().map(c=>c.name));
  if(!challengeFields.has('attempts'))db.exec('ALTER TABLE identity_challenges ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0');
  if(!challengeFields.has('portal'))db.exec("ALTER TABLE identity_challenges ADD COLUMN portal TEXT NOT NULL DEFAULT 'client'");
  if(!challengeFields.has('sent_at'))db.exec("ALTER TABLE identity_challenges ADD COLUMN sent_at TEXT NOT NULL DEFAULT ''");
  db.exec("CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);CREATE INDEX IF NOT EXISTS identity_expiry ON identity_challenges(expires_at);");
  db.exec(`CREATE TABLE IF NOT EXISTS realname_applications(
    id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),source TEXT NOT NULL,
    status TEXT NOT NULL,secret TEXT NOT NULL,name_mask TEXT NOT NULL DEFAULT '',id_mask TEXT NOT NULL DEFAULT '',
    submitted_at TEXT NOT NULL DEFAULT '',reviewed_at TEXT NOT NULL DEFAULT '',reviewer_id INTEGER REFERENCES users(id),
    note TEXT NOT NULL DEFAULT '',imported INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS realname_owner ON realname_applications(user_id,id DESC);
    CREATE INDEX IF NOT EXISTS realname_source_status ON realname_applications(source,status,id DESC);
    CREATE INDEX IF NOT EXISTS realname_status ON realname_applications(status,id DESC);
    INSERT INTO realname_applications(user_id,source,status,secret,note,imported)
      SELECT id,'gateway',realname_status,realname_secret,realname_note,1 FROM users
      WHERE realname_secret<>'' AND realname_request_id IS NULL;
    UPDATE users SET realname_request_id=(SELECT id FROM realname_applications r WHERE r.user_id=users.id ORDER BY id DESC LIMIT 1)
      WHERE realname_secret<>'' AND realname_request_id IS NULL;`);
  db.exec("CREATE INDEX IF NOT EXISTS commissions_user_recent ON commissions(user_id,id DESC);CREATE INDEX IF NOT EXISTS transfers_recipient_recent ON transfers(recipient_id,id DESC);CREATE INDEX IF NOT EXISTS withdrawals_channel_state ON withdrawals(channel,status,id DESC);CREATE INDEX IF NOT EXISTS audit_created ON audit(created_at,id DESC);CREATE INDEX IF NOT EXISTS orders_created_recent ON orders(created_at,id DESC);CREATE INDEX IF NOT EXISTS users_merchant_state ON users(merchant_status,id DESC);CREATE INDEX IF NOT EXISTS acquisitions_product ON acquisitions(product_id);");
  const addressFields = new Set(db.prepare('PRAGMA table_info(addresses)').all().map(c => c.name));
  for (const field of ['province','city','district','detail']) if (!addressFields.has(field)) db.exec(`ALTER TABLE addresses ADD COLUMN ${field} TEXT NOT NULL DEFAULT ''`);
  db.exec('CREATE INDEX IF NOT EXISTS addresses_user_default ON addresses(user_id,is_default DESC,id DESC); CREATE INDEX IF NOT EXISTS payouts_user_default ON payout_profiles(user_id,is_default DESC,id DESC);');
  for(const [id,r] of Object.entries(roleDefinitions))db.prepare('INSERT OR IGNORE INTO staff_roles(id,name,permissions) VALUES(?,?,?)').run(id,r.name,JSON.stringify(r.permissions));
  const operations=db.prepare("SELECT permissions FROM staff_roles WHERE id='operations'").get();
  if(operations){const permissions=JSON.parse(operations.permissions);if(!permissions.includes('realname_review'))db.prepare("UPDATE staff_roles SET permissions=? WHERE id='operations'").run(JSON.stringify([...permissions,'realname_review']));}
  db.exec("CREATE INDEX IF NOT EXISTS products_personal_owner ON products(seller_id,id DESC) WHERE kind='personal';");
}
