/* Gnosis — small accessible UI primitives.
   dialogs that replace the browser's blocking confirm()/prompt()/alert(), delete-with-undo,
   and a keyboard pass that makes card lists reachable without a mouse. */
const UI = (() => {
  const h = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* One modal at a time; resolves with true/false (confirm) or the typed string / null (prompt). */
  function dialog(opts) {
    return new Promise((resolve) => {
      const root = document.getElementById('modal-root');
      const prev = document.activeElement;
      const isPrompt = opts.input !== undefined;
      const okLabel = opts.confirmLabel || (isPrompt ? 'Save' : 'Confirm');
      root.innerHTML = `
        <div class="modal-overlay" id="ui-ov">
          <div class="modal dialog" role="dialog" aria-modal="true" aria-labelledby="ui-title">
            <div class="dialog-body">
              <h2 id="ui-title">${h(opts.title || 'Please confirm')}</h2>
              ${opts.message ? `<p class="dialog-msg">${h(opts.message)}</p>` : ''}
              ${isPrompt ? `<label for="ui-input">${h(opts.label || '')}</label><input id="ui-input" type="${h(opts.type || 'text')}" value="${h(opts.input)}" placeholder="${h(opts.placeholder || '')}"${opts.maxlength ? ` maxlength="${h(opts.maxlength)}"` : ''}${opts.inputmode ? ` inputmode="${h(opts.inputmode)}"` : ''} autocomplete="off">` : ''}
              ${opts.typeToConfirm ? `<label for="ui-type">Type <strong>${h(opts.typeToConfirm)}</strong> to continue</label><input id="ui-type" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false">` : ''}
            </div>
            <div class="dialog-foot">
              <button type="button" class="btn secondary" id="ui-cancel">${h(opts.cancelLabel || 'Cancel')}</button>
              <button type="button" class="btn${opts.danger ? ' danger' : ''}" id="ui-ok">${h(okLabel)}</button>
            </div>
          </div>
        </div>`;
      const ov = root.querySelector('#ui-ov');
      const ok = root.querySelector('#ui-ok');
      const input = root.querySelector('#ui-input');
      const typeIn = root.querySelector('#ui-type');
      const cancelValue = isPrompt ? null : false;

      const close = (val) => {
        document.removeEventListener('keydown', onKey, true);
        root.innerHTML = '';
        if (prev && prev.isConnected && prev.focus) { try { prev.focus(); } catch (e) { /* element gone */ } }
        resolve(val);
      };
      const submit = () => {
        if (typeIn && typeIn.value.trim().toUpperCase() !== String(opts.typeToConfirm).toUpperCase()) {
          toast('Type ' + opts.typeToConfirm + ' to continue');
          typeIn.focus();
          return;
        }
        close(isPrompt ? input.value : true);
      };
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(cancelValue); return; }
        if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); submit(); return; }
        if (e.key === 'Tab') {
          const f = Array.from(ov.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((x) => !x.disabled);
          if (!f.length) return;
          const first = f[0];
          const last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      document.addEventListener('keydown', onKey, true);
      ov.addEventListener('click', (e) => { if (e.target === ov) close(cancelValue); });
      root.querySelector('#ui-cancel').addEventListener('click', () => close(cancelValue));
      ok.addEventListener('click', submit);
      const focusEl = input || typeIn || ok;
      focusEl.focus();
      if (input && opts.select !== false) input.select();
    });
  }

  const confirm = (o) => dialog(Object.assign({ title: 'Please confirm' }, typeof o === 'string' ? { message: o } : o));
  const prompt = (o) => dialog(Object.assign({ title: 'Enter a value', input: '' }, typeof o === 'string' ? { label: o } : o));

  /* Delete immediately, keep it recoverable: an Undo toast plus 30 days in Trash. */
  function deleteWithUndo(col, id, label) {
    if (!Store.remove(col, id)) return false;
    toast((label || 'Item') + ' deleted', { label: 'Undo', run: () => { Store.undoLast(); App.route(); } });
    return true;
  }

  /* Card lists are built from divs for layout reasons; make them real buttons for keyboard users. */
  function enhance(root) {
    if (!root) return;
    root.querySelectorAll('.list-item').forEach((el) => {
      const tag = el.tagName;
      if (tag === 'A' || tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (el.querySelector('button, a, input, select, textarea')) return; // contains its own controls
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
    });
    tileRows(root);
    watch(root);
  }

  /* A list row can carry a pastel icon tile: put data-ico="heart" (and, if you like, data-tile="pink")
     on the row and the tile is put in place here, so every list in the app looks the same. */
  const TILE_CYCLE = ['pink', 'mint', 'lav', 'peach'];
  function tileRows(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.list-item[data-ico]').forEach((row) => {
      if (row.dataset.tiled) return;
      row.dataset.tiled = '1';
      const kids = Array.prototype.slice.call(row.children);
      const main = kids.filter((c) => c.classList.contains('list-item-main'))[0];
      const idx = row.parentElement ? Array.prototype.indexOf.call(row.parentElement.children, row) : 0;
      const tile = document.createElement('span');
      tile.className = 'tile tile-' + (row.dataset.tile || TILE_CYCLE[idx % TILE_CYCLE.length]);
      tile.setAttribute('aria-hidden', 'true');
      tile.innerHTML = Icon(row.dataset.ico);
      row.classList.add('has-tile');
      if (main) {
        row.insertBefore(tile, main);
      } else {
        const body = document.createElement('span');
        body.className = 'li-body';
        while (row.firstChild) body.appendChild(row.firstChild);
        row.appendChild(tile);
        row.appendChild(body);
      }
    });
  }

  /* Views re-render themselves (filters, tabs, saves); keep the tiles in place without every view asking. */
  let observer = null;
  function watch(root) {
    if (observer || typeof MutationObserver === 'undefined' || !root) return;
    observer = new MutationObserver(() => { observer.takeRecords(); tileRows(root); });
    observer.observe(root, { childList: true, subtree: true });
  }

  return { confirm, prompt, deleteWithUndo, enhance, tileRows, esc: h };
})();
