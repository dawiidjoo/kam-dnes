// Prostěven – obce, déšť a bezpečí, výběr obce, stav appky a jeho převody
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
const META=DATA.meta||{};
// obce pro výběr domova: z dat (všechny obce a čtvrti velkých měst), jinak krátký vestavěný seznam
const OBCE=(()=>{const o=DATA.obce,cnt={},L=[];if(o&&o.n&&o.n.length){o.n.forEach(r=>cnt[r[0]]=(cnt[r[0]]||0)+1);o.n.forEach(r=>{const ok=o.ok[r[3]]||'';L.push({l:cnt[r[0]]>1&&ok&&ok!=='Praha'?r[0]+' (okres '+ok+')':r[0],ll:[r[1],r[2]],ok})})}
 Object.entries(ADDR).forEach(([k,v])=>{if(!L.some(x=>x.l===k))L.push({l:k,ll:v,ok:''})});L.forEach(x=>x.k=' '+String(x.l).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' '));return L})();
// přístřešky z OSM (pro déšť), z dat jako ploché pole celých čísel
const SHEL=(()=>{const f=DATA.pristresky||[],L=[];for(let i=0;i+1<f.length;i+=2)L.push([f[i]/1e4,f[i+1]/1e4]);return L})();
const nearShel=(ll,n=3,max=5)=>{const R=[];for(const q of SHEL){if(Math.abs(q[0]-ll[0])>0.05||Math.abs(q[1]-ll[1])>0.08)continue;const d=dist(ll[0],ll[1],q[0],q[1]);if(d<=max)R.push([q,d])}return R.sort((a,b)=>a[1]-b[1]).slice(0,n)};
const likes=q=>IK().length<3||q.t.some((k,i)=>(i===0||k!=='restaurace')&&IK().includes(k));
// jak daleko má smysl jet/jít, když začne pršet: autem ~12 km, na kole ~4 km, vlakem/busem a pěšky jen kousek pěšky
// déšť: nejdéle asi 20 minut (pěšky podle nastaveného tempa, na kole 15 km/h, autem po silnici)
const walkKm=min=>min/(1.3*PACE());
const rainMax=()=>S.ask.tr==='car'?(20-3)*45/60/1.35:S.ask.tr==='bike'?20*15/60/1.3:walkKm(20);
// kam se dá opravdu schovat: paláce, zámky a kostely bez otevírací doby, vstupného či webu bývají jen fasáda (úřady, byty, zamčeno)
const ROOFUNSURE=new Set(['zamky','kostely','pamatniky','mesta']);
const roofOk=p=>!!p.in&&(!!p.oh||p.price!=null||!!p.pf||!!p.web||!p.t.some(k=>ROOFUNSURE.has(k)));
// úkryt právě teď: jen místa se známou otevírací dobou, která jsou otevřená ještě aspoň 30 minut
const shelterNow=(p,d)=>{if(!roofOk(p)||!p.oh)return false;const o=ohDay(p.oh,d);if(!o||!o.open)return false;const c=closeAt(o.txt||''),n=d.getHours()*60+d.getMinutes();return o.txt==='nonstop'||c==null||c-n>=30};
const rainHow=d=>{const wm=Math.max(2,Math.round(d*1.3*PACE()));if(d<0.3)return 'hned vedle, '+mDist(d);if(wm<=15||(S.ask.tr!=='car'&&S.ask.tr!=='bike'))return mDist(d)+', pěšky asi '+wm+' min';return S.ask.tr==='car'?km1(d)+' km, autem asi '+carMin(d)+' min':km1(d)+' km, na kole asi '+Math.round(d*1.3/15*60+2)+' min'};
const carMin=km=>Math.round(km*1.35/45*60+3);
const mDist=d=>d<1?Math.max(50,Math.round(d*20)*50)+' m':km1(d)+' km';
// na cestě: začalo pršet (přístřešky a místa pod střechou u mé polohy) a bezpečí (čísla, poloha, rady); vše offline
const SOS=[['112','Tísňová linka','jednotná, i s cizím operátorem'],['155','Záchranná služba',''],['150','Hasiči',''],['158','Policie',''],['1210','Horská služba','na horách']];
function safetyHTML(){return `<div class="sos">${SOS.map(([n,t,x])=>`<button type="button" class="sosb" data-sos="${n}" data-sost="${t}">${lic('telefon',18)}<b>${n}</b><span>${t}${x?'<small>'+x+'</small>':''}</span></button>`).join('')}</div><div class="sosc" hidden></div>
<p class="sub" style="font-size:13.5px">Když nevíte, kam volat, volejte 112. Funguje i v síti jiného operátora, když ten váš nemá signál. Volejte z místa, mluvte klidně a nezavěšujte první.</p>
<div class="sosloc"><button type="button" class="small" data-sosloc>${lic('pin',16)} Kde přesně jsem (pro záchranáře)</button><div data-soslocv></div></div>
<details class="sosd"><summary>Úraz a první pomoc</summary><p>Zajistěte bezpečí sebe i ostatních, pak volejte 155. Operátor vás provede první pomocí krok za krokem. Krvácení stlačte čistou látkou. Raněného zbytečně nepřesouvejte, zakryjte ho a zahřejte.</p></details>
<details class="sosd"><summary>Jdete sami</summary><p>Řekněte někomu, kam jdete a kdy se vrátíte, a po návratu se mu ozvěte. Mějte nabitý telefon a na hory i na odlehlá místa noste píšťalku a svítilnu. Když se zraníte, zůstaňte na místě, volejte 112 a nadiktujte svou polohu.</p></details>
<details class="sosd konly"><summary>Ztratilo se dítě</summary><p>Ráno si dítě vyfoťte, ať víte, co mělo na sobě. Dohodněte se, kde se sejdete, když se ztratíte, a napište dítěti vaše číslo na ruku nebo na náramek. Když se ztratí, jeden zůstane na místě, kde jste ho viděli naposled, a druhý hledá. Po 10 až 15 minutách bez úspěchu volejte 158.</p></details>
<details class="sosd"><summary>Bouřka venku</summary><p>Slezte z vrcholu, rozhledny a hřebene a vylezte z vody. Neschovávejte se pod osamělým stromem, pod skalním převisem ani u stožárů. V lese zůstaňte mezi nižšími stromy, dál od nejvyšších. Na otevřeném prostoru se skrčte s nohama u sebe. Auto se zavřenými dveřmi je bezpečný úkryt.</p></details>
<details class="sosd"><summary>Klíště, zmije, vosy</summary><p>Po výletu prohlédněte sebe i ostatní. Klíště vytáhněte co nejdřív pinzetou a místo hlídejte, jestli se do několika týdnů neobjeví červený kruh. Po uštknutí zmijí zůstaňte v klidu, končetinu znehybněte a volejte 155. Ránu nenařezávejte ani nevysávejte. Při bodnutí do pusy nebo krku a při alergii volejte 155 hned.</p></details>
<details class="sosd"><summary>Horko, zima, bez signálu</summary><p>V horku pijte často, hlavně děti a starší lidé. Pomůže čepice a stín v poledne. V zimě hlídejte mokré rukavice a studené ruce, hlavně u dětí. Mapy si stáhněte do telefonu předem (Mapy.com → offline mapy) a nabijte si telefon nebo vezměte powerbanku.</p></details>`}
async function rainSheet(){const box=document.createElement('div');box.innerHTML='<p class="sub">Zjišťuji polohu…</p>';sheet('Začalo pršet',box);
 let ll=null,fromGps=true;try{const g=S.gps&&Date.now()-S.gps.t<6e5?[S.gps.ll[0],S.gps.ll[1]]:await getGPS();ll=[g[0],g[1]];if(!(S.gps&&Date.now()-S.gps.t<6e5))S.gps={ll,acc:g[2]||0,t:Date.now()};save()}catch(e){ll=start().ll;fromGps=false}
 const sh=nearShel(ll,3,walkKm(20)),dn=day(),ins=[];const now=new Date();for(const q of P){if(!q.in||S.ign.includes(q.id)||!likes(q))continue;if(Math.abs(q.lat-ll[0])>0.2||Math.abs(q.lon-ll[1])>0.3)continue;if(!shelterNow(q,now))continue;const d=dist(ll[0],ll[1],q.lat,q.lon);if(d<=rainMax())ins.push([q,d])}
 ins.sort((a,b)=>(a[1]-(a[0].t.some(k=>IK().includes(k))?2:0))-(b[1]-(b[0].t.some(k=>IK().includes(k))?2:0)));
 const walk=(q)=>`https://mapy.com/fnc/v1/route?mapset=outdoor&start=${ll[1]},${ll[0]}&end=${q[1]},${q[0]}&routeType=foot_hiking`;
 box.innerHTML=`${fromGps?'':'<p class="note">Polohu se nepodařilo zjistit, počítám od místa, odkud vyrážíte.</p>'}
 <h3 class="rh">${lic('prisrt',18)} Nejbližší přístřešky</h3>${sh.length?`<div class="rl">${sh.map(([q,d])=>`<a class="ri" href="${walk(q)}" target="_blank" rel="noopener"><b>Přístřešek</b><span>${mDist(d)}, pěšky asi ${Math.max(2,Math.round(d*1.3*PACE()))} min · cesta v Mapy.com</span></a>`).join('')}</div>`:`<p class="sub">${SHEL.length?'Do 20 minut chůze žádný přístřešek nevím.':'Přístřešky se načtou s příští aktualizací dat.'}</p>`}
 <h3 class="rh">${lic('domov',18)} Pod střechou poblíž</h3>${ins.length?`<div class="rl">${ins.slice(0,5).map(([q,d])=>`<button type="button" class="ri" data-show="${q.id}"><b>${esc(q.n)}</b><span>${esc(SUB[q.t[0]])} · ${rainHow(d)}</span></button>`).join('')}</div>`:`<p class="sub">${S.ask.tr==='car'?'V dojezdu':'V docházkové vzdálenosti'} nic, co je teď jistě otevřené, nevím.${S.ask.tr==='car'?'':' Zkuste přístřešek nebo nejbližší zastávku.'}</p>`}${ins.length?'<p class="sub" style="font-size:13px">Jen místa se známou otevírací dobou, která jsou teď otevřená.</p>':''}
 <p class="sub" style="font-size:13px">Při bouřce platí jiné rady než při dešti, najdete je v části Pomoc a bezpečí.</p>`;
 box.onclick=e=>{const b=e.target.closest('[data-show]');if(b){showOne(b.dataset.show)}}}
function safetyWire(root){root.addEventListener('click',async e=>{const c=root.querySelector('.sosc');const sb=e.target.closest('[data-sos]');if(sb){c.innerHTML=`<p>Opravdu volat <b>${sb.dataset.sos}</b> (${sb.dataset.sost})?</p><div class="sosca"><a class="sosgo" href="tel:${sb.dataset.sos}">${lic('telefon',18)} Volat ${sb.dataset.sos}</a><button type="button" class="small" data-sosx>Zrušit</button></div>`;c.hidden=false;c.scrollIntoView({block:'nearest',behavior:'smooth'});return}
 if(e.target.closest('[data-sosx]')||e.target.closest('.sosgo')){setTimeout(()=>{c.hidden=true},300);return}
 const b=e.target.closest('[data-sosloc]');if(!b)return;const v=root.querySelector('[data-soslocv]');v.textContent='Zjišťuji polohu…';try{const g=await getGPS();locBox(v,[g[0],g[1]],{title:'Jste tady',acc:g[2],z:15,note:'Souřadnice nadiktujte operátorovi, nebo mu řekněte nejbližší obec a co vidíte kolem.'})}catch(err){v.textContent=err.message}})}
// našeptávač obce: pod pole vypíše až 8 shod, výběr zavolá onPick({l,ll})
function obecPick(inp,onPick){const box=document.createElement('div');box.className='opick';box.hidden=true;inp.after(box);inp.setAttribute('autocomplete','off');
 const draw=()=>{const q=' '+String(inp.value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();if(q.length<3){box.hidden=true;return}
  const A=[],B=[];for(const x of OBCE){const i=x.k.indexOf(q);if(i===0)A.push(x);else if(i>0)B.push(x);if(A.length>=8)break}const R=[...A.sort((a,b)=>a.l.length-b.l.length),...B].slice(0,8);
  box.innerHTML=R.length?R.map((x,i)=>`<button type="button" data-oi="${OBCE.indexOf(x)}">${esc(x.l)}${x.ok&&!x.l.includes('okres')&&x.ok!=='Praha'?`<span>okres ${esc(x.ok)}</span>`:''}</button>`).join(''):'<p class="sub">Nic takového neznám. Zkuste jiný tvar názvu, nebo nastavte polohu přes GPS či mapu.</p>';box.hidden=false};
 inp.addEventListener('input',draw);inp.addEventListener('focus',()=>{if(inp.value.length>2)draw()});
 box.addEventListener('mousedown',e=>e.preventDefault());
 box.addEventListener('click',e=>{const b=e.target.closest('[data-oi]');if(!b)return;e.stopPropagation();const x=OBCE[+b.dataset.oi];inp.value=x.l;box.hidden=true;onPick(x)});
 inp.addEventListener('blur',()=>setTimeout(()=>box.hidden=true,150))}
const GENERIC=/^(velký |malý |horní |dolní |nový |starý )?(rybník|rybníček|nádrž|tůň|vyhlídka|rozhledna|lom|pramen|studánka|studna|lípa|dub|buk|strom|kaple|kaplička|kříž|pomník|socha|boží muka|hřiště|dětské hřiště|park|lesopark|koupaliště|cukrárna|restaurace|hospoda|pivnice|kavárna|vinárna|zmrzlina|potok)( \d+| [ivx]+)?$/i;
const DFLT={pt:true,d:'',sez:null,dp:.3,ds:1,price:null,fac:'',climb:0,mon:false,zn:false,web:'',wiki:'',src:'osm'};
DATA.places.forEach(p=>{for(const k in DFLT)if(!(k in p))p[k]=DFLT[k]});
const P=DATA.places.filter(p=>p.t&&p.t.length&&p.t.every(k=>k in SUB)||(p.t=p.t.filter(k=>k in SUB)).length)
 // drobné pomníčky vynecháme: z památníků jen známé (Wikipedie, známka)
 .filter(p=>!p.t.every(k=>k==='pamatniky')||p.wiki||p.f>=1||p.zn)
 // místa jen s obecným názvem („Rybník“, „Vyhlídka“, „Dětské hřiště“) bez dalších údajů nejsou tip na výlet
 .filter(p=>p.src==='curated'||p.wiki||p.zn||!GENERIC.test(p.n.trim()));
P.forEach(p=>{p.cur=p.src==='curated';if(!p.d)p.d='';if(p.q==null)p.q=p.cur?3:1});
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
// místo z úplného seznamu (data/vse): má jen název, polohu a druh; zbytek (uvnitř, okruh, věk…) se vezme podle druhu
const XTYP={};P.forEach(p=>{const k=p.t[0];if(!p.cur&&!XTYP[k])XTYP[k]={in:p.in,w:p.w,st:p.st,age:p.age,m:p.m}});
function xpDress(p){if(p.stay==null)p.stay=60;const o=onsite(p);p.stay=Math.round((o[0]+o[1])/2+(p.w||0)*15);p.urb=p.okres==='Praha'||CITY.some(([a,b,r])=>dist(a,b,p.lat,p.lon)<r);p.fame=p.f!=null?p.f:p.wiki?1:0;return p}
const xpMake=o=>xpDress(oprav({...DFLT,in:false,w:.5,st:true,age:0,m:'p',...XTYP[o.t[0]],...o,oh:o.oh||undefined,cur:false,q:1,x:1,un:o.n?0:1}));
// místa z úplného seznamu, která má uživatel zapsaná (výlet, na později, nezajímá, pas), se uloží k profilu, ať je appka zná hned po spuštění
const xpKeep=()=>{const X=S.xp||{},N={};[...S.hist.map(h=>h.p),...S.wish,...S.ign,...Object.values(S.pass||{}).flatMap(o=>Object.keys(o||{}))].forEach(id=>{const p=byId[id];if(p&&p.x)N[id]={n:p.un?'':p.n,lat:p.lat,lon:p.lon,t:p.t,okres:p.okres,kraj:p.kraj,...(p.oh?{oh:p.oh}:{}),...(p.web?{web:p.web}:{})};else if(!p&&X[id])N[id]=X[id]});S.xp=N};
const xpLoad=X=>{for(const[id,o]of Object.entries(X||{}))if(!byId[id]&&o&&Array.isArray(o.t)&&o.t.length&&o.t.every(k=>k in SUB)&&isFinite(o.lat)&&isFinite(o.lon))byId[id]=xpMake({...o,id,n:String(o.n||'')})};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const DEF={profile:{kids:[],addr:'Praha 1 – Staré Město',ll:null,saved:[],walk:5,stroller:false,needs:['w'],budget:0,ints:[]},
hist:[],
wish:[],ign:[],snooze:{},znn:[],znd:{},zn:[],zncount:0,pass:{},gps:null,
ask:{at:'now',hrs:12,win:'c',wa:0,off:[],maxt:null,tr:'car',mood:'n',mode:'any',wx:'fc',env:'auto',cats:[],from:'home',when:'today',date:'',multi:'one',znf:'any',vibe:'any',subs:[]},
data:{last:null},v:5};
let S;
try{S=JSON.parse(localStorage.getItem('kamdnes.app'))}catch(e){}
if(!S||!S.profile)S=JSON.parse(JSON.stringify(DEF));
if(S.ask.znf==null)S.ask.znf='any';if(S.ask.at==null)S.ask.at='now';if(S.ask.vibe==null)S.ask.vibe='any';if(!S.ign)S.ign=[];if(!S.ask.subs)S.ask.subs=[];if(!S.snooze)S.snooze={};if(!S.znn)S.znn=[];
if(S.v<5&&S.profile.ints.includes('vyhlidky'))S.profile.ints.push('vrcholy');
if(S.v<4){S.profile.ints=[...new Set(S.profile.ints.map(k=>({louky:'lesy',zriceniny:'hrady',podzemi:'technika'})[k]||k))].filter(k=>k in SUB);S.v=4}
if(S.v<5){S.profile.ints=[...new Set(S.profile.ints)].filter(k=>k in SUB);S.v=5}
// kdo jede: s dětmi / bez dětí (vlastní zájmy pro výlety dospělých)
if(!S.profile.intsA)S.profile.intsA=[];if(!S.ask.who)S.ask.who='kids';if(!Array.isArray(S.ask.off))S.ask.off=[];
const ADULT=()=>S.ask.who==='adults';
// s kým uživatel nejčastěji jezdí: solo / party (S.profile.grp z průvodce, jinak odhad z profilu); děti pozná appka podle profilu (HASK)
const HASK=()=>S.profile.kids.length>0;
const GRPN={solo:'Sám / sama',party:'Skupina'},GRPS={solo:'sólo',party:'ve skupině'};
// starší profily měly ještě „Ve dvou“ a „S dětmi“, obojí je teď skupina
if(['pair','kids'].includes(S.profile.grp))S.profile.grp='party';
const GRP=()=>S.profile.grp||(HASK()||(S.profile.ad||[]).filter(a=>a.n).length>1?'party':'solo');
// bez vybraných zájmů appka doporučuje všechny druhy míst. Dřív se při přeskočení průvodce vyplnil tento výběr sám;
// kdo ho má beze změny a průvodce nedokončil, žádné zájmy nevybral
const OLDINTS=['zoo','farmy','dinoparky','skaly','vodopady','vyhlidky','vrcholy','rozhledny','hrady','zamky','science','hriste','sladke'];
const INTSA=['skaly','vodopady','vyhlidky','vrcholy','rozhledny','hrady','zriceniny','zamky','mesta','jeskyne','muzea','technika','naucne','pivovary','sladke'];
{const pr=S.profile;if(S.intro&&!S.onb&&String(pr.ints)===String(OLDINTS)&&String(pr.intsA)===String(INTSA)){pr.ints=[];pr.intsA=[]}}
// druhy míst, které se lidem bez dětí nenabízí k výběru
const KIDCAT=new Set(['herny','divadla','pohstezky','pohadky']);
const catOpts=(c,sel=[])=>Object.fromEntries(Object.entries(CAT[c][1]).filter(([k])=>HASK()||!KIDCAT.has(k)||sel.includes(k)));
// zázemí na výběr: přebalovák a hřiště jen s dětmi (nebo když už jsou zvolené)
const needOpts=()=>Object.fromEntries(Object.entries(NEED).filter(([k,v])=>HASK()||!/Přebalovák|Hřiště/.test(v)||S.profile.needs.includes(k)));
// bez dětí v profilu platí vždy režim „bez dětí“; zájmy se převezmou, ať se výběr neztratí
// kdo jede: S.ask.off = kdo je z výběru vynechaný (k:jméno dítěte, a:jméno dospělého), nově přidaní tak jedou sami od sebe
const KEYK=(k,i)=>'k:'+(k.n||'#'+i),KIN=()=>S.profile.kids.filter((k,i)=>!S.ask.off.includes(KEYK(k,i)));
const KOFF=on=>{S.ask.off=S.ask.off.filter(x=>!x.startsWith('k:')).concat(on?[]:S.profile.kids.map(KEYK))};
const whoFix=()=>{const pr=S.profile;if(HASK()){if(S.ask.who==='adults'){if(KIN().length)KOFF(false)}else if(!KIN().length)KOFF(true)}else KOFF(true);
 if(!HASK()&&S.ask.who!=='adults'){S.ask.who='adults';if(pr.intsA.length<3)pr.intsA=[...pr.ints]}
 if(HASK()&&S.ask.who==='kids'&&pr.ints.length<3&&pr.intsA.length>=3)pr.ints=[...pr.intsA];
 if(HASK()&&pr.walk>15)pr.walk=15};
// nejdelší chůze za den: při výletu rodičů bez dětí aspoň 15 km, jinak (i u lidí, co jezdí hlavně sami) přesně podle nastavení
const WALKMAX=()=>HASK()&&ADULT()&&GRP()!=='solo'?Math.max(S.profile.walk,15):S.profile.walk;
// ceny v datech jsou za 2 dospělé a 2 děti (= 3 dospělí); bez dětí se ukazuje cena na osobu
const priceOf=p=>ADULT()&&p.price?p.pa||Math.round(p.price/30)*10:p.price;
const priceTxt=p=>'asi '+priceOf(p)+' Kč'+(ADULT()?' na osobu':'');
// stupně vstupného: hodnota je vždy v ceně pro rodinu, bez dětí je popisek na osobu
const BUDG=()=>HASK()?[[0,'Nerozhoduje'],[1000,'Do 1 000 Kč'],[500,'Do 500 Kč'],[-1,'Jen zdarma']]:[[0,'Nerozhoduje'],[900,'Do 300 Kč'],[450,'Do 150 Kč'],[-1,'Jen zdarma']];
const budFix=()=>{const m=HASK()?{900:1000,450:500}:{1000:900,500:450};if(m[S.profile.budget])S.profile.budget=m[S.profile.budget]};
// prvky jen pro lidi s dětmi (třída konly) se bez dětí v profilu schovají
const kidsUI=()=>document.body&&document.body.classList.toggle('nokids',!HASK());
// děti: ukládá se rok (a měsíc) narození, věk se dopočítá sám, takže údaje nestárnou
const kidAge=k=>{const n=new Date();let a=n.getFullYear()-k.y;if(k.m&&n.getMonth()+1<k.m)a--;return Math.max(0,a)};
const kidsFix=()=>{const n=new Date();S.profile.kids.forEach(k=>{if(k.y==null&&k.a!=null&&!isNaN(+k.a)){k.y=n.getFullYear()-(+k.a);k.m=n.getMonth()+1}if(k.y!=null)k.a=kidAge(k)})};
// návštěvy: s kým (fam = s rodinou, me = bez dětí) a zda známe datum; staré záznamy se odvodí z data a narození dětí
const hKnown=h=>!(h.src&&!h.de);
// datum návštěvy: u letošních a loňských výletů celé datum, u starších stačí rok (h.dy=1, h.d = YYYY-07-01)
const YNOW=()=>new Date().getFullYear(),yearOnly=y=>+y<YNOW()-1;
const hDate=h=>!hKnown(h)?'datum neznámé':h.dy?'rok '+String(h.d).slice(0,4):dfmt(h.d);
// výběr roku + (u posledních 2 let) přesné datum; cls = prefix tříd, at = data atributy
const dateWidget=(d,dy,at='',lbl='Datum výletu')=>{const y=d?+String(d).slice(0,4):YNOW(),Y=YNOW(),ys=[];for(let x=Y;x>=1970;x--)ys.push(x);
 const exact=!yearOnly(y)||(d&&!dy);
 return `<span class="dwg"><select class="dwy" ${at} aria-label="Rok">${ys.map(x=>`<option${x===y?' selected':''}>${x}</option>`).join('')}</select>${exact?`<input type="date" class="dwd" ${at} value="${d&&!dy?esc(d):''}" max="${iso(new Date())}" aria-label="${lbl}">`:'<small class="sub">stačí rok</small>'}</span>`};
// po změně roku: starší roky jen rok, novější předvyplní den (letos dnešek, loni stejný den)
const dwYear=y=>{y=+y;if(yearOnly(y))return {d:y+'-07-01',dy:1};const t=iso(new Date());return {d:y===YNOW()?t:y+t.slice(4),dy:0}};
const birthMin=()=>{const y=S.profile.kids.filter(k=>k.y).map(k=>k.y);return y.length?Math.min(...y):null};
const hFam=h=>{if(h.w)return h.w==='fam';if(!S.profile.kids.length||!hKnown(h))return false;const b=birthMin();return b==null||+String(h.d).slice(0,4)>=b};
// dospělí v profilu (nepovinné jen jména); h.ka = kdo z dospělých na výletě byl (chybí = všichni)
const AIN=()=>AD().filter(n=>!S.ask.off.includes('a:'+n));
// komu zapsat návštěvu, když nejeli všichni (jen lidé se jménem)
const hWho=()=>{const o={w:ADULT()?'me':'fam'},a=AIN(),k=KIN().filter(x=>x.n).map(x=>x.n);if(a.length&&a.length<AD().length)o.ka=a;if(o.w==='fam'&&k.length&&KIN().length<S.profile.kids.length)o.kk=k;return o};
const AD=()=>(S.profile.ad||[]).filter(a=>a.n).map(a=>a.n);
const adHas=(n,h)=>!h.ka||h.ka.includes(n);
// h.kk = jména dětí, které na výletě byly (chybí = všechny děti)
const kidHas=(k,h)=>hFam(h)&&(!h.kk||h.kk.includes(k.n))&&(!k.y||!hKnown(h)||String(h.d)>=k.y+'-'+String(k.m||1).padStart(2,'0'));
kidsFix();whoFix();budFix();kidsUI();if(!S.fam)S.fam={t:Date.now(),str:0,wk:0};
// jednorázové volby: platí chvíli (4 hodiny, nejdéle do půlnoci nebo do data výletu), pak se appka vrátí k výchozím.
// Kdo jede, odkud, jak a jak daleko zůstává, dokud to uživatel nezmění.
const PLANK=['when','date','cats','subs','vibe','mood','mode','wx','env','multi','znf'];
const clo=x=>JSON.parse(JSON.stringify(x));
const recAsk=()=>{PLANK.forEach(k=>S.ask[k]=clo(DEF.ask[k]))};
const askSet=()=>PLANK.some(k=>k!=='date'&&!(k==='when'&&S.ask.wa)&&JSON.stringify(S.ask[k])!==JSON.stringify(DEF.ask[k]));
for(const k in DEF.ask)if(S.ask[k]===undefined)S.ask[k]=clo(DEF.ask[k]);
// dřív byla nálada „pohodová“ předvyplněná, i když ji nikdo nevybral
if(!S.ui)S.ui={};if(!S.ui.mood2){S.ui.mood2=1;if(S.ask.mood==='p')S.ask.mood='n';(S.presets||[]).forEach(x=>{if(x.a&&x.a.mood==='p')x.a.mood='n'})}
// starší verze: samostatný vlastní výlet a původní obrazovka
if(S.planOn&&S.planT)S.askT=S.planT;delete S.planOn;delete S.planT;delete S.planAsk;if(S.ui)['home','mapOff','ok'].forEach(k=>delete S.ui[k]);
if(!S.askT||Date.now()-S.askT>4*36e5||(S.ask.when==='date'&&S.ask.date&&S.ask.date<iso(new Date()))||iso(new Date(S.askT))!==iso(new Date())){recAsk();if(S.ask.from==='ob')S.ask.from='home'}
// v úplném seznamu jsou i běžné hospody a kina, názvy skupin tomu odpovídají
const subA=k=>({restaurace:'Restaurace a hospody',divadla:'Divadla a kina'})[k]||SUB[k];
const KIDONLY=new Set(['pohadky','pohstezky','mazlicci','herny','hriste','dinoparky']);
// kdo nemá pro dospělé (nebo pro děti) nastavené žádné zájmy, tomu platí ty druhé; pro dospělé bez čistě dětských míst
const IK=()=>{const p=S.profile;return ADULT()?(p.intsA.length?p.intsA:p.ints.filter(k=>!KIDONLY.has(k))):p.ints.length?p.ints:p.intsA};
let lvlCheck=null;
