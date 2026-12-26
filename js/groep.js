/* Groepen: de groepspagina met daarachter Alle cijfers, Alle dagen en de pagina van een puzzelaar. Profiel (js/profiel.js) gebruikt dezelfde bouwstenen en pagina's.
   Vormgeving en bouwstenen: docs/VORMGEVING.md, opmaak in css/vorm.css (alle namen beginnen met v-).
   Leest niets extra uit Firestore: alles komt uit de al geladen resultaten en de momentenmotor (js/moments.js). */

/* ---- Bouwstenen ---- */
const V=(()=>{"use strict";
 const lijnen=(d,maat=20,dikte=2.4)=>`<svg class="v-ic" width="${maat}" height="${maat}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${dikte}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const IC={neer:'<path d="M6 9l6 6 6-6"/>',rechts:'<path d="M9 5l7 7-7 7"/>',links:'<path d="M15 5l-7 7 7 7"/>',schuif:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.8"/><circle cx="8" cy="17" r="2.8"/>'};
 /* Eén kleur geeft vier tinten: de kleur zelf, de knop (witte tekst leesbaar), en tekst op het zachte vlak in licht en donker.
    Dit rekent de tabellen uit docs/VORMGEVING.md na, zodat ze nergens dubbel staan. */
 const KAART={licht:"#fffdf9",donker:"#25221e"},INKT="#2b2722",WIT="#ffffff",bewaard={};
 const tot=(kleur,naar,op,min)=>{let deel=0,uit=kleur;while(contrast(uit,op)<min&&deel<.9){deel+=.01;uit=mixHex(kleur,naar,deel)}return uit};
 const kleur=c=>bewaard[c]||(bewaard[c]=`--k:${c};--k-knop:${tot(c,INKT,WIT,4.6)};--k-av:${tot(c,INKT,WIT,3.1)};--k-licht:${tot(c,INKT,mixHex(KAART.licht,c,.14),4.6)};--k-donker:${tot(c,WIT,mixHex(KAART.donker,c,.19),4.6)}`);
 const persoon=u=>STYLE_ACCENTS[styleForPlayer(u).accent]||STYLE_ACCENTS.blue;
 const avatar=(u,naam,o={})=>`<span class="v-av v-k${o.maat?" "+o.maat:""}${o.ring===undefined?"":o.ring?" ring vol":" ring"}" style="${kleur(persoon(u))}" aria-hidden="true"><i>${UX.esc(naam).slice(0,1).toUpperCase()}</i></span>`;
 const puzzel=(t,klein)=>`<span class="v-pz${klein?" klein":""}" style="--k:${TCOL[t]}" aria-hidden="true">${TGLYPH[t]||""}</span>`;
 const stapel=(xs,meer=Math.max(0,xs.length-4))=>`<span class="v-stapel" aria-hidden="true">${xs.slice(0,4).map(x=>avatar(x.u,x.naam,{maat:"klein"})).join("")}${meer?`<b>+${meer}</b>`:""}</span>`;
 /* Hoe ver een puzzel is ingevuld (dat zegt niets over goed of fout). */
 const ring=(p,c,label)=>`<svg class="v-ring" viewBox="0 0 36 36" ${label?`role="img" aria-label="${p}% ingevuld"`:'aria-hidden="true"'} style="--k:${c}"><circle cx="18" cy="18" r="14"/><circle cx="18" cy="18" r="14" pathLength="100" stroke-dasharray="${Math.max(2,p)} 100" transform="rotate(-90 18 18)"/></svg>`;
 const kop=(tekst,rechts="")=>`<div class="v-bkop"><h2 class="v-kop">${tekst}</h2>${rechts}</div>`;
 const blok=(tekst,inhoud,rechts="",soort="",attr="")=>`<section class="v-blok${soort}"${attr}>${kop(tekst,rechts)}${inhoud}</section>`;
 const link=(tekst,attr)=>`<button class="v-link" type="button" ${attr}>${tekst}</button>`;
 const lijst=(items,extra="")=>`<div class="v-kaart v-lijst${extra}">${items.join("")}</div>`;
 const tekst=(naam,sub)=>`<span class="v-rt"><b class="v-naam">${naam}</b>${sub?`<span class="v-zacht">${sub}</span>`:""}</span>`;
 const moment=(icoon,zin,wanneer)=>`<div class="v-rij"><span class="v-rond">${lijnen(MICON[icoon]||MICON.mijlpaal,20,2)}</span>${tekst(zin,wanneer)}</div>`;
 /* Uitklaprij: het paneel hoort bij de rij erboven; steeds één tegelijk open (zie koppel). */
 const uitklap=(sleutel,open,rij,paneel,stijl)=>`<div class="v-item v-k" style="${stijl}"><button class="v-rij" type="button" data-uit="${sleutel}" aria-expanded="${open}">${rij}<span class="v-chev">${lijnen(IC.neer,16,2.6)}</span></button><div class="v-uit"${open?"":" hidden"}><div class="v-uitin">${paneel}</div></div></div>`;
 const keuze=(label,attr,opties,nu)=>`<div class="v-keuze" role="group" aria-label="${label}">${opties.map(([k,t])=>`<button type="button" ${attr}="${k}" aria-pressed="${k===nu}">${t}</button>`).join("")}</div>`;
 /* Rij in de instellingen: icoon, naam, wat er nu gekozen is, en rechts een pijltje of een schakelaar. */
 const instelrij=(attr,icoon,naam,sub,pijl=true)=>`<button class="v-rij" type="button" ${attr}><span class="v-rond v-rustig">${lijnen(icoon,20,2)}</span>${tekst(naam,sub)}${pijl?`<span class="v-ga">${lijnen(IC.rechts,18)}</span>`:""}</button>`;
 const terug=(id,label)=>`<button class="v-terug" id="${id}" type="button">${lijnen(IC.links,18,2.6)}${label}</button>`;
 const feiten=xs=>xs.length?`<div class="v-feiten">${xs.map(([w,l])=>`<span><b class="v-kop">${w}</b><span class="v-klein">${l}</span></span>`).join("")}</div>`:"";
 const balken=xs=>{const max=Math.max(1,...xs.map(x=>x[1]));return`<div class="v-kaart v-balken">${xs.map(([t,n])=>`<div>${puzzel(t,true)}<span class="v-tekst">${TYPES[t]}</span><span class="v-balk" aria-hidden="true"><i style="width:${Math.max(3,Math.round(100*n/max))}%;--k:${TCOL[t]}"></i></span><span class="v-zacht">${getal(n)} keer</span></div>`).join("")}</div>`};
 const getal=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".");
 return{IC,lijnen,kleur,persoon,avatar,puzzel,stapel,ring,blok,link,lijst,tekst,moment,uitklap,keuze,instelrij,terug,feiten,balken,getal}})();

/* ---- Pagina's ---- */
const GROEP=(()=>{"use strict";
 const MND=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"],DAGEN=["Maandag","Dinsdag","Woensdag","Donderdag","Vrijdag","Zaterdag","Zondag"];
 const PERIODES=[["week","Week"],["maand","Maand"],["jaar","Jaar"],["alles","Alles"]],IN={week:"deze week",maand:"deze maand",jaar:"dit jaar",alles:"tot nu toe"};
 const hoofdletter=s=>s.charAt(0).toUpperCase()+s.slice(1),zonderPunt=s=>s.replace(/\.$/,""),keer=(n,een,meer)=>`${V.getal(n)} ${n===1?een:meer}`;
 const opsomming=xs=>{const a=xs.length>4?[...xs.slice(0,3),(xs.length-3)+" anderen"]:xs;return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" en "+a[a.length-1]};
 const weekdag=d=>(new Date(d+"T12:00:00").getDay()+6)%7,datum=d=>+d.slice(8,10)+" "+MND[+d.slice(5,7)-1],dagen=(a,b)=>Math.round((new Date(a+"T12:00:00")-new Date(b+"T12:00:00"))/864e5);
 const secs=r=>{const n=Math.round(+r.secs||0);return n>0&&n<=MAX_REASONABLE_SECS?n:0};
 const wanneer=(D,d)=>{const n=dagen(D.today,d);return n===0?"vandaag":n===1?"gisteren":n<7?DAGEN[weekdag(d)].toLowerCase():datum(d)+(d.slice(0,4)===D.today.slice(0,4)?"":" "+d.slice(0,4))};
 /* OPEN = het uitgeklapte paneel, SCROL = waar je was op de pagina's hierboven, DOEL = waar de volgende pagina naartoe springt. */
 let OPEN="",DOEL="";const SCROL=[];

 /* Alles wat de pagina's nodig hebben, in één keer uit de geladen resultaten. */
 /* Met eigen tellen ook al jouw puzzels van buiten deze groep mee: voor je profiel. */
 function gegevens(eigen){
  const raw=allRows(eigen),all=statsRows(raw),rows=all.filter(r=>!isFree(r)),today=dstr(),maandag=addDays(today,-weekdag(today)),namen=new Map();
  groupPlayers().forEach(p=>namen.set(uidOf(p),playerName(p)));rows.forEach(r=>{if(!namen.has(r.uid))namen.set(r.uid,r.name)});if(SCOREWHO===uid&&!namen.has(uid))namen.set(uid,playerName(uid));
  const q=r=>{const x=r.uid===uid&&XS[(r.puzzleDate||r.date)+r.type];return x?Object.assign({},r,x):r};
  const st=[...namen].map(([u,nm])=>{const dagS=[...new Set(rows.filter(r=>r.uid===u).map(streakDay))].sort();let best=0,cur=0,vorig=null;dagS.forEach(x=>{cur=vorig&&addDays(vorig,1)===x?cur+1:1;best=Math.max(best,cur);vorig=x});return{u,nm,best,streak:streakOf(rows,u)}});
  const leden=new Set(st.map(x=>x.u)),alle=all.filter(r=>leden.has(r.uid)&&TYPES[baseT(r)]),perDag=new Map();
  alle.forEach(r=>{if(!perDag.has(r.date))perDag.set(r.date,[]);perDag.get(r.date).push(r)});
  return{all,rows,today,maandag,st,alle,perDag,q,sleutel:(eigen?"p:":"g:")+($("#group").value||"").trim().toLowerCase()}}
 /* Dezelfde gegevens, maar alleen van jou. */
 const alleenIk=D=>{const alle=D.alle.filter(r=>r.uid===uid),perDag=new Map();alle.forEach(r=>{if(!perDag.has(r.date))perDag.set(r.date,[]);perDag.get(r.date).push(r)});return{...D,alle,perDag,st:D.st.filter(x=>x.u===uid),sleutel:"me"}};
 const periode=D=>OPER==="week"?d=>d>=D.maandag&&d<=addDays(D.maandag,6):OPER==="maand"?d=>d.slice(0,7)===D.today.slice(0,7):OPER==="jaar"?d=>d.slice(0,4)===D.today.slice(0,4):()=>true;
 const motor=(D,seen)=>PD_MOMENTS.get({rows:momentRows(D.sleutel,D.alle,D.q),people:momentPeople(D.st),me:uid,today:D.today,names:TYPES,seen:seen||PD_MOMENTS.loadSeen()});
 const naam=(D,u)=>UX.esc((D.st.find(x=>x.u===u)||{}).nm||playerNameUid(u)),roep=(D,u)=>u===uid?"jij":naam(D,u),noem=(D,us)=>hoofdletter(opsomming([...us.filter(u=>u===uid),...us.filter(u=>u!==uid)].map(u=>roep(D,u))));
 const opNaam=D=>D.st.slice().sort((a,b)=>(a.u===uid)-(b.u===uid)||a.nm.localeCompare(b.nm));
 const deedVandaag=(D,u)=>(D.perDag.get(D.today)||[]).some(r=>r.uid===u)||(u===uid&&Object.keys(TYPES).some(t=>myDone(D.today,t)));

 /* Tellingen van een rij resultaten: zelfde regels als altijd (fouten en hints alleen van dagpuzzels waarvan ze bekend zijn). */
 function telling(D,rs){let km=0,fl=0,kh=0,nh=0,vrij=0,tijd=0;rs.forEach(r=>{tijd+=secs(r);if(isFree(r)){vrij++;return}const x=D.q(r);if(x.mist!=null){km++;if(x.mist===0)fl++}if(HINTT.includes(baseT(r))&&x.hints!=null){kh++;if(x.hints===0)nh++}});return{n:rs.length,vrij,dag:rs.length-vrij,km,fl,kh,nh,tijd}}
 const procent=(a,b)=>b>=5&&a?Math.round(100*a/b)+"%":"",duur=s=>s>=3600?keer(Math.floor(s/3600),"uur","uur"):s>=60?keer(Math.round(s/60),"minuut","minuten"):"";
 const cijfers=t=>[[procent(t.fl,t.km),"foutloos"],[procent(t.nh,t.kh),"zonder hint"],[duur(t.tijd),"gepuzzeld"]].filter(x=>x[0]);
 const soort=t=>t.vrij&&t.dag?`${keer(t.dag,"dagpuzzel","dagpuzzels")} en ${V.getal(t.vrij)} vrij`:t.vrij?"Allemaal vrij gespeeld":"";
 const perSoort=rs=>{const m=new Map();rs.forEach(r=>m.set(baseT(r),(m.get(baseT(r))||0)+1));return[...m].sort((a,b)=>b[1]-a[1])};

 /* Tijden en fouten van anderen zie je pas als je die puzzel zelf hebt gemaakt: vandaag bij elke dagpuzzel, daarna bij de Puzzel van de dag. */
 const bordDag=r=>r.puzzleDate||r.date;
 const zelfKlaar=(D,t,d)=>D.rows.some(r=>r.uid===uid&&baseT(r)===t&&bordDag(r)===d)||(d===D.today&&!!myDone(d,t));
 const hideT=(D,t,d)=>(d===D.today||featOf(d)===t)&&!zelfKlaar(D,t,d);
 const verborgen=(D,r)=>r.uid!==uid&&!isFree(r)&&hideT(D,baseT(r),bordDag(r));
 /* Fouten en hints staan overal los van elkaar: foutloos blijft foutloos, ook met een hint. */
 const resultaat=(D,r)=>{const z=D.q(r),t=baseT(r),h=HINTT.includes(t)&&z.hints>0?keer(z.hints,"hint","hints"):"";
  return[z.mist>0?`<span class="v-fout">${keer(z.mist,"fout","fouten")}</span>`:z.mist===0?'<span class="v-goed">foutloos</span>':"",h?`<span class="v-hint">${h}</span>`:""].filter(Boolean).join(", ")};
 const niveau=r=>{const t=baseT(r);if(isFree(r))return LVN[t]?LVL[diffGroup(freeLvl(r))]||"":"";const s=String(r.type).split(".")[1];return!s&&!(LVN[t]||[]).length?"":LVL[diffGroup(+(s||2))]||""};
 const bijzonder=r=>[isFree(r)?"vrij":"",niveau(r)==="Normaal"?"":niveau(r).toLowerCase(),!isFree(r)&&bordDag(r)!==r.date?"puzzel van "+datum(bordDag(r)):""].filter(Boolean).join(", ");
 const kort=(D,r)=>[secs(r)?fmt(secs(r)):"Klaar",bijzonder(r),resultaat(D,r)].filter(Boolean).join(", ");

 /* Wat er op een dag gemaakt is: per puzzel een rij met wie hem maakte, met de uitslagen eronder. */
 function dagLijst(D,d){
  const rs=(D.perDag.get(d)||[]).slice().sort((a,b)=>(b.uid===uid)-(a.uid===uid)||(a.completedAt||0)-(b.completedAt||0)),fd=featOf(d);
  const soorten=Object.keys(TYPES).filter(t=>rs.some(r=>baseT(r)===t)).sort((a,b)=>(b===fd)-(a===fd));
  /* Alleen jij: dan staat de uitslag meteen in de rij. */
  if(D.st.length<2)return soorten.flatMap(t=>rs.filter(r=>baseT(r)===t).map(r=>`<div class="v-rij">${V.puzzel(t)}${V.tekst(TYPES[t],[t===fd&&!isFree(r)&&bordDag(r)===d?"Puzzel van de dag":"",kort(D,r)].filter(Boolean).join(" · "))}</div>`));
  return soorten.map(t=>{const deze=rs.filter(r=>baseT(r)===t),wie=[...new Set(deze.map(r=>r.uid))],dagp=deze.filter(r=>!isFree(r)),borden=new Set(dagp.map(r=>bordDag(r)+r.type)),
    eigen=wie.length>1&&dagp.length===deze.length&&borden.size===deze.length,niveaus=new Set(dagp.map(niveau)),
    sub=[t===fd&&dagp.some(r=>bordDag(r)===d)?"Puzzel van de dag":"",noem(D,wie)+(eigen?niveaus.size===deze.length?", elk op een eigen niveau":", elk een eigen puzzel":dagp.length?"":", vrij gespeeld")].filter(Boolean).join(" · "),
    dicht=deze.some(r=>verborgen(D,r));
   return V.uitklap(d+t,OPEN===d+t,V.puzzel(t)+V.tekst(TYPES[t],sub)+V.stapel(wie.map(u=>({u,naam:naam(D,u)}))),
    deze.map(r=>{const v=verborgen(D,r),b=bijzonder(r);return`<button class="v-uitrij" type="button" data-group-person="${r.uid}">${V.avatar(r.uid,naam(D,r.uid),{maat:"klein"})}<span class="v-rt"><b class="v-naam">${hoofdletter(roep(D,r.uid))}</b>${b?`<span class="v-klein">${b}</span>`:""}</span><span class="v-tijd">${v||!secs(r)?"klaar":fmt(secs(r))}</span>${v?"":`<span class="v-uitslag">${resultaat(D,r)}</span>`}</button>`}).join("")+(dicht?'<p class="v-klein">De tijden zie je als je hem zelf hebt gemaakt.</p>':""),V.kleur(TCOL[t]))})}

 /* Kalender: niets, gepuzzeld, met meer mensen. In een duo is dat samen, anders met drie of meer. */
 const samenVanaf=D=>D.st.length<2?Infinity:Math.min(3,D.st.length);
 const dagvak=(D,d,label="")=>{const n=new Set((D.perDag.get(d)||[]).map(r=>r.uid)).size,toek=d>D.today,s=toek?"straks":n>=samenVanaf(D)?"samen":n?"wel":"";
  return`<button type="button" class="${s}"${d===D.today?' aria-current="date"':""} ${n&&!toek?`data-dag="${d}"`:"disabled"} aria-label="${datum(d)}${n?`: ${keer(n,"puzzelaar","puzzelaars")}`:""}">${label||+d.slice(8,10)}</button>`};
 const weekkop=["ma","di","wo","do","vr","za","zo"].map(x=>`<span class="v-klein">${x}</span>`).join("");
 function kalender(D,uitleg=""){const eerste=D.today.slice(0,8)+"01",n=new Date(+D.today.slice(0,4),+D.today.slice(5,7),0).getDate(),alle=[...Array(n)].map((_,i)=>addDays(eerste,i)),
   veel=alle.some(d=>new Set((D.perDag.get(d)||[]).map(r=>r.uid)).size>=samenVanaf(D));
  return`<div class="v-kaart"><div class="v-kal">${weekkop}${"<i></i>".repeat(weekdag(eerste))}${alle.map(d=>dagvak(D,d)).join("")}</div>${uitleg||veel?`<p class="v-zacht">${uitleg||(D.st.length===2?"Vol gekleurd: jullie puzzelden allebei die dag.":"Vol gekleurd: drie of meer van jullie puzzelden die dag.")}</p>`:""}</div>`}

 const maandnaam=D=>hoofdletter(MND[+D.today.slice(5,7)-1]);

 /* ---- De groepspagina ---- */
 /* K19: het bijzonderste moment van vandaag is de kop, wie er was staat eronder. Een moment met een dubbele punt ("Aart was er vroeg bij: ...") wordt een korte kop met de rest eronder. */
 const BIJZONDER=["groep","nieuw","terug","eerste","samen"],rang=m=>(BIJZONDER.indexOf(m.kind)+BIJZONDER.length+1)%(BIJZONDER.length+1);
 function kopVanVandaag(momenten,zin,aantal){const[top,...rest]=momenten.slice().sort((a,b)=>rang(a)-rang(b));if(!top)return{kop:zin,onder:""};
  const[kort,...uitleg]=top.text.split(": ");/* Boven de kop staat al "Vandaag". En wie er was hoeft er niet nog eens bij als de kop al iedereen noemt. */
  const allemaal=aantal<2||top.kind==="samen"&&aantal<4&&top.key.split("+").length===aantal;
  return{kop:zonderPunt(kort).replace(/ (van )?vandaag/,""),onder:[uitleg.length?hoofdletter(uitleg.join(": ")):"",allemaal?"":zin+".",...rest.map(m=>m.text)].filter(Boolean).join(" ")}}
 function hoofd(D){
  const seen=PD_MOMENTS.loadSeen(),MT=motor(D,seen).today();if(MT.moments.some(m=>seen[m.key]!==D.today))PD_MOMENTS.saveSeen(PD_MOMENTS.remember(seen,MT.moments,D.today));
  const klaar=D.st.map(x=>x.u).filter(u=>deedVandaag(D,u)),volgorde=[...MT.who.filter(u=>u!==uid),...klaar.filter(u=>!MT.who.includes(u)&&u!==uid),...klaar.filter(u=>u===uid)];
  const nu=u=>{const l=u!==uid&&liveOf(u);return!!l&&l.onlineView!=="home"},vol=u=>klaar.includes(u)||nu(u),rest=opNaam(D).map(x=>x.u).filter(u=>!volgorde.includes(u)).sort((a,b)=>nu(b)-nu(a));
  const zin=!volgorde.length?rest.some(nu)?"Er wordt al gepuzzeld":D.st.length>1?"Wie begint er vandaag?":"Zin in een puzzel?":volgorde.length===1&&volgorde[0]===uid?"Je hebt vandaag al gepuzzeld":volgorde.length===1?`${naam(D,volgorde[0])} puzzelde al`:`${hoofdletter(opsomming(volgorde.map(u=>roep(D,u))))} puzzelden al`;
  const iemand=volgorde.length||rest.some(nu);
  /* Nog niemand geweest: dan staat hier wat er de laatste keer gemaakt is. */
  const vorige=volgorde.length?"":[...D.perDag.keys()].filter(d=>d<D.today).sort().pop(),vr=vorige?D.perDag.get(vorige):[],vw=[...new Set(vr.map(r=>r.uid))],toen=vorige?`${hoofdletter(wanneer(D,vorige))} ${vw.length>1?"maakten":"maakte"} ${vw.length>3?"jullie":opsomming(vw.sort((a,b)=>(a===uid)-(b===uid)).map(u=>roep(D,u)))} ${vw.length>1?"samen ":""}${keer(vr.length,"puzzel","puzzels")}.`:"";
  const{kop,onder}=kopVanVandaag(MT.moments,zin,volgorde.length),sub=onder||toen;
  return`<section class="v-hoofd"><div><span class="v-label">Vandaag</span><p class="v-groot">${kop}</p>${sub?`<p class="v-zin">${sub}</p>`:""}<p class="v-live" data-live-line hidden><i></i><span></span></p></div>${D.st.length>1?`<div class="v-mensen">${[...volgorde,...rest].map(u=>`<button type="button" data-group-person="${u}"${iemand&&!vol(u)?' class="vaag"':""} aria-label="${naam(D,u)}${klaar.includes(u)?", heeft vandaag gepuzzeld":nu(u)?", is nu bezig":""}">${V.avatar(u,naam(D,u),{ring:vol(u)})}</button>`).join("")}</div>`:""}</section>`}
 /* Mooie momenten: deze week, het nieuwste van een puzzelaar, uit de oude doos en wat jullie samen kenmerkt. Wat vandaag gebeurde staat in het hoofdvlak. */
 function momenten(D){const M=motor(D),W=M.week(0),uit=W.moments.map(m=>[m.icon,zonderPunt(m.text),hoofdletter(wanneer(D,m.day))]);
  D.st.forEach(x=>{const m=M.person(x.u).moment;if(m&&m.kind!=="trend"&&!W.moments.some(w=>w.day===m.day&&w.kind===m.kind))uit.push([m.icon,`${UX.esc(x.nm)}: ${m.text.charAt(0).toLowerCase()+m.text.slice(1)}`,hoofdletter(wanneer(D,m.day))])});
  if(W.oud)uit.push([W.oud.icon,zonderPunt(W.oud.text),datum(W.oud.day)+" "+W.oud.day.slice(0,4)]);M.together().forEach(m=>uit.push([m.icon,zonderPunt(m.text),m.sub?hoofdletter(m.sub):""]));
  return uit.slice(0,4).map(m=>V.moment(...m))}
 function overzicht(D){
  const M=motor(D),gemaakt=dagLijst(D,D.today),mom=momenten(D),t=telling(D,D.alle),uren=duur(t.tijd),solo=D.st.length<2;
  const links=gemaakt.length?V.blok("Vandaag gemaakt",V.lijst(gemaakt)):"",
   mooi=mom.length?V.blok("Mooie momenten",V.lijst(mom)):"",
   samen=t.n?V.blok(solo?"Tot nu toe":"Samen tot nu toe",`<div class="v-kaart"><p class="v-kop">${t.n===1?"De eerste puzzel is gemaakt":`Al ${V.getal(t.n)} puzzels`}</p>${uren?`<p class="v-zacht">Dat is ${uren} puzzelplezier.</p>`:""}</div>`,V.link("Alle cijfers",'data-sub="cijfers"')," v-samen"):"";
  const kaart=x=>`<button class="v-kaart v-rij" type="button" data-group-person="${x.u}">${V.avatar(x.u,x.nm)}${V.tekst(x.u===uid?"Jij":UX.esc(x.nm),M.person(x.u).character||"")}<span class="v-ga">${V.lijnen(V.IC.rechts,18)}</span></button>`;
  const boven=links?links+(mooi||samen?`<div class="v-kol">${mooi}${samen}</div>`:""):mooi+samen;
  return hoofd(D)+(boven?`<div class="v-twee v-boven">${boven}</div>`:"")+
   (solo?`<section class="v-kaart v-uitnodig"><div><h2 class="v-kop">Puzzelen is leuker met z’n tweeën</h2><p class="v-zacht">Deel de groepscode of stuur een uitnodiging.</p></div><button class="v-knop" id="gInvite" type="button">Iemand uitnodigen</button></section>`
    :V.blok("De puzzelaars",`<div class="v-puzzelaars${D.st.length===2?" duo":""}">${opNaam(D).map(kaart).join("")}</div>`))+
   (t.n?`<div class="v-twee v-onder">${V.blok(maandnaam(D),kalender(D),V.link("Alle dagen",'data-sub="dagen"'))}${V.blok(solo?"Wat je het liefst speelt":"Wat jullie het liefst spelen",V.balken(perSoort(D.alle).slice(0,6)),"",""," data-breed")}</div>`:"")+
   (isRekensukkels()&&!ADMIN_READONLY?'<a class="v-link v-voet" href="verhaal.html">Hoe Gepuzzellig ontstond</a>':"")}

 /* ---- Alle cijfers ---- */
 function alleCijfers(D){
  const inP=periode(D),rs=D.alle.filter(r=>inP(r.date)),t=telling(D,rs),mensen=opNaam(D).map(x=>({x,t:telling(D,rs.filter(r=>r.uid===x.u)),lief:perSoort(rs.filter(r=>r.uid===x.u))[0]})).filter(m=>m.t.n);
  return`<section class="v-hoofd v-cijfers"><div><p class="v-groot">${t.n?`${keer(t.n,"puzzel","puzzels")} ${IN[OPER]}`:"Hier is nog ruimte voor puzzels"}</p>${soort(t)?`<p class="v-zin">${soort(t)}</p>`:""}</div>${V.keuze("Periode","data-periode",PERIODES,OPER)}${V.feiten(cijfers(t))}</section>`+
   (t.n?`<div class="v-twee">${V.blok("Per puzzelsoort",V.balken(perSoort(rs)))}${V.blok("Per puzzelaar",V.lijst(mensen.map(({x,t,lief})=>`<button class="v-rij v-persoon" type="button" data-group-person="${x.u}">${V.avatar(x.u,x.nm)}<span class="v-rt"><b class="v-naam">${x.u===uid?"Jij":UX.esc(x.nm)}</b><span class="v-zacht">${keer(t.n,"puzzel","puzzels")}${lief&&t.n>1?", het liefst "+TYPES[lief[0]]:""}</span>${V.feiten(cijfers(t).slice(0,2))}</span><span class="v-ga">${V.lijnen(V.IC.rechts,18)}</span></button>`)))}</div>`:"")}
 /* Dagen op rij waarop iedereen die die week meedeed minstens één dagpuzzel maakte (minstens twee mensen). */
 function samenOpRij(D){const PL=new Set(D.rows.map(r=>r.uid+"|"+bordDag(r))),deed=(u,d)=>PL.has(u+"|"+d)||(u===uid&&d===D.today&&deedVandaag(D,u)),
   mee=d=>D.st.map(x=>x.u).filter(u=>[0,1,2,3,4,5,6].some(i=>PL.has(u+"|"+addDays(d,-i)))),samen=d=>{const a=mee(d);return a.length>1&&a.every(u=>deed(u,d))};
  let n=0,d=samen(D.today)?D.today:addDays(D.today,-1);while(n<400&&samen(d)){n++;d=addDays(d,-1)}return n}

 const samenReeks=D=>{const n=samenOpRij(D);return n>1?`. Nu ${n} dagen op rij met z’n allen.`:""};

 /* ---- Alle dagen: een week tegelijk, zo ver terug als er resultaten zijn ---- */
 function alleDagen(D){
  const eerste=[...D.perDag.keys()].sort()[0]||D.today,verst=Math.min(0,Math.floor(dagen(eerste,D.maandag)/7));
  if(GFOCUS)GWK=Math.floor(dagen(GFOCUS,D.maandag)/7);GWK=Math.max(verst,Math.min(0,GWK));
  const ma=addDays(D.maandag,7*GWK),week=[0,1,2,3,4,5,6].map(i=>addDays(ma,i)),zo=week[6],W=motor(D).week(GWK),t=telling(D,week.flatMap(d=>D.perDag.get(d)||[]));
  const label=GWK===0?"Deze week":GWK===-1?"Vorige week":(ma.slice(0,7)===zo.slice(0,7)?+ma.slice(8,10):datum(ma))+" t/m "+datum(zo)+(zo.slice(0,4)===D.today.slice(0,4)?"":" "+zo.slice(0,4));
  const zinnen=[...W.lines.slice(1),...(GWK?W.moments.map(m=>m.text):[])];
  const pijl=(n,ic,tekst,kan)=>`<button class="v-rondknop" type="button" data-week="${n}" aria-label="${tekst}"${kan?"":" disabled"}>${V.lijnen(V.IC[ic],18,2.6)}</button>`;
  return`<section class="v-hoofd v-week"><div class="v-weeknav">${pijl(GWK-1,"links","Week eerder",GWK>verst)}<b class="v-label">${label}</b>${pijl(GWK+1,"rechts","Week later",GWK<0)}</div><div><p class="v-groot">${zonderPunt(W.lines[0]||"")}</p>${zinnen.length?`<p class="v-zin">${zinnen.join(" ")}</p>`:""}${t.n?`<p class="v-zin">${D.st.length>1?"Samen ":""}${keer(t.n,"puzzel","puzzels")}${t.vrij?`, waarvan ${V.getal(t.vrij)} vrij`:""}.</p>`:""}</div><div class="v-kal">${weekkop}${week.map(d=>dagvak(D,d)).join("")}</div></section>`+
   `<div class="v-twee v-dagen">${week.slice().reverse().filter(d=>d<=D.today&&(D.perDag.get(d)||[]).length).map(d=>{const n=dagen(D.today,d);return V.blok(n===0?"Vandaag":n===1?"Gisteren":DAGEN[weekdag(d)],V.lijst(dagLijst(D,d)),`<span class="v-zacht">${datum(d)}</span>`,"",` data-gday="${d}"`)}).join("")}</div>`}

 /* ---- Een puzzelaar (en je eigen cijfers achter Profiel) ---- */
 /* Uitgeklapt per puzzel: hoe het gaat, geen lijst met losse puzzels. Fouten en hints zijn alleen van dagpuzzels bekend, vandaar "van". Wat er niet is, staat er niet. */
 function perPuzzel(D,alle,rs,c){
  if(alle.length===1)return`<div class="v-perpuzzel"><p class="v-tekst">${rs.length?kort(D,rs[0]):"Klaar"}, ${wanneer(D,alle[0].date)}</p></div>`;
  const gem=ts=>Math.round(ts.reduce((a,b)=>a+b,0)/ts.length),oud=rs.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))||(a.completedAt||0)-(b.completedAt||0));
  let rij=0,reeks=0;oud.forEach(r=>{const m=isFree(r)?null:D.q(r).mist;if(m!=null){rij=m===0?rij+1:0;reeks=Math.max(reeks,rij)}});
  const deel=(naam,n,van)=>n&&van>1?`<div><span class="v-tekst">${naam}</span><span class="v-balk" aria-hidden="true"><i style="width:${Math.max(3,Math.round(100*n/van))}%"></i></span><span class="v-zacht">${V.getal(n)} van ${V.getal(van)}</span></div>`:"";
  const delen=deel("Foutloos",c.fl,c.km)+deel("Zonder hint",c.nh,c.kh),snel=oud.filter(secs).reduce((m,r)=>!m||secs(r)<secs(m)?r:m,null);
  const feit=[reeks>2?[V.getal(reeks)+" op rij","foutloos, langste reeks"]:0,c.tijd>=60?[duur(c.tijd),"gepuzzeld"]:0,snel?[fmt(secs(snel)),"beste tijd, "+wanneer(D,snel.date)]:0].filter(Boolean);
  const niv=["Makkelijk","Normaal","Moeilijk"].map(l=>[l,alle.filter(r=>niveau(r)===l)]).filter(x=>x[1].length),tabel=niv.length>1?`<table class="v-tabel"><thead><tr><th scope="col">Niveau</th><th scope="col">Gemaakt</th><th scope="col">Gemiddeld</th><th scope="col">Beste</th></tr></thead><tbody>${niv.map(([l,x])=>{const ts=x.filter(r=>rs.includes(r)).map(secs).filter(Boolean);return`<tr><th scope="row">${l}</th><td>${V.getal(x.length)}</td><td>${ts.length?fmt(gem(ts)):""}</td><td>${ts.length?fmt(Math.min(...ts)):""}</td></tr>`}).join("")}</tbody></table>`:"";
  return`<div class="v-perpuzzel">${soort(telling(D,alle))?`<p class="v-tekst">${soort(telling(D,alle))}</p>`:""}${delen?`<div class="v-delen">${delen}</div>`:""}${V.feiten(feit)}${tabel}</div>`}
 function puzzelaar(D,eigen){
  const x=D.st.find(v=>v.u===SCOREWHO)||{u:SCOREWHO,nm:playerNameUid(SCOREWHO),streak:0,best:0},inP=periode(D),alle=D.all.filter(r=>r.uid===x.u&&TYPES[baseT(r)]),rs=alle.filter(r=>inP(r.date)),t=telling(D,rs),
   nieuwst=(a,b)=>(b.completedAt||0)-(a.completedAt||0)||String(b.date).localeCompare(String(a.date)),M=!eigen&&D.st.some(v=>v.u===x.u)?motor(D).person(x.u):{};
  const rij=([s,n])=>{const deze=rs.filter(r=>baseT(r)===s),zicht=deze.filter(r=>!verborgen(D,r)),tijden=zicht.map(secs).filter(Boolean),c=telling(D,zicht);
   return V.uitklap("p"+s,OPEN==="p"+s,V.puzzel(s)+V.tekst(TYPES[s],tijden.length>1?`Gemiddeld ${fmt(Math.round(tijden.reduce((a,b)=>a+b,0)/tijden.length))}`:tijden.length?`In ${fmt(tijden[0])}`:"")+`<span class="v-zacht">${V.getal(n)} keer</span>`,
    perPuzzel(D,deze,zicht,c),V.kleur(TCOL[s]))};
  const laatst=alle.slice().sort(nieuwst).slice(0,5).map(r=>{const v=verborgen(D,r);return`<div class="v-rij">${V.puzzel(baseT(r))}<span class="v-rt"><b class="v-naam">${TYPES[baseT(r)]}</b><span class="v-zacht">${v?"Klaar":kort(D,r)}</span></span><span class="v-zacht">${wanneer(D,r.date)}</span></div>`});
  /* Reeksen gaan over alle tijd en staan dus niet onder de gekozen periode. Die van jezelf staan bij de kalender op je profiel. */
  const reeks=eigen?"":[x.streak>1?`Nu ${x.streak} dagen op rij.`:"",x.best>1&&x.best>x.streak?`De langste reeks was ${x.best} dagen.`:""].filter(Boolean).join(" "),wie=UX.esc(x.nm);
  return`<div class="v-pkop">${V.avatar(x.u,x.nm,{maat:"groot"})}<div><h1 class="v-titel">${eigen?"Alle cijfers":wie}</h1><p class="v-zacht">${eigen?"Van al je puzzels":M.character||UX.esc(GROUP_NAME||"Solo")}</p>${reeks?`<p class="v-zacht">${reeks}</p>`:""}</div></div>
   <section class="v-hoofd v-cijfers"><div><p class="v-groot">${t.n?`${keer(t.n,"puzzel","puzzels")} ${IN[OPER]}`:alle.length?"Kijk eens wat verder terug":"Nog geen puzzels gemaakt"}</p>${soort(t)?`<p class="v-zin">${soort(t)}</p>`:""}</div>${V.keuze("Periode","data-periode",PERIODES,OPER)}${t.n?V.feiten(cijfers(t)):""}</section>
   <div class="v-twee">${t.n?V.blok("Per puzzel",V.lijst(perSoort(rs).map(rij))):""}<div class="v-kol">${M.moment?V.blok(M.moment.kind==="trend"?"Valt op":"Mooi moment",V.lijst([V.moment(M.moment.icon,M.moment.text,M.moment.kind==="trend"?"":hoofdletter(wanneer(D,M.moment.day)))])):""}${laatst.length?V.blok("Laatst gespeeld",V.lijst(laatst)):""}</div></div>`}

 /* ---- Kop, knoppen en navigatie ---- */
 function kop(D){const wissel=!ADMIN_READONLY,n=D.st.length;
  return`<div class="v-pkop"><div><h1 class="v-titel">${wissel?`<button id="scoreGroupSwitch" type="button" aria-label="${UX.esc(GROUP_NAME)}, andere groep kiezen"><span>${UX.esc(GROUP_NAME)}</span>${V.lijnen(V.IC.neer,20,2.6)}</button>`:UX.esc(GROUP_NAME)}</h1><p class="v-zacht">${n===1?"Je puzzelt hier alleen":n+" puzzelaars"}</p></div>${groupManager()&&wissel?`<button id="scoreGroupEdit" class="v-instel" type="button" aria-label="Groepsinstellingen">${V.lijnen(V.IC.schuif,20,2)}<span>Groepsinstellingen</span></button>`:""}</div>`}
 const subkop=(titel,sub)=>`<div class="v-pkop"><div><h1 class="v-titel">${titel}</h1><p class="v-zacht">${sub}</p></div></div>`;
 const naar=(stap,boven=true)=>{stap();soft(()=>{renderHome();pageIn($("#home"));if(boven)window.PD_MENU_PAGE_TOP?.();else{const y=SCROL.pop()||0,h=$("#home");requestAnimationFrame(()=>{h.scrollTop=y})}})};
 const heen=stap=>{SCROL.push($("#home").scrollTop);if(SCROL.length>9)SCROL.shift();OPEN="";naar(stap)};

 const pagina=(kleur,inhoud)=>`<div class="v-pagina v-k" style="${V.kleur(kleur)}">${ADMIN_READONLY?'<p class="v-klein">Beheerweergave, alleen lezen</p>':""}${inhoud}</div>`;
 const goedePeriode=()=>{if(!PERIODES.some(p=>p[0]===OPER))OPER="week"};
 function render(h){
  goedePeriode();const D=gegevens();if(SCOREWHO!=="all"&&!D.st.some(x=>x.u===SCOREWHO))SCOREWHO="all";
  const groep=SCOREWHO==="all";setHomeSkin(groep?GROUP_STYLE:styleForPlayer(SCOREWHO));
  const k=groep?STYLE_ACCENTS[cleanStyle(GROUP_STYLE,"shared","orange").accent]:V.persoon(SCOREWHO),gnaam=UX.esc(GROUP_NAME||"Groepen"),bovenliggend=SCOREORIGIN==="maatje"?"Profiel":GSUB==="dagen"?"Alle dagen":GSUB==="cijfers"?"Alle cijfers":gnaam;
  const terug=!groep?V.terug("sBack",ADMIN_READONLY&&SCOREORIGIN!=="group"?"Beheer":bovenliggend):GSUB?V.terug("gBack",gnaam):ADMIN_READONLY?V.terug("sBack","Beheer"):"";
  const inhoud=!groep?puzzelaar(D,false):GSUB==="dagen"?subkop("Alle dagen","Wie wat maakte, per dag")+alleDagen(D):GSUB==="cijfers"?subkop("Alle cijfers",(D.st.length>1?"Van jullie samen en van iedereen apart":"Van al je puzzels in deze groep")+samenReeks(D))+alleCijfers(D):kop(D)+overzicht(D);
  h.innerHTML=pagina(k,terug+inhoud);koppel(h)}

 function koppel(h){
  const alle=(sel,doe)=>h.querySelectorAll(sel).forEach(b=>b.onclick=()=>doe(b)),een=(sel,doe)=>{const b=h.querySelector(sel);if(b)b.onclick=doe},eigen=SCOREWHO===uid&&!ADMIN_READONLY;
  alle("[data-group-person]",b=>heen(()=>{PVSUB="";SCOREORIGIN="group";SCOREWHO=b.dataset.groupPerson}));
  alle("[data-sub]",b=>heen(()=>{GSUB=b.dataset.sub;GWK=0}));
  alle("[data-periode]",b=>{OPER=b.dataset.periode;lsSet("pdper",OPER);OPEN="";renderHome();h.querySelector(`[data-periode="${OPER}"]`)?.focus({preventScroll:true})});
  alle("[data-week]",b=>{GWK=+b.dataset.week;OPEN="";renderHome()});
  alle("[data-dag]",b=>{const d=b.dataset.dag,al=h.querySelector(`[data-gday="${d}"]`);if(al){scrollHomeTo(al);return}heen(()=>{if(eigen)PVSUB="dagen";else GSUB="dagen";GFOCUS=d})});
  alle("[data-uit]",b=>{const open=b.getAttribute("aria-expanded")==="true";h.querySelectorAll('[data-uit][aria-expanded="true"]').forEach(x=>{x.setAttribute("aria-expanded","false");slidePanel(x.nextElementSibling,false)});OPEN=open?"":b.dataset.uit;if(!open){b.setAttribute("aria-expanded","true");slidePanel(b.nextElementSibling,true)}});
  een("#gBack",()=>naar(()=>{GSUB="";OPEN=""},false));een("#gInvite",()=>groupSheet());een("#scoreGroupSwitch",()=>groupSheet());een("#scoreGroupEdit",openGroupSettings);
  een("#sBack",()=>{
   if(eigen&&PVSUB)naar(()=>{PVSUB="";OPEN=""},false);
   else if(SCOREORIGIN==="maatje")naar(()=>{SCOREWHO=uid;SCOREORIGIN="profile";OPEN=""},false);
   else if(SCOREWHO!=="all"&&SCOREORIGIN==="group")naar(()=>{SCOREWHO="all";OPEN=""},false);
   else if(ADMIN_READONLY)location.href="admin.html";
   else{SCOREORIGIN="home";showHome()}});
  /* Profiel: door naar een eigen pagina, de cijfers van één puzzel, of iemand met wie je puzzelt. */
  alle("[data-pv]",b=>heen(()=>{PVSUB=b.dataset.pv;GWK=0}));
  alle("[data-soort]",b=>heen(()=>{PVSUB="cijfers";OPER="alles";OPEN="p"+b.dataset.soort;DOEL=`[data-uit="${OPEN}"]`}));
  alle("[data-maatje]",b=>heen(()=>{SCOREORIGIN="maatje";SCOREWHO=b.dataset.maatje}));
  if(GFOCUS||DOEL){const doel=h.querySelector(DOEL||`[data-gday="${GFOCUS}"]`);GFOCUS=null;DOEL="";if(doel)requestAnimationFrame(()=>requestAnimationFrame(()=>scrollHomeTo(doel)))}
  UX.home();updatePeerLive();fitHomePage()}
 return{render,gegevens,alleenIk,motor,puzzelaar,alleDagen,kalender,perSoort,subkop,pagina,goedePeriode,koppel,naar,heen,maandnaam,wanneer,hoofdletter,zonderPunt,opsomming,niveau,resultaat,datum,weekkop}})();
