/* Gnosis — Weekly review: a calm look back over the week, with three honest questions. */
Views.review = function (view) {
  const wk = Store.weekKey();
  const mon = new Date(wk + 'T00:00:00');
  const days = [];
  for (let i = 0; i < 7; i++) days.push(Store.dateKey(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i)));
  const inWeek = (key) => days.indexOf(key) >= 0;
  const dayOf = (ts) => Store.dateKey(new Date(ts || 0));

  const mins = Store.list('ministry.logs').filter((l) => inWeek(l.date)).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
  const habits = Store.list('habits');
  let possible = 0;
  let done = 0;
  habits.forEach((h) => {
    const checks = h.checks || {};
    if (!h.frequency || h.frequency === 'daily') {
      possible += 7;
      done += days.filter((k) => (checks[k] || 0) > 0).length;
    } else if (h.frequency === 'weekly') {
      possible += 1;
      if (days.some((k) => (checks[k] || 0) > 0)) done += 1;
    }
  });
  const blessings = Store.list('journal').filter((j) => inWeek(j.date || dayOf(j.createdAt))).length;
  const entries = Store.list('notes').filter((n) => inWeek(dayOf(n.createdAt))).length;
  const remindersDone = Store.list('reminders').filter((r) => r.done && inWeek(dayOf(r.doneAt))).length;

  const existing = Store.list('reviews').find((r) => r.weekStart === wk) || null;
  const past = Store.list('reviews').filter((r) => r.weekStart !== wk).sort((a, b) => b.weekStart.localeCompare(a.weekStart));
  let current = existing;

  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Weekly review</h1>
        <p class="page-sub">A few quiet minutes to look back on the week of ${esc(Store.weekLabel(wk))}. Nothing here is scored — it is a record of Jehovah’s goodness and what you are learning.</p>
      </div>
      <a class="btn secondary" href="#/insights">${Icon('chart')} Insights</a>
    </div>

    <div class="insight-grid">
      <div class="kpi" data-hue="yellow">
        <div class="kpi-ico">${Icon('briefcase')}</div>
        <div class="kpi-val">${hrs}h ${rem}m</div>
        <div class="kpi-lbl">Ministry</div>
        <div class="kpi-note">Logged this week</div>
      </div>
      <div class="kpi" data-hue="green">
        <div class="kpi-ico">${Icon('sprout')}</div>
        <div class="kpi-val">${possible ? Math.round((done / possible) * 100) + '%' : '—'}</div>
        <div class="kpi-lbl">Habits</div>
        <div class="kpi-note">${possible ? done + ' of ' + possible + ' check-ins' : 'No habits yet'}</div>
      </div>
      <div class="kpi" data-hue="terra">
        <div class="kpi-ico">${Icon('heart')}</div>
        <div class="kpi-val">${blessings}</div>
        <div class="kpi-lbl">Blessings</div>
        <div class="kpi-note">Recorded this week</div>
      </div>
      <div class="kpi" data-hue="gold">
        <div class="kpi-ico">${Icon('notebook')}</div>
        <div class="kpi-val">${entries}</div>
        <div class="kpi-lbl">Notebook entries</div>
        <div class="kpi-note">${remindersDone} reminder${remindersDone === 1 ? '' : 's'} completed</div>
      </div>
    </div>

    <div class="card form-card">
      <h3>${Icon('clipboard')} Three questions</h3>
      <label>1. How did Jehovah bless you this week?</label>
      <textarea id="rv-wins" placeholder="Answered prayers, encouragement, His hand in the ministry or at home…">${esc(existing ? existing.wins : '')}</textarea>
      <label>2. What did you learn or discover?</label>
      <textarea id="rv-lessons" placeholder="A scripture, a point from a meeting, something you read…">${esc(existing ? existing.lessons : '')}</textarea>
      <label>3. What will you focus on next week?</label>
      <textarea id="rv-next" placeholder="One or two things — a visit, a study project, a habit…">${esc(existing ? existing.next : '')}</textarea>
      <div class="row mt">
        <button class="btn" id="rv-save">${Icon('save')} ${existing ? 'Update review' : 'Save review'}</button>
        <span class="small muted" id="rv-status">${existing ? 'Saved for this week.' : 'Autosaves locally as you type.'}</span>
      </div>
    </div>

    <div class="card mt">
      <h3>${Icon('history')} Earlier reviews</h3>
      ${past.length ? past.map((r) => `
        <details class="review-item">
          <summary>Week of ${esc(Store.weekLabel(r.weekStart))}</summary>
          <div class="review-body">
            <div><span class="nb-extra-label">Blessings</span><p>${esc(r.wins || '—')}</p></div>
            <div><span class="nb-extra-label">Learned</span><p>${esc(r.lessons || '—')}</p></div>
            <div><span class="nb-extra-label">Next week</span><p>${esc(r.next || '—')}</p></div>
            <button class="btn danger small" data-rv-del="${r.id}">Delete</button>
          </div>
        </details>`).join('') : '<p class="small muted">Your saved reviews will collect here, week by week.</p>'}
    </div>`;

  const stamp = () => { const st = view.querySelector('#rv-status'); if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  const save = () => {
    const data = {
      wins: view.querySelector('#rv-wins').value,
      lessons: view.querySelector('#rv-lessons').value,
      next: view.querySelector('#rv-next').value
    };
    if (!data.wins.trim() && !data.lessons.trim() && !data.next.trim()) return;
    if (current) Store.update('reviews', current.id, data);
    else current = Store.insert('reviews', Object.assign({ weekStart: wk }, data));
  };
  /* autosave on every keystroke, with a debounced status line (listeners die with the card) */
  const formCard = view.querySelector('.form-card');
  let timer;
  formCard.addEventListener('input', () => {
    save();
    clearTimeout(timer);
    timer = setTimeout(() => { if (view.querySelector('#rv-wins')) stamp(); }, 400);
  });

  view.querySelector('#rv-save').addEventListener('click', () => {
    const before = !!current;
    save();
    if (!current) { toast('Write at least one answer first'); return; }
    toast(before ? 'Review updated' : 'Review saved');
    Views.review(view);
  });
  view.querySelectorAll('[data-rv-del]').forEach((b) => b.addEventListener('click', () => {
    if (UI.deleteWithUndo('reviews', b.dataset.rvDel, 'Review')) Views.review(view);
  }));
};
