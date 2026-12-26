// Appka pro všechny: bez dětí v profilu nic o dětech neukazuje, s dětmi zůstává vše jako dřív.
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
const base=(pr={},o={})=>({intro:1,onbNo:1,ui:{noFromAsk:1},v:5,profile:{kids:[],addr:'Praha 4 – Chodov',lls:'pin',ll:[50.031,14.491],saved:[],walk:5,stroller:false,needs:[],budget:0,ints:['zoo','hrady','zamky','vrcholy'],...pr},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},data:{last:null},ask:{hrs:6,maxt:60,tr:'car',mood:'p',mode:'any',wx:'cloud',env:'auto',cats:[],from:'home',when:'today',multi:'one',znf:'any',vibe:'any',subs:[]},...o});
const kid={n:'Ema',y:2022,m:0};
const vis=el=>{for(let e=el;e&&e.nodeType===1;e=e.parentElement)if(e.hidden||(e.classList.contains('konly')&&el.ownerDocument.body.classList.contains('nokids')))return false;return true};

test('nový člověk projde průvodcem jako sólo: žádná otázka na děti, kočárek ani partnera',async()=>{
 const {doc,S,w}=await boot();await sl(500);
 const q=s=>doc.querySelector('#intro '+s),txt=()=>doc.querySelector('#intro').textContent,ev=(e,t)=>e.dispatchEvent(new w.Event(t,{bubbles:true}));
 q('[data-wgo]').click();assert.match(txt(),/S kým nejčastěji vyrážíte/);
 q('[data-inext]').click();assert.match(txt(),/Vyberte, s kým/);
 q('[data-grp=solo]').click();assert.ok(!/Partner|dítě/.test(txt()));
 q('#iad0').value='Petr';ev(q('#iad0'),'change');q('[data-inext]').click();
 S().profile.ll=[50.03,14.49];S().profile.lsOk=1;q('[data-inext]').click();
 S().ask.maxt=60;q('[data-inext]').click();
 assert.match(txt(),/10 km/);assert.ok(!/věku dětí/.test(txt()));assert.strictEqual(q('#iwalk').max,'30');q('[data-inext]').click();
 assert.ok(!/kočár|rodin|přebal/i.test(txt()));assert.match(txt(),/na osobu/);q('[data-inext]').click();
 assert.ok(!/Dětské herny|pro děti|Pohádk/.test(txt()));
 ['hrady','vrcholy','skaly'].forEach(k=>q('[data-int='+k+']').click());q('[data-inext]').click();
 q('[data-idone]').click();await sl(900);
 assert.strictEqual(S().ask.who,'adults');assert.strictEqual(S().profile.grp,'solo');assert.deepStrictEqual([...S().profile.intsA],['hrady','vrcholy','skaly']);
 doc.querySelector('[data-hrec]').click();await sl(900);assert.match(doc.querySelector('.hsum').textContent,/sólo/);assert.ok(doc.querySelectorAll('.hcard').length>2,'má tipy');
});

test('bez dětí v profilu není nikde vidět nic o rodině a dětech',async()=>{
 const y=2026;
 const {doc,x,err}=await boot(base({},{hist:[{p:'karlstejn',d:y+'-01-02',r:5}]}));
 assert.ok(doc.body.classList.contains('nokids'));
 for(const v of ['dnes','hist','sbirka','nast']){x(`show('${v}')`);await sl(150)}
 const bad=[],W=doc.createTreeWalker(doc.body,4);let n;while(n=W.nextNode())if(/rodin|kočár|dětsk|s dětmi|bez dětí|partner|babič/i.test(n.data)&&!n.parentElement.closest('#g-rodina,#g-bezpeci,script,style')&&vis(n.parentElement))bad.push(n.data.trim().slice(0,90));
 for(const p of doc.querySelectorAll('.spage:not(#g-rodina):not(#g-data)')){p.hidden=false;const T=doc.createTreeWalker(p,4);while(n=T.nextNode())if(/rodin|kočár|dětsk|s dětmi|bez dětí|partner|babič/i.test(n.data)){let e=n.parentElement,h=false;for(;e&&e!==p;e=e.parentElement)if(e.classList.contains('konly'))h=true;if(!h)bad.push(p.id+': '+n.data.trim().slice(0,90))}}
 assert.deepStrictEqual(bad,[]);assert.deepStrictEqual(err,[]);
});

test('dosavadní rodina: děti, zájmy, chůze i vstupné zůstanou beze změny',async()=>{
 const st=base({kids:[kid],stroller:true,budget:1000,walk:4});
 const {doc,S,x}=await boot(st);
 assert.ok(!doc.body.classList.contains('nokids'));assert.strictEqual(S().ask.who,'kids');
 assert.deepStrictEqual([...S().profile.ints],st.profile.ints);assert.strictEqual(S().profile.budget,1000);assert.strictEqual(S().profile.walk,4);assert.strictEqual(S().profile.stroller,true);
 assert.strictEqual(x("GRP()"),'kids');assert.match(doc.querySelector('.hsum').textContent,/s dětmi/);
 assert.strictEqual(x("priceTxt({price:1200})"),'asi 1200 Kč');assert.strictEqual(doc.querySelector('#budget').value,'1000');
});

test('dosavadní člověk bez dětí neztratí vybrané zájmy ani limit vstupného',async()=>{
 const {doc,S,x}=await boot(base({budget:500}));
 assert.strictEqual(S().ask.who,'adults');assert.deepStrictEqual([...S().profile.intsA],['zoo','hrady','zamky','vrcholy']);
 assert.strictEqual(S().profile.budget,450);assert.strictEqual(doc.querySelector('#budget').value,'450');
 assert.strictEqual(x("priceTxt({price:1200})"),'asi 400 Kč na osobu');
});

test('přidání a odebrání dítěte přepne celou appku a nic nesmaže',async()=>{
 const {doc,S,x}=await boot(base({ad:[{n:'Petr'}],walk:25}));
 assert.strictEqual(x('WALKMAX()'),25);
 doc.querySelector('#addkid').click();
 assert.strictEqual(S().ask.who,'kids');assert.ok(!doc.body.classList.contains('nokids'));assert.strictEqual(S().profile.walk,15);
 doc.querySelector('#kids [data-del]').click();
 assert.strictEqual(S().ask.who,'adults');assert.ok(doc.body.classList.contains('nokids'));assert.strictEqual(S().profile.ad[0].n,'Petr');assert.ok(S().profile.intsA.length>=3);
});

test('znovu spuštěný průvodce nesmaže třetího dospělého ani děti',async()=>{
 const {doc,S}=await boot(base({kids:[kid],ad:[{n:'Petr'},{n:'Jana'},{n:'Karel'}]}));
 doc.querySelector('#introagain').click();const q=s=>doc.querySelector('#intro '+s);
 q('[data-grp=solo]').click();q('[data-inext]').click();
 assert.deepStrictEqual([...S().profile.ad].map(a=>a.n),['Petr','Jana','Karel']);assert.strictEqual(S().profile.kids.length,1);
});

test('kdo ujde víc, dostane delší pěší okruh',async()=>{
 const {x}=await boot(base({walk:25}));
 const r=JSON.parse(x(`(()=>{const L=w=>{S.profile.walk=w;S.ask.hrs=10;S.ask.maxt=90;S.ask.multi='loop';igCount();const ll=start().ll,a=P.map(p=>score(p,ll,[])).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,120);return Math.max(0,...a.slice(0,40).map(r=>(loop(r,a)||{L:0}).L))};return JSON.stringify([L(10),L(25)])})()`));
 assert.ok(r[0]<=10,'limit 10 km platí: '+r);assert.ok(r[1]>r[0]&&r[1]<=25,'delší okruh: '+r);
});
