/* Gnosis — Meetings & Family Worship Hub:
   1. Midweek Meeting (Our Christian Life and Ministry + Spiritual Gems + Apply Yourself + Living as Christians + CBS)
   2. Weekend Meeting (Public Talk + Watchtower Study paragraph-by-paragraph + Review Questions)
   3. Family Worship Evening planner, idea bank & log */

Views.meetings = function (view, params) {
  const sub = params[0] || 'midweek'; // midweek | weekend | family
  const itemId = params[1] || null;

  if (sub === 'midweek' && itemId) {
    const found = itemId === 'new' ? null : Store.one('meetings.midweek', itemId);
    return Views.midweekEditor(view, found);
  }
  if (sub === 'weekend' && itemId) {
    const found = itemId === 'new' ? null : Store.one('meetings.weekend', itemId);
    return Views.weekendEditor(view, found);
  }

  const midweeks = Store.list('meetings.midweek').sort((a, b) => (b.weekStart || '').localeCompare(a.weekStart || ''));
  const weekends = Store.list('meetings.weekend').sort((a, b) => (b.weekStart || '').localeCompare(a.weekStart || ''));
  const familyLogs = Store.list('meetings.family').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const sched = Store.get().meta.schedule || {};
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Congregation Meetings &amp; Family Worship</h1>
        <p class="page-sub">Structured notebooks for <em>Our Christian Life and Ministry</em>, Public Talks, <em>Watchtower</em> Study, and weekly Family Worship — with automatic JW Library scripture detection &amp; offline audio.</p>
      </div>
      <div class="row">
        ${sub === 'midweek' ? '<a class="btn" href="#/meetings/midweek/new">+ New Midweek Week</a>' : ''}
        ${sub === 'weekend' ? '<a class="btn" href="#/meetings/weekend/new">+ New Weekend Notebook</a>' : ''}
      </div>
    </div>

    <div class="tabs-bar mb">
      <a class="tab-pill ${sub === 'midweek' ? 'active' : ''}" href="#/meetings/midweek">${Icon('book')} Midweek Meeting (${midweeks.length})</a>
      <a class="tab-pill ${sub === 'weekend' ? 'active' : ''}" href="#/meetings/weekend">${Icon('book')} Weekend Meeting (${weekends.length})</a>
      <a class="tab-pill ${sub === 'family' ? 'active' : ''}" href="#/meetings/family">${Icon('home')} Family Worship (${familyLogs.length})</a>
    </div>

    ${sub === 'midweek' ? `
      <div class="card mb" style="background:var(--bg-soft)">
        <div class="row space-between">
          <div>
            <strong>${Icon('book')} Our Christian Life and Ministry</strong>
            <div class="small muted">Scheduled every <strong>${DAYS[sched.midweekDay ?? 3]}</strong> at <strong>${esc(sched.midweekTime || '19:00')}</strong> · <a href="#/settings">Change in Settings</a></div>
          </div>
          <a class="btn secondary small" href="https://wol.jw.org/en/wol/meetings/r1/lp-e" target="_blank" rel="noopener">${Icon('external')} Open This Week’s Workbook on WOL</a>
        </div>
      </div>

      <div class="list">
        ${midweeks.length === 0 ? '<div class="empty card"><div class="big">' + Icon('book') + '</div><p>No Midweek Meeting notebooks yet.</p><a class="btn" href="#/meetings/midweek/new">Start This Week’s Midweek Notebook</a></div>' : midweeks.map((m) => `
          <div class="list-item" data-open-mw="${m.id}">
            <div class="row space-between">
              <span class="li-title">Week of ${esc(Store.weekLabel(m.weekStart || Store.weekKey()))}${m.bibleReading ? ' · ' + esc(m.bibleReading) : ''}</span>
              <span class="badge soft-amber">${Icon('gem')} ${(m.gems || []).length} Spiritual Gems</span>
            </div>
            <div class="li-meta">${m.audioFileId ? Icon('mic') + ' Audio memo attached · ' : ''}Updated ${fmtDay(m.updatedAt || m.createdAt)}</div>
            ${m.treasuresNotes ? `<div class="small muted" style="margin-top:6px">${esc(m.treasuresNotes.slice(0, 150))}${m.treasuresNotes.length > 150 ? '…' : ''}</div>` : ''}
          </div>`).join('')}
      </div>
    ` : ''}

    ${sub === 'weekend' ? `
      <div class="card mb" style="background:var(--bg-soft)">
        <div class="row space-between">
          <div>
            <strong>${Icon('book')} Public Talk &amp; Watchtower Study</strong>
            <div class="small muted">Scheduled every <strong>${DAYS[sched.weekendDay ?? 0]}</strong> at <strong>${esc(sched.weekendTime || '10:00')}</strong> · <a href="#/settings">Change in Settings</a></div>
          </div>
          <a class="btn secondary small" href="https://wol.jw.org/en/wol/meetings/r1/lp-e" target="_blank" rel="noopener">${Icon('external')} Open Watchtower Study on WOL</a>
        </div>
      </div>

      <div class="list">
        ${weekends.length === 0 ? '<div class="empty card"><div class="big">' + Icon('book') + '</div><p>No Weekend Meeting notebooks yet.</p><a class="btn" href="#/meetings/weekend/new">Start This Weekend’s Notebook</a></div>' : weekends.map((w) => `
          <div class="list-item" data-open-we="${w.id}">
            <div class="row space-between">
              <span class="li-title">${esc(w.talkTitle || 'Weekend Meeting')} — <span class="muted" style="font-weight:500">Week of ${esc(Store.weekLabel(w.weekStart || Store.weekKey()))}</span></span>
              <span class="badge green">¶ ${(w.wtParagraphs || []).length} WT notes</span>
            </div>
            <div class="li-meta">${w.speaker ? Icon('mic') + ' ' + esc(w.speaker) + (w.congregation ? ' (' + esc(w.congregation) + ')' : '') + ' · ' : ''}${w.wtTitle ? Icon('book-open') + ' WT: ' + esc(w.wtTitle) : ''}</div>
          </div>`).join('')}
      </div>
    ` : ''}

    ${sub === 'family' ? `
      <div class="grid grid-2">
        <div class="card">
          <h3>${Icon('home')} Log / Plan Family Worship</h3>
          <div class="small muted mb">Regular evening: <strong>${DAYS[sched.familyWorshipDay ?? 1]} at ${esc(sched.familyWorshipTime || '19:30')}</strong></div>
          <label>Date</label><input type="date" id="fw-date" value="${Store.todayKey()}">
          <label>Theme / Project</label><input type="text" id="fw-topic" placeholder="e.g. Preparing comments for Ezekiel 3–4 & practicing new songs">
          <label>Key Scriptures</label><input type="text" id="fw-refs" placeholder="e.g. Deuteronomy 6:6, 7; Psalm 1:2">
          <label>Highlights &amp; Practical Points</label><textarea id="fw-notes" style="min-height:90px" placeholder="What encouraged everyone?"></textarea>
          <label>Idea for Next Week</label><input type="text" id="fw-next" placeholder="e.g. Watch monthly JW Broadcasting & interview a pioneer">
          <div class="row mt"><button class="btn" id="fw-save">${Icon('save')} Save Family Worship</button></div>

          <hr>
          <h3>${Icon('lightbulb')} Inspiring Family Worship Idea Bank</h3>
          <div class="chips">
            ${[
              'Practice new Kingdom & Original Songs aloud',
              'Role-play overcoming a common objection in the ministry',
              'Character study from “Imitate Their Faith”',
              'Prepare personal comments for the Watchtower Study',
              'Review emergency go-bags & congregation contact cards',
              'Read & meditate on the upcoming Memorial Bible reading'
            ].map((idea) => `<button type="button" class="chip fw-idea" data-idea="${esc(idea)}">+ ${esc(idea)}</button>`).join('')}
          </div>
        </div>

        <div class="card">
          <h3>${Icon('library')} Family Worship History (${familyLogs.length})</h3>
          <div class="list">
            ${familyLogs.length === 0 ? '<p class="muted small">Your Family Worship sessions and future project ideas will appear here.</p>' : familyLogs.map((f) => `
              <div class="card" style="padding:14px;background:var(--bg-soft);box-shadow:none">
                <div class="row space-between">
                  <strong>${esc(f.topic || 'Family Worship')}</strong>
                  <div class="row" style="gap:6px">
                    <span class="badge">${esc(f.date)}</span>
                    <button class="icon-btn-card" data-fw-del="${f.id}" title="Delete">${Icon('trash')}</button>
                  </div>
                </div>
                ${f.scriptures ? `<div class="small mt" style="margin-top:6px">${Scripture.linkify(f.scriptures)}</div>` : ''}
                ${f.notes ? `<div class="small muted" style="margin-top:6px;white-space:pre-wrap">${Scripture.linkify(f.notes)}</div>` : ''}
                ${f.nextIdea ? `<div class="small" style="margin-top:8px;color:var(--green-deep)"><strong>Next week idea:</strong> ${esc(f.nextIdea)}</div>` : ''}
              </div>`).join('')}
          </div>
        </div>
      </div>
    ` : ''}
  `;

  view.querySelectorAll('[data-open-mw]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/meetings/midweek/' + el.dataset.openMw; }));
  view.querySelectorAll('[data-open-we]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/meetings/weekend/' + el.dataset.openWe; }));

  if (sub === 'family') {
    view.querySelectorAll('.fw-idea').forEach((b) => b.addEventListener('click', () => {
      view.querySelector('#fw-topic').value = b.dataset.idea;
      toast('Idea added to form');
    }));
    view.querySelector('#fw-save').addEventListener('click', () => {
      const topic = view.querySelector('#fw-topic').value.trim();
      if (!topic) { toast('Enter a Family Worship topic first'); return; }
      Store.insert('meetings.family', {
        date: view.querySelector('#fw-date').value || Store.todayKey(),
        topic,
        scriptures: view.querySelector('#fw-refs').value.trim(),
        notes: view.querySelector('#fw-notes').value,
        nextIdea: view.querySelector('#fw-next').value.trim(),
        done: true
      });
      toast('Family Worship saved');
      Views.meetings(view, ['family']);
    });
    view.querySelectorAll('[data-fw-del]').forEach((b) => b.addEventListener('click', () => {
      if (confirm('Delete this Family Worship entry?')) {
        Store.remove('meetings.family', b.dataset.fwDel);
        Views.meetings(view, ['family']);
      }
    }));
  }
};

/* ================= MIDWEEK MEETING EDITOR ================= */
Views.midweekEditor = function (view, existing) {
  let current = existing;
  const m = existing || {
    weekStart: Store.weekKey(),
    bibleReading: '',
    songOpen: '',
    treasuresNotes: '',
    gems: [{ id: Store.uid(), ref: '', insight: '' }],
    ministryNotes: '',
    livingNotes: '',
    cbsNotes: '',
    audioFileId: null
  };
  const gems = (m.gems || []).map((g) => Object.assign({}, g));
  let audioFileId = m.audioFileId || null;

  /* Build quick week selector options (-2 weeks to +6 weeks) */
  const weekOptions = [];
  for (let w = -2; w <= 6; w++) {
    const dt = new Date();
    dt.setDate(dt.getDate() + w * 7);
    const wk = Store.weekKey(dt);
    weekOptions.push({ wk, label: Store.weekLabel(wk) + (w === 0 ? ' (This Week)' : '') });
  }
  if (m.weekStart && !weekOptions.some((o) => o.wk === m.weekStart)) {
    weekOptions.unshift({ wk: m.weekStart, label: Store.weekLabel(m.weekStart) });
  }

  view.innerHTML = `
    <div class="card form-card" style="max-width:860px">
      <div class="row space-between">
        <div>
          <span class="badge soft-amber">OUR CHRISTIAN LIFE AND MINISTRY</span>
          <h1 class="page-title" style="font-size:23px;margin-top:6px">${existing ? 'Midweek Meeting Notebook' : 'New Midweek Meeting Notebook'}</h1>
        </div>
        <a class="btn secondary small" href="#/meetings/midweek">${Icon('arrow-left')} All Midweek Notes</a>
      </div>

      <div class="form-row week mt">
        <div>
          <label>Meeting Week</label>
          <select id="mw-week">${weekOptions.map((o) => `<option value="${o.wk}" ${m.weekStart === o.wk ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>
        </div>
        <div>
          <label>Weekly Bible Reading</label>
          <input type="text" id="mw-reading" value="${esc(m.bibleReading || '')}" placeholder="e.g. Ezekiel 3–4">
        </div>
        <div>
          <label>Songs</label>
          <input type="text" id="mw-songs" value="${esc(m.songOpen || '')}" placeholder="e.g. Songs 64, 89, 139">
        </div>
      </div>

      <div id="mw-audio" class="mt"></div>

      <hr>
      <div class="section-band treasures-band">${Icon('gem')} TREASURES FROM GOD’S WORD</div>
      <div class="row space-between">
        <label style="margin:6px 0">10-Min Talk Notes</label>
        <button type="button" class="btn secondary small" id="mw-dict-1">${Icon('mic')} Dictate</button>
      </div>
      <textarea id="mw-treasures" placeholder="Main points and scriptures from the opening Treasures talk…">${esc(m.treasuresNotes || '')}</textarea>

      <label style="margin-top:16px">Spiritual Gems (Verse + Personal Insight / Comment to Share)</label>
      <div id="mw-gems-list">
        ${gems.map((g, i) => {
          const parsed = Scripture.normRef(g.ref);
          return `<div class="card" style="padding:12px;margin-bottom:10px;background:var(--bg-soft);box-shadow:none">
            <div class="row" style="gap:8px">
              <input type="text" data-gem-ref="${i}" value="${esc(g.ref)}" placeholder="Scripture (e.g. Ezekiel 3:10)" style="max-width:210px;background:var(--card)">
              ${parsed ? `<a class="btn secondary small" href="${Scripture.jwFinderUrl(parsed)}" target="_blank" rel="noopener">JW Library ${Icon('external')}</a>` : ''}
              <span style="flex:1"></span>
              <button type="button" class="icon-btn-card" data-gem-del="${i}" title="Remove gem">${Icon('trash')}</button>
            </div>
            <textarea data-gem-txt="${i}" style="min-height:68px;margin-top:8px;background:var(--card)" placeholder="What gem did you find about Jehovah, the ministry, or Christian living?">${esc(g.insight)}</textarea>
          </div>`;
        }).join('')}
      </div>
      <button type="button" class="btn secondary small" id="mw-add-gem">+ Add Spiritual Gem</button>

      <hr>
      <div class="section-band ministry-band">${Icon('sprout')} APPLY YOURSELF TO THE FIELD MINISTRY</div>
      <textarea id="mw-ministry" style="min-height:95px" placeholder="Practical conversational openers, illustrations, and counsel points from student parts…">${esc(m.ministryNotes || '')}</textarea>

      <hr>
      <div class="section-band living-band">${Icon('heart')} LIVING AS CHRISTIANS &amp; CONGREGATION BIBLE STUDY</div>
      <label>Living as Christians Parts / Local Needs</label>
      <textarea id="mw-living" style="min-height:95px" placeholder="Organizational updates, video lessons, and local needs…">${esc(m.livingNotes || '')}</textarea>
      <label>30-Min Congregation Bible Study (CBS)</label>
      <textarea id="mw-cbs" style="min-height:105px" placeholder="Paragraph comments, key scriptures, and review points…">${esc(m.cbsNotes || '')}</textarea>

      <div id="mw-detected" class="mt"></div>

      <div class="row mt">
        <button class="btn" id="mw-save">${Icon('save')} Save Midweek Notebook</button>
        <button class="btn secondary" id="mw-print">${Icon('printer')} Print notes</button>
        <a class="btn secondary" href="#/meetings/midweek">Done</a>
        ${existing ? '<button class="btn danger" id="mw-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="mw-status">Autosaves locally as you type.</p>
    </div>`;

  function collect() {
    gems.forEach((g, i) => {
      const rIn = view.querySelector(`[data-gem-ref="${i}"]`);
      const tIn = view.querySelector(`[data-gem-txt="${i}"]`);
      if (rIn) g.ref = rIn.value.trim();
      if (tIn) g.insight = tIn.value;
    });
    return {
      weekStart: view.querySelector('#mw-week').value,
      bibleReading: view.querySelector('#mw-reading').value.trim(),
      songOpen: view.querySelector('#mw-songs').value.trim(),
      treasuresNotes: view.querySelector('#mw-treasures').value,
      gems: gems.filter((g) => g.ref || g.insight),
      ministryNotes: view.querySelector('#mw-ministry').value,
      livingNotes: view.querySelector('#mw-living').value,
      cbsNotes: view.querySelector('#mw-cbs').value,
      audioFileId
    };
  }

  function persist() {
    const data = collect();
    if (current) current = Store.update('meetings.midweek', current.id, data);
    else current = Store.insert('meetings.midweek', data);
    return current;
  }

  function refreshDetected() {
    const d = collect();
    const combined = [d.bibleReading, d.treasuresNotes, ...gems.map((g) => g.ref + ' ' + g.insight), d.ministryNotes, d.livingNotes, d.cbsNotes].join(' ');
    VoiceTools.renderDetectedScriptures(view.querySelector('#mw-detected'), combined);
  }
  refreshDetected();

  VoiceTools.wireAudioWidget(view.querySelector('#mw-audio'), audioFileId, (fid) => { audioFileId = fid; persist(); });
  VoiceTools.attachDictation(view.querySelector('#mw-dict-1'), view.querySelector('#mw-treasures'), () => { persist(); refreshDetected(); });

  bindEditorAutosave(view, '#mw-week', persist, () => {
    refreshDetected();
    const st = view.querySelector('#mw-status');
    if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  view.querySelector('#mw-add-gem').addEventListener('click', () => {
    collect();
    gems.push({ id: Store.uid(), ref: '', insight: '' });
    const saved = persist();
    saved.gems = gems;
    Views.midweekEditor(view, saved);
  });
  view.querySelectorAll('[data-gem-del]').forEach((b) => b.addEventListener('click', () => {
    collect();
    gems.splice(parseInt(b.dataset.gemDel, 10), 1);
    const saved = persist();
    Views.midweekEditor(view, saved);
  }));
  view.querySelector('#mw-print').addEventListener('click', () => {
    persist();
    Print.midweek(view);
  });
  view.querySelector('#mw-save').addEventListener('click', () => {
    persist();
    toast('Midweek Meeting saved');
    location.hash = '#/meetings/midweek';
  });
  const del = view.querySelector('#mw-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this Midweek Meeting notebook?')) {
      Store.remove('meetings.midweek', current.id);
      location.hash = '#/meetings/midweek';
    }
  });
};

/* ================= WEEKEND MEETING EDITOR ================= */
Views.weekendEditor = function (view, existing) {
  let current = existing;
  const w = existing || {
    weekStart: Store.weekKey(),
    speaker: '',
    congregation: '',
    talkTitle: '',
    talkThemeScripture: '',
    publicTalkNotes: '',
    wtTitle: '',
    wtThemeScripture: '',
    wtParagraphs: [{ id: Store.uid(), para: '1–2', note: '' }],
    wtReviewNotes: '',
    audioFileId: null
  };
  const paras = (w.wtParagraphs || []).map((p) => Object.assign({}, p));
  let audioFileId = w.audioFileId || null;

  const weekOptions = [];
  for (let i = -2; i <= 6; i++) {
    const dt = new Date();
    dt.setDate(dt.getDate() + i * 7);
    const wk = Store.weekKey(dt);
    weekOptions.push({ wk, label: Store.weekLabel(wk) + (i === 0 ? ' (This Week)' : '') });
  }
  if (w.weekStart && !weekOptions.some((o) => o.wk === w.weekStart)) {
    weekOptions.unshift({ wk: w.weekStart, label: Store.weekLabel(w.weekStart) });
  }

  view.innerHTML = `
    <div class="card form-card" style="max-width:860px">
      <div class="row space-between">
        <div>
          <span class="badge green">PUBLIC TALK &amp; WATCHTOWER STUDY</span>
          <h1 class="page-title" style="font-size:23px;margin-top:6px">${existing ? 'Weekend Meeting Notebook' : 'New Weekend Meeting Notebook'}</h1>
        </div>
        <a class="btn secondary small" href="#/meetings/weekend">${Icon('arrow-left')} All Weekend Notes</a>
      </div>

      <div class="form-row two mt">
        <div>
          <label>Meeting Week</label>
          <select id="we-week">${weekOptions.map((o) => `<option value="${o.wk}" ${w.weekStart === o.wk ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>
        </div>
        <div>
          <label>Speaker &amp; Visiting Congregation</label>
          <div class="row" style="gap:6px">
            <input type="text" id="we-speaker" value="${esc(w.speaker || '')}" placeholder="Speaker name" style="flex:1">
            <input type="text" id="we-cong" value="${esc(w.congregation || '')}" placeholder="Congregation" style="flex:1">
          </div>
        </div>
      </div>

      <div id="we-audio" class="mt"></div>

      <hr>
      <div class="section-band treasures-band">${Icon('mic')} 30-MINUTE PUBLIC BIBLE DISCOURSE</div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Public Talk Title</label><input type="text" id="we-talk-title" value="${esc(w.talkTitle || '')}" placeholder="e.g. How Can You Find Peace in a Troubled World?"></div>
        <div><label>Theme Scripture</label><input type="text" id="we-talk-ref" value="${esc(w.talkThemeScripture || '')}" placeholder="e.g. Philippians 4:6, 7"></div>
      </div>
      <div class="row space-between" style="margin-top:10px">
        <label style="margin:0">Public Talk Notes</label>
        <button type="button" class="btn secondary small" id="we-dict">${Icon('mic')} Dictate</button>
      </div>
      <textarea id="we-talk-notes" style="min-height:150px;margin-top:6px" placeholder="Capture main points, illustrations, and scriptures read by the speaker…">${esc(w.publicTalkNotes || '')}</textarea>

      <hr>
      <div class="section-band study-band">${Icon('book-open')} WATCHTOWER STUDY</div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Study Article Title</label><input type="text" id="we-wt-title" value="${esc(w.wtTitle || '')}" placeholder="Article title"></div>
        <div><label>Theme Scripture</label><input type="text" id="we-wt-ref" value="${esc(w.wtThemeScripture || '')}" placeholder="e.g. Proverbs 3:5, 6"></div>
      </div>

      <label style="margin-top:14px">Paragraph-by-Paragraph Comments &amp; Points</label>
      <div id="we-paras">
        ${paras.map((p, i) => `
          <div class="row" style="gap:8px;align-items:flex-start;margin-bottom:8px">
            <input type="text" data-p-num="${i}" value="${esc(p.para)}" placeholder="¶ 1–3" style="width:84px;text-align:center;font-weight:700">
            <textarea data-p-note="${i}" style="flex:1;min-height:60px" placeholder="Prepared comment in my own words & cited scriptures…">${esc(p.note)}</textarea>
            <button type="button" class="icon-btn-card" data-p-del="${i}" title="Remove paragraph">${Icon('trash')}</button>
          </div>`).join('')}
      </div>
      <button type="button" class="btn secondary small" id="we-add-para">+ Add Paragraph Note (¶)</button>

      <label>Review Box (“How Would You Answer?”)</label>
      <textarea id="we-wt-review" style="min-height:85px" placeholder="Answers to the concluding review questions…">${esc(w.wtReviewNotes || '')}</textarea>

      <div id="we-detected" class="mt"></div>

      <div class="row mt">
        <button class="btn" id="we-save">${Icon('save')} Save Weekend Notebook</button>
        <button class="btn secondary" id="we-print">${Icon('printer')} Print notes</button>
        <a class="btn secondary" href="#/meetings/weekend">Done</a>
        ${existing ? '<button class="btn danger" id="we-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="we-status">Autosaves locally as you type.</p>
    </div>`;

  function collect() {
    paras.forEach((p, i) => {
      const nIn = view.querySelector(`[data-p-num="${i}"]`);
      const tIn = view.querySelector(`[data-p-note="${i}"]`);
      if (nIn) p.para = nIn.value.trim();
      if (tIn) p.note = tIn.value;
    });
    return {
      weekStart: view.querySelector('#we-week').value,
      speaker: view.querySelector('#we-speaker').value.trim(),
      congregation: view.querySelector('#we-cong').value.trim(),
      talkTitle: view.querySelector('#we-talk-title').value.trim(),
      talkThemeScripture: view.querySelector('#we-talk-ref').value.trim(),
      publicTalkNotes: view.querySelector('#we-talk-notes').value,
      wtTitle: view.querySelector('#we-wt-title').value.trim(),
      wtThemeScripture: view.querySelector('#we-wt-ref').value.trim(),
      wtParagraphs: paras.filter((p) => p.para || p.note),
      wtReviewNotes: view.querySelector('#we-wt-review').value,
      audioFileId
    };
  }

  function persist() {
    const data = collect();
    if (current) current = Store.update('meetings.weekend', current.id, data);
    else current = Store.insert('meetings.weekend', data);
    return current;
  }

  function refreshDetected() {
    const d = collect();
    const combined = [d.talkThemeScripture, d.publicTalkNotes, d.wtThemeScripture, ...paras.map((p) => p.note), d.wtReviewNotes].join(' ');
    VoiceTools.renderDetectedScriptures(view.querySelector('#we-detected'), combined);
  }
  refreshDetected();

  VoiceTools.wireAudioWidget(view.querySelector('#we-audio'), audioFileId, (fid) => { audioFileId = fid; persist(); });
  VoiceTools.attachDictation(view.querySelector('#we-dict'), view.querySelector('#we-talk-notes'), () => { persist(); refreshDetected(); });

  bindEditorAutosave(view, '#we-week', persist, () => {
    refreshDetected();
    const st = view.querySelector('#we-status');
    if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  view.querySelector('#we-add-para').addEventListener('click', () => {
    collect();
    paras.push({ id: Store.uid(), para: String(paras.length + 1), note: '' });
    const saved = persist();
    saved.wtParagraphs = paras;
    Views.weekendEditor(view, saved);
  });
  view.querySelectorAll('[data-p-del]').forEach((b) => b.addEventListener('click', () => {
    collect();
    paras.splice(parseInt(b.dataset.pDel, 10), 1);
    const saved = persist();
    Views.weekendEditor(view, saved);
  }));
  view.querySelector('#we-print').addEventListener('click', () => {
    persist();
    Print.weekend(view);
  });
  view.querySelector('#we-save').addEventListener('click', () => {
    persist();
    toast('Weekend Meeting saved');
    location.hash = '#/meetings/weekend';
  });
  const del = view.querySelector('#we-del');
  if (del) del.addEventListener('click', () => {
    if (confirm('Delete this Weekend Meeting notebook?')) {
      Store.remove('meetings.weekend', current.id);
      location.hash = '#/meetings/weekend';
    }
  });
};
