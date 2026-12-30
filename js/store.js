/* Gnosis — Offline-First Theocratic Data Store (localStorage + IndexedDB for voice & audio) */

/* Session-scoped storage that never throws (falls back to memory if the browser blocks storage) */
const SafeSession = (() => {
  const mem = {};
  return {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { mem[k] = String(v); } },
    remove(k) { try { sessionStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
})();

/* Autosave helper for editors: persists immediately on every keystroke (so nothing is lost when you
   navigate away), then runs a debounced follow-up (scripture detection, status text).
   Listeners live on the editor card — not on #view — so they are discarded when the view re-renders,
   and the follow-up is skipped when the editor is no longer on screen. */
function bindEditorAutosave(view, markerSelector, saveNow, afterSave) {
  const card = view.querySelector('[data-editor]') || view.firstElementChild;
  if (!card) return;
  let timer;
  card.addEventListener('input', () => {
    saveNow();
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!view.querySelector(markerSelector)) return;
      afterSave();
    }, 400);
  });
}

/* Notebook colors are stored as semantic hue keys so CSS owns every display color. */
const SECTION_COLORS = ['gold', 'green', 'yellow', 'terra'];
const LEGACY_SECTION_COLORS = {
  '#C8962E': 'gold', '#A8D59B': 'green', '#F2C230': 'yellow', '#B8542E': 'terra'
};
const sectionColorHue = (color) => SECTION_COLORS.includes(color)
  ? color
  : LEGACY_SECTION_COLORS[String(color || '').toUpperCase()] || '';

const Store = (() => {
  const KEY = 'gnosis.db.v3';
  const LEGACY_KEYS = ['gnosis.db.v2', 'myjoylab.db.v1'];
  const uid = () => 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  const pad = (n) => String(n).padStart(2, '0');
  const dateKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const monthKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1);
  const todayKey = () => dateKey(new Date());
  const currentMonthKey = () => monthKey(new Date());

  /* Monday-start week key (YYYY-MM-DD of Monday) for meeting weeks */
  function weekKey(d = new Date()) {
    const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const day = dt.getDay(); // 0=Sun..6=Sat
    const diff = (day === 0 ? -6 : 1 - day);
    dt.setDate(dt.getDate() + diff);
    return dateKey(dt);
  }

  function weekLabel(mondayIso) {
    const dt = new Date(mondayIso + 'T00:00:00');
    const sun = new Date(dt);
    sun.setDate(dt.getDate() + 6);
    const fmt = (x, yr) => x.toLocaleDateString(undefined, Object.assign({ month: 'short', day: 'numeric' }, yr ? { year: 'numeric' } : {}));
    return fmt(dt, false) + ' – ' + fmt(sun, true);
  }

  function defaults() {
    return {
      meta: {
        appName: 'Gnosis',
        userName: '',
        congregation: '',
        role: 'publisher', // publisher | auxiliary | regular | special
        monthlyHourGoal: 50,
        theme: 'light',
        palette: 'terra', // terra | gold | yellow | green
        fontScale: 'normal', // normal | large
        pinHash: '', // optional local screen lock only; not encryption or an access-control boundary
        createdAt: Date.now(),
        onboarded: false,
        schedule: {
          midweekDay: 3,       // 0=Sun..6=Sat (3 = Wednesday)
          midweekTime: '19:00',
          weekendDay: 0,       // 0 = Sunday
          weekendTime: '10:00',
          familyWorshipDay: 1, // 1 = Monday
          familyWorshipTime: '19:30',
          memorialDate: '2027-03-22',
          coVisitDate: ''
        },
        yeartext: {
          year: '2026–2027',
          scripture: 'Matthew 5:3',
          text: 'Happy are those conscious of their spiritual need.'
        },
        sync: { lastSync: null, count: 0, added: 0, note: 'nothing imported yet' },
        backup: { lastExportAt: 0, lastSnapshotAt: 0, nudgeDismissedAt: 0 },
        seenVersion: ''
      },
      journal: [], // {id, createdAt, date, title, text, category, scripture, favorite, private}
      habits: [],  // {id, createdAt, name, frequency, target, checks:{'YYYY-MM-DD':n}}
      notes: [],   // {id, createdAt, updatedAt, section, title, body, tags, favorite, pinned, scripture, source, evidence, application, status, audioFileId}
      sections: [  // Notebook sections — built-ins first, then your own
        { id: 'inbox', name: 'Inbox', icon: 'inbox', color: 'gold', builtin: true, hint: 'Quick captures waiting to be filed into a section.' },
        { id: 'note', name: 'Notes', icon: 'note', color: 'green', builtin: true, hint: 'Personal notes — thoughts, lists, meeting points, things to remember.' },
        { id: 'discovery', name: 'Discoveries', icon: 'lightbulb', color: 'yellow', builtin: true, hint: 'Something new you noticed or learned — and where it came from.' },
        { id: 'finding', name: 'Findings', icon: 'flask', color: 'terra', builtin: true, hint: 'A conclusion from your research — the evidence, and how you will use it.' }
      ],
      reminders: [], // {id, createdAt, title, notes, when:'YYYY-MM-DDTHH:mm', repeat:'none'|'daily'|'weekly'|'monthly', repeatDay, route, done, doneAt, notifiedAt, snoozedUntil}
      reviews: [],   // {id, createdAt, weekStart, wins, lessons, next}
      trash: [],     // {id, col, item, deletedAt} — deleted items stay recoverable for 30 days
      meetings: {
        midweek: [], // {id, weekStart, bibleReading, songOpen, treasuresNotes, gems:[{id,ref,title,insight,question,source,fav}], ministryNotes, livingNotes, cbsNotes, audioFileId, updatedAt}
        weekend: [], // {id, weekStart, speaker, congregation, talkTitle, talkThemeScripture, publicTalkNotes, wtTitle, wtThemeScripture, wtParagraphs:[{id,para,note}], wtReviewNotes, audioFileId, updatedAt}
        family: []   // {id, createdAt, date, topic, scriptures, notes, nextIdea, done}
      },
      events: [], // {id, createdAt, kind:'convention'|'co_assembly'|'br_assembly'|'special', title, theme, date, endDate, location, sessions:[{id,day,part,speaker,time,notes}], checklist:[{id,text,done}], keyTakeaways, audioFileId, source}
      ministry: {
        logs: [],    // {id, createdAt, date, minutes, placements, videos, returnVisits, notes}
        people: [],  // {id, createdAt, updatedAt, name, type:'rv'|'study', location, phone, lastVisit, nextVisit, nextQuestion, publication, lesson, scriptures, notes, private}
        topics: [    // Quick Field Ministry Scripture Toolbox
          { id: 'mt-1', topic: 'Why Suffering Exists & God’s Care', refs: ['James 1:13', '1 Peter 5:7', 'Revelation 21:4'], note: 'Reassure householder that Jehovah never causes wickedness and promises permanent relief.' },
          { id: 'mt-2', topic: 'Hope for Deceased Loved Ones', refs: ['John 5:28, 29', 'Acts 24:15', 'Isaiah 25:8'], note: 'Highlight the earthly resurrection hope and reunite-with-family promise.' },
          { id: 'mt-3', topic: 'Coping With Anxiety & Economic Stress', refs: ['Philippians 4:6, 7', 'Matthew 6:33, 34', 'Isaiah 41:10'], note: 'Practical Bible wisdom + peace of God through prayer.' },
          { id: 'mt-4', topic: 'What God’s Kingdom Will Accomplish', refs: ['Daniel 2:44', 'Psalm 37:10, 11', 'Psalm 72:16'], note: 'Real government in heaven bringing global peace, security, and abundance.' }
        ]
      },
      songs: [], // {id, createdAt, title, songNumber, artist, kind, idea, link, tags, playlist, favorite, fileId}
      playlists: [
        { id: 'pl-none', name: 'All Songs' },
        { id: 'pl-fav', name: 'Favourites' },
        { id: 'pl-kingdom', name: 'Sing Out Joyfully' },
        { id: 'pl-original', name: 'Original Songs' },
        { id: 'pl-mycreations', name: 'My Song Ideas & Demos' }
      ],
      talks: [], // {id, createdAt, updatedAt, weekStart, partType, counselPoint, title, theme, date, duration, outline:[{id,heading,minutes,points}], illustrations, notes, checklist, status, audioFileId}
      bible: {
        verses: {},  // { 'Isaiah 41:10': { text, fetchedAt, source } }
        studies: [], // { id, createdAt, ref, note, xrefs, tags, highlight }
        plan: [],    // { id, createdAt, ref, done }
        memory: []   // { id, createdAt, ref, level }
      },
      drill: {
        attempts: [], // {id, createdAt, finishedAt, mode:'tutor'|'exam', topic, label, total, score, ms, limitMs, reason:'done'|'time'|'ended', results:[{id, pick, correct}]}
        seen: {},     // { questionId: { n: times answered, ok: times correct, at: last answered } }
        prefs: {}     // last chosen mode, topic, number of questions and minutes
      },
      activity: []
    };
  }

  let db;

  function resolveCol(path) {
    const parts = String(path).split('.');
    let cur = db;
    for (const p of parts) {
      if (cur == null) return null;
      cur = cur[p];
    }
    return Array.isArray(cur) ? cur : null;
  }

  function normalize(parsed) {
    const d = defaults();
    if (!parsed || typeof parsed !== 'object') return d;
    Object.assign(d, parsed);
    d.meta = Object.assign(defaults().meta, parsed.meta || {});
    if (d.meta.appName === 'My Joy Lab') d.meta.appName = 'Gnosis';
    if (!['terra', 'gold', 'yellow', 'green'].includes(d.meta.palette)) d.meta.palette = 'terra';
    d.meta.schedule = Object.assign(defaults().meta.schedule, (parsed.meta && parsed.meta.schedule) || {});
    d.meta.yeartext = Object.assign(defaults().meta.yeartext, (parsed.meta && parsed.meta.yeartext) || {});
    d.meta.sync = Object.assign(defaults().meta.sync, (parsed.meta && parsed.meta.sync) || {});

    d.meetings = Object.assign(defaults().meetings, parsed.meetings || {});
    d.meetings.midweek = Array.isArray(parsed.meetings && parsed.meetings.midweek) ? parsed.meetings.midweek : [];
    d.meetings.weekend = Array.isArray(parsed.meetings && parsed.meetings.weekend) ? parsed.meetings.weekend : [];
    d.meetings.family = Array.isArray(parsed.meetings && parsed.meetings.family) ? parsed.meetings.family : [];

    d.ministry = Object.assign(defaults().ministry, parsed.ministry || {});
    d.ministry.logs = Array.isArray(parsed.ministry && parsed.ministry.logs) ? parsed.ministry.logs : [];
    d.ministry.people = Array.isArray(parsed.ministry && parsed.ministry.people) ? parsed.ministry.people : [];
    d.ministry.topics = Array.isArray(parsed.ministry && parsed.ministry.topics) && parsed.ministry.topics.length
      ? parsed.ministry.topics
      : defaults().ministry.topics;

    d.bible = Object.assign(defaults().bible, parsed.bible || {});
    d.bible.verses = Object.assign({}, (parsed.bible && parsed.bible.verses) || {});
    d.bible.studies = Array.isArray(parsed.bible && parsed.bible.studies) ? parsed.bible.studies : [];
    /* highlight colours are now yellow, green, gold and terracotta */
    d.bible.studies.forEach((s) => {
      if (!s) return;
      if (s.highlight === 'blue') s.highlight = 'gold';
      else if (s.highlight === 'pink') s.highlight = 'terra';
      else if (!['', 'yellow', 'green', 'gold', 'terra'].includes(s.highlight)) s.highlight = '';
    });
    d.bible.plan = Array.isArray(parsed.bible && parsed.bible.plan) ? parsed.bible.plan : [];
    d.bible.memory = Array.isArray(parsed.bible && parsed.bible.memory) ? parsed.bible.memory : [];

    /* Bible Drill: finished drills, how each question has been answered, and the last setup chosen */
    const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
    d.drill = Object.assign(defaults().drill, parsed.drill || {});
    d.drill.attempts = Array.isArray(parsed.drill && parsed.drill.attempts) ? parsed.drill.attempts.filter((a) => a && a.id) : [];
    d.drill.seen = isObj(parsed.drill && parsed.drill.seen) ? parsed.drill.seen : {};
    d.drill.prefs = isObj(parsed.drill && parsed.drill.prefs) ? parsed.drill.prefs : {};

    /* Notebook sections and entries (migrates the earlier notebooks model) */
    const builtins = defaults().sections;
    const seen = new Set(builtins.map((x) => x.id).concat(['nb-general']));
    const custom = [];
    const addCustom = (x) => {
      if (!x || !x.id || seen.has(x.id) || x.builtin) return;
      seen.add(x.id);
      const color = SECTION_COLORS.includes(x.color) ? x.color : sectionColorHue(x.color) || SECTION_COLORS[custom.length % SECTION_COLORS.length];
      custom.push({ id: x.id, name: x.name || 'Section', icon: x.icon || 'folder', color, builtin: false, hint: x.hint || '' });
    };
    (Array.isArray(parsed.sections) ? parsed.sections : []).forEach(addCustom);
    (Array.isArray(parsed.notebooks) ? parsed.notebooks : []).forEach(addCustom);
    d.sections = builtins.concat(custom);
    delete d.notebooks;
    d.notes = Array.isArray(parsed.notes) ? parsed.notes : [];
    d.notes.forEach((n) => {
      if (!n) return;
      let sec = n.section || n.notebook || 'note';
      if (sec === 'nb-general' || !seen.has(sec)) sec = 'note';
      n.section = sec;
      delete n.notebook;
      if (n.pinned === undefined) n.pinned = false;
    });
    d.reminders = Array.isArray(parsed.reminders) ? parsed.reminders : [];
    d.reviews = Array.isArray(parsed.reviews) ? parsed.reviews : [];
    d.trash = Array.isArray(parsed.trash) ? parsed.trash : [];
    d.meta.backup = Object.assign(defaults().meta.backup, (parsed.meta && parsed.meta.backup) || {});
    return d;
  }

  function load() {
    try {
      let raw = localStorage.getItem(KEY);
      if (!raw) {
        for (const lk of LEGACY_KEYS) {
          raw = localStorage.getItem(lk);
          if (raw) break;
        }
      }
      if (!raw) return defaults();
      const loaded = normalize(JSON.parse(raw));
      const cutoff = Date.now() - 30 * 864e5;
      loaded.trash = loaded.trash.filter((t) => (t.deletedAt || 0) >= cutoff);
      return loaded;
    } catch (e) {
      return defaults();
    }
  }
  db = load();

  let lastSaveWarn = 0;
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      console.warn('save failed', e);
      const now = Date.now();
      if (now - lastSaveWarn > 30000 && typeof toast === 'function') {
        lastSaveWarn = now;
        toast('Could not save to this device’s storage. Check available space and export a backup if possible.');
      }
      return false;
    }
  }
  function log(label) {
    db.activity.unshift({ ts: Date.now(), label });
    db.activity = db.activity.slice(0, 60);
  }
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
  /* Delete = move to Trash. Nothing is lost by accident: items can be undone or restored for 30 days. */
  function remove(col, id) {
    const arr = resolveCol(col);
    if (!arr) return false;
    const i = arr.findIndex((x) => x.id === id);
    if (i < 0) return false;
    const item = arr.splice(i, 1)[0];
    db.trash.unshift({ id: uid(), col, item, deletedAt: Date.now() });
    db.trash = db.trash.slice(0, 300);
    log('Deleted ' + colName(col));
    save();
    return true;
  }
  function restoreTrash(id) {
    const i = db.trash.findIndex((t) => t.id === id);
    if (i < 0) return null;
    const t = db.trash[i];
    const arr = resolveCol(t.col);
    if (!arr) { db.trash.splice(i, 1); save(); return null; }
    db.trash.splice(i, 1);
    if (!arr.some((x) => x.id === t.item.id)) arr.unshift(t.item);
    log('Restored ' + colName(t.col));
    save();
    return t;
  }
  function undoLast() { return db.trash.length ? restoreTrash(db.trash[0].id) : null; }
  function purgeTrash(id) {
    const i = db.trash.findIndex((t) => t.id === id);
    if (i < 0) return false;
    db.trash.splice(i, 1);
    save();
    return true;
  }
  function emptyTrash() { db.trash = []; save(); }

  function colName(col) {
    return {
      journal: 'blessing reflection',
      habits: 'spiritual habit',
      notes: 'notebook entry',
      sections: 'section',
      reminders: 'reminder',
      reviews: 'weekly review',
      events: 'assembly / convention notebook',
      songs: 'song entry',
      playlists: 'playlist',
      talks: 'talk / student assignment',
      'meetings.midweek': 'Midweek Meeting notebook',
      'meetings.weekend': 'Weekend Meeting notebook',
      'meetings.family': 'Family Worship log',
      'ministry.logs': 'field service entry',
      'ministry.people': 'return visit / Bible study',
      'ministry.topics': 'ministry topic',
      'bible.studies': 'Bible study note',
      'bible.plan': 'Bible reading item',
      'bible.memory': 'memory scripture',
      'drill.attempts': 'drill result'
    }[col] || col;
  }

  /* ----- Habits ----- */
  function checkHabit(id, key, delta) {
    const h = one('habits', id);
    if (!h) return 0;
    h.checks = h.checks || {};
    h.checks[key] = Math.max(0, (h.checks[key] || 0) + delta);
    if (delta > 0) log('Completed habit: ' + h.name);
    save();
    return h.checks[key];
  }
  function habitStreak(h) {
    h.checks = h.checks || {};
    let s = 0;
    const d = new Date();
    if (!h.checks[dateKey(d)]) d.setDate(d.getDate() - 1);
    while (h.checks[dateKey(d)] > 0) { s++; d.setDate(d.getDate() - 1); }
    return s;
  }
  function lastNDays(h, n) {
    h.checks = h.checks || {};
    const out = [];
    const d = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const dd = new Date(d);
      dd.setDate(d.getDate() - i);
      out.push({ key: dateKey(dd), done: (h.checks[dateKey(dd)] || 0) > 0 });
    }
    return out;
  }

  /* ----- Ministry Monthly Summary ----- */
  function ministryMonthSummary(ym = currentMonthKey()) {
    const logs = list('ministry.logs').filter((l) => String(l.date || '').startsWith(ym));
    const totalMinutes = logs.reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const placements = logs.reduce((s, l) => s + (Number(l.placements) || 0), 0);
    const videos = logs.reduce((s, l) => s + (Number(l.videos) || 0), 0);
    const returnVisits = logs.reduce((s, l) => s + (Number(l.returnVisits) || 0), 0);
    const studiesCount = list('ministry.people').filter((p) => p.type === 'study').length;
    return {
      ym,
      logsCount: logs.length,
      totalMinutes,
      hours: Math.floor(totalMinutes / 60),
      remMinutes: totalMinutes % 60,
      decimalHours: +(totalMinutes / 60).toFixed(1),
      placements,
      videos,
      returnVisits,
      studiesCount
    };
  }

  /* ----- Preset Convention / Assembly Templates (Free, Unlocked, Offline!) ----- */
  function createEventFromTemplate(templateId) {
    const plusDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dateKey(d); };
    const templates = {
      'conv-2026': {
        kind: 'convention',
        title: '2026 Regional Convention — “Eternal Happiness”',
        theme: 'Psalm 16:11 · Matthew 5:3',
        date: plusDays(30),
        endDate: plusDays(32),
        location: 'Assembly Hall / Convention Venue',
        sessions: [
          { id: uid(), day: 'Friday Morning', part: 'Chairman’s Address & Keynote: Why Jehovah Is “the Happy God” (1 Tim. 1:11)', speaker: '', time: '9:20', notes: '' },
          { id: uid(), day: 'Friday Afternoon', part: 'Symposium: Find Joy in Making Disciples & Enduring Trials', speaker: '', time: '13:35', notes: '' },
          { id: uid(), day: 'Saturday Morning', part: 'Baptism Talk: Dedicating Your Life Brings Lasting Joy', speaker: '', time: '11:15', notes: '' },
          { id: uid(), day: 'Saturday Afternoon', part: 'Symposium & Feature Bible Drama — Part 1', speaker: '', time: '13:35', notes: '' },
          { id: uid(), day: 'Sunday Morning', part: 'Public Bible Discourse: True Happiness — Now and Forever!', speaker: '', time: '11:10', notes: '' },
          { id: uid(), day: 'Sunday Afternoon', part: 'Summary of The Watchtower & Concluding Talk', speaker: '', time: '13:35', notes: '' }
        ],
        checklist: [
          { id: uid(), text: 'Download convention program & songs in JW Library offline', done: true },
          { id: uid(), text: 'Confirm lapel badge card & holder', done: false },
          { id: uid(), text: 'Arrange transportation & hotel/group seating', done: false },
          { id: uid(), text: 'Prepare light lunch & water', done: false }
        ],
        keyTakeaways: '',
        source: 'template'
      },
      'ca-co-2026': {
        kind: 'co_assembly',
        title: '2026–2027 Circuit Assembly (With Circuit Overseer)',
        theme: '“Happy Is the One Trusting in Jehovah” — Proverbs 16:20',
        date: plusDays(60),
        endDate: plusDays(60),
        location: 'Assembly Hall',
        sessions: [
          { id: uid(), day: 'Morning Session', part: 'Opening Symposium: Trust in Jehovah With All Your Heart (Prov. 3:5, 6)', speaker: '', time: '9:40', notes: '' },
          { id: uid(), day: 'Morning Session', part: 'Baptism Talk: Trusting Jehovah Leads to Dedication', speaker: '', time: '11:30', notes: '' },
          { id: uid(), day: 'Afternoon Session', part: 'Public Talk by Circuit Overseer: Why Trusting in Jehovah Brings True Security', speaker: '', time: '13:30', notes: '' },
          { id: uid(), day: 'Afternoon Session', part: 'Summary of The Watchtower & Concluding Talk', speaker: '', time: '14:30', notes: '' }
        ],
        checklist: [
          { id: uid(), text: 'Invite Bible study student & return visits', done: false },
          { id: uid(), text: 'Review Proverbs 16:20 & Proverbs 3:5, 6 ahead of time', done: false }
        ],
        keyTakeaways: '',
        source: 'template'
      },
      'ca-br-2026': {
        kind: 'br_assembly',
        title: '2026–2027 Circuit Assembly (With Branch Representative)',
        theme: '“Find Exquisite Delight in Jehovah” — Psalm 37:4',
        date: plusDays(120),
        endDate: plusDays(120),
        location: 'Assembly Hall',
        sessions: [
          { id: uid(), day: 'Morning Session', part: 'How Spiritual Routines Deepen Our Delight in Jehovah', speaker: '', time: '9:40', notes: '' },
          { id: uid(), day: 'Morning Session', part: 'Baptism Talk', speaker: '', time: '11:30', notes: '' },
          { id: uid(), day: 'Afternoon Session', part: 'Public Talk by Branch Representative', speaker: '', time: '13:30', notes: '' },
          { id: uid(), day: 'Afternoon Session', part: 'Summary of The Watchtower & Concluding Exhortation', speaker: '', time: '14:30', notes: '' }
        ],
        checklist: [
          { id: uid(), text: 'Prepare notebook & review Psalm 37:4', done: false },
          { id: uid(), text: 'Check family travel arrangements', done: false }
        ],
        keyTakeaways: '',
        source: 'template'
      }
    };
    const tpl = templates[templateId];
    if (!tpl) return null;
    return insert('events', tpl);
  }

  /* ----- Automatic Cross-App Scripture Index ----- */
  function scriptureIndex() {
    if (typeof Scripture === 'undefined') return [];
    const map = new Map();
    const record = (text, sourceLabel, title, route) => {
      Scripture.extractRefs(text).forEach((r) => {
        if (!map.has(r.label)) map.set(r.label, { ref: r, items: [] });
        const bucket = map.get(r.label).items;
        if (!bucket.some((x) => x.route === route && x.title === title)) {
          bucket.push({ sourceLabel, title, route });
        }
      });
    };

    list('journal').forEach((j) => record((j.scripture || '') + ' ' + (j.title || '') + ' ' + (j.text || ''), 'Blessings', j.title || 'Blessing entry', '#/journal/' + j.id));
    list('notes').forEach((n) => record((n.title || '') + ' ' + (n.body || '') + ' ' + (n.scripture || '') + ' ' + (n.source || '') + ' ' + (n.evidence || ''), 'Notebook', n.title || 'Untitled entry', '#/notebook/entry/' + n.id));
    list('meetings.midweek').forEach((m) => {
      const gemsTxt = (m.gems || []).map((g) => g.ref + ' ' + g.insight).join(' ');
      record((m.bibleReading || '') + ' ' + (m.treasuresNotes || '') + ' ' + gemsTxt + ' ' + (m.ministryNotes || '') + ' ' + (m.livingNotes || '') + ' ' + (m.cbsNotes || ''), 'Midweek Meeting', 'Week of ' + weekLabel(m.weekStart), '#/meetings/midweek/' + m.id);
    });
    list('meetings.weekend').forEach((w) => {
      const pTxt = (w.wtParagraphs || []).map((p) => p.note).join(' ');
      record((w.talkThemeScripture || '') + ' ' + (w.publicTalkNotes || '') + ' ' + (w.wtThemeScripture || '') + ' ' + pTxt + ' ' + (w.wtReviewNotes || ''), 'Weekend Meeting', w.talkTitle || ('Week of ' + weekLabel(w.weekStart)), '#/meetings/weekend/' + w.id);
    });
    list('events').forEach((e) => {
      const sTxt = (e.sessions || []).map((s) => s.part + ' ' + s.notes).join(' ');
      record((e.theme || '') + ' ' + sTxt + ' ' + (e.keyTakeaways || ''), 'Assembly/Convention', e.title, '#/events/' + e.id);
    });
    list('talks').forEach((t) => {
      const oTxt = (t.outline || []).map((o) => o.heading + ' ' + o.points).join(' ');
      record((t.theme || '') + ' ' + oTxt + ' ' + (t.illustrations || '') + ' ' + (t.notes || ''), 'Talk Prep', t.title || 'Assignment', '#/talks/' + t.id);
    });
    list('ministry.people').forEach((p) => record((p.scriptures || '') + ' ' + (p.notes || ''), 'Ministry', p.name, '#/ministry/person/' + p.id));
    list('bible.studies').forEach((s) => record(s.ref + ' ' + (s.xrefs || '') + ' ' + (s.note || ''), 'Bible Study', s.ref, '#/bible/' + encodeURIComponent(s.ref)));

    return Array.from(map.values()).sort((a, b) => (a.ref.num - b.ref.num) || (a.ref.chapter - b.ref.chapter) || ((a.ref.verse || 0) - (b.ref.verse || 0)));
  }

  /* ----- Global Search ----- */
  function search(q) {
    q = (q || '').trim().toLowerCase();
    if (!q) return [];
    const hits = [];
    const scan = (col, fields, label, route, titleFn) => list(col).forEach((it) => {
      const hay = fields.map((f) => {
        const v = it[f];
        if (Array.isArray(v)) return JSON.stringify(v);
        return String(v || '');
      }).join(' ').toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          col,
          label,
          route: route(it),
          title: titleFn ? titleFn(it) : (it.title || it.name || it.ref || it.theme || '(untitled)')
        });
      }
    });

    scan('journal', ['title', 'text', 'category', 'scripture'], 'Blessings', (it) => '#/journal/' + it.id);
    scan('habits', ['name'], 'Habit', () => '#/habits');
    scan('notes', ['title', 'body', 'tags', 'scripture', 'source', 'evidence', 'application'], 'Notebook', (it) => '#/notebook/entry/' + it.id);
    scan('reminders', ['title', 'notes'], 'Reminder', (it) => '#/reminders/' + it.id, (it) => it.title + (it.done ? ' (done)' : ''));
    scan('reviews', ['wins', 'lessons', 'next'], 'Review', () => '#/review', (it) => 'Weekly review — ' + weekLabel(it.weekStart));
    scan('meetings.midweek', ['bibleReading', 'treasuresNotes', 'gems', 'ministryNotes', 'livingNotes', 'cbsNotes'], 'Midweek Meeting', (it) => '#/meetings/midweek/' + it.id, (it) => 'Midweek: ' + (it.bibleReading || weekLabel(it.weekStart)));
    scan('meetings.weekend', ['talkTitle', 'speaker', 'publicTalkNotes', 'wtTitle', 'wtParagraphs', 'wtReviewNotes'], 'Weekend Meeting', (it) => '#/meetings/weekend/' + it.id, (it) => 'Weekend: ' + (it.talkTitle || it.wtTitle || weekLabel(it.weekStart)));
    scan('meetings.family', ['topic', 'scriptures', 'notes'], 'Family Worship', () => '#/meetings/family', (it) => 'Family Worship: ' + it.topic);
    scan('events', ['title', 'theme', 'location', 'sessions', 'keyTakeaways'], 'Assembly/Convention', (it) => '#/events/' + it.id);
    scan('ministry.people', ['name', 'location', 'publication', 'nextQuestion', 'scriptures', 'notes'], 'Ministry', (it) => '#/ministry/person/' + it.id, (it) => (it.type === 'study' ? 'Bible Study: ' : 'Return Visit: ') + it.name);
    scan('songs', ['title', 'songNumber', 'artist', 'idea', 'tags'], 'Song Lab', (it) => '#/songs/' + it.id);
    scan('talks', ['title', 'partType', 'theme', 'outline', 'illustrations', 'notes'], 'Talk Prep', (it) => '#/talks/' + it.id);
    scan('bible.studies', ['ref', 'note', 'xrefs', 'tags'], 'Bible Study', (it) => '#/bible/' + encodeURIComponent(it.ref));
    Object.keys(db.bible.verses || {}).forEach((ref) => {
      const v = db.bible.verses[ref];
      if ((ref + ' ' + ((v && v.text) || '')).toLowerCase().includes(q)) {
        hits.push({ col: 'bible.verses', label: 'Cached Verse', route: '#/bible/' + encodeURIComponent(ref), title: ref + ' — ' + String(v.text || '').slice(0, 58) });
      }
    });
    return hits;
  }

  /* ----- Rich Theocratic Sample Workspace ----- */
  function seedDemo() {
    const now = Date.now();
    const d0 = todayKey();
    const wk0 = weekKey();
    const plusDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dateKey(d); };
    const at = (day, time) => day + 'T' + time;
    const checksDaily = {};
    const checksText = {};
    for (let i = 0; i < 7; i++) checksText[plusDays(-i)] = 1;
    for (let i = 0; i < 5; i++) checksDaily[plusDays(-i)] = 1;

    db.journal = [
      {
        id: uid(),
        createdAt: now - 3600e3 * 4,
        date: d0,
        title: 'Saw Jehovah’s hand after specific morning prayer',
        text: 'Prayed specifically before going out in the morning ministry for calmness and a listening ear. Met a householder who had just asked why good people suffer — read Revelation 21:4 together and arranged a return visit for Saturday.',
        category: 'Answered Prayer',
        scripture: 'Revelation 21:4',
        favorite: true
      },
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        date: plusDays(-2),
        title: 'Warm encouragement from the brothers at the Kingdom Hall',
        text: 'After giving my student talk on the Midweek Meeting, an older elder commended my clear application of Proverbs 3:5, 6. Truly grateful for our spiritual family.',
        category: 'Encouragement',
        scripture: 'Proverbs 3:5, 6',
        favorite: true
      }
    ];

    db.habits = [
      { id: uid(), createdAt: now - 86400e3 * 14, name: 'Read Examining the Scriptures Daily', frequency: 'daily', target: 1, checks: checksText },
      { id: uid(), createdAt: now - 86400e3 * 12, name: 'Daily Bible Reading & Meditation', frequency: 'daily', target: 1, checks: checksDaily },
      { id: uid(), createdAt: now - 86400e3 * 10, name: 'Prepare Watchtower & Midweek Meeting', frequency: 'weekly', target: 2, checks: { [d0]: 1, [plusDays(-3)]: 1 } },
      { id: uid(), createdAt: now - 86400e3 * 9, name: 'Weekly Family Worship Evening', frequency: 'weekly', target: 1, checks: { [plusDays(-2)]: 1 } }
    ];

    db.meetings.midweek = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        updatedAt: now - 3600e3 * 8,
        weekStart: wk0,
        bibleReading: 'Ezekiel 3–4',
        songOpen: 'Song 64',
        treasuresNotes: '“Take All My Words Into Your Heart” (Ezekiel 3:10): Before we can touch the hearts of others in the ministry or from the platform, Jehovah’s Word must first shape our own inner thoughts and affections.',
        gems: [
          { id: uid(), ref: 'Ezekiel 3:3', title: 'Jehovah’s words taste sweet', insight: 'Even weighty messages from Jehovah taste sweet like honey when we treasure our privilege of representing Him. The scroll was “sweet as honey” in Ezekiel’s mouth because it came from the One who loves him.', question: 'How can I treasure the privilege of representing Jehovah this week?', source: 'Treasures from God’s Word', fav: true },
          { id: uid(), ref: 'Ezekiel 3:8, 9', title: 'Determination harder than flint', insight: 'Jehovah makes our determination harder than flint so apathy or opposition never steals our peace.', question: 'What could dull my determination, and how will I guard against it?', source: 'Treasures from God’s Word' },
          { id: uid(), ref: 'Ezekiel 3:17-19', title: 'Faithfulness measures our success', insight: 'Faithfulness — not how people choose to respond — measures our success as watchmen. Ezekiel was accountable for warning, not for the outcome.', question: 'How can I be a faithful watchman in my family and congregation?', source: 'Treasures from God’s Word' }
        ],
        ministryNotes: 'Start Conversations: Pause warmly after asking a viewpoint question; let the householder express what weighs on their family.',
        livingNotes: 'Local Needs: Checking in on infirm ones in our field service group with a quick call or scripture card.',
        cbsNotes: 'Congregation Bible Study: Notice how Jehovah patiently reassured his servants step by step (Isaiah 41:10).'
      }
    ];

    db.meetings.weekend = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 3,
        updatedAt: now - 86400e3,
        weekStart: wk0,
        speaker: 'Bro. Adebayo',
        congregation: 'Central Congregation',
        talkTitle: 'How Can You Find Peace in a Troubled World?',
        talkThemeScripture: 'Philippians 4:6, 7',
        publicTalkNotes: 'True peace is not the absence of trials, but “the peace of God” guarding our heart and mental powers.\n• Supplication + thanksgiving shifts our focus from helplessness to Jehovah’s proven faithfulness (Psalm 46:1).\n• Practical balance: Guard against constant anxious news cycles; replace with meditation on Kingdom promises (Isaiah 32:17, 18).',
        wtTitle: 'Keep Strengthening Your Trust in Jehovah',
        wtThemeScripture: 'Proverbs 3:5, 6',
        wtParagraphs: [
          { id: uid(), para: '1–3', note: 'Why even experienced Christians face moments that test whether they rely on their own understanding or Jehovah’s guidance.' },
          { id: uid(), para: '8–10', note: 'Example of Hezekiah spreading Sennacherib’s threatening letter before Jehovah in prayer (2 Kings 19:14-19).' },
          { id: uid(), para: '15', note: 'Comment prepared: Trust grows BEFORE a crisis through consistent daily prayer and personal study.' }
        ],
        wtReviewNotes: 'Review Question 3: Meditating on past times Jehovah helped us builds unshakable confidence for future tests.'
      }
    ];

    db.meetings.family = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 4,
        date: plusDays(-2),
        topic: 'Practicing Kingdom Songs & Answering Questions at Work/School',
        scriptures: '1 Peter 3:15; Colossians 4:6',
        notes: 'Practiced calm, gracious replies seasoned with salt. Sang Song 139 together twice.',
        nextIdea: 'Build a visual timeline of Ezekiel chapters 1–5 & watch latest JW Broadcasting monthly program.',
        done: true
      }
    ];

    db.notes = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 3,
        updatedAt: now - 3600e3 * 10,
        title: 'Personal Study Project: Imitating Jehovah’s Patience',
        body: 'Research in Insight & Watchtower Online Library:\n• Exodus 34:6 — Jehovah places “slow to anger” right alongside mercy and loyal love.\n• 2 Peter 3:9 — His patience has a saving purpose: giving people every opportunity to repent.\n• Personal goal: Listen completely before offering counsel or reacting.',
        section: 'note',
        tags: ['qualities', 'patience', 'personal-study'],
        favorite: true,
        pinned: true
      },
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        updatedAt: now - 3600e3 * 6,
        title: 'Why Ezekiel 3:10 says “take all my words into your heart”',
        body: 'Jehovah told Ezekiel to take in all His words — not only the comforting ones. The message was heavy, yet it tasted sweet (Ezekiel 3:3) because it came from Jehovah. My takeaway: before I try to reach anyone else’s heart, the message has to shape mine first.',
        section: 'discovery',
        scripture: 'Ezekiel 3:10',
        source: 'Midweek Meeting — Treasures From God’s Word',
        tags: ['ezekiel', 'preaching'],
        favorite: false,
        pinned: false
      },
      {
        id: uid(),
        createdAt: now - 86400e3,
        updatedAt: now - 3600e3 * 2,
        title: 'Jehovah’s patience is purposeful, not passive',
        body: 'Conclusion after comparing Exodus 34:6 with 2 Peter 3:9 and Romans 2:4: Jehovah is “slow to anger” because He is giving people time to repent — His patience is an act of love with a saving purpose, never indifference.',
        section: 'finding',
        scripture: '2 Peter 3:9',
        evidence: 'Exodus 34:6; 2 Peter 3:9; Romans 2:4; Insight on “Patience”.',
        application: 'When someone irritates me, ask: what is Jehovah giving this person time for? Then show that same patience.',
        status: 'confirmed',
        tags: ['patience', 'qualities'],
        favorite: true,
        pinned: false
      },
      {
        id: uid(),
        createdAt: now - 3600e3 * 3,
        updatedAt: now - 3600e3 * 3,
        title: 'Pick two spiritual gems for the Midweek Meeting',
        body: 'Mark them in the Bible reading for Ezekiel 3–4 before Wednesday.',
        section: 'inbox',
        tags: [],
        favorite: false,
        pinned: false
      }
    ];
    db.sections = defaults().sections;
    db.trash = [];

    db.reminders = [
      { id: uid(), createdAt: now - 86400e3, title: 'Prepare Midweek Meeting notes', when: at(plusDays(1), '18:00'), repeat: 'none', route: '#/meetings/midweek', notes: 'Read the Bible reading and choose two gems.', done: false, notifiedAt: null, snoozedUntil: 0 },
      { id: uid(), createdAt: now - 86400e3, title: 'Return visit — Mr. Tunde O.', when: at(plusDays(5), '10:00'), repeat: 'none', route: '#/ministry/people', notes: 'Bring Enjoy Life Forever! Lesson 05 and the “Does God Have a Name?” video.', done: false, notifiedAt: null, snoozedUntil: 0 },
      { id: uid(), createdAt: now - 86400e3 * 3, title: 'Daily Bible reading & meditation', when: at(plusDays(1), '07:00'), repeat: 'daily', route: '#/bible', notes: '', done: false, notifiedAt: null, snoozedUntil: 0 }
    ];

    db.reviews = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        weekStart: weekKey(new Date(now - 7 * 864e5)),
        wins: 'Jehovah gave me calm in the ministry and a warm return visit. Two habits kept every day.',
        lessons: 'Preparation the day before makes the meeting a joy instead of a rush.',
        next: 'Finish the study project on Jehovah’s patience and call Mr. Tunde before Saturday.'
      }
    ];

    db.events = [];
    createEventFromTemplate('conv-2026');
    createEventFromTemplate('ca-co-2026');

    db.ministry.logs = [
      { id: uid(), createdAt: now - 86400e3 * 5, date: plusDays(-5), minutes: 150, placements: 2, videos: 1, returnVisits: 2, notes: 'Saturday group witnessing — great conversations using Isaiah 41:10.' },
      { id: uid(), createdAt: now - 86400e3 * 2, date: plusDays(-2), minutes: 120, placements: 1, videos: 2, returnVisits: 3, notes: 'Conducted Bible study in Enjoy Life Forever! Lesson 04.' }
    ];

    db.ministry.people = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 8,
        updatedAt: now - 86400e3 * 2,
        name: 'Mr. Tunde O.',
        type: 'study',
        location: 'Near Ring Road',
        phone: '',
        lastVisit: plusDays(-2),
        nextVisit: plusDays(5),
        publication: 'Enjoy Life Forever! (lff)',
        lesson: 'Lesson 05 — Who Is God?',
        nextQuestion: 'How can using God’s personal name draw us closer to him?',
        scriptures: 'Psalm 83:18; Romans 10:13',
        notes: 'Appreciated seeing Jehovah’s name in his own family Bible. Show video “Does God Have a Name?” next week.'
      },
      {
        id: uid(),
        createdAt: now - 3600e3 * 4,
        updatedAt: now - 3600e3 * 4,
        name: 'Mrs. Grace A.',
        type: 'rv',
        location: ' Bodija area (Blue gate)',
        phone: '',
        lastVisit: d0,
        nextVisit: plusDays(3),
        publication: 'Tract: Will Suffering Ever End?',
        lesson: '',
        nextQuestion: 'Why hasn’t God ended suffering yet?',
        scriptures: 'Revelation 21:4; 1 John 5:19',
        notes: 'Warm reception; Saturday mornings around 10:30 AM work best.'
      }
    ];

    db.bible.verses = {
      'Matthew 5:3': {
        text: 'Happy are those conscious of their spiritual need, since the Kingdom of the heavens belongs to them.',
        fetchedAt: now - 86400e3 * 4,
        source: 'New World Translation of the Holy Scriptures (Study Edition)'
      },
      'Proverbs 3:5': {
        text: 'Trust in Jehovah with all your heart, and do not rely on your own understanding.',
        fetchedAt: now - 86400e3 * 3,
        source: 'New World Translation of the Holy Scriptures (Study Edition)'
      },
      'Isaiah 41:10': {
        text: 'Do not be afraid, for I am with you. Do not be anxious, for I am your God. I will fortify you, yes, I will help you, I will really hold on to you with my right hand of righteousness.',
        fetchedAt: now - 86400e3 * 2,
        source: 'New World Translation of the Holy Scriptures (Study Edition)'
      },
      'Revelation 21:4': {
        text: 'And he will wipe out every tear from their eyes, and death will be no more, neither will mourning nor outcry nor pain be anymore. The former things have passed away.',
        fetchedAt: now - 86400e3,
        source: 'New World Translation of the Holy Scriptures (Study Edition)'
      }
    };

    db.bible.studies = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        ref: 'Isaiah 41:10',
        note: 'Three progressive assurances from Jehovah: (1) His presence (“I am with you”), (2) Our covenant bond (“I am your God”), and (3) Active rescuing strength (“I will fortify you”).',
        xrefs: 'Psalm 46:1; Philippians 4:6-7',
        tags: 'courage, ministry, comfort',
        highlight: 'green'
      },
      {
        id: uid(),
        createdAt: now - 86400e3,
        ref: 'Proverbs 3:5',
        note: 'Study note on “rely”: Carries the picture of leaning all one’s weight upon a support. Human wisdom bends under pressure; Jehovah’s wisdom never gives way.',
        xrefs: 'Psalm 37:5; Jeremiah 17:7-8',
        tags: 'trust, wisdom, prayer',
        highlight: 'yellow'
      }
    ];

    db.bible.plan = [
      { id: uid(), createdAt: now - 86400e3 * 4, ref: 'Ezekiel 1', done: true },
      { id: uid(), createdAt: now - 86400e3 * 3, ref: 'Ezekiel 2', done: true },
      { id: uid(), createdAt: now - 86400e3 * 2, ref: 'Ezekiel 3', done: true },
      { id: uid(), createdAt: now - 86400e3, ref: 'Ezekiel 4', done: false }
    ];

    db.bible.memory = [
      { id: uid(), createdAt: now - 86400e3 * 4, ref: 'Proverbs 3:5', level: 3 },
      { id: uid(), createdAt: now - 86400e3 * 3, ref: 'Isaiah 41:10', level: 3 },
      { id: uid(), createdAt: now - 86400e3 * 2, ref: 'Revelation 21:4', level: 2 },
      { id: uid(), createdAt: now, ref: 'Matthew 5:3', level: 1 }
    ];

    db.songs = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 3,
        title: 'See Yourself When All Is New',
        songNumber: '139',
        artist: 'Sing Out Joyfully to Jehovah',
        kind: 'lyrics',
        idea: 'Practice slower phrasing on verse 2 for Family Worship. Meditate on Job 14:14, 15 and Paradise hope.',
        link: 'https://www.jw.org/en/library/music-songs/sing-out-joyfully/139-see-yourself-when-all-is-new/',
        tags: 'hope, paradise, family-worship',
        playlist: 'pl-kingdom',
        favorite: true,
        fileId: null
      },
      {
        id: uid(),
        createdAt: now - 86400e3,
        title: 'Peace At Last (Acoustic Practice Idea)',
        songNumber: '',
        artist: 'Original Song Practice',
        kind: 'idea',
        idea: 'Capo 3rd fret — warm fingerstyle intro. Great melody to hum when feeling overwhelmed.',
        link: 'https://www.jw.org/en/library/music-songs/original-songs/',
        tags: 'original-songs, calm, guitar',
        playlist: 'pl-original',
        favorite: true,
        fileId: null
      }
    ];

    db.talks = [
      {
        id: uid(),
        createdAt: now - 86400e3 * 2,
        updatedAt: now - 3600e3 * 3,
        weekStart: wk0,
        partType: '5-Min Student Talk (Apply Yourself to the Field Ministry)',
        counselPoint: 'Study 11 — Warmth and Feeling',
        title: 'Why God’s Word Is Practical Today',
        theme: 'Isaiah 48:17, 18 — Jehovah teaches us to benefit ourselves',
        date: plusDays(6),
        duration: 5,
        outline: [
          { id: uid(), heading: '1. Warm Introduction (0:45)', minutes: 1, points: 'People everywhere seek reliable advice for family and stress.\nCould an ancient book really guide modern life?' },
          { id: uid(), heading: '2. Read & Reason on Isaiah 48:17, 18 (2:45)', minutes: 3, points: 'Read Isaiah 48:17, 18 distinctly.\nHighlight “teaches you to benefit yourself”.\nContrast river-like peace & wave-like righteousness with temporary human trends.' },
          { id: uid(), heading: '3. Appealing Conclusion (1:15)', minutes: 1, points: 'Invite householder to examine one Bible principle this week in Enjoy Life Forever! Lesson 01.' }
        ],
        illustrations: 'Like a loving father walking beside his child on an unfamiliar mountain trail — Jehovah doesn’t restrict us to take away joy, He guides us to protect our peace.',
        notes: 'Smile genuinely at opening; slow down on “peace would become just like a river”.',
        checklist: [
          { id: uid(), text: 'Verify scripture transition into Isaiah 48:17, 18', done: true },
          { id: uid(), text: 'Coordinate setting & householder response with assistant', done: true },
          { id: uid(), text: 'Rehearse aloud twice under 4:50', done: false }
        ],
        status: 'in progress'
      }
    ];

    db.meta.onboarded = true;
    log('Loaded complete theocratic sample workspace');
    save();
  }

  /* ----- Export / Import / Wipe ----- */
  function exportJSON() { return JSON.stringify(db, null, 2); }
  function importJSON(text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { return false; }
    const knownKeys = ['meta', 'journal', 'habits', 'notes', 'sections', 'notebooks', 'reminders', 'reviews', 'trash', 'meetings', 'events', 'ministry', 'songs', 'playlists', 'talks', 'bible', 'drill', 'activity'];
    const arrayKeys = ['journal', 'habits', 'notes', 'sections', 'notebooks', 'reminders', 'reviews', 'trash', 'events', 'songs', 'playlists', 'talks', 'activity'];
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)
      || !knownKeys.some((key) => Object.prototype.hasOwnProperty.call(parsed, key))
      || (parsed.meta !== undefined && (!parsed.meta || typeof parsed.meta !== 'object' || Array.isArray(parsed.meta)))
      || arrayKeys.some((key) => parsed[key] !== undefined && !Array.isArray(parsed[key]))) return false;
    const replacement = normalize(parsed);
    const previous = db;
    db = replacement;
    if (!save()) { db = previous; return false; }
    return true;
  }
  function wipe() {
    const previous = db;
    db = defaults();
    db.meta.onboarded = true;
    if (!save()) { db = previous; return false; }
    return true;
  }

  /* ----- IndexedDB for Voice Recordings & Offline Audio ----- */
  const idb = () => new Promise((res, rej) => {
    const rq = indexedDB.open('gnosis-files', 2);
    rq.onupgradeneeded = () => {
      const dbh = rq.result;
      if (!dbh.objectStoreNames.contains('files')) dbh.createObjectStore('files');
      if (!dbh.objectStoreNames.contains('snapshots')) dbh.createObjectStore('snapshots');
    };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
  async function putFile(id, blob) {
    const dbh = await idb();
    return new Promise((res, rej) => {
      const tx = dbh.transaction('files', 'readwrite');
      tx.objectStore('files').put(blob, id);
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  }
  async function getFile(id) {
    const dbh = await idb();
    return new Promise((res, rej) => {
      const rq = dbh.transaction('files').objectStore('files').get(id);
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => rej(rq.error);
    });
  }

  /* ----- Automatic local snapshots (rolling safety net, kept in IndexedDB) ----- */
  const SNAPSHOT_KEEP = 10;
  async function createSnapshot(note) {
    if (typeof indexedDB === 'undefined') return null;
    const json = JSON.stringify(db);
    const ts = Date.now();
    const dbh = await idb();
    await new Promise((res, rej) => {
      const tx = dbh.transaction('snapshots', 'readwrite');
      tx.objectStore('snapshots').put({ ts, size: json.length, note: note || 'automatic', json }, ts);
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
    const all = await listSnapshots();
    const old = all.slice(SNAPSHOT_KEEP);
    if (old.length) {
      await new Promise((res) => {
        const tx = dbh.transaction('snapshots', 'readwrite');
        const st = tx.objectStore('snapshots');
        old.forEach((x) => st.delete(x.id));
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      });
    }
    db.meta.backup.lastSnapshotAt = ts;
    save();
    return { id: ts, ts, size: json.length, note: note || 'automatic' };
  }
  async function listSnapshots() {
    if (typeof indexedDB === 'undefined') return [];
    try {
      const dbh = await idb();
      return await new Promise((res) => {
        const rq = dbh.transaction('snapshots').objectStore('snapshots').getAll();
        rq.onsuccess = () => res((rq.result || []).map((x) => ({ id: x.ts, ts: x.ts, size: x.size, note: x.note })).sort((a, b) => b.ts - a.ts));
        rq.onerror = () => res([]);
      });
    } catch (e) {
      return [];
    }
  }
  async function restoreSnapshot(id) {
    if (typeof indexedDB === 'undefined') return false;
    const dbh = await idb();
    const snap = await new Promise((res) => {
      const rq = dbh.transaction('snapshots').objectStore('snapshots').get(id);
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => res(null);
    });
    if (!snap || !snap.json) return false;
    let replacement;
    try { replacement = normalize(JSON.parse(snap.json)); }
    catch (e) { return false; }
    const previous = db;
    db = replacement;
    if (!save()) { db = previous; return false; }
    return true;
  }
  async function clearDeviceStores() {
    if (typeof indexedDB === 'undefined') return false;
    try {
      const dbh = await idb();
      await new Promise((res) => {
        const tx = dbh.transaction(['files', 'snapshots'], 'readwrite');
        tx.objectStore('files').clear();
        tx.objectStore('snapshots').clear();
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      });
      return true;
    } catch (e) {
      return false;
    }
  }
  async function autoSnapshot() {
    const b = db.meta.backup || {};
    if (Date.now() - (b.lastSnapshotAt || 0) < 864e5) return false;
    const total = db.journal.length + db.notes.length + db.habits.length + db.reminders.length + db.ministry.logs.length + db.talks.length + db.events.length;
    if (!total) return false;
    try { await createSnapshot('automatic'); return true; } catch (e) { return false; }
  }

  /* ----- Bible Helpers ----- */
  function bibleVerse(ref) { return db.bible.verses[ref] || null; }
  function saveVerse(ref, text, source) {
    db.bible.verses[ref] = {
      text,
      fetchedAt: Date.now(),
      source: source || 'New World Translation of the Holy Scriptures (Study Edition)'
    };
    log('Cached scripture offline: ' + ref);
    save();
  }
  function setSync(info) {
    db.meta.sync = Object.assign(db.meta.sync || {}, info);
    save();
  }

  const sections = () => db.sections.slice();
  const section = (id) => db.sections.find((x) => x.id === id) || db.sections[1] || db.sections[0];

  return {
    get, save, meta, list, one, insert, update, remove,
    undoLast, restoreTrash, purgeTrash, emptyTrash,
    sections, section, SECTION_COLORS,
    sectionColorHue: (color) => sectionColorHue(color) || 'gold',
    createSnapshot, listSnapshots, restoreSnapshot, autoSnapshot, clearDeviceStores,
    colLabel: colName,
    checkHabit, habitStreak, lastNDays,
    todayKey, dateKey, currentMonthKey, weekKey, weekLabel, uid,
    ministryMonthSummary, createEventFromTemplate, scriptureIndex,
    search, seedDemo, exportJSON, importJSON, wipe,
    putFile, getFile, bibleVerse, saveVerse, setSync
  };
})();
