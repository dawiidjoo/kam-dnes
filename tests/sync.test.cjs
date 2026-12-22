// Slučování dat mezi dvěma telefony: úpravy i smazání se přenesou, nic se nezdvojí.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const A=path.join(__dirname,'..')+'/';
const DATA=JSON.parse(fs.readFileSync(A+'data/places.json','utf8'));
const sl=ms=>new Promise(r=>setTimeout(r,ms));
// appka je rozdělená do js/*.js (pořadí v js/start.js); pro test je spojíme do jednoho skriptu s daty předem
const appSource=()=>{const st=fs.readFileSync(A+'js/start.js','utf8'),files=JSON.parse(st.match(/KD_FILES=(\[.*?\])/)[1]);
 return files.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i===0?'\nlet DATA=JSON.parse('+JSON.stringify(JSON.stringify(DATA))+');\n':'\n')).join('\n')};
async function phone(state){
 const html=fs.readFileSync(A+'index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'');
 const d=new JSDOM(html,{runScripts:'outside-only',url:'https://kam-dnes.test/',pretendToBeVisual:true});const w=d.window;
 w.Element.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 w.fetch=async u=>{u=String(u);if(u.includes('places.json'))return {ok:true,json:async()=>JSON.parse(JSON.stringify(DATA))};throw new Error('offline')};
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 w.confirm=()=>true;w.alert=()=>{};
 {const B=w.Blob,F=w.File;w.Blob=class extends B{constructor(a,o){super(a,o);this._p=a}};w.File=class extends F{constructor(a,n,o){super(a,n,o);this._p=a}};w.Blob.prototype.text=w.File.prototype.text=async function(){return this._p.join('')}}
 let last=null;w.URL.createObjectURL=b=>{last=b;return 'blob:x'};w.HTMLAnchorElement.prototype.click=function(){};
 w.localStorage.setItem('kamdnes.app',JSON.stringify(state));
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.eval(appSource());
 await sl(2500);
 const doc=w.document,S=()=>JSON.parse(w.localStorage.getItem('kamdnes.app'));
 return {w,doc,S,
  async share(){doc.querySelector('#pw').value='';last=null;doc.querySelector('#shr').click();await sl(300);return await last.text()},
  async merge(txt){const f=new w.File([txt],'x.json',{type:'application/json'});const inp=doc.querySelector('#mrg');Object.defineProperty(inp,'files',{value:[f],configurable:true});inp.dispatchEvent(new w.Event('change'));await sl(600)},
  hist(){[...doc.querySelectorAll('nav button')].find(b=>/Moje/.test(b.textContent)).click()}};
}
const base=o=>Object.assign({intro:1,onbNo:1,profile:{kids:[{n:'Ema',a:4}],addr:'Praha 4 – Chodov',ll:null,saved:[],walk:5,stroller:false,needs:['w'],budget:0,ints:['zoo','hrady','zamky','rozhledny']},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},data:{last:null},ask:{hrs:6,maxt:45,tr:'car',mood:'p',mode:'any',wx:'sun',env:'auto',cats:[],from:'home',when:'today',date:'',multi:'one',znf:'any',vibe:'any',subs:[]},v:5},o);

test('úpravy a smazání z druhého telefonu se přenesou',async()=>{
 const common=[{p:'zoopraha',d:'2026-08-01',r:5,w:'fam'},{p:'karlstejn',d:'2026-09-12',r:4,w:'fam'}];
 const a=await phone(base({hist:JSON.parse(JSON.stringify(common)),wish:['krivoklat']}));
 a.hist();await sl(200);
 // telefon A: zoo přehodnotí na 2 hvězdičky, Karlštejn smaže, přidá Kokořín do Chceme někdy
 const zi=a.S().hist.findIndex(h=>h.p==='zoopraha'),ki=a.S().hist.findIndex(h=>h.p==='karlstejn');
 // úpravy jsou schované pod „Upravit“
 a.doc.querySelector(`#htb [data-hed="${zi}"]`).click();a.doc.querySelector(`#htb [data-hed="${ki}"]`).click();
 const sel=a.doc.querySelector(`#htb .hrate[data-hi="${zi}"]`);sel.value='2';sel.dispatchEvent(new a.w.Event('change',{bubbles:true}));
 a.doc.querySelector(`#htb [data-hdel="${ki}"]`).click();
 a.doc.querySelector('#wp').value='Kokořínsko';
 const st=a.S();st.wish.push('kokorin');a.w.localStorage.setItem('kamdnes.app',JSON.stringify(st));
 const file=await a.share();
 assert.ok(file.includes('"tomb"'),'soubor nese smazání');
 const b=await phone(base({hist:JSON.parse(JSON.stringify(common)),wish:['krivoklat','hrubaskala']}));
 await b.merge(file);
 const h=b.S().hist;
 assert.strictEqual(h.length,1,'Karlštejn smazán, nic zdvojeno: '+JSON.stringify(h.map(x=>x.p)));
 assert.strictEqual(h[0].r,2,'hodnocení se přeneslo');
 assert.ok(b.S().wish.includes('hrubaskala'),'vlastní položka zůstala');
 // druhé sloučení téhož souboru nic nezmění
 await b.merge(file);assert.strictEqual(b.S().hist.length,1);
});
