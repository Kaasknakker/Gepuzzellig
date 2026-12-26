/* Profiel: jouw pagina, met daarachter Alle cijfers, Alle dagen en Instellingen. Ook Groepsinstellingen staat hier, want die gebruikt dezelfde rijen.
   Vormgeving en bouwstenen: docs/VORMGEVING.md, opmaak in css/vorm.css. De rekenkant en de gedeelde pagina's staan in js/groep.js. */
const PROFIEL=(()=>{"use strict";
 const MND=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
 const G=GROEP,kaal=s=>G.zonderPunt(s.replace(/<\/?b>/g,""));

 /* Jaaroverzicht van 1 december tot en met 15 januari. */
 function jaaroverzicht(D){const m=+D.today.slice(5,7),d=+D.today.slice(8,10),jaar=m===12?+D.today.slice(0,4):m===1&&d<=15?+D.today.slice(0,4)-1:0;
  const J=jaar&&G.motor(D).year(jaar,{groupName:GROUP_NAME});return J?{J,jaar}:null}

 /* Met wie je op dezelfde dag dezelfde puzzel maakte: hooguit drie mensen, en een ondergrens in plaats van een precieze stand. */
 function maatjes(D){const mijn=new Set(D.rows.filter(r=>r.uid===uid).map(r=>r.date+"|"+r.type)),tel=new Map(),gezien=new Set();
  D.rows.forEach(r=>{const k=r.date+"|"+r.type;if(r.uid===uid||!mijn.has(k)||gezien.has(r.uid+k)||!TYPES[baseT(r)])return;gezien.add(r.uid+k);tel.set(r.uid,(tel.get(r.uid)||0)+1)});
  return[...tel].filter(x=>x[1]>=3&&D.st.some(v=>v.u===x[0])).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([u,n])=>{const rond=n<10?n:n<100?Math.floor(n/10)*10:n<1000?Math.floor(n/50)*50:Math.floor(n/100)*100,nm=D.st.find(v=>v.u===u).nm;
   return`<button class="v-rij" type="button" data-maatje="${u}">${V.avatar(u,nm)}${V.tekst(UX.esc(nm),`Al ${rond<n?"ruim ":""}${V.getal(rond)} keer dezelfde puzzel`)}<span class="v-ga">${V.lijnen(V.IC.rechts,18)}</span></button>`})}

 function overzicht(D,jaar){
  const ik=G.alleenIk(D),x=ik.st[0]||{u:uid,nm:playerNameUid(uid),streak:0,best:0},me=G.motor(ik).mine(),n=ik.alle.length,soorten=G.perSoort(ik.alle),eerste=[...ik.perDag.keys()].sort()[0];
  const laatst=t=>ik.alle.reduce((d,r)=>baseT(r)===t&&r.date>d?r.date:d,""),rest=Object.keys(TYPES).filter(t=>!soorten.some(s=>s[0]===t)),zin=me.story.filter(l=>!/^Je speelde inmiddels/.test(l)).map(l=>l.replace(/<\/?b>/g,"")).join(" ")+(soorten[1]&&soorten[0][1]>soorten[1][1]&&!me.story.some(l=>l.includes("favoriet"))&&n>=20?` ${TYPES[soorten[0][0]]} speel je het vaakst.`:"");
  const tegel=(t,attr,regel,klein)=>`<button class="v-kaart v-tegel" type="button" ${attr}="${t}">${V.puzzel(t)}<span class="v-rt"><b class="v-naam">${TYPES[t]}</b>${regel?`<span class="v-tekst">${regel}</span>`:""}${klein?`<span class="v-klein">${klein}</span>`:""}</span></button>`;
  const knop=jaar?`<button class="v-knop" id="pvJaar" type="button">Bekijk jouw ${jaar.jaar}</button>`:n?"":'<button class="v-knop" id="pvEerste" type="button">Kies een puzzel</button>';
  const hoofd=`<section class="v-hoofd v-stapelvlak"><div class="v-hoofdrij"><div><p class="v-groot">${n>1?`Al ${V.getal(n)} puzzels opgelost`:n?"Je eerste puzzel is opgelost":"Tijd voor je eerste puzzel"}</p>${n&&zin?`<p class="v-zin">${zin}</p>`:""}</div>${knop}</div></section>`;
  const mom=me.moments.length&&n?V.blok("Mooie momenten",V.lijst(me.moments.filter((m,i,a)=>a.findIndex(o=>o.text===m.text)===i).map(m=>V.moment(m.icon,kaal(m.text),G.hoofdletter(G.wanneer(D,m.day))+(m.secs?", in "+fmt(m.secs):"")))),""," v-pvmom"):"";
  const puzzels=V.blok(n?"Jouw puzzels":"Waar begin je mee?",`<div class="v-tegels">${soorten.map(([t,a])=>tegel(t,"data-soort",V.getal(a)+" keer","Laatst "+G.wanneer(D,laatst(t)))).join("")}${rest.map(t=>tegel(t,"data-probeer",n?"Eens proberen?":"","")).join("")}</div>`,n?V.link("Alle cijfers",'data-pv="cijfers"'):""," v-pvpuzzels");
  const wie=maatjes(D),samen=wie.length?V.blok("Met wie je puzzelt",V.lijst(wie),""," v-pvsamen"):"";
  const reeks=[x.streak>1?`Nu ${x.streak} dagen op rij.`:"",x.best>1&&x.best>x.streak?`Je langste reeks was ${x.best} dagen.`:""].filter(Boolean).join(" "),kal=n?V.blok(G.maandnaam(D),G.kalender(ik,reeks),V.link("Alle dagen",'data-pv="dagen"')," v-pvkal"):"";
  const instel=V.instelrij('data-pv="instellingen"',V.IC.schuif,"Instellingen","Naam, kleur, licht of donker, puzzelniveau");
  return`<div class="v-pkop">${V.avatar(uid,x.nm,{maat:"groot"})}<div><h1 class="v-titel">${UX.esc(x.nm)}</h1><p class="v-zacht">${eerste?`Puzzelt mee sinds ${MND[+eerste.slice(5,7)-1]} ${eerste.slice(0,4)}`:"Welkom bij Gepuzzellig"}</p></div><button class="v-instel" type="button" data-pv="instellingen" data-breed>${V.lijnen(V.IC.schuif,20,2)}<span>Instellingen</span></button></div>
   ${hoofd}<div class="v-twee v-profiel"><div class="v-kol">${puzzels}${samen}</div>${mom||kal?`<div class="v-kol">${mom}${kal}</div>`:""}</div><div class="v-kaart v-lijst" data-smal>${instel}</div>`}

 function render(h){
  G.goedePeriode();const D=G.gegevens(true),terug=PVSUB?V.terug("sBack","Profiel"):SCOREORIGIN==="profile"?"":V.terug("sBack",SCOREORIGIN==="group"?UX.esc(GROUP_NAME||"Groepen"):"Home"),jaar=PVSUB?null:jaaroverzicht(D);
  setHomeSkin(PROFILE_STYLE);
  h.innerHTML=G.pagina(V.persoon(uid),terug+(PVSUB==="cijfers"?G.puzzelaar(D,true):PVSUB==="dagen"?G.subkop("Alle dagen","Wat je maakte, per dag")+G.alleDagen(G.alleenIk(D)):PVSUB==="instellingen"?instellingen():overzicht(D,jaar)));
  G.koppel(h);koppelInstellingen(h);
  const pe=h.querySelector("#pvEerste");if(pe)pe.onclick=()=>navGo("puzzles");const pj=h.querySelector("#pvJaar");if(pj)pj.onclick=()=>openJaar(jaar.J,D.st);
  h.querySelectorAll("[data-probeer]").forEach(b=>b.onclick=()=>openType(b.dataset.probeer))}

 /* ---- Instellingen ---- */
 const IC={naam:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5.5 20c.5-4.1 2.7-6 6.5-6s6 1.9 6.5 6"/>',stijl:'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1"/><circle cx="14" cy="9" r="1"/><circle cx="15" cy="13.5" r="1"/>',maan:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',oog:'<circle cx="12" cy="12" r="3"/><path d="M4 12s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z"/>',slot:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',bak:'<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 11v5M13.5 11v5"/>',schild:'<path d="M12 4l7 2.5v5c0 4-2.8 7-7 8.5-4.2-1.5-7-4.5-7-8.5v-5z"/><path d="m9 12 2 2 4-4"/>',uit:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/>',potlood:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',zoek:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',wissel:'<path d="M7 7h12l-3-3M17 17H5l3 3"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
 const stijlnaam=s=>[STYLE_NL[s.theme],ACCENT_NL[s.accent]].filter(Boolean).join(", ");
 function instellingen(){
  const acc=window.PD_AUTH?.account?.(),mode=document.documentElement.dataset.theme||"system";
  return G.subkop("Instellingen","Alleen voor jou")+`<div class="v-twee"><div class="v-kol">${V.blok("Jij",V.lijst([
    V.instelrij('data-set="name"',IC.naam,"Naam",UX.esc(playerName(uid))),
    V.instelrij('data-set="style"',IC.stijl,"Kleur en achtergrond",stijlnaam(PROFILE_STYLE)),
    `<label class="v-rij v-schakel"><span class="v-rond v-rustig">${V.lijnen(IC.oog,20,2)}</span>${V.tekst("Online zichtbaar","Anderen in je groep zien wanneer je puzzelt")}<input type="checkbox" role="switch" data-set-online${showOnlineOn()?" checked":""}></label>`]))}</div>
   <div class="v-kol">${V.blok("De app",V.lijst([
    `<div class="v-rij v-wikkel"><span class="v-rond v-rustig">${V.lijnen(IC.maan,20,2)}</span>${V.tekst("Licht of donker","")}${V.keuze("Licht of donker","data-theme-mode",[["light","Licht"],["dark","Donker"],["system","Systeem"]],mode)}</div>`,
    V.instelrij('data-set="prefs"',V.IC.schuif,"Puzzelvoorkeuren","Het niveau van je dagpuzzels")]))}<p class="v-klein">Een puzzel die nog niet af is, blijft op je telefoon alleen op dat toestel. Tussen een iPad en een computer gaat hij wel mee.</p>
   ${V.blok("Account",V.lijst([V.instelrij('data-set="account"',IC.slot,"Google-account",acc?(acc.anonymous?"Nog niet gekoppeld":"Gekoppeld"):""),V.instelrij('data-set="privacy"',IC.schild,"Privacy","Wat we bewaren en wie het ziet"),V.instelrij('data-set="out"',IC.uit,"Uitloggen","",false),...(uid===(window.PD_SETUP?.ownerPlayerId||"u-peter")?[]:[V.instelrij('data-set="weg"',IC.bak,"Account verwijderen","Al je gegevens voorgoed weg")])]))}</div></div>`}
 function koppelInstellingen(h){
  h.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>b.dataset.set==="name"?bewerk(b,{label:"Naam",max:30,value:playerName(uid),hint:"Deze naam zien de anderen in je groepen.",save:window.PD_AUTH?.saveName,done:v=>{const n=$("#name");if(n)n.value=v}}):b.dataset.set==="privacy"?location.assign("privacy.html"):b.dataset.set==="weg"?verwijderVenster():settingsGo(b.dataset.set));
  h.querySelectorAll("[data-set-online]").forEach(c=>c.onchange=()=>{lsSet("pdshowonline",c.checked?"1":"0");if(c.checked)pingOnline(true);else clearOnline(true)});
  h.querySelectorAll("[data-theme-mode]").forEach(b=>b.onclick=()=>{setThemeMode(b.dataset.themeMode);renderHome()})}
 /* Account verwijderen (K18b): eerst laten zien wat er gebeurt, ook met je groepen, dan pas de knop. */
 function verwijderVenster(){UX.dialog("Account verwijderen",card=>{
  card.innerHTML='<p>Je naam, je puzzels, je reeks en je inlog worden voorgoed verwijderd. Dit is niet terug te draaien.</p><div data-groepen></div><p class="v-zacht">Bij je groepsgenoten verdwijnen je uitslagen binnen een week.</p>'+V.lijst([`<label class="v-rij v-schakel">${V.tekst("Ik weet het zeker","Alles van mij mag weg")}<input type="checkbox" role="switch"></label>`]);
  const zeker=card.querySelector("input"),knop=UX.knop(card,"Verwijder mijn account",b=>{b.disabled=zeker.disabled=true;msg.textContent="Bezig met verwijderen. Laat de app even open.";window.PD_AUTH.verwijder().then(()=>{$("#uxDialog").hidden=true}).catch(e=>{msg.textContent=e?.message||"";b.disabled=zeker.disabled=false})},true),msg=document.createElement("p");
  knop.classList.add("v-fout");knop.disabled=true;zeker.onchange=()=>{knop.disabled=!zeker.checked};msg.className="v-zacht";msg.setAttribute("role","status");card.append(msg);
  window.PD_AUTH.verwijderGevolg().then(gs=>{const rij=gs.filter(g=>g.naam).map(g=>`<div class="v-rij">${V.tekst(UX.esc(g.naam),g.soort==="weg"?"Verdwijnt, want je bent het enige lid":g.soort==="opvolger"?UX.esc(g.wie.displayName||"Iemand anders")+" wordt beheerder":"Gaat verder zonder jou")}</div>`);if(rij.length)card.querySelector("[data-groepen]").innerHTML=V.blok(rij.length>1?"Je groepen":"Je groep",V.lijst(rij))}).catch(e=>console.warn("Groepen laden lukt niet",e))})}
 /* Een naam aanpassen op de plek zelf: de rij wordt een invoerveld. */
 function bewerk(rij,o){
  const f=document.createElement("form");f.className="v-rij v-bewerk";
  f.innerHTML=`<label><b class="v-naam">${o.label}</b><input maxlength="${o.max}" autocomplete="off"></label><span class="v-klein" role="status">${o.hint}</span><span class="v-knoppen"><button class="v-knop" type="submit">Bewaar</button><button class="v-link" type="button">Annuleer</button></span>`;
  rij.replaceWith(f);const inp=f.querySelector("input"),msg=f.querySelector("[role=status]"),bewaar=f.querySelector("[type=submit]");inp.value=o.value;inp.focus();inp.select();
  inp.onkeydown=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();renderHome()}};f.querySelector(".v-link").onclick=()=>renderHome();
  f.onsubmit=e=>{e.preventDefault();bewaar.disabled=true;msg.textContent="Opslaan…";
   Promise.resolve().then(()=>{if(!o.save)throw new Error("Opslaan kan nu niet, je bent offline of niet ingelogd.");return o.save(inp.value)}).then(t=>{msg.textContent=t||"Opgeslagen";o.done?.(inp.value.trim());setTimeout(renderHome,700)}).catch(err=>{msg.textContent=err?.message||"Opslaan lukt niet.";bewaar.disabled=false})}}

 /* ---- Groepsinstellingen: beheerders passen de groep aan, iedereen ziet de leden en kan wisselen van groep ---- */
 function groepsinstellingen(h){
  const I=window.PD_GROUP?.info?.()||{gid:$("#group").value,name:GROUP_NAME,manager:groupManager(),code:"",murNames:[],members:groupPlayers().map(p=>({playerId:uidOf(p),name:playerName(p),admin:false}))},naam=I.name||GROUP_NAME;
  setHomeSkin(GROUP_STYLE);const leden=I.members.slice().sort((a,b)=>(a.playerId===uid)-(b.playerId===uid)||a.name.localeCompare(b.name));
  const groep=I.manager?V.blok("Groep",V.lijst([V.instelrij('data-gs="name"',IC.potlood,"Groepsnaam",UX.esc(naam)),V.instelrij('data-gs="style"',IC.stijl,"Kleur en achtergrond",stijlnaam(GROUP_STYLE)),V.instelrij('data-gs="cast"',IC.zoek,"Personen in Murdoku",I.murNames.length?I.murNames.length+" namen":"")])):"";
  const code=I.code?V.blok("Groepscode",`<div class="v-kaart v-code"><code class="v-kop">${UX.esc(I.code)}</code><button class="v-knop rustig" type="button" data-gs="copy">Kopieer</button><p class="v-zacht">Deel deze code met iemand die bij jullie groep hoort. ${I.manager?"Je":"Een beheerder"} keurt de aanvraag daarna nog goed.</p></div>`):"";
  const andere=V.blok("Andere groepen",V.lijst([V.instelrij('data-gs="switch"',IC.wissel,"Wisselen van groep",""),V.instelrij('data-gs="new"',IC.plus,"Nieuwe groep maken","")]));
  const wie=V.blok("Leden",V.lijst(leden.map(m=>`<div class="v-rij">${V.avatar(m.playerId,m.name)}${V.tekst(m.playerId===uid?"Jij":UX.esc(m.name),m.admin?"Beheerder":"")}</div>`))+'<div data-wachtend hidden></div>'+(I.manager?'<button class="v-knop" type="button" data-gs="invite">Iemand uitnodigen</button><p class="v-zacht">Wie je uitnodigt, hoort er na het inloggen meteen bij. Een uitnodiging werkt één keer en is een week geldig.</p><div data-open hidden></div>':""));
  h.innerHTML=G.pagina(STYLE_ACCENTS[cleanStyle(GROUP_STYLE,"shared","orange").accent],V.terug("gsBack",UX.esc(naam))+G.subkop("Groepsinstellingen",I.manager?"Alleen beheerders kunnen de groep aanpassen":"Een beheerder kan de groep aanpassen")+`<div class="v-twee"><div class="v-kol">${groep}${code}${andere}</div><div class="v-kol">${wie}</div></div><p id="gsmsg" class="v-zacht" role="status"></p>`);
  const msg=h.querySelector("#gsmsg"),doe={name:b=>bewerk(b,{label:"Groepsnaam",max:40,value:naam,hint:"Deze naam zien alle leden.",save:window.PD_GROUP?.saveName}),style:()=>styleSheet("group"),cast:()=>castSheet(I),invite:()=>inviteSheet(),switch:()=>groupSheet(),new:()=>groupSheet("new"),
   copy:b=>Promise.resolve().then(()=>navigator.clipboard.writeText(I.code)).then(()=>{b.textContent="Gekopieerd"}).catch(()=>{msg.textContent="Kopiëren lukt niet. De code is "+I.code+"."})};
  h.querySelector("#gsBack").onclick=()=>showScore("all");h.querySelectorAll("[data-gs]").forEach(b=>b.onclick=()=>doe[b.dataset.gs](b));
  if(I.manager&&window.PD_GROUP?.pending)window.PD_GROUP.pending().then(list=>{const vak=h.querySelector("[data-wachtend]");if(!vak||!list.length)return;vak.hidden=false;
   vak.innerHTML=V.lijst(list.map(x=>`<div class="v-rij">${V.avatar(x.playerId,x.name)}${V.tekst(UX.esc(x.name),"Wil graag meedoen")}<button class="v-knop rustig" type="button" data-approve="${UX.esc(x.playerId)}">Goedkeuren</button></div>`));
   vak.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>{b.disabled=true;window.PD_GROUP.approve(b.dataset.approve).then(t=>{msg.textContent=t;renderHome()}).catch(e=>{msg.textContent=e?.message||"Goedkeuren lukt niet.";b.disabled=false})})}).catch(e=>console.warn("Aanvragen laden lukt niet",e));
  if(I.manager&&window.PD_GROUP?.invites)window.PD_GROUP.invites().then(list=>{const vak=h.querySelector("[data-open]");if(!vak||!list.length)return;vak.hidden=false;
   const dagen=t=>{const n=Math.ceil((t-Date.now())/864e5);return n>1?`Nog ${n} dagen geldig`:"Nog een dag geldig"};
   vak.innerHTML=V.blok("Nog niet gebruikt",V.lijst(list.map(x=>`<div class="v-rij">${V.tekst(UX.esc(x.email),dagen(x.until))}<button class="v-link" type="button" data-trek-in="${UX.esc(x.code)}">Intrekken</button></div>`)));
   vak.querySelectorAll("[data-trek-in]").forEach(b=>b.onclick=()=>{b.disabled=true;window.PD_GROUP.revoke(b.dataset.trekIn).then(()=>renderHome()).catch(e=>{msg.textContent=e?.message||"Intrekken lukt niet.";b.disabled=false})})}).catch(e=>console.warn("Uitnodigingen laden lukt niet",e));
  UX.home();fitHomePage()}
 return{render,groepsinstellingen}})();
