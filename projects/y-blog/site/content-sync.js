/* Published content from the local blog service. Owner tools use the same store. */
(() => {
  'use strict';
  const data = window.DEMO_DATA;
  const config = window.BLOG_CONFIG;
  const collections = ['posts','categories','tags','comments','messages','chatters','chatterComments','bookmarks','projects','friends','albums','photos','books'];
  let pending = null, checkedAt = 0, revision = null, error = null;
  // Bundled content is the first-run seed, never a fallback for unpublished items.
  for (const key of collections) data[key] = [];
  data.chapters = {}; data.about = '';

  function apply(next) {
    if (!next || !Number.isInteger(next.revision) || collections.some(key => !Array.isArray(next[key])) || !next.chapters || typeof next.chapters !== 'object') {
      throw new Error('博客内容格式不正确，请稍后重试。');
    }
    const changed = revision !== next.revision;
    if (!changed) {checkedAt = Date.now(); error = null; return false;}
    for (const key of collections) data[key] = next[key];
    data.chapters = next.chapters;
    data.about = String(next.about || '');
    data.siteConfig = next.settings || {};
    const settings = next.settings || {};
    if (typeof settings.siteName === 'string' && settings.siteName.trim()) config.siteName = settings.siteName;
    const brand = document.getElementById('brand-name');
    if (brand) brand.textContent = config.siteName;
    const description = document.querySelector('meta[name="description"]');
    if (description && typeof settings.description === 'string') description.content = settings.description;
    const footer = document.querySelector('.footer-quote');
    if (footer && typeof settings.footer === 'string') footer.textContent = settings.footer;
    revision = next.revision; checkedAt = Date.now(); error = null;
    return changed;
  }

  async function refresh({maxAge = 5000} = {}) {
    if (!error && checkedAt && Date.now() - checkedAt < maxAge) return false;
    if (pending) return pending;
    pending = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch('/api/content', {credentials:'same-origin',cache:'no-store',signal:controller.signal});
        if (!response.ok) throw new Error('博客内容暂时无法读取，请稍后重试。');
        return apply(await response.json());
      } catch (reason) {
        error = reason.name === 'AbortError' ? new Error('读取博客内容超时，请重试。') : reason;
        throw error;
      } finally { clearTimeout(timeout); pending = null; }
    })();
    return pending;
  }

  const service = window.BlogContent = {refresh,get revision(){return revision;},get error(){return error;}};
  service.ready = refresh().then(() => true, () => false);
  function ownerEntry() {
    const entry = document.getElementById('admin-entry');
    if (entry) entry.hidden = window.BlogAccount?.state?.profile?.isOwner !== true;
  }
  document.addEventListener('blog:account-update', ownerEntry);
  ownerEntry();

  let updating = false;
  function hasDraftInput() {
    return [...document.querySelectorAll('#panel-content form textarea, #panel-content form input:not([type="hidden"])')].some(input => input.value !== input.defaultValue);
  }
  async function updateVisible() {
    // Do not replace a comment or reply that the visitor has not sent yet.
    if (document.hidden || updating || !window.DemoUI || hasDraftInput()) return;
    updating = true;
    try { if (await refresh({maxAge:0})) window.DemoUI.refresh(); }
    catch { /* The current view remains usable. Navigation offers a visible retry. */ }
    finally { updating = false; }
  }
  window.addEventListener('focus', updateVisible);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) updateVisible();});
  window.addEventListener('storage', event => {if (event.key === 'fanren.blog.content-revision') updateVisible();});
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-content-retry]')) return;
    checkedAt = 0;
    window.DemoUI?.refresh();
  });
})();
