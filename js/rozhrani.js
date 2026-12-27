// Prostěven – nastavení, ikony, formulář, geo, otevírací doba, panely, hlavní obrazovka
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// nastavení jako samostatné obrazovky: seznam → podstránka (zpět tlačítkem i systémovým zpět)
// vlastní čárové ikony (jednotný styl celé appky, žádné emoji)
function lic(n,z=20){const D={rodina:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-1a6 6 0 0 1 12 0v1"/><circle cx="17.5" cy="10" r="2.2"/><path d="M16 21v-.5a3.8 3.8 0 0 1 6-3.1"/>',
 mcheck:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.5"/>',mplus:'<path d="M12 5v14M5 12h14"/>',meye:'<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.6 6.6C4.4 8.1 3 12 3 12s4 6 9 6c1.6 0 3-.4 4.3-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
 domov:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 zajmy:'<path d="M12 20s-7-4.4-9.2-8.7A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9.2 4.7C19 15.6 12 20 12 20z"/>',
 vzhled:'<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10" cy="7.3" r="1"/><circle cx="15" cy="7.8" r="1"/>',
 data:'<path d="M20 11a8 8 0 0 0-14.7-4.4L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.7 4.4L20 16"/><path d="M20 21v-5h-5"/>',
 napoveda:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 4"/><path d="M12 17.4v.1"/>',
 dotaznik:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 import:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>',
 zaloha:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
 dokument:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
 soukromi:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>',
 nast:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 foto:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 pin:'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
 kompas:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
 offline:'<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12a10 10 0 0 1 13 0"/><path d="M9 15.5a5 5 0 0 1 6 0"/><path d="M12 19h.01"/><path d="M3 3l18 18"/>',
 destnik:'<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v7a2 2 0 0 1-4 0"/>',
 uceni:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 pohar:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M9 20h6M10 17h4"/>',
 vlajka:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
 stit:'<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M12 8v5M9.5 10.5h5"/>',
 telefon:'<path d="M5 4h3.5l1.5 4-2 1.3a11 11 0 0 0 6.7 6.7L16 14l4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
 stahnout:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
 prisrt:'<path d="M3 11l9-6 9 6"/><path d="M6 9.5V20M18 9.5V20"/><path d="M4 20h16"/>'};
 return `<svg class="lic" viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[n]||''}</svg>`}
const SGRP=[['Můj profil',[['rodina',lic('rodina')],['domov',lic('domov')],['zajmy',lic('zajmy')],['bezpeci',lic('stit')]]],['Sdílení a přenos',[['rodsync',lic('rodina')],['zaloha',lic('zaloha')],['import',lic('import')]]],['Appka',[['@inst',lic('stahnout')],['vzhled',lic('vzhled')],['uceni',lic('uceni')],['data',lic('data')]]],['Pomoc a soukromí',[['napoveda',lic('napoveda')],['dotaznik',lic('dotaznik')],['soukromi',lic('soukromi')],['@doc',lic('dokument')]]]];
// běží už jako nainstalovaná appka (z plochy)?
const isApp=()=>!!window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const slist=()=>{$('#slist').innerHTML=SGRP.map(([t,rows])=>`<h3 class="slh">${t}</h3><div class="sl">${rows.map(([g,i])=>{const d=document.getElementById('g-'+g);if(g==='@inst')return isApp()?'':`<button type="button" class="srow" data-instgo><span class="si">${i}</span><span class="stx"><b>Nainstalovat appku</b><span>ikona na ploše telefonu nebo počítače, funguje i offline</span></span><span class="sch">›</span></button>`;if(g==='@doc')return `<a class="srow sdoc" href="soukromi.html"><span class="si">${i}</span><span class="stx"><b>Zásady a podmínky</b><span>soukromí, podmínky užívání, autorská práva</span></span><span class="sch">›</span></a>`;return d?`<button type="button" class="srow" data-sg="${g}"><span class="si">${i}</span><span class="stx"><b>${esc(d.dataset.t)}</b><span>${esc(d.dataset.s)}</span></span><span class="sch">›</span></button>`:''}).join('')}</div>`).join('')};
// rozpracované změny: na stránkách nastavení a při úpravě výletu se nic neuloží, dokud nedáte „Uložit“
const DGRP=new Set(['rodina','domov','zajmy','bezpeci','vzhled','uceni']);
const dDirty=()=>!!DRAFT&&JSON.stringify(S)!==DRAFT.snap;
function dBar(){const b=$('#dbar');if(b)b.hidden=!dDirty();document.body.classList.toggle('hasdbar',dDirty())}
function dStart(tag,dest){if(DRAFT&&DRAFT.tag===tag)return;if(!dLeave(dest))return;DRAFT={tag,snap:JSON.stringify(S)};dBar()}
function dSave(){if(!DRAFT)return;const t=DRAFT.tag;DRAFT=null;save();DRAFT={tag:t,snap:JSON.stringify(S)};dBar();toast('Změny jsou uložené.')}
// zahodit = vrátit stav z telefonu (nic se nezapsalo) a otevřít stejné místo znovu
// zahodit: data se znovu načtou z telefonu (nic se nezapsalo) a appka otevře stránku, kam jste mířili, nebo tu, kde jste byli
function dDrop(dest){const t=DRAFT&&DRAFT.tag;DRAFT=null;dBar();try{sessionStorage.setItem('kd.go',dest||(t==='hist'?'hist':t&&t.startsWith('g:')?'nast/'+t.slice(2):'nast'))}catch(e){}location.reload()}
// odchod z rozpracované stránky: zeptat se, jestli uložit
function dLeave(dest){if(!DRAFT)return true;if(!dDirty()){DRAFT=null;dBar();return true}if(confirm('Máte neuložené změny. Uložit je?\n\nOK = uložit, Zrušit = zahodit'))dSave();else{dDrop(dest);return false}return true}
document.addEventListener('click',e=>{if(e.target.closest('#dbar [data-ds]'))dSave();else if(e.target.closest('#dbar [data-dx]')){if(confirm('Zahodit neuložené změny?'))dDrop()}});
addEventListener('beforeunload',e=>{if(dDirty()){e.preventDefault();e.returnValue=''}});
const sclose=()=>{if(!dLeave('nast'))return;document.querySelectorAll('.spage').forEach(x=>x.hidden=true);$('#slist').hidden=false;$('#v-nast .head2').hidden=false};
const openGrp=(g,push=true)=>{const d=document.getElementById('g-'+g);if(!d)return;if(DGRP.has(g))dStart('g:'+g,'nast/'+g);else if(!dLeave('nast/'+g))return;$('#slist').hidden=true;$('#v-nast .head2').hidden=true;document.querySelectorAll('.spage').forEach(x=>x.hidden=x!==d);d.classList.remove('enter');void d.offsetWidth;d.classList.add('enter');scrollTo({top:0});if(push)history.pushState({sg:g},'','#nast/'+g)};
addEventListener('popstate',e=>{if(!$('#v-nast').hidden){if(e.state&&e.state.sg)openGrp(e.state.sg,false);else sclose()}});
const show=(v,grp)=>{if(v==='okoli')v='dnes';if(v==='profil'){v='nast';grp=grp||'rodina'}if(grp==='potreby')grp='zajmy';if(v==='data'){v='nast';grp=grp||'data'}document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===v));['dnes','nast','hist','sbirka'].forEach(x=>{const el=$('#v-'+x),on=x===v;if(on&&el.hidden){el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter')}el.hidden=!on});document.body.dataset.view=v;if(v==='nast'&&!grp)sclose();scrollTo({top:0});if(v==='hist')renderHist();if(v==='nast'){tfUI();renderData();if(grp)openGrp(grp)}if(v==='sbirka'&&SBV!==VER){renderSb();SBV=VER}if(v==='dnes'){drawFrom();drawCats();drawSubs();fbar();const k=VER+'|'+iso(new Date());if(RUNV!==k){run();RUNV=VER+'|'+iso(new Date())}else setTimeout(()=>{try{MAP.invalidateSize()}catch(e){}},0)}};
// při přepínání záložek nepřepočítáváme nic, co se od minula nezměnilo (na mobilu to sekalo)
let SBV=-1,RUNV='';
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(DRAFT&&!dLeave(b.dataset.v))return;show(b.dataset.v);history.replaceState(null,'','#'+b.dataset.v)});

const DRAWS=new Map();
const chips=(el,opts,get,set,multi)=>{const draw=()=>{el.innerHTML=Object.entries(opts).map(([k,v])=>`<button type="button" data-k="${esc(k)}" aria-pressed="${multi?get().includes(k):get()===k}">${esc(v)}</button>`).join('')};draw();el.onclick=e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.k);draw()};if(el.closest&&el.closest('#ask'))DRAWS.set(el,draw);return draw};
const tog=(arr,k)=>{const j=arr.indexOf(k);j<0?arr.push(k):arr.splice(j,1);save()};
const fmt=m=>{m=Math.round(m/5)*5;return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
const km1=x=>String(Math.round(x*10)/10).replace('.',',');

// odkud
const llOf=o=>o&&(o.ll||ADDR[o.a]||(OBCE.find(x=>x.l===o.a)||{}).ll)||ADDR['Praha 1 – Staré Město'];
const fromOpts=()=>{const o={home:'Domov',gps:'Kde jsem teď'};S.profile.saved.forEach((s,i)=>{if(s.n)o['s'+i]=s.n});if(S.ask.ob)o.ob=S.ask.ob.n;return o};
const start=()=>{const f=S.ask.from;if(f==='gps'&&S.gps)return{n:'Vaše poloha',ll:S.gps.ll,key:'gps'};
 if(f[0]==='s'){const s=S.profile.saved[+f.slice(1)];if(s)return{n:s.n,ll:llOf(s),key:s.n}}
 if(f==='ob'&&S.ask.ob)return{n:S.ask.ob.n,ll:S.ask.ob.ll,key:'ob'};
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
 if(typeof L==='undefined')return;const md=el.querySelector('.locm');try{const CF=window.KAMDNES_CONFIG||{};const m=L.map(md,{zoomControl:false,attributionControl:true,dragging:true,scrollWheelZoom:false,doubleClickZoom:true}).setView(ll,o.z||(acc&&acc>300?14:15));
 (CF.mapyKey?L.tileLayer(`https://api.mapy.com/v1/maptiles/outdoor/256/{z}/{x}/{y}?apikey=${CF.mapyKey}`,{maxZoom:18,crossOrigin:true,attribution:'<a href="https://api.mapy.com/copyright" target="_blank" rel="noopener">© Seznam.cz a.s. a další</a>'}):L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,crossOrigin:true,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">přispěvatelé OpenStreetMap</a>'})).addTo(m);
 if(acc)L.circle(ll,{radius:acc,color:'#0a7d88',weight:1,fillOpacity:.08,interactive:false}).addTo(m);
 const mk=L.marker(ll,{draggable:!!o.onMove,icon:L.divIcon({className:'',html:'<div class="lpin"></div>',iconSize:[22,22],iconAnchor:[11,11]})}).addTo(m);
 if(o.onMove)mk.on('dragend',()=>{const q=mk.getLatLng();o.onMove([+q.lat.toFixed(5),+q.lng.toFixed(5)])});
 el._m=m;if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(md.clientWidth){m.invalidateSize();m.setView(mk.getLatLng(),m.getZoom())}});ro.observe(md)}}catch(e){md.remove()}}
let drawFrom=()=>{};
{const el=$('#from');drawFrom=()=>{if(!fromOpts()[S.ask.from])S.ask.from='home';chips(el,fromOpts(),()=>S.ask.from,k=>{S.ask.from=k;AWAY=null;save();if(k==='gps')locate();else fromNote()});fromNote()}}
const locate=async()=>{$('#fromv').textContent='Zjišťuji polohu…';try{const g=await getGPS();S.gps={ll:[g[0],g[1]],acc:g[2],t:Date.now()};save();fromNote();askCh(0)}catch(e){$('#fromv').textContent=e.message}};
const fromNote=()=>{const s=start(),fv=$('#fromv');if(S.ask.from==='gps'&&S.gps){locBox(fv,S.gps.ll,{title:'Start odsud',acc:S.gps.acc,note:'Špendlík můžete posunout. Časy cesty jsou odhad ze vzdálenosti.',onMove:ll=>{S.gps.ll=ll;S.gps.acc=0;save();fromNote();askCh()}});return}if(fv._m){fv._m.remove();fv._m=null}fv.textContent=S.ask.from==='gps'?(S.gps?'Poloha z GPS (přesnost asi '+S.gps.acc+' m). Časy cesty jsou odhad ze vzdálenosti.':'Poloha zatím není zjištěná.'):S.ask.from==='home'?'Domov: '+(S.profile.ll&&S.profile.lls!=='obec'?'uložená poloha, '+whereTxt(S.profile.ll):S.profile.addr)+' · časy cesty odhadem':S.ask.from==='ob'?s.n+': střed obce, časy odhadem':s.n+': '+((S.profile.saved[+S.ask.from.slice(1)]||{}).ll?'vlastní poloha':(S.profile.saved[+S.ask.from.slice(1)]||{}).a)+' · časy odhadem'};

// kdy
const MON=['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'];
const DOW=['neděle','pondělí','úterý','středa','čtvrtek','pátek','sobota'];
const nextDow=n=>{const d=new Date();d.setDate(d.getDate()+((n-d.getDay()+7)%7));return d};
const day=()=>{const w=S.ask.when;if(w==='tom'){const d=new Date();d.setDate(d.getDate()+1);return d}if(w==='sat')return nextDow(6);if(w==='sun')return nextDow(0);if(w==='date'&&S.ask.date)return new Date(S.ask.date+'T12:00');return new Date()};
const DOWA=['neděli','pondělí','úterý','středu','čtvrtek','pátek','sobotu'],DOWL=['v neděli','v pondělí','v úterý','ve středu','ve čtvrtek','v pátek','v sobotu'];
const dayTxt=(loc)=>{const d=day();return S.ask.when==='today'?'dnes':S.ask.when==='tom'?'zítra':(loc?DOWL:DOWA)[d.getDay()]+' '+d.getDate()+'. '+(d.getMonth()+1)+'.'};
chips($('#when'),{today:'Dnes',tom:'Zítra',sat:'Sobota',sun:'Neděle',date:'Jiný den'},()=>S.ask.when,k=>{if(k==='today'&&S.ask.wa)S.ask.win='p';S.ask.wa=0;S.ask.when=k;$('#wdate').hidden=k!=='date';save();wxl()});
// časové okno od–do. Pro všechny je tu jen Celý den, Pár hodin a Vlastní čas; kdo má pravidelný režim (spaní dítěte, směny,
// tábor), uloží si svá okna pod vlastním názvem (S.profile.wins). Žádný denní režim appka nepředpokládá.
// Do okna se musí vejít cesta tam, návštěva i cesta zpět; počítá se z něj odjezd (S.ask.at) a zbývající čas (S.ask.hrs)
const nowMin=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()},isTd=()=>iso(day())===iso(new Date());
const myW=()=>S.profile.wins=Array.isArray(S.profile.wins)?S.profile.wins:[];
const WIN=()=>({...Object.fromEntries(myW().map(x=>['w:'+x.n,x.n])),c:'Celý den',p:'Pár hodin',v:'Vlastní čas'});
const wins=()=>{const n=nowMin(),s=S.profile.win||{};return {c:s.c||[480,1200],v:s.v||[540,900],p:isTd()&&n>=420?[n,Math.min(n+180,1439)]:[540,720],...Object.fromEntries(myW().map(x=>['w:'+x.n,x.w]))}};
let WEFF='c',WNOTE='',WEND=1200;
// dnešní okno, které už skončilo: nejdřív další dnešní uložené okno, jinak zítřek
function winFix(){const a=S.ask;if(a.wa){a.wa=0;if(a.when==='tom')a.when='today'}let W=wins();if(!W[a.win])a.win='c';WEFF=a.win;WNOTE='';
 let td=isTd();const n=nowMin(),left=k=>W[k][1]-Math.max(n,W[k][0]);
 if(td&&left(WEFF)<(WEFF==='v'||WEFF==='p'?30:75)){const nx=WEFF.startsWith('w:')&&Object.keys(W).filter(k=>k.startsWith('w:')&&k!==WEFF&&left(k)>=75).sort((x,y)=>W[x][0]-W[y][0])[0];
  if(nx){WNOTE=`„${WIN()[WEFF]}“ už dnes končí, počítáme s „${WIN()[nx]}“.`;WEFF=nx}
  else if(a.when==='today'){a.when='tom';a.wa=1;td=false;W=wins();WNOTE='Dnes už je pozdě, ukazujeme tipy na zítřek. Pro dnešek vyberte nahoře Kdy: Dnes.'}}
 const run=td&&n>=W[WEFF][0],from=run?n:W[WEFF][0];WEND=W[WEFF][1];a.at=run&&a.when==='today'?'now':from;a.hrs=Math.max(.5,Math.floor((WEND-from)/15)/4);
 if(run&&!WNOTE&&WEFF!=='p')WNOTE='Dnes zbývá '+hT()+' i s cestou zpět.'}
const hT=()=>fmt(S.ask.hrs*60),hs=m=>m%60?hm(m):String(m/60);
const winTxt=()=>{const w=wins()[WEFF];return ((WEFF==='v'?'':WIN()[WEFF]+' ')+(S.ask.at==='now'?'do '+(WEFF==='p'?hm(Math.round(w[1]/15)*15%1440):hs(w[1])):hs(w[0])+'\u2060–\u2060'+hs(w[1]))).replace(/do /,'do\u00a0')};
const tI=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
// nápověda k času a k lidem, stejná v panelu i v úvodním dotazu
const infB=(t,h)=>`<button type="button" class="inf" data-infot="${esc(t)}" data-infoh="${esc(h)}" aria-label="Nápověda: ${esc(t)}">i</button>`;
const WINH='<b>Celý den</b> znamená vyrazit ráno a večer být doma, na začátku 8:00 až 20:00. Časy si můžete posunout.<br><br><b>Pár hodin</b> je kratší výlet asi na 3 hodiny. Dnes se počítá od této chvíle, jiný den od 9:00.<br><br><b>Vlastní čas</b> je libovolné od–do. Když máte pravidelný režim, uložte si ho pod svým názvem, třeba „Po obědě“, a příště ho jen vyberete.<br><br>Do času se vždy počítá cesta tam, návštěva i cesta zpět. Když už část času uplynula, počítáme jen se zbytkem.',WHOH='Vyberte, kdo dnes opravdu jede. Tipy se řídí věkem nejmladšího dítěte, které jede, a stejní lidé se předvyplní, když výlet zapíšete. Lidi přidáte v Nastavení.';
const drawWin=()=>{const w=wins()[WEFF],my=WEFF.startsWith('w:');document.querySelectorAll('.winui').forEach(el=>{el.innerHTML=`<div class="chips wrow">${Object.entries(WIN()).map(([k,t])=>`<button type="button" data-win="${esc(k)}" aria-pressed="${k===WEFF}">${esc(k==='v'?'Vlastní':t)}${`<small>${k==='v'?'od–do':k==='p'?'asi 3 h':hs(wins()[k][0])+'–'+hs(wins()[k][1])}</small>`}</button>`).join('')}</div><div class="wtm"><label>od <input type="time" step="900" data-wt="0" value="${tI(w[0])}"></label><label>do <input type="time" step="900" data-wt="1" value="${tI(w[1])}"></label></div><p class="sub wnote">${esc(WNOTE||(WEFF==='c'?'Vyrazíte ráno, večer jste doma.':WEFF==='p'?'Kratší výlet asi na 3 hodiny.':my?'Vaše uložené okno.':'Nastavte si, od kdy do kdy.'))}</p>${WEFF==='v'?'<button type="button" class="linkb" data-wsave>☆ Uložit jako moje okno</button>':my?'<button type="button" class="linkb" data-wdelw>Smazat toto okno</button>':''}`;const q=el.querySelector('.wrow'),b=q&&q.querySelector('[aria-pressed=true]');if(b)q.scrollLeft=Math.max(0,b.offsetLeft-q.offsetLeft-30)})};
document.addEventListener('click',e=>{if(e.target.closest('[data-wsave]')){const n=(prompt('Jak se má okno jmenovat? Třeba „Po obědě“.')||'').trim().slice(0,24);if(!n)return;if(myW().some(x=>x.n===n)){toast('Okno s tímto názvem už máte.');return}myW().push({n,w:wins().v});S.ask.win='w:'+n}
 else if(e.target.closest('[data-wdelw]')){S.profile.wins=myW().filter(x=>'w:'+x.n!==WEFF);S.ask.win='c'}else return;winFix();drawWin();askCh()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-win]');if(!b)return;S.ask.win=b.dataset.win;winFix();drawWin();askCh()});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||t.dataset.wt==null)return;const w=wins()[WEFF].slice(),m=/^(\d\d):(\d\d)/.exec(t.value);if(m)w[+t.dataset.wt]=+m[1]*60+ +m[2];
 if(!m||w[1]-w[0]<60){toast('Okno musí mít aspoň hodinu a skončit ten samý den.');drawWin();return}
 const my=myW().find(x=>'w:'+x.n===WEFF);if(my){my.w=w;S.ask.win=WEFF}else{const k=WEFF==='c'?'c':'v';(S.profile.win=S.profile.win||{})[k]=w;S.ask.win=k}winFix();drawWin();askCh()});
// kdo jede: konkrétní lidé z nastavení, rychlé volby pro všechny dospělé a všechny děti (hodí se i pro velké skupiny)
const kidL=(k,i)=>(k.n||'Dítě '+(i+1))+(k.y||k.a!==''&&k.a!=null?' ('+k.a+')':'');
const whoAll=()=>[...AD().map(n=>['a:'+n,n]),...S.profile.kids.map((k,i)=>[KEYK(k,i),kidL(k,i)])];
const whoTxt=()=>{const l=whoAll(),i=l.filter(([k])=>!S.ask.off.includes(k)).map(([k,t])=>t.replace(/ \(\d+\)$/,''));return !i.length?'Bez dětí':i.length===l.length&&l.length>2?'Všichni':i.slice(0,2).join(', ')+(i.length>2?' +'+(i.length-2):'')};
// druhý řádek karty Kdo jede: všechna jména, když se do nadpisu nevejdou
const whoSub=()=>{const i=whoAll().filter(([k])=>!S.ask.off.includes(k)).map(([k,t])=>t.replace(/ \(\d+\)$/,''));return i.length>5?'Jede '+i.length+(i.length<whoAll().length?' z '+whoAll().length:'')+': '+i.slice(0,3).join(', ')+' a další':i.length>2?i.join(', '):i.length<whoAll().length?'ostatní dnes nejedou':'tipy se řídí tím, kdo jede'};
// velká skupina (tábor): seznam má pevnou výšku, posouvá se uvnitř a jde v něm hledat; hledání WQ i posun přežijí překreslení
const WBIG=12;let WQ='';
const whoFind=()=>document.querySelectorAll('.whoui').forEach(el=>{const q=norm(WQ);let n=0;el.querySelectorAll('.whol [data-wk]').forEach(b=>{b.hidden=!!q&&!norm(b.textContent).includes(q);n+=!b.hidden});el.querySelectorAll('.whol .wgrp').forEach(g=>g.hidden=![...g.querySelectorAll('[data-wk]')].some(b=>!b.hidden));const e=el.querySelector('.wnon');if(e)e.hidden=n>0});
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('.whos')){WQ=e.target.value;whoFind()}});
const drawWho=()=>{const big=whoAll().length>WBIG;if(!big)WQ='';const l=whoAll(),off=S.ask.off,on=k=>!off.includes(k),row=(p,t)=>{const g=l.filter(([k])=>k.startsWith(p));return g.length?`<div class="wgrp"><label class="f">${t}${big?` (${g.filter(([k])=>on(k)).length} z ${g.length})`:''}</label><div class="chips">${g.map(([k,x])=>`<button type="button" data-wk="${esc(k)}" aria-pressed="${on(k)}">${esc(x)}</button>`).join('')}</div></div>`:''};
 const q=(p,t)=>{const g=l.filter(([k])=>k.startsWith(p));return g.length>1?`<button type="button" class="small" data-wq="${p}" aria-pressed="${g.every(([k])=>on(k))}">${g.every(([k])=>on(k))?'✓ ':'+ '}${t}</button>`:''},y=KIN().map(k=>+k.a).filter(x=>!isNaN(x));
 document.querySelectorAll('.whoui').forEach(el=>{const sc=(el.querySelector('.whol')||{}).scrollTop||0;el.innerHTML=`<div class="whoq">${q('a:','Všichni dospělí')}${q('k:','Všechny děti')}</div>${big?`<input type="search" class="whos" placeholder="Najít jméno" aria-label="Najít jméno" value="${esc(WQ)}">`:''}<div class="whol${big?' wbig':''}">${row('a:','Dospělí')}${row('k:','Děti')}${big?'<p class="sub wnon" hidden>Nikdo takový v seznamu není.</p>':''}</div><p class="sub wnote">${!HASK()?'':y.length?'Tipy se řídí věkem nejmladšího dítěte, které jede: '+letTxt(Math.min(...y))+'.':KIN().length?'':'Děti nejedou, tipy jsou pro dospělé.'} <button type="button" class="linkb" data-goto="rodina">Přidat nebo upravit lidi</button></p>`;el.querySelector('.whol').scrollTop=sc});whoFind()};
const whoSet=off=>{const l=whoAll().map(x=>x[0]);if(AD().length&&l.every(k=>off.includes(k))){toast('Aspoň jeden člověk jet musí.');return}S.ask.off=off.filter(k=>l.includes(k));if(HASK())S.ask.who=KIN().length?'kids':'adults';whoFix();drawWho();drawCats();drawSubs();askCh()};
document.addEventListener('click',e=>{const q=e.target.closest('[data-wq]'),b=e.target.closest('[data-wk]'),off=S.ask.off;
 if(q){const g=whoAll().map(x=>x[0]).filter(k=>k.startsWith(q.dataset.wq)),all=g.every(k=>!off.includes(k));whoSet(all?[...off,...g]:off.filter(k=>!g.includes(k)))}
 else if(b){const k=b.dataset.wk;whoSet(off.includes(k)?off.filter(x=>x!==k):[...off,k])}});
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
// na co máte chuť: nic = podle zájmů, „Všechny druhy“ nebo skupiny a v nich konkrétní druhy
const allK=()=>S.ask.cats.length===Object.keys(CAT).length;
const drawSubs=()=>{const o={};S.ask.cats.forEach(c=>Object.keys(CAT[c][1]).forEach(k=>o[k]=subA(k)));S.ask.subs=S.ask.subs.filter(k=>k in o);$('#subsw').hidden=!S.ask.cats.length||allK();chips($('#subs'),o,()=>S.ask.subs,k=>tog(S.ask.subs,k),true)};
const drawCats=()=>{const c=S.ask.cats,own=IK().length>=3,every=allK(),b=(k,t,on)=>`<button type="button" data-k="${k}" aria-pressed="${on}">${esc(t)}</button>`;
 $('#cats').innerHTML=(own?b('','Moje zájmy',!c.length):'')+Object.entries(CAT).map(([k,x])=>b(k,x[0],!every&&c.includes(k))).join('')+b('*','Všechny druhy',every||!own&&!c.length)};
$('#cats').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,a=S.ask;if(!k)a.cats=[];else if(k==='*')a.cats=IK().length>=3?Object.keys(CAT):[];else{if(allK())a.cats=[];tog(a.cats,k)}save();drawCats();drawSubs()};
drawCats();drawSubs();
const catTxt=()=>allK()?'všechny druhy':(S.ask.subs.length?S.ask.subs.map(subA):S.ask.cats.map(c=>CAT[c][0])).join(', ');
// oblíbená zadání
const PK=['who','off','when','win','maxt','tr','vibe','cats','subs','mood','mode','wx','env','multi','znf','from'];
const drawAsk=()=>{winFix();DRAWS.forEach(d=>d());drawWin();drawWho();drawCats();drawSubs();maxt.value=S.ask.maxt==null?7:Math.max(0,MAXT.indexOf(S.ask.maxt));ml();$('#wdate').hidden=S.ask.when!=='date';wxl();try{fromNote()}catch(e){}fbar()};
// volby nahoře: šest dlaždic s aktuální hodnotou, klepnutí otevře nastavení přímo pod nimi; každá změna hned přepočítá seznam
let FPAN='';
const fbar=()=>{const a=S.ask,st=start(),more=['vibe','mood','mode','wx','env','multi','znf'].filter(k=>a[k]!==DEF.ask[k]).length;
 const T=[['from','Odkud',st.n,false],['when','Kdy',(['date','sat','sun'].includes(a.when)?(d=>DOW[d.getDay()]+' '+d.getDate()+'. '+(d.getMonth()+1)+'.')(day()):{today:'Dnes',tom:'Zítra'}[a.when]),a.when!=='today'],['time','Čas',winTxt(),false],['way','Cesta',TR[a.tr]+(a.maxt!=null?', do '+fmt(a.maxt).replace(/ /g,'\u00a0'):''),false],...(HASK()||whoAll().length>1?[['who','Kdo jede',whoTxt(),false]]:[]),['more','Další volby',more?more+' '+(more<5?'změněné':'změněných'):'Počasí, známky…',more>0]];
 $('#fbar').innerHTML=T.map(([k,l,x,on])=>`<button type="button" class="ftile${on?' on':''}" data-fp="${k}" aria-expanded="${FPAN===k}"><small>${l}</small><b>${esc(x)}</b></button>`).join('');
 document.querySelectorAll('#ask .fpan').forEach(p=>p.hidden=p.dataset.fpan!==FPAN);$('#ask [data-freset]').hidden=!askSet();profLine()};
// s čím z Nastavení → Zájmy a potřeby se právě počítá (bez toho nebylo poznat, že nastavení na tipy působí)
const profLine=()=>{const pr=S.profile,kind=S.ask.cats.length>0,ik=kind?S.ask.subs.length?[]:IK().filter(k=>S.ask.cats.includes(SUBCAT[k])):IK(),nm=ik.slice(0,3).map(k=>SUB[k].toLowerCase()).join(', ')+(ik.length>3?' a další ('+(ik.length-3)+')':''),need=[kocar()?'kočárek':'',...pr.needs.map(n=>NEED[n]).filter(Boolean).map(x=>x==='WC'?x:x.toLowerCase())].filter(Boolean),bu=pr.budget?(BUDG().find(([k])=>+k===+pr.budget)||[])[1]:'';
 const L=[kind?(ik.length?'přednost mají '+nm:''):ik.length<3?'zájmy nejsou vybrané (aspoň 3)':'zájmy '+nm,'pěšky do '+WALKMAX()+' km',bu?'vstupné '+bu.toLowerCase():'',need.length?'přednost má místo, kde je '+need.join(', '):''].filter(Boolean);
 $('#fprof').innerHTML=`<b>Z vašeho nastavení:</b> ${esc(L.join(' · '))}. <button type="button" class="linkb" data-goto="zajmy">Upravit</button>`};
const fpanel=k=>{FPAN=k;fbar();if(k==='from')fromNote()};
let ASKTM=0;
const askCh=(ms=300)=>{S.askT=Date.now();save();fbar();document.body.classList.add('busy');clearTimeout(ASKTM);ASKTM=setTimeout(()=>{RUNV=VER+'|'+iso(new Date());run()},ms)};
$('#ask').addEventListener('click',e=>{const f=e.target.closest('[data-fp]');if(f){fpanel(FPAN===f.dataset.fp?'':f.dataset.fp);return}
 if(e.target.closest('[data-freset]')){recAsk();FPAN='';drawAsk();askCh(0);return}
 });
// zachytávací fáze: tlačítka se po klepnutí překreslí, při bublání by už v panelu nebyla
$('#ask').addEventListener('click',e=>{const c=e.target.closest('.chips button'),b=c&&c.closest('.chips').id;if(!c||b==='presets')return;
 setTimeout(()=>{if(b==='from'&&S.ask.from==='gps')return;if(b==='who'){drawCats();drawSubs()}askCh()},0)},true);
$('#ask').addEventListener('change',e=>{if(e.target.matches('input[type=range],input[type=date]'))askCh()});
{const i=$('#fobec');obecPick(i,x=>{S.ask.ob={n:x.l.replace(/ \(okres .*\)$/,''),ll:x.ll};S.ask.from='ob';AWAY=null;i.value='';save();drawFrom();askCh(0)})}
const pName=()=>[ADULT()&&HASK()?'Bez dětí':'',{today:'Dnes',tom:'Zítra',sat:'Sobota',sun:'Neděle',date:'Jiný den'}[S.ask.when],winTxt(),TR[S.ask.tr],S.ask.maxt!=null?'max '+fmt(S.ask.maxt):'',S.ask.cats.length?catTxt():''].filter(Boolean).join(' · ');
function drawPresets(){if(!S.presets)S.presets=[];$('#presets').innerHTML=S.presets.map((x,i)=>`<span class="pchip"><button type="button" data-pi="${i}">${esc(x.n)}</button><button type="button" class="px" data-pdel="${i}" aria-label="Smazat">×</button></span>`).join('')}
$('#presets').onclick=e=>{const d=e.target.closest('[data-pdel]');if(d){S.presets.splice(+d.dataset.pdel,1);save();drawPresets();return}const b=e.target.closest('[data-pi]');if(!b)return;const x=S.presets[+b.dataset.pi];PK.forEach(k=>{if(k in x.a)S.ask[k]=JSON.parse(JSON.stringify(x.a[k]))});whoFix();FPAN='';drawAsk();askCh(0)};
$('#psave').onclick=()=>{const n=prompt('Název zadání:',pName());if(!n)return;const a={};PK.forEach(k=>a[k]=JSON.parse(JSON.stringify(S.ask[k])));if(!S.presets)S.presets=[];S.presets.push({n:n.trim().slice(0,40),a});save();drawPresets()};
drawPresets();
const needsDraw=()=>chips($('#needs'),needOpts(),()=>S.profile.needs,k=>tog(S.profile.needs,k),true);needsDraw();
$('#ints').innerHTML=Object.entries(CAT).map(([c,[n]])=>`<details class="grp" style="--gc:${GCOL[c]}"><summary>${ico(c)}<span>${n}</span><span class="cnt" data-cnt="${c}"></span></summary><button type="button" class="gh" data-c="${c}"></button><div class="chips${Object.keys(CAT[c][1]).length>6?' short':''}" data-cat="${c}"></div>${Object.keys(CAT[c][1]).length>6?`<button type="button" class="linkb more6" data-more6>Další (${Object.keys(CAT[c][1]).length-6})</button>`:''}</details>`).join('');
let EDW=HASK()?'kids':'adults';const EI=()=>EDW==='adults'?S.profile.intsA:S.profile.ints;
const cnts=()=>document.querySelectorAll('#ints .grp').forEach(g=>{const c=g.querySelector('.chips').dataset.cat,ks=Object.keys(catOpts(c,EI())),n=ks.filter(k=>EI().includes(k)).length;g.querySelector('.cnt').textContent=n+'/'+ks.length+' vybráno';g.querySelector('.gh').textContent=n===ks.length?'Zrušit celou skupinu':'Vybrat celou skupinu'});
const drawInts=()=>{document.querySelectorAll('#ints .chips').forEach(el=>chips(el,catOpts(el.dataset.cat,EI()),()=>EI(),k=>{tog(EI(),k);cnts()},true));cnts()};
drawInts();
$('#ints').addEventListener('click',e=>{const m6=e.target.closest('[data-more6]');if(m6){const ch=m6.previousElementSibling,open=ch.classList.toggle('short');m6.textContent=open?'Další ('+(ch.children.length-6)+')':'Méně';return}const g=e.target.closest('.gh');if(!g)return;const ks=Object.keys(catOpts(g.dataset.c,EI())),arr=EI(),all=ks.every(k=>arr.includes(k));const nx=arr.filter(k=>!ks.includes(k));if(!all)nx.push(...ks);if(EDW==='adults')S.profile.intsA=nx;else S.profile.ints=nx;save();drawInts()});
const edwDraw=chips($('#edw'),{kids:'S dětmi',adults:'Bez dětí'},()=>EDW,k=>{EDW=k;$('#edwn').hidden=k!=='adults';drawInts()});
const edwUI=()=>{edwDraw();$('#edwn').hidden=EDW!=='adults';drawInts()};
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
xpLoad(S.xp);
P.forEach(p=>{p.urb=p.okres==='Praha'||CITY.some(([a,b,r])=>dist(a,b,p.lat,p.lon)<r);p.fame=p.cur?(FAME2.has(p.id)?2:FAME0.has(p.id)?0:1):(p.f!=null?p.f:p.wiki?1:0)});
const travel=(km,tr,p)=>{
 if(tr==='car')return p.dp==null?null:km*1.3/70*60+10;
 if(tr==='pt')return (p.pt||km<12)?km*1.35/50*60+25:null;
 if(tr==='bike')return km<=35?km*1.25/15*60:null;
 return km<=Math.max(6,WALKMAX()/2.6)?km*1.2*PACE():null};
// oprava odhadu času cesty podle skutečných cest z historie (medián skutečnost/odhad)
const TF={};const tfCalc=()=>{for(const tr of Object.keys(TR)){const x=S.hist.filter(h=>h.tt&&h.te&&(h.tr||'car')===tr).map(h=>h.tt/h.te).sort((a,b)=>a-b);if(!x.length){TF[tr]={f:1,n:0};continue}const n=x.length,med=n%2?x[(n-1)/2]:(x[n/2-1]+x[n/2])/2;const f=1+(Math.max(0.7,Math.min(1.8,med))-1)*Math.min(1,x.length/3);TF[tr]={f,n:x.length}}};
const tFrom=(ll,p)=>{const km=dist(ll[0],ll[1],p.lat,p.lon);let t=travel(km,S.ask.tr,p);if(t!=null&&exact())t=Math.round(t*(0.88+((p.lat*1000+p.lon*100)%25)/100));if(t!=null&&S.ask.tr!=='walk'&&TF[S.ask.tr]&&LRN('time'))t*=TF[S.ask.tr].f;return t};
// docházka od dopravy: auto od parkoviště, vlak/bus od zastávky; pěšky a na kole se dojde (dojede) až na místo
const dock=p=>S.ask.tr==='pt'?(p.ds??1):S.ask.tr==='car'?(p.dp??0):0;
const walkTot=p=>2*dock(p)+p.w;
// tempo chůze v min/km: vlastní nastavení, jinak odhad podle nejmladšího dítěte
// kočárek se počítá, jen když jede někdo do 5 let
const kocar=()=>S.profile.stroller&&!ADULT()&&KIN().some(k=>!(+k.a>=5));
const autoPace=()=>{const a=(ADULT()?S.profile.kids:KIN()).map(k=>+k.a).filter(x=>!isNaN(x)),y=a.length?Math.min(...a):99;return y<4?30:y<6?24:y<9?19:y<12?17:15};
const PACE=()=>!HASK()||ADULT()&&GRP()==='solo'?S.profile.pace||15:ADULT()?Math.min(15,S.profile.pace||15):(S.profile.pace||autoPace());

// offline data
// otevírací doba z OpenStreetMap (běžné zápisy; co nepřečteme, bereme jako neznámé)
const MN='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),DN='Su Mo Tu We Th Fr Sa'.split(' ');
const RM='(?:'+MN.join('|')+')(?:\\s*\\d{1,2}(?![\\d:]))?',RMR=RM+'(?:\\s*-\\s*'+RM+')?',RD='(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)',RDR=RD+'(?:\\s*-\\s*'+RD+')?';
const reM=new RegExp('^('+RMR+'(?:\\s*,\\s*'+RMR+')*)\\s*:?\\s*'),reD=new RegExp('^('+RDR+'(?:\\s*,\\s*'+RDR+')*)(?=\\s|$)\\s*');
const mval=(x,end)=>{const m=x.trim().match(/^([A-Z][a-z]{2})\s*(\d{1,2})?$/);return m?(MN.indexOf(m[1])+1)*100+(m[2]?+m[2]:end?31:1):null};
function ohRule(r,d){
 let s=r.trim(),mOk=true,dOk=true,any=false;const cur=(d.getMonth()+1)*100+d.getDate(),wd=d.getDay();
 let m=s.match(reM);if(m){any=true;mOk=m[1].split(',').some(g=>{const [a,b]=g.split('-');const x=mval(a,false),y=b?mval(b,true):(/\d/.test(a)?x:mval(a,true));if(x==null||y==null)throw 0;return x<=y?cur>=x&&cur<=y:cur>=x||cur<=y});s=s.slice(m[0].length)}
 m=s.match(reD);if(m){any=true;dOk=m[1].split(',').some(g=>{const [a,b]=g.split('-').map(x=>x.trim());if(a==='PH'||a==='SH')return false;const x=DN.indexOf(a),y=b?DN.indexOf(b):x;if(x<0||y<0)return false;return x<=y?wd>=x&&wd<=y:wd>=x||wd<=y});s=s.slice(m[0].length)}
 s=s.trim();
 if(/^unknown$/i.test(s))return mOk&&dOk?{unk:true}:null; // pro tohle období otevírací dobu neznáme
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
 try{if(/^24\/7$/.test(oh.trim()))res={open:true,txt:'nonstop'};else{let hit=null,cnt=0;for(const r of oh.split(/;|\|\|/)){if(!r.trim())continue;cnt++;const x=ohRule(r,d);if(x)hit=x}res=cnt?(hit?hit.unk?null:hit:{open:false}):null}}catch(e){res=null}
 ohCache.set(key,res);return res;
}
const closeAt=txt=>{const m=[...String(txt).matchAll(/(\d{1,2}):(\d\d)–(\d{1,2}):(\d\d)/g)].pop();if(!m)return null;const o=+m[1]*60+ +m[2],c=+m[3]*60+ +m[4];return c>o?c:null};
// čas odjezdu (minuty od půlnoci): „hned“ dnes = teď, jiný den = 9:00
const depMin=()=>{const a=S.ask.at;if(a&&a!=='now')return +a;if(S.ask.when==='today'){const n=new Date();return n.getHours()*60+n.getMinutes()}return 540};
// západ slunce pro střed Česka (přibližně, ± 15 min), v místním čase
const sunsetMin=d=>{const N=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),r=Math.PI/180,dec=-23.44*Math.cos(2*Math.PI/365*(N+10))*r,lat=49.8*r;
 const cosH=(Math.sin(-0.83*r)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)),H=Math.acos(Math.max(-1,Math.min(1,cosH)))/r;
 const jan=new Date(d.getFullYear(),0,1).getTimezoneOffset(),dst=d.getTimezoneOffset()<jan?60:0;return Math.round(12*60+H*4+dst-(15.5-15)*4)};
// východ slunce: souměrně k západu podle pravého poledne
const sunriseMin=d=>{const jan=new Date(d.getFullYear(),0,1).getTimezoneOffset();return 2*(718+(d.getTimezoneOffset()<jan?60:0))-sunsetMin(d)};
function hm(m){return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
const openOn=(p,d,arr)=>{const m=d.getMonth()+1;if(p.sez){const [a,b]=p.sez.split('-').map(Number);if(m<a||m>b)return 'mimo sezónu'}if(p.mon&&d.getDay()===1)return 'v pondělí zavřeno';
 if(p.oh){const o=ohDay(p.oh,d);if(o&&!o.open)return 'ten den zavřeno';if(o&&o.txt){const td=iso(d)===iso(new Date()),c=closeAt(o.txt),n=new Date(),A=arr!=null?arr:td?n.getHours()*60+n.getMinutes():null;if(c!=null&&A!=null&&A>c-60)return td&&S.ask.at==='now'?'dnes už zavírá':'v tu dobu už zavřeno';
  // v noci a brzy ráno: otevírá až za víc než 3 hodiny od příjezdu
  const f=/(\d{1,2}):(\d\d)–/.exec(o.txt);if(f&&A!=null&&A<+f[1]*60+ +f[2]-180)return 'otevírá až v '+(+f[1])+':'+f[2]}}
 return ''};
const sezTxt=p=>{const [a,b]=p.sez.split('-').map(Number);return MON[a-1]+'–'+MON[b-1]};
const dfmt=s=>{const [y,m,d]=s.split('-');return +d+'. '+(+m)+'. '+y};
const age=()=>META.generated?Math.round((Date.now()-new Date(META.generated+'T12:00').getTime())/864e5):0;
const pill=()=>{const on=navigator.onLine,n=age(),full=`${on?'Online':'Offline'}, data z ${META.generated?dfmt(META.generated):'?'}${n>=35?', čas aktualizovat':''}`;const el=$('#pill');el.innerHTML=`<span class="pdot ${on?'on':''}"></span>${n>=35?' Aktualizovat':''}`;el.title=full;el.setAttribute('aria-label',full+'. Otevřít nastavení dat')};
window.addEventListener('online',pill);window.addEventListener('offline',pill);
$('#pill').onclick=()=>{show('nast','data');history.replaceState(null,'','#nast')};
// nastavení: otevřená vždy jen jedna kategorie
{const g=document.getElementById('g-bezpeci');if(g){const b=g.querySelector('.sbody');b.innerHTML=safetyHTML();safetyWire(b)}}
slist();infoWire();$('#slist').onclick=e=>{if(e.target.closest('[data-instgo]')){instGo();return}const b=e.target.closest('[data-sg]');if(b)openGrp(b.dataset.sg)};
document.querySelectorAll('[data-sback]').forEach(b=>b.onclick=()=>{if(history.state&&history.state.sg)history.back();else sclose()});
// vyskakovací panel (zespodu na mobilu, uprostřed na počítači)
const sheet=(title,node)=>{const m=$('#sheet');$('#sht').textContent=title;const b=$('#shb');b.innerHTML='';if(typeof node==='string')b.innerHTML=node;else b.appendChild(node);m.hidden=false;m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');document.body.classList.add('noscroll')};
const shclose=()=>{const m=$('#sheet');if(m.hidden)return;m.hidden=true;document.body.classList.remove('noscroll')};
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-shclose]')){shclose();return}if(e.target.closest('#shb button, #shb a, #shb [data-photo]'))resClick(e)});
addEventListener('keydown',e=>{if(e.key==='Escape')shclose()});
// vzhled: motivy a světlý/tmavý režim
const THEMES={les:['Prostěven','petrolejová a mátová','#0a7d88','#8fe0cd','#f3f7f4'],jezero:['Jezero','modrá a slunečná žlutá','#2d5d7b','#e9b44c','#f2f5f7'],vres:['Vřes','švestková a korálová','#6b4e71','#e58f6f','#f6f3f4'],pisek:['Písek','terakota a okr','#8a4b2f','#d9a441','#f7f2ea']};
const applyTheme=()=>{const u=S.ui||{};document.documentElement.dataset.theme=u.theme||'les';document.documentElement.style.colorScheme=u.mode==='light'?'light':u.mode==='dark'?'dark':'light dark';const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=getComputedStyle(document.documentElement).getPropertyValue('--pineb').trim()||mc.content};
const drawThemes=()=>{const cur=(S.ui&&S.ui.theme)||'les';$('#themes').innerHTML=Object.entries(THEMES).map(([k,[n,d,a,b,c]])=>`<button type="button" class="thm" data-th="${k}" aria-pressed="${k===cur}"><span class="tsw" style="background:linear-gradient(135deg,${c} 0 40%,${a} 40% 75%,${b} 75%)"></span><b>${n}</b><span>${d}</span></button>`).join('')};
// přepínače nad seznamem: Nejblíž / Nejvhodnější a Seznam / Mapa
let HOMEMAP=false;
const lsoDraw=()=>{const c=l=>MORE?` <small>${l.length.toLocaleString('cs')}</small>`:'';const b=(k,on,t)=>`<button type="button" data-k="${k}" aria-pressed="${on}">${t}</button>`;$('#lso').hidden=S.ask.multi!=='one';$('#lso').innerHTML=b('near',soNear(),'Nejblíž'+c(NEAR))+b('fit',!soNear(),'Nejvhodnější'+c(FITR.ok));$('#lview').innerHTML=b('list',!HOMEMAP,'Seznam')+b('map',HOMEMAP,'Mapa')};
const setView=on=>{HOMEMAP=on;$('#mapw').hidden=!on;$('#res').hidden=on;lsoDraw();hmStrip();if(on)setTimeout(()=>{try{MAP.invalidateSize();drawMap(true)}catch(x){}},60)};
$('#lso').onclick=e=>{const b=e.target.closest('button');if(!b||!MORE)return;S.ui=S.ui||{};S.ui.so=b.dataset.k;save();resOrder();drawMap(true);resRender()};
$('#lview').onclick=e=>{const b=e.target.closest('button');if(b)setView(b.dataset.k==='map')};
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
const hpic=(p,w)=>{const u=p.img?imgUrl(p,w):'',c=SUBCAT[p.t[0]],col=GCOL[c]||'#0a7d88';
 return `<span class="hpic" style="--gc:${col}"><span class="hill"></span><span class="hico">${ico(c,52)}</span>${u?`<img class="bg" src="${u}" alt="" loading="lazy" aria-hidden="true"><img class="fg" src="${u}" alt="" loading="lazy" onerror="this.parentNode.classList.add('noimg')" onload="if(this.naturalHeight>this.naturalWidth*.85)this.parentNode.classList.add('tall')"><span class="hcr">${esc(credTxt(p))}</span>`:''}</span>`};
const hchips=r=>{const p=r.p,f=p.fac||'';return [`${TRI[S.ask.tr]||TRI.car} ${fmt(r.t)}`,p.price===0?SI(SIC.coin)+' zdarma':p.price?`${SI(SIC.coin)} ${priceOf(p)} Kč${ADULT()?'/os.':''}`:'',roofOk(p)?SI(SIC.roof)+' pod střechou':'',f.includes('w')?SI(SIC.wc,21):'',p.zn?`${znBadge(p)} ${p.znum!=null?'č. '+p.znum:'známka'}${hasZn(p)?' ✓':''}`:''].filter(Boolean).slice(0,4).map(x=>`<span>${x}</span>`).join('')};
const hcard=(r,big)=>named(r.p)&&`<button type="button" class="hcard${big?' big':''}" data-hopen="${r.p.id}">${hpic(r.p,big?960:500)}<span class="hcap">${big&&r.lab?`<em>${esc(r.lab)}</em>`:''}<b>${esc(r.p.n)}</b><small>${esc(r.p.x?subA(r.p.t[0]):SUB[r.p.t[0]])}</small><span class="hch">${big?scB(r,'span'):''}${hchips(r)}</span></span></button>`;
// rodina se mění: appka se občas sama zeptá (nic nemění bez potvrzení), nejvýš jedna otázka naráz
const WREC=y=>y<3?3:y<6?5:y<9?7:y<12?9:12,DAY=864e5;
// stěhování na vlastní doménu: stará adresa (github.io) vyzve ke stažení zálohy, nová (prosteven.cz) nabídne obnovu
function bkAsk(){if(!bkDue())return '';const n=S.hist.length,z=(S.znn||[]).length;return `<div class="fam">${lic('zaloha',20)}<div><p><b>Uložte si zálohu.</b> ${n?`Máte tu ${n} ${n===1?'výlet':n<5?'výlety':'výletů'}`:''}${n&&z?' a ':n?'':'Máte tu '}${z?`${z} ${z===1?'známku':z<5?'známky':'známek'}`:''}, a jen v tomto telefonu. Bez zálohy o ně při ztrátě nebo výměně telefonu přijdete.</p><div class="famb"><button type="button" class="small" data-goto="zaloha">Uložit zálohu</button><button type="button" class="small" data-bkno>Teď ne</button></div></div></div>`}
function famAsk(){if(ADULT()||!S.profile.kids.length)return '';const pr=S.profile,F=S.fam,now=Date.now(),ages=pr.kids.filter(k=>k.y).map(kidAge),y=ages.length?Math.min(...ages):null;
 const box=(t,b)=>`<div class="fam">${lic('rodina',20)}<div><p>${t}</p><div class="famb">${b}</div></div></div>`;
 if(pr.stroller&&y!=null&&y>=4&&now-(F.str||0)>120*DAY)return box(`Nejmladšímu je ${letTxt(y)}. <b>Ještě vozíte kočárek?</b> S kočárkem appka vynechává místa, kam se s ním nedá.`,`<button type="button" class="small" data-fam="strno">Už ne</button><button type="button" class="small" data-fam="stryes">Ještě ano</button>`);
 if(y!=null&&pr.walk<WREC(y)-1&&now-(F.wk||0)>180*DAY)return box(`Děti rostou: nejmladšímu je ${letTxt(y)} a v tomhle věku obvykle zvládnou ${WREC(y)} km. Teď máte nastaveno nejvýš <b>${pr.walk} km</b> pěšky.`,`<button type="button" class="small" data-fam="wkup">Zvýšit na ${WREC(y)} km</button><button type="button" class="small" data-fam="wkno">Nechat</button>`);
 if(now-(F.t||0)>182*DAY)return box(`<b>Sedí ještě údaje o dětech?</b> ${esc(pr.kids.map(k=>(k.n||'dítě')+(k.y?' '+letTxt(kidAge(k)):'')).join(', '))}${pr.stroller?', s kočárkem':''}, pěšky nejvýš ${pr.walk} km.`,`<button type="button" class="small" data-fam="ok">Ano, sedí</button><button type="button" class="small" data-fam="edit">Upravit</button>`);
 return ''}
// odkud se tipy počítají: domov, aktuální poloha, nebo uložené místo
// přepnutí výchozího bodu (domov / aktuální poloha) z hlavní stránky i z prázdných výsledků
document.addEventListener('click',async e=>{const fr=e.target.closest('[data-hfr]');if(!fr)return;AWAY=null;if(fr.dataset.hfr==='gps'){fr.textContent='Zjišťuji polohu…';try{const g=await getGPS();S.gps={ll:[g[0],g[1]],acc:g[2],t:Date.now()};S.ask.from='gps'}catch(x){fr.textContent=x.message;return}}else if(fr.dataset.hfr==='home')S.ask.from='home';save();drawAsk();try{fromNote()}catch(_){}await run()});
// jste daleko od domova? Jen když už má appka povolenou polohu (nic se neptá), poloha zůstává v telefonu
let AWAY=null;
async function awayCheck(){try{
 // stará „aktuální poloha“ (víc než 2 h) neplatí: obnovit, a když to nejde, vrátit se k domovu
 if(S.ask.from==='gps'){if(S.gps&&Date.now()-(S.gps.t||0)<72e5)return;let ok=false;try{const st=navigator.permissions&&await navigator.permissions.query({name:'geolocation'});if(st&&st.state==='granted'){const g=await getGPS();S.gps={ll:[g[0],g[1]],acc:g[2],t:Date.now()};ok=true}}catch(_){}if(!ok)S.ask.from='home';save();drawAsk();await run();return}
 if(S.ask.from!=='home'||!navigator.permissions||typeof FASKED!=='undefined'&&FASKED)return;const st=await navigator.permissions.query({name:'geolocation'});if(st.state!=='granted')return;const g=await getGPS(),h=start().ll,km=dist(g[0],g[1],h[0],h[1]);if(km<15)return;S.gps={ll:[g[0],g[1]],acc:g[2],t:Date.now()};AWAY={km:Math.round(km)};homeRender()}catch(_){}}
setTimeout(awayCheck,1500);
function hFrom(){const st=start(),pr=S.profile;
 if(AWAY&&st.key==='home')return `<p class="hfrom warn">${lic('vlajka',16)} Jste asi ${AWAY.km} km od domova, tipy ale počítáme z domova. <button type="button" class="linkb" data-hfr="gps">Doporučovat odsud</button> <button type="button" class="linkb" data-hfr="keep">Nechat z domova</button></p>`;
 // domov bez polohy = appka počítá od výchozí Prahy 1, to musí být vidět
 if(st.key==='home'&&!pr.ll&&(pr.addr===DEF.profile.addr||!(ADDR[pr.addr]||OBCE.some(x=>x.l===pr.addr))))return `<p class="hfrom warn">${lic('domov',16)} Domov zatím není nastavený, počítáme od Prahy 1. <button type="button" class="linkb" data-hhome>Nastavit domov</button></p>`;
 return ''}
// mapa na hlavní stránce: pod mapou pás tipů s čísly jako na mapě; klep na tip ho ukáže na mapě
function hmStrip(){const b=$('#hmstrip');if(!b)return;if(!HOMEMAP){b.innerHTML='';return}
 b.innerHTML=RES.length?RES.slice(0,30).map((r,i)=>`<div class="hmc${SEL===r.p.id?' on':''}" data-hmsel="${r.p.id}" role="button" tabindex="0"><span class="hmn">${i+1}</span><span class="hmt"><b>${esc(r.p.n)}</b><small>${esc(SUB[r.p.t[0]]||'')}${r.t!=null?' · '+fmt(r.t):''}</small></span><button type="button" class="small" data-hopen="${r.p.id}">Detail</button></div>`).join(''):'<p class="sub">Pro tyto volby tu nic není.</p>'}
document.addEventListener('click',e=>{const o=e.target.closest('#hmstrip [data-hopen]');if(o){showOne(o.dataset.hopen);return}const c=e.target.closest('[data-hmsel]');if(!c)return;const id=c.dataset.hmsel,p=byId[id];SEL=id;drawMap(false);if(p)MAP.setView([p.lat,p.lon],Math.max(MAP.getZoom(),12))});
// trojka nejlepších tipů; když nic nevychází, místo ní vysvětlení a rady (help z helpHTML)
function homeRender(help=helpHTML()){const hs=$('#home .hhero'),hx=hs?hs.scrollLeft:0,h=new Date().getHours();
 const hi=h<5?'Dobrou noc':h<10?'Dobré ráno':h<12?'Dobrý den':h<18?'Dobré odpoledne':'Dobrý večer';
 const wx=WXT&&!/není k dispozici/.test(WXT)?WXT.replace(/^Předpověď na [^:]+: /,'').replace(/\.$/,''):'';
 const W=WXE||S.ask.wx,tm=WXTM;
 const tip=W==='rain'?'dnes spíš něco pod střechou':tm!=null&&tm>=27?'horko, hodí se voda nebo chladná jeskyně':W==='sun'&&tm!=null&&tm<=5?'mrazivé slunce, ideální na výhledy':W==='sun'?'ideální den na rozhlednu':tm!=null&&tm<=3?'zima, vezměte čepice a pak něco teplého':'pohodový den na procházku';
 $('#hgreet').innerHTML=`<b>${hi}</b> ${esc(wx?wx[0].toUpperCase()+wx.slice(1)+' · '+tip:tip[0].toUpperCase()+tip.slice(1))}`;
 const n=BEST.length,by=S.ask.cats.length?catTxt():IK().length>=3?'podle vašich zájmů':'ze všech druhů míst';
 $('#home').innerHTML=`${hFrom()}${n?`<section class="hrec"><div class="hbar"><p class="hsum"><span class="hsk">Doporučujeme na ${esc(dayTxt())}</span> ${esc(by)}</p></div>
 <div class="hhero">${BEST.map(r=>hcard(r,true)).join('')}</div><div class="hdots">${BEST.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>${FITR.ok.length>=2?`<div class="hbtns"><button type="button" class="small kidb" id="duelb">Tohle, nebo tohle?</button>${ADULT()?'':'<button type="button" class="small kidb" id="kidpick">Ať vybere dítě</button>'}</div>`:''}</section>`:''}${help}`;
 $('#home2').innerHTML=`${famAsk()||bkAsk()}<div class="hwayb"><button type="button" data-hrain>${lic('destnik',20)}<b>Začalo pršet</b><span>kam se schovat</span></button><button type="button" data-hsos>${lic('stit',20)}<b>Pomoc a bezpečí</b><span>čísla, poloha, rady</span></button></div>`;
 const hero=$('#home .hhero');if(hero&&hx)hero.scrollLeft=hx;if(hero)hero.onscroll=()=>{const i=Math.round(hero.scrollLeft/(hero.firstElementChild.offsetWidth+12));$('#home .hdots').querySelectorAll('i').forEach((d,j)=>d.classList.toggle('on',i===j))}}
const homeClick=async e=>{
 const dt=e.target.closest('.hdots i');if(dt){const h=$('#home .hhero'),i=[...dt.parentNode.children].indexOf(dt);if(h&&h.children[i])h.scrollTo({left:h.children[i].offsetLeft-h.offsetLeft,behavior:'smooth'});return}
 const fa=e.target.closest('[data-fam]');if(fa){const k=fa.dataset.fam,F=S.fam,pr=S.profile,now=Date.now();
  if(k==='strno'){pr.stroller=false;F.str=now;$('#stroller').checked=false}else if(k==='stryes')F.str=now;
  else if(k==='wkup'){const y=Math.min(...pr.kids.filter(x=>x.y).map(kidAge));pr.walk=WREC(y);F.wk=now;walk.value=pr.walk;wl()}else if(k==='wkno')F.wk=now;
  else if(k==='ok')F.t=now;else if(k==='edit'){F.t=now;save();show('nast','rodina');return}
  save();if(k==='strno'||k==='wkup')run();else homeRender();return}
 if(e.target.closest('[data-bkno]')){S.bk={...(S.bk||{}),no:Date.now()};save();homeRender();return}
 if(e.target.closest('[data-hrain]')){rainSheet();return}
 if(e.target.closest('[data-hsos]')){const d=document.createElement('div');d.innerHTML=safetyHTML();safetyWire(d);sheet('Pomoc a bezpečí',d);return}
 if(e.target.closest('#duelb')){duel();return}if(e.target.closest('#kidpick')){kidPick();return}
 const fx=e.target.closest('[data-fix]');if(fx){fixDo(fx.dataset.fix);return}
 if(e.target.closest('[data-hhome]')){show('nast','domov');return}
 const c=e.target.closest('[data-hopen]');if(c)showOne(c.dataset.hopen)};
$('#home').addEventListener('click',homeClick);$('#home2').addEventListener('click',homeClick);

$('#themes').onclick=e=>{const b=e.target.closest('[data-th]');if(!b)return;S.ui=S.ui||{};S.ui.theme=b.dataset.th;save();applyTheme();drawThemes();try{drawMap(false)}catch(x){}};
chips($('#tmode'),{auto:'Podle telefonu',light:'Světlý',dark:'Tmavý'},()=>(S.ui&&S.ui.mode)||'auto',k=>{S.ui=S.ui||{};S.ui.mode=k;save();applyTheme()});
applyTheme();drawThemes();
document.addEventListener('click',e=>{const b=e.target.closest('[data-goto]');if(b){if(b.closest('#sheet'))shclose();show('nast',b.dataset.goto);history.replaceState(null,'','#nast')}});
function renderData(){
 const n=age(),c=META.counts||{};
 $('#dstat').innerHTML=`<div class="stats"><div><b>${META.generated?dfmt(META.generated):'?'}</b><span>stáří dat: ${n} dní</span></div><div><b>${(META.total||P.length).toLocaleString('cs')}</b><span>míst s podrobnostmi</span></div>${META.vse?`<div><b>${((META.total||P.length)+META.vse.total).toLocaleString('cs')}</b><span>míst celkem</span></div>`:''}<div><b>${navigator.onLine?'Online':'Offline'}</b><span>stav připojení</span></div></div>`+
 `<div class="note">Data se stahují z OpenStreetMap jednou měsíčně automaticky na serveru. Appka si nová data vezme, když je online, nebo po klepnutí na tlačítko níže. Všechno zdarma.</div><div class="note"><b>Opravy jsou společné pro všechny.</b> Ručně ověřené údaje teď máme u ${mist(Object.keys(OPR).length)}. Když u místa něco nesedí, otevřete Více a klepněte na „Něco nesedí“. Po ověření opravu dostanou všichni, vaše výlety přitom zůstávají jen u vás.</div>`;
 $('#pkg').innerHTML=Object.entries(CAT).map(([g,[gn,sub]])=>`<tr><td><b>${gn}</b><br><span class="sub" style="font-size:13px">${Object.entries(sub).map(([k,v])=>esc(v)+' '+(c[k]||0)).join(' · ')}</span></td><td>${Object.keys(sub).reduce((x,k)=>x+(c[k]||0),0).toLocaleString('cs')}</td></tr>`).join('')+`<tr><td colspan="2" class="sub" style="font-size:13px">${esc(META.source||'')}</td></tr>`;
}
$('#upd').onclick=async()=>{
 const btn=$('#upd');btn.disabled=true;btn.textContent='Stahuji…';
 try{const r=await fetch('data/places.json',{cache:'reload'});const j=await r.json();await fetch('data/foto-credits.json',{cache:'reload'}).catch(()=>{});const o0=JSON.stringify(OPR);let on=false;try{const o=await (await fetch('data/opravy.json',{cache:'reload'})).json();on=JSON.stringify(o.m||{})!==o0}catch(_){}
  if(on||j.meta&&j.meta.generated!==META.generated){$('#prog').innerHTML='<div class="note"><b>'+(j.meta&&j.meta.generated!==META.generated?'Nová data z '+dfmt(j.meta.generated):'Nové opravy míst')+'.</b> Appka se načte znovu.</div>';setTimeout(()=>location.reload(),1200)}
  else $('#prog').innerHTML='<div class="note">Data jsou aktuální.</div>'}
 catch(e){$('#prog').innerHTML='<div class="note">Aktualizace se nepovedla. Jste online?</div>'}
 btn.disabled=false;btn.textContent='Aktualizovat data'};
// smazání fotek z pasů (IndexedDB) – patří ke každému mazání dat
const phWipe=async()=>{try{(await phDb()).close()}catch(e){}PHDB=null;Object.keys(PHC).forEach(k=>delete PHC[k]);await new Promise(ok=>{try{const r=indexedDB.deleteDatabase('kamdnes-foto');r.onsuccess=r.onerror=r.onblocked=()=>ok();setTimeout(ok,3000)}catch(e){ok()}})};
$('#wipe').onclick=()=>{if(!confirm('Smazat historii výletů, seznamy (Na později, Nezajímá, Dnes ne), známky, pasy včetně fotek a body?\n\nProfil, domov a nastavení zůstanou. Tip: předtím si stáhněte zálohu.'))return;
 Object.assign(S,{hist:[],wish:[],ign:[],snooze:{},zn:[],znn:[],znd:{},zncount:0,pass:{},lvl:1});save();phWipe().then(()=>location.reload())};
$('#wipeall').onclick=async()=>{if(!confirm('Smazat úplně všechno, včetně profilu, adresy domova, fotek a nastavení? Appka bude jako po první instalaci.'+(SYS?'\n\nTelefon se také odpojí od Sdílení s blízkými a jeho zašifrovaný záznam se smaže ze serveru. Data v ostatních telefonech zůstanou.':'')))return;
 if(SYS&&!await syErase()&&!confirm(SYERR))return;SYX=true;SYS=null;
 try{localStorage.removeItem('kamdnes.app');localStorage.removeItem('kamdnes.sync');localStorage.removeItem('kamdnes.hlaseni')}catch(e){}phWipe().then(()=>location.reload())};
// Posuvné řádky i na počítači: šipky, tažení myší, klávesy (platí pro všechny .hhero/.hscroll v appce)
const HSEL='.hhero,.hscroll';
const hsUpd=s=>{const w=s.parentNode;if(!w||!w.classList.contains('hsw'))return;const m=s.scrollWidth-s.clientWidth;w.classList.toggle('canl',s.scrollLeft>4);w.classList.toggle('canr',s.scrollLeft<m-4)};
const hsWire=s=>{if(s.dataset.hsw)return;s.dataset.hsw=1;const w=document.createElement('div');w.className='hsw';s.parentNode.insertBefore(w,s);w.appendChild(s);
 w.insertAdjacentHTML('beforeend','<button type="button" class="hsa l" aria-label="Předchozí" tabindex="-1">‹</button><button type="button" class="hsa r" aria-label="Další" tabindex="-1">›</button>');
 w.querySelectorAll('.hsa').forEach(b=>b.onclick=()=>s.scrollBy({left:(b.classList.contains('l')?-1:1)*Math.max(200,s.clientWidth*.85),behavior:'smooth'}));
 if(!s.hasAttribute('tabindex'))s.tabIndex=0;s.setAttribute('role','region');s.setAttribute('aria-label',s.closest('section')?.querySelector('h3')?.textContent||'Tipy');
 s.addEventListener('keydown',e=>{if(e.target!==s)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();s.scrollBy({left:(e.key==='ArrowRight'?1:-1)*Math.max(200,s.clientWidth*.85),behavior:'smooth'})}});
 s.addEventListener('scroll',()=>hsUpd(s),{passive:true});
 let st=null,moved=false;
 s.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;st={x:e.clientX,l:s.scrollLeft};moved=false});
 s.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x;if(!moved&&Math.abs(dx)>6){moved=true;s.classList.add('drag');try{s.setPointerCapture(e.pointerId)}catch(_){}}if(moved)s.scrollLeft=st.l-dx});
 const end=()=>{if(!st)return;st=null;if(moved){s.classList.remove('drag');const L=s.scrollLeft;s.scrollLeft=L;}};
 s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end);
 s.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
 s.addEventListener('dragstart',e=>e.preventDefault());
 requestAnimationFrame(()=>hsUpd(s))};
const hsAll=()=>document.querySelectorAll(HSEL).forEach(hsWire);
new MutationObserver(()=>hsAll()).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',()=>document.querySelectorAll(HSEL).forEach(hsUpd));hsAll();

// nápovědy: dlouhé vysvětlující texty se schovají pod ⓘ u nejbližšího nadpisu, text se otevře v okně.
// Ručně psané nápovědy: <button class="inf" data-infot="Nadpis" data-infoh="text">. Hlídá i obsah vykreslený později.
document.addEventListener('click',e=>{const b=e.target.closest('.inf');if(!b)return;e.preventDefault();e.stopPropagation();
 // v otevřeném okně (třeba úvodní dotaz) se nápověda rozbalí na místě, ať okno nezmizí
 if(b.closest('#sheet')){const l=b.closest('label')||b.parentElement,n=l.nextElementSibling;if(n&&n.matches('.infp'))n.remove();else l.insertAdjacentHTML('afterend','<p class="infp sub">'+(b.dataset.infoh||'')+'</p>');return}
 sheet(b.dataset.infot||'Nápověda','<p class="infp">'+({time:WINH,who:WHOH}[b.dataset.infw]||b.dataset.infoh||'')+'</p>')},true);
function infoWire(){
  const roots=[...document.querySelectorAll('#v-nast .spage, #v-sbirka, #v-hist')];
  roots.forEach(root=>root.querySelectorAll('p.hint, p.sub, div.sub').forEach(p=>{
    if(p.id||p.dataset.inf||p.closest('.head2,#sheet,.lvl,.klv,#kids,#ads,#saved,#htb,#wish,#ign,#pasy,#badges,#zn,#syb')||p.querySelector('input,button,select,textarea,a,[id]'))return;
    const txt=p.textContent.trim();if(txt.length<25)return;
    // nadpis: předchozí popisek/nadpis v téže skupině, jinak nadpis nejbližší skupiny (karta, sekce, rozbalovací blok)
    let t=p.previousElementSibling,n=0;const ok=x=>x&&x.matches('label,h3,summary,.check')&&!x.querySelector('.inf');
    while(t&&n<4&&!ok(t))t=t.previousElementSibling,n++;
    if(!ok(t)){t=null;const c=p.parentElement.closest('.fgrp,details,.card,.kid');if(c&&root.contains(c)&&c!==root){const h=c.querySelector(':scope>h3,:scope>summary,:scope>label.f');if(ok(h)&&(h.compareDocumentPosition(p)&Node.DOCUMENT_POSITION_FOLLOWING))t=h}}
    const b=document.createElement('button');b.type='button';b.className='inf';b.textContent='i';b.setAttribute('aria-label','Nápověda');
    const rh=root.querySelector('.sback h2,h2');b.dataset.infot=(t?(t.matches('summary')?(t.querySelector('b')||t).textContent:t.textContent):rh?rh.textContent:'Nápověda').replace(/\s+/g,' ').trim().slice(0,60)||'Nápověda';
    b.dataset.infoh=p.innerHTML;p.dataset.inf=1;
    if(!t&&root.matches('.spage')&&rh){const ex=rh.querySelector('.inf');p.hidden=true;if(ex){ex.dataset.infoh+='<br><br>'+p.innerHTML;return}rh.appendChild(b);return}
    if(!t){b.classList.add('infl');b.innerHTML='<i>i</i> Více informací';p.replaceWith(b);return}
    p.hidden=true;
    if(t.matches('summary'))(t.querySelector('.sbh b')||t).appendChild(b);else t.appendChild(b);
  }));
}
let INFT=0;new MutationObserver(()=>{if(!INFT)INFT=requestAnimationFrame(()=>{INFT=0;infoWire()})}).observe(document.querySelector('main'),{childList:true,subtree:true});
