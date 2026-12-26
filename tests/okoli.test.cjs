// Úplný seznam míst: procházení pod tipy ukáže všechno z vybraného druhu a tipy se vybírají ze všech míst, známější mají přednost.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),os=require('os'),path=require('path');
const {JSDOM}=require('jsdom');
const A=path.join(__dirname,'..')+'/',sl=ms=>new Promise(r=>setTimeout(r,ms));
const DATA=JSON.parse(fs.readFileSync(A+'data/places.json','utf8'));
const FILES=JSON.parse(fs.readFileSync(A+'js/start.js','utf8').match(/KD_FILES=(\[.*?\])/)[1]);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const dist=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return Math.sqrt(x*x+y*y)*6371};
const LL=[49.7817,14.1672],el=(id,tags,dy=0,type='node')=>({type,id,lat:LL[0]+dy,lon:LL[1],tags});
// pravidla druhů přímo z build-places.mjs (skript se při importu sám spouští, proto jen vyjmout funkci)
const BP=fs.readFileSync(A+'scripts/build-places.mjs','utf8'),cut=n=>{const a=BP.indexOf(n);return BP.slice(a,BP.indexOf('\n}\n',a)+3)};
const classify=new Function('const re=(s,r)=>r.test(s||"");'+BP.match(/^const POH = .*$/m)[0]+cut('function classify(t)')+'return classify')();
const deps={classify,norm,dist,niceName:t=>t.name,where:()=>({name:'Příbram',kraj:'Středočeský'}),places:[]};
const lib=()=>import('file://'+A+'scripts/vsechna-mista.mjs');

test('úplný seznam: kavárna bez webu projde, dvojníci, soukromá a už známá místa ne',async()=>{
 const V=await lib(),places=[{id:'n9',n:'Kavárna Na rohu',lat:LL[0],lon:LL[1],t:['sladke'],src:'osm'}];
 const L=V.collect([el(1,{amenity:'cafe',name:'Kavárna U mostu'}),el(2,{amenity:'cafe',name:'Kavárna U mostu'},.0003,'way'),el(3,{amenity:'cafe',name:'Kavárna Na rohu'},.001),
  el(4,{leisure:'playground'},.01),el(5,{leisure:'playground',access:'private'},.02),el(6,{amenity:'pub'},.03),el(7,{tourism:'viewpoint'},.04)],{...deps,places});
 assert.deepStrictEqual(L.map(p=>p.id+':'+p.t[0]).sort(),['n4:hriste','n7:vyhlidky','w2:sladke']);
});
test('druhy a skupiny jsou stejné jako v katalogu appky a každý druh se stahuje',async()=>{
 const V=await lib(),K=new Function(fs.readFileSync(A+'js/katalog.js','utf8')+';return CAT')(),q=new Set(V.QUERIES.flatMap(x=>x.k.split(' ')));
 for(const[g,[,s]]of Object.entries(K)){assert.deepStrictEqual(V.GROUPS[g].split(' ').sort(),Object.keys(s).sort(),g);Object.keys(s).forEach(k=>assert.ok(q.has(k),k))}
});
test('výpadek dotazu: místa se vezmou z minulých dat, velký propad nic nepřepíše',async()=>{
 const V=await lib(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'vse-')),mk=n=>Array.from({length:n},(_,i)=>el(100+i,{amenity:'cafe',name:'K'+i},i*.01));
 V.save(dir,{els:[...mk(20),el(1,{tourism:'viewpoint'})],failed:new Set()},deps,'2026-01-01');
 const a=V.save(dir,{els:mk(20),failed:new Set(['vyhlidky'])},deps,'2026-02-01');assert.strictEqual(a.c.vyhlidky,1);assert.strictEqual(a.g,'2026-02-01');
 const b=V.save(dir,{els:mk(3),failed:new Set()},deps,'2026-03-01');assert.strictEqual(b.total,21);assert.strictEqual(b.g,'2026-02-01');
});

async function boot({vse=true,fail=false,state={}}={}){
 const V=await lib(),data=JSON.parse(JSON.stringify(DATA)),els=[...Array.from({length:60},(_,i)=>el(9e9+i,{amenity:'cafe',name:'Zkušební kavárna '+i},i*.0005)),el(8e9,{tourism:'viewpoint'},.002)];
 const {files,meta}=V.pack(V.collect(els,{...deps,places:data.places}),'2026-06-01');if(vse)data.meta.vse=meta;else delete data.meta.vse;
 const d=new JSDOM(fs.readFileSync(A+'index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,''),{runScripts:'outside-only',url:'https://kam-dnes.test/',pretendToBeVisual:true}),w=d.window,errs=[],req=[];
 w.addEventListener('error',e=>errs.push(e.message));w.Element.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 w.fetch=async u=>{u=String(u);req.push(u);const m=/data\/vse\/(\w+)\.json/.exec(u);if(m&&!fail)return {ok:true,json:async()=>JSON.parse(JSON.stringify(files[m[1]]))};throw new Error('offline')};
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 w.localStorage.setItem('kamdnes.app',JSON.stringify({intro:1,onbNo:1,profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:5,needs:[],budget:-1,ints:[],intsA:['hrady','zamky','rozhledny']},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},ask:{maxt:60,tr:'car',from:'home',who:'adults',hrs:6,cats:[],subs:[]},ui:{noFromAsk:1},v:5,...state}));
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.eval(FILES.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i?'\n':'\nlet DATA=JSON.parse('+JSON.stringify(JSON.stringify(data))+');\n')).join('\n')+'\nwindow.T={P,byId,okFind,thin,noTwins,MORE:()=>MORE};');
 await sl(800);return {w,doc:w.document,errs,req,S:()=>JSON.parse(w.localStorage.getItem('kamdnes.app')),close:()=>w.close()}}

const open=async(x,c='')=>{x.doc.querySelector('[data-okc="'+c+'"]').click();await sl(300)};
test('procházení pod tipy ukáže všechny kavárny, i když nejsou v zájmech; do tipů se kvůli tomu nedostanou',async()=>{
 const x=await boot(),{doc}=x;assert.ok(!doc.querySelector('nav [data-v=okoli]'),'jedna sekce');assert.ok(doc.querySelector('#v-dnes #v-okoli'));
 assert.strictEqual(doc.querySelector('#okbody').hidden,true);await open(x,'jidlo');doc.querySelector('[data-okk=sladke]').click();await sl(200);
 const n=+doc.querySelector('#okhead').textContent.replace(/\D.*$/,'');assert.ok(n>=60,'kaváren: '+n);
 assert.ok(!x.w.T.MORE().all.some(r=>r.p.t.includes('sladke')&&!r.p.t.some(k=>['hrady','zamky','rozhledny'].includes(k))),'zájmy dál určují tipy');
 assert.ok(!x.req.filter(u=>/vse/.test(u)).some(u=>/49\.|14\./.test(u)),'dotaz neprozrazuje polohu');
 doc.querySelector('[data-okx]').click();assert.strictEqual(doc.querySelector('#okbody').hidden,true);await sl(300);assert.deepStrictEqual(x.errs,[]);x.close();
});
const intsA=['sladke','hrady','zamky'],prof={kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:5,needs:[],budget:0,ints:[],intsA},ASK={maxt:60,tr:'car',from:'home',who:'adults',hrs:6,wx:'cloud',cats:[],subs:[]};
test('tipy se vybírají i z úplného seznamu, známější místa mají přednost a chybějící údaje jsou na kartě',async()=>{
 const x=await boot({state:{profile:prof,ask:ASK}}),all=x.w.T.MORE().all,i=all.findIndex(r=>r.p.x);
 assert.ok(all.filter(r=>r.p.x).length>=8,'méně známých mezi tipy: '+all.filter(r=>r.p.x).length);assert.ok(i>2,'první méně známé je až '+i);
 assert.ok(all[i].why.some(([v,t])=>v<0&&/otevírací dobu/.test(t)));assert.ok(x.req.filter(u=>/vse/.test(u)).every(u=>/jidlo|kultura/.test(u)),'stahují se jen skupiny podle zájmů');
 assert.deepStrictEqual(x.errs,[]);x.close();
});
test('bez stažených souborů tipy fungují dál jen ze známějších míst',async()=>{
 const x=await boot({fail:true,state:{profile:prof,ask:ASK}});assert.ok(x.w.T.MORE().all.length>5);assert.ok(!x.w.T.MORE().all.some(r=>r.p.x));
 assert.ok(x.req.filter(u=>/vse/.test(u)).length<=4,'nestahuje dokola');assert.match(x.doc.querySelector('.status').textContent,/jen ze známějších míst/);assert.deepStrictEqual(x.errs,[]);x.close();
});
test('dvojníci: kavárna u zámku není dvojník, socha u zámku ano',async()=>{
 const x=await boot(),f=(n,t,d)=>({p:{n,t:[t],lat:LL[0]+d,lon:LL[1]}});
 assert.strictEqual(x.w.T.noTwins([f('Zámek Alfonsov','zamky',0),f('Kavárna Bezinka','sladke',.0005),f('Kavárna Mlejnek','sladke',.0006),f('Socha Flory','pamatniky',.0007),f('Kavárna Bezinka','sladke',.002)]).map(r=>r.p.n).join(),'Zámek Alfonsov,Kavárna Bezinka,Kavárna Mlejnek');x.close();
});
test('místo z úplného seznamu jde uložit a po novém spuštění ho appka zná i bez stažení',async()=>{
 const x=await boot(),{doc}=x;await open(x);
 const q=doc.querySelector('#okq');q.value='kavárna 7';q.dispatchEvent(new x.w.Event('input'));await sl(500);
 doc.querySelector('#oklist [data-ok]').click();await sl(100);doc.querySelector('#sheet [data-wish]').click();
 const s=x.S();assert.strictEqual(s.wish.length,1);assert.strictEqual(s.xp[s.wish[0]].n,'Zkušební kavárna 7');x.close();
 const y=await boot({vse:false,state:{wish:s.wish,xp:s.xp}});y.doc.querySelector('nav [data-v=hist]').click();await sl(200);
 assert.match(y.doc.querySelector('#wish').textContent,/Zkušební kavárna 7/);assert.deepStrictEqual(y.errs,[]);y.close();
});
test('bez úplného seznamu záložka funguje a řekne to; bezejmenné místo dostane jméno podle obce',async()=>{
 const x=await boot({vse:false});await open(x);
 assert.match(x.doc.querySelector('#oknote').textContent,/doplní s nejbližší aktualizací/);assert.ok(x.doc.querySelectorAll('.okr').length>5);x.close();
 const y=await boot();await open(y);const q=y.doc.querySelector('#okq');q.value='vyhlidka dobris';q.dispatchEvent(new y.w.Event('input'));await sl(500);
 assert.match(y.doc.querySelector('.okr b').textContent,/^Vyhlídka, Dobříš/);y.close();
});
