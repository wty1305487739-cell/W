CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY, phone TEXT UNIQUE, name TEXT NOT NULL,
 email TEXT NOT NULL DEFAULT '', username TEXT NOT NULL DEFAULT '',
 account_status TEXT NOT NULL DEFAULT 'active', account_status_reason TEXT NOT NULL DEFAULT '',
 account_status_at TEXT NOT NULL DEFAULT '', account_status_by INTEGER REFERENCES users(id),
 password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', merchant_status TEXT NOT NULL DEFAULT 'none',
 merchant_info TEXT NOT NULL DEFAULT '{}', realname_status TEXT NOT NULL DEFAULT 'unverified', inviter_id INTEGER,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS users_inviter ON users(inviter_id,id);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),expires_at TEXT NOT NULL,portal TEXT NOT NULL DEFAULT 'legacy');
CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY,parent_id INTEGER REFERENCES categories(id),name TEXT NOT NULL,sort INTEGER NOT NULL DEFAULT 0,enabled INTEGER NOT NULL DEFAULT 1);
CREATE INDEX IF NOT EXISTS category_parent ON categories(parent_id,enabled,sort,id);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY,value TEXT NOT NULL,updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS wallets (user_id INTEGER NOT NULL REFERENCES users(id),asset TEXT NOT NULL,available INTEGER NOT NULL DEFAULT 0,frozen INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(user_id,asset));
CREATE TABLE IF NOT EXISTS ledger (id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),asset TEXT NOT NULL,amount INTEGER NOT NULL,frozen_delta INTEGER NOT NULL DEFAULT 0,balance INTEGER NOT NULL,frozen INTEGER NOT NULL,kind TEXT NOT NULL,ref TEXT NOT NULL,note TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,UNIQUE(user_id,asset,kind,ref));
CREATE INDEX IF NOT EXISTS ledger_account ON ledger(user_id,asset,id DESC);
CREATE INDEX IF NOT EXISTS ledger_user_recent ON ledger(user_id,id DESC);
CREATE INDEX IF NOT EXISTS ledger_acquired_cover ON ledger(user_id,asset,kind,amount);
CREATE INDEX IF NOT EXISTS ledger_kind_amount ON ledger(kind,amount);
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY,seller_id INTEGER NOT NULL REFERENCES users(id),category_id INTEGER NOT NULL REFERENCES categories(id),title TEXT NOT NULL,description TEXT NOT NULL DEFAULT '',emoji TEXT NOT NULL DEFAULT '📦',color TEXT NOT NULL DEFAULT '#e5eadf',image TEXT NOT NULL DEFAULT '',price INTEGER NOT NULL,shipping INTEGER NOT NULL DEFAULT 0,stock INTEGER NOT NULL DEFAULT 0,status TEXT NOT NULL DEFAULT 'on',review_note TEXT NOT NULL DEFAULT '',pending_edit TEXT,created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS products_store ON products(seller_id,status,id DESC);
CREATE INDEX IF NOT EXISTS products_catalog ON products(status,category_id,id DESC);
CREATE INDEX IF NOT EXISTS products_recent ON products(status,id DESC);
CREATE INDEX IF NOT EXISTS products_status_price ON products(status,price,id);
CREATE INDEX IF NOT EXISTS products_seller_recent ON products(seller_id,id DESC);
CREATE TABLE IF NOT EXISTS offers (id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),category_id INTEGER NOT NULL REFERENCES categories(id),title TEXT NOT NULL,description TEXT NOT NULL,price INTEGER NOT NULL,emoji TEXT NOT NULL DEFAULT '📦',image TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'submitted',created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS offers_match ON offers(status,category_id,price,id);
CREATE INDEX IF NOT EXISTS offers_owner ON offers(user_id,id DESC);
CREATE INDEX IF NOT EXISTS offers_status_recent ON offers(status,id);
CREATE TABLE IF NOT EXISTS batches (id INTEGER PRIMARY KEY,name TEXT NOT NULL,budget INTEGER NOT NULL,allocated INTEGER NOT NULL DEFAULT 0,spent INTEGER NOT NULL DEFAULT 0,price_cap INTEGER NOT NULL,category_id INTEGER,manual INTEGER NOT NULL DEFAULT 1,source TEXT NOT NULL DEFAULT 'new',status TEXT NOT NULL DEFAULT 'active',market_direct INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS acquisitions (id INTEGER PRIMARY KEY,offer_id INTEGER NOT NULL UNIQUE REFERENCES offers(id),batch_id INTEGER NOT NULL REFERENCES batches(id),price INTEGER NOT NULL,status TEXT NOT NULL,note TEXT NOT NULL DEFAULT '',product_id INTEGER,created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS acquisitions_state ON acquisitions(status,id DESC);
CREATE TABLE IF NOT EXISTS market_acquisitions (
 id INTEGER PRIMARY KEY,source_product_id INTEGER NOT NULL REFERENCES products(id),seller_id INTEGER NOT NULL REFERENCES users(id),batch_id INTEGER NOT NULL REFERENCES batches(id),created_by INTEGER NOT NULL REFERENCES users(id),
 title TEXT NOT NULL,description TEXT NOT NULL,image TEXT NOT NULL DEFAULT '',emoji TEXT NOT NULL DEFAULT '📦',color TEXT NOT NULL DEFAULT '#eeeeee',condition TEXT NOT NULL DEFAULT '',category_id INTEGER NOT NULL REFERENCES categories(id),
 price INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'awaiting_delivery',product_id INTEGER REFERENCES products(id),note TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,received_at TEXT,request_key TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS market_acquisitions_seller ON market_acquisitions(seller_id,id DESC);
CREATE INDEX IF NOT EXISTS market_acquisitions_state ON market_acquisitions(status,id DESC);
CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY,buyer_id INTEGER NOT NULL REFERENCES users(id),seller_id INTEGER NOT NULL REFERENCES users(id),product_id INTEGER NOT NULL REFERENCES products(id),title TEXT NOT NULL,quantity INTEGER NOT NULL,goods INTEGER NOT NULL,shipping INTEGER NOT NULL,service INTEGER NOT NULL,rule TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'paid',address TEXT NOT NULL,logistics TEXT NOT NULL DEFAULT '',refunded_goods INTEGER NOT NULL DEFAULT 0,refunded_shipping INTEGER NOT NULL DEFAULT 0,refunded_service INTEGER NOT NULL DEFAULT 0,shipping_settled INTEGER NOT NULL DEFAULT 0,restocked_quantity INTEGER NOT NULL DEFAULT 0,request_key TEXT NOT NULL,created_at TEXT NOT NULL,completed_at TEXT,UNIQUE(buyer_id,request_key));
CREATE INDEX IF NOT EXISTS orders_buyer ON orders(buyer_id,status,id DESC);
CREATE INDEX IF NOT EXISTS orders_seller ON orders(seller_id,status,id DESC);
CREATE INDEX IF NOT EXISTS orders_completion ON orders(status,completed_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS orders_buyer_recent ON orders(buyer_id,id DESC);
CREATE INDEX IF NOT EXISTS orders_seller_recent ON orders(seller_id,id DESC);
CREATE TABLE IF NOT EXISTS commissions (id INTEGER PRIMARY KEY,order_id INTEGER NOT NULL REFERENCES orders(id),user_id INTEGER NOT NULL REFERENCES users(id),level INTEGER NOT NULL,rate REAL NOT NULL,amount INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'pending',eligible_at TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(order_id,level));
CREATE INDEX IF NOT EXISTS commissions_user ON commissions(user_id,id DESC);
CREATE INDEX IF NOT EXISTS commissions_pending ON commissions(status,eligible_at,id);
CREATE TABLE IF NOT EXISTS refunds (id INTEGER PRIMARY KEY,order_id INTEGER NOT NULL REFERENCES orders(id),user_id INTEGER NOT NULL REFERENCES users(id),goods INTEGER NOT NULL,shipping INTEGER NOT NULL,service INTEGER NOT NULL,type TEXT NOT NULL DEFAULT 'refund',reason TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'requested',note TEXT NOT NULL DEFAULT '',due_at TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS refunds_deadline ON refunds(status,due_at,id DESC);
CREATE INDEX IF NOT EXISTS refunds_user ON refunds(user_id,id DESC);
CREATE TABLE IF NOT EXISTS withdrawals (id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),amount INTEGER NOT NULL,channel TEXT NOT NULL,recipient TEXT NOT NULL,recipient_encrypted TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'requested',note TEXT NOT NULL DEFAULT '',voucher TEXT NOT NULL DEFAULT '',request_key TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,UNIQUE(user_id,request_key));
CREATE INDEX IF NOT EXISTS withdrawals_user ON withdrawals(user_id,id DESC);
CREATE TABLE IF NOT EXISTS transfers (id INTEGER PRIMARY KEY,sender_id INTEGER NOT NULL REFERENCES users(id),recipient_id INTEGER NOT NULL REFERENCES users(id),asset TEXT NOT NULL,amount INTEGER NOT NULL,fee INTEGER NOT NULL,request_key TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(sender_id,request_key));
CREATE TABLE IF NOT EXISTS signins (user_id INTEGER NOT NULL REFERENCES users(id),day TEXT NOT NULL,amount INTEGER NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(user_id,day));
CREATE INDEX IF NOT EXISTS signins_recent ON signins(day DESC,user_id DESC);
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),title TEXT NOT NULL,body TEXT NOT NULL,order_id INTEGER,related_type TEXT NOT NULL DEFAULT '',related_id INTEGER,ref TEXT NOT NULL,seen INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL,UNIQUE(user_id,ref));
CREATE INDEX IF NOT EXISTS messages_inbox ON messages(user_id,id DESC);
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY,actor_id INTEGER NOT NULL,action TEXT NOT NULL,detail TEXT NOT NULL,created_at TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS product_reports (
 id INTEGER PRIMARY KEY,reporter_id INTEGER NOT NULL REFERENCES users(id),product_id INTEGER NOT NULL REFERENCES products(id),seller_id INTEGER NOT NULL REFERENCES users(id),
 category TEXT NOT NULL,detail TEXT NOT NULL,images TEXT NOT NULL DEFAULT '[]',status TEXT NOT NULL DEFAULT 'pending',resolution TEXT NOT NULL DEFAULT '',reviewer_id INTEGER REFERENCES users(id),created_at TEXT NOT NULL,updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reports_status ON product_reports(status,id DESC);
CREATE INDEX IF NOT EXISTS reports_reporter ON product_reports(reporter_id,id DESC);
CREATE INDEX IF NOT EXISTS reports_reporter_product ON product_reports(reporter_id,product_id,status);
CREATE INDEX IF NOT EXISTS reports_rate ON product_reports(reporter_id,created_at);
CREATE TABLE IF NOT EXISTS conversations (
 id INTEGER PRIMARY KEY,buyer_id INTEGER NOT NULL REFERENCES users(id),seller_id INTEGER NOT NULL REFERENCES users(id),product_id INTEGER NOT NULL REFERENCES products(id),channel TEXT NOT NULL,
 last_message_id INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,UNIQUE(buyer_id,product_id,channel)
);
CREATE INDEX IF NOT EXISTS conversations_buyer ON conversations(buyer_id,updated_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS conversations_seller ON conversations(seller_id,channel,updated_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS conversations_platform ON conversations(channel,updated_at DESC,id DESC);
CREATE TABLE IF NOT EXISTS conversation_messages (
 id INTEGER PRIMARY KEY,conversation_id INTEGER NOT NULL REFERENCES conversations(id),sender_id INTEGER NOT NULL REFERENCES users(id),sender_portal TEXT NOT NULL,body TEXT NOT NULL,request_key TEXT NOT NULL,created_at TEXT NOT NULL,
 UNIQUE(conversation_id,sender_id,request_key)
);
CREATE INDEX IF NOT EXISTS conversation_history ON conversation_messages(conversation_id,id);
CREATE INDEX IF NOT EXISTS conversation_send_rate ON conversation_messages(sender_id,created_at);
CREATE TABLE IF NOT EXISTS conversation_reads (
 conversation_id INTEGER NOT NULL REFERENCES conversations(id),user_id INTEGER NOT NULL REFERENCES users(id),portal TEXT NOT NULL,last_id INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(conversation_id,user_id,portal)
);
CREATE TABLE IF NOT EXISTS report_evidence(id TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),mime TEXT NOT NULL,body BLOB NOT NULL,created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS report_evidence_owner ON report_evidence(user_id,created_at);

CREATE INDEX IF NOT EXISTS orders_buyer_product ON orders(buyer_id,product_id,id DESC);
