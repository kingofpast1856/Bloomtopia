// Bloomtopia v1.3.3: immediately activate this worker and remove older Bloomtopia caches.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('bloomtopia-')) await caches.delete(key);
  await self.clients.claim();
})()));
