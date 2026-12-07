/* My Joy Lab — local-first data store (localStorage + IndexedDB for files) */
const Store = (() => {
  const KEY = 'myjoylab.db.v1';
  const uid = () => 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  const pad = (n) => String(n).padStart(2, '0');
  const dateKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const todayKey = () => dateKey(new Date());

  function defaults() {
    return {
      meta: { appName: 'My Joy Lab', userName: '', theme: 'light', createdAt: Date.now() },
      journal: [],   // {id, createdAt, date, title, text, category, favorite}
      habits: [],    // {id, createdAt, name, frequency, target, checks:{'YYYY-MM-DD':n}}
      notes: [],     // {id, createdAt, updatedAt, title, body, notebook, tags, favorite}
      notebooks: [{ id: 'nb-general', name: 'General', color: '#7a9b76' }],
      events: [],    // {id, createdAt, title, date, location, notes, checklist:[{id,text,done}]}
      songs: [],     // {id, createdAt, title, artist, kind, idea, link, tags, playlist, favorite, fileId}
      playlists: [{ id: 'pl-none', name: 'All songs' }, { id: 'pl-fav', name: 'Favourites' }],
      talks: [],     // {id, createdAt, title, theme, date, duration, outline:[{id,heading,points}], illustrations, notes, checklist, status}
      activity: []   // {ts, label}
    };
  }

  let db;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      const d = defaults();
      Object.assign(d, parsed);
      d.meta = Object.assign(defaults().meta, parsed.meta || {});
      return d;
    } catch (e) { return defaults(); }
  }
  db = load();

  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('save failed', e); } }
  function log(label) { db.activity.unshift({ ts: Date.now(), label }); db.activity = db.activity.slice(0, 40); }
  function get() { return db; }
  function meta(patch) { Object.assign(db.meta, patch); save(); }
  function list(col) { return db[col].slice(); }
  function one(col, id) { return db[col].find((x) => x.id === id); }
  function insert(col, item) {
    item.id = item.id || uid();
    item.createdAt = item.createdAt || Date.now();
    db[col].unshift(item); log('Added ' + colName(col)); save(); return item;
  }
  function update(col, id, patch) {
    const it = one(col, id); if (!it) return null;
    Object.assign(it, patch); it.updatedAt = Date.now(); save(); return it;
  }
  function remove(col, id) {
    const i = db[col].findIndex((x) => x.id === id);
    if (i >= 0) { db[col].splice(i, 1); log('Deleted ' + colName(col)); save(); return true; }
    return false;
  }
  function colName(col) {
    return { journal: 'journal entry', habits: 'habit', notes: 'note', events: 'event', songs: 'song', talks: 'talk prep' }[col] || col;
  }

  /* ----- habits ----- */
  function checkHabit(id, key, delta) {
    const h = one('habits', id); if (!h) return 0;
    h.checks = h.checks || {};
    h.checks[key] = Math.max(0, (h.checks[key] || 0) + delta);
    save(); return h.checks[key];
  }
  function habitStreak(h) {
    h.checks = h.checks || {};
    let s = 0; const d = new Date();
    if (!h.checks[dateKey(d)]) d.setDate(d.getDate() - 1); // today not done yet → count from yesterday
    while (h.checks[dateKey(d)] > 0) { s++; d.setDate(d.getDate() - 1); }
    return s;
  }
  function lastNDays(h, n) {
    h.checks = h.checks || {};
    const out = []; const d = new Date();
    for (let i = n - 1; i >= 0; i--) { const dd = new Date(d); dd.setDate(d.getDate() - i); out.push({ key: dateKey(dd), done: (h.checks[dateKey(dd)] || 0) > 0 }); }
    return out;
  }

  /* ----- global search ----- */
  function search(q) {
    q = (q || '').trim().toLowerCase(); if (!q) return [];
    const hits = [];
    const scan = (col, fields, label, route) => db[col].forEach((it) => {
      const hay = fields.map((f) => Array.isArray(it[f]) ? it[f].join(' ') : String(it[f] || '')).join(' ').toLowerCase();
      if (hay.includes(q)) hits.push({ col, label, route: route(it), title: it.title || it.name || it.theme || (it.text || it.body || it.idea || '').slice(0, 70) || '(untitled)' });
    });
    scan('journal', ['title', 'text', 'category'], 'Journal', (it) => '#/journal/' + it.id);
    scan('habits', ['name'], 'Habit', () => '#/habits');
    scan('notes', ['title', 'body', 'notebook', 'tags'], 'Note', (it) => '#/notes/' + it.id);
    scan('events', ['title', 'location', 'notes'], 'Event', (it) => '#/events/' + it.id);
    scan('songs', ['title', 'artist', 'idea', 'tags'], 'Song', () => '#/songs');
    scan('talks', ['title', 'theme', 'notes'], 'Talk prep', (it) => '#/talks/' + it.id);
    return hits;
  }

  /* ----- export / import / wipe ----- */
  function exportJSON() { return JSON.stringify(db, null, 2); }
  function importJSON(text) {
    const parsed = JSON.parse(text);
    const d = defaults();
    Object.assign(d, parsed);
    d.meta = Object.assign(defaults().meta, parsed.meta || {});
    db = d; save();
  }
  function wipe() { db = defaults(); save(); }

  /* ----- IndexedDB for audio files ----- */
  const idb = () => new Promise((res, rej) => {
    const rq = indexedDB.open('myjoylab-files', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('files');
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
  async function putFile(id, blob) {
    const dbh = await idb();
    return new Promise((res, rej) => {
      const tx = dbh.transaction('files', 'readwrite');
      tx.objectStore('files').put(blob, id);
      tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
    });
  }
  async function getFile(id) {
    const dbh = await idb();
    return new Promise((res, rej) => {
      const rq = dbh.transaction('files').objectStore('files').get(id);
      rq.onsuccess = () => res(rq.result || null); rq.onerror = () => rej(rq.error);
    });
  }

  /* ----- Bible helpers ----- */
  function bibleVerse(ref) { return db.bible.verses[ref] || null; }
  function saveVerse(ref, text) {
    db.bible.verses[ref] = { text, fetchedAt: Date.now(), source: 'JW.org — Watchtower Online Library (NWT Study Edition)' };
    save();
  }
  function setSync(info) { db.meta.sync = Object.assign(db.meta.sync, info); save(); }

  return { get, meta, list, one, insert, update, remove, checkHabit, habitStreak, lastNDays, todayKey, dateKey, uid, search, exportJSON, importJSON, wipe, putFile, getFile, bibleVerse, saveVerse, setSync };
})();
