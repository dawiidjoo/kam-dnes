// Úplný seznam míst pro „Vyberte si sami“ a pro tipy: všechno, co je v OpenStreetMap k druhům míst z appky, bez filtru kvality.
// Známější místa s údaji jsou v data/places.json; sem jdou ostatní místa, která v places.json nejsou (appka oba seznamy spojí).
// Výstup: data/vse/<skupina>.json, jeden soubor na hlavní skupinu (celá ČR, takže z dotazu není poznat poloha uživatele).
import fs from 'node:fs';
import path from 'node:path';

// druh místa → hlavní skupina (stejně jako CAT v js/katalog.js, hlídá test)
export const GROUPS = {
  priroda: 'skaly lesy voda jeskyne vodopady naucne pohstezky zahrady prameny stromy',
  vyhledy: 'rozhledny vyhlidky vrcholy koruny lanovky plavby bobovky hvezdarny lyze',
  kultura: 'hrady zriceniny zamky mesta skanzeny kostely divadla pamatniky hradiste',
  zabava: 'science muzea technika atrakce hriste koupaliste pohadky hry zeleznice herny',
  zvirata: 'zoo safari farmy akvaria dinoparky obory mazlicci kone',
  jidlo: 'sladke pivovary vino speciality restaurace farmobchody samosber syrarny'
};
const GROUP_OF = {};
for (const [g, s] of Object.entries(GROUPS)) for (const k of s.split(' ')) GROUP_OF[k] = g;

const POHN = '[Pp]ohád|[Ss]křít|[Vv]ečerníč|[Kk]rakono|[Rr]umcajs|[Ss]trašid|[Čč]ertí|[Vv]odníkov|[Hh]ejkal|[Pp]ernikov';
// dotazy po skupinách; k = druhy, které dotaz plní (když nevyjde, vezmou se z minulých dat)
export const QUERIES = [
  { k: 'sladke', q: ['nwr["amenity"~"^(cafe|ice_cream)$"]["name"]', 'nwr["shop"~"^(confectionery|pastry|chocolate)$"]["name"]'] },
  { k: 'speciality farmobchody syrarny vino pivovary samosber', q: ['nwr["shop"~"^(bakery|deli|farm|cheese|dairy|wine)$"]["name"]', 'nwr["amenity"="marketplace"]["name"]', 'nwr["craft"~"^(brewery|winery|cheese_maker)$"]["name"]', 'nwr["microbrewery"="yes"]["name"]', 'nwr["industrial"="brewery"]["name"]', 'nwr["name"~"[Ss]amosběr|[Dd]ýňobran|[Dd]ýňov[ée] (pol|farm)"]'] },
  { k: 'restaurace', q: ['nwr["amenity"~"^(restaurant|pub|biergarten)$"]["name"]'] },
  { k: 'hriste', q: ['nwr["leisure"="playground"]["access"!~"^(private|no)$"]'] },
  { k: 'vyhlidky jeskyne vodopady prameny stromy', q: ['nwr["tourism"="viewpoint"]', 'nwr["natural"="cave_entrance"]', 'nwr["waterway"="waterfall"]', 'nwr["natural"="gorge"]["name"]', 'nwr["natural"="spring"]', 'nwr["natural"="tree"]["name"]', 'nwr["natural"="tree"]["denotation"~"^(natural_monument|landmark)$"]'] },
  { k: 'vrcholy skaly', q: ['node["natural"="peak"]["name"]', 'nwr["natural"~"^(rock|cliff|stone|arch|rock_arch)$"]["name"]'] },
  { k: 'voda koupaliste', q: ['nwr["natural"="water"]["name"]', 'nwr["leisure"="fishing"]["name"]', 'nwr["natural"="beach"]', 'nwr["leisure"~"^(water_park|swimming_area|beach_resort)$"]', 'nwr["leisure"~"^(swimming_pool|sports_centre)$"]["sport"~"swimming"]["name"]', 'nwr["leisure"="swimming_pool"]["name"]["access"!~"^(private|no)$"]'] },
  { k: 'lesy', q: ['nwr["leisure"="nature_reserve"]["name"]', 'nwr["boundary"="protected_area"]["name"]', 'nwr["natural"~"^(wetland|bog|sand|heath|grassland|wood)$"]["name"]', 'nwr["landuse"~"^(forest|meadow)$"]["name"]'] },
  { k: 'hrady zriceniny zamky mesta rozhledny hradiste technika', q: ['nwr["historic"~"^(castle|manor|fort|archaeological_site|mine|mine_shaft|aircraft|tank|locomotive)$"]', 'nwr["historic"="ruins"]["name"]', 'nwr["ruins"="castle"]', 'nwr["man_made"="tower"]["tower:type"="observation"]', 'nwr["man_made"~"^(tower|mast)$"]["tourism"]["name"]', 'nwr["man_made"~"^(watermill|windmill)$"]'] },
  { k: 'kostely', q: ['nwr["amenity"="place_of_worship"]', 'nwr["building"~"^(church|chapel|cathedral|synagogue)$"]', 'nwr["historic"~"^(monastery|church|chapel)$"]', 'nwr["historic"~"^(wayside_shrine|wayside_cross)$"]["name"]', 'nwr["landuse"="cemetery"]["religion"="jewish"]'] },
  { k: 'pamatniky', q: ['nwr["historic"~"^(memorial|monument)$"]["memorial"!~"^(plaque|stolperstein|blue_plaque|ghost_bike)$"]', 'nwr["tourism"="artwork"]["artwork_type"~"^(statue|sculpture|bust)$"]'] },
  { k: 'muzea science skanzeny technika divadla hvezdarny atrakce zoo safari farmy akvaria dinoparky obory mazlicci koruny pohadky', q: ['nwr["tourism"~"^(museum|gallery|zoo|aquarium|theme_park|attraction)$"]["name"]', 'nwr["amenity"~"^(theatre|cinema|planetarium|arts_centre)$"]["name"]', 'nwr["man_made"="observatory"]["name"]', 'nwr["zoo"]["name"]', 'nwr["leisure"="dog_park"]', `nwr["leisure"="park"]["name"~"${POHN}"]`, 'nwr["name"~"^[Oo]bora |[Zz]áchrann[áé] stanice (pro )?(volně|živoč|zvíř)|[Kk]ozí (farma|statek)|[Ee]kofarma|[Zz]ookoutek|[Ss]tezka (v )?(korun|oblac)"]'] },
  { k: 'zahrady hry herny kone lanovky plavby bobovky lyze zeleznice hriste atrakce', q: ['nwr["leisure"="park"]', 'nwr["leisure"="garden"]["name"]', 'nwr["leisure"~"^(miniature_golf|trampoline_park|bowling_alley|escape_game|laser_tag|amusement_arcade|golf_course|ice_rink|skatepark|indoor_play|horse_riding|marina)$"]', 'nwr["sport"~"climbing"]["leisure"]["name"]', 'nwr["sport"~"skateboard|bmx|paintball|laser_tag|karting|9pin|10pin|equestrian|ski_jumping"]["name"]', 'nwr["attraction"~"^(maze|summer_toboggan|animal)$"]', 'nwr["aerialway"~"^(cable_car|gondola|chair_lift|mixed_lift)$"]', 'nwr["railway"~"^(funicular|miniature)$"]', 'nwr["amenity"~"^(boat_rental|ferry_terminal|bicycle_rental)$"]["name"]', 'nwr["landuse"="winter_sports"]["name"]', 'nwr["name"~"[Bb]obov[áa] dráh|[Dd]ětsk[áý] (herna|svět|ráj)|[Hh]erna pro děti"]'] },
  { k: 'naucne pohstezky', q: ['rel["route"~"^(hiking|foot)$"]["name"~"[Nn]aučn|^NS |[Ee]dukační|[Ss]tezka"]', `rel["route"~"^(hiking|foot)$"]["name"~"${POHN}"]`] }
];

// bez názvu dávají smysl jen druhy, u kterých stačí poloha (vyhlídka, studánka, hřiště…)
export const UNNAMED = new Set('vyhlidky jeskyne vodopady prameny stromy hriste zahrady koupaliste pamatniky kostely rozhledny technika hradiste zriceniny zamky hrady plavby lanovky hry mazlicci kone herny bobovky'.split(' '));
const re = (s, r) => r.test(s || '');

// druhy místa: nejdřív pravidla z build-places.mjs, k nim širší pravidla úplného seznamu
export function classifyAll(t, classify) {
  if (/^(private|no)$/.test(t.access || '') || t.disused === 'yes' || t.abandoned === 'yes') return [];
  if (/^(plaque|stolperstein|blue_plaque|ghost_bike)$/.test(t.memorial || '')) return [];
  const n = t.name || '', out = new Set(classify(t)), add = (c, k) => { if (c) out.add(k); };
  add(t.amenity === 'cafe' || t.amenity === 'ice_cream' || /^(confectionery|pastry|chocolate)$/.test(t.shop || ''), 'sladke');
  add(/^(bakery|deli)$/.test(t.shop || ''), 'speciality');
  add(t.shop === 'wine', 'vino');
  add(t.industrial === 'brewery', 'pivovary');
  add(/^(restaurant|pub|biergarten)$/.test(t.amenity || ''), 'restaurace');
  add(t.leisure === 'playground', 'hriste');
  add(t.natural === 'beach' || /^(beach_resort|swimming_pool)$/.test(t.leisure || '') || /swimming/.test(t.sport || '') && t.leisure === 'sports_centre', 'koupaliste');
  add(/^(heath|grassland|wood)$/.test(t.natural || '') || /^(forest|meadow)$/.test(t.landuse || ''), 'lesy');
  if (t.boundary === 'protected_area' && !out.size) out.add('lesy');
  if (t.historic === 'manor') out.add(re(n, /tvrz/i) ? 'hrady' : 'zamky');
  add(t.historic === 'fort', 'hrady');
  add(t.historic === 'ruins' && re(n, /hrad|zřícen|tvrz/i), 'zriceniny');
  add(/^(mine_shaft|aircraft|tank|locomotive)$/.test(t.historic || ''), 'technika');
  add(t.amenity === 'place_of_worship' || /^(church|chapel|cathedral|synagogue)$/.test(t.building || ''), 'kostely');
  add(t.tourism === 'artwork' && /^(statue|sculpture|bust)$/.test(t.artwork_type || ''), 'pamatniky');
  add(t.amenity === 'arts_centre', 'divadla');
  add(t.leisure === 'park' || t.leisure === 'garden', 'zahrady');
  add(t.leisure === 'amusement_arcade', 'hry');
  add(t.sport === 'equestrian', 'kone');
  add(t.attraction === 'animal', 'mazlicci');
  add(/^(chair_lift|mixed_lift)$/.test(t.aerialway || ''), 'lanovky');
  add(t.railway === 'miniature', 'zeleznice');
  add(/^(marina)$/.test(t.leisure || '') || t.amenity === 'ferry_terminal', 'plavby');
  add(re(n, /bobov[áa] dráh/i), 'bobovky');
  add(re(n, /^obora |záchrann[áé] stanice/i), 'obory');
  if (t.tourism === 'attraction' && !out.size) out.add('atrakce');
  const l = [...out].filter(k => k in GROUP_OF);
  return n ? l : l.filter(k => UNNAMED.has(k));
}

// prvky z Overpass → místa [{id,n,lat,lon,t,o,oh,web}] bez těch, která už appka má v places.json
export function collect(els, { classify, where, places, norm, dist, niceName }) {
  const cell = (a, b) => Math.floor(a * 100) + ':' + Math.floor(b * 100);
  const grid = () => { const m = new Map(); return { add(p) { const k = cell(p.lat, p.lon); (m.get(k) || m.set(k, []).get(k)).push(p); }, *near(p, r = 1) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) yield* m.get(cell(p.lat + i / 100, p.lon + j / 100)) || []; } }; };
  const have = new Set(places.map(p => p.id)), G = grid(), seen = new Set(), out = [];
  for (const p of places) G.add({ ...p, k: norm(p.n) });
  const N = grid();
  // nejdřív plochy a relace, pak body: z dvojice budova + bod zůstane jedno místo; pojmenované před bezejmennými
  const rank = e => ((e.tags || {}).name ? 0 : 10) + (e.type === 'relation' ? 0 : e.type === 'way' ? 1 : 2);
  for (const e of [...els].sort((a, b) => rank(a) - rank(b))) {
    const t = e.tags || {}, id = e.type[0] + e.id, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (lat == null || have.has(id) || seen.has(id)) continue;
    seen.add(id);
    const k = classifyAll(t, classify); if (!k.length) continue;
    const p = { id, n: t.name ? niceName(t) : '', lat, lon, t: k }; p.k = norm(p.n);
    const same = (q, dN, dU) => { if (!q.t.some(x => k.includes(x))) return false; const d = dist(lat, lon, q.lat, q.lon); return p.k ? q.k === p.k && d < dN : d < dU; };
    const trail = k.includes('naucne') || k.includes('pohstezky');
    let dup = false;
    for (const q of G.near(p)) if (same(q, 0.6, 0.06) || (q.src === 'curated' && p.k && dist(lat, lon, q.lat, q.lon) < 0.6 && q.t.some(x => k.includes(x)) && (q.k.includes(p.k) || p.k.includes(q.k)))) { dup = true; break; }
    if (!dup) for (const q of N.near(p, trail ? 3 : 1)) if (same(q, trail ? 3 : 0.15, 0.03)) { dup = true; break; }
    if (dup) continue;
    const o = where(lat, lon); if (!o) continue;
    p.o = o.name; p.kr = o.kraj;
    const oh = String(t.opening_hours || '').trim(); if (oh && oh.length <= 160) p.oh = oh;
    const w = t.website || t['contact:website'] || t.url || ''; if (/^https?:\/\//i.test(w) && w.length <= 200) p.web = w;
    N.add(p); out.push(p);
  }
  return out;
}

// zápis po skupinách; místo ve dvou skupinách je v obou souborech, appka ho podle id spojí
export function pack(list, generated) {
  const files = {}, c = {}, n = {};
  for (const [g, s] of Object.entries(GROUPS)) {
    const sub = Object.keys(GROUP_OF), okr = [], oi = new Map(), P = [];
    for (const p of list) {
      if (!p.t.some(k => GROUP_OF[k] === g)) continue;
      if (!oi.has(p.o)) { oi.set(p.o, okr.length); okr.push([p.o, p.kr]); }
      const r = [p.id, p.n, Math.round(p.lat * 1e4), Math.round(p.lon * 1e4), p.t.map(k => sub.indexOf(k)), oi.get(p.o), p.oh || 0, p.web || 0];
      while (!r[r.length - 1] && r.length > 6) r.pop();
      P.push(r);
    }
    files[g] = { v: generated, sub, okr, p: P }; n[g] = P.length;
    for (const k of s.split(' ')) c[k] = list.filter(p => p.t.includes(k)).length;
  }
  return { files, meta: { g: generated, total: list.length, n, c } };
}
export function unpack(files) {
  const m = new Map();
  for (const f of Object.values(files)) for (const r of f.p) m.set(r[0], { id: r[0], n: r[1], lat: r[2] / 1e4, lon: r[3] / 1e4, t: r[4].map(i => f.sub[i]), o: f.okr[r[5]][0], kr: f.okr[r[5]][1], ...(r[6] ? { oh: r[6] } : {}), ...(r[7] ? { web: r[7] } : {}) });
  return [...m.values()];
}

// stažení: jeden dotaz za druhým, vlastní časový limit; nevyšlé dotazy se vrátí v seznamu druhů
export async function download({ overpass, cz, deadline, sleep }) {
  const els = [], failed = new Set(), todo = QUERIES.map(q => ({ ...q, a: 0 }));
  while (todo.length) {
    const j = todo.shift();
    try {
      const r = await overpass(`[out:json][timeout:600];${cz}(${j.q.map(s => s + '(area.cz);').join('')});out tags center qt;`, j.a, 4, deadline);
      for (const e of r) els.push(e);
      console.log(`Úplný seznam, ${j.k.slice(0, 40)}: ${r.length} prvků`);
    } catch (e) {
      console.warn(`Úplný seznam, ${j.k.slice(0, 40)}: ${e.message}`);
      if (!j.a && deadline - Date.now() > 4 * 60000) todo.push({ ...j, a: 1 }); else j.k.split(' ').forEach(k => failed.add(k));
    }
    await sleep(2000);
  }
  return { els, failed };
}

// spojí nová a minulá data a zapíše soubory; vrací souhrn do places.json (meta.vse), nebo null, když není co uložit
export function save(dir, { els, failed }, deps, generated) {
  let prev = {}; try { for (const g of Object.keys(GROUPS)) prev[g] = JSON.parse(fs.readFileSync(path.join(dir, g + '.json'), 'utf8')); } catch (e) { prev = {}; }
  const list = collect(els, deps), old = unpack(prev), have = new Set([...list, ...deps.places].map(p => p.id));
  if (failed.size) for (const p of old) if (!have.has(p.id) && p.t.some(k => failed.has(k))) list.push(p);
  // pojistka jako u places.json: výrazně menší výsledek znamená výpadek, zůstanou minulá data
  if (old.length && list.length < old.length * 0.85) { console.warn(`Úplný seznam: jen ${list.length} míst, minule ${old.length}, nechávám minulá data`); return { ...pack(old, prev.priroda.v).meta }; }
  if (!list.length) return null;
  const { files, meta } = pack(list, generated);
  fs.mkdirSync(dir, { recursive: true });
  for (const [g, f] of Object.entries(files)) fs.writeFileSync(path.join(dir, g + '.json'), JSON.stringify(f));
  console.log(`Úplný seznam: ${list.length} dalších míst${failed.size ? ', z minulých dat: ' + [...failed].join(', ') : ''}`);
  return meta;
}
