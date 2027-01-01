/* Offline cache. The server appends a hash of all app files to VERSION when serving this file, so there is nothing to bump.
 * Keep FILES in step with STATIC in index.js (tested). User data lives in IndexedDB, not here. */
const VERSION = 'mizan-3.48.0-';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'maskable-512.png'];
/* The Quran text and its font are big and never change with app updates: cached on first use in their own cache (the name does not start with
 * "mizan-", so activate keeps it). Rename the cache if the files are ever replaced. */
const KEEP = 'quran-v1', LAZY = ['/quran.json', '/fonts/amiri-quran-arabic.woff2', '/fa-khorramshahi.json', '/duas.json'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith('mizan-') && k !== VERSION) || k === 'duas-v2').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const path = new URL(e.request.url).pathname;
  if (path.startsWith('/api/') || path === '/sw.js') return;
  if (LAZY.some(f => path.endsWith(f))) {
    e.respondWith((async () => {
      // The bilingual dua catalog changes independently of the app shell.
      // Refresh it online on every load; retain the last valid copy for offline use.
      const dua = path.endsWith('/duas.json');
      const keep = await caches.open(dua ? 'duas-v3' : KEEP);
      if (dua) {
        let res;
        try {
          res = await fetch(e.request, { cache: 'no-store' });
          if (res.ok && (await res.clone().json()).v === 2) {
            try { await keep.put(e.request, res.clone()); } catch { /* storage quota must not block reading */ }
          }
          if (res.ok) return res;
        } catch { /* use the saved bilingual catalog while offline */ }
        const hit = await keep.match(e.request, { ignoreSearch: true });
        return hit || res || Response.error();
      }
      const hit = await keep.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) {
        try { await keep.put(e.request, res.clone()); } catch { /* full storage should not prevent online reading */ }
      }
      return res;
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch {
      if (e.request.mode === 'navigate') return await cache.match('index.html') || Response.error();
      return Response.error();
    }
  })());
});

/* Real push (server/push.js): show whatever the server sent, even when the app is closed. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'میزان', { body: d.body || '', tag: d.tag || 'mizan-push', lang: 'fa', dir: 'rtl', icon: 'icon-192.png', badge: 'icon-192.png' }),
    self.clients.matchAll({ includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ mizan: 'push', tag: d.tag })))]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => list[0] ? list[0].focus() : self.clients.openWindow('./')));
});
