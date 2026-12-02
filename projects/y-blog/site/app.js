(() => {
  "use strict";

  const config = window.BLOG_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const header = $(".site-header");
  // 滚动留白与设置面板高度随导航的实际尺寸适配。
  const syncHeaderHeight = () => document.documentElement.style.setProperty("--header-height", `${Math.ceil(header.getBoundingClientRect().height)}px`);
  syncHeaderHeight();
  if ("ResizeObserver" in window) new ResizeObserver(syncHeaderHeight).observe(header);
  else window.addEventListener("resize", syncHeaderHeight, { passive: true });
  const systemTheme = window.matchMedia("(prefers-color-scheme: light)");
  const storedTheme = (() => { try { return localStorage.getItem("blog.layoutTheme") || config.defaultTheme || "light"; } catch { return config.defaultTheme || "light"; } })();
  let themePreference = ["system", "light", "dark"].includes(storedTheme) ? storedTheme : "light";
  const wallpaper = createWallpaperController();

  function setText(selector, value) { const element = $(selector); if (element) element.textContent = String(value ?? ""); }
  function effectiveTheme() { return themePreference === "system" ? (systemTheme.matches ? "light" : "dark") : themePreference; }
  function applyTheme() {
    const theme = effectiveTheme();
    document.documentElement.dataset.theme = theme;
    $("#theme-toggle").setAttribute("aria-label", theme === "dark" ? "切换到白天模式" : "切换到黑夜模式");
    $('meta[name="theme-color"]').content = theme === "dark" ? "#0a1528" : "#f2f4e9";
    document.querySelectorAll('input[name="theme"]').forEach((input) => { input.checked = input.value === themePreference; });
    wallpaper.setTheme(theme);
    document.dispatchEvent(new CustomEvent("blog:theme-change", { detail: { theme } }));
  }
  function saveTheme(value) {
    themePreference = value;
    try { localStorage.setItem("blog.layoutTheme", value); } catch { /* 浏览器禁用本地存储时仍可切换 */ }
    applyTheme();
  }
  $("#theme-toggle").addEventListener("click", () => saveTheme(effectiveTheme() === "dark" ? "light" : "dark"));
  document.querySelectorAll('input[name="theme"]').forEach((input) => input.addEventListener("change", () => saveTheme(input.value)));
  systemTheme.addEventListener?.("change", () => { if (themePreference === "system") applyTheme(); });
  applyTheme();

  function createWallpaperController() {
    const background = $("#site-background");
    const poster = $("#site-background-poster");
    const title = $("#background-title");
    const status = $("#background-status");
    const toggle = $("#background-toggle");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let video = null;
    let scene = null;
    let sceneHost = null;
    let sceneUrl = "";
    let sceneRequest = null;
    let sceneLoading = false;
    let rendererPromise = null;
    let selectedTheme = "";
    let generation = 0;
    const prefersMotion = () => { try { return localStorage.getItem("blog.wallpaper.motion") !== "false"; } catch { return true; } };
    let motionWanted = prefersMotion() && !reducedMotion.matches;
    function setMotionWanted(value) { motionWanted = value; try { localStorage.setItem("blog.wallpaper.motion", String(value)); } catch { /* 当前页面仍可切换。 */ } }
    let mediaFailed = false;
    let playbackBlocked = false;

    const availablePosters = ["light", "dark"].map((theme) => mediaUrl(config.backgrounds?.[theme]?.posterUrl)).filter(Boolean);
    const posterChoices = {};
    for (const theme of ["light", "dark"]) {
      try {
        const saved = mediaUrl(localStorage.getItem(`blog.wallpaper.poster.${theme}`));
        if (availablePosters.includes(saved)) posterChoices[theme] = saved;
      } catch { /* 禁用存储时仍使用配置中的日夜背景。 */ }
    }

    function mediaUrl(value) {
      if (typeof value !== "string" || !value.trim()) return "";
      try {
        const url = new URL(value, location.href);
        return ["http:", "https:", "file:"].includes(url.protocol) ? url.href : "";
      } catch { return ""; }
    }
    function sync() {
      const playing = Boolean(video ? !video.paused : scene && !scene.paused);
      toggle.hidden = !video && !sceneHost;
      toggle.setAttribute("aria-pressed", String(playing));
      if (!video && !sceneHost) {
        status.textContent = background.hidden ? "暂未设置背景" : "图片背景";
        return;
      }
      toggle.textContent = mediaFailed ? "重试播放背景" : ((playing || (sceneLoading && motionWanted)) ? "暂停背景" : "播放背景");
      if (mediaFailed) status.textContent = "背景无法播放，显示静态壁纸";
      else if (sceneLoading) status.textContent = "动态背景加载中";
      else if (playbackBlocked) status.textContent = "点击播放背景";
      else if (playing) status.textContent = "动态背景播放中";
      else if (reducedMotion.matches && !motionWanted) status.textContent = "静止画面 · 减少动态效果";
      else status.textContent = "背景已暂停";
    }
    function destroyScene(instance) {
      if (!instance) return;
      try { instance.destroy(); } catch (error) { console.warn("背景场景清理失败", error); }
    }
    function loadSceneRenderer() {
      if (window.WebWallGL?.mount && window.WebWallGL?.httpSource) return Promise.resolve(window.WebWallGL);
      if (rendererPromise) return rendererPromise;
      rendererPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = new URL("./assets/vendor/webwallgl-3.0.0/webwallgl.global.min.js", location.href).href;
        const fail = () => { clearTimeout(timer); script.remove(); reject(new Error("场景渲染器加载失败")); };
        const timer = setTimeout(fail, 15000);
        script.addEventListener("load", () => {
          clearTimeout(timer);
          if (window.WebWallGL?.mount && window.WebWallGL?.httpSource) resolve(window.WebWallGL);
          else fail();
        }, { once: true });
        script.addEventListener("error", fail, { once: true });
        document.head.append(script);
      });
      rendererPromise.catch(() => { rendererPromise = null; });
      return rendererPromise;
    }
    async function loadScene() {
      if (!sceneHost || scene || sceneLoading || mediaFailed || document.hidden) { sync(); return; }
      const host = sceneHost;
      const token = generation;
      const request = { controller: new AbortController() };
      const isCurrent = () => sceneHost === host && token === generation;
      sceneRequest = request;
      sceneLoading = true;
      sync();
      try {
        const renderer = await loadSceneRenderer();
        if (!isCurrent()) return;
        const instance = await renderer.mount(host, {
          source: renderer.httpSource(sceneUrl, { signal: request.controller.signal }),
          scripts: false,
          volume: 0,
          audio: null,
          media: null,
          fps: 30,
          fit: "cover",
          autoplay: false,
          onError(error) {
            if (!isCurrent()) return;
            mediaFailed = true;
            scene?.pause();
            host.classList.remove("is-visible");
            console.warn("场景背景无法播放", error);
            sync();
          }
        });
        if (!isCurrent()) { destroyScene(instance); return; }
        scene = instance;
        if (mediaFailed) { instance.pause(); return; }
        if (motionWanted && !document.hidden) instance.resume();
        host.classList.add("is-visible");
      } catch (error) {
        // mount 首帧失败时库将未完成实例附到错误上，必须释放其资源。
        destroyScene(error?.instance);
        if (!isCurrent() || error?.name === "AbortError") return;
        mediaFailed = true;
        host.classList.remove("is-visible");
        console.warn("场景背景加载失败", error);
      } finally {
        if (sceneRequest === request) {
          sceneRequest = null;
          sceneLoading = false;
          sync();
        }
      }
    }
    async function play() {
      if (sceneHost) {
        if (!scene) { loadScene(); return; }
        if (motionWanted && !document.hidden && !mediaFailed) scene.resume();
        else scene.pause();
        sync();
        return;
      }
      const target = video;
      const token = generation;
      if (!target || !motionWanted || document.hidden) { sync(); return; }
      try {
        await target.play();
        if (video !== target || token !== generation) return;
        playbackBlocked = false;
        mediaFailed = false;
        if (!motionWanted || document.hidden) target.pause();
      } catch (error) {
        if (video !== target || token !== generation || error.name === "AbortError") return;
        if (error.name === "NotAllowedError") playbackBlocked = true;
        else mediaFailed = true;
        target.classList.remove("is-visible");
      }
      if (video === target && token === generation) sync();
    }
    function stopPrevious() {
      sceneRequest?.controller.abort();
      sceneRequest = null;
      sceneLoading = false;
      destroyScene(scene);
      scene = null;
      sceneHost?.remove();
      sceneHost = null;
      sceneUrl = "";
      if (!video) return;
      const previous = video;
      video = null;
      previous.pause();
      previous.removeAttribute("src");
      previous.load();
      previous.remove();
    }
    function setTheme(theme, force = false) {
      if (theme === selectedTheme && !force) return;
      selectedTheme = theme;
      const token = ++generation;
      stopPrevious();
      const defaultSource = config.backgrounds?.[theme] || {};
      const posterUrl = posterChoices[theme] || mediaUrl(defaultSource.posterUrl);
      // 背景缩略图和实际媒体必须属于同一款壁纸。
      const source = Object.values(config.backgrounds || {}).find((item) => mediaUrl(item.posterUrl) === posterUrl) || defaultSource;
      const videoUrl = mediaUrl(source.videoUrl);
      // 场景只读取当前站点的原包目录，陌生 SceneScript 始终关闭。
      const candidateSceneUrl = mediaUrl(source.sceneUrl);
      sceneUrl = candidateSceneUrl && new URL(candidateSceneUrl).origin === location.origin ? candidateSceneUrl : "";
      background.hidden = !posterUrl && !videoUrl && !sceneUrl;
      background.dataset.mediaType = videoUrl ? "video" : sceneUrl ? "scene" : "image";
      background.dataset.mist = String(source.mist === true && !videoUrl && !sceneUrl);
      const backgroundSettings = $(".background-settings");
      if (backgroundSettings) backgroundSettings.hidden = !videoUrl && !sceneUrl;
      document.documentElement.dataset.wallpaper = String(!background.hidden);
      poster.style.backgroundImage = posterUrl ? `url(${JSON.stringify(posterUrl)})` : "none";
      title.textContent = String(source.title || (theme === "dark" ? "黑夜背景" : "白天背景"));
      mediaFailed = false;
      playbackBlocked = false;
      if (!videoUrl && sceneUrl) {
        sceneHost = document.createElement("div");
        sceneHost.className = "site-background-scene";
        background.insertBefore(sceneHost, background.querySelector(".site-background-shade"));
        loadScene();
        return;
      }
      if (!videoUrl) { sync(); return; }

      const target = document.createElement("video");
      target.className = "site-background-video";
      target.muted = true;
      target.defaultMuted = true;
      target.loop = true;
      target.playsInline = true;
      target.preload = motionWanted ? "auto" : "metadata";
      target.tabIndex = -1;
      target.disablePictureInPicture = true;
      if (posterUrl) target.poster = posterUrl;
      video = target;
      const isCurrent = () => video === target && token === generation;
      target.addEventListener("playing", () => {
        if (!isCurrent()) return;
        mediaFailed = false;
        playbackBlocked = false;
        target.classList.add("is-visible");
        sync();
      });
      target.addEventListener("pause", () => { if (isCurrent()) sync(); });
      target.addEventListener("error", () => {
        if (!isCurrent()) return;
        mediaFailed = true;
        target.classList.remove("is-visible");
        sync();
      });
      background.insertBefore(target, background.querySelector(".site-background-shade"));
      target.src = videoUrl;
      sync();
      play();
    }
    toggle.addEventListener("click", () => {
      if (!video && !sceneHost) return;
      if (mediaFailed || video?.error) {
        setMotionWanted(true);
        const theme = selectedTheme;
        selectedTheme = "";
        setTheme(theme);
        return;
      }
      if (sceneHost) {
        setMotionWanted(sceneLoading ? !motionWanted : !Boolean(scene && !scene.paused));
        play();
        return;
      }
      if (!video.paused) { setMotionWanted(false); video.pause(); sync(); return; }
      setMotionWanted(true);
      playbackBlocked = false;
      play();
    });
    reducedMotion.addEventListener?.("change", (event) => {
      motionWanted = !event.matches && prefersMotion();
      if (!motionWanted) { video?.pause(); scene?.pause(); }
      else play();
      sync();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { video?.pause(); scene?.pause(); sync(); }
      else play();
    });
    document.addEventListener("blog:wallpaper-select", (event) => {
      const theme = event.detail?.theme;
      const posterUrl = mediaUrl(event.detail?.posterUrl);
      if (!["light", "dark"].includes(theme) || !availablePosters.includes(posterUrl)) return;
      posterChoices[theme] = posterUrl;
      if (theme === selectedTheme) setTheme(theme, true);
    });
    return { setTheme };
  }

  const settingsButton = $("#settings-toggle");
  const settingsPanel = $("#settings-panel");
  const menuButton = $("#menu-toggle");
  const mainNav = $("#main-nav");
  function closeMenu() {
    header.classList.remove("is-menu-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "展开导航");
  }
  function closeSettings() { if(window.DemoMotion)window.DemoMotion.panelExit(settingsPanel);else settingsPanel.hidden=true;settingsButton.setAttribute("aria-expanded", "false"); }
  settingsButton.addEventListener("click", () => {
    closeMenu();
    const opening=settingsButton.getAttribute("aria-expanded")!=="true";
    if(opening){if(window.DemoMotion)window.DemoMotion.panelEnter(settingsPanel);else settingsPanel.hidden=false;}else closeSettings();
    settingsButton.setAttribute("aria-expanded", String(opening));
  });
  menuButton.addEventListener("click", () => {
    closeSettings();
    const open = header.classList.toggle("is-menu-open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "收起导航" : "展开导航");
    if(open)window.DemoMotion?.animate(mainNav,[{opacity:0,translate:'0 -10px'},{opacity:1,translate:'0 0'}],{duration:200});
  });
  window.matchMedia("(min-width: 768px)").addEventListener?.("change", (event) => { if (event.matches) closeMenu(); });
  document.addEventListener("click", (event) => {
    if (!settingsPanel.hidden && !settingsPanel.contains(event.target) && !settingsButton.contains(event.target)) closeSettings();
    if (!mainNav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!settingsPanel.hidden) { closeSettings(); settingsButton.focus(); }
    else if (header.classList.contains("is-menu-open")) { closeMenu(); menuButton.focus(); }
  });

  const siteName = String(config.siteName || "我的博客");
  const ownerName = String(config.ownerName || "你的名字");
  setText("#brand-name", siteName);
  setText("#footer-brand", siteName);
  setText("#owner-name", ownerName);
  setText("#owner-bio", config.ownerBio || "在自己的频率里，认真记录每一天。");
  setText("#page-title", `${siteName}主页`);
  setText("#avatar-letter", ownerName.trim().charAt(0) || "我");
  document.title = `${siteName} · 数字空间`;

  if (config.avatarUrl) {
    const image = new Image();
    image.alt = `${ownerName}的头像`;
    image.addEventListener("load", () => { if (!$("#profile-avatar").dataset.accountRendered) $("#profile-avatar").replaceChildren(image); });
    image.src = config.avatarUrl;
  } else {
    const image = new Image();
    image.alt = "韩立主题头像";
    image.className = "theme-avatar";
    image.addEventListener("load", () => { if (!$("#profile-avatar").dataset.accountRendered) $("#profile-avatar").replaceChildren(image); });
    image.src = "./assets/backgrounds/night-dragon-static.jpg";
  }
  const tags = Array.isArray(config.tags) ? config.tags.filter(Boolean) : [];
  $("#tag-list").hidden = tags.length === 0;
  if (tags.length) {
    const tagNodes = tags.map((tag) => { const span = document.createElement("span"); span.className = "tag"; span.textContent = tag; return span; });
    $("#tag-list").replaceChildren(...tagNodes);
  }
  setText("#stat-articles", Number(config.stats?.articles || 0));
  setText("#stat-moments", Number(config.stats?.moments || 0));
  setText("#stat-photos", Number(config.stats?.photos || 0));

  function safeUrl(value) {
    if (!value) return "";
    try {
      const url = new URL(String(value), location.href);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  const tracks = Array.isArray(config.tracks) ? config.tracks.filter((track) => track && track.title) : [];
  const audio = $("#audio-player");
  const musicCard = $("#music-card");
  const progress = $("#music-progress");
  const playButton = $("#play-toggle");
  const prevButton = $("#prev-track");
  const nextButton = $("#next-track");
  const neteaseLink = $("#netease-link");
  const trackCover = $("#track-cover");
  const defaultCover = new URL("./assets/music-cover-default.svg", location.href).href;
  trackCover.addEventListener("error", () => { if (trackCover.src !== defaultCover) trackCover.src = defaultCover; });
  let trackIndex = 0;
  let playbackMode = "list";
  let lyricLines = [];
  let currentLyric = "";

  function emitMusicState() {
    document.dispatchEvent(new CustomEvent("blog:music-state", {
      detail: { isPlaying: !audio.paused && !audio.ended && !audio.error, currentLyric }
    }));
  }

  function formatTime(value) {
    if (!Number.isFinite(value)) return "00:00";
    const seconds = Math.floor(value);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }
  function parseLyrics(value) {
    if (Array.isArray(value)) return value.filter((line) => line && Number.isFinite(Number(line.time)) && line.text).map((line) => ({ time: Number(line.time), text: String(line.text) })).sort((a,b) => a.time - b.time);
    if (typeof value !== "string") return [];
    return value.split(/\r?\n/).flatMap((line) => {
      const match = line.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/);
      return match && match[3].trim() ? [{ time: Number(match[1]) * 60 + Number(match[2]), text: match[3].trim() }] : [];
    }).sort((a,b) => a.time - b.time);
  }
  function updateLyrics() {
    if (!lyricLines.length) { currentLyric = ""; setText("#lyric-current", "暂无歌词"); setText("#lyric-next", ""); emitMusicState(); return; }
    let index = -1;
    for (let i = 0; i < lyricLines.length; i += 1) { if (lyricLines[i].time <= audio.currentTime) index = i; else break; }
    currentLyric = index >= 0 ? lyricLines[index].text : "";
    setText("#lyric-current", currentLyric || "♪");
    setText("#lyric-next", lyricLines[index + 1]?.text || "");
    emitMusicState();
  }
  function reportPlayer(message) { setText("#player-status", message); }
  function loadTrack(index, playImmediately = false) {
    if (!tracks.length) return;
    trackIndex = (index + tracks.length) % tracks.length;
    const track = tracks[trackIndex];
    audio.pause();
    musicCard.classList.remove("is-playing");
    playButton.setAttribute("aria-label", "播放");
    setText("#track-title", track.title);
    setText("#track-artist", track.artist || "未知歌手");
    trackCover.alt = `${track.title} · 封面图案`;
    trackCover.src = safeUrl(track.coverUrl) || defaultCover;
    trackCover.classList.toggle("theme-cover", track.themeCover === true);
    lyricLines = parseLyrics(track.lyrics);
    setText("#current-time", "00:00"); setText("#duration", "00:00");
    progress.value = "0"; progress.disabled = true;
    progress.style.setProperty("--player-progress", "0%");
    const source = safeUrl(track.audioUrl);
    if (source) { audio.src = source; audio.load(); playButton.disabled = false; }
    else { audio.removeAttribute("src"); audio.load(); playButton.disabled = true; }
    prevButton.disabled = !source;
    nextButton.disabled = !source;
    const neteaseUrl = safeUrl(track.neteaseUrl) || (String(track.neteaseId || "").match(/^\d+$/) ? `https://music.163.com/#/song?id=${track.neteaseId}` : "");
    if (neteaseUrl) neteaseLink.href = neteaseUrl; else neteaseLink.removeAttribute("href");
    updateLyrics();
    reportPlayer(source ? `${track.title}已就绪` : `${track.title}没有可播放音源，可在网易云音乐打开`);
    document.dispatchEvent(new CustomEvent("blog:track-change"));
    if (playImmediately && source) playTrack();
  }
  async function playTrack() {
    if (!tracks.length) return;
    try { await audio.play(); reportPlayer(`正在播放${tracks[trackIndex].title}`); }
    catch { musicCard.classList.remove("is-playing"); reportPlayer("播放失败，请检查歌曲音源或浏览器限制"); }
  }
  playButton.addEventListener("click", () => { if (audio.paused) playTrack(); else audio.pause(); });
  prevButton.addEventListener("click", () => loadTrack(trackIndex - 1, !audio.paused));
  nextButton.addEventListener("click", () => loadTrack(trackIndex + 1, !audio.paused));
  progress.addEventListener("input", () => { if (Number.isFinite(audio.duration) && audio.duration > 0) { audio.currentTime = Number(progress.value) / 100 * audio.duration; progress.style.setProperty("--player-progress", `${progress.value}%`); } });
  audio.addEventListener("loadedmetadata", () => { setText("#duration", formatTime(audio.duration)); progress.disabled = !Number.isFinite(audio.duration); });
  audio.addEventListener("timeupdate", () => { setText("#current-time", formatTime(audio.currentTime)); if (Number.isFinite(audio.duration) && audio.duration > 0) { progress.value = String(Math.round(audio.currentTime / audio.duration * 100)); progress.style.setProperty("--player-progress", `${progress.value}%`); } updateLyrics(); });
  audio.addEventListener("play", () => { musicCard.classList.add("is-playing"); playButton.setAttribute("aria-label", "暂停"); updateLyrics(); });
  audio.addEventListener("pause", () => { musicCard.classList.remove("is-playing"); playButton.setAttribute("aria-label", "播放"); emitMusicState(); });
  audio.addEventListener("error", () => { musicCard.classList.remove("is-playing"); playButton.setAttribute("aria-label", "播放"); reportPlayer("歌曲加载失败，请检查音源是否可用"); emitMusicState(); });
  audio.addEventListener("ended", () => {
    const next = playbackMode === "single" ? trackIndex : playbackMode === "random" ? Math.floor(Math.random() * tracks.length) : trackIndex + 1;
    loadTrack(next, true);
  });
  window.DemoPlayer = {
    getTracks: () => tracks.map(track => ({ ...track })),
    getTrackIndex: () => trackIndex,
    getMode: () => playbackMode,
    select: (index, play = true) => loadTrack(Number(index), play),
    setMode: (mode) => { if (["list", "single", "random"].includes(mode)){playbackMode=mode;document.dispatchEvent(new CustomEvent('blog:playback-mode',{detail:{mode}}));} }
  };
  if (tracks.length) loadTrack(0);
})();
