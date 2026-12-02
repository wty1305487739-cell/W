export function formDrafts({portal,state,esc,toast}) {
  let baseline='',timer;
  const snapshot=form=>Object.fromEntries([...new FormData(form)].filter(([,v])=>typeof v==='string'));
  const storage={get:k=>{try{return JSON.parse(sessionStorage.getItem(k)||'null');}catch{return null;}},set:(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v));}catch{toast('浏览器无法保存草稿，请先完成发布或复制说明');}},remove:k=>{try{sessionStorage.removeItem(k);}catch{}}};
  const keyFor=(kind,id='new')=>`yiwu-draft-${portal}-${state.boot.user.id}-${kind}-${id||'new'}`;
  function read(kind,id='new'){return state.boot.user?storage.get(keyFor(kind,id)):null;}
  function seed(kind,id,values){const key=keyFor(kind,id);if(!storage.get(key))storage.set(key,values);}
  function attach(form){if(!form||!['offer','product','ship'].includes(form.dataset.form))return;
    const kind=form.dataset.form,key=keyFor(kind,form.elements.id?.value);form.dataset.draftKey=key;
    baseline=JSON.stringify(snapshot(form));const draft=storage.get(key);if(draft){fill(form,draft);form.insertAdjacentHTML('afterbegin','<p class="hint draft-restored">已恢复本次浏览器中的草稿。</p>');}
  }
  function fill(form,data){for(const[k,v]of Object.entries(data)){const e=form.elements[k];if(!e||e.type==='file')continue;if(e.type==='checkbox')e.checked=v==='on';else e.value=v;}}
  function save(form){if(form?.dataset.draftKey)storage.set(form.dataset.draftKey,snapshot(form));}
  function input(form){if(!form?.dataset.draftKey)return;clearTimeout(timer);timer=setTimeout(()=>save(form),250);}
  function clear(form){clearTimeout(timer);if(form?.dataset.draftKey){storage.remove(form.dataset.draftKey);delete form.dataset.draftKey;}}
  function close(dialog){const form=dialog.querySelector('form');if(!form?.dataset.draftKey||form.dataset.form==='ship'){save(form);dialog.close();return;}
    if(JSON.stringify(snapshot(form))===baseline){dialog.close();return;}
    if(form.querySelector('.draft-close-panel'))return;
    form.insertAdjacentHTML('afterbegin',`<section class="draft-close-panel"><p>内容尚未发布，如何处理这份草稿？</p><div class="actions"><button type="button" class="primary" data-action="draft-continue">继续编辑</button><button type="button" class="secondary" data-action="draft-save">保存草稿并关闭</button><button type="button" class="text-button" data-action="draft-discard">放弃草稿</button></div></section>`);
    form.querySelector('.draft-close-panel').scrollIntoView({block:'start'});
  }
  function click(action){if(!action.startsWith('draft-'))return false;const dialog=document.querySelector('#dialog'),form=dialog.querySelector('form');
    if(action==='draft-continue')form.querySelector('.draft-close-panel')?.remove();
    else{if(action==='draft-save'){save(form);toast('草稿已保存');}else clear(form);dialog.close();}return true;
  }
  return{attach,save,input,clear,close,fill,click,read,seed};
}
