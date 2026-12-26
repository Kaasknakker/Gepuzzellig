/* Momentenmotor: één plek die uit de al geladen resultaten mooie momenten en gewone zinnen maakt
   voor Home, Vandaag, Terugkijken, Puzzelaars en de persoonlijke pagina. Zie het ontwerpbord "Als het stil is".
   - Puur rekenwerk: leest niets uit Firestore en schrijft er niets naartoe. Alles komt binnen via build({rows,...}).
   - Eén keer indexeren per nieuwe rij-lijst; elke weergave wordt daarna onthouden (tabbladen wisselen rekent niets opnieuw).
   - Alle teksten zijn veilig als HTML (namen worden ge-escaped).
   Spelregels: alleen wat uit de gegevens blijkt; "allebei" = hetzelfde bord op dezelfde dag; nooit vergelijken;
   nooit afwezigheid benoemen; niets bijzonders = niets tonen; variatie via `seen` (alleen op dit apparaat bewaard). */
const PD_MOMENTS=(()=>{"use strict";
 const DAY=864e5,D=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)),S=ms=>new Date(ms).toISOString().slice(0,10);
 const add=(s,n)=>S(D(s)+n*DAY),diff=(a,b)=>Math.round((D(a)-D(b))/DAY),wd=s=>(new Date(D(s)).getUTCDay()+6)%7;
 const DAGEN=["maandag","dinsdag","woensdag","donderdag","vrijdag","zaterdag","zondag"],MAANDEN=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
 const TAL=["nul","een","twee","drie","vier","vijf","zes","zeven","acht","negen","tien","elf","twaalf"],tal=n=>TAL[n]||String(n),Hoofd=s=>s.charAt(0).toUpperCase()+s.slice(1);
 const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const hhmm=ms=>{const d=new Date(ms);return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0")},uur=ms=>new Date(ms).getHours();
 const baseOf=t=>String(t).replace(/^v~/,"").split(/[~.]/)[0];
 const isTot=n=>n===1||n===100||n===250||n===500||(n>=1000&&n%500===0),isSoort=n=>n===50||n===100||n===250||n===500||n===750||(n>=1000&&n%500===0),isGroep=n=>n===100||n===500||(n>=1000&&n%1000===0);
 const deel=h=>h<5?"nacht":h<12?"ochtend":h<18?"middag":"avond",VORM={ochtend:"’s ochtends",middag:"’s middags",avond:"’s avonds",nacht:"’s nachts"},VORMG={ochtend:"’s Ochtends",middag:"’s Middags",avond:"’s Avonds",nacht:"’s Nachts"};
 const lijst=xs=>xs.length<2?(xs[0]||""):xs.length>3?xs.slice(0,2).join(", ")+" en "+(xs.length-2)+" anderen":xs.slice(0,-1).join(", ")+" en "+xs[xs.length-1];
 /* Wanneer, kort en vriendelijk: vandaag, gisteren, dinsdag, 3 dec, 3 dec 2025. */
 const when=(day,today)=>{const n=diff(today,day);if(n===0)return"vandaag";if(n===1)return"gisteren";if(n>1&&n<7)return DAGEN[wd(day)];return+day.slice(8,10)+" "+MAANDEN[+day.slice(5,7)-1].slice(0,3)+(day.slice(0,4)===today.slice(0,4)?"":" "+day.slice(0,4))};
 const dagNaam=(day,today)=>{const n=diff(today,day);return n===0?"Vandaag":n===1?"Gisteren":Hoofd(DAGEN[wd(day)])};

 function index(rows,people,names){const pmap=new Map(people.map(p=>[p.uid,p])),seen=new Set(),all=[];
  for(const r of rows||[]){if(!r||!pmap.has(r.uid))continue;const date=String(r.puzzleDate||r.date||"").slice(0,10),type=String(r.type||"");if(!date||!type)continue;
   /* Zelfde telling als de huidige persoonlijke pagina: alleen soorten die nu in de app zitten (names = TYPES). */
   if(names&&!names[baseOf(type)])continue;const k=r.uid+"|"+date+"|"+type;if(seen.has(k))continue;seen.add(k);
   all.push({uid:r.uid,day:String(r.completedOn||date).slice(0,10),date,type,base:baseOf(type),free:type.startsWith("v~"),secs:+r.secs||0,hints:+r.hints||0,at:+r.completedAt||0})}
  all.sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:a.at-b.at);
  const by=new Map(people.map(p=>[p.uid,[]])),days=new Map();
  for(const x of all){by.get(x.uid).push(x);let d=days.get(x.day);if(!d)days.set(x.day,d=[]);d.push(x)}
  return{all,by,days,pmap}}

 /* Feiten per persoon: mijlpalen, eerste keer per soort en eigen records, in één doorloop. */
 function feiten(rows){const per=new Map(),best=new Map(),ev=[];let n=0;
  for(const x of rows){n++;if(isTot(n))ev.push({k:"tot",n,day:x.day,base:x.base});
   const c=(per.get(x.base)||0)+1;per.set(x.base,c);if(c===1&&n>1)ev.push({k:"eerste",base:x.base,day:x.day});if(isSoort(c))ev.push({k:"soort",n:c,base:x.base,day:x.day});
   if(!x.free&&x.secs>0&&!x.hints){const b=best.get(x.type);if(b&&b.c>=10&&x.secs<b.s)ev.push({k:"record",base:x.base,secs:x.secs,day:x.day});best.set(x.type,{c:(b?b.c:0)+1,s:b?Math.min(b.s,x.secs):x.secs})}}
  const first=new Map();for(const x of rows)if(!first.has(x.base))first.set(x.base,x.day);
  return{n,per,ev,first,eerste:rows.length?rows[0].day:null}}

 function build(inp){const t0=performance.now();
  const people=(inp.people||[]).filter(p=>p&&p.uid),me=inp.me,today=inp.today,names=inp.names||{},seen=inp.seen||{},groupFull=!!inp.groupFull;
  const I=index(inp.rows,people,inp.names),nm=u=>esc((I.pmap.get(u)||{}).name||"Iemand"),soort=b=>esc(names[b]||b),alone=people.length===1,
   /* Midden in een zin: op je eigen pagina "je" in plaats van je naam. */
   jij=u=>alone&&u===me?"je":nm(u);
  const memo=new Map(),keep=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)};
  const F=u=>keep("f:"+u,()=>feiten(I.by.get(u)||[])),P=u=>I.pmap.get(u)||{},full=u=>!!P(u).full;
  const zichtVanaf=u=>P(u).full?null:(P(u).since||null);
  /* Begin in de groep gezien: volledige geschiedenis, of iemand kwam erbij nadat jij al zicht had (joined ≥ since). */
  const begin=u=>full(u)||!!(P(u).joined&&P(u).since&&P(u).joined>=P(u).since);
  /* Groepsteller: alleen als het hele groepsverleden zichtbaar is, anders geen groepsmijlpalen (geen schijnzekerheid). */
  const groep=()=>keep("groep",()=>{const ev=[];let n=0,eersteSamen=null;if(!groupFull)return{ev,eersteSamen};
   for(const x of I.all){const j=P(x.uid).joined;if(j&&x.day<j)continue;n++;if(isGroep(n))ev.push({k:"groep",n,day:x.day})}
   for(const[d,rs]of I.days)if(new Set(rs.map(r=>r.uid)).size>1){eersteSamen=d;break}
   return{ev,eersteSamen}});
  const samenOp=day=>{const m=new Map();for(const x of I.days.get(day)||[])if(!x.free){let s=m.get(x.type);if(!s)m.set(x.type,s=new Set());s.add(x.uid)}
   let bestT=null,bestS=null;for(const[t,s]of m)if(s.size>1&&(!bestS||s.size>bestS.size))bestT=t,bestS=s;return bestS?{type:bestT,uids:[...bestS]}:null};
  const wie=day=>{const out=[];for(const x of I.days.get(day)||[])if(!out.includes(x.uid))out.push(x.uid);return out};
  const zin=uids=>alone?"Je hebt vandaag gepuzzeld.":uids.length===1?`${nm(uids[0])} heeft vandaag gepuzzeld.`:`${lijst(uids.map(nm))} hebben vandaag gepuzzeld.`;
  /* Gewone afstand tussen speeldagen (75e percentiel): wie elk weekend speelt, is op zaterdag niet "weer terug". */
  const gewoon=rs=>{const d=[...new Set(rs.map(x=>x.day))],g=[];for(let i=1;i<d.length;i++)g.push(diff(d[i],d[i-1]));g.sort((a,b)=>a-b);return g.length?g[Math.floor(g.length*.75)]:1};
  const recent=(key,max)=>seen[key]&&seen[key]!==today&&diff(today,seen[key])<max;
  const kies=(c,max)=>{const ok=c.filter(m=>!recent(m.key,7)),vers=ok.filter(m=>!recent("k:"+m.kind,3)),oud=ok.filter(m=>recent("k:"+m.kind,3)),out=[];
   for(const m of[...vers,...oud])if(out.length<max&&!out.some(o=>o.kind===m.kind))out.push(m);return out};
  /* Geen emoji: elk moment krijgt een icoonnaam; de schermen tekenen daar een eigen lijnicoon bij (MICON in core.js). */
  const ICOON={dagdelen:"vroeg",terug:"welkom",nieuw:"welkom",eerste:"eerste",trend:"eerste",samen:"samen",vroeg:"vroeg",laat:"laat",groep:"mijlpaal",tot:"mijlpaal",soort:"mijlpaal",record:"ster",oud:"oud"};
  const mk=(kind,subj,text,day,extra)=>Object.assign({kind,key:kind+":"+subj,icon:ICOON[kind]||"mijlpaal",text,day},extra||{});

  /* Vandaag (groepspagina): wie er was en hooguit twee dagmomenten. */
  const vandaag=()=>keep("vandaag",()=>{const who=wie(today),c=[];
   const line=who.length?zin(who):"Wie begint er vandaag?";
   for(const u of who){if(u===me)continue;const rs=I.by.get(u),i=rs.findIndex(x=>x.day===today),prev=i>0?rs[i-1].day:null,v=zichtVanaf(u);
    if(prev&&diff(today,prev)>=7&&diff(today,prev)>2*gewoon(rs.slice(Math.max(0,i-21),i))&&(!v||diff(today,v)>=7))c.push(mk("terug",u,`${nm(u)} is er weer bij.`,today));
    else if(!prev&&begin(u))c.push(mk("nieuw",u,`${nm(u)} puzzelt voor het eerst mee.`,today))}
   for(const u of who)if(full(u))for(const e of F(u).ev)if(e.k==="eerste"&&e.day===today)c.push(mk("eerste",u+"."+e.base,`${nm(u)} speelde vandaag voor het eerst ${soort(e.base)}.`,today));
   const sm=samenOp(today);if(sm){const u=sm.uids,T=soort(baseOf(sm.type));c.push(mk("samen",u.slice().sort().join("+"),u.length===2?`${nm(u[0])} en ${nm(u[1])} maakten allebei de ${T} van vandaag.`:u.length===3?`${lijst(u.map(nm))} maakten alle drie de ${T} van vandaag.`:`${Hoofd(tal(u.length))} puzzelaars maakten de ${T} van vandaag.`,today))}
   for(const u of who){const rs=(I.days.get(today)||[]).filter(x=>x.uid===u&&x.at>0);if(!rs.length)continue;const a=rs[0].at,z=rs[rs.length-1].at;
    if(uur(a)>=4&&uur(a)<8)c.push(mk("vroeg",u,`${nm(u)} was er vroeg bij: de eerste puzzel was om ${hhmm(a)} klaar.`,today));
    else if(uur(z)>=23)c.push(mk("laat",u,`${nm(u)} puzzelde nog laat: om ${hhmm(z)} was er nog een puzzel klaar.`,today))}
   return{who,line,moments:kies(c,2)}});

  /* Home: alleen wie er vandaag was; een groepsmijlpaal mag op de dag zelf ook hier. */
  const home=()=>keep("home",()=>{const who=wie(today),g=groep().ev.find(e=>e.day===today);
   return{who,line:who.length?zin(who):"Vandaag is er nog niet gepuzzeld.",moment:g?mk("groep",g.n,`Vandaag losten jullie samen de ${num(g.n)}e puzzel op.`,today):null}});

  /* Terugkijken: het verhaal van een week (offset 0 = deze week), weekmomenten en uit de oude doos. */
  const week=(off=0)=>keep("w:"+off,()=>{const start=add(today,-wd(today)+7*off),dagen=[];for(let i=0;i<7;i++){const d=add(start,i);if(d<=today)dagen.push(d)}
   const telt=dagen.map(d=>(I.days.get(d)||[]).length),gespeeld=dagen.filter((d,i)=>telt[i]>0),nu=off===0,lines=[];
   if(!gespeeld.length)lines.push(nu&&wd(today)<=1?"De week is net begonnen.":nu?"Deze week werd er nog niet gepuzzeld.":"Deze week werd er niet gepuzzeld.");
   else if(gespeeld.length<=2){lines.push(nu&&wd(today)<4?"De week is begonnen.":"Een rustige puzzelweek.");if(gespeeld.length===1){const d=gespeeld[0];const w=wie(d);lines.push(`${dagNaam(d,today)} puzzelde${w.length>1?"n":""} ${lijst(w.map(jij))}.`)}else lines.push(`${dagNaam(gespeeld[0],today)} en ${dagNaam(gespeeld[1],today).toLowerCase()} werd er gepuzzeld.`)}
   else{lines.push(gespeeld.length===7?"Elke dag werd er gepuzzeld.":`Op ${tal(gespeeld.length)} dagen werd er gepuzzeld.`);const mx=Math.max(...telt),i=telt.indexOf(mx);if(telt.filter(x=>x===mx).length===1&&mx>1)lines.push(`Op ${DAGEN[wd(dagen[i])]} werd er het meest gepuzzeld.`)}
   const c=[];for(const e of groep().ev)if(dagen.includes(e.day))c.push(mk("groep",e.n,`${dagNaam(e.day,today)} losten jullie samen de ${num(e.n)}e puzzel op.`,e.day));
   for(const p of people){const rs=I.by.get(p.uid);if(begin(p.uid)&&rs.length&&dagen.includes(rs[0].day))c.push(mk("nieuw",p.uid,`${dagNaam(rs[0].day,today)} puzzelde ${jij(p.uid)} voor het eerst mee.`,rs[0].day));
    if(full(p.uid))for(const e of F(p.uid).ev)if(e.k==="eerste"&&dagen.includes(e.day))c.push(mk("eerste",p.uid+"."+e.base,`${dagNaam(e.day,today)} speelde ${jij(p.uid)} voor het eerst ${soort(e.base)}.`,e.day))}
   let sb=null;for(const d of dagen){const sm=samenOp(d);if(sm&&(!sb||sm.uids.length>=sb.sm.uids.length))sb={sm,d}}
   if(sb){const u=sb.sm.uids,T=soort(baseOf(sb.sm.type)),dn=dagNaam(sb.d,today);c.push(mk("samen",u.slice().sort().join("+"),u.length===2?`${dn} maakten ${nm(u[0])} en ${nm(u[1])} allebei de ${T}.`:u.length===3?`${dn} maakten ${lijst(u.map(nm))} alle drie de ${T}.`:`${dn} maakten ${tal(u.length)} puzzelaars de ${T}.`,sb.d))}
   /* Wat vandaag gebeurde staat op Vandaag; Terugkijken neemt het pas morgen over (elk moment één plek). */
   const moments=[];for(const m of c)if(m.day!==today&&moments.length<2&&!moments.some(o=>o.kind===m.kind))moments.push(m);
   return{start,end:add(start,6),days:dagen.map((d,i)=>({day:d,count:telt[i]})),lines,moments,oud:oudeDoos(dagen)}});
  const oudeDoos=dagen=>{for(const[j,woord]of[[1,"Een jaar"],[2,"Twee jaar"],[3,"Drie jaar"]])for(const d of dagen.slice().reverse()){const t=(+d.slice(0,4)-j)+d.slice(4);
    const g=groep();if(g.eersteSamen===t)return mk("oud","samen."+t,`${woord} geleden puzzelden jullie voor het eerst op dezelfde dag.`,t);
    const ge=g.ev.find(e=>e.day===t);if(ge)return mk("oud","groep."+t,`${woord} geleden losten jullie samen de ${num(ge.n)}e puzzel op.`,t);
    for(const p of people)if(full(p.uid)){const e=F(p.uid).ev.find(e=>e.k==="eerste"&&e.day===t);if(e)return mk("oud",p.uid+"."+t,`${woord} geleden speelde ${nm(p.uid)} voor het eerst ${soort(e.base)}.`,t)}}
   return null};

  /* Het dagdeel waarin iemand het meest puzzelt (minstens tien keer met tijdstip, minstens de helft in dat dagdeel), anders null. */
  const hoofdDeel=w=>{const tijd=w.filter(x=>x.at>0),cnt={};for(const x of tijd)cnt[deel(uur(x.at))]=(cnt[deel(uur(x.at))]||0)+1;const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];return tijd.length>=10&&top&&top[1]/tijd.length>=.5?top[0]:null};
  const venster=u=>{const ms=today.slice(0,8)+"01",rs=I.by.get(u)||[];let w=rs.filter(x=>x.day<ms&&x.day>=add(ms,-90));if(w.length<15)w=rs.filter(x=>x.day<ms&&x.day>=add(ms,-365));return w};
  /* Puzzelaars, blok Samen: wat de groep samen kenmerkt, zonder iemand te vergelijken. Getallen zijn een ondergrens ("al ruim"),
     want van anderen is alleen de groepsactiviteit zichtbaar sinds jullie allebei lid zijn. */
  const samen=()=>keep("samen",()=>{const out=[],pair=new Map();
   for(const rs of I.days.values()){const m=new Map();for(const x of rs)if(!x.free){let st=m.get(x.type);if(!st)m.set(x.type,st=new Set());st.add(x.uid)}
    for(const st of m.values()){const u=[...st].sort();for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++){const k=u[i]+"+"+u[j];pair.set(k,(pair.get(k)||0)+1)}}}
   const best=[...pair.entries()].sort((a,b)=>b[1]-a[1])[0];
   if(best&&best[1]>=10){const[a,b]=best[0].split("+"),n=best[1],r=n<100?Math.floor(n/10)*10:n<1000?Math.floor(n/50)*50:Math.floor(n/100)*100;
    out.push(mk("samen",best[0],`${nm(a)} en ${nm(b)} maakten al ${r<n?"ruim ":""}${num(r)} keer dezelfde puzzel.`,today,{sub:"op dezelfde dag, ieder op zijn eigen moment"}))}
   const dd=people.map(p=>({u:p.uid,d:hoofdDeel(venster(p.uid))})).filter(x=>x.d),ORDE=["ochtend","middag","avond","nacht"];
   if(people.length<=4&&dd.length>=2&&new Set(dd.map(x=>x.d)).size>=2){dd.sort((a,b)=>ORDE.indexOf(a.d)-ORDE.indexOf(b.d));out.push(mk("dagdelen",dd.map(x=>x.u).join("+"),`Samen dekken jullie de dag: ${lijst(dd.map(x=>`${nm(x.u)} ${VORM[x.d]}`))}.`,today))}
   return out});
  /* Jaaroverzicht: over ontdekkingen, niet over prestaties (geen snelste tijden, geen reeksen). Alleen bij minstens tien speeldagen in dat jaar.
     Geeft dia's terug: {kind, kop, groot, tekst, base?, hist?, uids?}. Zelfde rijen als de persoonlijke pagina, dus dezelfde aantallen. */
  const jaar=(y,opt)=>keep("j:"+y,()=>{const ys=String(y),start=ys+"-01-01",rs=(I.by.get(me)||[]).filter(x=>x.day.slice(0,4)===ys),dagen=new Set(rs.map(x=>x.day));
   if(dagen.size<10)return null;const f=F(me),per=new Map();for(const x of rs)per.set(x.base,(per.get(x.base)||0)+1);
   const fav=[...per.entries()].sort((a,b)=>b[1]-a[1])[0],datum=d=>`${+d.slice(8,10)} ${MAANDEN[+d.slice(5,7)-1]}`,slides=[];
   slides.push({kind:"intro",kop:`${nm(me)}, dit was`,groot:`jouw ${ys} in Gepuzzellig`,tekst:"Een terugblik op wat je speelde, wanneer en met wie."});
   slides.push({kind:"dagen",kop:"Je puzzelde dit jaar op",groot:`${num(dagen.size)} dagen`,tekst:`Samen goed voor <b>${num(rs.length)} puzzels</b>.`});
   slides.push({kind:"favoriet",base:fav[0],kop:f.first.get(fav[0])<start?"Je oude vertrouwde":"Je favoriet",groot:soort(fav[0]),tekst:`Die speelde je het vaakst: ${num(fav[1])} keer.`});
   const evY=f.ev.filter(e=>e.day.slice(0,4)===ys),tot=evY.filter(e=>e.k==="tot"&&e.n>1).pop(),so=evY.filter(e=>e.k==="soort").sort((a,b)=>b.n-a.n)[0];
   if(tot)slides.push({kind:"moment",kop:"Een mooi moment",groot:`Je ${num(tot.n)}e puzzel`,tekst:`op <b>${datum(tot.day)}</b>. Het was een ${soort(tot.base)}.`});
   else if(so)slides.push({kind:"moment",kop:"Een mooi moment",groot:`Je ${num(so.n)}e ${soort(so.base)}`,tekst:`op <b>${datum(so.day)}</b>.`});
   const nw=[...per.entries()].filter(([b])=>f.first.get(b)>=start&&b!==fav[0]).sort((a,b)=>b[1]-a[1])[0];
   if(nw)slides.push({kind:"nieuw",base:nw[0],kop:"Iets nieuws",groot:soort(nw[0]),tekst:`speelde je op ${datum(f.first.get(nw[0]))} voor het eerst. Dit jaar werden het er ${num(nw[1])}.`});
   const tijd=rs.filter(x=>x.at>0);if(tijd.length>=10){const hist=Array(24).fill(0);for(const x of tijd)hist[uur(x.at)]++;const piek=hist.indexOf(Math.max(...hist)),wdc=Array(7).fill(0);for(const d of dagen)wdc[wd(d)]++;const dl=hoofdDeel(rs);
    slides.push({kind:"ritme",kop:"Je ritme",groot:dl?VORMG[dl]:"Verspreid over de dag",hist,tekst:`Meestal rond <b>${piek} uur</b>, het vaakst op <b>${DAGEN[wdc.indexOf(Math.max(...wdc))]}</b>.`})}
   const anderen=people.filter(p=>p.uid!==me);if(anderen.length){const sd=[...dagen].filter(d=>(I.days.get(d)||[]).some(x=>x.uid!==me)).length;
    if(sd>=5){const pair=new Map();for(const d of dagen){const m=new Map();for(const x of I.days.get(d)||[])if(!x.free){let st=m.get(x.type);if(!st)m.set(x.type,st=new Set());st.add(x.uid)}for(const st of m.values())if(st.has(me))for(const u of st)if(u!==me)pair.set(u,(pair.get(u)||0)+1)}
     /* Van anderen is alleen de groepsactiviteit zichtbaar sinds jullie allebei lid zijn: begon dat na 1 januari, dan is het getal een ondergrens. */
     const bp=[...pair.entries()].sort((a,b)=>b[1]-a[1])[0],minst=anderen.some(p=>zichtVanaf(p.uid)&&zichtVanaf(p.uid)>start&&!begin(p.uid));
     slides.push({kind:"samen",kop:opt&&opt.groupName?`Samen met ${esc(opt.groupName)}`:"Samen",uids:[me,...anderen.map(p=>p.uid)].slice(0,6),groot:`${minst?"minstens ":""}${num(sd)} dagen`,tekst:`puzzelden jullie op dezelfde dag.${bp&&bp[1]>=5?` Met ${nm(bp[0])} deed je ${minst?"minstens ":""}<b>${num(bp[1])} keer</b> dezelfde puzzel.`:""}`})}}
   slides[slides.length-1].tekst+=` Op naar ${y+1}!`;return{year:y,slides}});
  /* Puzzelaars: één vaste karakterzin (berekend tot het begin van de maand, dus een hele maand gelijk) en één wisselend moment. */
  const karakter=u=>keep("c:"+u,()=>{const rs=I.by.get(u)||[],f=F(u);if(!rs.length)return null;
   const bases=b=>[...b.entries()].sort((a,c)=>c[1]-a[1]);
   if(begin(u)&&(f.n<20||diff(today,f.eerste)<30)){const s=bases(f.per).slice(0,2).map(e=>soort(e[0]));return`Is net begonnen en speelde al ${s.join(" en ")}.`}
   const ms=today.slice(0,8)+"01";let w=rs.filter(x=>x.day<ms&&x.day>=add(ms,-90));if(w.length<15)w=rs.filter(x=>x.day<ms&&x.day>=add(ms,-365));if(w.length<15){if(!full(u))return null;w=rs}
   const tijd=w.filter(x=>x.at>0),top=hoofdDeel(w);
   let wieZin="Een puzzelaar";const dagSet=new Set(w.map(x=>x.day)),span=Math.max(1,diff(w[w.length-1].day,w[0].day)+1),wk=[...dagSet].filter(d=>wd(d)>=5).length;
   if(dagSet.size>=6&&wk/dagSet.size>=.6)wieZin="Een weekendpuzzelaar";
   else if(top){const h=tijd.map(x=>uur(x.at)).sort((a,b)=>a-b)[tijd.length>>1];wieZin={ochtend:h<9?"Een vroege vogel":"Een ochtendpuzzelaar",middag:"Een middagpuzzelaar",avond:"Een avondpuzzelaar",nacht:"Een nachtuil"}[top]}
   else if(dagSet.size/span>=.7)wieZin="Een dagelijkse puzzelaar";
   const per=new Map();for(const x of w)per.set(x.base,(per.get(x.base)||0)+1);const b=bases(per),tot=w.length;
   let wat="die van afwisseling houdt";const nr2=b[1]?b[1][1]:0,nr3=b[2]?b[2][1]:0;
   if(b[0][1]/tot>=.45&&b[0][1]>=2*nr2)wat=`met ${soort(b[0][0])} als vaste favoriet`;else if(nr2&&(b[0][1]+nr2)/tot>=.6&&nr2/tot>=.2&&nr3<.6*nr2)wat=`die graag ${soort(b[0][0])} en ${soort(b[1][0])} speelt`;else if(b.filter(e=>e[1]/tot>=.08).length>=5)wat="die graag alles een keer probeert";
   return`${wieZin} ${wat}.`});
  const trend=u=>{const v=zichtVanaf(u);if(v&&diff(today,v)<120)return null;const rs=I.by.get(u)||[],a=new Map(),b=new Map();let na=0,nb=0;
   for(const x of rs){const n=diff(today,x.day);if(n<0)continue;if(n<30){a.set(x.base,(a.get(x.base)||0)+1);na++}else if(n<120){b.set(x.base,(b.get(x.base)||0)+1);nb++}}
   if(na<5||nb<10)return null;let best=null;for(const[k,c]of a){const sa=c/na,sb=(b.get(k)||0)/nb;if(c>=5&&sa>=2*sb+.1&&(!best||sa-sb>best.d))best={k,d:sa-sb}}return best?best.k:null};
  const persoon=u=>keep("p:"+u,()=>{const ev=full(u)?F(u).ev.filter(e=>e.k!=="record"&&e.day!==today&&diff(today,e.day)<=365).slice().reverse():[],tr=trend(u);
   const tekst=e=>e.k==="tot"?(e.n===1?"Eerste puzzel opgelost":`${num(e.n)} puzzels opgelost`):e.k==="soort"?`${num(e.n)} keer ${soort(e.base)} gespeeld`:`Voor het eerst ${soort(e.base)} gespeeld`;
   let m=null;if(ev[0]&&diff(today,ev[0].day)<=14)m=mk(ev[0].k,u+"."+ev[0].day,tekst(ev[0]),ev[0].day);
   else if(tr)m=mk("trend",u+"."+tr,`Speelt deze maand vaker ${soort(tr)}`,today);else if(ev[0])m=mk(ev[0].k,u+"."+ev[0].day,tekst(ev[0]),ev[0].day);
   return{character:karakter(u),moment:m}});

  /* Persoonlijke pagina: jouw verhaal, je mooie momenten en hooguit één uitnodiging (alleen met een aanleiding). */
  const mijn=()=>keep("mijn",()=>{const rs=I.by.get(me)||[],f=F(me),story=[];
   if(!rs.length)return{story:["Tijd voor je eerste puzzel."],moments:[],invite:null};
   if(f.n<20||diff(today,f.eerste)<30){const d=f.eerste;story.push(`Je bent op ${+d.slice(8,10)} ${MAANDEN[+d.slice(5,7)-1]} begonnen en speelde ${f.n===1?"je eerste puzzel":"al "+f.n+" puzzels"}.`)}
   else{story.push(`Je speelde inmiddels <b>${num(f.n)} puzzels</b>, sinds ${MAANDEN[+f.eerste.slice(5,7)-1]} ${f.eerste.slice(0,4)}.`);
    const b=[...f.per.entries()].sort((a,c)=>c[1]-a[1])[0];if(b&&b[1]/f.n>=.3)story.push(`${soort(b[0])} is je ${diff(today,f.first.get(b[0]))>180?"oude vertrouwde ":""}favoriet.`);
    const tijd=rs.filter(x=>x.at>0&&diff(today,x.day)<90),cnt={};for(const x of tijd)cnt[deel(uur(x.at))]=(cnt[deel(uur(x.at))]||0)+1;const top=Object.entries(cnt).sort((a,c)=>c[1]-a[1])[0];
    if(tijd.length>=10&&top&&top[1]/tijd.length>=.45)story.push(`Je puzzelt het liefst ’s ${top[0]}s.`)}
   const T={tot:e=>e.n===1?"Je eerste puzzel.":`Je <b>${num(e.n)}e puzzel</b>.`,soort:e=>`Je <b>${num(e.n)}e ${soort(e.base)}</b>.`,eerste:e=>`Je eerste ${soort(e.base)}.`,record:e=>`Je snelste ${soort(e.base)} tot nu toe.`};
   let moments=f.ev.filter(e=>diff(today,e.day)<=60).slice().reverse().map(e=>mk(e.k,me+"."+e.day+"."+(e.base||e.n),T[e.k](e),e.day,e.secs?{secs:e.secs}:null));
   for(let i=0;i<7;i++){const d=add(today,-i),t=(+d.slice(0,4)-1)+d.slice(4),e=f.ev.find(e=>e.k==="eerste"&&e.day===t);if(e){moments.push(mk("oud",me+"."+t,`Een jaar geleden speelde je je eerste ${soort(e.base)}.`,t));break}}
   moments=moments.slice(0,4);if(!moments.length){const e=f.ev.find(e=>e.k==="tot"&&e.n===1);if(e)moments.push(mk("tot",me+".1",T.tot(e),e.day))}
   return{story,moments,invite:uitnodiging(f)}});
  const uitnodiging=f=>{const last=new Map();for(const x of I.by.get(me)||[])last.set(x.base,x.day);const ok=inp.bases?new Set(inp.bases):null;
   const cand=[...f.per.entries()].filter(([b,c])=>c>=10&&(!ok||ok.has(b))&&diff(today,last.get(b))>=30&&!(seen["nee:"+b]&&diff(today,seen["nee:"+b])<60)).sort((a,c)=>c[1]-a[1]).map(e=>e[0]);
   const vorig=Object.keys(seen).find(k=>k.startsWith("uitnodiging:")&&recent(k,7));if(vorig)return cand.includes(vorig.slice(12))?vorig.slice(12):null;
   return cand.find(b=>seen["uitnodiging:"+b]===today)||cand[0]||null};

  const api={today:vandaag,home,week,person:persoon,together:samen,mine:mijn,year:jaar,when:d=>when(d,today)};
  api.ms=Math.round((performance.now()-t0)*10)/10;return api}

 /* Wat al getoond is: alleen op dit apparaat (localStorage), nooit in Firestore. Ouder dan 90 dagen wordt opgeruimd. */
 const SEEN_KEY="pdmomenten";
 const remember=(seen,moments,today)=>{const out={};for(const[k,v]of Object.entries(seen||{}))if(diff(today,v)<90)out[k]=v;for(const m of moments||[])if(m){out[m.key]=today;if(m.kind)out["k:"+m.kind]=today}return out};
 const loadSeen=()=>{try{return JSON.parse(localStorage.getItem(SEEN_KEY)||"{}")||{}}catch(e){return{}}};
 const saveSeen=s=>{try{localStorage.setItem(SEEN_KEY,JSON.stringify(s))}catch(e){/* opslag vol of uit: dan alleen minder variatie */}};

 /* Onthoud de laatste uitkomst per rij-lijst: zolang er geen nieuwe resultaten binnenkomen, wordt er niet opnieuw geïndexeerd. */
 let cache=null;
 const get=inp=>{const k=[inp.today,inp.me,!!inp.groupFull,JSON.stringify(inp.people||[]),JSON.stringify(inp.seen||{})].join("|");
  if(cache&&cache.rows===inp.rows&&cache.len===(inp.rows||[]).length&&cache.k===k)return cache.api;
  const api=build(inp);cache={rows:inp.rows,len:(inp.rows||[]).length,k,api};
  if(typeof PDPERF!=="undefined"&&PDPERF)PDPERF.note("Momenten berekend",api.ms+" ms, "+(inp.rows||[]).length+" regels");return api};
 const decline=(seen,base,today)=>Object.assign({},seen,{["nee:"+base]:today});
 return{build,get,remember,decline,loadSeen,saveSeen,when,add,diff}})();
if(typeof window!=="undefined")window.PD_MOMENTS=PD_MOMENTS;
