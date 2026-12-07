/* My Joy Lab — views: Notes, Events, Songs, Talks, Search, Settings */

/* ================= NOTES ================= */
Views.notes = function (view, params) {
  const id = params[0];
  const db = Store.get();
  if (id === 'new') return Views.noteEditor(view, null);
  if (id && Store.one('notes', id)) return Views.noteEditor(view, Store.one('notes', id));

  const nb = view.dataset.nb || db.notebooks[0].id;
  const notes = Store.list('notes').filter((n) => n.notebook === nb).sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  const q = (view.dataset.q || '').toLowerCase();
  const filtered = q ? notes.filter((n) => (n.title + ' ' + n.body + ' ' + (n.tags || '')).toLowerCase().includes(q)) : notes;

  view.innerHTML = `
    <div class="row space-between">
      <div><h1 class="page-title">Notes & Library</h1><p class="page-sub">Study notes and personal library, organised in notebooks.</p></div>
      <div class="row">
        <button class="btn secondary" id="nb-new">+ Notebook</button>
        <a class="btn" href="#/notes/new">📖 New note</a>
      </div>
    </div>
    <div class="notes-layout">
      <div class="card">
        <h3>Notebooks</h3>
        <div class="list">
          ${db.notebooks.map((n) => `<button class="list-item nb-item ${nb === n.id ? 'active' : ''}" data-nb="${n.id}"><span class="li-title"><span style="color:${n.color}">●</span> ${esc(n.name)}</span><div class="li-meta">${Store.list('notes').filter((x) => x.notebook === n.id).length} notes</div></button>`).join('')}
        </div>
      </div>
      <div class="card">
        <input type="text" id="n-search" placeholder="Filter notes…" value="${esc(view.dataset.q || '')}" style="margin-bottom:10px">
        <div class="list">
          ${filtered.length === 0 ? '<div class="empty"><div class="big">📖</div><p>No notes here yet.</p></div>' : filtered.map((n) => `
            <button class="list-item note-item ${id === n.id ? 'active' : ''}" data-open="${n.id}">
              <span class="li-title">${n.favorite ? '★ ' : ''}${esc(n.title || 'Untitled')}</span>
              <div class="li-meta">${fmtDay(n.updatedAt || n.createdAt)}${n.tags ? ' · ' + esc(n.tags) : ''}</div>
            </button>`).join('')}
        </div>
      </div>
      <div class="card editor" id="n-preview">
        ${id ? '' : '<div class="empty"><div class="big">✎</div><p>Select a note or create a new one.</p></div>'}
      </div>
    </div>`;

  view.querySelector('#n-search').addEventListener('input', (e) => { view.dataset.q = e.target.value; Views.notes(view, []); });
  view.querySelectorAll('[data-nb]').forEach((b) => b.addEventListener('click', () => { view.dataset.nb = b.dataset.nb; Views.notes(view, []); }));
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/notes/' + el.dataset.open; }));
  view.querySelector('#nb-new').addEventListener('click', () => {
    const name = prompt('Notebook name:');
    if (name && name.trim()) { Store.insert('notebooks', { name: name.trim(), color: '#e8a33d' }); Views.notes(view, []); }
  });
};

Views.noteEditor = function (view, note) {
  const db = Store.get();
  const n = note || { title: '', body: '', notebook: db.notebooks[0].id, tags: '', favorite: false };
  view.innerHTML = `
    <div class="card form-card editor">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${note ? 'Edit note' : 'New note'}</h1>
        <button class="star ${n.favorite ? 'on' : ''}" id="n-fav">★</button>
      </div>
      <label>Title</label><input type="text" id="n-title" value="${esc(n.title)}" placeholder="Note title">
      <div class="grid grid-2" style="gap:10px">
        <div><label>Notebook</label><select id="n-nb">${db.notebooks.map((b) => `<option value="${b.id}" ${n.notebook === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
        <div><label>Tags (comma separated)</label><input type="text" id="n-tags" value="${esc(Array.isArray(n.tags) ? n.tags.join(', ') : n.tags || '')}" placeholder="study, watchtower, ideas"></div>
      </div>
      <label>Note</label><textarea id="n-body" placeholder="Write freely…">${esc(n.body)}</textarea>
      <div class="row mt">
        <button class="btn" id="n-save">💾 Save</button>
        <a class="btn secondary" href="#/notes">All notes</a>
        ${note ? '<button class="btn danger" id="n-del">Delete</button>' : ''}
      </div>
      <p class="small muted">Autosaves as you type.</p>
    </div>`;
  let fav = !!n.favorite;
  const save = () => {
    const title = view.querySelector('#n-title').value.trim();
    const body = view.querySelector('#n-body').value;
    const tags = view.querySelector('#n-tags').value.split(',').map((t) => t.trim()).filter(Boolean);
    const data = { title, body, notebook: view.querySelector('#n-nb').value, tags, favorite: fav };
    if (note) Store.update('notes', note.id, data); else Store.insert('notes', data);
  };
  let timer;
  ['n-title', 'n-body', 'n-tags', 'n-nb'].forEach((id2) => view.querySelector('#' + id2).addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { save(); toast('Autosaved ✓'); }, 600); }));
  view.querySelector('#n-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); save(); });
  view.querySelector('#n-save').addEventListener('click', () => { save(); toast('Saved ✓'); location.hash = '#/notes'; });
  const del = view.querySelector('#n-del');
  if (del) del.addEventListener('click', () => { if (confirm('Delete this note?')) { Store.remove('notes', note.id); location.hash = '#/notes'; } });
};

/* ================= EVENTS ================= */
Views.events = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.eventEditor(view, null);
  if (id && Store.one('events', id)) return Views.eventEditor(view, Store.one('events', id));
  const today = Store.todayKey();
  const events = Store.list('events').sort((a, b) => a.date.localeCompare(b.date));
  view.innerHTML = `
    <div class="row space-between">
      <div><h1 class="page-title">Events</h1><p class="page-sub">Conventions, assemblies, meetings — with countdowns, notes and checklists.</p></div>
      <a class="btn" href="#/events/new">📅 New event</a>
    </div>
    <div class="list">
      ${events.length === 0 ? '<div class="empty card"><div class="big">📅</div><p>No events yet.</p><a class="btn" href="#/events/new">Add your first event</a></div>' : events.map((e) => {
        const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
        const done = (e.checklist || []).filter((c) => c.done).length;
        return `<div class="list-item" data-open="${e.id}">
          <div class="row space-between"><span class="li-title">${esc(e.title)}</span>
          <span class="badge ${days < 0 ? '' : days <= 7 ? 'amber' : 'green'} countdown">${days < 0 ? Math.abs(days) + 'd ago' : days === 0 ? 'Today!' : 'in ' + days + 'd'}</span></div>
          <div class="li-meta">${esc(e.date)}${e.location ? ' · 📍 ' + esc(e.location) : ''}${e.checklist && e.checklist.length ? ' · ☑ ' + done + '/' + e.checklist.length : ''}</div>
        </div>`;
      }).join('')}
    </div>`;
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/events/' + el.dataset.open; }));
  const syncBtn = view.querySelector('#sync-btn');
  if (syncBtn) syncBtn.addEventListener('click', async () => {
    syncBtn.textContent = '⏳ Syncing…'; syncBtn.disabled = true;
    const res = await Sync.fromJW();
    syncBtn.textContent = '🔄 Sync from JW.org'; syncBtn.disabled = false;
    if (res.added > 0) toast('Imported ' + res.added + ' event(s) from JW.org ✓ (cached offline)');
    else if (res.found > 0) toast('Already up to date — nothing new on JW.org');
    else toast(res.blocked ? 'Direct fetch blocked — try the paste option below' : 'Nothing found — you may be offline');
    Views.events(view, []);
  });
  const pasteBtn = view.querySelector('#sync-paste-btn');
  if (pasteBtn) pasteBtn.addEventListener('click', () => {
    const t = view.querySelector('#sync-paste').value.trim();
    if (t.length < 20) { toast('Paste JW.org page text first'); return; }
    const res = Sync.fromText(t);
    toast(res.added > 0 ? 'Imported ' + res.added + ' event(s) ✓' : 'No new events found in that text');
    Views.events(view, []);
  });
};

Views.eventEditor = function (view, ev) {
  const e = ev || { title: '', date: Store.todayKey(), location: '', notes: '', checklist: [] };
  view.innerHTML = `
    <div class="card form-card">
      <h1 class="page-title" style="font-size:22px">${ev ? 'Edit event' : 'New event'}</h1>
      <label>Title</label><input type="text" id="e-title" value="${esc(e.title)}" placeholder="e.g. 2026 Convention">
      <div class="grid grid-2" style="gap:10px">
        <div><label>Date</label><input type="date" id="e-date" value="${esc(e.date)}"></div>
        <div><label>Location</label><input type="text" id="e-loc" value="${esc(e.location)}" placeholder="Optional"></div>
      </div>
      <label>Notes</label><textarea id="e-notes" placeholder="Notebook for this event…">${esc(e.notes)}</textarea>
      <label>Checklist</label>
      <div class="row"><input type="text" id="e-cl" placeholder="Add an item…" style="flex:1"><button class="btn secondary" id="e-cl-add">+</button></div>
      <div class="list mt" id="e-cl-list">
        ${e.checklist.map((c) => `<div class="row" style="gap:8px"><input type="checkbox" data-cl="${c.id}" ${c.done ? 'checked' : ''} style="width:auto"><span style="flex:1;${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.text)}</span><button class="icon-btn-card" data-cl-del="${c.id}">🗑</button></div>`).join('')}
      </div>
      <div class="row mt">
        <button class="btn" id="e-save">💾 Save</button>
        <a class="btn secondary" href="#/events">All events</a>
        ${ev ? '<button class="btn danger" id="e-del">Delete</button>' : ''}
      </div>
    </div>`;
  const cl = e.checklist;
  view.querySelector('#e-cl-add').addEventListener('click', () => {
    const t = view.querySelector('#e-cl').value.trim(); if (!t) return;
    cl.push({ id: Store.uid(), text: t, done: false });
    save(); Views.eventEditor(view, Store.one('events', e.id) || e); view.querySelector('#e-cl').value = '';
  });
  view.querySelectorAll('[data-cl]').forEach((c) => c.addEventListener('change', () => {
    const item = cl.find((x) => x.id === c.dataset.cl); if (item) item.done = c.checked; save();
  }));
  view.querySelectorAll('[data-cl-del]').forEach((b) => b.addEventListener('click', () => {
    const i = cl.findIndex((x) => x.id === b.dataset.clDel); if (i >= 0) cl.splice(i, 1); save(); Views.eventEditor(view, Store.one('events', e.id) || e);
  }));
  function save() {
    const data = { title: view.querySelector('#e-title').value.trim(), date: view.querySelector('#e-date').value, location: view.querySelector('#e-loc').value.trim(), notes: view.querySelector('#e-notes').value, checklist: cl };
    if (ev) Store.update('events', ev.id, data); else Store.insert('events', data);
  }
  view.querySelector('#e-save').addEventListener('click', () => { save(); toast('Saved ✓'); location.hash = '#/events'; });
  const del = view.querySelector('#e-del');
  if (del) del.addEventListener('click', () => { if (confirm('Delete this event?')) { Store.remove('events', ev.id); location.hash = '#/events'; } });
};

/* ================= SONGS ================= */
Views.songs = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.songEditor(view, null);
  const db = Store.get();
  const pl = view.dataset.pl || 'pl-none';
  let songs = Store.list('songs');
  if (pl === 'pl-fav') songs = songs.filter((s) => s.favorite);
  else if (pl !== 'pl-none') songs = songs.filter((s) => s.playlist === pl);
  const q = (view.dataset.q || '').toLowerCase();
  if (q) songs = songs.filter((s) => (s.title + ' ' + s.artist + ' ' + s.idea + ' ' + (s.tags || '')).toLowerCase().includes(q));
  songs.sort((a, b) => (b.favorite - a.favorite) || (b.createdAt - a.createdAt));

  view.innerHTML = `
    <div class="row space-between">
      <div><h1 class="page-title">Songs & music</h1><p class="page-sub">Ideas, lyrics, links, playlists — and audio files you save on this device. Fully offline.</p></div>
      <a class="btn" href="#/songs/new">🎵 Add</a>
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
      ${songs.length === 0 ? '<div class="empty card"><div class="big">🎵</div><p>No songs yet — store an idea, a lyric, a link, or attach an audio file.</p><a class="btn" href="#/songs/new">Add one</a></div>' : songs.map((s) => `
        <div class="list-item" data-open="${s.id}">
          <div class="row space-between">
            <span class="li-title">${esc(s.title || 'Untitled')}${s.artist ? ' — ' + esc(s.artist) : ''}</span>
            <span><button class="star ${s.favorite ? 'on' : ''}" data-star="${s.id}">★</button>${s.fileId ? ' 🎧' : ''}</span>
          </div>
          <div class="li-meta"><span class="badge">${esc(s.kind || 'idea')}</span>${s.tags ? ' · ' + esc(s.tags) : ''} · ${fmtDay(s.createdAt)}</div>
          ${s.idea ? `<div class="small muted" style="margin-top:6px">${esc((s.idea || '').slice(0, 120))}</div>` : ''}
        </div>`).join('')}
    </div>`;
  view.querySelector('#s-search').addEventListener('input', (e) => { view.dataset.q = e.target.value; Views.songs(view, []); });
  view.querySelectorAll('[data-pl]').forEach((b) => b.addEventListener('click', () => { view.dataset.pl = b.dataset.pl; Views.songs(view, []); }));
  view.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const s = Store.one('songs', b.dataset.star); Store.update('songs', s.id, { favorite: !s.favorite }); Views.songs(view, []); }));
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/songs/' + el.dataset.open; }));
};

Views.songEditor = function (view, song) {
  const db = Store.get();
  const s = song || { title: '', artist: '', kind: 'idea', idea: '', link: '', tags: '', playlist: db.playlists[0].id, favorite: false, fileId: null };
  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between"><h1 class="page-title" style="font-size:22px">${song ? 'Edit song' : 'New song / media'}</h1>
      <button class="star ${s.favorite ? 'on' : ''}" id="s-fav">★</button></div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Title</label><input type="text" id="s-title" value="${esc(s.title)}" placeholder="Song or idea title"></div>
        <div><label>Artist / source</label><input type="text" id="s-artist" value="${esc(s.artist)}" placeholder="Optional"></div>
      </div>
      <div class="grid grid-3" style="gap:10px">
        <div><label>Type</label><select id="s-kind"><option value="idea" ${s.kind === 'idea' ? 'selected' : ''}>💡 Idea</option><option value="lyrics" ${s.kind === 'lyrics' ? 'selected' : ''}>📝 Lyrics</option><option value="link" ${s.kind === 'link' ? 'selected' : ''}>🔗 Link</option><option value="audio" ${s.kind === 'audio' ? 'selected' : ''}>🎧 Audio file</option></select></div>
        <div><label>Playlist</label><select id="s-pl">${db.playlists.filter((p) => p.id !== 'pl-none').map((p) => `<option value="${p.id}" ${s.playlist === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
        <div><label>Tags</label><input type="text" id="s-tags" value="${esc(s.tags || '')}" placeholder="worship, upbeat"></div>
      </div>
      <label>Idea / lyrics / notes</label><textarea id="s-idea" placeholder="Lyrics, melody idea, chords, why it matters…">${esc(s.idea)}</textarea>
      <label>Link (optional)</label><input type="url" id="s-link" value="${esc(s.link || '')}" placeholder="https://…">
      <label>Attach audio file (stored on this device, plays offline)</label>
      <input type="file" id="s-file" accept="audio/*">
      ${s.fileId ? '<p class="small">🎧 An audio file is attached. <button class="btn secondary small" id="s-play">▶ Play</button> <audio id="s-audio" controls style="width:100%;margin-top:8px;display:none"></audio></p>' : ''}
      <div class="row mt">
        <button class="btn" id="s-save">💾 Save</button>
        <a class="btn secondary" href="#/songs">All songs</a>
        ${song ? '<button class="btn danger" id="s-del">Delete</button>' : ''}
      </div>
    </div>`;
  let fav = !!s.favorite, fileId = s.fileId;
  view.querySelector('#s-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); });
  view.querySelector('#s-file').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    fileId = 'file-' + Store.uid();
    await Store.putFile(fileId, f);
    toast('Audio saved on device 🎧');
  });
  const play = view.querySelector('#s-play');
  if (play) play.addEventListener('click', async () => {
    const blob = await Store.getFile(s.fileId);
    if (!blob) { toast('Audio file missing'); return; }
    const a = view.querySelector('#s-audio');
    a.src = URL.createObjectURL(blob); a.style.display = 'block'; a.play();
  });
  view.querySelector('#s-save').addEventListener('click', () => {
    const data = {
      title: view.querySelector('#s-title').value.trim(), artist: view.querySelector('#s-artist').value.trim(),
      kind: view.querySelector('#s-kind').value, playlist: view.querySelector('#s-pl').value,
      tags: view.querySelector('#s-tags').value.trim(), idea: view.querySelector('#s-idea').value,
      link: view.querySelector('#s-link').value.trim(), favorite: fav, fileId
    };
    if (!data.title && !data.idea && !data.link && !fileId) { toast('Add something first 🎵'); return; }
    if (song) Store.update('songs', song.id, data); else Store.insert('songs', data);
    toast('Saved ✓'); location.hash = '#/songs';
  });
  const del = view.querySelector('#s-del');
  if (del) del.addEventListener('click', () => { if (confirm('Delete this item?')) { Store.remove('songs', song.id); location.hash = '#/songs'; } });
};
