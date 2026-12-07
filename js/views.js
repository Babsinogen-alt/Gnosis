/* Gnosis — views: Home, Journal, Habits */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (ts) => new Date(ts).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const fmtDay = (ts) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const JCAT = ['Gratitude', 'Prayer', 'Encouragement', 'Scripture', 'Ministry', 'Family', 'Personal', 'Other'];

const Views = {};

/* ================= HOME ================= */
Views.home = function (view) {
  const db = Store.get();
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const name = db.meta.userName ? ', ' + esc(db.meta.userName) : '';
  const today = Store.todayKey();
  const habits = Store.list('habits');
  const habitsDone = habits.filter((x) => (x.checks || {})[today] >= (x.target || 1)).length;
  const events = Store.list('events').filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const fav = Store.list('journal').find((j) => j.favorite && j.text) || Store.list('journal')[0];
  const recent = db.activity.slice(0, 6);
  const totalItems =
    db.journal.length +
    db.habits.length +
    db.notes.length +
    db.events.length +
    db.songs.length +
    db.talks.length +
    db.bible.studies.length;

  const showOnboarding = !db.meta.onboarded && totalItems === 0;

  view.innerHTML = `
    <section class="hero-banner">
      <div class="hero-eyebrow">🔒 100% On-Device · Offline PWA</div>
      <h1 class="page-title">${greet}${name}</h1>
      <p class="page-sub" style="margin-bottom:0">${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} — Your personal sanctuary for Bible study, reflections, habits, and talk preparation.</p>
    </section>

    ${showOnboarding ? `
      <section class="welcome-callout">
        <div style="flex:1;min-width:240px">
          <h3>👋 Testing Gnosis for the first time?</h3>
          <p>Load a realistic sample workspace (journal reflections, habits with streaks, Bible study notes, convention checklist &amp; talk outline) to explore every feature right away — or start fresh.</p>
        </div>
        <div class="row">
          <button class="btn" id="seed-demo-btn">✨ Load sample workspace</button>
          <button class="btn secondary" id="dismiss-onboard-btn">Start empty</button>
        </div>
      </section>
    ` : ''}

    <div class="stats-strip">
      <a class="stat-card" href="#/habits">
        <div class="stat-val">${habitsDone}/${habits.length}</div>
        <div class="stat-lbl">Habits completed today</div>
      </a>
      <a class="stat-card" href="#/bible">
        <div class="stat-val">${db.bible.studies.length}</div>
        <div class="stat-lbl">Scripture study notes</div>
      </a>
      <a class="stat-card" href="#/journal">
        <div class="stat-val">${db.journal.length}</div>
        <div class="stat-lbl">Journal reflections</div>
      </a>
      <a class="stat-card" href="#/notes">
        <div class="stat-val">${db.notes.length}</div>
        <div class="stat-lbl">Library notes</div>
      </a>
      <a class="stat-card" href="#/talks">
        <div class="stat-val">${db.talks.length}</div>
        <div class="stat-lbl">Talk assignments</div>
      </a>
    </div>

    <div class="grid grid-quick">
      <a class="quick-tile" href="#/journal/new">
        <div class="quick-tile-ico">✎</div>
        <div><strong class="li-title">New journal entry</strong><div class="li-meta">Blessings, prayer &amp; gratitude</div></div>
      </a>
      <a class="quick-tile" href="#/bible">
        <div class="quick-tile-ico">📜</div>
        <div><strong class="li-title">Bible study</strong><div class="li-meta">JW.org WOL, highlights &amp; memory</div></div>
      </a>
      <a class="quick-tile" href="#/notes/new">
        <div class="quick-tile-ico">📖</div>
        <div><strong class="li-title">New study note</strong><div class="li-meta">Notebooks, tags &amp; autosave</div></div>
      </a>
      <a class="quick-tile" href="#/talks/new">
        <div class="quick-tile-ico">🎤</div>
        <div><strong class="li-title">Prepare a talk</strong><div class="li-meta">Outline, illustrations &amp; timer</div></div>
      </a>
      <a class="quick-tile" href="#/events">
        <div class="quick-tile-ico">📅</div>
        <div><strong class="li-title">Events &amp; sync</strong><div class="li-meta">Conventions &amp; checklists</div></div>
      </a>
      <a class="quick-tile" href="#/songs/new">
        <div class="quick-tile-ico">🎵</div>
        <div><strong class="li-title">Song lab</strong><div class="li-meta">Lyrics, links &amp; offline audio</div></div>
      </a>
    </div>

    <div class="grid grid-2 mt-lg">
      <section class="card">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">🌱 Today's habits</h3>
          <a class="small" href="#/habits">Manage →</a>
        </div>
        ${habits.length === 0 ? '<p class="muted small">No habits yet — <a href="#/habits">create your first daily routine</a>.</p>' : habits.map((x) => {
          const n = (x.checks || {})[today] || 0;
          const t = x.target || 1;
          return `<div class="habit-row">
            <div style="flex:1;min-width:0">
              <strong>${esc(x.name)}</strong> <span class="badge">${esc(x.frequency)}</span>
              <div class="small muted">${n}/${t} today · <span class="streak">🔥 ${Store.habitStreak(x)}d streak</span></div>
            </div>
            <button class="icon-btn-card" data-habit-minus="${x.id}" title="Decrease">−</button>
            <strong style="min-width:22px;text-align:center">${n}</strong>
            <button class="icon-btn-card" data-habit-plus="${x.id}" title="Mark done">+</button>
          </div>`;
        }).join('')}
      </section>

      <section class="card">
        <div class="row space-between" style="margin-bottom:8px">
          <h3 style="margin:0">📅 Upcoming events</h3>
          <a class="small" href="#/events">All events →</a>
        </div>
        ${events.length === 0 ? '<p class="muted small">No upcoming events — <a href="#/events/new">add an assembly, convention, or meeting</a>.</p>' : events.map((e) => {
          const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
          return `<a class="list-item" style="display:block;margin-bottom:8px" href="#/events/${e.id}">
            <div class="row space-between">
              <span class="li-title">${esc(e.title)}</span>
              <span class="badge ${days <= 7 ? 'amber' : 'green'} countdown">${days <= 0 ? 'Today!' : days === 1 ? 'Tomorrow' : 'in ' + days + 'd'}</span>
            </div>
            <div class="li-meta">${esc(e.date)}${e.location ? ' · 📍 ' + esc(e.location) : ''}</div>
          </a>`;
        }).join('')}
      </section>

      ${fav ? `
        <section class="card">
          <div class="row space-between" style="margin-bottom:8px">
            <h3 style="margin:0">${fav.favorite ? '💛 Saved blessing' : '✎ Latest reflection'}</h3>
            <a class="small" href="#/journal/${fav.id}">Open →</a>
          </div>
          <p class="scripture-quote" style="font-size:15px">“${esc(fav.text.length > 220 ? fav.text.slice(0, 220) + '…' : fav.text)}”</p>
          <div class="small muted">${esc(fav.title || 'Journal entry')} · ${fmtDay(fav.createdAt)}</div>
        </section>` : ''}

      <section class="card">
        <h3>🕘 Recent activity</h3>
        ${recent.length === 0 ? '<p class="muted small">Your recent study notes, entries, and habit check-ins will appear here.</p>' : `<div class="list">${recent.map((a) => `<div class="small" style="padding:3px 0;border-bottom:1px dashed var(--line)"><span class="muted">${new Date(a.ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span> — ${esc(a.label)}</div>`).join('')}</div>`}
      </section>
    </div>`;

  const seedBtn = view.querySelector('#seed-demo-btn');
  if (seedBtn) {
    seedBtn.addEventListener('click', () => {
      Store.seedDemo();
      toast('Sample workspace loaded ✨');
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
    toast('Habit checked ✓');
  }));
  view.querySelectorAll('[data-habit-minus]').forEach((b) => b.addEventListener('click', () => {
    Store.checkHabit(b.dataset.habitMinus, today, -1);
    Views.home(view);
  }));
};

/* ================= JOURNAL ================= */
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
  if (q) items = items.filter((j) => (j.title + ' ' + j.text + ' ' + j.category).toLowerCase().includes(q));

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Journal</h1>
        <p class="page-sub">Count your blessings, answered prayers, and daily reflections — stored privately on this device.</p>
      </div>
      <a class="btn" href="#/journal/new">✎ New entry</a>
    </div>
    <div class="row mb">
      <input type="text" id="j-search" placeholder="Filter entries…" value="${esc(view.dataset.q || '')}" style="max-width:260px">
      <div class="chips">
        <button class="chip ${cat === '' && !favOnly ? 'active' : ''}" data-cat="">All</button>
        ${JCAT.map((c) => `<button class="chip ${cat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
        <button class="chip fav ${favOnly ? 'active' : ''}" data-fav="1">★ Favourites</button>
      </div>
    </div>
    <div class="list">
      ${items.length === 0 ? `<div class="empty card"><div class="big">${favOnly ? '★' : '🌿'}</div><p>${favOnly ? 'No favourite entries yet — star any reflection to keep it handy.' : 'Your journal is ready for its first entry.'}</p>${favOnly ? '' : '<a class="btn" href="#/journal/new">Write your first entry</a>'}</div>` : ''}
      ${items.map((j) => `
        <div class="list-item" data-open="${j.id}">
          <div class="row space-between">
            <span class="li-title">${esc(j.title || 'Untitled reflection')}</span>
            <button class="star ${j.favorite ? 'on' : ''}" data-star="${j.id}" title="Favourite">★</button>
          </div>
          <div class="li-meta"><span class="badge soft-amber">${esc(j.category || 'Other')}</span> · ${fmtDate(j.createdAt)}</div>
          <div class="small muted" style="margin-top:6px">${esc((j.text || '').slice(0, 160))}${(j.text || '').length > 160 ? '…' : ''}</div>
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
  const j = entry || { title: '', text: '', category: 'Gratitude', favorite: false };
  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${entry ? 'Edit reflection' : 'New journal entry'}</h1>
        <button class="star ${j.favorite ? 'on' : ''}" id="j-fav" title="Mark as favourite">★</button>
      </div>
      <label>Title</label>
      <input type="text" id="j-title" value="${esc(j.title)}" placeholder="e.g. An answered prayer or quiet morning">
      <label>Category</label>
      <div class="chips" id="j-cats">
        ${JCAT.map((c) => `<button type="button" class="chip ${j.category === c ? 'active' : ''}" data-c="${c}">${c}</button>`).join('')}
      </div>
      <label>Reflection</label>
      <textarea id="j-text" placeholder="What happened today? What scripture or blessing stood out?">${esc(j.text)}</textarea>
      <div class="row mt">
        <button class="btn" id="j-save">💾 Save entry</button>
        <a class="btn secondary" href="#/journal">Cancel</a>
        ${entry ? '<button class="btn danger" id="j-del">Delete</button>' : ''}
      </div>
    </div>`;
  let cat = j.category;
  let fav = !!j.favorite;
  view.querySelector('#j-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); });
  view.querySelectorAll('#j-cats .chip').forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.c;
    view.querySelectorAll('#j-cats .chip').forEach((x) => x.classList.toggle('active', x === b));
  }));
  view.querySelector('#j-save').addEventListener('click', () => {
    const title = view.querySelector('#j-title').value.trim();
    const text = view.querySelector('#j-text').value.trim();
    if (!text && !title) { toast('Write a title or reflection first ✎'); return; }
    if (entry) Store.update('journal', entry.id, { title, text, category: cat, favorite: fav });
    else Store.insert('journal', { title, text, category: cat, favorite: fav, date: Store.todayKey() });
    toast('Entry saved ✓');
    location.hash = '#/journal';
  });
  const del = view.querySelector('#j-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this journal entry?')) { Store.remove('journal', entry.id); location.hash = '#/journal'; }
  });
};

/* ================= HABITS ================= */
Views.habits = function (view) {
  const today = Store.todayKey();
  const habits = Store.list('habits');
  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Spiritual &amp; Daily Habits</h1>
        <p class="page-sub">Steady daily, weekly, or monthly routines with a 14-day consistency visualiser.</p>
      </div>
    </div>
    <div class="card form-card">
      <h3 style="margin-bottom:4px">Create a habit</h3>
      <div class="row" style="align-items:flex-end; gap:10px">
        <div style="flex:1;min-width:180px"><label>Habit name</label><input type="text" id="h-name" placeholder="e.g. Daily Bible reading"></div>
        <div><label>Frequency</label><select id="h-freq" style="width:130px"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></div>
        <div><label>Target</label><input type="number" id="h-target" value="1" min="1" max="99" style="width:76px"></div>
        <button class="btn" id="h-add">+ Add habit</button>
      </div>
    </div>
    <div class="card mt">
      ${habits.length === 0 ? '<div class="empty"><div class="big">🌱</div><p>No habits tracked yet. Add your first routine above.</p></div>' : habits.map((x) => {
        const n = (x.checks || {})[today] || 0;
        const t = x.target || 1;
        const dots = Store.lastNDays(x, 14).map((d) => `<span class="dot ${d.done ? 'done' : ''}" title="${d.key}${d.done ? ' ✓' : ''}"></span>`).join('');
        return `<div class="habit-row">
          <div style="flex:1;min-width:0">
            <div class="row" style="gap:8px"><strong>${esc(x.name)}</strong> <span class="badge">${esc(x.frequency)}</span></div>
            <div class="small muted" style="margin-top:2px">${n}/${t} today · <span class="streak">🔥 ${Store.habitStreak(x)} day streak</span></div>
            <div class="dots" style="margin-top:7px" title="Last 14 days">${dots}</div>
          </div>
          <button class="icon-btn-card" data-minus="${x.id}" title="Undo one">−</button>
          <strong style="min-width:24px;text-align:center">${n}</strong>
          <button class="icon-btn-card" data-plus="${x.id}" title="Complete">+</button>
          <button class="icon-btn-card" data-del="${x.id}" title="Delete habit">🗑</button>
        </div>`;
      }).join('')}
    </div>`;

  const addHabit = () => {
    const name = view.querySelector('#h-name').value.trim();
    if (!name) { toast('Give the habit a name'); return; }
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
    if (confirm('Delete this habit and its history?')) { Store.remove('habits', b.dataset.del); Views.habits(view); }
  }));
};
