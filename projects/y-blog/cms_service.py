"""Owner-only content management backed by the blog's existing SQLite store.

Published content is a projection of these records. Removing content is reversible;
neither export nor administrator responses expose session credentials.
"""
from __future__ import annotations
import copy
import json
import math
import re
from datetime import datetime
from urllib.parse import urlsplit

from blog_service import RuleError, SHANGHAI

COLLECTIONS = ('posts','chatters','categories','bookmarks','projects','friends','albums','photos','books')
STATES = {'published','draft','trash'}
FIELDS = {
    'posts': {'title','slug','description','content','cover','category','tags','is_pinned','published_at'},
    'chatters': {'content','images','mood'},
    'categories': {'name','slug','description','sort'},
    'bookmarks': {'name','icon','description','sort','sites'},
    'projects': {'name','slug','description','long_description','cover_image','tech_stack','link_github','link_gitee','link_live','link_docs','status','status_label','is_featured','sort'},
    'friends': {'name','url','avatar','description','sort','is_approved'},
    'albums': {'title','description','cover','sort'},
    'photos': {'album_id','url','caption','orientation','sort'},
    'books': {'name','author','coverUrl','intro','bookUrl','chapters'},
}
GENERATED = {'id','created_at','updated_at','_state','_previousState','status','views','likes','comments_count','word_count','reading_time','post_count','photo_count','origin','wordCount','totalChapterNum','durChapterIndex','durChapterTitle','latestChapterTitle','type'}
URL_FIELDS = {'url','avatar','cover','cover_image','coverUrl','link_github','link_gitee','link_live','link_docs'}
ARRAY_STRINGS = {'tags','images','tech_stack'}
BOOLEAN_FIELDS = {'is_pinned','is_featured','is_approved'}
KINDS = ('forum','comment','chatterComment')

def plain(value, maximum=1000, required=False):
    if not isinstance(value,str): raise RuleError('文字字段格式不正确')
    value=value.strip()
    if len(value)>maximum or (required and not value): raise RuleError(f'文字长度需为{1 if required else 0}至{maximum}个字符')
    if any(ord(c)<32 and c not in '\n\r\t' for c in value): raise RuleError('文字包含不支持的控制字符')
    return value

def safe_url(value, required=False):
    value=plain(value,2048,required)
    if not value:return ''
    if any(c.isspace() for c in value) or '\\' in value or any(ord(c)<32 for c in value): raise RuleError('链接格式不正确')
    parsed=urlsplit(value)
    if parsed.scheme:
        if parsed.scheme.lower() not in ('http','https') or not parsed.netloc or parsed.username or parsed.password: raise RuleError('链接仅支持HTTP或HTTPS地址')
    elif value.startswith('//') or value.startswith('#') or not value.startswith(('/','./','assets/','uploads/')):
        raise RuleError('图片可用站内资源路径，外部链接请填写HTTP或HTTPS地址')
    # Schemes and protocol-relative paths must not be hidden in browser-decoded text.
    if re.search(r'%(?:00|09|0a|0d)',value,re.I):raise RuleError('链接格式不正确')
    return value

def integer(value, minimum=0, maximum=1000000000):
    if isinstance(value,bool) or not isinstance(value,int) or not minimum<=value<=maximum: raise RuleError('数字字段格式或范围不正确')
    return value

class ContentStore:
    def __init__(self, store, seed):
        self.store=store
        self.base=copy.deepcopy(seed)
        self.db=store.db
        self.lock=store.lock
        with self.lock,self.db:
            self.db.executescript('''
            CREATE TABLE IF NOT EXISTS cms_content(collection TEXT NOT NULL,id INTEGER NOT NULL,data TEXT NOT NULL,state TEXT NOT NULL,previous_state TEXT NOT NULL DEFAULT 'draft',PRIMARY KEY(collection,id));
            CREATE TABLE IF NOT EXISTS cms_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS cms_moderation(kind TEXT NOT NULL,entry_id INTEGER NOT NULL,hidden INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(kind,entry_id));
            CREATE TABLE IF NOT EXISTS cms_audit(id INTEGER PRIMARY KEY AUTOINCREMENT,actor INTEGER NOT NULL,action TEXT NOT NULL,collection TEXT NOT NULL,item_id INTEGER,created REAL NOT NULL);
            ''')
            if not self.db.execute("SELECT 1 FROM cms_meta WHERE key='initialized'").fetchone():
                for collection in COLLECTIONS:
                    for index,item in enumerate(seed.get(collection,[])):
                        item=copy.deepcopy(item)
                        item_id=item.get('id',index+1)
                        item['id']=item_id
                        if collection=='books':item['chapters']=copy.deepcopy(seed.get('chapters',{}).get(item['bookUrl'],[]))
                        state=item.get('status','published') if collection in ('posts','chatters') else 'published'
                        if state not in STATES:state='published'
                        self.db.execute('INSERT INTO cms_content VALUES(?,?,?,?,?)',(collection,item_id,json.dumps(item,ensure_ascii=False),state,'draft'))
                settings={'siteName':'Y.の博客','description':'一个关于文字、生活、音乐与成长的个人博客。','about':seed.get('about',''),'footer':'山海一程 · 修行有记'}
                for key,value in [('initialized','1'),('revision','1'),('settings',json.dumps(settings,ensure_ascii=False))]:self.db.execute('INSERT INTO cms_meta VALUES(?,?)',(key,value))
        self._sync_seed()

    def owner(self, account_id):
        row=self.db.execute('SELECT * FROM accounts WHERE id=?',(account_id,)).fetchone()
        if not row or not row['is_owner']:raise RuleError('仅站主可以进入管理端，请使用已绑定站主的浏览器',403)
        return row

    def revision(self):
        return int(self.db.execute("SELECT value FROM cms_meta WHERE key='revision'").fetchone()[0])

    def check_revision(self,value):
        if isinstance(value,bool) or not isinstance(value,int):raise RuleError('请先刷新管理端再保存')
        if value!=self.revision():raise RuleError('内容已被其他页面更新，请刷新后再保存；当前输入仍保留',409)

    def bump(self,actor,action,collection,item_id=None):
        self.db.execute("UPDATE cms_meta SET value=CAST(value AS INTEGER)+1 WHERE key='revision'")
        self.db.execute('INSERT INTO cms_audit(actor,action,collection,item_id,created) VALUES(?,?,?,?,?)',(actor,action,collection,item_id,self.store.clock()))

    def records(self,collection,public=False):
        if collection not in COLLECTIONS:raise RuleError('内容栏目不存在',404)
        result=[]
        for row in self.db.execute('SELECT * FROM cms_content WHERE collection=? ORDER BY id',(collection,)):
            if public and row['state']!='published':continue
            item=json.loads(row['data'])
            item['_state']=row['state']
            if not public:item['_previousState']=row['previous_state']
            result.append(item)
        return result

    def settings(self):
        return json.loads(self.db.execute("SELECT value FROM cms_meta WHERE key='settings'").fetchone()[0])

    def _sync_seed(self):
        # Existing comments, cultivation and relationship checks use this projection.
        self.store.seed=self.public()

    def public(self):
        with self.lock:
            data=copy.deepcopy(self.base)
            for collection in COLLECTIONS:data[collection]=self.records(collection,True)
            # Do not publish photos from a hidden album or unapproved friend cards.
            album_ids={x['id'] for x in data['albums']}
            data['photos']=[x for x in data['photos'] if x.get('album_id') in album_ids]
            data['friends']=[x for x in data['friends'] if x.get('is_approved',True)]
            category_names={x['name'] for x in data['categories']}
            uncategorized=False
            for post in data['posts']:
                if post.get('category') not in category_names:
                    post['category']='未分类';uncategorized=True
            if uncategorized and '未分类' not in category_names:
                data['categories'].append({'id':0,'name':'未分类','slug':'uncategorized','description':'尚未归入公开分类的文章。','sort':1000000000,'_state':'published'})
            data['chapters']={}
            for book in data['books']:
                chapters=book.pop('chapters',[])
                data['chapters'][book['bookUrl']]=chapters
                book['totalChapterNum']=len(chapters)
                book['latestChapterTitle']=chapters[-1]['title'] if chapters else ''
                book['durChapterTitle']=chapters[0]['title'] if chapters else ''
            for category in data['categories']:category['post_count']=sum(p.get('category')==category['name'] for p in data['posts'])
            for album in data['albums']:album['photo_count']=sum(p.get('album_id')==album['id'] for p in data['photos'])
            tags=sorted({tag for post in data['posts'] for tag in post.get('tags',[])})
            data['tags']=[{'id':i+1,'name':tag,'slug':f'tag-{i+1}','post_count':sum(tag in p.get('tags',[]) for p in data['posts'])} for i,tag in enumerate(tags)]
            data['settings']=self.settings()
            data['about']=data['settings']['about']
            data['revision']=self.revision()
            post_ids={p['id'] for p in data['posts']}
            chatter_ids={p['id'] for p in data['chatters']}
            data['comments']=[x for x in data.get('comments',[]) if x.get('post_id') in post_ids]
            data['chatterComments']=[x for x in data.get('chatterComments',[]) if x.get('chatter_id') in chatter_ids]
            for kind,key in [('forum','messages'),('comment','comments'),('chatterComment','chatterComments')]:
                data[key]=self.filter_entries(kind,data.get(key,[]))
            return data

    def snapshot(self,account_id):
        with self.lock:
            owner=self.owner(account_id)
            collections={key:self.records(key) for key in COLLECTIONS}
            records=[item for rows in collections.values() for item in rows]
            community=self.community(account_id)['entries']
            accounts=[{**self.store._profile(row),'qi':row['qi'],'createdAt':datetime.fromtimestamp(row['created'],SHANGHAI).isoformat()} for row in self.db.execute('SELECT * FROM accounts ORDER BY is_owner DESC,id')]
            return {'revision':self.revision(),'settings':self.settings(),'collections':collections,'profile':self.store._profile(owner),'accounts':accounts,
                'overview':{'counts':{key:len([x for x in rows if x['_state']!='trash']) for key,rows in collections.items()},'published':sum(x['_state']=='published' for x in records),'drafts':sum(x['_state']=='draft' for x in records),'trash':sum(x['_state']=='trash' for x in records),'community':len(community),'hiddenCommunity':sum(x['hidden'] for x in community),'accounts':len(accounts)}}

    def clean(self,collection,data,old,item_id):
        if not isinstance(data,dict):raise RuleError('内容格式不正确')
        allowed=FIELDS[collection]|GENERATED
        unknown=set(data)-allowed
        if unknown:raise RuleError('存在不支持的字段：'+','.join(sorted(unknown)))
        result=copy.deepcopy(old or {})
        required={'posts':'title','chatters':'content','categories':'name','bookmarks':'name','projects':'name','friends':'name','albums':'title','photos':'url','books':'name'}[collection]
        for key,value in data.items():
            if key not in FIELDS[collection]:continue
            if key in URL_FIELDS:result[key]=safe_url(value,key==required)
            elif key in ARRAY_STRINGS:
                if not isinstance(value,list) or len(value)>50:raise RuleError('列表最多50项')
                result[key]=[(safe_url(x) if key=='images' else plain(x,100,True)) for x in value]
            elif key in BOOLEAN_FIELDS:
                if not isinstance(value,bool):raise RuleError('开关字段格式不正确')
                result[key]=value
            elif key in ('sort','album_id'):result[key]=integer(value,1 if key=='album_id' else 0)
            elif key=='sites':result[key]=self.clean_sites(value,item_id)
            elif key=='chapters':result[key]=self.clean_chapters(value,result.get('bookUrl') or data.get('bookUrl') or f'book-{item_id}')
            else:result[key]=plain(value,200000 if key in ('content','long_description') else 20000 if key=='intro' else 2000 if key in ('description','caption') else 200,key==required)
        if not result.get(required):raise RuleError('请填写'+{'title':'标题','name':'名称','content':'正文','url':'图片地址'}[required])
        result['id']=item_id
        now=datetime.fromtimestamp(self.store.clock(),SHANGHAI).isoformat()
        result.setdefault('created_at',now);result['updated_at']=now
        result.setdefault('sort',0)
        if collection in ('posts','projects','categories'):
            result['slug']=result.get('slug') or f'{collection[:-1]}-{item_id}'
            if not re.fullmatch(r'[a-zA-Z0-9_-]{1,120}',result['slug']):raise RuleError('访问标识需为1至120位字母、数字、短横线或下划线')
            if any(x['id']!=item_id and x.get('slug')==result['slug'] for x in self.records(collection)):raise RuleError('该访问标识已使用，请换一个')
        if collection=='categories' and any(x['id']!=item_id and x['name']==result['name'] for x in self.records('categories')):
            raise RuleError('该分类名称已存在，请使用不同名称')
        if collection=='posts':
            result.setdefault('slug',f'post-{item_id}');result.setdefault('category','未分类');result.setdefault('tags',[]);result.setdefault('cover','');result.setdefault('description','');result.setdefault('content','');result.setdefault('is_pinned',False);result.setdefault('views',0);result.setdefault('likes',0)
            result['word_count']=len(result['content']);result['reading_time']=max(1,math.ceil(len(result['content'])/350));result.setdefault('published_at',now)
            result['category']=result.get('category') or '未分类'
            if not result['published_at']:result['published_at']=now
            try:datetime.fromisoformat(result['published_at'])
            except (TypeError,ValueError):raise RuleError('发布日期格式不正确，请选择有效日期时间')
        elif collection=='chatters':result.setdefault('images',[]);result.setdefault('mood','平静');result.setdefault('likes',0);result.setdefault('comments_count',0)
        elif collection=='bookmarks':result.setdefault('sites',[]);result.setdefault('icon','sword')
        elif collection=='friends':result.setdefault('is_approved',True);result.setdefault('url','');result.setdefault('avatar','')
        elif collection=='projects':
            result.setdefault('slug',f'project-{item_id}');result.setdefault('status','developing');result.setdefault('tech_stack',[]);result.setdefault('is_featured',False)
            if result['status'] not in ('developing','completed','archived','paused','planning'):raise RuleError('项目阶段不正确')
        elif collection=='photos':
            album_id=result.get('album_id')
            if not any(a['id']==album_id and a['_state']!='trash' for a in self.records('albums')):raise RuleError('请选择存在的相册')
            result.setdefault('caption','');result.setdefault('orientation','landscape')
            if result['orientation'] not in ('landscape','portrait','square'):raise RuleError('照片方向不正确')
        elif collection=='books':
            result['bookUrl']=result.get('bookUrl') or f'book-{item_id}'
            if not re.fullmatch(r'[a-zA-Z0-9_-]{1,120}',result['bookUrl']):raise RuleError('书卷标识只能包含字母、数字、短横线或下划线')
            if old and result['bookUrl']!=old['bookUrl']:raise RuleError('已有书卷标识不可修改，以保留阅读进度')
            if any(b['id']!=item_id and b['bookUrl']==result['bookUrl'] for b in self.records('books')):raise RuleError('书卷标识已存在')
            result['chapters']=self.clean_chapters(result.get('chapters',[]),result['bookUrl'])
            result['totalChapterNum']=len(result['chapters']);result['wordCount']=sum(len(c['content']) for c in result['chapters']);result.setdefault('author','佚名');result.setdefault('intro','');result.setdefault('coverUrl','');result.setdefault('origin','local');result.setdefault('durChapterIndex',0);result.setdefault('type',0)
        result.pop('_state',None);result.pop('_previousState',None)
        return result

    def clean_sites(self,value,category_id):
        if not isinstance(value,list) or len(value)>100:raise RuleError('每个收藏分组最多100项')
        result=[];seen=set()
        for i,site in enumerate(value):
            if not isinstance(site,dict) or set(site)-{'id','category_id','name','url','icon','description','platforms','sort','created_at'}:raise RuleError('收藏条目格式不正确')
            sid=integer(site.get('id',i+1),1)
            if sid in seen:raise RuleError('收藏条目编号重复')
            seen.add(sid)
            platforms=site.get('platforms',['Web'])
            if not isinstance(platforms,list) or len(platforms)>10:raise RuleError('收藏平台格式不正确')
            result.append({'id':sid,'category_id':category_id,'name':plain(site.get('name',''),100,True),'url':safe_url(site.get('url',''),True),'icon':safe_url(site.get('icon','')),'description':plain(site.get('description',''),1000),'platforms':[plain(x,30,True) for x in platforms],'sort':integer(site.get('sort',i)),'created_at':plain(site.get('created_at',''),100)})
        return result

    def clean_chapters(self,value,book_url):
        if not isinstance(value,list) or len(value)>500:raise RuleError('每本书最多500章')
        result=[]
        for i,chapter in enumerate(value):
            if not isinstance(chapter,dict) or set(chapter)-{'index','title','content','bookUrl','url'}:raise RuleError('章节格式不正确')
            result.append({'index':i,'title':plain(chapter.get('title',''),200,True),'content':plain(chapter.get('content',''),200000,True),'bookUrl':book_url,'url':f'{book_url}/{i}'})
        return result

    def save(self,account_id,body):
        with self.lock,self.db:
            self.owner(account_id);self.check_revision(body.get('revision'))
            if set(body)-{'collection','id','data','revision'}:raise RuleError('请求字段不正确')
            collection=body.get('collection')
            if collection not in COLLECTIONS:raise RuleError('内容栏目不存在',404)
            item_id=body.get('id')
            old=None;state='draft';previous='draft'
            if item_id is not None:
                integer(item_id,1)
                row=self.db.execute('SELECT * FROM cms_content WHERE collection=? AND id=?',(collection,item_id)).fetchone()
                if not row:raise RuleError('内容不存在',404)
                old=json.loads(row['data']);state=row['state'];previous=row['previous_state']
                if state=='trash':raise RuleError('请先从回收站恢复内容')
            else:item_id=self.db.execute('SELECT COALESCE(MAX(id),0)+1 FROM cms_content WHERE collection=?',(collection,)).fetchone()[0]
            data=body.get('data')
            item=self.clean(collection,data,old,item_id)
            requested=data.get('_state',data.get('status') if collection in ('posts','chatters') else None)
            if requested is not None:
                if requested not in ('draft','published'):raise RuleError('保存状态仅支持草稿或发布')
                state=requested
            if collection in ('posts','chatters'):item['status']=state
            self.db.execute('INSERT OR REPLACE INTO cms_content VALUES(?,?,?,?,?)',(collection,item_id,json.dumps(item,ensure_ascii=False),state,previous))
            if collection=='categories' and old and old['name']!=item['name']:
                for post in self.records('posts'):
                    if post.get('category')!=old['name']:continue
                    post['category']=item['name'];post['updated_at']=item['updated_at']
                    post.pop('_state',None);post.pop('_previousState',None)
                    self.db.execute('UPDATE cms_content SET data=? WHERE collection=? AND id=?',(json.dumps(post,ensure_ascii=False),'posts',post['id']))
            self.bump(account_id,'save',collection,item_id)
            self._sync_seed()
            return {'item':{**item,'_state':state},'revision':self.revision(),'message':'已保存'}

    def set_state(self,account_id,body):
        with self.lock,self.db:
            self.owner(account_id);self.check_revision(body.get('revision'))
            if set(body)-{'collection','id','action','revision'}:raise RuleError('请求字段不正确')
            collection=body.get('collection');item_id=integer(body.get('id'),1);action=body.get('action')
            if collection not in COLLECTIONS or action not in ('trash','restore','publish','draft'):raise RuleError('内容操作不正确')
            row=self.db.execute('SELECT * FROM cms_content WHERE collection=? AND id=?',(collection,item_id)).fetchone()
            if not row:raise RuleError('内容不存在',404)
            state=row['state'];previous=row['previous_state']
            if action=='restore':
                if state!='trash':raise RuleError('该内容不在回收站')
                state='draft'
            elif action=='trash':
                if state!='trash':previous=state
                state='trash'
            else:
                if state=='trash':raise RuleError('请先恢复内容')
                state='published' if action=='publish' else 'draft'
            item=json.loads(row['data'])
            if collection in ('posts','chatters'):item['status']=state
            self.db.execute('UPDATE cms_content SET state=?,previous_state=?,data=? WHERE collection=? AND id=?',(state,previous,json.dumps(item,ensure_ascii=False),collection,item_id))
            self.bump(account_id,action,collection,item_id);self._sync_seed()
            return {'revision':self.revision(),'message':'操作已保存','item':{**item,'_state':state}}

    def save_settings(self,account_id,body):
        with self.lock,self.db:
            self.owner(account_id);self.check_revision(body.get('revision'))
            data=body.get('data')
            if set(body)-{'revision','data'} or not isinstance(data,dict) or set(data)-{'siteName','description','about','footer'}:raise RuleError('站点设置字段不正确')
            settings=self.settings()
            for key,value in data.items():settings[key]=plain(value,20000 if key=='about' else 2000 if key=='description' else 100,key=='siteName')
            self.db.execute("UPDATE cms_meta SET value=? WHERE key='settings'",(json.dumps(settings,ensure_ascii=False),))
            self.bump(account_id,'settings','settings');self._sync_seed()
            return {'settings':settings,'revision':self.revision(),'message':'设置已保存'}

    def filter_entries(self,kind,rows):
        hidden={r[0] for r in self.db.execute('SELECT entry_id FROM cms_moderation WHERE kind=? AND hidden=1',(kind,))}
        def keep(items):
            result=[]
            for item in items:
                if item['id'] in hidden:continue
                item=copy.deepcopy(item);item['replies']=keep(item.get('replies',[]));result.append(item)
            return result
        return keep(rows)

    def community(self,account_id,kind=None):
        with self.lock:
            self.owner(account_id)
            if kind and kind not in KINDS:raise RuleError('留言栏目不存在',404)
            rows=[]
            for current in ([kind] if kind else KINDS):
                seedkey={'forum':'messages','comment':'comments','chatterComment':'chatterComments'}[current]
                targetkey='post_id' if current=='comment' else 'chatter_id'
                targets={0} if current=='forum' else {x.get(targetkey,0) for x in self.base.get(seedkey,[])}|{r[0] for r in self.db.execute('SELECT DISTINCT target FROM entries WHERE kind=?',(current,))}
                hidden={r[0] for r in self.db.execute('SELECT entry_id FROM cms_moderation WHERE kind=? AND hidden=1',(current,))}
                def flatten(items,target,parent_hidden=False):
                    for item in items:
                        record=copy.deepcopy(item);replies=record.pop('replies',[]);own_hidden=item['id'] in hidden
                        record.update(kind=current,target=target,hidden=own_hidden,parentHidden=parent_hidden)
                        rows.append(record);flatten(replies,target,parent_hidden or own_hidden)
                for target in sorted(targets):flatten(self.store.entries(current,target,include_hidden=True),target)
            rows.sort(key=lambda x:(x.get('created_at',''),x['id']),reverse=True)
            return {'entries':rows,'revision':self.revision()}

    def moderate(self,account_id,body):
        with self.lock,self.db:
            self.owner(account_id);self.check_revision(body.get('revision'))
            if set(body)-{'revision','kind','id','hidden'} or not isinstance(body.get('hidden'),bool):raise RuleError('留言操作格式不正确')
            kind=body.get('kind');item_id=integer(body.get('id'),1)
            if kind not in KINDS or not any(x['id']==item_id for x in self.community(account_id,kind)['entries']):raise RuleError('留言不存在',404)
            self.db.execute('INSERT OR REPLACE INTO cms_moderation VALUES(?,?,?)',(kind,item_id,int(body['hidden'])))
            self.bump(account_id,'hide' if body['hidden'] else 'unhide',kind,item_id);self._sync_seed()
            return {'revision':self.revision(),'message':'留言状态已更新'}

    def export(self,account_id):
        with self.lock:
            self.owner(account_id)
            return {'format':'fanren-blog-content-v1','exportedAt':datetime.fromtimestamp(self.store.clock(),SHANGHAI).isoformat(),'revision':self.revision(),'settings':self.settings(),'collections':{key:self.records(key) for key in COLLECTIONS},'community':self.community(account_id)['entries']}
