/* K17: korte uitleg bij de eerste keer van elke puzzel. Eén kaart met plaatjes, dezelfde plaatjes staan bovenaan bij "Uitleg van deze puzzel".
   Wie de soort al eens speelde, krijgt hem niet. Of iemand hem zag, staat in zijn profiel (preferences.tutorials). */
(()=>{"use strict";
 let profile=null,wacht="";
 /* ---- Plaatjes: vakjes van 20, kleuren uit css/vorm.css (.v-vb) ---- */
 const M=20,tekening=(b,h,x)=>`<svg class="v-vb" viewBox="-1 -1 ${b+2} ${h+2}" width="${b+2}" height="${h+2}" aria-hidden="true">${x}</svg>`;
 const vak=(x,y,k="",in_="")=>`<rect class="${k}" x="${x*M}" y="${y*M}" width="${M}" height="${M}"/>${in_?in_(x*M+M/2,y*M+M/2):""}`;
 const kruis=(x,y)=>`<path class="lijn" d="M${x-5} ${y-5}l10 10M${x+5} ${y-5}l-10 10"/>`,rond=(x,y)=>`<circle class="lijn accent" cx="${x}" cy="${y}" r="5.5"/>`,klein=(x,y)=>`<path class="lijn zacht" d="M${x-3} ${y-3}l6 6M${x+3} ${y-3}l-6 6"/>`;
 const ster=(x,y)=>`<path class="vol" d="M${x} ${y-7}l2.1 4.6 5 .6-3.7 3.4 1 5-4.4-2.5-4.4 2.5 1-5-3.7-3.4 5-.6z"/>`,tekst=t=>(x,y)=>`<text x="${x}" y="${y+5}">${t}</text>`,weg=t=>(x,y)=>`<text class="zacht" x="${x}" y="${y+5}">${t}</text><path class="lijn accent" d="M${x-7} ${y+6}l14-12"/>`;
 const rij=(s,y=0,x0=0,nieuw=[])=>[...s].map((c,x)=>vak(x+x0,y,nieuw.includes(x)?"nieuw":"",{x:kruis,o:rond}[c]||"")).join("");
 const kop=(k,l)=>(x,y)=>`<circle class="kop k${k}" cx="${x}" cy="${y}" r="7.5"/><text class="opkop" x="${x}" y="${y+4}">${l}</text>`;
 /* Zeshoek met platte bovenkant: q naar rechts, r omlaag. */
 const zes=(q,r,k,t="")=>{const x=q*16.5,y=(r+q/2)*19,p=[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i;return`${(x+10*Math.cos(a)).toFixed(1)},${(y+10*Math.sin(a)).toFixed(1)}`}).join(" ");return`<polygon class="${k}" points="${p}"/>${t?`<g transform="translate(${x} ${y}) scale(${t.length>1?.75:1})"><text class="opkop" y="4.5">${t}</text></g>`:""}`};
 const BUREN=[[0,-1],[1,-1],[1,0],[0,1],[-1,1],[-1,0]],raat=(t,blauw,straal=1,mid="zwart")=>{let x="";for(let q=-straal;q<=straal;q++)for(let r=Math.max(-straal,-q-straal);r<=Math.min(straal,-q+straal);r++)if(q||r)x+=zes(q,r,blauw.some(b=>b[0]===q&&b[1]===r)?"blauw":"zwart");const s=straal>1?1:1.3,b=(straal*33+22)*s,h=(straal*38+22)*s;return tekening(b,h,`<g transform="translate(${b/2} ${h/2}) scale(${s})">${x}${zes(0,0,mid,t)}</g>`)};

 /* ---- Per puzzel: [plaatje, kop, zin] en één regel over de bediening ---- */
 const UITLEG={
  bin:()=>[[[tekening(80,20,rij("oxxo",0,0,[0,3])),"Nooit drie op een rij","Naast twee dezelfde komt altijd het andere teken, ook van boven naar beneden."],
   [tekening(120,20,rij("xoxoox")),"Precies half om half","Elke rij en kolom heeft evenveel kruisjes als rondjes."],
   [tekening(80,44,rij("xoxo",0,0,[2,3])+`<g transform="translate(0 4)">${rij("xoox",1,0,[2,3])}</g>`),"Geen twee gelijk","Twee rijen of twee kolommen zijn nooit helemaal hetzelfde."]],
   "Tik voor een kruisje, dubbeltik voor een rondje."],
  star:()=>{const k=(STLV[S?.lvl]||STLV[2])[1];return[[[tekening(120,20,[..."aabbbb"].map((g,x)=>vak(x,0,"vlak"+g,(k>1?[1,4]:[2]).includes(x)?ster:klein)).join("")),k>1?`Overal ${k} sterren`:"Overal één ster",`In elke rij, elke kolom en elk gekleurd gebied ${k>1?`staan precies ${k} sterren`:"staat precies één ster"}.`],
   [tekening(60,60,[0,1,2].map(y=>[0,1,2].map(x=>vak(x,y,x===1&&y===1?"nieuw":"",x===1&&y===1?ster:klein)).join("")).join("")),"Nooit naast elkaar","Sterren raken elkaar niet, ook niet schuin. Rond een ster komen dus overal kruisjes."]],
   "Tik voor een kruisje, dubbeltik voor een ster."]},
  nono:()=>{const kleur=S?.nv==="color";return[[[tekening(134,20,`<text x="14" y="15">3 1</text><g transform="translate(34 0)">${[1,1,1,0,1].map((v,x)=>vak(x,0,v?"gevuld":"",v?"":klein)).join("")}</g>`),"Een getal is een blok","3 1 betekent: drie gevulde vakjes naast elkaar, dan minstens één leeg, en dan nog één."],
   [tekening(80,80,[2,1,1].map((t,i)=>tekst(t)((i+1)*M+M/2,M/2)).join("")+[[2,1,1,0],[1,1,0,0],[1,0,0,1]].map((r,y)=>tekst(r[0])(M/2,(y+1)*M+M/2)+r.slice(1).map((v,x)=>vak(x+1,y+1,v?"gevuld":"",v?"":klein)).join("")).join("")),"Rij én kolom","Boven staan de blokken per kolom, links per rij. Allebei moeten ze kloppen."],
   ...(kleur?[[tekening(80,20,["rood","rood","blauw",""].map((k,x)=>vak(x,0,k,k?"":klein)).join("")),"Kleur tegen kleur","Twee kleuren mogen tegen elkaar. Tussen blokken van dezelfde kleur zit altijd een leeg vakje."]]:[])],
   kleur?"Kies een kleur en tik of sleep. Kruisjes zet je waar niets komt.":"Tik of sleep om te vullen. Kruisjes zet je waar niets komt."]},
  hex:()=>[[[raat("2",[[1,-1],[-1,1]]),"Een getal telt buren","Rond een zwarte 2 liggen precies twee blauwe vakjes."],
   [raat("{2}",[[0,-1],[1,-1]]),"Aan elkaar of niet","Bij {2} liggen de blauwe buren tegen elkaar. Bij ‑2‑ juist niet allemaal."],
   [raat("5",[[0,-2],[2,-1],[1,0],[-1,2],[-2,1]],2,"blauw"),"Blauw kijkt verder","Het telt de blauwe vakjes tot twee vakjes ver. Zichzelf telt het niet mee."],
   [tekening(24,92,`<text x="12" y="12">2</text><path class="lijn" d="M12 17v8m-3-3l3 3 3-3"/><g transform="translate(12 37)">${zes(0,0,"blauw")+zes(0,1,"zwart")+zes(0,2,"blauw")}</g>`),"Een pijl telt de lijn","Het getal erbij zegt hoeveel vakjes op die lijn blauw zijn."]],
   "Kies Blauw of Zwart en tik op een oranje vakje. Een verkeerde keuze telt meteen als fout."],
  plus:()=>[[[tekening(80,20,vak(0,0,"",tekst(6))+vak(1,0,"",weg(4))+vak(2,0,"",tekst(3))+vak(3,0,"nieuw",tekst(9))),"Streep weg","Wat blijft staan, telt op tot het getal aan de rand."],
   [tekening(60,60,vak(0,0,"",tekst(5))+vak(1,0,"",weg(2))+vak(2,0,"nieuw",tekst(5))+vak(0,1,"",tekst(3))+vak(1,1,"",tekst(4))+vak(2,1,"nieuw",tekst(7))+vak(0,2,"nieuw",tekst(8))+vak(1,2,"nieuw",tekst(4))),"Rij én kolom","Rechts staat de som van elke rij, onder die van elke kolom."],
   ...(diffGroup(+S?.lvl)===3?[[tekening(60,40,vak(0,0,"vlaka",tekst(5))+vak(1,0,"vlaka",weg(6))+vak(2,0,"",tekst(1))+vak(0,1,"vlaka",tekst(2))+vak(1,1,"",tekst(8))+vak(2,1,"",tekst(4))+`<g transform="translate(5 7) scale(.55)"><text>7</text></g>`),"Gekleurde vlakken","Ook in een vlak telt alles op, tot het kleine getal in de hoek."]]:[])],
   "Wegstrepen en omcirkelen wissel je met de knoppen. Een cirkel betekent: deze blijft."],
  mur:()=>[[[tekening(60,60,[0,1,2].map(y=>[0,1,2].map(x=>vak(x,y,"",x===[1,2,0][y]?kop(y+1,"GLM"[y]):"")).join("")).join("")),"Eén per rij en kolom","In elke rij en elke kolom staat precies één persoon."],
   [tekening(104,34,`<rect x="0" y="0" width="104" height="34" rx="8"/>${kop(1,"G")(16,17)}<path class="lijn zacht" d="M32 12h60M32 22h40"/>`),"De kaartjes helpen","Zo weet je bijvoorbeeld in welke ruimte iemand was, of waar iemand op zat."],
   [tekening(60,40,`<rect class="nieuw" x="0" y="0" width="60" height="40"/>${kop(2,"L")(20,20)}${kop(5,"?")(42,20)}`),"Wie heeft het gedaan?","De moordenaar was alleen met het slachtoffer. Staat iedereen goed, dan wijs je hem aan."]],
   "Kies iemand onderaan en tik op een vakje."]
 };
 const heeft=t=>!!UITLEG[t],html=(t,slot="")=>{const[rijen,bediening]=UITLEG[t]();return`<div class="v-k v-voorbeelden" style="${V.kleur(TCOL[t])}">${V.lijst(rijen.map(([p,k,z])=>`<div class="v-rij"><span class="v-plaat">${p}</span>${V.tekst(k,z)}</div>`))}</div><p class="v-zacht">${bediening}${slot}</p>`};

 /* ---- Wanneer ---- */
 const gezien=t=>!!profile?.preferences?.tutorials?.[t];
 const gespeeld=t=>S.resumed||S.done||Object.keys(store).some(k=>/^\d{4}-/.test(k)&&k.slice(10).split(".")[0]===t)||lastRows.some(r=>r.uid===uid&&baseT(r)===t);
 function eersteKeer(t){if(!heeft(t)||gezien(t)||S.type!==t||!S.p||document.body.classList.contains("home")||gespeeld(t))return;
  profile.preferences={...profile.preferences,tutorials:{...profile.preferences?.tutorials,[t]:"completed"}};
  Promise.resolve(window.PD_AUTH?.setTutorialState?.(t,"completed")).catch(e=>console.warn("Uitleg onthouden lukt niet",e&&e.code));
  UX.dialog("Zo werkt "+TYPES[t],(card,dicht)=>{card.innerHTML=html(t," Meer uitleg vind je in het menu rechtsboven.");UX.knop(card,"Begin",dicht)})}
 addEventListener("pdprofile",e=>{profile=e.detail?.profile||null;if(wacht&&profile){const t=wacht;wacht="";eersteKeer(t)}});
 addEventListener("pdauthout",()=>{profile=null;wacht=""});
 addEventListener("pdpuzzleloaded",e=>{const t=e.detail?.type;if(!profile){wacht=t;return}eersteKeer(t)});
 window.PD_TUTORIAL={heeft,html}})();
