/* Gnosis — Reminders: time-based nudges with in-app and system notifications.
   While Gnosis is open, a due reminder shows an in-app banner and (when allowed) a system
   notification. Browsers cannot wake a closed page, so every reminder can also be exported
   to the device calendar (.ics) for alerts when the app is closed. */
const Reminders = (() => {
  const REPEATS = [['none', 'Once'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']];
  const LINKS = [
    ['', 'Nothing in particular'],
    ['#/meetings/midweek', 'Midweek Meeting'],
    ['#/meetings/weekend', 'Weekend Meeting'],
    ['#/meetings/family', 'Family Worship'],
    ['#/ministry/overview', 'Field Ministry'],
    ['#/ministry/people', 'Return visits & Bible studies'],
    ['#/bible', 'Bible Study'],
    ['#/notebook', 'Notebook'],
    ['#/talks', 'Talk Prep'],
    ['#/journal', 'Blessings'],
    ['#/habits', 'Habits']
  ];
  /* deep links created from your own records (a person, an event…) get a readable label too */
  const PREFIXES = [
    ['#/ministry/person', 'Return visit / Bible study'], ['#/ministry', 'Field Ministry'], ['#/events', 'Event'],
    ['#/meetings', 'Meetings & Family'], ['#/notebook', 'Notebook'], ['#/bible', 'Bible Study'], ['#/talks', 'Talk Prep'],
    ['#/journal', 'Blessings'], ['#/habits', 'Habits'], ['#/review', 'Weekly Review'], ['#/reminders', 'Reminders']
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const toLocal = (d) => Store.dateKey(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  const whenMs = (r) => { const t = new Date(r.when).getTime(); return isNaN(t) ? Infinity : t; };
  const effMs = (r) => Math.max(whenMs(r), r.snoozedUntil || 0);
  const repeatLabel = (v) => (REPEATS.find((x) => x[0] === v) || REPEATS[0])[1];
  const linkLabel = (v) => {
    if (!v) return LINKS[0][1];
    const exact = LINKS.find((x) => x[0] === v);
    if (exact) return exact[1];
    const pre = PREFIXES.filter((x) => v === x[0] || v.startsWith(x[0] + '/')).sort((a, b) => b[0].length - a[0].length)[0];
    return pre ? pre[1] : 'Linked item';
  };

  const all = () => Store.list('reminders');
  const open = () => all().filter((r) => !r.done).sort((a, b) => effMs(a) - effMs(b));
  const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const endOfToday = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime(); };
  const dueNow = () => { const now = Date.now(); return open().filter((r) => effMs(r) <= now); };

  function groups() {
    const s = startOfToday();
    const e = endOfToday();
    const now = Date.now();
    const list = open();
    return {
      overdue: list.filter((r) => effMs(r) < s),
      today: list.filter((r) => effMs(r) >= s && effMs(r) <= e),
      upcoming: list.filter((r) => effMs(r) > e),
      due: list.filter((r) => effMs(r) <= now),
      done: all().filter((r) => r.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)).slice(0, 40)
    };
  }

  function fmtWhen(when) {
    const d = new Date(when);
    if (isNaN(d.getTime())) return '';
    const key = Store.dateKey(d);
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const day = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return Store.dateKey(x); };
    if (key === day(0)) return 'Today · ' + time;
    if (key === day(1)) return 'Tomorrow · ' + time;
    if (key === day(-1)) return 'Yesterday · ' + time;
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + time;
  }

  function rel(ms) {
    const mins = Math.round((ms - Date.now()) / 60000);
    const abs = Math.abs(mins);
    const unit = (n, u) => n + ' ' + u + (n === 1 ? '' : 's');
    if (abs < 1) return 'now';
    let txt;
    if (abs < 60) txt = unit(abs, 'min');
    else if (abs < 2880) txt = unit(Math.round(abs / 60), 'hour');
    else txt = unit(Math.round(abs / 1440), 'day');
    return mins > 0 ? 'in ' + txt : txt + ' ago';
  }
  const relWhen = (r) => rel(effMs(r));

  function nextWhen(when, repeat, repeatDay) {
    const d = new Date(when);
    if (isNaN(d.getTime())) return null;
    const now = Date.now();
    if (repeat === 'monthly') {
      const anchorDay = Math.min(31, Math.max(1, Number(repeatDay) || d.getDate()));
      const baseMonth = d.getMonth();
      let monthsAhead = 1;
      let candidate;
      do {
        candidate = new Date(d);
        candidate.setDate(1);
        candidate.setMonth(baseMonth + monthsAhead);
        const lastDay = new Date(candidate.getFullYear(), candidate.getMonth() + 1, 0).getDate();
        candidate.setDate(Math.min(anchorDay, lastDay));
        monthsAhead++;
      } while (candidate.getTime() <= now && monthsAhead < 502);
      return toLocal(candidate);
    }
    let guard = 0;
    do {
      if (repeat === 'daily') d.setDate(d.getDate() + 1);
      else if (repeat === 'weekly') d.setDate(d.getDate() + 7);
      else return null;
    } while (d.getTime() <= now && ++guard < 500);
    return toLocal(d);
  }

  function complete(id) {
    const r = Store.one('reminders', id);
    if (!r) return;
    if (r.repeat && r.repeat !== 'none') {
      const nx = nextWhen(r.when, r.repeat, r.repeatDay);
      Store.update('reminders', id, { when: nx, done: false, doneAt: null, notifiedAt: null, snoozedUntil: 0 });
      toast('Done — next reminder ' + (nx ? fmtWhen(nx).toLowerCase() : 'scheduled'));
    } else {
      Store.update('reminders', id, { done: true, doneAt: Date.now() });
      toast('Reminder completed');
    }
  }

  function snooze(id, mode) {
    const r = Store.one('reminders', id);
    if (!r) return;
    let until;
    if (mode === 'tomorrow') {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
      until = d.getTime();
      toast('Snoozed until tomorrow 9:00');
    } else {
      const mins = Number(mode) || 10;
      until = Date.now() + mins * 60000;
      toast('Snoozed for ' + (mins >= 60 ? (mins / 60) + ' hour' + (mins > 60 ? 's' : '') : mins + ' minutes'));
    }
    Store.update('reminders', id, { snoozedUntil: until, notifiedAt: null });
  }

  /* ---------- notifications ---------- */
  function permission() {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  }

  async function requestPermission() {
    if (typeof Notification === 'undefined') {
      toast('This browser cannot show notifications — reminders will appear inside Gnosis');
      return 'unsupported';
    }
    try {
      const p = await new Promise((res) => {
        const out = Notification.requestPermission(res);
        if (out && typeof out.then === 'function') out.then(res);
      });
      if (p === 'granted') toast('Notifications enabled');
      else if (p === 'denied') toast('Notifications are blocked for this site in your browser settings');
      return p;
    } catch (e) {
      toast('Could not enable notifications');
      return 'denied';
    }
  }

  async function systemNotify(title, body, route, tag) {
    if (permission() !== 'granted') return false;
    const opts = { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: tag || 'gnosis-reminder', renotify: true, data: { route: route || '#/reminders' } };
    try {
      const reg = navigator.serviceWorker && navigator.serviceWorker.getRegistration ? await navigator.serviceWorker.getRegistration() : null;
      if (reg && reg.showNotification) {
        await reg.showNotification(title, opts);
        return true;
      }
      const n = new Notification(title, opts);
      n.onclick = () => { window.focus(); location.hash = opts.data.route; n.close(); };
      return true;
    } catch (e) {
      return false;
    }
  }

  const notifyReminder = (r) => systemNotify('Gnosis reminder — ' + r.title, (r.notes || '').slice(0, 140) || 'Tap to open Gnosis', r.route, 'gnosis-' + r.id);
  const test = () => systemNotify('Gnosis notifications are on', 'You will see an alert like this when a reminder is due.', '#/reminders', 'gnosis-test');

  /* ---------- in-app banner ---------- */
  let bannerId = null;

  function ensureBanner() {
    let el = document.getElementById('reminder-banner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'reminder-banner';
      el.className = 'reminder-banner';
      el.setAttribute('role', 'alert');
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-rb]');
        if (!b) return;
        const r = bannerId ? Store.one('reminders', bannerId) : null;
        const act = b.dataset.rb;
        if (act === 'done' && r) complete(r.id);
        else if (act === 'snooze' && r) snooze(r.id, 10);
        else if (act === 'open' && r) { hideBanner(); location.hash = r.route || '#/reminders'; return; }
        if (act === 'dismiss') hideBanner(); else bannerNext();
        if (window.App && App.refreshBell) App.refreshBell();
      });
      const view = document.getElementById('view');
      if (view) {
        /* the banner lives at the top of the scrolling view; put it back whenever a view re-renders */
        new MutationObserver(() => {
          if (el.classList.contains('show') && el.parentNode !== view) view.prepend(el);
        }).observe(view, { childList: true });
      }
    }
    const view = document.getElementById('view');
    if (view) { if (el.parentNode !== view) view.prepend(el); } else if (!el.parentNode) document.body.appendChild(el);
    return el;
  }

  function showBanner(r) {
    const el = ensureBanner();
    bannerId = r.id;
    const earlier = whenMs(r) < startOfToday();
    el.innerHTML = `
      <div class="rb-icon">${Icon('bell')}</div>
      <div class="rb-text">
        <strong>${esc(r.title)}</strong>
        <span>${earlier ? 'Due ' + relWhen(r) : 'Reminder · ' + fmtWhen(r.when)}${r.notes ? ' — ' + esc(r.notes.slice(0, 90)) : ''}</span>
      </div>
      <div class="rb-actions">
        <button class="btn small" data-rb="done">${Icon('check')} Done</button>
        <button class="btn secondary small" data-rb="snooze">Snooze 10 min</button>
        ${r.route ? '<button class="btn ghost small" data-rb="open">Open</button>' : ''}
        <button class="icon-btn" data-rb="dismiss" aria-label="Dismiss">${Icon('x')}</button>
      </div>`;
    el.classList.add('show');
  }

  function hideBanner() {
    const el = document.getElementById('reminder-banner');
    if (el) el.classList.remove('show');
    bannerId = null;
  }

  function bannerNext() {
    const next = dueNow()[0];
    if (next) showBanner(next); else hideBanner();
  }

  /* Fire every reminder that has become due since the last check. Returns how many fired. */
  function check() {
    const now = Date.now();
    const fire = open().filter((r) => effMs(r) <= now && !r.notifiedAt);
    if (!fire.length) return 0;
    fire.forEach((r) => Store.update('reminders', r.id, { notifiedAt: now }));
    fire.forEach((r) => notifyReminder(r));
    showBanner(fire[0]);
    if (window.App && App.refreshBell) App.refreshBell();
    return fire.length;
  }

  /* ---------- notification centre (bell) ---------- */
  function openCentre() {
    const root = document.getElementById('modal-root');
    const prev = document.activeElement;
    const close = () => {
      document.removeEventListener('keydown', onKey, true);
      root.innerHTML = '';
      if (prev && prev.isConnected && prev.focus) { try { prev.focus(); } catch (e) { /* gone */ } }
    };
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }

    const row = (r) => `
      <div class="bell-row${effMs(r) <= Date.now() ? ' is-due' : ''}">
        <div class="bell-main">
          <div class="bell-title">${esc(r.title)}</div>
          <div class="bell-meta">${esc(fmtWhen(r.when))} · ${esc(relWhen(r))}${r.notes ? ' · ' + esc(r.notes.slice(0, 70)) : ''}</div>
        </div>
        <div class="bell-actions">
          <button class="btn small" data-bell-done="${r.id}">Done</button>
          <button class="btn secondary small" data-bell-snooze="${r.id}">10 min</button>
          ${r.route ? `<button class="btn ghost small" data-bell-open="${r.id}">Open</button>` : ''}
        </div>
      </div>`;

    const render = () => {
      const g = groups();
      const later = g.today.filter((r) => effMs(r) > Date.now());
      const empty = !g.due.length && !later.length && !g.upcoming.length;
      root.innerHTML = `
        <div class="modal-overlay" id="bell-ov">
          <div class="modal" role="dialog" aria-modal="true" aria-label="Reminders">
            <div class="modal-head">
              <h2>${Icon('bell')} Reminders</h2>
              <button class="icon-btn" id="bell-close" aria-label="Close">${Icon('x')}</button>
            </div>
            <div class="modal-results">
              ${empty ? `<div class="empty"><div class="big">${Icon('check-circle')}</div><p>Nothing due. You are all caught up.</p></div>` : ''}
              ${g.due.length ? `<div class="result-group-label">Due now</div>${g.due.map(row).join('')}` : ''}
              ${later.length ? `<div class="result-group-label">Later today</div>${later.map(row).join('')}` : ''}
              ${g.upcoming.length ? `<div class="result-group-label">Coming up</div>${g.upcoming.slice(0, 6).map(row).join('')}` : ''}
            </div>
            <div class="modal-foot">
              <button class="btn secondary small" id="bell-new">${Icon('plus')} New reminder</button>
              <a class="btn small" href="#/reminders" id="bell-all">All reminders</a>
            </div>
          </div>
        </div>`;
      root.querySelector('#bell-close').addEventListener('click', close);
      root.querySelector('#bell-ov').addEventListener('click', (e) => { if (e.target.id === 'bell-ov') close(); });
      root.querySelector('#bell-new').addEventListener('click', () => { close(); location.hash = '#/reminders/new'; });
      root.querySelector('#bell-all').addEventListener('click', close);
      root.querySelectorAll('[data-bell-done]').forEach((b) => b.addEventListener('click', () => { complete(b.dataset.bellDone); render(); if (window.App && App.refreshBell) App.refreshBell(); }));
      root.querySelectorAll('[data-bell-snooze]').forEach((b) => b.addEventListener('click', () => { snooze(b.dataset.bellSnooze, 10); render(); if (window.App && App.refreshBell) App.refreshBell(); }));
      root.querySelectorAll('[data-bell-open]').forEach((b) => b.addEventListener('click', () => {
        const r = Store.one('reminders', b.dataset.bellOpen);
        close();
        location.hash = (r && r.route) || '#/reminders';
      }));
    };

    document.addEventListener('keydown', onKey, true);
    render();
    const first = root.querySelector('[data-bell-done]') || root.querySelector('#bell-close');
    if (first) first.focus();
  }

  /* ---------- calendar export (.ics with an alarm) ---------- */
  function ics(r) {
    const d = new Date(r.when);
    const stamp = (x) => x.getUTCFullYear() + pad(x.getUTCMonth() + 1) + pad(x.getUTCDate()) + 'T' + pad(x.getUTCHours()) + pad(x.getUTCMinutes()) + pad(x.getUTCSeconds()) + 'Z';
    const q = (s) => String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const base = location.href.split('#')[0];
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Gnosis//Reminders//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + r.id + '@gnosis.local',
      'DTSTAMP:' + stamp(new Date()),
      'DTSTART:' + stamp(d),
      'DTEND:' + stamp(new Date(d.getTime() + 15 * 60000)),
      'SUMMARY:' + q(r.title)
    ];
    if (r.repeat === 'daily') lines.push('RRULE:FREQ=DAILY');
    if (r.repeat === 'weekly') lines.push('RRULE:FREQ=WEEKLY');
    if (r.repeat === 'monthly') lines.push('RRULE:FREQ=MONTHLY');
    lines.push(
      'DESCRIPTION:' + q((r.notes || '') + (r.notes ? '\n' : '') + 'Open in Gnosis: ' + base + (r.route || '#/reminders')),
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + q(r.title),
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    );
    return lines.join('\r\n');
  }

  function downloadICS(r) {
    try {
      const blob = new Blob([ics(r)], { type: 'text/calendar;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = ('gnosis-reminder-' + (r.title || 'reminder')).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 60) + '.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      toast('Calendar file downloaded — open it to add an alert on this device');
    } catch (e) {
      toast('Could not create the calendar file on this device');
    }
  }

  /* ---------- starters and suggestions from your own records ---------- */
  function defaultWhen() {
    const d = new Date(Date.now() + 3600e3);
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
    return toLocal(d);
  }

  function nextDow(day, time) {
    const d = new Date();
    d.setDate(d.getDate() + ((Number(day) - d.getDay() + 7) % 7));
    const parts = String(time || '19:00').split(':').map(Number);
    d.setHours(parts[0] || 0, parts[1] || 0, 0, 0);
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 7);
    return toLocal(d);
  }

  function at(dayKey, time) {
    const parts = String(time || '09:00').split(':').map(Number);
    return toLocal(new Date(new Date(dayKey + 'T00:00:00').getTime() + ((parts[0] || 0) * 60 + (parts[1] || 0)) * 60000));
  }

  function presets() {
    const s = Store.get().meta.schedule || {};
    const day = (n) => Store.dateKey(new Date(Date.now() + n * 864e5));
    return [
      { title: 'Midweek Meeting', icon: 'book', when: nextDow(s.midweekDay ?? 3, s.midweekTime || '19:00'), repeat: 'weekly', route: '#/meetings/midweek', notes: '' },
      { title: 'Weekend Meeting', icon: 'book', when: nextDow(s.weekendDay ?? 0, s.weekendTime || '10:00'), repeat: 'weekly', route: '#/meetings/weekend', notes: '' },
      { title: 'Family Worship', icon: 'home', when: nextDow(s.familyWorshipDay ?? 1, s.familyWorshipTime || '19:30'), repeat: 'weekly', route: '#/meetings/family', notes: '' },
      { title: 'Daily Bible reading', icon: 'book-open', when: at(day(1), '07:00'), repeat: 'daily', route: '#/bible', notes: '' },
      { title: 'Follow up a return visit', icon: 'users', when: at(day(1), '10:00'), repeat: 'none', route: '#/ministry/people', notes: '' }
    ];
  }

  function suggestions() {
    const out = [];
    const today = Store.todayKey();
    const soon = Store.dateKey(new Date(Date.now() + 7 * 864e5));
    const later = Store.dateKey(new Date(Date.now() + 30 * 864e5));
    const have = new Set(all().map((r) => String(r.title || '').toLowerCase()));
    Store.list('ministry.people').forEach((p) => {
      if (!p.nextVisit || p.nextVisit < today || p.nextVisit > soon) return;
      const title = (p.type === 'study' ? 'Bible study — ' : 'Return visit — ') + p.name;
      if (have.has(title.toLowerCase())) return;
      out.push({ title, icon: 'users', label: p.nextVisit, when: at(p.nextVisit, '10:00'), repeat: 'none', route: '#/ministry/person/' + p.id, notes: p.nextQuestion ? 'Ask: ' + p.nextQuestion : '' });
    });
    Store.list('events').forEach((e) => {
      if (!e.date || e.date < today || e.date > later) return;
      const title = 'Day before: ' + e.title;
      if (have.has(title.toLowerCase())) return;
      const d = new Date(e.date + 'T00:00:00');
      d.setDate(d.getDate() - 1);
      out.push({ title, icon: 'calendar', label: e.date, when: toLocal(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 18, 0)), repeat: 'none', route: '#/events/' + e.id, notes: e.location || '' });
    });
    return out;
  }

  let draft = null;
  const setDraft = (d) => { draft = d; };
  const takeDraft = () => { const d = draft; draft = null; return d; };

  return {
    REPEATS, LINKS, all, open, groups, dueNow, effMs, whenMs, startOfToday, endOfToday,
    fmtWhen, relWhen, nextWhen, complete, snooze,
    permission, requestPermission, systemNotify, test, check, hideBanner, bannerNext, openCentre,
    ics, downloadICS, defaultWhen, presets, suggestions, setDraft, takeDraft, repeatLabel, linkLabel
  };
})();

/* ================= REMINDERS VIEW ================= */
Views.reminders = function (view, params) {
  const id = params[0];
  if (id === 'new') return reminderEditor(view, null, Reminders.takeDraft());
  if (id && Store.one('reminders', id)) return reminderEditor(view, Store.one('reminders', id));

  const showDone = view.dataset.rdone === '1';
  const g = Reminders.groups();
  const perm = Reminders.permission();
  const presets = Reminders.presets();
  const sug = Reminders.suggestions();
  const now = Date.now();

  const row = (r) => {
    const eff = Reminders.effMs(r);
    const isDue = !r.done && eff <= now;
    const isOverdue = !r.done && eff < Reminders.startOfToday();
    return `<div class="rem-row${isDue ? ' is-due' : ''}${isOverdue ? ' is-overdue' : ''}${r.done ? ' is-done' : ''}">
      <button class="rem-check" data-rem-done="${r.id}" aria-label="${r.done ? 'Mark as not done' : 'Mark as done'}" title="${r.done ? 'Mark as not done' : 'Mark as done'}">${Icon(r.done ? 'check-circle' : 'square')}</button>
      <div class="rem-main" data-rem-open="${r.id}" role="button" tabindex="0">
        <div class="rem-title">${esc(r.title)}</div>
        <div class="rem-meta">
          ${Icon('clock')} ${esc(Reminders.fmtWhen(r.when))}${r.done ? '' : ' · ' + esc(Reminders.relWhen(r))}
          ${r.repeat && r.repeat !== 'none' ? ` · ${Icon('repeat')} ${esc(Reminders.repeatLabel(r.repeat))}` : ''}
          ${r.route ? ` · ${Icon('link')} ${esc(Reminders.linkLabel(r.route))}` : ''}
        </div>
        ${r.notes ? `<div class="rem-notes">${esc(r.notes)}</div>` : ''}
      </div>
      <div class="rem-actions">
        ${r.done ? '' : `<select class="rem-snooze" data-rem-snooze="${r.id}" aria-label="Snooze">
          <option value="">Snooze</option><option value="10">10 minutes</option><option value="60">1 hour</option><option value="tomorrow">Tomorrow 9:00</option>
        </select>`}
        <button class="icon-btn-card" data-rem-ics="${r.id}" title="Add to calendar (.ics)" aria-label="Add to calendar">${Icon('calendar-days')}</button>
        <button class="icon-btn-card" data-rem-del="${r.id}" title="Delete" aria-label="Delete reminder">${Icon('trash')}</button>
      </div>
    </div>`;
  };
  const group = (title, list, cls) => (list.length ? `<h3 class="rem-group ${cls || ''}">${title} <span class="tab-count">${list.length}</span></h3><div class="list">${list.map(row).join('')}</div>` : '');
  const openCount = g.overdue.length + g.today.length + g.upcoming.length;

  view.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Reminders</h1>
        <p class="page-sub">Gentle nudges for meeting preparation, return visits, reading, and anything else you want to remember. Gnosis alerts you while it is open — add important ones to your calendar for alerts when it is closed.</p>
      </div>
      <a class="btn" href="#/reminders/new">${Icon('bell')} New reminder</a>
    </div>

    ${perm === 'granted'
      ? `<p class="small muted mb">${Icon('check-circle')} Notifications are on — Gnosis alerts you on this device while it is open.</p>`
      : `<div class="notice mb">
          <div class="notice-ico">${Icon('bell')}</div>
          <div class="notice-text">
            <strong>Notifications are ${perm === 'denied' ? 'blocked' : 'off'}.</strong>
            ${perm === 'unsupported'
              ? ' This browser cannot show system notifications, so reminders appear inside Gnosis instead.'
              : perm === 'denied'
                ? ' Allow notifications for this site in your browser settings to get alerts while Gnosis is open. Reminders still appear inside the app.'
                : ' Turn them on to get an alert on this device when a reminder is due. Reminders also appear inside the app.'}
          </div>
          ${perm === 'default' ? '<button class="btn small" id="rem-enable">Enable</button>' : ''}
        </div>`}

    <div class="card mb">
      <h3>${Icon('sparkles')} One-tap starters</h3>
      <div class="chips">
        ${presets.map((p, i) => `<button class="chip" data-preset="${i}">${Icon(p.icon)} ${esc(p.title)}</button>`).join('')}
      </div>
      ${sug.length ? `
        <p class="small muted mt">${Icon('lightbulb')} From your own records:</p>
        <div class="chips">
          ${sug.map((x, i) => `<button class="chip" data-sug="${i}">${Icon(x.icon)} <span>${esc(x.title)}</span> <span class="muted nb">· ${esc(x.label)}</span></button>`).join('')}
        </div>` : ''}
    </div>

    <div class="tabs-bar mb">
      <button class="tab-pill ${!showDone ? 'active' : ''}" data-rd="">Open <span class="tab-count">${openCount}</span></button>
      <button class="tab-pill ${showDone ? 'active' : ''}" data-rd="1">Completed <span class="tab-count">${g.done.length}</span></button>
    </div>

    ${showDone
      ? (g.done.length ? `<div class="list">${g.done.map(row).join('')}</div>` : `<div class="empty card"><div class="big">${Icon('check-circle')}</div><p>Completed reminders appear here.</p></div>`)
      : `${group('Overdue', g.overdue, 'is-overdue')}
         ${group('Today', g.today)}
         ${group('Coming up', g.upcoming)}
         ${openCount ? '' : `<div class="empty card"><div class="big">${Icon('bell')}</div><p>No reminders yet. Create one, or tap a starter above to prefill it.</p><a class="btn" href="#/reminders/new">Create your first reminder</a></div>`}`}`;

  const rerender = () => { if (window.App && App.refreshBell) App.refreshBell(); Views.reminders(view, []); };

  view.querySelectorAll('[data-rem-open]').forEach((el) => el.addEventListener('click', () => { location.hash = '#/reminders/' + el.dataset.remOpen; }));
  view.querySelectorAll('[data-rem-done]').forEach((b) => b.addEventListener('click', () => {
    const r = Store.one('reminders', b.dataset.remDone);
    if (!r) return;
    if (r.done) Store.update('reminders', r.id, { done: false, doneAt: null, notifiedAt: null });
    else Reminders.complete(r.id);
    rerender();
  }));
  view.querySelectorAll('[data-rem-snooze]').forEach((sel) => sel.addEventListener('change', () => {
    if (!sel.value) return;
    Reminders.snooze(sel.dataset.remSnooze, sel.value);
    rerender();
  }));
  view.querySelectorAll('[data-rem-ics]').forEach((b) => b.addEventListener('click', () => {
    const r = Store.one('reminders', b.dataset.remIcs);
    if (r) Reminders.downloadICS(r);
  }));
  view.querySelectorAll('[data-rem-del]').forEach((b) => b.addEventListener('click', () => {
    if (UI.deleteWithUndo('reminders', b.dataset.remDel, 'Reminder')) rerender();
  }));
  view.querySelectorAll('[data-rd]').forEach((b) => b.addEventListener('click', () => { view.dataset.rdone = b.dataset.rd; Views.reminders(view, []); }));
  view.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => { Reminders.setDraft(presets[Number(b.dataset.preset)]); location.hash = '#/reminders/new'; }));
  view.querySelectorAll('[data-sug]').forEach((b) => b.addEventListener('click', () => { Reminders.setDraft(sug[Number(b.dataset.sug)]); location.hash = '#/reminders/new'; }));
  const enable = view.querySelector('#rem-enable');
  if (enable) enable.addEventListener('click', async () => {
    const p = await Reminders.requestPermission();
    if (p === 'granted') Reminders.test();
    Views.reminders(view, []);
  });
};

function reminderEditor(view, r, draft) {
  const base = r || draft || {};
  const when = base.when || Reminders.defaultWhen();
  const date = when.slice(0, 10);
  const time = when.slice(11, 16);
  view.innerHTML = `
    <a class="back-link" href="#/reminders">${Icon('arrow-left')} Reminders</a>
    <div class="page-header">
      <div>
        <h1 class="page-title">${r ? 'Edit reminder' : 'New reminder'}</h1>
        <p class="page-sub">Gnosis alerts you while it is open — add important ones to your calendar for alerts when it is closed.</p>
      </div>
    </div>
    <div class="card form-card">
      <label>What should Gnosis remind you about?</label>
      <input type="text" id="r-title" value="${esc(base.title || '')}" placeholder="e.g. Prepare Midweek Meeting notes">
      <div class="form-row">
        <div><label>Date</label><input type="date" id="r-date" value="${esc(date)}"></div>
        <div><label>Time</label><input type="time" id="r-time" value="${esc(time)}"></div>
        <div><label>Repeat</label><select id="r-repeat">${Reminders.REPEATS.map(([v, l]) => `<option value="${v}" ${(base.repeat || 'none') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      </div>
      <label>Open this when tapped (optional)</label>
      <select id="r-route">${base.route && !Reminders.LINKS.some(([v]) => v === base.route) ? `<option value="${esc(base.route)}" selected>${esc(Reminders.linkLabel(base.route))} — this record</option>` : ''}${Reminders.LINKS.map(([v, l]) => `<option value="${v}" ${(base.route || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label>Notes (optional)</label>
      <textarea id="r-notes" style="min-height:92px" placeholder="Anything helpful to see when the reminder appears…">${esc(base.notes || '')}</textarea>
      <div class="row mt">
        <button class="btn" id="r-save">${Icon('save')} Save reminder</button>
        <a class="btn secondary" href="#/reminders">Cancel</a>
        ${r ? `<button class="btn secondary" id="r-ics">${Icon('calendar-days')} Add to calendar</button><button class="btn danger" id="r-del">Delete</button>` : ''}
      </div>
      <p class="small muted mt">${Icon('lightbulb')} Gnosis can alert you while it is open. For alerts when it is closed, use <strong>Add to calendar</strong> — it creates a calendar entry with an alarm on this device.</p>
    </div>`;

  view.querySelector('#r-save').addEventListener('click', () => {
    const title = view.querySelector('#r-title').value.trim();
    if (!title) { toast('Give the reminder a title'); view.querySelector('#r-title').focus(); return; }
    const whenValue = view.querySelector('#r-date').value + 'T' + (view.querySelector('#r-time').value || '09:00');
    if (isNaN(new Date(whenValue).getTime())) { toast('Choose a valid date and time'); return; }
    const data = {
      title,
      when: whenValue,
      repeat: view.querySelector('#r-repeat').value,
      repeatDay: Number(view.querySelector('#r-date').value.slice(-2)) || new Date(whenValue).getDate(),
      route: view.querySelector('#r-route').value,
      notes: view.querySelector('#r-notes').value.trim()
    };
    if (r) {
      if (r.when !== whenValue) { data.notifiedAt = null; data.snoozedUntil = 0; }
      Store.update('reminders', r.id, data);
      toast('Reminder updated');
    } else {
      Store.insert('reminders', Object.assign(data, { done: false, notifiedAt: null, snoozedUntil: 0 }));
      toast('Reminder set — ' + Reminders.fmtWhen(whenValue).toLowerCase());
    }
    if (window.App && App.refreshBell) App.refreshBell();
    Reminders.check();
    location.hash = '#/reminders';
  });
  const icsBtn = view.querySelector('#r-ics');
  if (icsBtn) icsBtn.addEventListener('click', () => Reminders.downloadICS(r));
  const del = view.querySelector('#r-del');
  if (del) del.addEventListener('click', () => {
    if (UI.deleteWithUndo('reminders', r.id, 'Reminder')) {
      if (window.App && App.refreshBell) App.refreshBell();
      location.hash = '#/reminders';
    }
  });
}
