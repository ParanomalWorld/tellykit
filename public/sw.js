// ZutPat offline support.
// Pages: network-first (always fresh), fall back to cache offline.
// Hashed assets (/_astro/*): cache-first forever. Other static files: stale-while-revalidate.
const V = 'zutpat-v11';
const SHELL = ['/', '/tools/', '/logo.svg', '/favicon.svg', '/manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (req, res) => { if (res && res.ok) { const c = res.clone(); caches.open(V).then((x) => x.put(req, c)); } return res; };
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => (url.search ? r : put(req, r))).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('/'))));
  } else if (url.pathname.startsWith('/_astro/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => put(req, r))));
  } else {
    e.respondWith(caches.match(req).then((hit) => { const net = fetch(req).then((r) => put(req, r)).catch(() => hit); return hit || net; }));
  }
});
