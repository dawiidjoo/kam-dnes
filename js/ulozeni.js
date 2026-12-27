// Prostěven – ukládání, sledování změn, záloha, sdílení a slučování mezi telefony, fotky v pasu
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// sledování změn pro slučování mezi telefony: každý výlet má kód (id) a čas změny (u), smazání se pamatuje (S.tomb),
// přidání do seznamů, razítka, děti a fotky mají čas změny v S.lt. Při slučování pak vyhraje novější změna.
// „Na později“ (w) a „Nezajímá“ (i) má každý telefon svoje. S.syl = které z nich chce uživatel mít společné s propojenými telefony.
const SYL=k=>!!(S.syl&&S.syl[k]);
function hid(h){let x=2166136261;const t=h.p+'|'+h.d+'|'+(h.src||'');for(let i=0;i<t.length;i++){x^=t.charCodeAt(i);x=Math.imul(x,16777619)}return 'h'+(x>>>0).toString(36)}
let SNAP=null;
function syncState(){const st={h:{},w:new Set(S.wish),i:new Set(S.ign),p:{},k:{}};const seen=new Set();
 S.hist.forEach(h=>{if(!h.id||seen.has(h.id)){let id=hid(h);while(seen.has(id))id+='x';h.id=id}seen.add(h.id);const {u,...r}=h;st.h[h.id]=JSON.stringify(r)});
 for(const[k,v]of Object.entries(S.pass||{}))for(const[p,x]of Object.entries(v||{}))st.p[k+'|'+p]=x;
 S.profile.kids.forEach(k=>{if(k.n)st.k[k.n]=JSON.stringify([k.y,k.m])});return st}
function syncTrack(){S.tomb=S.tomb||{};S.lt=S.lt||{};const now=Date.now(),cur=syncState();if(!SNAP){SNAP=cur;return}
 S.hist.forEach(h=>{if(SNAP.h[h.id]!==cur.h[h.id])h.u=now});for(const id in SNAP.h)if(!(id in cur.h))S.tomb['h:'+id]=now;
 for(const[L,c]of[['w','w'],['i','i']]){cur[c].forEach(x=>{if(!SNAP[c].has(x))S.lt[L+':'+x]=now});SNAP[c].forEach(x=>{if(!cur[c].has(x))S.tomb[L+':'+x]=now})}
 for(const k in cur.p)if(SNAP.p[k]!==cur.p[k])S.lt['p:'+k]=now;for(const k in cur.k)if(SNAP.k[k]!==cur.k[k])S.lt['k:'+k]=now;for(const k in SNAP.k)if(!(k in cur.k))S.tomb['k:'+k]=now;
 SNAP=cur}
// DRAFT: rozpracované změny (nastavení, úprava výletu) se do telefonu zapíšou až po „Uložit“
let DRAFT=null;
let VER=0;const save=()=>{VER++;kidsUI();if(DRAFT){try{dBar()}catch(e){}return}try{xpKeep()}catch(e){}try{syncTrack()}catch(e){}try{lvlCheck&&lvlCheck()}catch(e){}try{localStorage.setItem('kamdnes.app',JSON.stringify(S))}catch(e){}};
try{SNAP=syncState()}catch(e){}

// šifrování zálohy a sdílení heslem (AES-GCM, klíč z hesla přes PBKDF2); bez hesla soubor nikdo nepřečte
const TE=new TextEncoder(),TD=new TextDecoder();
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const kdf=async(pw,salt,it)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},await crypto.subtle.importKey('raw',TE.encode(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function seal(obj,pw){if(!pw)return JSON.stringify(obj);const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=310000;
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await kdf(pw,salt,it),TE.encode(JSON.stringify(obj))));
 return JSON.stringify({kamdnes:'sifra',v:1,it,salt:b64(salt),iv:b64(iv),data:b64(ct)})}
async function unseal(text){const j=JSON.parse(text);if(j.kamdnes!=='sifra')return j;const pw=$('#pw').value;
 if(!pw){alert('Soubor je zašifrovaný. Zadejte heslo do pole „Heslo k souborům“ a vyberte soubor znovu.');throw 'nopw'}
 try{return JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(j.iv)},await kdf(pw,ub64(j.salt),j.it),ub64(j.data))))}catch(e){alert('Heslo nesedí, soubor se nepodařilo otevřít.');throw 'badpw'}}
const pwOk=(ph)=>{const pw=$('#pw').value;if(!pw&&ph){alert('Soubor obsahuje fotky z dětských pasů, proto ho appka uloží jen zašifrovaný. Zadejte heslo (aspoň 6 znaků).');$('#pw').focus();return false}if(!pw)return confirm('Soubor nebude zašifrovaný a kdokoli ho přečte (jména, výlety). Pokračovat bez hesla?');if(pw.length<6){alert('Heslo by mělo mít aspoň 6 znaků.');return false}return true};
$('#bkp').onclick=async()=>{await phLoad();if(!pwOk(Object.keys(PHC).length))return;const pw=$('#pw').value;const b=new Blob([await seal(Object.assign({},S,{fotky:PHC}),pw)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='prosteven-zaloha-'+iso(new Date())+(pw?'-sifrovana':'')+'.json';document.body.appendChild(a);a.click();a.remove();S.bk={t:Date.now(),n:bkN()};save();try{homeRender()}catch(e){}};
// připomínka zálohy: až je o co přijít (5 výletů nebo 20 známek), pak znovu po dalších 10 výletech či 30 známkách;
// kdo sdílí s dalším telefonem, má výlety i tam. „Teď ne“ ji schová na 60 dní
const bkN=()=>S.hist.length+Math.floor((S.znn||[]).length/3);
const bkDue=()=>{const b=S.bk||{},n=bkN();if(b.no&&Date.now()-b.no<60*864e5||typeof SYS!=='undefined'&&SYS&&SYS.devs>0)return false;return b.t?n>=(b.n||0)+10:S.hist.length>=5||(S.znn||[]).length>=20};
// sdílení mezi telefony: sloučí historii, seznamy a sbírku (profil zůstává)
$('#shr').onclick=async()=>{syncTrack();await phLoad();const data={kamdnes:'merge',v:2,tomb:S.tomb,lt:S.lt,fotky:PHC,hist:S.hist,wish:S.wish,ign:S.ign,zn:S.zn,znn:S.znn,znd:S.znd||{},zncount:S.zncount,pass:S.pass,xp:S.xp||{},profile:{ad:S.profile.ad||[],kids:S.profile.kids,saved:S.profile.saved}};
 if(!pwOk(Object.keys(PHC).length))return;const pw=$('#pw').value;const f=new File([await seal(data,pw)],pw?'prosteven-sdileni-sifrovane.json':'prosteven-sdileni.json',{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Prostěven – výlety'});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()};
// sloučení souboru z druhého telefonu: novější změna vyhrává, smazání se přenáší
async function syncMerge(j,own={w:1,i:1}){const T=S.tomb||(S.tomb={}),LT=S.lt||(S.lt={}),jt=j.tomb||{},jl=j.lt||{},r={h:0,hd:0,w:0,i:0,z:0,f:0};xpLoad(j.xp);
 const loc=new Map(S.hist.map(h=>[h.id,h]));
 for(const h0 of j.hist||[]){const h={...h0};if(!h.id)h.id=hid(h);const del=T['h:'+h.id]||0;if(del&&del>=(h.u||0))continue;const l=loc.get(h.id);
  if(!l){S.hist.push(h);loc.set(h.id,h);r.h++}else if((h.u||0)>(l.u||0)){Object.assign(l,h);for(const k of Object.keys(l))if(!(k in h))delete l[k];r.h++}}
 for(const[k,t]of Object.entries(jt)){if(!k.startsWith('h:'))continue;const id=k.slice(2),l=loc.get(id);if(l&&(l.u||0)<t){S.hist.splice(S.hist.indexOf(l),1);loc.delete(id);r.hd++}if(t>(T[k]||0))T[k]=t}
 // společný je seznam, jen když ho druhý telefon poslal a tenhle ho chce (own); jinak zůstává každému svůj
 const lists=[['w','wish'],['i','ign']].filter(([L,f])=>own[L]&&Array.isArray(j[f]));
 for(const[L,f]of lists){const mine=new Set(S[f]),theirs=new Set(j[f]||[]),all=new Set([...mine,...theirs]),out=[];
  all.forEach(x=>{const k=L+':'+x,add=Math.max(mine.has(x)?(LT[k]||1):0,theirs.has(x)?(jl[k]||1):0),del=Math.max(T[k]||0,jt[k]||0);if(add>del){out.push(x);if(!mine.has(x))r[L]++}if(jl[k]>(LT[k]||0))LT[k]=jl[k];if(jt[k]>(T[k]||0))T[k]=jt[k]});
  S[f]=out}
 // z vlastního seznamu nemaže místo jen proto, že tam byl někdo jiný
 if(lists.some(([L])=>L==='w'))S.wish=S.wish.filter(x=>!S.hist.some(h=>h.p===x));
 const uni=(a,b)=>{let n=0;(b||[]).forEach(x=>{if(!a.includes(x)){a.push(x);n++}});return n};r.z=uni(S.zn,j.zn)+uni(S.znn,j.znn);S.zncount=Math.max(+S.zncount||0,+j.zncount||0);S.znd=S.znd||{};for(const[k,v]of Object.entries(j.znd||{}))if((+v||0)>(+S.znd[k]||0))S.znd[k]=+v;
 for(const[kid,v]of Object.entries(j.pass||{}))for(const[p,x]of Object.entries(v||{})){const k='p:'+kid+'|'+p;if(!(S.pass[kid]&&S.pass[kid][p]!=null)||(jl[k]||0)>(LT[k]||0)){(S.pass[kid]=S.pass[kid]||{})[p]=x;if(jl[k])LT[k]=jl[k]}}
 // dospělí: doplnit chybějící jména (nic nemažeme)
 S.profile.ad=S.profile.ad||[];for(const a of (j.profile||{}).ad||[])if(a&&a.n&&!S.profile.ad.some(x=>x.n===a.n))S.profile.ad.push({n:String(a.n).slice(0,40)});
 for(const k of (j.profile||{}).kids||[]){if(!k.n)continue;const kk='k:'+k.n;if((T[kk]||0)>=(jl[kk]||1))continue;const l=S.profile.kids.find(x=>x.n===k.n);if(!l)S.profile.kids.push({...k});else if((jl[kk]||0)>(LT[kk]||0)){l.y=k.y;l.m=k.m;LT[kk]=jl[kk]}}
 for(const[kk,t]of Object.entries(jt))if(kk.startsWith('k:')){const n=kk.slice(2),l=S.profile.kids.find(x=>x.n===n);if(l&&(LT[kk]||0)<t)S.profile.kids.splice(S.profile.kids.indexOf(l),1);if(t>(T[kk]||0))T[kk]=t}
 kidsFix();
 await phLoad();for(const[k,v]of Object.entries(j.fotky||{})){if(typeof v!=='string'||!v.startsWith('data:image/'))continue;const fk='f:'+k;if((T[fk]||0)>=(jl[fk]||1))continue;if(PHC[k]&&(jl[fk]||0)<=(LT[fk]||0))continue;try{await phTx('readwrite',o=>o.put(v,k));PHC[k]=v;if(jl[fk])LT[fk]=jl[fk];r.f++}catch(_){}}
 for(const[fk,t]of Object.entries(jt))if(fk.startsWith('f:')){const k=fk.slice(2);if(PHC[k]&&(LT[fk]||0)<t){try{await phTx('readwrite',o=>o.delete(k))}catch(_){}delete PHC[k]}if(t>(T[fk]||0))T[fk]=t}
 SNAP=syncState();return r}
$('#mrg').onchange=async e=>{const f=e.target.files[0];if(!f)return;let j;try{j=await unseal(await f.text())}catch(x){if(x==='nopw'||x==='badpw'){e.target.value='';return}j=null}
 if(!j||!(j.kamdnes==='merge'||j.hist)){alert('Soubor není ze sdílení appky Prostěven.');return}
 // soubor může být z vlastního telefonu, nebo od někoho jiného: na seznamy se zeptat
 const ls=((j.wish||[]).length||(j.ign||[]).length)&&confirm('Přidat ze souboru i seznamy „Na později“ a „Nezajímá“?\n\nOK = ano, je to můj druhý telefon\nZrušit = ne, soubor je od někoho jiného');
 syncTrack();const r=await syncMerge(j,ls?{w:1,i:1}:{});const nh=r.h,nw=r.w,ni=r.i,nz=r.z,nf=r.f;
 save();e.target.value='';$('#mrgres').innerHTML=`<div class="note"><b>Sloučeno.</b> Výlety: ${nh} nových nebo upravených${r.hd?', '+r.hd+' smazaných':''}, na později: ${nw}, nezajímá: ${ni}, známky: ${nz}${nf?', fotky: '+nf:''}.</div>`;try{renderHist()}catch(_){}try{renderSb()}catch(_){}};
$('#rst').onchange=async e=>{const f=e.target.files[0];if(!f)return;let j;try{j=await unseal(await f.text())}catch(x){e.target.value='';if(x!=='nopw'&&x!=='badpw')alert('Soubor není záloha appky Prostěven.');return}try{if(!j.profile)throw 0;const ft=j.fotky||{};delete j.fotky;S=Object.assign(JSON.parse(JSON.stringify(DEF)),j);save();for(const[k,v]of Object.entries(ft)){if(typeof v==='string'&&v.startsWith('data:image/'))try{await phTx('readwrite',o=>o.put(v,k))}catch(_){}}location.reload()}catch(_){alert('Soubor není záloha z Prostěven.')}};

// fotky v dětském pasu: zmenšené, jen v telefonu (IndexedDB), klíč dítě|místo
const PHC={};let PHDB=null;
const phDb=()=>PHDB||(PHDB=new Promise((ok,ko)=>{try{const r=indexedDB.open('kamdnes-foto',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}}));
const phTx=async(m,f)=>{const db=await phDb();return new Promise((ok,ko)=>{const t=db.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>ko(t.error)})};
const phLoad=async()=>{try{const db=await phDb();await new Promise(ok=>{const c=db.transaction('f').objectStore('f').openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return ok();PHC[x.key]=x.value;x.continue()};c.onerror=()=>ok()})}catch(e){}};
const phShrink=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=480,s=Math.min(1,z/Math.min(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);ok(cv.toDataURL('image/jpeg',.8))};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error('Fotku se nepodařilo načíst.'))};im.src=u});
function phPick(key){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{const d=await phShrink(f);await phTx('readwrite',o=>o.put(d,key));PHC[key]=d;(S.lt=S.lt||{})['f:'+key]=Date.now();save();$('#sheet').hidden=true;renderSb()}catch(e){alert(e.message||'Fotku se nepodařilo uložit.')}};i.click()}
function phSheet(key,name){const d=document.createElement('div');const ph=PHC[key];
 d.innerHTML=ph?`<img class="phbig" src="${ph}" alt=""><p class="sub" style="font-size:13px">Fotka je jen v tomhle telefonu.</p><div class="acts"><button type="button" class="small" data-pn>Vyměnit fotku</button><button type="button" class="small" data-pdel>Smazat fotku</button></div>`:`<p>Přidejte fotku, ať si ${esc(key.split('|')[0]||'dítě')} připomene, jak to tam vypadalo. Fotka se zmenší a zůstane jen v tomhle telefonu.</p><div class="acts"><button type="button" class="small" data-pn>Vybrat fotku</button></div>`;
 d.onclick=async e=>{if(e.target.closest('[data-pn]'))phPick(key);else if(e.target.closest('[data-pdel]')){try{await phTx('readwrite',o=>o.delete(key))}catch(x){}delete PHC[key];(S.tomb=S.tomb||{})['f:'+key]=Date.now();save();$('#sheet').hidden=true;renderSb()}};
 if(!ph){phPick(key);return}sheet(name,d)}
phLoad().then(()=>{if(Object.keys(PHC).length&&$('#pasy')&&$('#pasy').innerHTML)renderSb()});
