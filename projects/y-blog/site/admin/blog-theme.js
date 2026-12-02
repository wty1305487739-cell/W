/* The manager shares the blog's theme preference and existing still artwork. */
(() => {
  'use strict';
  const root=document.documentElement;
  const config=window.BLOG_CONFIG||{};
  const system=matchMedia('(prefers-color-scheme: light)');
  const themeKey='blog.layoutTheme';
  const allowed=value=>['light','dark','system'].includes(value);
  function readPreference(){
    try{const value=localStorage.getItem(themeKey);if(allowed(value))return value;}catch{}
    return allowed(config.defaultTheme)?config.defaultTheme:'system';
  }
  let preference=readPreference();
  function resource(value){
    if(typeof value!=='string'||!value.trim())return '';
    try{const url=new URL(value,new URL('../',document.baseURI));return ['http:','https:'].includes(url.protocol)?url.href:'';}catch{return '';}
  }
  function effective(){return preference==='system'?(system.matches?'light':'dark'):preference;}
  function apply(){
    const theme=effective();root.dataset.theme=theme;
    const backdrop=config.backgrounds?.[theme]||{};
    const poster=document.getElementById('admin-wallpaper-poster');
    const url=resource(backdrop.posterUrl);
    if(poster){poster.style.backgroundImage=url?'url('+JSON.stringify(url)+')':'none';poster.dataset.scene=backdrop.title||'';}
    const art=config.profileArt?.[theme]||{};
    const profile=resource(art.imageUrl||art.choices?.find(item=>item.id===art.defaultChoice)?.imageUrl||art.choices?.[0]?.imageUrl);
    root.style.setProperty('--admin-profile-art',profile?'url('+JSON.stringify(profile)+')':'none');
    const toggle=document.getElementById('admin-theme-toggle');
    if(toggle){const label=theme==='dark'?'切换到白天模式':'切换到黑夜模式';toggle.setAttribute('aria-label',label);toggle.title=label;}
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#081323':'#d6e3df');
  }
  document.getElementById('admin-theme-toggle')?.addEventListener('click',()=>{
    preference=effective()==='dark'?'light':'dark';
    try{localStorage.setItem(themeKey,preference);}catch{}
    apply();
  });
  system.addEventListener('change',()=>{if(preference==='system')apply();});
  window.addEventListener('storage',event=>{if(event.key===themeKey){preference=readPreference();apply();}});
  apply();
})();
