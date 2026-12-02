/* Personal, browser-local dwell time; unrelated to server uptime or the sample API. */
(() => {
  'use strict';
  const output = document.getElementById('cultivation-time');
  if (!output) return;
  const KEY = 'fanren-column-demo.cultivation.v1';
  let fallbackTotal = 0, pending = 0, last = performance.now(), lastCommit = last, storageFailed = false;
  const eligible = () => document.visibilityState === 'visible' && document.hasFocus();
  let active = eligible();

  function storedTotal() {
    if (storageFailed) return fallbackTotal;
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      if (value && Number.isSafeInteger(value.milliseconds) && value.milliseconds >= 0) fallbackTotal = value.milliseconds;
    } catch { /* Time continues for this visit when storage is unavailable. */ }
    return fallbackTotal;
  }
  function account() {
    const now = performance.now();
    // Long system sleeps and suspended timers do not become hours of reading.
    if (active) pending += Math.max(0, Math.min(now - last, 5000));
    last = now;
  }
  function commit() {
    if (pending > 0) {
      const total = Math.floor(storedTotal() + pending);
      fallbackTotal = total;
      pending = 0;
      try { localStorage.setItem(KEY, JSON.stringify({ milliseconds: total })); } catch { storageFailed = true; }
    }
    lastCommit = performance.now();
  }
  function paint() {
    const seconds = Math.floor((storedTotal() + pending) / 1000);
    const days = Math.floor(seconds / 86400), hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor(seconds / 60) % 60, rest = seconds % 60;
    const pad = n => String(n).padStart(2, '0');
    output.textContent = `${days} 天 ${pad(hours)} 时 ${pad(minutes)} 分 ${pad(rest)} 秒`;
    output.setAttribute('datetime', `P${days}DT${hours}H${minutes}M${rest}S`);
  }
  function reconcile() {
    account();
    active = eligible();
    commit();
    paint();
  }
  setInterval(() => {
    account();
    active = eligible();
    if (performance.now() - lastCommit >= 5000) commit();
    paint();
  }, 1000);
  document.addEventListener('visibilitychange', reconcile);
  window.addEventListener('focus', reconcile);
  window.addEventListener('blur', reconcile);
  window.addEventListener('pageshow', reconcile);
  window.addEventListener('pagehide', () => { account(); active = false; commit(); paint(); });
  window.addEventListener('storage', event => { if (event.key === KEY) paint(); });
  paint();
})();
