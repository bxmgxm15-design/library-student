const CACHE_NAME = 'maktabati-fast-v668';
const CORE_ASSETS = ['./', './index.html', './manifest.json', './icon.png'];
const CDN_HOSTS = ['cdn.tailwindcss.com', 'unpkg.com', 'www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  if (url.includes('firestore.googleapis.com') || url.includes('firebaseio.com') || url.includes('identitytoolkit.googleapis.com')) {
    return;
  }
  const isCdn = CDN_HOSTS.some((h) => url.includes(h));
  const isSameOrigin = url.startsWith(self.location.origin);
  if (!isSameOrigin && !isCdn) return;

  // Network-First for same-origin app files so updates appear immediately
  if (isSameOrigin) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' }).then((resp) => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone).catch(() => {}));
        }
        return resp;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  // Stale-While-Revalidate for external CDN assets for fast startup
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(event.request).then((cached) => {
        const fetched = fetch(event.request).then((resp) => {
          if (resp && (resp.ok || resp.type === 'opaque')) {
            cache.put(event.request, resp.clone()).catch(() => {});
          }
          return resp;
        }).catch(() => cached);
        return cached || fetched;
      })
    )
  );
});
