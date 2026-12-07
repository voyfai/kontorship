// The password gate's service worker (src/gate/Gate.astro, scripts/gate.mjs). Published as /sw.js
// only while the site is behind the gate.
//
// Every page on the server is the password page carrying that page, encrypted. Once the reader has
// given the password, the gate keeps the key in Cache Storage and registers this worker. From then on
// each page request is answered with the page itself, decrypted here, byte for byte as it was built,
// so the browser loads it exactly as it would without the gate. Nothing is cached: every request still
// goes to the server. Anything that is not a gated page passes through untouched, so this worker is
// harmless if it outlives the gate.
const KEYS = 'kontorship-gate';
const KEY = '/__kontorship-gate-key';
const PAYLOAD = /<script type="application\/json" id="k-gate">([^<]*)<\/script>/;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  event.respondWith(answer(request));
});

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function answer(request) {
  const response = await fetch(request);
  // Redirects (a folder without its slash), errors other than the gated 404 page, and anything that
  // is not HTML go to the browser as they came.
  if (response.type === 'opaqueredirect' || (!response.ok && response.status !== 404)) return response;
  if (!(response.headers.get('content-type') || '').includes('text/html')) return response;
  const html = await response.clone().text();
  const found = html.match(PAYLOAD);
  if (!found) return response;
  try {
    const stored = await (await caches.open(KEYS)).match(KEY);
    if (!stored) return response;
    const data = JSON.parse(found[1]);
    const key = await crypto.subtle.importKey('raw', bytes(await stored.text()), 'AES-GCM', false, ['decrypt']);
    const zipped = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(data.v) }, key, bytes(data.c));
    const page = new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(page, {
      status: response.status,
      statusText: response.statusText,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' },
    });
  } catch (e) {
    // A key from an older password: the password page answers and asks again.
    return response;
  }
}
