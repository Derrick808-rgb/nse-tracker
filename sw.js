// Keeps the app available offline. Data files are always fetched fresh when online.
const CACHE = 'nse-tracker-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  // remove old saved copies whose address had a changing ?t= number
  e.waitUntil(caches.open(CACHE).then((c) => c.keys().then((ks) => Promise.all(ks.filter((r) => new URL(r.url).search).map((r) => c.delete(r))))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const isData = /\/(prices\.txt|prices\.json|tickers\.json|holidays\.json|news\.json|companies\.json|dividends\.json)$/.test(u.pathname);
  // save one copy per file (ignore the changing ?t= number) so it can be found offline
  const key = new Request(u.origin + u.pathname);
  e.respondWith(
    fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(key, c)); } return r; })
      .catch(() => caches.match(key).then((m) => m || (isData ? new Response('', { status: 503 }) : caches.match('./index.html'))))
  );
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
