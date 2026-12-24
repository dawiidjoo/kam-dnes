// Prostěven – verze, dotazník, průvodce a spuštění appky
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// verze appky (z názvu mezipaměti, kterou nasazení označí zkratkou commitu) – tester ji může nahlásit
(async()=>{try{const el=$('#appver');if(!el||!('caches' in window))return;const k=(await caches.keys()).find(x=>/^kamdnes-(?!tiles|photos)/.test(x));if(!k)return;const v=k.slice(8);let d='';try{const r=await caches.match('app.js',{ignoreSearch:true});const lm=r&&r.headers.get('last-modified');if(lm){const t=new Date(lm);d=' · z '+t.getDate()+'. '+(t.getMonth()+1)+'. '+t.getFullYear()}}catch(_){}el.textContent='Verze appky: '+v+d+'. Novou verzi appka stáhne sama, když ji otevřete s internetem.'}catch(_){}})();
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!window.__rl){window.__rl=1;location.reload()}})}
// dotazník pro testery: odpovědi zůstávají v telefonu, dokud je uživatel sám nepošle
{const DQ=S.dq||(S.dq={});const f=$('#dotf');
 f.querySelectorAll('[data-q]').forEach(el=>{const q=el.dataset.q,multi=el.hasAttribute('data-multi'),o={};el.dataset.opts.split('|').forEach(v=>o[v]=v);
  chips(el,o,()=>DQ[q]||(multi?[]:''),k=>{if(multi){const L=DQ[q]||(DQ[q]=[]);L.includes(k)?L.splice(L.indexOf(k),1):L.push(k)}else DQ[q]=DQ[q]===k?'':k;save()},multi)});
 $('#dq_txt').value=DQ.txt||'';$('#dq_txt').oninput=e=>{DQ.txt=e.target.value;save()};
 const text=()=>{const L=[['Jak často',DQ.cast],['Výlet díky appce',DQ.vylet],['První tipy',DQ.tipy],['Líbilo se',(DQ.fce||[]).join(', ')],['Zbytečné/matoucí',(DQ.zbytecne||[]).join(', ')],['Chybělo/vadilo',(DQ.txt||'').trim()],['Zaplatil/a bych',DQ.cena]].filter(([,v])=>v);
  if($("#dq_stat").checked){L.push(['Souhrn',`${S.hist.length} zapsaných výletů, úroveň ${curLvl()}, ${S.profile.kids.length?'s dětmi':'bez dětí'}`])}
  return 'Prostěven – dotazník\n'+L.map(([k,v])=>k+': '+v).join('\n')};
 $('#dq_send').onclick=()=>{const t=text();$('#dq_out').textContent=t;$('#dq_out').hidden=false;$('#dq_acts').hidden=false;$('#dq_mail').href='mailto:vylet.asistent@email.cz?subject='+encodeURIComponent('Prostěven – dotazník')+'&body='+encodeURIComponent(t);$('#dq_share').hidden=!navigator.share;$('#dq_out').scrollIntoView({block:'nearest'})};
 $('#dq_copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('#dq_copy').textContent='Zkopírováno ✓'}catch(e){$('#dq_copy').textContent='Označte text a zkopírujte ručně'}};
 $('#dq_share').onclick=()=>{navigator.share&&navigator.share({title:'Prostěven – dotazník',text:text()}).catch(()=>{})}}
// úvodní nastavení na 30 vteřin: děti, domov, 3 zájmy; zbytek se appka naučí z výletů
const AGEB={0:'do 2 let',3:'3–5 let',6:'6–9 let',10:'10–14 let',15:'15+'};
const PICKS=['hrady','zamky','rozhledny','zoo','hriste','vodopady','jeskyne','science','koupaliste','pohadky','farmy','naucne','skaly','muzea','sladke','dinoparky','pivovary','zeleznice'];
function intro(i){let m=document.getElementById('intro');if(!m){m=document.createElement('div');m.id='intro';m.className='modal';document.body.appendChild(m)}
 const pr=S.profile,N=4,adult=S.ask.who==='adults';
 const ages=new Set(pr.kids.map(k=>{const a=+k.a;return a<3?0:a<6?3:a<10?6:a<15?10:15}));
 const ints=adult?pr.intsA:pr.ints;
 const steps=[
  ['Kdo s vámi jezdí?','Podle věku dětí hlídáme náročnost a délku chůze. Jména a přesný věk můžete doplnit později.',
   `<div class="chips" style="justify-content:center">${Object.entries(AGEB).map(([k,v])=>`<button type="button" data-age="${k}" aria-pressed="${!adult&&ages.has(+k)}">${v}</button>`).join('')}</div><div class="chips" style="justify-content:center;margin-top:10px"><button type="button" data-solo aria-pressed="${adult}">Jezdíme bez dětí</button></div><label class="f" for="iads" style="margin-top:14px">Jména dospělých <span class="sub">(nepovinné)</span></label><input type="text" id="iads" style="width:100%" maxlength="120" placeholder="Třeba Petr, Jana" value="${esc((pr.ad||[]).map(a=>a.n).filter(Boolean).join(', '))}"><p class="sub" style="font-size:13px;margin:4px 0 0">Když zadáte dva a více, u výletu vyberete, kdo jel, a každý má ve Sbírce svou úroveň.</p>`],
  ['Odkud vyrážíte?','Čas cesty počítáme od domova. Poloha zůstává jen v tomto telefonu.',
   `<button type="button" class="go" data-igps style="width:100%">${lic('pin',18)} Podle mé polohy</button><p class="sub" style="text-align:center;margin:10px 0 6px">nebo napište obec či čtvrť</p><input type="text" id="iaddr" style="width:100%" placeholder="Třeba Beroun nebo Praha – Chodov" value="${esc(pr.lls==='obec'||!pr.ll?pr.addr:'')}"><p class="sub" id="igpsv" style="text-align:center;font-size:13px">${pr.ll?'Domov nastaven podle polohy.':''}</p>`],
  ['Co vás baví?','Vyberte aspoň tři věci. Další zájmy se appka naučí z vašich výletů a hodnocení.',
   `<div class="chips" style="justify-content:center">${PICKS.filter(k=>k in SUB).map(k=>`<button type="button" data-int="${k}" aria-pressed="${ints.includes(k)}">${esc(SUB[k])}</button>`).join('')}</div><p class="sub" id="icnt" style="text-align:center;font-size:13px"></p>`],
  ['Hotovo, můžete vyrazit','Po výletu klepněte „Byli jsme tu“ a dejte hvězdičky, tipy se tím zpřesní. Podrobnosti jako WC, kočárek nebo rozpočet najdete v Nastavení. Tip: v prohlížeči zvolte „Přidat na plochu“ a appka pojede i offline.','']];
 if(i<0){m.innerHTML=`<div class="mbox welcome"><img class="wlogo" src="icons/logo-den.svg" alt=""><h2>Vítejte v appce Prostěven</h2><p style="text-align:center">Poradíme, kam dnes vyrazit na výlet, s dětmi i bez nich.</p><ul><li><b>${lic('kompas',22)}</b><span>Tipy podle času, počasí a toho, co vás baví</span></li><li><b>${lic('offline',22)}</b><span>Funguje i bez signálu</span></li><li><b>${lic('soukromi',22)}</b><span>Vaše údaje zůstávají jen v tomto telefonu · <a href="soukromi.html" target="_blank" rel="noopener">zásady</a></span></li></ul><p class="sub" style="text-align:center;font-size:14px">Chcete si appku za půl minuty přizpůsobit? Pár otázek o rodině a zájmech, kdykoli to jde změnit.</p><div class="row2" style="margin-top:14px"><button type="button" class="small" data-wlater>Rozhlédnu se sám</button><button type="button" class="go" data-wgo>Přizpůsobit</button></div></div>`;
  m.hidden=false;m.onclick=e=>{if(e.target.closest('[data-wgo]'))intro(0);else if(e.target.closest('[data-wlater]')){m.hidden=true;S.intro=1;if(!pr.ints.length)pr.ints=[...DEF.profile.ints];save();onbHint()}};return}
 const [h,t,body]=steps[i];
 m.innerHTML=`<div class="mbox"><div class="dots2">${steps.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div><h2>${h}</h2><p>${t}</p>${body}<div class="row2" style="margin-top:16px">${i<N-1?`<button type="button" class="small" data-iskip>${i?'Zpět':'Přeskočit'}</button><button type="button" class="go" data-inext>Další</button>`:`<button type="button" class="small" data-iback>Zpět</button><button type="button" class="go" data-idone>Najít výlet</button>`}</div></div>`;
 const cnt=()=>{const c=m.querySelector('#icnt');if(c){const n=(S.ask.who==='adults'?pr.intsA:pr.ints).filter(k=>PICKS.includes(k)).length;c.textContent=n<3?`Vybráno ${n} z aspoň 3`:`Vybráno ${n}`}};cnt();
 const ia=m.querySelector('#iads');if(ia)ia.addEventListener('change',()=>{const ns=[...new Set(ia.value.split(/[,;]/).map(x=>x.trim().slice(0,40)).filter(Boolean))].slice(0,6);const old=pr.ad||[];pr.ad=ns.map(n=>old.find(a=>a.n===n)||{n});save();typeof renderAds==='function'&&renderAds()});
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
window.addEventListener('hashchange',go);
// po spuštění vždy Výlety (ne naposledy otevřená záložka); po návratu do appky po delší době taky, s čerstvými tipy
if(location.hash&&location.hash!=='#')history.replaceState(null,'','#');go();
{let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}if(!hid||Date.now()-hid<15*6e4)return;hid=0;
 document.querySelectorAll('.modal').forEach(m=>m.hidden=true);const sh=$('#sheet');if(sh)sh.hidden=true;
 if(location.hash&&location.hash!=='#')history.replaceState(null,'','#');sclose();show('dnes');scrollTo({top:0});try{run()}catch(e){}})}
