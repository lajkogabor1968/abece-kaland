'use strict';
const cacheName = 'felevi7-student-3';
const examPage = new URL('./felevi-nyelvtan-7.html', self.location).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(examPage)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.url.split('?')[0] !== examPage) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(cacheName).then(cache => cache.put(examPage, copy)).catch(() => {});
    }
    return response;
  }).catch(() => caches.match(examPage)));
});
