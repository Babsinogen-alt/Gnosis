/* Gnosis — clean print layouts for talk outlines, meeting notebooks and the monthly ministry report.
   Printing swaps the app for a dedicated, ink-friendly page (#print-root) so nothing is cut off. */
const Print = (() => {
  const escHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const val = (view, sel) => { const el = view.querySelector(sel); return el ? String(el.value || '').trim() : ''; };
  const block = (label, text) => (text ? `<section class="print-section"><div class="print-label">${escHtml(label)}</div><p>${escHtml(text)}</p></section>` : '');
  const dateLine = () => new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const selectedText = (view, sel) => { const el = view.querySelector(sel); return el && el.options && el.selectedIndex >= 0 ? el.options[el.selectedIndex].text : ''; };
  const join = (parts) => parts.filter(Boolean).join(' · ');

  function page(title, subtitle, html, pageClass) {
    let root = document.getElementById('print-root');
    if (!root) { root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
    root.className = pageClass || '';
    root.innerHTML = `<h1>${escHtml(title)}</h1><p class="print-sub">${escHtml(subtitle)}</p>${html}`;
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { /* printing unavailable */ }
    /* Safety net for browsers that never fire afterprint */
    setTimeout(done, 60000);
  }

  function talk(view) {
    const title = val(view, '#t-title') || 'Talk outline';
    const meta = join([val(view, '#t-part'), val(view, '#t-date'), (val(view, '#t-dur') || '5') + ' min', val(view, '#t-counsel') ? 'Counsel: ' + val(view, '#t-counsel') : '']);
    let outline = '';
    view.querySelectorAll('[data-o-head]').forEach((h, i) => {
      const pts = view.querySelector(`[data-o-points="${i}"]`);
      const mins = view.querySelector(`[data-o-min="${i}"]`);
      const heading = h.value.trim();
      const body = pts ? pts.value.trim() : '';
      if (!heading && !body) return;
      const time = mins && mins.value ? ' · ' + mins.value + ' min' : '';
      outline += `<section class="print-section"><div class="print-label">${escHtml(heading || 'Section ' + (i + 1))}${escHtml(time)}</div>${body ? `<p>${escHtml(body)}</p>` : ''}</section>`;
    });
    const checks = Array.from(view.querySelectorAll('[data-tcl]')).map((c) => ({ done: c.checked, text: c.parentElement && c.parentElement.nextElementSibling ? c.parentElement.nextElementSibling.textContent.trim() : '' }));
    const checklist = checks.length
      ? `<section class="print-section"><div class="print-label">Rehearsal checklist</div><table>${checks.map((c) => `<tr><td style="width:46pt">${c.done ? 'Done' : ''}</td><td>${escHtml(c.text)}</td></tr>`).join('')}</table></section>`
      : '';
    page(title, join([val(view, '#t-theme'), meta, 'Printed ' + dateLine()]),
      block('Theme & key scripture', val(view, '#t-theme')) + outline + block('Illustrations & real-life examples', val(view, '#t-ill')) + block('Delivery & counsel notes', val(view, '#t-notes')) + checklist);
  }

  function midweek(view) {
    const gems = Array.from(view.querySelectorAll('[data-gem-ref]')).map((r, i) => {
      const t = view.querySelector(`[data-gem-txt="${i}"]`);
      const ti = view.querySelector(`[data-gem-title="${i}"]`);
      const q = view.querySelector(`[data-gem-q="${i}"]`);
      return { ref: r.value.trim(), title: ti ? ti.value.trim() : '', insight: t ? t.value.trim() : '', question: q ? q.value.trim() : '' };
    }).filter((g) => g.ref || g.insight || g.title);
    const gemsHtml = gems.length
      ? `<section class="print-section"><div class="print-label">Spiritual Gems</div><table><tr><th>Scripture</th><th>Insight</th></tr>${gems.map((g) => `<tr><td style="white-space:nowrap">${escHtml(g.ref)}</td><td>${g.title ? `<strong>${escHtml(g.title)}</strong><br>` : ''}${escHtml(g.insight)}${g.question ? `<br><em>Reflection:</em> ${escHtml(g.question)}` : ''}</td></tr>`).join('')}</table></section>`
      : '';
    page('Midweek Meeting Notes',
      join([selectedText(view, '#mw-week'), val(view, '#mw-reading') ? 'Bible reading: ' + val(view, '#mw-reading') : '', val(view, '#mw-songs') ? 'Songs: ' + val(view, '#mw-songs') : '', 'Printed ' + dateLine()]),
      block("Treasures from God's Word", val(view, '#mw-treasures')) + gemsHtml +
      block('Apply Yourself to the Field Ministry', val(view, '#mw-ministry')) +
      block('Living as Christians', val(view, '#mw-living')) +
      block('Congregation Bible Study', val(view, '#mw-cbs')));
  }

  function weekend(view) {
    const paras = Array.from(view.querySelectorAll('[data-p-num]')).map((n, i) => {
      const t = view.querySelector(`[data-p-note="${i}"]`);
      return { n: n.value.trim(), note: t ? t.value.trim() : '' };
    }).filter((p) => p.n || p.note);
    const parasHtml = paras.length
      ? `<section class="print-section"><div class="print-label">Watchtower Study — ${escHtml(val(view, '#we-wt-title') || 'paragraph notes')}</div><table><tr><th>¶</th><th>Note</th></tr>${paras.map((p) => `<tr><td style="width:30pt">${escHtml(p.n)}</td><td>${escHtml(p.note)}</td></tr>`).join('')}</table></section>`
      : '';
    const talkTitle = val(view, '#we-talk-title');
    const talkNotes = val(view, '#we-talk-notes');
    const talkHtml = `<section class="print-section"><div class="print-label">Public talk${talkTitle ? ' — ' + escHtml(talkTitle) : ''}</div>${talkNotes ? `<p>${escHtml(talkNotes)}</p>` : ''}</section>`;
    page('Weekend Meeting Notes',
      join([selectedText(view, '#we-week'), val(view, '#we-speaker') ? 'Speaker: ' + val(view, '#we-speaker') : '', val(view, '#we-cong'), 'Printed ' + dateLine()]),
      talkHtml +
      (val(view, '#we-talk-ref') ? block('Theme scripture', val(view, '#we-talk-ref')) : '') +
      (val(view, '#we-wt-ref') ? block('Watchtower theme scripture', val(view, '#we-wt-ref')) : '') +
      parasHtml +
      block('Review & personal application', val(view, '#we-wt-review')));
  }

  function ministryReport(ym) {
    const s = Store.ministryMonthSummary(ym);
    const logs = Store.list('ministry.logs')
      .filter((l) => String(l.date || '').startsWith(ym))
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const rows = logs.map((l) => {
      const h = Math.floor((l.minutes || 0) / 60);
      const m = (l.minutes || 0) % 60;
      return `<tr><td style="white-space:nowrap">${escHtml(l.date)}</td><td style="white-space:nowrap">${h}h ${m ? m + 'm' : ''}</td><td>${l.placements || 0}</td><td>${l.videos || 0}</td><td>${l.returnVisits || 0}</td><td>${escHtml(l.notes || '')}</td></tr>`;
    }).join('');
    const role = Store.get().meta.role || 'publisher';
    page('Field Service Report — ' + ym,
      join(['Printed ' + dateLine(), role === 'publisher' ? 'Personal log' : 'Pioneer record']),
      `<section class="print-section print-report-metrics"><div class="print-row">${[['Bible studies', s.studiesCount], ['Hours', s.hours + 'h ' + s.remMinutes + 'm'], ['Placements', s.placements], ['Videos', s.videos], ['Return visits', s.returnVisits]].map(([label, value]) => `<div class="print-report-row"><span class="print-report-term">${escHtml(label)}</span><span class="print-report-leader"></span><strong class="print-report-value">${escHtml(value)}</strong></div>`).join('')}</div></section>` +
      (logs.length
        ? `<section class="print-section"><div class="print-label">Sessions</div><table><tr><th>Date</th><th>Time</th><th>Pl.</th><th>Vid.</th><th>RV</th><th>Notes</th></tr>${rows}</table></section>`
        : '<p>No sessions logged for this month.</p>') +
      `<p class="print-total">Total: ${s.hours} hours ${s.remMinutes} minutes across ${s.logsCount} session${s.logsCount === 1 ? '' : 's'}.</p>`, 'field-report');
  }

  return { page, talk, midweek, weekend, ministryReport };
})();
