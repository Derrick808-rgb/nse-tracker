// Keeps the app working offline.
// - The app files and data files are fetched fresh when online, and the last copy is used offline.
// - The Firebase libraries and the font are saved on first use, so sign-in and sync also start offline.
// To force every phone to refresh its saved copies after a big change, raise the number in CACHE.
const CACHE = 'nse-tracker-v2';
const LIBS = 'nse-libs-v1';
const SLOW_MS = 4000;       // app files: use the saved copy if the network takes longer than this
const SLOW_DATA_MS = 8000;  // data files
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './badge-96.png',
  './ui.js', './watchlist.js', './insights.js', './trade.js', './graphs.js', './divcheck.js', './safety.js', './cloud.js', './push.js', './extra.js',
  './tickers.json', './holidays.json', './prices.json', './prices.txt', './news.json', './dividends.json'];

self.addEventListener('install', (e) => {
  // save what we can; one missing file must not stop the update
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // delete this app's saved copies from older versions (other apps on this address keep theirs)
  e.waitUntil(caches.keys().then((names) => Promise.all(names.filter((n) => /^nse-(tracker|libs)-/.test(n) && n !== CACHE && n !== LIBS).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});

const isLib = (u) => (u.hostname === 'www.gstatic.com' && u.pathname.indexOf('/firebasejs/') === 0) || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  // Firebase libraries and the font: saved once, used from then on (their addresses never change)
  if (u.origin !== location.origin) {
    if (!isLib(u)) return;
    e.respondWith(caches.open(LIBS).then((c) => c.match(e.request).then((m) => m || fetch(e.request).then((r) => {
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    }))));
    return;
  }

  const isData = /\/(prices\.txt|prices\.json|tickers\.json|holidays\.json|news\.json|news-archive-\d{4}\.json|companies\.json|dividends\.json)$/.test(u.pathname);
  // one saved copy per file (ignore the changing ?t= number)
  const key = new Request(u.origin + u.pathname);
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fetched = fetch(e.request).then((r) => { if (r.ok) cache.put(key, r.clone()); return r; });
    fetched.catch(() => {});
    try {
      return await Promise.race([fetched, new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), isData ? SLOW_DATA_MS : SLOW_MS))]);
    } catch (err) {
      const m = await cache.match(key);
      if (m) return m;
      if (isData) return new Response('', { status: 503 });
      return (await cache.match('./index.html')) || Response.error();
    }
  })());
});

// Price alert notifications (sent by the workflow through Firebase Cloud Messaging)
self.addEventListener('push', (e) => {
  let j = {};
  try { j = e.data ? e.data.json() : {}; } catch (x) { j = {}; }
  const d = j.data || j.notification || j || {};
  const n = j.notification || {};
  const title = d.title || n.title || 'NSE Tracker';
  const body = d.body || n.body || '';
  e.waitUntil(self.registration.showNotification(title, {
    body, icon: './icon-192.png', badge: './badge-96.png', tag: d.tag || undefined, data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
