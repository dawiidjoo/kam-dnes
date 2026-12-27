// Osm nezbytných potřeb: společné opravy, víme/nevíme, spojení, poslat tip, nahlásit chybu, záloha, vlastní seznamy.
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

const OP=JSON.parse(fs.readFileSync(A+'data/opravy.json','utf8'));

test('společné opravy: místa existují, otevírací dobu umíme přečíst každý den v roce',async()=>{
 const {x}=await boot(base());const D=x('DATA'),ids=new Set(D.places.map(p=>p.id)),known=new Set(['oh','price','pa','pf','web','fac','no','sez','mon','gone','v','z']);
 for(const [id,o] of Object.entries(OP.m)){if(D.places.length>1000)assert.ok(ids.has(id),id);assert.ok(Object.keys(o).every(k=>known.has(k)),id);assert.ok(o.z,'zdroj '+id);
  if(o.oh)for(let n=0;n<365;n+=1){x('window.__o='+JSON.stringify(o.oh));const r=x(`(()=>{let h=null;for(const r of window.__o.split(';')){const q=ohRule(r,new Date(2027,0,${1+n}));if(q)h=q}return 1})()`);assert.strictEqual(r,1)}}
 assert.strictEqual(x("ohDay('Nov-Feb 09:00-16:00; Mar 10:00-17:00',new Date(2027,0,5)).txt"),'9:00–16:00'.replace('9','09'),'hodina po měsíci není den');
 assert.strictEqual(x("ohDay('Jan 09:00-16:00; Apr unknown',new Date(2027,3,5))"),null,'neznámé období není zavřeno');
 x("window.__j="+JSON.stringify({m:{karlstejn:{price:780,pa:300,no:'k',fac:'d',v:'2026-12',oh:'Tu-Su 09:00-17:00'},zoopraha:{gone:1}}}));x('opravy(DATA,window.__j)');
 assert.strictEqual(x("priceTxt(byId.karlstejn)"),'asi 300 Kč na osobu');assert.strictEqual(x("needSt(byId.karlstejn,'k')+','+needSt(byId.karlstejn,'d')+','+needSt(byId.karlstejn,'b')"),'-1,1,0');
 x("S.ask.maxt=180;S.ask.multi='all'");await x('run()');assert.ok(!x('FITR').ok.some(r=>r.p.id==='zoopraha'),'zrušené místo se nenabízí');assert.ok(x("!!byId.zoopraha"),'v historii zůstane')});

test('karta: potřeby ano/není/nevíme, neznámý údaj s odkazem, spojení tam a zpět bez domova',async()=>{
 const {doc,x,S,err}=await boot(base({needs:['w','d','k']},{ask:{...base().ask,tr:'pt',maxt:180}}));await x('run()');await sl(100);
 const it=doc.querySelector('#runlist .item');assert.ok(it);assert.match(it.querySelector('.kn').textContent,/WC: (ano|není|nevíme)/);
 const l=[...it.querySelectorAll('.acts a')].map(a=>[a.textContent,a.href]).filter(a=>/idos/.test(a[1]));assert.ok(l.length>=1);
 for(const [,h] of l){assert.ok(!/Domov/.test(decodeURIComponent(h)));assert.match(h,/date=13\.6\.2026&time=\d+:\d\d/)}
 assert.match(it.querySelector('.meta.main').textContent,/odhad/);assert.ok(it.querySelectorAll(':scope .why:not(details .why) span').length<=2,'nejvýš jeden důvod a jedna výhrada');
 assert.match(x("unkRow({id:'x',n:'Test',t:['muzea'],lat:50,lon:14,price:null})"),/Nevíme otevírací dobu ani cenu.*Mapy\.com/);
 assert.deepStrictEqual(err,[]);void S});

test('poslat tip a otevřít ho u kamaráda',async()=>{
 const {w,doc,x,err}=await boot(base());let t='';Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async s=>{t=s}},configurable:true});
 await x('run()');const b=doc.querySelector('#runlist [data-send]'),id=b.dataset.send;b.click();await sl(50);assert.ok(t.includes('http://localhost/#misto='+encodeURIComponent(id)),t);assert.ok(!/Chodov|Domov/.test(t));
 await x("openShared("+JSON.stringify(id)+")");await sl(100);assert.ok(!doc.querySelector('#sheet').hidden);
 const n=await boot(null);await n.x("openShared('karlstejn')");await sl(50);const s=n.doc.querySelector('#sheet');assert.ok(!s.hidden);assert.match(s.textContent,/Karlštejn/);assert.ok(!/cesta/.test(s.querySelector('.main').textContent),'bez domova žádné časy');
 assert.deepStrictEqual(err.concat(n.err),[])});

test('nahlásit chybu: předvyplněný e-mail bez osobních údajů',async()=>{
 const {w,doc,x}=await boot(base());x("window.KAMDNES_CONFIG.repUrl=''");x("reportSheet(byId.karlstejn)");doc.querySelector('[data-rw="Otevírací doba"]').click();const t=doc.querySelector('#rtxt');t.value='v zimě jen víkend';t.dispatchEvent(new w.Event('input',{bubbles:true}));
 const h=decodeURIComponent(doc.querySelector('[data-rmail]').getAttribute('href'));assert.match(h,/^mailto:vylet\.asistent@email\.cz/);assert.match(h,/Karlštejn/);assert.match(h,/Co nesedí: Otevírací doba/);assert.match(h,/v zimě jen víkend/);assert.ok(!/Chodov/.test(h))});

test('připomínka zálohy: až je co ztratit, jde odložit a po záloze zmizí',async()=>{
 const h=n=>['zoopraha','ntm','petrin','sarka','karlstejn','konep'].slice(0,n).map((p,i)=>({p,d:'2026-0'+(i+1)+'-05',r:4}));
 const a=await boot(base({},{hist:h(4)}));assert.ok(!a.x('bkDue()'));
 const b=await boot(base({},{hist:h(5)}));assert.ok(b.x('bkDue()'));b.x('homeRender()');const q=b.doc.querySelector('#home2 [data-bkno]');assert.ok(q);q.click();assert.ok(!b.doc.querySelector('#home2 [data-bkno]'));
 assert.ok(!b.x("(S.bk={t:Date.now(),n:bkN()},bkDue())"));assert.ok(b.x("(S.bk={t:1,n:bkN()-10},bkDue())"))});

test('Na později a Nezajímá: každý telefon svoje, společné jen po zapnutí na obou',async()=>{
 const {x,S}=await boot(base({},{wish:['karlstejn'],ign:['ntm']}));
 let d=x('JSON.parse(JSON.stringify(syData()))');assert.ok(!('wish' in d)&&!('ign' in d));assert.ok(![...Object.keys(d.lt||{}),...Object.keys(d.tomb||{})].some(k=>/^[wi]:/.test(k)),'ani časy změn neodcházejí');
 x("window.__m="+JSON.stringify({kamdnes:'merge',v:2,hist:[{p:'karlstejn',d:'2026-05-01',r:4,id:'zz',u:5}],wish:['petrin'],ign:['zoopraha'],lt:{'w:petrin':9,'i:zoopraha':9},tomb:{'w:karlstejn':9e14}}));
 await x("syncMerge(window.__m,{w:SYL('w'),i:SYL('i')})");assert.deepStrictEqual([S().wish.join(),S().ign.join()],['karlstejn','ntm'],'cizí seznam nic nezmění');assert.strictEqual(S().hist.length,1,'výlet přišel');
 x("S.syl={w:0,i:1}");d=x('JSON.parse(JSON.stringify(syData()))');assert.ok(!('wish' in d)&&d.ign.join()==='ntm');
 await x("syncMerge(window.__m,{w:SYL('w'),i:SYL('i')})");assert.deepStrictEqual([S().wish.join(),[...S().ign].sort().join()],['karlstejn','ntm,zoopraha'])});

test('hlášení se odešle samo, bez signálu počká v telefonu a odejde později',async()=>{
 const {w,doc,x}=await boot(base());x("window.KAMDNES_CONFIG.repUrl='https://script.google.com/x'");const sent=[];let mode='net';w.fetch=async(u,o)=>{if(!/script\.google/.test(u))throw new Error('offline');if(mode==='net')throw new Error('net');sent.push(JSON.parse(o.body));return {ok:true,json:async()=>mode==='no'?{ok:false,p:'tvar'}:{ok:true}}};
 const send=async()=>{x('reportSheet(byId.karlstejn)');doc.querySelector('[data-rw="Vstupné"]').click();doc.querySelector('#rtxt').value='300 Kč';doc.querySelector('[data-rsend]').click();await sl(60)};
 x('reportSheet(byId.karlstejn)');doc.querySelector('[data-rsend]').click();await sl(20);assert.ok(!doc.querySelector('#rerr').hidden,'prázdné hlášení neodejde');
 await send();assert.strictEqual(x('repQ().length'),1,'bez signálu čeká');assert.ok(doc.querySelector('#sheet').hidden);
 mode='ok';await x('repFlush()');assert.strictEqual(x('repQ().length'),0);assert.strictEqual(sent.length,1);
 assert.deepStrictEqual(Object.keys(sent[0]).sort(),['a','co','h','id','n','o','t','ted','web']);assert.ok(!/Chodov|50\.03/.test(JSON.stringify(sent[0])));assert.match(sent[0].h,/^[a-z0-9]{24}$/);
 await send();assert.strictEqual(sent.length,2);assert.strictEqual(x('repQ().length'),0);
 mode='no';await send();assert.ok(doc.querySelector('#rerr a[href^="mailto:"]'),'odmítnuté nabídne e-mail')});
