/* Gnosis — router, chrome, PWA install prompt, PIN lock, init */
const App = (() => {
  const view = () => document.getElementById('view');
  const TITLES = {
    home: 'Home',
    insights: 'Insights',
    journal: 'Journal',
    habits: 'Habits',
    bible: 'Bible Study',
    notes: 'Study Library',
    meetings: 'Meetings & Family Worship',
    ministry: 'Field Ministry',
    events: 'Events',
    songs: 'Song Lab',
    talks: 'Talk Prep',
    settings: 'Settings'
  };
  let deferredInstallPrompt = null;

  function applyTheme() {
    const t = Store.get().meta.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    const icon = t === 'dark' ? Icon('sun') : Icon('moon');
    ['theme-btn', 'theme-btn-desktop'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.innerHTML = icon;
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t === 'dark' ? '#0E1317' : '#F3F5F6';
  }

  function applyFontScale() {
    const fs = Store.get().meta.fontScale || 'normal';
    document.documentElement.dataset.font = fs === 'large' ? 'large' : 'normal';
  }

  function refreshChrome() {
    const m = Store.get().meta;
    const appName = m.appName || 'Gnosis';
    const bn = document.getElementById('brand-name');
    if (bn) bn.textContent = appName;
    document.title = appName + ' — Offline Study & Life Lab';
    const lockBtn = document.getElementById('lock-btn');
    if (lockBtn) {
      lockBtn.innerHTML = Icon('lock');
      lockBtn.hidden = !m.pinHash;
    }
  }

  function closeSidebar() {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
  }

  function toggleSidebar() {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (!sb) return;
    const isOpen = sb.classList.toggle('open');
    if (bd) bd.classList.toggle('open', isOpen);
  }

  function route() {
    const hash = location.hash || '#/home';
    const parts = hash.replace(/^#\//, '').split('/');
    const name = parts[0] || 'home';
    const params = parts.slice(1);
    const v = view();
    v.dataset.q = '';
    v.dataset.cat = '';
    v.dataset.fav = '';
    v.dataset.nb = '';
    v.dataset.pl = '';
    v.dataset.libtab = '';
    v.dataset.ym = '';
    v.dataset.freq = '';

    if (Views[name]) Views[name](v, params);
    else Views.home(v, []);

    document.querySelectorAll('[data-route]').forEach((a) => {
      a.classList.toggle('active', a.dataset.route === name);
    });
    const tb = document.getElementById('topbar-title');
    if (tb) tb.textContent = TITLES[name] || 'Gnosis';
    closeSidebar();
    v.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function updateOnlineBadge() {
    const on = navigator.onLine;
    const badge = document.getElementById('offline-badge');
    if (badge) {
      badge.classList.toggle('off', !on);
      badge.textContent = on ? 'Offline-ready' : 'Offline — working locally';
    }
    const dot = document.getElementById('offline-badge-m');
    if (dot) {
      dot.classList.toggle('off', !on);
      dot.title = on ? 'Online · Offline-ready' : 'Offline · Working locally';
    }
  }

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._h);
    t._h = setTimeout(() => { t.style.opacity = '0'; }, 2100);
  }
  window.toast = toast;

  function toggleTheme() {
    const cur = Store.get().meta.theme === 'dark' ? 'light' : 'dark';
    Store.meta({ theme: cur });
    applyTheme();
  }

  function canPromptInstall() {
    return !!deferredInstallPrompt;
  }

  async function promptInstall() {
    if (!deferredInstallPrompt) return false;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    const btn = document.getElementById('install-btn');
    if (btn) btn.hidden = true;
    if (choice && choice.outcome === 'accepted') toast('Gnosis installed');
    return true;
  }

  /* ---------- Optional local PIN lock ---------- */
  function pinHashFor(pin) {
    return 'h:' + btoa(pin.split('').reverse().join(''));
  }
  function isLocked() {
    return !!(Store.get().meta.pinHash && SafeSession.get('gnosis-unlocked') !== '1');
  }
  function showLock() {
    const overlay = document.getElementById('lock-overlay');
    if (!overlay) return;
    overlay.classList.add('show');
    const input = document.getElementById('lock-pin');
    if (input) { input.value = ''; setTimeout(() => input.focus(), 50); }
  }
  function hideLock() {
    const overlay = document.getElementById('lock-overlay');
    if (overlay) overlay.classList.remove('show');
  }
  function tryUnlock() {
    const input = document.getElementById('lock-pin');
    const pin = (input.value || '').trim();
    if (pinHashFor(pin) === Store.get().meta.pinHash) {
      SafeSession.set('gnosis-unlocked', '1');
      hideLock();
      toast('Welcome back');
      route();
    } else {
      toast('Incorrect PIN — try again');
      input.value = '';
      input.focus();
    }
  }

  function init() {
    applyTheme();
    applyFontScale();
    refreshChrome();
    route();

    window.addEventListener('hashchange', route);

    const sBtn = document.getElementById('search-btn');
    if (sBtn) sBtn.addEventListener('click', Views.openSearch);
    const kbd = document.getElementById('search-kbd');
    if (kbd && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '')) kbd.textContent = '⌘K';
    const sBtnM = document.getElementById('search-btn-m');
    if (sBtnM) sBtnM.addEventListener('click', Views.openSearch);

    ['theme-btn', 'theme-btn-desktop'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', toggleTheme);
    });

    const menuBtn = document.getElementById('menu-btn');
    if (menuBtn) menuBtn.addEventListener('click', toggleSidebar);
    const backdrop = document.getElementById('sidebar-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeSidebar);
    const moreBtn = document.getElementById('more-btn');
    if (moreBtn) moreBtn.addEventListener('click', toggleSidebar);

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        Views.openSearch();
      }
      if (e.key === 'Escape') closeSidebar();
    });

    window.addEventListener('online', updateOnlineBadge);
    window.addEventListener('offline', updateOnlineBadge);
    updateOnlineBadge();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const btn = document.getElementById('install-btn');
      if (btn) {
        btn.hidden = false;
        btn.onclick = promptInstall;
      }
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    /* PIN lock wiring */
    const lockBtn = document.getElementById('lock-btn');
    if (lockBtn) lockBtn.addEventListener('click', () => {
      if (!Store.get().meta.pinHash) { toast('Set a PIN in Settings first'); return; }
      SafeSession.remove('gnosis-unlocked');
      showLock();
    });
    const unlockBtn = document.getElementById('lock-unlock-btn');
    if (unlockBtn) unlockBtn.addEventListener('click', tryUnlock);
    const lockInput = document.getElementById('lock-pin');
    if (lockInput) lockInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });

    if (isLocked()) showLock();

    /* Guided first-run setup — only for a genuinely new workspace */
    const d = Store.get();
    if (!d.meta.onboarded) {
      const hasContent = d.journal.length || d.habits.length || d.notes.length || d.talks.length || d.events.length ||
        d.ministry.logs.length || d.ministry.people.length || d.meetings.midweek.length || d.meetings.weekend.length || d.meetings.family.length;
      if (hasContent) Store.meta({ onboarded: true });
      else SetupWizard.open(() => route());
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  return { applyTheme, applyFontScale, refreshChrome, route, toggleTheme, canPromptInstall, promptInstall, showLock, isLocked };
})();
