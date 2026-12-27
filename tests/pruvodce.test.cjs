// Průvodce prvním nastavením a otázka při zapnutí: Sám / Skupina, domov, bez zájmů všechno, QR kód bez odchodu z průvodce.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const A=path.join(__dirname,'..')+'/',DATA=fs.readFileSync(A+'data/places.json','utf8');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const files=JSON.parse(fs.readFileSync(A+'js/start.js','utf8').match(/KD_FILES=(\[.*?\])/)[1]);
const src=files.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i===0?'\nlet DATA=JSON.parse('+JSON.stringify(DATA)+');\n':'\n')).join('\n');
let OPEN=[];test.afterEach(()=>{OPEN.forEach(w=>w.close());OPEN=[]});
async function boot(state){
 const html=fs.readFileSync(A+'index.html','utf8').replace(/<script[\s\S]*?<\/script>/g,'');
 const dom=new JSDOM(html,{url:'http://localhost/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;OPEN.push(w);
 const err=[];w.addEventListener('error',e=>err.push(e.message));
 w.fetch=()=>Promise.reject(new Error('offline'));w.scrollTo=()=>{};w.confirm=()=>true;w.alert=()=>{};w.matchMedia=()=>({matches:false,addEventListener(){}});
 w.Element.prototype.scrollIntoView=()=>{};w.Element.prototype.scrollTo=()=>{};
 w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 // pevný čas (sobota 10:00), aby výsledky nezávisely na denní době spuštění testů
 w.eval("(()=>{const T=Date.parse('2026-06-13T10:00:00+02:00'),D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(T)}static now(){return T}}window.Date=FD})()");
 if(state)w.localStorage.setItem('kamdnes.app',JSON.stringify(state));
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.eval(src+'\nwindow.__S=()=>S;window.__x=c=>eval(c);');await sl(2000);
 return {w,doc:w.document,S:w.__S,x:w.__x,err}}
const base=(pr={},o={})=>({intro:1,onbNo:1,ui:{noFromAsk:1,so:'fit'},v:5,profile:{kids:[],addr:'Praha 4 – Chodov',lls:'pin',ll:[50.031,14.491],saved:[],walk:5,stroller:false,needs:[],budget:0,ints:['zoo','hrady','zamky','vrcholy'],...pr},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},data:{last:null},ask:{hrs:6,maxt:60,tr:'car',mood:'p',mode:'any',wx:'cloud',env:'auto',cats:[],from:'home',when:'today',multi:'one',znf:'any',vibe:'any',subs:[]},...o});
const kid={n:'Ema',y:2022,m:0};
const vis=el=>{for(let e=el;e&&e.nodeType===1;e=e.parentElement)if(e.hidden||(e.classList.contains('konly')&&el.ownerDocument.body.classList.contains('nokids')))return false;return true};


const wiz=async st=>{const b=await boot(st);await sl(300);const {doc,w}=b;const q=s=>doc.querySelector('#intro '+s);
 return {...b,q,txt:()=>doc.querySelector('#intro').textContent,next:()=>q('[data-inext]').click(),set:(e,v)=>{e.value=v;e.dispatchEvent(new w.Event('change',{bubbles:true}))}}};
const errTxt=q=>q('#ierr').hidden?'':q('#ierr').textContent;

test('nový člověk sám: žádné otázky na děti ani dopravu, po průvodci se appka zeptá jak a jak daleko',async()=>{
 const {doc,S,x,q,txt,next,set,err}=await wiz();
 assert.strictEqual(S().profile.ints.length+S().profile.intsA.length,0,'bez průvodce nejsou zvolené zájmy');
 q('[data-wgo]').click();assert.match(txt(),/S kým nejčastěji vyrážíte/);
 assert.deepStrictEqual([...doc.querySelectorAll('#intro [data-grp]')].map(b=>b.textContent),['Sám / sama','Skupina']);
 next();assert.match(errTxt(q),/Vyberte, s kým/);
 q('[data-grp=solo]').click();assert.ok(!/partner|dítě|dospěl/i.test(txt()));
 next();assert.match(errTxt(q),/jméno/);set(q('#iad0'),'Petr');next();
 assert.match(txt(),/Odkud vyrážíte na výlety/);assert.match(txt(),/Přesuňte ho na mapě/);assert.strictEqual(q('#isaved'),null);
 next();assert.match(errTxt(q),/obec/);
 S().profile.ll=[50.03,14.49];S().profile.lsOk=1;next();
 assert.match(txt(),/Kolik ujdete/);assert.match(txt(),/10 km/);assert.ok(!/věku dětí|min\/km/.test(txt()));assert.strictEqual(q('#iwalk').max,'30');next();
 assert.ok(!/kočár|rodin|přebal/i.test(txt()));assert.match(txt(),/na osobu/);next();
 assert.ok(!/Dětské herny|pro děti|Pohádk/.test(txt()));assert.match(txt(),/doporučujeme všechno/);
 q('[data-int=hrady]').click();next();assert.match(errTxt(q),/aspoň tři/);
 q('[data-int=vrcholy]').click();q('[data-int=skaly]').click();next();assert.match(txt(),/je uložené/);
 q('[data-idone]').click();await sl(600);
 assert.strictEqual(S().ask.who,'adults');assert.strictEqual(S().profile.grp,'solo');assert.deepStrictEqual([...S().profile.intsA],['hrady','vrcholy','skaly']);
 assert.ok(!S().planOn,'po průvodci jsou vidět doporučení, ne vlastní výlet');
 const sh=doc.querySelector('#sheet');assert.ok(!sh.hidden);assert.match(sh.textContent,/Jak pojedete/);
 sh.querySelector('[data-ftr=pt]').click();sh.querySelector('[data-fmt="90"]').click();assert.strictEqual(S().ask.tr,'car','platí až po potvrzení');
 sh.querySelector('[data-fgo]').click();await sl(900);
 assert.ok(sh.hidden);assert.strictEqual(S().ask.tr,'pt');assert.strictEqual(S().ask.maxt,90);
 assert.match(doc.querySelector('[data-fp=way]').textContent,/Vlak.*1\s?h.30/);assert.ok(doc.querySelectorAll('.hcard').length>2,'má tipy');assert.deepStrictEqual(err,[]);
});

test('skupina: dospělý i dítě s měsícem a rokem, nápověda, prázdné řádky nevadí',async()=>{
 const {doc,S,q,txt,next,set}=await wiz();q('[data-wgo]').click();q('[data-grp=party]').click();set(q('#iad0'),'Petr');
 q('[data-iadd]').click();set(q('[data-iad="1"]'),'Jana');q('[data-iadd]').click();set(q('[data-iad="2"]'),'Jana');assert.match(errTxt(q),/už v seznamu/);
 set(q('[data-iad="2"]'),'');q('[data-kadd]').click();q('[data-kadd]').click();
 assert.ok(q('#ihk').hidden);q('[data-ihelp=ihk]').click();assert.ok(!q('#ihk').hidden);assert.match(q('#ihk').textContent,/jen k tomu/);
 set(q('[data-kn="0"]'),'Ema');next();assert.match(errTxt(q),/rok narození/);
 set(q('[data-km="0"]'),'9');set(q('[data-ky="0"]'),'2022');next();
 assert.match(txt(),/Odkud vyrážíte/);const p=S().profile;
 assert.deepStrictEqual([...p.ad].map(a=>a.n),['Petr','Jana']);assert.strictEqual(p.kids.length,1);assert.strictEqual(p.kids[0].m,9);assert.strictEqual(p.kids[0].a,3);assert.strictEqual(S().ask.who,'kids');
 p.ll=[50.03,14.49];p.lsOk=1;next();assert.match(txt(),/Podle věku dětí/);assert.ok(!/min\/km/.test(txt()));
});

test('samotář s dítětem v profilu: průvodce se na dítě neptá a nic nesmaže',async()=>{
 const {doc,S,q,txt,next}=await wiz(base({kids:[kid],ad:[{n:'Petr'},{n:'Jana'},{n:'Karel'}]}));
 doc.querySelector('#introagain').click();q('[data-grp=solo]').click();assert.match(txt(),/Ema/);next();next();
 assert.match(txt(),/Kolik ujdete/);assert.ok(!/věku dětí/.test(txt()));next();assert.ok(!/kočár|rodin/i.test(txt()));
 assert.deepStrictEqual([...S().profile.ad].map(a=>a.n),['Petr','Jana','Karel']);assert.strictEqual(S().profile.kids.length,1);
});

test('dřívější volby Ve dvou a S dětmi se převedou na skupinu, předvyplněné zájmy na všechno',async()=>{
 const a=await boot(base({grp:'pair',ad:[{n:'A'},{n:'B'}]}));assert.strictEqual(a.S().profile.grp,'party');
 const b=await boot(base({grp:'kids',kids:[kid]}));assert.strictEqual(b.S().profile.grp,'party');assert.strictEqual(b.S().ask.who,'kids');
 const c=await boot(base({ints:b.x('[...OLDINTS]'),intsA:b.x('[...INTSA]')}));assert.strictEqual(c.S().profile.intsA.length,0);
 assert.ok(c.doc.querySelectorAll('.hcard').length>2);
 assert.ok(new Set(JSON.parse(c.x("JSON.stringify(MORE.all.slice(0,20).map(r=>SUBCAT[r.p.t[0]]))"))).size>=4,'bez zájmů jsou tipy pestré');
});

test('jeden dospělý má ve Sbírce své jméno, s dítětem i vlastní úroveň',async()=>{
 const a=await boot(base({ad:[{n:'Petr'}]}));a.x("show('sbirka')");await sl(200);assert.match(a.doc.querySelector('#lvl h2').textContent,/^Petr/);
 const b=await boot(base({ad:[{n:'Petr'}],kids:[kid]}));b.x("show('sbirka')");await sl(200);
 assert.match(b.doc.querySelector('#lvl h2').textContent,/^Společně/);assert.deepStrictEqual([...b.doc.querySelectorAll('#kidlv .klv .ktx>b')].map(e=>e.textContent.replace(' vede','')).sort(),['Ema','Petr']);
});

test('sdílení ukáže QR kód přímo v průvodci',async()=>{
 const {doc,S,q,x,w}=await wiz(base({ad:[{n:'Petr'}],grp:'solo',lsOk:1}));w.eval(fs.readFileSync(A+'vendor/qrcode/qrcode.js','utf8')+';window.qrcode=qrcode');
 x('intro(5)');q('[data-isync]').click();await sl(300);
 assert.ok(!doc.querySelector('#intro').hidden,'průvodce zůstal otevřený');assert.ok(q('#isyqr svg'),'QR kód je vidět');assert.match(q('#isyb input').value,/^PV1\./);
 q('[data-iback]').click();q('[data-inext]').click();assert.match(q('[data-isync]').textContent,/Zobrazit QR/);
});

test('otázka při zapnutí: ukáže se s předvybranými hodnotami a jde vypnout',async()=>{
 const st=base();st.ui={};st.ask.maxt=60;const {doc,S}=await boot(st);const sh=doc.querySelector('#sheet');
 assert.ok(!sh.hidden);assert.strictEqual(sh.querySelector('[data-fmt][aria-pressed=true]').textContent,'do 1 h');assert.strictEqual(sh.querySelector('[data-ftr][aria-pressed=true]').textContent,'Auto');
 sh.querySelector('[data-fano]').click();assert.ok(sh.hidden);assert.strictEqual(S().ui.noFromAsk,1);assert.ok(!doc.querySelector('#fromask').checked);
});
