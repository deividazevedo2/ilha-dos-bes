/* Service worker: guarda o jogo no aparelho para abrir offline.
   Todos os caminhos são relativos, então funciona em usuario.github.io/nome-do-repo/.
   Ao mudar qualquer arquivo do jogo, aumente o número de VERSION para forçar a atualização. */
const VERSION = 'v37';
const CACHE = 'ilha-dos-bes-' + VERSION;

const CORE = [
  './', './index.html', './style.css', './manifest.webmanifest',
  './js/content.js', './js/sprites.js', './js/map.js', './js/audio.js', './js/extras.js', './js/game.js', './js/teste.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-192.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];
// Fotos opcionais: se o arquivo não existir, é ignorado sem quebrar a instalação.
const PHOTOS = ['1', '2a', '2b', '3', '4', '5', '5b', '5c', '6', '6b', '6c', '7'].flatMap(n => ['jpg', 'jpeg', 'png', 'webp'].map(e => `./assets/fotos/lembranca${n}.${e}`)).concat(['jpg', 'jpeg', 'png', 'webp'].map(e => `./assets/fotos/jalapao.${e}`));
const EXTRA_PHOTOS = ['tabatinga1','tabatinga2','tabatinga3','tabatinga4','tabatinga5','rio1','rio2','rio3','rio4','rio5','rio6','jalapao2','jalapao3','jalapao4','jalapao5','vida2','carnaval2'].map(n => `./assets/fotos/${n}.jpg`);
PHOTOS.push(...EXTRA_PHOTOS);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    await Promise.all(PHOTOS.map(async url => {
      try { const r = await fetch(url, { cache: 'no-cache' }); if (r.ok) await cache.put(url, r); } catch (e) { /* sem foto, tudo bem */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('ilha-dos-bes-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Estratégia: responde do cache na hora e atualiza em segundo plano (abre rápido e offline).
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, { ignoreSearch: true });
    const network = fetch(req).then(res => {
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
      return res;
    }).catch(() => null);
    if (cached) { event.waitUntil(network); return cached; }
    const res = await network;
    if (res) return res;
    if (req.mode === 'navigate') { const fallback = await cache.match('./index.html'); if (fallback) return fallback; }
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  })());
});
