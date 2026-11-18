// Copia local del panel: si el servidor del jailbreak no está (iPhone recién reiniciado),
// el panel abre igual desde esta copia. Reloj, clima, visualizador y TV siguen funcionando.
const CACHE = 'panel-pub-v1';
const ARCHIVOS = ['./', 'index.html', 'icono.png', 'tv-mexico.m3u', 'tv-espanol.m3u'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;          // clima, logos, canales: directo
  if (u.pathname.startsWith('/api/')){
    if (u.pathname === '/api/portada'){                                              // portadas: caché primero
      e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
      return;
    }
    e.respondWith(fetch(e.request).catch(() => new Response(JSON.stringify({sinServidor: true, laptop: {online: false}, tv: {}}),
      {headers: {'Content-Type': 'application/json'}})));
    return;
  }
  // archivos del panel: red primero (para recibir actualizaciones), copia local si no hay servidor
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok){ const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
