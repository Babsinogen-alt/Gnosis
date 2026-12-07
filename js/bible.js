/* Gnosis — Bible study: JW.org Study Bible (WOL) integration + deep local study tools.
   Verse text can be linked/cached from JW.org when online and stays available 100% offline.
   All study notes, highlights, reading plans, and memory verses live privately on-device. */
const BibleLib = (() => {
  const BOOK_LIST = [
    ['Genesis', 1, ['gen', 'ge']], ['Exodus', 2, ['ex', 'exo']], ['Leviticus', 3, ['lev', 'lv']], ['Numbers', 4, ['num', 'nu']], ['Deuteronomy', 5, ['deut', 'dt']],
    ['Joshua', 6, ['josh']], ['Judges', 7, ['judg']], ['Ruth', 8, ['ru']], ['1 Samuel', 9, ['1sam', '1sa']], ['2 Samuel', 10, ['2sam', '2sa']],
    ['1 Kings', 11, ['1kgs', '1ki']], ['2 Kings', 12, ['2kgs', '2ki']], ['1 Chronicles', 13, ['1chr', '1ch']], ['2 Chronicles', 14, ['2chr', '2ch']],
    ['Ezra', 15, ['ezr']], ['Nehemiah', 16, ['neh']], ['Esther', 17, ['est']], ['Job', 18, ['jb']], ['Psalm', 19, ['ps', 'psa', 'psalms']],
    ['Proverbs', 20, ['prov', 'pr']], ['Ecclesiastes', 21, ['eccl']], ['Song of Solomon', 22, ['song', 'cant']], ['Isaiah', 23, ['isa']], ['Jeremiah', 24, ['jer']],
    ['Lamentations', 25, ['lam']], ['Ezekiel', 26, ['ezek']], ['Daniel', 27, ['dan']], ['Hosea', 28, ['hos']], ['Joel', 29, ['joel']],
    ['Amos', 30, ['amo']], ['Obadiah', 31, ['obad']], ['Jonah', 32, ['jon']], ['Micah', 33, ['mic']], ['Nahum', 34, ['nah']],
    ['Habakkuk', 35, ['hab']], ['Zephaniah', 36, ['zeph']], ['Haggai', 37, ['hag']], ['Zechariah', 38, ['zech']], ['Malachi', 39, ['mal']],
    ['Matthew', 40, ['matt', 'mt']], ['Mark', 41, ['mk']], ['Luke', 42, ['luk', 'lk']], ['John', 43, ['joh', 'jn']], ['Acts', 44, ['ac']],
    ['Romans', 45, ['rom', 'ro']], ['1 Corinthians', 46, ['1cor', '1co']], ['2 Corinthians', 47, ['2cor', '2co']], ['Galatians', 48, ['gal']], ['Ephesians', 49, ['eph']],
    ['Philippians', 50, ['phil']], ['Colossians', 51, ['col']], ['1 Thessalonians', 52, ['1thess']], ['2 Thessalonians', 53, ['2thess']], ['1 Timothy', 54, ['1tim']],
    ['2 Timothy', 55, ['2tim']], ['Titus', 56, ['tit']], ['Philemon', 57, ['phlm']], ['Hebrews', 58, ['heb']], ['James', 59, ['jas']],
    ['1 Peter', 60, ['1pet']], ['2 Peter', 61, ['2pet']], ['1 John', 62, ['1john', '1jn']], ['2 John', 63, ['2john']], ['3 John', 64, ['3john']], ['Jude', 65, ['jude']], ['Revelation', 66, ['rev']]
  ];

  function normRef(input) {
    const m = String(input || '').trim().match(/^([1-3]?\s*[A-Za-z. ]+?)\s+(\d+)\s*(?::\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
    if (!m) return null;
    const key = m[1].toLowerCase().replace(/[\s.]+/g, '');
    const book = BOOK_LIST.find((b) => b[0].toLowerCase().replace(/\s+/g, '') === key || b[2].includes(key));
    if (!book) return null;
    const vPart = m[3] ? ':' + parseInt(m[3], 10) + (m[4] ? '-' + parseInt(m[4], 10) : '') : '';
    return {
      book: book[0],
      num: book[1],
      chapter: parseInt(m[2], 10),
      verse: m[3] ? parseInt(m[3], 10) : null,
      label: book[0] + ' ' + parseInt(m[2], 10) + vPart
    };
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
  const studies = Store.list('bible.studies').sort((a, b) => b.createdAt - a.createdAt);
  const plan = Store.list('bible.plan');
  const memory = Store.list('bible.memory');
  const cachedRefs = Object.keys(db.bible.verses || {}).sort();
  const study = r ? studies.find((s) => s.ref === r.label) : null;
  const cached = r ? Store.bibleVerse(r.label) : null;

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Bible Study &amp; Scripture Memory</h1>
        <p class="page-sub">Direct lookup to the <strong>JW.org Study Bible</strong> (Watchtower Online Library) with offline verse caching, highlights, reading plan, and mastery tracker.</p>
      </div>
    </div>

    <div class="card">
      <label style="margin-top:0">Look up any scripture or chapter (e.g. Proverbs 3:5, Psalm 23:1, Isaiah 41:10, Matthew 5)</label>
      <div class="row">
        <input type="text" id="b-ref" value="${esc(r ? r.label : (refParam || ''))}" placeholder="e.g. Proverbs 3:5" style="flex:1;max-width:420px" list="b-refs">
        <datalist id="b-refs">${cachedRefs.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
        <button class="btn" id="b-go">📜 Open scripture</button>
      </div>
      <div class="chips mt">
        <span class="small muted" style="align-self:center;margin-right:4px">Quick open:</span>
        ${['Psalm 23:1', 'Proverbs 3:5', 'Isaiah 41:10', 'John 3:16', 'Philippians 4:6-7'].map((qRef) => `<a class="chip" href="#/bible/${encodeURIComponent(qRef)}">${qRef}</a>`).join('')}
      </div>

      ${r ? `
      <div class="card mt" style="background:var(--bg-soft);box-shadow:none" id="verse-panel">
        <div class="row space-between">
          <h3 style="margin:0;font-size:20px">${esc(r.label)}</h3>
          <a class="btn secondary small" href="${BibleLib.wolUrl(r)}" target="_blank" rel="noopener">↗ Open in JW.org Study Bible</a>
        </div>

        <div class="mt" id="verse-text">
          ${cached
            ? `<blockquote class="scripture-quote">“${esc(cached.text)}”</blockquote>
               <p class="small muted">Cached offline ${new Date(cached.fetchedAt).toLocaleDateString()} · ${esc(cached.source)}</p>`
            : '<p class="muted small">Verse text is not cached locally yet — click <strong>Fetch from JW.org</strong> while online, or paste the verse below to save it permanently offline.</p>'}
        </div>

        <div class="row mt">
          <button class="btn secondary small" id="b-fetch">🌐 Try fetching from JW.org</button>
          <button class="btn secondary small" id="b-plan">➕ Reading plan</button>
          <button class="btn secondary small" id="b-mem">🧠 Memorise</button>
        </div>

        <details class="mt">
          <summary class="small" style="cursor:pointer;font-weight:600;color:var(--accent-deep)">Paste or edit offline verse text</summary>
          <textarea id="b-paste" placeholder="Paste the verse text from JW.org here so it stays available offline…" style="min-height:76px;margin-top:8px">${esc(cached ? cached.text : '')}</textarea>
          <button class="btn secondary small mt" id="b-paste-save">💾 Save verse offline</button>
        </details>

        <hr>
        <h3>✎ Personal Study Note — ${esc(r.label)}</h3>
        <label>Highlight colour</label>
        <div class="chips" id="b-hl">
          ${['', 'yellow', 'green', 'blue', 'pink'].map((c) => `<button type="button" class="chip hl ${c} ${((study && study.highlight) || '') === c ? 'active' : ''}" data-hl="${c}">${c || 'None'}</button>`).join('')}
        </div>
        <div class="grid grid-2" style="gap:10px">
          <div><label>Cross-references</label><input type="text" id="b-xref" value="${esc(study ? study.xrefs || '' : '')}" placeholder="e.g. Psalm 37:5; Romans 8:28"></div>
          <div><label>Study tags</label><input type="text" id="b-tags" value="${esc(study ? (study.tags || '') : '')}" placeholder="faith, peace, ministry"></div>
        </div>
        <label>Meditation &amp; practical application</label>
        <textarea id="b-note" placeholder="What does this teach about Jehovah? How can I apply it or use it to encourage others?">${esc(study ? study.note || '' : '')}</textarea>
        <div class="row mt">
          <button class="btn" id="b-save-study">💾 Save study note</button>
          ${study ? '<button class="btn danger small" id="b-del-study">Delete note</button>' : ''}
        </div>
      </div>` : ''}
    </div>

    <div class="grid grid-2 mt-lg">
      <section class="card">
        <h3>✎ Saved study notes (${studies.length})</h3>
        <div class="list">
          ${studies.length === 0 ? '<p class="muted small">No study notes yet — open a scripture above and record your insights.</p>' : studies.map((s) => `
            <div class="list-item" data-open="${esc(s.ref)}">
              <span class="li-title">${s.highlight ? `<span class="hl-dot" style="background:var(--hl-${esc(s.highlight)})"></span>` : ''}${esc(s.ref)}</span>
              <div class="li-meta">${esc(s.xrefs || 'No cross-refs')}${s.tags ? ' · ' + esc(s.tags) : ''}</div>
              <div class="small muted" style="margin-top:5px">${esc((s.note || '').slice(0, 130))}${(s.note || '').length > 130 ? '…' : ''}</div>
            </div>`).join('')}
        </div>
      </section>

      <section class="card">
        <h3>🗓 Reading plan (${plan.filter((p) => p.done).length}/${plan.length} completed)</h3>
        <div class="row">
          <input type="text" id="b-plan-in" placeholder="e.g. Matthew 5" style="flex:1">
          <button class="btn secondary" id="b-plan-add">+ Add</button>
        </div>
        <div class="list mt">
          ${plan.length === 0 ? '<p class="muted small">Add chapters or passages to build a personal reading schedule.</p>' : plan.map((p) => `
            <div class="row" style="gap:8px;padding:4px 0;border-bottom:1px dashed var(--line)">
              <input type="checkbox" data-plan="${p.id}" ${p.done ? 'checked' : ''} style="width:auto">
              <a href="#/bible/${encodeURIComponent(p.ref)}" style="flex:1;color:var(--ink);${p.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(p.ref)}</a>
              <button class="icon-btn-card" data-plan-del="${p.id}" title="Remove">🗑</button>
            </div>`).join('')}
        </div>
      </section>

      <section class="card">
        <h3>🧠 Scripture memory (${memory.length})</h3>
        <div class="list">
          ${memory.length === 0 ? '<p class="muted small">Add key scriptures to memorise and level up your recall.</p>' : memory.map((m) => `
            <div class="row" style="gap:8px;padding:4px 0;border-bottom:1px dashed var(--line)">
              <a href="#/bible/${encodeURIComponent(m.ref)}" style="flex:1;color:var(--ink);font-weight:600">${esc(m.ref)}</a>
              <span class="badge ${m.level >= 3 ? 'green' : m.level >= 1 ? 'amber' : ''}">${['New', 'Learning', 'Reviewing', 'Mastered'][m.level || 0]}</span>
              <button class="icon-btn-card" data-mem-up="${m.id}" title="Advance mastery level">▲</button>
              <button class="icon-btn-card" data-mem-del="${m.id}" title="Remove">🗑</button>
            </div>`).join('')}
        </div>
      </section>

      <section class="card">
        <h3>💾 Cached offline verses (${cachedRefs.length})</h3>
        <div class="chips">
          ${cachedRefs.length === 0 ? '<p class="muted small">Verses you cache or paste appear here for instant offline reading.</p>' : cachedRefs.map((x) => `<a class="chip" href="#/bible/${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}
        </div>
      </section>
    </div>`;

  const goLookup = () => {
    const v = view.querySelector('#b-ref').value.trim();
    const parsed = BibleLib.normRef(v);
    if (!parsed) { toast('Enter a reference like "Proverbs 3:5" or "Psalm 23"'); return; }
    location.hash = '#/bible/' + encodeURIComponent(parsed.label);
  };
  view.querySelector('#b-go').addEventListener('click', goLookup);
  view.querySelector('#b-ref').addEventListener('keydown', (e) => { if (e.key === 'Enter') goLookup(); });

  if (r) {
    const fetchBtn = view.querySelector('#b-fetch');
    fetchBtn.addEventListener('click', async () => {
      fetchBtn.textContent = '⏳ Fetching…';
      fetchBtn.disabled = true;
      try {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), 8000);
        const resp = await fetch(BibleLib.wolUrl(r), { signal: ctrl.signal });
        clearTimeout(to);
        const html = await resp.text();
        const m = html.match(new RegExp('(?:<p[^>]*class="[^"]*"[^>]*>)?\\s*' + (r.verse || '') + '\\s*[“"]([^<]{20,600})', 'i')) || html.match(/[“"]([^”"]{30,600})[”"]/);
        if (m && m[1]) {
          Store.saveVerse(r.label, m[1].trim());
          toast('Verse cached offline ✓');
          Views.bible(view, [encodeURIComponent(r.label)]);
        } else {
          toast('Could not auto-extract — open on JW.org and paste below');
          fetchBtn.textContent = '🌐 Try fetching from JW.org';
          fetchBtn.disabled = false;
        }
      } catch (e) {
        toast('Direct browser fetch blocked by CORS/offline — open JW.org link and paste verse below');
        fetchBtn.textContent = '🌐 Try fetching from JW.org';
        fetchBtn.disabled = false;
      }
    });

    const ps = view.querySelector('#b-paste-save');
    if (ps) ps.addEventListener('click', () => {
      const t = view.querySelector('#b-paste').value.trim();
      if (t.length < 5) { toast('Paste the verse text first'); return; }
      Store.saveVerse(r.label, t);
      toast('Verse saved offline ✓');
      Views.bible(view, [encodeURIComponent(r.label)]);
    });

    let hl = study ? study.highlight || '' : '';
    view.querySelectorAll('#b-hl .chip').forEach((c) => c.addEventListener('click', () => {
      hl = c.dataset.hl;
      view.querySelectorAll('#b-hl .chip').forEach((x) => x.classList.toggle('active', x === c));
    }));

    view.querySelector('#b-save-study').addEventListener('click', () => {
      const data = {
        ref: r.label,
        note: view.querySelector('#b-note').value,
        xrefs: view.querySelector('#b-xref').value.trim(),
        tags: view.querySelector('#b-tags').value.trim(),
        highlight: hl
      };
      const existing = Store.list('bible.studies').find((s) => s.ref === r.label);
      if (existing) Store.update('bible.studies', existing.id, data);
      else Store.insert('bible.studies', data);
      toast('Study note saved ✓');
      Views.bible(view, [encodeURIComponent(r.label)]);
    });

    const delStudy = view.querySelector('#b-del-study');
    if (delStudy && study) delStudy.addEventListener('click', () => {
      if (confirm('Delete your study note for ' + r.label + '?')) {
        Store.remove('bible.studies', study.id);
        Views.bible(view, [encodeURIComponent(r.label)]);
      }
    });

    view.querySelector('#b-plan').addEventListener('click', () => {
      if (!Store.list('bible.plan').find((p) => p.ref === r.label)) {
        Store.insert('bible.plan', { ref: r.label, done: false });
        toast('Added to reading plan 🗓');
        Views.bible(view, [encodeURIComponent(r.label)]);
      } else {
        toast('Already in your reading plan');
      }
    });

    view.querySelector('#b-mem').addEventListener('click', () => {
      if (!Store.list('bible.memory').find((m) => m.ref === r.label)) {
        Store.insert('bible.memory', { ref: r.label, level: 0 });
        toast('Added to memory list 🧠');
        Views.bible(view, [encodeURIComponent(r.label)]);
      } else {
        toast('Already in your memory list');
      }
    });
  }

  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => {
    location.hash = '#/bible/' + encodeURIComponent(el.dataset.open);
  }));

  const planIn = view.querySelector('#b-plan-in');
  const addPlan = () => {
    const parsed = BibleLib.normRef(planIn.value.trim());
    if (!parsed) { toast('Enter a valid reference like "Matthew 5"'); return; }
    if (!Store.list('bible.plan').find((p) => p.ref === parsed.label)) {
      Store.insert('bible.plan', { ref: parsed.label, done: false });
    }
    Views.bible(view, params);
  };
  view.querySelector('#b-plan-add').addEventListener('click', addPlan);
  planIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') addPlan(); });

  view.querySelectorAll('[data-plan]').forEach((c) => c.addEventListener('change', () => {
    Store.update('bible.plan', c.dataset.plan, { done: c.checked });
    Views.bible(view, params);
  }));
  view.querySelectorAll('[data-plan-del]').forEach((b) => b.addEventListener('click', () => {
    Store.remove('bible.plan', b.dataset.planDel);
    Views.bible(view, params);
  }));
  view.querySelectorAll('[data-mem-up]').forEach((b) => b.addEventListener('click', () => {
    const m = Store.one('bible.memory', b.dataset.memUp);
    if (m) {
      Store.update('bible.memory', m.id, { level: ((m.level || 0) + 1) % 4 });
      Views.bible(view, params);
    }
  }));
  view.querySelectorAll('[data-mem-del]').forEach((b) => b.addEventListener('click', () => {
    Store.remove('bible.memory', b.dataset.memDel);
    Views.bible(view, params);
  }));
};
