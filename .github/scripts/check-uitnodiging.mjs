/* K15: de app gebruikt een uitnodiging in één batch, en valt terug op een gewone aanvraag als de regels hem weigeren. */
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src=fs.readFileSync('js/firebase.js','utf8'),van=src.indexOf(' const inviteOpen='),tot=src.indexOf('    const accessCode=()=>',van);assert.ok(van>0&&tot>van);
const maak=({fout='',oud=null,al=false}={})=>{const log=[],c={log,Date,Number,String,Math,
 db:0,auth:{currentUser:{uid:'u1'}},currentProfile:{playerId:'p1',displayName:'Nieuw'},approvedGroup:()=>al,localStorage:{setItem:(k,v)=>log.push(['lokaal',k,v])},loadMemberships:async()=>log.push(['laden']),requestMembership:async g=>{log.push(['aanvraag',g]);return'pending'},membershipIndex:(g,r)=>({groupId:g,status:r.status,joinedAt:r.joinedAt}),
 f:{doc:(...a)=>a.slice(1).join('/'),getDocFromServer:async()=>({exists:()=>!!oud,data:()=>oud}),writeBatch:()=>({set:(p,r)=>log.push(['set',p,r]),update:(p,r)=>log.push(['update',p,r]),commit:async()=>{if(fout)throw Object.assign(new Error(fout),{code:fout});log.push(['klaar'])}})}};
 vm.createContext(c);vm.runInContext(src.slice(van,tot)+';globalThis.doe=joinWithInvite;globalThis.open=inviteOpen',c);return c};
const over=t=>({toMillis:()=>Date.now()+t}),inv={code:'ABCDEFGH23',suggestedGroupId:'g1',createdByPlayerId:'baas',createdAt:Date.now()+5e6,expiresAt:over(1e9),usedByAuthUid:'',revoked:false};
let c=maak();assert.equal(await c.doe(inv),'approved');let rij=c.log.find(x=>x[1]==='groups/g1/members/p1')[2];
assert.equal(rij.status,'approved');assert.equal(rij.role,'member');assert.equal(rij.inviteCode,inv.code);assert.equal(rij.approvedByPlayerId,'baas');assert.ok(rij.joinedAt>=inv.createdAt,'achterlopende klok telt niet mee');
assert.deepEqual(c.log.map(x=>x[0]),['set','set','update','klaar','lokaal','laden']);assert.equal(c.log[2][1],'accessInvites/'+inv.code);assert.equal(c.log[2][2].usedByAuthUid,'u1');
c=maak({oud:{requestedAt:7,status:'pending'}});await c.doe(inv);assert.equal(c.log[0][2].requestedAt,7,'lopende aanvraag houdt zijn datum');
c=maak({fout:'permission-denied'});assert.equal(await c.doe(inv),'pending');assert.deepEqual(c.log.at(-1),['aanvraag','g1']);
c=maak({fout:'unavailable'});await assert.rejects(c.doe(inv),e=>e.code==='unavailable','zonder verbinding niet stilletjes een aanvraag maken');assert.ok(!c.log.some(x=>x[0]==='aanvraag'));
for(const x of [{usedByAuthUid:'u9'},{revoked:true},{expiresAt:over(-1)}]){c=maak();assert.equal(c.open({...inv,...x}),false);assert.equal(await c.doe({...inv,...x}),'pending');assert.ok(!c.log.some(l=>l[0]==='set'))}
c=maak({al:true});assert.equal(await c.doe(inv),'approved');assert.equal(c.log.length,0);
console.log('OK: uitnodiging geeft direct lidmaatschap in één batch, met een gewone aanvraag als vangnet.');
