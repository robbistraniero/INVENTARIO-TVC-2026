// Service worker MAGAZZINO Tecnovati Com: rende l'app installabile e apribile anche con rete debole.
// I dati (conteggi, catalogo) passano sempre dal server: non vengono mai messi in cache.
const CACHE = 'magazzino-v48';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // API Google e librerie: rete diretta
  // prima la rete (così ogni aggiornamento su GitHub arriva subito), cache solo se offline
  // cache: 'no-cache' = chiede sempre a GitHub se il file è cambiato (niente copie vecchie della cache del browser)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
