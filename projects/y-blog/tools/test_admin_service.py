"""CMS checks use temporary SQLite data only; no production account is accessed."""
import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blog_service import BlogStore, RuleError

ROOT=Path(__file__).resolve().parents[1]
SEED=json.loads((ROOT/'backend/content-seed.json').read_text())

class AdminTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.store=BlogStore(self.temp.name,copy.deepcopy(SEED))
        self.cms=self.store.cms
        self.owner=self.store.db.execute('SELECT id FROM accounts WHERE is_owner=1').fetchone()[0]
        self.guest,_=self.store.new_session()

    def tearDown(self):
        self.store.db.close();self.temp.cleanup()

    def save(self,collection,data,item_id=None):
        body={'collection':collection,'data':data,'revision':self.cms.revision()}
        if item_id:body['id']=item_id
        return self.cms.save(self.owner,body)

    def state(self,collection,item_id,action):
        return self.cms.set_state(self.owner,{'collection':collection,'id':item_id,'action':action,'revision':self.cms.revision()})

    def test_only_owner(self):
        functions=[lambda:self.cms.snapshot(self.guest),lambda:self.cms.community(self.guest),lambda:self.cms.export(self.guest),lambda:self.cms.save(self.guest,{}),lambda:self.cms.set_state(self.guest,{}),lambda:self.cms.save_settings(self.guest,{}),lambda:self.cms.moderate(self.guest,{})]
        for call in functions:
            with self.subTest(call=call),self.assertRaises(RuleError) as result:call()
            self.assertEqual(result.exception.status,403)

    def test_seed_is_preserved(self):
        data=self.cms.public()
        for key in ['art','guest','about']:
            self.assertEqual(data[key],SEED[key])
        for collection in ('posts','chatters','projects','friends','albums','photos','books'):
            self.assertEqual(len(data[collection]),len(SEED[collection]))
        self.assertEqual(data['projects'][0]['status'],'developing')
        self.assertEqual(data['books'][0]['bookUrl'],SEED['books'][0]['bookUrl'])

    def test_draft_publish_edit_trash_restore(self):
        result=self.save('posts',{'title':'隔离草稿','content':'正文'})
        post=result['item'];pid=post['id']
        self.assertEqual(post['_state'],'draft')
        self.assertNotIn(pid,[p['id'] for p in self.cms.public()['posts']])
        self.state('posts',pid,'publish')
        self.assertIn(pid,[p['id'] for p in self.cms.public()['posts']])
        self.assertIn(pid,[p['id'] for p in self.store.seed['posts']])
        changed=self.save('posts',{'title':'已修改'},pid)['item']
        self.assertEqual(changed['content'],'正文')
        self.state('posts',pid,'trash')
        self.assertNotIn(pid,[p['id'] for p in self.cms.public()['posts']])
        with self.assertRaises(RuleError):self.save('posts',{'title':'无效修改'},pid)
        self.state('posts',pid,'restore')
        restored=next(p for p in self.cms.records('posts') if p['id']==pid)
        self.assertEqual(restored['title'],'已修改');self.assertEqual(restored['_state'],'draft')
        self.assertNotIn(pid,[p['id'] for p in self.cms.public()['posts']])
        self.state('posts',pid,'draft')
        self.assertNotIn(pid,[p['id'] for p in self.cms.public()['posts']])

    def test_revision_conflict_and_invalid(self):
        revision=self.cms.revision()
        self.save('posts',{'title':'第一次'})
        with self.assertRaises(RuleError) as error:self.cms.save(self.owner,{'collection':'posts','data':{'title':'过期'},'revision':revision})
        self.assertEqual(error.exception.status,409)
        for revision in [None,True,'1']:
            with self.subTest(revision=revision),self.assertRaises(RuleError):self.cms.save(self.owner,{'collection':'posts','data':{'title':'无效'},'revision':revision})

    def test_unknown_fields_and_url_schemes(self):
        with self.assertRaises(RuleError):self.save('posts',{'title':'无效','is_owner':True})
        for url in ['javascript:alert(1)','data:text/html,test','//evil.example/path','http://u:p@example.com/','https://example.com/\nscript','ftp://example.com/file']:
            with self.subTest(url=url),self.assertRaises(RuleError):self.save('friends',{'name':'无效链接','url':url})
        self.assertEqual(self.save('friends',{'name':'正常链接','url':'https://example.com/'})['item']['url'],'https://example.com/')

    def test_nested_bookmarks(self):
        item=self.save('bookmarks',{'name':'收藏','sites':[{'name':'文档','url':'https://developer.mozilla.org/','platforms':['Web']}], '_state':'published'})['item']
        self.assertEqual(item['sites'][0]['category_id'],item['id'])
        with self.assertRaises(RuleError):self.save('bookmarks',{'name':'收藏','sites':[{'name':'无效','url':'javascript:alert(1)'}]})

    def test_slugs_dates_and_reserved_routes(self):
        item=self.save('posts',{'title':'路由检查','slug':''})['item']
        self.assertTrue(item['slug'])
        for slug in ['bad/path','bad?query','bad#fragment','two words','%2fpath']:
            with self.subTest(slug=slug),self.assertRaises(RuleError):self.save('posts',{'title':'错误标识','slug':slug})
        self.state('posts',item['id'],'trash')
        with self.assertRaises(RuleError):self.save('posts',{'title':'重复标识','slug':item['slug']})
        with self.assertRaises(RuleError):self.save('posts',{'title':'错误时间','published_at':'yesterday'})
        self.assertTrue(self.save('posts',{'title':'空时间','published_at':''})['item']['published_at'])

    def test_books_and_chapters(self):
        book=self.save('books',{'name':'新卷','bookUrl':'','chapters':[{'title':'第一章','content':'山海正文'}], '_state':'published'})['item']
        public=self.cms.public()
        self.assertEqual(public['chapters'][book['bookUrl']][0]['index'],0)
        self.assertEqual(next(b for b in public['books'] if b['id']==book['id'])['totalChapterNum'],1)
        with self.assertRaises(RuleError):self.save('books',{'bookUrl':'changed'},book['id'])
        self.state('books',book['id'],'trash')
        self.assertNotIn(book['bookUrl'],self.cms.public()['chapters'])
        self.state('books',book['id'],'restore')
        self.assertNotIn(book['bookUrl'],self.cms.public()['chapters'])
        self.state('books',book['id'],'publish')
        self.assertIn(book['bookUrl'],self.cms.public()['chapters'])

    def test_album_photo_relationship(self):
        photo=self.save('photos',{'url':'/assets/example.png','album_id':1,'_state':'published'})['item']
        self.assertIn(photo['id'],[p['id'] for p in self.cms.public()['photos']])
        self.state('albums',1,'trash')
        self.assertNotIn(photo['id'],[p['id'] for p in self.cms.public()['photos']])
        self.state('albums',1,'restore')
        self.assertNotIn(photo['id'],[p['id'] for p in self.cms.public()['photos']])
        self.state('albums',1,'publish')
        self.assertIn(photo['id'],[p['id'] for p in self.cms.public()['photos']])
        with self.assertRaises(RuleError):self.save('photos',{'url':'/assets/example.png','album_id':9999})

    def test_category_rename_visibility_and_uniqueness(self):
        original=self.cms.records('categories')[0]
        old_name=original['name']
        ids={p['id'] for p in self.cms.records('posts') if p.get('category')==old_name}
        self.save('categories',{'name':'新的卷目'},original['id'])
        self.assertTrue(all(p['category']=='新的卷目' for p in self.cms.records('posts') if p['id'] in ids))
        with self.assertRaises(RuleError):self.save('categories',{'name':'新的卷目','slug':'another-category'})
        self.state('categories',original['id'],'draft')
        public=self.cms.public()
        self.assertTrue(all(p['category']=='未分类' for p in public['posts'] if p['id'] in ids))
        self.assertIn('未分类',[c['name'] for c in public['categories']])
        self.assertNotIn('新的卷目',[c['name'] for c in public['categories']])
        self.state('categories',original['id'],'publish')
        self.assertTrue(all(p['category']=='新的卷目' for p in self.cms.public()['posts'] if p['id'] in ids))
        uncategorized=self.save('posts',{'title':'未归类文章','category':'','_state':'published'})['item']
        self.assertEqual(uncategorized['category'],'未分类')

    def test_settings_and_reopen(self):
        self.cms.save_settings(self.owner,{'data':{'siteName':'山海书屋','about':'新的关于'},'revision':self.cms.revision()})
        self.assertEqual(self.cms.public()['about'],'新的关于')
        self.save('posts',{'title':'保存后重开','_state':'published'})
        rev=self.cms.revision()
        self.store.db.close()
        self.store=BlogStore(self.temp.name,copy.deepcopy(SEED));self.cms=self.store.cms
        self.assertEqual(self.cms.revision(),rev)
        self.assertEqual(self.cms.public()['settings']['siteName'],'山海书屋')
        self.assertIn('保存后重开',[p['title'] for p in self.cms.public()['posts']])

    def test_moderation_parent_children_and_restore(self):
        root=self.store.entries('forum')[0]
        rid=root['id'];child_ids=[r['id'] for r in root['replies']]
        self.cms.moderate(self.owner,{'kind':'forum','id':rid,'hidden':True,'revision':self.cms.revision()})
        self.assertNotIn(rid,[x['id'] for x in self.store.entries('forum')])
        admin=self.cms.community(self.owner,'forum')['entries']
        self.assertTrue(next(x for x in admin if x['id']==rid)['hidden'])
        for cid in child_ids:self.assertTrue(next(x for x in admin if x['id']==cid)['parentHidden'])
        self.cms.moderate(self.owner,{'kind':'forum','id':rid,'hidden':False,'revision':self.cms.revision()})
        self.assertIn(rid,[x['id'] for x in self.store.entries('forum')])

    def test_live_entry_moderation_and_published_target(self):
        entry=self.store.create_entry(self.guest,{'kind':'comment','target':1,'content':'临时评论','requestKey':'qa-admin-comment'})
        self.cms.moderate(self.owner,{'kind':'comment','id':entry['id'],'hidden':True,'revision':self.cms.revision()})
        self.assertNotIn(entry['id'],[x['id'] for x in self.store.entries('comment',1)])
        self.state('posts',1,'draft')
        self.assertEqual(self.store.entries('comment',1),[])
        with self.assertRaises(RuleError):self.store.create_entry(self.guest,{'kind':'comment','target':1,'content':'隐藏文章','requestKey':'qa-hidden-comment'})

    def test_export_and_account_privacy(self):
        exported=self.cms.export(self.owner)
        serialized=json.dumps(exported)
        for term in ('token_hash','owner_token','password','credential','session','qi','is_owner'):self.assertNotIn('"'+term+'"',serialized)
        snapshot=self.cms.snapshot(self.owner)
        self.assertEqual(snapshot['overview']['accounts'],2)
        self.assertTrue(snapshot['profile']['isOwner'])
        self.assertTrue(all(not any('token' in key for key in row) for row in snapshot['accounts']))

if __name__=='__main__':unittest.main(verbosity=2)
