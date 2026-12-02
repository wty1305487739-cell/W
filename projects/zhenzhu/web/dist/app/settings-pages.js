(function () {
  'use strict';
  const routes = {
    settings:{title:'设置',description:'按需要找到设置，把小账本调成你的习惯。'},
    'settings/appearance':{title:'显示与隐私',description:'调整动画与金额显示，保留你喜欢的画风。',parent:'settings'},
    'settings/data':{title:'本地数据',description:'备份、聊天记录和临时缓存，分开管理。',parent:'settings'},
    'settings/data/backup':{title:'备份与换机',description:'把记录保存成文件，再带到另一台设备。',parent:'settings/data'},
    'settings/data/history':{title:'柜台聊天记录',description:'过去聊过的小账，都留在这里。',parent:'settings/data'},
    'settings/data/trash':{title:'回收站',description:'查看移出的账目，需要时可以恢复。',parent:'settings/data'},
    'settings/data/cache':{title:'缓存与离线资源',description:'整理临时文件，账本与聊天记录继续保留。',parent:'settings/data'},
    'settings/devices':{title:'设备同步',description:'管理已配对的设备，以及允许交换的账目。',parent:'settings'},
    'settings/ai':{title:'AI 管家',description:'配置模型，并决定它可以使用哪些账本能力。',parent:'settings'},
    'settings/ai/connection':{title:'模型连接',description:'在这台设备上配置、检查你的模型连接。',parent:'settings/ai'},
    'settings/about':{title:'关于珍猪理财',description:'给自己和家人的日常，留一本小账。',parent:'settings'}
  };
  function resolve(hash=location.hash){const key=hash.replace(/^#/,'');return Object.hasOwn(routes,key)?key:'settings';}
  function title(){return routes[resolve()].title;}
  function trail(key){const result=[];while(key){result.unshift(key);key=routes[key].parent;}return result;}
  function render({icon,masked,reduced,state,local,sync,trashContent}){
    const key=resolve(),page=routes[key];
    const row=(path,art,detail)=>'<a class="settings-module" href="#'+path+'"><span class="settings-module-icon">'+icon(art,42)+'</span><span class="settings-module-copy"><strong>'+routes[path].title+'</strong></span><span class="settings-module-arrow">'+icon('chevronRight',18)+'</span></a>';
    const group=(name,content)=>'<section class="settings-group" data-motion-reveal>'+(name?'<h2>'+name+'</h2>':'')+'<div class="settings-module-list">'+content+'</div></section>';
    const panel=content=>'<section class="settings-detail-panel" data-motion-reveal>'+content+'</section>';
    let content='';
    if(key==='settings')content=group('',
      row('settings/appearance','settings','动画效果、金额隐私')+
      row('settings/ai','help','模型连接、查账与记账权限')+
      row('settings/data','ledger','文件备份、历史记录、缓存')+
      row('settings/devices','family','设备配对、授权范围、同步状态')+
      row('settings/about','bank','软件说明与数据存放方式'));
    if(key==='settings/appearance')content=panel('<label class="settings-row"><span><strong>减少动态效果</strong></span><input id="reduce-motion" type="checkbox"'+(reduced?' checked':'')+'></label><label class="settings-row"><span><strong>藏起账目金额</strong><small>金额、图表和问账记录一同隐藏</small></span><input id="mask-amounts" type="checkbox"'+(masked?' checked':'')+'></label>');
    if(key==='settings/data')content='<div class="settings-data-overview" data-motion-reveal><span>'+state.entries.length+' 笔自记账目</span><span>'+state.messages.length+' 条聊天</span></div>'+group('',row('settings/data/backup','wallet','导出、导入或分享一份备份文件')+row('settings/data/history','help','查看过去的银行柜台对话')+row('settings/data/trash','refund','查看并恢复移出的账目')+row('settings/data/cache','leaf','清理临时资源、检查离线保存'));
    if(key==='settings/data/backup')content=panel(local.dataContent('backup',state));
    if(key==='settings/data/cache')content=panel(local.dataContent('cache',state));
    if(key==='settings/data/history')content=panel(local.historyContent());
    if(key==='settings/data/trash')content=panel(trashContent());
    if(key==='settings/devices')content=sync.card().replace('class="card settings-card','data-motion-reveal class="settings-card');
    if(key==='settings/ai')content=local.card().replace('class="card settings-card','data-motion-reveal class="settings-card');
    if(key==='settings/ai/connection')content=panel(local.modelContent());
    if(key==='settings/about')content=panel('<div class="settings-about-brand">'+icon('bank',56)+'<h2>珍猪理财</h2></div><dl class="about-facts"><div><dt>记录存放</dt><dd>当前设备</dd></div><div><dt>版本</dt><dd>网页版 1.0</dd></div><div><dt>离线记账</dt><dd>支持</dd></div><div><dt>设备同步</dt><dd>加密中转 · 需配置</dd></div></dl><p class="important-note">清除网站数据可能删除记录，请保留外部备份。</p><div class="storage-actions"><a class="button" href="#settings/data/backup">备份数据</a><button class="button" data-web-app="install">添加到主屏幕</button></div>');
    return '<div class="settings-page" data-settings-route="'+key+'"><header class="settings-page-header" data-motion-heading>'+(page.parent?'<a class="settings-back" href="#'+page.parent+'" aria-label="返回'+routes[page.parent].title+'">'+icon('chevronLeft',22)+'</a>':'')+'<h1>'+page.title+'</h1></header>'+content+'</div>';

  }
  window.SketchSettings={resolve,title,render};
}());
