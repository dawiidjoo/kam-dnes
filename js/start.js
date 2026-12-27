// Prostěven – spuštění: nejdřív data míst, pak postupně ostatní části appky (klasické skripty se sdíleným rozsahem).
// Pořadí souborů je důležité: při spuštění může každý soubor použít jen to, co definovaly soubory před ním;
// v obsluze událostí pak cokoli.
const KD_FILES=["katalog.js", "zaklad.js", "ulozeni.js", "rozhrani.js", "doporuceni.js", "vysledky.js", "profil.js", "sbirka.js", "mista.js", "okoli.js", "rodina.js", "spusteni.js", "pocitadlo.js"];
let DATA;
// odkaz na jedno místo od kamaráda (#misto=id): zapamatovat hned, než si adresu upraví zbytek appky
{const m=location.hash.match(/^#misto=([^&]+)/);if(m){try{window.KD_MISTO=decodeURIComponent(m[1])}catch(e){}history.replaceState(null,'',location.pathname+location.search)}}
// nabídku instalace pošle prohlížeč brzy, často dřív, než se stáhnou data míst: zachytit ji hned a tlačítko ukázat
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.KD_INST=e;const b=document.getElementById('inst');if(b)b.hidden=false});
(async()=>{
 const load=f=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src='js/'+f;s.async=false;s.onload=ok;s.onerror=()=>ko(new Error(f));document.body.appendChild(s)});
 await load(KD_FILES[0]);
 const op=fetch('data/opravy.json').then(r=>r.ok?r.json():null).catch(()=>null);
 const cr=fetch('data/foto-credits.json').then(r=>r.ok?r.json():null).catch(()=>null);
 try{DATA=await (await fetch('data/places.json')).json()}catch(e){
  console.error(e);const el=document.getElementById('res');if(el)el.innerHTML='<div class="card empty">Data se nepodařilo načíst. Zkuste to znovu, až budete online.</div>';return}
 credApply(DATA,await cr);
 // společné opravy (ručně ověřené otevírací doby, ceny, zázemí, zrušená místa): stejné pro všechny, stahují se s appkou
 opravy(DATA,await op);
 for(const f of KD_FILES.slice(1))await load(f);
})().catch(e=>console.error(e));
