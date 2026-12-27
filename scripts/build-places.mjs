// Sestaví data/places.json z OpenStreetMap (Overpass API) a ručně vybraných míst (data/curated.json).
// Spouští se jednou měsíčně v GitHub Actions. Bez závislostí, Node 20+.
// Lokální test bez internetu: OVERPASS_MOCK=cesta/k/souboru.json node scripts/build-places.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import * as Vse from './vsechna-mista.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OVERPASS_ENV = process.env.OVERPASS_URL;
const MOCK = process.env.OVERPASS_MOCK;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// časový rozpočet (cíl: celé stažení do 2 h): místa do 70 min, zázemí do 90 min, Wikipedie do 110 min, pak se vždy uloží, co máme
const T0 = Date.now(), MIN = 60000;
const BUDGET = +process.env.OSM_BUDGET_MIN || 110;
let DEADLINE = T0 + BUDGET * 0.64 * MIN;
const GROUP = 6; // kolik druhů míst se ptá najednou
const left = (end = DEADLINE) => end - Date.now();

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
  'rel["route"~"^(hiking|foot)$"]["name"~"[Nn]aučn|^NS |[Ee]dukační|[Ss]tezka"]',
  'nwr["boundary"="protected_area"]["protection_title"~"[Pp]amátkov[áé] rezervace"]["name"]',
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
  'nwr["historic"="mine"]["tourism"]["name"]',
  // nová rodinná témata (12/2026)
  'nwr["natural"="spring"]["name"]["wikidata"]',
  'nwr["leisure"="garden"]["garden:type"~"^(botanical|arboretum)$"]["name"]',
  'nwr["leisure"]["name"~"^[Aa]rboretum|[Bb]otanick[áé] zahrad"]',
  'nwr["leisure"="paddling_pool"]["name"]',
  'nwr["attraction"="summer_toboggan"]["name"]',
  'nwr["man_made"="observatory"]["name"]',
  'nwr["amenity"="planetarium"]["name"]',
  'nwr["amenity"="theatre"]["name"~"[Ll]outk|[Ss]pejbl|[Mm]inor|[Dd]ivadlo pro děti|[Dd]ětsk"]',
  'nwr["man_made"~"^(watermill|windmill)$"]["name"]["tourism"]',
  'nwr["boundary"="protected_area"]["protection_title"~"[Pp]amátkov[áé] zón"]["name"]',
  'nwr["leisure"]["name"~"[Dd]opravní hřiště"]',
  'nwr["leisure"="miniature_golf"]["name"]',
  'nwr["leisure"="trampoline_park"]["name"]',
  'nwr["attraction"="maze"]["name"]',
  'nwr["tourism"]["name"~"[Bb]ludišt|[Bb]os(ou|á) noh|[Bb]osonoh"]',
  'nwr["tourism"]["name"~"[Úú]zkokolej|[Pp]arní vlak|[Mm]uzejní (železnic|vlak)|[Zz]ahradní železnic|[Ll]esní železnic|[Nn]ostalgick"]',
  'rel["route"="train"]["name"~"[Úú]zkokolej|[Mm]uzejn|[Nn]ostalgi|[Hh]istorick|[Pp]arní"]',
  'nwr["leisure"="horse_riding"]["name"]',
  'nwr["tourism"]["name"~"[Rr]anč|[Jj]ízdárn|[Pp]oník|[Kk]oňsk|[Ss]okoln|[Vv]čelnic|[Vv]čelí (svět|stezk)"]',
  'nwr["shop"="confectionery"]["name"]["website"]',
  'nwr["amenity"="ice_cream"]["name"]["website"]',
  'nwr["amenity"="cafe"]["name"~"[Cc]ukrár"]["website"]',
  'nwr["name"~"[Ss]amosběr|[Dd]ýňobran|[Dd]ýňov[ée] (pol|farm)"]',
  'nwr["craft"="cheese_maker"]["name"]',
  'nwr["shop"~"^(cheese|dairy)$"]["name"]',
  // další druhy míst (12/2026, druhá várka)
  'nwr["natural"="tree"]["name"]["denotation"~"natural_monument|landmark"]',
  'nwr["natural"="water"]["water"~"^(lake|reservoir|pond)$"]["name"][!"wikidata"]',
  'nwr["natural"~"^(wetland|bog|sand)$"]["name"]',
  'nwr["natural"~"^(arch|rock_arch)$"]["name"]',
  'nwr["natural"~"^(rock|stone)$"]["name"]["tourism"]',
  'nwr["boundary"="protected_area"]["protection_title"~"[Pp]řírodní park|[Cc]hráněná krajinná oblast"]["name"]',
  'nwr["historic"~"^(wayside_cross|wayside_shrine|chapel)$"]["name"]["wikidata"]',
  'nwr["amenity"="place_of_worship"]["name"~"[Pp]outní"]',
  'nwr["man_made"~"^(tower|mast)$"]["tower:type"="communication"]["name"]["tourism"]',
  'nwr["landuse"="winter_sports"]["name"]',
  'nwr["sport"="ski_jumping"]["name"]',
  'nwr["historic"~"^(memorial|monument)$"]["name"]["wikidata"]',
  'nwr["historic"="archaeological_site"]["name"]',
  'nwr["religion"="jewish"]["name"]["historic"]',
  'nwr["amenity"="place_of_worship"]["religion"="jewish"]["name"]',
  'nwr["landuse"="cemetery"]["religion"="jewish"]["name"]',
  'nwr["leisure"="park"]["name"]["wikidata"]',
  'nwr["tourism"="gallery"]["name"]',
  'nwr["amenity"="cinema"]["name"]',
  'nwr["leisure"~"^(sports_centre|swimming_pool)$"]["sport"="swimming"]["name"]',
  'nwr["leisure"="ice_rink"]["name"]',
  'nwr["sport"~"climbing"]["name"]["leisure"~"^(sports_centre|climbing)$"]',
  'nwr["leisure"="indoor_play"]["name"]',
  'nwr["name"~"[Dd]ětsk[áýé] (herna|koutek|svět|ráj)|[Hh]erna pro děti|[Hh]rací (koutek|svět)"]',
  'nwr["leisure"="bowling_alley"]["name"]',
  'nwr["sport"~"^(10pin|9pin|bowling)$"]["name"]',
  'nwr["leisure"~"^(escape_game|laser_tag)$"]["name"]',
  'nwr["sport"~"paintball|laser_tag"]["name"]',
  'nwr["sport"="karting"]["name"]',
  'nwr["leisure"="golf_course"]["name"]',
  'nwr["leisure"~"^(skatepark)$"]["name"]',
  'nwr["sport"~"skateboard|bmx"]["name"]',
  'nwr["amenity"="bicycle_rental"]["name"]["website"]',
  'nwr["name"~"[Kk]oloběžk|[Pp]ůjčovna kol|[Pp]ůjčovna lodí|[Vv]odáck"]["shop"]',
  'nwr["name"~"[Kk]oloběžk|[Pp]ůjčovna lodí|[Vv]odáck"]["tourism"]',
  'nwr["leisure"="fishing"]["name"]',
  'nwr["leisure"="dog_park"]["name"]',
  'nwr["amenity"~"^(restaurant|pub|biergarten)$"]["name"~"[Hh]ájovn|[Mm]ysliv|[Bb]ouda|[Cc]hata|[Ss]alaš|[Vv]ýletní"]',
  'nwr["shop"="bakery"]["name"]["website"]',
  'nwr["amenity"="marketplace"]["name"]',
  'nwr["amenity"="cafe"]["name"]["kids_area"="yes"]',
  'nwr["amenity"="cafe"]["name"~"[Dd]ětsk|[Rr]odinn"]'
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
    if (re(n, /hrač|panen|lego|medvíd|kočárk|autíč/i)) out.add('pohadky');
  }
  // nová rodinná témata
  if (t.natural === 'spring') out.add('prameny');
  if (t.leisure === 'garden' && /botanical|arboretum/.test(t['garden:type'] || '') || re(n, /^arboretum|botanick[áé] zahrad/i) && t.leisure) out.add('zahrady');
  if (t.leisure === 'paddling_pool') out.add('koupaliste');
  if (t.attraction === 'summer_toboggan' || re(n, /bobov[áa] dráh/i) && t.tourism) out.add('bobovky');
  if (t.man_made === 'observatory' || t.amenity === 'planetarium') out.add('hvezdarny');
  if (t.amenity === 'theatre') out.add('divadla');
  if (/^(watermill|windmill)$/.test(t.man_made || '')) out.add('technika');
  if (t.leisure && re(n, /dopravní hřiště/i)) out.add('hriste');
  if (re(n, /bos(ou|á) noh|bosonoh/i)) out.add('hriste');
  if (t.leisure === 'miniature_golf' || t.leisure === 'trampoline_park' || t.attraction === 'maze' || t.tourism && re(n, /bludišt/i)) out.add('hry');
  if (t.route === 'train' || t.tourism && re(n, /úzkokolej|parní vlak|muzejní (železnic|vlak)|zahradní železnic|lesní železnic|nostalgick/i)) out.add('zeleznice');
  if (t.leisure === 'horse_riding' || t.tourism && re(n, /ranč|jízdárn|poník|koňsk/i)) out.add('kone');
  if (t.tourism && re(n, /sokoln/i)) out.add('obory');
  if (t.tourism && re(n, /včelnic|včelí (svět|stezk)/i)) out.add('farmy');
  if (t.amenity === 'ice_cream' || t.amenity === 'cafe' && re(n, /cukrár/i)) out.add('sladke');
  if (re(n, /samosběr|dýňobran|dýňov[ée] (pol|farm)/i)) out.add('samosber');
  if (t.craft === 'cheese_maker' || t.shop === 'cheese' || t.shop === 'dairy') out.add('syrarny');
  // druhá várka
  if (t.natural === 'tree') out.add('stromy');
  if (/^(wetland|bog|sand)$/.test(t.natural || '')) out.add('lesy');
  if (/^(arch|rock_arch)$/.test(t.natural || '')) out.add('skaly');
  if (/[Pp]řírodní park|[Cc]hráněná krajinná oblast/.test(t.protection_title || '')) out.add('lesy');
  if (/^(wayside_cross|wayside_shrine|chapel)$/.test(t.historic || '') || t.amenity === 'place_of_worship' && re(n, /poutní/i)) out.add('kostely');
  if (t['tower:type'] === 'communication' && t.tourism) out.add('rozhledny');
  if (t.landuse === 'winter_sports') out.add('lyze');
  if (t.sport === 'ski_jumping') out.add('vyhlidky');
  if (/^(memorial|monument)$/.test(t.historic || '')) out.add('pamatniky');
  if (t.historic === 'archaeological_site') out.add('hradiste');
  if (t.religion === 'jewish' && (t.historic || t.amenity === 'place_of_worship' || t.landuse === 'cemetery')) out.add('kostely');
  if (t.leisure === 'park' && t.wikidata && !out.size) out.add('zahrady');
  if (t.tourism === 'gallery') out.add('muzea');
  if (t.amenity === 'cinema') out.add('divadla');
  if (t.sport === 'swimming' && /sports_centre|swimming_pool/.test(t.leisure || '')) out.add('koupaliste');
  if (t.leisure === 'ice_rink' || /climbing/.test(t.sport || '') && /sports_centre|climbing/.test(t.leisure || '')) out.add('hriste');
  if (t.leisure === 'skatepark' || /skateboard|bmx/.test(t.sport || '')) out.add('hriste');
  if (t.leisure === 'indoor_play' || re(n, /dětsk[áýé] (herna|koutek|svět|ráj)|herna pro děti|hrací (koutek|svět)/i)) out.add('herny');
  if (t.leisure === 'bowling_alley' || /^(10pin|9pin|bowling)$/.test(t.sport || '') || /^(escape_game|laser_tag)$/.test(t.leisure || '') || /paintball|laser_tag|karting/.test(t.sport || '') || t.leisure === 'golf_course') out.add('hry');
  if (t.amenity === 'bicycle_rental' || re(n, /koloběžk|půjčovna kol/i) && (t.shop || t.tourism)) out.add('atrakce');
  if (re(n, /půjčovna lodí|vodáck/i) && (t.shop || t.tourism)) out.add('plavby');
  if (t.leisure === 'fishing') out.add('voda');
  if (t.leisure === 'dog_park') out.add('mazlicci');
  if (/^(restaurant|pub|biergarten)$/.test(t.amenity || '') && re(n, /hájovn|mysliv|bouda|chata|salaš|výletní/i)) out.add('restaurace');
  if (t.shop === 'bakery') out.add('speciality');
  if (t.amenity === 'marketplace') out.add('farmobchody');
  if (t.amenity === 'cafe' && (t.kids_area === 'yes' || re(n, /dětsk|rodinn/i))) out.add('sladke');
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
  if (/[Pp]amátkov[áé] (rezervace|zón)/.test(t.protection_title || '')) out.add('mesta');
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
  prameny: [0, 2, 0, 3, 90, 'pa'], zahrady: [0, 2, 1, 0, 120, 'pz'], bobovky: [0, 0.5, 1, 3, 90, 'pd'], hvezdarny: [1, 0.3, 1, 5, 90, 'z'],
  divadla: [1, 0.2, 1, 3, 90, 'pz'], hry: [0, 0.5, 1, 3, 90, 'pd'], zeleznice: [0, 0.5, 1, 0, 150, 'pz'], kone: [0, 1, 1, 3, 90, 'pa'],
  samosber: [0, 0.5, 1, 0, 90, 'pa'], syrarny: [1, 0.3, 1, 0, 45, 'p'],
  stromy: [0, 1, 1, 0, 45, 'pa'], lyze: [0, 0.5, 1, 3, 180, 'pa'], pamatniky: [0, 0.5, 1, 6, 30, 'z'], hradiste: [0, 2, 0, 5, 90, 'za'], herny: [1, 0.1, 1, 0, 120, 'pd'],
  vino: [1, 0.5, 1, 0, 90, 'p'], speciality: [1, 0.5, 1, 0, 60, 'zp'], restaurace: [1, 0.5, 1, 0, 90, 'p'], farmobchody: [1, 0.3, 1, 0, 30, 'p']
};

const SERVERS = OVERPASS_ENV ? [OVERPASS_ENV] : ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
// POST s dlouhým časovým limitem (fetch v Node po 5 minutách bez odpovědi vzdá, velké dotazy Overpass trvají déle)
function post(url, body, ms = 12 * 60000) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, { method: 'POST', timeout: ms, headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body), 'User-Agent': 'kam-dnes-planovac/1.0 (https://github.com/dawiidjoo/kam-dnes)' } }, res => {
      const ch = []; res.on('data', c => ch.push(c)); res.on('end', () => resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, text: Buffer.concat(ch).toString('utf8') })); res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('server neodpověděl včas')));
    req.on('error', reject); req.end(body);
  });
}
const htmlMsg = t => (t.match(/<p>[\s\S]*?<\/p>/g) || []).map(x => x.replace(/<[^>]+>/g, ' ')).join(' ').replace(/\s+/g, ' ').trim() || t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
async function overpass(q, off = 0, tries = 5, end) {
  for (let i = 0; i < tries; i++) {
    const url = SERVERS[(i + off) % SERVERS.length];
    if (left(end) < 2 * MIN) throw new Error('časový rozpočet vyčerpán');
    try {
      const r = await post(url, 'data=' + encodeURIComponent(q), Math.min(12 * MIN, left(end)));
      const text = r.text;
      if (r.ok && text.trimStart().startsWith('{')) {
        const j = JSON.parse(text);
        if (j.remark && /runtime error|timed out|out of memory/i.test(j.remark)) console.warn('Overpass poznámka:', j.remark.slice(0, 200));
        else return j.elements || [];
      } else console.warn('Overpass', url, r.status, htmlMsg(text).slice(0, 220));
    } catch (e) { console.warn('Overpass chyba', url, e.message); }
    if (left(end) > 3 * MIN && i < tries - 1) await sleep(Math.min(60000, 15000 * (i + 1)));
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
// zjednodušení hranic pro uložení: body zaokrouhlené na ~10 m, hrany kratší než 200 m sloučené
function slim(o) {
  const e = [];
  for (const ed of o.edges) {
    const last = e.length ? e[e.length - 1] : null;
    if (last && last[2] === ed[0] && last[3] === ed[1] && dist(last[0], last[1], ed[0], ed[1]) < 0.2) { last[2] = ed[2]; last[3] = ed[3]; continue; }
    e.push([...ed]);
  }
  return { name: o.name, kraj: o.kraj, bb: o.bb, e: e.flatMap(x => x.map(v => Math.round(v * 1e4) / 1e4)) };
}
const unslim = f => { const out = []; for (let i = 0; i < f.length; i += 4) out.push([f[i], f[i + 1], f[i + 2], f[i + 3]]); return out; };

// shrnutí pro stránku běhu v GitHub Actions (česky, bez čtení logu)
function summary(lines) {
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) try { fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n'); } catch (e) { }
}
async function main() {
  // automatický běh je 1., 8. a 15. den v měsíci: když už data tento měsíc vyšla, další pokusy nic nedělají
  if (process.env.GITHUB_EVENT_NAME === 'schedule') {
    try { const g = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/places.json'), 'utf8')).meta?.generated || '';
      if (g.slice(0, 7) === new Date().toISOString().slice(0, 7)) { summary([`### Data jsou aktuální`, `Místa už tento měsíc stažena (${g}), nic nedělám.`]); return; } } catch (e) { }
  }
  const curated = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/curated.json'), 'utf8'));
  // 1) hranice okresů (jeden dotaz), kraj podle tabulky OKRESY
  // hranice se skoro nemění: po úspěšném stažení je uložíme (zjednodušené) a při výpadku serverů použijeme uložené
  const OKF = path.join(ROOT, 'data/okresy.json');
  let rels = null, okresy = []; const seen = new Set();
  if (MOCK) rels = JSON.parse(fs.readFileSync(MOCK, 'utf8')).okresy;
  else {
    try { rels = await overpass(`[out:json][timeout:600];${CZ}(rel(area.cz)["boundary"="administrative"]["name"~"^[Oo]kres "];rel(area.cz)["boundary"="administrative"]["name"="Praha"];);out geom;`, 0, 10); }
    catch (e) { console.warn('Hranice okresů ze serveru nejdou, beru uložené:', e.message); }
  }
  if (rels) {
    for (const r of rels) {
      const nm = String(r.tags.name).replace(/^[Oo]kres /, '').trim();
      const kraj = nm === 'Praha' ? 'Praha' : OKRESY[nm];
      if (!kraj || seen.has(nm)) continue;
      seen.add(nm); okresy.push(toOkres(r, nm, kraj));
    }
    if (!MOCK && okresy.length >= 60) { try { fs.writeFileSync(OKF, JSON.stringify(okresy.map(slim))); } catch (e) { console.warn('Hranice neuloženy:', e.message); } }
  }
  if (!MOCK && okresy.length < 60) {
    try { okresy = JSON.parse(fs.readFileSync(OKF, 'utf8')).map(o => ({ ...o, edges: unslim(o.e) })); seen.clear(); okresy.forEach(o => seen.add(o.name)); console.log('Použity uložené hranice okresů'); }
    catch (e) { console.warn('Uložené hranice nejsou k dispozici'); }
  }
  const missing = [...Object.keys(OKRESY), 'Praha'].filter(n => !seen.has(n));
  console.log('Okresů:', okresy.length, missing.length ? '— chybí: ' + missing.join(', ') : '');
  if (!MOCK && okresy.length < 60) throw new Error('Nepodařilo se načíst hranice okresů.');
  const where = (lat, lon) => okresy.find(o => lat >= o.bb[0] && lat <= o.bb[2] && lon >= o.bb[1] && lon <= o.bb[3] && inside(lat, lon, o.edges));

  // 1b) obce a čtvrti velkých měst pro výběr domova (název, poloha, okres); při výpadku zůstanou minulé
  let obce = null;
  if (!MOCK) try {
    const els = await overpass(`[out:json][timeout:300];${CZ}node["place"~"^(city|town|village|suburb|quarter)$"]["name"](area.cz);out qt;`, 0, 4);
    obce = buildObce(els, where, okresy.map(o => o.name));
    console.log('Obcí a čtvrtí:', obce.n.length);
    if (obce.n.length < 3000) obce = null;
  } catch (e) { console.warn('Obce nestaženy:', e.message); }
  // 1c) přístřešky pro případ deště (bez zastávek MHD a přístřešků pro zvířata); ploché pole celých čísel šířka·1e4, délka·1e4
  let pristresky = null;
  if (!MOCK) try {
    const els = await overpass(`[out:json][timeout:300];${CZ}nwr["amenity"="shelter"](area.cz);out tags center qt;`, 0, 4);
    const BAD = /^(public_transport|field_shelter|changing_rooms|smoking_shelter|bicycle_parking|sun_shelter)$/;
    const seen = new Set(), flat = [];
    for (const e of els) { const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; if (la == null || BAD.test(e.tags?.shelter_type || '')) continue;
      const a = Math.round(la * 1e4), b = Math.round(lo * 1e4), k = Math.round(a / 5) + ',' + Math.round(b / 5); if (seen.has(k)) continue; seen.add(k); flat.push(a, b); }
    console.log('Přístřešků:', flat.length / 2);
    if (flat.length / 2 >= 2000) pristresky = flat;
  } catch (e) { console.warn('Přístřešky nestaženy:', e.message); }
  if (!pristresky) try { pristresky = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/places.json'), 'utf8')).pristresky || null; } catch (e) { }
  if (!obce) try { obce = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/places.json'), 'utf8')).obce || null; } catch (e) { }
  try { STAMPS = await loadStamps(); console.log('Známek ve feedu:', STAMPS.length); } catch (e) { console.warn('Feed známek nedostupný:', e.message); }
  // 2) místa: dotazy spojené do skupin (méně dotazů), dvě skupiny souběžně na různých serverech
  const byKey = new Map();
  let empty = 0;
  function take(els) {
    let added = 0;
    for (const e of els) {
      const t = e.tags || {}, b = e.bounds;
      const lat = e.lat ?? e.center?.lat ?? (b && (b.minlat + b.maxlat) / 2), lon = e.lon ?? e.center?.lon ?? (b && (b.minlon + b.maxlon) / 2);
      const size = b ? Math.round(dist(b.minlat, b.minlon, b.maxlat, b.maxlon) * 100) / 100 : 0;
      if (!t.name || lat == null) continue;
      const tags = classify(t);
      if (!tags.length) continue;
      if ((t.route === 'hiking' || t.route === 'foot') && size > 30) continue;
      if (t.boundary === 'protected_area' && /[Pp]řírodní park|[Cc]hráněná/.test(t.protection_title || '') && size > 40) continue; // obří území, střed nic neříká // dálkové trasy (stovky km) nejsou výlet na den
      const key = norm(t.name) + '|' + Math.round(lat * 100) + '|' + Math.round(lon * 100);
      const old = byKey.get(key);
      if (old) { tags.forEach(x => old.t.includes(x) || old.t.push(x)); continue; }
      const ok = where(lat, lon);
      if (!ok) continue;
      const d = DEF[tags[0]];
      byKey.set(key, {
        id: e.type[0] + e.id, n: niceName(t), lat: r4(lat), lon: r4(lon), t: tags, in: !re(t.name, /letní kino/i) && (!!d[0]) || t.indoor === 'yes' || t.covered === 'yes' || t.leisure === 'sports_centre' || t.leisure === 'indoor_play' || (t.amenity === 'cinema' && !re(t.name, /letní kino/i)) || t.leisure === 'bowling_alley' || /^(10pin|9pin|bowling)$/.test(t.sport || '') || /^(escape_game|laser_tag)$/.test(t.leisure || '') || t.tourism === 'gallery' || (t.leisure === 'ice_rink' && t.building != null), w: d[1], st: !!d[2], age: d[3], stay: d[4], m: d[5],
        pt: true, d: t.description || '', sez: null, dp: 0.3, ds: 1, ...osmExtra(t), size,
        climb: 0, mon: false, kraj: ok.kraj, okres: ok.name, zn: false, web: t.website || t['contact:website'] || t['contact:url'] || '', wiki: t.wikipedia || '', src: 'osm'
      });
      added++;
    }
    return added;
  }
  if (MOCK) {
    const M = JSON.parse(fs.readFileSync(MOCK, 'utf8'));
    SELECTORS.forEach((sel, i) => { let els = M.elements[i] || []; if ((process.env.MOCK_FAIL || '').split(',').includes(String(i))) { els = []; empty++; } const a = take(els); console.log(`${i + 1}/${SELECTORS.length} ${sel}: +${a}, celkem ${byKey.size}`); });
  } else {
    const groups = [];
    for (let i = 0; i < SELECTORS.length; i += GROUP) groups.push(SELECTORS.slice(i, i + GROUP));
    const queue = groups.map((g, i) => ({ g, i, n: 0 })), failed = [];
    let gdone = 0;
    async function worker(w) {
      while (queue.length) {
        const job = queue.shift();
        const q = `[out:json][timeout:900];${CZ}(${job.g.map(s => s + '(area.cz);').join('')});out tags bb;`;
        try {
          const els = await overpass(q, w);
          const a = take(els); gdone++;
          console.log(`skupina ${job.i + 1}/${groups.length}${job.n ? ' (znovu)' : ''}: ${els.length} prvků, +${a}, celkem ${byKey.size} (${Math.round((Date.now() - T0) / MIN)} min)`);
        } catch (e) {
          console.warn(`skupina ${job.i + 1} přeskočena: ${e.message}`);
          if (!job.n) failed.push({ ...job, n: 1 }); else empty += job.g.length;
        }
        await sleep(2000);
      }
    }
    await Promise.all([worker(0), worker(1)]);
    // neúspěšné skupiny zkusíme znovu po pauze (servery bývají přetížené jen chvíli)
    if (failed.length) {
      if (left() > 15 * MIN) { console.log(`Druhý pokus o ${failed.length} skupin za 2 minuty`); await sleep(120000); queue.push(...failed); await Promise.all([worker(0), worker(1)]); }
      else failed.forEach(j => empty += j.g.length);
    }
  }
  // 2b) zázemí v okolí: WC, hřiště, občerstvení (jen polohy, bez tagů)
  DEADLINE = Math.max(Date.now() + 12 * MIN, T0 + BUDGET * 0.82 * MIN);
  console.log(`Místa hotová za ${Math.round((Date.now() - T0) / MIN)} min`);
  await nearbyFacilities([...byKey.values()]);
  // 2b2) otevírací doba, vstupné a web ze stejnojmenných bodů v okolí (pokladna, vstup, muzeum v zámku)
  try { await ohFromNeighbors([...byKey.values()]); } catch (e) { console.warn('Doplnění ze sousedních bodů přeskočeno:', e.message); }
  // 2b3) úplný seznam míst pro „V okolí“ (bez filtru kvality); stahuje se souběžně s Wikidaty a fotkami, nejdéle 35 minut
  const vseEls = MOCK ? Promise.resolve({ els: JSON.parse(fs.readFileSync(MOCK, 'utf8')).vse || [], failed: new Set() })
    : Vse.download({ overpass, cz: CZ, deadline: Date.now() + 35 * MIN, sleep }).catch(e => { console.warn('Úplný seznam nestažen:', e.message); return null; });
  // 2c) Wikidata a Wikipedie: fotka, česká Wikipedie, známost podle návštěvnosti článku
  DEADLINE = Math.max(Date.now() + 10 * MIN, T0 + BUDGET * MIN);
  await wikiEnrich([...byKey.values()]);
  try { await wikiDesc([...byKey.values()]); } catch (e) { console.warn('Popisy z Wikipedie přeskočeny:', e.message); }
  const prev = loadPrev();
  if (!MOCK && (byKey.size < 500 || (empty > SELECTORS.length / 3 && !prev.length))) throw new Error(`Málo dat z OSM (${byKey.size} míst, ${empty} nedostupných dotazů), data neukládám.`);
  if (empty) console.warn(`Nedostupných dotazů i na druhý pokus: ${empty}. Chybějící druhy míst doplním z minulých dat.`);
  // ručně vybraná místa mají přednost; OSM duplikáty v okolí 600 m se stejným názvem vypustíme
  const osm = qualityFilter([...byKey.values()]).filter(p => !curated.some(c => dist(c.lat, c.lon, p.lat, p.lon) < 0.6 &&
    (norm(c.n).includes(norm(p.n)) || norm(p.n).includes(norm(c.n)) || c.t.some(x => p.t.includes(x)))));
  // když část dotazů nevyšla, vezmeme z minulých dat místa těch druhů, kterých je teď výrazně méně
  // (i když dotazy prošly, ale míst vyšlo výrazně méně: výpadek části serveru, Wikidat nebo zázemí)
  const shortRun = prev.length && osm.length + curated.length < prev.length * 0.92;
  if ((empty || shortRun) && prev.length) {
    const cnt = a => { const c = {}; a.forEach(p => p.t.forEach(k => c[k] = (c[k] || 0) + 1)); return c; };
    const oc = cnt(prev.filter(p => !p.src || p.src === 'osm')), nc = cnt(osm);
    const low = new Set(Object.keys(oc).filter(k => (nc[k] || 0) < oc[k] * 0.85));
    const have = new Set(osm.map(p => p.id));
    const back = prev.filter(p => (!p.src || p.src === 'osm') && !have.has(p.id) && p.t.some(k => low.has(k)))
      .map(p => ({ ...p, pt: p.pt ?? true, d: p.d ?? '', sez: p.sez ?? null, dp: 'dp' in p ? p.dp : 0.3, ds: p.ds ?? 1, price: p.price ?? null, fac: p.fac ?? '', climb: p.climb ?? 0, mon: p.mon ?? false, zn: false, web: p.web ?? '', wiki: p.wiki ?? '', src: 'osm' }));
    console.log(`Doplněno z minulých dat: ${back.length} míst (${[...low].join(', ')})`);
    osm.push(...back);
  }
  const places = [...curated, ...osm];
  // 3) turistické známky (turisticke-znamky.cz, veřejný XML feed): přiřadit k místům, chybějící přidat
  try { addStamps(places, where); } catch (e) { console.warn('Známky přeskočeny:', e.message); }
  // 3b) otevírací doba a vstupné z oficiálních webů míst (strojově čitelné údaje schema.org), s pamětí na 60 dní
  try { await webSchema(places); } catch (e) { console.warn('Údaje z webů přeskočeny:', e.message); }
  // 4) fotky z Wikimedia Commons podle polohy u míst bez fotky + autor a licence všech fotek
  try { await commonsPhotos(places); } catch (e) { console.warn('Fotky z Commons přeskočeny:', e.message); }
  const counts = {};
  places.forEach(p => p.t.forEach(k => counts[k] = (counts[k] || 0) + 1));
  const nOkresy = new Set(places.map(p => p.okres)).size;
  const out = { ...(obce ? { obce } : {}), ...(pristresky ? { pristresky } : {}), meta: { generated: new Date().toISOString().slice(0, 10), total: places.length, curated: curated.length, okresy: nOkresy, counts, v: 2, source: '© přispěvatelé OpenStreetMap (ODbL), Wikidata, Wikipedie (CC BY-SA), turisticke-znamky.cz a ručně vybraná místa' }, places: places.map(compact) };
  const vseRaw = await vseEls;
  // pojistka: když nová data vyjdou výrazně menší než minulá, něco se pokazilo a necháme minulá
  const prevN = prev.length;
  if (!MOCK && prevN && places.length < prevN * 0.85) {
    summary([`### ⚠️ Data neuložena`, `Nově jen ${places.length} míst, minule ${prevN}. Necháváme minulá data, další pokus proběhne automaticky za týden.`]);
    process.exitCode = 1; return;
  }
  try { const m = vseRaw && Vse.save(path.join(ROOT, 'data/vse'), vseRaw, { classify, where, places, norm, dist, niceName }, out.meta.generated); if (m) out.meta.vse = m; }
  catch (e) { console.warn('Úplný seznam neuložen:', e.message); }
  if (!out.meta.vse) try { const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/places.json'), 'utf8')).meta.vse; if (m) out.meta.vse = m; } catch (e) { }
  // workflow ukládá jen vyjmenované soubory, složku s úplným seznamem proto k uložení přidáme tady
  if (process.env.GITHUB_ACTIONS && out.meta.vse) try { execFileSync('git', ['add', 'data/vse'], { cwd: ROOT }); } catch (e) { console.warn('data/vse nejde přidat do gitu:', e.message); }
  fs.writeFileSync(path.join(ROOT, 'data/places.json'), JSON.stringify(out));
  if (!MOCK || process.env.PVC_WRITE) fs.writeFileSync(PVF, JSON.stringify({ v: 1, pv: PVC, ds: WDC }));
  summary([`### ✅ Hotovo: ${places.length} míst`, `V úplném seznamu dalších ${out.meta.vse ? out.meta.vse.total : 0} · minule ${prevN || '?'} · za ${Math.round((Date.now() - T0) / MIN)} min` + (empty ? ` · ${empty} dotazů nevyšlo, chybějící druhy doplněny z minulých dat` : '') + (!vseRaw || vseRaw.failed.size ? ` · v úplném seznamu se nestáhlo: ${vseRaw ? [...vseRaw.failed].join(', ') : 'nic'}` : '')]);
}
// obce: [název, šířka, délka, index okresu]; čtvrti jen ve velkých městech jako „Praha – Chodov“
function buildObce(els, where, names) {
  const CITY = { 'Praha': 'Praha', 'Brno-město': 'Brno', 'Ostrava-město': 'Ostrava', 'Plzeň-město': 'Plzeň' };
  const ix = new Map(names.map((n, i) => [n, i])), rows = [], seen = new Map();
  for (const e of els) {
    if (e.type !== 'node' || !e.tags || !e.tags.name) continue;
    const o = where(e.lat, e.lon); if (!o) continue;
    let n = String(e.tags.name).trim(); const pl = e.tags.place;
    if (pl === 'suburb' || pl === 'quarter') { const c = CITY[o.name]; if (!c) continue; if (!n.startsWith(c)) n = c + ' – ' + n; }
    const key = n + '|' + o.name, lat = +e.lat.toFixed(4), lon = +e.lon.toFixed(4);
    const was = seen.get(key); if (was && dist(was[1], was[2], lat, lon) < 3) continue;
    const r = [n, lat, lon, ix.get(o.name)]; seen.set(key, r); rows.push(r);
  }
  rows.sort((a, b) => a[0].localeCompare(b[0], 'cs'));
  return { ok: names, n: rows };
}
function stampTags(n) {
  const x = n.toLowerCase();
  const m = [[/zříceni/, 'zriceniny'], [/hrad/, 'hrady'], [/zámek|zámeck/, 'zamky'], [/rozhledn/, 'rozhledny'], [/vyhlídk/, 'vyhlidky'], [/jeskyn/, 'jeskyne'],
    [/klášter|kostel|kaple|poutní|bazilik|katedrál/, 'kostely'], [/muzeum|expozic|galeri/, 'muzea'], [/pivovar/, 'pivovary'], [/zoo|zoopark/, 'zoo'],
    [/skanzen/, 'skanzeny'], [/vodopád/, 'vodopady'], [/lanov/, 'lanovky'], [/důl|doly|štola|hornick/, 'technika'], [/rybník|přehrad|jezero|nádrž/, 'voda'],
    [/naučná stezka/, 'naucne'], [/skal/, 'skaly'], [/vrch|hora|kopec|chata/, 'vrcholy'], [/stezka/, 'naucne'], [/park/, 'lesy']];
  for (const [re2, k] of m) if (re2.test(x)) return [k];
  return ['mesta'];
}
const unx = s => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (s, t) => { const m = s.match(new RegExp('<' + t + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + t + '>')); return m ? unx(m[1]) : null; };
function parseStamps(xml) {
  const out = [];
  for (const m of xml.matchAll(/<tourist_stamp\b[^>]*>([\s\S]*?)<\/tourist_stamp>/g)) {
    const b = m[1].replace(/<salespoints\b[\s\S]*?<\/salespoints>/, '').replace(/<description\b[\s\S]*?<\/description>/, '');
    const code = tag(b, 'code') || '', num = parseInt(tag(b, 'number') || code.replace(/\D/g, ''), 10);
    const cb = (b.match(/<country\b([^>]*)>([\s\S]*?)<\/country>/) || ['', '', '']);
    const country = (cb[1] + ' ' + cb[2]).match(/\bCZ\b|Česk/) ? 'CZ' : /^CZ/i.test(code) ? 'CZ' : 'X';
    const lb = tag(b, 'location') || '', lat = parseFloat(tag(lb, 'latitude')), lon = parseFloat(tag(lb, 'longitude'));
    const links = tag(b, 'links') || '';
    out.push({ num, name: tag(b, 'name'), country, lat, lon, url: tag(links, 'detail') || '' });
  }
  return out;
}
let STAMPS = null;
async function loadStamps() {
  if (MOCK) { const j = JSON.parse(fs.readFileSync(MOCK, 'utf8')); return j.stamps ? parseStamps(j.stamps) : []; }
  const r = await fetch('https://turisticke-znamky.cz/api/feeds/tourist-stamps.xml', { headers: { 'User-Agent': 'kam-dnes-planovac/1.0 (rodinny projekt; github actions)' } });
  if (!r.ok) throw new Error('feed ' + r.status);
  return parseStamps(await r.text());
}
function addStamps(places, where) {
  if (!STAMPS) return;
  const cz = STAMPS.filter(s => s.country === 'CZ' && isFinite(s.lat) && isFinite(s.lon) && s.num > 0);
  let matched = 0, added = 0;
  for (const st of cz) {
    const words = norm(st.name).split(' ').filter(w => w.length >= 4);
    let best = null, bd = 1e9;
    for (const p of places) {
      if (Math.abs(p.lat - st.lat) > 0.01 || Math.abs(p.lon - st.lon) > 0.015) continue;
      const d = dist(p.lat, p.lon, st.lat, st.lon), q = norm(p.n);
      const ok = d < 0.15 || (d < 0.5 && words.some(w => q.includes(w.slice(0, 5))));
      if (ok && d < bd) { bd = d; best = p; }
    }
    if (best && best.znum == null) { best.zn = true; best.znum = st.num; matched++; continue; }
    if (best) continue;
    const o = where(st.lat, st.lon);
    if (!o) continue;
    const t = stampTags(st.name), d = DEF[t[0]];
    places.push({ id: 'tz' + st.num, n: st.name, lat: r4(st.lat), lon: r4(st.lon), t, in: !!d[0], w: d[1], st: !!d[2], age: d[3], stay: d[4], m: d[5],
      pt: true, d: '', sez: null, dp: 0.3, ds: 1, price: null, fac: '', climb: 0, mon: false, kraj: o.kraj, okres: o.name, zn: true, znum: st.num,
      web: st.url, wiki: '', src: 'tz' });
    added++;
  }
  console.log(`Známky: ${cz.length} českých, přiřazeno k místům ${matched}, přidáno nových ${added}`);
}

const UA = { 'User-Agent': 'kam-dnes-planovac/1.0 (https://github.com/dawiidjoo/kam-dnes; rodinny projekt)' };
// hezčí název: „Městská památková rezervace Telč“ → „Telč – historické centrum“
function loadPrev() {
  try { const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/places.json'), 'utf8')); return (j.places || []).filter(p => p.t && p.lat != null); } catch (e) { return []; }
}
function niceName(t) {
  const n = String(t.name).trim(), m = n.match(/^(Městská|Vesnická) památková (?:rezervace|zóna)\s+(.+)$/i);
  if (m) return m[2] + (/^Vesn/i.test(m[1]) ? ' – lidová architektura' : ' – historické centrum');
  return n;
}
// údaje přímo z OSM: otevírací doba, vstupné, zázemí, fotka
function osmExtra(t) {
  const x = {};
  const oh = String(t.opening_hours || '').trim();
  if (oh && oh.length <= 160) x.oh = oh;
  if (t.fee === 'no') x.price = 0;
  else {
    const m = String(t.charge || t.fee || '').match(/(\d{2,4})\s*(Kč|CZK|,-)/i);
    const n = m ? +m[1] : NaN;
    if (n >= 10 && n <= 2000) x.price = Math.round(n * 3 / 10) * 10; // asi 2 dospělí a 2 děti za poloviční
    else { x.price = null; if (t.fee === 'yes') x.pf = 1; }
  }
  x.fac = (t.toilets === 'yes' ? 'w' : '') + (t.changing_table === 'yes' ? 'b' : '') + (/^(yes|leashed|outside)$/.test(t.dog || '') ? 'd' : '') + (/^(yes|designated)$/.test(t.wheelchair || '') ? 'k' : '');
  // co tam podle OSM prokazatelně není; appka pak řekne „není“ místo „nevíme“
  const no = (t.toilets === 'no' ? 'w' : '') + (t.changing_table === 'no' ? 'b' : '') + (t.dog === 'no' ? 'd' : '') + (t.wheelchair === 'no' ? 'k' : '');
  if (no) x.no = no;
  const im = String(t.wikimedia_commons || t.image || '');
  const f = im.match(/^File:(.+)$/i) || im.match(/commons\.wikimedia\.org\/wiki\/File:([^?#]+)/i);
  if (f) x.img = decodeURIComponent(f[1]).replace(/_/g, ' ');
  if (/^Q\d+$/.test(t.wikidata || '')) x.wd = t.wikidata;
  return x;
}
// --- otevírací doba a vstupné ze sousedních bodů OSM ---
// U zámků a hradů bývá otevírací doba a vstupné zapsané u pokladny, vstupu nebo „muzea“ uvnitř, ne u budovy.
// Bereme body se stejným výrazným slovem v názvu do 600 m.
const OHGEN = new Set('statni zamek zamecek hrad hradek zricenina tvrz muzeum muzea galerie pokladna vstup vstupni brana areal prohlidka prohlidky okruh expozice navstevnicke centrum infocentrum informacni rozhledna vez kostel klaster zahrada park zoo zoologicka a v na u pod nad s se z ze do pro the of'.split(' '));
const ohWords = n => norm(n).split(' ').filter(w => w.length >= 4 && !OHGEN.has(w));
function ohMatch(a, b) {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y || x.includes(y) || y.includes(x)) return true;
  const A = ohWords(a), B = new Set(ohWords(b));
  return A.some(w => B.has(w));
}
async function ohFromNeighbors(places) {
  const sel = ['nwr["name"]["opening_hours"]["tourism"]', 'nwr["name"]["opening_hours"]["historic"]', 'nwr["name"]["opening_hours"]["leisure"]',
    'nwr["name"]["opening_hours"]["amenity"~"^(theatre|arts_centre|planetarium|ranger_station|ticket_validator)$"]', 'nwr["name"]["opening_hours"]["shop"="ticket"]',
    'nwr["name"]["fee"]["tourism"]', 'nwr["name"]["charge"]["tourism"]', 'nwr["name"]["fee"]["historic"]', 'nwr["name"]["charge"]["historic"]'];
  let els;
  if (MOCK) els = JSON.parse(fs.readFileSync(MOCK, 'utf8')).ohn || [];
  else els = await overpass(`[out:json][timeout:600];${CZ}(${sel.map(x => x + '(area.cz);').join('')});out tags center qt;`, 0);
  const grid = new Map(), k = (a, b) => Math.floor(a * 100) + ':' + Math.floor(b * 100);
  for (const e of els) {
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon, t = e.tags || {};
    if (lat == null || !t.name) continue;
    const key = k(lat, lon); (grid.get(key) || grid.set(key, []).get(key)).push({ id: e.type[0] + e.id, lat, lon, t });
  }
  let nOh = 0, nPr = 0, nWeb = 0;
  for (const p of places) {
    if (p.src !== 'osm') continue;
    const needOh = !p.oh, needPr = p.price == null && !p.pf, needWeb = !p.web;
    if (!needOh && !needPr && !needWeb) continue;
    let best = null, bd = 0.6;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of grid.get(k(p.lat + i / 100, p.lon + j / 100)) || []) {
      if (c.id === p.id) continue;
      const d = dist(p.lat, p.lon, c.lat, c.lon);
      if (d < bd && ohMatch(p.n, c.t.name)) { best = c; bd = d; }
    }
    if (!best) continue;
    const x = osmExtra(best.t);
    if (needOh && x.oh) { p.oh = x.oh; nOh++; }
    if (needPr && (x.price != null || x.pf)) { if (x.price != null) p.price = x.price; if (x.pf) p.pf = 1; nPr++; }
    const w = best.t.website || best.t['contact:website'] || best.t.url;
    if (needWeb && w) { p.web = w; nWeb++; }
  }
  console.log(`Sousední body (${els.length}): otevírací doba +${nOh}, vstupné +${nPr}, web +${nWeb}`);
}

// --- otevírací doba a vstupné z oficiálních webů (schema.org v JSON-LD) ---
// Čte jen úvodní stránku webu, který je u místa uvedený, respektuje robots.txt, max. 15 min a 6 souběžně.
const WCF = path.join(ROOT, 'data/web-cache.json');
const WEB_MIN = +process.env.WEB_MIN || 15;
const DAYS = { monday: 'Mo', tuesday: 'Tu', wednesday: 'We', thursday: 'Th', friday: 'Fr', saturday: 'Sa', sunday: 'Su', publicholidays: 'PH' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DORD = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
function ldObjects(html) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); out.push(o); if (o['@graph']) walk(o['@graph']); for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v); };
      walk(JSON.parse(m[1].trim()));
    } catch (_) {}
  }
  return out;
}
const hhmm = s => { const m = String(s || '').match(/^(\d{1,2}):(\d\d)/); return m ? m[1].padStart(2, '0') + ':' + m[2] : null; };
function dayRange(ds) {
  const idx = [...new Set(ds)].map(d => DORD.indexOf(d)).filter(i => i >= 0).sort((a, b) => a - b);
  const parts = []; let a = null, b = null;
  for (const i of idx) { if (a == null) { a = b = i; } else if (i === b + 1) b = i; else { parts.push(a === b ? DORD[a] : DORD[a] + '-' + DORD[b]); a = b = i; } }
  if (a != null) parts.push(a === b ? DORD[a] : DORD[a] + '-' + DORD[b]);
  return parts.join(',');
}
function specToOh(specs) {
  const rules = new Map(); // "sezóna|čas" -> dny
  for (const s of [].concat(specs)) {
    if (!s || typeof s !== 'object') continue;
    const o = hhmm(s.opens), c = hhmm(s.closes);
    const days = [].concat(s.dayOfWeek || []).map(d => DAYS[String(d['@id'] || d).replace(/^.*[/#]/, '').toLowerCase()]).filter(Boolean);
    if (!o || !c || !days.length || (o === '00:00' && c === '00:00')) continue;
    let season = '';
    const f = String(s.validFrom || ''), t = String(s.validThrough || '');
    if (/^\d{4}-\d\d/.test(f) && /^\d{4}-\d\d/.test(t)) { const a = +f.slice(5, 7) - 1, b = +t.slice(5, 7) - 1; if (!(a === 0 && b === 11)) season = MON[a] + (a !== b ? '-' + MON[b] : '') + ' '; }
    const key = season + '|' + o + '-' + c;
    rules.set(key, [...(rules.get(key) || []), ...days]);
  }
  const out = [...rules].map(([k, ds]) => { const [season, tm] = k.split('|'); return season + dayRange(ds) + ' ' + tm; });
  const oh = out.join('; ');
  return oh && oh.length <= 160 ? oh : null;
}
function schemaFacts(html) {
  const r = {};
  for (const o of ldObjects(html)) {
    if (!r.oh && o.openingHoursSpecification) r.oh = specToOh(o.openingHoursSpecification);
    if (!r.oh && o.openingHours) { const s = [].concat(o.openingHours).filter(x => /^[A-Za-z, -]+ \d{1,2}:\d\d-\d{1,2}:\d\d$/.test(String(x).trim())).join('; '); if (s && s.length <= 160) r.oh = s; }
    if (o.isAccessibleForFree === true || o.isAccessibleForFree === 'true') r.price = 0;
    if (r.price == null) {
      const offers = [].concat(o.offers || []).flatMap(x => [x, ...[].concat(x.offers || [])]);
      const ps = offers.filter(x => x && (!x.priceCurrency || /CZK|Kč/i.test(x.priceCurrency))).map(x => parseFloat(String(x.price ?? x.lowPrice ?? '').replace(',', '.'))).filter(n => n >= 10 && n <= 2000);
      if (ps.length) r.price = Math.round(Math.max(...ps) * 3 / 10) * 10; // asi 2 dospělí a 2 děti za poloviční
    }
  }
  return r;
}
async function webGet(url, ms = 10000) {
  const r = await fetch(url, { headers: { ...UA, Accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const t = await r.text();
  return t.slice(0, 600000);
}
const ROBOTS = new Map();
async function robotsOk(u) {
  const o = u.origin;
  if (!ROBOTS.has(o)) ROBOTS.set(o, webGet(o + '/robots.txt', 6000).then(t => {
    let mine = false, block = false;
    for (const line of t.split(/\r?\n/)) { const [k, ...v] = line.split(':'); const key = k.trim().toLowerCase(), val = v.join(':').trim();
      if (key === 'user-agent') mine = val === '*' || /kam-dnes/i.test(val); else if (mine && key === 'disallow' && val === '/') block = true; }
    return !block;
  }).catch(() => true));
  return ROBOTS.get(o);
}
async function webSchema(places) {
  if (MOCK && !process.env.WEB_MOCK) return;
  let C = {}; try { C = JSON.parse(fs.readFileSync(WCF, 'utf8')); } catch (_) {}
  const now = Date.now(), TTL = 60 * 864e5, end = now + WEB_MIN * MIN;
  const want = places.filter(p => p.web && /^https?:\/\//i.test(p.web) && (!p.oh || (p.price == null && !p.pf)))
    .sort((a, b) => (b.src === 'curated') - (a.src === 'curated') || (b.pv || 0) - (a.pv || 0));
  let fetched = 0, fromCache = 0, gotOh = 0, gotPr = 0, errs = 0;
  const apply = (p, f) => { if (!f) return; if (!p.oh && f.oh) { p.oh = f.oh; gotOh++; } if (p.price == null && !p.pf && f.price != null) { p.price = f.price; gotPr++; } };
  const queue = [];
  for (const p of want) { const c = C[p.web]; if (c && now - c.t < TTL) { apply(p, c); fromCache++; } else queue.push(p); }
  async function worker() {
    while (queue.length && Date.now() < end) {
      const p = queue.shift();
      try {
        const u = new URL(p.web);
        if (!(await robotsOk(u))) { C[p.web] = { t: now, skip: 1 }; continue; }
        const f = schemaFacts(await webGet(u.href));
        C[p.web] = { t: now, ...(f.oh ? { oh: f.oh } : {}), ...(f.price != null ? { price: f.price } : {}) };
        apply(p, f); fetched++;
      } catch (e) { C[p.web] = { t: now - TTL + 7 * 864e5, err: 1 }; errs++; } // chyba: zkusit znovu za týden
      await sleep(300);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  for (const u of Object.keys(C)) if (now - C[u].t > 3 * TTL) delete C[u];
  fs.writeFileSync(WCF, JSON.stringify(C));
  console.log(`Weby míst: ${want.length} kandidátů, z paměti ${fromCache}, staženo ${fetched}, chyb ${errs}, zbylo na příště ${queue.length}; otevírací doba +${gotOh}, vstupné +${gotPr}`);
}

// zázemí do 400 m od místa (doplní ho tam, kde ho místo samo nemá) a vzdálenost k parkovišti a zastávce
async function nearbyFacilities(places) {
  const KINDS = [['w', 'nwr["amenity"="toilets"]'], ['h', 'nwr["leisure"="playground"]'], ['o', 'nwr["amenity"~"^(restaurant|cafe|fast_food|ice_cream|biergarten)$"]'],
    ['f', 'nwr["tourism"="picnic_site"]'], ['b', 'nwr["changing_table"="yes"]'], ['v', 'nwr["amenity"="drinking_water"]'], ['s', 'nwr["amenity"="shelter"]'],
    ['P', 'nwr["amenity"="parking"]["access"!~"private|customers"]'], ['T', 'nwr["public_transport"="platform"]']];
  const osm = places.filter(p => p.src === 'osm');
  const queue = [...KINDS];
  async function one([code, sel], w) {
    let els;
    try {
      if (MOCK) els = (JSON.parse(fs.readFileSync(MOCK, 'utf8')).fac || {})[code] || [];
      else { els = await overpass(`[out:json][timeout:600];${CZ}${sel}(area.cz);out skel center qt;`, w); await sleep(2000); }
    } catch (e) { console.warn('Zázemí', code, 'přeskočeno:', e.message); return; }
    const grid = new Map(), k = (a, b) => Math.floor(a * 100) + ':' + Math.floor(b * 100);
    for (const e of els) {
      const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
      if (lat == null) continue;
      const key = k(lat, lon); (grid.get(key) || grid.set(key, []).get(key)).push([lat, lon]);
    }
    // nejbližší bod v okruhu r km (mřížka 0,01°, tj. asi 1,1 × 0,7 km)
    const near = (p, r) => { let best = Infinity; const R = Math.ceil(r / 0.7); for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (const [a, b] of grid.get(k(p.lat + i / 100, p.lon + j / 100)) || []) { const d = dist(p.lat, p.lon, a, b); if (d < best) best = d; } return best; };
    let n = 0;
    if (code === 'P') {
      if (els.length < 1000 && !MOCK) return;
      for (const p of osm) { if (p.dp == null) continue; const d = near(p, 1); if (d < 1) { p.dp = Math.max(0.1, Math.round(d * 1.3 * 10) / 10); n++; } }
    } else if (code === 'T') {
      if (els.length < 1000 && !MOCK) return;
      for (const p of osm) { const d = near(p, 2.5); if (d < 2.5) { p.ds = Math.max(0.1, Math.round(d * 1.3 * 10) / 10); n++; } else p.pt = false; }
    } else {
      for (const p of places) { if (p.fac.includes(code)) continue; if (near(p, 0.4) < 0.4) { p.fac += code; n++; } }
    }
    console.log(`Zázemí ${code}: ${els.length} bodů v ČR, doplněno u ${n} míst`);
  }
  async function worker(w) { while (queue.length && left() > 2 * MIN) await one(queue.shift(), w); }
  await Promise.all([worker(0), worker(1)]);
}
// Wikidata (fotka P18, počet jazykových verzí, článek na cs.wikipedii) a návštěvnost článků
async function wikiEnrich(places) {
  if (MOCK) { const j = JSON.parse(fs.readFileSync(MOCK, 'utf8')); for (const p of places) Object.assign(p, (j.wiki || {})[p.wd] || {}); return; }
  const withWd = places.filter(p => p.wd), byWd = new Map();
  withWd.forEach(p => (byWd.get(p.wd) || byWd.set(p.wd, []).get(p.wd)).push(p));
  const ids = [...byWd.keys()];
  let ok = 0;
  for (let i = 0; i < ids.length && left() > 2 * MIN; i += 250) {
    // P856 oficiální web, P1174 návštěvnost za rok (jen pro odhad známosti, do appky se neukládá)
    const q = `SELECT ?item ?img ?sl ?cs ?web ?vis WHERE { VALUES ?item { ${ids.slice(i, i + 250).map(x => 'wd:' + x).join(' ')} }
      OPTIONAL { ?item wdt:P18 ?img } OPTIONAL { ?item wikibase:sitelinks ?sl }
      OPTIONAL { ?item wdt:P856 ?web } OPTIONAL { ?item wdt:P1174 ?vis }
      OPTIONAL { ?cs schema:about ?item; schema:isPartOf <https://cs.wikipedia.org/> } }`;
    for (let a = 0; a < 3; a++) {
      try {
        const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json' }, body: 'query=' + encodeURIComponent(q) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        for (const b of j.results.bindings) {
          const id = b.item.value.split('/').pop();
          for (const p of byWd.get(id) || []) {
            if (b.img && !p.img) p.img = decodeURIComponent(b.img.value.split('/').pop()).replace(/_/g, ' ');
            if (b.sl) p.sl = +b.sl.value;
            if (b.cs && !p.wiki) p.wiki = 'cs:' + decodeURIComponent(b.cs.value.split('/wiki/').pop()).replace(/_/g, ' ');
            if (b.web && !p.web && /^https?:\/\//.test(b.web.value)) p.web = b.web.value;
            const v = b.vis && Math.round(+b.vis.value);
            if (v > 0 && v < 1e8 && v > (p.vis || 0)) p.vis = v;
          }
        }
        ok++; break;
      } catch (e) { console.warn('Wikidata', i, e.message); await sleep(5000 * (a + 1)); }
    }
    await sleep(1000);
  }
  console.log(`Wikidata: ${ids.length} položek, úspěšných dávek ${ok}, s fotkou ${places.filter(p => p.img).length}, s návštěvností ${places.filter(p => p.vis).length}`);
  // návštěvnost článků na cs.wikipedii za posledních 12 měsíců (průměr za měsíc)
  // paměť z minulých běhů: návštěvnost se mění pomalu, ptáme se jen na nové články a na ty starší než 3 měsíce
  const csAll = places.filter(p => /^cs:/.test(p.wiki || ''));
  const mon = new Date().toISOString().slice(0, 7), age = m => { const [y, x] = String(m).split('-').map(Number); const [Y, X] = mon.split('-').map(Number); return (Y - y) * 12 + (X - x); };
  const cs = csAll.filter(p => { const c = PVC[p.wiki]; return !c || age(c[1]) >= 3; }).map(p => [p, PVC[p.wiki] ? age(PVC[p.wiki][1]) : 999]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
  console.log(`Wikipedie: ${csAll.length} článků, z paměti ${csAll.length - cs.length}, ke stažení ${cs.length}`);
  const now = new Date(), end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)), start = new Date(Date.UTC(end.getUTCFullYear() - 1, end.getUTCMonth(), 1));
  const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '') + '00';
  let done = 0, fail = 0, idx = 0;
  const errs = {};
  async function worker() {
    while (idx < cs.length && left() > 2 * MIN) {
      const p = cs[idx++], title = encodeURIComponent(p.wiki.slice(3).replace(/ /g, '_'));
      for (let a = 0; a < 4; a++) {
        try {
          const r = await fetch(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/cs.wikipedia.org/all-access/user/${title}/monthly/${ymd(start)}/${ymd(end)}`, { headers: { ...UA, 'Api-User-Agent': UA['User-Agent'] } });
          if (r.status === 404) { p.pv = 0; PVC[p.wiki] = [0, mon]; done++; break; }
          if (r.status === 429 || r.status >= 500) { errs[r.status] = (errs[r.status] || 0) + 1; await sleep(5000 * (a + 1)); continue; }
          if (!r.ok) { errs[r.status] = (errs[r.status] || 0) + 1; fail++; break; }
          const it = (await r.json()).items || [];
          p.pv = it.length ? Math.round(it.reduce((x, y) => x + y.views, 0) / 12) : 0; PVC[p.wiki] = [p.pv, mon]; done++; break;
        } catch (e) { errs[e.message] = (errs[e.message] || 0) + 1; await sleep(3000); if (a === 3) fail++; }
      }
      await sleep(100);
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
  for (const p of csAll) if (p.pv == null && PVC[p.wiki]) p.pv = PVC[p.wiki][0];
  fail = csAll.filter(p => p.pv == null).length;
  if (Object.keys(errs).length) console.log('Wikipedie, odpovědi s chybou:', JSON.stringify(errs));
  console.log(`Návštěvnost Wikipedie: ${done} článků, chyb ${fail}`);
  PV_OK = csAll.length - fail > csAll.length * 0.7;
}
// krátký popis z úvodu článku na cs.wikipedii (CC BY-SA, appka uvádí zdroj); paměť v data/wiki-cache.json, obnova po půl roce
function wikiClean(t) {
  let x = String(t || '').replace(/\s*\([^()]*\)/g, '').replace(/\s*\[[^\]]*\]/g, '').replace(/\s+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
  if (x.length < 40) return '';
  if (x.length > 280) { const c = x.slice(0, 280), e = Math.max(c.lastIndexOf('. '), c.lastIndexOf('.')); x = e > 80 ? c.slice(0, e + 1) : c.replace(/\s+\S*$/, '') + '…'; }
  return x;
}
async function wikiDesc(places) {
  const mon = new Date().toISOString().slice(0, 7), old = m => { const [y, x] = String(m).split('-').map(Number); const [Y, X] = mon.split('-').map(Number); return (Y - y) * 12 + (X - x) >= 6; };
  const need = places.filter(p => /^cs:/.test(p.wiki || '') && !p.d);
  const ask = [...new Set(need.map(p => p.wiki.slice(3)))].filter(t => !WDC[t] || old(WDC[t][1]));
  console.log(`Popisy z Wikipedie: ${need.length} míst bez popisu, z paměti ${need.length - need.filter(p => ask.includes(p.wiki.slice(3))).length}, ke stažení ${ask.length}`);
  let got = 0, fail = 0;
  if (!MOCK || process.env.WIKI_MOCK) for (let i = 0; i < ask.length && left() > 2 * MIN; i += 20) {
    const part = ask.slice(i, i + 20);
    for (let a = 0; a < 3; a++) {
      try {
        const u = (process.env.WIKI_MOCK || 'https://cs.wikipedia.org') + '/w/api.php?action=query&format=json&formatversion=2&prop=extracts&exintro=1&explaintext=1&exsentences=3&exlimit=20&redirects=1&titles=' + encodeURIComponent(part.join('|'));
        const r = await fetch(u, { headers: { ...UA, 'Api-User-Agent': UA['User-Agent'] } });
        if (r.status === 429 || r.status >= 500) { await sleep(5000 * (a + 1)); continue; }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = (await r.json()).query || {}, back = {};
        for (const x of [...(j.normalized || []), ...(j.redirects || [])]) back[x.to] = [...(back[x.to] || []), x.from, ...(back[x.from] || [])];
        for (const pg of j.pages || []) {
          const txt = pg.missing ? '' : wikiClean(pg.extract);
          for (const t of [pg.title, ...(back[pg.title] || [])]) if (part.includes(t)) { WDC[t] = [txt, mon]; got++; }
        }
        break;
      } catch (e) { if (a === 2) fail++; await sleep(3000); }
    }
    await sleep(300);
  }
  let n = 0;
  for (const p of need) { const c = WDC[p.wiki.slice(3)]; if (c && c[0]) { p.d = c[0]; p.dw = true; n++; } }
  console.log(`Popisy z Wikipedie: staženo ${got}, chybných dávek ${fail}, doplněno u ${n} míst`);
}
let PV_OK = false;
const PVF = path.join(ROOT, 'data/wiki-cache.json');
let PVC = {};
let WDC = {};
try { const c = JSON.parse(fs.readFileSync(PVF, 'utf8')); PVC = c.pv || {}; WDC = c.ds || {}; } catch (e) { /* první běh */ }
// známost (2 davy, 1 známé, 0 klid) a kvalita záznamu (0–3)
function rate(p) {
  const pv = p.pv || 0, sl = p.sl || 0;
  const vis = p.vis || 0;
  p.f = pv >= 4000 || sl >= 30 || vis >= 100000 ? 2 : pv >= 300 || sl >= 8 || vis >= 20000 ? 1 : 0;
  p.q = (p.img ? 1 : 0) + (pv >= 100 || (p.wiki && !PV_OK) ? 1 : 0) + (p.d || p.web || p.oh ? 1 : 0);
}
// méně kvalitní přírodní místa (bezejmenné rybníčky, drobné rezervace, kopečky) vypustíme
// jen obecný název („Rybník“, „Vyhlídka“, „Dětské hřiště“) bez Wikipedie či známky: není to tip na výlet
const GENERIC = /^(velký |malý |horní |dolní |nový |starý )?(rybník|rybníček|nádrž|tůň|vyhlídka|rozhledna|lom|pramen|studánka|studna|lípa|dub|buk|strom|kaple|kaplička|kříž|pomník|socha|boží muka|hřiště|dětské hřiště|park|lesopark|koupaliště|cukrárna|restaurace|hospoda|pivnice|kavárna|vinárna|zmrzlina|potok)( \d+| [ivx]+)?$/i;
const NATURE = new Set(['voda', 'lesy', 'vrcholy', 'skaly']);
function qualityFilter(places) {
  places.forEach(rate);
  if (!PV_OK && !MOCK) { console.warn('Bez návštěvnosti Wikipedie, filtr kvality přeskočen'); return places; }
  const MIN = { voda: 0.8, lesy: 1.5, vrcholy: Infinity, skaly: 0.6 };
  const out = places.filter(p => {
    if (!p.zn && !p.wiki && GENERIC.test(String(p.n).trim())) return false;
    if (p.t.every(k => k === 'pamatniky')) return !!(p.zn || p.wiki || (p.sl || 0) >= 8 || (p.pv || 0) >= 300);
    if (!p.t.every(k => NATURE.has(k)) || p.zn) return true;
    if (p.img || (p.pv || 0) >= 40 || (p.sl || 0) >= 3) return true;
    return p.t.some(k => (p.size || 0) >= MIN[k]);
  });
  console.log(`Filtr kvality: vypuštěno ${places.length - out.length} málo zajímavých míst`);
  return out;
}
// menší soubor: vynechá hodnoty, které appka doplní sama
const DROP = { pt: true, d: '', sez: null, dp: 0.3, ds: 1, price: null, fac: '', climb: 0, mon: false, zn: false, web: '', wiki: '', src: 'osm' };
// fotka z Wikimedia Commons: cesta „a/ab/Soubor.jpg“ (podle MD5 názvu), aby šel načíst náhled
function imgPath(name) {
  const f = String(name).trim().replace(/ /g, '_');
  if (!/\.(jpe?g|png|webp|gif)$/i.test(f)) return undefined;
  const h = crypto.createHash('md5').update(f, 'utf8').digest('hex');
  return h[0] + '/' + h.slice(0, 2) + '/' + f;
}
function compact(p) {
  if (p.img && !/^[0-9a-f]\/[0-9a-f]{2}\//.test(p.img)) p.img = imgPath(p.img);
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    if (['wd', 'sl', 'pv', 'vis', 'size'].includes(k) && p.src !== 'curated') continue;
    if (k in DROP && DROP[k] === v && p.src !== 'curated') continue;
    if (v === undefined) continue;
    o[k] = v;
  }
  return o;
}

// Fotky z Wikimedia Commons: u míst bez fotky hledá snímek vyfocený do 150 m, jehož název nebo kategorie odpovídá místu.
// Raději žádná fotka než fotka jiné stavby. Výsledky si pamatuje (data/foto-cache.json), takže každý běh doplní další místa.
// U všech fotek zjistí autora a licenci (pro appku data/foto-credits.json: id místa → [autor, licence], načte se až u fotky).
const FCF = path.join(ROOT, 'data/foto-cache.json'), FRF = path.join(ROOT, 'data/foto-credits.json');
const CAPI = 'https://commons.wikimedia.org/w/api.php';
const FGEN = new Set('zamek zamecek hrad hradek zricenina tvrz rozhledna vyhlidka vyhlidkova vez kostel kaple kaplicka klaster muzeum galerie zoo zoologicka zahrada park lesopark rybnik nadrz jezero potok reka vodopad vodopady jeskyne jeskyni skala skaly skalni mesto vrch hora kopec naucna stezka koupaliste aquapark bazen hriste detske farma obora hvezdarna planetarium pivovar minipivovar restaurace kavarna cukrarna statek mlyn namesti most socha pomnik pamatnik studanka pramen lip lipa dub strom svateho svate svaty sv panny marie nanebevzeti kriz cesky ceska ceske nad pod u na v ve a s se pri the of'.split(' '));
const fTok = n => norm(n).split(' ').filter(w => w.length >= 4 && !FGEN.has(w)).map(w => w.slice(0, Math.max(4, w.length - 2)));
const FBAD = /\b(map|mapa|plan|planek|logo|erb|coat of arms|znak|schema|tabule|informacni|info|panel|sign|cedule|nahrobek|interior|interier|detail|plaque|deska|svg)\b/;
// výběr fotky pro místo z výsledků hledání (samostatně testovatelné)
function pickPhoto(p, pages) {
  const tok = fTok(p.n);
  if (!tok.length) return null;
  let best = null, bs = -1;
  for (const g of pages) {
    const ii = (g.imageinfo || [])[0]; if (!ii) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime || '')) continue;
    if ((ii.width || 0) < 640 || (ii.height || 0) < 400) continue;
    const md = ii.extmetadata || {};
    const text = norm([g.title, ...(g.categories || []).map(c => c.title), md.ObjectName?.value || ''].join(' '));
    if (FBAD.test(text)) continue;
    // první výrazné slovo názvu (obvykle vlastní jméno místa) musí sedět, jinak je to nejspíš jiná stavba v téže obci
    if (!text.includes(tok[0])) continue;
    const hits = tok.filter(t => text.includes(t)).length;
    const d = (g.coordinates || [])[0]?.dist ?? 150;
    const sc = hits * 10 + (ii.width >= ii.height ? 3 : 0) + Math.min(ii.width, 4000) / 1000 - d / 50;
    if (sc > bs) { bs = sc; best = g; }
  }
  return best ? best.title.replace(/^File:/, '') : null;
}
const fCredit = (md, user) => {
  const strip = v => String(v || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
  const l = strip(md.LicenseShortName?.value).slice(0, 30), html = String(md.Artist?.value || '');
  // autor: přednost má znění, které si autor sám určil (Attribution); u zpráv místo jména bereme odkaz na uživatelskou stránku, u „vlastní dílo“ toho, kdo fotku nahrál
  const bad = v => !v || v.length > 80 || /^(admin|own work|own|vlastní|vlastní dílo|unknown|neznámý)(?!\p{L})/iu.test(v) || /would appreciate|no machine-readable/i.test(v);
  const link = /(?:User|Wikipedista|Wikipedistka|Uživatel):([^"&?#/<>|]+)/i.exec(html);
  let link1 = ''; try { link1 = link ? decodeURIComponent(link[1]).replace(/_/g, ' ').trim() : ''; } catch (e) { }
  const own = /own work|vlastní|^admin$/i.test(strip(html) + ' ' + strip(md.Credit?.value));
  const a = [strip(md.Attribution?.value), strip(html), link1, own ? user || '' : ''].find(v => !bad(v)) || '';
  return a || l ? [a, l] : null;
};
// název souboru i z už převedené cesty „a/ab/Soubor.jpg“
const fName = i => (/^[0-9a-f]\/[0-9a-f]{2}\//.test(i) ? i.slice(5) : i).replace(/_/g, ' ');
// stejné pravidlo jako v appce (credOk v js/katalog.js): licence musí být známá, autor taky, pokud nejde o volné dílo
const creditOk = c => !!(c && c[1] && (/^(CC0|Public domain|PD|Copyrighted free use|No restrictions)/i.test(c[1]) || (c[0] && !/^(admin|own work|own|vlastní|vlastní dílo|unknown|neznámý)(?!\p{L})/iu.test(c[0]) && !/would appreciate|no machine-readable/i.test(c[0]))));
async function capi(params) {
  // POST: seznam 50 dlouhých názvů s diakritikou se do adresy nevejde
  const body = new URLSearchParams({ format: 'json', formatversion: '2', maxlag: '5', ...params }).toString();
  for (let a = 0; a < 4; a++) {
    try {
      const r = await fetch(CAPI, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (r.status === 429 || r.status >= 500) { await sleep(4000 * (a + 1)); continue; }
      const j = await r.json();
      if (j.error?.code === 'maxlag') { await sleep(5000); continue; }
      return j;
    } catch (e) { await sleep(3000 * (a + 1)); }
  }
  throw new Error('Commons neodpovídá');
}
async function commonsPhotos(places) {
  if (MOCK) return;
  let FC = {}, CR = {};
  try { const j = JSON.parse(fs.readFileSync(FCF, 'utf8')); FC = j.f || {}; CR = j.c || {}; } catch (e) { }
  const mon = new Date().toISOString().slice(0, 7), age = m => { const [y, x] = String(m).split('-').map(Number); const [Y, X] = mon.split('-').map(Number); return (Y - y) * 12 + (X - x); };
  const stop = Date.now() + 25 * MIN; // nejvýš 25 minut za běh, zbytek příště
  const time = () => Date.now() < stop && left() > 3 * MIN;
  // a) místa bez fotky: z paměti, nebo nové hledání (prázdný výsledek zkusíme znovu po 6 měsících)
  let found = 0, asked = 0, fromCache = 0;
  const todo = [];
  for (const p of places) {
    if (p.img) continue;
    const c = FC[p.id];
    if (c && (c[0] || age(c[1]) < 6)) { if (c[0]) { p.img = c[0]; fromCache++; } continue; }
    if (fTok(p.n).length) todo.push(p);
  }
  let idx = 0;
  async function worker() {
    while (idx < todo.length && time()) {
      const p = todo[idx++];
      try {
        const j = await capi({ action: 'query', generator: 'geosearch', ggsnamespace: '6', ggscoord: p.lat + '|' + p.lon, ggsradius: '150', ggslimit: '30',
          prop: 'imageinfo|categories|coordinates', iiprop: 'mime|size|user|extmetadata', iiextmetadatafilter: 'Artist|Attribution|Credit|LicenseShortName|ObjectName', clshow: '!hidden', cllimit: 'max', codistancefrompoint: p.lat + '|' + p.lon });
        const pages = j.query?.pages || [];
        const f = pickPhoto(p, pages);
        FC[p.id] = [f, mon]; asked++;
        if (f) { p.img = f; found++; const g = pages.find(x => x.title === 'File:' + f); const cr = g && fCredit(g.imageinfo[0].extmetadata || {}, g.imageinfo[0].user); if (cr) CR[f] = cr; }
      } catch (e) { /* zkusí se příště */ }
      await sleep(150);
    }
  }
  await Promise.all([worker(), worker()]);
  console.log(`Fotky z Commons: ${fromCache} z paměti, hledáno ${asked} míst (z ${todo.length}), nově nalezeno ${found}`);
  // b) autor a licence fotek, které je ještě nemají (po 50 souborech)
  const need = [...new Set(places.filter(p => p.img && !creditOk(CR[fName(p.img)])).map(p => fName(p.img)))];
  let got = 0;
  for (let i = 0; i < need.length && left() > 3 * MIN; i += 50) {
    try {
      const j = await capi({ action: 'query', titles: need.slice(i, i + 50).map(f => 'File:' + f).join('|'), prop: 'imageinfo', iiprop: 'user|extmetadata', iiextmetadatafilter: 'Artist|Attribution|Credit|LicenseShortName', redirects: '1' });
      if (!j.query) console.warn('Autor a licence: dávka bez odpovědi', JSON.stringify(j.error || {}).slice(0, 200));
      // Commons názvy upravuje (velké písmeno, přesměrování); výsledek uložit i pod názvem, na který jsme se ptali
      const back = new Map(); for (const x of [...(j.query?.normalized || []), ...(j.query?.redirects || [])]) back.set(x.to, [...(back.get(x.to) || []), x.from]);
      const names = (t, d = 0) => [t, ...(d < 4 ? (back.get(t) || []).flatMap(x => names(x, d + 1)) : [])];
      for (const g of j.query?.pages || []) { const ii = (g.imageinfo || [])[0]; const cr = ii && fCredit(ii.extmetadata || {}, ii.user); if (cr) { for (const t of names(g.title)) CR[t.replace(/^File:/, '')] = cr; if (creditOk(cr)) got++; } }
    } catch (e) { console.warn('Autor a licence:', e.message); }
    await sleep(300);
  }
  console.log(`Autor a licence: doplněno ${got} fotek, celkem známo ${Object.keys(CR).length}`);
  fs.writeFileSync(FCF, JSON.stringify({ v: 1, f: FC, c: CR }));
  // pro appku: id místa → [autor, licence] (jen u míst, která fotku mají)
  const out = {};
  let hid = 0;
  for (const p of places) if (p.img) { const c = CR[fName(p.img)]; if (creditOk(c)) out[p.id] = c; else { delete p.img; hid++; } }
  console.log(`Fotky bez autora nebo licence vynechány: ${hid}`);
  fs.writeFileSync(FRF, JSON.stringify({ v: 1, m: out }));
}

main().catch(e => { console.error(e); process.exit(1); });
