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
  const events = Store.list('events').filter((e) => (e.endDate || e.date) >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2);
  const people = Store.list('ministry.people').slice(0, 3);
  const fav = Store.list('journal').find((j) => j.favorite && j.text) || Store.list('journal').find((j) => j.text);
  const minSum = Store.ministryMonthSummary();
  const goal = Number(db.meta.monthlyHourGoal) || 0;
  const sched = db.meta.schedule || {};
  const yt = db.meta.yeartext || { year: '2026–2027', scripture: 'Matthew 5:3', text: 'Happy are those conscious of their spiritual need.' };

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayItem = (href, icon, label, inDays, day, time, hue) => {
    const hr = parseInt(time, 10);
    const value = inDays === 0 ? (hr >= 12 ? 'Tonight' : 'Today') : inDays === 1 ? 'Tomorrow' : DAYS[Number(day)] || '';
    const note = time + (inDays > 1 ? ' · in ' + inDays + ' days' : '');
    return `<a class="today-item${inDays === 0 ? ' is-today' : ''}" data-hue="${hue}" href="${href}">
      <span class="today-label">${Icon(icon)} ${label}</span>
      <span class="today-value">${value}</span>
      <span class="today-note">${esc(note)}</span>
    </a>`;
  };
  const memDays = sched.memorialDate ? Math.round((new Date(sched.memorialDate + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5) : null;
  const coDays = sched.coVisitDate ? Math.round((new Date(sched.coVisitDate + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5) : null;

  const totalItems = db.journal.length + db.habits.length + db.notes.length + db.events.length + db.songs.length + db.talks.length +
    db.meetings.midweek.length + db.meetings.weekend.length + db.ministry.people.length + db.bible.studies.length;
  const showOnboarding = !db.meta.onboarded && totalItems === 0;

  /* reminders due now or later today */
  const rg = Reminders.groups();
  const rem = rg.due.concat(rg.today.filter((r) => Reminders.effMs(r) > Date.now()))
    .sort((a, b) => Reminders.effMs(a) - Reminders.effMs(b)).slice(0, 4);
  const openReminders = rg.overdue.length + rg.today.length + rg.upcoming.length;

  /* backup nudge: nothing is uploaded, so an exported copy is the only safety net */
  const bk = db.meta.backup || {};
  const daysSinceBackup = bk.lastExportAt ? Math.floor((Date.now() - bk.lastExportAt) / 864e5) : null;
  const showBackupNudge = totalItems > 0 && (daysSinceBackup === null || daysSinceBackup >= 30) && Date.now() - (bk.nudgeDismissedAt || 0) > 30 * 864e5;

  view.innerHTML = `
    <section class="hero-banner">
      <div class="page-header">
        <div>
          <div class="hero-eyebrow">${Icon('shield')} Private · Offline · Ad-free</div>
          <h1 class="page-title">${greet}${name}</h1>
          <p class="page-sub">${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}${db.meta.congregation ? ' · ' + esc(db.meta.congregation) : ''}</p>
        </div>
        <a class="btn secondary small" href="https://wol.jw.org/en/wol/h/r1/lp-e" target="_blank" rel="noopener">${Icon('book-open')} Daily Text ${Icon('external')}</a>
      </div>
      <div class="yeartext-strip">
        <span>“${esc(yt.text)}”</span>
        <a href="#/bible/${encodeURIComponent(yt.scripture)}">${esc(yt.scripture)}</a>
      </div>
    </section>

    ${showOnboarding ? `
      <section class="welcome-callout welcome-hero">
        <div style="flex:1;min-width:260px">
          <h3>${Icon('sparkles')} Welcome to Gnosis</h3>
          <p>A calm, private place for your spiritual routine — blessings, habits, meeting notes, field ministry, and personal study. Personalise it in a minute, or explore a complete sample workspace first.</p>
        </div>
        <div class="row">
          <button class="btn" id="start-setup-btn">${Icon('sliders')} Personalise</button>
          <button class="btn secondary" id="seed-demo-btn">Load sample workspace</button>
        </div>
      </section>
    ` : ''}

    <div class="today-strip">
      ${todayItem('#/meetings/midweek', 'book', 'Midweek Meeting', daysUntilWeekday(sched.midweekDay ?? 3), sched.midweekDay ?? 3, sched.midweekTime || '19:00', 'terra')}
      ${todayItem('#/meetings/weekend', 'book', 'Weekend Meeting', daysUntilWeekday(sched.weekendDay ?? 0), sched.weekendDay ?? 0, sched.weekendTime || '10:00', 'gold')}
      ${todayItem('#/meetings/family', 'home', 'Family Worship', daysUntilWeekday(sched.familyWorshipDay ?? 1), sched.familyWorshipDay ?? 1, sched.familyWorshipTime || '19:30', 'green')}
      ${memDays !== null && memDays >= 0 ? `
        <a class="today-item special" data-hue="yellow" href="#/settings">
          <span class="today-label">${Icon('wine')} Memorial</span>
          <span class="today-value">${memDays === 0 ? 'Tonight' : 'in ' + memDays + ' days'}</span>
          <span class="today-note">${esc(sched.memorialDate)}</span>
        </a>` : ''}
      ${coDays !== null && coDays >= 0 ? `
        <a class="today-item special" data-hue="yellow" href="#/settings">
          <span class="today-label">${Icon('users')} Circuit Overseer</span>
          <span class="today-value">${coDays === 0 ? 'This week' : 'in ' + coDays + ' days'}</span>
          <span class="today-note">${esc(sched.coVisitDate)}</span>
        </a>` : ''}
    </div>

    ${showBackupNudge ? `
      <section class="welcome-callout" id="backup-nudge">
        <div style="flex:1;min-width:260px">
          <h3>${Icon('shield')} Keep a backup</h3>
          <p>${daysSinceBackup === null ? 'Your data lives only on this device.' : 'It has been ' + daysSinceBackup + ' days since your last backup.'} Export a copy and keep it in Google Drive or another safe place — it is the only way to recover if this device is lost or cleared.</p>
        </div>
        <div class="row">
          <a class="btn" href="#/settings">${Icon('download')} Back up now</a>
          <button class="btn secondary" id="backup-later">Later</button>
        </div>
      </section>` : ''}

    <div class="grid grid-quick">
      <button class="quick-tile" id="quick-capture-btn" type="button" data-hue="gold">
        <div class="quick-tile-ico">${Icon('plus')}</div>
        <div><span class="li-title">Quick capture</span><span class="li-meta">Note, discovery, finding or reminder</span></div>
      </button>
      <a class="quick-tile" data-hue="terra" href="#/journal/new">
        <div class="quick-tile-ico">${Icon('heart')}</div>
        <div><span class="li-title">Record a blessing</span><span class="li-meta">Jehovah’s hand &amp; answered prayers</span></div>
      </a>
      <a class="quick-tile" data-hue="green" href="#/ministry/overview">
        <div class="quick-tile-ico">${Icon('briefcase')}</div>
        <div><span class="li-title">Log field ministry</span><span class="li-meta">Hours, placements &amp; return visits</span></div>
      </a>
      <a class="quick-tile" data-hue="yellow" href="#/talks/new">
        <div class="quick-tile-ico">${Icon('mic')}</div>
        <div><span class="li-title">Prepare a talk</span><span class="li-meta">Outline, counsel &amp; rehearsal</span></div>
      </a>
    </div>

    <div class="grid grid-2 fixed mt-lg">
      <section class="card" data-hue="green">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">${Icon('sprout')} Spiritual habits</h3>
          <a class="small" href="#/habits">All habits ${Icon('chevron-right')}</a>
        </div>
        ${habits.length === 0 ? '<p class="muted small">Build daily routines that strengthen your friendship with Jehovah — <a class="txt-link" href="#/habits">add your first habit</a>.</p>' : habits.map((x) => {
          const n = (x.checks || {})[today] || 0;
          const t = x.target || 1;
          return `<div class="habit-row">
            <div style="flex:1;min-width:0">
              <strong>${esc(x.name)}</strong>
              <div class="small muted">${n}/${t} today · <span class="streak">${Icon('flame')} ${Store.habitStreak(x)}-day streak</span></div>
            </div>
            <button class="icon-btn-card" data-habit-minus="${x.id}" title="Undo" aria-label="Undo one">${Icon('minus')}</button>
            <strong style="min-width:22px;text-align:center">${n}</strong>
            <button class="icon-btn-card" data-habit-plus="${x.id}" title="Complete" aria-label="Complete one">${Icon('plus')}</button>
          </div>`;
        }).join('')}
      </section>

      <section class="card" data-hue="yellow">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">${Icon('bell')} Reminders</h3>
          <a class="small" href="#/reminders">All reminders ${Icon('chevron-right')}</a>
        </div>
        ${rem.length === 0 ? '<p class="muted small">Nothing due today. <a class="txt-link" href="#/reminders/new">Set a reminder</a> for meeting preparation, a return visit, or your reading.</p>' : rem.map((r) => `
          <div class="rem-mini">
            <button class="rem-check" data-rem-done="${r.id}" aria-label="Mark as done" title="Mark as done">${Icon('square')}</button>
            <div class="rem-main" data-rem-go="${r.id}" role="button" tabindex="0">
              <div class="rem-title">${esc(r.title)}</div>
              <div class="rem-meta">${Icon('clock')} ${esc(Reminders.fmtWhen(r.when))}${r.repeat && r.repeat !== 'none' ? ' · ' + Icon('repeat') : ''}</div>
            </div>
          </div>`).join('')}
      </section>

      <section class="card" data-hue="terra">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">${Icon('calendar')} Coming up</h3>
          <a class="small" href="#/events">All events ${Icon('chevron-right')}</a>
        </div>
        ${events.length === 0 && people.length === 0 ? '<p class="muted small">Add an assembly or convention in <a class="txt-link" href="#/events">Events</a>, and keep track of interested ones in <a class="txt-link" href="#/ministry/people">Ministry</a>.</p>' : ''}
        ${events.map((e) => {
          const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
          return `<a class="list-item flush" style="display:block;margin-bottom:4px" href="#/events/${e.id}">
            <div class="row space-between">
              <span class="li-title">${esc(e.title)}</span>
              <span class="badge ${days <= 7 ? 'amber' : 'green'} countdown">${days <= 0 ? 'Happening' : days === 1 ? 'Tomorrow' : 'in ' + days + 'd'}</span>
            </div>
            <div class="li-meta">${esc(e.date)}${e.location ? ' · ' + esc(e.location) : ''}</div>
          </a>`;
        }).join('')}
        ${people.map((p) => `
          <a class="list-item flush" style="display:block;margin-bottom:4px" href="#/ministry/person/${p.id}">
            <div class="row space-between">
              <span class="li-title">${esc(p.name)}</span>
              <span class="badge ${p.type === 'study' ? 'green' : 'soft-amber'}">${p.type === 'study' ? 'Bible Study' : 'Return Visit'}</span>
            </div>
            <div class="li-meta">${p.nextVisit ? 'Next visit: ' + esc(p.nextVisit) : p.nextQuestion ? 'Ask: ' + esc(p.nextQuestion) : esc(p.publication || '')}</div>
          </a>`).join('')}
      </section>

      ${fav ? `
        <section class="card" data-hue="terra">
          <div class="row space-between" style="margin-bottom:8px">
            <h3 style="margin:0">${Icon('heart')} A blessing to remember</h3>
            <a class="small" href="#/journal/${fav.id}">Open ${Icon('chevron-right')}</a>
          </div>
          <p class="scripture-quote">“${esc(fav.text.length > 260 ? fav.text.slice(0, 260) + '…' : fav.text)}”</p>
          <div class="small muted">${esc(fav.category || 'Blessing')}${fav.title ? ' · ' + esc(fav.title) : ''}${fav.scripture ? ' · ' + esc(fav.scripture) : ''}</div>
        </section>` : ''}
    </div>

    <div class="metric-line">
      <a href="#/habits"><b>${habitsDone}/${habits.length}</b>habits today</a>
      <a href="#/ministry/overview"><b>${minSum.hours}h ${minSum.remMinutes ? minSum.remMinutes + 'm' : ''}</b>ministry this month${goal ? ' of ' + goal + ' h' : ''}</a>
      <a href="#/journal"><b>${db.journal.length}</b>blessings</a>
      <a href="#/notebook/index"><b>${Store.scriptureIndex().length}</b>scriptures indexed</a>
      <a href="#/reminders"><b>${openReminders}</b>reminders open</a>
      <a href="#/insights">See insights ${Icon('chevron-right')}</a>
    </div>`;

  const seedBtn = view.querySelector('#seed-demo-btn');
  if (seedBtn) {
    seedBtn.addEventListener('click', () => {
      Store.seedDemo();
      toast('Sample workspace loaded');
      Views.home(view);
    });
  }
  const setupBtn = view.querySelector('#start-setup-btn');
  if (setupBtn) setupBtn.addEventListener('click', () => SetupWizard.open(() => Views.home(view)));

  view.querySelectorAll('[data-habit-plus]').forEach((b) => b.addEventListener('click', () => {
    Store.checkHabit(b.dataset.habitPlus, today, 1);
    Views.home(view);
    toast('Habit marked complete');
  }));
  view.querySelectorAll('[data-habit-minus]').forEach((b) => b.addEventListener('click', () => {
    Store.checkHabit(b.dataset.habitMinus, today, -1);
    Views.home(view);
  }));

  const capBtn = view.querySelector('#quick-capture-btn');
  if (capBtn) capBtn.addEventListener('click', () => Capture.open());
  view.querySelectorAll('[data-rem-done]').forEach((b) => b.addEventListener('click', () => {
    Reminders.complete(b.dataset.remDone);
    App.refreshBell();
    Views.home(view);
  }));
  view.querySelectorAll('[data-rem-go]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/reminders/' + el.dataset.remGo; }));
  const later = view.querySelector('#backup-later');
  if (later) later.addEventListener('click', () => {
    Store.meta({ backup: Object.assign({}, Store.get().meta.backup, { nudgeDismissedAt: Date.now() }) });
    Views.home(view);
  });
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
      <a class="btn" href="#/journal/new">${Icon('heart')} Record a Blessing</a>
    </div>
    <div class="row mb">
      <input type="text" id="j-search" placeholder="Filter blessings &amp; prayers…" value="${esc(view.dataset.q || '')}" style="max-width:260px">
      <div class="chips">
        <button class="chip ${cat === '' && !favOnly ? 'active' : ''}" data-cat="">All</button>
        ${JCAT.map((c) => `<button class="chip ${cat === c ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
        <button class="chip fav ${favOnly ? 'active' : ''}" data-fav="1">${Icon('star')} Favourites</button>
      </div>
    </div>
    <div class="list">
      ${items.length === 0 ? `<div class="empty card"><div class="big">${favOnly ? Icon('star') : Icon('leaf')}</div><p>${favOnly ? 'No starred blessings yet.' : 'Begin by recording a blessing, an answered prayer, or a moment when you clearly saw Jehovah’s hand in your life.'}</p>${favOnly ? '' : '<a class="btn" href="#/journal/new">Record Your First Blessing</a>'}</div>` : ''}
      ${items.map((j) => `
        <div class="list-item has-action">
          <div class="list-item-main" data-open="${j.id}" role="button" tabindex="0">
            <span class="li-title">${esc(j.title || 'Untitled blessing')}</span>
            <div class="li-meta">
              <span class="badge soft-amber">${esc(j.category || 'Blessing')}</span>
              ${j.scripture ? ` · ${Icon('book-open')} <strong>${esc(j.scripture)}</strong>` : ''}
              · ${fmtDate(j.createdAt)}
            </div>
            <div class="small muted" style="margin-top:6px">${esc((j.text || '').slice(0, 175))}${(j.text || '').length > 175 ? '…' : ''}</div>
          </div>
          <button class="star ${j.favorite ? 'on' : ''}" data-star="${j.id}" title="Favourite" aria-label="Favourite">${Icon('star')}</button>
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
        <button class="star ${j.favorite ? 'on' : ''}" id="j-fav" title="Favourite">${Icon('star')}</button>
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
        <button type="button" class="btn secondary small" id="j-dict">${Icon('mic')} Dictate</button>
      </div>
      <textarea id="j-text" style="margin-top:6px" placeholder="Write freely — everything stays privately on this device…">${esc(j.text)}</textarea>
      <div id="j-detected" class="mt"></div>
      <div class="row mt">
        <button class="btn" id="j-save">${Icon('save')} Save Blessing</button>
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
    toast('Blessing saved');
    location.hash = '#/journal';
  });
  const del = view.querySelector('#j-del');
  if (del) del.addEventListener('click', () => {
    if (UI.deleteWithUndo('journal', entry.id, 'Blessing')) location.hash = '#/journal';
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
      ${habits.length === 0 ? '<div class="empty"><div class="big">' + Icon('sprout') + '</div><p>No spiritual habits in this view yet. Tap a preset above or create your own.</p></div>' : habits.map((x) => {
        const n = (x.checks || {})[today] || 0;
        const t = x.target || 1;
        const dots = Store.lastNDays(x, 14).map((d) => `<span class="dot ${d.done ? 'done' : ''}" title="${d.key}"></span>`).join('');
        return `<div class="habit-row">
          <div style="flex:1;min-width:0">
            <div class="row" style="gap:8px"><strong>${esc(x.name)}</strong> <span class="badge">${esc(x.frequency)}</span></div>
            <div class="small muted" style="margin-top:2px">${n}/${t} today · <span class="streak">${Icon('flame')} ${Store.habitStreak(x)} day streak</span></div>
            <div class="dots" style="margin-top:7px" title="Last 14 days">${dots}</div>
          </div>
          <button class="icon-btn-card" data-minus="${x.id}" title="Undo">−</button>
          <strong style="min-width:24px;text-align:center">${n}</strong>
          <button class="icon-btn-card" data-plus="${x.id}" title="Done">+</button>
          <button class="icon-btn-card" data-del="${x.id}" title="Delete habit">${Icon('trash')}</button>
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
    toast('Spiritual habit added');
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
    toast('Habit added');
  };
  view.querySelector('#h-add').addEventListener('click', addHabit);
  view.querySelector('#h-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') addHabit(); });
  view.querySelectorAll('[data-plus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.plus, today, 1); Views.habits(view); }));
  view.querySelectorAll('[data-minus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.minus, today, -1); Views.habits(view); }));
  view.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    if (UI.deleteWithUndo('habits', b.dataset.del, 'Habit')) Views.habits(view);
  }));
};
