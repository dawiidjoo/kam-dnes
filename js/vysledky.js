// Prostěven – karty tipů, výsledky, trojka, souboj, ať vybere dítě, hledání
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
const tipTxt=r=>{const neg=r.why.some(([v])=>v<0);if(r.near&&r.s<50)return 'Spíš mimo vaše zájmy';return r.s>=115&&!neg?'Skvělý tip':r.s>=85?'Dobrý tip':'Stojí za zvážení'};
const imgUrl=(p,w)=>{if(!p.img||!/^[0-9a-f]\/[0-9a-f]{2}\//.test(p.img))return '';const b=p.img.split('/').pop(),e=encodeURIComponent;return `https://upload.wikimedia.org/wikipedia/commons/thumb/${p.img.split('/').slice(0,2).join('/')}/${e(b)}/${w}px-${e(b)}`};
// čtvercová miniatura místo ikonky (fotka se neořízne na proužek); bez fotky zůstane ikonka
function thumb(p,i){const u=imgUrl(p,330),c=SUBCAT[p.t[0]];
 return `<div class="gico${u?' thumb':''}" style="--gc:${GCOL[c]}"${u?` data-photo="${p.id}" role="button" tabindex="0" aria-label="Zvětšit fotku"`:''}>${ico(c,28)}${u?`<img src="${u}" alt="" loading="lazy" crossorigin="anonymous" onerror="const t=this.parentNode;t.classList.remove('thumb');t.removeAttribute('data-photo');this.remove()">`:''}<em>${i+1}</em></div>`}
function lightbox(p){let m=document.getElementById('lbox');if(!m){m=document.createElement('div');m.id='lbox';m.className='modal';document.body.appendChild(m)}
 m.innerHTML=`<figure class="lb"><img src="${imgUrl(p,960)}" alt="${esc(p.n)}" crossorigin="anonymous"><figcaption><b>${esc(p.n)}</b> · ${credHTML(p)}</figcaption></figure>`;m.hidden=false;m.onclick=e=>{if(!e.target.closest('a'))m.hidden=true}}
function photo(p){if(!p.img)return '';const b=p.img.split('/').pop(),e=encodeURIComponent;const u=/^[0-9a-f]\/[0-9a-f]{2}\//.test(p.img)?`https://upload.wikimedia.org/wikipedia/commons/thumb/${p.img.split('/').slice(0,2).join('/')}/${e(b)}/500px-${e(b)}${/\.(tiff?|svg)$/i.test(b)?'.jpg':''}`:'';if(!u)return '';
 return `<figure class="ph"><img src="${u}" alt="" loading="lazy" crossorigin="anonymous" onerror="this.parentNode.remove()"><figcaption>${credHTML(p)}</figcaption></figure>`}
// popisek fotky: autor, licence s odkazem na její text a stránka fotky; do tlačítek (karty) jen text bez odkazů
const credTxt=p=>{const c=CRED&&CRED[p.id];return c?'Foto: '+[c[0],c[1]].filter(Boolean).join(', '):'Foto: Wikimedia Commons'};
const credHTML=p=>{const c=CRED&&CRED[p.id],f=`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.img.split('/').pop())}`,a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`;if(!c)return a(f,'Foto: Wikimedia Commons');const l=licUrl(c[1]);return a(f,'Foto: '+(c[0]||'Wikimedia Commons'))+(c[1]?', '+(l?a(l,c[1]):esc(c[1])):'')};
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
 const RM=rainMax();for(const q of P){if(!roofOk(q)||q.id===p.id||S.ign.includes(q.id)||q.age>young||!likes(q))continue;if(Math.abs(q.lat-p.lat)>0.14||Math.abs(q.lon-p.lon)>0.22)continue;const d=dist(p.lat,p.lon,q.lat,q.lon);if(d>RM)continue;
  if(q.oh){const o=ohDay(q.oh,day());if(o&&!o.open)continue}if(q.mon&&day().getDay()===1)continue;
  const k=d*1.6-(q.t.some(x=>IK().includes(x))?3:0)-(q.q||1)*1-(q.cur?2:0)+(q.t.includes('pivovary')?3:0);if(!best||k<best.k)best={q,d,k}}
 return best}
// uložení výletu do kalendáře (soubor .ics, nikam se neposílá)
function ics(p,t){const d=day(),pad=n=>String(n).padStart(2,'0'),dt=(x)=>x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00';
 const a=new Date(d);a.setHours(9,0,0,0);const len=Math.max(120,Math.round(2*t+p.stay));const b=new Date(a.getTime()+len*6e4);const st=start();
 const route=`https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${p.lon},${p.lat}&routeType=car_fast`;
 const e=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Prostěven//CS','BEGIN:VEVENT','UID:'+p.id+'-'+iso(d)+'@kam-dnes','DTSTAMP:'+dt(new Date()),'DTSTART:'+dt(a),'DTEND:'+dt(b),'SUMMARY:'+e('Výlet: '+p.n),
  'LOCATION:'+e(p.n+(p.okres?', okres '+p.okres:'')),'GEO:'+p.lat+';'+p.lon,'DESCRIPTION:'+e('Cesta tam asi '+fmt(t)+'. Trasa: '+route+(p.web?'\nWeb: '+p.web:'')),'END:VEVENT','END:VCALENDAR'].join('\r\n');
 return new File([txt],'vylet-'+norm(p.n).replace(/ /g,'-').slice(0,40)+'.ics',{type:'text/calendar'})}
function beenChip(id){let d='',k=false;for(const h of S.hist)if(h.p===id){if(h.src)k=true;else if(h.d>d)d=h.d}if(!d)return k?'<span class="beenok">✓ Navštíveno</span>':'';const t=iso(new Date()),m=d.split('-');return `<span class="beenok">✓ Navštíveno · ${d===t?'dnes':(+m[2])+'. '+(+m[1])+'.'+(d.slice(0,4)===t.slice(0,4)?'':' '+m[0])}</span>`}
// zbylý čas: kolik zbude po cestě a horní hranici obvyklého pobytu; když hodně, nabídneme, co se ještě stihne kousek odsud
function spare(r){if(r.near||!r.t&&r.t!==0)return 0;const p=r.p;return S.ask.hrs*60-(2*r.t+Math.max(p.stay,onsite(p)[1]))}
// tipy do 20 minut od místa (autem asi 8 km) přes mřížku: u každé karty procházet všechny by na telefonu trvalo dlouho
let SGR=null;function nearTips(p){const A=.075,B=.115;if(!SGR||SGR.of!==SCORED){SGR=new Map();SGR.of=SCORED;for(const q of SCORED){const k=Math.floor(q.p.lat/A)*1e4+Math.floor(q.p.lon/B);(SGR.get(k)||SGR.set(k,[]).get(k)).push(q)}}
 const i=Math.floor(p.lat/A),j=Math.floor(p.lon/B),out=[];for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)out.push(...(SGR.get(a*1e4+b)||[]));return out}
function extras(r,ll,n=2){const p=r.p,left=spare(r);if(left<60)return null;const out=[],ss=sunsetMin(day()),food=p.t.some(k=>SUBCAT[k]==='jidlo');
 const car=S.ask.tr==='car',dep=depMin(),pc=PACE();
 for(const q of nearTips(p)){const d=dist(p.lat,p.lon,q.p.lat,q.p.lon);if(q.p.id===p.id||d>1.5&&car&&d*1.3+10>20.5)continue;
  const foot=d<=1.5,wk=d*1.3;
  const tab=foot?Math.max(5,Math.round(wk*pc)):car?Math.round(d*1.3+10):travel(d,S.ask.tr,q.p);if(tab==null||tab>20)continue;
  const back=foot?0:tFrom(ll,q.p);if(back==null)continue;
  const need=onsite(q.p)[0]+(foot?2*tab:tab+back-r.t);if(need>left)continue;
  const arr=dep+r.t+onsite(p)[0]+tab;if(!q.p.in&&arr>ss-20)continue;
  const qf=q.p.t.some(k=>SUBCAT[k]==='jidlo');
  out.push({q,d,foot,wk,tab,arr,k:q.s+(foot?20:0)-tab/2+(SUBCAT[q.p.t[0]]!==SUBCAT[p.t[0]]?8:0)+(qf?food?-25:6:0)})}
 out.sort((x,y)=>y.k-x.k);const pick=[];for(const x of out){if(pick.length>=n)break;if(!twin(p,x.q.p)&&!pick.some(y=>twin(y.q.p,x.q.p))&&!openOn(x.q.p,day(),x.arr)){named(x.q.p);pick.push(x)}}
 return {left,pick}}
const leftTxt=m=>{const h=Math.floor(m/30)/2;return h<1?'necelá hodina':'asi '+String(h).replace('.5','½')+' h'};
function cardHTML(r,i,st){
  const p=named(r.p),route=`https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${p.lon},${p.lat}&routeType=${(m=>m==='walk'?'foot_fast':m==='bike'?'bike_road':'car_fast')(S.ask.tr)}`;
  const idos=`https://idos.cz/vlakyautobusymhdvse/spojeni/?f=${encodeURIComponent(st.n)}&t=${encodeURIComponent(p.n.split(/[,(]| a /)[0])}`;
  const fac=p.fac.split('').filter(f=>NEED[f]).map(f=>NEED[f].toLowerCase()).join(', ');
  const c=r.c,note=x=>`<div class="note" style="margin:10px 0 0">${x}</div>`;
  const price=p.price==null?(p.pf?'vstupné placené, cenu ověřte':''):(p.price?'vstupné '+priceTxt(p):'zdarma');
  // hlavní řádek: jen to podstatné
  const main=[`cesta ${exact()?'':'asi '}${fmt(r.t)}`,siteTxt(p),walkTxt(p),price,ohTxt(p),roofOk(p)?'pod střechou':''].filter(Boolean).join(' · ');
  // dva nejsilnější důvody (a nejhorší výhrada), zbytek v „Více“
  const pos=r.why.filter(([v])=>v>0).sort((x,y)=>y[0]-x[0]).slice(0,2),neg=r.why.filter(([v])=>v<0).sort((x,y)=>x[0]-y[0]).slice(0,1);
  const chip=([v,t])=>`<span class="${v<0?'neg':v==0?'neu':''}">${v<0?'− ':v>0?'+ ':''}${esc(t)}</span>`;
  const b=planB(p),sh0=p.in?null:nearShel([p.lat,p.lon],1,walkKm(20))[0];
  const links=[p.web&&/^https?:\/\//.test(p.web)?`<a href="${esc(p.web)}" target="_blank" rel="noopener">Web místa</a>`:'',p.wiki?`<a href="https://cs.wikipedia.org/wiki/${encodeURIComponent((p.wiki.split(':')[1]||p.wiki).replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikipedie</a>`:'',p.kraj&&KZN[p.kraj]?`<a href="https://www.kudyznudy.cz/kalendar-akci/${KZN[p.kraj]}${[0,6].includes(day().getDay())?'?datum=vikend':''}" target="_blank" rel="noopener">Akce v kraji</a>`:'',S.ask.tr==='pt'?`<a href="${idos}" target="_blank" rel="noopener">Spojení v IDOS</a>`:'',`<button type="button" data-ics="${p.id}" data-t="${Math.round(r.t||0)}">Do kalendáře</button>`,p.zn&&!hasZn(p)?`<button type="button" data-zn="${p.id}">Mám známku</button>`:''].filter(Boolean).join('');
  return `<article class="item${r.lab?' top':''}" data-id="${p.id}">${thumb(p,i)}<div>${r.lab?`<div class="lab">★ ${esc(r.lab)}</div>`:''}<h3><button type="button" class="nm" data-loc="${p.id}" title="Ukázat na mapě">${esc(p.n)}</button>${p.zn?`<span class="znb">${znBadge(p,16)} ${hasZn(p)?'známka ✓':'známka'}${p.znum!=null?' č. '+p.znum:''}</span>`:''}</h3>
  <div class="meta">${esc(p.t.map(k=>(p.x?subA(k):SUB[k])).join(', '))}${r.visited?' · navštíveno '+r.visited+'×':''}</div>
  <div class="meta main">${main}</div>
  <div class="why">${[...pos,...neg].map(chip).join('')}</div>
  ${r.l?note(`<b>Pěší okruh asi ${km1(r.l.L)} km</b> (chůze ${fmt(r.l.tw)}): ${esc(p.n)} → ${r.l.ord.map(q=>esc(q.p.n)).join(' → ')} → zpět na start. Celý den i s cestou asi ${fmt(r.l.tot)}. <a href="https://mapy.com/fnc/v1/route?mapset=outdoor&start=${p.lon},${p.lat}&end=${p.lon},${p.lat}&waypoints=${r.l.ord.map(q=>q.p.lon+','+q.p.lat).join(';')}&routeType=foot_hiking" target="_blank" rel="noopener">Okruh v Mapy.com</a>`):''}
  ${S.ask.multi==='one'?(x=>x?note(`<b>Zbývá vám ${leftTxt(x.left)}</b> (počítáno s delší návštěvou).${x.pick.length?` Ještě stihnete: ${x.pick.map(e=>`<button type="button" class="linkb" data-show="${e.q.p.id}">${esc(e.q.p.n)}</button> (${esc(SUB[e.q.p.t[0]].toLowerCase())}, ${e.foot?'pěšky '+(e.wk<1?Math.round(e.wk*10)*100+' m':km1(e.wk)+' km'):(S.ask.tr==='car'?'autem ':'')+fmt(e.tab)})`).join(', ')}. <a href="https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${x.pick[0].q.p.lon},${x.pick[0].q.p.lat}&waypoints=${p.lon},${p.lat}&routeType=${S.ask.tr==='walk'?'foot_fast':S.ask.tr==='bike'?'bike_road':'car_fast'}" target="_blank" rel="noopener">Trasa i s druhým místem</a>`:' Kousek odsud nic dalšího nevychází, užijte si to bez spěchu.'}`):'')(extras(r,st.ll)):''}
  ${S.ask.multi==='two'?(c?note(`<b>Kombinace:</b> potom ${esc(c.q.p.n)}${c.food?' (jídlo cestou)':''}, ${c.foot?'pěšky asi '+(c.wk<1?Math.round(c.wk*10)*100+' m':km1(c.wk)+' km')+' ('+fmt(c.tab)+'), bez přejíždění':'přejezd '+fmt(c.tab)}. Celý den i s cestou asi ${fmt(c.tot)}.`):note(`Do ${S.ask.hrs} h se k tomu druhé místo nevejde.`)):''}
  <div class="acts"><a href="${route}" target="_blank" rel="noopener" data-rt="${p.id}">Trasa v Mapy.com</a><button type="button" data-wish="${p.id}">${S.wish.includes(p.id)?'Na seznamu ✓':'Na později'}</button>${beenChip(p.id)||`<button type="button" data-been="${p.id}">Zapsat návštěvu</button>`}<span class="menu"><button type="button" class="dots3" data-menu aria-label="Další možnosti" aria-expanded="false">⋯</button><span class="mlist" hidden>${beenChip(p.id)?`<button type="button" data-been="${p.id}">Zapsat další návštěvu</button>`:''}<button type="button" data-snz="${p.id}">Dnes ne</button><button type="button" class="ign" data-ign="${p.id}">Nezajímá</button></span></span></div>
  <div class="stars" data-for="${p.id}" data-t="${Math.round(r.t||0)}" hidden>Jak se líbilo? ${[1,2,3,4,5].map(n=>`<button type="button" data-r="${n}" aria-label="${n} z 5">☆</button>`).join('')}</div>
  <details class="more2"><summary>Více</summary>
  ${p.d?`<p>${esc(p.d)}${p.dw?' <span class="sub" style="font-size:13px">(Wikipedie, CC BY-SA)</span>':''}</p>`:'<p class="sub" style="font-size:14px">Z OpenStreetMap. Podrobnosti ověřte před cestou.</p>'}
  <div class="meta">${[reach(p),'okruh '+km1(p.w)+' km',p.climb?'stoupání '+p.climb+' m':'',fac?'zázemí: '+fac:'',p.sez?'sezóna '+sezTxt(p):'',p.mon?'v pondělí zavřeno':''].filter(Boolean).join(' · ')}</div>
  ${r.why.length>pos.length+neg.length?`<div class="why" style="margin-top:8px">${r.why.map(chip).join('')}</div>`:''}
  ${!p.in&&(b||sh0)?note(`${lic('destnik',16)} <b>Kdyby pršelo:</b> ${sh0?`přístřešek asi ${mDist(sh0[1])} od místa${b?'; ':'.'}`:''}${b?`${sh0?'pod střechou ':''}<button type="button" class="linkb" data-show="${b.q.id}">${esc(b.q.n)}</button> (${esc(SUB[b.q.t[0]].toLowerCase())}, ${rainHow(b.d)})`:''}`):''}
  <div class="acts">${links}</div></details></div>
  <div class="score">${tipTxt(r)}<div class="dots">${[0,1,2,3,4].map(k=>`<i class="${r.s>=60+k*18?'on':''}"></i>`).join('')}</div></div></article>`}
let OVERT=0,TOL=false,SCORED=[],RSEQ=0;
// true = právě se čeká na celý seznam; VSEGO = uživatel ho chce i při zapnutém šetření dat
let VSEW=false,VSEGO=false;const vseSkip=()=>!VSEGO&&!!(navigator.connection||{}).saveData;
const mistN=n=>mist(n).replace(/^\d+/,x=>(+x).toLocaleString('cs'));
const wsep=(all,i)=>all[i]&&all[i].warn&&(i===0||!all[i-1].warn)?'<h3 class="sep">S výhradou</h3><p class="sub" style="margin:-4px 0 10px;font-size:14px">Tyhle by šly, ale něco nesedí. Důvod je u každého tipu.</p>':'';
// Tipy se vybírají ze všech míst. Známější (P) jsou hned, zbytek leží v data/vse a načte se po prvním vykreslení;
// pak se tipy samy přepočítají. extra() vrátí místa z úplného seznamu, na která se dá v limitu dojet.
const vseNeed=()=>{const a=S.ask;return a.cats.length?a.cats:IK().length>=3?[...new Set(IK().map(k=>SUBCAT[k]))]:CATS};
const XCAP=15000;
function extra(ll){const a=S.ask,f=S.ask.tr!=='walk'&&LRN('time')&&TF[a.tr]?TF[a.tr].f:1,lim=Math.min(a.maxt!=null?a.maxt+15:1e9,a.hrs*30),q={...DFLT};
 let R=2;while(R<400){const t=travel(R,a.tr,q);if(t==null||t*f>lim)break;R+=2}
 const ik=IK(),want=k=>a.cats.length?a.cats.includes(SUBCAT[k])&&(!a.subs.some(x=>SUBCAT[x]===SUBCAT[k])||a.subs.includes(k)):ik.length<3||ik.includes(k);
 const dl=R/110,cs=Math.cos(ll[0]*Math.PI/180),dn=dl/cs,out=[],seen=new Set();
 for(const p of LOW)if(Math.abs(p.lat-ll[0])<=dl&&Math.abs(p.lon-ll[1])<=dn&&p.t.some(want))out.push([(p.lat-ll[0])**2+((p.lon-ll[1])*cs)**2,p]);
 for(const g of vseNeed()){const F=VSF[g];if(!F)continue;const ok=F.sub.map(k=>k in SUB&&want(k));
  for(const r of F.p){const y=r[2]/1e4-ll[0],x=(r[3]/1e4-ll[1])*cs;if(y>dl||y<-dl||x>dl||x<-dl||!r[4].some(i=>ok[i])||seen.has(r[0]))continue;seen.add(r[0]);out.push([y*y+x*x,null,F,r])}}
 // při dlouhé cestě jich může být přes sto tisíc: bere se nejbližších XCAP, vzdálenější drobnosti by stejně neprošly dopředu
 if(out.length>XCAP){out.sort((x,y)=>x[0]-y[0]);out.length=XCAP}
 return out.map(x=>x[1]||vseP(x[2],x[3])).filter(p=>p.x||p.lo)}
async function run(){
 const seq=++RSEQ,need=VSE?vseNeed().filter(g=>!VSF[g]):[];
 if(need.length&&!vseSkip()){const l=vseLoad(need);l.then(()=>{if(seq===RSEQ&&need.some(g=>VSF[g])&&!VSEW)run()});
  // vlastní zadání má ukázat rovnou celý výsledek, chvíli se proto počká
  if(S.planOn){VSEW=true;await Promise.race([l,new Promise(r=>setTimeout(r,4000))]);VSEW=false;if(seq!==RSEQ)return;if(need.some(g=>!VSF[g]))l.then(()=>{if(seq===RSEQ&&need.some(g=>VSF[g]))run()})}}
 MORE=null;WXTM=null;OVERT=0;igCount();tfCalc();$('#qres').innerHTML='';QL.clearLayers();if(allOn)drawAll();
 const st=start();WXE=null;WXT='';
 if(S.ask.wx==='fc'){const f=await forecast(st.ll,day());if(seq!==RSEQ)return;if(f){WXE=f.wx;WXTM=f.tm;WXT='Předpověď na '+dayTxt()+': '+f.txt+'.'}else{WXE='cloud';WXT='Předpověď teď není k dispozici (offline nebo moc daleko dopředu), počítám se zataženou oblohou.'}}
 const closed=[],all=[...P,...extra(st.ll)].map(p=>score(p,st.ll,closed)).filter(r=>r&&r.s+r.pen>20).sort((a,b)=>b.s-a.s);
 SCORED=all;
 if(S.ask.multi==='loop'){const out=[],used=new Set();for(const r of all.slice(0,80)){if(used.has(r.p.id))continue;const l=loop(r,all);if(!l)continue;r.l=l;r.k=l.sc;out.push(r)}out.sort((x,y)=>y.k-x.k);RES=[];for(const r of out){if(RES.length>=6)break;if(used.has(r.p.id))continue;RES.push(r);used.add(r.p.id);r.l.ord.forEach(q=>used.add(q.p.id))}}
 else if(S.ask.multi==='two'){const cand=all.slice(0,40);cand.forEach(r=>{r.c=combo(r,all,st.ll);r.k=r.s+(r.c?(r.c.foot?10:0):-20)});cand.sort((x,y)=>y.k-x.k);
  // až 4 tipy s druhým místem v docházce, zbytek nejlepší s přejezdem kvůli pestrosti
  const ft=cand.filter(r=>r.c&&r.c.foot).slice(0,4),nf=cand.filter(r=>!(r.c&&r.c.foot)),rest=[...nf,...cand.filter(r=>!ft.includes(r)&&!nf.includes(r))].slice(0,6-ft.length);RES=[...ft,...rest].sort((x,y)=>y.k-x.k)}else{RES=noTwins(all);
  // tipy s vážnou výhradou (déšť venku, chybí WC, daleko pěšky…) až za ty, které sedí bez výhrad
  RES.forEach(r=>r.warn=r.why.some(([v])=>v<=-15));const ok=RES.filter(r=>!r.warn),wr=RES.filter(r=>r.warn);RES=[...top3(IK().length<3&&!S.ask.cats.length?pestre(ok):ok),...wr]}MORE={all:RES,shown:Math.min(RES.length,30)};RES=MORE.all.slice(0,MORE.shown);SEL=null;drawMap(true);
 const noCar=S.ask.tr==='car'?P.filter(p=>p.dp==null).length:0;
 $('#res').innerHTML=(RES.length?`<div class="head2"><h2>${MORE?mistN(MORE.all.length).replace(/míst[oa]?$/,m=>({místo:'tip',místa:'tipy',míst:'tipů'})[m]):RES.length+' tipů'} na ${esc(dayTxt())}</h2>${RES.length>=2?`<span class="hbtns"><button type="button" class="small kidb" id="duelb">Tohle, nebo tohle?</button>${ADULT()?'':'<button type="button" class="small kidb" id="kidpick">Ať vybere dítě</button>'}</span>`:''}<span class="sub">${esc(st.n)} · ${esc(TR[S.ask.tr])} · ${S.ask.hrs} h${S.ask.maxt!=null?' · cesta max '+fmt(S.ask.maxt):''} · ${esc(MOOD[S.ask.mood].toLowerCase())} nálada${ADULT()&&HASK()?' · bez dětí':''}</span></div>`:'')+
 (()=>{const CW={'v pondělí zavřeno':'má v pondělí zavřeno','mimo sezónu':'je mimo sezónu','ten den zavřeno':'má podle otevírací doby zavřeno','dnes už zavírá':'dnes už zavírá','v tu dobu už zavřeno':'bude v tu dobu zavřeno'},cn={};closed.forEach(c=>cn[c[1]]=(cn[c[1]]||0)+1);
  const sm=[WXE&&S.ask.wx==='fc'&&WXT&&!/není k dispozici/.test(WXT)?WXT.replace(/^Předpověď na [^:]+: /,'').replace(/\.$/,''):(S.ask.wx==='fc'?'bez předpovědi':'počasí: '+WX[S.ask.wx].toLowerCase()),closed.length?'vynechávám '+mistN(closed.length):''].filter(Boolean).join(' · ');
  const body=[WXT?`<p>${esc(WXT)}</p>`:'',closed.length?`<p><b>Vynechávám ${mistN(closed.length)}</b> (${Object.entries(cn).map(([w,n])=>n+' '+(CW[w]||w)).join(', ')}): ${closed.slice(0,60).map(([p,w])=>esc(p.n)+' ('+w+')').join(', ')}${closed.length>60?' a další':''}</p>`:'',noCar?`<p>Autem se nedá dojet k ${mist(noCar)} (třeba v pěší zóně), proto je nenabízím.</p>`:'',VSE&&vseNeed().some(g=>!VSF[g])?`<p>Tipy jsou zatím jen ze známějších míst. ${vseSkip()?'Máte zapnuté šetření dat. <button type="button" class="linkb" data-vsego>Načíst všechna místa (asi 2,5 MB)</button>':navigator.onLine?'Ostatní se načítají.':'Ostatní se načtou, až budete online.'}</p>`:''].join('');
  return `<details class="note status"><summary>ⓘ ${esc(sm)}</summary>${body}</details>`})()+
 (RES.length?`<div id="runlist">${RES.map((r,i)=>(i===3&&RES[0].lab&&!r.warn?'<h3 class="sep">Další tipy</h3>':'')+wsep(MORE.all,i)+cardHTML(r,i,st)).join('')}</div>`+(MORE&&MORE.all.length>MORE.shown?`<button type="button" class="small nearmore" data-rmore>Zobrazit další (${(MORE.all.length-MORE.shown).toLocaleString('cs')})</button>`:'')+(OVERT&&!TOL?`<p class="sub tolp">${mistN(OVERT)} je o kousek dál, než chcete jet (do ${fmt(S.ask.maxt+15)}). <button type="button" class="linkb" data-tol>Ukázat i ty</button></p>`:'')
 :`<div class="card empty">Pro zadaný čas, dopravu a den nic nevychází.${S.ask.tr==='walk'?' Pěšky se do vašeho limitu chůze ('+WALKMAX()+' km celkem) počítá i cesta tam a zpět.':''}${start().key!=='gps'?` Počítáme z místa „${esc(start().n)}“. <button type="button" class="linkb" data-hfr="gps">Hledat odsud, kde jsem</button>`:''}${depMin()>sunsetMin(day())-40?' Venku už bude tma, zkuste místa pod střechou (Kde chcete být → Uvnitř).':''} ${OVERT?`${mistN(OVERT)} je ale jen o kousek dál, než chcete jet. <button type="button" class="linkb" data-tol>Ukázat je</button>`:'Zkuste přidat čas, změnit dopravu nebo jiný den.'}</div>`);TOL=false;homeRender();if(OK.open)okRun();
}
$('#nearb').onclick=()=>{shclose();show('okoli')};
// pestrá trojka: tři nejlepší tipy z odlišných světů, každý s větou, čím se liší
// bez vybraných zájmů: každé další místo stejného druhu (a skupiny) klesne, ať je hned vidět, co všechno appka nabízí
function pestre(list){const n={},c={};return list.map(r=>{const k=r.p.t[0],g=SUBCAT[k];n[k]=(n[k]||0)+1;c[g]=(c[g]||0)+1;return [r,r.s-(n[k]-1)*4-(c[g]-1)*1.5]}).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function top3(list){
 const c=list.slice(0,40);if(c.length<3)return list;
 const weak=p=>!p.cur&&!p.wiki&&!p.zn&&(p.q||0)<=1;
 const grp=r=>SUBCAT[r.p.t[0]],pick=[c.find(r=>!weak(r.p)&&r.s>=c[0].s-10)||c[0]];
 while(pick.length<3){let best=null,bk=-1e9;for(const r of c){if(pick.includes(r)||r.s<c[0].s-25)continue;let k=r.s;for(const q of pick){if(grp(q)===grp(r))k-=15;if(q.p.t[0]===r.p.t[0])k-=25;if(q.p.in===r.p.in)k-=4;if(q.p.fame===r.p.fame)k-=2}if(weak(r.p))k-=12;if(k>bk){bk=k;best=r}}if(!best)break;pick.push(best)}
 // čím se liší: vybereme pro každý jiný „nej“
 const L=[[IK().length>=3?'nejlépe sedí vašim zájmům':'náš nejlepší tip',(r,a)=>r.s===Math.max(...a.map(x=>x.s))],['blízko',(r,a)=>r.t===Math.min(...a.map(x=>x.t))&&r.t<=50,r=>'blízko, cesta jen '+fmt(r.t)],['pod střechou, nevadí počasí',r=>roofOk(r.p)],['méně známé místo, spíš klid',r=>r.p.fame===0],['zdarma',r=>r.p.price===0],['pro malé děti',r=>!ADULT()&&!r.p.age],['nejvíc pohybu venku',(r,a)=>!r.p.in&&r.p.w===Math.max(...a.map(x=>x.p.w))],['něco jiného než obvykle',r=>IK().length>=3&&!IK().some(k=>r.p.t.includes(k))]];
 const used=new Set();pick.forEach(r=>{const l=L.find(([t,f])=>!used.has(t)&&f(r,pick));r.lab=l?(l[2]?l[2](r):l[0]):'jiná možnost: '+CAT[grp(r)][0].toLowerCase();if(l)used.add(l[0])});
 list.forEach(r=>{if(!pick.includes(r))r.lab=null});
 return [...pick,...list.filter(r=>!pick.includes(r))]}
// souboj „Tohle, nebo tohle?“: vždy dvě karty, vítěz zůstává; z voleb se appka učí
function duel(){const pool=(MORE?MORE.all:RES),cl=pool.filter(r=>!r.warn),cand=(cl.length>=2?cl:pool).slice(0,5);cand.forEach(r=>named(r.p));if(cand.length<2)return;let m=document.getElementById('duelm');if(!m){m=document.createElement('div');m.id='duelm';m.className='modal';document.body.appendChild(m)}
 let champ=cand[0],i=1;const st=start();
 const pic=p=>{const u=p.img?imgUrl(p,500):'';return u?`<img src="${u}" alt="" loading="lazy" onerror="this.nextElementSibling.remove();this.remove()"><small class="pcr">${esc(credTxt(p))}</small>`:`<span class="kico" style="color:${GCOL[SUBCAT[p.t[0]]]}">${ico(SUBCAT[p.t[0]],56)}</span>`};
 const card=r=>{const p=r.p,pr=p.price==null?(p.pf?'placené':''):(p.price?priceTxt(p):'zdarma');const pos=r.why.filter(([v])=>v>0).sort((a,b)=>b[0]-a[0]).slice(0,2).map(([,t])=>t);
  return `<button type="button" class="dc" data-d="${p.id}">${pic(p)}<b>${esc(p.n)}</b><span class="sub">${esc(p.t.map(k=>SUB[k]).slice(0,2).join(', '))}</span><span>cesta ${fmt(r.t)} · ${siteTxt(p).replace('na místě obvykle ','na místě ')}${pr?' · '+pr:''}${p.in?' · pod střechou':''}</span>${pos.length?`<span class="dw">${pos.map(esc).join(' · ')}</span>`:''}</button>`};
 const draw=()=>{const ch=cand[i];m.innerHTML=`<div class="mbox duel"><h2>Tohle, nebo tohle?</h2><p class="sub" style="text-align:center">Klepněte na to, kam vás to táhne víc. Kolo ${i} z ${cand.length-1}.</p><div class="d2">${card(champ)}<span class="vs">nebo</span>${card(ch)}</div><button type="button" class="small" data-dclose>Zavřít</button></div>`};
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
 {const sm=e.target.closest('details.more2>summary');if(sm){e.preventDefault();e.stopPropagation();const d=sm.parentElement,it=d.closest('.item'),p=byId[it.dataset.id];const w=document.createElement('div');w.className='item shitem';w.dataset.id=p.id;w.innerHTML=(p.img?`<img class="shimg" src="${imgUrl(p,960)}" alt="" onerror="this.nextElementSibling.remove();this.remove()"><p class="shcr">${credHTML(p)}</p>`:'')+`<div class="meta">${esc(p.t.map(k=>SUB[k]).join(', '))}</div><div class="meta main">${it.querySelector('.meta.main').innerHTML}</div>`+[...d.children].filter(x=>x.tagName!=='SUMMARY').map(x=>x.outerHTML).join('')+`<div class="acts">${it.querySelector('.acts').innerHTML}</div><div class="stars" data-for="${p.id}" data-t="${it.querySelector('.stars').dataset.t}" hidden>${it.querySelector('.stars').innerHTML}</div>`;sheet(p.n,w);return}}
 if(e.target.closest('summary')||e.target.closest('details.more2')&&!e.target.closest('button,a'))return;
 const z=e.target.closest('[data-zn]');if(z){e.stopPropagation();if(!S.zn.includes(z.dataset.zn))S.zn.push(z.dataset.zn);{const q=byId[z.dataset.zn];if(q&&q.znum!=null&&!S.znn.includes(q.znum))S.znn.push(q.znum)}save();z.textContent='Známka ve sbírce ✓';z.disabled=true;return}
 const g=e.target.closest('[data-ign]');if(g){e.stopPropagation();const id=g.dataset.ign;if(!S.ign.includes(id))S.ign.push(id);S.wish=S.wish.filter(x=>x!==id);save();RES=RES.filter(x=>x.p.id!==id);if(MORE)MORE.all=MORE.all.filter(x=>x.p.id!==id);if(V2()&&!S.planOn)setTimeout(homeRender,0);if(SEL===id)SEL=null;drawMap(false);const it=g.closest('.item');it.outerHTML=`<div class="card empty ignd">${esc(byId[id].n)} už nebudu nabízet. <button type="button" class="small" data-unign="${id}">Vrátit</button></div>`;return}
 const z2=e.target.closest('[data-snz]');if(z2){e.stopPropagation();const id=z2.dataset.snz;S.snooze[id]=iso(day());if(MORE)MORE.all=MORE.all.filter(x=>x.p.id!==id);if(V2()&&!S.planOn)setTimeout(homeRender,0);save();RES=RES.filter(x=>x.p.id!==id);if(SEL===id)SEL=null;drawMap(false);z2.closest('.item').outerHTML=`<div class="card empty ignd">${esc(byId[id].n)} ${esc(dayTxt())} vynechám, příště ho zase nabídnu. <button type="button" class="small" data-unsnz="${id}">Vrátit</button></div>`;return}
 const us=e.target.closest('[data-unsnz]');if(us){e.stopPropagation();delete S.snooze[us.dataset.unsnz];save();run();return}
 const u=e.target.closest('[data-unign]');if(u){e.stopPropagation();S.ign=S.ign.filter(x=>x!==u.dataset.unign);save();run();return}
 const w=e.target.closest('[data-wish]');if(w){e.stopPropagation();tog(S.wish,w.dataset.wish);w.textContent=S.wish.includes(w.dataset.wish)?'Na seznamu ✓':'Na později';if(S.wish.includes(w.dataset.wish)){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');toast('<b>Uloženo na později.</b> Až bude vhodný den, připomeneme vám ho mezi tipy.')}return}
 const b=e.target.closest('[data-been]');if(b){e.stopPropagation();const it=b.closest('.item')||document,st=it.querySelector('.stars[data-for="'+b.dataset.been+'"]');if(b.closest('.mlist')){b.closest('.mlist').hidden=true;const sb=st.querySelector('[data-r]');if(!sb){st.innerHTML='Jak se líbilo tentokrát? '+[1,2,3,4,5].map(n=>`<button type="button" data-r="${n}" aria-label="${n} z 5">☆</button>`).join('')}st.hidden=false;return}st.hidden=!st.hidden;return}
 const r=e.target.closest('[data-r]');if(r){e.stopPropagation();const box=r.parentElement,id=box.dataset.for,te=+box.dataset.t||0;{const h={p:id,d:iso(new Date()),w:ADULT()?'me':'fam',r:+r.dataset.r,again:+r.dataset.r>=4,te,tr:S.ask.tr};S.hist.push(h);verify(h)}S.wish=S.wish.filter(x=>x!==id);save();
  {const it=box.closest('.item')||document,ch=beenChip(id),bb=it.querySelector('.acts [data-been]');if(bb&&!bb.closest('.mlist'))bb.outerHTML=ch;const ac=it.querySelector('.acts .beenok');if(ac){ac.outerHTML=ch}const ml=it.querySelector('.acts .mlist');if(ml&&!ml.querySelector('[data-been]'))ml.insertAdjacentHTML('afterbegin',`<button type="button" data-been="${id}">Zapsat další návštěvu</button>`);const nb=it.querySelector('.acts .beenok');if(nb)nb.classList.add('fresh')}
  box.innerHTML=`${['','Škoda, příště líp.','Nic moc, příště líp.','Zapsáno.','Super výlet!','Skvělý výlet, to se povedlo!'][+r.dataset.r]} `+(te&&S.ask.tr!=='walk'?`<div class="ttq"><span>Cesta tam trvala asi ${fmt(te)}?</span><span class="ttb"><button type="button" data-tt="${S.hist.length-1}" data-v="${Math.round(te*.75)}">Kratší</button><button type="button" data-tt="${S.hist.length-1}" data-v="${te}">Sedí</button><button type="button" data-tt="${S.hist.length-1}" data-v="${Math.round(te*1.35)}">Delší</button></span></div>`:'');return}
 const tt=e.target.closest('[data-tt]');if(tt){e.stopPropagation();const v=+tt.dataset.v,h=S.hist[+tt.dataset.tt],q=tt.closest('.ttq');if(!(v>0)||!h)return;h.tt=v;save();tfCalc();if(q)q.innerHTML='<span class="sub">Díky, příště odhadneme cestu přesněji.</span>';return}
 if(e.target.closest('a'))return;
 const sh=e.target.closest('[data-show]');if(sh){e.stopPropagation();showOne(sh.dataset.show);return}
 const ic=e.target.closest('[data-ics]');if(ic){e.stopPropagation();const f=ics(byId[ic.dataset.ics],+ic.dataset.t||0);(async()=>{if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(x){if(x.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()})();return}
 const it=e.target.closest('.item');if(it)pick(it.dataset.id,false)};
$('#res').addEventListener('click',e=>{if(e.target.id==='kidpick'){kidPick();return}if(e.target.id==='duelb'){duel();return}
 if(e.target.closest('[data-tol]')){TOL=true;run();return}
 if(e.target.closest('[data-vsego]')){VSEGO=true;run();return}
 if(e.target.closest('[data-rmore]')&&MORE){const a=MORE.shown;MORE.shown=Math.min(MORE.all.length,a+30);RES=MORE.all.slice(0,MORE.shown);const st=start();$('#runlist').insertAdjacentHTML('beforeend',MORE.all.slice(a,MORE.shown).map((r,i)=>wsep(MORE.all,a+i)+cardHTML(r,a+i,st)).join(''));const m=e.target.closest('[data-rmore]');if(MORE.shown>=MORE.all.length)m.remove();else m.textContent='Zobrazit další ('+(MORE.all.length-MORE.shown).toLocaleString('cs')+')';drawMap(false);return}
 resClick(e)});
// ať vybere dítě: tři tipy s velkými obrázky
function kidPick(){const top=RES.slice(0,3);let m=document.getElementById('kidm');if(!m){m=document.createElement('div');m.id='kidm';m.className='modal';document.body.appendChild(m)}
 const pic=p=>{const ph=photo(p);const im=ph.match(/src="([^"]+)"/);return im?`<img src="${im[1]}" alt="" crossorigin="anonymous" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'kico',innerHTML:this.dataset.i}))" data-i='${ico(SUBCAT[p.t[0]],64)}'><small class="pcr">${esc(credTxt(p))}</small>`:`<span class="kico" style="color:${GCOL[SUBCAT[p.t[0]]]}">${ico(SUBCAT[p.t[0]],64)}</span>`};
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
$('#allp').onclick=()=>{allOn=!allOn;if(allOn){drawAll();ALL.addTo(MAP);MAP.setView([49.8,15.5],7);$('#allp').textContent='Skrýt známější místa'}else{MAP.removeLayer(ALL);$('#allp').textContent='Známější místa na mapě';$('#mapnote').textContent=''}};
MAP.getContainer().addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(b){MAP.closePopup();showOne(b.dataset.show)}});
// karta libovolného místa: i takového, které se do dnešního nastavení nevejde (pak s vysvětlením)
function anyCard(p,st){igCount();tfCalc();const id=p.id,closed=[];let r=score(p,st.ll,closed);
 const note=r?'':closed.length?'Na '+dayTxt()+': '+closed[0][1]+'.':S.ign.includes(id)?'Toto místo máte mezi „Nezajímá“.':'Do dnešního nastavení (čas, doprava, kategorie) se nevejde, ale jet můžete i tak.';
 if(!r){const t=tFrom(st.ll,p)??dist(st.ll[0],st.ll[1],p.lat,p.lon)*1.3/70*60+10;r={p,s:0,t,why:[],visited:S.hist.filter(h=>h.p===p.id).length}}
 return {r,note}}
function showOne(id){const p=byId[id];if(!p)return;named(p);const st=start(),{r,note}=anyCard(p,st);
 $('#qres').innerHTML=(note?`<div class="note">${esc(note)}</div>`:'')+cardHTML(r,0,st).replace('<em>1</em>','');
 QL.clearLayers();L.marker([p.lat,p.lon],{icon:pinIcon('★',true),zIndexOffset:2000}).bindTooltip(esc(p.n)).addTo(QL);MAP.setView([p.lat,p.lon],Math.max(MAP.getZoom(),11));
 $('#qres').scrollIntoView({block:'nearest',behavior:'smooth'})}
// hledání podle názvu jde přes všechna místa; úplný seznam se načte, až uživatel do pole klepne
$('#q').addEventListener('focus',()=>{vseLoad(CATS).then(()=>{if($('#q').value.length>1)$('#q').dispatchEvent(new Event('input'))})});
$('#q').addEventListener('input',e=>{const q=norm(e.target.value);if(q.length<2){$('#qlist').innerHTML='';return}
 const st=start(),hits=[],sn=new Set(BASE.map(p=>p.id));
 for(const f of Object.values(VSF)){if(!f.nn)f.nn=f.p.map(r=>norm(r[1]));f.nn.forEach((n,x)=>{const i=n.indexOf(q);if(i<0)return;const r=f.p[x];if(sn.has(r[0]))return;sn.add(r[0]);const p=vseP(f,r);hits.push([p,i===0||n[i-1]===' '?0:1,dist(st.ll[0],st.ll[1],p.lat,p.lon)])})}
 for(const p of BASE){const n=p.nn||(p.nn=norm(p.n)),i=n.indexOf(q);if(i<0)continue;hits.push([p,i===0||n[i-1]===' '?0:1,dist(st.ll[0],st.ll[1],p.lat,p.lon)])}
 hits.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);
 $('#qlist').innerHTML=hits.slice(0,8).map(([p,,d])=>`<button type="button" class="qi" data-show="${p.id}"><b>${esc(p.n)}</b><span>${esc(subA(p.t[0]))} · ${esc(p.okres||'')} · ${Math.round(d)} km</span></button>`).join('')||'<p class="sub">Nic takového v datech není.</p>'});
$('#qlist').addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(b){$('#qlist').innerHTML='';$('#q').value='';showOne(b.dataset.show)}});
$('#ask').addEventListener('submit',async e=>{e.preventDefault();const v2=V2();SUBM=true;if(v2&&ASKM==='plan'){S.planOn=true;S.planT=Date.now();S.planAsk={};PLANK.forEach(k=>S.planAsk[k]=clo(S.ask[k]));HOMEALL=true;save()}if(v2)shclose();await run();if(v2)scrollTo({top:0,behavior:'smooth'});else $('#map').scrollIntoView({block:'start',behavior:'smooth'})});

