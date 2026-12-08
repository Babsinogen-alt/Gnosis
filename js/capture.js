/* Gnosis — Quick capture: one box for a thought, a discovery, a finding, a reminder or a blessing.
   Opens from anywhere (sidebar button, mobile bar, or the "N" key) and saves without leaving the page. */
const Capture = (() => {
  const KINDS = [
    ['inbox', 'Inbox', 'inbox'],
    ['note', 'Note', 'note'],
    ['discovery', 'Discovery', 'lightbulb'],
    ['finding', 'Finding', 'flask'],
    ['reminder', 'Reminder', 'bell'],
    ['blessing', 'Blessing', 'heart']
  ];

  function open() {
    const root = document.getElementById('modal-root');
    const prev = document.activeElement;
    let kind = 'inbox';
    const when = Reminders.defaultWhen();

    const close = () => {
      document.removeEventListener('keydown', onKey, true);
      root.innerHTML = '';
      if (prev && prev.isConnected && prev.focus) { try { prev.focus(); } catch (e) { /* gone */ } }
    };
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); }
    }

    root.innerHTML = `
      <div class="modal-overlay" id="cap-ov">
        <div class="modal capture" role="dialog" aria-modal="true" aria-label="Quick capture">
          <div class="modal-head">
            <h2>${Icon('plus')} Quick capture</h2>
            <button class="icon-btn" id="cap-close" aria-label="Close">${Icon('x')}</button>
          </div>
          <div class="capture-body">
            <input type="text" id="cap-title" placeholder="Title (optional)" autocomplete="off">
            <textarea id="cap-text" placeholder="What is on your mind? A thought, a discovery, a finding, something to remember…"></textarea>
            <div id="cap-when" class="form-row two" hidden>
              <div><label>Date</label><input type="date" id="cap-date" value="${esc(when.slice(0, 10))}"></div>
              <div><label>Time</label><input type="time" id="cap-time" value="${esc(when.slice(11, 16))}"></div>
            </div>
            <div class="chips" id="cap-kinds">
              ${KINDS.map(([k, label, icon]) => `<button type="button" class="chip ${k === kind ? 'active' : ''}" data-k="${k}">${Icon(icon)} ${label}</button>`).join('')}
            </div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn secondary small" id="cap-dict">${Icon('mic')} Dictate</button>
            <span class="spacer"></span>
            <button type="button" class="btn secondary" id="cap-cancel">Cancel</button>
            <button type="button" class="btn" id="cap-save">${Icon('check')} Save</button>
          </div>
        </div>
      </div>`;

    const q = (sel) => root.querySelector(sel);
    const whenRow = q('#cap-when');
    q('#cap-close').addEventListener('click', close);
    q('#cap-cancel').addEventListener('click', close);
    q('#cap-ov').addEventListener('click', (e) => { if (e.target.id === 'cap-ov') close(); });
    q('#cap-kinds').querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      kind = b.dataset.k;
      q('#cap-kinds').querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('active', x === b));
      whenRow.hidden = kind !== 'reminder';
      q('#cap-text').placeholder = kind === 'reminder'
        ? 'Anything to see when the reminder appears…'
        : kind === 'blessing'
          ? 'How did you see Jehovah’s hand or goodness?'
          : 'What is on your mind? A thought, a discovery, a finding, something to remember…';
    }));
    if (typeof VoiceTools !== 'undefined') VoiceTools.attachDictation(q('#cap-dict'), q('#cap-text'));

    function save() {
      const title = q('#cap-title').value.trim();
      const text = q('#cap-text').value.trim();
      if (!title && !text) { toast('Write something first'); q('#cap-text').focus(); return; }
      const firstLine = text.split('\n')[0].slice(0, 80);
      const rest = text.replace(/^[^\n]*\n?/, '').trim();
      let route = '#/notebook/inbox';
      let label = 'Inbox';
      if (kind === 'reminder') {
        const w = q('#cap-date').value + 'T' + (q('#cap-time').value || '09:00');
        if (isNaN(new Date(w).getTime())) { toast('Choose a valid date and time'); return; }
        const r = Store.insert('reminders', { title: title || firstLine, when: w, repeat: 'none', route: '', notes: title ? text : rest, done: false, notifiedAt: null, snoozedUntil: 0 });
        route = '#/reminders/' + r.id;
        label = 'Reminder set for ' + Reminders.fmtWhen(w).toLowerCase();
      } else if (kind === 'blessing') {
        const j = Store.insert('journal', { title: title || firstLine, text: title ? text : rest, scripture: '', category: 'Jehovah’s Hand', favorite: false, date: Store.todayKey() });
        route = '#/journal/' + j.id;
        label = 'Blessing recorded';
      } else {
        const n = Store.insert('notes', { title: title || firstLine, body: title ? text : rest, section: kind, tags: [], favorite: false, pinned: false });
        route = '#/notebook/entry/' + n.id;
        label = 'Saved to ' + (Store.section(kind) || {}).name;
      }
      close();
      if (window.App && App.refreshBell) App.refreshBell();
      toast(label, { label: 'Open', run: () => { location.hash = route; } });
    }
    q('#cap-save').addEventListener('click', save);

    document.addEventListener('keydown', onKey, true);
    q('#cap-title').focus();
  }

  return { open };
})();
