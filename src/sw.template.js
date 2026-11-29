// Service worker do app de treino.
// Páginas: rede primeiro (sempre a versão mais nova quando há internet), cache como reserva offline.
// Ícones e manifesto: cache primeiro.
const VERSION = '__APP_VERSION__';
const CACHE = 'treino-cache-' + VERSION;
const PAGE_KEY = new URL('./index.html', self.registration.scope).href;
const ASSETS = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(ASSETS.map((u) =>
      fetch(new Request(u, { cache: 'reload' })).then((r) => { if (r.ok) return cache.put(new URL(u, self.registration.scope).href, r); }).catch(() => {})
    )))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('treino-cache-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
    const wins = await self.clients.matchAll({ type: 'window' });
    wins.forEach((c) => c.postMessage({ type: 'sw-activated', version: VERSION }));
  })());
});

// ---- aviso do fim do descanso, mesmo com a página congelada (tela bloqueada) ----
let restJob = null;
function cancelRestJob() {
  if (restJob) { clearTimeout(restJob.timer); restJob.finish(); restJob = null; }
}
async function fireRestNotification() {
  try {
    const open = await self.registration.getNotifications({ tag: 'rest-timer' });
    if (open.length) return; // a página já avisou
    await self.registration.showNotification('Descanso acabou', {
      body: 'Hora da próxima série.', icon: './icon-192.png', badge: './icon-192.png',
      vibrate: [700, 200, 700, 200, 700], tag: 'rest-timer', renotify: true, requireInteraction: false
    });
  } catch (err) {}
}
function scheduleRestJob(endTime) {
  cancelRestJob();
  return new Promise((finish) => {
    const wait = Math.max(0, Number(endTime) - Date.now());
    if (!isFinite(wait) || wait > 10 * 60 * 1000) { finish(); return; }
    // limpa um aviso antigo para o novo poder tocar
    self.registration.getNotifications({ tag: 'rest-timer' }).then((l) => l.forEach((n) => n.close())).catch(() => {});
    restJob = { finish, timer: setTimeout(async () => { restJob = null; await fireRestNotification(); finish(); }, wait) };
  });
}
self.addEventListener('message', (e) => {
  const m = e.data;
  if (!m) return;
  if (m.type === 'rest-schedule') e.waitUntil(scheduleRestJob(m.endTime));
  else if (m.type === 'rest-cancel') cancelRestJob();
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (wins.length) { try { await wins[0].focus(); return; } catch (err) {} }
    await self.clients.openWindow('./index.html');
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  e.respondWith(isPage ? networkFirst(e) : cacheFirst(req));
});

async function networkFirst(e) {
  const cache = await caches.open(CACHE);
  const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
    if (res && res.ok) cache.put(PAGE_KEY, res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  try {
    // com internet lenta (mais de 3,5 s), abre a cópia salva e atualiza em segundo plano
    return await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error('lento')), 3500))]);
  } catch (err) {
    return (await cache.match(PAGE_KEY)) || net.catch(() => Response.error());
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return Response.error();
  }
}
