(() => {
  'use strict';
  const modules=window.ENV_MODULES ||= {};
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const array=x=>Array.isArray(x)?x:[];
  const address=x=>{if(typeof x!=='string')return '';try{const u=new URL(x);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
  const uid=()=>`local-${globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}`;
  const hash=x=>{let h=2166136261;for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(16)};
  const action=(ctx,name,text,extra='')=>`<button type="button" class="e2-ink-action" data-e2-act="${name}" ${extra}>${ctx.esc(text)}</button>`;
  const successful=(ctx,key,value)=>ctx.save(key,value)!==false;
  function material(ctx,options){
    const el=ctx.surface({...options,className:`e2-material ${options.className||''}`});
    function layout(){el.classList.toggle('e2-compact',innerWidth<700)}
    function face(){el.dataset.e2Open='true';layout();if(ctx.face)return ctx.face(el,{margin:24});return ctx.focus(options.fallback||[0,0,1672,941])}
    ctx.listen(window,'resize',layout);
    layout();return{el,face,shut(){el.dataset.e2Open='false'}};
  }
  function visibleMessage(surface,text,error=false){const el=surface.querySelector('.e2-material-message');if(el){el.textContent=text;el.classList.toggle('e2-error',error)}}
  function go(ctx,url,message){const target=address(url);if(!target){message('尚未配置去处，请先设置有效的 http 或 https 地址。',true);return}window.open(target,'_blank','noopener,noreferrer');message('已请求在新标签页打开这处去处。')}

  modules.guiling=ctx=>{
    const esc=ctx.esc,categories=['灵感','工具','设计','阅读'],seen=new Set();
    const previous=array(ctx.read('e2.bookmarks',[]));
    let saved=previous.filter(x=>object(x)&&typeof x.name==='string'&&x.name.trim()).map((x,i)=>{let id=typeof x.id==='string'&&x.id.startsWith('local-')?x.id:`local-legacy-${i}-${hash(x.name+x.url)}`;if(seen.has(id))id=uid();seen.add(id);return{id,name:x.name,category:categories.includes(x.category)?x.category:'灵感',description:typeof x.description==='string'?x.description:'',url:address(x.url)}});
    if(JSON.stringify(previous)!==JSON.stringify(saved))successful(ctx,'e2.bookmarks',saved);
    const seeds=array(ctx.data.links).map((x,i)=>({...x,id:`seed-${i}-${hash(x.name)}`}));
    const raw=ctx.read('e2.bookmark-addresses',{});
    let addresses=Object.fromEntries(Object.entries(object(raw)?raw:{}).map(([k,v])=>[k,address(v)]).filter(([,v])=>v));
    let selected='灵感',query='',mode='list',editing='',pendingDelete='',undo=null;
    const surface=material(ctx,{quad:[[472,621],[1197,624],[1280,754],[395,752]],width:1040,height:420,className:'e2-stone-register',label:'石案上的收藏铭录',fallback:[355,510,1000,345]});
    const sheet=surface.el;sheet.hidden=true;
    const all=()=>[...saved,...seeds],find=id=>all().find(x=>x.id===id),urlFor=item=>address(item?.url||addresses[item?.id]);
    const message=(text,error=false)=>{visibleMessage(sheet,text,error);ctx.notify(text)};
    function shell(body,footer){return `<div class="e2-material-column"><header class="e2-material-head"><div class="e2-headline"><h2>${mode==='form'?(editing?'修订藏录':'收入灵匣'):'灵匣藏录'}</h2>${action(ctx,'close','收回全景')}</div><nav class="e2-category-nav" aria-label="灵匣分类">${categories.map(x=>action(ctx,'category',x,`data-category="${x}" aria-pressed="${selected===x}"`)).join('')}</nav></header>${body}<p class="e2-material-message" role="status" aria-live="polite"></p><footer class="e2-material-foot">${footer}</footer></div>`}
    function listContent(){const matches=all().filter(x=>x.category===selected&&`${x.name} ${x.description}`.toLowerCase().includes(query.toLowerCase()));return matches.length?matches.map(x=>`<article class="e2-relic-entry"><div><h3>${esc(x.name)}</h3><p>${esc(x.description||'尚无说明。')}</p><small>${urlFor(x)?esc(urlFor(x)):'尚未留址'}</small></div><div class="e2-relic-actions">${action(ctx,'visit',urlFor(x)?'访问':'设置去处',`data-id="${esc(x.id)}"`)}${action(ctx,'edit',x.id.startsWith('local-')?'修改':'改址',`data-id="${esc(x.id)}"`)}${x.id.startsWith('local-')?action(ctx,'delete','删除',`data-id="${esc(x.id)}"`):''}</div></article>`).join(''):'<p class="e2-empty-writing">此匣暂无相符珍藏。可换一个词，或收入一件。</p>'}
    function renderList(){
      mode='list';pendingDelete='';
      sheet.innerHTML=shell(`<div class="e2-register-tools"><label>寻珍<input type="search" name="relic-search" value="${esc(query)}" placeholder="名称或说明" aria-label="搜索当前灵匣"></label>${action(ctx,'clear-search','清词')}</div><section class="e2-material-body e2-relic-list" aria-label="收藏名录">${listContent()}</section>`,`${action(ctx,'new','收入一件')}${undo?action(ctx,'undo','撤销上次删除'):''}<span>${esc(selected)}匣 · ${all().filter(x=>x.category===selected).length}件</span>`);
    }
    function renderForm(id=''){
      mode='form';editing=id;pendingDelete='';const item=find(id),seed=item&&!id.startsWith('local-');
      sheet.innerHTML=shell(`<form class="e2-material-body e2-relic-form" data-e2-form="relic" novalidate><div class="e2-field-pair"><label>名号<input name="name" maxlength="60" value="${esc(item?.name||'')}" ${seed?'readonly':''}></label><label>归匣<select name="category" ${seed?'disabled':''}>${categories.map(x=>`<option ${x===(item?.category||selected)?'selected':''}>${x}</option>`).join('')}</select></label></div><label>去处<input name="url" inputmode="url" placeholder="https://" value="${esc(urlFor(item))}"></label><label>一言<input name="description" maxlength="160" value="${esc(item?.description||'')}" ${seed?'readonly':''}></label><button type="submit" class="e2-native-submit" tabindex="-1" aria-hidden="true">保存</button></form>`,`${action(ctx,'save','保存藏录')}${action(ctx,'cancel','取消修订')}${seed&&urlFor(item)?action(ctx,'clear-address','清除所留地址',`data-id="${esc(id)}"`):''}`);
    }
    function close(reset=true){surface.shut();sheet.hidden=true;mode='list';editing='';pendingDelete='';if(reset)ctx.reset()}
    function open(category,add=false){selected=category;query='';sheet.hidden=false;add?renderForm():renderList();surface.face();message(add?'在石案上写下名称与去处，保存后可再访问。':`已打开${category}灵匣。`)}
    categories.forEach((name,i)=>ctx.hotspot({rect:[[76,165,334,450],[451,240,285,379],[973,231,293,393],[1300,150,343,483]][i],label:`打开${name}灵匣`,onClick:()=>open(name)}));
    ctx.hotspot({rect:[738,562,214,143],label:'中央灵匣，添加收藏',onClick:()=>open(selected,true)});
    ctx.listen(sheet,'click',event=>{
      const b=event.target.closest('[data-e2-act]');if(!b)return;const act=b.dataset.e2Act,id=b.dataset.id;
      if(act==='category'){selected=b.dataset.category;query='';renderList();message(`已换至${selected}匣。`)}
      if(act==='new')renderForm();
      if(act==='edit')renderForm(id);
      if(act==='visit'){const item=find(id);if(item){if(urlFor(item))go(ctx,urlFor(item),message);else{renderForm(id);message('此项尚未留址，请先写下有效地址。')}}}
      if(act==='cancel'){renderList();message('本次修订已取消，原记录未更改。')}
      if(act==='close')close();
      if(act==='clear-search'){query='';const input=sheet.querySelector('[name=relic-search]');if(input)input.value='';const list=sheet.querySelector('.e2-relic-list');if(list)list.innerHTML=listContent()}
      if(act==='save')sheet.querySelector('form')?.requestSubmit();
      if(act==='clear-address'){
        const next={...addresses};delete next[id];
        if(!successful(ctx,'e2.bookmark-addresses',next)){message('浏览器未能保存清除结果，原地址仍保留。请重试。',true);return}
        addresses=next;renderList();message('已清除这项示例珍藏的访问地址。');
      }
      if(act==='delete'){
        const item=saved.find(x=>x.id===id);if(!item)return;pendingDelete=id;
        const foot=sheet.querySelector('.e2-material-foot');foot.innerHTML=`<span>删除“${esc(item.name)}”？</span>${action(ctx,'confirm-delete','删除此项')}${action(ctx,'cancel-delete','保留')}`;
        message('仅删除你新增的这一项，删除后仍可撤销。');
      }
      if(act==='cancel-delete'){renderList();message('已保留原收藏。')}
      if(act==='confirm-delete'){
        const index=saved.findIndex(x=>x.id===pendingDelete);if(index<0)return;
        const next=saved.filter(x=>x.id!==pendingDelete);
        if(!successful(ctx,'e2.bookmarks',next)){message('浏览器未能保存删除结果，原收藏仍保留。',true);return}
        undo={item:saved[index],index};saved=next;renderList();message('已删除新增收藏，可在案底撤销。');
      }
      if(act==='undo'&&undo){
        const next=[...saved];next.splice(Math.min(undo.index,next.length),0,undo.item);
        if(!successful(ctx,'e2.bookmarks',next)){message('浏览器未能保存恢复结果，请重试。',true);return}
        selected=undo.item.category;saved=next;undo=null;query='';renderList();message('已恢复上次删除的收藏。');
      }
    });
    ctx.listen(sheet,'input',event=>{
      if(event.target.name==='relic-search'){query=event.target.value.trim();sheet.querySelector('.e2-relic-list').innerHTML=listContent();message(query?`正在寻“${query}”。`:'已显示此匣全部收藏。')}
      event.target.removeAttribute?.('aria-invalid');
    });
    ctx.listen(sheet,'submit',event=>{
      event.preventDefault();const form=event.target,fields=new FormData(form),name=String(fields.get('name')||'').trim(),url=address(fields.get('url'));
      if(!name||!url){const field=form.querySelector(!name?'[name=name]':'[name=url]');field?.setAttribute('aria-invalid','true');message(!name?'请先写下收藏名称。':'去处无效，请填写完整的 http 或 https 地址。',true);field?.focus({preventScroll:true});return}
      const item=find(editing),category=String(fields.get('category')||item?.category||selected),description=String(fields.get('description')||'').trim();
      if(item&&!editing.startsWith('local-')){
        const next={...addresses,[editing]:url};if(!successful(ctx,'e2.bookmark-addresses',next)){message('浏览器未能保存地址，请保留输入并重试。',true);return}addresses=next;selected=item.category;
      }else{
        const entry={id:item?.id||uid(),name,url,category:categories.includes(category)?category:'灵感',description};
        const next=item?saved.map(x=>x.id===entry.id?entry:x):[entry,...saved];
        if(!successful(ctx,'e2.bookmarks',next)){message('浏览器未能保存藏录，请保留输入并重试。',true);return}saved=next;selected=entry.category;
      }
      query='';renderList();message('已保存到此浏览器；可访问、修改或删除新增项。');
    });
    ctx.onReset?.(()=>close(false));return()=>sheet.remove();
  };

  modules.yuling=ctx=>{
    const projects=array(ctx.data.projects),raw=ctx.read('e2.project-steps',{}),states=object(raw)?raw:{};
    const quads=[[[166,532],[514,532],[535,680],[112,680]],[[650,532],[1046,531],[1105,684],[615,684]],[[1242,538],[1569,537],[1620,683],[1220,683]]];
    const surfaces=projects.map((p,i)=>material(ctx,{quad:quads[i],width:900,height:420,className:'e2-project-scroll',label:`${p.type}制作图卷：${p.title}`,fallback:[[65,422,535,330],[571,421,585,333],[1172,420,487,335]][i]}));
    let active=-1;
    function checks(p){const value=states[p.id];return Array.isArray(value)&&value.length===p.steps.length&&value.every(v=>typeof v==='boolean')?value:p.steps.map((_,i)=>i<Math.floor(p.progress/100*p.steps.length))}
    const percent=p=>p.steps.length?Math.round(checks(p).filter(Boolean).length/p.steps.length*100):0;
    function paint(i){const p=projects[i],sheet=surfaces[i].el,done=checks(p);
      if(active!==i){sheet.classList.remove('e2-project-open');sheet.innerHTML=`<button type="button" class="e2-scroll-label" data-e2-act="open" data-index="${i}"><span>${ctx.esc(p.title)}</span><small>已成 ${done.filter(Boolean).length}/${p.steps.length} · ${percent(p)}%</small></button>`;return}
      sheet.classList.add('e2-project-open');
      sheet.innerHTML=`<div class="e2-material-column"><header class="e2-material-head"><div class="e2-headline"><h2>${ctx.esc(p.title)}</h2><span role="progressbar" aria-label="已完成工序进度" aria-valuenow="${percent(p)}" aria-valuemin="0" aria-valuemax="100">${percent(p)}%</span></div><p>${ctx.esc(p.type)} · 已成 ${done.filter(Boolean).length}/${p.steps.length} 道工序</p></header><section class="e2-material-body"><p>${ctx.esc(p.description)}</p><ol class="e2-process-list">${p.steps.map((step,n)=>`<li><button type="button" data-e2-act="mark" data-index="${i}" data-step="${n}" aria-pressed="${done[n]}"><span>${done[n]?'已成':'待制'}</span>${ctx.esc(step)}</button></li>`).join('')}</ol><p class="e2-small-writing">点工序文字可勾记或撤回，进度按实际完成数计算。</p></section><p class="e2-material-message" role="status" aria-live="polite"></p><footer class="e2-material-foot">${action(ctx,'previous','前卷',`data-index="${i}" ${i===0?'disabled':''}`)}${action(ctx,'next','后卷',`data-index="${i}" ${i===projects.length-1?'disabled':''}`)}${action(ctx,'close','合卷远观')}</footer></div>`;
    }
    function open(i){if(!projects[i])return;surfaces.forEach(s=>s.shut());active=i;surfaces.forEach((_,n)=>paint(n));surfaces[i].face();ctx.notify(`已正面展阅${projects[i].title}，工序进度${percent(projects[i])}%。`)}
    function close(reset=true){active=-1;surfaces.forEach(s=>s.shut());surfaces.forEach((_,n)=>paint(n));if(reset)ctx.reset()}
    projects.forEach((p,i)=>{
      paint(i);
      ctx.hotspot({rect:[[88,210,458,308],[623,146,487,356],[1206,222,411,301]][i],label:`查看${p.title}制作卷`,onClick:()=>open(i)});
      ctx.hotspot({rect:[[228,698,275,76],[699,698,297,76],[1277,696,287,81]][i],label:`打开${p.type}卷宗`,onClick:()=>open(i)});
      ctx.listen(surfaces[i].el,'click',event=>{const b=event.target.closest('[data-e2-act]');if(!b)return;const act=b.dataset.e2Act;
        if(act==='open')open(Number(b.dataset.index));if(act==='previous')open(i-1);if(act==='next')open(i+1);if(act==='close')close();
        if(act==='mark'){
          const index=Number(b.dataset.step);if(!Number.isInteger(index)||index<0||index>=p.steps.length)return;
          const nextChecks=[...checks(p)];nextChecks[index]=!nextChecks[index];const next={...states,[p.id]:nextChecks};
          if(!successful(ctx,'e2.project-steps',next)){visibleMessage(surfaces[i].el,'本次工序未能保存，原进度保留，请重试。',true);return}
          states[p.id]=nextChecks;paint(i);visibleMessage(surfaces[i].el,`工序已记下：${nextChecks.filter(Boolean).length}/${p.steps.length}，${percent(p)}%。`);ctx.notify('工序进展已保存。');
        }
      });
    });
    ctx.onReset?.(()=>close(false));return()=>surfaces.forEach(s=>s.el.remove());
  };

  modules.moyan=ctx=>{
    const friends=array(ctx.data.friends),raw=ctx.read('e2.friend-addresses',{});
    let addresses=Object.fromEntries(Object.entries(object(raw)?raw:{}).map(([k,v])=>[k,address(v)]).filter(([,v])=>v));
    const quads=[[[93,669],[366,669],[349,789],[77,789]],[[474,672],[781,673],[753,800],[450,800]],[[912,666],[1210,667],[1189,797],[889,796]],[[1313,674],[1610,674],[1589,803],[1290,803]]];
    const surfaces=friends.map((p,i)=>material(ctx,{quad:quads[i],width:900,height:500,className:'e2-friend-cloth',label:`${p.name}的结缘铭笺`,fallback:[[24,285,432,537],[423,302,420,535],[839,277,440,554],[1240,271,420,561]][i]}));
    let active=-1,editing=false;
    const id=i=>`friend-${i}-${hash(friends[i].name)}`;
    function paint(i){const p=friends[i],sheet=surfaces[i].el,url=addresses[id(i)]||'';
      if(active!==i){sheet.innerHTML=`<button type="button" class="e2-friend-label" data-e2-act="open" data-index="${i}"><b>${ctx.esc(p.name)}</b><span>${ctx.esc(p.tag)}</span></button>`;return}
      sheet.innerHTML=`<div class="e2-material-column"><header class="e2-material-head"><h2>${ctx.esc(p.name)}</h2><p>${ctx.esc(p.tag)}</p></header><section class="e2-material-body"><p class="e2-friend-motto">${ctx.esc(p.motto)}</p>${editing?`<form data-e2-form="friend" novalidate><label>站点归址<input name="url" inputmode="url" placeholder="https://" value="${ctx.esc(url)}"></label><p class="e2-small-writing">这里只接受完整的 http 或 https 地址。</p><button type="submit" class="e2-native-submit" tabindex="-1" aria-hidden="true">保存</button></form>`:`<p class="e2-friend-address">${url?ctx.esc(url):'尚未配置站点。先设置归址，再去拜访。'}</p><p class="e2-small-writing">地址只保存在当前浏览器，可随时更改或清除。</p>`}</section><p class="e2-material-message" role="status" aria-live="polite"></p><footer class="e2-material-foot">${editing?`${action(ctx,'save','保存归址')}${action(ctx,'cancel','取消')}${url?action(ctx,'clear','清除归址'):''}`:`${action(ctx,'edit',url?'修改归址':'设置归址')}${action(ctx,'visit','拜访',url?'':'disabled aria-disabled="true"')}`}${action(ctx,'close','归灯远观')}</footer></div>`;
    }
    function open(i){if(!friends[i])return;surfaces.forEach(s=>s.shut());active=i;editing=false;surfaces.forEach((_,n)=>paint(n));surfaces[i].face();ctx.notify(`已正面展阅${friends[i].name}的结缘铭笺。`)}
    function close(reset=true){active=-1;editing=false;surfaces.forEach(s=>s.shut());surfaces.forEach((_,n)=>paint(n));if(reset)ctx.reset()}
    friends.forEach((p,i)=>{
      paint(i);ctx.hotspot({rect:[[79,278,290,367],[458,334,336,310],[919,272,287,359],[1324,284,285,345]][i],label:`展阅${p.name}的结缘灯与铭笺`,onClick:()=>open(i)});
      ctx.listen(surfaces[i].el,'click',event=>{const b=event.target.closest('[data-e2-act]');if(!b)return;const act=b.dataset.e2Act,sheet=surfaces[i].el,message=(text,error=false)=>{visibleMessage(sheet,text,error);ctx.notify(text)};
        if(act==='open')open(Number(b.dataset.index));if(act==='close')close();if(act==='edit'){editing=true;paint(i)}if(act==='cancel'){editing=false;paint(i);message('已取消，原归址未变。')}
        if(act==='save')sheet.querySelector('form')?.requestSubmit();if(act==='visit')go(ctx,addresses[id(i)],message);
        if(act==='clear'){const next={...addresses};delete next[id(i)];if(!successful(ctx,'e2.friend-addresses',next)){message('未能保存清除结果，原归址仍保留。',true);return}addresses=next;editing=false;paint(i);message('已清除归址，拜访暂停，重新设置后可再访问。')}
      });
      ctx.listen(surfaces[i].el,'input',event=>event.target.removeAttribute?.('aria-invalid'));
      ctx.listen(surfaces[i].el,'submit',event=>{
        event.preventDefault();const input=event.target.querySelector('[name=url]'),url=address(input.value),sheet=surfaces[i].el;
        if(!url){input.setAttribute('aria-invalid','true');visibleMessage(sheet,'归址无效，请写下完整的 http 或 https 地址。',true);input.focus({preventScroll:true});return}
        const next={...addresses,[id(i)]:url};if(!successful(ctx,'e2.friend-addresses',next)){visibleMessage(sheet,'浏览器未能保存归址，请保留输入并重试。',true);return}
        addresses=next;editing=false;paint(i);visibleMessage(sheet,'归址已保存，现在可以拜访。');ctx.notify(`已为${p.name}记下归址。`);
      });
    });
    ctx.onReset?.(()=>close(false));return()=>surfaces.forEach(s=>s.el.remove());
  };

  modules.gujian=ctx=>{
    const stages=array(ctx.data.stages);
    const surface=material(ctx,{quad:[[103,147],[371,167],[392,602],[66,612]],width:470,height:700,className:'e2-sword-stone',label:'剑痕石碑上的修行记录',fallback:[25,87,505,675]});
    const stone=surface.el;stone.hidden=true;let active=-1;
    function open(i){const stage=stages[i];if(!stage)return;active=i;stone.hidden=false;
      stone.innerHTML=`<div class="e2-material-column"><header class="e2-material-head"><nav class="e2-stage-nav" aria-label="修行阶段">${stages.map((s,n)=>action(ctx,'stage',s.name,`data-index="${n}" aria-pressed="${n===i}"`)).join('')}</nav><div class="e2-headline"><h2>${ctx.esc(stage.name)}</h2><span>${ctx.esc(stage.period)}</span></div></header><section class="e2-material-body e2-stone-prose"><p>${ctx.esc(stage.title)}</p><ol>${stage.entries.map(([date,title,text])=>`<li><time>${ctx.esc(date)}</time><h3>${ctx.esc(title)}</h3><p>${ctx.esc(text)}</p></li>`).join('')}</ol></section><p class="e2-material-message" role="status" aria-live="polite"></p><footer class="e2-material-foot">${action(ctx,'previous','前一程',i===0?'disabled':'')}${action(ctx,'next','后一程',i===stages.length-1?'disabled':'')}${action(ctx,'close','退步观剑')}</footer></div>`;
      surface.face();ctx.notify(`正面读碑：${stage.name}，${stage.period}。`);
    }
    function close(reset=true){active=-1;surface.shut();stone.hidden=true;if(reset)ctx.reset()}
    stages.forEach((stage,i)=>ctx.hotspot({rect:[[170,549,571,315],[692,291,463,274],[1199,183,318,203]][i],label:`阅${stage.name}剑碑，查看修行时间轴`,onClick:()=>open(i)}));
    ctx.listen(stone,'click',event=>{const b=event.target.closest('[data-e2-act]');if(!b)return;const act=b.dataset.e2Act;if(act==='stage')open(Number(b.dataset.index));if(act==='previous')open(active-1);if(act==='next')open(active+1);if(act==='close')close()});
    ctx.onReset?.(()=>close(false));return()=>stone.remove();
  };
})();
