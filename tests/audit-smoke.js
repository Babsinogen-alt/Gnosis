/* Dependency-free audit smoke tests. Run with: node tests/audit-smoke.js */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

function testDrillBank() {
  const context = {};
  vm.createContext(context);
  vm.runInContext(read('js/drill-bank.js') + '\n;globalThis.TestBank = DrillBank;', context, { timeout: 120000 });
  const bank = context.TestBank;
  const ids = new Set();
  let issues = 0;

  for (const q of bank.QUESTIONS) {
    if (!q || !q.id || ids.has(q.id) || !bank.TOPICS.some((t) => t.id === q.topic) ||
        !bank.SOURCES[q.src] || !Array.isArray(q.options) || q.options.length !== 5 ||
        !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 4 ||
        !Array.isArray(q.optionWhy) || q.optionWhy.length !== 5) issues++;
    if (q && q.id) ids.add(q.id);
    if (q && Array.isArray(q.optionWhy)) {
      for (let i = 0; i < q.optionWhy.length; i++) {
        if (/^Correct\./i.test(q.optionWhy[i]) !== (i === q.answer)) issues++;
      }
    }
  }

  assert.equal(bank.QUESTIONS.length, 5736, 'question-bank count changed; review this fixture');
  assert.equal(ids.size, bank.QUESTIONS.length, 'question IDs must be unique');
  assert.equal(bank.problems.length, 0, 'bank reported malformed questions');
  assert.equal(issues, 0, 'question structure or answer explanation labels are inconsistent');
  assert.ok(Object.values(bank.SOURCES).every((source) => /^https:\/\//.test(source.url)), 'all bank sources must use HTTPS');
}

function testReminderRecurrence() {
  const FixedDate = class extends Date {
    constructor(...args) { super(...(args.length ? args : ['2026-12-01T12:00:00Z'])); }
    static now() { return new Date('2026-12-01T12:00:00Z').getTime(); }
  };
  const store = {
    dateKey(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  };
  const context = { Store: store, Views: {}, Date: FixedDate };
  vm.createContext(context);
  vm.runInContext(read('js/reminders.js') + '\n;globalThis.TestReminders = Reminders;', context, { timeout: 30000 });

  assert.equal(context.TestReminders.nextWhen('2027-01-31T09:00', 'monthly', 31), '2027-02-28T09:00');
  assert.equal(context.TestReminders.nextWhen('2027-02-28T09:00', 'monthly', 31), '2027-03-31T09:00');
}

function testFailedWorkspaceReplacementsAreAtomic() {
  const values = new Map();
  let rejectWrites = false;
  const localStorage = {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem(key, value) { if (rejectWrites) throw new Error('simulated quota failure'); values.set(key, String(value)); },
    removeItem: (key) => values.delete(key)
  };
  const context = { localStorage, sessionStorage: localStorage, Date, Math, console: { warn() {} }, toast() {} };
  vm.createContext(context);
  vm.runInContext(read('js/store.js') + '\n;globalThis.TestStore = Store;', context, { timeout: 30000 });
  const store = context.TestStore;

  store.meta({ appName: 'Current workspace' });
  const before = store.exportJSON();
  const persistedBefore = values.get('gnosis.db.v3');
  assert.equal(store.importJSON('{ malformed json'), false);
  assert.equal(store.importJSON(JSON.stringify({ unrelated: true })), false);
  assert.equal(store.exportJSON(), before, 'malformed backup must not change the in-memory workspace');
  rejectWrites = true;
  assert.equal(store.importJSON(JSON.stringify({ meta: { appName: 'Replacement' } })), false);
  assert.equal(store.exportJSON(), before, 'failed import must restore the in-memory workspace');
  assert.equal(store.wipe(), false);
  assert.equal(store.exportJSON(), before, 'failed wipe must keep the in-memory workspace');
  assert.equal(values.get('gnosis.db.v3'), persistedBefore, 'failed writes must not replace the persisted workspace');
}

function testSongLinkValidation() {
  const context = { URL, Views: {}, Store: {} };
  vm.createContext(context);
  vm.runInContext(read('js/views2.js') + '\n;globalThis.testSafeExternalHref = safeExternalHref;', context, { timeout: 30000 });

  for (const url of ['https://example.com/page', 'http://example.com/page']) {
    assert.ok(context.testSafeExternalHref(url), `expected allowed URL: ${url}`);
  }
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'file:///tmp/x', '//example.com', 'not a URL']) {
    assert.equal(context.testSafeExternalHref(url), '', `expected rejected URL: ${url}`);
  }
}

async function testServiceWorker() {
  const listeners = {};
  const existing = new Map([['https://app.test/Gnosis/a.js', { tag: 'cached' }]]);
  const deleted = [];
  let openedCacheName = '';
  let fetchCount = 0;
  const cache = {
    match: (request) => Promise.resolve(existing.get(request.url) || null),
    put: (request, response) => { existing.set(request.url, response); return Promise.resolve(); },
    addAll: () => Promise.resolve()
  };
  const cacheNames = [
    'unrelated-cache',
    'gnosis:/Gnosis/:v270',
    'gnosis:/Gnosis/:v271',
    'gnosis:/Sibling/:v270',
    'gnosis-v267'
  ];
  const caches = {
    open: (name) => { openedCacheName = name; return Promise.resolve(cache); },
    keys: () => Promise.resolve(cacheNames),
    delete: (name) => { deleted.push(name); return Promise.resolve(true); }
  };
  const self = {
    registration: { scope: 'https://app.test/Gnosis/' },
    location: { origin: 'https://app.test', href: 'https://app.test/Gnosis/' },
    clients: { claim: () => Promise.resolve() },
    skipWaiting: () => Promise.resolve(),
    addEventListener: (name, handler) => { listeners[name] = handler; }
  };
  const context = {
    self, caches, URL, Promise,
    fetch: async () => { fetchCount++; return { ok: true, tag: 'fresh', clone() { return { ...this }; } }; }
  };
  vm.runInNewContext(read('sw.js'), context, { timeout: 30000 });

  async function request(url) {
    let response;
    listeners.fetch({ request: { method: 'GET', url }, respondWith: (promise) => { response = promise; } });
    return response;
  }

  assert.equal((await request('https://app.test/Gnosis/a.js')).tag, 'cached');
  assert.equal(openedCacheName, 'gnosis:/Gnosis/:v271', 'cache name should be scoped and versioned');
  assert.equal(fetchCount, 0, 'cache hits must not trigger network requests');
  assert.equal((await request('https://app.test/Gnosis/b.js')).tag, 'fresh');
  assert.equal(fetchCount, 1, 'a cache miss should fetch once');
  assert.ok(existing.has('https://app.test/Gnosis/b.js'), 'successful misses should be cached');

  let intercepted = false;
  listeners.fetch({ request: { method: 'GET', url: 'https://app.test/Sibling/a.js' }, respondWith: () => { intercepted = true; } });
  assert.equal(intercepted, false, 'sibling-scope requests must not be intercepted');
  listeners.fetch({ request: { method: 'GET', url: 'https://other.test/Gnosis/a.js' }, respondWith: () => { intercepted = true; } });
  assert.equal(intercepted, false, 'cross-origin requests must not be intercepted');

  let activation;
  listeners.activate({ waitUntil: (promise) => { activation = promise; } });
  await activation;
  assert.deepEqual(deleted.sort(), ['gnosis-v267', 'gnosis:/Gnosis/:v270'].sort());
}

async function testLazyDrillRoute() {
  const context = {
    URL, Promise, setTimeout, clearTimeout, console,
    location: { hash: '#/drill/about' }, Views: {}, Icon: () => '', document: null
  };
  vm.createContext(context);
  const pageRoot = { querySelector: () => null };
  const view = { innerHTML: '', querySelector: (selector) => selector === '#dr-page' ? pageRoot : null };
  let didLoad;
  const scriptLoaded = new Promise((resolve) => { didLoad = resolve; });
  context.document = {
    baseURI: 'https://app.test/Gnosis/',
    addEventListener() {},
    createElement: () => ({ remove() {} }),
    head: {
      appendChild(script) {
        assert.ok(script.src.endsWith('/js/drill-bank.js'), 'loader should request the bank from the app root');
        setImmediate(() => {
          vm.runInContext(read('js/drill-bank.js'), context, { timeout: 120000 });
          script.onload();
          didLoad();
        });
      }
    }
  };
  vm.runInContext(read('js/drill.js'), context, { timeout: 30000 });
  context.Views.drill(view, ['about']);
  assert.match(view.innerHTML, /Loading Bible Drill questions/);
  await scriptLoaded;
  await new Promise((resolve) => setImmediate(resolve));
  assert.match(view.innerHTML, /Where the questions come from/);
  assert.match(view.innerHTML, /bank has 5736 questions/);
  assert.match(view.innerHTML, /see the source for current figures/);
}

function testStaticReferences() {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'static app-shell IDs must be unique');
  const refs = [...html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)].map((m) => m[1]);
  const local = refs.filter((ref) => !/^(?:https?:|data:|#|javascript:)/i.test(ref));
  for (const ref of local) {
    const file = ref.split(/[?#]/, 1)[0];
    assert.ok(fs.existsSync(path.join(__dirname, '..', file)), `missing HTML reference: ${ref}`);
  }
  assert.ok(!html.includes('src="js/drill-bank.js"'), 'the large drill bank should remain lazy-loaded');

  const sw = read('sw.js');
  const block = sw.split('const ASSETS = [', 2)[1].split('];', 1)[0];
  const assets = [...block.matchAll(/["'](\.[^"']+)["']/g)].map((m) => m[1]);
  for (const asset of assets) assert.ok(fs.existsSync(path.join(__dirname, '..', asset)), `missing service-worker asset: ${asset}`);
  assert.ok(assets.includes('./js/drill-bank.js'), 'the drill bank stays in the offline precache');
}

function testManifestAndCssTokens() {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.ok(manifest.name && manifest.start_url && manifest.scope, 'manifest app metadata is required');
  for (const icon of manifest.icons || []) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', icon.src)), `missing manifest icon: ${icon.src}`);
  }

  const css = read('css/styles.css');
  const declared = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const used = new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));
  const fallbacks = new Set([...css.matchAll(/var\(\s*(--[\w-]+)\s*,/g)].map((m) => m[1]));
  for (const token of used) {
    assert.ok(declared.has(token) || fallbacks.has(token), `undefined CSS token without fallback: ${token}`);
  }
}

(async () => {
  testDrillBank();
  testReminderRecurrence();
  testFailedWorkspaceReplacementsAreAtomic();
  testSongLinkValidation();
  testStaticReferences();
  testManifestAndCssTokens();
  await testLazyDrillRoute();
  await testServiceWorker();
  console.log('PASS: Gnosis audit smoke suite');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
