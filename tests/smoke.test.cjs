// Prostěven – základní testy: appka se načte v simulovaném prohlížeči (jsdom) a klíčová pravidla platí.
// Spuštění: npm test  (běží i automaticky na GitHubu po každém pushi)
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const A=path.join(__dirname,'..')+'/';
const DATA=JSON.parse(fs.readFileSync(A+'data/places.json','utf8'));
const sl=ms=>new Promise(r=>setTimeout(r,ms));
// appka je rozdělená do js/*.js (pořadí v js/start.js); pro test je spojíme do jednoho skriptu s daty předem
const appSource=(data=DATA)=>{const st=fs.readFileSync(A+'js/start.js','utf8'),files=JSON.parse(st.match(/KD_FILES=(\[.*?\])/)[1]);
 return files.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i===0?'\nlet DATA=JSON.parse('+JSON.stringify(JSON.stringify(data))+');\n':'\n')).join('\n')};

async function boot(state,data=DATA,extra=''){
 const html=fs.readFileSync(A+'index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'');
 const d=new JSDOM(html,{runScripts:'outside-only',url:'https://kam-dnes.test/',pretendToBeVisual:true});const w=d.window;
 const errs=[];w.addEventListener('error',e=>errs.push(e.message));
 w.Element.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 w.fetch=async u=>{u=String(u);if(u.includes('places.json'))return {ok:true,json:async()=>JSON.parse(JSON.stringify(data))};throw new Error('offline')};
 w.navigator.geolocation={getCurrentPosition:ok=>ok({coords:{latitude:50.0755,longitude:14.4378,accuracy:20}})};
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 w.localStorage.setItem('kamdnes.app',JSON.stringify(state));
 // pevný čas (sobota 10:00), aby výsledky nezávisely na denní době spuštění testů
 w.eval("(()=>{const T=Date.parse('2026-06-13T10:00:00+02:00'),D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(T)}static now(){return T}}window.Date=FD})()");
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.eval(appSource(data)+'\n'+extra);
 await sl(2500);
 return {w,doc:w.document,errs,S:()=>JSON.parse(w.localStorage.getItem('kamdnes.app'))};
}
const base=(o={})=>Object.assign({intro:1,onbNo:1,ui:{so:'fit'},profile:{kids:[{n:'Ema',a:4}],addr:'Praha 4 – Chodov',ll:null,saved:[],walk:5,stroller:false,needs:['w'],budget:0,ints:['zoo','hrady','zamky','rozhledny','jeskyne','farmy','hriste']},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},data:{last:null},ask:{hrs:6,maxt:45,tr:'car',mood:'p',mode:'any',wx:'sun',env:'auto',cats:[],from:'home',when:'today',date:'',multi:'one',znf:'any',vibe:'any',subs:[]},v:5},o);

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

test('zmenšená data: vynechané výchozí hodnoty (parkoviště, zastávka, vlak) appka doplní',async()=>{
 // build vynechá hodnoty rovné výchozím (scripts/build-places.mjs, DROP); bez doplnění byla místa autem nedostupná
 const DROP={pt:true,d:'',sez:null,dp:0.3,ds:1,price:null,fac:'',climb:0,mon:false,zn:false,web:'',wiki:'',src:'osm'};
 const small=JSON.parse(JSON.stringify(DATA));small.places.forEach(p=>{p.dp=0.3;p.ds=1;p.pt=true;for(const k in DROP)if(DROP[k]===p[k])delete p[k]});
 const {w}=await boot(base(),small,"window.__chk=()=>{const ll=[50.0755,14.4378],o={n:P.length};for(const tr of ['car','pt','walk','bike']){S.ask.tr=tr;o[tr]=P.filter(p=>tFrom(ll,p)!=null).length;o[tr+'nan']=P.filter(p=>isNaN(walkTot(p))).length}return o}");
 const r=w.__chk();
 assert.strictEqual(r.car,r.n,'autem jsou dostupná všechna místa s parkovištěm');
 for(const tr of ['car','pt','walk','bike'])assert.strictEqual(r[tr+'nan'],0,tr+': chůze bez NaN');
});

test('volby se propisují do tipů (vstupné, cesta, doprava, chůze, zájmy, kočárek, déšť, seznamy)',async()=>{
 const hook=`window.__aud=()=>{const ll=[50.0755,14.4378],P0=JSON.parse(JSON.stringify(S.profile)),A0=JSON.parse(JSON.stringify(S.ask)),o={};
  const reset=()=>{S.profile=JSON.parse(JSON.stringify(P0));S.ask={...JSON.parse(JSON.stringify(A0)),tr:'car',maxt:60,hrs:6,cats:[],subs:[],when:'today',env:'auto',wx:'cloud',who:'kids'};WXE=null;S.ign=[];S.wish=[];S.snooze={}};
  const run=()=>{OVERT=0;const L=P.map(q=>score(q,ll,[])).filter(Boolean);L.sort((a,b)=>b.s-a.s);return L};const sh=(L,f)=>L.slice(0,30).filter(f).length;
  reset();o.base=run().length;
  reset();S.profile.budget=-1;o.free=run().filter(x=>x.p.price>0||x.p.pf||(x.p.price==null&&TYPPAID.has(x.p.t[0]))).length;
  reset();S.profile.budget=500;o.b500=run().filter(x=>x.p.price>500).length;
  reset();S.ask.maxt=30;o.maxt=run().filter(x=>x.t>30).length;
  o.tr={};for(const tr of ['car','pt','walk','bike']){reset();S.ask.tr=tr;S.ask.maxt=45;const L=run();o.tr[tr]=[L.length,L.filter(x=>x.t>45).length]}
  reset();S.profile.walk=2;o.walk=run().filter(x=>walkTot(x.p)>2.6+1e-9).length;
  reset();o.ints=run().filter(x=>!x.p.t.some(k=>IK().includes(k))).length;
  reset();let a=sh(run(),x=>x.p.st);S.profile.stroller=true;o.st=[a,sh(run(),x=>x.p.st)];
  reset();WXE='sun';a=sh(run(),x=>x.p.in);WXE='rain';o.rain=[a,sh(run(),x=>x.p.in)];
  reset();const L=run(),ig=L[0].p.id,w=L[40]&&L[40].p.id;S.ign=[ig];S.wish=w?[w]:[];const L2=run();o.ign=L2.some(x=>x.p.id===ig);o.wish=w?L2.findIndex(x=>x.p.id===w):0;
  S.profile=P0;S.ask=A0;return o}`;
 const {w}=await boot(base(),DATA,hook);const o=w.__aud();
 assert.ok(o.base>20,'základ má tipy: '+o.base);
 assert.strictEqual(o.free,0,'Jen zdarma nenabízí placené');
 assert.strictEqual(o.b500,0,'Do 500 Kč nenabízí dražší');
 assert.strictEqual(o.maxt,0,'limit cesty platí');
 for(const [tr,[n,over]] of Object.entries(o.tr)){assert.ok(n>0,tr+' má tipy');assert.strictEqual(over,0,tr+' dodrží limit cesty')}
 assert.strictEqual(o.walk,0,'limit chůze platí');
 assert.strictEqual(o.ints,0,'zájmy filtrují');
 assert.ok(o.st[1]>=o.st[0],'kočárek zvýhodní místa pro kočárek '+o.st);
 assert.ok(o.rain[1]>o.rain[0],'v dešti víc míst pod střechou '+o.rain);
 assert.ok(!o.ign,'Nezajímá nás zmizí');
 assert.ok(o.wish<40,'Chceme někdy stoupne');
});
