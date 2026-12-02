(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(`tiannan.entry.${key}`));
      if (Array.isArray(fallback)) return Array.isArray(value) ? value : fallback;
      if (isRecord(fallback)) return isRecord(value) ? value : fallback;
      if (typeof fallback === 'number') return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
      return typeof value === typeof fallback ? value : fallback;
    } catch { return fallback; }
  };
  const save = (key, value) => { try { localStorage.setItem(`tiannan.entry.${key}`, JSON.stringify(value)); return true; } catch { return false; } };
  const webAddress = value => {
    if (typeof value !== 'string') return '';
    try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
  };
  const hash = value => {
    let result = 2166136261;
    for (const character of value) result = Math.imul(result ^ character.charCodeAt(0), 16777619);
    return (result >>> 0).toString(16).padStart(8, '0');
  };
  let localSequence = 0;
  const localId = () => `local-${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${(++localSequence).toString(36)}-${Math.random().toString(36).slice(2)}`}`;
  const normalizeBookmarks = items => {
    const ids = new Set();
    return items.filter(item => isRecord(item) && typeof item.name === 'string' && item.name.trim()).map((item, index) => {
      let id = typeof item.id === 'string' && /^local-[a-z0-9-]+$/i.test(item.id) ? item.id : `local-legacy-${index}-${hash(JSON.stringify([item.name, item.url, item.category, item.description]))}`;
      if (ids.has(id)) id = localId();
      ids.add(id);
      return {id, name:item.name, url:webAddress(item.url), category:['灵感','工具','设计','阅读'].includes(item.category) ? item.category : '灵感', description:typeof item.description === 'string' ? item.description : '一处值得再访的地方。', rune:typeof item.rune === 'string' ? item.rune : '藏'};
    });
  };
  const normalizeForum = items => items.filter(item => isRecord(item) && ['id','name','title','text'].every(key => typeof item[key] === 'string')).map(item => ({
    id:item.id, name:item.name, title:item.title, text:item.text, date:typeof item.date === 'string' ? item.date : '刚刚',
    replies:Array.isArray(item.replies) ? item.replies.filter(reply => isRecord(reply) && typeof reply.name === 'string' && typeof reply.text === 'string').map(reply => ({name:reply.name, text:reply.text})) : []
  }));
  const icon = name => {
    const paths = {arrow:'M5 12h14m-6-6 6 6-6 6',close:'m6 6 12 12M18 6 6 18',heart:'M20.8 4.6c-2-2-5.2-1.6-6.9.4L12 7.1 10.1 5C8.4 3 5.2 2.6 3.2 4.6c-2.2 2.2-2 5.5.2 7.7L12 21l8.6-8.7c2.2-2.2 2.4-5.5.2-7.7Z',play:'m9 5 11 7-11 7Z',pause:'M8 5v14M16 5v14',plus:'M12 5v14M5 12h14',book:'M12 6C8 3 4 4 3 5v14c3-2 6-2 9 0 3-2 6-2 9 0V5c-2-1-6-2-9 1Zm0 0v13',star:'m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.6 6.3 20.6l1.1-6.4-4.6-4.5 6.4-.9Z',link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',sound:'m11 4-6 5H2v6h3l6 5V4Zm5 4c3 2 3 6 0 8m3-11c6 4 6 10 0 14',chevron:'m9 5 7 7-7 7'};
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.arrow}"/></svg>`;
  };
  const action = (name, text, extra = '') => `<button class="rp-button" type="button" data-act="${name}" ${extra}>${text}</button>`;
  const tag = text => `<span class="rp-tag">${esc(text)}</span>`;
  const time = seconds => Number.isFinite(seconds) ? `${Math.floor(seconds / 60).toString().padStart(2,'0')}:${Math.floor(seconds % 60).toString().padStart(2,'0')}` : '00:00';
  const galleries = [
    ['luoyun','云海初开','落云宗'],['gujian','剑峰暮色','古剑门'],['huayi','水亭听风','化意门'],['linglong','玲珑晚照','玲珑山'],['haoran','山间书院','浩然阁'],['tiantian','城中灯火','阗天城'],['anying','月隐深林','暗影宗'],['guiling','幽谷青灯','鬼灵门'],['yuling','林深有灵','御灵宗'],['moyan','赤焰照山','魔焰门'],['baiqiao','机关山居','百巧院']
  ];

  function render(realm, container) {
    const data = window.REALM_CONTENT[realm.id] || {};
    const controller = new AbortController();
    const signal = controller.signal;
    const cleanups = [];
    let activeDialog = null;
    let photoIndex = 0;
    let activeArticleCategory = '全部';
    let activeProjectCategory = '全部';
    let activeBookmarkCategory = '全部';
    let bookmarkSearch = '';
    let activeStage = 2;
    let activeChapter = 0;
    let readerSize = 19;
    let likes = Object.fromEntries(Object.entries(read('likes', {})).filter(([, value]) => typeof value === 'boolean'));
    let forum = normalizeForum(read('forum', []));
    const storedBookmarks = read('bookmarks', []);
    let bookmarks = normalizeBookmarks(storedBookmarks);
    if (JSON.stringify(storedBookmarks) !== JSON.stringify(bookmarks)) save('bookmarks', bookmarks);
    let bookmarkAddresses = Object.fromEntries(Object.entries(read('bookmark-addresses', {})).map(([key, value]) => [key, webAddress(value)]).filter(([, value]) => value));
    const seedBookmarks = (data.links || []).map((item, index) => ({...item, id:`seed-${index}-${hash(JSON.stringify([item.name, item.category, item.description]))}`}));
    // Migrate the former name-keyed addresses only to their original seed cards.
    let migratedAddresses = false;
    for (const item of seedBookmarks) if (!bookmarkAddresses[item.id] && bookmarkAddresses[item.name]) {
      bookmarkAddresses[item.id] = bookmarkAddresses[item.name];
      migratedAddresses = true;
    }
    if (migratedAddresses) save('bookmark-addresses', bookmarkAddresses);
    container.classList.add('realm-content');
    container.dataset.realm = realm.id;
    container.style.setProperty('--rp-accent', realm.accent || '#d6c294');
    const header = `<header class="rp-heading"><p class="rp-eyebrow">${esc(data.eyebrow)}</p><div class="rp-title-line"><h1>${esc(realm.name)}</h1><span class="rp-section-label">${esc(realm.label)}</span></div><p class="rp-intro">${esc(data.intro)}</p></header>`;
    const panelTop = (name, side = '') => `<div class="rp-panel-top"><h2>${name}</h2>${side}</div>`;
    const status = `<p class="rp-status" role="status" aria-live="polite"></p>`;
    const toast = message => { const el = container.querySelector('.rp-status'); if (el) el.textContent = message; };

    function openDialog(html, className = '') {
      if (activeDialog) activeDialog.close();
      const focused = document.activeElement;
      const dialog = document.createElement('dialog');
      dialog.className = `rp-dialog ${className}`;
      dialog.setAttribute('aria-label', `${realm.name} · ${realm.label}详情`);
      dialog.innerHTML = `<button class="rp-dialog-close" type="button" data-act="dialog-close" aria-label="关闭">${icon('close')}</button>${html}`;
      container.append(dialog);
      activeDialog = dialog;
      dialog.addEventListener('close', () => { dialog.remove(); if (activeDialog === dialog) activeDialog = null; if (focused?.isConnected) focused.focus({preventScroll:true}); }, {once:true});
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }, {signal});
      dialog.showModal();
      return dialog;
    }
    function articleCards() {
      return data.articles.filter(item => activeArticleCategory === '全部' || item.category === activeArticleCategory).map((item,index) => `<button class="rp-article ${index === 0 ? 'rp-article-featured' : ''}" type="button" data-act="article" data-id="${item.id}"><span class="rp-article-index">${String(data.articles.indexOf(item)+1).padStart(2,'0')}</span><span class="rp-article-body">${tag(item.category)}<h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p><span class="rp-meta">${item.date}<i></i>${item.time}</span></span><span class="rp-arrow-circle">${icon('arrow')}</span></button>`).join('');
    }
    function articlePage() {
      return `<div class="rp-archive-layout"><aside class="rp-archive-note"><span class="rp-large-seal">记</span><p>落笔无声<br>山海有痕</p><small>四篇札记<br>在此静候</small></aside><section class="rp-manuscripts"><div class="rp-tabs" role="group" aria-label="文章分类">${['全部',...new Set(data.articles.map(a=>a.category))].map(category=>action('article-filter',esc(category),`data-value="${category}" aria-pressed="${category==='全部'}"`)).join('')}</div><div class="rp-article-list">${articleCards()}</div></section></div>`;
    }
    function momentPage() {
      return `<div class="rp-city-layout"><aside class="rp-city-board"><span class="rp-vertical">城中见闻</span><p>一城灯火<br>万般日常</p><div class="rp-city-day">十一月<span>肆日</span></div><small>三则近况 · 沿途寄来</small></aside><section class="rp-moment-list">${data.moments.map(item=>`<article class="rp-moment"><header><span class="rp-moment-dot"></span><time>${item.date}</time><span>${item.weather}</span></header><p>${esc(item.text)}</p>${item.image?`<div class="rp-moment-image" style="background-image:url('assets/realms/${item.image}.png')" role="img" aria-label="${esc(item.image==='tiantian'?'阗天城灯火':'落云宗云海')}"></div>`:''}<footer><span>${item.tags.map(tag).join('')}</span><button class="rp-like ${likes[item.id]?'is-liked':''}" type="button" data-act="like" data-id="${item.id}" aria-pressed="${Boolean(likes[item.id])}" aria-label="喜欢这条动态">${icon('heart')}<span>${item.likes+(likes[item.id]?1:0)}</span></button></footer></article>`).join('')}</section></div>`;
    }
    function topics() {
      const localIds = new Set(forum.map(item => item.id));
      const all = [...forum, ...data.topics.filter(item => !localIds.has(item.id))];
      return all.map(item=>`<article class="rp-topic"><header><span class="rp-avatar">${esc(item.name.slice(0,1))}</span><span><b>${esc(item.name)}</b><small>${esc(item.date)}</small></span></header><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p><div class="rp-replies">${(item.replies||[]).map(reply=>`<p><b>${esc(reply.name)}</b><span>${esc(reply.text)}</span></p>`).join('')}</div>${action('reply',`回帖 · ${(item.replies||[]).length}`,`data-id="${esc(item.id)}"`)}</article>`).join('');
    }
    function forumPage() {
      return `<div class="rp-teahouse"><aside class="rp-tea-invitation"><div class="rp-ripple-mark"><span>谈</span></div><h2>一盏清茶<br>静候来言</h2><p>聊风景，聊书，聊今天。<br>在这里，把话慢慢说。</p><small>留言保存在当前浏览器</small></aside><section class="rp-conversation"><form class="rp-topic-form" data-form="topic"><label for="rp-nickname">称呼</label><input id="rp-nickname" name="name" maxlength="20" value="云游道友" required><label for="rp-topic-title">话题</label><input id="rp-topic-title" name="title" maxlength="80" placeholder="想和大家聊些什么？" required><label for="rp-topic-text">内容</label><textarea id="rp-topic-text" name="text" rows="3" maxlength="2000" placeholder="写下你的想法……" required></textarea><button class="rp-button rp-button-solid" type="submit">${icon('plus')} 留一帖</button></form><div class="rp-topics">${topics()}</div></section></div>`;
    }
    function readerHtml() {
      const chapter = data.chapters[activeChapter];
      return `<div class="rp-reading-toolbar"><span>${esc(data.title)} / ${activeChapter+1} · ${data.chapters.length}</span><div>${action('font-down','小字',`aria-label="减小阅读字号"`)}${action('font-up','大字',`aria-label="增大阅读字号"`)}</div></div><article class="rp-reading" style="font-size:${readerSize}px"><p class="rp-eyebrow">${esc(data.author)}</p><h2>${esc(chapter.title)}</h2>${chapter.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</article><div class="rp-reading-nav">${action('chapter-prev','上一章',activeChapter===0?'disabled':'')}${action('chapter-next','下一章',activeChapter===data.chapters.length-1?'disabled':'')}</div>`;
    }
    function novelPage() {
      return `<div class="rp-library"><section class="rp-book-cover"><div class="rp-book-spine">玲珑山藏</div><span class="rp-book-edition">山海短篇 · 卷一</span><h2>${esc(data.title)}</h2><span class="rp-book-line"></span><p>${esc(data.author)}</p><span class="rp-book-bottom">云深不知处<br>归人自有期</span></section><section class="rp-book-info"><p class="rp-eyebrow">一部可以在这里读完的故事</p><h2>故人可归，灯火尚在。</h2><p>${esc(data.blurb)}</p><div class="rp-chapter-list">${data.chapters.map((chapter,index)=>`<button type="button" data-act="read" data-index="${index}"><span>${String(index+1).padStart(2,'0')}</span><b>${esc(chapter.title)}</b>${icon('chevron')}</button>`).join('')}</div><button type="button" class="rp-button rp-button-solid" data-act="continue-reading">${icon('book')} 开始 / 继续阅读</button><small>共三章 · 阅读进度保存在本浏览器</small></section></div>`;
    }
    function bookmarkCards() {
      const all = [...bookmarks, ...seedBookmarks];
      return all.filter(item=>(activeBookmarkCategory==='全部'||item.category===activeBookmarkCategory)&&`${item.name} ${item.description}`.includes(bookmarkSearch)).map(item=>`<article class="rp-relic"><span class="rp-relic-rune">${esc(item.rune||'藏')}</span><div>${tag(item.category)}<h3>${esc(item.name)}</h3><p>${esc(item.description)}</p></div><button class="rp-icon-button" type="button" data-act="bookmark" data-id="${esc(item.id)}" aria-label="打开${esc(item.name)}">${icon(item.url||bookmarkAddresses[item.id]?'link':'arrow')}</button></article>`).join('') || '<p class="rp-empty">灵匣中暂未找到这件珍藏，换个词再找找。</p>';
    }
    function favoritesPage() {
      return `<section class="rp-reliquary"><div class="rp-relic-heading"><div><span class="rp-large-seal">藏</span><h2>好物入匣，来日再访</h2><p>收纳灵感，也收藏通往远方的地址。</p></div>${action('add-bookmark',`${icon('plus')} 收入灵匣`)}</div><div class="rp-relic-tools"><div class="rp-tabs" role="group" aria-label="收藏分类">${['全部','灵感','工具','设计','阅读'].map(x=>action('bookmark-filter',x,`data-value="${x}" aria-pressed="${x==='全部'}"`)).join('')}</div><label class="rp-search"><span>搜藏</span><input name="bookmark-search" type="search" placeholder="寻找一件珍藏" aria-label="搜索收藏"></label></div><div class="rp-relic-grid">${bookmarkCards()}</div><small class="rp-footnote">可为札记设置访问地址，或添加自己的收藏；仅保存在此浏览器。</small></section>`;
    }
    function projectCards() {
      return data.projects.filter(p=>activeProjectCategory==='全部'||p.type===activeProjectCategory).map((project,index)=>`<article class="rp-project"><div class="rp-project-top"><span class="rp-project-no">任务 ${String(data.projects.indexOf(project)+1).padStart(2,'0')}</span>${tag(project.type)}</div><h3>${project.title}</h3><p>${project.description}</p><div class="rp-progress" role="progressbar" aria-valuenow="${project.progress}" aria-valuemin="0" aria-valuemax="100" aria-label="${project.title}进度"><span style="width:${project.progress}%"></span></div><div class="rp-project-meta"><span>构想进度</span><b>${project.progress}%</b></div><footer><span>${project.tags.map(tag).join('')}</span>${action('project',`查看卷宗 ${icon('arrow')}`,`data-id="${project.id}"`)}</footer></article>`).join('');
    }
    function projectsPage() {
      return `<div class="rp-expedition"><aside class="rp-expedition-seal"><span class="rp-rune-orbit">御</span><h2>育一念<br>成一物</h2><p>从构想到落地，<br>照料每一段生长。</p><div><b>03</b><span>项造物计划</span></div></aside><section class="rp-task-board"><div class="rp-tabs" role="group" aria-label="项目状态">${['全部','进行中','已完成','构思中'].map(x=>action('project-filter',x,`data-value="${x}" aria-pressed="${x==='全部'}"`)).join('')}</div><div class="rp-project-list">${projectCards()}</div><small class="rp-footnote">这里记录的是新示例中的创作计划。</small></section></div>`;
    }
    function friendsPage() {
      return `<section class="rp-lantern-hall"><div class="rp-friends-intro"><span class="rp-flame-symbol">友</span><div><h2>灯火不灭，相逢有期。</h2><p>四张新示例友人名片，留给沿途温暖的相遇。</p></div></div><div class="rp-friend-grid">${data.friends.map((friend,index)=>`<button class="rp-friend" type="button" data-act="friend" data-index="${index}" style="--friend-color:${friend.color}"><span class="rp-lantern-thread"></span><span class="rp-friend-initial">${friend.initial}</span><span class="rp-friend-info"><h3>${friend.name}</h3><span>${friend.tag}</span><p>${friend.motto}</p></span><span class="rp-friend-bottom">展阅名片 ${icon('arrow')}</span></button>`).join('')}</div><div class="rp-friends-letter"><span>来日方长</span><p>愿各自的天地，都有喜欢的人与事。</p></div></section>`;
    }
    function photoPage() {
      return `<section class="rp-gallery"><div class="rp-gallery-heading"><p>山海十一景</p><span>把此刻的光，留给日后的自己。</span></div><div class="rp-photo-grid">${galleries.map(([id,name,place],index)=>`<button class="rp-photo rp-photo-${index+1}" type="button" data-act="photo" data-index="${index}" aria-label="放大${name}"><img src="assets/realms/${id}.png" alt="${place}场景：${name}" loading="lazy"><span><small>${String(index+1).padStart(2,'0')} / ${place}</small><b>${name}</b>${icon('plus')}</span></button>`).join('')}</div></section>`;
    }
    function timelineBody() {
      const stage=data.stages[activeStage];
      return `<div class="rp-stage-header"><span>${stage.period}</span><h2>${stage.title}</h2></div><ol class="rp-timeline">${stage.entries.map(([date,title,text])=>`<li><time>${date}</time><span class="rp-timeline-point"></span><div><h3>${title}</h3><p>${text}</p></div></li>`).join('')}</ol>`;
    }
    function growthPage() {
      return `<div class="rp-growth"><aside class="rp-sword-stone"><span class="rp-sword-line"></span><span class="rp-vertical">一剑一程</span><p>今日之我<br>胜于昨日一寸</p><small>成长无须比较<br>每一步都作数</small></aside><section class="rp-growth-record"><div class="rp-stage-tabs" role="group" aria-label="成长阶段">${data.stages.map((stage,index)=>action('stage',`<span>${String(index+1).padStart(2,'0')}</span>${stage.name}`,`data-index="${index}" aria-pressed="${index===activeStage}"`)).join('')}</div><div class="rp-timeline-body">${timelineBody()}</div><p class="rp-growth-note">山高路远，步履不停。</p></section></div>`;
    }
    function musicPage() {
      return `<div class="rp-sound-workshop"><section class="rp-instrument"><div class="rp-disc-orbit"></div><div class="rp-disc"><span class="rp-disc-center">音</span></div><div class="rp-disc-needle"></div><span class="rp-instrument-inscription">百巧制器 · 山海听音</span></section><section class="rp-music-console"><span class="rp-track-label">此刻播放 / 01</span><h2>${data.track.name}</h2><p class="rp-track-artist">${data.track.artist}<span>·</span>${data.track.album}</p><blockquote>${data.track.note}</blockquote><audio preload="metadata" src="assets/bufan.m4a"></audio><div class="rp-track-times"><span data-time="current">00:00</span><span data-time="duration">00:00</span></div><input class="rp-track-progress" type="range" min="0" max="1000" value="0" aria-label="歌曲进度"><div class="rp-playback-controls"><button class="rp-icon-button" type="button" data-act="loop" aria-label="开启单曲循环" aria-pressed="false"><span class="rp-loop-label">循</span></button><button class="rp-play-button" type="button" data-act="play" aria-label="播放不凡">${icon('play')}</button><label class="rp-volume">${icon('sound')}<input type="range" min="0" max="100" value="65" aria-label="音量"></label></div><div class="rp-track-list"><span>山海曲目</span><div><b>01</b><span>${data.track.name}<small>${data.track.artist}</small></span><em>本地音频</em></div></div></section></div>`;
    }
    function aboutPage() {
      return `<div class="rp-study"><aside class="rp-name-scroll"><span>浩然书案</span><h2>${data.name}</h2><div class="rp-scroll-seal">山海有记</div><p>以文字为舟<br>赴山海之约</p></aside><section class="rp-about-letter"><p class="rp-letter-salutation">见字如晤。</p><h2>${data.signature}</h2>${data.paragraphs.map(p=>`<p>${p}</p>`).join('')}<div class="rp-principles">${data.principles.map(([word,text],index)=>`<article><span>${String(index+1).padStart(2,'0')}</span><h3>${word}</h3><p>${text}</p></article>`).join('')}</div><footer><span class="rp-brush-signature">山海客</span><p>在自己的频率里，认真记录每一天。</p><small>这是一套独立创作的新示例内容。</small></footer></section></div>`;
    }
    const views={anying:articlePage,tiantian:momentPage,huayi:forumPage,linglong:novelPage,guiling:favoritesPage,yuling:projectsPage,moyan:friendsPage,luoyun:photoPage,gujian:growthPage,baiqiao:musicPage,haoran:aboutPage};
    container.innerHTML = `<div class="rp-page">${header}${views[realm.id]?.()||''}${status}</div>`;

    function showPhoto(index) {
      photoIndex=(index+galleries.length)%galleries.length;
      const [id,name,place]=galleries[photoIndex];
      const html=`<figure class="rp-lightbox-figure"><img src="assets/realms/${id}.png" alt="${place}场景：${name}"><figcaption><span>${place} · ${name}</span><span>${String(photoIndex+1).padStart(2,'0')} / ${galleries.length}</span></figcaption></figure><div class="rp-lightbox-nav">${action('photo-prev','上一景')}${action('photo-next','下一景')}</div>`;
      if(activeDialog?.classList.contains('rp-lightbox')) activeDialog.querySelector('.rp-lightbox-inner').innerHTML=html;
      else openDialog(`<div class="rp-lightbox-inner">${html}</div>`,'rp-lightbox');
    }
    function openReader(index) {
      activeChapter=Math.max(0,Math.min(data.chapters.length-1,Number.isFinite(index)?Math.trunc(index):0));
      save('reading.chapter',activeChapter);
      if(activeDialog?.classList.contains('rp-reader-dialog')) { activeDialog.querySelector('.rp-reader-inner').innerHTML=readerHtml(); activeDialog.scrollTop=0; }
      else openDialog(`<div class="rp-reader-inner">${readerHtml()}</div>`,'rp-reader-dialog');
    }
    function setPressed(parent, button) { parent.querySelectorAll('[aria-pressed]').forEach(el=>el.setAttribute('aria-pressed',String(el===button))); }
    container.addEventListener('click', event => {
      const button=event.target.closest('[data-act]');
      if(!button||!container.contains(button))return;
      const act=button.dataset.act;
      if(act==='dialog-close')activeDialog?.close();
      else if(act==='article-filter') {activeArticleCategory=button.dataset.value;setPressed(button.parentElement,button);container.querySelector('.rp-article-list').innerHTML=articleCards();}
      else if(act==='article') {const article=data.articles.find(a=>a.id===button.dataset.id);openDialog(`<article class="rp-article-reading">${tag(article.category)}<h2>${esc(article.title)}</h2><p class="rp-meta">${article.date} · ${article.time}</p>${article.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<div class="rp-reading-end">写于暗影宗 · 山海手记</div></article>`);}
      else if(act==='like') {likes[button.dataset.id]=!likes[button.dataset.id];save('likes',likes);const item=data.moments.find(m=>m.id===button.dataset.id);button.classList.toggle('is-liked',Boolean(likes[item.id]));button.setAttribute('aria-pressed',String(Boolean(likes[item.id])));button.querySelector('span').textContent=item.likes+(likes[item.id]?1:0);}
      else if(act==='reply')openDialog(`<form class="rp-reply-form" data-form="reply" data-id="${esc(button.dataset.id)}"><p class="rp-eyebrow">化意门 · 回帖</p><h2>接着聊两句</h2><label for="rp-reply-name">称呼</label><input id="rp-reply-name" name="name" maxlength="20" value="云游道友" required><label for="rp-reply-text">回复</label><textarea id="rp-reply-text" name="text" rows="4" maxlength="1200" required></textarea><button type="submit" class="rp-button rp-button-solid">发布回复</button></form>`);
      else if(act==='read')openReader(Number(button.dataset.index));
      else if(act==='continue-reading')openReader(Number(read('reading.chapter',0))||0);
      else if(act==='chapter-prev')openReader(activeChapter-1);
      else if(act==='chapter-next')openReader(activeChapter+1);
      else if(act==='font-down'||act==='font-up'){readerSize=Math.max(16,Math.min(26,readerSize+(act==='font-up'?1:-1)));activeDialog.querySelector('.rp-reading').style.fontSize=`${readerSize}px`;}
      else if(act==='bookmark-filter'){activeBookmarkCategory=button.dataset.value;setPressed(button.parentElement,button);container.querySelector('.rp-relic-grid').innerHTML=bookmarkCards();}
      else if(act==='add-bookmark')openDialog(`<form class="rp-reply-form" data-form="bookmark"><p class="rp-eyebrow">鬼灵门 · 收入灵匣</p><h2>留下一处好去处</h2><label for="rp-bookmark-name">名称</label><input id="rp-bookmark-name" name="name" required maxlength="60"><label for="rp-bookmark-url">访问地址</label><input id="rp-bookmark-url" name="url" type="url" placeholder="https://" required><label for="rp-bookmark-description">一句说明</label><input id="rp-bookmark-description" name="description" maxlength="180"><label for="rp-bookmark-category">分类</label><select id="rp-bookmark-category" name="category"><option>灵感</option><option>工具</option><option>设计</option><option>阅读</option></select><button class="rp-button rp-button-solid" type="submit">保存收藏</button></form>`);
      else if(act==='bookmark'){const item=[...bookmarks,...seedBookmarks].find(x=>x.id===button.dataset.id);if(!item)return;const url=webAddress(item.url||bookmarkAddresses[item.id]);if(url)window.open(url,'_blank','noopener,noreferrer');else openDialog(`<form class="rp-reply-form" data-form="bookmark-address" data-id="${esc(item.id)}"><p class="rp-eyebrow">灵匣札记 · ${esc(item.category)}</p><h2>${esc(item.name)}</h2><p>${esc(item.description)}</p><label for="rp-link-address">为这件珍藏设置访问地址</label><input id="rp-link-address" name="url" type="url" placeholder="https://" required><button class="rp-button rp-button-solid" type="submit">保存访问地址</button></form>`);}
      else if(act==='project-filter'){activeProjectCategory=button.dataset.value;setPressed(button.parentElement,button);container.querySelector('.rp-project-list').innerHTML=projectCards();}
      else if(act==='project'){const item=data.projects.find(x=>x.id===button.dataset.id);openDialog(`<div class="rp-project-detail">${tag(item.type)}<h2>${item.title}</h2><p>${item.description}</p><h3>计划节点</h3><ol>${item.steps.map((step,index)=>`<li><span>${String(index+1).padStart(2,'0')}</span>${esc(step)}</li>`).join('')}</ol><p class="rp-footnote">内容是当前新示例的创作计划。</p></div>`);}
      else if(act==='friend'){const friend=data.friends[Number(button.dataset.index)];openDialog(`<article class="rp-friend-card" style="--friend-color:${friend.color}"><span class="rp-friend-initial">${friend.initial}</span><p class="rp-eyebrow">魔焰门 · 同行名片</p><h2>${friend.name}</h2>${tag(friend.tag)}<blockquote>${friend.motto}</blockquote><p>这是一张原创示例友人名片，尚未填写真实站点地址。</p></article>`);}
      else if(act==='photo')showPhoto(Number(button.dataset.index));
      else if(act==='photo-prev')showPhoto(photoIndex-1);
      else if(act==='photo-next')showPhoto(photoIndex+1);
      else if(act==='stage'){activeStage=Number(button.dataset.index);setPressed(button.parentElement,button);container.querySelector('.rp-timeline-body').innerHTML=timelineBody();}
      else if(act==='play'){const audio=container.querySelector('audio');if(audio.paused)audio.play().catch(()=>toast('歌曲暂时未能播放，请稍后再试。'));else audio.pause();}
      else if(act==='loop'){const audio=container.querySelector('audio');audio.loop=!audio.loop;button.setAttribute('aria-pressed',String(audio.loop));button.setAttribute('aria-label',audio.loop?'关闭单曲循环':'开启单曲循环');toast(audio.loop?'已开启单曲循环':'已关闭单曲循环');}
    },{signal});
    container.addEventListener('input',event=>{if(event.target.name==='url')event.target.setCustomValidity('');if(event.target.name==='bookmark-search'){bookmarkSearch=event.target.value.trim();container.querySelector('.rp-relic-grid').innerHTML=bookmarkCards();}if(event.target.matches('.rp-track-progress')){const audio=container.querySelector('audio');if(Number.isFinite(audio.duration))audio.currentTime=Number(event.target.value)/1000*audio.duration;}if(event.target.matches('.rp-volume input'))container.querySelector('audio').volume=Number(event.target.value)/100;},{signal});
    container.addEventListener('submit',event=>{
      const form=event.target.closest('[data-form]');if(!form)return;event.preventDefault();
      const fields=new FormData(form);const get=name=>String(fields.get(name)||'').trim();
      if(form.dataset.form==='topic'){if(!get('name')||!get('title')||!get('text'))return;forum.unshift({id:`local-${Date.now()}`,name:get('name'),title:get('title'),text:get('text'),date:'刚刚',replies:[]});const saved=save('forum',forum);container.querySelector('.rp-topics').innerHTML=topics();form.querySelector('[name=title]').value='';form.querySelector('[name=text]').value='';toast(saved?'帖子已留在水亭，保存在此浏览器。':'帖子已显示；此浏览器暂时无法保存，刷新后会丢失。');}
      if(form.dataset.form==='reply'){if(!get('name')||!get('text'))return;let item=forum.find(x=>x.id===form.dataset.id);if(!item){const original=data.topics.find(x=>x.id===form.dataset.id);item=JSON.parse(JSON.stringify(original));forum.push(item);}item.replies.push({name:get('name'),text:get('text')});const saved=save('forum',forum);container.querySelector('.rp-topics').innerHTML=topics();activeDialog?.close();toast(saved?'回复已保存到此浏览器。':'回复已显示；此浏览器暂时无法保存。');}
      if(['bookmark','bookmark-address'].includes(form.dataset.form)){let url;try{url=new URL(get('url'));if(!['http:','https:'].includes(url.protocol))throw new Error();}catch{form.querySelector('[name=url]').setCustomValidity('请输入 http 或 https 地址');form.querySelector('[name=url]').reportValidity();return;}let saved;if(form.dataset.form==='bookmark'){bookmarks.unshift({id:localId(),name:get('name'),url:url.href,category:get('category'),description:get('description')||'一处值得再访的地方。',rune:'藏'});saved=save('bookmarks',bookmarks);}else{const item=[...bookmarks,...seedBookmarks].find(x=>x.id===form.dataset.id);if(!item)return;bookmarkAddresses[item.id]=url.href;saved=save('bookmark-addresses',bookmarkAddresses);}container.querySelector('.rp-relic-grid').innerHTML=bookmarkCards();activeDialog?.close();toast(saved?'已收入灵匣，保存在此浏览器。':'已显示；此浏览器暂时无法保存。');}
    },{signal});
    document.addEventListener('keydown',event=>{if(activeDialog?.classList.contains('rp-lightbox')){if(event.key==='ArrowLeft'){event.preventDefault();showPhoto(photoIndex-1);}if(event.key==='ArrowRight'){event.preventDefault();showPhoto(photoIndex+1);}}},{signal});
    if(realm.id==='baiqiao'){
      const audio=container.querySelector('audio');audio.volume=.65;
      const update=()=>{container.querySelector('[data-time=current]').textContent=time(audio.currentTime);container.querySelector('[data-time=duration]').textContent=time(audio.duration);container.querySelector('.rp-track-progress').value=Number.isFinite(audio.duration)&&audio.duration?Math.round(audio.currentTime/audio.duration*1000):0;};
      const playback=()=>{const playing=!audio.paused;const button=container.querySelector('[data-act=play]');button.innerHTML=icon(playing?'pause':'play');button.setAttribute('aria-label',playing?'暂停不凡':'播放不凡');container.querySelector('.rp-instrument').classList.toggle('is-playing',playing);};
      for(const event of ['timeupdate','loadedmetadata','durationchange'])audio.addEventListener(event,update,{signal});
      for(const event of ['play','pause','ended'])audio.addEventListener(event,playback,{signal});
      audio.addEventListener('error',()=>toast('本地音频尚未就绪，请稍后重试。'),{signal});
      cleanups.push(()=>{audio.pause();audio.removeAttribute('src');audio.load();});
    }
    return ()=>{activeDialog?.close();controller.abort();cleanups.forEach(cleanup=>cleanup());};
  }
  window.RealmPages={render};
})();
