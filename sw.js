const PREFIX='moipary-'+new URL(self.registration.scope).pathname+'-';
const VERSION=PREFIX+'gh-24cf19fe422d93';
const entry = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', event => event.waitUntil((async () => {
  const page = await fetch(entry, {cache:'reload', credentials:'same-origin'});
  if (!page.ok || !page.headers.get('content-type')?.includes('text/html')) throw Error('index.html');
  await (await caches.open(VERSION)).put(entry,page);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== VERSION) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = url.hash = '';
  if (url.href !== entry && url.href !== self.registration.scope) return;
  event.respondWith((async () => (await (await caches.open(VERSION)).match(entry)) || fetch(event.request))());
});
