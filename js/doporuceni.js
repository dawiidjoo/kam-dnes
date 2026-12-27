// Prostěven – počasí, skórování, kombinace, okruhy, mapa
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// počasí (Open-Meteo, jen online)
const FC={};
async function forecast(ll,d){
 if(!navigator.onLine)return null;
 const key=ll.map(x=>x.toFixed(1)).join(',');
 if(!FC[key]){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${ll[0].toFixed(1)}&longitude=${ll[1].toFixed(1)}&daily=weather_code,precipitation_probability_max,temperature_2m_max&timezone=Europe%2FPrague&forecast_days=16`);FC[key]=(await r.json()).daily}catch(e){return null}}
 const f=FC[key],i=f&&f.time?f.time.indexOf(iso(d)):-1;if(i<0)return null;
 const code=f.weather_code[i],pp=f.precipitation_probability_max[i],tm=Math.round(f.temperature_2m_max[i]);
 const wx=pp>=55||(code>=51&&code!==45&&code!==48)?'rain':code<=1?'sun':'cloud';
 return {wx,pp,tm,txt:{rain:'déšť',sun:'slunečno',cloud:'zataženo'}[wx]+(pp!=null?', srážky '+pp+' %':'')+', '+tm+' °C'};
}

// turistické známky: vlastněné podle místa nebo podle čísla známky
const hasZn=p=>S.zn.includes(p.id)||(p.znum!=null&&S.znn.includes(p.znum));
const znOwned=()=>{const s2=new Set(S.znn.map(n=>'#'+n));S.zn.forEach(id=>{const q=byId[id];s2.add(q&&q.znum!=null?'#'+q.znum:id)});return s2.size};
// skórování
// učení lze vypnout celé i po zdrojích (Nastavení → Jak se appka učí)
if(S.profile.kidLearn===false){S.learn=Object.assign(S.learn||{},{kids:false});S.profile.kidLearn=true}
const LRN=k=>{const l=S.learn||{};return l.all!==false&&l[k]!==false};
let IGC={},LIKE={},KLIKE={};
// zájmy pro dnešek: se zvolenou skupinou jen ty z ní (a ručně vybrané druhy); null = o zájmy teď nejde (žádné nejsou, nebo je vybrané něco úplně jiného)
let WANT=null;const wantSet=()=>{const a=S.ask,ik=IK().filter(k=>!a.cats.length||a.cats.includes(SUBCAT[k]));WANT=ik.length?new Set([...ik,...a.subs]):null};
// restaurace jako vedlejší druh nestačí (pivovar s restaurací je pořád pivovar), leda když si ji uživatel vybral
const hits=(p,set)=>p.t.filter((k,i)=>(i===0||k!=='restaurace'||S.ask.cats.length>0)&&set.has(k));
const outInt=p=>!!WANT&&!hits(p,WANT).length;
// návštěva bez skutečné známky (hromadný zápis podle turistických známek, import) neříká, jestli se tam líbilo
const rated=h=>+h.r>0&&!h.nr&&h.src!=='znamky';
const igCount=()=>{wantSet();IGC={};S.ign.forEach(id=>{const p=byId[id];p&&p.t.forEach(k=>IGC[k]=(IGC[k]||0)+1)});
 // učení z hodnocení: průměrná známka podobných míst (3 = neutrální)
 KLIKE={};if(S.profile.kidLearn!==false&&LRN('kids')){const go=new Set(KIN().map(k=>k.n));for(const[kid,my]of Object.entries(S.pass||{}))if(go.has(kid))for(const[id,v]of Object.entries(my||{})){const p=byId[id];if(!p||!v)continue;p.t.forEach(k=>{const o=KLIKE[k]||(KLIKE[k]={s:0,n:0});o.s+=[0,1,.3,-1][v];o.n++})}}
 LIKE={};if(LRN('rate'))S.hist.forEach(h=>{const p=byId[h.p];if(!p||!rated(h))return;p.t.forEach(k=>{const o=LIKE[k]||(LIKE[k]={s:0,n:0});o.s+=(+h.r-3);o.n++})})};
// druhy míst, kde se vstup obvykle platí (cenu v datech většinou nemáme)
const TYPPAID=new Set(['muzea','zamky','hrady','zoo','safari','akvaria','technika','science','atrakce','dinoparky','plavby','lyze','herny','hvezdarny','skanzeny','jeskyne','zeleznice','bobovky','lanovky','koruny','koupaliste','divadla','hry']);
// drobná místa: samotná moc nejsou cíl výletu, proto jdou v tipech za ostatní (výběr konkrétního druhu je ukáže všechna stejně)
const MINOR=new Set(['hriste','pamatniky','prameny','stromy','kostely','restaurace']);
// místo z úplného seznamu známe jen podle názvu, polohy a druhu: čím méně údajů, tím níž; [srážka, poznámka na kartě]
const thin=p=>{if(!p.x&&!p.lo)return null;const n=(p.oh?1:0)+(p.web?1:0),small=p.t.every(k=>MINOR.has(k))||GENERIC.test(String(p.un?'':p.n).trim());
 const [v,txt]=p.un?[14,'místo bez názvu, známe jen druh a polohu']:n===0?[12,ohNeed(p)?'málo údajů, ověřte hlavně otevírací dobu':'málo údajů, ověřte podrobnosti před cestou']:!p.oh&&ohNeed(p)?[7,'otevírací dobu neznáme, ověřte ji']:[3,null];
 return {v,txt,small:small?10:0}};
// proč se místo dnes nehodí: [místo, důvod, cesta, kód]; v kartě Nejvhodnější je takové místo sbalené dole v Méně vhodné
let BRK=null,REJ={},MNEXT=null,ANYK=false; // ANYK: ohodnotit místo i mimo zájmy a zvolenou skupinu (Nejblíž, karta z hledání)
const rejReset=()=>{REJ={far:0,int:0};MNEXT=S.ask.maxt==null?null:MAXT.find(x=>x!=null&&x>S.ask.maxt)||null};
function score(p,ll,closedOut){
 const pr=S.profile,a=S.ask,kind=a.cats.length>0;
 // vybraná skupina = všechna místa z ní; vybraný druh = všechna místa toho druhu. Zájmy pak určují jen pořadí.
 if(kind&&!ANYK&&!a.cats.some(c=>{const sel=a.subs.filter(k=>SUBCAT[k]===c);return p.t.some(k=>sel.length?sel.includes(k):SUBCAT[k]===c)}))return null;
 const t=tFrom(ll,p);
 if(t==null)return null;
 const no=(w,c)=>{closedOut&&closedOut.push([p,w,t,c]);return null};
 // Nezajímá a Dnes ne: v nabídce vůbec nejsou, ani po výběru skupiny; najít je jde podle názvu a vrátit z karty nebo z Moje místa
 if(S.ign.includes(p.id)||S.snooze[p.id]&&S.snooze[p.id]>=iso(day()))return null;
 // bez zvolené skupiny platí zájmy z nastavení: druhy míst, které nebaví, se nenabízí (kromě seznamu Na později)
 const out=outInt(p);
 if(!kind&&!ANYK&&out&&IK().length>=3&&!S.wish.includes(p.id)){if(a.maxt==null||t<=a.maxt)REJ.int++;return null}
 // limit cesty tam je pevný (s dětmi v autě se nepřetahuje); o kousek delší jen na vyžádání
 if(a.maxt!=null&&t>a.maxt){if(t<=a.maxt+15)OVERT++;if(MNEXT!=null&&t<=MNEXT)REJ.far++;if(!TOL||t>a.maxt+15)return null}
 const avail=a.hrs*60;
 const xw=walkTot(p)*(PACE()-15);
 if(2*t+p.stay*0.7+xw>avail)return a.maxt==null&&t>avail/2?null:no('do '+hm(WEND)+' se nestihnete vrátit','time');
 const wt=walkTot(p)+(a.tr==='walk'?2*t/PACE():0),WALK=WALKMAX();if(wt>WALK*1.3)return no('pěšky celkem '+km1(wt)+' km, váš limit je '+WALK+' km','walk');
 // vstupné: známá cena nad limit = nenabízet; „Jen zdarma“ vyřadí i druhy míst, kde se obvykle platí a cenu neznáme
 if(pr.budget===-1&&((p.price!==0&&p.price!=null)||p.pf||(p.price==null&&TYPPAID.has(p.t[0]))))return no(p.price||p.pf?'platí se vstupné':'vstupné se tu obvykle platí','price');
 if(pr.budget>0&&p.price!=null&&p.price>pr.budget)return no('vstupné je nad váš limit','price');
 if(a.znf==='new'&&!(p.zn&&!hasZn(p)))return no(p.zn?'známku už máte':'nemá turistickou známku','opt');
 if((a.vibe==='out'||a.vibe==='gem')&&p.urb)return no('je ve městě','opt');
 if(a.vibe==='gem'&&p.fame===2)return no('je hodně známé','opt');
 const why0=a.subs.length&&p.t.some(k=>a.subs.includes(k))?'to, co hledáte: '+p.t.filter(k=>a.subs.includes(k)).map(k=>subA(k).toLowerCase()).join(', '):'';
 const arr=depMin()+(t||0),shut=openOn(p,day(),arr);if(shut)return no(shut,'closed');
 let s=50;const why=[];
 // celé body, ať rozpis skóre přesně sedí; lab = popis jen pro rozpis (BRK se plní až po klepnutí na skóre)
 const add=(v,txt,lab)=>{v=Math.round(v);s+=v;if(txt)why.push([v,txt]);if(BRK&&v)BRK.push([v,txt||lab||'ostatní'])};
 if(why0)add(10,why0);
 {const ss=sunsetMin(day()),sr=sunriseMin(day());if(p.t.includes('hvezdarny')&&(arr>=ss||arr<sr))add(8,'po setmění ideální');else if(!p.in&&arr<sr-20)add(-25,'na místě ještě bude tma (slunce vychází v '+hm(sr)+')');else if(!p.in&&arr>ss-20)add(-25,'na místě už bude tma (slunce zapadá v '+hm(ss)+')');else if(!p.in&&arr+Math.min(p.stay,120)>ss+15)add(-8,'brzy se setmí, venku jen chvíli')}
 // otevírací dobu neznáme, ale večer a v noci bývá zavřeno
 if((arr>=21*60||arr<6*60)&&!p.oh&&ohNeed(p)&&!p.t.includes('hvezdarny'))add(-20,'takhle pozdě tu bude nejspíš zavřeno');
 if(a.maxt!=null&&t>a.maxt)add(-15,'cesta o '+fmt(t-a.maxt)+' delší než váš limit');
 if(2*t+p.stay+xw>avail)add(-8,'návštěva bude zkrácená');
 if(S.wish.includes(p.id))add(20,'máte na seznamu Na později');
 // spolehlivost: o místech s málo údaji víme málo, ať nepřebíjejí ověřená
 if(p.q!=null&&!p.cur)add([-12,-5,2,6][Math.min(3,p.q)],p.q>=3?'dobře popsané místo':p.q===0?'o místě víme málo':null,p.q===1?'méně údajů o místě':'dost údajů o místě');
 else if(p.cur)add(5,null,'ručně vybrané místo');
 const th=thin(p);if(th){add(-th.v,th.txt);if(th.small)add(-th.small,null,'drobné místo')}
 // smajlíky z dětských pasů: slabší vliv než hodnocení rodičů, jen při výletu s dětmi a když to uživatel nevypnul
 if(!ADULT()&&S.profile.kidLearn!==false&&LRN('kids')){const ks=p.t.filter(k=>KLIKE[k]&&KLIKE[k].n>=2);if(ks.length){const v=Math.max(-8,Math.min(6,Math.round(ks.reduce((x,k)=>x+KLIKE[k].s/KLIKE[k].n,0)/ks.length*6)));const kk=ks.map(k=>SUB[k].toLowerCase()).join(', ');if(v>=2)add(v,'dětem se podobná místa líbila ('+kk+')');else if(v<=-2)add(v,'děti podobná místa moc nebavila ('+kk+')')}}
 {const ls=p.t.filter(k=>LIKE[k]&&LIKE[k].n>=2).map(k=>LIKE[k].s/LIKE[k].n);if(ls.length){const v=Math.max(-15,Math.min(12,Math.round(ls.reduce((x,y)=>x+y,0)/ls.length*6)));const kk=p.t.filter(k=>LIKE[k]&&LIKE[k].n>=2).map(k=>SUB[k].toLowerCase()).join(', ');if(v>=3)add(v,'podobná místa hodnotíte dobře ('+kk+')');else if(v<=-3)add(v,'podobná místa vás moc nebavila ('+kk+')')}}
 const ik=LRN('ign')?p.t.filter(k=>(IGC[k]||0)>=2&&!IK().includes(k)):[];
 if(ik.length){const n=Math.max(...ik.map(k=>IGC[k]));add(-Math.min(24,n*4),'podobná místa často skrýváte ('+ik.map(k=>SUB[k].toLowerCase()).join(', ')+')')}
 {const pf=LRN('duel')&&S.pref||{},ks=p.t.filter(k=>Math.abs(pf[k]||0)>=2);if(ks.length){const v=Math.max(-8,Math.min(8,Math.round(ks.reduce((x,k)=>x+pf[k],0)/ks.length*1.5)));if(v>=3)add(v,'v soubojích vybíráte: '+ks.filter(k=>pf[k]>0).map(k=>SUB[k].toLowerCase()).join(', '));else if(v<=-3)add(v,null,'v soubojích podobná místa nevybíráte')}}
 if(p.zn&&!hasZn(p))add(a.znf==='new'?10:4,'turistická známka, kterou ještě nemáte');
 const hit=WANT?hits(p,WANT).filter(k=>IK().includes(k)):[];
 if(hit.length)add(Math.min(2,hit.length)*14,'baví vás: '+hit.map(k=>SUB[k].toLowerCase()).join(', '));
 else if(out&&IK().length>=3)add(-30,null,'mimo vaše zájmy');
 if(MOODW[a.mood]&&p.m.includes(a.mood))add(14,MOODW[a.mood]);
 const ages=ADULT()?[]:KIN().map(k=>+k.a).filter(x=>!isNaN(x)),young=ages.length?Math.min(...ages):99;
 if(p.age>young)add(-20,'spíš pro starší děti (od '+p.age+' let)');
 else if(ages.length)add(6,'vhodné i pro nejmladší');
 if(wt>WALK)add(-20,'celkem asi '+km1(wt)+' km pěšky, víc než zvládnete');
 if(p.climb>=150&&young<6)add(-8,'stoupání '+p.climb+' m');
 if(!p.st&&kocar())add(-20,'s kočárkem obtížné');
 if(ADULT()&&p.t.some(k=>KIDONLY.has(k))&&p.t.every(k=>KIDONLY.has(k)||SUBCAT[k]==='jidlo')&&!IK().some(k=>p.t.includes(k)))add(-18,'spíš pro děti');
 // potřeby: u míst s údaji o vybavení chybějící věc výrazně ubírá, u míst bez údajů jen trochu (nevíme)
 const fk=p.cur||!!p.fac,miss=fk?pr.needs.filter(n=>!p.fac.includes(n)):[],unk=fk?0:pr.needs.length,ok=pr.needs.filter(n=>p.fac.includes(n));
 if(unk)add(-3*unk,null,'zázemí, které potřebujete, neznáme');
 if(ok.length)add(4*ok.length,'je tu '+ok.map(n=>NEED[n].toLowerCase()).join(', '));
 if(miss.length)add(-10*miss.length,'chybí '+miss.map(n=>NEED[n].toLowerCase()).join(', '));
 if(pr.budget>0&&p.price==null&&TYPPAID.has(p.t[0]))add(-6,'vstupné neznáme, ověřte cenu');
 else if(p.price===0)add(5,'zdarma');
 const W=WXE||a.wx;
 if(a.env==='auto'){if(W==='rain')roofOk(p)?add(22,'je pod střechou, nevadí déšť'):add(-25,p.in?'nevíme, jestli se dá dovnitř':'venku v dešti');else if(W==='sun'&&!p.in)add(8,'za sluníčka venku')}
 else if(a.env==='out'){p.in?add(-18,'hlavně uvnitř'):add(16,'venku, jak chcete');if(W==='rain'&&!p.in)add(0,'prší, pláštěnky s sebou')}
 else if(a.env==='in'){roofOk(p)?add(16,'pod střechou, jak chcete'):add(-20,'hlavně venku')}
 const wkend=[0,6].includes(day().getDay());
 if(a.vibe==='out'){if(p.fame===2)add(wkend?-12:-6,wkend?'o víkendu tu bývá plno':'oblíbené, může tu být víc lidí');else add(8,'mimo město')}
 else if(a.vibe==='gem'){p.fame===0?add(22,'méně známé místo, spíš klid'):add(-6,null,'známější místo');if(wkend&&p.t.some(k=>BUSY.has(k)))add(-10,'o víkendu tu bývá živo')}
 else if(a.vibe==='town'){if(p.urb)add(10,'ve městě')}
{const mo=day().getMonth()+1,has=k=>p.t.includes(k),tm=WXTM;
  if(has('lyze')&&p.t.every(k=>k==='lyze')){if(mo===12||mo<=3)add(12,'zima: lyže a sáňky');else add(-25,'mimo zimní sezónu')}
  else if(tm!=null&&tm>=28&&has('jeskyne'))add(14,'v jeskyni je v horku příjemně chladno');
  else if(mo>=6&&mo<=8&&(has('koupaliste')||has('voda'))&&!(W==='rain'))add(tm!=null&&tm>=25?14:6,tm!=null&&tm>=25?'teplo, ideální na koupání':'léto u vody');
  else if((mo===4||mo===5)&&(has('farmy')||has('mazlicci')||has('obory')||has('zoo')))add(8,'jaro: čas mláďat');
  else if((mo===9||mo===10)&&(has('rozhledny')||has('vyhlidky')||has('koruny')))add(8,'podzimní výhledy a barevné listí');
  else if(mo===9&&has('vino'))add(8,'vinobraní');
  else if(mo===12&&(has('zamky')||has('mesta')||has('skanzeny')))add(6,'advent: na zámcích, ve skanzenech a historických centrech bývají vánoční akce');
  else if((mo<=2||mo===12)&&tm!=null&&tm<=0&&p.in)add(6,'v mrazu pod střechou');
  if(mo>=11||mo<=3){if(has('koupaliste')&&!p.in)add(-25,'venkovní koupání je mimo sezónu')}}
 // blízkost: podíl z cesty, kterou jste ochotní jet. U jídla váží dvakrát tolik, na kávu se daleko nejezdí
 {const x=Math.min(1,t/Math.max(45,a.maxt!=null?a.maxt:a.hrs*20));add(Math.max(-14,16-(SUBCAT[p.t[0]]==='jidlo'?32:16)*x),t<=30?'blízko, '+fmt(t)+' cesty':null,'vzdálenost, '+fmt(t)+' cesty')}
 const v=S.hist.filter(h=>h.p===p.id).sort((x,y)=>y.d.localeCompare(x.d));
 const last=v[0],days=last?(Date.now()-new Date(last.d+'T12:00').getTime())/864e5:null;
 const rv=v.filter(rated),avg=rv.length?rv.reduce((x,h)=>x+ +h.r,0)/rv.length:null,good=avg>=4&&rv.some(h=>h.again),bad=avg!=null&&avg<3;
 if(a.mode==='new'){v.length?add(-35,'už navštíveno'):add(25,'tady ještě nemáte návštěvu')}
 else if(a.mode==='old'){if(!v.length)add(-25,null,'tady ještě nemáte návštěvu');else if(bad)add(-20,'minule se moc nelíbilo');else if(good&&days>60)add(30,'osvědčené: vaše hodnocení '+avg.toFixed(1).replace('.',',')+' z 5');else add(5,days<60?'navštíveno nedávno':'už navštíveno')}
 else{if(!v.length)add(12,'novinka');else if(bad)add(-15,'minule se moc nelíbilo');else if(days<60)add(-10,'navštíveno nedávno');else if(good)add(12,'osvědčené místo');else add(-4,'už navštíveno')}
 return {p,s:Math.round(s),t,why,visited:v.length,out,pen:th?th.v+th.small:0};
}
// skoro stejná místa (Berounský medvěd a Medvědárium, hrad a jeho vyhlídka): nekombinovat, nenabízet dvakrát
const GEN=new Set('rozhledna rozhledny hrad hradu zamek zamku zricenina zriceniny muzeum muzea kostel kostela kaple klaster rybnik rybniky prirodni pamatka rezervace vyhlidka vyhlidky stezka stezky naucna naucne svateho svate svatych panny marie park parku skala skaly skalni vrch kopec horni dolni velky velka maly mala stary stara novy nova jezero udoli potok zoopark pivovar restaurace farma minizoo kavarna cukrarna cafe coffee pekarna pizzeria pizza hospoda hostinec bistro vinarna cajovna zmrzlina hriste detske koupaliste studanka pramen socha pomnik kapli krizek galerie obora'.split(' '));
const nw=p=>p.un?[]:p.nw||(p.nw=norm(p.n).split(' ').filter(w=>w.length>=5&&!GEN.has(w)).map(w=>w.slice(0,5)));
const isFood=p=>SUBCAT[p.t[0]]==='jidlo';
// kavárna vedle hradu není dvojník, dojde se na ni pěšky; podnik je dvojník, jen když má hned vedle i podobný název
const twin=(a,b)=>{if(Math.abs(a.lat-b.lat)>.03)return false;const d=dist(a.lat,a.lon,b.lat,b.lon);if(d>3)return false;const f=isFood(a)||isFood(b);if(f&&d>=.25)return false;if(!f&&d<.25)return true;const x=nw(a),y=nw(b);return x.some(w=>y.includes(w))};
// seznam bez dvojníků (z dvojice zůstane lepší = dřívější). Porovnává jen se sousedy v mřížce a s místy, která mají
// společné slovo v názvu, ať to jde rychle i s tisíci míst
function noTwins(list){const G=new Map(),W=new Map(),out=[],put=(M,k,p)=>{const c=M.get(k);c?c.push(p):M.set(k,[p])};
 for(const r of list){const p=r.p,i=Math.floor(p.lat/.003),j=Math.floor(p.lon/.004),w=nw(p);let hit=w.some(x=>(W.get(x)||[]).some(q=>twin(q,p)));
  if(!isFood(p))for(let a=i-1;a<=i+1&&!hit;a++)for(let b=j-1;b<=j+1&&!hit;b++)hit=(G.get(a*1e5+b)||[]).some(q=>twin(q,p));
  if(hit)continue;if(!isFood(p))put(G,i*1e5+j,p);w.forEach(x=>put(W,x,p));out.push(r)}
 return out}
const LONG=new Set(['zoo','safari','atrakce','koupaliste','science','dinoparky','akvaria','lyze']);
// kombinace dvou míst
function combo(r,pool,ll){
 const avail=S.ask.hrs*60,food=r.p.t.some(k=>SUBCAT[k]==='jidlo');let best=null;
 for(const q of pool){if(q.p.id===r.p.id||twin(r.p,q.p))continue;
  const d=dist(r.p.lat,r.p.lon,q.p.lat,q.p.lon);if(d>35)continue;
  // do 1,5 km dojdeme pěšky (tam a zpátky k autu/zastávce), dál se přejíždí
  const wk=d*1.3,foot=wk<=2&&d<=1.5;
  const tab=foot?Math.max(5,wk*PACE()):S.ask.tr==='car'?d*1.3/60*60+10:travel(d,S.ask.tr,q.p);if(tab==null)continue;
  const back=foot?0:tFrom(ll,q.p),tot=r.t+r.p.stay*0.8+tab*(foot?2:1)+q.p.stay*0.8+(foot?r.t:back);
  if(tot>avail)continue;
  const wsum=walkTot(r.p)+(foot?2*wk+walkTot(q.p)*0.5:walkTot(q.p));
  if(wsum>WALKMAX()*1.3)continue;
  const qf=q.p.t.some(k=>SUBCAT[k]==='jidlo'),sc=q.s+(qf&&!food?12:0)+(foot?25:0)-tab/3;
  if(!best||sc>best.sc)best={q,tab,tot,sc,foot,wk,food:qf&&!food}}
 return best;
}

// pěší okruh: výchozí místo (u auta/zastávky) + 1–3 místa v okolí, zpět na start
function loop(r,pool){
 // kdo ujde přes 15 km, tomu se hledají zastávky i dál od startu
 const pace=PACE(),maxL=Math.max(1.5,WALKMAX()),R=Math.min(maxL>15?8:3,maxL/3),avail=S.ask.hrs*60;
 // do okruhu jen místa na krátkou zastávku (zoo ani aquapark se cestou neprojdou) a ne dvojníci
 const nb=[];for(const q of pool){if(nb.length>=7)break;if(q.p.id===r.p.id||dist(r.p.lat,r.p.lon,q.p.lat,q.p.lon)>R)continue;if(q.p.stay>150||q.p.t.some(k=>LONG.has(k))||twin(r.p,q.p)||nb.some(x=>twin(x.p,q.p)))continue;nb.push(q)}
 if(!nb.length)return null;
 const D=(a,b)=>dist(a.lat,a.lon,b.lat,b.lon)*1.3;
 const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(t=>[x,...t]));
 let best=null;
 const sets=[];for(let i=0;i<nb.length;i++){sets.push([nb[i]]);for(let j=i+1;j<nb.length;j++){sets.push([nb[i],nb[j]]);for(let k=j+1;k<nb.length;k++)sets.push([nb[i],nb[j],nb[k]])}}
 for(const set of sets){let L=1e9,ord=null;
  for(const o of perms(set)){let l=0,prev=r.p;for(const q of o){l+=D(prev,q.p);prev=q.p}l+=D(prev,r.p);if(l<L){L=l;ord=o}}
  if(L>maxL||L<0.8)continue;
  const tw=L*pace,tot=2*r.t+tw+(r.p.stay+ord.reduce((x,q)=>x+q.p.stay,0))*0.4;
  if(tot>avail)continue;
  const sc=r.s+ord.reduce((x,q)=>x+q.s*0.35,0)+6*ord.length-(L>maxL*0.85?8:0);
  if(!best||sc>best.sc)best={ord,L,tw,tot,sc}}
 return best;
}

// mapa (Leaflet)
const CZ=[[12.09,50.25],[12.5,50.4],[12.94,50.45],[13.5,50.63],[14.0,50.82],[14.32,51.05],[14.62,50.92],[15.0,51.02],[15.3,50.95],[15.55,50.78],[16.0,50.67],[16.35,50.66],[16.45,50.48],[16.22,50.42],[16.6,50.18],[16.86,50.2],[16.95,50.43],[17.22,50.36],[17.7,50.32],[17.75,50.12],[18.05,50.06],[18.35,49.98],[18.6,49.88],[18.85,49.52],[18.55,49.48],[18.12,49.08],[17.7,48.87],[17.2,48.86],[16.92,48.62],[16.5,48.79],[16.08,48.75],[15.5,48.95],[15.0,48.98],[14.75,48.6],[14.3,48.56],[13.85,48.77],[13.4,49.0],[12.92,49.35],[12.52,49.65],[12.42,49.88],[12.2,50.1]];
let RES=[],SEL=null,MORE=null;
const MAP=L.map('map',{zoomControl:true,attributionControl:true}).setView([49.8,15.5],7);
// mapa se po změně velikosti kontejneru (rozvržení, přepnutí obrazovky) sama dokreslí
let MAPFIT=null,MAPW=0;
if(window.ResizeObserver){let mrt=0;new ResizeObserver(()=>{clearTimeout(mrt);mrt=setTimeout(()=>{const w=$('#map').clientWidth;if(!w)return;try{MAP.invalidateSize();if(MAPFIT&&Math.abs(w-MAPW)>40)MAP.fitBounds(MAPFIT,{padding:[40,40],maxZoom:11})}catch(e){}MAPW=w},80)}).observe($('#map'))}
const CFG=window.KAMDNES_CONFIG||{};
(CFG.mapyKey?L.tileLayer(`https://api.mapy.com/v1/maptiles/outdoor/256/{z}/{x}/{y}?apikey=${CFG.mapyKey}`,{maxZoom:18,crossOrigin:true,attribution:'<a href="https://api.mapy.com/copyright" target="_blank" rel="noopener">© Seznam.cz a.s. a další</a>'}):
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,crossOrigin:true,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">přispěvatelé OpenStreetMap</a>'})).addTo(MAP);
L.polygon(CZ.map(([a,b])=>[b,a]),{color:'#7fa58b',weight:2,fill:false,interactive:false}).addTo(MAP);
const LAY=L.layerGroup().addTo(MAP);
const pinIcon=(txt,on,cls)=>L.divIcon({className:'',html:`<div class="mpin ${cls||''} ${on?'on':''}">${txt}</div>`,iconSize:[34,34],iconAnchor:[17,17]});
const CVAR=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function drawMap(fit){
 RES.forEach(r=>{named(r.p);if(r.l)r.l.ord.forEach(q=>named(q.p));if(r.c)named(r.c.q.p)});
 const st=start();LAY.clearLayers();const pts=[st.ll];
 const many=RES.length>8;RES.forEach((r,i)=>{if(many&&i>=6&&SEL!==r.p.id){if(!many||i<12)pts.push([r.p.lat,r.p.lon]);return}const on=SEL===r.p.id;L.polyline([st.ll,[r.p.lat,r.p.lon]],{color:CVAR('--sun'),weight:on?4:2,opacity:SEL&&!on?.25:.8,dashArray:on?null:'6 6'}).addTo(LAY);
  if(r.l){const pts2=[[r.p.lat,r.p.lon],...r.l.ord.map(q=>[q.p.lat,q.p.lon]),[r.p.lat,r.p.lon]];L.polyline(pts2,{color:'#0a7d88',weight:on?4:2,opacity:SEL&&!on?.25:.85,dashArray:on?null:'4 6'}).addTo(LAY);if(on)r.l.ord.forEach(q=>{L.marker([q.p.lat,q.p.lon],{icon:pinIcon('+',false,'sm')}).bindTooltip(esc(q.p.n)).addTo(LAY);pts.push([q.p.lat,q.p.lon])})}
  if(on&&r.c){const q=r.c.q.p;L.polyline([[r.p.lat,r.p.lon],[q.lat,q.lon],st.ll],{color:'#0a7d88',weight:4}).addTo(LAY);L.marker([q.lat,q.lon],{icon:pinIcon('+',false,'sm')}).bindTooltip(esc(q.n)).addTo(LAY);pts.push([q.lat,q.lon])}
  pts.push([r.p.lat,r.p.lon])});
 // na mapě jsou i všechna další místa ze seznamu (barevné tečky) a místa, která se ten den nehodí (šedé)
 if(HOMEMAP&&MORE){const dot=(p,on)=>L.circleMarker([p.lat,p.lon],{renderer:CV,radius:on?6:5,weight:1,color:'#fff',fillColor:on?GCOL[SUBCAT[p.t[0]]]:'#8a9594',fillOpacity:on?.9:.6}).bindPopup(()=>dotPop(p)).addTo(LAY);
  if(!soNear())LATER.slice(0,1000).forEach(x=>dot(x[0],false));MORE.all.slice(RES.length,3000).forEach(r=>dot(r.p,true))}
 L.marker(st.ll,{icon:pinIcon('',false,'home'),zIndexOffset:500}).bindTooltip(esc(st.n),{permanent:true,direction:'right',className:'mtip'}).addTo(LAY);
 RES.forEach((r,i)=>{L.marker([r.p.lat,r.p.lon],{icon:pinIcon(i+1,SEL===r.p.id),zIndexOffset:SEL===r.p.id?1000:0}).bindTooltip(esc(r.p.n)).on('click',()=>pick(r.p.id,true)).addTo(LAY)});
 if(fit&&pts.length>1){MAPFIT=pts;if(!allOn)MAP.fitBounds(pts,{padding:[40,40],maxZoom:11})}
 if(!allOn)$('#mapnote').textContent='';
 try{hmStrip()}catch(e){}
}
// klik na název: ukáže místo na mapě (mapu případně zapne)
function onMap(id){const p=byId[id];if(!p)return;
 shclose();if(!HOMEMAP)setView(true);
 const inRes=RES.some(r=>r.p.id===id);
 if(inRes){SEL=id;drawMap(false);document.querySelectorAll('.item').forEach(el=>el.classList.toggle('on',el.dataset.id===SEL))}
 else{QL.clearLayers();L.marker([p.lat,p.lon],{icon:pinIcon('★',true),zIndexOffset:2000}).bindTooltip(esc(p.n)).addTo(QL)}
 $('#mapw').scrollIntoView({block:'start',behavior:'smooth'});
 setTimeout(()=>{MAP.invalidateSize();MAP.setView([p.lat,p.lon],Math.max(MAP.getZoom(),14));
  const lay=inRes?LAY:QL;lay.eachLayer(m=>{if(m.getLatLng&&m.getTooltip&&m.getTooltip()){const ll=m.getLatLng();if(Math.abs(ll.lat-p.lat)<1e-7&&Math.abs(ll.lng-p.lon)<1e-7)m.openTooltip()}})},inRes?250:300)}
function pick(id,scroll){SEL=SEL===id?null:id;drawMap(false);if(SEL){const hc=document.querySelector('.hmc[data-hmsel="'+SEL+'"]');hc&&hc.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}document.querySelectorAll('.item').forEach(el=>el.classList.toggle('on',el.dataset.id===SEL));if(scroll&&SEL){const el=document.querySelector('.item[data-id="'+SEL+'"]');el&&el.scrollIntoView({block:'nearest',behavior:'smooth'})}}

const reach=p=>{const tr=S.ask.tr;if(!p.cur)return '';if(tr==='car')return p.dp<=0.2?'parkoviště přímo u místa':'od parkoviště '+km1(p.dp)+' km';if(tr==='pt')return 'od zastávky '+km1(p.ds)+' km';return ''};
let WXE=null,WXT='',WXTM=null;
