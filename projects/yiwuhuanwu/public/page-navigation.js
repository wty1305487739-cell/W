// Only same-portal routes are kept here; never persist forms or credentials.
export function pageNavigation({portal,defaultView,views,capture=()=>null,restore=()=>{}}) {
  const key=`yiwu-page-navigation:${portal}:${location.pathname}`;
  const valid=route=>typeof route==='string'&&route.length<=512&&route.startsWith('#')&&views.includes(route.slice(1).split('/')[0]);
  const newId=()=>crypto.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const fresh=()=>({scope:newId(),owner:null,entries:[]});
  let data=fresh(),index=-1;
  try {
    const saved=JSON.parse(sessionStorage.getItem(key));
    if(typeof saved?.scope==='string'&&saved.scope===history.state?.yiwuNavigation?.scope&&Array.isArray(saved.entries)&&saved.entries.length<=60&&saved.entries.every(e=>typeof e.id==='string'&&valid(e.route)))data=saved;
  } catch {}
  const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(data));}catch{}};
  function reset(){data=fresh();index=-1;save();}
  function record(owner) {
    const route=location.hash||`#${defaultView}`;
    if(!valid(route))return;
    if(owner!=null){if(data.owner!=null&&data.owner!==owner)reset();data.owner=owner;}
    const marker=history.state?.yiwuNavigation;
    const found=marker?.scope===data.scope?data.entries.findIndex(e=>e.id===marker.id):-1;
    if(found>=0){
      const entry=data.entries[found];
      if(found!==index&&entry.route===route&&entry.context)restore(route,entry.context);
      index=found;entry.route=route;
    }
    else {
      data.entries=data.entries.slice(0,index+1);
      data.entries.push({id:newId(),route});
      if(data.entries.length>60)data.entries.shift();
      index=data.entries.length-1;
    }
    const context=capture(route);
    if(context)data.entries[index].context=context;else delete data.entries[index].context;
    history.replaceState({...history.state,yiwuNavigation:{scope:data.scope,id:data.entries[index].id}},'',location.href);
    save();
  }
  function previousIndex() {
    for(let i=index-1;i>=0;i--){
      const route=data.entries[i].route;
      if(route!==location.hash&&route!=='#login')return i;
    }
    return -1;
  }
  function previous(){const at=previousIndex();return at<0?'':data.entries[at].route;}
  function back(fallback=`#${defaultView}`) {
    const at=previousIndex();
    if(at>=0){history.go(at-index);return;}
    // Replace a direct-link fallback so it does not create a back-to-child loop.
    const target=valid(fallback)&&fallback!==location.hash?fallback:`#${defaultView}`;
    if(target===location.hash)return;
    const oldURL=location.href;
    history.replaceState(history.state,'',target);
    record();
    window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:location.href}));
  }
  return {record,back,reset,previous};
}
