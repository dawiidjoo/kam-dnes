// Kam dnes – service worker: appka i data běží offline.
const V = 'kamdnes-v1';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'stack.js', 'config.js', 'manifest.webmanifest',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'icons/icon-192.png', 'icons/icon-512.png',
  'vendor/fonts/nunito-latin-700-normal.woff2', 'vendor/fonts/nunito-latin-ext-700-normal.woff2',
  'vendor/fonts/nunito-latin-800-normal.woff2', 'vendor/fonts/nunito-latin-ext-800-normal.woff2',
  'vendor/fonts/nunito-latin-900-normal.woff2', 'vendor/fonts/nunito-latin-ext-900-normal.woff2',
  'vendor/fonts/nunito-sans-latin-400-normal.woff2', 'vendor/fonts/nunito-sans-latin-ext-400-normal.woff2',
  'vendor/fonts/nunito-sans-latin-700-normal.woff2', 'vendor/fonts/nunito-sans-latin-ext-700-normal.woff2',
  'data/places.json'];
const TILES = 'kamdnes-tiles', MAXTILES = 3000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== TILES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function trimTiles() {
  const c = await caches.open(TILES), ks = await c.keys();
  for (let i = 0; i < ks.length - MAXTILES; i++) await c.delete(ks[i]);
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // dlaždice mapy: z mezipaměti, jinak stáhnout a uložit
  if (u.hostname.endsWith('tile.openstreetmap.org') || (u.hostname === 'api.mapy.com' && u.pathname.includes('/maptiles/'))) {
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r); if (res.ok) { await c.put(r, res.clone()); trimTiles(); }
      return res;
    }));
    return;
  }
  if (u.origin !== location.origin) return; // počasí apod. jen přímo ze sítě
  // ruční aktualizace dat (cache: 'reload') jde do sítě a uloží novou verzi
  if (r.cache === 'reload' || r.cache === 'no-store') {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cl = res.clone(); caches.open(V).then(c => c.put(u.pathname.endsWith('places.json') ? 'data/places.json' : r, cl)); } return res; }));
    return;
  }
  // vše ostatní: nejdřív zařízení, pak síť (a uložit)
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const cl = res.clone(); caches.open(V).then(c => c.put(r, cl)); }
    return res;
  }).catch(() => r.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
