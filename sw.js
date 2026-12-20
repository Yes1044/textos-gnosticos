const CACHE='textos-gnosticos-v6';
const ARCHIVOS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(c=>c!==CACHE).map(c=>caches.delete(c)))));self.clients.claim();});
/* Navegación: se abre SIEMPRE la copia guardada (arranca al instante aunque la red sea mala o esté colgada)
   y, si tiene más de 6 h, se actualiza en segundo plano. Solo se guardan respuestas correctas y directas
   (nunca un 404, un portal de wifi ni una redirección), para no pisar la copia buena. */
const MAX_EDAD_MS = 6 * 3600 * 1000;
function esBuena(r){ return r && r.ok && r.type === 'basic' && !r.redirected; }
function esVieja(r){ const d = Date.parse(r.headers.get('date') || ''); return !d || Date.now() - d > MAX_EDAD_MS; }
async function navegar(e, nombreCache){
  const cache = await caches.open(nombreCache);
  const copia = await cache.match('./index.html');
  const actualizar = () => fetch(e.request).then(r => esBuena(r) ? cache.put('./index.html', r.clone()).then(() => r) : r).catch(() => null);
  if (copia){ if (esVieja(copia)) e.waitUntil(actualizar()); return copia; }
  return (await actualizar()) || Response.error();
}
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;if(e.request.mode==='navigate'){e.respondWith(navegar(e,CACHE));}else{e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)));}});
