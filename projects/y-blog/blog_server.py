#!/usr/bin/env python3
"""Serve the blog and its private SQLite account service on one local origin."""
import argparse
import functools
import http.server
import json
import mimetypes
import re
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from blog_service import BlogStore, RuleError
from preview_server import RangeHandler

ROOT = Path(__file__).resolve().parent

def public_origin(value):
    """Validate an explicitly configured external HTTPS origin, never a wildcard."""
    try:
        parsed = urlsplit(value)
        port = parsed.port
    except ValueError:
        raise argparse.ArgumentTypeError('公网来源的端口不正确') from None
    if (parsed.scheme != 'https' or not parsed.hostname or
        parsed.username is not None or parsed.password is not None or
        parsed.path not in ('', '/') or parsed.query or parsed.fragment or
        re.search(r'[\s*\\]', value) or
        not re.fullmatch(r'[A-Za-z0-9.\-\[\]:]+', parsed.netloc) or
        port == 0):
        raise argparse.ArgumentTypeError('公网来源须为 https://域名，可带端口，不能含路径或通配符')
    return 'https://' + parsed.netloc.lower()

class BlogHandler(RangeHandler):
    def external_secure_cookie(self):
        return 'https://' + self.headers.get('Host', '') in getattr(self.server, 'public_origins', ())

    def request_origin_allowed(self):
        host = self.headers.get('Host', '')
        origin = self.headers.get('Origin', '')
        local = {f'http://127.0.0.1:{self.server.server_port}',
                 f'http://localhost:{self.server.server_port}'}
        allowed = local | set(getattr(self.server, 'public_origins', ()))
        return origin in allowed and urlsplit(origin).netloc == host

    def end_headers(self):
        # RangeHandler adds static revalidation; API responses must not be stored.
        if urlsplit(self.path).path.startswith('/api/'):
            return http.server.SimpleHTTPRequestHandler.end_headers(self)
        return super().end_headers()

    def json_response(self, value, status=200, cookie=None, clear_cookie=False, auth_cookie=None):
        raw = json.dumps(value,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length',str(len(raw)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Cache-Control','no-store')
        secure = '; Secure' if self.external_secure_cookie() else ''
        if cookie:self.send_header('Set-Cookie',f'fanren_session={cookie}; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000{secure}')
        if auth_cookie:self.send_header('Set-Cookie',f'fanren_auth_session={auth_cookie}; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000{secure}')
        if clear_cookie:
            self.send_header('Set-Cookie','fanren_auth_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'+secure)
            self.send_header('Set-Cookie','fanren_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'+secure)
        self.end_headers()
        try:self.wfile.write(raw)
        except (BrokenPipeError,ConnectionResetError):pass

    def session_token(self, name='fanren_auth_session'):
        jar=SimpleCookie()
        try:jar.load(self.headers.get('Cookie',''))
        except Exception:pass
        token=jar.get(name)
        return token.value if token else ''

    def identity(self, create=True):
        store=self.server.store
        with store.lock:
            authenticated=store.session(self.session_token())
            if authenticated and store.db.execute('SELECT 1 FROM auth_credentials WHERE account_id=?',(authenticated,)).fetchone():
                return authenticated,None
            guest=store.session(self.session_token('fanren_session'))
            if guest:
                row=store.db.execute('SELECT is_owner FROM accounts WHERE id=?',(guest,)).fetchone()
                registered=store.db.execute('SELECT 1 FROM auth_credentials WHERE account_id=?',(guest,)).fetchone()
                if row and not row['is_owner'] and not registered:return guest,None
            # A late anonymous response can only change the anonymous cookie. It
            # cannot overwrite the separate cookie created by password login.
            return store.new_session() if create else (None,None)

    def do_GET(self):
        path=urlsplit(self.path).path
        if path.startswith('/uploads/'):
            name=path[9:]
            if not re.fullmatch(r'[a-f0-9]{64}\.(?:webp|png|jpg)',name):return self.send_error(404)
            file=self.server.store.avatars/name
            if not file.is_file():return self.send_error(404)
            raw=file.read_bytes();self.send_response(200)
            self.send_header('Content-Type',mimetypes.guess_type(file)[0] or 'application/octet-stream')
            self.send_header('Content-Length',str(len(raw)));self.send_header('X-Content-Type-Options','nosniff');self.end_headers();self.wfile.write(raw);return
        if not path.startswith('/api/'):return super().do_GET()
        try:
            account,cookie=self.identity(create=path=='/api/account')
            if path=='/api/account':value=self.server.store.view(account)
            elif path=='/api/auth/session':value=self.server.store.auth.session(self.session_token())
            elif path=='/api/content':value=self.server.store.cms.public()
            elif path=='/api/admin':value=self.server.store.cms.snapshot(account)
            elif path=='/api/admin/export':value=self.server.store.cms.export(account)
            elif path=='/api/admin/community':
                query=parse_qs(urlsplit(self.path).query)
                value=self.server.store.cms.community(account,query.get('kind',[None])[0])
            elif path=='/api/community':
                query=parse_qs(urlsplit(self.path).query)
                value=self.server.store.entries(query.get('kind',['forum'])[0],int(query.get('target',['0'])[0]))
            else:raise RuleError('接口不存在',404)
            self.json_response(value,cookie=cookie)
        except RuleError as exc:self.json_response({'message':str(exc),**({'code':exc.code} if hasattr(exc,'code') else {})},exc.status)
        except (TypeError,ValueError):self.json_response({'message':'请求参数不正确'},400)

    def mutate(self):
        path=urlsplit(self.path).path
        if not self.request_origin_allowed():
            return self.json_response({'message':'请从博客页面操作'},403)
        try:
            length=int(self.headers.get('Content-Length','0'))
            limit=8192 if path.startswith('/api/auth/') else 2100000
            if not 0 < length <= limit:raise RuleError('请求内容过大',413)
            if not self.headers.get('Content-Type','').startswith('application/json'):raise RuleError('请求格式不正确',415)
            body=json.loads(self.rfile.read(length))
            if not isinstance(body,dict):raise RuleError('请求格式不正确')
            if path.startswith('/api/auth/') and self.command=='POST':
                auth=self.server.store.auth;ip=self.client_address[0]
                if path=='/api/auth/register':return self.json_response(auth.register(body,ip))
                if path=='/api/auth/login':
                    value,cookie=auth.login(body,ip,self.session_token())
                    previous_guest=self.session_token('fanren_session')
                    if previous_guest:auth.logout(previous_guest)
                    return self.json_response(value,auth_cookie=cookie)
                if path=='/api/auth/logout':
                    if body:raise RuleError('请求字段不正确')
                    value=auth.logout(self.session_token())
                    previous_guest=self.session_token('fanren_session')
                    if previous_guest:auth.logout(previous_guest)
                    return self.json_response(value,clear_cookie=True)
                if path=='/api/auth/recovery-code':return self.json_response(auth.recovery_code(body,ip))
                if path=='/api/auth/reset-password':return self.json_response(auth.reset_password(body,ip),clear_cookie=True)
                raise RuleError('接口不存在',404)
            if path=='/api/owner/claim' and self.command=='POST':
                account,cookie=self.server.store.claim_owner(body.get('token'),body.get('legacyDwellMs',0))
                return self.json_response(self.server.store.view(account),cookie=cookie)
            account,cookie=self.identity(create=False)
            if account is None:
                return self.json_response({'message':'登录状态已失效，请重新登录。','code':'AUTH_REQUIRED'},401)
            if path=='/api/account' and self.command=='PATCH':value=self.server.store.update_profile(account,body)
            elif path=='/api/checkin' and self.command=='POST':value=self.server.store.checkin(account)
            elif path=='/api/heartbeat' and self.command=='POST':value=self.server.store.heartbeat(account,body)
            elif path=='/api/community' and self.command=='POST':value=self.server.store.create_entry(account,body)
            elif path=='/api/community/like' and self.command=='POST':value=self.server.store.like_entry(account,body)
            elif path=='/api/admin/content' and self.command=='POST':value=self.server.store.cms.save(account,body)
            elif path=='/api/admin/content/state' and self.command=='POST':value=self.server.store.cms.set_state(account,body)
            elif path=='/api/admin/settings' and self.command=='PATCH':value=self.server.store.cms.save_settings(account,body)
            elif path=='/api/admin/community/state' and self.command=='POST':value=self.server.store.cms.moderate(account,body)
            else:raise RuleError('接口不存在',404)
            self.json_response(value,cookie=cookie)
        except RuleError as exc:self.json_response({'message':str(exc),**({'code':exc.code} if hasattr(exc,'code') else {})},exc.status)
        except (ValueError,TypeError,OverflowError):self.json_response({'message':'请求参数不正确'},400)
        except Exception:
            self.log_error('account service request failed')
            self.json_response({'message':'暂时无法保存，请稍后重试'},500)

    do_POST=mutate
    do_PATCH=mutate

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,default=8788)
    parser.add_argument('--directory',default=str(ROOT/'site'))
    parser.add_argument('--data-directory',default=str(ROOT/'data/blog'))
    parser.add_argument('--public-origin',action='append',type=public_origin,default=[],
                        help='允许的公网HTTPS来源，例如 https://blog.example.com；可重复指定')
    parser.add_argument('--renew-owner-link',action='store_true')
    args=parser.parse_args()
    seed=json.loads((ROOT/'backend/content-seed.json').read_text())
    store=BlogStore(args.data_directory,seed)
    if args.renew_owner_link:
        print('站主恢复令牌已写入：'+str(store.renew_owner_token()))
    else:
        server=http.server.ThreadingHTTPServer(('127.0.0.1',args.port),functools.partial(BlogHandler,directory=str(Path(args.directory).resolve())))
        server.store=store
        server.public_origins=frozenset(args.public_origin)
        print(f'博客：http://127.0.0.1:{args.port}/#home',flush=True)
        server.serve_forever()
