(() => {
  "use strict";

  const background = document.querySelector("#site-background");
  const panel = document.querySelector("#settings-panel");
  if (!background || !panel || document.querySelector("#wallpaper-motion-settings")) return;
  const config = window.BLOG_CONFIG || {};
  const currentTheme = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const storageKeys = {
    parallax: "blog.wallpaper.parallax",
    brightness: "blog.wallpaper.brightness"
  };
  function stored(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function save(key, value) { try { localStorage.setItem(key, String(value)); } catch { /* 当前页面仍可使用这些设置。 */ } }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const fieldset = element("fieldset", "wallpaper-motion-settings");
  fieldset.id = "wallpaper-motion-settings";
  fieldset.append(element("legend", "", "壁纸交互"));

  const parallaxLabel = element("label", "wallpaper-motion-option");
  const parallax = element("input", "wallpaper-parallax");
  parallax.id = "wallpaper-parallax";
  parallax.type = "checkbox";
  parallax.checked = stored(storageKeys.parallax) !== "false";
  parallaxLabel.append(element("span", "", "鼠标视差"), parallax);
  fieldset.append(parallaxLabel);

  const mistLabel = element("label", "wallpaper-motion-option");
  const mistToggle = element("input");
  mistToggle.id = "wallpaper-mist-toggle";
  mistToggle.type = "checkbox";
  mistToggle.checked = stored("blog.wallpaper.mist") !== "false";
  mistLabel.append(element("span", "", "轻雾动效"), mistToggle);
  fieldset.append(mistLabel);
  const mist = element("div", "site-background-mist");
  mist.id = "site-background-mist";
  mist.hidden = true;
  background.insertBefore(mist, background.querySelector(".site-background-shade"));

  const brightnessLabel = element("label", "wallpaper-brightness-label", "画面亮度");
  brightnessLabel.htmlFor = "wallpaper-brightness";
  const brightnessRow = element("div", "wallpaper-brightness-row");
  const brightness = element("input", "wallpaper-brightness");
  brightness.id = "wallpaper-brightness";
  brightness.type = "range";
  brightness.min = "80";
  brightness.max = "120";
  brightness.step = "1";
  const brightnessValue = element("output", "wallpaper-brightness-value");
  brightnessValue.id = "wallpaper-brightness-value";
  brightnessValue.htmlFor = brightness.id;
  brightnessRow.append(brightness, brightnessValue);
  fieldset.append(brightnessLabel, brightnessRow);
  const effects = document.querySelector("#kira-effects-settings");
  if (effects) panel.insertBefore(fieldset, effects);
  else panel.append(fieldset);

  function applyBrightness(value) {
    const amount = Math.max(80, Math.min(120, Math.round(Number.isFinite(value) ? value : 105)));
    brightness.value = String(amount);
    brightness.setAttribute("aria-valuetext", `${amount}%`);
    brightnessValue.textContent = `${amount}%`;
    document.documentElement.style.setProperty("--wallpaper-brightness", (amount / 100).toFixed(2));
    return amount;
  }
  function loadBrightness() {
    const theme = currentTheme();
    const savedBrightness = stored(`${storageKeys.brightness}.${theme}`) ?? (theme === "dark" ? stored(storageKeys.brightness) : null);
    const fallback = Number(config.backgrounds?.[theme]?.brightness ?? 105);
    applyBrightness(savedBrightness === null || !savedBrightness.trim() ? fallback : Number(savedBrightness));
  }
  loadBrightness();
  brightness.addEventListener("input", () => save(`${storageKeys.brightness}.${currentTheme()}`, applyBrightness(Number(brightness.value))));

  const point = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let raf = 0;
  let lastTime = 0;
  let blurred = false;
  background.dataset.parallaxRunning = "false";

  function syncMist() {
    const available = background.dataset.mist === "true" && !background.hidden;
    mist.hidden = mistLabel.hidden = !available;
    mist.classList.toggle("is-paused", !mistToggle.checked || reducedMotion.matches || document.hidden || blurred);
  }
  mistToggle.addEventListener("change", () => { save("blog.wallpaper.mist", mistToggle.checked); syncMist(); });

  function enabled() {
    return parallax.checked && finePointer.matches && !reducedMotion.matches &&
      !document.hidden && !background.hidden && !blurred;
  }
  function renderPosition() {
    background.style.setProperty("--wallpaper-x", `${point.x.toFixed(3)}px`);
    background.style.setProperty("--wallpaper-y", `${point.y.toFixed(3)}px`);
  }
  function reset() {
    if (raf) cancelAnimationFrame(raf);
    raf = lastTime = 0;
    point.x = point.y = point.targetX = point.targetY = 0;
    background.dataset.parallaxRunning = "false";
    background.dataset.parallaxEnabled = String(enabled());
    renderPosition();
  }
  function frame(time) {
    raf = 0;
    if (!enabled()) { reset(); return; }
    const elapsed = lastTime ? Math.min(40, Math.max(1, time - lastTime)) : 16;
    lastTime = time;
    const blend = 1 - Math.exp(-elapsed / 115);
    point.x += (point.targetX - point.x) * blend;
    point.y += (point.targetY - point.y) * blend;
    const remaining = Math.abs(point.targetX - point.x) + Math.abs(point.targetY - point.y);
    if (remaining <= .025) {
      point.x = point.targetX;
      point.y = point.targetY;
      lastTime = 0;
      background.dataset.parallaxRunning = "false";
    } else {
      raf = requestAnimationFrame(frame);
      background.dataset.parallaxRunning = "true";
    }
    renderPosition();
  }
  function requestFrame() {
    background.dataset.parallaxEnabled = String(enabled());
    if (raf || !enabled()) return;
    if (Math.abs(point.targetX - point.x) + Math.abs(point.targetY - point.y) <= .025) return;
    background.dataset.parallaxRunning = "true";
    raf = requestAnimationFrame(frame);
  }
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    // Hovering the page resumes parallax even while the chat input held focus.
    if (blurred) { blurred = false; syncMist(); }
    if (!enabled()) { reset(); return; }
    point.targetX = Math.max(-18, Math.min(18, (event.clientX / Math.max(1, window.innerWidth) - .5) * 36));
    point.targetY = Math.max(-12.5, Math.min(12.5, (event.clientY / Math.max(1, window.innerHeight) - .5) * 25));
    requestFrame();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => {
    point.targetX = point.targetY = 0;
    requestFrame();
  });
  window.addEventListener("blur", () => { blurred = true; reset(); syncMist(); });
  window.addEventListener("focus", () => { blurred = false; reset(); syncMist(); });
  window.addEventListener("resize", reset, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) blurred = false; reset(); syncMist(); });
  document.addEventListener("blog:theme-change", () => { loadBrightness(); reset(); syncMist(); });
  document.addEventListener("blog:wallpaper-select", reset);
  reducedMotion.addEventListener?.("change", () => { reset(); syncMist(); });
  finePointer.addEventListener?.("change", reset);
  parallax.addEventListener("change", () => { save(storageKeys.parallax, parallax.checked); reset(); });
  new MutationObserver(() => { reset(); syncMist(); }).observe(background, { attributes: true, attributeFilter: ["hidden", "data-mist"] });
  reset();
  syncMist();

  const wallpaperOnly = document.querySelector("#wallpaper-only-toggle");
  function setWallpaperOnly(value) {
    document.body.classList.toggle("is-wallpaper-only", value);
    if (!wallpaperOnly) return;
    wallpaperOnly.setAttribute("aria-pressed", String(value));
    wallpaperOnly.textContent = value ? "显示卡片" : "看壁纸";
  }
  if (wallpaperOnly) {
    wallpaperOnly.setAttribute("aria-pressed", "false");
    wallpaperOnly.addEventListener("click", () => setWallpaperOnly(!document.body.classList.contains("is-wallpaper-only")));
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("is-wallpaper-only")) setWallpaperOnly(false);
  });
})();
