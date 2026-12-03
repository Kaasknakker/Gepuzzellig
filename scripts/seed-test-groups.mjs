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
const HISTORY=45,joinedAt=now-(HISTORY+5)*86400000,dayStart=back=>new Date(day(back)+"T00:00:00+01:00").getTime();
const groups=[
 {id:"g_testduo",name:"Testduo",accent:"teal",members:[[playerId,peterName],["test-noor","Noor"]]},
 {id:"g_testzes",name:"Testgroep 6",accent:"purple",members:[[playerId,peterName],["test-sam","Sam"],["test-finn","Finn"],["test-mila","Mila"],["test-daan","Daan"],["test-zoe","Zoë"]]},
 {id:"g_testrekensukkels",name:"Rekensukkels",accent:"orange",members:[[playerId,peterName],["test-aart","Aart"],["test-ingrid","Ingrid"],["test-kees","Kees"],["test-marjan","Marjan"],["test-joost","Joost"]]}];
// Per persoon: dagplan, hoe vaak ze spelen (act), hoe snel (speed) en hoe nauwkeurig (acc).
const people={
 [playerId]:{favoritePuzzleTypes:["bin","star","plus","hex","mur"],difficulties:{bin:"normal",star:"hard",plus:"easy",hex:"normal",mur:"normal"},act:.8,speed:1,acc:.7},
 "test-noor":{favoritePuzzleTypes:["bin","plus"],difficulties:{bin:"easy",plus:"hard"},act:.6,speed:1.2,acc:.6},
 "test-sam":{favoritePuzzleTypes:["bin","star","hex","plus","nono","mur","kak","m24"],difficulties:{bin:"hard",star:"normal",hex:"easy",plus:"normal",nono:"hard",mur:"easy",kak:"normal",m24:"hard"},act:.85,speed:.8,acc:.8},
 "test-finn":{favoritePuzzleTypes:["star","plus","nono","bin","hex","mur","kak","m24","krop","slither"],difficulties:{star:"easy",plus:"normal",nono:"hard",bin:"normal",hex:"easy",mur:"hard",kak:"normal",m24:"easy",krop:"hard",slither:"normal"},act:.7,speed:1.1,acc:.5},
 "test-mila":{favoritePuzzleTypes:["bin","hex","plus","mur"],difficulties:{bin:"normal",hex:"hard",plus:"easy",mur:"normal"},act:.5,speed:1.3,acc:.75},
 "test-daan":{favoritePuzzleTypes:["bin","star"],difficulties:{bin:"easy",star:"hard"},act:.35,speed:1.5,acc:.4},
 "test-zoe":{favoritePuzzleTypes:["plus","hex","nono","bin","star","mur","kak","m24","krop","slither","sudoku","tents"],difficulties:{plus:"hard",hex:"normal",nono:"easy",bin:"normal",star:"hard",mur:"easy",kak:"normal",m24:"hard",krop:"easy",slither:"normal",sudoku:"hard",tents:"easy"},act:.9,speed:.9,acc:.85},
 "test-aart":{favoritePuzzleTypes:["mur","bin","star","nono","hex","plus"],difficulties:{bin:"normal",plus:"hard",nono:"normal",mur:"normal",star:"normal",hex:"easy"},act:.9,speed:1.1,acc:.75},
 "test-ingrid":{favoritePuzzleTypes:["mur","nono"],difficulties:{mur:"easy",nono:"easy"},act:.4,speed:1.6,acc:.8},
 "test-kees":{favoritePuzzleTypes:["mur","hex","plus","star"],difficulties:{mur:"normal",hex:"normal",plus:"normal",star:"easy"},act:.65,speed:1,acc:.6},
 "test-marjan":{favoritePuzzleTypes:["bin"],difficulties:{bin:"hard"},act:.5,speed:1.2,acc:.9},
 "test-joost":{favoritePuzzleTypes:["star","bin","nono"],difficulties:{star:"normal",bin:"easy",nono:"normal"},act:.55,speed:.95,acc:.55}};
const names=Object.fromEntries(groups.flatMap(g=>g.members));
// Firestore-batches mogen maximaal 500 schrijfacties bevatten.
const ops=[],put=(path,data)=>ops.push([path,data]);
put("players/"+playerId,{playerId,authUid,displayName:peterName,createdAt:Number(profile.createdAt)||now,updatedAt:now});
for(const pid of Object.keys(people))if(pid!==playerId)put("players/"+pid,{playerId:pid,authUid:"fixture_"+pid,displayName:names[pid],createdAt:now,updatedAt:now});
const plan=pid=>{const{favoritePuzzleTypes,difficulties}=people[pid];return{favoritePuzzleTypes,difficulties}};
for(const g of groups){const inviteCode=g.id==="g_testduo"?"TESTDUO2":g.id==="g_testzes"?"TESTZES6":"REKENSUK";put("groups/"+g.id,{name:g.name,ownerAuthUid:authUid,inviteCode,theme:"shared",accent:g.accent,murdokuNames:[],createdAt:now,updatedAt:now});
 for(const [pid,name] of g.members){const role=pid===playerId?"admin":"member";put("groups/"+g.id+"/members/"+pid,{playerId:pid,displayName:name,role,status:"approved",requestedAt:joinedAt,approvedAt:joinedAt,joinedAt,approvedByPlayerId:playerId,updatedAt:now});put("playerMemberships/"+pid+"/groups/"+g.id,{groupId:g.id,role,status:"approved",joinedAt,updatedAt:now});put("groupDailyPlans/"+g.id+"/items/"+today+"_"+pid,{schemaVersion:1,groupId:g.id,playerId:pid,displayName:name,date:today,...plan(pid),createdAt:now-3600000,sharedAt:now})}}
const memberGroups=pid=>groups.filter(g=>g.members.some(([id])=>id===pid));
const BASE={bin:150,star:170,nono:300,hex:160,plus:200,mur:260},DMUL={easy:.7,normal:1,hard:1.5};
const mistOf=acc=>R()<acc?0:1+Math.floor(R()*3),hintsOf=acc=>R()<acc+.1?0:1+Math.floor(R()*2);
const daily=(pid,g,type,back,difficulty,at)=>{const p=people[pid],date=day(back),key=date+":"+type+"."+difficulty,id=encodeURIComponent(pid+"|"+key).replace(/\./g,"%2E"),secs=Math.round(BASE[type]*DMUL[difficulty]*p.speed*(.6+R()*.9));put("groupActivity/"+g.id+"/items/"+id,{schemaVersion:1,groupId:g.id,playerId:pid,name:names[pid],puzzleDate:date,completedOn:date,puzzleType:type,resultType:type+"."+difficulty,mode:"daily",difficulty,variant:"",deviceVariant:"default",puzzleKey:key,secs,mist:mistOf(p.acc),hints:hintsOf(p.acc),hintSteps:{},completedAt:at})};
const free=(pid,g,type,back,difficulty,at,i)=>{const p=people[pid],date=day(back),key="v~"+type+"~fixture-"+back+"-"+i+"-"+difficulty,id=encodeURIComponent(pid+"|"+key+"|"+date).replace(/\./g,"%2E"),secs=Math.round(BASE[type]*DMUL[difficulty]*p.speed*(.6+R()*.9));put("groupActivity/"+g.id+"/items/"+id,{schemaVersion:1,groupId:g.id,playerId:pid,name:names[pid],puzzleDate:date,completedOn:date,puzzleType:type,resultType:key,mode:"free",difficulty,variant:type==="nono"&&R()<.5?"color":"",deviceVariant:"default",puzzleKey:key,secs,mist:mistOf(p.acc),hints:hintsOf(p.acc),hintSteps:{},completedAt:at})};
// Een paar mensen hebben de Puzzel van de dag van vandaag al opgelost.
const FEATDONE=new Set(["test-aart","test-kees","test-sam","test-zoe","test-noor"]);
const nowHour=Number(new Intl.DateTimeFormat("nl-NL",{timeZone:"Europe/Amsterdam",hour:"numeric",hourCycle:"h23"}).format(new Date())),busy={};
for(const pid of Object.keys(people)){const p=people[pid],types=p.favoritePuzzleTypes.filter(t=>ACTIVE.has(t));
 for(let back=0;back<=HISTORY;back++){
  if(back>0&&R()>p.act)continue;
  // Eigen resultaten van vandaag laten we leeg: die speel je zelf in de test, en zo kun je zien dat de tijden van de Puzzel van de dag pas daarna verschijnen.
  if(pid===playerId&&(back===0||back>30))continue;
  const last=back===0?Math.max(8,nowHour):23;let at=dayStart(back)+(7+Math.floor(R()*3))*3600000;
  types.forEach((t,i)=>{
   if(back===0){const r=t===featOf(today)&&FEATDONE.has(pid)?1:R();if(r<.35){busy[pid]=busy[pid]||t;return}if(r<.5)return}else if(R()>.8)return;
   at+=Math.floor((20+R()*150)*60000);if(at>dayStart(back)+last*3600000)at=dayStart(back)+last*3600000-(types.length-i)*60000;
   for(const g of memberGroups(pid))daily(pid,g,t,back,p.difficulties[t]||"normal",at)});
  if(pid!==playerId&&R()<.3){const n=1+Math.floor(R()*3);for(let i=0;i<n;i++){const t=types[Math.floor(R()*types.length)],d=["easy","normal","hard"][Math.floor(R()*3)];for(const g of memberGroups(pid))free(pid,g,t,back,d,dayStart(back)+(19+i)*3600000+Math.floor(R()*50)*60000,i)}}}}
// Aanwezigheid: een paar mensen zijn nu 'bezig' met een puzzel uit hun dagplan.
for(const [pid,type] of Object.entries(busy).slice(0,6))for(const g of memberGroups(pid)){const onlineAt=now-Math.floor(R()*90000);put("presence/"+g.id+"_"+pid,{uid:pid,playerId:pid,name:names[pid],group:g.id,onlineAt,onlineView:"puzzle",onlineType:type,onlinePractice:false,onlineLvl:2,onlineNono:"",date:today,type:type+".2",at:onlineAt})}
for(let i=0;i<ops.length;i+=400){const b=db.batch();for(const [path,data] of ops.slice(i,i+400))b.set(db.doc(path),data);await b.commit()}
console.log("TESTDATA_OK",ops.length+" documenten",groups.map(g=>g.name+":"+g.members.length).join(", "),"Puzzel van de dag:",featOf(today));
