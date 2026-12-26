// Prostěven – profil (kdo jezdí), uložená místa, učení
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// profil

const homeNote=()=>{const pr=S.profile,ob=pr.lls==='obec',ll=pr.ll||ADDR[pr.addr];locBox($('#addrv'),ll,{title:ob||!pr.ll?'Domov: '+pr.addr:'Domov je uložený tady',acc:pr.ll&&!ob?pr.acc:0,z:pr.ll&&!ob?16:14,note:ob||!pr.ll?'Zatím střed obce. Pro přesné časy cesty posuňte špendlík na svůj dům, nebo klepněte na „Nastavit podle polohy“, až budete doma.':'Uloženo jen v tomto telefonu. Špendlík můžete posunout přesně na dům.',onMove:q=>{pr.ll=q;pr.acc=0;pr.lls='pin';save();$('#addr').value='';homeNote();fromNote()}})};
$('#addr').value=S.profile.ll&&S.profile.lls!=='obec'?'':S.profile.addr;$('#addr').placeholder='Začněte psát obec nebo čtvrť…';homeNote();
obecPick($('#addr'),x=>{const pr=S.profile;pr.addr=x.l;pr.ll=x.ll;pr.acc=0;pr.lls='obec';save();homeNote();fromNote()});
$('#homegps').onclick=async()=>{const hv=$('#addrv');if(hv._m){hv._m.remove();hv._m=null}hv.textContent='Zjišťuji polohu…';try{const g=await getGPS();S.profile.ll=[g[0],g[1]];S.profile.acc=g[2];S.profile.lls='gps';save();$('#addr').value='';homeNote()}catch(e){$('#addrv').textContent=e.message}};
// uložená místa: přehledné karty (název + kde to je), úpravy v samostatném okně
const savedWhere=s=>{const ll=s.ll||llOf(s);return s.ll&&!s.ob?whereTxt(ll).split(' · ')[0].replace(/^poblíž /,'u obce ')||'vlastní bod na mapě':(s.a||'')};
function renderSaved(){const SV=$('#saved');SV.innerHTML=S.profile.saved.map((s,i)=>`<button type="button" class="svc" data-sedit="${i}">${lic('pin',20)}<span><b>${esc(s.n||'Bez názvu')}</b><small>${esc(savedWhere(s))}${s.ll&&!s.ob?' · přesně na mapě':''}</small></span><em>Upravit</em></button>`).join('')||'<p class="sub">Zatím žádné.</p>'}
function savedSheet(i){const o=S.profile.saved[i];if(!o)return;const d=document.createElement('div');
 d.innerHTML=`<label class="f" for="svn">Název</label><input type="text" id="svn" value="${esc(o.n)}" placeholder="např. Chata, Práce">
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
function renderKids(){const Y=new Date().getFullYear();$('#kids').innerHTML=(S.profile.kids.length?'<p class="sub" style="font-size:13px;margin:0 0 8px">Rok narození stačí, věk si appka dopočítá sama a každý rok posune. Měsíc je nepovinný.</p>':'')+S.profile.kids.map((k,i)=>`<div class="kid"><input type="text" aria-label="Jméno" data-i="${i}" data-f="n" value="${esc(k.n)}" placeholder="Jméno"><input type="number" aria-label="Rok narození" min="${Y-25}" max="${Y}" data-i="${i}" data-f="y" value="${esc(k.y)}" placeholder="rok"><select aria-label="Měsíc narození" data-i="${i}" data-f="m">${MES.map((x,j)=>`<option value="${j}"${(k.m||0)===j?' selected':''}>${j?x:'–'}</option>`).join('')}</select><button class="x" type="button" data-del="${i}" aria-label="Odebrat">×</button><span class="kage">${k.y?letTxt(kidAge(k)):''}</span></div>`).join('')||'<p class="sub">Nepovinné. S dětmi appka hlídá věk, kočárek a délku chůze a každé dítě dostane svůj pas.</p>';profUI()}
// texty a rozsahy, které záleží na tom, jestli jsou v profilu děti
function profUI(){kidsUI();budFix();const b=$('#budget');b.innerHTML=BUDG().map(([k,v])=>`<option value="${k}">${v}</option>`).join('');b.value=S.profile.budget;$('#budgetl').textContent=HASK()?'Vstupné pro celou rodinu':'Vstupné na osobu';
 const w=$('#walk');w.max=HASK()?15:30;w.value=S.profile.walk;$('#walkv').textContent=S.profile.walk+' km';$('#paceauto').textContent=HASK()?'Zpět podle věku':'Zpět na běžné';if(!HASK())EDW='adults';edwUI();needsDraw()}
const kidsChanged=()=>{whoFix();save();renderKids();drawAsk();paceUI();grpDraw();syUI()};
$('#kids').addEventListener('input',e=>{const t=e.target;if(t.dataset.i==null)return;const k=S.profile.kids[t.dataset.i],f=t.dataset.f,Y=new Date().getFullYear();if(f==='n')k.n=t.value;else{const v=+t.value;if(f==='y'){if(!(v>=Y-25&&v<=Y))return;k.y=v}else k.m=v||0;k.a=kidAge(k);const ag=t.parentNode.querySelector('.kage');if(ag)ag.textContent=letTxt(k.a)}S.fam.t=Date.now();save();if(!S.profile.pace)paceUI()});
$('#kids').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(b){S.profile.kids.splice(+b.dataset.del,1);kidsChanged()}});
$('#addkid').onclick=()=>{const y=new Date().getFullYear()-5;S.profile.kids.push({n:'',y,m:0,a:5});if(S.profile.kids.length===1){S.ask.who='kids';EDW='kids'}kidsChanged()};
renderKids();
// dospělí: jen jména (přejmenování opraví i záznamy výletů)
function renderAds(){const A=S.profile.ad=S.profile.ad||[];$('#ads').innerHTML=A.map((a,i)=>`<div class="kid adr"><input type="text" aria-label="Jméno" data-ai="${i}" value="${esc(a.n)}" placeholder="Jméno nebo přezdívka" maxlength="40"><button class="x" type="button" data-adel="${i}" aria-label="Odebrat">×</button></div>`).join('')}
// přejmenování a odebrání dospělého i v záznamech výletů (používá i průvodce); false = jméno už má někdo jiný
function adRename(i,v){const A=S.profile.ad,a=A[i],o=a.n,n=String(v).trim().slice(0,40);if(n&&A.some((x,j)=>j!==i&&x.n===n))return false;a.n=n;if(o&&n&&o!==n)S.hist.forEach(h=>{if(h.ka)h.ka=h.ka.map(x=>x===o?n:x)});return true}
function adRemove(i){const [a]=S.profile.ad.splice(i,1);S.hist.forEach(h=>{if(h.ka){h.ka=h.ka.filter(x=>x!==a.n);if(!h.ka.length)delete h.ka}})}
$('#ads').addEventListener('change',e=>{const t=e.target;if(t.dataset.ai==null)return;const i=+t.dataset.ai;if(!adRename(i,t.value)){alert('Toto jméno už v seznamu je.');t.value=S.profile.ad[i].n;return}save();try{renderSb()}catch(x){}});
$('#ads').addEventListener('click',e=>{const b=e.target.closest('[data-adel]');if(!b)return;const a=S.profile.ad[+b.dataset.adel];if(a.n&&!confirm('Odebrat „'+a.n+'“? Výlety zůstanou, jen se u nich přestane rozlišovat, jestli jel(a).'))return;adRemove(+b.dataset.adel);save();renderAds();try{renderSb()}catch(x){}});
$('#addad').onclick=()=>{(S.profile.ad=S.profile.ad||[]).push({n:''});save();renderAds();const l=document.querySelectorAll('#ads input');l.length&&l[l.length-1].focus()};
renderAds();
// s kým nejčastěji: skupina s dětmi v profilu = výlety s dětmi, sám = bez dětí
const grpDraw=chips($('#grp'),GRPN,()=>GRP(),k=>{S.profile.grp=k;S.ask.who=k==='party'&&HASK()?'kids':'adults';whoFix();save();drawAsk();profUI()});
const paceUI=()=>{$('#pacev').textContent=S.profile.pace?S.profile.pace+' min na km (vaše)':autoPace()+' min na km ('+(HASK()?'odhad podle věku dětí':'běžné tempo')+')';$('#pace').value=S.profile.pace||autoPace()};
$('#pace').oninput=e=>{S.profile.pace=+e.target.value;save();paceUI()};
$('#paceauto').onclick=()=>{S.profile.pace=null;save();paceUI()};
$('#pacecal').onclick=()=>{const km=parseFloat(String($('#pckm').value).replace(',','.')),mn=+$('#pcmin').value;if(!(km>0&&mn>0)){alert('Zadejte kilometry a minuty.');return}S.profile.pace=Math.max(10,Math.min(45,Math.round(mn/km)));save();paceUI()};
paceUI();
const tfUI=()=>{tfCalc();const L=Object.entries(TF).filter(([k,v])=>v.n).map(([k,v])=>`${TR[k]}: ${v.f>=1.03?'o '+Math.round((v.f-1)*100)+' % déle':v.f<=0.97?'o '+Math.round((1-v.f)*100)+' % rychleji':'stejně'} než základní odhad (${v.n}× zapsáno)`);
 $('#tfv').innerHTML=L.length?'Čas cesty podle vašich výletů: '+L.join('; ')+`. <button class="small" type="button" id="tfreset">Zapomenout</button>`:'Až u výletu klepnete na „Zapsat návštěvu“, můžete doplnit, jak dlouho cesta trvala. Appka pak čas cesty upraví podle vás.'};
$('#tfv').addEventListener('click',e=>{if(e.target.id==='tfreset'){S.hist.forEach(h=>{delete h.tt});save();tfUI()}});
tfUI();
const walk=$('#walk');walk.value=S.profile.walk;const wl=()=>{$('#walkv').textContent=walk.value+' km'};wl();
walk.oninput=()=>{S.profile.walk=+walk.value;wl();save()};
// přepínače učení
{const draw=()=>{const l=S.learn||{};document.querySelectorAll('[data-lrn]').forEach(c=>{const k=c.dataset.lrn;c.checked=k==='all'?l.all!==false:l[k]!==false;if(k!=='all')c.disabled=l.all===false});const ul=$('#lrnsrc');if(ul)ul.classList.toggle('off',l.all===false)};
 document.querySelectorAll('[data-lrn]').forEach(c=>c.addEventListener('change',()=>{S.learn=S.learn||{};S.learn[c.dataset.lrn]=c.checked;save();draw();try{run()}catch(e){}}));draw()}
$('#kidlearn').checked=S.profile.kidLearn!==false;$('#kidlearn').onchange=e=>{S.profile.kidLearn=e.target.checked;save()};
$('#stroller').checked=S.profile.stroller;$('#stroller').onchange=e=>{S.profile.stroller=e.target.checked;S.fam.str=Date.now();save()};
$('#budget').value=S.profile.budget;$('#budget').onchange=e=>{S.profile.budget=+e.target.value;save()};

