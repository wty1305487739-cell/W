// 仅初始化新ERP账号，绝不覆盖已有账号；不提供人工找回或重置入口。
import { openDatabase,now } from '../server/db.mjs';
import {normalizeEmail,validEmail,validPassword,hashLoginPassword,newRecoveryKey} from '../server/auth-crypto.mjs';
import {existsSync} from 'node:fs';
if(existsSync('.env'))process.loadEnvFile('.env');
const email=normalizeEmail(process.env.ADMIN_EMAIL),phone=process.env.ADMIN_PHONE||null,password=process.env.ADMIN_PASSWORD;
if(!validEmail(email)||!validPassword(password)||(phone&&!/^1\d{10}$/.test(phone))){console.error('通过 ADMIN_EMAIL、ADMIN_PASSWORD 提供邮箱与8至128位密码；ADMIN_PHONE仅为选填旧资料。');process.exit(1);}
const db=openDatabase(process.env.DB_PATH||'data/app.sqlite');
if(db.prepare("SELECT id FROM users WHERE (email<>'' AND email=? COLLATE NOCASE) OR (? IS NOT NULL AND phone=?)").get(email,phone,phone)){console.error('账号资料已存在；本命令不会覆盖现有账号。');db.close();process.exit(1);}
const hashed=await hashLoginPassword(password),secret=newRecoveryKey();
db.exec('BEGIN IMMEDIATE');try{const result=db.prepare("INSERT INTO users(phone,email,name,password,role,recovery_key_hash,recovery_key_issued_at,created_at) VALUES(?,?,?,?,'admin',?,?,?)").run(phone,email,'平台管理员',hashed,secret.hash,now(),now());for(const asset of ['cash','credit'])db.prepare('INSERT INTO wallets(user_id,asset) VALUES(?,?)').run(Number(result.lastInsertRowid),asset);db.exec('COMMIT');console.log('新ERP账号已创建，未产生期初资产。恢复密钥仅本次输出，请由账号本人离线保存：');console.log(secret.key);}catch(e){db.exec('ROLLBACK');throw e;}finally{db.close();}
