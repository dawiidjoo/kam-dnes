// Prostěven – úplný seznam míst a jeho procházení na Výletech pod tipy („Vyberte si sami“), bez ohledu na zájmy
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// Méně známá místa (mimo data/places.json) leží v data/vse/<skupina>.json. Soubor je vždy pro celou ČR,
// takže server z dotazu nepozná, kde uživatel je. Vybírají se z nich i tipy (extra() ve vysledky.js).
const VSE=META.vse||null,VSF={},CATS=Object.keys(CAT);
// v úplném seznamu jsou i běžné hospody a kina, názvy skupin tomu odpovídají
const subA=k=>({restaurace:'Restaurace a hospody',divadla:'Divadla a kina'})[k]||SUB[k];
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
// všechna místa vybraných skupin do rad km
function okFind(ll,rad,cats){const out=[],seen=new Set(),dl=rad/110,dn=dl/Math.cos(ll[0]*Math.PI/180);
 const take=p=>{if(seen.has(p.id))return;const km=dist(ll[0],ll[1],p.lat,p.lon);if(km>rad)return;seen.add(p.id);out.push([p,km])};
 for(const p of BASE)if(Math.abs(p.lat-ll[0])<=dl&&Math.abs(p.lon-ll[1])<=dn&&p.t.some(k=>cats.includes(SUBCAT[k])))take(p);
 const a=(ll[0]-dl)*1e4,b=(ll[0]+dl)*1e4,c=(ll[1]-dn)*1e4,d=(ll[1]+dn)*1e4;
 for(const g of cats)if(VSF[g])for(const r of VSF[g].p)if(r[2]>=a&&r[2]<=b&&r[3]>=c&&r[3]<=d)take(vseP(VSF[g],r));
 return out}

const OKR=[1,3,5,10,20,50],OK={own:null,get from(){if(this.own)return this.own;const s=start();return {n:s.n,ll:s.ll}},open:false,list:[],shown:20,q:'',seq:0};
const okS=()=>{S.ui=S.ui||{};const o=S.ui.ok||(S.ui.ok={r:5,c:'',k:[],so:'km'});o.k=(o.k||[]).filter(k=>SUBCAT[k]===o.c);if(!(o.c in CAT))o.c='';return o};
let OMAP=null,OLAY=null;
function okMap(){if(!OMAP){OMAP=L.map('omap',{zoomControl:true}).setView([49.8,15.5],7);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,crossOrigin:true,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">přispěvatelé OpenStreetMap</a>'}).addTo(OMAP);
  OLAY=L.layerGroup().addTo(OMAP);OMAP._cv=L.canvas({padding:.3})}
 OMAP.invalidateSize();OLAY.clearLayers();const o=okS(),ll=OK.from.ll,d=o.r/111;
 L.circle(ll,{radius:o.r*1000,color:'#0a7d88',weight:2,fillOpacity:.04,interactive:false}).addTo(OLAY);
 OK.list.slice(0,3000).forEach(([p])=>L.circleMarker([p.lat,p.lon],{renderer:OMAP._cv,radius:6,weight:1.5,color:'#fff',fillColor:GCOL[SUBCAT[okSub(p)]],fillOpacity:.95}).bindPopup(()=>`<b>${esc(named(p).n)}</b><br>${esc(p.t.map(subA).join(', '))}<br><button type="button" class="small" data-ok="${p.id}" style="margin-top:6px">Podrobnosti</button>`).addTo(OLAY));
 L.marker(ll,{icon:pinIcon('',false,'home'),zIndexOffset:500}).bindTooltip(esc(OK.from.n)).addTo(OLAY);
 OMAP.fitBounds([[ll[0]-d,ll[1]-d*1.5],[ll[0]+d,ll[1]+d*1.5]],{padding:[10,10]});
 $('#okmn').textContent=OK.list.length>3000?'Na mapě je 3 000 nejbližších míst.':''}
// druh, pod kterým místo ukázat: ten, který si uživatel vybral
const okSub=p=>{const o=okS();return (o.k.length&&p.t.find(k=>o.k.includes(k)))||(o.c&&p.t.find(k=>SUBCAT[k]===o.c))||p.t[0]};
const okRow=([p,km])=>{named(p);const od=p.oh?ohDay(p.oh,new Date()):null,k=okSub(p),v=S.hist.some(h=>h.p===p.id);
 return `<button type="button" class="qi okr" data-ok="${p.id}"><i class="okd" style="background:${GCOL[SUBCAT[k]]}"></i><b>${esc(p.n)}</b><span>${[esc(subA(k)),km<1?Math.round(km*100)*10+' m':km1(km)+' km',od?(od.open?(od.txt==='nonstop'?'dnes nonstop':od.txt?'dnes '+esc(od.txt):''):'dnes zavřeno'):'',v?'navštíveno':'',S.wish.includes(p.id)?'na později':'',S.ign.includes(p.id)?'nezajímá':''].filter(Boolean).join(' · ')}</span></button>`};
function okList(){const L0=OK.list;$('#oklist').innerHTML=L0.slice(0,OK.shown).map(okRow).join('')+(L0.length>OK.shown?`<button type="button" class="small nearmore" data-okmore>Zobrazit další (${(L0.length-OK.shown).toLocaleString('cs')})</button>`:'')}
const okBtn=(at,k,on,t,n)=>`<button type="button" data-${at}="${k}" aria-pressed="${on}">${t}${n!=null?` <small>${n.toLocaleString('cs')}</small>`:''}</button>`;
// skupiny jsou vidět pořád, okruh, mapa a seznam až po výběru
const okBar=(n={})=>{const o=okS();$('#okbody').hidden=$('#okx').hidden=!OK.open;$('#okcat').innerHTML=[['','Vše'],...CATS.map(c=>[c,esc(CAT[c][0])])].map(([c,t])=>okBtn('okc',c,OK.open&&c===o.c,t,n[c])).join('')};
async function okRun(){const o=okS(),seq=++OK.seq;okBar();if(!OK.open)return;
 const cats=o.c?[o.c]:CATS;let full=!VSE||cats.every(c=>VSF[c]);
 if(!full){$('#okhead').textContent='Načítám místa…';full=await vseLoad(cats);if(seq!==OK.seq)return}
 const all=okFind(OK.from.ll,o.r,cats),nc={},ns={};
 all.forEach(([p])=>{new Set(p.t.map(k=>SUBCAT[k])).forEach(c=>nc[c]=(nc[c]||0)+1);p.t.forEach(k=>ns[k]=(ns[k]||0)+1)});
 const q=norm(OK.q);let l=o.k.length?all.filter(([p])=>p.t.some(k=>o.k.includes(k))):all;
 if(q)l=l.filter(([p])=>(p.nn||(p.nn=norm(named(p).n))).includes(q));
 const fit=x=>S.ign.includes(x[0].id)?2:likes(x[0])?0:1;
 l.sort(o.so==='fit'?(a,b)=>fit(a)-fit(b)||a[1]-b[1]:(a,b)=>a[1]-b[1]);OK.list=l;OK.shown=20;
 const btn=okBtn;
 $('#okfrom').innerHTML=`<b>${esc(OK.from.n)}</b>`;
 $('#okrad').innerHTML=OKR.map(k=>btn('okr',k,k===o.r,k+' km')).join('');
 okBar(o.c?{[o.c]:nc[o.c]||0}:{'':all.length,...Object.fromEntries(CATS.map(c=>[c,nc[c]||0]))});
 $('#oksub').innerHTML=o.c?Object.keys(CAT[o.c][1]).map(k=>btn('okk',k,o.k.includes(k),esc(subA(k)),ns[k]||0)).join(''):'';
 $('#okso').innerHTML=btn('oks','km',o.so==='km','Nejblíž')+btn('oks','fit',o.so==='fit','Nejdřív moje zájmy');
 $('#okhead').textContent=(l.length?mist(l.length).replace(/^\d+/,n=>(+n).toLocaleString('cs')):'Nic')+' do '+o.r+' km';
 $('#oknote').innerHTML=!VSE?'<p class="note">Zatím vidíte jen známější místa. Úplný seznam se doplní s nejbližší aktualizací dat.</p>':full?'':'<p class="note">Úplný seznam se nepodařilo načíst, vidíte jen známější místa. <button type="button" class="linkb" data-okre>Zkusit znovu</button></p>';
 okList();if(!l.length)$('#oklist').innerHTML='<p class="sub">Zkuste větší okruh nebo jiný druh míst.</p>';
 try{okMap()}catch(e){console.error(e)}}
// karta místa stejná jako u tipů; místo mimo dnešní nastavení se ukáže taky
function okOpen(id){const p=byId[id];if(!p)return;named(p);const st=OK.from;
 const {r,note}=anyCard(p,st),d=document.createElement('div');d.innerHTML=(note?`<div class="note">${esc(note)}</div>`:'')+cardHTML(r,0,st).replace('<em>1</em>','');
 const it=d.querySelector('.item');it.classList.add('shitem');const dt=it.querySelector('details');if(dt)dt.open=true;it.querySelectorAll('[data-loc]').forEach(b=>b.removeAttribute('data-loc'));sheet(p.n,d)}
$('#v-okoli').addEventListener('click',async e=>{const t=s=>e.target.closest('['+s+']'),o=okS();let b;
 if(b=t('data-ok')){okOpen(b.dataset.ok);return}
 if(t('data-okmore')){OK.shown+=100;okList();return}
 if(b=t('data-okr'))o.r=+b.dataset.okr;else if(t('data-okx')){OK.open=false;okBar();return}
 else if(b=t('data-okc')){OK.open=true;o.c=b.dataset.okc;o.k=[]}
 else if(b=t('data-okk')){const k=b.dataset.okk;o.k=o.k.includes(k)?o.k.filter(x=>x!==k):[...o.k,k]}
 else if(b=t('data-oks'))o.so=b.dataset.oks;
 else if(t('data-okgps')){const x=$('#okerr');x.hidden=true;try{const g=await getGPS();OK.own={n:'Vaše poloha',ll:[g[0],g[1]]}}catch(er){x.textContent=er.message;x.hidden=false;return}}
 else if(t('data-okhome'))OK.own=null;
 else if(!t('data-okre'))return;
 save();okRun()});
{const i=$('#okobec');obecPick(i,x=>{OK.own={n:x.l,ll:x.ll};i.value='';okRun()});let tm=0;$('#okq').addEventListener('input',e=>{OK.q=e.target.value;clearTimeout(tm);tm=setTimeout(okRun,200)})}
// odkaz z formuláře nebo starší #okoli: otevřít procházení a posunout se k němu
function okShow(){OK.open=true;if(V2()&&S.planOn){S.planOn=false;recAsk();HOMEALL=false;save();drawAsk();run()}HOMEMAP=false;homeRender();okRun();$('#v-okoli').scrollIntoView({behavior:'smooth',block:'start'})}
okBar();
// aby seznam fungoval i offline, stáhne se po spuštění na pozadí (jednou po každé aktualizaci dat; na mobilních datech jen skupiny, které potřebují tipy)
const okWarm=async()=>{const c=navigator.connection||{};if(!VSE||!navigator.onLine||c.saveData||c.type==='cellular'||!('serviceWorker' in navigator)||!navigator.serviceWorker.controller)return;
 for(const g of CATS)try{await fetch('data/vse/'+g+'.json?v='+encodeURIComponent(VSE.g))}catch(e){return}};
setTimeout(okWarm,8000);
