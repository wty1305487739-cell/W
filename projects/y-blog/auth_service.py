"""Password accounts whose identity lives in SQLite, independent of a browser.

The existing accounts row owns profile, cultivation and content. Credentials only
authenticate that row; registration never assigns an owner role.
"""
from __future__ import annotations
import base64
import hashlib
import hmac
import re
import secrets
import sqlite3
import unicodedata
from datetime import datetime

from blog_service import RuleError, SHANGHAI

ITERATIONS=600000
PHONE=re.compile(r'1[3-9][0-9]{9}')

class AuthError(RuleError):
    def __init__(self,code,message,status=400):
        super().__init__(message,status)
        self.code=code

def phone_value(value):
    if not isinstance(value,str):raise AuthError('USERNAME_INVALID','请输入中国大陆11位手机号。')
    phone=re.sub(r'[\s-]','',value)
    if phone.startswith('+86'):phone=phone[3:]
    if not PHONE.fullmatch(phone):raise AuthError('USERNAME_INVALID','请输入中国大陆11位手机号，可使用 +86、空格或短横线。')
    return phone

def nickname_value(value,maximum=20):
    if not isinstance(value,str):raise AuthError('NICKNAME_INVALID',f'昵称需为1至{maximum}个字。')
    value=value.strip()
    if not 1<=len(value)<=maximum or any(unicodedata.category(c).startswith('C') for c in value):raise AuthError('NICKNAME_INVALID',f'昵称需为1至{maximum}个字，不能含控制或隐藏字符。')
    return value

def nickname_key(value):
    return unicodedata.normalize('NFKC',value.strip()).casefold()

def password_value(value):
    if not isinstance(value,str) or not 8<=len(value)<=128 or any(unicodedata.category(c)=='Cs' for c in value):raise AuthError('PASSWORD_INVALID','密码需为8至128个字符，可包含空格和中文。')
    return value

def derive(value,salt):
    return hashlib.pbkdf2_hmac('sha256',value.encode('utf-8'),salt,ITERATIONS,32)

def recovery_value(value):
    if not isinstance(value,str):return ''
    value=re.sub(r'[\s-]','',value).upper()
    return value if re.fullmatch(r'[A-Z2-7]{32}',value) else ''

def new_recovery():
    raw=base64.b32encode(secrets.token_bytes(20)).decode('ascii')
    return raw,'-'.join(raw[i:i+4] for i in range(0,len(raw),4))

class AuthStore:
    def __init__(self,store):
        self.store=store;self.db=store.db;self.lock=store.lock
        self.failures={}
        self.dummy_salt=secrets.token_bytes(16);self.dummy_digest=secrets.token_bytes(32)
        self.db.execute('PRAGMA foreign_keys=ON')
        with self.lock,self.db:
            self.db.executescript('''
            CREATE TABLE IF NOT EXISTS auth_credentials(
                account_id INTEGER PRIMARY KEY REFERENCES accounts(id),
                phone TEXT NOT NULL UNIQUE,
                nickname_key TEXT NOT NULL UNIQUE,
                password_salt BLOB NOT NULL,
                password_digest BLOB NOT NULL,
                recovery_salt BLOB NOT NULL,
                recovery_digest BLOB NOT NULL,
                iterations INTEGER NOT NULL,
                created REAL NOT NULL,
                changed REAL NOT NULL
            );
            ''')
        # Credential-bearing files must not inherit world-readable preview modes.
        self.store.directory.chmod(0o700)
        for filename in ('blog.sqlite3','blog.sqlite3-wal','blog.sqlite3-shm'):
            path=self.store.directory/filename
            if path.exists():path.chmod(0o600)

    def owner_has_credentials(self):
        return bool(self.db.execute('SELECT 1 FROM auth_credentials c JOIN accounts a ON a.id=c.account_id WHERE a.is_owner=1').fetchone())

    def _validate_body(self,body,fields):
        if not isinstance(body,dict) or set(body)-set(fields):raise AuthError('REQUEST_INVALID','请求字段不正确。')

    def _check_attempt(self,kind,phone,ip):
        now=self.store.clock()
        keys=[(kind,'phone',phone),(kind,'ip',str(ip or 'local'))]
        for key,limit in zip(keys,(8,30)):
            recent=[t for t in self.failures.get(key,[]) if now-t<600]
            if recent:self.failures[key]=recent
            else:self.failures.pop(key,None)
            if len(recent)>=limit:raise AuthError('RATE_LIMITED','尝试次数较多，请10分钟后再试。',429)
        return keys

    def _failed(self,keys):
        now=self.store.clock()
        for key in keys:self.failures.setdefault(key,[]).append(now)
        if len(self.failures)>4096:
            self.failures={key:[t for t in value if now-t<600] for key,value in self.failures.items() if any(now-t<600 for t in value)}
            if len(self.failures)>4096:
                for key in list(self.failures)[:len(self.failures)-4096]:self.failures.pop(key,None)

    def _success(self,keys):
        # A successful account cannot clear other accounts' IP-wide failures.
        self.failures.pop(keys[0],None)

    def _available_nickname(self,name,account_id=None):
        key=nickname_key(name)
        row=self.db.execute('SELECT account_id FROM auth_credentials WHERE nickname_key=?',(key,)).fetchone()
        owner=self.db.execute('SELECT id,name FROM accounts WHERE is_owner=1').fetchone()
        if (row and row['account_id']!=account_id) or (owner and owner['id']!=account_id and nickname_key(owner['name'])==key):
            raise AuthError('NICKNAME_TAKEN','这个昵称已经有人使用，请换一个昵称。',409)
        return key

    def sync_nickname(self,account_id,name):
        """Called inside BlogStore.update_profile's existing lock/transaction."""
        registered=self.db.execute('SELECT 1 FROM auth_credentials WHERE account_id=?',(account_id,)).fetchone()
        name=nickname_value(name,20 if registered else 24)
        key=self._available_nickname(name,account_id)
        self.db.execute('UPDATE auth_credentials SET nickname_key=?,changed=? WHERE account_id=?',(key,self.store.clock(),account_id))
        return name

    def _identity(self,account_id):
        row=self.db.execute('SELECT a.id,a.name,a.created,c.phone FROM accounts a JOIN auth_credentials c ON a.id=c.account_id WHERE a.id=?',(account_id,)).fetchone()
        if not row:return None
        return {'id':row['id'],'username':row['phone'],'nickname':row['name'],'createdAt':datetime.fromtimestamp(row['created'],SHANGHAI).isoformat()}

    def _authenticated_view(self,account_id):
        view=self.store.view(account_id)
        return {'account':self._identity(account_id),'profile':view['profile'],'accountView':view}

    def register(self,body,ip='local'):
        self._validate_body(body,('username','nickname','password'))
        phone=phone_value(body.get('username'));name=nickname_value(body.get('nickname'));password=password_value(body.get('password'))
        with self.lock,self.db:
            keys=self._check_attempt('register',phone,ip)
            if self.db.execute('SELECT 1 FROM auth_credentials WHERE phone=?',(phone,)).fetchone():
                self._failed(keys);raise AuthError('USERNAME_TAKEN','这个手机号已经注册，请直接登录或找回密码。',409)
            key=self._available_nickname(name)
            now=self.store.clock();salt=secrets.token_bytes(16);recovery_salt=secrets.token_bytes(16)
            raw,code=new_recovery();digest=derive(password,salt);recovery_digest=derive(raw,recovery_salt)
            try:
                cursor=self.db.execute('INSERT INTO accounts(name,avatar,created) VALUES(?,?,?)',(name,'/assets/zhangtian-bottle-jade-hd.png',now))
                account_id=cursor.lastrowid
                self.db.execute('INSERT INTO auth_credentials VALUES(?,?,?,?,?,?,?,?,?,?)',(account_id,phone,key,salt,digest,recovery_salt,recovery_digest,ITERATIONS,now,now))
            except sqlite3.IntegrityError:raise AuthError('ACCOUNT_CONFLICT','手机号或昵称刚被使用，请换一个或直接登录。',409)
            return {'account':self._identity(account_id),'recoveryCode':code}

    def login(self,body,ip='local',previous_token=''):
        self._validate_body(body,('username','password'))
        phone=phone_value(body.get('username'));password=password_value(body.get('password'))
        with self.lock,self.db:
            keys=self._check_attempt('login',phone,ip)
            row=self.db.execute('SELECT * FROM auth_credentials WHERE phone=?',(phone,)).fetchone()
            calculated=derive(password,row['password_salt'] if row else self.dummy_salt)
            valid=hmac.compare_digest(calculated,row['password_digest'] if row else self.dummy_digest)
            if not row or not valid:
                self._failed(keys);raise AuthError('INVALID_CREDENTIALS','手机号或密码不正确。',401)
            self._success(keys)
            if previous_token:self.db.execute('DELETE FROM sessions WHERE token_hash=?',(self.store.digest(previous_token),))
            account_id,token=self.store.new_session(row['account_id'])
            return self._authenticated_view(account_id),token

    def session(self,token):
        with self.lock:
            account_id=self.store.session(token)
            if not account_id or self._identity(account_id) is None:return {'account':None}
            return self._authenticated_view(account_id)

    def logout(self,token):
        with self.lock,self.db:
            if token:self.db.execute('DELETE FROM sessions WHERE token_hash=?',(self.store.digest(token),))
        return {'account':None,'message':'已退出登录。'}

    def recovery_code(self,body,ip='local'):
        self._validate_body(body,('username','password'))
        phone=phone_value(body.get('username'));password=password_value(body.get('password'))
        with self.lock,self.db:
            keys=self._check_attempt('recovery',phone,ip)
            row=self.db.execute('SELECT * FROM auth_credentials WHERE phone=?',(phone,)).fetchone()
            calculated=derive(password,row['password_salt'] if row else self.dummy_salt)
            valid=hmac.compare_digest(calculated,row['password_digest'] if row else self.dummy_digest)
            if not row or not valid:
                self._failed(keys);raise AuthError('INVALID_CREDENTIALS','手机号或密码不正确。',401)
            self._success(keys);raw,code=new_recovery();salt=secrets.token_bytes(16)
            self.db.execute('UPDATE auth_credentials SET recovery_salt=?,recovery_digest=?,changed=? WHERE account_id=?',(salt,derive(raw,salt),self.store.clock(),row['account_id']))
            return {'account':self._identity(row['account_id']),'recoveryCode':code}

    def reset_password(self,body,ip='local'):
        self._validate_body(body,('username','recoveryCode','newPassword'))
        phone=phone_value(body.get('username'));password=password_value(body.get('newPassword'));recovery=recovery_value(body.get('recoveryCode'))
        with self.lock,self.db:
            keys=self._check_attempt('recovery',phone,ip)
            row=self.db.execute('SELECT * FROM auth_credentials WHERE phone=?',(phone,)).fetchone()
            calculated=derive(recovery or 'invalid recovery code',row['recovery_salt'] if row else self.dummy_salt)
            valid=hmac.compare_digest(calculated,row['recovery_digest'] if row else self.dummy_digest)
            if not row or not recovery or not valid:
                self._failed(keys);raise AuthError('INVALID_RECOVERY','手机号或恢复码不正确。',401)
            self._success(keys)
            raw,code=new_recovery();salt=secrets.token_bytes(16);recovery_salt=secrets.token_bytes(16)
            self.db.execute('UPDATE auth_credentials SET password_salt=?,password_digest=?,recovery_salt=?,recovery_digest=?,changed=? WHERE account_id=?',(salt,derive(password,salt),recovery_salt,derive(raw,recovery_salt),self.store.clock(),row['account_id']))
            self.db.execute('DELETE FROM sessions WHERE account_id=?',(row['account_id'],))
            self.store.ticks.pop(row['account_id'],None);self.store.activity_tabs.pop(row['account_id'],None)
            return {'account':self._identity(row['account_id']),'recoveryCode':code}

    def provision_owner(self,phone,password):
        """Local maintenance only: associate credentials with the original owner row.

        Never exposed as a public HTTP endpoint; returns the initial recovery code
        to its caller, which must store it privately without printing credentials.
        """
        phone=phone_value(phone);password=password_value(password)
        with self.lock,self.db:
            if self.owner_has_credentials():raise AuthError('OWNER_ALREADY_PROVISIONED','站主账号已经设置，不能重复初始化。',409)
            owner=self.db.execute('SELECT * FROM accounts WHERE is_owner=1').fetchone()
            if not owner:raise AuthError('OWNER_NOT_FOUND','没有可迁移的站主档案。',409)
            if self.db.execute('SELECT 1 FROM auth_credentials WHERE phone=?',(phone,)).fetchone():raise AuthError('USERNAME_TAKEN','这个手机号已经注册，不能覆盖已有账号。',409)
            key=self._available_nickname(owner['name'],owner['id'])
            raw,code=new_recovery();salt=secrets.token_bytes(16);recovery_salt=secrets.token_bytes(16);now=self.store.clock()
            self.db.execute('INSERT INTO auth_credentials VALUES(?,?,?,?,?,?,?,?,?,?)',(owner['id'],phone,key,salt,derive(password,salt),recovery_salt,derive(raw,recovery_salt),ITERATIONS,now,now))
            self.db.execute('DELETE FROM sessions WHERE account_id=?',(owner['id'],))
            self.db.execute("DELETE FROM metadata WHERE key='owner_token'")
            self.db.execute("INSERT OR REPLACE INTO metadata(key,value) VALUES('owner_claimed','1')")
            (self.store.directory/'owner-bootstrap.token').unlink(missing_ok=True)
            self.store.ticks.pop(owner['id'],None);self.store.activity_tabs.pop(owner['id'],None)
            return {'account':self._identity(owner['id']),'recoveryCode':code}
