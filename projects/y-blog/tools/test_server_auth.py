"""Real password-derivation tests using disposable SQLite data, never production."""
import concurrent.futures
import copy
import json
import os
import stat
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blog_service import BlogStore, RuleError
from auth_service import AuthError, ITERATIONS, derive

ROOT=Path(__file__).resolve().parents[1]
SEED=json.loads((ROOT/'backend/content-seed.json').read_text())

class ServerAuthTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.now=1800000000
        self.store=BlogStore(self.temp.name,copy.deepcopy(SEED),lambda:self.now)
        self.auth=self.store.auth

    def tearDown(self):self.store.db.close();self.temp.cleanup()

    def register(self,phone='13800000001',name='隔离道友',password='  密码Test2026!  '):
        return self.auth.register({'username':phone,'nickname':name,'password':password})

    def login(self,phone='13800000001',password='  密码Test2026!  ',old=''):
        return self.auth.login({'username':phone,'password':password},previous_token=old)

    def test_registration_is_real_ordinary_account(self):
        result=self.register('+86 138-0000-0001','  山海客  ')
        account=result['account'];view=self.store.view(account['id'])
        self.assertEqual(account['username'],'13800000001');self.assertEqual(account['nickname'],'山海客')
        self.assertFalse(view['profile']['isOwner']);self.assertEqual(view['progress']['qi'],0)
        self.assertEqual(self.auth.session('')['account'],None)
        with self.assertRaises(AuthError):self.auth.register({'username':'13800000002','nickname':'越权','password':'Testpass2026','is_owner':True})

    def test_unique_phone_and_normalized_names(self):
        self.register(name='ＡＢＣ')
        for phone,name in [('13800000001','其他名字'),('13800000002',' abc '),('13800000003','ａｂｃ')]:
            with self.subTest(name=name),self.assertRaises(AuthError) as error:self.register(phone,name)
            self.assertIn(error.exception.code,('USERNAME_TAKEN','NICKNAME_TAKEN'))
        self.register('13800000004','Straße')
        with self.assertRaises(AuthError):self.register('13800000005','STRASSE')
        with self.assertRaises(AuthError):self.register('13800000006','ｙ．')

    def test_password_bytes_and_storage(self):
        result=self.register();account_id=result['account']['id']
        row=self.store.db.execute('SELECT * FROM auth_credentials WHERE account_id=?',(account_id,)).fetchone()
        self.assertEqual(len(row['password_salt']),16);self.assertEqual(len(row['recovery_salt']),16)
        self.assertEqual(len(row['password_digest']),32);self.assertEqual(len(row['recovery_digest']),32)
        self.assertEqual(row['iterations'],ITERATIONS)
        self.assertNotEqual(row['password_digest'],'  密码Test2026!  '.encode())
        with self.assertRaises(AuthError):self.login(password='密码Test2026!')
        self.assertEqual(self.login()[0]['account']['id'],account_id)
        self.assertEqual(len(result['recoveryCode'].replace('-','')),32)

    def test_owner_provision_preserves_identity_and_data(self):
        owner=self.store.db.execute('SELECT * FROM accounts WHERE is_owner=1').fetchone()
        old_data=dict(owner);owner_id=owner['id']
        _,old_token=self.store.new_session(owner_id)
        self.store.checkin(owner_id)
        existing=self.store.create_entry(owner_id,{'kind':'forum','content':'迁移前留存','requestKey':'migration-before-entry'})
        profile_before=dict(self.store.db.execute('SELECT * FROM accounts WHERE id=?',(owner_id,)).fetchone())
        old_bootstrap=(Path(self.temp.name)/'owner-bootstrap.token').read_text()
        result=self.auth.provision_owner('13900000001','OwnerPassword2026!')
        self.assertEqual(result['account']['id'],owner_id)
        self.assertEqual(dict(self.store.db.execute('SELECT * FROM accounts WHERE id=?',(owner_id,)).fetchone()),profile_before)
        self.assertIsNone(self.store.session(old_token));self.assertFalse((Path(self.temp.name)/'owner-bootstrap.token').exists())
        with self.assertRaises(RuleError):self.store.claim_owner(old_bootstrap)
        with self.assertRaises(RuleError):self.store.renew_owner_token()
        with self.assertRaises(AuthError):self.auth.provision_owner('13900000002','OtherPassword2026!')
        self.assertIn(existing['id'],[x['id'] for x in self.store.entries('forum')])
        self.assertTrue(self.store.view(owner_id)['daily']['checkin']['checked'])
        self.assertEqual(self.auth.login({'username':'13900000001','password':'OwnerPassword2026!'})[0]['profile']['title'],'太上长老')
        self.assertEqual(len(self.store.cms.public()['posts']),len(SEED['posts']))

    def test_session_rotation_and_logout(self):
        self.register();value,a=self.login();value,b=self.login(old=a)
        self.assertNotEqual(a,b);self.assertIsNone(self.store.session(a));self.assertIsNotNone(self.store.session(b))
        _,c=self.login()
        self.auth.logout(b)
        self.assertIsNone(self.store.session(b));self.assertIsNotNone(self.store.session(c))
        self.assertEqual(self.auth.session(b),{'account':None})

    def test_reset_revokes_every_session_and_rotates_code(self):
        original=self.register();account=original['account'];_,a=self.login();_,b=self.login()
        other=self.register('13800000002','另一人','OtherPassword2026!')
        _,other_token=self.auth.login({'username':'13800000002','password':'OtherPassword2026!'})
        reset=self.auth.reset_password({'username':'13800000001','recoveryCode':original['recoveryCode'].lower().replace('-',' '),'newPassword':'NewPassword2026!'})
        self.assertEqual(reset['account']['id'],account['id']);self.assertNotEqual(reset['recoveryCode'],original['recoveryCode'])
        self.assertIsNone(self.store.session(a));self.assertIsNone(self.store.session(b));self.assertIsNotNone(self.store.session(other_token))
        self.assertEqual(self.auth.session(a)['account'],None)
        with self.assertRaises(AuthError):self.login()
        self.assertEqual(self.login(password='NewPassword2026!')[0]['account']['id'],account['id'])
        with self.assertRaises(AuthError):self.auth.reset_password({'username':'13800000001','recoveryCode':original['recoveryCode'],'newPassword':'ShouldNotWork2026!'})

    def test_recovery_rotation_requires_password(self):
        original=self.register()
        with self.assertRaises(AuthError):self.auth.recovery_code({'username':'13800000001','password':'WrongPassword2026!'})
        fresh=self.auth.recovery_code({'username':'13800000001','password':'  密码Test2026!  '})
        self.assertNotEqual(fresh['recoveryCode'],original['recoveryCode'])
        with self.assertRaises(AuthError):self.auth.reset_password({'username':'13800000001','recoveryCode':original['recoveryCode'],'newPassword':'NewPassword2026!'})
        self.assertEqual(self.auth.reset_password({'username':'13800000001','recoveryCode':fresh['recoveryCode'],'newPassword':'NewPassword2026!'})['account']['id'],original['account']['id'])

    def test_generic_errors_and_dummy_derivation(self):
        self.register()
        failures=[]
        for phone in ['13800000001','13800000099']:
            with patch('auth_service.derive',wraps=derive) as spy:
                with self.assertRaises(AuthError) as error:self.auth.login({'username':phone,'password':'WrongPassword2026!'})
                self.assertEqual(spy.call_count,1);failures.append((error.exception.code,str(error.exception),error.exception.status))
        self.assertEqual(failures[0],failures[1])
        for phone in ['13800000001','13800000099']:
            with patch('auth_service.derive',wraps=derive) as spy:
                with self.assertRaises(AuthError) as error:self.auth.reset_password({'username':phone,'recoveryCode':'BAD','newPassword':'NewPassword2026!'})
                self.assertEqual(spy.call_count,1);self.assertEqual(error.exception.code,'INVALID_RECOVERY')

    def test_server_rate_limit_and_expiry(self):
        self.register()
        for i in range(8):
            with self.assertRaises(AuthError) as error:self.login(password='WrongPassword2026!')
            self.assertEqual(error.exception.status,401)
        with self.assertRaises(AuthError) as error:self.login()
        self.assertEqual(error.exception.status,429)
        self.now+=601;self.assertIsNotNone(self.login()[1])
        for i in range(8):
            with self.assertRaises(AuthError):self.auth.reset_password({'username':'13800000001','recoveryCode':'BAD','newPassword':'NewPassword2026!'})
        with self.assertRaises(AuthError) as error:self.auth.recovery_code({'username':'13800000001','password':'  密码Test2026!  '})
        self.assertEqual(error.exception.status,429)

    def test_profile_rename_uses_unique_index(self):
        first=self.register(name='第一人')['account'];second=self.register('13800000002','第二人')['account']
        with self.assertRaises(AuthError):self.store.update_profile(second['id'],{'name':'第一人'})
        self.store.update_profile(first['id'],{'name':' ＡＢＣ '})
        self.assertEqual(self.login()[0]['account']['nickname'],'ＡＢＣ')
        with self.assertRaises(AuthError):self.register('13800000003','abc')
        self.register('13800000004','第一人')
        guest,_=self.store.new_session()
        with self.assertRaises(AuthError):self.store.update_profile(guest,{'name':'abc'})
        self.assertEqual(self.store.update_profile(guest,{'name':'临时道友'*5})['profile']['name'],'临时道友'*5)

    def test_database_constraints_across_connections(self):
        other=BlogStore(self.temp.name,copy.deepcopy(SEED),lambda:self.now)
        def attempt(pair):
            service,name=pair
            try:return service.register({'username':'13800000001','nickname':name,'password':'ConcurrentPassword2026!'})['account']['id']
            except AuthError:return None
        try:
            with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(attempt,[(self.auth,'并发一'),(other.auth,'并发二')]))
            self.assertEqual(sum(x is not None for x in results),1)
            self.assertEqual(self.store.db.execute('SELECT count(*) FROM auth_credentials').fetchone()[0],1)
            self.assertEqual(self.store.db.execute('SELECT count(*) FROM accounts').fetchone()[0],2)
        finally:other.db.close()

    def test_reopen_and_private_modes(self):
        result=self.register();_,token=self.login()
        self.store.db.close();self.store=BlogStore(self.temp.name,copy.deepcopy(SEED),lambda:self.now);self.auth=self.store.auth
        self.assertEqual(self.auth.session(token)['account']['id'],result['account']['id'])
        self.assertEqual(stat.S_IMODE(Path(self.temp.name).stat().st_mode),0o700)
        for name in ['blog.sqlite3','blog.sqlite3-wal','blog.sqlite3-shm']:
            path=Path(self.temp.name)/name
            if path.exists():self.assertEqual(stat.S_IMODE(path.stat().st_mode),0o600)

    def test_public_profiles_and_export_do_not_include_credentials(self):
        registered=self.register();self.auth.provision_owner('13900000001','OwnerPassword2026!')
        owner=self.store.db.execute('SELECT id FROM accounts WHERE is_owner=1').fetchone()[0]
        for value in [self.store.view(registered['account']['id']),self.store.cms.public(),self.store.cms.snapshot(owner),self.store.cms.export(owner)]:
            raw=json.dumps(value)
            for secret in ['13800000001','13900000001','OwnerPassword2026!',registered['recoveryCode'],'password_digest','nickname_key','recovery_salt']:
                self.assertNotIn(secret,raw)

if __name__=='__main__':unittest.main(verbosity=2)
