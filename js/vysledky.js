// Prostěven – karty tipů, výsledky, trojka, souboj, ať vybere dítě, hledání
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
const tipTxt=r=>{if(r.no)return S.ask.when==='today'?'Dnes se nehodí':'Ten den se nehodí';if(r.out&&IK().length>=3)return 'Mimo vaše zájmy';const neg=r.why.some(([v])=>v<0);if(r.near&&r.s<50)return 'Spíš mimo vaše zájmy';return r.s>=100&&!neg?'Skvělý tip':r.s>=78?'Dobrý tip':'Stojí za zvážení'};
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
// plán B do deště: nejbližší rozumné místo pod střechou do 15 km
function planB(p){if(p.in)return null;const pr=S.profile,ages=(ADULT()?[]:KIN()).map(k=>+k.a).filter(x=>!isNaN(x)),young=ages.length?Math.min(...ages):99;let best=null;
 const RM=rainMax();for(const q of P){if(q.gone||!roofOk(q)||q.id===p.id||S.ign.includes(q.id)||q.age>young||!likes(q))continue;if(Math.abs(q.lat-p.lat)>0.14||Math.abs(q.lon-p.lon)>0.22)continue;const d=dist(p.lat,p.lon,q.lat,q.lon);if(d>RM)continue;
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
// skóre: body, podle kterých se řadí Nejvhodnější; po klepnutí rozpis, z čeho vzniklo
const bod=n=>n+(n===1?' bod':n>1&&n<5?' body':' bodů');
const scB=(r,tag='button')=>r.no||r.s==null?'':`<${tag}${tag==='button'?' type="button"':' role="button"'} class="scb" data-scb="${r.p.id}" aria-label="Skóre ${bod(r.s)}, ukázat výpočet">${bod(r.s)}</${tag}>`;
function scSplit(p){const k=ANYK;ANYK=true;BRK=[];let r=null,b;try{r=score(p,start().ll,[])}finally{b=BRK;BRK=null;ANYK=k}return r&&{s:r.s,b:b.sort((x,y)=>y[0]-x[0])}}
const scHTML=p=>{const x=scSplit(p);if(!x)return '<p class="sub">Pro toto místo teď skóre nemáme.</p>';
 return `<div class="scl"><div><span>základ, který má každé místo</span><b>50</b></div>${x.b.map(([v,t])=>`<div class="${v<0?'neg':''}"><span>${esc(t)}</span><b>${v>0?'+':'−'}${Math.abs(v)}</b></div>`).join('')}<div class="sum"><span>Skóre</span><b>${bod(x.s)}</b></div></div><p class="sub" style="font-size:13.5px">Čím víc bodů, tím lépe místo sedí k vašim volbám, zájmům a historii. Není to hodnocení od návštěvníků. Tři tipy nahoře navíc vybíráme tak, aby se od sebe lišily.${S.ask.multi!=='one'?' U dvojic a okruhů rozhoduje i to, jak se hodí další zastávky.':''}</p>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-scb]');if(!b)return;e.preventDefault();e.stopPropagation();const p=byId[b.dataset.scb];if(!p)return;
 if(b.closest('#sheet')){const o=b.closest('#sheet').querySelector('.scin');if(o)o.remove();else b.parentElement.insertAdjacentHTML('afterend','<div class="scin">'+scHTML(p)+'</div>');return}
 sheet('Skóre: '+named(p).n,scHTML(p))},true);
// co o místě víme: 1 = je tam, -1 = není, 0 = nevíme (u ručně vybraných míst chybějící údaj neznamená „není“)
const needSt=(p,n)=>(p.fac||'').includes(n)?1:(p.no||'').includes(n)?-1:0;
const NEEDS={w:'WC',b:'přebalovák',h:'hřiště',o:'občerstvení',d:'pes',k:'bezbariérově',f:'piknik',v:'pitná voda',s:'přístřešek'};
// řádek s tím, co člověk potřebuje: jen jeho potřeby, vždy jasně ano / ne / nevíme
const needRow=p=>{const n=S.profile.needs.filter(k=>NEEDS[k]);if(!n.length)return '';
 return `<div class="kn">${n.map(k=>{const x=needSt(p,k);return `<span class="${x>0?'ky':x<0?'kno':'kq'}">${NEEDS[k]}: ${x>0?'ano':x<0?'není':'nevíme'}</span>`}).join('')}</div>`};
// kde si chybějící údaj ověřit: web místa, jinak vyhledání v Mapy.com
const webOk=p=>/^https?:\/\//.test(p.web||'');
const verU=p=>webOk(p)?p.web:`https://mapy.com/fnc/v1/search?query=${encodeURIComponent(p.n)}&center=${p.lon},${p.lat}`;
const verT=p=>webOk(p)?'Ověřit na webu':'Ověřit v Mapy.com';
// otevřeno a cena: co víme, a u čeho je potřeba ověření
const openTxt=p=>{const o=p.oh?ohDay(p.oh,day()):null;if(o)return !o.open?(S.ask.when==='today'?'dnes zavřeno':'ten den zavřeno'):o.txt==='nonstop'?'otevřeno nonstop':'otevřeno'+(o.txt?' '+o.txt:'');return ohNeed(p)?null:''};
const priceT=p=>p.price===0?'vstup zdarma':p.price?'vstupné '+priceTxt(p):p.pf?null:TYPPAID.has(p.t[0])?null:'';
const unkRow=p=>{const u=[openTxt(p)===null?'otevírací dobu':'',priceT(p)===null?(p.pf?'cenu (platí se)':'cenu'):''].filter(Boolean);
 return u.length?`<div class="unk">Nevíme ${u.join(' ani ')}. <a href="${esc(verU(p))}" target="_blank" rel="noopener">${verT(p)}</a></div>`:''};
const verTxt=p=>{const o=OPR[p.id],w=o&&o.v?[o.oh?'otevírací doba':'',o.price!=null?'vstupné':''].filter(Boolean):[];return w.length?`${w.join(' a ')} ověřeno ${+o.v.slice(5)}/${o.v.slice(0,4)}`:''};
// vlakem a autobusem: IDOS dostane jen nejbližší obec, ne název místa (ten nezná) ani adresu domova
const obecOf=ll=>{let b=null,bd=1e9;for(const x of OBCE){const d=(x.ll[0]-ll[0])**2+((x.ll[1]-ll[1])*.64)**2;if(d<bd){bd=d;b=x}}return b?b.l.replace(/ \(okres .*\)$/,'').split(' – ')[0].replace(/^(Praha) \d+$/,'$1'):''};
const idosU=(a,b,m)=>{const d=day(),h=Math.max(0,Math.min(1439,Math.round(m)));return `https://idos.cz/vlakyautobusymhdvse/spojeni/vysledky/?f=${encodeURIComponent(obecOf(a))}&t=${encodeURIComponent(obecOf(b))}&date=${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}&time=${hm(h)}`};
// tam: odjezd podle voleb; zpět: po obvyklé délce návštěvy, nejpozději tak, aby šlo být doma do konce zvoleného času
const ptLinks=(p,r,st)=>{const t=r.t||0,ll=[p.lat,p.lon],back=Math.max(depMin()+t+30,Math.min(depMin()+t+p.stay,WEND-t));if(obecOf(st.ll)===obecOf(ll))return `<a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=transit" target="_blank" rel="noopener" data-rt="${p.id}">Spojení MHD</a>`; // v jedné obci IDOS bez zastávek nepomůže; Google dostane jen cíl
 return `<a href="${idosU(st.ll,ll,depMin())}" target="_blank" rel="noopener" data-rt="${p.id}">Spojení tam</a><a href="${idosU(ll,st.ll,back)}" target="_blank" rel="noopener">Spojení zpět</a>`};
// poslat tip: odkaz nese jen kód místa za # (na server se neposílá), nic o tom, kdo a odkud ho posílá
const mistoU=p=>location.origin+location.pathname.replace(/[^/]*$/,'')+'#misto='+encodeURIComponent(p.id);
async function sendTip(p){named(p);const text=`Co takhle ${p.n}? ${p.t.map(subA).slice(0,1).join('')}${p.okres?', '+(p.okres==='Praha'?'Praha':'okres '+p.okres):''}.`,url=mistoU(p);
 if(navigator.share){try{await navigator.share({title:p.n,text,url});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(text+' '+url);toast('<b>Tip je zkopírovaný.</b> Vložte ho do zprávy kamarádům.')}
 catch(e){const d=document.createElement('div');d.innerHTML=`<p>Zkopírujte text a vložte ho do zprávy:</p><textarea readonly rows="4" style="width:100%">${esc(text+' '+url)}</textarea>`;sheet('Poslat tip',d);d.querySelector('textarea').select()}}
// nahlásit chybu: odešle se samo přes skript provozovatele (repUrl v config.js). Bez signálu počká v telefonu (REPK) a odejde později.
// Bez repUrl, nebo když ho skript nepřijme, připraví e-mail, který uživatel odešle sám.
const REPK='kamdnes.hlaseni',repUrl=()=>String((window.KAMDNES_CONFIG||{}).repUrl||'');
const repQ=()=>{try{const q=JSON.parse(localStorage.getItem(REPK)||'[]');return Array.isArray(q)?q:[]}catch(e){return []}};
const repSave=q=>{try{q.length?localStorage.setItem(REPK,JSON.stringify(q.slice(-20))):localStorage.removeItem(REPK)}catch(e){}};
// 'ok' = přijato, 'no' = skript odmítl (další pokus nepomůže), 'net' = zkusit později
async function repPost(r){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);try{const x=await fetch(repUrl(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(r),credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});if(!x.ok)return 'net';const j=await x.json();return j.ok?'ok':j.p==='tvar'||j.p==='velikost'?'no':'net'}catch(e){return 'net'}finally{clearTimeout(t)}}
let REPB=false;
async function repFlush(){if(REPB||!repUrl()||!navigator.onLine)return;REPB=true;try{for(const r of repQ()){const x=await repPost(r);if(x==='net')break;repSave(repQ().filter(y=>y.h!==r.h))}}finally{REPB=false}}
window.addEventListener('online',repFlush);setTimeout(repFlush,8000);
const FIXW=['Místo už neexistuje','Otevírací doba','Vstupné','WC, pes, bezbariérovost','Poloha na mapě','Něco jiného'];
function reportSheet(p){named(p);const d=document.createElement('div'),W=new Set(),auto=!!repUrl();
 d.innerHTML=`<p style="margin-top:0">Co u místa nesedí?</p><div class="chips">${FIXW.map(x=>`<button type="button" data-rw="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
 <label class="f" for="rtxt">Jak je to správně?</label><textarea id="rtxt" rows="3" style="width:100%" placeholder="Třeba: v zimě mají jen víkendy 10–16"></textarea>
 <input type="text" id="rweb" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
 <p class="sub" style="font-size:13px">${auto?'Odešle se jen místo a to, co tu vyplníte. Nic o vás ani o vašem domově. Osobní údaje sem prosím nepište.':'Otevře se váš e-mail s předvyplněnou zprávou, odešlete ji sami.'} Po ověření opravu dostanou všichni uživatelé appky.</p>
 <p class="sub" id="rerr" style="color:var(--neg)" hidden></p>
 <div class="row2">${auto?'<button type="button" class="go" data-rsend>Odeslat</button>':'<a class="go" data-rmail href="#">Připravit e-mail</a><button type="button" class="small" data-rcopy>Zkopírovat text</button>'}</div>`;
 const er=t=>{const e=d.querySelector('#rerr');e.innerHTML=t;e.hidden=!t};
 const msg=()=>`Místo: ${p.n} (${p.okres||''})\nCo nesedí: ${[...W].join(', ')||'neuvedeno'}\nSprávně: ${d.querySelector('#rtxt').value.trim()||'nevím'}\n\nOdkaz: ${mistoU(p)}\nV appce teď: ${openTxt(p)||'otevírací doba neznámá'}; ${priceT(p)||'cena neznámá'}`;
 const mail=()=>'mailto:vylet.asistent@email.cz?subject='+encodeURIComponent('Oprava místa: '+p.n)+'&body='+encodeURIComponent(msg());const upd=()=>{const a=d.querySelector('[data-rmail]');if(a)a.href=mail()};upd();
 d.addEventListener('input',upd);d.addEventListener('click',async e=>{const b=e.target.closest('[data-rw]');if(b){const x=b.dataset.rw;W.has(x)?W.delete(x):W.add(x);b.setAttribute('aria-pressed',String(W.has(x)));upd();return}
  const o=e.target.closest('[data-rsend]');if(o){const t=d.querySelector('#rtxt').value.trim();if(!W.size&&!t)return er('Vyberte, co nesedí, nebo to napište.');er('');o.disabled=true;o.textContent='Odesílám…';
   const q={a:'prosteven',h:Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join(''),id:p.id,n:p.n,o:p.okres||'',co:[...W].join(', '),t:t.slice(0,1000),ted:`${openTxt(p)||'otevírací doba neznámá'}; ${priceT(p)||'cena neznámá'}`,web:d.querySelector('#rweb').value};
   const x=navigator.onLine?await repPost(q):'net';if(x==='no'){o.disabled=false;o.textContent='Odeslat';er(`Odeslat se to nepodařilo. <a href="${esc(mail())}">Poslat e-mailem</a>`);return}
   if(x==='net')repSave([...repQ(),q]);shclose();toast(x==='ok'?'<b>Díky, odesláno.</b> Po ověření opravu dostanou všichni.':'<b>Hlášení je uložené v telefonu.</b> Odešle se samo, až to půjde.');return}
  const c=e.target.closest('[data-rcopy]');if(c){try{await navigator.clipboard.writeText(msg()+'\n\nPoslat na: vylet.asistent@email.cz');c.textContent='Zkopírováno ✓'}catch(_){c.textContent='Nejde zkopírovat, použijte e-mail'}}});
 sheet('Něco nesedí: '+p.n,d)}
document.addEventListener('click',e=>{const s=e.target.closest('[data-send]'),f=e.target.closest('[data-rep]');if(!s&&!f)return;e.preventDefault();e.stopPropagation();const p=byId[(s?s.dataset.send:f.dataset.rep)];if(p)s?sendTip(p):reportSheet(p)},true);
// tip od kamaráda: kdo appku nemá nastavenou, uvidí kartu bez časů cesty (domov ještě neznáme)
async function openShared(id){if(!byId[id]&&VSE){await vseLoad(CATS);for(const f of Object.values(VSF)){const r=f.p.find(x=>x[0]===id);if(r){vseP(f,r);break}}}
 const p=byId[id];if(!p||p.gone){toast('Tohle místo už v datech nemáme.');return}
 if(!needHome()&&S.intro){showOne(id);return}
 named(p);const d=document.createElement('div'),u=imgUrl(p,960);d.className='item shitem';d.innerHTML=`${u?`<img class="shimg" src="${u}" alt="" onerror="this.nextElementSibling.remove();this.remove()"><p class="shcr">${credHTML(p)}</p>`:''}<div class="meta">${esc(p.t.map(subA).join(', '))}${p.okres?' · '+esc(p.okres):''}</div>
 <div class="meta main">${[openTxt(p),priceT(p)].filter(Boolean).join(' · ')}</div>${unkRow(p)}${p.d?`<p>${esc(p.d)}${p.dw?' <span class="sub" style="font-size:13px">(Wikipedie, CC BY-SA)</span>':''}</p>`:''}
 <div class="acts"><a href="https://mapy.com/fnc/v1/showmap?center=${p.lon},${p.lat}&zoom=15&marker=true" target="_blank" rel="noopener">Ukázat na mapě</a><button type="button" data-send="${p.id}">Poslat dál</button></div>
 <p class="sub" style="font-size:14px;margin-top:16px">Tip vám někdo poslal z appky Prostěven. Po zavření si ji můžete nastavit a uvidíte i cestu od vás a další výlety.</p>`;sheet(p.n,d)}
function cardHTML(r,i,st){
  const p=named(r.p),route=`https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${p.lon},${p.lat}&routeType=${(m=>m==='walk'?'foot_fast':m==='bike'?'bike_road':'car_fast')(S.ask.tr)}`;
  const fac=p.fac.split('').filter(f=>NEED[f]).map(f=>NEED[f].toLowerCase()).join(', ');
  const c=r.c,note=x=>`<div class="note" style="margin:10px 0 0">${x}</div>`;
  const pt=S.ask.tr==='pt';
  // hlavní řádek: jen to podstatné
  const main=[pt?`cesta ${fmt(r.t)} (odhad)`:`cesta asi ${fmt(r.t)}`,openTxt(p),priceT(p)].filter(Boolean).join(' · ');
  const more=[siteTxt(p),walkTxt(p),roofOk(p)?'pod střechou':'',verTxt(p)].filter(Boolean).join(' · ');
  // nejsilnější důvod (a nejhorší výhrada), zbytek v „Více“
  const pos=r.why.filter(([v])=>v>0).sort((x,y)=>y[0]-x[0]).slice(0,1),neg=r.why.filter(([v])=>v<0).sort((x,y)=>x[0]-y[0]).slice(0,1);
  const chip=([v,t])=>`<span class="${v<0?'neg':v==0?'neu':''}">${v<0?'− ':v>0?'+ ':''}${esc(t)}</span>`;
  const b=planB(p),sh0=p.in?null:nearShel([p.lat,p.lon],1,walkKm(20))[0];
  const links=[pt?`<a href="${route}" target="_blank" rel="noopener">Na mapě</a>`:'',webOk(p)?`<a href="${esc(p.web)}" target="_blank" rel="noopener">Web místa</a>`:'',p.wiki?`<a href="https://cs.wikipedia.org/wiki/${encodeURIComponent((p.wiki.split(':')[1]||p.wiki).replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikipedie</a>`:'',p.kraj&&KZN[p.kraj]?`<a href="https://www.kudyznudy.cz/kalendar-akci/${KZN[p.kraj]}${[0,6].includes(day().getDay())?'?datum=vikend':''}" target="_blank" rel="noopener">Akce v kraji</a>`:'',`<button type="button" data-ics="${p.id}" data-t="${Math.round(r.t||0)}">Do kalendáře</button>`,p.zn&&!hasZn(p)?`<button type="button" data-zn="${p.id}">Mám známku</button>`:'',`<button type="button" data-rep="${p.id}">Něco nesedí</button>`].filter(Boolean).join('');
  return `<article class="item${r.lab?' top':''}" data-id="${p.id}">${thumb(p,i)}<div>${r.lab?`<div class="lab">★ ${esc(r.lab)}</div>`:''}<h3><button type="button" class="nm" data-loc="${p.id}" title="Ukázat na mapě">${esc(p.n)}</button>${p.zn?`<span class="znb">${znBadge(p,16)} ${hasZn(p)?'známka ✓':'známka'}${p.znum!=null?' č. '+p.znum:''}</span>`:''}</h3>
  <div class="meta">${esc(p.t.map(k=>(p.x?subA(k):SUB[k])).join(', '))}${r.visited?' · navštíveno '+r.visited+'×':''}${scB(r)}</div>
  <div class="meta main">${main}</div>${unkRow(p)}${needRow(p)}
  <div class="why">${[...pos,...neg].map(chip).join('')}</div>
  ${r.l?note(`<b>Pěší okruh asi ${km1(r.l.L)} km</b> (chůze ${fmt(r.l.tw)}): ${esc(p.n)} → ${r.l.ord.map(q=>esc(q.p.n)).join(' → ')} → zpět na start. Celý den i s cestou asi ${fmt(r.l.tot)}. <a href="https://mapy.com/fnc/v1/route?mapset=outdoor&start=${p.lon},${p.lat}&end=${p.lon},${p.lat}&waypoints=${r.l.ord.map(q=>q.p.lon+','+q.p.lat).join(';')}&routeType=foot_hiking" target="_blank" rel="noopener">Okruh v Mapy.com</a>`):''}
  ${S.ask.multi==='two'?(c?note(`<b>Kombinace:</b> potom ${esc(c.q.p.n)}${c.food?' (jídlo cestou)':''}, ${c.foot?'pěšky asi '+(c.wk<1?Math.round(c.wk*10)*100+' m':km1(c.wk)+' km')+' ('+fmt(c.tab)+'), bez přejíždění':'přejezd '+fmt(c.tab)}. Celý den i s cestou asi ${fmt(c.tot)}.`):note(`Do ${hm(WEND)} se k tomu druhé místo nevejde.`)):''}
  <div class="acts">${pt?ptLinks(p,r,st):`<a href="${route}" target="_blank" rel="noopener" data-rt="${p.id}">Trasa v Mapy.com</a>`}<button type="button" data-send="${p.id}">Poslat</button><button type="button" data-wish="${p.id}">${S.wish.includes(p.id)?'Na seznamu ✓':'Na později'}</button>${beenChip(p.id)||`<button type="button" data-been="${p.id}">Zapsat návštěvu</button>`}<span class="menu"><button type="button" class="dots3" data-menu aria-label="Další možnosti" aria-expanded="false">⋯</button><span class="mlist" hidden>${beenChip(p.id)?`<button type="button" data-been="${p.id}">Zapsat další návštěvu</button>`:''}<button type="button" data-snz="${p.id}">Dnes ne</button><button type="button" class="ign" data-ign="${p.id}">Nezajímá</button></span></span></div>
  <div class="stars" data-for="${p.id}" data-t="${Math.round(r.t||0)}" hidden>Jak se líbilo? ${[1,2,3,4,5].map(n=>`<button type="button" data-r="${n}" aria-label="${n} z 5">☆</button>`).join('')}</div>
  <details class="more2"><summary>Více</summary>
  <div class="meta">${more}</div>
  ${S.ask.multi==='one'?(x=>x?note(`<b>Zbývá vám ${leftTxt(x.left)}</b> (počítáno s delší návštěvou).${x.pick.length?` Ještě stihnete: ${x.pick.map(e=>`<button type="button" class="linkb" data-show="${e.q.p.id}">${esc(e.q.p.n)}</button> (${esc(SUB[e.q.p.t[0]].toLowerCase())}, ${e.foot?'pěšky '+(e.wk<1?Math.round(e.wk*10)*100+' m':km1(e.wk)+' km'):(S.ask.tr==='car'?'autem ':'')+fmt(e.tab)})`).join(', ')}. <a href="https://mapy.com/fnc/v1/route?start=${st.ll[1]},${st.ll[0]}&end=${x.pick[0].q.p.lon},${x.pick[0].q.p.lat}&waypoints=${p.lon},${p.lat}&routeType=${S.ask.tr==='walk'?'foot_fast':S.ask.tr==='bike'?'bike_road':'car_fast'}" target="_blank" rel="noopener">Trasa i s druhým místem</a>`:' Kousek odsud nic dalšího nevychází, užijte si to bez spěchu.'}`):'')(extras(r,st.ll)):''}
  ${p.d?`<p>${esc(p.d)}${p.dw?' <span class="sub" style="font-size:13px">(Wikipedie, CC BY-SA)</span>':''}</p>`:'<p class="sub" style="font-size:14px">Z OpenStreetMap. Podrobnosti ověřte před cestou.</p>'}
  <div class="meta">${[reach(p),'okruh '+km1(p.w)+' km',p.climb?'stoupání '+p.climb+' m':'',fac?'zázemí: '+fac:'',p.sez?'sezóna '+sezTxt(p):'',p.mon?'v pondělí zavřeno':''].filter(Boolean).join(' · ')}</div>
  ${r.why.length>pos.length+neg.length?`<div class="why" style="margin-top:8px">${r.why.map(chip).join('')}</div>`:''}
  ${!p.in&&(b||sh0)?note(`${lic('destnik',16)} <b>Kdyby pršelo:</b> ${sh0?`přístřešek asi ${mDist(sh0[1])} od místa${b?'; ':'.'}`:''}${b?`${sh0?'pod střechou ':''}<button type="button" class="linkb" data-show="${b.q.id}">${esc(b.q.n)}</button> (${esc(SUB[b.q.t[0]].toLowerCase())}, ${rainHow(b.d)})`:''}`):''}
  <div class="acts">${links}</div></details></div>
  <div class="score">${tipTxt(r)}</div></article>`}
// SCORED = všechna vhodná místa, FITR = {ok: bez výhrad, wr: s výhradou}, BEST = tři nejlepší tipy, LATER = co se ten den nehodí
let OVERT=0,TOL=false,SCORED=[],FITR={ok:[],wr:[]},BEST=[],LATER=[],LSHOWN=0,RSEQ=0;
// VSEF = celý seznam se nepodařilo stáhnout; VSEGO = uživatel ho chce i při zapnutém šetření dat
let VSEF=false,VSEGO=false;const vseSkip=()=>!VSEGO&&!!(navigator.connection||{}).saveData;
const mistN=n=>mist(n).replace(/^\d+/,x=>(+x).toLocaleString('cs'));
// Tipy se vybírají ze všech míst. Známější (P) jsou hned, zbytek leží v data/vse a načte se po prvním vykreslení;
// pak se tipy samy přepočítají. extra() vrátí místa z úplného seznamu, na která se dá v limitu dojet.
const vseNeed=()=>{const a=S.ask;return a.cats.length?a.cats:CATS};
const XCAP=any=>any||S.ask.cats.length?40000:15000;let XCUT=false;
function extra(ll,any){const a=S.ask,f=S.ask.tr!=='walk'&&LRN('time')&&TF[a.tr]?TF[a.tr].f:1,lim=a.cats.length&&a.maxt!=null?a.maxt+15:Math.min(a.maxt!=null?a.maxt+15:1e9,a.hrs*30),q={...DFLT};
 let R=2;while(R<400){const t=travel(R,a.tr,q);if(t==null||t*f>lim)break;R+=2}
 const ik=IK(),want=k=>a.cats.length?a.cats.includes(SUBCAT[k])&&(!a.subs.some(x=>SUBCAT[x]===SUBCAT[k])||a.subs.includes(k)):any||ik.length<3||ik.includes(k);
 const dl=R/110,cs=Math.cos(ll[0]*Math.PI/180),dn=dl/cs,out=[],seen=new Set();
 for(const p of LOW)if(Math.abs(p.lat-ll[0])<=dl&&Math.abs(p.lon-ll[1])<=dn&&p.t.some(want))out.push([(p.lat-ll[0])**2+((p.lon-ll[1])*cs)**2,p]);
 for(const g of vseNeed()){const F=VSF[g];if(!F)continue;const ok=F.sub.map(k=>k in SUB&&want(k));
  for(const r of F.p){const y=r[2]/1e4-ll[0],x=(r[3]/1e4-ll[1])*cs;if(y>dl||y<-dl||x>dl||x<-dl||!r[4].some(i=>ok[i])||seen.has(r[0]))continue;seen.add(r[0]);out.push([y*y+x*x,null,F,r])}}
 // při dlouhé cestě jich může být přes sto tisíc: bere se nejbližších XCAP(), vzdálenější drobnosti by stejně neprošly dopředu
 const cut=out.length>XCAP(any);XCUT=XCUT||cut;if(cut){out.sort((x,y)=>x[0]-y[0]);out.length=XCAP(any)}
 return out.map(x=>x[1]||vseP(x[2],x[3])).filter(p=>p.x||p.lo)}
// pořadí: nejdřív všechno, co je v zájmech, pak zbytek; mezi zájmy patří i ručně uložené Na později (nikdy ale na první příčku, viz lead)
const outRank=r=>r.out&&IK().length>=3&&!S.wish.includes(r.p.id)?1:0,byFit=(a,b)=>outRank(a)-outRank(b)||b.s-a.s||a.t-b.t;
// první je vždy místo ze zájmů, pokud nějaké vychází
const lead=l=>{const i=l.length&&l[0].out?l.findIndex(r=>!r.out):0;return i>0?[l[i],...l.slice(0,i),...l.slice(i+1)]:l};
// Jeden seznam pro všechno: bez zvolené skupiny jen podle zájmů, se skupinou úplně všechna místa z ní.
// Pořadí určuje vždy score() (zájmy, hodnocení, navštívená místa, seznamy, děti, chůze, potřeby, vstupné, počasí).
async function run(){
 const seq=++RSEQ,need=VSE?vseNeed().filter(g=>!VSF[g]):[];VSEF=false;
 if(need.length&&!vseSkip())vseLoad(need).then(()=>{if(seq!==RSEQ)return;if(need.some(g=>VSF[g])){run();return}VSEF=true;resRender()});
 MORE=null;WXTM=null;OVERT=0;XCUT=false;rejReset();igCount();tfCalc();QL.clearLayers();if(allOn)drawAll();
 winFix();fbar();drawWin();drawWho();const st=start();WXE=null;WXT='';
 if(S.ask.wx==='fc'){const f=await forecast(st.ll,day());if(seq!==RSEQ)return;if(f){WXE=f.wx;WXTM=f.tm;WXT='Předpověď na '+dayTxt()+': '+f.txt+'.'}else{WXE='cloud';WXT='Předpověď teď není k dispozici (offline nebo moc daleko dopředu), počítám se zataženou oblohou.'}}
 const kind=S.ask.cats.length>0,closed=[],all=[...P,...extra(st.ll)].map(p=>score(p,st.ll,closed)).filter(r=>r&&(kind||r.s+r.pen>20)).sort(byFit);
 SCORED=all;LATER=closed.sort((a,b)=>a[2]-b[2]);LSHOWN=0;
 all.forEach(r=>r.warn=r.why.some(([x])=>x<=-15));
 if(S.ask.multi==='loop'){const out=[],used=new Set();for(const r of all.slice(0,80)){if(used.has(r.p.id))continue;const l=loop(r,all);if(!l)continue;r.l=l;r.k=l.sc;out.push(r)}out.sort((x,y)=>y.k-x.k);const res=[];for(const r of out){if(res.length>=6)break;if(used.has(r.p.id))continue;res.push(r);used.add(r.p.id);r.l.ord.forEach(q=>used.add(q.p.id))}
  FITR={ok:lead(res),wr:[]};BEST=FITR.ok.slice(0,3)}
 else if(S.ask.multi==='two'){const cand=all.slice(0,40);cand.forEach(r=>{r.c=combo(r,all,st.ll);r.k=r.s+(r.c?(r.c.foot?10:0):-20)});cand.sort((x,y)=>y.k-x.k);
  // až 4 tipy s druhým místem v docházce, zbytek nejlepší s přejezdem kvůli pestrosti
  const ft=cand.filter(r=>r.c&&r.c.foot).slice(0,4),nf=cand.filter(r=>!(r.c&&r.c.foot)),rest=[...nf,...cand.filter(r=>!ft.includes(r)&&!nf.includes(r))].slice(0,6-ft.length),res=[...ft,...rest].sort((x,y)=>y.k-x.k);FITR={ok:lead(res),wr:[]};BEST=FITR.ok.slice(0,3)}
 else{const L0=kind?all:noTwins(all),ok=L0.filter(r=>!r.warn),wr=L0.filter(r=>r.warn);
  // trojka se vybírá bez dvojníků; v seznamu vybrané skupiny zůstávají všechna místa
  const c=top3(kind?noTwins(ok.slice(0,120)):IK().length<3?pestre(ok):ok);BEST=c.slice(0,3);const bs=new Set(BEST);
  FITR={ok:[...BEST,...(kind||IK().length>=3?ok:c).filter(r=>!bs.has(r))],wr}}
 NEAR=nearAll(st);TOL=false;document.body.classList.remove('busy');resOrder();drawMap(true);resRender();
}
// Seznam má dvě podoby: Nejblíž (všechno v dosahu od nejbližšího, i mimo zájmy; hodnotí se až zobrazené karty)
// a Nejvhodnější (jen místa, která projdou a jsou seřazená podle zájmů, historie, učení, limitů a počasí). „Nezajímá“ a „Dnes ne“ není v žádné.
let NEAR=[];const soNear=()=>!(S.ui&&S.ui.so==='fit')&&S.ask.multi==='one';
function nearAll(st){const a=S.ask,lim=a.maxt!=null?a.maxt+(TOL?15:0):a.hrs*30,dn=iso(day()),ign=new Set(S.ign),out=[];
 const ok=p=>!p.gone&&(!a.cats.length||a.cats.some(c=>{const sel=a.subs.filter(k=>SUBCAT[k]===c);return p.t.some(k=>sel.length?sel.includes(k):SUBCAT[k]===c)}));
 for(const p of [...P,...extra(st.ll,true)]){if(ign.has(p.id)||S.snooze[p.id]>=dn||!ok(p))continue;const t=tFrom(st.ll,p);if(t!=null&&t<=lim)out.push({p,t})}
 return out.sort((x,y)=>x.t-y.t)}
// plné hodnocení místa ze seznamu Nejblíž, až když se má ukázat jeho karta
function fullR(x,st){if(x.why)return x;const {r,w}=anyCard(x.p,st);Object.assign(x,r,{any:1,lab:null});if(w){x.no=w;x.why=[[-30,w]]}return x}
function resOrder(){const L0=soNear()?NEAR:FITR.ok;MORE={all:L0,shown:Math.min(L0.length,30)};RES=L0.slice(0,MORE.shown);SEL=null}
// trojka je nahoře ve velkých kartách, v řazení Nejvhodnější ji seznam neopakuje
const resSkip=()=>S.ask.multi==='one'&&!soNear()?BEST.length:0;
const cards=(a,b,st)=>MORE.all.slice(a,b).map((r,i)=>cardHTML(soNear()?fullR(r,st):r,a+i,st)).join('');
const laterRow=([p,w,t,c])=>{named(p);const k=S.ask.subs.length&&p.t.find(x=>S.ask.subs.includes(x))||S.ask.cats.length&&p.t.find(x=>S.ask.cats.includes(SUBCAT[x]))||p.t[0];
 return `<button type="button" class="qi okr" data-show="${p.id}"><i class="okd" style="background:${GCOL[SUBCAT[k]]}"></i><b>${esc(p.n)}</b><span>${esc(subA(k))} · cesta asi ${fmt(t)} · <em>${esc(w)}</em></span></button>`};
// Méně vhodné: co má vážnou výhradu (tma, déšť, minule se nelíbilo, podobná místa vás nebaví…) a co limity vyřadily
const laterAll=()=>[...FITR.wr.map(r=>{const w=r.why.filter(([x])=>x<=-15).sort((a,b)=>a[0]-b[0]).find(x=>x[1]);return [r.p,w?w[1]:'k vašim volbám se moc nehodí',r.t,'wr']}),...LATER].sort((a,b)=>a[2]-b[2]);
const laterMore=()=>{const LATER=laterAll();const b=$('#laterl');if(!b)return;const a=LSHOWN;LSHOWN=Math.min(LATER.length,a+50);b.insertAdjacentHTML('beforeend',LATER.slice(a,LSHOWN).map(laterRow).join(''));const m=$('#laterm');m.hidden=LSHOWN>=LATER.length;m.textContent='Zobrazit další ('+(LATER.length-LSHOWN).toLocaleString('cs')+')'};
const vseLoading=()=>VSE&&vseNeed().some(g=>!VSF[g])&&!vseSkip()&&!VSEF;
// když nic (nebo skoro nic) nevychází: proč, a jedním klepnutím co s tím
function helpHTML(){const a=S.ask,n=FITR.ok.length;if(n>=5||a.multi!=='one'&&n)return '';
 if(vseLoading())return n?'':'<div class="card empty hlp"><p>Prohledávám další místa v okolí…</p></div>';
 const cnt={};LATER.forEach(x=>cnt[x[3]]=(cnt[x[3]]||0)+1);const has=re=>FITR.wr.filter(r=>r.why.some(([v,t])=>v<=-15&&re.test(t||''))).length;
 cnt.dark=has(/bude tma/);cnt.closed=(cnt.closed||0)+has(/nejspíš zavřeno/);cnt.rain=has(/v dešti|nevíme, jestli/);cnt.far=REJ.far;cnt.int=REJ.int;
 const W={dark:'venku bude tma',rain:'má pršet a je to venku',closed:'v tu dobu je zavřeno',time:'do '+hm(WEND)+' se nestihnete vrátit',walk:'moc chůze pro vás',price:'vstupné nad váš limit',opt:'nesedí k dalším volbám',far:'jen o kousek dál, než chcete jet',int:'mimo vaše zájmy'};
 const why=Object.keys(W).filter(k=>cnt[k]).sort((x,y)=>cnt[y]-cnt[x]).slice(0,4),B=[],b=(k,t)=>{if(!B.some(x=>x[0]===k)&&B.length<4)B.push([k,t])},today=a.when==='today';
 for(const k of why){
  if(k==='dark'||k==='closed')b(today?'tom':'when',today?'Ukázat tipy na zítra':'Vybrat jiný den');
  if((k==='dark'||k==='rain')&&a.env!=='in')b('in','Jen místa pod střechou');
  if(k==='time'&&WEFF!=='c')b('time','Vyrazit na celý den');
  if(k==='far')b('far',(a.tr==='walk'?'Jít až ':'Jet až ')+fmt(MNEXT));
  if(k==='price'||k==='walk')b('lim','Upravit vstupné a chůzi');
  if(k==='opt')b('opt','Zrušit další volby')}
 if(!why.length)b('way','Změnit dopravu nebo délku cesty');
 const fr=start().key!=='gps';
 return `<div class="card empty hlp"><p><b>${n?'Tipů je málo.':'Tady teď nic bez výhrad nevychází.'}</b>${why.length?' Místa v okolí jsou, ale:':' V dosahu jsme nenašli žádné místo, které by odpovídalo.'}</p>${why.length?`<ul>${why.map(k=>`<li>${W[k]}: <b>${mistN(cnt[k])}</b></li>`).join('')}</ul>`:''}${a.tr==='walk'?`<p>Pěšky se do vašeho limitu chůze (${WALKMAX()} km celkem) počítá i cesta tam a zpět.</p>`:''}
 <div class="hlpb"><button type="button" class="go" data-fix="all">Ukázat všechna místa v okolí</button>${B.map(([k,t])=>`<button type="button" class="small" data-fix="${k}">${esc(t)}</button>`).join('')}${fr?'<button type="button" class="small" data-hfr="gps">Hledat odsud, kde jsem</button>':''}</div></div>`}
function fixDo(k){const a=S.ask;
 if(k==='all'){a.cats=[];a.subs=[];S.ui=S.ui||{};S.ui.so='near';['vibe','mode','znf','env','multi'].forEach(x=>a[x]=clo(DEF.ask[x]))}
 else if(k==='tom'){a.when='tom';a.wa=0}else if(k==='in')a.env='in';else if(k==='time')a.win='c';else if(k==='far')a.maxt=MNEXT;
 else if(k==='opt')['vibe','znf'].forEach(x=>a[x]=DEF.ask[x]);
 else if(k==='lim'){show('nast','zajmy');history.replaceState(null,'','#nast');return}
 else{fpanel(k);$('#ask').scrollIntoView({block:'start',behavior:'smooth'});return}
 drawAsk();askCh(0);if(k==='all')setTimeout(()=>$('#lbar').scrollIntoView({block:'start',behavior:'smooth'}),400);else scrollTo({top:0,behavior:'smooth'})}
function resRender(){if(!MORE)return;const st=start(),kind=S.ask.cats.length>0,n=MORE.all.length,skip=resSkip(),load=vseLoading(),help=helpHTML();
 const noCar=S.ask.tr==='car'?P.filter(p=>p.dp==null).length:0;
 homeRender(help);
 // co číslo znamená: kolik míst odpovídá volbám nahoře (trojka z nich je v doporučení)
 const m=n-skip,near=soNear(),big=x=>x.slice(0,1).toUpperCase()+x.slice(1),way=TR[S.ask.tr].toLowerCase()+(S.ask.maxt!=null?' do '+fmt(S.ask.maxt):''),what=kind?catTxt():'';
 $('#lhead').innerHTML=n?(near?`${mistN(n)} v okolí<small>${esc(big(what||'všechny druhy'))}, od nejbližšího · ${esc(way)}`:`${m?(skip?(m>1&&m<5?'Další ':m===1?'Ještě ':'Dalších '):'')+mistN(m)+' pro vás':'Víc míst pro vás tu není'}<small>${esc(big(what?what+', ':''))}${what?'podle':'Podle'} ${IK().length>=3?'zájmů, ':''}nastavení a učení${!what&&IK().length<3?', pestře promíchané':''} · ${esc([way,dayTxt()+' '+winTxt().toLowerCase()].join(', '))}`)+(load?' · další se načítají':'')+'</small>':'';
 $('#lbar').hidden=!n&&!LATER.length&&!NEAR.length&&!FITR.wr.length;
 const sm=[WXE&&S.ask.wx==='fc'&&WXT&&!/není k dispozici/.test(WXT)?WXT.replace(/^Předpověď na [^:]+: /,'').replace(/\.$/,''):(S.ask.wx==='fc'?'bez předpovědi počasí':'počasí: '+WX[S.ask.wx].toLowerCase()),VSE&&vseNeed().some(g=>!VSF[g])&&!load?'zatím jen část míst':!VSE?'zatím jen část míst':''].filter(Boolean).join(' · ');
 const body=[WXT?`<p>${esc(WXT)}</p>`:'',XCUT&&(kind||near)?'<p>Míst je v takové dálce moc, ukazujeme ta bližší. Zkuste kratší cestu nebo konkrétní druh.</p>':'',noCar?`<p>Autem se nedá dojet k ${mist(noCar)} (třeba v pěší zóně), proto je nenabízím.</p>`:'',!VSE?'<p>Úplný seznam míst se doplní s nejbližší aktualizací dat.</p>':vseNeed().some(g=>!VSF[g])?`<p>Zatím vidíte jen místa s podrobnějšími údaji. ${vseSkip()?'Máte zapnuté šetření dat. <button type="button" class="linkb" data-vsego>Načíst všechna místa (asi 2,5 MB)</button>':load?'Ostatní se načítají.':'Ostatní se nepodařilo načíst. <button type="button" class="linkb" data-vsego>Zkusit znovu</button>'}</p>`:''].join('');
 const few=FITR.ok.length<3&&!load,ln=LATER.length+FITR.wr.length;
 $('#res').innerHTML=`<details class="note status"><summary>ⓘ ${esc(sm)}</summary>${body}</details>`+
 (n>skip?`<div id="runlist">${cards(skip,MORE.shown,st)}</div>`:'')+(n>MORE.shown?`<button type="button" class="small nearmore" data-rmore>Zobrazit další (${(n-MORE.shown).toLocaleString('cs')})</button>`:'')+
 (OVERT&&S.ask.maxt!=null&&MORE.all.every(r=>r.t<=S.ask.maxt)?`<p class="sub tolp">${mistN(OVERT)} ${OVERT>1&&OVERT<5?'jsou':'je'} o kousek dál, než chcete jet (do ${fmt(S.ask.maxt+15)}). <button type="button" class="linkb" data-tol>Ukázat i ty</button></p>`:'')+
 (ln&&!soNear()?`<details class="later" id="later"><summary>Méně vhodné (${ln.toLocaleString('cs')})<small>zavřeno, moc chůze, minule se nelíbilo a podobně, důvod je u každého místa</small></summary><div class="qlist" id="laterl"></div><button type="button" class="small nearmore" id="laterm" data-lmore hidden></button></details>`:'');
 LSHOWN=0;const l=$('#later');if(l){l.addEventListener('toggle',()=>{if(l.open&&!LSHOWN)laterMore()});if(few){l.open=true;laterMore()}}
 lsoDraw();try{hmStrip()}catch(e){}}
// pestrá trojka: tři nejlepší tipy z odlišných světů, každý s větou, čím se liší
// bez vybraných zájmů: každé další místo stejného druhu (a skupiny) klesne, ať je hned vidět, co všechno appka nabízí
function pestre(list){const n={},c={};return list.map(r=>{const k=r.p.t[0],g=SUBCAT[k];n[k]=(n[k]||0)+1;c[g]=(c[g]||0)+1;return [r,r.s-(n[k]-1)*4-(c[g]-1)*1.5]}).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
// štítek vítěze doplní nejvýš dvěma hlavními důvody, proč má nejvíc bodů
const LABW=[[/^blízko/,'blízko'],[/^baví vás/,'podle zájmů'],[/^klidný výlet/,'v klidu'],[/^rozhýbete se/,'rozhýbete se'],[/^něco se tu dozvíte/,'něco se dozvíte'],[/^dobrodružství/,'dobrodružství'],[/Na později/,'máte ho na později'],[/^osvědčené/,'osvědčené'],[/^podobná místa hodnotíte/,'podobná se vám líbila'],[/^(je )?pod střechou/,'pod střechou'],[/^za sluníčka/,'na sluníčko'],[/^vhodné i pro nejmladší/,'i pro nejmladší'],[/^zdarma/,'zdarma']];
const labWhy=r=>{const w=[];for(const [v,t] of [...r.why].sort((a,b)=>b[0]-a[0])){const m=v>=5&&t&&LABW.find(([re])=>re.test(t));if(m&&!w.includes(m[1]))w.push(m[1]);if(w.length===2)break}return w.length?': '+w.sort((a,b)=>(b==='blízko')-(a==='blízko')).join(' a '):''};
function top3(list){
 // tipy jsou ze zájmů; místo mimo ně doplní trojku, jen když jich ze zájmů nevychází dost
 const inn=list.filter(r=>!r.out),c=inn.length>=3&&IK().length>=3?list.filter(r=>!outRank(r)).slice(0,40):list.slice(0,40);if(c.length<3)return lead(list);if(inn.length&&!c.some(r=>!r.out))c.push(inn[0]);
 const top=c.filter(r=>!r.out),f=top.length?top:c;
 // u jídla se na známost nehledí: kavárna bez článku a známky je normální kavárna
 const weak=p=>SUBCAT[p.t[0]]!=='jidlo'&&!p.cur&&!p.wiki&&!p.zn&&(p.q||0)<=1;
 const grp=r=>SUBCAT[r.p.t[0]],pick=[f.find(r=>!weak(r.p)&&r.s>=f[0].s-10)||f[0]];
 while(pick.length<3){let best=null,bk=-1e9;for(const r of c){if(pick.includes(r)||r.s<c[0].s-25)continue;let k=r.s;for(const q of pick){if(grp(q)===grp(r))k-=15;if(q.p.t[0]===r.p.t[0])k-=25;if(q.p.in===r.p.in)k-=4;if(q.p.fame===r.p.fame)k-=2}if(weak(r.p))k-=12;if(k>bk){bk=k;best=r}}if(!best)break;pick.push(best)}
 pick.sort((a,b)=>!!a.out-!!b.out||b.s-a.s); // na první kartě je místo ze zájmů s nejvíc body
 // čím se liší: vybereme pro každý jiný „nej“
 const L=[['náš nejlepší tip',(r,a)=>r===a[0],(r,t)=>r.out&&IK().length>=3?'nejlepší z míst mimo vaše zájmy':t+labWhy(r)],['blízko',(r,a)=>r.t===Math.min(...a.map(x=>x.t))&&r.t<=50,r=>'blízko, cesta jen '+fmt(r.t)],['pod střechou, nevadí počasí',r=>roofOk(r.p)],['méně známé místo, spíš klid',r=>r.p.fame===0],['zdarma',r=>r.p.price===0],['pro malé děti',r=>!ADULT()&&!r.p.age],['nejvíc pohybu venku',(r,a)=>!r.p.in&&r.p.w===Math.max(...a.map(x=>x.p.w))],['něco jiného než obvykle',r=>r.out]];
 const used=new Set();pick.forEach(r=>{const l=L.find(([t,f])=>!used.has(t)&&f(r,pick));r.lab=l?(l[2]?l[2](r,l[0]):l[0]):'jiná možnost: '+CAT[grp(r)][0].toLowerCase();if(l)used.add(l[0])});
 list.forEach(r=>{if(!pick.includes(r))r.lab=null});
 return [...pick,...list.filter(r=>!pick.includes(r))]}
// souboj „Tohle, nebo tohle?“: vždy dvě karty, vítěz zůstává; z voleb se appka učí
function duel(){const pool=[...FITR.ok,...FITR.wr],cl=pool.filter(r=>!r.warn),cand=(cl.length>=2?cl:pool).slice(0,5);cand.forEach(r=>named(r.p));if(cand.length<2)return;let m=document.getElementById('duelm');if(!m){m=document.createElement('div');m.id='duelm';m.className='modal';document.body.appendChild(m)}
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
// skryté místo hned zmizí ze seznamu i z trojky; do trojky postoupí další nejlepší
function dropR(id){const f=l=>l.filter(x=>x.p.id!==id),was=BEST.some(r=>r.p.id===id);if(!MORE)return;FITR={ok:f(FITR.ok),wr:f(FITR.wr)};MORE.all=f(MORE.all);NEAR=f(NEAR);RES=f(RES);MORE.shown=RES.length;BEST=f(BEST);
 if(was){const bs=new Set(BEST),x=FITR.ok.find(r=>!bs.has(r));if(x){BEST.push(x);const el=document.querySelector('#runlist .item[data-id="'+x.p.id+'"]');if(el&&!soNear())el.remove()}setTimeout(()=>homeRender(helpHTML()),0)}}
const resClick=e=>{
 const ph=e.target.closest('[data-photo]');if(ph){e.stopPropagation();lightbox(byId[ph.dataset.photo]);return}
 const lc=e.target.closest('[data-loc]');if(lc){e.stopPropagation();onMap(lc.dataset.loc);return}
 const mb=e.target.closest('[data-menu]');if(mb){e.stopPropagation();const l=mb.nextElementSibling;l.hidden=!l.hidden;mb.setAttribute('aria-expanded',String(!l.hidden));return}
 {const sm=e.target.closest('details.more2>summary');if(sm){e.preventDefault();e.stopPropagation();const d=sm.parentElement,it=d.closest('.item'),p=byId[it.dataset.id];const w=document.createElement('div');w.className='item shitem';w.dataset.id=p.id;w.innerHTML=(p.img?`<img class="shimg" src="${imgUrl(p,960)}" alt="" onerror="this.nextElementSibling.remove();this.remove()"><p class="shcr">${credHTML(p)}</p>`:'')+`<div class="meta">${esc(p.t.map(k=>SUB[k]).join(', '))}</div><div class="meta main">${it.querySelector('.meta.main').innerHTML}</div>${unkRow(p)}${needRow(p)}`+[...d.children].filter(x=>x.tagName!=='SUMMARY').map(x=>x.outerHTML).join('')+`<div class="acts">${it.querySelector('.acts').innerHTML}</div><div class="stars" data-for="${p.id}" data-t="${it.querySelector('.stars').dataset.t}" hidden>${it.querySelector('.stars').innerHTML}</div>`;sheet(p.n,w);return}}
 if(e.target.closest('summary')||e.target.closest('details.more2')&&!e.target.closest('button,a'))return;
 const z=e.target.closest('[data-zn]');if(z){e.stopPropagation();if(!S.zn.includes(z.dataset.zn))S.zn.push(z.dataset.zn);{const q=byId[z.dataset.zn];if(q&&q.znum!=null&&!S.znn.includes(q.znum))S.znn.push(q.znum)}save();z.textContent='Známka ve sbírce ✓';z.disabled=true;return}
 const g=e.target.closest('[data-ign]');if(g){e.stopPropagation();const id=g.dataset.ign;if(!S.ign.includes(id))S.ign.push(id);S.wish=S.wish.filter(x=>x!==id);save();dropR(id);if(SEL===id)SEL=null;drawMap(false);const it=g.closest('.item');it.outerHTML=`<div class="card empty ignd">${esc(byId[id].n)} už nebudu nabízet. <button type="button" class="small" data-unign="${id}">Vrátit</button></div>`;return}
 const z2=e.target.closest('[data-snz]');if(z2){e.stopPropagation();const id=z2.dataset.snz;S.snooze[id]=iso(day());dropR(id);save();if(SEL===id)SEL=null;drawMap(false);z2.closest('.item').outerHTML=`<div class="card empty ignd">${esc(byId[id].n)} ${esc(dayTxt())} vynechám, příště ho zase nabídnu. <button type="button" class="small" data-unsnz="${id}">Vrátit</button></div>`;return}
 const us=e.target.closest('[data-unsnz]');if(us){e.stopPropagation();if(us.closest('#sheet'))shclose();delete S.snooze[us.dataset.unsnz];save();run();return}
 const u=e.target.closest('[data-unign]');if(u){e.stopPropagation();if(u.closest('#sheet'))shclose();S.ign=S.ign.filter(x=>x!==u.dataset.unign);save();run();return}
 const w=e.target.closest('[data-wish]');if(w){e.stopPropagation();tog(S.wish,w.dataset.wish);w.textContent=S.wish.includes(w.dataset.wish)?'Na seznamu ✓':'Na později';if(S.wish.includes(w.dataset.wish)){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');toast('<b>Uloženo na později.</b> Až bude vhodný den, připomeneme vám ho mezi tipy.')}return}
 const b=e.target.closest('[data-been]');if(b){e.stopPropagation();const it=b.closest('.item')||document,st=it.querySelector('.stars[data-for="'+b.dataset.been+'"]');if(b.closest('.mlist')){b.closest('.mlist').hidden=true;const sb=st.querySelector('[data-r]');if(!sb){st.innerHTML='Jak se líbilo tentokrát? '+[1,2,3,4,5].map(n=>`<button type="button" data-r="${n}" aria-label="${n} z 5">☆</button>`).join('')}st.hidden=false;return}st.hidden=!st.hidden;return}
 const r=e.target.closest('[data-r]');if(r){e.stopPropagation();const box=r.parentElement,id=box.dataset.for,te=+box.dataset.t||0;{const h={p:id,d:iso(new Date()),...hWho(),r:+r.dataset.r,again:+r.dataset.r>=4,te,tr:S.ask.tr};S.hist.push(h);verify(h)}S.wish=S.wish.filter(x=>x!==id);save();
  {const it=box.closest('.item')||document,ch=beenChip(id),bb=it.querySelector('.acts [data-been]');if(bb&&!bb.closest('.mlist'))bb.outerHTML=ch;const ac=it.querySelector('.acts .beenok');if(ac){ac.outerHTML=ch}const ml=it.querySelector('.acts .mlist');if(ml&&!ml.querySelector('[data-been]'))ml.insertAdjacentHTML('afterbegin',`<button type="button" data-been="${id}">Zapsat další návštěvu</button>`);const nb=it.querySelector('.acts .beenok');if(nb)nb.classList.add('fresh')}
  box.innerHTML=`${['','Škoda, příště líp.','Nic moc, příště líp.','Zapsáno.','Super výlet!','Skvělý výlet, to se povedlo!'][+r.dataset.r]} `+(te&&S.ask.tr!=='walk'?`<div class="ttq"><span>Cesta tam trvala asi ${fmt(te)}?</span><span class="ttb"><button type="button" data-tt="${S.hist.length-1}" data-v="${Math.round(te*.75)}">Kratší</button><button type="button" data-tt="${S.hist.length-1}" data-v="${te}">Sedí</button><button type="button" data-tt="${S.hist.length-1}" data-v="${Math.round(te*1.35)}">Delší</button></span></div>`:'');return}
 const tt=e.target.closest('[data-tt]');if(tt){e.stopPropagation();const v=+tt.dataset.v,h=S.hist[+tt.dataset.tt],q=tt.closest('.ttq');if(!(v>0)||!h)return;h.tt=v;save();tfCalc();if(q)q.innerHTML='<span class="sub">Díky, příště odhadneme cestu přesněji.</span>';return}
 if(e.target.closest('a'))return;
 const sh=e.target.closest('[data-show]');if(sh){e.stopPropagation();showOne(sh.dataset.show);return}
 const ic=e.target.closest('[data-ics]');if(ic){e.stopPropagation();const f=ics(byId[ic.dataset.ics],+ic.dataset.t||0);(async()=>{if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(x){if(x.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()})();return}
 const it=e.target.closest('.item');if(it)pick(it.dataset.id,false)};
$('#res').addEventListener('click',e=>{
 if(e.target.closest('[data-tol]')){TOL=true;run();return}
 if(e.target.closest('[data-vsego]')){VSEGO=true;run();return}
 if(e.target.closest('[data-lmore]')){laterMore();return}
 if(e.target.closest('[data-rmore]')&&MORE){const a=MORE.shown;MORE.shown=Math.min(MORE.all.length,a+30);RES=MORE.all.slice(0,MORE.shown);$('#runlist').insertAdjacentHTML('beforeend',cards(a,MORE.shown,start()));const m=e.target.closest('[data-rmore]');if(MORE.shown>=MORE.all.length)m.remove();else m.textContent='Zobrazit další ('+(MORE.all.length-MORE.shown).toLocaleString('cs')+')';drawMap(false);return}
 resClick(e)});
// ať vybere dítě: tři tipy s velkými obrázky
function kidPick(){const top=(BEST.length?BEST:RES).slice(0,3);let m=document.getElementById('kidm');if(!m){m=document.createElement('div');m.id='kidm';m.className='modal';document.body.appendChild(m)}
 const pic=p=>{const ph=photo(p);const im=ph.match(/src="([^"]+)"/);return im?`<img src="${im[1]}" alt="" crossorigin="anonymous" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'kico',innerHTML:this.dataset.i}))" data-i='${ico(SUBCAT[p.t[0]],64)}'><small class="pcr">${esc(credTxt(p))}</small>`:`<span class="kico" style="color:${GCOL[SUBCAT[p.t[0]]]}">${ico(SUBCAT[p.t[0]],64)}</span>`};
 const kidTxt=p=>({zvirata:'zvířátka',priroda:'příroda a dobrodružství',vyhledy:'výhled z výšky',kultura:'hrady a zámky',zabava:'zábava',jidlo:'mňam'})[SUBCAT[p.t[0]]]+(p.t.some(k=>/poh/.test(k))?', pohádky':'');
 m.innerHTML=`<div class="mbox"><h2>Kam pojedeme? Vyber si!</h2><div class="kids3">${top.map(r=>`<button type="button" class="kt" data-kid="${r.p.id}">${pic(r.p)}<b>${esc(r.p.n.split(/[,(]/)[0])}</b><span>${esc(kidTxt(r.p))}</span></button>`).join('')}</div><button type="button" class="small" data-kclose>Zavřít</button></div>`;
 m.hidden=false;m.onclick=e=>{if(e.target===m||e.target.closest('[data-kclose]')){m.hidden=true;return}const b=e.target.closest('[data-kid]');if(!b)return;const p=byId[b.dataset.kid];
  m.querySelector('.mbox').innerHTML=`<div class="kwin">${lic('vlajka',56)}</div><h2>Jedeme: ${esc(p.n)}!</h2><button type="button" class="go" data-kclose>Super</button>`;SEL=null;m.querySelector('.go').onclick=()=>{m.hidden=true;showOne(p.id)}}}
// hledání podle názvu a všechna místa na mapě
const ALL=L.layerGroup(),QL=L.layerGroup().addTo(MAP),CV=L.canvas({padding:.3});let allOn=false;
function drawAll(){ALL.clearLayers();const a=S.ask;
 // jen opravdu známá místa (hodně čtený článek, velká návštěvnost nebo ruční výběr); pomník jen s turistickou známkou
 const ok=p=>!p.gone&&p.fame>0&&(p.cur||p.wiki||p.zn)&&(p.t[0]!=='pamatniky'||p.zn)&&!S.ign.includes(p.id)&&(!a.cats.length||p.t.some(k=>{const c=SUBCAT[k],sel=a.subs.filter(x=>SUBCAT[x]===c);return a.cats.includes(c)&&(!sel.length||sel.includes(k))}));
 let n=0;P.forEach(p=>{if(!ok(p))return;n++;L.circleMarker([p.lat,p.lon],{renderer:CV,radius:5,weight:1,color:'#fff',fillColor:GCOL[SUBCAT[p.t[0]]],fillOpacity:.9}).bindPopup(()=>`<b>${esc(p.n)}</b><br>${esc(p.t.map(k=>SUB[k]).join(', '))}<br><button type="button" class="small" data-show="${p.id}" style="margin-top:6px">Podrobnosti</button>`).addTo(ALL)});
 $('#mapnote').textContent=n.toLocaleString('cs')+' známějších míst'+(a.cats.length?' z vybraných kategorií':'')+', klepnutím zobrazíte podrobnosti'}
$('#allp').onclick=()=>{allOn=!allOn;if(allOn){drawAll();ALL.addTo(MAP);MAP.fitBounds([[48.55,12.1],[51.05,18.86]],{animate:false});$('#allp').textContent='Skrýt místa v celé ČR'}else{MAP.removeLayer(ALL);$('#allp').textContent='Známější místa v celé ČR';$('#mapnote').textContent=''}};
MAP.getContainer().addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(b){MAP.closePopup();showOne(b.dataset.show)}});
const dotPop=p=>`<b>${esc(named(p).n)}</b><br>${esc(p.t.map(subA).join(', '))}<br><button type="button" class="small" data-show="${p.id}" style="margin-top:6px">Podrobnosti</button>`;
// karta libovolného místa: i takového, které se do dnešního nastavení nevejde (pak s vysvětlením)
function anyCard(p,st){igCount();tfCalc();const id=p.id,closed=[];const ov=OVERT,rj={...REJ};ANYK=true;let r;try{r=score(p,st.ll,closed)}finally{ANYK=false;OVERT=ov;REJ=rj}
 const un=S.ign.includes(id)?`Toto místo máte mezi „Nezajímá“. <button type="button" class="linkb" data-unign="${id}">Vrátit mezi tipy</button>`:S.snooze[id]&&S.snooze[id]>=iso(day())?`Na tento den jste dali „Dnes ne“. <button type="button" class="linkb" data-unsnz="${id}">Vrátit mezi tipy</button>`:'';
 const note=r?'':un||(closed.length?'Na '+esc(dayTxt())+': '+esc(closed[0][1])+'.':'Je to dál, než chcete dnes jet, ale vyrazit můžete i tak.');
 if(!r){const t=tFrom(st.ll,p)??dist(st.ll[0],st.ll[1],p.lat,p.lon)*1.3/70*60+10;r={p,s:0,t,why:[],visited:S.hist.filter(h=>h.p===p.id).length}}
 return {r,note,w:closed.length?closed[0][1]:''}}
// karta v okně: otevřená se vším, co o místě víme
function openCard(p,r,note){const d=document.createElement('div');d.innerHTML=(note?`<div class="note">${note}</div>`:'')+cardHTML(r,0,start()).replace('<em>1</em>','');const it=d.querySelector('.item');it.classList.add('shitem');const dt=it.querySelector('details');if(dt)dt.open=true;sheet(p.n,d)}
function showOne(id){const p=byId[id];if(!p)return;named(p);const r0=[...FITR.ok,...FITR.wr].find(x=>x.p.id===id);if(r0)return openCard(p,r0,'');const {r,note}=anyCard(p,start());openCard(p,r,note)}
// hledání podle názvu jde přes všechna místa; úplný seznam se načte, až uživatel do pole klepne
$('#q').addEventListener('focus',()=>{vseLoad(CATS).then(()=>{if($('#q').value.length>1)$('#q').dispatchEvent(new Event('input'))})});
$('#q').addEventListener('input',e=>{const q=norm(e.target.value);if(q.length<2){$('#qlist').innerHTML='';return}
 const st=start(),hits=[],sn=new Set(BASE.map(p=>p.id));
 for(const f of Object.values(VSF)){if(!f.nn)f.nn=f.p.map(r=>norm(r[1]));f.nn.forEach((n,x)=>{const i=n.indexOf(q);if(i<0)return;const r=f.p[x];if(sn.has(r[0]))return;sn.add(r[0]);const p=vseP(f,r);hits.push([p,i===0||n[i-1]===' '?0:1,dist(st.ll[0],st.ll[1],p.lat,p.lon)])})}
 for(const p of BASE){const n=p.nn||(p.nn=norm(p.n)),i=n.indexOf(q);if(i<0)continue;hits.push([p,i===0||n[i-1]===' '?0:1,dist(st.ll[0],st.ll[1],p.lat,p.lon)])}
 hits.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);
 $('#qlist').innerHTML=hits.slice(0,8).map(([p,,d])=>`<button type="button" class="qi" data-show="${p.id}"><b>${esc(p.n)}</b><span>${esc(subA(p.t[0]))} · ${esc(p.okres||'')} · ${Math.round(d)} km</span></button>`).join('')||'<p class="sub">Nic takového v datech není.</p>'});
$('#qlist').addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(b){$('#qlist').innerHTML='';$('#q').value='';showOne(b.dataset.show)}});
$('#ask').addEventListener('submit',e=>e.preventDefault());
