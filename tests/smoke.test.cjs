// Prostěven – základní testy: appka se načte v simulovaném prohlížeči (jsdom) a klíčová pravidla platí.
// Spuštění: npm test  (běží i automaticky na GitHubu po každém pushi)
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const A=path.join(__dirname,'..')+'/';
const DATA=JSON.parse(fs.readFileSync(A+'data/places.json','utf8'));
const sl=ms=>new Promise(r=>setTimeout(r,ms));
// appka je rozdělená do js/*.js (pořadí v js/start.js); pro test je spojíme do jednoho skriptu s daty předem
const appSource=()=>{const st=fs.readFileSync(A+'js/start.js','utf8'),files=JSON.parse(st.match(/KD_FILES=(\[.*?\])/)[1]);
 return files.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i===0?'\nlet DATA=JSON.parse('+JSON.stringify(JSON.stringify(DATA))+');\n':'\n')).join('\n')};

async function boot(state){
 const html=fs.readFileSync(A+'index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'');
 const d=new JSDOM(html,{runScripts:'outside-only',url:'https://kam-dnes.test/',pretendToBeVisual:true});const w=d.window;
 const errs=[];w.addEventListener('error',e=>errs.push(e.message));
 w.Element.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 w.fetch=async u=>{u=String(u);if(u.includes('places.json'))return {ok:true,json:async()=>JSON.parse(JSON.stringify(DATA))};throw new Error('offline')};
 w.navigator.geolocation={getCurrentPosition:ok=>ok({coords:{latitude:50.0755,longitude:14.4378,accuracy:20}})};
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 w.localStorage.setItem('kamdnes.app',JSON.stringify(state));
 // pevný čas (sobota 10:00), aby výsledky nezávisely na denní době spuštění testů
 w.eval("(()=>{const T=Date.parse('2026-06-13T10:00:00+02:00'),D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(T)}static now(){return T}}window.Date=FD})()");
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.eval(appSource());
 await sl(2500);
 return {w,doc:w.document,errs,S:()=>JSON.parse(w.localStorage.getItem('kamdnes.app'))};
}
const base=(o={})=>Object.assign({intro:1,onbNo:1,profile:{kids:[{n:'Ema',a:4}],addr:'Praha 4 – Chodov',ll:null,saved:[],walk:5,stroller:false,needs:['w'],budget:0,ints:['zoo','hrady','zamky','rozhledny','jeskyne','farmy','hriste']},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},data:{last:null},ask:{hrs:6,maxt:45,tr:'car',mood:'p',mode:'any',wx:'sun',env:'auto',cats:[],from:'home',when:'today',date:'',multi:'one',znf:'any',vibe:'any',subs:[]},v:5},o);

test('appka se načte bez chyb a doporučí tipy',async()=>{
 const {doc,errs}=await boot(base());
 assert.deepStrictEqual(errs,[]);
 assert.ok(doc.querySelectorAll('#home .hcard').length>=3,'na hlavní stránce jsou tipy');
});

test('zájmy filtrují: jídlo mimo zájmy se nenabízí',async()=>{
 const {doc}=await boot(base());
 const names=[...doc.querySelectorAll('#home .hcard small')].map(s=>s.textContent);
 assert.ok(!names.some(n=>/Pivovar|Cukrár|Vinař/i.test(n)),names.join(', '));
});

test('věk dětí se ukládá jako rok narození a dopočítává',async()=>{
 const {S}=await boot(base());
 const k=S().profile.kids[0];
 assert.strictEqual(k.y,new Date().getFullYear()-4);assert.strictEqual(k.a,4);
});

test('do dětského pasu jdou jen výlety s dětmi po narození',async()=>{
 const y=new Date().getFullYear();
 const {doc,w}=await boot(base({hist:[{p:'zoopraha',d:y+'-01-02',r:5,w:'fam'},{p:'karlstejn',d:'2001-05-01',r:4}]}));
 [...doc.querySelectorAll('nav button')].find(b=>/Sbírka/.test(b.textContent)).click();await sl(300);
 const st=[...doc.querySelectorAll('#pasy .stamp b')].map(b=>b.textContent);
 assert.ok(st.some(t=>/Zoo/.test(t)),'zoo je v pase');assert.ok(!st.some(t=>/Karlštejn/.test(t)),'výlet z roku 2001 v pase není');
});

test('vypnuté učení odstraní důvody ze smajlíků',async()=>{
 const st=base({pass:{Ema:{karlstejn:1,krivoklat:1,kokorin:1}}});st.ask.maxt=90;
 const {doc}=await boot(st);
 doc.querySelector('[data-hall]')?.click();await sl(400);
 const cnt=()=>[...doc.querySelectorAll('#runlist .item .why span')].filter(s=>/dětem/.test(s.textContent)).length;
 assert.ok(cnt()>0,'se zapnutým učením jsou důvody');
 const c=doc.querySelector('[data-lrn=all]');c.checked=false;c.dispatchEvent(new doc.defaultView.Event('change'));await sl(1500);
 doc.querySelector('[data-hall]')?.click();await sl(400);
 assert.strictEqual(cnt(),0);
});
