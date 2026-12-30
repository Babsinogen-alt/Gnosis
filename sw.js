/* Gnosis service worker — offline-first PWA app shell */
/* Cache Storage is origin-wide, so include this service worker's scope in its cache namespace. */
const CACHE_PREFIX = 'gnosis:' + new URL(self.registration.scope).pathname + ':';
const CACHE = CACHE_PREFIX + 'v271';
const LEGACY_CACHE = 'gnosis-v267';
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/store.js',
  './js/scripture.js',
  './js/icons.js',
  './js/ui.js',
  './js/voice.js',
  './js/sync.js',
  './js/views.js',
  './js/views2.js',
  './js/views3.js',
  './js/reminders.js',
  './js/capture.js',
  './js/review.js',
  './js/meetings.js',
  './js/ministry.js',
  './js/bible.js',
  './js/drill-bank.js',
  './js/drill.js',
  './js/print.js',
  './js/insights.js',
  './js/setup.js',
  './js/app.js',
  './fonts/tinos-latin-400-normal.woff2',
  './fonts/tinos-latin-400-italic.woff2',
  './fonts/tinos-latin-700-normal.woff2',
  './fonts/tinos-latin-700-italic.woff2',
  './fonts/tinos-ext-400-normal.woff2',
  './fonts/tinos-ext-700-normal.woff2',
  './assets/img/hero-reading.jpg',
  './assets/img/hero-bible.jpg',
  './assets/img/hero-notes.jpg',
  './assets/img/hero-blessing.jpg',
  './assets/img/hero-event.jpg',
  './assets/img/quick-hills.jpg',
  './assets/img/quick-rays.jpg',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

/* A new version takes over as soon as it is installed, so a reader is never left on a stale copy.
   The page refreshes itself when that happens (or shows “Reload” if the reader is busy).
   The message below is kept for older pages that still ask. */
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

/* Tapping a reminder notification opens (or focuses) Gnosis on that reminder. */
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const route = (e.notification.data && e.notification.data.route) || '#/reminders';
  const target = new URL('./' + route, self.location.href).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          c.focus();
          c.postMessage({ type: 'OPEN_ROUTE', route });
          return undefined;
        }
      }
      return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
    })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      /* Cache Storage is shared by every app on an origin (including sibling GitHub Pages apps).
         Retire only caches owned by Gnosis; never clear another site's offline data. */
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith(CACHE_PREFIX) && k !== CACHE) || k === LEGACY_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const reqUrl = new URL(e.request.url);
  const scopePath = new URL(self.registration.scope).pathname;
  if (reqUrl.origin !== self.location.origin || !reqUrl.pathname.startsWith(scopePath)) return;

  /* Versioned app-shell assets are cache-first: do not redownload the 23 MB drill bank on every visit. */
  e.respondWith(
    caches.open(CACHE)
      .then((cache) => cache.match(e.request).then((cached) => {
        if (cached) return cached;
        return fetch(e.request).then((resp) => {
          if (!resp || !resp.ok) return resp;
          return cache.put(e.request, resp.clone()).then(() => resp, () => resp);
        });
      }))
      .catch(() => fetch(e.request))
  );
});
