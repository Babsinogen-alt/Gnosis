/* Gnosis service worker — offline-first PWA app shell */
const CACHE = 'gnosis-v5';
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/store.js',
  './js/scripture.js',
  './js/icons.js',
  './js/voice.js',
  './js/sync.js',
  './js/views.js',
  './js/views2.js',
  './js/views3.js',
  './js/meetings.js',
  './js/ministry.js',
  './js/bible.js',
  './js/print.js',
  './js/insights.js',
  './js/setup.js',
  './js/app.js',
  './fonts/inter-latin-wght-normal.woff2',
  './fonts/tinos-latin-400-normal.woff2',
  './fonts/tinos-latin-400-italic.woff2',
  './fonts/tinos-latin-700-normal.woff2',
  './fonts/tinos-latin-700-italic.woff2',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const reqUrl = new URL(e.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      const fetchPromise = fetch(e.request).then((resp) => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return resp;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
