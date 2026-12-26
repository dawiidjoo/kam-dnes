// Právní pojistky: fotka bez autora nebo licence se nezobrazí, „Smazat úplně vše“ a odpojení smažou i záznam na serveru.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const A=path.join(__dirname,'..')+'/';
const DATA=JSON.parse(fs.readFileSync(A+'data/places.json','utf8'));
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const FILES=JSON.parse(fs.readFileSync(A+'js/start.js','utf8').match(/KD_FILES=(\[.*?\])/)[1]);
const FAM='A'.repeat(22),KEY='B'.repeat(43),DEV='C'.repeat(16);
const WINS=[];// zavřít okna, jinak časovače synchronizace drží test naživu
async function boot({server,credits}={}){
 const html=fs.readFileSync(A+'index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'');
 const d=new JSDOM(html,{runScripts:'outside-only',url:'https://kam-dnes.test/',pretendToBeVisual:true}),w=d.window;WINS.push(w);
 w.Element.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 const calls=[],asks=[];w.confirm=t=>{asks.push(t);return w.__yes?w.__yes(t):true};w.alert=()=>{};
 w.fetch=async(u,o={})=>{u=String(u);const m=o.method||'GET';if(/googleapis/.test(u)&&server){calls.push(m+' '+u.replace(/\?.*/,''));return server(u,m)}throw new Error('offline')};
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 w.localStorage.setItem('kamdnes.app',JSON.stringify({intro:1,onbNo:1,profile:{kids:[],addr:'Praha 4 – Chodov',ll:null,saved:[],walk:5,needs:[],budget:0,ints:['zoo','hrady','zamky']},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},ask:{maxt:90,tr:'car',from:'home'},ui:{noFromAsk:1}}));
 w.localStorage.setItem('kamdnes.sync',JSON.stringify({f:FAM,k:KEY,d:DEV,tk:'t',rt:'r',uid:'u',tx:Date.now()+36e5}));
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.eval(FILES.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i?'\n':'\nlet DATA=JSON.parse('+JSON.stringify(JSON.stringify(DATA))+');credApply(DATA,'+JSON.stringify(credits||null)+');\n')).join('\n')+'\nwindow.T={syErase,syLeave,DATA,credHTML,credTxt,sys:()=>SYS};');
 await sl(300);return {w,calls,asks}}
test.afterEach(()=>{while(WINS.length)WINS.pop().close()});
const res=(status,j={})=>({ok:status<300,status,json:async()=>j});

test('odpojení smaže záznam i anonymní účet na serveru',async()=>{
 const {w,calls}=await boot({server:()=>res(200)});
 assert.strictEqual(await w.T.syLeave(),true);
 assert.ok(calls.some(c=>c.startsWith('DELETE')&&c.endsWith(`families/${FAM}/dev/${DEV}`)),calls.join('\n'));
 assert.ok(calls.some(c=>c.endsWith('accounts:delete')));assert.strictEqual(w.localStorage.getItem('kamdnes.sync'),null);
});
test('když server neodpovídá, appka to řekne a bez potvrzení nic nesmaže',async()=>{
 const {w,asks}=await boot({server:()=>{throw new Error('offline')}});w.__yes=t=>!/nepodařilo smazat/.test(t);
 w.document.querySelector('#wipeall').onclick();await sl(300);
 assert.ok(asks.some(t=>/nepodařilo smazat/.test(t)));assert.ok(w.localStorage.getItem('kamdnes.app'));assert.ok(w.localStorage.getItem('kamdnes.sync'));
});
test('smazat úplně vše smaže nejdřív server',async()=>{
 const {w,calls}=await boot({server:(u,m)=>/dev\/C/.test(u)&&m==='DELETE'?res(403):/dev\/C/.test(u)?res(404):res(200)});
 w.document.querySelector('#wipeall').onclick();await sl(500);
 assert.ok(calls.some(c=>c.endsWith('accounts:delete')),calls.join('\n'));assert.strictEqual(w.localStorage.getItem('kamdnes.sync'),null);assert.strictEqual(w.localStorage.getItem('kamdnes.app'),null);
});
test('fotka bez autora nebo licence se nezobrazí, ostatní mají popisek',async()=>{
 const P=DATA.places.filter(p=>p.img).slice(0,6);if(P.length<6)return;
 const c={[P[0].id]:['Jan Novák','CC BY-SA 3.0 cz'],[P[1].id]:['','CC BY-SA 4.0'],[P[2].id]:['','Public domain'],[P[3].id]:['Vlastní','CC BY 4.0'],[P[4].id]:['I would appreciate being notified','CC BY 3.0']};
 const {w}=await boot({server:()=>res(200),credits:{v:1,m:c}});const by=id=>w.T.DATA.places.find(p=>p.id===id);
 assert.deepStrictEqual(P.map(p=>!!by(p.id).img),[true,false,true,false,false,false]);
 const h=w.T.credHTML(by(P[0].id));assert.match(h,/Jan Novák/);assert.match(h,/licenses\/by-sa\/3\.0\/cz\//);
});
