/* Gnosis — views: Personal Study Library (Notes/Notebooks/Scripture Index/Favourites/Recordings),
   Events & Convention/Assembly Notebooks, Joyful Song Lab */

/* ================= NOTEBOOK: Inbox · Notes · Discoveries · Findings (+ your own sections) ================= */
const NB_UTIL = ['index', 'favs', 'recordings'];
const NB_UTIL_LABELS = { index: 'Scripture index', favs: 'Favourites', recordings: 'Recordings' };
const NB_UTIL_HINTS = {
  index: 'Every scripture you have mentioned anywhere in Gnosis, collected automatically.',
  favs: 'Entries you have starred, from every section.',
  recordings: 'Voice memos and audio you attached to entries, meetings, events, talks and songs.'
};
const NB_SINGULAR = { inbox: 'entry', note: 'note', discovery: 'discovery', finding: 'finding' };
const FINDING_STATUS = [['exploring', 'Exploring'], ['confirmed', 'Confirmed'], ['applied', 'Applied']];
const nbTags = (n) => (Array.isArray(n.tags) ? n.tags.join(', ') : (n.tags || ''));
const nbSingular = (id) => NB_SINGULAR[id] || 'entry';

/* Only render user-supplied links as navigable URLs when they use a web scheme. */
const safeExternalHref = (value) => {
  try {
    const url = new URL(String(value || '').trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch (e) {
    return '';
  }
};

Views.notebook = function (view, params) {
  const sections = Store.sections();
  const isSection = (x) => sections.some((s) => s.id === x);
  const a = params[0] || '';
  const b = params[1] || '';

  /* editor routes: #/notebook/entry/<id>, #/notebook/<section>/new, and the older #/notes/<id> */
  if (a === 'entry' && b) return Views.entryEditor(view, null, Store.one('notes', b));
  if (b === 'new' && isSection(a)) return Views.entryEditor(view, a, null);
  if (a === 'new') return Views.entryEditor(view, 'note', null);
  if (a && !b && !isSection(a) && NB_UTIL.indexOf(a) < 0) {
    const found = Store.one('notes', a);
    if (found) return Views.entryEditor(view, found.section, found);
  }

  const util = NB_UTIL.indexOf(a) >= 0 ? a : (view.dataset.libtab || '');
  const secId = isSection(a) ? a : (isSection(view.dataset.nb) ? view.dataset.nb : 'note');
  const section = Store.section(secId);
  const narrow = window.innerWidth > 0 && window.innerWidth <= 960;

  const allNotes = Store.list('notes').sort((x, y) => (y.updatedAt || y.createdAt) - (x.updatedAt || x.createdAt));
  const countOf = (id) => allNotes.filter((n) => (n.section || 'note') === id).length;
  const q = (view.dataset.q || '').toLowerCase();
  const favOnly = view.dataset.fav === '1';
  const hay = (n) => [n.title, n.body, n.source, n.evidence, n.application, n.scripture, nbTags(n)].join(' ').toLowerCase();
  let items = allNotes.filter((n) => (n.section || 'note') === section.id);
  if (favOnly) items = items.filter((n) => n.favorite);
  if (q) items = items.filter((n) => hay(n).includes(q));
  items.sort((x, y) => ((y.pinned ? 1 : 0) - (x.pinned ? 1 : 0)) || ((y.updatedAt || y.createdAt) - (x.updatedAt || x.createdAt)));
  const selId = view.dataset.sel && items.some((n) => n.id === view.dataset.sel) ? view.dataset.sel : (items[0] ? items[0].id : '');
  const preview = items.find((n) => n.id === selId) || null;

  /* all offline recordings across the workspace */
  const recordings = [];
  const pushRec = (fileId, label, route) => { if (fileId) recordings.push({ fileId, label, route }); };
  allNotes.forEach((n) => pushRec(n.audioFileId, Icon('note') + ' ' + (n.title || 'Untitled entry'), '#/notebook/entry/' + n.id));
  Store.list('meetings.midweek').forEach((m) => pushRec(m.audioFileId, Icon('book') + ' Midweek — ' + Store.weekLabel(m.weekStart), '#/meetings/midweek/' + m.id));
  Store.list('meetings.weekend').forEach((w) => pushRec(w.audioFileId, Icon('book') + ' Weekend — ' + (w.talkTitle || Store.weekLabel(w.weekStart)), '#/meetings/weekend/' + w.id));
  Store.list('events').forEach((e) => pushRec(e.audioFileId, Icon('calendar') + ' ' + e.title, '#/events/' + e.id));
  Store.list('talks').forEach((t) => pushRec(t.audioFileId, Icon('mic') + ' ' + (t.title || 'Talk prep'), '#/talks/' + t.id));
  Store.list('songs').forEach((s) => pushRec(s.fileId, Icon('music') + ' ' + (s.title || 'Song'), '#/songs/' + s.id));
  const index = util === 'index' ? Store.scriptureIndex() : [];
  const favNotes = util === 'favs' ? allNotes.filter((n) => n.favorite) : [];

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Notebook</h1>
        <p class="page-sub">Your personal notes, discoveries and findings — written for yourself and kept on this device. Every scripture you mention is indexed automatically.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="nb-capture">${Icon('plus')} Quick capture</button>
        ${util ? '' : `<a class="btn" href="#/notebook/${section.id}/new">${Icon('edit')} New ${nbSingular(section.id)}</a>`}
      </div>
    </div>

    <div class="tabs-bar nb-tabs mb">
      ${sections.map((s) => `<button class="tab-pill ${!util && s.id === section.id ? 'active' : ''}" data-sec="${s.id}"><span class="nb-tab-ico" data-hue="${Store.sectionColorHue(s.color)}">${Icon(s.icon)}</span> ${esc(s.name)} <span class="tab-count">${countOf(s.id)}</span></button>`).join('')}
      <button class="tab-pill" id="nb-add-sec">${Icon('plus')} Section</button>
    </div>

    <div class="nb-hint">
      <div class="nb-hint-text">
        ${util
          ? `<span><strong>${NB_UTIL_LABELS[util]}</strong> — ${NB_UTIL_HINTS[util]}</span>`
          : `<span class="nb-hint-line"><span class="nb-dot" data-hue="${Store.sectionColorHue(section.color)}"></span>
             <span><strong>${esc(section.name)}</strong> — ${esc(section.hint || 'Your own section.')}</span></span>
             ${section.builtin ? '' : '<button class="btn ghost small" id="nb-rename">Rename</button><button class="btn ghost small" id="nb-del-sec">Delete</button>'}`}
      </div>
      <div class="chips">
        ${NB_UTIL.map((u) => `<button class="chip small-chip ${util === u ? 'active' : ''}" data-util="${u}">${NB_UTIL_LABELS[u]}</button>`).join('')}
      </div>
    </div>

    ${util ? '' : `
      <div class="nb-layout">
        <div class="card">
          <div class="row" style="margin-bottom:10px">
            <input type="text" id="n-search" placeholder="Filter ${esc(section.name.toLowerCase())}…" value="${esc(view.dataset.q || '')}" style="flex:1;min-width:0">
            <button class="chip fav ${favOnly ? 'active' : ''}" id="n-fav-only">${Icon('star')} Favourites</button>
          </div>
          <div class="list">
            ${items.length ? items.map((n) => `
              <button class="list-item note-item ${n.id === selId ? 'active' : ''}" data-open="${n.id}" data-ico="${esc(section.icon)}" data-tile="sand">
                <span class="li-title">${n.pinned ? Icon('pin') + ' ' : ''}${n.favorite ? Icon('star') + ' ' : ''}${esc(n.title || 'Untitled')}</span>
                <div class="li-meta">${fmtDay(n.updatedAt || n.createdAt)}${n.source ? ' · ' + esc(n.source) : ''}${n.status ? ' · ' + esc((FINDING_STATUS.find((x) => x[0] === n.status) || ['', ''])[1]) : ''}${nbTags(n) ? ' · ' + esc(nbTags(n)) : ''}${n.audioFileId ? ' · ' + Icon('mic') : ''}</div>
              </button>`).join('') : `<div class="empty"><div class="big">${Icon(section.icon)}</div><p>${q || favOnly ? 'Nothing matches this filter.' : 'Nothing here yet.'}</p>${q || favOnly ? '' : `<a class="btn small" href="#/notebook/${section.id}/new">Add your first ${nbSingular(section.id)}</a>`}</div>`}
          </div>
        </div>

        <div class="card editor" id="n-preview">
          ${preview ? `
            <div class="row space-between">
              <h3 style="margin:0;font-size:18px">${preview.pinned ? Icon('pin') + ' ' : ''}${preview.favorite ? Icon('star') + ' ' : ''}${esc(preview.title || 'Untitled')}</h3>
              <a class="btn small" href="#/notebook/entry/${preview.id}">${Icon('edit')} Edit</a>
            </div>
            <div class="small muted" style="margin:6px 0 14px">Updated ${fmtDate(preview.updatedAt || preview.createdAt)}${preview.scripture ? ' · ' + esc(preview.scripture) : ''}${preview.source ? ' · From: ' + esc(preview.source) : ''}</div>
            <div class="nb-body">${Scripture.linkify(preview.body || 'No content yet.')}</div>
            ${preview.evidence ? `<div class="nb-extra"><span class="nb-extra-label">Evidence</span><div>${Scripture.linkify(preview.evidence)}</div></div>` : ''}
            ${preview.application ? `<div class="nb-extra"><span class="nb-extra-label">How I will use it</span><div>${Scripture.linkify(preview.application)}</div></div>` : ''}
          ` : `<div class="empty"><div class="big">${Icon('edit')}</div><p>Select an entry to read it, or start a new one.</p></div>`}
        </div>
      </div>
    `}

    ${util === 'index' ? `
      <div class="card">
        <div class="list mt">
          ${index.length === 0 ? '<div class="empty"><div class="big">' + Icon('link') + '</div><p>No scriptures indexed yet. Write an entry mentioning a scripture (e.g. “Isaiah 41:10”) and it will appear here.</p></div>' : index.map((entry) => `
            <div class="card" style="padding:14px;background:var(--bg-soft);box-shadow:none">
              <div class="row space-between">
                <strong>${Icon('book-open')} ${esc(entry.ref.label)}</strong>
                <span class="row">
                  <a class="btn secondary small" href="#/bible/${encodeURIComponent(entry.ref.label)}">Study in Gnosis</a>
                  <a class="btn secondary small" href="${Scripture.jwFinderUrl(entry.ref)}" target="_blank" rel="noopener">JW Library ${Icon('external')}</a>
                </span>
              </div>
              <div class="small muted" style="margin-top:6px">Used in ${entry.items.length} place${entry.items.length === 1 ? '' : 's'}:</div>
              <div class="chips mt" style="margin-top:6px">
                ${entry.items.map((it) => `<a class="chip small-chip" href="${it.route}" title="${esc(it.sourceLabel)}">${esc(it.sourceLabel)}: ${esc(it.title)}</a>`).join('')}
              </div>
            </div>`).join('')}
        </div>
      </div>
    ` : ''}

    ${util === 'favs' ? `
      <div class="list">
        ${favNotes.length === 0 ? '<div class="empty card"><div class="big">' + Icon('star') + '</div><p>No favourites yet. Star an entry in the editor to pin it here.</p></div>' : favNotes.map((n) => `
          <div class="list-item" data-open="${n.id}" data-ico="star" data-tile="peach">
            <span class="li-title">${esc(n.title || 'Untitled')}</span>
            <div class="li-meta">${fmtDay(n.updatedAt || n.createdAt)} · ${esc((Store.section(n.section) || {}).name || '')}</div>
            <div class="small muted" style="margin-top:5px">${esc((n.body || '').slice(0, 150))}</div>
          </div>`).join('')}
      </div>
    ` : ''}

    ${util === 'recordings' ? `
      <div class="list">
        ${recordings.length === 0 ? '<div class="empty card"><div class="big">' + Icon('mic') + '</div><p>No offline recordings yet. Record a voice memo from any entry, meeting, event, talk or song editor — it stays on this device.</p></div>' : recordings.map((r, i) => `
          <div class="list-item has-action">
            <div class="list-item-main" data-rec-route="${r.route}" role="button" tabindex="0">
              <span class="li-title">${esc(r.label)}</span>
              <div class="li-meta">Saved in this device’s offline audio store · tap to open it</div>
            </div>
            <button class="btn secondary small" data-rec-play="${i}" aria-label="Play offline recording ${i + 1}">${Icon('play')} Play offline</button>
            <button class="btn ghost small" data-rec-download="${i}" aria-label="Download audio recording ${i + 1}">${Icon('download')} Download audio</button>
            <audio data-rec-audio="${i}" controls style="width:100%;margin-top:8px;display:none;flex-basis:100%"></audio>
          </div>`).join('')}
      </div>
    ` : ''}
  `;

  /* section tabs + utility chips */
  view.querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', () => {
    view.dataset.nb = b.dataset.sec;
    view.dataset.libtab = '';
    view.dataset.sel = '';
    Views.notebook(view, []);
  }));
  view.querySelectorAll('[data-util]').forEach((b) => b.addEventListener('click', () => {
    view.dataset.libtab = util === b.dataset.util ? '' : b.dataset.util;
    Views.notebook(view, []);
  }));
  const capBtn = view.querySelector('#nb-capture');
  if (capBtn) capBtn.addEventListener('click', () => Capture.open());

  /* section management */
  const addSec = view.querySelector('#nb-add-sec');
  if (addSec) addSec.addEventListener('click', async () => {
    const name = await UI.prompt({ title: 'New section', label: 'Section name', placeholder: 'e.g. Prayer requests, Ministry ideas, Questions' });
    if (!name || !name.trim()) return;
    const colors = Store.SECTION_COLORS;
    const created = Store.insert('sections', { name: name.trim(), icon: 'folder', color: colors[sections.length % colors.length], builtin: false, hint: '' });
    view.dataset.nb = created.id;
    view.dataset.libtab = '';
    Views.notebook(view, []);
    toast('Section created');
  });
  const renameBtn = view.querySelector('#nb-rename');
  if (renameBtn) renameBtn.addEventListener('click', async () => {
    const name = await UI.prompt({ title: 'Rename section', label: 'Section name', input: section.name });
    if (!name || !name.trim()) return;
    Store.update('sections', section.id, { name: name.trim() });
    Views.notebook(view, []);
    toast('Section renamed');
  });
  const delSec = view.querySelector('#nb-del-sec');
  if (delSec) delSec.addEventListener('click', async () => {
    const ok = await UI.confirm({ title: 'Delete “' + section.name + '”?', message: 'Entries in this section move to Notes. You can undo this straight after.', confirmLabel: 'Delete section', danger: true });
    if (!ok) return;
    Store.list('notes').filter((n) => (n.section || 'note') === section.id).forEach((n) => Store.update('notes', n.id, { section: 'note' }));
    UI.deleteWithUndo('sections', section.id, 'Section');
    view.dataset.nb = 'note';
    Views.notebook(view, []);
  });

  if (!util) {
    const searchIn = view.querySelector('#n-search');
    searchIn.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      view.dataset.q = e.target.value;
      Views.notebook(view, []);
      const next = view.querySelector('#n-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    view.querySelector('#n-fav-only').addEventListener('click', () => {
      view.dataset.fav = view.dataset.fav === '1' ? '' : '1';
      Views.notebook(view, []);
    });
    view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => {
      if (narrow) { location.hash = '#/notebook/entry/' + el.dataset.open; return; }
      const id = el.dataset.open;
      view.dataset.sel = id;
      Views.notebook(view, []);
      const again = view.querySelector('[data-open="' + id + '"]');
      if (again) again.focus();
    }));
  }
  if (util === 'favs') {
    view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/notebook/entry/' + el.dataset.open; }));
  }
  if (util === 'recordings') {
    view.querySelectorAll('[data-rec-play]').forEach((b) => b.addEventListener('click', async (e) => {
      e.stopPropagation();
      const rec = recordings[parseInt(b.dataset.recPlay, 10)];
      let blob;
      try { blob = await Store.getFile(rec.fileId); }
      catch (err) { toast('Could not access audio storage on this device'); return; }
      if (!blob) { toast('Audio file not found on this device'); return; }
      const a = view.querySelector(`[data-rec-audio="${b.dataset.recPlay}"]`);
      a.src = URL.createObjectURL(blob);
      a.style.display = 'block';
      a.play();
    }));
    view.querySelectorAll('[data-rec-download]').forEach((b) => b.addEventListener('click', async (e) => {
      e.stopPropagation();
      const rec = recordings[parseInt(b.dataset.recDownload, 10)];
      if (!rec) return;
      let blob;
      try { blob = await Store.getFile(rec.fileId); }
      catch (err) { toast('Could not access audio storage on this device'); return; }
      if (!blob) { toast('Audio file not found on this device'); return; }
      const mime = String(blob.type || '').split(';', 1)[0].toLowerCase();
      const ext = ({ 'audio/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/aac': 'aac', 'audio/flac': 'flac' })[mime] || 'audio';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gnosis-recording-' + (parseInt(b.dataset.recDownload, 10) + 1) + '.' + ext;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast('Audio download started');
    }));
    view.querySelectorAll('[data-rec-route]').forEach((el) => el.addEventListener('click', () => { location.hash = el.dataset.recRoute; }));
  }
};

/* Older links (#/notes, #/notes/<id>, #/notes/new) keep working. */
Views.notes = Views.notebook;

Views.entryEditor = function (view, sectionId, note) {
  const sections = Store.sections();
  let sec = note ? (note.section || 'note') : (sectionId || 'note');
  if (!sections.some((s) => s.id === sec)) sec = 'note';
  const n = note || { title: '', body: '', section: sec, tags: '', favorite: false, pinned: false, scripture: '', source: '', evidence: '', application: '', status: 'exploring', audioFileId: null };
  let current = note;
  let audioFileId = n.audioFileId || null;
  let fav = !!n.favorite;
  let pinned = !!n.pinned;
  let status = n.status || 'exploring';
  const placeholders = {
    inbox: 'e.g. Something to look up later',
    note: 'e.g. Points for the Midweek Meeting',
    discovery: 'e.g. Why Ezekiel 3:10 says “take all my words into your heart”',
    finding: 'e.g. Jehovah’s patience is purposeful, not passive'
  };

  view.innerHTML = `
    <a class="back-link" id="n-back-top" href="#/notebook/${sec}">${Icon('arrow-left')} ${esc((Store.section(sec) || {}).name || 'Notebook')}</a>
    <div class="page-header">
      <div>
        <h1 class="page-title">${note ? 'Edit' : 'New'} ${nbSingular(sec)}</h1>
        <p class="page-sub">Everything you write stays on this device and autosaves as you type.</p>
      </div>
    </div>
    <div class="card form-card editor" data-editor>
      <div class="row space-between">
        <span class="small muted">${note ? 'Updated ' + fmtDate(note.updatedAt || note.createdAt) : 'New entry'}</span>
        <div class="row" style="gap:2px">
          <button class="star ${pinned ? 'on' : ''}" id="n-pin" title="Pin to the top of its section" aria-label="Pin to top">${Icon('pin')}</button>
          <button class="star ${fav ? 'on' : ''}" id="n-fav" title="Favourite" aria-label="Favourite">${Icon('star')}</button>
        </div>
      </div>
      <label>Section</label>
      <div class="chips" id="n-sections">
        ${sections.map((s) => `<button type="button" class="chip ${s.id === sec ? 'active' : ''}" data-s="${s.id}">${Icon(s.icon)} ${esc(s.name)}</button>`).join('')}
      </div>
      <label>Title</label>
      <input type="text" id="n-title" value="${esc(n.title)}" placeholder="${esc(placeholders[sec] || 'Title')}">
      <div id="n-extra" ${sec === 'discovery' || sec === 'finding' ? '' : 'hidden'}>
        <div class="form-row two">
          <div><label>Key scripture (optional)</label><input type="text" id="n-scripture" value="${esc(n.scripture || '')}" placeholder="e.g. 2 Peter 3:9"></div>
          <div id="n-source-wrap" ${sec === 'discovery' ? '' : 'hidden'}><label>Where did it come from?</label><input type="text" id="n-source" value="${esc(n.source || '')}" placeholder="e.g. Watchtower study, personal reading, a conversation"></div>
          <div id="n-evidence-wrap" ${sec === 'finding' ? '' : 'hidden'}><label>Evidence — what did you check?</label><input type="text" id="n-evidence" value="${esc(n.evidence || '')}" placeholder="Scriptures, references, publications"></div>
        </div>
        <div id="n-finding-wrap" ${sec === 'finding' ? '' : 'hidden'}>
          <label>Status</label>
          <div class="chips" id="n-status">
            ${FINDING_STATUS.map(([v, l]) => `<button type="button" class="chip ${status === v ? 'active' : ''}" data-st="${v}">${l}</button>`).join('')}
          </div>
          <label>How will you use it?</label>
          <input type="text" id="n-application" value="${esc(n.application || '')}" placeholder="One sentence you can act on">
        </div>
      </div>
      <label>Tags (comma separated)</label>
      <input type="text" id="n-tags" value="${esc(nbTags(n))}" placeholder="study, watchtower, gems">
      <div class="row space-between" style="margin-top:12px">
        <label style="margin:0" id="n-body-label">${sec === 'discovery' ? 'What did you discover?' : sec === 'finding' ? 'The finding, in your own words' : 'Notes'}</label>
        <button type="button" class="btn secondary small" id="n-dict">${Icon('mic')} Dictate</button>
      </div>
      <textarea id="n-body" style="margin-top:6px" placeholder="Write freely — everything stays on this device…">${esc(n.body)}</textarea>
      <div id="n-detected" class="mt"></div>
      <div id="n-audio" class="mt"></div>
      <div class="row mt">
        <button class="btn" id="n-save">${Icon('save')} Save &amp; close</button>
        <a class="btn secondary" id="n-back" href="#/notebook/${sec}">${Icon('arrow-left')} Back to ${esc((Store.section(sec) || {}).name || 'Notebook')}</a>
        ${note ? '<button class="btn danger" id="n-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="n-autosave-status">Autosaves locally as you type.</p>
    </div>`;

  const val = (id) => { const el = view.querySelector('#' + id); return el ? el.value : ''; };
  const save = () => {
    const title = val('n-title').trim();
    const body = val('n-body');
    const tags = val('n-tags').split(',').map((t) => t.trim()).filter(Boolean);
    const data = {
      title, body, section: sec, tags, favorite: fav, pinned, audioFileId,
      scripture: val('n-scripture').trim(),
      source: val('n-source').trim(),
      evidence: val('n-evidence').trim(),
      application: val('n-application').trim(),
      status: sec === 'finding' ? status : ''
    };
    if (!title && !body && !audioFileId) return;
    if (current) Store.update('notes', current.id, data);
    else current = Store.insert('notes', data);
  };

  const refreshRefs = () => VoiceTools.renderDetectedScriptures(view.querySelector('#n-detected'), [val('n-title'), val('n-scripture'), val('n-source'), val('n-evidence'), val('n-body')].join(' '));
  refreshRefs();
  VoiceTools.attachDictation(view.querySelector('#n-dict'), view.querySelector('#n-body'), refreshRefs);
  VoiceTools.wireAudioWidget(view.querySelector('#n-audio'), audioFileId, (fid) => { audioFileId = fid; save(); });
  bindEditorAutosave(view, '#n-title', save, () => {
    refreshRefs();
    const st = view.querySelector('#n-autosave-status');
    if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  const syncFields = () => {
    view.querySelector('#n-extra').hidden = !(sec === 'discovery' || sec === 'finding');
    view.querySelector('#n-source-wrap').hidden = sec !== 'discovery';
    view.querySelector('#n-evidence-wrap').hidden = sec !== 'finding';
    view.querySelector('#n-finding-wrap').hidden = sec !== 'finding';
    view.querySelector('#n-body-label').textContent = sec === 'discovery' ? 'What did you discover?' : sec === 'finding' ? 'The finding, in your own words' : 'Notes';
    view.querySelector('#n-title').placeholder = placeholders[sec] || 'Title';
    view.querySelector('#n-back').href = '#/notebook/' + sec;
    view.querySelector('#n-back').innerHTML = Icon('arrow-left') + ' Back to ' + esc((Store.section(sec) || {}).name || 'Notebook');
    const topBack = view.querySelector('#n-back-top');
    if (topBack) {
      topBack.href = '#/notebook/' + sec;
      topBack.innerHTML = Icon('arrow-left') + ' ' + esc((Store.section(sec) || {}).name || 'Notebook');
    }
  };
  view.querySelectorAll('#n-sections .chip').forEach((b) => b.addEventListener('click', () => {
    sec = b.dataset.s;
    view.querySelectorAll('#n-sections .chip').forEach((x) => x.classList.toggle('active', x === b));
    syncFields();
    save();
  }));
  view.querySelectorAll('#n-status .chip').forEach((b) => b.addEventListener('click', () => {
    status = b.dataset.st;
    view.querySelectorAll('#n-status .chip').forEach((x) => x.classList.toggle('active', x === b));
    save();
  }));
  view.querySelector('#n-fav').addEventListener('click', (e) => { fav = !fav; e.currentTarget.classList.toggle('on', fav); save(); });
  view.querySelector('#n-pin').addEventListener('click', (e) => { pinned = !pinned; e.currentTarget.classList.toggle('on', pinned); save(); });

  view.querySelector('#n-save').addEventListener('click', () => {
    const title = val('n-title').trim();
    const body = val('n-body').trim();
    if (!title && !body && !audioFileId) { toast('Write a title or some notes first'); return; }
    save();
    toast('Saved to ' + ((Store.section(sec) || {}).name || 'Notebook'));
    location.hash = '#/notebook/' + sec;
  });
  const del = view.querySelector('#n-del');
  if (del) del.addEventListener('click', () => {
    if (UI.deleteWithUndo('notes', current.id, 'Entry')) location.hash = '#/notebook';
  });
};

/* ================= EVENTS & CONVENTION/ASSEMBLY NOTEBOOKS ================= */
let jwImport = null; /* result of the most recent paste import, shown under the paste box */

const jwList = (arr, max) => arr.slice(0, max).map(esc).join('; ') + (arr.length > max ? '; and ' + (arr.length - max) + ' more' : '');
const jwPlaces = (arr) => `${arr.length} place${arr.length === 1 ? '' : 's'} listed without a date (not added): ${jwList(arr, 8)}`;

function jwResultHtml(res) {
  if (!res) return '';
  const out = [];
  if (res.added) out.push(`<p class="small"><strong>Added ${res.added} event${res.added === 1 ? '' : 's'}:</strong> ${jwList(res.addedItems.map((it) => it.title + ' (' + Sync.dateLabel(it.date, it.endDate) + ')'), 8)}</p>`);
  if (res.duplicates.length) out.push(`<p class="small muted">Already in your events: ${jwList(res.duplicates, 8)}</p>`);
  if (res.noDate.length) out.push(`<p class="small muted">${jwPlaces(res.noDate)}. Paste the place again with its date, for example “${esc(res.noDate[0])} — Aug 14–16, 2026”.</p>`);
  if (!res.found && !res.noDate.length) out.push('<p class="small muted">No place and date found in that text. Paste it like this: <strong>Ibadan, Nigeria — Aug 14–16, 2026</strong></p>');
  return out.join('');
}

function jwPreviewHtml(text) {
  const t = String(text || '').trim();
  if (t.length < 4) return '';
  const p = Sync.parseJW(t);
  const out = [];
  if (p.items.length) {
    const shown = p.items.slice(0, 6).map((it) => `<strong>${esc(it.title)}</strong> (${esc(Sync.dateLabel(it.date, it.endDate))})`).join('; ');
    out.push(`<p class="small">Ready to add ${p.items.length} event${p.items.length === 1 ? '' : 's'}: ${shown}${p.items.length > 6 ? '; …' : ''}</p>`);
  }
  if (p.noDate.length) out.push(`<p class="small muted">${jwPlaces(p.noDate)}.</p>`);
  if (!p.items.length && !p.noDate.length) out.push('<p class="small muted">No place and date found yet — type it like “Ibadan, Nigeria — Aug 14–16, 2026”.</p>');
  return out.join('');
}

Views.events = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.eventEditor(view, null);
  if (id && Store.one('events', id)) return Views.eventEditor(view, Store.one('events', id));

  const today = Store.todayKey();
  const events = Store.list('events').sort((a, b) => a.date.localeCompare(b.date));
  const syncInfo = (Store.get().meta && Store.get().meta.sync) || {};

  const TEMPLATES = [
    { id: 'conv-2026', skin: 'eh-photo', img: 'assets/img/hero-event.jpg', eyebrow: 'Regional convention · 2026', title: '“Eternal Happiness”', desc: 'Full 3-day digital notebook with sessions, baptism talk, and checklist.' },
    { id: 'ca-co-2026', skin: 'eh-navy', eyebrow: 'Circuit assembly · 2026–2027', title: 'With the Circuit Overseer', desc: '“Happy Is the One Trusting in Jehovah” (Proverbs 16:20).' },
    { id: 'ca-br-2026', skin: 'eh-olive', eyebrow: 'Circuit assembly · 2026–2027', title: 'With the Branch Representative', desc: '“Find Exquisite Delight in Jehovah” (Psalm 37:4).' }
  ];

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Events &amp; Assemblies</h1>
        <p class="page-sub">Conventions, circuit assemblies, and special meetings — free digital notebooks with session-by-session notes, voice memos, and checklists. No paywall, ever.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="jw-import-btn">${Icon('inbox')} Import from JW.org</button>
        <a class="btn" href="#/events/new">${Icon('calendar')} New event</a>
      </div>
    </div>

    <div class="sec-label">${Icon('gift')} Free digital notebooks — unlocked</div>
    <div class="eh-list">
      ${TEMPLATES.map((t) => `
        <button type="button" class="eh ${t.skin}" data-tpl="${t.id}">
          <span class="eh-body">
            ${t.img ? `<img class="eh-img" src="${t.img}" alt="">` : ''}
            <span class="eh-eyebrow">${esc(t.eyebrow)}</span>
            <span class="eh-title">${esc(t.title)}</span>
            <span class="eh-sub">${esc(t.desc)}</span>
          </span>
          <span class="eh-foot">${Icon('lock')}<span>Open Notebook</span><span class="lr-chev">${Icon('chevron-right')}</span></span>
        </button>`).join('')}
    </div>

    <div class="sec-label">Your events</div>
    <div class="rows">
      ${events.length === 0 ? '<div class="empty card"><div class="big">' + Icon('calendar') + '</div><p>No events scheduled yet. Open a free notebook above or add your own event.</p><a class="btn" href="#/events/new">Add your first event</a></div>' : events.map((e) => {
        const days = Math.round((new Date(e.date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5);
        const done = (e.checklist || []).filter((c) => c.done).length;
        const sub = [esc(Sync.dateLabel(e.date, e.endDate)), e.location ? esc(e.location) : '', e.sessions && e.sessions.length ? e.sessions.length + ' sessions' : '', e.checklist && e.checklist.length ? done + '/' + e.checklist.length + ' checklist' : ''].filter(Boolean).join(' · ');
        return `<a class="link-row" href="#/events/${e.id}">
          <span class="tile tile-mint">${Icon('calendar')}</span>
          <span class="lr-main"><span class="lr-title">${esc(e.title)}${e.source === 'jw.org' ? ' <span class="pill pill-pink">JW.org</span>' : ''}</span><span class="lr-sub">${sub}</span></span>
          <span class="pill ${days < 0 ? 'pill-lav' : days <= 7 ? 'pill-pink' : 'pill-mint'}">${days < 0 ? Math.abs(days) + 'd ago' : days === 0 ? 'Today' : 'in ' + days + 'd'}</span>
          <span class="lr-chev">${Icon('chevron-right')}</span>
        </a>`;
      }).join('')}
    </div>

    <details class="card mt-lg" id="jw-import" ${events.length === 0 || jwImport ? 'open' : ''}>
      <summary>${Icon('globe')} Add events from JW.org</summary>
      <p class="small muted">
        A web page cannot read jw.org for you, so copy the place and date from the page and paste them here. Everything stays on this device.
      </p>
      <div class="row">
        <a class="btn secondary small" href="https://permalink.jw-api.org/convention-search/E" target="_blank" rel="noopener">${Icon('map-pin')} Find a convention near you ${Icon('external')}</a>
        <a class="btn secondary small" href="https://events.jw.org/en" target="_blank" rel="noopener">${Icon('globe')} International conventions ${Icon('external')}</a>
      </div>
      <label for="sync-paste">Paste the place and date</label>
      <textarea id="sync-paste" placeholder="e.g. Ibadan, Nigeria — Aug 14–16, 2026" style="min-height:80px"></textarea>
      <div id="sync-preview" class="small muted mt" aria-live="polite"></div>
      <button class="btn secondary small mt" id="sync-paste-btn">${Icon('inbox')} Import pasted events</button>
      <div id="sync-result" class="mt" aria-live="polite">${jwResultHtml(jwImport)}</div>
      ${jwImport ? '' : `<p class="small muted">${syncInfo.lastSync ? `Last import: ${new Date(syncInfo.lastSync).toLocaleString()} · ${esc(syncInfo.note || '')}` : 'Nothing imported yet.'}</p>`}
    </details>`;

  view.querySelectorAll('[data-tpl]').forEach((b) => b.addEventListener('click', () => {
    const created = Store.createEventFromTemplate(b.dataset.tpl);
    if (created) {
      toast('Notebook unlocked');
      location.hash = '#/events/' + created.id;
    }
  }));
  const importBox = view.querySelector('#jw-import');
  const openImport = view.querySelector('#jw-import-btn');
  if (openImport && importBox) openImport.addEventListener('click', () => {
    importBox.open = true;
    if (importBox.scrollIntoView) importBox.scrollIntoView({ block: 'nearest' });
    view.querySelector('#sync-paste').focus();
  });
  const pasteIn = view.querySelector('#sync-paste');
  const previewEl = view.querySelector('#sync-preview');
  pasteIn.addEventListener('input', () => { previewEl.innerHTML = jwPreviewHtml(pasteIn.value); });
  const pasteBtn = view.querySelector('#sync-paste-btn');
  if (pasteBtn) pasteBtn.addEventListener('click', () => {
    const t = pasteIn.value.trim();
    if (t.length < 4) { toast('Paste a place and date first'); return; }
    jwImport = Sync.fromText(t);
    toast(jwImport.added ? 'Imported ' + jwImport.added + ' event' + (jwImport.added === 1 ? '' : 's') : (jwImport.found ? 'Already in your events' : 'No place and date found'));
    Views.events(view, []);
  });
};

Views.eventEditor = function (view, ev) {
  let currentEv = ev;
  const e = ev || { title: '', theme: '', date: Store.todayKey(), endDate: '', location: '', sessions: [], checklist: [], keyTakeaways: '', notes: '', source: '', audioFileId: null };
  const sessions = (e.sessions || []).map((s) => Object.assign({}, s));
  const cl = (e.checklist || []).map((c) => Object.assign({}, c));
  let audioFileId = e.audioFileId || null;

  view.innerHTML = `
    <a class="back-link" href="#/events">${Icon('arrow-left')} Events</a>
    <div class="page-header">
      <div>
        <h1 class="page-title">${ev ? 'Event notebook' : 'New event notebook'}</h1>
        <p class="page-sub">Convention / assembly notebook — sessions, key takeaways, voice memos and a checklist.</p>
      </div>
      <div class="row">
        <button class="btn secondary small" id="e-print">${Icon('printer')} Print / Export</button>
      </div>
    </div>
    <div class="card form-card" data-editor style="max-width:860px">

      <div class="grid grid-2 mt" style="gap:10px">
        <div><label>Event title</label><input type="text" id="e-title" value="${esc(e.title)}" placeholder="e.g. 2026 Regional Convention"></div>
        <div><label>Theme &amp; theme scripture</label><input type="text" id="e-theme" value="${esc(e.theme || '')}" placeholder="e.g. “Eternal Happiness” — Psalm 16:11"></div>
      </div>
      <div class="grid grid-3" style="gap:10px">
        <div><label>Start date</label><input type="date" id="e-date" value="${esc(e.date)}"></div>
        <div><label>End date</label><input type="date" id="e-end" value="${esc(e.endDate || '')}"></div>
        <div><label>Location</label><input type="text" id="e-loc" value="${esc(e.location || '')}" placeholder="Assembly Hall / Venue"></div>
      </div>

      <div id="e-audio" class="mt"></div>

      <hr>
      <div class="row space-between">
        <h3 style="margin:0">${Icon('clipboard')} Session-by-Session Notes</h3>
        <button type="button" class="btn secondary small" id="e-add-session">+ Add session</button>
      </div>
      <div id="e-sessions" class="mt">
        ${sessions.length === 0 ? '<p class="muted small">No sessions yet — add each talk, symposium, baptism talk, and drama part as you follow the program.</p>' : sessions.map((s, i) => `
          <div class="card" style="padding:13px;margin-bottom:10px;background:var(--bg-soft);box-shadow:none">
            <div class="row" style="gap:8px">
              <input type="text" data-s-day="${i}" value="${esc(s.day || '')}" placeholder="Day (e.g. Friday Morning)" style="flex:1;background:var(--card)">
              <input type="text" data-s-time="${i}" value="${esc(s.time || '')}" placeholder="Time" style="width:92px;background:var(--card)">
              <button type="button" class="icon-btn-card" data-s-del="${i}" title="Remove session">${Icon('trash')}</button>
            </div>
            <input type="text" data-s-part="${i}" value="${esc(s.part || '')}" placeholder="Session / talk title & speaker" style="margin-top:8px;background:var(--card)">
            <textarea data-s-notes="${i}" placeholder="Key points, scriptures, and personal takeaways…" style="min-height:70px;margin-top:8px;background:var(--card)">${esc(s.notes || '')}</textarea>
          </div>`).join('')}
      </div>

      <label>Key takeaways &amp; personal goals after this event</label>
      <textarea id="e-takeaways" placeholder="What will you apply? Who will you encourage?">${esc(e.keyTakeaways || '')}</textarea>
      <div id="e-detected" class="mt"></div>

      <label>Preparation checklist</label>
      <div class="row"><input type="text" id="e-cl" placeholder="Add a checklist item…" style="flex:1"><button class="btn secondary" id="e-cl-add">+ Add</button></div>
      <div class="list mt" id="e-cl-list">
        ${cl.map((c) => `<div class="row" style="gap:8px"><label class="check-hit"><input type="checkbox" data-cl="${c.id}" ${c.done ? 'checked' : ''} aria-label="Done: ${esc(c.text)}"></label><span style="flex:1;${c.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(c.text)}</span><button class="icon-btn-card" data-cl-del="${c.id}" title="Remove item" aria-label="Remove checklist item">${Icon('trash')}</button></div>`).join('')}
      </div>

      <div class="row mt">
        <button class="btn" id="e-save">${Icon('save')} Save notebook</button>
        <a class="btn secondary" href="#/events">All events</a>
        ${ev ? '<button class="btn danger" id="e-del">Delete</button>' : ''}
      </div>
      <p class="small muted" id="e-status">Autosaves locally as you type.</p>
    </div>`;

  function collect() {
    sessions.forEach((s, i) => {
      const dIn = view.querySelector(`[data-s-day="${i}"]`);
      const tIn = view.querySelector(`[data-s-time="${i}"]`);
      const pIn = view.querySelector(`[data-s-part="${i}"]`);
      const nIn = view.querySelector(`[data-s-notes="${i}"]`);
      if (dIn) s.day = dIn.value.trim();
      if (tIn) s.time = tIn.value.trim();
      if (pIn) s.part = pIn.value.trim();
      if (nIn) s.notes = nIn.value;
    });
    return {
      title: view.querySelector('#e-title').value.trim() || 'Untitled event',
      theme: view.querySelector('#e-theme').value.trim(),
      date: view.querySelector('#e-date').value || Store.todayKey(),
      endDate: view.querySelector('#e-end').value,
      location: view.querySelector('#e-loc').value.trim(),
      sessions: sessions.filter((s) => s.part || s.notes),
      keyTakeaways: view.querySelector('#e-takeaways').value,
      checklist: cl,
      source: e.source || '',
      audioFileId
    };
  }
  function persist() {
    const data = collect();
    if (currentEv) currentEv = Store.update('events', currentEv.id, data);
    else currentEv = Store.insert('events', data);
    return currentEv;
  }
  function refreshDetected() {
    const d = collect();
    const combined = [d.theme, ...sessions.map((s) => s.part + ' ' + s.notes), d.keyTakeaways].join(' ');
    VoiceTools.renderDetectedScriptures(view.querySelector('#e-detected'), combined);
  }
  refreshDetected();
  VoiceTools.wireAudioWidget(view.querySelector('#e-audio'), audioFileId, (fid) => { audioFileId = fid; persist(); });

  bindEditorAutosave(view, '#e-loc', persist, () => {
    refreshDetected();
    const st = view.querySelector('#e-status');
    if (st) st.textContent = 'Autosaved locally at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  view.querySelector('#e-add-session').addEventListener('click', () => {
    collect();
    sessions.push({ id: Store.uid(), day: '', part: '', speaker: '', time: '', notes: '' });
    const saved = persist();
    saved.sessions = sessions;
    Views.eventEditor(view, saved);
  });
  view.querySelectorAll('[data-s-del]').forEach((b) => b.addEventListener('click', () => {
    collect();
    sessions.splice(parseInt(b.dataset.sDel, 10), 1);
    const saved = persist();
    Views.eventEditor(view, saved);
  }));

  const addChecklist = () => {
    const t = view.querySelector('#e-cl').value.trim();
    if (!t) return;
    cl.push({ id: Store.uid(), text: t, done: false });
    const saved = persist();
    Views.eventEditor(view, saved);
  };
  view.querySelector('#e-cl-add').addEventListener('click', addChecklist);
  view.querySelector('#e-cl').addEventListener('keydown', (evKey) => { if (evKey.key === 'Enter') { evKey.preventDefault(); addChecklist(); } });
  view.querySelectorAll('[data-cl]').forEach((c) => c.addEventListener('change', () => {
    const item = cl.find((x) => x.id === c.dataset.cl);
    if (item) item.done = c.checked;
    persist();
    Views.eventEditor(view, currentEv);
  }));
  view.querySelectorAll('[data-cl-del]').forEach((b) => b.addEventListener('click', () => {
    const i = cl.findIndex((x) => x.id === b.dataset.clDel);
    if (i >= 0) cl.splice(i, 1);
    const saved = persist();
    Views.eventEditor(view, saved);
  }));

  view.querySelector('#e-save').addEventListener('click', () => {
    if (!view.querySelector('#e-title').value.trim()) { toast('Enter an event title first'); return; }
    persist();
    toast('Event notebook saved');
    location.hash = '#/events';
  });
  view.querySelector('#e-print').addEventListener('click', () => {
    persist();
    const d = collect();
    const lines = [
      d.title,
      d.theme,
      'Date: ' + d.date + (d.endDate ? ' – ' + d.endDate : '') + (d.location ? ' · ' + d.location : ''),
      '',
      'SESSIONS',
      ...d.sessions.map((s) => `• ${s.day}${s.time ? ' (' + s.time + ')' : ''}: ${s.part}\n  ${s.notes || ''}`),
      '',
      'KEY TAKEAWAYS',
      d.keyTakeaways || '(none yet)',
      '',
      'CHECKLIST',
      ...d.checklist.map((c) => (c.done ? '[x] ' : '[ ] ') + c.text)
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (d.title || 'event-notebook').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.txt';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Notebook exported as text file');
  });
  const del = view.querySelector('#e-del');
  if (del) del.addEventListener('click', () => {
    if (UI.deleteWithUndo('events', currentEv.id, 'Event notebook')) location.hash = '#/events';
  });
};

/* ================= JOYFUL SONG LAB ================= */
Views.songs = function (view, params) {
  const id = params[0];
  if (id === 'new') return Views.songEditor(view, null);
  if (id && Store.one('songs', id)) return Views.songEditor(view, Store.one('songs', id));

  const db = Store.get();
  const pl = view.dataset.pl || 'pl-none';
  let songs = Store.list('songs');
  if (pl === 'pl-fav') songs = songs.filter((s) => s.favorite);
  else if (pl !== 'pl-none') songs = songs.filter((s) => s.playlist === pl);
  const q = (view.dataset.q || '').toLowerCase();
  if (q) songs = songs.filter((s) => (s.title + ' ' + s.artist + ' ' + s.idea + ' ' + (s.tags || '')).toLowerCase().includes(q));
  songs.sort((a, b) => (b.favorite - a.favorite) || (b.createdAt - a.createdAt));

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Joyful Song Lab</h1>
        <p class="page-sub">Create songs, practice Kingdom Songs (<em>Sing Out Joyfully</em>) and Original Songs, record offline audio, and organise playlists — your personal music lab, ad-free.</p>
      </div>
      <div class="row">
        <button class="btn secondary" id="pl-new">+ Playlist</button>
        <a class="btn" href="#/songs/new">${Icon('music')} Create a Song</a>
      </div>
    </div>

    <div class="grid grid-3 mb">
      <div class="card" style="padding:14px">
        <strong>${Icon('music')} Create a Song</strong>
        <p class="small muted" style="margin:6px 0">Lyric, chord, and melody songwriter pad with offline audio demos.</p>
        <a class="btn small" href="#/songs/new">Open songwriter pad ${Icon('chevron-right')}</a>
      </div>
      <div class="card" style="padding:14px">
        <strong>${Icon('paperclip')} Upload a Song</strong>
        <p class="small muted" style="margin:6px 0">Attach audio files that play 100% offline on this device.</p>
        <a class="btn secondary small" href="#/songs/new">Upload audio ${Icon('chevron-right')}</a>
      </div>
      <div class="card" style="padding:14px">
        <strong>${Icon('headphones')} Explore Music</strong>
        <p class="small muted" style="margin:6px 0">Browse <em>Sing Out Joyfully</em>, Original Songs, and your own creations by playlist.</p>
        <a class="btn secondary small" href="https://www.jw.org/en/library/music-songs/" target="_blank" rel="noopener">JW.org Music Library ${Icon('external')}</a>
      </div>
    </div>

    <div class="row mb">
      <input type="text" id="s-search" placeholder="Search songs…" value="${esc(view.dataset.q || '')}" style="max-width:240px">
      <div class="chips">
        <button class="chip ${pl === 'pl-none' ? 'active' : ''}" data-pl="pl-none">All</button>
        <button class="chip fav ${pl === 'pl-fav' ? 'active' : ''}" data-pl="pl-fav">${Icon('star')} Favourites</button>
        ${db.playlists.filter((p) => p.id !== 'pl-none' && p.id !== 'pl-fav').map((p) => `<button class="chip ${pl === p.id ? 'active' : ''}" data-pl="${p.id}">${esc(p.name)}</button>`).join('')}
      </div>
    </div>
    <div class="list">
      ${songs.length === 0 ? '<div class="empty card"><div class="big">' + Icon('music') + '</div><p>No songs in this view yet — create a song, store an arrangement idea, lyric sheet, link, or attach an audio file.</p><a class="btn" href="#/songs/new">Create your first song</a></div>' : songs.map((s) => `
        <div class="list-item has-action" data-ico="music" data-tile="lav">
          <div class="list-item-main" data-open="${s.id}" role="button" tabindex="0">
            <span class="li-title">${esc(s.title || 'Untitled song')}${s.artist ? ' — ' + esc(s.artist) : ''}</span>
            <div class="li-meta">${s.fileId ? '<span class="badge green">' + Icon('headphones') + ' Offline audio</span> ' : ''}<span class="badge">${esc(s.kind || 'idea')}</span>${s.songNumber ? ' · Song ' + esc(s.songNumber) : ''}${s.tags ? ' · ' + esc(s.tags) : ''}</div>
            ${s.idea ? `<div class="small muted" style="margin-top:6px">${esc((s.idea || '').slice(0, 140))}</div>` : ''}
          </div>
          <button class="star ${s.favorite ? 'on' : ''}" data-star="${s.id}" title="Favourite" aria-label="Favourite">${Icon('star')}</button>
        </div>`).join('')}
    </div>`;

  const searchIn = view.querySelector('#s-search');
  searchIn.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    view.dataset.q = e.target.value;
    Views.songs(view, []);
    const next = view.querySelector('#s-search');
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  });
  view.querySelectorAll('[data-pl]').forEach((b) => b.addEventListener('click', () => { view.dataset.pl = b.dataset.pl; Views.songs(view, []); }));
  view.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const s = Store.one('songs', b.dataset.star);
    if (s) Store.update('songs', s.id, { favorite: !s.favorite });
    Views.songs(view, []);
  }));
  view.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/songs/' + el.dataset.open; }));
  view.querySelector('#pl-new').addEventListener('click', async () => {
    const name = await UI.prompt({ title: 'New playlist', label: 'Playlist name', placeholder: 'e.g. Songs for Family Worship' });
    if (name && name.trim()) {
      const created = Store.insert('playlists', { name: name.trim() });
      if (created) view.dataset.pl = created.id;
      Views.songs(view, []);
      toast('Playlist created');
    }
  });
};

Views.songEditor = function (view, song) {
  const db = Store.get();
  const playlists = db.playlists.filter((p) => p.id !== 'pl-none');
  const s = song || { title: '', songNumber: '', artist: '', kind: 'idea', idea: '', link: '', tags: '', playlist: (playlists[0] && playlists[0].id) || 'pl-fav', favorite: false, fileId: null };
  const safeSongHref = safeExternalHref(s.link);
  let fileId = s.fileId;
  view.innerHTML = `
    <a class="back-link" href="#/songs">${Icon('arrow-left')} Song Lab</a>
    <div class="page-header">
      <div>
        <h1 class="page-title">${song ? 'Edit song' : 'Songwriter Pad'}</h1>
        <p class="page-sub">Lyrics, chords, practice notes and offline audio — kept on this device.</p>
      </div>
    </div>
    <div class="card form-card" data-editor style="max-width:820px">
      <div class="row space-between">
        <span class="small muted">${song ? 'Saved in your Song Lab' : 'New song'}</span>
        <button class="star ${s.favorite ? 'on' : ''}" id="s-fav" title="Favourite">${Icon('star')}</button>
      </div>
      <div class="grid grid-2" style="gap:10px">
        <div><label>Title</label><input type="text" id="s-title" value="${esc(s.title)}" placeholder="Song or arrangement title"></div>
        <div><label>Artist / source</label><input type="text" id="s-artist" value="${esc(s.artist)}" placeholder="e.g. Original Songs / Personal"></div>
      </div>
      <div class="grid grid-3" style="gap:10px">
        <div><label>Type</label><select id="s-kind">
          <option value="idea" ${s.kind === 'idea' ? 'selected' : ''}>${Icon('lightbulb')} Idea / Chords</option>
          <option value="lyrics" ${s.kind === 'lyrics' ? 'selected' : ''}>${Icon('note')} Lyrics</option>
          <option value="link" ${s.kind === 'link' ? 'selected' : ''}>${Icon('link')} External link</option>
          <option value="audio" ${s.kind === 'audio' ? 'selected' : ''}>${Icon('headphones')} Offline audio</option>
        </select></div>
        <div><label>Kingdom Song #</label><input type="text" id="s-num" value="${esc(s.songNumber || '')}" placeholder="e.g. 139"></div>
        <div><label>Playlist</label><select id="s-pl">${playlists.map((p) => `<option value="${p.id}" ${s.playlist === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
      </div>
      <label>Tags</label><input type="text" id="s-tags" value="${esc(s.tags || '')}" placeholder="worship, acoustic, family-worship">
      <label>Lyrics / chords / melody &amp; practice notes</label>
      <textarea id="s-idea" placeholder="Lyrics, capo, tempo, melody idea, or why this song encourages you…">${esc(s.idea)}</textarea>
      <label>Reference link (optional)</label>
      <div class="row">
        <input type="url" id="s-link" value="${esc(s.link || '')}" placeholder="https://…" style="flex:1">
        ${safeSongHref ? `<a class="btn secondary small" href="${esc(safeSongHref)}" target="_blank" rel="noopener noreferrer">${Icon('external')} Open</a>` : ''}
      </div>
      <div id="s-audio" class="mt"></div>
      <div class="row mt">
        <button class="btn" id="s-save">${Icon('save')} Save song</button>
        <a class="btn secondary" href="#/songs">All songs</a>
        ${song ? '<button class="btn danger" id="s-del">Delete</button>' : ''}
      </div>
      <p class="small muted">Tip: Use the offline recorder above to capture a melody demo, or upload an existing audio file — it plays 100% offline.</p>
    </div>`;

  let fav = !!s.favorite;
  view.querySelector('#s-fav').addEventListener('click', (e) => { fav = !fav; e.target.classList.toggle('on', fav); });
  VoiceTools.wireAudioWidget(view.querySelector('#s-audio'), fileId, (fid) => {
    fileId = fid;
    view.querySelector('#s-kind').value = 'audio';
  });
  view.querySelector('#s-save').addEventListener('click', () => {
    const data = {
      title: view.querySelector('#s-title').value.trim(),
      songNumber: view.querySelector('#s-num').value.trim(),
      artist: view.querySelector('#s-artist').value.trim(),
      kind: view.querySelector('#s-kind').value,
      playlist: view.querySelector('#s-pl').value,
      tags: view.querySelector('#s-tags').value.trim(),
      idea: view.querySelector('#s-idea').value,
      link: view.querySelector('#s-link').value.trim(),
      favorite: fav,
      fileId
    };
    if (!data.title && !data.idea && !data.link && !fileId) { toast('Add a title, lyric, link, or audio file first'); return; }
    if (data.link && !safeExternalHref(data.link)) {
      toast('Use a valid http or https link');
      view.querySelector('#s-link').focus();
      return;
    }
    if (song) Store.update('songs', song.id, data);
    else Store.insert('songs', data);
    toast('Song saved');
    location.hash = '#/songs';
  });
  const del = view.querySelector('#s-del');
  if (del) del.addEventListener('click', () => {
    if (UI.deleteWithUndo('songs', song.id, 'Song')) location.hash = '#/songs';
  });
};
