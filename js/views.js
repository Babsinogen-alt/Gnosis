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
  const people = Store.list('ministry.people').slice(0, 3);
  const fav = Store.list('journal').find((j) => j.favorite && j.text) || Store.list('journal').find((j) => j.text);
  const minSum = Store.ministryMonthSummary();
  const goal = Number(db.meta.monthlyHourGoal) || 0;
  const sched = db.meta.schedule || {};
  const yt = db.meta.yeartext || { year: '2026–2027', scripture: 'Matthew 5:3', text: 'Happy are those conscious of their spiritual need.' };
  const dateLong = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---- Continue: the things you were last working on ---- */
  const mw = Store.list('meetings.midweek').sort((a, b) => (b.weekStart || '').localeCompare(a.weekStart || ''))[0];
  const latestNote = Store.list('notes').sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt))[0];
  const slides = [
    {
      img: 'assets/img/hero-bible.jpg',
      kicker: 'This week',
      display: 'Midweek Meeting',
      foot: mw ? (mw.bibleReading ? mw.bibleReading + ' · ' : '') + Store.weekLabel(mw.weekStart).replace(/ – [A-Z][a-z]{2} /, '–') : 'Start this week’s notebook',
      href: mw ? '#/meetings/midweek/' + mw.id : '#/meetings/midweek/new'
    },
    {
      img: 'assets/img/hero-notes.jpg',
      kicker: 'Notebook',
      display: 'Personal Study',
      foot: latestNote ? (latestNote.title || 'Untitled entry') : 'Open your notebook',
      href: latestNote ? '#/notebook/entry/' + latestNote.id : '#/notebook'
    },
    {
      img: 'assets/img/hero-reading.jpg',
      kicker: 'Today',
      display: 'Daily Text',
      foot: 'Read today’s text on WOL',
      href: 'https://wol.jw.org/en/wol/h/r1/lp-e',
      external: true
    }
  ];

  /* ---- This week: your meetings, counted down ---- */
  const fmtDay = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const meetingRow = (href, icon, tile, hue, label, inDays, day, time) => {
    const hr = parseInt(time, 10);
    const when = inDays === 0 ? (hr >= 12 ? 'Tonight' : 'Today') : inDays === 1 ? 'Tomorrow' : DAYS[Number(day)] || '';
    const sub = when + ' · ' + time + (inDays > 1 ? ' · in ' + inDays + ' days' : '');
    return `<a class="link-row${inDays === 0 ? ' is-today' : ''}" data-hue="${hue}" href="${href}">
      <span class="tile ${tile}">${Icon(icon)}</span>
      <span class="lr-main"><span class="lr-title">${label}</span><span class="lr-sub">${esc(sub)}</span></span>
      <span class="lr-chev">${Icon('chevron-right')}</span>
    </a>`;
  };
  const specialRow = (href, icon, tile, label, days, date) => `<a class="link-row" href="${href}">
      <span class="tile ${tile}">${Icon(icon)}</span>
      <span class="lr-main"><span class="lr-title">${label}</span><span class="lr-sub">${days === 0 ? 'Tonight' : 'in ' + days + ' days'} · ${esc(fmtDay(date))}</span></span>
      ${days <= 30 ? '<span class="pill pill-lav">Soon</span>' : ''}<span class="lr-chev">${Icon('chevron-right')}</span>
    </a>`;
  const memDays = sched.memorialDate ? Math.round((new Date(sched.memorialDate + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5) : null;
  const coDays = sched.coVisitDate ? Math.round((new Date(sched.coVisitDate + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5) : null;

  const totalItems = db.journal.length + db.habits.length + db.notes.length + db.events.length + db.songs.length + db.talks.length +
    db.meetings.midweek.length + db.meetings.weekend.length + db.ministry.people.length + db.bible.studies.length;
  const showOnboarding = !db.meta.onboarded && totalItems === 0;

  /* the next few reminders: anything due, then what is coming up */
  const rg = Reminders.groups();
  const rem = rg.due.concat(rg.today.filter((r) => Reminders.effMs(r) > Date.now()), rg.upcoming)
    .sort((a, b) => Reminders.effMs(a) - Reminders.effMs(b)).slice(0, 4);
  const openReminders = rg.overdue.length + rg.today.length + rg.upcoming.length;

  /* backup nudge: nothing is uploaded, so an exported copy is the only safety net */
  const bk = db.meta.backup || {};
  const daysSinceBackup = bk.lastExportAt ? Math.floor((Date.now() - bk.lastExportAt) / 864e5) : null;
  const showBackupNudge = totalItems > 0 && (daysSinceBackup === null || daysSinceBackup >= 30) && Date.now() - (bk.nudgeDismissedAt || 0) > 30 * 864e5;

  view.innerHTML = `
    <div class="home-head page-header">
      <div>
        <h1 class="page-title">${greet}${name}</h1>
        <p class="page-sub">${dateLong}${db.meta.congregation ? ' · ' + esc(db.meta.congregation) : ''}</p>
      </div>
    </div>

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

    <div class="home-grid">
      <div class="home-main">
        <div class="sec-label">Continue</div>
        <div class="hero">
          <div class="hero-track" id="hero-track" data-carousel aria-label="Continue where you left off">
            ${slides.map((s) => `
              <a class="hero-slide" href="${s.href}"${s.external ? ' target="_blank" rel="noopener"' : ''}>
                <span class="hero-media">
                  <img class="hero-img" src="${s.img}" alt="">
                  <span class="hero-play" aria-hidden="true">${Icon('play')}</span>
                  <span class="hero-caption"><span class="hero-kicker">${esc(s.kicker)}</span><span class="hero-display">${esc(s.display)}</span></span>
                </span>
                <span class="hero-foot"><span class="hero-foot-title">${esc(s.foot)}</span><span class="lr-chev">${Icon('chevron-right')}</span></span>
              </a>`).join('')}
          </div>
          <div class="hero-dots" aria-label="Choose what to continue">
            ${slides.map((s, i) => `<button type="button" class="hero-dot${i === 0 ? ' on' : ''}" data-hero-dot="${i}" aria-label="${esc(s.display)}" aria-current="${i === 0 ? 'true' : 'false'}"></button>`).join('')}
          </div>
        </div>

        <div class="sec-label">Quick actions</div>
        <div class="qa-grid">
          <a class="qa qa-photo" href="#/journal/new">
            <img class="qa-bg" src="assets/img/hero-blessing.jpg" alt="">
            <span class="qa-top"><span class="tile tile-glass">${Icon('heart')}</span><span class="pill pill-light">New</span></span>
            <span class="qa-eyebrow">Blessings</span>
            <span class="qa-title">New blessing</span>
          </a>
          <a class="qa qa-photo" href="#/ministry/overview">
            <img class="qa-bg" src="assets/img/quick-hills.jpg" alt="">
            <span class="qa-top"><span class="tile tile-glass">${Icon('briefcase')}</span><span class="pill pill-light">Log</span></span>
            <span class="qa-eyebrow">Field ministry</span>
            <span class="qa-title">Log hours</span>
          </a>
          <button class="qa" type="button" id="quick-capture-btn">
            <span class="qa-top"><span class="tile tile-peach">${Icon('plus')}</span><span class="pill pill-lav">New</span></span>
            <span class="qa-title">Quick capture</span>
            <span class="qa-sub">Note, finding or reminder</span>
          </button>
          <a class="qa" href="#/talks/new">
            <span class="qa-top"><span class="tile tile-lav">${Icon('mic')}</span><span class="pill pill-mint">Beta</span></span>
            <span class="qa-title">Prepare talk</span>
            <span class="qa-sub">Outline, counsel &amp; rehearsal</span>
          </a>
        </div>

        <div class="sec-label">This week</div>
        <div class="rows">
          ${meetingRow('#/meetings/midweek', 'book', 'tile-pink', 'terra', 'Midweek Meeting', daysUntilWeekday(sched.midweekDay ?? 3), sched.midweekDay ?? 3, sched.midweekTime || '19:00')}
          ${meetingRow('#/meetings/weekend', 'calendar', 'tile-mint', 'green', 'Weekend Meeting', daysUntilWeekday(sched.weekendDay ?? 0), sched.weekendDay ?? 0, sched.weekendTime || '10:00')}
          ${meetingRow('#/meetings/family', 'home', 'tile-lav', 'gold', 'Family Worship', daysUntilWeekday(sched.familyWorshipDay ?? 1), sched.familyWorshipDay ?? 1, sched.familyWorshipTime || '19:30')}
          ${memDays !== null && memDays >= 0 ? specialRow('#/settings', 'wine', 'tile-peach', 'Memorial', memDays, sched.memorialDate) : ''}
          ${coDays !== null && coDays >= 0 ? specialRow('#/settings', 'users', 'tile-sky', 'Circuit Overseer visit', coDays, sched.coVisitDate) : ''}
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
      </div>

      <aside class="home-side">
        <div class="quote-panel yeartext-panel">
          <span class="qp-label">${Icon('sparkles')} Year text${yt.year ? ' · ' + esc(yt.year) : ''}</span>
          <p class="qp-text">“${esc(yt.text)}”</p>
          <a class="qp-link" href="#/bible/${encodeURIComponent(yt.scripture)}">${esc(yt.scripture)} ${Icon('chevron-right')}</a>
        </div>

        <div class="sec-label">Reminders <a class="sec-more" href="#/reminders">All ${Icon('chevron-right')}</a></div>
        ${rem.length === 0 ? `<p class="muted small">Nothing due today. <a class="txt-link" href="#/reminders/new">Set a reminder</a> for meeting preparation, a return visit, or your reading.</p>` : `
          <div class="rows">
            ${rem.map((r) => `
              <div class="link-row rem-home-row">
                <button class="rem-check" data-rem-done="${r.id}" aria-label="Mark as done" title="Mark as done">${Icon('square')}</button>
                <span class="lr-main" data-rem-go="${r.id}" role="button" tabindex="0">
                  <span class="lr-title">${esc(r.title)}</span>
                  <span class="lr-sub">${Icon('clock')} ${esc(Reminders.fmtWhen(r.when))}${r.repeat && r.repeat !== 'none' ? ' · ' + Icon('repeat') : ''}</span>
                </span>
                <span class="lr-chev">${Icon('chevron-right')}</span>
              </div>`).join('')}
          </div>`}

        <div class="sec-label">Spiritual habits <a class="sec-more" href="#/habits">All ${Icon('chevron-right')}</a></div>
        ${habits.length === 0 ? '<p class="muted small">Build daily routines that strengthen your friendship with Jehovah — <a class="txt-link" href="#/habits">add your first habit</a>.</p>' : `
          <div class="rows">
            ${habits.map((x) => {
              const n = (x.checks || {})[today] || 0;
              const t = x.target || 1;
              const done = n >= t;
              return `<div class="link-row habit-line">
                <span class="habit-main">
                  <span class="lr-title">${esc(x.name)}</span>
                  <span class="lr-sub">${n}/${t} today · <span class="streak">${Icon('flame')} ${Store.habitStreak(x)}-day streak</span></span>
                </span>
                <button type="button" class="habit-check${done ? ' on' : ''}" data-habit-plus="${x.id}" title="${done ? 'Done for today' : 'Mark complete'}" aria-label="${done ? esc(x.name) + ' is complete for today' : 'Mark ' + esc(x.name) + ' complete for today'}">${Icon(done ? 'check' : 'plus')}</button>
              </div>`;
            }).join('')}
          </div>`}

        <div class="sec-label">Coming up <a class="sec-more" href="#/events">All ${Icon('chevron-right')}</a></div>
        ${events.length === 0 && people.length === 0 ? `<p class="muted small">Add an assembly or convention in <a class="txt-link" href="#/events">Events</a>, and keep track of interested ones in <a class="txt-link" href="#/ministry/people">Ministry</a>.</p>` : `
          <div class="rows">
            ${events.map((e) => {
              const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
              const when = days <= 0 ? 'Now' : days === 1 ? 'Tomorrow' : 'in ' + days + ' days';
              return `<a class="link-row" href="#/events/${e.id}">
                <span class="tile tile-mint">${Icon('calendar')}</span>
                <span class="lr-main"><span class="lr-title">${esc(e.title)}</span><span class="lr-sub">${esc(fmtDay(e.date))} · ${when}${e.location ? ' · ' + esc(e.location) : ''}</span></span>
                <span class="lr-chev">${Icon('chevron-right')}</span>
              </a>`;
            }).join('')}
            ${people.map((p) => `
              <a class="link-row" href="#/ministry/person/${p.id}">
                <span class="tile ${p.type === 'study' ? 'tile-mint' : 'tile-lav'}">${Icon(p.type === 'study' ? 'book-open' : 'user')}</span>
                <span class="lr-main"><span class="lr-title">${esc(p.name)}</span><span class="lr-sub">${p.type === 'study' ? 'Bible study' : 'Return visit'}${p.nextVisit ? ' · Next visit ' + esc(fmtDay(p.nextVisit)) : p.nextQuestion ? ' · ' + esc(p.nextQuestion) : ''}</span></span>
                <span class="lr-chev">${Icon('chevron-right')}</span>
              </a>`).join('')}
          </div>`}

        ${fav ? `
          <a class="blessing-card" href="#/journal/${fav.id}">
            <span class="blessing-img"><img src="assets/img/quick-rays.jpg" alt=""><span class="blessing-eyebrow">A blessing to remember</span></span>
            <span class="blessing-body">
              <span class="blessing-text">“${esc(fav.text.length > 220 ? fav.text.slice(0, 220) + '…' : fav.text)}”</span>
              <span class="blessing-meta">${esc(fav.category || 'Blessing')}${fav.title ? ' · ' + esc(fav.title) : ''}${fav.scripture ? ' · ' + esc(fav.scripture) : ''}</span>
            </span>
          </a>` : ''}
      </aside>
    </div>

    <div class="metric-line">
      <a href="#/habits"><b>${habitsDone}/${habits.length}</b>habits today</a>
      <a href="#/ministry/overview"><b>${minSum.hours}h ${minSum.remMinutes ? minSum.remMinutes + 'm' : ''}</b>ministry this month${goal ? ' of ' + goal + ' h' : ''}</a>
      <a href="#/journal"><b>${db.journal.length}</b>blessings</a>
      <a href="#/notebook/index"><b>${Store.scriptureIndex().length}</b>scriptures indexed</a>
      <a href="#/reminders"><b>${openReminders}</b>reminders open</a>
      <a href="#/insights">See insights ${Icon('chevron-right')}</a>
    </div>`;

  /* the carousel dots follow the slide that is in view */
  const track = view.querySelector('#hero-track');
  const dots = Array.from(view.querySelectorAll('[data-hero-dot]'));
  const setDot = (i) => dots.forEach((d, k) => {
    d.classList.toggle('on', k === i);
    d.setAttribute('aria-current', k === i ? 'true' : 'false');
  });
  if (track && dots.length) {
    track.addEventListener('scroll', () => {
      const w = track.clientWidth || 1;
      setDot(Math.max(0, Math.min(dots.length - 1, Math.round(track.scrollLeft / w))));
    }, { passive: true });
    dots.forEach((d, i) => d.addEventListener('click', () => {
      const left = i * track.clientWidth;
      if (track.scrollTo) track.scrollTo({ left, behavior: 'smooth' });
      else track.scrollLeft = left;
      setDot(i);
    }));
  }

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
    const x = Store.one('habits', b.dataset.habitPlus);
    if (!x) return;
    if (((x.checks || {})[today] || 0) >= (x.target || 1)) { toast('Already complete for today'); return; }
    Store.checkHabit(x.id, today, 1);
    Views.home(view);
    toast('Habit marked complete');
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
        <div class="list-item has-action" data-ico="heart" data-tile="pink">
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
    <a class="back-link" href="#/journal">${Icon('arrow-left')} Blessings</a>
    <div class="page-header">
      <div>
        <h1 class="page-title">${entry ? 'Edit Blessing Reflection' : 'Record a Blessing'}</h1>
        <p class="page-sub">${entry ? 'Update what you wrote — everything stays private on this device.' : 'A quiet place to remember Jehovah’s goodness and answered prayers.'}</p>
      </div>
    </div>
    <div class="card form-card">
      <div class="row space-between">
        <span class="small muted">${entry ? 'Recorded ' + fmtDate(entry.createdAt) : 'Nothing leaves this device.'}</span>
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
