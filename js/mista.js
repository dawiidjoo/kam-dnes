// Prostěven – moje místa a import
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// moje místa
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const label=p=>p.n+' ('+p.okres+')';
const BYL=new Map(P.map(p=>[label(p),p.id]));
const finder=(inp,dl)=>{inp.addEventListener('input',()=>{const q=norm(inp.value);if(q.length<2){dl.innerHTML='';return}let out=[];for(const p of P){if(norm(p.n).includes(q)){out.push(p);if(out.length>=30)break}}dl.innerHTML=out.map(p=>`<option value="${esc(label(p))}">`).join('')})};
finder($('#hp'),$('#hpl'));finder($('#wp'),$('#wpl'));
const pid=inp=>BYL.get(inp.value);
// Zapsat výlet: rok + datum (u starších let jen rok)
const hdW=()=>{const box=$('#hdw');if(box)box.innerHTML=dateWidget(HD.d,HD.dy)};let HD={d:iso(new Date()),dy:0};
$('#hdw').addEventListener('change',e=>{const t=e.target;if(t.classList.contains('dwy'))HD=dwYear(t.value);else if(t.classList.contains('dwd')&&t.value)HD={d:t.value,dy:0};hdW();if(HD.dy){const y=$('#hdw .dwy');y&&y.focus()}});hdW();
$('#hadd').onclick=()=>{const id=pid($('#hp'));if(!id){alert('Vyberte místo ze seznamu.');return}const h={p:id,d:HD.d,w:$('#hw').value,r:+$('#hr').value,again:$('#ha').checked};if(HD.dy)h.dy=1;S.hist.push(h);save();renderHist()};
$('#wadd').onclick=()=>{const v=pid($('#wp'));if(!v){alert('Vyberte místo ze seznamu.');return}if(!S.wish.includes(v))S.wish.push(v);save();renderHist()};
let HLIM=50;const HEDIT=new Set();
function renderHist(){
 const uniq=new Set(S.hist.map(h=>h.p)).size;
 $('#stats').innerHTML=`<div><b>${S.hist.length}</b><span>${S.hist.length===1?'výlet':S.hist.length>1&&S.hist.length<5?'výlety':'výletů'}</span></div><div><b>${uniq}</b><span>${uniq===1?'místo':uniq>1&&uniq<5?'místa':'míst'}</span></div><div><b>${S.wish.length}</b><span>na později</span></div>`;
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
 // řádek výletu: krátký přehled, úpravy až po klepnutí na „Upravit“
 const row=({h,i})=>{const p=byId[h.p],kn=hKnown(h),fm=hFam(h),ed=HEDIT.has(i),kk=fm&&KN().length>1&&h.kk?' ('+h.kk.join(', ')+')':'',ka=AD().length>1&&h.ka?' · '+h.ka.join(', '):'';
  return `<div class="hrow${ed?' on':''}"><div class="hline"><span class="hn"><b>${esc(p.n)}</b><small>${hDate(h)} · ${HASK()||fm?(fm?'s dětmi'+esc(kk):'bez dětí')+esc(ka)+(h.w?'':' (odhad)')+' · ':ka?esc(ka.slice(3))+' · ':''}<span class="hst" aria-label="hodnocení ${+h.r||0} z 5">${'★'.repeat(+h.r||0)}</span>${h.again?' · stojí za návrat':''}${h.src?' · z importu '+esc(h.src):''}</small></span><button type="button" class="linkb hed" data-hed="${i}" aria-expanded="${ed}">${ed?'Zavřít':'Upravit'}</button></div>${ed?`<div class="hedit">
  <label><span>Kdy</span>${dateWidget(kn?h.d:'',h.dy,`data-hi="${i}"`)}</label>
  ${HASK()?`<label><span>S kým</span><select class="hwho" data-hi="${i}" aria-label="S kým"><option value="fam"${fm?' selected':''}>S dětmi</option><option value="me"${fm?'':' selected'}>Bez dětí</option></select></label>`:''}
  ${fm&&KN().length>1?`<div class="hkw"><span>Které děti</span><div class="hkids" role="group" aria-label="Které děti byly">${KN().map(n=>`<button type="button" class="hkid" data-hk="${i}" data-kn="${esc(n)}" aria-pressed="${!h.kk||h.kk.includes(n)}">${esc(n)}</button>`).join('')}</div></div>`:''}
  ${AD().length>1?`<div class="hkw"><span>${HASK()?'Kdo z dospělých':'Kdo jel'}</span><div class="hkids" role="group" aria-label="Kdo z dospělých jel">${AD().map(n=>`<button type="button" class="hkid ad" data-ha="${i}" data-kn="${esc(n)}" aria-pressed="${adHas(n,h)}">${esc(n)}</button>`).join('')}</div></div>`:''}
  <label><span>Hodnocení</span><select class="hrate" data-hi="${i}" aria-label="Hodnocení">${[5,4,3,2,1].map(n=>`<option value="${n}"${+h.r===n?' selected':''}>${'★'.repeat(n)+'☆'.repeat(5-n)}</option>`).join('')}</select></label>
  <label class="check hag"><input type="checkbox" class="hagain" data-hi="${i}"${h.again?' checked':''}> Stojí za návrat</label>
  <button class="small danger" type="button" data-hdel="${i}">Smazat výlet</button></div>`:''}</div>`};
 // bez filtru: výlety rozdělené do sbalených skupin podle druhu místa; s filtrem: jeden seznam výsledků
 if(!filt&&H.length>12){const G={};H.forEach(x=>{const c=SUBCAT[byId[x.h.p].t[0]]||'jine';(G[c]=G[c]||[]).push(x)});
  $('#htb').innerHTML=Object.entries(CAT).filter(([c])=>G[c]).concat(G.jine?[['jine',['Ostatní']]]:[]).map(([c,v])=>sbx('m-'+c,c==='jine'?'Ostatní':`<span class="gt" style="--gc:${GCOL[c]};margin:0">${ico(c)}${esc(v[0])}</span>`,G[c].length===1?'1 výlet':G[c].length<5?G[c].length+' výlety':G[c].length+' výletů',G[c].map(row).join(''),'sbsub')).join('');$('#hmore').innerHTML=''}
 else{$('#htb').innerHTML=H.slice(0,HLIM).map(row).join('')||`<p class="empty sub">${S.hist.length?'Filtru nic neodpovídá.':'Zatím nic zapsaného.'}</p>`;
 $('#hmore').innerHTML=H.length>HLIM?`<button type="button" class="small nearmore" data-hmore>Zobrazit další (${H.length-HLIM})</button>`:'';}
 $('#ignn').textContent=S.ign.length?S.ign.length+(S.ign.length===1?' místo':S.ign.length<5?' místa':' míst'):'zatím nic';
 $('#sbs-wish').textContent=S.wish.length?mist(S.wish.length):'zatím prázdné';
 $('#ign').innerHTML=S.ign.length?S.ign.map(id=>byId[id]?`<div class="kid" style="grid-template-columns:minmax(0,1fr) auto;align-items:center"><span><b>${esc(byId[id].n)}</b><br><span class="sub" style="font-size:13px">${byId[id].t.map(k=>SUB[k]).join(', ')} · ${esc(byId[id].okres)}</span></span><button class="small" type="button" data-unign="${id}">Vrátit</button></div>`:'').join(''):'<p class="sub">Zatím nic. U doporučení klepněte na „Nezajímá“ a místo se přestane nabízet.</p>';
 $('#wish').innerHTML=S.wish.map(id=>byId[id]?`<div class="kid" style="grid-template-columns:minmax(0,1fr) 44px;align-items:center"><span><b>${esc(byId[id].n)}</b></span><button class="x" type="button" data-wdel="${id}" aria-label="Odebrat">×</button></div>`:'').join('')||'<p class="sub">Seznam je prázdný.</p>';
 $('#hw').value=S.profile.kids.length&&!ADULT()?'fam':'me';
}
const hChanged=()=>{save();try{renderSb()}catch(e){}renderHist()};
const KN=()=>S.profile.kids.filter(k=>k.n).map(k=>k.n);
// které děti na výletě byly: klepnutím přepnout; aspoň jedno musí zůstat, všechny = bez omezení
// kdo z dospělých jel: stejně jako u dětí, aspoň jeden musí zůstat
const togNames=(cur,all,n)=>{let l=cur?cur.filter(x=>all.includes(x)):all.slice();l=l.includes(n)?l.filter(x=>x!==n):l.concat(n);return l};
$('#htb').addEventListener('click',e=>{const b=e.target.closest('[data-ha]');if(!b)return;const h=S.hist[+b.dataset.ha];if(!h)return;const all=AD(),l=togNames(h.ka,all,b.dataset.kn);if(!l.length){toast('Aspoň jeden člověk tam být musel.');return}if(l.length===all.length)delete h.ka;else h.ka=l;hChanged()});
$('#htb').addEventListener('click',e=>{const b=e.target.closest('[data-hk]');if(!b)return;const h=S.hist[+b.dataset.hk];if(!h)return;const all=KN(),n=b.dataset.kn;let kk=h.kk?h.kk.filter(x=>all.includes(x)):all.slice();kk=kk.includes(n)?kk.filter(x=>x!==n):kk.concat(n);if(!kk.length){toast('Aspoň jedno dítě tam být muselo. Výlet bez dětí nastavíte výše.');return}if(kk.length===all.length)delete h.kk;else h.kk=kk;hChanged()});
$('#htb').addEventListener('click',e=>{const ed=e.target.closest('[data-hed]');if(ed){const i=+ed.dataset.hed;if(HEDIT.has(i))HEDIT.delete(i);else{HEDIT.add(i);dStart('hist')}renderHist();return}const b=e.target.closest('[data-hdel]');if(b){const p=byId[(S.hist[+b.dataset.hdel]||{}).p];if(!confirm('Smazat výlet'+(p?' „'+p.n+'“':'')+'?'))return;S.hist.splice(+b.dataset.hdel,1);HEDIT.clear();hChanged()}});
$('#htb').addEventListener('change',e=>{const t=e.target,h=S.hist[+t.dataset.hi];if(!h)return;
 if(t.classList.contains('dwd')){if(!/^\d{4}-\d\d-\d\d$/.test(t.value))return;h.d=t.value;h.dy=0;h.de=1;if(!h.w&&!hFam(h))h.w='me'}else if(t.classList.contains('dwy')){Object.assign(h,dwYear(t.value));if(!h.dy)delete h.dy;h.de=1;if(!h.w&&!hFam(h))h.w='me'}else if(t.classList.contains('hwho'))h.w=t.value;else if(t.classList.contains('hrate'))h.r=+t.value;else if(t.classList.contains('hagain'))h.again=t.checked;hChanged()});
['#hq','#hfw','#hfy','#hfc','#hfs'].forEach(x=>$(x).addEventListener(x==='#hq'?'input':'change',()=>{HLIM=50;renderHist()}));
$('#hmore').addEventListener('click',e=>{if(e.target.closest('[data-hmore]')){HLIM+=100;renderHist()}});
$('#hbulk').addEventListener('click',e=>{const b=e.target.closest('[data-hball]');if(!b)return;const fw=$('#hfw').value,fy=$('#hfy').value,fc=$('#hfc').value,q=norm($('#hq').value||'');let n=0;
 S.hist.forEach(h=>{const p=byId[h.p];if(!p)return;if(q&&!norm(p.n).includes(q))return;if(fw&&(fw==='fam')!==hFam(h))return;if(fy==='nd'?hKnown(h):fy&&(!hKnown(h)||!String(h.d).startsWith(fy)))return;if(fc&&SUBCAT[p.t[0]]!==fc)return;h.w=b.dataset.hball;n++});
 hChanged();toast(`Nastaveno u ${n} výletů.`)});
$('#ign').addEventListener('click',e=>{const b=e.target.closest('[data-unign]');if(b){S.ign=S.ign.filter(x=>x!==b.dataset.unign);save();renderHist()}});
$('#wish').addEventListener('click',e=>{const b=e.target.closest('[data-wdel]');if(b){if(!confirm('Odebrat ze seznamu Na později?'))return;tog(S.wish,b.dataset.wdel);renderHist()}});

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
  if(it.k==='hist'){if(!S.hist.some(h=>h.p===p.id&&h.src))S.hist.push({p:p.id,d:/^\d{4}-\d\d-\d\d$/.test(it.d||'')?it.d:ago(365),r:it.r||4,again:(it.r||4)>=4,src:fn,...(it.r?{}:{nr:1})});S.wish=S.wish.filter(x=>x!==p.id)}
  else if(!S.wish.includes(p.id)&&!S.hist.some(h=>h.p===p.id))S.wish.push(p.id);
  ok.push([it.name,p.n,it.k])}
 save();renderHist();
 $('#impres').innerHTML=`<div class="note"><b>Spárováno ${ok.length} z ${ok.length+miss.length} míst.</b> ${ok.map(([a,b,k])=>esc(a)+' → '+esc(b)+' ('+(k==='hist'?'navštívené':'na později')+')').join('; ')}.</div>`+(miss.length?`<div class="note">Nenalezeno v databázi: ${miss.map(esc).join(', ')}. Plná verze s tisíci míst z OpenStreetMap by jich spárovala víc, zbytek půjde přiřadit ručně.</div>`:'');
}
$('#imp').onchange=async e=>{const fs=[...e.target.files];const data=await Promise.all(fs.map(async f=>[f.name,await f.text()]));applyImport(data);e.target.value=''};

chips($('#znf'),{any:'Je mi to jedno',new:'Jen kde ještě nemám známku'},()=>S.ask.znf,k=>{S.ask.znf=k;save()});
drawFrom();pill();
// instalace: když ji prohlížeč umí nabídnout sám (událost zachytí start.js), otevře se jeho okno, jinak krátký návod
const instHow=()=>{const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1;
 return ios?['Klepněte na tlačítko Sdílet (čtvereček se šipkou nahoru). V novějším Safari může být schované pod třemi tečkami.','V nabídce sjeďte níž a zvolte „Přidat na plochu“.','Potvrďte „Přidat“. Ikona Prostěven se objeví na ploše.']
  :/Android/.test(u)?['Otevřete nabídku prohlížeče (tři tečky nebo čárky u adresy).','Zvolte „Přidat na plochu“ nebo „Nainstalovat aplikaci“.','Potvrďte instalaci. Ikona Prostěven se objeví na ploše.']
  :['V Chromu nebo Edgi klikněte na ikonu instalace vpravo v adresním řádku, nebo ji najdete v nabídce prohlížeče (tři tečky).','V Safari na Macu zvolte Soubor → Přidat do Docku.','Potvrďte instalaci. Jiné prohlížeče na počítači instalaci umět nemusí.']};
async function instGo(){const d=window.KD_INST;if(d){window.KD_INST=null;$('#inst').hidden=true;try{await d.prompt();await d.userChoice}catch(e){}return}
 sheet('Nainstalovat appku',`<ol class="insts">${instHow().map(x=>`<li>${x}</li>`).join('')}</ol><p class="sub" style="font-size:13px">Pokud prohlížeč instalaci nenabízí, appku už možná nainstalovanou máte, nebo jste odkaz otevřeli uvnitř jiné aplikace (třeba Facebooku). Pak otevřete prosteven.cz přímo v Chromu nebo Safari.</p>`)}
$('#inst').onclick=instGo;$('#inst').hidden=!window.KD_INST||isApp();
window.addEventListener('appinstalled',()=>{window.KD_INST=null;$('#inst').hidden=true;toast('Appka je nainstalovaná, ikonu najdete na ploše.')});

document.querySelectorAll('.msi[data-lic]').forEach(x=>x.innerHTML=lic(x.dataset.lic,20));
$('#hfb').onclick=()=>{const x=$('#hfx'),o=x.hidden;x.hidden=!o;$('#hfb').setAttribute('aria-expanded',o);$('#hfb').classList.toggle('on',o)};
const hfN=()=>{const n=['hfw','hfy','hfc'].filter(i=>$('#'+i).value).length+($('#hfs').value!=='new'?1:0);$('#hfb').textContent=n?'Filtry ('+n+')':'Filtry'};$('#hfx').addEventListener('change',hfN);
