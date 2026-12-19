const VERSION = 'parla-v34';

const ASSETS = [
  './',
  './index.html',
  './app.html',
  './validar.html',
  './manifest.webmanifest',
  './assets/css/fonts.css',
  './assets/css/app.css',
  './assets/css/landing.css',
  './assets/js/promos.js',
  './assets/js/config.js',
  './assets/js/visits.js',
  './assets/js/transfers.js',
  './assets/js/app.js',
  './assets/js/p2p.js',
  './assets/js/vendor/peerjs.min.js',
  './assets/js/landing.js',
  './assets/fonts/FiraCode-600.woff2',
  './assets/fonts/Inter-400.woff2',
  './assets/fonts/Inter-600.woff2',
  './assets/fonts/Manrope-700.woff2',
  './assets/fonts/Manrope-800.woff2',
  './assets/fonts/icons.woff2',
  './assets/img/amara.jpg',
  './assets/img/elena.jpg',
  './assets/img/kenji.jpg',
  './assets/img/lucia.jpg',
  './assets/img/mariana.jpg',
  './assets/img/mateo.jpg',
  './assets/img/noah.jpg',
  './assets/img/sofia.jpg',
  './assets/img/theo.jpg',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png',
  './assets/img/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(request, { cache: 'no-store' }))
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  const isCode = /\.(css|js|webmanifest)$/.test(url.pathname);

  if (isCode) {
    event.respondWith(
      fetch(new Request(request, { cache: 'no-store' }))
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true }))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
