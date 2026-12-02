/* Music remains independent of the background stream and scene transitions. */
(() => {
  'use strict';
  const intro=document.querySelector('#intro-video'),loop=document.querySelector('#loop-video');
  const audio=document.querySelector('#background-music');
  const musicButton=document.querySelector('#music-toggle'),musicStatus=document.querySelector('#music-status');
  const root=document.documentElement;
  let savedMusic=null;
  try{savedMusic=sessionStorage.getItem('tiannan.login.music.v1')}catch{}
  const saveMediaPreference=(key,value)=>{try{sessionStorage.setItem(key,value)}catch{}};
  let musicWanted=savedMusic!=='paused',musicBlocked=false,musicStarting=false,musicError=false;
  if(!musicWanted){audio.autoplay=false;audio.removeAttribute('autoplay');audio.pause()}
  audio.volume=.6;
  if(location.protocol==='file:')document.querySelectorAll('[data-home]').forEach(link=>link.href='http://127.0.0.1:8788/#home');
  function updateColors(){
    const active=window.LoginBackground?.active||intro;
    const timeline=window.LOGIN_PALETTES?.[window.LoginBackground?.sceneName||'intro'];
    if(!timeline?.length)return;
    const position=active.currentTime*2,index=Math.min(Math.floor(position),timeline.length-1);
    const before=timeline[index],after=timeline[Math.min(index+1,timeline.length-1)],ratio=Math.min(1,position-index);
    const rgb=before.slice(1).map((value,i)=>Math.round(value+(after[i+1]-value)*ratio));
    root.style.setProperty('--accent-rgb',rgb.slice(0,3).join(', '));
    root.style.setProperty('--secondary-rgb',rgb.slice(3,6).join(', '));
  }
  [intro,loop].forEach(video=>video.addEventListener('timeupdate',()=>{if(video===(window.LoginBackground?.active||intro))updateColors()}));
  document.addEventListener('login:scenechange',updateColors);
  updateColors();
  function syncMusic() {
    const playing = !audio.paused;
    document.body.classList.toggle('music-playing', playing);
    musicButton.setAttribute('aria-pressed', String(playing));
    musicButton.setAttribute('aria-label', playing ? '暂停背景音乐《不凡》' : '播放背景音乐《不凡》');
    musicStatus.textContent = playing ? '背景音乐播放中' : (!musicWanted ? '背景音乐已暂停' : (musicError ? '音乐加载失败，点击重试' : (musicBlocked ? '点击页面开启音乐' : '正在开启背景音乐')));
  }
  async function startMusic() {
    if (!musicWanted || musicStarting || !audio.paused) return;
    musicStarting = true;
    if (audio.error) audio.load();
    try {
      await audio.play();
      musicBlocked = false;
      musicError = false;
      if (!musicWanted) audio.pause();
    } catch (error) {
      if (error.name === 'NotAllowedError') {
        musicBlocked = true;
        document.addEventListener('click', unlockMusic);
        document.addEventListener('keydown', unlockMusic);
      }
      else if (error.name !== 'AbortError') { musicError = true; musicBlocked = false; }
    } finally {
      musicStarting = false;
      syncMusic();
    }
  }
  function unlockMusic(event) {
    if (event.target instanceof Element && event.target.closest('#music-toggle')) return;
    if (event.type === 'keydown' && (event.repeat || ['Escape','Tab','Shift','Control','Alt','Meta'].includes(event.key))) return;
    if (musicWanted && audio.paused) startMusic();
  }
  // Keep gesture recovery available until audio actually starts; never wait for a video transition.
  document.addEventListener('click', unlockMusic);
  document.addEventListener('keydown', unlockMusic);
  musicButton.addEventListener('click', () => {
    if (!audio.paused || musicStarting) { musicWanted = false; saveMediaPreference('tiannan.login.music.v1','paused'); musicBlocked = false; audio.pause(); syncMusic(); return; }
    musicWanted = true;
    saveMediaPreference('tiannan.login.music.v1','playing');
    musicError = false;
    startMusic();
  });
  audio.addEventListener('play', syncMusic);
  audio.addEventListener('playing', () => {
    if(!musicWanted){audio.pause();return;}
    musicBlocked = false;
    musicError = false;
    document.removeEventListener('click', unlockMusic);
    document.removeEventListener('keydown', unlockMusic);
    syncMusic();
  });
  audio.addEventListener('pause', syncMusic);
  audio.addEventListener('error', () => { musicError = true; musicBlocked = false; syncMusic(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && musicWanted) startMusic();
  });
  // Request music immediately on entry, independently and before starting the intro video.
  syncMusic();
  startMusic();
})();
