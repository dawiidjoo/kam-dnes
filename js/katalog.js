// Prostěven – druhy míst, kategorie a pevné číselníky
// Klasický skript: sdílí globální rozsah s ostatními soubory v js/, načítá se v pořadí podle js/start.js.
const CAT={
 priroda:['Příroda',{skaly:'Skalní města',lesy:'Lesy, louky a mokřady',voda:'Jezera a řeky',jeskyne:'Jeskyně',vodopady:'Vodopády a soutěsky',naucne:'Naučné stezky',pohstezky:'Pohádkové stezky',zahrady:'Zahrady, parky a arboreta',prameny:'Studánky a prameny',stromy:'Památné stromy'}],
 vyhledy:['Výhledy',{rozhledny:'Rozhledny',vyhlidky:'Vyhlídky',vrcholy:'Vrcholy hor',koruny:'Stezky v korunách',lanovky:'Lanovky',plavby:'Plavby a půjčovny lodí',bobovky:'Bobové dráhy',hvezdarny:'Hvězdárny a planetária',lyze:'Lyžování a sáňkování'}],
 kultura:['Kultura',{hrady:'Hrady',zriceniny:'Zříceniny',zamky:'Zámky',mesta:'Historická města',skanzeny:'Skanzeny',kostely:'Kostely, kaple a synagogy',divadla:'Divadla a kina pro děti',pamatniky:'Památníky a sochy',hradiste:'Hradiště a archeologie'}],
 zabava:['Zábava a poznání',{science:'Science centra',muzea:'Muzea a galerie',technika:'Technika a doly',atrakce:'Atrakce a parky',hriste:'Hřiště, lezení a bruslení',koupaliste:'Koupaliště, aquaparky a bazény',pohadky:'Pohádková místa',hry:'Minigolf, bowling a hry',zeleznice:'Parní a úzkokolejné vláčky',herny:'Dětské herny'}],
 zvirata:['Zvířata',{zoo:'Zoo',safari:'Safari',farmy:'Farmy',akvaria:'Akvária',dinoparky:'Dinoparky',obory:'Obory a záchranné stanice',mazlicci:'Mazlíčci a krmení',kone:'Koně a poníci'}],
 jidlo:['Jídlo',{sladke:'Cukrárny a kavárny',pivovary:'Pivovary',vino:'Víno',speciality:'Pekárny a speciality',restaurace:'Výletní restaurace',farmobchody:'Farmářské obchody a trhy',samosber:'Samosběr a dýně',syrarny:'Sýrárny a mlékárny'}]};const SUB={},SUBCAT={};for(const[c,[,s]]of Object.entries(CAT))for(const[k,v]of Object.entries(s)){SUB[k]=v;SUBCAT[k]=c}
const GCOL={priroda:'#4f8a5b',vyhledy:'#4a7ea1',kultura:'#9a6548',zabava:'#7768ad',zvirata:'#c0873a',jidlo:'#b65d78'};
const IP={priroda:'<path d="M12 3l6 9h-4l4 6H6l4-6H6z"/><path d="M12 18v3"/>',vyhledy:'<path d="M9 21l3-16 3 16"/><path d="M10 15h4M10.8 10h2.4"/><path d="M8 5h8"/>',kultura:'<path d="M4 21V8h3v3h2V8h6v3h2V8h3v13z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',zabava:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5l-5.3 2.9 1.2-6-4.5-4.1 6-.7z"/>',zvirata:'<circle cx="7" cy="10" r="1.8"/><circle cx="12" cy="7" r="1.8"/><circle cx="17" cy="10" r="1.8"/><path d="M8 18c0-3 2-5 4-5s4 2 4 5c0 2-8 2-8 0z"/>',jidlo:'<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3v3M11 3v3"/>'};
const ico=(c,z=24)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[c]}</svg>`;
const ENV={auto:'Podle počasí',out:'Raději venku',in:'Raději uvnitř',any:'Je mi to jedno'};
// jaký výlet dnes chcete: jen dobrovolná volba, bez ní (n) nedává žádné body; MOODW = důvod na kartě
const MOOD={n:'Nerozhoduje',p:'V klidu',a:'Rozhýbat se',z:'Něco se dozvědět',d:'Dobrodružství'};
const MOODW={p:'klidný výlet, jak chcete',a:'rozhýbete se, jak chcete',z:'něco se tu dozvíte, jak chcete',d:'dobrodružství, jak chcete'};
const TR={car:'Auto',pt:'Vlak / bus',bike:'Kolo',walk:'Pěšky'};
const MODE={new:'Něco nového',old:'Osvědčené',any:'Je mi to jedno'};
const WX={fc:'Podle předpovědi',sun:'Slunečno',cloud:'Zataženo',rain:'Prší'};
const KZN={'Praha':'hlavni-mesto-praha','Středočeský':'stredocesky-kraj','Jihočeský':'jihocesky-kraj','Plzeňský':'plzensky-kraj','Karlovarský':'karlovarsky-kraj','Ústecký':'ustecky-kraj','Liberecký':'liberecky-kraj','Královéhradecký':'kralovehradecky-kraj','Pardubický':'pardubicky-kraj','Vysočina':'kraj-vysocina','Jihomoravský':'jihomoravsky-kraj','Zlínský':'zlinsky-kraj','Olomoucký':'olomoucky-kraj','Moravskoslezský':'moravskoslezsky-kraj'};
const VIBE={any:'Je mi to jedno',out:'Pryč z města',gem:'Skryté klenoty',town:'Klidně ve městě'};
// velká města (střed, poloměr v km): co je uvnitř, bereme jako „ve městě“
const CITY=[[50.075,14.44,13],[49.195,16.608,8],[49.835,18.282,8],[49.747,13.378,6],[50.767,15.056,5],[49.594,17.251,5],[50.661,14.032,5],[50.209,15.832,5],[48.975,14.474,5],[50.034,15.781,5],[49.224,17.666,4],[49.396,15.591,4],[50.231,12.872,4],[50.147,14.103,3.5],[50.503,13.636,3.5],[50.64,13.825,3],[49.78,18.43,3],[49.938,17.902,3.5],[49.684,18.35,3],[49.855,18.543,3]];
// známost: 2 = davy, 1 = známé, 0 = spíš klid
const FAME2=new Set('zoopraha ntm planet petrin karlstejn krivoklat kutnahora krumlov lednice hluboka macocha pravcicka adrspach safari iqlandia vida zoobrno dolnimorava lipno pustevny bouzov choco aquapalace morsky techmania dinoplzen prachov zooostrava roznov'.split(' '));
const FAME0=new Set('amerika zajezd zehusice bileopavy tvaruzky babicka kokorin hrubaskala landek akvhk boheminium toulcuv svijany'.split(' '));
const BUSY=new Set(['zoo','atrakce','koupaliste','safari','dinoparky','science','herny']);
const MULTI={one:'Jedno místo',two:'Klidně dvě',loop:'Pěší okruh'};
const NEED={w:'WC',b:'Přebalovák',h:'Hřiště',o:'Občerstvení',d:'Pes s sebou',k:'Bezbariérový přístup',f:'Piknik nebo ohniště',v:'Pitná voda',s:'Přístřešek'};
const ADDR={'Praha 4 – Chodov':[50.031,14.491],'Praha 6 – Dejvice':[50.100,14.392],'Praha 9 – Letňany':[50.133,14.51],'Praha 5 – Stodůlky':[50.046,14.33],'Praha 10 – Strašnice':[50.073,14.49],'Praha 8 – Kobylisy':[50.125,14.45],'Praha 1 – Staré Město':[50.087,14.421],'Brno':[49.195,16.608],'Plzeň':[49.747,13.378],'Ostrava':[49.835,18.282],'Liberec':[50.767,15.056],'Hradec Králové':[50.209,15.832],'Pardubice':[50.038,15.779],'Olomouc':[49.594,17.251],'České Budějovice':[48.975,14.474],'Sázava':[49.872,14.897],'Beroun':[49.964,14.072],'Jihlava':[49.396,15.59]};
// autoři a licence fotek (data/foto-credits.json: id místa → [autor, licence]); fotka bez dohledaného autora či licence se nezobrazí
let CRED=null;
const credFree=l=>/^(CC0|Public domain|PD|Copyrighted free use|No restrictions)/i.test(l||'');
const credOk=c=>!!(c&&c[1]&&(credFree(c[1])||(c[0]&&!/^(admin|own work|own|vlastní|vlastní dílo|unknown|neznámý)(?!\p{L})/iu.test(c[0])&&!/would appreciate|no machine-readable/i.test(c[0]))));
function credApply(data,j){if(!j||!j.m)return;CRED=j.m;for(const p of data.places||[])if(p.img&&!credOk(CRED[p.id]))delete p.img}
// odkaz na text licence podle jejího krátkého názvu
const licUrl=l=>{const m=/^CC (BY(?:-SA)?) (\d\.\d)(?: ([a-z]{2}))?$/i.exec(l||'');return m?`https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3]?m[3].toLowerCase()+'/':''}`:/^CC0/.test(l||'')?'https://creativecommons.org/publicdomain/zero/1.0/':''};

// společné opravy (data/opravy.json): id místa → jen to, co se má změnit. Klíče: oh, price (2 dospělí a 2 děti), pa (jeden dospělý), pf, web, fac (co tam je),
// no (co tam prokazatelně není, stejná písmena jako NEED), sez, mon, gone (místo už není), v (kdy ověřeno, RRRR-MM), z (odkud)
let OPR={};const OPK=['oh','price','pa','pf','web','sez','mon','gone','v','no'];
const oprav=p=>{const o=OPR[p.id];if(!o)return p;for(const k of OPK)if(k in o)p[k]=o[k];
 if('fac' in o)p.fac=[...new Set((p.fac||'')+o.fac)].join('');if(p.no)p.fac=[...(p.fac||'')].filter(c=>!p.no.includes(c)).join('');return p};
function opravy(data,j){if(j&&j.m)OPR=j.m;(data.places||[]).forEach(oprav)}
