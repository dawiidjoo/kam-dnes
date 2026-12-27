// Prostěven – úplný seznam míst: načítání data/vse, jména bezejmenných míst
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// Méně známá místa (mimo data/places.json) leží v data/vse/<skupina>.json. Soubor je vždy pro celou ČR,
// takže server z dotazu nepozná, kde uživatel je. Vybírají se z nich i tipy (extra() ve vysledky.js).
const VSE=META.vse||null,VSF={},CATS=Object.keys(CAT);
const BEZN={vyhlidky:'Vyhlídka',jeskyne:'Jeskyně',vodopady:'Vodopád',prameny:'Studánka nebo pramen',stromy:'Památný strom',hriste:'Hřiště',zahrady:'Park',koupaliste:'Koupaliště',pamatniky:'Památník nebo socha',kostely:'Kostel nebo kaple',rozhledny:'Rozhledna',technika:'Technická památka',hradiste:'Archeologické místo',zriceniny:'Zřícenina',zamky:'Zámek',hrady:'Hrad',plavby:'Přístaviště',lanovky:'Lanovka',mazlicci:'Místo pro psy nebo se zvířaty',kone:'Jízdárna',herny:'Dětská herna',bobovky:'Bobová dráha',hry:'Hry a sport'};
// místa z places.json; LOW jsou ta mimo P (drobné pomníky, obecné názvy), v tipech jdou za ostatní
const BASE=DATA.places.filter(p=>p.t&&p.t.length&&p.t.every(k=>k in SUB));
BASE.forEach(p=>{if(byId[p.id])return;p.cur=false;if(p.q==null)p.q=1;xpDress(p);p.un=0;p.lo=1;byId[p.id]=p});
const LOW=BASE.filter(p=>p.lo),VSEQ={};
async function vseLoad(cats){if(!VSE)return false;
 const r=await Promise.all(cats.map(c=>VSF[c]?true:VSEQ[c]||(VSEQ[c]=(async()=>{
  try{const x=await fetch('data/vse/'+c+'.json?v='+encodeURIComponent(VSE.g));if(!x.ok)throw 0;const j=await x.json();VSF[c]=j;return true}catch(e){return false}finally{delete VSEQ[c]}})())));
 return r.every(Boolean)}
// řádek souboru → místo; stejné místo ve dvou skupinách i opakované hledání dostane tentýž objekt
const vseP=(f,r)=>{const old=byId[r[0]];if(old)return old;const o=f.okr[r[5]]||['',''];
 return byId[r[0]]=xpMake({id:r[0],n:r[1],lat:r[2]/1e4,lon:r[3]/1e4,t:r[4].map(i=>f.sub[i]).filter(k=>k in SUB),okres:o[0],kraj:o[1],oh:r[6]||'',web:r[7]||''})};
// bezejmenným místům dá jméno druh a nejbližší obec (počítá se jen u zobrazených)
const named=p=>{if(p.un){let b='',bd=1e9;for(const x of OBCE){const d=(x.ll[0]-p.lat)**2+((x.ll[1]-p.lon)*.64)**2;if(d<bd){bd=d;b=x.l}}p.n=(BEZN[p.t[0]]||subA(p.t[0]))+(b?', '+b.replace(/ \(okres .*\)$/,''):'');p.un=0;p.nn=null}return p};
// aby seznam fungoval i offline, stáhne se po spuštění na pozadí (jednou po každé aktualizaci dat; na mobilních datech jen skupiny, které potřebují tipy)
const okWarm=async()=>{const c=navigator.connection||{};if(!VSE||!navigator.onLine||c.saveData||c.type==='cellular'||!('serviceWorker' in navigator)||!navigator.serviceWorker.controller)return;
 for(const g of CATS)try{await fetch('data/vse/'+g+'.json?v='+encodeURIComponent(VSE.g))}catch(e){return}};
setTimeout(okWarm,8000);
