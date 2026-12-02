(function () {
  'use strict';
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let active = null, serial = 0;
  function info(label, text) {
    return '<button type="button" class="context-info" data-context-help="'+escape(text)+'" aria-label="'+escape(label)+'" aria-expanded="false"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 11v6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/></svg></button>';
  }
  function close() {
    if (!active) return;
    active.button.setAttribute('aria-expanded', 'false');
    active.button.removeAttribute('aria-describedby');
    active.tip.remove(); active = null;
  }
  function position() {
    if (!active) return;
    if (!active.button.isConnected) { close(); return; }
    const r = active.button.getBoundingClientRect(), tip = active.tip;
    tip.style.width = Math.min(300, innerWidth - 32) + 'px';
    tip.style.left = Math.max(16, Math.min(r.right - tip.offsetWidth, innerWidth - tip.offsetWidth - 16)) + 'px';
    tip.style.top = Math.max(12, r.bottom + tip.offsetHeight + 20 > innerHeight ? r.top - tip.offsetHeight - 8 : r.bottom + 8) + 'px';
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-context-help]');
    if (!button) { if (!active?.tip.contains(e.target)) close(); return; }
    if (active?.button === button) { close(); return; }
    close();
    const tip = document.createElement('div'); tip.className = 'context-tooltip';
    tip.id = 'context-help-' + (++serial); tip.setAttribute('role', 'tooltip');
    tip.textContent = button.dataset.contextHelp;
    (button.closest('dialog[open]') || document.body).append(tip);
    button.setAttribute('aria-expanded', 'true'); button.setAttribute('aria-describedby', tip.id);
    active = {button, tip}; position();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && active) { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  document.addEventListener('focusin', e => { if (active && e.target !== active.button) close(); });
  document.addEventListener('close', close, true);
  addEventListener('hashchange', close); addEventListener('resize', position);
  document.addEventListener('scroll', close, true);
  window.ClarityUI = {info};
}());
