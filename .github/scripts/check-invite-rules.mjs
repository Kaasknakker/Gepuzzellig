/* K15: een uitnodiging van een groepsbeheerder is meteen de goedkeuring. Draait in de Firestore-emulator, via check-firestore-phase2.mjs. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { initializeTestEnvironment, assertSucceeds, assertFails as geweigerd } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, collection, query, where, setDoc, updateDoc, writeBatch, Timestamp } from 'firebase/firestore';
/* Weigeren telt alleen als de regel zelf nee zegt, niet als Firestore na 1000 stappen stopt. */
const assertFails=async p=>{const e=await geweigerd(p);assert.doesNotMatch(String(e?.message),/maximum of 1000/,'regels te zwaar voor Firestore')};
const env=await initializeTestEnvironment({projectId:'gepuzzellig-rules-test',firestore:{rules:fs.readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:8080}});
const gid='g_invite01',ander='g_invite02',P=n=>({authUid:'inv-'+n,playerId:'p_inv-'+n,email:n+'@example.test'}),baas=P('baas'),lid=P('lid'),baas2=P('baas2');
const player=p=>({playerId:p.playerId,authUid:p.authUid,displayName:p.authUid,createdAt:1,updatedAt:1});
const profile=p=>({authUid:p.authUid,playerId:p.playerId,displayName:p.authUid,groupId:'',role:'user',createdAt:1,updatedAt:1,inviteCode:'',invitedByAuthUid:'',groupJoinCode:'',theme:'shared',accent:'blue',accountState:'linked'});
const index=(g,m)=>({groupId:g,role:m.role,status:m.status,joinedAt:m.joinedAt,updatedAt:m.updatedAt});
const ctx=(p,extra={})=>env.authenticatedContext(p.authUid,{email:p.email,email_verified:true,firebase:{sign_in_provider:'google.com'},...extra}).firestore();
const member=(p,role,g=gid)=>({playerId:p.playerId,displayName:p.authUid,role,status:'approved',requestedAt:1,approvedAt:10,joinedAt:10,approvedByPlayerId:baas.playerId,updatedAt:10});
const invite=(code,voor,x={})=>({code,email:voor.email,createdByAuthUid:baas.authUid,createdByPlayerId:baas.playerId,createdByName:'Baas',suggestedGroupId:gid,suggestedGroupName:'Groep',createdAt:100,expiresAt:Timestamp.fromMillis(Date.now()+6e5),usedByAuthUid:'',usedAt:0,revoked:false,...x});
const admin=fn=>env.withSecurityRulesDisabled(c=>fn(c.firestore()));
const zetLid=async(d,g,p,m)=>{await setDoc(doc(d,'groups',g,'members',p.playerId),m);await setDoc(doc(d,'playerMemberships',p.playerId,'groups',g),index(g,m))};
const nieuw=async(n,...inv)=>{const p=P(n);await admin(async d=>{await setDoc(doc(d,'profiles',p.authUid),profile(p));await setDoc(doc(d,'players',p.playerId),player(p));for(const i of inv)await setDoc(doc(d,'accessInvites',i.code),i)});return p};
const rij=(p,code,x={})=>({playerId:p.playerId,displayName:'Nieuw',role:'member',status:'approved',requestedAt:200,approvedAt:200,joinedAt:200,approvedByPlayerId:baas.playerId,inviteCode:code,updatedAt:200,...x});
/* Precies de batch van de app: lidmaatschap, eigen index en uitnodiging op gebruikt. */
const schuifAan=(p,code,{x={},db=ctx(p),g=gid,gebruikt=true}={})=>{const b=writeBatch(db),r=rij(p,code,x);b.set(doc(db,'groups',g,'members',p.playerId),r);b.set(doc(db,'playerMemberships',p.playerId,'groups',g),index(g,r));if(gebruikt)b.update(doc(db,'accessInvites',code),{usedByAuthUid:p.authUid,usedAt:200});return b.commit()};
try{
 await env.clearFirestore();
 await admin(async d=>{for(const p of [baas,lid,baas2]){await setDoc(doc(d,'profiles',p.authUid),profile(p));await setDoc(doc(d,'players',p.playerId),player(p))}
  for(const [g,c] of [[gid,'INVGRP01'],[ander,'INVGRP02']])await setDoc(doc(d,'groups',g),{name:g,ownerAuthUid:baas.authUid,inviteCode:c,theme:'shared',accent:'blue',murdokuNames:[],createdAt:1,updatedAt:1});
  await zetLid(d,gid,baas,member(baas,'admin'));await zetLid(d,gid,baas2,member(baas2,'admin'));await zetLid(d,gid,lid,member(lid,'member'));await zetLid(d,ander,baas,member(baas,'admin'));
  await setDoc(doc(d,'groupActivity',gid,'items','oud'),{groupId:gid,playerId:baas.playerId,completedAt:50})});

 // De gewone weg: de beheerder maakt de uitnodiging zelf, de genodigde hoort er meteen bij, één keer.
 const a=await nieuw('a');await assertSucceeds(setDoc(doc(ctx(baas),'accessInvites','INVITE0A'),invite('INVITE0A',a)));
 await assertFails(schuifAan(a,'INVITE0A',{gebruikt:false}));
 await assertSucceeds(schuifAan(a,'INVITE0A'));await assertSucceeds(getDoc(doc(ctx(a),'groups',gid)));await assertFails(getDoc(doc(ctx(a),'groupActivity',gid,'items','oud')));
 // Daarna blijft het gewone beheer werken, en is de uitnodiging op: ook na verwijderen kom je er niet mee terug.
 await assertSucceeds(updateDoc(doc(ctx(a),'groups',gid,'members',a.playerId),{displayName:'Andere naam',updatedAt:210}));
 await assertFails(updateDoc(doc(ctx(a),'groups',gid,'members',a.playerId),{role:'admin',updatedAt:211}));
 {const x=ctx(baas),b=writeBatch(x);b.delete(doc(x,'groups',gid,'members',a.playerId));b.delete(doc(x,'playerMemberships',a.playerId,'groups',gid));await assertSucceeds(b.commit())}
 await assertFails(schuifAan(a,'INVITE0A'));

 // Alles wat niet klopt, komt er niet in.
 const b=await nieuw('b',invite('INVITE0B',P('b')),invite('VERLOPEN',P('b'),{expiresAt:Timestamp.fromMillis(Date.now()-1000)}),invite('INGETROK',P('b'),{revoked:true}),invite('GEBRUIKT',P('b'),{usedByAuthUid:'iemand',usedAt:5}),invite('VANLID00',P('b'),{createdByAuthUid:lid.authUid,createdByPlayerId:lid.playerId}),invite('ANDERADR',P('c')));
 for(const code of ['VERLOPEN','INGETROK','GEBRUIKT','ANDERADR'])await assertFails(schuifAan(b,code));
 await assertFails(schuifAan(b,'VANLID00',{x:{approvedByPlayerId:lid.playerId}}));
 await assertFails(schuifAan(b,'INVITE0B',{x:{role:'admin'}}));
 await assertFails(schuifAan(b,'INVITE0B',{x:{joinedAt:20}}));
 await assertFails(schuifAan(b,'INVITE0B',{x:{approvedByPlayerId:baas2.playerId}}));
 await assertFails(schuifAan(b,'INVITE0B',{g:ander}));
 await assertFails(schuifAan(b,'INVITE0B',{db:ctx(b,{email_verified:false})}));
 await assertFails(schuifAan(b,'INVITE0B',{db:ctx(b,{email:'ander@example.test'})}));
 await assertFails(schuifAan(b,'BESTNIET',{gebruikt:false}));
 {const x=ctx(b),w=writeBatch(x),r=rij(b,'INVITE0B');delete r.inviteCode;w.set(doc(x,'groups',gid,'members',b.playerId),r);w.set(doc(x,'playerMemberships',b.playerId,'groups',gid),index(gid,r));await assertFails(w.commit())}
 await assertSucceeds(schuifAan(b,'INVITE0B'));

 // Is de uitnodiger zelf geen beheerder meer, dan telt zijn uitnodiging niet meer.
 const c=await nieuw('c',invite('INVITE0C',P('c'),{createdByAuthUid:baas2.authUid,createdByPlayerId:baas2.playerId}));
 await admin(d=>zetLid(d,gid,baas2,{...member(baas2,'member'),updatedAt:20}));await assertFails(schuifAan(c,'INVITE0C',{x:{approvedByPlayerId:baas2.playerId}}));

 // Een lopende aanvraag wordt met een uitnodiging meteen goed. Na een afwijzing telt alleen een nieuwere uitnodiging.
 const e=await nieuw('e',invite('INVITE0E',P('e'))),wacht={...rij(e,''),status:'pending',approvedAt:0,joinedAt:0,approvedByPlayerId:'',requestedAt:150,updatedAt:150};delete wacht.inviteCode;
 await admin(d=>zetLid(d,gid,e,wacht));await assertFails(schuifAan(e,'INVITE0E',{x:{requestedAt:151}}));await assertSucceeds(schuifAan(e,'INVITE0E',{x:{requestedAt:150}}));
 const h=await nieuw('h',invite('INVITE0H',P('h')),invite('NIEUWER0',P('h'),{createdAt:180}));await admin(d=>zetLid(d,gid,h,{...wacht,playerId:h.playerId,status:'rejected'}));
 await assertFails(schuifAan(h,'INVITE0H',{x:{requestedAt:150}}));await assertSucceeds(schuifAan(h,'NIEUWER0',{x:{requestedAt:150}}));

 // Eigen uitnodigingen terugzien en intrekken mag, die van een ander niet.
 await nieuw('k',invite('INVITE0K',P('k')));const mijn=x=>getDocs(query(collection(x,'accessInvites'),where('createdByAuthUid','==',baas.authUid)));
 await assertSucceeds(mijn(ctx(baas)));await assertFails(mijn(ctx(lid)));await assertFails(getDocs(collection(ctx(baas),'accessInvites')));
 await assertFails(updateDoc(doc(ctx(lid),'accessInvites','INVITE0K'),{revoked:true}));await assertSucceeds(updateDoc(doc(ctx(baas),'accessInvites','INVITE0K'),{revoked:true}));
 await assertFails(schuifAan(P('k'),'INVITE0K'));
 console.log('OK: uitnodiging van een beheerder geeft één keer direct toegang, alleen op naam, binnen de week, niet ingetrokken en zolang de uitnodiger beheerder is.');
}finally{await env.cleanup()}
