"""Real HTTP contract checks against an ephemeral loopback server and temporary DB."""
import copy
import functools
import http.client
import http.server
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blog_server import BlogHandler
from blog_service import BlogStore

ROOT=Path(__file__).resolve().parents[1]

class QuietHandler(BlogHandler):
    def log_message(self,*args):pass

class AdminHTTPTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory()
        cls.seed=json.loads((ROOT/'backend/content-seed.json').read_text())
        cls.store=BlogStore(cls.temp.name,copy.deepcopy(cls.seed))
        cls.server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(ROOT/'site')))
        cls.server.store=cls.store
        cls.port=cls.server.server_port
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start()
        owner=cls.store.db.execute('SELECT id FROM accounts WHERE is_owner=1').fetchone()[0]
        cls.store.auth.provision_owner('13900000001','AdminHTTPPassword2026!')
        _,cls.owner_token=cls.store.auth.login({'username':'13900000001','password':'AdminHTTPPassword2026!'})
        _,cls.guest_token=cls.store.new_session()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join();cls.store.db.close();cls.temp.cleanup()

    def request(self,path,method='GET',body=None,token=None,origin='same'):
        conn=http.client.HTTPConnection('127.0.0.1',self.port,timeout=5)
        headers={}
        if token:headers['Cookie']=('fanren_auth_session=' if token==self.owner_token else 'fanren_session=')+token
        if origin=='same':headers['Origin']=f'http://127.0.0.1:{self.port}'
        elif origin:headers['Origin']=origin
        raw=None
        if body is not None:raw=json.dumps(body).encode();headers['Content-Type']='application/json'
        conn.request(method,path,raw,headers)
        response=conn.getresponse();payload=response.read();status=response.status;header=dict(response.getheaders());conn.close()
        return status,json.loads(payload),header

    def test_public_no_session_and_no_private_material(self):
        before=self.store.db.execute('SELECT count(*) FROM accounts').fetchone()[0]
        status,data,headers=self.request('/api/content')
        self.assertEqual(status,200)
        self.assertIn('posts',data);self.assertIn('chapters',data);self.assertIn('settings',data)
        self.assertEqual(headers['Cache-Control'],'no-store')
        self.assertNotIn('Set-Cookie',headers)
        self.assertEqual(before,self.store.db.execute('SELECT count(*) FROM accounts').fetchone()[0])

    def test_anonymous_and_guest_denied(self):
        for token in [None,self.guest_token,'fake-owner-local-storage']:
            for path in ['/api/admin','/api/admin/export','/api/admin/community']:
                with self.subTest(path=path,token=bool(token)):
                    self.assertEqual(self.request(path,token=token)[0],403)

    def test_owner_can_read_snapshot(self):
        status,data,headers=self.request('/api/admin',token=self.owner_token)
        self.assertEqual(status,200);self.assertTrue(data['profile']['isOwner']);self.assertIn('collections',data)
        self.assertNotIn('Set-Cookie',headers)

    def test_origin_validation(self):
        revision=self.request('/api/admin',token=self.owner_token)[1]['revision']
        body={'revision':revision,'data':{'siteName':'不应保存'}}
        for origin in ['https://untrusted.example',None]:
            with self.subTest(origin=origin):self.assertEqual(self.request('/api/admin/settings','PATCH',body,self.owner_token,origin)[0],403)

    def test_write_publish_and_conflict(self):
        revision=self.request('/api/admin',token=self.owner_token)[1]['revision']
        body={'revision':revision,'collection':'posts','data':{'title':'HTTP合同文章','content':'测试正文','_state':'draft'}}
        status,result,_=self.request('/api/admin/content','POST',body,self.owner_token)
        self.assertEqual(status,200);pid=result['item']['id']
        self.assertNotIn(pid,[p['id'] for p in self.request('/api/content')[1]['posts']])
        self.assertEqual(self.request('/api/admin/content','POST',body,self.owner_token)[0],409)
        status,result,_=self.request('/api/admin/content/state','POST',{'revision':result['revision'],'collection':'posts','id':pid,'action':'publish'},self.owner_token)
        self.assertEqual(status,200)
        self.assertIn(pid,[p['id'] for p in self.request('/api/content')[1]['posts']])

    def test_guest_write_and_forged_role_denied(self):
        self.assertEqual(self.request('/api/admin/settings','PATCH',{'revision':1,'data':{'siteName':'伪站主'},'isOwner':True},self.guest_token)[0],403)

    def test_export_has_no_sessions(self):
        status,data,_=self.request('/api/admin/export',token=self.owner_token)
        self.assertEqual(status,200)
        self.assertEqual(data['format'],'fanren-blog-content-v1')
        raw=json.dumps(data)
        self.assertNotIn(self.owner_token,raw);self.assertNotIn(self.guest_token,raw)
        self.assertNotIn('token_hash',raw);self.assertNotIn('owner_token',raw)

if __name__=='__main__':unittest.main(verbosity=2)
