/* My Joy Lab — views: Talks, Search, Settings */

/* ================= TALK PREP ================= */
Views.talks = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.talkEditor(view, null);
  if (id && Store.one('talks', id)) return Views.talkEditor(view, Store.one('talks', id));
  const talks = Store.list('talks').sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  view.innerHTML = `
    <div class="row space-between">
      <div><h1 class="page-title">Talk prep</h1><p class="page-sub">Outline, illustrations, checklist and a practice timer for each assignment.</p></div>
      <a class="btn" href="#/talks/new">🎤 New talk</a>
    </div>
    <div class="list">
      ${talks.length === 0 ? '<div class="empty card"><div class="big">🎤</div><p>No assignments yet.</p><a class="btn" href="#/talks/new">Prepare your first talk</a></div>' : talks.map((t) => `
        <div class="list-item" data-open="${t.id}">
          <div class="row space-between"><span class="li-title">${esc(t.title || 'Untitled talk')}</span>
          <span class="badge ${t.status === 'ready' ? 'green' : t.status === 'in progress' ? 'amber' : ''}">${esc(t.status || 'draft')}</span></div>
          <div class="li-meta">${esc(t.theme || '')}${t.date ? ' · ' + esc(t.date) : ''}${t.duration ? ' · ' + esc(t.duration) + ' min' : ''} · ${(t.outline || []).length} sections</div>
        </div>`).join('')}
    </div>`;
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/talks/' + el.dataset.open; }));
};

Views.talkEditor = function (view, talk) {
  const t = talk || { title: '', theme: '', date: '', duration: 10, outline: [{ id: Store.uid(), heading: 'Main points', points: '' }], illustrations: '', notes: '', checklist: [], status: 'draft' };
  const outline = t.outline;
  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${talk ? 'Edit talk' : 'New talk / assignment'}</h1>
        <select id="t-status" style="width:auto">
          ${['draft', 'in progress', 'ready'].map((s) => `<option ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Title</label><input type="text" id="t-title" value="${esc(t.title)}" placeholder="e.g. Weekly assignment"></div>
        <div><label>Theme</label><input type="text" id="t-theme" value="${esc(t.theme)}" placeholder="Theme / topic"></div>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Date</label><input type="date" id="t-date" value="${esc(t.date || '')}"></div>
        <div><label>Duration (minutes)</label><input type="number" id="t-dur" value="${esc(t.duration || 10)}" min="1" max="120" style="width:100%"></div>
      </div>

      <label>Outline</label>
      <div id="t-outline">
        ${outline.map((o, i) => `
          <div class="card" style="padding:12px;margin-bottom:10px;background:var(--bg-soft)">
            <div class="row" style="gap:8px"><input type="text" data-o-head="${i}" value="${esc(o.heading)}" placeholder="Section heading" style="flex:1">
            <button class="icon-btn-card" data-o-del="${i}" title="Remove section">🗑</button></div>
            <textarea data-o-points="${i}" placeholder="Key points (one per line)" style="min-height:70px;margin-top:8px">${esc(o.points)}</textarea>
          </div>`).join('')}
      </div>
      <button class="btn secondary small" id="t-add-section">+ Add section</button>

      <label>Illustrations / experiences</label><textarea id="t-ill" placeholder="Stories, examples, scriptures to use…">${esc(t.illustrations)}</textarea>
      <label>Notes</label><textarea id="t-notes">${esc(t.notes)}</textarea>

      <label>Checklist</label>
      <div class="row"><input type="text" id="t-cl" placeholder="e.g. Rehearse out loud" style="flex:1"><button class="btn secondary" id="t-cl-add">+</button></div>
      <div class="list mt" id="t-cl-list">
        ${t.checklist.map((c) => `<div class="row" style="gap:8px"><input type="checkbox" data-tcl="${c.id}" ${c.done ? 'checked' : ''} style="width:auto"><span style="flex:1;${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.text)}</span><button class="icon-btn-card" data-tcl-del="${c.id}">🗑</button></div>`).join('')}
      </div>

      <div class="card mt" style="background:var(--bg-soft)">
        <h3>⏱ Practice timer</h3>
        <div class="timer-display" id="t-timer">00:00</div>
        <div class="row" style="justify-content:center">
          <button class="btn" id="t-start">▶ Start</button>
          <button class="btn secondary" id="t-reset">Reset</button>
        </div>
      </div>

      <div class="row mt">
        <button class="btn" id="t-save">💾 Save</button>
        <a class="btn secondary" href="#/talks">All talks</a>
        ${talk ? '<button class="btn danger" id="t-del">Delete</button>' : ''}
      </div>
    </div>`;

  const cl = t.checklist;
  view.querySelector('#t-add-section').addEventListener('click', () => { outline.push({ id: Store.uid(), heading: '', points: '' }); rerender(); });
  view.querySelectorAll('[data-o-del]').forEach((b) => b.addEventListener('click', () => { outline.splice(parseInt(b.dataset.oDel, 10), 1); rerender(); }));
  view.querySelector('#t-cl-add').addEventListener('click', () => { const v = view.querySelector('#t-cl').value.trim(); if (!v) return; cl.push({ id: Store.uid(), text: v, done: false }); rerender(); });
  view.querySelectorAll('[data-tcl]').forEach((c) => c.addEventListener('change', () => { const it = cl.find((x) => x.id === c.dataset.tcl); if (it) it.done = c.checked; save(false); }));
  view.querySelectorAll('[data-tcl-del]').forEach((b) => b.addEventListener('click', () => { const i = cl.findIndex((x) => x.id === b.dataset.tclDel); if (i >= 0) cl.splice(i, 1); rerender(); }));

  function collect() {
    outline.forEach((o, i) => {
      const h = view.querySelector(`[data-o-head="${i}"]`); const p = view.querySelector(`[data-o-points="${i}"]`);
      if (h) o.heading = h.value; if (p) o.points = p.value;
    });
    return {
      title: view.querySelector('#t-title').value.trim(), theme: view.querySelector('#t-theme').value.trim(),
      date: view.querySelector('#t-date').value, duration: parseInt(view.querySelector('#t-dur').value, 10) || 10,
      outline, illustrations: view.querySelector('#t-ill').value, notes: view.querySelector('#t-notes').value,
      checklist: cl, status: view.querySelector('#t-status').value
    };
  }
  function save(rerenderIt = true) {
    const data = collect();
    if (talk) Store.update('talks', talk.id, data); else Store.insert('talks', data);
  }
  function rerender() { save(false); Views.talkEditor(view, Store.one('talks', t.id) || t); }

  /* practice timer */
  let secs = 0, iv = null;
  const disp = view.querySelector('#t-timer');
  const tick = () => { secs++; disp.textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0'); };
  view.querySelector('#t-start').addEventListener('click', (e) => {
    if (iv) { clearInterval(iv); iv = null; e.target.textContent = '▶ Resume'; return; }
    iv = setInterval(tick, 1000); e.target.textContent = '⏸ Pause';
  });
  view.querySelector('#t-reset').addEventListener('click', () => { clearInterval(iv); iv = null; secs = 0; disp.textContent = '00:00'; view.querySelector('#t-start').textContent = '▶ Start'; });

  view.querySelector('#t-save').addEventListener('click', () => { save(); toast('Saved ✓'); location.hash = '#/talks'; });
  const del = view.querySelector('#t-del');
  if (del) del.addEventListener('click', () => { if (confirm('Delete this talk prep?')) { Store.remove('talks', talk.id); location.hash = '#/talks'; } });
};

/* ================= SEARCH ================= */
Views.openSearch = function () {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-overlay" id="ov">
      <div class="modal">
        <input type="text" id="search-input" placeholder="Search everything… (journal, habits, notes, events, songs, talks)">
        <div class="modal-results" id="search-results"></div>
      </div>
    </div>`;
  const input = root.querySelector('#search-input');
  const results = root.querySelector('#search-results');
  const render = () => {
    const hits = Store.search(input.value);
    results.innerHTML = input.value.trim() === '' ? '<p class="muted small" style="padding:10px">Type to search across everything.</p>'
      : hits.length === 0 ? '<p class="muted small" style="padding:10px">No matches.</p>'
      : hits.map((h) => `<button class="result-item" data-go="${h.route}"><span class="badge">${h.label}</span> ${esc(h.title)}</button>`).join('');
    results.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { location.hash = b.dataset.go; close(); }));
  };
  input.addEventListener('input', render);
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#ov').addEventListener('click', (e) => { if (e.target.id === 'ov') close(); });
  document.addEventListener('keydown', function escH(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escH); } });
  input.focus(); render();
};

/* ================= SETTINGS ================= */
Views.settings = function (view) {
  const m = Store.get().meta;
  view.innerHTML = `
    <h1 class="page-title">Settings</h1>
    <p class="page-sub">Your lab, your data — it never leaves this device.</p>
    <div class="grid grid-2">
      <div class="card form-card">
        <h3>Personalise</h3>
        <label>App name</label><input type="text" id="set-appname" value="${esc(m.appName)}">
        <label>Your name (for greetings)</label><input type="text" id="set-username" value="${esc(m.userName || '')}" placeholder="e.g. Alex">
        <label>Theme</label>
        <div class="chips">
          <button class="chip ${m.theme !== 'dark' ? 'active' : ''}" data-theme-opt="light">☀ Light</button>
          <button class="chip ${m.theme === 'dark' ? 'active' : ''}" data-theme-opt="dark">🌙 Dark</button>
        </div>
        <div class="row mt"><button class="btn" id="set-save">💾 Save</button></div>
      </div>
      <div class="card">
        <h3>Offline & data</h3>
        <p class="small" id="sw-status">Checking offline support…</p>
        <p class="small muted">This app is a Progressive Web App: after the first visit it works with <strong>no internet at all</strong>. Install it via your browser's “Add to Home Screen” / “Install” option.</p>
        <div class="row mt">
          <button class="btn secondary" id="export">⬇ Export all data (JSON)</button>
          <label class="btn secondary" for="import" style="margin:0">⬆ Import JSON<input type="file" id="import" accept="application/json" style="display:none"></label>
        </div>
        <div class="row mt"><button class="btn danger small" id="wipe">🗑 Erase everything on this device</button></div>
      </div>
      <div class="card">
        <h3>About</h3>
        <p class="small muted">A personal, offline-first alternative to shared platforms: journal, habits, notes, events, songs and talk prep — no account, no ads, no tracking, no cloud. Your data is stored in this browser only; export it regularly as a backup.</p>
      </div>
    </div>`;
  view.querySelector('#set-save').addEventListener('click', () => {
    Store.meta({ appName: view.querySelector('#set-appname').value.trim() || 'My Joy Lab', userName: view.querySelector('#set-username').value.trim() });
    toast('Saved ✓'); App.refreshChrome();
  });
  view.querySelectorAll('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => {
    const th = b.dataset.themeOpt; Store.meta({ theme: th }); App.applyTheme(); Views.settings(view); toast('Theme: ' + th);
  }));
  view.querySelector('#export').addEventListener('click', () => {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gnosis-backup-' + Store.todayKey() + '.json';
    a.click(); URL.revokeObjectURL(a.href);
    toast('Backup downloaded ⬇');
  });
  view.querySelector('#import').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { Store.importJSON(r.result); toast('Imported ✓'); location.reload(); } catch (err) { alert('That file could not be imported.'); } };
    r.readAsText(f);
  });
  view.querySelector('#wipe').addEventListener('click', () => {
    if (confirm('Erase ALL data stored in this app on this device? Export a backup first!')) { Store.wipe(); location.reload(); }
  });
  // service worker status
  const el = view.querySelector('#sw-status');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration().then((reg) => {
      el.innerHTML = reg ? '✅ Offline mode active — the whole app is cached on this device.' : '⏳ Offline cache installing… (reload once to finish)';
    });
  } else { el.textContent = '⚠ This browser does not support offline caching; the app still works, but needs internet.'; }
};
