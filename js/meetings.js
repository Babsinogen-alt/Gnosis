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
            <div class="small muted">Scheduled every <strong>${DAYS[sched.midweekDay ?? 3]}</strong> at <strong>${esc(sched.midweekTime || '19:00')}</strong> · <a class="txt-link" href="#/settings">Change in Settings</a></div>
          </div>
          <a class="btn secondary small" href="https://wol.jw.org/en/wol/meetings/r1/lp-e" target="_blank" rel="noopener">${Icon('external')} Open This Week’s Workbook on WOL</a>
        </div>
      </div>

      <div class="list">
        ${midweeks.length === 0 ? '<div class="empty card"><div class="big">' + Icon('book') + '</div><p>No Midweek Meeting notebooks yet.</p><a class="btn" href="#/meetings/midweek/new">Start This Week’s Midweek Notebook</a></div>' : midweeks.map((m) => `
          <div class="list-item" data-open-mw="${m.id}" data-ico="book" data-tile="pink">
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
            <div class="small muted">Scheduled every <strong>${DAYS[sched.weekendDay ?? 0]}</strong> at <strong>${esc(sched.weekendTime || '10:00')}</strong> · <a class="txt-link" href="#/settings">Change in Settings</a></div>
          </div>
          <a class="btn secondary small" href="https://wol.jw.org/en/wol/meetings/r1/lp-e" target="_blank" rel="noopener">${Icon('external')} Open Watchtower Study on WOL</a>
        </div>
      </div>

      <div class="list">
        ${weekends.length === 0 ? '<div class="empty card"><div class="big">' + Icon('book') + '</div><p>No Weekend Meeting notebooks yet.</p><a class="btn" href="#/meetings/weekend/new">Start This Weekend’s Notebook</a></div>' : weekends.map((w) => `
          <div class="list-item" data-open-we="${w.id}" data-ico="book-open" data-tile="mint">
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
      if (UI.deleteWithUndo('meetings.family', b.dataset.fwDel, 'Family Worship entry')) Views.meetings(view, ['family']);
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
    gems: [],
    ministryNotes: '',
    livingNotes: '',
    cbsNotes: '',
    audioFileId: null
  };
  const gems = (m.gems || []).map((g) => Object.assign({}, g));
  let audioFileId = m.audioFileId || null;
  const nowWeek = Store.weekKey();
  const TABS = ['treasures', 'gems', 'living'];
  let tab = TABS.includes(view.dataset.mwtab) ? view.dataset.mwtab : 'treasures';
  view.dataset.mwtab = tab;
  const shiftWeek = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n * 7); return Store.weekKey(d); };
  const relativeWeek = (iso) => {
    const n = Math.round((new Date(iso + 'T00:00:00') - new Date(nowWeek + 'T00:00:00')) / (7 * 864e5));
    if (n === 0) return 'This week';
    if (n === 1) return 'Next week';
    if (n === -1) return 'Last week';
    return n > 0 ? 'In ' + n + ' weeks' : Math.abs(n) + ' weeks ago';
  };
  const GEM_SOURCES = ['Treasures from God’s Word', 'Apply Yourself to the Field Ministry', 'Living as Christians', 'Congregation Bible Study', 'Personal reading'];

  /* The week list stays in a hidden select (printing and autosave read it); the arrows above move through it. */
  const weekOptions = [];
  for (let w = -2; w <= 6; w++) weekOptions.push(shiftWeek(nowWeek, w));
  if (m.weekStart && !weekOptions.includes(m.weekStart)) weekOptions.unshift(m.weekStart);

  const gemCard = (g, i) => {
    const parsed = Scripture.normRef(g.ref);
    return `<article class="gem">
      <div class="gem-head">
        <span class="gem-ref-wrap">
          <input type="text" class="gem-ref" data-gem-ref="${i}" value="${esc(g.ref)}" placeholder="Scripture (e.g. Ezekiel 3:10)" aria-label="Scripture reference">
          ${parsed ? `<a class="gem-ext" href="${Scripture.jwFinderUrl(parsed)}" target="_blank" rel="noopener" title="Open in JW Library" aria-label="Open ${esc(g.ref)} in JW Library">${Icon('external')}</a>` : ''}
        </span>
        <button type="button" class="gem-bookmark${g.fav ? ' on' : ''}" data-gem-fav="${i}" aria-pressed="${g.fav ? 'true' : 'false'}" aria-label="Bookmark this gem" title="Bookmark">${Icon('bookmark')}</button>
      </div>
      <input type="text" class="gem-title" data-gem-title="${i}" value="${esc(g.title || '')}" placeholder="Give this gem a short title" aria-label="Gem title">
      <textarea class="gem-body is-clamped" data-gem-txt="${i}" rows="4" placeholder="What gem did you find about Jehovah, the ministry, or Christian living?">${esc(g.insight || '')}</textarea>
      <button type="button" class="gem-more" data-gem-more="${i}" hidden>Show more</button>
      <div class="gem-q">
        <label class="gem-q-label" for="mw-gem-q-${i}">Reflection question</label>
        <input type="text" id="mw-gem-q-${i}" data-gem-q="${i}" value="${esc(g.question || '')}" placeholder="How can I use this gem in the ministry or in my life?">
      </div>
      <div class="gem-foot">
        <span class="gem-source">${g.source ? esc(g.source) : ''}</span>
        <button type="button" class="gem-del" data-gem-del="${i}" title="Remove this gem">${Icon('trash')} Remove</button>
      </div>
    </article>`;
  };

  view.innerHTML = `
    <a class="back-link" href="#/meetings/midweek">${Icon('arrow-left')} Midweek Meeting</a>

    <div class="gem-top">
      <span class="tile tile-pink">${Icon('gem')}</span>
      <div class="gem-top-text">
        <h1 class="page-title">Midweek Notebook</h1>
        <p class="page-sub">Our Christian Life and Ministry</p>
      </div>
      <a class="btn secondary small" href="https://wol.jw.org/en/wol/meetings/r1/lp-e" target="_blank" rel="noopener" title="Open this week’s workbook on WOL">${Icon('globe')} EN</a>
    </div>

    <div class="week-nav">
      <button type="button" class="week-btn" id="mw-prev" aria-label="Previous week">${Icon('chevron-left')}</button>
      <div class="week-label">
        <strong id="mw-week-label">${esc(Store.weekLabel(m.weekStart))}</strong>
        <span id="mw-week-now" class="week-now">${relativeWeek(m.weekStart)}</span>
      </div>
      <button type="button" class="week-btn" id="mw-next" aria-label="Next week">${Icon('chevron-right')}</button>
    </div>

    <div class="tabs-bar" role="tablist" aria-label="Midweek notebook sections">
      <button type="button" role="tab" id="mw-tab-treasures" class="tab-pill${tab === 'treasures' ? ' active' : ''}" data-mw-tab="treasures" aria-controls="mw-panel-treasures" aria-selected="${tab === 'treasures'}">Treasures</button>
      <button type="button" role="tab" id="mw-tab-gems" class="tab-pill${tab === 'gems' ? ' active' : ''}" data-mw-tab="gems" aria-controls="mw-panel-gems" aria-selected="${tab === 'gems'}">Spiritual Gems <span class="tab-count" id="mw-gem-count">${gems.length}</span></button>
      <button type="button" role="tab" id="mw-tab-living" class="tab-pill${tab === 'living' ? ' active' : ''}" data-mw-tab="living" aria-controls="mw-panel-living" aria-selected="${tab === 'living'}"><span class="tab-long">Ministry &amp; </span>Living</button>
    </div>

    <div class="card form-card" data-editor style="max-width:860px">
      <select id="mw-week" hidden aria-label="Meeting week">
        ${weekOptions.map((wk) => `<option value="${wk}" ${m.weekStart === wk ? 'selected' : ''}>${esc(Store.weekLabel(wk))}</option>`).join('')}
      </select>

      <section class="mw-panel" role="tabpanel" id="mw-panel-treasures" aria-labelledby="mw-tab-treasures" data-mw-panel="treasures" ${tab === 'treasures' ? '' : 'hidden'}>
        <div class="form-row two">
          <div><label for="mw-reading">Weekly Bible Reading</label><input type="text" id="mw-reading" value="${esc(m.bibleReading || '')}" placeholder="e.g. Ezekiel 3–4"></div>
          <div><label for="mw-songs">Songs</label><input type="text" id="mw-songs" value="${esc(m.songOpen || '')}" placeholder="e.g. Songs 64, 89, 139"></div>
        </div>
        <div class="row space-between" style="margin-top:14px">
          <label for="mw-treasures" style="margin:0">10-Minute Talk Notes</label>
          <button type="button" class="btn secondary small" id="mw-dict-1">${Icon('mic')} Dictate</button>
        </div>
        <textarea id="mw-treasures" placeholder="Main points and scriptures from the opening Treasures talk…">${esc(m.treasuresNotes || '')}</textarea>
      </section>

      <section class="mw-panel" role="tabpanel" id="mw-panel-gems" aria-labelledby="mw-tab-gems" data-mw-panel="gems" ${tab === 'gems' ? '' : 'hidden'}>
        <div id="mw-gems-list">
          ${gems.length ? gems.map(gemCard).join('') : `<div class="empty"><div class="big">${Icon('gem')}</div><p>No spiritual gems yet. Add your first one below — a scripture, and what you found in it.</p></div>`}
        </div>

        <div class="card gem-form">
          <h3>${Icon('plus')} Add a spiritual gem</h3>
          <div class="form-row two">
            <div><label for="mw-new-ref">Scripture</label><input type="text" id="mw-new-ref" placeholder="e.g. Ezekiel 3:10"></div>
            <div><label for="mw-new-source">Where did you find it?</label><select id="mw-new-source">${GEM_SOURCES.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></div>
          </div>
          <label for="mw-new-title">Short title</label>
          <input type="text" id="mw-new-title" placeholder="e.g. Jehovah’s words are sweet">
          <div class="row space-between" style="margin-top:12px">
            <label for="mw-new-txt" style="margin:0">Your insight</label>
            <button type="button" class="btn secondary small" id="mw-new-dict">${Icon('mic')} Dictate</button>
          </div>
          <textarea id="mw-new-txt" style="margin-top:6px" placeholder="What gem did you find about Jehovah, the ministry, or Christian living?"></textarea>
          <label for="mw-new-q">Reflection question (optional)</label>
          <input type="text" id="mw-new-q" placeholder="How can I use this gem in the ministry or in my life?">
          <button type="button" class="btn block mt" id="mw-add-gem">${Icon('save')} Save Gem</button>
        </div>
      </section>

      <section class="mw-panel" role="tabpanel" id="mw-panel-living" aria-labelledby="mw-tab-living" data-mw-panel="living" ${tab === 'living' ? '' : 'hidden'}>
        <div class="section-band ministry-band">${Icon('sprout')} APPLY YOURSELF TO THE FIELD MINISTRY</div>
        <textarea id="mw-ministry" style="min-height:95px" placeholder="Practical conversational openers, illustrations, and counsel points from student parts…">${esc(m.ministryNotes || '')}</textarea>

        <div class="section-band living-band">${Icon('heart')} LIVING AS CHRISTIANS</div>
        <textarea id="mw-living" style="min-height:95px" placeholder="Organizational updates, video lessons, and local needs…">${esc(m.livingNotes || '')}</textarea>

        <div class="section-band study-band">${Icon('book-open')} CONGREGATION BIBLE STUDY</div>
        <textarea id="mw-cbs" style="min-height:105px" placeholder="Paragraph comments, key scriptures, and review points…">${esc(m.cbsNotes || '')}</textarea>
      </section>

      <div id="mw-audio" class="mt"></div>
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
      const tIn = view.querySelector(`[data-gem-title="${i}"]`);
      const xIn = view.querySelector(`[data-gem-txt="${i}"]`);
      const qIn = view.querySelector(`[data-gem-q="${i}"]`);
      if (rIn) g.ref = rIn.value.trim();
      if (tIn) g.title = tIn.value.trim();
      if (xIn) g.insight = xIn.value;
      if (qIn) g.question = qIn.value.trim();
    });
    return {
      weekStart: view.querySelector('#mw-week').value,
      bibleReading: view.querySelector('#mw-reading').value.trim(),
      songOpen: view.querySelector('#mw-songs').value.trim(),
      treasuresNotes: view.querySelector('#mw-treasures').value,
      gems: gems.filter((g) => g.ref || g.insight || g.title),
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
    const combined = [d.bibleReading, d.treasuresNotes, ...gems.map((g) => [g.ref, g.title, g.insight, g.question].join(' ')), d.ministryNotes, d.livingNotes, d.cbsNotes].join(' ');
    VoiceTools.renderDetectedScriptures(view.querySelector('#mw-detected'), combined);
  }
  refreshDetected();

  VoiceTools.wireAudioWidget(view.querySelector('#mw-audio'), audioFileId, (fid) => { audioFileId = fid; persist(); });
  VoiceTools.attachDictation(view.querySelector('#mw-dict-1'), view.querySelector('#mw-treasures'), () => { persist(); refreshDetected(); });
  VoiceTools.attachDictation(view.querySelector('#mw-new-dict'), view.querySelector('#mw-new-txt'), null);

  bindEditorAutosave(view, '#mw-week', persist, () => {
    refreshDetected();
    const st = view.querySelector('#mw-status');
    if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  /* tabs */
  const paintTabs = () => {
    view.querySelectorAll('[data-mw-tab]').forEach((b) => {
      const on = b.dataset.mwTab === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    view.querySelectorAll('[data-mw-panel]').forEach((p) => { p.hidden = p.dataset.mwPanel !== tab; });
  };
  view.querySelectorAll('[data-mw-tab]').forEach((b) => b.addEventListener('click', () => {
    collect();
    tab = b.dataset.mwTab;
    view.dataset.mwtab = tab;
    paintTabs();
    sizeGems();
  }));

  /* week arrows */
  const weekSel = view.querySelector('#mw-week');
  const paintWeek = () => {
    const wk = weekSel.value;
    view.querySelector('#mw-week-label').textContent = Store.weekLabel(wk);
    const now = view.querySelector('#mw-week-now');
    now.textContent = relativeWeek(wk);
    now.classList.toggle('is-now', wk === nowWeek);
  };
  const stepWeek = (n) => {
    const wk = shiftWeek(weekSel.value || nowWeek, n);
    if (!Array.from(weekSel.options).some((o) => o.value === wk)) {
      const o = document.createElement('option');
      o.value = wk;
      o.textContent = Store.weekLabel(wk);
      weekSel.appendChild(o);
    }
    weekSel.value = wk;
    paintWeek();
    persist();
    refreshDetected();
  };
  view.querySelector('#mw-prev').addEventListener('click', () => stepWeek(-1));
  view.querySelector('#mw-next').addEventListener('click', () => stepWeek(1));
  paintWeek();

  /* gem cards: long insights collapse behind “Show more” */
  function sizeGems() {
    view.querySelectorAll('[data-gem-txt]').forEach((ta) => {
      const btn = view.querySelector(`[data-gem-more="${ta.dataset.gemTxt}"]`);
      if (!btn) return;
      const open = ta.classList.contains('is-open');
      if (open) {
        ta.style.height = 'auto';
        ta.style.height = (ta.scrollHeight + 2) + 'px';
      } else {
        ta.style.height = '';
      }
      const over = open || ta.scrollHeight > ta.clientHeight + 2;
      btn.hidden = !over;
      btn.textContent = open ? 'Show less' : 'Show more';
    });
  }
  view.querySelectorAll('[data-gem-more]').forEach((b) => b.addEventListener('click', () => {
    const ta = view.querySelector(`[data-gem-txt="${b.dataset.gemMore}"]`);
    if (!ta) return;
    ta.classList.toggle('is-open');
    sizeGems();
  }));
  view.querySelectorAll('[data-gem-txt]').forEach((ta) => ta.addEventListener('input', sizeGems));
  sizeGems();

  /* the JW Library link follows the scripture as it is typed */
  view.querySelectorAll('[data-gem-ref]').forEach((el) => el.addEventListener('input', () => {
    const wrap = el.parentElement;
    let a = wrap.querySelector('.gem-ext');
    const parsed = Scripture.normRef(el.value);
    if (parsed) {
      if (!a) {
        a = document.createElement('a');
        a.className = 'gem-ext';
        a.target = '_blank';
        a.rel = 'noopener';
        a.title = 'Open in JW Library';
        a.innerHTML = Icon('external');
        wrap.appendChild(a);
      }
      a.href = Scripture.jwFinderUrl(parsed);
    } else if (a) {
      a.remove();
    }
  }));

  view.querySelectorAll('[data-gem-fav]').forEach((b) => b.addEventListener('click', () => {
    collect();
    const g = gems[Number(b.dataset.gemFav)];
    if (!g) return;
    g.fav = !g.fav;
    b.classList.toggle('on', g.fav);
    b.setAttribute('aria-pressed', g.fav ? 'true' : 'false');
    persist();
  }));

  view.querySelector('#mw-add-gem').addEventListener('click', () => {
    collect();
    const ref = view.querySelector('#mw-new-ref').value.trim();
    const insight = view.querySelector('#mw-new-txt').value.trim();
    if (!ref && !insight) { toast('Add a scripture or your insight first'); return; }
    gems.push({
      id: Store.uid(),
      ref,
      title: view.querySelector('#mw-new-title').value.trim(),
      insight,
      question: view.querySelector('#mw-new-q').value.trim(),
      source: view.querySelector('#mw-new-source').value,
      fav: false
    });
    const saved = persist();
    saved.gems = gems;
    tab = 'gems';
    view.dataset.mwtab = 'gems';
    Views.midweekEditor(view, saved);
    toast('Spiritual gem saved');
  });
  view.querySelectorAll('[data-gem-del]').forEach((b) => b.addEventListener('click', () => {
    collect();
    gems.splice(parseInt(b.dataset.gemDel, 10), 1);
    const saved = persist();
    saved.gems = gems;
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
    if (UI.deleteWithUndo('meetings.midweek', current.id, 'Midweek notebook')) location.hash = '#/meetings/midweek';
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
    <a class="back-link" href="#/meetings/weekend">${Icon('arrow-left')} Weekend Meeting</a>
    <div class="page-header">
      <div>
        <h1 class="page-title">${existing ? 'Weekend Meeting' : 'New Weekend Notebook'}</h1>
        <p class="page-sub">Public talk and Watchtower Study — paragraph-by-paragraph notes and review questions.</p>
      </div>
    </div>
    <div class="card form-card" data-editor style="max-width:860px">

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
    if (UI.deleteWithUndo('meetings.weekend', current.id, 'Weekend notebook')) location.hash = '#/meetings/weekend';
  });
};
