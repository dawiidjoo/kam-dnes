async function main(){
const CAT={
 priroda:['Příroda',{skaly:'Skalní města',lesy:'Lesy, louky a mokřady',voda:'Jezera a řeky',jeskyne:'Jeskyně',vodopady:'Vodopády a soutěsky',naucne:'Naučné stezky',pohstezky:'Pohádkové stezky',zahrady:'Zahrady, parky a arboreta',prameny:'Studánky a prameny',stromy:'Památné stromy'}],
 vyhledy:['Výhledy',{rozhledny:'Rozhledny',vyhlidky:'Vyhlídky',vrcholy:'Vrcholy hor',koruny:'Stezky v korunách',lanovky:'Lanovky',plavby:'Plavby a půjčovny lodí',bobovky:'Bobové dráhy',hvezdarny:'Hvězdárny a planetária',lyze:'Lyžování a sáňkování'}],
 kultura:['Kultura',{hrady:'Hrady',zriceniny:'Zříceniny',zamky:'Zámky',mesta:'Historická města',skanzeny:'Skanzeny',kostely:'Kostely, kaple a synagogy',divadla:'Divadla a kina pro děti',pamatniky:'Památníky a sochy',hradiste:'Hradiště a archeologie'}],
 zabava:['Zábava a poznání',{science:'Science centra',muzea:'Muzea a galerie',technika:'Technika a doly',atrakce:'Atrakce a parky',hriste:'Hřiště, lezení a bruslení',koupaliste:'Koupaliště, aquaparky a bazény',pohadky:'Pohádková místa',hry:'Minigolf, bowling a hry',zeleznice:'Parní a úzkokolejné vláčky',herny:'Dětské herny'}],
 zvirata:['Zvířata',{zoo:'Zoo',safari:'Safari',farmy:'Farmy',akvaria:'Akvária',dinoparky:'Dinoparky',obory:'Obory a záchranné stanice',mazlicci:'Mazlíčci a krmení',kone:'Koně a poníci'}],
 jidlo:['Jídlo',{sladke:'Cukrárny a kavárny',pivovary:'Pivovary',vino:'Víno',speciality:'Pekárny a speciality',restaurace:'Výletní restaurace',farmobchody:'Farmářské obchody a trhy',samosber:'Samosběr a dýně',syrarny:'Sýrárny a mlékárny'}]};const SUB={},SUBCAT={};for(const[c,[,s]]of Object.entries(CAT))for(const[k,v]of Object.entries(s)){SUB[k]=v;SUBCAT[k]=c}
const GCOL={priroda:'#4f8a5b',vyhledy:'#4a7ea1',kultura:'#9a6548',zabava:'#7768ad',zvirata:'#c0873a',jidlo:'#b65d78'};
const IP={priroda:'<path d="M12 3l6 9h-4l4 6H6l4-6H6z"/><path d="M12 18v3"/>',vyhledy:'<path d="M9 21l3-16 3 16"/><path d="M10 15h4M10.8 10h2.4"/><path d="M8 5h8"/>',kultura:'<path d="M4 21V8h3v3h2V8h6v3h2V8h3v13z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',zabava:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5l-5.3 2.9 1.2-6-4.5-4.1 6-.7z"/>',zvirata:'<circle cx="7" cy="10" r="1.8"/><circle cx="12" cy="7" r="1.8"/><circle cx="17" cy="10" r="1.8"/><path d="M8 18c0-3 2-5 4-5s4 2 4 5c0 2-8 2-8 0z"/>',jidlo:'<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3v3M11 3v3"/>'};
const ico=(c,z=24)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[c]}</svg>`;
const ENV={auto:'Podle počasí',out:'Raději venku',in:'Raději uvnitř',any:'Je mi to jedno'};
const MOOD={a:'Aktivní',p:'Pohodová',z:'Zvídavá',d:'Dobrodružná'};
const TR={car:'Auto',pt:'Vlak / bus',bike:'Kolo',walk:'Pěšky'};
const MODE={new:'Něco nového',old:'Osvědčené',any:'Je mi to jedno'};
const WX={fc:'Podle předpovědi',sun:'Slunečno',cloud:'Zataženo',rain:'Prší'};
const KZN={'Praha':'hlavni-mesto-praha','Středočeský':'stredocesky-kraj','Jihočeský':'jihocesky-kraj','Plzeňský':'plzensky-kraj','Karlovarský':'karlovarsky-kraj','Ústecký':'ustecky-kraj','Liberecký':'liberecky-kraj','Královéhradecký':'kralovehradecky-kraj','Pardubický':'pardubicky-kraj','Vysočina':'kraj-vysocina','Jihomoravský':'jihomoravsky-kraj','Zlínský':'zlinsky-kraj','Olomoucký':'olomoucky-kraj','Moravskoslezský':'moravskoslezsky-kraj'};
const VIBE={any:'Je mi to jedno',out:'Pryč z města',gem:'Skryté klenoty',town:'Klidně ve městě'};
// velká města (střed, poloměr v km): co je uvnitř, bereme jako „ve městě“
const CITY=[[50.075,14.44,13],[49.195,16.608,8],[49.835,18.282,8],[49.747,13.378,6],[50.767,15.056,5],[49.594,17.251,5],[50.661,14.032,5],[50.209,15.832,5],[48.975,14.474,5],[50.034,15.781,5],[49.224,17.666,4],[49.396,15.591,4],[50.231,12.872,4],[50.147,14.103,3.5],[50.503,13.636,3.5],[50.64,13.825,3],[49.78,18.43,3],[49.938,17.902,3.5],[49.684,18.35,3],[49.855,18.543,3]];
// známost: 2 = davy, 1 = známé, 0 = spíš klid
const FAME2=new Set('zoopraha ntm planet petrin karlstejn krivoklat kutnahora krumlov lednice hluboka macocha pravcicka adrspach safari iqlandia vida zoobrno dolnimorava lipno pustevny bouzov choco aquapalace morsky techmania dinoplzen prachov zooostrava roznov'.split(' '));
const FAME0=new Set('amerika zajezd zehusice bileopavy tvaruzky babicka kokorin hrubaskala landek akvhk boheminium toulcuv svijany'.split(' '));
const BUSY=new Set(['zoo','atrakce','koupaliste','safari','dinoparky','science','herny']);
const MULTI={one:'Jedno místo',two:'Klidně dvě',loop:'Pěší okruh'};
const NEED={w:'WC',b:'Přebalovák',h:'Hřiště',o:'Občerstvení',d:'Pes s sebou',k:'Bezbariérový přístup',f:'Piknik nebo ohniště',v:'Pitná voda',s:'Přístřešek'};
const ADDR={'Praha 4 – Chodov':[50.031,14.491],'Praha 6 – Dejvice':[50.100,14.392],'Praha 9 – Letňany':[50.133,14.51],'Praha 5 – Stodůlky':[50.046,14.33],'Praha 10 – Strašnice':[50.073,14.49],'Praha 8 – Kobylisy':[50.125,14.45],'Praha 1 – Staré Město':[50.087,14.421],'Brno':[49.195,16.608],'Plzeň':[49.747,13.378],'Ostrava':[49.835,18.282],'Liberec':[50.767,15.056],'Hradec Králové':[50.209,15.832],'Pardubice':[50.038,15.779],'Olomouc':[49.594,17.251],'České Budějovice':[48.975,14.474],'Sázava':[49.872,14.897],'Beroun':[49.964,14.072],'Jihlava':[49.396,15.59]};
let DATA;
try{DATA=await (await fetch('data/places.json')).json()}catch(e){throw new Error('data')}
const META=DATA.meta||{};
// obce pro výběr domova: z dat (všechny obce a čtvrti velkých měst), jinak krátký vestavěný seznam
const OBCE=(()=>{const o=DATA.obce,cnt={},L=[];if(o&&o.n&&o.n.length){o.n.forEach(r=>cnt[r[0]]=(cnt[r[0]]||0)+1);o.n.forEach(r=>{const ok=o.ok[r[3]]||'';L.push({l:cnt[r[0]]>1&&ok&&ok!=='Praha'?r[0]+' (okres '+ok+')':r[0],ll:[r[1],r[2]],ok})})}
 Object.entries(ADDR).forEach(([k,v])=>{if(!L.some(x=>x.l===k))L.push({l:k,ll:v,ok:''})});L.forEach(x=>x.k=' '+String(x.l).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' '));return L})();
// přístřešky z OSM (pro déšť), z dat jako ploché pole celých čísel
const SHEL=(()=>{const f=DATA.pristresky||[],L=[];for(let i=0;i+1<f.length;i+=2)L.push([f[i]/1e4,f[i+1]/1e4]);return L})();
const nearShel=(ll,n=3,max=5)=>{const R=[];for(const q of SHEL){if(Math.abs(q[0]-ll[0])>0.05||Math.abs(q[1]-ll[1])>0.08)continue;const d=dist(ll[0],ll[1],q[0],q[1]);if(d<=max)R.push([q,d])}return R.sort((a,b)=>a[1]-b[1]).slice(0,n)};
const likes=q=>IK().length<3||q.t.some((k,i)=>(i===0||k!=='restaurace')&&IK().includes(k));
// jak daleko má smysl jet/jít, když začne pršet: autem ~12 km, na kole ~4 km, vlakem/busem a pěšky jen kousek pěšky
// déšť: nejdéle asi 20 minut rodinného času (pěšky podle tempa dětí, na kole 15 km/h, autem po silnici)
const walkKm=min=>min/(1.3*PACE());
const rainMax=()=>S.ask.tr==='car'?(20-3)*45/60/1.35:S.ask.tr==='bike'?20*15/60/1.3:walkKm(20);
const rainHow=d=>{const wm=Math.max(2,Math.round(d*1.3*PACE()));if(d<0.3)return 'hned vedle, '+mDist(d);if(wm<=15||(S.ask.tr!=='car'&&S.ask.tr!=='bike'))return mDist(d)+', pěšky asi '+wm+' min';return S.ask.tr==='car'?km1(d)+' km, autem asi '+carMin(d)+' min':km1(d)+' km, na kole asi '+Math.round(d*1.3/15*60+2)+' min'};
const carMin=km=>Math.round(km*1.35/45*60+3);
const mDist=d=>d<1?Math.max(50,Math.round(d*20)*50)+' m':km1(d)+' km';
// na cestě: začalo pršet (přístřešky a místa pod střechou u mé polohy) a bezpečí (čísla, poloha, rady); vše offline
const SOS=[['112','Tísňová linka','jednotná, i s cizím operátorem'],['155','Záchranná služba',''],['150','Hasiči',''],['158','Policie',''],['1210','Horská služba','na horách']];
function safetyHTML(){return `<div class="sos">${SOS.map(([n,t,x])=>`<button type="button" class="sosb" data-sos="${n}" data-sost="${t}">${lic('telefon',18)}<b>${n}</b><span>${t}${x?'<small>'+x+'</small>':''}</span></button>`).join('')}</div><div class="sosc" hidden></div>
<p class="sub" style="font-size:13.5px">Když nevíte, kam volat, volejte 112. Funguje i v síti jiného operátora, když ten váš nemá signál. Volejte z místa, mluvte klidně a nezavěšujte první.</p>
<div class="sosloc"><button type="button" class="small" data-sosloc>${lic('pin',16)} Kde přesně jsem (pro záchranáře)</button><div data-soslocv></div></div>
<details class="sosd"><summary>Úraz a první pomoc</summary><p>Zajistěte bezpečí sebe i ostatních, pak volejte 155. Operátor vás provede první pomocí krok za krokem. Krvácení stlačte čistou látkou. Raněného zbytečně nepřesouvejte, zakryjte ho a zahřejte.</p></details>
<details class="sosd"><summary>Ztratilo se dítě</summary><p>Ráno si dítě vyfoťte, ať víte, co mělo na sobě. Dohodněte se, kde se sejdete, když se ztratíte, a napište dítěti vaše číslo na ruku nebo na náramek. Když se ztratí, jeden zůstane na místě, kde jste ho viděli naposled, a druhý hledá. Po 10 až 15 minutách bez úspěchu volejte 158.</p></details>
<details class="sosd"><summary>Bouřka venku</summary><p>Slezte z vrcholu, rozhledny a hřebene a vylezte z vody. Neschovávejte se pod osamělým stromem, pod skalním převisem ani u stožárů. V lese zůstaňte mezi nižšími stromy, dál od nejvyšších. Na otevřeném prostoru se skrčte s nohama u sebe. Auto se zavřenými dveřmi je bezpečný úkryt.</p></details>
<details class="sosd"><summary>Klíště, zmije, vosy</summary><p>Po výletu prohlédněte sebe i děti. Klíště vytáhněte co nejdřív pinzetou a místo hlídejte, jestli se do několika týdnů neobjeví červený kruh. Po uštknutí zmijí zůstaňte v klidu, končetinu znehybněte a volejte 155. Ránu nenařezávejte ani nevysávejte. Při bodnutí do pusy nebo krku a při alergii volejte 155 hned.</p></details>
<details class="sosd"><summary>Horko, zima, bez signálu</summary><p>V horku pijte často, děti hlavně. Pomůže čepice a stín v poledne. V zimě hlídejte, jestli děti nemají mokré rukavice a studené ruce. Mapy si stáhněte do telefonu předem (Mapy.com → offline mapy) a nabijte si telefon nebo vezměte powerbanku.</p></details>`}
async function rainSheet(){const box=document.createElement('div');box.innerHTML='<p class="sub">Zjišťuji polohu…</p>';sheet('Začalo pršet',box);
 let ll=null,fromGps=true;try{const g=S.gps&&Date.now()-S.gps.t<6e5?[S.gps.ll[0],S.gps.ll[1]]:await getGPS();ll=[g[0],g[1]];if(!(S.gps&&Date.now()-S.gps.t<6e5))S.gps={ll,acc:g[2]||0,t:Date.now()};save()}catch(e){ll=start().ll;fromGps=false}
 const sh=nearShel(ll,3,walkKm(20)),dn=day(),ins=[];for(const q of P){if(!q.in||S.ign.includes(q.id)||!likes(q))continue;if(Math.abs(q.lat-ll[0])>0.2||Math.abs(q.lon-ll[1])>0.3)continue;if(q.oh){const o=ohDay(q.oh,dn);if(o&&!o.open)continue}if(q.mon&&dn.getDay()===1)continue;const d=dist(ll[0],ll[1],q.lat,q.lon);if(d<=rainMax())ins.push([q,d])}
 ins.sort((a,b)=>(a[1]-(a[0].t.some(k=>IK().includes(k))?2:0))-(b[1]-(b[0].t.some(k=>IK().includes(k))?2:0)));
 const walk=(q)=>`https://mapy.com/fnc/v1/route?mapset=outdoor&start=${ll[1]},${ll[0]}&end=${q[1]},${q[0]}&routeType=foot_hiking`;
 box.innerHTML=`${fromGps?'':'<p class="note">Polohu se nepodařilo zjistit, počítám od místa, odkud vyrážíte.</p>'}
 <h3 class="rh">${lic('prisrt',18)} Nejbližší přístřešky</h3>${sh.length?`<div class="rl">${sh.map(([q,d])=>`<a class="ri" href="${walk(q)}" target="_blank" rel="noopener"><b>Přístřešek</b><span>${mDist(d)}, pěšky asi ${Math.max(2,Math.round(d*1.3*PACE()))} min · cesta v Mapy.com</span></a>`).join('')}</div>`:`<p class="sub">${SHEL.length?'Do 20 minut chůze žádný přístřešek nevím.':'Přístřešky se načtou s příští aktualizací dat.'}</p>`}
 <h3 class="rh">${lic('domov',18)} Pod střechou poblíž</h3>${ins.length?`<div class="rl">${ins.slice(0,5).map(([q,d])=>`<button type="button" class="ri" data-show="${q.id}"><b>${esc(q.n)}</b><span>${esc(SUB[q.t[0]])} · ${rainHow(d)}</span></button>`).join('')}</div>`:`<p class="sub">${S.ask.tr==='car'?'V dojezdu':'V docházkové vzdálenosti'} nic otevřeného pod střechou nevím.${S.ask.tr==='car'?'':' Zkuste přístřešek nebo nejbližší zastávku.'}</p>`}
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
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const DEF={profile:{kids:[],addr:'Praha 1 – Staré Město',ll:null,saved:[],walk:5,stroller:false,needs:['w'],budget:0,ints:['zoo','farmy','dinoparky','skaly','vodopady','vyhlidky','vrcholy','rozhledny','hrady','zamky','science','hriste','sladke']},
hist:[],
wish:[],ign:[],snooze:{},znn:[],zn:[],zncount:0,pass:{},gps:null,
ask:{at:'now',hrs:6,maxt:null,tr:'car',mood:'p',mode:'any',wx:'fc',env:'auto',cats:[],from:'home',when:'today',date:'',multi:'one',znf:'any',vibe:'any',subs:[]},
data:{last:null},v:5};
let S;
try{S=JSON.parse(localStorage.getItem('kamdnes.app'))}catch(e){}
if(!S||!S.profile)S=JSON.parse(JSON.stringify(DEF));
if(S.ask.znf==null)S.ask.znf='any';if(S.ask.at==null)S.ask.at='now';if(S.ask.vibe==null)S.ask.vibe='any';if(!S.ign)S.ign=[];if(!S.ask.subs)S.ask.subs=[];if(!S.snooze)S.snooze={};if(!S.znn)S.znn=[];
if(S.v<5&&S.profile.ints.includes('vyhlidky'))S.profile.ints.push('vrcholy');
if(S.v<4){S.profile.ints=[...new Set(S.profile.ints.map(k=>({louky:'lesy',zriceniny:'hrady',podzemi:'technika'})[k]||k))].filter(k=>k in SUB);S.v=4}
if(S.v<5){S.profile.ints=[...new Set(S.profile.ints)].filter(k=>k in SUB);S.v=5}
// kdo jede: s dětmi / bez dětí (vlastní zájmy pro výlety dospělých)
if(!S.profile.intsA)S.profile.intsA=[];if(!S.ask.who)S.ask.who='kids';
const ADULT=()=>S.ask.who==='adults';
// děti: ukládá se rok (a měsíc) narození, věk se dopočítá sám, takže údaje nestárnou
const kidAge=k=>{const n=new Date();let a=n.getFullYear()-k.y;if(k.m&&n.getMonth()+1<k.m)a--;return Math.max(0,a)};
const kidsFix=()=>{const n=new Date();S.profile.kids.forEach(k=>{if(k.y==null&&k.a!=null&&!isNaN(+k.a)){k.y=n.getFullYear()-(+k.a);k.m=n.getMonth()+1}if(k.y!=null)k.a=kidAge(k)})};
// návštěvy: s kým (fam = s rodinou, me = bez dětí) a zda známe datum; staré záznamy se odvodí z data a narození dětí
const hKnown=h=>!(h.src&&!h.de);
const birthMin=()=>{const y=S.profile.kids.filter(k=>k.y).map(k=>k.y);return y.length?Math.min(...y):null};
const hFam=h=>{if(h.w)return h.w==='fam';if(!S.profile.kids.length||!hKnown(h))return false;const b=birthMin();return b==null||+String(h.d).slice(0,4)>=b};
const kidHas=(k,h)=>hFam(h)&&(!k.y||!hKnown(h)||String(h.d)>=k.y+'-'+String(k.m||1).padStart(2,'0'));
kidsFix();if(!S.fam)S.fam={t:Date.now(),str:0,wk:0};
// doporučení appky vs. vlastní výlet: doporučení berou jen základ (kdo, doprava, odkud, max. cesta), zbytek zadání patří vlastnímu výletu
const PLANK=['when','date','at','hrs','cats','subs','vibe','mood','mode','wx','env','multi','znf'];
const clo=x=>JSON.parse(JSON.stringify(x));
const recAsk=()=>{PLANK.forEach(k=>S.ask[k]=clo(DEF.ask[k]))};
let ASKM='plan',SUBM=false;
// vlastní výlet platí jen chvíli: po 4 hodinách, druhý den nebo po datu výletu se appka vrátí k doporučením
if(S.planOn&&(Date.now()-(S.planT||0)>4*36e5||(S.ask.when==='date'&&S.ask.date&&S.ask.date<new Date().toISOString().slice(0,10))||new Date(S.planT||0).toDateString()!==new Date().toDateString()))S.planOn=false;
if(!(S.ui&&S.ui.home==='old')&&!S.planOn)recAsk();
const IK=()=>ADULT()?S.profile.intsA:S.profile.ints;
const KIDONLY=new Set(['pohadky','pohstezky','mazlicci','herny','hriste','dinoparky']);
let lvlCheck=null;
let VER=0;const save=()=>{VER++;try{lvlCheck&&lvlCheck()}catch(e){}try{localStorage.setItem('kamdnes.app',JSON.stringify(S))}catch(e){}};

// nastavení jako samostatné obrazovky: seznam → podstránka (zpět tlačítkem i systémovým zpět)
// vlastní čárové ikony (jednotný styl celé appky, žádné emoji)
function lic(n,z=20){const D={rodina:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-1a6 6 0 0 1 12 0v1"/><circle cx="17.5" cy="10" r="2.2"/><path d="M16 21v-.5a3.8 3.8 0 0 1 6-3.1"/>',
 domov:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 zajmy:'<path d="M12 20s-7-4.4-9.2-8.7A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9.2 4.7C19 15.6 12 20 12 20z"/>',
 vzhled:'<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10" cy="7.3" r="1"/><circle cx="15" cy="7.8" r="1"/>',
 data:'<path d="M20 11a8 8 0 0 0-14.7-4.4L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.7 4.4L20 16"/><path d="M20 21v-5h-5"/>',
 napoveda:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 4"/><path d="M12 17.4v.1"/>',
 dotaznik:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 import:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>',
 zaloha:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
 soukromi:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>',
 nast:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 foto:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 pin:'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
 kompas:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
 offline:'<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12a10 10 0 0 1 13 0"/><path d="M9 15.5a5 5 0 0 1 6 0"/><path d="M12 19h.01"/><path d="M3 3l18 18"/>',
 destnik:'<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v7a2 2 0 0 1-4 0"/>',
 pohar:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M9 20h6M10 17h4"/>',
 vlajka:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
 stit:'<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M12 8v5M9.5 10.5h5"/>',
 telefon:'<path d="M5 4h3.5l1.5 4-2 1.3a11 11 0 0 0 6.7 6.7L16 14l4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
 prisrt:'<path d="M3 11l9-6 9 6"/><path d="M6 9.5V20M18 9.5V20"/><path d="M4 20h16"/>'};
 return `<svg class="lic" viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[n]||''}</svg>`}
const SGRP=[['Naše rodina',[['rodina',lic('rodina')],['domov',lic('domov')],['zajmy',lic('zajmy')],['bezpeci',lic('stit')]]],['Aplikace',[['vzhled',lic('vzhled')],['data',lic('data')],['napoveda',lic('napoveda')],['dotaznik',lic('dotaznik')]]],['Data a soukromí',[['import',lic('import')],['zaloha',lic('zaloha')],['soukromi',lic('soukromi')]]]];
const slist=()=>{$('#slist').innerHTML=SGRP.map(([t,rows])=>`<h3 class="slh">${t}</h3><div class="sl">${rows.map(([g,i])=>{const d=document.getElementById('g-'+g);return d?`<button type="button" class="srow" data-sg="${g}"><span class="si">${i}</span><span class="stx"><b>${esc(d.dataset.t)}</b><span>${esc(d.dataset.s)}</span></span><span class="sch">›</span></button>`:''}).join('')}</div>`).join('')};
const sclose=()=>{document.querySelectorAll('.spage').forEach(x=>x.hidden=true);$('#slist').hidden=false;$('#v-nast .head2').hidden=false};
const openGrp=(g,push=true)=>{const d=document.getElementById('g-'+g);if(!d)return;$('#slist').hidden=true;$('#v-nast .head2').hidden=true;document.querySelectorAll('.spage').forEach(x=>x.hidden=x!==d);d.classList.remove('enter');void d.offsetWidth;d.classList.add('enter');scrollTo({top:0});if(push)history.pushState({sg:g},'','#nast/'+g)};
addEventListener('popstate',e=>{if(!$('#v-nast').hidden){if(e.state&&e.state.sg)openGrp(e.state.sg,false);else sclose()}});
const show=(v,grp)=>{if(v==='profil'){v='nast';grp=grp||'rodina'}if(grp==='potreby')grp='rodina';if(v==='data'){v='nast';grp=grp||'data'}document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===v));['dnes','nast','hist','sbirka'].forEach(x=>{const el=$('#v-'+x),on=x===v;if(on&&el.hidden){el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter')}el.hidden=!on});document.body.dataset.view=v;if(v==='nast'&&!grp)sclose();scrollTo({top:0});if(v==='hist')renderHist();if(v==='nast'){tfUI();renderData();if(grp)openGrp(grp)}if(v==='sbirka'&&SBV!==VER){renderSb();SBV=VER}if(v==='dnes'){drawFrom();const k=VER+'|'+iso(new Date());if(RUNV!==k){run();RUNV=VER+'|'+iso(new Date())}else setTimeout(()=>{try{MAP.invalidateSize()}catch(e){}},0)}};
// při přepínání záložek nepřepočítáváme nic, co se od minula nezměnilo (na mobilu to sekalo)
let SBV=-1,RUNV='';
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{show(b.dataset.v);history.replaceState(null,'','#'+b.dataset.v)});

const DRAWS=new Map();
const chips=(el,opts,get,set,multi)=>{const draw=()=>{el.innerHTML=Object.entries(opts).map(([k,v])=>`<button type="button" data-k="${esc(k)}" aria-pressed="${multi?get().includes(k):get()===k}">${esc(v)}</button>`).join('')};draw();el.onclick=e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.k);draw()};if(el.closest&&el.closest('#ask'))DRAWS.set(el,draw);return draw};
const tog=(arr,k)=>{const j=arr.indexOf(k);j<0?arr.push(k):arr.splice(j,1);save()};
const fmt=m=>{m=Math.round(m/5)*5;return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
const km1=x=>String(Math.round(x*10)/10).replace('.',',');

// odkud
const llOf=o=>o&&(o.ll||ADDR[o.a]||(OBCE.find(x=>x.l===o.a)||{}).ll)||ADDR['Praha 1 – Staré Město'];
const fromOpts=()=>{const o={home:'Domov',gps:'Kde jsem teď'};S.profile.saved.forEach((s,i)=>{if(s.n)o['s'+i]=s.n});return o};
const start=()=>{const f=S.ask.from;if(f==='gps'&&S.gps)return{n:'Vaše poloha',ll:S.gps.ll,key:'gps'};
 if(f[0]==='s'){const s=S.profile.saved[+f.slice(1)];if(s)return{n:s.n,ll:llOf(s),key:s.n}}
 return{n:'Domov',ll:llOf({a:S.profile.addr,ll:S.profile.ll}),key:'home'}};
const exact=()=>false;
const getGPS=()=>new Promise((ok,no)=>{if(!navigator.geolocation)return no(new Error('Zařízení neumí zjistit polohu.'));navigator.geolocation.getCurrentPosition(p=>ok([+p.coords.latitude.toFixed(4),+p.coords.longitude.toFixed(4),Math.round(p.coords.accuracy)]),e=>no(new Error(e.code===1?'Přístup k poloze je zakázaný. Povolte ho v nastavení prohlížeče.':'Polohu se nepodařilo zjistit.')),{enableHighAccuracy:true,timeout:15000,maximumAge:300000})});
// karta polohy: kde to je (okres, poblíž), souřadnice, přesnost, malá mapa s posuvným špendlíkem; nic se neodesílá
function whereTxt(ll){let b=null,bd=1e9;for(const q of P){const d=(q.lat-ll[0])**2+((q.lon-ll[1])*.64)**2;if(d<bd){bd=d;b=q}}let a=null,ad=3;for(const x of OBCE){const d=dist(ll[0],ll[1],x.ll[0],x.ll[1]);if(d<ad){ad=d;a=x.l.replace(/ \(okres .*\)$/,'')}}
 const ok=b?(b.okres==='Praha'?'Praha':'okres '+b.okres+(b.kraj?', '+b.kraj+' kraj':'')):'';return a&&ok&&!ok.startsWith('Praha')?'poblíž '+a+' · '+ok:a?'poblíž '+a:ok}
function locBox(el,ll,o){o=o||{};if(el._m){el._m.remove();el._m=null}if(!ll){el.innerHTML=o.empty||'';return}
 const c=ll[0].toFixed(5)+', '+ll[1].toFixed(5),acc=o.acc;
 el.innerHTML=`<div class="locc"><div class="locm"></div><div class="loct"><b>${esc(o.title||'Poloha')}</b><span>${esc(whereTxt(ll))}</span><span class="locg">${c}${acc?' · přesnost ±'+acc+' m':''}</span>${acc>150?'<span class="locw">GPS je teď nepřesná. Posuňte špendlík na mapě na správné místo.</span>':''}${o.note?`<span class="sub">${o.note}</span>`:''}<span class="loca"><a href="https://mapy.com/fnc/v1/showmap?mapset=outdoor&center=${ll[1]},${ll[0]}&zoom=16&marker=true" target="_blank" rel="noopener">Ukázat v Mapy.com</a><button type="button" class="linkb" data-cpll="${c}">Kopírovat souřadnice</button></span></div></div>`;
 el.querySelector('[data-cpll]').onclick=e=>{const t=e.target;(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>{t.textContent='Zkopírováno ✓'},()=>{t.textContent=c})};
 if(typeof L==='undefined')return;const md=el.querySelector('.locm');try{const CF=window.KAMDNES_CONFIG||{};const m=L.map(md,{zoomControl:false,attributionControl:false,dragging:true,scrollWheelZoom:false,doubleClickZoom:true}).setView(ll,o.z||(acc&&acc>300?14:15));
 (CF.mapyKey?L.tileLayer(`https://api.mapy.com/v1/maptiles/outdoor/256/{z}/{x}/{y}?apikey=${CF.mapyKey}`,{maxZoom:18,crossOrigin:true}):L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,crossOrigin:true})).addTo(m);
 if(acc)L.circle(ll,{radius:acc,color:'#2f5d50',weight:1,fillOpacity:.08,interactive:false}).addTo(m);
 const mk=L.marker(ll,{draggable:!!o.onMove,icon:L.divIcon({className:'',html:'<div class="lpin"></div>',iconSize:[22,22],iconAnchor:[11,11]})}).addTo(m);
 if(o.onMove)mk.on('dragend',()=>{const q=mk.getLatLng();o.onMove([+q.lat.toFixed(5),+q.lng.toFixed(5)])});
 el._m=m;if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(md.clientWidth){m.invalidateSize();m.setView(mk.getLatLng(),m.getZoom())}});ro.observe(md)}}catch(e){md.remove()}}
let drawFrom=()=>{};
{const el=$('#from');drawFrom=()=>{if(!fromOpts()[S.ask.from])S.ask.from='home';chips(el,fromOpts(),()=>S.ask.from,k=>{S.ask.from=k;save();if(k==='gps')locate();else fromNote()});fromNote()}}
const locate=async()=>{$('#fromv').textContent='Zjišťuji polohu…';try{const g=await getGPS();S.gps={ll:[g[0],g[1]],acc:g[2],t:Date.now()};save();fromNote()}catch(e){$('#fromv').textContent=e.message}};
const fromNote=()=>{const s=start(),fv=$('#fromv');if(S.ask.from==='gps'&&S.gps){locBox(fv,S.gps.ll,{title:'Vyrážíme odsud',acc:S.gps.acc,note:'Špendlík můžete posunout. Časy cesty jsou odhad ze vzdálenosti.',onMove:ll=>{S.gps.ll=ll;S.gps.acc=0;save();fromNote()}});return}if(fv._m){fv._m.remove();fv._m=null}fv.textContent=S.ask.from==='gps'?(S.gps?'Poloha z GPS (přesnost asi '+S.gps.acc+' m). Časy cesty jsou odhad ze vzdálenosti.':'Poloha zatím není zjištěná.'):S.ask.from==='home'?'Domov: '+(S.profile.ll&&S.profile.lls!=='obec'?'uložená poloha, '+whereTxt(S.profile.ll):S.profile.addr)+' · časy cesty odhadem':s.n+': '+((S.profile.saved[+S.ask.from.slice(1)]||{}).ll?'vlastní poloha':(S.profile.saved[+S.ask.from.slice(1)]||{}).a)+' · časy odhadem'};

// kdy
const MON=['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'];
const DOW=['neděle','pondělí','úterý','středa','čtvrtek','pátek','sobota'];
const nextDow=n=>{const d=new Date();d.setDate(d.getDate()+((n-d.getDay()+7)%7));return d};
const day=()=>{const w=S.ask.when;if(w==='sat')return nextDow(6);if(w==='sun')return nextDow(0);if(w==='date'&&S.ask.date)return new Date(S.ask.date+'T12:00');return new Date()};
const DOWA=['neděli','pondělí','úterý','středu','čtvrtek','pátek','sobotu'],DOWL=['v neděli','v pondělí','v úterý','ve středu','ve čtvrtek','v pátek','v sobotu'];
const dayTxt=(loc)=>{const d=day();return S.ask.when==='today'?'dnes':(loc?DOWL:DOWA)[d.getDay()]+' '+d.getDate()+'. '+(d.getMonth()+1)+'.'};
chips($('#who'),{kids:'S dětmi',adults:'Bez dětí'},()=>S.ask.who,k=>{S.ask.who=k;save()});
chips($('#when'),{today:'Dnes',sat:'Sobota',sun:'Neděle',date:'Jiný den'},()=>S.ask.when,k=>{S.ask.when=k;$('#wdate').hidden=k!=='date';save();wxl()});
// čas odjezdu posuvníkem: úplně vlevo „hned“, pak 6:00–21:00 po čtvrthodinách
const atUI=()=>{const a=S.ask.at,r=$('#atr');r.value=a==='now'||a==null?0:Math.round((+a-360)/15)+1;$('#atv').textContent=a==='now'||a==null?'Hned':'v '+hm(+a)};
$('#atr').oninput=e=>{const v=+e.target.value;S.ask.at=v===0?'now':360+(v-1)*15;save();atUI()};atUI();
$('#wdate').hidden=S.ask.when!=='date';$('#wdate').value=S.ask.date||iso(new Date());$('#wdate').min=iso(new Date());
$('#wdate').onchange=e=>{S.ask.date=e.target.value;save();wxl()};
const wxl=()=>{$('#wxl').textContent='Počasí '+dayTxt(1)};wxl();

chips($('#tr'),TR,()=>S.ask.tr,k=>{S.ask.tr=k;save();fromNote()});
chips($('#multi'),MULTI,()=>S.ask.multi,k=>{S.ask.multi=k;save()});
chips($('#mood'),MOOD,()=>S.ask.mood,k=>{S.ask.mood=k;save()});
chips($('#mode'),MODE,()=>S.ask.mode,k=>{S.ask.mode=k;save()});
chips($('#wx'),WX,()=>S.ask.wx,k=>{S.ask.wx=k;save()});
chips($('#env'),ENV,()=>S.ask.env,k=>{S.ask.env=k;save()});
chips($('#vibe'),VIBE,()=>S.ask.vibe,k=>{S.ask.vibe=k;save()});
const drawSubs=()=>{const o={};S.ask.cats.forEach(c=>Object.assign(o,CAT[c][1]));S.ask.subs=S.ask.subs.filter(k=>k in o);$('#subsw').hidden=!S.ask.cats.length;chips($('#subs'),o,()=>S.ask.subs,k=>tog(S.ask.subs,k),true)};
chips($('#cats'),Object.fromEntries(Object.entries(CAT).map(([k,v])=>[k,v[0]])),()=>S.ask.cats,k=>{tog(S.ask.cats,k);drawSubs()},true);drawSubs();
// oblíbená zadání
const PK=['who','when','hrs','maxt','tr','vibe','cats','subs','mood','mode','wx','env','multi','znf','from'];
const drawAsk=()=>{DRAWS.forEach(d=>d());typeof atUI==='function'&&atUI();drawSubs();hrs.value=S.ask.hrs;hl();maxt.value=S.ask.maxt==null?7:Math.max(0,MAXT.indexOf(S.ask.maxt));ml();$('#wdate').hidden=S.ask.when!=='date';wxl();try{fromNote()}catch(e){}};
const askMode=m=>{ASKM=m;const f=$('#ask');f.classList.toggle('basemode',m==='base');f.querySelector('.h2row h2').textContent='Kdo jede';$('#askgo').textContent=m==='base'?'Uložit a doporučit':'Najít výlety';if(m==='base')f.querySelector('details.more').open=true};
const pName=()=>[ADULT()?'Bez dětí':'',{today:'Dnes',sat:'Sobota',sun:'Neděle',date:'Jiný den'}[S.ask.when],S.ask.at&&S.ask.at!=='now'?'od '+hm(+S.ask.at):'',S.ask.hrs+' h',TR[S.ask.tr],S.ask.maxt!=null?'max '+fmt(S.ask.maxt):'',S.ask.cats.map(c=>CAT[c][0]).join('+')].filter(Boolean).join(' · ');
function drawPresets(){if(!S.presets)S.presets=[];$('#presets').innerHTML=S.presets.map((x,i)=>`<span class="pchip"><button type="button" data-pi="${i}">${esc(x.n)}</button><button type="button" class="px" data-pdel="${i}" aria-label="Smazat">×</button></span>`).join('')}
$('#presets').onclick=e=>{const d=e.target.closest('[data-pdel]');if(d){S.presets.splice(+d.dataset.pdel,1);save();drawPresets();return}const b=e.target.closest('[data-pi]');if(!b)return;const x=S.presets[+b.dataset.pi];PK.forEach(k=>{if(k in x.a)S.ask[k]=JSON.parse(JSON.stringify(x.a[k]))});if(V2()){SUBM=true;S.planOn=true;S.planT=Date.now();S.planAsk={};PLANK.forEach(k=>S.planAsk[k]=clo(S.ask[k]));HOMEALL=true;shclose()}save();drawAsk();run().then(()=>$('#map').scrollIntoView({block:'start',behavior:'smooth'}))};
$('#psave').onclick=()=>{const n=prompt('Název zadání:',pName());if(!n)return;const a={};PK.forEach(k=>a[k]=JSON.parse(JSON.stringify(S.ask[k])));if(!S.presets)S.presets=[];S.presets.push({n:n.trim().slice(0,40),a});save();drawPresets()};
drawPresets();
chips($('#needs'),NEED,()=>S.profile.needs,k=>tog(S.profile.needs,k),true);
$('#ints').innerHTML=Object.entries(CAT).map(([c,[n]])=>`<details class="grp" style="--gc:${GCOL[c]}"><summary>${ico(c)}<span>${n}</span><span class="cnt" data-cnt="${c}"></span></summary><button type="button" class="gh" data-c="${c}"></button><div class="chips${Object.keys(CAT[c][1]).length>6?' short':''}" data-cat="${c}"></div>${Object.keys(CAT[c][1]).length>6?`<button type="button" class="linkb more6" data-more6>Další (${Object.keys(CAT[c][1]).length-6})</button>`:''}</details>`).join('');
let EDW='kids';const EI=()=>EDW==='adults'?S.profile.intsA:S.profile.ints;
const cnts=()=>document.querySelectorAll('#ints .grp').forEach(g=>{const c=g.querySelector('.chips').dataset.cat,ks=Object.keys(CAT[c][1]),n=ks.filter(k=>EI().includes(k)).length;g.querySelector('.cnt').textContent=n+'/'+ks.length+' vybráno';g.querySelector('.gh').textContent=n===ks.length?'Zrušit celou skupinu':'Vybrat celou skupinu'});
const drawInts=()=>{document.querySelectorAll('#ints .chips').forEach(el=>chips(el,CAT[el.dataset.cat][1],()=>EI(),k=>{tog(EI(),k);cnts()},true));cnts()};
drawInts();
$('#ints').addEventListener('click',e=>{const m6=e.target.closest('[data-more6]');if(m6){const ch=m6.previousElementSibling,open=ch.classList.toggle('short');m6.textContent=open?'Další ('+(ch.children.length-6)+')':'Méně';return}const g=e.target.closest('.gh');if(!g)return;const ks=Object.keys(CAT[g.dataset.c][1]),arr=EI(),all=ks.every(k=>arr.includes(k));const nx=arr.filter(k=>!ks.includes(k));if(!all)nx.push(...ks);if(EDW==='adults')S.profile.intsA=nx;else S.profile.ints=nx;save();drawInts()});
chips($('#edw'),{kids:'S dětmi',adults:'Bez dětí'},()=>EDW,k=>{EDW=k;$('#edwn').hidden=k!=='adults';drawInts()});
const hrs=$('#hrs');hrs.value=S.ask.hrs;
const hl=()=>{$('#hrsv').textContent=hrs.value+(hrs.value<5?' hodiny':' hodin')};hl();
hrs.oninput=()=>{S.ask.hrs=+hrs.value;hl();save()};
const MAXT=[15,30,45,60,90,120,180,null],maxt=$('#maxt');
maxt.value=S.ask.maxt==null?7:Math.max(0,MAXT.indexOf(S.ask.maxt));
const ml=()=>{const v=MAXT[maxt.value];$('#maxtv').textContent=v==null?'Bez limitu':v<60?v+' minut':fmt(v)};ml();
maxt.oninput=()=>{S.ask.maxt=MAXT[maxt.value];ml();save()};

// geo
const dist=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return Math.sqrt(x*x+y*y)*6371};
// obvyklý čas přímo na místě (bez cesty pěšky), od–do v minutách; jen orientačně, nikomu ho nevnucujeme
const ONSITE={hrady:[60,120],zriceniny:[30,60],zamky:[60,120],mesta:[60,180],skanzeny:[60,120],kostely:[15,30],rozhledny:[15,40],vyhlidky:[10,30],pohstezky:[60,120],pohadky:[60,120],mazlicci:[30,60],
 vrcholy:[15,40],koruny:[45,90],lanovky:[30,60],plavby:[45,90],skaly:[30,90],lesy:[60,120],voda:[60,180],jeskyne:[45,75],vodopady:[15,40],naucne:[45,120],science:[120,240],muzea:[45,90],
 technika:[60,120],atrakce:[120,240],hriste:[45,120],koupaliste:[120,240],zoo:[150,240],safari:[120,240],farmy:[45,90],akvaria:[45,90],dinoparky:[60,120],obory:[45,90],sladke:[20,45],
 pivovary:[45,90],prameny:[10,20],zahrady:[45,90],bobovky:[30,60],hvezdarny:[60,90],divadla:[60,90],hry:[45,90],zeleznice:[60,120],kone:[45,90],samosber:[45,90],syrarny:[20,45],
 stromy:[5,15],lyze:[120,240],pamatniky:[5,15],hradiste:[20,45],herny:[60,150],vino:[45,90],speciality:[20,40],restaurace:[45,90],farmobchody:[15,30]};
const onsite=p=>ONSITE[p.t[0]]||[Math.round(p.stay*0.5),p.stay];
// pro plánování: střed času na místě + chůze tam a zpět dospělým tempem (dětské tempo se přičítá zvlášť)
P.forEach(p=>{const o=onsite(p);p.stay=Math.round((o[0]+o[1])/2+(p.w||0)*15)});
P.forEach(p=>{p.urb=p.okres==='Praha'||CITY.some(([a,b,r])=>dist(a,b,p.lat,p.lon)<r);p.fame=p.cur?(FAME2.has(p.id)?2:FAME0.has(p.id)?0:1):(p.f!=null?p.f:p.wiki?1:0)});
const travel=(km,tr,p)=>{
 if(tr==='car')return p.dp==null?null:km*1.3/70*60+10;
 if(tr==='pt')return (p.pt||km<12)?km*1.35/50*60+25:null;
 if(tr==='bike')return km<=35?km*1.25/15*60:null;
 return km<=6?km*1.2*PACE():null};
// oprava odhadu času cesty podle skutečných cest z historie (medián skutečnost/odhad)
const TF={};const tfCalc=()=>{for(const tr of Object.keys(TR)){const x=S.hist.filter(h=>h.tt&&h.te&&(h.tr||'car')===tr).map(h=>h.tt/h.te).sort((a,b)=>a-b);if(!x.length){TF[tr]={f:1,n:0};continue}const n=x.length,med=n%2?x[(n-1)/2]:(x[n/2-1]+x[n/2])/2;const f=1+(Math.max(0.7,Math.min(1.8,med))-1)*Math.min(1,x.length/3);TF[tr]={f,n:x.length}}};
const tFrom=(ll,p)=>{const km=dist(ll[0],ll[1],p.lat,p.lon);let t=travel(km,S.ask.tr,p);if(t!=null&&exact())t=Math.round(t*(0.88+((p.lat*1000+p.lon*100)%25)/100));if(t!=null&&S.ask.tr!=='walk'&&TF[S.ask.tr])t*=TF[S.ask.tr].f;return t};
const dock=p=>S.ask.tr==='pt'?p.ds:(p.dp??0);
const walkTot=p=>2*dock(p)+p.w;
// tempo chůze rodiny v min/km: vlastní nastavení, jinak odhad podle nejmladšího dítěte
const autoPace=()=>{const a=S.profile.kids.map(k=>+k.a).filter(x=>!isNaN(x)),y=a.length?Math.min(...a):99;return y<4?30:y<6?24:y<9?19:y<12?17:15};
const PACE=()=>ADULT()?Math.min(15,S.profile.pace||15):(S.profile.pace||autoPace());

// offline data
// otevírací doba z OpenStreetMap (běžné zápisy; co nepřečteme, bereme jako neznámé)
const MN='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),DN='Su Mo Tu We Th Fr Sa'.split(' ');
const RM='(?:'+MN.join('|')+')(?:\\s*\\d{1,2})?',RMR=RM+'(?:\\s*-\\s*'+RM+')?',RD='(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)',RDR=RD+'(?:\\s*-\\s*'+RD+')?';
const reM=new RegExp('^('+RMR+'(?:\\s*,\\s*'+RMR+')*)\\s*:?\\s*'),reD=new RegExp('^('+RDR+'(?:\\s*,\\s*'+RDR+')*)(?=\\s|$)\\s*');
const mval=(x,end)=>{const m=x.trim().match(/^([A-Z][a-z]{2})\s*(\d{1,2})?$/);return m?(MN.indexOf(m[1])+1)*100+(m[2]?+m[2]:end?31:1):null};
function ohRule(r,d){
 let s=r.trim(),mOk=true,dOk=true,any=false;const cur=(d.getMonth()+1)*100+d.getDate(),wd=d.getDay();
 let m=s.match(reM);if(m){any=true;mOk=m[1].split(',').some(g=>{const [a,b]=g.split('-');const x=mval(a,false),y=b?mval(b,true):(/\d/.test(a)?x:mval(a,true));if(x==null||y==null)throw 0;return x<=y?cur>=x&&cur<=y:cur>=x||cur<=y});s=s.slice(m[0].length)}
 m=s.match(reD);if(m){any=true;dOk=m[1].split(',').some(g=>{const [a,b]=g.split('-').map(x=>x.trim());if(a==='PH'||a==='SH')return false;const x=DN.indexOf(a),y=b?DN.indexOf(b):x;if(x<0||y<0)return false;return x<=y?wd>=x&&wd<=y:wd>=x||wd<=y});s=s.slice(m[0].length)}
 s=s.trim();
 if(/^(off|closed)$/i.test(s))return mOk&&dOk?{open:false}:null;
 const tm=s.match(/^\d{1,2}:\d\d\s*-\s*\d{1,2}:\d\d\+?(\s*,\s*\d{1,2}:\d\d\s*-\s*\d{1,2}:\d\d\+?)*$/);
 if(!tm&&!(s===''&&any)&&!/^(open|sunrise-sunset|24\/7)$/i.test(s))throw 0;
 if(!(mOk&&dOk))return null;
 return {open:true,txt:tm?s.replace(/\s/g,'').replace(/,/g,', ').replace(/-/g,'–'):''};
}
const ohCache=new Map();
function ohDay(oh,d){
 const key=oh+'|'+iso(d);if(ohCache.has(key))return ohCache.get(key);
 let res=null;
 try{if(/^24\/7$/.test(oh.trim()))res={open:true,txt:'nonstop'};else{let hit=null,cnt=0;for(const r of oh.split(/;|\|\|/)){if(!r.trim())continue;cnt++;const x=ohRule(r,d);if(x)hit=x}res=cnt?(hit||{open:false}):null}}catch(e){res=null}
 ohCache.set(key,res);return res;
}
const closeAt=txt=>{const m=[...String(txt).matchAll(/(\d{1,2}):(\d\d)–(\d{1,2}):(\d\d)/g)].pop();if(!m)return null;const o=+m[1]*60+ +m[2],c=+m[3]*60+ +m[4];return c>o?c:null};
// čas odjezdu (minuty od půlnoci): „hned“ dnes = teď, jiný den = 9:00
const depMin=()=>{const a=S.ask.at;if(a&&a!=='now')return +a;if(S.ask.when==='today'){const n=new Date();return n.getHours()*60+n.getMinutes()}return 540};
// západ slunce pro střed Česka (přibližně, ± 15 min), v místním čase
const sunsetMin=d=>{const N=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),r=Math.PI/180,dec=-23.44*Math.cos(2*Math.PI/365*(N+10))*r,lat=49.8*r;
 const cosH=(Math.sin(-0.83*r)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)),H=Math.acos(Math.max(-1,Math.min(1,cosH)))/r;
 const jan=new Date(d.getFullYear(),0,1).getTimezoneOffset(),dst=d.getTimezoneOffset()<jan?60:0;return Math.round(12*60+H*4+dst-(15.5-15)*4)};
function hm(m){return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
const openOn=(p,d,arr)=>{const m=d.getMonth()+1;if(p.sez){const [a,b]=p.sez.split('-').map(Number);if(m<a||m>b)return 'mimo sezónu'}if(p.mon&&d.getDay()===1)return 'v pondělí zavřeno';
 if(p.oh){const o=ohDay(p.oh,d);if(o&&!o.open)return 'ten den zavřeno';if(o&&o.txt){const td=iso(d)===iso(new Date()),c=closeAt(o.txt),n=new Date(),A=arr!=null?arr:td?n.getHours()*60+n.getMinutes():null;if(c!=null&&A!=null&&A>c-60)return td&&S.ask.at==='now'?'dnes už zavírá':'v tu dobu už zavřeno'}}
 return ''};
const sezTxt=p=>{const [a,b]=p.sez.split('-').map(Number);return MON[a-1]+'–'+MON[b-1]};
const dfmt=s=>{const [y,m,d]=s.split('-');return +d+'. '+(+m)+'. '+y};
const age=()=>META.generated?Math.round((Date.now()-new Date(META.generated+'T12:00').getTime())/864e5):0;
const pill=()=>{const on=navigator.onLine,n=age(),full=`${on?'Online':'Offline'}, data z ${META.generated?dfmt(META.generated):'?'}${n>=35?', čas aktualizovat':''}`;const el=$('#pill');el.innerHTML=`<span class="pdot ${on?'on':''}"></span>${n>=35?' Aktualizovat':''}`;el.title=full;el.setAttribute('aria-label',full+'. Otevřít nastavení dat')};
window.addEventListener('online',pill);window.addEventListener('offline',pill);
$('#pill').onclick=()=>{show('nast','data');history.replaceState(null,'','#nast')};
// nastavení: otevřená vždy jen jedna kategorie
{const g=document.getElementById('g-bezpeci');if(g){const b=g.querySelector('.sbody');b.innerHTML=safetyHTML();safetyWire(b)}}
slist();$('#slist').onclick=e=>{const b=e.target.closest('[data-sg]');if(b)openGrp(b.dataset.sg)};
document.querySelectorAll('[data-sback]').forEach(b=>b.onclick=()=>{if(history.state&&history.state.sg)history.back();else sclose()});
// vyskakovací panel (zespodu na mobilu, uprostřed na počítači)
let SHN=null;const sheet=(title,node)=>{const m=$('#sheet');$('#sht').textContent=title;const b=$('#shb');b.innerHTML='';if(typeof node==='string')b.innerHTML=node;else b.appendChild(node);m.hidden=false;m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');document.body.classList.add('noscroll')};
const shclose=()=>{const m=$('#sheet');if(m.hidden)return;m.hidden=true;document.body.classList.remove('noscroll');if(SHN){SHN.home.appendChild(SHN.el);SHN.cb&&SHN.cb();SHN=null}};
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-shclose]')){shclose();return}if(e.target.closest('#shb button, #shb a, #shb [data-photo]'))resClick(e)});
addEventListener('keydown',e=>{if(e.key==='Escape')shclose()});
// „Upřesnit“ ve formuláři otevře panel (prvky se přesunou, takže všechna nastavení dál fungují)
{const d=document.querySelector('#ask details.more');if(d){const box=document.createElement('div');box.className='upbox';[...d.children].filter(x=>x.tagName!=='SUMMARY').forEach(x=>box.appendChild(x));d.appendChild(box);
 d.querySelector('summary').addEventListener('click',e=>{e.preventDefault();SHN={el:box,home:d,cb:()=>{try{fromNote()}catch(x){}}};const w=document.createElement('div');w.appendChild(box);w.insertAdjacentHTML('beforeend','<button type="button" class="go" data-shclose style="margin-top:18px">Hotovo</button>');SHN.el=box;sheet('Upřesnit hledání',w)})}}
// vzhled: motivy a světlý/tmavý režim
const THEMES={les:['Les','zelená a meruňková','#2f5d50','#f0a24f','#f5f3ee'],jezero:['Jezero','modrá a slunečná žlutá','#2d5d7b','#e9b44c','#f2f5f7'],vres:['Vřes','švestková a korálová','#6b4e71','#e58f6f','#f6f3f4'],pisek:['Písek','terakota a okr','#8a4b2f','#d9a441','#f7f2ea']};
const applyTheme=()=>{const u=S.ui||{};document.documentElement.dataset.theme=u.theme||'les';document.documentElement.style.colorScheme=u.mode==='light'?'light':u.mode==='dark'?'dark':'light dark';const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=getComputedStyle(document.documentElement).getPropertyValue('--pineb').trim()||mc.content};
const drawThemes=()=>{const cur=(S.ui&&S.ui.theme)||'les';$('#themes').innerHTML=Object.entries(THEMES).map(([k,[n,d,a,b,c]])=>`<button type="button" class="thm" data-th="${k}" aria-pressed="${k===cur}"><span class="tsw" style="background:linear-gradient(135deg,${c} 0 40%,${a} 40% 75%,${b} 75%)"></span><b>${n}</b><span>${d}</span></button>`).join('')};
// nová hlavní obrazovka: výsledek hned, velké fotky, řádky kolekcí; formulář pod „Upravit“
const V2=()=>!(S.ui&&S.ui.home==='old');
let HOMEALL=false,HOMEMAP=false;
const homeMode=()=>{const on=V2();document.body.classList.toggle('v2',on);document.body.classList.toggle('v2all',on&&HOMEALL);document.body.classList.toggle('v2map',on&&HOMEMAP);$('#home').hidden=!on};
chips($('#hmode'),{new:'Nová',old:'Původní'},()=>V2()?'new':'old',k=>{S.ui=S.ui||{};S.ui.home=k;save();homeMode();homeRender()});
const SI=(d,z=15)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SIC={car:'<path d="M3 15.5v-3.5l2.6-5h8.6l4.3 5H21v3.5"/><path d="M5 15.5h-2M9 15.5h6M21 15.5h-2"/><path d="M4.5 12h15.5M11 7v5"/><circle cx="7" cy="16" r="2"/><circle cx="17" cy="16" r="2"/>',
 pt:'<rect x="5.5" y="3" width="13" height="13.5" rx="3"/><path d="M5.5 10.5h13"/><path d="M9 20.5l1.5-4M15 20.5l-1.5-4"/><path d="M9 13.5h.01M15 13.5h.01"/>',
 bike:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l3.5-7h6L18 16M9.5 9l3.5 7H6M14 6h2.5"/>',
 walk:'<circle cx="13.5" cy="4.5" r="1.7"/><path d="M9 21l2.5-6.5 3 2.5v4"/><path d="M7.5 12l2.5-3.5 4.5.5 2 3.5"/><path d="M11.5 14.5L10 8.5"/>',
 coin:'<path d="M3 9V7a1.5 1.5 0 011.5-1.5h15A1.5 1.5 0 0121 7v2a3 3 0 000 6v2a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 17v-2a3 3 0 000-6z"/><path d="M15 6v12" stroke-dasharray="1.8 2.2"/>',
 roof:'<path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
 wc:'<rect x="2.5" y="6" width="19" height="12" rx="3.5"/><text x="12" y="15.2" font-size="7.6" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none" font-family="Nunito,sans-serif">WC</text>'};
// turistická známka: kulatá dřevěná placka s číslem (v duchu českých známek)
const znBadge=(p,z=18)=>`<svg class="zbadge" viewBox="0 0 40 40" width="${z}" height="${z}" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#b07a45"/><circle cx="20" cy="20" r="15.5" fill="#f4e6c8" stroke="#7a4e24" stroke-width="1.2"/><path d="M8.5 25l7-9 4.5 5.5 3.5-4.5 8 8z" fill="#3f7a52"/><circle cx="26" cy="12.5" r="2.6" fill="#e39a3b"/><circle cx="20" cy="20" r="17.3" fill="none" stroke="#8a5a2b" stroke-width=".8" stroke-dasharray="1.6 1.4"/></svg>`;
const TRI={car:SI(SIC.car),pt:SI(SIC.pt),bike:SI(SIC.bike),walk:SI(SIC.walk)};
const hpic=(p,w)=>{const u=p.img?imgUrl(p,w):'',c=SUBCAT[p.t[0]],col=GCOL[c]||'#2f5d50';
 return `<span class="hpic" style="--gc:${col}"><span class="hill"></span><span class="hico">${ico(c,52)}</span>${u?`<img class="bg" src="${u}" alt="" loading="lazy" aria-hidden="true"><img class="fg" src="${u}" alt="" loading="lazy" onerror="this.parentNode.classList.add('noimg')" onload="if(this.naturalHeight>this.naturalWidth*.85)this.parentNode.classList.add('tall')">`:''}</span>`};
const hchips=r=>{const p=r.p,f=p.fac||'';return [`${TRI[S.ask.tr]||TRI.car} ${fmt(r.t)}`,p.price===0?SI(SIC.coin)+' zdarma':p.price?`${SI(SIC.coin)} ${p.price} Kč`:'',p.in?SI(SIC.roof)+' pod střechou':'',f.includes('w')?SI(SIC.wc,21):'',p.zn?`${znBadge(p)} ${p.znum!=null?'č. '+p.znum:'známka'}${hasZn(p)?' ✓':''}`:''].filter(Boolean).slice(0,4).map(x=>`<span>${x}</span>`).join('')};
const hcard=(r,big)=>`<button type="button" class="hcard${big?' big':''}" data-hopen="${r.p.id}">${hpic(r.p,big?960:500)}<span class="hcap">${big&&r.lab?`<em>${esc(r.lab)}</em>`:''}<b>${esc(r.p.n)}</b><small>${esc(SUB[r.p.t[0]])}</small><span class="hch">${hchips(r)}</span></span></button>`;
// rodina se mění: appka se občas sama zeptá (nic nemění bez potvrzení), nejvýš jedna otázka naráz
const WREC=y=>y<3?3:y<6?5:y<9?7:y<12?9:12,DAY=864e5;
function famAsk(){if(ADULT()||!S.profile.kids.length)return '';const pr=S.profile,F=S.fam,now=Date.now(),ages=pr.kids.filter(k=>k.y).map(kidAge),y=ages.length?Math.min(...ages):null;
 const box=(t,b)=>`<div class="fam">${lic('rodina',20)}<div><p>${t}</p><div class="famb">${b}</div></div></div>`;
 if(pr.stroller&&y!=null&&y>=4&&now-(F.str||0)>120*DAY)return box(`Nejmladšímu je ${letTxt(y)}. <b>Ještě vozíte kočárek?</b> S kočárkem appka vynechává místa, kam se s ním nedá.`,`<button type="button" class="small" data-fam="strno">Už ne</button><button type="button" class="small" data-fam="stryes">Ještě ano</button>`);
 if(y!=null&&pr.walk<WREC(y)-1&&now-(F.wk||0)>180*DAY)return box(`Děti rostou: nejmladšímu je ${letTxt(y)} a v tomhle věku obvykle zvládnou ${WREC(y)} km. Teď máte nastaveno nejvýš <b>${pr.walk} km</b> pěšky.`,`<button type="button" class="small" data-fam="wkup">Zvýšit na ${WREC(y)} km</button><button type="button" class="small" data-fam="wkno">Necháme</button>`);
 if(now-(F.t||0)>182*DAY)return box(`<b>Sedí ještě údaje o rodině?</b> ${esc(pr.kids.map(k=>(k.n||'dítě')+(k.y?' '+letTxt(kidAge(k)):'')).join(', '))}${pr.stroller?', s kočárkem':''}, pěšky nejvýš ${pr.walk} km.`,`<button type="button" class="small" data-fam="ok">Ano, sedí</button><button type="button" class="small" data-fam="edit">Upravit</button>`);
 return ''}
function homeRender(){if(V2()&&S.planOn){HOMEALL=true;HOMEMAP=false}homeMode();document.body.classList.toggle('v2plan',V2()&&!!S.planOn);if(!V2())return;
 if(S.planOn){const n=(MORE&&MORE.all.length)||0;$('#home').innerHTML=`<div class="plan"><span class="plk">${lic('vlajka',16)} Vlastní výlet</span><h2>${esc(pName())}</h2><p class="sub">${n?mist(n).replace(/míst[oa]?$/,m=>({místo:'tip',místa:'tipy',míst:'tipů'})[m]):'Nic nevychází'} podle vašeho zadání. Doporučení appky na hlavní stránce tím nejsou ovlivněná.</p><div class="plb"><button type="button" class="small" data-hplan>Upravit zadání</button><button type="button" class="small" data-hrec>‹ Zpět na doporučení</button></div></div>`;return}const all=(MORE&&MORE.all)||[],ok=all.filter(r=>!r.warn),h=new Date().getHours();
 const hi=h<5?'Dobrou noc':h<10?'Dobré ráno':h<12?'Dobrý den':h<18?'Dobré odpoledne':'Dobrý večer';
 const wx=WXT&&!/není k dispozici/.test(WXT)?WXT.replace(/^Předpověď na [^:]+: /,'').replace(/\.$/,''):'';
 const W=WXE||S.ask.wx,tm=WXTM,mo=day().getMonth()+1;
 const tip=W==='rain'?'dnes spíš něco pod střechou':tm!=null&&tm>=27?'horko, hodí se voda nebo chladná jeskyně':W==='sun'&&tm!=null&&tm<=5?'mrazivé slunce, ideální na výhledy':W==='sun'?'ideální den na rozhlednu':tm!=null&&tm<=3?'zima, vezměte čepice a pak něco teplého':'pohodový den na procházku';
 const sum=[ADULT()?'bez dětí':'s dětmi',TR[S.ask.tr].toLowerCase(),S.ask.maxt!=null?'cesta do '+fmt(S.ask.maxt):S.ask.hrs+' h času',dayTxt()].join(' · ');
 const used=new Set(ok.slice(0,3).map(r=>r.p.id));
 const row=(t,f,n=10)=>{const L=ok.filter(f).filter(r=>!used.has(r.p.id)).slice(0,n);if(L.length<3)return '';L.slice(0,4).forEach(r=>used.add(r.p.id));return `<section class="hrow"><h3>${t}</h3><div class="hscroll">${L.map(r=>hcard(r)).join('')}</div></section>`};
 const young=Math.min(99,...S.profile.kids.map(k=>+k.a).filter(x=>!isNaN(x)));
 const been=new Set(S.hist.map(h=>h.p)),has=(r,ks)=>r.p.t.some(k=>ks.includes(k));
 const SEAS=mo===12?['Letos v adventu',r=>has(r,['zamky','hrady','mesta','skanzeny','sladke'])]:mo<=2?['Zimní radovánky',r=>has(r,['lyze','bobovky','herny','akvaria','science'])]:mo<=5?['Jaro: čas mláďat',r=>has(r,['farmy','mazlicci','obory','zoo'])]:mo<=8?['Léto u vody',r=>has(r,['koupaliste','voda','plavby'])]:['Podzim v barvách',r=>has(r,['lesy','vyhlidky','rozhledny','obory'])];
 const rows=[W==='rain'?row('Na deštivý den',r=>r.p.in):'',row(...SEAS),row('Kousek od domova',r=>r.t<=25),S.hist.length>=3?row('Kde jste ještě nebyli',r=>!been.has(r.p.id)&&(r.p.fame||0)>=1):'',S.wish.length?row('Chceme někdy',r=>S.wish.includes(r.p.id)):'',W==='rain'?'':row('Pod střechou',r=>r.p.in),row('Skryté klenoty, spíš klid',r=>r.p.fame===0&&(r.p.q||0)>=2),!ADULT()&&young<6?row('Pro nejmenší',r=>!r.p.age&&r.p.t.some(k=>KIDONLY.has(k)||['zoo','farmy'].includes(k))):'',row('Zdarma',r=>r.p.price===0),row('Na celý den',r=>r.p.stay>=180),row('Něco jiného než obvykle',r=>!IK().some(k=>r.p.t.includes(k)))].join('');
 $('#home').innerHTML=`<div class="hbox"><div class="hhead"><div><h2>${hi}</h2><p>${esc((wx?wx[0].toUpperCase()+wx.slice(1)+' · ':'')+tip)}</p></div></div>
 <button type="button" class="hplanb" data-hplan>${lic('vlajka',20)}<span><b>Naplánovat vlastní výlet</b><small>kdy, kolik času, na co máte chuť</small></span></button></div>
 ${famAsk()}<section class="hrec"><div class="hbar"><p class="hsum"><span class="hsk">Doporučujeme</span> ${esc(sum)} <button type="button" class="linkb" data-hbase>Změnit</button></p><div class="chips seg hseg"><button type="button" data-hv="tips" aria-pressed="${!HOMEMAP}">Tipy</button><button type="button" data-hv="map" aria-pressed="${HOMEMAP}">Mapa</button></div></div>
 ${ok.length?`<div class="hhero">${ok.slice(0,3).map(r=>hcard(r,true)).join('')}</div><div class="hdots">${ok.slice(0,3).map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:`<div class="card empty">Pro tento základ nic nevychází. <button type="button" class="linkb" data-hbase>Změnit základ</button></div>`}</section>
 ${rows}
 <section class="hway"><h3>Na cestě</h3><div class="hwayb"><button type="button" data-hrain>${lic('destnik',20)}<b>Začalo pršet</b><span>kam se schovat</span></button><button type="button" data-hsos>${lic('stit',20)}<b>Pomoc a bezpečí</b><span>čísla, poloha, rady</span></button></div></section>
 <button type="button" class="hall" data-hall>${HOMEALL?'Skrýt seznam a mapu':`Všechny tipy (${all.length}) a mapa`}</button>`;
 const hero=$('#home .hhero');if(hero)hero.onscroll=()=>{const i=Math.round(hero.scrollLeft/(hero.firstElementChild.offsetWidth+12));$('#home .hdots').querySelectorAll('i').forEach((d,j)=>d.classList.toggle('on',i===j))}}
$('#home').addEventListener('click',e=>{
 const fa=e.target.closest('[data-fam]');if(fa){const k=fa.dataset.fam,F=S.fam,pr=S.profile,now=Date.now();
  if(k==='strno'){pr.stroller=false;F.str=now;$('#stroller').checked=false}else if(k==='stryes')F.str=now;
  else if(k==='wkup'){const y=Math.min(...pr.kids.filter(x=>x.y).map(kidAge));pr.walk=WREC(y);F.wk=now;walk.value=pr.walk;wl()}else if(k==='wkno')F.wk=now;
  else if(k==='ok')F.t=now;else if(k==='edit'){F.t=now;save();show('nast','rodina');return}
  save();if(k==='strno'||k==='wkup')run();else homeRender();return}
 if(e.target.closest('[data-hrain]')){rainSheet();return}
 if(e.target.closest('[data-hsos]')){const d=document.createElement('div');d.innerHTML=safetyHTML();safetyWire(d);sheet('Pomoc a bezpečí',d);return}
 const hp=e.target.closest('[data-hplan],[data-hbase],[data-hedit]');if(hp){const base=hp.hasAttribute('data-hbase');
  if(!base&&S.planAsk)PLANK.forEach(k=>{if(k in S.planAsk)S.ask[k]=clo(S.planAsk[k])});drawAsk();askMode(base?'base':'plan');SUBM=false;
  const f=$('#ask'),par=f.parentNode,nx=f.nextSibling;SHN={el:f,home:par,cb:()=>{par.insertBefore(f,nx);const m=ASKM;askMode('plan');if(!SUBM&&m==='plan'){if(S.planOn&&S.planAsk)PLANK.forEach(k=>{if(k in S.planAsk)S.ask[k]=clo(S.planAsk[k])});else recAsk();save();drawAsk()}}};
  sheet(base?'Základ doporučení':'Naplánovat vlastní výlet',f);return}
 if(e.target.closest('[data-hrec]')){S.planOn=false;recAsk();HOMEALL=false;save();drawAsk();run().then(()=>scrollTo({top:0,behavior:'smooth'}));return}
 const hv=e.target.closest('[data-hv]');if(hv){HOMEMAP=hv.dataset.hv==='map';HOMEALL=false;homeRender();setTimeout(()=>{try{MAP.invalidateSize();drawMap(true)}catch(x){}},60);return}
 if(e.target.closest('[data-hall]')){HOMEALL=!HOMEALL;homeRender();if(HOMEALL){setTimeout(()=>{try{MAP.invalidateSize()}catch(x){}},50);$('.mapbox').scrollIntoView({behavior:'smooth'})}return}
 const c=e.target.closest('[data-hopen]');if(c){const r=((MORE&&MORE.all)||[]).find(x=>x.p.id===c.dataset.hopen);if(!r)return;const d=document.createElement('div');d.innerHTML=cardHTML(r,0,start());const it=d.querySelector('.item');if(!it)return;it.classList.add('shitem');const dt=it.querySelector('details');if(dt)dt.open=true;sheet(r.p.n,it)}});
homeMode();

$('#themes').onclick=e=>{const b=e.target.closest('[data-th]');if(!b)return;S.ui=S.ui||{};S.ui.theme=b.dataset.th;save();applyTheme();drawThemes();try{drawMap(false)}catch(x){}};
chips($('#tmode'),{auto:'Podle telefonu',light:'Světlý',dark:'Tmavý'},()=>(S.ui&&S.ui.mode)||'auto',k=>{S.ui=S.ui||{};S.ui.mode=k;save();applyTheme()});
applyTheme();drawThemes();
document.addEventListener('click',e=>{const b=e.target.closest('[data-goto]');if(b){show('nast',b.dataset.goto);history.replaceState(null,'','#nast')}});
// mapa jde skrýt (hlavně na telefonu)
const mapUI=()=>{const off=!!(S.ui&&S.ui.mapOff);document.querySelector('.mapbox').hidden=off;$('#maptog').textContent=off?'Ukázat mapu':'Skrýt mapu'};
$('#maptog').onclick=()=>{S.ui=S.ui||{};S.ui.mapOff=!S.ui.mapOff;save();mapUI();if(!S.ui.mapOff)setTimeout(()=>MAP.invalidateSize(),50)};
function renderData(){
 const n=age(),c=META.counts||{};
 $('#dstat').innerHTML=`<div class="stats"><div><b>${META.generated?dfmt(META.generated):'?'}</b><span>stáří dat: ${n} dní</span></div><div><b>${(META.total||P.length).toLocaleString('cs')}</b><span>míst v zařízení</span></div><div><b>${navigator.onLine?'Online':'Offline'}</b><span>stav připojení</span></div></div>`+
 `<div class="note">Data se stahují z OpenStreetMap jednou měsíčně automaticky na serveru. Appka si nová data vezme, když je online, nebo po klepnutí na tlačítko níže. Všechno zdarma.</div>`;
 $('#pkg').innerHTML=Object.entries(CAT).map(([g,[gn,sub]])=>`<tr><td><b>${gn}</b><br><span class="sub" style="font-size:13px">${Object.entries(sub).map(([k,v])=>esc(v)+' '+(c[k]||0)).join(' · ')}</span></td><td>${Object.keys(sub).reduce((x,k)=>x+(c[k]||0),0).toLocaleString('cs')}</td></tr>`).join('')+`<tr><td colspan="2" class="sub" style="font-size:13px">${esc(META.source||'')}</td></tr>`;
}
$('#upd').onclick=async()=>{
 const btn=$('#upd');btn.disabled=true;btn.textContent='Stahuji…';
 try{const r=await fetch('data/places.json',{cache:'reload'});const j=await r.json();
  if(j.meta&&j.meta.generated!==META.generated){$('#prog').innerHTML='<div class="note"><b>Nová data z '+dfmt(j.meta.generated)+'.</b> Appka se načte znovu.</div>';setTimeout(()=>location.reload(),1200)}
  else $('#prog').innerHTML='<div class="note">Data jsou aktuální.</div>'}
 catch(e){$('#prog').innerHTML='<div class="note">Aktualizace se nepovedla. Jste online?</div>'}
 btn.disabled=false;btn.textContent='Aktualizovat data'};
$('#wipe').onclick=()=>{if(!confirm('Smazat historii výletů, seznamy (Chceme někdy, Nezajímá nás, Dnes ne), známky, pasy a body?\n\nRodina, domov a nastavení zůstanou. Tip: předtím si stáhněte zálohu.'))return;
 Object.assign(S,{hist:[],wish:[],ign:[],snooze:{},zn:[],znn:[],zncount:0,pass:{},lvl:1});save();location.reload()};
$('#wipeall').onclick=()=>{if(!confirm('Smazat úplně všechno, včetně rodiny, adresy domova a nastavení? Appka bude jako po první instalaci.'))return;
 try{localStorage.removeItem('kamdnes.app')}catch(e){}location.reload()};
// šifrování zálohy a sdílení heslem (AES-GCM, klíč z hesla přes PBKDF2); bez hesla soubor nikdo nepřečte
const TE=new TextEncoder(),TD=new TextDecoder();
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const kdf=async(pw,salt,it)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},await crypto.subtle.importKey('raw',TE.encode(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function seal(obj,pw){if(!pw)return JSON.stringify(obj);const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=310000;
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await kdf(pw,salt,it),TE.encode(JSON.stringify(obj))));
 return JSON.stringify({kamdnes:'sifra',v:1,it,salt:b64(salt),iv:b64(iv),data:b64(ct)})}
async function unseal(text){const j=JSON.parse(text);if(j.kamdnes!=='sifra')return j;const pw=$('#pw').value;
 if(!pw){alert('Soubor je zašifrovaný. Zadejte heslo do pole „Heslo k souborům“ a vyberte soubor znovu.');throw 'nopw'}
 try{return JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(j.iv)},await kdf(pw,ub64(j.salt),j.it),ub64(j.data))))}catch(e){alert('Heslo nesedí, soubor se nepodařilo otevřít.');throw 'badpw'}}
const pwOk=()=>{const pw=$('#pw').value;if(!pw)return confirm('Soubor nebude zašifrovaný a kdokoli ho přečte (jména dětí, výlety). Pokračovat bez hesla?');if(pw.length<6){alert('Heslo by mělo mít aspoň 6 znaků.');return false}return true};
$('#bkp').onclick=async()=>{if(!pwOk())return;const pw=$('#pw').value;const b=new Blob([await seal(S,pw)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='kam-dnes-zaloha-'+iso(new Date())+(pw?'-sifrovana':'')+'.json';document.body.appendChild(a);a.click();a.remove()};
// sdílení mezi telefony: sloučí historii, seznamy a sbírku (profil zůstává)
$('#shr').onclick=async()=>{const data={kamdnes:'merge',v:1,hist:S.hist,wish:S.wish,ign:S.ign,zn:S.zn,znn:S.znn,zncount:S.zncount,pass:S.pass,profile:{kids:S.profile.kids,saved:S.profile.saved}};
 if(!pwOk())return;const pw=$('#pw').value;const f=new File([await seal(data,pw)],pw?'kam-dnes-sdileni-sifrovane.json':'kam-dnes-sdileni.json',{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Kam dnes – naše výlety'});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()};
$('#mrg').onchange=async e=>{const f=e.target.files[0];if(!f)return;let j;try{j=await unseal(await f.text())}catch(x){if(x==='nopw'||x==='badpw'){e.target.value='';return}j=null}
 if(!j||!(j.kamdnes==='merge'||j.hist)){alert('Soubor není ze sdílení Kam dnes.');return}
 const key=h=>h.p+'|'+h.d;const have=new Set(S.hist.map(key));let nh=0;(j.hist||[]).forEach(h=>{if(!have.has(key(h))){S.hist.push(h);have.add(key(h));nh++}});
 const uni=(a,b)=>{let n=0;(b||[]).forEach(x=>{if(!a.includes(x)){a.push(x);n++}});return n};
 const nw=uni(S.wish,j.wish),ni=uni(S.ign,j.ign),nz=uni(S.zn,j.zn)+uni(S.znn,j.znn);S.wish=S.wish.filter(x=>!S.hist.some(h=>h.p===x));
 S.zncount=Math.max(+S.zncount||0,+j.zncount||0);for(const[k,v]of Object.entries(j.pass||{}))S.pass[k]=Object.assign({},v,S.pass[k]||{});
 const pk=(j.profile||{}).kids||[];pk.forEach(k=>{if(k.n&&!S.profile.kids.some(x=>x.n===k.n))S.profile.kids.push(k)});kidsFix();
 save();e.target.value='';$('#mrgres').innerHTML=`<div class="note"><b>Sloučeno.</b> Nové výlety: ${nh}, Chceme někdy: ${nw}, nezajímá nás: ${ni}, známky: ${nz}.</div>`};
$('#rst').onchange=async e=>{const f=e.target.files[0];if(!f)return;let j;try{j=await unseal(await f.text())}catch(x){e.target.value='';if(x!=='nopw'&&x!=='badpw')alert('Soubor není záloha z Kam dnes.');return}try{if(!j.profile)throw 0;S=Object.assign(JSON.parse(JSON.stringify(DEF)),j);save();location.reload()}catch(_){alert('Soubor není záloha z Kam dnes.')}};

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
let IGC={},LIKE={},KLIKE={};const igCount=()=>{IGC={};S.ign.forEach(id=>{const p=byId[id];p&&p.t.forEach(k=>IGC[k]=(IGC[k]||0)+1)});
 // učení z hodnocení: průměrná známka podobných míst (3 = neutrální)
 KLIKE={};if(S.profile.kidLearn!==false)for(const my of Object.values(S.pass||{}))for(const[id,v]of Object.entries(my)){const p=byId[id];if(!p||!v)continue;p.t.forEach(k=>{const o=KLIKE[k]||(KLIKE[k]={s:0,n:0});o.s+=[0,1,.3,-1][v];o.n++})}
 LIKE={};S.hist.forEach(h=>{const p=byId[h.p];if(!p||!h.r)return;p.t.forEach(k=>{const o=LIKE[k]||(LIKE[k]={s:0,n:0});o.s+=(+h.r-3);o.n++})})};
function score(p,ll,closedOut){
 const pr=S.profile,a=S.ask;
 if(S.ign.includes(p.id))return null;
 if(S.snooze[p.id]&&S.snooze[p.id]>=iso(day()))return null;
 let why0='';
 const t=tFrom(ll,p);
 if(t==null)return null;
 // limit cesty tam je pevný (s dětmi v autě se nepřetahuje); o kousek delší jen na vyžádání
 if(a.maxt!=null&&t>a.maxt){if(t<=a.maxt+15)OVERT++;if(!TOL||t>a.maxt+15)return null}
 const avail=a.hrs*60;
 const xw=walkTot(p)*(PACE()-15);
 if(2*t+p.stay*0.7+xw>avail)return null;
 // bez zvolené kategorie platí zájmy z nastavení: druhy míst, které nebaví, se nenabízí (kromě seznamu Chceme někdy);
 // restaurace jako vedlejší druh nestačí (pivovar s restaurací je pořád pivovar)
 if(!a.cats.length&&IK().length>=3&&!p.t.some((k,i)=>(i===0||k!=='restaurace')&&IK().includes(k))&&!S.wish.includes(p.id))return null;
 // zvolená skupina bez konkrétního výběru = jen to ze skupiny, co vás baví (když ze skupiny nebaví nic, celá skupina)
 if(a.cats.length&&!a.cats.some(c=>{const sel=a.subs.filter(k=>SUBCAT[k]===c);if(sel.length)return p.t.some(k=>sel.includes(k));const ik=IK().filter(k=>SUBCAT[k]===c);return ik.length?p.t.some((k,i)=>(i===0||k!=='restaurace')&&ik.includes(k)):p.t.some(k=>SUBCAT[k]===c)}))return null;
 if(a.subs.length&&p.t.some(k=>a.subs.includes(k)))why0='to, co hledáte: '+p.t.filter(k=>a.subs.includes(k)).map(k=>SUB[k].toLowerCase()).join(', ');
 const wt=walkTot(p),WALK=ADULT()?Math.max(pr.walk,15):pr.walk;if(wt>WALK*1.3)return null;
 if(pr.budget===-1&&((p.price!==0&&p.price!=null)||p.pf))return null;
 if(a.znf==='new'&&!(p.zn&&!hasZn(p)))return null;
 if((a.vibe==='out'||a.vibe==='gem')&&p.urb)return null;
 if(a.vibe==='gem'&&p.fame===2)return null;
 const arr=depMin()+(t||0),shut=openOn(p,day(),arr);if(shut){closedOut&&closedOut.push([p,shut]);return null}
 let s=50;const why=[];
 const add=(v,txt)=>{s+=v;if(txt)why.push([v,txt])};
 if(why0)add(10,why0);
 {const ss=sunsetMin(day());if(p.t.includes('hvezdarny')&&arr>=ss)add(8,'po setmění ideální');else if(!p.in&&arr>ss-20)add(-25,'na místě už bude tma (slunce zapadá v '+hm(ss)+')');else if(!p.in&&arr+Math.min(p.stay,120)>ss+15)add(-8,'brzy se setmí, venku jen chvíli')}
 if(a.maxt!=null&&t>a.maxt)add(-15,'cesta o '+fmt(t-a.maxt)+' delší, než jste chtěli');
 if(2*t+p.stay+xw>avail)add(-8,'návštěva bude zkrácená');
 if(S.wish.includes(p.id))add(20,'máte na seznamu Chceme někdy');
 // spolehlivost: o místech s málo údaji víme málo, ať nepřebíjejí ověřená
 if(p.q!=null&&!p.cur)add([-12,-5,2,6][Math.min(3,p.q)],p.q>=3?'dobře popsané místo':p.q===0?'o místě víme málo':null);
 else if(p.cur)add(5,null);
 // smajlíky z dětských pasů: slabší vliv než hodnocení rodičů, jen při výletu s dětmi a když to rodina nevypnula
 if(!ADULT()&&S.profile.kidLearn!==false){const ks=p.t.filter(k=>KLIKE[k]&&KLIKE[k].n>=2);if(ks.length){const v=Math.max(-8,Math.min(6,Math.round(ks.reduce((x,k)=>x+KLIKE[k].s/KLIKE[k].n,0)/ks.length*6)));const kk=ks.map(k=>SUB[k].toLowerCase()).join(', ');if(v>=2)add(v,'dětem se podobná místa líbila ('+kk+')');else if(v<=-2)add(v,'děti podobná místa moc nebavila ('+kk+')')}}
 {const ls=p.t.filter(k=>LIKE[k]&&LIKE[k].n>=2).map(k=>LIKE[k].s/LIKE[k].n);if(ls.length){const v=Math.max(-15,Math.min(12,Math.round(ls.reduce((x,y)=>x+y,0)/ls.length*6)));const kk=p.t.filter(k=>LIKE[k]&&LIKE[k].n>=2).map(k=>SUB[k].toLowerCase()).join(', ');if(v>=3)add(v,'podobná místa hodnotíte dobře ('+kk+')');else if(v<=-3)add(v,'podobná místa vás moc nebavila ('+kk+')')}}
 const ik=p.t.filter(k=>(IGC[k]||0)>=2&&!IK().includes(k));
 if(ik.length){const n=Math.max(...ik.map(k=>IGC[k]));add(-Math.min(24,n*4),'podobná místa často skrýváte ('+ik.map(k=>SUB[k].toLowerCase()).join(', ')+')')}
 {const pf=S.pref||{},ks=p.t.filter(k=>Math.abs(pf[k]||0)>=2);if(ks.length){const v=Math.max(-8,Math.min(8,Math.round(ks.reduce((x,k)=>x+pf[k],0)/ks.length*1.5)));if(v>=3)add(v,'v soubojích vybíráte: '+ks.filter(k=>pf[k]>0).map(k=>SUB[k].toLowerCase()).join(', '));else if(v<=-3)add(v,null)}}
 if(p.zn&&!hasZn(p))add(a.znf==='new'?10:4,'turistická známka, kterou ještě nemáte');
 const hit=p.t.filter(k=>IK().includes(k));
 if(hit.length)add(Math.min(2,hit.length)*14,'baví vás: '+hit.map(k=>SUB[k].toLowerCase()).join(', '));
 if(p.m.includes(a.mood))add(14,'sedí k náladě „'+MOOD[a.mood].toLowerCase()+'“');
 const ages=ADULT()?[]:pr.kids.map(k=>+k.a).filter(x=>!isNaN(x)),young=ages.length?Math.min(...ages):99;
 if(p.age>young)add(-20,'spíš pro starší děti (od '+p.age+' let)');
 else if(ages.length)add(6,'vhodné i pro nejmladší');
 if(wt>WALK)add(-20,'celkem asi '+km1(wt)+' km pěšky, víc než zvládnete');
 if(p.climb>=150&&young<6)add(-8,'stoupání '+p.climb+' m');
 if(pr.stroller&&!ADULT()&&!p.st)add(-20,'s kočárkem obtížné');
 if(ADULT()&&p.t.every(k=>KIDONLY.has(k))&&!IK().some(k=>p.t.includes(k)))add(-18,'spíš pro děti');
 const miss=p.cur?pr.needs.filter(n=>!p.fac.includes(n)):[],ok=pr.needs.filter(n=>p.fac.includes(n));
 if(ok.length)add(4*ok.length,'je tu '+ok.map(n=>NEED[n].toLowerCase()).join(', '));
 if(miss.length)add(-10*miss.length,'chybí '+miss.map(n=>NEED[n].toLowerCase()).join(', '));
 if(pr.budget>0&&p.price!=null&&p.price>pr.budget)add(-15,'vstupné nad rozpočet');
 else if(p.price===0)add(5,'zdarma');
 const W=WXE||a.wx;
 if(a.env==='auto'){if(W==='rain')p.in?add(22,'je pod střechou, nevadí déšť'):add(-25,'venku v dešti');else if(W==='sun'&&!p.in)add(8,'za sluníčka venku')}
 else if(a.env==='out'){p.in?add(-18,'hlavně uvnitř'):add(16,'venku, jak chcete');if(W==='rain'&&!p.in)add(0,'prší, pláštěnky s sebou')}
 else if(a.env==='in'){p.in?add(16,'pod střechou, jak chcete'):add(-20,'hlavně venku')}
 const wkend=[0,6].includes(day().getDay());
 if(a.vibe==='out'){if(p.fame===2)add(wkend?-12:-6,wkend?'o víkendu tu bývá plno':'oblíbené, může tu být víc lidí');else add(8,'mimo město')}
 else if(a.vibe==='gem'){p.fame===0?add(22,'méně známé místo, spíš klid'):add(-6,null);if(wkend&&p.t.some(k=>BUSY.has(k)))add(-10,'o víkendu tu bývá živo')}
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
 add(Math.max(0,10-t/(a.hrs*6)),t<45?'blízko, '+fmt(t)+' cesty':null);
 const v=S.hist.filter(h=>h.p===p.id).sort((x,y)=>y.d.localeCompare(x.d));
 const last=v[0],days=last?(Date.now()-new Date(last.d+'T12:00').getTime())/864e5:null;
 const avg=v.length?v.reduce((x,h)=>x+ +h.r,0)/v.length:0,good=v.length&&avg>=4&&v.some(h=>h.again);
 if(a.mode==='new'){v.length?add(-35,'už jste tu byli'):add(25,'tady jste ještě nebyli')}
 else if(a.mode==='old'){if(!v.length)add(-25,null);else if(good&&days>60)add(30,'osvědčené: hodnotili jste '+avg.toFixed(1).replace('.',',')+' z 5');else if(good)add(5,'byli jste tu nedávno');else add(-20,'minule se moc nelíbilo')}
 else{if(!v.length)add(12,'novinka');else if(good&&days>60)add(12,'osvědčené místo');else if(days<60)add(-10,'byli jste tu nedávno');else if(!good)add(-15,'minule se moc nelíbilo')}
 return {p,s:Math.round(s),t,why,visited:v.length};
}
// skoro stejná místa (Berounský medvěd a Medvědárium, hrad a jeho vyhlídka): nekombinovat, nenabízet dvakrát
const GEN=new Set('rozhledna rozhledny hrad hradu zamek zamku zricenina zriceniny muzeum muzea kostel kostela kaple klaster rybnik rybniky prirodni pamatka rezervace vyhlidka vyhlidky stezka stezky naucna naucne svateho svate svatych panny marie park parku skala skaly skalni vrch kopec horni dolni velky velka maly mala stary stara novy nova jezero udoli potok zoopark pivovar restaurace farma minizoo'.split(' '));
const nw=n=>norm(n).split(' ').filter(w=>w.length>=5&&!GEN.has(w)).map(w=>w.slice(0,5));
const twin=(a,b)=>{const d=dist(a.lat,a.lon,b.lat,b.lon);if(d<0.25)return true;if(d>3)return false;const x=nw(a.n),y=nw(b.n);return x.some(w=>y.includes(w))};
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
  if(wsum>S.profile.walk*1.3)continue;
  const qf=q.p.t.some(k=>SUBCAT[k]==='jidlo'),sc=q.s+(qf&&!food?12:0)+(foot?25:0)-tab/3;
  if(!best||sc>best.sc)best={q,tab,tot,sc,foot,wk,food:qf&&!food}}
 return best;
}

// pěší okruh: výchozí místo (u auta/zastávky) + 1–3 místa v okolí, zpět na start
function loop(r,pool){
 const pr=S.profile,ages=pr.kids.map(k=>+k.a).filter(x=>!isNaN(x)),young=ages.length?Math.min(...ages):99;
 const pace=PACE(),maxL=Math.max(1.5,pr.walk),R=Math.min(3,maxL/3),avail=S.ask.hrs*60;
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
let RES=[],SEL=null,NEAR=null,MORE=null;
const MAP=L.map('map',{zoomControl:true,attributionControl:true}).setView([49.8,15.5],7);
const CFG=window.KAMDNES_CONFIG||{};
(CFG.mapyKey?L.tileLayer(`https://api.mapy.com/v1/maptiles/outdoor/256/{z}/{x}/{y}?apikey=${CFG.mapyKey}`,{maxZoom:18,crossOrigin:true,attribution:'<a href="https://api.mapy.com/copyright" target="_blank" rel="noopener">© Seznam.cz a.s. a další</a>'}):
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,crossOrigin:true,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">přispěvatelé OpenStreetMap</a>'})).addTo(MAP);
L.polygon(CZ.map(([a,b])=>[b,a]),{color:'#7fa58b',weight:2,fill:false,interactive:false}).addTo(MAP);
const LAY=L.layerGroup().addTo(MAP);
const pinIcon=(txt,on,cls)=>L.divIcon({className:'',html:`<div class="mpin ${cls||''} ${on?'on':''}">${txt}</div>`,iconSize:[34,34],iconAnchor:[17,17]});
const CVAR=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function drawMap(fit){
 const st=NEAR?NEAR.st:start();LAY.clearLayers();const pts=[st.ll];
 if(NEAR){L.circle(st.ll,{radius:NEAR.r*1000,color:'#2f5d50',weight:2,fillOpacity:.05,interactive:false}).addTo(LAY);const d=NEAR.r/111;pts.push([st.ll[0]-d,st.ll[1]-d*1.5],[st.ll[0]+d,st.ll[1]+d*1.5])}
 const many=RES.length>8;RES.forEach((r,i)=>{if((NEAR||many&&i>=6)&&SEL!==r.p.id){if(!many||i<12)pts.push([r.p.lat,r.p.lon]);return}const on=SEL===r.p.id;L.polyline([st.ll,[r.p.lat,r.p.lon]],{color:CVAR('--sun'),weight:on?4:2,opacity:SEL&&!on?.25:.8,dashArray:on?null:'6 6'}).addTo(LAY);
  if(r.l){const pts2=[[r.p.lat,r.p.lon],...r.l.ord.map(q=>[q.p.lat,q.p.lon]),[r.p.lat,r.p.lon]];L.polyline(pts2,{color:'#2f5d50',weight:on?4:2,opacity:SEL&&!on?.25:.85,dashArray:on?null:'4 6'}).addTo(LAY);if(on)r.l.ord.forEach(q=>{L.marker([q.p.lat,q.p.lon],{icon:pinIcon('+',false,'sm')}).bindTooltip(esc(q.p.n)).addTo(LAY);pts.push([q.p.lat,q.p.lon])})}
  if(on&&r.c){const q=r.c.q.p;L.polyline([[r.p.lat,r.p.lon],[q.lat,q.lon],st.ll],{color:'#2f5d50',weight:4}).addTo(LAY);L.marker([q.lat,q.lon],{icon:pinIcon('+',false,'sm')}).bindTooltip(esc(q.n)).addTo(LAY);pts.push([q.lat,q.lon])}
  pts.push([r.p.lat,r.p.lon])});
 L.marker(st.ll,{icon:pinIcon('',false,'home'),zIndexOffset:500}).bindTooltip(esc(st.n),{permanent:true,direction:'right',className:'mtip'}).addTo(LAY);
 RES.forEach((r,i)=>{L.marker([r.p.lat,r.p.lon],{icon:pinIcon(i+1,SEL===r.p.id),zIndexOffset:SEL===r.p.id?1000:0}).bindTooltip(esc(r.p.n)).on('click',()=>pick(r.p.id,true)).addTo(LAY)});
 if(fit&&pts.length>1)MAP.fitBounds(pts,{padding:[40,40],maxZoom:NEAR?15:11});
 $('#mapnote').textContent='';
}
// klik na název: ukáže místo na mapě (mapu případně zapne)
function onMap(id){const p=byId[id];if(!p)return;
 if(S.ui&&S.ui.mapOff){S.ui.mapOff=false;save();mapUI()}
 const inRes=RES.some(r=>r.p.id===id);
 if(inRes){SEL=id;drawMap(false);document.querySelectorAll('.item').forEach(el=>el.classList.toggle('on',el.dataset.id===SEL))}
 else{QL.clearLayers();L.marker([p.lat,p.lon],{icon:pinIcon('★',true),zIndexOffset:2000}).bindTooltip(esc(p.n)).addTo(QL)}
 $('#map').scrollIntoView({block:'start',behavior:'smooth'});
 setTimeout(()=>{MAP.invalidateSize();MAP.setView([p.lat,p.lon],Math.max(MAP.getZoom(),14));
  const lay=inRes?LAY:QL;lay.eachLayer(m=>{if(m.getLatLng&&m.getTooltip&&m.getTooltip()){const ll=m.getLatLng();if(Math.abs(ll.lat-p.lat)<1e-7&&Math.abs(ll.lng-p.lon)<1e-7)m.openTooltip()}})},inRes?250:300)}
function pick(id,scroll){SEL=SEL===id?null:id;drawMap(false);document.querySelectorAll('.item').forEach(el=>el.classList.toggle('on',el.dataset.id===SEL));if(scroll&&SEL){const el=document.querySelector('.item[data-id="'+SEL+'"]');el&&el.scrollIntoView({block:'nearest',behavior:'smooth'})}}

const reach=p=>{const tr=S.ask.tr;if(!p.cur)return '';if(tr==='car')return p.dp<=0.2?'parkoviště přímo u místa':'od parkoviště '+km1(p.dp)+' km';if(tr==='pt')return 'od zastávky '+km1(p.ds)+' km';return ''};
let WXE=null,WXT='',WXTM=null;
const tipTxt=r=>{const neg=r.why.some(([v])=>v<0);if(r.near&&r.s<50)return 'Spíš mimo vaše zájmy';return r.s>=115&&!neg?'Skvělý tip':r.s>=85?'Dobrý tip':'Stojí za zvážení'};
const imgUrl=(p,w)=>{if(!p.img||!/^[0-9a-f]\/[0-9a-f]{2}\//.test(p.img))return '';const b=p.img.split('/').pop(),e=encodeURIComponent;return `https://upload.wikimedia.org/wikipedia/commons/thumb/${p.img.split('/').slice(0,2).join('/')}/${e(b)}/${w}px-${e(b)}`};
// čtvercová miniatura místo ikonky (fotka se neořízne na proužek); bez fotky zůstane ikonka
function thumb(p,i){const u=imgUrl(p,330),c=SUBCAT[p.t[0]];
 return `<div class="gico${u?' thumb':''}" style="--gc:${GCOL[c]}"${u?` data-photo="${p.id}" role="button" tabindex="0" aria-label="Zvětšit fotku"`:''}>${ico(c,28)}${u?`<img src="${u}" alt="" loading="lazy" crossorigin="anonymous" onerror="const t=this.parentNode;t.classList.remove('thumb');t.removeAttribute('data-photo');this.remove()">`:''}<em>${i+1}</em></div>`}
function lightbox(p){let m=document.getElementById('lbox');if(!m){m=document.createElement('div');m.id='lbox';m.className='modal';document.body.appendChild(m)}
 const b=p.img.split('/').pop();m.innerHTML=`<figure class="lb"><img src="${imgUrl(p,960)}" alt="${esc(p.n)}" crossorigin="anonymous"><figcaption><b>${esc(p.n)}</b> · <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(b)}" target="_blank" rel="noopener">Foto: Wikimedia Commons</a></figcaption></figure>`;m.hidden=false;m.onclick=e=>{if(!e.target.closest('a'))m.hidden=true}}
function photo(p){if(!p.img)return '';const b=p.img.split('/').pop(),e=encodeURIComponent;const u=/^[0-9a-f]\/[0-9a-f]{2}\//.test(p.img)?`https://upload.wikimedia.org/wikipedia/commons/thumb/${p.img.split('/').slice(0,2).join('/')}/${e(b)}/500px-${e(b)}${/\.(tiff?|svg)$/i.test(b)?'.jpg':''}`:'';if(!u)return '';
 return `<figure class="ph"><img src="${u}" alt="" loading="lazy" crossorigin="anonymous" onerror="this.parentNode.remove()"><figcaption><a href="https://commons.wikimedia.org/wiki/File:${e(b)}" target="_blank" rel="noopener">Foto: Wikimedia Commons</a></figcaption></figure>`}
// otevírací doba: u míst, kde se otvírá a zavírá, a OSM ji nezná, poctivě napíšeme „ověřte“
const OHT=new Set('hrady zamky muzea zoo akvaria science safari dinoparky hvezdarny herny divadla skanzeny jeskyne technika pivovary restaurace sladke syrarny farmobchody koupaliste atrakce bobovky lanovky plavby zeleznice kone farmy mazlicci pohadky speciality vino koruny lyze'.split(' '));
const ohNeed=p=>p.in||p.pf||p.price>0||p.t.some(k=>OHT.has(k));
// délka pobytu je odhad podle druhu místa: ukážeme rozpětí, ne minuty
const minTxt=m=>m<60?m+' min':stayTxt0(m);
const siteTxt=p=>{const [a,b]=onsite(p),f=m=>m<60?String(m):String(Math.round(m/30)/2).replace('.5','½');const u=a<60&&b<=60?' min':a>=60?' h':'';return a<60&&b>60?'na místě obvykle '+a+' min až '+f(b)+' h':'na místě obvykle '+f(a)+'–'+f(b)+u};
const walkTxt=p=>{const km=walkTot(p);if(km<0.3)return '';return 'chůze celkem '+km1(km)+' km (asi '+fmt(Math.round(km*PACE()))+')'};
const stayTxt0=m=>{const h=x=>{const v=Math.max(.5,Math.round(x/30)/2);return String(v).replace('.5','½').replace(/^0½$/,'½')};const lo=h(m*.8),hi=h(m*1.2);return lo===hi?'asi '+lo+' h':lo+'–'+hi+' h'};
const stayTxt=m=>{const h=x=>{const v=Math.max(.5,Math.round(x/30)/2);return String(v).replace('.5','½').replace(/^0½$/,'½')};const lo=h(m*.8),hi=h(m*1.2);return lo===hi?'asi '+lo+' h':lo+'–'+hi+' h'};
const ohTxt=p=>{if(!p.oh)return ohNeed(p)?'otevírací dobu ověřte':'';const o=ohDay(p.oh,day());return o&&o.open&&o.txt?(o.txt==='nonstop'?'otevřeno nonstop':'otevřeno '+o.txt):''};
// plán B do deště: nejbližší rozumné místo pod střechou do 15 km
function planB(p){if(p.in)return null;const pr=S.profile,ages=pr.kids.map(k=>+k.a).filter(x=>!isNaN(x)),young=ages.length?Math.min(...ages):99;let best=null;
 const RM=rainMax();for(const q of P){if(!q.in||q.id===p.id||S.ign.includes(q.id)||q.age>young||!likes(q))continue;if(Math.abs(q.lat-p.lat)>0.14||Math.abs(q.lon-p.lon)>0.22)continue;const d=dist(p.lat,p.lon,q.lat,q.lon);if(d>RM)continue;
  if(q.oh){const o=ohDay(q.oh,day());if(o&&!o.open)continue}if(q.mon&&day().getDay()===1)continue;
  const k=d*1.6-(q.t.some(x=>IK().includes(x))?3:0)-(q.q||1)*1-(q.cur?2:0)+(q.t.includes('pivovary')?3:0);if(!best||k<best.k)best={q,d,k}}
 return best}
// uložení výletu do kalendáře (soubor .ics, nikam se neposílá)
function ics(p,t){const d=day(),pad=n=>String(n).padStart(2,'0'),dt=(x)=>x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00';
 const a=new Date(d);a.setHours(9,0,0,0);const len=Math.max(120,Math.round(2*t+p.stay));const b=new Date(a.getTime()+len*6e4);const st=start();
 const route=`https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${p.lon},${p.lat}&routeType=car_fast`;
 const e=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kam dnes//CS','BEGIN:VEVENT','UID:'+p.id+'-'+iso(d)+'@kam-dnes','DTSTAMP:'+dt(new Date()),'DTSTART:'+dt(a),'DTEND:'+dt(b),'SUMMARY:'+e('Výlet: '+p.n),
  'LOCATION:'+e(p.n+(p.okres?', okres '+p.okres:'')),'GEO:'+p.lat+';'+p.lon,'DESCRIPTION:'+e('Cesta tam asi '+fmt(t)+'. Trasa: '+route+(p.web?'\nWeb: '+p.web:'')),'END:VEVENT','END:VCALENDAR'].join('\r\n');
 return new File([txt],'vylet-'+norm(p.n).replace(/ /g,'-').slice(0,40)+'.ics',{type:'text/calendar'})}
function beenChip(id){let d='',k=false;for(const h of S.hist)if(h.p===id){if(h.src)k=true;else if(h.d>d)d=h.d}if(!d)return k?'<span class="beenok">✓ Navštíveno</span>':'';const t=iso(new Date()),m=d.split('-');return `<span class="beenok">✓ Navštíveno · ${d===t?'dnes':(+m[2])+'. '+(+m[1])+'.'+(d.slice(0,4)===t.slice(0,4)?'':' '+m[0])}</span>`}
// zbylý čas: kolik zbude po cestě a horní hranici obvyklého pobytu; když hodně, nabídneme, co se ještě stihne kousek odsud
function spare(r){if(r.near||!r.t&&r.t!==0)return 0;const p=r.p;return S.ask.hrs*60-(2*r.t+Math.max(p.stay,onsite(p)[1]))}
function extras(r,ll,n=2){const p=r.p,left=spare(r);if(left<60)return null;const out=[],ss=sunsetMin(day()),food=p.t.some(k=>SUBCAT[k]==='jidlo');
 for(const q of SCORED){if(q.p.id===p.id||twin(p,q.p))continue;if(Math.abs(q.p.lat-p.lat)>0.2||Math.abs(q.p.lon-p.lon)>0.3)continue;
  const d=dist(p.lat,p.lon,q.p.lat,q.p.lon),foot=d<=1.5,wk=d*1.3;
  const tab=foot?Math.max(5,Math.round(wk*PACE())):S.ask.tr==='car'?Math.round(d*1.3+10):travel(d,S.ask.tr,q.p);if(tab==null||tab>20)continue;
  const back=foot?0:tFrom(ll,q.p);if(back==null)continue;
  const need=onsite(q.p)[0]+(foot?2*tab:tab+back-r.t);if(need>left)continue;
  const arr=depMin()+r.t+onsite(p)[0]+tab;if(openOn(q.p,day(),arr))continue;if(!q.p.in&&arr>ss-20)continue;
  const qf=q.p.t.some(k=>SUBCAT[k]==='jidlo');
  out.push({q,d,foot,wk,tab,k:q.s+(foot?20:0)-tab/2+(SUBCAT[q.p.t[0]]!==SUBCAT[p.t[0]]?8:0)+(qf&&!food?6:0)})}
 out.sort((x,y)=>y.k-x.k);const pick=[];for(const x of out){if(pick.length>=n)break;if(!pick.some(y=>twin(y.q.p,x.q.p)))pick.push(x)}
 return {left,pick}}
const leftTxt=m=>{const h=Math.floor(m/30)/2;return h<1?'necelá hodina':'asi '+String(h).replace('.5','½')+' h'};
function cardHTML(r,i,st){
  const p=r.p,route=`https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${p.lon},${p.lat}&routeType=${(m=>m==='walk'?'foot_fast':m==='bike'?'bike_road':'car_fast')(r.near&&NEAR?NEAR.tr:S.ask.tr)}`;
  const idos=`https://idos.cz/vlakyautobusymhdvse/spojeni/?f=${encodeURIComponent(st.n)}&t=${encodeURIComponent(p.n.split(/[,(]| a /)[0])}`;
  const fac=p.fac.split('').filter(f=>NEED[f]).map(f=>NEED[f].toLowerCase()).join(', ');
  const c=r.c,note=x=>`<div class="note" style="margin:10px 0 0">${x}</div>`;
  const price=p.price==null?(p.pf?'vstupné placené, cenu ověřte':''):(p.price?'vstupné asi '+p.price+' Kč':'zdarma');
  // hlavní řádek: jen to podstatné
  const main=[r.near?`${r.km<1?Math.round(r.km*10)*100+' m':km1(r.km)+' km'} od vás`:`cesta ${exact()?'':'asi '}${fmt(r.t)}`,siteTxt(p),r.near?'':walkTxt(p),price,ohTxt(p),p.in?'pod střechou':''].filter(Boolean).join(' · ');
  // dva nejsilnější důvody (a nejhorší výhrada), zbytek v „Více“
  const pos=r.why.filter(([v])=>v>0).sort((x,y)=>y[0]-x[0]).slice(0,2),neg=r.why.filter(([v])=>v<0).sort((x,y)=>x[0]-y[0]).slice(0,1);
  const chip=([v,t])=>`<span class="${v<0?'neg':v==0?'neu':''}">${v<0?'− ':v>0?'+ ':''}${esc(t)}</span>`;
  const b=planB(p),sh0=p.in?null:nearShel([p.lat,p.lon],1,walkKm(20))[0];
  const links=[p.web&&/^https?:\/\//.test(p.web)?`<a href="${esc(p.web)}" target="_blank" rel="noopener">Web místa</a>`:'',p.wiki?`<a href="https://cs.wikipedia.org/wiki/${encodeURIComponent((p.wiki.split(':')[1]||p.wiki).replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikipedie</a>`:'',p.kraj&&KZN[p.kraj]?`<a href="https://www.kudyznudy.cz/kalendar-akci/${KZN[p.kraj]}${[0,6].includes(day().getDay())?'?datum=vikend':''}" target="_blank" rel="noopener">Akce v kraji</a>`:'',S.ask.tr==='pt'?`<a href="${idos}" target="_blank" rel="noopener">Spojení v IDOS</a>`:'',`<button type="button" data-ics="${p.id}" data-t="${Math.round(r.t||0)}">Do kalendáře</button>`,p.zn&&!hasZn(p)?`<button type="button" data-zn="${p.id}">Mám známku</button>`:''].filter(Boolean).join('');
  return `<article class="item${r.lab?' top':''}" data-id="${p.id}">${thumb(p,i)}<div>${r.lab?`<div class="lab">★ ${esc(r.lab)}</div>`:''}<h3><button type="button" class="nm" data-loc="${p.id}" title="Ukázat na mapě">${esc(p.n)}</button>${p.zn?`<span class="znb">${znBadge(p,16)} ${hasZn(p)?'známka ✓':'známka'}${p.znum!=null?' č. '+p.znum:''}</span>`:''}</h3>
  <div class="meta">${esc(p.t.map(k=>SUB[k]).join(', '))}${r.visited?' · byli jste '+r.visited+'×':''}</div>
  <div class="meta main">${main}</div>
  <div class="why">${[...pos,...neg].map(chip).join('')}</div>
  ${r.l?note(`<b>Pěší okruh asi ${km1(r.l.L)} km</b> (chůze ${fmt(r.l.tw)}): ${esc(p.n)} → ${r.l.ord.map(q=>esc(q.p.n)).join(' → ')} → zpět na start. Celý den i s cestou asi ${fmt(r.l.tot)}. <a href="https://mapy.com/fnc/v1/route?mapset=outdoor&start=${p.lon},${p.lat}&end=${p.lon},${p.lat}&waypoints=${r.l.ord.map(q=>q.p.lon+','+q.p.lat).join(';')}&routeType=foot_hiking" target="_blank" rel="noopener">Okruh v Mapy.com</a>`):''}
  ${S.ask.multi==='one'?(x=>x?note(`<b>Zbývá vám ${leftTxt(x.left)}</b> (počítáno s delší návštěvou).${x.pick.length?` Ještě stihnete: ${x.pick.map(e=>`<button type="button" class="linkb" data-show="${e.q.p.id}">${esc(e.q.p.n)}</button> (${esc(SUB[e.q.p.t[0]].toLowerCase())}, ${e.foot?'pěšky '+(e.wk<1?Math.round(e.wk*10)*100+' m':km1(e.wk)+' km'):(S.ask.tr==='car'?'autem ':'')+fmt(e.tab)})`).join(', ')}. <a href="https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${x.pick[0].q.p.lon},${x.pick[0].q.p.lat}&waypoints=${p.lon},${p.lat}&routeType=${S.ask.tr==='walk'?'foot_fast':S.ask.tr==='bike'?'bike_road':'car_fast'}" target="_blank" rel="noopener">Trasa i s druhým místem</a>`:' Kousek odsud nic dalšího nevychází, užijte si to bez spěchu.'}`):'')(extras(r,st.ll)):''}
  ${S.ask.multi==='two'?(c?note(`<b>Kombinace:</b> potom ${esc(c.q.p.n)}${c.food?' (jídlo cestou)':''}, ${c.foot?'pěšky asi '+(c.wk<1?Math.round(c.wk*10)*100+' m':km1(c.wk)+' km')+' ('+fmt(c.tab)+'), bez přejíždění':'přejezd '+fmt(c.tab)}. Celý den i s cestou asi ${fmt(c.tot)}.`):note(`Do ${S.ask.hrs} h se k tomu druhé místo nevejde.`)):''}
  <div class="acts"><a href="${route}" target="_blank" rel="noopener" data-rt="${p.id}">Trasa v Mapy.com</a><button type="button" data-wish="${p.id}">${S.wish.includes(p.id)?'Na seznamu ✓':'Chceme někdy'}</button>${beenChip(p.id)||`<button type="button" data-been="${p.id}">Byli jsme tu</button>`}<span class="menu"><button type="button" class="dots3" data-menu aria-label="Další možnosti" aria-expanded="false">⋯</button><span class="mlist" hidden>${beenChip(p.id)?`<button type="button" data-been="${p.id}">Byli jsme tu znovu</button>`:''}<button type="button" data-snz="${p.id}">Dnes ne</button><button type="button" class="ign" data-ign="${p.id}">Nezajímá nás</button></span></span></div>
  <div class="stars" data-for="${p.id}" data-t="${Math.round(r.t||0)}" hidden>Jak se líbilo? ${[1,2,3,4,5].map(n=>`<button type="button" data-r="${n}" aria-label="${n} z 5">☆</button>`).join('')}</div>
  <details class="more2"><summary>Více</summary>
  ${p.d?`<p>${esc(p.d)}</p>`:'<p class="sub" style="font-size:14px">Z OpenStreetMap. Podrobnosti ověřte před cestou.</p>'}
  <div class="meta">${[reach(p),'okruh '+km1(p.w)+' km',p.climb?'stoupání '+p.climb+' m':'',fac?'zázemí: '+fac:'',p.sez?'sezóna '+sezTxt(p):'',p.mon?'v pondělí zavřeno':''].filter(Boolean).join(' · ')}</div>
  ${r.why.length>pos.length+neg.length?`<div class="why" style="margin-top:8px">${r.why.map(chip).join('')}</div>`:''}
  ${!p.in&&(b||sh0)?note(`${lic('destnik',16)} <b>Kdyby pršelo:</b> ${sh0?`přístřešek asi ${mDist(sh0[1])} od místa${b?'; ':'.'}`:''}${b?`${sh0?'pod střechou ':''}<button type="button" class="linkb" data-show="${b.q.id}">${esc(b.q.n)}</button> (${esc(SUB[b.q.t[0]].toLowerCase())}, ${rainHow(b.d)})`:''}`):''}
  <div class="acts">${links}</div></details></div>
  <div class="score">${tipTxt(r)}<div class="dots">${[0,1,2,3,4].map(k=>`<i class="${r.s>=60+k*18?'on':''}"></i>`).join('')}</div></div></article>`}
let OVERT=0,TOL=false,SCORED=[];
const wsep=(all,i)=>all[i]&&all[i].warn&&(i===0||!all[i-1].warn)?'<h3 class="sep">S výhradou</h3><p class="sub" style="margin:-4px 0 10px;font-size:14px">Tyhle by šly, ale něco nesedí. Důvod je u každého tipu.</p>':'';
async function run(){
 NEAR=null;MORE=null;WXTM=null;OVERT=0;igCount();tfCalc();$('#qres').innerHTML='';QL.clearLayers();if(allOn)drawAll();
 const st=start();WXE=null;WXT='';
 if(S.ask.wx==='fc'){const f=await forecast(st.ll,day());if(f){WXE=f.wx;WXTM=f.tm;WXT='Předpověď na '+dayTxt()+': '+f.txt+'.'}else{WXE='cloud';WXT='Předpověď teď není k dispozici (offline nebo moc daleko dopředu), počítám se zataženou oblohou.'}}
 const closed=[],all=P.map(p=>score(p,st.ll,closed)).filter(r=>r&&r.s>20).sort((a,b)=>b.s-a.s);
 SCORED=all;
 if(S.ask.multi==='loop'){const out=[],used=new Set();for(const r of all.slice(0,80)){if(used.has(r.p.id))continue;const l=loop(r,all);if(!l)continue;r.l=l;r.k=l.sc;out.push(r)}out.sort((x,y)=>y.k-x.k);RES=[];for(const r of out){if(RES.length>=6)break;if(used.has(r.p.id))continue;RES.push(r);used.add(r.p.id);r.l.ord.forEach(q=>used.add(q.p.id))}}
 else if(S.ask.multi==='two'){const cand=all.slice(0,40);cand.forEach(r=>{r.c=combo(r,all,st.ll);r.k=r.s+(r.c?(r.c.foot?10:0):-20)});cand.sort((x,y)=>y.k-x.k);
  // až 4 tipy s druhým místem v docházce, zbytek nejlepší s přejezdem kvůli pestrosti
  const ft=cand.filter(r=>r.c&&r.c.foot).slice(0,4),nf=cand.filter(r=>!(r.c&&r.c.foot)),rest=[...nf,...cand.filter(r=>!ft.includes(r)&&!nf.includes(r))].slice(0,6-ft.length);RES=[...ft,...rest].sort((x,y)=>y.k-x.k)}else{RES=[];for(const r of all){if(!RES.some(x=>twin(x.p,r.p)))RES.push(r)}
  // tipy s vážnou výhradou (déšť venku, chybí WC, daleko pěšky…) až za ty, které sedí bez výhrad
  RES.forEach(r=>r.warn=r.why.some(([v])=>v<=-15));const ok=RES.filter(r=>!r.warn),wr=RES.filter(r=>r.warn);RES=[...top3(ok),...wr]}MORE={all:RES,shown:Math.min(RES.length,30)};RES=MORE.all.slice(0,MORE.shown);SEL=null;drawMap(true);
 const noCar=S.ask.tr==='car'?P.filter(p=>p.dp==null).length:0;
 $('#res').innerHTML=(RES.length?`<div class="head2"><h2>${MORE?mist(MORE.all.length).replace(/míst[oa]?$/,m=>({místo:'tip',místa:'tipy',míst:'tipů'})[m]):RES.length+' tipů'} na ${esc(dayTxt())}</h2>${RES.length>=2?'<span class="hbtns"><button type="button" class="small kidb" id="duelb">Tohle, nebo tohle?</button><button type="button" class="small kidb" id="kidpick">Ať vybere dítě</button></span>':''}<span class="sub">${esc(st.n)} · ${esc(TR[S.ask.tr])} · ${S.ask.hrs} h${S.ask.maxt!=null?' · cesta max '+fmt(S.ask.maxt):''} · ${esc(MOOD[S.ask.mood].toLowerCase())} nálada${ADULT()?' · bez dětí':''}</span></div>`:'')+
 (()=>{const CW={'v pondělí zavřeno':'má v pondělí zavřeno','mimo sezónu':'je mimo sezónu','ten den zavřeno':'má podle otevírací doby zavřeno','dnes už zavírá':'dnes už zavírá','v tu dobu už zavřeno':'bude v tu dobu zavřeno'},cn={};closed.forEach(c=>cn[c[1]]=(cn[c[1]]||0)+1);
  const sm=[WXE&&S.ask.wx==='fc'&&WXT&&!/není k dispozici/.test(WXT)?WXT.replace(/^Předpověď na [^:]+: /,'').replace(/\.$/,''):(S.ask.wx==='fc'?'bez předpovědi':'počasí: '+WX[S.ask.wx].toLowerCase()),closed.length?'vynechávám '+mist(closed.length):''].filter(Boolean).join(' · ');
  const body=[WXT?`<p>${esc(WXT)}</p>`:'',closed.length?`<p><b>Vynechávám ${mist(closed.length)}</b> (${Object.entries(cn).map(([w,n])=>n+' '+(CW[w]||w)).join(', ')}): ${closed.slice(0,60).map(([p,w])=>esc(p.n)+' ('+w+')').join(', ')}${closed.length>60?' a další':''}</p>`:'',noCar?`<p>Autem se nedá dojet k ${mist(noCar)} (třeba v pěší zóně), proto je nenabízím.</p>`:''].join('');
  return `<details class="note status"><summary>ⓘ ${esc(sm)}</summary>${body}</details>`})()+
 (RES.length?`<div id="runlist">${RES.map((r,i)=>(i===3&&RES[0].lab&&!r.warn?'<h3 class="sep">Další tipy</h3>':'')+wsep(MORE.all,i)+cardHTML(r,i,st)).join('')}</div>`+(MORE&&MORE.all.length>MORE.shown?`<button type="button" class="small nearmore" data-rmore>Zobrazit další (${MORE.all.length-MORE.shown})</button>`:'')+(OVERT&&!TOL?`<p class="sub tolp">${mist(OVERT)} je o kousek dál, než chcete jet (do ${fmt(S.ask.maxt+15)}). <button type="button" class="linkb" data-tol>Ukázat i ty</button></p>`:'')
 :`<div class="card empty">Pro zadaný čas, dopravu a den nic nevychází.${depMin()>sunsetMin(day())-40?' Venku už bude tma, zkuste místa pod střechou (Kde chceme být → Uvnitř).':''} ${OVERT?`${mist(OVERT)} je ale jen o kousek dál, než chcete jet. <button type="button" class="linkb" data-tol>Ukázat je</button>`:'Zkuste přidat čas, změnit dopravu nebo jiný den.'}</div>`);TOL=false;homeRender();
}
// v okolí: všechna místa v okruhu seřazená podle toho, jak sedí vašim zájmům (pěšky, dnes)
const NR=[1,3,5,10];
async function nearby(rad,useLast){
 S.ui=S.ui||{};rad=rad||S.ui.nearR||3;S.ui.nearR=rad;save();
 const box=$('#res');let ll,nm='Vaše poloha',warn='';
 if(useLast&&NEAR&&NEAR.st.key==='gpsnow'){ll=NEAR.st.ll}
 else{box.innerHTML='<div class="card empty">Zjišťuji polohu…</div>';
  try{const g=await getGPS();ll=[g[0],g[1]];S.gps={ll,acc:g[2],t:Date.now()};save()}
  catch(e){const s0=start();ll=s0.ll;nm=s0.n;warn=e.message+' Hledám kolem místa „'+s0.n+'“.'}}
 const st={n:nm,ll,key:nm==='Vaše poloha'?'gpsnow':'x'};
 const keep=S.ask;S.ask={...keep,when:'today',hrs:24,maxt:null,tr:'walk',multi:'one',cats:[],subs:[],vibe:'any',znf:'any',env:'auto',wx:'fc'};
 try{
  WXTM=null;igCount();tfCalc();$('#qres').innerHTML='';QL.clearLayers();WXE=null;WXT='';
  const f=await forecast(ll,day());if(f){WXE=f.wx;WXTM=f.tm;WXT='Dnes: '+f.txt}else WXE='cloud';
  const closed=[],out=[];
  for(const p of P){const km=dist(ll[0],ll[1],p.lat,p.lon);if(km>rad)continue;const r=score(p,ll,closed);if(!r)continue;r.near=1;r.km=km;r.visited=S.hist.filter(h=>h.p===p.id).length;out.push(r)}
  out.sort((a,b)=>b.s-a.s||a.km-b.km);
  NEAR={st,r:rad,tr:keep.tr,all:out,shown:Math.min(out.length,30)};RES=out.slice(0,NEAR.shown);SEL=null;drawMap(true);
  const chips=NR.map(k=>`<button type="button" aria-pressed="${k===rad}" data-nr="${k}">${k} km</button>`).join('');
  const sm=[WXT||'bez předpovědi',closed.length?mist(closed.length)+' má dnes zavřeno':''].filter(Boolean).join(' · ');
  box.innerHTML=`<div class="head2"><h2>${out.length?mist(out.length)+' do '+rad+' km':'Do '+rad+' km nic nevychází'}</h2><span class="sub">${esc(st.n)} · seřazeno podle toho, jak sedí vašim zájmům</span></div>`+
   `<div class="chips nearr" role="group" aria-label="Okruh">${chips}</div>`+
   (warn?`<div class="note">${esc(warn)}</div>`:'')+
   `<details class="note status"><summary>ⓘ ${esc(sm)}</summary><p>Ukazuji všechna místa v okruhu kromě těch, která máte mezi „Nezajímá nás“ nebo „Dnes ne“, a těch, která mají dnes zavřeno${closed.length?': '+closed.slice(0,40).map(([p,w])=>esc(p.n)+' ('+w+')').join(', '):''}. Filtry z formuláře (kategorie, čas, doprava) se tu nepoužívají, počítá se s vašimi zájmy, dětmi a potřebami z Nastavení.</p></details>`+
   `<div id="nearlist">${RES.map((r,i)=>cardHTML(r,i,st)).join('')}</div>`+
   (out.length>NEAR.shown?`<button type="button" class="small nearmore" data-nmore>Zobrazit další (${out.length-NEAR.shown})</button>`:'')+
   (!out.length?`<div class="card empty">Zkuste větší okruh.</div>`:'');
 }finally{S.ask=keep}
}
$('#nearb').onclick=async()=>{await nearby();$('#map').scrollIntoView({block:'start',behavior:'smooth'})};
// pestrá trojka: tři nejlepší tipy z odlišných světů, každý s větou, čím se liší
function top3(list){
 const c=list.slice(0,40);if(c.length<3)return list;
 const weak=p=>!p.cur&&!p.wiki&&!p.zn&&(p.q||0)<=1;
 const grp=r=>SUBCAT[r.p.t[0]],pick=[c.find(r=>!weak(r.p)&&r.s>=c[0].s-10)||c[0]];
 while(pick.length<3){let best=null,bk=-1e9;for(const r of c){if(pick.includes(r)||r.s<c[0].s-25)continue;let k=r.s;for(const q of pick){if(grp(q)===grp(r))k-=15;if(q.p.t[0]===r.p.t[0])k-=25;if(q.p.in===r.p.in)k-=4;if(q.p.fame===r.p.fame)k-=2}if(weak(r.p))k-=12;if(k>bk){bk=k;best=r}}if(!best)break;pick.push(best)}
 // čím se liší: vybereme pro každý jiný „nej“
 const L=[['nejlépe sedí vašim zájmům',(r,a)=>r.s===Math.max(...a.map(x=>x.s))],['blízko',(r,a)=>r.t===Math.min(...a.map(x=>x.t))&&r.t<=50,r=>'blízko, cesta jen '+fmt(r.t)],['pod střechou, nevadí počasí',r=>r.p.in],['méně známé místo, spíš klid',r=>r.p.fame===0],['zdarma',r=>r.p.price===0],['pro malé děti',r=>!r.p.age],['nejvíc pohybu venku',(r,a)=>!r.p.in&&r.p.w===Math.max(...a.map(x=>x.p.w))],['něco jiného než obvykle',r=>!IK().some(k=>r.p.t.includes(k))]];
 const used=new Set();pick.forEach(r=>{const l=L.find(([t,f])=>!used.has(t)&&f(r,pick));r.lab=l?(l[2]?l[2](r):l[0]):'jiná možnost: '+CAT[grp(r)][0].toLowerCase();if(l)used.add(l[0])});
 list.forEach(r=>{if(!pick.includes(r))r.lab=null});
 return [...pick,...list.filter(r=>!pick.includes(r))]}
// souboj „Tohle, nebo tohle?“: vždy dvě karty, vítěz zůstává; z voleb se appka učí
function duel(){const pool=(MORE?MORE.all:RES),cl=pool.filter(r=>!r.warn),cand=(cl.length>=2?cl:pool).slice(0,5);if(cand.length<2)return;let m=document.getElementById('duelm');if(!m){m=document.createElement('div');m.id='duelm';m.className='modal';document.body.appendChild(m)}
 let champ=cand[0],i=1;const st=start();
 const pic=p=>{const u=p.img?imgUrl(p,500):'';return u?`<img src="${u}" alt="" loading="lazy" onerror="this.remove()">`:`<span class="kico" style="color:${GCOL[SUBCAT[p.t[0]]]}">${ico(SUBCAT[p.t[0]],56)}</span>`};
 const card=r=>{const p=r.p,pr=p.price==null?(p.pf?'placené':''):(p.price?'asi '+p.price+' Kč':'zdarma');const pos=r.why.filter(([v])=>v>0).sort((a,b)=>b[0]-a[0]).slice(0,2).map(([,t])=>t);
  return `<button type="button" class="dc" data-d="${p.id}">${pic(p)}<b>${esc(p.n)}</b><span class="sub">${esc(p.t.map(k=>SUB[k]).slice(0,2).join(', '))}</span><span>cesta ${fmt(r.t)} · ${siteTxt(p).replace('na místě obvykle ','na místě ')}${pr?' · '+pr:''}${p.in?' · pod střechou':''}</span>${pos.length?`<span class="dw">${pos.map(esc).join(' · ')}</span>`:''}</button>`};
 const draw=()=>{const ch=cand[i];m.innerHTML=`<div class="mbox duel"><h2>Tohle, nebo tohle?</h2><p class="sub" style="text-align:center">Klepněte na to, kam byste jeli radši. Kolo ${i} z ${cand.length-1}.</p><div class="d2">${card(champ)}<span class="vs">nebo</span>${card(ch)}</div><button type="button" class="small" data-dclose>Zavřít</button></div>`};
 const win=()=>{const p=champ.p;m.innerHTML=`<div class="mbox"><div class="kwin">${lic('pohar',56)}</div><h2>Vítěz: ${esc(p.n)}</h2><p class="sub" style="text-align:center">${esc(p.t.map(k=>SUB[k]).join(', '))} · cesta ${fmt(champ.t)}</p><div class="row2"><button type="button" class="go" data-dshow="${p.id}">Ukázat kartu</button><a class="small" href="https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${p.lon},${p.lat}&routeType=${S.ask.tr==='walk'?'foot_fast':S.ask.tr==='bike'?'bike_road':'car_fast'}" target="_blank" rel="noopener">Trasa</a><button type="button" class="small" data-dagain>Znovu</button></div></div>`};
 draw();m.hidden=false;
 m.onclick=e=>{if(e.target===m||e.target.closest('[data-dclose]')){m.hidden=true;return}
  if(e.target.closest('[data-dagain]')){champ=cand[0];i=1;draw();return}
  const sh=e.target.closest('[data-dshow]');if(sh){m.hidden=true;const id=sh.dataset.dshow;if(document.querySelector('.item[data-id="'+id+'"]')){SEL=null;pick(id,true)}else showOne(id);return}
  const b=e.target.closest('[data-d]');if(!b)return;const w=b.dataset.d===champ.p.id?champ:cand[i],l=w===champ?cand[i]:champ;
  S.pref=S.pref||{};w.p.t.forEach(k=>S.pref[k]=Math.min(10,(S.pref[k]||0)+1));l.p.t.forEach(k=>{if(!w.p.t.includes(k))S.pref[k]=Math.max(-10,(S.pref[k]||0)-0.5)});save();
  champ=w;i++;if(i<cand.length)draw();else win()}}
const resClick=e=>{
 const ph=e.target.closest('[data-photo]');if(ph){e.stopPropagation();lightbox(byId[ph.dataset.photo]);return}
 const lc=e.target.closest('[data-loc]');if(lc){e.stopPropagation();onMap(lc.dataset.loc);return}
 const mb=e.target.closest('[data-menu]');if(mb){e.stopPropagation();const l=mb.nextElementSibling;l.hidden=!l.hidden;mb.setAttribute('aria-expanded',String(!l.hidden));return}
 {const sm=e.target.closest('details.more2>summary');if(sm){e.preventDefault();e.stopPropagation();const d=sm.parentElement,it=d.closest('.item'),p=byId[it.dataset.id];const w=document.createElement('div');w.className='item shitem';w.dataset.id=p.id;w.innerHTML=(p.img?`<img class="shimg" src="${imgUrl(p,960)}" alt="" onerror="this.remove()">`:'')+`<div class="meta">${esc(p.t.map(k=>SUB[k]).join(', '))}</div><div class="meta main">${it.querySelector('.meta.main').innerHTML}</div>`+[...d.children].filter(x=>x.tagName!=='SUMMARY').map(x=>x.outerHTML).join('')+`<div class="acts">${it.querySelector('.acts').innerHTML}</div><div class="stars" data-for="${p.id}" data-t="${it.querySelector('.stars').dataset.t}" hidden>${it.querySelector('.stars').innerHTML}</div>`;sheet(p.n,w);return}}
 if(e.target.closest('summary')||e.target.closest('details.more2')&&!e.target.closest('button,a'))return;
 const z=e.target.closest('[data-zn]');if(z){e.stopPropagation();if(!S.zn.includes(z.dataset.zn))S.zn.push(z.dataset.zn);{const q=byId[z.dataset.zn];if(q&&q.znum!=null&&!S.znn.includes(q.znum))S.znn.push(q.znum)}save();z.textContent='Známka ve sbírce ✓';z.disabled=true;return}
 const g=e.target.closest('[data-ign]');if(g){e.stopPropagation();const id=g.dataset.ign;if(!S.ign.includes(id))S.ign.push(id);S.wish=S.wish.filter(x=>x!==id);save();RES=RES.filter(x=>x.p.id!==id);if(MORE)MORE.all=MORE.all.filter(x=>x.p.id!==id);if(V2()&&!S.planOn)setTimeout(homeRender,0);if(SEL===id)SEL=null;drawMap(false);const it=g.closest('.item');it.outerHTML=`<div class="card empty ignd">${esc(byId[id].n)} už nebudu nabízet. <button type="button" class="small" data-unign="${id}">Vrátit</button></div>`;return}
 const z2=e.target.closest('[data-snz]');if(z2){e.stopPropagation();const id=z2.dataset.snz;S.snooze[id]=iso(day());if(MORE)MORE.all=MORE.all.filter(x=>x.p.id!==id);if(V2()&&!S.planOn)setTimeout(homeRender,0);save();RES=RES.filter(x=>x.p.id!==id);if(SEL===id)SEL=null;drawMap(false);z2.closest('.item').outerHTML=`<div class="card empty ignd">${esc(byId[id].n)} ${esc(dayTxt())} vynechám, příště ho zase nabídnu. <button type="button" class="small" data-unsnz="${id}">Vrátit</button></div>`;return}
 const us=e.target.closest('[data-unsnz]');if(us){e.stopPropagation();delete S.snooze[us.dataset.unsnz];save();run();return}
 const u=e.target.closest('[data-unign]');if(u){e.stopPropagation();S.ign=S.ign.filter(x=>x!==u.dataset.unign);save();run();return}
 const w=e.target.closest('[data-wish]');if(w){e.stopPropagation();tog(S.wish,w.dataset.wish);w.textContent=S.wish.includes(w.dataset.wish)?'Na seznamu ✓':'Chceme někdy';if(S.wish.includes(w.dataset.wish)){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');toast('<b>Uloženo do Chceme někdy.</b> Až bude vhodný den, připomeneme vám ho mezi tipy.')}return}
 const b=e.target.closest('[data-been]');if(b){e.stopPropagation();const it=b.closest('.item')||document,st=it.querySelector('.stars[data-for="'+b.dataset.been+'"]');if(b.closest('.mlist')){b.closest('.mlist').hidden=true;const sb=st.querySelector('[data-r]');if(!sb){st.innerHTML='Jak se líbilo tentokrát? '+[1,2,3,4,5].map(n=>`<button type="button" data-r="${n}" aria-label="${n} z 5">☆</button>`).join('')}st.hidden=false;return}st.hidden=!st.hidden;return}
 const r=e.target.closest('[data-r]');if(r){e.stopPropagation();const box=r.parentElement,id=box.dataset.for,te=+box.dataset.t||0;{const h={p:id,d:iso(new Date()),w:ADULT()?'me':'fam',r:+r.dataset.r,again:+r.dataset.r>=4,te,tr:S.ask.tr};S.hist.push(h);verify(h)}S.wish=S.wish.filter(x=>x!==id);save();
  {const it=box.closest('.item')||document,ch=beenChip(id),bb=it.querySelector('.acts [data-been]');if(bb&&!bb.closest('.mlist'))bb.outerHTML=ch;const ac=it.querySelector('.acts .beenok');if(ac){ac.outerHTML=ch}const ml=it.querySelector('.acts .mlist');if(ml&&!ml.querySelector('[data-been]'))ml.insertAdjacentHTML('afterbegin',`<button type="button" data-been="${id}">Byli jsme tu znovu</button>`);const nb=it.querySelector('.acts .beenok');if(nb)nb.classList.add('fresh')}
  box.innerHTML=`${['','Škoda, příště líp.','Nic moc, příště líp.','Zapsáno.','Super výlet!','Skvělý výlet, to se povedlo!'][+r.dataset.r]} `+(te&&S.ask.tr!=='walk'?`<div class="ttq"><span>Cesta tam trvala asi ${fmt(te)}?</span><span class="ttb"><button type="button" data-tt="${S.hist.length-1}" data-v="${Math.round(te*.75)}">Kratší</button><button type="button" data-tt="${S.hist.length-1}" data-v="${te}">Sedí</button><button type="button" data-tt="${S.hist.length-1}" data-v="${Math.round(te*1.35)}">Delší</button></span></div>`:'');return}
 const tt=e.target.closest('[data-tt]');if(tt){e.stopPropagation();const v=+tt.dataset.v,h=S.hist[+tt.dataset.tt],q=tt.closest('.ttq');if(!(v>0)||!h)return;h.tt=v;save();tfCalc();if(q)q.innerHTML='<span class="sub">Díky, příště odhadneme cestu přesněji.</span>';return}
 if(e.target.closest('a'))return;
 const sh=e.target.closest('[data-show]');if(sh){e.stopPropagation();showOne(sh.dataset.show);return}
 const ic=e.target.closest('[data-ics]');if(ic){e.stopPropagation();const f=ics(byId[ic.dataset.ics],+ic.dataset.t||0);(async()=>{if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(x){if(x.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()})();return}
 const it=e.target.closest('.item');if(it)pick(it.dataset.id,false)};
$('#res').addEventListener('click',e=>{if(e.target.id==='kidpick'){kidPick();return}if(e.target.id==='duelb'){duel();return}
 const nr=e.target.closest('[data-nr]');if(nr){nearby(+nr.dataset.nr,true);return}
 if(e.target.closest('[data-tol]')){TOL=true;run();return}
 if(e.target.closest('[data-rmore]')&&MORE){const a=MORE.shown;MORE.shown=Math.min(MORE.all.length,a+30);RES=MORE.all.slice(0,MORE.shown);const st=start();$('#runlist').insertAdjacentHTML('beforeend',MORE.all.slice(a,MORE.shown).map((r,i)=>wsep(MORE.all,a+i)+cardHTML(r,a+i,st)).join(''));const m=e.target.closest('[data-rmore]');if(MORE.shown>=MORE.all.length)m.remove();else m.textContent='Zobrazit další ('+(MORE.all.length-MORE.shown)+')';drawMap(false);return}
 if(e.target.closest('[data-nmore]')&&NEAR){const a=NEAR.shown;NEAR.shown=Math.min(NEAR.all.length,a+30);RES=NEAR.all.slice(0,NEAR.shown);$('#nearlist').insertAdjacentHTML('beforeend',NEAR.all.slice(a,NEAR.shown).map((r,i)=>cardHTML(r,a+i,NEAR.st)).join(''));const m=e.target.closest('[data-nmore]');if(NEAR.shown>=NEAR.all.length)m.remove();else m.textContent='Zobrazit další ('+(NEAR.all.length-NEAR.shown)+')';drawMap(false);return}
 resClick(e)});
// ať vybere dítě: tři tipy s velkými obrázky
function kidPick(){const top=RES.slice(0,3);let m=document.getElementById('kidm');if(!m){m=document.createElement('div');m.id='kidm';m.className='modal';document.body.appendChild(m)}
 const pic=p=>{const ph=photo(p);const im=ph.match(/src="([^"]+)"/);return im?`<img src="${im[1]}" alt="" crossorigin="anonymous" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'kico',innerHTML:this.dataset.i}))" data-i='${ico(SUBCAT[p.t[0]],64)}'>`:`<span class="kico" style="color:${GCOL[SUBCAT[p.t[0]]]}">${ico(SUBCAT[p.t[0]],64)}</span>`};
 const kidTxt=p=>({zvirata:'zvířátka',priroda:'příroda a dobrodružství',vyhledy:'výhled z výšky',kultura:'hrady a zámky',zabava:'zábava',jidlo:'mňam'})[SUBCAT[p.t[0]]]+(p.t.some(k=>/poh/.test(k))?', pohádky':'');
 m.innerHTML=`<div class="mbox"><h2>Kam pojedeme? Vyber si!</h2><div class="kids3">${top.map(r=>`<button type="button" class="kt" data-kid="${r.p.id}">${pic(r.p)}<b>${esc(r.p.n.split(/[,(]/)[0])}</b><span>${esc(kidTxt(r.p))}</span></button>`).join('')}</div><button type="button" class="small" data-kclose>Zavřít</button></div>`;
 m.hidden=false;m.onclick=e=>{if(e.target===m||e.target.closest('[data-kclose]')){m.hidden=true;return}const b=e.target.closest('[data-kid]');if(!b)return;const p=byId[b.dataset.kid];
  m.querySelector('.mbox').innerHTML=`<div class="kwin">${lic('vlajka',56)}</div><h2>Jedeme: ${esc(p.n)}!</h2><button type="button" class="go" data-kclose>Super</button>`;SEL=null;pick(p.id,true)}}$('#qres').addEventListener('click',resClick);
// hledání podle názvu a všechna místa na mapě
const ALL=L.layerGroup(),QL=L.layerGroup().addTo(MAP),CV=L.canvas({padding:.3});let allOn=false;
function drawAll(){ALL.clearLayers();const a=S.ask;
 const ok=p=>!S.ign.includes(p.id)&&(!a.cats.length||p.t.some(k=>{const c=SUBCAT[k],sel=a.subs.filter(x=>SUBCAT[x]===c);return a.cats.includes(c)&&(!sel.length||sel.includes(k))}));
 let n=0;P.forEach(p=>{if(!ok(p))return;n++;L.circleMarker([p.lat,p.lon],{renderer:CV,radius:5,weight:1,color:'#fff',fillColor:GCOL[SUBCAT[p.t[0]]],fillOpacity:.9}).bindPopup(()=>`<b>${esc(p.n)}</b><br>${esc(p.t.map(k=>SUB[k]).join(', '))}<br><button type="button" class="small" data-show="${p.id}" style="margin-top:6px">Podrobnosti</button>`).addTo(ALL)});
 $('#mapnote').textContent=n.toLocaleString('cs')+' míst'+(a.cats.length?' z vybraných kategorií':'')+', klepnutím zobrazíte podrobnosti'}
$('#allp').onclick=()=>{allOn=!allOn;if(allOn){drawAll();ALL.addTo(MAP);MAP.setView([49.8,15.5],7);$('#allp').textContent='Skrýt všechna místa'}else{MAP.removeLayer(ALL);$('#allp').textContent='Všechna místa na mapě';$('#mapnote').textContent=''}};
MAP.getContainer().addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(b){MAP.closePopup();showOne(b.dataset.show)}});
function showOne(id){const p=byId[id];if(!p)return;const st=start();igCount();tfCalc();const closed=[];let r=score(p,st.ll,closed);
 const note=r?'':closed.length?'Na '+dayTxt()+': '+closed[0][1]+'.':S.ign.includes(id)?'Toto místo máte mezi „Nezajímá nás“.':'Do dnešního nastavení (čas, doprava, kategorie) se nevejde, ale jet můžete i tak.';
 if(!r){const t=tFrom(st.ll,p)??dist(st.ll[0],st.ll[1],p.lat,p.lon)*1.3/70*60+10;r={p,s:0,t,why:[],visited:S.hist.filter(h=>h.p===p.id).length}}
 $('#qres').innerHTML=(note?`<div class="note">${esc(note)}</div>`:'')+cardHTML(r,0,st).replace('<em>1</em>','');
 QL.clearLayers();L.marker([p.lat,p.lon],{icon:pinIcon('★',true),zIndexOffset:2000}).bindTooltip(esc(p.n)).addTo(QL);MAP.setView([p.lat,p.lon],Math.max(MAP.getZoom(),11));
 $('#qres').scrollIntoView({block:'nearest',behavior:'smooth'})}
$('#q').addEventListener('input',e=>{const q=norm(e.target.value);if(q.length<2){$('#qlist').innerHTML='';return}
 const st=start(),hits=[];for(const p of P){const n=p.nn||(p.nn=norm(p.n)),i=n.indexOf(q);if(i<0)continue;hits.push([p,i===0||n[i-1]===' '?0:1,dist(st.ll[0],st.ll[1],p.lat,p.lon)])}
 hits.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);
 $('#qlist').innerHTML=hits.slice(0,8).map(([p,,d])=>`<button type="button" class="qi" data-show="${p.id}"><b>${esc(p.n)}</b><span>${esc(SUB[p.t[0]])} · ${esc(p.okres||'')} · ${Math.round(d)} km</span></button>`).join('')||'<p class="sub">Nic takového v datech není.</p>'});
$('#qlist').addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(b){$('#qlist').innerHTML='';$('#q').value='';showOne(b.dataset.show)}});
$('#ask').addEventListener('submit',async e=>{e.preventDefault();const v2=V2();SUBM=true;if(v2&&ASKM==='plan'){S.planOn=true;S.planT=Date.now();S.planAsk={};PLANK.forEach(k=>S.planAsk[k]=clo(S.ask[k]));HOMEALL=true;save()}if(v2)shclose();await run();if(v2)scrollTo({top:0,behavior:'smooth'});else $('#map').scrollIntoView({block:'start',behavior:'smooth'})});

// profil

const homeNote=()=>{const pr=S.profile,ob=pr.lls==='obec',ll=pr.ll||ADDR[pr.addr];locBox($('#addrv'),ll,{title:ob||!pr.ll?'Domov: '+pr.addr:'Domov je uložený tady',acc:pr.ll&&!ob?pr.acc:0,z:pr.ll&&!ob?16:14,note:ob||!pr.ll?'Zatím střed obce. Pro přesné časy cesty posuňte špendlík na svůj dům, nebo klepněte na „Nastavit podle polohy“, až budete doma.':'Uloženo jen v tomto telefonu. Špendlík můžete posunout přesně na dům.',onMove:q=>{pr.ll=q;pr.acc=0;pr.lls='pin';save();$('#addr').value='';homeNote();fromNote()}})};
$('#addr').value=S.profile.ll&&S.profile.lls!=='obec'?'':S.profile.addr;$('#addr').placeholder='Začněte psát obec nebo čtvrť…';homeNote();
obecPick($('#addr'),x=>{const pr=S.profile;pr.addr=x.l;pr.ll=x.ll;pr.acc=0;pr.lls='obec';save();homeNote();fromNote()});
$('#homegps').onclick=async()=>{const hv=$('#addrv');if(hv._m){hv._m.remove();hv._m=null}hv.textContent='Zjišťuji polohu…';try{const g=await getGPS();S.profile.ll=[g[0],g[1]];S.profile.acc=g[2];S.profile.lls='gps';save();$('#addr').value='';homeNote()}catch(e){$('#addrv').textContent=e.message}};
// uložená místa: přehledné karty (název + kde to je), úpravy v samostatném okně
const savedWhere=s=>{const ll=s.ll||llOf(s);return s.ll&&!s.ob?whereTxt(ll).split(' · ')[0].replace(/^poblíž /,'u obce ')||'vlastní bod na mapě':(s.a||'')};
function renderSaved(){const SV=$('#saved');SV.innerHTML=S.profile.saved.map((s,i)=>`<button type="button" class="svc" data-sedit="${i}">${lic('pin',20)}<span><b>${esc(s.n||'Bez názvu')}</b><small>${esc(savedWhere(s))}${s.ll&&!s.ob?' · přesně na mapě':''}</small></span><em>Upravit</em></button>`).join('')||'<p class="sub">Zatím žádné.</p>'}
function savedSheet(i){const o=S.profile.saved[i];if(!o)return;const d=document.createElement('div');
 d.innerHTML=`<label class="f" for="svn">Název</label><input type="text" id="svn" value="${esc(o.n)}" placeholder="např. Chata, Babička">
 <label class="f" for="sva">Kde to je (obec nebo čtvrť)</label><span class="opw"><input type="text" id="sva" value="${esc(o.ob||!o.ll?o.a||'':'')}" placeholder="Začněte psát obec…" autocomplete="off"></span>
 <button type="button" class="small" data-svgps style="margin-top:10px">${lic('kompas',16)} Jsem teď tady, uložit tuhle polohu</button>
 <div id="svmap" style="margin-top:12px"></div>
 <button type="button" class="go" data-svok style="margin:16px 0 0">Hotovo</button><p style="text-align:center;margin:10px 0 0"><button type="button" class="linkb" data-svdel>Smazat místo</button></p>`;
 const map=()=>{const ll=o.ll||(o.a?llOf(o):null);locBox(d.querySelector('#svmap'),ll,{empty:'<p class="hint">Vyberte obec, nebo použijte svou polohu. Pak tu uvidíte mapu se špendlíkem.</p>',title:o.n||'Uložené místo',z:o.ll&&!o.ob?16:13,note:o.ll&&!o.ob?'Špendlík můžete posunout.':'Zatím střed obce. Přesné místo nastavíte posunutím špendlíku.',onMove:q=>{o.ll=q;o.ob=0;save();map();renderSaved();fromNote()}})};
 d.querySelector('#svn').addEventListener('input',e=>{o.n=e.target.value.trim();save();renderSaved()});
 obecPick(d.querySelector('#sva'),x=>{o.a=x.l;o.ll=x.ll;o.ob=1;save();map();renderSaved();fromNote()});
 d.addEventListener('click',async e=>{if(e.target.closest('[data-svok]')){$('#sheet').hidden=true;return}
  if(e.target.closest('[data-svdel]')){if(!confirm('Smazat místo „'+(o.n||'bez názvu')+'“?'))return;S.profile.saved.splice(i,1);S.ask.from='home';save();renderSaved();$('#sheet').hidden=true;return}
  const g=e.target.closest('[data-svgps]');if(g){const t=g.innerHTML;g.textContent='Zjišťuji polohu…';try{const p=await getGPS();o.ll=[p[0],p[1]];o.ob=0;d.querySelector('#sva').value='';save();map();renderSaved();fromNote()}catch(err){alert(err.message)}g.innerHTML=t}});
 sheet(o.n||'Nové místo',d);map()}
$('#saved').addEventListener('click',e=>{const b=e.target.closest('[data-sedit]');if(b)savedSheet(+b.dataset.sedit)});
$('#addsaved').onclick=()=>{S.profile.saved.push({n:'',a:'',ll:null});save();renderSaved();savedSheet(S.profile.saved.length-1)};
renderSaved();
const MES=['měsíc','leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'];
const letTxt=a=>a===0?'do 1 roku':a===1?'1 rok':a<5?a+' roky':a+' let';
function renderKids(){const Y=new Date().getFullYear();$('#kids').innerHTML=(S.profile.kids.length?'<p class="sub" style="font-size:13px;margin:0 0 8px">Rok narození stačí, věk si appka dopočítá sama a každý rok posune. Měsíc je nepovinný.</p>':'')+S.profile.kids.map((k,i)=>`<div class="kid"><input type="text" aria-label="Jméno" data-i="${i}" data-f="n" value="${esc(k.n)}" placeholder="Jméno"><input type="number" aria-label="Rok narození" min="${Y-25}" max="${Y}" data-i="${i}" data-f="y" value="${esc(k.y)}" placeholder="rok"><select aria-label="Měsíc narození" data-i="${i}" data-f="m">${MES.map((x,j)=>`<option value="${j}"${(k.m||0)===j?' selected':''}>${j?x:'–'}</option>`).join('')}</select><button class="x" type="button" data-del="${i}" aria-label="Odebrat">×</button><span class="kage">${k.y?letTxt(kidAge(k)):''}</span></div>`).join('')||'<p class="sub">Zatím bez dětí, doporučení pak nehlídá věk.</p>'}
$('#kids').addEventListener('input',e=>{const t=e.target;if(t.dataset.i==null)return;const k=S.profile.kids[t.dataset.i],f=t.dataset.f,Y=new Date().getFullYear();if(f==='n')k.n=t.value;else{const v=+t.value;if(f==='y'){if(!(v>=Y-25&&v<=Y))return;k.y=v}else k.m=v||0;k.a=kidAge(k);const ag=t.parentNode.querySelector('.kage');if(ag)ag.textContent=letTxt(k.a)}S.fam.t=Date.now();save();if(!S.profile.pace)paceUI()});
$('#kids').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(b){S.profile.kids.splice(+b.dataset.del,1);save();renderKids()}});
$('#addkid').onclick=()=>{const y=new Date().getFullYear()-5;S.profile.kids.push({n:'',y,m:0,a:5});save();renderKids()};
renderKids();
const paceUI=()=>{$('#pacev').textContent=S.profile.pace?S.profile.pace+' min na km (vaše)':autoPace()+' min na km (odhad podle věku dětí)';$('#pace').value=S.profile.pace||autoPace()};
$('#pace').oninput=e=>{S.profile.pace=+e.target.value;save();paceUI()};
$('#paceauto').onclick=()=>{S.profile.pace=null;save();paceUI()};
$('#pacecal').onclick=()=>{const km=parseFloat(String($('#pckm').value).replace(',','.')),mn=+$('#pcmin').value;if(!(km>0&&mn>0)){alert('Zadejte kilometry a minuty.');return}S.profile.pace=Math.max(10,Math.min(45,Math.round(mn/km)));save();paceUI()};
paceUI();
const tfUI=()=>{tfCalc();const L=Object.entries(TF).filter(([k,v])=>v.n).map(([k,v])=>`${TR[k]}: ${v.f>=1.03?'o '+Math.round((v.f-1)*100)+' % déle':v.f<=0.97?'o '+Math.round((1-v.f)*100)+' % rychleji':'stejně'} než základní odhad (${v.n}× zapsáno)`);
 $('#tfv').innerHTML=L.length?'Čas cesty podle vašich výletů: '+L.join('; ')+`. <button class="small" type="button" id="tfreset">Zapomenout</button>`:'Až u výletu kliknete „Byli jsme tu“, můžete zapsat, jak dlouho jste jeli. Appka pak čas cesty upraví podle vás.'};
$('#tfv').addEventListener('click',e=>{if(e.target.id==='tfreset'){S.hist.forEach(h=>{delete h.tt});save();tfUI()}});
tfUI();
const walk=$('#walk');walk.value=S.profile.walk;const wl=()=>{$('#walkv').textContent=walk.value+' km'};wl();
walk.oninput=()=>{S.profile.walk=+walk.value;wl();save()};
$('#kidlearn').checked=S.profile.kidLearn!==false;$('#kidlearn').onchange=e=>{S.profile.kidLearn=e.target.checked;save()};
$('#stroller').checked=S.profile.stroller;$('#stroller').onchange=e=>{S.profile.stroller=e.target.checked;S.fam.str=Date.now();save()};
$('#budget').value=S.profile.budget;$('#budget').onchange=e=>{S.profile.budget=+e.target.value;save()};

// sbírka
const KRAJE=[['Ústecký',1,0],['Liberecký',2,0],['Královéhradecký',3,0],['Karlovarský',0,1],['Středočeský',1,1],['Praha',2,1],['Pardubický',3,1],['Olomoucký',4,1],['Moravskoslezský',5,1],['Plzeňský',0,2],['Jihočeský',1,2],['Vysočina',2,2],['Jihomoravský',3,2],['Zlínský',4,2]];
const TIERS=['bronz','stříbro','zlato','platina','legenda'],TGEN=['bronzu','stříbra','zlata','platiny','legendy'],mist=n=>n+(n===1?' místo':n>=2&&n<=4?' místa':' míst'),TCOL=['#b9804f','#8e9aa6','#d1a12a','#4aa3a8','#2f5d50'];
const BIG=new Set('pamatniky stromy hrady zamky rozhledny pivovary zriceniny kostely vyhlidky vrcholy lesy naucne mesta restaurace vino muzea'.split(' ')),SMALL=new Set('jeskyne safari akvaria science dinoparky bobovky hvezdarny zeleznice samosber divadla lyze herny'.split(' '));
const thr=k=>BIG.has(k)?[5,25,100,250,500]:SMALL.has(k)?[2,5,10,15,20]:[3,10,25,50,100];
const BNAME={hrady:'Hradní pán',pohadky:'Pohádkář',pohstezky:'Lovec skřítků',mazlicci:'Kamarád zvířátek',zamky:'Zámecký host',rozhledny:'Věžník',pivovary:'Sládek',jeskyne:'Jeskyňář',zoo:'Ošetřovatel',skaly:'Skalní lezec',sladke:'Mlsoun',vrcholy:'Horal',science:'Vědátor',hvezdarny:'Hvězdář',kone:'Jezdec',zeleznice:'Strojvůdce',hry:'Hráč',bobovky:'Bobista',syrarny:'Sýrař',zahrady:'Zahradník',prameny:'Strážce studánek',divadla:'Divadelník',samosber:'Sběrač',stromy:'Strážce stromů',lyze:'Lyžař',pamatniky:'Kronikář',hradiste:'Archeolog',herny:'Hravec'};
const RANK=[[1,'Začátečník'],[10,'Výletník'],[20,'Průzkumník'],[30,'Objevitel'],[40,'Cestovatel'],[50,'Mistr výletů'],[60,'Legenda Česka']];
// 60 úrovní: rychlý začátek, pak čím dál větší grind (úroveň 60 ≈ 8 000 bodů, zhruba 600 různých míst)
const LV=Array.from({length:60},(_,i)=>{const n=i+1;return [i?Math.round(25*Math.pow(i,1.5)/5)*5:0,RANK.filter(r=>n>=r[0]).pop()[1]]});
const tierOf=(n,t)=>{let i=-1;t.forEach((x,j)=>{if(n>=x)i=j});return i};
// oznámení nové úrovně cestovatele (porovná s naposledy viděnou úrovní)
const curLvl=()=>LV.filter(l=>stats().pts>=l[0]).length;
// výlet naplánovaný v appce (klepnutí na Trasu) se pak počítá jako skutečný
document.addEventListener('click',e=>{const a=e.target.closest('a[data-rt]');if(a){(S.routed||(S.routed={}))[a.dataset.rt]=iso(new Date());save()}},true);
// ověřený výlet: naplánovaný v appce v posledních 3 dnech, nebo zapsaný přímo na místě (poloha do 3 km, jen když už je povolená)
async function verify(h){const p=byId[h.p];if(!p)return;if(S.routed&&S.routed[h.p]>=ago(3)){h.ok=1;save();return}
 try{const st=navigator.permissions&&await navigator.permissions.query({name:'geolocation'});if(!st||st.state!=='granted')return;const g=await getGPS();if(dist(g[0],g[1],p.lat,p.lon)<3){h.ok=1;save()}}catch(e){}}
function toast(html){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t);t.onclick=()=>t.classList.remove('on')}
 t.innerHTML=html+`<span class="tx" aria-hidden="true">×</span>`;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),6000)}
lvlCheck=()=>{const n=curLvl(),o=S.lvl;S.lvl=n;if(o==null||n<=o)return;
 const tit=LV[n-1][1],newT=LV[o-1]&&LV[o-1][1]!==tit;
 toast(`<b>Nová úroveň ${n}!</b> ${n-o>1?'Poskočili jste o '+(n-o)+' úrovně. ':''}${newT?'Nový titul: <b>'+esc(tit)+'</b>.':'Jste '+esc(tit.toLowerCase())+'.'}<br><small>Podrobnosti ve Sbírce. Klepnutím zavřete.</small>`)};
if(S.lvl==null){S.lvl=curLvl();try{localStorage.setItem('kamdnes.app',JSON.stringify(S))}catch(e){}}
function stats(){
 const vis=[...new Set(S.hist.map(h=>h.p))].filter(id=>byId[id]).map(id=>byId[id]);
 const kr=new Set(vis.map(p=>p.kraj)),ok=new Set(vis.map(p=>p.okres)),zn=znOwned()+(+S.zncount||0);
 // úrovně jsou za skutečné výlety: plné body jen za ověřené (naplánované v appce nebo zapsané na místě), zpětné zápisy a importy jen symbolicky
 const okv=[...new Set(S.hist.filter(h=>h.ok).map(h=>h.p))].filter(id=>byId[id]).map(id=>byId[id]),okn=S.hist.filter(h=>h.ok).length;
 const kv=new Set(okv.map(p=>p.kraj)),ov=new Set(okv.map(p=>p.okres));
 const pts=okv.length*20+(okn-okv.length)*5+(vis.length-okv.length)*4+Math.max(0,S.hist.length-okn-(vis.length-okv.length))*1+kv.size*30+ov.size*15+zn*2;
 return {vis,kr,ok,zn,pts,okv}}
function badge(name,n,t,sub,c){const i=tierOf(n,t),next=t[i+1];return `<div class="bd"><i class="${i<0?'off':''}" style="background:${i<0?'':TCOL[i]}">${c?ico(c,24):`<b style="font:900 16px Nunito,sans-serif">${i<0?'–':i+1}</b>`}</i><span><b>${esc(name)}</b><small>${i<0?'zatím nic':TIERS[i]} · ${n}${next!=null?' / '+next+' do '+TGEN[i+1]:' · maximum'}${sub?' · '+sub:''}</small></span></div>`}
// fotky v dětském pasu: zmenšené, jen v telefonu (IndexedDB), klíč dítě|místo
const PHC={};let PHDB=null;
const phDb=()=>PHDB||(PHDB=new Promise((ok,ko)=>{try{const r=indexedDB.open('kamdnes-foto',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}}));
const phTx=async(m,f)=>{const db=await phDb();return new Promise((ok,ko)=>{const t=db.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>ko(t.error)})};
const phLoad=async()=>{try{const db=await phDb();await new Promise(ok=>{const c=db.transaction('f').objectStore('f').openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return ok();PHC[x.key]=x.value;x.continue()};c.onerror=()=>ok()})}catch(e){}};
const phShrink=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=480,s=Math.min(1,z/Math.min(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);ok(cv.toDataURL('image/jpeg',.8))};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error('Fotku se nepodařilo načíst.'))};im.src=u});
function phPick(key){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{const d=await phShrink(f);await phTx('readwrite',o=>o.put(d,key));PHC[key]=d;$('#sheet').hidden=true;renderSb()}catch(e){alert(e.message||'Fotku se nepodařilo uložit.')}};i.click()}
function phSheet(key,name){const d=document.createElement('div');const ph=PHC[key];
 d.innerHTML=ph?`<img class="phbig" src="${ph}" alt=""><p class="sub" style="font-size:13px">Fotka je jen v tomhle telefonu.</p><div class="acts"><button type="button" class="small" data-pn>Vyměnit fotku</button><button type="button" class="small" data-pdel>Smazat fotku</button></div>`:`<p>Přidejte fotku, ať si ${esc(key.split('|')[0]||'dítě')} připomene, jak to tam vypadalo. Fotka se zmenší a zůstane jen v tomhle telefonu.</p><div class="acts"><button type="button" class="small" data-pn>Vybrat fotku</button></div>`;
 d.onclick=async e=>{if(e.target.closest('[data-pn]'))phPick(key);else if(e.target.closest('[data-pdel]')){try{await phTx('readwrite',o=>o.delete(key))}catch(x){}delete PHC[key];$('#sheet').hidden=true;renderSb()}};
 if(!ph){phPick(key);return}sheet(name,d)}
phLoad().then(()=>{if(Object.keys(PHC).length&&$('#pasy')&&$('#pasy').innerHTML)renderSb()});
function renderSb(){
 const st=stats(),li=LV.filter(l=>st.pts>=l[0]).length-1,nx=LV[li+1];
 const nr=RANK.find(r=>r[0]>li+1);$('#lvl').innerHTML=`<div class="big">${li+1}</div><h2>${LV[li][1]} · úroveň ${li+1} z 60</h2><div class="sub">${st.pts.toLocaleString('cs')} bodů${nx?' · do úrovně '+(li+2)+' zbývá '+(nx[0]-st.pts).toLocaleString('cs'):' · maximum'}${nr?' · titul „'+nr[1]+'“ od úrovně '+nr[0]:''}</div><div class="bar"><i style="width:${nx?Math.round((st.pts-LV[li][0])/(nx[0]-LV[li][0])*100):100}%"></i></div><div class="sub" style="grid-column:1/-1;font-size:13px">Body: nové místo 20, návrat 5, nový kraj 30, nový okres 15, turistická známka 2. Plné body jen za výlety naplánované v appce (Trasa) nebo zapsané přímo na místě. Místa zapsaná zpětně nebo z importu dávají 4 body, ale na mapě krajů i v odznacích se počítají.</div>`;
 $('#kraje').innerHTML=KRAJE.map(([k,c,r])=>{const n=st.vis.filter(p=>p.kraj===k).length,tot=P.filter(p=>p.kraj===k).length,pc=tot?Math.round(n/tot*100):0,al=n?0.25+0.75*pc/100:0;return `<div class="kr" style="grid-column:${c+1};grid-row:${r+1};background:${n?'color-mix(in srgb,#2f5d50 '+Math.round(al*100)+'%,var(--card))':'var(--card)'};color:${al>0.55?'#fff':'var(--ink)'}"><b>${k}</b><span>${mist(n)}${tot?' · '+pc+' %':''}</span></div>`}).join('');
 $('#okresy').textContent=`Kraje ${st.kr.size}/14 · okresy ${st.ok.size}/76. Procenta jsou z míst v databázi appky.`;
 const znP=P.filter(p=>p.zn);
 $('#zn').innerHTML=`<div class="stats" style="margin:0 0 6px"><div><b>${st.zn}</b><span>známek celkem</span></div><div><b>${znP.filter(hasZn).length}/${znP.length}</b><span>známkových míst v appce</span></div></div>`+badge('Sběratel známek',st.zn,[25,100,300,800,1500].concat([]),'')+`<p class="sub" style="font-size:13px;margin:8px 0 0">Známky z turisticke-znamky.cz (česká známková místa). Stupně: 25, 100, 300, 800 a 1 500. V „Kam dnes“ můžete hledat jen místa se známkou, kterou nemáte.</p>`;
 $('#zncount').value=S.zncount||0;
 const cnt=k=>st.vis.filter(p=>p.t.includes(k)).length;
 $('#badges').innerHTML=`<div class="gt">Celkově</div><div class="bg">${badge('Výletů celkem',S.hist.length,[1,10,25,50,100,250,500,1000].slice(0,5))}${badge('Různých míst',st.vis.length,[10,50,150,400,800])}${badge('Kraj po kraji',st.kr.size,[2,5,8,11,14])}${badge('Okres po okresu',st.ok.size,[5,15,30,50,76])}</div>`+
  Object.entries(CAT).map(([c,[n,sub]])=>`<div class="gt" style="--gc:${GCOL[c]}">${ico(c)}${n}</div><div class="bg">${Object.entries(sub).map(([k,v])=>badge(BNAME[k]||v,cnt(k),thr(k),BNAME[k]?v:'',c)).join('')}</div>`).join('');
 const kids=S.profile.kids.filter(k=>k.n);
 $('#pasy').innerHTML=kids.length?kids.map(k=>{const my=S.pass[k.n]||{};const kv=[...new Set(S.hist.filter(h=>kidHas(k,h)).map(h=>h.p))].filter(id=>byId[id]).map(id=>byId[id]);return `<div class="pas"><h3>Pas: ${esc(k.n)}</h3>${kv.length?`<div class="st">${kv.map((p,i)=>{const c=SUBCAT[p.t[0]],col=GCOL[c];const hh=S.hist.filter(h=>h.p===p.id&&kidHas(k,h)),d=hh.filter(hKnown).map(h=>h.d).sort()[0];const ph=PHC[k.n+'|'+p.id],sm=my[p.id]||0;return `<div class="stw" style="--c:${col};--r:${((i*37)%13)-6}deg"><button type="button" class="stamp${ph?' hasph':''}" data-kid="${esc(k.n)}" data-p="${p.id}" aria-label="${esc(p.n)}: změnit smajlík">${ph?`<img src="${ph}" alt="">`:ico(c,20)}<span class="stt"><b>${esc(p.n.split(/[,(]/)[0])}</b><small>${d?dfmt(d):'datum neznámé'}</small></span></button><span class="smi${sm?'':' off'}" aria-hidden="true">${['☺','😀','🙂','😐'][sm]}</span><button type="button" class="camb" data-phk="${esc(k.n)}" data-php="${p.id}" aria-label="${ph?'Fotka místa':'Přidat fotku'}">${lic('foto',16)}</button></div>`}).join('')}</div>`:`<p class="sub">Zatím žádné razítko. Do pasu patří výlety s dětmi od narození dítěte${S.hist.length?'; u starších výletů můžete v Moje místa nastavit, že jste byli s dětmi':''}.</p>`}</div>`}).join(''):'<p class="sub">Přidejte děti v profilu a každé dostane svůj pas.</p>';
}
const parseNums=t=>{const out=new Set();String(t).replace(/(\d{1,5})\s*[-–]\s*(\d{1,5})|(\d{1,5})/g,(m,a,b,c)=>{if(c)out.add(+c);else{a=+a;b=+b;if(b>=a&&b-a<=500)for(let i=a;i<=b;i++)out.add(i)}});return [...out]};
const csvNums=t=>{const rows=csvRows(t.replace(/;/g,','));if(!rows.length)return [];const h=rows[0].map(x=>norm(x));let ci=h.findIndex(x=>/cislo|number|c znamky/.test(x));const body=ci<0?rows:rows.slice(1);if(ci<0)ci=0;return body.map(r=>parseInt(String(r[ci]).replace(/\D/g,''),10)).filter(n=>n>0&&n<100000)};
// známky: čísla do sbírky; když je zaškrtnuto, místa k nim se zapíšou i jako navštívená (bez data a hodnocení)
const addNums=ns=>{let n=0,v=0;const mark=$('#znvis')?$('#znvis').checked:true;ns.forEach(x=>{if(!S.znn.includes(x)){S.znn.push(x);n++}});
 if(mark){const set=new Set(ns);P.forEach(p=>{if(p.znum!=null&&set.has(p.znum)&&!S.hist.some(h=>h.p===p.id)){S.hist.push({p:p.id,d:ago(365),r:3,again:false,src:'znamky'});S.wish=S.wish.filter(x=>x!==p.id);v++}})}
 save();renderSb();typeof renderHist==='function'&&renderHist();const inApp=P.filter(p=>p.znum!=null&&S.znn.includes(p.znum)).length;
 $('#znres').innerHTML=`<div class="note">Přidáno známek: <b>${n}</b> (ve sbírce celkem ${S.znn.length}).${mark?` Nově zapsáno jako navštívené: <b>${v}</b> ${v===1?'místo':v>=2&&v<=4?'místa':'míst'}.`:''} Ke ${inApp} vašim známkám appka zná i místo${S.znn.length>inApp?`, zbylé se počítají jen do sbírky (místo zatím není v datech)`:''}.</div>`};
// hledání známky podle názvu místa
{const inp=$('#znq');if(inp){const box=document.createElement('div');box.className='opick';box.hidden=true;inp.after(box);
 const ZP=()=>P.filter(p=>p.znum!=null);
 const draw=()=>{const q=norm(inp.value);if(q.length<2&&!/^\d+$/.test(q)){box.hidden=true;return}const R=[];for(const p of ZP()){if(String(p.znum)===q||norm(p.n).includes(q))R.push(p);if(R.length>=8)break}
  box.innerHTML=R.length?R.map(p=>`<button type="button" data-znq="${p.znum}">č. ${p.znum} · ${esc(p.n)}<span>${S.znn.includes(p.znum)?'už máte ✓':esc(p.okres||'')}</span></button>`).join(''):'<p class="sub">Nic nenalezeno. Zkuste číslo známky.</p>';box.hidden=false};
 inp.addEventListener('input',draw);box.addEventListener('mousedown',e=>e.preventDefault());
 box.addEventListener('click',e=>{const b=e.target.closest('[data-znq]');if(!b)return;addNums([+b.dataset.znq]);inp.value='';box.hidden=true;inp.focus()});
 inp.addEventListener('blur',()=>setTimeout(()=>box.hidden=true,150))}}
$('#znadd').onclick=()=>{addNums(parseNums($('#zntxt').value));$('#zntxt').value=''};
$('#znfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;let t=await f.text();if(/\ufffd/.test(t)){t=new TextDecoder('windows-1250').decode(await f.arrayBuffer())}addNums(csvNums(t));e.target.value=''};
$('#zncount').onchange=e=>{S.zncount=Math.max(0,+e.target.value||0);save();renderSb()};
$('#pasy').addEventListener('click',e=>{const c=e.target.closest('.camb');if(c){const p=byId[c.dataset.php];phSheet(c.dataset.phk+'|'+c.dataset.php,p?p.n:'Fotka');return}const b=e.target.closest('.stamp');if(!b)return;const k=b.dataset.kid;S.pass[k]=S.pass[k]||{};S.pass[k][b.dataset.p]=((S.pass[k][b.dataset.p]||0)%3)+1;save();renderSb()});

// moje místa
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const label=p=>p.n+' ('+p.okres+')';
const BYL=new Map(P.map(p=>[label(p),p.id]));
const finder=(inp,dl)=>{inp.addEventListener('input',()=>{const q=norm(inp.value);if(q.length<2){dl.innerHTML='';return}let out=[];for(const p of P){if(norm(p.n).includes(q)){out.push(p);if(out.length>=30)break}}dl.innerHTML=out.map(p=>`<option value="${esc(label(p))}">`).join('')})};
finder($('#hp'),$('#hpl'));finder($('#wp'),$('#wpl'));
const pid=inp=>BYL.get(inp.value);
$('#hd').value=iso(new Date());
$('#hadd').onclick=()=>{const id=pid($('#hp'));if(!id){alert('Vyberte místo ze seznamu.');return}S.hist.push({p:id,d:$('#hd').value||iso(new Date()),w:$('#hw').value,r:+$('#hr').value,again:$('#ha').checked});save();renderHist()};
$('#wadd').onclick=()=>{const v=pid($('#wp'));if(!v){alert('Vyberte místo ze seznamu.');return}if(!S.wish.includes(v))S.wish.push(v);save();renderHist()};
let HLIM=50;
function renderHist(){
 const uniq=new Set(S.hist.map(h=>h.p)).size;
 $('#stats').innerHTML=`<div><b>${S.hist.length}</b><span>zapsaných výletů</span></div><div><b>${uniq}</b><span>různých míst</span></div><div><b>${S.wish.length}</b><span>na seznamu Chceme někdy</span></div><div><b>${P.length-uniq}</b><span>míst čeká na objevení</span></div>`;
 // filtry navštívených
 const yrs=[...new Set(S.hist.filter(hKnown).map(h=>String(h.d).slice(0,4)))].sort().reverse(),fy=$('#hfy'),fc=$('#hfc'),vy=fy.value,vc=fc.value;
 fy.innerHTML='<option value="">Kdykoli</option>'+yrs.map(y=>`<option${y===vy?' selected':''}>${y}</option>`).join('')+(S.hist.some(h=>!hKnown(h))?`<option value="nd"${vy==='nd'?' selected':''}>Bez data</option>`:'');
 const cs=[...new Set(S.hist.map(h=>byId[h.p]&&SUBCAT[byId[h.p].t[0]]).filter(Boolean))];
 fc.innerHTML='<option value="">Všechny druhy</option>'+Object.entries(CAT).filter(([c])=>cs.includes(c)).map(([c,v])=>`<option value="${c}"${c===vc?' selected':''}>${esc(v[0])}</option>`).join('');
 const q=norm($('#hq').value||''),fw=$('#hfw').value,so=$('#hfs').value;
 let H=S.hist.map((h,i)=>({h,i})).filter(({h})=>{const p=byId[h.p];if(!p)return false;if(q&&!norm(p.n).includes(q))return false;if(fw&&(fw==='fam')!==hFam(h))return false;if(fy.value==='nd'?hKnown(h):fy.value&&(!hKnown(h)||!String(h.d).startsWith(fy.value)))return false;if(fc.value&&SUBCAT[p.t[0]]!==fc.value)return false;return true});
 const dk=x=>hKnown(x.h)?x.h.d:'0000';
 H.sort(so==='old'?(a,b)=>dk(a).localeCompare(dk(b)):so==='best'?(a,b)=>b.h.r-a.h.r||dk(b).localeCompare(dk(a)):so==='az'?(a,b)=>byId[a.h.p].n.localeCompare(byId[b.h.p].n,'cs'):(a,b)=>dk(b).localeCompare(dk(a)));
 $('#hcnt').textContent=H.length===S.hist.length?mist(H.length).replace(/míst[oa]?$/,m=>({místo:'výlet',místa:'výlety',míst:'výletů'})[m]):H.length+' z '+S.hist.length;
 const filt=q||fw||fy.value||fc.value;
 $('#hbulk').innerHTML=filt&&H.length&&S.profile.kids.length?`Vyfiltrovaným (${H.length}) nastavit: <button type="button" class="linkb" data-hball="fam">s dětmi</button> · <button type="button" class="linkb" data-hball="me">bez dětí</button>`:'';
 $('#htb').innerHTML=H.slice(0,HLIM).map(({h,i})=>{const p=byId[h.p],kn=hKnown(h),fm=hFam(h);return `<tr><td><b>${esc(p.n)}</b>${h.src?'<br><span class="sub" style="font-size:13px">z importu '+esc(h.src)+'</span>':''}</td><td><input type="date" class="hdate" data-hi="${i}" value="${kn?esc(h.d):''}" aria-label="Datum výletu">${kn?'':'<br><span class="sub" style="font-size:12px">datum neznámé</span>'}</td><td><select class="hwho" data-hi="${i}" aria-label="S kým"><option value="fam"${fm?' selected':''}>S dětmi</option><option value="me"${fm?'':' selected'}>Bez dětí</option></select>${h.w?'':'<br><span class="sub" style="font-size:12px">odhad</span>'}</td><td><select class="hrate" data-hi="${i}" aria-label="Hodnocení">${[5,4,3,2,1].map(n=>`<option value="${n}"${+h.r===n?' selected':''}>${'★'.repeat(n)+'☆'.repeat(5-n)}</option>`).join('')}</select></td><td><label class="check hag"><input type="checkbox" class="hagain" data-hi="${i}"${h.again?' checked':''}> Znovu</label></td><td><button class="x" type="button" data-hdel="${i}" aria-label="Smazat">×</button></td></tr>`}).join('')||`<tr><td colspan="6" class="empty">${S.hist.length?'Filtru nic neodpovídá.':'Zatím nic zapsaného.'}</td></tr>`;
 $('#hmore').innerHTML=H.length>HLIM?`<button type="button" class="small nearmore" data-hmore>Zobrazit další (${H.length-HLIM})</button>`:'';
 $('#ignn').textContent=S.ign.length?'('+S.ign.length+')':'';
 $('#ign').innerHTML=S.ign.length?S.ign.map(id=>byId[id]?`<div class="kid" style="grid-template-columns:minmax(0,1fr) auto;align-items:center"><span><b>${esc(byId[id].n)}</b><br><span class="sub" style="font-size:13px">${byId[id].t.map(k=>SUB[k]).join(', ')} · ${esc(byId[id].okres)}</span></span><button class="small" type="button" data-unign="${id}">Vrátit</button></div>`:'').join(''):'<p class="sub">Zatím nic. U doporučení klepněte na „Nezajímá nás“ a místo se přestane nabízet.</p>';
 $('#wish').innerHTML=S.wish.map(id=>byId[id]?`<div class="kid" style="grid-template-columns:minmax(0,1fr) 44px;align-items:center"><span><b>${esc(byId[id].n)}</b></span><button class="x" type="button" data-wdel="${id}" aria-label="Odebrat">×</button></div>`:'').join('')||'<p class="sub">Seznam je prázdný.</p>';
 $('#hw').value=S.profile.kids.length&&!ADULT()?'fam':'me';
}
const hChanged=()=>{save();try{renderSb()}catch(e){}renderHist()};
$('#htb').addEventListener('click',e=>{const b=e.target.closest('[data-hdel]');if(b){S.hist.splice(+b.dataset.hdel,1);hChanged()}});
$('#htb').addEventListener('change',e=>{const t=e.target,h=S.hist[+t.dataset.hi];if(!h)return;
 if(t.classList.contains('hdate')){if(!/^\d{4}-\d\d-\d\d$/.test(t.value))return;h.d=t.value;h.de=1;if(!h.w&&!hFam(h))h.w='me'}else if(t.classList.contains('hwho'))h.w=t.value;else if(t.classList.contains('hrate'))h.r=+t.value;else if(t.classList.contains('hagain'))h.again=t.checked;hChanged()});
['#hq','#hfw','#hfy','#hfc','#hfs'].forEach(x=>$(x).addEventListener(x==='#hq'?'input':'change',()=>{HLIM=50;renderHist()}));
$('#hmore').addEventListener('click',e=>{if(e.target.closest('[data-hmore]')){HLIM+=100;renderHist()}});
$('#hbulk').addEventListener('click',e=>{const b=e.target.closest('[data-hball]');if(!b)return;const fw=$('#hfw').value,fy=$('#hfy').value,fc=$('#hfc').value,q=norm($('#hq').value||'');let n=0;
 S.hist.forEach(h=>{const p=byId[h.p];if(!p)return;if(q&&!norm(p.n).includes(q))return;if(fw&&(fw==='fam')!==hFam(h))return;if(fy==='nd'?hKnown(h):fy&&(!hKnown(h)||!String(h.d).startsWith(fy)))return;if(fc&&SUBCAT[p.t[0]]!==fc)return;h.w=b.dataset.hball;n++});
 hChanged();toast(`Nastaveno u ${n} výletů.`)});
$('#ign').addEventListener('click',e=>{const b=e.target.closest('[data-unign]');if(b){S.ign=S.ign.filter(x=>x!==b.dataset.unign);save();renderHist()}});
$('#wish').addEventListener('click',e=>{const b=e.target.closest('[data-wdel]');if(b){tog(S.wish,b.dataset.wdel);renderHist()}});

// import
const STOP=new Set(['hrad','hrady','zamek','zoo','park','muzeum','praha','skaly','skalni','mesto','lazne','jeskyne','stezka','rozhledna','statni','restaurace','pivovar','centrum','science','national','castle','the']);
function match(name,ll){
 if(ll){let b=null,bd=1.5;for(const p of P){const d=dist(ll[0],ll[1],p.lat,p.lon);if(d<bd){bd=d;b=p}}if(b)return b}
 const n=norm(name);if(!n)return null;
 for(const p of P){const q=norm(p.n);if(q===n||q.includes(n)||n.includes(q))return p}
 const w=n.split(' ').filter(x=>x.length>=4&&!STOP.has(x));
 for(const p of P){const q=norm(p.n).split(' ');if(w.some(x=>q.some(y=>y.length>=4&&(y.startsWith(x.slice(0,5))||x.startsWith(y.slice(0,5))))))return p}
 return null}
const csvRows=t=>{const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==','){r.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=c}if(f||r.length){r.push(f);rows.push(r)}return rows.filter(x=>x.some(Boolean))};
const kind=fn=>{const n=norm(fn);if(/chci navstivit|want to go|wish|chceme/.test(n))return 'wish';if(/navstiveno|visited|byli|recenz|review/.test(n))return 'hist';if(/oblibene|favorite|starred|saved places|ulozena mista/.test(n))return 'wish';return 'wish'};
function parse(fn,text){
 const out=[],k=kind(fn),low=fn.toLowerCase();
 if(low.endsWith('.csv')){const rows=csvRows(text),h=rows.shift()||[],ti=Math.max(0,h.findIndex(x=>/title|n[aá]zev/i.test(x))),ui=h.findIndex(x=>/url/i.test(x));
  rows.forEach(r=>{const m=(r[ui]||'').match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);out.push({name:r[ti],ll:m?[+m[1],+m[2]]:null,k})})}
 else if(low.endsWith('.json')){let j;try{j=JSON.parse(text)}catch(e){return out}
  (j.features||[]).forEach(f=>{const pr=f.properties||{},loc=pr.location||{},g=f.geometry&&f.geometry.coordinates;
   const rating=pr.five_star_rating_published||pr.rating;
   out.push({name:loc.name||pr.Title||pr.name||'',ll:g&&(g[0]||g[1])?[+g[1],+g[0]]:null,k:rating?'hist':k,r:rating?Math.round(+rating):null,d:(pr.date||'').slice(0,10)})})}
 else{const doc=new DOMParser().parseFromString(text,'application/xml');
  doc.querySelectorAll('wpt').forEach(w=>out.push({name:w.querySelector('name')?.textContent||'',ll:[+w.getAttribute('lat'),+w.getAttribute('lon')],k}));
  doc.querySelectorAll('Placemark').forEach(pm=>{const c=(pm.querySelector('coordinates')?.textContent||'').trim().split(',');out.push({name:pm.querySelector('name')?.textContent||'',ll:c.length>1?[+c[1],+c[0]]:null,k})})}
 return out}
function applyImport(files){
 let ok=[],miss=[];
 for(const [fn,text] of files)for(const it of parse(fn,text)){
  const p=match(it.name,it.ll);if(!p){miss.push(it.name||'(bez názvu)');continue}
  if(it.k==='hist'){if(!S.hist.some(h=>h.p===p.id&&h.src))S.hist.push({p:p.id,d:/^\d{4}-\d\d-\d\d$/.test(it.d||'')?it.d:ago(365),r:it.r||4,again:(it.r||4)>=4,src:fn});S.wish=S.wish.filter(x=>x!==p.id)}
  else if(!S.wish.includes(p.id)&&!S.hist.some(h=>h.p===p.id))S.wish.push(p.id);
  ok.push([it.name,p.n,it.k])}
 save();renderHist();
 $('#impres').innerHTML=`<div class="note"><b>Spárováno ${ok.length} z ${ok.length+miss.length} míst.</b> ${ok.map(([a,b,k])=>esc(a)+' → '+esc(b)+' ('+(k==='hist'?'navštívené':'chceme někdy')+')').join('; ')}.</div>`+(miss.length?`<div class="note">Nenalezeno v databázi: ${miss.map(esc).join(', ')}. Plná verze s tisíci míst z OpenStreetMap by jich spárovala víc, zbytek půjde přiřadit ručně.</div>`:'');
}
$('#imp').onchange=async e=>{const fs=[...e.target.files];const data=await Promise.all(fs.map(async f=>[f.name,await f.text()]));applyImport(data);e.target.value=''};

chips($('#znf'),{any:'Je mi to jedno',new:'Jen kde ještě nemám známku'},()=>S.ask.znf,k=>{S.ask.znf=k;save()});
drawFrom();pill();
let DEFER=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFER=e;$('#inst').hidden=false});
$('#inst').onclick=async()=>{if(!DEFER)return;DEFER.prompt();await DEFER.userChoice;DEFER=null;$('#inst').hidden=true};
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!window.__rl){window.__rl=1;location.reload()}})}
// dotazník pro testery: odpovědi zůstávají v telefonu, dokud je uživatel sám nepošle
{const DQ=S.dq||(S.dq={});const f=$('#dotf');
 f.querySelectorAll('[data-q]').forEach(el=>{const q=el.dataset.q,multi=el.hasAttribute('data-multi'),o={};el.dataset.opts.split('|').forEach(v=>o[v]=v);
  chips(el,o,()=>DQ[q]||(multi?[]:''),k=>{if(multi){const L=DQ[q]||(DQ[q]=[]);L.includes(k)?L.splice(L.indexOf(k),1):L.push(k)}else DQ[q]=DQ[q]===k?'':k;save()},multi)});
 $('#dq_txt').value=DQ.txt||'';$('#dq_txt').oninput=e=>{DQ.txt=e.target.value;save()};
 const text=()=>{const L=[['Jak často',DQ.cast],['Výlet díky appce',DQ.vylet],['První tipy',DQ.tipy],['Líbilo se',(DQ.fce||[]).join(', ')],['Zbytečné/matoucí',(DQ.zbytecne||[]).join(', ')],['Chybělo/vadilo',(DQ.txt||'').trim()],['Zaplatil/a bych',DQ.cena]].filter(([,v])=>v);
  if($("#dq_stat").checked){L.push(['Souhrn',`${S.hist.length} zapsaných výletů, úroveň ${curLvl()}, ${S.profile.kids.length?'s dětmi':'bez dětí'}`])}
  return 'Kam dnes – dotazník\n'+L.map(([k,v])=>k+': '+v).join('\n')};
 $('#dq_send').onclick=()=>{const t=text();$('#dq_out').textContent=t;$('#dq_out').hidden=false;$('#dq_acts').hidden=false;$('#dq_share').hidden=!navigator.share;$('#dq_out').scrollIntoView({block:'nearest'})};
 $('#dq_copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('#dq_copy').textContent='Zkopírováno ✓'}catch(e){$('#dq_copy').textContent='Označte text a zkopírujte ručně'}};
 $('#dq_share').onclick=()=>{navigator.share&&navigator.share({title:'Kam dnes – dotazník',text:text()}).catch(()=>{})}}
// úvodní nastavení na 30 vteřin: děti, domov, 3 zájmy; zbytek se appka naučí z výletů
const AGEB={0:'do 2 let',3:'3–5 let',6:'6–9 let',10:'10–14 let',15:'15+'};
const PICKS=['hrady','zamky','rozhledny','zoo','hriste','vodopady','jeskyne','science','koupaliste','pohadky','farmy','naucne','skaly','muzea','sladke','dinoparky','pivovary','zeleznice'];
function intro(i){let m=document.getElementById('intro');if(!m){m=document.createElement('div');m.id='intro';m.className='modal';document.body.appendChild(m)}
 const pr=S.profile,N=4,adult=S.ask.who==='adults';
 const ages=new Set(pr.kids.map(k=>{const a=+k.a;return a<3?0:a<6?3:a<10?6:a<15?10:15}));
 const ints=adult?pr.intsA:pr.ints;
 const steps=[
  ['Kdo s vámi jezdí?','Podle věku dětí hlídáme náročnost a délku chůze. Jména a přesný věk můžete doplnit později.',
   `<div class="chips" style="justify-content:center">${Object.entries(AGEB).map(([k,v])=>`<button type="button" data-age="${k}" aria-pressed="${!adult&&ages.has(+k)}">${v}</button>`).join('')}</div><div class="chips" style="justify-content:center;margin-top:10px"><button type="button" data-solo aria-pressed="${adult}">Jezdíme bez dětí</button></div>`],
  ['Odkud vyrážíte?','Čas cesty počítáme od domova. Poloha zůstává jen v tomto telefonu.',
   `<button type="button" class="go" data-igps style="width:100%">${lic('pin',18)} Podle mé polohy</button><p class="sub" style="text-align:center;margin:10px 0 6px">nebo napište obec či čtvrť</p><input type="text" id="iaddr" style="width:100%" placeholder="Třeba Beroun nebo Praha – Chodov" value="${esc(pr.lls==='obec'||!pr.ll?pr.addr:'')}"><p class="sub" id="igpsv" style="text-align:center;font-size:13px">${pr.ll?'Domov nastaven podle polohy.':''}</p>`],
  ['Co vás baví?','Vyberte aspoň tři věci. Další zájmy se appka naučí z vašich výletů a hodnocení.',
   `<div class="chips" style="justify-content:center">${PICKS.filter(k=>k in SUB).map(k=>`<button type="button" data-int="${k}" aria-pressed="${ints.includes(k)}">${esc(SUB[k])}</button>`).join('')}</div><p class="sub" id="icnt" style="text-align:center;font-size:13px"></p>`],
  ['Hotovo, můžete vyrazit','Po výletu klepněte „Byli jsme tu“ a dejte hvězdičky, tipy se tím zpřesní. Podrobnosti jako WC, kočárek nebo rozpočet najdete v Nastavení. Tip: v prohlížeči zvolte „Přidat na plochu“ a appka pojede i offline.','']];
 if(i<0){m.innerHTML=`<div class="mbox welcome"><img class="wlogo" src="icons/logo-den.svg" alt=""><h2>Vítejte v Kam dnes</h2><p style="text-align:center">Poradíme, kam dnes vyrazit na výlet, s dětmi i bez nich.</p><ul><li><b>${lic('kompas',22)}</b><span>Tipy podle času, počasí a toho, co vás baví</span></li><li><b>${lic('offline',22)}</b><span>Funguje i bez signálu</span></li><li><b>${lic('soukromi',22)}</b><span>Vaše údaje zůstávají jen v tomto telefonu</span></li></ul><p class="sub" style="text-align:center;font-size:14px">Chcete si appku za půl minuty přizpůsobit? Pár otázek o rodině a zájmech, kdykoli to jde změnit.</p><div class="row2" style="margin-top:14px"><button type="button" class="small" data-wlater>Rozhlédnu se sám</button><button type="button" class="go" data-wgo>Přizpůsobit</button></div></div>`;
  m.hidden=false;m.onclick=e=>{if(e.target.closest('[data-wgo]'))intro(0);else if(e.target.closest('[data-wlater]')){m.hidden=true;S.intro=1;if(!pr.ints.length)pr.ints=[...DEF.profile.ints];save();onbHint()}};return}
 const [h,t,body]=steps[i];
 m.innerHTML=`<div class="mbox"><div class="dots2">${steps.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div><h2>${h}</h2><p>${t}</p>${body}<div class="row2" style="margin-top:16px">${i<N-1?`<button type="button" class="small" data-iskip>${i?'Zpět':'Přeskočit'}</button><button type="button" class="go" data-inext>Další</button>`:`<button type="button" class="small" data-iback>Zpět</button><button type="button" class="go" data-idone>Najít výlet</button>`}</div></div>`;
 const cnt=()=>{const c=m.querySelector('#icnt');if(c){const n=(S.ask.who==='adults'?pr.intsA:pr.ints).filter(k=>PICKS.includes(k)).length;c.textContent=n<3?`Vybráno ${n} z aspoň 3`:`Vybráno ${n}`}};cnt();
 const sel=m.querySelector('#iaddr');if(sel)obecPick(sel,x=>{pr.addr=x.l;pr.ll=x.ll;pr.acc=0;pr.lls='obec';save();const v=m.querySelector('#igpsv');locBox(v,pr.ll,{title:'Domov: '+x.l,z:14,note:'Střed obce. Špendlík můžete posunout na svůj dům.',onMove:q=>{pr.ll=q;pr.lls='pin';save()}});typeof homeNote==='function'&&homeNote()});
 m.hidden=false;
 const end=()=>{m.hidden=true;S.intro=1;onbHint();if(!pr.ints.length)pr.ints=[...DEF.profile.ints];save();renderKids();typeof drawInts==='function'&&drawInts();typeof paceUI==='function'&&paceUI();$('#addr').value=pr.ll&&pr.lls!=='obec'?'':pr.addr;homeNote()};
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.age!=null){const a=+b.dataset.age,on=b.getAttribute('aria-pressed')==='true';S.ask.who='kids';m.querySelector('[data-solo]').setAttribute('aria-pressed','false');
   if(on){pr.kids=pr.kids.filter(k=>{const x=+k.a;return (x<3?0:x<6?3:x<10?6:x<15?10:15)!==a})}else{const aa={0:1,3:4,6:7,10:12,15:16}[a];pr.kids.push({n:'',a:aa,y:new Date().getFullYear()-aa,m:0})}
   b.setAttribute('aria-pressed',String(!on));save();return}
  if(b.dataset.solo!=null){const on=b.getAttribute('aria-pressed')!=='true';S.ask.who=on?'adults':'kids';b.setAttribute('aria-pressed',String(on));if(on)m.querySelectorAll('[data-age]').forEach(x=>x.setAttribute('aria-pressed','false'));save();return}
  if(b.dataset.int){const k=b.dataset.int,L=S.ask.who==='adults'?pr.intsA:pr.ints,on=L.includes(k);if(on)L.splice(L.indexOf(k),1);else L.push(k);b.setAttribute('aria-pressed',String(!on));save();cnt();return}
  if(b.dataset.igps!=null){const v=m.querySelector('#igpsv');if(v._m){v._m.remove();v._m=null}v.textContent='Zjišťuji polohu…';try{const g=await getGPS();pr.ll=[g[0],g[1]];pr.acc=g[2];pr.lls='gps';save();locBox(v,pr.ll,{title:'Domov nastaven sem',acc:g[2],z:16,note:'Kdyby špendlík neseděl, posuňte ho. Uloženo jen v tomto telefonu.',onMove:q=>{pr.ll=q;pr.acc=0;save()}})}catch(err){v.textContent=err.message}return}
  if(b.dataset.inext!=null)return intro(i+1);
  if(b.dataset.iback!=null||(b.dataset.iskip!=null&&i>0))return intro(i-1);
  if(b.dataset.iskip!=null){end();return}
  if(b.dataset.idone!=null){S.onb=1;end();show('dnes');history.replaceState(null,'','#');$('#ask')?.requestSubmit?.()}}}
$('#introagain').onclick=()=>intro(0);
// nenápadná připomínka na hlavní stránce, dokud uživatel průvodce nedokončí nebo ji neodmítne
function onbHint(){const h=$('#onbhint');if(h)h.hidden=!!(S.onb||S.onbNo||S.hist.length||!S.intro||S.profile.kids.length||S.ask.who==='adults')}
$('#onbgo').onclick=()=>intro(0);$('#onbno').onclick=()=>{S.onbNo=1;save();onbHint()};onbHint();
if(!S.intro){if(S.hist.length||S.profile.kids.length){S.intro=1;save()}else{S.profile.ints=[];setTimeout(()=>intro(-1),400)}}
const go=()=>{const [h,g]=location.hash.slice(1).split('/');if(h==='nast'&&g&&document.getElementById('g-'+g)){history.replaceState(null,'','#nast');show('nast');openGrp(g);return}show(['profil','hist','sbirka','data','nast'].includes(h)?h:'dnes')};
mapUI();
window.addEventListener('hashchange',go);go();
}
main().catch(e=>{console.error(e);const el=document.getElementById('res');if(el)el.innerHTML='<div class="card empty">Data se nepodařilo načíst. Zkuste to znovu, až budete online.</div>'});
