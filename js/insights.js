/* Gnosis — Insights: quiet trends computed entirely from your own offline records */
Views.insights = function (view) {
  const db = Store.get();
  const dayKeys = (n) => {
    const out = [];
    const d = new Date();
    for (let i = n - 1; i >= 0; i--) out.push(Store.dateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - i)));
    return out;
  };
  const last30 = dayKeys(30);
  const last14 = last30.slice(-14);
  const monthKeyOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

  /* blessings */
  const journal = Store.list('journal');
  const entryDay = (j) => j.date || Store.dateKey(new Date(j.createdAt || Date.now()));
  const blessings30 = journal.filter((j) => entryDay(j) >= last30[0]).length;

  /* habits */
  const habits = Store.list('habits');
  const isDone = (h, k) => ((h.checks || {})[k] || 0) >= (h.target || 1);
  const daily = habits.filter((h) => !h.frequency || h.frequency === 'daily');
  let possible = 0;
  let completed = 0;
  habits.forEach((h) => {
    if (!h.frequency || h.frequency === 'daily') {
      possible += 30;
      completed += last30.filter((k) => isDone(h, k)).length;
    } else if (h.frequency === 'weekly') {
      possible += 4;
      completed += Math.min(4, new Set(last30.filter((k) => isDone(h, k)).map((k) => Store.weekKey(new Date(k + 'T00:00:00')))).size);
    } else {
      possible += 1;
      completed += last30.some((k) => isDone(h, k)) ? 1 : 0;
    }
  });
  const consistency = possible ? Math.round((completed / possible) * 100) : 0;
  const strip = last14.map((k) => ({ k, d: daily.length ? daily.filter((h) => isDone(h, k)).length / daily.length : 0 }));

  /* ministry — last six months */
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const ym = monthKeyOf(d);
    months.push({ ym, label: d.toLocaleDateString(undefined, { month: 'short' }), hours: Store.ministryMonthSummary(ym).decimalHours });
  }
  const maxHours = Math.max(1, ...months.map((m) => m.hours));
  const thisMonth = Store.ministryMonthSummary();
  const goal = Number(db.meta.monthlyHourGoal) || 0;

  /* blessings by category */
  const catCounts = {};
  journal.forEach((j) => { const c = j.category || 'Blessing'; catCounts[c] = (catCounts[c] || 0) + 1; });
  const cats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxCat = Math.max(1, ...cats.map((c) => c[1]));

  /* Bible reading plan */
  const plan = db.bible.plan || [];
  const planDone = plan.filter((p) => p.done).length;
  const indexCount = Store.scriptureIndex().length;

  /* notebook + reminders */
  const notes = Store.list('notes');
  const secCounts = Store.sections().map((s) => ({ name: s.name, n: notes.filter((n) => (n.section || 'note') === s.id).length }));
  const maxSec = Math.max(1, ...secCounts.map((s) => s.n));
  const reminders = Store.list('reminders');
  const remOpen = reminders.filter((r) => !r.done);
  const remDone = reminders.length - remOpen.length;
  const dueToday = remOpen.filter((r) => String(r.when || '').slice(0, 10) === Store.todayKey()).length;
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Insights</h1>
        <p class="page-sub">Quiet trends from your own records. Everything here is calculated on this device.</p>
      </div>
    </div>

    <div class="insight-grid">
      <div class="kpi" data-hue="terra">
        <div class="kpi-ico">${Icon('heart')}</div>
        <div class="kpi-val">${blessings30}</div>
        <div class="kpi-lbl">Blessings · 30 days</div>
        <div class="kpi-note">${journal.length} recorded in total</div>
      </div>
      <div class="kpi" data-hue="green">
        <div class="kpi-ico">${Icon('sprout')}</div>
        <div class="kpi-val">${consistency}%</div>
        <div class="kpi-lbl">Habit consistency</div>
        <div class="kpi-note">${completed} of ${possible} check-ins</div>
      </div>
      <div class="kpi" data-hue="yellow">
        <div class="kpi-ico">${Icon('briefcase')}</div>
        <div class="kpi-val">${thisMonth.hours}h ${thisMonth.remMinutes}m</div>
        <div class="kpi-lbl">Ministry this month</div>
        <div class="kpi-note">${goal ? 'Goal ' + goal + ' h' : thisMonth.studiesCount + ' Bible ' + (thisMonth.studiesCount === 1 ? 'study' : 'studies')}</div>
      </div>
      <div class="kpi" data-hue="gold">
        <div class="kpi-ico">${Icon('book-open')}</div>
        <div class="kpi-val">${indexCount}</div>
        <div class="kpi-lbl">Scriptures indexed</div>
        <div class="kpi-note">Across notes &amp; meetings</div>
      </div>
    </div>

    <div class="grid grid-2 fixed">
      <section class="chart-card" data-hue="green">
        <h3>${Icon('briefcase')} Ministry hours</h3>
        <p class="chart-sub">Last six months${goal ? ' · monthly goal ' + goal + ' h' : ''}</p>
        <div class="bars">
          ${months.map((m) => `
            <div class="bar-col" title="${esc(m.label)}: ${m.hours} h">
              <span class="bar-val">${m.hours || ''}</span>
              <div class="bar${m.ym === thisMonth.ym ? '' : ' muted'}" style="height:${Math.max(3, Math.round((m.hours / maxHours) * 120))}px"></div>
              <span class="bar-lbl">${esc(m.label)}</span>
            </div>`).join('')}
        </div>
      </section>

      <section class="chart-card" data-hue="green">
        <h3>${Icon('sprout')} Daily habits</h3>
        <p class="chart-sub">Last 14 days — darker means more habits completed</p>
        ${daily.length ? `
          <div class="heat" style="display:grid;grid-template-columns:repeat(14,1fr);gap:4px">
            ${strip.map((s) => `<div class="heat-cell ${s.d === 0 ? '' : s.d < 0.5 ? 'l1' : s.d < 1 ? 'l2' : 'l3'}" title="${s.k}: ${Math.round(s.d * 100)}%"></div>`).join('')}
          </div>
          <div class="row space-between mt"><span class="small muted">${esc(last14[0].slice(5))}</span><span class="small muted">Today</span></div>
        ` : '<p class="muted small">Add a daily habit to see your consistency here.</p>'}
      </section>

      <section class="chart-card" data-hue="terra">
        <h3>${Icon('heart')} Blessings by category</h3>
        <p class="chart-sub">What you have been recording most</p>
        ${cats.length ? `
          <div class="hbar-list">
            ${cats.map(([name, n]) => `
              <div class="hbar">
                <span class="hbar-name">${esc(name)}</span>
                <div class="hbar-track"><div class="hbar-fill" style="width:${Math.round((n / maxCat) * 100)}%"></div></div>
                <span class="hbar-val">${n}</span>
              </div>`).join('')}
          </div>
        ` : '<p class="muted small">Record your first blessing to see this chart.</p>'}
      </section>

      <section class="chart-card" data-hue="gold">
        <h3>${Icon('book-open')} Bible reading plan</h3>
        <p class="chart-sub">${plan.length ? planDone + ' of ' + plan.length + ' chapters completed' : 'No reading plan yet'}</p>
        ${plan.length ? `
          <div class="progress-track"><div class="progress-fill${planDone === plan.length ? ' done' : ''}" style="width:${Math.round((planDone / plan.length) * 100)}%"></div></div>
          <p class="small muted mt"><a class="txt-link" href="#/bible">Open Bible Study</a> to update your plan.</p>
        ` : '<p class="muted small"><a class="txt-link" href="#/bible">Add a reading plan</a> in Bible Study to track your progress here.</p>'}
      </section>

      <section class="chart-card span-all" data-hue="yellow">
        <h3>${Icon('notebook')} Notebook &amp; reminders</h3>
        <p class="chart-sub">Where your personal entries live</p>
        <div class="hbar-list">
          ${secCounts.map((s) => `
            <div class="hbar">
              <span class="hbar-name">${esc(s.name)}</span>
              <div class="hbar-track"><div class="hbar-fill" style="width:${Math.round((s.n / maxSec) * 100)}%"></div></div>
              <span class="hbar-val">${s.n}</span>
            </div>`).join('')}
        </div>
        <p class="small muted mt">${Icon('bell')} ${plural(remOpen.length, 'open reminder')}${dueToday ? ' · ' + dueToday + ' due today' : ''}${remDone ? ' · ' + remDone + ' completed' : ''}. <a class="txt-link" href="#/notebook">Open Notebook</a> · <a class="txt-link" href="#/reminders">Open Reminders</a></p>
      </section>
    </div>`;
};
