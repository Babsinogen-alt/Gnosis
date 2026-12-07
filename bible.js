/* Gnosis — Bible study: JW.org Study Bible (WOL) integration + deep local study tools.
   Verse text is fetched/linked from JW.org when online and cached on-device for offline use.
   All study notes, highlights, plans and memory verses are 100% local. */
const BibleLib = (() => {
  const BOOK_LIST = [
    ['Genesis',1,['gen','ge']],['Exodus',2,['ex','exo']],['Leviticus',3,['lev','lv']],['Numbers',4,['num','nu']],['Deuteronomy',5,['deut','dt']],
    ['Joshua',6,['josh']],['Judges',7,['judg']],['Ruth',8,['ru']],['1 Samuel',9,['1sam','1sa']],['2 Samuel',10,['2sam','2sa']],
    ['1 Kings',11,['1kgs','1ki']],['2 Kings',12,['2kgs','2ki']],['1 Chronicles',13,['1chr','1ch']],['2 Chronicles',14,['2chr','2ch']],
    ['Ezra',15,['ezr']],['Nehemiah',16,['neh']],['Esther',17,['est']],['Job',18,['jb']],['Psalms',19,['ps','psa','psalm']],
    ['Proverbs',20,['prov','pr']],['Ecclesiastes',21,['eccl']],['Song of Solomon',22,['song','cant']],['Isaiah',23,['isa']],['Jeremiah',24,['jer']],
    ['Lamentations',25,['lam']],['Ezekiel',26,['ezek']],['Daniel',27,['dan']],['Hosea',28,['hos']],['Joel',29,['joel']],
    ['Amos',30,['amo']],['Obadiah',31,['obad']],['Jonah',32,['jon']],['Micah',33,['mic']],['Nahum',34,['nah']],
    ['Habakkuk',35,['hab']],['Zephaniah',36,['zeph']],['Haggai',37,['hag']],['Zechariah',38,['zech']],['Malachi',39,['mal']],
    ['Matthew',40,['matt','mt']],['Mark',41,['mk']],['Luke',42,['luk','lk']],['John',43,['joh','jn']],['Acts',44,['ac']],
    ['Romans',45,['rom','ro']],['1 Corinthians',46,['1cor','1co']],['2 Corinthians',47,['2cor','2co']],['Galatians',48,['gal']],['Ephesians',49,['eph']],
    ['Philippians',50,['phil']],['Colossians',51,['col']],['1 Thessalonians',52,['1thess']],['2 Thessalonians',53,['2thess']],['1 Timothy',54,['1tim']],
    ['2 Timothy',55,['2tim']],['Titus',56,['tit']],['Philemon',57,['phlm']],['Hebrews',58,['heb']],['James',59,['jas']],
    ['1 Peter',60,['1pet']],['2 Peter',61,['2pet']],['1 John',62,['1john','1jn']],['2 John',63,['2john']],['3 John',64,['3john']],['Jude',65,['jude']],['Revelation',66,['rev']]
  ];
  function normRef(input) {
    const m = String(input || '').trim().match(/^([1-3]?\s*[A-Za-z.]+)\s+(\d+)\s*(?::\s*(\d+)(?:\s*[-–]\s*\d+)?)?$/);
    if (!m) return null;
    const key = m[1].toLowerCase().replace(/[\s.]+/g, '');
    const book = BOOK_LIST.find((b) => b[0].toLowerCase().replace(/\s+/g, '') === key || b[2].includes(key));
    if (!book) return null;
    return { book: book[0], num: book[1], chapter: parseInt(m[2], 10), verse: m[3] ? parseInt(m[3], 10) : null, label: book[0] + ' ' + m[2] + (m[3] ? ':' + m[3] : '') };
  }
  function wolUrl(r) {
    const base = 'https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/' + r.num + '/' + r.chapter;
    return r.verse ? base + '#v=' + r.num + ':' + r.chapter + ':' + r.verse : base;
  }
  return { normRef, wolUrl, BOOK_LIST };
})();

Views.bible = function (view, params) {
  const db = Store.get();
  const refParam = params[0] ? decodeURIComponent(params[0]) : null;
  const r = refParam ? BibleLib.normRef(refParam) : null;
  const studies = db.bible.studies.slice().sort((a, b) => b.createdAt - a.createdAt);
  const plan = db.bible.plan;
  const memory = db.bible.memory;
  const cachedRefs = Object.keys(db.bible.verses).sort();
  const study = r ? studies.find((s) => s.ref === r.label) : null;
  const cached = r ? Store.bibleVerse(r.label) : null;

  view.innerHTML = `
    <h1 class="page-title">📜 Bible study</h1>
    <p class="page-sub">Connected to the <strong>JW.org Study Bible</strong> (NWT Study Edition via Watchtower Online Library) when online — cached verses and all your study notes work fully offline.</p>

    <div class="card form-card">
      <label>Look up a verse or chapter (e.g. John 3:16, Psalm 23, Romans 8:28)</label>
      <div class="row">
        <input type="text" id="b-ref" value="${esc(refParam || '')}" placeholder="John 3:16" style="flex:1" list="b-refs">
        <datalist id="b-refs">${cachedRefs.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
        <button class="btn" id="b-go">Open</button>
      </div>
      ${r ? `
      <div class="card mt" style="background:var(--bg-soft)" id="verse-panel">
        <div class="row space-between">
          <h3 style="margin:0">${esc(r.label)}</h3>
          <a class="btn secondary small" href="${BibleLib.wolUrl(r)}" target="_blank" rel="noopener">↗ Open in JW.org Study Bible</a>
        </div>
        <div class="mt" id="verse-text">
          ${cached ? `<p style="font-size:16px">“${esc(cached.text)}”</p><p class="small muted">Cached on this device ${new Date(cached.fetchedAt).toLocaleString()} · ${esc(cached.source)}</p>`
            : '<p class="muted">Not cached on this device yet — fetch it while online, or open it on JW.org and paste the text below.</p>'}
        </div>
        <div class="row mt">
          <button class="btn small" id="b-fetch">🌐 Try fetching from JW.org</button>
        </div>
        <details class="mt"><summary class="small muted" style="cursor:pointer">Paste verse text from JW.org to cache it offline</summary>
          <textarea id="b-paste" placeholder="Paste the verse text here…" style="min-height:70px"></textarea>
          <button class="btn secondary small mt" id="b-paste-save">💾 Cache this verse</button>
        </details>
        <hr style="border:none;border-top:1px solid var(--line);margin:16px 0">
        <h3>✎ My study of ${esc(r.label)}</h3>
        <label>Highlight</label>
        <div class="chips" id="b-hl">
          ${['', 'yellow', 'green', 'blue', 'pink'].map((c) => `<button class="chip hl ${c} ${(study && study.highlight === c) ? 'active' : ''}" data-hl="${c}" style="${c ? 'background:var(--hl-' + c + ')' : ''}">${c || 'none'}</button>`).join('')}
        </div>
        <label>Cross-references</label><input type="text" id="b-xref" value="${esc(study ? study.xrefs || '' : '')}" placeholder="e.g. 1 John 4:9; Romans 5:8">
        <label>Tags</label><input type="text" id="b-tags" value="${esc(study ? (study.tags || '') : '')}" placeholder="love, hope">
        <label>Notes & insights</label><textarea id="b-note" placeholder="What does this verse teach? How does it apply?">${esc(study ? study.note || '' : '')}</textarea>
        <div class="row mt">
          <button class="btn" id="b-save-study">💾 Save study note</button>
          <button class="btn secondary" id="b-plan">➕ Add to reading plan</button>
          <button class="btn secondary" id="b-mem">🧠 Add to memory list</button>
        </div>
      </div>` : ''}
    </div>

    <div class="grid grid-2 mt-lg">
      <section class="card">
        <h3>✎ My study notes (${studies.length})</h3>
        <div class="list">
          ${studies.length === 0 ? '<p class="muted small">No study notes yet — look up a verse and take notes.</p>' : studies.map((s) => `
            <div class="list-item" data-open="${esc(s.ref)}">
              <span class="li-title">${s.highlight ? `<span class="hl-dot" style="background:var(--hl-${s.highlight})"></span>` : ''}${esc(s.ref)}</span>
              <div class="li-meta">${esc(s.xrefs || '')}${s.tags ? ' · ' + esc(s.tags) : ''}</div>
              <div class="small muted" style="margin-top:4px">${esc((s.note || '').slice(0, 110))}</div>
            </div>`).join('')}
        </div>
      </section>
      <section class="card">
        <h3>🗓 Reading plan (${plan.filter((p) => p.done).length}/${plan.length} done)</h3>
        <div class="row"><input type="text" id="b-plan-in" placeholder="e.g. Psalm 23" style="flex:1"><button class="btn secondary" id="b-plan-add">+</button></div>
        <div class="list mt">
          ${plan.length === 0 ? '<p class="muted small">Build a personal reading plan.</p>' : plan.map((p) => `
            <div class="row" style="gap:8px">
              <input type="checkbox" data-plan="${p.id}" ${p.done ? 'checked' : ''} style="width:auto">
              <a href="#/bible/${encodeURIComponent(p.ref)}" style="flex:1;color:var(--ink);${p.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(p.ref)}</a>
              <button class="icon-btn-card" data-plan-del="${p.id}">🗑</button>
            </div>`).join('')}
        </div>
      </section>
      <section class="card">
        <h3>🧠 Scripture memory</h3>
        <div class="list">
          ${memory.length === 0 ? '<p class="muted small">Add verses you want to memorize and track your progress.</p>' : memory.map((m) => `
            <div class="row" style="gap:8px">
              <a href="#/bible/${encodeURIComponent(m.ref)}" style="flex:1;color:var(--ink)">${esc(m.ref)}</a>
              <span class="badge ${m.level >= 3 ? 'green' : m.level >= 1 ? 'amber' : ''}">${['new', 'learning', 'reviewing', 'mastered'][m.level]}</span>
              <button class="icon-btn-card" data-mem-up="${m.id}">▲</button>
              <button class="icon-btn-card" data-mem-del="${m.id}">🗑</button>
            </div>`).join('')}
        </div>
      </section>
      <section class="card">
        <h3>💾 Verses cached for offline (${cachedRefs.length})</h3>
        <div class="chips">
          ${cachedRefs.length === 0 ? '<p class="muted small">Nothing cached yet.</p>' : cachedRefs.map((x) => `<a class="chip" href="#/bible/${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}
        </div>
      </section>
    </div>`;

  view.querySelector('#b-go').addEventListener('click', () => {
    const v = view.querySelector('#b-ref').value;
    if (!BibleLib.normRef(v)) { toast('Enter a reference like "John 3:16"'); return; }
    location.hash = '#/bible/' + encodeURIComponent(v.trim());
  });
  view.querySelector('#b-ref').addEventListener('keydown', (e) => { if (e.key === 'Enter') view.querySelector('#b-go').click(); });

  if (r) {
    const fetchBtn = view.querySelector('#b-fetch');
    fetchBtn.addEventListener('click', async () => {
      fetchBtn.textContent = '⏳ Fetching…'; fetchBtn.disabled = true;
      try {
        const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 8000);
        const resp = await fetch(BibleLib.wolUrl(r), { signal: ctrl.signal });
        clearTimeout(to);
        const html = await resp.text();
        const m = html.match(new RegExp('(?:<p[^>]*class="[^"]*"[^>]*>)?\\s*' + (r.verse || '') + '\\s*[“"]([^<]{20,600})', 'i')) || html.match(/[“"]([^”"]{30,600})[”"]/);
        if (m && m[1]) { Store.saveVerse(r.label, m[1].trim()); toast('Verse cached ✓ works offline now'); Views.bible(view, params); }
        else { toast('Could not extract the verse — use the JW.org link or paste below'); fetchBtn.textContent = '🌐 Try fetching from JW.org'; fetchBtn.disabled = false; }
      } catch (e) {
        toast('Direct fetch blocked (offline/CORS) — open on JW.org and paste, or try again later');
        fetchBtn.textContent = '🌐 Try fetching from JW.org'; fetchBtn.disabled = false;
      }
    });
    const ps = view.querySelector('#b-paste-save');
    if (ps) ps.addEventListener('click', () => {
      const t = view.querySelector('#b-paste').value.trim();
      if (t.length < 10) { toast('Paste the verse text first'); return; }
      Store.saveVerse(r.label, t); toast('Cached ✓'); Views.bible(view, params);
    });
    let hl = study ? study.highlight || '' : '';
    view.querySelectorAll('#b-hl .chip').forEach((c) => c.addEventListener('click', () => {
      hl = c.dataset.hl;
      view.querySelectorAll('#b-hl .chip').forEach((x) => x.classList.toggle('active', x === c));
    }));
    view.querySelector('#b-save-study').addEventListener('click', () => {
      const data = { ref: r.label, note: view.querySelector('#b-note').value, xrefs: view.querySelector('#b-xref').value.trim(), tags: view.querySelector('#b-tags').value.trim(), highlight: hl };
      const existing = Store.get().bible.studies.find((s) => s.ref === r.label);
      if (existing) Store.update('bible.studies', existing.id, data); else Store.insert('bible.studies', data);
      toast('Study note saved ✓'); Views.bible(view, params);
    });
    view.querySelector('#b-plan').addEventListener('click', () => {
      const plan2 = Store.get().bible.plan;
      if (!plan2.find((p) => p.ref === r.label)) { Store.insert('bible.plan', { ref: r.label, done: false }); toast('Added to reading plan 🗓'); }
      else toast('Already in your reading plan');
    });
    view.querySelector('#b-mem').addEventListener('click', () => {
      const mem = Store.get().bible.memory;
      if (!mem.find((m) => m.ref === r.label)) { Store.insert('bible.memory', { ref: r.label, level: 0 }); toast('Added to memory list 🧠'); }
      else toast('Already in memory list');
    });
  }

  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/bible/' + encodeURIComponent(el.dataset.open); }));
  const planIn = view.querySelector('#b-plan-in');
  view.querySelector('#b-plan-add').addEventListener('click', () => {
    const v = planIn.value.trim();
    if (!BibleLib.normRef(v)) { toast('Enter a valid reference like "Psalm 23"'); return; }
    Store.insert('bible.plan', { ref: BibleLib.normRef(v).label, done: false }); Views.bible(view, []);
  });
  view.querySelectorAll('[data-plan]').forEach((c) => c.addEventListener('change', () => {
    const p = Store.get().bible.plan.find((x) => x.id === c.dataset.plan); if (p) { p.done = c.checked; Store.get(); localStorage.setItem('myjoylab.db.v1', JSON.stringify(Store.get())); }
  }));
  view.querySelectorAll('[data-plan-del]').forEach((b) => b.addEventListener('click', () => { Store.remove('bible.plan', b.dataset.planDel); Views.bible(view, []); }));
  view.querySelectorAll('[data-mem-up]').forEach((b) => b.addEventListener('click', () => {
    const m = Store.get().bible.memory.find((x) => x.id === b.dataset.memUp);
    if (m) { m.level = Math.min(3, m.level + 1); localStorage.setItem('myjoylab.db.v1', JSON.stringify(Store.get())); Views.bible(view, []); }
  }));
  view.querySelectorAll('[data-mem-del]').forEach((b) => b.addEventListener('click', () => { Store.remove('bible.memory', b.dataset.memDel); Views.bible(view, []); }));
};
