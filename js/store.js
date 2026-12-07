/* Gnosis — local-first data store (localStorage + IndexedDB for files) */
const Store = (() => {
  const KEY = 'gnosis.db.v2';
  const LEGACY_KEY = 'myjoylab.db.v1';
  const uid = () => 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  const pad = (n) => String(n).padStart(2, '0');
  const dateKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const todayKey = () => dateKey(new Date());

  function defaults() {
    return {
      meta: {
        appName: 'Gnosis',
        userName: '',
        theme: 'light',
        createdAt: Date.now(),
        onboarded: false,
        sync: { lastSync: null, count: 0, added: 0, note: 'not synced yet' }
      },
      journal: [],   // {id, createdAt, date, title, text, category, favorite}
      habits: [],    // {id, createdAt, name, frequency, target, checks:{'YYYY-MM-DD':n}}
      notes: [],     // {id, createdAt, updatedAt, title, body, notebook, tags, favorite}
      notebooks: [
        { id: 'nb-general', name: 'Personal Study', color: '#7a9b76' },
        { id: 'nb-meetings', name: 'Midweek & Weekend', color: '#e8a33d' },
        { id: 'nb-ministry', name: 'Ministry & Gems', color: '#5c8ab8' }
      ],
      events: [],    // {id, createdAt, title, date, location, notes, checklist:[{id,text,done}], source}
      songs: [],     // {id, createdAt, title, artist, kind, idea, link, tags, playlist, favorite, fileId}
      playlists: [
        { id: 'pl-none', name: 'All songs' },
        { id: 'pl-fav', name: 'Favourites' },
        { id: 'pl-worship', name: 'Kingdom Songs & Original' },
        { id: 'pl-calm', name: 'Quiet Reflection' }
      ],
      talks: [],     // {id, createdAt, title, theme, date, duration, outline:[{id,heading,points}], illustrations, notes, checklist, status}
      bible: {
        verses: {},  // { 'John 3:16': { text, fetchedAt, source } }
        studies: [], // { id, createdAt, ref, note, xrefs, tags, highlight }
        plan: [],    // { id, createdAt, ref, done }
        memory: []   // { id, createdAt, ref, level }
      },
      activity: []   // {ts, label}
    };
  }

  function resolveCol(path) {
    const parts = String(path).split('.');
    let cur = db;
    for (const p of parts) {
      if (cur == null) return null;
      cur = cur[p];
    }
    return Array.isArray(cur) ? cur : null;
  }

  let db;
  function normalize(parsed) {
    const d = defaults();
    if (!parsed || typeof parsed !== 'object') return d;
    Object.assign(d, parsed);
    d.meta = Object.assign(defaults().meta, parsed.meta || {});
    if (d.meta.appName === 'My Joy Lab') d.meta.appName = 'Gnosis';
    d.meta.sync = Object.assign(defaults().meta.sync, (parsed.meta && parsed.meta.sync) || {});
    d.bible = Object.assign(defaults().bible, parsed.bible || {});
    d.bible.verses = Object.assign({}, (parsed.bible && parsed.bible.verses) || {});
    d.bible.studies = Array.isArray(parsed.bible && parsed.bible.studies) ? parsed.bible.studies : [];
    d.bible.plan = Array.isArray(parsed.bible && parsed.bible.plan) ? parsed.bible.plan : [];
    d.bible.memory = Array.isArray(parsed.bible && parsed.bible.memory) ? parsed.bible.memory : [];
    return d;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return defaults();
      return normalize(JSON.parse(raw));
    } catch (e) { return defaults(); }
  }
  db = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('save failed', e); }
  }
  function log(label) { db.activity.unshift({ ts: Date.now(), label }); db.activity = db.activity.slice(0, 50); }
  function get() { return db; }
  function meta(patch) { Object.assign(db.meta, patch); save(); }

  function list(col) {
    const arr = resolveCol(col);
    return arr ? arr.slice() : [];
  }
  function one(col, id) {
    const arr = resolveCol(col);
    return arr ? arr.find((x) => x.id === id) : null;
  }
  function insert(col, item) {
    const arr = resolveCol(col);
    if (!arr) return null;
    item.id = item.id || uid();
    item.createdAt = item.createdAt || Date.now();
    arr.unshift(item);
    log('Added ' + colName(col));
    save();
    return item;
  }
  function update(col, id, patch) {
    const it = one(col, id);
    if (!it) return null;
    Object.assign(it, patch);
    it.updatedAt = Date.now();
    save();
    return it;
  }
  function remove(col, id) {
    const arr = resolveCol(col);
    if (!arr) return false;
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) { arr.splice(i, 1); log('Deleted ' + colName(col)); save(); return true; }
    return false;
  }
  function colName(col) {
    return {
      journal: 'journal entry',
      habits: 'habit',
      notes: 'note',
      notebooks: 'notebook',
      events: 'event',
      songs: 'song',
      playlists: 'playlist',
      talks: 'talk prep',
      'bible.studies': 'Bible study note',
      'bible.plan': 'reading plan item',
      'bible.memory': 'memory verse'
    }[col] || col;
  }

  /* ----- habits ----- */
  function checkHabit(id, key, delta) {
    const h = one('habits', id); if (!h) return 0;
    h.checks = h.checks || {};
    h.checks[key] = Math.max(0, (h.checks[key] || 0) + delta);
    if (delta > 0) log('Checked habit: ' + h.name);
    save(); return h.checks[key];
  }
  function habitStreak(h) {
    h.checks = h.checks || {};
    let s = 0; const d = new Date();
    if (!h.checks[dateKey(d)]) d.setDate(d.getDate() - 1);
    while (h.checks[dateKey(d)] > 0) { s++; d.setDate(d.getDate() - 1); }
    return s;
  }
  function lastNDays(h, n) {
    h.checks = h.checks || {};
    const out = []; const d = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const dd = new Date(d);
      dd.setDate(d.getDate() - i);
      out.push({ key: dateKey(dd), done: (h.checks[dateKey(dd)] || 0) > 0 });
    }
    return out;
  }

  /* ----- global search ----- */
  function search(q) {
    q = (q || '').trim().toLowerCase(); if (!q) return [];
    const hits = [];
    const scan = (col, fields, label, route) => list(col).forEach((it) => {
      const hay = fields.map((f) => Array.isArray(it[f]) ? it[f].join(' ') : String(it[f] || '')).join(' ').toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          col,
          label,
          route: route(it),
          title: it.title || it.name || it.ref || it.theme || (it.text || it.body || it.note || it.idea || '').slice(0, 70) || '(untitled)'
        });
      }
    });
    scan('journal', ['title', 'text', 'category'], 'Journal', (it) => '#/journal/' + it.id);
    scan('habits', ['name'], 'Habit', () => '#/habits');
    scan('notes', ['title', 'body', 'notebook', 'tags'], 'Note', (it) => '#/notes/' + it.id);
    scan('events', ['title', 'location', 'notes'], 'Event', (it) => '#/events/' + it.id);
    scan('songs', ['title', 'artist', 'idea', 'tags'], 'Song', (it) => '#/songs/' + it.id);
    scan('talks', ['title', 'theme', 'notes', 'illustrations'], 'Talk prep', (it) => '#/talks/' + it.id);
    scan('bible.studies', ['ref', 'note', 'xrefs', 'tags'], 'Bible study', (it) => '#/bible/' + encodeURIComponent(it.ref));
    Object.keys(db.bible.verses || {}).forEach((ref) => {
      const v = db.bible.verses[ref];
      if ((ref + ' ' + (v && v.text || '')).toLowerCase().includes(q)) {
        hits.push({ col: 'bible.verses', label: 'Cached verse', route: '#/bible/' + encodeURIComponent(ref), title: ref + ' — ' + String(v.text || '').slice(0, 60) });
      }
    });
    return hits;
  }

  /* ----- Demo / starter seed so testers can immediately experience a rich app ----- */
  function seedDemo() {
    const now = Date.now();
    const d0 = todayKey();
    const plusDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dateKey(d); };
    const checksA = {};
    const checksB = {};
    for (let i = 0; i < 6; i++) checksA[plusDays(-i)] = 1;
    for (let i = 1; i < 4; i++) checksB[plusDays(-i)] = 1;

    db.journal = [
      {
        id: uid(),
        createdAt: now - 3600e3 * 5,
        date: d0,
        title: 'Quiet morning & a clear mind',
        text: 'Started the morning reading Psalm 23 before checking any messages. Having everything in one calm offline space makes it much easier to reflect without distractions.',
        category: 'Gratitude',
        favorite: true
      },
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        date: plusDays(-2),
        title: 'Encouraging conversation in the ministry',
        text: 'Shared Isaiah 41:10 with someone going through a stressful week. Their face lit up at the reminder of steady support and peace.',
        category: 'Ministry',
        favorite: false
      }
    ];

    db.habits = [
      { id: uid(), createdAt: now - 86400e3 * 10, name: 'Daily Bible reading', frequency: 'daily', target: 1, checks: checksA },
      { id: uid(), createdAt: now - 86400e3 * 8, name: 'Personal study & meditation', frequency: 'daily', target: 1, checks: checksB },
      { id: uid(), createdAt: now - 86400e3 * 7, name: 'Prepare for midweek meeting', frequency: 'weekly', target: 1, checks: { [d0]: 1 } }
    ];

    db.notes = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 3,
        updatedAt: now - 3600e3 * 12,
        title: 'Gems from Proverbs 3 — Trust & Practical Wisdom',
        body: 'Key takeaway from Proverbs 3:5, 6:\n• Trusting with "all your heart" contrasts with leaning on limited human perspective.\n• Making paths straight means clear moral and spiritual direction even under uncertainty.\n\nCross-check with Philippians 4:6, 7 on peace guarding the heart.',
        notebook: 'nb-general',
        tags: ['proverbs', 'wisdom', 'gems'],
        favorite: true
      },
      {
        id: uid(),
        createdAt: now - 86400e3,
        updatedAt: now - 86400e3,
        title: 'Weekend Watchtower Study Highlights',
        body: 'Paragraph 4: Practical ways to encourage fellow believers — active listening, specific commendation, and remembering small details.',
        notebook: 'nb-meetings',
        tags: ['watchtower', 'encouragement'],
        favorite: false
      }
    ];

    db.events = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 4,
        title: 'Regional Convention — "Pure Worship"',
        date: plusDays(18),
        location: 'Assembly Hall',
        notes: 'Bring notebook, Bible, water bottle, and review Friday morning symposium scriptures.',
        checklist: [
          { id: uid(), text: 'Confirm travel & parking group', done: true },
          { id: uid(), text: 'Pack light lunch & water', done: false },
          { id: uid(), text: 'Download program PDF for offline viewing', done: true }
        ],
        source: 'jw.org'
      },
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        title: 'Circuit Assembly',
        date: plusDays(54),
        location: 'Main Auditorium',
        notes: 'Morning session starts at 9:40 AM.',
        checklist: [
          { id: uid(), text: 'Invite Bible study student', done: false }
        ]
      }
    ];

    db.bible.verses = {
      'Psalm 23:1': {
        text: 'Jehovah is my Shepherd. I will lack nothing.',
        fetchedAt: now - 86400e3 * 2,
        source: 'JW.org — Watchtower Online Library (NWT Study Edition)'
      },
      'Proverbs 3:5': {
        text: 'Trust in Jehovah with all your heart, and do not rely on your own understanding.',
        fetchedAt: now - 86400e3,
        source: 'JW.org — Watchtower Online Library (NWT Study Edition)'
      },
      'Isaiah 41:10': {
        text: 'Do not be afraid, for I am with you. Do not be anxious, for I am your God. I will fortify you, yes, I will help you.',
        fetchedAt: now - 3600e3 * 6,
        source: 'JW.org — Watchtower Online Library (NWT Study Edition)'
      }
    };

    db.bible.studies = [
      {
        id: uid(),
        createdAt: now - 86400e3,
        ref: 'Proverbs 3:5',
        note: 'Notice the contrast between wholehearted trust and isolated self-reliance. Wisdom grows when prayer precedes decisions.',
        xrefs: 'Psalm 37:5; Philippians 4:6, 7',
        tags: 'trust, wisdom, prayer',
        highlight: 'yellow'
      },
      {
        id: uid(),
        createdAt: now - 3600e3 * 4,
        ref: 'Isaiah 41:10',
        note: 'Three progressive assurances: presence ("I am with you"), relationship ("I am your God"), and active strength ("I will fortify you").',
        xrefs: 'Psalm 46:1; 2 Corinthians 4:7',
        tags: 'courage, peace, comfort',
        highlight: 'green'
      }
    ];

    db.bible.plan = [
      { id: uid(), createdAt: now - 86400e3 * 3, ref: 'Psalm 23', done: true },
      { id: uid(), createdAt: now - 86400e3 * 2, ref: 'Proverbs 3', done: true },
      { id: uid(), createdAt: now - 86400e3, ref: 'Isaiah 41', done: false },
      { id: uid(), createdAt: now, ref: 'Matthew 5', done: false }
    ];

    db.bible.memory = [
      { id: uid(), createdAt: now - 86400e3 * 3, ref: 'Proverbs 3:5', level: 3 },
      { id: uid(), createdAt: now - 86400e3 * 2, ref: 'Isaiah 41:10', level: 2 },
      { id: uid(), createdAt: now, ref: 'Psalm 23:1', level: 1 }
    ];

    db.songs = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        title: 'Everlasting Peace (Acoustic Arrangement)',
        artist: 'Personal Practice',
        kind: 'idea',
        idea: 'Gentle fingerpicking in C major — Capo 2nd fret. Great tempo for quiet evening reflection.',
        link: 'https://www.jw.org/en/library/music-songs/',
        tags: 'acoustic, calm, practice',
        playlist: 'pl-calm',
        favorite: true,
        fileId: null
      }
    ];

    db.talks = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        updatedAt: now - 3600e3 * 3,
        title: 'How Practical Wisdom Protects Our Peace',
        theme: 'Applying Proverbs 3:5, 6 in daily decisions',
        date: plusDays(9),
        duration: 5,
        outline: [
          { id: uid(), heading: '1. Introduction (45 sec)', points: 'Everyday life brings rapid choices.\nWhere do we look first for reliable direction?' },
          { id: uid(), heading: '2. Read & Unpack Proverbs 3:5, 6 (2.5 min)', points: 'Explain "do not rely on your own understanding".\nShow how prayer + Bible principles work together.' },
          { id: uid(), heading: '3. Practical Application (1.5 min)', points: 'Pause before reacting.\nLeave listeners with one clear question to apply this week.' }
        ],
        illustrations: 'Like using a calibrated compass in fog rather than guessing by landmarks you can barely see.',
        notes: 'Keep warm eye contact and pause briefly before reading Proverbs 3:5.',
        checklist: [
          { id: uid(), text: 'Verify scripture transitions', done: true },
          { id: uid(), text: 'Time full run-through aloud under 5:00', done: false }
        ],
        status: 'in progress'
      }
    ];

    db.meta.onboarded = true;
    log('Loaded sample workspace data');
    save();
  }

  /* ----- export / import / wipe ----- */
  function exportJSON() { return JSON.stringify(db, null, 2); }
  function importJSON(text) {
    db = normalize(JSON.parse(text));
    save();
  }
  function wipe() { db = defaults(); db.meta.onboarded = true; save(); }

  /* ----- IndexedDB for audio files ----- */
  const idb = () => new Promise((res, rej) => {
    const rq = indexedDB.open('gnosis-files', 1);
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
  function saveVerse(ref, text, source) {
    db.bible.verses[ref] = {
      text,
      fetchedAt: Date.now(),
      source: source || 'JW.org — Watchtower Online Library (NWT Study Edition)'
    };
    log('Cached scripture: ' + ref);
    save();
  }
  function setSync(info) {
    db.meta.sync = Object.assign(db.meta.sync || {}, info);
    save();
  }

  return {
    get, save, meta, list, one, insert, update, remove,
    checkHabit, habitStreak, lastNDays, todayKey, dateKey, uid,
    search, seedDemo, exportJSON, importJSON, wipe,
    putFile, getFile, bibleVerse, saveVerse, setSync
  };
})();
