// 首次初始化内容种子；运行时由content-sync从本机博客服务读取已发布内容。
(() => {
  const bg = name => `./assets/backgrounds/${name}`;
  const art = {
    snow: bg('day-snow-static.jpg'), moon: bg('night-poster.jpg'), hanli: bg('night-dragon-static.jpg'),
    mountain: bg('day-luoyun-static.jpg'), sisters: './assets/profile-nangong-sisters.jpg',
    bottle: './assets/zhangtian-bottle-jade-hd.png', sword: './assets/qingzhu-sword-cursor.svg'
  };
  const categories = [
    { id: 1, name: '建站手记', slug: 'building', description: '把心中的小站，一点点搭起来。', sort: 0 },
    { id: 2, name: '山海拾光', slug: 'journey', description: '收集路上经过的风景。', sort: 1 },
    { id: 3, name: '修行随笔', slug: 'notes', description: '记下日常，也记下成长。', sort: 2 }
  ];
  const seeds = [
    ['把一程山海，写进自己的博客', 'a-journey-in-words', '从第一张壁纸到第一篇文章，让记录也有自己的气息。', 1, ['博客', '设计'], art.hanli, '2026-11-04', true],
    ['雪落天南，愿脚步始终向前', 'snow-in-tiannan', '山色很远，眼前的一步很近。慢慢走，也是一种抵达。', 3, ['生活', '随笔'], art.snow, '2026-11-02', false],
    ['月色里的片刻安静', 'a-quiet-moon', '城市安静下来以后，终于能听见一首歌和自己的念头。', 2, ['音乐', '风景'], art.moon, '2026-10-28', false],
    ['从一枚小绿瓶开始的灵感', 'jade-bottle', '温润的绿色、克制的光，让熟悉的故事走进日常界面。', 1, ['设计', '凡人'], art.mountain, '2026-10-21', false],
    ['给未来的自己，留一封信', 'letter-to-tomorrow', '今天认真做下的事，或许会在未来某一刻给你回答。', 3, ['生活', '记录'], art.snow, '2026-09-14', false],
    ['青山之外，仍有青山', 'beyond-the-mountains', '路过一片山水，才发现不必急着为所有问题找到答案。', 2, ['旅行', '风景'], art.mountain, '2026-08-09', false],
    ['让阅读回到舒适的节奏', 'reading-at-your-own-pace', '一点合适的留白，一种安静的配色，一段属于自己的时间。', 1, ['阅读', '设计'], art.sisters, '2025-12-17', false],
    ['出发，是故事真正的开头', 'the-first-step', '把第一个念头写下来，再给它一个愿意开始的自己。', 3, ['随笔', '记录'], art.moon, '2025-11-01', false]
  ];
  const paragraphs = [
    '清晨推开窗，远处的山仍隐在薄雾里。桌上的茶已经有些凉了，笔记本停在昨晚没有写完的那一页。我忽然觉得，记录不一定要等到一件大事发生，愿意认真看待普通的一天，本身就值得落笔。',
    '喜欢的故事会在心里留下颜色。有时是雪山间的一点青，有时是月光下的一线金。把这些颜色放进自己的空间，并不需要堆满所有元素；让它们各在合适的位置，留下可以呼吸的空白，反而更接近最初的感受。',
    '一步走得慢一些，并不等于停在原地。今天读完的一段文字、解决的一个小问题、拍下的一片云，都会成为后来回望时的坐标。它们也许微小，却真实地组成了这段生活。',
    '愿下一次打开这里时，仍能记得此刻的心境。愿每一次出发都不辜负认真准备过的自己，也愿每一次归来，都有一处熟悉的地方，可以安静坐下，把新的故事写完。'
  ];
  const posts = seeds.map((s, i) => {
    const content = `## 从一个念头开始\n\n${paragraphs[i % 4]}\n\n## 留下自己的颜色\n\n${paragraphs[(i + 1) % 4]}\n\n> 人生如棋，落子无悔。\n\n## 把脚步交给时间\n\n${paragraphs[(i + 2) % 4]}\n\n### 写在最后\n\n${paragraphs[(i + 3) % 4]}`;
    return { id: i + 1, title: s[0], slug: s[1], description: s[2], content, cover: s[5], category: categories.find(c => c.id === s[3]).name, tags: s[4], status: 'published', is_pinned: s[7], views: 108 + i * 37, likes: 18 + i * 3, word_count: content.length, reading_time: 3, published_at: `${s[6]}T10:00:00`, created_at: `${s[6]}T10:00:00`, updated_at: `${s[6]}T10:00:00` };
  });
  categories.forEach(c => { c.created_at = '2026-11-01'; c.updated_at = null; c.post_count = posts.filter(p => p.category === c.name).length; });
  const tags = [...new Set(posts.flatMap(p => p.tags))].map((name, i) => ({ id: i + 1, name, slug: `tag-${i+1}`, post_count: posts.filter(p => p.tags.includes(name)).length }));
  const guest = { id: 9, login: '云游道友', avatar: art.bottle, bio: '愿每一程山海，都有故事。' };
  const other = { id: 10, login: '听雪', avatar: art.snow, bio: '路过，也停留。' };
  const comment = (id, content, user = other) => ({ id, parent_id: null, content, likes: 2, status: 'approved', created_at: '2026-11-04T11:20:00', github_user: user, replies: [] });
  const comments = [{ ...comment(1, '这份留白很舒服，期待下一篇山海手记。'), post_id: 1, replies: [{ ...comment(2, '谢谢道友，下一程见。', guest), post_id: 1, parent_id: 1 }] }];
  const messages = [
    { ...comment(11, '第一次来，月夜的配色很有氛围。愿你的小站越写越丰富。'), github_user_id: 10, ip: '', replies: [{ ...comment(12, '欢迎来坐，给你留一盏茶。', guest), github_user_id: 9, parent_id: 11, ip: '' }] },
    { ...comment(13, '人生如棋，落子无悔。把喜欢的事慢慢做好就很棒。', guest), github_user_id: 9, ip: '' },
    { ...comment(14, '风景很好，文章也值得慢慢看。留下一个小小的脚印。'), github_user_id: 10, ip: '' }
  ];
  const chatters = [
    { id: 1, content: '小站的白天和黑夜终于都有了自己的颜色。\n一面是青山云雾，一面是月照山河。', images: [art.mountain, art.moon], mood: '开心', likes: 26, comments_count: 2, status: 'published', created_at: '2026-11-04T09:30:00', updated_at: '2026-11-04T09:30:00' },
    { id: 2, content: '翻到一张很喜欢的雪景。\n不赶路的时候，风景才会慢慢出现。', images: [art.snow], mood: '平静', likes: 18, comments_count: 0, status: 'published', created_at: '2026-11-02T17:20:00', updated_at: '2026-11-02T17:20:00' },
    { id: 3, content: '今天把一个困扰了很久的小问题解决了。\n奖励自己：听一首《不凡》，再早点休息。', images: [], mood: '充实', likes: 12, comments_count: 0, status: 'published', created_at: '2026-10-30T21:10:00', updated_at: '2026-10-30T21:10:00' }
  ];
  chatters.splice(1,0,{id:4,content:'午后的光落在书页上，忽然就不急着赶路了。\n把今天的小小欢喜，也收进这卷山海里。',images:[],mood:'闲适',likes:8,comments_count:0,status:'published',created_at:'2026-11-04T08:20:00',updated_at:'2026-11-04T08:20:00'});
  const chatterComments = [{ ...comment(21, '白天温润，夜晚安静，都很好看。'), chatter_id: 1, replies: [{ ...comment(22, '慢慢完善中，感谢来访。', guest), chatter_id: 1, parent_id: 21 }] }];
  const bookmarks = [
    { id: 1, name: '开发与创作', icon: 'sword', description: '把灵感变成作品的工具。', sort: 0, created_at: '2026-11-01', sites: [
      { id: 1, category_id: 1, name: 'GitHub', url: 'https://github.com/', icon: '', description: '发现开源项目，也记录自己的创造。', platforms: ['Web'], sort: 0 },
      { id: 2, category_id: 1, name: 'MDN', url: 'https://developer.mozilla.org/zh-CN/', icon: '', description: '前端开发文档与学习参考。', platforms: ['Web'], sort: 1 },
      { id: 3, category_id: 1, name: 'Figma', url: 'https://www.figma.com/', icon: '', description: '界面构思、组件与视觉创作。', platforms: ['Web','Desktop'], sort: 2 }
    ] },
    { id: 2, name: '视听与灵感', icon: 'music', description: '留一段时间给喜欢的故事和音乐。', sort: 1, created_at: '2026-11-01', sites: [
      { id: 4, category_id: 2, name: '哔哩哔哩', url: 'https://www.bilibili.com/', icon: '', description: '动画、创作与有趣的分享。', platforms: ['Web','Mobile'], sort: 0 },
      { id: 5, category_id: 2, name: '网易云音乐', url: 'https://music.163.com/', icon: '', description: '把喜欢的旋律收进歌单。', platforms: ['Web','Mobile'], sort: 1 },
      { id: 6, category_id: 2, name: 'Steam 创意工坊', url: 'https://steamcommunity.com/app/431960/workshop/', icon: '', description: '寻找喜欢的壁纸与创作灵感。', platforms: ['Desktop'], sort: 2 }
    ] }
  ];
  const projects = [
    { id: 1, name: '凡人小站', slug: 'fanren-blog', description: '把文章、风景与音乐，放进属于自己的山海。', long_description: '一个持续生长的个人空间。记录日常的文字，收集喜欢的风景，也把慢慢完成的小作品放在这里。', cover_image: art.hanli, tech_stack: ['HTML','CSS','JavaScript'], link_github: 'https://github.com/Xinghongia/Kirameku', link_gitee: '', link_live: '', link_docs: '', status: 'developing', status_label: '持续完善', is_featured: true, sort: 0, created_at: '2026-11-04' },
    { id: 2, name: '一页山海', slug: 'mountain-gallery', description: '收集走过的路，看过的云，与不想忘记的瞬间。', long_description: '一份安静的影像手记。让每一张喜欢的画面，都能被好好收藏。', cover_image: art.snow, tech_stack: ['Photo','Design'], link_github: '', link_gitee: '', link_live: '', link_docs: '', status: 'completed', status_label: '已完成', is_featured: false, sort: 1, created_at: '2026-10-20' },
    { id: 3, name: '听风书签', slug: 'listening-bookmarks', description: '把常用的工具与值得重访的地方分门别类。', long_description: '少一点寻找，多一点专注。收藏夹也可以有清楚的秩序与自己的气质。', cover_image: art.mountain, tech_stack: ['JavaScript','UI'], link_github: '', link_gitee: '', link_live: '', link_docs: '', status: 'planning', status_label: '构思中', is_featured: false, sort: 2, created_at: '2026-10-10' }
  ];
  const friends = [
    { id: 1, name: '听雪小筑', url: '', avatar: art.snow, description: '在山海与文字之间，留一盏小灯。', sort: 0, is_approved: true, created_at: '2026-10-01', updated_at: null },
    { id: 2, name: '青山来信', url: '', avatar: art.mountain, description: '见山是山，落笔有声。', sort: 1, is_approved: true, created_at: '2026-10-02', updated_at: null },
    { id: 3, name: '月下行舟', url: '', avatar: art.moon, description: '写写日常，分享一路遇见的光。', sort: 2, is_approved: true, created_at: '2026-10-03', updated_at: null }
  ];
  const albums = [
    { id: 1, title: '山海之间', description: '青山、雪境与月夜，收进同一本画册。', cover: art.mountain, photo_count: 3, sort: 0, created_at: '2026-11-04', updated_at: '2026-11-04' },
    { id: 2, title: '凡人画境', description: '喜欢的人物，与属于他们的光。', cover: art.sisters, photo_count: 3, sort: 1, created_at: '2026-11-01', updated_at: '2026-11-01' }
  ];
  const photos = [art.mountain, art.snow, art.moon, art.hanli, art.sisters, './assets/profile-nangongque20.jpg'].map((url, i) => ({ id: i+1, album_id: i<3?1:2, url, caption: ['云起天南','雪落山河','月照人间','青竹剑意','月白与赤焰','血色魔化'][i], orientation: 'landscape', sort: i%3, created_at: '2026-11-04T10:00:00' }));
  const bookTitles = ['山海行记','青灯问道','一纸云书'];
  const chapterTitles = ['山门初见','雨后听风','渡口来信','月下问路','雪岭归人','再赴山海'];
  const books = bookTitles.map((name,i)=>({bookUrl:`demo-book-${i+1}`,name,author:'山海客',coverUrl:[art.mountain,art.moon,art.snow][i],intro:'少年带着一封旧信走出小镇，沿山海寻找一个迟到了许久的答案。',latestChapterTitle:'第六章 再赴山海',durChapterIndex:0,durChapterTitle:'第一章 山门初见',totalChapterNum:6,origin:'demo-source',wordCount:3600,type:0}));
  const chapters = {};
  books.forEach((b,bi)=>{chapters[b.bookUrl]=chapterTitles.map((title,index)=>({index,title:`第${['一','二','三','四','五','六'][index]}章 ${title}`,bookUrl:b.bookUrl,url:`${b.bookUrl}/${index}`,content:[
    '山间的雾还没有散。林舟沿着石阶向上走，衣角沾着昨夜的雨。他把那封折了许多次的信放回怀里，抬头看见一盏灯，正从山门深处透出微暖的光。',
    '门前的老人没有问他从哪里来，只把手边的茶往前推了推。茶盏很旧，边缘有一道浅浅的裂纹。林舟坐下来，忽然发现自己一路准备好的话，此刻竟一句也不急着说了。',
    '“路走到这里，便先歇一歇。”老人望着远山，声音像落在青石上的细雨。“想知道的事，不会因为你多等片刻就消失。倒是眼前这杯茶，凉了，就尝不出原来的味道。”',
    '风从廊下穿过，带动檐角一枚小小的铜铃。林舟记起离家那天，母亲也是这样站在门口，手里拿着没有来得及交给他的雨伞。他那时只顾着看远方，直到走了很久，才听懂那些没有说出口的叮嘱。',
    '他低头喝了一口茶。微苦之后，是一点极轻的回甘。山路仍在前方，信里的答案仍然模糊，但这一刻，他终于不再觉得自己必须立刻到达什么地方。',
    `等雾散时，${title}的故事才刚刚开始。林舟把茶盏放回桌上，向老人认真行了一礼。${bi===0?'远处云海翻涌，像一封尚未写完的长信。':'檐边的铜铃又响了一声，像替远方的人轻轻答应。'}`
  ].join('\n\n')}));});
  bookmarks.forEach(c => c.sites.forEach(s => { s.created_at = '2026-11-01'; }));
  window.DEMO_DATA = { art, posts, categories, tags, comments, messages, chatters, chatterComments, bookmarks, projects, friends, albums, photos, books, chapters, guest, about: '我是一个喜欢记录、音乐和山海故事的人。这个小站用来收藏认真生活的痕迹，也分享慢慢做成的作品。愿你来时有景可看，停留时有字可读，离开时带走一份安静。' };
})();
