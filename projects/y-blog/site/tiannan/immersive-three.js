(() => {
  'use strict';
  window.ENV_MODULES ||= {};
  const W=1672,H=941;
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const time=seconds=>Number.isFinite(seconds)?`${Math.floor(seconds/60).toString().padStart(2,'0')}:${Math.floor(seconds%60).toString().padStart(2,'0')}`:'00:00';
  function localPoint(stage,event){const box=stage.getBoundingClientRect();return{x:(event.clientX-box.left)/box.width*W,y:(event.clientY-box.top)/box.height*H};}
  const gallery=[['luoyun','云海初开'],['gujian','剑峰暮色'],['huayi','水亭听风'],['linglong','玲珑晚照'],['haoran','山间书院'],['tiantian','城中灯火'],['anying','月隐深林'],['guiling','幽谷青灯'],['yuling','林深有灵'],['moyan','赤焰照山'],['baiqiao','机关山居']];

  window.ENV_MODULES.luoyun=ctx=>{
    const frames=[
      {quad:[[132,40],[602,165],[606,684],[114,705]],hit:[[132,40],[602,165],[604,629],[126,650]],focus:[94,20,543,708],index:0},
      {quad:[[736,302],[970,311],[977,662],[728,675]],hit:[[736,302],[970,311],[975,610],[730,625]],focus:[705,280,300,390],index:3,round:true},
      {quad:[[1095,249],[1323,315],[1321,625],[1093,632]],hit:[[1095,249],[1323,315],[1321,592],[1093,595]],focus:[1070,226,280,420],index:2}
    ];
    const images=[],surfaces=[];
    let activeFrame=null;
    const goRoom=()=>{activeFrame=null;surfaces.forEach(surface=>surface.classList.remove('e3-photo-open'));ctx.reset();};
    const show=frame=>{const alreadyReading=activeFrame===frame&&Boolean(frame.surface.closest('.reader-world'));activeFrame=frame;surfaces.forEach(surface=>surface.classList.toggle('e3-photo-open',surface===frame.surface));if(alreadyReading)return;if(typeof ctx.face==='function')ctx.face(frame.surface,{margin:24});else ctx.focus(frame.focus);};
    frames.forEach((frame,frameIndex)=>{
      const surface=ctx.surface({quad:frame.quad,width:720,height:900,className:`e3-painting${frame.round?' e3-painting-round':''}`,label:`${['左侧挂画','中央圆画','右侧挂画'][frameIndex]}与木框题签`});
      frame.surface=surface;surfaces.push(surface);
      surface.innerHTML='<button type="button" class="e3-photo-view" data-photo-action="view" aria-label="正视这幅挂画"><span class="e3-photo-window"><img class="e3-painting-image" draggable="false" alt=""></span></button><div class="e3-frame-caption"><div class="e3-frame-title"><span class="e3-frame-name"></span><span class="e3-frame-count" aria-live="polite"></span></div><nav class="e3-frame-nav" aria-label="挂画浏览"><button type="button" class="e3-frame-step" data-photo-action="prev">前一景</button><button type="button" class="e3-frame-step" data-photo-action="room">返回影廊</button><button type="button" class="e3-frame-step" data-photo-action="next">后一景</button></nav></div>';
      const image=surface.querySelector('img');images.push(image);
      const update=()=>{const[id,name]=gallery[frame.index];image.src=`assets/realms/${id}.png`;image.alt=name;surface.querySelector('.e3-frame-name').textContent=name;surface.querySelector('.e3-frame-count').textContent=`${String(frame.index+1).padStart(2,'0')} / ${gallery.length}`;surface.dataset.photoIndex=String(frame.index);};
      frame.update=update;
      ctx.listen(surface,'click',event=>{const button=event.target.closest('[data-photo-action]');if(!button)return;const action=button.dataset.photoAction;if(action==='room'){goRoom();return;}if(action==='prev'||action==='next'){frame.index=(frame.index+(action==='next'?1:-1)+gallery.length)%gallery.length;update();if(activeFrame!==frame)show(frame);return;}show(frame);});
      ctx.hotspot({polygon:frame.hit,label:`正视${['左侧挂画','中央圆画','右侧挂画'][frameIndex]}，前后浏览山海十一景`,className:'e3-painting-hotspot',onClick:()=>show(frame)});
      update();
    });
    ctx.listen(document,'keydown',event=>{if(!activeFrame||!['ArrowLeft','ArrowRight'].includes(event.key)||event.target.closest('input,textarea'))return;event.preventDefault();activeFrame.index=(activeFrame.index+(event.key==='ArrowRight'?1:-1)+gallery.length)%gallery.length;activeFrame.update();});
    ctx.onReset?.(()=>{activeFrame=null;surfaces.forEach(surface=>surface.classList.remove('e3-photo-open'));});
    const tea=ctx.hotspot({rect:[101,746,153,78],label:'茶盏，退回影廊全景',className:'e3-teacup-hotspot',onClick:goRoom});
    tea.title='退回影廊';
    return()=>{images.forEach(image=>image.removeAttribute('src'));};
  };

  window.ENV_MODULES.haoran=ctx=>{
    const data=ctx.data||{},esc=ctx.esc;
    const paper=ctx.surface({quad:[[501,526],[1242,516],[1427,728],[410,779]],width:900,height:500,className:'e3-about-paper env-ink',label:'宣纸上的个人介绍与页内导航'});
    const sections={
      intro:{label:'简介',pages:[{heading:'关于这方天地',paragraphs:data.paragraphs?.length?data.paragraphs:['这里记录生活、风景与造物。把喜欢的事认真留下，也让每一次相逢都有回响。'],ending:'把喜欢的事，慢慢做成生活。'},{heading:'我珍惜的三件事',paragraphs:(data.principles||[['记录','留下当时的感受，不必等到完美。'],['造物','从小想法开始，把细节慢慢做好。'],['相逢','珍惜交流，也尊重彼此的节奏。']]).map(([name,text])=>`${name}：${text}`),ending:'在自己的频率里，认真记录每一天。'}]},
      records:{label:'记录',pages:[{heading:'写在山海之间',paragraphs:['用文章留住想法，用照片收好风景，用一首歌陪伴路上的片刻。完成的作品与仍在生长的计划，都在这里慢慢汇集。','希望每一处场景，都有适合停留的光；每一页内容，都能让人轻松读下去。'],ending:'不急着抵达，先认真走过。'},{heading:'这方小天地里的记录',paragraphs:['手记：整理旅途与日常，留住那些细小却重要的感受。','影廊：把山间云海、城中灯火与喜欢的风景放进画里。','造物：记录界面与交互的想法，也记下每一次打磨。'],ending:'每一笔都有来处，每一步都有回响。'}]},
      contact:{label:'联系',pages:[{heading:'见字如晤',paragraphs:['愿这张书案成为一次交流的开端。关于文章、设计、风景，或只是生活里的小事，都值得好好聊一聊。','当前独立预览尚未填写公开邮箱或真实站点地址。这里只保留联系说明，待你决定后，再填写自己的联系方式。'],ending:'此刻无须远行，提笔便是相逢。'}]}
    };
    let section='intro',page=0,isFacing=false;
    const render=()=>{
      const record=sections[section],item=record.pages[page];
      paper.innerHTML=`<div class="e3-paper-writing"><nav class="e3-paper-nav" aria-label="书案内容">${Object.entries(sections).map(([key,value])=>`<button type="button" data-paper-section="${key}" aria-current="${section===key?'page':'false'}">${value.label}</button>`).join('')}<button type="button" data-paper-action="room">返回书案</button></nav><article class="e3-paper-page"><h2>${esc(item.heading)}</h2>${item.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<div class="e3-paper-ending">${esc(item.ending)}</div></article><nav class="e3-paper-pagination" aria-label="宣纸分页"><button type="button" data-paper-action="prev" ${page===0?'disabled':''}>上一页</button><span>${record.label} · ${page+1} / ${record.pages.length}</span><button type="button" data-paper-action="next" ${page===record.pages.length-1?'disabled':''}>下一页</button></nav></div>`;
      paper.dataset.section=section;paper.dataset.page=String(page+1);
    };
    const facePaper=()=>{
      isFacing=true;
      if(typeof ctx.face==='function')ctx.face(paper,{margin:24});
      else ctx.focus([402,430,1040,386]);
    };
    const show=key=>{section=key;page=0;render();if(!isFacing)facePaper();paper.querySelector(`[data-paper-section="${key}"]`)?.focus({preventScroll:true});ctx.notify(`宣纸已展阅${sections[key].label}`);};
    ctx.hotspot({polygon:[[527,322],[585,346],[591,474],[509,475]],label:'朱印，展阅山海记录',className:'e3-about-seal',onClick:()=>show('records')});
    ctx.hotspot({polygon:[[262,440],[354,410],[488,435],[466,515],[278,540]],label:'书信，展阅寄语与联系说明',className:'e3-about-letters',onClick:()=>show('contact')});
    ctx.hotspot({polygon:[[117,521],[369,559],[369,746],[116,767]],label:'翻开书页，展阅个人简介',className:'e3-about-book',onClick:()=>show('intro')});
    ctx.listen(paper,'click',event=>{
      const sectionButton=event.target.closest('[data-paper-section]');if(sectionButton){show(sectionButton.dataset.paperSection);return;}
      const button=event.target.closest('[data-paper-action]');if(button){const action=button.dataset.paperAction;if(action==='room'){isFacing=false;ctx.reset();return;}if(action==='prev'||action==='next'){page=clamp(page+(action==='next'?1:-1),0,sections[section].pages.length-1);render();if(!isFacing)facePaper();const nextFocus=paper.querySelector(`[data-paper-action="${action}"]:not(:disabled)`)||paper.querySelector('.e3-paper-pagination button:not(:disabled)')||paper.querySelector(`[data-paper-section="${section}"]`);nextFocus?.focus({preventScroll:true});}return;}
      if(!isFacing)facePaper();
    });
    ctx.onReset?.(()=>{isFacing=false;});
    const ruler=ctx.hotspot({polygon:[[1096,743],[1355,708],[1386,757],[1119,802]],label:'玉镇纸，退回书案全景',className:'e3-about-jade',onClick:()=>ctx.reset()});
    ruler.title='退回书案';
    render();
    return()=>{};
  };
})();
