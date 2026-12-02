(() => {
  "use strict";

  const config = window.BLOG_CONFIG || {};
  const panel = document.querySelector("#settings-panel");
  if (!panel || document.querySelector("#wallpaper-settings")) return;

  function mediaUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, location.href);
      return ["http:", "https:", "file:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  function stored(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function save(key, value) { try { localStorage.setItem(key, String(value)); } catch { /* 可在当前页面继续使用设置。 */ } }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function icon(paths) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    for (const d of paths) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      svg.append(path);
    }
    return svg;
  }

  const images = [];
  for (const name of ["light", "dark"]) {
    const source = config.backgrounds?.[name] || {};
    const url = mediaUrl(source.posterUrl);
    if (!url || images.some((image) => image.url === url)) continue;
    images.push({ url, title: String(source.title || (name === "light" ? "白天背景" : "黑夜背景")) });
  }
  if (!images.length) return;
  const choices = {};
  for (const name of ["light", "dark"]) {
    const saved = mediaUrl(stored(`blog.wallpaper.poster.${name}`));
    const defaultUrl = mediaUrl(config.backgrounds?.[name]?.posterUrl);
    choices[name] = images.some((image) => image.url === saved) ? saved :
      (images.some((image) => image.url === defaultUrl) ? defaultUrl : images[0].url);
  }
  let theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";

  const fieldset = element("fieldset", "wallpaper-settings");
  fieldset.id = "wallpaper-settings";
  fieldset.append(element("legend", "", "背景图片"));
  const toolbar = element("div", "wallpaper-toolbar");
  const themeLabel = element("span", "wallpaper-theme-label");
  themeLabel.id = "wallpaper-theme-label";
  const gridToggle = element("button", "wallpaper-grid-toggle");
  gridToggle.type = "button";
  gridToggle.title = "查看全部背景";
  gridToggle.setAttribute("aria-label", "查看全部背景");
  gridToggle.setAttribute("aria-expanded", "false");
  gridToggle.setAttribute("aria-controls", "wallpaper-grid");
  gridToggle.append(icon(["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"]));
  toolbar.append(themeLabel, gridToggle);
  fieldset.append(toolbar);

  const grid = element("div", "wallpaper-grid");
  grid.id = "wallpaper-grid";
  grid.hidden = true;
  fieldset.append(grid);
  const preview = element("div", "wallpaper-preview");
  const previewImage = element("img", "wallpaper-preview-image");
  previewImage.width = 256;
  previewImage.height = 144;
  preview.append(previewImage);
  const previous = element("button", "wallpaper-arrow wallpaper-previous");
  previous.type = "button";
  previous.setAttribute("aria-label", "上一张背景");
  previous.title = "上一张背景";
  previous.append(icon(["m15 5-7 7 7 7"]));
  const next = element("button", "wallpaper-arrow wallpaper-next");
  next.type = "button";
  next.setAttribute("aria-label", "下一张背景");
  next.title = "下一张背景";
  next.append(icon(["m9 5 7 7-7 7"]));
  previous.disabled = next.disabled = images.length < 2;
  const dots = element("div", "wallpaper-dots");
  dots.setAttribute("role", "group");
  dots.setAttribute("aria-label", "选择背景");
  preview.append(previous, next, dots);
  fieldset.append(preview);
  const selectionLabel = element("p", "wallpaper-selection-label");
  selectionLabel.id = "wallpaper-selection-label";
  selectionLabel.setAttribute("aria-live", "polite");
  fieldset.append(selectionLabel);

  const thumbnails = [];
  const dotButtons = [];
  images.forEach((image, index) => {
    const thumbnail = element("button", "wallpaper-thumbnail");
    thumbnail.type = "button";
    thumbnail.title = `选择${image.title}`;
    thumbnail.setAttribute("aria-label", `选择${image.title}`);
    const imageNode = element("img", "");
    imageNode.src = image.url;
    imageNode.alt = "";
    imageNode.width = 80;
    imageNode.height = 45;
    thumbnail.append(imageNode);
    thumbnail.addEventListener("click", () => { choose(index); setGrid(false); });
    thumbnails.push(thumbnail);
    grid.append(thumbnail);
    const dot = element("button", "wallpaper-dot");
    dot.type = "button";
    dot.title = `切换到背景 ${index + 1}`;
    dot.setAttribute("aria-label", `切换到背景 ${index + 1}`);
    dot.append(element("span", ""));
    dot.addEventListener("click", () => choose(index));
    dotButtons.push(dot);
    dots.append(dot);
  });

  function currentIndex() { return Math.max(0, images.findIndex((image) => image.url === choices[theme])); }
  function render() {
    const index = currentIndex();
    const selected = images[index];
    themeLabel.textContent = theme === "dark" ? "黑夜背景" : "白天背景";
    previewImage.src = selected.url;
    previewImage.alt = `当前背景：${selected.title}`;
    selectionLabel.textContent = `${selected.title} · ${index + 1} / ${images.length}`;
    thumbnails.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    dotButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  }
  function choose(index) {
    const image = images[(index + images.length) % images.length];
    choices[theme] = image.url;
    save(`blog.wallpaper.poster.${theme}`, image.url);
    document.dispatchEvent(new CustomEvent("blog:wallpaper-select", { detail: { theme, posterUrl: image.url } }));
    render();
  }
  function setGrid(open) {
    grid.hidden = !open;
    gridToggle.setAttribute("aria-expanded", String(open));
    gridToggle.setAttribute("aria-label", open ? "收起全部背景" : "查看全部背景");
    gridToggle.title = open ? "收起全部背景" : "查看全部背景";
  }
  gridToggle.addEventListener("click", () => setGrid(grid.hidden));
  previous.addEventListener("click", () => choose(currentIndex() - 1));
  next.addEventListener("click", () => choose(currentIndex() + 1));
  document.addEventListener("blog:theme-change", (event) => {
    if (!["light", "dark"].includes(event.detail?.theme)) return;
    theme = event.detail.theme;
    setGrid(false);
    render();
    loadThemeBlur();
  });

  const blurLabel = element("label", "wallpaper-blur-label", "背景模糊度");
  blurLabel.htmlFor = "wallpaper-blur";
  const blurRow = element("div", "wallpaper-blur-row");
  const blur = element("input", "wallpaper-blur");
  blur.id = "wallpaper-blur";
  blur.type = "range";
  blur.min = "0";
  blur.max = "20";
  blur.step = "1";
  blur.title = "背景模糊度";
  const blurValue = element("output", "wallpaper-blur-value");
  blurValue.htmlFor = blur.id;
  blurValue.id = "wallpaper-blur-value";
  function applyBlur(value) {
    const amount = Math.max(0, Math.min(20, Math.round(value)));
    blur.value = String(amount);
    blur.setAttribute("aria-valuetext", `${amount} 像素`);
    blurValue.textContent = `${amount}px`;
    document.documentElement.style.setProperty("--wallpaper-blur", `${amount}px`);
    return amount;
  }
  function blurStorageKey() {
    const suffix = config.backgrounds?.[theme]?.blurKey;
    return `blog.wallpaper.blur.${theme}${suffix ? `.${suffix}` : ""}`;
  }
  function loadThemeBlur() {
    const specific = stored(blurStorageKey());
    const savedBlur = specific ?? (theme === "light" && !config.backgrounds?.[theme]?.blurKey ? stored("blog.wallpaper.blur") : null);
    const fallback = Number(config.backgrounds?.[theme]?.blur ?? 10);
    const parsedBlur = savedBlur === null || !savedBlur.trim() ? fallback : Number(savedBlur);
    applyBlur(Number.isFinite(parsedBlur) ? parsedBlur : fallback);
  }
  loadThemeBlur();
  blur.addEventListener("input", () => save(blurStorageKey(), applyBlur(Number(blur.value))));
  blurRow.append(blur, blurValue);
  fieldset.append(blurLabel, blurRow);
  const effects = document.querySelector("#kira-effects-settings");
  if (effects) panel.insertBefore(fieldset, effects);
  else panel.append(fieldset);
  render();
})();
