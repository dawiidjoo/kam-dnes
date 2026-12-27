// Prostěven – synchronizace mezi telefony lidí, kteří jezdí spolu (Firebase Firestore přes REST, anonymní přihlášení).
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// Do Firebase odchází jen balík zašifrovaný v telefonu (AES-GCM, klíč 256 bitů). Klíč je jen v kódu/QR rodiny
// a v telefonech členů, server ho nikdy nedostane. Fotky z pasů se nesynchronizují.
const SYK='kamdnes.sync';
const FB=()=>{const c=window.KAMDNES_CONFIG||{};return c.fbKey&&c.fbProject?{key:c.fbKey,p:c.fbProject}:null};
let SYS=null;try{SYS=JSON.parse(localStorage.getItem(SYK)||'null')}catch(e){SYS=null}
const sySave=()=>{try{SYS?localStorage.setItem(SYK,JSON.stringify(SYS)):localStorage.removeItem(SYK)}catch(e){}};
const b64u=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64u=s=>ub64(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4));
const rid=n=>b64u(crypto.getRandomValues(new Uint8Array(n)));
// kód rodiny: PV1.<id rodiny>.<klíč>; odkaz nese kód za # (ten se na server nikdy neposílá)
const syCode=()=>SYS?'PV1.'+SYS.f+'.'+SYS.k:'';
const syLink=()=>location.origin+location.pathname.replace(/[^/]*$/,'')+'#rodina='+syCode();
const syParse=t=>{const m=String(t||'').trim().match(/PV1\.([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43})/);return m?{f:m[1],k:m[2]}:null};

// přihlášení: anonymní účet Firebase (jen kvůli pravidlům, žádné osobní údaje)
async function fbTok(){const c=FB(),s=SYS;if(s.tk&&s.tx>Date.now()+60e3)return s.tk;let r;
 if(s.rt){r=await fetch('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(c.key),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(s.rt)});
  if(r.ok){const j=await r.json();s.tk=j.id_token;s.rt=j.refresh_token;s.uid=j.user_id;s.tx=Date.now()+(+j.expires_in||3600)*1000;sySave();return s.tk}}
 r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+encodeURIComponent(c.key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
 if(!r.ok)throw new Error('Přihlášení k synchronizaci se nepovedlo ('+r.status+').');const j=await r.json();s.tk=j.idToken;s.rt=j.refreshToken;s.uid=j.localId;s.tx=Date.now()+(+j.expiresIn||3600)*1000;sySave();return s.tk}
const fsUrl=p=>`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(FB().p)}/databases/(default)/documents/${p}`;
async function fsReq(p,o={}){const t=await fbTok();return fetch(fsUrl(p),{...o,headers:{'Content-Type':'application/json',Authorization:'Bearer '+t}})}

// šifrování balíku klíčem rodiny; id rodiny je přidaný údaj, takže balík nejde podstrčit jiné rodině
const syKey=()=>crypto.subtle.importKey('raw',ub64u(SYS.k),'AES-GCM',false,['encrypt','decrypt']);
const gz=async(u,d)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(d?new DecompressionStream('gzip'):new CompressionStream('gzip'))).arrayBuffer());
async function syEnc(obj){let d=TE.encode(JSON.stringify(obj)),z=0;if(window.CompressionStream){d=await gz(d);z=1}
 const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:TE.encode(SYS.f)},await syKey(),d));return JSON.stringify({v:1,z,iv:b64(iv),c:b64(c)})}
async function syDec(s){const j=JSON.parse(s);let d=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(j.iv),additionalData:TE.encode(SYS.f)},await syKey(),ub64(j.c)));if(j.z)d=await gz(d,1);return JSON.parse(TD.decode(d))}
// co se sdílí: stejné jako „Poslat do druhého telefonu“, jen bez fotek
// vlastní seznamy (Na později, Nezajímá) z telefonu neodcházejí, ani časy jejich změn, pokud je uživatel nechce mít společné
const syCut=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>!(k.startsWith('w:')&&!SYL('w')||k.startsWith('i:')&&!SYL('i'))));
const syXp=()=>{const own=new Set([...(SYL('w')?[]:S.wish),...(SYL('i')?[]:S.ign)]),pub=new Set([...S.hist.map(h=>h.p),...(SYL('w')?S.wish:[]),...(SYL('i')?S.ign:[]),...Object.values(S.pass||{}).flatMap(o=>Object.keys(o||{}))]);return Object.fromEntries(Object.entries(S.xp||{}).filter(([k])=>pub.has(k)||!own.has(k)))};
const syData=()=>{syncTrack();return {kamdnes:'merge',v:3,tomb:syCut(S.tomb),lt:syCut(S.lt),hist:S.hist,...(SYL('w')?{wish:S.wish}:{}),...(SYL('i')?{ign:S.ign}:{}),zn:S.zn,znn:S.znn,znd:S.znd||{},zncount:S.zncount,pass:S.pass,xp:syXp(),profile:{ad:S.profile.ad||[],kids:S.profile.kids,saved:S.profile.saved}}};

// smazání tohoto telefonu ze serveru: zašifrovaný záznam i anonymní účet Firebase; true = na serveru nic nezůstalo
let SYB=false,SYX=false;const SYERR='Zašifrovaný záznam na serveru se teď nepodařilo smazat, nejspíš jste offline. Zkuste to raději znovu, až budete online.\n\nPokračovat i tak? Záznam pak na serveru zůstane a bez kódu sdílení ho nepůjde dohledat.';
async function syErase(){const s=SYS;if(!s||!FB())return true;SYX=true;try{
  for(let i=0;SYB&&i<40;i++)await new Promise(r=>setTimeout(r,250));
  if(!s.rt&&!s.tk)return true;// nikdy se nepřihlásil, na serveru nic není
  const p=`families/${s.f}/dev/${s.d}`,r=await fsReq(p,{method:'DELETE'});if(!r.ok&&r.status!==404&&(await fsReq(p)).status!==404)return false;
  const t=await fbTok(),q=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key='+encodeURIComponent(FB().key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:t})});
  if(!q.ok)return false;s.tk=s.rt=s.uid=null;s.tx=0;return true}catch(e){return false}finally{SYX=false}}
const YEAR=365*864e5;
async function syncNow(){const s=SYS;if(!s||!FB()||SYB||SYX||DRAFT)return;if(!navigator.onLine){s.err='offline';syUI();return}SYB=true;syUI();
 try{
  const r=await fsReq(`families/${s.f}/dev?pageSize=50`);if(!r.ok)throw new Error('Čtení se nepovedlo ('+r.status+').');const j=await r.json();let got=0,devs=0,bad=0,mine=false;
  for(const d of j.documents||[]){const id=d.name.split('/').pop();if(id===s.d){mine=true;continue}const F=d.fields||{},t=+((F.t||{}).integerValue||0);
   if(t&&Date.now()-t>YEAR){fsReq(`families/${s.f}/dev/${id}`,{method:'DELETE'}).catch(()=>{});continue}// telefon, který se rok neozval
   devs++;if((s.seen||{})[id]>=t)continue;
   try{const o=await syDec((F.d||{}).stringValue);if(o&&o.kamdnes==='merge'){syncTrack();const q=await syncMerge(o,{w:SYL('w'),i:SYL('i')});got+=q.h+q.hd+q.w+q.i+q.z;(s.seen=s.seen||{})[id]=t}}catch(e){bad++}}
  if(got){save();try{renderHist()}catch(_){}try{renderSb()}catch(_){}try{renderKids();renderAds()}catch(_){}}
  const data=syData(),h=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',TE.encode(JSON.stringify(data)))));
  if(h!==s.h||!mine||Date.now()-(s.pt||0)>YEAR/2){const put=async()=>{await fbTok();return fsReq(`families/${s.f}/dev/${s.d}`,{method:'PATCH',body:JSON.stringify({fields:{d:{stringValue:await syEnc(data)},t:{integerValue:String(Date.now())},v:{integerValue:'1'},u:{stringValue:s.uid}}})})};
   let w=await put();if(w.status===403){s.d=rid(12);w=await put()}// nový anonymní účet = nový záznam telefonu
   if(!w.ok)throw new Error(w.status===400?'Balík je moc velký.':'Uložení se nepovedlo ('+w.status+').');s.h=h;s.pt=Date.now()}
  s.last=Date.now();s.devs=devs;s.got=(s.got||0)+got;s.err=bad?'Data z jednoho telefonu nejdou přečíst. Nemá jiný kód sdílení?':'';
 }catch(e){s.err=e.message||String(e)}finally{SYB=false;sySave();syUI()}}

function syStart(code){const p=code?syParse(code):{f:rid(16),k:rid(32)};if(!p)return false;SYS={f:p.f,k:p.k,d:rid(12)};sySave();syLoop();syncNow();return true}
// výměna kódu: nová rodina s novým klíčem, starý kód přestane pro tento telefon platit (ostatní se připojí novým QR)
async function syRotate(){if(!SYS)return;const o=SYS;try{await fsReq(`families/${o.f}/dev/${o.d}`,{method:'DELETE'})}catch(e){}
 SYS={f:rid(16),k:rid(32),d:rid(12),rt:o.rt,uid:o.uid,tk:o.tk,tx:o.tx,rot:Date.now()};sySave();SYQ=true;syLoop();await syncNow()}
async function syLeave(){if(!SYS)return true;if(!await syErase()&&!confirm(SYERR))return false;SYS=null;sySave();syUI();return true}

// průběžně: po změně (s malým zpožděním), po návratu do appky, po připojení k síti a jednou za pár minut
let SYV=-1,SYT=0;
let SYI=0;const syLoop=()=>{if(SYI||!SYS)return;SYI=setInterval(()=>{if(!SYS){clearInterval(SYI);SYI=0;return}if(document.hidden)return;const now=Date.now();if((VER!==SYV&&now-SYT>15e3)||now-SYT>15*60e3){SYV=VER;SYT=now;syncNow()}},5e3)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SYS&&Date.now()-SYT>30e3){SYT=Date.now();SYV=VER;syncNow()}});
addEventListener('online',()=>{if(SYS){SYT=Date.now();syncNow()}});

// obrazovka Nastavení → Sdílení s blízkými
let SYQ=false;
const ago2=t=>{const m=Math.round((Date.now()-t)/60e3);return m<1?'právě teď':m<60?'před '+m+' min':m<1440?'před '+Math.round(m/60)+' h':dfmt(iso(new Date(t)))};
function syUI(){const b=$('#syb');if(!b)return;const s=SYS;
 if(!FB()){b.innerHTML='<p class="sub">Automatické sdílení se teprve připravuje. Zatím můžete výlety přenést souborem v <button type="button" class="linkb" data-goto="zaloha">Záloha</button>.</p>';return}
 if(!s){b.innerHTML=`<p class="sub" style="margin-top:0">Výlety, sbírka, jména${HASK()?', rok narození dětí':''} a uložená místa (třeba chata) se budou samy sdílet mezi propojenými telefony, kdykoli jsou online. Hodí se pro dvojice i větší partu. Adresa domova, „Na později“ a „Nezajímá“ zůstávají každému svoje. Do internetu odchází jen balík zašifrovaný přímo v telefonu. Bez kódu sdílení ho nikdo nepřečte, ani provozovatel appky. ${HASK()?'Fotky z pasů zůstávají jen v telefonu.':''}</p>
  <button type="button" class="go" data-sy="new" style="width:100%">Založit sdílení</button>
  <h3>Už máte kód z jiného telefonu?</h3><p class="sub" style="font-size:14px">Naskenujte jeho QR kód fotoaparátem, nebo sem vložte kód sdílení. Vaše výlety se spojí s jeho.</p>
  <div class="row"><div><input type="text" id="sycode" placeholder="PV1.…" autocomplete="off" spellcheck="false"></div><div><button type="button" class="small" data-sy="join">Připojit</button></div></div>`;return}
 b.innerHTML=`<div class="note"><b>${SYB?'Synchronizuji…':s.err&&s.err!=='offline'?'Problém se synchronizací':'Propojeno'}</b><br>${s.devs!=null?'Další propojené telefony: '+s.devs+'. ':''}${s.last?'Naposledy '+ago2(s.last)+'.':'Zatím neproběhlo.'}${s.err==='offline'?' Teď jste offline, změny se pošlou po připojení.':s.err?'<br>'+esc(s.err):''}</div>
  <div class="acts" style="margin-top:10px"><button type="button" class="small" data-sy="now">Synchronizovat teď</button><button type="button" class="small" data-sy="qr">${SYQ?'Skrýt kód':'Přidat další telefon'}</button></div>
  ${SYQ?`<div class="syqr"><p class="sub" style="font-size:14px;margin-top:0">Na druhém telefonu naskenujte QR kód fotoaparátem, nebo tam vložte kód do Nastavení → Sdílení s blízkými. <b>Kód je jako klíč od domu:</b> ukazujte ho jen lidem, se kterými chcete výlety sdílet.</p><div id="syqrimg" aria-label="QR kód sdílení"></div><input type="text" readonly value="${esc(syCode())}" id="sycodeout" aria-label="Kód sdílení"><div class="acts"><button type="button" class="small" data-sy="copy">Zkopírovat kód</button>${navigator.share?'<button type="button" class="small" data-sy="share">Poslat odkaz</button>':''}</div></div>`:''}
  <h3>Co mít společné</h3><p class="sub" style="font-size:14px;margin-top:0">Tyto seznamy má každý svoje, takže když jeden něco skryje, ostatním to zůstane. Společné budou, jen když volbu zapnete na všech telefonech, které je mají sdílet.</p>
  <label class="check"><input type="checkbox" data-syl="w"${SYL('w')?' checked':''}> Společný seznam Na později</label>
  <label class="check"><input type="checkbox" data-syl="i"${SYL('i')?' checked':''}> Společné Nezajímá <span class="sub" style="font-size:13px">(hodí se pro vaše dva telefony)</span></label>
  ${s.rot&&Date.now()-s.rot<14*864e5?'<div class="note" style="margin-top:12px"><b>Kód sdílení byl vyměněn.</b> Ostatní telefony musí naskenovat nový QR kód (tlačítko „Přidat další telefon“). Do té doby se s nimi data nesdílejí.</div>':''}
  <h3>Vyměnit kód sdílení</h3><p class="sub" style="font-size:14px">Když ztratíte telefon nebo kód viděl někdo cizí. Vznikne nový klíč, starý přestane platit. Data v telefonech zůstanou, ostatní členové se jen znovu připojí novým QR kódem.</p><button type="button" class="small" data-sy="rot">Vyměnit kód</button>
  <h3>Odpojit tento telefon</h3><p class="sub" style="font-size:14px">Data v telefonu zůstanou, jen se přestanou sdílet. Zašifrovaný záznam tohoto telefonu se smaže ze serveru.</p><button type="button" class="small danger" data-sy="leave">Odpojit</button>`;
 if(SYQ)syQr()}
async function syQr(el=$('#syqrimg')){if(!el)return;if(!window.qrcode){await new Promise((ok,ko)=>{const sc=document.createElement('script');sc.src='vendor/qrcode/qrcode.js';sc.onload=ok;sc.onerror=ko;document.head.appendChild(sc)}).catch(()=>{})}
 if(!window.qrcode){el.textContent='QR kód se nepodařilo vytvořit, použijte kód níže.';return}const q=qrcode(0,'M');q.addData(syLink());q.make();el.innerHTML=q.createSvgTag({cellSize:5,margin:3,scalable:true})}
document.addEventListener('click',async e=>{const b=e.target.closest('#syb [data-sy],#isyb [data-sy]');if(!b)return;const a=b.dataset.sy;
 if(a==='new'){syStart();SYQ=true;syUI();return}
 if(a==='join'){const v=$('#sycode').value;if(!syParse(v)){alert('Kód nevypadá správně. Začíná „PV1.“, zkopírujte ho celý.');return}if(!confirm('Zapnout sdílení? Vaše výlety a sbírka se spojí s ostatními telefony, které kód používají.'))return;syStart(v);return}
 if(a==='now'){SYT=Date.now();syncNow();return}
 if(a==='qr'){SYQ=!SYQ;syUI();return}
 if(a==='copy'){try{await navigator.clipboard.writeText(syCode());b.textContent='Zkopírováno ✓'}catch(_){const i=b.closest('#isyb,#syb').querySelector('input[readonly]');i&&i.select()}return}
 if(a==='share'){navigator.share({title:'Prostěven – společné výlety',text:'Připoj se ke společným výletům v appce Prostěven:',url:syLink()}).catch(()=>{});return}
 if(a==='rot'){if(confirm('Vyměnit kód sdílení? Starý kód přestane platit a ostatní telefony se budou muset znovu připojit novým QR kódem.'))syRotate();return}
 if(a==='leave'){if(confirm('Odpojit tento telefon od sdílení? Data v něm zůstanou.'))syLeave()}});
document.addEventListener('change',e=>{const c=e.target.closest('[data-syl]');if(!c)return;S.syl={...(S.syl||{}),[c.dataset.syl]:c.checked?1:0};if(SYS)SYS.seen={};save();SYT=Date.now();syncNow();toast(c.checked?'Seznam bude společný s telefony, které ho mají zapnutý také.':'Seznam je zase jen váš. Co v něm je, zůstává.')});
// odkaz s kódem rodiny (z QR): nabídnout připojení a kód hned odstranit z adresy
{const m=location.hash.match(/rodina=([^&]+)/);if(m){const p=syParse(decodeURIComponent(m[1]));history.replaceState(null,'',location.pathname+location.search);
 if(p&&FB())setTimeout(()=>{if(SYS&&SYS.f===p.f){show('nast','rodsync');return}if(confirm((SYS?'Tento telefon už sdílí s někým jiným. Přepnout? ':'')+'Zapnout sdílení? Vaše výlety a sbírka se spojí s ostatními telefony, které kód používají.'))syLeave().then(ok=>{if(ok){syStart('PV1.'+p.f+'.'+p.k);show('nast','rodsync')}})},800)}}
syUI();if(SYS){syLoop();setTimeout(()=>{SYT=Date.now();SYV=VER;syncNow()},3000)}
