/* K17: elke actieve puzzel heeft korte uitleg, en die komt alleen de eerste keer. */
import fs from "node:fs";import vm from "node:vm";import assert from "node:assert/strict";
const lees=p=>fs.readFileSync(p,"utf8"),maak=({tutorials={},store={},rijen=[],S={}}={})=>{const op={},open=[],bewaard=[],c={console,Object,Promise,Math,JSON,V:{kleur:()=>"",lijst:x=>x.join(""),tekst:(a,b)=>a+"|"+b},TCOL:{},TYPES:{},STLV:{1:[8,1],2:[9,2]},diffGroup:l=>l,uid:"ik",baseT:r=>r.type.split(".")[0],store,lastRows:rijen,document:{body:{classList:{contains:()=>false}}},UX:{knop(){},dialog:(titel,bouw)=>{const card={};bouw(card,()=>{});open.push(card.innerHTML)}},addEventListener:(n,f)=>op[n]=f};
 c.window={PD_AUTH:{setTutorialState:async(t,s)=>bewaard.push([t,s])}};c.S={p:{},...S};vm.createContext(c);vm.runInContext(lees("js/puzzle-registry.js")+";globalThis.REG=PUZZLE_REGISTRY;"+lees("js/tutorials.js"),c);
 const profiel=()=>op.pdprofile({detail:{profile:{preferences:{tutorials}}}}),laad=t=>{c.S.type=t;op.pdpuzzleloaded({detail:{type:t}})};return{c,open,bewaard,profiel,laad}};
let m=maak();m.profiel();const soorten=Object.keys(m.c.REG).filter(t=>m.c.REG[t].active);assert.ok(soorten.length>=6);
for(const t of soorten){assert.ok(m.c.window.PD_TUTORIAL.heeft(t),t+" heeft geen korte uitleg");const n=m.open.length;m.laad(t);assert.equal(m.open.length,n+1,t);assert.ok((m.open.at(-1).match(/<svg/g)||[]).length>=2,t+" mist plaatjes");assert.doesNotMatch(m.open.at(-1),/undefined|NaN/,t);m.laad(t);assert.equal(m.open.length,n+1,t+" komt een tweede keer")}
assert.deepEqual(m.bewaard.map(x=>x[0]),soorten);
for(const x of [{tutorials:{bin:"skipped"}},{store:{"2026-01-01bin.4":{secs:1}}},{rijen:[{uid:"ik",type:"bin.2"}]},{S:{resumed:true}},{S:{done:true}}]){m=maak(x);m.profiel();m.laad("bin");assert.equal(m.open.length,0,"al bekend: "+JSON.stringify(x))}
m=maak({rijen:[{uid:"ander",type:"bin.2"}]});m.laad("bin");assert.equal(m.open.length,0,"wacht op het profiel");m.profiel();assert.equal(m.open.length,1,"resultaat van een ander telt niet");
const s=[...lees("index.html").matchAll(/(?:src|href)=["'][^"']+\?v=([^"'&#]+)["']/gi)].map(x=>x[1]);assert.equal(new Set(s).size,1,"frontendassets gebruiken niet dezelfde versie");
assert.ok(lees("js/firebase.js").includes("setTutorialState:async")&&lees("firestore.rules").includes("'favoritePuzzleTypes','dailyDifficulty','tutorials'"),"onthouden in het profiel ontbreekt");
console.log("OK: korte uitleg voor "+soorten.length+" puzzels, alleen de eerste keer en niet voor wie de puzzel al kent.");
