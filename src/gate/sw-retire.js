// Published as /sw.js once the site is open (scripts/gate.mjs, no password set). A reader who used the
// password preview still has the gate's worker; the browser fetches /sw.js again on their next visit,
// finds this one, and it deletes the stored key and removes itself. It handles no requests.
// Keep publishing it for a few months after launch, then it can go.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  await caches.delete('kontorship-gate');
  await self.registration.unregister();
})()));
