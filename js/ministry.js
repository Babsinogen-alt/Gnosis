/* Gnosis — Full Field Ministry & Pioneer Companion:
   1. Monthly Service Report & Pioneer Hour Goal Tracker + Live Ministry Timer
   2. Return Visits & Bible Studies organiser (Enjoy Life Forever! lesson tracking, next question, reminders)
   3. Quick Field Ministry Scripture Toolbox (instant JW Library / WOL links) */

Views.ministry = function (view, params) {
  const sub = params[0] || 'overview'; // overview | people | person | toolbox
  const personId = params[1] || null;

  if (sub === 'person') {
    const found = personId === 'new' ? null : Store.one('ministry.people', personId);
    return Views.personEditor(view, found);
  }

  const db = Store.get();
  const ym = view.dataset.ym || Store.currentMonthKey();
  const sum = Store.ministryMonthSummary(ym);
  const role = db.meta.role || 'publisher';
  const goal = Number(db.meta.monthlyHourGoal) || 0;
  const pct = goal > 0 ? Math.min(100, Math.round((sum.totalMinutes / (goal * 60)) * 100)) : 0;

  const people = Store.list('ministry.people').sort((a, b) => (a.nextVisit || '9999').localeCompare(b.nextVisit || '9999'));
  const studies = people.filter((p) => p.type === 'study');
  const rvs = people.filter((p) => p.type !== 'study');
  const logs = Store.list('ministry.logs').filter((l) => String(l.date || '').startsWith(ym)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const topics = Store.list('ministry.topics');

  const ROLE_LABELS = {
    publisher: 'Congregation Publisher',
    auxiliary: 'Auxiliary Pioneer (15 / 30 hrs)',
    regular: 'Regular Pioneer (50 hrs/mo)',
    special: 'Special Pioneer / Missionary'
  };

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Field Ministry &amp; Pioneer Companion</h1>
        <p class="page-sub">“Fully accomplish your ministry.” (2 Timothy 4:5) — Track hours, Bible studies, return visits, and quick scriptures 100% privately offline.</p>
      </div>
      <div class="row">
        <a class="btn" href="#/ministry/person/new">+ Return Visit / Study</a>
      </div>
    </div>

    <div class="tabs-bar mb">
      <a class="tab-pill ${sub === 'overview' ? 'active' : ''}" href="#/ministry/overview">${Icon('timer')} Service Log &amp; Goals</a>
      <a class="tab-pill ${sub === 'people' ? 'active' : ''}" href="#/ministry/people">${Icon('users')} Return Visits &amp; Studies (${people.length})</a>
      <a class="tab-pill ${sub === 'toolbox' ? 'active' : ''}" href="#/ministry/toolbox">${Icon('toolbox')} Ministry Scripture Toolbox</a>
    </div>

    ${sub === 'overview' ? `
      <div class="stats-strip">
        <div class="stat-card">
          <div class="stat-val">${sum.hours}h ${sum.remMinutes}m</div>
          <div class="stat-lbl">Hours (${esc(ym)})</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${studies.length}</div>
          <div class="stat-lbl">Active Bible Studies</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${rvs.length}</div>
          <div class="stat-lbl">Return Visits</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${sum.placements}</div>
          <div class="stat-lbl">Placements</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${sum.videos}</div>
          <div class="stat-lbl">Videos Shown</div>
        </div>
      </div>

      ${role !== 'publisher' && goal > 0 ? `
        <div class="card mb">
          <div class="row space-between">
            <div>
              <strong>${Icon('target')} ${esc(ROLE_LABELS[role] || 'Pioneer Goal')}</strong>
              <div class="small muted">${sum.decimalHours} of ${goal} hours logged for ${esc(ym)} (${pct}%)</div>
            </div>
            <span class="badge ${pct >= 100 ? 'green' : 'amber'}">${pct >= 100 ? 'Goal Reached! ' + Icon('sparkles') : (Math.max(0, +(goal - sum.decimalHours).toFixed(1)) + ' hrs remaining')}</span>
          </div>
          <div class="progress-track mt"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      ` : ''}

      <div class="grid grid-2">
        <div class="card">
          <h3>${Icon('plus')} Log Field Service Session</h3>
          <div class="form-row date">
            <div><label>Date</label><input type="date" id="m-date" value="${Store.todayKey()}"></div>
            <div><label>Hours</label><input type="number" id="m-hrs" value="2" min="0" max="24" placeholder="Hrs"></div>
            <div><label>Minutes</label><input type="number" id="m-mins" value="0" min="0" max="59" step="5" placeholder="Min"></div>
          </div>
          <div class="form-row">
            <div><label>Placements</label><input type="number" id="m-place" value="0" min="0"></div>
            <div><label>Videos</label><input type="number" id="m-vid" value="0" min="0"></div>
            <div><label>Return Visits</label><input type="number" id="m-rv" value="0" min="0"></div>
          </div>
          <label>Ministry Notes / Experiences</label>
          <input type="text" id="m-note" placeholder="e.g. Cart witnessing / Informal witnessing / Conducted study">
          <div class="row mt">
            <button class="btn" id="m-add">${Icon('save')} Add to Service Report</button>
            <button class="btn secondary small" id="m-share-report">${Icon('clipboard')} Copy Monthly Report Summary</button>
            <button class="btn secondary small" id="m-print-report">${Icon('printer')} Print Report</button>
          </div>

          <hr>
          <div class="row space-between">
            <div>
              <h3 style="margin:0">${Icon('timer')} Live Ministry Timer</h3>
              <div class="small muted">Start when beginning field service; adds directly to form</div>
            </div>
            <div class="timer-inline" id="m-live-disp">00:00:00</div>
          </div>
          <div class="row mt">
            <button class="btn secondary small" id="m-live-toggle">${Icon('play')} Start Session</button>
            <button class="btn secondary small" id="m-live-apply">${Icon('corner-down-right')} Apply to Hours/Mins</button>
          </div>
        </div>

        <div class="card">
          <div class="row space-between" style="margin-bottom:10px">
            <h3 style="margin:0">${Icon('calendar-days')} Sessions in ${esc(ym)}</h3>
            <input type="month" id="m-month-pick" value="${esc(ym)}" style="width:auto;padding:5px 10px">
          </div>
          <div class="list">
            ${logs.length === 0 ? '<p class="muted small">No ministry sessions recorded for this month yet.</p>' : logs.map((l) => {
              const h = Math.floor((l.minutes || 0) / 60);
              const m = (l.minutes || 0) % 60;
              return `<div class="card" style="padding:12px;background:var(--bg-soft);box-shadow:none">
                <div class="row space-between">
                  <strong>${esc(l.date)} · ${h}h ${m ? m + 'm' : ''}</strong>
                  <button class="icon-btn-card" data-log-del="${l.id}" title="Delete session">${Icon('trash')}</button>
                </div>
                <div class="small muted">
                  ${l.placements ? `${Icon('book-open')} ${l.placements} pl · ` : ''}${l.videos ? `${Icon('video')} ${l.videos} vid · ` : ''}${l.returnVisits ? `${Icon('users')} ${l.returnVisits} RV` : ''}
                </div>
                ${l.notes ? `<div class="small" style="margin-top:4px">${esc(l.notes)}</div>` : ''}
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    ` : ''}

    ${sub === 'people' ? `
      <div class="grid grid-2">
        <section class="card">
          <div class="row space-between">
            <h3>${Icon('book-open')} Bible Studies (${studies.length})</h3>
            <a class="btn small" href="#/ministry/person/new">+ Add Study</a>
          </div>
          <div class="list mt">
            ${studies.length === 0 ? '<p class="muted small">No Bible studies added yet. Praying with you as you plant and water seeds! (1 Cor. 3:6)</p>' : studies.map((p) => `
              <div class="list-item" data-open-p="${p.id}">
                <div class="row space-between">
                  <span class="li-title">${esc(p.name)}</span>
                  <span class="badge green">${esc(p.lesson || 'Bible Study')}</span>
                </div>
                <div class="li-meta">${p.publication ? esc(p.publication) + ' · ' : ''}${p.nextVisit ? 'Next: ' + esc(p.nextVisit) : ''}${p.location ? ' · ' + Icon('map-pin') + ' ' + esc(p.location) : ''}</div>
                ${p.nextQuestion ? `<div class="small muted" style="margin-top:5px"><strong>Next:</strong> ${esc(p.nextQuestion)}</div>` : ''}
              </div>`).join('')}
          </div>
        </section>

        <section class="card">
          <div class="row space-between">
            <h3>${Icon('sprout')} Return Visits (${rvs.length})</h3>
            <a class="btn secondary small" href="#/ministry/person/new">+ Add Return Visit</a>
          </div>
          <div class="list mt">
            ${rvs.length === 0 ? '<p class="muted small">Record interested ones here so you never forget a promised return visit or follow-up question.</p>' : rvs.map((p) => `
              <div class="list-item" data-open-p="${p.id}">
                <div class="row space-between">
                  <span class="li-title">${esc(p.name)}</span>
                  ${p.nextVisit ? `<span class="badge soft-amber">Next: ${esc(p.nextVisit)}</span>` : '<span class="badge">Return Visit</span>'}
                </div>
                <div class="li-meta">${p.location ? Icon('map-pin') + ' ' + esc(p.location) + ' · ' : ''}Last visit: ${esc(p.lastVisit || '—')}</div>
                ${p.nextQuestion ? `<div class="small muted" style="margin-top:5px"><strong>Question left:</strong> ${esc(p.nextQuestion)}</div>` : ''}
              </div>`).join('')}
          </div>
        </section>
      </div>
    ` : ''}

    ${sub === 'toolbox' ? `
      <div class="grid grid-2">
        ${topics.map((t) => `
          <div class="card">
            <h3>${Icon('message')} ${esc(t.topic)}</h3>
            <p class="small muted">${esc(t.note || '')}</p>
            <div class="chips mt">
              ${(t.refs || []).map((refStr) => {
                const parsed = Scripture.normRef(refStr);
                return `<span class="ref-chip-group">
                  <a class="chip small-chip" href="#/bible/${encodeURIComponent(parsed ? parsed.label : refStr)}">${Icon('book-open')} ${esc(refStr)}</a>
                  ${parsed ? `<a class="chip small-chip jwl-chip" href="${Scripture.jwFinderUrl(parsed)}" target="_blank" rel="noopener">JW Library ${Icon('external')}</a>` : ''}
                </span>`;
              }).join('')}
            </div>
          </div>`).join('')}
      </div>
      <div class="card mt form-card">
        <h3>${Icon('plus')} Add Custom Ministry Conversation Topic</h3>
        <label>Question / Topic</label><input type="text" id="mt-title" placeholder="e.g. How to Have a Happy Family Life">
        <label>Key Scriptures (semicolon separated)</label><input type="text" id="mt-refs" placeholder="e.g. Ephesians 5:33; Colossians 3:13, 14">
        <label>Approach / Illustration</label><input type="text" id="mt-note" placeholder="Brief reminder for the doorway or informal witnessing">
        <button class="btn mt" id="mt-save">+ Save to Toolbox</button>
      </div>
    ` : ''}
  `;

  if (sub === 'overview') {
    view.querySelector('#m-month-pick').addEventListener('change', (e) => {
      view.dataset.ym = e.target.value;
      Views.ministry(view, ['overview']);
    });

    view.querySelector('#m-add').addEventListener('click', () => {
      const hrs = Math.max(0, parseInt(view.querySelector('#m-hrs').value, 10) || 0);
      const mins = Math.max(0, parseInt(view.querySelector('#m-mins').value, 10) || 0);
      const total = hrs * 60 + mins;
      const placements = Math.max(0, parseInt(view.querySelector('#m-place').value, 10) || 0);
      const videos = Math.max(0, parseInt(view.querySelector('#m-vid').value, 10) || 0);
      const returnVisits = Math.max(0, parseInt(view.querySelector('#m-rv').value, 10) || 0);
      const notes = view.querySelector('#m-note').value.trim();
      if (total === 0 && placements === 0 && videos === 0 && returnVisits === 0 && !notes) {
        toast('Enter hours or ministry activity first');
        return;
      }
      Store.insert('ministry.logs', {
        date: view.querySelector('#m-date').value || Store.todayKey(),
        minutes: total,
        placements,
        videos,
        returnVisits,
        notes
      });
      toast('Ministry session logged');
      Views.ministry(view, ['overview']);
    });

    view.querySelector('#m-print-report').addEventListener('click', () => Print.ministryReport(ym));

    view.querySelector('#m-share-report').addEventListener('click', async () => {
      const s = Store.ministryMonthSummary(ym);
      const text = `Field Service Report (${ym})\n` +
        `• Participated in ministry: Yes\n` +
        `• Bible Studies: ${s.studiesCount}\n` +
        (role !== 'publisher' ? `• Hours: ${s.hours} (${s.remMinutes} min carried)\n` : `• Hours (personal log): ${s.hours}h ${s.remMinutes}m\n`) +
        `• Placements: ${s.placements} · Videos: ${s.videos} · Return Visits: ${s.returnVisits}`;
      try {
        await navigator.clipboard.writeText(text);
        toast('Monthly report copied to clipboard');
      } catch (e) {
        prompt('Copy your Field Service Summary:', text);
      }
    });

    view.querySelectorAll('[data-log-del]').forEach((b) => b.addEventListener('click', () => {
      if (confirm('Remove this ministry session?')) {
        Store.remove('ministry.logs', b.dataset.logDel);
        Views.ministry(view, ['overview']);
      }
    }));

    /* Live ministry timer — persisted so it keeps running while you browse other views or reload */
    const lt = Store.get().meta.liveTimer || { running: false, startedAt: 0, base: 0 };
    let liveSec = (Number(lt.base) || 0) + (lt.running ? Math.max(0, Math.floor((Date.now() - (Number(lt.startedAt) || Date.now())) / 1000)) : 0);
    let liveIv = null;
    const liveDisp = view.querySelector('#m-live-disp');
    const fmtHMS = (s) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
    const paintLive = () => { if (liveDisp) liveDisp.textContent = fmtHMS(liveSec); };
    const saveLive = (running) => Store.meta({ liveTimer: { running, startedAt: Date.now(), base: liveSec } });
    const liveToggle = view.querySelector('#m-live-toggle');
    paintLive();
    if (lt.running) {
      liveIv = setInterval(() => { liveSec++; paintLive(); }, 1000);
      liveToggle.innerHTML = Icon('pause') + ' Pause';
    }
    liveToggle.addEventListener('click', (e) => {
      if (liveIv) {
        clearInterval(liveIv);
        liveIv = null;
        saveLive(false);
        e.currentTarget.innerHTML = Icon('play') + ' Resume';
        return;
      }
      saveLive(true);
      liveIv = setInterval(() => { liveSec++; paintLive(); }, 1000);
      e.currentTarget.innerHTML = Icon('pause') + ' Pause';
    });
    view.querySelector('#m-live-apply').addEventListener('click', () => {
      if (liveIv) { clearInterval(liveIv); liveIv = null; }
      saveLive(false);
      const totalMins = Math.max(1, Math.round(liveSec / 60));
      view.querySelector('#m-hrs').value = Math.floor(totalMins / 60);
      view.querySelector('#m-mins').value = totalMins % 60;
      toast('Applied timer to Hours & Minutes');
    });
  }

  view.querySelectorAll('[data-open-p]').forEach((el) => el.addEventListener('click', () => {
    location.hash = '#/ministry/person/' + el.dataset.openP;
  }));

  if (sub === 'toolbox') {
    view.querySelector('#mt-save').addEventListener('click', () => {
      const topic = view.querySelector('#mt-title').value.trim();
      const refs = view.querySelector('#mt-refs').value.split(/[;,]/).map((x) => x.trim()).filter(Boolean);
      if (!topic || !refs.length) { toast('Enter a topic and at least one scripture'); return; }
      Store.insert('ministry.topics', { topic, refs, note: view.querySelector('#mt-note').value.trim() });
      toast('Saved to Teaching Toolbox');
      Views.ministry(view, ['toolbox']);
    });
  }
};

Views.personEditor = function (view, person) {
  const p = person || {
    name: '',
    type: 'rv',
    location: '',
    phone: '',
    lastVisit: Store.todayKey(),
    nextVisit: '',
    publication: 'Enjoy Life Forever! Brochure',
    lesson: '',
    nextQuestion: '',
    scriptures: '',
    notes: ''
  };

  view.innerHTML = `
    <div class="card form-card">
      <div class="row space-between">
        <h1 class="page-title" style="font-size:22px">${person ? 'Edit Interested Person / Student' : 'New Return Visit / Bible Study'}</h1>
        <a class="btn secondary small" href="#/ministry/people">${Icon('arrow-left')} Back</a>
      </div>
      <p class="small muted">Stored strictly on your own device — never uploaded anywhere.</p>

      <div class="grid grid-2" style="gap:10px">
        <div><label>Name / Initials</label><input type="text" id="mp-name" value="${esc(p.name)}" placeholder="e.g. Mr. Tunde O."></div>
        <div>
          <label>Category</label>
          <select id="mp-type">
            <option value="rv" ${p.type !== 'study' ? 'selected' : ''}>${Icon('sprout')} Return Visit</option>
            <option value="study" ${p.type === 'study' ? 'selected' : ''}>${Icon('book-open')} Progressive Bible Study</option>
          </select>
        </div>
      </div>

      <div class="grid grid-2" style="gap:10px">
        <div><label>Area / Description</label><input type="text" id="mp-loc" value="${esc(p.location || '')}" placeholder="Area / Landmark / Time of day"></div>
        <div><label>Contact (optional)</label><input type="text" id="mp-phone" value="${esc(p.phone || '')}" placeholder="Phone / WhatsApp"></div>
      </div>

      <div class="grid grid-2" style="gap:10px">
        <div><label>Last Visit Date</label><input type="date" id="mp-last" value="${esc(p.lastVisit || '')}"></div>
        <div><label>Planned Next Visit</label><input type="date" id="mp-next" value="${esc(p.nextVisit || '')}"></div>
      </div>

      <div class="grid grid-2" style="gap:10px">
        <div><label>Publication Placed / Studying</label><input type="text" id="mp-pub" value="${esc(p.publication || '')}" placeholder="e.g. Enjoy Life Forever! (lff)"></div>
        <div><label>Current Lesson / Point</label><input type="text" id="mp-les" value="${esc(p.lesson || '')}" placeholder="e.g. Lesson 05, Point 3"></div>
      </div>

      <label>Follow-Up Question Left for Next Visit</label>
      <input type="text" id="mp-q" value="${esc(p.nextQuestion || '')}" placeholder="e.g. Why did God allow suffering to begin?">

      <label>Scriptures Shared / To Read Next</label>
      <input type="text" id="mp-refs" value="${esc(p.scriptures || '')}" placeholder="e.g. Revelation 21:4; James 1:13">

      <label>Progress &amp; Personal Notes</label>
      <textarea id="mp-notes" placeholder="Questions they asked, family background, videos to show…">${esc(p.notes || '')}</textarea>
      <div id="mp-detected" class="mt"></div>

      <div class="row mt">
        <button class="btn" id="mp-save">${Icon('save')} Save Record</button>
        <a class="btn secondary" href="#/ministry/people">Cancel</a>
        ${person ? '<button class="btn danger" id="mp-del">Delete</button>' : ''}
      </div>
    </div>`;

  const refreshRefs = () => {
    VoiceTools.renderDetectedScriptures(
      view.querySelector('#mp-detected'),
      view.querySelector('#mp-refs').value + ' ' + view.querySelector('#mp-notes').value
    );
  };
  refreshRefs();
  view.querySelector('#mp-refs').addEventListener('input', refreshRefs);
  view.querySelector('#mp-notes').addEventListener('input', refreshRefs);

  view.querySelector('#mp-save').addEventListener('click', () => {
    const name = view.querySelector('#mp-name').value.trim();
    if (!name) { toast('Enter a name or initials'); return; }
    const data = {
      name,
      type: view.querySelector('#mp-type').value,
      location: view.querySelector('#mp-loc').value.trim(),
      phone: view.querySelector('#mp-phone').value.trim(),
      lastVisit: view.querySelector('#mp-last').value,
      nextVisit: view.querySelector('#mp-next').value,
      publication: view.querySelector('#mp-pub').value.trim(),
      lesson: view.querySelector('#mp-les').value.trim(),
      nextQuestion: view.querySelector('#mp-q').value.trim(),
      scriptures: view.querySelector('#mp-refs').value.trim(),
      notes: view.querySelector('#mp-notes').value
    };
    if (person) Store.update('ministry.people', person.id, data);
    else Store.insert('ministry.people', data);
    toast('Saved');
    location.hash = '#/ministry/people';
  });

  const del = view.querySelector('#mp-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Remove this record?')) {
      Store.remove('ministry.people', person.id);
      location.hash = '#/ministry/people';
    }
  });
};
