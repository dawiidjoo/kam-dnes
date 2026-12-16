// Sestaví data/places.json z OpenStreetMap (Overpass API) a ručně vybraných míst (data/curated.json).
// Spouští se jednou měsíčně v GitHub Actions. Bez závislostí, Node 20+.
// Lokální test bez internetu: OVERPASS_MOCK=cesta/k/souboru.json node scripts/build-places.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OVERPASS_ENV = process.env.OVERPASS_URL;
const MOCK = process.env.OVERPASS_MOCK;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const OK = {
  'Středočeský': 'Benešov,Beroun,Kladno,Kolín,Kutná Hora,Mělník,Mladá Boleslav,Nymburk,Praha-východ,Praha-západ,Příbram,Rakovník',
  'Jihočeský': 'České Budějovice,Český Krumlov,Jindřichův Hradec,Písek,Prachatice,Strakonice,Tábor',
  'Plzeňský': 'Domažlice,Klatovy,Plzeň-město,Plzeň-jih,Plzeň-sever,Rokycany,Tachov',
  'Karlovarský': 'Cheb,Karlovy Vary,Sokolov',
  'Ústecký': 'Děčín,Chomutov,Litoměřice,Louny,Most,Teplice,Ústí nad Labem',
  'Liberecký': 'Česká Lípa,Jablonec nad Nisou,Liberec,Semily',
  'Královéhradecký': 'Hradec Králové,Jičín,Náchod,Rychnov nad Kněžnou,Trutnov',
  'Pardubický': 'Chrudim,Pardubice,Svitavy,Ústí nad Orlicí',
  'Vysočina': 'Havlíčkův Brod,Jihlava,Pelhřimov,Třebíč,Žďár nad Sázavou',
  'Jihomoravský': 'Blansko,Brno-město,Brno-venkov,Břeclav,Hodonín,Vyškov,Znojmo',
  'Olomoucký': 'Jeseník,Olomouc,Prostějov,Přerov,Šumperk',
  'Zlínský': 'Kroměříž,Uherské Hradiště,Vsetín,Zlín',
  'Moravskoslezský': 'Bruntál,Frýdek-Místek,Karviná,Nový Jičín,Opava,Ostrava-město'
};
const OKRESY = {};
for (const [k, v] of Object.entries(OK)) for (const o of v.split(',')) OKRESY[o] = k;
const KRAJ = { '10': 'Praha', '20': 'Středočeský', '31': 'Jihočeský', '32': 'Plzeňský', '41': 'Karlovarský', '42': 'Ústecký', '51': 'Liberecký', '52': 'Královéhradecký', '53': 'Pardubický', '63': 'Vysočina', '64': 'Jihomoravský', '71': 'Olomoucký', '72': 'Zlínský', '80': 'Moravskoslezský' };

// Výběr objektů z OSM. Každý řádek: Overpass filtr a funkce, která z tagů určí podkategorie.
const SELECTORS = [
  'nwr["historic"="castle"]["name"]',
  'nwr["historic"="ruins"]["ruins"="castle"]["name"]',
  'nwr["man_made"="tower"]["tower:type"="observation"]["name"]',
  'nwr["tourism"="viewpoint"]["name"]',
  'node["natural"="peak"]["name"]["wikidata"]',
  'nwr["natural"~"^(rock|cliff|stone)$"]["name"]["wikidata"]',
  'nwr["leisure"="nature_reserve"]["name"]["wikidata"]',
  'nwr["natural"="water"]["water"~"^(lake|reservoir|pond)$"]["name"]["wikidata"]',
  'nwr["waterway"="waterfall"]["name"]',
  'nwr["natural"="gorge"]["name"]',
  'nwr["natural"="cave_entrance"]["name"]["tourism"]',
  'rel["route"="hiking"]["name"~"[Nn]aučná"]',
  'rel["route"~"^(hiking|foot)$"]["name"~"[Pp]ohád|[Ss]křít|[Vv]ečerníč|[Kk]rakono|[Rr]umcajs|[Ss]trašid|[Čč]ertí|[Čč]ertov[ay] (stezk|cest)|[Vv]odníkov|[Kk]rteč|[Ll]outk|[Ll]outek|[Hh]račk|[Hh]raček|[Hh]ejkal|[Pp]ernikov"]',
  'nwr["tourism"~"^(attraction|museum|theme_park|artwork)$"]["name"~"[Pp]ohád|[Ss]křít|[Vv]ečerníč|[Kk]rakono|[Rr]umcajs|[Ss]trašid|[Čč]ertí|[Čč]ertov[ay] (stezk|cest)|[Vv]odníkov|[Kk]rteč|[Ll]outk|[Ll]outek|[Hh]račk|[Hh]raček|[Hh]ejkal|[Pp]ernikov"]',
  'nwr["leisure"="park"]["name"~"[Pp]ohád|[Ss]křít|[Vv]ečerníč|[Kk]rakono|[Rr]umcajs|[Ss]trašid|[Čč]ertí|[Čč]ertov[ay] (stezk|cest)|[Vv]odníkov|[Kk]rteč|[Ll]outk|[Ll]outek|[Hh]račk|[Hh]raček|[Hh]ejkal|[Pp]ernikov"]',
  'nwr["zoo"="petting_zoo"]["name"]',
  'nwr["name"~"[Mm]ini ?-?zoo|[Zz]oo ?koutek|[Dd]ětsk[áé] zoo|[Zz]vířátk|[Kk]rmení zvířat|[Kk]ozí (farma|statek)|[Ee]kofarm"]["tourism"]',
  'nwr["aerialway"~"^(cable_car|gondola)$"]["name"]',
  'nwr["railway"="funicular"]["name"]',
  'nwr["amenity"="boat_rental"]["name"]',
  'nwr["tourism"="museum"]["name"]',
  'nwr["historic"~"^(monastery|church)$"]["name"]["wikidata"]',
  'nwr["building"="cathedral"]["name"]',
  'nwr["tourism"="theme_park"]["name"]',
  'nwr["sport"="climbing_adventure"]["name"]',
  'nwr["leisure"="water_park"]["name"]',
  'nwr["leisure"="swimming_area"]["name"]',
  'nwr["tourism"="zoo"]["name"]',
  'nwr["tourism"="aquarium"]["name"]',
  'nwr["craft"="brewery"]["name"]',
  'nwr["microbrewery"="yes"]["name"]',
  'nwr["craft"="winery"]["name"]',
  'nwr["shop"="farm"]["name"]',
  'nwr["shop"~"^(chocolate|confectionery)$"]["name"]["wikidata"]',
  'nwr["tourism"~"^(alpine_hut|wilderness_hut)$"]["amenity"="restaurant"]["name"]',
  'nwr["historic"="mine"]["tourism"]["name"]'
];

const re = (s, r) => r.test(s || '');
const POH = /[Pp]ohád|[Ss]křít|[Vv]ečerníč|[Kk]rakono|[Rr]umcajs|[Ss]trašid|[Čč]ertí|[Čč]ertov[ay] (stezk|cest)|[Vv]odníkov|[Kk]rteč|[Ll]outk|[Ll]outek|[Hh]račk|[Hh]raček|[Hh]ejkal|[Pp]ernikov/;
function classify(t) {
  const n = t.name || '', out = new Set();
  const castle = t.historic === 'castle' || t.ruins === 'castle';
  if (castle) {
    const ct = t.castle_type || '';
    if (t.ruins === 'yes' || t.historic === 'ruins' || re(n, /[Zz]říceni/)) out.add('zriceniny');
    else if (/stately|palace|manor/.test(ct) || re(n, /^[Zz]ámek|[Zz]ámek/)) out.add('zamky');
    else out.add('hrady');
  }
  if (t.man_made === 'tower' && t['tower:type'] === 'observation') out.add('rozhledny');
  if (t.tourism === 'viewpoint') out.add('vyhlidky');
  if (t.natural === 'peak') out.add('vrcholy');
  if (/^(rock|cliff|stone)$/.test(t.natural || '')) out.add('skaly');
  if (t.leisure === 'nature_reserve') out.add(re(n, /skal/i) ? 'skaly' : 'lesy');
  if (t.natural === 'water') out.add('voda');
  if (t.waterway === 'waterfall' || t.natural === 'gorge') out.add('vodopady');
  if (t.natural === 'cave_entrance') out.add('jeskyne');
  const fairy = re(n, POH);
  if (t.route === 'hiking' || t.route === 'foot') out.add(fairy ? 'pohstezky' : 'naucne');
  if (fairy && !t.route && (/^(attraction|museum|theme_park|artwork)$/.test(t.tourism || '') || t.leisure === 'park')) out.add('pohadky');
  const pet = t.zoo === 'petting_zoo' || re(n, /[Mm]ini ?-?zoo|[Zz]oo ?koutek|[Dd]ětsk[áé] zoo|[Zz]vířátk|[Kk]rmení zvířat|[Kk]ozí (farma|statek)|[Ee]kofarm/);
  if (pet) out.add('mazlicci');
  if (t.aerialway || t.railway === 'funicular') out.add('lanovky');
  if (t.amenity === 'boat_rental') out.add('plavby');
  if (re(n, /[Ss]tezka (v )?(korun|oblac)/)) out.add('koruny');
  if (t.tourism === 'museum') {
    const m = t.museum || '';
    if (m === 'open_air' || re(n, /skanzen|muzeum v přírodě/i)) out.add('skanzeny');
    else if (m === 'science' || re(n, /science|iQ|VIDA|Techmania/i)) out.add('science');
    else if (/technology|railway|transport|mining|military/.test(m)) out.add('technika');
    else out.add('muzea');
    if (re(n, /čokolád|perník|marcipán|cukr/i)) out.add('sladke');
  }
  if (t.historic === 'mine') out.add('technika');
  if (/monastery|church/.test(t.historic || '') || t.building === 'cathedral') out.add('kostely');
  if (t.tourism === 'theme_park') out.add(re(n, /dino/i) ? 'dinoparky' : 'atrakce');
  if (t.sport === 'climbing_adventure') out.add('hriste');
  if (t.leisure === 'water_park' || t.leisure === 'swimming_area') out.add('koupaliste');
  if (t.tourism === 'zoo') {
    const z = t.zoo || '';
    if (z === 'safari_park') out.add('safari');
    else if (pet) { /* mazlíčci výše */ }
    else if (z === 'farm' || re(n, /farm|statek|zoopark/i)) out.add('farmy');
    else if (re(n, /dino/i)) out.add('dinoparky');
    else if (re(n, /obora|záchrann/i) || z === 'wildlife_park' || z === 'enclosure') out.add('obory');
    else out.add('zoo');
  }
  if (t.tourism === 'aquarium') out.add('akvaria');
  if (t.craft === 'brewery' || t.microbrewery === 'yes') out.add('pivovary');
  if (t.craft === 'winery') out.add('vino');
  if (t.shop === 'farm') out.add('farmobchody');
  if (t.shop === 'chocolate' || t.shop === 'confectionery') out.add('sladke');
  if (t.amenity === 'restaurant') out.add('restaurace');
  return [...out];
}

// Výchozí vlastnosti podle hlavní podkategorie: [uvnitř, okruh km, kočárek, min. věk, pobyt min, nálady]
const DEF = {
  hrady: [0, 1, 0, 4, 120, 'pz'], zriceniny: [0, 1.5, 0, 4, 90, 'ad'], zamky: [1, 1, 1, 5, 120, 'pz'], mesta: [0, 3, 1, 0, 180, 'pz'],
  skanzeny: [0, 2, 1, 0, 150, 'pz'], kostely: [1, 0.5, 1, 6, 60, 'z'], rozhledny: [0, 2, 0, 3, 90, 'pa'], vyhlidky: [0, 2, 0, 3, 90, 'ad'], pohstezky: [0, 3, 1, 0, 150, 'pd'], pohadky: [0, 1, 1, 0, 120, 'pd'], mazlicci: [0, 0.5, 1, 0, 90, 'p'],
  vrcholy: [0, 4, 0, 5, 180, 'ad'], koruny: [0, 2, 1, 0, 120, 'pa'], lanovky: [0, 1, 1, 0, 90, 'pa'], plavby: [0, 0.5, 1, 0, 90, 'pd'],
  skaly: [0, 4, 0, 5, 180, 'ad'], lesy: [0, 4, 0, 3, 150, 'pa'], voda: [0, 3, 1, 0, 150, 'pa'], jeskyne: [1, 1, 0, 4, 90, 'zd'],
  vodopady: [0, 4, 0, 5, 150, 'ad'], naucne: [0, 5, 0, 5, 150, 'za'], science: [1, 1, 1, 4, 210, 'za'], muzea: [1, 1, 1, 6, 90, 'z'],
  technika: [1, 1, 1, 5, 120, 'z'], atrakce: [0, 2, 1, 0, 210, 'pd'], hriste: [0, 1, 1, 3, 150, 'ad'], koupaliste: [0, 0.5, 1, 0, 180, 'pa'],
  zoo: [0, 3, 1, 0, 210, 'pz'], safari: [0, 3, 1, 0, 240, 'pz'], farmy: [0, 1.5, 1, 0, 120, 'p'], akvaria: [1, 0.5, 1, 0, 90, 'zp'],
  dinoparky: [0, 2, 1, 2, 150, 'pd'], obory: [0, 3, 1, 0, 120, 'p'], sladke: [1, 0.5, 1, 0, 60, 'pz'], pivovary: [1, 0.5, 1, 0, 90, 'p'],
  vino: [1, 0.5, 1, 0, 90, 'p'], speciality: [1, 0.5, 1, 0, 60, 'zp'], restaurace: [1, 0.5, 1, 0, 90, 'p'], farmobchody: [1, 0.3, 1, 0, 30, 'p']
};

const SERVERS = OVERPASS_ENV ? [OVERPASS_ENV] : ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
async function overpass(q) {
  for (let i = 0; i < 6; i++) {
    const url = SERVERS[i % SERVERS.length];
    try {
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'kam-dnes-planovac/1.0 (rodinny projekt; github actions)' } });
      const text = await r.text();
      if (r.ok && text.trimStart().startsWith('{')) {
        const j = JSON.parse(text);
        if (j.remark && /runtime error|timed out|out of memory/i.test(j.remark)) console.warn('Overpass poznámka:', j.remark.slice(0, 200));
        else return j.elements || [];
      } else console.warn('Overpass', url, r.status, text.replace(/\s+/g, ' ').slice(0, 200));
    } catch (e) { console.warn('Overpass chyba', url, e.message); }
    await sleep(10000 * (i + 1));
  }
  throw new Error('Overpass nedostupné');
}

const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const dist = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
const r4 = x => Math.round(x * 1e4) / 1e4;

// bod v mnohoúhelníku: počítá průsečíky se všemi hranami (vnější i vnitřní), kruhy není třeba skládat
function inside(lat, lon, edges) {
  let c = false;
  for (const [y1, x1, y2, x2] of edges) if ((y1 > lat) !== (y2 > lat) && lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1) c = !c;
  return c;
}
function toOkres(rel, name, kraj) {
  const edges = []; let s = 90, w = 180, n = -90, e = -180;
  for (const m of rel.members || []) {
    if (m.type !== 'way' || !m.geometry) continue;
    const g = m.geometry;
    for (let i = 1; i < g.length; i++) {
      edges.push([g[i - 1].lat, g[i - 1].lon, g[i].lat, g[i].lon]);
      s = Math.min(s, g[i].lat); n = Math.max(n, g[i].lat); w = Math.min(w, g[i].lon); e = Math.max(e, g[i].lon);
    }
  }
  return { name, kraj, edges, bb: [s, w, n, e] };
}
const CZ = 'area["ISO3166-1"="CZ"]["admin_level"="2"]->.cz;';

async function main() {
  const curated = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/curated.json'), 'utf8'));
  // 1) hranice okresů (jeden dotaz), kraj podle tabulky OKRESY
  let rels;
  if (MOCK) rels = JSON.parse(fs.readFileSync(MOCK, 'utf8')).okresy;
  else rels = await overpass(`[out:json][timeout:600];${CZ}(rel(area.cz)["boundary"="administrative"]["name"~"^[Oo]kres "];rel(area.cz)["boundary"="administrative"]["name"="Praha"];);out geom;`);
  const okresy = []; const seen = new Set();
  for (const r of rels) {
    const nm = String(r.tags.name).replace(/^[Oo]kres /, '').trim();
    const kraj = nm === 'Praha' ? 'Praha' : OKRESY[nm];
    if (!kraj || seen.has(nm)) continue;
    seen.add(nm); okresy.push(toOkres(r, nm, kraj));
  }
  const missing = [...Object.keys(OKRESY), 'Praha'].filter(n => !seen.has(n));
  console.log('Okresů:', okresy.length, missing.length ? '— chybí: ' + missing.join(', ') : '');
  if (!MOCK && okresy.length < 60) throw new Error('Nepodařilo se načíst hranice okresů.');
  const where = (lat, lon) => okresy.find(o => lat >= o.bb[0] && lat <= o.bb[2] && lon >= o.bb[1] && lon <= o.bb[3] && inside(lat, lon, o.edges));

  // 2) místa: jeden dotaz na každý typ za celé Česko
  const byKey = new Map();
  let empty = 0;
  for (const [i, sel] of SELECTORS.entries()) {
    let els;
    if (MOCK) els = JSON.parse(fs.readFileSync(MOCK, 'utf8')).elements[i] || [];
    else {
      try { els = await overpass(`[out:json][timeout:600];${CZ}${sel}(area.cz);out center tags;`); } catch (e) { console.warn('Přeskakuji', sel, e.message); els = []; empty++; }
      await sleep(3000);
    }
    let added = 0;
    for (const e of els) {
      const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
      if (!t.name || lat == null) continue;
      const tags = classify(t);
      if (!tags.length) continue;
      const key = norm(t.name) + '|' + Math.round(lat * 100) + '|' + Math.round(lon * 100);
      const old = byKey.get(key);
      if (old) { tags.forEach(x => old.t.includes(x) || old.t.push(x)); continue; }
      const ok = where(lat, lon);
      if (!ok) continue;
      const d = DEF[tags[0]];
      byKey.set(key, {
        id: e.type[0] + e.id, n: t.name, lat: r4(lat), lon: r4(lon), t: tags, in: !!d[0], w: d[1], st: !!d[2], age: d[3], stay: d[4], m: d[5],
        pt: true, d: t.description || '', sez: null, dp: 0.3, ds: 1, price: t.fee === 'no' ? 0 : null,
        fac: (t.toilets === 'yes' ? 'w' : '') + (t.changing_table === 'yes' ? 'b' : '') + (t.dog === 'yes' ? 'd' : ''),
        climb: 0, mon: false, kraj: ok.kraj, okres: ok.name, zn: false, web: t.website || t['contact:website'] || '', wiki: t.wikipedia || '', src: 'osm'
      });
      added++;
    }
    console.log(`${i + 1}/${SELECTORS.length} ${sel}: +${added}, celkem ${byKey.size}`);
  }
  if (!MOCK && (byKey.size < 500 || empty > SELECTORS.length / 3)) throw new Error(`Málo dat z OSM (${byKey.size} míst, ${empty} nedostupných dotazů), data neukládám.`);
  // ručně vybraná místa mají přednost; OSM duplikáty v okolí 600 m se stejným názvem vypustíme
  const osm = [...byKey.values()].filter(p => !curated.some(c => dist(c.lat, c.lon, p.lat, p.lon) < 0.6 &&
    (norm(c.n).includes(norm(p.n)) || norm(p.n).includes(norm(c.n)) || c.t.some(x => p.t.includes(x)))));
  const places = [...curated, ...osm];
  const counts = {};
  places.forEach(p => p.t.forEach(k => counts[k] = (counts[k] || 0) + 1));
  const nOkresy = new Set(places.map(p => p.okres)).size;
  const out = { meta: { generated: new Date().toISOString().slice(0, 10), total: places.length, curated: curated.length, okresy: nOkresy, counts, source: '© přispěvatelé OpenStreetMap (ODbL) a ručně vybraná místa' }, places };
  fs.writeFileSync(path.join(ROOT, 'data/places.json'), JSON.stringify(out));
  console.log('Hotovo:', places.length, 'míst');
}
main().catch(e => { console.error(e); process.exit(1); });
