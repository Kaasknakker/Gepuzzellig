import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const core=fs.readFileSync('js/core.js','utf8');
const section=(a,b)=>{const i=core.indexOf(a),j=core.indexOf(b,i);assert(i>=0&&j>i);return core.slice(i,j)};
const line=a=>core.split('\n').find(s=>s.startsWith(a));
const types=['bin','star','nono','hex','plus','mur'];
const FEAT={'2026-12-28':'bin','2026-12-29':'nono','2026-12-30':'star','2026-12-31':'hex','2026-12-24':'bin'};
function context(phone=false,cutover='',gelijk=''){
 const c=vm.createContext({PHONE:phone,window:{PD_SETUP:{dailyPreferencesFrom:cutover,newBoardsFrom:gelijk}},Date,console,featOf:d=>FEAT[d]||'',lvOf:()=>phone?5:2,ACTIVE:types,TYPES:Object.fromEntries(types.map(t=>[t,t]))});
 vm.runInContext(fs.readFileSync('js/puzzle-registry.js','utf8'),c);
 vm.runInContext(section('const DAGVANAF=','/* Nonogram-dagvariant:'),c);return c;
}
// Production without an explicit cutover preserves every legacy weekday/weekend level.
for(const phone of [false,true]){
 const c=context(phone);for(const t of types)for(const [d,l]of [['2026-10-24',3],['2026-10-25',3],['2026-10-26',2],['2026-11-01',3]])assert.equal(vm.runInContext(`dagLv('${t}','${d}')`,c),l+(phone?3:0));
 const next=context(phone,'2026-10-27');vm.runInContext('PLAYER_PREFS.dailyDifficulty.bin="hard"',next);
 assert.equal(vm.runInContext('dagLv("bin","2026-10-26")',next),phone?5:2);
 assert.equal(vm.runInContext('dagLv("bin","2026-10-27")',next),phone?6:3);
 vm.runInContext('DAILY_PLANS["2026-10-27"]={difficulties:{bin:"easy"}}',next);
 assert.equal(vm.runInContext('dagLv("bin","2026-10-27")',next),phone?4:1);
}
// K12: vanaf newBoardsFrom krijgt de telefoon bij Star Battle het bord van het grote scherm; eerdere dagen en andere soorten veranderen niet.
{const tel=context(true,'2026-10-25','2026-12-27'),groot=context(false,'2026-10-25','2026-12-27'),lv=(c,t,d)=>vm.runInContext(`dagLv('${t}','${d}')`,c);
 for(const [keuze,l]of [['easy',1],['normal',2],['hard',3]]){for(const c of [tel,groot])vm.runInContext(`for(const t of ACTIVE)PLAYER_PREFS.dailyDifficulty[t]="${keuze}"`,c);
  assert.equal(lv(tel,'star','2026-12-26'),l+3,'de dag ervoor houdt het telefoonbord');assert.equal(lv(tel,'star','2026-12-27'),l);assert.equal(lv(groot,'star','2026-12-27'),l);
  for(const t of types.filter(x=>x!=='star')){assert.equal(lv(tel,t,'2026-12-27'),l+3);assert.equal(lv(groot,t,'2026-12-27'),l)}}
 assert.equal(lv(context(true,'2026-10-25'),'star','2027-06-01'),5,'zonder datum verandert er niets aan dagpuzzels')}
// K11: de Puzzel van de dag is vanaf die datum voor iedereen hetzelfde niveau en bord, wat je zelf ook koos. De andere soorten houden je eigen keuze.
{const lv=(c,t,d)=>vm.runInContext(`dagLv('${t}','${d}')`,c);for(const keuze of ['easy','hard'])for(const phone of [false,true]){const c=context(phone,'2026-10-25','2026-12-27');vm.runInContext(`for(const t of ACTIVE)PLAYER_PREFS.dailyDifficulty[t]="${keuze}"`,c);
  assert.equal(lv(c,'bin','2026-12-28'),7);for(const [t,d]of [['nono','2026-12-29'],['star','2026-12-30'],['hex','2026-12-31']])assert.equal(lv(c,t,d),2,t);
  assert.equal(lv(c,'nono','2026-12-28'),(keuze==='easy'?1:3)+(phone?3:0));assert.equal(lv(c,'bin','2026-12-24'),(keuze==='easy'?1:3)+(phone?3:0),'eerdere dagen veranderen niet')}
 // Gedraaid op de telefoon: dezelfde puzzel met rijen en kolommen gewisseld; twee keer draaien geeft het origineel.
 const c=context(true);vm.runInContext(section('function draaiBord(','function load('),c);const p={W:3,H:2,N:3,sol:[1,2,3,4,5,6],giv:[-1,0,1,-1,0,1],rc:['r0','r1'],cc:['k0','k1','k2']},q=vm.runInContext('draaiBord',c)(p);
 assert.deepEqual(Array.from(q.sol),[1,4,2,5,3,6]);assert.deepEqual([q.W,q.H,q.N],[2,3,2]);assert.deepEqual(q.rc,p.cc);const r=vm.runInContext('draaiBord',c)(q);assert.deepEqual({...r,sol:Array.from(r.sol),giv:Array.from(r.giv)},p)}
// Execute the actual load/resume/persist path with isolated DOM, storage and generator boundaries.
let count=0;
for(const phone of [false,true])for(const type of types)for(const level of [1,2,3,4,5,6]){
 const date='2026-10-25',sf=level===2?'':'.'+level,key=`d:${date}:${type}${sf}`,seed=type+date+sf;
 const oldVersion=type==='mur'?{mv:'m4'}:type==='bin'?{bv:'b1'}:type==='hex'?{hv:'h1'}:{};
 let saved={[key]:{seed,gv:'g17',pv:'p1',...oldVersion,nv:'classic',cur:[1,0,1,0],rev:[1],hist:[[1,0,0,0]],redo:[[0,0,0,0]],el:12000,at:100,mist:2,hints:1,pc:50,group:'g',nt:{0:2}}},generated;
 const el={value:'g',hidden:true,textContent:'',innerHTML:'',style:{},dataset:{},classList:{add(){},remove(){},contains(){return false},toggle(){}},closest(){return null}};
 const c=context(phone,'2026-10-25');Object.assign(c,{progressDeletedAt:()=>0,progressDeletions:()=>({}),rememberProgressDeletion:()=>0,$:()=>el,document:{body:el,documentElement:el,querySelectorAll:()=>[]},S:null,MAX_REASONABLE_MS:21600000,GV:'g17',PGV:'p1',MGV:'m5',BGV:'b2',HGV:'h2',loadId:0,MAX_DAY_PROGRESS:50,MAX_OPEN_DAILY:50,NIEUW:false,HOMEREADY:false,cache:{},potlood:false,RANDOM:false,
  dstr:()=> '2026-10-26',sfx:l=>l===2?'':'.'+l,nonoDayVariant:()=> 'color',isWk:()=>true,progAll:()=>saved,progDel:()=>{},progressList:()=>Array(50).fill({}),myDone:()=>false,lsSet:(k,v)=>{if(k==='pdprog4')saved=JSON.parse(v)},pauseAndPersistActive(){},clearHomeSkinAccent(){},pageIn(){},hideHint(){},ub(){},updateArchiveVisibility(){},helpOf:()=>'',setT(){},setTimeout:fn=>{fn()},render(){},updTabs(){},pingOnline(){},localDone:()=>false,featOf:()=>'',dnl:d=>d,fmt:x=>String(x),playMs:()=>12000,restoreHintUsage(){},CustomEvent:function(){},
  genCached:(...args)=>{generated=args;return{W:2,H:2,N:2,giv:[-1,-1,-1,-1],sol:[0,1,0,1],rev0:[],zs:[],cells:[{},{},{},{}]}},
  puzzelHaal:(x,klaar)=>klaar(c.genCached(...x)),RAND:{kop(){}},V:{puzzel:()=>''},LVN:Object.fromEntries(types.map(t=>[t,[1,2,3,4,5,6]])),setFreePreferences(){},clearFreeProgressType(){},PKEY:'pdprog4',UX:{saves:new Map(),storage(){},paintStorage(){}},cloudPushProgress(){},cloudClearProgress(){}});
 c.window.dispatchEvent=()=>{};
 for(const code of [line('function progKey('),section('function progressMeta(','const nonoMetaVariant'),line('const nonoMetaVariant='),section('function dailyResumeMeta(','function load('),section('function murVersion(','function genCached('),section('function load(','const LANDQ='),line('function resumeProgress('),section('function progressPct(','function cloudPushProgress('),section('function boardEntry(','setInterval(persist')])vm.runInContext(code,c);
 c.resumeProgress(key);
 assert.equal(c.S.lvl,level);assert.equal(c.S.sf,sf);assert.equal(c.S.seed,seed);assert.equal(generated[2],level);assert.equal(c.S.resumed,true,`${type}/${level}/${phone}`);assert.equal(c.S.mist,2);assert.equal(c.S.hist.length,1);assert.equal(c.S.nt[0],2);
 if(type==='hex')assert(c.S.hx.rev.has(1));else assert.deepEqual(Array.from(c.S.cur),[1,0,1,0]);
 if(type==='nono'){assert.equal(c.S.nv,'classic');assert.equal(generated[4],'classic')}
 if(type==='bin')assert.equal(c.S.bv,'b1');if(type==='hex')assert.equal(c.S.hv,'h1');if(type==='mur')assert.equal(c.S.mv,'m4');
 c.S.start=1;c.persist(true);assert(saved[key],key);assert.equal(saved[key].seed,seed);if(type==='nono')assert.equal(saved[key].nv,'classic');
 // Een halve vrije puzzel houdt zijn eigen niveau en bord, ook als dat niveau niet meer te kiezen is (oude telefoonmaat van Star Battle).
 if(type==='star'&&level>3){const vk=`p:star${sf}`,bewaard=saved,keuze=c.LVN.star;saved={[vk]:{seed:'q0.5',gv:'g17',cur:[2,0,0,0],el:100,at:1,pc:25}};c.LVN.star=[1,2,3];c.lvOf=()=>level-3;c.resumeProgress(vk);
  assert.equal(c.S.lvl,level);assert.equal(c.S.seed,'q0.5');assert.equal(generated[2],level);assert.deepEqual(Array.from(c.S.cur),[2,0,0,0]);saved=bewaard;c.LVN.star=keuze;c.resumeProgress(key);c.S.start=1}
 // A saved key from a different date/type cannot override this request.
 assert.equal(c.dailyResumeMeta(type,'2026-10-26',key),null);
 if(!phone){c.progressRelevant=()=>true;c.progressSolved=()=>false;c.cloudProgressHistory=e=>e;
 vm.runInContext(section('function mergeMetaInto(','function mergeCloudProgress('),c);
 vm.runInContext(section('function mergeCloudProgress(','function pullCloudProgress('),c);
 const remote={...saved[key],k:key,at:Date.now()+1000,cur:[0,1,0,1],rev:[2]};
 c.mergeCloudProgress({item:remote});
 assert.equal(c.S.lvl,level);assert.equal(c.S.seed,seed);assert.equal(c.S.resumed,true);
 if(type==='hex')assert(c.S.hx.rev.has(2));else assert.deepEqual(Array.from(c.S.cur),[0,1,0,1]);
 if(type==='nono')assert.equal(c.S.nv,'classic');}
 count++;
}
const prod=fs.readFileSync('js/config.js','utf8'),test=fs.readFileSync('js/config.test.js','utf8');assert(prod.includes('dailyPreferencesFrom:"2026-11-03"'),'De livegangconfig moet de eerste volledige puzzeldag 2026-11-03 gebruiken');assert(test.includes('dailyPreferencesFrom:"2026-10-25"'));
console.log(`OK: legacy kalender, expliciete cutover, immutable dagplan en ${count} echte hervat-/opslagpaden met oude niveaus, apparaatvarianten, borden, notities en generatorversies.`);


