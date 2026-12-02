(function () {
  'use strict';
  // Keep native form values/events; replace only the visual single-select surface.
  const controls = new WeakMap();
  let current = null, serial = 0, typed = '', typedAt = 0;
  const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function labelFor(select) {
    const ids = select.getAttribute('aria-labelledby');
    if (ids) return ids.split(/\s+/).map(id=>document.getElementById(id)?.textContent||'').join(' ').trim();
    if (select.getAttribute('aria-label')) return select.getAttribute('aria-label');
    const label=select.labels?.[0]||select.closest('label');
    if(!label)return '请选择';
    const copy=label.cloneNode(true);copy.querySelectorAll('select,.soft-select,input,button,small').forEach(node=>node.remove());
    return copy.textContent.trim()||'请选择';
  }
  function setAttr(node,name,value) { if(node.getAttribute(name)!==value)node.setAttribute(name,value); }
  function refresh(select, control) {
    const text=select.selectedOptions[0]?.textContent || '请选择';
    if(control.text.textContent!==text)control.text.textContent=text;
    setAttr(control.button,'aria-label',labelFor(select));
    if(control.button.disabled!==select.disabled)control.button.disabled=select.disabled;
    if(select.hasAttribute('aria-describedby'))setAttr(control.button,'aria-describedby',select.getAttribute('aria-describedby'));
    if(select.hasAttribute('aria-invalid'))setAttr(control.button,'aria-invalid',select.getAttribute('aria-invalid'));
    else control.button.removeAttribute('aria-invalid');
  }
  function close(restore=false) {
    if(!current)return;
    const state=current;current=null;
    if(state.menu.hasAttribute('popover')&&state.menu.matches(':popover-open'))state.menu.hidePopover();
    state.menu.remove();state.control.button.setAttribute('aria-expanded','false');
    state.control.button.removeAttribute('aria-activedescendant');
    if(restore&&state.control.button.isConnected)state.control.button.focus({preventScroll:true});
  }
  function position() {
    if(!current)return;
    const {control,menu}=current,rect=control.button.getBoundingClientRect();
    if(!control.button.isConnected||!rect.width||!rect.height){close();return;}
    const viewport=window.visualViewport,top=viewport?.offsetTop||0,left=viewport?.offsetLeft||0;
    const width=viewport?.width||innerWidth,height=viewport?.height||innerHeight;
    const menuWidth=Math.min(Math.max(rect.width,210),width-24);
    menu.style.width=menuWidth+'px';menu.style.maxHeight=Math.min(280,height-32)+'px';
    const below=top+height-rect.bottom-12,above=rect.top-top-12;
    const upward=below<Math.min(menu.scrollHeight,170)&&above>below;
    menu.style.maxHeight=Math.max(80,Math.min(280,upward?above:below))+'px';
    const menuHeight=Math.min(menu.scrollHeight,parseFloat(menu.style.maxHeight));
    menu.style.left=Math.max(left+10,Math.min(rect.left,left+width-menuWidth-10))+'px';
    menu.style.top=(upward?Math.max(top+8,rect.top-menuHeight-7):rect.bottom+7)+'px';
  }
  function highlight(index) {
    if(!current)return;
    current.index=index;
    current.options.forEach((option,i)=>option.classList.toggle('is-highlighted',i===index));
    const active=current.options[index];
    current.control.button.setAttribute('aria-activedescendant',active.id);
    active.scrollIntoView({block:'nearest'});
  }
  function choose(index) {
    if(!current)return;
    const {select,control,options}=current,option=options[index];
    if(!option||option.getAttribute('aria-disabled')==='true')return;
    const selectedIndex=Number(option.dataset.index),changed=selectedIndex!==select.selectedIndex;
    close();select.selectedIndex=selectedIndex;refresh(select,control);
    if(changed){select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));}
    requestAnimationFrame(()=>{
      const target=select.isConnected?select:select.id?document.getElementById(select.id):null;
      if(target)controls.get(target)?.button.focus({preventScroll:true});
    });
  }
  function open(select,control) {
    if(current?.select===select){close(true);return;}
    close();refresh(select,control);
    if(select.disabled)return;
    const menu=document.createElement('div');menu.id=control.menuId;menu.className='soft-select-menu';
    menu.setAttribute('role','listbox');menu.setAttribute('aria-label',labelFor(select));
    const options=Array.from(select.options).filter(o=>!o.hidden).map((option,i)=>{
      const node=document.createElement('div');node.id=control.menuId+'-'+i;node.className='soft-select-option';
      node.setAttribute('role','option');node.setAttribute('aria-selected',String(option.selected));
      node.setAttribute('aria-disabled',String(option.disabled||option.parentElement.disabled===true));
      node.dataset.index=String(option.index);
      const text=document.createElement('span');text.textContent=option.textContent;
      const check=document.createElement('span');check.className='soft-select-check';check.setAttribute('aria-hidden','true');
      check.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      node.append(text,check);node.addEventListener('pointerdown',e=>e.preventDefault());
      node.addEventListener('click',()=>choose(i));menu.append(node);return node;
    });
    if(!options.length)return;
    const parent=select.closest('dialog[open]')||document.body;
    if(typeof menu.showPopover==='function')menu.setAttribute('popover','manual');
    parent.append(menu);if(menu.hasAttribute('popover'))menu.showPopover();
    current={select,control,menu,options,index:0};
    control.button.setAttribute('aria-expanded','true');
    position();highlight(Math.max(0,options.findIndex(o=>o.getAttribute('aria-selected')==='true')));
  }
  function enhance(select) {
    if(select.multiple||select.size>1)return;
    if(controls.has(select)){refresh(select,controls.get(select));return;}
    const wrapper=document.createElement('span');wrapper.className='soft-select';
    const button=document.createElement('button');button.type='button';button.className='soft-select-trigger';
    button.id=select.id?select.id+'-control':'soft-select-control-'+(++serial);
    button.setAttribute('role','combobox');button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');
    const menuId=button.id+'-list';button.setAttribute('aria-controls',menuId);
    const text=document.createElement('span');text.className='soft-select-value';button.append(text);button.insertAdjacentHTML('beforeend',arrow);
    select.before(wrapper);wrapper.append(select,button);select.classList.add('soft-select-native');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
    const control={button,text,menuId};controls.set(select,control);refresh(select,control);
    button.addEventListener('click',()=>open(select,control));
    select.addEventListener('focus',()=>button.focus());
    select.addEventListener('change',()=>refresh(select,control));
  }
  function scan() {
    document.querySelectorAll('select').forEach(enhance);
    if(current&&(!current.control.button.isConnected||!current.control.button.getClientRects().length||current.select.closest('dialog:not([open])')))close();
  }
  document.addEventListener('keydown',event=>{
    const button=event.target.closest('.soft-select-trigger');
    if(!button)return;
    const select=button.parentElement.querySelector('select');
    if(!current){if(['ArrowDown','ArrowUp','Enter',' '].includes(event.key)){event.preventDefault();open(select,controls.get(select));}return;}
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close(true);return;}
    if(event.key==='Tab'){close();return;}
    if(['Enter',' '].includes(event.key)){event.preventDefault();choose(current.index);return;}
    const enabled=current.options.map((o,i)=>o.getAttribute('aria-disabled')==='true'?-1:i).filter(i=>i>=0);
    if(!enabled.length)return;
    if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
      event.preventDefault();const pos=enabled.indexOf(current.index);
      highlight(event.key==='Home'?enabled[0]:event.key==='End'?enabled.at(-1):enabled[(pos+(event.key==='ArrowDown'?1:-1)+enabled.length)%enabled.length]);
    }else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      typed=Date.now()-typedAt>800?event.key:typed+event.key;typedAt=Date.now();
      const index=enabled.find(i=>current.options[i].textContent.trim().toLowerCase().startsWith(typed.toLowerCase()));
      if(index!==undefined)highlight(index);
    }
  },true);
  document.addEventListener('pointerdown',event=>{if(current&&!current.menu.contains(event.target)&&!current.control.button.contains(event.target))close();},true);
  document.addEventListener('close',()=>close(),true);
  document.addEventListener('scroll',event=>{if(current&&!current.menu.contains(event.target))position();},true);
  addEventListener('resize',position);window.visualViewport?.addEventListener('resize',position);
  document.addEventListener('DOMContentLoaded',()=>{scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','aria-invalid','open']});});
}());
