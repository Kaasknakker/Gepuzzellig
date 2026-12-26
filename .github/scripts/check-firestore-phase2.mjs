import fs from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, collection, query, where, setDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
const projectId='gepuzzellig-rules-test',rules=fs.readFileSync('firestore.rules','utf8'),fx=JSON.parse(fs.readFileSync('test/fixtures/firestore-phase2.json','utf8'));
const env=await initializeTestEnvironment({projectId,firestore:{rules,host:'127.0.0.1',port:8080}});
const playerDoc=p=>({playerId:p.playerId,authUid:p.authUid,displayName:p.displayName,createdAt:1,updatedAt:1});
const profileDoc=p=>({authUid:p.authUid,playerId:p.playerId,displayName:p.displayName,groupId:'',role:'user',createdAt:1,updatedAt:1,inviteCode:'fixture000',invitedByAuthUid:'fixture',groupJoinCode:'',theme:'shared',accent:'blue'});
const indexOf=(m,gid)=>({groupId:gid,role:m.role,status:m.status,joinedAt:m.joinedAt||0,updatedAt:m.updatedAt});
try{
 await env.withSecurityRulesDisabled(async c=>{const db=c.firestore();
  for(const p of Object.values(fx.players)){await setDoc(doc(db,'players',p.playerId),playerDoc(p));await setDoc(doc(db,'profiles',p.authUid),profileDoc(p));}
  await setDoc(doc(db,'groups',fx.group.id),{name:fx.group.name,ownerAuthUid:'auth-admin',inviteCode:'rules01',theme:'shared',accent:'blue',murdokuNames:[],createdAt:1,updatedAt:1});
  for(const m of Object.values(fx.memberships)){await setDoc(doc(db,'groups',fx.group.id,'members',m.playerId),m);await setDoc(doc(db,'playerMemberships',m.playerId,'groups',fx.group.id),indexOf(m,fx.group.id));}
  await setDoc(doc(db,'progress','p_solo','items','daily-bin'),{playerId:'p_solo',puzzleType:'bin',mode:'daily',puzzleKey:'bin:fixture',difficulty:'normal',state:{cells:[]},progressPercent:20,startedAt:10,updatedAt:20});
  const legacyMember=fx.players.member,legacyGroup=fx.group.id;
  const legacyResultId=legacyGroup+'_2026-10-24_bin.2_'+legacyMember.playerId,legacyStatusId=legacyGroup+'_'+legacyMember.playerId;
  await setDoc(doc(db,'results',legacyResultId),{uid:legacyMember.playerId,group:legacyGroup,name:'Member',date:'2026-10-24',type:'bin.2',secs:90,mist:0,hints:0,hintSteps:{look:0,reason:0,move:0,legacy:0},emo:'',note:''});
  await setDoc(doc(db,'status',legacyStatusId),{uid:legacyMember.playerId,group:legacyGroup,name:'Member',date:'2026-10-24',type:'bin.2',at:100,progress:{'d:2026-10-24:bin.2':{k:'d:2026-10-24:bin.2',pc:25}}});
 });
 const db=p=>env.authenticatedContext(p.authUid).firestore(),{solo,pending,member,admin,outsider}=fx.players;
 const legacyResultId=fx.group.id+'_2026-10-24_bin.2_'+member.playerId,legacyStatusId=fx.group.id+'_'+member.playerId;
 await assertSucceeds(getDoc(doc(db(member),'results',legacyResultId)));await assertFails(updateDoc(doc(db(member),'results',legacyResultId),{secs:91}));await assertFails(deleteDoc(doc(db(member),'results',legacyResultId)));
 await assertSucceeds(getDoc(doc(db(member),'status',legacyStatusId)));await assertFails(updateDoc(doc(db(member),'status',legacyStatusId),{at:101}));await assertFails(deleteDoc(doc(db(member),'status',legacyStatusId)));
 await assertFails(getDoc(doc(db(outsider),'results',legacyResultId)));await assertFails(getDoc(doc(db(outsider),'status',legacyStatusId)));
 // De voor de migratie gedeelde Rekensukkels-historie blijft uitsluitend toegankelijk
 // voor beide oorspronkelijke leden, niet voor een later toegevoegd groepslid.
 const historicGid='peter-aart-jk4hv92t',historicPeter={authUid:'history-peter',playerId:'u-peter'},historicAart={authUid:'history-aart',playerId:'u-aart'},historicNew={authUid:'history-new',playerId:'p_history-new'};
 await env.withSecurityRulesDisabled(async c=>{
  const x=c.firestore();
  await setDoc(doc(x,'groups',historicGid),{name:'Rekensukkels',ownerAuthUid:historicPeter.authUid,inviteCode:'HISTORIC',theme:'shared',accent:'blue',murdokuNames:[],createdAt:1,updatedAt:1});
  for(const p of [historicPeter,historicAart,historicNew]){
   await setDoc(doc(x,'profiles',p.authUid),{...profileDoc({...p,displayName:p.authUid}),groupId:historicGid,role:p===historicNew?'admin':'user'});
   await setDoc(doc(x,'players',p.playerId),playerDoc({...p,displayName:p.authUid}));
   const m={playerId:p.playerId,displayName:p.authUid,role:'member',status:'approved',requestedAt:1,approvedAt:10,joinedAt:p===historicNew?300:100,approvedByPlayerId:historicPeter.playerId,updatedAt:p===historicNew?300:100};
   await setDoc(doc(x,'groups',historicGid,'members',p.playerId),m);
   await setDoc(doc(x,'playerMemberships',p.playerId,'groups',historicGid),indexOf(m,historicGid));
  }
  for(const p of [historicPeter,historicAart])await setDoc(doc(x,'results',historicGid+'_2026-10-22_bin.2_'+p.playerId),{uid:p.playerId,group:historicGid,name:p.authUid,date:'2026-10-22',type:'bin.2',secs:75});
  for(const [suffix,when] of [['old',200],['new',350]]){
   await setDoc(doc(x,'groupActivity',historicGid,'items',suffix),{groupId:historicGid,playerId:historicPeter.playerId,completedAt:when});
   await setDoc(doc(x,'groupDailyPlans',historicGid,'items',suffix),{groupId:historicGid,playerId:historicPeter.playerId,sharedAt:when});
  }
 });
 const historicRows=p=>getDocs(query(collection(db(p),'results'),where('group','==',historicGid)));
 await assertSucceeds(historicRows(historicPeter));
 await assertSucceeds(historicRows(historicAart));
 await assertFails(historicRows(historicNew));
 await assertFails(historicRows(outsider));
 await assertFails(getDoc(doc(db(historicNew),'results',historicGid+'_2026-10-22_bin.2_u-aart')));
 await assertFails(getDoc(doc(db(historicAart),'results',legacyResultId)));
 await assertFails(updateDoc(doc(db(historicAart),'results',historicGid+'_2026-10-22_bin.2_u-peter'),{secs:80}));
 // Nieuwe groepsleden kunnen geen activiteit/dagplannen van vóór joinedAt lezen,
 // ook niet door een brede query te proberen.
 await assertSucceeds(getDocs(query(collection(db(historicAart),'groupActivity',historicGid,'items'),where('completedAt','>=',100))));
 await assertFails(getDoc(doc(db(historicNew),'groupActivity',historicGid,'items','old')));
 await assertFails(getDocs(query(collection(db(historicNew),'groupActivity',historicGid,'items'),where('completedAt','>=',100))));
 const freshActivity=await assertSucceeds(getDocs(query(collection(db(historicNew),'groupActivity',historicGid,'items'),where('completedAt','>=',300))));
 if(freshActivity.size!==1)throw Error('Nieuw groepslid ziet niet uitsluitend nieuwe activiteit');
 await assertFails(getDoc(doc(db(historicNew),'groupDailyPlans',historicGid,'items','old')));
 await assertFails(getDocs(query(collection(db(historicNew),'groupDailyPlans',historicGid,'items'),where('sharedAt','>=',100))));
 const freshPlans=await assertSucceeds(getDocs(query(collection(db(historicNew),'groupDailyPlans',historicGid,'items'),where('sharedAt','>=',300))));
 if(freshPlans.size!==1)throw Error('Nieuw groepslid ziet niet uitsluitend nieuwe dagplannen');
 const anonUid='auth-new-anon',anonPlayer='p_'+anonUid,anonDb=env.authenticatedContext(anonUid,{firebase:{sign_in_provider:'anonymous'}}).firestore();
 const anonProfile={authUid:anonUid,playerId:anonPlayer,displayName:'Solo tester',groupId:'',role:'user',accountState:'anonymous',createdAt:300,updatedAt:300,inviteCode:'',invitedByAuthUid:'',groupJoinCode:'',theme:'shared',accent:'blue',preferences:{favoritePuzzleTypes:['bin','star','nono'],dailyDifficulty:{bin:'normal',star:'normal',nono:'normal',hex:'normal',plus:'normal',mur:'normal'}}};
 await assertSucceeds(setDoc(doc(anonDb,'profiles',anonUid),anonProfile));await assertSucceeds(setDoc(doc(anonDb,'players',anonPlayer),{playerId:anonPlayer,authUid:anonUid,displayName:'Solo tester',createdAt:300,updatedAt:300}));
 await assertFails(updateDoc(doc(anonDb,'profiles',anonUid),{playerId:'p_second_identity',updatedAt:301}));
 await assertSucceeds(setDoc(doc(anonDb,'dailyPlans',anonPlayer,'days','2026-10-24'),{schemaVersion:4,playerId:anonPlayer,date:'2026-10-24',favoritePuzzleTypes:['bin','star','nono'],difficulties:{bin:'normal',star:'hard',nono:'easy'},createdAt:305}));
 await assertSucceeds(getDoc(doc(anonDb,'dailyPlans',anonPlayer,'days','2026-10-24')));
 await assertFails(updateDoc(doc(anonDb,'dailyPlans',anonPlayer,'days','2026-10-24'),{favoritePuzzleTypes:['bin']}));
 await assertFails(getDoc(doc(db(outsider),'dailyPlans',anonPlayer,'days','2026-10-24')));
 const linkedDb=env.authenticatedContext(anonUid,{email:'solo@example.test',email_verified:true,firebase:{sign_in_provider:'google.com'}}).firestore();
 await assertSucceeds(updateDoc(doc(linkedDb,'profiles',anonUid),{accountState:'linked',updatedAt:302}));await assertFails(updateDoc(doc(linkedDb,'profiles',anonUid),{playerId:'p_second_identity',updatedAt:303}));
 await assertSucceeds(getDoc(doc(db(solo),'players',solo.playerId)));await assertFails(getDoc(doc(db(outsider),'players',solo.playerId)));
 await assertSucceeds(getDoc(doc(db(solo),'progress',solo.playerId,'items','daily-bin')));
 const personalResult={schemaVersion:3,playerId:solo.playerId,name:'Solo',groupId:'',puzzleDate:'2026-10-24',completedOn:'2026-10-24',puzzleType:'bin',resultType:'bin.2',mode:'daily',difficulty:'2',variant:'',deviceVariant:'ipad',puzzleKey:'2026-10-24:bin.2',secs:120,mist:0,hints:0,emo:'',note:'',legacyResultId:'',createdAt:400,updatedAt:400};
 await assertSucceeds(setDoc(doc(db(solo),'playerResults',solo.playerId,'items','daily-bin'),personalResult));await assertFails(setDoc(doc(db(outsider),'playerResults',solo.playerId,'items','bad'),{...personalResult,playerId:solo.playerId,puzzleKey:'bad'}));
 await assertSucceeds(setDoc(doc(db(solo),'progress',solo.playerId,'items','phase4-free'),{schemaVersion:3,legacyKey:'p:star.3',playerId:solo.playerId,puzzleType:'star',mode:'free',puzzleKey:'p:star.3',difficulty:'3',variant:'',deviceVariant:'ipad',state:{k:'p:star.3',pc:25},progressPercent:25,startedAt:410,updatedAt:411}));await assertFails(getDoc(doc(db(outsider),'progress',solo.playerId,'items','daily-bin')));
 const deletion={schemaVersion:3,legacyKey:'d:2026-10-24:bin.2',playerId:solo.playerId,puzzleType:'bin',mode:'daily',puzzleKey:'d:2026-10-24:bin.2',difficulty:'2',variant:'',deviceVariant:'',state:{k:'d:2026-10-24:bin.2',at:450,pc:0,deleted:true},progressPercent:0,startedAt:450,updatedAt:450};
 await assertSucceeds(setDoc(doc(db(solo),'progress',solo.playerId,'items','deleted-daily'),deletion));
 await assertFails(getDoc(doc(db(outsider),'progress',solo.playerId,'items','deleted-daily')));
 await assertFails(setDoc(doc(db(outsider),'progress',solo.playerId,'items','deleted-daily'),deletion));
 // Solo -> pending: canonical membership en inverse index moeten in dezelfde batch worden geschreven.
 const request={playerId:solo.playerId,displayName:'Solo',role:'member',status:'pending',requestedAt:500,approvedAt:0,joinedAt:0,approvedByPlayerId:'',updatedAt:500};
 {const x=db(solo),b=writeBatch(x);b.set(doc(x,'groups',fx.group.id,'members',solo.playerId),request);b.set(doc(x,'playerMemberships',solo.playerId,'groups',fx.group.id),indexOf(request,fx.group.id));await assertSucceeds(b.commit())}
 await assertFails(setDoc(doc(db(solo),'groups',fx.group.id,'members','p_fake'),{...request,playerId:'p_fake'}));
 // Pending -> approved door groepsadmin, eveneens atomair met inverse index.
 const approved={...fx.memberships.pending,status:'approved',approvedAt:510,joinedAt:510,approvedByPlayerId:admin.playerId,updatedAt:510};
 {const x=db(admin),b=writeBatch(x);b.set(doc(x,'groups',fx.group.id,'members',pending.playerId),approved);b.set(doc(x,'playerMemberships',pending.playerId,'groups',fx.group.id),indexOf(approved,fx.group.id));await assertSucceeds(b.commit())}
 await assertFails(updateDoc(doc(db(member),'groups',fx.group.id,'members',pending.playerId),{role:'admin',updatedAt:520}));
 // Meerdere admins: admin kan een ander approved lid promoveren en later weer degraderen.
 const promoted={...fx.memberships.member,role:'admin',updatedAt:530};
 {const x=db(admin),b=writeBatch(x);b.set(doc(x,'groups',fx.group.id,'members',member.playerId),promoted);b.set(doc(x,'playerMemberships',member.playerId,'groups',fx.group.id),indexOf(promoted,fx.group.id));await assertSucceeds(b.commit())}
 // De zojuist gepromoveerde membership-admin kan zelf een andere pending aanvraag goedkeuren.
 const soloApproved={...request,status:'approved',approvedAt:535,joinedAt:535,approvedByPlayerId:member.playerId,updatedAt:535};
 {const x=db(member),b=writeBatch(x);b.set(doc(x,'groups',fx.group.id,'members',solo.playerId),soloApproved);b.set(doc(x,'playerMemberships',solo.playerId,'groups',fx.group.id),indexOf(soloApproved,fx.group.id));await assertSucceeds(b.commit())}
 const demoted={...promoted,role:'member',updatedAt:540};
 {const x=db(admin),b=writeBatch(x);b.set(doc(x,'groups',fx.group.id,'members',member.playerId),demoted);b.set(doc(x,'playerMemberships',member.playerId,'groups',fx.group.id),indexOf(demoted,fx.group.id));await assertSucceeds(b.commit())}
 // S43: eigen naam in het eigen lidmaatschap wijzigen mag; rol, status of andermans naam niet.
 await assertSucceeds(updateDoc(doc(db(member),'groups',fx.group.id,'members',member.playerId),{displayName:'Nieuwe naam',updatedAt:541}));
 await assertFails(updateDoc(doc(db(member),'groups',fx.group.id,'members',member.playerId),{displayName:'Baas',role:'admin',updatedAt:542}));
 await assertFails(updateDoc(doc(db(member),'groups',fx.group.id,'members',member.playerId),{status:'pending',updatedAt:543}));
 await assertFails(updateDoc(doc(db(member),'groups',fx.group.id,'members',member.playerId),{displayName:'',updatedAt:544}));
 await assertFails(updateDoc(doc(db(member),'groups',fx.group.id,'members',member.playerId),{displayName:'Te vroeg',updatedAt:1}));
 await assertFails(updateDoc(doc(db(member),'groups',fx.group.id,'members',admin.playerId),{displayName:'Overgenomen',updatedAt:545}));
 // Laatste-adminbescherming: een admin kan zichzelf nooit degraderen/verwijderen.
 await assertFails(updateDoc(doc(db(admin),'groups',fx.group.id,'members',admin.playerId),{role:'member',updatedAt:550}));await assertFails(deleteDoc(doc(db(admin),'groups',fx.group.id,'members',admin.playerId)));
 // Eén speler kan naast de eerste groep een tweede approved membership hebben.
 const gid2='g_rules02',now=600,admin2={playerId:admin.playerId,displayName:'Admin',role:'admin',status:'approved',requestedAt:now,approvedAt:now,joinedAt:now,approvedByPlayerId:admin.playerId,updatedAt:now};
 {const x=db(admin),b=writeBatch(x);b.set(doc(x,'groups',gid2),{name:'Tweede groep',ownerAuthUid:admin.authUid,inviteCode:'rules02',theme:'shared',accent:'blue',murdokuNames:[],createdAt:now,updatedAt:now});b.set(doc(x,'groups',gid2,'members',admin.playerId),admin2);b.set(doc(x,'playerMemberships',admin.playerId,'groups',gid2),indexOf(admin2,gid2));await assertSucceeds(b.commit())}
 await assertSucceeds(getDoc(doc(db(admin),'playerMemberships',admin.playerId,'groups',fx.group.id)));await assertSucceeds(getDoc(doc(db(admin),'playerMemberships',admin.playerId,'groups',gid2)));
 await assertFails(getDoc(doc(db(outsider),'playerMemberships',member.playerId,'groups',fx.group.id)));
 // Fase 8: sociale projecties zijn alleen zichtbaar binnen approved memberships en pas vanaf joinedAt.
 const joined=Number(fx.memberships.member.joinedAt)||1,social={schemaVersion:1,groupId:fx.group.id,playerId:member.playerId,name:'Member',puzzleDate:'2026-10-24',completedOn:'2026-10-24',puzzleType:'bin',resultType:'bin.2',mode:'daily',difficulty:'2',variant:'',deviceVariant:'ipad',puzzleKey:'2026-10-24:bin.2',secs:111,mist:0,hints:0,hintSteps:{},completedAt:joined+10};
 await assertSucceeds(setDoc(doc(db(member),'groupActivity',fx.group.id,'items','member-bin'),social));
 await assertSucceeds(getDoc(doc(db(admin),'groupActivity',fx.group.id,'items','member-bin')));
 await assertFails(getDoc(doc(db(outsider),'groupActivity',fx.group.id,'items','member-bin')));
 await assertFails(setDoc(doc(db(member),'groupActivity',fx.group.id,'items','too-old'),{...social,puzzleKey:'old',completedAt:Math.max(1,joined-1)}));
 const sharedPlan={schemaVersion:1,groupId:fx.group.id,playerId:member.playerId,displayName:'Member',date:'2026-10-24',favoritePuzzleTypes:['bin','star'],difficulties:{bin:'normal',star:'hard'},createdAt:Math.max(1,joined-20),sharedAt:joined+20};
 await assertSucceeds(setDoc(doc(db(member),'groupDailyPlans',fx.group.id,'items','2026-10-24_'+member.playerId),sharedPlan));
 await assertSucceeds(getDoc(doc(db(admin),'groupDailyPlans',fx.group.id,'items','2026-10-24_'+member.playerId)));
 await assertFails(getDoc(doc(db(outsider),'groupDailyPlans',fx.group.id,'items','2026-10-24_'+member.playerId)));
 console.log('Fase 2-8 Firestore-rules: solo, persoonlijke data, legacy gameplay read-only, memberships, joinedAt-sociale projecties en laatste-adminbescherming geslaagd.');
}finally{await env.cleanup()}

await import('./check-security-boundaries.mjs');
await import('./check-invite-rules.mjs');
await import('./check-account-weg.mjs');
await import('./check-migration-emulator.mjs');
