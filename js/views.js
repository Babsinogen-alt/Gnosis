/* Gnosis — Views: Home Dashboard, Count Your Blessings Journal, Spiritual Habits */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (ts) => new Date(ts).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const fmtDay = (ts) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/* Authentic Jehovah's Witness blessing categories (matching & surpassing Joyful Works Lab) */
const JCAT = [
  'Answered Prayer',
  'Jehovah’s Hand',
  'Encouragement',
  'Scripture',
  'Ministry',
  'Spiritual Family',
  'Convention / Assembly',
  'Creation & Gratitude'
];

const Views = {};

function daysUntilWeekday(targetDay) {
  const now = new Date();
  const cur = now.getDay();
  return (Number(targetDay) - cur + 7) % 7;
}

/* ================= HOME DASHBOARD ================= */
Views.home = function (view) {
  const db = Store.get();
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const name = db.meta.userName ? ', ' + esc(db.meta.userName) : '';
  const today = Store.todayKey();
  const habits = Store.list('habits');
  const habitsDone = habits.filter((x) => (x.checks || {})[today] >= (x.target || 1)).length;
  const events = Store.list('events').filter((e) => (e.endDate || e.date) >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const fav = Store.list('journal').find((j) => j.favorite && j.text) || Store.list('journal')[0];
  const minSum = Store.ministryMonthSummary();
  const sched = db.meta.schedule || {};
  const yt = db.meta.yeartext || { year: '2026–2027', scripture: 'Matthew 5:3', text: 'Happy are those conscious of their spiritual need.' };

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const mwIn = daysUntilWeekday(sched.midweekDay ?? 3);
  const weIn = daysUntilWeekday(sched.weekendDay ?? 0);
  const fwIn = daysUntilWeekday(sched.familyWorshipDay ?? 1);

  const memDays = sched.memorialDate
    ? Math.round((new Date(sched.memorialDate + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5)
    : null;
  const coDays = sched.coVisitDate
    ? Math.round((new Date(sched.coVisitDate + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5)
    : null;

  const totalItems =
    db.journal.length +
    db.habits.length +
    db.notes.length +
    db.events.length +
    db.songs.length +
    db.talks.length +
    db.meetings.midweek.length +
    db.meetings.weekend.length +
    db.ministry.people.length +
    db.bible.studies.length;

  const showOnboarding = !db.meta.onboarded && totalItems === 0;

  view.innerHTML = `
    <section class="hero-banner">
      <div class="row space-between">
        <div class="hero-eyebrow">🔒 100% Personal · Offline · Ad-Free</div>
        <a class="btn secondary small" href="https://wol.jw.org/en/wol/h/r1/lp-e" target="_blank" rel="noopener">📖 Today’s Daily Text (WOL) ↗</a>
      </div>
      <h1 class="page-title" style="margin-top:8px">${greet}${name}</h1>
      <p class="page-sub" style="margin-bottom:12px">
        ${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        ${db.meta.congregation ? ' · <strong>' + esc(db.meta.congregation) + '</strong>' : ''}
      </p>
      <div class="yeartext-strip">
        <span class="badge soft-amber">Yeartext ${esc(yt.year || '')}</span>
        <span>“${esc(yt.text)}” — <a href="#/bible/${encodeURIComponent(yt.scripture)}"><strong>${esc(yt.scripture)}</strong></a></span>
      </div>
    </section>

    ${showOnboarding ? `
      <section class="welcome-callout">
        <div style="flex:1;min-width:250px">
          <h3>👋 Welcome to Gnosis — Your Personal Spiritual Routine Lab</h3>
          <p>Explore a complete sample workspace (Midweek Spiritual Gems on Ezekiel 3–4, Weekend Watchtower notes, 2026 “Eternal Happiness” Convention notebook, Blessings journal, Return Visits, and Student Talk outline) with one tap — or start with a clean slate.</p>
        </div>
        <div class="row">
          <button class="btn" id="seed-demo-btn">✨ Load Sample Workspace</button>
          <button class="btn secondary" id="dismiss-onboard-btn">Start Empty</button>
        </div>
      </section>
    ` : ''}

    <div class="schedule-pills mb">
      <a class="sched-card" href="#/meetings/midweek">
        <span class="sched-tag">📘 Midweek Meeting</span>
        <strong>${mwIn === 0 ? 'Tonight · ' + esc(sched.midweekTime || '19:00') : DAYS[sched.midweekDay ?? 3] + ' (' + (mwIn === 1 ? 'tomorrow' : 'in ' + mwIn + 'd') + ')'}</strong>
      </a>
      <a class="sched-card" href="#/meetings/weekend">
        <span class="sched-tag">📕 Weekend Meeting</span>
        <strong>${weIn === 0 ? 'Today · ' + esc(sched.weekendTime || '10:00') : DAYS[sched.weekendDay ?? 0] + ' (' + (weIn === 1 ? 'tomorrow' : 'in ' + weIn + 'd') + ')'}</strong>
      </a>
      <a class="sched-card" href="#/meetings/family">
        <span class="sched-tag">🏡 Family Worship</span>
        <strong>${fwIn === 0 ? 'Tonight · ' + esc(sched.familyWorshipTime || '19:30') : DAYS[sched.familyWorshipDay ?? 1] + ' (' + (fwIn === 1 ? 'tomorrow' : 'in ' + fwIn + 'd') + ')'}</strong>
      </a>
      ${memDays !== null && memDays >= 0 ? `
        <a class="sched-card special" href="#/settings">
          <span class="sched-tag">🍷 Memorial</span>
          <strong>${memDays === 0 ? 'Tonight!' : 'in ' + memDays + ' days (' + esc(sched.memorialDate) + ')'}</strong>
        </a>` : ''}
      ${coDays !== null && coDays >= 0 ? `
        <a class="sched-card special" href="#/settings">
          <span class="sched-tag">🤝 CO Visit</span>
          <strong>${coDays === 0 ? 'This week!' : 'in ' + coDays + ' days'}</strong>
        </a>` : ''}
    </div>

    <div class="stats-strip">
      <a class="stat-card" href="#/habits">
        <div class="stat-val">${habitsDone}/${habits.length}</div>
        <div class="stat-lbl">Spiritual Habits Today</div>
      </a>
      <a class="stat-card" href="#/ministry/overview">
        <div class="stat-val">${minSum.hours}h ${minSum.remMinutes ? minSum.remMinutes + 'm' : ''}</div>
        <div class="stat-lbl">Ministry This Month</div>
      </a>
      <a class="stat-card" href="#/ministry/people">
        <div class="stat-val">${minSum.studiesCount} / ${Store.list('ministry.people').filter((p) => p.type !== 'study').length}</div>
        <div class="stat-lbl">Studies / Return Visits</div>
      </a>
      <a class="stat-card" href="#/journal">
        <div class="stat-val">${db.journal.length}</div>
        <div class="stat-lbl">Recorded Blessings</div>
      </a>
      <a class="stat-card" href="#/notes/index">
        <div class="stat-val">${Store.scriptureIndex().length}</div>
        <div class="stat-lbl">Indexed Scriptures</div>
      </a>
    </div>

    <div class="grid grid-quick">
      <a class="quick-tile" href="#/meetings/midweek">
        <div class="quick-tile-ico">💎</div>
        <div><strong class="li-title">Spiritual Gems &amp; Midweek</strong><div class="li-meta">Treasures, Ministry &amp; CBS</div></div>
      </a>
      <a class="quick-tile" href="#/meetings/weekend">
        <div class="quick-tile-ico">🗼</div>
        <div><strong class="li-title">Public Talk &amp; Watchtower</strong><div class="li-meta">Speaker notes &amp; ¶ comments</div></div>
      </a>
      <a class="quick-tile" href="#/events">
        <div class="quick-tile-ico">🏟</div>
        <div><strong class="li-title">Convention &amp; Assemblies</strong><div class="li-meta">2026–2027 digital notebooks</div></div>
      </a>
      <a class="quick-tile" href="#/ministry/overview">
        <div class="quick-tile-ico">💼</div>
        <div><strong class="li-title">Field Ministry &amp; Studies</strong><div class="li-meta">Hours, RVs &amp; Teaching Toolbox</div></div>
      </a>
      <a class="quick-tile" href="#/journal/new">
        <div class="quick-tile-ico">💚</div>
        <div><strong class="li-title">Count Your Blessings</strong><div class="li-meta">Jehovah’s hand &amp; prayers</div></div>
      </a>
      <a class="quick-tile" href="#/talks/new">
        <div class="quick-tile-ico">🎤</div>
        <div><strong class="li-title">Talk &amp; Assignment Prep</strong><div class="li-meta">Counsel study &amp; rehearsal timer</div></div>
      </a>
    </div>

    <div class="grid grid-2 mt-lg">
      <section class="card">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">🌱 My Spiritual Habits</h3>
          <a class="small" href="#/habits">All habits →</a>
        </div>
        ${habits.length === 0 ? '<p class="muted small">Build daily routines that strengthen your friendship with Jehovah — <a href="#/habits">add your first habit</a>.</p>' : habits.map((x) => {
          const n = (x.checks || {})[today] || 0;
          const t = x.target || 1;
          return `<div class="habit-row">
            <div style="flex:1;min-width:0">
              <strong>${esc(x.name)}</strong> <span class="badge">${esc(x.frequency)}</span>
              <div class="small muted">${n}/${t} today · <span class="streak">🔥 ${Store.habitStreak(x)}d streak</span></div>
            </div>
            <button class="icon-btn-card" data-habit-minus="${x.id}" title="Undo">−</button>
            <strong style="min-width:22px;text-align:center">${n}</strong>
            <button class="icon-btn-card" data-habit-plus="${x.id}" title="Complete">+</button>
          </div>`;
        }).join('')}
      </section>

      <section class="card">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">🏟 Conventions &amp; Assemblies</h3>
          <a class="small" href="#/events">Open notebooks →</a>
        </div>
        ${events.length === 0 ? '<p class="muted small">No upcoming assemblies or conventions — <a href="#/events">unlock a free 2026–2027 digital notebook</a>.</p>' : events.map((e) => {
          const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
          return `<a class="list-item" style="display:block;margin-bottom:8px" href="#/events/${e.id}">
            <div class="row space-between">
              <span class="li-title">${esc(e.title)}</span>
              <span class="badge ${days <= 7 ? 'amber' : 'green'} countdown">${days <= 0 ? 'Happening!' : days === 1 ? 'Tomorrow' : 'in ' + days + 'd'}</span>
            </div>
            <div class="li-meta">${esc(e.date)}${e.theme ? ' · ' + esc(e.theme) : ''}</div>
          </a>`;
        }).join('')}
      </section>

      ${fav ? `
        <section class="card">
          <div class="row space-between" style="margin-bottom:8px">
            <h3 style="margin:0">💛 Count Your Blessings</h3>
            <a class="small" href="#/journal/${fav.id}">Open →</a>
          </div>
          <p class="scripture-quote" style="font-size:15px">“${esc(fav.text.length > 220 ? fav.text.slice(0, 220) + '…' : fav.text)}”</p>
          <div class="small muted">${esc(fav.category || 'Blessing')} · ${esc(fav.title || '')}${fav.scripture ? ' · ' + esc(fav.scripture) : ''}</div>
        </section>` : ''}

      <section class="card">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">🤝 Upcoming Return Visits &amp; Studies</h3>
          <a class="small" href="#/ministry/people">Ministry →</a>
        </div>
        ${Store.list('ministry.people').length === 0 ? '<p class="muted small">Keep track of interested ones, Bible studies, and follow-up questions in <a href="#/ministry/people">Ministry</a>.</p>' : Store.list('ministry.people').slice(0, 3).map((p) => `
          <a class="list-item" style="display:block;margin-bottom:8px" href="#/ministry/person/${p.id}">
            <div class="row space-between">
              <span class="li-title">${esc(p.name)}</span>
              <span class="badge ${p.type === 'study' ? 'green' : 'soft-amber'}">${p.type === 'study' ? 'Bible Study' : 'Return Visit'}</span>
            </div>
            <div class="li-meta">${p.nextQuestion ? 'Next: ' + esc(p.nextQuestion) : esc(p.publication || '')}</div>
          </a>`).join('')}
      </section>
    </div>`;

  const seedBtn = view.querySelector('#seed-demo-btn');
  if (seedBtn) {
    seedBtn.addEventListener('click', () => {
      Store.seedDemo();
      toast('Complete spiritual routine sample loaded ✨');
      Views.home(view);
    });
  }
  const dismissBtn = view.querySelector('#dismiss-onboard-btn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      Store.meta({ onboarded: true });
      Views.home(view);
    });
  }

  view.querySelectorAll('[data-habit-plus]').forEach((b) => b.addEventListener('click', () => {
    Store.checkHabit(b.dataset.habitPlus, today, 1);
    Views.home(view);
    toast('Habit marked complete ✓');
  }));
  view.querySelectorAll('[data-habit-minus]').forEach((b) => b.addEventListener('click', () => {
    Store.checkHabit(b.dataset.habitMinus, today, -1);
    Views.home(view);
  }));
};

/* ================= COUNT YOUR BLESSINGS JOURNAL ================= */
Views.journal = function (view, params) {
  const id = params[0];
  if (id === 'new' || (id && Store.one('journal', id))) {
    return Views.journalEditor(view, id === 'new' ? null : Store.one('journal', id));
  }
  const q = (view.dataset.q || '').toLowerCase();
  const cat = view.dataset.cat || '';
  const favOnly = view.dataset.fav === '1';
  let items = Store.list('journal');
  if (favOnly) items = items.filter((j) => j.favorite);
  if (cat) items = items.filter((j) => j.category === cat);
  if (q) items = items.filter((j) => (j.title + ' ' + j.text + ' ' + j.category + ' ' + (j.scripture || '')).toLowerCase().includes(q));

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Count Your Blessings</h1>
        <p class="page-sub">A quiet place to remember Jehovah’s goodness, answered prayers, and encouraging experiences — “A thankful heart finds reasons to praise Jehovah everywhere.”</p>
      </div>
      <a class="btn" href="#/journal/new">💚 Record a Blessing</a>
    </div>
    <div class="row mb">
      <input type="text" id="j-search" placeholder="Filter blessings &amp; prayers…" value="${esc(view.dataset.q || '')}" style="max-width:260px">
      <div class="chips">
        <button class="chip ${cat === '' && !favOnly ? 'active' : ''}" data-cat="">All</button>
        ${JCAT.map((c) => `<button class="chip ${cat === c ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
        <button class="chip fav ${favOnly ? 'active' : ''}" data-fav="1">★ Favourites</button>
      </div>
    </div>
    <div class="list">
      ${items.length === 0 ? `<div class="empty card"><div class="big">${favOnly ? '★' : '🌿'}</div><p>${favOnly ? 'No starred blessings yet.' : 'Begin by recording a blessing, an answered prayer, or a moment when you clearly saw Jehovah’s hand in your life.'}</p>${favOnly ? '' : '<a class="btn" href="#/journal/new">Record Your First Blessing</a>'}</div>` : ''}
      ${items.map((j) => `
        <div class="list-item" data-open="${j.id}">
          <div class="row space-between">
            <span class="li-title">${esc(j.title || 'Untitled blessing')}</span>
            <button class="star ${j.favorite ? 'on' : ''}" data-star="${j.id}" title="Favourite">★</button>
          </div>
          <div class="li-meta">
            <span class="badge soft-amber">${esc(j.category || 'Blessing')}</span>
            ${j.scripture ? ` · 📖 <strong>${esc(j.scripture)}</strong>` : ''}
            · ${fmtDate(j.createdAt)}
          </div>
          <div class="small muted" style="margin-top:6px">${esc((j.text || '').slice(0, 175))}${(j.text || '').length > 175 ? '…' : ''}</div>
        </div>`).join('')}
    </div>`;

  const searchIn = view.querySelector('#j-search');
  searchIn.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    view.dataset.q = e.target.value;
    Views.journal(view, []);
    const next = view.querySelector('#j-search');
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  });
  view.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    view.dataset.cat = b.dataset.cat;
    if (b.dataset.cat === '') view.dataset.fav = '';
    Views.journal(view, []);
  }));
  view.querySelector('[data-fav]').addEventListener('click', () => {
    view.dataset.fav = view.dataset.fav === '1' ? '' : '1';
    Views.journal(view, []);
  });
  view.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const j = Store.one('journal', b.dataset.star);
    if (j) Store.update('journal', j.id, { favorite: !j.favorite });
    Views.journal(view, []);
  }));
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => {
    location.hash = '#/journal/' + el.dataset.open;
  }));
};

Views.journalEditor = function (view, entry) {
  const j = entry || { title: '', text: '', category: 'Answered Prayer', scripture: '', favorite: false };
  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${entry ? 'Edit Blessing Reflection' : 'Record a Blessing'}</h1>
        <button class="star ${j.favorite ? 'on' : ''}" id="j-fav" title="Favourite">★</button>
      </div>
      <label>Title</label>
      <input type="text" id="j-title" value="${esc(j.title)}" placeholder="e.g. Specific prayer answered in the ministry">
      <label>Category</label>
      <div class="chips" id="j-cats">
        ${JCAT.map((c) => `<button type="button" class="chip ${j.category === c ? 'active' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}
      </div>
      <label>Connected Scripture (optional)</label>
      <input type="text" id="j-ref" value="${esc(j.scripture || '')}" placeholder="e.g. Philippians 4:6, 7 or Psalm 34:8">
      <div class="row space-between" style="margin-top:12px">
        <label style="margin:0">How did you see Jehovah’s hand or goodness?</label>
        <button type="button" class="btn secondary small" id="j-dict">🎙 Dictate</button>
      </div>
      <textarea id="j-text" style="margin-top:6px" placeholder="Write freely — everything stays privately on this device…">${esc(j.text)}</textarea>
      <div id="j-detected" class="mt"></div>
      <div class="row mt">
        <button class="btn" id="j-save">💾 Save Blessing</button>
        <a class="btn secondary" href="#/journal">Cancel</a>
        ${entry ? '<button class="btn danger" id="j-del">Delete</button>' : ''}
      </div>
    </div>`;

  let cat = j.category;
  let fav = !!j.favorite;
  const refreshRefs = () => {
    VoiceTools.renderDetectedScriptures(view.querySelector('#j-detected'), view.querySelector('#j-ref').value + ' ' + view.querySelector('#j-text').value);
  };
  refreshRefs();
  view.querySelector('#j-ref').addEventListener('input', refreshRefs);
  view.querySelector('#j-text').addEventListener('input', refreshRefs);
  VoiceTools.attachDictation(view.querySelector('#j-dict'), view.querySelector('#j-text'), refreshRefs);

  view.querySelector('#j-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); });
  view.querySelectorAll('#j-cats .chip').forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.c;
    view.querySelectorAll('#j-cats .chip').forEach((x) => x.classList.toggle('active', x === b));
  }));
  view.querySelector('#j-save').addEventListener('click', () => {
    const title = view.querySelector('#j-title').value.trim();
    const text = view.querySelector('#j-text').value.trim();
    const scripture = view.querySelector('#j-ref').value.trim();
    if (!text && !title) { toast('Write your blessing or title first'); return; }
    if (entry) Store.update('journal', entry.id, { title, text, scripture, category: cat, favorite: fav });
    else Store.insert('journal', { title, text, scripture, category: cat, favorite: fav, date: Store.todayKey() });
    toast('Blessing saved ✓');
    location.hash = '#/journal';
  });
  const del = view.querySelector('#j-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this blessing entry?')) { Store.remove('journal', entry.id); location.hash = '#/journal'; }
  });
};

/* ================= SPIRITUAL HABITS ================= */
Views.habits = function (view) {
  const today = Store.todayKey();
  const freqFilter = view.dataset.freq || 'all';
  const allHabits = Store.list('habits');
  const habits = freqFilter === 'all' ? allHabits : allHabits.filter((h) => h.frequency === freqFilter);

  const PRESETS = [
    { name: 'Read Examining the Scriptures Daily', freq: 'daily' },
    { name: 'Daily Bible Reading & Meditation', freq: 'daily' },
    { name: 'Personal Study Project', freq: 'weekly' },
    { name: 'Prepare Midweek & Watchtower Study', freq: 'weekly' },
    { name: 'Family Worship Evening', freq: 'weekly' },
    { name: 'Share in Field Ministry', freq: 'weekly' },
    { name: 'Watch Monthly JW Broadcasting', freq: 'monthly' }
  ];

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">My Spiritual Habits</h1>
        <p class="page-sub">Build steady daily, weekly, and monthly routines that strengthen your friendship with Jehovah.</p>
      </div>
    </div>

    <div class="tabs-bar mb">
      ${[
        ['all', 'All Routines (' + allHabits.length + ')'],
        ['daily', 'Daily'],
        ['weekly', 'Weekly'],
        ['monthly', 'Monthly']
      ].map(([k, lbl]) => `<button class="tab-pill ${freqFilter === k ? 'active' : ''}" data-f="${k}">${lbl}</button>`).join('')}
    </div>

    <div class="card form-card">
      <h3 style="margin-bottom:4px">Add a Spiritual Habit</h3>
      <div class="row" style="align-items:flex-end; gap:10px">
        <div style="flex:1;min-width:190px"><label>Habit</label><input type="text" id="h-name" placeholder="e.g. Read Daily Text before breakfast"></div>
        <div><label>Rhythm</label><select id="h-freq" style="width:130px"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></div>
        <div><label>Target</label><input type="number" id="h-target" value="1" min="1" max="99" style="width:76px"></div>
        <button class="btn" id="h-add">+ Add</button>
      </div>
      <div class="chips mt">
        <span class="small muted" style="align-self:center">Quick add:</span>
        ${PRESETS.map((p) => `<button type="button" class="chip" data-preset="${esc(p.name)}" data-pfreq="${p.freq}">+ ${esc(p.name)}</button>`).join('')}
      </div>
    </div>

    <div class="card mt">
      ${habits.length === 0 ? '<div class="empty"><div class="big">🌱</div><p>No spiritual habits in this view yet. Tap a preset above or create your own.</p></div>' : habits.map((x) => {
        const n = (x.checks || {})[today] || 0;
        const t = x.target || 1;
        const dots = Store.lastNDays(x, 14).map((d) => `<span class="dot ${d.done ? 'done' : ''}" title="${d.key}${d.done ? ' ✓' : ''}"></span>`).join('');
        return `<div class="habit-row">
          <div style="flex:1;min-width:0">
            <div class="row" style="gap:8px"><strong>${esc(x.name)}</strong> <span class="badge">${esc(x.frequency)}</span></div>
            <div class="small muted" style="margin-top:2px">${n}/${t} today · <span class="streak">🔥 ${Store.habitStreak(x)} day streak</span></div>
            <div class="dots" style="margin-top:7px" title="Last 14 days">${dots}</div>
          </div>
          <button class="icon-btn-card" data-minus="${x.id}" title="Undo">−</button>
          <strong style="min-width:24px;text-align:center">${n}</strong>
          <button class="icon-btn-card" data-plus="${x.id}" title="Done">+</button>
          <button class="icon-btn-card" data-del="${x.id}" title="Delete habit">🗑</button>
        </div>`;
      }).join('')}
    </div>`;

  view.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
    view.dataset.freq = b.dataset.f;
    Views.habits(view);
  }));

  view.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    if (allHabits.some((h) => h.name.toLowerCase() === b.dataset.preset.toLowerCase())) {
      toast('Already in your habits list');
      return;
    }
    Store.insert('habits', { name: b.dataset.preset, frequency: b.dataset.pfreq, target: 1, checks: {} });
    toast('Spiritual habit added 🌱');
    Views.habits(view);
  }));

  const addHabit = () => {
    const name = view.querySelector('#h-name').value.trim();
    if (!name) { toast('Enter a habit name'); return; }
    Store.insert('habits', {
      name,
      frequency: view.querySelector('#h-freq').value,
      target: Math.max(1, parseInt(view.querySelector('#h-target').value, 10) || 1),
      checks: {}
    });
    Views.habits(view);
    toast('Habit added 🌱');
  };
  view.querySelector('#h-add').addEventListener('click', addHabit);
  view.querySelector('#h-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') addHabit(); });
  view.querySelectorAll('[data-plus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.plus, today, 1); Views.habits(view); }));
  view.querySelectorAll('[data-minus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.minus, today, -1); Views.habits(view); }));
  view.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    if (confirm('Delete this habit and its streak history?')) { Store.remove('habits', b.dataset.del); Views.habits(view); }
  }));
};
