// App FLC: la pagina e le icone restano sul telefono, così si apre subito anche senza rete.
// I dati della scheda NON passano da qui: li gestisce la pagina (copia sul telefono + invio al foglio).
const CACHE = 'flc-app-v3';
const FILES = ['./', './index.html', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;          // Google Apps Script: sempre dalla rete
  // Prima la copia sul telefono (istantanea), intanto scarica la versione nuova per la prossima volta.
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: !font });
    const net = fetch(r).then(x => { if (x.ok || x.type === 'opaque') c.put(font ? r : (u.pathname.endsWith('/') ? './' : r), x.clone()); return x; }).catch(() => hit);
    return hit || net;
  }));
});
