/* Gedeelde bordindeling en hinthulp voor app en proefpagina. */
window.LAYOUT_ORIGINAL=false;window.LAYOUT_BOTTOM=false;
document.body.classList.add('layout-modern');
let testOriginal=false,testRenderPass=false,testFrameId=0;
const testRect=el=>el&&el.getBoundingClientRect();
// De bestaande DOM/CSS bepaalt de ruimte. Geen vaste speelbreedte of extra footerhoogte.
function testAvailableRect(){
 const r=testRect($('#stage')),pb=testRect($('#pbot'));
 const side=!PHONE&&!testOriginal?document.body.classList.contains('layout-rail'):pb&&pb.width<innerWidth*.45&&pb.height>pb.width;
 const inset=side&&!testOriginal&&S.type!=='mur'?8:0;
 const left=Math.max(4,r.left+inset),right=Math.min(innerWidth-4,r.right-inset),top=Math.max(r.top,(testRect($('#layoutBar'))?.bottom||0));
 const bottom=side?innerHeight-8:pb?.top-4||innerHeight-8;
 return {left,right,top,bottom,width:Math.max(0,right-left),height:Math.max(0,bottom-top)};
}
function testFrame(){
 $('#playbox').style.setProperty('--phone-y','0px');$('#playbox').style.setProperty('--phone-s','1');
 const active=!PHONE&&!testOriginal&&!document.body.classList.contains('home')&&!document.body.classList.contains('newpick');
 document.body.classList.toggle('layout-wide',active);
 if(!active){document.body.classList.remove('layout-rail','layout-bottom');window.LAYOUT_BOTTOM=false;return}
 const key=innerWidth+'x'+innerHeight;
 S._testModeKey=key;S._testMode='rail';
 document.body.classList.toggle('layout-rail',S._testMode==='rail');document.body.classList.toggle('layout-bottom',S._testMode==='bottom');window.LAYOUT_BOTTOM=S._testMode==='bottom';
 const top=Math.max((testRect($('#layoutBar'))?.bottom||0),testRect($('#topbar'))?.bottom||0)+8;
 const pb=testRect($('#pbot')),bottom=window.LAYOUT_BOTTOM?pb.top-8:innerHeight-8;
 document.documentElement.style.setProperty('--layout-top',top+'px');document.documentElement.style.setProperty('--layout-height',Math.max(100,bottom-top)+'px');
 $('#playbox').style.setProperty('--test-y','0px');
 document.documentElement.style.setProperty('--bottom-shift','0px');
}
function testArrange(){
 if(PHONE&&!testOriginal&&S.p&&!document.body.classList.contains('home')&&!document.body.classList.contains('newpick')){
  const area=testAvailableRect(),play=testRect($('#playbox'));
  $('#playbox').style.setProperty('--phone-y',Math.max(0,(area.height-play.height)/2)+'px');return;
 }
 if(!document.body.classList.contains('layout-wide')||!S.p)return;
 let area=testAvailableRect(),anchor=testRect($(S.type==='mur'?'#mgrid':'#playbox')),pb=testRect($('#pbot'));
 const play=testRect($('#playbox')),y=Math.max(0,(area.height-play.height)/2);$('#playbox').style.setProperty('--test-y',y+'px');
 if(S._testMode==='bottom'){const r=testRect($('#playbox'));document.documentElement.style.setProperty('--bottom-shift',Math.min(0,r.bottom+12-pb.top)+'px')}
 if(S._testMode==='rail'){
  anchor=testRect($(S.type==='mur'?'#mgrid':'#playbox'));
  document.documentElement.style.setProperty('--rail-x',Math.max(8,anchor.left-pb.width-12)+'px');
  document.documentElement.style.setProperty('--rail-y',Math.max(area.top,Math.min(area.bottom-pb.height,anchor.top+(anchor.height-pb.height)/2))+'px');
 }
}
const testBaseRMur=rMur;
/* Murdoku op de iPad. Liggend: knoppen, bord en kaartjes naast elkaar. Staand of smal: het bord bovenaan en de kaartjes in twee kolommen eronder.
   De kaartjes scrollen in hun eigen vak als ze niet passen; ze maken het bord nooit kleiner dan nodig. */
const MURKNOPPEN=148;
rMur=function(){
 if(PHONE||testOriginal){testBaseRMur();return}
 const N=S.p.N,staand=innerWidth<innerHeight||innerWidth<740,kaart=innerWidth<1000?220:300,hoog=testAvailableRect().height-16,
  breed=Math.floor((($('#stage').clientWidth||innerWidth-16)-14-MURKNOPPEN-(staand?0:kaart+12))/N),minst=Math.max(24,Math.min(56,breed,Math.floor((hoog-100)/N)));
 document.body.classList.toggle('mur-staand',staand);
 /* Meet na het tekenen: namen en uitleg breken anders af door lettertype, tekstgrootte of schermbreedte. */
 const pas=los=>{
  S._murMS=Math.max(24,Math.min(88,breed,Math.floor((hoog-(los?100:130))/N)));
  for(let n=0;n<7;n++){
   testBaseRMur();if(los)$('#mclues').append($('#mleg'));if(staand)$('#mclues').style.maxHeight='none';
   /* Staand mag alleen de uitleg over de voorwerpen, helemaal onderaan, onder de rand vallen. */
   const over=testRect($(staand?'#playbox':'#mmain')).height-(staand?testRect($('#mleg')).height:0)-hoog,onder=staand?minst:24;if(over<=0||S._murMS<=onder)break;
   S._murMS=Math.max(onder,S._murMS-Math.ceil(over/N)-(n?1:0));
  }
 };
 /* De uitleg over de voorwerpen staat onder het bord, tenzij het bord er te klein van wordt. */
 pas(staand);if(!staand&&S._murMS<Math.min(56,breed))pas(true);
};
const testBaseRender=render;
render=function(){
 if(!S.p)return;
 testFrame();testBaseRender();testRefit();testArrange();if(S.p&&$('#testSize'))$('#testSize').value=String((S.lvl-1)%3+1);
 if(!testOriginal&&!testRenderPass&&S.p&&testFrameId!==S.id){testFrameId=S.id;requestAnimationFrame(()=>{testRenderPass=true;testFrame();resetPuzzleFit();testBaseRender();testRefit();testArrange();testRenderPass=false;if(S.hint)testHintPosition(S.hint)})}
};
function testRefit(){
 if(testOriginal||!S.p||document.body.classList.contains('home')||document.body.classList.contains('newpick'))return;
 const area=testAvailableRect();
 if(S.type==='mur'){const cl=$('#mclues');if(cl)cl.style.maxHeight=Math.max(PHONE?60:240,(PHONE?area.bottom:innerHeight-12)-testRect(cl).top)+'px';if(PHONE)return}
 if(S.type==='hex'&&S._hexFit){
  // De rand van 6 px om het bord en de marge erboven tellen mee, anders valt de onderrand bij een hoog bord weg.
  const r=testRect($('#hexsvg')),ratio=Math.min((area.width-2)/r.width,(area.height-(PHONE?14:34))/r.height);
  if(ratio<1){S._hexFit.h=Math.max(20,(S._hexFit.h)*ratio-2);S._hexFit.wd=Math.max(20,S._hexFit.wd*ratio-2);rHex()}
  return;
 }
 if(!['bin','star','nono','plus'].includes(S.type)||!S._csFit)return;
 for(let n=0;n<4;n++){
  const r=testRect($('#grid')),ratio=Math.min((area.width-2)/r.width,(area.height-2)/r.height);
  if(ratio>=1)break;
  const v=Math.max(12,Math.floor(CS*ratio));if(v>=CS)break;S._csFit.v=v;testBaseRender();
 }
}
// Gebruik dezelfde aanwijzingen als de hint; alleen het kijkgebied wordt ruimer.
function testHexClues(h,all=false){
 const clues=h.move.proof?.clues||[];
 if(!all&&h.focusScope)return clues.filter(o=>o.kind==='line'?(h.hexLines||[]).includes(o.id):o.kind==='rest'?false:h.focusScope.includes(o.id));
 if(all||h.level>1||clues.length>2)return clues;
 const anchors=new Set(h.why||[]),lines=new Set(h.hexLines||[]);
 return clues.filter(o=>o.kind==='line'?lines.has(o.id):o.kind==='rest'?h.rest:anchors.has(o.id));
}
function testHexCells(h,all=false){
 if(!all&&h.focusScope)return h.focusScope;
 const m=h.move,ids=new Set(all?[...(h.scope||[]),...(h.reasonScope||[]),...(m.cells||[]),...(m.why||[]),...(m.ghost||[])]:[...(h.why||[]),...(h.cells||[]),...(h.ghost||[])]);
 for(const o of testHexClues(h,all)){
  const positions=o.kind==='line'?S.p.lines[o.id]?.idx:o.c?.pos;
  for(const i of positions||[])if(i>=0&&i<S.p.n)ids.add(i);
  if((o.kind==='zone'||o.kind==='ring')&&o.id>=0)ids.add(o.id);
 }
 return [...ids];
}
function testContextCells(h,all=false){
 if(!all&&h.focusScope)return h.focusScope;
 if(S.type==='hex')return testHexCells(h,all);
 const m=h.move,base=all?[...(h.scope||[]),...(h.reasonScope||[]),...(m.cells||[]),...(m.why||[]),...(m.ghost||[])]:[...(h.level>1?h.reasonScope||[]:h.scope||[]),...(h.why||[]),...(h.cells||[]),...(h.ghost||[])],ids=new Set(base);
 const p=S.p,N=p.N||p.W,H=p.H||N,addRoom=k=>p.reg?.forEach((v,i)=>{if(v===k)ids.add(i)}),row=k=>{for(let c=0;c<N;c++)ids.add(k*N+c)},col=k=>{for(let r=0;r<H;r++)ids.add(r*N+k)},placed=s=>S.cur.indexOf(s);
 if(S.type==='bin')for(const l of [m.proof?.line,m.proof?.other])for(const i of l?.ci||[])ids.add(i);
 if(S.type==='plus')for(const unit of [h.unit,m.unit])for(const i of S.pu?.[unit]?.cells||[])ids.add(i);
 if(S.type==='star'&&!m.proof&&m.cells?.length)addRoom(p.reg[m.cells[0]]);
 if(S.type==='mur'){
  const cards=new Set(all?[...(h.lookCards||[]),...(h.reasonCards||[]),...(m.cards||[])]:h.cards||[]),proof=m.proof,used=new Set();
  for(const subject of cards)for(const code of proof?.W?.[subject]||[])if(code[0]==='#')used.add(+code.split('|')[0].slice(1));
  let clues=(p.cd||[]).filter((c,j)=>cards.has(c.p)&&(!used.size||used.has(j)));
  if(!clues.length)clues=(p.cd||[]).filter(c=>cards.has(c.p));
  for(const c of clues){
   if(c.t==='room'||c.t==='notroom')addRoom(c.k);if(c.t==='rooms')c.ks.forEach(addRoom);if((c.t==='rug'||c.t==='norug')&&p.fl)p.fl.forEach((v,i)=>{if(v)ids.add(i)});
   if(c.t==='row')row(c.k);if(c.t==='col')col(c.k);
   if(c.t==='tb'){row(0);row(N-1)}if(c.t==='lr'){col(0);col(N-1)}
   if(c.t==='corner')for(const i of [0,N-1,(N-1)*N,N*N-1])ids.add(i);
   if(['sit','nobj','lobj'].includes(c.t))p.obj.forEach((v,i)=>{if(v===c.T){ids.add(i);if(c.t!=='sit')addRoom(p.reg[i])}});
   if(['same','nsame','np','alone','nalone'].includes(c.t))for(const person of [c.p,c.x]){if(person==null)continue;const i=placed(person);if(i>=0)addRoom(p.reg[i])}
   if((c.t==='dc'||c.t==='dr')&&c.x!=null){const i=placed(c.x);if(i>=0){const r=i/N|0,k=i%N;if(c.t==='dr'){row(r);if(r-c.d>=0&&r-c.d<N)row(r-c.d)}else{col(k);if(k-c.d>=0&&k-c.d<N)col(k-c.d)}}}
   if(['hi','lo','le','ri'].includes(c.t)&&c.x!=null){const i=placed(c.x);if(i>=0){if(c.t==='hi'||c.t==='lo')row(i/N|0);else col(i%N)}}
  }
  if(m.kind==='kill'){const i=placed(p.V);if(i>=0)addRoom(p.reg[i])}
  if(all||h.level>1)for(const person of cards)for(const code of proof?.W?.[person]||[]){
   const f=code.split('|');if(f[0][0]==='@'){const i=placed(+f[0].slice(1));if(i>=0){row(i/N|0);col(i%N)}}
   if(f[0]==='H')(+f[1]===0?row:col)(+f[2]);
   if(f[0]==='P'||f[0]==='L')for(const k of [+f[2],+f[3]])(+f[1]===0?row:col)(k);
   if(f[0]==='V1'||f[0]==='V3')addRoom(+f[1]);
  }
 }
 return [...ids].filter(i=>Number.isInteger(i)&&i>=0&&i<N*H);
}
function testHintElements(h,all=false){
 const m=h.move,ids=testContextCells(h,all),els=new Set();
 for(const i of ids){const e=S.type==='mur'?S.mcells?.[i]:S.type==='hex'?$('#hexsvg').querySelector('g[data-i="'+i+'"]'):S.cells?.[i];if(e){els.add(e);if(S.type==='hex')for(const txt of $('#hexsvg').querySelectorAll('text')){const er=e.getBBox();const x=+txt.getAttribute('x'),y=+txt.getAttribute('y');if(x>=er.x&&x<=er.x+er.width&&y>=er.y&&y<=er.y+er.height)els.add(txt)}}}
 if(S.type==='mur')for(const c of all?[...(h.lookCards||[]),...(h.reasonCards||[]),...(m.cards||[])]:h.cards||[]){const e=$('#mclues').querySelector('[data-c="'+c+'"]');if(e)els.add(e)}
 if(S.type==='bin'||S.type==='nono'){
  const W=S.p.W,H=S.p.H,selected=new Set(ids),rows=new Set(),cols=new Set();
  for(let r=0;r<H;r++)if(Array.from({length:W},(_,c)=>r*W+c).every(i=>selected.has(i)))rows.add(r);
  for(let c=0;c<W;c++)if(Array.from({length:H},(_,r)=>r*W+c).every(i=>selected.has(i)))cols.add(c);
  if(S.type==='bin'){for(const r of rows)if(S.rowc?.[r])els.add(S.rowc[r]);for(const c of cols)if(S.colc?.[c])els.add(S.colc[c])}
  else for(const el of $('#grid').querySelectorAll('.k[data-ln]')){const ln=el.dataset.ln;if((ln[0]==='r'&&rows.has(+ln.slice(1)))||(ln[0]==='c'&&cols.has(+ln.slice(1))))els.add(el)}
 }
 if(S.type==='plus')for(const u of all?[h.unit,m.unit]:[h.unit])if(u!=null&&S.plab?.[u])els.add(S.plab[u]);
 if(S.type==='hex')for(const j of testHexClues(h,all).filter(o=>o.kind==='line').map(o=>o.id)){const e=$('#hexsvg').querySelector('[data-line="'+j+'"],[data-l="'+j+'"]');if(e)els.add(e)}
 return [...els].map(el=>{
  const r=testRect(el),area=testAvailableRect(),cl=PHONE&&el.closest('#mclues'),c=cl?testRect(cl):area;
  const left=Math.max(area.left,c.left,r.left),top=Math.max(area.top,c.top,r.top),right=Math.min(area.right,c.right,r.right),bottom=Math.min(area.bottom,c.bottom,r.bottom);
  return {left,top,right,bottom,width:Math.max(0,right-left),height:Math.max(0,bottom-top)};
 }).filter(r=>r&&r.width&&r.height);
}
const testOverlap=(a,b,gap=8)=>a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;
function testChooseCard(h){
 const area=testAvailableRect(),needed=testHintElements(h,true),w=Math.min(PHONE?270:360,area.width-12),height=Math.min(PHONE?248:320,area.height-12);
 if(PHONE){const pb=testRect($('#pbot'));return {left:4,top:pb.top,width:innerWidth-8,height:innerHeight-pb.top,tray:true}}
 const make=(left,top)=>({left,top,width:w,height,right:left+w,bottom:top+height,tray:false});
 const board=testRect($('#playbox'));
 if(!PHONE)for(const c of [make(board.right+14,board.top+5),make(board.left,board.bottom+14)])if(c.left>=area.left&&c.right<=innerWidth-6&&c.bottom<=innerHeight-10&&!needed.some(r=>testOverlap(c,r)))return c;
 const xs=[area.right-w-5,area.left+5,area.left+(area.width-w)/2],ys=[area.bottom-height-5,area.top+5,area.top+(area.height-height)/2];
 for(const top of ys)for(const left of xs){const c=make(left,top);if(height>=200&&!needed.some(r=>testOverlap(c,r)))return c}
 /* Staat Murdoku met de kaartjes onder het bord, dan is er zelden een plek die alles vrijlaat. Daar telt daarna alleen wat deze stap van de hint aanwijst. */
 /* Past de kaart op volle grootte nergens zonder de gemarkeerde vakjes of kaartjes te bedekken (bijvoorbeeld Murdoku met alle kaartjes in beeld), zoek dan de grootste iets kleinere kaart die wel vrij past, rechtsonder eerst; de tekst scrolt in de kaart. Pas daarna wordt het smalle bedieningsvak overgenomen. */
 if(!PHONE)for(const vrij of document.body.classList.contains('mur-staand')?[needed,testHintElements(h)]:[needed])for(const [W,H] of [...(vrij===needed?[]:[[w,height]]),[330,290],[320,280],[310,280],[300,270],[300,250],[280,230],[280,210]].map(([a,b])=>[Math.min(a,w),Math.min(b,height)])){
  if(H<200||(vrij===needed&&W===w&&H===height))continue;
  for(let top=area.bottom-H-5;top>=area.top+5;top-=8)for(let left=innerWidth-W-6;left>=area.left+5;left-=8){const c={left,top,width:W,height:H,right:left+W,bottom:top+H,tray:false,ruim:vrij!==needed};if(!vrij.some(r=>testOverlap(c,r)))return c}}
 if(PHONE){const pb=testRect($('#pbot'));return {left:4,top:pb.top,width:innerWidth-8,height:innerHeight-pb.top,tray:true}}
 for(const c of [make(board.right+14,area.top+5),make(area.left+5,board.bottom+14)])if(c.right<=innerWidth-6&&c.bottom<=innerHeight-10&&!needed.some(r=>testOverlap(c,r)))return c;
 const pb=testRect($('#pbot'));
 if(pb.height>pb.width)return {left:pb.left,top:pb.top,width:pb.width,height:Math.min(innerHeight-pb.top-8,480),tray:false,replaceControls:true};
 return {left:pb.left,top:pb.top,width:pb.width,height:pb.height,tray:true};
}
const testNS='http://www.w3.org/2000/svg',testShade=document.createElementNS(testNS,'svg');testShade.id='layoutShade';testShade.setAttribute('aria-hidden','true');testShade.setAttribute('hidden','');document.body.append(testShade);
function testPaintShade(h){
 testShade.replaceChildren();testShade.toggleAttribute('hidden',!h||!!h.stale);if(!h||h.stale)return;
 const area=testRect($('#playbox')),defs=document.createElementNS(testNS,'defs'),mask=document.createElementNS(testNS,'mask');mask.id='layoutMask';mask.setAttribute('maskUnits','userSpaceOnUse');mask.setAttribute('x','0');mask.setAttribute('y','0');mask.setAttribute('width',innerWidth);mask.setAttribute('height',innerHeight);
 const rect=(r,color)=>{const el=document.createElementNS(testNS,'rect');for(const [k,v]of Object.entries({x:r.left,y:r.top,width:r.width,height:r.height,fill:color}))el.setAttribute(k,v);return el};
 mask.append(rect(area,'white'));
 const hole=r=>{const left=Math.max(area.left,r.left-2),top=Math.max(area.top,r.top-2),right=Math.min(area.right,r.right+2),bottom=Math.min(area.bottom,r.bottom+2);if(right>left&&bottom>top)mask.append(rect({left,top,width:right-left,height:bottom-top},'black'))};
 if(S.type==='hex'){
  // Volg de echte zeshoeken: rechthoekige gaten zouden halve buurvakjes onthullen.
  for(const i of testHexCells(h)){
   const polygon=$('#hexsvg').querySelector('g[data-i="'+i+'"] polygon');if(!polygon)continue;
   const matrix=polygon.getScreenCTM(),points=[...polygon.points].map(p=>new DOMPoint(p.x,p.y).matrixTransform(matrix));
   const cutout=document.createElementNS(testNS,'polygon');cutout.setAttribute('points',points.map(p=>p.x+','+p.y).join(' '));cutout.setAttribute('fill','black');mask.append(cutout);
  }
  for(const o of testHexClues(h).filter(o=>o.kind==='line')){const label=$('#hexsvg').querySelector('[data-l="'+o.id+'"]');if(label)hole(testRect(label))}
 }else for(const r of testHintElements(h))hole(r);
 defs.append(mask);testShade.append(defs);const shade=rect(area,getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());shade.setAttribute('fill-opacity','.78');shade.setAttribute('mask','url(#layoutMask)');testShade.append(shade);
}
// iPhone: de hint is een strook onderaan. Laat die met de tekst meegroeien (max. 42 % van het scherm).
// Murdoku: de aanwijzingenlijst erboven wordt korter. Andere puzzels: het bord schuift omhoog (zie testPhoneBoardY).
function testPhoneBoardY(trayTop){
 const play=testRect($('#playbox')),area=testAvailableRect(),y0=parseFloat($('#playbox').style.getPropertyValue('--phone-y'))||0;
 const base=Math.max(0,(area.height-play.height)/2),top0=play.top-y0;
 return Math.max(0,Math.min(base,trayTop-8-play.height-top0));
}
/* Wat er niet past: van de tekst die scrolt, en van kop en knoppen als de kaart daar al te laag voor is. */
const testMissing=(b,copy)=>copy.scrollHeight-copy.clientHeight+Math.max(0,b.scrollHeight-b.clientHeight);
function testGrowTray(b,c){
 const copy=b.querySelector('.layout-copy');
 if(!PHONE||!c.tray||!copy)return c;
 let max=Math.round(innerHeight*.42);
 if(S.type!=='mur'){
  // Het bord moet na het omhoog schuiven nog helemaal boven de strook passen.
  const play=testRect($('#playbox')),area=testAvailableRect(),y0=parseFloat($('#playbox').style.getPropertyValue('--phone-y'))||0;
  max=Math.min(max,Math.round(innerHeight-(play.top-y0+play.height+8)));
 }
 const missing=testMissing(b,copy);
 if(missing<=0)return c;
 /* Past de tekst niet onder het bord (hoog bord, zoals een grote Hexcells), dan wordt het bord tijdelijk kleiner in plaats van dat de tekst wegvalt. */
 if(S.type!=='mur'&&c.height+missing>max){
  const pb=$('#playbox'),s0=parseFloat(pb.style.getPropertyValue('--phone-s'))||1,play=testRect(pb),y0=parseFloat(pb.style.getPropertyValue('--phone-y'))||0;
  const want=Math.min(Math.round(innerHeight*.42),c.height+missing),top0=play.top-y0,full=play.height/s0;
  const s=Math.max(.6,Math.min(1,(innerHeight-want-8-top0)/full)),height=Math.min(want,Math.round(innerHeight-(top0+full*s+8)));
  pb.style.setProperty('--phone-s',s.toFixed(3));
  return {...c,height:Math.max(c.height,height),top:innerHeight-Math.max(c.height,height)};
 }
 if(c.height>=max)return c;
 const height=Math.min(max,c.height+missing);
 return {...c,height,top:innerHeight-height};
}
// iPad en groot scherm: de zwevende kaart groeit mee met de tekst (max. 62 % van het scherm), zolang hij
// de gemarkeerde vakjes niet afdekt. Staat de kaart onderaan, dan groeit hij omhoog, anders omlaag.
function testGrowCard(b,c,h){
 const copy=b.querySelector('.layout-copy');
 if(PHONE||c.tray||c.replaceControls||!copy)return c;
 const missing=testMissing(b,copy);if(missing<=0)return c;
 const area=testAvailableRect(),height=Math.min(Math.round(innerHeight*.62),c.height+missing);
 if(height<=c.height)return c;
 let top=c.top+c.height>innerHeight-24?c.top+c.height-height:c.top;
 if(top+height>innerHeight-10)top=innerHeight-10-height;
 if(top<area.top)top=area.top;
 const g={...c,top,height,bottom:top+height};
 return testHintElements(h,!c.ruim).some(r=>testOverlap(g,r))?c:g;
}
/* Scrol het kaartje waar de hint over gaat in beeld, en niet onder de hint-kaart. */
function testScrollClue(h){
 if(S.type!=='mur'||!h.cards?.length)return;
 const cl=$('#mclues'),el=cl.querySelector('[data-c="'+h.cards[0]+'"]');if(!el)return;
 const c=testRect(cl),r=testRect(el);if(r.top<c.top)cl.scrollTop-=c.top-r.top+6;else if(r.bottom>c.bottom)cl.scrollTop+=r.bottom-c.bottom+6;
 const hb=testRect($('#hint')),r2=testRect(el);
 if(hb.width&&testOverlap(hb,r2,4)){if(hb.top>c.top+r2.height+12)cl.scrollTop+=r2.bottom-(hb.top-10);else cl.scrollTop-=hb.bottom+10-r2.top}
}
function testHintPosition(h){
 if(!h)return;
 const b=$('#hint');b.classList.remove('side');document.body.classList.remove('hintdock','hintside');HINTPAD=0;HINTSIDE=0;
 const key=[innerWidth,innerHeight].join('x');if(!h.testCard||h.testCardKey!==key){h.testCard=testChooseCard(h);h.testCardKey=key}
 let c=h.testCard;b.classList.add('layout-hint');b.classList.toggle('layout-tray',c.tray);document.body.classList.toggle('layout-tray-open',c.tray||!!c.replaceControls);
 const setCard=card=>{for(const [k,v]of Object.entries({left:card.left,top:card.top,width:card.width,height:card.height}))b.style.setProperty('--card-'+k,Math.round(v)+'px')};
 setCard(c);
 b.style.display='flex';
 if(!b.querySelector('.layout-copy')){
  const copy=document.createElement('div');copy.className='layout-copy';const actions=document.createElement('div');actions.className='layout-actions';
  for(const e of [...b.children])if(e.matches('.hintnext,.hintback')){if(c.tray&&e.matches('.hintback')){e.setAttribute('aria-label',e.textContent);e.textContent='←'}actions.append(e)}else if(!e.matches('.hx,.hht'))copy.append(e);
  b.append(copy,actions);
 }
 const grown=testGrowTray(b,c);
 if(grown!==c){c=grown;setCard(c)}
 const grownCard=testGrowCard(b,c,h);
 if(grownCard!==c){c=grownCard;setCard(c)}
 if(PHONE&&S.type==='mur'&&c.tray){const cl=$('#mclues');if(cl)cl.style.maxHeight=Math.max(60,c.top-6-testRect(cl).top)+'px'}
 if(PHONE&&S.type!=='mur'&&c.tray)$('#playbox').style.setProperty('--phone-y',testPhoneBoardY(c.top)+'px');
 testScrollClue(h);
 testClueEmphasis(h);testPaintShade(h);
}
function testClueEmphasis(h){
 document.querySelectorAll('.layout-clue-focus').forEach(e=>e.classList.remove('layout-clue-focus'));
 const block=h?.move.proof?.block,line=h?.move.proof?.line;if(!h||S.type!=='nono'||h.stale||h.level<2||!Number.isInteger(block)||!line?.ci?.length)return;
 const W=S.p.W,rows=new Set(line.ci.map(i=>i/W|0)),ln=rows.size===1?'r'+(line.ci[0]/W|0):'c'+(line.ci[0]%W),clue=$('#grid').querySelector('[data-ln="'+ln+'"]');
 const spans=clue?[...clue.querySelectorAll('.ncl')]:[];if(!spans.length&&clue)spans.push(...clue.querySelectorAll(':scope > div > span'));spans[block]?.classList.add('layout-clue-focus');
}
const testBaseLayoutHint=layoutHintCard;
layoutHintCard=function(h){if(testOriginal)return testBaseLayoutHint(h);repaintHint();testHintPosition(h)};
const testBaseHide=hideHint;
hideHint=function(){document.querySelectorAll('.layout-clue-focus').forEach(e=>e.classList.remove('layout-clue-focus'));testShade.setAttribute('hidden','');document.body.classList.remove('layout-tray-open');$('#hint').classList.remove('layout-hint','layout-tray');testBaseHide();if(PHONE&&S.type==='mur')testRefit();else if(PHONE)testArrange()};
const testBaseInvalidate=invalidateHint;
invalidateHint=function(){testBaseInvalidate();if(!testOriginal){testClueEmphasis(S.hint);testPaintShade(S.hint)}};
document.addEventListener('scroll',()=>{if(S.hint&&!testOriginal)testPaintShade(S.hint)},{passive:true,capture:true});
addEventListener('resize',()=>{requestAnimationFrame(()=>{testFrame();if(S.p){resetPuzzleFit();render()}if(S.hint&&!testOriginal){delete S.hint.testCard;testHintPosition(S.hint)}})});
