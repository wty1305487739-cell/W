window.REALMS = [
  {id:'anying',name:'暗影宗',label:'文章',x:39.78,y:75.59,accent:'#a4c9be',mood:'幽林藏卷 · 笔下有声'},
  {id:'tiantian',name:'阗天城',label:'动态',x:49.33,y:75.69,accent:'#edc083',mood:'万家灯火 · 此刻有记'},
  {id:'huayi',name:'化意门',label:'论坛',x:47.61,y:68.97,accent:'#9cd5c8',mood:'临水听风 · 坐而论道'},
  {id:'linglong',name:'玲珑山',label:'小说',x:30.72,y:71.34,accent:'#dcc3e7',mood:'山中一卷 · 人间千年'},
  {id:'guiling',name:'鬼灵门',label:'收藏夹',x:71.67,y:47.73,accent:'#9ad6ad',mood:'万物归匣 · 奇珍有藏'},
  {id:'yuling',name:'御灵宗',label:'项目',x:76.44,y:52.37,accent:'#bed89a',mood:'造物有灵 · 行而有成'},
  {id:'moyan',name:'魔焰门',label:'好友',x:73.78,y:39.23,accent:'#f2a485',mood:'山海同游 · 灯火相逢'},
  {id:'luoyun',name:'落云宗',label:'照片墙',x:44.06,y:21.05,accent:'#b8e1e2',mood:'浮云入镜 · 山河成诗'},
  {id:'gujian',name:'古剑门',label:'成长',x:39.33,y:19.27,accent:'#c9d5dd',mood:'一剑一程 · 步履成章'},
  {id:'baiqiao',name:'百巧院',label:'音乐',x:40.28,y:28.95,accent:'#e0c590',mood:'机巧藏音 · 弦外有山河'},
  {id:'haoran',name:'浩然阁',label:'关于',x:34.28,y:43.68,accent:'#d4dac2',mood:'书页之间 · 遇见自己'}
].map((r,i)=>({...r,index:i+1,art:r.id==='baiqiao'?'assets/instrument/baiqiao-book-cover.png':`assets/immersive/${r.id}${["anying","linglong","tiantian","huayi","yuling"].includes(r.id)?"-clean":""}.png`,approachArt:`assets/realms/${r.id}.png`}));
