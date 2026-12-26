// Počítadlo návštěv: bez kódu nic neodejde, s kódem jen pevná cesta, původ a označení odkazu. Nikdy ne část za # ani údaje z appky.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const A=path.join(__dirname,'..')+'/',sl=ms=>new Promise(r=>setTimeout(r,ms));
// stačí malý výřez dat, testuje se jen odesílání
const D=JSON.parse(fs.readFileSync(A+'data/places.json','utf8'));D.places=D.places.slice(0,300);
const files=JSON.parse(fs.readFileSync(A+'js/start.js','utf8').match(/KD_FILES=(\[.*?\])/)[1]);
const src=files.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i===0?'\nlet DATA=JSON.parse('+JSON.stringify(JSON.stringify(D))+');\n':'\n')).join('\n');
let OPEN=[];test.afterEach(()=>{OPEN.forEach(w=>w.close());OPEN=[]});
const KEY='A'.repeat(43)+'=',HASH='#rodina=PV1.tajnaskupina.'+KEY;
const old={intro:1,onbNo:1,ui:{noFromAsk:1},v:5,profile:{kids:[{n:'Ema',y:2022}],ad:[{n:'Petr'}],addr:'Praha 4 – Chodov',lls:'pin',ll:[50.031,14.491],saved:[],walk:5,stroller:false,needs:[],budget:0,ints:['zoo','hrady','zamky']},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},data:{last:null},ask:{hrs:6,maxt:60,tr:'car',mood:'p',mode:'any',wx:'cloud',env:'auto',cats:[],from:'home',when:'today',multi:'one',znf:'any',vibe:'any',subs:[]}};
async function boot({code='',url='https://prosteven.cz/',ref='',state,cnt,setup,fail}={}){
 const d=new JSDOM(fs.readFileSync(A+'index.html','utf8').replace(/<script[\s\S]*?<\/script>/g,''),{url,referrer:ref||undefined,runScripts:'outside-only',pretendToBeVisual:true}),w=d.window;OPEN.push(w);
 const sent=[],err=[];w.addEventListener('error',e=>err.push(e.message));
 w.fetch=(u,o)=>{sent.push([String(u),o||{}]);return Promise.reject(new Error('offline'))};
 w.navigator.sendBeacon=u=>{sent.push([String(u),{}]);return true};
 w.scrollTo=()=>{};w.confirm=()=>false;w.alert=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 if(state)w.localStorage.setItem('kamdnes.app',JSON.stringify(state));if(cnt)w.localStorage.setItem('kamdnes.pocitadlo',cnt);
 if(setup)setup(w);
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.KAMDNES_CONFIG.fbKey='';if(code)w.KAMDNES_CONFIG.gcCode=code;
 w.eval(src);await sl(700);
 return {w,doc:w.document,err,all:sent,gc:sent.filter(([u])=>/goatcounter/i.test(u)),tags:[...w.document.querySelectorAll('script[src],img[src],iframe[src]')].filter(e=>/goatcounter/i.test(e.src))}}

test('bez kódu nic neodejde a nic se neukáže',async()=>{
 assert.match(fs.readFileSync(A+'config.js','utf8'),/gcCode: '[a-z0-9-]*'/);
 const r=await boot({url:'https://prosteven.cz/?utm_campaign=test'});
 r.w.KAMDNES_CONFIG.gcCode='';
 if(!/gcCode: '[a-z0-9-]+'/.test(fs.readFileSync(A+'config.js','utf8'))){assert.deepStrictEqual(r.gc,[]);assert.ok(r.doc.querySelector('#cntset').hidden)}
 assert.deepStrictEqual(r.err,[]);
});
test('nový člověk: odejde jediný požadavek jen s cestou, původem a označením odkazu',async()=>{
 const r=await boot({code:'test',url:'https://prosteven.cz/?utm_campaign=fb-vylety&utm_source=facebook&jine=tajne'+HASH,ref:'https://www.facebook.com/groups/123?x=y'});
 assert.strictEqual(r.gc.length,1);const [u,o]=r.gc[0],q=new URL(u).searchParams;
 assert.deepStrictEqual([...q.keys()].sort(),['p','q','r','rnd']);
 assert.strictEqual(q.get('p'),'/');assert.strictEqual(q.get('r'),'https://www.facebook.com');assert.strictEqual(q.get('q'),'?utm_campaign=fb-vylety&utm_source=facebook');
 assert.strictEqual(o.credentials,'omit');assert.strictEqual(o.referrerPolicy,'no-referrer');assert.deepStrictEqual(r.tags,[]);
 assert.ok(!r.w.location.search.includes('utm_'),'označení z adresy zmizí');assert.deepStrictEqual(r.err,[]);
});
test('kód sdílení, jména, poloha ani podivné označení se nikam nepošlou',async()=>{
 const r=await boot({code:'test',state:old,cnt:'1',url:'https://prosteven.cz/?utm_campaign='+encodeURIComponent('Petr Novák <a>')+HASH});
 assert.strictEqual(r.gc.length,1);
 for(const [u,o] of r.all)assert.ok(!/rodina|PV1|tajnaskupina|AAAA/.test(decodeURIComponent(u)+(o.body||'')),u);
 assert.ok(!/Petr|Ema|Chodov|50\.0|14\.4|utm/.test(decodeURIComponent(r.gc[0][0])),r.gc[0][0]);
});
test('dosavadní uživatel nejdřív uvidí oznámení, počítá se až potom; odmítnutí platí',async()=>{
 const r=await boot({code:'test',state:old});assert.strictEqual(r.gc.length,0);
 r.doc.querySelector('#cntnote [data-cnt="0"]').click();assert.ok(!r.doc.querySelector('#cntnote'));assert.strictEqual(r.w.localStorage.getItem('kamdnes.pocitadlo'),'0');
 const s=await boot({code:'test',state:old,cnt:'0'});assert.strictEqual(s.gc.length,0);assert.strictEqual(s.doc.querySelector('#cnton').checked,false);
});
test('nepočítá se jiná adresa, offline ani prohlížeč s volbou Nesledovat',async()=>{
 for(const o of [{url:'http://localhost/'},{url:'https://nekdo.github.io/kam-dnes/'},{setup:w=>Object.defineProperty(w.navigator,'onLine',{value:false})},{setup:w=>Object.defineProperty(w.navigator,'doNotTrack',{value:'1'})},{setup:w=>{w.navigator.globalPrivacyControl=true}}]){
  const r=await boot({code:'test',...o});assert.strictEqual(r.gc.length,0,JSON.stringify(o));assert.deepStrictEqual(r.err,[])}
});
