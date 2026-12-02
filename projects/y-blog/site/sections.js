/* Blog sections backed by the shared published-content and community services. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const api = window.DemoAPI, data = window.DEMO_DATA, art = data.art;
  const config = window.BLOG_CONFIG || {};
  const ownerName=()=>window.BlogAccount?.state?.owner.name || config.ownerName || 'Y.';
  const ownerBio=()=>config.ownerBio || '在自己的频率里，认真记录每一天。';
  const ownerAvatar=()=>window.BlogAccount?.state?.owner.avatar || art.hanli;
  const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link = route => '#' + route;
  const a = (route, label, cls = '') => `<a data-demo-link href="${e(link(route))}" class="${e(cls)}">${label}</a>`;
  const date = v => String(v || '').slice(0,10);
  const nl = v => e(v).replace(/\n/g,'<br>');
  const tags = list => (list || []).map(v => `<span class="tag">${e(v)}</span>`).join('');
  const empty = text => `<div class="empty-demo">${e(text)}</div>`;
  const external = (url,label,cls='secondary-button') => /^https?:\/\//.test(url || '') ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${e(label)}</a>` : '';
  const state = {route:'', token:0, user:api.getDemoUser?.() || null, likes:new Set(), reply:null, lightbox:null, musicTab:'playlist', musicMode:'list'};
  const labels = {home:'首页',articles:'文章',moments:'动态',forum:'论坛',novels:'小说',favorites:'收藏夹',projects:'项目',friends:'好友',photos:'照片墙',growth:'成长',music:'音乐',about:'关于',search:'站内搜索'};
  function toast(text) { const node=$('#demo-toast');node.textContent=text;node.hidden=false;node.classList.remove('is-leaving');clearTimeout(toast.timer);clearTimeout(toast.exitTimer);toast.timer=setTimeout(()=>{node.classList.add('is-leaving');toast.exitTimer=setTimeout(()=>node.hidden=true,200);},2800); }
  function go(route) { if (location.hash===link(route)) render(); else location.hash=route; }
  function hero(title,desc,eyebrow='山海一程 · 修行有记',kpi='',image=art.moon) {
    return `<header class="section-hero">${image?`<img class="hero-art" src="${e(image)}" alt="">`:""}<div class="section-hero-copy"><span class="eyebrow">${e(eyebrow)}</span><h2>${e(title)}</h2><p class="section-description">${e(desc)}</p></div>${kpi?`<div class="section-kpi">${kpi}</div>`:''}</header>`;
  }
  window.DemoUI = {e,link,go,refresh:()=>render(false),toast,hero,renderMoment:momentCard,openLightbox:(rows,index)=>lightbox(rows,index)};
  function dialog(html,label='详情',kind='dialog') { const d=$('#demo-dialog');$('#dialog-content').innerHTML=html;d.setAttribute('aria-label',label);d.dataset.kind=kind;d.classList.toggle('is-lightbox',kind==='lightbox');document.documentElement.classList.add('demo-modal-lock');if(!d.open)d.showModal();window.DemoMotion?.dialogEnter(d); }
  function closeDialog() { state.lightbox=null; const d=$('#demo-dialog');if(window.DemoMotion)window.DemoMotion.dialogExit(d);else d.close(); }
  function markdown(content) {
    let heading=0;
    return String(content || '').split(/\n\s*\n/).map(block=>{
      if(/^###? /.test(block)) {const level=block.startsWith('###')?3:2; return `<h${level} id="article-heading-${heading++}" tabindex="-1">${e(block.replace(/^#+ /,''))}</h${level}>`;}
      if(block.startsWith('> '))return `<blockquote>${nl(block.slice(2))}</blockquote>`;
      return `<p>${nl(block)}</p>`;
    }).join('');
  }
  function postCard(p) {
    return `<article class="post-card">${a('articles/'+p.slug,`<img class="post-cover" src="${e(p.cover)}" alt="${e(p.title)}" loading="lazy">`)}<div class="post-copy"><div class="post-meta"><span>${e(p.category)}</span><time>${date(p.published_at)}</time>${p.is_pinned?'<span>置顶</span>':''}</div><h3>${a('articles/'+p.slug,e(p.title))}</h3><p>${e(p.description)}</p><div class="post-tags">${tags(p.tags)}</div><div class="post-meta"><span>${p.reading_time} 分钟阅读</span><span>${p.views} 次阅读</span></div></div></article>`;
  }
  function likeButton(type,id,count) {
    const on=state.likes.has(type+':'+id);
    return `<button type="button" class="text-button" data-action="like" data-kind="${type}" data-id="${id}" aria-pressed="${on}">${on?'已喜欢':'喜欢'} · ${Number(count)||0}</button>`;
  }
  function loginControl() { return state.user?`<span class="section-count" data-account-name>${e(state.user.login)}</span><button class="text-button" type="button" data-action="edit-profile">修改资料</button>`:`<button type="button" class="secondary-button" data-action="edit-profile">打开个人档案</button>`; }
  function commentForm(kind,id=0) {
    const reply=state.reply?.kind===kind?state.reply:null;
    return `<form class="comment-form section-card" data-form="comment" data-kind="${kind}" data-id="${id}"><h3>${reply?'回复 '+e(reply.name):kind==='message'?'留一封山海来信':'留下你的想法'}</h3><div class="section-toolbar">${loginControl()}</div><label for="comment-content">${reply?'回复内容':'内容'}</label><textarea id="comment-content" name="content" rows="4" maxlength="2000" placeholder="在这里写下你的文字…" required></textarea><div class="section-toolbar"><span class="section-count">${state.user?'Ctrl + Enter 发送 · 内容保存后计入每日奖励':'正在连接个人档案…'}</span><div>${reply?'<button type="button" class="text-button" data-action="cancel-reply">取消回复</button>':''}<button type="submit" class="primary-button">${reply?'发送回复':kind==='message'?'寄出留言':'发表评论'}</button></div></div></form>`;
  }
  function comments(rows,kind,depth=0) {
    return rows.map(c=>`<article class="comment-item" data-comment-id="${kind}-${c.id}"><img src="${e(c.github_user?.avatar || art.bottle)}" alt=""><div class="comment-copy"><div class="message-meta"><strong>${e(c.github_user?.login || '道友')}</strong><time>${date(c.created_at)}</time></div><p>${nl(c.content)}</p><div class="moment-actions">${likeButton(kind,c.id,c.likes)}<button type="button" class="text-button" data-action="reply" data-kind="${kind}" data-id="${c.id}" data-name="${e(c.github_user?.login || '道友')}">回复</button></div>${c.replies?.length?`<details class="reply-list" ${depth?'open':''}><summary>展开 ${c.replies.length} 条回复</summary>${comments(c.replies,kind,depth+1)}</details>`:''}</div></article>`).join('');
  }
  async function articles(parts,q) {
    if(parts[1]) {
      const p=await api.getPostBySlug(decodeURIComponent(parts[1]));
      const cs=await api.getPostComments(p.id);
      const headings=p.content.split('\n').filter(x=>/^###? /.test(x));
      return `${a('articles','返回文章','detail-back')}<div class="article-layout"><div><article class="article-detail" data-post-id="${p.id}"><div class="post-meta">${e(p.category)} · ${date(p.published_at)} · ${p.views} 次阅读 · ${p.reading_time} 分钟</div><h2 class="article-title">${e(p.title)}</h2><div class="post-tags">${tags(p.tags)}</div><img class="article-cover" src="${e(p.cover)}" alt="${e(p.title)}"><div class="article-body">${markdown(p.content)}</div><div class="section-toolbar">${likeButton('post',p.id,p.likes)}${a('articles','更多文章','text-button')}</div></article><section class="section-card"><h3>道友留声 · ${cs.length}</h3><div class="comment-list">${cs.length?comments(cs,'comment'):empty('还没有评论，来留下第一句吧。')}</div></section>${commentForm('comment',p.id)}</div><aside class="widget-card article-toc"><h3 class="widget-heading">本篇目录</h3>${headings.map((h,i)=>`<button type="button" class="text-button" data-action="toc" data-id="article-heading-${i}">${e(h.replace(/^#+ /,''))}</button>`).join('')}<p>字里行间，记录一程山海。</p></aside></div>`;
    }
    const [cats,ts]=await Promise.all([api.getCategories(),api.getTags()]);
    const params={status:'published',page:Math.max(1,Math.floor(Number(q.get('page')))||1),size:4};
    if(q.get('category'))params.category=q.get('category'); if(q.get('tag'))params.tag=q.get('tag');
    const all=await api.getPosts({...params,page:1,size:200});
    const total=all.length;
    params.page=Math.min(params.page,Math.max(1,Math.ceil(total/4)));
    const posts=await api.getPosts(params);
    const route=(extra)=>'articles?'+new URLSearchParams({...Object.fromEntries(q),page:'1',...extra});
    return hero('山海手记','把走过的路、喜欢的故事，写成值得慢慢读的文字。','文章 · 纸上修行',`<strong>${total}</strong>篇文字`,art.hanli)+
      `<div class="section-toolbar"><div class="section-tabs"><button class="${!params.category?'is-active':''}" data-action="route" data-route="${e(route({category:''}))}">全部文章</button>${cats.map(c=>`<button class="${params.category===c.slug?'is-active':''}" data-action="route" data-route="${e(route({category:c.slug}))}">${e(c.name)}</button>`).join('')}</div><span class="section-count">第 ${params.page} 页</span></div><div class="section-layout"><div><div class="post-grid">${posts.map(postCard).join('') || empty('这个分类暂时没有文章。')}</div><nav class="pagination" aria-label="文章分页">${Array.from({length:Math.max(1,Math.ceil(total/4))},(_,i)=>`<button class="${params.page===i+1?'is-active':''}" data-action="route" data-route="${e(route({page:String(i+1)}))}" aria-label="第 ${i+1} 页">${i+1}</button>`).join('')}</nav></div><aside class="section-sidebar"><section class="widget-card"><h3 class="widget-heading">卷中有迹</h3><p>一卷文字，一段心境。愿这里有你愿意停留的一页。</p></section><section class="widget-card"><h3 class="widget-heading">寻一味心境</h3><div class="tag-cloud">${ts.map(t=>a(route({tag:params.tag===t.slug?'':t.slug}),`${e(t.name)} <small>${t.post_count}</small>`,params.tag===t.slug?'tag is-active':'tag')).join('')}</div>${params.tag?a('articles','清除标签','text-button'):''}</section><section class="widget-card"><h3 class="widget-heading">岁月有序</h3><p>把旧日文字，沿着时间重新翻一遍。</p>${a('growth','查看成长归档','text-button')}</section></aside></div>`;
  }
  function momentCard(m,detail=false) {
    return `<article class="moment-card"><div class="moment-head"><img data-owner-avatar src="${e(ownerAvatar())}" alt=""><div><strong data-owner-name>${e(ownerName())}</strong><div class="post-meta">${date(m.created_at)} · ${e(m.mood)}</div></div></div><p>${nl(m.content)}</p>${m.images?.length?`<div class="moment-images" data-photo-count="${m.images.length}">${m.images.map((url,i)=>`<button class="photo-tile" type="button" data-action="moment-image" data-id="${m.id}" data-index="${i}" aria-label="放大第 ${i+1} 张图片"><img src="${e(url)}" alt="动态配图 ${i+1}" loading="lazy"></button>`).join('')}</div>`:''}<div class="moment-actions">${likeButton('chatter',m.id,m.likes)}${!detail?a('moments/'+m.id,`只看这条 · ${m.comments_count} 条评论`,'text-button'):''}</div></article>`;
  }
  async function moments(parts) {
    if(parts[1]) {const m=await api.getChatterById(Number(parts[1]));const cs=await api.getChatterComments(m.id);return `${a('moments','返回动态','detail-back')}<div class="moment-feed">${momentCard(m,true)}<section class="section-card"><h3>评论 · ${m.comments_count}</h3>${comments(cs,'chatterComment') || empty('还没有评论。')}</section>${commentForm('chatterComment',m.id)}</div>`;}
    const rows=await api.getChatters({page:1,size:50});
    return hero('浮生片刻','不必篇篇长文，一念、一景，也值得被记住。','动态 · 随心记',`<strong>${rows.length}</strong>个瞬间`,art.mountain)+`<div class="section-layout"><div class="moment-feed">${window.SectionDynamics.renderMoments(rows)}</div><aside class="widget-card"><h3 class="widget-heading">此刻心境</h3><p>山中何事？松花酿酒，春水煎茶。</p><p>记录日常的小小欢喜，也珍藏那些平凡的进步。</p></aside></div>`;
  }
  async function forum() {
    const [rows,count]=await Promise.all([api.getMessages({page:1,size:50}),api.getMessagesCount()]);
    return hero('道友留声','相逢即是有缘。留一句话，愿山海之间仍有回响。','论坛 · 留言板',`<strong>${count.count}</strong>封来信`,art.moon)+`<div class="section-layout"><div class="message-board">${commentForm('message')}<section class="section-card"><h3>山海来信</h3><div class="comment-list">${comments(rows,'message')}</div></section></div><aside class="widget-card"><h3 class="widget-heading">见字如面</h3><p>这里延续原版留言板的功能：留言、回复、喜欢。</p><p>无论分享一段心情，还是打一个招呼，都欢迎。</p></aside></div>`;
  }
  async function favorites() {
    const rows=await api.getBookmarks();
    return hero('随身藏珍','收好常用的工具，也留住不经意遇见的灵感。','收藏夹 · 行囊',`<strong>${rows.reduce((n,c)=>n+c.sites.length,0)}</strong>处收藏`,art.mountain)+rows.map(c=>`<section><div class="section-toolbar"><h3 class="widget-heading">${e(c.name)}</h3><span class="section-count">${e(c.description)}</span></div><div class="bookmark-grid">${c.sites.map(s=>`<a class="bookmark-card" href="${e(s.url)}" target="_blank" rel="noopener noreferrer"><span class="bookmark-icon" aria-hidden="true">${e(s.name[0])}</span><div><h3>${e(s.name)}</h3><p>${e(s.description)}</p><div class="post-tags">${tags(s.platforms)}</div></div></a>`).join('')}</div></section>`).join('');
  }
  async function projects(parts,q) {
    if(parts[1]) {const p=await api.getProjectBySlug(decodeURIComponent(parts[1]));return `${a('projects','返回项目','detail-back')}${hero(p.name,p.description,'项目 · '+p.status_label,'',p.cover_image)}<section class="section-card"><div class="article-body"><h3>关于这个作品</h3><p>${e(p.long_description)}</p><h3>用到的技术</h3><div class="post-tags">${tags(p.tech_stack)}</div></div><div class="section-toolbar">${external(p.link_github,'参考开源项目')}${external(p.link_live,'访问作品')}${external(p.link_docs,'查看文档')}</div></section>`;}
    const all=await api.getProjects(), term=(q.get('q') || '').trim().toLowerCase();
    const rows=all.filter(p=>!term || [p.name,p.description,...p.tech_stack].join(' ').toLowerCase().includes(term));
    return hero('炼器手记','把一个念头慢慢打磨成形，让喜欢的事留下作品。','项目 · 所作有痕',`<strong>${rows.length}</strong>件作品`,art.hanli)+`<form class="section-toolbar" data-form="project-search"><div class="section-filter-input"><label class="sr-only" for="project-search">搜索项目</label><input id="project-search" name="q" type="search" value="${e(q.get('q') || '')}" placeholder="搜索作品名称、描述或技术栈"><button class="secondary-button" type="submit">搜索作品</button></div>${term?a('projects','查看全部','text-button'):''}</form><div class="project-grid">${rows.map(p=>`<article class="project-card"><img src="${e(p.cover_image)}" alt="${e(p.name)}" loading="lazy"><div class="post-meta"><span class="status-pill">${e(p.status_label)}</span>${p.is_featured?'<span>精选作品</span>':''}</div><h3>${a('projects/'+p.slug,e(p.name))}</h3><p>${e(p.description)}</p><div class="project-tags">${tags(p.tech_stack)}</div><div class="section-toolbar">${a('projects/'+p.slug,'看看这个作品','text-button')}</div></article>`).join('')}</div>`;
  }
  async function friends() {
    const rows=await api.getFriendLinks();
    return hero('山海故交','一只瓶子，一封来信。山高水长，总有同路之人。','好友 · 漂流瓶',`<strong>${rows.length}</strong>位道友`,art.sisters)+window.SectionDynamics.renderFriends(rows);
  }
  async function photos(parts) { return window.PhotoWallDemo.render(parts); }
  async function growth(q) { if(window.BlogAccount)await window.BlogAccount.ready;return (window.BlogAccount?.renderGrowth() || '')+await window.TimelineDemo.render(q); }
  function formatTime(t) { if(!Number.isFinite(t))return '00:00';return Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0'); }
  function music() {
    const player=window.DemoPlayer, tracks=player.getTracks(), index=player.getTrackIndex(), track=tracks[index];
    const trackCover=track.coverUrl || art.moon;
    return hero('山海听音','山河万里，一曲同行。让喜欢的旋律，陪你翻过下一页。','音乐 · 清音入怀','',art.moon)+`<div class="music-page-grid"><section class="section-card music-main-player"><img class="music-page-cover" src="${e(trackCover)}" alt="歌曲封面"><span class="eyebrow">此刻在听</span><h2 data-page-track-title>${e(track.title)}</h2><p data-page-track-artist>${e(track.artist)}</p><div class="progress-row"><span data-music-time>00:00</span><label class="sr-only" for="page-music-progress">歌曲进度</label><input id="page-music-progress" data-music="progress" type="range" min="0" max="100" value="0"><span data-music-duration>00:00</span></div><div class="section-toolbar"><button class="secondary-button" data-action="music-prev" aria-label="上一曲">上一曲</button><button class="primary-button" data-action="music-play">播放</button><button class="secondary-button" data-action="music-next" aria-label="下一曲">下一曲</button></div><div class="section-filter-input"><button class="text-button" data-action="music-mute">静音</button><label for="page-volume">音量</label><input id="page-volume" data-music="volume" type="range" min="0" max="1" step="0.05" value="${$('#audio-player').volume}"></div><button class="text-button" data-action="music-mode">${({list:'列表循环',single:'单曲循环',random:'随机播放'})[state.musicMode]}</button></section><section><div class="section-toolbar"><div class="section-tabs"><button data-action="music-tab" data-tab="playlist" class="${state.musicTab==='playlist'?'is-active':''}">播放列表</button><button data-action="music-tab" data-tab="lyrics" class="${state.musicTab==='lyrics'?'is-active':''}">歌词</button></div><span class="section-count">${tracks.length} 首歌曲</span></div>${state.musicTab==='playlist'?`<div class="track-list">${tracks.map((t,i)=>`<article class="track-row" data-track-index="${i}"><img src="${e(t.coverUrl || art.moon)}" alt=""><div><h3>${e(t.title)}</h3><p>${e(t.artist)}</p></div><time>${i===index?formatTime($('#audio-player').duration):'--:--'}</time><button type="button" data-action="music-select" data-index="${i}" aria-label="播放${e(t.title)}">播放</button></article>`).join('')}</div>`:`<div class="section-card" id="page-lyrics"></div>`}<section class="widget-card" style="margin-top:24px"><h3 class="widget-heading">一曲不凡</h3><p>人生如棋，落子无悔。</p><p>如箭离弦，永不回头。</p></section></section></div>`;
  }
  function lyricRows() {
    const track=window.DemoPlayer.getTracks()[window.DemoPlayer.getTrackIndex()];
    if(Array.isArray(track.lyrics))return track.lyrics.filter(l=>Number.isFinite(Number(l.time)) && l.text);
    if(typeof track.lyrics==='string')return track.lyrics.split(/\r?\n/).flatMap(line=>{const m=line.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/);return m && m[3].trim()?[{time:Number(m[1])*60+Number(m[2]),text:m[3].trim()}]:[];});
    return [];
  }
  function syncMusic() {
    if(!window.DemoPlayer)return;
    const audio=$('#audio-player'), index=window.DemoPlayer.getTrackIndex(), track=window.DemoPlayer.getTracks()[index];
    state.musicMode=window.DemoPlayer.getMode();const mode=$('[data-action="music-mode"]');if(mode)mode.textContent=({list:'列表循环',single:'单曲循环',random:'随机播放'})[state.musicMode];
    $('.music-main-player')?.classList.toggle('is-playing',!audio.paused);
    const mainPlay=$('[data-action="music-play"]');if(mainPlay){mainPlay.textContent=audio.paused?'播放':'暂停';mainPlay.setAttribute('aria-label',audio.paused?'播放'+track.title:'暂停'+track.title);}
    document.querySelectorAll('.track-row').forEach(n=>{
      const current=Number(n.dataset.trackIndex)===index;
      n.classList.toggle('is-playing',current && !audio.paused);
      const b=n.querySelector('button');b.textContent=current && !audio.paused?'暂停':'播放';
      b.setAttribute('aria-label',(current && !audio.paused?'暂停':'播放')+n.querySelector('h3').textContent);
      if(current)n.querySelector('time').textContent=formatTime(audio.duration);
    });
    if($('[data-page-track-title]'))$('[data-page-track-title]').textContent=track.title;
    if($('[data-page-track-artist]'))$('[data-page-track-artist]').textContent=track.artist;
    const image=$('.music-page-cover');if(image && image.getAttribute('src')!==track.coverUrl)image.src=track.coverUrl || art.moon;
    if($('[data-music-time]'))$('[data-music-time]').textContent=formatTime(audio.currentTime);
    if($('[data-music-duration]'))$('[data-music-duration]').textContent=formatTime(audio.duration);
    const progress=$('[data-music="progress"]');if(progress){progress.disabled=!Number.isFinite(audio.duration);progress.value=Number.isFinite(audio.duration)?audio.currentTime/audio.duration*100:0;}
    const mute=$('[data-action="music-mute"]');if(mute)mute.textContent=audio.muted?'取消静音':'静音';
    const lyrics=$('#page-lyrics');if(lyrics){
      const rows=lyricRows();
      if(!rows.length){lyrics.innerHTML='<div class="empty-demo"><h3>暂无歌词</h3><p>当前音源未附带歌词，可使用播放与进度控制。</p></div>';return;}
      let active=-1;rows.forEach((l,i)=>{if(Number(l.time)<=audio.currentTime)active=i;});
      lyrics.innerHTML=rows.map((l,i)=>`<button type="button" class="lyric-seek text-button ${i===active?'is-active':''}" data-action="music-seek" data-time="${Number(l.time)}">${e(l.text)}</button>`).join('');
    }
  }
  function about() {
    return hero('关于这座小站','在一方自己的天地里，收集热爱，也认真生活。','关于 · 道心不改','',art.hanli)+`<div class="about-layout"><aside class="about-profile"><img data-owner-avatar src="${e(ownerAvatar())}" alt="博主头像"><h3 data-owner-name>${e(ownerName())}</h3><p>${e(ownerBio())}</p><div class="about-stats"><div><strong>${data.posts.length}</strong><span>文章</span></div><div><strong>${data.chatters.length}</strong><span>动态</span></div><div><strong>${data.photos.length}</strong><span>照片</span></div></div></aside><article class="section-card article-body"><span class="eyebrow">山海一程 · 修行有记</span><h2>把喜欢的故事，放进日常</h2><p>喜欢《凡人修仙传》里不急不躁的坚持，也喜欢故事中那些开阔的山河与安静的月色。</p><p>${e(data.about)}</p><blockquote>人生如棋，落子无悔；如箭离弦，永不回头。</blockquote><h3>我在这里做什么</h3><div class="post-tags">${tags(['记录生活','分享创作','读书听歌','收集风景'])}</div><h3>愿每次相逢，都有所获</h3><p>如果这里的一段文字、一首歌或一张画面恰好让你喜欢，欢迎到留言板坐一坐。</p>${a('forum','给我留句话','primary-button')}</article></div>`;
  }
  async function search(q) {
    const keyword=(q.get('q') || '').trim();
    const [posts,moments,projects,books]=await Promise.all([api.getPosts({status:'published',page:1,size:200}),api.getChatters({page:1,size:50}),api.getProjects(),api.searchBookMulti(keyword)]);
    const includes=v=>String(v).toLowerCase().includes(keyword.toLowerCase());
    const ps=posts.filter(p=>includes(p.title+' '+p.description)), ms=moments.filter(m=>includes(m.content)), js=projects.filter(p=>includes(p.name+' '+p.description));
    return hero('寻迹山海',keyword?'你正在寻找：「'+keyword+'」':'写下一个词，寻找喜欢的内容。','站内搜索')+(!keyword?empty('在上方搜索栏输入关键词。'):`<section class="section-card"><h3>文章 · ${ps.length}</h3><div class="post-grid">${ps.map(postCard).join('') || empty('没有匹配的文章。')}</div></section><section class="section-card"><h3>动态 · ${ms.length}</h3>${ms.map(m=>a('moments/'+m.id,nl(m.content),'search-result')).join('') || empty('没有匹配的动态。')}</section><section class="section-card"><h3>项目 · ${js.length}</h3>${js.map(p=>a('projects/'+p.slug,e(p.name),'search-result')).join('') || empty('没有匹配的项目。')}</section><section class="section-card"><h3>小说 · ${books.data.length}</h3>${books.data.map(b=>a('novels/book/'+encodeURIComponent(b.bookUrl),e(b.name),'search-result')).join('') || empty('没有匹配的小说。')}</section>`);
  }
  async function home() {
    const posts=await api.getPosts({status:'published',page:1,size:3});
    $('#home-articles').innerHTML=posts.map(p=>a('articles/'+p.slug,`<span class="home-entry-meta"><time datetime="${e(p.published_at)}">${date(p.published_at)}</time><span aria-hidden="true">·</span><span>${e(p.category)}</span></span><strong>${e(p.title)}</strong><p>${e(p.description)}</p>`,'home-entry home-article-entry')).join('');
    $('#home-photos').innerHTML=window.HomeMotion.renderGallery(data.photos);
    $('#home-moments').innerHTML=window.HomeMotion.renderChatters(data.chatters);
    $('#home-projects').innerHTML=data.projects.slice(0,1).map(p=>a('projects/'+p.slug,`<span class="home-entry-meta">${e(p.status_label)}</span><strong>${e(p.name)}</strong><p>${e(p.description)}</p>`,'home-entry home-project-entry')).join('');
    $('#stat-articles').textContent=data.posts.length;$('#stat-moments').textContent=data.chatters.length;$('#stat-photos').textContent=data.photos.length;
    return '';
  }
  async function render(scroll=true) {
    const token=++state.token;
    window.PhotoWallDemo?.cleanup();
    window.TimelineDemo?.cleanup();
    document.dispatchEvent(new CustomEvent('demo:before-render',{detail:{token}}));
    let route=location.hash.slice(1) || 'home';
    if(route==='main')route=state.route || 'home';
    const question=route.indexOf('?'), path=question<0?route:route.slice(0,question), query=question<0?'':route.slice(question+1);
    const parts=path.split('/'), root=parts[0], q=new URLSearchParams(query);
    document.body.dataset.section=root;state.route=route; if(!['articles','moments','forum'].includes(root))state.reply=null;
    document.querySelectorAll('[data-page-link]').forEach(n=>{if(n.dataset.pageLink===root)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
    $('.site-header').classList.remove('is-menu-open');$('#menu-toggle').setAttribute('aria-expanded','false');$('#menu-toggle').setAttribute('aria-label','展开导航');
    $('#home-overview').hidden=root!=='home';$('#content-panel').hidden=root==='home';$('.panel-heading').hidden=true;
    $('#page-title').textContent=(labels[root] || '未找到页面')+' · '+(config.siteName || '我的博客');document.title=$('#page-title').textContent;
    $('#panel-content').setAttribute('aria-busy','true');
    try {
      if(window.BlogContent){
        await window.BlogContent.ready;
        await window.BlogContent.refresh();
        if(token!==state.token)return;
        $('#page-title').textContent=(labels[root] || '未找到页面')+' · '+(config.siteName || '我的博客');document.title=$('#page-title').textContent;
      }
      let html;
      if(root==='home')html=await home();
      else if(root==='articles')html=await articles(parts,q);
      else if(root==='moments')html=await moments(parts);
      else if(root==='forum')html=await forum();
      else if(root==='novels')html=await window.NovelDemo.render(route);
      else if(root==='favorites')html=await favorites();
      else if(root==='projects')html=await projects(parts,q);
      else if(root==='friends')html=await friends();
      else if(root==='photos')html=await photos(parts);
      else if(root==='growth')html=await growth(q);
      else if(root==='music')html=music();
      else if(root==='about')html=about();
      else if(root==='search')html=await search(q);
      else html=empty('这一页暂时不存在，请从顶部导航重新选择。');
      if(token!==state.token)return;
      $('#panel-content').innerHTML=html;
      if(root==='photos')window.PhotoWallDemo.mount();
      if(root==='growth')window.TimelineDemo.mount();
      document.dispatchEvent(new CustomEvent('demo:route-ready',{detail:{root,route}}));
      if(scroll)window.scrollTo({top:0,behavior:'instant'});
      syncMusic();
    } catch(err) { if(token===state.token){$('#home-overview').hidden=true;$('#content-panel').hidden=false;$('#panel-content').innerHTML=`<section class="empty-demo" role="alert"><h3>这一页暂时无法展开</h3><p>${e(err.message)}</p>${window.BlogContent?.error?'<button class="primary-button" type="button" data-content-retry>重新读取</button>':a('articles','返回文章','secondary-button')}</section>`;} }
    finally { if(token===state.token)$('#panel-content').removeAttribute('aria-busy');document.dispatchEvent(new CustomEvent('demo:route-settled',{detail:{token}})); }
  }
  function lightbox(rows,index) {
    if(!rows.length)return;state.lightbox={rows,index:(index+rows.length)%rows.length};const p=rows[state.lightbox.index];
    dialog(`<div class="kira-lightbox-stage"><figure class="kira-lightbox-figure"><img src="${e(p.url)}" alt="${e(p.caption || '照片')}">${p.caption?`<figcaption>${e(p.caption)}</figcaption>`:''}</figure>${rows.length>1?'<button type="button" class="kira-lightbox-prev" data-action="lightbox-prev" aria-label="上一张">‹</button><button type="button" class="kira-lightbox-next" data-action="lightbox-next" aria-label="下一张">›</button>':''}<span class="kira-lightbox-count">${state.lightbox.index+1} / ${rows.length}</span></div>`,'查看照片','lightbox');
    if(rows.length>1){const next=new Image();next.src=rows[(state.lightbox.index+1)%rows.length].url;}
  }
  document.addEventListener('click',async event=>{
    if(event.target.matches('.kira-lightbox-stage') || event.target===$('#demo-dialog')){closeDialog();return;}
    if(event.target.closest('.skip-link')){event.preventDefault();$('#main').setAttribute('tabindex','-1');$('#main').focus();$('#main').scrollIntoView({block:'start'});return;}
    const anchor=event.target.closest('a[data-demo-link],a[data-page-link]');
    if(anchor){if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;event.preventDefault();go(anchor.getAttribute('href').slice(1));return;}
    const b=event.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;
    try {
      if(action.startsWith('novel-')){await window.NovelDemo.onClick(action,b);return;}
      if(action==='route')go(b.dataset.route);
      else if(action==='close-dialog')closeDialog();
      else if(action==='toc'){const n=document.getElementById(b.dataset.id);n?.scrollIntoView({block:'start',behavior:'smooth'});n?.focus({preventScroll:true});}
      else if(action==='login')dialog('<h3>选择访客身份</h3><p>以“云游道友”的访客身份留下你的想法，无需连接外部账号。</p><p>留言暂存于当前页面，刷新后会清除。</p><button type="button" class="primary-button" data-action="demo-login">以云游道友留言</button>','选择访客身份');
      else if(action==='demo-login'){state.user=data.guest;api.setDemoUser(state.user);closeDialog();await render(false);toast('已选择访客身份');}
      else if(action==='logout'){state.user=null;api.setDemoUser(null);await render(false);}
      else if(action==='reply'){state.reply={kind:b.dataset.kind,id:Number(b.dataset.id),name:b.dataset.name};await render(false);$('#comment-content')?.focus();}
      else if(action==='cancel-reply'){state.reply=null;await render(false);}
      else if(action==='like'){
        const key=b.dataset.kind+':'+b.dataset.id,on=state.likes.has(key);const methods={post:'likePost',comment:'likeComment',chatter:'likeChatter',chatterComment:'likeChatterComment',message:'likeMessage'};
        b.disabled=true;const result=await api[methods[b.dataset.kind]](Number(b.dataset.id),on);if(on)state.likes.delete(key);else state.likes.add(key);
        b.textContent=(on?'喜欢':'已喜欢')+' · '+result.likes;b.setAttribute('aria-pressed',String(!on));b.disabled=false;
      }
      else if(action==='friend'){
        const f=(await api.getFriendLinks()).find(x=>String(x.id)===b.dataset.id);
        dialog(`<div class="friend-detail"><img src="${e(f.avatar || art.bottle)}" alt=""><span class="eyebrow">山海故交</span><h3>${e(f.name)}</h3><p>${e(f.description)}</p>${external(f.url,'访问主页','primary-button') || '<p>主页地址尚未填写</p>'}</div>`,'友链名片');
      }
      else if(action==='photo')lightbox(await api.getAlbumPhotos(b.dataset.album),Number(b.dataset.index));
      else if(action==='moment-image'){const m=await api.getChatterById(Number(b.dataset.id));lightbox(m.images.map((url,i)=>({url,caption:'动态配图 '+(i+1)})),Number(b.dataset.index));}
      else if(action.startsWith('lightbox-') && state.lightbox)lightbox(state.lightbox.rows,state.lightbox.index+(action.endsWith('next')?1:-1));
      else if(action==='music-play')$('#play-toggle').click();
      else if(action==='music-select'){const i=Number(b.dataset.index);if(i===window.DemoPlayer.getTrackIndex())$('#play-toggle').click();else window.DemoPlayer.select(i,true);}
      else if(action==='music-seek'){$('#audio-player').currentTime=Number(b.dataset.time);if($('#audio-player').paused)$('#play-toggle').click();}
      else if(action==='music-prev')$('#prev-track').click();
      else if(action==='music-next')$('#next-track').click();
      else if(action==='music-tab'){state.musicTab=b.dataset.tab;await render(false);}
      else if(action==='music-mute'){$('#audio-player').muted=!$('#audio-player').muted;syncMusic();}
      else if(action==='music-mode'){const modes=['list','single','random'];state.musicMode=modes[(modes.indexOf(state.musicMode)+1)%3];window.DemoPlayer.setMode(state.musicMode);await render(false);}
    }catch(err){toast(err.message || '操作失败，请重试。');}
  });
  document.addEventListener('submit',async event=>{
    const form=event.target;
    if(form.id==='search-form'){event.preventDefault();go('search?q='+encodeURIComponent(new FormData(form).get('query') || ''));return;}
    if(form.dataset.form==='project-search'){event.preventDefault();go('projects?q='+encodeURIComponent(new FormData(form).get('q') || ''));return;}
    if(form.dataset.form?.startsWith('novel-')){event.preventDefault();await window.NovelDemo.onSubmit(form);return;}
    if(form.dataset.form!=='comment')return;event.preventDefault();
    if(!state.user){toast('个人档案尚未连接，请稍后重试。');window.BlogAccount?.openProfile();return;}
    const content=String(new FormData(form).get('content') || '').trim();if(!content){toast('请先写下内容。');return;}
    const kind=form.dataset.kind, body={content,requestKey:form.dataset.requestKey || (form.dataset.requestKey=crypto.randomUUID())};if(state.reply?.kind===kind)body.parent_id=state.reply.id;
    const button=form.querySelector('[type="submit"]');button.disabled=true;
    try {if(kind==='message')await api.createMessage(body);else if(kind==='comment')await api.createComment({...body,post_id:Number(form.dataset.id)});else await api.createChatterComment({...body,chatter_id:Number(form.dataset.id)});state.reply=null;await render(false);toast(window.BlogAccount?.lastReward>0?'发送成功，获得'+window.BlogAccount.lastReward+'灵气。':'发送成功，内容已保存。');}catch(err){button.disabled=false;toast(err.message);}
  });
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey && event.key==='Enter' && event.target.closest('form[data-form="comment"]')){event.preventDefault();event.target.closest('form').requestSubmit();}
    if($('#demo-dialog').open && state.lightbox && ['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();lightbox(state.lightbox.rows,state.lightbox.index+(event.key==='ArrowRight'?1:-1));}
  });
  document.addEventListener('input',event=>{
    if(event.target.matches('textarea')){const form=event.target.closest('form[data-form="comment"]');if(form)delete form.dataset.requestKey;}
    const type=event.target.dataset.music,audio=$('#audio-player');
    if(type==='progress' && Number.isFinite(audio.duration))audio.currentTime=Number(event.target.value)/100*audio.duration;
    if(type==='volume')audio.volume=Number(event.target.value);
  });
  $('#demo-dialog').addEventListener('close',()=>{state.lightbox=null;document.documentElement.classList.remove('demo-modal-lock');$('#demo-dialog').classList.remove('is-lightbox');});
  $('#demo-dialog').addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
  ['play','pause','timeupdate','loadedmetadata','volumechange'].forEach(name=>$('#audio-player').addEventListener(name,syncMusic));
  document.addEventListener('blog:track-change',syncMusic);
  document.addEventListener('blog:playback-mode',syncMusic);
  window.addEventListener('hashchange',()=>{state.reply=null;render();});
  document.addEventListener('blog:account-update',event=>{const p=event.detail.profile;state.user={id:p.id,login:p.name,avatar:p.avatar};});
  render();
})();
