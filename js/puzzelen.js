/* Puzzelen: waar heb ik zin in? Verras me, en per puzzel een paneel met verdergaan, een niveau kiezen, eerdere dagpuzzels en of hij op Home staat.
   Hetzelfde keuzepaneel staat ook op het scherm "Nieuwe puzzel" (na een vrije puzzel, of via het menu), zie nieuw() en showNewFree in core.js.
   Vormgeving en bouwstenen: docs/VORMGEVING.md, opmaak in css/vorm.css, bouwstenen (V) in js/groep.js. */
const PUZZELEN=(()=>{"use strict";
 const G=GROEP;
 /* OPEN = uitgeklapte puzzel, NIEUW = die puzzel krijgt een nieuwe terwijl er nog een open staat, DAGEN = de puzzel waarvan je eerdere dagen bekijkt, MAAND = de maand daarin. */
 let OPEN="",NIEUW="",DAGEN="",MAAND="";
 const open=(t,nv)=>latestFreeProgress(t,t==="nono"?nv:undefined),maat=(t,l,nv)=>[LVS[t]&&LVS[t][l]||"",t==="nono"&&nv==="color"?nonoColorCount(l)+" kleuren":""].filter(Boolean).join(" · ");

 /* Verdergaan of een niveau kiezen. Staat er nog een open, dan verdwijnt die pas nadat je eerst Nieuwe puzzel hebt gekozen. */
 function keuzes(t,nv,nieuw){
  const oud=open(t,nv),kop=oud&&!nieuw;
  return(kop?`<button class="v-rij" type="button" data-pk="${oud.k}">${V.ring(oud.e.pc||0,TCOL[t])}${V.tekst("Verder waar je was",[LVN[t]?LVL[oud.lvl]:"",`${oud.e.pc||0}% ingevuld`].filter(Boolean).join(", "))}<span class="v-ga">${V.lijnen(V.IC.rechts,18)}</span></button><button class="v-knop rustig" type="button" data-nieuw>Nieuwe puzzel</button>`
   :`${oud?'<p class="v-zacht">Je open puzzel verdwijnt zodra je een niveau kiest.</p>':""}<div class="v-niveaus">${(LVN[t]||[2]).map(l=>`<button type="button" data-niveau="${l}"><b class="v-naam">${LVN[t]?LVL[l]:"Start"}</b><span class="v-klein">${maat(t,l,nv)}</span></button>`).join("")}</div>`)}
 function koppelKeuzes(vak,t,nv,random,opnieuw){
  const een=(sel,doe)=>{const b=vak.querySelector(sel);if(b)b.onclick=()=>doe(b)};
  een("[data-pk]",b=>withFreshProgress(()=>resumeProgress(b.dataset.pk)));een("[data-nieuw]",opnieuw);
  vak.querySelectorAll("[data-niveau]").forEach(b=>b.onclick=()=>withFreshProgress(()=>startChosenFree(t,+b.dataset.niveau,nv,random,!!open(t,nv))))}

 /* Eerdere dagpuzzels: vol is klaar, met een rand is nog bezig. */
 function kalender(t){
  const today=dstr(),nu=today.slice(0,7),min=DAGVANAF.slice(0,7);if(!MAAND)MAAND=nu;const[j,m]=MAAND.split("-").map(Number),n=new Date(j,m,0).getDate(),leeg=(new Date(j,m-1,1).getDay()+6)%7,schuif=k=>{const d=new Date(j,m-1+k,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
  const dag=i=>{const ds=MAAND+"-"+String(i+1).padStart(2,"0"),kan=ds>=DAGVANAF&&ds<today,klaar=kan&&!!myDone(ds,t),bezig=kan&&!klaar&&!!progressList({practice:false,type:t,date:ds})[0];
   return`<button type="button" class="${!kan?"straks":klaar?"samen":bezig?"wel bezig":""}" ${kan?`data-speeldag="${ds}"`:"disabled"}${ds===today?' aria-current="date"':""} aria-label="${G.datum(ds)}${klaar?": klaar":bezig?": nog bezig":""}">${i+1}</button>`};
  const pijl=(k,ic,tekst,kan)=>`<button class="v-rondknop" type="button" data-maand="${schuif(k)}" aria-label="${tekst}"${kan?"":" disabled"}>${V.lijnen(V.IC[ic],18,2.6)}</button>`;
  return`<div class="v-weeknav">${pijl(-1,"links","Maand eerder",MAAND>min)}<b class="v-kop">${G.hoofdletter(new Date(j,m-1,1).toLocaleDateString("nl-NL",{month:"long",year:"numeric"}))}</b>${pijl(1,"rechts","Maand later",MAAND<nu)}</div><div class="v-kal">${G.weekkop}${"<i></i>".repeat(leeg)}${[...Array(n)].map((_,i)=>dag(i)).join("")}</div><p class="v-zacht">Vol: klaar. Met een rand: nog bezig. De andere dagen kun je nog spelen.</p>`}
 function koppelKalender(vak,t,teken){vak.querySelectorAll("[data-maand]").forEach(b=>b.onclick=()=>{MAAND=b.dataset.maand;teken()});vak.querySelectorAll("[data-speeldag]").forEach(b=>b.onclick=()=>load(t,false,false,b.dataset.speeldag))}

 /* ---- De pagina Puzzelen ---- */
 function verras(){let p={};try{p=JSON.parse(lsGet("pdrandom")||"{}")||{}}catch(e){p={}}
  const alle=Object.keys(TYPES),n=(p.types||alle).filter(t=>TYPES[t]).length||alle.length;
  return`<section class="v-hoofd"><div><p class="v-groot">Verras me</p><p class="v-zin">Een willekeurige puzzel${n===1?"":` uit ${n===alle.length?"alle":n} soorten`}, ${p.level==="all"?"op elk niveau":"op jouw niveau"}.</p></div><div class="v-knoppen"><button class="v-link" type="button" data-kies>Aanpassen</button><button class="v-knop" type="button" data-verras>Start</button></div></section>`}
 function tegel(t){const nv=t==="nono"?FREE_NV:"classic",oud=open(t,nv),uit=OPEN===t,op=favoriteTypes().includes(t);
  return`<button class="v-dagtegel v-k" type="button" style="${V.kleur(TCOL[t])}" data-klap="${t}" aria-expanded="${uit}">${V.puzzel(t)}<span class="v-teken">${oud?V.ring(oud.e.pc||0,TCOL[t],true):""}<span class="v-chev">${V.lijnen(V.IC.neer,16,2.6)}</span></span><span class="v-rt"><b class="v-naam">${TYPES[t]}</b><span class="v-stand">${PUZZLE_REGISTRY[t].description||""}</span></span></button>
   <div class="v-uit v-k" style="${V.kleur(TCOL[t])}" data-paneel="${t}"${uit?"":" hidden"}><div class="v-uitin v-kies"><h3 class="v-naam" data-breed>${TYPES[t]}</h3>${t==="nono"?V.keuze("Soort nonogram","data-nv",[["classic","Klassiek"],["color","Kleur"]],nv):""}<div class="v-kol v-keuzes" data-keuzes>${keuzes(t,nv,NIEUW===t)}</div><button class="v-link" type="button" data-eerder="${t}">Eerdere dagpuzzels</button><label class="v-rij v-schakel">${V.tekst("Op Home","Elke dag een nieuwe bij je dagpuzzels")}<input type="checkbox" role="switch" data-favorite-t="${t}"${op?" checked":""}></label></div></div>`}
 function render(h){
  setHomeSkin(PROFILE_STYLE);const mijn=V.kleur(V.persoon(uid));
  if(DAGEN){const t=DAGEN;h.innerHTML=`<div class="v-pagina v-k" style="${mijn}">${V.terug("pzTerug","Puzzelen")}<div class="v-pkop">${V.puzzel(t)}<div><h1 class="v-titel">Eerdere dagpuzzels</h1><p class="v-zacht">${TYPES[t]}</p></div></div><section class="v-kaart v-k v-maand" style="${V.kleur(TCOL[t])}">${kalender(t)}</section></div>`;
   h.querySelector("#pzTerug").onclick=()=>G.naar(()=>{DAGEN="";MAAND=""},false);koppelKalender(h,t,renderHome);UX.home();updatePeerLive();fitHomePage();return}
  const favs=[...new Set(favoriteTypes())].filter(t=>TYPES[t]),rest=Object.keys(TYPES).filter(t=>!favs.includes(t)),lijst=ts=>`<div class="v-dag v-ruim">${ts.map(tegel).join("")}</div>`;
  h.innerHTML=`<div class="v-pagina v-k v-home" style="${mijn}"><div class="v-pkop"><div><h1 class="v-titel">Puzzelen</h1><p class="v-zacht">Speel zo vaak je wilt. Voor je reeks telt een dagpuzzel.</p></div></div>${verras()}
   <p id="puzzlefavstatus" class="v-fout" role="status" aria-live="polite"></p>
   ${V.blok("Jouw puzzels",lijst(favs),'<span class="v-zacht">Staan op Home</span>')}${rest.length?V.blok("Meer puzzels",lijst(rest)):""}
   <button class="v-link v-voet" type="button" data-dagniveau>Het niveau van je dagpuzzels aanpassen</button></div>`;
  const alle=(sel,doe)=>h.querySelectorAll(sel).forEach(b=>b.onclick=()=>doe(b));
  alle("[data-verras]",()=>withFreshProgress(()=>startRandomFree("")));alle("[data-kies]",()=>UX.randomSettings(""));
  alle("[data-klap]",b=>{const t=b.dataset.klap,uit=b.getAttribute("aria-expanded")==="true";
   h.querySelectorAll('[data-klap][aria-expanded="true"]').forEach(x=>{x.setAttribute("aria-expanded","false");slidePanel(h.querySelector(`[data-paneel="${x.dataset.klap}"]`),false,fitHomePage)});
   OPEN=uit?"":t;if(!uit){b.setAttribute("aria-expanded","true");slidePanel(h.querySelector(`[data-paneel="${t}"]`),true,fitHomePage)}});
  alle("[data-nv]",b=>{FREE_NV=b.dataset.nv;renderHome();h.querySelector(`[data-nv="${FREE_NV}"]`)?.focus({preventScroll:true})});
  h.querySelectorAll("[data-paneel]").forEach(p=>{const t=p.dataset.paneel;koppelKeuzes(p,t,t==="nono"?FREE_NV:"classic",false,()=>{NIEUW=t;renderHome();h.querySelector(`[data-paneel="${t}"] [data-niveau]`)?.focus({preventScroll:true})})});
  alle("[data-eerder]",b=>G.heen(()=>{DAGEN=b.dataset.eerder;MAAND=""}));
  h.querySelectorAll("[data-favorite-t]").forEach(b=>b.onchange=()=>{b.disabled=true;window.dispatchEvent(new CustomEvent("pdupdatefavorite",{detail:{type:b.dataset.favoriteT,on:b.checked}}))});
  alle("[data-dagniveau]",()=>{showMe();PVSUB="instellingen";renderHome()});
  UX.home();updatePeerLive();fitHomePage()}

 /* ---- Het scherm "Nieuwe puzzel", met de kop van het puzzelscherm erboven ---- */
 function nieuw(vak,{t,nv,random,vanuit,terug}){
  const naam=FREE_NAME(t,nv);let scherm=vanuit&&open(t,nv)?"vraag":"keuze",vers=false;MAAND="";
  const teken=()=>{const oud=open(t,nv),kaart=scherm==="dagen"?`<div class="v-bkop"><h2 class="v-kop" id="npmt">Eerdere dagpuzzels</h2><button class="v-link" type="button" data-keuze>Niveau kiezen</button></div>${kalender(t)}`
    :scherm==="vraag"?`<h2 class="v-kop" id="npmt">Nieuwe ${naam} beginnen?</h2><p class="v-zacht">Je open puzzel is ${oud&&oud.e.pc||0}% ingevuld en verdwijnt zodra je een niveau kiest.</p><div class="v-knoppen"><button class="v-knop" type="button" data-keuze>Niveau kiezen</button><button class="v-link" type="button" data-terug>Terug naar je puzzel</button></div>`
    :`<h2 class="v-kop" id="npmt">Nieuwe ${naam}</h2><div class="v-kol v-keuzes">${keuzes(t,nv,vers)}</div><button class="v-link" type="button" data-eerder>Eerdere dagpuzzels</button>`;
   vak.innerHTML=`<div class="v-pagina v-k" style="${V.kleur(TCOL[t])}"><section class="v-kaart v-kies">${kaart}</section></div>`;
   koppelKeuzes(vak,t,nv,random,()=>{vers=true;teken()});koppelKalender(vak,t,teken);
   const een=(sel,doe)=>{const b=vak.querySelector(sel);if(b)b.onclick=doe};een("[data-eerder]",()=>{scherm="dagen";teken()});een("[data-keuze]",()=>{vers=vers||scherm==="vraag";scherm="keuze";teken()});een("[data-terug]",terug)};
  teken()}
 /* Vanuit het menu van een puzzel: meteen de eerdere dagpuzzels van die soort. */
 const eerder=t=>{OPEN=t;DAGEN=t;MAAND="";HVIEW="puzzles";renderHome();window.PD_MENU_PAGE_TOP?.()};
 const dicht=()=>{OPEN="";NIEUW="";DAGEN="";MAAND=""};
 return{render,nieuw,eerder,dicht}})();
