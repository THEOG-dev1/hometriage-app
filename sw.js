// Lets the app open without internet. Online, the newest version always wins,
// so safety fixes reach people as soon as they open the app.
const CACHE = 'hometriage-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const network = download(request);
  event.waitUntil(network.catch(() => {})); // Keep a slow download going, for the next visit.
  event.respondWith(respond(request, network));
});

// Tells an open app when the newest version was published, after saving that version.
self.addEventListener('message', (event) => {
  if (event.data !== 'newest') return;
  event.waitUntil(download(new Request('./'))
    .then((response) => event.ports[0].postMessage(response.ok ? response.headers.get('last-modified') : null))
    .catch(() => {}));
});

async function download(request) {
  const response = await fetch(request, { cache: 'no-cache' });
  if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
  return response;
}

// Uses the saved copy if the download fails, or hasn't finished after 4 seconds.
async function respond(request, network) {
  const saved = await (await caches.open(CACHE)).match(request, { ignoreSearch: true });
  if (!saved) return network;
  const usable = network.then((response) => (response.ok ? response : saved), () => saved);
  const timeout = new Promise((resolve) => setTimeout(resolve, 4000, saved));
  return Promise.race([usable, timeout]);
}
