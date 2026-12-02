// 首页行业分类及首次启用时的二级分类；启停、名称和排序继续由ERP维护。
export const categoryCatalog=[
 {key:'daily',name:'日用百货',colors:['#ffe99a','#ff5c6b'],path:'M8 4l4 2 4-2 5 5-3 3-2-2v10H8V10l-2 2-3-3z',children:['家居日用','清洁收纳']},
 {key:'dining',name:'餐饮住宿',colors:['#61e3c4','#45bbec'],path:'M7 14a4 4 0 01-2-7 4 4 0 017-3 4 4 0 017 3 4 4 0 01-2 7v6H7z M7 16h10',children:['餐饮美食','住宿用品']},
 {key:'leisure',name:'休闲娱乐',colors:['#ffe7a0','#ffa32a'],path:'M8 8h8a4 4 0 014 3l1 7-3 1-3-3H9l-3 3-3-1 1-7a4 4 0 014-3z M7 10v5 M4.5 12.5h5 M16 11h.01 M18 14h.01',legacy:[['运动户外','运动装备']],children:['休闲用品','娱乐设备']},
 {key:'fresh',name:'食品生鲜',colors:['#68e6c7','#4cc6ed'],path:'M12 8c-7-6-12 2-7 10 3 5 5 2 7 2s4 3 7-2c5-8 0-16-7-10z M12 8V3 M12 5c1-3 5-3 6-2-1 3-4 4-6 2',children:['粮油食品','生鲜农产']},
 {key:'building',name:'家装建材',colors:['#b5efd9','#32a9da'],path:'M5 10V6h14v4 M5 8H3v10h18V8h-2 M5 14h14 M7 18v3 M17 18v3',legacy:[['居家生活','家具好物']],children:['装修建材','家居装饰']},
 {key:'appliances',name:'家用电器',colors:['#ffe7a0','#ffad36'],path:'M12 3a8 8 0 100 16 8 8 0 000-16z M12 19v3 M8 22h8 M12 11c-3-5 4-7 3-3l-3 3c5-3 7 4 3 3l-3-3c3 5-4 7-3 3l3-3c-5 3-7-4-3-3z',legacy:[['数码家电','生活电器'],['数码家电','数码设备']],children:['生活家电','影音电器']},
 {key:'education',name:'教育培训',colors:['#ffe0ec','#f26c9e'],path:'M12 8v13 M3 6c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2z M9 3l3-2 3 2-3 2z',legacy:[['居家生活','图书文创']],children:['图书教具','学习资料']},
 {key:'automotive',name:'汽车服务',colors:['#ffd6d0','#ff5d71'],path:'M4 10l2-6h12l2 6 M3 10h18v8H3z M6 14h2 M16 14h2 M5 18v3 M19 18v3',children:['汽车用品','养护配件']},
 {key:'housing',name:'房屋租售',colors:['#c7f0ed','#408deb'],path:'M3 10l9-8 9 8 M5 8v13h14V8 M9 21v-8h6v8 M8 9h8',children:['房屋配套','租售相关']}
];
