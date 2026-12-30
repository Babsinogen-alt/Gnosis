/* Gnosis — router, chrome, PWA install prompt, PIN lock, reminders loop, init */
const App = (() => {
  const VERSION = '2.9';
  const AUTO_LOCK_MS = 5 * 60000;
  const view = () => document.getElementById('view');
  const TITLES = {
    home: 'Home',
    insights: 'Insights',
    review: 'Weekly Review',
    journal: 'Blessings',
    habits: 'Habits',
    notebook: 'Notebook',
    reminders: 'Reminders',
    bible: 'Bible Study',
    drill: 'Bible Drill',
    meetings: 'Meetings & Family Worship',
    ministry: 'Field Ministry',
    events: 'Events',
    songs: 'Song Lab',
    talks: 'Talk Prep',
    settings: 'Settings'
  };
  /* the phone bar has room for a shorter name */
  const SHORT_TITLES = { meetings: 'Meetings', ministry: 'Field Ministry' };
  /* each part of the app has its own colour (see the colour system in css/styles.css) */
  const HUES = {
    home: 'gold', insights: 'terra', review: 'green', journal: 'terra', habits: 'green', notebook: 'gold',
    reminders: 'yellow', meetings: 'terra', ministry: 'green', bible: 'gold', talks: 'yellow', events: 'green',
    drill: 'green', songs: 'gold', settings: 'brand'
  };
  const GROUPS = {
    insights: 'Overview', review: 'Overview', journal: 'Personal', habits: 'Personal', notebook: 'Personal',
    reminders: 'Personal', meetings: 'Congregation', ministry: 'Congregation', bible: 'Study', talks: 'Study',
    drill: 'Study', events: 'Library', songs: 'Library', settings: 'Library'
  };
  /* the main colour: terracotta (default), warm gold, yellow or light green */
  const PALETTES = ['terra', 'gold', 'yellow', 'green'];
  let deferredInstallPrompt = null;
  let hiddenAt = 0;
  let reloadOnUpdate = false;

  function applyPalette() {
    const p = Store.get().meta.palette;
    document.documentElement.dataset.palette = PALETTES.includes(p) ? p : 'terra';
  }

  function applyTheme() {
    const t = Store.get().meta.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    applyPalette();
    const icon = t === 'dark' ? Icon('sun') : Icon('moon');
    ['theme-btn', 'theme-btn-desktop'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.innerHTML = icon;
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const canvasColor = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      if (canvasColor) meta.content = canvasColor;
    }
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
    const tn = document.getElementById('topbar-name');
    if (tn) tn.textContent = appName;
    document.title = appName + ' — Offline Study & Life Lab';
    const lockBtn = document.getElementById('lock-btn');
    if (lockBtn) {
      lockBtn.innerHTML = Icon('lock');
      lockBtn.hidden = !m.pinHash;
    }
    refreshBell();
  }

  /* Bell shows how many reminders are due right now. */
  function refreshBell() {
    const n = typeof Reminders === 'undefined' ? 0 : Reminders.dueNow().length;
    ['bell-btn', 'bell-btn-m'].forEach((id) => {
      const b = document.getElementById(id);
      if (!b) return;
      b.innerHTML = Icon('bell') + (n ? `<span class="bell-dot">${n > 9 ? '9+' : n}</span>` : '');
      b.setAttribute('aria-label', n ? n + ' reminder' + (n === 1 ? '' : 's') + ' due' : 'Reminders');
      b.title = n ? n + ' due — open reminders' : 'Reminders';
    });
    const nb = document.getElementById('rem-nav-badge');
    if (nb) {
      nb.textContent = n ? String(n) : '';
      nb.hidden = !n;
    }
  }

  /* The sidebar list can be taller than the window: fade its bottom edge while more links wait below. */
  function updateNavFade() {
    const nav = document.getElementById('nav');
    if (!nav) return;
    nav.classList.toggle('has-more', nav.scrollHeight - nav.scrollTop - nav.clientHeight > 6);
  }

  /* Keep the open page's link in view when the sidebar list is taller than the window. */
  function revealActiveNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;
    const act = nav.querySelector('.nav-link.active');
    const n = nav.getBoundingClientRect();
    if (act && n.height > 0) {
      const r = act.getBoundingClientRect();
      if (r.top < n.top + 10) nav.scrollTop -= n.top + 10 - r.top;
      else if (r.bottom > n.bottom - 10) nav.scrollTop += r.bottom - (n.bottom - 10);
    }
    updateNavFade();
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
    if (isOpen) revealActiveNav();
  }

  function route() {
    const hash = location.hash || '#/home';
    const parts = hash.replace(/^#\//, '').split('/');
    const raw = parts[0] || 'home';
    const name = raw === 'notes' ? 'notebook' : raw; // #/notes/… is the older address for the Notebook
    const params = parts.slice(1);
    const v = view();
    ['q', 'cat', 'fav', 'sel', 'pl', 'ym', 'freq', 'rdone', 'mwtab'].forEach((k) => { v.dataset[k] = ''; });
    v.dataset.libtab = '';

    if (Views[name]) Views[name](v, params);
    else Views.home(v, []);

    v.dataset.hue = HUES[name] || 'brand';
    if (GROUPS[name]) v.dataset.group = GROUPS[name];
    else delete v.dataset.group;

    document.querySelectorAll('[data-route]').forEach((a) => {
      const on = a.dataset.route === name;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    /* the browser tab and history show where you are */
    const appName = Store.get().meta.appName || 'Gnosis';
    document.title = name === 'home' || !TITLES[name] ? appName + ' — Offline Study & Life Lab' : TITLES[name] + ' — ' + appName;
    const tb = document.getElementById('topbar-title');
    if (tb) {
      const full = TITLES[name] || 'Gnosis';
      const f = tb.querySelector('.tb-full'), s = tb.querySelector('.tb-short');
      if (f && s) { f.textContent = full; s.textContent = SHORT_TITLES[name] || full; }
      else tb.textContent = full;
    }
    closeSidebar();
    revealActiveNav();
    v.scrollTop = 0;
    window.scrollTo(0, 0);
    if (typeof UI !== 'undefined') UI.enhance(v);
    if (typeof Reminders !== 'undefined') {
      Reminders.check();
      refreshBell();
    }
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

  /* Toast with an optional action button (Undo, Open). */
  function toast(msg, action) {
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    if (action && action.label) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast-action';
      b.textContent = action.label;
      b.addEventListener('click', () => {
        clearTimeout(t._h);
        t.style.opacity = '0';
        t.classList.remove('with-action');
        action.run();
      });
      t.appendChild(b);
      t.classList.add('with-action');
    } else {
      t.classList.remove('with-action');
    }
    t.style.opacity = '1';
    clearTimeout(t._h);
    t._h = setTimeout(() => { t.style.opacity = '0'; }, action ? 6500 : 2100);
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
  function setLockedInert(locked) {
    ['app', 'tabbar', 'sidebar-backdrop', 'update-banner', 'modal-root', 'print-root'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.inert = locked;
    });
    const skip = document.querySelector('.skip-link');
    if (skip) skip.inert = locked;
  }
  function showLock() {
    const overlay = document.getElementById('lock-overlay');
    if (!overlay) return;
    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden', 'false');
    setLockedInert(true);
    const input = document.getElementById('lock-pin');
    if (input) { input.value = ''; setTimeout(() => input.focus(), 50); }
  }
  function hideLock() {
    const overlay = document.getElementById('lock-overlay');
    if (overlay) {
      overlay.classList.remove('show');
      overlay.setAttribute('aria-hidden', 'true');
    }
    setLockedInert(false);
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

  /* ---------- New version available ---------- */
  function showUpdate(reg) {
    const el = document.getElementById('update-banner');
    if (!el || !el.hidden) return;
    el.innerHTML = `${Icon('refresh')}<span>A new version of Gnosis is ready.</span><button class="btn small" id="update-reload">Reload</button>`;
    el.hidden = false;
    el.querySelector('#update-reload').addEventListener('click', () => {
      reloadOnUpdate = true;
      const waiting = reg && reg.waiting;
      if (waiting && waiting.postMessage) waiting.postMessage({ type: 'SKIP_WAITING' });
      else location.reload();
    });
  }

  /* ---------- What is new (shown once after an update) ---------- */
  function showWhatsNew() {
    const root = document.getElementById('modal-root');
    const done = () => { Store.meta({ seenVersion: VERSION }); root.innerHTML = ''; };
    root.innerHTML = `
      <div class="modal-overlay" id="wn-ov">
        <div class="modal" role="dialog" aria-modal="true" aria-label="What is new in Gnosis">
          <div class="modal-head">
            <h2>${Icon('sparkles')} What is new</h2>
            <button class="icon-btn" id="wn-close" aria-label="Close">${Icon('x')}</button>
          </div>
          <div class="modal-results whatsnew">
            <div class="wn-item">${Icon('target')}<div><strong>Bible Drill explanations</strong><span>Practice now explains the evidence for the correct answer and why each alternative is not the best answer; the timed review uses the same explanations.</span></div></div>
            <div class="wn-item">${Icon('sparkles')}<div><strong>Theme refinements</strong><span>Updated color tokens and theme surfaces provide a more consistent appearance across light and dark modes.</span></div></div>
            <div class="wn-item">${Icon('lock')}<div><strong>Clearer PIN-lock behavior</strong><span>The optional PIN is a casual screen lock, not encryption. The lock now declares its dialog semantics and contains keyboard focus while active.</span></div></div>
            <div class="wn-item">${Icon('calendar')}<div><strong>More reliable monthly reminders</strong><span>Repeating reminders keep their chosen day where possible and use the last day of shorter months when needed.</span></div></div>
            <div class="wn-item">${Icon('shield')}<div><strong>Safer offline updates and links</strong><span>Gnosis only retires its own service-worker caches, and song reference links are limited to valid HTTP and HTTPS URLs.</span></div></div>
          </div>
          <div class="modal-foot">
            <span class="spacer"></span>
            <button class="btn" id="wn-ok">Got it</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#wn-ok').addEventListener('click', done);
    root.querySelector('#wn-close').addEventListener('click', done);
    root.querySelector('#wn-ov').addEventListener('click', (e) => { if (e.target.id === 'wn-ov') done(); });
    root.querySelector('#wn-ok').focus();
  }

  const isTyping = (el) => !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

  function init() {
    applyTheme();
    applyFontScale();
    refreshChrome();
    route();

    window.addEventListener('hashchange', route);
    const nav = document.getElementById('nav');
    if (nav) {
      nav.addEventListener('scroll', updateNavFade, { passive: true });
      window.addEventListener('resize', revealActiveNav, { passive: true });
    }

    const sBtn = document.getElementById('search-btn');
    if (sBtn) sBtn.addEventListener('click', Views.openSearch);
    const kbd = document.getElementById('search-kbd');
    if (kbd && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '')) kbd.textContent = '⌘K';
    const sBtnM = document.getElementById('search-btn-m');
    if (sBtnM) sBtnM.addEventListener('click', Views.openSearch);

    ['capture-btn', 'capture-btn-m'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => Capture.open());
    });
    ['bell-btn', 'bell-btn-m'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => Reminders.openCentre());
    });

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

    /* Keep the optional screen lock perceivable and keyboard-contained; it is a convenience
       barrier, not a security boundary (browser storage is not encrypted). */
    document.addEventListener('keydown', (e) => {
      if (!isLocked()) return;
      const overlay = document.getElementById('lock-overlay');
      if (e.key === 'Tab') {
        const focusable = overlay ? Array.from(overlay.querySelectorAll('input:not([disabled]), button:not([disabled])')) : [];
        if (!focusable.length) { e.preventDefault(); return; }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || !overlay.contains(document.activeElement))) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !overlay.contains(document.activeElement))) {
          e.preventDefault(); first.focus();
        }
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return; }
      const target = e.target;
      if (overlay && overlay.contains(target) && /^(INPUT|BUTTON)$/.test(target.tagName)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);

    document.addEventListener('keydown', (e) => {
      if (isLocked()) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        Views.openSearch();
        return;
      }
      if (e.key === 'Escape') { closeSidebar(); return; }
      if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(e.target) && !document.getElementById('modal-root').firstChild) {
        e.preventDefault();
        Capture.open();
      }
    });

    /* Enter / Space activate card rows that are built from divs */
    const v = view();
    v.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"]')) {
        e.preventDefault();
        e.target.click();
      }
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
      /* true when this page was opened under an earlier version, so a controller change means “updated” */
      const hadController = !!navigator.serviceWorker.controller;
      const busy = () => {
        const a = document.activeElement;
        const typing = !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|file|range|color)$/.test(a.type)) || a.isContentEditable);
        return typing || !!document.querySelector('.modal-overlay, .lock-overlay.show, #t-timer, #m-live-disp, #dr-timer');
      };
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        if (!reg) return;
        /* Force a fresh update check on launch; an old offline app-shell cache must not linger. */
        const checkWorkerUpdate = () => {
          if (navigator.onLine && typeof reg.update === 'function') reg.update().catch(() => {});
        };
        checkWorkerUpdate();
        window.addEventListener('online', checkWorkerUpdate);
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) checkWorkerUpdate();
        });
        if (reg.waiting) showUpdate(reg);
        if (reg.addEventListener) {
          reg.addEventListener('updatefound', () => {
            const sw = reg.installing;
            if (!sw || !sw.addEventListener) return;
            sw.addEventListener('statechange', () => {
              if (sw.state === 'installed' && navigator.serviceWorker.controller) showUpdate(reg);
            });
          });
        }
      }).catch(() => {});
      if (navigator.serviceWorker.addEventListener) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (reloadOnUpdate) { location.reload(); return; }
          /* a new version has taken over: refresh by itself, unless the reader is typing or a timer is running */
          if (hadController && !busy()) location.reload();
          else if (hadController) showUpdate(null);
        });
        navigator.serviceWorker.addEventListener('message', (e) => {
          if (e.data && e.data.type === 'OPEN_ROUTE') location.hash = e.data.route || '#/reminders';
        });
      }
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

    /* Reminders: check while open, on return to the tab, and lock after a long absence */
    setInterval(() => Reminders.check(), 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { hiddenAt = Date.now(); return; }
      Reminders.check();
      if (hiddenAt && Store.get().meta.pinHash && !isLocked() && Date.now() - hiddenAt > AUTO_LOCK_MS) {
        SafeSession.remove('gnosis-unlocked');
        showLock();
      }
      hiddenAt = 0;
    });

    /* Daily safety snapshot (kept on this device) */
    Promise.resolve().then(() => Store.autoSnapshot()).catch(() => {});

    /* Guided first-run setup — only for a genuinely new workspace */
    const d = Store.get();
    const hasContent = !!(d.journal.length || d.habits.length || d.notes.length || d.talks.length || d.events.length ||
      d.ministry.logs.length || d.ministry.people.length || d.meetings.midweek.length || d.meetings.weekend.length || d.meetings.family.length);
    if (!d.meta.onboarded) {
      if (hasContent) Store.meta({ onboarded: true });
      else SetupWizard.open(() => route());
    }
    if (d.meta.onboarded && d.meta.seenVersion !== VERSION) {
      /* returning users see what changed once; a brand-new workspace does not need it */
      if (d.meta.seenVersion || hasContent) showWhatsNew();
      else Store.meta({ seenVersion: VERSION });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  return { applyTheme, applyPalette, applyFontScale, refreshChrome, refreshBell, route, toggleTheme, canPromptInstall, promptInstall, showLock, isLocked, PALETTES };
})();
