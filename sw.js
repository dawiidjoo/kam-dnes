// Prostěven – service worker: appka i data běží offline.
const V = 'kamdnes-v1';
const SHELL = ['./', 'index.html', 'styles.css', 'js/start.js', 'js/katalog.js', 'js/zaklad.js', 'js/ulozeni.js', 'js/rozhrani.js', 'js/doporuceni.js', 'js/vysledky.js', 'js/profil.js', 'js/sbirka.js', 'js/mista.js', 'js/okoli.js', 'js/rodina.js', 'js/spusteni.js', 'js/pocitadlo.js', 'vendor/qrcode/qrcode.js', 'stack.js', 'config.js', 'manifest.webmanifest', 'soukromi.html',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/logo-den.svg',
  'vendor/fonts/baloo-2-latin-600-normal.woff2', 'vendor/fonts/baloo-2-latin-ext-600-normal.woff2', 'vendor/fonts/baloo-2-latin-700-normal.woff2', 'vendor/fonts/baloo-2-latin-ext-700-normal.woff2', 'vendor/fonts/baloo-2-latin-800-normal.woff2', 'vendor/fonts/baloo-2-latin-ext-800-normal.woff2',
  'vendor/fonts/nunito-latin-700-normal.woff2', 'vendor/fonts/nunito-latin-ext-700-normal.woff2',
  'vendor/fonts/nunito-latin-800-normal.woff2', 'vendor/fonts/nunito-latin-ext-800-normal.woff2',
  'vendor/fonts/nunito-latin-900-normal.woff2', 'vendor/fonts/nunito-latin-ext-900-normal.woff2',
  'vendor/fonts/nunito-sans-latin-400-normal.woff2', 'vendor/fonts/nunito-sans-latin-ext-400-normal.woff2',
  'vendor/fonts/nunito-sans-latin-700-normal.woff2', 'vendor/fonts/nunito-sans-latin-ext-700-normal.woff2',
  'data/places.json', 'data/foto-credits.json', 'data/opravy.json'];
const TILES = 'kamdnes-tiles', MAXTILES = 3000, PHOTOS = 'kamdnes-photos', MAXPHOTOS = 500, VSE = 'kamdnes-vse';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== TILES && k !== PHOTOS && k !== VSE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
const trimTiles = () => trim(TILES, MAXTILES);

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
  // fotky míst z Wikimedia Commons: jednou stažené jsou k dispozici i offline
  if (u.hostname === 'upload.wikimedia.org') {
    e.respondWith(caches.open(PHOTOS).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r); if (res.ok) { await c.put(r, res.clone()); trim(PHOTOS, MAXPHOTOS); }
      return res;
    }));
    return;
  }
  if (u.origin !== location.origin) return; // počasí, počítadlo apod. jen přímo ze sítě
  // ruční aktualizace dat (cache: 'reload') jde do sítě a uloží novou verzi
  if (r.cache === 'reload' || r.cache === 'no-store') {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cl = res.clone(); caches.open(V).then(c => c.put((u.pathname.match(/data\/(places|opravy|foto-credits)\.json$/) || [r])[0], cl)); } return res; }));
    return;
  }
  // úplný seznam míst: vlastní mezipaměť, která přežije novou verzi appky; adresa nese datum dat (?v=), starší verze slouží jen offline
  if (u.pathname.includes('/data/vse/')) {
    e.respondWith(caches.open(VSE).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      try {
        const res = await fetch(r);
        if (res.ok) { await c.delete(r, { ignoreSearch: true }); await c.put(r, res.clone()); return res; }
        return (await c.match(r, { ignoreSearch: true })) || res;
      } catch (_) { return (await c.match(r, { ignoreSearch: true })) || Response.error(); }
    }));
    return;
  }
  // vše ostatní: nejdřív zařízení, pak síť (a uložit)
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const cl = res.clone(); caches.open(V).then(c => c.put(r, cl)); }
    return res;
  }).catch(() => r.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
