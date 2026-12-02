(() => {
  "use strict";
  const config = window.BLOG_CONFIG || {};
  const root = document.documentElement;
  const image = document.querySelector("#profile-scene");
  const musicScene = document.querySelector(".music-scene");
  const panel = document.querySelector("#settings-panel");
  if (!image || !panel || document.querySelector("#profile-art-settings")) return;

  function imageUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, location.href);
      return ["http:", "https:", "file:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  function stored() { try { return localStorage.getItem("blog.profileArt.dark"); } catch { return null; } }
  function save(value) { try { localStorage.setItem("blog.profileArt.dark", value); } catch { /* 当前页面仍可切换。 */ } }
  const choices = new Map();
  for (const item of config.profileArt?.dark?.choices || []) {
    const url = imageUrl(item.imageUrl);
    if (typeof item.id !== "string" || !/^[a-z0-9-]+$/.test(item.id) || !url || choices.has(item.id)) continue;
    choices.set(item.id, { ...item, url });
  }
  const fallback = choices.has(config.profileArt?.dark?.defaultChoice) ? config.profileArt.dark.defaultChoice : choices.keys().next().value;
  let chosenId = choices.has(stored()) ? stored() : fallback;
  let request = 0;
  const ready = new Map();
  function preload(url) {
    if (!url) return Promise.resolve(false);
    if (ready.has(url)) return ready.get(url);
    const promise = new Promise(resolve => {
      const target = new Image();
      target.addEventListener("load", () => resolve(true), { once: true });
      target.addEventListener("error", () => resolve(false), { once: true });
      target.src = url;
    });
    ready.set(url, promise);
    return promise;
  }

  const fieldset = document.createElement("fieldset");
  fieldset.id = "profile-art-settings";
  fieldset.className = "profile-art-settings";
  const legend = document.createElement("legend");
  legend.textContent = "夜间资料图";
  const group = document.createElement("div");
  group.className = "profile-art-choices";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "夜间资料卡图片");
  const status = document.createElement("p");
  status.className = "profile-art-status";
  status.setAttribute("role", "status");
  status.hidden = true;
  const buttons = new Map();
  function syncButtons() {
    for (const [id, button] of buttons) button.setAttribute("aria-pressed", String(id === chosenId));
  }
  for (const [id, art] of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "profile-art-choice";
    button.textContent = String(art.title || id);
    button.dataset.profileChoice = id;
    button.addEventListener("click", () => applyArt("dark", id, true));
    buttons.set(id, button);
    group.append(button);
    preload(art.url);
  }
  fieldset.append(legend, group, status);
  panel.insertBefore(fieldset, panel.querySelector("#wallpaper-settings"));
  const lightUrl = imageUrl(config.profileArt?.light?.imageUrl);
  preload(lightUrl);

  function currentTheme() { return root.dataset.theme === "light" ? "light" : "dark"; }
  async function applyArt(theme, id, persist = false) {
    const token = ++request;
    const art = theme === "light" ? { url: lightUrl, key: "hanli" } : { url: choices.get(id)?.url, key: id };
    if (!art.url || currentTheme() !== theme) return;
    status.hidden = true;
    // The initial HTML already contains this image; apply its crop without a flash.
    if (image.src === art.url) root.dataset.profileArt = art.key;
    const loaded = await preload(art.url);
    if (token !== request || currentTheme() !== theme) return;
    if (!loaded) {
      status.textContent = "图片暂时无法载入，请刷新后重试。";
      status.hidden = false;
      return;
    }
    root.dataset.profileArt = art.key;
    image.src = art.url;
    if (theme === "dark") {
      chosenId = id;
      if (persist) save(id);
      syncButtons();
    }
  }
  function updateTheme() {
    const theme = currentTheme();
    fieldset.hidden = theme !== "dark" || choices.size < 2;
    const scene = imageUrl(config.backgrounds?.[theme]?.posterUrl);
    if (musicScene && scene) musicScene.src = scene;
    syncButtons();
    applyArt(theme, chosenId);
  }
  document.addEventListener("blog:theme-change", updateTheme);
  updateTheme();
})();
