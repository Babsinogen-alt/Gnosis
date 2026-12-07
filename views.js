/* My Joy Lab — views: Home, Journal, Habits */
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
  const events = Store.list('events').filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const fav = Store.list('journal').find((j) => j.favorite && j.text);
  const recent = db.activity.slice(0, 6);

  view.innerHTML = `
    <h1 class="page-title">${greet}${name} ☀</h1>
    <p class="page-sub">${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · everything here lives only on this device</p>

    <div class="grid grid-3">
      <a class="card list-item" href="#/journal/new"><span class="li-title">✎ New journal entry</span><div class="li-meta">A blessing, gratitude or reflection</div></a>
      <a class="card list-item" href="#/habits"><span class="li-title">🌱 Check today's habits</span><div class="li-meta">${habits.filter((x) => (x.checks || {})[today] > 0).length} of ${habits.length} done today</div></a>
      <a class="card list-item" href="#/notes/new"><span class="li-title">📖 New note</span><div class="li-meta">Study notes & ideas</div></a>
      <a class="card list-item" href="#/events/new"><span class="li-title">📅 New event</span><div class="li-meta">Conventions, assemblies, meetings</div></a>
      <a class="card list-item" href="#/bible"><span class="li-title">📜 Bible study</span><div class="li-meta">JW.org Study Bible, notes & memory</div></a>
      <a class="card list-item" href="#/songs/new"><span class="li-title">🎵 Song idea</span><div class="li-meta">Ideas, lyrics, playlists, audio</div></a>
      <a class="card list-item" href="#/talks/new"><span class="li-title">🎤 Talk prep</span><div class="li-meta">Outline, illustrations & timer</div></a>
    </div>

    <div class="grid grid-2 mt-lg">
      <section class="card">
        <h3>🌱 Today's habits</h3>
        ${habits.length === 0 ? '<p class="muted small">No habits yet — <a href="#/habits">create your first one</a>.</p>' : habits.map((x) => {
          const n = (x.checks || {})[today] || 0;
          const t = x.target || 1;
          return `<div class="habit-row">
            <div style="flex:1"><strong>${esc(x.name)}</strong> <span class="badge">${esc(x.frequency)}</span>
              <div class="small muted">${n}/${t} today · <span class="streak">🔥 ${Store.habitStreak(x)} day streak</span></div></div>
            <button class="icon-btn-card" data-habit-minus="${x.id}" title="One less">−</button>
            <strong style="min-width:22px;text-align:center">${n}</strong>
            <button class="icon-btn-card" data-habit-plus="${x.id}" title="Done">+</button>
          </div>`;
        }).join('')}
      </section>

      <section class="card">
        <h3>📅 Coming up</h3>
        ${events.length === 0 ? '<p class="muted small">No upcoming events — <a href="#/events/new">add one</a>.</p>' : events.map((e) => {
          const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
          return `<a class="list-item" style="display:block;margin-bottom:8px" href="#/events/${e.id}">
            <span class="li-title">${esc(e.title)}</span>
            <div class="li-meta countdown">${days <= 0 ? 'Today!' : days === 1 ? 'Tomorrow' : 'in ' + days + ' days'} · ${esc(e.date)}${e.location ? ' · ' + esc(e.location) : ''}</div></a>`;
        }).join('')}
      </section>

      ${fav ? `<section class="card"><h3>💛 A saved blessing</h3><p>“${esc(fav.text.length > 220 ? fav.text.slice(0, 220) + '…' : fav.text)}”</p><div class="small muted">${esc(fav.title || '')} · ${fmtDay(fav.createdAt)}</div></section>` : ''}

      <section class="card">
        <h3>🕘 Recent activity</h3>
        ${recent.length === 0 ? '<p class="muted small">Nothing yet — start creating.</p>' : `<div class="list">${recent.map((a) => `<div class="small"><span class="muted">${new Date(a.ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span> — ${esc(a.label)}</div>`).join('')}</div>`}
      </section>
    </div>`;

  view.querySelectorAll('[data-habit-plus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.habitPlus, today, 1); Views.home(view); toast('Habit done ✓'); }));
  view.querySelectorAll('[data-habit-minus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.habitMinus, today, -1); Views.home(view); }));
};

/* ================= JOURNAL ================= */
Views.journal = function (view, params) {
  const id = params[0];
  if (id === 'new' || (id && Store.one('journal', id))) return Views.journalEditor(view, id === 'new' ? null : Store.one('journal', id));
  const db = Store.get();
  const q = (view.dataset.q || '').toLowerCase();
  const cat = view.dataset.cat || '';
  let items = Store.list('journal');
  if (cat) items = items.filter((j) => j.category === cat);
  if (q) items = items.filter((j) => (j.title + ' ' + j.text + ' ' + j.category).toLowerCase().includes(q));

  view.innerHTML = `
    <div class="row space-between">
      <div><h1 class="page-title">Journal</h1><p class="page-sub">Blessings, gratitude and reflections — private to this device.</p></div>
      <a class="btn" href="#/journal/new">✎ New entry</a>
    </div>
    <div class="row mb">
      <input type="text" id="j-search" placeholder="Filter entries…" value="${esc(view.dataset.q || '')}" style="max-width:260px">
      <div class="chips">
        <button class="chip ${cat === '' ? 'active' : ''}" data-cat="">All</button>
        ${JCAT.map((c) => `<button class="chip ${cat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
        <button class="chip fav ${view.dataset.fav === '1' ? 'active' : ''}" data-fav="1">★ Favourites</button>
      </div>
    </div>
    <div class="list">
      ${items.length === 0 ? '<div class="empty"><div class="big">🌿</div><p>Your journal awaits its first entry.</p><a class="btn" href="#/journal/new">Write one now</a></div>' : ''}
      ${items.map((j) => `
        <div class="list-item" data-open="${j.id}">
          <div class="row space-between">
            <span class="li-title">${esc(j.title || 'Untitled entry')}</span>
            <button class="star ${j.favorite ? 'on' : ''}" data-star="${j.id}" title="Favourite">★</button>
          </div>
          <div class="li-meta"><span class="badge">${esc(j.category || 'Other')}</span> · ${fmtDate(j.createdAt)}</div>
          <div class="small muted" style="margin-top:6px">${esc((j.text || '').slice(0, 140))}${(j.text || '').length > 140 ? '…' : ''}</div>
        </div>`).join('')}
    </div>`;

  view.querySelector('#j-search').addEventListener('input', (e) => { view.dataset.q = e.target.value; Views.journal(view, []); });
  view.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { view.dataset.cat = b.dataset.cat; Views.journal(view, []); }));
  view.querySelector('[data-fav]').addEventListener('click', () => { view.dataset.fav = view.dataset.fav === '1' ? '' : '1'; if (view.dataset.fav === '1') { view.dataset.cat = ''; } Views.journal(view, []); });
  if (view.dataset.fav === '1') { /* re-filter favourites */ }
  view.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const j = Store.one('journal', b.dataset.star); Store.update('journal', j.id, { favorite: !j.favorite }); Views.journal(view, []); }));
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/journal/' + el.dataset.open; }));
  if (view.dataset.fav === '1') {
    const favOnly = Store.list('journal').filter((j) => j.favorite);
    const listEl = view.querySelector('.list');
    listEl.innerHTML = favOnly.length === 0 ? '<div class="empty"><div class="big">★</div><p>No favourites yet.</p></div>' : favOnly.map((j) => `
      <div class="list-item" data-open="${j.id}">
        <div class="row space-between"><span class="li-title">${esc(j.title || 'Untitled entry')}</span>
        <button class="star on" data-star="${j.id}">★</button></div>
        <div class="li-meta"><span class="badge">${esc(j.category || 'Other')}</span> · ${fmtDate(j.createdAt)}</div>
        <div class="small muted" style="margin-top:6px">${esc((j.text || '').slice(0, 140))}</div>
      </div>`).join('');
    view.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const j = Store.one('journal', b.dataset.star); Store.update('journal', j.id, { favorite: !j.favorite }); Views.journal(view, []); }));
    view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/journal/' + el.dataset.open; }));
  }
};

Views.journalEditor = function (view, entry) {
  const j = entry || { title: '', text: '', category: 'Gratitude', favorite: false };
  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${entry ? 'Edit entry' : 'New entry'}</h1>
        <button class="star ${j.favorite ? 'on' : ''}" id="j-fav" title="Favourite">★</button>
      </div>
      <label>Title</label>
      <input type="text" id="j-title" value="${esc(j.title)}" placeholder="e.g. An answered prayer">
      <label>Category</label>
      <div class="chips" id="j-cats">
        ${JCAT.map((c) => `<button type="button" class="chip ${j.category === c ? 'active' : ''}" data-c="${c}">${c}</button>`).join('')}
      </div>
      <label>Entry</label>
      <textarea id="j-text" placeholder="What happened? What are you grateful for?">${esc(j.text)}</textarea>
      <div class="row mt">
        <button class="btn" id="j-save">💾 Save</button>
        <a class="btn secondary" href="#/journal">Cancel</a>
        ${entry ? '<button class="btn danger" id="j-del">Delete</button>' : ''}
      </div>
    </div>`;
  let cat = j.category, fav = !!j.favorite;
  view.querySelector('#j-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); });
  view.querySelectorAll('#j-cats .chip').forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.c;
    view.querySelectorAll('#j-cats .chip').forEach((x) => x.classList.toggle('active', x === b));
  }));
  view.querySelector('#j-save').addEventListener('click', () => {
    const title = view.querySelector('#j-title').value.trim();
    const text = view.querySelector('#j-text').value.trim();
    if (!text && !title) { toast('Write something first ✎'); return; }
    if (entry) { Store.update('journal', entry.id, { title, text, category: cat, favorite: fav }); toast('Saved ✓'); }
    else { Store.insert('journal', { title, text, category: cat, favorite: fav, date: Store.todayKey() }); toast('Saved ✓'); }
    location.hash = '#/journal';
  });
  const del = view.querySelector('#j-del');
  if (del) del.addEventListener('click', () => { if (confirm('Delete this entry?')) { Store.remove('journal', entry.id); location.hash = '#/journal'; } });
};

/* ================= HABITS ================= */
Views.habits = function (view) {
  const today = Store.todayKey();
  const habits = Store.list('habits');
  view.innerHTML = `
    <h1 class="page-title">Habits</h1>
    <p class="page-sub">Small routines, tracked daily, weekly or monthly. Streaks keep you going.</p>
    <div class="card form-card">
      <div class="row" style="align-items:flex-end; gap:10px">
        <div style="flex:1"><label>Name</label><input type="text" id="h-name" placeholder="e.g. Daily reading"></div>
        <div><label>Frequency</label><select id="h-freq" style="width:130px"><option>daily</option><option>weekly</option><option>monthly</option></select></div>
        <div><label>Target</label><input type="number" id="h-target" value="1" min="1" max="99" style="width:70px"></div>
        <button class="btn" id="h-add">+ Add</button>
      </div>
    </div>
    <div class="card mt">
      ${habits.length === 0 ? '<div class="empty"><div class="big">🌱</div><p>No habits yet. Add your first routine above.</p></div>' : habits.map((x) => {
        const n = (x.checks || {})[today] || 0; const t = x.target || 1;
        const dots = Store.lastNDays(x, 14).map((d) => `<span class="dot ${d.done ? 'done' : ''}" title="${d.key}"></span>`).join('');
        return `<div class="habit-row">
          <div style="flex:1;min-width:0">
            <strong>${esc(x.name)}</strong> <span class="badge">${esc(x.frequency)}</span>
            <div class="small muted">${n}/${t} today · <span class="streak">🔥 ${Store.habitStreak(x)}</span></div>
            <div class="dots" style="margin-top:6px">${dots}</div>
          </div>
          <button class="icon-btn-card" data-minus="${x.id}">−</button>
          <strong style="min-width:22px;text-align:center">${n}</strong>
          <button class="icon-btn-card" data-plus="${x.id}">+</button>
          <button class="icon-btn-card" data-del="${x.id}" title="Delete habit">🗑</button>
        </div>`;
      }).join('')}
    </div>`;
  view.querySelector('#h-add').addEventListener('click', () => {
    const name = view.querySelector('#h-name').value.trim();
    if (!name) { toast('Give the habit a name'); return; }
    Store.insert('habits', { name, frequency: view.querySelector('#h-freq').value, target: Math.max(1, parseInt(view.querySelector('#h-target').value, 10) || 1), checks: {} });
    Views.habits(view); toast('Habit added 🌱');
  });
  view.querySelectorAll('[data-plus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.plus, today, 1); Views.habits(view); }));
  view.querySelectorAll('[data-minus]').forEach((b) => b.addEventListener('click', () => { Store.checkHabit(b.dataset.minus, today, -1); Views.habits(view); }));
  view.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { if (confirm('Delete this habit and its history?')) { Store.remove('habits', b.dataset.del); Views.habits(view); } }));
};
