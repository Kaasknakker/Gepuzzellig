/* Home: wat ga ik nu doen? De Puzzel van de dag, je andere dagpuzzels, vandaag samen en verder waar je was.
   Vormgeving en bouwstenen: docs/VORMGEVING.md, opmaak in css/vorm.css, bouwstenen (V) in js/groep.js.
   Leest niets extra uit Firestore: groepsgenoten komen uit de resultaten en groepen die al geladen zijn. */
const HOME=(()=>{"use strict";
 const G=GROEP,IC={vink:'<path d="M5 12l5 5 9-10"/>',plus:'<path d="M12 5v14M5 12h14"/>',deel:'<path d="M6 12h12M12 6.5v.1M12 17.5v.1"/>',bak:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>'};
 /* Alleen op dit scherm onthouden: welk paneel open is, en of Verder waar je was alles toont ("alles") of opruimt ("weg"). */
 let OPEN="",VERDER="";
 const klok=x=>{const d=new Date(x);return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0")},is=(xs,wat)=>G.opsomming(xs)+(xs.length===1?" is ":" zijn ")+wat;

 function gegevens(){
  const td=dstr(),raw=allRows(true),groepen=HOME_GROUPS.length?HOME_GROUPS:(Array.isArray(window.PD_HOME_GROUPS)?window.PD_HOME_GROUPS:[]),mensen=new Map(),van=new Map();
  groepen.forEach(g=>(g.members||[]).forEach(m=>{if(m.playerId&&m.playerId!==uid&&!mensen.has(m.playerId))mensen.set(m.playerId,playerNameUid(m.playerId,m.displayName))}));
  if(!mensen.size)groupPlayers().map(uidOf).filter(u=>u!==uid).forEach(u=>mensen.set(u,playerNameUid(u)));
  /* Alles wat groepsgenoten vandaag maakten, op elk niveau en elk apparaat, ook als je samen in meer groepen zit: iedere puzzel één keer. */
  const erbij=(u,r)=>{if((r.completedOn||r.date)!==td||!mensen.has(u)||!TYPES[baseT(r)])return;const m=van.get(u)||new Map(),k=r.date+r.type;if(!m.has(k))m.set(k,{...r,uid:u});van.set(u,m)};
  raw.forEach(r=>erbij(r.uid,r));groepen.forEach(g=>(g.activity||[]).forEach(a=>erbij(a.playerId,{date:a.puzzleDate,type:String(a.resultType||""),secs:a.secs,mist:a.mist,hints:a.hints,completedAt:a.completedAt,completedOn:a.completedOn})));
  const maakte=u=>[...(van.get(u)||new Map()).values()].sort((a,b)=>(a.completedAt||0)-(b.completedAt||0));
  const dag=t=>[...mensen.keys()].flatMap(u=>maakte(u).filter(r=>!isFree(r)&&r.date===td&&baseT(r)===t)).sort((a,b)=>(a.completedAt||0)-(b.completedAt||0));
  /* Je eigen resultaat op dit apparaat, of anders op het andere (telefoon en groot scherm hebben elk een eigen bord). */
  const elders=t=>{if(!dagVast(td))return null;const ty=dayTypeDevice(t,td,!PHONE),s=raw.find(r=>!isFree(r)&&r.uid===uid&&r.date===td&&r.type===ty);return store[td+ty]?{...s,...myRow(td,ty)}:s||null};
  const pa=progAll(),stand=t=>{const hier=!!myDone(td,t),m=hier?null:progressList({practice:false,type:t,date:td},pa)[0]||null,ander=hier||m?null:elders(t);return{hier,m,ander,klaar:hier||!!ander,r:hier?ownDayResult(td,t):ander,pc:m&&m.e.pc||0}};
  return{td,ft:featOf(td),raw,groepen,mensen,maakte,dag,pa,stand,naam:u=>UX.esc(mensen.get(u)||"")}}

 const bezigMet=u=>{const l=liveOf(u);return l&&l.onlineView!=="home"&&TYPES[l.onlineType]?l.onlineType:""};
 const tijd=r=>fmt(Math.round(r&&r.secs||0)),gelukt=r=>(r&&r.mist===0&&!r.hints?"Foutloos in ":"Klaar in ")+tijd(r);
 const opTelefoon=r=>+(String(r.type).split(".")[1]||0)>3;

 /* Uitslagen van een dagpuzzel die je zelf klaar hebt: jij en wie hem ook maakte, met niveau of apparaat erbij als dat anders is. */
 function uitslagen(D,t,s){
  const rij=(u,naam,r)=>{const n=[G.niveau(r)&&G.niveau(r)!==G.niveau(s.r)?G.niveau(r).toLowerCase():"",opTelefoon(r)!==opTelefoon(s.r)?opTelefoon(r)?"op de telefoon":"op een groot scherm":""].filter(Boolean).join(", ");
   return`<div class="v-uitrij">${V.avatar(u,naam,{maat:"klein"})}<span class="v-rt"><b class="v-naam">${u===uid?"Jij":naam}</b>${n?`<span class="v-klein">${n}</span>`:""}</span><span class="v-tijd">${r.secs?tijd(r):"klaar"}</span><span class="v-uitslag">${G.resultaat({q:x=>x},r)}</span></div>`};
  return`<div class="v-uitin"><h3 class="v-naam" data-breed>${TYPES[t]}</h3>${rij(uid,playerName(uid),s.r)}${D.dag(t).map(r=>rij(r.uid,D.naam(r.uid),r)).join("")}<div class="v-knoppen">${s.hier?`<button class="v-link" type="button" data-begin="${t}">Bekijk de puzzel</button>`:`<button class="v-link" type="button" data-begin="${t}">Speel hem ook op ${PHONE?"de telefoon":"dit scherm"}</button>`}</div></div>`}

 function puzzelVanDeDag(D,mijn){
  const t=D.ft,s=D.stand(t),wie=[...new Set(D.dag(t).map(r=>r.uid))],bezig=[...D.mensen.keys()].filter(u=>!wie.includes(u)&&bezigMet(u)===t),open=OPEN===t,niv=LVN[t]&&LVN[t].length?LVL[dagLv(t,D.td)]:"";
  const regel=s.klaar?gelukt(s.r):s.m?`Bezig, ${s.pc}% ingevuld`:["Voor iedereen dezelfde",niv.toLowerCase(),t==="nono"&&nonoDayVariant(D.td)==="color"?"in kleur":""].filter(Boolean).join(", ");
  const ook=wie.length?s.klaar?"Ook klaar: "+G.opsomming(wie.map(D.naam)):is(wie.map(D.naam),"al klaar"):bezig.length?is(bezig.map(D.naam),"nu bezig"):"";
  const knop=!s.klaar?`<button class="v-knop" type="button" data-begin="${t}" style="${mijn}">${s.m?"Verder":"Start"}</button>`:wie.length||s.ander?`<button class="v-knop rustig" type="button" data-klap="${t}" aria-expanded="${open}">Uitslagen<span class="v-chev">${V.lijnen(V.IC.neer,16,2.6)}</span></button>`:`<button class="v-knop rustig" type="button" data-begin="${t}">Bekijk</button>`;
  return`<section class="v-hoofd v-k v-vandedag" style="${V.kleur(TCOL[t])}">${pvdArt(t)}<div class="v-rt"><span class="v-label">Puzzel van de dag</span><p class="v-groot" role="heading" aria-level="2">${TYPES[t]}</p><p class="v-zacht">${regel}</p><div class="v-actie">${knop}${ook?`<span class="v-ook">${V.stapel((wie.length?wie:bezig).slice(0,3).map(u=>({u,naam:mensenNaam(D,u)})))}<span>${ook}</span></span>`:""}</div></div>${s.klaar&&(wie.length||s.ander)?`<div class="v-uit" data-paneel="${t}"${open?"":" hidden"}>${uitslagen(D,t,s)}</div>`:""}</section>`}
 const mensenNaam=(D,u)=>D.mensen.get(u)||"";

 function dagpuzzels(D,soorten){
  const tegel=t=>{const s=D.stand(t),wie=[...new Set(D.dag(t).map(r=>r.uid))],open=OPEN===t,kleur=t==="nono"&&nonoDayVariant(D.td)==="color"?", in kleur":"";
   const regel=s.klaar?gelukt(s.r):s.m?`Bezig, ${s.pc}%`:"Nog te doen"+kleur,label=`${TYPES[t]}: ${regel}${wie.length?". Ook klaar: "+G.opsomming(wie.map(D.naam)):""}`;
   const teken=s.klaar?`<span class="v-chev">${V.lijnen(V.IC.neer,16,2.6)}</span><span class="v-vink">${V.lijnen(IC.vink,18,3)}</span>`:s.m?V.ring(s.pc,TCOL[t]):`<span class="v-start">${V.lijnen(V.IC.rechts,20,2.8)}</span>`;
   return`<button class="v-dagtegel v-k${s.klaar?" klaar":""}" type="button" style="${V.kleur(TCOL[t])}" ${s.klaar?`data-klap="${t}" aria-expanded="${open}"`:`data-begin="${t}"`} aria-label="${label}">${V.puzzel(t)}<span class="v-teken">${teken}</span><span class="v-rt"><b class="v-naam">${TYPES[t]}</b><span class="v-stand">${regel}</span></span>${wie.length?V.stapel(wie.slice(0,2).map(u=>({u,naam:mensenNaam(D,u)})),wie.length-Math.min(2,wie.length)):""}</button>`+
    (s.klaar?`<div class="v-uit v-k" style="${V.kleur(TCOL[t])}" data-paneel="${t}"${open?"":" hidden"}>${uitslagen(D,t,s)}</div>`:"")};
  const alle=[D.ft,...soorten],n=alle.filter(t=>D.stand(t).klaar).length;
  return V.blok(soorten.length?"Je andere dagpuzzels":"Meer puzzelen",`<div class="v-dag">${soorten.map(tegel).join("")}<button class="v-dagtegel v-vrij" type="button" data-vrij data-breed><span class="v-rond">${V.lijnen(IC.plus,20,2.6)}</span><span class="v-teken"><span class="v-start">${V.lijnen(V.IC.rechts,20,2.8)}</span></span><span class="v-rt"><b class="v-naam">Vrij puzzelen</b><span class="v-stand">Kies zelf of verras me</span></span></button></div>`,n&&soorten.length?`<span class="v-zacht">${n===alle.length?"Allemaal klaar":`${n} van ${alle.length} klaar`}</span>`:""," v-hdag")}

 /* Is er nog niemand geweest, dan staat er wat jullie de laatste keer maakten. */
 function laatst(D){const rs=D.raw.filter(r=>r.date<D.td&&(r.uid===uid||D.mensen.has(r.uid))&&TYPES[baseT(r)]),d=rs.reduce((m,r)=>r.date>m?r.date:m,"");if(!d)return"";
  const van=rs.filter(r=>r.date===d),per=[...new Set(van.map(r=>r.uid))].sort((a,b)=>(b===uid)-(a===uid)).slice(0,2);
  return`<div class="v-laatst"><b class="v-naam">${G.hoofdletter(G.wanneer({today:D.td},d))}</b>${per.map(u=>{const s=[...new Set(van.filter(r=>r.uid===u).map(baseT))],nm=u===uid?playerName(uid):mensenNaam(D,u);return`<div class="v-rij">${V.avatar(u,nm,{maat:"klein"})}<span class="v-tekst v-rt">${u===uid?"Jij":UX.esc(nm)}</span><span class="v-iconen">${s.slice(0,4).map(t=>V.puzzel(t,true)).join("")}</span></div>`}).join("")}</div>`}

 /* Vandaag samen: wie er vandaag was of nu bezig is, met wat ze maakten. De anderen staan er stil bij, zonder tekst. */
 function samen(D){
  const wie=[...D.mensen.keys()].map(u=>{const rs=D.maakte(u),l=liveOf(u),t=bezigMet(u);return{u,rs,l,t,laatst:Math.max(0,...rs.map(r=>r.completedAt||0))}}),er=wie.filter(x=>x.rs.length||x.l).sort((a,b)=>!!b.t-!!a.t||!!b.l-!!a.l||b.laatst-a.laatst),rest=wie.filter(x=>!er.includes(x));
  const rij=x=>{const s=[...new Set(x.rs.map(baseT))],nm=mensenNaam(D,x.u);return`<div class="v-rij">${V.avatar(x.u,nm,{ring:true})}<span class="v-rt"><b class="v-naam">${UX.esc(nm)}</b><span class="${x.l?"v-goed":"v-zacht"}">${x.t?"bezig met "+TYPES[x.t]:x.l?"nu online":x.laatst?"om "+klok(x.laatst):"vandaag"}</span></span>${s.length?`<span class="v-iconen" role="img" aria-label="Maakte vandaag ${s.map(t=>TYPES[t]).join(", ")}">${s.slice(0,4).map(t=>V.puzzel(t,true)).join("")}</span>`:""}</div>`};
  if(!D.mensen.size)return GROUP_MEMBERSHIPS.some(m=>m&&m.status==="approved")&&!D.groepen.length?`<div class="v-bkop"><h2 class="v-kop">Vandaag samen</h2></div><p class="v-zacht">Groepen laden…</p>`:`<h2 class="v-kop">Puzzelen is leuker met z’n tweeën</h2><p class="v-zacht">Nodig iemand uit, dan zie je hier wat die ander vandaag puzzelt.</p><button class="v-knop rustig" type="button" data-nodig>Iemand uitnodigen</button>`;
  const ik=Object.keys(TYPES).some(t=>myDone(D.td,t)||myDoneOther(D.td,t)),max=PHONE?4:3,meer=er.slice(max),bij=(xs,extra="")=>xs.slice(0,8).map(x=>V.avatar(x.u,mensenNaam(D,x.u),{maat:"klein"})).join("")+extra;
  return`<div class="v-bkop"><h2 class="v-kop">Vandaag samen</h2>${V.link("Groep","data-groep")}</div>${er.length?`<div>${er.slice(0,max).map(rij).join("")}</div>`:`<p class="v-zacht">${ik?"Jij was er vandaag als eerste bij.":"Nog niemand is begonnen. Trap jij af?"}</p>`}${!er.length?laatst(D):""}${meer.length?`<div class="v-rest erbij">${bij(meer,`<span class="v-zacht">${meer.length===1?"was er ook":"waren er ook"}</span>`)}</div>`:rest.length&&er.length?`<div class="v-rest vaag" aria-hidden="true">${bij(rest)}</div>`:""}`}

 /* Verder waar je was: vrije puzzels en dagpuzzels die nog openstaan. Die van vandaag staan al bij de dagpuzzels. */
 function verder(D,soorten){
  const open=progressList({},D.pa).filter(m=>m.practice||m.date!==D.td||m.type!==D.ft&&!soorten.includes(m.type));if(!open.length){VERDER="";return""}
  const weg=VERDER==="weg",toon=VERDER?open:open.slice(0,3),wat=m=>[m.practice?"Vrij puzzelen":m.date===D.td?"Dagpuzzel van vandaag":"Dagpuzzel van "+G.wanneer({today:D.td},m.date),LVN[m.type]&&LVL[m.lvl]!=="Normaal"?LVL[m.lvl].toLowerCase():""].filter(Boolean).join(", ");
  const rij=m=>{const nm=FREE_NAME(m.type,nonoMetaVariant(m)),in_=V.puzzel(m.type)+V.tekst(nm,wat(m));return weg?`<div class="v-rij">${in_}<button class="v-rondknop" type="button" data-weg="${m.k}" aria-label="Wis ${nm}, ${wat(m)}">${V.lijnen(IC.bak,20,2)}</button></div>`:`<button class="v-rij" type="button" data-pk="${m.k}">${in_}${V.ring(m.e.pc||0,TCOL[m.type],true)}</button>`};
  return V.blok("Verder waar je was",V.lijst([...toon.map(rij),...(open.length>toon.length?[`<button class="v-rij v-meer" type="button" data-verder="alles">Nog ${open.length-toon.length} bekijken</button>`]:[])]),V.link(weg?"Klaar":"Opruimen",`data-verder="${weg?"":"weg"}"`)," v-hverder")}

 function render(h){
  const D=gegevens(),nu=new Date(),u=nu.getHours(),soorten=[...new Set(favoriteTypes())].filter(t=>TYPES[t]&&t!==D.ft),mijn=V.kleur(V.persoon(uid)),ik=($("#name").value||"").trim()||"puzzelaar";
  const reeks=streakOf(statsRows(D.raw).filter(r=>!isFree(r)),uid),rekensukkels=isRekensukkels()||($("#group").value||"").trim().toLowerCase()==="peter-aart-jk4hv92t";
  setHomeSkin(PROFILE_STYLE);
  const vandaag=samen(D);h.innerHTML=`<div class="v-pagina v-k v-home" style="${mijn}"><div class="v-pkop v-homekop"><span class="v-logo" aria-hidden="true"><span class="logo brandmark"><i class="brand-star">★</i><i></i><i class="brand-cross">×</i><i class="brand-dot"></i></span>Gepuzzellig</span><div><h1 class="v-titel">${u<6?"Goedenacht":u<12?"Goedemorgen":u<18?"Goedemiddag":"Goedenavond"}, ${UX.esc(ik)}</h1><p class="v-zacht">${G.hoofdletter(nu.toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long"}))}</p></div>${reeks>1?`<span class="v-pil">${V.lijnen(IC.vink,16,3)}${reeks} dagen op rij</span>`:""}<span data-save-anchor></span></div>
   <div class="v-twee v-homevlak">${puzzelVanDeDag(D,mijn)}<section class="v-kaart v-hsamen" data-samen>${vandaag}</section></div>${dagpuzzels(D,soorten)}<div class="v-twee v-homeonder">${verder(D,soorten)}${rekensukkels?V.blok("Voor de Rekensukkels",`<div class="v-kaart v-lijst"><a class="v-rij" href="raadsels.html"><span class="v-rond v-rustig">${V.lijnen(IC.deel,22,3)}</span>${V.tekst("Rekenraadsel van vandaag","Met kladpapier en rekenmachine")}<span class="v-ga">${V.lijnen(V.IC.rechts,18)}</span></a></div>`,""," v-hraadsel"):""}</div>
   <button class="v-knop rustig" type="button" data-vrij data-smal>Vrij puzzelen</button></div>`;
  h.querySelector("[data-samen]")._was=vandaag;koppel(h);updTheme(false);UX.home();updatePeerLive();fitHomePage()}

 const speel=t=>withFreshProgress(()=>{const td=dstr(),m=progressList({practice:false,type:t,date:td})[0];if(m)resumeProgress(m.k);else if(myDone(td,t))load(t,false,false,td);else load(t,false)});
 function koppel(h){
  const alle=(sel,doe)=>h.querySelectorAll(sel).forEach(b=>b.onclick=()=>doe(b));
  alle("[data-begin]",b=>speel(b.dataset.begin));alle("[data-vrij]",()=>navGo("puzzles"));
  alle("[data-klap]",b=>{const t=b.dataset.klap,open=b.getAttribute("aria-expanded")==="true";
   h.querySelectorAll('[data-klap][aria-expanded="true"]').forEach(x=>{x.setAttribute("aria-expanded","false");slidePanel(h.querySelector(`[data-paneel="${x.dataset.klap}"]`),false,fitHomePage)});
   OPEN=open?"":t;if(!open){b.setAttribute("aria-expanded","true");slidePanel(h.querySelector(`[data-paneel="${t}"]`),true,fitHomePage)}});
  alle("[data-pk]",b=>withFreshProgress(()=>resumeProgress(b.dataset.pk)));alle("[data-weg]",b=>withFreshProgress(()=>discardProgress(b.dataset.weg)));
  alle("[data-verder]",b=>{VERDER=b.dataset.verder;renderHome()});koppelSamen(h)}
 function koppelSamen(h){const g=h.querySelector("[data-groep]"),n=h.querySelector("[data-nodig]");if(n)n.onclick=()=>groupSheet();
  if(g)g.onclick=()=>{const nu=($("#group").value||"").trim(),id=HOME_GROUPS.some(g=>g.groupId===nu)?"":(HOME_GROUPS[0]||{}).groupId;if(id)window.dispatchEvent(new CustomEvent("pdswitchgroup",{detail:{groupId:id,openScore:true}}));else showScore("all")}}
 /* Elke 15 seconden: alleen Vandaag samen bijwerken, en alleen als er iets veranderd is (zie updatePeerLive). */
 function ververs(){if(!document.body.classList.contains("home"))return;const vak=document.querySelector("#home [data-samen]");if(!vak)return;const nieuw=samen(gegevens());if(vak._was===nieuw)return;vak._was=nieuw;vak.innerHTML=nieuw;koppelSamen(vak)}
 /* Bij weggaan van Home: alles weer dicht. */
 const dicht=()=>{OPEN="";VERDER=""};
 return{render,ververs,dicht}})();
