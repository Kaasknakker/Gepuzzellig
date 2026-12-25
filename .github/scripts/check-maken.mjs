import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
/* Puzzels maken op de achtergrond (K14): de worker maakt precies dezelfde puzzel als de pagina, en alleen het nieuwste verzoek telt. */
const lees=f=>fs.readFileSync('js/puzzles/'+f,'utf8'),namen=['Aart','Peter','Ingrid','Lisa','Martijn','Iris','Jeroen','Iwona'].map(n=>[n,'x']);
const pagina=(extra={})=>{const x=vm.createContext({console,...extra});for(const f of['shared','binair','starbattle','nonogram','hexcells','murdoku','pluszle'])vm.runInContext(lees(f+'.js'),x);vm.runInContext('murNamePool=()=>NAMEN.map(x=>x.slice())',Object.assign(x,{NAMEN:namen}));vm.runInContext(lees('maken.js')+';this.MAKER=MAKER',x);return x};
const geladen=[],post=[],w=vm.createContext({console});Object.assign(w,{self:w,location:{search:'?v=9'},postMessage:m=>post.push(m),importScripts:(...u)=>u.forEach(f=>{geladen.push(f);vm.runInContext(lees(f.split('?')[0]),w)})});vm.runInContext(lees('maken.js'),w);
assert.ok(geladen.length>6&&geladen.every(f=>f.endsWith('.js?v=9')),'de worker laadt dezelfde versie als de pagina');
const p=pagina(),vragen=[{type:'bin',lv:2,bv:'b2'},{type:'bin',lv:2,bv:'b3'},{type:'bin',lv:5,bv:'b3'},{type:'bin',lv:3,bv:'b1'},{type:'star',lv:1},{type:'nono',lv:4},{type:'nono',lv:4,kleur:true,mix:true},{type:'hex',lv:1,hv:'h2'},{type:'plus',lv:2},{type:'mur',lv:1,mv:'m7'},{type:'mur',lv:4,mv:'m4'}];
vragen.forEach((v,i)=>{const a={...v,seed:'proef-'+i,hard:false};w.onmessage({data:{...a,id:i,namen:v.type==='mur'?namen:undefined}});assert.equal(post.at(-1).id,i);assert.equal(post.at(-1).puzzel,JSON.stringify(p.maakPuzzel(a)),v.type+' is op beide plekken gelijk')});
w.onmessage({data:{type:'bestaat-niet',seed:'x',id:99}});assert.deepEqual({...post.at(-1)},{id:99,puzzel:''},'een fout in de worker komt terug als leeg antwoord');

let workers=[];class Worker{constructor(){workers.push(this);this.in=[]}postMessage(m){this.in.push(m)}terminate(){this.weg=true}}
const q=pagina({Worker,document:{currentScript:{src:'maken.js?v=9'}}}),A={type:'bin',seed:'a',lv:1},uit=[];
q.MAKER.haal('a',A,t=>uit.push('a1'));q.MAKER.haal('a',A,t=>uit.push('a2:'+t));assert.equal(workers[0].in.length,1,'dezelfde vraag twee keer: één keer maken');
workers[0].onmessage({data:{id:workers[0].in[0].id,puzzel:'{}'}});assert.deepEqual(uit,['a2:{}']);
q.MAKER.haal('b',{...A,seed:'b'},()=>uit.push('b'));q.MAKER.haal('c',{...A,seed:'c'},()=>uit.push('c'));assert.ok(workers[0].weg,'een nieuwe keuze wacht niet op de vorige');assert.equal(workers.length,2);
workers[1].onmessage({data:{id:workers[1].in[0].id,puzzel:''}});assert.deepEqual(uit,['a2:{}','c'],'mislukt op de achtergrond: de pagina maakt hem zelf');
q.MAKER.haal('d',{...A,seed:'d'},t=>uit.push(JSON.parse(t).N?'d':'d?'));workers[1].onerror({preventDefault(){}});assert.equal(uit.length,3,'worker laadt niet: de pagina maakt hem zelf');q.MAKER.haal('e',{...A,seed:'e'},()=>uit.push('e'));assert.equal(uit.at(-1),'e');assert.equal(workers.length,2);
console.log('OK: puzzels op de achtergrond zijn gelijk aan die van de pagina, het nieuwste verzoek telt en zonder worker werkt het ook.');
