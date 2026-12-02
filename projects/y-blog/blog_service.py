"""Persistent local profiles and a server-timed cultivation ledger."""
from __future__ import annotations
import base64
import hashlib
import hmac
import json
import math
import secrets
import sqlite3
import threading
import time
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

SHANGHAI = ZoneInfo('Asia/Shanghai')
THRESHOLDS = [100,300,500,800,1200,1700,2500,3000,3500,4100,5000,6000,7000,8000,9500,15000,16000,17000,20000,30000,40000,50000,80000,90000,100000]
NUMERALS = ['一','二','三','四','五','六','七','八','九','十','十一','十二']
REALMS = [f'练气{n}层' for n in NUMERALS] + ['练气巅峰'] + [f'{tier}{phase}' for tier in ['筑基','结丹','元婴','化神'] for phase in ['初期','中期','后期']]
TIMER_RULES = {'dwell': (60000,5,500), 'reading': (10000,1,200), 'music': (12000,1,100)}

class RuleError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status

def day_key(now):
    return datetime.fromtimestamp(now, SHANGHAI).date().isoformat()

def realm_for(qi):
    index = sum(qi >= n for n in THRESHOLDS) - 1
    previous = THRESHOLDS[index] if index >= 0 else 0
    next_value = THRESHOLDS[index+1] if index+1 < len(THRESHOLDS) else None
    return {'qi': qi, 'realm': REALMS[index] if index >= 0 else '尚未入道', 'levelIndex': index,
            'nextThreshold': next_value, 'previousThreshold': previous,
            'needed': max(0, next_value-qi) if next_value else 0,
            'percent': min(100, (qi-previous)/(next_value-previous)*100) if next_value else 100,
            'maxed': next_value is None}

class BlogStore:
    def __init__(self, directory, seed, clock=time.time):
        self.directory = Path(directory)
        self.directory.mkdir(parents=True, exist_ok=True)
        self.avatars = self.directory/'avatars'
        self.avatars.mkdir(exist_ok=True)
        self.seed = seed
        self.clock = clock
        self.lock = threading.RLock()
        self.ticks = {}
        self.activity_tabs = {}
        self.db = sqlite3.connect(self.directory/'blog.sqlite3', check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self.db.execute('PRAGMA journal_mode=WAL')
        self.db.executescript('''
        CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,avatar TEXT NOT NULL,bio TEXT NOT NULL DEFAULT '',is_owner INTEGER NOT NULL DEFAULT 0,qi INTEGER NOT NULL DEFAULT 0,dwell_ms INTEGER NOT NULL DEFAULT 0,created REAL NOT NULL);
        CREATE UNIQUE INDEX IF NOT EXISTS only_one_owner ON accounts(is_owner) WHERE is_owner=1;
        CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,account_id INTEGER NOT NULL,expires REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS daily(account_id INTEGER NOT NULL,day TEXT NOT NULL,checked INTEGER NOT NULL DEFAULT 0,dwell_ms INTEGER NOT NULL DEFAULT 0,reading_ms INTEGER NOT NULL DEFAULT 0,music_ms INTEGER NOT NULL DEFAULT 0,forum_count INTEGER NOT NULL DEFAULT 0,comment_count INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(account_id,day));
        CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY AUTOINCREMENT,kind TEXT NOT NULL,target INTEGER NOT NULL,parent_id INTEGER,account_id INTEGER NOT NULL,content TEXT NOT NULL,created REAL NOT NULL,request_key TEXT NOT NULL,UNIQUE(account_id,request_key));
        CREATE TABLE IF NOT EXISTS metadata(key TEXT PRIMARY KEY,value TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS entry_likes(kind TEXT NOT NULL,entry_id INTEGER NOT NULL,account_id INTEGER NOT NULL,PRIMARY KEY(kind,entry_id,account_id));
        ''')
        with self.db:
            if not self.db.execute('SELECT id FROM accounts WHERE is_owner=1').fetchone():
                self.db.execute("INSERT INTO accounts(name,avatar,bio,is_owner,qi,created) VALUES(?,?,?,?,?,?)", ('Y.','/assets/backgrounds/night-dragon-static.jpg','在自己的频率里，认真记录每一天。',1,100000,self.clock()))
            if not self.db.execute("SELECT 1 FROM metadata WHERE key='owner_claimed'").fetchone():
                self.db.execute("INSERT INTO metadata VALUES('owner_claimed','0')")
            # New comments cannot collide with the original content's comment IDs.
            row = self.db.execute("SELECT seq FROM sqlite_sequence WHERE name='entries'").fetchone()
            if not row:
                self.db.execute("INSERT INTO sqlite_sequence(name,seq) VALUES('entries',10000)")
        from auth_service import AuthStore
        self.auth = AuthStore(self)
        if not self.auth.owner_has_credentials() and self.db.execute("SELECT value FROM metadata WHERE key='owner_claimed'").fetchone()[0] == '0' and not (self.directory/'owner-bootstrap.token').exists():
            self.renew_owner_token()
        from cms_service import ContentStore
        self.cms = ContentStore(self, seed)

    def renew_owner_token(self):
        if hasattr(self,'auth') and self.auth.owner_has_credentials():
            raise RuleError('站主已使用手机号与密码登录，不能再生成浏览器绑定链接',403)
        token = secrets.token_urlsafe(40)
        with self.lock, self.db:
            self.db.execute("INSERT OR REPLACE INTO metadata VALUES('owner_token',?)", (self.digest(token),))
        path = self.directory/'owner-bootstrap.token'
        path.write_text(token)
        path.chmod(0o600)
        return path

    @staticmethod
    def digest(value):
        return hashlib.sha256(value.encode()).hexdigest()

    def session(self, token):
        with self.lock:
            row = self.db.execute('SELECT account_id FROM sessions WHERE token_hash=? AND expires>?', (self.digest(token or ''),self.clock())).fetchone()
            return row['account_id'] if row else None

    def new_session(self, account_id=None):
        now = self.clock()
        with self.lock, self.db:
            if account_id is None:
                cursor = self.db.execute('INSERT INTO accounts(name,avatar,created) VALUES(?,?,?)', ('云游道友','/assets/zhangtian-bottle-jade-hd.png',now))
                account_id = cursor.lastrowid
            token = secrets.token_urlsafe(40)
            self.db.execute('INSERT INTO sessions VALUES(?,?,?)', (self.digest(token),account_id,now+86400*365))
        return account_id, token

    def _daily(self, account_id, day):
        self.db.execute('INSERT OR IGNORE INTO daily(account_id,day) VALUES(?,?)', (account_id,day))
        return dict(self.db.execute('SELECT * FROM daily WHERE account_id=? AND day=?', (account_id,day)).fetchone())

    @staticmethod
    def _timer_earned(daily, kind):
        interval, amount, cap = TIMER_RULES[kind]
        return min(cap, daily[kind+'_ms']//interval*amount)

    def _profile(self, row):
        result = realm_for(row['qi'])
        return {'id':row['id'],'name':row['name'],'avatar':row['avatar'],'bio':row['bio'],
                'isOwner':bool(row['is_owner']),'title':'太上长老' if row['is_owner'] else '',
                'realm':result['realm']}

    def view(self, account_id):
        with self.lock, self.db:
            now = self.clock()
            row = self.db.execute('SELECT * FROM accounts WHERE id=?', (account_id,)).fetchone()
            owner = self.db.execute('SELECT * FROM accounts WHERE is_owner=1').fetchone()
            daily = self._daily(account_id,day_key(now))
            tasks = {k:{'earned':self._timer_earned(daily,k),'cap':v[2],'milliseconds':daily[k+'_ms']} for k,v in TIMER_RULES.items()}
            tasks['forum'] = {'count':daily['forum_count'],'earned':min(daily['forum_count'],10)*50,'cap':500,'rewardedCount':min(10,daily['forum_count'])}
            tasks['comments'] = {'count':daily['comment_count'],'earned':min(daily['comment_count'],10)*20,'cap':200,'rewardedCount':min(10,daily['comment_count'])}
            tasks['checkin'] = {'earned':100 if daily['checked'] else 0,'cap':100,'checked':bool(daily['checked'])}
            return {'profile':self._profile(row),'owner':self._profile(owner),'progress':realm_for(row['qi']),
                    'lifetimeDwellMs':row['dwell_ms'],'day':daily['day'],'serverTime':now,
                    'daily':tasks,'dailyEarned':sum(v['earned'] for v in tasks.values()),
                    'realms':[{'name':n,'threshold':v} for n,v in zip(REALMS,THRESHOLDS)]}

    def claim_owner(self, token, legacy_dwell=0):
        with self.lock, self.db:
            if self.auth.owner_has_credentials():raise RuleError('站主已使用手机号与密码登录，原绑定链接已停用',403)
            stored = self.db.execute("SELECT value FROM metadata WHERE key='owner_token'").fetchone()
            if not stored or not isinstance(token,str) or not hmac.compare_digest(stored[0],self.digest(token)):
                raise RuleError('站主激活链接无效或已使用',403)
            owner_id = self.db.execute('SELECT id FROM accounts WHERE is_owner=1').fetchone()[0]
            claimed = self.db.execute("SELECT value FROM metadata WHERE key='owner_claimed'").fetchone()[0]
            if claimed == '0' and isinstance(legacy_dwell,(int,float)) and math.isfinite(legacy_dwell):
                self.db.execute('UPDATE accounts SET dwell_ms=MAX(dwell_ms,?) WHERE id=?',(max(0,min(int(legacy_dwell),31536000000)),owner_id))
            self.db.execute("DELETE FROM metadata WHERE key='owner_token'")
            self.db.execute("UPDATE metadata SET value='1' WHERE key='owner_claimed'")
            (self.directory/'owner-bootstrap.token').unlink(missing_ok=True)
            return self.new_session(owner_id)

    def update_profile(self, account_id, body):
        if set(body)-{'name','avatarData','resetAvatar'}:
            raise RuleError('只能修改昵称和头像，修为由灵气自动计算')
        name = str(body.get('name','')).strip()
        if not 1 <= len(name) <= 24 or any(ord(c)<32 for c in name):
            raise RuleError('名字需要1至24个字符')
        with self.lock, self.db:
            row = self.db.execute('SELECT * FROM accounts WHERE id=?',(account_id,)).fetchone()
            name=self.auth.sync_nickname(account_id,name)
            avatar = row['avatar']
            if body.get('resetAvatar'):
                avatar = '/assets/backgrounds/night-dragon-static.jpg' if row['is_owner'] else '/assets/zhangtian-bottle-jade-hd.png'
            image = body.get('avatarData')
            if image:
                try:
                    header,data = image.split(',',1)
                    raw = base64.b64decode(data,validate=True)
                except (ValueError,TypeError):
                    raise RuleError('头像文件无法读取')
                valid = [('data:image/webp;base64',raw[:4]==b'RIFF' and raw[8:12]==b'WEBP','webp'),('data:image/png;base64',raw.startswith(b'\x89PNG\r\n\x1a\n'),'png'),('data:image/jpeg;base64',raw.startswith(b'\xff\xd8\xff'),'jpg')]
                ext = next((ext for mime,ok,ext in valid if header==mime and ok),None)
                if not ext or not 12 <= len(raw) <= 1500000:
                    raise RuleError('请选择小于1.5MB的PNG、JPEG或WebP头像')
                filename = hashlib.sha256(raw).hexdigest()+'.'+ext
                (self.avatars/filename).write_bytes(raw)
                avatar = '/uploads/'+filename
            self.db.execute('UPDATE accounts SET name=?,avatar=? WHERE id=?',(name,avatar,account_id))
        return self.view(account_id)

    def checkin(self, account_id):
        with self.lock, self.db:
            day = day_key(self.clock())
            daily = self._daily(account_id,day)
            reward = 0 if daily['checked'] else 100
            if reward:
                self.db.execute('UPDATE daily SET checked=1 WHERE account_id=? AND day=?',(account_id,day))
                self.db.execute('UPDATE accounts SET qi=qi+100 WHERE id=?',(account_id,))
        return {**self.view(account_id),'reward':reward}

    def heartbeat(self, account_id, state):
        now = self.clock()
        current = {'active':state.get('active') is True,'reading':int(state.get('postId') or 0),'music':state.get('music') is True}
        known_posts = {p['id'] for p in self.seed.get('posts',[])}
        current['reading'] = current['reading'] in known_posts and current['active']
        with self.lock, self.db:
            tab_id = str(state.get('tabId') or 'legacy')[:100]
            tabs = self.activity_tabs.setdefault(account_id,{})
            tabs[tab_id] = {'at':now,**current}
            for key in list(tabs):
                if now-tabs[key]['at']>15:del tabs[key]
            while len(tabs)>32:del tabs[min(tabs,key=lambda key:tabs[key]['at'])]
            # An idle tab must not stop another tab's genuine activity, or multiply it.
            current = {key:any(tab[key] for tab in tabs.values()) for key in ['active','reading','music']}
            previous = self.ticks.get(account_id)
            self.ticks[account_id] = {'at':now,**current}
            reward = 0
            if previous and 0 < now-previous['at'] <= 15:
                start = max(previous['at'],now-6)
                while start < now:
                    dt = datetime.fromtimestamp(start,SHANGHAI)
                    boundary = (datetime.combine(dt.date()+timedelta(days=1),datetime.min.time(),SHANGHAI)).timestamp()
                    end = min(now,boundary)
                    milliseconds = max(0,round((end-start)*1000))
                    day = day_key(start)
                    daily = self._daily(account_id,day)
                    enabled = {'dwell':previous['active'],'reading':previous['reading'],'music':previous['music']}
                    for kind,on in enabled.items():
                        if not on:continue
                        before = self._timer_earned(daily,kind)
                        daily[kind+'_ms'] += milliseconds
                        after = self._timer_earned(daily,kind)
                        reward += after-before
                        self.db.execute(f'UPDATE daily SET {kind}_ms=? WHERE account_id=? AND day=?',(daily[kind+'_ms'],account_id,day))
                    if previous['active']:
                        self.db.execute('UPDATE accounts SET dwell_ms=dwell_ms+? WHERE id=?',(milliseconds,account_id))
                    start = end
                if reward:self.db.execute('UPDATE accounts SET qi=qi+? WHERE id=?',(reward,account_id))
        return {**self.view(account_id),'reward':reward}

    def _seed_entries(self, kind, target):
        key = {'forum':'messages','comment':'comments','chatterComment':'chatterComments'}[kind]
        source = self.cms.base if hasattr(self,'cms') else self.seed
        return [json.loads(json.dumps(x)) for x in source.get(key,[]) if kind=='forum' or x.get('post_id' if kind=='comment' else 'chatter_id')==target]

    def entries(self, kind, target=0, include_hidden=False):
        if kind not in ['forum','comment','chatterComment']:raise RuleError('栏目不存在',404)
        with self.lock:
            if not include_hidden and kind!='forum':
                collection='posts' if kind=='comment' else 'chatters'
                if target not in {x['id'] for x in self.seed.get(collection,[])}:return []
            roots = self._seed_entries(kind,target)
            mapped = {}
            def index(rows):
                for item in rows:mapped[item['id']]=item;index(item.get('replies',[]))
            index(roots)
            rows = self.db.execute('SELECT e.*,a.name,a.avatar,a.is_owner,a.qi FROM entries e JOIN accounts a ON e.account_id=a.id WHERE e.kind=? AND e.target=? ORDER BY e.created,e.id',(kind,target)).fetchall()
            for row in rows:
                user = {'id':row['account_id'],'login':row['name'],'avatar':row['avatar'],'is_owner':bool(row['is_owner']),'realm':realm_for(row['qi'])['realm']}
                item = {'id':row['id'],'parent_id':row['parent_id'],'content':row['content'],'likes':0,'status':'approved','created_at':datetime.fromtimestamp(row['created'],SHANGHAI).isoformat(),'github_user':user,'replies':[]}
                if kind=='comment':item['post_id']=target
                if kind=='chatterComment':item['chatter_id']=target
                parent = mapped.get(row['parent_id'])
                if parent:parent.setdefault('replies',[]).insert(0,item)
                else:roots.insert(0,item)
                mapped[item['id']]=item
            for item in mapped.values():
                item['likes'] = item.get('likes',0)+self.db.execute('SELECT COUNT(*) FROM entry_likes WHERE kind=? AND entry_id=?',(kind,item['id'])).fetchone()[0]
            return roots if include_hidden else self.cms.filter_entries(kind,roots)

    def like_entry(self, account_id, body):
        kind=body.get('kind');target=int(body.get('target') or 0);entry_id=int(body.get('id') or 0)
        with self.lock, self.db:
            def flatten(rows):return [item for row in rows for item in [row,*flatten(row.get('replies',[]))]]
            # The target is supplied by the UI only for lookups; validate against stored entries.
            stored=self.db.execute('SELECT target FROM entries WHERE id=? AND kind=?',(entry_id,kind)).fetchone()
            if stored:target=stored['target']
            elif kind=='comment':
                target=next((c['post_id'] for c in self.seed.get('comments',[]) if any(x['id']==entry_id for x in flatten([c]))),0)
            elif kind=='chatterComment':
                target=next((c['chatter_id'] for c in self.seed.get('chatterComments',[]) if any(x['id']==entry_id for x in flatten([c]))),0)
            if not any(x['id']==entry_id for x in flatten(self.entries(kind,target))):raise RuleError('内容不存在',404)
            if body.get('unlike'):self.db.execute('DELETE FROM entry_likes WHERE kind=? AND entry_id=? AND account_id=?',(kind,entry_id,account_id))
            else:self.db.execute('INSERT OR IGNORE INTO entry_likes VALUES(?,?,?)',(kind,entry_id,account_id))
            item=next(x for x in flatten(self.entries(kind,target)) if x['id']==entry_id)
            return {'likes':item['likes']}

    def create_entry(self, account_id, body):
        kind = body.get('kind')
        if kind not in ['forum','comment','chatterComment']:raise RuleError('留言类型不正确')
        target = int(body.get('target') or 0) if kind!='forum' else 0
        valid = {p['id'] for p in self.seed.get('posts' if kind=='comment' else 'chatters',[])}
        if kind!='forum' and target not in valid:raise RuleError('内容不存在',404)
        content = str(body.get('content','')).strip()
        key = str(body.get('requestKey',''))
        if not 1 <= len(content) <= 2000:raise RuleError('请输入1至2000字的内容')
        if not 8 <= len(key) <= 100:raise RuleError('发送标识无效，请重试')
        parent_id = int(body.get('parent_id') or 0) or None
        with self.lock, self.db:
            existing = self.db.execute('SELECT id FROM entries WHERE account_id=? AND request_key=?',(account_id,key)).fetchone()
            if existing:return {'id':existing['id'],'reward':0,'account':self.view(account_id),'duplicate':True}
            if parent_id:
                def all_ids(items):return {x['id'] for x in items} | {i for x in items for i in all_ids(x.get('replies',[]))}
                if parent_id not in all_ids(self.entries(kind,target)):raise RuleError('被回复的内容不存在',404)
            cursor = self.db.execute('INSERT INTO entries(kind,target,parent_id,account_id,content,created,request_key) VALUES(?,?,?,?,?,?,?)',(kind,target,parent_id,account_id,content,self.clock(),key))
            day = day_key(self.clock());daily=self._daily(account_id,day)
            counter = 'forum_count' if kind=='forum' else 'comment_count'
            reward = (50 if kind=='forum' else 20) if daily[counter]<10 else 0
            self.db.execute(f'UPDATE daily SET {counter}={counter}+1 WHERE account_id=? AND day=?',(account_id,day))
            if reward:self.db.execute('UPDATE accounts SET qi=qi+? WHERE id=?',(reward,account_id))
        return {'id':cursor.lastrowid,'reward':reward,'account':self.view(account_id)}
