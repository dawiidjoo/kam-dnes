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
// úvodní průvodce: projde všechno, co appka potřebuje pro dobré tipy (kdo jezdí, odkud, chůze, potřeby, zájmy, sdílení); doprava a délka cesty se volí při každém zapnutí (fromAsk)
const AGEB={0:'do 2 let',3:'3–5 let',6:'6–9 let',10:'10–14 let',15:'15+'};
const PICKS=Object.values(CAT).flatMap(([,sub])=>Object.keys(sub));
const IMAXT=[[30,'do 30 min'],[45,'do 45 min'],[60,'do 1 h'],[90,'do 1,5 h'],[120,'do 2 h'],[180,'do 3 h'],[null,'Bez limitu']];
// domov je povinný: bez něj by tipy počítaly od náhodného místa (offline stačí vybrat obec ze seznamu)
const needHome=()=>{const pr=S.profile;return !pr.ll&&(pr.addr===DEF.profile.addr||!(ADDR[pr.addr]||OBCE.some(x=>x.l===pr.addr)))};
function intro(i,gate){let m=document.getElementById('intro');if(!m){m=document.createElement('div');m.id='intro';m.className='modal';document.body.appendChild(m)}
 const pr=S.profile,Y=new Date().getFullYear();pr.ad=pr.ad||[];
 const adult=()=>S.ask.who==='adults',ints=()=>adult()?pr.intsA:pr.ints;
 const iOpts=g=>kidless(catOpts(g,ints()),k=>KIDCAT.has(k),ints());
 const yOpt=y=>{let o='<option value="">rok</option>';for(let k=Y;k>=Y-25;k--)o+=`<option value="${k}"${+y===k?' selected':''}>${k}</option>`;return o};
 const mOpt=m=>MES.map((x,j)=>`<option value="${j}"${(m||0)===j?' selected':''}>${x}</option>`).join('');
 const kidRows=()=>pr.kids.map((k,j)=>`<div class="ikid k3"><input type="text" data-kn="${j}" maxlength="30" placeholder="Jméno nebo přezdívka dítěte" aria-label="Jméno nebo přezdívka dítěte" value="${esc(k.n||'')}"><select data-km="${j}" aria-label="Měsíc narození (nepovinný)">${mOpt(k.m)}</select><select data-ky="${j}" aria-label="Rok narození">${yOpt(k.y)}</select><button type="button" class="x" data-kdel="${j}" aria-label="Odebrat">×</button></div>`).join('');
 // první dospělý je vždy uživatel sám, další jen ve skupině
 const adRows=()=>pr.ad.slice(1).map((a,j)=>`<div class="iad"><input type="text" data-iad="${j+1}" maxlength="40" placeholder="Jméno nebo přezdívka" aria-label="Jméno nebo přezdívka dospělého" value="${esc(a.n||'')}"><button type="button" class="x" data-iadel="${j+1}" aria-label="Odebrat">×</button></div>`).join('');
 const q=id=>`<button type="button" class="qhelp" data-ihelp="${id}" aria-expanded="false" aria-label="Nápověda">?</button>`,qt=(id,t)=>`<p class="ihelp" id="${id}" hidden>${t}</p>`;
 if(i===0&&!pr.grp&&S.intro&&(HASK()||pr.ad.length))pr.grp=GRP();
 // dětské otázky jen když uživatel jezdí ve skupině s dítětem; dřív uložené děti samotáři nic nepředvyplní
 const WK=HASK()&&pr.grp!=='solo';
 const kidless=(o,isKid,sel)=>WK?o:Object.fromEntries(Object.entries(o).filter(([k,v])=>!isKid(k,v)||sel.includes(k)));
 const bud=WK||!HASK()?BUDG():[[0,'Nerozhoduje'],[1000,'Do 330 Kč'],[500,'Do 160 Kč'],[-1,'Jen zdarma']];
 const steps=[
  ['S kým nejčastěji vyrážíte?','Podle toho appka vybírá místa a ukáže jen to, co se vás týká. Kdykoli to změníte v Nastavení.',
   `<div class="chips" style="justify-content:center;margin-bottom:14px" role="group" aria-label="S kým nejčastěji vyrážíte">${Object.entries(GRPN).map(([k,v])=>`<button type="button" data-grp="${k}" aria-pressed="${pr.grp===k}">${v}</button>`).join('')}</div>
   ${pr.grp?`<label class="f" for="iad0">Vaše jméno nebo přezdívka</label><input type="text" id="iad0" data-iad="0" maxlength="40" placeholder="Třeba Petr" value="${esc((pr.ad[0]||{}).n||'')}">
   ${pr.grp==='party'?`<label class="f">Další dospělí</label><div id="iads">${adRows()}</div><button type="button" class="small" data-iadd style="margin-top:8px">+ Přidat dospělého</button>
   <div class="fh" style="margin-top:18px"><span class="f">Děti</span>${q('ihk')}</div>${qt('ihk','Měsíc a rok narození slouží jen k tomu, aby appka doporučovala místa a délku chůze vhodné pro věk dítěte. Rok stačí, měsíc je nepovinný. Věk si appka dál počítá sama.')}<div id="ikids">${kidRows()}</div><button type="button" class="small" data-kadd style="margin-top:8px">+ Přidat dítě</button>`:HASK()?`<p class="sub" style="font-size:13px;margin-top:10px">V profilu už máte děti (${esc(pr.kids.map(k=>k.n||'dítě').join(', '))}). Zůstanou tam, průvodce se na ně ale nebude ptát.</p>`:''}
   <p class="sub" style="font-size:13px;text-align:center;margin-top:12px">Jména zůstávají ve vašem telefonu, dokud nezapnete sdílení.${pr.grp==='party'?' Stačí přezdívky.':''}</p>`:''}`,
   ()=>!pr.grp?'Vyberte, s kým nejčastěji vyrážíte.':!((pr.ad[0]||{}).n)?'Napište své jméno nebo přezdívku.':pr.grp==='party'&&pr.kids.some(k=>!k.y)?'U každého dítěte vyberte rok narození.':''],
  ['Odkud vyrážíte na výlety?','Nastavte adresu domova nebo jiného místa, odkud vyrážíte nejčastěji. Počítáme od něj čas cesty.',
   `<div class="fh"><label class="f" for="iaddr">Obec nebo čtvrť</label>${q('ihm')}</div>${qt('ihm','Další oblíbená místa, odkud vyrážíte (chata, práce, u rodičů), přidáte později v Nastavení → Domov a uložená místa. Při zapnutí appky pak vyberete, odkud zrovna jedete.')}<input type="text" id="iaddr" style="width:100%" placeholder="Třeba Beroun nebo Praha – Chodov" value="${esc((pr.lsOk||pr.ll)&&(pr.lls==='obec'||!pr.ll)?pr.addr:'')}"><p class="sub" style="text-align:center;margin:10px 0 6px">nebo</p><button type="button" class="small" data-igps style="width:100%;margin:0">${lic('pin',18)} Podle mé polohy, jsem tam teď</button>
   <p class="sub" style="font-size:14px;margin-top:12px">Po výběru obce se špendlík zabodne do jejího středu. <b>Přesuňte ho na mapě přesně na svůj dům</b>, časy cesty pak budou sedět. Polohu ukládáme jen v tomto telefonu, jiné službě ji předáme, až když v ní otevřete trasu.</p><div class="sub" id="igpsv" style="font-size:13px"></div>`,
   ()=>needHome()&&!pr.lsOk?'Napište obec a vyberte ji z nabídky, nebo použijte svou polohu.':''],
  ['Kolik ujdete?','Počítáme docházku od auta nebo zastávky tam a zpět i okruh na místě.',
   `<label class="f" for="iwalk">Pěšky celkem nejvýš</label><div class="val" id="iwalkv">${pr.walk} km</div><input type="range" id="iwalk" min="1" max="${HASK()?15:30}" step="1" value="${pr.walk}">
   <label class="f">Tempo i s pauzami</label><div class="chips" style="justify-content:center">${(WK?[[0,'Podle věku dětí'],[25,'Pomalé'],[18,'Běžné'],[13,'Svižné']]:[[25,'Pomalé'],[18,'Pohodové'],[0,'Běžné'],[12,'Svižné']]).map(([k,v])=>`<button type="button" data-pc="${k}" aria-pressed="${(pr.pace||0)===k}">${v}</button>`).join('')}</div>`,
   ()=>''],
  ['Co potřebujete na místě?','Místa s tím, co potřebujete, dostanou přednost. U psa a bezbariérového přístupu zatím u většiny míst údaj chybí, karta pak napíše „nevíme“. Místa s vyšším vstupným, než zvolíte, appka nenabídne.',
   `${WK?`<label class="check" style="justify-content:center"><input type="checkbox" id="istroller"${pr.stroller?' checked':''}> S kočárkem</label>`:''}
   <label class="f">Zázemí</label><div class="chips" style="justify-content:center">${Object.entries(kidless(needOpts(),(k,v)=>/Přebalovák|Hřiště/.test(v),pr.needs)).map(([k,v])=>`<button type="button" data-nd="${k}" aria-pressed="${pr.needs.includes(k)}">${esc(v)}</button>`).join('')}</div>
   <h3 class="ih3">Kolik může stát vstupné ${WK?'pro celou rodinu':'na osobu'}?</h3><div class="chips" style="justify-content:center">${bud.map(([k,v])=>`<button type="button" data-bud="${k}" aria-pressed="${+pr.budget===k}">${v}</button>`).join('')}</div>`,
   ()=>''],
  ['Co vás zajímá?','Appka zatím doporučuje všechny druhy míst. Vyberte jen ty, které vás opravdu zajímají, ostatní pak nabízet nebude. Když nevyberete nic, zůstane u všeho.',
   `<div class="igrp">${Object.entries(CAT).map(([g,[gn]])=>`<details class="igr"><summary><span class="gt" style="--gc:${GCOL[g]}">${ico(g,20)} ${esc(gn)}</span><small data-gc="${g}"></small></summary><div class="chips">${Object.entries(iOpts(g)).map(([k,v])=>`<button type="button" data-int="${k}" aria-pressed="${ints().includes(k)}">${esc(v)}</button>`).join('')}</div><button type="button" class="linkb" data-gall="${g}">Vybrat celou skupinu</button></details>`).join('')}</div><p class="sub" id="icnt" style="text-align:center;font-size:13px"></p>`,
   ()=>ints().length&&ints().length<3?'Vyberte aspoň tři druhy míst, nebo žádný.':''],
  [pr.grp==='solo'?'Chcete výlety s někým sdílet?':'Používá appku i někdo další z vás?','Společné výlety a sbírka se pak samy sdílí mezi telefony, šifrovaně. Není to povinné a nastavíte to i později v Nastavení → Sdílení s blízkými.',
   `${FB()?`<div id="isyb"><button type="button" class="small" data-isync style="width:100%;margin:0">${SYS?'Zobrazit QR kód':'Nastavit sdílení'}</button></div>`:''}<p class="ihelp" style="margin-top:14px"><b>Vše, co jste v průvodci vyplnili, je uložené</b> v tomto telefonu.</p><p class="sub" style="font-size:13px">Po výletu klepněte na „Zapsat návštěvu“ a dejte hvězdičky, tipy se tím zpřesní. Tip pošlete kamarádům tlačítkem „Poslat“. V prohlížeči zvolte „Přidat na plochu“ a appka pojede i offline.</p>`,
   ()=>'']];
 const N=steps.length;
 // délka chůze: poprvé předvyplnit podle nejmladšího dítěte
 if(i===2&&!pr.wkOk){const a=pr.kids.filter(k=>k.y).map(kidAge);if(pr.walk===DEF.profile.walk)pr.walk=a.length?WREC(Math.min(...a)):10;pr.wkOk=1;save();return intro(2)}
 if(i<0){m.innerHTML=`<div class="mbox welcome"><img class="wlogo" src="icons/logo-den.svg" alt=""><h2>Vítejte v appce Prostěven</h2><p style="text-align:center">Poradíme, kam dnes vyrazit na výlet. Pro jednoho i pro skupinu, s dětmi i bez nich.</p><ul><li><b>${lic('kompas',22)}</b><span>Tipy podle času, počasí a toho, co vás baví</span></li><li><b>${lic('offline',22)}</b><span>Funguje i bez signálu</span></li><li><b>${lic('soukromi',22)}</b><span>Vaše údaje zůstávají v tomto telefonu, dokud sami nezapnete sdílení nebo neotevřete trasu v jiné službě</span></li></ul><p class="sub" style="text-align:center;font-size:14px">Za dvě minuty appku nastavíte podle sebe: s kým jezdíte, odkud, kolik ujdete a co vás zajímá. Můžete to nechat i na později, do té doby doporučujeme všechny druhy míst.</p><p class="sub" style="text-align:center;font-size:13px">Pokračováním souhlasíte s <a href="soukromi.html#podminky" target="_blank" rel="noopener">podmínkami užívání</a>. Přečtěte si i <a href="soukromi.html" target="_blank" rel="noopener">zásady soukromí</a>.</p><div class="row2" style="margin-top:14px"><button type="button" class="small" data-wlater>Jen se rozhlédnu</button><button type="button" class="go" data-wgo>Nastavit</button></div></div>`;
  m.hidden=false;m.onclick=e=>{if(e.target.closest('[data-wgo]'))intro(0);else if(e.target.closest('[data-wlater]')){S.intro=1;save();if(needHome())return intro(1,true);m.hidden=true;onbHint();fromAsk()}};return}
 const [h,t,body,check]=steps[i];
 if(gate){m.innerHTML=`<div class="mbox iwiz"><h2>Odkud vyrážíte?</h2><p>Bez toho by appka počítala vzdálenosti od náhodného místa a tipy by neseděly. Stačí obec, ves nebo čtvrť, vyhledá se i bez internetu.</p><div class="ibody">${body}</div><p class="ierr" id="ierr" hidden></p><div class="row2" style="margin-top:16px"><button type="button" class="go" data-igate>Pokračovat</button></div></div>`}else{
 m.innerHTML=`<div class="mbox iwiz"><div class="dots2">${steps.map((_,j)=>`<i class="${j===i?'on':j<i?'done':''}"></i>`).join('')}</div><p class="istep">Krok ${i+1} z ${N}</p><h2>${h}</h2><p>${t}</p><div class="ibody">${body}</div><p class="ierr" id="ierr" hidden></p><div class="row2" style="margin-top:16px">${i?'<button type="button" class="small" data-iback>Zpět</button>':'<button type="button" class="small" data-iskip>Později</button>'}${i<N-1?'<button type="button" class="go" data-inext>Další</button>':'<button type="button" class="go" data-idone>Najít výlet</button>'}</div></div>`;}
 const cnt=()=>{const c=m.querySelector('#icnt');if(!c)return;const L=ints();c.textContent=!L.length?'Nic nevybráno, doporučujeme všechno':L.length<3?`Vybráno ${L.length}, vyberte aspoň 3`:`Vybráno ${L.length}`;m.querySelectorAll('[data-gc]').forEach(x=>{const n=Object.keys(CAT[x.dataset.gc][1]).filter(k=>L.includes(k)).length;x.textContent=n?n+' vybráno':''})};cnt();
 // jména: první je uživatel sám; dospělí a děti, na které se průvodce neptá, v profilu zůstanou
 const setAd=()=>{let ok=true;m.querySelectorAll('[data-iad]').forEach(x=>{const j=+x.dataset.iad,v=x.value.trim();if(!pr.ad[j]){if(!v)return;pr.ad[j]={n:''}}if(pr.ad[j].n!==v&&!adRename(j,v)){x.value=pr.ad[j].n;ok=false}});save();if(!ok)err('Toto jméno už v seznamu je.');return ok};
 const wireAd=()=>m.querySelectorAll('[data-iad]').forEach(x=>x.onchange=()=>{err('');setAd()});wireAd();
 const wire=()=>{
  m.querySelectorAll('[data-kn]').forEach(x=>x.onchange=()=>{pr.kids[+x.dataset.kn].n=x.value.trim().slice(0,30);save()});
  m.querySelectorAll('[data-ky]').forEach(x=>x.onchange=()=>{const k=pr.kids[+x.dataset.ky];k.y=+x.value||0;k.a=k.y?kidAge(k):'';save()});
  m.querySelectorAll('[data-km]').forEach(x=>x.onchange=()=>{const k=pr.kids[+x.dataset.km];k.m=+x.value||0;k.a=k.y?kidAge(k):'';save()})};wire();
 const wl=m.querySelector('#iwalk');if(wl)wl.oninput=()=>{pr.walk=+wl.value;m.querySelector('#iwalkv').textContent=wl.value+' km';save()};
 const st=m.querySelector('#istroller');if(st)st.onchange=()=>{pr.stroller=st.checked;save()};
 // karta domova se špendlíkem, který jde posunout; ukáže se i při návratu na krok
 const homeBox=()=>{const v=m.querySelector('#igpsv');if(!v||!pr.ll)return;const ob=pr.lls==='obec';locBox(v,pr.ll,{title:ob?'Domov: '+pr.addr:'Domov je nastavený sem',acc:ob?0:pr.acc,z:ob?14:16,note:ob?'Zatím střed obce. Posuňte špendlík na svůj dům.':'Kdyby špendlík neseděl, posuňte ho.',onMove:q=>{pr.ll=q;pr.acc=0;pr.lls='pin';save();homeBox()}})};
 const sel=m.querySelector('#iaddr');if(sel){obecPick(sel,x=>{pr.addr=x.l;pr.ll=x.ll;pr.acc=0;pr.lls='obec';pr.lsOk=1;save();err('');homeBox();homeNote();m.querySelector('#igpsv').scrollIntoView({block:'nearest',behavior:'smooth'})})}
 m.hidden=false;m.scrollTop=0;homeBox();
 const end=()=>{m.hidden=true;S.intro=1;pr.ad=pr.ad.filter(a=>a.n);whoFix();save();onbHint();renderKids();renderAds();typeof grpDraw==='function'&&grpDraw();typeof renderSaved==='function'&&renderSaved();typeof drawInts==='function'&&drawInts();typeof paceUI==='function'&&paceUI();try{$('#walk').value=pr.walk;$('#stroller').checked=!!pr.stroller;$('#budget').value=pr.budget;drawAsk&&drawAsk()}catch(_){}$('#addr').value=pr.ll&&pr.lls!=='obec'?'':pr.addr;homeNote()};
 const err=t=>{const e=m.querySelector('#ierr');e.textContent=t;e.hidden=!t;if(t)e.scrollIntoView({block:'nearest'})};
 m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ihelp){const h=m.querySelector('#'+b.dataset.ihelp);h.hidden=!h.hidden;b.setAttribute('aria-expanded',String(!h.hidden));return}
  if(b.dataset.kadd!=null){pr.kids.push({n:'',y:0,m:0,a:''});save();m.querySelector('#ikids').innerHTML=kidRows();wire();return}
  if(b.dataset.iadd!=null){if(!setAd())return;if(!pr.ad.length)pr.ad.push({n:''});pr.ad.push({n:''});m.querySelector('#iads').innerHTML=adRows();wireAd();const l=m.querySelectorAll('#iads input');l[l.length-1].focus();return}
  if(b.dataset.iadel!=null){setAd();const j=+b.dataset.iadel,a=pr.ad[j];if(a&&a.n&&S.hist.length&&!confirm('Odebrat „'+a.n+'“? Výlety zůstanou, jen se u nich přestane rozlišovat, jestli jel(a).'))return;adRemove(j);save();m.querySelector('#iads').innerHTML=adRows();wireAd();return}
  if(b.dataset.grp){setAd();pr.grp=b.dataset.grp;pr.kids=pr.kids.filter(k=>k.y||k.n);S.ask.who=pr.grp==='party'&&HASK()?'kids':'adults';save();return intro(0)}
  if(b.dataset.kdel!=null){pr.kids.splice(+b.dataset.kdel,1);save();m.querySelector('#ikids').innerHTML=kidRows();wire();return}
  if(b.dataset.pc!=null){pr.pace=+b.dataset.pc||0;if(!pr.pace)delete pr.pace;m.querySelectorAll('[data-pc]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();return}
  if(b.dataset.bud!=null){pr.budget=+b.dataset.bud;m.querySelectorAll('[data-bud]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();return}
  if(b.dataset.nd){tog(pr.needs,b.dataset.nd);b.setAttribute('aria-pressed',String(pr.needs.includes(b.dataset.nd)));save();return}
  if(b.dataset.int){const k=b.dataset.int,L=ints(),on=L.includes(k);if(on)L.splice(L.indexOf(k),1);else L.push(k);b.setAttribute('aria-pressed',String(!on));save();cnt();return}
  if(b.dataset.gall){const L=ints(),ks=Object.keys(iOpts(b.dataset.gall)),all=ks.every(k=>L.includes(k));ks.forEach(k=>{const j=L.indexOf(k);if(all&&j>=0)L.splice(j,1);else if(!all&&j<0)L.push(k)});b.closest('details').querySelectorAll('[data-int]').forEach(x=>x.setAttribute('aria-pressed',String(L.includes(x.dataset.int))));save();cnt();return}
  if(b.dataset.igps!=null){const v=m.querySelector('#igpsv');if(v._m){v._m.remove();v._m=null}v.textContent='Zjišťuji polohu…';try{const g=await getGPS();pr.ll=[g[0],g[1]];pr.acc=g[2];pr.lls='gps';pr.lsOk=1;save();if(sel)sel.value='';err('');homeBox()}catch(er){v.textContent=er.message}return}
  if(b.dataset.isync!=null){// QR kód rovnou v průvodci, bez odchodu do Nastavení
   if(!SYS)syStart();m.querySelector('#isyb').innerHTML=`<p class="sub" style="font-size:14px;margin-top:0"><b>Sdílení je zapnuté.</b> Naskenujte QR kód fotoaparátem druhého telefonu. Sdílí se výlety, sbírka, jména${HASK()?', narození dětí':''} a uložená místa. Adresa domova a seznamy „Na později“ a „Nezajímá“ zůstávají každému svoje.</p><div id="isyqr" aria-label="QR kód sdílení"></div><input type="text" readonly value="${esc(syCode())}" aria-label="Kód sdílení"><div class="acts" style="margin-top:8px"><button type="button" class="small" data-sy="copy">Zkopírovat kód</button>${navigator.share?'<button type="button" class="small" data-sy="share">Poslat odkaz</button>':''}</div><p class="sub" style="font-size:13px">Kód je jako klíč od domu, ukazujte ho jen lidem, se kterými chcete výlety sdílet. Najdete ho i v Nastavení → Sdílení s blízkými, kde sdílení také vypnete.</p>`;
   await syQr(m.querySelector('#isyqr'));return}
  if(b.dataset.inext!=null){if(i===0){if(!setAd())return;if(pr.grp==='party'){pr.ad=pr.ad.filter((a,j)=>!j||a.n);pr.kids=pr.kids.filter(k=>k.y||k.n);S.ask.who=HASK()?'kids':'adults';save();m.querySelector('#iads').innerHTML=adRows();m.querySelector('#ikids').innerHTML=kidRows();wireAd();wire()}}const t=check();if(t)return err(t);return intro(i+1)}
  if(b.dataset.iback!=null)return intro(i-1);
  if(b.dataset.iskip!=null){if(needHome())return intro(1,true);end();fromAsk();return}
  if(b.dataset.igate!=null){const t=check();if(t)return err(t);end();run();fromAsk();return}
  if(b.dataset.idone!=null){S.onb=1;recAsk();end();show('dnes');history.replaceState(null,'','#');run();fromAsk(true)}}}
$('#introagain').onclick=()=>intro(0);
// nenápadná připomínka na hlavní stránce, dokud uživatel průvodce nedokončí nebo ji neodmítne
function onbHint(){const h=$('#onbhint');if(h)h.hidden=!!(S.onb||S.onbNo||S.hist.length||!S.intro||S.profile.kids.length||S.profile.grp)}
$('#onbgo').onclick=()=>intro(0);$('#onbno').onclick=()=>{S.onbNo=1;save();onbHint()};onbHint();
// tip poslaný kamarádem se ukáže jako první; úvod nebo dotaz na domov přijde až po zavření karty
const afterTip=f=>{if(!window.KD_MISTO)return setTimeout(f,400);const id=window.KD_MISTO;
 openShared(id).then(()=>{const m=$('#sheet');if(m.hidden)return f();const o=new MutationObserver(()=>{if(m.hidden){o.disconnect();f()}});o.observe(m,{attributes:true,attributeFilter:['hidden']})})};
if(!S.intro){if(S.hist.length||S.profile.kids.length){S.intro=1;save()}else afterTip(()=>intro(-1))}
// i stávající uživatelé bez domova musí domov doplnit, než appku použijí
else if(needHome())afterTip(()=>intro(1,true));
else if(window.KD_MISTO)setTimeout(()=>openShared(window.KD_MISTO),600);
const go=()=>{const [h,g]=location.hash.slice(1).split('/');if(h==='nast'&&g&&document.getElementById('g-'+g)){history.replaceState(null,'','#nast');show('nast');openGrp(g);return}show(['profil','hist','sbirka','data','nast'].includes(h)?h:'dnes')};
fbar();
window.addEventListener('hashchange',()=>{const m=location.hash.match(/^#misto=([^&]+)/);if(m){history.replaceState(null,'','#');openShared(decodeURIComponent(m[1]));return}go()});
// po spuštění vždy Výlety (ne naposledy otevřená záložka); po návratu do appky po delší době taky, s čerstvými tipy
if(location.hash&&location.hash!=='#')history.replaceState(null,'','#');go();
{let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}if(!hid||Date.now()-hid<15*6e4)return;hid=0;
 document.querySelectorAll('.modal:not(#intro)').forEach(m=>m.hidden=true);const sh=$('#sheet');if(sh)sh.hidden=true;
 if(location.hash&&location.hash!=='#')history.replaceState(null,'','#');sclose();show('dnes');scrollTo({top:0});try{run()}catch(e){}})}

// po zahození neuložených změn: otevřít stránku, kam uživatel mířil
{let g=null;try{g=sessionStorage.getItem('kd.go');sessionStorage.removeItem('kd.go')}catch(e){}if(g){setTimeout(()=>{const [v,sg]=g.split('/');if(v==='nast'){show('nast');history.replaceState(null,'','#nast');if(sg)openGrp(sg)}else{show(v);history.replaceState(null,'','#'+v)}},0)}}

// při každém zapnutí appky (nebo po půl hodině v pozadí): odkud, jak a jak daleko dnes. Naposledy zvolené je předvybrané,
// takže beze změny stačí jedno klepnutí; force = hned po průvodci, i když je otázka vypnutá
function fromAsk(force){if(!force&&window.KD_MISTO){window.KD_MISTO=null;return}if(!force&&S.ui&&S.ui.noFromAsk)return;if(!S.intro||needHome()||document.getElementById('intro')&&!$('#intro').hidden)return;if(location.hash.length>1)return;
 const o=fromOpts();let k0=o[S.ask.from]?S.ask.from:'home',tr=S.ask.tr,mt=S.ask.maxt,busy=false;const d=document.createElement('div');
 const mts=IMAXT.some(([k])=>k===mt)?IMAXT:[[mt,'do '+fmt(mt)],...IMAXT];
 d.innerHTML=`<label class="f" style="margin-top:0">Odkud</label><div class="fask">${Object.entries(o).filter(([k])=>k!=='gps').map(([k,v])=>`<button type="button" class="srow" data-fa="${k}"><span class="si">${lic(k==='home'?'domov':'pin',20)}</span><span class="stx"><b>${esc(v)}</b><span>${esc(k==='home'?(S.profile.ll&&S.profile.lls!=='obec'?whereTxt(S.profile.ll).split(' · ')[0].replace(/^poblíž /,''):S.profile.addr):k==='ob'?'střed obce':savedWhere(S.profile.saved[+k.slice(1)]))}</span></span></button>`).join('')}
 <button type="button" class="srow" data-fa="gps"><span class="si">${lic('vlajka',20)}</span><span class="stx"><b>Podle aktuální polohy</b><span>zjistí GPS, zůstane jen v telefonu</span></span></button></div>
 ${HASK()||whoAll().length>1?`<label class="f">Kdo jede${infB('Kdo jede',WHOH)}</label><div class="fask"><button type="button" class="srow" data-fwho aria-expanded="false"><span class="si">${lic('rodina',20)}</span><span class="stx"><b id="fwt">${esc(whoTxt())}</b><span id="fws">${esc(whoSub())}</span></span><span class="fwc">Změnit</span></button></div><div class="whoui" hidden></div>`:''}
 <label class="f">Od kdy do kdy${infB('Čas',WINH)}</label><div class="winui"></div>
 <label class="f">Jak pojedete</label><div class="chips">${Object.entries(TR).map(([k,v])=>`<button type="button" data-ftr="${k}">${v}</button>`).join('')}</div>
 <label class="f">Na cestě tam nejvýš${infB('Nejdéle na cestu tam','Jak dlouho chcete nejvýš jet jedním směrem. Vzdálenější místa se neukážou. Časy cesty jsou odhad.')}</label><div class="chips">${mts.map(([k,v])=>`<button type="button" data-fmt="${k}">${v}</button>`).join('')}</div>
 <p class="sub" id="faerr" style="color:var(--neg)" hidden></p><button type="button" class="go" data-fgo style="margin-top:18px">Ukázat tipy</button>
 <p class="sub" style="font-size:13px;margin-top:12px">Další místa přidáte v Nastavení → Domov a uložená místa. <button type="button" class="linkb" data-fano>Neptat se při spuštění</button></p>`;
 const draw=()=>{d.querySelectorAll('[data-fa]').forEach(b=>{b.classList.toggle('on',b.dataset.fa===k0);b.setAttribute('aria-pressed',String(b.dataset.fa===k0))});d.querySelectorAll('[data-ftr]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ftr===tr)));d.querySelectorAll('[data-fmt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fmt===String(mt))))};draw();
 d.onclick=async e=>{const b=e.target.closest('button');if(!b||busy)return;const er=d.querySelector('#faerr');
  if(b.dataset.fwho!=null){const u=d.querySelector('.whoui');u.hidden=!u.hidden;b.querySelector('.fwc').textContent=u.hidden?'Změnit':'Hotovo';b.setAttribute('aria-expanded',String(!u.hidden));return}
  if(b.dataset.wk||b.dataset.wq){setTimeout(()=>{const f=d.querySelector('#fwt');if(f){f.textContent=whoTxt();d.querySelector('#fws').textContent=whoSub()}});return}
  if(b.dataset.fano!=null){S.ui=S.ui||{};S.ui.noFromAsk=1;$('#fromask').checked=false;save();shclose();return}
  if(b.dataset.fa){k0=b.dataset.fa;er.hidden=true;return draw()}
  if(b.dataset.ftr){tr=b.dataset.ftr;return draw()}
  if(b.dataset.fmt){mt=b.dataset.fmt==='null'?null:+b.dataset.fmt;return draw()}
  if(b.dataset.fgo==null)return;
  if(k0==='gps'&&!(S.gps&&Date.now()-(S.gps.t||0)<6e5)){busy=true;b.textContent='Zjišťuji polohu…';try{const g=await getGPS();S.gps={ll:[g[0],g[1]],acc:g[2],t:Date.now()}}catch(x){er.textContent=x.message+' Vyberte některé z míst výše.';er.hidden=false;return}finally{busy=false;b.textContent='Ukázat tipy'}}
  S.ask.from=k0;S.ask.tr=tr;S.ask.maxt=mt;AWAY=null;save();shclose();drawAsk();try{fromNote()}catch(_){}await run()};
 FASKED=true;sheet('Jak dnes vyrazíte?',d);winFix();drawWin();drawWho()}
let FASKED=false;
setTimeout(fromAsk,600);
{let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>18e5&&$('#sheet').hidden)fromAsk()})}
{const c=$('#fromask');c.checked=!(S.ui&&S.ui.noFromAsk);c.onchange=()=>{S.ui=S.ui||{};S.ui.noFromAsk=c.checked?0:1;save()}}
