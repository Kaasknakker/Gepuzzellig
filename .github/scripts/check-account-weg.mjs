/* K18b: account verwijderen, met de code van de app tegen de echte Firestore-regels. Draait in de emulator, via check-firestore-phase2.mjs. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import * as f from 'firebase/firestore';
import '../../js/account-weg.js';
const {ACCOUNT_WEG}=globalThis,{doc,setDoc,updateDoc,deleteDoc,getDocs,collection,writeBatch}=f;
const env=await initializeTestEnvironment({projectId:'gepuzzellig-rules-test',firestore:{rules:fs.readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:8080}});
const P=n=>({authUid:'weg-'+n,playerId:'p_weg-'+n,email:n+'@example.test'}),kees=P('kees'),lies=P('lies'),mark=P('mark'),solo={...P('solo'),email:''};
const ctx=p=>env.authenticatedContext(p.authUid,p.email?{email:p.email,email_verified:true,firebase:{sign_in_provider:'google.com'}}:{firebase:{sign_in_provider:'anonymous'}}).firestore();
const admin=fn=>env.withSecurityRulesDisabled(c=>fn(c.firestore()));
const wis=p=>ACCOUNT_WEG.wis(f,ctx(p),{...p});
const lid=(p,role,joinedAt,status='approved')=>({playerId:p.playerId,displayName:p.authUid,role,status,requestedAt:1,approvedAt:joinedAt,joinedAt,approvedByPlayerId:kees.playerId,updatedAt:joinedAt||1});
const zetLid=async(d,g,p,m)=>{await setDoc(doc(d,'groups',g,'members',p.playerId),m);await setDoc(doc(d,'playerMemberships',p.playerId,'groups',g),{groupId:g,role:m.role,status:m.status,joinedAt:m.joinedAt,updatedAt:m.updatedAt})};
/* Alles waar iemands speler-id, inlog-id of adres nog in staat. */
const SPOREN={profiles:1,players:1,playerResults:'items',progress:'items',dailyPlans:'days',playerMemberships:'groups',groupActivity:'items',groupDailyPlans:'items',groups:'members',groupInvites:1,presence:1,results:1,status:1,accessInvites:1};
const ouders={playerResults:[kees,lies,mark,solo].map(p=>p.playerId),groupActivity:['g_samen01','g_alleen1','g_vroeger','g_mark001'],groups:['g_samen01','g_alleen1','g_vroeger','g_mark001']};
const sporen=async p=>{const uit=[];await admin(async d=>{for(const[root,sub]of Object.entries(SPOREN)){const paden=sub===1?[[root]]:[...(root==='groups'?[[root]]:[]),...(root==='groupActivity'||root==='groupDailyPlans'||root==='groups'?ouders.groups:ouders.playerResults).map(o=>[root,o,sub])];
 for(const pad of paden)for(const x of (await getDocs(collection(d,...pad))).docs){const t=x.ref.path+JSON.stringify(x.data());if(t.includes(p.playerId)||t.includes('"'+p.authUid+'"')||(p.email&&t.includes(p.email)))uit.push(x.ref.path)}}});return uit};
try{
 await env.clearFirestore();
 await admin(async d=>{
  for(const p of [kees,lies,mark,solo]){await setDoc(doc(d,'profiles',p.authUid),{authUid:p.authUid,playerId:p.playerId,displayName:p.authUid,groupId:'',role:'user',createdAt:1,updatedAt:1,inviteCode:'',invitedByAuthUid:'',groupJoinCode:'',theme:'shared',accent:'blue',accountState:p.email?'linked':'anonymous',preferences:{favoritePuzzleTypes:['bin'],dailyDifficulty:{}}});await setDoc(doc(d,'players',p.playerId),{playerId:p.playerId,authUid:p.authUid,displayName:p.authUid,createdAt:1,updatedAt:1});
   await setDoc(doc(d,'dailyPlans',p.playerId,'days','2026-12-25'),{playerId:p.playerId})}
  const groep=(g,code,wie)=>Promise.all([setDoc(doc(d,'groups',g),{name:g,ownerAuthUid:wie.authUid,inviteCode:code,theme:'shared',accent:'blue',murdokuNames:[],createdAt:1,updatedAt:1}),setDoc(doc(d,'groupInvites',code),{groupId:g,ownerAuthUid:wie.authUid,createdAt:1})]);
  await groep('g_samen01','WEGSAM01',mark);await groep('g_alleen1','WEGALL01',kees);await groep('g_vroeger','WEGVRO01',mark);await groep('g_mark001','WEGMRK01',mark);
  await zetLid(d,'g_samen01',kees,lid(kees,'admin',10));await zetLid(d,'g_samen01',mark,lid(mark,'member',30));await zetLid(d,'g_samen01',lies,lid(lies,'member',20));
  await zetLid(d,'g_alleen1',kees,lid(kees,'admin',10));await zetLid(d,'g_alleen1',solo,lid(solo,'member',0,'pending'));await zetLid(d,'g_mark001',mark,lid(mark,'admin',10));await zetLid(d,'g_mark001',kees,lid(kees,'member',20));
  for(const p of [kees,lies]){const w=[];for(let i=0;i<95;i++){const id='r'+i;w.push(setDoc(doc(d,'playerResults',p.playerId,'items',id),{playerId:p.playerId,groupId:i%9?'g_samen01':'g_vroeger'}),setDoc(doc(d,'groupActivity',i%9?'g_samen01':'g_vroeger','items',p.playerId+id),{playerId:p.playerId,completedAt:50+i}))}
   for(let i=0;i<45;i++)w.push(setDoc(doc(d,'progress',p.playerId,'items','v'+i),{playerId:p.playerId}));await Promise.all(w);
   await setDoc(doc(d,'groupDailyPlans','g_samen01','items','2026-12-25_'+p.playerId),{playerId:p.playerId,sharedAt:60});await setDoc(doc(d,'presence','g_samen01_'+p.playerId),{uid:p.playerId,group:'g_samen01'});
   await setDoc(doc(d,'results','oud_'+p.playerId),{uid:p.playerId,group:'oud'});await setDoc(doc(d,'status','oud_'+p.playerId),{uid:p.playerId,group:'oud'})}
  const uitn=(code,van,email)=>setDoc(doc(d,'accessInvites',code),{code,email,createdByAuthUid:van.authUid,createdByPlayerId:van.playerId,suggestedGroupId:'g_samen01',usedByAuthUid:'',revoked:false,createdAt:1});
  await uitn('VANKEES1',kees,'iemand@example.test');await uitn('AANKEES1',mark,kees.email);await uitn('VANMARK1',mark,'iemand@example.test')});

 // Zonder "deleting" mag niets hiervan, en niemand kan een ander wissen of de status van een ander zetten.
 const k=ctx(kees),l=ctx(lies);
 await assertFails(deleteDoc(doc(k,'players',kees.playerId)));await assertFails(deleteDoc(doc(k,'profiles',kees.authUid)));await assertFails(deleteDoc(doc(k,'dailyPlans',kees.playerId,'days','2026-12-25')));await assertFails(deleteDoc(doc(k,'results','oud_'+kees.playerId)));await assertFails(deleteDoc(doc(k,'accessInvites','VANKEES1')));
 {const b=writeBatch(k);b.delete(doc(k,'groups','g_mark001','members',kees.playerId));b.delete(doc(k,'playerMemberships',kees.playerId,'groups','g_mark001'));await assertFails(b.commit())}
 await assertFails(updateDoc(doc(l,'profiles',kees.authUid),{accountState:'deleting',updatedAt:5}));

 // Kees gaat weg: geen spoor meer. De groep met anderen blijft en krijgt het langste lid als beheerder, zijn eigen lege groep verdwijnt met de openstaande aanvraag.
 const vanLies=(await sporen(lies)).length;assert.ok((await sporen(kees)).length>240);
 await assertSucceeds(wis(kees));/* Alleen bij anderen staat nog wie hen ooit goedkeurde: een nummer zonder naam. */assert.deepEqual((await sporen(kees)).filter(p=>p.includes(kees.playerId)||!/members/.test(p)),[]);
 await admin(async d=>{const lees=async(...p)=>(await f.getDoc(doc(d,...p))).data();
  assert.equal((await lees('groups','g_samen01','members',lies.playerId)).role,'admin');assert.equal((await lees('playerMemberships',lies.playerId,'groups','g_samen01')).role,'admin');assert.equal((await lees('groups','g_samen01','members',mark.playerId)).role,'member');
  assert.equal(await lees('groups','g_samen01','members',kees.playerId),undefined);assert.equal(await lees('groups','g_alleen1'),undefined);assert.equal(await lees('groups','g_alleen1','members',solo.playerId),undefined);assert.ok(await lees('groups','g_mark001'));assert.ok(await lees('accessInvites','VANMARK1'))});
 assert.equal((await sporen(lies)).length,vanLies,'van een ander is niets gewist');

 // Halverwege: wie op "deleting" staat kan niet terug, niets van een ander wissen, en het later afmaken.
 await assertSucceeds(updateDoc(doc(l,'profiles',lies.authUid),{accountState:'deleting',updatedAt:6}));await assertFails(updateDoc(doc(l,'profiles',lies.authUid),{accountState:'linked',updatedAt:7}));
 await assertFails(deleteDoc(doc(l,'players',mark.playerId)));await assertFails(deleteDoc(doc(l,'groups','g_mark001')));await assertFails(deleteDoc(doc(l,'accessInvites','VANMARK1')));await assertFails(deleteDoc(doc(l,'groups','g_samen01')));
 await assertSucceeds(wis(lies));assert.deepEqual((await sporen(lies)).filter(p=>p.includes(lies.playerId)||!/members/.test(p)),[]);
 await assertSucceeds(wis(solo));assert.deepEqual(await sporen(solo),[]);

 // De eigenaar kan zichzelf niet wissen.
 await admin(async d=>{await setDoc(doc(d,'profiles','weg-baas'),{authUid:'weg-baas',playerId:'u-peter',displayName:'P',groupId:'',role:'user',accountState:'linked',createdAt:1,updatedAt:1});await setDoc(doc(d,'players','u-peter'),{playerId:'u-peter',authUid:'weg-baas'})});
 await assertFails(updateDoc(doc(ctx({authUid:'weg-baas',email:'b@example.test'}),'profiles','weg-baas'),{accountState:'deleting',updatedAt:5}));
 console.log('OK: account verwijderen laat niets van de speler achter, laat anderen met rust, en kan later worden afgemaakt.');
}finally{await env.cleanup()}
