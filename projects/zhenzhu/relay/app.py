"""Encrypted store-and-forward relay. No ledger, AI, static files or decryption keys.

Run behind the supplied HTTPS reverse proxy. DB writes commit before acceptance.
Receivers acknowledge only after their local database commits.
"""
import base64
from contextlib import contextmanager
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import secrets
import sqlite3
import time

ID = re.compile(r'^[A-Za-z0-9_-]{16,128}$')
DEVICE = re.compile(r'^device-[A-Za-z0-9-]{1,80}$')
MAX_BODY = 260000


class Failure(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


def require(condition, message='请求格式无效。', status=400):
    if not condition:
        raise Failure(status, message)


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def encrypted(value):
    require(isinstance(value, dict) and set(value) == {'iv', 'cipher'}, '仅接受加密消息。')
    try:
        require(isinstance(value['iv'], str) and len(value['iv']) == 16)
        require(isinstance(value['cipher'], str) and 24 <= len(value['cipher']) <= 240000)
        require(len(base64.b64decode(value['iv'], validate=True)) == 12)
        require(len(base64.b64decode(value['cipher'], validate=True)) >= 16)
    except (ValueError, TypeError):
        raise Failure(400, '加密消息格式无效。') from None
    return json.dumps(value, separators=(',', ':'))


def identity(p):
    device, name = p.get('device'), p.get('name')
    require(isinstance(device, str) and DEVICE.fullmatch(device))
    require(isinstance(name, str) and 1 <= len(name.strip()) <= 40, '请填写设备名称。')
    return device, name.strip()


SCHEMA = '''
CREATE TABLE IF NOT EXISTS pairs (
 id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, guest_token TEXT,
 owner_id TEXT NOT NULL, guest_id TEXT, owner_name TEXT NOT NULL, guest_name TEXT,
 scope TEXT NOT NULL, phase TEXT NOT NULL, expires INTEGER NOT NULL,
 owner_seen REAL DEFAULT 0, guest_seen REAL DEFAULT 0,
 owner_delivered INTEGER DEFAULT 0, guest_delivered INTEGER DEFAULT 0,
 owner_proof TEXT, guest_proof TEXT);
CREATE TABLE IF NOT EXISTS mail (
 seq INTEGER PRIMARY KEY AUTOINCREMENT, pair_id TEXT NOT NULL REFERENCES pairs(id) ON DELETE CASCADE,
 sender TEXT NOT NULL, message_id TEXT NOT NULL, kind TEXT NOT NULL, envelope TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS mail_recipient ON mail(pair_id,sender,seq);
CREATE TABLE IF NOT EXISTS receipts (
 pair_id TEXT NOT NULL REFERENCES pairs(id) ON DELETE CASCADE,
 sender TEXT NOT NULL, message_id TEXT NOT NULL, hash TEXT NOT NULL, seq INTEGER NOT NULL,
 PRIMARY KEY(pair_id,sender,message_id));
CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, bucket INTEGER NOT NULL, count INTEGER NOT NULL);
'''


class Relay:
    def __init__(self, path, enrollment, origins=(), hosts=(), proxy_ips=()):
        require(isinstance(enrollment, str) and len(enrollment) >= 32 and not enrollment.startswith('REPLACE_'),
                '必须配置至少 32 字符的设备接入码。', 503)
        self.path = Path(path)
        self.enrollment = enrollment
        self.origins, self.hosts = set(origins), set(hosts)
        self.proxy_ips = set(proxy_ips)
        self.path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        with self.connection() as db:
            db.executescript(SCHEMA)
        os.chmod(self.path, 0o600)

    @contextmanager
    def connection(self):
        db = sqlite3.connect(self.path, timeout=10)
        db.row_factory = sqlite3.Row
        db.execute('PRAGMA foreign_keys=ON')
        db.execute('PRAGMA journal_mode=DELETE')
        db.execute('PRAGMA synchronous=FULL')
        db.execute('PRAGMA secure_delete=ON')
        try:
            yield db
        finally:
            db.close()

    def dispatch(self, action, p):
        require(isinstance(p, dict))
        with self.connection() as db, db:
            db.execute('BEGIN IMMEDIATE')
            return self._dispatch(db, action, p)

    def _dispatch(self, db, action, p):
        now = time.time()
        if action == 'create':
            code = p.get('enrollment', '')
            require(isinstance(code, str) and len(code) <= 256 and
                    hmac.compare_digest(digest(code), digest(self.enrollment)), '设备接入码无效。', 403)
            device, name = identity(p)
            scope = p.get('scope')
            require(scope in ('family', 'all'), '请选择授权账本范围。')
            db.execute("DELETE FROM pairs WHERE phase != 'active' AND expires < ?", (now,))
            require(db.execute('SELECT count(*) FROM pairs').fetchone()[0] < 100,
                    '设备配对数量已满，请先解除不用的配对。', 409)
            pair, token = secrets.token_urlsafe(24), secrets.token_urlsafe(32)
            expires = int(now + 300)
            db.execute('INSERT INTO pairs(id,owner_token,owner_id,owner_name,scope,phase,expires) VALUES(?,?,?,?,?,?,?)',
                       (pair, digest(token), device, name, scope, 'waiting', expires))
            return dict(pair=pair, token=token, expires=expires, scope=scope, mode='cloud-relay-v1')
        pair = p.get('pair')
        require(isinstance(pair, str) and ID.fullmatch(pair), '配对凭证无效。', 403)
        row = db.execute('SELECT * FROM pairs WHERE id=?', (pair,)).fetchone()
        if action == 'revoke' and row is None:
            return {'revoked': True}  # Retry after a lost successful revoke response.
        require(row and (row['phase'] == 'active' or row['expires'] >= now),
                '配对已到期或已解除，请重新配对。', 403)
        if action == 'join':
            device, name = identity(p)
            require(row['phase'] == 'waiting' and device != row['owner_id'], '配对码已使用，请重新生成。', 409)
            proof, token = encrypted(p.get('proof')), secrets.token_urlsafe(32)
            db.execute("UPDATE pairs SET guest_id=?,guest_name=?,guest_token=?,guest_proof=?,phase='review',guest_seen=? WHERE id=?",
                       (device, name, digest(token), proof, now, pair))
            return dict(token=token, owner=row['owner_name'], ownerDevice=row['owner_id'], scope=row['scope'], phase='review')
        token = p.get('token')
        require(isinstance(token, str) and 16 <= len(token) <= 128, '配对凭证无效。', 403)
        hashed = digest(token)
        role = 'owner' if hmac.compare_digest(hashed, row['owner_token']) else (
            'guest' if row['guest_token'] and hmac.compare_digest(hashed, row['guest_token']) else None)
        require(role is not None, '配对凭证无效。', 403)
        other = 'guest' if role == 'owner' else 'owner'
        db.execute('UPDATE pairs SET ' + role + '_seen=? WHERE id=?', (now, pair))
        if action == 'revoke':
            db.execute('DELETE FROM pairs WHERE id=?', (pair,))
            return {'revoked': True}
        if action == 'approve':
            require(role == 'owner' and row['phase'] in ('review', 'active'), '不能确认此设备。', 403)
            if row['phase'] == 'active':
                return {'phase': 'active'}
            db.execute("UPDATE pairs SET phase='active',owner_proof=? WHERE id=?", (encrypted(p.get('proof')), pair))
            return {'phase': 'active'}
        if action == 'send':
            require(row['phase'] == 'active', '双方尚未确认配对。', 403)
            message_id, kind = p.get('messageId'), p.get('kind')
            require(isinstance(message_id, str) and ID.fullmatch(message_id))
            require(kind in ('data', 'ack'))
            body = encrypted(p.get('envelope'))
            hashed = digest(kind + body)
            receipt = db.execute('SELECT hash,seq FROM receipts WHERE pair_id=? AND sender=? AND message_id=?',
                                 (pair, role, message_id)).fetchone()
            if receipt:
                require(hmac.compare_digest(receipt['hash'], hashed), '重复消息编号内容不一致。', 409)
                return dict(queued=True, seq=receipt['seq'], duplicate=True)
            count = db.execute('SELECT count(*) FROM mail WHERE pair_id=? AND sender=? AND kind=?', (pair, role, kind)).fetchone()[0]
            require(count < (400 if kind == 'data' else 800), '中转队列已满，本机记录仍保留，等待对方接收。', 409)
            # Receipts contain only random ids and ciphertext hashes, never bill contents.
            require(db.execute('SELECT count(*) FROM receipts WHERE pair_id=?', (pair,)).fetchone()[0] < 100000,
                    '此配对的传输记录已达上限，请导出备份后解除并重新配对。', 409)
            seq = db.execute('INSERT INTO mail(pair_id,sender,message_id,kind,envelope) VALUES(?,?,?,?,?)',
                             (pair, role, message_id, kind, body)).lastrowid
            db.execute('INSERT INTO receipts VALUES(?,?,?,?,?)', (pair, role, message_id, hashed, seq))
            return dict(queued=True, seq=seq, duplicate=False)
        if action == 'poll':
            cursor = p.get('cursor', 0)
            require(type(cursor) is int and 0 <= cursor <= row[role + '_delivered'], '接收确认超出已投递范围。')
            db.execute('DELETE FROM mail WHERE pair_id=? AND sender=? AND seq<=?', (pair, other, cursor))
            rows = db.execute('SELECT seq,envelope FROM mail WHERE pair_id=? AND sender=? AND seq>? ORDER BY seq LIMIT 10',
                              (pair, other, cursor)).fetchall() if row['phase'] == 'active' else []
            if rows:
                db.execute('UPDATE pairs SET ' + role + '_delivered=max(' + role + '_delivered,?) WHERE id=?', (rows[-1]['seq'], pair))
            return dict(phase=row['phase'], scope=row['scope'], peer=row[other + '_name'], peerDevice=row[other + '_id'],
                        peerOnline=now - row[other + '_seen'] < 15,
                        proof=json.loads(row[other + '_proof']) if row[other + '_proof'] else None,
                        messages=[dict(seq=m['seq'], envelope=json.loads(m['envelope'])) for m in rows], mode='cloud-relay-v1')
        raise Failure(404, '接口不存在。')

    def rate(self, ip, action):
        # Shared between workers; do not store addresses or request contents.
        bucket = int(time.time() // 60)
        key = digest(ip + ':' + ('enroll' if action in ('create', 'join') else 'api'))
        with self.connection() as db, db:
            db.execute('BEGIN IMMEDIATE')
            db.execute('DELETE FROM rate_limits WHERE bucket<?', (bucket - 2,))
            db.execute('INSERT INTO rate_limits VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN bucket=excluded.bucket THEN count+1 ELSE 1 END,bucket=excluded.bucket', (key, bucket))
            count = db.execute('SELECT count FROM rate_limits WHERE key=?', (key,)).fetchone()[0]
        require(count <= (20 if action in ('create', 'join') else 600), '请求较频繁，请稍后重试。', 429)

    def __call__(self, env, start_response):
        origin = env.get('HTTP_ORIGIN')
        headers = [('Content-Type', 'application/json; charset=utf-8'), ('Cache-Control', 'no-store'),
                   ('X-Content-Type-Options', 'nosniff'), ('Vary', 'Origin')]
        status, result = 200, None
        try:
            require(not self.hosts or env.get('HTTP_HOST', '').split(':')[0] in self.hosts, '服务地址不匹配。', 403)
            require(not origin or origin in self.origins, '此页面未获准连接中转服务。', 403)
            if origin:
                headers += [('Access-Control-Allow-Origin', origin), ('Access-Control-Allow-Methods', 'POST, GET, OPTIONS'),
                            ('Access-Control-Allow-Headers', 'Content-Type'), ('Access-Control-Max-Age', '600')]
            method, path = env.get('REQUEST_METHOD'), env.get('PATH_INFO', '')
            if method == 'OPTIONS':
                result = {}
            elif method == 'GET' and path == '/health':
                result = dict(service='zhenzhu-relay', protocol=1, mode='encrypted-store-forward')
            else:
                require(method == 'POST' and path.startswith('/api/sync/'), '接口不存在。', 404)
                action = path.removeprefix('/api/sync/')
                require(action in ('create', 'join', 'approve', 'send', 'poll', 'revoke'), '接口不存在。', 404)
                peer = env.get('REMOTE_ADDR', '')
                # Only the configured local reverse proxy may supply this header.
                # Nginx overwrites it, so Internet clients cannot choose their limit bucket.
                if peer in self.proxy_ips:
                    peer = env.get('HTTP_X_REAL_IP') or peer
                self.rate(peer, action)
                require(env.get('CONTENT_TYPE', '').split(';')[0] == 'application/json')
                size = int(env.get('CONTENT_LENGTH') or '0')
                require(0 < size <= MAX_BODY, '请求过大。', 413)
                result = self.dispatch(action, json.loads(env['wsgi.input'].read(size)))
        except Failure as e:
            status, result = e.status, {'error': e.message}
        except (ValueError, TypeError, UnicodeError):
            status, result = 400, {'error': '请求格式无效。'}
        except sqlite3.Error:
            status, result = 503, {'error': '中转站暂时无法保存，请稍后重试。账目仍留在手机。'}
        body = json.dumps(result, ensure_ascii=False, separators=(',', ':')).encode()
        headers.append(('Content-Length', str(len(body))))
        if status == 429:
            headers.append(('Retry-After', '60'))
        labels = {200:'OK', 400:'Bad Request', 403:'Forbidden', 404:'Not Found', 409:'Conflict', 413:'Content Too Large', 429:'Too Many Requests', 503:'Service Unavailable'}
        start_response(str(status) + ' ' + labels[status], headers)
        return [body]


def create_app():
    return Relay(os.environ.get('RELAY_DB', '/data/relay.sqlite3'), os.environ.get('RELAY_ENROLLMENT_CODE', ''),
                 filter(None, os.environ.get('RELAY_ORIGINS', '').split(',')),
                 filter(None, os.environ.get('RELAY_HOSTS', '').split(',')),
                 filter(None, os.environ.get('RELAY_PROXY_IPS', '').split(',')))
