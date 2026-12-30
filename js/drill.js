/* Gnosis — Bible Drill.
   Five-option practice questions on Bible teachings and on how Jehovah's Witnesses are organized.
   Two ways to work through them:
     • Tutor       — choose an answer, read why it is right or wrong straight away, move on.
     • Timed exam  — a block of questions against the clock; the explanations come at the end.
   The questions live in js/drill-bank.js. Results are kept on this device only
   (Store: drill.attempts, drill.seen and drill.prefs). */
const Drill = (() => {
  let B = typeof DrillBank !== 'undefined' ? DrillBank : null;
  let bankPromise = null;
  let renderGeneration = 0;
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const COUNT_CHOICES = [5, 10, 20, 0];   // 0 = every question in the chosen topic and publication
  const MINUTE_CHOICES = [3, 5, 10, 15, 20];
  let session = null;        // the drill in progress (kept while the reader moves around the app)
  let ticker = null;         // the exam clock
  let reviewFilter = 'all';  // which questions the review page is showing

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (n) => (typeof Icon === 'function' ? Icon(n) : '');
  const pill = (ref) => (typeof Scripture !== 'undefined' ? Scripture.linkify(ref) : esc(ref));
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  const clock = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };
  const duration = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(s / 60);
    return m ? m + ' min ' + (s % 60) + ' s' : (s % 60) + ' s';
  };
  const when = (ts) => new Date(ts).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const shortText = (s, n) => {
    const t = String(s || '');
    return t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)).replace(/[,;:.]$/, '') + '…';
  };
  const view = () => document.getElementById('view');
  const mounted = () => !!document.getElementById('dr-page');
  function loadBank() {
    if (B) return Promise.resolve(B);
    if (bankPromise) return bankPromise;
    const loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('js/drill-bank.js', document.baseURI).href;
      script.onload = () => {
        script.remove();
        if (typeof DrillBank !== 'undefined') {
          B = DrillBank;
          resolve(B);
        } else reject(new Error('Question bank did not initialize'));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Question bank could not be loaded'));
      };
      document.head.appendChild(script);
    });
    bankPromise = loading.catch((error) => { bankPromise = null; throw error; });
    return bankPromise;
  }
  const go = (hash) => {
    if (location.hash === hash || (!location.hash && hash === '#/drill')) App.route();
    else location.hash = hash;
  };

  /* ---------- what is saved on this device ---------- */
  function store() {
    const d = Store.get();
    if (!d.drill || typeof d.drill !== 'object') d.drill = { attempts: [], seen: {}, prefs: {} };
    if (!Array.isArray(d.drill.attempts)) d.drill.attempts = [];
    if (!d.drill.seen || typeof d.drill.seen !== 'object' || Array.isArray(d.drill.seen)) d.drill.seen = {};
    if (!d.drill.prefs || typeof d.drill.prefs !== 'object' || Array.isArray(d.drill.prefs)) d.drill.prefs = {};
    return d.drill;
  }
  function prefs() {
    const p = store().prefs;
    const topic = typeof p.topic === 'string' && (p.topic === 'all' || B.topicCounts().some((t) => t.topic.id === p.topic)) ? p.topic : 'all';
    let pub = typeof p.pub === 'string' && (p.pub === 'all' || B.pubCounts().some((x) => x.id === p.pub)) ? p.pub : 'all';
    /* a saved pair that no longer overlaps (or a bank that has changed) falls back to "all" */
    if (matchCount(topic, pub) === 0) pub = 'all';
    return {
      mode: p.mode === 'exam' ? 'exam' : 'tutor',
      topic: matchCount(topic, pub) === 0 ? 'all' : topic,
      pub,
      count: COUNT_CHOICES.includes(p.count) ? p.count : 10,
      minutes: MINUTE_CHOICES.includes(p.minutes) ? p.minutes : 10,
      shuffleQ: p.shuffleQ !== false,
      shuffleO: p.shuffleO !== false
    };
  }
  function setPref(patch) { Object.assign(store().prefs, patch); Store.save(); }

  function lifetime() {
    const d = store();
    let answered = 0; let correct = 0;
    Object.keys(d.seen).forEach((id) => { answered += d.seen[id].n || 0; correct += d.seen[id].ok || 0; });
    const exams = d.attempts.filter((a) => a.mode === 'exam' && a.total);
    return {
      answered,
      correct,
      pct: answered ? pct(correct, answered) : null,
      drills: d.attempts.length,
      best: exams.length ? Math.max.apply(null, exams.map((a) => pct(a.score, a.total))) : null
    };
  }
  /* questions missed at least as often as they were answered correctly */
  function weakSpots() {
    const s = store().seen;
    return Object.keys(s)
      .map((id) => ({ q: B.get(id), n: s[id].n || 0, ok: s[id].ok || 0 }))
      .filter((x) => x.q && x.n - x.ok > 0 && x.ok <= x.n - x.ok)
      .sort((a, b) => (b.n - b.ok) - (a.n - a.ok) || a.q.id.localeCompare(b.q.id));
  }
  const topicLabel = (topic) => {
    if (topic === 'all') return 'All topics';
    const t = B.TOPICS.find((x) => x.id === topic);
    return t ? t.name : 'All topics';
  };
  const pubLabel = (pub) => {
    if (pub === 'all') return 'All publications';
    const x = B.pubCounts().find((p) => p.id === pub);
    return x ? x.pub.short : 'All publications';
  };
  /* how many questions sit in a topic (or all topics) and in a publication (or all publications) */
  const matchCount = (topic, pub) => B.QUESTIONS.filter((q) => (topic === 'all' || q.topic === topic) && (pub === 'all' || B.sourceOf(q).pub === pub)).length;
  const scopeLabel = (topic, pub) => topicLabel(topic) + (pub === 'all' ? '' : ' · ' + pubLabel(pub));

  /* ---------- shared page furniture ---------- */
  function header(tab) {
    const tabs = [
      ['practice', '#/drill', 'target', 'Practice'],
      ['history', '#/drill/history', 'history', 'History'],
      ['about', '#/drill/about', 'book-open', 'About']
    ];
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Bible Drill</h1>
          <p class="page-sub">Practice Bible questions, then see why the best answer fits and why each alternative does not — or test yourself against the clock.</p>
        </div>
      </div>
      <div class="tabs-bar" role="navigation" aria-label="Bible Drill sections">
        ${tabs.map((t) => `<a class="tab-pill${tab === t[0] ? ' active' : ''}" href="${t[1]}"${tab === t[0] ? ' aria-current="page"' : ''}>${icon(t[2])} ${t[3]}</a>`).join('')}
      </div>
      ${session ? `
      <div class="card mb dr-resume" role="status">
        <span>${icon('timer')} A ${session.mode === 'exam' ? 'timed exam' : 'tutor drill'} is still in progress.</span>
        <button type="button" class="btn small" id="dr-resume">${icon('play')} Return to it</button>
      </div>` : ''}`;
  }
  function wireHeader(root) {
    const b = root.querySelector('#dr-resume');
    if (b) b.addEventListener('click', () => go('#/drill'));
  }

  /* ---------- Practice: set up a drill ---------- */
  function renderHome(view, focus) {
    const p = prefs();
    const life = lifetime();
    const topics = B.topicCounts();
    const pubs = B.pubCounts();
    const size = matchCount(p.topic, p.pub);
    const weak = weakSpots();
    const count = p.count && p.count > size ? 0 : p.count;
    const describe = (p.mode === 'exam' ? 'Timed exam' : 'Tutor') + ' · ' + (count ? count + ' question' + (count === 1 ? '' : 's') : 'All ' + size + ' questions') +
      ' · ' + scopeLabel(p.topic, p.pub) + (p.mode === 'exam' ? ' · ' + p.minutes + ' minutes' : '');

    view.innerHTML = `<div id="dr-page">
      ${header('practice')}
      <div class="stats-strip">
        <div class="stat-card"><div class="stat-val">${B.QUESTIONS.length}</div><div class="stat-lbl">Questions in the bank</div></div>
        <div class="stat-card"><div class="stat-val">${life.answered}</div><div class="stat-lbl">Answers given</div></div>
        <div class="stat-card"><div class="stat-val">${life.pct == null ? '—' : life.pct + '%'}</div><div class="stat-lbl">Answered correctly</div></div>
        <div class="stat-card"><div class="stat-val">${life.best == null ? '—' : life.best + '%'}</div><div class="stat-lbl">Best timed exam</div></div>
      </div>

      <div class="card dr-setup mb">
        <h3>${icon('target')} Set up a drill</h3>
        <div class="dr-step">
          <div class="dr-step-title" id="dr-l1">How do you want to work?</div>
          <div class="dr-modes" role="radiogroup" aria-labelledby="dr-l1">
            <button type="button" class="dr-mode${p.mode === 'tutor' ? ' active' : ''}" data-mode="tutor" role="radio" aria-checked="${p.mode === 'tutor'}">
              <span class="tile tile-mint" aria-hidden="true">${icon('lightbulb')}</span>
              <span class="dr-mode-text"><strong>Tutor</strong><span>See why an answer is right or wrong straight after you choose it.</span></span>
            </button>
            <button type="button" class="dr-mode${p.mode === 'exam' ? ' active' : ''}" data-mode="exam" role="radio" aria-checked="${p.mode === 'exam'}">
              <span class="tile tile-peach" aria-hidden="true">${icon('timer')}</span>
              <span class="dr-mode-text"><strong>Timed exam</strong><span>A block of questions against the clock. The explanations come at the end.</span></span>
            </button>
          </div>
        </div>
        <div class="dr-step">
          <div class="dr-step-title" id="dr-l2">Which topic?</div>
          <div class="chips" role="radiogroup" aria-labelledby="dr-l2">
            <button type="button" class="chip${p.topic === 'all' ? ' active' : ''}" data-topic="all" role="radio" aria-checked="${p.topic === 'all'}">All topics <span class="tab-count">${matchCount('all', p.pub)}</span></button>
            ${topics.map((t) => {
              const n = matchCount(t.topic.id, p.pub);
              return `<button type="button" class="chip${p.topic === t.topic.id ? ' active' : ''}" data-topic="${t.topic.id}" role="radio" aria-checked="${p.topic === t.topic.id}"${n ? '' : ' disabled title="Nothing in this publication covers that topic"'}>${icon(t.topic.icon)} ${esc(t.topic.name)} <span class="tab-count">${n}</span></button>`;
            }).join('')}
          </div>
        </div>
        <div class="dr-step">
          <div class="dr-step-title" id="dr-l3">Which publication?</div>
          <div class="chips" role="radiogroup" aria-labelledby="dr-l3">
            <button type="button" class="chip${p.pub === 'all' ? ' active' : ''}" data-pub="all" role="radio" aria-checked="${p.pub === 'all'}">All publications <span class="tab-count">${matchCount(p.topic, 'all')}</span></button>
            ${pubs.map((x) => {
              const n = matchCount(p.topic, x.id);
              return `<button type="button" class="chip${p.pub === x.id ? ' active' : ''}" data-pub="${x.id}" role="radio" aria-checked="${p.pub === x.id}"${n ? '' : ' disabled title="This publication has nothing on that topic"'}>${esc(x.pub.short)} <span class="tab-count">${n}</span></button>`;
            }).join('')}
          </div>
        </div>
        <div class="dr-step">
          <div class="dr-step-title" id="dr-l4">How many questions?</div>
          <div class="chips" role="radiogroup" aria-labelledby="dr-l4">
            ${COUNT_CHOICES.map((c) => `<button type="button" class="chip${count === c ? ' active' : ''}" data-count="${c}" role="radio" aria-checked="${count === c}"${c > size ? ' disabled title="More than this choice has"' : ''}>${c ? c : 'All (' + size + ')'}</button>`).join('')}
          </div>
        </div>
        ${p.mode === 'exam' ? `
        <div class="dr-step">
          <div class="dr-step-title" id="dr-l5">How much time?</div>
          <div class="chips" role="radiogroup" aria-labelledby="dr-l5">
            ${MINUTE_CHOICES.map((m) => `<button type="button" class="chip${p.minutes === m ? ' active' : ''}" data-minutes="${m}" role="radio" aria-checked="${p.minutes === m}">${m} min</button>`).join('')}
          </div>
        </div>` : ''}
        <div class="dr-step dr-toggles">
          <label class="dr-toggle"><input type="checkbox" id="dr-shuf-q"${p.shuffleQ ? ' checked' : ''}> Shuffle the questions</label>
          <label class="dr-toggle"><input type="checkbox" id="dr-shuf-o"${p.shuffleO ? ' checked' : ''}> Shuffle the five options</label>
        </div>
        <div class="dr-start">
          <button type="button" class="btn" id="dr-go">${icon('play')} ${p.mode === 'exam' ? 'Start timed exam' : 'Start tutor drill'}</button>
          <span class="small muted" id="dr-desc">${esc(describe)}</span>
        </div>
      </div>

      ${weak.length ? `
      <div class="card mb">
        <h3>${icon('refresh')} Questions to revisit</h3>
        <p class="small muted">You have missed these at least as often as you have answered them correctly.</p>
        <div class="dr-weak">
          ${weak.slice(0, 5).map((w) => `<div class="dr-weak-row"><span class="dr-weak-text">${esc(shortText(w.q.stem, 120))}</span><span class="small muted">${icon('x')} missed ${w.n - w.ok} of ${w.n} · ${esc(B.topicOf(w.q).name)}</span></div>`).join('')}
        </div>
        <button type="button" class="btn secondary" id="dr-weak-go">${icon('play')} Practise these (${weak.length})</button>
      </div>` : ''}

      <div class="card dr-note">
        <strong>${icon('lightbulb')} How it works</strong>
        <p class="small muted"><strong>Tutor</strong> — choose an answer and see the evidence for the correct choice plus a reason each alternative is not the best answer, with supporting scriptures and a link to the source article. <strong>Timed exam</strong> — answer a block of questions against the clock; you can move between questions and change an answer until you finish or the time runs out, and the explanations come at the end. Keyboard: 1–5 (or A–E) to choose, Enter for the next question. Everything stays on this device.</p>
      </div>
    </div>`;

    const root = view.querySelector('#dr-page');
    wireHeader(root);
    let pending = {};
    const rerender = (sel) => { setPref(pending); pending = {}; renderHome(view, sel); };
    root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { pending = { mode: b.dataset.mode }; rerender('[data-mode="' + b.dataset.mode + '"]'); }));
    /* topic and publication narrow each other: a chip with nothing left in it is not offered */
    root.querySelectorAll('[data-topic]').forEach((b) => b.addEventListener('click', () => { pending = { topic: b.dataset.topic }; rerender('[data-topic="' + b.dataset.topic + '"]'); }));
    root.querySelectorAll('[data-pub]').forEach((b) => b.addEventListener('click', () => { pending = { pub: b.dataset.pub }; rerender('[data-pub="' + b.dataset.pub + '"]'); }));
    root.querySelectorAll('[data-count]').forEach((b) => b.addEventListener('click', () => {
      const c = +b.dataset.count;
      const n = c || size;
      /* give a timed exam at least 30 seconds a question; the reader can still change it */
      pending = { count: c, minutes: MINUTE_CHOICES.find((m) => m >= n * 0.5) || MINUTE_CHOICES[MINUTE_CHOICES.length - 1] };
      rerender('[data-count="' + c + '"]');
    }));
    root.querySelectorAll('[data-minutes]').forEach((b) => b.addEventListener('click', () => { pending = { minutes: +b.dataset.minutes }; rerender('[data-minutes="' + b.dataset.minutes + '"]'); }));
    root.querySelector('#dr-shuf-q').addEventListener('change', (e) => setPref({ shuffleQ: e.target.checked }));
    root.querySelector('#dr-shuf-o').addEventListener('change', (e) => setPref({ shuffleO: e.target.checked }));
    root.querySelector('#dr-go').addEventListener('click', () => {
      /* read the choices now: the two tick boxes change the saved setup without redrawing the page */
      const now = prefs();
      start(view, {
        mode: now.mode,
        topic: now.topic,
        pub: now.pub,
        count,
        minutes: now.minutes,
        shuffleQ: root.querySelector('#dr-shuf-q').checked,
        shuffleO: root.querySelector('#dr-shuf-o').checked,
        label: scopeLabel(now.topic, now.pub)
      });
    });
    const weakBtn = root.querySelector('#dr-weak-go');
    if (weakBtn) weakBtn.addEventListener('click', () => start(view, { mode: 'tutor', ids: weak.map((w) => w.q.id), count: 0, shuffleQ: true, shuffleO: true, label: 'Questions to revisit' }));

    if (focus) { const el = root.querySelector(focus); if (el) el.focus(); }
  }

  /* ---------- a drill in progress ---------- */
  function start(view, opts) {
    let pool = opts.ids ? opts.ids.map((id) => B.get(id)).filter(Boolean)
      : B.QUESTIONS.filter((q) => (opts.topic === 'all' || q.topic === opts.topic) && (opts.pub === 'all' || B.sourceOf(q).pub === opts.pub));
    if (!pool.length) { toast('There are no questions for that choice yet.'); return; }
    let items = pool.map((q) => ({ id: q.id, order: opts.shuffleO ? shuffle([0, 1, 2, 3, 4]) : [0, 1, 2, 3, 4] }));
    if (opts.shuffleQ) items = shuffle(items);
    if (opts.count > 0) items = items.slice(0, opts.count);
    const now = Date.now();
    const exam = opts.mode === 'exam';
    const limitMs = exam ? Math.max(1, opts.minutes || 10) * 60000 : 0;
    session = {
      mode: exam ? 'exam' : 'tutor',
      topic: opts.topic || 'all',
      pub: opts.pub || 'all',
      label: opts.label || scopeLabel(opts.topic, opts.pub),
      items,
      i: 0,
      answers: items.map(() => null),   // { pick: position on screen, correct, at }
      startedAt: now,
      limitMs,
      endAt: exam ? now + limitMs : 0,
      pausedAt: 0                      // set while a dialog is open, so the clock does not run behind it
    };
    runTicker();
    renderSession(view, 'stem');
  }

  const remaining = () => {
    const s = session;
    if (!s || s.mode !== 'exam') return 0;
    return Math.max(0, s.endAt - (s.pausedAt || Date.now()));
  };
  const elapsed = () => (session ? (session.pausedAt || Date.now()) - session.startedAt : 0);
  const modalOpen = () => { const r = document.getElementById('modal-root'); return !!(r && r.firstChild); };

  function stopTicker() { if (ticker) { clearInterval(ticker); ticker = null; } }
  function runTicker() {
    stopTicker();
    ticker = setInterval(() => {
      const s = session;
      if (!s) { stopTicker(); return; }
      const now = Date.now();
      if (modalOpen()) { if (!s.pausedAt) s.pausedAt = now; return; }
      if (s.pausedAt) { s.endAt += now - s.pausedAt; s.pausedAt = 0; }
      if (s.mode === 'exam' && now >= s.endAt) { finish('time'); return; }
      const el = document.getElementById('dr-timer');
      if (el) {
        el.textContent = clock(s.mode === 'exam' ? s.endAt - now : now - s.startedAt);
        el.classList.toggle('is-low', s.mode === 'exam' && s.endAt - now <= 60000);
      }
    }, 500);
  }

  function renderSession(view, focus) {
    const s = session;
    const n = s.items.length;
    const item = s.items[s.i];
    const q = B.get(item.id);
    const ans = s.answers[s.i];
    const tutor = s.mode === 'tutor';
    const reveal = tutor && !!ans;
    const answered = s.answers.filter(Boolean).length;
    const right = s.answers.filter((a) => a && a.correct).length;
    const topic = B.topicOf(q);
    const src = B.sourceOf(q);
    const pub = B.pubOf(q);
    const left = remaining();
    const last = s.i === n - 1;

    view.innerHTML = `<div id="dr-page" class="dr-wrap" data-dr-session="1">
      <div class="dr-top">
        <button type="button" class="btn secondary small" id="dr-end">${icon('x')} End</button>
        <div class="dr-top-mid">
          <span class="dr-count">${tutor ? 'Question' : 'Exam'} ${s.i + 1} of ${n}</span>
          <span class="dr-score">${tutor ? right + ' correct so far' : answered + ' of ' + n + ' answered'}</span>
        </div>
        <span class="timer-inline dr-clock${!tutor && left <= 60000 ? ' is-low' : ''}" id="dr-timer" title="${tutor ? 'Time spent' : 'Time left'}">${clock(tutor ? elapsed() : left)}</span>
      </div>
      <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${pct(tutor ? s.i + (ans ? 1 : 0) : answered, n)}%"></div></div>
      ${tutor ? '' : `
      <div class="dr-nav" role="group" aria-label="Questions">
        ${s.items.map((it, idx) => `<button type="button" class="dr-dot${idx === s.i ? ' is-current' : ''}${s.answers[idx] ? ' is-done' : ''}" data-jump="${idx}" aria-label="Question ${idx + 1}${s.answers[idx] ? ', answered' : ', not answered'}"${idx === s.i ? ' aria-current="true"' : ''}>${idx + 1}</button>`).join('')}
      </div>`}
      <div class="card dr-card">
        <div class="dr-meta">
          <span class="pill pill-lav">${icon(topic.icon)} ${esc(topic.name)}</span>
          ${tutor ? `<span class="small muted">${esc(pub.short)} · ${esc(src.ref)}</span>` : ''}
        </div>
        <p class="dr-stem" tabindex="-1">${esc(q.stem)}</p>
        <div class="dr-options" role="group" aria-label="Answer choices">
          ${item.order.map((orig, pos) => optionHtml(q, item, pos, ans, reveal)).join('')}
        </div>
        ${reveal ? feedbackHtml(q, item, ans) : ''}
        ${reveal ? `
        <div class="dr-next-row">
          <button type="button" class="btn" id="dr-next">${icon(last ? 'award' : 'chevron-right')} ${last ? 'See results' : 'Next question'}</button>
          <span class="small muted">or press Enter</span>
        </div>` : ''}
        ${tutor ? '' : `
        <div class="dr-exam-row">
          <button type="button" class="btn secondary" id="dr-prev"${s.i === 0 ? ' disabled' : ''}>${icon('chevron-left')} Previous</button>
          <button type="button" class="btn secondary" id="dr-step">${last ? 'Finish' : 'Next'} ${icon('chevron-right')}</button>
          <span class="spacer"></span>
          <button type="button" class="btn" id="dr-finish">${icon('check')} Finish exam</button>
        </div>`}
      </div>
    </div>`;

    const root = view.querySelector('#dr-page');
    root.querySelector('#dr-end').addEventListener('click', endDrill);
    root.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.pick)));
    root.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => moveTo(+b.dataset.jump)));
    const next = root.querySelector('#dr-next');
    if (next) next.addEventListener('click', nextQuestion);
    const prev = root.querySelector('#dr-prev');
    if (prev) prev.addEventListener('click', () => moveTo(s.i - 1));
    const step = root.querySelector('#dr-step');
    if (step) step.addEventListener('click', () => (last ? finishExam() : moveTo(s.i + 1)));
    const fin = root.querySelector('#dr-finish');
    if (fin) fin.addEventListener('click', finishExam);

    if (focus === 'next') { const b = root.querySelector('#dr-next'); if (b) b.focus(); }
    else if (focus === 'stem') { const el = root.querySelector('.dr-stem'); if (el) el.focus({ preventScroll: true }); view.scrollTop = 0; window.scrollTo(0, 0); }
    else if (typeof focus === 'number') { const b = root.querySelector('[data-pick="' + focus + '"]'); if (b) b.focus({ preventScroll: true }); }
  }

  function optionHtml(q, item, pos, ans, reveal) {
    const orig = item.order[pos];
    const isRight = orig === q.answer;
    const picked = !!ans && ans.pick === pos;
    let cls = 'dr-opt';
    let mark = '';
    if (reveal) {
      if (isRight) { cls += ' is-correct'; mark = icon('check'); }
      else if (picked) { cls += ' is-wrong'; mark = icon('x'); }
      else cls += ' is-dim';
    } else if (picked) cls += ' is-picked';
    return `<button type="button" class="${cls}" data-pick="${pos}" aria-pressed="${picked}"${reveal ? ' disabled' : ''}>
      <span class="dr-letter" aria-hidden="true">${LETTERS[pos]}</span>
      <span class="dr-text">${esc(q.options[orig])}</span>
      ${mark ? `<span class="dr-mark" aria-hidden="true">${mark}</span>` : ''}
    </button>`;
  }

  function sourceHtml(q) {
    const src = B.sourceOf(q);
    const pub = B.pubOf(q);
    return `<p class="dr-src"><strong>Read more:</strong> ${esc(pub.title)}, ${esc(src.ref)} — <a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.title)} ${icon('external')}</a></p>
      <div class="dr-refs">${q.scriptures.map(pill).join('')}</div>`;
  }

  function optionAnalysisHtml(q, order) {
    const displayOrder = order || q.options.map((_, i) => i);
    const right = q.options[q.answer];
    return `<section class="dr-option-analysis" aria-label="Explanation for each answer choice">
      <h4>Why each choice is right or wrong</h4>
      <p class="dr-option-summary">${pill(q.why)}</p>
      <ol>${displayOrder.map((orig) => {
        const correct = orig === q.answer;
        const explanation = q.optionWhy && q.optionWhy[orig]
          ? q.optionWhy[orig]
          : correct
            ? 'Correct. This choice matches the evidence above and directly answers the question.'
            : `This choice is wrong because it claims “${q.options[orig]},” whereas the cited explanation establishes “${right}.” That is the decisive distinction needed to answer “${q.stem}” accurately.`;
        return `<li class="${correct ? 'is-right' : 'is-wrong'}"><strong>${correct ? 'Correct answer' : 'Not correct'}:</strong> ${esc(q.options[orig])}<p>${pill(explanation)}</p></li>`;
      }).join('')}</ol>
    </section>`;
  }

  function feedbackHtml(q, item, ans) {
    const rightPos = item.order.indexOf(q.answer);
    const ok = ans.correct;
    return `<div class="dr-feedback ${ok ? 'ok' : 'bad'}" role="status" aria-live="polite">
      <div class="dr-verdict">${icon(ok ? 'check-circle' : 'alert')} ${ok ? 'Correct' : 'Not quite — the right answer is ' + LETTERS[rightPos]}</div>
      ${optionAnalysisHtml(q, item.order)}
      ${sourceHtml(q)}
    </div>`;
  }

  function answer(pos) {
    const s = session;
    if (!s) return;
    const item = s.items[s.i];
    const q = B.get(item.id);
    if (!q || pos < 0 || pos > 4) return;
    if (s.mode === 'tutor' && s.answers[s.i]) return;   // the answer is already in
    s.answers[s.i] = { pick: pos, correct: item.order[pos] === q.answer, at: Date.now() };
    if (s.mode === 'tutor') renderSession(view(), 'next');
    else renderSession(view(), pos);   // exam: stay on the question, so that the answer can still be changed
  }
  function moveTo(idx) {
    const s = session;
    if (!s || idx < 0 || idx >= s.items.length) return;
    s.i = idx;
    renderSession(view(), 'stem');
  }
  function nextQuestion() {
    const s = session;
    if (!s) return;
    if (s.i + 1 < s.items.length) moveTo(s.i + 1);
    else finish('done');
  }

  async function endDrill() {
    const s = session;
    if (!s) return;
    if (s.answers.some(Boolean)) {
      const ok = await UI.confirm({
        title: 'End this drill?',
        message: s.mode === 'exam' ? 'Your answers so far will be saved. The questions you have not answered will not count.' : 'Your answers so far will be saved.',
        confirmLabel: 'End drill',
        cancelLabel: 'Keep going'
      });
      if (!ok || session !== s) return;
    }
    finish('ended');
  }
  async function finishExam() {
    const s = session;
    if (!s) return;
    const left = s.answers.filter((a) => !a).length;
    if (left) {
      const ok = await UI.confirm({
        title: 'Finish the exam?',
        message: left === 1 ? 'One question is still unanswered. It will be marked wrong.' : left + ' questions are still unanswered. They will be marked wrong.',
        confirmLabel: 'Finish',
        cancelLabel: 'Go back'
      });
      if (!ok || session !== s) return;
    }
    finish('done');
  }

  /* Save the finished drill and show the review. reason: 'done' | 'time' | 'ended' */
  function finish(reason) {
    const s = session;
    if (!s) return null;
    stopTicker();
    session = null;
    const now = Date.now();
    const d = store();
    const results = [];
    s.items.forEach((it, idx) => {
      const a = s.answers[idx];
      if (!a && reason === 'ended') return;                 // ended early: only what was answered
      results.push({ id: it.id, pick: a ? it.order[a.pick] : null, correct: !!(a && a.correct) });
    });
    if (!results.length) { if (mounted()) go('#/drill'); return null; }
    const score = results.filter((r) => r.correct).length;
    const attempt = {
      id: Store.uid(),
      createdAt: s.startedAt,
      finishedAt: now,
      mode: s.mode,
      topic: s.topic,
      pub: s.pub,
      label: s.label,
      total: results.length,
      score,
      ms: now - s.startedAt,
      limitMs: s.limitMs,
      reason,
      results
    };
    d.attempts.unshift(attempt);
    d.attempts = d.attempts.slice(0, 100);
    results.forEach((r) => {
      if (r.pick == null) return;                           // never reached: not counted as an answer
      const cur = d.seen[r.id] || { n: 0, ok: 0 };
      cur.n += 1;
      if (r.correct) cur.ok += 1;
      cur.at = now;
      d.seen[r.id] = cur;
    });
    Store.save();
    reviewFilter = 'all';
    if (mounted()) go('#/drill/review/' + attempt.id);
    else toast(reason === 'time' ? 'Time is up — your exam has been saved in Bible Drill.' : 'Your drill has been saved in Bible Drill.');
    return attempt;
  }

  /* ---------- results and review ---------- */
  function renderReview(view, a) {
    if (!a) {
      view.innerHTML = `<div id="dr-page">${header('history')}
        <div class="empty card"><div class="big">${icon('history')}</div><p>That drill result is no longer saved on this device.</p><a class="btn" href="#/drill">Back to Practice</a></div></div>`;
      wireHeader(view.querySelector('#dr-page'));
      return;
    }
    const total = a.total || 0;
    const percent = pct(a.score, total);
    const missed = a.results.filter((r) => !r.correct);
    const modeName = a.mode === 'exam' ? 'Timed exam' : 'Tutor';
    const verdict = percent === 100 ? 'Every answer right.' : percent >= 80 ? 'Well done.' : percent >= 60 ? 'Good start — look over the ones you missed.' : 'Keep going — read the explanations below, then try again.';
    const why = a.reason === 'time' ? ' · the time ran out' : a.reason === 'ended' ? ' · ended early' : '';

    /* how each topic went */
    const byTopic = new Map();
    a.results.forEach((r) => {
      const q = B.get(r.id);
      if (!q) return;
      const cur = byTopic.get(q.topic) || { topic: B.topicOf(q), total: 0, ok: 0 };
      cur.total += 1;
      if (r.correct) cur.ok += 1;
      byTopic.set(q.topic, cur);
    });
    const rows = Array.from(byTopic.values());

    const shown = reviewFilter === 'missed' ? missed : reviewFilter === 'correct' ? a.results.filter((r) => r.correct) : a.results;
    const filters = [['all', 'All', total], ['missed', 'Missed', missed.length], ['correct', 'Correct', total - missed.length]];

    view.innerHTML = `<div id="dr-page">
      <a class="back-link" href="#/drill">${icon('arrow-left')} Bible Drill</a>
      <div class="card dr-score-card mb">
        <div class="pill ${percent >= 80 ? 'pill-mint' : 'pill-pink'}">${icon(a.mode === 'exam' ? 'timer' : 'lightbulb')} ${modeName}</div>
        <div class="dr-score-big"><span class="dr-score-value">${a.score}</span><span class="dr-score-unit">of ${total}</span></div>
        <div class="dr-score-pct">${percent}% correct</div>
        <div class="dr-score-meta">${esc(a.label || 'All topics')} · ${duration(a.ms)}${a.mode === 'exam' && a.limitMs ? ' of ' + Math.round(a.limitMs / 60000) + ' min' : ''}${why} · ${when(a.finishedAt || a.createdAt)}</div>
        <p class="dr-verdict-line">${verdict}</p>
        <div class="dr-score-actions">
          ${missed.length ? `<button type="button" class="btn" id="dr-retry">${icon('refresh')} Practise the missed ones (${missed.length})</button>` : ''}
          <a class="btn secondary" href="#/drill">${icon('plus')} New drill</a>
          <a class="btn secondary" href="#/drill/history">${icon('history')} History</a>
        </div>
      </div>
      ${rows.length > 1 ? `
      <div class="card mb">
        <h3>${icon('chart')} By topic</h3>
        <div class="dr-break">
          ${rows.map((r) => `<div class="dr-break-row"><span>${esc(r.topic.name)}</span><span class="progress-track"><span class="progress-fill${r.ok === r.total ? ' done' : ''}" style="width:${pct(r.ok, r.total)}%"></span></span><span class="dr-break-num">${r.ok} / ${r.total}</span></div>`).join('')}
        </div>
      </div>` : ''}
      <div class="row space-between mb">
        <h2 class="dr-review-title">Review</h2>
        <div class="chips" role="group" aria-label="Show">
          ${filters.map((f) => `<button type="button" class="chip${reviewFilter === f[0] ? ' active' : ''}" data-filter="${f[0]}" aria-pressed="${reviewFilter === f[0]}">${f[1]} <span class="tab-count">${f[2]}</span></button>`).join('')}
        </div>
      </div>
      <div class="dr-review">
        ${shown.length ? shown.map((r) => reviewItemHtml(r, a.results.indexOf(r) + 1)).join('') : `<div class="empty card"><div class="big">${icon('check-circle')}</div><p>${reviewFilter === 'missed' ? 'Nothing missed here.' : 'Nothing to show.'}</p></div>`}
      </div>
    </div>`;

    const root = view.querySelector('#dr-page');
    root.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
      reviewFilter = b.dataset.filter;
      renderReview(view, a);
      const again = view.querySelector('[data-filter="' + reviewFilter + '"]');
      if (again) again.focus();
    }));
    const retry = root.querySelector('#dr-retry');
    if (retry) retry.addEventListener('click', () => start(view, { mode: 'tutor', ids: missed.map((r) => r.id), count: 0, shuffleQ: true, shuffleO: true, label: 'Missed questions' }));
  }

  function reviewItemHtml(r, num) {
    const q = B.get(r.id);
    if (!q) return '';
    const topic = B.topicOf(q);
    const right = q.options[q.answer];
    const picked = r.pick == null ? null : q.options[r.pick];
    return `<div class="card dr-q">
      <div class="dr-q-head">
        <span class="dr-num">${num}</span>
        <span class="pill ${r.correct ? 'pill-mint' : 'pill-pink'}">${icon(r.correct ? 'check' : 'x')} ${r.correct ? 'Correct' : picked == null ? 'Not answered' : 'Missed'}</span>
        <span class="small muted">${esc(topic.name)}</span>
      </div>
      <p class="dr-q-stem">${esc(q.stem)}</p>
      ${r.correct
        ? `<p class="dr-ans right">${icon('check')} ${esc(right)}</p>`
        : `${picked != null ? `<p class="dr-ans wrong">${icon('x')} You chose: ${esc(picked)}</p>` : ''}
           <p class="dr-ans right">${icon('check')} Right answer: ${esc(right)}</p>`}
      ${optionAnalysisHtml(q)}
      ${sourceHtml(q)}
    </div>`;
  }

  /* ---------- history ---------- */
  function renderHistory(view) {
    const list = store().attempts;
    view.innerHTML = `<div id="dr-page">
      ${header('history')}
      ${list.length ? `
      <div class="rows">
        ${list.map((a) => {
          const p = pct(a.score, a.total);
          const tail = a.reason === 'time' ? ' · the time ran out' : a.reason === 'ended' ? ' · ended early' : '';
          return `<div class="dr-hist-row">
            <div class="link-row" data-open="${esc(a.id)}" role="button" tabindex="0">
              <span class="tile ${a.mode === 'exam' ? 'tile-peach' : 'tile-mint'}" aria-hidden="true">${icon(a.mode === 'exam' ? 'timer' : 'lightbulb')}</span>
              <span class="lr-main">
                <span class="lr-title">${esc(a.label || 'All topics')} — ${a.score} of ${a.total} (${p}%)</span>
                <span class="lr-sub">${a.mode === 'exam' ? 'Timed exam' : 'Tutor'} · ${when(a.finishedAt || a.createdAt)} · ${duration(a.ms)}${tail}</span>
              </span>
              <span class="lr-chev" aria-hidden="true">${icon('chevron-right')}</span>
            </div>
            <button type="button" class="icon-btn" data-del="${esc(a.id)}" aria-label="Delete this result" title="Delete this result">${icon('trash')}</button>
          </div>`;
        }).join('')}
      </div>
      <div class="row mt">
        <button type="button" class="btn secondary small" id="dr-clear">${icon('trash')} Clear history</button>
        <span class="small muted">Your overall totals and the questions to revisit are kept.</span>
      </div>` : `
      <div class="empty card"><div class="big">${icon('history')}</div><p>Your finished drills will be listed here with the score and the full review.</p><a class="btn" href="#/drill">Start a drill</a></div>`}
    </div>`;

    const root = view.querySelector('#dr-page');
    wireHeader(root);
    root.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { reviewFilter = 'all'; location.hash = '#/drill/review/' + el.dataset.open; }));
    root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      if (UI.deleteWithUndo('drill.attempts', b.dataset.del, 'Drill result')) renderHistory(view);
    }));
    const clear = root.querySelector('#dr-clear');
    if (clear) clear.addEventListener('click', async () => {
      const ok = await UI.confirm({ title: 'Clear the history?', message: 'This removes the list of finished drills from this device. Your overall totals and the questions to revisit are kept.', confirmLabel: 'Clear history', danger: true });
      if (!ok) return;
      store().attempts = [];
      Store.save();
      toast('Drill history cleared');
      renderHistory(view);
    });
  }

  /* ---------- about ---------- */
  const ABOUT_STATS = {
    url: 'https://www.jw.org/en/jehovahs-witnesses/',
    items: [
      ['9,205,326', 'Jehovah’s Witnesses worldwide'],
      ['119,652', 'congregations'],
      ['241', 'countries and territories'],
      ['7,603,182', 'Bible courses conducted each month'],
      ['304,643', 'baptized during 2025'],
      ['20,635,015', 'attended the 2025 Memorial']
    ]
  };
  const ABOUT_LINKS = [
    ['About Jehovah’s Witnesses', 'https://www.jw.org/en/jehovahs-witnesses/', 'users'],
    ['Frequently Asked Questions', 'https://www.jw.org/en/jehovahs-witnesses/faq/', 'message'],
    ['Bible Questions Answered', 'https://www.jw.org/en/bible-teachings/questions/', 'book-open'],
    ['What Does the Bible Really Teach?', 'https://www.jw.org/en/library/books/bible-teach/', 'book'],
    ['Insight on the Scriptures', 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/', 'library'],
    ['New World Translation (Study Edition)', 'https://www.jw.org/en/library/bible/study-bible/books/', 'bible'],
    ['Our Meetings', 'https://www.jw.org/en/jehovahs-witnesses/meetings/', 'calendar'],
    ['The Memorial of Jesus’ Death', 'https://www.jw.org/en/jehovahs-witnesses/memorial/', 'wine'],
    ['Conventions', 'https://www.jw.org/en/jehovahs-witnesses/conventions/', 'calendar-days']
  ];
  const ext = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('external')}</a>`;

  function renderAbout(view) {
    const pubs = B.pubCounts();
    const sources = B.sourceCounts();
    view.innerHTML = `<div id="dr-page" class="dr-about">
      ${header('about')}
      <section class="card mb">
        <h3>${icon('users')} Who are Jehovah’s Witnesses?</h3>
        <p>Jehovah’s Witnesses are a worldwide Christian religion. They are best known for going from door to door to teach the Bible, for staying out of war and politics, and for letting the Bible guide everyday decisions about such matters as blood, holidays and family life. They have no paid clergy: every Witness is a minister.</p>
        <p>This drill is a personal study tool. It is not published by Jehovah’s Witnesses and is not affiliated with the Watch Tower Bible and Tract Society. Every question and explanation is written in our own words, and each one links to the official article it was checked against, so that you can read the source for yourself.</p>
        <div class="dr-stats">
          ${ABOUT_STATS.items.map((s) => `<div class="stat-card"><div class="stat-val">${s[0]}</div><div class="stat-lbl">${s[1]}</div></div>`).join('')}
        </div>
        <p class="small muted">Figures reproduced from the “About Jehovah’s Witnesses” page; see the source for current figures. ${ext(ABOUT_STATS.url, 'Open the official page')}.</p>
      </section>

      <section class="card mb">
        <h3>${icon('book-open')} What do they believe?</h3>
        <ul class="dr-list">
          <li><strong>God.</strong> Jehovah is the only true God and the Creator, and the Bible uses his personal name. The Trinity is not a Bible teaching. ${ext(B.SOURCES['bh-name'].url, 'God’s name')}</li>
          <li><strong>Jesus Christ.</strong> Jesus is God’s Son and the promised Messiah, not Almighty God. Before he came to earth he was Michael the archangel. He died on a stake, was raised from the dead, and his perfect human life is the ransom. ${ext(B.SOURCES['bh-michael'].url, 'Michael')}</li>
          <li><strong>The holy spirit.</strong> God’s active force, not a person. ${ext(B.SOURCES['q-holyspirit'].url, 'The holy spirit')}</li>
          <li><strong>The Bible.</strong> The inspired Word of God — accurate, practical and full of fulfilled prophecy. ${ext(B.SOURCES['bh-2'].url, 'The Bible')}</li>
          <li><strong>God’s Kingdom.</strong> A real government in heaven, established in 1914, with Jesus as King and 144,000 associate kings and priests. It will turn the earth into a paradise. ${ext(B.SOURCES['q-1914'].url, '1914')}</li>
          <li><strong>The dead.</strong> The dead are unconscious, like people asleep, and the hope is the resurrection. Hellfire is not a Bible teaching. ${ext(B.SOURCES['q-hell'].url, 'Is hell real?')}</li>
          <li><strong>The soul.</strong> The whole living person, and it is mortal. ${ext(B.SOURCES['q-soul'].url, 'The soul')}</li>
          <li><strong>Blood.</strong> Christians abstain from whole blood. Each Witness decides personally about blood components and about procedures that use their own blood, and they seek good medical care. ${ext(B.SOURCES['faq-blood'].url, 'Blood transfusions')}</li>
          <li><strong>Holidays.</strong> Holidays rooted in the worship of other gods or in unscriptural teachings are not celebrated; other occasions are a personal decision. ${ext(B.SOURCES['faq-holidays'].url, 'Holidays')}</li>
          <li><strong>Political neutrality.</strong> Witnesses do not lobby, vote for candidates or run for office, but they obey the law, pay taxes and pray for rulers. ${ext(B.SOURCES['faq-neutrality'].url, 'Neutrality')}</li>
          <li><strong>True religion.</strong> Jesus said that true worship is recognized by its “fruits”: Bible truth, love, respect for God’s name, and no paid clergy. ${ext(B.SOURCES['q-true'].url, 'Finding the true religion')}</li>
        </ul>
      </section>

      <section class="card mb">
        <h3>${icon('shield')} How are they organized?</h3>
        <ul class="dr-list">
          <li><strong>Congregation.</strong> A body of elders supervises each congregation, following the pattern of the first century. ${ext(B.SOURCES['faq-congregations'].url, 'How congregations are organized')}</li>
          <li><strong>Circuit.</strong> About 20 congregations form a circuit, and a traveling circuit overseer visits them. ${ext(B.SOURCES['faq-congregations'].url, 'Circuits')}</li>
          <li><strong>Governing Body.</strong> A small group of mature Christians at the world headquarters in Warwick, New York, provides Bible-based instruction and directs the worldwide work. Its members are not the leaders of the organization: they look to the Bible, and Jesus Christ is the Head. ${ext(B.SOURCES['faq-governing'].url, 'The Governing Body')}</li>
          <li><strong>No paid ministry.</strong> No one is paid for preaching or for serving as an elder. There is no tithing; the work is financed by voluntary donations. ${ext(B.SOURCES['faq-pay'].url, 'Are Witnesses paid?')}</li>
          <li><strong>Meetings.</strong> Two meetings a week are open to the public, with songs and prayer. No collections are taken. ${ext('https://www.jw.org/en/jehovahs-witnesses/meetings/', 'Our meetings')}</li>
          <li><strong>The Memorial.</strong> Once a year, on Nisan 14, the death of Jesus is remembered with a Bible-based talk, a song and prayer. All are welcome, and no collection is taken. The dates listed on jw.org are Monday, March 22, 2027; Sunday, April 9, 2028; and Thursday, March 29, 2029. ${ext('https://www.jw.org/en/jehovahs-witnesses/memorial/', 'The Memorial')}</li>
          <li><strong>Conventions.</strong> Three-day regional conventions are held each year. Admission is free and no collections are taken. ${ext('https://www.jw.org/en/jehovahs-witnesses/conventions/', 'Conventions')}</li>
          <li><strong>History.</strong> The modern-day organization began in the 1870s with a small group of Bible students near Pittsburgh, Pennsylvania. Charles Taze Russell took the lead in that Bible education work and was the first editor of <em>The Watchtower</em>; he was not the founder of a new religion. The name “Jehovah’s Witnesses” was adopted in 1931. ${ext(B.SOURCES['faq-founder'].url, 'Who was the founder?')}</li>
          <li><strong>Becoming one.</strong> A person learns what the Bible teaches, puts it into practice, dedicates himself or herself to Jehovah, and is baptized. ${ext(B.SOURCES['faq-become'].url, 'How to become one')}</li>
        </ul>
      </section>

      <section class="card mb">
        <h3>${icon('library')} Where the questions come from</h3>
        <p>The bank has ${B.QUESTIONS.length} questions in ${B.TOPICS.length} topics, drawn from ${pubs.length} publications and ${sources.length} specific chapters, entries or articles. Open a publication to see what each question was checked against.</p>
        ${pubs.map((p) => {
          const mine = sources.filter((s) => s.src.pub === p.id);
          return `<details class="dr-details">
            <summary><span class="tile sm tile-sand" aria-hidden="true">${icon(p.pub.kind === 'Book' || p.pub.kind === 'Reference work' ? 'book' : 'file')}</span>
              <span class="dr-details-title">${esc(p.pub.title)}</span>
              <span class="tab-count">${p.n}</span></summary>
            <div class="dr-details-body">
              <p class="small muted">${esc(p.pub.kind)} · ${esc(p.pub.about)} ${ext(p.pub.url, 'Open the publication')}</p>
              <div class="dr-src-list">
                ${mine.map((s) => `<div class="dr-src-item">
                  <h4>${esc(s.src.ref)} — ${esc(s.src.title)}</h4>
                  <p>${esc(s.src.summary)}</p>
                  <p class="dr-src-link">${ext(s.src.url, 'Read the official article')}${s.n > 1 ? ` <span class="small muted">· ${s.n} questions</span>` : ''}</p>
                </div>`).join('')}
              </div>
            </div>
          </details>`;
        }).join('')}
      </section>

      <section class="card mb">
        <h3>${icon('external')} Official pages on jw.org</h3>
        <div class="rows">
          ${ABOUT_LINKS.map((l) => `<a class="link-row" href="${esc(l[1])}" target="_blank" rel="noopener noreferrer">
            <span class="tile sm tile-lav" aria-hidden="true">${icon(l[2])}</span>
            <span class="lr-main"><span class="lr-title">${esc(l[0])}</span><span class="lr-sub">${esc(l[1].replace(/^https:\/\/(www\.)?/, ''))}</span></span>
            <span class="lr-chev" aria-hidden="true">${icon('external')}</span>
          </a>`).join('')}
        </div>
        <p class="small muted">The question bank was last updated on ${esc(B.UPDATED)}.</p>
      </section>
    </div>`;
    wireHeader(view.querySelector('#dr-page'));
  }

  /* ---------- keyboard: 1–5 or A–E choose, Enter moves on ---------- */
  document.addEventListener('keydown', (e) => {
    const s = session;
    if (!s || e.metaKey || e.ctrlKey || e.altKey) return;
    const root = document.getElementById('dr-page');
    if (!root || !root.dataset.drSession || modalOpen()) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key;
    if (/^[1-5]$/.test(k)) { e.preventDefault(); answer(+k - 1); return; }
    if (/^[a-e]$/i.test(k)) { e.preventDefault(); answer(k.toLowerCase().charCodeAt(0) - 97); return; }
    if (k === 'Enter' && tag !== 'BUTTON') {
      e.preventDefault();
      if (s.mode === 'tutor') { if (s.answers[s.i]) nextQuestion(); }
      else if (s.i + 1 < s.items.length) moveTo(s.i + 1);
      else finishExam();
    }
  });

  function render(view, params) {
    if (!B) {
      const generation = ++renderGeneration;
      const requestedHash = location.hash;
      view.innerHTML = `<div class="empty card" role="status" aria-live="polite"><div class="big">${icon('book-open')}</div><p>Loading Bible Drill questions…</p></div>`;
      loadBank().then(() => {
        if (generation === renderGeneration && location.hash === requestedHash) render(view, params);
      }).catch(() => {
        if (generation !== renderGeneration || location.hash !== requestedHash) return;
        view.innerHTML = `<div class="empty card"><div class="big">${icon('alert')}</div><p>The Bible Drill question bank could not be loaded. Check your connection and try again.</p><button class="btn secondary" id="dr-bank-retry">Try again</button></div>`;
        view.querySelector('#dr-bank-retry').addEventListener('click', () => render(view, params));
      });
      return;
    }
    if (!B.QUESTIONS.length) {
      view.innerHTML = `<div class="empty card"><div class="big">${icon('alert')}</div><p>The Bible Drill question bank is empty.</p></div>`;
      return;
    }
    const tab = params[0] || '';
    if (tab === 'review') { const a = Store.one('drill.attempts', params[1]); if (a) return renderReview(view, a); return renderReview(view, null); }
    if (tab === 'history') return renderHistory(view);
    if (tab === 'about') return renderAbout(view);
    if (session) {
      if (session.mode === 'exam' && remaining() <= 0) { finish('time'); return; }
      runTicker();
      return renderSession(view, null);
    }
    renderHome(view);
  }

  return { render, start, finish, isRunning: () => !!session };
})();

Views.drill = function (view, params) { Drill.render(view, params); };
