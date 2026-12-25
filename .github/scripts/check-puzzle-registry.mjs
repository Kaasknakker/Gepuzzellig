import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";

const registry=fs.readFileSync("js/puzzle-registry.js","utf8");
const context={};vm.createContext(context);vm.runInContext(registry+"\nglobalThis.REG=PUZZLE_REGISTRY;",context);
const reg=context.REG,active=Object.entries(reg).filter(([,p])=>p.active).map(([t])=>t);
assert.deepEqual(active,["bin","star","nono","hex","plus","mur"],"actieve puzzels mogen door registratie-opruiming niet veranderen");

for(const t of active){
 const p=reg[t];
 assert.ok(p.name&&p.color, t+": naam/kleur ontbreekt");
 assert.equal((p.levels?.wide||[]).join(","),"1,2,3",t+": groot-schermniveaus");
 assert.equal((p.levels?.phone||[]).join(","),p.gelijkBord?"1,2,3":"4,5,6",t+": telefoonniveaus");
 for(const lv of [1,2,3,4,5,6])assert.ok(p.sizes?.[lv],t+": formaat niveau "+lv+" ontbreekt");
}

assert.deepEqual(active.filter(t=>reg[t].gelijkBord),["star"],"soorten met hetzelfde bord op telefoon en groot scherm");

const maken=fs.readFileSync("js/puzzles/maken.js","utf8"),core=fs.readFileSync("js/core.js","utf8"),rules=fs.readFileSync("firestore.rules","utf8");
for(const t of active){
 assert.match(maken,new RegExp('case"'+t+'":return'),t+": generator ontbreekt in maakPuzzel");
 assert.ok(core.includes(t+':"')||core.includes(t+":'")||core.includes(" "+t+":"),t+": puzzelspecifieke metadata ontbreekt in core");
 assert.match(rules,new RegExp("['\"]"+t+"['\"]"),t+": ontbreekt in Firestore onlineType-allowlist");
}
console.log("OK: centrale puzzelregistratie compleet voor "+active.length+" actieve puzzels");
