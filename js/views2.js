/* Gnosis — views: Notebooks, Events (+ JW.org Sync), Song Lab */

/* ================= NOTES ================= */
Views.notes = function (view, params) {
  const id = params[0];
  const db = Store.get();
  if (id === 'new') return Views.noteEditor(view, null);
  if (id && Store.one('notes', id)) return Views.noteEditor(view, Store.one('notes', id));

  const nb = view.dataset.nb || (db.notebooks[0] && db.notebooks[0].id) || 'nb-general';
  const notes = Store.list('notes')
    .filter((n) => nb === 'all' || n.notebook === nb)
    .sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  const q = (view.dataset.q || '').toLowerCase();
  const filtered = q
    ? notes.filter((n) => (n.title + ' ' + n.body + ' ' + (Array.isArray(n.tags) ? n.tags.join(' ') : (n.tags || ''))).toLowerCase().includes(q))
    : notes;

  const previewNote = filtered[0] || null;

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Notebooks &amp; Study Library</h1>
        <p class="page-sub">Organise personal study gems, meeting highlights, and research notes into notebooks.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="nb-new">+ Notebook</button>
        <a class="btn" href="#/notes/new">📖 New note</a>
      </div>
    </div>
    <div class="notes-layout">
      <div class="card">
        <h3>Notebooks</h3>
        <div class="list">
          <button class="list-item nb-item ${nb === 'all' ? 'active' : ''}" data-nb="all">
            <span class="li-title">📚 All notes</span>
            <div class="li-meta">${Store.list('notes').length} total</div>
          </button>
          ${db.notebooks.map((n) => `<button class="list-item nb-item ${nb === n.id ? 'active' : ''}" data-nb="${n.id}">
            <span class="li-title"><span style="color:${esc(n.color || '#7a9b76')}">●</span> ${esc(n.name)}</span>
            <div class="li-meta">${Store.list('notes').filter((x) => x.notebook === n.id).length} notes</div>
          </button>`).join('')}
        </div>
      </div>

      <div class="card">
        <input type="text" id="n-search" placeholder="Filter notes…" value="${esc(view.dataset.q || '')}" style="margin-bottom:10px">
        <div class="list">
          ${filtered.length === 0 ? '<div class="empty"><div class="big">📖</div><p>No notes in this notebook yet.</p><a class="btn small" href="#/notes/new">Create note</a></div>' : filtered.map((n) => {
            const tagsTxt = Array.isArray(n.tags) ? n.tags.join(', ') : (n.tags || '');
            return `<button class="list-item note-item ${previewNote && previewNote.id === n.id ? 'active' : ''}" data-open="${n.id}">
              <span class="li-title">${n.favorite ? '★ ' : ''}${esc(n.title || 'Untitled note')}</span>
              <div class="li-meta">${fmtDay(n.updatedAt || n.createdAt)}${tagsTxt ? ' · ' + esc(tagsTxt) : ''}</div>
            </button>`;
          }).join('')}
        </div>
      </div>

      <div class="card editor" id="n-preview">
        ${previewNote ? `
          <div class="row space-between">
            <h3 style="margin:0;font-size:18px">${previewNote.favorite ? '★ ' : ''}${esc(previewNote.title || 'Untitled note')}</h3>
            <a class="btn small" href="#/notes/${previewNote.id}">✎ Edit note</a>
          </div>
          <div class="small muted" style="margin:6px 0 14px">Updated ${fmtDate(previewNote.updatedAt || previewNote.createdAt)}${(previewNote.tags && previewNote.tags.length) ? ' · Tags: ' + esc(Array.isArray(previewNote.tags) ? previewNote.tags.join(', ') : previewNote.tags) : ''}</div>
          <div style="white-space:pre-wrap;line-height:1.65">${esc(previewNote.body || 'No content yet.')}</div>
        ` : '<div class="empty"><div class="big">✎</div><p>Select a note to read or click <strong>New note</strong> to begin writing.</p></div>'}
      </div>
    </div>`;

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
  view.querySelector('#nb-new').addEventListener('click', () => {
    const name = prompt('New notebook name:');
    if (name && name.trim()) {
      const colors = ['#d98e2b', '#5f865b', '#5c8ab8', '#9b6b9e', '#c26d53'];
      const color = colors[db.notebooks.length % colors.length];
      const created = Store.insert('notebooks', { name: name.trim(), color });
      if (created) view.dataset.nb = created.id;
      Views.notes(view, []);
      toast('Notebook created ✓');
    }
  });
};

Views.noteEditor = function (view, note) {
  const db = Store.get();
  let currentNote = note;
  const n = note || { title: '', body: '', notebook: (db.notebooks[0] && db.notebooks[0].id) || 'nb-general', tags: '', favorite: false };
  view.innerHTML = `
    <div class="card form-card editor">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${note ? 'Edit study note' : 'New study note'}</h1>
        <button class="star ${n.favorite ? 'on' : ''}" id="n-fav" title="Favourite">★</button>
      </div>
      <label>Title</label><input type="text" id="n-title" value="${esc(n.title)}" placeholder="e.g. Gems from Proverbs 3">
      <div class="grid grid-2" style="gap:10px">
        <div><label>Notebook</label><select id="n-nb">${db.notebooks.map((b) => `<option value="${b.id}" ${n.notebook === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
        <div><label>Tags (comma separated)</label><input type="text" id="n-tags" value="${esc(Array.isArray(n.tags) ? n.tags.join(', ') : n.tags || '')}" placeholder="study, watchtower, gems"></div>
      </div>
      <label>Notes</label><textarea id="n-body" placeholder="Write your research, points, and cross-references…">${esc(n.body)}</textarea>
      <div class="row mt">
        <button class="btn" id="n-save">💾 Save &amp; close</button>
        <a class="btn secondary" href="#/notes">← Back to notebooks</a>
        ${note ? '<button class="btn danger" id="n-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="n-autosave-status">Autosaves locally as you type.</p>
    </div>`;

  let fav = !!n.favorite;
  const save = () => {
    const title = view.querySelector('#n-title').value.trim();
    const body = view.querySelector('#n-body').value;
    const tags = view.querySelector('#n-tags').value.split(',').map((t) => t.trim()).filter(Boolean);
    const data = { title, body, notebook: view.querySelector('#n-nb').value, tags, favorite: fav };
    if (!title && !body) return;
    if (currentNote) {
      Store.update('notes', currentNote.id, data);
    } else {
      currentNote = Store.insert('notes', data);
    }
  };
  let timer;
  ['n-title', 'n-body', 'n-tags', 'n-nb'].forEach((id2) => view.querySelector('#' + id2).addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      save();
      const st = view.querySelector('#n-autosave-status');
      if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ✓';
    }, 600);
  }));
  view.querySelector('#n-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); save(); });
  view.querySelector('#n-save').addEventListener('click', () => {
    const title = view.querySelector('#n-title').value.trim();
    const body = view.querySelector('#n-body').value.trim();
    if (!title && !body) { toast('Write a title or note body first'); return; }
    save();
    toast('Note saved ✓');
    location.hash = '#/notes';
  });
  const del = view.querySelector('#n-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this note?')) { Store.remove('notes', currentNote.id); location.hash = '#/notes'; }
  });
};

/* ================= EVENTS ================= */
Views.events = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.eventEditor(view, null);
  if (id && Store.one('events', id)) return Views.eventEditor(view, Store.one('events', id));

  const today = Store.todayKey();
  const events = Store.list('events').sort((a, b) => a.date.localeCompare(b.date));
  const syncInfo = (Store.get().meta && Store.get().meta.sync) || {};

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Events &amp; Assemblies</h1>
        <p class="page-sub">Conventions, circuit assemblies, and special meetings — with countdowns, notebooks, and checklists.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="sync-btn">🔄 Sync from JW.org</button>
        <a class="btn" href="#/events/new">📅 New event</a>
      </div>
    </div>

    <div class="card mb" style="background:var(--bg-soft)">
      <div class="row space-between">
        <div>
          <strong>🌐 JW.org Convention &amp; Assembly Import</strong>
          <div class="small muted">
            ${syncInfo.lastSync ? `Last sync: ${new Date(syncInfo.lastSync).toLocaleString()} · ${esc(syncInfo.note || '')}` : 'Sync published convention dates from jw.org or paste event details below to keep them cached offline.'}
          </div>
        </div>
      </div>
      <details class="mt">
        <summary class="small" style="cursor:pointer;font-weight:600;color:var(--accent-deep)">Paste event text from JW.org (offline / CORS fallback)</summary>
        <textarea id="sync-paste" placeholder="Paste convention or assembly dates from jw.org (e.g. 'Ibadan, Nigeria  Aug 14–16, 2026' or '2026 Regional Convention')…" style="min-height:80px;margin-top:8px"></textarea>
        <button class="btn secondary small mt" id="sync-paste-btn">📥 Import pasted events</button>
      </details>
    </div>

    <div class="list">
      ${events.length === 0 ? '<div class="empty card"><div class="big">📅</div><p>No events scheduled yet.</p><a class="btn" href="#/events/new">Add your first event</a></div>' : events.map((e) => {
        const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
        const done = (e.checklist || []).filter((c) => c.done).length;
        return `<div class="list-item" data-open="${e.id}">
          <div class="row space-between">
            <span class="li-title">${esc(e.title)} ${e.source === 'jw.org' ? '<span class="badge soft-amber">JW.org</span>' : ''}</span>
            <span class="badge ${days < 0 ? '' : days <= 7 ? 'amber' : 'green'} countdown">${days < 0 ? Math.abs(days) + 'd ago' : days === 0 ? 'Today!' : 'in ' + days + 'd'}</span>
          </div>
          <div class="li-meta">${esc(e.date)}${e.location ? ' · 📍 ' + esc(e.location) : ''}${e.checklist && e.checklist.length ? ' · ☑ ' + done + '/' + e.checklist.length + ' checklist' : ''}</div>
        </div>`;
      }).join('')}
    </div>`;

  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/events/' + el.dataset.open; }));
  const syncBtn = view.querySelector('#sync-btn');
  if (syncBtn) syncBtn.addEventListener('click', async () => {
    syncBtn.textContent = '⏳ Syncing…';
    syncBtn.disabled = true;
    const res = await Sync.fromJW();
    syncBtn.textContent = '🔄 Sync from JW.org';
    syncBtn.disabled = false;
    if (res.added > 0) toast('Imported ' + res.added + ' event(s) from JW.org ✓');
    else if (res.found > 0) toast('Already up to date with JW.org');
    else toast(res.blocked ? 'Browser blocked cross-origin fetch — open the paste box below' : 'No new events found');
    Views.events(view, []);
  });
  const pasteBtn = view.querySelector('#sync-paste-btn');
  if (pasteBtn) pasteBtn.addEventListener('click', () => {
    const t = view.querySelector('#sync-paste').value.trim();
    if (t.length < 10) { toast('Paste JW.org event text first'); return; }
    const res = Sync.fromText(t);
    toast(res.added > 0 ? 'Imported ' + res.added + ' event(s) ✓' : 'No new dates recognized in that text');
    Views.events(view, []);
  });
};

Views.eventEditor = function (view, ev) {
  let currentEv = ev;
  const e = ev || { title: '', date: Store.todayKey(), location: '', notes: '', checklist: [], source: '' };
  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${ev ? 'Edit event' : 'New event'}</h1>
        ${e.source === 'jw.org' ? '<span class="badge soft-amber">JW.org</span>' : ''}
      </div>
      <label>Event title</label><input type="text" id="e-title" value="${esc(e.title)}" placeholder="e.g. Regional Convention">
      <div class="grid grid-2" style="gap:10px">
        <div><label>Date</label><input type="date" id="e-date" value="${esc(e.date)}"></div>
        <div><label>Location</label><input type="text" id="e-loc" value="${esc(e.location)}" placeholder="Assembly Hall / Venue"></div>
      </div>
      <label>Session notes</label><textarea id="e-notes" placeholder="Program highlights, speakers, scriptures…">${esc(e.notes)}</textarea>
      <label>Preparation checklist</label>
      <div class="row"><input type="text" id="e-cl" placeholder="Add a checklist item…" style="flex:1"><button class="btn secondary" id="e-cl-add">+ Add</button></div>
      <div class="list mt" id="e-cl-list">
        ${(e.checklist || []).map((c) => `<div class="row" style="gap:8px"><input type="checkbox" data-cl="${c.id}" ${c.done ? 'checked' : ''} style="width:auto"><span style="flex:1;${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.text)}</span><button class="icon-btn-card" data-cl-del="${c.id}">🗑</button></div>`).join('')}
      </div>
      <div class="row mt">
        <button class="btn" id="e-save">💾 Save event</button>
        <a class="btn secondary" href="#/events">All events</a>
        ${ev ? '<button class="btn danger" id="e-del">Delete</button>' : ''}
      </div>
    </div>`;

  const cl = (e.checklist || []).slice();
  function persist() {
    const data = {
      title: view.querySelector('#e-title').value.trim() || 'Untitled event',
      date: view.querySelector('#e-date').value || Store.todayKey(),
      location: view.querySelector('#e-loc').value.trim(),
      notes: view.querySelector('#e-notes').value,
      checklist: cl,
      source: e.source || ''
    };
    if (currentEv) currentEv = Store.update('events', currentEv.id, data);
    else currentEv = Store.insert('events', data);
    return currentEv;
  }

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
    toast('Event saved ✓');
    location.hash = '#/events';
  });
  const del = view.querySelector('#e-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this event?')) { Store.remove('events', currentEv.id); location.hash = '#/events'; }
  });
};

/* ================= SONGS ================= */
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
        <h1 class="page-title">Song Lab &amp; Offline Audio</h1>
        <p class="page-sub">Practice notes, lyrics, arrangements, links, and audio recordings stored directly on your device.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="pl-new">+ Playlist</button>
        <a class="btn" href="#/songs/new">🎵 Add song</a>
      </div>
    </div>
    <div class="row mb">
      <input type="text" id="s-search" placeholder="Search songs…" value="${esc(view.dataset.q || '')}" style="max-width:240px">
      <div class="chips">
        <button class="chip ${pl === 'pl-none' ? 'active' : ''}" data-pl="pl-none">All</button>
        <button class="chip fav ${pl === 'pl-fav' ? 'active' : ''}" data-pl="pl-fav">★ Favourites</button>
        ${db.playlists.filter((p) => p.id !== 'pl-none' && p.id !== 'pl-fav').map((p) => `<button class="chip ${pl === p.id ? 'active' : ''}" data-pl="${p.id}">${esc(p.name)}</button>`).join('')}
      </div>
    </div>
    <div class="list">
      ${songs.length === 0 ? '<div class="empty card"><div class="big">🎵</div><p>No songs in this view yet — store an arrangement idea, lyric sheet, link, or attach an audio file.</p><a class="btn" href="#/songs/new">Add your first song</a></div>' : songs.map((s) => `
        <div class="list-item" data-open="${s.id}">
          <div class="row space-between">
            <span class="li-title">${esc(s.title || 'Untitled song')}${s.artist ? ' — ' + esc(s.artist) : ''}</span>
            <span>${s.fileId ? '<span class="badge green">🎧 Offline audio</span> ' : ''}<button class="star ${s.favorite ? 'on' : ''}" data-star="${s.id}">★</button></span>
          </div>
          <div class="li-meta"><span class="badge">${esc(s.kind || 'idea')}</span>${s.tags ? ' · ' + esc(s.tags) : ''} · ${fmtDay(s.createdAt)}</div>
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
      toast('Playlist created ✓');
    }
  });
};

Views.songEditor = function (view, song) {
  const db = Store.get();
  const playlists = db.playlists.filter((p) => p.id !== 'pl-none');
  const s = song || { title: '', artist: '', kind: 'idea', idea: '', link: '', tags: '', playlist: (playlists[0] && playlists[0].id) || 'pl-fav', favorite: false, fileId: null };
  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${song ? 'Edit song' : 'Add song / media'}</h1>
        <button class="star ${s.favorite ? 'on' : ''}" id="s-fav" title="Favourite">★</button>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Title</label><input type="text" id="s-title" value="${esc(s.title)}" placeholder="Song or arrangement title"></div>
        <div><label>Artist / source</label><input type="text" id="s-artist" value="${esc(s.artist)}" placeholder="e.g. Original Songs / Personal"></div>
      </div>
      <div class="grid grid-3" style="gap:10px">
        <div><label>Type</label><select id="s-kind">
          <option value="idea" ${s.kind === 'idea' ? 'selected' : ''}>💡 Idea / Chords</option>
          <option value="lyrics" ${s.kind === 'lyrics' ? 'selected' : ''}>📝 Lyrics</option>
          <option value="link" ${s.kind === 'link' ? 'selected' : ''}>🔗 External link</option>
          <option value="audio" ${s.kind === 'audio' ? 'selected' : ''}>🎧 Offline audio</option>
        </select></div>
        <div><label>Playlist</label><select id="s-pl">${playlists.map((p) => `<option value="${p.id}" ${s.playlist === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
        <div><label>Tags</label><input type="text" id="s-tags" value="${esc(s.tags || '')}" placeholder="worship, acoustic"></div>
      </div>
      <label>Lyrics / chords / practice notes</label><textarea id="s-idea" placeholder="Lyrics, capo, tempo, melody idea, or why this song encourages you…">${esc(s.idea)}</textarea>
      <label>Reference link (optional)</label>
      <div class="row">
        <input type="url" id="s-link" value="${esc(s.link || '')}" placeholder="https://…" style="flex:1">
        ${s.link ? `<a class="btn secondary small" href="${esc(s.link)}" target="_blank" rel="noopener">↗ Open</a>` : ''}
      </div>
      <label>Attach audio file (stored in IndexedDB on this device — plays 100% offline)</label>
      <input type="file" id="s-file" accept="audio/*">
      ${s.fileId ? '<div class="card mt" style="padding:12px;background:var(--bg-soft)"><div class="row space-between"><span class="small">🎧 Audio recording saved on this device</span><button class="btn secondary small" id="s-play">▶ Play offline</button></div><audio id="s-audio" controls style="width:100%;margin-top:10px;display:none"></audio></div>' : ''}
      <div class="row mt">
        <button class="btn" id="s-save">💾 Save song</button>
        <a class="btn secondary" href="#/songs">All songs</a>
        ${song ? '<button class="btn danger" id="s-del">Delete</button>' : ''}
      </div>
    </div>`;

  let fav = !!s.favorite;
  let fileId = s.fileId;
  view.querySelector('#s-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); });
  view.querySelector('#s-file').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    fileId = 'file-' + Store.uid();
    await Store.putFile(fileId, f);
    view.querySelector('#s-kind').value = 'audio';
    toast('Audio saved on device 🎧');
  });
  const play = view.querySelector('#s-play');
  if (play) play.addEventListener('click', async () => {
    const blob = await Store.getFile(fileId);
    if (!blob) { toast('Audio file not found on this device'); return; }
    const a = view.querySelector('#s-audio');
    a.src = URL.createObjectURL(blob);
    a.style.display = 'block';
    a.play();
  });
  view.querySelector('#s-save').addEventListener('click', () => {
    const data = {
      title: view.querySelector('#s-title').value.trim(),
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
    toast('Song saved ✓');
    location.hash = '#/songs';
  });
  const del = view.querySelector('#s-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this song?')) { Store.remove('songs', song.id); location.hash = '#/songs'; }
  });
};
