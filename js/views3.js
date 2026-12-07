/* Gnosis — views: Talk & Student Assignment Prep Assistant, Global Search, Settings (PIN, Schedule, Backup) */

/* ================= TALK PREP ================= */
const PART_TYPES = [
  'Treasures Talk (10-Min)',
  'Spiritual Gems (Comment)',
  'Bible Reading (4-Min)',
  'Initial Call (Video / Door)',
  'Return Visit (Video / Door)',
  'Bible Study (Video / Door)',
  'Talk (5-Min Student Talk)',
  'Talk (7-Min Student Talk)',
  'Talk (10-Min Student Talk)',
  'Public Talk (30-Min)',
  'Watchtower Study Comment',
  'Congregation Bible Study (CBS)'
];

Views.talks = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.talkEditor(view, null);
  if (id && Store.one('talks', id)) return Views.talkEditor(view, Store.one('talks', id));

  const talks = Store.list('talks').sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Talk &amp; Student Assignment Prep</h1>
        <p class="page-sub">Prepare Treasures talks, student talks, Bible readings, CBS comments, and public talks with counsel study points, a rehearsal stage timer, and offline voice practice.</p>
      </div>
      <a class="btn" href="#/talks/new">${Icon('mic')} New assignment</a>
    </div>
    <div class="card mb" style="background:var(--bg-soft)">
      <strong>${Icon('book-open')} How to use this assistant</strong>
      <p class="small muted" style="margin:6px 0 0">Pick your meeting week and part type, study the <em>th</em> (Teaching brochure) counsel points, build a timed outline, then rehearse on the stage timer with overtime warnings and voice recording — all offline.</p>
    </div>
    <div class="list">
      ${talks.length === 0 ? '<div class="empty card"><div class="big">' + Icon('mic') + '</div><p>No talks or student assignments yet.</p><a class="btn" href="#/talks/new">Prepare your first assignment</a></div>' : talks.map((t) => `
        <div class="list-item" data-open="${t.id}">
          <div class="row space-between">
            <span class="li-title">${esc(t.title || 'Untitled assignment')}</span>
            <span class="badge ${t.status === 'ready' ? 'green' : t.status === 'in progress' ? 'amber' : ''}">${esc(t.status || 'draft')}</span>
          </div>
          <div class="li-meta">${esc(t.partType || 'Assignment')}${t.counselPoint ? ' · ' + Icon('library') + ' ' + esc(t.counselPoint) : ''}${t.theme ? ' · ' + esc(t.theme) : ''}${t.date ? ' · ' + Icon('calendar') + ' ' + esc(t.date) : ''}${t.duration ? ' · ' + Icon('timer') + ' ' + esc(t.duration) + ' min' : ''} · ${(t.outline || []).length} outline sections</div>
        </div>`).join('')}
    </div>`;
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/talks/' + el.dataset.open; }));
};

Views.talkEditor = function (view, talk) {
  let currentTalk = talk;
  const t = talk || {
    weekStart: Store.weekKey(),
    partType: 'Talk (5-Min Student Talk)',
    counselPoint: '',
    title: '',
    theme: '',
    date: '',
    duration: 5,
    outline: [
      { id: Store.uid(), heading: '1. Introduction', minutes: 1, points: '' },
      { id: Store.uid(), heading: '2. Main Scriptures & Points', minutes: 3, points: '' },
      { id: Store.uid(), heading: '3. Practical Conclusion', minutes: 1, points: '' }
    ],
    illustrations: '',
    notes: '',
    checklist: [],
    status: 'draft',
    audioFileId: null
  };
  const outline = (t.outline || []).map((o) => Object.assign({}, o));
  const cl = (t.checklist || []).map((c) => Object.assign({}, c));
  let audioFileId = t.audioFileId || null;

  const weekOptions = [];
  for (let w = -2; w <= 6; w++) {
    const dt = new Date();
    dt.setDate(dt.getDate() + w * 7);
    const wk = Store.weekKey(dt);
    weekOptions.push({ wk, label: Store.weekLabel(wk) + (w === 0 ? ' (This Week)' : '') });
  }
  if (t.weekStart && !weekOptions.some((o) => o.wk === t.weekStart)) {
    weekOptions.unshift({ wk: t.weekStart, label: Store.weekLabel(t.weekStart) });
  }

  view.innerHTML = `
    <div class="card form-card" style="max-width:860px">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${talk ? 'Edit assignment prep' : 'New talk / student assignment'}</h1>
        <select id="t-status" style="width:auto">
          ${['draft', 'in progress', 'ready'].map((s) => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>

      <div class="form-row week mt">
        <div>
          <label>Meeting Week</label>
          <select id="t-week">${weekOptions.map((o) => `<option value="${o.wk}" ${t.weekStart === o.wk ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>
        </div>
        <div>
          <label>Assignment Part Type</label>
          <select id="t-part">${PART_TYPES.map((p) => `<option value="${esc(p)}" ${t.partType === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
        </div>
        <div>
          <label>Allotted time (minutes)</label>
          <input type="number" id="t-dur" value="${esc(t.duration || 5)}" min="1" max="120" style="width:100%">
        </div>
      </div>

      <div class="grid grid-2" style="gap:10px">
        <div><label>Assignment / Talk title</label><input type="text" id="t-title" value="${esc(t.title)}" placeholder="e.g. Why God’s Word Is Practical Today"></div>
        <div><label>Theme &amp; key scripture</label><input type="text" id="t-theme" value="${esc(t.theme)}" placeholder="Theme or main verse"></div>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Assignment date</label><input type="date" id="t-date" value="${esc(t.date || '')}"></div>
        <div><label><em>th</em> Teaching Brochure Counsel Point</label><input type="text" id="t-counsel" value="${esc(t.counselPoint || '')}" placeholder="e.g. Study 11 — Warmth and Feeling"></div>
      </div>

      <div id="t-audio" class="mt"></div>

      <label>Timed outline sections</label>
      <div id="t-outline">
        ${outline.map((o, i) => `
          <div class="card" style="padding:13px;margin-bottom:10px;background:var(--bg-soft);box-shadow:none">
            <div class="row" style="gap:8px">
              <input type="text" data-o-head="${i}" value="${esc(o.heading)}" placeholder="Section heading" style="flex:1;background:var(--card)">
              <input type="number" data-o-min="${i}" value="${esc(o.minutes || '')}" min="0" max="60" placeholder="Min" style="width:84px;background:var(--card)" title="Minutes for this section">
              <button class="icon-btn-card" data-o-del="${i}" title="Remove section">${Icon('trash')}</button>
            </div>
            <textarea data-o-points="${i}" placeholder="Key talking points & transitions (one per line)" style="min-height:76px;margin-top:8px;background:var(--card)">${esc(o.points)}</textarea>
          </div>`).join('')}
      </div>
      <button class="btn secondary small" id="t-add-section">+ Add outline section</button>

      <label>Illustrations &amp; real-life examples</label>
      <textarea id="t-ill" placeholder="Visual comparisons, experiences, or object lessons…">${esc(t.illustrations)}</textarea>
      <div class="row space-between" style="margin-top:12px">
        <label style="margin:0">Delivery &amp; counsel notes</label>
        <button type="button" class="btn secondary small" id="t-dict">${Icon('mic')} Dictate</button>
      </div>
      <textarea id="t-notes" style="margin-top:6px" placeholder="Warmth, pausing, modulation, eye contact…">${esc(t.notes)}</textarea>
      <div id="t-detected" class="mt"></div>

      <label>Rehearsal checklist</label>
      <div class="row"><input type="text" id="t-cl" placeholder="e.g. Practice reading scriptures aloud" style="flex:1"><button class="btn secondary" id="t-cl-add">+ Add</button></div>
      <div class="list mt" id="t-cl-list">
        ${cl.map((c) => `<div class="row" style="gap:8px"><input type="checkbox" data-tcl="${c.id}" ${c.done ? 'checked' : ''} style="width:auto"><span style="flex:1;${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.text)}</span><button class="icon-btn-card" data-tcl-del="${c.id}">${Icon('trash')}</button></div>`).join('')}
      </div>

      <div class="card mt" style="background:var(--bg-soft);box-shadow:none">
        <div class="row space-between">
          <h3 style="margin:0">${Icon('timer')} Rehearsal Stage Timer</h3>
          <span class="small muted" id="t-target-lbl">Target: ${esc(t.duration || 5)}:00</span>
        </div>
        <div class="timer-display" id="t-timer">00:00</div>
        <div class="row" style="justify-content:center">
          <button class="btn" id="t-start">${Icon('play')} Start</button>
          <button class="btn secondary" id="t-reset">Reset</button>
        </div>
        <p class="small muted" style="text-align:center;margin:8px 0 0">The timer turns red when you go over your allotted time — a gentle warning to tighten your conclusion.</p>
      </div>

      <div class="row mt">
        <button class="btn" id="t-save">${Icon('save')} Save assignment</button>
        <button class="btn secondary" id="t-print">${Icon('printer')} Print outline</button>
        <a class="btn secondary" href="#/talks">All assignments</a>
        ${talk ? '<button class="btn danger" id="t-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="t-status-line">Autosaves locally as you type.</p>
    </div>`;

  function collect() {
    outline.forEach((o, i) => {
      const h = view.querySelector(`[data-o-head="${i}"]`);
      const p = view.querySelector(`[data-o-points="${i}"]`);
      const m = view.querySelector(`[data-o-min="${i}"]`);
      if (h) o.heading = h.value;
      if (p) o.points = p.value;
      if (m) o.minutes = parseInt(m.value, 10) || 0;
    });
    return {
      weekStart: view.querySelector('#t-week').value,
      partType: view.querySelector('#t-part').value,
      counselPoint: view.querySelector('#t-counsel').value.trim(),
      title: view.querySelector('#t-title').value.trim() || 'Untitled talk',
      theme: view.querySelector('#t-theme').value.trim(),
      date: view.querySelector('#t-date').value,
      duration: parseInt(view.querySelector('#t-dur').value, 10) || 5,
      outline,
      illustrations: view.querySelector('#t-ill').value,
      notes: view.querySelector('#t-notes').value,
      checklist: cl,
      status: view.querySelector('#t-status').value,
      audioFileId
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
  function refreshDetected() {
    const d = collect();
    const combined = [d.theme, ...outline.map((o) => o.heading + ' ' + o.points), d.illustrations, d.notes].join(' ');
    VoiceTools.renderDetectedScriptures(view.querySelector('#t-detected'), combined);
  }
  refreshDetected();
  VoiceTools.wireAudioWidget(view.querySelector('#t-audio'), audioFileId, (fid) => { audioFileId = fid; persist(); });
  VoiceTools.attachDictation(view.querySelector('#t-dict'), view.querySelector('#t-notes'), refreshDetected);

  bindEditorAutosave(view, '#t-dur', persist, () => {
    refreshDetected();
    const st = view.querySelector('#t-status-line');
    if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  view.querySelector('#t-add-section').addEventListener('click', () => { outline.push({ id: Store.uid(), heading: '', minutes: 1, points: '' }); rerender(); });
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

  /* rehearsal stage timer with overtime warning */
  let secs = 0;
  let iv = null;
  const disp = view.querySelector('#t-timer');
  const tick = () => {
    const durEl = view.querySelector('#t-dur');
    if (!durEl) { clearInterval(iv); iv = null; return; } // editor is no longer on screen
    secs++;
    const durSecs = (parseInt(durEl.value, 10) || 5) * 60;
    disp.textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
    disp.style.color = secs > durSecs ? 'var(--red)' : '';
  };
  view.querySelector('#t-dur').addEventListener('input', (e) => {
    const lbl = view.querySelector('#t-target-lbl');
    if (lbl) lbl.textContent = 'Target: ' + (parseInt(e.target.value, 10) || 5) + ':00';
  });
  view.querySelector('#t-start').addEventListener('click', (e) => {
    if (iv) { clearInterval(iv); iv = null; e.currentTarget.innerHTML = Icon('play') + ' Resume'; return; }
    iv = setInterval(tick, 1000);
    e.currentTarget.innerHTML = Icon('pause') + ' Pause';
  });
  view.querySelector('#t-reset').addEventListener('click', () => {
    clearInterval(iv);
    iv = null;
    secs = 0;
    disp.textContent = '00:00';
    disp.style.color = '';
    view.querySelector('#t-start').innerHTML = Icon('play') + ' Start';
  });

  view.querySelector('#t-save').addEventListener('click', () => {
    clearInterval(iv);
    persist();
    toast('Assignment saved');
    location.hash = '#/talks';
  });
  view.querySelector('#t-print').addEventListener('click', () => {
    persist();
    Print.talk(view);
  });
  const del = view.querySelector('#t-del');
  if (del) del.addEventListener('click', () => {
    clearInterval(iv);
    if (confirm('Delete this talk prep?')) { Store.remove('talks', currentTalk.id); location.hash = '#/talks'; }
  });
};

/* ================= SEARCH & COMMAND PALETTE (Ctrl/⌘+K) ================= */
Views.openSearch = function () {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-overlay" id="ov">
      <div class="modal" role="dialog" aria-label="Search and commands">
        <div class="modal-search-bar">
          ${Icon('search')}
          <input type="text" id="search-input" placeholder="Search your workspace, or type a command or scripture…" autocomplete="off">
          <kbd>ESC</kbd>
        </div>
        <div class="modal-results" id="search-results"></div>
      </div>
    </div>`;
  const input = root.querySelector('#search-input');
  const results = root.querySelector('#search-results');
  function close() { root.innerHTML = ''; document.removeEventListener('keydown', escH); }
  function go(hash) { close(); if (location.hash === hash) App.route(); else location.hash = hash; }

  const ACTIONS = [
    { label: 'Record a blessing', icon: 'heart', run: () => go('#/journal/new') },
    { label: 'New study note', icon: 'note', run: () => go('#/notes/new') },
    { label: 'Log field ministry', icon: 'briefcase', run: () => go('#/ministry/overview') },
    { label: 'Prepare a talk or student assignment', icon: 'mic', run: () => go('#/talks/new') },
    { label: 'New Midweek Meeting notebook', icon: 'book', run: () => go('#/meetings/midweek/new') },
    { label: 'New Weekend Meeting notebook', icon: 'book', run: () => go('#/meetings/weekend/new') },
    { label: 'Plan Family Worship', icon: 'home', run: () => go('#/meetings/family') },
    { label: 'Add return visit or Bible study', icon: 'users', run: () => go('#/ministry/person/new') },
    { label: 'Open Bible Study', icon: 'bible', run: () => go('#/bible') },
    { label: 'View Insights', icon: 'chart', run: () => go('#/insights') },
    { label: 'Toggle light / dark theme', icon: 'moon', run: () => App.toggleTheme() },
    { label: 'Print monthly ministry report', icon: 'printer', run: () => { close(); Print.ministryReport(Store.currentMonthKey()); } },
    { label: 'Open Settings', icon: 'settings', run: () => go('#/settings') }
  ];
  const ICON_FOR = {
    'Blessings': 'heart', 'Habit': 'sprout', 'Study Note': 'note', 'Midweek Meeting': 'book', 'Weekend Meeting': 'book',
    'Family Worship': 'home', 'Assembly/Convention': 'calendar', 'Ministry': 'users', 'Song Lab': 'music',
    'Talk Prep': 'mic', 'Bible Study': 'bible', 'Cached Verse': 'book-open'
  };

  let items = [];
  let sel = 0;
  const paintSel = () => {
    results.querySelectorAll('.result-item').forEach((b, i) => b.classList.toggle('sel', i === sel));
    const cur = results.querySelector('.sel');
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  };
  const render = () => {
    const q = input.value.trim();
    const ql = q.toLowerCase();
    items = [];
    const ref = q ? (Scripture.normRef(q) || Scripture.extractRefs(q)[0]) : null;
    if (ref) {
      items.push({ group: 'Scripture', icon: 'bible', text: 'Study ' + ref.label + ' in Gnosis', kind: 'Open', run: () => go('#/bible/' + encodeURIComponent(ref.label)) });
      items.push({ group: 'Scripture', icon: 'external', text: 'Open ' + ref.label + ' in JW Library', kind: 'JW.org', run: () => { close(); window.open(Scripture.jwFinderUrl(ref), '_blank', 'noopener'); } });
    }
    ACTIONS.filter((a) => !ql || a.label.toLowerCase().includes(ql)).forEach((a) => items.push({ group: 'Quick actions', icon: a.icon, text: a.label, kind: 'Action', run: a.run }));
    if (q) Store.search(q).forEach((h) => items.push({ group: 'Your workspace', icon: ICON_FOR[h.label] || 'file', text: h.title, kind: h.label, run: () => go(h.route) }));

    let html = '';
    let group = null;
    items.forEach((it, i) => {
      if (it.group !== group) { group = it.group; html += `<div class="result-group-label">${group}</div>`; }
      html += `<button class="result-item${i === sel ? ' sel' : ''}" data-i="${i}">${Icon(it.icon)}<span class="result-text">${esc(it.text)}</span><span class="result-kind">${esc(it.kind)}</span></button>`;
    });
    if (!items.length) html = '<p class="muted small" style="padding:14px">No matches. Try a name, a word, a scripture such as “John 3:16”, or a command like “print”.</p>';
    results.innerHTML = html;
    results.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => items[Number(b.dataset.i)].run()));
  };

  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); paintSel(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); paintSel(); }
    else if (e.key === 'Enter') { e.preventDefault(); const it = items[sel] || items[0]; if (it) it.run(); }
  });
  root.querySelector('#ov').addEventListener('click', (e) => { if (e.target.id === 'ov') close(); });
  function escH(e) { if (e.key === 'Escape') close(); }
  document.addEventListener('keydown', escH);
  input.focus();
  render();
};

/* ================= SETTINGS ================= */
Views.settings = function (view) {
  const m = Store.get().meta;
  const sched = m.schedule || {};
  const yt = m.yeartext || {};
  const canInstall = App.canPromptInstall && App.canPromptInstall();
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const dayOptions = (selected) => DAYS.map((d, i) => `<option value="${i}" ${Number(selected) === i ? 'selected' : ''}>${d}</option>`).join('');

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Settings &amp; Data Control</h1>
        <p class="page-sub">Personalise Gnosis, set your congregation schedule, protect sensitive entries with a PIN, install the offline app, or export/restore backups.</p>
      </div>
    </div>

    <div class="grid grid-2 fixed">
      <div class="card form-card">
        <h3>${Icon('sparkles')} Personalise</h3>
        <label>Workspace / App title</label>
        <input type="text" id="set-appname" value="${esc(m.appName || 'Gnosis')}">
        <label>Your name (for dashboard greetings)</label>
        <input type="text" id="set-username" value="${esc(m.userName || '')}" placeholder="e.g. Babs">
        <label>Congregation</label>
        <input type="text" id="set-cong" value="${esc(m.congregation || '')}" placeholder="e.g. Central Congregation">
        <label>Ministry role</label>
        <select id="set-role">
          <option value="publisher" ${m.role === 'publisher' ? 'selected' : ''}>Congregation Publisher</option>
          <option value="auxiliary" ${m.role === 'auxiliary' ? 'selected' : ''}>Auxiliary Pioneer (15 / 30 hrs)</option>
          <option value="regular" ${m.role === 'regular' ? 'selected' : ''}>Regular Pioneer (50 hrs/mo)</option>
          <option value="special" ${m.role === 'special' ? 'selected' : ''}>Special Pioneer / Missionary</option>
        </select>
        <label>Monthly hour goal (pioneers)</label>
        <input type="number" id="set-goal" value="${esc(m.monthlyHourGoal || 50)}" min="0" max="200">
        <label>Appearance</label>
        <div class="chips">
          <button class="chip ${m.theme !== 'dark' ? 'active' : ''}" data-theme-opt="light">${Icon('sun')} Light</button>
          <button class="chip ${m.theme === 'dark' ? 'active' : ''}" data-theme-opt="dark">${Icon('moon')} Dark</button>
        </div>
        <label>Text size</label>
        <div class="chips">
          <button class="chip ${(m.fontScale || 'normal') !== 'large' ? 'active' : ''}" data-font-opt="normal">Normal</button>
          <button class="chip ${m.fontScale === 'large' ? 'active' : ''}" data-font-opt="large">Large (easier reading)</button>
        </div>
        <div class="row mt">
          <button class="btn" id="set-save">${Icon('save')} Save preferences</button>
          <button class="btn secondary" id="set-wizard">${Icon('sliders')} Guided setup</button>
        </div>
      </div>

      <div class="card form-card">
        <h3>${Icon('calendar')} Congregation &amp; Family Worship Schedule</h3>
        <p class="small muted">Your Home dashboard counts down to these meetings automatically.</p>
        <div class="form-row two">
          <div><label>Midweek Meeting day</label><select id="set-mw-day">${dayOptions(sched.midweekDay ?? 3)}</select></div>
          <div><label>Midweek Meeting time</label><input type="time" id="set-mw-time" value="${esc(sched.midweekTime || '19:00')}"></div>
          <div><label>Weekend Meeting day</label><select id="set-we-day">${dayOptions(sched.weekendDay ?? 0)}</select></div>
          <div><label>Weekend Meeting time</label><input type="time" id="set-we-time" value="${esc(sched.weekendTime || '10:00')}"></div>
          <div><label>Family Worship day</label><select id="set-fw-day">${dayOptions(sched.familyWorshipDay ?? 1)}</select></div>
          <div><label>Family Worship time</label><input type="time" id="set-fw-time" value="${esc(sched.familyWorshipTime || '19:30')}"></div>
          <div><label>Memorial date</label><input type="date" id="set-mem" value="${esc(sched.memorialDate || '')}"></div>
          <div><label>Circuit Overseer visit date</label><input type="date" id="set-co" value="${esc(sched.coVisitDate || '')}"></div>
        </div>
        <label>Yeartext scripture</label>
        <input type="text" id="set-yt-ref" value="${esc(yt.scripture || '')}" placeholder="e.g. Matthew 5:3">
        <label>Yeartext wording</label>
        <input type="text" id="set-yt-text" value="${esc(yt.text || '')}" placeholder="Happy are those conscious of their spiritual need.">
        <div class="row mt"><button class="btn" id="set-sched-save">${Icon('save')} Save schedule</button></div>
      </div>

      <div class="card form-card">
        <h3>${Icon('lock')} Privacy PIN Lock</h3>
        <p class="small muted">Optional 4-digit local PIN to protect sensitive prayers, blessings, and return-visit notes. Stored only on this device (simple hash) — never uploaded.</p>
        ${m.pinHash ? `
          <p class="small"><span class="badge green">PIN enabled</span></p>
          <div class="row mt">
            <button class="btn secondary small" id="pin-change">Change PIN</button>
            <button class="btn danger small" id="pin-remove">Remove PIN</button>
          </div>
        ` : `
          <div class="row" style="align-items:flex-end">
            <div style="flex:1"><label>Set 4-digit PIN</label><input type="password" id="pin-new" inputmode="numeric" maxlength="4" placeholder="••••"></div>
            <button class="btn" id="pin-set">Enable PIN</button>
          </div>
        `}
        <div class="row mt">
          <button class="btn secondary small" id="lock-now">${Icon('lock')} Lock Gnosis now</button>
        </div>
      </div>

      <div class="card">
        <h3>${Icon('phone')} Offline App &amp; Portable Backups</h3>
        <p class="small" id="sw-status">Checking offline cache…</p>
        <p class="small muted">Gnosis is an installable Progressive Web App (PWA). After the first visit on GitHub Pages or localhost, every screen works <strong>100% offline</strong> with zero servers or tracking.</p>
        ${canInstall ? '<div class="row mt"><button class="btn" id="set-install">' + Icon('phone') + ' Install Gnosis on this device</button></div>' : ''}
        <div class="row mt">
          <button class="btn secondary" id="export">${Icon('download')} Export JSON backup</button>
          <label class="btn secondary" for="import" style="margin:0">${Icon('upload')} Restore JSON<input type="file" id="import" accept="application/json" style="display:none"></label>
        </div>
        <p class="small muted mt">${Icon('lightbulb')} <strong>Google Drive backup:</strong> Export the JSON above, then upload the file to your Google Drive (or save it in the Drive app). To restore on another device, download the file and use <em>Restore JSON</em>. Gnosis itself never needs an account — your data stays on your device until you choose to back it up.</p>
        <hr>
        <h3>${Icon('refresh')} Demo &amp; Reset</h3>
        <p class="small muted">Testing the app? Load sample data at any time, or wipe local storage cleanly.</p>
        <div class="row mt">
          <button class="btn secondary small" id="seed-again">${Icon('sparkles')} Load sample data</button>
          <button class="btn danger small" id="wipe">${Icon('trash')} Erase all device data</button>
        </div>
      </div>

      <div class="card span-all">
        <h3>${Icon('shield')} Privacy &amp; Architecture</h3>
        <p class="small muted">Gnosis stores your journal, habits, notebooks, events, Bible study notes, ministry logs, and talk outlines strictly inside your browser's local storage and IndexedDB. There are no accounts, no analytics, and no ads. Export a JSON backup periodically to keep a copy safe across devices.</p>
      </div>
    </div>`;

  view.querySelector('#set-save').addEventListener('click', () => {
    Store.meta({
      appName: view.querySelector('#set-appname').value.trim() || 'Gnosis',
      userName: view.querySelector('#set-username').value.trim(),
      congregation: view.querySelector('#set-cong').value.trim(),
      role: view.querySelector('#set-role').value,
      monthlyHourGoal: Math.max(0, parseInt(view.querySelector('#set-goal').value, 10) || 0)
    });
    toast('Preferences saved');
    App.refreshChrome();
  });
  view.querySelector('#set-wizard').addEventListener('click', () => SetupWizard.open(() => Views.settings(view)));

  view.querySelector('#set-sched-save').addEventListener('click', () => {
    const cur = (Store.get().meta.schedule || {});
    Store.meta({
      schedule: {
        midweekDay: parseInt(view.querySelector('#set-mw-day').value, 10),
        midweekTime: view.querySelector('#set-mw-time').value || '19:00',
        weekendDay: parseInt(view.querySelector('#set-we-day').value, 10),
        weekendTime: view.querySelector('#set-we-time').value || '10:00',
        familyWorshipDay: parseInt(view.querySelector('#set-fw-day').value, 10),
        familyWorshipTime: view.querySelector('#set-fw-time').value || '19:30',
        memorialDate: view.querySelector('#set-mem').value,
        coVisitDate: view.querySelector('#set-co').value
      },
      yeartext: {
        year: (Store.get().meta.yeartext || {}).year || '2026–2027',
        scripture: view.querySelector('#set-yt-ref').value.trim() || 'Matthew 5:3',
        text: view.querySelector('#set-yt-text').value.trim() || 'Happy are those conscious of their spiritual need.'
      }
    });
    toast('Schedule saved — Home countdowns updated');
  });

  view.querySelectorAll('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => {
    const th = b.dataset.themeOpt;
    Store.meta({ theme: th });
    App.applyTheme();
    Views.settings(view);
    toast(th === 'dark' ? 'Dark theme on' : 'Light theme on');
  }));
  view.querySelectorAll('[data-font-opt]').forEach((b) => b.addEventListener('click', () => {
    Store.meta({ fontScale: b.dataset.fontOpt });
    App.applyFontScale();
    Views.settings(view);
    toast('Text size updated');
  }));

  /* PIN management */
  const pinSetBtn = view.querySelector('#pin-set');
  if (pinSetBtn) pinSetBtn.addEventListener('click', () => {
    const pin = view.querySelector('#pin-new').value.trim();
    if (!/^\d{4}$/.test(pin)) { toast('Enter a 4-digit PIN'); return; }
    Store.meta({ pinHash: 'h:' + btoa(pin.split('').reverse().join('')) });
    SafeSession.set('gnosis-unlocked', '1');
    toast('PIN lock enabled');
    App.refreshChrome();
    Views.settings(view);
  });
  const pinChange = view.querySelector('#pin-change');
  if (pinChange) pinChange.addEventListener('click', () => {
    const pin = prompt('Enter new 4-digit PIN:');
    if (pin === null) return;
    if (!/^\d{4}$/.test(pin.trim())) { toast('PIN must be exactly 4 digits'); return; }
    Store.meta({ pinHash: 'h:' + btoa(pin.trim().split('').reverse().join('')) });
    toast('PIN updated');
    App.refreshChrome();
    Views.settings(view);
  });
  const pinRemove = view.querySelector('#pin-remove');
  if (pinRemove) pinRemove.addEventListener('click', () => {
    if (confirm('Remove the PIN lock from this device?')) {
      Store.meta({ pinHash: '' });
      SafeSession.remove('gnosis-unlocked');
      toast('PIN lock removed');
      App.refreshChrome();
      Views.settings(view);
    }
  });
  view.querySelector('#lock-now').addEventListener('click', () => {
    if (!Store.get().meta.pinHash) { toast('Set a PIN first to lock Gnosis'); return; }
    SafeSession.remove('gnosis-unlocked');
    App.showLock();
  });

  const instBtn = view.querySelector('#set-install');
  if (instBtn) instBtn.addEventListener('click', () => App.promptInstall());

  view.querySelector('#export').addEventListener('click', () => {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gnosis-backup-' + Store.todayKey() + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Backup downloaded — upload it to Google Drive to keep it safe');
  });

  view.querySelector('#import').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        Store.importJSON(r.result);
        toast('Backup restored');
        App.applyTheme();
        App.applyFontScale();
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
      toast('Sample workspace loaded');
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
  if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
    Promise.resolve(navigator.serviceWorker.getRegistration()).then((reg) => {
      el.innerHTML = reg
        ? Icon('check-circle') + ' <strong>Offline mode active</strong> — app shell &amp; assets are cached on this device.'
        : Icon('hourglass') + ' Offline cache will activate automatically when served over HTTPS (GitHub Pages) or localhost.';
    }).catch(() => {
      el.textContent = 'Offline cache will activate automatically when served over HTTPS (GitHub Pages) or localhost.';
    });
  } else {
    el.textContent = 'Service workers are not supported in this browser.';
  }
};
