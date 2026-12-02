/* Lyric bar behavior adapted from the local Kirameku LyricBar and MusicProvider. */
(() => {
  "use strict";
  const bar = document.querySelector("#lyric-bar");
  const text = document.querySelector("#lyric-bar-text");
  const accessible = document.querySelector("#lyric-bar-accessible");
  const audio = document.querySelector("#audio-player");
  if (!bar || !text || !accessible || !audio) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const configuredQuotes = window.BLOG_CONFIG?.idleQuotes;
  const quotes = [...new Set((Array.isArray(configuredQuotes) ? configuredQuotes : [])
    .filter(value => typeof value === "string" && value.trim())
    .map(value => value.trim()))];
  if (!quotes.length) quotes.push("人生如棋，落子无悔；如箭离弦，永不回头。");
  let saying = quotes[0];
  let currentLyric = "";
  let playing = false;
  let target = "";
  let writer = null;
  bar.dataset.source = "fanren";

  function write(value) {
    if (value === target) return;
    target = value;
    clearInterval(writer);
    writer = null;
    accessible.textContent = value;
    bar.title = value;
    const chars = Array.from(value);
    if (motion.matches || document.hidden) { text.textContent = value; return; }
    text.textContent = "";
    let index = 0;
    writer = setInterval(() => {
      text.textContent = chars.slice(0, ++index).join("");
      if (index >= chars.length) { clearInterval(writer); writer = null; }
    }, 50);
  }

  function render() {
    bar.classList.toggle("is-playing", playing);
    bar.dataset.mode = playing ? "lyrics" : "saying";
    bar.setAttribute("aria-label", playing ? "当前歌词" : "换一句凡人修仙传台词");
    bar.setAttribute("aria-disabled", String(playing));
    write(playing ? currentLyric || "♪ ♪" : saying);
  }

  function refreshSaying() {
    if (playing) return;
    const choices = quotes.filter(value => value !== saying);
    if (!choices.length) return;
    saying = choices[Math.floor(Math.random() * choices.length)];
    render();
  }

  document.addEventListener("blog:music-state", event => {
    playing = Boolean(event.detail?.isPlaying);
    currentLyric = String(event.detail?.currentLyric || "");
    render();
  });
  bar.addEventListener("click", refreshSaying);
  motion.addEventListener?.("change", () => {
    clearInterval(writer); writer = null; text.textContent = target;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { clearInterval(writer); writer = null; text.textContent = target; }
  });
  window.addEventListener("pagehide", () => clearInterval(writer));
  render();
})();
