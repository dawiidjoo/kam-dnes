// Prostěven – sbírka, úrovně, odznaky, pasy, známky
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// sbírka
const KRAJE=[['Ústecký',1,0],['Liberecký',2,0],['Královéhradecký',3,0],['Karlovarský',0,1],['Středočeský',1,1],['Praha',2,1],['Pardubický',3,1],['Olomoucký',4,1],['Moravskoslezský',5,1],['Plzeňský',0,2],['Jihočeský',1,2],['Vysočina',2,2],['Jihomoravský',3,2],['Zlínský',4,2]];
const TIERS=['bronz','stříbro','zlato','platina','legenda'],TGEN=['bronzu','stříbra','zlata','platiny','legendy'],mist=n=>n+(n===1?' místo':n>=2&&n<=4?' místa':' míst'),TCOL=['#b9804f','#8e9aa6','#d1a12a','#4aa3a8','#0a7d88'];
const BIG=new Set('pamatniky stromy hrady zamky rozhledny pivovary zriceniny kostely vyhlidky vrcholy lesy naucne mesta restaurace vino muzea'.split(' ')),SMALL=new Set('jeskyne safari akvaria science dinoparky bobovky hvezdarny zeleznice samosber divadla lyze herny'.split(' '));
// stupně podle toho, kolik míst daného druhu v Česku je: legenda ≈ 75 % všech (nejvýš 400), ostatní stupně poměrně k ní
let KCNT=null;const kcnt=k=>{if(!KCNT){KCNT={};P.forEach(p=>new Set(p.t).forEach(x=>KCNT[x]=(KCNT[x]||0)+1))}return KCNT[k]||0};
const nice=v=>v<20?Math.round(v):v<100?Math.round(v/5)*5:Math.round(v/10)*10;
const thr=k=>{const N=kcnt(k);if(N<5)return Array.from({length:Math.max(1,N)},(_,i)=>i+1);const L=Math.min(400,Math.max(5,Math.round(N*.75)));const t=[];[.03,.12,.3,.6,1].forEach((f,i)=>{let v=i===4?L:nice(Math.max(N>=20?2:1,L*f));if(i&&v<=t[i-1])v=t[i-1]+1;t.push(Math.min(v,L-(4-i)))});return t};
const BNAME={hrady:'Hradní pán',pohadky:'Pohádkář',pohstezky:'Lovec skřítků',mazlicci:'Kamarád zvířátek',zamky:'Zámecký host',rozhledny:'Věžník',pivovary:'Sládek',jeskyne:'Jeskyňář',zoo:'Ošetřovatel',skaly:'Skalní lezec',sladke:'Mlsoun',vrcholy:'Horal',science:'Vědátor',hvezdarny:'Hvězdář',kone:'Jezdec',zeleznice:'Strojvůdce',hry:'Hráč',bobovky:'Bobista',syrarny:'Sýrař',zahrady:'Zahradník',prameny:'Strážce studánek',divadla:'Divadelník',samosber:'Sběrač',stromy:'Strážce stromů',lyze:'Lyžař',pamatniky:'Kronikář',hradiste:'Archeolog',herny:'Hravec'};
const RANK=[[1,'Začátečník'],[10,'Výletník'],[20,'Průzkumník'],[30,'Objevitel'],[40,'Cestovatel'],[50,'Mistr výletů'],[60,'Legenda Česka']];
// 60 úrovní: rychlý začátek, pak čím dál větší grind (úroveň 60 ≈ 8 000 bodů, zhruba 600 různých míst)
const LV=Array.from({length:60},(_,i)=>{const n=i+1;return [i?Math.round(25*Math.pow(i,1.5)/5)*5:0,RANK.filter(r=>n>=r[0]).pop()[1]]});
// úrovně dětí: stejné body jako u rodičů, jen z výletů, na kterých dítě bylo (bez turistických známek), dětské tituly
const RANKK=[[1,'Malý výletník'],[10,'Stopař'],[20,'Průzkumník'],[30,'Dobrodruh'],[40,'Objevitel'],[50,'Hrdina výletů'],[60,'Legenda Česka']];
const lvOf=pts=>LV.filter(l=>pts>=l[0]).length-1;
const kidHist=k=>S.hist.filter(h=>kidHas(k,h));
const adHist=n=>S.hist.filter(h=>adHas(n,h));
// otevřené sekce sbírky přežijí překreslení (např. po klepnutí na razítko)
const SBOPEN=new Set();
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('details[data-sk]')){d.open?SBOPEN.add(d.dataset.sk):SBOPEN.delete(d.dataset.sk)}},true);
const sbx=(key,title,meta,body,cls='')=>`<details class="sbx ${cls}" data-sk="${esc(key)}"${SBOPEN.has(key)?' open':''}><summary><span class="sbh"><b>${title}</b><small>${meta}</small></span><span class="sbc" aria-hidden="true">›</span></summary><div class="sbin">${body}</div></details>`;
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
function stats(H=S.hist,withZn=true){
 const vis=[...new Set(H.map(h=>h.p))].filter(id=>byId[id]).map(id=>byId[id]);
 const kr=new Set(vis.map(p=>p.kraj)),ok=new Set(vis.map(p=>p.okres)),zn=withZn?znOwned()+(+S.zncount||0):0;
 // úrovně jsou za skutečné výlety: plné body jen za ověřené (naplánované v appce nebo zapsané na místě), zpětné zápisy a importy jen symbolicky
 const okv=[...new Set(H.filter(h=>h.ok).map(h=>h.p))].filter(id=>byId[id]).map(id=>byId[id]),okn=H.filter(h=>h.ok).length;
 const kv=new Set(okv.map(p=>p.kraj)),ov=new Set(okv.map(p=>p.okres));
 const pts=okv.length*20+(okn-okv.length)*5+(vis.length-okv.length)*4+Math.max(0,H.length-okn-(vis.length-okv.length))*1+kv.size*30+ov.size*15+zn*2;
 return {vis,kr,ok,zn,pts,okv}}
function badge(name,n,t,sub,c){const i=tierOf(n,t),next=t[i+1];return `<button type="button" class="bd" data-bdn="${esc(name)}" data-bdv="${n}" data-bdt="${t.join(',')}" aria-label="${esc(name)}: přehled stupňů"><i class="${i<0?'off':''}" style="background:${i<0?'':TCOL[i]}">${c?ico(c,24):`<b style="font:900 16px Nunito,sans-serif">${i<0?'–':i+1}</b>`}</i><span><b>${esc(name)}</b><small>${i<0?'zatím nic':TIERS[i]} · ${n}${next!=null?' / '+next+' do '+TGEN[i+1]:' · maximum'}${sub?' · '+sub:''}</small></span></button>`}
function renderSb(){
 const st=stats(),li=LV.filter(l=>st.pts>=l[0]).length-1,nx=LV[li+1];
 const FAM=AD().length>1||S.profile.kids.some(k=>k.n),ME=!FAM&&AD()[0];
 const nr=RANK.find(r=>r[0]>li+1);const lvInfo=`${FAM?'Společná úroveň: počítají se všechny výlety a známky dohromady. ':''}${nr?'Titul „'+nr[1]+'“ od úrovně '+nr[0]+'. ':''}Klepnutím na kartu zobrazíte všechny úrovně a kdy jich asi dosáhnete.<br><br>Body: nové místo 20, návrat 5, nový kraj 30, nový okres 15, turistická známka 2. Plné body jen za výlety naplánované v appce (Trasa) nebo zapsané přímo na místě. Místa zapsaná zpětně nebo z importu dávají 4 body, ale na mapě krajů i v odznacích se počítají.`;
 $('#lvl').innerHTML=`<div class="big">${li+1}</div><h2>${FAM?'Společně':ME?esc(ME):LV[li][1]} · úroveň ${li+1} z 60 <button type="button" class="inf" data-infot="Jak se počítá úroveň" data-infoh="${esc(lvInfo)}" aria-label="Nápověda">i</button></h2><div class="sub">${FAM||ME?'<b>'+esc(LV[li][1])+'</b> · ':''}${st.pts.toLocaleString('cs')} bodů${nx?' · do další úrovně '+(nx[0]-st.pts).toLocaleString('cs'):' · maximum'}</div><div class="bar"><i style="width:${nx?Math.round((st.pts-LV[li][0])/(nx[0]-LV[li][0])*100):100}%"></i></div>`;
 $('#kraje').innerHTML=KRAJE.map(([k,c,r])=>{const n=st.vis.filter(p=>p.kraj===k).length,tot=P.filter(p=>p.kraj===k).length,pc=tot?Math.round(n/tot*100):0,al=n?0.25+0.75*pc/100:0;return `<div class="kr" style="grid-column:${c+1};grid-row:${r+1};background:${n?'color-mix(in srgb,#0a7d88 '+Math.round(al*100)+'%,var(--card))':'var(--card)'};color:${al>0.55?'#fff':'var(--ink)'}"><b>${k}</b><span>${mist(n)}${tot?' · '+pc+' %':''}</span></div>`}).join('');
 $('#okresy').textContent=`Kraje ${st.kr.size}/14 · okresy ${st.ok.size}/76. Procenta jsou z míst v databázi appky.`;
 const znP=P.filter(p=>p.zn);
 $('#zn').innerHTML=`<div class="stats" style="margin:0 0 6px"><div><b>${st.zn}</b><span>různých známek${znDup()?' · k tomu '+znDup()+' '+(znDup()===1?'duplikát':znDup()<5?'duplikáty':'duplikátů'):''}</span></div><div><b>${znP.filter(hasZn).length}/${znP.length}</b><span>známkových míst v appce</span></div></div>`+badge('Sběratel známek',st.zn,[25,100,300,800,1500].concat([]),'')+`<p class="sub" style="font-size:13px;margin:8px 0 0">Známky z turisticke-znamky.cz (česká známková místa). Stupně: 25, 100, 300, 800 a 1 500. V „Naplánovat vlastní výlet“ můžete hledat jen místa se známkou, kterou nemáte.</p>`;
 $('#zncount').value=S.zncount||0;
 const cnt=k=>st.vis.filter(p=>p.t.includes(k)).length;
 $('#badges').innerHTML=`<div class="gt">Celkově</div><div class="bg">${badge('Výletů celkem',S.hist.length,[5,25,75,150,300])}${badge('Různých míst',st.vis.length,[10,50,150,400,800])}${badge('Kraj po kraji',st.kr.size,[3,6,9,12,14])}${badge('Okres po okresu',st.ok.size,[8,20,38,57,76])}</div>`+
  Object.entries(CAT).map(([c,[n,sub]])=>{const ks=Object.keys(sub),got=ks.filter(k=>tierOf(cnt(k),thr(k))>=0).length;return sbx('odz-'+c,`<span class="gt" style="--gc:${GCOL[c]};margin:0">${ico(c)}${n}</span>`,`${got} z ${ks.length} odznaků`,`<div class="bg">${Object.entries(sub).map(([k,v])=>badge(BNAME[k]||v,cnt(k),thr(k),BNAME[k]?v:'',c)).join('')}</div>`,'sbsub')}).join('');
 {let got=0,all=0;Object.values(CAT).forEach(([n,sub])=>Object.keys(sub).forEach(k=>{all++;if(tierOf(cnt(k),thr(k))>=0)got++}));$('#sbs-odz').textContent=`${got} z ${all} odznaků za druhy míst`}
 const kids=S.profile.kids.filter(k=>k.n);
 $('#pasy').innerHTML=kids.length?kids.map(k=>{const my=S.pass[k.n]||{};const kv=[...new Set(S.hist.filter(h=>kidHas(k,h)).map(h=>h.p))].filter(id=>byId[id]).map(id=>byId[id]);return sbx('pas-'+k.n,'Pas: '+esc(k.n),kv.length?(kv.length===1?'1 razítko':kv.length<5?kv.length+' razítka':kv.length+' razítek'):'zatím bez razítek',`<div class="pas">${kv.length?`<div class="st">${kv.map((p,i)=>{const c=SUBCAT[p.t[0]],col=GCOL[c];const hh=S.hist.filter(h=>h.p===p.id&&kidHas(k,h)),h0=hh.filter(hKnown).sort((a,b)=>String(a.d).localeCompare(String(b.d)))[0],d=h0&&hDate(h0);const ph=PHC[k.n+'|'+p.id],sm=my[p.id]||0;return `<div class="stw" style="--c:${col};--r:${((i*37)%13)-6}deg"><button type="button" class="stamp${ph?' hasph':''}" data-kid="${esc(k.n)}" data-p="${p.id}" aria-label="${esc(p.n)}: změnit smajlík">${ph?`<img src="${ph}" alt="">`:ico(c,20)}<span class="stt"><b>${esc(p.n.split(/[,(]/)[0])}</b><small>${d||'datum neznámé'}</small></span></button><span class="smi${sm?'':' off'}" aria-hidden="true">${['☺','😀','🙂','😐'][sm]}</span><button type="button" class="camb" data-phk="${esc(k.n)}" data-php="${p.id}" aria-label="${ph?'Fotka místa':'Přidat fotku'}">${lic('foto',16)}</button></div>`}).join('')}</div>`:`<p class="sub">Zatím žádné razítko. Do pasu patří výlety s dětmi od narození dítěte${S.hist.length?'; u starších výletů můžete v Moje místa nastavit, že výlet byl s dětmi':''}.</p>`}</div>`,'sbsub')}).join(''):'<p class="sub">Přidejte děti v profilu a každé dostane svůj pas.</p>';
 $('#sbs-pasy').textContent=kids.length?kids.map(k=>k.n).join(', '):'zatím žádné děti';
 // úrovně dětí: každé dítě zvlášť, seřazené podle bodů
 const kl=kids.map(k=>{const s2=stats(kidHist(k),false),i=lvOf(s2.pts),nx=LV[i+1];return {k,pts:s2.pts,i,pl:s2.vis.length,pc:nx?Math.round((s2.pts-LV[i][0])/(nx[0]-LV[i][0])*100):100,tit:RANKK.filter(r=>i+1>=r[0]).pop()[1]}}).sort((a,b)=>b.pts-a.pts);
 const lead=kl.length>1&&kl[0].pts>kl[1].pts?kl[0].k.n:null;
 // úrovně dospělých: z výletů, kde byli, bez známek (kdo je v profilu sám, má jméno rovnou na hlavní kartě)
 const al=FAM?AD().map(n=>{const s2=stats(adHist(n),false),i=lvOf(s2.pts),nx=LV[i+1];return {n,pts:s2.pts,i,pl:s2.vis.length,pc:nx?Math.round((s2.pts-LV[i][0])/(nx[0]-LV[i][0])*100):100,tit:RANK.filter(r=>i+1>=r[0]).pop()[1]}}).sort((a,b)=>b.pts-a.pts):[];
 const alead=al.length>1&&al[0].pts>al[1].pts?al[0].n:null;
 const adHtml=al.length?`<div class="kidlv">${al.map(o=>`<button type="button" class="klv ad" data-lva="${esc(o.n)}" aria-label="${esc(o.n)}: přehled úrovní"><div class="kbig">${o.i+1}</div><div class="ktx"><b>${esc(o.n)}${o.n===alead?' <span class="klead">vede</span>':''}</b><span>${esc(o.tit)} · ${o.pts.toLocaleString('cs')} b. · ${mist(o.pl)}</span><div class="bar"><i style="width:${o.pc}%"></i></div></div></button>`).join('')}</div>`:'';
 $('#kidlv').innerHTML=adHtml+(kl.length?`<div class="kidlv">${kl.map(o=>`<button type="button" class="klv" data-lvk="${esc(o.k.n)}" aria-label="${esc(o.k.n)}: přehled úrovní"><div class="kbig">${o.i+1}</div><div class="ktx"><b>${esc(o.k.n)}${o.k.n===lead?' <span class="klead">vede</span>':''}</b><span>${esc(o.tit)} · ${o.pts.toLocaleString('cs')} b. · ${mist(o.pl)}</span><div class="bar"><i style="width:${o.pc}%"></i></div></div></button>`).join('')}</div>`:'');
 // souhrny sbalených sekcí
 $('#sbs-mapa').textContent=`Kraje ${st.kr.size}/14 · okresy ${st.ok.size}/76`;
 $('#sbs-zn').textContent=st.zn===1?'1 známka':st.zn>=2&&st.zn<=4?st.zn+' známky':st.zn+' známek';
 document.querySelectorAll('#v-sbirka>details[data-sk]').forEach(d=>d.open=SBOPEN.has(d.dataset.sk));
}
// čísla známek; opakované číslo zůstává (duplikát ve sbírce)
const parseNums=t=>{const out=[];String(t).replace(/(\d{1,5})\s*[-–]\s*(\d{1,5})|(\d{1,5})/g,(m,a,b,c)=>{if(c)out.push(+c);else{a=+a;b=+b;if(b>=a&&b-a<=500)for(let i=a;i<=b;i++)out.push(i)}});return out};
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
 box.addEventListener('click',e=>{const b=e.target.closest('[data-znq]');if(!b)return;znQueue([+b.dataset.znq]);inp.value='';box.hidden=true;inp.focus()});
 inp.addEventListener('blur',()=>setTimeout(()=>box.hidden=true,150))}}
// ruční zadání: nejdřív kontrolní tabulka (místo, kdy, s kým, hodnocení), uloží se až tlačítkem
let ZNP=[];
const znDup=()=>Object.values(S.znd||{}).reduce((a,b)=>a+(+b||0),0);
const znRow=(r,i)=>{const p=r.p&&byId[r.p],KN=S.profile.kids.filter(k=>k.n).map(k=>k.n),mark=$('#znvis').checked;
 return `<div class="znr"><div class="hline"><span class="hn"><b>č. ${r.n} · ${p?esc(p.n):'místo zatím není v datech appky'}</b><small>${r.own?'<b class="zdup">Tuto známku už máte.</b> Uloží se jako další kus (duplikát), výlet se znovu nezapíše.':r.vis?'místo už máte zapsané jako navštívené, uloží se jen známka':p&&mark?'zapíše se i jako navštívené':'uloží se jen číslo známky'}</small></span><button type="button" class="x" data-znx="${i}" aria-label="Odebrat ze seznamu">×</button></div>
 ${p&&mark&&!r.own&&!r.vis?`<div class="hedit"><label><span>Kdy</span>${dateWidget(r.d,r.dy,`data-zi="${i}"`)}</label>
 ${S.profile.kids.length?`<label><span>S kým</span><select class="znw" data-zi="${i}"><option value="fam"${r.w==='fam'?' selected':''}>S dětmi</option><option value="me"${r.w==='me'?' selected':''}>Bez dětí</option></select></label>`:''}
 ${r.w==='fam'&&KN.length>1?`<div class="hkw"><span>Které děti</span><div class="hkids">${KN.map(n=>`<button type="button" class="hkid" data-zk="${i}" data-kn="${esc(n)}" aria-pressed="${!r.kk||r.kk.includes(n)}">${esc(n)}</button>`).join('')}</div></div>`:''}
 ${AD().length>1?`<div class="hkw"><span>${HASK()?'Kdo z dospělých':'Kdo jel'}</span><div class="hkids">${AD().map(n=>`<button type="button" class="hkid ad" data-za="${i}" data-kn="${esc(n)}" aria-pressed="${!r.ka||r.ka.includes(n)}">${esc(n)}</button>`).join('')}</div></div>`:''}
 <label><span>Hodnocení</span><select class="znr5" data-zi="${i}">${[5,4,3,2,1].map(n=>`<option value="${n}"${r.r===n?' selected':''}>${'★'.repeat(n)+'☆'.repeat(5-n)}</option>`).join('')}</select></label></div>`:''}</div>`};
const znDraw=()=>{const box=$('#znres');if(!ZNP.length){box.innerHTML='';return}const ok=ZNP.length;
 box.innerHTML=`<div class="znrev"><p class="sub" style="margin:0 0 6px"><b>Zkontrolujte a doplňte</b>, pak uložte. U starších návštěv stačí vybrat rok.</p>${ZNP.map(znRow).join('')}<div class="row" style="margin-top:10px"><div><button type="button" class="go" style="margin:0" id="znsave"${ok?'':' disabled'}>Uložit ${ok===1?'1 známku':ok>=2&&ok<=4?ok+' známky':ok+' známek'}</button></div><div><button type="button" class="small" id="zncancel">Zrušit</button></div></div></div>`};
const znQueue=ns=>{const Y=YNOW(),fam=S.profile.kids.length&&!ADULT()?'fam':'me';ns.forEach(n=>{const p=P.find(x=>x.znum===n);ZNP.push({n,p:p&&p.id,own:S.znn.includes(n)||ZNP.some(r=>r.n===n),vis:!!(p&&S.hist.some(h=>h.p===p.id)),d:Y+'-07-01',dy:yearOnly(Y)?1:0,...(yearOnly(Y)?{}:{d:iso(new Date())}),w:fam,r:4})});znDraw();const b=$('#znres .znrev');b&&b.scrollIntoView({behavior:'smooth',block:'nearest'})};
$('#znres').addEventListener('change',e=>{const t=e.target,r=ZNP[+t.dataset.zi];if(!r)return;
 if(t.classList.contains('dwy'))Object.assign(r,dwYear(t.value));else if(t.classList.contains('dwd')&&t.value){r.d=t.value;r.dy=0}else if(t.classList.contains('znw'))r.w=t.value;else if(t.classList.contains('znr5'))r.r=+t.value;znDraw()});
$('#znres').addEventListener('click',e=>{const x=e.target.closest('[data-znx]');if(x){ZNP.splice(+x.dataset.znx,1);znDraw();return}
 const k=e.target.closest('[data-zk]');if(k){const r=ZNP[+k.dataset.zk],all=S.profile.kids.filter(q=>q.n).map(q=>q.n),n=k.dataset.kn;let kk=r.kk||all.slice();kk=kk.includes(n)?kk.filter(z=>z!==n):kk.concat(n);if(!kk.length)return;r.kk=kk.length===all.length?undefined:kk;znDraw();return}
 const za=e.target.closest('[data-za]');if(za){const r=ZNP[+za.dataset.za],all=AD(),n=za.dataset.kn;let l=r.ka||all.slice();l=l.includes(n)?l.filter(z=>z!==n):l.concat(n);if(!l.length)return;r.ka=l.length===all.length?undefined:l;znDraw();return}
 if(e.target.closest('#zncancel')){ZNP=[];znDraw();return}
 if(e.target.closest('#znsave')){const mark=$('#znvis').checked;let n=0,v=0;let dd=0;ZNP.forEach(r=>{if(r.own){(S.znd=S.znd||{})[r.n]=(S.znd[r.n]||0)+1;dd++;return}S.znn.push(r.n);n++;if(mark&&r.p&&!r.vis){const h={p:r.p,d:r.d,w:r.w,r:r.r,again:false,de:1};if(r.dy)h.dy=1;if(r.kk)h.kk=r.kk;if(r.ka)h.ka=r.ka;S.hist.push(h);S.wish=S.wish.filter(x=>x!==r.p);v++}});
  ZNP=[];save();renderSb();typeof renderHist==='function'&&renderHist();$('#znres').innerHTML=`<div class="note">Uloženo nových známek: <b>${n}</b>${dd?`, duplikátů: <b>${dd}</b>`:''} (různých ve sbírce ${S.znn.length}${znDup()?', k tomu '+znDup()+' '+(znDup()===1?'duplikát':znDup()<5?'duplikáty':'duplikátů'):''}).${v?` Zapsáno jako navštívené: <b>${v}</b>.`:''}</div>`}});
$('#znadd').onclick=()=>{const ns=parseNums($('#zntxt').value);if(!ns.length)return;znQueue(ns);$('#zntxt').value=''};
$('#znfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;let t=await f.text();if(/\ufffd/.test(t)){t=new TextDecoder('windows-1250').decode(await f.arrayBuffer())}addNums(csvNums(t));e.target.value=''};
$('#zncount').onchange=e=>{S.zncount=Math.max(0,+e.target.value||0);save();renderSb()};
$('#pasy').addEventListener('click',e=>{const c=e.target.closest('.camb');if(c){const p=byId[c.dataset.php];phSheet(c.dataset.phk+'|'+c.dataset.php,p?p.n:'Fotka');return}const b=e.target.closest('.stamp');if(!b)return;const k=b.dataset.kid;S.pass[k]=S.pass[k]||{};S.pass[k][b.dataset.p]=((S.pass[k][b.dataset.p]||0)%3)+1;save();renderSb()});


// přehledy „kdy dosáhnu dalšího stupně / úrovně“ (klepnutí na odznak, na hlavní úroveň nebo na kartu dítěte)
const plural=(n,a,b,c)=>n===1?a:n>=2&&n<=4?b:c;
function bdSheet(name,n,t){const i=tierOf(n,t);
 sheet(name,`<p class="sub" style="margin-top:0">Máte <b>${n}</b>.</p><table class="lvt"><thead><tr><th>Stupeň</th><th>Potřeba</th><th>Zbývá</th></tr></thead><tbody>${t.map((x,j)=>`<tr class="${j<=i?'done':j===i+1?'next':''}"><td><span class="tdot" style="background:${TCOL[j]||TCOL[4]}"></span>${t.length===5?TIERS[j]:(j+1)+'. stupeň'}</td><td>${x}</td><td>${n>=x?'splněno ✓':'ještě '+(x-n)}</td></tr>`).join('')}</tbody></table>`)}
function lvSheet(kid,adn){const H=kid?kidHist(kid):adn?adHist(adn):S.hist,solo=kid||adn,st=stats(H,!solo),i=lvOf(st.pts),R=kid?RANKK:RANK;if(adn)kid={n:adn};
 // tempo: body získané za posledních 12 měsíců (jen výlety s datem)
 const old=H.filter(h=>!hKnown(h)||h.d<ago(365)),gain=st.pts-stats(old,!solo).pts,pm=gain/12;
 const eta=d=>{if(d<=0||pm<=0)return '';const m=d/pm;return m<1?'do měsíce':m<12?'asi za '+Math.round(m)+' '+plural(Math.round(m),'měsíc','měsíce','měsíců'):(y=>y===1?'asi za rok':y%1?'asi za '+y.toLocaleString('cs')+' roku':'asi za '+y+' '+plural(y,'rok','roky','let'))(Math.round(m/12*2)/2)};
 const tit=n=>R.filter(r=>n>=r[0]).pop()[1],isT=n=>R.some(r=>r[0]===n);
 sheet(kid?'Úrovně: '+kid.n:(AD().length>1||S.profile.kids.some(k=>k.n))?'Společné úrovně':AD().length?'Úrovně: '+AD()[0]:'Úrovně cestovatele',`<p class="sub" style="margin-top:0">${kid?esc(kid.n)+' má':'Máte'} <b>${st.pts.toLocaleString('cs')} bodů</b>, úroveň ${i+1}. ${pm>0?'Za poslední rok '+(kid?'přibylo':'přibylo')+' '+Math.round(gain).toLocaleString('cs')+' bodů, odhad času počítá s tímto tempem.':'Odhad času se ukáže, až budou za poslední rok zapsané výlety s datem.'}</p>
 <p class="sub" style="font-size:13px">Body: nové místo 20, návrat 5, nový kraj 30, nový okres 15${kid?'':', turistická známka 2'}. Plné body jen za výlety naplánované v appce nebo zapsané na místě.</p>
 <table class="lvt"><thead><tr><th>Úroveň</th><th>Body</th><th>Zbývá</th></tr></thead><tbody>${LV.map((l,j)=>j<i-1?'':`<tr class="${j<=i?'done':j===i+1?'next':''}${isT(j+1)?' tit':''}"><td><b>${j+1}</b> ${isT(j+1)?'<span class="ttag">'+esc(tit(j+1))+'</span>':''}</td><td>${l[0].toLocaleString('cs')}</td><td>${st.pts>=l[0]?'✓':(l[0]-st.pts).toLocaleString('cs')+(eta(l[0]-st.pts)?'<small>'+eta(l[0]-st.pts)+'</small>':'')}</td></tr>`).join('')}</tbody></table>`)}
document.addEventListener('click',e=>{const b=e.target.closest('#v-sbirka .bd[data-bdt]');if(b){bdSheet(b.dataset.bdn,+b.dataset.bdv,b.dataset.bdt.split(',').map(Number));return}
 const k=e.target.closest('#v-sbirka [data-lvk]');if(k){const kid=S.profile.kids.find(x=>x.n===k.dataset.lvk);if(kid)lvSheet(kid);return}
 const a=e.target.closest('#v-sbirka [data-lva]');if(a){lvSheet(null,a.dataset.lva);return}
 if(e.target.closest('#v-sbirka #lvl'))lvSheet(null)});
