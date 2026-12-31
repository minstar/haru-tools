'use strict';
const CACHE_NAME = 'haru-pwa-v2.3.0';
const CORE_SHELL = [
  './',
  './index.html',
  './en/',
  './en/index.html',
  './haru.css',
  './tool.css',
  './hub.css',
  './haru.js',
  './tool.js',
  './site-config.js',
  './mark.svg',
  './assets/icon-192.png',
  './assets/apple-touch-icon.png',
  './api/v1/index.json',
  './api/v1/live-market.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_SHELL.map((asset) => cache.add(new Request(asset, { cache: 'reload' })))
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('haru-pwa-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  /* Strictly ignore all cross-origin requests (AdSense, GA4, Cloudflare telemetry, Abacus, EthicalAds, AdFit) */
  if (url.origin !== self.location.origin) return;

  const pathname = url.pathname;
  const isNavOrData =
    req.mode === 'navigate' ||
    pathname.endsWith('/') ||
    pathname.endsWith('.html') ||
    pathname.includes('/api/v1/');

  if (isNavOrData) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((hit) => {
            if (hit) return hit;
            if (pathname.includes('/en/')) return caches.match('./en/index.html');
            return caches.match('./index.html');
          })
        )
    );
    return;
  }

  const isStaticAsset = /\.(css|js|svg|webp|png|webmanifest|xml)$/i.test(pathname);
  if (isStaticAsset) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const net = fetch(req)
          .then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || net;
      })
    );
  }
});
