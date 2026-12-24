/* De rand om de puzzel: bovenbalk, knoppen bij het bord, menu, uitleg, bediening en de uitslag. Voor iPhone en groot scherm dezelfde opbouw (index.html);
   alleen css/rand.css verschilt per scherm. De borden zelf staan in js/core.js, de plek van bord en knoppen in js/layout.js.
   Vormgeving: docs/VORMGEVING.md. Bouwstenen (V) in js/groep.js. */
const RAND=(()=>{"use strict";
 const punt=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.9" fill="currentColor" stroke="none"/>`,zes='<path d="M12 3.2l7.6 4.4v8.8L12 20.8l-7.6-4.4V7.6z"/>';
 /* Alle tekens in de rand: één dikte, één maat. */
 const IC={links:V.IC.links,kruis:'<path d="M6 6l12 12M18 6L6 18"/>',rondje:'<circle cx="12" cy="12" r="7"/>',ster:'<path d="M12 4l2.5 5 5.5.8-4 3.9.95 5.5L12 16.6 7.05 19.2 8 13.7 4 9.8 9.5 9z"/>',
  vullen:'<rect x="5.5" y="5.5" width="13" height="13" rx="2.5" fill="currentColor"/>',persoon:'<circle cx="12" cy="8.2" r="3.7"/><path d="M5 20a7 7 0 0 1 14 0"/>',zes,
  terug:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',opnieuw:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  potlood:'<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z"/><path d="M14 6.5L17.5 10"/>',gum:'<path d="M9 19l-5-5L14 4l6 6-9 9z"/><path d="M8.5 9.5l6 6M8 19h12"/>',
  hint:'<path d="M9 18h6M10 21h4M8.2 14.5A6 6 0 1 1 15.8 14.5c-1.1.8-1.3 1.5-1.3 2.5h-5c0-1-.2-1.7-1.3-2.5z"/>',vink:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  meer:punt(5,12)+punt(12,12)+punt(19,12),plus:'<path d="M12 5v14M5 12h14"/>',klok:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  uitleg:'<circle cx="12" cy="12" r="9"/><path d="M9.7 9.2a2.4 2.4 0 1 1 3.2 2.3c-.9.4-.9 1-.9 1.7M12 16.8h.01"/>',bediening:'<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M8 9.5v5M5.5 12h5M15 10.5h.01M17.5 13.5h.01"/>',herstart:'<path d="M4 5v4.5h4.5"/><path d="M4.5 9.5A8 8 0 1 1 4 14"/>'};
 const teken=(k,maat=20)=>V.lijnen(IC[k],maat,2.2);
 /* De kleur van de puzzel of van de mens of groep: hieruit volgen alle tinten in de rand en in de vensters. */
 const kleur=c=>V.kleur(c).split(";").forEach(x=>{const i=x.indexOf(":");document.body.style.setProperty(x.slice(0,i),x.slice(i+1))});
 const stand=(b,k,tekst)=>{if(b.dataset.nu===k+tekst)return;b.dataset.nu=k+tekst;b.innerHTML=teken(k)+`<span>${tekst}</span>`;b.title=tekst;b.setAttribute("aria-label",tekst)};

 function titel(t,nv,regel){kleur(TCOL[t]);$("#tbTitle").innerHTML=V.puzzel(t,PHONE)+`<span class="v-rt"><b class="v-naam">${FREE_NAME(t,nv)}</b><span class="v-klein">${regel}</span></span>`}
 /* iPhone: soort, niveau en (als je hem aan hebt staan) de tijd; op een groot scherm ook de maat. */
 function kop(){if(!S||!S.p)return;const t=S.type,W=S.p.W||S.p.N||0,H=S.p.H||S.p.N||0;
  document.querySelectorAll("#pbot .pgrp").forEach(g=>g.classList.toggle("leeg",![...g.children].some(x=>getComputedStyle(x).display!=="none")));document.documentElement.style.setProperty("--tc",TCOL[t]);
  const soort=S.practice?(PHONE?"Vrij":"Vrij puzzelen"):S.arch?(PHONE?dnl(S.date).replace(/^\S+ /,""):"Dagpuzzel van "+dnl(S.date)):PHONE&&LVN[t]?"":"Dagpuzzel",kleurnono=t==="nono"&&!S.practice?(S.nv==="color"?"Kleur":PHONE?"":"Klassiek"):"";
  titel(t,t==="nono"&&S.practice?S.nv:"",[soort,kleurnono,LVN[t]?LVL[S.lvl]:"",!PHONE&&W&&H?`${W}×${H}`:"",PHONE?`<span class="tbtime">${TSHOW?lastT:""}</span>`:""].filter(x=>x&&!x.includes("></span>")).join(" · "));updatePeerLive()}
 function tijd(t){const e=$("#time");e.textContent=TSHOW?t:"Tijd tonen";e.classList.toggle("hid",!TSHOW);$("#tijdrij").setAttribute("aria-checked",String(TSHOW));
  const tt=$("#tbTitle .tbtime");if(tt&&TSHOW)tt.textContent=t;else if(PHONE&&!!tt!==TSHOW&&S&&S.p&&!document.body.classList.contains("newpick"))kop()}

 /* ---- Menu ---- */
 const menu=open=>$("#more").classList.toggle("open",open);
 /* Weg van de puzzel: eerst netjes bewaren en naar Home, daarna door naar de pagina. */
 const naar=stap=>{showHomeNow();stap()};
 function bouw(){Object.assign(IC,{kalender:MICON.kalender,groep:MICON.samen});
  document.querySelectorAll("[data-ic]").forEach(b=>b.insertAdjacentHTML("afterbegin",teken(b.dataset.ic)));
  document.body.classList.add("nieuw",PHONE?"phone":"tablet");
  $("#weergave").append(makeThemeSeg());
  $("#tbHome").onclick=showHome;$("#tbMore").onclick=e=>{e.stopPropagation();menu()};
  if(PHONE){const ti=$("#tbTitle");ti.setAttribute("role","button");ti.tabIndex=0;ti.setAttribute("aria-label","Tijd tonen of verbergen");ti.onclick=()=>$("#time").click();ti.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();ti.click()}}}
  $("#arch").onclick=()=>naar(()=>PUZZELEN.eerder(S.type));$("#sbtn").onclick=()=>naar(()=>navGo("groups"));$("#menuprofiel").onclick=()=>naar(()=>navGo("profile"));$("#tijdrij").onclick=()=>$("#time").click();
  $("#helpb").onclick=uitleg;$("#ctrlb").onclick=bediening;
  new MutationObserver(()=>$("#tbMore").setAttribute("aria-expanded",String($("#more").classList.contains("open")))).observe($("#more"),{attributes:true,attributeFilter:["class"]});
  /* Een schakelaar laat het menu open; een keuze die iets anders opent sluit het. */
  $("#more").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!b.matches('[role=switch],[data-theme-mode],#reset,[data-save-status] button'))menu(false)});
  document.addEventListener("pointerdown",e=>{if($("#more").classList.contains("open")&&!e.target.closest("#more,#tbMore")){menu(false);e._closed=true}},true);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});updTheme()}

 /* ---- Uitleg en bediening ---- */
 const zinnen=xs=>`<ul class="v-punten">${xs.map(x=>`<li>${UX.esc(x)}</li>`).join("")}</ul>`;
 function uitleg(){const t=S.type,tips=tipsOf(t);UX.dialog("Zo werkt "+TYPES[t],card=>{card.innerHTML=(t==="mur"&&S.murLeg?`<div class="v-kaart mhelpleg">${S.murLeg}</div>`:"")+zinnen(helpOf(t).split(/(?<=[.!?])\s+/).filter(Boolean))
  +(tips.length?`<h3 class="v-naam">Zo los je het op</h3><p class="v-zacht">Gokken is nooit nodig.</p>${zinnen(tips)}`:"");if(window.PD_TUTORIAL?.heeft(t))UX.knop(card,"Uitleg stap voor stap",()=>{$("#uxDialog").hidden=true;window.PD_TUTORIAL.open(t)},true)})}
 function bediening(){if(!S||!S.type)return;const d=controlsOf(S.type),rij=(a,b)=>`<div class="v-rij v-uitlegrij"><b class="v-tekst">${a}</b><span class="v-zacht">${b}</span></div>`;
  UX.dialog("Bediening van "+TYPES[S.type],card=>{card.innerHTML=V.lijst(d.rows.filter(x=>!PHONE||!/muis/i.test(x[0])).map(x=>rij(PHONE?x[0].replace(/ \/ [a-z]*klik/,""):x[0],x[1])))
   +(PHONE?"":`<h3 class="v-naam">Sneltoetsen</h3>${V.lijst(d.keys.map(x=>rij(`<kbd>${x[0]}</kbd>`,x[1])))}`)})}

 /* ---- Uitslag na het oplossen: eerst kort, op de plek van de knoppen, zodat het bord in beeld blijft. Verder klapt de rest uit: hoe de anderen het deden, en meteen door. ---- */
 const klap=open=>{const f=$("#fin");f.classList.toggle("open",open);f.querySelector(".v-finkort").hidden=open;f.querySelector(".v-finvol").hidden=!open};
 const inklap=()=>{if($("#fin").classList.contains("open"))klap(false)};
 function uitslag(sub,r,t,rest){const f=$("#fin"),z=r||{},secs=TSHOW?Math.round(S&&S.done&&S.secs||0):0,hints=HINTT.includes(t)?z.hints:0,schoon=z.mist===0&&!(hints>0),plaatje=t==="nono"&&S.p&&S.p.pic?UX.esc(S.p.pic):"";
  const delen=schoon?['<span class="v-goed">Foutloos</span>']:[z.mist>0?`<span class="v-fout">${z.mist} ${z.mist===1?"fout":"fouten"}</span>`:"",hints>0?`<span class="v-hint">${hints} ${hints===1?"hint":"hints"}</span>`:""].filter(Boolean),hoe=schoon&&hints===0&&HINTT.includes(t)?'<span class="v-goed">Foutloos, zonder hint</span>':delen.join(" · ");
  f.innerHTML=`<div class="v-pagina v-los v-k" style="${V.kleur(TCOL[t])}"><div class="v-finkort"><span class="v-vink">${teken("vink")}</span><span class="v-rt"><b class="v-kop">Klaar!</b>${[plaatje,secs?fmt(secs):"",...delen].filter(Boolean).map(x=>`<span class="v-tekst">${x}</span>`).join("")}</span><button class="v-knop" type="button" data-verder>Uitslag</button></div>
   <div class="v-finvol v-kol" hidden><div class="v-rij"><span class="v-vink">${teken("vink")}</span><span class="v-rt"><b class="v-kop">Klaar!</b><span class="v-zacht">${UX.esc(sub)}</span></span><button class="v-link" type="button" data-dicht>Bekijk het bord</button></div>
   ${secs||hoe||plaatje?`<div class="v-hoofd v-uitkomst">${secs?`<b class="v-groot">${fmt(secs)}</b>`:""}<span class="v-tekst">${[hoe,plaatje?"Het plaatje: "+plaatje:""].filter(Boolean).join("<br>")}</span></div>`:""}${rest}</div></div>`;
  f.querySelector("[data-verder]").onclick=()=>{klap(true);f.querySelector("[data-fin]")?.focus({preventScroll:true})};f.querySelector("[data-dicht]").onclick=inklap;klap(false);return f}
 /* Wat er anders is aan iemands bord: het niveau, of het apparaat (telefoon en groot scherm hebben elk een eigen bord). Leeg bij hetzelfde bord. */
 const opTelefoon=r=>+(String(r.type).split(".")[1]||0)>3;
 const anderBord=(r,mijn)=>r.type===mijn.type?"":[G.niveau(r)!==G.niveau(mijn)?G.niveau(r).toLowerCase():"",opTelefoon(r)!==opTelefoon(mijn)?opTelefoon(r)?"op de telefoon":"op een groot scherm":""].filter(Boolean).join(", ")||"een ander bord";
 /* Tijden staan alleen naast elkaar bij hetzelfde bord. Maakte iemand hem op een ander niveau of een ander soort scherm, dan staat dat erbij in plaats van de tijd. */
 function anderen(date,type){const t=type.split(".")[0];const g=$("#group").value.trim().toLowerCase(),wie=groupPlayers().filter(p=>uidOf(p)!==uid).map(p=>({u:uidOf(p),nm:playerName(p),r:lastRows.filter(r=>r.uid===uidOf(p)&&(r.group||"").toLowerCase()===g&&r.date===date&&String(r.type||"").split(".")[0]===t).sort((a,b)=>(b.type===type)-(a.type===type))[0]})).filter(x=>x.r);
  return wie.length?V.lijst(wie.map(x=>{const n=anderBord(x.r,{type});return`<div class="v-rij">${V.avatar(x.u,x.nm,{maat:"klein"})}<span class="v-rt"><b class="v-tekst">${UX.esc(x.nm)}</b>${n?`<span class="v-klein">${n}</span>`:""}</span><span class="v-zacht">${[!n&&x.r.secs>0?fmt(Math.round(x.r.secs)):"",G.resultaat({q:r=>r},x.r)].filter(Boolean).join(", ")}</span></div>`})," v-krap"):""}
 const G=GROEP;
 /* Verder: nog een van dezelfde, of een van de andere dagpuzzels. Voor vandaag zijn dat dezelfde als op Home, en wat je op je andere apparaat maakte is ook klaar. Is alles van die dag af, dan staan er vrije puzzels. */
 function verder(vrij,date,t){const td=dstr();date=vrij?td:date;const nv=t==="nono"&&S&&S.nv?S.nv:null,naam=FREE_NAME(t,nv),ft=featOf(date),open=[...new Set([ft,...(date===td?favoriteTypes():Object.keys(TYPES))])].filter(x=>TYPES[x]&&x!==t&&!myDone(date,x)&&!myDoneOther(date,x)),rij=open.length?open:Object.keys(TYPES).filter(x=>x!==t);
  const rp=vrij&&RANDOM?randomPick(t):null,regel=!open.length?(date===td?"Je dagpuzzels van vandaag zijn af":"Alles van "+dnl(date)+" is af"):date===td?(open.length===1?"Nog 1 dagpuzzel vandaag":`Nog ${open.length} dagpuzzels vandaag`):`Nog ${open.length} van ${dnl(date)}`;
  const acties={nog:()=>rp?startRandomPick(rp):showNewFree(t,false,false,nv),stop:()=>{RANDOM=false;showNewFree(t,false,false,nv)},home:showHome,...Object.fromEntries(rij.map(x=>["t:"+x,()=>open.length?load(x,false,false,date===td?undefined:date):showNewFree(x,false)]))};
  return{html:`<div class="v-knoppen v-finknop"><button class="v-knop" type="button" data-fin="nog">${rp?"Volgende: "+FREE_NAME(rp.t,rp.nv)+(LVN[rp.t]?", "+LVL[rp.l].toLowerCase():""):"Nog een "+naam}</button><button class="v-knop rustig" type="button" data-fin="${rp?"stop":"home"}">${rp?"Kies zelf":"Naar Home"}</button></div><p class="v-zacht">${regel}</p>
   <div class="v-volgende">${rij.map(x=>`<button type="button" data-fin="t:${x}">${V.puzzel(x,true)}<span class="v-tekst">${TYPES[x]}</span></button>`).join("")}</div>`,koppel:f=>f.querySelectorAll("[data-fin]").forEach(b=>b.onclick=()=>{f.hidden=true;acties[b.dataset.fin]()})}}
 function klaar(type,date){const[t,l]=type.split("."),vrij=!date,v=verder(vrij,date||S.date,t),niveau=LVN[t]?LVL[+(l||2)]:"";
  const f=uitslag([FREE_NAME(t,vrij&&S?S.nv:""),niveau,vrij?"vrij":dnl(date)].filter(Boolean).join(" · "),vrij?XS_FREE():XS[date+type],t,(vrij?"":anderen(date,type))+v.html);v.koppel(f);
  f.hidden=false;
  /* Groot scherm: midden naast het bord, op dezelfde hoogte als de knoppen die er stonden. */
  if(!PHONE){const k=$("#pbot").getBoundingClientRect();f.style.setProperty("--fin-y",Math.round(k.top+(k.height-f.offsetHeight)/2)+"px")}}
 return{IC,teken,kleur,stand,titel,kop,tijd,menu,bouw,uitleg,bediening,klaar,inklap,anderBord}})();
