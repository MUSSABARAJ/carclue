// Lets the game open without a connection. The network always comes first, so updates show at once;
// the saved copy is only used offline. Pages under samples/ are left alone.
// Mofi never falls back to CarClue's page: without a saved copy it says that it needs the internet once.
const CACHE = 'carclue-v1';
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon-192.png'];
const needsNet = () => new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mofi</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;box-sizing:border-box;background:#0d3b45;color:#fdf3df;font:20px/1.6 system-ui"><p dir="rtl" lang="ar">لعبة Mofi بدها إنترنت أول مرة. افتح النت وجرّب كمان مرة.</p><p lang="en">Mofi needs the internet the first time. Connect and try again.</p><p><a href="" style="color:#ffd257">↻</a></p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('carclue-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/samples/')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode !== 'navigate' ? Response.error() : u.pathname.includes('/mofi') ? (await caches.match('mofi/index.html')) || (await caches.match('mofi/')) || needsNet() : caches.match('./'))));
});
