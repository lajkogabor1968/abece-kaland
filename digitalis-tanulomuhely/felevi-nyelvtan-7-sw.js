'use strict';
const cacheName = 'felevi7-student-4';
const examPage = new URL('./felevi-nyelvtan-7.html', self.location).href;
const gatedPageMarker = '<meta name="felevi-start-mode" content="code">';

async function fetchShell(request) {
  const response = await fetch(request, {cache:'no-cache'});
  if (!response.ok || !(await response.clone().text()).includes(gatedPageMarker)) {
    throw new Error('The exam shell is not available.');
  }
  const cache = await caches.open(cacheName);
  await cache.put(examPage, response.clone());
  return response;
}
self.addEventListener('install', event => {
  event.waitUntil(fetchShell(examPage).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('felevi7-student-3').then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.url.split('?')[0] !== examPage) return;
  event.respondWith(fetchShell(request).catch(async () => {
    const cached = await caches.match(examPage, {cacheName});
    return cached || Response.error();
  }));
});
