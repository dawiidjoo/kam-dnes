// Prostěven – verze, dotazník, průvodce a spuštění appky
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// verze appky (z názvu mezipaměti, kterou nasazení označí zkratkou commitu) – tester ji může nahlásit
(async()=>{try{const el=$('#appver');if(!el||!('caches' in window))return;const k=(await caches.keys()).find(x=>/^kamdnes-(?!tiles|photos)/.test(x));if(!k)return;const v=k.slice(8);let d='';try{const r=await caches.match('app.js',{ignoreSearch:true});const lm=r&&r.headers.get('last-modified');if(lm){const t=new Date(lm);d=' · z '+t.getDate()+'. '+(t.getMonth()+1)+'. '+t.getFullYear()}}catch(_){}el.textContent='Verze appky: '+v+d+'. Novou verzi appka stáhne sama, když ji otevřete s internetem.'}catch(_){}})();
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!window.__rl){window.__rl=1;location.reload()}})}
// dotazník pro testery: odpovědi zůstávají v telefonu, dokud je uživatel sám nepošle
{const DQ=S.dq||(S.dq={});const f=$('#dotf');
 f.querySelectorAll('[data-q]').forEach(el=>{const q=el.dataset.q,multi=el.hasAttribute('data-multi'),o={};el.dataset.opts.split('|').filter(v=>HASK()||v!=='Ať vybere dítě').forEach(v=>o[v]=v);
  chips(el,o,()=>DQ[q]||(multi?[]:''),k=>{if(multi){const L=DQ[q]||(DQ[q]=[]);L.includes(k)?L.splice(L.indexOf(k),1):L.push(k)}else DQ[q]=DQ[q]===k?'':k;save()},multi)});
 $('#dq_txt').value=DQ.txt||'';$('#dq_txt').oninput=e=>{DQ.txt=e.target.value;save()};
 const text=()=>{const L=[['Jak často',DQ.cast],['Výlet díky appce',DQ.vylet],['První tipy',DQ.tipy],['Líbilo se',(DQ.fce||[]).join(', ')],['Zbytečné/matoucí',(DQ.zbytecne||[]).join(', ')],['Chybělo/vadilo',(DQ.txt||'').trim()],['Zaplatil/a bych',DQ.cena]].filter(([,v])=>v);
  if($("#dq_stat").checked){L.push(['Souhrn',`${S.hist.length} zapsaných výletů, úroveň ${curLvl()}, nejčastěji ${GRPN[GRP()].toLowerCase()}`])}
  return 'Prostěven – dotazník\n'+L.map(([k,v])=>k+': '+v).join('\n')};
 $('#dq_send').onclick=()=>{const t=text();$('#dq_out').textContent=t;$('#dq_out').hidden=false;$('#dq_acts').hidden=false;$('#dq_mail').href='mailto:vylet.asistent@email.cz?subject='+encodeURIComponent('Prostěven – dotazník')+'&body='+encodeURIComponent(t);$('#dq_share').hidden=!navigator.share;$('#dq_out').scrollIntoView({block:'nearest'})};
 $('#dq_copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('#dq_copy').textContent='Zkopírováno ✓'}catch(e){$('#dq_copy').textContent='Označte text a zkopírujte ručně'}};
 $('#dq_share').onclick=()=>{navigator.share&&navigator.share({title:'Prostěven – dotazník',text:text()}).catch(()=>{})}}
// úvodní průvodce: projde všechno, co appka potřebuje pro dobré tipy (rodina, odkud, doprava, chůze, potřeby, zájmy, sdílení)
const AGEB={0:'do 2 let',3:'3–5 let',6:'6–9 let',10:'10–14 let',15:'15+'};
const PICKS=Object.values(CAT).flatMap(([,sub])=>Object.keys(sub));
const IMAXT=[[30,'do 30 min'],[45,'do 45 min'],[60,'do 1 h'],[90,'do 1,5 h'],[120,'do 2 h']];
// domov je povinný: bez něj by tipy počítaly od náhodného místa (offline stačí vybrat obec ze seznamu)
const needHome=()=>{const pr=S.profile;return !pr.ll&&(pr.addr===DEF.profile.addr||!(ADDR[pr.addr]||OBCE.some(x=>x.l===pr.addr)))};
let IADN=0;
function intro(i,gate){let m=document.getElementById('intro');if(!m){m=document.createElement('div');m.id='intro';m.className='modal';document.body.appendChild(m)}
 const pr=S.profile,Y=new Date().getFullYear();pr.ad=pr.ad||[];
 const adult=()=>S.ask.who==='adults',ints=()=>adult()?pr.intsA:pr.ints;
 const yOpt=y=>{let o='<option value="">rok narození</option>';for(let k=Y;k>=Y-25;k--)o+=`<option value="${k}"${+y===k?' selected':''}>${k}</option>`;return o};
 const kidRows=()=>pr.kids.map((k,j)=>`<div class="ikid"><input type="text" data-kn="${j}" maxlength="30" placeholder="Jméno nebo přezdívka" value="${esc(k.n||'')}"><select data-ky="${j}">${yOpt(k.y)}</select><button type="button" class="x" data-kdel="${j}" aria-label="Odebrat">×</button></div>`).join('');
 const savedRows=()=>pr.saved.map((x,j)=>`<div class="ikid"><input type="text" data-sn="${j}" maxlength="30" placeholder="Název, třeba Chata" value="${esc(x.n||'')}"><input type="text" data-sa="${j}" placeholder="Obec" value="${esc(x.a||'')}"><button type="button" class="x" data-sdel="${j}" aria-label="Odebrat">×</button></div>`).join('');
 // kolik jmen dospělých nabídnout: sám 1, pár a rodiče 2, parta aspoň 3
 const grpN=()=>pr.grp==='solo'?1:pr.grp==='party'?Math.min(12,Math.max(3,pr.ad.length,IADN)):2;
 if(i===0&&!pr.grp&&S.intro&&(HASK()||pr.ad.length))pr.grp=GRP();
 const steps=[
  ['S kým nejčastěji vyrážíte?','Podle toho appka vybírá místa a ukáže jen to, co se vás týká. Kdykoli to změníte v Nastavení.',
   `<div class="chips" style="justify-content:center;margin-bottom:14px" role="group" aria-label="S kým nejčastěji vyrážíte">${Object.entries(GRPN).map(([k,v])=>`<button type="button" data-grp="${k}" aria-pressed="${pr.grp===k}">${v}</button>`).join('')}</div>
   ${pr.grp?`<div id="iads">${Array.from({length:grpN()},(_,j)=>`<label class="f" for="iad${j}">${j?(pr.grp==='party'?'Kamarád nebo kamarádka':'Partner nebo partnerka')+' <span class="sub">(nepovinné)</span>':'Vaše jméno nebo přezdívka'}</label><input type="text" id="iad${j}" data-iad="${j}" maxlength="40" placeholder="${['Třeba Petr','Třeba Jana'][j]||'Přezdívka stačí'}" value="${esc((pr.ad[j]||{}).n||'')}">`).join('')}</div>
   ${pr.grp==='party'?'<button type="button" class="small" data-iadd style="margin-top:8px">+ Další z party</button>':''}
   ${pr.grp==='kids'?`<label class="f" style="margin-top:14px">Děti</label><div id="ikids">${kidRows()}</div><button type="button" class="small" data-kadd style="margin-top:8px">+ Přidat dítě</button>`:HASK()?`<p class="sub" style="font-size:13px;margin-top:10px">Děti v profilu zůstanou (${esc(pr.kids.map(k=>k.n||'dítě').join(', '))}) a na výlet s nimi se vždy přepnete.</p>`:''}
   <p class="sub" style="font-size:13px;text-align:center;margin-top:12px">Jména zůstávají ve vašem telefonu, dokud nezapnete sdílení.${pr.grp==='kids'?' U dětí stačí přezdívka.':''}</p>`:''}`,
   ()=>!pr.grp?'Vyberte, s kým nejčastěji vyrážíte.':!((pr.ad[0]||{}).n)?'Napište své jméno nebo přezdívku.':pr.grp==='kids'&&!pr.kids.length?'Přidejte aspoň jedno dítě, nebo zvolte jinou možnost.':pr.kids.some(k=>!k.y)?'U každého dítěte vyberte rok narození.':''],
  ['Odkud vyrážíte?','Čas cesty počítáme od domova. Polohu ukládáme jen v tomto telefonu, jiné službě ji předáme, až když v ní otevřete trasu.',
   `<button type="button" class="go" data-igps style="width:100%">${lic('pin',18)} Podle mé polohy</button><p class="sub" style="text-align:center;margin:10px 0 6px">nebo napište obec či čtvrť</p><input type="text" id="iaddr" style="width:100%" placeholder="Třeba Beroun nebo Praha – Chodov" value="${esc((pr.lsOk||pr.ll)&&(pr.lls==='obec'||!pr.ll)?pr.addr:'')}"><p class="sub" id="igpsv" style="text-align:center;font-size:13px">${pr.ll?'Domov je nastavený.':''}</p>
   <details class="mini" style="margin-top:10px"${pr.saved.length?' open':''}><summary>Vyrážíte i odjinud? Chata, práce… <span class="sub">(nepovinné)</span></summary><div id="isaved">${savedRows()}</div><button type="button" class="small" data-sadd style="margin-top:6px">+ Přidat místo</button></details>`,
   ()=>!(pr.lsOk||pr.ll)?'Nastavte domov polohou, nebo napište obec a vyberte ji z nabídky.':''],
  ['Jak jezdíte?','Doprava a délka cesty rozhodují, jestli je tip vůbec dosažitelný.',
   `<label class="f">Nejčastěji jezdíte</label><div class="chips" style="justify-content:center">${Object.entries(TR).map(([k,v])=>`<button type="button" data-tr="${k}" aria-pressed="${S.ask.tr===k}">${v}</button>`).join('')}</div>
   <label class="f">Na cestě tam nejvýš</label><div class="chips" style="justify-content:center">${IMAXT.map(([k,v])=>`<button type="button" data-mt="${k}" aria-pressed="${S.ask.maxt===k}">${v}</button>`).join('')}</div>`,
   ()=>S.ask.maxt==null?'Vyberte, jak dlouho nejvýš chcete být na cestě.':''],
  ['Kolik ujdete?','Počítáme docházku od auta nebo zastávky tam a zpět i okruh na místě.',
   `<label class="f" for="iwalk">Pěšky celkem nejvýš</label><div class="val" id="iwalkv">${pr.walk} km</div><input type="range" id="iwalk" min="1" max="${HASK()?15:30}" step="1" value="${pr.walk}">
   <label class="f">Tempo i s pauzami</label><div class="chips" style="justify-content:center">${(HASK()?[[0,'Podle věku dětí ('+autoPace()+' min/km)'],[25,'Pomalé, 25 min/km'],[18,'Běžné, 18 min/km'],[13,'Svižné, 13 min/km']]:[[25,'Pomalé, 25 min/km'],[18,'Pohodové, 18 min/km'],[0,'Běžné, 15 min/km'],[12,'Svižné, 12 min/km']]).map(([k,v])=>`<button type="button" data-pc="${k}" aria-pressed="${(pr.pace||0)===k}">${v}</button>`).join('')}</div>`,
   ()=>''],
  ['Co potřebujete na místě?','Místa s tím, co potřebujete, dostanou přednost. Místa s vyšším vstupným, než zvolíte, appka nenabídne.',
   `${HASK()?`<label class="check" style="justify-content:center"><input type="checkbox" id="istroller"${pr.stroller?' checked':''}> S kočárkem</label>`:''}
   <label class="f">Zázemí</label><div class="chips" style="justify-content:center">${Object.entries(needOpts()).map(([k,v])=>`<button type="button" data-nd="${k}" aria-pressed="${pr.needs.includes(k)}">${esc(v)}</button>`).join('')}</div>
   <h3 class="ih3">Kolik může stát vstupné ${HASK()?'pro celou rodinu':'na osobu'}?</h3><div class="chips" style="justify-content:center">${BUDG().map(([k,v])=>`<button type="button" data-bud="${k}" aria-pressed="${+pr.budget===k}">${v}</button>`).join('')}</div>`,
   ()=>''],
  ['Co vás baví?','Rozbalte skupiny a vyberte, co vám sedí. Jiné druhy míst appka nenabídne, zájmy kdykoli změníte v Nastavení.',
   `<div class="igrp">${Object.entries(CAT).map(([g,[gn,sub]])=>`<details class="igr"><summary><span class="gt" style="--gc:${GCOL[g]}">${ico(g,20)} ${esc(gn)}</span><small data-gc="${g}"></small></summary><div class="chips">${Object.entries(catOpts(g,ints())).map(([k,v])=>`<button type="button" data-int="${k}" aria-pressed="${ints().includes(k)}">${esc(v)}</button>`).join('')}</div><button type="button" class="linkb" data-gall="${g}">Vybrat celou skupinu</button></details>`).join('')}</div><p class="sub" id="icnt" style="text-align:center;font-size:13px"></p>`,
   ()=>ints().length<3?'Vyberte aspoň tři druhy míst.':''],
  [pr.grp==='solo'?'Chcete výlety s někým sdílet?':'Používá appku i někdo další z vás?','Společné výlety a sbírka se pak samy sdílí mezi telefony, šifrovaně. Není to povinné a nastavíte to i později v Nastavení → Sdílení s blízkými.',
   `<div class="row2"><button type="button" class="small" data-isync>Nastavit sdílení</button></div><p class="sub" style="text-align:center;font-size:13px;margin-top:12px">Hotovo! Po výletu klepněte na „Zapsat návštěvu“ a dejte hvězdičky, tipy se tím zpřesní. Tip: v prohlížeči zvolte „Přidat na plochu“ a appka pojede i offline.</p>`,
   ()=>'']];
 const N=steps.length;
 // délka chůze: poprvé předvyplnit podle nejmladšího dítěte
 if(i===3&&!pr.wkOk){const a=pr.kids.filter(k=>k.y).map(kidAge);if(a.length)pr.walk=WREC(Math.min(...a));else if(pr.walk===DEF.profile.walk)pr.walk=10;pr.wkOk=1;save();return intro(3)}
 if(i<0){m.innerHTML=`<div class="mbox welcome"><img class="wlogo" src="icons/logo-den.svg" alt=""><h2>Vítejte v appce Prostěven</h2><p style="text-align:center">Poradíme, kam dnes vyrazit na výlet. Pro jednoho, pro dva, s dětmi i s partou.</p><ul><li><b>${lic('kompas',22)}</b><span>Tipy podle času, počasí a toho, co vás baví</span></li><li><b>${lic('offline',22)}</b><span>Funguje i bez signálu</span></li><li><b>${lic('soukromi',22)}</b><span>Vaše údaje zůstávají v tomto telefonu, dokud sami nezapnete sdílení nebo neotevřete trasu v jiné službě</span></li></ul><p class="sub" style="text-align:center;font-size:14px">Za dvě minuty appku nastavíte podle sebe: s kým jezdíte, odkud, jak daleko, co potřebujete a co vás baví. Kdykoli to jde změnit.</p><p class="sub" style="text-align:center;font-size:13px">Pokračováním souhlasíte s <a href="soukromi.html#podminky" target="_blank" rel="noopener">podmínkami užívání</a>. Přečtěte si i <a href="soukromi.html" target="_blank" rel="noopener">zásady soukromí</a>.</p><div class="row2" style="margin-top:14px"><button type="button" class="small" data-wlater>Jen se rozhlédnu</button><button type="button" class="go" data-wgo>Nastavit</button></div></div>`;
  m.hidden=false;m.onclick=e=>{if(e.target.closest('[data-wgo]'))intro(0);else if(e.target.closest('[data-wlater]')){S.intro=1;if(!pr.ints.length)pr.ints=[...DEF.profile.ints];if(!pr.intsA.length)pr.intsA=[...INTSA];save();if(needHome())return intro(1,true);m.hidden=true;onbHint()}};return}
 const [h,t,body,check]=steps[i];
 if(gate){m.innerHTML=`<div class="mbox iwiz"><h2>Odkud vyrážíte?</h2><p>Bez toho by appka počítala vzdálenosti od náhodného místa a tipy by neseděly. Stačí obec, ves nebo čtvrť, vyhledá se i bez internetu. Polohu ukládáme jen v tomto telefonu, jiné službě ji předáme, až když v ní otevřete trasu.</p><div class="ibody">${body}</div><p class="ierr" id="ierr" hidden></p><div class="row2" style="margin-top:16px"><button type="button" class="go" data-igate>Pokračovat</button></div></div>`}else{
 m.innerHTML=`<div class="mbox iwiz"><div class="dots2">${steps.map((_,j)=>`<i class="${j===i?'on':j<i?'done':''}"></i>`).join('')}</div><p class="istep">Krok ${i+1} z ${N}</p><h2>${h}</h2><p>${t}</p><div class="ibody">${body}</div><p class="ierr" id="ierr" hidden></p><div class="row2" style="margin-top:16px">${i?'<button type="button" class="small" data-iback>Zpět</button>':'<button type="button" class="small" data-iskip>Později</button>'}${i<N-1?'<button type="button" class="go" data-inext>Další</button>':'<button type="button" class="go" data-idone>Najít výlet</button>'}</div></div>`;}
 const cnt=()=>{const c=m.querySelector('#icnt');if(!c)return;const L=ints();c.textContent=L.length<3?`Vybráno ${L.length}, vyberte aspoň 3`:`Vybráno ${L.length}`;m.querySelectorAll('[data-gc]').forEach(x=>{const n=Object.keys(CAT[x.dataset.gc][1]).filter(k=>L.includes(k)).length;x.textContent=n?n+' vybráno':''})};cnt();
 // jména z průvodce; lidé, na které se průvodce neptá (třeba třetí dospělý), v profilu zůstanou
 const setAd=()=>{const f=[...m.querySelectorAll('[data-iad]')];if(!f.length)return;const old=pr.ad,ns=[...new Set(f.map(x=>x.value.trim().slice(0,40)).filter(Boolean))];pr.ad=ns.map(n=>old.find(a=>a.n===n)||{n}).concat(old.slice(f.length).filter(a=>!ns.includes(a.n)));save();typeof renderAds==='function'&&renderAds()};
 m.querySelectorAll('[data-iad]').forEach(x=>x.addEventListener('change',setAd));
 const wire=()=>{
  m.querySelectorAll('[data-kn]').forEach(x=>x.onchange=()=>{pr.kids[+x.dataset.kn].n=x.value.trim().slice(0,30);save()});
  m.querySelectorAll('[data-ky]').forEach(x=>x.onchange=()=>{const k=pr.kids[+x.dataset.ky];k.y=+x.value||0;k.m=0;k.a=k.y?kidAge(k):'';save()});
  m.querySelectorAll('[data-sn]').forEach(x=>x.onchange=()=>{pr.saved[+x.dataset.sn].n=x.value.trim().slice(0,30);save()});
  m.querySelectorAll('[data-sa]').forEach(x=>{if(!x._op){x._op=1;obecPick(x,o=>{const q=pr.saved[+x.dataset.sa];q.a=o.l;q.ll=o.ll;save()})}})};wire();
 const wl=m.querySelector('#iwalk');if(wl)wl.oninput=()=>{pr.walk=+wl.value;m.querySelector('#iwalkv').textContent=wl.value+' km';save()};
 const st=m.querySelector('#istroller');if(st)st.onchange=()=>{pr.stroller=st.checked;save()};
 const sel=m.querySelector('#iaddr');if(sel)obecPick(sel,x=>{pr.addr=x.l;pr.ll=x.ll;pr.acc=0;pr.lls='obec';pr.lsOk=1;save();const v=m.querySelector('#igpsv');locBox(v,pr.ll,{title:'Domov: '+x.l,z:14,note:'Střed obce. Špendlík můžete posunout na svůj dům.',onMove:q=>{pr.ll=q;pr.lls='pin';save()}});typeof homeNote==='function'&&homeNote()});
 m.hidden=false;m.scrollTop=0;
 const end=()=>{m.hidden=true;S.intro=1;onbHint();if(!pr.ints.length)pr.ints=[...DEF.profile.ints];if(!pr.intsA.length)pr.intsA=[...INTSA];whoFix();save();renderKids();typeof grpDraw==='function'&&grpDraw();typeof renderSaved==='function'&&renderSaved();typeof drawInts==='function'&&drawInts();typeof paceUI==='function'&&paceUI();try{$('#walk').value=pr.walk;$('#stroller').checked=!!pr.stroller;$('#budget').value=pr.budget;drawAsk&&drawAsk()}catch(_){}$('#addr').value=pr.ll&&pr.lls!=='obec'?'':pr.addr;homeNote()};
 const err=t=>{const e=m.querySelector('#ierr');e.textContent=t;e.hidden=!t;if(t)e.scrollIntoView({block:'nearest'})};
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.kadd!=null){pr.kids.push({n:'',y:0,m:0,a:''});save();m.querySelector('#ikids').innerHTML=kidRows();wire();return}
  if(b.dataset.iadd!=null){setAd();IADN=grpN()+1;return intro(0)}
  if(b.dataset.grp){setAd();pr.grp=b.dataset.grp;pr.kids=pr.kids.filter(k=>k.y||k.n);S.ask.who=pr.grp==='kids'?'kids':'adults';if(pr.grp==='kids'&&!pr.kids.length)pr.kids.push({n:'',y:0,m:0,a:''});save();return intro(0)}
  if(b.dataset.kdel!=null){pr.kids.splice(+b.dataset.kdel,1);save();m.querySelector('#ikids').innerHTML=kidRows();wire();return}
  if(b.dataset.sadd!=null){pr.saved.push({n:'',a:'',ll:null});save();m.querySelector('#isaved').innerHTML=savedRows();wire();return}
  if(b.dataset.sdel!=null){pr.saved.splice(+b.dataset.sdel,1);save();m.querySelector('#isaved').innerHTML=savedRows();wire();return}
  if(b.dataset.tr){S.ask.tr=b.dataset.tr;m.querySelectorAll('[data-tr]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();return}
  if(b.dataset.mt){S.ask.maxt=+b.dataset.mt;m.querySelectorAll('[data-mt]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();return}
  if(b.dataset.pc!=null){pr.pace=+b.dataset.pc||0;if(!pr.pace)delete pr.pace;m.querySelectorAll('[data-pc]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();return}
  if(b.dataset.bud!=null){pr.budget=+b.dataset.bud;m.querySelectorAll('[data-bud]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();return}
  if(b.dataset.nd){tog(pr.needs,b.dataset.nd);b.setAttribute('aria-pressed',String(pr.needs.includes(b.dataset.nd)));save();return}
  if(b.dataset.int){const k=b.dataset.int,L=ints(),on=L.includes(k);if(on)L.splice(L.indexOf(k),1);else L.push(k);b.setAttribute('aria-pressed',String(!on));save();cnt();return}
  if(b.dataset.gall){const L=ints(),ks=Object.keys(catOpts(b.dataset.gall,L)),all=ks.every(k=>L.includes(k));ks.forEach(k=>{const j=L.indexOf(k);if(all&&j>=0)L.splice(j,1);else if(!all&&j<0)L.push(k)});b.closest('details').querySelectorAll('[data-int]').forEach(x=>x.setAttribute('aria-pressed',String(L.includes(x.dataset.int))));save();cnt();return}
  if(b.dataset.igps!=null){const v=m.querySelector('#igpsv');if(v._m){v._m.remove();v._m=null}v.textContent='Zjišťuji polohu…';try{const g=await getGPS();pr.ll=[g[0],g[1]];pr.acc=g[2];pr.lls='gps';pr.lsOk=1;save();locBox(v,pr.ll,{title:'Domov nastaven sem',acc:g[2],z:16,note:'Kdyby špendlík neseděl, posuňte ho. Uloženo jen v tomto telefonu.',onMove:q=>{pr.ll=q;pr.acc=0;save()}})}catch(er){v.textContent=er.message}return}
  if(b.dataset.isync!=null){S.onb=1;end();show('nast','rodsync');return}
  if(b.dataset.inext!=null){if(i===0)setAd();const t=check();if(t)return err(t);return intro(i+1)}
  if(b.dataset.iback!=null)return intro(i-1);
  if(b.dataset.iskip!=null){if(needHome())return intro(1,true);end();return}
  if(b.dataset.igate!=null){const t=check();if(t)return err(t);end();return}
  if(b.dataset.idone!=null){S.onb=1;end();show('dnes');history.replaceState(null,'','#');$('#ask')?.requestSubmit?.()}}}
$('#introagain').onclick=()=>intro(0);
// nenápadná připomínka na hlavní stránce, dokud uživatel průvodce nedokončí nebo ji neodmítne
function onbHint(){const h=$('#onbhint');if(h)h.hidden=!!(S.onb||S.onbNo||S.hist.length||!S.intro||S.profile.kids.length||S.profile.grp)}
$('#onbgo').onclick=()=>intro(0);$('#onbno').onclick=()=>{S.onbNo=1;save();onbHint()};onbHint();
if(!S.intro){if(S.hist.length||S.profile.kids.length){S.intro=1;save()}else{S.profile.ints=[];S.profile.intsA=[];setTimeout(()=>intro(-1),400)}}
// i stávající uživatelé bez domova musí domov doplnit, než appku použijí
else if(needHome())setTimeout(()=>intro(1,true),400);
const go=()=>{const [h,g]=location.hash.slice(1).split('/');if(h==='nast'&&g&&document.getElementById('g-'+g)){history.replaceState(null,'','#nast');show('nast');openGrp(g);return}show(['profil','hist','sbirka','data','nast'].includes(h)?h:'dnes')};
mapUI();
window.addEventListener('hashchange',go);
// po spuštění vždy Výlety (ne naposledy otevřená záložka); po návratu do appky po delší době taky, s čerstvými tipy
if(location.hash&&location.hash!=='#')history.replaceState(null,'','#');go();
{let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}if(!hid||Date.now()-hid<15*6e4)return;hid=0;
 document.querySelectorAll('.modal').forEach(m=>m.hidden=true);const sh=$('#sheet');if(sh)sh.hidden=true;
 if(location.hash&&location.hash!=='#')history.replaceState(null,'','#');sclose();show('dnes');scrollTo({top:0});try{run()}catch(e){}})}

// po zahození neuložených změn: otevřít stránku, kam uživatel mířil
{let g=null;try{g=sessionStorage.getItem('kd.go');sessionStorage.removeItem('kd.go')}catch(e){}if(g){setTimeout(()=>{const [v,sg]=g.split('/');if(v==='nast'){show('nast');history.replaceState(null,'','#nast');if(sg)openGrp(sg)}else{show(v);history.replaceState(null,'','#'+v)}},0)}}

// při každém zapnutí appky (nebo po půl hodině v pozadí): odkud dnes vyrážíte? Domov, uložená místa, nebo aktuální poloha
function fromAsk(){if(S.ui&&S.ui.noFromAsk)return;if(!S.intro||needHome()||!$('#intro')?.hidden&&document.getElementById('intro'))return;if(location.hash.length>1)return;
 const o=fromOpts(),cur=S.ask.from;const d=document.createElement('div');
 d.innerHTML=`<div class="fask">${Object.entries(o).filter(([k])=>k!=='gps').map(([k,v])=>`<button type="button" class="srow${k===cur?' on':''}" data-fa="${k}"><span class="si">${lic(k==='home'?'domov':'pin',20)}</span><span class="stx"><b>${esc(v)}</b><span>${esc(k==='home'?(S.profile.ll&&S.profile.lls!=='obec'?whereTxt(S.profile.ll).split(' · ')[0].replace(/^poblíž /,''):S.profile.addr):savedWhere(S.profile.saved[+k.slice(1)]))}</span></span></button>`).join('')}
 <button type="button" class="srow${cur==='gps'?' on':''}" data-fa="gps"><span class="si">${lic('vlajka',20)}</span><span class="stx"><b>Podle aktuální polohy</b><span>zjistí GPS, zůstane jen v telefonu</span></span></button></div>
 <p class="sub" id="faerr" style="color:var(--neg)" hidden></p><p class="sub" style="font-size:13px;margin-top:12px">Místa přidáte v Nastavení → Domov a uložená místa. <button type="button" class="linkb" data-fano>Neptat se při spuštění</button></p>`;
 d.onclick=async e=>{const b=e.target.closest('[data-fa]');if(e.target.closest('[data-fano]')){S.ui=S.ui||{};S.ui.noFromAsk=1;save();shclose();return}if(!b)return;const k=b.dataset.fa;
  if(k==='gps'){b.querySelector('.stx span').textContent='Zjišťuji polohu…';try{const g=await getGPS();S.gps={ll:[g[0],g[1]],acc:g[2],t:Date.now()}}catch(x){const er=d.querySelector('#faerr');er.textContent=x.message+' Vyberte některé z míst výše.';er.hidden=false;b.querySelector('.stx span').textContent='zjistí GPS, zůstane jen v telefonu';return}}
  S.ask.from=k;AWAY=null;save();shclose();drawAsk();try{fromNote()}catch(_){}await run()};
 FASKED=true;sheet('Odkud dnes vyrážíte?',d)}
let FASKED=false;
setTimeout(fromAsk,600);
{let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>18e5&&$('#sheet').hidden)fromAsk()})}
{const c=$('#fromask');c.checked=!(S.ui&&S.ui.noFromAsk);c.onchange=()=>{S.ui=S.ui||{};S.ui.noFromAsk=c.checked?0:1;save()}}
