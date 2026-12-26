/* CK My Apps PWA — scoped public static shell only. */
const PREFIX = "ckmyapps-pwa-calendar-";
const CACHE = "ckmyapps-pwa-calendar-pwa-8d0013c6dae8";
const STATIC = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./calendar.css", "./calendar.js", "./icon-180.png"];
const scope = new URL(self.registration.scope);
const allowed = new Set(STATIC.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...allowed].map(url => new Request(url, {cache: 'reload', credentials: 'same-origin'})));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name !== CACHE && ((name.startsWith(PREFIX + 'pwa-') && /^[a-f0-9]{12}$/.test(name.slice((PREFIX + 'pwa-').length))))).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !allowed.has(request.url) || request.headers.has('range') || request.headers.has('authorization')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, {cache: 'no-cache'});
      if (response.ok && !response.redirected && response.type === 'basic') {
        try { await cache.put(request, response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      return (await cache.match(request)) || Response.error();
    }
  })());
});
