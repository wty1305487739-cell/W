"""Ephemeral HTTP authentication checks. All phone numbers/passwords are synthetic."""
import copy
import functools
import http.client
import http.server
import json
import sys
import tempfile
import threading
import unittest
from http.cookies import SimpleCookie
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blog_service import BlogStore
from blog_server import BlogHandler
ROOT=Path(__file__).resolve().parents[1]

class QuietHandler(BlogHandler):
    def log_message(self,*args):pass

class ServerAuthHTTPTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory()
        cls.store=BlogStore(cls.temp.name,json.loads((ROOT/'backend/content-seed.json').read_text()))
        owner=cls.store.db.execute('SELECT id FROM accounts WHERE is_owner=1').fetchone()[0]
        _,cls.legacy_owner_cookie=cls.store.new_session(owner)
        cls.owner=cls.store.auth.provision_owner('13900000001','OwnerPassword2026!')
        cls.member=cls.store.auth.register({'username':'13800000001','nickname':'HTTP道友','password':'MemberPassword2026!'})
        cls.server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(ROOT/'site')))
        cls.server.store=cls.store;cls.port=cls.server.server_port
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join();cls.store.db.close();cls.temp.cleanup()

    def request(self,path,method='GET',body=None,token=None,origin='same',content_type='application/json',cookie_name='fanren_auth_session',extra_cookie=None):
        conn=http.client.HTTPConnection('127.0.0.1',self.port,timeout=10)
        headers={}
        if token:headers['Cookie']=cookie_name+'='+token
        if extra_cookie:headers['Cookie']=(headers.get('Cookie','')+'; '+extra_cookie).strip('; ')
        if origin=='same':headers['Origin']=f'http://127.0.0.1:{self.port}'
        elif origin:headers['Origin']=origin
        raw=None
        if body is not None:raw=json.dumps(body).encode();headers['Content-Type']=content_type
        conn.request(method,path,raw,headers)
        response=conn.getresponse();payload=response.read();status=response.status;header=dict(response.getheaders())
        cookie_headers=response.getheaders()
        header['Set-Cookie-All']=[v for k,v in cookie_headers if k.lower()=='set-cookie']
        conn.close()
        return status,json.loads(payload),header

    def cookie(self,headers,name='fanren_auth_session'):
        jar=SimpleCookie()
        for value in headers.get('Set-Cookie-All',[]):jar.load(value)
        return jar[name].value if name in jar else None

    def login(self,phone='13900000001',password='OwnerPassword2026!',old=None):
        status,value,headers=self.request('/api/auth/login','POST',{'username':phone,'password':password},old)
        self.assertEqual(status,200)
        return value,self.cookie(headers)

    def test_anonymous_session_does_not_create_guest(self):
        before=self.store.db.execute('SELECT count(*) FROM accounts').fetchone()[0]
        status,value,headers=self.request('/api/auth/session')
        self.assertEqual(status,200);self.assertEqual(value,{'account':None});self.assertNotIn('Set-Cookie',headers)
        self.assertEqual(before,self.store.db.execute('SELECT count(*) FROM accounts').fetchone()[0])

    def test_owner_login_recovers_same_account_across_sessions(self):
        value,cookie=self.login();other,other_cookie=self.login()
        self.assertEqual(value['account']['id'],self.owner['account']['id']);self.assertEqual(other['account']['id'],value['account']['id'])
        self.assertTrue(value['profile']['isOwner']);self.assertEqual(value['profile']['title'],'太上长老')
        self.assertNotEqual(cookie,other_cookie)
        self.assertEqual(self.request('/api/admin',token=cookie)[0],200)
        profile=self.request('/api/account',token=other_cookie)[1]['profile']
        self.assertEqual(profile['id'],value['account']['id'])
        self.assertEqual(self.request('/api/admin',token=self.legacy_owner_cookie)[0],403)

    def test_login_cookie_and_logout_are_server_side(self):
        _,_,guest_headers=self.request('/api/account')
        previous_guest=self.cookie(guest_headers,'fanren_session')
        status,value,headers=self.request('/api/auth/login','POST',{'username':'13900000001','password':'OwnerPassword2026!'},extra_cookie='fanren_session='+previous_guest)
        self.assertEqual(status,200)
        self.assertIsNone(self.store.session(previous_guest))
        for attribute in ['HttpOnly','SameSite=Strict','Path=/']:self.assertIn(attribute,headers['Set-Cookie'])
        self.assertTrue(headers['Set-Cookie'].startswith('fanren_auth_session='))
        cookie=self.cookie(headers)
        _,_,guest_headers=self.request('/api/account')
        concurrent_guest=self.cookie(guest_headers,'fanren_session')
        status,value,headers=self.request('/api/auth/logout','POST',{},cookie,extra_cookie='fanren_session='+concurrent_guest)
        self.assertEqual(status,200);self.assertIn('Max-Age=0',headers['Set-Cookie'])
        self.assertEqual({h.split('=',1)[0] for h in headers['Set-Cookie-All']},{'fanren_auth_session','fanren_session'})
        self.assertIsNone(self.store.session(cookie));self.assertEqual(self.request('/api/admin',token=cookie)[0],403)
        self.assertIsNone(self.store.session(concurrent_guest))

    def test_old_mutations_cannot_override_new_login_cookie(self):
        _,a=self.login();value,b=self.login(old=a)
        before=self.store.db.execute('SELECT count(*) FROM accounts').fetchone()[0]
        for path,method,body in [('/api/heartbeat','POST',{'active':True}),('/api/checkin','POST',{}),('/api/account','PATCH',{'name':'旧请求'})]:
            status,error,headers=self.request(path,method,body,a)
            self.assertEqual(status,401);self.assertEqual(error['code'],'AUTH_REQUIRED');self.assertNotIn('Set-Cookie',headers)
        self.assertEqual(before,self.store.db.execute('SELECT count(*) FROM accounts').fetchone()[0])
        self.assertEqual(self.request('/api/admin',token=b)[0],200)

    def test_late_guest_cookie_cannot_replace_authenticated_cookie(self):
        status,guest_view,headers=self.request('/api/account')
        self.assertEqual(status,200)
        guest_cookie=self.cookie(headers,'fanren_session')
        self.assertTrue(guest_cookie)
        self.assertEqual({h.split('=',1)[0] for h in headers['Set-Cookie-All']},{'fanren_session'})
        owner,auth_cookie=self.login()
        # This is the browser state when a pre-login guest response arrives late:
        # the guest cookie changes, while the password-authenticated one survives.
        status,session,_=self.request('/api/auth/session',token=auth_cookie,extra_cookie='fanren_session='+guest_cookie)
        self.assertEqual(status,200);self.assertEqual(session['account']['id'],owner['account']['id'])
        self.assertEqual(self.request('/api/admin',token=auth_cookie,extra_cookie='fanren_session='+guest_cookie)[0],200)

    def test_cookie_names_cannot_promote_guest_or_legacy_identity(self):
        _,owner_cookie=self.login()
        self.assertEqual(self.request('/api/auth/session',token=owner_cookie,cookie_name='fanren_session')[1],{'account':None})
        self.assertEqual(self.request('/api/admin',token=owner_cookie,cookie_name='fanren_session')[0],403)
        self.assertEqual(self.request('/api/checkin','POST',{},owner_cookie,cookie_name='fanren_session')[0],401)
        _,_,headers=self.request('/api/account')
        guest_cookie=self.cookie(headers,'fanren_session')
        self.assertEqual(self.request('/api/auth/session',token=guest_cookie)[1],{'account':None})
        self.assertEqual(self.request('/api/admin',token=guest_cookie)[0],403)

    def test_reset_revokes_sessions_and_clears_cookie(self):
        self.request('/api/auth/register','POST',{'username':'13800000009','nickname':'重置道友','password':'ResetBefore2026!'})
        value,a=self.login('13800000009','ResetBefore2026!');_,b=self.login('13800000009','ResetBefore2026!')
        status,fresh,_=self.request('/api/auth/recovery-code','POST',{'username':'13800000009','password':'ResetBefore2026!'})
        status,result,headers=self.request('/api/auth/reset-password','POST',{'username':'13800000009','recoveryCode':fresh['recoveryCode'],'newPassword':'ResetAfter2026!'},a)
        self.assertEqual(status,200);self.assertIn('Max-Age=0',headers['Set-Cookie'])
        self.assertNotEqual(result['recoveryCode'],fresh['recoveryCode'])
        for token in [a,b]:
            self.assertEqual(self.request('/api/auth/session',token=token)[1],{'account':None})
            self.assertNotIn('Set-Cookie',self.request('/api/checkin','POST',{},token)[2])
        self.assertEqual(self.login('13800000009','ResetAfter2026!')[0]['account']['id'],value['account']['id'])

    def test_registration_and_nickname_conflict(self):
        status,value,headers=self.request('/api/auth/register','POST',{'username':'+86 138-0000-0008','nickname':'注册道友','password':'RegisterPassword2026!'})
        self.assertEqual(status,200);self.assertEqual(value['account']['username'],'13800000008');self.assertNotIn('Set-Cookie',headers)
        member,cookie=self.login('13800000008','RegisterPassword2026!')
        self.assertFalse(member['profile']['isOwner']);self.assertEqual(self.request('/api/admin',token=cookie)[0],403)
        status,error,_=self.request('/api/account','PATCH',{'name':'Y.'},cookie)
        self.assertEqual(status,409);self.assertEqual(error['code'],'NICKNAME_TAKEN')
        status,error,_=self.request('/api/auth/register','POST',{'username':'13800000007','nickname':'非法角色','password':'RegisterPassword2026!','is_owner':True})
        self.assertEqual(status,400)

    def test_same_origin_body_limit_and_json(self):
        body={'username':'13900000001','password':'OwnerPassword2026!'}
        for origin in [None,'https://untrusted.example']:
            self.assertEqual(self.request('/api/auth/login','POST',body,origin=origin)[0],403)
        self.assertEqual(self.request('/api/auth/login','POST',body,content_type='text/plain')[0],415)
        self.assertEqual(self.request('/api/auth/login','POST',{'username':'13900000001','password':'x'*9000})[0],413)

    def test_private_auth_response_and_public_exports(self):
        private,cookie=self.login()
        self.assertEqual(private['account']['username'],'13900000001')
        for path in ['/api/content','/api/account','/api/admin','/api/admin/export']:
            status,data,headers=self.request(path,token=cookie)
            self.assertEqual(status,200);self.assertEqual(headers['Cache-Control'],'no-store')
            raw=json.dumps(data)
            for secret in ['13900000001','OwnerPassword2026!','password_digest','recoveryCode','recovery_digest']:
                self.assertNotIn(secret,raw)

if __name__=='__main__':unittest.main(verbosity=2)
