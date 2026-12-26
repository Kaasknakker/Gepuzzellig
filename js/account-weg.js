/* K18b: account verwijderen. Alles wat van deze speler in Firestore staat, in kleine stappen; pas als laatste het profiel zelf.
   Het profiel staat ondertussen op accountState "deleting": alleen dan laten de regels (firestore.rules, isDeleting) dit toe, en breekt het halverwege af,
   dan kan het bij de volgende start worden afgemaakt. .github/scripts/check-account-weg.mjs draait precies deze code tegen de echte regels. */
const ACCOUNT_WEG=(()=>{"use strict";
 const PER_KEER=40;
 const lijst=async(f,q)=>(await f.getDocsFromServer(q)).docs;
 async function wisAlles(f,db,refs){for(let i=0;i<refs.length;i+=PER_KEER){const b=f.writeBatch(db);refs.slice(i,i+PER_KEER).forEach(r=>b.delete(r));await b.commit()}}
 /* Wat er met een groep gebeurt: hij blijft, iemand anders wordt beheerder, of hij verdwijnt omdat er niemand overblijft. */
 function gevolg(leden,ik){const mij=leden.find(m=>m.playerId===ik),rest=leden.filter(m=>m.playerId!==ik&&m.status==="approved");
  if(!mij||mij.status!=="approved")return{soort:"blijft"};if(!rest.length)return{soort:mij.role==="admin"?"weg":"blijft"};if(mij.role!=="admin"||rest.some(m=>m.role==="admin"))return{soort:"blijft"};
  return{soort:"opvolger",wie:rest.sort((a,b)=>(a.joinedAt||0)-(b.joinedAt||0))[0]}}
 async function groepen(f,db,ik){const eigen=(await lijst(f,f.collection(db,"playerMemberships",ik,"groups"))).map(d=>({gid:d.id,...d.data()}));
  return Promise.all(eigen.map(async m=>{if(m.status!=="approved")return{gid:m.gid,leden:[],soort:"blijft",naam:""};
   const[g,leden]=await Promise.all([f.getDocFromServer(f.doc(db,"groups",m.gid)),lijst(f,f.collection(db,"groups",m.gid,"members"))]),rijen=leden.map(d=>d.data());
   return{gid:m.gid,groep:g.exists()?g.data():{},naam:g.exists()?g.data().name||"":"",leden:rijen,...gevolg(rijen,ik)}}))}
 async function verlaat(f,db,ik,g){const lid=p=>f.doc(db,"groups",g.gid,"members",p),index=p=>f.doc(db,"playerMemberships",p,"groups",g.gid);
  if(g.soort==="opvolger"){const m={...g.wie,role:"admin",updatedAt:Math.max(Date.now(),g.wie.updatedAt||0)},b=f.writeBatch(db);b.set(lid(m.playerId),m);
   b.set(index(m.playerId),{groupId:g.gid,role:m.role,status:m.status,joinedAt:m.joinedAt||0,updatedAt:m.updatedAt});await b.commit()}
  if(g.soort==="weg")for(const m of g.leden.filter(m=>m.playerId!==ik)){const b=f.writeBatch(db);b.delete(lid(m.playerId));b.delete(index(m.playerId));await b.commit()}
  const b=f.writeBatch(db);b.delete(lid(ik));b.delete(index(ik));
  if(g.soort==="weg"){if(g.groep.inviteCode)b.delete(f.doc(db,"groupInvites",g.groep.inviteCode));b.delete(f.doc(db,"groups",g.gid))}await b.commit()}
 async function wis(f,db,{authUid,playerId:ik,email="",groupId=""}){
  const van=(pad,veld,waarde)=>f.query(f.collection(db,...pad),f.where(veld,"==",waarde)),refs=ds=>ds.map(d=>d.ref);
  await f.updateDoc(f.doc(db,"profiles",authUid),{accountState:"deleting",updatedAt:Date.now()});
  const mijn=await groepen(f,db,ik),uitslagen=await lijst(f,f.collection(db,"playerResults",ik,"items"));
  /* Ook groepen waar je niet meer bij hoort: die staan nog bij je uitslagen. */
  for(const gid of new Set([groupId,...mijn.map(g=>g.gid),...uitslagen.map(d=>d.data().groupId)].filter(Boolean)))
   for(const soort of["groupActivity","groupDailyPlans"])await wisAlles(f,db,refs(await lijst(f,van([soort,gid,"items"],"playerId",ik))));
  await wisAlles(f,db,refs(uitslagen));
  for(const pad of[["progress",ik,"items"],["dailyPlans",ik,"days"]])await wisAlles(f,db,refs(await lijst(f,f.collection(db,...pad))));
  for(const[pad,veld,waarde]of[["presence","uid",ik],["results","uid",ik],["status","uid",ik],["accessInvites","createdByAuthUid",authUid],...(email?[["accessInvites","email",email]]:[])])await wisAlles(f,db,refs(await lijst(f,van([pad],veld,waarde))));
  for(const g of mijn)await verlaat(f,db,ik,g);
  const b=f.writeBatch(db);b.delete(f.doc(db,"players",ik));b.delete(f.doc(db,"profiles",authUid));await b.commit()}
 return{wis,groepen,gevolg}})();
globalThis.ACCOUNT_WEG=ACCOUNT_WEG;
