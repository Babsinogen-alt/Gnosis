/* Gnosis — views: Personal Study Library (Notes/Notebooks/Scripture Index/Favourites/Recordings),
   Events & Convention/Assembly Notebooks, Joyful Song Lab */

/* ================= PERSONAL STUDY LIBRARY ================= */
Views.notes = function (view, params) {
  const id = params[0];
  const db = Store.get();
  if (id === 'new') return Views.noteEditor(view, null);
  if (id && Store.one('notes', id)) return Views.noteEditor(view, Store.one('notes', id));

  const LIB_TABS = ['notes', 'notebooks', 'index', 'favs', 'recordings'];
  const tab = view.dataset.libtab || (LIB_TABS.includes(id) ? id : 'notes');
  const nb = view.dataset.nb || (db.notebooks[0] && db.notebooks[0].id) || 'nb-general';
  const q = (view.dataset.q || '').toLowerCase();

  const allNotes = Store.list('notes').sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  const favNotes = allNotes.filter((n) => n.favorite);
  const index = Store.scriptureIndex();

  /* Collect all offline recordings across the workspace */
  const recordings = [];
  const pushRec = (fileId, label, route) => { if (fileId) recordings.push({ fileId, label, route }); };
  allNotes.forEach((n) => pushRec(n.audioFileId, Icon('note') + ' ' + (n.title || 'Untitled note'), '#/notes/' + n.id));
  Store.list('meetings.midweek').forEach((m) => pushRec(m.audioFileId, Icon('book') + ' Midweek — ' + Store.weekLabel(m.weekStart), '#/meetings/midweek/' + m.id));
  Store.list('meetings.weekend').forEach((w) => pushRec(w.audioFileId, Icon('book') + ' Weekend — ' + (w.talkTitle || Store.weekLabel(w.weekStart)), '#/meetings/weekend/' + w.id));
  Store.list('events').forEach((e) => pushRec(e.audioFileId, Icon('calendar') + ' ' + e.title, '#/events/' + e.id));
  Store.list('talks').forEach((t) => pushRec(t.audioFileId, Icon('mic') + ' ' + (t.title || 'Talk prep'), '#/talks/' + t.id));
  Store.list('songs').forEach((s) => pushRec(s.fileId, Icon('music') + ' ' + (s.title || 'Song'), '#/songs/' + s.id));

  const notesInNb = allNotes.filter((n) => nb === 'all' || n.notebook === nb);
  const filtered = q
    ? notesInNb.filter((n) => (n.title + ' ' + n.body + ' ' + (Array.isArray(n.tags) ? n.tags.join(' ') : (n.tags || ''))).toLowerCase().includes(q))
    : notesInNb;
  const previewNote = filtered[0] || null;

  const TABS = [
    ['notes', Icon('note') + ' Notes (' + allNotes.length + ')'],
    ['notebooks', Icon('library') + ' Notebooks (' + db.notebooks.length + ')'],
    ['index', Icon('link') + ' Scripture Index (' + index.length + ')'],
    ['favs', Icon('star') + ' Favourites (' + favNotes.length + ')'],
    ['recordings', Icon('mic') + ' Recordings (' + recordings.length + ')']
  ];

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Personal Study Library</h1>
        <p class="page-sub">Your private offline hub for study notes, notebooks, an automatic Scripture Index, favourites, and voice recordings — everything in one place.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="nb-new">+ Notebook</button>
        <a class="btn" href="#/notes/new">${Icon('book-open')} New note</a>
      </div>
    </div>

    <div class="tabs-bar mb">
      ${TABS.map(([k, lbl]) => `<button class="tab-pill ${tab === k ? 'active' : ''}" data-tab="${k}">${lbl}</button>`).join('')}
    </div>

    ${tab === 'notes' ? `
      <div class="notes-layout">
        <div class="card">
          <h3>Notebooks</h3>
          <div class="list">
            <button class="list-item nb-item ${nb === 'all' ? 'active' : ''}" data-nb="all">
              <span class="li-title">${Icon('library')} All notes</span>
              <div class="li-meta">${allNotes.length} total</div>
            </button>
            ${db.notebooks.map((n) => `<button class="list-item nb-item ${nb === n.id ? 'active' : ''}" data-nb="${n.id}">
              <span class="li-title"><span class="nb-dot" style="background:${esc(n.color || '#7a9b76')}"></span> ${esc(n.name)}</span>
              <div class="li-meta">${allNotes.filter((x) => x.notebook === n.id).length} notes</div>
            </button>`).join('')}
          </div>
        </div>

        <div class="card">
          <input type="text" id="n-search" placeholder="Filter notes…" value="${esc(view.dataset.q || '')}" style="margin-bottom:10px">
          <div class="list">
            ${filtered.length === 0 ? '<div class="empty"><div class="big">' + Icon('book-open') + '</div><p>No notes in this notebook yet.</p><a class="btn small" href="#/notes/new">Create note</a></div>' : filtered.map((n) => {
              const tagsTxt = Array.isArray(n.tags) ? n.tags.join(', ') : (n.tags || '');
              return `<button class="list-item note-item ${previewNote && previewNote.id === n.id ? 'active' : ''}" data-open="${n.id}">
                <span class="li-title">${n.favorite ? Icon('star') + ' ' : ''}${esc(n.title || 'Untitled note')}</span>
                <div class="li-meta">${fmtDay(n.updatedAt || n.createdAt)}${tagsTxt ? ' · ' + esc(tagsTxt) : ''}${n.audioFileId ? ' · ' + Icon('mic') : ''}</div>
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="card editor" id="n-preview">
          ${previewNote ? `
            <div class="row space-between">
              <h3 style="margin:0;font-size:18px">${previewNote.favorite ? Icon('star') + ' ' : ''}${esc(previewNote.title || 'Untitled note')}</h3>
              <a class="btn small" href="#/notes/${previewNote.id}">${Icon('edit')} Edit note</a>
            </div>
            <div class="small muted" style="margin:6px 0 14px">Updated ${fmtDate(previewNote.updatedAt || previewNote.createdAt)}${(previewNote.tags && previewNote.tags.length) ? ' · Tags: ' + esc(Array.isArray(previewNote.tags) ? previewNote.tags.join(', ') : previewNote.tags) : ''}</div>
            <div style="white-space:pre-wrap;line-height:1.65">${Scripture.linkify(previewNote.body || 'No content yet.')}</div>
          ` : '<div class="empty"><div class="big">' + Icon('edit') + '</div><p>Select a note to read or click <strong>New note</strong> to begin writing.</p></div>'}
        </div>
      </div>
    ` : ''}

    ${tab === 'notebooks' ? `
      <div class="grid grid-3">
        ${db.notebooks.map((n) => {
          const count = allNotes.filter((x) => x.notebook === n.id).length;
          return `<div class="card">
            <div class="row space-between">
              <h3 style="margin:0"><span class="nb-dot" style="background:${esc(n.color || '#7a9b76')}"></span> ${esc(n.name)}</h3>
              <button class="icon-btn-card" data-nb-del="${n.id}" title="Delete notebook">${Icon('trash')}</button>
            </div>
            <p class="small muted">${count} note${count === 1 ? '' : 's'}</p>
            <button class="btn secondary small" data-nb-open="${n.id}">Open notes ${Icon('chevron-right')}</button>
          </div>`;
        }).join('')}
        <div class="card" style="border-style:dashed">
          <h3>＋ New Notebook</h3>
          <p class="small muted">Organise gems, meeting highlights, and research by theme.</p>
          <button class="btn small" id="nb-new-2">Create notebook</button>
        </div>
      </div>
    ` : ''}

    ${tab === 'index' ? `
      <div class="card">
        <h3>${Icon('link')} Automatic Scripture Index</h3>
        <p class="small muted">Every scripture referenced anywhere in Gnosis — blessings, meeting notebooks, assemblies, talks, ministry, and Bible study — is collected here automatically. Tap a reference to study it in Gnosis or open it in JW Library.</p>
        <div class="list mt">
          ${index.length === 0 ? '<div class="empty"><div class="big">' + Icon('link') + '</div><p>No scriptures indexed yet. Write a note mentioning a scripture (e.g. “Isaiah 41:10”) and it will appear here.</p></div>' : index.map((entry) => `
            <div class="card" style="padding:14px;background:var(--bg-soft);box-shadow:none">
              <div class="row space-between">
                <strong>${Icon('book-open')} ${esc(entry.ref.label)}</strong>
                <span class="row">
                  <a class="btn secondary small" href="#/bible/${encodeURIComponent(entry.ref.label)}">Study in Gnosis</a>
                  <a class="btn secondary small" href="${Scripture.jwFinderUrl(entry.ref)}" target="_blank" rel="noopener">JW Library ${Icon('external')}</a>
                </span>
              </div>
              <div class="small muted" style="margin-top:6px">Used in ${entry.items.length} place${entry.items.length === 1 ? '' : 's'}:</div>
              <div class="chips mt" style="margin-top:6px">
                ${entry.items.map((it) => `<a class="chip small-chip" href="${it.route}" title="${esc(it.sourceLabel)}">${esc(it.sourceLabel)}: ${esc(it.title)}</a>`).join('')}
              </div>
            </div>`).join('')}
        </div>
      </div>
    ` : ''}

    ${tab === 'favs' ? `
      <div class="list">
        ${favNotes.length === 0 ? '<div class="empty card"><div class="big">' + Icon('star') + '</div><p>No favourite notes yet. Star a note in the editor to pin it here.</p></div>' : favNotes.map((n) => `
          <div class="list-item" data-open="${n.id}">
            <span class="li-title">${Icon('star')} ${esc(n.title || 'Untitled note')}</span>
            <div class="li-meta">${fmtDay(n.updatedAt || n.createdAt)} · ${esc((db.notebooks.find((b) => b.id === n.notebook) || {}).name || '')}</div>
            <div class="small muted" style="margin-top:5px">${esc((n.body || '').slice(0, 150))}</div>
          </div>`).join('')}
      </div>
    ` : ''}

    ${tab === 'recordings' ? `
      <div class="list">
        ${recordings.length === 0 ? '<div class="empty card"><div class="big">' + Icon('mic') + '</div><p>No offline recordings yet. Record a voice memo from any meeting, event, talk, or song editor — it stays on this device.</p></div>' : recordings.map((r, i) => `
          <div class="list-item" data-rec-route="${r.route}">
            <div class="row space-between">
              <span class="li-title">${esc(r.label)}</span>
              <button class="btn secondary small" data-rec-play="${i}">${Icon('play')} Play offline</button>
            </div>
            <div class="li-meta">Saved in this device’s offline audio store · tap the card to open its notebook</div>
            <audio data-rec-audio="${i}" controls style="width:100%;margin-top:8px;display:none"></audio>
          </div>`).join('')}
      </div>
    ` : ''}
  `;

  view.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    view.dataset.libtab = b.dataset.tab;
    Views.notes(view, []);
  }));

  if (tab === 'notes') {
    const searchIn = view.querySelector('#n-search');
    searchIn.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      view.dataset.q = e.target.value;
      Views.notes(view, []);
      const next = view.querySelector('#n-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    view.querySelectorAll('[data-nb]').forEach((b) => b.addEventListener('click', () => { view.dataset.nb = b.dataset.nb; Views.notes(view, []); }));
    view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/notes/' + el.dataset.open; }));
  }
  if (tab === 'favs') {
    view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/notes/' + el.dataset.open; }));
  }
  if (tab === 'notebooks') {
    view.querySelectorAll('[data-nb-open]').forEach((b) => b.addEventListener('click', () => {
      view.dataset.nb = b.dataset.nbOpen;
      view.dataset.libtab = 'notes';
      Views.notes(view, []);
    }));
    view.querySelectorAll('[data-nb-del]').forEach((b) => b.addEventListener('click', () => {
      if (confirm('Delete this notebook? Notes inside it will move to All notes.')) {
        Store.list('notes').filter((n) => n.notebook === b.dataset.nbDel).forEach((n) => Store.update('notes', n.id, { notebook: 'nb-general' }));
        Store.remove('notebooks', b.dataset.nbDel);
        Views.notes(view, []);
      }
    }));
    const nb2 = view.querySelector('#nb-new-2');
    if (nb2) nb2.addEventListener('click', () => createNotebook());
  }
  if (tab === 'recordings') {
    view.querySelectorAll('[data-rec-play]').forEach((b) => b.addEventListener('click', async (e) => {
      e.stopPropagation();
      const rec = recordings[parseInt(b.dataset.recPlay, 10)];
      const blob = await Store.getFile(rec.fileId);
      if (!blob) { toast('Audio file not found on this device'); return; }
      const a = view.querySelector(`[data-rec-audio="${b.dataset.recPlay}"]`);
      a.src = URL.createObjectURL(blob);
      a.style.display = 'block';
      a.play();
    }));
    view.querySelectorAll('[data-rec-route]').forEach((el) => el.addEventListener('click', () => { location.hash = el.dataset.recRoute; }));
  }

  function createNotebook() {
    const name = prompt('New notebook name:');
    if (name && name.trim()) {
      const colors = ['#d98e2b', '#5f865b', '#5c8ab8', '#9b6b9e', '#c26d53'];
      const color = colors[db.notebooks.length % colors.length];
      const created = Store.insert('notebooks', { name: name.trim(), color });
      if (created) view.dataset.nb = created.id;
      Views.notes(view, []);
      toast('Notebook created');
    }
  }
  const nbNew = view.querySelector('#nb-new');
  if (nbNew) nbNew.addEventListener('click', createNotebook);
};

Views.noteEditor = function (view, note) {
  const db = Store.get();
  let currentNote = note;
  const n = note || { title: '', body: '', notebook: (db.notebooks[0] && db.notebooks[0].id) || 'nb-general', tags: '', favorite: false, audioFileId: null };
  let audioFileId = n.audioFileId || null;
  view.innerHTML = `
    <div class="card form-card editor">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${note ? 'Edit study note' : 'New study note'}</h1>
        <button class="star ${n.favorite ? 'on' : ''}" id="n-fav" title="Favourite">${Icon('star')}</button>
      </div>
      <label>Title</label><input type="text" id="n-title" value="${esc(n.title)}" placeholder="e.g. Gems from Proverbs 3">
      <div class="grid grid-2" style="gap:10px">
        <div><label>Notebook</label><select id="n-nb">${db.notebooks.map((b) => `<option value="${b.id}" ${n.notebook === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
        <div><label>Tags (comma separated)</label><input type="text" id="n-tags" value="${esc(Array.isArray(n.tags) ? n.tags.join(', ') : n.tags || '')}" placeholder="study, watchtower, gems"></div>
      </div>
      <div class="row space-between" style="margin-top:12px">
        <label style="margin:0">Notes</label>
        <button type="button" class="btn secondary small" id="n-dict">${Icon('mic')} Dictate</button>
      </div>
      <textarea id="n-body" style="margin-top:6px" placeholder="Write your research, points, and cross-references…">${esc(n.body)}</textarea>
      <div id="n-detected" class="mt"></div>
      <div id="n-audio" class="mt"></div>
      <div class="row mt">
        <button class="btn" id="n-save">${Icon('save')} Save &amp; close</button>
        <a class="btn secondary" href="#/notes">${Icon('arrow-left')} Back to library</a>
        ${note ? '<button class="btn danger" id="n-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="n-autosave-status">Autosaves locally as you type.</p>
    </div>`;

  let fav = !!n.favorite;
  const refreshRefs = () => VoiceTools.renderDetectedScriptures(view.querySelector('#n-detected'), view.querySelector('#n-body').value);
  refreshRefs();
  VoiceTools.attachDictation(view.querySelector('#n-dict'), view.querySelector('#n-body'), refreshRefs);
  VoiceTools.wireAudioWidget(view.querySelector('#n-audio'), audioFileId, (fid) => { audioFileId = fid; save(); });

  const save = () => {
    const title = view.querySelector('#n-title').value.trim();
    const body = view.querySelector('#n-body').value;
    const tags = view.querySelector('#n-tags').value.split(',').map((t) => t.trim()).filter(Boolean);
    const data = { title, body, notebook: view.querySelector('#n-nb').value, tags, favorite: fav, audioFileId };
    if (!title && !body && !audioFileId) return;
    if (currentNote) {
      Store.update('notes', currentNote.id, data);
    } else {
      currentNote = Store.insert('notes', data);
    }
  };
  let timer;
  ['n-title', 'n-body', 'n-tags', 'n-nb'].forEach((id2) => view.querySelector('#' + id2).addEventListener('input', () => {
    save();
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!view.querySelector('#n-title')) return;
      refreshRefs();
      const st = view.querySelector('#n-autosave-status');
      if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }, 400);
  }));
  view.querySelector('#n-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); save(); });
  view.querySelector('#n-save').addEventListener('click', () => {
    const title = view.querySelector('#n-title').value.trim();
    const body = view.querySelector('#n-body').value.trim();
    if (!title && !body && !audioFileId) { toast('Write a title or note body first'); return; }
    save();
    toast('Note saved');
    location.hash = '#/notes';
  });
  const del = view.querySelector('#n-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this note?')) { Store.remove('notes', currentNote.id); location.hash = '#/notes'; }
  });
};

/* ================= EVENTS & CONVENTION/ASSEMBLY NOTEBOOKS ================= */
Views.events = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.eventEditor(view, null);
  if (id && Store.one('events', id)) return Views.eventEditor(view, Store.one('events', id));

  const today = Store.todayKey();
  const events = Store.list('events').sort((a, b) => a.date.localeCompare(b.date));
  const syncInfo = (Store.get().meta && Store.get().meta.sync) || {};

  const TEMPLATES = [
    { id: 'conv-2026', icon: 'calendar', title: '2026 Regional Convention — “Eternal Happiness”', desc: 'Full 3-day digital notebook with sessions, baptism talk, and checklist.' },
    { id: 'ca-co-2026', icon: 'users', title: '2026–2027 Circuit Assembly (With Circuit Overseer)', desc: '“Happy Is the One Trusting in Jehovah” (Proverbs 16:20).' },
    { id: 'ca-br-2026', icon: 'sparkles', title: '2026–2027 Circuit Assembly (With Branch Representative)', desc: '“Find Exquisite Delight in Jehovah” (Psalm 37:4).' }
  ];

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Events &amp; Assemblies</h1>
        <p class="page-sub">Conventions, circuit assemblies, and special meetings — unlocked free, with countdowns, session-by-session notebooks, voice memos, and checklists. No paywall, ever.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="sync-btn">${Icon('refresh')} Sync from JW.org</button>
        <a class="btn" href="#/events/new">${Icon('calendar')} New event</a>
      </div>
    </div>

    <div class="card mb" style="background:var(--bg-soft)">
      <div class="row space-between">
        <div>
          <strong>${Icon('gift')} Free Digital Notebooks — Unlocked</strong>
          <div class="small muted">Tap to instantly create a complete notebook for each event. Everything works offline after creation.</div>
        </div>
      </div>
      <div class="grid grid-3 mt">
        ${TEMPLATES.map((t) => `
          <div class="card" style="padding:14px;background:var(--card);box-shadow:none">
            <div class="quick-tile-ico" style="margin-bottom:8px">${Icon(t.icon)}</div>
            <strong style="display:block;margin:6px 0">${esc(t.title)}</strong>
            <p class="small muted" style="margin:0 0 10px">${esc(t.desc)}</p>
            <button class="btn small" data-tpl="${t.id}">Unlock Notebook ${Icon('chevron-right')}</button>
          </div>`).join('')}
      </div>
    </div>

    <div class="card mb" style="background:var(--bg-soft)">
      <div class="row space-between">
        <div>
          <strong>${Icon('globe')} JW.org Convention &amp; Assembly Import</strong>
          <div class="small muted">
            ${syncInfo.lastSync ? `Last sync: ${new Date(syncInfo.lastSync).toLocaleString()} · ${esc(syncInfo.note || '')}` : 'Sync published convention dates from jw.org or paste event details below to keep them cached offline.'}
          </div>
        </div>
      </div>
      <details class="mt">
        <summary class="small" style="cursor:pointer;font-weight:600;color:var(--accent-deep)">Paste event text from JW.org (offline / CORS fallback)</summary>
        <textarea id="sync-paste" placeholder="Paste convention or assembly dates from jw.org (e.g. 'Ibadan, Nigeria  Aug 14–16, 2026' or '2026 Regional Convention')…" style="min-height:80px;margin-top:8px"></textarea>
        <button class="btn secondary small mt" id="sync-paste-btn">${Icon('inbox')} Import pasted events</button>
      </details>
    </div>

    <div class="list">
      ${events.length === 0 ? '<div class="empty card"><div class="big">' + Icon('calendar') + '</div><p>No events scheduled yet. Unlock a free notebook above or add your own event.</p><a class="btn" href="#/events/new">Add your first event</a></div>' : events.map((e) => {
        const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
        const done = (e.checklist || []).filter((c) => c.done).length;
        return `<div class="list-item" data-open="${e.id}">
          <div class="row space-between">
            <span class="li-title">${esc(e.title)} ${e.source === 'jw.org' ? '<span class="badge soft-amber">JW.org</span>' : ''}</span>
            <span class="badge ${days < 0 ? '' : days <= 7 ? 'amber' : 'green'} countdown">${days < 0 ? Math.abs(days) + 'd ago' : days === 0 ? 'Today!' : 'in ' + days + 'd'}</span>
          </div>
          <div class="li-meta">${esc(e.date)}${e.location ? ' · ' + Icon('map-pin') + ' ' + esc(e.location) : ''}${e.sessions && e.sessions.length ? ' · ' + Icon('clipboard') + ' ' + e.sessions.length + ' sessions' : ''}${e.checklist && e.checklist.length ? ' · ' + Icon('check-square') + ' ' + done + '/' + e.checklist.length + ' checklist' : ''}</div>
        </div>`;
      }).join('')}
    </div>`;

  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/events/' + el.dataset.open; }));
  view.querySelectorAll('[data-tpl]').forEach((b) => b.addEventListener('click', () => {
    const created = Store.createEventFromTemplate(b.dataset.tpl);
    if (created) {
      toast('Notebook unlocked');
      location.hash = '#/events/' + created.id;
    }
  }));
  const syncBtn = view.querySelector('#sync-btn');
  if (syncBtn) syncBtn.addEventListener('click', async () => {
    syncBtn.textContent = ' Syncing…';
    syncBtn.disabled = true;
    const res = await Sync.fromJW();
    syncBtn.textContent = ' Sync from JW.org';
    syncBtn.disabled = false;
    if (res.added > 0) toast('Imported' + res.added + ' event(s) from JW.org');
    else if (res.found > 0) toast('Already up to date with JW.org');
    else toast(res.blocked ? 'Browser blocked cross-origin fetch — open the paste box below' : 'No new events found');
    Views.events(view, []);
  });
  const pasteBtn = view.querySelector('#sync-paste-btn');
  if (pasteBtn) pasteBtn.addEventListener('click', () => {
    const t = view.querySelector('#sync-paste').value.trim();
    if (t.length < 10) { toast('Paste JW.org event text first'); return; }
    const res = Sync.fromText(t);
    toast(res.added > 0 ? 'Imported ' + res.added + ' event(s) ' : 'No new dates recognized in that text');
    Views.events(view, []);
  });
};

Views.eventEditor = function (view, ev) {
  let currentEv = ev;
  const e = ev || { title: '', theme: '', date: Store.todayKey(), endDate: '', location: '', sessions: [], checklist: [], keyTakeaways: '', notes: '', source: '', audioFileId: null };
  const sessions = (e.sessions || []).map((s) => Object.assign({}, s));
  const cl = (e.checklist || []).map((c) => Object.assign({}, c));
  let audioFileId = e.audioFileId || null;

  view.innerHTML = `
    <div class="card form-card" style="max-width:860px">
      <div class="row space-between">
        <div>
          <span class="badge soft-amber">CONVENTION / ASSEMBLY NOTEBOOK</span>
          <h1 class="page-title" style="font-size:23px;margin-top:6px">${ev ? 'Edit event notebook' : 'New event notebook'}</h1>
        </div>
        <div class="row">
          <button class="btn secondary small" id="e-print">${Icon('printer')} Print / Export</button>
          <a class="btn secondary small" href="#/events">${Icon('arrow-left')} All events</a>
        </div>
      </div>

      <div class="grid grid-2 mt" style="gap:10px">
        <div><label>Event title</label><input type="text" id="e-title" value="${esc(e.title)}" placeholder="e.g. 2026 Regional Convention"></div>
        <div><label>Theme &amp; theme scripture</label><input type="text" id="e-theme" value="${esc(e.theme || '')}" placeholder="e.g. “Eternal Happiness” — Psalm 16:11"></div>
      </div>
      <div class="grid grid-3" style="gap:10px">
        <div><label>Start date</label><input type="date" id="e-date" value="${esc(e.date)}"></div>
        <div><label>End date</label><input type="date" id="e-end" value="${esc(e.endDate || '')}"></div>
        <div><label>Location</label><input type="text" id="e-loc" value="${esc(e.location || '')}" placeholder="Assembly Hall / Venue"></div>
      </div>

      <div id="e-audio" class="mt"></div>

      <hr>
      <div class="row space-between">
        <h3 style="margin:0">${Icon('clipboard')} Session-by-Session Notes</h3>
        <button type="button" class="btn secondary small" id="e-add-session">+ Add session</button>
      </div>
      <div id="e-sessions" class="mt">
        ${sessions.length === 0 ? '<p class="muted small">No sessions yet — add each talk, symposium, baptism talk, and drama part as you follow the program.</p>' : sessions.map((s, i) => `
          <div class="card" style="padding:13px;margin-bottom:10px;background:var(--bg-soft);box-shadow:none">
            <div class="row" style="gap:8px">
              <input type="text" data-s-day="${i}" value="${esc(s.day || '')}" placeholder="Day (e.g. Friday Morning)" style="flex:1;background:var(--card)">
              <input type="text" data-s-time="${i}" value="${esc(s.time || '')}" placeholder="Time" style="width:92px;background:var(--card)">
              <button type="button" class="icon-btn-card" data-s-del="${i}" title="Remove session">${Icon('trash')}</button>
            </div>
            <input type="text" data-s-part="${i}" value="${esc(s.part || '')}" placeholder="Session / talk title & speaker" style="margin-top:8px;background:var(--card)">
            <textarea data-s-notes="${i}" placeholder="Key points, scriptures, and personal takeaways…" style="min-height:70px;margin-top:8px;background:var(--card)">${esc(s.notes || '')}</textarea>
          </div>`).join('')}
      </div>

      <label>Key takeaways &amp; personal goals after this event</label>
      <textarea id="e-takeaways" placeholder="What will you apply? Who will you encourage?">${esc(e.keyTakeaways || '')}</textarea>
      <div id="e-detected" class="mt"></div>

      <label>Preparation checklist</label>
      <div class="row"><input type="text" id="e-cl" placeholder="Add a checklist item…" style="flex:1"><button class="btn secondary" id="e-cl-add">+ Add</button></div>
      <div class="list mt" id="e-cl-list">
        ${cl.map((c) => `<div class="row" style="gap:8px"><input type="checkbox" data-cl="${c.id}" ${c.done ? 'checked' : ''} style="width:auto"><span style="flex:1;${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.text)}</span><button class="icon-btn-card" data-cl-del="${c.id}">${Icon('trash')}</button></div>`).join('')}
      </div>

      <div class="row mt">
        <button class="btn" id="e-save">${Icon('save')} Save notebook</button>
        <a class="btn secondary" href="#/events">All events</a>
        ${ev ? '<button class="btn danger" id="e-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="e-status">Autosaves locally as you type.</p>
    </div>`;

  function collect() {
    sessions.forEach((s, i) => {
      const dIn = view.querySelector(`[data-s-day="${i}"]`);
      const tIn = view.querySelector(`[data-s-time="${i}"]`);
      const pIn = view.querySelector(`[data-s-part="${i}"]`);
      const nIn = view.querySelector(`[data-s-notes="${i}"]`);
      if (dIn) s.day = dIn.value.trim();
      if (tIn) s.time = tIn.value.trim();
      if (pIn) s.part = pIn.value.trim();
      if (nIn) s.notes = nIn.value;
    });
    return {
      title: view.querySelector('#e-title').value.trim() || 'Untitled event',
      theme: view.querySelector('#e-theme').value.trim(),
      date: view.querySelector('#e-date').value || Store.todayKey(),
      endDate: view.querySelector('#e-end').value,
      location: view.querySelector('#e-loc').value.trim(),
      sessions: sessions.filter((s) => s.part || s.notes),
      keyTakeaways: view.querySelector('#e-takeaways').value,
      checklist: cl,
      source: e.source || '',
      audioFileId
    };
  }
  function persist() {
    const data = collect();
    if (currentEv) currentEv = Store.update('events', currentEv.id, data);
    else currentEv = Store.insert('events', data);
    return currentEv;
  }
  function refreshDetected() {
    const d = collect();
    const combined = [d.theme, ...sessions.map((s) => s.part + ' ' + s.notes), d.keyTakeaways].join(' ');
    VoiceTools.renderDetectedScriptures(view.querySelector('#e-detected'), combined);
  }
  refreshDetected();
  VoiceTools.wireAudioWidget(view.querySelector('#e-audio'), audioFileId, (fid) => { audioFileId = fid; persist(); });

  bindEditorAutosave(view, '#e-loc', persist, () => {
    refreshDetected();
    const st = view.querySelector('#e-status');
    if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  view.querySelector('#e-add-session').addEventListener('click', () => {
    collect();
    sessions.push({ id: Store.uid(), day: '', part: '', speaker: '', time: '', notes: '' });
    const saved = persist();
    saved.sessions = sessions;
    Views.eventEditor(view, saved);
  });
  view.querySelectorAll('[data-s-del]').forEach((b) => b.addEventListener('click', () => {
    collect();
    sessions.splice(parseInt(b.dataset.sDel, 10), 1);
    const saved = persist();
    Views.eventEditor(view, saved);
  }));

  const addChecklist = () => {
    const t = view.querySelector('#e-cl').value.trim();
    if (!t) return;
    cl.push({ id: Store.uid(), text: t, done: false });
    const saved = persist();
    Views.eventEditor(view, saved);
  };
  view.querySelector('#e-cl-add').addEventListener('click', addChecklist);
  view.querySelector('#e-cl').addEventListener('keydown', (evKey) => { if (evKey.key === 'Enter') { evKey.preventDefault(); addChecklist(); } });
  view.querySelectorAll('[data-cl]').forEach((c) => c.addEventListener('change', () => {
    const item = cl.find((x) => x.id === c.dataset.cl);
    if (item) item.done = c.checked;
    persist();
    Views.eventEditor(view, currentEv);
  }));
  view.querySelectorAll('[data-cl-del]').forEach((b) => b.addEventListener('click', () => {
    const i = cl.findIndex((x) => x.id === b.dataset.clDel);
    if (i >= 0) cl.splice(i, 1);
    const saved = persist();
    Views.eventEditor(view, saved);
  }));

  view.querySelector('#e-save').addEventListener('click', () => {
    if (!view.querySelector('#e-title').value.trim()) { toast('Enter an event title first'); return; }
    persist();
    toast('Event notebook saved');
    location.hash = '#/events';
  });
  view.querySelector('#e-print').addEventListener('click', () => {
    persist();
    const d = collect();
    const lines = [
      d.title,
      d.theme,
      'Date: ' + d.date + (d.endDate ? ' – ' + d.endDate : '') + (d.location ? ' · ' + d.location : ''),
      '',
      'SESSIONS',
      ...d.sessions.map((s) => `• ${s.day}${s.time ? ' (' + s.time + ')' : ''}: ${s.part}\n  ${s.notes || ''}`),
      '',
      'KEY TAKEAWAYS',
      d.keyTakeaways || '(none yet)',
      '',
      'CHECKLIST',
      ...d.checklist.map((c) => (c.done ? '[x] ' : '[ ] ') + c.text)
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (d.title || 'event-notebook').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.txt';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Notebook exported as text file');
  });
  const del = view.querySelector('#e-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this event notebook?')) { Store.remove('events', currentEv.id); location.hash = '#/events'; }
  });
};

/* ================= JOYFUL SONG LAB ================= */
Views.songs = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.songEditor(view, null);
  if (id && Store.one('songs', id)) return Views.songEditor(view, Store.one('songs', id));

  const db = Store.get();
  const pl = view.dataset.pl || 'pl-none';
  let songs = Store.list('songs');
  if (pl === 'pl-fav') songs = songs.filter((s) => s.favorite);
  else if (pl !== 'pl-none') songs = songs.filter((s) => s.playlist === pl);
  const q = (view.dataset.q || '').toLowerCase();
  if (q) songs = songs.filter((s) => (s.title + ' ' + s.artist + ' ' + s.idea + ' ' + (s.tags || '')).toLowerCase().includes(q));
  songs.sort((a, b) => (b.favorite - a.favorite) || (b.createdAt - a.createdAt));

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Joyful Song Lab</h1>
        <p class="page-sub">Create songs, practice Kingdom Songs (<em>Sing Out Joyfully</em>) and Original Songs, record offline audio, and organise playlists — your personal music lab, ad-free.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="pl-new">+ Playlist</button>
        <a class="btn" href="#/songs/new">${Icon('music')} Create a Song</a>
      </div>
    </div>

    <div class="grid grid-3 mb">
      <div class="card" style="padding:14px">
        <strong>${Icon('music')} Create a Song</strong>
        <p class="small muted" style="margin:6px 0">Lyric, chord, and melody songwriter pad with offline audio demos.</p>
        <a class="btn small" href="#/songs/new">Open songwriter pad ${Icon('chevron-right')}</a>
      </div>
      <div class="card" style="padding:14px">
        <strong>${Icon('paperclip')} Upload a Song</strong>
        <p class="small muted" style="margin:6px 0">Attach audio files that play 100% offline on this device.</p>
        <a class="btn secondary small" href="#/songs/new">Upload audio ${Icon('chevron-right')}</a>
      </div>
      <div class="card" style="padding:14px">
        <strong>${Icon('headphones')} Explore Music</strong>
        <p class="small muted" style="margin:6px 0">Browse <em>Sing Out Joyfully</em>, Original Songs, and your own creations by playlist.</p>
        <a class="btn secondary small" href="https://www.jw.org/en/library/music-songs/" target="_blank" rel="noopener">JW.org Music Library ${Icon('external')}</a>
      </div>
    </div>

    <div class="row mb">
      <input type="text" id="s-search" placeholder="Search songs…" value="${esc(view.dataset.q || '')}" style="max-width:240px">
      <div class="chips">
        <button class="chip ${pl === 'pl-none' ? 'active' : ''}" data-pl="pl-none">All</button>
        <button class="chip fav ${pl === 'pl-fav' ? 'active' : ''}" data-pl="pl-fav">${Icon('star')} Favourites</button>
        ${db.playlists.filter((p) => p.id !== 'pl-none' && p.id !== 'pl-fav').map((p) => `<button class="chip ${pl === p.id ? 'active' : ''}" data-pl="${p.id}">${esc(p.name)}</button>`).join('')}
      </div>
    </div>
    <div class="list">
      ${songs.length === 0 ? '<div class="empty card"><div class="big">' + Icon('music') + '</div><p>No songs in this view yet — create a song, store an arrangement idea, lyric sheet, link, or attach an audio file.</p><a class="btn" href="#/songs/new">Create your first song</a></div>' : songs.map((s) => `
        <div class="list-item" data-open="${s.id}">
          <div class="row space-between">
            <span class="li-title">${esc(s.title || 'Untitled song')}${s.artist ? ' — ' + esc(s.artist) : ''}</span>
            <span>${s.fileId ? '<span class="badge green">' + Icon('headphones') + ' Offline audio</span> ' : ''}<button class="star ${s.favorite ? 'on' : ''}" data-star="${s.id}">${Icon('star')}</button></span>
          </div>
          <div class="li-meta"><span class="badge">${esc(s.kind || 'idea')}</span>${s.songNumber ? ' · Song ' + esc(s.songNumber) : ''}${s.tags ? ' · ' + esc(s.tags) : ''} · ${fmtDay(s.createdAt)}</div>
          ${s.idea ? `<div class="small muted" style="margin-top:6px">${esc((s.idea || '').slice(0, 140))}</div>` : ''}
        </div>`).join('')}
    </div>`;

  const searchIn = view.querySelector('#s-search');
  searchIn.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    view.dataset.q = e.target.value;
    Views.songs(view, []);
    const next = view.querySelector('#s-search');
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  });
  view.querySelectorAll('[data-pl]').forEach((b) => b.addEventListener('click', () => { view.dataset.pl = b.dataset.pl; Views.songs(view, []); }));
  view.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const s = Store.one('songs', b.dataset.star);
    if (s) Store.update('songs', s.id, { favorite: !s.favorite });
    Views.songs(view, []);
  }));
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/songs/' + el.dataset.open; }));
  view.querySelector('#pl-new').addEventListener('click', () => {
    const name = prompt('New playlist name:');
    if (name && name.trim()) {
      const created = Store.insert('playlists', { name: name.trim() });
      if (created) view.dataset.pl = created.id;
      Views.songs(view, []);
      toast('Playlist created');
    }
  });
};

Views.songEditor = function (view, song) {
  const db = Store.get();
  const playlists = db.playlists.filter((p) => p.id !== 'pl-none');
  const s = song || { title: '', songNumber: '', artist: '', kind: 'idea', idea: '', link: '', tags: '', playlist: (playlists[0] && playlists[0].id) || 'pl-fav', favorite: false, fileId: null };
  let fileId = s.fileId;
  view.innerHTML = `
    <div class="card form-card" style="max-width:820px">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${song ? 'Edit song' : 'Songwriter Pad — Create a Song'}</h1>
        <button class="star ${s.favorite ? 'on' : ''}" id="s-fav" title="Favourite">${Icon('star')}</button>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Title</label><input type="text" id="s-title" value="${esc(s.title)}" placeholder="Song or arrangement title"></div>
        <div><label>Artist / source</label><input type="text" id="s-artist" value="${esc(s.artist)}" placeholder="e.g. Original Songs / Personal"></div>
      </div>
      <div class="grid grid-3" style="gap:10px">
        <div><label>Type</label><select id="s-kind">
          <option value="idea" ${s.kind === 'idea' ? 'selected' : ''}>${Icon('lightbulb')} Idea / Chords</option>
          <option value="lyrics" ${s.kind === 'lyrics' ? 'selected' : ''}>${Icon('note')} Lyrics</option>
          <option value="link" ${s.kind === 'link' ? 'selected' : ''}>${Icon('link')} External link</option>
          <option value="audio" ${s.kind === 'audio' ? 'selected' : ''}>${Icon('headphones')} Offline audio</option>
        </select></div>
        <div><label>Kingdom Song #</label><input type="text" id="s-num" value="${esc(s.songNumber || '')}" placeholder="e.g. 139"></div>
        <div><label>Playlist</label><select id="s-pl">${playlists.map((p) => `<option value="${p.id}" ${s.playlist === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
      </div>
      <label>Tags</label><input type="text" id="s-tags" value="${esc(s.tags || '')}" placeholder="worship, acoustic, family-worship">
      <label>Lyrics / chords / melody &amp; practice notes</label>
      <textarea id="s-idea" placeholder="Lyrics, capo, tempo, melody idea, or why this song encourages you…">${esc(s.idea)}</textarea>
      <label>Reference link (optional)</label>
      <div class="row">
        <input type="url" id="s-link" value="${esc(s.link || '')}" placeholder="https://…" style="flex:1">
        ${s.link ? `<a class="btn secondary small" href="${esc(s.link)}" target="_blank" rel="noopener">${Icon('external')} Open</a>` : ''}
      </div>
      <div id="s-audio" class="mt"></div>
      <div class="row mt">
        <button class="btn" id="s-save">${Icon('save')} Save song</button>
        <a class="btn secondary" href="#/songs">All songs</a>
        ${song ? '<button class="btn danger" id="s-del">Delete</button>' : ''}
      </div>
      <p class="small muted">Tip: Use the offline recorder above to capture a melody demo, or upload an existing audio file — it plays 100% offline.</p>
    </div>`;

  let fav = !!s.favorite;
  view.querySelector('#s-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); });
  VoiceTools.wireAudioWidget(view.querySelector('#s-audio'), fileId, (fid) => {
    fileId = fid;
    view.querySelector('#s-kind').value = 'audio';
  });
  view.querySelector('#s-save').addEventListener('click', () => {
    const data = {
      title: view.querySelector('#s-title').value.trim(),
      songNumber: view.querySelector('#s-num').value.trim(),
      artist: view.querySelector('#s-artist').value.trim(),
      kind: view.querySelector('#s-kind').value,
      playlist: view.querySelector('#s-pl').value,
      tags: view.querySelector('#s-tags').value.trim(),
      idea: view.querySelector('#s-idea').value,
      link: view.querySelector('#s-link').value.trim(),
      favorite: fav,
      fileId
    };
    if (!data.title && !data.idea && !data.link && !fileId) { toast('Add a title, lyric, link, or audio file first'); return; }
    if (song) Store.update('songs', song.id, data);
    else Store.insert('songs', data);
    toast('Song saved');
    location.hash = '#/songs';
  });
  const del = view.querySelector('#s-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this song?')) { Store.remove('songs', song.id); location.hash = '#/songs'; }
  });
};
