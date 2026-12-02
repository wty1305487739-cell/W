'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const collections = ['posts','categories','tags','comments','messages','chatters','chatterComments','bookmarks','projects','friends','albums','photos','books'];
const publicData = revision => Object.assign(Object.fromEntries(collections.map(k=>[k,[]])), {
  revision,posts:[{id:revision,title:'已发布文章',status:'published'}],chapters:{},about:'关于正文',settings:{siteName:'山海手记',description:'博客描述',footer:'一程山海'}
});
async function main() {
  const documentEvents = {}, windowEvents = {}, nodes = {};
  for (const key of ['brand','description','footer','admin']) nodes[key] = {textContent:'',hidden:true};
  const data = {art:{moon:'./moon.jpg'},posts:[{id:99,title:'原始种子，不得在读取失败时发布'}]};
  let result = publicData(1), requests = 0, failure = false, refreshed = 0;
  const window = {DEMO_DATA:data,BLOG_CONFIG:{siteName:'原站名'},BlogAccount:{state:{profile:{isOwner:false}}}};
  window.addEventListener=(name,fn)=>windowEvents[name]=fn;
  const document = {
    hidden:false,querySelectorAll:()=>[],
    getElementById:id=>id==='admin-entry'?nodes.admin:id==='brand-name'?nodes.brand:null,
    querySelector:selector=>selector.startsWith('meta')?nodes.description:selector==='.footer-quote'?nodes.footer:null,
    addEventListener:(name,fn)=>documentEvents[name]=fn
  };
  vm.runInNewContext(fs.readFileSync('site/content-sync.js','utf8'),{window,document,Date,setTimeout,clearTimeout,AbortController,fetch:async()=>{
    requests++;
    if (failure) throw new Error('隔离测试读取失败');
    return {ok:true,json:async()=>structuredClone(result)};
  }});
  assert.equal(data.posts.length,0,'读取前清空种子，防止下架内容从旧包重新出现');
  assert.equal(await window.BlogContent.ready,true);
  assert.equal(window.DEMO_DATA,data,'保留栏目持有的数据对象引用');
  assert.equal(data.art.moon,'./moon.jpg','不改动已有背景与素材配置');
  assert.equal(data.posts[0].id,1);
  assert.equal(nodes.brand.textContent,'山海手记');
  assert.equal(nodes.description.content,'博客描述');
  assert.equal(nodes.footer.textContent,'一程山海');
  assert.equal(nodes.admin.hidden,true,'访客没有管理入口');
  await window.BlogContent.refresh(); assert.equal(requests,1,'短时间重复读取合并');
  result = publicData(2);result.posts=[];
  assert.equal(await window.BlogContent.refresh({maxAge:0}),true);
  assert.equal(data.posts.length,0,'服务器下架后不再保留旧文章');
  failure=true;
  await assert.rejects(window.BlogContent.refresh({maxAge:0}),/读取失败/);
  assert.ok(window.BlogContent.error,'读取失败供栏目显示可重试错误');
  failure=false;result=publicData(3);
  await window.BlogContent.refresh({maxAge:0});
  assert.equal(window.BlogContent.error,null);
  assert.equal(data.posts[0].id,3,'重试取得最新投影');
  window.BlogAccount.state.profile.isOwner=true;documentEvents['blog:account-update']();
  assert.equal(nodes.admin.hidden,false,'仅现有服务端站主显示入口');
  window.DemoUI={refresh:()=>refreshed++};result=publicData(4);
  windowEvents.storage({key:'fanren.blog.content-revision'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(refreshed,1,'管理端保存通知刷新已打开博客');
  document.querySelectorAll=()=>[{value:'尚未发送的留言',defaultValue:''}];result=publicData(5);
  windowEvents.storage({key:'fanren.blog.content-revision'});
  assert.equal(refreshed,1,'自动更新不会清空尚未发送的留言');
  console.log('内容同步：种子隔离、原对象引用、草稿撤回、配置应用、错误重试、管理入口和跨标签更新通过。');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
