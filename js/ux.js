/* Gerichte gebruiksverbeteringen; puzzelregels en opgeslagen bordvormen blijven gelijk. */
const UX={
 saves:new Map(),lastBoard:'',focusIndex:0,
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 dialog(title,build){
  let cover=document.getElementById('uxDialog');if(!cover){cover=document.createElement('div');cover.id='uxDialog';cover.className='uxcover';cover.hidden=true;cover.setAttribute('role','dialog');cover.setAttribute('aria-modal','true');cover.setAttribute('aria-labelledby','uxTitle');document.body.append(cover)}
  cover.replaceChildren();const card=document.createElement('div');card.className='uxsheet v-pagina v-los v-k';const head=document.createElement('div');head.className='v-bkop uxhead';const h=document.createElement('h2');h.className='v-kop';h.id='uxTitle';h.textContent=title;const close=document.createElement('button');close.id='uxClose';close.type='button';close.className='v-link';close.textContent='Sluiten';close.onclick=()=>cover.hidden=true;head.append(h,close);const body=document.createElement('div');body.className='v-kol uxbody';card.append(head,body);build(body,()=>cover.hidden=true);cover.append(card);cover.hidden=false;cover.onpointerdown=e=>{if(e.target===cover)cover.hidden=true};if(document.body.classList.contains('phone'))this.swipeClose(card,()=>cover.hidden=true);return cover;
 },
 /* Telefoon: het grijze balkje belooft vegen, dus naar beneden vegen sluit het menu. Alleen als de inhoud bovenaan staat, anders scrollt hij gewoon. */
 swipeClose(card,close){let y0=null,dy=0;const st=card.style;
  card.addEventListener('touchstart',e=>{y0=card.scrollTop<=0&&e.touches.length===1?e.touches[0].clientY:null;dy=0},{passive:true});
  card.addEventListener('touchmove',e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);if(!dy)return;e.preventDefault();st.animation='none';st.transition='none';st.transform=`translateY(${dy}px)`},{passive:false});
  card.addEventListener('touchend',()=>{if(y0===null)return;y0=null;st.transition='transform .2s cubic-bezier(.2,.8,.2,1)';if(dy>90){st.transform='translateY(100%)';setTimeout(close,190)}else st.transform=''});
 },
 text(parent,text,tag='p'){const el=document.createElement(tag);el.textContent=text;if(tag==='p')el.className='v-zacht';if(tag==='h3')el.className='v-naam';parent.append(el);return el},
 knop(parent,text,klik,rustig){const b=document.createElement('button');b.type='button';b.className='v-knop'+(rustig?' rustig':'');b.textContent=text;b.onclick=()=>klik(b);parent.append(b);return b},
 storage(k,patch){const old=this.saves.get(k)||{};if(patch.at&&old.at&&patch.at<old.at)return;this.saves.set(k,{...old,...patch});this.paintStorage()},
 saveInfo(){
  const k=S&&S.p?progKey(S.type,S.practice,S.date,S.sf):'',state=this.saves.get(k)||(k?undefined:[...this.saves.values()].find(v=>v.local===false||v.remote==='failed')),exists=k&&progAll()[k];
  const text=!exists&&!state?'Je voortgang wordt tijdens het puzzelen automatisch bewaard.':state&&state.local===false?'Bewaren op dit apparaat lukt niet. Houd deze pagina open en probeer opnieuw.':state&&state.remote==='saving'?'Op dit apparaat bewaard · synchroniseren…':state&&state.remote==='failed'?'Op dit apparaat bewaard · nog niet gedeeld.':state&&state.remote==='saved'?'Op dit apparaat bewaard en gesynchroniseerd.':PHONE?'Op dit apparaat bewaard · telefoonvoortgang blijft op dit apparaat.':'Op dit apparaat bewaard.';
  return{text,warning:!!(state&&(state.local===false||state.remote==='failed'))};
 },
 /* De opslagstatus staat alleen nog in het menu. Gaat er iets mis, dan verschijnt er een klein icoon naast het menu (of rechtsboven op Home); een tik erop opent een venstertje met uitleg en "Opnieuw proberen". */
 paintStorage(){
  const{text,warning}=this.saveInfo();
  document.querySelectorAll('[data-save-status]').forEach(el=>{el.hidden=!el.closest('#more');const span=el.querySelector('span');if(span.textContent!==text)span.textContent=text;const retry=el.querySelector('button');retry.hidden=!warning;retry.onclick=()=>{persist(true);pullCloudProgress(true)}});
  this.placeSaveIcon(warning);
 },
 placeSaveIcon(warning){
  const b=this.saveBtn,pop=document.getElementById('savePop');if(!b)return;
   const home=document.body.classList.contains('home'),anchor=home?document.querySelector('#home [data-save-anchor]'):document.getElementById('tbMore');
  /* In de puzzelkop houdt het icoon zijn plek ook zonder probleem (onzichtbaar), zodat de tijd en de rest van de balk niet verschuiven. */
  if(!warning){if(pop)pop.hidden=true;if(home||!anchor){b.hidden=true;return}b.hidden=false;b.classList.add('idle');if(b.nextElementSibling!==anchor)anchor.before(b);return}
  b.classList.remove('idle');
  if(anchor&&b.nextElementSibling!==anchor)anchor.before(b);
  b.hidden=!anchor;if(pop&&!pop.hidden)this.fillSavePop();
 },
 fillSavePop(){
  const pop=document.getElementById('savePop'),b=this.saveBtn;if(!pop||!b)return;
  pop.querySelector('p').textContent=this.saveInfo().text;const r=b.getBoundingClientRect();pop.style.top=Math.round(r.bottom+6)+'px';
 },
 savePop(){
  let pop=document.getElementById('savePop');if(pop&&!pop.hidden){pop.hidden=true;return}
  if(!pop){pop=document.createElement('div');pop.id='savePop';pop.className='savepop v-pagina v-los v-k';pop.setAttribute('role','status');pop.innerHTML='<p></p><button class="v-knop rustig" type="button">Opnieuw proberen</button>';document.body.append(pop);pop.querySelector('button').onclick=()=>{persist(true);pullCloudProgress(true);pop.hidden=true};document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!e.target.closest('#savePop,#saveWarn'))pop.hidden=true},true)}
  pop.hidden=false;this.fillSavePop();
 },
 storageMarkup(){return '<div class="v-klein uxsave" data-save-status role="status" aria-live="polite"><span></span><button class="v-link" type="button" hidden>Opnieuw proberen</button></div>'},
 randomSettings(not){
  let prefs;try{prefs=JSON.parse(lsGet('pdrandom')||'{}')}catch{prefs={}}
  this.dialog('Willekeurig puzzelen',(card,close)=>{
   let level=prefs.level==='all'?'all':'current';
   card.innerHTML=`<p class="v-zacht">Je krijgt steeds een andere soort. Je keuze blijft op dit apparaat bewaard.</p>${V.keuze('Niveau','data-level',[['current','Jouw niveaus'],['all','Elk niveau']],level)}`
    +V.lijst(Object.keys(TYPES).map(t=>`<label class="v-rij v-schakel">${V.puzzel(t,true)}<b class="v-naam v-rt">${TYPES[t]}</b><input type="checkbox" role="switch" value="${t}"${!prefs.types||prefs.types.includes(t)?' checked':''}></label>`));
   card.querySelectorAll('[data-level]').forEach((b,i,alle)=>b.onclick=()=>{level=b.dataset.level;alle.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
   const error=this.text(card,'');error.setAttribute('role','status');error.className='v-fout';
   this.knop(card,'Start',()=>{const types=[...card.querySelectorAll('input:checked')].map(c=>c.value);if(!types.length){error.textContent='Kies minstens één puzzel.';return}lsSet('pdrandom',JSON.stringify({level,types}));close();startRandomFree(not||'')});
  });
 },
 chooseRandom(not){let prefs;try{prefs=JSON.parse(lsGet('pdrandom')||'{}')}catch{prefs={}}const valid=(prefs.types||Object.keys(TYPES)).filter(t=>TYPES[t]),others=valid.filter(t=>t!==not),types=others.length?others:valid.length?valid:Object.keys(TYPES),t=types[Math.floor(Math.random()*types.length)],l=prefs.level==='all'?rndLevel(t):lvOf(t);return{t,l,nv:t==='nono'?nonoVariant:'classic'}},
 board(){
  if(!S||!S.p)return;this.paintStorage();
  const key=S.id+':'+S.type,fresh=key!==this.lastBoard;if(fresh)this.focusIndex=0;
  const nodes=S.type==='hex'?[...document.querySelectorAll('#hexsvg g[data-i]')]:S.type==='mur'?S.mcells||[]:S.cells||[];
  if(['nono','plus'].includes(S.type))document.querySelectorAll('#grid [data-ln]').forEach(el=>{el.tabIndex=0;el.setAttribute('role','button');el.dataset.uxClue=el.dataset.ln;el.setAttribute('aria-label',(el.dataset.ln.startsWith('r')?'Rij ':'Kolom ')+(+el.dataset.ln.slice(1)+1)+': '+el.textContent+', eigen markering wijzigen')});if(S.type==='hex')document.querySelectorAll('#hexsvg g[data-l]').forEach(el=>{el.tabIndex=0;el.setAttribute('role','button');el.dataset.uxLine=el.dataset.l;el.setAttribute('aria-label','Lijnaanwijzing '+(+el.dataset.l+1)+', eigen markering wijzigen')});const width=S.p.W||S.p.N||1;nodes.forEach((el,i)=>{if(!el)return;el.setAttribute('role','button');el.tabIndex=i===Math.min(this.focusIndex,nodes.length-1)?0:-1;el.dataset.uxCell=i;let value=S.type==='hex'?(S.hx.rev.has(i)?'onthuld':'dicht'):S.type==='mur'?(S.cur[i]>=0?S.p.ppl[S.cur[i]]:S.cur[i]===-2?'kruis':'leeg'):(S.type==='bin'?S.cur[i]<0?'leeg':S.cur[i]===0?'kruis':'cirkel':S.type==='star'?S.cur[i]===2?'ster':S.cur[i]===1?'kruis':'leeg':S.type==='plus'?S.cur[i]===1?'omcirkeld':S.cur[i]===2?'weggestreept':'open':String((S.cur&&S.cur[i])??''));el.setAttribute('aria-label',(S.type==='hex'?'Vak '+(i+1):'Rij '+(Math.floor(i/width)+1)+', kolom '+(i%width+1))+': '+value+(noteVal(i)?', potloodnotitie'+(S.type==='mur'?': '+S.p.ppl.filter((name,j)=>noteVal(i)&(1<<j)).join(', '):''):''));});
  if(fresh)this.lastBoard=key;
 },
 home(){this.paintStorage()},
 init(){
  const menu=document.getElementById('more');if(menu)menu.insertAdjacentHTML('beforeend',this.storageMarkup()+'<p class="v-klein">Telefoonpuzzels blijven op dit apparaat. Groot-schermpuzzels worden tussen grote schermen gedeeld zodra je online bent. Opgeloste resultaten worden wel gedeeld.</p>');
  const so=document.getElementById('pshowonline');if(so){so.checked=showOnlineOn();so.onchange=()=>{lsSet('pdshowonline',so.checked?'1':'0');if(so.checked)pingOnline(true);else clearOnline(true)}}
  const sb=document.createElement('button');sb.type='button';sb.id='saveWarn';sb.className='savewarn';sb.hidden=true;sb.title='Opslag';sb.setAttribute('aria-label','Opslag: aandacht nodig');sb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.2v.3"/></svg>';sb.onclick=e=>{e.stopPropagation();this.savePop()};this.saveBtn=sb;
  document.addEventListener('pointerup',e=>{if(!e.target.closest('#grid,#hexsvg,#mgrid,#mpal,#mclues'))return;requestAnimationFrame(()=>{if(!document.body.classList.contains('home'))this.board()})});
  window.addEventListener('online',()=>{persist(true);pullCloudProgress(true)});

  document.addEventListener('keydown',e=>{const palette=e.target.closest('#mpal [data-s]'),line=e.target.closest('[data-ux-line]'),clue=e.target.closest('[data-ux-clue]');if((palette||line||clue)&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();if(line)hexClue('l'+line.dataset.uxLine);else if(clue){S.type==='nono'?nonoLine(clue.dataset.uxClue):plusLine(clue.dataset.uxClue);this.board()}else{const rect=palette.getBoundingClientRect();palette.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'mouse',pointerId:99,clientX:rect.x+rect.width/2,clientY:rect.y+rect.height/2,button:0,buttons:1}))}return}const target=e.target.closest('[data-ux-cell]');if(!target||!S||S.done)return;const i=+target.dataset.uxCell,nodes=S.type==='hex'?[...document.querySelectorAll('#hexsvg g[data-i]')]:S.type==='mur'?S.mcells:S.cells,w=S.p.W||S.p.N||1;let to=i;
   if(e.key==='ArrowRight')to=Math.min(nodes.length-1,i+1);else if(e.key==='ArrowLeft')to=Math.max(0,i-1);else if(e.key==='ArrowDown')to=Math.min(nodes.length-1,i+w);else if(e.key==='ArrowUp')to=Math.max(0,i-w);else if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();this.focusIndex=i;
    if(S.type==='mur'){const old=S.mxm;if(e.shiftKey)S.mxm=!old;murTap(i);S.mxm=old;paintMur()}else if(S.type==='hex')hexTap(i,e.shiftKey?(hexMode==='b'?'z':'b'):hexMode);else{const rect=target.getBoundingClientRect(),opts={bubbles:true,cancelable:true,pointerType:'mouse',pointerId:99,clientX:rect.x+rect.width/2,clientY:rect.y+rect.height/2,button:e.shiftKey?2:0,buttons:1};opts.buttons=opts.button===2?2:1;const down=new PointerEvent('pointerdown',opts);down._uxDirect=true;target.dispatchEvent(down);target.dispatchEvent(new PointerEvent('pointerup',{...opts,buttons:0}))}
    this.board();const node=S.type==='hex'?document.querySelector('#hexsvg g[data-i="'+i+'"]'):S.type==='mur'?S.mcells[i]:S.cells[i];node?.focus();return;
   }else return;if(S.type==='hex'){const rect=target.getBoundingClientRect(),x=rect.x+rect.width/2,y=rect.y+rect.height/2,dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;let best=Infinity;nodes.forEach((el,j)=>{if(j===i)return;const r=el.getBoundingClientRect(),vx=r.x+r.width/2-x,vy=r.y+r.height/2-y,forward=vx*dx+vy*dy,side=Math.abs(vx*dy-vy*dx);if(forward>1&&side<forward*1.8){const score=forward+side*2;if(score<best){best=score;to=j}}})}e.preventDefault();e.stopImmediatePropagation();this.focusIndex=to;nodes.forEach((el,j)=>el.tabIndex=j===to?0:-1);nodes[to]?.focus();
  },true);
  this.home();this.board();
 }
};

/* Opt-in meetlogger voor haperingen (iPad). Alleen actief met ?perf=1 (uit met ?perf=0). Registreert uitsluitend tijdstippen, duur en soort invoer;
   geen namen, puzzelinhoud of Firebase-gegevens. Paneel "perf" linksonder: Kopieer / Wis. */
(function(){
 let on=false;if(typeof window==="undefined")return;
 try{const q=location.search;if(/[?&]perf=1/.test(q))localStorage.setItem("pdperf","1");if(/[?&]perf=0/.test(q))localStorage.removeItem("pdperf");on=localStorage.getItem("pdperf")==="1"}catch(e){on=false}
 window.PDPERF=null;if(!on)return;
 const log=[],T0=performance.now(),MAX=500,t=()=>Math.round((performance.now()-T0)/100)/10;
 let saveT=0,penLast=-1e9,down=null;
 const store=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem("pdperflog",JSON.stringify(log.slice(-200)))}catch(e){log.push([t(),"opslag-logboek mislukt",""])}},4000)};
 const note=(kind,detail)=>{log.push([t(),kind,detail==null?"":String(detail)]);if(log.length>MAX)log.splice(0,log.length-MAX);store()};
 const dump=()=>"perf-log ("+navigator.userAgent.replace(/\s+/g," ").slice(0,90)+")\n"+log.map(l=>l[0]+"s  "+l[1]+(l[2]?"  "+l[2]:"")).join("\n");
 window.PDPERF={note,dump,log};
 /* Hoofdthread: vertraging van de eventloop en van beeldvernieuwing (Safari kent geen longtask). */
 let last=performance.now();setInterval(()=>{const n=performance.now(),d=n-last-100;last=n;if(d>120)note("eventloop-vertraging",Math.round(d)+" ms")},100);
 let raf=performance.now();const rl=()=>{const n=performance.now();if(n-raf>150&&!document.hidden)note("beeld-hapering",Math.round(n-raf)+" ms");raf=n;requestAnimationFrame(rl)};requestAnimationFrame(rl);
 /* Invoer: soort aanwijzer, doel en of een tik tijdens het bord vervangen werd. */
 const cont=e=>e.target&&e.target.closest?e.target.closest("#grid,#hexsvg,#mgrid"):null,tgt=e=>cont(e)?"speelvlak":(e.target&&e.target.closest&&e.target.closest("button,.btn,[role=button]")?"knop":"anders");
 addEventListener("pointerdown",e=>{if(e.pointerType==="pen")penLast=performance.now();down={c:cont(e),t:performance.now(),ty:e.pointerType};note("pointerdown",e.pointerType+" "+tgt(e)+(e.pointerType!=="pen"&&performance.now()-penLast<1500?" (pen "+Math.round(performance.now()-penLast)+" ms eerder)":""))},true);
 addEventListener("pointerup",e=>{const d=down;down=null;note("pointerup",e.pointerType+(d?" "+Math.round(performance.now()-d.t)+" ms na down":" zonder down")+(d&&d.c&&!document.contains(d.c)?" BORD VERVANGEN tijdens tik":""))},true);
 addEventListener("pointercancel",e=>note("pointercancel",e.pointerType),true);
 for(const ev of["visibilitychange","online","offline","pageshow","focus","blur"])addEventListener(ev,()=>note("gebeurtenis",ev+(ev==="visibilitychange"?" "+document.visibilityState:"")),true);
 /* Duur van opslaan, synchronisatie en opbouw (na het laden van core.js). */
 addEventListener("load",()=>{
  for(const f of["persist","board","mergeCloudProgress","renderHome","load","pollNu","resync","pullMine"]){const o=window[f];if(typeof o!=="function")continue;
   window[f]=function(){const s=performance.now(),r=o.apply(this,arguments),d=performance.now()-s;if(d>20||f==="load")note("duur "+f,Math.round(d)+" ms");return r}}
  const pc=window.pullCloudProgress;if(typeof pc==="function")window.pullCloudProgress=function(){const s=performance.now(),r=pc.apply(this,arguments);if(r&&r.then)r.then(v=>{if(performance.now()-s>300)note("ophalen voortgang traag",Math.round(performance.now()-s)+" ms (incl. netwerk)")},()=>note("ophalen voortgang mislukt",Math.round(performance.now()-s)+" ms"));return r};
  const lc=window.localStorage&&Storage.prototype.setItem;if(lc&&!Storage.prototype.__pdperf){Storage.prototype.__pdperf=1;Storage.prototype.setItem=function(k,v){const s=performance.now();lc.apply(this,arguments);const d=performance.now()-s;if(d>8&&k!=="pdperflog")note("localStorage schrijven",(String(k).startsWith("pd")?k:"sleutel")+" "+Math.round(String(v).length/1024)+" KB, "+Math.round(d)+" ms")}}
 });
 /* Paneel */
 addEventListener("DOMContentLoaded",()=>{
  const b=document.createElement("button"),p=document.createElement("div"),pre=document.createElement("pre"),row=document.createElement("div");
  b.textContent="perf";b.setAttribute("aria-label","Meetlogboek");Object.assign(b.style,{position:"fixed",left:"6px",bottom:"6px",zIndex:99999,opacity:.55,padding:"4px 8px",borderRadius:"8px"});
  Object.assign(p.style,{position:"fixed",left:"6px",bottom:"40px",right:"6px",maxHeight:"55vh",overflow:"auto",zIndex:99999,display:"none",padding:"8px",borderRadius:"10px",background:"var(--card,#222)",color:"var(--ink,#eee)",border:"1px solid var(--line,#555)"});
  pre.style.cssText="white-space:pre-wrap;margin:6px 0 0;font:12px/1.35 ui-monospace,monospace";
  const mk=(txt,fn)=>{const x=document.createElement("button");x.textContent=txt;x.onclick=fn;x.style.marginRight="8px";row.append(x)};
  mk("Kopieer",()=>{const s=dump();(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(()=>note("gekopieerd",""),()=>{pre.textContent=s;const r=document.createRange();r.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(r)})});
  mk("Vernieuw",()=>{pre.textContent=dump()});mk("Wis",()=>{log.length=0;pre.textContent=""});mk("Uit",()=>{try{localStorage.removeItem("pdperf");localStorage.removeItem("pdperflog")}catch(e){note("uitzetten mislukt","")}location.search="?perf=0"});
  p.append(row,pre);b.onclick=()=>{p.style.display=p.style.display==="none"?"block":"none";pre.textContent=dump()};
  document.body.append(b,p);
 });
})();
/* Knoppen indrukken (Peter 13 december: schokkerig, en tijdens scrollen deukten alle knoppen in). De indruk komt niet meer via :active,
   maar pas als de vinger even stil op een knop staat; bewegen of scrollen breekt hem af. Een snelle tik geeft een korte, zachte indruk.
   De CSS (button.pressed) doet de vloeiende overgang heen en terug. */
(()=>{if(typeof document==="undefined"||typeof addEventListener!=="function")return;let el=null,t=null,x=0,y=0,quick=false;
 const off=()=>{clearTimeout(t);t=null;if(el)el.classList.remove("pressed");el=null};
 document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("button");off();if(!b||b.disabled||e.button>0)return;el=b;x=e.clientX;y=e.clientY;quick=true;
  t=setTimeout(()=>{quick=false;if(el)el.classList.add("pressed")},e.pointerType==="mouse"?0:90)},{passive:true});
 document.addEventListener("pointermove",e=>{if(el&&Math.hypot(e.clientX-x,e.clientY-y)>8)off()},{passive:true});
 document.addEventListener("pointerup",()=>{if(!el)return;const b=el;clearTimeout(t);el=null;
  if(quick){b.classList.add("pressed");setTimeout(()=>b.classList.remove("pressed"),110)}else b.classList.remove("pressed")},{passive:true});
 for(const ev of["pointercancel","dragstart"])document.addEventListener(ev,off,{passive:true});
 addEventListener("scroll",off,{passive:true,capture:true});
})();
