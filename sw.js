// BourseJass Service Worker v1.0
// Jah Kob · GeoMaster Pro · ZOHY 2024-25

const CACHE_NAME = 'boursejass-v1';
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json'
];

// Install: cache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(SHELL_FILES);
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: serve shell from cache, everything else from network
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // App shell: cache-first
  if (SHELL_FILES.some(f => event.request.url.includes('index.html') || event.request.url.includes('manifest.json'))) {
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request))
    );
    return;
  }

  // Everything else (tresorpublic.mg): network-first
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match('./index.html')
    )
  );
});
