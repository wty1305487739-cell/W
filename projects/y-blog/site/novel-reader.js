(function () {
  "use strict";

  const KEYS = {
    settings: "fanren-column-demo.reader-settings.v1",
    progress: "fanren-column-demo.reading-progress.v1",
    sort: "fanren-column-demo.bookshelf-sort.v1",
    order: "fanren-column-demo.bookshelf-order.v1"
  };
  const DEFAULT_SETTINGS = { fontSize: 18, lineHeight: 1.8, theme: "paper" };
  const bookCache = new Map();

  function ui() { return window.DemoUI; }
  function e(value) { return ui().e(String(value == null ? "" : value)); }
  function href(route) { return ui().link(route); }
  function readJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch (_) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* Private browsing may disable storage. */ }
  }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function settings() {
    const saved = readJSON(KEYS.settings, {});
    return {
      fontSize: clamp(Number(saved.fontSize) || 18, 12, 32),
      lineHeight: clamp(Number(saved.lineHeight) || 1.8, 1.2, 3),
      theme: ["paper", "jade", "night"].includes(saved.theme) ? saved.theme : "paper"
    };
  }
  function progress() {
    const saved = readJSON(KEYS.progress, {});
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  }
  function bookKey(book) { return String(book.bookUrl || ""); }
  function remember(books) {
    books.forEach(function (book) { if (book && book.bookUrl) bookCache.set(bookKey(book), book); });
    return books;
  }
  function normalizeBooks(value) {
    const books = Array.isArray(value) ? value : value && (value.books || value.list);
    if (!Array.isArray(books)) throw new Error("藏书数据格式不正确，请返回书架重试。");
    return remember(books.filter(function (book) { return book && typeof book === "object" && book.bookUrl; }));
  }
  async function api(method) {
    const args = Array.prototype.slice.call(arguments, 1);
    if (!window.DemoAPI || typeof window.DemoAPI[method] !== "function") {
      throw new Error("阅读服务尚未准备好，请刷新页面。");
    }
    const result = await window.DemoAPI[method].apply(window.DemoAPI, args);
    if (result && typeof result === "object" && result.isSuccess === false) {
      throw new Error(result.errorMsg || result.message || "阅读服务暂时不可用，请稍后重试。");
    }
    return result && typeof result === "object" && Object.prototype.hasOwnProperty.call(result, "data") ? result.data : result;
  }
  function parseRoute(value) {
    const raw = String(value || "novels").replace(/^#/, "").replace(/^\/+/, "");
    const question = raw.indexOf("?");
    const path = (question < 0 ? raw : raw.slice(0, question)).replace(/\/+$/, "");
    const params = new URLSearchParams(question < 0 ? "" : raw.slice(question + 1));
    const pieces = path.split("/");
    let bookUrl = "";
    if (pieces[2]) {
      try { bookUrl = decodeURIComponent(pieces[2]); }
      catch (_) { return { invalid: true }; }
    }
    return { path: path, kind: pieces[1] || "shelf", bookUrl: bookUrl, index: pieces[3], params: params };
  }
  function bookRoute(bookUrl) { return "novels/book/" + encodeURIComponent(bookUrl); }
  function readRoute(bookUrl, index) { return "novels/read/" + encodeURIComponent(bookUrl) + "/" + index; }
  function link(route, label, className) {
    return '<a data-demo-link href="' + e(href(route)) + '" class="' + e(className || "secondary-button") + '">' + e(label) + "</a>";
  }
  function safeCover(book) {
    const value = String(book.customCoverUrl || book.coverUrl || "").trim();
    // The example is entirely local: never request a reader source's remote cover.
    if (!value || /^\/\//.test(value) || /^[a-z][a-z\d+.-]*:/i.test(value)) return "";
    return value;
  }
  function cover(book, extraClass) {
    const image = safeCover(book);
    return '<div class="novel-cover ' + e(extraClass || "") + '">' + (image
      ? '<img src="' + e(image) + '" alt="' + e(book.name || "书籍封面") + '" loading="lazy">'
      : '<span aria-hidden="true">山海藏书</span><strong>' + e(book.name || "无名书卷") + '</strong>') + "</div>";
  }
  function findBook(bookUrl, books) {
    const local = window.DEMO_DATA && Array.isArray(window.DEMO_DATA.books) ? window.DEMO_DATA.books : [];
    remember(local);
    remember(books || []);
    return bookCache.get(bookUrl) || null;
  }
  function resumeIndex(book, chapterCount) {
    const saved = progress()[bookKey(book)];
    const index = saved ? Number(saved.index) : Number(book.durChapterIndex || 0);
    return clamp(Number.isFinite(index) ? Math.floor(index) : 0, 0, Math.max(0, chapterCount - 1));
  }
  function errorHTML(message, route) {
    return '<section class="section-card novel-error" role="alert"><p class="section-eyebrow">藏书阁 · 提示</p><h2>这卷书暂时无法展开</h2><p>' + e(message) + '</p><div class="section-toolbar">' + link(route || "novels", "返回藏书阁") + '<button type="button" class="primary-button" data-action="novel-refresh">重新加载</button></div></section>';
  }
  function searchForm(query) {
    return '<form class="section-toolbar" data-form="novel-search" role="search"><label class="sr-only" for="novel-search-key">搜索书名或作者</label><input id="novel-search-key" name="key" class="section-filter-input" value="' + e(query || "") + '" placeholder="寻一卷好书，搜索书名或作者…" autocomplete="off" maxlength="120"><button type="submit" class="primary-button">寻书</button></form>';
  }
  function card(book) {
    const saved = progress()[bookKey(book)];
    const chapterTitle = saved && saved.chapterTitle ? saved.chapterTitle : book.durChapterTitle;
    return '<article class="novel-card" data-book-key="' + e(bookKey(book)) + '"><a class="novel-card-link" draggable="false" data-demo-link href="' + e(href(bookRoute(bookKey(book)))) + '">' + cover(book) + '<div class="novel-card-info"><p class="section-eyebrow">原创书卷</p><h3>' + e(book.name || "无名书卷") + '</h3><p>' + e(book.author || "佚名") + '</p><p class="muted">' + e(book.intro || "行过山海，记录一路见闻。") + '</p><small>' + (chapterTitle ? "读至：" + e(chapterTitle) : "尚未开启的旅程") + (book.totalChapterNum ? " · 共 " + e(book.totalChapterNum) + " 章" : "") + '</small></div></a><button type="button" class="book-sort-handle" aria-label="移动' + e(book.name) + '，可拖动或用方向键排序" title="拖动书卷排序">⠿</button></article>';
  }
  function sortMode() {
    const mode = readJSON(KEYS.sort, "recent");
    return ["recent", "name", "author", "manual"].includes(mode) ? mode : "recent";
  }
  function orderedBooks(books) {
    const saved = progress();
    const mode = sortMode();
    return books.slice().sort(function (a, b) {
      if (mode === "manual") { const order = readJSON(KEYS.order, []); return (order.includes(bookKey(a)) ? order.indexOf(bookKey(a)) : 10000) - (order.includes(bookKey(b)) ? order.indexOf(bookKey(b)) : 10000); }
      if (mode === "name") return String(a.name || "").localeCompare(String(b.name || ""), "zh-CN");
      if (mode === "author") return String(a.author || "").localeCompare(String(b.author || ""), "zh-CN");
      return Number((saved[bookKey(b)] || {}).updatedAt || 0) - Number((saved[bookKey(a)] || {}).updatedAt || 0);
    });
  }
  async function renderShelf() {
    const books = normalizeBooks(await api("getBookshelf"));
    const mode = sortMode();
    const tabs = [["recent", "最近阅读"], ["name", "按书名"], ["author", "按作者"], ["manual", "自定义排序"]].map(function (item) {
      return '<button type="button" data-action="novel-sort" data-sort="' + item[0] + '" class="' + (mode === item[0] ? "active" : "") + '" aria-pressed="' + String(mode === item[0]) + '">' + item[1] + '</button>';
    }).join("");
    return ui().hero("藏书阁", "一卷山海，一程修行。在文字里，慢慢走过自己的天地。", "NOVEL · 藏书与阅读", '<span><b>' + books.length + '</b> 卷藏书</span><span>阅读进度自动记忆</span>', "") + searchForm("") + '<div class="section-toolbar"><div class="section-tabs" aria-label="书架排序">' + tabs + '</div><p class="muted">阅读记录保存在当前浏览器。</p></div><div class="novel-grid">' + (books.length ? orderedBooks(books).map(card).join("") : '<div class="section-card"><h2>书架暂时空着</h2><p>试着搜索一卷想读的书。</p></div>') + "</div>";
  }
  async function renderSearch(parsed) {
    const key = String(parsed.params.get("key") || "").trim();
    if (!key) return ui().hero("寻书", "以书名或作者为引，寻找下一段旅程。", "NOVEL · 寻书", "", "") + searchForm("") + '<div class="section-card"><p>输入书名或作者后开始搜索。</p></div>';
    const books = normalizeBooks(await api("searchBookMulti", key));
    return link("novels", "← 返回书架", "detail-back") + ui().hero("寻书结果", "与“" + key + "”有关的书卷", "NOVEL · 寻书", '<span><b>' + books.length + '</b> 卷结果</span>', "") + searchForm(key) + '<div class="novel-grid">' + (books.length ? books.map(card).join("") : '<div class="section-card"><h2>山海间暂未寻到</h2><p>试试更短的书名，或换成作者名字。</p></div>') + "</div>";
  }
  async function loadBook(bookUrl) {
    let book = findBook(bookUrl);
    if (!book) {
      const books = normalizeBooks(await api("getBookshelf"));
      book = findBook(bookUrl, books);
    }
    if (!book) throw new Error("这本书不在当前书架中，请从书架重新选择。");
    return book;
  }
  async function chaptersFor(book) {
    const chapters = await api("getChapterList", bookKey(book), book.bookSourceUrl);
    if (!Array.isArray(chapters)) throw new Error("章节目录格式不正确，请稍后重试。");
    return chapters;
  }
  async function renderBook(parsed) {
    if (!parsed.bookUrl) return errorHTML("书卷地址为空，请从藏书阁重新选择。");
    const book = await loadBook(parsed.bookUrl);
    const chapters = await chaptersFor(book);
    const current = resumeIndex(book, chapters.length);
    const saved = progress()[bookKey(book)];
    return link("novels", "← 返回书架", "detail-back") + '<section class="section-card novel-detail">' + cover(book) + '<div><p class="section-eyebrow">藏书阁 · 原创</p><h1>' + e(book.name) + '</h1><p>' + e(book.author || "佚名") + ' · 共 ' + chapters.length + ' 章</p><p class="muted">' + e(book.intro || "展开一卷山海，留下一路见闻。") + '</p><div class="section-toolbar">' + (chapters.length ? link(readRoute(bookKey(book), current), saved || book.durChapterIndex ? "继续阅读" : "开始阅读", "primary-button") : '<span class="muted">暂无章节</span>') + (chapters.length ? '<span class="muted">' + (saved ? "上次读到：" : "首章：") + e((chapters[current] || {}).title || "第 " + (current + 1) + " 章") + '</span>' : "") + '</div></div></section><section class="section-card"><div class="section-toolbar"><h2>卷中目录</h2><span class="muted">' + chapters.length + ' 个章节</span></div><div class="chapter-list">' + chapters.map(function (chapter, index) {
      return '<a data-demo-link class="' + (saved && current === index ? "active" : "") + '" href="' + e(href(readRoute(bookKey(book), index))) + '"><span>' + String(index + 1).padStart(2, "0") + '</span> ' + e(chapter.title || "第 " + (index + 1) + " 章") + (saved && current === index ? '<small> · 读至此处</small>' : "") + '</a>';
    }).join("") + (chapters.length ? "" : '<p class="muted">这卷书还在整理中，稍后再来。</p>') + '</div></section>';
  }
  function readerTools(value) {
    return '<aside class="reader-tools section-card" aria-label="阅读设置"><p class="section-eyebrow">阅读设置</p><div class="section-toolbar"><span>字号 <b data-reader-font-value>' + value.fontSize + '</b></span><button type="button" class="secondary-button" data-action="novel-font" data-step="-1" aria-label="减小字号">A−</button><button type="button" class="secondary-button" data-action="novel-font" data-step="1" aria-label="增大字号">A＋</button></div><div class="section-toolbar"><span>行距 <b data-reader-line-value>' + value.lineHeight.toFixed(1) + '</b></span><button type="button" class="secondary-button" data-action="novel-line" data-step="-0.1" aria-label="减小行距">−</button><button type="button" class="secondary-button" data-action="novel-line" data-step="0.1" aria-label="增大行距">＋</button></div><div class="section-tabs" aria-label="阅读底色">' + [["paper", "纸白"], ["jade", "玉绿"], ["night", "夜色"]].map(function (theme) {
      return '<button type="button" data-action="novel-theme" data-theme="' + theme[0] + '" class="' + (value.theme === theme[0] ? "active" : "") + '" aria-pressed="' + String(value.theme === theme[0]) + '">' + theme[1] + '</button>';
    }).join("") + '</div><button type="button" class="secondary-button" data-action="novel-reset">恢复阅读设置</button><p class="muted">设置和章节进度保存在当前浏览器。</p></aside>';
  }
  async function renderReader(parsed) {
    if (!parsed.bookUrl || !/^\d+$/.test(String(parsed.index))) return errorHTML("章节地址无效，请返回目录重新选择。");
    const book = await loadBook(parsed.bookUrl);
    const chapters = await chaptersFor(book);
    const index = Number(parsed.index);
    if (!Number.isSafeInteger(index) || index < 0 || index >= chapters.length) return errorHTML("这一章不存在，可能已到达书卷末尾。", bookRoute(bookKey(book)));
    const response = await api("getBookContent", bookKey(book), index);
    const text = typeof response === "string" ? response : response && typeof response.content === "string" ? response.content : "";
    if (!text.trim()) throw new Error("这一章正文暂时为空，请返回目录选择其他章节。");
    const chapter = chapters[index];
    const value = settings();
    const saved = progress();
    saved[bookKey(book)] = { index: index, chapterTitle: chapter.title || "第 " + (index + 1) + " 章", updatedAt: Date.now() };
    writeJSON(KEYS.progress, saved);
    let savedOnService = true;
    try { await api("saveBookProgress", bookKey(book), index); } catch (_) { savedOnService = false; }
    const previous = index > 0 ? link(readRoute(bookKey(book), index - 1), "← 上一章") : '<button type="button" class="secondary-button" disabled>已是首章</button>';
    const next = index + 1 < chapters.length ? link(readRoute(bookKey(book), index + 1), "下一章 →") : '<button type="button" class="secondary-button" disabled>已是末章</button>';
    const paragraphs = text.replace(/\r\n?/g, "\n").split(/\n+/).filter(function (line) { return line.trim(); }).map(function (line) { return '<p>' + e(line.trim()) + '</p>'; }).join("");
    return '<div class="section-toolbar">' + link(bookRoute(bookKey(book)), "← 返回目录", "detail-back") + '<span class="muted">' + e(book.name) + ' · ' + (index + 1) + ' / ' + chapters.length + ' 章</span></div><div class="reader-layout">' + readerTools(value) + '<article class="reader-page" data-reader-theme="' + value.theme + '" style="--reader-font:' + value.fontSize + 'px;--reader-line-height:' + value.lineHeight + '"><header><p class="section-eyebrow">' + e(book.name) + '</p><h1>' + e(chapter.title || "第 " + (index + 1) + " 章") + '</h1><p class="muted">' + e(book.author || "佚名") + ' · 原创正文</p></header><div class="reader-content" style="font-size:var(--reader-font);line-height:var(--reader-line-height)">' + paragraphs + '</div><footer><div class="section-toolbar">' + previous + '<span>' + (index + 1) + ' / ' + chapters.length + '</span>' + next + '</div><p class="muted" role="status">' + (savedOnService ? "本章阅读进度已记住，下次可从此继续。" : "进度已保存在当前浏览器。") + '</p></footer></article></div>';
  }
  function applySettings(value) {
    document.querySelectorAll(".reader-page").forEach(function (page) {
      page.dataset.readerTheme = value.theme;
      page.style.setProperty("--reader-font", value.fontSize + "px");
      page.style.setProperty("--reader-line-height", String(value.lineHeight));
    });
    document.querySelectorAll("[data-reader-font-value]").forEach(function (node) { node.textContent = String(value.fontSize); });
    document.querySelectorAll("[data-reader-line-value]").forEach(function (node) { node.textContent = value.lineHeight.toFixed(1); });
    document.querySelectorAll('[data-action="novel-theme"]').forEach(function (button) {
      const active = button.dataset.theme === value.theme;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    writeJSON(KEYS.settings, value);
  }

  window.NovelDemo = {
    render: async function (route) {
      const parsed = parseRoute(route);
      try {
        if (parsed.invalid) return errorHTML("书卷地址编码不完整，请从藏书阁重新选择。");
        if (parsed.kind === "shelf") return await renderShelf();
        if (parsed.kind === "search") return await renderSearch(parsed);
        if (parsed.kind === "book") return await renderBook(parsed);
        if (parsed.kind === "read") return await renderReader(parsed);
        return errorHTML("没有找到这个阅读页面，请返回藏书阁。");
      } catch (error) {
        return errorHTML(error && error.message ? error.message : "书卷加载失败，请重试。", parsed.bookUrl ? bookRoute(parsed.bookUrl) : "novels");
      }
    },
    onClick: async function (action, button) {
      if (typeof action !== "string" || action.indexOf("novel-") !== 0) return false;
      const data = button && button.dataset ? button.dataset : {};
      if (action === "novel-refresh") { await ui().refresh(); return true; }
      if (action === "novel-sort") {
        if (["recent", "name", "author", "manual"].includes(data.sort)) { writeJSON(KEYS.sort, data.sort); await ui().refresh(); }
        return true;
      }
      const value = settings();
      if (action === "novel-font") value.fontSize = clamp(value.fontSize + (Number(data.step) || 0), 12, 32);
      else if (action === "novel-line") value.lineHeight = Math.round(clamp(value.lineHeight + (Number(data.step) || 0), 1.2, 3) * 10) / 10;
      else if (action === "novel-theme") { if (["paper", "jade", "night"].includes(data.theme)) value.theme = data.theme; }
      else if (action === "novel-reset") Object.assign(value, DEFAULT_SETTINGS);
      else return false;
      applySettings(value);
      return true;
    },
    onSubmit: async function (form) {
      if (!form || !(form.id === "novel-search" || (form.dataset && form.dataset.form === "novel-search"))) return false;
      const input = form.querySelector('[name="key"]');
      const key = String(input ? input.value : "").trim().slice(0, 120);
      if (!key) { ui().toast("请输入想找的书名或作者。"); if (input) input.focus(); return true; }
      ui().go("novels/search?key=" + encodeURIComponent(key));
      return true;
    }
  };
})();
