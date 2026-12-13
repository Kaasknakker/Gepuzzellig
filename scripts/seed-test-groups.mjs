#!/usr/bin/env node
import {initializeApp} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
const PROJECT="gepuzzellig-test"; // Test-only fixture seed; productie is hier bewust uitgesloten.
if(process.env.GOOGLE_CLOUD_PROJECT!==PROJECT)throw new Error("Alleen toegestaan voor gepuzzellig-test");
initializeApp({projectId:PROJECT});
const db=getFirestore(),authUid="fVY1NyHBkMgrSd21AlVcBYzN7Td2",playerId="p_fVY1NyHBkMgrSd21AlVcBYzN7Td2",now=Date.now();
const profile=(await db.doc("profiles/"+authUid).get()).data();
if(!profile||profile.playerId!==playerId)throw new Error("Verwacht testprofiel niet gevonden");
const peterName=profile.displayName||"Peter",fmt=d=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Amsterdam",year:"numeric",month:"2-digit",day:"2-digit"}).format(d),today=fmt(new Date()),day=n=>fmt(new Date(Date.now()-n*86400000));
// Zelfde rotatie als featOf() in js/core.js: de Puzzel van de dag.
const FEATORD=["star","bin","mur","nono","plus","hex"],ACTIVE=new Set(FEATORD),featOf=ds=>{const[y,m,d]=ds.split("-").map(Number),n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,0,5))/864e5);return FEATORD[((n%6)+6)%6]};
// Deterministische 'willekeur': opnieuw seeden op dezelfde dag geeft dezelfde data.
let seed=[...today].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);const R=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
// Rekensukkels krijgt ruim een jaar geschiedenis (oude doos, jaaroverzicht, mijlpalen, karakterzin, "deze maand vaker"); de andere groepen 45 dagen.
const HISTORY=45,LONG=400,dayStart=back=>new Date(day(back)+"T00:00:00+01:00").getTime();
const groups=[
 {id:"g_testduo",name:"Testduo",accent:"teal",history:HISTORY,members:[[playerId,peterName],["test-noor","Noor"]]},
 {id:"g_testzes",name:"Testgroep 6",accent:"purple",history:HISTORY,members:[[playerId,peterName],["test-sam","Sam"],["test-finn","Finn"],["test-mila","Mila"],["test-daan","Daan"],["test-zoe","Zoë"]]},
 {id:"g_testrekensukkels",name:"Rekensukkels",accent:"orange",history:LONG,members:[[playerId,peterName],["test-aart","Aart"],["test-ingrid","Ingrid"],["test-kees","Kees"],["test-marjan","Marjan"],["test-joost","Joost"]]}];
// Per persoon: dagplan, hoe vaak ze spelen (act), hoe snel (speed) en hoe nauwkeurig (acc).
const people={
 [playerId]:{favoritePuzzleTypes:["bin","star","plus","hex","mur"],difficulties:{bin:"normal",star:"normal",plus:"easy",hex:"normal",mur:"normal"},act:.8,speed:1,acc:.7,hours:[20,22],typeFrom:{mur:365,hex:200},typeUntil:{plus:40},trend:"star",freeP:.2},
 "test-noor":{favoritePuzzleTypes:["bin","plus"],difficulties:{bin:"easy",plus:"hard"},act:.6,speed:1.2,acc:.6},
 "test-sam":{favoritePuzzleTypes:["bin","star","hex","plus","nono","mur","kak","m24"],difficulties:{bin:"hard",star:"normal",hex:"easy",plus:"normal",nono:"hard",mur:"easy",kak:"normal",m24:"hard"},act:.85,speed:.8,acc:.8},
 "test-finn":{favoritePuzzleTypes:["star","plus","nono","bin","hex","mur","kak","m24","krop","slither"],difficulties:{star:"easy",plus:"normal",nono:"hard",bin:"normal",hex:"easy",mur:"hard",kak:"normal",m24:"easy",krop:"hard",slither:"normal"},act:.7,speed:1.1,acc:.5},
 "test-mila":{favoritePuzzleTypes:["bin","hex","plus","mur"],difficulties:{bin:"normal",hex:"hard",plus:"easy",mur:"normal"},act:.5,speed:1.3,acc:.75},
 "test-daan":{favoritePuzzleTypes:["bin","star"],difficulties:{bin:"easy",star:"hard"},act:.35,speed:1.5,acc:.4},
 "test-zoe":{favoritePuzzleTypes:["plus","hex","nono","bin","star","mur","kak","m24","krop","slither","sudoku","tents"],difficulties:{plus:"hard",hex:"normal",nono:"easy",bin:"normal",star:"hard",mur:"easy",kak:"normal",m24:"hard",krop:"easy",slither:"normal",sudoku:"hard",tents:"easy"},act:.9,speed:.9,acc:.85},
 "test-aart":{favoritePuzzleTypes:["mur","bin","star","nono","hex","plus"],difficulties:{bin:"normal",plus:"hard",nono:"normal",mur:"normal",star:"normal",hex:"easy"},act:.9,speed:1.1,acc:.75,hours:[7,9],trend:"mur"},
 "test-ingrid":{favoritePuzzleTypes:["mur","nono"],difficulties:{mur:"easy",nono:"easy"},act:.4,speed:1.6,acc:.8,hours:[14,16],weekend:true},
 "test-kees":{favoritePuzzleTypes:["mur","hex","plus","star"],difficulties:{mur:"normal",hex:"normal",plus:"normal",star:"normal"},act:.65,speed:1,acc:.6,hours:[10,21],away:[1,21]},
 "test-marjan":{favoritePuzzleTypes:["bin"],difficulties:{bin:"hard"},act:.5,speed:1.2,acc:.9,hours:[13,17]},
 "test-joost":{favoritePuzzleTypes:["star","bin","nono"],difficulties:{star:"normal",bin:"easy",nono:"normal"},act:.55,speed:.95,acc:.55,hours:[19,21],onlyToday:true}};
const names=Object.fromEntries(groups.flatMap(g=>g.members));
// Firestore-batches mogen maximaal 500 schrijfacties bevatten.
const ops=[],put=(path,data)=>ops.push([path,data]);
put("players/"+playerId,{playerId,authUid,displayName:peterName,createdAt:Number(profile.createdAt)||now,updatedAt:now});
for(const pid of Object.keys(people))if(pid!==playerId)put("players/"+pid,{playerId:pid,authUid:"fixture_"+pid,displayName:names[pid],createdAt:now,updatedAt:now});
const plan=pid=>{const{favoritePuzzleTypes,difficulties}=people[pid];return{favoritePuzzleTypes,difficulties}};
const joinedOf=(g,pid)=>pid==="test-joost"?now-3*86400000:now-(g.history+5)*86400000;
for(const g of groups){const inviteCode=g.id==="g_testduo"?"TESTDUO2":g.id==="g_testzes"?"TESTZES6":"REKENSUK";put("groups/"+g.id,{name:g.name,ownerAuthUid:authUid,inviteCode,theme:"shared",accent:g.accent,murdokuNames:[],createdAt:now,updatedAt:now});
 for(const [pid,name] of g.members){const role=pid===playerId?"admin":"member",joinedAt=joinedOf(g,pid);put("groups/"+g.id+"/members/"+pid,{playerId:pid,displayName:name,role,status:"approved",requestedAt:joinedAt,approvedAt:joinedAt,joinedAt,approvedByPlayerId:playerId,updatedAt:now});put("playerMemberships/"+pid+"/groups/"+g.id,{groupId:g.id,role,status:"approved",joinedAt,updatedAt:now});put("groupDailyPlans/"+g.id+"/items/"+today+"_"+pid,{schemaVersion:1,groupId:g.id,playerId:pid,displayName:name,date:today,...plan(pid),createdAt:now-3600000,sharedAt:now})}}
const memberGroups=pid=>groups.filter(g=>g.members.some(([id])=>id===pid));
const BASE={bin:150,star:170,nono:300,hex:160,plus:200,mur:260},DMUL={easy:.7,normal:1,hard:1.5};
const mistOf=acc=>R()<acc?0:1+Math.floor(R()*3),hintsOf=acc=>R()<acc+.1?0:1+Math.floor(R()*2);
const daily=(pid,g,type,back,difficulty,at)=>{const p=people[pid],date=day(back),key=date+":"+type+"."+difficulty,id=encodeURIComponent(pid+"|"+key).replace(/\./g,"%2E"),secs=Math.round(BASE[type]*DMUL[difficulty]*p.speed*(.6+R()*.9));put("groupActivity/"+g.id+"/items/"+id,{schemaVersion:1,groupId:g.id,playerId:pid,name:names[pid],puzzleDate:date,completedOn:date,puzzleType:type,resultType:type+"."+difficulty,mode:"daily",difficulty,variant:"",deviceVariant:"default",puzzleKey:key,secs,mist:mistOf(p.acc),hints:hintsOf(p.acc),hintSteps:{},completedAt:at})};
const free=(pid,g,type,back,difficulty,at,i)=>{const p=people[pid],date=day(back),key="v~"+type+"~fixture-"+back+"-"+i+"-"+difficulty,id=encodeURIComponent(pid+"|"+key+"|"+date).replace(/\./g,"%2E"),secs=Math.round(BASE[type]*DMUL[difficulty]*p.speed*(.6+R()*.9));put("groupActivity/"+g.id+"/items/"+id,{schemaVersion:1,groupId:g.id,playerId:pid,name:names[pid],puzzleDate:date,completedOn:date,puzzleType:type,resultType:key,mode:"free",difficulty,variant:type==="nono"&&R()<.5?"color":"",deviceVariant:"default",puzzleKey:key,secs,mist:mistOf(p.acc),hints:hintsOf(p.acc),hintSteps:{},completedAt:at})};
// Een paar mensen hebben de Puzzel van de dag van vandaag al opgelost.
const FEATDONE=new Set(["test-aart","test-kees","test-sam","test-zoe","test-noor"]);
const nowHour=Number(new Intl.DateTimeFormat("nl-NL",{timeZone:"Europe/Amsterdam",hour:"numeric",hourCycle:"h23"}).format(new Date())),busy={};
const maxBack=pid=>Math.max(...memberGroups(pid).map(g=>g.history));
const inHours=(back,p,k,n)=>dayStart(back)+Math.round((p.hours[0]+(p.hours[1]-p.hours[0])*(k+R())/Math.max(1,n))*3600000);
for(const pid of Object.keys(people)){const p=people[pid],types=p.favoritePuzzleTypes.filter(t=>ACTIVE.has(t)),mb=maxBack(pid);
 for(let back=0;back<=mb;back++){
  // Eigen resultaten van vandaag laten we leeg: die speel je zelf in de test, en zo kun je zien dat de tijden van de Puzzel van de dag pas daarna verschijnen.
  if(pid===playerId&&back===0)continue;
  if(p.onlyToday&&back>0)continue;
  if(p.away&&back>=p.away[0]&&back<=p.away[1])continue;
  const wd=(new Date(day(back)+"T12:00:00Z").getUTCDay()+6)%7;if(p.weekend&&wd<5)continue;
  if(back>0&&R()>p.act)continue;
  const mine=types.filter(t=>!(p.typeFrom&&p.typeFrom[t]&&back>p.typeFrom[t])&&!(p.typeUntil&&p.typeUntil[t]&&back<p.typeUntil[t])),pick=[];
  mine.forEach(t=>{if(back===0){const r=t===featOf(today)&&FEATDONE.has(pid)?1:R();if(r<.35){busy[pid]=busy[pid]||t;return}if(r<.5)return;pick.push(t)}
   else{/* "Speelt deze maand vaker …": de laatste 30 dagen veel vaker die soort dan daarvoor. */const pr=!p.trend?.8:back<30?(t===p.trend?.95:.55):(t===p.trend?.15:.8);if(R()<pr)pick.push(t)}});
  if(p.typeFrom&&p.typeFrom.mur===back&&!pick.includes("mur"))pick.push("mur");
  // Kees (terug na drie weken) en Joost (nieuw lid) spelen vandaag zeker iets.
  if(back===0&&(p.onlyToday||p.away)&&!pick.length&&mine.length)pick.push(mine[0]);
  const nowCap=back===0?Math.max(dayStart(0)+8*3600000,now-5*60000):Infinity;
  pick.forEach((t,k)=>{let at=p.hours?inHours(back,p,k,pick.length):dayStart(back)+(8+k*3)*3600000;
   if(pid==="test-aart"&&back===0&&k===0)at=dayStart(0)+(7*60+12)*60000;
   at=Math.min(at,nowCap);
   for(const g of memberGroups(pid))if(back<=g.history)daily(pid,g,t,back,p.difficulties[t]||"normal",at)});
  if(R()<(p.freeP??.3)&&back>0){const n=1+Math.floor(R()*3);for(let i=0;i<n;i++){const t=mine[Math.floor(R()*mine.length)];if(!t)continue;const d=["easy","normal","hard"][Math.floor(R()*3)],at=(p.hours?dayStart(back)+(p.hours[1]+i*.4)*3600000:dayStart(back)+(19+i)*3600000)+Math.floor(R()*20)*60000;for(const g of memberGroups(pid))if(back<=g.history)free(pid,g,t,back,d,at,i)}}}}
// Aanwezigheid: een paar mensen zijn nu 'bezig' met een puzzel uit hun dagplan.
for(const [pid,type] of Object.entries(busy).slice(0,6))for(const g of memberGroups(pid)){const onlineAt=now-Math.floor(R()*90000);put("presence/"+g.id+"_"+pid,{uid:pid,playerId:pid,name:names[pid],group:g.id,onlineAt,onlineView:"puzzle",onlineType:type,onlinePractice:false,onlineLvl:2,onlineNono:"",date:today,type:type+".2",at:onlineAt})}
// Oude testactiviteit van deze groepen eerst wissen, zodat oude en nieuwe fictieve data niet door elkaar lopen (bijv. Kees die echt drie weken weg was).
let wiped=0;for(const g of groups){const snap=await db.collection("groupActivity/"+g.id+"/items").get();for(let i=0;i<snap.docs.length;i+=400){const b=db.batch();snap.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit();wiped+=Math.min(400,snap.docs.length-i)}}
for(let i=0;i<ops.length;i+=400){const b=db.batch();for(const [path,data] of ops.slice(i,i+400))b.set(db.doc(path),data);await b.commit()}
console.log("TESTDATA_OK",ops.length+" documenten ("+wiped+" oude activiteit gewist)",groups.map(g=>g.name+":"+g.members.length).join(", "),"Puzzel van de dag:",featOf(today));
