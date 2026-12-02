import json
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blog_service import BlogStore, RuleError, SHANGHAI, REALMS, THRESHOLDS, realm_for

class StoreTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.now=datetime(2026,11,5,12,tzinfo=SHANGHAI).timestamp()
        self.seed=json.loads((Path(__file__).resolve().parents[1]/'backend/content-seed.json').read_text())
        self.store=BlogStore(self.temp.name,self.seed,lambda:self.now)
        self.user,self.token=self.store.new_session()
    def tearDown(self):
        self.store.db.close();self.temp.cleanup()
    def tick(self,seconds,state):
        for _ in range(seconds//5):self.now+=5;self.store.heartbeat(self.user,state)
    def test_realms_and_exact_boundaries(self):
        self.assertEqual(len(REALMS),25)
        self.assertEqual(REALMS[11:14],['练气十二层','练气巅峰','筑基初期'])
        for i,value in enumerate(THRESHOLDS):
            self.assertEqual(realm_for(value)['realm'],REALMS[i])
            self.assertNotEqual(realm_for(value-1)['realm'],REALMS[i])
    def test_checkin_once_and_midnight(self):
        self.assertEqual(self.store.checkin(self.user)['reward'],100)
        self.assertEqual(self.store.checkin(self.user)['reward'],0)
        self.now=datetime(2026,11,6,0,tzinfo=SHANGHAI).timestamp()
        self.assertFalse(self.store.view(self.user)['daily']['checkin']['checked'])
        self.assertEqual(self.store.checkin(self.user)['progress']['qi'],200)
    def test_all_timer_caps_and_hidden_time(self):
        state={'active':True,'postId':1,'music':True}
        self.store.heartbeat(self.user,state)
        self.tick(6*3600,state)
        v=self.store.view(self.user)
        self.assertEqual([v['daily'][k]['earned'] for k in ['dwell','reading','music']],[500,200,100])
        self.assertEqual(v['progress']['qi'],800)
        self.store.heartbeat(self.user,{'active':False})
        self.tick(60,{'active':False})
        self.assertEqual(self.store.view(self.user)['progress']['qi'],800)
    def test_reading_and_music_timing_not_claimed_amount(self):
        self.store.heartbeat(self.user,{'active':True,'postId':1,'music':True,'qi':99999})
        self.tick(10,{'active':True,'postId':1,'music':True})
        v=self.store.view(self.user)
        self.assertEqual(v['daily']['reading']['earned'],1)
        self.assertEqual(v['daily']['music']['earned'],0)
        self.tick(50,{'active':True,'postId':1,'music':True})
        self.assertEqual(self.store.view(self.user)['daily']['dwell']['earned'],5)
        self.assertEqual(self.store.view(self.user)['daily']['music']['earned'],5)
    def test_stale_heartbeat_no_sleep_windfall_and_multitab_no_duplicate(self):
        self.store.heartbeat(self.user,{'active':True,'postId':1})
        self.now+=3600;self.store.heartbeat(self.user,{'active':True,'postId':1})
        self.assertEqual(self.store.view(self.user)['lifetimeDwellMs'],0)
        for _ in range(12):
            self.now+=5
            for _ in range(4):self.store.heartbeat(self.user,{'active':True,'postId':1})
        self.assertEqual(self.store.view(self.user)['daily']['dwell']['earned'],5)
    def test_midnight_split(self):
        self.now=datetime(2026,11,5,23,59,58,tzinfo=SHANGHAI).timestamp()
        self.store.heartbeat(self.user,{'active':True})
        self.now+=5;v=self.store.heartbeat(self.user,{'active':True})
        self.assertEqual(v['day'],'2026-11-06')
        self.assertEqual(v['daily']['dwell']['milliseconds'],3000)
        old=self.store.db.execute('SELECT dwell_ms FROM daily WHERE account_id=? AND day=?',(self.user,'2026-11-05')).fetchone()[0]
        self.assertEqual(old,2000)
    def test_idle_tabs_do_not_interrupt_active_tab(self):
        self.store.heartbeat(self.user,{'tabId':'active','active':True,'postId':1})
        for _ in range(12):
            self.now+=5
            self.store.heartbeat(self.user,{'tabId':'idle','active':False})
            self.store.heartbeat(self.user,{'tabId':'active','active':True,'postId':1})
        v=self.store.view(self.user)
        self.assertEqual(v['daily']['dwell']['earned'],5)
        self.assertEqual(v['daily']['reading']['earned'],6)
    def test_first_ten_and_eleventh_still_posts(self):
        for kind in ['forum','comment','chatterComment']:
            rewards=[]
            for i in range(12):
                result=self.store.create_entry(self.user,{'kind':kind,'target':1,'content':f'测试留言{i}','requestKey':f'{kind}-key-{i}'})
                rewards.append(result['reward'])
            expected=500 if kind=='forum' else 200 if kind=='comment' else 0
            self.assertEqual(sum(rewards),expected)
            self.assertEqual(rewards[-1],0)
        v=self.store.view(self.user)
        self.assertEqual(v['progress']['qi'],700)
        self.assertEqual(v['daily']['forum']['count'],12)
        self.assertEqual(v['daily']['comments']['count'],24)
    def test_idempotent_entry_and_persistence_and_likes(self):
        body={'kind':'forum','content':'内容会保存','requestKey':'duplicate-key'}
        first=self.store.create_entry(self.user,body);second=self.store.create_entry(self.user,body)
        self.assertEqual(first['id'],second['id']);self.assertEqual(second['reward'],0)
        self.assertEqual(self.store.like_entry(self.user,{'kind':'forum','id':first['id']})['likes'],1)
        self.assertEqual(self.store.like_entry(self.user,{'kind':'forum','id':first['id']})['likes'],1)
        self.store.db.close();self.store=BlogStore(self.temp.name,self.seed,lambda:self.now)
        self.assertEqual(self.store.session(self.token),self.user)
        self.assertEqual(self.store.entries('forum')[0]['content'],'内容会保存')
        self.assertEqual(self.store.view(self.user)['progress']['qi'],50)
    def test_owner_is_not_given_to_guests_and_cannot_be_edited(self):
        self.assertFalse(self.store.view(self.user)['profile']['isOwner'])
        self.assertEqual(self.store.view(self.user)['profile']['title'],'')
        with self.assertRaises(RuleError):self.store.update_profile(self.user,{'name':'Y.','is_owner':True,'qi':100000})
        token=(Path(self.temp.name)/'owner-bootstrap.token').read_text()
        owner,session=self.store.claim_owner(token,60000)
        profile=self.store.view(owner)
        self.assertEqual(profile['profile']['title'],'太上长老')
        self.assertEqual(profile['profile']['realm'],'化神后期')
        self.assertEqual(profile['lifetimeDwellMs'],60000)
        self.assertFalse(self.store.view(self.user)['profile']['isOwner'])
        with self.assertRaises(RuleError):self.store.claim_owner(token)
    def test_name_validation_and_invalid_avatar(self):
        with self.assertRaises(RuleError):self.store.update_profile(self.user,{'name':' '})
        with self.assertRaises(RuleError):self.store.update_profile(self.user,{'name':'道友','avatarData':'data:image/svg+xml;base64,PHN2Zz4='})
        self.assertEqual(self.store.update_profile(self.user,{'name':'道友'})['profile']['name'],'道友')

if __name__=='__main__':unittest.main(verbosity=2)
