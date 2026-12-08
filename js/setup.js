/* Gnosis — guided first-run setup: name, ministry role, congregation schedule, appearance */
const SetupWizard = (() => {
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const STEPS = ['Welcome', 'Your ministry', 'Your week', 'Finish'];
  const ROLE_GOAL = { publisher: 0, auxiliary: 30, regular: 50, special: 100 };

  function open(onDone) {
    const root = document.getElementById('modal-root');
    const m = Store.get().meta;
    const s = m.schedule || {};
    const state = {
      userName: m.userName || '',
      congregation: m.congregation || '',
      role: m.role || 'publisher',
      monthlyHourGoal: Number(m.monthlyHourGoal) || 0,
      midweekDay: s.midweekDay ?? 3,
      midweekTime: s.midweekTime || '19:00',
      weekendDay: s.weekendDay ?? 0,
      weekendTime: s.weekendTime || '10:00',
      familyWorshipDay: s.familyWorshipDay ?? 1,
      familyWorshipTime: s.familyWorshipTime || '19:30',
      theme: m.theme || 'light',
      palette: m.palette || 'vibrant',
      fontScale: m.fontScale || 'normal'
    };
    let step = 0;

    const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
    const skip = () => { Store.meta({ onboarded: true }); close(); if (onDone) onDone(); };
    function onKey(e) { if (e.key === 'Escape') skip(); }
    const capture = () => {
      root.querySelectorAll('[data-k]').forEach((el) => {
        const k = el.dataset.k;
        state[k] = el.type === 'number' ? Math.max(0, parseInt(el.value, 10) || 0) : el.value;
      });
    };
    const dayOptions = (v) => DAYS.map((d, i) => `<option value="${i}" ${Number(v) === i ? 'selected' : ''}>${d}</option>`).join('');
    const roleOptions = () => [
      ['publisher', 'Congregation Publisher'],
      ['auxiliary', 'Auxiliary Pioneer (15 / 30 hrs)'],
      ['regular', 'Regular Pioneer (50 hrs/mo)'],
      ['special', 'Special Pioneer / Missionary']
    ].map(([v, l]) => `<option value="${v}" ${state.role === v ? 'selected' : ''}>${l}</option>`).join('');

    function body() {
      if (step === 0) return `
        <label>Your name (optional)</label>
        <input type="text" data-k="userName" value="${esc(state.userName)}" placeholder="e.g. Babs">
        <label>Congregation (optional)</label>
        <input type="text" data-k="congregation" value="${esc(state.congregation)}" placeholder="e.g. Central Congregation">
        <p class="small muted mt">Everything you enter stays in this browser. Gnosis has no account and sends nothing anywhere.</p>`;
      if (step === 1) return `
        <label>Your ministry role</label>
        <select data-k="role">${roleOptions()}</select>
        <div id="wiz-goal-wrap" style="${state.role === 'publisher' ? 'display:none' : ''}">
          <label>Monthly hour goal</label>
          <input type="number" data-k="monthlyHourGoal" value="${state.monthlyHourGoal || ROLE_GOAL[state.role] || 0}" min="0" max="200">
        </div>
        <p class="small muted mt">Pioneers get an hour-goal progress bar on the Ministry page. Publishers can still log hours privately.</p>`;
      if (step === 2) return `
        <div class="grid grid-2">
          <div><label>Midweek Meeting day</label><select data-k="midweekDay">${dayOptions(state.midweekDay)}</select></div>
          <div><label>Midweek time</label><input type="time" data-k="midweekTime" value="${esc(state.midweekTime)}"></div>
          <div><label>Weekend Meeting day</label><select data-k="weekendDay">${dayOptions(state.weekendDay)}</select></div>
          <div><label>Weekend time</label><input type="time" data-k="weekendTime" value="${esc(state.weekendTime)}"></div>
          <div><label>Family Worship day</label><select data-k="familyWorshipDay">${dayOptions(state.familyWorshipDay)}</select></div>
          <div><label>Family Worship time</label><input type="time" data-k="familyWorshipTime" value="${esc(state.familyWorshipTime)}"></div>
        </div>
        <p class="small muted mt">Home counts down to these automatically. You can change them later in Settings.</p>`;
      return `
        <label>Appearance</label>
        <div class="chips">
          <button type="button" class="chip ${state.theme !== 'dark' ? 'active' : ''}" data-theme="light">${Icon('sun')} Light</button>
          <button type="button" class="chip ${state.theme === 'dark' ? 'active' : ''}" data-theme="dark">${Icon('moon')} Dark</button>
        </div>
        <label>Colour theme</label>
        <div class="palette-grid">
          ${PALETTES.map((p) => `
            <button type="button" class="palette-option ${state.palette === p.id ? 'active' : ''}" data-palette="${p.id}" aria-pressed="${state.palette === p.id}">
              <span class="palette-swatch" style="background:${p.swatch}"></span>
              <span><span class="palette-name">${p.name}</span><span class="palette-note">${p.note}</span></span>
            </button>`).join('')}
        </div>
        <label>Text size</label>
        <div class="chips">
          <button type="button" class="chip ${state.fontScale !== 'large' ? 'active' : ''}" data-font="normal">Normal</button>
          <button type="button" class="chip ${state.fontScale === 'large' ? 'active' : ''}" data-font="large">Large (easier reading)</button>
        </div>
        <p class="small muted mt">You can change any of this later in Settings, and set a 4-digit PIN to lock Gnosis on this device.</p>`;
    }

    function finish() {
      const cur = Store.get().meta.schedule || {};
      Store.meta({
        userName: String(state.userName || '').trim(),
        congregation: String(state.congregation || '').trim(),
        role: state.role,
        monthlyHourGoal: state.role === 'publisher' ? 0 : (Number(state.monthlyHourGoal) || 0),
        schedule: {
          ...cur,
          midweekDay: Number(state.midweekDay),
          midweekTime: state.midweekTime || '19:00',
          weekendDay: Number(state.weekendDay),
          weekendTime: state.weekendTime || '10:00',
          familyWorshipDay: Number(state.familyWorshipDay),
          familyWorshipTime: state.familyWorshipTime || '19:30'
        },
        theme: state.theme,
        palette: state.palette,
        fontScale: state.fontScale,
        onboarded: true
      });
      App.applyTheme();
      App.applyFontScale();
      App.refreshChrome();
      close();
      toast('Gnosis is now set up for you');
      if (onDone) onDone(); else App.route();
    }

    function render() {
      const intro = [
        'A minute of setup so Gnosis fits your life.',
        'How you serve decides what the Ministry page shows.',
        'When you meet, so Home can count down.',
        'Choose how Gnosis looks.'
      ][step];
      root.innerHTML = `
        <div class="modal-overlay" id="wiz-ov">
          <div class="modal wizard" role="dialog" aria-modal="true" aria-label="Personalise Gnosis">
            <div class="wizard-head">
              <h2>${STEPS[step]}</h2>
              <p>${intro}</p>
            </div>
            <div class="wizard-steps">${STEPS.map((_, i) => `<div class="wizard-step ${i <= step ? 'on' : ''}"></div>`).join('')}</div>
            <div class="wizard-body">${body()}</div>
            <div class="wizard-foot">
              <button type="button" class="btn ghost small" id="wiz-skip">Skip</button>
              <span class="spacer"></span>
              ${step > 0 ? '<button type="button" class="btn secondary" id="wiz-back">Back</button>' : ''}
              <button type="button" class="btn" id="wiz-next">${step === STEPS.length - 1 ? 'Finish' : 'Next'}</button>
            </div>
          </div>
        </div>`;

      root.querySelector('#wiz-skip').addEventListener('click', skip);
      const back = root.querySelector('#wiz-back');
      if (back) back.addEventListener('click', () => { capture(); step--; render(); });
      root.querySelector('#wiz-next').addEventListener('click', () => {
        capture();
        if (step === STEPS.length - 1) { finish(); return; }
        step++;
        render();
      });
      const roleSel = root.querySelector('[data-k="role"]');
      if (roleSel) roleSel.addEventListener('change', () => {
        state.role = roleSel.value;
        state.monthlyHourGoal = ROLE_GOAL[state.role] || 0;
        render();
      });
      root.querySelectorAll('[data-theme]').forEach((b) => b.addEventListener('click', () => {
        capture();
        state.theme = b.dataset.theme;
        Store.meta({ theme: state.theme });
        App.applyTheme();
        render();
      }));
      root.querySelectorAll('[data-palette]').forEach((b) => b.addEventListener('click', () => {
        capture();
        state.palette = b.dataset.palette;
        Store.meta({ palette: state.palette });
        App.applyTheme();
        render();
      }));
      root.querySelectorAll('[data-font]').forEach((b) => b.addEventListener('click', () => {
        capture();
        state.fontScale = b.dataset.font;
        Store.meta({ fontScale: state.fontScale });
        App.applyFontScale();
        render();
      }));
      root.querySelector('#wiz-ov').addEventListener('click', (e) => { if (e.target.id === 'wiz-ov') skip(); });
    }

    document.addEventListener('keydown', onKey);
    render();
    const first = root.querySelector('input, select');
    if (first) first.focus();
  }

  return { open };
})();
