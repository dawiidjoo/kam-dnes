// Prostěven – počítadlo návštěv (GoatCounter): bez cookies, bez cizího skriptu a bez údajů z appky.
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
// Bez kódu v config.js (gcCode) se nic nenačítá ani neodesílá. Posílá se jen: pevná cesta „/“, web, odkud člověk přišel
// (bez konkrétní stránky), a označení odkazu utm_campaign/utm_source. Část adresy za # (kód sdílení) se nečte vůbec.
const CNTKEY='kamdnes.pocitadlo'; // jen v tomto zařízení: '0' = nepočítat, '1' = o počítadle ví
const cntGet=()=>{try{return localStorage.getItem(CNTKEY)}catch(e){return null}},cntSet=v=>{try{localStorage.setItem(CNTKEY,v)}catch(e){}};
const cntCode=()=>{const c=String((window.KAMDNES_CONFIG||{}).gcCode||'');return /^[a-z0-9-]{1,63}$/i.test(c)&&/^(www\.)?prosteven\.cz$/.test(location.hostname)?c:''};
// prohlížeč s vypnutým sledováním (Do Not Track, Global Privacy Control) se nepočítá
const cntOff=()=>cntGet()==='0'||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
function cntUrl(code){const q=new URLSearchParams(location.search),u=['utm_campaign','utm_source'].map(k=>[k,q.get(k)||'']).filter(([,v])=>/^[a-z0-9_-]{1,40}$/i.test(v)).map(([k,v])=>k+'='+v).join('&');
 const m=String(document.referrer).match(/^(https?|android-app):\/\/([a-z0-9.-]+)/i),r=m&&m[2]!==location.hostname?m[1]+'://'+m[2]:'';
 return 'https://'+code+'.goatcounter.com/count?p=%2F'+(r?'&r='+encodeURIComponent(r):'')+(u?'&q='+encodeURIComponent('?'+u):'')+'&rnd='+Math.random().toString(36).slice(2,7)}
function cntHit(){const c=cntCode();if(!c||cntOff()||navigator.onLine===false)return;
 try{fetch(cntUrl(c),{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{})}catch(e){}}
// kdo appku používal už dřív, dostane nejdřív oznámení a počítá se až od dalšího otevření; nový člověk má počítadlo popsané v zásadách
if(cntCode()){const seen=cntGet();
 if(seen==null&&S.intro){const n=document.createElement('div');n.className='fam';n.id='cntnote';
  n.innerHTML=`${lic('stit',20)}<div><p><b>Nově počítáme otevření appky.</b> Bez cookies a bez jmen, polohy či výletů. Vidíme jen souhrnná čísla, třeba kolik lidí přišlo a z jakého webu. <a href="soukromi.html#pocitadlo">Podrobnosti</a></p><div class="famb"><button type="button" class="small" data-cnt="1">Rozumím</button><button type="button" class="small" data-cnt="0">Nepočítat mě</button></div></div>`;
  $('#home').before(n);n.onclick=e=>{const b=e.target.closest('[data-cnt]');if(!b)return;cntSet(b.dataset.cnt);$('#cnton').checked=b.dataset.cnt==='1';n.remove()}}
 else{if(seen==null)cntSet('1');cntHit()}
 $('#cntset').hidden=false;$('#cnton').checked=!cntOff();$('#cnton').onchange=e=>{cntSet(e.target.checked?'1':'0');const n=$('#cntnote');if(n)n.remove()}}
// označení zdroje z adresy odstranit, ať se při dalším sdílení nepřenáší; část za # zůstane
if(/[?&]utm_/.test(location.search)){const q=new URLSearchParams(location.search);[...q.keys()].filter(k=>k.startsWith('utm_')).forEach(k=>q.delete(k));const s=q.toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}
