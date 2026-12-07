/* Gnosis — views: Talk Prep, Global Search, Settings */

/* ================= TALK PREP ================= */
Views.talks = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.talkEditor(view, null);
  if (id && Store.one('talks', id)) return Views.talkEditor(view, Store.one('talks', id));

  const talks = Store.list('talks').sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Talk Preparation Assistant</h1>
        <p class="page-sub">Structure outlines, illustrations, rehearsal checklists, and practice with a built-in speaker timer.</p>
      </div>
      <a class="btn" href="#/talks/new">🎤 New talk</a>
    </div>
    <div class="list">
      ${talks.length === 0 ? '<div class="empty card"><div class="big">🎤</div><p>No talks or student assignments yet.</p><a class="btn" href="#/talks/new">Prepare your first talk</a></div>' : talks.map((t) => `
        <div class="list-item" data-open="${t.id}">
          <div class="row space-between">
            <span class="li-title">${esc(t.title || 'Untitled assignment')}</span>
            <span class="badge ${t.status === 'ready' ? 'green' : t.status === 'in progress' ? 'amber' : ''}">${esc(t.status || 'draft')}</span>
          </div>
          <div class="li-meta">${esc(t.theme || 'No theme set')}${t.date ? ' · 📅 ' + esc(t.date) : ''}${t.duration ? ' · ⏱ ' + esc(t.duration) + ' min' : ''} · ${(t.outline || []).length} outline sections</div>
        </div>`).join('')}
    </div>`;
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/talks/' + el.dataset.open; }));
};

Views.talkEditor = function (view, talk) {
  let currentTalk = talk;
  const t = talk || {
    title: '',
    theme: '',
    date: '',
    duration: 5,
    outline: [
      { id: Store.uid(), heading: '1. Introduction', points: '' },
      { id: Store.uid(), heading: '2. Main Scriptures & Points', points: '' },
      { id: Store.uid(), heading: '3. Practical Conclusion', points: '' }
    ],
    illustrations: '',
    notes: '',
    checklist: [],
    status: 'draft'
  };
  const outline = (t.outline || []).map((o) => Object.assign({}, o));
  const cl = (t.checklist || []).map((c) => Object.assign({}, c));

  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${talk ? 'Edit talk prep' : 'New talk / assignment'}</h1>
        <select id="t-status" style="width:auto">
          ${['draft', 'in progress', 'ready'].map((s) => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Assignment / Talk title</label><input type="text" id="t-title" value="${esc(t.title)}" placeholder="e.g. Treasures / Bible Reading / Public Talk"></div>
        <div><label>Theme &amp; key scripture</label><input type="text" id="t-theme" value="${esc(t.theme)}" placeholder="Theme or main verse"></div>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Assignment date</label><input type="date" id="t-date" value="${esc(t.date || '')}"></div>
        <div><label>Allotted time (minutes)</label><input type="number" id="t-dur" value="${esc(t.duration || 5)}" min="1" max="120" style="width:100%"></div>
      </div>

      <label>Outline sections</label>
      <div id="t-outline">
        ${outline.map((o, i) => `
          <div class="card" style="padding:13px;margin-bottom:10px;background:var(--bg-soft);box-shadow:none">
            <div class="row" style="gap:8px">
              <input type="text" data-o-head="${i}" value="${esc(o.heading)}" placeholder="Section heading & timing" style="flex:1;background:var(--card)">
              <button class="icon-btn-card" data-o-del="${i}" title="Remove section">🗑</button>
            </div>
            <textarea data-o-points="${i}" placeholder="Key talking points & transitions (one per line)" style="min-height:76px;margin-top:8px;background:var(--card)">${esc(o.points)}</textarea>
          </div>`).join('')}
      </div>
      <button class="btn secondary small" id="t-add-section">+ Add outline section</button>

      <label>Illustrations &amp; real-life examples</label>
      <textarea id="t-ill" placeholder="Visual comparisons, experiences, or object lessons…">${esc(t.illustrations)}</textarea>
      <label>Delivery &amp; counsel notes</label>
      <textarea id="t-notes" placeholder="Warmth, pausing, modulation, eye contact…">${esc(t.notes)}</textarea>

      <label>Rehearsal checklist</label>
      <div class="row"><input type="text" id="t-cl" placeholder="e.g. Practice reading scriptures aloud" style="flex:1"><button class="btn secondary" id="t-cl-add">+ Add</button></div>
      <div class="list mt" id="t-cl-list">
        ${cl.map((c) => `<div class="row" style="gap:8px"><input type="checkbox" data-tcl="${c.id}" ${c.done ? 'checked' : ''} style="width:auto"><span style="flex:1;${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.text)}</span><button class="icon-btn-card" data-tcl-del="${c.id}">🗑</button></div>`).join('')}
      </div>

      <div class="card mt" style="background:var(--bg-soft);box-shadow:none">
        <div class="row space-between">
          <h3 style="margin:0">⏱ Rehearsal timer</h3>
          <span class="small muted" id="t-target-lbl">Target: ${esc(t.duration || 5)}:00</span>
        </div>
        <div class="timer-display" id="t-timer">00:00</div>
        <div class="row" style="justify-content:center">
          <button class="btn" id="t-start">▶ Start</button>
          <button class="btn secondary" id="t-reset">Reset</button>
        </div>
      </div>

      <div class="row mt">
        <button class="btn" id="t-save">💾 Save talk</button>
        <a class="btn secondary" href="#/talks">All talks</a>
        ${talk ? '<button class="btn danger" id="t-del">Delete</button>' : ''}
      </div>
    </div>`;

  function collect() {
    outline.forEach((o, i) => {
      const h = view.querySelector(`[data-o-head="${i}"]`);
      const p = view.querySelector(`[data-o-points="${i}"]`);
      if (h) o.heading = h.value;
      if (p) o.points = p.value;
    });
    return {
      title: view.querySelector('#t-title').value.trim() || 'Untitled talk',
      theme: view.querySelector('#t-theme').value.trim(),
      date: view.querySelector('#t-date').value,
      duration: parseInt(view.querySelector('#t-dur').value, 10) || 5,
      outline,
      illustrations: view.querySelector('#t-ill').value,
      notes: view.querySelector('#t-notes').value,
      checklist: cl,
      status: view.querySelector('#t-status').value
    };
  }
  function persist() {
    const data = collect();
    if (currentTalk) currentTalk = Store.update('talks', currentTalk.id, data);
    else currentTalk = Store.insert('talks', data);
    return currentTalk;
  }
  function rerender() {
    const saved = persist();
    Views.talkEditor(view, saved);
  }

  view.querySelector('#t-add-section').addEventListener('click', () => { outline.push({ id: Store.uid(), heading: '', points: '' }); rerender(); });
  view.querySelectorAll('[data-o-del]').forEach((b) => b.addEventListener('click', () => { outline.splice(parseInt(b.dataset.oDel, 10), 1); rerender(); }));

  const addCl = () => {
    const v = view.querySelector('#t-cl').value.trim();
    if (!v) return;
    cl.push({ id: Store.uid(), text: v, done: false });
    rerender();
  };
  view.querySelector('#t-cl-add').addEventListener('click', addCl);
  view.querySelector('#t-cl').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCl(); } });
  view.querySelectorAll('[data-tcl]').forEach((c) => c.addEventListener('change', () => {
    const it = cl.find((x) => x.id === c.dataset.tcl);
    if (it) it.done = c.checked;
    persist();
    Views.talkEditor(view, currentTalk);
  }));
  view.querySelectorAll('[data-tcl-del]').forEach((b) => b.addEventListener('click', () => {
    const i = cl.findIndex((x) => x.id === b.dataset.tclDel);
    if (i >= 0) cl.splice(i, 1);
    rerender();
  }));

  /* practice timer */
  let secs = 0;
  let iv = null;
  const disp = view.querySelector('#t-timer');
  const tick = () => {
    secs++;
    const durSecs = (parseInt(view.querySelector('#t-dur').value, 10) || 5) * 60;
    disp.textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
    disp.style.color = secs > durSecs ? 'var(--red)' : '';
  };
  view.querySelector('#t-dur').addEventListener('input', (e) => {
    const lbl = view.querySelector('#t-target-lbl');
    if (lbl) lbl.textContent = 'Target: ' + (parseInt(e.target.value, 10) || 5) + ':00';
  });
  view.querySelector('#t-start').addEventListener('click', (e) => {
    if (iv) { clearInterval(iv); iv = null; e.target.textContent = '▶ Resume'; return; }
    iv = setInterval(tick, 1000);
    e.target.textContent = '⏸ Pause';
  });
  view.querySelector('#t-reset').addEventListener('click', () => {
    clearInterval(iv);
    iv = null;
    secs = 0;
    disp.textContent = '00:00';
    disp.style.color = '';
    view.querySelector('#t-start').textContent = '▶ Start';
  });

  view.querySelector('#t-save').addEventListener('click', () => {
    clearInterval(iv);
    persist();
    toast('Talk saved ✓');
    location.hash = '#/talks';
  });
  const del = view.querySelector('#t-del');
  if (del) del.addEventListener('click', () => {
    clearInterval(iv);
    if (confirm('Delete this talk prep?')) { Store.remove('talks', currentTalk.id); location.hash = '#/talks'; }
  });
};

/* ================= GLOBAL SEARCH ================= */
Views.openSearch = function () {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-overlay" id="ov">
      <div class="modal" role="dialog" aria-label="Global search">
        <div class="modal-search-bar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="search-input" placeholder="Search journal, Bible notes, habits, notebooks, events, songs, talks…">
          <kbd>ESC</kbd>
        </div>
        <div class="modal-results" id="search-results"></div>
      </div>
    </div>`;
  const input = root.querySelector('#search-input');
  const results = root.querySelector('#search-results');
  const close = () => { root.innerHTML = ''; };
  const render = () => {
    const hits = Store.search(input.value);
    results.innerHTML = input.value.trim() === ''
      ? '<p class="muted small" style="padding:12px">Type anything to search across your entire offline workspace.</p>'
      : hits.length === 0
        ? '<p class="muted small" style="padding:12px">No matching items found.</p>'
        : hits.map((h) => `<button class="result-item" data-go="${h.route}"><span class="badge soft-amber">${esc(h.label)}</span> <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(h.title)}</span></button>`).join('');
    results.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
      location.hash = b.dataset.go;
      close();
    }));
  };
  input.addEventListener('input', render);
  root.querySelector('#ov').addEventListener('click', (e) => { if (e.target.id === 'ov') close(); });
  document.addEventListener('keydown', function escH(e) {
    if (e.key === 'Escape') {
      close();
      document.removeEventListener('keydown', escH);
    }
  });
  input.focus();
  render();
};

/* ================= SETTINGS ================= */
Views.settings = function (view) {
  const m = Store.get().meta;
  const canInstall = App.canPromptInstall && App.canPromptInstall();
  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Settings &amp; Data Control</h1>
        <p class="page-sub">Personalise Gnosis, install it as an offline app, or export/restore backups.</p>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card form-card">
        <h3>✨ Personalise</h3>
        <label>Workspace / App title</label>
        <input type="text" id="set-appname" value="${esc(m.appName || 'Gnosis')}">
        <label>Your name (for dashboard greetings)</label>
        <input type="text" id="set-username" value="${esc(m.userName || '')}" placeholder="e.g. Babs">
        <label>Appearance</label>
        <div class="chips">
          <button class="chip ${m.theme !== 'dark' ? 'active' : ''}" data-theme-opt="light">☀ Warm Light</button>
          <button class="chip ${m.theme === 'dark' ? 'active' : ''}" data-theme-opt="dark">🌙 Calm Dark</button>
        </div>
        <div class="row mt"><button class="btn" id="set-save">💾 Save preferences</button></div>
      </div>

      <div class="card">
        <h3>📲 Offline App &amp; Portable Backups</h3>
        <p class="small" id="sw-status">Checking offline cache…</p>
        <p class="small muted">Gnosis is an installable Progressive Web App (PWA). After the first visit on GitHub Pages or localhost, every screen works <strong>100% offline</strong> with zero servers or tracking.</p>
        ${canInstall ? '<div class="row mt"><button class="btn" id="set-install">📲 Install Gnosis on this device</button></div>' : ''}
        <div class="row mt">
          <button class="btn secondary" id="export">⬇ Export JSON backup</button>
          <label class="btn secondary" for="import" style="margin:0">⬆ Restore JSON<input type="file" id="import" accept="application/json" style="display:none"></label>
        </div>
        <hr>
        <h3>🧪 Demo &amp; Reset</h3>
        <p class="small muted">Testing the app? Load sample data at any time, or wipe local storage cleanly.</p>
        <div class="row mt">
          <button class="btn secondary small" id="seed-again">✨ Load sample data</button>
          <button class="btn danger small" id="wipe">🗑 Erase all device data</button>
        </div>
      </div>

      <div class="card">
        <h3>🛡 Privacy &amp; Architecture</h3>
        <p class="small muted">Gnosis stores your journal, habits, notebooks, events, Bible study notes, and talk outlines strictly inside your browser's local storage and IndexedDB. There are no accounts, no analytics, and no ads. Export a JSON backup periodically to keep a copy safe across devices.</p>
      </div>
    </div>`;

  view.querySelector('#set-save').addEventListener('click', () => {
    Store.meta({
      appName: view.querySelector('#set-appname').value.trim() || 'Gnosis',
      userName: view.querySelector('#set-username').value.trim()
    });
    toast('Preferences saved ✓');
    App.refreshChrome();
  });

  view.querySelectorAll('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => {
    const th = b.dataset.themeOpt;
    Store.meta({ theme: th });
    App.applyTheme();
    Views.settings(view);
    toast('Theme set to ' + th);
  }));

  const instBtn = view.querySelector('#set-install');
  if (instBtn) instBtn.addEventListener('click', () => App.promptInstall());

  view.querySelector('#export').addEventListener('click', () => {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gnosis-backup-' + Store.todayKey() + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Backup downloaded ⬇');
  });

  view.querySelector('#import').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        Store.importJSON(r.result);
        toast('Backup restored ✓');
        App.applyTheme();
        App.refreshChrome();
        location.hash = '#/home';
      } catch (err) {
        alert('That file could not be imported as a valid Gnosis JSON backup.');
      }
    };
    r.readAsText(f);
  });

  view.querySelector('#seed-again').addEventListener('click', () => {
    if (confirm('Load sample entries, habits, Bible notes, events, and talk outline into your workspace?')) {
      Store.seedDemo();
      toast('Sample workspace loaded ✨');
      location.hash = '#/home';
    }
  });

  view.querySelector('#wipe').addEventListener('click', () => {
    if (confirm('Erase ALL data stored in Gnosis on this device? Export a JSON backup first if you want to keep anything!')) {
      Store.wipe();
      toast('Workspace cleared');
      location.hash = '#/home';
    }
  });

  const el = view.querySelector('#sw-status');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration().then((reg) => {
      el.innerHTML = reg
        ? '✅ <strong>Offline mode active</strong> — app shell &amp; assets are cached on this device.'
        : '⏳ Offline cache will activate automatically when served over HTTPS (GitHub Pages) or localhost.';
    });
  } else {
    el.textContent = '⚠ Service workers are not supported in this browser.';
  }
};
