'use strict';

const cacheName = 'dtm-angol7-exam-20261210-v3';
const examAssets = ['angol7-temazaro.html', 'angol7-forditas-etp3.html', 'workshop-exam-translation-config.js', 'workshop-exam.css', 'workshop-exam-config.js',
  'workshop-exam.js', 'workshop-exam-student.js'].map(asset => new URL(asset, self.location).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(examAssets.map(asset => new Request(asset, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('dtm-angol7-exam-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.method !== 'GET' || !examAssets.includes(url.href)) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(url.href)) ?? Response.error();
  }));
});
