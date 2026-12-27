// Jeden seznam pro všechno: bez výběru tipy podle zájmů, po výběru druhu všechna taková místa; pořadí podle všeho, co appka ví.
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

// pevný čas (sobota 13. 6. 2026 10:00), aby výsledky nezávisely na denní době; hour = jiná hodina
const NOW=Date.parse('2026-06-13T10:00:00');
async function boot({hour=10,vse=true,fail=false,state={}}={}){
 const V=await lib(),data=JSON.parse(JSON.stringify(DATA)),els=[...Array.from({length:60},(_,i)=>el(9e9+i,{amenity:'cafe',name:'Zkušební kavárna '+i},i*.0005)),el(8e9,{tourism:'viewpoint'},.002)];
 const {files,meta}=V.pack(V.collect(els,{...deps,places:data.places}),'2026-06-01');if(vse)data.meta.vse=meta;else delete data.meta.vse;
 const d=new JSDOM(fs.readFileSync(A+'index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,''),{runScripts:'outside-only',url:'https://kam-dnes.test/',pretendToBeVisual:true}),w=d.window,errs=[],req=[];
 w.addEventListener('error',e=>errs.push(e.message));w.Element.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.SVGSVGElement.prototype.createSVGRect=()=>({});
 const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?null:(typeof k==='string'?(()=>{}):undefined)});w.HTMLCanvasElement.prototype.getContext=()=>ctx;
 w.fetch=async u=>{u=String(u);req.push(u);const m=/data\/vse\/(\w+)\.json/.exec(u);if(m&&!fail)return {ok:true,json:async()=>JSON.parse(JSON.stringify(files[m[1]]))};throw new Error('offline')};
 if(!w.crypto.subtle)Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 w.localStorage.setItem('kamdnes.app',JSON.stringify({intro:1,onbNo:1,profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:5,needs:[],budget:-1,ints:[],intsA:['hrady','zamky','rozhledny']},hist:[],wish:[],ign:[],snooze:{},znn:[],zn:[],pass:{},ask:{maxt:60,tr:'car',from:'home',who:'adults',hrs:6,cats:[],subs:[]},ui:{noFromAsk:1,so:'fit'},v:5,...state}));
 w.eval('(()=>{const T='+(NOW+(hour-10)*36e5)+',D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(T)}static now(){return T}}window.Date=FD})()');
 for(const f of ['vendor/leaflet/leaflet.js','config.js','stack.js'])w.eval(fs.readFileSync(A+f,'utf8'));
 w.eval(FILES.map((f,i)=>fs.readFileSync(A+'js/'+f,'utf8')+(i?'\n':'\nlet DATA=JSON.parse('+JSON.stringify(JSON.stringify(data))+');\n')).join('\n')+'\nwindow.T={P,byId,thin,noTwins,MORE:()=>MORE,BEST:()=>BEST,LATER:()=>LATER,run,S:()=>S,ev:c=>eval(c)};');
 await sl(800);return {w,doc:w.document,errs,req,S:()=>JSON.parse(w.localStorage.getItem('kamdnes.app')),close:()=>w.close()}}

const click=async(x,s,ms=700)=>{x.doc.querySelector(s).click();await sl(ms)},food=async x=>{await click(x,'#cats [data-k=jidlo]');await click(x,'#subs [data-k=sladke]')};
test('po výběru druhu seznam ukáže všechny kavárny, i když nejsou v zájmech; bez výběru platí zájmy',async()=>{
 const x=await boot({state:{profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:5,needs:[],budget:0,ints:[],intsA:['hrady','zamky','rozhledny']},ask:{maxt:60,tr:'car',from:'home',who:'adults',hrs:6,cats:[],subs:[]}}}),{doc,w}=x;
 assert.ok(!doc.querySelector('#v-okoli,[data-hplan],#askgo'),'žádná druhá sekce ani vlastní výlet');
 assert.ok(!w.T.MORE().all.some(r=>r.p.t.every(k=>k==='sladke')),'zájmy určují tipy');
 await food(x);const all=w.T.MORE().all,ids=new Set([...all.map(r=>r.p.id),...w.T.LATER().map(l=>l[0].id)]);
 assert.ok([...Array(60)].every((_,i)=>[...ids].some(id=>w.T.byId[id].n==='Zkušební kavárna '+i)),'je jich všech 60');
 assert.ok(all.every(r=>r.p.t.includes('sladke')),'nic jiného než kavárny');
 assert.ok(!x.req.filter(u=>/vse/.test(u)).some(u=>/49\.|14\./.test(u)),'dotaz neprozrazuje polohu');
 await click(x,'#lso [data-k=near]',100);const t=w.T.MORE().all.map(r=>r.t);assert.ok(t.every((v,i)=>!i||v>=t[i-1]),'řazení Nejblíž');
 await click(x,'#lview [data-k=map]',150);assert.ok(!doc.querySelector('#mapw').hidden&&doc.querySelector('#res').hidden);await click(x,'#lview [data-k=list]',50);
 await click(x,'#cats [data-k=""]');await click(x,'#lso [data-k=fit]',100);assert.ok(!w.T.MORE().all.some(r=>r.p.t.every(k=>k==='sladke')),'zpět na zájmy');
 assert.deepStrictEqual(x.errs,[]);x.close();
});
test('pořadí v seznamu počítá s historií, Nezajímá a limity; Nezajímá a Dnes ne v nabídce nejsou',async()=>{
 const x=await boot({state:{profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:5,needs:[],budget:0,ints:[],intsA:['hrady','zamky','rozhledny']},ask:{maxt:30,tr:'car',from:'home',who:'adults',hrs:6,cats:[],subs:[]}}}),{doc,w}=x;await food(x);
 const id=n=>Object.values(w.T.byId).find(p=>p.n==='Zkušební kavárna '+n).id,S=w.T.S();S.wish=[id(30)];S.ign=[id(5)];S.hist=[{p:id(7),d:'2020-01-01',r:1}];await w.T.run();
 const ix=n=>w.T.MORE().all.findIndex(r=>r.p.id===id(n));assert.ok(ix(30)>=0&&ix(30)<ix(29),'Na později výš');assert.strictEqual(ix(7),-1,'co se minule nelíbilo, mezi nejvhodnější nepatří');assert.match(doc.querySelector('#later summary').textContent,/Méně vhodné/);assert.strictEqual(ix(5),-1);
 assert.ok(!w.T.LATER().some(l=>l[0].id===id(5)),'Nezajímá není ani dole');S.snooze={[id(6)]:'2999-01-01'};await w.T.run();assert.ok(ix(6)<0&&!w.T.LATER().some(l=>l[0].id===id(6)),'Dnes ne taky ne');
 const q=doc.querySelector('#q');q.value='zkušební kavárna 5';q.dispatchEvent(new w.Event('input'));await sl(100);doc.querySelector('#qlist [data-show="'+id(5)+'"]').click();assert.match(doc.querySelector('#sheet .note').textContent,/Nezajímá/);doc.querySelector('#sheet [data-unign]').click();await sl(300);assert.ok(ix(5)>=0,'vráceno');assert.ok(doc.querySelector('#sheet').hidden);
 assert.deepStrictEqual(x.errs,[]);x.close();
});
test('volby jdou měnit opakovaně, hned se propíšou, vydrží znovuotevření a druhý den se vrátí na výchozí',async()=>{
 const x=await boot(),{doc}=x;
 for(const k of ['when','more','time','way','from']){doc.querySelector('[data-fp='+k+']').click();assert.ok(!doc.querySelector('[data-fpan='+k+']').hidden,k);assert.strictEqual(doc.querySelectorAll('.fpan:not([hidden])').length,1)}
 for(const v of ['tom','sat','today','tom']){await click(x,'#when [data-k='+v+']',30);assert.ok(doc.querySelector('#ask').isConnected)}
 await click(x,'#vibe [data-k=out]');assert.match(doc.querySelector('[data-fp=when]').textContent,/Zítra/);assert.match(doc.querySelector('[data-fp=more]').textContent,/1 změněné/);
 const s=x.S();x.close();const y=await boot({state:s});assert.strictEqual(y.S().ask.when,'tom');y.doc.querySelector('[data-freset]').click();await sl(400);assert.strictEqual(y.S().ask.when,'today');assert.strictEqual(y.S().ask.vibe,'any');y.close();
 const z=await boot({state:{...s,askT:NOW-864e5}});assert.strictEqual(z.w.T.S().ask.when,'today');assert.strictEqual(z.w.T.S().ask.tr,s.ask.tr);z.close();
});
test('Zájmy a potřeby: změna v nastavení se po uložení hned projeví v tipech i v řádku pod volbami',async()=>{
 const x=await boot({state:{profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:10,needs:[],budget:0,ints:[],intsA:['hrady','zamky','rozhledny','muzea']},ask:{maxt:90,tr:'car',from:'home',who:'adults',hrs:8,cats:[],subs:[]}}}),{doc,w}=x,ev=(s,v,t)=>{const e=doc.querySelector(s);e.value=v;e.dispatchEvent(new w.Event(t))};
 const set=async f=>{doc.querySelector('#fprof [data-goto=zajmy]').click();await sl(100);assert.ok(!doc.querySelector('#g-zajmy').hidden);f();doc.querySelector('#dbar [data-ds]').click();doc.querySelector('nav [data-v=dnes]').click();await sl(700);return doc.querySelector('#fprof').textContent};
 const all=()=>[...w.T.MORE().all],s0=Object.fromEntries(all().map(r=>[r.p.id,r.s]));assert.ok(all().some(r=>r.p.t.includes('muzea')));assert.ok(all().some(r=>r.p.price>0));
 assert.match(await set(()=>doc.querySelector('#ints [data-k=muzea]').click()),/hrady, zámky, rozhledny/i);assert.ok(!all().some(r=>r.p.t.every(k=>k==='muzea')),'odebraný zájem zmizí');
 assert.match(await set(()=>{ev('#walk','2','input');ev('#walk','2','change')}),/pěšky do 2 km/);assert.ok(w.T.LATER().some(l=>l[3]==='walk'),'moc chůze jde na konec');
 assert.match(await set(()=>doc.querySelector('#needs [data-k=o]').click()),/občerstvení/);assert.ok(all().some(r=>r.p.fac.includes('o')&&r.s>s0[r.p.id])&&all().some(r=>r.p.fac&&!r.p.fac.includes('o')&&r.s<s0[r.p.id]),'potřeby mění pořadí');
 assert.match(await set(()=>ev('#budget','-1','change')),/zdarma/);assert.ok(!all().some(r=>r.p.price>0));assert.ok(w.T.LATER().some(l=>l[3]==='price'));
 assert.deepStrictEqual(x.errs,[]);x.close();
});
test('Nejblíž: všechna místa bez ohledu na zájmy a od nejbližšího; Nejvhodnější jen podle zájmů; Nezajímá není nikde',async()=>{
 const x=await boot({state:{profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:10,needs:[],budget:-1,ints:[],intsA:['hrady','zamky','rozhledny']},ask:{maxt:60,tr:'car',from:'home',who:'adults',hrs:6,cats:[],subs:[]},ui:{noFromAsk:1}}}),{doc,w}=x,all=()=>w.T.MORE().all;await sl(400);
 assert.strictEqual(doc.querySelector('#lso [data-k=near]').getAttribute('aria-pressed'),'true','výchozí jsou všechna');
 const a=all();assert.ok(a.filter(r=>/^Zkušební kavárna/.test(r.p.n)).length===60,'i kavárny mimo zájmy');assert.ok(a.some(r=>r.p.price>0),'i placená');assert.ok(a.every((r,i)=>!i||r.t>=a[i-1].t));
 assert.ok(w.T.BEST().every(r=>r.p.t.some(k=>['hrady','zamky','rozhledny'].includes(k))),'tipy nahoře jen podle zájmů');
 const it=doc.querySelector('#runlist .item');assert.match(doc.querySelector('#lhead').textContent,/v okolí/);const num=k=>+doc.querySelector('#lso [data-k='+k+'] small').textContent.replace(/\D/g,'');assert.ok(num('near')>num('fit')&&num('fit')>0,'počty na kartách: '+num('near')+' a '+num('fit'));assert.ok(it);const id=[...doc.querySelectorAll('#runlist .item')].find(e=>/kavárn/i.test(e.textContent)).dataset.id;assert.match(doc.querySelector('#runlist .item[data-id="'+id+'"]').textContent,/Mimo vaše zájmy|se nehodí/);
 doc.querySelector('#runlist .item[data-id="'+id+'"] [data-ign]').click();await w.T.run();assert.ok(!all().some(r=>r.p.id===id),'Nezajímá zmizí i odsud');
 await click(x,'#lso [data-k=fit]');assert.ok(!all().some(r=>r.p.t.every(k=>k==='sladke')));assert.match(doc.querySelector('#lhead').textContent,/pro vás/);assert.strictEqual(x.S().ui.so,'fit','volba se pamatuje');
 await click(x,'#lso [data-k=near]');await click(x,'#cats [data-k=jidlo]');assert.ok(all().every(r=>r.p.t.some(k=>['sladke','pivovary','vino','speciality','restaurace','farmobchody','samosber','syrarny'].includes(k))));
 assert.deepStrictEqual(x.errs,[]);x.close();
});
const PR=(o={})=>({kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:10,needs:[],budget:0,ints:[],intsA:['hrady','zamky','rozhledny'],...o}),AS=(o={})=>({maxt:60,tr:'car',from:'home',who:'adults',cats:[],subs:[],...o});
test('po půlnoci počítá appka rovnou s ránem, večer se zítřkem',async()=>{
 let x=await boot({hour:0.5,state:{profile:PR(),ask:AS()}});let r=x.w.T.ev('({w:S.ask.when,at:S.ask.at,h:S.ask.hrs,n:BEST.length})');assert.deepStrictEqual({...r},{w:'today',at:480,h:12,n:3});x.close();
 x=await boot({hour:21,state:{profile:PR(),ask:AS()}});r=x.w.T.ev('({w:S.ask.when,at:S.ask.at,n:BEST.length,set:askSet()})');assert.deepStrictEqual({...r},{w:'tom',at:480,n:3,set:false});
 x.doc.querySelector('#when [data-k=today]').click();await sl(500);r=x.w.T.ev('({w:S.ask.when,win:S.ask.win,at:S.ask.at})');assert.deepStrictEqual({...r},{w:'today',win:'p',at:'now'});assert.deepStrictEqual(x.errs,[]);x.close();
});
test('čas od–do: bez dětského režimu ve výchozím stavu, vlastní okna se pamatují a navazují',async()=>{
 const x=await boot({hour:12.5,state:{profile:PR(),ask:AS()}}),{doc}=x;assert.deepStrictEqual([...doc.querySelectorAll('#ask .winui [data-win]')].map(b=>b.textContent),['Celý den8–20','Pár hodinasi 3 h','Vlastníod–do']);assert.match(doc.querySelector('#ask .winui').textContent,/Dnes zbývá 7 h 30 min i s cestou zpět/);doc.querySelector('#ask [data-infw=time]').click();assert.match(doc.querySelector('#shb').textContent,/Pár hodin je kratší výlet asi na 3 hodiny/);doc.querySelector('#sheet').hidden=true;
 assert.match(doc.querySelector('[data-fp=time]').textContent,/Celý den do\s20/);assert.strictEqual(x.w.T.ev('S.ask.hrs'),7.5);
 let r=x.w.T.ev(`(()=>{S.profile.wins=[{n:'Před spaním',w:[540,720]},{n:'Po spaní',w:[900,1140]}];S.ask.win='w:Před spaním';winFix();return {e:WEFF,at:S.ask.at,h:S.ask.hrs,win:S.ask.win}})()`);assert.deepStrictEqual({...r},{e:'w:Po spaní',at:900,h:4,win:'w:Před spaním'});
 r=x.w.T.ev(`(()=>{S.ask.when='tom';winFix();return {e:WEFF,at:S.ask.at,h:S.ask.hrs}})()`);assert.deepStrictEqual({...r},{e:'w:Před spaním',at:540,h:3});
 r=x.w.T.ev(`(()=>{const l=[];const p=BEST[0].p;S.ask.maxt=180;const far={...p,id:'far',lat:p.lat+.8,stay:90};score(far,start().ll,l);return l.map(z=>z[1])})()`);assert.ok(r.some(z=>/do 12:00 se nestihnete vrátit/.test(z)),String(r));
 assert.deepStrictEqual(x.errs,[]);x.close();
});
test('kdo jede: jména, rychlé volby, tipy podle věku dětí, které jedou, a zápis návštěvy',async()=>{
 const x=await boot({state:{profile:PR({ad:[{n:'Petr'},{n:'Jana'}],kids:[{n:'Ema',y:2023},{n:'Tom',y:2011}],ints:['hrady','zamky','rozhledny'],stroller:true}),ask:AS({who:'kids'})}}),{doc}=x,c=s=>doc.querySelector('#ask .whoui '+s).click();
 assert.deepStrictEqual([...doc.querySelectorAll('#ask .whoui [data-wk]')].map(b=>b.textContent),['Petr','Jana','Ema (3)','Tom (15)']);assert.match(doc.querySelector('[data-fp=who]').textContent,/Všichni/);
 c('[data-wk="k:Ema"]');c('[data-wk="a:Jana"]');let r=x.w.T.ev('({y:KIN().map(k=>k.n).join(),k:kocar(),w:JSON.stringify(hWho()),who:S.ask.who})');assert.deepStrictEqual({...r},{y:'Tom',k:false,w:'{"w":"fam","ka":["Petr"],"kk":["Tom"]}',who:'kids'});
 c('[data-wk="k:Tom"]');assert.strictEqual(x.w.T.ev('S.ask.who'),'adults');c('[data-wk="a:Petr"]');assert.strictEqual(x.w.T.ev('AIN().join()'),'Petr','aspoň jeden jede');
 c('[data-wq="k:"]');c('[data-wq="a:"]');assert.strictEqual(x.w.T.ev('S.ask.off.length+S.ask.who'),'0kids');await sl(400);assert.deepStrictEqual(x.errs,[]);x.close();
});
test('kdo jede: šedesát lidí má pevný seznam s hledáním a formulář zůstane krátký',async()=>{
 const ad=[...Array(8)].map((_,i)=>({n:'Vedoucí '+i})),kids=[...Array(52)].map((_,i)=>({n:'Dítě č. '+(i+1),y:2014+i%5}));
 const x=await boot({state:{profile:PR({ad,kids,ints:['hrady','zamky','rozhledny']}),ask:AS({who:'kids'})}}),{doc}=x,u=doc.querySelector('#ask .whoui');
 assert.ok(u.querySelector('.whol.wbig'));assert.match(x.w.T.ev('whoSub()'),/^Jede 60: Vedoucí 0, Vedoucí 1, Vedoucí 2 a další$/);
 const s=u.querySelector('.whos');s.value='dite c. 52';s.dispatchEvent(new x.w.Event('input',{bubbles:true}));const vis=()=>[...u.querySelectorAll('[data-wk]')].filter(b=>!b.hidden);assert.strictEqual(vis().length,1);
 vis()[0].click();assert.strictEqual(vis().length,1,'hledání po výběru zůstane');assert.match(x.w.T.ev('whoSub()'),/^Jede 59 z 60/);assert.match(u.textContent,/Děti \(51 z 52\)/);
 await sl(400);assert.deepStrictEqual(x.errs,[]);x.close();
});
test('skóre: je na kartách, řadí Nejvhodnější a rozpis se přesně sečte',async()=>{
 const x=await boot({state:{profile:PR(),ask:AS(),ui:{noFromAsk:1,so:'fit'}}}),{doc}=x;
 const r=x.w.T.ev(`(()=>{const bad=[...FITR.ok,...FITR.wr].filter(r=>{const x=scSplit(r.p);return !x||x.s!==r.s||50+x.b.reduce((a,z)=>a+z[0],0)!==r.s}).map(r=>r.p.n),o=FITR.ok.slice(3).map(r=>r.s);return {bad:bad.join(),n:FITR.ok.length,ost:FITR.ok.some(r=>scSplit(r.p).b.some(z=>z[1]==='ostatní')),ord:o.every((s,i)=>!i||o[i-1]>=s),brk:BRK}})()`);
 assert.deepStrictEqual({...r,n:0},{bad:'',n:0,ost:false,ord:true,brk:null});assert.ok(r.n>3);
 const b=doc.querySelector('#home .hcard [data-scb]');assert.match(b.textContent,/^\d+ bod/);b.click();assert.match(doc.querySelector('#sht').textContent,/^Skóre: /);assert.ok(doc.querySelector('#shb .sum').textContent.includes(b.textContent));
 assert.ok(doc.querySelector('.item [data-scb]'));assert.deepStrictEqual(x.errs,[]);x.close();
});
test('mimo zájmy: nikdy na první příčce, i když je vybráno víc druhů nebo je místo na později; v bodech je to vidět',async()=>{
 const x=await boot({state:{profile:PR({budget:0,ints:[],intsA:['hrady','zamky','rozhledny']}),ask:AS({maxt:60,hrs:8})}}),{ev}=x.w.T,S=ev('S'),inn=r=>r.p.t.some(k=>['hrady','zamky','rozhledny'].includes(k));
 for(const [cats,multi] of [[[],'one'],[Object.keys(ev('CAT')),'one'],[['kultura'],'one'],[Object.keys(ev('CAT')),'two']]){S.ask.cats=cats;S.ask.multi=multi;
  S.wish=ev('NEAR').filter(r=>!inn(r)).slice(0,5).map(r=>r.p.id);await ev('run()');const ok=ev('FITR').ok,B=ev('BEST');
  assert.ok(inn(B[0])&&inn(ok[0]),cats.length+multi);if(multi==='one'){const l=ok.slice(3).filter(r=>!S.wish.includes(r.p.id)).map(inn);assert.ok(l.lastIndexOf(true)<l.indexOf(false)||!l.includes(false),'nejdřív zájmy')}}
 S.ask.multi='one';S.ask.cats=Object.keys(ev('CAT'));S.wish=[];await ev('run()');const o=ev('FITR').ok.find(r=>!inn(r));assert.ok(ev('scSplit')(o.p).b.some(([v,t])=>v===-30&&/mimo vaše zájmy/.test(t)));
 S.ask.cats=['jidlo'];await ev('run()');assert.ok(ev('FITR').ok.length>20&&!ev('FITR').ok[0].out,'vybraná skupina bez zájmů se nesráží');
 const ch=[...x.doc.querySelectorAll('#cats button')].map(b=>b.dataset.k);assert.strictEqual(ch.at(-1),'*');assert.strictEqual(ch[0],'');
 assert.deepStrictEqual(x.errs,[]);x.close();
});
test('zájmy dospělých: když jede rodina bez dětí a dospělí nic nastaveného nemají, platí rodinné bez čistě dětských míst',async()=>{
 const x=await boot({state:{profile:PR({kids:[{n:'Eda',a:3}],ints:['hrady','zamky','rozhledny','hriste'],intsA:[]}),ask:AS({who:'adults',off:['k:Eda'],maxt:60})}}),{ev}=x.w.T;
 assert.deepStrictEqual([...ev('IK()')],['hrady','zamky','rozhledny']);ev("S.profile.intsA=['muzea']");assert.deepStrictEqual([...ev('IK()')],['muzea']);x.close();
});
test('učení: známka 3 ani hromadný zápis nejsou špatné hodnocení, nedávno nelíbené klesne, smajlíky jen od dětí, které jedou',async()=>{
 const x=await boot({state:{profile:PR({kids:[{n:'Eda',a:3},{n:'Ota',a:9}],budget:0,ints:['hrady','zamky','rozhledny'],intsA:[]}),ask:AS({who:'kids',maxt:60,hrs:8})}}),{ev}=x.w.T,S=ev('S'),B=ev('FITR').ok.slice(0,3).map(r=>r.p),p=B[0];
 const pts=h=>{S.hist=h;ev('igCount()');return ev('scSplit')(p).s},n0=pts([]),old='2025-06-01',now='2026-06-08';
 assert.strictEqual(pts([{p:p.id,d:old,r:3,again:false,src:'znamky'}]),n0-16);assert.strictEqual(pts([{p:p.id,d:old,r:3,again:false}]),n0-16);
 assert.strictEqual(pts([{p:p.id,d:old,r:1,again:false}]),n0-27);assert.strictEqual(pts([{p:p.id,d:now,r:1,again:false}]),n0-27);assert.strictEqual(pts([{p:p.id,d:old,r:5,again:true}]),n0);
 const like=h=>{S.hist=h;ev('igCount()');return Object.keys(ev('LIKE')).length};assert.strictEqual(like(B.map(q=>({p:q.id,d:old,r:3,src:'znamky'}))),0);assert.ok(like(B.map(q=>({p:q.id,d:old,r:5})))>0);
 S.hist=[];S.pass={Ota:Object.fromEntries(B.map(q=>[q.id,3]))};ev('igCount()');assert.ok(Object.keys(ev('KLIKE')).length);S.ask.off=['k:Ota'];ev('igCount()');assert.strictEqual(Object.keys(ev('KLIKE')).length,0);
 assert.deepStrictEqual(x.errs,[]);x.close();
});
test('mapa celé ČR ukáže jen opravdu známá místa',async()=>{
 const x=await boot({state:{profile:PR({}),ask:AS({})}}),{ev}=x.w.T;await click(x,'#allp',200);const n=ev('ALL').getLayers().length;
 assert.ok(n>=20&&n<1500&&n<ev('P').length,'počet '+n);assert.match(x.doc.querySelector('#mapnote').textContent,/ známějších míst/);await click(x,'#allp',100);assert.deepStrictEqual(x.errs,[]);x.close();
});
test('blízkost: u jídla rozhoduje víc než u ostatních míst a štítek říká důvod',async()=>{
 const x=await boot({});const r=x.w.T.ev(`(()=>{ANYK=true;const b=BEST[0].p,near=start().ll,mk=(t,d)=>({...b,id:'t'+t+d,t:[t],lat:near[0]+d,lon:near[1]});const s=(t,d)=>score(mk(t,d),near,[]).s;return {food:s('sladke',.02)-s('sladke',.15),hrad:s('hrady',.02)-s('hrady',.15),top:BEST[0].s===Math.max(...BEST.map(x=>x.s))&&/^náš nejlepší tip/.test(BEST[0].lab),lab:labWhy({why:[[13,'blízko, 10 min cesty'],[14,'baví vás: zámky'],[12,'novinka']]})}})()`);
 assert.ok(r.hrad>=3,'hrad '+r.hrad);assert.ok(r.top,'štítek má první karta');assert.ok(r.food>=r.hrad+3,JSON.stringify(r));assert.strictEqual(r.lab,': blízko a podle zájmů');assert.deepStrictEqual(x.errs,[]);x.close();
});
test('jaký výlet: bez volby nedává body, po volbě ano a stará předvyplněná nálada zmizí',async()=>{
 const x=await boot({state:{profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:10,needs:[],budget:0,ints:[],intsA:['hrady','zamky','rozhledny']},ask:{mood:'p',maxt:60,tr:'car',from:'home',who:'adults',hrs:6,cats:[],subs:[]},askT:NOW-6e4}});
 const r=x.w.T.ev(`(()=>{const p=BEST[0].p,m=p.m[0],w=()=>score(p,start().ll,[]),o={mood:S.ask.mood,s0:w().s};S.ask.mood=m;o.s1=w().s;o.t=w().why.map(z=>z[1]).includes(MOODW[m]);return o})()`);
 assert.strictEqual(r.mood,'n');assert.strictEqual(r.s1-r.s0,14);assert.ok(r.t);assert.match(x.doc.querySelector('#mood').textContent,/Nerozhoduje.*V klidu/);assert.deepStrictEqual(x.errs,[]);x.close();
});
test('vyrazit jde z jiné obce',async()=>{
 const x=await boot(),{doc,w}=x;doc.querySelector('[data-fp=from]').click();const i=doc.querySelector('#fobec');i.value='Telč';i.dispatchEvent(new w.Event('input'));
 const b=doc.querySelector('.fob .opick [data-oi]');assert.ok(b);b.click();await sl(400);assert.strictEqual(x.S().ask.from,'ob');assert.match(doc.querySelector('[data-fp=from]').textContent,/Telč/);assert.deepStrictEqual(x.errs,[]);x.close();
});
test('když nic nevychází, appka řekne proč a jedním klepnutím ukáže všechna místa v okolí',async()=>{
 // pěšky do čtvrt hodiny a jen hrady: v dosahu nic takového není
 const x=await boot({state:{profile:{kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:5,needs:[],budget:0,ints:[],intsA:['safari','akvaria','lanovky']},ask:{maxt:15,tr:'walk',from:'home',who:'adults',hrs:6,cats:[],subs:[]}}}),{doc,w}=x;
 const h=doc.querySelector('.hlp');assert.ok(h);assert.match(h.textContent,/nevychází|málo/);const b=h.querySelector('[data-fix=all]');assert.match(b.textContent,/všechna místa v okolí/);
 b.click();await sl(900);assert.ok(w.T.MORE().all.length+w.T.LATER().length>=10,'ukáže se: '+w.T.MORE().all.length);assert.strictEqual(x.S().ui.so,'near');assert.ok(doc.querySelectorAll('#res .item,#res .okr').length>3);assert.deepStrictEqual(x.errs,[]);x.close();
});
const intsA=['sladke','hrady','zamky'],prof={kids:[],addr:'Dobříš',ll:LL,lls:'gps',saved:[],walk:5,needs:[],budget:0,ints:[],intsA},ASK={maxt:60,tr:'car',from:'home',who:'adults',hrs:6,wx:'cloud',cats:[],subs:[]};
test('tipy se vybírají i z úplného seznamu, známější místa mají přednost a chybějící údaje jsou na kartě',async()=>{
 const x=await boot({state:{profile:prof,ask:ASK}}),all=x.w.T.MORE().all,i=all.findIndex(r=>r.p.x);
 assert.ok(all.filter(r=>r.p.x).length>=8,'méně známých mezi tipy: '+all.filter(r=>r.p.x).length);assert.ok(i>2,'první méně známé je až '+i);
 assert.ok(all[i].why.some(([v,t])=>v<0&&/otevírací dobu/.test(t)));assert.deepStrictEqual(x.errs,[]);x.close();
});
test('bez stažených souborů tipy fungují dál jen ze známějších míst',async()=>{
 const x=await boot({fail:true,state:{profile:prof,ask:ASK}});assert.ok(x.w.T.MORE().all.length>5);assert.ok(!x.w.T.MORE().all.some(r=>r.p.x));
 assert.ok(x.req.filter(u=>/vse/.test(u)).length<=6,'každý soubor nejvýš jednou, ne dokola');assert.match(x.doc.querySelector('.status').textContent,/zatím jen část míst/);assert.deepStrictEqual(x.errs,[]);x.close();
});
test('dvojníci: kavárna u zámku není dvojník, socha u zámku ano',async()=>{
 const x=await boot(),f=(n,t,d)=>({p:{n,t:[t],lat:LL[0]+d,lon:LL[1]}});
 assert.strictEqual(x.w.T.noTwins([f('Zámek Alfonsov','zamky',0),f('Kavárna Bezinka','sladke',.0005),f('Kavárna Mlejnek','sladke',.0006),f('Socha Flory','pamatniky',.0007),f('Kavárna Bezinka','sladke',.002)]).map(r=>r.p.n).join(),'Zámek Alfonsov,Kavárna Bezinka,Kavárna Mlejnek');x.close();
});
test('místo z úplného seznamu jde uložit a po novém spuštění ho appka zná i bez stažení',async()=>{
 const x=await boot(),{doc}=x,q=doc.querySelector('#q');q.dispatchEvent(new x.w.Event('focus'));await sl(200);q.value='zkušební kavárna 7';q.dispatchEvent(new x.w.Event('input'));await sl(100);
 doc.querySelector('#qlist [data-show]').click();await sl(100);doc.querySelector('#sheet [data-wish]').click();
 const s=x.S();assert.strictEqual(s.wish.length,1);assert.strictEqual(s.xp[s.wish[0]].n,'Zkušební kavárna 7');x.close();
 const y=await boot({vse:false,state:{wish:s.wish,xp:s.xp}});y.doc.querySelector('nav [data-v=hist]').click();await sl(200);
 assert.match(y.doc.querySelector('#wish').textContent,/Zkušební kavárna 7/);assert.deepStrictEqual(y.errs,[]);y.close();
});
test('bez úplného seznamu výběr druhu funguje a appka to řekne; bezejmenné místo dostane jméno podle obce',async()=>{
 const x=await boot({vse:false});await click(x,'#cats [data-k=kultura]');assert.match(x.doc.querySelector('.status').textContent,/doplní s nejbližší aktualizací/);assert.ok(x.w.T.MORE().all.length+x.w.T.LATER().length>5);x.close();
 const y=await boot({state:{ui:{noFromAsk:1,so:'near'}}});await click(y,'#cats [data-k=vyhledy]');await click(y,'#subs [data-k=vyhlidky]');
 assert.match(y.doc.querySelector('#res').textContent,/Vyhlídka, Dobříš/);y.close();
});
