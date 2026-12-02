(function () {
  'use strict';
  const MAX_IMAGE=40000, catalog=new Map(), fallback=window.SketchArt.icon;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function normalize(value) {
    if(!value||Object.prototype.hasOwnProperty.call(value,'imageRef')||!/^custom-[a-zA-Z0-9-]{1,80}$/.test(value.id)||!['expense','income'].includes(value.type)
      ||typeof value.name!=='string'||!value.name.trim()||value.name.trim().length>12
      ||(value.image!==undefined&&(typeof value.image!=='string'||value.image.length>MAX_IMAGE||value.image!==''&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value.image))))return null;
    return {id:value.id,name:value.name.trim(),type:value.type,image:value.image||''};
  }
  function remember(items){catalog.clear();items.forEach(item=>catalog.set(item.id,item));}
  window.SketchArt.icon=function(name,size=40){
    const custom=catalog.get(name);
    return custom&&!custom.image?fallback('ledger',size):custom?'<img class="custom-category-icon" src="'+esc(custom.image)+'" width="'+size+'" height="'+size+'" alt="" decoding="async">':fallback(name,size);
  };
  const icons={
    camera:'<path d="M8 9h5l2-4h10l2 4h5a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4Z" fill="#e5c4b9"/><circle cx="20" cy="21" r="8" fill="#fff8e9"/><circle cx="20" cy="21" r="4" fill="#bccfc9"/><path d="M29 13h3"/>',
    photo:'<rect x="5" y="5" width="30" height="30" rx="7" fill="#dce6d6"/><circle cx="27" cy="14" r="4" fill="#edc995"/><path d="m6 29 9-11 8 9 5-5 7 8v2q0 3-4 3H9q-4 0-4-4Z" fill="#b0c5b1"/><path d="m15 18 3 4-3-1-3 1Z" fill="#fff8ea"/>',
    add:'<rect x="5" y="5" width="30" height="30" rx="10" fill="#e7eddd"/><path d="M20 12v16m-8-8h16"/>',
    close:'<path d="m11 11 18 18m0-18L11 29"/>'
  };
  const icon=(name,size=40)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#8a7766" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  const mobile=()=>navigator.userAgentData?.mobile===true||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let dialog=null,photo='',type='expense',onSave=null,returnFocus=null,epoch=0,busy=false,reading=false,outside=false,closing=false;
  function message(text){dialog.querySelector('.custom-category-error').textContent=text;}
  function syncButton(){dialog.querySelector('[type=submit]').disabled=busy||reading;}
  function close(){
    if(!dialog?.open||closing||busy)return;
    closing=true;epoch++;window.PigMotion.dialogExit(dialog);
  }
  async function thumbnail(file){
    if(!file.type.startsWith('image/'))throw new Error('请选择一张照片。');
    if(file.size>12*1024*1024)throw new Error('照片请小于 12 MB，换一张试试。');
    const url=URL.createObjectURL(file),image=new Image();
    try{
      image.src=url;
      try{await image.decode();}catch(_){throw new Error('暂时无法读取这张照片，请选择 JPG、PNG 或 WebP 图片。');}
      if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>40000000)throw new Error('照片尺寸太大，请换一张较小的图片。');
      const canvas=document.createElement('canvas');canvas.width=canvas.height=160;
      const ctx=canvas.getContext('2d'),side=Math.min(image.naturalWidth,image.naturalHeight);
      ctx.fillStyle='#fff9ef';ctx.fillRect(0,0,160,160);
      ctx.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)/2,side,side,0,0,160,160);
      const result=canvas.toDataURL('image/jpeg',.82);
      if(result.length>MAX_IMAGE)throw new Error('图片细节较多，请换一张更简单的照片。');
      return result;
    }finally{URL.revokeObjectURL(url);}
  }
  async function selectPhoto(input){
    const file=input.files?.[0];input.value='';if(!file)return;
    const token=++epoch;reading=true;syncButton();message('正在准备图片…');
    try{
      const image=await thumbnail(file);if(token!==epoch||!dialog.open)return;
      photo=image;dialog.querySelector('.custom-image-preview').innerHTML='<img src="'+esc(photo)+'" alt="新分类的图片预览">';
      dialog.querySelector('.custom-image-caption').textContent='图片会居中显示为分类图标';message('');
    }catch(error){if(token===epoch&&dialog.open)message(error.message||'暂时无法读取这张照片，请选择 JPG、PNG 或 WebP 图片。');}
    finally{if(token===epoch){reading=false;syncButton();}}
  }
  async function save(event){
    event.preventDefault();if(busy||reading||closing)return;
    const input=dialog.querySelector('#custom-category-name'),name=input.value.trim();
    if(!name){message('先给新分类起个名字吧。');input.focus();return;}
    busy=true;syncButton();message('');
    const custom={id:'custom-'+crypto.randomUUID(),name,type,image:photo};
    try{
      await window.SketchStore.addCustomCategory(custom);
      const callback=onSave;busy=false;close();callback?.(custom);
    }catch(error){busy=false;syncButton();message(error.message||'暂时没有保存成功，请重试。');}
  }
  function ensure(){
    if(dialog)return;
    dialog=document.createElement('dialog');dialog.id='custom-category-dialog';dialog.className='custom-category-dialog';
    dialog.setAttribute('aria-labelledby','custom-category-title');document.body.append(dialog);
    dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
    dialog.addEventListener('close',()=>{epoch++;photo='';reading=false;closing=false;onSave=null;if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});
    dialog.addEventListener('pointerdown',event=>{const r=dialog.getBoundingClientRect();outside=event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom);});
    dialog.addEventListener('click',event=>{
      if(event.target===dialog&&outside){outside=false;close();return;}
      if(event.target.closest('[data-custom-close]')){close();return;}
      if(event.target.closest('[data-custom-no-photo]')&&!busy){epoch++;photo='';reading=false;syncButton();dialog.querySelector('.custom-image-preview').innerHTML=fallback('ledger',56);dialog.querySelector('.custom-image-caption').textContent='使用默认图标';message('');return;}
      const source=event.target.closest('[data-custom-source]');
      if(source&&!busy&&!closing)dialog.querySelector(source.dataset.customSource==='camera'?'#custom-camera-input':'#custom-photo-input').click();
    });
    dialog.addEventListener('change',event=>{if(event.target.type==='file')selectPhoto(event.target);});
    dialog.addEventListener('submit',save);
  }
  function open(options){
    ensure();if(dialog.open)return;
    type=options.type;if(!['expense','income'].includes(type))return;
    onSave=options.onSave;returnFocus=document.activeElement;photo='';busy=reading=closing=false;epoch++;
    const phone=mobile();
    dialog.innerHTML='<div class="custom-sheet-handle" aria-hidden="true"></div><header class="custom-category-header"><div><h2 id="custom-category-title">自定义分类</h2></div><button type="button" data-custom-close aria-label="关闭自定义分类">'+icon('close',22)+'</button></header><form novalidate><div class="custom-category-body"><div class="custom-image-preview">'+fallback('ledger',56)+'<span>默认图标</span></div><p class="custom-image-caption">照片选填，不选也能创建</p><label class="custom-name-label" for="custom-category-name">分类名称 <span>'+ (type==='income'?'收入':'支出')+'分类</span></label><input id="custom-category-name" maxlength="12" placeholder="例如：宠物、旅行" autocomplete="off"><div class="custom-photo-sources"><button type="button" data-custom-no-photo><span><strong>不用照片</strong></span></button>'+(phone?'<button type="button" data-custom-source="camera">'+icon('camera')+'<span><strong>拍照</strong><small>拍下喜欢的东西</small></span></button>':'')+'<button type="button" data-custom-source="photos">'+icon('photo')+'<span><strong>'+(phone?'从手机相册选择':'从本地照片选择')+'</strong><small>'+(phone?'选一张自己的图片':'选择电脑里保存的图片')+'</small></span></button></div><input id="custom-camera-input" type="file" accept="image/*" capture="environment" hidden><input id="custom-photo-input" type="file" accept="image/*" hidden><p class="custom-category-note">图片保存在本机，不会上传到云端。</p><p class="custom-category-error" role="alert"></p></div><footer class="custom-category-footer"><button type="button" data-custom-close>取消</button><button type="submit">添加并选用</button></footer></form>';
    dialog.showModal();window.PigMotion.dialogEnter(dialog);dialog.querySelector('[data-custom-close]').focus({preventScroll:true});
  }
  window.CustomCategories={normalize,remember,open,addIcon:()=>icon('add',30)};
}());
