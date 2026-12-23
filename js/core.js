/* iPad/iPhone: een veeg vanaf de home-indicator is een systeemgebaar, geen app-tik.
   Puzzelinvoer reageert bewust al op pointerdown; vang daarom alleen de onderste
   systeemzone af vóór die handlers een zet of knopactie kunnen uitvoeren. */
(()=>{
 const appleTouch=()=>navigator.maxTouchPoints>1&&/(iPad|iPhone|Mac)/i.test(navigator.platform||"");
 const inHomeGesture=e=>e.pointerType==="touch"&&appleTouch()&&e.clientY>=((window.visualViewport?.height||innerHeight)+(window.visualViewport?.offsetTop||0)-28);
 window.addEventListener("pointerdown",e=>{if(!inHomeGesture(e))return;e.preventDefault();e.stopImmediatePropagation()},{capture:true,passive:false});
})();

/* Een tik buiten een open menu sluit alleen het menu, ook met pen of touch. */
(()=>{
 let dismissing=false;
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
 window.addEventListener("pointerdown",e=>{
  dismissing=false;
  for(const [id,inside] of [["more","#more,#tbMore,#archp"],["pmp","#pmp,#pm"],["archp","#archp,#arch"],["side","#side,#sbtn"]]){
   const menu=document.getElementById(id);
   if(menu&&menu.classList.contains("open")&&!e.target.closest(inside)){menu.classList.remove("open");dismissing=true}
  }
  if(dismissing&&!e.target.closest("#tbHome,#tbMore,#pm"))stop(e);else dismissing=false;
 },{capture:true,passive:false});
 for(const type of ["pointermove","pointerup","pointercancel","touchstart","touchend","click","dblclick","contextmenu"])
  window.addEventListener(type,e=>{if(dismissing&&!(type==="click"&&e.detail===0))stop(e)},{capture:true,passive:false});
})();
/* Snelle Pencil-bediening voor de vaste puzzelknoppen. Scrollbare pagina’s en
   vensters gebruiken gewone browserklikken: neerzetten om te scrollen activeert geen knop.
   Puzzelvelden en teken/rekenvlakken houden hun eigen bediening. */
function fastPenUI(){
 const excluded="#grid,#mgrid,#hexsvg,#mur,#m24,#mpal,#papier,canvas,.calc";
 const targetAt=(x,y)=>{const el=document.elementFromPoint(x,y),b=el&&el.closest&&el.closest("button,a[href],summary,[role=button]");if(!b||b.matches(":disabled")||b.closest(excluded)||b.closest("#home,.authcover,.uxcover,#side,#more,#pmp,#archp,#hm,#cm,#npm,#hint"))return null;return b};
 const active=new Set();let firing=false,last=null,lastAt=-1e9,lastX=0,lastY=0;
 const fire=b=>{if(!b)return false;const now=performance.now();if(b===last&&now-lastAt<35)return true;firing=true;try{b.click()}finally{firing=false}last=b;lastAt=now;return true};
 document.addEventListener("pointerdown",e=>{if(e.pointerType!=="pen"||e.button>0)return;const b=targetAt(e.clientX,e.clientY);if(!b)return;e.preventDefault();active.add(e.pointerId);lastX=e.clientX;lastY=e.clientY;fire(b)},true);
 document.addEventListener("pointerup",e=>{if(e.pointerType==="pen"&&active.delete(e.pointerId))e.preventDefault()},true);
 document.addEventListener("pointercancel",e=>active.delete(e.pointerId),true);
 /* Eén Pencil-contact wordt uitsluitend op pointerdown uitgevoerd; touchstart en pointerup mogen hem niet herhalen. */
 document.addEventListener("click",e=>{if(firing||!last||performance.now()-lastAt>520)return;const b=e.target.closest&&e.target.closest("button,a[href],summary,[role=button]");if(b===last||(e.detail!==0&&Math.hypot(e.clientX-lastX,e.clientY-lastY)<24)){e.preventDefault();e.stopImmediatePropagation()}},true);
}
fastPenUI();
/* Details hebben op iPad geen betrouwbare vloeiende auto-hoogte-animatie.
   Animeer daarom het hele details-element; dit werkt gelijk voor touch, Pencil en muis. */
function smoothDetails(){
 const selector='details.hcontgroup,#uit',running=new WeakMap();
 const setOpen=(details,opening)=>{
  if(!details?.matches?.(selector)||details.open===opening&&opening)return false;
  if(matchMedia?.('(prefers-reduced-motion: reduce)').matches||!details.animate){details.open=opening;return true}
  running.get(details)?.forEach(a=>a.cancel());
  const summary=details.querySelector(':scope > summary'),start=details.getBoundingClientRect().height;
  if(opening)details.open=true;
  const end=opening?details.scrollHeight:summary.getBoundingClientRect().height,bodies=[...details.children].filter(x=>x!==summary);
  details.style.overflow='hidden';
  const main=details.animate([{height:start+'px'},{height:end+'px'}],{duration:opening?340:240,easing:opening?EASE:EASE_DICHT});
  const extras=bodies.map(el=>el.animate(opening?[{opacity:0,transform:'translateY(-6px)'},{opacity:0,offset:.2},{opacity:1,transform:'translateY(0)'}]:[{opacity:1,transform:'translateY(0)'},{opacity:0,offset:.6},{opacity:0,transform:'translateY(-6px)'}],{duration:opening?340:220,easing:opening?EASE:EASE_DICHT}));
  running.set(details,[main,...extras]);
  main.onfinish=()=>{if(!opening)details.open=false;details.style.height='';details.style.overflow='';running.delete(details)};
  main.oncancel=()=>{details.style.height='';details.style.overflow=''};
  return true
 };
 document.addEventListener('click',e=>{
  const summary=e.target.closest?.('summary'),details=summary?.parentElement;
  if(!details?.matches?.(selector)||details.firstElementChild!==summary||details.classList.contains('daybox'))return;
  e.preventDefault();setOpen(details,!details.open)
 });
 return setOpen
}
/* Eigen lijniconen in plaats van emoji (besluit 12 december 2026: geen emoji in de app), in de stijl van de instellingen.
   Eén set voor de hele app: momenten (micon, met rondje in de kleur van de persoon) en kleine iconen in tekst (uic). */
const MICON={mijlpaal:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',eerste:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17v4M17 19h4"/>',oud:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',kalender:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',samen:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',welkom:'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0"/><path d="m16 11 2 2 4-4"/>',vroeg:'<path d="M12 3v5M5.6 9.6l1.4 1.4M18.4 9.6 17 11M2 18h20M7 18a5 5 0 0 1 10 0"/>',laat:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',ster:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',slachtoffer:'<path d="M5 11a7 7 0 1 1 14 0c0 2.2-1 3.7-2 4.6V19H7v-3.4C6 14.7 5 13.2 5 11z"/><circle cx="9.5" cy="11" r="1.5"/><circle cx="14.5" cy="11" r="1.5"/><path d="M10.5 19v-2M13.5 19v-2"/>'};
const uic=k=>`<svg class="uiicon uiinl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MICON[k]}</svg>`;
const setDetailsOpen=smoothDetails();
/* Pencil-scroll in accountvensters: begin elke veeg binnen de echte grenzen,
   zodat terug omhoog na de onderrand niet in iOS-overscroll blijft hangen. */
function penScrollDialogs(){
 /* Tikdrempel: een Pencil beweegt bij een gewone tik vaak een paar pixels. Pas vanaf
    SLOP px telt het als scrollen (zoals iOS zelf); daaronder is het een tik. */
 const SLOP=12;
 let drag=null,last=null,firing=false,glide=0;
 const remember=d=>{last={target:d.target,at:performance.now()}};
 const stopGlide=()=>{if(glide){cancelAnimationFrame(glide);glide=0}};
 document.addEventListener('pointerdown',e=>{
  last=null;stopGlide();
  if(e.pointerType!=='pen'||e.button>0)return;
  const card=e.target.closest?.('.authcard'),scroller=card&&typeof card.closest==='function'?(card.closest('#authaccount,#groupaccount')||card):card;
  if(!card||!scroller||e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  const max=Math.max(0,scroller.scrollHeight-scroller.clientHeight),top=Math.max(0,Math.min(max,scroller.scrollTop));
  drag={card:scroller,target:e.target,action:e.target.closest('button,a[href],summary,[role="button"]'),pid:e.pointerId,y:e.clientY,top,moved:false,samples:[{t:performance.now(),y:e.clientY}]};
  scroller.scrollTop=top;e.preventDefault();scroller.setPointerCapture?.(e.pointerId);
 },true);
 document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pid)return;e.preventDefault();
  const delta=drag.y-e.clientY;if(Math.abs(delta)>SLOP)drag.moved=true;
  if(drag.moved)drag.card.scrollTop=Math.max(0,Math.min(drag.card.scrollHeight-drag.card.clientHeight,drag.top+delta));
  const now=performance.now();drag.samples.push({t:now,y:e.clientY});while(drag.samples.length>2&&now-drag.samples[0].t>100)drag.samples.shift();
  /* Stilhouden vóór loslaten = geen vaart: alleen recente bewegingen tellen. */
 },{capture:true,passive:false});
 /* Na een veeg rolt de pagina nog even door en remt af, zoals gewoon scrollen in iOS. */
 const glideFrom=(el,v)=>{let prev=performance.now();const step=now=>{const dt=Math.min(32,now-prev);prev=now;
   const max=el.scrollHeight-el.clientHeight,before=el.scrollTop;el.scrollTop=Math.max(0,Math.min(max,before+v*dt));
   v*=Math.pow(0.95,dt/16);glide=(Math.abs(v)>0.02&&el.scrollTop!==before)?requestAnimationFrame(step):0};
  glide=requestAnimationFrame(step)};
 const end=(e,cancel)=>{if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;e.preventDefault();remember(d);
  if(d.card.hasPointerCapture?.(e.pointerId))d.card.releasePointerCapture(e.pointerId);
  const tap=!cancel&&d.action?.isConnected&&!d.action.matches(':disabled')&&!d.moved;
  if(tap){firing=true;try{d.action.focus?.({preventScroll:true});d.action.click()}finally{firing=false}return}
  if(d.moved&&!cancel&&d.samples.length>1){const now=performance.now(),a=d.samples[0],b=d.samples[d.samples.length-1],dt=b.t-a.t;if(dt>0&&now-b.t<80){const v=(a.y-b.y)/dt;if(Math.abs(v)>0.25)glideFrom(d.card,v)}}
 };
 document.addEventListener('pointerup',e=>end(e,false),true);
 document.addEventListener('pointercancel',e=>end(e,true),true);
 document.addEventListener('touchstart',e=>{if(drag&&[...(e.changedTouches||[])].some(t=>t.touchType==='stylus'))e.preventDefault()},{capture:true,passive:false});
 document.addEventListener('click',e=>{if(firing||!last||performance.now()-last.at>520||(e.detail===0&&e.pointerType!=='pen'))return;
  e.preventDefault();e.stopImmediatePropagation();
 },true);
}
penScrollDialogs();
const ALLTYPES=Object.fromEntries(Object.entries(PUZZLE_REGISTRY).map(([t,p])=>[t,p.name]));
/* Welke puzzels in de app staan. Kakuro en Maak 24 zitten nog in de code en kunnen later weer worden aangezet. */
const ACTIVE=Object.keys(PUZZLE_REGISTRY).filter(t=>PUZZLE_REGISTRY[t].active);
const DOUBLE_TAP_MS=600;
const TYPES=Object.fromEntries(ACTIVE.map(t=>[t,ALLTYPES[t]]));
const HELP={
 bin:"Vul de vakjes met ✕ en ○. Nooit drie dezelfde naast elkaar, in elke rij en kolom evenveel ✕ als ○, en geen twee rijen of twee kolommen gelijk. Tik of linksklik voor ✕; dubbeltik, dubbelklik of rechtermuisklik voor ○. Nog één tik op een ingevuld vakje maakt het weer leeg. Sleep over een paar rijen (omlaag) of kolommen (opzij) om te zien of ze al gelijk zijn: lijnen waarvan de ingevulde ✕ en ○ overal gelijk zijn (lege vakjes tellen niet mee, minstens de helft van de lijn bij beide ingevuld) worden groen samen met de lijn waar je op dat moment overheen sleept. Laat je los terwijl ze groen zijn, dan blijven ze staan.",
 star:"Zet in elke rij, elke kolom en elk gekleurd gebied precies __K__ __S__. Sterren raken elkaar nooit, ook niet diagonaal. Tik of linksklik voor ✕ (geen ster); dubbeltik, dubbelklik of rechtermuisklik voor ★. Nog één tik op een ingevuld vakje maakt het weer leeg.",
 nono:"De getallen geven de lengtes van de blokken gevulde vakjes in die rij of kolom, in volgorde. Kies links ■ Vullen of ✕ Kruisje, of tik naast het veld (met je vinger of de Pencil) om te wisselen. Tik op een vakje om het te vullen of een kruisje te zetten, nog eens tikken maakt het weer leeg. Slepen werkt in dezelfde stand. Klopt een rij of kolom precies met de getallen, dan wordt het getal lichter. Met Automatisch kruisjes aan worden de lege vakjes daarin vanzelf kruisjes. Tik op een getal om alle lege vakjes in die rij of kolom kruisjes te maken.",
 kak:"Vul cijfers 1 t/m 9 in. De getallen in de zwarte vakjes zijn de som van het stuk rechts (bovenste getal) of eronder (onderste getal). Binnen één som komt elk cijfer maar één keer voor.",
 hex:"Elk vakje is blauw of zwart. Een zwart vakje met een getal vertelt hoeveel van zijn 6 buren blauw zijn. {3} betekent dat die blauwe buren aan elkaar liggen, -3- dat ze niet allemaal aan elkaar liggen. Een zwart vakje met ? zegt niets. Een blauw vakje met een getal vertelt hoeveel vakjes in het gebied eromheen (tot twee vakjes ver, het vakje zelf telt niet mee) blauw zijn. Sommige blauwe vakjes laten pas een getal zien als je ze gevonden hebt. Tik met Blauw op zo'n getal om de zone te tonen: een lichte zeshoek met een witte rand. Waar zones overlappen wordt het nog lichter. Zwart maakt het getal lichter als je er klaar mee bent. Getallen buiten het veld gelden voor de hele lijn in de richting van de pijl. Kies Blauw en tik op zo'n getal om een lichte lijn door die vakjes te zetten; tik nog een keer om hem weg te halen. Kies Zwart en tik op het getal als je klaar bent met die lijn: de lijn verdwijnt en het getal wordt lichter. Kies Blauw of Zwart en tik op een oranje vakje. Tik naast het veld (met je vinger of de Pencil) om te wisselen tussen Blauw en Zwart.",
 mur:"Er is een moord gepleegd. Zet iedereen op zijn plek, ook het slachtoffer (met het doodshoofdje). In elke rij en elke kolom staat precies één persoon. Kies iemand onderaan en tik op een vakje. Weet je zeker dat er ergens niemand kan staan? Kies ✕ Kruisje en tik op dat vakje (nog eens tikken haalt het weg). Naast het bord tikken wisselt ook tussen kruisjes en personen. Foutje? Tik op iemand op het bord: dan is het vakje weer leeg en is die persoon meteen gekozen, zodat je hem ergens anders kunt neerzetten. Met Automatisch kruisjes aan komen in de rij en kolom van iemand die staat vanzelf kruisjes. Op stoelen, bedden en banken kun je zitten; op de andere voorwerpen kan niemand staan. Naast betekent recht ernaast in dezelfde ruimte, dus niet schuin en niet door een muur. Alleen betekent: niemand anders in dezelfde ruimte. Tik op een kaartje om het door te strepen. De moordenaar was alleen met het slachtoffer: als iedereen goed staat, wijs je hem aan.",
 plus:"Elk getal blijft staan of moet weg. De getallen die blijven staan tellen per rij op tot de som rechts, en per kolom tot de som onder. Op Moeilijk zijn er ook gekleurde vlakken: daarin tellen ze op tot het kleine getal in de hoek van het vlak. Kies ✕ Wegstrepen of ○ Omcirkelen (dat getal blijft zeker staan), of tik naast het veld (met je vinger of de Pencil) om te wisselen. Tik op een getal, nog eens tikken maakt het weer open. Open betekent: nog niet weggestreept en niet omcirkeld. Slepen werkt in dezelfde stand. Tik op een som om er een schuine streep door te zetten als je klaar bent met die rij of kolom; nog eens tikken haalt hem weg. De app rekent niet mee en vult niets vanzelf in. Je bent klaar als alle sommen kloppen.",
 m24:"Maak met alle vier de getallen precies 24. Tik een getal, een bewerking en een tweede getal. Er zijn 5 rondes en je totaaltijd telt."};
const TIPS={
 bin:["Twee dezelfde naast elkaar? Dan komt aan beide kanten het andere teken.","Twee dezelfde met één leeg vakje ertussen? In dat gat komt het andere teken.","Staat de helft van een rij al vol met ✕ (of ○)? Dan worden alle lege vakjes het andere teken.","Mag er in een rij nog maar één ✕ bij? Kijk waar die niet kan, omdat de rest dan drie ○ naast elkaar zou krijgen.","Lijkt een rij met nog 2 lege vakjes op een volle rij? Vul dan andersom in, want twee rijen mogen nooit gelijk zijn."],
 star:["Staat het aantal sterren in een rij, kolom of gebied al vast? Dan wordt de rest kruisjes. Rond elke ster komen ook kruisjes.","Ligt een gebied helemaal in één rij of kolom? Dan horen de sterren van die rij bij dat gebied: de rest van de rij wordt kruisjes.","Tel over meerdere rijen of kolommen: liggen er twee (of drie) gebieden helemaal binnen twee (of drie) rijen, dan vullen ze die rijen. De rest van die rijen wordt kruisjes.","En andersom: kunnen in drie kolommen alleen nog sterren komen van drie gebieden? Dan zitten alle sterren van die gebieden in die kolommen, en worden hun vakjes daarbuiten kruisjes.","Vraag je per vakje af: als hier een ster stond, heeft elke rij, kolom en elk gebied dan nog plek genoeg? Zo niet, dan is het een kruisje."],
 nono:["Begin met de grote getallen: een blok van 7 in een rij van 10 bedekt altijd de middelste 4 vakjes.","Zet kruisjes waar geen blok meer kan komen, bijvoorbeeld naast een blok dat al compleet is.","Elke stap volgt uit één rij of kolom tegelijk. Kom je vast te zitten, kijk dan naar een kolom die je net veranderd hebt."],
 kak:["Sommige sommen kunnen maar op één manier: 3 in 2 vakjes is 1+2, 4 in 2 is 1+3, 16 in 2 is 7+9, 17 in 2 is 8+9, 6 in 3 is 1+2+3 en 24 in 3 is 7+8+9.","Een cijfer mag niet twee keer in dezelfde som.","Waar een rij-som en een kolom-som elkaar kruisen, moet het cijfer in allebei passen. Daar vind je vaak het eerste cijfer."],
 hex:["Begin bij getallen die meteen alles zeggen: een 0 betekent dat alle buren zwart zijn, en als een getal gelijk is aan het aantal onbekende buren, zijn ze allemaal blauw.","Let op {3} en -3-: aan elkaar liggen of juist niet maakt vaak het verschil.","Combineer aanwijzingen die vakjes delen: twee getallen, twee lijnen, een zone en een lijn. Moet het ene getal zijn blauwe vakjes al in de gedeelde vakjes hebben, dan is de rest van het andere zwart.","Op Moeilijk kom je regelmatig vast te zitten tot je twee of drie aanwijzingen tegelijk bekijkt. Tik op lijnen en zones om ze te markeren, dat helpt bij het combineren.","Elke aanwijzing is ergens nodig: de blauwe getallen, de lijnen en de vakjes die je aan het begin krijgt. Heb je er één nog niet gebruikt, kijk daar dan eens."],
 mur:["Begin bij de kaartjes met een ruimte of een voorwerp: zitplaatsen zijn er vaak maar een paar.","Het slachtoffer heeft geen kaartje. Het ligt in een ruimte met precies één ander: de moordenaar.","Kan een rij of kolom nog maar door één persoon gebruikt worden? Dan staat die daar."],
 plus:["Begin met getallen die te groot zijn: moet een rij nog maar 6 maken, dan kan een 8 daarin nooit blijven staan.","Andersom: zijn alle andere getallen samen te weinig zonder een bepaald getal, dan moet dat getal blijven. Omcirkel het.","Omcirkelen helpt: zo weet je in de kruisende rij of kolom ook al een stukje van de som.","Lukt dat niet, bekijk dan alle manieren om de som te maken. Zit een getal in geen enkele manier, dan moet het weg. Zit het in elke manier, dan blijft het.","Op Moeilijk heb je de gekleurde vlakken echt nodig. Zit je vast in de rijen en kolommen, kijk dan naar een vlak."],
 m24:["Zoek eerst naar 3×8, 4×6, 2×12 of 25−1.","Breuken mogen tussendoor: 8 ÷ 3 kan handig zijn als je daarna weer vermenigvuldigt."]};
const tipsOf=t=>t==="nono"&&S&&S.nv==="color"?["Begin met lange gekleurde blokken: overlap werkt net als bij een gewone Nonogram.","Let extra op de kleurgrens: rood naast blauw mag direct, rood naast rood niet.","Als een gekleurd blok volledig vastligt, kun je vaak meteen bepalen welke vakjes ernaast leeg moeten blijven.","Kom je vast te zitten, kijk naar een rij of kolom waarin al één of meer kleuren staan. Die beperken de mogelijke plaatsen sterk."]:(TIPS[t]||[]).map(x=>x.startsWith("__2X2__")?x.slice(7):x).concat(t==="star"&&(STLV[lvOf("star")]||[0,2])[1]>1?["Vakjes die elkaar allemaal raken (bijvoorbeeld een blokje van 2×2) kunnen samen maar één ster hebben."]:[]);
const NOTEH={bin:" Met Potlood werkt het hetzelfde als normaal (tik ✕, dubbeltik ○), maar kleiner en lichter. Slepen blijft de rij/kolomvergelijking. Aantekeningen tellen niet mee.",star:" Met Potlood werkt het bord hetzelfde als normaal (tik ✕, dubbeltik ★), maar kleiner en lichter. Sleep om snel kleine kruisjes te zetten of weg te halen; met Automatisch kruisjes aan verschijnen rond een potloodster lichte kruisjes. Aantekeningen tellen niet mee.",mur:" Met Potlood maak je kandidaat-aantekeningen: kies iemand onderaan en tik op een vakje, dan komt daar de kleine letter van die persoon. Je kunt meerdere kandidaten in één vakje bewaren. Aantekeningen tellen niet mee."};
const helpOf=t=>{let s=t==="nono"&&S&&S.nv==="color"?"De gekleurde getallen geven de blokken in die rij of kolom, in volgorde. Blokken van dezelfde kleur moeten minstens één leeg vakje tussen zich hebben; blokken van verschillende kleuren mogen direct tegen elkaar liggen. Kies onderaan een kleur of ✕ Kruisje. Tik of sleep om die stand toe te passen; nogmaals met dezelfde stand maakt het vakje weer leeg. Tik op een aanwijzing om de overige open vakjes in die rij of kolom als leeg te markeren.":HELP[t]+(NOTEH[t]?NOTEH[t]+" Snel: houd een vakje even ingedrukt om meteen een aantekening te zetten, zonder te wisselen.":"");if(t==="star"){const k=(STLV[lvOf("star")]||[0,2])[1];s=s.replace("__K__",k).replace("__S__",k>1?"sterren":"ster")}return s};
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches};
const dstr=()=>new Date().toLocaleDateString("sv");
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const fmtDuration=s=>{s=Math.max(0,Math.round(+s||0));const h=Math.floor(s/3600),m=Math.floor((s%3600)/60);return h?`${h} u ${m} min`:`${m} min`};
const GEN={bin:genBin,star:genStar,nono:genNono,kak:genKak,hex:genHex,plus:genPlus,mur:genMur,m24:gen24};
let S={},store={},cache={},loadId=0,lastRows=[],CS=40,SG={};
try{const _r=JSON.parse(localStorage.getItem("pdrows")||"[]");if(Array.isArray(_r))lastRows=_r}catch(e){}
try{store=JSON.parse(localStorage.getItem("pd2")||"{}")}catch(e){}
try{SG=JSON.parse(localStorage.getItem("pdscoregroups")||"{}")}catch(e){SG={}}
const save=()=>{try{localStorage.setItem("pd2",JSON.stringify(store))}catch(e){}};
const saveSG=()=>{try{localStorage.setItem("pdscoregroups",JSON.stringify(SG))}catch(e){}};
const legacyGroup=()=>window.PD_SETUP&&window.PD_SETUP.group||"";
const scoreGroup=k=>SG[k]||legacyGroup();
const localDone=k=>!!store[k];
let uid="x";
const lsGet=k=>{try{return localStorage.getItem(k)||""}catch(e){return""}},lsSet=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const autoCrossPrefs=Object.fromEntries(["star","nono","mur"].map(t=>[t,lsGet("pdautocross:"+t)!=="off"]));
const autoCrossOn=(t=S.type)=>autoCrossPrefs[t]!==false;
function updateAutoCross(){const b=$("#autocross");if(!b)return;b.hidden=!["star","nono","mur"].includes(S.type);b.setAttribute("aria-checked",String(autoCrossOn()));b.querySelector(".autocrossstate").textContent=autoCrossOn()?"Aan":"Uit"}
/* De voorkeur verandert geen opgeslagen zetten of ongedaan-geschiedenis. Nonogram past hem toe bij volgende zetten. */
function toggleAutoCross(){autoCrossPrefs[S.type]=!autoCrossOn();lsSet("pdautocross:"+S.type,autoCrossOn()?"on":"off");clearHint();render()}
let nonoVariant=lsGet("pdnvar")==="color"?"color":"classic";
/* iPhone (of andere kleine telefoon): eigen indeling en eigen puzzelformaten (niveau 4-6, hoger dan breed).
   Testen op de computer kan met ?tel=1 achter de link, uitzetten met ?tel=0. */
/* De nieuwe indeling (Vandaag-scherm) is nu standaard. Met ?oud=1 krijg je nog de oude indeling. */
const NIEUW=new URLSearchParams(location.search).get("oud")!=="1";
const PHONE=(()=>{const q=new URLSearchParams(location.search).get("tel");if(q==="1")return true;if(q==="0")return false;
 return /iPhone|iPod/.test(navigator.userAgent)||(Math.min(screen.width,screen.height)<500&&matchMedia("(pointer:coarse)").matches)})();
const LVN=Object.fromEntries(ACTIVE.map(t=>[t,(PUZZLE_REGISTRY[t].levels||{})[PHONE?"phone":"wide"]||[]])),LVL={1:"Makkelijk",2:"Normaal",3:"Moeilijk",4:"Makkelijk",5:"Normaal",6:"Moeilijk"};
const lvLabel=l=>LVL[l];
const LVS=Object.fromEntries(ACTIVE.map(t=>[t,PUZZLE_REGISTRY[t].sizes||{}]));
let LV={};try{LV=JSON.parse(lsGet("pdlvl")||"{}")}catch(e){}
/* Voorkeursniveau voor vrije puzzels; dagpuzzels kiezen hun niveau op basis van dag en apparaat. */

const lvOf=t=>LVN[t]&&LVN[t].includes(LV[t])?LV[t]:(PHONE&&LVN[t]&&LVN[t].includes(5)?5:2),sfx=l=>l===2?"":"."+l;
/* Vanaf 22 oktober 2026: per soort één dagpuzzel, doordeweeks Normaal en in het weekend Moeilijk. Andere niveaus blijven bij Vrij puzzelen. */
const DAGVANAF="2026-10-21",dagVast=ds=>ds>=DAGVANAF;
let PLAYER_PREFS={favoritePuzzleTypes:[],dailyDifficulty:{}},DAILY_PLANS={};
const validDailyDifficulty=v=>["easy","normal","hard"].includes(v)?v:"normal";
const starterFavorites=()=>ACTIVE.filter(t=>PUZZLE_REGISTRY[t].defaultFavorite);
const favoriteTypes=()=>{const a=Array.isArray(PLAYER_PREFS.favoritePuzzleTypes)?PLAYER_PREFS.favoritePuzzleTypes.filter(t=>TYPES[t]):[];return a.length?a:starterFavorites()};
/* Productie activeert voorkeuren pas vanaf de expliciete cutoverdatum; test configureert zijn eigen datum. */
const PREF_DAILY_VANAF=(typeof window!=="undefined"&&window.PD_SETUP?.dailyPreferencesFrom)||"";
const dailyDifficultyFor=(t,ds)=>{if(!PREF_DAILY_VANAF||ds<PREF_DAILY_VANAF){const[y,m,d]=ds.split("-").map(Number),w=new Date(y,m-1,d).getDay();return w===0||w===6?"hard":"normal"}const p=DAILY_PLANS[ds],fromPlan=p&&p.difficulties&&p.difficulties[t];return validDailyDifficulty(fromPlan||PLAYER_PREFS.dailyDifficulty?.[t])};
const semanticLevel=(t,diff,phone=PHONE)=>{const m=PUZZLE_REGISTRY[t]?.dailyLevels?.[diff];return m?.[phone?"phone":"wide"]||((phone?{easy:4,normal:5,hard:6}:{easy:1,normal:2,hard:3})[diff]||lvOf(t))};
const dagLv=(t,ds)=>{if(!dagVast(ds))return lvOf(t);return semanticLevel(t,dailyDifficultyFor(t,ds),PHONE)};
/* Nonogram-dagvariant: vanaf 23 oktober 2026 datum-gebaseerd willekeurig.
   Dezelfde datum geeft voor iedereen en op ieder apparaat dezelfde variant; nooit meer dan twee keer dezelfde achter elkaar.
   Oudere dagen behouden hun bestaande Klassiek/Kleur-keuze, zodat reeds gemaakte archiefpuzzels niet veranderen. */
const NONORANDOMVANAF="2026-10-23";
const nonoLegacyVariant=ds=>{const[y,m,d]=ds.split("-").map(Number),dt=new Date(y,m-1,d),w=dt.getDay();if(w>=1&&w<=5)return(w===2||w===4)?"color":"classic";const wn=Math.floor((Date.UTC(y,m-1,d)-Date.UTC(2026,0,5))/6048e5),even=((wn%2)+2)%2===0;return(w===6?even:!even)?"color":"classic"};
const nonoDayVariant=ds=>{if(ds<NONORANDOMVANAF)return nonoLegacyVariant(ds);const[y,m,d]=ds.split("-").map(Number),end=Date.UTC(y,m-1,d),start=Date.UTC(2026,9,23);let a=nonoLegacyVariant("2026-10-21"),b=nonoLegacyVariant("2026-10-22");
 for(let ms=start;ms<=end;ms+=864e5){const dt=new Date(ms),key=dt.toISOString().slice(0,10);let v=(hash("nono-day|"+key)&1)?"color":"classic";if(v===a&&v===b)v=v==="color"?"classic":"color";a=b;b=v}
 return b};

let TSHOW=lsGet("pdtime")==="1",lastT="0:00";
function setT(t){lastT=t;const e=$("#time");e.textContent=TSHOW?t:"Tijd tonen";e.classList.toggle("hid",!TSHOW);const tt=$("#tbTitle .tbtime");if(tt)tt.textContent=TSHOW?t:"tijd tonen"}
const MAX_REASONABLE_SECS=6*3600,MAX_REASONABLE_MS=MAX_REASONABLE_SECS*1000;
const playMs=()=>!S||!S.start?0:Math.max(0,(S.pauseAt||Date.now())-S.start);
const playScreenActive=()=>!!(S&&S.start&&!S.done&&!document.hidden&&!document.body.classList.contains("home")&&!document.body.classList.contains("newpick"));
function pausePlay(){if(S&&S.start&&!S.done&&!S.pauseAt)S.pauseAt=Date.now()}
function resumePlay(){if(!playScreenActive()||!S.pauseAt)return;S.start+=Date.now()-S.pauseAt;S.pauseAt=0;setT(fmt(Math.round(playMs()/1000)))}
$("#time").onclick=()=>{TSHOW=!TSHOW;lsSet("pdtime",TSHOW?"1":"0");setT(lastT)};
const isFree=r=>/^v~/.test(r.type);
function freeLoc(){try{return JSON.parse(lsGet("pdfree")||"[]")}catch(e){return[]}}
/* Gemaakte puzzels bewaren (de laatste 16), zodat terugkomen op een puzzel meteen gaat. GV ophogen als een generator verandert. */
const GV="g17";
/* Kleurnonogram: gemengde kleuren voor nieuwe vrije puzzels (seed "q…") en voor dagpuzzels vanaf 24 oktober 2026. Oudere puzzels blijven precies hetzelfde. */
const nonoMixOn=seed=>{seed=String(seed);if(seed[0]==="q")return true;const m=seed.match(/^nono(\d{4}-\d{2}-\d{2})/);return!!m&&m[1]>="2026-10-24"};
/* Oude dagpuzzels en lopende vrije Murdoku's behouden hun generator en bord. */
function murVersion(seed,saved){if(saved&&saved.seed===seed&&["m4","m5","m6",MGV].includes(saved.mv))return saved.mv;const day=String(seed).match(/^mur(\d{4}-\d{2}-\d{2})/);return day?(day[1]<"2026-10-24"?"m4":day[1]<MUR6FROM?"m5":day[1]<MUR7FROM?"m6":MGV):MGV}
/* Nieuwe Moeilijk-Binair vanaf 24 oktober; eerdere borden en vrije voortgang blijven gelijk. */
function binVersion(seed,saved){if(saved&&saved.seed===seed)return saved.bv||"b1";const day=String(seed).match(/^bin(\d{4}-\d{2}-\d{2})/);return day?(day[1]<"2026-10-24"?"b1":BGV):BGV}
/* Pittige Hexcells: nieuwe selectie vanaf 24 oktober, oudere borden behouden. */
function hexVersion(seed,saved){if(saved&&saved.seed===seed)return saved.hv||"h1";const day=String(seed).match(/^hex(\d{4}-\d{2}-\d{2})/);return day?(day[1]<"2026-10-24"?"h1":HGV):HGV}
function genCached(type,seed,lv,hard,nv,mv,bv,hv){const cmix=type==="nono"&&nv==="color"&&nonoMixOn(seed),vk=(type==="nono"&&nv==="color"?"|color"+(cmix?"|m2":""):"")+(type==="mur"?"|cast"+hash(murCastSig()).toString(36):"");const k=GV+(type==="mur"?(mv||MGV):type==="bin"?(bv==="b1"?"":BGV):type==="hex"?(hv==="h1"?"":HGV):type==="plus"?PGV:"")+"|"+type+"|"+seed+"|"+lv+(hard?"|w":"")+vk;let all={};try{all=JSON.parse(lsGet("pdgen")||"{}")}catch(e){all={}}
 if(all[k])try{return JSON.parse(all[k])}catch(e){}
 const p=type==="nono"&&nv==="color"?genColorNono(rng(hash(seed+"|color")),lv,!!hard,cmix):type==="mur"?genMur(rng(hash(seed)),lv,!!hard,mv!=="m4",mv==="m6"||mv==="m7",mv==="m7"):type==="bin"?genBin(rng(hash(seed)),lv,!!hard,bv!=="b1"):type==="hex"?genHex(rng(hash(seed)),lv,!!hard,hv!=="h1"):GEN[type](rng(hash(seed)),lv,!!hard);try{all[k]=JSON.stringify(p);const ks=Object.keys(all);for(const x of ks.slice(0,Math.max(0,ks.length-16)))delete all[x];lsSet("pdgen",JSON.stringify(all))}catch(e){}
 return p}
/* Weekend (zaterdag en zondag): de dagpuzzel is wat pittiger. Het archief: dagpuzzels van de afgelopen week alsnog doen. */
const isWk=ds=>{const[y,m,d]=ds.split("-").map(Number),w=new Date(y,m-1,d).getDay();return w===0||w===6};
/* Willekeurig puzzelen: na elke vrije puzzel komt een andere, willekeurige soort. Stopt zodra je zelf een dagpuzzel kiest. */
let RANDOM=false;const rndType=not=>{const L=Object.keys(TYPES).filter(t=>t!==not);return L[Math.floor(Math.random()*L.length)]};
const rndLevel=t=>{const L=LVN[t]||[2];return L[Math.floor(Math.random()*L.length)]};
const randomPick=not=>UX.chooseRandom(not);
function startRandomPick(p,confirmed){if(!p||!TYPES[p.t])return;pauseAndPersistActive(true);const old=latestFreeProgress(p.t,p.t==="nono"?p.nv:undefined);if(old&&!confirmed){UX.dialog("Je hebt nog een vrije "+FREE_NAME(p.t,p.nv),(card,close)=>{UX.text(card,"Deze puzzel is "+(old.e.pc||0)+"% ingevuld. Kies of je verdergaat of de puzzel vervangt.");for(const [label,action,cls]of [["Verder puzzelen",()=>resumeProgress(old.k),"uxmain"],["Vervangen",()=>startRandomPick(p,true),"uxsoft"]]){const button=document.createElement("button");button.className=cls;button.textContent=label;button.onclick=()=>{close();action()};card.append(button)}});return}if(old)clearFreeProgressType(p.t,null,p.t==="nono"?p.nv:null);RANDOM=true;const had=Object.prototype.hasOwnProperty.call(LV,p.t),oldL=LV[p.t],oldNv=nonoVariant;if(LVN[p.t])LV[p.t]=p.l;if(p.t==="nono")nonoVariant=p.nv;const m=$("#npm");if(m)m.hidden=true;document.body.classList.remove("home","newpick");load(p.t,true,true,undefined,true);if(LVN[p.t]){if(had)LV[p.t]=oldL;else delete LV[p.t];lsSet("pdlvl",JSON.stringify(LV))}if(p.t==="nono"){nonoVariant=oldNv;lsSet("pdnvar",oldNv)}}
function startRandomFree(not){startRandomPick(randomPick(not||""))}
const MAX_OPEN_DAILY=50;
const MAX_DAY_PROGRESS=50;
function dailyResumeMeta(type,date,key){const e=key&&progAll()[key],m=e&&progressMeta(key,e);return m&&!m.practice&&m.type===type&&m.date===date&&[1,2,3,4,5,6].includes(m.lvl)?m:null}
function dayProgressLimitReached(type,date,key){
 const dd=date||dstr(),m=dailyResumeMeta(type,dd,key),lvl=m?m.lvl:dagLv(type,dd),sf=sfx(lvl),targetKey="d:"+dd+":"+type+sf;
 return !progAll()[targetKey]&&progressList({practice:false}).length>=MAX_DAY_PROGRESS
}
function load(type,practice,fresh,date,skipPersist,resumeKey){const resumedDaily=!practice&&!fresh?dailyResumeMeta(type,date||dstr(),resumeKey):null;if(!practice&&dayProgressLimitReached(type,date,resumedDaily?.k)){UX.dialog("Veel dagpuzzels open",(card,close)=>{UX.text(card,"Je hebt 50 onafgemaakte dagpuzzels opgeslagen. Rond er eerst één af of wis er één voordat je een nieuwe dagpuzzel begint.");const ok=document.createElement("button");ok.className="uxmain";ok.textContent="Begrepen";ok.onclick=close;card.append(ok)});return}const targetDate=!practice&&date?date:dstr(),targetKey=!practice?"d:"+targetDate+":"+type+sfx(resumedDaily?resumedDaily.lvl:dagLv(type,targetDate)):"";if(!practice&&targetKey&&!progAll()[targetKey]&&!myDone(targetDate,type)&&progressList({practice:false}).length>=MAX_OPEN_DAILY){UX.dialog("Veel dagpuzzels open",(card,close)=>{UX.text(card,"Je hebt 50 onafgemaakte dagpuzzels bewaard. Rond er eerst één af of wis er één bij Verder puzzelen voordat je een nieuwe dagpuzzel begint.");const ok=document.createElement("button");ok.className="uxmain";ok.textContent="Begrepen";ok.onclick=close;card.append(ok)});return}if($("#checkfeedback"))$("#checkfeedback").textContent="";clearHomeSkinAccent();document.documentElement.classList.remove("pagefit");document.body.classList.remove("pagefit");try{if(!skipPersist)pauseAndPersistActive(true)}catch(e){console.warn("Vorige puzzel opslaan mislukt; nieuwe puzzel wordt toch geopend",e)}if(!practice)RANDOM=false;if(NIEUW&&HOMEREADY){if(document.body.classList.contains("home")||document.body.classList.contains("newpick"))window.scrollTo(0,0);document.body.classList.remove("home","newpick");const np=$("#npm");if(np)np.hidden=true}
 const dd=!practice&&date?date:dstr(),id=++loadId,lvl0=practice?lvOf(type):(resumedDaily?resumedDaily.lvl:dagLv(type,dd)),sf0=sfx(lvl0);lsSet("pdtab",type);{const fn=$("#fin");if(fn)fn.hidden=true}potlood=false;S={nt:{},type,practice,date:dd,hard:!practice&&isWk(dd)&&!dagVast(dd),arch:dd!==dstr(),start:0,done:false,secs:0,sel:-1,id,hist:[],redo:[],pen:0,mist:0,hints:0,flash:-1,hl:-1,lvl:lvl0,sf:sf0,nv:type==="nono"?(practice?nonoVariant:(resumedDaily?nonoMetaVariant(resumedDaily):nonoDayVariant(dd))):"classic"};hideHint();ub();$("#next").classList.remove("pulse");
 const pk0=progKey(type,practice,S.date,sf0),sv0=fresh?null:progAll()[pk0];if(fresh)progDel(pk0);
 document.body.dataset.t=type;pageIn($("#stage"));document.querySelectorAll("#tabs button").forEach(b=>{b.classList.toggle("on",b.dataset.t===type);if(PHONE&&b.dataset.t===type)try{b.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}catch(e){}});updateArchiveVisibility();{const nb=$("#next");if(nb.closest("#more"))nb.innerHTML='<span class="ic"><svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg></span><span>Nieuwe puzzel</span>';else nb.textContent=PHONE?"Nieuwe puzzel":"Nieuwe puzzel ➜"}if(PHONE)$("#next").style.display="";$("#next").title="Nieuwe puzzel";
 $("#help").textContent=helpOf(type);$("#grid").innerHTML="";$("#m24").innerHTML="";$("#mur").innerHTML="";$("#hexsvg").innerHTML="";$("#pad").style.display="none";$("#m24").style.display="none";
 $("#msg").textContent="Puzzel maken...";setT("0:00");$("#grid").classList.remove("nfin");
 setTimeout(()=>{if(id!==loadId)return;
  const seed=practice?(sv0&&sv0.seed?sv0.seed:"q"+Math.random()):type+S.date+sf0,mv=type==="mur"?murVersion(seed,sv0):null,bv=type==="bin"?binVersion(seed,sv0):null,hv=type==="hex"?hexVersion(seed,sv0):null,ck=type+seed+(type==="nono"?"|"+S.nv:"")+(mv?"|"+mv:"")+(bv?"|"+bv:"")+(hv?"|"+hv:"");S.seed=seed;if(mv)S.mv=mv;if(bv)S.bv=bv;if(hv)S.hv=hv;
  const p=cache[ck+(S.hard?"|w":"")]||(cache[ck+(S.hard?"|w":"")]=genCached(type,seed,lvl0,S.hard,S.nv,mv,bv,hv));S.p=p;if(type==="star")STK=p.K||2;
  const N=p.N||0;
  if(type==="bin")S.cur=p.giv.slice();else if(type==="kak")S.cur=Array(p.W*p.H).fill(0);else if(type==="m24"){S.r=0;setRound()}else if(type==="hex"){S.hx={rev:new Set([...p.rev0,...(p.zs||[])])};S.cs={}}else if(type==="mur"){S.cur=Array(N*N).fill(-1);S.ms=0;S.mxm=false;S.str=new Set();S.sstr=new Set()}else if(type==="plus"){S.cur=Array(p.W*p.H).fill(0);S.str=new Set()}else S.cur=Array(type==="nono"||type==="plus"?p.W*p.H:N*N).fill(0);
  const key=S.date+type+sf0;
  if(!practice&&localDone(key)){S.done=true;S.secs=store[key];
   if(type==="bin")S.cur=p.sol.slice();else if(type==="star")S.cur=p.sol.map(v=>v?2:0);else if(type==="nono")S.cur=p.sol.slice();else if(type==="kak")S.cur=p.sol.slice();else if(type==="hex")p.sol.forEach((v,i)=>S.hx.rev.add(i));else if(type==="plus")S.cur=p.sol.map(v=>v?1:2);else if(type==="mur")S.cur=solCur(p)}
  if(!S.done&&sv0&&sv0.seed===seed&&((type!=="hex"&&type!=="plus"&&type!=="nono")||sv0.gv===GV)&&(type!=="hex"||(sv0.hv||"h1")===S.hv)&&(type!=="bin"||(sv0.bv||"b1")===S.bv)&&(type!=="mur"||sv0.mv===S.mv)&&(type!=="plus"||sv0.pv===PGV)){try{
   if(sv0.cur&&S.cur&&sv0.cur.length===S.cur.length)S.cur=sv0.cur.slice();
   if(sv0.rev&&S.hx)S.hx.rev=new Set(sv0.rev);if(sv0.cs&&S.hx)S.cs=sv0.cs;
   if(type==="m24"&&sv0.r){S.r=sv0.r;setRound()}
   if(sv0.str&&S.str)S.str=new Set(sv0.str);if(sv0.sstr&&S.str)S.sstr=new Set(sv0.sstr);if(sv0.nt)S.nt=Object.assign({},sv0.nt);if(type!=="m24"){S.hist=Array.isArray(sv0.hist)?sv0.hist.slice(-60):[];S.redo=Array.isArray(sv0.redo)?sv0.redo.slice(-30):[]}S.pen=0;S.mist=sv0.mist||0;S.hints=sv0.hints||0;restoreHintUsage(sv0);S._saveAt=sv0.at||0;{const oldEl=+sv0.el||0,safeEl=oldEl>=0&&oldEl<=MAX_REASONABLE_MS?oldEl:0;S.start=Date.now()-safeEl}S.pauseAt=0;S.resumed=true}catch(e){}}
  $("#msg").textContent=S.done?(S.arch?"Al klaar in ":"Vandaag al klaar in ")+fmt(S.secs):(!practice&&type===featOf(S.date))?(PHONE?"Van de dag":"Puzzel van de dag"+(S.hard?" · weekend":"")):S.arch?"Dagpuzzel van "+dnl(S.date)+(S.hard?" · weekend":""):S.hard?"Weekendpuzzel: wat pittiger":"";setT(S.resumed?fmt(Math.round(playMs()/1000)):fmt(S.secs));
  try{updTabs()}catch(e){}render();ub();window.dispatchEvent(new CustomEvent("pdpuzzleloaded",{detail:{type,practice:!!practice,date:S.date}}));setTimeout(()=>pingOnline(true),0)},30)}

const LANDQ=matchMedia("(orientation:landscape) and (min-aspect-ratio:23/20)");
const availBot=()=>{const b=$("#pbot");if(b&&!PHONE&&document.body.classList.contains("tablet")&&(document.body.classList.contains("layout-rail")||LANDQ.matches)&&!window.LAYOUT_BOTTOM)return innerHeight+(window.scrollY||0)-14-HINTPAD;return b?b.getBoundingClientRect().top+(window.scrollY||0)-(PHONE?8:18)-HINTPAD:innerHeight-14};
function sizeCs(cols,rows,extraH){const key=cols+"|"+rows+"|"+(extraH||0);if(S&&S._csFit&&S._csFit.key===key){CS=S._csFit.v;document.documentElement.style.setProperty("--cs",CS+"px");return}const top=$("#grid").getBoundingClientRect().top+(window.scrollY||0);CS=Math.max(24,Math.min(window.LAYOUT_ORIGINAL?96:S.type==="plus"?(PHONE?96:innerWidth>2000?(S.p.W>=7?88:72):S.p.W>=7?96:S.p.W===6?88:80):innerWidth>2000?(S.type==="nono"?56:72):96,Math.floor((availBot()-top-(extraH||0)-(PHONE?0:22))/rows),Math.floor(($("#stage").clientWidth-6)/cols)));if(S)S._csFit={key,v:CS};document.documentElement.style.setProperty("--cs",CS+"px")}
function popEl(d){d.classList.remove("pop");void d.offsetWidth;d.classList.add("pop")}
function celebrate(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const cv=document.createElement("canvas");cv.className="cf";cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);const x=cv.getContext("2d"),cols=["#7a52d6","#f2a000","#12b5a2","#ee5d7a","#2b9be6","#3cb958"],ps=[];
 for(let i=0;i<140;i++){const a=-Math.PI/2+(Math.random()-.5)*1.6,v=9+Math.random()*11;ps.push({x:innerWidth/2,y:innerHeight*.45,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:4+Math.random()*5,c:cols[i%6],rot:Math.random()*6,vr:(Math.random()-.5)*.4})}
 const t0=performance.now();(function f(t){const k=t-t0;x.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.vy+=.32;p.vx*=.992;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.globalAlpha=Math.max(0,1-k/2600);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});
  if(k<2600)requestAnimationFrame(f);else cv.remove()})(t0)}
/* Bij puzzels met twee standen moet een tik naast het veld meteen tellen, ook met de Pencil. Dan zeggen we tegen de browser
   dat aanrakingen op de pagina geen scrollen of zoomen zijn (net als in het Hexcells-veld). Alleen als de pagina niet hoeft te scrollen. */
function tapMode(){const de=document.documentElement,on=["bin","star","nono","plus","hex","mur"].includes(S.type);de.classList.remove("tap");if(document.body.classList.contains("home"))return;if(on&&(PHONE||(de.scrollHeight<=innerHeight+60&&de.scrollWidth<=innerWidth+20)))de.classList.add("tap")}
addEventListener("resize",()=>{setTimeout(tapMode,60);setTimeout(fitHomePage,80)});
function render(){render0();paintNotes();updateAutoCross();if(NIEUW)updTop();UX.board()}
function render0(){const t=S.type;ub();setTimeout(tapMode,0);if(!S.p)return;
 const pk=S.id+t,prev=S.pk===pk?[...document.querySelectorAll("#grid .c")].map(d=>d.classList.contains("gx")?"":d.textContent):null;S.pk=pk;
 $("#hexw").style.display=t==="hex"?"flex":"none";
 $("#mur").style.display=t==="mur"?"flex":"none";
 if(t==="mur"){$("#grid").style.display="none";$("#m24").style.display="none";$("#pad").style.display="none";$("#hexw").style.display="none";rMur();return}
 if(t==="hex"){$("#grid").style.display="none";$("#m24").style.display="none";$("#pad").style.display="none";rHex();return}
 if(t==="m24"){$("#grid").style.display="none";$("#pad").style.display="none";$("#m24").style.display="block";rM24();return}
 $("#grid").style.display="grid";$("#m24").style.display="none";$("#grid").innerHTML="";
 if(t==="kak")rKak();else if(t==="plus")rPlus();else rGrid();
 if(prev){const now=[...document.querySelectorAll("#grid .c")];if(now.length===prev.length)now.forEach((d,i)=>{if(!d.classList.contains("gx")&&d.textContent!==prev[i]&&!d.classList.contains("kb"))popEl(d)})}}

function rGrid(){const{type,p}=S,N=type==="bin"||type==="nono"?p.W:p.N,M=type==="bin"||type==="nono"?p.H:N,g=$("#grid"),nono=type==="nono";S.cells=[];S.rowc=[];S.colc=[];if(type==="star"&&!S.pal)S.pal=colorPerm(p);g.style.touchAction=type==="star"||type==="bin"||nono?"none":"";g.onpointerdown=type==="star"?starDown:type==="bin"?binDown:nono?nonoDown:null;g.onpointermove=type==="star"?starMove:type==="bin"?binMove:nono?nonoMove:null;
 let exW=nono?(p.color?4:3):type==="bin"?2:0,exH=exW;
 if(PHONE&&nono){if(p.color){exW=.8+Math.max(...p.rc.map(c=>Math.max(1,c.length)))*.55;exH=.8+Math.max(...p.cc.map(c=>Math.max(1,c.length)))*.52}else{exW=.45+Math.max(...p.rc.map(c=>(c.length?c:[0]).join(" ").length))*.24;exH=.45+Math.max(...p.cc.map(c=>Math.max(1,c.length)))*.42}}
 else if(type==="bin"){exW=PHONE?1.05:1.3;exH=exW}
 sizeCs(N+exW,M+exH);
 g.style.gridTemplateColumns=(nono||type==="bin"?"auto ":"")+`repeat(${N},${CS}px)`;
 if(nono){const corner=document.createElement("div");corner.className="nsize";corner.textContent=p.W+"×"+p.H;corner.setAttribute("aria-label","Bordformaat "+p.W+" bij "+p.H);g.append(corner);p.cc.forEach((cl,ci)=>{const d=document.createElement("div");d.className="k";d.dataset.ln="c"+ci;if(p.color)d.innerHTML='<div class="ncv col">'+(cl.length?cl.map(q=>'<span class="ncl c'+q.c+'">'+q.n+"</span>").join(""):'<span class="mut">0</span>')+"</div>";else d.innerHTML="<div>"+(cl.length?cl:[0]).map(v=>"<span>"+v+"</span>").join("\n")+"</div>";g.append(d)})}
 const dark=isDark();
 for(let i=0;i<N*M;i++){
  if(type==="bin"&&i%N===0){const k=mkCnt();S.rowc[i/N|0]=k;g.append(k)}
  if(nono&&i%N===0){const d=document.createElement("div");d.className="k r";d.dataset.ln="r"+(i/N|0);const cl=p.rc[i/N|0];if(p.color)d.innerHTML='<div class="ncv">'+(cl.length?cl.map(q=>'<span class="ncl c'+q.c+'">'+q.n+"</span>").join(""):'<span class="mut">0</span>')+"</div>";else d.innerHTML="<div>"+(cl.length?cl:[0]).map(v=>"<span>"+v+"</span>").join("\u2002")+"</div>";g.append(d)}
  const d=document.createElement("div"),v=S.cur[i];d.className="c";
  if(type==="bin"){if(p.giv[i]>=0)d.classList.add("g");binSym(d,v)}
  else if(type==="star"){d.textContent=sym(disp(i));d.style.background=`hsl(${HUES[S.pal[p.reg[i]]]},${dark?"30%,40%":"48%,86%"})`;
   d.style.border="0";
   if(S.hint){if(S.hint.cells.includes(i))d.classList.add("ht");else if(S.hint.why.includes(i))d.classList.add("hr");if(S.hint.ghost&&S.hint.ghost.includes(i)&&!disp(i)){d.classList.add("gx");d.textContent="✕"}}}
  else{if(nono&&p.color){if(v>0)d.classList.add("nc"+v);d.textContent=v===-1?"✕":""}else{if(v===1)d.classList.add("f");d.textContent=v===2?"✕":""}d.style.color="var(--mut)";if(nono&&S.hint){if(S.hint.cells.includes(i))d.classList.add("ht");else if(S.hint.why.includes(i))d.classList.add("hr")}}
  if(type==="star"||type==="bin"||nono){d.dataset.i=i;S.cells[i]=d}else d.onclick=()=>tap(i);g.append(d)}
 if(nono){for(let k=0;k<Math.max(N,M);k++)nonoClue(Math.min(k,M-1)*N+Math.min(k,N-1))}
 if(type==="star"){drawStarLines(g,p,CS);paintAll()}
 if(type==="bin"){const cr=document.createElement("div");cr.className="corner";cr.innerHTML=`<b>${p.W/2}</b><i>${p.H/2}</i>`;g.append(cr);for(let c=0;c<N;c++){const k=mkCnt();S.colc[c]=k;g.append(k)}paintBin()}}

/* Eén lijn per gedeelde rand. */
function drawStarLines(g,p,cs){const N=p.N,size=N*cs,ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 svg.classList.add("star-lines");svg.setAttribute("viewBox",`0 0 ${size} ${size}`);svg.setAttribute("aria-hidden","true");
 let thin="",regions="";
 for(let k=1;k<N;k++){const x=k*cs;thin+=`M${x} 0V${size}M0 ${x}H${size}`;
  for(let j=0;j<N;j++){const a=j*cs,b=(j+1)*cs;
   if(p.reg[j*N+k-1]!==p.reg[j*N+k])regions+=`M${x} ${a}V${b}`;
   if(p.reg[(k-1)*N+j]!==p.reg[k*N+j])regions+=`M${a} ${x}H${b}`}}
 const path=(d,color,width)=>{const el=document.createElementNS(ns,"path");el.setAttribute("d",d);el.setAttribute("fill","none");el.setAttribute("stroke",color);el.setAttribute("stroke-width",width);el.setAttribute("stroke-linecap","square");svg.append(el)};
 path(thin,"var(--line)",2);path(regions,"var(--fg)",4);
 /* Geen eigen buitenrand: de gekleurde rand om het bord (zoals bij alle puzzels) is de buitenkant. */
 g.append(svg)}

/* ---- Binair: slepen over rijen/kolommen = controleren op gelijke lijnen (vult niets in) ---- */
const SX='<svg viewBox="0 0 24 24"><path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5" stroke="var(--fg)" stroke-width="1.7" stroke-linecap="round" fill="none"/></svg>',SO='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.3" stroke="var(--one)" stroke-width="2" fill="none"/></svg>';
function binSym(d,v){const nv=v<0?"":""+v;if(d.dataset.v===nv)return false;d.dataset.v=nv;d.innerHTML=v===0?SX:v===1?SO:"";return true}
function mkCnt(){const d=document.createElement("div");d.className="cnt";const a=document.createElement("span"),b=document.createElement("span");b.className="one";d.append(a,b);d.a=a;d.b=b;return d}
function setCnt(k,z,o,h){k.a.textContent=z;k.b.textContent=o;k.a.className=z===h?"full":z>h?"over":"";k.b.className="one"+(o===h?" full":o>h?" over":"")}
function paintBin(){const W=S.p.W,H=S.p.H,rd=S.rd||[],cd=S.cd||[],pk=S.pick;S.pb=S.cells.length>0&&S.pbk===S.id;S.pbk=S.id;
 for(let r=0;r<H;r++){let z=0,o=0;for(let c=0;c<W;c++){const a=S.cur[r*W+c];if(a===0)z++;else if(a===1)o++}if(S.rowc[r])setCnt(S.rowc[r],z,o,W/2)}
 for(let c=0;c<W;c++){let z=0,o=0;for(let r=0;r<H;r++){const a=S.cur[r*W+c];if(a===0)z++;else if(a===1)o++}if(S.colc[c])setCnt(S.colc[c],z,o,H/2)}
 S.cells.forEach((d,i)=>{if(!d)return;const v=S.cur[i],r=i/W|0,c=i%W;if(binSym(d,v)&&S.pb)popEl(d);
  const gi=rd[r]>=0?rd[r]:cd[c]>=0?cd[c]:-1;for(let k=0;k<5;k++)d.classList.toggle("dg"+k,gi>=0&&gi%5===k);const h=S.hint;d.classList.toggle("ht",!!(h&&h.cells.includes(i)));d.classList.toggle("hr",!!(h&&!h.cells.includes(i)&&h.why.includes(i)));
  d.classList.toggle("pick",!!(pk&&(pk.t==="r"?r===pk.at:c===pk.at)))})}
function binCompare(){const W=S.p.W,H=S.p.H,pk=S.pick,rows=pk.t==="r",n=rows?H:W,lines=[];
 for(let x=0;x<n;x++){const l=[];if(rows)for(let c=0;c<W;c++)l.push(S.cur[x*W+c]);else for(let r=0;r<H;r++)l.push(S.cur[r*W+x]);lines.push(l)}
 /* Dubbele-lijnhint: precies één lijn is af en de andere heeft exact twee lege vakjes.
    Als alle al ingevulde vakjes overeenkomen, mag de onvolledige lijn niet hetzelfde eindigen; juist dan helpt de uniekheidsregel. */
 const dupHint=(a,b)=>{
  const af=a.every(v=>v>=0),bf=b.every(v=>v>=0);if(af===bf)return false;
  const inc=af?b:a;if(inc.reduce((n,v)=>n+(v<0),0)!==2)return false;
  for(let k=0;k<a.length;k++)if(a[k]>=0&&b[k]>=0&&a[k]!==b[k])return false;
  return true};
 const at=pk.at,vis=Array(n).fill(-1);
 for(let x=0;x<n;x++)if(x!==at&&dupHint(lines[at],lines[x])){vis[x]=0;vis[at]=0}
 S.rd=rows?vis:null;S.cd=rows?null:vis}
let drag2=null,binLastTap={t:0,i:-1,h:0,note:false};
let G2=null;
function binCell(x,y){const g=G2;if(!g)return -1;const c=Math.floor((x-g.x)/g.cs),r=Math.floor((y-g.y)/g.cs);return c<0||r<0||c>=g.W||r>=g.H?-1:r*g.W+c}
/* Terwijl de Pencil het scherm raakt, tellen aanrakingen van hand of duim op het speelveld niet mee. */
let penAct=null,penActTimer=0;
const refreshPenAct=e=>{if(e.pointerType!=="pen")return;clearTimeout(penActTimer);penAct={id:e.pointerId,t:performance.now()};penActTimer=setTimeout(()=>{if(penAct&&penAct.id===e.pointerId)penAct=null},900)};
addEventListener("pointerdown",refreshPenAct,true);
addEventListener("pointermove",e=>{if(e.pointerType==="pen"&&penAct&&penAct.id===e.pointerId)refreshPenAct(e)},true);
addEventListener("pointerdown",e=>{if(e.pointerType==="pen")return;if(penAct&&performance.now()-penAct.t<900&&e.target.closest&&e.target.closest("#grid,#hexsvg,#mgrid")){if(window.PDPERF)PDPERF.note("TIK GENEGEERD door Pencil-onderdrukking",e.pointerType+", pen "+Math.round(performance.now()-penAct.t)+" ms geleden");e.stopPropagation();e.preventDefault()}},true);
const penUp=e=>{if(e.pointerType==="pen"&&penAct&&penAct.id===e.pointerId){penAct=null;clearTimeout(penActTimer);penActTimer=0}};addEventListener("pointerup",penUp,true);addEventListener("pointercancel",penUp,true);
/* Gedeelde vakjes-geometrie: rekent met offsetLeft/offsetTop, dus een vakje dat net 'popt' (vergroot) verschuift de raakzone niet. */
function gridGeo(W){const g=$("#grid"),gr=g.getBoundingClientRect(),a=S.cells[0],b=S.cells[1]||a,d=S.cells[W]||a,relative=a.offsetParent===g;
 return{x:gr.left+a.offsetLeft-(relative?0:g.offsetLeft),y:gr.top+a.offsetTop-(relative?0:g.offsetTop),pw:(b.offsetLeft-a.offsetLeft)||a.offsetWidth,ph:(d.offsetTop-a.offsetTop)||a.offsetHeight}}
function gridHit(G,x,y,W,H){if(!G)return -1;const c=Math.floor((x-G.x)/G.pw),r=Math.floor((y-G.y)/G.ph);return c<0||r<0||c>=W||r>=H?-1:r*W+c}
/* Binair: dubbelklik/dubbeltik is één logische zet. Ongedaan verwijdert dus ○ in één stap, ook bij potloodnotities. */
function binDown(e){const mb=mouseLR(e);if(S.done||S.type!=="bin"||e._closed||mb==="")return;if(drag2&&drag2.pid!==e.pointerId)binEnd();
 const g=gridGeo(S.p.W);G2={x:g.x,y:g.y,cs:g.pw,W:S.p.W,H:S.p.H};
 /* Op de tellers naast het veld drukken/slepen: die rij (of kolom) vergelijken met de andere, zonder iets in te vullen. */
 const k=e.target.closest&&e.target.closest(".cnt");
 if(k){if(mb==="r")return;const ri=S.rowc.indexOf(k),ci=S.colc.indexOf(k);if(ri<0&&ci<0)return;e.preventDefault();invalidateHint();
  drag2={line:ri>=0?"r":"c",pid:e.pointerId,moved:true};try{$("#grid").setPointerCapture(e.pointerId)}catch(x){}
  S.pick={t:drag2.line,at:ri>=0?ri:ci};binCompare();paintBin();return}
 const i=binCell(e.clientX,e.clientY);if(i<0)return;
 e.preventDefault();if(!S.start&&S.p.giv[i]<0)S.start=Date.now();invalidateHint();
 const N=S.p.W,r=i/N|0,c=i%N,dbl=mb!=="r"&&binLastTap.i===i&&binLastTap.note===!!potlood&&binLastTap.id===S.id&&binLastTap.h===S.hist.length&&binLastTap.change===S.hist[S.hist.length-1]&&e.timeStamp-binLastTap.t<DOUBLE_TAP_MS;
 let dblBase=null;
 if(dbl&&binLastTap.h===S.hist.length&&S.hist.length){const h=S.hist[S.hist.length-1];
  if(potlood&&h&&h.note&&h.i===i){S.hist.pop();noteRaw(i,h.from);S.redo=[]}
  else if(!potlood&&Array.isArray(h)&&h.length===S.cur.length){dblBase=S.hist.pop();S.cur=dblBase.slice();S.redo=[]}}
 if(dbl)binLastTap={t:0,i:-1,h:0,note:false};else if(mb==="r")binLastTap={t:0,i:-1,h:0,note:false};
 if(potlood){
  const old=noteVal(i),editable=S.p.giv[i]<0&&S.cur[i]<0,target=(mb==="r"||dbl)?(S.inputAlt?1:2):(S.inputAlt?2:1),to=!editable?old:((mb!=="r"&&!dbl&&old>0)||old===target?0:target);
  drag2={note:true,start:i,minr:r,maxr:r,minc:c,maxc:c,moved:false,pid:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,nchanges:new Map(),mouseDirect:mb!==null,dbl};S.rd=S.cd=S.pick=null;
  noteDragWrite(drag2,i,to);return}
 begin();if(dblBase)S.gs=dblBase;drag2={start:i,minr:r,maxr:r,minc:c,maxc:c,moved:false,old:S.cur[i],applied:false,pid:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,mouseDirect:mb!==null,dbl};S.rd=S.cd=S.pick=null;
 if(S.p.giv[i]<0){const o=S.cur[i],target=(mb==="r"||dbl)?(S.inputAlt?0:1):(S.inputAlt?1:0);S.cur[i]=(mb!=="r"&&!dbl&&o>=0)||o===target?-1:target;drag2.applied=true}
 paintBin();
 if(mb===null&&!dbl)lpStart(e,()=>{if(!drag2||drag2.moved||drag2.start!==i)return;if(S.gs)S.cur=S.gs.slice();drag2=null;S.gs=null;paintBin();lpNote(i)})}
function binMove(e){if(!drag2||S.type!=="bin"||e.pointerId!==drag2.pid)return;
 if(drag2.mouseDirect)return;
 if(drag2.line){const g=G2,rows=drag2.line==="r",n=rows?g.H:g.W,x=Math.max(0,Math.min(n-1,Math.floor(rows?(e.clientY-g.y)/g.cs:(e.clientX-g.x)/g.cs)));
  if(S.pick&&S.pick.at!==x){S.pick={t:drag2.line,at:x};binCompare();paintBin()}return}if(!drag2.moved&&Math.hypot(e.clientX-drag2.x,e.clientY-drag2.y)<Math.max(14,CS*.6))return;const i=binCell(e.clientX,e.clientY);if(i<0)return;
 const N=S.p.W,r=i/N|0,c=i%N,d=drag2;
 d.minr=Math.min(d.minr,r);d.maxr=Math.max(d.maxr,r);d.minc=Math.min(d.minc,c);d.maxc=Math.max(d.maxc,c);
 if(d.maxr===d.minr&&d.maxc===d.minc)return;d.moved=true;
 if(d.note){noteDragRestore(d,d.start);paintNotes()}else if(d.applied){S.cur[d.start]=d.old;d.applied=false}
 S.pick=(d.maxr-d.minr)>=(d.maxc-d.minc)?{t:"r",a:d.minr,b:d.maxr,at:r}:{t:"c",a:d.minc,b:d.maxc,at:c};
 binCompare();paintBin()}
function binUp(e){if(!drag2||(e&&e.pointerId!==drag2.pid))return;const d=drag2,acted=d.note?[...(d.nchanges||new Map()).values()].some(c=>c.from!==c.to):!!d.applied,remember=!d.line&&!d.moved&&!d.dbl&&acted&&e&&e.button!==2;binEnd();if(remember)binLastTap={t:e.timeStamp,i:d.start,h:S.hist.length,note:!!d.note,id:S.id,change:S.hist[S.hist.length-1]};else if(d.dbl)binLastTap={t:0,i:-1,h:0,note:false}}
function binEnd(){const d=drag2;drag2=null;if(S.type!=="bin")return;
 if(d.note){if(d.moved){S.pick=null;paintBin();noteFinish(d,false);return}noteFinish(d,false);return}
 if(d.moved){S.gs=null;S.pick=null;paintBin();return}
 commit();check()}
$("#grid").addEventListener("touchstart",e=>{if(["bin","star","nono","plus"].includes(S.type))e.preventDefault()},{passive:false});
/* Murdoku: net als bij de andere puzzels iOS niet laten wachten op een mogelijk gebaar, zodat snelle (Pencil-)tikken allemaal meetellen.
   Op het bord, de namen en de knoppen altijd; in de lijst met kaartjes alleen voor de Pencil (met je vinger kun je die lijst dan nog scrollen). */
$("#mur").addEventListener("touchstart",e=>{const t=e.target;if(!t.closest)return;if(t.closest("#mgrid,#mpal,#macc button"))e.preventDefault();else if(t.closest("#mclues li")&&isStylus(e))e.preventDefault()},{passive:false});
addEventListener("pointerup",binUp);addEventListener("pointercancel",binUp);

/* ---- Star Battle: slepen ---- */
let drag=null,starLastTap={t:0,i:-1,h:0,note:false};
const sym=v=>v===2?"★":v===1?"✕":"";
function adjStar(i){const N=S.p.N,r=i/N|0,c=i%N;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&S.cur[rr*N+cc]===2)return true}return false}
const disp=i=>S.cur[i]===2?2:(S.cur[i]===1||(autoCrossOn()&&adjStar(i)))?1:0;
/* Te veel sterren in een rij, kolom of gebied, of sterren die elkaar raken: al die sterren rood. */
function starBadSet(){const N=S.p.N,K=STK,bad=new Set(),rows={},cols={},regs={};
 S.cur.forEach((v,i)=>{if(v!==2)return;const r=i/N|0,c=i%N;(rows[r]=rows[r]||[]).push(i);(cols[c]=cols[c]||[]).push(i);(regs[S.p.reg[i]]=regs[S.p.reg[i]]||[]).push(i);
  for(const j of[i+1,i+N-1,i+N,i+N+1]){if(j<N*N&&S.cur[j]===2&&Math.abs(j%N-c)<=1){bad.add(i);bad.add(j)}}});
 for(const g of[rows,cols,regs])for(const k in g)if(g[k].length>K)g[k].forEach(i=>bad.add(i));return bad}
function paintAll(){const bad=starBadSet();S.cells.forEach((d,i)=>{if(d){d.textContent=sym(disp(i));d.classList.toggle("sv",S.cur[i]===2);d.classList.toggle("sbad",bad.has(i))}});paintNotes()}
function setCell(i,v){S.cur[i]=v;paintAll()}
function applyDrag(i){if(drag.mode==="add"){if(disp(i)===0)setCell(i,1)}else if(drag.mode==="del"){if(S.cur[i]===1)setCell(i,0)}}
function noteAdjStar(i){const N=S.p.N,r=i/N|0,c=i%N;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc,j=rr*N+cc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&noteVal(j)===2&&disp(j)===0)return true}return false}
const noteDisp=i=>noteVal(i)===2?2:(noteVal(i)===1||(autoCrossOn()&&noteAdjStar(i)))?1:0;
function applyNoteDrag(i){if(disp(i)!==0)return;if(drag.mode==="add"){if(noteDisp(i)===0)noteDragWrite(drag,i,1)}else if(drag.mode==="del"){if(noteVal(i)===1)noteDragWrite(drag,i,0)}}
function starDown(e){const mb=mouseLR(e);if(S.done||S.type!=="star"||e._closed||mb==="")return;if(drag&&drag.pid!==e.pointerId)starEnd();
 const N=S.p.N;S.sg=gridGeo(N);const i=gridHit(S.sg,e.clientX,e.clientY,N,N);if(i<0)return;
 const dbl=mb!=="r"&&starLastTap.i===i&&starLastTap.note===!!potlood&&starLastTap.id===S.id&&starLastTap.h===S.hist.length&&starLastTap.change===S.hist[S.hist.length-1]&&e.timeStamp-starLastTap.t<DOUBLE_TAP_MS;let dblBase=null;
 if(dbl&&starLastTap.h===S.hist.length&&S.hist.length){const h=S.hist[S.hist.length-1];
  if(potlood&&h&&h.note&&h.i===i){S.hist.pop();noteRaw(i,h.from);S.redo=[]}
  else if(!potlood&&Array.isArray(h)&&h.length===S.cur.length){dblBase=S.hist.pop();S.redo=[];S.cur=dblBase.slice();paintAll()}}
 if(dbl)starLastTap={t:0,i:-1,h:0,note:false};else if(mb==="r")starLastTap={t:0,i:-1,h:0,note:false};
 e.preventDefault();if(!S.start)S.start=Date.now();invalidateHint();
 if(potlood){if(disp(i)!==0)return;const raw=noteVal(i),target=(mb==="r"||dbl)?(S.inputAlt?1:2):(S.inputAlt?2:1),mode=(mb!=="r"&&!dbl&&raw>0)||raw===target?"del":"add";
  drag={note:true,directNote:true,target,pid:e.pointerId,mode,start:i,last:i,moved:false,path:[i],prev:new Map([[i,raw]]),nchanges:new Map(),dbl};
  noteDragWrite(drag,i,mode==="del"?0:target);return}
 begin();if(dblBase)S.gs=dblBase;
 const target=(mb==="r"||dbl)?(S.inputAlt?1:2):(S.inputAlt?2:1),old=S.cur[i],mode=(mb!=="r"&&!dbl&&old!==0)||old===target?"del":"add";
 drag={direct:true,target,pid:e.pointerId,mode,start:i,last:i,moved:false,path:[i],prev:new Map(),dbl};drag.prev.set(i,old);
 setCell(i,mode==="del"?0:target);
 if(mb===null&&!dbl)lpStart(e,()=>{if(!drag||drag.moved||drag.start!==i)return;if(S.gs)S.cur=S.gs.slice();drag=null;S.gs=null;paintAll();lpNote(i)})}
/* Terug naar het begin maakt de hele veeg ongedaan, inclusief het beginvakje.
   Bij opnieuw uitlopen hoort dat vakje weer bij de nieuwe veeg. */
function rewindStroke(d,j,restore){const k=d.path.indexOf(j);if(k<0)return false;
 while(d.path.length>k+1){const i=d.path.pop();if(d.prev.has(i)){restore(i,d.prev.get(i));d.prev.delete(i)}}
 if(k===0){if(d.prev.has(j)){restore(j,d.prev.get(j));d.prev.delete(j)}d.rewound=true}return true}
function starEnter(j){const d=drag;if(rewindStroke(d,j,(i,v)=>{if(d.note)noteDragWrite(d,i,v);else S.cur[i]=v})){d.note?paintNotes():paintAll();return}
 if(d.rewound){d.rewound=false;const origin=d.path[0];d.path=[];starEnter(origin)}
 d.path.push(j);if(d.note){const o=noteVal(j);if(d.directNote){if(disp(j)!==0)return;const nv=d.mode==="del"?(o===d.target?0:o):o===0?d.target:o;noteDragWrite(d,j,nv)}else applyNoteDrag(j);if(noteVal(j)!==o)d.prev.set(j,o);return}
 if(d.direct){const o=S.cur[j],nv=d.mode==="del"?(o===d.target?0:o):o===0?d.target:o;if(nv!==o){d.prev.set(j,o);S.cur[j]=nv;paintAll()}return}
 const o=S.cur[j];applyDrag(j);if(S.cur[j]!==o)d.prev.set(j,o)}
function starMove(e){if(!drag||S.type!=="star"||e.pointerId!==drag.pid)return;const N=S.p.N,i=gridHit(S.sg,e.clientX,e.clientY,N,N);if(i<0||i===drag.last)return;
 const r0=drag.last/N|0,c0=drag.last%N,r1=i/N|0,c1=i%N,n=Math.max(Math.abs(r1-r0),Math.abs(c1-c0));
 if(!drag.moved){drag.moved=true;
  // Een gewone veeg vult lege vakjes met kruisjes, ook als hij op een
  // bestaande markering begon. Alleen een losse tik wist die markering.
  if(drag.direct&&drag.target===1&&!drag.dbl){const old=drag.prev.get(drag.start);if(old>0){S.cur[drag.start]=old;drag.prev.delete(drag.start);paintAll()}drag.mode="add"}
  if(drag.directNote&&drag.target===1&&!drag.dbl){const old=drag.nchanges.get(drag.start)?.from;if(old>0)noteDragWrite(drag,drag.start,old);drag.mode="add"}
 }
 for(let k=1;k<=n;k++)starEnter(Math.round(r0+(r1-r0)*k/n)*N+Math.round(c0+(c1-c0)*k/n));
 drag.last=i}
function starUp(e){if(!drag||(e&&e.pointerId!==drag.pid))return;const d=drag,acted=d.note?[...(d.nchanges||new Map()).values()].some(c=>c.from!==c.to):d.prev&&d.prev.size>0,remember=!d.moved&&!d.dbl&&acted&&e&&e.button!==2;starEnd();if(remember)starLastTap={t:e.timeStamp,i:d.start,h:S.hist.length,note:!!d.note,id:S.id,change:S.hist[S.hist.length-1]};else if(d.dbl||d.moved)starLastTap={t:0,i:-1,h:0,note:false}}
function starEnd(){const d=drag;drag=null;if(S.type!=="star")return;if(d.note){noteFinish(d,d.moved);return}commit();check()}
addEventListener("pointerup",starUp);addEventListener("pointercancel",starUp);

const mouseLR=e=>e.pointerType==="mouse"?(e.button===0?"l":e.button===2?"r":""):null;
let nd=null,lastTap={t:0,i:-1};
function nonoAt(x,y){if(!S.cells.length)return -1;if(!S.ng)S.ng=gridGeo(S.p.W);return gridHit(S.ng,x,y,S.p.W,S.p.H)}
function nonoPaint(i,v){S.cur[i]=v;const d=S.cells[i];if(d){if(S.p.color){d.classList.remove("nc1","nc2","nc3","nc4","f");if(v>0)d.classList.add("nc"+v);d.textContent=v===-1?"✕":""}else{d.classList.toggle("f",v===1);d.textContent=v===2?"✕":""}popEl(d)}nonoClue(i)}
/* Een rij- of kolomgetal wordt lichter als de gevulde vakjes er precies bij passen. */
function nonoClue(i){if(S.type!=="nono"||!S.p)return;const W=S.p.W,H=S.p.H,r=i/W|0,c=i%W,g=$("#grid");
 const rv=[],cv=[];for(let k=0;k<W;k++)rv.push(S.cur[r*W+k]);for(let k=0;k<H;k++)cv.push(S.cur[k*W+c]);
 const a=g.querySelector('[data-ln="r'+r+'"]'),b=g.querySelector('[data-ln="c'+c+'"]');
 const upd=(el,v,cl)=>{if(!el)return;if(S.p.color){el.classList.toggle("ok",cnEq(cnClue(v.map(x=>x>0?x:0)),cl));const dn=nonoColorDone(cl,v);el.querySelectorAll(".ncl").forEach((s,k)=>s.classList.toggle("dn",!!dn[k]))}else{el.classList.toggle("ok",lc(v.map(x=>x===1?1:0)).join()===cl.join());const dn=nonoDone(cl,v);el.querySelectorAll("span").forEach((s,k)=>s.classList.toggle("dn",!!dn[k]))}};
 upd(a,rv,S.p.rc[r]);upd(b,cv,S.p.cc[c])}
/* Een los getal wordt lichtgrijs als vaststaat welk blok erbij hoort (het kan nergens anders liggen) en dat blok helemaal gevuld is.
   Bij bijvoorbeeld 1 1 1 1 met één gevuld vakje is niet duidelijk welke 1 het is: dan blijft alles zwart. */
function nonoDone(cl,v){if(!cl.length)return[];const A=nonoArr(cl,v);if(!A.cnt||A.cnt>200000)return cl.map(()=>false);return cl.map((len,k)=>A.mn[k]===A.mx[k]&&v.slice(A.mn[k],A.mn[k]+len).every(x=>x===1))}
function nonoColorDone(cl,v){if(!cl.length)return[];const A=cnLine(cl,v);if(!A.cnt||A.overflow)return cl.map(()=>false);return cl.map((q,k)=>A.mn[k]===A.mx[k]&&v.slice(A.mn[k],A.mn[k]+q.n).every(x=>x===q.c))}
function nonoEnter(j){if(rewindStroke(nd,j,nonoPaint))return;
 if(nd.rewound){nd.rewound=false;const origin=nd.path[0];nd.path=[];nonoEnter(origin)}
 nd.path.push(j);const o=S.cur[j];nonoApply(j);if(S.cur[j]!==o)nd.prev.set(j,o)}
function nonoApply(j){if(nd.mode==="add"){if(S.cur[j]===0)nonoPaint(j,nd.val)}else if(S.cur[j]===nd.val)nonoPaint(j,0)}
/* Is een rij of kolom precies volgens de getallen gevuld? Dan worden de lege vakjes daarin vanzelf kruisjes. */
function nonoAuto(changed){if(!autoCrossOn())return;const W=S.p.W,H=S.p.H,rows=new Set(),cols=new Set();changed.forEach(i=>{rows.add(i/W|0);cols.add(i%W)});
 const fix=(idx,cl)=>{const v=idx.map(i=>S.cur[i]);if(!v.includes(0))return;if(S.p.color){if(cnEq(cnClue(v.map(x=>x>0?x:0)),cl)){idx.forEach(i=>{if(S.cur[i]===0)nonoPaint(i,-1)});return}
   /* Kleur: hetzelfde principe als klassiek. Als een gekleurd blok aantoonbaar dit specifieke getal is
      en op een vaste plek ligt, kruis alleen buurvakjes die in geen enkele geldige plaatsing nog gekleurd kunnen zijn. */
   if(!cl.length)return;const A=cnLine(cl,v);if(!A.cnt||A.overflow)return;
   cl.forEach((q,k)=>{if(A.mn[k]!==A.mx[k])return;const st=A.mn[k];if(!v.slice(st,st+q.n).every(x=>x===q.c))return;
    for(const z of[st-1,st+q.n])if(z>=0&&z<idx.length&&S.cur[idx[z]]===0&&A.fix[z]===-1)nonoPaint(idx[z],-1)});
   return}
  if(lc(v.map(x=>x===1?1:0)).join()===cl.join()){idx.forEach(i=>{if(S.cur[i]===0)nonoPaint(i,2)});return}
  /* Een blok dat zeker af is (het getal wordt grijs): meteen kruisjes aan beide kanten. */
  if(!cl.length)return;const A=nonoArr(cl,v);if(!A.cnt||A.cnt>200000)return;
  cl.forEach((len,k)=>{if(A.mn[k]!==A.mx[k])return;const st=A.mn[k];if(!v.slice(st,st+len).every(x=>x===1))return;
   for(const q of[st-1,st+len])if(q>=0&&q<idx.length&&S.cur[idx[q]]===0)nonoPaint(idx[q],2)})};
 rows.forEach(r=>{const idx=[];for(let c=0;c<W;c++)idx.push(r*W+c);fix(idx,S.p.rc[r])});
 cols.forEach(c=>{const idx=[];for(let r=0;r<H;r++)idx.push(r*W+c);fix(idx,S.p.cc[c])})}
let nonoMode="f",nonoColorMode=1;
function setNonoMode(m){const ch=nonoMode!==m;lastTap={t:0,i:-1};nonoMode=m;ub();if(ch)setTimeout(flashMode,0)}
function setNonoColorMode(v){lastTap={t:0,i:-1};nonoColorMode=v;nonoMode="f";ub();setTimeout(flashMode,0)}
function nonoLine(id){const N=S.p.W,k=+id.slice(1),idx=[];for(let j=0;j<(id[0]==="r"?N:S.p.H);j++)idx.push(id[0]==="r"?k*N+j:j*N+k);
 const emp=idx.filter(i=>S.cur[i]===0);if(!emp.length)return;begin();if(!S.start)S.start=Date.now();emp.forEach(i=>nonoPaint(i,S.p.color?-1:2));commit()}
/* Nonogram: tik = de gekozen stand (vullen of kruisje), nog eens tikken = leeg. Slepen kleurt in dezelfde stand.
   Wisselen tussen vullen en kruisje: met de knoppen, of naast het veld tikken met vinger of Pencil (net als bij Hexcells). */
function nonoDown(e){const mb=mouseLR(e);if(mb===""||S.type!=="nono"||S.done||e._closed)return;e.preventDefault();if(nd&&nd.pid!==e.pointerId)nonoEnd();
 const ck=e.target.closest&&e.target.closest("[data-ln]");if(ck){if(mb==="r")return;nonoLine(ck.dataset.ln);return}
 S.ng=gridGeo(S.p.W);const i=nonoAt(e.clientX,e.clientY);if(i<0)return;e._nono=true;
 const dbl=mb!=="r"&&lastTap.i===i&&lastTap.id===S.id&&lastTap.h===S.hist.length&&lastTap.change===S.hist[S.hist.length-1]&&e.timeStamp-lastTap.t<DOUBLE_TAP_MS;if(dbl)lastTap={t:0,i:-1};else if(mb==="r")lastTap={t:0,i:-1};
 if(dbl&&S.hist&&S.hist.length){const pre=S.hist[S.hist.length-1];if(Array.isArray(pre)&&pre.length===S.cur.length){const was=S.cur.slice();S.cur=S.hist.pop().slice();S.redo=[];was.forEach((v,j)=>{if(v!==S.cur[j])nonoPaint(j,S.cur[j])});ub()}}
 if(!S.start)S.start=Date.now();invalidateHint();begin();const old=S.cur[i],cross=S.p.color?-1:2,fill=S.p.color?nonoColorMode:1,active=S.p.color?(nonoMode==="x"?cross:fill):(nonoMode==="x"?cross:fill),val=(dbl||mb==="r")?(active===cross?fill:cross):active;
 const remove=(mb!=="r"&&!dbl&&old!==0)||old===val;
 nd={i0:i,last:i,moved:false,pid:e.pointerId,path:[i],prev:new Map(),old,val:remove?old:val,mode:remove?"del":"add",dbl};
 const nv=remove?0:val;nonoPaint(i,nv);if(nv!==old)nd.prev.set(i,old)}
function nonoMove(e){if(!nd||S.type!=="nono"||e.pointerId!==nd.pid)return;const i=nonoAt(e.clientX,e.clientY);if(i<0||i===nd.last)return;const N=S.p.W;nd.moved=true;
 const r0=nd.last/N|0,c0=nd.last%N,r1=i/N|0,c1=i%N,n=Math.max(Math.abs(r1-r0),Math.abs(c1-c0));
 for(let k=1;k<=n;k++)nonoEnter(Math.round(r0+(r1-r0)*k/n)*N+Math.round(c0+(c1-c0)*k/n));
 nd.last=i}
function nonoUp(e){if(!nd||e.pointerId!==nd.pid)return;const d=nd;nonoEnd();if(!d.moved&&!d.dbl&&e&&e.button!==2)lastTap={t:e.timeStamp,i:d.i0,id:S.id,h:S.hist.length,change:S.hist[S.hist.length-1]};else if(d.dbl||d.moved)lastTap={t:0,i:-1}}
function nonoEnd(){const d=nd;nd=null;if(S.type!=="nono")return;const ch=[];if(S.gs)S.cur.forEach((v,i)=>{if(v!==S.gs[i])ch.push(i)});const filled=ch.filter(i=>S.p.color?S.cur[i]>0:S.cur[i]===1);if(filled.length)nonoAuto(filled);commit();check()}
addEventListener("pointerup",nonoUp);addEventListener("pointercancel",nonoUp);
function tap(i){if(S.done)return;const{type,p}=S;begin();
 if(type==="bin"){if(p.giv[i]>=0)return;S.cur[i]=S.cur[i]<0?0:S.cur[i]===0?1:-1}
 else S.cur[i]=(S.cur[i]+1)%3;
 commit();if(!S.start)S.start=Date.now();
 if(type==="nono"&&S.cells[i]&&S.cells[i].isConnected){const d=S.cells[i],v=S.cur[i];d.classList.toggle("f",v===1);d.textContent=v===2?"✕":"";popEl(d)}else render();
 check()}

function rKak(){const{W,H,w,hr,vr,runs}=S.p,g=$("#grid");g.style.touchAction="none";sizeCs(W,H,70);
 g.style.gridTemplateColumns=`repeat(${W},${CS}px)`;
 for(let i=0;i<W*H;i++){const d=document.createElement("div"),r=i/W|0,c=i%W;
  if(!w[i]){d.className="c kb";const hs=c+1<W&&w[i+1]?runs[hr[i+1]].sum:"",vs=r+1<H&&w[i+W]?runs[vr[i+W]].sum:"";
   if(!hs&&!vs)d.style.background="var(--line)";
   d.innerHTML=`<span class="kh">${hs}</span><span class="kv">${vs}</span>`}
  else{d.className="c"+(i===S.sel?" sel":"");d.textContent=S.cur[i]||"";d.onpointerdown=e=>{e.preventDefault();if(S.done)return;const g=$("#grid"),o=S.sel;S.sel=i;if(g.children[o])g.children[o].classList.remove("sel");d.classList.add("sel")}}
  g.append(d)}
 const pad=$("#pad");pad.style.display=S.done?"none":"flex";pad.innerHTML="";
 for(let d=1;d<=9;d++){const b=document.createElement("button");b.textContent=d;b.onpointerdown=e=>{e.preventDefault();put(d)};pad.append(b)}
 const b=document.createElement("button");b.textContent="⌫";b.onpointerdown=e=>{e.preventDefault();put(0)};pad.append(b)}
function put(d){if(S.type!=="kak"||S.done||S.sel<0)return;begin();S.cur[S.sel]=d;commit();if(!S.start)S.start=Date.now();const el=$("#grid").children[S.sel];if(el&&!el.classList.contains("kb")){el.textContent=d||"";popEl(el)}else render();check()}
addEventListener("keydown",e=>{if(S.type!=="kak"||e.target.tagName==="INPUT")return;if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==="Backspace"||e.key==="0")put(0)});

function check(){const{type,p,cur}=S;let ok;
 if(type==="bin")ok=cur.every((v,i)=>v===p.sol[i]);
 else if(type==="star"){const N=p.N,rc=Array(N).fill(0),cc=Array(N).fill(0),gc=Array(N).fill(0);let adj=false;
  cur.forEach((v,i)=>{if(v!==2)return;const r=i/N|0,c=i%N;rc[r]++;cc[c]++;gc[p.reg[i]]++;
   for(const j of[i+1,i+N,i+N-1,i+N+1]){if(j<N*N&&cur[j]===2&&Math.abs((j%N)-c)<=1&&(j/N|0)-r<=1)adj=true}});
  ok=!adj&&[...rc,...cc,...gc].every(x=>x===(p.K||2))}
 else if(type==="nono"){if(p.color)ok=cur.every((v,i)=>p.sol[i]?v===p.sol[i]:v<=0);else{const u=cur.map(v=>v===1?1:0);ok=JSON.stringify(rowsOf(u,p.W,p.H).map(lc))===JSON.stringify(p.rc)&&JSON.stringify(colsOf(u,p.W,p.H).map(lc))===JSON.stringify(p.cc)}}
 else if(type==="plus"){plusSetup();ok=S.pu.every(u=>u.cells.reduce((a,i)=>a+(cur[i]===1?p.num[i]:0),0)===u.t)}/* klaar zodra alle goede getallen omcirkeld zijn; de rest hoeft niet weggestreept */
 else if(type==="kak"){const{w,runs}=p;ok=cur.every((v,i)=>!w[i]||v>0)&&runs.every(r=>{const ds=r.cells.map(i=>cur[i]);return new Set(ds).size===ds.length&&ds.reduce((a,b)=>a+b,0)===r.sum})}
 if(ok)finish()}

function finish(){const completedOn=dstr();S.secs=Math.max(1,Math.round(playMs()/1000));S.done=true;clearOnline(true);if(S.type==="nono"){const g=$("#grid");if(g)g.classList.add("nfin")}if(S.practice)clearFreeProgressType(S.type,null,S.type==="nono"?S.nv:null);else progDel(progKey(S.type,false,S.date,S.sf));hideHint();if(S.type==="hex")S.p.sol.forEach((v,i)=>S.hx.rev.add(i));
 setT(fmt(S.secs));
 const fm=$("#msg");if(fm.classList){fm.classList.remove("warn");fm.classList.add("good")}fm.textContent=(S.practice?"Opgelost!":"Klaar!"+(TSHOW?" "+fmt(S.secs):""));if(S.practice)$("#next").classList.add("pulse");
 if(S.type!=="m24")render();
 celebrate();
 if(S.practice){const sid=String(S.seed).replace(/\W/g,"").slice(-8),row={name:$("#name").value.trim()||"Speler",group:$("#group").value.trim(),date:completedOn,type:"v~"+S.type+S.sf+"~"+sid,secs:S.secs,uid,mist:S.mist||0,hints:S.hints||0,hintSteps:hintTotals()};
  const fl=freeLoc();fl.push({date:row.date,type:row.type,secs:row.secs,group:row.group,mist:row.mist,hints:row.hints,hintSteps:row.hintSteps});lsSet("pdfree",JSON.stringify(fl.slice(-400)));
  lastRows=lastRows.filter(r=>!(r.uid===uid&&r.type===row.type));lastRows.push(row);renderStats();
  dbSave(row);setTimeout(()=>{if(S.done&&S.practice)showFinFree(S.type+S.sf)},900);return}
 {const sk=S.date+S.type+S.sf;store[sk]=S.secs;SG[sk]=$("#group").value.trim();save();saveSG();XS[sk]={mist:S.mist||0,hints:S.hints||0,hintSteps:hintTotals(),completedOn}}xsSave();
 const row=myRow(S.date,S.type+S.sf);
 lastRows=lastRows.filter(r=>!(r.uid===uid&&r.date===row.date&&r.type===row.type));lastRows.push(row);board(lastRows);
 dbSave(row).catch(()=>{$("#msg").textContent+=" (scorebord niet bereikbaar)"});
 setTimeout(()=>{if(S.done&&!S.practice)showFin(S.date,S.type+S.sf)},900)}

setInterval(()=>{if(S.start&&!S.done)setT(fmt(Math.round(playMs()/1000)))},500);

/* ---- Hints ---- */
const RN=["rode","oranje","gele","lichtgroene","zeegroene","lichtblauwe","blauwe","violette","paarse","roze"];
const HUES=[0,28,54,95,150,190,220,262,295,335];
const colName=k=>RN[S.pal?S.pal[k]:k];
function colorPerm(p){const N=p.N,adj=[];for(let i=0;i<N*N;i++){const r=i/N|0,c=i%N;for(const j of[i+1,i+N]){if(j>=N*N||(j===i+1&&c===N-1))continue;if(p.reg[i]!==p.reg[j])adj.push([p.reg[i],p.reg[j]])}}
 const R=rng(hash(p.reg.join())),dh=(a,b)=>{const d=Math.abs(HUES[a]-HUES[b]);return Math.min(d,360-d)};
 const score=pm=>{let m=360;for(const[a,b]of adj)m=Math.min(m,dh(pm[a],pm[b]));return m};
 let best=null,bs=-1;for(let t=0;t<3000;t++){const pm=shuf([...Array(N).keys()],R),sc=score(pm);if(sc>bs){bs=sc;best=pm}}
 return best}
const lst=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" en "+a[a.length-1];
const cap=t=>t[0].toUpperCase()+t.slice(1);
const unitName=(kind,k)=>kind==="r"?"rij "+(k+1):kind==="c"?"kolom "+(k+1):"het "+colName(k)+" gebied";
const lineNames=(kind,ks)=>(kind==="r"?(ks.length===1?"rij ":"rijen "):(ks.length===1?"kolom ":"kolommen "))+lst(ks.map(k=>k+1));
const regNames=ks=>(ks.length===1?"het ":"de ")+lst(ks.map(k=>colName(k)))+(ks.length===1?" gebied":" gebieden");
const cmbMemo={};
function combos(N,k){const key=N+","+k;if(cmbMemo[key])return cmbMemo[key];const out=[];(function rec(st,a){if(a.length===k){out.push(a.slice());return}for(let i=st;i<N;i++){a.push(i);rec(i+1,a);a.pop()}})(0,[]);return cmbMemo[key]=out}
let STK=2;
function starUnits(p){const N=p.N,rows=[],cols=[],regs=[],regOf=p.reg;for(let k=0;k<N;k++){rows.push([]);cols.push([]);regs.push([])}
 for(let i=0;i<N*N;i++){rows[i/N|0].push(i);cols[i%N].push(i);regs[p.reg[i]].push(i)}return{rows,cols,regs,regOf}}
function crossAround(st,N,i){const r=i/N|0,c=i%N;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if((dr||dc)&&rr>=0&&rr<N&&cc>=0&&cc<N&&st[rr*N+cc]===0)st[rr*N+cc]=1}}
function starOK(st,N,U){const ks=["r","c","g"];let q=0;for(const set of[U.rows,U.cols,U.regs]){const kd=ks[q++];for(let k=0;k<set.length;k++){let a=0,u=0;for(const i of set[k]){if(st[i]===2)a++;else if(st[i]===0)u++}
  if(a>STK)return`komen er in ${unitName(kd,k)} meer dan ${STK} ${STK>1?"sterren":"ster"}`;if(a+u<STK)return`blijft er in ${unitName(kd,k)} te weinig plek over voor ${STK} ${STK>1?"sterren":"ster"}`}}
 for(let i=0;i<N*N;i++)if(st[i]===2){const r=i/N|0,c=i%N;for(const j of[i+1,i+N-1,i+N,i+N+1]){const rr=j/N|0,cc=j%N;if(j<N*N&&Math.abs(cc-c)<=1&&rr-r<=1&&st[j]===2)return"zouden twee sterren elkaar raken"}}
 return""}
const nw=n=>["geen","één","twee","drie","vier"][n]||String(n);
function starTech(st,N,U,maxK){const units=[];
 U.rows.forEach((c,k)=>units.push({kind:"r",k,cells:c}));U.cols.forEach((c,k)=>units.push({kind:"c",k,cells:c}));U.regs.forEach((c,k)=>units.push({kind:"g",k,cells:c}));
 const near=(a,b)=>Math.abs((a/N|0)-(b/N|0))<=1&&Math.abs(a%N-b%N)<=1;
 const room=(cs,need)=>{if(need<=0)return true;if(!cs.length)return false;if(need<2)return true;for(let x=0;x<cs.length;x++)for(let y=x+1;y<cs.length;y++)if(!near(cs[x],cs[y]))return true;return false};
 const SW=n=>n===1?"ster":"sterren";
 /* Uitleg in stappen, met per stap de vakjes die op het bord oplichten. */
 const P=(o,steps,outro)=>Object.assign(o,{steps:steps.map(s=>s[0]),stepCells:steps.map(s=>s[1]),outro,text:[...steps.map(s=>s[0]),outro].join(" ")});
 for(const u of units){const stars=u.cells.filter(i=>st[i]===2),unk=u.cells.filter(i=>st[i]===0);if(!unk.length)continue;const nm=unitName(u.kind,u.k);
  if(stars.length===STK)return P({set:1,cells:unk,why:u.cells,proof:{rule:"complete",unit:u,stars:stars.length,open:unk.length},kind:"tech",btn:"Zet de kruisjes voor me"},[[`Kijk naar ${nm}: daar ${STK>1?"staan al "+STK+" sterren":"staat al een ster"}, en meer ${STK>1?"mogen het er niet":"mag het er niet"} zijn.`,u.cells]],`Dus alle andere vakjes in ${nm} worden kruisjes.`);
  const need=STK-stars.length;
  if(unk.length===need)return P({set:2,cells:unk,why:u.cells,proof:{rule:"remaining",unit:u,stars:stars.length,open:unk.length},kind:"tech",btn:"Zet de "+(need===1?"ster":"sterren")+" voor me"},[[`Kijk naar ${nm}: daar ${need===1?"moet":"moeten"} nog ${need} ${SW(need)} komen.`,u.cells],[`Er ${unk.length===1?"is":"zijn"} nog maar ${unk.length} ${unk.length===1?"leeg vakje":"lege vakjes"} over.`,unk]],`Dus ${need===1?"dat vakje is een ster":"die vakjes zijn allebei een ster"}.`)}
 /* Twee sterren in drie lege vakjes op één rij of kolom: de middelste raakt beide, dus de sterren komen op de buitenste twee. */
 for(const u of units){const stars=u.cells.filter(i=>st[i]===2),unk=u.cells.filter(i=>st[i]===0).sort((a,b)=>a-b);if(STK-stars.length!==2||unk.length!==3)continue;
  const rs=unk.map(i=>i/N|0),cs=unk.map(i=>i%N),hor=rs.every(r=>r===rs[0])&&cs[1]===cs[0]+1&&cs[2]===cs[1]+1,ver=cs.every(c=>c===cs[0])&&rs[1]===rs[0]+1&&rs[2]===rs[1]+1;if(!hor&&!ver)continue;
  const nm=unitName(u.kind,u.k),ends=[unk[0],unk[2]];
  return P({set:2,cells:ends,why:u.cells,proof:{rule:"ends",unit:u,stars:stars.length,open:3},kind:"tech",btn:"Zet de sterren voor me",think:{steps:[`De drie gestippelde vakjes in ${nm} liggen ${hor?"naast":"onder"} elkaar. Het middelste vakje raakt de twee andere.`,`Er moeten nog twee sterren in die elkaar niet raken. Kan een van die sterren dan in het middelste vakje?`],cells:[unk,[unk[1]]],scope:unk}},[[`${nm[0].toUpperCase()+nm.slice(1)} heeft nog twee sterren nodig, en er zijn nog maar drie lege vakjes, ${hor?"naast elkaar":"onder elkaar"}.`,unk],[`Een ster in het middelste vakje raakt beide andere vakjes. Dan is er geen plek meer voor de tweede ster.`,[unk[1]]]],`Dus komen de sterren op de twee buitenste vakjes.`)}
 for(const u of units){const stars=u.cells.filter(i=>st[i]===2),unk=u.cells.filter(i=>st[i]===0);if(STK-stars.length!==2||unk.length<3)continue;
  for(const x of unk)if(!room(unk.filter(j=>j!==x),2)){const nm=unitName(u.kind,u.k);
   const grp=unk.filter(j=>j!==x),gn=grp.length===2?"twee":grp.length===3?"drie":grp.length===4?"vier":String(grp.length);
   /* Groepje-uitleg: eerst het groepje laten zien dat elkaar raakt, daarna waarom de tweede ster erbuiten moet. */
   return P({set:2,cells:[x],why:u.cells,proof:{rule:"separate",unit:u,stars:stars.length,open:unk.length},kind:"tech",btn:"Zet de ster voor me",think:{steps:[`De ${gn} gestippelde vakjes in ${nm} raken elkaar allemaal, ook schuin. Daar past dus maar één ster in.`,`Maar ${nm} heeft nog twee sterren nodig. Waar moet de tweede ster dan staan?`],cells:[grp,grp],scope:grp}},[[`${nm[0].toUpperCase()+nm.slice(1)} heeft nog twee sterren nodig, en er zijn nog ${unk.length} lege vakjes.`,u.cells],[`De ${gn} gestippelde vakjes raken elkaar allemaal, ook schuin. In dat groepje past dus maar één ster.`,grp]],`De tweede ster moet daarom in het enige lege vakje buiten dat groepje: het dubbel omrande vakje.`)}}
 function conf(k){for(const kind of["r","c"]){const lines=kind==="r"?U.rows:U.cols;
  for(const comb of combos(N,k)){const inL=new Set();comb.forEach(x=>lines[x].forEach(i=>inL.add(i)));
   const cand=[...inL].filter(i=>st[i]!==1),touched=new Set(cand.map(i=>U.regOf[i])),inside=[];
   for(let g=0;g<N;g++){const gc=U.regs[g].filter(i=>st[i]!==1);if(gc.length&&gc.every(i=>inL.has(i)))inside.push(g)}
   const ln=lineNames(kind,comb),per=kind==="r"?"rij":"kolom",why=[...inL];
   if(inside.length===k){const tg=cand.filter(i=>st[i]===0&&!inside.includes(U.regOf[i]));
    if(tg.length){const rn=regNames(inside),one=k===1,txt=one?(STK===1?`Alle vrije vakjes van ${rn} liggen in ${ln}. De ster van dat gebied komt dus in ${ln}, en dat is meteen de enige ster van ${ln}.`:`Alle vrije vakjes van ${rn} liggen in ${ln}. De twee sterren van dat gebied komen dus in ${ln}, en meer dan twee sterren mag ${ln} niet hebben.`):`Alle vrije vakjes van ${rn} liggen in ${ln}. Samen hebben die gebieden ${STK*k} sterren nodig, en ${ln} hebben er samen ook precies ${STK*k}.`;
     const rc=inside.flatMap(g=>U.regs[g].filter(i=>st[i]!==1)),sn=txt.split(/(?<=\.) /);return P({set:1,cells:tg,why,proof:{rule:"regionsInLines",kind,lines:comb,regions:inside},kind:"tech",btn:"Zet de kruisjes voor me"},[[sn[0],rc],[sn.slice(1).join(" "),why]],`Dus alle andere vakjes in ${ln} worden kruisjes.`)}}
   if(touched.size===k){const tg=[];touched.forEach(g=>U.regs[g].forEach(i=>{if(st[i]===0&&!inL.has(i))tg.push(i)}));
    if(tg.length){const rn=regNames([...touched]),one=k===1,txt=one?(STK===1?`In ${ln} kan alleen nog een ster komen in ${rn}. De ster van ${ln} ligt dus in dat gebied, en dat is meteen de enige ster van dat gebied.`:`In ${ln} kunnen alleen nog sterren komen in ${rn}. De twee sterren van ${ln} liggen dus allebei in dat gebied, en meer dan twee sterren heeft dat gebied niet.`):`In ${ln} kunnen alleen nog sterren komen in ${rn}. Die ${kind==="r"?"rijen":"kolommen"} hebben samen ${STK*k} sterren nodig, en die gebieden hebben er samen ook precies ${STK*k}.`;
     const rc=[...touched].flatMap(g=>U.regs[g]),sn=txt.split(/(?<=\.) /);return P({set:1,cells:tg,why,proof:{rule:"linesInRegions",kind,lines:comb,regions:[...touched]},kind:"tech",btn:"Zet de kruisjes voor me"},[[sn[0],why],[sn.slice(1).join(" "),rc]],`Dus de vakjes van ${one?"dat gebied":"die gebieden"} buiten ${ln} worden kruisjes.`)}}}}
  return null}
 function look(pass){for(let x=0;x<N*N;x++){if(st[x]!==0)continue;const t=st.slice();t[x]=2;crossAround(t,N,x);
   const own=units.filter(u=>u.cells.includes(x)),full=[];
   if(pass>=2)for(const u of own){if(u.cells.filter(i=>t[i]===2).length===STK){let any=false;u.cells.forEach(i=>{if(t[i]===0){t[i]=1;any=true}});if(any)full.push(u)}}
   if(pass>=2&&!full.length)continue;
   for(const u of units){const a=u.cells.filter(i=>t[i]===2).length,rest=u.cells.filter(i=>t[i]===0),need=STK-a;if(room(rest,need))continue;
    const nm=unitName(u.kind,u.k),isOwn=u.cells.includes(x);let why;
    if(rest.length)why=`Dan blijven er in ${nm} alleen vrije vakjes over die elkaar allemaal raken. Daar past maar één ster in, terwijl ${nm} er nog twee nodig heeft.`;
    else if(isOwn)why=pass===1?`${cap(nm)} heeft twee sterren nodig, maar alle andere vrije vakjes van ${nm} raken dit vakje. Voor de tweede ster is dan geen plek.`:`Dan is er in ${nm} geen plek meer voor de tweede ster.`;
    else why=`Maar ${nm} heeft nog ${nw(need)} ${SW(need)} nodig, en dan is daar geen enkel vrij vakje meer over.`;
    const fn=full.map(f=>unitName(f.kind,f.k)),ext=full.length?` Bovendien ${full.length>1?"hebben":"heeft"} ${lst(fn)} dan al ${STK} sterren, dus worden ook ${full.length>1?"hun":"de"} andere vakjes${full.length>1?"":" van "+fn[0]} kruisjes.`:"";
    const ghost=[];for(let j=0;j<N*N;j++)if(st[j]===0&&t[j]===1)ghost.push(j);
    return P({set:1,cells:[x],why:u.cells,ghost,proof:{rule:"trial",unit:u,need,available:rest.length,full:full.map(f=>({kind:f.kind,k:f.k}))},kind:"tech",btn:"Zet het kruisje voor me",think:{steps:[`Stel dat op dit vakje een ster komt. Dan worden alle vakjes eromheen kruisjes.${ext}`,`Kijk daarna naar ${nm}: ${need===1?"waar kan de ster daar dan nog komen":"waar kunnen de "+nw(need)+" sterren daar dan nog komen"}?`],cells:[[x,...ghost],u.cells],scope:u.cells}},[[`Stel dat op dit vakje een ster komt. Dan worden alle vakjes eromheen kruisjes.${ext}`,[x,...ghost]],[why,u.cells]],`Hier kan dus geen ster: zet een kruisje.`)}}
  return null}
 /* Tellen over 1, 2 of 3 rijen/kolommen gaat voor: dat is de mooiste stap. Daarna pas "stel dat hier een ster komt". */
 for(let k=1;k<=maxK;k++){const r=conf(k);if(r){r.k=k;return r}}
 return look(1)||look(2)||null}
function starProp(st,N,U,mk){const steps=[];for(let it=0;it<60;it++){const w=starOK(st,N,U);if(w)return{n:it,w,steps};const s=starTech(st,N,U,mk||3);if(!s)return null;steps.push(s.text);for(const i of s.cells){st[i]=s.set;if(s.set===2)crossAround(st,N,i)}}return null}
function starWhy(star,r){const intro=star?"Stel dat je op dit vakje een ster zet. Dan raakt die ster zijn buren niet, dus alle vakjes eromheen worden kruisjes.":"Stel dat dit vakje een kruisje zou zijn.";const st=r.steps,show=st.length>6?[...st.slice(0,3),"… (nog "+(st.length-5)+" stappen op dezelfde manier) …",...st.slice(-2)]:st;return{intro,steps:show,outro:"Maar dan "+r.w+". Dat kan niet"+(star?". Op dit vakje staat dus geen ster: zet er een kruisje.":". Dit vakje moet dus een ster zijn.")}}
function starSolveFrom(t,p){const N=p.N,K=p.K||2;const col=Array(N).fill(0),rowc=Array(N).fill(0),rc=Array(N).fill(0);
 const okAt=(i)=>true;let found=false;
 const sols=starSolve(p.reg,N,50,K);return sols.some(s=>{for(let r=0;r<N;r++)for(const c of s[r]){const i=r*N+c;if(t[i]===1)return false}
  for(let i=0;i<N*N;i++)if(t[i]===2){const r=i/N|0,c=i%N;if(!s[r].includes(c))return false}return true})}
function starHint(){const p=S.p,N=p.N;if(!S.U)S.U=starUnits(p);const U=S.U;
 for(let i=0;i<N*N;i++)if(S.cur[i]===2&&!p.sol[i])return{cells:[i],why:[],set:0,kind:"fix",btn:"Haal deze ster weg",text:"Let op: deze ster staat op een plek waar hij niet hoort. Met deze ster loopt de puzzel vast. Haal hem weg."};
 for(let i=0;i<N*N;i++)if(S.cur[i]===1&&p.sol[i])return{cells:[i],why:[],set:0,kind:"fix",btn:"Wis dit kruisje",text:"Let op: dit kruisje staat op een vakje waar eigenlijk een ster hoort. Wis het kruisje."};
 const st=Array.from({length:N*N},(_,i)=>disp(i));
 const s=starTech(st,N,U,3);if(s)return s;
 let best=null;
 for(let i=0;i<N*N&&!(best&&best.n<=2);i++){if(st[i]!==0)continue;
  for(const v of[2,1]){const t=st.slice();t[i]=v;if(v===2)crossAround(t,N,i);const r=starProp(t,N,U);if(r&&(!best||r.n<best.n))best={n:r.n,w:r.w,steps:r.steps,i,v}}}
 if(best){const star=best.v===1,wy=starWhy(!star,best);return{set:star?2:1,cells:[best.i],why:[],proof:{rule:"chain",conflict:best.w,count:best.steps.length},kind:"contra",btn:star?"Zet de ster voor me":"Zet het kruisje voor me",intro:wy.intro,steps:wy.steps,outro:wy.outro,text:wy.intro+" "+wy.steps.join(" ")+" "+wy.outro}}
 {const t0=Date.now();for(let i=0;i<N*N&&Date.now()-t0<1500;i++){if(st[i]!==0)continue;
   for(const v of[2,1]){const t=st.slice();t[i]=v;if(v===2)crossAround(t,N,i);const r=starProp(t,N,U,4);if(r){const star=v===1,wy=starWhy(!star,r);return{set:star?2:1,cells:[i],why:[],proof:{rule:"chain",conflict:r.w,count:r.steps.length},kind:"contra",btn:star?"Zet de ster voor me":"Zet het kruisje voor me",intro:wy.intro,steps:wy.steps,outro:wy.outro,text:wy.intro+" "+wy.steps.join(" ")+" "+wy.outro}}}}}
 {const pick=[];for(let i=0;i<N*N;i++)if(st[i]===0)pick.push(i);
  for(const i of pick){const isStar=p.sol[i]===1,bad=isStar?1:2;const t=st.slice();t[i]=bad;if(bad===2)crossAround(t,N,i);
   if(!starSolveFrom(t,p)){return{set:isStar?2:1,cells:[i],why:[],kind:"deep",btn:isStar?"Zet de ster voor me":"Zet het kruisje voor me",
    text:"Dit is een lastige stap die je niet met een korte redenering vindt. Stel dat dit vakje "+(isStar?"een kruisje":"een ster")+" zou zijn: dan kun je de puzzel nooit meer goed afmaken, hoe je ook verder zet. Dit vakje is dus "+(isStar?"een ster":"geen ster")+"."}}}}
 return null}

const BLc={};function BLof(n){return BLc[n]||(BLc[n]=binLines(n))}
const sy=v=>v?"○":"✕";
function binHint(){const W=S.p.W,H=S.p.H,cur=S.cur,sol=S.p.sol;
 for(let i=0;i<W*H;i++)if(cur[i]>=0&&cur[i]!==sol[i])return{cells:[i],why:[],set:-1,kind:"fix",btn:"Wis dit vakje",text:`Let op: dit vakje klopt niet. De ${sy(cur[i])} die hier staat zorgt ergens voor een tegenspraak. Wis hem en kijk opnieuw.`};
 const lines=[];for(let o=0;o<2;o++){const nl=o?W:H,len=o?H:W;for(let x=0;x<nl;x++){const ci=[];for(let k=0;k<len;k++)ci.push(o?k*W+x:x*W+k);lines.push({o,x,ci,len,v:ci.map(i=>cur[i])})}}
 const nm=l=>(l.o?"kolom ":"rij ")+(l.x+1),mk=(l,ks,val,text,proof)=>({cells:ks.map(k=>l.ci[k]),why:l.ci,set:val,kind:"tech",btn:"Vul het voor me in",text,proof:{...proof,line:l}});
 for(const l of lines)for(let k=0;k<l.len-1;k++){const a=l.v[k];if(a<0||l.v[k+1]!==a)continue;const t=[];if(k>0&&l.v[k-1]<0)t.push(k-1);if(k+2<l.len&&l.v[k+2]<0)t.push(k+2);
  if(t.length)return mk(l,t,1-a,`In ${nm(l)} staan twee keer ${sy(a)} naast elkaar. Een derde ${sy(a)} erbij mag niet, dus direct ${l.o?"boven of onder":"links of rechts van"} dit paar komt ${sy(1-a)}.`,{rule:"pair",symbol:a})} for(const l of lines)for(let k=0;k<l.len-2;k++){const a=l.v[k];if(a>=0&&l.v[k+2]===a&&l.v[k+1]<0)return mk(l,[k+1],1-a,`In ${nm(l)} staat twee keer ${sy(a)} met één vakje ertussen. Staat daar ook ${sy(a)}, dan zijn het er drie op een rij. Dat vakje wordt dus ${sy(1-a)}.`,{rule:"gap",symbol:a})}
 for(const l of lines)for(const a of[0,1]){const c=l.v.filter(x=>x===a).length,e=l.v.map((x,k)=>x<0?k:-1).filter(k=>k>=0);
  if(c===l.len/2&&e.length)return mk(l,e,1-a,`In ${nm(l)} staan al ${l.len/2} keer ${sy(a)}. Meer mogen het er niet zijn, dus alle lege vakjes in deze ${l.o?"kolom":"rij"} worden ${sy(1-a)}.`,{rule:"balance",symbol:a})}
 for(const l of lines){const h=l.len/2,w=l.o?"kolom":"rij";for(let e=0;e<l.len;e++){if(l.v[e]>=0)continue;for(const a of[0,1]){const c=l.v.filter(x=>x===a).length;if(c+1!==h)continue;const t=l.v.map((x,j)=>j===e?a:x<0?1-a:x);let k3=-1;for(let k=0;k+2<t.length;k++)if(t[k]===t[k+1]&&t[k]===t[k+2]){k3=k;break}
   if(k3>=0)return mk(l,[e],1-a,`In ${nm(l)} staan al ${c} keer ${sy(a)}. Er mogen er ${h} zijn, dus er kan nog maar één ${sy(a)} bij. Stel dat die hier komt: dan worden alle andere lege vakjes ${sy(1-a)}, en dan staan er drie keer ${sy(t[k3])} naast elkaar. Dat mag niet. Hier komt dus ${sy(1-a)}.`,{rule:"balanceConflict",symbol:a})}}}
 for(const l of lines){const E=[];l.v.forEach((x,j)=>{if(x<0)E.push(j)});if(E.length!==2)continue;
  for(const m of lines){if(m===l||m.o!==l.o||m.v.includes(-1))continue;if(l.v.every((x,j)=>x<0||x===m.v[j])&&m.v[E[0]]!==m.v[E[1]]){const w=l.o?"kolom":"rij";
   return{cells:[l.ci[E[0]]],why:[...l.ci,...m.ci],proof:{rule:"different",line:l,other:m},set:1-m.v[E[0]],kind:"tech",btn:"Vul het voor me in",text:`Vergelijk ${nm(l)} met ${nm(m)}: alle ingevulde vakjes zijn gelijk en ${nm(l)} heeft nog 2 lege vakjes. Twee ${l.o?"kolommen":"rijen"} mogen nooit precies hetzelfde zijn. Vul je de lege vakjes in zoals in ${nm(m)}, dan zijn ze gelijk. Daarom komt hier ${sy(1-m.v[E[0]])} (en in het andere lege vakje ${sy(1-m.v[E[1]])}).`}}}}
 let best=null;
 for(const l of lines){const BL=BLof(l.len),FULL=(1<<l.len)-1;let km=0,vm=0;l.v.forEach((x,k)=>{if(x>=0){km|=1<<k;if(x)vm|=1<<k}});if(km===FULL)continue;
  const full=new Set();lines.filter(m=>m.o===l.o&&m!==l&&!m.v.includes(-1)).forEach(m=>{let q=0;m.v.forEach((x,k)=>{if(x)q|=1<<k});full.add(q)});
  let and=FULL,or=0,n=0;for(let j=0;j<BL.length;j++){const q=BL[j];if((q&km)!==vm||full.has(q))continue;and&=q;or|=q;n++}
  if(!n)continue;
  for(let k=0;k<l.len;k++){if(km>>k&1)continue;const f=(and>>k&1)?1:!(or>>k&1)?0:-1;if(f<0)continue;if(!best||n<best.n)best={n,l,k,f}}}
 if(best){const{n,l,k,f}=best,w=l.o?"kolom":"rij";
  return mk(l,[k],f,`Kijk naar ${nm(l)}. ${n===1?"Er is nog maar 1 geldige manier":"Er zijn nog maar "+n+" geldige manieren"} om deze ${w} in te vullen (nooit drie dezelfde naast elkaar, evenveel ✕ als ○ en niet gelijk aan een andere volledige ${w}). ${n===1?"Daarin":"In alle "+n}${n===1?" staat":" staat"} op dit vakje ${sy(f)}.`,{rule:"options",count:n})}
 const j=sol.findIndex((v,i)=>cur[i]<0);
 return j>=0?{cells:[j],why:[],set:sol[j],kind:"reveal",btn:"Vul het voor me in",text:"Hier kan ik geen korte redenering voor vinden. Dit vakje wordt een "+sy(sol[j])+"."}:null}

/* ---- Nonogram-hint: per rij of kolom, met 'schuiven' uitgelegd ---- */
function nonoArr(cl,cur){const n=cur.length,K=cl.length,mn=Array(K).fill(1e9),mx=Array(K).fill(-1),st=[];let cnt=0;
 (function rec(b,p){if(cnt>200000)return;if(b===K){for(let k=p;k<n;k++)if(cur[k]===1)return;cnt++;for(let j=0;j<K;j++){if(st[j]<mn[j])mn[j]=st[j];if(st[j]>mx[j])mx[j]=st[j]}return}
  let rest=0;for(let j=b+1;j<K;j++)rest+=cl[j]+1;
  for(let s=p;s+cl[b]+rest<=n;s++){if(s>p&&cur[s-1]===1)break;let ok=true;for(let k=s;k<s+cl[b];k++)if(cur[k]===2){ok=false;break}
   if(ok&&s+cl[b]<n&&cur[s+cl[b]]===1)ok=false;if(ok){st[b]=s;rec(b+1,s+cl[b]+1)}}})(0,0);
 return{cnt,mn,mx}}
const ORD=["eerste","tweede","derde","vierde","vijfde","zesde","zevende","achtste"];
function colorNonoHint(){const p=S.p,W=p.W,H=p.H,cur=S.cur,sol=p.sol;
 for(let i=0;i<W*H;i++){const v=cur[i];if((v>0&&v!==sol[i])||(v===-1&&sol[i]>0)){const tx=v===-1?"Dit kruisje klopt niet. Wis het en kijk opnieuw.":"Dit gekleurde vakje klopt niet. Wis het en kijk opnieuw.";return{cells:[i],why:[],set:0,kind:"fix",btn:"Wis dit vakje",text:tx}}}
 const lines=[];for(let r=0;r<H;r++)lines.push({nm:"rij "+(r+1),cl:p.rc[r],ci:Array.from({length:W},(_,x)=>r*W+x)});for(let x=0;x<W;x++)lines.push({nm:"kolom "+(x+1),cl:p.cc[x],ci:Array.from({length:H},(_,r)=>r*W+x)});
 let best=null;const take=h=>{if(!best||h.pr<best.pr||(h.pr===best.pr&&h.cells.length>best.cells.length))best=h};
 for(const l of lines){const v=l.ci.map(i=>cur[i]);if(!v.includes(0))continue;const A=cnLine(l.cl,v);if(!A.cnt||A.overflow)continue;const groups=new Map();A.fix.forEach((z,k)=>{if(v[k]===0&&z!==0){if(!groups.has(z))groups.set(z,[]);groups.get(z).push(k)}});
  for(const [set,ks] of groups){const cl=cnText(l.cl),one=ks.length===1;let proof={rule:"options",line:l,count:A.cnt},text="",pr=A.cnt===1?0:set>0?3:4,cells=ks.map(k=>l.ci[k]);
   /* Overlap: markeer alleen vakjes die aantoonbaar door hetzelfde gekleurde blok bedekt worden. */
   if(set>0){for(let j=0;j<l.cl.length&&!text;j++){const q=l.cl[j];if(q.c!==set)continue;const lo=A.mx[j],hi=A.mn[j]+q.n-1,sub=ks.filter(k=>k>=lo&&k<=hi);if(!sub.length)continue;
     cells=sub.map(k=>l.ci[k]);const één=cells.length===1,ord=l.cl.length>1?(ORD[j]||(j+1)+"e")+" blok":"blok";
     text="Kijk naar "+l.nm+" ("+cl+"). Het "+ord+" ("+q.n+" "+NCN[set]+") kan beginnen tussen vak "+(A.mn[j]+1)+" en "+(A.mx[j]+1)+". Hoe je het ook schuift, "+(één?"dit vakje blijft":"deze vakjes blijven")+" binnen dat blok. "+(één?"Kleur het ":"Kleur ze ")+NCN[set]+".";pr=1;proof={rule:"overlap",line:l,count:A.cnt,block:j,length:q.n,min:A.mn[j],max:A.mx[j],color:q.c}}}
   else if(set===-1){const sub=ks.filter(k=>l.cl.every((q,j)=>k<A.mn[j]||k>A.mx[j]+q.n-1));if(sub.length){cells=sub.map(k=>l.ci[k]);const één=cells.length===1;text="Kijk naar "+l.nm+" ("+cl+"). Geen enkel gekleurd blok kan "+(één?"dit vakje":"deze vakjes")+" bereiken. "+(één?"Hier komt dus een kruisje.":"Hier komen dus kruisjes.");pr=2;proof={rule:"outside",line:l,count:A.cnt}}}
   if(!text){if(A.cnt===1)text="Kijk naar "+l.nm+" ("+cl+"). Met wat er al staat, passen de gekleurde blokken nog maar op één manier. ";else text="Kijk naar "+l.nm+" ("+cl+"). Er zijn nog "+A.cnt+" geldige manieren om de blokken te plaatsen. In al die manieren ";
    if(set===-1)text+=(one?"blijft dit vakje leeg. Zet hier dus een kruisje.":"blijven deze vakjes leeg. Zet hier dus kruisjes.");else text+=(one?"is dit vakje altijd ":"zijn deze vakjes altijd ")+NCN[set]+". "+(one?"Kleur het ":"Kleur ze ")+NCN[set]+"."}
   take({pr,set,cells,why:l.ci,text,proof})}}
 if(!best)return null;best.kind="tech";best.btn=best.set===-1?"Zet het kruisje voor me":"Kleur het "+NCN[best.set]+" voor me";return best}
/* Waarom ligt een blok vast? Noem wat het aan beide kanten tegenhoudt (rand, kruisje, andere blokken of een gevuld vakje dat het moet bedekken). */
function nonoPin(l,v,k,L,len,bn,nm){const n=v.length,row=l.w==="rij",pos=x=>(row?"kolom ":"rij ")+(x+1),E=l.cl.length-1,
 lw=L===0?(row?"de linkerrand":"de bovenrand"):v[L-1]===2?`het kruisje in ${pos(L-1)}`:k>0?(k===1?`het blok ervoor (${l.cl[0]}), dat daar de ruimte nodig heeft`:`de blokken ervoor (${l.cl.slice(0,k).join(" ")}), die daar de ruimte nodig hebben`):v[L+len-1]===1?`het gevulde vakje in ${pos(L+len-1)}, dat het moet bedekken`:"",
 rw=L+len===n?(row?"de rechterrand":"de onderrand"):v[L+len]===2?`het kruisje in ${pos(L+len)}`:k<E?(k===E-1?`het blok erna (${l.cl[E]}), dat daar de ruimte nodig heeft`:`de blokken erna (${l.cl.slice(k+1).join(" ")}), die daar de ruimte nodig hebben`):v[L]===1?`het gevulde vakje in ${pos(L)}, dat het moet bedekken`:"";
 if(!lw||!rw)return null;return`Kijk naar ${nm}. ${bn[0].toUpperCase()+bn.slice(1)} kan niet verder naar ${row?"links":"boven"} door ${lw}, en niet verder naar ${row?"rechts":"onder"} door ${rw}. Het past dus maar op één plek: het blauw omrande stuk, van ${pos(L)} tot en met ${pos(L+len-1)}. Vul het helemaal.`}
function nonoHint(){if(S.p.color)return colorNonoHint();const p=S.p,W=p.W,H=p.H,cur=S.cur,sol=p.sol;
 for(let i=0;i<W*H;i++)if((cur[i]===1&&!sol[i])||(cur[i]===2&&sol[i]))return{cells:[i],why:[],set:0,kind:"fix",btn:"Wis dit vakje",text:`Let op: dit vakje klopt niet. ${cur[i]===1?"Het hoort leeg te blijven":"Hier hoort juist een gevuld vakje"}, dus hiermee loopt de puzzel vast. Wis het en kijk opnieuw.`};
 const lines=[];for(let r=0;r<H;r++){const ci=[];for(let c=0;c<W;c++)ci.push(r*W+c);lines.push({nm:"rij "+(r+1),w:"rij",cl:p.rc[r],ci})}
 for(let c=0;c<W;c++){const ci=[];for(let r=0;r<H;r++)ci.push(r*W+c);lines.push({nm:"kolom "+(c+1),w:"kolom",cl:p.cc[c],ci})}
 let best=null;const consider=h=>{if(!best||h.pr<best.pr||(h.pr===best.pr&&h.cells.length>best.cells.length))best=h};
 for(const l of lines){const v=l.ci.map(i=>cur[i]);if(!v.includes(0))continue;const res=ls(l.cl,v),nf=[],nx=[];res.forEach((x,k)=>{if(v[k]===0&&x===1)nf.push(k);if(v[k]===0&&x===2)nx.push(k)});if(!nf.length&&!nx.length)continue;
  const cs=l.cl.length?l.cl.join(" "):"0",nm=l.nm+" ("+cs+")";
  if(!l.cl.length){consider({pr:0,set:2,cells:nx.map(k=>l.ci[k]),why:l.ci,proof:{rule:"empty",line:l},text:`${cap(l.nm)} heeft een 0: daar komt geen enkel gevuld vakje. Alles wordt een kruisje.`});continue}
  if(lc(v.map(x=>x===1?1:0)).join()===l.cl.join()&&nx.length){consider({pr:0,set:2,cells:nx.map(k=>l.ci[k]),why:l.ci,proof:{rule:"complete",line:l},text:`In ${nm} staan alle blokken al compleet. De andere vakjes in deze ${l.w} worden dus kruisjes.`});continue}
  const A=nonoArr(l.cl,v),okA=A.cnt>0&&A.cnt<=200000;
  if(nf.length&&okA)for(let k=0;k<l.cl.length;k++){const L=A.mn[k],R=A.mx[k],len=l.cl[k],a=R,b=L+len-1;if(a>b)continue;const t=nf.filter(x=>x>=a&&x<=b);if(!t.length)continue;
   const span=[];for(let x=L;x<R+len;x++)span.push(l.ci[x]);const bn=l.cl.filter(x=>x===len).length>1?`het ${ORD[k]||(k+1)+"e"} blok (${len})`:`het blok van ${len}`,nt=b-a+1;
   consider({pr:1,set:1,cells:t.map(x=>l.ci[x]),why:span,proof:{rule:"overlap",line:l,block:k,length:len,min:L,max:R,count:A.cnt},text:L===R?(nonoPin(l,v,k,L,len,bn,nm)||`Kijk naar ${nm}. Gezien wat er al staat, past ${bn} maar op één plek: het blauw omrande stuk. Vul het helemaal.`)
    :`Kijk naar ${nm}. ${cap(bn)} ligt ergens in het blauw omrande stuk van ${R-L+len} vakjes. Schuif je het helemaal naar het begin of helemaal naar het eind, dan bedekt het altijd ${nt===1?"dit vakje":"deze "+nt+" vakjes"}. ${t.length===nt?(nt===1?"Dat vakje is dus gevuld.":"Die zijn dus gevuld."):(t.length===1?"Het vakje daarvan dat nog leeg is, is dus gevuld.":"De vakjes daarvan die nog leeg zijn, zijn dus gevuld.")}`})}
  if(nx.length&&okA){const reach=new Set();for(let k=0;k<l.cl.length;k++)for(let x=A.mn[k];x<A.mx[k]+l.cl[k];x++)reach.add(x);const t=nx.filter(x=>!reach.has(x));
   if(t.length)consider({pr:2,set:2,cells:t.map(x=>l.ci[x]),why:l.ci,proof:{rule:"outside",line:l,count:A.cnt},text:`Kijk naar ${nm}. Hoe ver je de blokken ook schuift (passend bij wat er al staat), ${t.length===1?"dit vakje bereikt":"deze vakjes bereikt"} geen enkel blok. ${t.length===1?"Het wordt een kruisje":"Ze worden kruisjes"}.`})}
  const set=nf.length?1:2,ks=nf.length?nf:nx;
  consider({pr:3,set,cells:[l.ci[ks[0]]],why:l.ci,proof:{rule:"options",line:l,count:okA?A.cnt:null},text:`Kijk naar ${nm}. Probeer alle manieren om de blokken ${cs} in deze ${l.w} te leggen die passen bij wat er al staat${okA&&A.cnt<=30?` (dat zijn er ${A.cnt})`:""}. In elke manier is dit vakje ${set===1?"gevuld":"leeg"}.`})}
 if(!best)return null;return Object.assign({kind:"tech",btn:best.set===1?"Vul het voor me in":"Zet de kruisjes voor me"},best)}
function paintNonoHint(){const h=S.hint;S.cells.forEach((d,i)=>{if(!d)return;d.classList.toggle("ht",!!(h&&h.cells.includes(i)));d.classList.toggle("hr",!!(h&&!h.cells.includes(i)&&h.why.includes(i)))})}
function repaintHint(){if(S.type==="plus")paintPlusHint();else if(S.type==="bin")paintBin();else if(S.type==="star")render();else if(S.type==="hex")rHex();else if(S.type==="nono")paintNonoHint();else if(S.type==="mur")paintMur()}
/* Op de iPhone maakt de puzzel even plaats voor de hintkaart (hij wordt tijdelijk kleiner), zodat de kaart nooit iets bedekt. */
let HINTPAD=0;
let HINTSIDE=0;
let hintHideT=0;
/* iPad: verplaats/schaal alleen de buitenste speelcontainer. De puzzel zelf wordt niet opnieuw gerenderd. */
function layoutSideHint(on){const pb=$("#playbox");if(pb)pb.style.transform=""}

function hideHint(){S.hint=null;document.body.classList.remove("hintdock");const b=$("#hint");clearTimeout(hintHideT);const wasPad=HINTPAD,wasSide=HINTSIDE,visible=!!(b&&b.innerHTML.trim()&&getComputedStyle(b).display!=="none");
 if(wasSide){HINTSIDE=0;document.body.classList.remove("hintside");layoutSideHint(false);resetPuzzleFit();if(S.p)render()}
 const done=()=>{if(!b)return;b.classList.remove("closing");b.style.display="none";b.innerHTML="";if(wasPad){HINTPAD=0;resetPuzzleFit();if(S.p)render()}if(wasSide)b.classList.remove("side")};
 if(visible&&!matchMedia("(prefers-reduced-motion: reduce)").matches){b.classList.add("closing");hintHideT=setTimeout(done,135)}else done()}
function clearHint(){if(!S.hint)return;hideHint();repaintHint()}
/* Een bordgebaar mag de geometrie niet veranderen voordat de cel is bepaald. */
function invalidateHint(){const h=S.hint;if(!h||h.stale)return;h.stale=true;h.cells=[];h.why=[];h.ghost=[];h.cards=[];h.hexLines=[];h.unit=null;
 const b=$("#hint"),next=b.querySelector(".hintnext"),back=b.querySelector(".hintback");
 if(next){next.textContent="Vernieuw hint voor dit bord";next.onclick=()=>{clearHint();hintGo()}}
 if(back)back.hidden=true;
 const legend=b.querySelector(".hintlegend");if(legend)legend.textContent="Het bord is gewijzigd. Vernieuw de hint voor een actuele aanwijzing.";
 repaintHint()}
function hintGo(){if(S.hint){clearHint();return}if(S.done||!S.p||!HINTT.includes(S.type))return;
 const h=S.type==="star"?starHint():S.type==="bin"?binHint():S.type==="nono"?nonoHint():S.type==="plus"?plusHint():S.type==="mur"?murHint():hexHint();if(!h)return;S.hint=h;
 S.hint=prepareHint(h);showHintLevel(S.hint,1,false)}
/* Zet de hintkaart op de plek waar hij het minst bedekt van de vakjes waar de hint over gaat
   (het vakje van de stap telt het zwaarst, dan de lichte kruisjes, dan de blauw/paars omrande vakjes).
   We proberen 9 plekken (boven/midden/onder x links/midden/rechts) en meten de echte hoogte van de kaart. */
function placeHint(){const b=$("#hint"),h=S.hint;if(!h||b.style.display==="none"||b.classList.contains("side"))return;
 if(PHONE){const pb=$("#pbot").getBoundingClientRect(),gap=6,off=Math.max(gap,innerHeight-pb.top+gap);Object.assign(b.style,{top:"auto",bottom:Math.round(off)+"px",left:"50%",right:"auto",transform:"translateX(-50%)",width:Math.min(560,innerWidth*.92)+"px"});return}
 const el=i=>S.type==="mur"?S.mcells&&S.mcells[i]:S.type==="hex"?$("#hexsvg").querySelector(`g[data-i="${i}"]`):((S.cells&&S.cells[i])||$("#grid").children[i]);
 const rs=(a,w)=>(a||[]).map(el).filter(Boolean).map(e=>{const r=e.getBoundingClientRect();return{l:r.left-4,t:r.top-4,r:r.right+4,b:r.bottom+4,w}}).filter(r=>r.r>r.l);
 const F=[...rs(h.cells,1000),...rs(h.ghost,30),...rs(h.why,10)];
 const vw=innerWidth,hd=$("header"),pb=PHONE&&$("#pbot"),vh=pb?pb.getBoundingClientRect().top:innerHeight,top0=(hd?hd.getBoundingClientRect().bottom:0)+6,M=PHONE?6:10;
 const ov=(c,r)=>Math.max(0,Math.min(c.r,r.r)-Math.max(c.l,r.l))*Math.max(0,Math.min(c.b,r.b)-Math.max(c.t,r.t));
 Object.assign(b.style,{transform:"none",bottom:"auto",right:"auto"});
 const W1=Math.min(560,vw-2*M),W2=PHONE?W1:Math.min(420,vw-2*M),cands=[];
 for(const W of[W1,W2]){b.style.width=W+"px";b.style.left="0px";b.style.top="0px";const H=Math.min(b.offsetHeight,vh*.7);
  const xs={c:(vw-W)/2,l:M,r:vw-W-M},ys={b:vh-H-M,t:top0,m:Math.max(top0,(vh-H)/2)};
  for(const[yk,y]of Object.entries(ys))for(const[xk,x]of Object.entries(xs)){const c={l:x,t:y,r:x+W,b:y+H};
   const sc=F.reduce((s,r)=>s+ov(c,r)*r.w,0),pref=["bc","tc","bl","br","tl","tr","ml","mr","mc"].indexOf(yk+xk)+(W===W1?0:0.5);
   cands.push({W,x,y,sc,pref})}}
 cands.sort((p,q)=>p.sc-q.sc||p.pref-q.pref);const c=cands[0];
 Object.assign(b.style,{width:c.W+"px",left:Math.round(c.x)+"px",top:Math.round(c.y)+"px"})}
addEventListener("resize",()=>{if(S&&S.hint)setTimeout(()=>{if(S.hint)showHintLevel(S.hint,S.hint.level,false)},50)});
function doStep(){const active=S.hint;if(!active||active.stale||active.level!==3||S.done)return;const h=active.move;
 if(S.type==="hex"){h.cells.forEach(i=>S.hx.rev.add(i));if(!S.start)S.start=Date.now();hideHint();hexAfter();return}
 if(S.type==="mur"){if(h.kind==="kill"){hideHint();paintMur();return}begin();const i=h.cells[0];if(h.set>=0){const o=S.cur.indexOf(h.set);if(o>=0)S.cur[o]=-1}S.cur[i]=h.set;commit();if(!S.start)S.start=Date.now();hideHint();if(h.set>=0&&S.ms===h.set)S.ms=murNext(h.set);paintMur();persist();check();return}
 begin();h.cells.forEach(i=>{S.cur[i]=h.set});if(S.type==="nono")nonoAuto(h.cells);if(S.type==="plus"&&h.kind!=="fix")plusAuto(h.cells);commit();
 if(!S.start)S.start=Date.now();hideHint();S.rd=S.cd=S.pick=null;if(S.type==="bin")paintBin();else render();check()}
$("#hintb").onclick=hintGo;

/* ---- Hexcells ---- */
let hexMode="b";
const clueTxt=c=>c.type===1?"{"+c.cnt+"}":c.type===2?"-"+c.cnt+"-":String(c.cnt);
/* "?" = zwart vakje zonder getal. Blauwe vakjes met een getal: open vanaf het begin (zs) of pas zichtbaar als je ze vindt (zh). */
const hexQ=(P,i)=>{if(!P._qs)P._qs=new Set(P.qs||[]);return P._qs.has(i)},hexZn=(P,i)=>(P.zs||[]).includes(i)||(P.zh||[]).includes(i);
function hexMsg(){if(!S.done)persist();let n=0;S.p.sol.forEach((v,i)=>{if(v&&!S.hx.rev.has(i))n++});if(!S.done)$("#msg").textContent="";$("#hexstat").innerHTML=PHONE?`<div class="st"><span>NOG</span><b>${n}</b></div><div class="st"><span>FOUT</span><b>${S.mist}</b></div>`:`<div class="st"><span>NOG TE VINDEN</span><b>${n}</b></div><div class="st"><span>FOUTEN</span><b>${S.mist}</b></div>`}
function rHex(){if(!S.p||S.type!=="hex"||!S.hx)return;{const hs=$("#hexstat");if(hs)hs.classList.toggle("hl",!!(S.hint&&S.hint.rest))}const P=S.p,w=$("#hexsvg"),sz=30,sq=Math.sqrt(3),D=isDark(),K={hid:D?"#d6922a":"#f2ae3d",blu:D?"#2f8fdc":"#2f9fe8",blk:D?"#0c0e12":"#35363b",bd:D?"#1a1f29":"#fff",lab:D?"#aeb7c6":"#4a4f5a",arr:D?"#8b94a5":"#7d838f",lnk:D?"#3a4354":"#fff"},cs=S.cs||{};
 const TR=PHONE,px=(q,r)=>{const x=sz*1.5*q,y=sz*sq*(r+q/2);return TR?[y,x]:[x,y]},pts=P.cells.map(c=>px(c.q,c.r));P.lineShow.forEach(j=>{const l=P.lines[j];pts.push(px(l.vq,l.vr))});
 /* Plek van de getallen bij de lijnen eerst uitrekenen, zodat ze altijd binnen beeld vallen (ook als ze opzij moeten voor een ander getal). */
 const LP={},VC={};P.lineShow.forEach(j=>{const l=P.lines[j],k=l.vq+","+l.vr;VC[k]=(VC[k]||0)+1});const shared=j=>VC[P.lines[j].vq+","+P.lines[j].vr]>1;{const used=[];P.lineShow.forEach(j=>{const l=P.lines[j],[x,y]=px(l.vq,l.vr),ang0=l.d===0?-90:l.d===1?30:-30,ang=TR?90-ang0:ang0,sg=l.d!==1?1:-1,rad=ang*Math.PI/180,ux=Math.cos(rad)*sg,uy=Math.sin(rad)*sg;let k=shared(j)?1.2:.5,tp;for(let t=0;t<6;t++){tp=[x-ux*sz*k,y-uy*sz*k];if(!used.some(q=>Math.hypot(q[0]-tp[0],q[1]-tp[1])<sz*.9))break;k+=.45}used.push(tp);LP[j]=tp})}
 const ext=[...pts.map(p=>[p[0],p[1],sz*1.2]),...Object.values(LP).map(p=>[p[0],p[1],sz*.85])];
 const x0=Math.min(...ext.map(p=>p[0]-p[2])),x1=Math.max(...ext.map(p=>p[0]+p[2])),y0=Math.min(...ext.map(p=>p[1]-p[2])),y1=Math.max(...ext.map(p=>p[1]+p[2]));
 const asp=(x1-x0)/(y1-y0);let h,wd;if(S._hexFit){h=S._hexFit.h;wd=S._hexFit.wd}else{const top=w.getBoundingClientRect().top+(window.scrollY||0),hexFrameBottom=document.body.classList.contains("tablet")?8:0,fit=Math.min((availBot()-top-hexFrameBottom-(S.hint?10:0))/(y1-y0),(document.body.classList.contains("hintdock")?parseFloat(getComputedStyle($("#stage")).getPropertyValue("--hint-board-height"))-32:Infinity)/(y1-y0),($("#stage").clientWidth-(S.hint?28:PHONE?2:10))/(x1-x0));h=(y1-y0)*Math.max(.4,Math.min(window.LAYOUT_ORIGINAL||innerWidth<=2000?2.45:1.7,fit));wd=h*asp;S._hexFit={h,wd}};
 window._hg={sz,cells:pts.slice(0,P.cells.length),lines:P.lineShow.map((j,k)=>shared(j)?[LP[j][0],LP[j][1],j,LP[j][0],LP[j][1]]:[LP[j][0],LP[j][1],j,pts[P.cells.length+k][0],pts[P.cells.length+k][1]])};
 const hp=(x,y,r)=>[0,1,2,3,4,5].map(k=>{const a=Math.PI/3*k+(TR?Math.PI/6:0);return(x+r*Math.cos(a)).toFixed(1)+","+(y+r*Math.sin(a)).toFixed(1)}).join(" ");
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" width="${wd}" height="${h}" style="max-width:none;touch-action:none">`;const H=S.hint;
 P.lineShow.forEach(j=>{const l=P.lines[j],[x,y]=px(l.vq,l.vr),far=l.d===2?l.idx[l.idx.length-1]:l.idx[0],[fx,fy]=px(P.cells[far].q,P.cells[far].r);
  s+=`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="${K.lnk}" stroke-width="2.5" stroke-linecap="round" opacity=".6" pointer-events="none"/>`});
 let tx="";const zcnt=new Map();Object.keys(cs).forEach(k=>{if(cs[k]===1&&k[0]==="z"){const zc=P.zone[+k.slice(1)];if(zc){zc.pos.forEach(j=>zcnt.set(j,(zcnt.get(j)||0)+1));zcnt.set(+k.slice(1),(zcnt.get(+k.slice(1))||0)+1)}}});
 P.cells.forEach((c,i)=>{const[x,y]=px(c.q,c.r),rv=S.hx.rev.has(i),bl=P.sol[i]===1,ts=zcnt.has(i)?` stroke="rgba(15,25,45,${zcnt.get(i)>1?.6:.42})" stroke-width="${(sz*.075).toFixed(1)}" paint-order="stroke" stroke-linejoin="round"`:"";
  let fill=rv?(bl?K.blu:K.blk):K.hid;if(S.flash===i)fill="#e5484d";
  let stroke=K.bd,sw=2.2,dash="";const target=H&&H.cells.includes(i);if(target){stroke="var(--hint-target)";sw=3}else if(H&&H.why.includes(i)){stroke="var(--hint-look)";sw=2.5;dash=' stroke-dasharray="3 3"'}
  s+=`<g data-i="${i}" class="${S.popH===i?"pop":S.flash===i?"shake":""}" style="cursor:${rv?"default":"pointer"}"><polygon points="${hp(x,y,sz*1.0)}" fill="transparent" stroke="none"/><polygon pointer-events="none" points="${hp(x,y,sz*.93)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} stroke-linejoin="miter"/>${target?`<polygon pointer-events="none" points="${hp(x,y,sz*.80)}" fill="none" stroke="${stroke}" stroke-width="1.5"/>`:""}`;
  if(rv&&bl&&hexZn(P,i))tx+=`<text x="${x}" y="${y+sz*.26}" text-anchor="middle" font-size="${sz*.78}" font-weight="700" fill="#fff" fill-opacity="${cs["z"+i]===2?.4:1}"${ts} pointer-events="none">${P.zone[i].cnt}</text>`;
  if(rv&&!bl)tx+=`<text x="${x}" y="${y+sz*.26}" text-anchor="middle" font-size="${sz*.78}" font-weight="700" fill="#fff"${ts} pointer-events="none">${hexQ(P,i)?"?":clueTxt(P.ring[i])}</text>`;
  s+="</g>"});
 let ov="";Object.keys(cs).forEach(k=>{if(cs[k]!==1)return;const id=+k.slice(1);
  if(k[0]==="z")return;
  else{const l=P.lines[id];if(!l)return;const a=px(P.cells[l.idx[0]].q,P.cells[l.idx[0]].r),b=px(P.cells[l.idx[l.idx.length-1]].q,P.cells[l.idx[l.idx.length-1]].r);ov+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${D?"rgba(255,255,255,.28)":"rgba(255,255,255,.6)"}" stroke-width="${sz*.2}" stroke-linecap="round" pointer-events="none"/>`}});
 /* Zones zoals in het origineel: de hele zeshoek tot twee vakjes ver (ook buiten het veld) krijgt een wit waas.
    Waar zones overlappen wordt het vanzelf lichter. Om elke zone komt een witte rand (met een donker randje eronder,
    zodat hij ook op de lichte achtergrond te zien is). */
 let zv="",zp="";const zpos=new Map(),ck=new Set(P.cells.map(c=>c.q+","+c.r)),vx=(x,y)=>[0,1,2,3,4,5].map(k=>{const a=Math.PI/3*k+(TR?Math.PI/6:0);return[x+sz*Math.cos(a),y+sz*Math.sin(a)]});
 Object.keys(cs).forEach(k=>{if(cs[k]!==1||k[0]!=="z")return;const c0=P.cells[+k.slice(1)];if(!c0)return;const set=new Set();
  for(let dq=-2;dq<=2;dq++)for(let dr=-2;dr<=2;dr++)if(Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr)<=4)set.add((c0.q+dq)+","+(c0.r+dr));
  set.forEach(kk=>{const[q,r]=kk.split(",").map(Number),[x,y]=px(q,r);zpos.set(kk,(zpos.get(kk)||0)+1);
   const V=vx(x,y);for(const[dq,dr]of HD6){if(set.has((q+dq)+","+(r+dr)))continue;const[nx,ny]=px(q+dq,r+dr),mx=(x+nx)/2,my=(y+ny)/2;
    const two=V.map(v=>[Math.hypot(v[0]-mx,v[1]-my),v]).sort((a,b)=>a[0]-b[0]).slice(0,2);zp+=`M${two[0][1][0].toFixed(1)} ${two[0][1][1].toFixed(1)}L${two[1][1][0].toFixed(1)} ${two[1][1][1].toFixed(1)}`}})});
 /* Hoe vaker overlapt, hoe lichter, maar niet zo licht dat de getallen wegvallen. */
 zpos.forEach((m,kk)=>{const[q,r]=kk.split(",").map(Number),[x,y]=px(q,r),on=ck.has(kk),t=Math.min(m,3)-1;
  zv+=`<polygon points="${hp(x,y,sz)}" fill="${on?(D?"rgba(255,255,255,"+[.28,.42,.52][t]+")":"rgba(255,255,255,"+[.42,.6,.7][t]+")"):(D?"rgba(255,255,255,"+[.18,.28,.36][t]+")":"rgba(105,120,145,"+[.2,.3,.38][t]+")")}" pointer-events="none"/>`});
 if(zp)zv+=`<path d="${zp}" stroke="rgba(20,30,50,${D?.5:.28})" stroke-width="${(sz*.17).toFixed(1)}" stroke-linecap="round" fill="none" pointer-events="none"/><path d="${zp}" stroke="#fff" stroke-width="${(sz*.08).toFixed(1)}" stroke-linecap="round" fill="none" pointer-events="none"/>`;
 let zcent="";Object.keys(cs).forEach(k=>{if(cs[k]!==1||k[0]!=="z")return;const c=P.cells[+k.slice(1)];if(!c)return;const[x,y]=px(c.q,c.r);zcent+=`<polygon points="${hp(x,y,sz*.72)}" fill="none" stroke="${D?"rgba(110,185,235,.9)":"rgba(38,112,166,.72)"}" stroke-width="${(sz*.07).toFixed(1)}" pointer-events="none"/>`});
 s+=`<g class="ovl">${zv}${ov}${zcent}</g><g class="txl">${tx}</g>`;
 window._tp=[];P.lineShow.forEach(j=>{const l=P.lines[j],[x,y]=px(l.vq,l.vr),ang0=l.d===0?-90:l.d===1?30:-30,ang=TR?90-ang0:ang0,fwd=l.d!==1,sg=fwd?1:-1,rad=ang*Math.PI/180,ux=Math.cos(rad)*sg,uy=Math.sin(rad)*sg,a0=sz*.1*sg,a1=sz*.7*sg,hd=sz*.17;const tp=LP[j];window._tp.push(tp);
  s+=`<g data-l="${j}" style="cursor:pointer">${H&&H.hexLines&&H.hexLines.includes(j)?`<ellipse class="hint-line" cx="${tp[0].toFixed(1)}" cy="${tp[1].toFixed(1)}" rx="${sz*.75}" ry="${sz*.5}" fill="none" stroke="var(--hint-look)" stroke-width="2" stroke-dasharray="3 3" pointer-events="none"/>`:""}<circle cx="${tp[0].toFixed(1)}" cy="${tp[1].toFixed(1)}" r="${sz*.6}" fill="transparent"/><text x="${tp[0].toFixed(1)}" y="${(tp[1]+sz*.22).toFixed(1)}" text-anchor="middle" font-size="${sz*.6}" font-weight="700" fill-opacity="${cs["l"+j]===2?.35:1}" style="fill:${K.lab}">${clueTxt(l.clue)}</text>${(()=>{const sh=shared(j),b0=sh?.5:.4,sx=tp[0]+ux*sz*b0,sy=tp[1]+uy*sz*b0,ex=x+ux*sz*.85,ey=y+uy*sz*.85,h=sz*.17,px2=-uy,py2=ux;return`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} M${(ex-ux*h+px2*h).toFixed(1)} ${(ey-uy*h+py2*h).toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${(ex-ux*h-px2*h).toFixed(1)} ${(ey-uy*h-py2*h).toFixed(1)}" style="stroke:${K.arr};fill:none" stroke-width="2.5" stroke-opacity="${cs["l"+j]===2?.35:1}" stroke-linecap="round" stroke-linejoin="round"/>`})()}</g>`});
 const ph=S.popH;S.popH=-1;const tp2=document.createElement("template");tp2.innerHTML=s+`<rect class="hit" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="transparent"/></svg>`;const nw=tp2.content.firstElementChild,old=w.firstElementChild;
 if(old&&old.nodeName===nw.nodeName)hexSync(old,nw);else{w.textContent="";w.append(nw)}
 const oldSh=w.querySelector(".shards");if(oldSh)oldSh.remove();
 if(ph>=0){const c=P.cells[ph],[cx,cy]=px(c.q,c.r);let sh=`<svg class="shards" xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" width="${wd}" height="${h}">`;
  for(let k=0;k<6;k++){const a1=Math.PI/3*k+(PHONE?Math.PI/6:0),a2=a1+Math.PI/3,am=a1+Math.PI/6,d=sz*(1.0+Math.random()*.9),pt=(a)=>(cx+sz*.93*Math.cos(a)).toFixed(1)+","+(cy+sz*.93*Math.sin(a)).toFixed(1);
   sh+=`<polygon points="${cx.toFixed(1)},${cy.toFixed(1)} ${pt(a1)} ${pt(a2)}" fill="#f2ae3d" stroke="#fff" stroke-width="1.5" style="--dx:${(Math.cos(am)*d).toFixed(1)}px;--dy:${(Math.sin(am)*d+sz*.9).toFixed(1)}px;--rot:${((Math.random()-.5)*220).toFixed(0)}deg"/>`}
  const t3=document.createElement("template");t3.innerHTML=sh+"</svg>";const el=t3.content.firstElementChild;w.append(el);setTimeout(()=>el.remove(),750)}
 hexMsg();UX.board()}
function hexSync(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));return}
 if(a.nodeType===3){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
 if(a.nodeType!==1)return;
 for(const at of[...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
 for(const at of b.attributes)if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
 if(a.childNodes.length!==b.childNodes.length){a.replaceChildren(...[...b.childNodes].map(n=>n.cloneNode(true)));return}
 for(let i=0;i<a.childNodes.length;i++)hexSync(a.childNodes[i],b.childNodes[i])}
function hexAfter(){pingBusy();if(S.p.sol.every((v,i)=>!v||S.hx.rev.has(i))){finish();return}rHex()}
function hexClue(k,forcedMode){if(!S.cs)S.cs={};const c=S.cs[k]||0;S.hist.push({hexClue:k,from:c});S.redo=[];const mode=forcedMode||hexMode;if(mode==="b"){if(c===1)delete S.cs[k];else S.cs[k]=1}else{if(c===2)delete S.cs[k];else S.cs[k]=2}if(!S.start)S.start=Date.now();ub();persist();rHex();UX.board()}
function hexTap(i,forcedMode){if(S.done)return;if(S.hx.rev.has(i)){if(hexZn(S.p,i))hexClue("z"+i,forcedMode);return}S.zh=-1;S.hl=-1;if(!S.start)S.start=Date.now();invalidateHint();const mode=forcedMode||hexMode;
 if(S.p.sol[i]===(mode==="b"?1:0)){S.hx.rev.add(i);S.popH=i;hexAfter()}
 else{S.mist++;S.flash=i;rHex();setTimeout(()=>{S.flash=-1;if(S.type==="hex"&&!S.done)rHex()},450)}}
function hexHint(){const P=S.p,rev=S.hx.rev,n=P.n,cons=[];
 rev.forEach(i=>{if(!P.sol[i]&&!hexQ(P,i))cons.push({c:P.ring[i],kind:"ring",id:i})});(P.zs||[]).concat((P.zh||[]).filter(i=>rev.has(i))).forEach(i=>cons.push({c:P.zone[i],kind:"zone",id:i}));const whyOf=o=>o.kind==="rest"?[]:o.kind==="line"?P.lines[o.id].idx:[o.id];P.lineShow.forEach(j=>cons.push({c:P.lines[j].clue,kind:"line",id:j}));
 /* De teller "nog te vinden" is ook een aanwijzing: hoeveel blauwe vakjes er in totaal nog zijn. Altijd als laatste proberen. */
 const GC={pos:P.sol.map((_,i)=>i),cyc:false,cnt:P.sol.reduce((x,y)=>x+y,0),type:0};cons.push({c:GC,kind:"rest",id:-1});
 /* Uitleg in stappen, met per stap de vakjes (en lijn) die op het bord oplichten. */
 const cc=o=>!o||o.kind==="rest"?[]:[...o.c.pos.filter(p=>p>=0),...(o.kind==="line"?[]:[o.id])],ln=o=>o&&o.kind==="line"?[o.id]:[],ST=(t,o,cells)=>{const os=Array.isArray(o)?o:[o];return{t,c:cells||os.flatMap(cc),l:os.flatMap(ln)}},
  pack=(base,steps,outro)=>Object.assign(base,{steps:steps.map(s=>s.t),stepCells:steps.map(s=>({cells:s.c,lines:s.l})),outro,text:[...steps.map(s=>s.t),outro].join(" ")}),
  vk=(n,w="")=>n===1?"1 "+(w?w+" ":"")+"vakje":n+" "+(w?w+"e ":"")+"vakjes",isAre=n=>n===1?"is":"zijn";
 for(const o of cons){const c=o.c,hid=[];let k=0;for(const p of c.pos){if(p<0)continue;if(rev.has(p)){if(P.sol[p])k++}else hid.push(p)}
  if(!hid.length||(k!==c.cnt&&k+hid.length!==c.cnt))continue;
  if(o.kind==="rest"){const rr=c.cnt-k;return pack({cells:hid,why:[],rest:true,proof:{rule:"count",clues:[o]},kind:"tech",btn:"Doe de stap voor me"},
    [ST(`Kijk naar de teller "nog te vinden": er ${rr===0?"hoeven geen blauwe vakjes meer gevonden te worden":rr===1?"moet nog 1 blauw vakje gevonden worden":"moeten nog "+rr+" blauwe vakjes gevonden worden"}.`,null,[]),
     ST(`Er ${hid.length===1?"is":"zijn"} nog ${vk(hid.length,"onbekend")} over.`,null,hid)],`Dus ${hid.length===1?"dat vakje is":"die zijn allemaal"} ${rr?"blauw":"zwart"}.`)}
  const black=k===c.cnt,t=clueTxt(c),ring=o.kind==="ring",many=hid.length>1,zn=o.kind==="zone",
   why=o.kind==="line"?P.lines[o.id].idx.filter(p=>rev.has(p)):[o.id],
   wat=c.cnt===0?"geen enkel vakje":"precies "+vk(c.cnt),
   s1=zn?`Kijk naar het getal ${t} op dit blauwe vakje: in het gebied eromheen (tot twee vakjes ver) ${c.cnt===1?"is":c.cnt?"zijn":"is"} ${wat} blauw.`:ring?`Kijk naar het getal ${t} op dit zwarte vakje: van de buren ${c.cnt===1||!c.cnt?"is":"zijn"} ${wat} blauw.`:`Kijk naar de lijn met ${t}: in die lijn ${c.cnt===1||!c.cnt?"is":"zijn"} ${wat} blauw.`,
   s2=black?(c.cnt?`${c.cnt===1?"Dat blauwe vakje is":"Die "+c.cnt+" blauwe vakjes zijn"} al gevonden.`:null):`${k?`Er ${isAre(k)} er al ${k} gevonden, dus er ${c.cnt-k===1?"moet":"moeten"} nog ${c.cnt-k} blauw bij. `:""}Er ${isAre(hid.length)} nog precies ${vk(hid.length,"onbekend")} over.`;
  return pack({cells:hid,why,proof:{rule:"count",clues:[o]},kind:"tech",btn:"Doe de stap voor me"},[ST(s1,o),...(s2?[ST(s2,o,black?cc(o).filter(p=>rev.has(p)&&P.sol[p]&&o.c.pos.includes(p)):hid)]:[])],
   black?`Dus ${many?"de overige "+hid.length+" vakjes zijn":"het laatste onbekende vakje is"} zwart.`:`Dus ${many?"ze zijn allemaal":"dat vakje is"} blauw.`)}
 /* Lokaal zoeken: eerst één aanwijzing, dan twee die vakjes delen, dan drie. Zo vinden we snel de kleinste uitleg. */
 const a=Array(n).fill(-1);rev.forEach(i=>{a[i]=P.sol[i]});
 const act=cons.filter(o=>o.c.pos.some(p=>p>=0&&a[p]<0)),cof=new Map();act.forEach(o=>o.c.pos.forEach(p=>{if(p>=0&&a[p]<0){if(!cof.has(p))cof.set(p,[]);if(!cof.get(p).includes(o))cof.get(p).push(o)}}));
 const zlk=o=>o.kind==="rest"?-5:o.kind==="ring"?0:1,ordK=arr=>arr.slice().sort((x,y)=>zlk(y)-zlk(x));
 const nbM=new Map(),nb=o=>{if(nbM.has(o))return nbM.get(o);const st=new Set();o.c.pos.forEach(p=>{if(p>=0&&a[p]<0)(cof.get(p)||[]).forEach(x=>{if(x!==o)st.add(x)})});const r=ordK([...st]);nbM.set(o,r);return r};
 const bad=(i,set)=>{const t=a.slice();t[i]=1-P.sol[i];return!hexSatS(t,set.map(o=>o.c))};
 let best=null;
 for(const[i,cs0]of cof){for(const o of cs0)if(bad(i,[o])){best={i,f:P.sol[i],keep:[o]};break}if(best)break}
 if(!best){let sc=-1e9;for(const[i,cs0]of cof){for(const o1 of ordK(cs0)){for(const o2 of nb(o1))if(bad(i,[o1,o2])){const v=zlk(o1)+zlk(o2);if(v>sc){sc=v;best={i,f:P.sol[i],keep:[o1,o2]}}break}}if(sc>=2)break}}
 if(!best)outer:for(const[i,cs0]of cof)for(const o1 of ordK(cs0)){const n1=nb(o1);for(let x=0;x<n1.length;x++){const o2=n1[x],n3=new Set(n1.slice(x+1));nb(o2).forEach(o=>{if(o!==o1)n3.add(o)});for(const o3 of n3)if(bad(i,[o1,o2,o3])){best={i,f:P.sol[i],keep:[o1,o2,o3]};break outer}}}
 if(!best){const cs=cons.map(o=>o.c);for(let i=0;i<n&&!best;i++){if(rev.has(i))continue;const t=a.slice();t[i]=1-P.sol[i];if(!hexSat(t,cs))best={i,f:P.sol[i],keep:cons.slice(0,4),global:true}}}
 if(best){const{i,f,keep}=best;
  const why=[...new Set((best.global?cons:keep).flatMap(whyOf))].filter(p=>p!==i),col=v=>v?"blauw":"zwart",Col=v=>v?"Blauw":"Zwart";
  const nmC=o=>{const t=clueTxt(o.c);if(o.kind==="rest")return'de teller "nog te vinden"';return o.kind==="line"?`de lijn met ${t}`:o.kind==="zone"?`het getal ${t} op het blauwe vakje`:`het getal ${t} op het zwarte vakje`};
  const unk=o=>o.c.pos.filter(p=>p>=0&&!rev.has(p)),need=o=>o.c.cnt-o.c.pos.filter(p=>p>=0&&rev.has(p)&&P.sol[p]).length;
  const res=(cells,text,ex,outro)=>{const base={cells,f,proof:{rule:best.global?"global":"constraints",clues:best.global?cons:keep},nk:keep.length,rest:best.global||keep.some(o=>o.kind==="rest"),why:[...new Set([...why,...(ex||[])])].filter(p=>!cells.includes(p)),kind:"deduce",btn:"Doe de stap voor me"};
   if(Array.isArray(text))return pack(base,text,outro||`Dus ${cells.length>1?"deze vakjes zijn":"dit vakje is"} ${col(f)}.`);base.text=text+` Kies ${Col(f)} en tik erop.`;return base};
  if(best.global)return res([i],`Deze stap volgt uit de combinatie van alle zichtbare aanwijzingen en de teller "nog te vinden". Er is geen korte lokale afleiding beschikbaar. De oplosser stelt vast dat dit vakje ${col(f)} is.`);
  if(keep.length===1){const o=keep[0],t=clueTxt(o.c),nm=nmC(o),where=o.kind==="line"?"in de lijn":o.kind==="zone"?"in het gebied eromheen":"rondom";
   const U=unk(o),ways=[];if(U.length<=12)for(let m=0;m<1<<U.length;m++){const mp=new Map();U.forEach((p,b)=>mp.set(p,m>>b&1));const v=o.c.pos.map(p=>p<0?0:a[p]>=0?a[p]:mp.get(p));let s=0;for(const x of v)s+=x;if(s===o.c.cnt&&(!o.c.type||hexType2(v,o.c)))ways.push(mp)}
   const wtxt=ways.length&&ways.every(mp=>mp.get(i)===f)?`Er ${ways.length===1?"is nog maar één manier":"zijn nog "+nw(ways.length)+" manieren"} waarop dat kan, en in ${ways.length===1?"die manier":ways.length===2?"allebei":"al die manieren"} is dit vakje ${col(f)}.`:`Als dit vakje ${col(1-f)} zou zijn, ${o.c.type===1?"kan dat groepje niet meer aaneengesloten liggen":"zouden ze wél één groepje vormen"}.`;
   if(o.c.type===1)return res([i],[ST(`Kijk naar ${nm}. De haakjes betekenen: de ${o.c.cnt} blauwe vakjes ${where} liggen aan elkaar, als één groepje.`,o),ST(wtxt,o,U)]);
   if(o.c.type===2)return res([i],[ST(`Kijk naar ${nm}. De streepjes betekenen: de ${o.c.cnt} blauwe vakjes ${where} liggen níet allemaal aan elkaar, er zijn minstens twee groepjes.`,o),ST(wtxt,o,U)])}
  if(keep.length===2&&keep.some(o=>o.kind==="rest")){const o=keep.find(x=>x.kind!=="rest"),Uo=unk(o),uS=new Set(Uo),out=[];for(let p=0;p<n;p++)if(!rev.has(p)&&!uS.has(p))out.push(p);
   const R=need(keep.find(x=>x.kind==="rest")),m=need(o),nm=nmC(o),bv=n=>n+" "+(n===1?"blauw vakje":"blauwe vakjes");
   if(!o.c.type&&out.includes(i)){
    if(R===m&&!f)return res(out,[ST(`Kijk naar de teller "nog te vinden": er ${R===1?"moet":"moeten"} nog maar ${bv(R)} gevonden worden.`,null,[]),ST(`${cap(nm)} heeft er zelf ook nog ${m} nodig, in deze vakjes. Alle blauwe vakjes die nog over zijn, zitten dus daar.`,o,Uo)],null,`Dus alle andere onbekende vakjes zijn zwart.`);
    if(R-m===out.length&&f)return res(out,[ST(`Kijk naar de teller "nog te vinden": er ${R===1?"moet":"moeten"} nog ${bv(R)} gevonden worden.`,null,[]),ST(`${cap(nm)} heeft daarvan precies ${m} nodig, in deze vakjes.`,o,Uo),ST(`Daarbuiten ${R-m===1?"moet":"moeten"} er dus nog ${R-m} blauw zijn, en daar ${out.length===1?"is":"zijn"} ook precies ${vk(out.length,"onbekend")} over.`,null,out)],null,`Dus ${out.length===1?"dat vakje is":"die zijn allemaal"} blauw.`)}
   return res([i],`Hier heb je de teller "nog te vinden" nodig: er ${R===1?"moet":"moeten"} nog ${bv(R)} gevonden worden. Bekijk dat samen met ${nm} (paars omrand). Als dit vakje ${col(1-f)} zou zijn, klopt het totaal niet meer met wat ${nm} nodig heeft. Dit vakje is dus ${col(f)}.`,Uo)}
  if(keep.length===2){for(const[A,B]of[[keep[0],keep[1]],[keep[1],keep[0]]]){const UA=unk(A),UB=unk(B),Sh=UA.filter(p=>UB.includes(p)),oA=UA.filter(p=>!Sh.includes(p)),oB=UB.filter(p=>!Sh.includes(p)),nA=need(A),nB=need(B);
    if(!Sh.length||!oB.includes(i))continue;const nA_=nmC(A),nB_=nmC(B),pl=(n,w1,w2)=>n===1?w1:w2;
    const minS=Math.max(0,nA-oA.length),maxS=Math.min(Sh.length,nA);
    const bv=n=>n+" "+pl(n,"blauw vakje","blauwe vakjes"),uv=n=>n?`maar ${n} onbekende ${pl(n,"vakje","vakjes")}`:"geen onbekende vakjes meer";
    const kA=clueTxt(A.c),kB=clueTxt(B.c),sA=kA!==kB?"de "+kA:nA_,sB=kA!==kB?"de "+kB:nB_;
    if(!f&&minS===nB&&minS>0)return res(oB,[ST(`Kijk naar ${nA_} en ${nB_}. Ze delen ${Sh.length} onbekende ${pl(Sh.length,"vakje","vakjes")}.`,[A,B],[...new Set([...cc(A).filter(p=>rev.has(p)&&!A.c.pos.includes(p)),...cc(B).filter(p=>rev.has(p)&&!B.c.pos.includes(p)),...Sh])]),
      ST(`${cap(sA)} heeft nog ${bv(nA)} nodig en heeft buiten die gedeelde vakjes ${uv(oA.length)}. In de gedeelde vakjes ${minS===1?"zit":"zitten"} dus minstens ${bv(minS)}.`,A,UA),
      ST(`${cap(sB)} heeft er nog maar ${nB} nodig. Die zitten dus allemaal in de gedeelde vakjes.`,B,UB)],null,`Dus ${oB.length===1?"het andere vakje":"de andere "+oB.length+" vakjes"} van ${sB} ${oB.length===1?"is":"zijn"} zwart.`);
    if(f&&maxS===nA&&nB-maxS===oB.length&&oB.length>0)return res(oB,[ST(`Kijk naar ${nA_} en ${nB_}. Ze delen ${Sh.length} onbekende ${pl(Sh.length,"vakje","vakjes")}.`,[A,B],[...new Set([...cc(A).filter(p=>rev.has(p)&&!A.c.pos.includes(p)),...cc(B).filter(p=>rev.has(p)&&!B.c.pos.includes(p)),...Sh])]),
      ST(`${cap(sA)} heeft nog maar ${bv(nA)} nodig. In de gedeelde vakjes ${nA===1?"zit":"zitten"} er dus hooguit ${nA}.`,A,UA),
      ST(`${cap(sB)} heeft er nog ${nB} nodig. Buiten de gedeelde vakjes ${oB.length===1?"heeft die nog maar 1 vakje, en dat is dus nodig":"heeft die nog maar "+oB.length+" vakjes, en die zijn allemaal nodig"}.`,B,UB)],null,`Dus ${oB.length===1?"het andere vakje van "+sB+" is":"de andere "+oB.length+" vakjes van "+sB+" zijn"} blauw.`)}}
  /* Twee aanwijzingen samen: leg het uit met "stel dat". Neem de ene aanwijzing (X), bekijk alle manieren waarop die nog kan kloppen
     als dit vakje de andere kleur heeft, en laat zien waarom de andere aanwijzing (Y) dan in elk geval misgaat. */
  if(keep.length===2&&!keep.some(o=>o.kind==="rest")){let pick=null;
   const t0=a.slice();t0[i]=1-f;const val=(p,m)=>p<0?0:t0[p]>=0?t0[p]:m.has(p)?m.get(p):-1;
   const fits=(c,v)=>{let k=0;for(const x of v)k+=x;return k===c.cnt&&(!c.type||hexType2(v,c))};
   for(const[X,Y]of[[keep[0],keep[1]],[keep[1],keep[0]]]){const ux=X.c.pos.filter(p=>p>=0&&t0[p]<0);if(ux.length>10)continue;
    const inX=new Set(ux),uy=Y.c.pos.filter(p=>p>=0&&t0[p]<0&&!inX.has(p));if(uy.length>10)continue;let ways=0,ok=true,lo=99,hi=-1;let one1=-1;const why=new Set();
    for(let m=0;m<1<<ux.length&&ok;m++){const mp=new Map();ux.forEach((p,b)=>mp.set(p,m>>b&1));if(!fits(X.c,X.c.pos.map(p=>val(p,mp))))continue;ways++;one1=m===0?0:m===(1<<ux.length)-1?1:-1;
     let k=0;for(const p of Y.c.pos){const v=val(p,mp);if(v>0)k++}const u=uy.length;lo=Math.min(lo,k);hi=Math.max(hi,k+u);
     if(k>Y.c.cnt)why.add("veel");else if(k+u<Y.c.cnt)why.add("weinig");
     else{let any=false;for(let q=0;q<1<<u&&!any;q++){const m2=new Map(mp);uy.forEach((p,b)=>m2.set(p,q>>b&1));if(fits(Y.c,Y.c.pos.map(p=>val(p,m2))))any=true}if(any)ok=false;else why.add("vorm")}}
    if(!ok||!ways)continue;const sc=(why.size===1?0:10)+Math.min(ways,9);if(!pick||sc<pick.sc)pick={sc,X,Y,ways,why:[...why],lo,hi,ux,one1}}
   if(pick){const{X,Y,ways,why:wy,lo,hi,ux,one1}=pick,nX=nmC(X),nY=nmC(Y),one=ways===1;
    const kx=X.c.pos.filter(p=>p>=0&&t0[p]===1).length,rest=X.c.cnt-kx,fixY=Y.c.pos.every(p=>p<0||t0[p]>=0||ux.includes(p));
    const s0=`Stel dat dit vakje ${col(1-f)} is.`;let tx;
    if(one&&(one1===0||one1===1))tx=`Dan moet${ux.length===1?" het laatste onbekende vakje":"en de andere "+ux.length+" onbekende vakjes"} van ${nX} ${col(one1)} zijn, anders klopt ${X.kind==="line"?"die lijn":"dat getal"} niet.`;
    else if(one)tx=`Dan ligt precies vast welke vakjes van ${nX} blauw zijn: er is nog maar één manier waarop ${X.kind==="line"?"die lijn":"dat getal"} klopt.`;
    else if(ways<=4)tx=`Dan kan ${nX} nog maar op ${nw(ways)} manieren kloppen.`;
    else tx=`Dan moet ${nX} nog ${rest} blauw${rest===1?" vakje":"e vakjes"} kwijt in ${ux.length} onbekende vakjes.`;
    const C=one?"Maar dan":ways<=4?"Maar in elk van die gevallen":"Maar bij elke manier waarop dat kan";
    const V=wy.length>1?`klopt ${nY} niet meer (${wy.map(w=>w==="veel"?"te veel blauwe vakjes":w==="weinig"?"te weinig blauwe vakjes":"de blauwe vakjes liggen niet goed").join(" of ")}).`
     :wy[0]==="veel"?`krijgt ${nY} te veel blauwe vakjes: het moeten er ${Y.c.cnt} zijn, en het worden er ${fixY?"":"minstens "}${lo}.`
     :wy[0]==="weinig"?`kan ${nY} niet meer aan ${Y.c.cnt} blauwe vakjes komen: het worden er ${fixY?"":"hooguit "}${hi}.`
     :Y.c.type===1?`kunnen de blauwe vakjes van ${nY} niet meer aan elkaar liggen, terwijl de haakjes in ${clueTxt(Y.c)} dat vragen.`
     :`liggen de blauwe vakjes van ${nY} juist allemaal aan elkaar, terwijl de streepjes in ${clueTxt(Y.c)} zeggen dat dat niet mag.`;
    return res([i],[ST(s0,null,[i]),ST(tx,X,ux),ST(C+" "+V,Y)],null,`Dit vakje kan dus niet ${col(1-f)} zijn: het is ${col(f)}.`)}}
  const names=keep.map(nmC);
  return res([i],`Hier moet je ${keep.length===2?"twee":"drie"} aanwijzingen samen bekijken: ${lst(names)} (paars omrand). Elk los kan nog op meer manieren, maar samen niet: als dit vakje ${col(1-f)} zou zijn, kunnen ze niet allemaal tegelijk kloppen. Probeer het maar: vul in gedachten de vakjes eromheen in. Dit vakje is dus ${col(f)}.`)}
 return null}
let hexLast={t:0,x:-1,y:-1};
function hexPress(cx,cy,pt0,forcedMode,mouseButton){if(S.type!=="hex"||!S.p)return;const sv=$("#hexsvg").firstElementChild,g=window._hg;if(!sv||!g)return;
 const m=sv.getScreenCTM();if(!m)return;const pt=sv.createSVGPoint();pt.x=cx;pt.y=cy;const p=pt.matrixTransform(m.inverse());
 let bi=-1,bd=1e9;g.cells.forEach((c,i)=>{const d=Math.hypot(c[0]-p.x,c[1]-p.y);if(d<bd){bd=d;bi=i}});
 /* Een lijn kies je met zijn getal. Twee lijnen kunnen bij hetzelfde punt beginnen (bijvoorbeeld recht omhoog en schuin);
    hun getallen staan wel op verschillende plekken, dus het dichtstbijzijnde getal beslist. */
 let bl=-1,ld=1e9;g.lines.forEach(l=>{const d=Math.min(Math.hypot(l[0]-p.x,l[1]-p.y),Math.hypot(l[3]-p.x,l[4]-p.y)+g.sz*.35);if(d<ld){ld=d;bl=l[2]}});
 if(bl>=0&&ld<g.sz*1.05&&ld<bd){hexClue("l"+bl,forcedMode);return}
 if(bi>=0&&bd<g.sz*1.12){hexTap(bi,forcedMode);return}
 if(mouseButton!=="r"&&!S.done)setHexMode(hexMode==="b"?"z":"b")}
/* Alleen pointer-events: vroeger reageerde ook touchstart, waardoor één tik soms twee keer telde (een lijn aan en meteen weer uit). */
$("#hexsvg").addEventListener("pointerdown",e=>{e._hx=true;const mb=mouseLR(e);if(mb==="")return;e.preventDefault();const forced=mb==="r"?(hexMode==="b"?"z":"b"):null;hexPress(e.clientX,e.clientY,e.pointerType,forced,mb)});
$("#hexsvg").addEventListener("touchstart",e=>e.preventDefault(),{passive:false});
$("#sbtn").onclick=()=>$("#side").classList.toggle("open");
document.addEventListener("pointerdown",e=>{const sd=$("#side");if(sd.classList.contains("open")&&!e.target.closest("#side,#sbtn")){sd.classList.remove("open");e._closed=true}},true);
/* Naast het veld tikken (vinger of Pencil) wisselt de stand. Alles wat zelf iets doet (knoppen, menu's, scorebord, hint) telt niet mee;
   de lege ruimte in de kolommen links en rechts wel. */
const BGX="#topbar,#more,#home,#archp,#grid,#mgrid,#mclues,#mpal,#macc,#hexsvg,button,summary,input,label,select,a,.authcover,.uxcover,#side,header,nav,#pick,#hint,#fin,#hm,#cm,#npm,#pbot,#prow,#pmp,#time,#streak,#hexstat,#sbtn";
const twoMode=()=>["bin","star","nono","plus","hex","mur"].includes(S.type)&&S.p&&!S.done;
function pulseEl(el){if(!el)return;el.classList.remove("modeflash");void el.offsetWidth;el.classList.add("modeflash");setTimeout(()=>el.classList.remove("modeflash"),260)}
function flashMode(){const el=S.type==="plus"?(plusMode==="x"?$("#pxb"):$("#pob")):S.type==="nono"?(nonoMode==="x"?$("#nx"):S.nv==="color"?$("#nc"+nonoColorMode):$("#nf")):S.type==="hex"?(hexMode==="b"?$("#mb"):$("#mz")):["bin","star","mur"].includes(S.type)?$("#inputmode .on"):null;pulseEl(el)}
function toggleTwoMode(){if(!twoMode())return false;if(S.type==="bin"||S.type==="star"){S.inputAlt=!S.inputAlt;binLastTap={t:0,i:-1};starLastTap={t:0,i:-1};ub();flashMode()}else if(S.type==="plus")setPlusMode(plusMode==="x"?"o":"x");else if(S.type==="nono"){if(S.nv==="color"){if(nonoMode==="x")setNonoColorMode(nonoColorMode);else setNonoMode("x")}else setNonoMode(nonoMode==="f"?"x":"f")}else if(S.type==="mur"){S.mxm=!S.mxm;murLastTap=null;paintMur();ub();flashMode()}else setHexMode(hexMode==="b"?"z":"b");return true}
document.addEventListener("pointerdown",e=>{if(e._closed||e._hx||!twoMode()||e.button>0||(e.target.closest&&e.target.closest(BGX)))return;e.preventDefault();tdAdd("→ wissel");toggleTwoMode()});
/* Zoals in het Hexcells-veld: iOS niet laten wachten op een mogelijk gebaar (scrollen, dubbeltik-zoom) bij een tik naast het veld.
   Alleen als de pagina niet hoeft te scrollen (anders kun je niet meer scrollen). */
/* Een aanraking van de Apple Pencil (touchType "stylus") naast het veld houden we altijd tegen, ook als de pagina kan scrollen:
   anders wacht iOS bij snelle Pencil-tikken eerst op een mogelijk gebaar en mist hij tikken. Een vinger kan dan nog gewoon scrollen. */
const isStylus=e=>[...(e.changedTouches||[])].some(t=>t.touchType==="stylus");
const bgTouch=e=>{if(!twoMode())return;const t=e.target;if(t.closest&&t.closest(BGX))return;if(document.documentElement.classList.contains("tap")||isStylus(e))e.preventDefault()};
document.addEventListener("touchstart",bgTouch,{passive:false,capture:true});document.addEventListener("touchend",e=>{if(isStylus(e))bgTouch(e)},{passive:false,capture:true});
document.addEventListener("dblclick",e=>{if(twoMode()||S&&S.type==="star")e.preventDefault()},{capture:true});
document.addEventListener("contextmenu",e=>{if(!(twoMode()||S&&["star","bin"].includes(S.type)))return;const t=e.target;if(t&&t.closest&&t.closest("#grid,#hexsvg,#mgrid"))e.preventDefault()},{capture:true});
/* Verborgen tik-meter (5 keer snel op het logo tikken): laat zien welke aanrakingen de iPad doorgeeft, met de tijd ertussen. */
let TD=null,tdTaps=[];const tdLog=[];let tdLast=0;
function tdAdd(s){if(!TD)return;const n=performance.now();tdLog.unshift(String(Math.round(n-tdLast)).padStart(5)+" ms  "+s);tdLast=n;tdLog.length=Math.min(tdLog.length,16);TD.textContent="Tik-meter (5x op logo = uit)\n"+tdLog.join("\n")}
$("header h1").addEventListener("pointerdown",()=>{const n=performance.now();tdTaps=tdTaps.filter(t=>n-t<3000);tdTaps.push(n);if(tdTaps.length>=5){tdTaps=[];if(TD){TD.remove();TD=null}else{TD=document.createElement("div");TD.id="tikdbg";document.body.append(TD);tdLog.length=0;tdAdd("aan")}}});
["pointerdown","pointerup","pointercancel","touchstart","touchend","touchcancel","click","dblclick"].forEach(t=>document.addEventListener(t,e=>{if(!TD)return;const tt=e.changedTouches?[...e.changedTouches].map(x=>x.touchType||"?").join(","):"";const tg=e.target||{};tdAdd(t+" "+(e.pointerType||tt)+" "+(tg.id||(typeof tg.className==="string"?tg.className:"")||tg.tagName||""))},true));
$("#nf").onpointerdown=e=>{e.preventDefault();setNonoMode("f")};$("#nx").onpointerdown=e=>{e.preventDefault();setNonoMode("x")};[1,2,3,4].forEach(q=>$("#nc"+q).onpointerdown=e=>{e.preventDefault();setNonoColorMode(q)});
$("#pxb").onpointerdown=e=>{e.preventDefault();setPlusMode("x")};$("#pob").onpointerdown=e=>{e.preventDefault();setPlusMode("o")};
function setHexMode(m){const ch=hexMode!==m;hexMode=m;ub();if(ch)setTimeout(flashMode,0)}
$("#mb").onpointerdown=e=>{e.preventDefault();setHexMode("b")};$("#mz").onpointerdown=e=>{e.preventDefault();setHexMode("z")};

/* ---- Pluszle ---- */
/* S.cur per vakje: 0 = open, 1 = omcirkeld (blijft zeker staan), 2 = weggestreept.
   Tik = de gekozen stand (standaard ○ omcirkelen), dubbeltik = de andere stand. Nog eens tikken = weer open. Slepen werkt in de gekozen vaste stand. */
let plusMode="o",pd=null,plusLastTap={t:0,i:-1,h:0};
function setPlusMode(m){const ch=plusMode!==m;plusLastTap={t:0,i:-1};plusMode=m;ub();if(ch)setTimeout(flashMode,0)}
/* Kleur per vlak: buren krijgen een andere kleur. */
const PHUE=[54,220,350,150,28,280,190],PNAME=["gele","blauwe","roze","groene","oranje","paarse","turquoise"];
function plusPal(p){const pal=[],W=p.W,used=PHUE.map(()=>0);p.rg.forEach((g,k)=>{const nb=new Set();g.cells.forEach(i=>{const r=i/W|0,c=i%W;[[r-1,c],[r+1,c],[r,c-1],[r,c+1],[r-1,c-1],[r-1,c+1],[r+1,c-1],[r+1,c+1]].forEach(([y,x])=>{if(y<0||x<0||y>=p.H||x>=W)return;const o=p.reg[y*W+x];if(o>=0&&o!==k&&pal[o]!==undefined)nb.add(pal[o])})});
  let h=-1;for(let t=0;t<PHUE.length;t++){const c=(k+t)%PHUE.length;if(nb.has(c))continue;if(h<0||used[c]<used[h])h=c}if(h<0)h=k%PHUE.length;pal[k]=h;used[h]++});return pal}
function plusSetup(){const p=S.p;if(S.pu)return;S.pu=plusUnits(p);S.ppal=plusPal(p);S.pof=Array.from({length:p.W*p.H},()=>[]);S.pu.forEach((u,k)=>u.cells.forEach(i=>S.pof[i].push(k)))}
const plusName=u=>u.kind==="r"?"rij "+(u.k+1):u.kind==="c"?"kolom "+(u.k+1):"het "+PNAME[S.ppal[u.k]]+" vlak";
function rPlus(){const p=S.p,W=p.W,H=p.H,g=$("#grid"),dark=isDark();plusSetup();S.cells=[];S.plab=[];
 g.style.touchAction="none";g.onpointerdown=plusDown;g.onpointermove=plusMove;
 sizeCs(W+1,H+1);g.style.gridTemplateColumns=`repeat(${W+1},${CS}px)`;g.classList.toggle("pdone",!!S.done);
 const tint=k=>`hsl(${PHUE[S.ppal[k]]},${dark?"36%,29%":"70%,88%"})`,edge="3px solid color-mix(in srgb,var(--fg) "+(dark?"50%":"70%")+",transparent)";
 const first=p.rg.map(x=>x.cells[0]);
 for(let r=0;r<=H;r++){for(let c=0;c<W;c++){
   if(r===H){const d=document.createElement("div");d.className="pt pc";d.dataset.ln="c"+c;d.innerHTML="<b>"+p.cs[c]+"</b>";S.plab[H+c]=d;g.append(d);continue}
   const i=r*W+c,k=p.reg[i],d=document.createElement("div");d.className="c pl";d.dataset.i=i;
   d.innerHTML='<span class="pn">'+p.num[i]+"</span>";
   if(k>=0){d.style.background=tint(k);const bd=(y,x)=>y<0||x<0||y>=H||x>=W||p.reg[y*W+x]!==k?edge:"";
    const t=bd(r-1,c),b=bd(r+1,c),l=bd(r,c-1),rt=bd(r,c+1);if(t)d.style.borderTop=t;if(b)d.style.borderBottom=b;if(l)d.style.borderLeft=l;if(rt)d.style.borderRight=rt;
    if(first[k]===i){const e=document.createElement("i");e.className="prb";e.textContent=p.rg[k].t;d.append(e);S.plab[H+W+k]=e}}
   S.cells[i]=d;g.append(d)}
  if(r<H){const d=document.createElement("div");d.className="pt pr";d.dataset.ln="r"+r;d.innerHTML="<b>"+p.rs[r]+"</b>";S.plab[r]=d;g.append(d)}}
 {const cn=document.createElement("div");cn.id="psum";cn.className="pt";cn.innerHTML="<b>Σ</b>";cn.title="Ingedrukt houden: de huidige totalen";g.append(cn)}
 S.cells.forEach((d,i)=>plusCls(d,i));S.pu.forEach((u,k)=>plusLab(k));paintPlusHint()}
function plusCls(d,i){const v=S.cur[i];d.classList.toggle("po",v===1);d.classList.toggle("px",v===2)}
/* De app rekent niet mee: een som krijgt alleen een streep als jij erop tikt. */
/* Een som krijgt vanzelf een streep als alle getallen in die rij/kolom/vlak omcirkeld of weggestreept zijn,
   en wordt rood als de omcirkelde getallen samen al méér zijn dan de som. Alles volgt de vakjes, dus ↶ werkt ook voor de streep. */
function plusLab(k){const e=S.plab[k];if(!e||!S.pu||!S.pu[k])return;const u=S.pu[k],p=S.p;let open=0,o=0;u.cells.forEach(i=>{const v=S.cur[i];if(v===0)open++;else if(v===1)o+=p.num[i]});
 e.classList.toggle("mk",!open);e.classList.toggle("over",o>u.t)}
function plusPaint(i,v){S.cur[i]=v;const d=S.cells[i];if(d){plusCls(d,i);popEl(d)}S.pof[i].forEach(plusLab)}
function plusEnter(j){if(rewindStroke(pd,j,plusPaint))return;
 if(pd.rewound){pd.rewound=false;const origin=pd.path[0];pd.path=[];plusEnter(origin)}
 pd.path.push(j);const o=S.cur[j];if(pd.mode==="add"){if(o===0)plusPaint(j,pd.val)}else if(o===pd.val)plusPaint(j,0);if(S.cur[j]!==o)pd.prev.set(j,o)}
function plusDown(e){const mb=mouseLR(e);if(mb===""||S.type!=="plus"||S.done||e._closed)return;e.preventDefault();if(pd&&pd.pid!==e.pointerId)plusEnd();
 if(e.target.closest&&e.target.closest("#psum")){if(mb==="r")return;plusPeek(true);return}
 const ck=e.target.closest&&e.target.closest("[data-ln]");if(ck){if(mb==="r")return;plusLine(ck.dataset.ln);return}
 S.ng=gridGeo(S.p.W);const i=gridHit(S.ng,e.clientX,e.clientY,S.p.W,S.p.H);if(i<0)return;e._nono=true;
 if(!S.start)S.start=Date.now();invalidateHint();const dbl=mb!=="r"&&plusLastTap.i===i&&plusLastTap.id===S.id&&plusLastTap.h===S.hist.length&&plusLastTap.change===S.hist[S.hist.length-1]&&e.timeStamp-plusLastTap.t<DOUBLE_TAP_MS;let dblBase=null;if(dbl&&plusLastTap.h===S.hist.length&&S.hist.length){const h=S.hist[S.hist.length-1];if(Array.isArray(h)&&h.length===S.cur.length){dblBase=S.hist.pop();S.cur=dblBase.slice();S.redo=[];S.cells.forEach((d,j)=>plusCls(d,j));S.pu.forEach((u,k)=>plusLab(k))}}if(dbl)plusLastTap={t:0,i:-1,h:0};else if(mb==="r")plusLastTap={t:0,i:-1,h:0};begin();if(dblBase)S.gs=dblBase;const old=S.cur[i],active=plusMode==="o"?1:2,val=(mb==="r"||dbl)?(active===1?2:1):active;
 const remove=(mb!=="r"&&!dbl&&old!==0)||old===val;
 pd={last:i,pid:e.pointerId,path:[i],prev:new Map(),val:remove?old:val,mode:remove?"del":"add",dbl,start:i,moved:false};
 const nv=remove?0:val;plusPaint(i,nv);if(nv!==old)pd.prev.set(i,old)}
function plusMove(e){if(!pd||S.type!=="plus"||e.pointerId!==pd.pid)return;const W=S.p.W,i=gridHit(S.ng,e.clientX,e.clientY,W,S.p.H);if(i<0||i===pd.last)return;pd.moved=true;
 const r0=pd.last/W|0,c0=pd.last%W,r1=i/W|0,c1=i%W,n=Math.max(Math.abs(r1-r0),Math.abs(c1-c0));
 for(let k=1;k<=n;k++)plusEnter(Math.round(r0+(r1-r0)*k/n)*W+Math.round(c0+(c1-c0)*k/n));pd.last=i}
function plusUp(e){if(!pd||e.pointerId!==pd.pid)return;const d=pd,remember=!d.moved&&!d.dbl&&e.button!==2;plusEnd();if(remember)plusLastTap={t:e.timeStamp,i:d.start,h:S.hist.length,id:S.id,change:S.hist[S.hist.length-1]};else if(d.dbl||d.moved)plusLastTap={t:0,i:-1,h:0}}
function plusEnd(){pd=null;if(S.type!=="plus")return;const ch=[];if(S.gs)S.cur.forEach((v,i)=>{if(v!==S.gs[i])ch.push(i)});plusAuto(ch);commit();check()}
addEventListener("pointerup",plusUp);addEventListener("pointercancel",plusUp);
/* Na een zet, alleen in de rijen, kolommen en vlakken van de vakjes die je net veranderde: klopt wat er nog staat precies
   (de som wordt lichter), dan worden de open getallen daar omcirkeld. Wegstrepen doet de app nooit voor je: dat rekenwerk is aan jou. */
function plusFix(k){const u=S.pu[k],p=S.p;let ns=0;const U=[];u.cells.forEach(i=>{const v=S.cur[i];if(v!==2)ns+=p.num[i];if(v===0)U.push(i)});
 if(!U.length||ns!==u.t)return false;U.forEach(i=>plusPaint(i,1));return true}
/* Pluszle vult niets vanzelf in: alles doe je met de hand. (plusFix wordt alleen nog niet gebruikt.) */
function plusAuto(ch){}
/* Tik op een som: er komt een schuine streep door (zelf bijhouden welke rij of kolom klaar is). Nog eens tikken haalt hem weg. */
/* Tik op een som: er komt een schuine streep door, en alle open getallen in die rij of kolom worden weggestreept
   (omcirkelde getallen blijven staan). Nog eens tikken haalt alleen de streep weg; ↶ zet de weggestreepte getallen terug. */
function plusLine(id){const p=S.p,W=p.W,H=p.H,k=id[0]==="r"?+id.slice(1):H+ +id.slice(1);invalidateHint();if(!S.start)S.start=Date.now();
 const cells=k<H?Array.from({length:W},(_,c)=>k*W+c):Array.from({length:H},(_,r)=>r*W+(k-H));
 if(!cells.some(i=>S.cur[i]===0))return;
 begin();cells.forEach(i=>{if(S.cur[i]===0)plusPaint(i,2)});commit();plusLab(k);persist();check()}
/* Σ ingedrukt houden: bij elke som staat dan wat er nu nog niet is weggestreept bij elkaar opgeteld. */
let plusPeekOn=false;
function plusPeek(on){if(S.type!=="plus"||!S.plab)return;if(on===plusPeekOn)return;plusPeekOn=on;const p=S.p,W=p.W,H=p.H;
 const cur=(cells)=>cells.reduce((a,i)=>a+(S.cur[i]===2?0:p.num[i]),0);
 S.plab.forEach((e,k)=>{if(!e)return;const b=k<H+W?e.querySelector("b"):e;if(!b)return;
  const t=k<H?p.rs[k]:k<H+W?p.cs[k-H]:p.rg[k-H-W].t,cells=k<H?Array.from({length:W},(_,c)=>k*W+c):k<H+W?Array.from({length:H},(_,r)=>r*W+(k-H)):p.rg[k-H-W].cells;
  if(on){const v=cur(cells);b.textContent=v;e.classList.add("live");e.classList.toggle("lok",v===t)}else{b.textContent=t;e.classList.remove("live","lok")}});
 const ps=$("#psum");if(ps)ps.classList.toggle("on",on)}
addEventListener("pointerup",()=>plusPeek(false));addEventListener("pointercancel",()=>plusPeek(false));
function paintPlusHint(){const h=S.hint;S.cells.forEach((d,i)=>{if(!d)return;d.classList.toggle("ht",!!(h&&h.cells.includes(i)));d.classList.toggle("hr",!!(h&&!h.cells.includes(i)&&h.why.includes(i)))});
 (S.plab||[]).forEach((e,k)=>{if(e)e.classList.toggle("hk",!!(h&&h.unit===k))})}
/* ---- Pluszle-hint: eerst fouten, dan de makkelijkste stap met uitleg waarom ---- */
const nwS=n=>["geen","één","twee","drie"][n]||String(n);
function plusWhyNot(vals,x){if(!vals.length)return x?` (er zijn geen andere open getallen meer)`:"";
 if(x>0&&vals.every(v=>v%2===0)&&x%2)return" (ze zijn allemaal even, dus samen ook altijd even)";
 if(x>0&&Math.min(...vals)>x)return` (ze zijn allemaal groter dan ${x})`;
 const sums=new Set([0]);vals.forEach(v=>[...sums].forEach(s=>sums.add(s+v)));let lo=-1,hi=1e9;sums.forEach(s=>{if(s<x&&s>lo)lo=s;if(s>x&&s<hi)hi=s});
 return lo>0&&hi<1e9?` (je komt wel op ${lo} of op ${hi}, maar nooit op ${x})`:""}
function plusHint(){plusSetup();const p=S.p,cur=S.cur,num=p.num;
 for(let i=0;i<cur.length;i++){
  if(cur[i]===1&&!p.sol[i])return{cells:[i],why:[],set:0,kind:"fix",btn:"Haal het rondje weg",text:`Let op: deze ${num[i]} is omcirkeld, maar hij moet juist weg. Hiermee loopt de puzzel vast. Haal het rondje weg en kijk opnieuw.`};
  if(cur[i]===2&&p.sol[i])return{cells:[i],why:[],set:0,kind:"fix",btn:"Zet hem terug",text:`Let op: deze ${num[i]} is weggestreept, maar hij moet blijven staan. Hiermee loopt de puzzel vast. Zet hem terug en kijk opnieuw.`}}
 let best=null;const consider=h=>{if(!best||h.sc<best.sc)best=h};
 const de=is=>lst(is.map(i=>"de "+num[i]));
 S.pu.forEach((u,k)=>{const L=plusLook(u,cur,num);if(!L.U.length||!L.n)return;
  const keep=[],rem=[];L.U.forEach((i,b)=>{if(L.and>>b&1)keep.push(i);else if(!(L.or>>b&1))rem.push(i)});if(!keep.length&&!rem.length)return;
  const nm=plusName(u),T=u.t,hasO=u.cells.some(i=>cur[i]===1),hasX=u.cells.some(i=>cur[i]===2),need=L.need,m=L.U.length;
  const og=hasO?"open getallen":hasX?"getallen die er nog staan":"getallen";
  const intro=hasO?`${cap(nm)} moet samen ${T} zijn. De omcirkelde getallen zijn samen al ${L.K}, dus de open getallen moeten samen nog ${need} maken.`:`${cap(nm)} moet samen ${T} zijn.`;
  const H={unit:k,why:u.cells,proof:{rule:"combinations",count:L.n}};
  /* Uitleg in stappen, met per stap de getallen die op het bord oplichten. */
  const SP=(o,steps,outro)=>Object.assign(o,{steps:steps.map(s=>s[0]),stepCells:steps.map(s=>s[1]),outro,text:[...steps.map(s=>s[0]),outro].join(" ")}),st1=[intro,u.cells];
  if(need===0){H.proof.rule="complete";consider(SP(Object.assign({sc:m/100,set:2,cells:L.U,btn:"Streep ze weg voor me"},H),[[`Kijk naar ${nm}: die moet samen ${T} zijn.`,u.cells],[`De omcirkelde getallen zijn samen al ${T}: precies genoeg.`,u.cells.filter(i=>cur[i]===1)]],`Dus alle andere getallen in ${nm} moeten weg.`));return}
  if(need===L.s0){H.proof.rule="remaining";consider(SP(Object.assign({sc:m/100,set:1,cells:L.U,btn:"Omcirkel ze voor me"},H),[st1,[`De ${og} zijn samen ook precies ${need}.`,L.U]],`Dus ze moeten allemaal blijven staan.`));return}
  const big=L.U.filter(i=>num[i]>need);
  if(big.length){H.proof.rule="tooLarge";H.proof.excluded=big.length;consider(SP(Object.assign({sc:1+m/100,set:2,cells:big,btn:"Streep "+(big.length===1?"hem":"ze")+" weg voor me"},H),[st1,[`${cap(de(big))} ${big.length===1?"is":"zijn"} groter dan ${need}.`,big]],`Dus ${big.length===1?"die past":"die passen"} er niet meer in: wegstrepen.`));return}
  const mk=keep.filter(i=>L.s0-num[i]<need).sort((a,b)=>num[b]-num[a]);
  if(mk.length){const i=mk[0];H.proof.rule="essential";consider(SP(Object.assign({sc:2+m/100,set:1,cells:[i],btn:"Omcirkel hem voor me"},H),[st1,[`Zonder de ${num[i]} zijn de andere ${og} samen maar ${L.s0-num[i]}, en dat is minder dan ${need}.`,L.U.filter(j=>j!==i)]],`Dus de ${num[i]} moet blijven staan.`));return}
  /* Combinaties: bij weinig manieren noemen we ze allemaal, anders "stel dat ..." voor één getal. */
  const ways=new Map();for(let x=0;x<1<<m;x++)if(L.S[x]===need){const vs=[];L.U.forEach((i,b)=>{if(x>>b&1)vs.push(num[i])});vs.sort((a,b)=>b-a);ways.set(vs.length===1?(L.U.filter(j=>num[j]===vs[0]).length>1?"alleen met een "+vs[0]:"alleen de "+vs[0]):vs.join(" + "),1)}
  const vals=L.U.map(i=>num[i]).join(", "),wl=[...ways.keys()],nW=wl.length;H.proof.count=nW;
  if(nW<=3){const pre=`Met de ${og} (${vals}) kun je ${need} maar op ${nW===1?"één manier":nwS(nW)+" manieren"} maken: ${lst(wl)}.`;
   if(rem.length)consider(SP(Object.assign({sc:3+m/100+nW/1000,set:2,cells:rem,btn:"Streep "+(rem.length===1?"hem":"ze")+" weg voor me"},H),[st1,[pre,L.U]],`${cap(de(rem))} ${rem.length===1?"zit":"zitten"} ${nW===1?"daar niet in":nW===2?"in geen van beide":"in geen van de drie"}, dus ${rem.length===1?"die moet":"die moeten"} weg.`));
   else consider(SP(Object.assign({sc:3+m/100+nW/1000,set:1,cells:keep,btn:"Omcirkel "+(keep.length===1?"hem":"ze")+" voor me"},H),[st1,[pre,L.U]],`${cap(de(keep))} ${keep.length===1?"zit":"zitten"} ${nW===1?"daarin":nW===2?"in allebei":"in alle drie"}, dus ${keep.length===1?"die blijft":"die blijven"} staan.`));return}
  const i=rem.length?rem[0]:keep[0],v=num[i],oth=L.U.filter(j=>j!==i).map(j=>num[j]),ov=oth.join(", ");
  if(rem.length){H.proof.rule="cannotInclude";const oc=L.U.filter(j=>j!==i);consider(SP(Object.assign({sc:3.5+m/100,set:2,cells:[i],btn:"Streep hem weg voor me"},H),[st1,[`Stel dat de ${v} blijft staan. Dan moeten de andere ${og} (${ov}) samen nog ${need-v} maken.`,oc],[`Dat lukt met geen enkele combinatie${plusWhyNot(oth,need-v)}.`,oc]],`Dus de ${v} moet weg.`))}
  else{H.proof.rule="cannotExclude";const oc=L.U.filter(j=>j!==i);consider(SP(Object.assign({sc:3.5+m/100,set:1,cells:[i],btn:"Omcirkel hem voor me"},H),[st1,[`Stel dat de ${v} weg zou gaan. Dan moeten de andere ${og} (${ov}) samen ${need} maken.`,oc],[`Dat lukt met geen enkele combinatie${plusWhyNot(oth,need)}.`,oc]],`Dus de ${v} moet blijven staan.`))}});
 if(!best){const j=p.sol.findIndex((v,i)=>cur[i]===0&&!v);if(j<0)return null;return{cells:[j],why:[],set:2,kind:"reveal",btn:"Streep hem weg voor me",text:`Hier kan ik geen korte redenering voor vinden. Deze ${num[j]} moet weg.`}}
 return Object.assign({kind:"tech"},best)}

/* ---- Ongedaan maken / opnieuw / reset ---- */
function ub(){setTimeout(()=>{try{syncA11y()}catch(e){}},0);ub0()}
function ub0(){const set=(id,v)=>{$(id).disabled=!!v};const off=!S.p||S.done;{const pb=$("#potb"),nw=$("#notewipe"),hasNotes=!!(S.nt&&Object.keys(S.nt).some(k=>S.nt[k]));if(pb){pb.style.display=NOTET.includes(S.type)?"":"none";pb.disabled=off;if(off&&potlood)setPotlood(false);pb.classList.toggle("on",potlood)}if(nw){nw.style.display=NOTET.includes(S.type)&&hasNotes?"":"none";nw.disabled=off}}
 if(typeof syncInputModes==="function"&&$("#inputmode"))syncInputModes();const hx=S.type==="hex";$("#chk").style.display=["bin","star","nono","kak","mur","plus"].includes(S.type)?"":"none";set("#chk",off);$("#hintb").style.display=HINTT.includes(S.type)?"":"none";set("#hintb",off);for(const k of["#undo","#redo","#reset"])$(k).style.display=hx?"none":"";$("#tools").style.display=hx?"none":"";$("#mb").style.display=$("#mz").style.display=hx?"":"none";$("#hexbtns").style.display=hx?"":"none";$("#hexstat").style.display=hx?"":"none";$("#hexbtns").classList.toggle("mz",hexMode==="z");$("#hexstat").classList.toggle("mz",hexMode==="z");$("#nmode").style.display=S.type==="nono"?"":"none";const ncol=S.type==="nono"&&S.nv==="color";$("#nmode").classList.toggle("ncolor",ncol);$("#nf").style.display=ncol?"none":"";$("#nf").classList.toggle("on",!ncol&&nonoMode==="f");$("#nx").classList.toggle("on",nonoMode==="x");for(let q=1;q<=4;q++){const b=$("#nc"+q);b.style.display=ncol&&S.p&&q<=S.p.K?"flex":"none";b.classList.toggle("on",ncol&&nonoMode==="f"&&nonoColorMode===q)}$("#grid").classList.toggle("ncolor",ncol);$("#grid").classList.toggle("nx",S.type==="nono"&&nonoMode==="x");$("#grid").classList.toggle("nf",S.type==="nono"&&!ncol&&nonoMode==="f"&&!S.done);$("#pmode").style.display=S.type==="plus"?"":"none";$("#pxb").classList.toggle("on",plusMode==="x");$("#pob").classList.toggle("on",plusMode==="o");$("#grid").classList.toggle("pom",S.type==="plus"&&plusMode==="o"&&!S.done);$("#grid").classList.toggle("pxm",S.type==="plus"&&plusMode==="x"&&!S.done);$("#mb").classList.toggle("on",hexMode==="b");$("#mz").classList.toggle("on",hexMode==="z");$("#hexsvg").classList.toggle("mb",hexMode==="b");$("#hexw").classList.toggle("mz",hexMode==="z");$("#hexsvg").classList.toggle("mz",hexMode==="z");set("#undo",off||!S.hist||!S.hist.length);set("#redo",off||!S.redo||!S.redo.length);set("#reset",off)}
function begin(){S.gs=S.cur.slice()}
function commit(){if(S.gs&&S.gs.join()!==S.cur.join()){S.hist.push(S.gs);S.redo=[];pingBusy()}S.gs=null;ub();paintNotes()}
function initCur(){const p=S.p;return S.type==="bin"?p.giv.slice():Array(S.type==="kak"||S.type==="nono"||S.type==="plus"?p.W*p.H:p.N*p.N).fill(S.type==="mur"?-1:0)}
function undo(){if(S.done||!S.p||!S.hist.length)return;invalidateHint();
 if(S.type==="m24"){S.redo.push(S.tiles);S.tiles=S.hist.pop();S.a=-1;S.op="";rM24();return}
 const h=S.hist.pop();
 if(h&&h.hexClue){S.redo.push({hexClue:h.hexClue,from:S.cs[h.hexClue]||0});if(h.from)S.cs[h.hexClue]=h.from;else delete S.cs[h.hexClue];rHex();ub();persist();UX.board();return}
 if(h&&h.notes){S.redo.push(h);noteApplyChanges(h.changes,false);paintNotes();persist();ub();return}
 if(h&&h.note){S.redo.push(h);noteApplyChanges([h],false);paintNotes();persist();ub();return}
 S.redo.push(S.cur.slice());S.cur=h;S.rd=S.cd=S.pick=null;render();persist()}
function redo(){if(S.done||!S.p||!S.redo.length)return;invalidateHint();
 if(S.type==="m24"){S.hist.push(S.tiles);S.tiles=S.redo.pop();S.a=-1;S.op="";rM24();return}
 const h=S.redo.pop();
 if(h&&h.hexClue){S.hist.push({hexClue:h.hexClue,from:S.cs[h.hexClue]||0});if(h.from)S.cs[h.hexClue]=h.from;else delete S.cs[h.hexClue];rHex();ub();persist();UX.board();return}
 if(h&&h.notes){S.hist.push(h);noteApplyChanges(h.changes,true);paintNotes();persist();ub();return}
 if(h&&h.note){S.hist.push(h);noteApplyChanges([h],true);paintNotes();persist();ub();return}
 S.hist.push(S.cur.slice());S.cur=h;S.rd=S.cd=S.pick=null;render();check();persist()}
function reset(){if(S.done||!S.p)return;clearHint();
 if(S.type==="m24"){setRound();rM24();return}
 const z=initCur();if(z.join()===S.cur.join())return;
 S.hist.push(S.cur.slice());S.redo=[];S.cur=z;S.nt={};S.rd=S.cd=S.pick=null;S.sel=-1;render()}
$("#potb").onclick=()=>setPotlood(!potlood);$("#notewipe").onclick=clearAllNotes;function bindFastHistoryButton(id,fn){const b=$(id);let fastAt=0,clickAt=-1e9;b.onpointerdown=e=>{if(e.pointerType!=="touch"&&e.pointerType!=="pen")return;e.preventDefault();const t=performance.now();fastAt=t;if(t-clickAt<100)return;fn()};b.onclick=()=>{const t=performance.now();if(t-fastAt<500)return;clickAt=t;fn()}}bindFastHistoryButton("#undo",undo);bindFastHistoryButton("#redo",redo);$("#reset").onclick=reset;
/* Reset is op touchscreens makkelijk per ongeluk te raken. Bij echte voortgang moet je daarom twee keer tikken. */
let resetArm=0;
function disarmReset(){if(resetArm){clearTimeout(resetArm);resetArm=0}const b=$("#reset");if(!b)return;b.classList.remove("arm");const sp=b.querySelector("span:not(.ic)")||b.querySelector("span");if(sp)sp.textContent="Reset"}
function safeReset(){if(S.done||!S.p)return;let changed=false;
 if(S.type!=="m24"&&S.cur){const z=initCur();changed=z.length===S.cur.length&&z.some((v,i)=>v!==S.cur[i])}
 changed=changed||!!(S.nt&&Object.keys(S.nt).length)||(S.type==="m24"&&!!(S.hist&&S.hist.length));
 if(!changed){reset();return}
 if(resetArm){disarmReset();reset();const m=$("#msg");m.classList.remove("good","warn");m.textContent="Bord opnieuw begonnen";setTimeout(()=>{if(m.textContent==="Bord opnieuw begonnen")m.textContent=""},1800);return}
 const b=$("#reset");b.classList.add("arm");const sp=b.querySelector("span:not(.ic)")||b.querySelector("span");if(sp)sp.textContent="Nogmaals";const m=$("#msg");m.classList.remove("good");m.classList.add("warn");m.textContent="Nogmaals op Reset tikken om het bord te wissen";
 resetArm=setTimeout(()=>{resetArm=0;b.classList.remove("arm");if(sp)sp.textContent="Reset";if(m.textContent.includes("Nogmaals op Reset")){m.textContent="";m.classList.remove("warn")}},2600)}
$("#reset").onclick=safeReset;

/* ---- Maak 24 ---- */
function setRound(){S.tiles=S.p.rounds[S.r].map(v=>[v,1]);S.a=-1;S.op="";S.hist=[];S.redo=[]}
const tx=f=>f[1]===1?String(f[0]):f[0]+"/"+f[1];
function rM24(){const m=$("#m24");m.innerHTML="";ub();
 const h=document.createElement("div");h.className="mut";h.textContent=S.done?"Alle 5 rondes klaar!":"Ronde "+(S.r+1)+" van 5";m.append(h);
 if(S.done)return;
 const tl=document.createElement("div");tl.id="tl";
 S.tiles.forEach((f,i)=>{const b=document.createElement("button");b.textContent=tx(f);if(i===S.a)b.classList.add("on");b.onpointerdown=e=>{e.preventDefault();tileTap(i)};tl.append(b)});
 const ops=document.createElement("div");ops.id="ops";
 [["+","+"],["-","−"],["*","×"],["/","÷"]].forEach(([o,l])=>{const b=document.createElement("button");b.textContent=l;if(S.op===o)b.classList.add("on");b.onpointerdown=e=>{e.preventDefault();if(S.a>=0){S.op=S.op===o?"":o;rM24()}};ops.append(b)});
 m.append(tl,ops)}
function tileTap(i){if(S.done)return;if(!S.start)S.start=Date.now();
 if(S.a<0||!S.op){S.a=i;rM24();return}
 if(i===S.a){S.a=-1;S.op="";rM24();return}
 const z=ap(S.tiles[S.a],S.tiles[i],S.op);
 if(!z){$("#msg").textContent="Delen door 0 kan niet";return}
 $("#msg").textContent="";
 S.hist.push(S.tiles);S.redo=[];const a=S.a;S.tiles=S.tiles.filter((_,k)=>k!==a&&k!==i).concat([z]);S.a=-1;S.op="";
 if(S.tiles.length===1){
  if(z[0]===24&&z[1]===1){S.r++;if(S.r>=5){finish();rM24();return}setRound();$("#msg").textContent="Goed! Volgende ronde"}
  else{S.mist=(S.mist||0)+1;$("#msg").textContent="Dat is "+tx(z)+", geen 24. Probeer opnieuw.";S.tiles=S.hist[0];S.hist=[]}}
 rM24()}


/* ---- Potlood: kleine aantekeningen (Binair, Star Battle, Nonogram, Murdoku). Ze tellen niet mee en de app kijkt er niet naar. ---- */
let potlood=false;const MNX=1<<20;const NOTET=["bin","star","mur"];
function noteVal(i){return S.nt&&S.nt[i]||0}
function noteRaw(i,v){if(!S.nt)S.nt={};const old=noteVal(i);if(old===v)return null;if(v)S.nt[i]=v;else delete S.nt[i];return{i,from:old,to:v}}
function noteApplyChanges(changes,to){if(!S.nt)S.nt={};for(const c of changes){const v=to?c.to:c.from;if(v)S.nt[c.i]=v;else delete S.nt[c.i]}}
function noteSet(i,v){const c=noteRaw(i,v);if(!c)return;
 /* Eén tik blijft één undo-stap; een nieuwe sleepactie wordt hieronder als één groep bewaard. */
 S.hist.push({note:1,...c});S.redo=[];pingBusy();if(!S.start)S.start=Date.now();invalidateHint();paintNotes();persist();ub()}
function noteDragWrite(d,i,v){if(!d.nchanges)d.nchanges=new Map();const old=noteVal(i);if(old===v)return;let c=d.nchanges.get(i);if(!c){c={i,from:old,to:v};d.nchanges.set(i,c)}else c.to=v;noteRaw(i,v);paintNotes()}
function noteDragRestore(d,i){const c=d.nchanges&&d.nchanges.get(i);if(c){noteRaw(i,c.from);c.to=c.from}}
function noteFinish(d,group){const ch=d&&d.nchanges?[...d.nchanges.values()].filter(c=>c.from!==c.to):[];if(!ch.length){paintNotes();persist();ub();return}
 S.hist.push(group?{notes:1,changes:ch}:{note:1,...ch[0]});S.redo=[];pingBusy();if(!S.start)S.start=Date.now();invalidateHint();paintNotes();persist();ub()}
function clearAllNotes(){if(S.done||!S.p||!S.nt)return;const ch=Object.keys(S.nt).filter(k=>S.nt[k]).map(k=>({i:+k,from:S.nt[k],to:0}));if(!ch.length)return;S.hist.push({notes:1,changes:ch});S.redo=[];S.nt={};invalidateHint();paintNotes();persist();ub()}
function paintNotes(){if(!S.p||!S.nt)return;const t=S.type;
 if(t==="mur"){if(!S.mcells)return;const dark=isDark(),N=S.p.N,rc=Array(N).fill(0),cc=Array(N).fill(0),placed=new Set();S.cur.forEach((v,i)=>{if(v>=0){rc[i/N|0]++;cc[i%N]++;placed.add(v)}});
  /* Aantekeningen in vakjes die vanzelf zijn afgekruist (rij of kolom van een geplaatst persoon) even verbergen; haal je die persoon weg, dan komen ze terug. */
  S.mcells.forEach((d,i)=>{let e=d.querySelector(".mnt");const raw=noteVal(i);let v=raw&MNX;S.p.ppl.forEach((_,s)=>{if(!placed.has(s)&&raw&(1<<s))v|=1<<s});const show=v&&S.cur[i]===-1&&(!autoCrossOn()||(!rc[i/N|0]&&!cc[i%N]));
   if(!show){if(e)e.remove();return}if(!e){e=document.createElement("span");e.className="mnt";d.append(e)}
   e.classList.toggle("nxo",v===MNX);const h=(v&MNX?'<i class="mnx">×</i>':"")+S.p.ppl.map((nm,s)=>v&(1<<s)?`<b style="color:${s===S.p.V?"var(--fg)":`hsl(${MHUE[s]},62%,${dark?"62%":"40%"})`}">${nm[0]}</b>`:"").join("");if(e.innerHTML!==h)e.innerHTML=h});return}
 if(!["bin","star","nono"].includes(t)||!S.cells)return;
 S.cells.forEach((d,i)=>{if(!d)return;let e=d.querySelector(".nt");const raw=noteVal(i),v=t==="star"?noteDisp(i):raw;
  const empty=t==="bin"?S.cur[i]<0&&S.p.giv[i]<0:t==="star"?disp(i)===0:S.cur[i]===0;
  if(!v||!empty||S.done){if(e)e.remove();return}
  if(!e){e=document.createElement("span");e.className="nt";d.append(e)}
  const h=t==="bin"?(v===1?SX:SO):"";if(e.dataset.v!==String(v)||e.dataset.raw!==String(raw)){e.dataset.v=v;e.dataset.raw=raw;e.innerHTML=h;e.classList.toggle("dot",t==="nono");e.classList.toggle("nx",t==="star"&&v===1);e.classList.toggle("ns",t==="star"&&v===2)}})}
/* Lang indrukken (ca. 0,4 s, zonder te bewegen) op een vakje: de gewone zet wordt teruggedraaid en er komt een aantekening. */
let LP=null;
function lpStart(e,fire){lpCancel();LP={pid:e.pointerId,x:e.clientX,y:e.clientY,t:setTimeout(()=>{const l=LP;LP=null;if(l&&!S.done)fire()},400)}}
function lpCancel(){if(LP){clearTimeout(LP.t);LP=null}}
addEventListener("pointermove",e=>{if(LP&&e.pointerId===LP.pid&&Math.hypot(e.clientX-LP.x,e.clientY-LP.y)>10)lpCancel()},true);
addEventListener("pointerup",e=>{if(LP&&e.pointerId===LP.pid)lpCancel()},true);addEventListener("pointercancel",()=>lpCancel(),true);
function lpNote(i){const t=S.type;
 if(t==="bin"){if(S.p.giv[i]<0&&S.cur[i]<0)noteSet(i,S.nt[i]===1?2:S.nt[i]===2?0:1)}
 else if(t==="star"){if(disp(i)===0){const v=noteDisp(i);noteSet(i,v===0?1:v===1?2:0)}}
 else if(t==="nono"){if(S.cur[i]===0)noteSet(i,S.nt[i]?0:1)}
 else if(t==="mur"){paintMur();if(S.cur[i]!==-1||murBlocked(S.p,i))return;if(!(S.ms>=0)){const m=$("#msg");m.textContent="Kies eerst iemand onderaan voor een aantekening.";setTimeout(()=>{if(m.textContent.startsWith("Kies eerst"))m.textContent=""},2000);return}noteSet(i,(S.nt[i]||0)^(1<<S.ms))}
 const d=t==="mur"?S.mcells&&S.mcells[i]:S.cells&&S.cells[i];if(d)popEl(d)}
function setPotlood(on){potlood=!!on;setTimeout(()=>{try{syncA11y()}catch(e){}},0);const b=$("#potb");if(b)b.classList.toggle("on",potlood);document.body.classList.toggle("potlood",potlood)}
/* ---- Murdoku ---- */const MHUE=[350,28,140,205,265,48,175];
const solCur=p=>{const c=Array(p.N*p.N).fill(-1);p.sol.forEach((cell,s)=>{c[cell]=s});return c};
const murM=p=>({N:p.N,V:p.V,reg:p.reg,obj:p.obj.map(t=>t?{t}:null),gc:p.gc,sx:p.gen,fl:p.fl,gr:p.gr,oid:p.nx?murOid(p.N,p.mo||{}):null});
const murTok=(p,s,dark)=>s===p.V?`<span class="tok vt">${murTag(p,s)}</span>`:`<span class="tok" style="background:hsl(${MHUE[s]},62%,${dark?"50%":"45%"})">${murTag(p,s)}</span>`;
const murBlocked=(p,i)=>!!p.obj[i]&&!MOBJ[p.obj[i]].seat;
let MURFIX=0,MURMS=0,murLastTap=null;
function rMur(){if(S._murMS){MURFIX=0;MURMS=S._murMS;rMur0();return}MURFIX=0;MURMS=0;rMur0();if(!PHONE&&$("#stage").clientWidth>=640){const ov=$("#mur").getBoundingClientRect().bottom-(innerHeight-12);if(ov>2){MURFIX=Math.ceil(ov/S.p.N)+1;MURMS=0;rMur0()}}S._murMS=MURMS}
function rMur0(){const p=S.p,N=p.N,m=$("#mur");m.innerHTML="";S.mcells=[];const dark=isDark();
 const top=m.getBoundingClientRect().top+(window.scrollY||0),sw=$("#stage").clientWidth,wide=sw>=640;
 const pbh=$("#pbot")?$("#pbot").offsetHeight:0,availH=innerHeight-(m.getBoundingClientRect().top)-pbh-HINTPAD;
 const ms=MURMS|| (PHONE?Math.max(HINTPAD?20:30,Math.min(Math.floor((sw-8)/N),Math.floor(HINTPAD?(availH-14)/N:availH*.55/N))):Math.max(40,Math.min(100,wide?Math.min(Math.floor((availBot()+14-top-(NIEUW?165:150))/N)-MURFIX,Math.floor((sw-330)/N)):Math.floor((sw-8)/N))));MURMS=ms;
 const main=document.createElement("div");main.id="mmain";const g=document.createElement("div");g.id="mgrid";g.style.gridTemplateColumns=`repeat(${N},${ms}px)`;g.style.setProperty("--ms",ms+"px");g.style.setProperty("--th",p.th!=null?p.th:215);
 const first=[],vert=[];{/* Naam van de ruimte op een plek waar hij past: het eerste vakje met genoeg ruimte naar rechts (anders het breedste stuk). */
  const fs=Math.max(10,ms*.16),runOf=i=>{let n=1;while(i%N+n<N&&p.reg[i+n]===p.reg[i])n++;return n},best=[];
  p.reg.forEach((k,i)=>{const need=Math.ceil((p.rooms[k].length*fs*.75+10)/ms),run=runOf(i),sc=Math.min(run,need);if(best[k]===undefined||sc>best[k]){best[k]=sc;first[k]=i}});
  /* Past de naam nergens naast elkaar (smalle strook), zet hem dan rechtop langs de strook. */
  const dn=i=>{let n=1;while(i+n*N<N*N&&p.reg[i+n*N]===p.reg[i])n++;return n};p.reg.forEach((k,i)=>{const need=Math.ceil((p.rooms[k].length*fs*.75+10)/ms);if(best[k]<need&&dn(i)>Math.max(best[k],vert[k]||0)){vert[k]=dn(i);first[k]=i}})}
 const thick=(p.scene?"4px":"2.5px")+" solid var(--fg)",thin="1px solid color-mix(in srgb,var(--fg) "+(p.scene?26:16)+"%,transparent)",edge=(i,j)=>p.reg[j]!==p.reg[i]?thick:thin;
 const murCont=new Set();if(p.mo)for(const s in p.mo){const[dr,ln]=p.mo[s];for(let a=1;a<ln;a++)murCont.add(+s+a*(dr==="v"?N:1))}
 for(let i=0;i<N*N;i++){const k=p.reg[i],r=i/N|0,c=i%N,d=document.createElement("div");d.className="mc";d.dataset.i=i;
  d.style.backgroundColor=`hsl(${p.hues?p.hues[k]:HUES[k]},${dark?Math.min(30,p.sats&&p.sats[k]!=null?p.sats[k]:30)+"%,30%":(p.sats&&p.sats[k]!=null?p.sats[k]:50)+"%,87%"})`;if(p.scene)d.classList.add("tx-"+murTex(p.rooms[k]));
  {const gt=p.obj[i]==="water"||p.obj[i]==="boot"?3:p.gr?p.gr[i]:0;if(gt){d.classList.remove("tx-"+murTex(p.rooms[k]));d.classList.add(["","tx-pad","tx-zand","tx-water"][gt]);d.style.backgroundColor=["","hsl(28,22%,","hsl(45,60%,","hsl(200,55%,"][gt]+(dark?["","36%)","30%)","30%)"][gt]:["","62%)","80%)","70%)"][gt])}}
  if(p.fl&&p.fl[i]){const id=p.fl[i];d.classList.add("rug");/* Eén kleed over alle vakjes, getekend vanuit het vakje linksboven. */
   if(!(r>0&&p.fl[i-N]===id)&&!(c>0&&p.fl[i-1]===id)){let w=1,h=1;while(c+w<N&&p.fl[i+w]===id)w++;while(r+h<N&&p.fl[i+h*N]===id)h++;const g=document.createElement("span");g.className="rugo"+(h>w?" vr":"");g.style.setProperty("--rw",w);g.style.setProperty("--rh",h);d.append(g)}}
  /* Geen eigen buitenmuur: de gekleurde rand om het bord is de buitenkant (zoals bij alle puzzels). */
  d.style.borderTop=r===0?"0":edge(i,i-N);d.style.borderBottom=r===N-1?"0":edge(i,i+N);d.style.borderLeft=c===0?"0":edge(i,i-1);d.style.borderRight=c===N-1?"0":edge(i,i+1);
  if(first[k]===i){const l=document.createElement("span");l.className="rl";l.textContent=p.rooms[k];l.title=p.rooms[k];if(vert[k]){l.classList.add("vv");l.style.maxHeight=(vert[k]*ms-8)+"px"}else{let run=1;while(c+run<N&&p.reg[i+run]===k)run++;l.style.maxWidth=(run*ms-8)+"px"}l.style.overflow="hidden";d.append(l)}
  const t=p.obj[i];if(t&&MOBJ[t].ground){d.classList.add("blk")}else if(t){if(p.scene&&!MOBJ[t].seat)d.classList.add("oc");if(!MOBJ[t].seat)d.classList.add("blk");if(!murCont.has(i)){const e=document.createElement("span"),lo=p.mo&&p.mo[i];const vt=lo&&lo[0]==="v"&&t==="tafel";e.className="ob ot-"+t+(MOBJ[t].seat?" seat":" blk")+(lo?" long"+(vt?" vt":lo[0]==="v"?" v":"")+(lo[2]?" f":""):"");if(lo){e.style.setProperty("--ln",lo[1]);e.innerHTML=murLongIcon(t,lo[1],["gras","zand","steen"].includes(murTex(p.rooms[k])),vt)}else e.innerHTML=murIcon(t,p.scene);e.title=MOBJ[t].n;d.append(e)}}
  const x=document.createElement("span");x.className="mx";x.textContent="×";d.append(x);
  const sl=document.createElement("span");sl.className="slot";d.append(sl);S.mcells[i]=d;g.append(d)}
 main.append(g);const pal=document.createElement("div");pal.id="mpal";
 p.ppl.forEach((nm,s)=>{const b=document.createElement("button");b.className="pb";b.dataset.s=s;b.innerHTML=`${murTok(p,s,dark)}<b>${nm}</b>${s===p.V?uic("slachtoffer"):""}`;pal.append(b)});

 pal.style.maxWidth=Math.max(ms*N,300)+"px";main.append(pal);
 const used=[...new Set(p.obj.filter(Boolean))],st=used.filter(t=>MOBJ[t].seat),bl=used.filter(t=>!MOBJ[t].seat);
 const lg=document.createElement("div");lg.id="mleg";lg.style.maxWidth=Math.max(ms*N,300)+"px";
 lg.innerHTML=(st.length?`Op ${st.map(t=>`<span class="mlegicon ot-${t}" title="${MOBJ[t].n}">${t==="bank"||t==="bed"||t==="auto"?murLongIcon(t,2):murIcon(t,p.scene)}</span>`).join(" ")} kun je zitten. `:"")+(bl.length?`Op ${bl.map(t=>`<span class="mlegicon ot-${t}" title="${MOBJ[t].n}">${t==="bank"||t==="bed"||t==="auto"?murLongIcon(t,2):murIcon(t,p.scene)}</span>`).join(" ")} kan niemand staan. `:"")+(p.gr&&p.gr.includes(1)?`<span class="mlegpad" aria-hidden="true"></span> = het pad. `:"")+(PHONE?"":"<b>Naast</b> = recht ernaast in dezelfde ruimte (niet schuin, niet door een muur)"+(p.nx?". Wie óp een voorwerp zit, zit er niet naast.":"."));
 /* iPhone: de uitleg over de voorwerpen staat in het menu (Uitleg), zodat er meer ruimte is voor de kaartjes. */
 S.murLeg=lg.innerHTML;if(!PHONE)main.append(lg);m.append(main);
 const cl=document.createElement("div");cl.id="mclues";cl.innerHTML=(p.gc&&p.gc.length?`<h2>Algemene aanwijzing</h2>${murGenCard(p)}`:"")+`<h2>Wie was waar?${p.scene?" · "+p.scene:""}</h2>`;const ol=document.createElement("ul");
 p.ppl.forEach((nm,s)=>{const li=document.createElement("li");li.dataset.c=s;li.tabIndex=0;li.setAttribute("role","button");li.setAttribute("aria-pressed",S.str.has(s)?"true":"false");const txt=s===p.V?"<b>Het slachtoffer.</b> Was alleen met de moordenaar.":p.cardTxt[s];
  /* Elke zin apart afstrepen: tik op een zin; tik op de naam voor het hele kaartje. */
  const zs=String(txt).split(/(?<=\.)\s+/);li.dataset.n=zs.length;li.innerHTML=`${murTok(p,s,dark)}<span><b class="cn">${nm}:</b> ${zs.length>1?zs.map((z,k)=>`<span class="zs" data-z="${k}">${z}</span>`).join(" "):txt}</span>`;ol.append(li)});cl.append(ol);
 const acc=document.createElement("div");acc.id="macc";cl.append(acc);m.append(cl);
 g.onpointerdown=e=>{const d=e.target.closest&&e.target.closest("[data-i]");if(!d)return;const mb=mouseLR(e);if(mb==="")return;e.preventDefault();const i=+d.dataset.i,oldMode=S.mxm;
  if(mb==="r")S.mxm=!oldMode;
  const snap={cur:S.cur.slice(),ms:S.ms,h:S.hist.length,r:S.redo.slice(),nt:{...S.nt}};
  const last=murLastTap,dbl=mb!=="r"&&!oldMode&&last&&last.id===S.id&&last.i===i&&last.note===!!potlood&&e.timeStamp-last.t<DOUBLE_TAP_MS&&S.hist.length===last.after&&last.change===S.hist[S.hist.length-1];
  if(dbl){S.cur=last.snap.cur.slice();S.ms=last.snap.ms;S.nt={...last.snap.nt};S.hist.length=last.snap.h;S.redo=[];S.mxm=true;murTap(i);S.mxm=false;murLastTap=null;paintMur();ub();return}
  murTap(i);murLastTap=mb!=="r"&&!oldMode?{id:S.id,i,t:e.timeStamp,note:!!potlood,snap,after:S.hist.length,change:S.hist[S.hist.length-1]}:null;
  if(mb!==null){S.mxm=oldMode;paintMur();return}
  if(!potlood&&!S.mxm&&!S.done)lpStart(e,()=>{if(S.done)return;murLastTap=null;S.cur=snap.cur;S.ms=snap.ms;S.hist.length=snap.h;S.redo=snap.r;ub();lpNote(i)})};
 pal.onpointerdown=e=>{const b=e.target.closest&&e.target.closest("[data-s]");if(!b||S.done)return;e.preventDefault();if(b.dataset.s==="x"){S.mxm=!S.mxm}else{const s=+b.dataset.s,wasCross=S.mxm;S.mxm=false;S.ms=S.ms===s&&!wasCross?-1:s}murLastTap=null;paintMur();ub()};
 const toggleMurClue=(li,z)=>{const c=murCid(li),n=+li.dataset.n||1,ks=[...Array(n).keys()];if(!S.sstr)S.sstr=new Set();
   if(z==null||n<2){if(S.str.has(c))S.str.delete(c);else S.str.add(c);ks.forEach(k=>S.sstr.delete(c+":"+k))}
   else{if(S.str.has(c)){S.str.delete(c);ks.forEach(k=>{if(k!==z)S.sstr.add(c+":"+k)})}else{const id=c+":"+z;if(S.sstr.has(id))S.sstr.delete(id);else S.sstr.add(id);if(ks.every(k=>S.sstr.has(c+":"+k))){S.str.add(c);ks.forEach(k=>S.sstr.delete(c+":"+k))}}}
   li.setAttribute("aria-pressed",S.str.has(c)?"true":"false");paintMur();persist()};let cluePress=null;cl.onpointerdown=e=>{const li=e.target.closest&&e.target.closest("[data-c]");if(!li)return;cluePress={li,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}};cl.onpointermove=e=>{if(!cluePress||e.pointerId!==cluePress.id)return;if(Math.hypot(e.clientX-cluePress.x,e.clientY-cluePress.y)>8)cluePress.moved=true};cl.onpointerup=e=>{if(!cluePress||e.pointerId!==cluePress.id)return;const p0=cluePress;cluePress=null;if(!p0.moved){const zt=e.target.closest&&e.target.closest("[data-z]");toggleMurClue(p0.li,zt&&p0.li.contains(zt)?+zt.dataset.z:null)}};cl.onpointercancel=()=>{cluePress=null};cl.onkeydown=e=>{const li=e.target.closest&&e.target.closest("[data-c]");if(!li||!(e.key==="Enter"||e.key===" "))return;e.preventDefault();toggleMurClue(li)};
 const fit=()=>{const t=cl.getBoundingClientRect().top;if(PHONE)cl.style.maxHeight=Math.max(120,innerHeight-t-pbh-HINTPAD-8)+"px";else if(wide)cl.style.maxHeight=Math.max(260,availBot()+14-t-14)+"px"};fit();
 paintMur()}
/* Algemene aanwijzing: af te strepen als geheel of per zin, net als de kaartjes van personen (sleutel "g"). */
function murCid(el){return el.dataset.c==="g"?"g":+el.dataset.c}
function murGenCard(p){const zs=p.gc.map(g=>g.text).join(" ").split(/(?<=\.)\s+/);return`<div class="mgen" data-c="g" data-n="${zs.length}" tabindex="0" role="button" aria-pressed="${S.str.has("g")}">${zs.length>1?zs.map((z,k)=>`<span class="zs" data-z="${k}">${z}</span>`).join(" "):zs[0]}</div>`}
function murNext(from){const N=S.p.N,pl=new Set(S.cur.filter(v=>v>=0));for(let k=1;k<=N;k++){const s=(from+k)%N;if(!pl.has(s))return s}return -1}
function murTap(i){if(S.done||!S.mcells)return;invalidateHint();const v=S.cur[i];
 /* Potlood: kleine letter van de gekozen persoon in het vakje (nog eens tikken haalt hem weg). */
 if(potlood){if(S.mxm){if(v===-1&&!murBlocked(S.p,i))noteSet(i,(S.nt[i]||0)^MNX);return}
  if(v!==-1||murBlocked(S.p,i)||!(S.ms>=0)){const m=$("#msg");if(!(S.ms>=0)||S.mxm){m.textContent="Kies eerst een naam of zet de kruismodus aan voor een aantekening.";setTimeout(()=>{if(m.textContent.startsWith("Kies eerst"))m.textContent=""},2000)}return}
  noteSet(i,(S.nt[i]||0)^(1<<S.ms));return}
 if(murBlocked(S.p,i)&&v<0&&!S.mxm){const m=$("#msg"),name=MOBJ[S.p.obj[i]].n;m.classList.remove("good");m.classList.add("warn");m.textContent=`Hier kan niemand staan: een ${name} is geen zitplaats.`;setTimeout(()=>{if(!S.done&&m.textContent.includes("geen zitplaats")){m.textContent="";m.classList.remove("warn")}},2400);return}
 /* Kruisjesstand: een kruisje zetten of weghalen (niet op iemand). */
 if(S.mxm){if(v>=0||murBlocked(S.p,i))return;begin();S.cur[i]=v===-2?-1:-2;if(!S.start)S.start=Date.now();commit();paintMur();persist();return}
 /* Tik op iemand op het bord: weghalen, en die persoon is meteen gekozen om ergens anders neer te zetten. */
 if(v>=0){begin();S.cur[i]=-1;S.ms=v;commit();paintMur();persist();return}
 if(S.ms<0||S.ms===undefined)return;
 begin();
 {const old=S.cur.indexOf(S.ms);if(old>=0)S.cur[old]=-1;S.cur[i]=S.ms;if(!S.start)S.start=Date.now();S.ms=murNext(S.ms)}
 commit();paintMur();persist()}
function paintMur(){const p=S.p,N=p.N,dark=isDark();if(!S.mcells||!S.mcells.length)return;
 const rc=Array(N).fill(0),cc=Array(N).fill(0),placed=new Set();S.cur.forEach((v,i)=>{if(v>=0){rc[i/N|0]++;cc[i%N]++;placed.add(v)}});
 const H=S.hint&&S.type==="mur"?S.hint:null;
 S.cur.forEach((v,i)=>{const d=S.mcells[i],sl=d.querySelector(".slot"),was=d.dataset.v||"",nv=v>=0?""+v:"";
  if(was!==nv){d.dataset.v=nv;sl.innerHTML=v>=0?murTok(p,v,dark):"";if(v>=0)popEl(sl)}
  d.classList.toggle("on",v>=0);d.classList.toggle("xm",v===-2);d.classList.toggle("xx",v<0&&!murBlocked(p,i)&&(v===-2||(autoCrossOn()&&(rc[i/N|0]>0||cc[i%N]>0))));
  d.classList.toggle("conf",v>=0&&(rc[i/N|0]>1||cc[i%N]>1));d.classList.toggle("hr",!!H&&H.why.includes(i));d.classList.toggle("ht",!!H&&H.cells.includes(i))});
 document.querySelectorAll("#mpal .pb").forEach(b=>{if(b.dataset.s==="x"){b.classList.toggle("on",!!S.mxm&&!S.done);return}const s=+b.dataset.s;b.classList.toggle("on",S.ms===s&&!S.mxm&&!S.done);b.classList.toggle("placed",placed.has(s))});
 const mg=$("#mgrid");if(mg){mg.classList.toggle("mxmode",!!S.mxm&&!S.done);mg.classList.toggle("pmode",!S.mxm&&!S.done)}
 {const sel=!S.mxm&&!S.done?S.ms:-1;document.querySelectorAll("#mclues [data-c]").forEach(li=>{const c=murCid(li);li.classList.toggle("str",S.str.has(c));{const ss=S.sstr||new Set();let part=false;li.querySelectorAll("[data-z]").forEach(z=>{const on=ss.has(c+":"+z.dataset.z);z.classList.toggle("zx",on);if(on)part=true});li.classList.toggle("part",part&&!S.str.has(c))}li.classList.toggle("hr",!!H&&!!H.cards&&H.cards.includes(c));li.classList.toggle("sel",c===sel)});
  }
 if(typeof syncInputModes==="function"&&$("#inputmode"))syncInputModes();paintNotes();const acc=$("#macc"),allOk=p.sol.every((cell,s)=>S.cur[cell]===s);
 if(S.done){acc.innerHTML=`<div class="mkill">Opgelost! De moordenaar was <b>${p.ppl[p.killer]}</b>: alleen met ${p.ppl[p.V]} ${p.arts[p.reg[p.sol[p.V]]]}.</div>`;return}
 if(allOk){if(!acc.dataset.on){acc.dataset.on="1";acc.innerHTML=`<div class="mq"><b>Iedereen staat op de goede plek.</b><br>Wie is de moordenaar?</div><div class="mbtns"></div>`;
   p.ppl.forEach((nm,s)=>{if(s===p.V)return;const b=document.createElement("button");b.innerHTML=`${murTok(p,s,dark)}${nm}`;
    b.onpointerdown=e=>{e.preventDefault();murAccuse(s)};acc.querySelector(".mbtns").append(b)});setTimeout(()=>{const cl=$("#mclues");if(cl)cl.scrollTop=cl.scrollHeight},50)}}
 else{delete acc.dataset.on;acc.innerHTML=""}}
function murAccuse(s){if(S.done)return;const p=S.p;if(s===p.killer){finish();return}
 S.mist++;const m=$("#msg");m.textContent=p.ppl[s]+" was het niet!";setTimeout(()=>{if(!S.done)m.textContent=""},2500)}
/* Murdoku-hint: eerst foute plaatsingen, dan met dezelfde oplosser als de generator (eerst de makkelijkste regels)
   de eerste persoon die nog maar op één plek kan staan, met de redenen erbij. */
function murHint(){const p=S.p,N=p.N,V=p.V,M=murM(p),nm=s=>p.ppl[s],cell=i=>`rij ${(i/N|0)+1}, kolom ${i%N+1}`,LN=["rij","kolom"],room=k=>p.arts[k],enum_=a=>a.length>1?a.slice(0,-1).join(", ")+" en "+a[a.length-1]:a[0];
 /* Wijs de échte regelovertreding aan: eerst iemand wiens eigen kaartje niet klopt, dan de slachtofferregel (precies één andere persoon in de ruimte), pas daarna de eerste foute plek in rasterrichting. */
 const pos=Array(N).fill(null);S.cur.forEach((v,i)=>{if(v>=0)pos[v]=i});
 const ownBad=q=>p.cd.some(c=>{if(pos[c.p]==null||(c.p!==q&&c.x!==q))return false;if(c.x!=null)return pos[c.x]!=null&&!murE(c,pos,M);if(c.t==="nalone")return pos.every(x=>x!=null)&&!murE(c,pos,M);return !murE(c,pos,M)});
 for(let q=0;q<N;q++)if(pos[q]!=null&&p.sol[q]!==pos[q]&&ownBad(q))return{kind:"fix",cells:[pos[q]],cards:[q],set:-1,short:`Kijk nog eens naar ${q===V?"het slachtoffer":"het kaartje van "+nm(q)}.`,explain:`${nm(q)} staat op een plek die niet bij ${q===V?"de aanwijzing over het slachtoffer":"het eigen kaartje"} past.`,text:`${nm(q)} staat hier niet goed. Kijk nog eens naar ${q===V?"het slachtoffer":"het kaartje van "+nm(q)}.`,btn:`Haal ${nm(q)} hier weg`};
 if(pos[V]!=null){const mates=pos.map((x,q)=>q!==V&&x!=null&&p.reg[x]===p.reg[pos[V]]?q:-1).filter(q=>q>=0),bad=mates.length>1||(pos.every(x=>x!=null)&&mates.length!==1),culprit=mates.find(q=>p.sol[q]!==pos[q]);
  if(bad&&culprit!=null)return{kind:"fix",cells:[pos[culprit]],cards:[V],set:-1,short:`Wie staat er bij ${nm(V)}, het slachtoffer?`,explain:`${nm(V)} was alleen met de moordenaar in ${room(p.reg[pos[V]])}. Nu staan daar ${mates.length} anderen: ${enum_(mates.map(nm))}. Eén van hen past hier niet; ${nm(culprit)} staat hier niet goed.`,text:`${nm(V)} (het slachtoffer) lag ${room(p.reg[pos[V]])} en was daar alleen met de moordenaar. Nu staan er meer mensen in die ruimte. Kijk nog eens naar het kaartje van het slachtoffer.`,btn:`Haal ${nm(culprit)} hier weg`}}
 for(let i=0;i<N*N;i++){const v=S.cur[i];if(v===-2&&p.sol.includes(i)){const w=p.sol.indexOf(i);return{kind:"fix",cells:[i],cards:[w],set:-1,text:`Hier staat een kruisje, maar hier ${w===V?"lag":"stond"} wel iemand. Kijk nog eens waarom je dit vakje had weggestreept.`,btn:"Haal het kruisje weg"}}if(v>=0&&p.sol[v]!==i)return{kind:"fix",cells:[i],cards:[v],set:-1,short:v===V||ownBad(v)?`Kijk nog eens naar ${v===V?"het slachtoffer":"het kaartje van "+nm(v)}.`:`Het kaartje van ${nm(v)} klopt hier wel.`,explain:v===V||ownBad(v)?`${nm(v)} staat op een plek die niet bij ${v===V?"de aanwijzing over het slachtoffer":"het eigen kaartje"} past.`:`${nm(v)} voldoet hier aan het eigen kaartje, maar met deze plek past de rest van de puzzel niet meer. Kijk ook naar de andere kaartjes, de ruimtes, rijen en kolommen.`,text:v===V||ownBad(v)?`${nm(v)} staat hier niet goed. Kijk nog eens naar ${v===V?"het slachtoffer":"het kaartje van "+nm(v)}.`:`Het kaartje van ${nm(v)} klopt op deze plek wel, maar zo past de rest van de puzzel niet meer. Kijk ook naar de andere kaartjes, de ruimtes en rij en kolom.`,btn:`Haal ${nm(v)} hier weg`}}
 const fix=Array(N).fill(-1);S.cur.forEach((v,i)=>{if(v>=0)fix[v]=i});
 if(fix.every(x=>x>=0)){const k=p.reg[p.sol[V]];return{kind:"kill",cells:[p.sol[V]],cards:[V],set:null,text:`Iedereen staat goed. ${nm(V)} (het slachtoffer) lag ${room(k)}. Wie stond daar als enige bij? Dat is de moordenaar.`,btn:"Oké"}}
 const list=a=>a.length>1?a.slice(0,-1).join(", ")+" en "+a[a.length-1]:a[0];
 for(const[st,hold]of[[1,1],[2,1],[3,1],[4,1],[5,1],[1,0],[2,0],[3,0],[4,0],[5,0]]){const r=murSolve(M,p.cd,{st,fix,why:true,hold});if(!r)break;
  /* Kies de persoon met de eenvoudigste uitleg: liefst bezette rijen en kaartjes, zo min mogelijk paren of "stel dat". */
  const pri=(h,w)=>w[0]==="@"?0:w[0]==="#"?(p.cd[+w.slice(1).split("|")[0]].p===h?1:2):w[0]==="G"||w[0]==="V"?3:w[0]==="H"?4:w[0]==="T"?8:5;
  const prune=h=>{const X=r.X?r.X[h]:null,need=new Set(r.W[h].flatMap(w=>(X&&X[w])||[])),pick=[];
   for(const w of r.W[h].slice().sort((a,b)=>pri(h,a)-pri(h,b))){const cs=(X&&X[w])||[];if(!X||cs.some(i=>need.has(i))){pick.push(w);cs.forEach(i=>need.delete(i))}}
   for(const w of pick.slice().reverse()){const rest=pick.filter(x=>x!==w),cov=new Set(rest.flatMap(x=>(X&&X[x])||[]));if(X&&X[w].every(i=>cov.has(i)))pick.splice(pick.indexOf(w),1)}
   return r.W[h].filter(w=>pick.includes(w))};
  const cand=r.ord.filter(s=>fix[s]<0&&r.D[s].length===1&&r.D[s][0]===p.sol[s]);if(!cand.length)continue;
  /* Een "ten zuiden van X"-kaartje is alleen te volgen als X al vaststaat of weinig plekken heeft; anders liever iemand anders eerst. */
  const dep=(h,w)=>{if(w[0]!=="#"||w.includes("|"))return 0;const cd=p.cd[+w.slice(1)];if(cd.x==null||(cd.p!==h&&cd.x!==h))return 0;const v=cd.p===h?cd.x:cd.p;if(fix[v]>=0)return 0;const ds=r.D[v],rs=new Set(ds.map(i=>i/N|0)).size,cl=new Set(ds.map(i=>i%N)).size,ks=new Set(ds.map(i=>p.reg[i])).size;return ds.length===1?1:rs===1||cl===1||ks===1||ds.length<=3||rs===2?3:9};
  const score=h=>prune(h).reduce((m,w)=>m+1+pri(h,w)+dep(h,w),0),ranked=cand.slice().sort((a,b)=>score(a)-score(b));
  const mk=hit=>{
  const at=p.sol[hit],used=[...r.U[hit]],cards=[...new Set([hit,...used.map(j=>p.cd[j].p)])],WH=prune(hit),X=r.X?r.X[hit]:{};
  const byCl=(...q)=>{q=q.filter(x=>x!=null);const ex=typeof q[q.length-1]==="string"?+q.pop().slice(1).split("|")[0]:-1,j=new Set();q.forEach(o=>r.U[o].forEach(x=>j.add(x)));j.delete(ex);if(j.size===1)return ` (${[...j].map(x=>`${nm(p.cd[x].p)}: “${p.cd[x].text.replace(/\.$/,"")}”`).join("; ")})`;const a=[...new Set([...j].map(x=>nm(p.cd[x].p)))];return a.length?` (zie ${a.length>1?"de kaartjes van ":"het kaartje van "}${list(a)})`:""};
  /* Waar kan de ander bij een "ten zuiden van"-kaartje nog staan? Zonder dat blijft de stap een raadsel. */
  const where=v=>{const ds=r.D[v],rs=[...new Set(ds.map(i=>i/N|0))],cl=[...new Set(ds.map(i=>i%N))],ks=[...new Set(ds.map(i=>p.reg[i]))],k=`${nm(v)} kan alleen nog`;
   return ds.length===1?`${k} op ${cell(ds[0])} staan`:rs.length===1?`${k} in rij ${rs[0]+1} staan`+(ks.length===1?`, ${room(ks[0])}`:""):cl.length===1?`${k} in kolom ${cl[0]+1} staan`:ks.length===1?`${k} ${room(ks[0])} staan`:ds.length<=3?`${k} op ${ds.map(cell).join(" of ")} staan`:rs.length===2?`${k} in rij ${rs[0]+1} of ${rs[1]+1} staan`:""};
  const whyV=(v,ex)=>byCl(v,ex);
  const all=[...Array(N*N).keys()],lineC=(d,l)=>all.filter(i=>(d?i%N:i/N|0)===l),roomC=k=>all.filter(i=>p.reg[i]===k);
 /* "Stel dat": laat zien waar de ander nog kon staan en waarom elk van die plekken dan afvalt. */
  let stelCells=[];const stelDat=(ct,w)=>{const f2=fix.slice();f2[hit]=ct;let out=null;
   for(const s2 of[1,2,3,4]){const o={};if(!murSolve(M,p.cd,{st:s2,fix:f2,why:true,out:o})&&o.empty===w&&o.X){out=o;break}}if(!out)return null;
   const xw=out.X[w],ws=out.W[w];const parts=[];stelCells=[];
   for(const r2 of ws){const cs=xw[r2]||[];if(!cs.length)continue;stelCells.push(...cs);const n=cs.length,vk=n===1?cell(cs[0]):n+" vakjes",f=r2.split("|");
    if(f[0][0]==="@"){const q=+f[0].slice(1);parts.push(`${vk} ${n===1?"ligt":"liggen"} in de rij of kolom van ${nm(q)}`)}
    else if(f[0][0]==="#"){const cd=p.cd[+f[0].slice(1)];parts.push(`${vk} ${n===1?"past":"passen"} niet bij ${nm(cd.p)}: “${cd.text.replace(/\.$/,"")}”`)}
    else return null}
   if(!parts.length)return null;return`Dan blijft er voor ${nm(w)} geen plek over: ${list(parts)}.`};
  /* Eenvoudige "stel dat": alle plekken die de ander nog had, liggen in de rij of kolom van dat vakje. */
  const stelKort=(ct,w)=>{const ds=r.D[w].filter(i=>i!==ct),vb=w===V?"liggen":"staan";if(ds.length&&ds.length<=4&&ds.every(i=>(i/N|0)===(ct/N|0)||i%N===ct%N))return`${nm(w)} kan nu nog op ${ds.map(cell).join(" of ")} ${vb}${whyV(w)}. ${ds.length===1?"Dat vakje ligt":"Die liggen allemaal"} in de rij of kolom van ${nm(hit)}, dus dan heeft ${nm(w)} geen plek meer`;
   return`Zet ${nm(hit)} daar in gedachten neer en kijk waar ${nm(w)} dan nog kan ${vb}: nergens meer`};
  const say=w=>{const steps=[],sc=[],add=(s,c)=>{steps.push(s);sc.push(c||[])};const f=w.split("|");const c=f[0];
   if(c[0]==="#"){const cd=p.cd[+c.slice(1)];let t=`${nm(cd.p)}: “${cd.text}”`,cc;if(f[1]!=null&&/^[RS]/.test(f[2])){const v=+f[1],k=+f[2].slice(1);
     t+=f[2][0]==="R"?` ${nm(v)} kan alleen nog ${room(k)} staan${whyV(v,c)}. Dus daar kan ${nm(hit)} niet ${hit===V?"liggen":"staan"}.`:` ${nm(v)} moet ${room(k)} staan, en was daar alleen. Dus daar kan ${nm(hit)} niet staan.`;cc=roomC(k)}
    else if(f[1]!=null&&fix[+f[1]]>=0){const v=+f[1];t+=` ${nm(v)} staat al op ${cell(fix[v])}.`;cc=[fix[v]]}
    else if(f[1]!=null){const v=+f[1],cs=f[2].split(",").map(Number),ks=[...new Set(cs.map(i=>p.reg[i]))];const sr=new Set(cs.map(i=>i/N|0)),scn=new Set(cs.map(i=>i%N)),ln=sr.size===1?`, in rij ${[...sr][0]+1}`:scn.size===1?`, in kolom ${[...scn][0]+1}`:"";t+=ks.length===1&&cs.length>1?` ${nm(v)} kan alleen nog ${room(ks[0])} staan${ln}${whyV(v,c)}.`:cs.length>1&&ln?` ${nm(v)} kan alleen nog${ln.slice(1)} staan${whyV(v,c)}.`:` ${nm(v)} kan alleen nog op ${cs.map(cell).join(" of ")} staan${whyV(v,c)}.`;cc=cs}
    else if(cd.x!=null){const v=cd.p===hit?cd.x:cd.p;if(fix[v]>=0)t+=` ${nm(v)} staat al op ${cell(fix[v])}.`;else{const wv=where(v);if(wv)t+=` ${wv}${whyV(v,c)}.`}}
    else if(cd.x==null&&cd.t!=="alone"&&cd.t!=="nalone")cc=all.filter(i=>{const ps=Array(N).fill(null);ps[cd.p]=i;return murFree(i,M)&&murE(cd,ps,M)});add(t,cc)}
   else if(c==="G"&&(f[2]==="ma"||f[2]==="mb")){const g=p.gc[+f[1]],sx=f[2]==="ma"?f[4]:f[3],w=sx==="v"?"vrouw":"man";const vb=hit===V?["liggen","ligt"]:["staan","staat"];add(f[2]==="ma"?`Algemene aanwijzing: “${g.text}” ${nm(+f[3])} is die ${w} al${fix[+f[3]]>=0?"":byCl(+f[3])}. Dus ${nm(hit)} kan daar niet ook nog ${vb[0]}.`:`Algemene aanwijzing: “${g.text}” Alleen ${nm(hit)} kan daar nog als ${w} ${vb[0]}. Dus ${nm(hit)} ${vb[1]} daar.`,roomC(g.k))}
   else if(c==="G"){const g=p.gc[+f[1]],cc=g.t==="b"?all.filter(i=>murBeside(i,g.T,M)):f[3]!=null?roomC(+f[3]):[];add(f[2]==="a"?(g.t==="b"?`Algemene aanwijzing: “${g.text}” ${fix[+f[3]]>=0?`Dat is al ${nm(+f[3])}`:`Dat moet ${nm(+f[3])} zijn: die kan alleen nog naast ${murA(g.T,[])} ${MOBJ[g.T].n} staan${byCl(+f[3])}`}. Dus naast ${murA(g.T,[])} ${MOBJ[g.T].n} kan ${nm(hit)} niet staan.`:`Algemene aanwijzing: “${g.text}” Alleen ${room(+f[3])} kan nog leeg zijn. Dus daar staat niemand, ook ${nm(hit)} niet.`):(g.t==="b"?`Algemene aanwijzing: “${g.text}” Alleen ${nm(hit)} kan nog naast ${murA(g.T,[])} ${MOBJ[g.T].n} staan.`:`Algemene aanwijzing: “${g.text}” ${room(+f[3])[0].toUpperCase()+room(+f[3]).slice(1)} kan niet leeg zijn, en alleen ${nm(hit)} kan er nog staan. Dus ${nm(hit)} staat daar.`),cc)}
   else if(c==="V2")add(`De moordenaar was alleen met het slachtoffer. Dus het slachtoffer lag niet in een ruimte waar al twee anderen moeten staan.`);
   else if(c==="V0")add(`De moordenaar was alleen met het slachtoffer. Dus het slachtoffer lag niet in een ruimte waar niemand anders kan staan.`);
   else if(c==="V1")add(`Het slachtoffer lag ${room(+f[1])}, en ${nm(hit)} is de enige die daar nog kan staan. Iemand moet daar met het slachtoffer zijn geweest.`,roomC(+f[1]));
   else if(c==="V3")add(`Het slachtoffer lag ${room(+f[1])}, samen met ${nm(+f[2])}. De moordenaar was daar alleen met het slachtoffer, dus verder stond daar niemand.`,roomC(+f[1]));
   else if(c==="H")add(`In ${LN[+f[1]]} ${+f[2]+1} moet iemand staan, en alleen ${nm(hit)} kan daar nog.`,lineC(+f[1],+f[2]));
   else if(c==="P"){const a=+f[4],b=+f[5],dm=+f[1],ky=i=>dm?i%N:i/N|0,one=x=>fix[x]>=0?fix[x]:-1,fa=one(a),fb=one(b),solo=fa>=0&&fb<0?b:fb>=0&&fa<0?a:-1;
    if(solo>=0){const other=solo===a?fa:fb,ls=[+f[2],+f[3]].filter(l=>l!==ky(other));add(`${nm(solo)} kan alleen nog in ${LN[dm]} ${ls[0]+1} staan${byCl(solo)}. Daar kan verder niemand meer staan.`,lineC(dm,ls[0]))}
    else add(`${nm(a)} en ${nm(b)} kunnen alleen in ${LN[dm]} ${+f[2]+1} of ${+f[3]+1} staan. Samen vullen ze die twee ${dm?"kolommen":"rijen"}, dus daar kan verder niemand staan.`,[...lineC(+f[1],+f[2]),...lineC(+f[1],+f[3])])}
   else if(c==="T"){const w=+f[2],ct=+f[1],lg=hit===V?"lag":"stond",ex0=w>=0&&w!==hit?stelDat(ct,w):null,ex=ex0&&ex0.split(/\s+/).length<=30?ex0:null;
    add(ex?`Stel dat ${nm(hit)} op ${cell(ct)} ${lg}. ${ex} Dan heeft ${nm(w)} geen plek meer, dus daar ${lg} ${nm(hit)} niet.`:`Stel dat ${nm(hit)} op ${cell(ct)} ${lg}. ${w>=0&&w!==hit?stelKort(ct,w):"Dan loopt het vast"}. Dus daar ${lg} ${nm(hit)} niet.`,ex?[ct,...stelCells]:[ct])}
   else if(c==="L"){add(`In ${LN[+f[1]]} ${+f[2]+1} en ${+f[3]+1} moeten twee mensen staan, en alleen ${nm(+f[4])} en ${nm(+f[5])} kunnen daar nog komen.`,[...lineC(+f[1],+f[2]),...lineC(+f[1],+f[3])])};return[steps[0]||"",sc[0]||[]]};
    const kort=s=>s.replace(/\s*(Dus daar kan[^.]*|Daar is dus geen plek meer voor anderen|Daar kan verder niemand meer staan|Dus daar (stond|lag)[^.]*|Dus naast[^.]*|Dus \S+ (staat|ligt) naast[^.]*)\.$/,"");
  const occP=WH.filter(w=>w[0]==="@").map(w=>+w.slice(1)),xs=occP.map(o=>fix[o]>=0?fix[o]:r.D[o][0]),
   c0=all.filter(i=>murFree(i,M)&&!xs.some(x=>(i/N|0)===(x/N|0)||i%N===x%N));
  /* Mag hit volgens deze ene reden op vakje i staan? (null = dat valt los niet te zeggen) */
  const ownOk=(w,i)=>{const f=w.split("|");if(f[0]==="H")return(+f[1]?i%N:i/N|0)===+f[2];
   if(f[0]==="G"){const g=p.gc[+f[1]];if(f[2]==="mb")return p.reg[i]===g.k;if(f[2]==="ma")return p.reg[i]!==g.k;if(g.t==="b")return f[2]==="b"?murBeside(i,g.T,M):!murBeside(i,g.T,M);if(f[3]!=null)return f[2]==="b"?p.reg[i]===+f[3]:p.reg[i]!==+f[3];return null}
   if(f[0][0]!=="#")return null;
   {const cd0=p.cd[+f[0].slice(1)];if(f[1]==null&&cd0.x!=null&&(cd0.p===hit||cd0.x===hit)){const v=cd0.p===hit?cd0.x:cd0.p,ds=fix[v]>=0?[fix[v]]:r.D[v];return ds.some(j=>{if(j===i||(j/N|0)===(i/N|0)||j%N===i%N)return false;const ps=Array(N).fill(null);ps[hit]=i;ps[v]=j;return murE(cd0,ps,M)})}}const cd=p.cd[+f[0].slice(1)];
   if(f[1]!=null&&/^[RS]/.test(f[2]))return p.reg[i]!==+f[2].slice(1);
   if(f[1]!=null){const v=+f[1],cs=f[2].split(",").map(Number);return cs.some(j=>{if(j===i||(j/N|0)===(i/N|0)||j%N===i%N)return false;const ps=Array(N).fill(null);ps[hit]=i;ps[v]=j;return murE(cd,ps,M)})}
   if(cd.p!==hit||cd.x!=null||cd.t==="alone"||cd.t==="nalone")return null;const ps=Array(N).fill(null);ps[hit]=i;return murE(cd,ps,M)};
  const own=w=>{const f=w.split("|");return f[0][0]==="#"&&f[1]==null&&p.cd[+f[0].slice(1)].p===hit};
  let anchor=null,cs=c0,anchor2=null;for(const w of WH){if(w[0]==="@"||ownOk(w,at)!==true)continue;const a=c0.filter(i=>ownOk(w,i));if(a.length<cs.length){cs=a;anchor=w}}
  /* Blijven er nog veel vakjes over, neem dan een tweede aanwijzing mee in het begin. */
  if(anchor&&cs.length>6)for(const w of WH){if(w===anchor||w[0]==="@"||ownOk(w,at)!==true)continue;const a=cs.filter(i=>ownOk(w,i));if(a.length<=cs.length/2&&(!anchor2||a.length<cs.length)){cs=a;anchor2=w}}
  /* Eerste duwtje: noem waar je moet beginnen en stel een vraag, zonder het antwoord te geven. */
  /* Het eerste duwtje wijst het kaartje aan waar de tekst over gaat, zodat precies dat kaartje oplicht. */
  const stn=hit===V?"liggen":"staan",af=anchor&&anchor.split("|"),nudgeCards=!anchor||own(anchor)?[hit]:af[0][0]==="#"?[p.cd[+af[0].slice(1)].p]:null,nudge=!anchor?`Kijk naar ${nm(hit)}. Welke rijen, kolommen en ruimtes vallen voor ${nm(hit)} al af?`:
   own(anchor)?`Begin bij ${nm(hit)}: “${p.cd[+anchor.slice(1)].text}” Waar kan ${nm(hit)} dan nog ${stn}?`:
   af[0]==="G"?`Kijk naar de algemene aanwijzing: “${p.gc[+af[1]].text}” Wat betekent die voor ${nm(hit)}?`:
   af[0]==="H"?`Kijk naar ${+af[1]?"kolom":"rij"} ${+af[2]+1}: wie kan daar nog ${stn}?`:
   af[0][0]==="#"?`Kijk naar het kaartje van ${nm(p.cd[+af[0].slice(1)].p)}: “${p.cd[+af[0].slice(1)].text}” Wat zegt dat over ${nm(hit)}?`:`Kijk naar ${nm(hit)}. Waar kan ${nm(hit)} nog ${stn}?`;
  /* Korte uitleg (S40): per stap één reden, "dit, dus dat"; geen vakjes tellen per ruimte en het antwoord pas bij de volledige hint. */
  const pool=all.filter(i=>murFree(i,M)&&(!anchor||ownOk(anchor,i))&&(!anchor2||ownOk(anchor2,i)));
  const steps=[],sc=[],left=new Set(pool),n0=left.size,nog=()=>left.size===1?"Dan blijft er één plek over.":`Dan blijven er nog ${left.size} plekken over.`,cut=g=>{g.forEach(i=>left.delete(i))};
  const cardT=w=>`“${p.cd[+w.slice(1)].text}”`;
  if(anchor){const t=own(anchor)?`${nm(hit)}: ${cardT(anchor)}${anchor2?" En: "+(own(anchor2)?cardT(anchor2):kort(say(anchor2)[0])):""}`:kort(say(anchor)[0])+(anchor2?" "+kort(say(anchor2)[0]):"");
   steps.push(`${t} ${n0===1?"Dat kan maar op één plek.":`Dat kan op ${n0} plekken.`}`);sc.push([...left])}
  /* Welke reden streept welk overgebleven vakje weg? */
  const grp=new Map(),rest0=[...left].filter(i=>i!==at),why=i=>{const w1=WH.filter(w=>w!==anchor&&w!==anchor2&&w[0]!=="@").sort((a,b)=>pri(hit,a)-pri(hit,b));
   return w1.find(w=>ownOk(w,i)===false)||w1.find(w=>(X[w]||[]).includes(i))||null};
  const base=w=>w==="?"?w:w[0]==="G"?w.split("|").slice(0,3).join("|"):w.split("|")[0],firstW=new Map();for(const i of rest0){const w0=why(i)||"?",k=base(w0);if(!firstW.has(k))firstW.set(k,w0);const w=firstW.get(k);if(!grp.has(w))grp.set(w,[]);grp.get(w).push(i)}
  const order=[...grp].sort((a,b)=>a[0]==="?"?1:b[0]==="?"?-1:pri(hit,a[0])-pri(hit,b[0])),ownG=order.filter(([w])=>w!=="?"&&own(w));
  const say1=([w,g])=>{g=g.filter(i=>left.has(i));if(!g.length)return;cut(g);
   steps.push(w==="?"?`De andere aanwijzingen sluiten ${g.length===1?"nog één plek":g.length+" plekken"} uit. ${nog()}`:`${kort(say(w)[0])} ${nog()}`);sc.push(g)};
  ownG.forEach(say1);

  /* Rijen en kolommen van mensen die al op het bord staan. */
  const placed=fix.map((x,q)=>x>=0&&q!==hit?q:-1).filter(q=>q>=0),lines=new Map(),gone=[];
  for(const i of [...left])for(const q of placed){const x=fix[q],k=(i/N|0)===(x/N|0)?`rij ${(x/N|0)+1}`:i%N===x%N?`kolom ${x%N+1}`:null;if(!k)continue;if(!lines.has(k))lines.set(k,q);gone.push(i);break}
  if(gone.length){cut(gone);const ls=[...lines].map(([k,q])=>`${k} is al van ${nm(q)}`),t=ls.length>2?`De rijen en kolommen van ${list([...new Set(lines.values())].map(nm))} zijn al bezet.`:ls.join(", en ")[0].toUpperCase()+ls.join(", en ").slice(1)+".";
   steps.push(anchor?`${t} ${nog()}`:`Kijk waar ${nm(hit)} nog kan ${stn}. ${t} ${nog()}`);sc.push(gone)}
  else if(!anchor){steps.push(`Kijk waar ${nm(hit)} nog kan ${stn}. ${nog()}`);sc.push([...left])}
  order.filter(e=>!ownG.includes(e)).forEach(say1);
  /* Te veel stappen? Voeg de eerste twee samen, zodat de uitleg hooguit drie regels blijft. */
  while(steps.length>3){const a0=steps[0].replace(/ Dat kan (maar )?op [^.]*\.$/,""),nm0=a0.match(/^[^:“]+: /);steps.splice(0,2,a0+" "+(nm0&&steps[1].startsWith(nm0[0])?"En: "+steps[1].slice(nm0[0].length):steps[1]));sc.splice(0,2,[...sc[0],...sc[1]])}
  /* Volledige hint: alleen de conclusie, in woorden. */
  const ob=M.obj[at]&&M.obj[at].t,seat=ob&&MOBJ[ob]&&MOBJ[ob].seat,rr=at/N|0,cc=at%N,hoek=(rr===0||rr===N-1)&&(cc===0||cc===N-1)?(rr?"onder":"boven")+(cc?"rechts":"links"):"",
   uq=ob?(()=>{const id=murOid(N,p.mo||{});return new Set(all.filter(i=>M.obj[i]&&M.obj[i].t===ob).map(i=>id[i]!=null?"m"+id[i]:i)).size===1})():false,
   verb=hit===V?"lag":seat?"zat":"stond",plek=(seat?`op ${uq?(MHET.includes(ob)?"het":"de"):"een"} ${MOBJ[ob].n} `:"")+room(p.reg[at])+(hoek?`, ${hoek.replace(/^(boven|onder)(links|rechts)$/,"$2$1")} op het bord`:""),
   full=`${nm(hit)} ${verb} ${plek} (${cell(at)}).`;
  return{kind:"set",cells:[at],set:hit,cards,nudgeCards,proof:{W:r.W,fix},nudge,steps,stepCells:sc,full,outro:full,text:`${nm(hit)} staat op ${cell(at)}.`,btn:`Zet ${nm(hit)} hier voor me`}};
  let best=null;for(const h of ranked.slice(0,4)){const m=mk(h);if(!best||m.steps.length<best.steps.length)best=m;if(best.steps.length<=3)break}return best}
 const s=fix.findIndex(x=>x<0);return{kind:"set",cells:[p.sol[s]],cards:[s],set:s,text:`Dit is een lastige stap. ${nm(s)} staat op ${cell(p.sol[s])}.`,btn:`Zet ${nm(s)} hier voor me`}}
/* ---- Foutloos en zonder hint; elkaars voortgang ---- */
const MGV="m7",MUR6FROM="2026-12-10",MUR7FROM="2026-12-11",PGV="p2",BGV="b2",HGV="h2";const HINTT=["star","bin","nono","hex","plus","mur"],BASEF=["name","group","date","type","secs","uid"];
let XS={};try{XS=JSON.parse(lsGet("pdx")||"{}")}catch(e){XS={}}
const xsSave=()=>lsSet("pdx",JSON.stringify(XS));
let OLDRULES=false;
let PROFILE_NAMES={},GROUP_NAME=(window.PD_SETUP&&window.PD_SETUP.groupName)||"Puzzelsukkels",GROUP_MEMBERS=[],GROUP_MEMBERSHIPS=[],HOME_GROUPS=[],GROUP_INFO={},GROUP_PLANS=[];
const groupPlan=(u,date)=>GROUP_PLANS.find(p=>p&&p.playerId===u&&p.date===date)||null;
const diffLabel=d=>({easy:"Makkelijk",normal:"Normaal",hard:"Moeilijk"}[d]||LVL[+d]||String(d||""));
const uidOf=p=>{const v=String(p||"");if(GROUP_MEMBERS.some(x=>x&&x.playerId===v))return v;const m=GROUP_MEMBERS.find(x=>x&&x.displayName===v&&x.playerId);if(m)return m.playerId;if(/^u-[a-z0-9-]+$/i.test(v))return v;return"u-"+v.toLowerCase().replace(/[^a-z0-9]/g,"")};
const memberByUid=u=>GROUP_MEMBERS.find(x=>x&&x.playerId===u)||null;
const playerName=p=>{const u=uidOf(p),m=memberByUid(u);return PROFILE_NAMES[u]||(m&&m.displayName)||SET.players.find(x=>uidOf(x)===u)||String(p||"Speler")};
const playerNameUid=(u,fallback)=>PROFILE_NAMES[u]||(memberByUid(u)&&memberByUid(u).displayName)||fallback||SET.players.find(p=>uidOf(p)===u)||"Speler";
const groupPlayers=()=>{const gid=($("#group")&&$("#group").value)||legacyGroup(),members=GROUP_MEMBERS.filter(x=>x&&x.playerId&&(!gid||!x.groupId||x.groupId===gid));if(members.length)return[...new Set(members.map(x=>x.playerId))];return SET.players.map(uidOf)};
const pIdx=r=>{const a=groupPlayers(),k=a.indexOf(r.uid);return k<0?99:k};
const othersTxt=()=>{const o=groupPlayers().filter(p=>uidOf(p)!==uid).map(playerName);return o.length===1?o[0]:"de anderen"};
const badges=(r,t)=>{t=String(t).split(".")[0];const a=[];if(r.mist===0)a.push("foutloos");if(HINTT.includes(t)&&r.hints===0)a.push("zonder hint");return a.join(" · ")};
const badgeLong=(r,t)=>{t=String(t).split(".")[0];const a=[];if(r.mist===0)a.push(`<svg class="stat-icon ico-target" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/><path d="m15.5 8.5 4-4M17 4.5h2.5V7"/></svg> foutloos`);else if(r.mist>0)a.push(r.mist===1?"1 fout gezien":r.mist+" fouten gezien");
 if(HINTT.includes(t)){if(r.hints===0)a.push(`<svg class="stat-icon ico-hint" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.2 14.5A6 6 0 1 1 15.8 14.5c-1.1.8-1.3 1.5-1.3 2.5h-5c0-1-.2-1.7-1.3-2.5z"/><path d="M9.5 18h5M10.5 21h3"/></svg> zonder hint`);else if(r.hints>0)a.push(hintSummary(r))}return a.join(" · ")};
/* Fouten en hints overal hetzelfde: groen vinkje bij geen fouten en geen hints, anders kruisje/lampje mét aantal. Met alleen {mist:0} of {hints:0} geeft het het vinkje als label-icoon. */
/* Eén manier om fouten, hints en foutloos te tonen (gewone tekst, geen pillen): Home, groepspagina en persoonlijke pagina. */
/* Wie een puzzel nog niet speelde: één rustige regel in plaats van een rij per persoon. */
const notYetLine=names=>names.length?`<span class="mut ddnote">Nog niet gespeeld: ${names.length>3?names.length+" anderen":names.slice(0,-1).join(", ")+(names.length>1?" en ":"")+names[names.length-1]}</span>`:"";
const LAMP_SVG='<svg class="pvic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M8.2 14.5A6 6 0 1 1 15.8 14.5c-1.1.8-1.3 1.5-1.3 2.5h-5c0-1-.2-1.7-1.3-2.5z"/></svg>',markHtml=(z,t)=>{if(!z)return"";t=String(t).split(".")[0];const o=[];if(z.mist===0&&!(HINTT.includes(t)&&z.hints>0))o.push('<span class="pvok">✓ foutloos</span>');else if(z.mist>0)o.push(`<span class="pvbad">✕ ${z.mist}</span>`);if(HINTT.includes(t)&&z.hints>0)o.push(`<span class="pvhint">${LAMP_SVG} ${z.hints}</span>`);return o.join("")};
const quickBadges=(r,t)=>{if(!r)return"";t=String(t).split(".")[0];const ks=Object.keys(r);if(ks.length===1)return r.mist===0||r.hints===0?'<span class="rq good"><svg class="stat-icon ico-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg></span>':"";const m=r.mist!=null?r.mist:null,h=HINTT.includes(t)&&r.hints!=null?r.hints:null;if(!m&&!h&&(m===0||h===0))return'<span class="rqok" title="'+(m===0?"Foutloos":"Zonder hint")+'">✓ '+(m===0?"foutloos":"zonder hint")+'</span>';return(m?'<span class="rq rq-bad" title="'+m+(m===1?" fout":" fouten")+'"><svg class="stat-icon ico-cross" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg><b>'+m+'</b></span>':"")+(h?'<span class="rq rq-hint" title="'+hintSummary(r)+'"><svg class="stat-icon ico-hint" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.2 14.5A6 6 0 1 1 15.8 14.5c-1.1.8-1.3 1.5-1.3 2.5h-5c0-1-.2-1.7-1.3-2.5z"/><path d="M9.5 18h5M10.5 21h3"/></svg><b>'+h+'</b></span>':"")};
function ownDayResult(date,t){const ty=t+sfx(dagLv(t,date)),sync=lastRows.find(x=>x.uid===uid&&x.date===date&&x.type===ty);let r=localDone(date+ty)?myRow(date,ty):sync?Object.assign({},sync):null;if(r&&sync){if(r.mist==null&&sync.mist!=null)r.mist=sync.mist;if(r.hints==null&&sync.hints!=null)r.hints=sync.hints;if(!r.hintSteps&&sync.hintSteps)r.hintSteps=sync.hintSteps;if(!r.secs&&sync.secs)r.secs=sync.secs}if(r){r.type=ty;r.secs=r.secs||store[date+ty]||0}return r}
function myRow(date,type){const x=XS[date+type]||{},r={name:$("#name").value.trim()||"Speler",group:$("#group").value.trim(),date,type,secs:store[date+type]||1,uid};
 if(x.mist!=null)r.mist=x.mist;if(x.hints!=null)r.hints=x.hints;if(x.hintSteps)r.hintSteps=x.hintSteps;if(x.completedOn)r.completedOn=x.completedOn;return r}
function dbSave(row){if(!window.PD_DB)return Promise.resolve();
 return window.PD_DB.save(row).catch(e=>{const compatible=Object.assign({},row);delete compatible.hintSteps;
 return window.PD_DB.save(compatible).catch(()=>{const b={};BASEF.forEach(k=>b[k]=row[k]);if(row.personalOnly)b.personalOnly=true;OLDRULES=true;board(lastRows);return window.PD_DB.save(b)})})}
function resRow(r,td){if(r.uid===uid&&XS[(r.puzzleDate||r.date)+r.type]){const x=XS[(r.puzzleDate||r.date)+r.type];r=Object.assign({},r,{mist:x.mist!=null?x.mist:r.mist,hints:x.hints!=null?x.hints:r.hints})}
 const d=document.createElement("div");d.className="row";const a=document.createElement("span"),b=document.createElement("span");a.textContent=playerNameUid(r.uid,r.name)+" ✓ "+badges(r,r.type);b.className="mut";b.textContent=TSHOW?fmt(r.secs):"";d.append(a,b);return d}
/* Puzzel van de dag: elke dag één vaste soort, voor iedereen dezelfde. De andere dagpuzzels kunnen, maar hoeven niet. */
const FEATORD=["star","bin","mur","nono","plus","hex"];
function featOf(ds){const L=FEATORD.filter(t=>TYPES[t]);const[y,m,d]=ds.split("-").map(Number),n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,0,5))/864e5);return L[((n%L.length)+L.length)%L.length]}
function updTabs(){const td=dstr(),ft=featOf(td);
 document.querySelectorAll("#tabs button").forEach(b=>{const t=b.dataset.t,ty=t+sfx(lvOf(t));
  let st=b.querySelector(".tfeat");if(!st){st=document.createElement("i");st.className="tfeat";st.innerHTML=uic("ster");st.title="Puzzel van de dag";b.append(st)}st.hidden=t!==ft;
  let ok=b.querySelector(".tdone");if(!ok){ok=document.createElement("span");ok.className="tdone";ok.textContent="✓";b.append(ok)}ok.hidden=!myDone(td,t)})}
function toggleSide(on){const sd=$("#side");if(sd)sd.classList.toggle("open",on)}
/* Korte opgelost-kaart: hoe het ging en wat de ander van deze puzzel heeft. Verdwijnt vanzelf of met een tik. */
let finT=0;
function finHead(f,sub){f.innerHTML="";const x=document.createElement("button");x.className="hx";x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';x.setAttribute("aria-label","Sluiten");x.onclick=()=>{f.hidden=true};
 const h=document.createElement("div");h.className="fhd";h.innerHTML='<span class="fchk" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg></span><span><b class="ft">Klaar!</b><span class="mut">'+UX.esc(sub)+'</span></span>';h.append(x);f.append(h)}
function finResult(f,r,t){const secs=TSHOW?Math.round(S&&S.done&&S.secs||0):0,z=r||{},clean=z.mist===0&&!(HINTT.includes(t)&&z.hints>0),d=document.createElement("div");d.className="fres";d.innerHTML=(secs?`<b>${fmt(secs)}</b>`:"")+`<span class="pvm">${clean?'<span class="pvok">✓ foutloos'+(HINTT.includes(t)&&z.hints===0?" · zonder hint":"")+"</span>":markHtml(z,t)}</span>`;f.append(d)}
function showFin(date,type){const f=$("#fin"),me=XS[date+type]||{},t=type.split(".")[0],lv=+(type.split(".")[1]||2),g=$("#group").value.trim().toLowerCase();
 finHead(f,TYPES[t]+(LVN[t]?" · "+LVL[lv]:"")+" · "+dnl(date));finResult(f,me,t);picLine(f);
 const peers=groupPlayers().filter(p=>uidOf(p)!==uid),res=u=>lastRows.find(r=>r.uid===u&&(r.group||"").toLowerCase()===g&&r.date===date&&String(r.type||"").split(".")[0]===t);
 const list=peers.map(p=>({nm:UX.esc(playerName(p)),r:res(uidOf(p))})),klaar=list.filter(x=>x.r).sort((a,b)=>(a.r.secs||0)-(b.r.secs||0));
 if(klaar.length){const o=document.createElement("div");o.className="fo ddpeople";o.innerHTML=klaar.map(x=>`<span class="ddnm">${x.nm}</span><b>${fmt(Math.round(x.r.secs||0))}</b><span class="pvm">${markHtml(x.r,t)}</span>`).join("")+notYetLine(list.filter(x=>!x.r).map(x=>x.nm));f.append(o)}
 if(OLDRULES){const w=document.createElement("div");w.className="mut sm";w.style.marginTop="6px";w.textContent="Let op: foutloos/hintstatus wordt nog niet gedeeld. Werk in Firebase de regels bij (stappenplan, stap 3).";f.append(w)}
 finActs(f,false,date,t);finShow(f)}
function showDayResult(date,t){const r=ownDayResult(date,t);if(!r)return;const f=$("#fin"),ty=r.type||t+sfx(dagLv(t,date)),lv=+(ty.split(".")[1]||dagLv(t,date));f.innerHTML="";const x=document.createElement("button");x.className="hx";x.textContent="✕";x.setAttribute("aria-label","Sluiten");x.onclick=()=>{f.hidden=true};f.append(x);const h=document.createElement("div");h.className="ft";h.textContent="Klaar ✓";f.append(h);const sub=document.createElement("div");sub.className="mut";sub.textContent=TYPES[t]+(t==="nono"?" · "+(nonoDayVariant(date)==="color"?"Kleur":"Klassiek"):"")+(LVN[t]?" · "+lvLabel(lv):"")+" · "+dnl(date);f.append(sub);const rs=document.createElement("div");rs.className="fb fres";rs.innerHTML="<b>"+fmt(r.secs||0)+"</b>"+quickBadges(r,t);f.append(rs);const bl=badgeLong(r,t);if(bl){const b=document.createElement("div");b.className="mut";b.style.marginTop="6px";b.innerHTML=bl;f.append(b)}const a=document.createElement("div");a.className="fa fnext";const b=document.createElement("button");b.className="pr";b.textContent="Puzzel bekijken";b.onclick=()=>{f.hidden=true;load(t,false,false,date)};a.append(b);f.append(a);finShow(f)}
function picLine(f){if(S.type==="nono"&&S.p&&S.p.pic){const d=document.createElement("div");d.className="fb";d.textContent="Het plaatje: "+S.p.pic;f.append(d)}}
function finShow(f){f.hidden=false;if(PHONE&&!document.body.classList.contains("home")){const pb=$("#pbot");f.style.bottom=(innerHeight-pb.getBoundingClientRect().top+6)+"px"}else f.style.bottom="12px";clearTimeout(finT)}
/* Na het oplossen: meteen door naar de volgende puzzel (of terug naar Vandaag). */
function finActs(f,free,date,t){const td=dstr();date=free?td:date;
 const btn=(par,txt,cls,fn)=>{const b=document.createElement("button");b.innerHTML=txt;if(cls)b.className=cls;b.onclick=()=>{f.hidden=true;fn()};par.append(b);return b};
 const ft=featOf(date),open=Object.keys(TYPES).filter(x=>!myDone(date,x));
 const q=document.createElement("div");q.className="fq2";
 q.innerHTML='<span>Verder</span><span class="mut">'+(!open.length?(date===td?"alle dagpuzzels van vandaag zijn af":"alles van "+dnl(date)+" is af"):(date===td?(open.length===1?"nog 1 dagpuzzel te gaan":"nog "+open.length+" dagpuzzels te gaan"):"nog "+open.length+" van "+dnl(date)+" open"))+'</span>';f.append(q);
 const a=document.createElement("div");a.className="fa fnext";
 const curNv=t==="nono"&&S&&S.nv?S.nv:null,curName=FREE_NAME(t,curNv);
 if(free&&RANDOM){const rp=randomPick(t),rn=FREE_NAME(rp.t,rp.nv),rl=LVN[rp.t]?LVL[rp.l]:"";btn(a,"Volgende: "+rn+(rl?" · "+rl:""),"pr",()=>startRandomPick(rp));btn(a,"Stop random · "+curName,"",()=>{RANDOM=false;showNewFree(t,false,false,curNv)})}
 else btn(a,"Nog een "+curName,"pr",()=>showNewFree(t,false,false,curNv));if(NIEUW)btn(a,"Naar Vandaag","",showHome);f.append(a);
 const g=document.createElement("div"),dayOpen=[ft,...Object.keys(TYPES).filter(x=>x!==ft)].filter(x=>x!==t&&!myDone(date,x));g.className="fother";
 (dayOpen.length?dayOpen:Object.keys(TYPES).filter(x=>x!==t)).forEach(x=>{const day=dayOpen.includes(x);
  btn(g,tIcon(x)+`<span>${TYPES[x]}</span><small>${day?(x===ft?"van de dag":"dagpuzzel"):"vrij"}</small>`,"",()=>day?load(x,false,false,date===td?undefined:date):showNewFree(x,false))});
 f.append(g)}
function showFinFree(type){const f=$("#fin"),t=type.split(".")[0],lv=+(type.split(".")[1]||2);
 finHead(f,"Vrij puzzelen · "+FREE_NAME(t,S&&S.nv?S.nv:"classic")+(LVN[t]?" · "+lvLabel(lv):""));finResult(f,XS_FREE(),t);picLine(f);
 finActs(f,true,S.date,t);finShow(f)}
const XS_FREE=()=>({mist:S.mist||0,hints:S.hints||0,hintSteps:hintTotals()});
document.addEventListener("pointerdown",e=>{const f=$("#fin");if(f&&!f.hidden&&!e.target.closest("#fin")){f.hidden=true}},true);
/* ---- Reeksen en weekstand ---- */
const addDays=(ds,n)=>{const[y,m,d]=ds.split("-").map(Number);return new Date(y,m-1,d+n).toLocaleDateString("sv")};
const dnl=ds=>{const[y,m,d]=ds.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("nl-NL",{weekday:"short",day:"numeric",month:"short"}).replace(".","")};
function allRows(personal=false){const g=$("#group").value.trim().toLowerCase(),seen=new Set(),out=[];
 const add=r=>{if(!TYPES[baseT(r)])return;const k=r.uid+"|"+r.date+"|"+r.type;if(seen.has(k))return;seen.add(k);const x=r.uid===uid&&XS[(r.puzzleDate||r.date)+r.type];out.push(!r.completedOn&&x&&x.completedOn?{...r,completedOn:x.completedOn}:r)};
 lastRows.filter(r=>(personal&&r.uid===uid)||(r.group||"").toLowerCase()===g).forEach(add);
 freeLoc().filter(r=>personal||String(r.group||legacyGroup()).toLowerCase()===g).forEach(r=>add({...r,name:$("#name").value||"Speler",group:g,uid}));
 for(const k in store){const m=/^(\d{4}-\d\d-\d\d)(.+)$/.exec(k);if(m&&(personal||scoreGroup(k).toLowerCase()===g))add({name:$("#name").value||"Speler",group:g,date:m[1],type:m[2],secs:store[k],uid})}
 return out}
/* Reeks: dagen achter elkaar waarvan je de dagpuzzel hebt opgelost. Telt op de puzzeldatum, dus een ingehaalde dagpuzzel (via Eerder) herstelt de reeks; de oplosdatum blijft gelden voor tijden en activiteit. */
const streakDay=r=>r.puzzleDate||r.date;
function streakOf(rows,u){const ds=new Set(rows.filter(r=>r.uid===u).map(streakDay));let d=dstr();if(!ds.has(d))d=addDays(d,-1);let n=0;while(ds.has(d)){n++;d=addDays(d,-1)}return n}
function renderStats(){const raw=allRows(true),all=statsRows(raw),rows=all.filter(r=>!isFree(r)),frs=all.filter(isFree),today=dstr(),dow=(new Date().getDay()+6)%7,mon=addDays(today,-dow),sun=addDays(mon,6);
 const pl=new Map();groupPlayers().forEach(p=>pl.set(uidOf(p),playerName(p)));rows.forEach(r=>{if(!pl.has(r.uid))pl.set(r.uid,r.name)});
 const sc=new Map([...pl.keys()].map(u=>[u,{pts:0,n:0,w:0,fw:0,ft:0}])),grp=new Map();
 rows.filter(r=>r.date>=mon&&r.date<=sun).forEach(r=>{const k=r.date+"|"+r.type;if(!grp.has(k))grp.set(k,[]);grp.get(k).push(r)});
 grp.forEach(a=>a.forEach(r=>{const x=sc.get(r.uid);if(!x)return;x.n++;x.pts++;const q=r.uid===uid&&XS[(r.puzzleDate||r.date)+r.type]?XS[(r.puzzleDate||r.date)+r.type]:r;if(q.mist===0)x.fl=(x.fl||0)+1;if(HINTT.includes(baseT(r))&&q.hints===0)x.nh=(x.nh||0)+1}));
 frs.forEach(r=>{const x=sc.get(r.uid);if(!x)return;if(r.date>=mon&&r.date<=sun)x.fw++;if(r.date===today)x.ft++});
 const list=[...sc.entries()];
 const el=$("#week");el.innerHTML="";
 const h=document.createElement("h2");h.textContent="Weekstand";el.append(h);
 const sub=document.createElement("div");sub.className="mut";sub.textContent=dnl(mon)+" t/m "+dnl(sun);el.append(sub);
 list.forEach(([u,x],i)=>{const d=document.createElement("div");d.className="row";const a=document.createElement("span"),b=document.createElement("span");
  a.textContent=pl.get(u);b.textContent=x.n+(x.n===1?" dagpuzzel":" dagpuzzels")+(x.fl?" · "+x.fl:"")+(x.nh?" · "+x.nh:"");d.append(a,b);el.append(d);
  const m=document.createElement("div");m.className="mut sm";m.textContent=x.fw+" vrij gepuzzeld ("+x.ft+" vandaag)";el.append(m)});
 const h2=document.createElement("h2");h2.textContent="Reeks";el.append(h2);
 [...pl.entries()].forEach(([u,nm])=>{const n=streakOf(rows,u),d=document.createElement("div");d.className="row";const a=document.createElement("span"),b=document.createElement("span");a.textContent=nm;b.textContent=n+(n===1?" dag":" dagen");d.append(a,b);el.append(d)});
 const note=document.createElement("div");note.className="mut sm";note.style.marginTop="6px";note.textContent="Geen wedstrijd: gewoon kijken hoeveel we samen oplossen. = foutloos, = zonder hint. Reeks: dagen achter elkaar minstens één dagpuzzel; een ingehaalde dagpuzzel (via Eerder) telt mee voor zijn eigen dag.";el.append(note);
{const sv=streakOf(rows,uid);$("#streak b").textContent=sv;const su=$("#streak .streakunit");if(su)su.textContent=sv===1?"dag":"dagen";}renderOver(all,pl)}
const TCOL=Object.fromEntries(Object.entries(PUZZLE_REGISTRY).map(([t,p])=>[t,p.color]));
let OPER=lsGet("pdper")||"maand",ODAYS=21,SVIEW="today";
const baseT=r=>isFree(r)?r.type.split("~")[1].split(".")[0]:r.type.split(".")[0];
const dayForm=r=>{const l=+(String(r.type).split(".")[1]||2);return l>3?"phone":"large"};
function collapseDaily(rows){const m=new Map();rows.forEach(r=>{const k=r.uid+"|"+r.date+"|"+baseT(r),old=m.get(k);/* Groot scherm is de vaste primaire statistiek als beide varianten zijn gemaakt. */if(!old||dayForm(old)==="phone"&&dayForm(r)==="large")m.set(k,r)});return[...m.values()]}
// Alleen overzichtsregels gebruiken de afrondingsdag als datum. De echte
// resultaatidentiteit blijft de oorspronkelijke puzzeldag + variant.
const statsRows=all=>[...collapseDaily(all.filter(r=>!isFree(r))),...all.filter(isFree)].map(r=>({...r,puzzleDate:r.date,date:r.completedOn||r.date}));
const freeLvl=r=>{if(!isFree(r))return 0;const p=(r.type.split("~")[1]||"").split("."),l=+(p[1]||2);return l};
const diffGroup=l=>l===1||l===4?1:l===2||l===5?2:l===3||l===6?3:0;
function renderOver(all,pl){const el=$("#sv-over");if(!el||el.hidden)return;el.innerHTML="";
 const today=dstr(),dow=(new Date().getDay()+6)%7,mon=addDays(today,-dow);
 const inP=d=>OPER==="dag"?d===today:OPER==="week"?d>=mon&&d<=addDays(mon,6):OPER==="maand"?d.slice(0,7)===today.slice(0,7):OPER==="jaar"?d.slice(0,4)===today.slice(0,4):true;
 const pw=document.createElement("div");pw.className="pp";[["dag","Dag"],["week","Week"],["maand","Maand"],["jaar","Jaar"],["alles","Alles"]].forEach(([k,t])=>{const b=document.createElement("button");b.textContent=t;b.className=k===OPER?"on":"";b.onclick=()=>{OPER=k;lsSet("pdper",k);renderOver(all,pl)};pw.append(b)});el.append(pw);
 const us=[...pl.keys()],cnt={};us.forEach(u=>{cnt[u]={}});
 all.forEach(r=>{if(!cnt[r.uid]||!TYPES[baseT(r)]||!inP(r.date))return;const c=cnt[r.uid],t=baseT(r);c[t]=c[t]||{d:0,v:0};if(isFree(r))c[t].v++;else c[t].d++});
 const tb=document.createElement("table");tb.className="ot";let hd="<tr><th>Puzzel</th>";us.forEach(u=>hd+="<th>"+pl.get(u)+"</th>");tb.innerHTML=hd+"</tr>";
 const tot={};us.forEach(u=>tot[u]={d:0,v:0});
 Object.keys(TYPES).forEach(t=>{const tr=document.createElement("tr");let x='<td><i style="background:'+TCOL[t]+'"></i>'+TYPES[t]+"</td>";
  us.forEach(u=>{const c=cnt[u][t]||{d:0,v:0};tot[u].d+=c.d;tot[u].v+=c.v;x+="<td>"+(c.d+c.v)+(c.v||c.d?"<small>"+c.d+" dag · "+c.v+" vrij</small>":"")+"</td>"});tr.innerHTML=x;tb.append(tr)});
 const tr=document.createElement("tr");tr.className="tot";let x="<td>Totaal</td>";us.forEach(u=>x+="<td>"+(tot[u].d+tot[u].v)+"<small>"+tot[u].d+" dag · "+tot[u].v+" vrij</small></td>");tr.innerHTML=x;tb.append(tr);el.append(tb);
 /* Hoe ging het? Per puzzel hoe vaak foutloos en zonder hint, plus langste reeks en favoriete puzzel. */
 {const h3=document.createElement("h2");h3.textContent="Hoe ging het";el.append(h3);
  const st={};us.forEach(u=>{st[u]={}});
  all.forEach(r=>{if(!st[r.uid]||!TYPES[baseT(r)]||!inP(r.date))return;const t=baseT(r),q=r.uid===uid&&XS[(r.puzzleDate||r.date)+r.type]?XS[(r.puzzleDate||r.date)+r.type]:r,o=st[r.uid][t]=st[r.uid][t]||{n:0,km:0,fl:0,kh:0,nh:0};o.n++;
   if(q.mist!=null){o.km++;if(q.mist===0)o.fl++}if(HINTT.includes(t)&&q.hints!=null){o.kh++;if(q.hints===0)o.nh++}});
  const t2=document.createElement("table");t2.className="ot";let hh="<tr><th>Puzzel</th>";us.forEach(u=>hh+="<th>"+pl.get(u)+"</th>");t2.innerHTML=hh+"</tr>";
  const pc=(a,b)=>b?Math.round(100*a/b)+"%":"–";
  Object.keys(TYPES).forEach(t=>{const tr=document.createElement("tr");let x='<td><i style="background:'+TCOL[t]+'"></i>'+TYPES[t]+"</td>";
   us.forEach(u=>{const o=st[u][t];x+="<td>"+(o&&o.km?""+pc(o.fl,o.km):"–")+(o&&o.kh?"<small>"+pc(o.nh,o.kh)+" zonder hint</small>":"")+"</td>"});tr.innerHTML=x;t2.append(tr)});
  el.append(t2);
  const rows=all.filter(r=>!isFree(r));
  us.forEach(u=>{const ds=[...new Set(rows.filter(r=>r.uid===u).map(streakDay))].sort();let best=0,cur=0,prev=null;ds.forEach(d=>{cur=prev&&addDays(prev,1)===d?cur+1:1;best=Math.max(best,cur);prev=d});
   const per={};all.forEach(r=>{if(r.uid===u&&TYPES[baseT(r)]&&inP(r.date))per[baseT(r)]=(per[baseT(r)]||0)+1});const fav=Object.entries(per).sort((a,b)=>b[1]-a[1])[0];
   const d=document.createElement("div");d.className="row";d.innerHTML="<span>"+pl.get(u)+"</span><span>langste reeks "+best+(best===1?" dag":" dagen")+(fav?" · meest gespeeld: "+TYPES[fav[0]]:"")+"</span>";el.append(d)});
  const k2=document.createElement("div");k2.className="mut sm";k2.style.marginTop="4px";k2.textContent="Foutloos en zonder hint gelden voor de puzzels in deze periode.";el.append(k2)}
 const h=document.createElement("h2");h.textContent="Per dag";el.append(h);
 const byD=new Map();all.forEach(r=>{if(!TYPES[baseT(r)])return;if(!byD.has(r.date))byD.set(r.date,{});const m=byD.get(r.date);(m[r.uid]=m[r.uid]||{d:new Set(),v:0});if(isFree(r))m[r.uid].v++;else m[r.uid].d.add(baseT(r))});
 const first=[...byD.keys()].sort()[0]||today;let d=today,shown=0,any=false;
 while(d>=first&&shown<ODAYS){const m=byD.get(d);if(m){any=true;shown++;const row=document.createElement("div");row.className="dr";const dl=document.createElement("div");dl.textContent=dnl(d);row.append(dl);
  const pc=document.createElement("div");us.forEach(u=>{const e=m[u]||{d:new Set(),v:0},pl2=document.createElement("div");pl2.className="pl";let hh="<b>"+pl.get(u)[0]+"</b>";Object.keys(TYPES).forEach(t=>{hh+='<span class="dd'+(e.d.has(t)?" on":"")+'" style="'+(e.d.has(t)?"background:"+TCOL[t]:"")+'"></span>'});if(e.v)hh+="<em>+"+e.v+" vrij</em>";pl2.innerHTML=hh;pc.append(pl2)});row.append(pc);el.append(row)}
  d=addDays(d,-1)}
 if(!any){const n=document.createElement("div");n.className="mut";n.textContent="Nog geen puzzels opgelost.";el.append(n)}
 if(d>=first){const mb=document.createElement("button");mb.textContent="Toon meer";mb.style.marginTop="8px";mb.onclick=()=>{ODAYS+=21;renderOver(all,pl)};el.append(mb)}
 const k=document.createElement("div");k.className="mut sm";k.style.marginTop="8px";k.textContent="Gekleurde bolletjes = dagpuzzel opgelost (in de volgorde van de tabbladen). \"vrij\" = los gepuzzeld.";el.append(k)}
document.querySelectorAll("#stabs button").forEach(b=>b.onclick=()=>{SVIEW=b.dataset.s;document.querySelectorAll("#stabs button").forEach(x=>x.classList.toggle("on",x===b));$("#sv-today").hidden=SVIEW!=="today";$("#sv-over").hidden=SVIEW!=="over";renderStats()});
/* ---- Scorebord ---- */
/* Nieuwe data (statussen, plannen, resultaten) tekent de pagina opnieuw. Open uitklapregels en de scrollpositie blijven dan staan,
   anders klapt een regel "uit zichzelf" dicht en verspringt de pagina (Peter 13 december). */
function stilRender(){const h=$("#home");if(!h)return;const open=[...h.querySelectorAll('.pvrow[aria-expanded="true"]')].map(b=>b.dataset.pv),y=h.scrollTop,wy=scrollY;renderHome();
 open.forEach(k=>{const b=h.querySelector('.pvrow[data-pv="'+CSS.escape(k)+'"]'),d=b?.nextElementSibling;if(d){b.setAttribute("aria-expanded","true");d.hidden=false}});h.scrollTop=y;if(scrollY!==wy)scrollTo(0,wy)}
function board(rows){try{localStorage.setItem("pdrows",JSON.stringify(lastRows))}catch(e){}if(NIEUW&&document.body.classList.contains("home"))try{stilRender()}catch(e){}const el=$("#board");el.classList.remove("mut");el.innerHTML="";
 const g=$("#group").value.trim().toLowerCase(),td=dstr();rows=rows.filter(r=>(r.group||"").toLowerCase()===g&&r.date===td);
 const players=groupPlayers();if(!g){el.innerHTML='<div class="mut">Je speelt solo. Sluit je aan bij een groep om hier samen te puzzelen.</div>';updTabs();renderStats();return}
 for(const p of players){const u=uidOf(p),plan=groupPlan(u,td),types=(plan&&Array.isArray(plan.favoritePuzzleTypes)?plan.favoritePuzzleTypes:Object.keys(TYPES)).filter(t=>TYPES[t]),card=document.createElement("div");card.className="todayperson";const hd=document.createElement("div");hd.className="todaypersonhead";const solved=types.filter(t=>rows.some(r=>r.uid===u&&baseT(r)===t)).length;hd.innerHTML="<b>"+playerName(p)+(u===uid?' <span class="mut">(jij)</span>':"")+"</b><span>"+solved+"/"+types.length+" gekozen</span>";card.append(hd);
  for(const t of types){const r=rows.find(x=>x.uid===u&&baseT(x)===t),line=document.createElement("div");line.className="todaypuzzle";const dif=plan&&plan.difficulties&&plan.difficulties[t]?diffLabel(plan.difficulties[t]):(r?diffLabel(String(r.type).split(".")[1]||"normal"):"");let state=r?"✓"+(TSHOW&&r.secs?" · "+fmt(r.secs):""):"Nog niet klaar";if(!r){const st=STAT.find(x=>x.uid===u&&(x.group||"").toLowerCase()===g&&x.date===td&&baseT(x)===t),b=st&&busyOf(u,td,st.type);if(b)state=b===2?"Bezig":"Begonnen"}line.innerHTML='<span><i style="background:'+TCOL[t]+'"></i><b>'+TYPES[t]+'</b><small>'+dif+'</small></span><span>'+state+'</span>';card.append(line)}
  if(!plan){const n=document.createElement("div");n.className="mut sm";n.textContent="Nog geen gedeeld dagplan; legacy resultaten blijven zichtbaar.";card.append(n)}el.append(card)}
 updTabs();renderStats()}
let unsub=null,listenDate="";
/* "Bezig": als iemand een dagpuzzel heeft aangeraakt, ziet de ander dat (alleen de soort, geen zetten). */
let STAT=[],unsubS=null,lastPing={k:"",t:0},lastOnline=0;
function liveOf(u){const g=($("#group").value||"").trim().toLowerCase(),st=STAT.find(x=>x.uid===u&&(x.group||"").toLowerCase()===g);if(!st||!st.onlineAt||Date.now()-st.onlineAt>=75000)return null;
 /* Een afgeronde dagpuzzel wint alleen van een eventueel nog geldige laatste puzzel-ping. Home-presence blijft zichtbaar. */
 if(st.onlineView!=="home"&&!st.onlinePractice&&st.onlineType&&lastRows.some(r=>{if(r.uid!==u||r.date!==dstr()||(r.group||"").toLowerCase()!==g||!(r.secs>0)||String(r.type).startsWith("v~"))return false;return st.onlineLvl?r.type===st.onlineType+sfx(st.onlineLvl):String(r.type).split(".")[0]===st.onlineType}))return null;
 return st}
function liveTitle(st){if(!st)return"";if(st.onlineView==="home")return(st.name||"Iemand")+" is online · Home";const t=st.onlineType&&TYPES[st.onlineType]?TYPES[st.onlineType]:"puzzel",bits=[(st.name||"Iemand")+" is online",t];if(st.onlinePractice)bits.push("Vrij puzzelen");else bits.push("Dagpuzzel");if(st.onlineLvl&&LVL[st.onlineLvl])bits.push(LVL[st.onlineLvl]);if(st.onlineType==="nono"&&st.onlineNono)bits.push(st.onlineNono==="color"?"Kleur":"Klassiek");return bits.join(" · ")}
function livePeersNow(){return SET&&SET.players?groupPlayers().map(p=>({p,u:uidOf(p)})).filter(x=>x.u!==uid).map(x=>({p:x.p,st:liveOf(x.u)})).filter(x=>x.st):[]}
function updatePeerLive(){
 const peers=livePeersNow();
 if(document.body.classList.contains("home")){
  const h=$("#home"),head=h&&h.querySelector(".htop,.stop");
  /* Zelfde online-knop op Home, de groepspagina en in de puzzel. */
  if(head&&!h.querySelector("[data-live-badge]")){const badge=document.createElement("button");badge.type="button";badge.className="peerlive hlivebadge";badge.dataset.liveBadge="";badge.innerHTML="<i></i><span></span>";head.after(badge)}
 }
 /* Herontwerp stap 4: de live-regel onder Vandaag samen op Home. */
 const ll=document.querySelector("[data-live-line]");if(ll){const bz=peers.filter(o=>o.st.onlineView!=="home"),q=bz.length?bz:peers,nm=q.map(o=>playerName(o.p)),t=q.length===1&&bz.length&&TYPES[q[0].st.onlineType];ll.hidden=!q.length;ll.querySelector("span").textContent=!q.length?"":q.length===1?nm[0]+(bz.length?" is nu bezig"+(t?" met "+t:""):" is nu online"):nm.slice(0,-1).join(", ")+" en "+nm[nm.length-1]+(bz.length?" zijn nu aan het puzzelen":" zijn nu online")}
 document.querySelectorAll("#peerLive,[data-live-badge]").forEach(el=>{
  el.hidden=!peers.length;if(!peers.length)el.setAttribute("aria-expanded","false");const sp=el.querySelector("span"),homeSingle=peers.length===1&&el.hasAttribute("data-live-badge");
  el.classList.toggle("liveactivity",homeSingle);if(sp){sp.replaceChildren();if(homeSingle){const name=document.createElement("b"),activity=document.createElement("small");name.textContent=playerName(peers[0].p)+" is online";activity.textContent=liveTitle(peers[0].st).split(" · ").slice(1).join(" · ");sp.append(name,activity)}else sp.textContent=peers.length===1?playerName(peers[0].p)+" · "+(liveTitle(peers[0].st).split(" · ")[1]||"online"):peers.length+" online"}
  el.title="Bekijk wie online is en welke puzzel ze spelen";el.setAttribute("aria-label",(peers.length===1?playerName(peers[0].p)+" is online":peers.length+" online")+" · bekijk wie er puzzelt");el.setAttribute("aria-controls","peerLivePop");
  el.onclick=e=>{e.stopPropagation();togglePeerLivePop(el)};
 });
 const pop=$("#peerLivePop");if(pop&&!pop.hidden){if(!peers.length)pop.hidden=true;else renderPeerLivePop()}
}
function renderPeerLivePop(){
 const pop=$("#peerLivePop");if(!pop)return;pop.replaceChildren();const title=document.createElement("b");title.textContent="Nu online";pop.append(title);
 for(const o of livePeersNow()){const row=document.createElement("div"),dot=document.createElement("i"),text=document.createElement("span");text.textContent=playerName(o.p)+" · "+liveTitle(o.st).split(" · ").slice(1).join(" · ");row.append(dot,text);pop.append(row)}
}
function togglePeerLivePop(el=$("#peerLive")){
 if(!el||el.hidden)return;let pop=$("#peerLivePop");if(!pop){pop=document.createElement("div");pop.id="peerLivePop";pop.className="peerlivepop";pop.hidden=true;pop.setAttribute("role","region");pop.setAttribute("aria-label","Online puzzelaars");document.body.append(pop)}
 const open=pop.hidden;document.querySelectorAll("#peerLive,[data-live-badge]").forEach(b=>b.setAttribute("aria-expanded","false"));
 if(open){renderPeerLivePop();pop.hidden=false;const r=el.getBoundingClientRect(),width=pop.getBoundingClientRect().width;pop.style.left=Math.max(8,Math.min(innerWidth-width-8,r.right-width))+"px";pop.style.right="auto";pop.style.top=Math.max(8,Math.min(innerHeight-pop.offsetHeight-8,r.bottom+8))+"px"}else pop.hidden=true;
 el.setAttribute("aria-expanded",String(open));
}
/* Q2: wie "Laat zien wanneer ik online ben" uitzet (Profiel), stuurt geen online- of bezig-status. Per apparaat bewaard: de Firestore-regels laten geen extra voorkeur in het profiel toe. */
const showOnlineOn=()=>lsGet("pdshowonline")!=="0";
function pingOnline(force){try{if(ADMIN_READONLY||!showOnlineOn())return;if(!window.PD_DB||!window.PD_DB.setStatus||!uid||uid==="x"||document.hidden)return;const home=document.body.classList.contains("home");if(!home&&(!S.p||S.done))return;const now=Date.now();if(!force&&now-lastOnline<30000)return;lastOnline=now;const p={uid,group:$("#group").value.trim(),name:$("#name").value.trim()||"Speler",onlineAt:now,onlineView:home?"home":"puzzle"};if(!home)Object.assign(p,{onlineType:S.type,onlinePractice:!!S.practice,onlineLvl:S.lvl||0,onlineNono:S.type==="nono"?S.nv:""});else Object.assign(p,{onlineType:"",onlinePractice:false,onlineLvl:0,onlineNono:""});window.PD_DB.setStatus(p).catch(()=>{})}catch(e){}}
function clearOnline(solved){try{if(ADMIN_READONLY)return;lastOnline=0;const p={uid,group:$("#group").value.trim(),name:$("#name").value.trim()||"Speler",onlineAt:0};if(solved){lastPing={k:"",t:0};p.date="";p.type="";p.at=0}if(window.PD_DB&&window.PD_DB.setStatus&&uid&&uid!=="x")window.PD_DB.setStatus(p).catch(()=>{})}catch(e){}}
function pingBusy(){if(ADMIN_READONLY||!showOnlineOn())return;pingOnline();try{if(!window.PD_DB||!window.PD_DB.setStatus||!S.p||S.practice||S.done||S.date!==dstr())return;const k=S.date+S.type+S.sf,now=Date.now();if(lastPing.k===k&&now-lastPing.t<90000)return;lastPing={k,t:now};
 window.PD_DB.setStatus({uid,group:$("#group").value.trim(),name:$("#name").value.trim()||"Speler",date:S.date,type:S.type+S.sf,at:now}).catch(()=>{})}catch(e){}}
function busyOf(u,date,ty){const g=($("#group").value||"").trim().toLowerCase(),st=STAT.find(x=>x.uid===u&&(x.group||"").toLowerCase()===g);if(!st||st.date!==date||st.type!==ty)return 0;return Date.now()-st.at<10*60000?2:1}
function startStatus(){if(!window.PD_DB||!window.PD_PROFILE_LINKED||!window.PD_DB.listenStatus)return;if(unsubS)unsubS();try{unsubS=window.PD_DB.listenStatus($("#group").value.trim(),r=>{STAT=r;try{updatePeerLive();board(lastRows);if(document.body.classList.contains("home")&&typeof renderHome==="function"&&HVIEW==="")renderHome()}catch(e){}},()=>{clearTimeout(startStatus.t);startStatus.t=setTimeout(startStatus,30000)})}catch(e){}}
setInterval(()=>{try{updatePeerLive()}catch(e){}},15000);
setInterval(()=>pingOnline(false),30000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearOnline();else setTimeout(()=>pingOnline(true),300)});
addEventListener("pagehide",clearOnline);
/* S28: elke profielmelding (lidmaatschap, leden, groep) startte het scorebord opnieuw op en las de hele geschiedenis opnieuw (7x per koude start gemeten). Alleen opnieuw opstarten als speler/groep/lidmaatschapsdatum of de dag verandert, of als er expliciet om gevraagd wordt (startBoard(true)). */
let boardKeyNow="";
function startBoard(force){if(ADMIN_READONLY||!window.PD_DB||!window.PD_PROFILE_LINKED)return;const key=window.PD_DB.boardKey?window.PD_DB.boardKey():"";if(force!==true&&unsub&&key&&key===boardKeyNow&&listenDate===dstr())return;boardKeyNow=key;if(unsub)unsub();listenDate=dstr();startStatus();
 unsub=window.PD_DB.listenFrom(addDays(listenDate,-800),rows=>{lastRows=mergeRows(lastRows,rows);pullMine(lastRows);board(lastRows);resync(rows)},()=>{$("#board").textContent="Scorebord niet bereikbaar";clearTimeout(startBoard.t);startBoard.t=setTimeout(()=>startBoard(true),30000)})}
/* Scores worden nooit weggehaald: een (gedeeltelijke) momentopname uit de cache mag dus nooit regels laten verdwijnen. */
function mergeRows(oud,nieuw){const m=new Map();const k=r=>(r.group||"")+"|"+r.uid+"|"+r.date+"|"+r.type;oud.forEach(r=>m.set(k(r),r));nieuw.forEach(r=>m.set(k(r),r));return[...m.values()]}
/* Andersom: dagpuzzels die volgens het scorebord al af zijn, maar die dit apparaat niet (meer) kent
   (bijv. andere browser, beginscherm-app tegenover Safari, gewiste gegevens), ook hier als klaar markeren. */
function pullMine(rows){let ch=false;
 rows.forEach(r=>{if(r.uid!==uid||!r.date||!r.type||String(r.type).startsWith("v~")||!(r.secs>0))return;const k=r.date+r.type;
  if(!store[k]){store[k]=r.secs;SG[k]=r.group||legacyGroup();ch=true;if(!XS[k]&&(r.mist!=null||r.hints!=null)){XS[k]={};if(r.mist!=null)XS[k].mist=r.mist;if(r.hints!=null)XS[k].hints=r.hints;if(r.hintSteps)XS[k].hintSteps=r.hintSteps}}
  if(r.completedOn&&!XS[k]?.completedOn){XS[k]={...XS[k],completedOn:r.completedOn};ch=true}
 });
 if(!ch)return;save();saveSG();try{xsSave()}catch(e){}
 if(S.p&&!S.practice&&!S.done&&localDone(S.date+S.type+S.sf)){progDel(progKey(S.type,false,S.date,S.sf));load(S.type,false,false,S.date)}}
/* Tijden die nog niet op het scorebord staan (bijv. offline gespeeld) alsnog versturen. */
function resync(rows){if(!window.PD_DB||resync.done)return;resync.done=true;const from=addDays(dstr(),-14);
 Object.keys(store).forEach(k=>{const d=k.slice(0,10),t=k.slice(10);if((XS[k]?.completedOn||d)<from||!/^\d{4}-\d\d-\d\d$/.test(d)||!t)return;
  if(!rows.some(r=>r.uid===uid&&r.date===d&&r.type===t))dbSave({...myRow(d,t),group:scoreGroup(k),personalOnly:true}).catch(()=>{resync.done=false})});
 freeLoc().forEach(r=>{if(!/^\d{4}-\d\d-\d\d$/.test(r.date)||r.date<from||!String(r.type).startsWith("v~")||!(r.secs>0))return;if(!rows.some(x=>x.uid===uid&&x.date===r.date&&x.type===r.type))dbSave({...r,name:$("#name").value.trim()||"Speler",uid,personalOnly:true}).catch(()=>{resync.done=false})})}
addEventListener("pdready",startBoard);addEventListener("pdready",()=>setTimeout(()=>pullCloudProgress(true),300));
if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
 /* iOS kan een beginscherm-app lang in het geheugen houden. Controleer daarom ook bij terugkeer naar de app op een nieuwe worker. */
 const swHadController=!!navigator.serviceWorker.controller;let swPending=false,swReloading=false;
 /* Een nieuwe versie wordt NIET toegepast terwijl je de app gebruikt (dan gaan tikken verloren tijdens het herladen).
    De worker serveert per versie precies de juiste bestanden, dus de huidige pagina blijft gewoon goed werken.
    We herladen pas als je de app verlaat terwijl je op Home staat; als je terugkomt draait de nieuwe versie. */
 const swApply=()=>{if(!swPending||swReloading||!document.body.classList.contains("home"))return false;swReloading=true;try{pauseAndPersistActive(true)}catch(e){}location.reload();return true};
 window.PD_APPLY_SW_UPDATE=()=>false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!swHadController)return;swPending=true});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")swApply()});
 const swCheck=()=>navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});
 addEventListener("load",async()=>{try{let r;try{r=await navigator.serviceWorker.register("sw.js",{updateViaCache:"none"})}catch(e){r=await navigator.serviceWorker.register("sw.js")}r.update().catch(()=>{})}catch(e){}});
 addEventListener("pageshow",swCheck);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")swCheck()});
}
addEventListener("online",()=>{const m=$("#board");if(window.PD_DB&&m&&/niet bereikbaar/.test(m.textContent))startBoard(true);pullCloudProgress(true)});
addEventListener("pdnodb",e=>{$("#board").textContent=e.detail||"Scorebord nog niet ingesteld (zie stappenplan)."});
if(window.PD_DB)startBoard();
/* Vangnet naast de live verbinding: elke 45 seconden (en bij terugkomen in de app) de nieuwste scores en "bezig" rechtstreeks ophalen. */
/* Leesbudget: elke opgehaalde regel telt als één read. De ronde vraagt daarom alleen wat ná de nieuwste bekende score is binnengekomen (10 minuten marge), niet elke keer opnieuw alles sinds gisteren; de aanwezigheid ("bezig") komt al live binnen en wordt maar om de vier rondes meegenomen. */
let pollN=0;
function pollNu(){if(ADMIN_READONLY||!window.PD_DB||!window.PD_PROFILE_LINKED||!window.PD_DB.pollRecent||document.hidden)return;const newest=lastRows.reduce((m,r)=>Math.max(m,Number(r.completedAt)||0),0),sinceMs=newest?newest-10*60000:0;window.PD_DB.pollRecent(addDays(dstr(),-1),$("#group").value.trim(),sinceMs,pollN++%4===0).then(o=>{
 const n0=lastRows.length,j0=JSON.stringify(STAT);lastRows=mergeRows(lastRows,o.rows);if(o.stat)STAT=o.stat;if(lastRows.length!==n0||JSON.stringify(STAT)!==j0){pullMine(lastRows);board(lastRows)}}).catch(()=>{})}
setInterval(pollNu,45000);addEventListener("pdready",()=>setTimeout(pollNu,3000));
/* Terug in de app (bijv. na de iPad op slot): verbindingen opnieuw opzetten, zodat "bezig" en scores direct kloppen. */
let lastVis=Date.now();document.addEventListener("visibilitychange",()=>{if(document.hidden||!window.PD_DB)return;setTimeout(pollNu,800);/* Volledig opnieuw verbinden leest de hele geschiedenis opnieuw (telt als reads); de listeners herstellen zich zelf. Alleen bij een nieuwe dag of na lang wegzijn. */if(listenDate!==dstr()||Date.now()-lastVis>30*60000){lastVis=Date.now();startBoard(true)}});addEventListener("pageshow",e=>{if(e.persisted&&window.PD_DB)startBoard(true)});

const SET=window.PD_SETUP||{players:["Speler"],group:"lokaal",groupName:"Groep"};$("#group").value=SET.group;
function setMe(p,displayName){uid=uidOf(p);const nm=(displayName||playerName(p)||p).trim()||p;$("#name").value=nm;board(lastRows);setTimeout(()=>pullCloudProgress(true),0)}
addEventListener("pdprofile",e=>{if(ADMIN_READONLY)return;const d=e.detail||{},pr=d.profile||{};PLAYER_PREFS=pr.preferences&&typeof pr.preferences==="object"?pr.preferences:{favoritePuzzleTypes:[],dailyDifficulty:{}};if(d.dailyPlan&&d.dailyPlan.date)DAILY_PLANS[d.dailyPlan.date]=d.dailyPlan;PROFILE_NAMES={};GROUP_MEMBERS=d.members||[];GROUP_MEMBERSHIPS=Array.isArray(d.memberships)?d.memberships:[];GROUP_INFO=d.group||{};(d.members||[]).forEach(x=>{if(x&&x.playerId&&x.displayName)PROFILE_NAMES[x.playerId]=x.displayName});if(pr.playerId&&pr.displayName)PROFILE_NAMES[pr.playerId]=pr.displayName;GROUP_NAME=d.groupName||SET.groupName||"Puzzelsukkels";{const fb=legacyPlayerStyle(pr.playerId);PROFILE_STYLE=cleanStyle(pr,fb.theme,fb.accent);GROUP_STYLE=cleanStyle(d.group||{},"shared","orange")}if($("#group").value!==String(pr.groupId||"")){try{clearOnline(true)}catch(e){}$("#group").value=String(pr.groupId||"");STAT=[];resync.done=false}if(pr.playerId){window.PD_PROFILE_LINKED=true;setMe(pr.playerId,pr.displayName);if(window.PD_DB)startBoard();if(document.body.classList.contains("home")&&typeof renderHome==="function"&&HVIEW!=="puzzles")renderHome()}});
addEventListener("pdhomegroups",e=>{HOME_GROUPS=Array.isArray(e.detail&&e.detail.groups)?e.detail.groups:[];if(document.body.classList.contains("home")&&HVIEW==="")try{renderHome()}catch(_){}});
addEventListener("pdfavoritesaved",()=>{if(document.body.classList.contains("home")&&HVIEW==="puzzles")renderHome()});
addEventListener("pdfavoriteerror",e=>{if(!document.body.classList.contains("home")||HVIEW!=="puzzles")return;renderHome();const s=$("#puzzlefavstatus");if(s)s.textContent=e.detail?.message||"Favoriet wijzigen lukt nu niet."});addEventListener("pddailydifficultyerror",e=>{const s=$("#prefstatus");if(s)s.textContent=e.detail?.message||"Dagmoeilijkheid opslaan lukt niet."});
addEventListener("pdgroupready",()=>showScore("all"));
addEventListener("pdgroupchanged",()=>{if(document.body.classList.contains("home")&&HVIEW==="groupset")renderHome()});
addEventListener("pdgroupplans",e=>{const d=e.detail||{};GROUP_PLANS=Array.isArray(d.plans)?d.plans:[];try{board(lastRows)}catch(_){}});
addEventListener("pdauthout",()=>{PLAYER_PREFS={favoritePuzzleTypes:[],dailyDifficulty:{}};DAILY_PLANS={};GROUP_PLANS=[];window.PD_PROFILE_LINKED=false;uid="x";$("#name").value="";PROFILE_NAMES={};GROUP_MEMBERS=[];GROUP_MEMBERSHIPS=[];HOME_GROUPS=[];GROUP_INFO={};PROFILE_STYLE={theme:"shared",accent:"blue"};GROUP_STYLE={theme:"shared",accent:"orange"};GROUP_NAME=SET.groupName||"Puzzelsukkels";$("#group").value=SET.group});
addEventListener("pdadminview",e=>{const d=e.detail||{};ADMIN_READONLY=true;window.PD_ADMIN_READONLY=true;window.PD_PROFILE_LINKED=false;try{if(unsub){unsub();unsub=null}if(unsubS){unsubS();unsubS=null}}catch(x){}PROFILE_NAMES={};GROUP_MEMBERS=d.members||[];GROUP_INFO=d.group||{};(GROUP_MEMBERS||[]).forEach(x=>{if(x&&x.playerId&&x.displayName)PROFILE_NAMES[x.playerId]=x.displayName});GROUP_NAME=d.groupName||"Groep";GROUP_STYLE=cleanStyle(d.group||{},"shared","orange");$("#group").value=d.groupId||"";lastRows=d.rows||[];STAT=d.status||[];HVIEW="score";SCOREWHO=d.personId&&GROUP_MEMBERS.some(x=>x.playerId===d.personId)?d.personId:"all";SWK=0;document.body.classList.remove("newpick");document.body.classList.add("home","adminreadonly");const np=$("#npm");if(np)np.hidden=true;soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})});
for(const t in TYPES){const b=document.createElement("button");b.dataset.t=t;const sp=document.createElement("span");sp.textContent=TYPES[t];b.append(sp);b.onclick=()=>openType(t);$("#tabs").append(b)}
function updateArchiveVisibility(){const a=$("#arch");if(a){a.style.display=S.practice?"none":"";a.classList.toggle("on",!!S.arch)}}
/* Archief: de dagpuzzels van de afgelopen 7 dagen (met ✓ als jij hem al hebt, en de letter van wie hem nog meer heeft). */
{const ab=document.createElement("button");ab.id="arch";ab.title="Dagpuzzels van de afgelopen week";ab.setAttribute("aria-label","Eerder");ab.innerHTML=uic("kalender")+(PHONE?"":" Eerder");$("#next").before(ab);
 const pop=document.createElement("div");pop.id="archp";document.body.append(pop);
 ab.onclick=e=>{e.stopPropagation();if(pop.classList.contains("open")){pop.classList.remove("open");return}pop.innerHTML="";const td=dstr(),g=($("#group").value||"").trim().toLowerCase(),t=S.type;
  const h=document.createElement("div");h.className="mut sm";h.textContent=TYPES[t];pop.append(h);
  for(let k=0;k<=7;k++){const d=addDays(td,-k),ty=t+sfx(dagLv(t,d)),b=document.createElement("button");b.className=d===S.date?"on":"";
   const who=groupPlayers().filter(pl=>{const u=uidOf(pl);return(u===uid&&store[d+ty])||lastRows.some(r=>r.uid===u&&r.date===d&&r.type===ty&&(r.group||"").toLowerCase()===g)}).map(pl=>'<i class="pw'+(uidOf(pl)===uid?" me":"")+'">'+playerName(pl)[0]+"</i>").join("");
   b.innerHTML="<span>"+(k===0?"Vandaag":k===1?"Gisteren":dnl(d))+(featOf(d)===t?" · van de dag":"")+(isWk(d)?" · weekend":"")+"</span>"+(who?'<span class="lw">'+who+"</span>":"");
   b.onclick=ev=>{ev.stopPropagation();pop.classList.remove("open");load(S.type,false,false,d)};pop.append(b)}
  const r=ab.getBoundingClientRect();pop.style.top=Math.round(r.bottom+6)+"px";pop.style.left=Math.round(Math.max(6,Math.min(innerWidth-236,r.left+r.width/2-115)))+"px";pop.classList.add("open")};
 document.addEventListener("pointerdown",e=>{if(pop.classList.contains("open")&&!e.target.closest("#archp,#arch")){pop.classList.remove("open");e._closed=true}},true)}$("#next").onclick=()=>RANDOM?UX.randomSettings(S.type):showNewFree(S.type,false,true);
let LAYW=innerWidth,LAYH=innerHeight,LAYRT=0;
function resetPuzzleFit(){if(!S)return;delete S._csFit;delete S._hexFit;delete S._murMS;MURMS=0}
addEventListener("resize",()=>{clearTimeout(LAYRT);LAYRT=setTimeout(()=>{const w=innerWidth,h=innerHeight,dw=Math.abs(w-LAYW),dh=Math.abs(h-LAYH),turn=(w>h)!==(LAYW>LAYH);if(!turn&&dw<24&&dh<100)return;LAYW=w;LAYH=h;resetPuzzleFit();if(S.p)render()},140)});
/* ---- Opslaan ---- */
const PKEY="pdprog4";
function progAll(){try{return JSON.parse(lsGet(PKEY)||"{}")}catch(e){return{}}}
function progKey(t,pr,d,sf){const nv=t==="nono"&&S&&S.type==="nono"&&S.nv==="color"?"c":"";return pr?"p:"+t+sf+nv:"d:"+d+":"+t+sf}
const cloudProgKey=k=>encodeURIComponent(k).replace(/\./g,"%2E");
const cloudProgOk=()=>!PHONE&&uid&&uid!=="x"&&window.PD_DB&&window.PD_DB.saveProgress;
let cloudProgPromise=null,cloudProgLast={},cloudProgPullAt=0,cloudProgPulling=false;
function progressDeletions(){try{return JSON.parse(lsGet("pdprogdeleted:"+uid)||"{}")}catch(e){return{}}}
function progressDeletedAt(k){return Number(progressDeletions()[k])||0}
function rememberProgressDeletion(k,at){const marks=progressDeletions();marks[k]=Math.max(Number(marks[k])||0,at);lsSet("pdprogdeleted:"+uid,JSON.stringify(marks));return marks[k]}
function progressRelevant(k){return true}
function progressSolved(k,e){if(k.startsWith("d:")){const a=k.split(":"),sk=a[1]+a.slice(2).join(":");return localDone(sk)}if(k.startsWith("p:")&&e&&e.seed){const sid=String(e.seed).replace(/\W/g,"").slice(-8);const m=progressMeta(k,e);return [...freeLoc(),...lastRows.filter(r=>r.uid===uid)].some(r=>m&&String(r.type).split("~")[1]?.split(".")[0]===m.type&&String(r.type).endsWith("~"+sid))}return false}
function progressPct(){if(!S||!S.p)return 0;const p=S.p,cur=S.cur,ratio=(a,b)=>b?Math.max(a>0?1:0,Math.min(99,Math.round(100*a/b))):0;
 if(S.type==="bin"&&cur){let a=0,b=0;for(let i=0;i<cur.length;i++)if(!p.giv||p.giv[i]<0){b++;if(cur[i]>=0)a++}return ratio(a,b)}
 if(["star","nono","plus"].includes(S.type)&&cur)return ratio(cur.filter(v=>v!==0).length,cur.length);
 if(S.type==="kak"&&cur){let a=0,b=0;for(let i=0;i<cur.length;i++)if(p.w&&p.w[i]){b++;if(cur[i]>0)a++}return ratio(a,b)}
 if(S.type==="hex"&&S.hx){const base=new Set([...(p.rev0||[]),...(p.zs||[])]),a=[...S.hx.rev].filter(i=>!base.has(i)).length,b=Math.max(0,(p.cells||[]).length-base.size);return ratio(a,b)}
 if(S.type==="mur"&&cur)return ratio(cur.filter(v=>v!==-1).length,cur.length);
 if(S.type==="m24")return ratio(S.r||0,5);return 0}
/* Firestore kan geen bordlijsten direct in een geschiedenislijst bewaren. Alleen de cloudversie krijgt een omhullend object. */
function cloudProgressHistory(e,encode){const out=Object.assign({},e);for(const key of ["hist","redo"])if(Array.isArray(out[key]))out[key]=out[key].map(step=>encode?(Array.isArray(step)?{board:step}:step):(step&&Array.isArray(step.board)?step.board:step));return out}
function cloudPushProgress(k,e,force){if(!cloudProgOk()||!e||progressSolved(k,e)||(Number(e.at)||0)<=progressDeletedAt(k))return;if(navigator.onLine===false){UX.storage(k,{at:e.at,remote:"failed"});return}const now=Date.now();if(!force&&now-(cloudProgLast[k]||0)<60000)return;cloudProgLast[k]=now;
 const entry=Object.assign(cloudProgressHistory(e,true),{k}),saveStarted=Date.now();UX.storage(k,{at:e.at,remote:"saving"});
 return Promise.resolve().then(()=>window.PD_DB.saveProgress({uid,group:$("#group").value.trim(),name:$("#name").value.trim()||"Speler",ck:cloudProgKey(k),entry})).then(()=>{if(progressDeletedAt(k)>=(Number(e.at)||saveStarted))return cloudClearProgress(k);UX.storage(k,{at:e.at,remote:"saved"})}).catch(()=>{cloudProgLast[k]=Date.now();UX.storage(k,{at:e.at,remote:"failed"})})}
function cloudClearProgress(k){if(!cloudProgOk()||!window.PD_DB.clearProgress)return;window.PD_DB.clearProgress({uid,group:$("#group").value.trim(),ck:cloudProgKey(k),at:progressDeletedAt(k)||Date.now()}).catch(()=>{})}
function progDel(k){const a=progAll(),at=Math.max(Date.now(),Number(a[k]?.at)||0);if(k in a){delete a[k];lsSet(PKEY,JSON.stringify(a))}rememberProgressDeletion(k,at);cloudClearProgress(k)}
/* Hints, geziene fouten en vergissingen groeien alleen: neem wat de cloud méér weet over in het lokale bord, zonder het bord of at aan te raken. */
function mergeMetaInto(l,r){let ch=false;for(const k of["mist","hintLegacy"]){const v=Math.max(Number(l[k])||0,Number(r[k])||0);if(v!==(Number(l[k])||0)){l[k]=v;ch=true}}
 const lv=Object.assign({},l.hintLedger||{}),se=Object.assign({},l.seenErrors||{});for(const[k,v]of Object.entries(r.hintLedger||{}))if((Number(v)||0)>(Number(lv[k])||0)){lv[k]=v;ch=true}for(const k of Object.keys(r.seenErrors||{}))if(!se[k]){se[k]=true;ch=true}
 const hn=Math.max(Number(l.hints)||0,Number(r.hints)||0,(Number(l.hintLegacy)||0)+Object.keys(lv).length);if(hn!==(Number(l.hints)||0)){l.hints=hn;ch=true}if(ch){l.hintLedger=lv;l.seenErrors=se}return ch}
function mergeCloudProgress(mp){if(PHONE||!mp)return false;const a=progAll(),remote={};let ch=false,reload=false,curk=S&&S.p?progKey(S.type,S.practice,S.date,S.sf):"";
 Object.values(mp).forEach(raw=>{if(!raw||!raw.k)return;const e=cloudProgressHistory(raw,false);remote[e.k]=e;const k=e.k,l=a[k];if(e.deleted){const at=rememberProgressDeletion(k,Number(e.at)||0);if(l&&(Number(l.at)||0)<=at){delete a[k];ch=true}if(k===curk&&(!l||(Number(l.at)||0)<=at))S.discarded=true;return}if((Number(e.at)||0)<=progressDeletedAt(k)){cloudClearProgress(k);return}if(!progressRelevant(k)||progressSolved(k,e)){cloudClearProgress(k);return}if(!l||(e.at||0)>(l.at||0)){const z=Object.assign({},e);delete z.k;/* Een nieuwer bord uit de cloud mag lokale, nog niet bevestigde hints/fouten niet wissen: voeg ze samen en push ze alsnog. */const extra=l?mergeMetaInto(z,l):false;a[k]=z;ch=true;if(extra){cloudPushProgress(k,z,true);if(k===curk&&S&&S.p){S.hintLedger=Object.assign({},z.hintLedger);S.seenErrors=Object.assign({},z.seenErrors);S.mist=z.mist||0;S.hintLegacy=z.hintLegacy||0;S.hints=z.hints||0}}if(k===curk&&!document.body.classList.contains("home")&&(e.at||0)>(S._saveAt||0))reload=true}else if(l&&mergeMetaInto(l,e)){ch=true;if(k===curk&&S&&S.p){S.hintLedger=Object.assign({},l.hintLedger);S.seenErrors=Object.assign({},l.seenErrors);S.mist=l.mist||0;S.hintLegacy=l.hintLegacy||0;S.hints=l.hints||0}}});
 for(const[k,at]of Object.entries(progressDeletions()))if(!a[k]||(Number(a[k].at)||0)<=at){if(a[k]){delete a[k];ch=true}if(!remote[k]?.deleted||(Number(remote[k].at)||0)<at)cloudClearProgress(k)}
 const now=Date.now();for(const[k,e0]of Object.entries(a)){if(!progressRelevant(k)||progressSolved(k,e0))continue;let e=e0;if(!e.at&&!remote[k]){e=Object.assign({},e,{at:now});a[k]=e;ch=true}const r=remote[k];if(!r||(e.at||0)>(r.at||0))cloudPushProgress(k,e,true)}
 if(ch&&!lsSet(PKEY,JSON.stringify(a))&&curk)UX.storage(curk,{local:false,remote:"saved"});if(reload&&S&&S.p&&!S.done){const t=S.type,pr=S.practice,d=S.date;S.start=0;if(pr)load(t,pr,false,d);else load(t,false,false,d,false,curk)}else if(document.body.classList.contains("home"))try{renderHome()}catch(e){}return ch}
function pullCloudProgress(force){if(PHONE||!uid||uid==="x"||!window.PD_DB||!window.PD_DB.getProgress)return Promise.resolve(false);if(cloudProgPulling)return cloudProgPromise||Promise.resolve(false);const now=Date.now();if(!force&&now-cloudProgPullAt<15000)return Promise.resolve(false);cloudProgPullAt=now;cloudProgPulling=true;
 return cloudProgPromise=window.PD_DB.getProgress($("#group").value.trim(),uid).then(mergeCloudProgress).catch(()=>{if(S&&S.p)UX.storage(progKey(S.type,S.practice,S.date,S.sf),{remote:"failed"});return false}).finally(()=>{cloudProgPulling=false})}
function persist(forceCloud){if(S.discarded||!S.p||S.done||!S.start||!S.seed)return;const a=progAll();let pruned=false;
 const k=progKey(S.type,S.practice,S.date,S.sf),pc=progressPct();
 /* Alleen bordinvoer of eigen aantekeningen maken dit een lopende puzzel; hints bekijken en controleren niet. */
 if(pc<=0&&!(S.nt&&Object.values(S.nt).some(Boolean))&&!(S.cs&&Object.values(S.cs).some(Boolean))&&!(S.str&&S.str.size)&&!(S.sstr&&S.sstr.size)){if(k in a){rememberProgressDeletion(k,Math.max(Date.now(),Number(a[k].at)||0));delete a[k];pruned=true;cloudClearProgress(k)}if(pruned)lsSet(PKEY,JSON.stringify(a));S._saveAt=0;UX.saves.delete(k);UX.paintStorage();return}
 const e={seed:S.seed,gv:GV,mv:S.mv||MGV,pv:PGV,el:playMs(),pen:0,mist:S.mist||0,hints:S.hints||0,hintLedger:S.hintLedger||{},hintLegacy:S.hintLegacy||0,seenErrors:S.seenErrors||{},pc,group:$("#group").value.trim()};
 if(S.type==="nono")e.nv=S.nv;
 if(S.type==="bin")e.bv=S.bv||BGV;if(S.type==="hex")e.hv=S.hv||HGV;
 if(S.hx){e.rev=[...S.hx.rev];e.cs=S.cs||{}}else if(S.type==="m24")e.r=S.r;else if(S.cur)e.cur=S.cur;if(S.str)e.str=[...S.str];if(S.sstr&&S.sstr.size)e.sstr=[...S.sstr];if(S.nt&&Object.keys(S.nt).length)e.nt=S.nt;
 /* Hervatten moet ook echt hervatten: bewaar een begrensde undo/redo-geschiedenis.
    Maak 24 heeft een eigen ronde-state en laten we hier bewust buiten. */
 if(S.type!=="m24"){if(S.hist&&S.hist.length)e.hist=S.hist.slice(-60);if(S.redo&&S.redo.length)e.redo=S.redo.slice(-30)}
 /* Alleen een echte wijziging (zet, notitie, undo/redo, reset) geeft een nieuwe at. Verstreken speeltijd (el) niet: anders wint een oud bord op een stil apparaat van nieuwere zetten van een ander apparaat. */
 const prev=a[k],META=["el","mist","hints","hintLedger","hintLegacy","seenErrors","group"],strip=(x,drop)=>{if(!x)return"";const q=Object.assign({},x);delete q.at;for(const m of drop)delete q[m];return JSON.stringify(q)},plain=x=>strip(x,["el"]),boardOf=x=>strip(x,META),changed=!prev||plain(prev)!==plain(e),boardChanged=!prev||boardOf(prev)!==boardOf(e);
 /* at hoort bij het bord: alleen bord/notitie/undo/redo/reset verhoogt hem. Hints en fouten worden wel bewaard en gepusht, maar met de oude at; de cloud voegt ze dan samen met een nieuwer bord. */
 e.at=boardChanged?Math.max(Date.now(),progressDeletedAt(k)+1):(prev.at||Date.now());a[k]=e;S._saveAt=e.at;const local=lsSet(PKEY,JSON.stringify(a));UX.storage(k,{at:e.at,local,remote:changed?"local":(UX.saves.get(k)||{}).remote});if(changed||forceCloud)cloudPushProgress(k,e,!!forceCloud||(changed&&!boardChanged))}
setInterval(persist,3000);
/* Desktop: de klik waarmee een inactief Gepuzzellig-venster weer focus krijgt mag geen puzzelactie zijn.
   Dit geldt voor het hele speelvlak, dus ook lege achtergrond die normaal de invulstand wisselt.
   Alleen een echte muis op een desktop/fine-pointer valt hieronder; touch en Pencil blijven ongemoeid. */
let activationClickPending=false,activationClickTimer=0,activationClickTarget=null,activationClickUntil=0;
const desktopPlayView=()=>!!(S&&S.p&&!document.body.classList.contains("home")&&!document.body.classList.contains("newpick"));
const desktopMouse=()=>matchMedia("(hover:hover) and (pointer:fine)").matches;
function armActivationClick(){activationClickPending=true;activationClickTarget=null;activationClickUntil=0;clearTimeout(activationClickTimer)}
function expireActivationClick(){clearTimeout(activationClickTimer);activationClickTimer=setTimeout(()=>{activationClickPending=false;activationClickTarget=null;activationClickUntil=0},320)}
document.addEventListener("pointerdown",e=>{if(!activationClickPending||e.pointerType!=="mouse"||e.button!==0||!desktopMouse()||!desktopPlayView())return;activationClickPending=false;activationClickTarget=e.target;activationClickUntil=performance.now()+600;e.preventDefault();e.stopImmediatePropagation()},true);
document.addEventListener("click",e=>{if(!activationClickTarget||performance.now()>activationClickUntil)return;const same=e.target===activationClickTarget||activationClickTarget.contains?.(e.target)||e.target.contains?.(activationClickTarget);if(!same)return;activationClickTarget=null;activationClickUntil=0;e.preventDefault();e.stopImmediatePropagation()},true);
document.addEventListener("visibilitychange",()=>{if(document.hidden){pausePlay();persist(true)}else pullCloudProgress(true).finally(()=>resumePlay())});
addEventListener("blur",()=>{armActivationClick();pausePlay();persist(true)});
addEventListener("focus",()=>{if(activationClickPending)expireActivationClick();if(!document.hidden&&playScreenActive())pullCloudProgress(true).finally(()=>resumePlay())});
addEventListener("pagehide",()=>{pausePlay();persist(true)});
addEventListener("pageshow",()=>{pullCloudProgress(true).finally(()=>resumePlay())});
/* ---- Controleren ---- */
function wrongCells(){const{type,p,cur}=S,o=[];if(!cur)return o;cur.forEach((v,i)=>{
 if(type==="bin"){if(v>=0&&v!==p.sol[i])o.push(i)}
 else if(type==="star"){if((v===2&&!p.sol[i])||(v===1&&p.sol[i]))o.push(i)}
 else if(type==="nono"){if(p.color){if((v>0&&v!==p.sol[i])||(v===-1&&p.sol[i]>0))o.push(i)}else if((v===1&&!p.sol[i])||(v===2&&p.sol[i]))o.push(i)}
 else if(type==="plus"){if((v===1&&!p.sol[i])||(v===2&&p.sol[i]))o.push(i)}
 else if(type==="kak"){if(v>0&&v!==p.sol[i])o.push(i)}
 else if(type==="mur"){if(v>=0&&p.sol[v]!==i||v===-2&&p.sol.includes(i))o.push(i)}});return o}
function doCheck(){if(S.done||!S.p||!["bin","star","nono","kak","mur","plus"].includes(S.type))return;const bad=wrongCells(),m=$("#checkfeedback");
 const board=S.type==="mur"?$("#mgrid"):$("#grid");if(board){board.classList.remove("checkgood","checkbad");void board.offsetWidth;board.classList.add(bad.length?"checkbad":"checkgood");clearTimeout(board._checkTimer);board._checkTimer=setTimeout(()=>board.classList.remove("checkgood","checkbad"),bad.length?4500:2500)}
 const els=bad.map(i=>S.type==="kak"?$("#grid").children[i]:S.type==="mur"?S.mcells[i]:S.cells[i]).filter(Boolean);els.forEach(d=>d.classList.add("bad"));
 if(bad.length)registerErrors(bad);persist();
 const t=bad.length?(bad.length===1?"1 vakje klopt niet":bad.length+" vakjes kloppen niet"):"Alles wat je hebt ingevuld klopt",short=bad.length?bad.length+(bad.length===1?" fout":" fouten"):"Tot nu toe goed";
 m.setAttribute("role","status");m.setAttribute("aria-live","polite");m.setAttribute("aria-label",t);m.classList.remove("good","warn");m.classList.add(bad.length?"warn":"good");m._lv=[(bad.length?"⚠ ":"✓ ")+short,bad.length?"⚠ "+bad.length:"✓ Klopt tot nu",bad.length?"⚠":"✓"];m.textContent=m._lv[0];placeCheckMsg(m);const shown=m.textContent;clearTimeout(m._timer);m._timer=setTimeout(()=>{els.forEach(d=>d.classList.remove("bad"));if(m.textContent===shown){m.textContent="";m.classList.remove("good","warn")}},bad.length?4500:2500)}
/* De uitslag staat in de kop, tussen de Home-knop en de knoppen rechts, zodat hij het bord nooit afdekt. */
function placeCheckMsg(m){const a=$("#tbHome")?.getBoundingClientRect(),t=$("#tbTitle")?.getBoundingClientRect(),tm=[$("#msg"),$("#time")].find(e=>e&&!e.hidden&&e.getBoundingClientRect().width>0),tr=tm?tm.getBoundingClientRect():null,rs=["#saveWarn","#peerLive","#tbMore","#pm"].map(id=>$(id)).filter(e=>e&&!e.hidden&&e.getBoundingClientRect().width>0).map(e=>e.getBoundingClientRect().left);
 if(!a||!a.width||!rs.length){m.style.top=m.style.height=m.style.left=m.style.maxWidth=m.style.minWidth="";return}
 /* Past de volledige tekst niet tussen de Home-knop en de knoppen rechts (bijv. iPhone met iemand online), dan een kortere variant, zodat hij nooit over een knop komt. */
 const lv=m._lv||[m.textContent];
 for(let i=0;i<lv.length;i++){m.textContent=lv[i];m.style.minWidth=m.style.maxWidth="";const w=m.offsetWidth;let from=a.right+8,to=Math.min(...rs)-8,min="";
  /* iPad: de uitslag komt tussen de titel en de tijd en dekt geen van beide af; is daar geen ruimte, dan komt hij even over de titel. */
  if(t&&t.width>80){const gf=t.right+8,gt=Math.min(to,tr&&tr.left>t.right?tr.left-8:to);if(gt-gf>=w){from=gf;to=gt}else{from=t.left;to=t.right;min=Math.round(t.width)+"px"}}
  if(to-from>=w||i===lv.length-1){m.style.top=Math.round(a.top)+"px";m.style.height=Math.round(a.height)+"px";m.style.left=Math.round((from+to)/2)+"px";m.style.maxWidth=Math.max(28,Math.round(to-from))+"px";m.style.minWidth=min;return}}}
$("#chk").onclick=doCheck;$("#chk").title="Dezelfde verkeerde invoer opnieuw controleren telt niet opnieuw als foutmoment.";
/* ---- Weergave: systeem, licht of donker ---- */
let THEME_MODE=(()=>{const t=lsGet("pdtheme");return t==="light"||t==="dark"||t==="system"?t:"system"})();const themeMode=()=>THEME_MODE;
const themeIcon=m=>m==="light"?'<svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/></svg>':m==="dark"?'<svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 15.5A8 8 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>':'<svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" opacity=".18"/></svg>';
function updTheme(redraw){const mode=themeMode(),root=document.documentElement;if(mode==="system")root.removeAttribute("data-theme");else root.dataset.theme=mode;
 const dark=isDark(),meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?"#171e2d":"#f4ebd4";
 const th=$("#theme"),ico=themeIcon(mode),lbl=mode==="system"?"Systeem":mode==="dark"?"Donker":"Licht";
 if(th){if(th.closest&&th.closest("#more"))th.innerHTML='<span class="ic">'+ico+'</span><span>Weergave: '+lbl+'</span>';else th.innerHTML=ico+(PHONE?" <span>"+lbl+"</span>":"");th.title="Weergave: "+lbl+" · tik om te wisselen"}
 const nt=document.querySelector("[data-nav-theme]");if(nt){nt.innerHTML=ico;nt.setAttribute("aria-label","Weergave: "+lbl)}
 document.querySelectorAll(".htheme [data-theme-mode],.themeMenu [data-theme-mode]").forEach(b=>{const on=b.dataset.themeMode===mode;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false")});
 if(redraw&&typeof S!=="undefined"&&S&&S.p&&!document.body.classList.contains("home")){if(S.type==="hex")setTimeout(rHex,0);else render()}}
function setThemeMode(mode){if(!["system","light","dark"].includes(mode))mode="system";THEME_MODE=mode;if(mode==="system")document.documentElement.removeAttribute("data-theme");else document.documentElement.dataset.theme=mode;lsSet("pdtheme",mode);updTheme(true)}
addEventListener("storage",e=>{if(e.key!=="pdtheme")return;const m=e.newValue;THEME_MODE=m==="light"||m==="dark"||m==="system"?m:"system";updTheme(true)});
function makeThemeSeg(){const d=document.createElement("div");d.className="themeMenu";d.setAttribute("role","group");d.setAttribute("aria-label","Weergave");[["light","Licht"],["dark","Donker"],["system","Systeem"]].forEach(([m,tx])=>{const b=document.createElement("button");b.type="button";b.dataset.themeMode=m;b.innerHTML=`<span>${themeIcon(m)}</span><b>${tx}</b>`;b.onclick=()=>setThemeMode(m);d.append(b)});return d}
$("#theme").onclick=()=>{const m=themeMode(),next=m==="system"?"light":m==="light"?"dark":"system";setThemeMode(next)};
updTheme(false);{const mq=matchMedia("(prefers-color-scheme: dark)"),fn=()=>{if(themeMode()==="system")updTheme(true)};if(mq.addEventListener)mq.addEventListener("change",fn);else if(mq.addListener)mq.addListener(fn)}
/* ---- iPhone-indeling: bovenbalk, compact menu en knoppenbalk onderaan ---- */
function phoneLayout(){document.body.classList.add("phone");const hd=$("header"),main=$("main");
 const pm=document.createElement("button");pm.id="pm";pm.textContent="⋯";pm.title="Menu";
 const pmp=document.createElement("div");pmp.id="pmp";document.body.append(pmp);
 const prow=document.createElement("div");prow.id="prow";main.insertBefore(prow,main.firstChild);const plive=document.createElement("button");plive.type="button";plive.id="peerLive";plive.className="peerlive";plive.hidden=true;plive.innerHTML="<i></i><span></span>";plive.setAttribute("aria-expanded","false");plive.onclick=e=>{e.stopPropagation();togglePeerLivePop()};const plivePop=document.createElement("div");plivePop.id="peerLivePop";plivePop.className="peerlivepop";plivePop.hidden=true;document.body.append(plivePop);prow.append(plive,pm);document.addEventListener("pointerdown",e=>{if(!plivePop.hidden&&!e.target.closest("#peerLive,#peerLivePop,[data-live-badge]")){plivePop.hidden=true;plive.setAttribute("aria-expanded","false")}},true);
 const pbot=document.createElement("div");pbot.id="pbot";document.body.append(pbot);
 prow.append($("#arch"),$("#hexstat"),$("#msg"));
 pbot.append($("#undo"),$("#redo"),$("#nmode"),$("#pmode"),$("#mb"),$("#mz"),$("#potb"),$("#notewipe"),$("#hintb"),$("#chk"));$("#potb").innerHTML="✎";$("#notewipe").innerHTML="×";$("#pxb").textContent="✕";$("#pob").textContent="○";$("#nf").textContent="■";$("#nx").textContent="✕";
 $("#sbtn").insertAdjacentHTML("beforeend","<span>Scorebord</span>");pmp.append($("#next"),$("#autocross"),$("#sbtn"),$("#helpb"),$("#ctrlb"),$("#reset"),$("#time"),$("#streak"),makeThemeSeg(),$("#authbtn"));$("#theme").hidden=true;
 $("#chk").innerHTML="✓<span> Klopt?</span>";{const ico=$("#hintb").querySelector("svg");$("#hintb").innerHTML=(ico?ico.outerHTML:"")+"<span> Hint</span>";}
 pm.onclick=()=>pmp.classList.toggle("open");pmp.addEventListener("click",e=>{if(e.target.closest("button"))setTimeout(()=>pmp.classList.remove("open"),80)});
 document.addEventListener("pointerdown",e=>{if(pmp.classList.contains("open")&&!e.target.closest("#pmp,#pm")){pmp.classList.remove("open");e._closed=true}},true);
 const SH={bin:"Binair",star:"Star",nono:"Nono",hex:"Hex",plus:"Plus",mur:"Moord"};document.querySelectorAll("#tabs button").forEach(b=>{const sp=b.querySelector("span");if(sp&&SH[b.dataset.t])sp.textContent=SH[b.dataset.t]});
 updTheme()}
if(PHONE)phoneLayout();
/* ===== Vandaag-scherm, rustige speelweergave en hintpaneel ===== */
let HOMEREADY=false;
/* Puzzeliconen (herontwerp stap 3): eigen tekeningen in plaats van teksttekens, zodat ze overal even groot en scherp zijn. */
const TGLYPH={bin:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.2" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M13.6 8.2l7.2 7.6M20.8 8.2l-7.2 7.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.75 5.75 6.3.8-4.6 4.4 1.15 6.25L12 16.95 6.4 20l1.15-6.25-4.6-4.4 6.3-.8z"/></svg>',nono:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.2"/><rect x="13" y="13" width="7" height="7" rx="1.2"/><rect x="13" y="4" width="7" height="7" rx="1.2" opacity=".45"/><rect x="4" y="13" width="7" height="7" rx="1.2" opacity=".45"/></svg>',hex:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/></svg>',plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',mur:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.8" fill="none" stroke="currentColor" stroke-width="2.8"/><path d="M15 15l5 5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>'};
const FREE_NAME=(t,nv)=>t==="nono"&&nv==="color"?"Kleurnonogram":TYPES[t]||t;
/* Vaste tekening per puzzelsoort voor de Puzzel van de dag: een leeg bord in de echte kleuren en vormen van dat puzzelscherm, geen oplossing. */
const pvdArt=t=>{const R=(x,y,w,h,f,e="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${e}/>`,T=(x,y,v,f,c,w=800)=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" font-weight="${w}" text-anchor="middle" dominant-baseline="central">${v}</text>`,
 grid=(n,m,x0,y0,s,c)=>{let d="";for(let i=1;i<n;i++)d+=`M${x0+i*s} ${y0}v${m*s}`;for(let j=1;j<m;j++)d+=`M${x0} ${y0+j*s}h${n*s}`;return`<path d="${d}" stroke="${c}" stroke-width="1" fill="none"/>`},
 frame=(c,w=4,r=12,bg="#fff")=>`<rect x="${w/2+2}" y="${w/2+2}" width="${108-w}" height="${108-w}" rx="${r}" fill="${bg}" stroke="${c}" stroke-width="${w}"/>`,
 clip=(id,body,w=4)=>`<clipPath id="pvdc-${id}"><rect x="${w+2}" y="${w+2}" width="${108-2*w}" height="${108-2*w}" rx="9"/></clipPath><g clip-path="url(#pvdc-${id})">${body}</g>`;
 const art={
  /* Star Battle: pastelkleurige gebieden met dikke donkere grenzen. */
  star:(()=>{const o=6,s=20,M=["aabbb","aabcb","ddccc","deecc","deeee"],C={a:"#c9d6ec",b:"#ece6c8",c:"#c9eadb",d:"#ecc9c9",e:"#dcccec"};let f="",d="";
   for(let r=0;r<5;r++)for(let c=0;c<5;c++){f+=R(o+c*s,o+r*s,s,s,C[M[r][c]]);if(c<4&&M[r][c]!==M[r][c+1])d+=`M${o+(c+1)*s} ${o+r*s}v${s}`;if(r<4&&M[r][c]!==M[r+1][c])d+=`M${o+c*s} ${o+(r+1)*s}h${s}`}
   return frame("#3b3f47")+clip("star",f+grid(5,5,o,o,s,"#dfe3ea")+`<path d="${d}" stroke="#262a31" stroke-width="2.6" stroke-linecap="square" fill="none"/>`)})(),
  /* Binair: open rondjes en kruisjes, met de aanwijzingen links en onder. */
  bin:(()=>{const o=26,s=16,G=[[0,0,"o"],[0,3,"x"],[1,1,"x"],[1,4,"o"],[2,2,"o"],[3,0,"x"],[3,3,"o"],[4,1,"o"],[4,4,"x"]],L=[["3","2"],["2","3"],["4","1"],["2","3"],["3","2"]];
   const sym=([r,c,v])=>{const x=o+c*s+s/2,y=6+r*s+s/2;return v==="o"?`<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#7a52d6" stroke-width="2"/>`:`<path d="M${x-4.2} ${y-4.2}l8.4 8.4M${x+4.2} ${y-4.2}l-8.4 8.4" stroke="#22252b" stroke-width="2" stroke-linecap="round"/>`};
   return frame("#3b3f47")+clip("bin",R(6,6,20,100,"#f4f5f8")+R(6,86,100,20,"#f4f5f8")+grid(5,5,o,6,s,"#dde1e8")+`<path d="M${o} 6V86M6 86H106" stroke="#cfd4dc" stroke-width="1.2"/>`+G.map(sym).join("")+L.map((v,i)=>T(16,6+i*s+s/2-3.6,v[0],7,"#22252b")+T(16,6+i*s+s/2+4,v[1],7,"#7a52d6")).join("")+["2","3","1","3","2"].map((v,i)=>T(o+i*s+s/2,92.5,v,7,"#22252b")+T(o+i*s+s/2,100,["3","2","4","2","3"][i],7,"#7a52d6")).join(""))})(),
  /* Nonogram: gekleurde aanwijzingen boven en links, een leeg raster. */
  nono:(()=>{const o=40,s=13.2,K={r:"#d9534f",b:"#2f7fd0",y:"#e3b22b"},chip=(x,y,v,k)=>`<rect x="${x-4.6}" y="${y-4.6}" width="9.2" height="9.2" rx="2.4" fill="${K[k]}"/>`+T(x,y+.3,v,6.6,k==="y"?"#2b2205":"#fff"),
   top=[[["2","r"],["1","y"]],[["3","b"]],[["1","r"],["2","y"]],[["4","y"]],[["1","b"],["1","r"]]],left=[[["1","r"],["3","y"]],[["2","b"]],[["1","y"],["1","r"],["2","b"]],[["3","r"]],[["2","y"],["1","b"]]];
   let c="";top.forEach((col,i)=>col.slice().reverse().forEach(([v,k],j)=>c+=chip(o+i*s+s/2,o-7-j*11,v,k)));left.forEach((row,i)=>row.slice().reverse().forEach(([v,k],j)=>c+=chip(o-7-j*11,o+i*s+s/2,v,k)));
   return frame("#e06a6a")+c+R(o,o,5*s,5*s,"#fff")+grid(5,5,o,o,s,"#dde1e8")+`<rect x="${o}" y="${o}" width="${5*s}" height="${5*s}" fill="none" stroke="#c9ced8" stroke-width="1"/>`})(),
  /* Pluszle: witte vakken met getallen, de sommen in lichtblauw rechts en onder. */
  plus:(()=>{const o=6,s=20,N=[[9,5,2,1],[2,6,7,8],[8,4,1,5],[3,2,9,2]];
   return frame("#4a8ad8")+clip("plus",R(o+4*s,o,s,100,"#d3e3f6")+R(o,o+4*s,100,s,"#d3e3f6")+grid(5,5,o,o,s,"#c9d6e8")+`<path d="M${o+4*s} ${o}V106M${o} ${o+4*s}H106" stroke="#8fb3e3" stroke-width="1.4"/>`+N.map((r,i)=>r.map((v,j)=>T(o+j*s+s/2,o+i*s+s/2+.5,v,12,"#1f2937")).join("")).join("")+["11","16","8","9"].map((v,i)=>T(o+4*s+s/2,o+i*s+s/2+.5,v,10,"#2a5ea8")).join("")+["12","13","8","14"].map((v,j)=>T(o+j*s+s/2,o+4*s+s/2+.5,v,10,"#2a5ea8")).join("")+T(o+4*s+s/2,o+4*s+s/2+.5,"Σ",11,"#2a5ea8"))})(),
  /* Hexcells: oranje zeshoeken met witte naden, een paar blauw of zwart met een getal. */
  hex:(()=>{const r=11.2,h=r*Math.sqrt(3),n=[3,4,5,4,3],spec={"1,1":["#2f9be4","2"],"2,2":["#2f9be4","5"],"3,2":["#2b2e33","2"],"2,4":["#2f9be4","3"]};let out="";
   n.forEach((k,c)=>{const x=56+(c-2)*1.5*r;for(let i=0;i<k;i++){const y=56+(i-(k-1)/2)*h,sp=spec[c+","+i],p=[0,60,120,180,240,300].map(g=>{const q=g*Math.PI/180;return(x+r*Math.cos(q)).toFixed(1)+" "+(y+r*Math.sin(q)).toFixed(1)}).join("L");out+=`<path d="M${p}Z" fill="${sp?sp[0]:"#f0ad40"}" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>`+(sp?T(x,y+.5,sp[1],10,"#fff"):"")}});
   return frame("#4b96cc",4,12,"#eaf2f9")+out})(),
  /* Murdoku: een plattegrond van 5×5 met vijf kamers in eigen vloerkleur, dichte muren en meubels midden in een vak. */
  mur:(()=>{const o=6,s=20,cx=c=>o+c*s+s/2,K="#2a2c31",
   chair=(c,r)=>`<g transform="translate(${cx(c)} ${cx(r)})" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"><rect x="-4.6" y="-6.8" width="9.2" height="7.5" rx="3" fill="#fff"/><rect x="-4.4" y="-.6" width="8.8" height="4.6" rx="1.4" fill="#e9e9ee"/><rect x="-7.4" y="-2.6" width="3.4" height="7.6" rx="1.6" fill="#fff"/><rect x="4" y="-2.6" width="3.4" height="7.6" rx="1.6" fill="#fff"/><path d="M-5.6 5.4v1.6M5.6 5.4v1.6" stroke="#4a5d7a" stroke-width="1.8" stroke-linecap="round"/></g>`,
   plant=(c,r)=>`<g transform="translate(${cx(c)} ${cx(r)})" stroke="${K}" stroke-width="1" stroke-linejoin="round"><path d="M0 0C-1-5-5-8-8-7c1 4 4 6 8 7zM0 0C1-5 5-8 8-7c-1 4-4 6-8 7zM0 0c-1.5-4-.5-7.5 0-8.5.5 1 1.5 4.5 0 8.5z" fill="#4d9a4b"/><path d="M-5 0h10l-1.4 7h-7.2z" fill="#c96a45"/><path d="M-5.6 0h11.2" stroke-width="1.4"/></g>`,
   table=(c,r)=>`<g transform="translate(${cx(c)} ${cx(r)})" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"><rect x="-6.5" y="-5" width="13" height="8.5" rx="1.6" fill="#c9a06a"/><path d="M-4.6 -2.6h9.2" stroke="#e8cfa3" stroke-width="1"/><path d="M-4.8 3.5v3M4.8 3.5v3" stroke-width="1.8" stroke-linecap="round"/></g>`,
   gift=(c,r)=>`<g transform="translate(${cx(c)} ${cx(r)})" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"><rect x="-6" y="-3" width="12" height="9" rx="1.2" fill="#d6455a"/><rect x="-7" y="-5.5" width="14" height="3.4" rx="1" fill="#d6455a"/><path d="M0 -5.5V6" stroke="#f2c230" stroke-width="2.4"/><path d="M-1 -5.8c-3-3.5-6-1-3.2.2M1 -5.8c3-3.5 6-1 3.2.2" fill="none" stroke="#f2c230" stroke-width="1.6"/></g>`;
   return frame("#c8485a")+clip("mur",R(6,6,40,40,"#ece4cc")+R(46,6,20,100,"#efe3e3")+R(66,6,40,60,"#efedd0")+R(6,46,40,60,"#ecd6d6")+R(66,66,40,40,"#d5ebe0")+grid(5,5,o,o,s,"rgba(60,50,40,.14)")
    +`<path d="M46 6V106M66 6V106M6 46H46M66 66H106" stroke="#24262b" stroke-width="3.4" fill="none"/>`
    +chair(0,0)+table(1,1)+plant(2,1)+chair(4,0)+gift(0,3)+chair(1,4)+table(3,4)+plant(4,3))})()
 };
 return`<svg class="pvdart" viewBox="0 0 112 112" role="img" aria-label="Tekening van een ${TYPES[t]||"puzzel"}-bord">${art[t]||frame("#3b3f47")+grid(6,6,6,6,100/6,"#dde1e8")}</svg>`};
const tIcon=(t,big,nv)=>{const bg=t==="nono"&&nv==="color"?"linear-gradient(135deg,#e84d5b 0 25%,#f2c94c 25% 50%,#27ae60 50% 75%,#2f80ed 75% 100%)":TCOL[t]||"#888";return `<span class="ticon${big?" big":""}" style="background:${bg}">${TGLYPH[t]||"•"}</span>`};
function nieuwLayout(){const B=document.body;B.classList.add("nieuw");
 /* Terug naar Vandaag */
 if(PHONE){const bk=document.createElement("button");bk.id="tbHome";bk.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';bk.setAttribute("aria-label","Terug naar Vandaag");bk.title="Terug naar Vandaag";$("#prow").prepend(bk);bk.onclick=showHome;const ti=document.createElement("div");ti.id="tbTitle";ti.setAttribute("role","button");ti.tabIndex=0;ti.setAttribute("aria-label","Tijd tonen of verbergen");ti.onclick=()=>$("#time").click();bk.after(ti)}
 else{B.classList.add("tablet");
  const tb=document.createElement("div");tb.id="topbar";
  tb.innerHTML='<button id="tbHome" title="Terug naar Vandaag" aria-label="Terug naar Vandaag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button><div id="tbTitle"></div><div id="tbMid"></div><button type="button" id="peerLive" class="peerlive" hidden><i></i><span></span></button><button id="tbMore" title="Meer" aria-label="Meer">⋯</button>';
  $("main").before(tb);$("#tbMid").append($("#msg"),$("#hexstat"),$("#time"));
  const pbot=document.createElement("div");pbot.id="pbot";document.body.append(pbot);
  const g1=document.createElement("div");g1.className="pgrp g1";g1.append($("#undo"),$("#redo"));
  const g2=document.createElement("div");g2.className="pgrp modes";g2.append($("#nmode"),$("#pmode"),$("#mb"),$("#mz"));
  const g3=document.createElement("div");g3.className="pgrp";g3.append($("#potb"),$("#notewipe"),$("#hintb"),$("#chk"));
  pbot.append(g1,g2,g3);
  const more=document.createElement("div");more.id="more";document.body.append(more);
  const sec=(t)=>{const h=document.createElement("div");h.className="mh";h.textContent=t;more.append(h)};
  const lst=(...ids)=>{const d=document.createElement("div");d.className="mlist";ids.forEach(i=>d.append($(i)));more.append(d)};
  const ic=(b,i,t)=>{b.innerHTML='<span class="ic">'+i+'</span><span>'+t+'</span>'};
  sec("Puzzel");lst("#arch","#next","#autocross");sec("Weergave");more.append(makeThemeSeg());sec("Overig");lst("#sbtn","#helpb","#ctrlb","#reset","#authbtn");more.append($("#streak"));$("#theme").hidden=true;
  ic($("#arch"),"<svg class=\"uiicon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"15\" rx=\"2.5\"/><path d=\"M7.5 3.5v4M16.5 3.5v4M3.5 10h17\"/><path d=\"M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01\"/></svg>","Eerdere dagpuzzels");ic($("#next"),"<svg class=\"uiicon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M12 4v16M4 12h16\"/></svg>","Nieuwe puzzel");ic($("#sbtn"),"<svg class=\"uiicon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20V11M10 20V5M16 20v-7M22 20H2\"/></svg>","Overzicht en statistieken");ic($("#helpb"),"<svg class=\"uiicon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.7 9a2.5 2.5 0 1 1 3.2 2.4c-.9.4-.9 1.1-.9 1.8\"/><path d=\"M12 17h.01\"/></svg>","Uitleg van deze puzzel");ic($("#ctrlb"),"<svg class=\"uiicon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"14\" rx=\"3\"/><path d=\"M8 9v6M5 12h6M15 10h.01M18 14h.01\"/></svg>","Bediening");
  {const r=$("#reset");r.innerHTML='<span class="ic"><svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7H3.5v-3.5"/><path d="M4 7a8.5 8.5 0 1 1-.4 9"/></svg></span><span>Opnieuw beginnen</span>'}updTheme();
  $("#tbHome").onclick=showHome;$("#tbMore").onclick=e=>{e.stopPropagation();more.classList.toggle("open")};
  /* Het menu blijft open; alleen bij "Nog een puzzel" gaat het dicht. */
  more.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&b.id==="next")setTimeout(()=>more.classList.remove("open"),80)});
  document.addEventListener("pointerdown",e=>{if(more.classList.contains("open")&&!e.target.closest("#more,#tbMore,#archp")){more.classList.remove("open");e._closed=true}},true)}
 document.body.append($("#side"));{const x=document.createElement("button");x.id="sideX";x.textContent="✕";x.title="Sluiten";x.setAttribute("aria-label","Sluiten");x.onclick=()=>toggleSide(false);$("#side").prepend(x)}
 const home=document.createElement("section");home.id="home";$("main").before(home)}
function updTop(){if(!S||!S.p)return;document.querySelectorAll("#pbot .pgrp").forEach(mg=>mg.classList.toggle("leeg",![...mg.children].some(x=>getComputedStyle(x).display!=="none")));const t=S.type,ti=$("#tbTitle");document.documentElement.style.setProperty("--tc",TCOL[t]);
 const fnv=t==="nono"&&S.practice?S.nv:"",ttl=FREE_NAME(t,fnv),W=S.p.W||S.p.N||0,H=S.p.H||S.p.N||0,size=W&&H?`${W}×${H}`:"",sub=[S.practice?"Vrij puzzelen":S.arch?"Dagpuzzel van "+dnl(S.date):"Dagpuzzel",t==="nono"&&!S.practice?(S.nv==="color"?"Kleur":"Klassiek"):"",LVN[t]?LVL[S.lvl]:"",size,!S.practice&&featOf(S.date)===t?"van de dag":""].filter(Boolean).join(" · ");
 /* iPhone: alleen het niveau (of vrij) onder de naam, met de tijd erachter; tik op de titel om de tijd te tonen of te verbergen. */
 const psub=[S.practice?"Vrij":"",t==="nono"&&!S.practice?(S.nv==="color"?"Kleur":"Klassiek"):"",LVN[t]?LVL[S.lvl]:""].filter(Boolean).join(" · ");
 if(ti)ti.innerHTML=tIcon(t,false,fnv)+`<div><b>${ttl}</b><small>${PHONE?(psub?psub+" · ":"")+`<span class="tbtime">${TSHOW?lastT:"tijd tonen"}</span>`:sub}</small></div>`;updatePeerLive()}
/* Scroll alleen de pagina (#home) naar een element. scrollIntoView schoof op de iPad het hele venster 61px op
   als de pagina zelf niets te scrollen had, en daar kon je niet meer van terug. */
function scrollHomeTo(el,gap=12){const hm=$("#home"),root=document.scrollingElement;if(!hm||!el)return;const top=hm.scrollTop+el.getBoundingClientRect().top-hm.getBoundingClientRect().top-gap;hm.scrollTo({top:Math.max(0,top),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});if(root&&root.scrollTop)root.scrollTop=0}
function menuPageTop(scroller){const reset=()=>{const el=scroller||$("#home");if(el)el.scrollTop=0;const root=document.scrollingElement;if(root)root.scrollTop=0;window.scrollTo(0,0)};reset();if(typeof requestAnimationFrame==="function")requestAnimationFrame(reset)}
window.PD_MENU_PAGE_TOP=menuPageTop;
/* Vaste navigatiebalk (S8, B13): één balk voor Home, Puzzelen, Groepen en Profiel, op elk hoofdscherm op dezelfde plek.
   iPhone onderaan, groot scherm bovenaan; weg tijdens het puzzelen. */
function navActive(){if(!document.body.classList.contains("home"))return"";return HVIEW==="groupset"?"groups":HVIEW==="puzzles"?"puzzles":HVIEW==="score"?(SCOREWHO===uid&&SCOREORIGIN==="profile"?"profile":"groups"):HVIEW===""?"home":""}
/* Herontwerp (Peter 14 december): weergave als rond icoon rechts in de balk (iPad), met een klein menu. De instelling zelf staat in Profiel; dit is een snelkoppeling. */
function toggleNavTheme(btn){let pop=$("#navThemePop");if(!pop){pop=document.createElement("div");pop.id="navThemePop";pop.className="navthemepop";pop.hidden=true;pop.setAttribute("role","region");pop.setAttribute("aria-label","Weergave");const t=document.createElement("b");t.textContent="Weergave";pop.append(t,makeThemeSeg());document.body.append(pop);updTheme(false)}
 const open=pop.hidden;pop.hidden=!open;btn.setAttribute("aria-expanded",String(open));
 const close=e=>{if(e.type==="keydown"&&e.key!=="Escape")return;if(e.type==="click"&&pop.contains(e.target))return;pop.hidden=true;btn.setAttribute("aria-expanded","false");document.removeEventListener("click",close);document.removeEventListener("keydown",close)};
 if(open){document.addEventListener("click",close);document.addEventListener("keydown",close)}}
function syncNav(){const n=$("#appnav");if(!n)return;const a=navActive();n.hidden=!a;document.body.classList.toggle("hasnav",!!a);n.querySelectorAll("[data-nav]").forEach(b=>{const on=b.dataset.nav===a;b.classList.toggle("on",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});if(a)document.documentElement.style.setProperty("--navh",n.offsetHeight+"px")}
function navGo(n){$("#uxDialog")?.setAttribute("hidden","");if(n==="profile"){showMe();return}
 if(n==="groups"){showScore("all");return}
 soft(()=>{HVIEW=n==="puzzles"?"puzzles":"";renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})}
{const n=$("#appnav");if(n){n.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>navGo(b.dataset.nav));const lg=n.querySelector("[data-nav-logo]");if(lg)lg.onclick=()=>navGo("home");const tb=n.querySelector("[data-nav-theme]");if(tb)tb.onclick=e=>{e.stopPropagation();toggleNavTheme(tb)};const o=new MutationObserver(syncNav);o.observe(document.body,{attributes:true,attributeFilter:["class"]});addEventListener("resize",syncNav)}}
function showHome(){if(HOMEREADY&&!document.body.classList.contains("home")){soft(showHomeNow);return}showHomeNow()}
function showHomeNow(){if($("#checkfeedback"))$("#checkfeedback").textContent="";document.body.classList.remove("layout-wide","layout-rail","layout-bottom");window.LAYOUT_BOTTOM=false;RANDOM=false;if(HOMEREADY)pauseAndPersistActive(true);HVIEW="";HDOPEN="";clearHint();const m=$("#more");if(m)m.classList.remove("open");toggleSide(false);document.body.classList.remove("newpick");document.body.classList.add("home");if(window.PD_APPLY_SW_UPDATE&&window.PD_APPLY_SW_UPDATE())return;const np=$("#npm");if(np)np.hidden=true;tapMode();renderHome();if(HOMEREADY)pageIn($("#home"));window.PD_MENU_PAGE_TOP?.();pingOnline(true)}
const dayLvDevice=(t,ds,phone)=>{if(!dagVast(ds))return null;return semanticLevel(t,dailyDifficultyFor(t,ds),phone)};
const dayTypeDevice=(t,ds,phone)=>{const l=dayLvDevice(t,ds,phone);return t+sfx(l||dagLv(t,ds))};
function myDone(td,t){if(!dagVast(td)){const re=new RegExp("^"+td+t+"(\\.\\d)?$");return Object.keys(store).find(k=>re.test(k))||""}const ty=dayTypeDevice(t,td,PHONE),k=td+ty;return localDone(k)||lastRows.some(r=>r.uid===uid&&r.date===td&&r.type===ty)?k:""}
function myDoneOther(td,t){if(!dagVast(td))return"";const ty=dayTypeDevice(t,td,!PHONE),k=td+ty;return localDone(k)||lastRows.some(r=>r.uid===uid&&r.date===td&&r.type===ty)?k:""}
function progressMeta(k,e){let m;if((m=/^d:(\d{4}-\d\d-\d\d):([a-z0-9]+)(?:\.(\d))?$/.exec(k))){const t=m[2],d=m[1];return{k,e,practice:false,date:d,type:t,lvl:+(m[3]||2),color:t==="nono"&&(["classic","color"].includes(e?.nv)?e.nv==="color":nonoDayVariant(d)==="color")}};
 if((m=/^p:([a-z0-9]+?)(?:\.(\d))?(c)?$/.exec(k)))return{k,e,practice:true,date:dstr(),type:m[1],lvl:+(m[2]||2),color:!!m[3]};return null}
const nonoMetaVariant=m=>m&&m.type==="nono"?(m.color?"color":"classic"):"";
function currentSessionMeta(){return S&&S.p?{type:S.type,practice:!!S.practice,date:S.date,nv:S.nv,lvl:S.lvl,done:!!S.done,pc:progressPct(),key:S.practice?progKey(S.type,S.practice,S.date,S.sf):""}:null}
function pauseAndPersistActive(forceCloud){if(!S||!S.p||S.done||!S.start)return false;pausePlay();persist(!!forceCloud);return true}
function setFreePreferences(t,l,nv){if(LVN[t]&&l){LV[t]=l;lsSet("pdlvl",JSON.stringify(LV))}if(t==="nono"&&nv){nonoVariant=nv;lsSet("pdnvar",nv)}}
function progressList(filter={},source){const{practice=null,type="",date="",variant=""}=filter;return Object.entries(source||progAll()).map(([k,e])=>progressMeta(k,e)).filter(m=>m&&!m.e.deleted&&progressRelevant(m.k)&&!progressSolved(m.k,m.e)&&(practice===null||m.practice===practice)&&(!type||m.type===type)&&(!date||m.date===date)&&(!variant||m.type!=="nono"||nonoMetaVariant(m)===variant)).sort((a,b)=>(b.e.at||0)-(a.e.at||0))}
function freeProgressList(t,nv){return progressList({practice:true,type:t||"",variant:nv||""})}
function clearFreeProgressType(t,keep,nv){let target=nv||"";if(t==="nono"&&!target&&keep){const e=progAll()[keep],m=progressMeta(keep,e);target=nonoMetaVariant(m)}freeProgressList(t).forEach(m=>{if(m.k!==keep&&(t!=="nono"||!target||nonoMetaVariant(m)===target))progDel(m.k)})}
function latestFreeProgress(t,nv){if(t==="nono"&&!nv){for(const v of["classic","color"]){const a=freeProgressList(t,v);a.slice(1).forEach(m=>progDel(m.k))}return freeProgressList(t)[0]||null}const a=freeProgressList(t,nv),m=a[0]||null;a.slice(1).forEach(x=>progDel(x.k));return m}
function discardProgress(k){
 const m=progressList().find(m=>m.k===k);if(!m)return;
 UX.dialog("Puzzel wissen?",(card,close)=>{
  UX.text(card,"Wil je de voortgang van "+FREE_NAME(m.type,nonoMetaVariant(m))+" wissen? Je kunt dit niet ongedaan maken.");
  const remove=document.createElement("button");remove.textContent="Wis puzzel";remove.className="uxsoft uxdanger";
  remove.onclick=()=>{
   if(S&&S.p&&progKey(S.type,S.practice,S.date,S.sf)===k){pausePlay();S.discarded=true}
   progDel(k);UX.saves.delete(k);close();renderHome();
   requestAnimationFrame(()=>document.querySelector(".hcont[data-pk],#hFree")?.focus());
  };
  card.append(remove);
 });
}
function showProgressGroup(t){
 const items=progressList({type:t});
 if(!items.length)return;
 UX.dialog((TYPES[t]||t)+" · Verder puzzelen",(card,close)=>{
  const free=items.filter(m=>m.practice).length,days=items.length-free;
  UX.text(card,[free?free+" vrije "+(free===1?"puzzel":"puzzels"):"",days?days+" "+(days===1?"dagpuzzel":"dagpuzzels"):""].filter(Boolean).join(" · "));
  const list=document.createElement("div");list.className="progresspick";
  items.forEach(m=>{const row=document.createElement("div");row.className="progresspickrow";const go=document.createElement("button");go.className="progresspickgo";
   const nv=m.type==="nono"?nonoMetaVariant(m):"",name=m.practice?"Vrij puzzelen":m.date===dstr()?"Dagpuzzel · Vandaag":"Dagpuzzel · "+dnl(m.date),detail=[LVN[m.type]?LVL[m.lvl]:"",m.e.pc!=null?m.e.pc+"% ingevuld":""].filter(Boolean).join(" · ");
   go.innerHTML=tIcon(m.type,false,m.practice?nv:"")+'<span><b>'+name+'</b><small>'+detail+'</small></span><span class="hgo2">›</span>';go.onclick=()=>{close();resumeProgress(m.k)};
   const del=document.createElement("button");del.className="hdelete";del.title="Wis deze voortgang";del.setAttribute("aria-label","Wis "+name);del.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>';del.onclick=()=>{close();discardProgress(m.k)};
   row.append(go,del);list.append(row)
  });card.append(list)
 })
}
function resumeProgress(k){const e=progAll()[k],m=progressMeta(k,e);if(!m)return;if(!m.practice){load(m.type,false,false,m.date,false,m.k);return}clearFreeProgressType(m.type,k,m.type==="nono"?nonoMetaVariant(m):null);RANDOM=false;setFreePreferences(m.type,m.lvl,nonoMetaVariant(m));load(m.type,true,false)}
function startChosenFree(t,l,nv,random,replace){pauseAndPersistActive(true);if(replace)clearFreeProgressType(t,null,t==="nono"?nv:null);setFreePreferences(t,l,nv);RANDOM=!!random;$("#npm").hidden=true;document.body.classList.remove("newpick");load(t,true,true,undefined,true)}
/* Nieuwe vrije puzzel: één flow voor alle puzzeltypes.
   De Nonogramvariant komt van de gekozen Home-tegel of de huidige puzzel; nooit wisselen tijdens het spelen.
   Een lopende huidige puzzel krijgt één bevestiging; opgeslagen voortgang krijgt expliciet Verdergaan of Nieuwe puzzel. */
function showNewFree(t,random,fromCurrent,nvForced){if(!TYPES[t])return;if($("#checkfeedback"))$("#checkfeedback").textContent="";
 clearHomeSkinAccent();const origin=currentSessionMeta();
 pauseAndPersistActive(true)
 clearOnline();document.body.classList.remove("home");document.body.classList.add("newpick");toggleSide(false);
 const m=$("#npm"),lvBox=$("#nplv"),sub=$("#npsub");let nv=t==="nono"?(nvForced||(random?(Math.random()<.5?"classic":"color"):(origin&&origin.type==="nono"&&origin.nv?origin.nv:nonoVariant))):"classic";
 const titleName=()=>FREE_NAME(t,nv);document.body.dataset.t=t;document.documentElement.style.setProperty("--tc",TCOL[t]||"var(--pc)");document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));const ti=$("#tbTitle");if(ti)ti.innerHTML=tIcon(t,false,t==="nono"?nv:"")+`<div><b>${titleName()}</b><small>Vrij puzzelen · Nieuwe puzzel</small></div>`;m.hidden=false;pageIn(m.querySelector(".npcard"));window.scrollTo(0,0);
 const meta=old=>[old&&LVN[old.type]?LVL[old.lvl]:"",old&&old.e.pc!=null?old.e.pc+"% ingevuld":""].filter(Boolean).join(" · ");
 const archiveScreen=()=>{
  $("#npmt").textContent="Vorige dagelijkse puzzels";sub.textContent=titleName()+" · kies een dag.";lvBox.innerHTML="";
  let view=new Date();view.setDate(1);const today=dstr(),first=DAGVANAF;
  const renderCal=()=>{lvBox.innerHTML="";const y=view.getFullYear(),mo=view.getMonth(),ym=y+"-"+String(mo+1).padStart(2,"0"),head=document.createElement("div");head.className="npcalhead";
   const prev=document.createElement("button"),next=document.createElement("button"),ttl=document.createElement("b");prev.textContent="‹";next.textContent="›";ttl.textContent=view.toLocaleDateString("nl-NL",{month:"long",year:"numeric"});head.append(prev,ttl,next);lvBox.append(head);
   const cal=document.createElement("div");cal.className="npcal";["ma","di","wo","do","vr","za","zo"].forEach(x=>{const h=document.createElement("span");h.className="npcaldow";h.textContent=x;cal.append(h)});
   const offset=(new Date(y,mo,1).getDay()+6)%7;for(let z=0;z<offset;z++){const e=document.createElement("span");e.className="npcalempty";cal.append(e)}
   const days=new Date(y,mo+1,0).getDate();for(let d=1;d<=days;d++){const ds=ym+"-"+String(d).padStart(2,"0"),b=document.createElement("button");b.textContent=d;b.className="npcalday";
    const valid=ds>=first&&ds<today;if(!valid){b.disabled=true}else{const done=!!myDone(ds,t),prog=progressList({practice:false,type:t,date:ds})[0];b.classList.toggle("done",done);b.classList.toggle("progress",!done&&!!prog);b.title=done?"Afgerond":prog?"Nog bezig":"Nog niet gespeeld";b.onclick=()=>load(t,false,false,ds)}
    cal.append(b)}lvBox.append(cal);
   const legend=document.createElement("div");legend.className="npcallegend";legend.innerHTML='<span><i class="done"></i> Afgerond</span><span><i class="progress"></i> Bezig</span><span><i></i> Nog niet gespeeld</span>';lvBox.append(legend);
   const minMonth=first.slice(0,7);prev.disabled=ym<=minMonth;next.disabled=ym>=today.slice(0,7);prev.onclick=()=>{view=new Date(y,mo-1,1);renderCal()};next.onclick=()=>{view=new Date(y,mo+1,1);renderCal()}
  };renderCal()
 };
 const levelScreen=()=>{$("#npmt").textContent="Nieuwe "+titleName();sub.textContent=LVN[t]?"Kies de moeilijkheid.":"Klaar voor een nieuwe puzzel?";lvBox.innerHTML="";const old=latestFreeProgress(t,t==="nono"?nv:undefined),levels=LVN[t]||[2];levels.forEach(l=>{const b=document.createElement("button");b.className="nplvb";const desc=t==="nono"&&nv==="color"?(LVS[t][l]||"")+" · "+nonoColorCount(l)+" kleuren":LVS[t]&&LVS[t][l]?LVS[t][l]:"";b.innerHTML="<b>"+(LVN[t]?LVL[l]:"Starten")+"</b><small>"+desc+"</small><span>›</span>";b.onclick=()=>startChosenFree(t,l,nv,random,!!old);lvBox.append(b)});
  const sep=document.createElement("div");sep.className="nparchsep";sep.textContent="Of kies een eerdere dag";lvBox.append(sep);const arch=document.createElement("button");arch.className="nplvb nparchive";arch.innerHTML="<b>Vorige dagelijkse puzzels</b><small>Bekijk de kalender</small><span>›</span>";arch.onclick=archiveScreen;lvBox.append(arch)};
 const existing=old=>{$("#npmt").textContent=titleName();sub.textContent=old.practice?"Je hebt nog een onafgemaakte vrije puzzel.":"Je hebt nog een onafgemaakte "+dnl(old.date)+"-dagpuzzel.";lvBox.innerHTML='<div class="npwarn"><b>Wat wil je doen?</b><p>'+meta(old)+'</p><div class="npactions"><button id="npcontinue">Verder puzzelen</button><button id="npreplace" class="secondary">Nieuwe puzzel</button></div></div>';$("#npcontinue").onclick=()=>resumeProgress(old.k);$("#npreplace").onclick=levelScreen};
 const old=latestFreeProgress(t,t==="nono"?nv:undefined);
 if(fromCurrent&&old){
  $("#npmt").textContent="Nieuwe "+titleName()+" starten?";
  sub.textContent="Je onafgemaakte vrije puzzel wordt vervangen zodra je een nieuwe moeilijkheid kiest.";
  lvBox.innerHTML='<div class="npwarn"><p>'+meta(old)+'</p><div class="npactions"><button id="npnew">Kies moeilijkheid</button><button id="npcancel" class="secondary">Annuleren</button></div></div>';
  $("#npnew").onclick=levelScreen;
  $("#npcancel").onclick=()=>origin?load(origin.type,origin.practice,false,origin.date):showHome();
 }else if(old)existing(old);else levelScreen()}

$("#npmx").onclick=showHome;

/* Puzzelsoort openen: hervat eerst de meest recente onafgemaakte sessie van dit type. Een bewust nieuwe vrije puzzel loopt via showNewFree(). */
function latestProgressForType(t){const f=latestFreeProgress(t),d=progressList({practice:false,type:t})[0]||null;return !d?f:!f?d:(f.e.at||0)>(d.e.at||0)?f:d}
let pdWaited=false,pdNoUser=false;addEventListener("pdauthout",()=>{pdNoUser=true});addEventListener("pdprofile",()=>{pdNoUser=false});
/* Online openen gebruikt de nieuwste voortgang: wacht (max. 2,5 s) tot het profiel geladen is en op de lopende of nieuwe ophaalronde. Offline of bij een trage verbinding opent de lokale stand; een latere, nieuwere cloudstand wordt door mergeCloudProgress alsnog overgenomen zolang er nog niet gespeeld is. */
function withFreshProgress(fn){if(PHONE||navigator.onLine===false||!window.PD_DB)return fn();
 const ready=uid!=="x"||pdWaited||pdNoUser?Promise.resolve():new Promise(r=>{addEventListener("pdprofile",r,{once:true});addEventListener("pdauthout",r,{once:true})}),
  fresh=ready.then(()=>cloudProgOk()?pullCloudProgress(true):0),limit=new Promise(r=>setTimeout(()=>{if(uid==="x")pdWaited=true;r()},2500));
 return Promise.race([fresh,limit]).then(fn,fn)}
function openType(t){return withFreshProgress(()=>{const m=latestProgressForType(t);if(m)return resumeProgress(m.k);return myDone(dstr(),t)?(HOMEREADY?showNewFree(t,false):load(t,true,true)):load(t,false)})}
/* PVSUB: "stats" = de statistiekenpagina achter "Jouw statistieken" op je eigen persoonlijke pagina. */
/* PVSUB: "stats" = de statistiekenpagina achter "Jouw statistieken"; GSUB: "dagen" = het logboek achter "Alle dagen bekijken" in Terugkijken. */
let PVSUB="",GSUB="";
let SCOREORIGIN="home",GTAB="vandaag",GWK=0,GFOCUS=null,HVIEW="",FREE_NV="classic",SWK=0,SCOREWHO="all",HDOPEN="",ADMIN_READONLY=false;
const STYLE_THEMES=["shared","peter","aart","stars","nature","retro","animals","sea","travel","music","party","coffee","season","minimal"],STYLE_ACCENTS={blue:"#2f6fed",purple:"#7a52d6",teal:"#0f9d8c",green:"#2f9e44",orange:"#d98200",pink:"#d84b73",red:"#b5483a"};
let PROFILE_STYLE={theme:"shared",accent:"blue"},GROUP_STYLE={theme:"shared",accent:"orange"};
const cleanStyle=(x,fbTheme="shared",fbAccent="blue")=>({theme:STYLE_THEMES.includes(x&&x.theme)?x.theme:fbTheme,accent:STYLE_ACCENTS[x&&x.accent]?x.accent:fbAccent});
const legacyPlayerStyle=u=>u===uidOf("Aart")?{theme:"aart",accent:"orange"}:u===uidOf("Peter")?{theme:"peter",accent:"blue"}:{theme:"shared",accent:"blue"};
function styleForPlayer(u){const m=GROUP_MEMBERS.find(x=>x&&x.playerId===u),fb=legacyPlayerStyle(u);return cleanStyle(m||{},fb.theme,fb.accent)}
/* Thema "Seizoen": herfst, Sinterklaas (14 nov t/m 5 dec), kerst (6 t/m 26 dec), winter, lente en zomer, vanzelf op datum. */
function seasonNow(d){d=d||new Date();const m=d.getMonth()+1,day=d.getDate(),md=m*100+day;if(md>=1114&&md<=1205)return"sint";if(md>=1206&&md<=1226)return"xmas";if(md>=1227||m<=2)return"winter";if(m<=5)return"spring";if(m<=8)return"summer";return"autumn"}
/* Knopkleur uit de themakleur (S41a): witte tekst als dat leesbaar is (contrast ≥ 4,5), anders iets donkerder; lichte kleuren als oranje krijgen donkere tekst. */
const hexRgb=h=>[1,3,5].map(i=>parseInt(String(h).slice(i,i+2),16)),relLum=h=>{const v=hexRgb(h).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},contrast=(a,b)=>{const x=[relLum(a),relLum(b)].sort((p,q)=>q-p);return(x[0]+.05)/(x[1]+.05)},mixHex=(a,b,t)=>{const A=hexRgb(a),B=hexRgb(b);return"#"+A.map((v,i)=>Math.round(v*(1-t)+B[i]*t).toString(16).padStart(2,"0")).join("")};
function buttonColors(c){if(!/^#[0-9a-f]{6}$/i.test(c||""))return null;if(contrast(c,"#ffffff")<3&&contrast(c,"#1f2430")>=4.5)return{bg:c,fg:"#1f2430"};let d=c,t=0;while(contrast(d,"#ffffff")<4.5&&t<.6){t+=.04;d=mixHex(c,"#141821",t)}return{bg:d,fg:"#ffffff"}}
function setHomeSkin(style){const x=typeof style==="string"?cleanStyle({theme:style},style==="aart"?"aart":style==="peter"?"peter":"shared",style==="aart"?"orange":"blue"):cleanStyle(style);document.body.classList.remove(...STYLE_THEMES.map(t=>"skin-"+t));document.body.classList.add("skin-"+x.theme);document.body.classList.remove("season-autumn","season-sint","season-xmas","season-winter","season-spring","season-summer");if(x.theme==="season")document.body.classList.add("season-"+seasonNow());document.body.style.setProperty("--home-accent",STYLE_ACCENTS[x.accent]);document.body.style.setProperty("--pc",STYLE_ACCENTS[x.accent]);const bc=buttonColors(STYLE_ACCENTS[x.accent]);if(bc){document.body.style.setProperty("--pc-btn",bc.bg);document.body.style.setProperty("--on-pc",bc.fg)}}
function clearHomeSkinAccent(){["--home-accent","--pc","--pc-btn","--on-pc"].forEach(v=>document.body.style.removeProperty(v))}
function applyCurrentHomeStyle(){if(!document.body.classList.contains("home"))return;if(HVIEW==="score")setHomeSkin(SCOREWHO==="all"?GROUP_STYLE:styleForPlayer(SCOREWHO));else setHomeSkin(PROFILE_STYLE)}
function updateStylePreview(style,kind,el){const box=el||$("#profstylepreview");if(!box)return;const x=cleanStyle(style,"shared",kind==="group"?"orange":"blue");
 box.className="stylepreview skin-"+x.theme+(x.theme==="season"?" season-"+seasonNow():"");box.style.setProperty("--home-accent",STYLE_ACCENTS[x.accent])}
addEventListener("pdpreviewstyle",e=>{const d=e.detail||{},style=cleanStyle(d,d.kind==="group"?"shared":PROFILE_STYLE.theme,d.kind==="group"?"orange":PROFILE_STYLE.accent);updateStylePreview(d,d.kind);if(document.body.classList.contains("home"))setHomeSkin(style)});
addEventListener("pdrestorestyle",applyCurrentHomeStyle);
let keyboardInput=false;
document.addEventListener("keydown",e=>{if(e.key==="Tab"||e.key.startsWith("Arrow")){keyboardInput=true;document.body.classList.add("using-keyboard")}},true);
document.addEventListener("pointerdown",()=>{keyboardInput=false;document.body.classList.remove("using-keyboard")},true);
/* Pagina's komen kort en zacht binnen. De klasse gaat pas weg als de animatie klaar is (eerder brak een vaste 200 ms-timer hem halverwege af). */
/* Zachte paginawissel (Peter 13 december: overgangen te hard). Met View Transitions (Safari 18+, Chrome) vervaagt de oude pagina
   in de nieuwe en blijft de navigatiebalk staan; zonder valt het terug op pageIn. Alleen voor wissels die direct klaar mogen zijn
   (niet voor het openen van een puzzel: daarna wordt meteen een opgeslagen stand teruggezet). */
let VT=false;
function soft(run){if(!document.startViewTransition||matchMedia("(prefers-reduced-motion: reduce)").matches){run();return}
 VT=true;try{const t=document.startViewTransition(()=>{try{run()}finally{VT=false}});t.finished?.catch?.(()=>{})}catch(e){VT=false;run()}}
function pageIn(el){if(!el||VT||matchMedia("(prefers-reduced-motion: reduce)").matches)return;el.classList.remove("pagein");clearTimeout(el._pgT);requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add("pagein");const done=()=>{el.classList.remove("pagein");el.removeEventListener("animationend",end)},end=e=>{if(e.target===el)done()};el.addEventListener("animationend",end);el._pgT=setTimeout(done,400)}))}
/* Eén uitklapbeweging voor de hele app: openen 340 ms met een zachte uitloop, dichtklappen 240 ms. De inhoud vervaagt pas binnen
   als het vlak al opent (en verdwijnt eerst bij dichtklappen), zodat het niet hard verschijnt. */
const EASE="cubic-bezier(.22,1,.36,1)",EASE_DICHT="cubic-bezier(.4,0,.2,1)";
function slidePanel(el,open,after){if(!el)return;el.getAnimations?.().forEach(a=>a.cancel());if(!el.animate||matchMedia("(prefers-reduced-motion: reduce)").matches){el.hidden=!open;after?.();return}
 if(open)el.hidden=false;const cs=getComputedStyle(el),full={height:el.offsetHeight+"px",opacity:1,paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom,marginBottom:cs.marginBottom},none={height:"0px",opacity:0,paddingTop:"0px",paddingBottom:"0px",marginBottom:"0px"};
 el.style.overflow="hidden";el.style.boxSizing="border-box";const a=el.animate(open?[none,{opacity:0,offset:.25},full]:[full,{opacity:0,offset:.55},none],{duration:open?340:240,easing:open?EASE:EASE_DICHT});
 a.onfinish=()=>{if(!open)el.hidden=true;el.style.overflow=el.style.boxSizing="";after?.()};a.oncancel=()=>{el.style.overflow=el.style.boxSizing=""}}
function fitHomePage(){document.documentElement.classList.remove("pagefit");document.body.classList.remove("pagefit");requestAnimationFrame(()=>{if(!document.body.classList.contains("home")||HVIEW==="score"||innerWidth<761)return;const h=$("#home"),wrap=h?.querySelector('.hwrap:not(.sco)'),last=wrap?.lastElementChild,bottom=last?.getBoundingClientRect().bottom||Infinity,padding=wrap?parseFloat(getComputedStyle(wrap).paddingBottom)||0:0;if(h&&h.scrollHeight<=innerHeight+2&&bottom+Math.max(32,padding)<=innerHeight){document.documentElement.classList.add("pagefit");document.body.classList.add("pagefit")}})}
/* Home blijft een scrollpagina; een knijpgebaar vergroot de indeling niet. */
for(const type of ["gesturestart","gesturechange","touchstart","touchmove"])document.addEventListener(type,e=>{if(!document.body.classList.contains("home")||e.target.closest?.('.authcover,.uxcover'))return;if(type.startsWith('gesture')||(e.touches&&e.touches.length>1))e.preventDefault()},{passive:false});
/* Alleen voor de groep Rekensukkels (Peter en Aart): het verhaal achter de app. */
const isRekensukkels=()=>($("#group").value||"").trim().toLowerCase()==="peter-aart-jk4hv92t"||String(GROUP_NAME||"").trim().toLowerCase()==="rekensukkels";
/* Recent op de persoonlijke pagina (S41b/S41d): de laatste vijf opgeloste puzzels, met dezelfde rij als "Net opgelost" op de groepspagina. */
function recentCard(list,dayLvl){const r5=list.filter(r=>TYPES[baseT(r)]).slice().sort((a,b)=>(b.completedAt||0)-(a.completedAt||0)||String(b.date).localeCompare(String(a.date))).slice(0,5);if(!r5.length)return"";
 const td=new Date().toISOString().slice(0,10),yd=new Date(Date.now()-864e5).toISOString().slice(0,10),dl=d=>d===td?"vandaag":d===yd?"gisteren":new Date(d+"T12:00:00").toLocaleDateString("nl-NL",{weekday:"short",day:"numeric",month:"short"});
 return`<div class="hcard ptcard ptrecent">${r5.map(r=>{const t=baseT(r),sec=+r.secs||0;return`<div class="ptrec">${tIcon(t)}<span class="ptdn"><b>${TYPES[t]}</b> ${isFree(r)?"vrij":"dagpuzzel"}<small class="mut">${[dayLvl(r),sec?fmt(sec):"",r.mist===0?"foutloos":r.mist>0?r.mist+" "+(r.mist===1?"fout":"fouten"):""].filter(Boolean).join(" · ")}</small></span><time class="mut">${dl(r.puzzleDate||r.date)}</time></div>`}).join("")}</div>`}
/* Profiel = je persoonlijke pagina (S41b, B13): onderaan de instellingen. Een regel opent het bestaande instellingenscherm op de juiste plek. */
function showMe(){PVSUB="";SCOREORIGIN="profile";HVIEW="score";SCOREWHO=uid;SWK=0;soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})}
const ACCENT_NL={blue:"blauw",purple:"paars",teal:"zeegroen",green:"groen",orange:"oranje",pink:"roze",red:"rood"},STYLE_NL={shared:"Puzzellig",peter:"Treinen",aart:"Getallen",stars:"Sterren",nature:"Natuur",retro:"Retro",animals:"Dieren",sea:"Zee",travel:"Reizen",music:"Muziek",party:"Feest",coffee:"Koffie & taart",season:"Seizoen",minimal:"Rustig"};
function settingsCard(){const mode=document.documentElement.dataset.theme||"system",acc=window.PD_AUTH?.account?.(),
 ic=d=>`<svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
 row=(k,d,label,val)=>`<button class="setrow" data-set="${k}">${ic(d)}<b>${label}</b><span class="mut">${val||""}</span><span class="setgo" aria-hidden="true">›</span></button>`,
 tb=(m,l)=>`<button data-theme-mode="${m}" class="${mode===m?"on":""}" aria-pressed="${mode===m}">${l}</button>`;
 return`<div class="hcard ptcard setcard">`+
  `<div class="setrow setname" data-set-name>${ic('<circle cx="12" cy="8.5" r="3.5"/><path d="M5.5 20c.5-4.1 2.7-6 6.5-6s6 1.9 6.5 6"/>')}<b>Naam</b><button class="setlink" type="button" data-set="name">${UX.esc(playerName(uid))} <span aria-hidden="true">›</span></button></div>`+
  row("style",'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1"/><circle cx="14" cy="9" r="1"/><circle cx="15" cy="13.5" r="1"/>',"Mijn stijl",[STYLE_NL[PROFILE_STYLE.theme],ACCENT_NL[PROFILE_STYLE.accent]].filter(Boolean).join(" · "))+
  `<div class="setrow setmode">${ic('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>')}<b>Licht of donker</b><span class="htheme" role="group" aria-label="Weergave">${tb("system","Systeem")}${tb("light","Licht")}${tb("dark","Donker")}</span></div>`+
  `<label class="setrow setswitch">${ic('<circle cx="12" cy="12" r="3"/><path d="M4 12s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z"/>')}<span class="settxt"><b>Online zichtbaar</b><small class="mut">anderen in je groep zien wanneer je puzzelt</small></span><input type="checkbox" role="switch" class="uxswitch" data-set-online${showOnlineOn()?" checked":""}></label>`+
  row("prefs",'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',"Puzzelvoorkeuren","dagniveau")+
  row("account",'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',"Account",acc?(acc.anonymous?"niet gekoppeld":"Google gekoppeld"):"")+
  `<button class="setrow setout" data-set="out">${ic('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/>')}<b>Uitloggen</b></button></div>`}
/* S41h: instellingen op de plek zelf. Naam in de regel; Mijn stijl en Account als paneel. */
function inlineEdit(r,o){if(!r)return;r.classList.add("setedit");
 r.innerHTML=`${r.querySelector("svg")?.outerHTML||""}<b>${o.label}</b><form class="setform"><input maxlength="${o.max}" aria-label="${o.label}"><button class="hbig" type="submit">Bewaar</button></form><small class="mut" role="status">${o.hint}</small>`;
 const inp=r.querySelector("input"),msg=r.querySelector("small");inp.value=o.value;inp.focus();inp.select();
 inp.onkeydown=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();renderHome()}};
 r.querySelector("form").onsubmit=e=>{e.preventDefault();const b=r.querySelector("button");b.disabled=true;msg.textContent="Opslaan…";
  Promise.resolve().then(()=>{if(!o.save)throw new Error("Opslaan kan nu niet, je bent offline of niet ingelogd.");return o.save(inp.value)}).then(t=>{msg.textContent=t||"Opgeslagen ✓";o.done?.(inp.value.trim());setTimeout(renderHome,700)}).catch(err=>{msg.textContent=err?.message||"Opslaan lukt niet.";b.disabled=false})}}
function nameEdit(h){inlineEdit(h.querySelector("[data-set-name]"),{label:"Naam",max:30,value:playerName(uid),hint:"Deze naam zien de anderen in je groepen.",save:window.PD_AUTH?.saveName,done:v=>{const n=$("#name");if(n)n.value=v}})}
function styleSheet(kind){const group=kind==="group",base=group?GROUP_STYLE:PROFILE_STYLE,cur={theme:base.theme,accent:base.accent},save=group?window.PD_GROUP?.saveStyle:window.PD_AUTH?.saveStyle;UX.dialog(group?"Groepsstijl":"Mijn stijl",card=>{
 const prev=document.createElement("div");prev.innerHTML=`<small class="stylepreviewlabel">Voorbeeld</small><div class="stylepreviewcard"><span class="stylepreviewtitle">${group?"Groepsstijl":"Jouw stijl"}</span><span class="stylepreviewaction">${group?"Groepsoverzicht":"Verder puzzelen"} →</span></div>`;card.append(prev);
 UX.text(card,"Kleur","h3");const cols=document.createElement("div");cols.className="stylecolors";cols.setAttribute("role","group");cols.setAttribute("aria-label","Kleur");
 Object.entries(STYLE_ACCENTS).forEach(([k,c])=>{const b=document.createElement("button");b.type="button";b.dataset.color=k;b.title=ACCENT_NL[k]||k;b.setAttribute("aria-label",b.title);b.style.setProperty("--sw",c);b.onclick=()=>{cur.accent=k;pick()};cols.append(b)});card.append(cols);
 UX.text(card,"Achtergrond","h3");const chips=document.createElement("div");chips.className="stylechips";chips.setAttribute("role","group");chips.setAttribute("aria-label","Achtergrond");
 STYLE_THEMES.forEach(t=>{const b=document.createElement("button");b.type="button";b.dataset.theme=t;b.textContent=STYLE_NL[t]||t;b.onclick=()=>{cur.theme=t;pick()};chips.append(b)});card.append(chips);
 const st=UX.text(card,group?"Deze stijl zien alle leden op de groepspagina. Je keuze wordt meteen bewaard.":"Seizoen wisselt vanzelf. Je keuze wordt meteen bewaard.");st.className="mut";st.setAttribute("role","status");
 const paint=()=>{cols.querySelectorAll("button").forEach(b=>{const on=b.dataset.color===cur.accent;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))});chips.querySelectorAll("button").forEach(b=>{const on=b.dataset.theme===cur.theme;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))});updateStylePreview(cur,kind,prev)};
 const pick=()=>{paint();setHomeSkin(cur);st.textContent="Opslaan…";Promise.resolve().then(()=>{if(!save)throw new Error("Opslaan kan nu niet, je bent offline of niet ingelogd.");return save(cur.theme,cur.accent)}).then(t=>{if(t)st.textContent=t}).catch(e=>{st.textContent=e?.message||"Opslaan lukt niet."})};
 paint()});const c=$("#uxClose");if(c)c.addEventListener("click",()=>{if(document.body.classList.contains("home"))renderHome()},{once:true})}
function accountSheet(){const a=window.PD_AUTH?.account?.();UX.dialog("Account",card=>{const list=document.createElement("div");list.className="uxlist";card.append(list);
 const row=document.createElement("div");row.className="uxitem";row.innerHTML=`<svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span><b>Google-account</b><small class="mut">${!a?"niet ingelogd":a.anonymous?"nog niet gekoppeld":UX.esc(a.email||"gekoppeld")}</small></span>`;list.append(row);
 const note=document.createElement("div");note.className="uxitem uxnote";note.textContent=a&&a.anonymous?"Koppel een Google-account, dan staan je puzzels en reeks ook op je andere apparaten.":"Met een gekoppeld account staan je puzzels en reeks ook op je andere apparaten.";list.append(note);
 const msg=UX.text(card,"");msg.setAttribute("role","status");
 if(a&&a.anonymous){const b=document.createElement("button");b.type="button";b.className="uxmain";b.textContent="Google-account koppelen";b.onclick=async()=>{b.disabled=true;msg.textContent="Google-account koppelen…";try{await window.PD_AUTH.linkGoogle();msg.textContent="Google-account gekoppeld ✓";setTimeout(()=>{$("#uxDialog").hidden=true;renderHome()},700)}catch(e){msg.textContent=e?.code==="gepuzzellig/account-conflict"?e.message:"Koppelen lukt niet: "+(e?.code||"onbekende fout");b.disabled=false}};card.append(b)}
 if(a&&a.admin){const l=document.createElement("p");l.className="uxadmin";l.innerHTML='<a href="admin.html">Beheer Gepuzzellig</a> <span class="mut">· alleen voor beheerders van de app</span>';card.append(l)}})}
function settingsGo(k){
 if(k==="prefs"){UX.dialog("Puzzelvoorkeuren",card=>{UX.text(card,"Kies per favoriete puzzel het niveau van je dagpuzzel. Een wijziging geldt vanaf morgen; de dagpuzzel van vandaag blijft hetzelfde.");const st=document.createElement("p");st.id="prefstatus";st.className="mut";st.setAttribute("role","status");const list=document.createElement("div");list.className="uxlist";card.append(list);
  favoriteTypes().filter(t=>TYPES[t]).forEach(t=>{const row=document.createElement("div"),d=validDailyDifficulty(PLAYER_PREFS.dailyDifficulty?.[t]);row.className="prefrow";row.innerHTML=`${tIcon(t,false)}<b>${TYPES[t]}</b><span class="htheme" role="group" aria-label="Dagniveau ${TYPES[t]}">${[["easy","Makkelijk"],["normal","Normaal"],["hard","Moeilijk"]].map(([v,l])=>`<button type="button" data-daily-diff="${v}" class="${v===d?"on":""}" aria-pressed="${v===d}">${l}</button>`).join("")}</span>`;
   row.querySelectorAll("[data-daily-diff]").forEach(b=>b.onclick=()=>{const v=b.dataset.dailyDiff;PLAYER_PREFS.dailyDifficulty=Object.assign({},PLAYER_PREFS.dailyDifficulty,{[t]:v});row.querySelectorAll("[data-daily-diff]").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b))});st.textContent="";window.dispatchEvent(new CustomEvent("pdupdatedailydifficulty",{detail:{type:t,difficulty:v}}))});list.append(row)});
  UX.text(card,"Je favorieten kies je bij Puzzelen met het sterretje.").className="mut prefnote";card.append(st)});return}
  if(k==="name"){nameEdit($("#home"));return}
 if(k==="style"){styleSheet("profile");return}
 if(k==="account"){accountSheet();return}
 if(k==="out"){window.PD_AUTH?.signOut?.();return}}
/* Groepsbeheer op de groepspagina (S41c, B13): de groepsnaam opent het wisselen, het tandwiel (alleen groepsbeheerders) de instellingen. */
function groupManager(){const g=($("#group").value||"").trim().toLowerCase();return GROUP_MEMBERSHIPS.some(m=>m&&String(m.groupId||"").toLowerCase()===g&&m.status==="approved"&&m.role==="admin")}
function openGroupSettings(){HVIEW="groupset";soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})}
/* S41h deel 3: Groepsinstellingen als pagina in de nieuwe stijl (alleen beheerders); groep kiezen, deelnemen en nieuwe groep als paneel voor iedereen. */
function renderGroupSettings(h){const G=window.PD_GROUP?.info?.()||{gid:$("#group").value,name:GROUP_NAME,manager:groupManager(),code:"",murNames:[],members:groupPlayers().map(p=>({playerId:uidOf(p),name:playerName(p),admin:false}))};setHomeSkin(GROUP_STYLE);
 const ic=d=>`<svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
  row=(k,d,label,val)=>`<button class="setrow" data-gs="${k}">${ic(d)}<b>${label}</b><span class="mut">${val||""}</span><span class="setgo" aria-hidden="true">›</span></button>`,
  av=m=>`<span class="gsav" style="--c:${STYLE_ACCENTS[styleForPlayer(m.playerId).accent]||"var(--pc)"}">${UX.esc((m.name||"?")[0].toUpperCase())}</span>`,
  members=G.members.slice().sort((a,b)=>(b.playerId===uid)-(a.playerId===uid)||a.name.localeCompare(b.name));
 h.innerHTML=`<div class="hwrap gset"><button class="gsback" id="gsBack" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>${UX.esc(G.name||GROUP_NAME)}</button><h1 class="htitle">Groepsinstellingen</h1><p class="mut hsub">${G.manager?"Alleen beheerders zien dit scherm.":"Alleen een beheerder kan de groep aanpassen."}</p>
 ${G.manager?`<section class="hsec"><div class="hsechd"><h3>Groep</h3></div><div class="hcard ptcard setcard">`+
  `<div class="setrow setname" data-gs-name>${ic('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>')}<b>Groepsnaam</b><button class="setlink" type="button" data-gs="name">${UX.esc(G.name||GROUP_NAME)} <span aria-hidden="true">›</span></button></div>`+
  row("style",'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1"/><circle cx="14" cy="9" r="1"/><circle cx="15" cy="13.5" r="1"/>',"Groepsstijl",[STYLE_NL[GROUP_STYLE.theme],ACCENT_NL[GROUP_STYLE.accent]].filter(Boolean).join(" · "))+
  row("cast",'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',"Murdoku-personages",G.murNames.length?G.murNames.length+" namen":"")+`</div></section>`:""}
 <section class="hsec"><div class="hsechd"><h3>Leden</h3><span class="mut">${members.length} ${members.length===1?"puzzelaar":"puzzelaars"}</span></div><div class="hcard ptcard setcard gsmembers">${members.map(m=>`<div class="setrow gsmember">${av(m)}<b>${UX.esc(m.name)}${m.playerId===uid?' <i class="mut">(jij)</i>':""}</b><span class="mut">${m.admin?"beheerder":"lid"}</span></div>`).join("")}<div id="gspending"></div></div>
 ${G.manager?`<button class="hbig gsinvite" type="button" data-gs="invite">+ Iemand uitnodigen</button><p class="mut hnote">Met een uitnodiging schuift iemand meteen aan, zonder aparte goedkeuring. De link is een week geldig.</p>`:""}</section>
 ${G.code?`<section class="hsec"><div class="hsechd"><h3>Groepscode</h3></div><div class="hlist hli gscode"><code>${UX.esc(G.code)}</code><button class="hbig soft" type="button" data-gs="copy">Kopieer</button></div><p class="mut hnote">Deel deze code met iemand die bij jullie groep hoort.</p></section>`:""}
 <section class="hsec"><div class="hsechd"><h3>Andere groepen</h3></div><div class="hcard ptcard setcard">${row("switch",'<path d="M7 7h12l-3-3M17 17H5l3 3"/>',"Wisselen van groep","")}${row("new",'<path d="M12 5v14M5 12h14"/>',"Nieuwe groep maken","")}</div></section>
 <p id="gsmsg" class="mut hnote" role="status"></p></div>`;
 const msg=h.querySelector("#gsmsg");
 h.querySelector("#gsBack").onclick=()=>showScore("all");
 h.querySelectorAll("[data-gs]").forEach(b=>b.onclick=()=>{const k=b.dataset.gs;
  if(k==="name")inlineEdit(h.querySelector("[data-gs-name]"),{label:"Groepsnaam",max:40,value:G.name||GROUP_NAME,hint:"Deze naam zien alle leden.",save:window.PD_GROUP?.saveName});
  else if(k==="style")styleSheet("group");else if(k==="cast")castSheet(G);else if(k==="invite")inviteSheet();
  else if(k==="copy"){const c=G.code;Promise.resolve().then(()=>navigator.clipboard.writeText(c)).then(()=>msg.textContent="Code gekopieerd ✓").catch(()=>msg.textContent="Code: "+c)}
  else if(k==="switch")groupSheet();else if(k==="new")groupSheet("new")});
 if(G.manager&&window.PD_GROUP?.pending)window.PD_GROUP.pending().then(list=>{const box=h.querySelector("#gspending");if(!box||!list.length)return;box.innerHTML=list.map(x=>`<div class="setrow gsmember">${av({playerId:x.playerId,name:x.name})}<b>${UX.esc(x.name)}</b><button class="hbig" type="button" data-approve="${UX.esc(x.playerId)}">Goedkeuren</button></div>`).join("");
  box.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>{b.disabled=true;window.PD_GROUP.approve(b.dataset.approve).then(t=>{msg.textContent=t;renderHome()}).catch(e=>{msg.textContent=e?.message||"Goedkeuren lukt niet.";b.disabled=false})})});
 UX.home();fitHomePage()}
function castSheet(G){UX.dialog("Murdoku-personages",card=>{UX.text(card,"Eén naam per regel. Gebruik familie, vrienden of verzonnen namen. Extra namen worden neutraal aangevuld.").className="mut";
 const ta=document.createElement("textarea");ta.className="uxarea";ta.rows=8;ta.maxLength=500;ta.spellcheck=false;ta.setAttribute("aria-label","Murdoku-personages");ta.value=(G.murNames||[]).join("\n");card.append(ta);
 const st=UX.text(card,"");st.setAttribute("role","status");
 const save=document.createElement("button");save.type="button";save.className="uxmain";save.textContent="Opslaan";save.onclick=()=>{save.disabled=true;st.textContent="Opslaan…";Promise.resolve().then(()=>window.PD_GROUP.saveCast(ta.value)).then(t=>{st.textContent=t}).catch(e=>{st.textContent=e?.message||"Opslaan lukt niet."}).finally(()=>save.disabled=false)};
 const use=document.createElement("button");use.type="button";use.className="uxsoft";use.textContent="Gebruik groepsleden";use.onclick=()=>{const n=G.memberNames||[];ta.value=n.join("\n");st.textContent=n.length?"Groepsleden ingevuld. Voeg eventueel nog namen toe.":"Nog geen groepsleden gevonden."};
 card.append(save,use)});const c=$("#uxClose");if(c)c.addEventListener("click",()=>{if(HVIEW==="groupset")renderHome()},{once:true})}
function inviteSheet(){UX.dialog("Iemand uitnodigen",card=>{UX.text(card,"Vul het Google-e-mailadres in waarmee diegene gaat inloggen. Gepuzzellig stuurt de uitnodiging per e-mail en maakt ook een link die je zelf kunt delen.").className="mut";
 const lab=document.createElement("label");lab.textContent="Google-e-mailadres";const inp=document.createElement("input");inp.type="email";inp.autocomplete="email";inp.placeholder="naam@gmail.com";lab.append(inp);card.append(lab);
 const st=UX.text(card,"");st.setAttribute("role","status");const out=document.createElement("div");out.className="uxlinkout";out.hidden=true;const link=document.createElement("input");link.type="text";link.readOnly=true;link.setAttribute("aria-label","Uitnodigingslink");
 const copy=document.createElement("button");copy.type="button";copy.className="uxsoft";copy.textContent="Kopieer link";copy.onclick=()=>Promise.resolve().then(()=>navigator.clipboard.writeText(link.value)).then(()=>st.textContent="Link gekopieerd ✓").catch(()=>st.textContent="Kopieer de link handmatig.");out.append(link,copy);
 const go=document.createElement("button");go.type="button";go.className="uxmain";go.textContent="Stuur uitnodiging";go.onclick=()=>{go.disabled=true;st.textContent="Uitnodiging maken…";Promise.resolve().then(()=>window.PD_GROUP.invite(inp.value)).then(r=>{link.value=r.link;out.hidden=false;st.textContent=r.msg}).catch(e=>{st.textContent=e?.message||"Uitnodiging maken lukt niet."}).finally(()=>go.disabled=false)};
 card.append(go,out)})}
function groupSheet(focus){UX.dialog("Groep kiezen",card=>{const list=document.createElement("div");list.className="uxlist";list.innerHTML='<div class="uxitem mut">Groepen laden…</div>';card.append(list);
 const st=UX.text(card,"");st.setAttribute("role","status");
 Promise.resolve().then(()=>window.PD_GROUP?.list?.()||[]).then(rows=>{list.innerHTML="";if(!rows.length){list.innerHTML='<div class="uxitem mut">Je speelt nu solo.</div>';return}
  rows.forEach(m=>{const b=document.createElement("button");b.type="button";b.className="uxpick";if(m.on)b.setAttribute("aria-current","true");b.disabled=m.status!=="approved";b.innerHTML=`<b>${UX.esc(m.name)}</b><span class="mut">${m.status==="pending"?"wacht op goedkeuring":m.on?"huidige groep":m.admin?"beheerder":"lid"}</span>${m.on?'<span class="uxcheck" aria-hidden="true">✓</span>':""}`;
   b.onclick=()=>{if(m.on){$("#uxDialog").hidden=true;return}$("#uxDialog").hidden=true;window.dispatchEvent(new CustomEvent("pdswitchgroup",{detail:{groupId:m.groupId,openScore:true}}))};list.append(b)})}).catch(()=>{list.innerHTML='<div class="uxitem mut">Groepen laden lukt nu niet.</div>'});
 {const G=window.PD_GROUP?.info?.();if(G&&G.gid){UX.text(card,"Deze groep","h3");const box=document.createElement("div");box.className="uxlist";card.append(box);
  if(G.code){const r=document.createElement("div");r.className="uxitem gscode";r.innerHTML=`<span><b>Groepscode</b><small class="mut">deel hem met nieuwe leden</small></span><code>${UX.esc(G.code)}</code>`;const c=document.createElement("button");c.type="button";c.className="hbig soft";c.textContent="Kopieer";c.onclick=()=>Promise.resolve().then(()=>navigator.clipboard.writeText(G.code)).then(()=>st.textContent="Code gekopieerd ✓").catch(()=>st.textContent="Code: "+G.code);r.append(c);box.append(r)}
  const inv=document.createElement("button");inv.type="button";inv.className="uxpick";inv.innerHTML='<b>+ Iemand uitnodigen</b><span aria-hidden="true">›</span>';inv.onclick=inviteSheet;box.append(inv)}}
 const field=(h3,label,ph,max,btn,act)=>{UX.text(card,h3,"h3");const f=document.createElement("form");f.className="setform uxform";const i=document.createElement("input");i.maxLength=max;i.placeholder=ph;i.setAttribute("aria-label",label);const b=document.createElement("button");b.className="hbig";b.type="submit";b.textContent=btn;f.append(i,b);
  f.onsubmit=e=>{e.preventDefault();b.disabled=true;st.textContent="Bezig…";Promise.resolve().then(()=>act(i.value)).then(t=>{st.textContent=t}).catch(er=>{st.textContent=er?.message||"Dat lukt nu niet."}).finally(()=>b.disabled=false)};card.append(f);return i};
 field("Deelnemen met groepscode","Groepscode","Bijv. PUZZEL6",12,"Deelnemen",v=>window.PD_GROUP.join(v));
 const nw=field("Nieuwe groep maken","Naam van de groep","Naam van de groep",40,"Maken",v=>window.PD_GROUP.create(v));
 card.append(st);if(focus==="new")setTimeout(()=>nw.focus(),60)})}
function showScore(who="all"){SCOREORIGIN="home";GSUB="";HVIEW="score";SCOREWHO=who||"all";SWK=0;soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()});pingOnline(true)}
/* Persoonlijke pagina (ontwerp 12 december): jouw puzzelverhaal, mooie momenten, de kalender ingeklapt, hooguit één uitnodiging
   en "Jouw statistieken" als ingang naar de bestaande cijferpagina. Alle zinnen komen uit de momentenmotor (js/moments.js),
   met precies dezelfde rijen als de statistiekenpagina, dus de getallen zijn gelijk. Leest niets extra uit Firestore. */
const micon=k=>`<span class="pvico" aria-hidden="true"><svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${MICON[k]||MICON.mijlpaal}</svg></span>`;
/* Zelfde resultaten als de vorige keer: dezelfde lijst doorgeven, dan rekent de momentenmotor niet opnieuw (per scherm een sleutel). */
const MROWS={};
function momentRows(k,list,q){const sig=list.length+"|"+list.reduce((m,r)=>Math.max(m,+r.completedAt||0),0)+"|"+Object.keys(XS).length,c=MROWS[k];if(c&&c.sig===sig)return c.rows;const rows=list.map(q);MROWS[k]={sig,rows};return rows}
/* Groepsleden voor de momentenmotor: alleen jijzelf heeft een volledige geschiedenis; van anderen zie je de groepsactiviteit
   vanaf het moment dat jullie allebei lid waren (since) en weet je wanneer ze erbij kwamen (joined). */
const ymdLocal=ms=>{const d=new Date(ms);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function momentPeople(st){const jd=u=>{const m=memberByUid(u);return m&&m.joinedAt?ymdLocal(m.joinedAt):null},mine=jd(uid);
 return st.map(x=>{if(x.u===uid)return{uid,name:x.nm,full:true};const j=jd(x.u),since=[mine,j].filter(Boolean).sort().pop()||null;return{uid:x.u,name:x.nm,full:false,since,joined:j}})}
/* Jaaroverzicht: dia's in de kleur van de persoon en van de puzzelsoort. Rechts tikken (of →) verder, links (of ←) terug, Esc of × sluit. */
let PVJAAR=null;
function openJaar(J,st){if(!J)return;const ov=document.createElement("div");ov.className="jaar";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Jaaroverzicht "+J.year);let i=0;
 const kl=b=>b&&TCOL[b]?TCOL[b]:"var(--pc)",bg=s=>`linear-gradient(160deg,${kl(s.base)},color-mix(in srgb,${kl(s.base)} 55%,#000))`;
 const av=u=>{const x=st.find(v=>v.u===u),n=x?x.nm:"";return`<span class="gbav" style="--c:${STYLE_ACCENTS[styleForPlayer(u).accent]||"var(--pc)"}">${UX.esc(n).slice(0,1).toUpperCase()}</span>`};
 const close=()=>{ov.remove();window.removeEventListener("keydown",key,true)},go=d=>{i=Math.max(0,Math.min(J.slides.length-1,i+d));draw()};
 const draw=()=>{const s=J.slides[i],mx=s.hist?Math.max(1,...s.hist):1;ov.style.background=bg(s);
  ov.innerHTML=`<div class="jaarbar">${J.slides.map((_,k)=>`<i class="${k<=i?"on":""}"></i>`).join("")}</div><button class="jaardicht" type="button" aria-label="Sluiten"><svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="jaarin" aria-live="polite"><span class="jaarkop">${s.kop}</span>${s.base?`<span class="jaarico" style="color:${kl(s.base)}">${TGLYPH[s.base]||""}</span>`:""}${s.uids?`<span class="gbavs">${s.uids.map(av).join("")}</span>`:""}<b class="jaargroot">${s.groot}</b>${s.hist?`<span class="jaarhist" aria-hidden="true">${s.hist.map(n=>`<i style="height:${Math.round(100*n/mx)}%"></i>`).join("")}</span>`:""}<span class="jaartekst">${s.tekst}</span></div>`;
  ov.querySelector(".jaardicht").onclick=e=>{e.stopPropagation();close()}};
 const key=e=>{const k={Escape:0,ArrowRight:1,ArrowLeft:-1}[e.key];if(k===undefined)return;e.preventDefault();e.stopImmediatePropagation();if(k)go(k);else close()};
 ov.onclick=e=>{if(e.clientX<window.innerWidth/3)go(-1);else if(i===J.slides.length-1)close();else go(1)};
 window.addEventListener("keydown",key,true);document.body.append(ov);draw();ov.querySelector(".jaardicht").focus()}
function mePageHtml(o){const{nm,all,x,q,statSecs,today,mon0,noBack,chev,st}=o,seen=PD_MOMENTS.loadSeen();
 /* Zelfde resultaten als de vorige keer: dezelfde lijst doorgeven, dan rekent de momentenmotor niet opnieuw. */
 const mine=momentRows("me",all.filter(r=>r.uid===uid),q);
 const M=PD_MOMENTS.get({rows:mine,people:[{uid,name:nm,full:true}],me:uid,today,names:TYPES,bases:Object.keys(TYPES),seen}),me=M.mine();
 if(me.invite&&seen["uitnodiging:"+me.invite]!==today)PD_MOMENTS.saveSeen(PD_MOMENTS.remember(seen,[{key:"uitnodiging:"+me.invite,kind:"uitnodiging"}],today));
 const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."),d=mine.filter(r=>!isFree(r)),kh=d.filter(r=>HINTT.includes(baseT(r))&&r.hints!=null),km=d.filter(r=>r.mist!=null),pct=(a,b)=>Math.round(100*a/b)+"%",secs=mine.reduce((n,r)=>n+statSecs(r),0),hrs=Math.floor(secs/3600),best=x?x.best:0;
 const cards=[[num(mine.length),mine.length===1?"puzzel opgelost":"puzzels opgelost"],[hrs?hrs+" uur":Math.round(secs/60)+" min","gepuzzeld"],kh.length?[pct(kh.filter(r=>r.hints===0).length,kh.length),"zonder hint"]:[km.length?pct(km.filter(r=>r.mist===0).length,km.length):"–","foutloos"],[best+" "+(best===1?"dag":"dagen"),"langste reeks"]];
 const days=new Set(mine.map(r=>r.date)),start=addDays(mon0,-15*7),cells=[];for(let i=0;i<16*7;i++){const dd=addDays(start,i);cells.push(`<i class="${dd>today?"fut":days.has(dd)?"on":""}${dd===today?" td":""}"></i>`)}
 const MND=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
 /* Jaaroverzicht van 1 december tot en met 15 januari; zelfde motoraanroep als de groepspagina, dus gedeeld geheugen. */
 const jm=+today.slice(5,7),jdg=+today.slice(8,10),jy=jm===12?+today.slice(0,4):jm===1&&jdg<=15?+today.slice(0,4)-1:null;PVJAAR=null;
 if(jy&&st){const gk=($("#group").value||"").trim().toLowerCase(),J=PD_MOMENTS.get({rows:momentRows("g:"+gk,all.filter(r=>st.some(v=>v.u===r.uid)),q),people:momentPeople(st),me:uid,today,names:TYPES,seen}).year(jy,{groupName:GROUP_NAME});if(J)PVJAAR={J,st}}
 const jaar=PVJAAR?`<button class="pvjaar" id="pvJaar" type="button">${uic("eerste")}<span><b>${UX.esc(nm)}, jouw ${jy} in Gepuzzellig</b><small>Het jaaroverzicht staat klaar</small></span><span aria-hidden="true">›</span></button>`:"";
 const kal=mine.length?`<section class="hsec"><div class="hcard ptcard pvlist"><div class="pvitem"><button class="pvrow" type="button" aria-expanded="false">${micon("kalender")}<span class="daytxt"><b>Jouw puzzelkalender</b><span class="mut">Op welke dagen je puzzelde</span></span><span></span>${chev}</button><div class="pvopen" hidden><div class="pvcalw"><div class="pvcal">${cells.join("")}</div><div class="pvcalft"><span>${MND[+start.slice(5,7)-1]}</span><span>vandaag</span></div></div></div></div></div></section>`:"";
 const moms=me.moments.length?`<section class="hsec"><div class="hsechd"><h3>Mooie momenten</h3></div><div class="hcard ptcard glist">${me.moments.map(m=>`<div class="ptrec pvmom">${micon(m.icon)}<span class="ptdn">${m.text}<small>${M.when(m.day)}${m.secs?" · "+fmt(m.secs):""}</small></span></div>`).join("")}</div></section>`:"";
 const inv=me.invite?`<div class="hcard pvinv">${tIcon(me.invite)}<span class="pvinvt">Nog eens zin in ${TYPES[me.invite]}?</span><button class="hbig" type="button" data-pv-play="${me.invite}">Speel</button><button class="pvnee" type="button" data-pv-nee="${me.invite}" aria-label="Nee, dank je">Nee, dank je</button></div>`:"";
 return`<div class="hwrap sco pv pvme">${noBack?"":`<button class="gsback" id="sBack" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>${SCOREORIGIN==="group"?"Groepen":"Home"}</button>`}
  <div class="pvhead"><h1 class="htitle">${UX.esc(nm)}</h1><span class="mut">${UX.esc(GROUP_NAME||"Solo")}</span></div>
  ${jaar}<section class="pvhero pvstory"><span class="pvkop">Jouw puzzelverhaal</span>${me.story.map(l=>`<p>${l.replace(/<(\/?)b>/g,"<$1strong>")}</p>`).join("")}</section>
  ${moms}${kal}${inv}
  <button class="hcard pvstat" id="pvStats" type="button"><span class="pvsthd"><b>Jouw statistieken</b><span aria-hidden="true">›</span></span><span class="mut">Alle cijfers en puzzelresultaten</span>${mine.length?`<span class="pvstats">${cards.map(([v,l])=>`<span><b>${v}</b><small>${l}</small></span>`).join("")}</span>`:""}<span class="pvlink">Per puzzelsoort · per periode · alle resultaten ›</span></button>
  <section class="hsec"><div class="hsechd"><h3>Instellingen</h3></div>${settingsCard()}</section></div>`}
function renderScore(h){if(SCOREWHO==="all"&&OPER==="dag")OPER="week";const raw=allRows(),all=statsRows(raw),rows=all.filter(r=>!isFree(r)),today=dstr(),dow=(new Date().getDay()+6)%7,mon0=addDays(today,-dow),TS=Object.keys(TYPES);
 const pl=new Map();groupPlayers().forEach(p=>pl.set(uidOf(p),playerName(p)));rows.forEach(r=>{if(!pl.has(r.uid))pl.set(r.uid,r.name)});if(SCOREWHO===uid&&!pl.has(uid))pl.set(uid,playerName(uid));const us=[...pl.keys()];
 if(SCOREWHO!=="all"&&!pl.has(SCOREWHO))SCOREWHO="all";
 setHomeSkin(SCOREWHO==="all"?GROUP_STYLE:styleForPlayer(SCOREWHO));
 const inP=d=>OPER==="dag"?d===today:OPER==="week"?d>=mon0&&d<=addDays(mon0,6):OPER==="maand"?d.slice(0,7)===today.slice(0,7):OPER==="jaar"?d.slice(0,4)===today.slice(0,4):true;
 const PN={dag:"vandaag",week:"deze week",maand:"deze maand",jaar:"dit jaar",alles:"in totaal"}[OPER]||"";
 const q=r=>r.uid===uid&&XS[(r.puzzleDate||r.date)+r.type]?Object.assign({},r,XS[(r.puzzleDate||r.date)+r.type]):r,pc=(a,b)=>b?a+"/"+b:"–";
  const chev='<svg class="pvchev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
   marks=(r,t)=>markHtml(q(r),t)+(isFree(r)?'<span class="mut">vrij</span>':"");
 /* "Normaal" is de standaard en zegt niets; alleen een afwijkend niveau tonen we in lijsten. */
const lvTag=v=>v==="Normaal"?"":v;
const dayLvl=r=>{if(isFree(r))return"";const t=baseT(r),suf=String(r.type).split(".")[1];if(!suf&&!(LVN[t]||[]).length)return"";return LVL[diffGroup(+(suf||2))]||""};
 const variantNote=r=>{if(isFree(r))return"";const f=new Set(raw.filter(x=>!isFree(x)&&x.uid===r.uid&&x.date===(r.puzzleDate||r.date)&&baseT(x)===baseT(r)).map(dayForm)),a=[];if(f.has("large"))a.push("Groot scherm ✓");if(f.has("phone"))a.push("Telefoon ✓");return a.join(" · ")};
 const st=us.map((u,i)=>{const mine=all.filter(r=>r.uid===u&&TYPES[baseT(r)]&&inP(r.date)),d=mine.filter(r=>!isFree(r));let km=0,fl=0,kh=0,nh=0;
  d.forEach(r=>{const x=q(r);if(x.mist!=null){km++;if(x.mist===0)fl++}if(HINTT.includes(baseT(r))&&x.hints!=null){kh++;if(x.hints===0)nh++}});
  const ds=[...new Set(rows.filter(r=>r.uid===u).map(streakDay))].sort();let best=0,cur=0,prev=null;ds.forEach(x=>{cur=prev&&addDays(prev,1)===x?cur+1:1;best=Math.max(best,cur);prev=x});
  const per={},perD={};mine.forEach(r=>{const t=baseT(r);per[t]=(per[t]||0)+1;if(!isFree(r))perD[t]=(perD[t]||0)+1});const fav=Object.entries(per).sort((a,b)=>b[1]-a[1])[0];
  return{u,i,nm:pl.get(u),d:d.length,v:mine.length-d.length,fl,km,nh,kh,streak:streakOf(rows,u),best,fav:fav&&fav[0],per,perD,mine}});
 const together=st.reduce((a,x)=>a+x.d+x.v,0);
 
 
 const mePage=SCOREWHO===uid&&SCOREORIGIN==="profile",pvNew=SCOREWHO===uid&&!ADMIN_READONLY,noBack=!ADMIN_READONLY&&(mePage&&!(pvNew&&PVSUB==="stats")||SCOREWHO==="all");
 if(SCOREWHO!=="all"){
  const x=st.find(v=>v.u===SCOREWHO),mine=x?x.mine:[],statSecs=r=>{const n=+r.secs||0;return n>0&&n<=MAX_REASONABLE_SECS?n:0},total=mine.reduce((n,r)=>n+statSecs(r),0);
  /* S41i: persoonlijke pagina volgens het ontwerp: vlak in de kleur van de persoon, periodekeuze, Per puzzel met de laatste keren (één uitklapvorm), Recent. */
  const nm=x?x.nm:playerNameUid(SCOREWHO),cnt=x?x.d+x.v:0,pct=(a,b)=>b?Math.round(100*a/b)+"%":"–",yd=addDays(today,-1),dl=d=>d===today?"vandaag":d===yd?"gisteren":new Date(d+"T12:00:00").toLocaleDateString("nl-NL",{weekday:"short",day:"numeric",month:"short"});
  const lvlOf=r=>lvTag(isFree(r)?(LVN[baseT(r)]?LVL[diffGroup(freeLvl(r))]||"":""):dayLvl(r));
  const played=TS.filter(t=>x&&x.per[t]).sort((a,b)=>x.per[b]-x.per[a]);
  const pvRow=t=>{const rr=mine.filter(r=>baseT(r)===t).sort((a,b)=>(b.completedAt||0)-(a.completedAt||0)||String(b.puzzleDate||b.date).localeCompare(String(a.puzzleDate||a.date))),times=rr.map(statSecs).filter(Boolean),avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):0,best=times.length?Math.min(...times):0,fr=rr.filter(isFree).length;let km=0,fl=0;rr.forEach(r=>{const z=q(r);if(z.mist!=null){km++;if(z.mist===0)fl++}});
   return`<div class="pvitem"><button class="pvrow" type="button" data-pv="${t}" aria-expanded="false">${tIcon(t,false)}<span class="daytxt"><b>${TYPES[t]}</b><span class="mut">${[avg?"gem. "+fmt(avg):"",best?"beste "+fmt(best):""].filter(Boolean).join(" · ")}</span>${km?`<span class="pvok">✓ ${fl} van ${km} foutloos</span>`:""}</span><span class="pvn"><b>${rr.length}×</b>${fr?`<small class="mut">${fr} vrij</small>`:""}</span>${chev}</button><div class="pvopen" hidden>${rr.slice(0,6).map(r=>`<span class="mut">${dl(r.puzzleDate||r.date)}</span><span>${lvlOf(r)}</span><b>${statSecs(r)?fmt(statSecs(r)):"–"}</b><span class="pvm">${marks(r,t)}</span>`).join("")}${rr.length>6?`<span class="mut pvmore">en nog ${rr.length-6} keer ${PN}</span>`:""}</div></div>`};
  const perSel=`<label class="pvper"><span class="vh">Periode</span><select id="pvPeriod">${[["dag","vandaag"],["week","deze week"],["maand","deze maand"],["jaar","dit jaar"],["alles","alles"]].map(([k,t])=>`<option value="${k}"${k===OPER?" selected":""}>${t}</option>`).join("")}</select></label>`;
  const rec=recentCard(mine,dayLvl);
  h.innerHTML=`<div class="hwrap sco pv">${noBack?"":`<button class="gsback" id="sBack" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>${ADMIN_READONLY?"Beheer":pvNew?"Profiel":SCOREORIGIN==="group"?"Groepen":"Home"}</button>`}
   <div class="pvhead"><h1 class="htitle">${pvNew?"Jouw statistieken":UX.esc(nm)}</h1><span class="mut">${UX.esc(GROUP_NAME||"Solo")}</span></div><p class="pvq">${pvNew?"Per puzzelsoort, per periode en alle resultaten":mePage?"Hoe puzzel jij?":"Hoe puzzelt "+UX.esc(nm)+"?"}</p>
   <section class="pvhero"><div class="pvtop"><div class="pvmain"><b>${cnt}</b><span class="pvlab">${cnt===1?"puzzel":"puzzels"} ${PN}</span><span class="pvsub">${x?x.d:0} ${x&&x.d===1?"dagpuzzel":"dagpuzzels"} · ${x?x.v:0} vrij</span></div>${perSel}</div>
    <div class="pvstats"><span><b>${x?x.streak:0}</b><small>${x&&x.streak===1?"dag":"dagen"} reeks</small></span><span><b>${pct(x?x.fl:0,x?x.km:0)}</b><small>✓ foutloos</small></span>${x&&x.kh?`<span><b>${pct(x.nh,x.kh)}</b><small>✓ zonder hint</small></span>`:`<span><b>${fmtDuration(total)}</b><small>speeltijd</small></span>`}</div></section>
   <section class="hsec"><div class="hsechd"><h3>Per puzzel</h3><span class="mut">${played.length?"tik voor de laatste keren":""}</span></div><div class="hcard ptcard pvlist">${played.map(pvRow).join("")||`<p class="mut pvempty">Nog geen puzzels ${PN}.</p>`}</div></section>
   ${rec?`<section class="hsec"><div class="hsechd"><h3>Recent</h3></div>${rec}</section>`:""}
   ${SCOREWHO===uid&&!pvNew?`<section class="hsec"><div class="hsechd"><h3>Instellingen</h3></div>${settingsCard()}</section>`:""}</div>`;
  if(pvNew&&PVSUB!=="stats")h.innerHTML=mePageHtml({nm,all,x,q,statSecs,today,mon0,noBack,chev,st});
 }else{
  const gk=($("#group").value||"").trim().toLowerCase(),ft=featOf(today),dayOf=r=>r.puzzleDate||r.date,mem=st.map(x=>x.u),nmOf=u=>(st.find(x=>x.u===u)||{}).nm||playerNameUid(u),join=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" en "+a[a.length-1];
  const RS=new Map();rows.forEach(r=>{const k=r.uid+"|"+dayOf(r)+"|"+baseT(r);if(!RS.has(k))RS.set(k,r)});const PL=new Set(rows.map(r=>r.uid+"|"+dayOf(r)));
  const resOf=(u,t,d)=>{const r=RS.get(u+"|"+d+"|"+t);return r?q(r):null},meDone=(t,d)=>!!resOf(uid,t,d)||(d===today&&myDone(d,t)),busyT=u=>{const x=STAT.find(x=>x.uid===u&&x.date===today&&String(x.group||"").toLowerCase()===gk);return x?String(x.type||"").split(".")[0]:""},hideT=(t,d)=>featOf(d)===t&&!meDone(t,d),secOf=r=>r&&r.secs?Math.round(r.secs):0;
  /* Groepsreeks: dagen op rij waarop iedereen die die week speelde minstens één dagpuzzel deed (minstens twee mensen), net als de eigen reeks. */
  const activeOn=d=>mem.filter(u=>{for(let i=0;i<7;i++)if(PL.has(u+"|"+addDays(d,-i)))return true;return false}),pvdDone=(u,d)=>RS.has(u+"|"+d+"|"+featOf(d))||(u===uid&&d===today&&myDone(d,featOf(d))),dayDone=(u,d)=>PL.has(u+"|"+d)||(u===uid&&d===today&&Object.keys(TYPES).some(t=>myDone(d,t))),allDay=d=>{const a=activeOn(d);return a.length>1&&a.every(u=>dayDone(u,d))};
  const gstreak=(()=>{let n=0,d=allDay(today)?today:addDays(today,-1);for(let i=0;i<400&&allDay(d);i++){n++;d=addDays(d,-1)}return n})();
  const wkCount=d=>all.filter(r=>r.date===d&&mem.includes(r.uid)&&TYPES[baseT(r)]).length;
  /* Momentenmotor voor deze groep (zelfde rijen als de groepsstatistieken) en de compacte lijst met momenten. */
  const gMom=seen=>PD_MOMENTS.get({rows:momentRows("g:"+gk,all.filter(r=>mem.includes(r.uid)),q),people:momentPeople(st),me:uid,today,names:TYPES,seen:seen||PD_MOMENTS.loadSeen()});
  const momList=ms=>ms.length?`<div class="gtmoms">${ms.map(m=>`<div class="pvmom">${micon(m.icon)}<span>${m.text}</span></div>`).join("")}</div>`:"";
  const tabs=`<div class="pttabs"><div class="sper gtabs">${[["vandaag","Vandaag"],["terug","Terugkijken"],["puzzelaars","Puzzelaars"]].map(([k,t])=>`<button data-gtab="${k}" class="${k===GTAB?"on":""}">${t}</button>`).join("")}</div></div>`;
  const nameBtn=u=>`<button class="gname" data-group-person="${u}">${nmOf(u)}${u===uid?' <i>(jij)</i>':""}</button>`;
  let body="";
  if(GTAB==="vandaag"){
   const todayTypes=u=>{const p=GROUP_PLANS.find(p=>p.playerId===u&&p.date===today),done=rows.filter(r=>r.uid===u&&dayOf(r)===today).map(baseT);return[...new Set([...(p&&Array.isArray(p.favoritePuzzleTypes)?p.favoritePuzzleTypes:[]),...done])].filter(t=>TYPES[t])};
   const mine=meDone(ft,today),myR=resOf(uid,ft,today),others=st.filter(x=>x.u!==uid),D=others.filter(x=>resOf(x.u,ft,today)),notYet=others.filter(x=>!resOf(x.u,ft,today));
   /* S41j: Puzzel van de dag als lijst; tijden van anderen pas na zelf spelen. */
   const pvdRows=st.map(x=>{const r=x.u===uid?myR:resOf(x.u,ft,today),b=!r&&busyT(x.u)===ft&&!(x.u===uid&&mine);return`<div class="glrow">${nameBtn(x.u)}${r||(x.u===uid&&mine)?(mine||x.u===uid?`<span class="glres"><b>${secOf(r)?fmt(secOf(r)):"✓"}</b>${r?marks(r,ft):""}</span>`:'<span class="pvok">✓ klaar</span>'):`<span class="mut">${b?"bezig":"nog niet gespeeld"}</span>`}</div>`}).join("");
   let line="";
   if(mine){const ms=secOf(myR),near=D.filter(x=>secOf(resOf(x.u,ft,today))&&ms).map(x=>({x,d:Math.abs(secOf(resOf(x.u,ft,today))-ms)})).sort((a,b)=>a.d-b.d)[0];
    if(!D.length)line="Je bent de eerste van de groep. Benieuwd wie er volgt!";else if(!notYet.length)line="Iedereen heeft hem vandaag gedaan!";else if(near&&near.d<=60)line=`Jij en ${near.x.nm} zaten maar ${near.d} ${near.d===1?"seconde":"seconden"} van elkaar.`}
   else line=D.length?`${join(D.map(x=>x.nm))} ${D.length===1?"is":"zijn"} al klaar. Speel hem zelf, dan zie je hoe jullie het deden.`:"Nog niemand heeft hem gedaan. Begin jij?";
   const pvd=`<section class="hsec ptpvd"><div class="hsechd"><h3>Puzzel van de dag · ${TYPES[ft]}</h3></div><div class="hcard ptcard glist">${pvdRows}${line?`<p class="glnote">${line}</p>`:""}${mine?"":`<div class="glplay"><button class="hbig" type="button" data-play-feat="${ft}">Speel de Puzzel van de dag</button></div>`}</div></section>`;
   /* Samen gespeeld: tijden van precies dezelfde puzzel naast elkaar (appcontract fase 8). */
   const grp=new Map();rows.forEach(r=>{if(dayOf(r)!==today||baseT(r)===ft||!mem.includes(r.uid))return;const k=baseT(r)+"|"+String(r.type)+"|"+(r.variant||""),a=grp.get(k)||[];if(!a.some(x=>x.uid===r.uid))a.push(q(r));grp.set(k,a)});
   const same=[...grp.values()].filter(a=>a.length>1);
   const zelfde=same.length?`<section class="hsec ptsame"><div class="hsechd"><h3>Samen gespeeld</h3><span class="mut">zelfde dag en niveau</span></div><div class="hcard ptcard glist">${same.map(a=>{const t=baseT(a[0]);return`<div class="glsame">${tIcon(t)}<b>${TYPES[t]}${dayLvl(a[0])?" · "+dayLvl(a[0]):""}</b><span class="glsres">${a.slice().sort((x,y)=>(secOf(x)||1e9)-(secOf(y)||1e9)).map(r=>`<button type="button" data-group-person="${r.uid}"><b>${nmOf(r.uid)}</b> ${secOf(r)?fmt(secOf(r)):"✓"}${r.mist===0?' <span class="pvok">✓</span>':r.mist>0?` <span class="pvbad">✕ ${r.mist}</span>`:""}</button>`).join("")}</span></div>`}).join("")}</div></section>`:"";
   /* Vandaag in de groep (ontwerp 12 december): wie er vandaag was, in één zin, en hooguit twee dagmomenten uit de momentenmotor. */
   const todayAll=all.filter(r=>r.date===today&&mem.includes(r.uid)&&TYPES[baseT(r)]),seen=PD_MOMENTS.loadSeen();
   const MT=gMom(seen).today();
   if(MT.moments.some(m=>seen[m.key]!==today))PD_MOMENTS.saveSeen(PD_MOMENTS.remember(seen,MT.moments,today));
   const was=u=>MT.who.includes(u)||(u===uid&&Object.keys(TYPES).some(t=>myDone(today,t)));
   const av=x=>{const d=was(x.u),b=!d&&!!busyT(x.u);return`<button class="gbav${d?" done":b?" busy":""}" type="button" data-group-person="${x.u}" style="--c:${STYLE_ACCENTS[styleForPlayer(x.u).accent]||"var(--pc)"}" title="${x.nm}: ${d?"vandaag gepuzzeld":b?"bezig":"nog niet"}" aria-label="${x.nm}: ${d?"vandaag gepuzzeld":b?"bezig":"nog niet"}">${x.nm.slice(0,1).toUpperCase()}</button>`};
   const vandaagKop=`<section class="gban pvstory gverhaal"><span class="pvkop">Vandaag in de groep</span><div class="gbavs">${st.map(av).join("")}</div><p>${MT.line}</p>${momList(MT.moments)}</section>`;
   /* Iedereen vandaag: vaste kolommen; uitklappen toont wat iemand vandaag deed (S41g). */
   const cols=Object.keys(TYPES).filter(t=>st.some(x=>todayTypes(x.u).includes(t)));
   const ied=`<section class="hsec ptied"><div class="hsechd"><h3>Iedereen vandaag</h3><span class="mut">gekleurd = dagpuzzel klaar</span></div><div class="hcard ptcard pvlist">${st.map(x=>{const ts=todayTypes(x.u),bt=busyT(x.u),done=t=>!!resOf(x.u,t,today)||(x.u===uid&&myDone(today,t)),fr=todayAll.filter(r=>r.uid===x.u&&isFree(r)),mineT=todayAll.filter(r=>r.uid===x.u).map(q).sort((a,b)=>(b.completedAt||0)-(a.completedAt||0));
    return`<div class="pvitem"><button class="pvrow gprow" type="button" data-pv="${x.u}" aria-expanded="false"><span class="daytxt"><b>${nmOf(x.u)}${x.u===uid?' <i class="mut">(jij)</i>':""}</b></span><span class="ptics">${ts.length?cols.map(t=>ts.includes(t)?`<span class="ptic${done(t)?" done":bt===t?" busy":""}" title="${TYPES[t]}: ${done(t)?"klaar":bt===t?"bezig":"nog niet"}">${tIcon(t)}</span>`:'<span class="ptic none" aria-hidden="true"></span>').join(""):'<span class="mut">nog niets gekozen</span>'}</span><span class="pvn">${fr.length?`<small class="mut">+${fr.length} vrij</small>`:""}</span>${chev}</button>
     <div class="pvopen gpopen" hidden>${mineT.map(r=>{const t=baseT(r),hid=!isFree(r)&&hideT(t,today)&&r.uid!==uid;return`<span>${tIcon(t)} ${TYPES[t]}</span><span class="mut">${isFree(r)?"vrij":lvTag(dayLvl(r))}</span><b>${hid||!secOf(r)?"✓":fmt(secOf(r))}</b><span class="pvm">${hid?"":marks(r,t).replace('<span class="mut">vrij</span>',"")}</span>`}).join("")||'<span class="mut pvmore">Vandaag nog niets opgelost.</span>'}<button class="pvmore glink" type="button" data-group-person="${x.u}">${x.u===uid?"Naar je eigen pagina":"Naar "+nmOf(x.u)+"s pagina"} ›</button></div></div>`}).join("")}</div></section>`;
   body=vandaagKop+`<div class="ptgrid"><div class="ptcol">${ied}</div><div class="ptcol">${pvd}${zelfde}</div></div>`;
  }else if(GTAB==="terug"){
   /* Alle dagen (het logboek, één tik achter Terugkijken): vlak met een week (tot acht weken terug), dagen als lijsten met de uitklapvorm, samen gespeeld per dag. */
   if(GFOCUS){GSUB="dagen";GWK=Math.max(-7,Math.min(0,Math.floor(Math.round((new Date(GFOCUS.d+"T12:00:00")-new Date(mon0+"T12:00:00"))/864e5)/7)))}
   const wkLab=k=>k===0?"deze week":k===-1?"vorige week":-k+" weken geleden";
   if(GSUB==="dagen"){
   const w0=addDays(mon0,7*GWK),wds=[0,1,2,3,4,5,6].map(i=>addDays(w0,i)),wc=wds.map(wkCount),wt=wc.reduce((a,b)=>a+b,0),wf=all.filter(r=>isFree(r)&&wds.includes(r.date)&&mem.includes(r.uid)&&TYPES[baseT(r)]).length,mx=Math.max(1,...wc),wlab=wkLab(GWK);
   const hero=`<section class="gban gweek"><div class="pvtop"><div class="pvmain"><b>${wt}</b><span class="pvlab">${wt===1?"puzzel":"puzzels"} samen ${wlab}</span><span class="pvsub">${wt-wf} ${wt-wf===1?"dagpuzzel":"dagpuzzels"} · ${wf} vrij</span></div><label class="pvper"><select id="gWeek" aria-label="Welke week">${[0,-1,-2,-3,-4,-5,-6,-7].map(k=>`<option value="${k}"${k===GWK?" selected":""}>${wkLab(k)}</option>`).join("")}</select></label></div><div class="ptbars">${wds.map((d,i)=>`<button type="button" class="${d===today?"td":""}" ${d>today?"disabled":`data-goto-day="${d}" aria-label="Bekijk ${dnl(d)}"`}><small>${d>today?"":wc[i]}</small><i style="height:${d>today?0:Math.max(wc[i]?8:3,Math.round(90*wc[i]/mx))}px"></i><span>${["ma","di","wo","do","vr","za","zo"][i]}</span></button>`).join("")}</div></section>`;
   const days=[];for(let i=0;i<7;i++){const d=addDays(GWK?addDays(w0,6):today,-i);if(d<w0)break;const n=Math.round((new Date(today+"T12:00:00")-new Date(d+"T12:00:00"))/864e5),fd=featOf(d);
    const people=mem.map(u=>{const dr=rows.filter(r=>r.uid===u&&dayOf(r)===d&&TYPES[baseT(r)]).map(q).sort((a,b)=>(baseT(b)===fd)-(baseT(a)===fd)||(a.completedAt||0)-(b.completedAt||0)),fr=all.filter(r=>isFree(r)&&r.uid===u&&r.date===d&&TYPES[baseT(r)]).map(q);return{u,dr,fr}}).filter(p=>p.dr.length||p.fr.length).sort((a,b)=>b.dr.length+b.fr.length-a.dr.length-a.fr.length);if(!people.length)continue;
    const sg=new Map();rows.forEach(r=>{if(dayOf(r)!==d||!mem.includes(r.uid)||!TYPES[baseT(r)])return;const k=baseT(r)+"|"+String(r.type)+"|"+(r.variant||""),a=sg.get(k)||[];if(!a.some(x=>x.uid===r.uid))a.push(q(r));sg.set(k,a)});
    const same=[...sg.values()].filter(a=>a.length>1).map(a=>{const t=baseT(a[0]),hid=hideT(t,d);return`<div class="gtsame"><div class="gtsamehd">${tIcon(t)}<b>Samen gespeeld: ${TYPES[t]}${t===fd?" (van de dag)":dayLvl(a[0])?" "+dayLvl(a[0]):""}</b></div>${a.slice().sort((x,y)=>(secOf(x)||1e9)-(secOf(y)||1e9)).map(r=>`<span class="gtsn">${nmOf(r.uid)}</span><b>${hid||!secOf(r)?"✓":fmt(secOf(r))}</b><span class="pvm">${hid?"":marks(r,t)}</span>`).join("")}</div>`}).join("");
    days.push(`<section class="hsec gtday" data-gday="${d}"><div class="hsechd"><h3>${n===0?"Vandaag · ":n===1?"Gisteren · ":""}${dnl(d)}</h3><span class="mut">van de dag: ${TYPES[fd]}</span></div><div class="hcard ptcard pvlist" data-gdays="${d}">${people.map(p=>`<div class="pvitem"><button class="pvrow gprow" type="button" data-u="${p.u}" aria-expanded="false"><span class="daytxt"><b>${nmOf(p.u)}${p.u===uid?' <i class="mut">(jij)</i>':""}</b></span><span class="ptics">${p.dr.map(r=>`<span class="ptic done" title="${TYPES[baseT(r)]}">${tIcon(baseT(r))}</span>`).join("")}</span><span class="pvn">${p.fr.length?`<small class="mut">+${p.fr.length} vrij</small>`:""}</span>${chev}</button>
     <div class="pvopen gpopen" hidden>${[...p.dr,...p.fr].map(r=>{const t=baseT(r),free=isFree(r),hid=!free&&hideT(t,d);return`<span>${tIcon(t)} ${TYPES[t]}</span><span class="mut">${free?"vrij":t===fd?"van de dag":dayLvl(r)}</span><b>${hid||!secOf(r)?"✓":fmt(secOf(r))}</b><span class="pvm">${hid?"":marks(r,t).replace('<span class="mut">vrij</span>',"")}</span>`}).join("")}<button class="pvmore glink" type="button" data-group-person="${p.u}">${p.u===uid?"Naar je eigen pagina":"Naar "+nmOf(p.u)+"s pagina"} ›</button></div></div>`).join("")}${same}</div></section>`)}
   body=`<button class="gsback" id="gBack" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>Terugkijken</button><p class="pvq">Per dag wie wat speelde, met tijden en fouten</p>`+hero+(days.join("")||`<div class="hcard ptcard pvempty mut">Nog niets gespeeld ${wlab}.</div>`);
   }else{
   /* Terugkijken (ontwerp 12 december): het verhaal van deze week, hooguit twee weekmomenten, uit de oude doos (alleen als er iets was),
      de maandkalender en "Alle dagen bekijken" als ingang naar het logboek. */
   const MW=gMom().week(0),MND=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"],mi=+today.slice(5,7)-1;
   const m1=today.slice(0,8)+"01",nd=new Date(+today.slice(0,4),mi+1,0).getDate(),off=(new Date(m1+"T12:00:00").getDay()+6)%7,cnt=[...Array(nd)].map((_,i)=>{const d=addDays(m1,i);return d>today?0:wkCount(d)}),cmx=Math.max(1,...cnt);
   const pct=n=>!n?8:[30,50,72,100][Math.min(3,Math.ceil(4*n/cmx)-1)];
   const cal=`<section class="hsec"><div class="hsechd"><h3>Wanneer puzzelden we</h3><span class="mut">${MND[mi]}</span></div><div class="hcard ptcard gmcal">${["ma","di","wo","do","vr","za","zo"].map(x=>`<span>${x}</span>`).join("")}${"<i></i>".repeat(off)}${cnt.map((n,i)=>{const d=addDays(m1,i),p=pct(n);return`<button type="button" class="${d===today?"td":""}${p>=72?" hi":""}" style="--p:${p}%" ${d>today||!n?"disabled":`data-goto-day="${d}"`} aria-label="${dnl(d)}: ${n} ${n===1?"puzzel":"puzzels"}">${i+1}</button>`}).join("")}</div></section>`;
   const oud=MW.oud?`<section class="hsec"><div class="hsechd"><h3>Uit de oude doos</h3></div><div class="hcard ptcard glist"><div class="ptrec pvmom">${micon("oud")}<span class="ptdn">${MW.oud.text}<small>${+MW.oud.day.slice(8,10)} ${MND[+MW.oud.day.slice(5,7)-1]} ${MW.oud.day.slice(0,4)}</small></span></div></div></section>`:"";
   body=`<section class="gban pvstory gverhaal"><span class="pvkop">Zo zag jullie week eruit</span>${MW.lines.map(l=>`<p>${l}</p>`).join("")}${momList(MW.moments)}</section><div class="ptgrid"><div class="ptcol">${oud}${cal}</div><div class="ptcol"><button class="hcard pvstat" id="gDagen" type="button"><span class="pvsthd"><b>Alle dagen bekijken</b><span aria-hidden="true">›</span></span><span class="mut">Per dag wie wat speelde, met tijden en fouten</span></button></div></div>`;
   }
  }else{
   if(GSUB==="stats"){
   /* Groepsstatistieken (één tik achter Puzzelaars): het vlak met periode, per puzzelsoort en de cijfers per persoon, op naam en niet als ranglijst. */
   const pct=(a,b)=>!b?"–":b>=5?Math.round(100*a/b)+"%":a+" van "+b,ratio=(a,b)=>b?a+"/"+b:"–",gd=st.reduce((a,x)=>a+x.d,0),gfl=st.reduce((a,x)=>a+x.fl,0),gkm=st.reduce((a,x)=>a+x.km,0);
   const perSel=`<label class="pvper"><span class="vh">Periode</span><select id="pvPeriod">${[["week","deze week"],["maand","deze maand"],["jaar","dit jaar"],["alles","alles"]].map(([k,t])=>`<option value="${k}"${k===OPER?" selected":""}>${t}</option>`).join("")}</select></label>`;
   const hero=`<section class="gban gpeople"><div class="pvtop"><div class="pvmain"><b>${together}</b><span class="pvlab">${together===1?"puzzel":"puzzels"} samen ${PN}</span><span class="pvsub">${gd} ${gd===1?"dagpuzzel":"dagpuzzels"} · ${together-gd} vrij</span></div>${perSel}</div><div class="pvstats"><span><b>${gstreak} ${gstreak===1?"dag":"dagen"}</b><small>groepsreeks</small></span><span><b>${pct(gfl,gkm)}</b><small class="pvok">✓ foutloos</small></span></div></section>`;
   const people=`<section class="hsec"><div class="hsechd"><h3>Per persoon</h3><span class="mut">op naam, geen ranglijst</span></div><div class="hcard ptcard glist">${st.slice().sort((a,b)=>a.nm.localeCompare(b.nm)).map(x=>`<button class="gpers" type="button" data-group-person="${x.u}"><span class="gpersnm"><b>${x.nm}${x.u===uid?' <i class="mut">(jij)</i>':""}</b><svg class="pvchev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span><span class="gpersnum"><span><b>${x.d+x.v}</b><small class="mut">${x.d} dag · ${x.v} vrij</small></span><span><b>${ratio(x.fl,x.km)}${x.km>=5?`<i class="gpct">${Math.round(100*x.fl/x.km)}%</i>`:""}</b><small class="pvok">✓ foutloos</small></span><span><b>${ratio(x.nh,x.kh)}${x.kh>=5?`<i class="gpct">${Math.round(100*x.nh/x.kh)}%</i>`:""}</b><small class="pvok">✓ zonder hint</small></span></span><small class="mut">reeks ${x.streak} ${x.streak===1?"dag":"dagen"}${x.fav?" · meest gespeeld: "+TYPES[x.fav]:""}</small></button>`).join("")}</div></section>`;
   const inPer=all.filter(r=>inP(r.date)&&mem.includes(r.uid)&&TYPES[baseT(r)]),perT=TS.map(t=>[t,inPer.filter(r=>baseT(r)===t).length]).filter(x=>x[1]);
   const soorten=`<section class="hsec"><div class="hsechd"><h3>Per puzzelsoort</h3><span class="mut">${PN}</span></div><div class="hcard ptcard glist">${perT.length?perT.map(([t,n])=>`<div class="glrow">${tIcon(t)}<b class="gpsnm">${TYPES[t]}</b><b>${n}</b><span class="mut">${Math.round(100*n/inPer.length)}%</span></div>`).join(""):'<p class="pvempty mut">Nog niets gespeeld in deze periode.</p>'}</div></section>`;
   body=`<button class="gsback" id="gBack" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>Puzzelaars</button><p class="pvq">Totalen, per puzzelsoort en per persoon</p>`+hero+`<div class="ptgrid"><div class="ptcol">${soorten}</div><div class="ptcol">${people}</div></div>`;
   }else{
   /* Puzzelaars (ontwerp 12 december): per persoon een vaste karakterzin en het nieuwste moment, het blok Samen en de ingang Groepsstatistieken. */
   const GM=gMom(),gpAv=x=>`<span class="gbav gpav" style="--c:${STYLE_ACCENTS[styleForPlayer(x.u).accent]||"var(--pc)"}" aria-hidden="true">${x.nm.slice(0,1).toUpperCase()}</span>`;
   const kaart=x=>{const P=GM.person(x.u),m=P.moment;return`<button class="gpkaart" type="button" data-group-person="${x.u}"><span class="gpkop">${gpAv(x)}<b>${x.nm}${x.u===uid?' <i class="mut">(jij)</i>':""}</b><svg class="pvchev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span>${P.character?`<span class="gpzin">${P.character}</span>`:""}${m?`<span class="gpmom">${uic(m.icon)}<span>${m.text}${m.kind==="trend"?"":" · "+GM.when(m.day)}</span></span>`:""}</button>`};
   const wie=`<section class="hsec"><div class="hsechd"><h3>Wie er meepuzzelen</h3></div><div class="hcard ptcard glist">${st.slice().sort((a,b)=>a.nm.localeCompare(b.nm)).map(kaart).join("")}</div></section>`;
   const SG=GM.together(),samenB=st.length<2?`<section class="hsec"><div class="hsechd"><h3>Samen</h3></div><button class="hcard pvstat" id="gInvite" type="button"><span class="pvsthd"><b>Puzzelen is leuker met z’n tweeën</b><span aria-hidden="true">›</span></span><span class="mut">Deel de groepscode en nodig iemand uit</span></button></section>`:SG.length?`<section class="hsec"><div class="hsechd"><h3>Samen</h3></div><div class="hcard ptcard glist">${SG.map(m=>`<div class="ptrec pvmom">${micon(m.icon)}<span class="ptdn">${m.text}${m.sub?`<small>${m.sub}</small>`:""}</span></div>`).join("")}</div></section>`:"";
   const alle=all.filter(r=>mem.includes(r.uid)&&TYPES[baseT(r)]),uren=Math.floor(alle.reduce((n,r)=>{const v=+r.secs||0;return n+(v>0&&v<=MAX_REASONABLE_SECS?v:0)},0)/3600),cnt=new Map();alle.forEach(r=>cnt.set(baseT(r),(cnt.get(baseT(r))||0)+1));const fav=[...cnt.entries()].sort((a,b)=>b[1]-a[1])[0],num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".");
   const kaartS=`<button class="hcard pvstat" id="gStats" type="button"><span class="pvsthd"><b>Groepsstatistieken</b><span aria-hidden="true">›</span></span><span class="mut">Alle cijfers van de groep</span>${alle.length?`<span class="pvstats"><span><b>${num(alle.length)}</b><small>puzzels samen</small></span><span><b>${uren} uur</b><small>samen gepuzzeld</small></span><span><b>${gstreak} ${gstreak===1?"dag":"dagen"}</b><small>groepsreeks</small></span><span><b>${fav?TYPES[fav[0]]:"–"}</b><small>meest gespeeld</small></span></span>`:""}<span class="pvlink">Per puzzelsoort · per persoon · per periode ›</span></button>`;
   body=`<div class="ptgrid"><div class="ptcol">${wie}</div><div class="ptcol">${samenB}${kaartS}</div></div>`;
   }
  }
  h.innerHTML=`<div class="hwrap sco gpage">${noBack?"":`<button class="gsback" id="sBack" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>${ADMIN_READONLY?"Beheer":"Terug"}</button>`}<div class="ghd"><button id="scoreGroupSwitch" class="ghname" aria-label="Andere groep kiezen"><span>${UX.esc(GROUP_NAME)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><span class="mut ghcount">${st.length} ${st.length===1?"puzzelaar":"puzzelaars"}</span><span class="ghsp"></span>${(isRekensukkels()&&!ADMIN_READONLY?'<a id="scoreStory" class="scoregroupedit scorestory" href="verhaal.html" title="Hoe Gepuzzellig ontstond" aria-label="Hoe Gepuzzellig ontstond">i</a>':'')}${(groupManager()?'<button id="scoreGroupEdit" class="scoregroupedit" title="Groepsinstellingen" aria-label="Groepsinstellingen"><svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>':'')}</div>${tabs}${body}</div>`;
  h.querySelectorAll("[data-gtab]").forEach(b=>b.onclick=()=>{GTAB=b.dataset.gtab;GSUB="";renderHome();window.PD_MENU_PAGE_TOP?.()});{const gw=h.querySelector("#gWeek");if(gw)gw.onchange=()=>{GWK=+gw.value;renderHome()}}
   {const gd=h.querySelector("#gDagen");if(gd)gd.onclick=()=>{GSUB="dagen";GWK=0;soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})}}
   {const gb=h.querySelector("#gBack");if(gb)gb.onclick=()=>{GSUB="";soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})}}
   {const gs=h.querySelector("#gStats");if(gs)gs.onclick=()=>{GSUB="stats";soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})}}
   {const gi=h.querySelector("#gInvite");if(gi)gi.onclick=()=>groupSheet()}
  h.querySelectorAll("[data-goto-day]").forEach(b=>b.onclick=e=>{e.stopPropagation();GTAB="terug";GFOCUS={d:b.dataset.gotoDay,u:b.dataset.gotoU||""};renderHome()});
  /* Na een tik op een dag of puzzel: spring naar die dag in Terugkijken en klap de juiste regel(s) open. */
  if(GTAB==="terug"&&GFOCUS){const f=GFOCUS;GFOCUS=null;const lab=h.querySelector(`[data-gday="${f.d}"]`);if(lab){const r=f.u&&h.querySelector(`[data-gdays="${f.d}"] .pvrow[data-u="${f.u}"]`);if(r){r.nextElementSibling.hidden=false;r.setAttribute("aria-expanded","true")}requestAnimationFrame(()=>scrollHomeTo(lab))}}
  h.querySelectorAll("[data-play-feat]").forEach(b=>b.onclick=()=>{const t=b.dataset.playFeat;withFreshProgress(()=>{const m=progressList({practice:false,type:t,date:today})[0];if(m)resumeProgress(m.k);else load(t,false)})});
 }
 h.querySelectorAll(".setcard [data-set]").forEach(b=>b.onclick=()=>settingsGo(b.dataset.set));h.querySelectorAll(".setcard [data-set-online]").forEach(c=>c.onchange=()=>{lsSet("pdshowonline",c.checked?"1":"0");if(c.checked)pingOnline(true);else clearOnline(true)});h.querySelectorAll(".setcard [data-theme-mode]").forEach(b=>b.onclick=()=>{setThemeMode(b.dataset.themeMode);renderHome()});{const sb=$("#sBack");if(sb)sb.onclick=ADMIN_READONLY?()=>{location.href="admin.html"}:()=>{if(PVSUB){PVSUB="";soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()});return}if(SCOREWHO!=="all"&&SCOREORIGIN==="group"){SCOREWHO="all";SWK=0;soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()});return}SCOREORIGIN="home";showHome()}};
 {const ge=$("#scoreGroupEdit"),gs=$("#scoreGroupSwitch");if(ADMIN_READONLY){ge?.remove();if(gs)gs.disabled=true}else{if(ge)ge.onclick=openGroupSettings;if(gs)gs.onclick=()=>groupSheet()}}
 if(ADMIN_READONLY){const wrap=h.querySelector(".hwrap.sco");if(wrap&&!wrap.querySelector(".adminviewbar"))wrap.insertAdjacentHTML("afterbegin",'<div class="adminviewbar">Beheerweergave <span>Alleen-lezen · terug met ← naar Beheer</span></div>')}
 h.querySelectorAll("[data-group-person]").forEach(b=>b.onclick=()=>{PVSUB="";SCOREORIGIN="group";SCOREWHO=b.dataset.groupPerson;SWK=0;soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})});h.querySelectorAll(".pvrow").forEach(b=>b.onclick=()=>{const d=b.nextElementSibling,open=b.getAttribute("aria-expanded")==="true";h.querySelectorAll(".pvrow[aria-expanded=\"true\"]").forEach(x=>{if(x!==b){x.setAttribute("aria-expanded","false");slidePanel(x.nextElementSibling,false)}});b.setAttribute("aria-expanded",String(!open));slidePanel(d,!open,fitHomePage)});{const ps=$("#pvPeriod");if(ps)ps.onchange=()=>{OPER=ps.value;lsSet("pdper",OPER);renderHome()}}
 {const st=$("#pvStats");if(st)st.onclick=()=>{PVSUB="stats";soft(()=>{renderHome();pageIn($("#home"));window.PD_MENU_PAGE_TOP?.()})}}
 {const jb=$("#pvJaar");if(jb)jb.onclick=()=>PVJAAR&&openJaar(PVJAAR.J,PVJAAR.st)}
 h.querySelectorAll("[data-pv-play]").forEach(b=>b.onclick=()=>openType(b.dataset.pvPlay));
 h.querySelectorAll("[data-pv-nee]").forEach(b=>b.onclick=()=>{PD_MOMENTS.saveSeen(PD_MOMENTS.decline(PD_MOMENTS.loadSeen(),b.dataset.pvNee,dstr()));const c=b.closest(".pvinv");if(c)slidePanel(c,false,()=>c.remove())});UX.home();updatePeerLive();fitHomePage()}
function renderHome(){const h=$("#home");if(!h)return;syncNav();if(HVIEW==="score")return renderScore(h);if(HVIEW==="groupset")return renderGroupSettings(h);setHomeSkin(PROFILE_STYLE);Object.keys(TYPES).forEach(latestFreeProgress);const td=dstr(),ft=featOf(td),now=new Date(),hr=now.getHours();
 const groet=hr<6?"Goedenacht":hr<12?"Goedemorgen":hr<18?"Goedemiddag":"Goedenavond",me=($("#name").value||"").trim()||"puzzelaar";
 const datum=now.toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long"}),g=($("#group").value||"").trim().toLowerCase(),others=groupPlayers().filter(p=>uidOf(p)!==uid),types=favoriteTypes().filter(t=>TYPES[t]),dl=[...new Set([ft,...types])],allTypes=Object.keys(TYPES),raadselsOK=g==="peter-aart-jk4hv92t"||String(GROUP_NAME||"").trim().toLowerCase()==="rekensukkels";
 const pa=progAll(),busyMeta=t=>progressList({practice:false,type:t,date:td},pa)[0]||null;
 const progRing=(p,t)=>p==null?"":`<span class="pdonut" aria-label="${p}% ingevuld" title="${p}% ingevuld; dit zegt niet of de vakjes correct zijn" style="--p:${p};--ring:${TCOL[t]||"var(--pc)"}"><b>${p}%</b></span>`;
 const active=progressList({},pa),dayActive=active.filter(m=>!m.practice),freeActive=active.filter(m=>m.practice),olderDay=dayActive.filter(m=>m.date!==td),activeGroups=allTypes.map(t=>({t,items:active.filter(m=>m.type===t)})).filter(x=>x.items.length),homeRaw=allRows(true);
 const resumeCard=m=>{const nv=m.type==="nono"?(m.color?"color":"classic"):"",name=m.practice?FREE_NAME(m.type,nv):(TYPES[m.type]||m.type),badge=!m.practice&&nv?`<span class="nvbadge ${nv}">${nv==="color"?"Kleur":"Klassiek"}</span>`:"",sub=[m.practice?"Vrij puzzelen":m.date===td?"Vandaag":dnl(m.date),LVN[m.type]?LVL[m.lvl]:""].filter(Boolean).join(" · ");return`<div class="hcontrow"><button class="hcont${nv?" nono-"+nv:""}" data-pk="${m.k}" title="Ga verder met ${name}">${tIcon(m.type,false,m.practice?nv:"")}<span class="ctxt"><b>${name}${badge}</b><small>${sub}</small></span>${progRing(m.e.pc==null?0:m.e.pc,m.type)}<span class="hgo2">›</span></button><button class="hdelete" data-delete-pk="${m.k}" title="Wis voortgang van ${name}" aria-label="Wis voortgang van ${name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg></button></div>`};
 const resumeGroupCard=x=>{const recent=x.items[0],n=x.items.length,free=x.items.filter(m=>m.practice).length,days=n-free,parts=[free?free+" vrij":"",days?days+" dag"+(days===1?"puzzel":"puzzels"):""].filter(Boolean).join(" · "),pc=recent.e.pc==null?0:recent.e.pc;if(n===1){const nv=recent.type==="nono"?nonoMetaVariant(recent):"",when=recent.practice?"Vrij puzzelen":recent.date===td?"Dagpuzzel · Vandaag":"Dagpuzzel · "+dnl(recent.date),detail=[when,LVN[recent.type]?LVL[recent.lvl]:""].filter(Boolean).join(" · ");return '<div class="hcontrow hcontsingle"><button class="hcont'+(nv?" nono-"+nv:"")+'" data-pk="'+recent.k+'" title="Ga verder met '+(TYPES[x.t]||x.t)+'">'+tIcon(x.t,false,recent.practice?nv:"")+'<span class="ctxt"><b>'+(TYPES[x.t]||x.t)+'</b><small>'+detail+'</small><small>'+pc+'% ingevuld</small></span>'+progRing(pc,x.t)+'<span class="hresumeaction">Verder</span></button><button class="hdelete" data-delete-pk="'+recent.k+'" title="Wis voortgang" aria-label="Wis voortgang"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg></button></div>'}return '<details class="hcontgroup" data-progress-group="'+x.t+'"><summary class="hcont" title="Kies uit '+n+' openstaande '+(TYPES[x.t]||x.t)+'-puzzels">'+tIcon(x.t,false)+'<span class="ctxt"><b>'+(TYPES[x.t]||x.t)+'</b><small>'+n+' puzzels bezig · '+parts+'</small><small>Meest recent · '+pc+'%</small></span>'+progRing(pc,x.t)+'<span class="hresumeaction hgroupaction"><span class="hchoose">Kies '+n+'</span><span class="hclose">Sluit</span></span></summary><div class="hcontgroupitems">'+x.items.map(resumeCard).join("")+'</div></details>'};
 const otherLabel=PHONE?"Groot scherm":"Telefoon";
 const dayExact=(name,t,phone)=>{const u=uidOf(name),ty=dayTypeDevice(t,td,phone),sync=homeRaw.find(x=>!isFree(x)&&x.uid===u&&x.date===td&&x.type===ty);if(u!==uid)return sync||null;const loc=store[td+ty]?myRow(td,ty):null;return loc?Object.assign({},sync||{},loc):sync||null};
 const dayResultFor=(name,t)=>dayExact(name,t,PHONE),dayOtherResultFor=(name,t)=>dagVast(td)?dayExact(name,t,!PHONE):null;
 /* Uitklap en regelstatus tonen alle groepen waar je in zit (zelfde data als de groepskaarten op Home; geen extra reads). */
 const HG=()=>HOME_GROUPS.length?HOME_GROUPS:(Array.isArray(window.PD_HOME_GROUPS)?window.PD_HOME_GROUPS:[]);
 const peerRes=(pid,t,phone)=>{const ty=dayTypeDevice(t,td,phone),sync=homeRaw.find(x=>!isFree(x)&&x.uid===pid&&x.date===td&&x.type===ty);if(sync)return sync;for(const g of HG()){const a=(g.activity||[]).find(a=>a.playerId===pid&&a.puzzleDate===td&&a.resultType===ty);if(a)return a}return null},peerOther=(pid,t)=>dagVast(td)?peerRes(pid,t,!PHONE):null;
 const peerGroups=()=>{const gs=HG().map(g=>({name:g.groupName||g.groupId,people:(g.members||[]).filter(m=>m.playerId&&m.playerId!==uid).map(m=>({pid:m.playerId,nm:playerNameUid(m.playerId,m.displayName)}))})).filter(g=>g.people.length);return gs.length?gs:[{name:"",people:others.map(p=>({pid:uidOf(p),nm:playerName(p)}))}].filter(g=>g.people.length)};
 /* Wie deed deze dagpuzzel vandaag? Iedereen één keer, ook als je samen in meerdere groepen zit. */
 const peersOn=t=>{const seen=new Set(),done=[],busy=[];let n=0;peerGroups().forEach(g=>g.people.forEach(p=>{if(seen.has(p.pid))return;seen.add(p.pid);n++;const r=peerRes(p.pid,t,PHONE);if(r)done.push({...p,r});else if(busyOf(p.pid,td,dayTypeDevice(t,td,PHONE)))busy.push({...p,busy:true})}));done.sort((a,b)=>(a.r.completedAt||0)-(b.r.completedAt||0));return{done,busy,n}};
 const pnm=x=>UX.esc(x.nm),pav=x=>`<span class="pvdav" style="--c:${STYLE_ACCENTS[styleForPlayer(x.pid).accent]||"var(--pc)"}">${pnm(x).slice(0,1).toUpperCase()}</span>`;
 /* Herontwerp stap 3 (Peter 14 december): de andere dagpuzzels als tegels (iPad) en rijen (iPhone), dezelfde opmaak.
    Klaar kleurt zacht in met een vinkje in de puzzelkleur, bezig toont een ringetje, nog te doen een pijltje.
    Erbij staat wie hem ook deed; hun tijd pas als je zelf klaar bent. */
 const doneToday=t=>myDone(td,t),dayTile=t=>{const k=doneToday(t),m=busyMeta(t),pc=m&&m.e.pc!=null?m.e.pc:0,r=k?ownDayResult(td,t):null,o=dayOtherResultFor(uid,t),sub=t==="nono"?(nonoDayVariant(td)==="color"?"Kleur":"Klassiek"):"",P=peersOn(t);
  const st=k?"klaar":m?"bezig":"open",tijd=fmt(Math.round(r&&r.secs||0)),status=k?(r&&r.mist===0&&!r.hints?"Foutloos in ":"Klaar in ")+tijd:m?"Bezig · "+pc+"%":o?otherLabel+" ✓":"Nog te doen";
  const mark=k?`<span class="dtmark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span>`:m?`<span class="pdonut dtmark" style="--p:${pc};--ring:var(--tc)" aria-hidden="true"></span>`:`<span class="dtmark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>`;
  const faces=P.done.length?P.done:P.busy,samen=P.done.length?(P.done.length>1?"ook klaar":k?pnm(P.done[0])+" "+fmt(Math.round(P.done[0].r.secs||0)):pnm(P.done[0])+" is klaar"):P.busy.length?(P.busy.length>1?"ook bezig":pnm(P.busy[0])+" is bezig"):P.n?"nog niemand":"";
  return`<button class="dtile ${st}" type="button" data-day-t="${t}" style="--tc:${TCOL[t]}" aria-label="${TYPES[t]}: ${status}${samen?", "+samen:""}">${tIcon(t,false)}${mark}<span class="dttxt"><b>${TYPES[t]}${sub?` <small>${sub}</small>`:""}</b><span>${status}</span></span><span class="dtwho"><span class="pvdavs">${faces.slice(0,3).map(pav).join("")}</span><span>${samen}</span></span></button>`};
 /* Herontwerp (Peter 14 december): het logo staat op de iPad in de navigatiebalk en op de iPhone alleen bovenaan Home (logo=true). Rechts van de titel staat hooguit één klein label (de reeks op Home). */
 const pageHead=(title,sub,side="",logo=false)=>`<div class="hintro">${logo?`<span class="hlogo"><span class="logo brandmark" aria-hidden="true"><i class="brand-star">★</i><i></i><i class="brand-cross">×</i><i class="brand-dot"></i></span>Gepuzzellig</span>`:""}<div class="hhd"><div class="hhdtxt"><h1 class="htitle">${title}</h1><p class="mut hsub">${sub}</p></div>${side}</div></div>`;
 const catRow=t=>{const p=PUZZLE_REGISTRY[t],fav=favoriteTypes().includes(t),nv=t==="nono"?`<span class="htheme catnv" role="group" aria-label="Variant">${[["classic","Klassiek"],["color","Kleur"]].map(([v,l])=>`<button type="button" data-nv="${v}" class="${FREE_NV===v?"on":""}" aria-pressed="${FREE_NV===v}">${l}</button>`).join("")}</span>`:"";
  return`<div class="catrow">${tIcon(t,false)}<div class="daytxt"><b>${p.name}</b><span class="mut">${p.description||"Kies een niveau en start een nieuwe puzzel."}</span>${nv}</div><button class="catfav" type="button" role="switch" aria-checked="${fav}" data-favorite-t="${t}" aria-label="${fav?p.name+" van Home halen":p.name+" op Home zetten"}" title="${fav?"Favoriet · staat op Home":"Zet op Home"}"><svg viewBox="0 0 24 24" fill="${fav?"currentColor":"none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg></button><button class="daybtn start catgo" type="button" data-free-t="${t}">Start</button></div>`};
 if(HVIEW==="puzzles"){
  const favs=favoriteTypes().filter(t=>TYPES[t]),rest=allTypes.filter(t=>!favs.includes(t));
  h.innerHTML=`<div class="hwrap hpuzzlesview">${pageHead("Puzzelen","Waar heb je zin in?")}
  <section class="hlist hli hsurprise"><span class="daytxt"><b>Verras me</b><span>Kies soorten en niveaus en krijg een willekeurige puzzel.</span></span><button id="hFree" class="hbig">Willekeurig</button></section>
  <div id="puzzlefavstatus" class="puzzlefavstatus" role="status" aria-live="polite"></div>
  <section class="hsec"><div class="hsechd"><h3>Jouw favorieten</h3><span class="mut">staan ook op Home</span></div><div class="hlist">${favs.map(catRow).join("")}</div></section>
  ${rest.length?`<section class="hsec"><div class="hsechd"><h3>Meer puzzels</h3></div><div class="hlist">${rest.map(catRow).join("")}</div></section>`:""}
  <p class="mut hnote">Bij Start kies je het niveau. Je dagniveau per puzzel stel je in bij Profiel › Puzzelvoorkeuren.</p></div>`;
  h.querySelectorAll("[data-free-t]").forEach(b=>b.onclick=()=>withFreshProgress(()=>showNewFree(b.dataset.freeT,false,false,b.dataset.freeT==="nono"?FREE_NV:null)));
  h.querySelectorAll(".catnv [data-nv]").forEach(b=>b.onclick=()=>{FREE_NV=b.dataset.nv;b.parentElement.querySelectorAll("[data-nv]").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b))})});
  h.querySelectorAll("[data-favorite-t]").forEach(b=>b.onclick=()=>{const t=b.dataset.favoriteT,on=b.getAttribute("aria-checked")!=="true";b.disabled=true;window.dispatchEvent(new CustomEvent("pdupdatefavorite",{detail:{type:t,on}}))});
  const rf=$("#hFree");if(rf)rf.onclick=()=>UX.randomSettings("");
  UX.home();updatePeerLive();fitHomePage();return
 }
 const homeRows=statsRows(homeRaw);
 const approvedGroups=GROUP_MEMBERSHIPS.filter(m=>m&&m.status==="approved");
 const meDone=t=>[false,true].some(ph=>{const ty=dayTypeDevice(t,td,ph);return homeRaw.some(x=>!isFree(x)&&x.uid===uid&&x.date===td&&x.type===ty)||!!(store[td+ty]&&myRow(td,ty))});
 const names=a=>a.length>1?a.slice(0,-1).join(", ")+" en "+a[a.length-1]:a[0];
 /* Herontwerp stap 2 (Peter 14 december): de Puzzel van de dag als eigen kaart in de kleur van die puzzel, met de enige gevulde knop van Home.
    Wie hem al deed staat erbij; hun tijd pas als je zelf klaar bent. Voorlopig een vaste tekening per puzzelsoort (pvdArt), het echte lege bord van vandaag na de release. */
 const openDay=t=>withFreshProgress(()=>{const m=progressList({practice:false,type:t,date:td})[0];if(m)resumeProgress(m.k);else if(myDone(td,t))load(t,false,false,td);else load(t,false)});
 const pvdCard=t=>{const k=doneToday(t),m=busyMeta(t),pc=m&&m.e.pc!=null?m.e.pc:0,r=k?ownDayResult(td,t):null,o=dayOtherResultFor(uid,t),nv=t==="nono"?(nonoDayVariant(td)==="color"?"Kleur":"Klassiek"):"",lv=LVN[t]&&LVN[t].length?LVL[dagLv(t,td)]:"";
  const{done,busy}=peersOn(t),shown=done.length?done:busy,nm=pnm;
  const who=done.length?(k?done.map(x=>nm(x)+" "+fmt(Math.round(x.r.secs||0))).join(" · "):names(done.map(nm))+(done.length===1?" is":" zijn")+" al klaar"):busy.length?names(busy.map(nm))+(busy.length===1?" is":" zijn")+" nu bezig":"";
  const state=k?`<span class="okc">Klaar in ${fmt(Math.round(r&&r.secs||0))}</span>${quickBadges(r,t)}`:m?`${progRing(pc,t)}<b>${pc}% ingevuld</b>`:"";
  return`<section class="pvd" style="--tc:${TCOL[t]}" data-home-section>${pvdArt(t)}<div class="pvdtxt"><small class="pvdlbl">Puzzel van de dag</small><b class="pvdnm">${TYPES[t]}</b><span class="pvdsub">${["Voor iedereen dezelfde",lv,nv].filter(Boolean).join(" · ")}</span>${state||o?`<span class="daystate">${state}${o?`<small class="mut">${otherLabel} ✓</small>`:""}</span>`:""}<span class="pvdact"><button class="pvdbtn${k?" soft":""}" type="button" data-play-feat="${t}">${k?"Bekijk":m?"Verder":"Start"}</button>${who?`<span class="pvdwho"><span class="pvdavs">${shown.slice(0,4).map(pav).join("")}</span><span>${who}</span></span>`:""}</span></div></section>`};
 const visibleHomeGroups=HOME_GROUPS.length?HOME_GROUPS:(Array.isArray(window.PD_HOME_GROUPS)?window.PD_HOME_GROUPS:[]);
 /* Herontwerp stap 4 (Peter 14 december): Vandaag samen, naast de Puzzel van de dag (iPad) of eronder (iPhone). Vervangt de groepskaart onderaan Home.
    Iedereen één keer. De ring in de eigen kleur toont activiteit, geen score: vol als iemand vandaag puzzelde of nu bezig is, anders leeg. Daaronder activiteit in woorden
    (jij, nu bezig, om 9:40, nog niet), geen aantallen. De live-regel vult updatePeerLive, zodat hij elke 15 seconden bijblijft. */
 const hm=x=>{const d=new Date(x);return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0")};
 const samenCard=()=>{const seen=new Set([uid]),ppl=[{pid:uid,nm:me,ik:true}];peerGroups().forEach(g=>g.people.forEach(p=>{if(!seen.has(p.pid)){seen.add(p.pid);ppl.push(p)}}));
  const one=p=>{const res=dl.map(t=>p.ik?(doneToday(t)?ownDayResult(td,t)||{}:null):peerRes(p.pid,t,PHONE)).filter(Boolean),last=Math.max(0,...res.map(r=>r.completedAt||r.at||0)),live=!p.ik&&liveOf(p.pid),f=res.length||live;
   const stand=p.ik?"jij":live?(live.onlineView==="home"?"online":"nu bezig"):last?"om "+hm(last):res.length?"vandaag":"nog niet";
   return`<span class="hsp${live?" live":""}" style="--c:${STYLE_ACCENTS[styleForPlayer(p.pid).accent]||"var(--pc)"}"><span class="hsring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/>${f?'<circle class="hsarc" cx="32" cy="32" r="29"/>':""}</svg><i>${UX.esc(p.nm).slice(0,1).toUpperCase()}</i></span><b>${UX.esc(p.nm)}</b><small>${stand}</small></span>`};
  const g=visibleHomeGroups[0];
  return`<section class="hsamen" data-home-section><div class="hsamenhd"><h3>Vandaag samen</h3>${g?`<button class="pvlink" type="button" data-open-home-group="${g.groupId}">Groep ›</button>`:""}</div>${ppl.length>1?`<div class="hspl">${ppl.slice(0,8).map(one).join("")}</div><p class="hslive" data-live-line hidden><i></i><span></span></p>`:`<p class="mut">${approvedGroups.length?"Groepen laden…":"Je speelt nu solo."}</p>`}</section>`};

 const strk=streakOf(homeRows.filter(r=>!isFree(r)),uid);
 h.innerHTML=`<div class="hwrap">${pageHead(groet+", "+me,datum[0].toUpperCase()+datum.slice(1)+" · "+GROUP_NAME,strk?`<span class="hstreak"><span class="hstrico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span><span><b>${strk}</b> ${strk===1?"dag":"dagen"}<span class="hstrop"> op rij</span></span></span>`:"",true)}${UX.storageMarkup()}
<div class="hdag">${pvdCard(ft)}${samenCard()}</div>
<section class="hsec" data-home-section><div class="hsechd"><div><h3>Je andere dagpuzzels</h3><span class="mut">vandaag · ${dl.filter(doneToday).length} van ${dl.length} klaar</span></div></div>
  ${dl.length>1?`<div class="dtiles">${dl.filter(t=>t!==ft).map(dayTile).join("")}</div>`:""}
  ${raadselsOK?'<a class="hlist hli hraad" href="raadsels.html"><span class="ticon" style="background:#c2255c">÷</span><span class="daytxt"><b>Rekenraadsel van vandaag <span class="hpill">proefversie</span></b><span class="mut">Eén 3F-rekenraadsel per dag, met kladpapier en rekenmachine.</span></span><span class="hgo" aria-hidden="true">›</span></a>':""}
 </section>
 ${activeGroups.length?`<section class="hsec" data-home-section><div class="hsechd"><h3>Verder puzzelen</h3><span class="mut">${active.length} bezig</span></div><div class="hcontlist hcontgroups">${activeGroups.map(resumeGroupCard).join("")}</div></section>`:""}
 <section class="hsec" data-home-section><div class="hsechd"><h3>Vrij puzzelen</h3></div><div class="hlist hfreebtns"><button id="hFree" class="hbig">Willekeurige puzzel</button><button class="hbig soft" data-open-puzzles>Zelf kiezen</button></div></section>
 </div>`;
 h.querySelectorAll(".dtile[data-day-t]").forEach(b=>b.onclick=()=>openDay(b.dataset.dayT));
 h.querySelectorAll(".pvdbtn[data-play-feat]").forEach(b=>b.onclick=()=>openDay(b.dataset.playFeat));
 h.querySelectorAll("[data-delete-pk]").forEach(b=>b.onclick=()=>withFreshProgress(()=>discardProgress(b.dataset.deletePk)));
 h.querySelectorAll(".hcont[data-pk]").forEach(b=>b.onclick=()=>withFreshProgress(()=>resumeProgress(b.dataset.pk)));
 h.querySelectorAll("[data-open-home-group]").forEach(b=>b.onclick=()=>window.dispatchEvent(new CustomEvent("pdswitchgroup",{detail:{groupId:b.dataset.openHomeGroup,openScore:true}})));
 {h.querySelectorAll("[data-open-puzzles]").forEach(b=>b.onclick=()=>{soft(()=>{HVIEW="puzzles";renderHome();pageIn(h);window.PD_MENU_PAGE_TOP?.()})})}
 h.querySelectorAll(".htheme [data-theme-mode]").forEach(b=>b.onclick=()=>setThemeMode(b.dataset.themeMode));updTheme(false);
 UX.home();updatePeerLive();fitHomePage()}
if(NIEUW)nieuwLayout();
{const back=$("#tbHome");if(back){const label=document.createElement("span");label.textContent="Home";back.append(label);back.setAttribute("aria-label","Terug naar Home")}}
document.addEventListener("pointerdown",e=>{const pop=$("#peerLivePop");if(pop&&!pop.hidden&&!e.target.closest("#peerLive,#peerLivePop,[data-live-badge]")){pop.hidden=true;document.querySelectorAll("#peerLive,[data-live-badge]").forEach(b=>b.setAttribute("aria-expanded","false"))}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const pop=$("#peerLivePop");if(pop)pop.hidden=true;document.querySelectorAll("#peerLive,[data-live-badge]").forEach(b=>b.setAttribute("aria-expanded","false"))}});
{const td=dstr(),ft=featOf(td),first=lsGet("pdfeat")!==td;lsSet("pdfeat",td);
 if(!NIEUW){const t=first&&!myDone(td,ft)?ft:TYPES[lsGet("pdtab")]?lsGet("pdtab"):ft;first&&!myDone(td,ft)?load(t,false):openType(t)}}
if(NIEUW){showHome();HOMEREADY=true}
/* Laat de uiteindelijke layout eerst volledig berekenen en schilder hem daarna in één keer. */
requestAnimationFrame(()=>document.documentElement.removeAttribute("data-ui-pending"));

$("#notewipe").textContent=PHONE?"⌫":"Wis notities";$("#notewipe").setAttribute("aria-label","Wis alle aantekeningen");$("#notewipe").setAttribute("title","Wis alle aantekeningen");
const checkFeedback=document.createElement("div");checkFeedback.id="checkfeedback";document.body.append(checkFeedback);

// Dezelfde standknoppen voor Binair, Star Battle en Murdoku.
const inputModes=document.createElement("div");inputModes.id="inputmode";inputModes.style.display="none";inputModes.setAttribute("aria-label","Invulstand");
for(let n=0;n<2;n++){const b=document.createElement("button");b.type="button";b.onclick=()=>{if(S.type==="mur"){S.mxm=!!n;murLastTap=null;paintMur()}else{S.inputAlt=!!n;binLastTap={t:0,i:-1};starLastTap={t:0,i:-1}}ub();flashMode()};inputModes.append(b)}
$("#pbot .modes")?$("#pbot .modes").prepend(inputModes):$("#pbot").insertBefore(inputModes,$("#potb"));
function syncInputModes(){const type=S.type,on=["bin","star","mur"].includes(type),alt=type==="mur"?!!S.mxm:!!S.inputAlt;
 inputModes.style.display=on?"":"none";const labels=type==="bin"?["✕ Kruisje","○ Rondje"]:type==="star"?["× Kruisje","★ Ster"]:["● Namen","× Kruisje"];
 [...inputModes.children].forEach((b,n)=>{b.textContent=PHONE?(type==="bin"?["✕","○"]:type==="star"?["×","★"]:["●","×"])[n]:labels[n];b.setAttribute("aria-label",labels[n]);b.title=labels[n];b.classList.toggle("on",alt===!!n);b.setAttribute("aria-pressed",String(alt===!!n));b.disabled=!!S.done});
 document.body.dataset.inputMode=twoMode()?(type==="mur"?S.mxm:type==="bin"||type==="star"? !S.inputAlt:type==="plus"?plusMode==="x":type==="nono"?nonoMode==="x":hexMode==="z")?"cross":"fill":"";
 const modeColor=type==="nono"&&S.nv==="color"&&nonoMode!=="x"?getComputedStyle(document.documentElement).getPropertyValue("--nc"+nonoColorMode).trim():type==="mur"&&!S.mxm&&S.ms>=0?`hsl(${MHUE[S.ms]},62%,${isDark()?"50%":"45%"})`:"";
 if(modeColor){document.body.style.setProperty("--mode-tint",modeColor);document.body.style.setProperty("--mode-button",modeColor);document.body.style.setProperty("--mode-edge",modeColor)}else{document.body.style.removeProperty("--mode-tint");document.body.style.removeProperty("--mode-button");document.body.style.removeProperty("--mode-edge")}
}

/* ---- Bediening per puzzel ---- */
function controlsOf(t){const common=[["Toetsenbord","Tab naar het bord, pijltjestoetsen naar een vakje, Enter om te plaatsen. Shift+Enter gebruikt de andere actie."]],rows=[];
 if(t==="nono"){rows.push(["Tik / linksklik","Gebruik de actieve vul-, kleur- of kruisstand"],["Rechtermuisknop","Gebruik de andere stand: kruisje ↔ vullen/laatst gekozen kleur"],["Dubbeltik / dubbelklik","Gebruik de andere stand zonder je gekozen kleur te veranderen"],["Slepen","Vul of kruis meerdere vakjes in dezelfde stand"],["Naast het bord","Wissel tussen vullen/kleur en kruisjes"]);common.push(["Spatie","wissel stand"])}
 else if(t==="bin"){rows.push(["Tik / linksklik","Leeg vakje: de actieve stand. Ingevuld vakje: leegmaken"],["Dubbeltik / dubbelklik","Gebruik de andere stand: kruisje ↔ rondje"],["Rechtermuisknop","Gebruik de andere stand: kruisje ↔ rondje"],["Potlood","Zelfde bediening als normaal, maar met kleine ✕ en ○"],["Teller slepen","Vergelijk die rij of kolom met de andere"])}
 else if(t==="star"){rows.push(["Tik / linksklik","Leeg vakje: de actieve stand. Ingevuld vakje: leegmaken"],["Dubbeltik / dubbelklik","Gebruik de andere stand: kruisje ↔ ster"],["Rechtermuisknop","Gebruik de andere stand: kruisje ↔ ster"],["Potlood","Zelfde bediening als normaal, maar met dunne kleine ☆ en ×"],["Slepen","Plaats dezelfde markering in meerdere vakjes"])}
 else if(t==="plus"){rows.push(["Dubbeltik / dubbelklik","Gebruik de andere stand zonder de actieve modus te veranderen"],["Tik / linksklik","Gebruik de actieve stand: omcirkelen of wegstrepen"],["Rechtermuisknop","Gebruik de andere stand: omcirkelen ↔ wegstrepen"],["Slepen","Markeer meerdere getallen in dezelfde stand"],["Naast het bord","Wissel stand"]);common.push(["Spatie","wissel stand"])}
 else if(t==="hex"){rows.push(["Tik / linksklik","Gebruik de actieve stand: blauw of zwart"],["Rechtermuisknop","Gebruik de andere stand: blauw ↔ zwart"],["Blauw/grijs vlak","Wissel tussen blauw en zwart"],["Rand- of blauw cijfer","Links gebruikt de actieve stand; rechts de andere stand"]);common.push(["Spatie","wissel blauw/zwart"])}
 else if(t==="mur"){rows.push(["Dubbeltik / dubbelklik","In namenmodus: zet een kruisje. In kruismodus: geen extra actie"],["Tik / linksklik","Gebruik de actieve plaats- of kruisstand"],["Rechtermuisknop","Gebruik de andere stand: plaatsen ↔ wegkruisen"],["Naast het bord","Wissel tussen plaatsen en wegkruisen"]);common.push(["Spatie","wissel stand"])}
 else if(t==="kak"){rows.push(["Tik / klik","Selecteer een wit vakje"],["Cijferknoppen","Vul het geselecteerde vakje in"],["Toetsen 1–9","Vul het cijfer direct in"],["Backspace / 0","Wis het geselecteerde vakje"])}
 else if(t==="m24"){rows.push(["Tik / klik","Kies een getal en daarna een bewerking"],["Ongedaan","Ga één rekenstap terug"])}
 else rows.push(["Tik / klik","Gebruik het gekozen vakje of de actieve actie"]);
 (PHONE?rows:common).push(["Fouten",t==="hex"?"Elke verkeerde onthulpoging telt direct; onthulde vakjes blijven staan.":t==="mur"?"Een nieuwe controlefout of een verkeerde beschuldiging telt als foutmoment; dezelfde invoer opnieuw controleren telt niet opnieuw.":"Controle telt één nieuw foutmoment; dezelfde verkeerde invoer opnieuw bekijken telt niet opnieuw."]);if(NOTET.includes(t))common.push(["A","aantekeningen aan/uit"]);
 if(HINTT.includes(t))common.push(["H","hint"]);
 if(["bin","star"].includes(t)){rows.push(["Naast het bord / standknoppen","Wissel de actieve stand"]);common.push(["Spatie","wissel stand"])}
 if(["bin","star","nono","kak","mur","plus"].includes(t))common.push(["C","controleer"]);
 common.push(["⌘/Ctrl Z",t==="hex"?"eigen markering ongedaan":"ongedaan"],["⇧⌘/Ctrl Z","opnieuw"]);
 common.push(["?","uitleg"],["Esc","sluiten"]);
 return{rows,keys:common}}
function showControls(){if(!S||!S.type)return;const t=S.type,m=$("#cm"),d=controlsOf(t);$("#cmt").textContent="Bediening · "+TYPES[t];
 $("#cmp").innerHTML='<div class="csec"><h3>'+(PHONE?'Tikken en slepen':'Touch en muis')+'</h3><div class="clist">'+d.rows.filter(x=>!PHONE||!/muis/i.test(x[0])).map(x=>'<div class="crow"><b>'+(PHONE?x[0].replace(/ \/ [a-z]*klik/,""):x[0])+'</b><span>'+x[1]+'</span></div>').join("")+'</div></div>'+(PHONE?'':'<div class="csec"><h3>Sneltoetsen</h3><div class="ckeys">'+d.keys.map(x=>'<span><kbd>'+x[0]+'</kbd> '+x[1]+'</span>').join("")+'</div></div>');m.hidden=false}
$("#autocross").onclick=toggleAutoCross;
$("#ctrlb").onclick=showControls;$("#cmx").onclick=()=>{$("#cm").hidden=true};
$("#cm").addEventListener("pointerdown",e=>{if(e.target===$("#cm"))$("#cm").hidden=true});

/* ---- Uitleg per puzzel ---- */
function showHelp(){const t=S.type,m=$("#hm");$("#hmt").textContent="Zo werkt "+TYPES[t];const ul=$("#hmp");ul.innerHTML="";
 if(t==="mur"&&S.murLeg){const li=document.createElement("li");li.className="mhelpleg";li.innerHTML=S.murLeg;ul.append(li)}helpOf(t).split(/(?<=[.!?])\s+/).filter(Boolean).forEach(x=>{const li=document.createElement("li");li.textContent=x;ul.append(li)});
 const tp=$("#hmtips");tp.innerHTML="";const tl=tipsOf(t);$("#hmth").hidden=!tl.length;tl.forEach(x=>{const li=document.createElement("li");li.textContent=x;tp.append(li)});m.hidden=false;requestAnimationFrame(()=>{const hc=m.querySelector(".hc");if(hc)hc.scrollTop=0})}
$("#helpb").onclick=showHelp;$("#hmx").onclick=()=>{$("#hm").hidden=true};
$("#hm").addEventListener("pointerdown",e=>{if(e.target===$("#hm"))$("#hm").hidden=true});
addEventListener("keydown",e=>{if(e.key==="Escape"){if(document.body.classList.contains("newpick")){showHome();return}$("#hm").hidden=true;$("#cm").hidden=true}});

/* Sneltoetsen: handig op desktop en op een iPad met toetsenbord. */
function closeOverlays(){clearHint();const f=$("#fin");if(f)f.hidden=true;const sd=$("#side");if(sd)sd.classList.remove("open");const ap=$("#archp");if(ap)ap.classList.remove("open");const pm=$("#pmp");if(pm)pm.classList.remove("open");$("#hm").hidden=true;$("#cm").hidden=true}
function overlayOpen(){const f=$("#fin"),h=$("#hint");return document.body.classList.contains("newpick")||!$("#hm").hidden||!$("#cm").hidden||(f&&!f.hidden)||(h&&getComputedStyle(h).display!=="none")||$("#side").classList.contains("open")||($("#archp")&&$("#archp").classList.contains("open"))||($("#pmp")&&$("#pmp").classList.contains("open"))}
addEventListener("keydown",e=>{const a=document.activeElement,tag=(a&&a.tagName)||"",typing=/INPUT|TEXTAREA|SELECT/.test(tag)||(a&&a.isContentEditable);if(typing||document.body.classList.contains("home"))return;if(e.key===" "&&a&&a.closest("button,a,summary"))return;if(document.body.classList.contains("newpick")){if(e.key==="Escape"){e.preventDefault();showHome()}return}const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&k==="z"){e.preventDefault();e.shiftKey?redo():undo();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==="Escape"){closeOverlays();return}
 /* Spatie doet precies hetzelfde als tikken naast het bord. In dialogen blijft spatie zijn normale functie houden. */
 if((e.code==="Space"||e.key===" ")&&twoMode()&&!overlayOpen()){e.preventDefault();toggleTwoMode();return}
 if(k==="h"&&$("#hintb").style.display!=="none"&&!$("#hintb").disabled){e.preventDefault();hintGo();return}
 if(k==="c"&&$("#chk").style.display!=="none"&&!$("#chk").disabled){e.preventDefault();doCheck();return}
 /* A = aantekening. P blijft bewust als stille alias werken voor wie eraan gewend is. */
 if((k==="a"||k==="p")&&NOTET.includes(S.type)&&!S.done){e.preventDefault();setPotlood(!potlood);pulseEl($("#potb"));return}
 if(e.key==="?"){e.preventDefault();showHelp();return}
 if((e.key==="Enter"||e.key===" ")&&e.target===$("#time")){e.preventDefault();$("#time").click()}
});

/* Houd aria-statussen synchroon met de bestaande visuele .on-statussen. */
const A11Y_IDS=["nf","nc1","nc2","nc3","nc4","nx","pxb","pob","mb","mz","potb","today","prac"];
function syncA11y(){A11Y_IDS.forEach(id=>{const b=$("#"+id);if(b)b.setAttribute("aria-pressed",b.classList.contains("on")?"true":"false")});document.querySelectorAll("#tabs button").forEach(b=>{if(b.classList.contains("on"))b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});const pb=$("#potb");if(pb)pb.setAttribute("aria-keyshortcuts","A");for(const id of["nf","nc1","nc2","nc3","nc4","nx","pxb","pob","mb","mz"]){const b=$("#"+id);if(b)b.setAttribute("aria-keyshortcuts","Space")}}
syncA11y();
UX.init();

/* Modale vensters: focus binnen het venster, achtergrond tijdelijk inert. */
(()=>{
 const selector='[role="dialog"][aria-modal="true"]',tabbable='button,input,select,textarea,a[href],[tabindex],[contenteditable="true"]';
 let active=null,opener=null;const inertBefore=new Map();
 const visible=e=>e.isConnected&&!e.closest('[hidden]')&&e.getClientRects().length>0;
 const items=()=>active?[...active.querySelectorAll(tabbable)].filter(e=>!e.disabled&&e.tabIndex>=0&&!e.closest('[inert]')&&visible(e)):[];
 const focusFirst=()=>{const first=items()[0];if(first)first.focus();else if(active){active.tabIndex=-1;active.focus()}};
 function sync(){
  const dialogs=[...document.querySelectorAll(selector)].filter(visible).sort((a,b)=>(parseInt(getComputedStyle(a).zIndex)||0)-(parseInt(getComputedStyle(b).zIndex)||0)),next=dialogs.at(-1)||null;
  for(const[e,value]of inertBefore)e.inert=value;inertBefore.clear();
  if(next!==active){if(!active&&next)opener=document.activeElement;active=next;
   if(!active){if(opener&&visible(opener)&&!opener.closest('[inert]'))opener.focus();opener=null}}
  if(!active)return;
  for(let branch=active;branch&&branch!==document.body;branch=branch.parentElement){
   for(const sibling of branch.parentElement.children)if(sibling!==branch){inertBefore.set(sibling,sibling.inert);sibling.inert=true}}
  if(!active.contains(document.activeElement))focusFirst();
 }
 new MutationObserver(sync).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
 document.addEventListener('focusin',()=>{if(active&&!active.contains(document.activeElement))focusFirst()});
 window.addEventListener('keydown',e=>{
  if(!active)return;
  /* Voorkom dat puzzelsneltoetsen achter een dialoog worden uitgevoerd. */
  e.stopPropagation();
  if(e.key==='Tab'){const list=items(),i=list.indexOf(document.activeElement);
   if(!list.length){e.preventDefault();focusFirst()}
   else if(e.shiftKey&&(i<=0)){e.preventDefault();list.at(-1).focus()}
   else if(!e.shiftKey&&(i<0||i===list.length-1)){e.preventDefault();list[0].focus()}}
  if(e.key==='Escape'){const close={hm:'hmx',cm:'cmx',uxDialog:'uxClose'}[active.id];
   if(close){e.preventDefault();document.getElementById(close)?.click()}}
 },true);
 sync();
})();
