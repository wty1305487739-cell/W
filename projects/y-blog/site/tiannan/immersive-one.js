/* Physical-paper interfaces: bounded pages, explicit destinations, and reversible room states. */
(() => {
  'use strict';
  const modules=window.ENV_MODULES ||= {};
  const array=value=>Array.isArray(value)?value:[];
  const short=(value,count=22)=>Array.from(String(value||'')).length>count?Array.from(String(value||'')).slice(0,count).join('')+'…':String(value||'');
  const action=(ctx,name,text,extra='')=>`<button type="button" class="e1-ink-action" data-e1-action="${name}" ${extra}>${ctx.esc(text)}</button>`;
  function surface(ctx,options){return ctx.surface({...options,className:`e1-surface env-ink ${options.className||''}`});}
  function project(el,config){
    const mapped=window.AtlasProjective.rectToQuad(config.width,config.height,config.quad);
    Object.assign(el.style,{width:`${config.width}px`,height:`${config.height}px`,transform:mapped.css});
    el.dataset.quad=JSON.stringify(config.quad);
  }
  function face(ctx,el,rect){
    if(ctx.face)return ctx.face(el,rect?{rect,margin:24}:{margin:24});
    const q=JSON.parse(el.dataset.quad||'[]');if(q.length===4){const x=q.map(p=>p[0]),y=q.map(p=>p[1]);return ctx.focus([Math.min(...x),Math.min(...y),Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)]);}
  }
  function paragraphs(ctx,text){return String(text||'').split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${ctx.esc(p)}</p>`).join('');}
  function paginate(values,limit=150){
    let chars=Array.from(array(values).map(String).join('\n\n').trim()),pages=[];
    while(chars.length){
      let end=Math.min(limit,chars.length);
      if(end<chars.length){for(let i=end-1;i>Math.floor(end*.62);i--){if(/[。！？；\n]/.test(chars[i])){end=i+1;break;}}}
      const text=chars.slice(0,end).join('').trim();if(text)pages.push(text);chars=chars.slice(end);while(chars.length&&/\s/.test(chars[0]))chars.shift();
    }
    return pages.length?pages:['此页待书。'];
  }
  function notice(ctx,saved,text){ctx.notify(saved===false?`${text}；此浏览器暂时无法保存，刷新后可能丢失。`:text);}
  function clicked(event){return event.target.closest('[data-e1-action]');}
  function pageNavigation(ctx,page,count,prefix='page'){
    return `<div class="e1-page-navigation">${action(ctx,`${prefix}-previous`,'前页',page===0?'disabled':'')}<span>${page+1} / ${count}</span>${action(ctx,`${prefix}-next`,'后页',page>=count-1?'disabled':'')}</div>`;
  }

  modules.anying=ctx=>{
    ctx.stage.classList.add('e1-anying');
    const articles=array(ctx.data.articles),slots=[];
    const configs=[
      {name:'山海手记',quad:[[337,426],[595,425],[595,553],[330,551]],width:300,height:160,readQuad:[[343,319],[589,317],[593,551],[333,551]]},
      {name:'修行随笔',quad:[[690,422],[1008,422],[1003,590],[680,590]],width:350,height:190,readQuad:[[695,286],[1008,287],[1003,589],[680,588]]},
      {name:'造物笔记',quad:[[1141,429],[1374,430],[1373,553],[1132,553]],width:280,height:160,readQuad:[[1144,320],[1373,319],[1373,552],[1133,552]]}
    ];
    let active=null;
    configs.forEach((config,index)=>{
      const paper=surface(ctx,{...config,label:`${config.name}的卷面`,className:'e1-article-paper'});
      const items=articles.filter(article=>article.category===config.name);
      const slot={config,paper,items,article:null,page:0,pages:[]};slots.push(slot);
      function room(){project(paper,config);paper.dataset.e1Mode='room';paper.innerHTML=`<div class="e1-room-index">${items.map(item=>`<button type="button" class="e1-room-title" data-e1-action="article-open" data-id="${ctx.esc(item.id)}" aria-label="阅读${ctx.esc(item.title)}">${ctx.esc(short(item.title,10))}</button>`).join('')}<p class="e1-room-note">${items.length} 篇札记 · 点题展卷</p></div>`;}
      slot.room=room;
      function prepare(){project(paper,{quad:config.readQuad,width:420,height:600});paper.dataset.e1Mode='facing';}
      function directory(){
        prepare();slot.article=null;paper.dataset.article='';
        paper.innerHTML=`<div class="e1-sheet-layout"><header class="e1-sheet-heading"><p>${ctx.esc(config.name)}</p><h2>卷中札记</h2></header><div class="e1-sheet-body e1-directory">${items.map(item=>`<button type="button" class="e1-directory-title" data-e1-action="article-open" data-id="${ctx.esc(item.id)}">${ctx.esc(item.title)}<small>${ctx.esc(item.date)}</small></button>`).join('')}</div><footer class="e1-sheet-footer">${action(ctx,'article-close','收卷 · 退回藏卷殿')}</footer></div>`;
      }
      function reading(){
        prepare();const item=slot.article;paper.dataset.article=item.id;paper.dataset.page=String(slot.page);paper.dataset.pageCount=String(slot.pages.length);
        paper.innerHTML=`<div class="e1-sheet-layout"><header class="e1-sheet-heading"><h2>${ctx.esc(item.title)}</h2><p>${ctx.esc(item.date)} · ${ctx.esc(item.time)}</p></header><div class="e1-sheet-body">${paragraphs(ctx,slot.pages[slot.page])}</div><footer class="e1-sheet-footer">${pageNavigation(ctx,slot.page,slot.pages.length,'article-page')}<div class="e1-sheet-actions">${action(ctx,'article-directory','卷目')}${action(ctx,'article-close','收卷')}</div></footer></div>`;
      }
      function open(id){
        const item=items.find(article=>article.id===id);if(!item)return;
        active=slot;slot.article=item;slot.pages=paginate(item.paragraphs,150);slot.page=0;reading();face(ctx,paper);ctx.notify(`已展阅《${item.title}》，共${slot.pages.length}页。`);
      }
      ctx.listen(paper,'click',event=>{
        const button=clicked(event);if(!button)return;const name=button.dataset.e1Action;
        if(name==='article-open')open(button.dataset.id);
        if(name==='article-directory'){directory();face(ctx,paper);}
        if(name==='article-close')ctx.reset();
        if(name==='article-page-previous'&&slot.page>0){slot.page--;reading();}
        if(name==='article-page-next'&&slot.page<slot.pages.length-1){slot.page++;reading();}
      });
      ctx.hotspot({polygon:index===0?[[329,202],[605,202],[601,559],[324,556]]:index===1?[[680,147],[1012,147],[1012,596],[675,598]]:[[1128,208],[1381,208],[1379,557],[1122,556]],label:`展阅${config.name}的卷目`,className:'e1-scroll-hotspot',onClick:()=>{active=slot;directory();face(ctx,paper);}});
      room();
    });
    ctx.onReset?.(()=>{active=null;slots.forEach(slot=>slot.room());});
    return()=>ctx.stage.classList.remove('e1-anying');
  };

  modules.tiantian=ctx=>{
    ctx.stage.classList.add('e1-tiantian');
    const moments=array(ctx.data.moments),raw=ctx.read('environment.moment-likes',{});
    const likes=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
    const config={quad:[[423,255],[839,266],[819,546],[421,527]],width:480,height:330};
    const paper=surface(ctx,{...config,label:'城报正文纸面',className:'e1-news-paper'});
    let index=0,page=0,pages=[],isOpen=false;
    const dateLabel=item=>String(item.date||'').split(' · ')[0];
    function room(){
      isOpen=false;project(paper,config);paper.dataset.e1Mode='room';const item=moments[index];if(!item)return;
      paper.innerHTML=`<div class="e1-room-news"><p>${ctx.esc(dateLabel(item))} · ${ctx.esc(item.weather)}</p><button type="button" class="e1-room-title" data-e1-action="news-open">${ctx.esc(short(item.text,23))}</button><p class="e1-room-note">展报见近况</p></div>`;
    }
    function reading(){
      const item=moments[index];if(!item)return;
      isOpen=true;project(paper,{quad:config.quad,width:650,height:460});paper.dataset.e1Mode='reading';paper.dataset.moment=item.id;paper.dataset.page=String(page);
      paper.innerHTML=`<div class="e1-sheet-layout"><header class="e1-sheet-heading"><h2>${ctx.esc(item.date)} · ${ctx.esc(item.weather)}</h2><div class="e1-news-date-tabs">${moments.map((moment,i)=>`<button type="button" class="e1-ink-action" data-e1-action="news-date" data-index="${i}" aria-pressed="${i===index}">${ctx.esc(dateLabel(moment))}</button>`).join('')}</div></header><div class="e1-sheet-body">${paragraphs(ctx,pages[page])}</div><footer class="e1-sheet-footer">${pageNavigation(ctx,page,pages.length,'news-page')}<div class="e1-sheet-actions"><button type="button" class="e1-ink-action" data-e1-action="news-like" aria-pressed="${Boolean(likes[item.id])}">${likes[item.id]?'已留赞':'留赞'} · ${Number(item.likes||0)+(likes[item.id]?1:0)}</button>${action(ctx,'news-close','合报 · 回城楼')}</div></footer></div>`;
    }
    function open(i){index=Math.max(0,Math.min(moments.length-1,i));page=0;pages=paginate([moments[index].text],150);reading();face(ctx,paper);ctx.notify(`展开${moments[index].date}的城报。`);}
    ctx.listen(paper,'click',event=>{
      const button=clicked(event);if(!button)return;const name=button.dataset.e1Action;
      if(name==='news-open')open(index);if(name==='news-date')open(Number(button.dataset.index));if(name==='news-close')ctx.reset();
      if(name==='news-page-previous'&&page>0){page--;reading();}if(name==='news-page-next'&&page<pages.length-1){page++;reading();}
      if(name==='news-like'){const item=moments[index];likes[item.id]=!likes[item.id];const saved=ctx.save('environment.moment-likes',likes);reading();notice(ctx,saved,likes[item.id]?'已为这则近况留赞':'已取消留赞');}
    });
    const objects=[{rect:[414,239,435,315]},{rect:[960,324,151,215]},{rect:[1190,380,310,175]}];
    objects.forEach((object,i)=>{if(moments[i])ctx.hotspot({...object,label:`选取${moments[i].date}的来信，在城报纸面展阅`,onClick:()=>open(i)});});
    const dates=[{quad:[[996,353],[1074,358],[1073,401],[990,395]],width:170,height:100,index:1},{quad:[[1326,405],[1423,424],[1460,511],[1352,493]],width:190,height:160,index:2}];
    dates.forEach(config=>{if(!moments[config.index])return;const label=surface(ctx,{...config,label:'信笺上的投递日期',className:'e1-date-label'});label.innerHTML=`<button type="button" class="e1-ink-action" data-e1-action="date">${ctx.esc(dateLabel(moments[config.index]))}</button>`;ctx.listen(label,'click',()=>open(config.index));});
    ctx.onReset?.(room);room();
    return()=>ctx.stage.classList.remove('e1-tiantian');
  };

  modules.huayi=ctx=>{
    ctx.stage.classList.add('e1-huayi');
    let local=array(ctx.read('environment.forum',[])).filter(item=>item&&typeof item.id==='string'&&typeof item.title==='string');
    const originals=array(ctx.data.topics),drafts=new Map();
    let roomPage=0,currentId=null,currentPage=0,replyTo=null,writing=false,closed=false;
    const configs=[
      {quad:[[193,199],[383,215],[374,383],[181,361]],width:290,height:250},
      {quad:[[512,274],[719,267],[720,385],[503,389]],width:320,height:190},
      {quad:[[1008,227],[1201,213],[1199,419],[1000,411]],width:280,height:290}
    ];
    const papers=configs.map((config,i)=>surface(ctx,{...config,label:`水亭第${i+1}张留言信笺`,className:'e1-forum-note'}));
    const deskConfig={quad:[[829,669],[1250,699],[1219,816],[661,752]],width:650,height:230};
    const desk=surface(ctx,{...deskConfig,label:'水亭笔墨留言纸',className:'e1-writing-desk'});
    function threads(){const ids=new Set(local.map(item=>item.id));return [...local,...originals.filter(item=>!ids.has(item.id))];}
    const find=id=>threads().find(item=>item.id===id);
    function threadPages(topic){
      const budget=Math.max(70,Math.floor(145-Math.max(0,String(topic.title).length-30)*1.4));
      const pages=paginate([topic.text],budget).map(text=>({text,by:'正文'}));
      array(topic.replies).forEach(reply=>paginate([reply.text],budget).forEach(text=>pages.push({text,by:`${reply.name}的回信`})));return pages;
    }
    function roomNotes(skipPaper=null){
      const all=threads();roomPage=Math.max(0,Math.min(Math.ceil(all.length/3)-1,roomPage));
      papers.forEach((paper,i)=>{
        if(paper===skipPaper)return;
        project(paper,configs[i]);paper.dataset.e1Mode='room';const topic=all[roomPage*3+i];paper.dataset.topic=topic?.id||'';
        paper.innerHTML=topic?`<div class="e1-room-index"><p class="e1-room-note">${ctx.esc(topic.name)}</p><button type="button" class="e1-room-title" data-e1-action="thread-open">${ctx.esc(short(topic.title,23))}</button><p class="e1-room-note">${array(topic.replies).length} 封回信</p>${i===0?`<div class="e1-room-turn">${action(ctx,'room-previous','前笺',roomPage===0?'disabled':'')}${action(ctx,'room-next','后笺',(roomPage+1)*3>=all.length?'disabled':'')}</div>`:''}</div>`:'<p class="e1-room-title">静候新笺</p>';
      });
    }
    function restDesk(){project(desk,deskConfig);desk.dataset.e1Mode='room';desk.innerHTML=`<div class="e1-desk-rest">${action(ctx,'write-new','提笔留一言')}</div>`;}
    function reading(){
      const all=threads(),index=all.findIndex(topic=>topic.id===currentId);if(index<0)return;
      roomPage=Math.floor(index/3);roomNotes();const topic=all[index],paper=papers[index%3],pages=threadPages(topic);
      currentPage=Math.max(0,Math.min(pages.length-1,currentPage));project(paper,{quad:configs[index%3].quad,width:420,height:600});paper.dataset.e1Mode='reading';paper.dataset.topic=topic.id;paper.dataset.page=String(currentPage);const page=pages[currentPage];
      paper.innerHTML=`<div class="e1-sheet-layout"><header class="e1-sheet-heading"><h2>${ctx.esc(topic.title)}</h2><p>${ctx.esc(topic.name)} · ${ctx.esc(topic.date||'刚刚')}</p><p>${ctx.esc(page.by)}</p></header><div class="e1-sheet-body">${paragraphs(ctx,page.text)}</div><footer class="e1-sheet-footer">${pageNavigation(ctx,currentPage,pages.length,'thread-page')}<div class="e1-sheet-actions">${action(ctx,'thread-previous','上帖',index===0?'disabled':'')}${action(ctx,'thread-next','下帖',index===all.length-1?'disabled':'')}${action(ctx,'thread-reply','回帖')}${action(ctx,'thread-close','收笺')}</div></footer></div>`;
      return paper;
    }
    function openThread(id,last=false){const topic=find(id);if(!topic)return;writing=false;replyTo=null;currentId=id;currentPage=last?threadPages(topic).length-1:0;restDesk();const paper=reading();if(paper)Promise.resolve(face(ctx,paper)).then(()=>{if(!closed&&!writing&&currentId===id){roomNotes(paper);restDesk();}});ctx.notify(`正在展阅${topic.name}的留言《${topic.title}》。`);}
    function draft(){
      const key=replyTo?`reply:${replyTo}`:'new';if(!drafts.has(key)){const value=ctx.read('environment.forum-name','云游道友');drafts.set(key,{name:typeof value==='string'?value:'云游道友',title:'',text:''});}return drafts.get(key);
    }
    function form(){
      const value=draft(),target=replyTo?find(replyTo):null;project(desk,{quad:deskConfig.quad,width:700,height:460});desk.dataset.e1Mode='writing';desk.dataset.replyTo=replyTo||'';
      desk.innerHTML=`<form class="e1-writing-form" data-e1-forum novalidate><header class="e1-sheet-heading"><h2>${target?`回信给${ctx.esc(target.name)}`:'水亭留笺'}</h2><p>${target?ctx.esc(short(target.title,35)):'写好后寄出，新笺会挂在水亭。'}</p></header><div class="e1-writing-fields"><label>署名<input name="name" maxlength="20" aria-label="署名" value="${ctx.esc(value.name)}"></label>${target?'':`<label>题记<input name="title" maxlength="80" aria-label="题记" value="${ctx.esc(value.title)}" placeholder="想聊些什么"></label>`}<label class="e1-writing-body"><span>正文</span><textarea name="text" maxlength="2000" aria-label="${target?'回信正文':'留言正文'}" placeholder="在纸上慢慢说……">${ctx.esc(value.text)}</textarea></label></div><footer class="e1-sheet-footer e1-sheet-actions"><button type="submit" class="e1-ink-action">落笔寄出</button>${action(ctx,'write-cancel','取消 · 不寄出')}</footer></form>`;
    }
    function write(id=null){
      if(id&&!find(id)){ctx.notify('这封信暂未找到，请重新选择。');return;}
      replyTo=id;writing=true;roomNotes();form();const target=replyTo;
      Promise.resolve(face(ctx,desk)).then(()=>{if(!closed&&writing&&replyTo===target){roomNotes();requestAnimationFrame(()=>{if(!closed&&writing&&replyTo===target&&desk.isConnected)desk.querySelector(target?'textarea':'[name=title]')?.focus({preventScroll:true});});}});
    }
    papers.forEach(paper=>ctx.listen(paper,'click',event=>{
      const button=clicked(event);if(!button)return;const name=button.dataset.e1Action;
      if(name==='thread-open')openThread(paper.dataset.topic);
      if(name==='room-previous'||name==='room-next'){roomPage+=name==='room-next'?1:-1;roomNotes();}
      if(name==='thread-page-previous'&&currentPage>0){currentPage--;reading();}
      if(name==='thread-page-next'){const topic=find(currentId);if(topic&&currentPage<threadPages(topic).length-1){currentPage++;reading();}}
      if(name==='thread-previous'||name==='thread-next'){const all=threads(),index=all.findIndex(topic=>topic.id===currentId)+(name==='thread-next'?1:-1);if(all[index])openThread(all[index].id);}
      if(name==='thread-reply')write(currentId);if(name==='thread-close')ctx.reset();
    }));
    configs.forEach((config,i)=>ctx.hotspot({polygon:config.quad,label:`展阅水亭第${i+1}张留言`,onClick:()=>{const topic=threads()[roomPage*3+i];if(topic)openThread(topic.id);else write();}}));
    ctx.hotspot({rect:[1396,628,225,114],label:'在笔墨台写一封新笺',onClick:()=>write()});
    ctx.listen(desk,'click',event=>{
      const name=clicked(event)?.dataset.e1Action;if(name==='write-new')write();
      if(name==='write-cancel'){
        const target=replyTo;drafts.delete(target?`reply:${target}`:'new');writing=false;replyTo=null;restDesk();
        if(target&&find(target))openThread(target);else ctx.reset();ctx.notify('已搁笔，内容没有寄出。');
      }
    });
    ctx.listen(desk,'input',event=>{if(!writing||!event.target.name)return;const value=draft();if(['name','title','text'].includes(event.target.name))value[event.target.name]=event.target.value;});
    ctx.listen(desk,'submit',event=>{
      const formEl=event.target.closest('[data-e1-forum]');if(!formEl)return;event.preventDefault();const fields=new FormData(formEl),get=key=>String(fields.get(key)||'').trim(),name=get('name'),text=get('text'),title=get('title');
      if(!name||!text||(!replyTo&&!title)){ctx.notify('请写好署名、题记与正文后再寄出。');return;}
      const target=replyTo;let id;
      if(target){let topic=local.find(item=>item.id===target);if(!topic){const original=find(target);if(!original){ctx.notify('回信目标已不存在，请取消后重新选择。');return;}topic=JSON.parse(JSON.stringify(original));local.unshift(topic);}topic.replies=array(topic.replies);topic.replies.push({name,text});id=target;}
      else{id=`letter-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;local.unshift({id,name,title,text,date:'刚刚',replies:[]});}
      const saved=ctx.save('environment.forum',local);ctx.save('environment.forum-name',name);drafts.delete(target?`reply:${target}`:'new');writing=false;replyTo=null;restDesk();openThread(id,Boolean(target));notice(ctx,saved,target?'回信已寄到所选留言，正在展阅你的回信':'新笺已挂好，正在展阅刚刚寄出的留言');
    });
    ctx.onReset?.(()=>{writing=false;replyTo=null;currentId=null;roomNotes();restDesk();});roomNotes();restDesk();
    return()=>{closed=true;ctx.stage.classList.remove('e1-huayi');};
  };

  modules.linglong=ctx=>{
    ctx.stage.classList.add('e1-linglong');
    const chapters=array(ctx.data.chapters);
    const config={quad:[[588,756],[1109,751],[1254,936],[433,936]],width:900,height:600};
    const paper=surface(ctx,{...config,label:'云山归途电子书',className:'e1-novel-paper'});
    const raw=Number(ctx.read('environment.reading.page',0)),storedAnchor=ctx.read('environment.reading.anchor',null);
    let pages=[],page=Number.isFinite(raw)?Math.max(0,Math.floor(raw)):0,size=22,mode='room',closed=false,pageCapacity=0;
    const mobile=()=>innerWidth<900;
    function capacity(){
      const host=paper.closest?.('.reader-world'),body=host?paper.querySelector('.e1-sheet-body'):null;
      const leafWidth=mobile()?Math.min(900,Math.max(220,innerWidth-64)):Math.min(900,Math.max(440,innerWidth-64))/2;
      const width=body?.clientWidth||Math.max(170,leafWidth-48);
      const height=body?.clientHeight||Math.max(140,Math.min(640,innerHeight-154)-182);
      return Math.max(50,Math.min(220,Math.floor(Math.floor(width/size)*Math.floor(height/(size*1.6))*.82)));
    }
    function rebuild(){
      const count=capacity();if(count===pageCapacity&&pages.length)return false;
      const anchor=pages[page]||storedAnchor;pageCapacity=count;const next=[];
      chapters.forEach((chapter,chapterIndex)=>{let offset=0;paginate(chapter.paragraphs,count).forEach((text,index)=>{next.push({text,chapter:chapterIndex,part:index,title:chapter.title,offset});offset+=text.length;});});
      pages=next;
      if(anchor&&Number.isFinite(Number(anchor.chapter))){const candidates=pages.map((item,index)=>({item,index})).filter(({item})=>item.chapter===Number(anchor.chapter)&&item.offset<=Number(anchor.offset||0));page=candidates.length?candidates[candidates.length-1].index:Math.max(0,pages.findIndex(item=>item.chapter===Number(anchor.chapter)));}
      page=Math.max(0,Math.min(pages.length-1,page));return true;
    }
    paper.tabIndex=0;
    function faceBook(){
      const requestedMode=mode;
      const moving=face(ctx,paper);
      Promise.resolve(moving).then(()=>{if(closed||mode!==requestedMode)return;if(mode==='reading'&&rebuild())reading();requestAnimationFrame(()=>{if(closed||mode!==requestedMode||!paper.isConnected)return;const active=document.activeElement;if(active?.closest?.('input,textarea,select,[contenteditable="true"]'))return;if(active&&active!==paper&&paper.contains(active))return;if(mode==='directory')paper.querySelector('[data-e1-action="book-chapter"]')?.focus({preventScroll:true});else if(mode==='reading')paper.focus({preventScroll:true});});});
      return moving;
    }
    function toolbar(){
      const end=Math.min(page+(mobile()?1:2),pages.length),range=end>page+1?`${page+1}–${end}`:`${page+1}`;
      return `<footer class="e1-sheet-footer e1-book-toolbar"><div class="e1-page-navigation">${action(ctx,'book-previous','上一页',page===0?'disabled':'')}<span>第${range}页 / 共${pages.length}页</span>${action(ctx,'book-next','下一页',end>=pages.length?'disabled':'')}</div><div class="e1-sheet-actions">${action(ctx,'book-directory','章目录')}${action(ctx,'book-smaller','字−',size<=20?'disabled':'')}<span>${size}号字</span>${action(ctx,'book-larger','字＋',size>=24?'disabled':'')}${action(ctx,'book-close','收卷')}</div></footer>`;
    }
    function announcePage(prefix=''){
      const end=Math.min(page+(mobile()?1:2),pages.length),range=end>page+1?`${page+1}至${end}`:`${page+1}`;
      ctx.notify(`${prefix}《${ctx.data.title}》当前第${range}页，共${pages.length}页。`);
    }
    function restoreReaderFocus(preferred){
      if(closed||mode!=='reading'||!paper.isConnected||!paper.closest?.('.reader-world'))return;
      const active=document.activeElement;
      if(active?.closest?.('input,textarea,select,[contenteditable="true"]'))return;
      if(active&&active!==document.body&&active!==document.documentElement&&active!==paper&&!paper.contains(active))return;
      const target=preferred?paper.querySelector(`[data-e1-action="${preferred}"]`):null;
      if(target&&!target.disabled)target.focus({preventScroll:true});else paper.focus({preventScroll:true});
    }
    function pageHtml(index){
      const item=pages[index];if(!item)return `<section class="e1-book-leaf e1-book-ending"><div class="e1-sheet-layout e1-book-page-layout"><header class="e1-sheet-heading"><h2>完</h2></header><div class="e1-sheet-body"><p>灯火尚在，故人可归。</p></div></div></section>`;
      return `<section class="e1-book-leaf"><div class="e1-sheet-layout e1-book-page-layout"><header class="e1-sheet-heading"><h2>${ctx.esc(item.title)}${item.part?' · 续':''}</h2><p>${ctx.esc(ctx.data.title)} · ${ctx.esc(ctx.data.author)}</p></header><div class="e1-sheet-body e1-novel-prose">${paragraphs(ctx,item.text)}</div></div></section>`;
    }
    function reading(){
      mode='reading';paper.dataset.e1Mode=mode;paper.dataset.page=String(page);paper.dataset.pageCount=String(pages.length);paper.dataset.pageCapacity=String(pageCapacity);paper.style.setProperty('--e1-reader-size',`${size}px`);paper.innerHTML=`<div class="e1-electronic-book"><div class="e1-book-spread">${pageHtml(page)}${pageHtml(page+1)}</div>${toolbar()}</div>`;ctx.save('environment.reading.page',page);ctx.save('environment.reading.chapter',pages[page]?.chapter||0);ctx.save('environment.reading.anchor',pages[page]?{chapter:pages[page].chapter,offset:pages[page].offset}:null);
    }
    function openChapter(index){rebuild();const first=pages.findIndex(item=>item.chapter===index);if(first<0)return;page=first;reading();faceBook();ctx.notify(`翻开${chapters[index].title}，正文${size}号字，使用书页底部翻页或收卷。`);}
    function directory(){
      mode='directory';paper.dataset.e1Mode=mode;
      paper.innerHTML=`<div class="e1-electronic-book"><div class="e1-book-spread"><section class="e1-book-leaf"><div class="e1-sheet-layout e1-book-page-layout"><header class="e1-sheet-heading"><h2>${ctx.esc(ctx.data.title)}</h2><p>章目录</p></header><div class="e1-sheet-body e1-directory">${chapters.map((chapter,i)=>`<button type="button" class="e1-directory-title" data-e1-action="book-chapter" data-index="${i}">${ctx.esc(chapter.title)}</button>`).join('')}</div></div></section><section class="e1-book-leaf"><div class="e1-sheet-layout e1-book-page-layout"><header class="e1-sheet-heading"><h2>山中藏卷</h2></header><div class="e1-sheet-body"><p>${ctx.esc(ctx.data.blurb)}</p><p>${ctx.esc(ctx.data.author)}</p></div></div></section></div><footer class="e1-sheet-footer e1-sheet-actions e1-book-toolbar">${action(ctx,'book-continue','继续阅读')}${action(ctx,'book-close','收卷')}</footer></div>`;
      ctx.notify(`《${ctx.data.title}》章目录，选择章节或继续阅读。`);
    }
    function room(){mode='room';paper.dataset.e1Mode=mode;paper.innerHTML=`<div class="e1-book-spread"><section class="e1-book-leaf e1-book-rest"><p>${ctx.esc(ctx.data.title)}</p>${action(ctx,'book-continue','翻卷阅读')}</section><section class="e1-book-leaf e1-book-rest"><p>山中一卷，人间千年。</p></section></div>`;}
    const covers=[[[491,363],[688,368],[656,596],[452,586]],[[784,364],[966,365],[976,595],[752,595]],[[1077,365],[1244,369],[1297,596],[1078,594]]];
    covers.forEach((polygon,i)=>ctx.hotspot({polygon,label:`打开《${ctx.data.title}》：${chapters[i]?.title||''}`,onClick:()=>openChapter(i)}));
    function turn(delta,preferred=null){const step=mobile()?1:2;let changed=false;if(delta<0&&page>0){page=Math.max(0,page-step);changed=true;}else if(delta>0&&page+step<pages.length){page+=step;changed=true;}if(changed){reading();restoreReaderFocus(preferred);announcePage();}}
    ctx.listen(paper,'click',event=>{
      const button=clicked(event);if(!button)return;const name=button.dataset.e1Action;
      if(name==='book-continue'){rebuild();reading();faceBook();}
      if(name==='book-chapter')openChapter(Number(button.dataset.index));
      if(name==='book-directory'){directory();faceBook();}if(name==='book-close')ctx.reset();
      if(name==='book-previous')turn(-1,name);if(name==='book-next')turn(1,name);
      if(name==='book-smaller'||name==='book-larger'){size=Math.max(20,Math.min(24,size+(name==='book-larger'?1:-1)));paper.style.setProperty('--e1-reader-size',`${size}px`);rebuild();reading();restoreReaderFocus(name);announcePage(`正文${size}号字，`);}
    });
    ctx.listen(document,'keydown',event=>{
      if(mode!=='reading'||!paper.closest?.('.reader-world')||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;
      if(event.target?.closest?.('input,textarea,select,[contenteditable="true"],a,[role="button"]'))return;
      const button=event.target?.closest?.('button');if(button&&!['book-previous','book-next','book-smaller','book-larger'].includes(button.dataset.e1Action))return;
      if(event.key==='ArrowLeft'){event.preventDefault();turn(-1);}if(event.key==='ArrowRight'){event.preventDefault();turn(1);}
    });
    ctx.listen(window,'resize',()=>{if(mode==='reading'){rebuild();reading();}});ctx.onReset?.(room);rebuild();room();
    return()=>{closed=true;ctx.stage.classList.remove('e1-linglong');};
  };
})();
