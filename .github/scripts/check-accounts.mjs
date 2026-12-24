import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
/* Twee spelers op één apparaat: wat van de een is, blijft van de een (K2). */
const core=fs.readFileSync('js/core.js','utf8'),section=(a,b)=>core.slice(core.indexOf(a),core.indexOf(b,core.indexOf(a)));
const opslag=begin=>{const m=begin;return new Proxy({getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}},{ownKeys:()=>Object.keys(m),getOwnPropertyDescriptor:(_,k)=>k in m?{value:m[k],enumerable:true,configurable:true}:undefined})};
function pagina(m){const x=vm.createContext({console,localStorage:opslag(m),bewaard:0,uid:'x',PKEY:'pdprog4',UX:{saves:new Map(),paintStorage(){}}});
 vm.runInContext('let S={},store={},lastRows=[],SG={},loadId=0,cloudProgLast={};const resync={done:true};function pauseAndPersistActive(){if(S.p)lsSet(PKEY,JSON.stringify({bord:S.p}))}'
  +section('const lsGet=','const autoCrossPrefs')+';this.kijkt=()=>JSON.stringify({store,SG,XS,rijen:lastRows.length,S,klaar:resync.done});this.open=p=>{S={p}};this.wissel=wisselSpeler;',x);x.kijk=()=>JSON.parse(x.kijkt());return x}

// 1. Eerste keer na de update: wat er staat hoort bij wie er is ingelogd, en er verandert niets.
const m={pd2:'{"2026-12-24bin":90}',pdx:'{"2026-12-24bin":{"mist":1}}',pdrows:'[{"uid":"a"}]',pdprog4:'{"oud":1}',"klad|q":'[1]',pdtheme:'dark'};
let x=pagina(m);assert.equal(x.wissel('a'),false);assert.equal(m.pdspeler,'a');assert.equal(x.kijk().store['2026-12-24bin'],90);assert.equal(x.wissel('a'),false,'zelfde speler: niets doen');

// 2. Een ander logt in: leeg begin, het open bord is eerst bewaard bij de vorige, en de instelling van het apparaat blijft.
x.open('ster');assert.equal(x.wissel('b'),true);let k=x.kijk();
assert.deepEqual([k.store,k.SG,k.XS,k.rijen,k.S,k.klaar],[{},{},{},0,{},false],'niets van de vorige speler in beeld');
for(const s of['pd2','pdx','pdrows','pdprog4','klad|q'])assert.ok(!(s in m),s+' staat niet meer open');
assert.equal(m['van:a|pd2'],'{"2026-12-24bin":90}');assert.equal(m['van:a|pdprog4'],'{"bord":"ster"}');assert.equal(m.pdtheme,'dark');

// 3. Terug naar de eerste: alles staat er weer, en dat van de tweede is opzij gezet.
m.pd2='{"2026-12-24star":50}';assert.equal(x.wissel('a'),true);k=x.kijk();assert.deepEqual(k.store,{'2026-12-24bin':90});assert.equal(k.XS['2026-12-24bin'].mist,1);assert.equal(m['klad|q'],'[1]');
assert.equal(m['van:b|pd2'],'{"2026-12-24star":50}');assert.ok(!Object.keys(m).some(s=>s.startsWith('van:a|')));

// 4. Een tweede tabblad heeft al gewisseld: dit tabblad leest opnieuw, zonder iets te verschuiven of het oude bord te bewaren.
const y=pagina(m);x.wissel('b');const voor=JSON.stringify(m);y.open('oud');assert.equal(y.wissel('b'),true);assert.equal(JSON.stringify(m),voor);assert.deepEqual(y.kijk().store,{'2026-12-24star':50});

// 5. Een kapotte opslag houdt inloggen niet tegen.
const z=pagina({pd2:'{kapot',pdrows:'{}'});assert.deepEqual(z.kijk().store,{});assert.equal(z.kijk().rijen,0);
// 6. Halve puzzels die nog onderweg waren voor de vorige speler, komen niet bij de volgende terecht.
assert.match(core,/wie===uid&&mergeCloudProgress/);
console.log('OK: elke speler houdt op een gedeeld apparaat zijn eigen vinkjes, halve puzzels en raadsels.');
