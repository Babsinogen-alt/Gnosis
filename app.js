/* Gnosis — router, chrome, init */
const App = (() => {
  const view = () => document.getElementById('view');
  const TITLES = { home: 'Home', journal: 'Journal', habits: 'Habits', notes: 'Notes', events: 'Events', bible: 'Bible study', songs: 'Songs', talks: 'Talk prep', settings: 'Settings' };

  function applyTheme() {
    const t = Store.get().meta.theme || 'light';
    document.documentElement.dataset.theme = t;
    const btn = document.getElementById('theme-btn');
    if (btn) btn.textContent = t === 'dark' ? '☀' : '🌙';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t === 'dark' ? '#1e1c18' : '#f7f3ea';
  }

  function refreshChrome() {
    const m = Store.get().meta;
    const bn = document.getElementById('brand-name');
    if (bn) bn.textContent = m.appName || 'Gnosis';
    document.title = (m.appName || 'Gnosis');
  }

  function route() {
    const hash = location.hash || '#/home';
    const parts = hash.replace(/^#\//, '').split('/');
    const name = parts[0] || 'home';
    const params = parts.slice(1);
    const v = view();
    v.dataset.q = ''; v.dataset.cat = ''; v.dataset.fav = ''; v.dataset.nb = ''; v.dataset.pl = '';
    if (name === 'journal') { v.dataset.cat = ''; }
    if (Views[name]) Views[name](v, params);
    else Views.home(v, []);
    // nav active state
    document.querySelectorAll('[data-route]').forEach((a) => a.classList.toggle('active', a.dataset.route === name));
    const tb = document.getElementById('topbar-title');
    if (tb) tb.textContent = TITLES[name] || 'Gnosis';
    v.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function updateOnlineBadge() {
    const on = navigator.onLine;
    document.querySelectorAll('.offline-badge').forEach((b) => {
      b.classList.toggle('off', !on);
      b.textContent = on ? '● online' : '● offline — fully working';
    });
  }

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = '0'; }, 1800);
  }
  window.toast = toast;

  function init() {
    applyTheme(); refreshChrome();
    route();
    window.addEventListener('hashchange', route);
    document.getElementById('search-btn').addEventListener('click', Views.openSearch);
    document.getElementById('theme-btn').addEventListener('click', () => {
      const cur = Store.get().meta.theme === 'dark' ? 'light' : 'dark';
      Store.meta({ theme: cur }); applyTheme();
    });
    document.getElementById('menu-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });
    document.querySelectorAll('#sidebar .nav-link').forEach((a) => a.addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
    }));
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); Views.openSearch(); }
    });
    window.addEventListener('online', updateOnlineBadge);
    window.addEventListener('offline', updateOnlineBadge);
    updateOnlineBadge();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  return { applyTheme, refreshChrome };
})();
