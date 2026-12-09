/* ---------- Murdoku ---------- */
/* ===== Murdoku, zoals in het boek =====
   N personen op een N×N plattegrond (de laatste is het slachtoffer), één per rij en kolom.
   Voorwerpen: op stoel/bed/bank kun je zitten, op de rest kan niemand staan.
   "Naast" = recht ernaast (niet schuin) én in dezelfde ruimte. De moordenaar was alleen met het slachtoffer. */
const MLEGACY_NAMES=[["Aart","m"],["Sijmon","m"],["Lisa","v"],["Martijn","m"],["Iris","v"],["Jeroen","m"],["Iwona","v"],["Thomas","m"],["Lieke","v"],["Peter","m"],["Ingrid","v"],["Renske","v"],["Jan","m"],["Feliks","m"],["Daan","m"],["Olaf","m"],["Lars","m"],["Emma","v"]];
const MNEUTRAL_NAMES=["Sam","Noor","Finn","Emma","Lucas","Mila","Daan","Olivia","Bas","Yara","Hugo","Zoë","Kees","Vera","Ruben","Iris","Gwen","Timo"].map(n=>[n,"x"]);
const MVICT=[["Notaris Vos","m"],["Wanda","v"],["Yvonne","v"],["Zwaantje","v"],["Wim","m"]];
const murCleanName=n=>String(n||"").replace(/[<>&"'\x60]/g,"").replace(/\s+/g," ").trim().slice(0,24);
function murNamePool(){
 const gid=($("#group")&&$("#group").value)||"",custom=Array.isArray(GROUP_INFO&&GROUP_INFO.murdokuNames)?GROUP_INFO.murdokuNames.map(murCleanName).filter(Boolean):[];
 if(!custom.length&&gid===(window.PD_SETUP&&window.PD_SETUP.group||""))return MLEGACY_NAMES.map(x=>x.slice());
 const src=[...custom,...MNEUTRAL_NAMES.map(x=>x[0])],seen=new Set(),out=[];
 for(const n0 of src){const n=murCleanName(n0),k=n.toLocaleLowerCase("nl");if(!n||seen.has(k))continue;seen.add(k);out.push([n,"x"]);if(out.length===18)break}
 return out.length>=8?out:MNEUTRAL_NAMES.map(x=>x.slice())
}
/* Algemene namen (m6) met geslacht, zodat elke puzzel namen met verschillende beginletters kan krijgen. */
const MGENNAMES=[["Anouk","v"],["Arjan","m"],["Bram","m"],["Britt","v"],["Carla","v"],["Cor","m"],["Daan","m"],["Demi","v"],["Emma","v"],["Erik","m"],["Fleur","v"],["Floris","m"],["Gwen","v"],["Guus","m"],["Hanna","v"],["Hugo","m"],["Iris","v"],["Ivo","m"],["Josine","v"],["Jens","m"],["Kim","v"],["Kees","m"],["Lotte","v"],["Lars","m"],["Mila","v"],["Max","m"],["Noor","v"],["Niels","m"],["Olivia","v"],["Olaf","m"],["Puck","v"],["Pim","m"],["Roos","v"],["Ruben","m"],["Saar","v"],["Sam","m"],["Tess","v"],["Timo","m"],["Ula","v"],["Umar","m"],["Vera","v"],["Victor","m"],["Wendy","v"],["Wout","m"],["Yara","v"],["Yusuf","m"],["Zoë","v"],["Zeger","m"]];
/* Cast voor m6: nooit twee namen met dezelfde beginletter (ook niet met het slachtoffer); ruim de helft eigen namen, de rest algemeen. */
function murCast(V,R){const vi=MVICT[Math.floor(R()*MVICT.length)],ini=n=>String(n[0]).toLocaleUpperCase("nl"),used=new Set([ini(vi[0])]),out=[],cap=Math.ceil(V*.6),take=x=>{const k=ini(x[0]);if(out.length<V&&!used.has(k)){used.add(k);out.push(x)}};
 const pers=shuf(murNamePool().slice(),R),gen=shuf(MGENNAMES.slice(),R);
 for(const x of pers){if(out.length>=cap)break;take(x)}for(const x of gen)take(x);for(const x of pers)take(x);
 return out.sort((a,b)=>a[0]<b[0]?-1:1).concat([vi])}
const murCastSig=()=>murNamePool().map(x=>x[0]).join("|");
function murTag(p,s){const nm=String(p.ppl[s]||"?");for(let n=1;n<=Math.min(3,nm.length);n++){const q=nm.slice(0,n).toLocaleLowerCase("nl");if(p.ppl.filter(x=>String(x).slice(0,n).toLocaleLowerCase("nl")===q).length===1)return nm.slice(0,n)}return nm.slice(0,1)+(s+1)}
const MROOM=[["in de keuken","Keuken"],["in de eetkamer","Eetkamer"],["in de woonkamer","Woonkamer"],["in de badkamer","Badkamer"],["in de logeerkamer","Logeerkamer"],["in de slaapkamer","Slaapkamer"],["in de hal","Hal"],["op de zolder","Zolder"],["in de werkkamer","Werkkamer"],["in de bibliotheek","Bibliotheek"],["in de serre","Serre"],["in de garage","Garage"]];
const murObjIcon=(body,cls="")=>'<svg class="mobjicon '+cls+'" viewBox="0 0 24 24" aria-hidden="true">'+body+'</svg>';
const MOBJ={
 stoel:{e:murObjIcon('<rect class="td" x="5.5" y="18" width="2.2" height="4" rx=".6"/><rect class="td" x="16.3" y="18" width="2.2" height="4" rx=".6"/><rect class="ta o" x="5" y="1" width="14" height="13" rx="4.5"/><rect class="tc o" x="6.5" y="12.5" width="11" height="6.5" rx="2"/><rect class="tc o" x="2.5" y="9" width="4.5" height="10.5" rx="2.2"/><rect class="tc o" x="17" y="9" width="4.5" height="10.5" rx="2.2"/>'),n:"stoel",seat:1},
 bed:{e:murObjIcon('<rect class="tc o" x="4" y="2.5" width="16" height="19" rx="2.5"/><rect class="tw o" x="6" y="4.5" width="12" height="5" rx="2"/><rect class="ta o" x="4" y="11.5" width="16" height="10" rx="2"/>'),n:"bed",seat:1},
 bank:{e:murObjIcon('<rect class="ta o" x="2.5" y="4" width="19" height="6" rx="2.5"/><rect class="tc o" x="4.5" y="9" width="15" height="9.5" rx="2.5"/><rect class="tb o" x="2" y="8" width="4" height="12" rx="2"/><rect class="tb o" x="18" y="8" width="4" height="12" rx="2"/>'),n:"bank",seat:1},
 tafel:{e:murObjIcon('<rect class="tb o" x="4.2" y="17" width="2.6" height="5" rx=".5"/><rect class="tb o" x="17.2" y="17" width="2.6" height="5" rx=".5"/><rect class="tb o" x="2.5" y="13.5" width="19" height="4.5" rx="1"/><rect class="ta o" x="2.5" y="2.5" width="19" height="12.5" rx="1.4"/><path class="tc" d="M4.5 4.6h15v1.2h-15z" opacity=".5"/>'),n:"tafel"},
 plant:{e:murObjIcon('<g class="tg o"><ellipse cx="12" cy="5" rx="2.4" ry="7"/><ellipse cx="12" cy="5" rx="2.2" ry="6.4" transform="rotate(-38 12 12)"/><ellipse cx="12" cy="5" rx="2.2" ry="6.4" transform="rotate(38 12 12)"/><ellipse cx="12" cy="6" rx="2" ry="5.4" transform="rotate(-70 12 13)"/><ellipse cx="12" cy="6" rx="2" ry="5.4" transform="rotate(70 12 13)"/></g><path class="tp o" d="M6 13.5h12l-1.8 8.5H7.8z"/><rect class="tp o" x="5" y="12.5" width="14" height="3" rx="1"/>'),n:"plant"},
 tv:{e:murObjIcon('<rect class="td o" x="7" y="19.6" width="10" height="2.4" rx="1"/><rect class="td" x="10.5" y="16.5" width="3" height="3.5"/><rect class="td o" x="1" y="2.5" width="22" height="15" rx="1.8"/><rect class="tk" x="2.8" y="4.3" width="18.4" height="11.4" rx=".8"/><path class="tw" d="M4.5 14l4.6-8.6h2.6L7.1 14z"/>'),n:"tv"},
 kast:{e:murObjIcon('<rect class="tb o" x="3.5" y="-2" width="17" height="24" rx="1.2"/><rect class="tc" x="5.2" y="0" width="13.6" height="5.6"/><rect class="tc" x="5.2" y="7.4" width="13.6" height="5.6"/><rect class="tc" x="5.2" y="14.8" width="13.6" height="5.6"/><path class="tk" d="M6 1.2h1.8v4.4H6zM10.6 7.4h1.8v5.6h-1.8zM14.4 14.8h1.8v5.6h-1.8z"/><path class="tp" d="M8 .6h1.6v5H8zM12.4 8.6h1.6v4.4h-1.6zM6.4 16h1.6v4.4H6.4z"/><path class="ta" d="M9.8 1.4h1.6v4.2H9.8zM6.2 8h1.8v5H6.2zM8.4 15.4h1.6v5H8.4zM16.4 16l1.4-.4 1 4.4-1.4.4z"/>'),n:"kast"},
 cadeau:{e:murObjIcon('<ellipse class="tc o" cx="9" cy="4.2" rx="3.4" ry="2.2" transform="rotate(-20 9 4.2)"/><ellipse class="tc o" cx="15" cy="4.2" rx="3.4" ry="2.2" transform="rotate(20 15 4.2)"/><rect class="ta o" x="4" y="10" width="16" height="12" rx="1"/><rect class="ta o" x="2.8" y="6.2" width="18.4" height="4.6" rx="1"/><rect class="tc" x="10.5" y="6.7" width="3" height="14.8"/>'),n:"cadeau"},
 piano:{e:murObjIcon('<rect class="td" x="3" y="18" width="2.4" height="4"/><rect class="td" x="18.6" y="18" width="2.4" height="4"/><rect class="td o" x="2" y="-1" width="20" height="13.5" rx="1.5"/><rect class="tc" x="8" y="1.5" width="8" height="5" rx=".6"/><rect class="tw o" x="1.5" y="12" width="21" height="6.5" rx=".8"/><path class="ln" d="M5.7 12.3v6M9.9 12.3v6M14.1 12.3v6M18.3 12.3v6"/><path class="tkb" d="M4.8 12h1.8v3.8H4.8zM9 12h1.8v3.8H9zM13.2 12h1.8v3.8h-1.8zM17.4 12h1.8v3.8h-1.8z"/>'),n:"piano"},
 boom:{e:murObjIcon('<rect class="tr o" x="10.3" y="16" width="3.4" height="6" rx=".8"/><path class="tg o" d="M12 7l8 10.5H4z"/><path class="tg o" d="M12 1l6.8 9.5H5.2z"/><path class="tg o" d="M12-5l5.4 8.5H6.6z"/><path class="tgd" d="M12 8.5l5.6 7.6h-3.2zM12 2.5l4.6 6.6h-2.6z"/>'),n:"boom"},
 struik:{e:murObjIcon('<circle class="tg o" cx="7" cy="15" r="5.2"/><circle class="tg o" cx="17" cy="15" r="5.2"/><circle class="tg o" cx="12" cy="10" r="6"/><rect class="tg" x="7" y="14" width="10" height="6"/><path class="o" fill="none" d="M2.3 17.5q.6 3 4.7 3h10q4.1 0 4.7-3"/><circle class="tgd" cx="10" cy="9" r="1.4"/><circle class="tgd" cx="15" cy="12" r="1.2"/><circle class="tgd" cx="7" cy="15.5" r="1.2"/>'),n:"struik"},
 prullenbak:{e:murObjIcon('<path class="tb o" d="M5.5 7.5h13l-1.4 13.5h-10.2z"/><ellipse class="tb o" cx="12" cy="6.5" rx="7.5" ry="2.8"/><ellipse class="td" cx="12" cy="6.5" rx="5.6" ry="1.8"/><path class="tw" d="M8.5 6l2-1 1.2 1.3-2 .7zM12.8 6.3l2.2-.8.8 1.3-2.2.6z"/><path class="ln" d="M9 10v8m3-8v8m3-8v8"/>'),n:"prullenbak"},
 lantaarn:{e:murObjIcon('<rect class="td o" x="8" y="19" width="8" height="3" rx="1"/><rect class="td" x="10.8" y="4" width="2.4" height="16"/><path class="td o" d="M7.5-1.5h9L15 -4.5H9z"/><rect class="ty o" x="8.3" y="-1.5" width="7.4" height="6.5" rx=".6"/><path class="ln" d="M12-1.5v6.5"/><rect class="td o" x="7.5" y="4.5" width="9" height="1.8" rx=".6"/>'),n:"lantaarnpaal"},
 koffer:{e:murObjIcon('<path class="o" fill="none" d="M9 7V3.8h6V7"/><rect class="tp o" x="3" y="6.5" width="18" height="13.5" rx="2.2"/><path class="ln" d="M8 6.5v13.5m8-13.5v13.5"/><circle class="td" cx="6.5" cy="21.2" r="1.4"/><circle class="td" cx="17.5" cy="21.2" r="1.4"/>'),n:"koffer"},
 schommel:{e:murObjIcon('<path class="td o" d="M3 22L6.5 1.5h1.6L5 22zM21 22L17.5 1.5h-1.6L19 22z"/><rect class="td o" x="5.5" y="0.5" width="13" height="2.4" rx="1"/><path class="ln" d="M9.5 3v12.5M14.5 3v12.5"/><rect class="ta o" x="8" y="15" width="8" height="3" rx="1"/>'),n:"schommel",seat:1},
 auto:{e:murObjIcon('<path class="ta o" d="M2 17v-4.5l3-1.2 3-5h8l3.6 5 2.4 1v4.7z"/><path class="tk" d="M8.8 7.6h3v3.6H6.6zM13.2 7.6h2.4l2.3 3.6h-4.7z"/><circle class="td o" cx="7" cy="18" r="2.6"/><circle class="td o" cx="17" cy="18" r="2.6"/>'),n:"auto",seat:1,in:1},
 fornuis:{e:murObjIcon('<rect class="tw o" x="2.5" y="2" width="19" height="20" rx="1.6"/><circle class="td" cx="8" cy="6.8" r="2.6"/><circle class="td" cx="16" cy="6.8" r="2.6"/><circle class="tk" cx="8" cy="6.8" r="1"/><circle class="tk" cx="16" cy="6.8" r="1"/><rect class="tb o" x="5" y="11.5" width="14" height="8.5" rx="1"/><rect class="td" x="7" y="13.5" width="10" height="4.5" rx=".6"/><path class="ln" d="M8 11.5h8"/>'),n:"fornuis"},
 vitrine:{e:murObjIcon('<rect class="tb o" x="3" y="16" width="18" height="6" rx="1"/><rect class="tw o" x="3.5" y="1.5" width="17" height="15" rx="1"/><path class="tk" d="M5.2 3.2h3.4L5.2 7.4z"/><path class="tp o" d="M9.6 15c-1.6-1.2-2-3.4-.9-5.4h6.6c1.1 2 .7 4.2-.9 5.4z"/><rect class="tp o" x="10.4" y="7" width="3.2" height="2.8" rx=".6"/>'),n:"vitrine"},
 beeld:{e:murObjIcon('<rect class="tb o" x="5.5" y="16" width="13" height="6" rx="1"/><circle class="tc o" cx="12" cy="3.6" r="2.8"/><path class="tc o" d="M8.5 16l1-8.5h5L15.5 16z"/><path class="tc o" d="M9.6 8.5L6.5 12.5l1.2.9 2.6-2.6zM14.4 8.5l3.1 4-1.2.9-2.6-2.6z"/>'),n:"beeld"},
 schilderij:{e:murObjIcon('<rect class="tq o" x="2" y="2.5" width="20" height="18" rx="1"/><rect class="tk" x="4.5" y="5" width="15" height="13"/><path class="tg" d="M4.5 18l5-6.2 3.4 3.6 2.6-2.6 4 5.2z"/><circle class="ty" cx="15.8" cy="8.6" r="1.8"/>'),n:"schilderij"},
 tent:{e:murObjIcon('<path class="ta o" d="M12 1.5L22.5 21h-21z"/><path class="tb o" d="M12 8l4.6 13h-9.2z"/><path class="ln" d="M12 1.5V8M1.5 21h21"/>'),n:"tent",seat:1,in:1},
 kampvuur:{e:murObjIcon('<path class="tr o" d="M2.5 18.6l18-4.6.9 2.6-18 4.8zM21.5 18.6L3.5 14l-.9 2.6 18 4.8z"/><path class="tp o" d="M12 2c3 4 5.4 6.4 5.4 9.6a5.4 5.4 0 0 1-10.8 0c0-2.2 1-3.8 2.2-4.8 0 2 1 3.2 2 3.2-1-3 0-5.6 1.2-8z"/><path class="ty" d="M12 8.6c1.6 2 2.6 3.2 2.6 4.8a2.6 2.6 0 0 1-5.2 0c0-1.3.8-2.3 1.6-2.9 0 1 .5 1.6 1 1.6-.3-1.6 0-2.4 0-3.5z"/>'),n:"kampvuur"},
 boot:{e:murObjIcon('<ellipse class="tw" cx="12.5" cy="18.4" rx="10.5" ry="2.2" opacity=".6"/><path class="tq o" d="M2.5 9.6Q2.5 6.3 6 6.3h8.6q5.6 0 8.4 5.7-2.8 5.7-8.4 5.7H6q-3.5 0-3.5-3.3z"/><path class="tc" d="M4.6 10.1q0-1.8 2-1.8h7.9q4 0 6.2 3.7-2.2 3.7-6.2 3.7H6.6q-2 0-2-1.8z"/><rect class="tr" x="10.6" y="8.3" width="1.8" height="7.4"/><path class="tr" d="M6.2 14.2l9.8-4.9.5 1-9.8 4.9z"/><ellipse class="tr" cx="16.6" cy="9.6" rx="2.2" ry="1" transform="rotate(-27 16.6 9.6)"/>'),n:"boot",seat:1,in:1},
 ligstoel:{e:murObjIcon('<rect class="tb o" x="5.5" y="1.5" width="13" height="21" rx="2.5"/><rect class="tc o" x="7.3" y="3.2" width="9.4" height="5.4" rx="1.6"/><rect class="ta o" x="7.3" y="10" width="9.4" height="10.8" rx="1.2"/><path class="tc" d="M8 12.6h8v2.2H8zM8 16.6h8v2.2H8z"/>'),n:"ligstoel",seat:1},
 water:{e:murObjIcon('<rect class="tk o" x="2" y="4" width="20" height="16" rx="5"/><path class="ln2" d="M5 10q2-2 4 0t4 0 4 0M7 15q2-2 4 0t4 0"/>'),n:"water",ground:1}
};

/* Zelfde voorwerp, ander plaatje per ruimte (alleen het plaatje; in de aanwijzingen blijft het "kast" of "stoel").
   Boekenkast in leesachtige ruimtes, serverkast in de serverruimte, anders een gewone kast. Houten stoel aan tafel, fauteuil in zitruimtes. */
const MKAST_BOEK=["Bibliotheek","Archief","Werkkamer","Kantoor","Directiekamer","Kantoortuin","Woonkamer","Hal","Kiosk","Museumwinkel","Kampwinkel"],
 MSTOEL_EET=["Keuken","Eetkamer","Eetzaal","Terras","Bar","Restaurant","Kantine","Museumcafé","IJssalon","Privézaal","Caravan","Vergaderruimte","Kinderzaal","Receptie","Wachtkamer","Werkkamer","Kantoor"],
 MALT={kast:murObjIcon('<rect class="tb o" x="3.5" y="-1" width="17" height="23" rx="1.2"/><rect class="tc o" x="5.3" y=".8" width="6.3" height="17.6" rx=".6"/><rect class="tc o" x="12.4" y=".8" width="6.3" height="17.6" rx=".6"/><circle class="td" cx="10.2" cy="10" r=".9"/><circle class="td" cx="13.8" cy="10" r=".9"/>'),server:murObjIcon('<rect class="td o" x="3.5" y="-1" width="17" height="23" rx="1.2"/><rect class="tk" x="5.5" y="1" width="13" height="4" rx=".5"/><rect class="tk" x="5.5" y="6.5" width="13" height="4" rx=".5"/><rect class="tk" x="5.5" y="12" width="13" height="4" rx=".5"/><path class="tg" d="M15 2.4h1.6v1.2H15zM15 7.9h1.6v1.2H15zM15 13.4h1.6v1.2H15z"/><path class="ty" d="M12.8 2.4h1.2v1.2h-1.2zM12.8 13.4h1.2v1.2h-1.2z"/>'),eetstoel:murObjIcon('<rect class="tr o" x="5.6" y="1.5" width="2.4" height="20.5" rx=".6"/><rect class="tr o" x="16" y="1.5" width="2.4" height="20.5" rx=".6"/><rect class="tq o" x="5" y="1" width="14" height="4.2" rx="1.4"/><rect class="tq o" x="7" y="7.4" width="10" height="2.2" rx=".8"/><rect class="tr o" x="4.4" y="15.5" width="2.4" height="6.5" rx=".6"/><rect class="tr o" x="17.2" y="15.5" width="2.4" height="6.5" rx=".6"/><rect class="tq o" x="3" y="12.2" width="18" height="4" rx="1.3"/>')};
function murIcon(t,room,scene){if(!scene)return MOBJ[t].e;if(t==="kast"&&!MKAST_BOEK.includes(room))return room==="Serverruimte"?MALT.server:MALT.kast;if(t==="stoel"&&MSTOEL_EET.includes(room))return MALT.eetstoel;return MOBJ[t].e}

/* Lang voorwerp over len vakjes (tafel, bank, bed), getekend in een brede viewBox. */
function murLongIcon(T,len,out,vt){const DISH=(x,y)=>'<ellipse class="tw o2" cx="'+x+'" cy="'+y+'" rx="3.4" ry="2.4"/><ellipse class="tc" cx="'+x+'" cy="'+y+'" rx="1.9" ry="1.2"/>',GLASS=(x,y)=>'<path class="tw o2" d="M'+(x-1.3)+' '+(y-3)+'h2.6l-.4 2.4a.9.9 0 0 1-1.8 0z"/><path class="tw o2" d="M'+x+' '+(y-.4)+'v2.2M'+(x-1)+' '+(y+1.8)+'h2"/>';
 if(vt&&T==="tafel"){const H=24*len,R=(c,x,y,w,h,r)=>'<rect class="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
  /* Tafel zoals in de originele puzzels: blad van bovenaf, voorrand en korte pootjes onderaan; op een lange tafel een bord en een glas. */
  return '<svg class="mobjicon" viewBox="0 0 24 '+H+'" preserveAspectRatio="none" aria-hidden="true">'+R("tb o",4.2,H-7,2.6,5,.5)+R("tb o",17.2,H-7,2.6,5,.5)+R("tb o",2.5,H-10.5,19,4.5,1)+R("ta o",2.5,2.5,19,H-10,1.4)+DISH(12,H/2-5)+GLASS(12,H/2+5)+'</svg>'}
 const W=24*len,R=(c,x,y,w,h,r)=>'<rect class="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';let b;
 if(T==="tafel")b=R("tb o",4.2,17,2.6,5,.5)+R("tb o",W-6.8,17,2.6,5,.5)+R("tb o",2,13.5,W-4,4.5,1)+R("ta o",2,2.5,W-4,12.5,1.4)+DISH(W/2-4,8.6)+GLASS(W/2+5,8.4);
 else if(T==="bank"&&out){b=R("td",6,16.5,1.6,6,.4)+R("td",W-7.6,16.5,1.6,6,.4)+R("td",8.5,10.5,1.2,4,.3)+R("td",W-9.7,10.5,1.2,4,.3)+R("tq o2",5,6.5,W-10,2.4,.8)+R("tq o2",5,10,W-10,2.4,.8)+R("tq o2",4,14,W-8,3,.9)+R("td",3.6,12.3,3,1.6,.6)+R("td",W-6.6,12.3,3,1.6,.6)}
 else if(T==="bank"){b=R("ta o",2,3.5,W-4,6.5,3)+R("tc o",4.5,8.5,W-9,10,3)+R("tb o",1.5,7,4,13,2)+R("tb o",W-5.5,7,4,13,2);for(let k=1;k<len;k++)b+='<path class="ln" d="M'+24*k+' 9.5v8"/>'}
 else if(T==="auto")b='<path class="ta o" d="M3 18v-6l6-1.5 6-6h'+(W-26)+'l6 6 4 1.5v6z"/><path class="tk" d="M16 6.5h'+((W-30)/2)+'v4.5H11.5zM'+(18+(W-30)/2)+' 6.5h'+((W-30)/2-2)+'l4.5 4.5H'+(18+(W-30)/2)+'z"/>'+R("tb",W/2-2,12.5,4,1.4,.6)+'<circle class="td o" cx="11" cy="18.5" r="3.6"/><circle class="td o" cx="'+(W-11)+'" cy="18.5" r="3.6"/><circle class="tc" cx="11" cy="18.5" r="1.4"/><circle class="tc" cx="'+(W-11)+'" cy="18.5" r="1.4"/>';
 else b=R("tc o",2,3,W-4,18,3)+R("tw o",4,5.5,9,13,3.5)+R("ta o",15,3,W-17,18,2.5);
 return '<svg class="mobjicon" viewBox="0 0 '+W+' 24" preserveAspectRatio="none" aria-hidden="true">'+b+'</svg>'}
/* Lidwoord: "de/het" als er precies één van is op het bord (scène-modus), anders "een". */
const MHET=["bed","cadeau","beeld","schilderij","fornuis","kampvuur"];
const murA=(T,u)=>T==="water"?"het":u&&u.includes(T)?(MHET.includes(T)?"het":"de"):"een";
const MLV={1:6,2:7,3:8,4:5,5:6,6:7};
/* Scènes (m6): elke puzzel speelt in één plek met kamers die erbij horen en voorwerpen die in die kamers passen.
   Kamer = [lidwoord+naam, naam, tint, toegestane voorwerpen]. */
const MSCENE=[
 {n:"Het woonhuis",r:[["in de keuken","Keuken",32,["tafel","stoel","kast","prullenbak"]],["in de woonkamer","Woonkamer",260,["bank","tv","stoel","piano","plant","tafel"]],["in de slaapkamer","Slaapkamer",215,["bed","kast"]],["in de badkamer","Badkamer",190,["plant","kast"]],["in de werkkamer","Werkkamer",95,["tafel","stoel","kast"]],["in de hal","Hal",54,["kast","plant","koffer"]],["in de serre","Serre",140,["plant","stoel","tafel"]],["in de logeerkamer","Logeerkamer",320,["bed","kast","tv"]],["in de tuin","Tuin",120,["bank","tafel","boom","struik"]]]},
 {n:"Het station",r:[["op het perron","Perron",205,["bank","plant","prullenbak","lantaarn","koffer"]],["in de wachtkamer","Wachtkamer",150,["stoel","bank","tv"]],["in de stationshal","Stationshal",45,["bank","piano","plant","prullenbak","koffer"]],["in de kiosk","Kiosk",350,["kast","tafel"]],["op het kantoor","Kantoor",260,["tafel","stoel","kast"]],["in de kantine","Kantine",28,["tafel","stoel","tv","prullenbak"]],["in de fietsenstalling","Fietsenstalling",180,["lantaarn","prullenbak"]],["in de personeelsruimte","Personeel",300,["bank","kast","tv"]]]},
 {n:"Het hotel",r:[["in de lobby","Lobby",40,["bank","plant","tafel","piano","koffer","prullenbak"]],["in de bar","Bar",350,["stoel","tafel","tv"]],["in het restaurant","Restaurant",25,["tafel","stoel","plant"]],["in kamer 1","Kamer 1",215,["bed","tv","kast","stoel","koffer"]],["in kamer 2","Kamer 2",160,["bed","tv","kast","stoel","koffer"]],["in de suite","Suite",280,["bed","bank","tv","kast","plant","koffer"]],["in de keuken","Keuken",60,["tafel","kast","prullenbak"]],["in de tuin","Tuin",120,["bank","tafel","boom","struik"]]]},
 {n:"Het kantoor",r:[["in de receptie","Receptie",40,["tafel","plant","stoel","prullenbak"]],["in de vergaderruimte","Vergaderruimte",215,["tafel","stoel","tv"]],["in de kantoortuin","Kantoortuin",150,["tafel","stoel","kast","plant","prullenbak"]],["in de pauzeruimte","Pauzeruimte",30,["bank","tv","tafel","plant"]],["in het archief","Archief",95,["kast"]],["in de directiekamer","Directiekamer",280,["tafel","stoel","kast","bank"]],["in de keuken","Keuken",60,["tafel","stoel","kast","prullenbak"]],["in de serverruimte","Serverruimte",190,["kast","tv"]]]},
 {n:"De verjaardag",r:[["in de woonkamer","Woonkamer",260,["bank","tv","stoel","cadeau","plant","tafel"]],["in de keuken","Keuken",32,["tafel","stoel","kast","prullenbak"]],["in de eetkamer","Eetkamer",45,["tafel","stoel","cadeau"]],["in de tuin","Tuin",120,["bank","tafel","boom","struik"]],["in de hal","Hal",54,["kast","cadeau","plant","koffer"]],["op de zolder","Zolder",300,["kast","bed","cadeau"]],["in de serre","Serre",150,["plant","stoel","tafel"]],["in de bibliotheek","Bibliotheek",20,["kast","stoel","tafel"]]]},
 {n:"Het restaurant",r:[["in de eetzaal","Eetzaal",30,["tafel","stoel","plant"]],["in de keuken","Keuken",60,["fornuis","tafel","kast","prullenbak"]],["aan de bar","Bar",350,["stoel","tafel","tv"]],["op het terras","Terras",30,["tafel","stoel","plant","prullenbak"]],["in de privézaal","Privézaal",280,["tafel","stoel","plant"]],["bij de garderobe","Garderobe",54,["koffer","bank","plant"]],["in de voorraadkamer","Voorraad",95,["kast","prullenbak"]],["in de wijnkelder","Wijnkelder",300,["kast","tafel"]]]},
 {n:"Het museum",r:[["in de schilderijenzaal","Schilderijenzaal",215,["schilderij","bank","plant"]],["in de beeldenzaal","Beeldenzaal",40,["beeld","bank","plant"]],["in de museumwinkel","Museumwinkel",330,["kast","tafel","prullenbak"]],["in de hal","Hal",54,["kast","plant","bank"]],["in de schatkamer","Schatkamer",280,["vitrine","bank"]],["in het museumcafé","Museumcafé",28,["tafel","stoel","plant","prullenbak"]],["in het depot","Depot",95,["kast","beeld","schilderij","vitrine"]],["in de kinderzaal","Kinderzaal",160,["tafel","stoel","vitrine"]],["in de beeldentuin","Beeldentuin",120,["beeld","boom","struik","bank"]]]},
 {n:"De camping",r:[["op het kampeerveld","Kampeerveld",110,["tent","boom","kampvuur"]],["in de caravan","Caravan",215,["bed","tafel","stoel","kast"]],["op het strandje","Strandje",48,["ligstoel","bank","boom"]],["in het toiletgebouw","Toiletgebouw",190,["plant","prullenbak"]],["in de speeltuin","Speeltuin",45,["schommel","bank","boom","prullenbak"]],["bij het kampvuur","Kampvuurplek",20,["kampvuur","bank","boom"]],["in de kampwinkel","Kampwinkel",340,["kast","tafel","prullenbak"]],["bij het meertje","Meertje",140,["water","bank","boom","boot"]],["op de parkeerplaats","Parkeerplaats",215,["auto","lantaarn","prullenbak"]]]},
 {n:"Het park",r:[["op het grasveld","Grasveld",110,["boom","struik","bank","tafel","prullenbak","lantaarn"]],["in de speeltuin","Speeltuin",45,["schommel","bank","boom","prullenbak"]],["bij de vijver","Vijver",140,["bank","boom","struik","lantaarn","water"]],["op het terras","Terras",30,["tafel","stoel","plant","prullenbak"]],["op de parkeerplaats","Parkeerplaats",215,["auto","lantaarn","prullenbak"]],["in het bos","Bos",125,["boom","struik","bank"]],["bij de ijssalon","IJssalon",340,["tafel","stoel","kast","prullenbak"]]]}
];

/* Vloertextuur per kamer (m6): tegels in natte ruimtes en hallen, gras in de tuin, steen buiten, anders planken. */
const MTEX={zand:["Speeltuin","Strandje"],tegel:["Toiletgebouw","Voorraad","Keuken","Badkamer","Hal","Kiosk","Stationshal","Lobby","Receptie","Kantine","Serverruimte","Pauzeruimte"],gras:["Tuin","Grasveld","Bos","Vijver","Kampeerveld","Kampvuurplek","Meertje","Beeldentuin"],steen:["Wijnkelder","Perron","Fietsenstalling","Serre","Terras","Parkeerplaats"]};
const MNORUG=["Voorraad","Wijnkelder","Depot","Schatkamer","Toiletgebouw","Caravan","Archief","Kantoortuin","Personeel","Kantoor","Wachtkamer"];
const murTex=n=>Object.keys(MTEX).find(t=>MTEX[t].includes(n))||"hout";
/* Plattegrond (m6): rechthoekige ruimtes in een snijpatroon, een buitenruimte als strook langs de rand, kleine hoekverschuivingen voor L-vormen. */
const MWRAP=["Tuin","Perron","Fietsenstalling","Parkeerplaats","Beeldentuin"],MSZ={Eetzaal:90,Privézaal:45,Garderobe:25,Voorraad:25,Wijnkelder:30,Schilderijenzaal:80,Beeldenzaal:70,Museumwinkel:45,Schatkamer:45,Museumcafé:50,Depot:30,Kinderzaal:45,Beeldentuin:60,Kampeerveld:90,Caravan:40,Toiletgebouw:30,Strandje:45,Kampvuurplek:35,Kampwinkel:35,Meertje:60,Grasveld:90,Bos:60,Vijver:70,Speeltuin:55,Terras:45,Parkeerplaats:45,IJssalon:40,Woonkamer:90,Kantoortuin:95,Restaurant:85,Wachtkamer:80,Vergaderruimte:75,Lobby:75,Stationshal:80,Suite:70,Eetkamer:60,Zolder:60,Kantoor:60,Directiekamer:55,Keuken:50,Slaapkamer:55,"Kamer 1":50,"Kamer 2":50,Bar:55,Personeel:50,Pauzeruimte:40,Kantine:50,Receptie:45,Werkkamer:45,Logeerkamer:40,Hal:35,Serre:40,Bibliotheek:30,Archief:25,Serverruimte:25,Badkamer:20,Kiosk:20};
function murConn(reg,N,k,skip){const cs=[];reg.forEach((g,i)=>{if(g===k&&i!==skip)cs.push(i)});if(!cs.length)return false;const seen=new Set([cs[0]]),st=[cs[0]];while(st.length){const a=st.pop();for(const y of nb4(a,N))if(y!==skip&&reg[y]===k&&!seen.has(y)){seen.add(y);st.push(y)}}return seen.size===cs.length}
function murPlan(N,K,wrap,R){for(let att=0;att<200;att++){const reg=Array(N*N).fill(-1);let r0=0,r1=N,c0=0,c1=N;
  if(wrap){const w=N>=8&&R()<.4?2:1,sd=R()*4|0,sd2=R()<.45?(R()<.5?(sd+1)%4:(sd+3)%4):-1;
   for(const sdx of sd2<0?[sd]:[sd,sd2]){for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++)if(sdx===0&&r<r0+w||sdx===2&&r>=r1-w||sdx===3&&c<c0+w||sdx===1&&c>=c1-w)reg[r*N+c]=0;
    if(sdx===0)r0+=w;else if(sdx===2)r1-=w;else if(sdx===3)c0+=w;else c1-=w}}
  const base=wrap?1:0,rects=[[r0,r1,c0,c1]],target=K-base;
  while(rects.length<target){const cand=rects.filter(q=>q[1]-q[0]>=4||q[3]-q[2]>=4);if(!cand.length)break;
   const ar=q=>(q[1]-q[0])*(q[3]-q[2]);let x=R()*cand.reduce((t,q)=>t+ar(q),0),q=cand[0];for(const c of cand){x-=ar(c);if(x<0){q=c;break}}
   const h=q[1]-q[0],w=q[3]-q[2],rows=h>=4&&(w<4||h>w||h===w&&R()<.5),d=rows?h:w,a=Math.min(d-2,Math.max(2,Math.round(d*(.35+.3*R()))));
   rects.splice(rects.indexOf(q),1,rows?[q[0],q[0]+a,q[2],q[3]]:[q[0],q[1],q[2],q[2]+a],rows?[q[0]+a,q[1],q[2],q[3]]:[q[0],q[1],q[2]+a,q[3]])}
  if(rects.length!==target)continue;
  shuf(rects,R).forEach((q,k)=>{for(let r=q[0];r<q[1];r++)for(let c=q[2];c<q[3];c++)reg[r*N+c]=base+k});
  for(let t=0;t<3;t++){const i=R()*N*N|0,A=reg[i];if(A<base)continue;const bs=[...new Set(nb4(i,N).map(y=>reg[y]).filter(g=>g!==A&&g>=base))];if(!bs.length)continue;
   const sz=reg.filter(g=>g===A).length;if(sz<5||nb4(i,N).filter(y=>reg[y]===A).length>2||!murConn(reg,N,A,i))continue;reg[i]=bs[R()*bs.length|0]}
  const sz=Array(K).fill(0);reg.forEach(g=>sz[g]++);if(Math.min(...sz)>=4&&Math.max(...sz)<=N*N*.4&&sz.every((_,k)=>murConn(reg,N,k,-1)))return reg}}
/* Logische plattegrond, elke keer anders: een eventuele buitenstrook (tuin, perron, stalling) langs een rand, een eventuele hal als gang
   dwars door het huis, en de overige kamers als rechthoeken waarvan de grootte past bij de functie. Kamers die bij elkaar horen
   (keuken en eetkamer, badkamer en slaapkamer) liggen zoveel mogelijk naast elkaar. */
const MADJ=[["Keuken","Woonkamer"],["Keuken","Eetkamer"],["Eetkamer","Woonkamer"],["Badkamer","Slaapkamer"],["Slaapkamer","Logeerkamer"],["Serre","Woonkamer"],["Werkkamer","Woonkamer"],
 ["Kiosk","Stationshal"],["Wachtkamer","Stationshal"],["Kantine","Personeel"],["Kantoor","Personeel"],["Lobby","Bar"],["Bar","Restaurant"],["Restaurant","Keuken"],["Kamer 1","Kamer 2"],["Kamer 2","Suite"],
 ["Receptie","Kantoortuin"],["Vergaderruimte","Directiekamer"],["Pauzeruimte","Keuken"],["Archief","Serverruimte"],["Bibliotheek","Woonkamer"],["Zolder","Slaapkamer"],
 ["Eetzaal","Keuken"],["Eetzaal","Bar"],["Eetzaal","Terras"],["Keuken","Voorraad"],["Voorraad","Wijnkelder"],["Garderobe","Eetzaal"],["Privézaal","Eetzaal"],
 ["Schilderijenzaal","Beeldenzaal"],["Beeldenzaal","Schatkamer"],["Museumwinkel","Museumcafé"],["Beeldenzaal","Beeldentuin"],["Kinderzaal","Museumcafé"],["Depot","Schatkamer"],
 ["Kampeerveld","Kampvuurplek"],["Strandje","Meertje"],["Caravan","Kampeerveld"],["Toiletgebouw","Kampwinkel"],["Speeltuin","Kampeerveld"],["Parkeerplaats","Kampwinkel"]];
function murLogPlan(N,K,scn,R){
 for(let att=0;att<40;att++){
  const pick=[0,1,2].concat(shuf([...Array(scn.r.length).keys()].slice(3),R)).slice(0,K).map(k=>scn.r[k][1]),reg=Array(N*N).fill(-1),names=[],
   put=(nm,x0,y0,x1,y1)=>{const k=names.length;names.push(nm);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)reg[y*N+x]=k};
  let x0=0,y0=0,x1=N,y1=N;const rest=[];
  for(const nm of pick){if(MWRAP.includes(nm)&&!names.length){const t=N>=7&&R()<.4?2:1,sd=R()*4|0;
    if(sd===0){put(nm,0,0,N,t);y0=t}else if(sd===1){put(nm,0,N-t,N,N);y1=N-t}else if(sd===2){put(nm,0,0,t,N);x0=t}else{put(nm,N-t,0,N,N);x1=N-t}}else rest.push(nm)}
  /* Rangschik de kamers zo dat buren in de lijst naast elkaar komen; opeenvolgende kamers belanden zo in hetzelfde deel van het huis. */
  const adj=(a,b)=>MADJ.some(p=>p[0]===a&&p[1]===b||p[0]===b&&p[1]===a),hal=rest.indexOf("Hal")>=0&&R()<.85?"Hal":null,todo=shuf(rest.filter(n=>n!==hal),R),seq=[todo.shift()];
  while(todo.length){const k=todo.findIndex(n=>adj(seq[seq.length-1],n)),nx=k>=0?todo.splice(k,1)[0]:todo.shift();seq.push(nx)}
  const W=n=>(MSZ[n]||50)*(0.8+R()*.4);let ok=true;
  const split=(it,a,b,c,d)=>{if(!ok)return;if(it.length===1){if((c-a)*(d-b)<3){ok=false;return}put(it[0],a,b,c,d);return}
   const tot=it.reduce((m,n)=>m+W(n),0),ws=it.map(W);let best=1,bd=9;
   for(let k=1;k<it.length;k++){const f=ws.slice(0,k).reduce((m,v)=>m+v,0)/ws.reduce((m,v)=>m+v,0),dd=Math.abs(f-.5)+R()*.15;if(dd<bd){bd=dd;best=k}}
   const L=it.slice(0,best),Rr=it.slice(best),f=L.reduce((m,n)=>m+W(n),0)/(L.reduce((m,n)=>m+W(n),0)+Rr.reduce((m,n)=>m+W(n),0)),wd=c-a,ht=d-b;
   const vert=wd>ht||wd===ht&&R()<.5,len=vert?wd:ht,need=g=>g.length>1?3:2;
   let cut=Math.round(len*f);cut=Math.max(need(L),Math.min(len-need(Rr),cut));if(cut<need(L)||len-cut<need(Rr)){ok=false;return}
   if(vert){split(L,a,b,a+cut,d);split(Rr,a+cut,b,c,d)}else{split(L,a,b,c,b+cut);split(Rr,a,b+cut,c,d)}};
  if(hal){const w=x1-x0,h=y1-y0,vert=w>h||w===h&&R()<.5,len=vert?w:h;if(len<5)continue;const p=2+(R()*(len-4)|0);
   const f=p/(len-1),n1=Math.max(1,Math.min(seq.length-1,Math.round(seq.length*f)));
   if(vert){put(hal,x0+p,y0,x0+p+1,y1);split(seq.slice(0,n1),x0,y0,x0+p,y1);split(seq.slice(n1),x0+p+1,y0,x1,y1)}
   else{put(hal,x0,y0+p,x1,y0+p+1);split(seq.slice(0,n1),x0,y0,x1,y0+p);split(seq.slice(n1),x0,y0+p+1,x1,y1)}}
  else split(seq,x0,y0,x1,y1);
  if(!ok||reg.includes(-1))continue;
  const sz=names.map((_,k)=>reg.filter(g=>g===k).length);if(Math.min(...sz)<3||Math.max(...sz)>N*N*.42)continue;
  return{reg,names}}
 return null}
/* Inrichting per kamer: elk voorwerp op een logische plek (bed met het hoofdeinde tegen de muur, bank met de rug tegen de muur en de tv ertegenover,
   stoelen rond de tafel, planten en bomen in hoeken). Personen (occ) staan nooit op een voorwerp waar je niet op kunt zitten. */
const MFUR={Woonkamer:[["bank","bank",1,1],["tv","facing",1,1],["tafel","tafel",0,1],["stoel","around",1,2],["plant","corner",1,1],["piano","wall",0,1]],
 Slaapkamer:[["bed","bed",1,1],["kast","wall",1,1],["plant","corner",0,1]],
 Logeerkamer:[["bed","bed",1,1],["kast","wall",0,1],["tv","wall",0,1]],
 Keuken:[["tafel","tafel",1,1],["stoel","around",2,3],["kast","wall",1,2],["prullenbak","corner",0,1]],
 Badkamer:[["kast","wall",1,1],["plant","corner",0,1]],
 Werkkamer:[["tafel","tafel",1,1],["stoel","around",1,1],["kast","wall",1,2]],
 Hal:[["kast","wall",1,1],["koffer","wall",0,1],["plant","corner",0,1]],
 Serre:[["plant","corner",1,2],["tafel","tafel",1,1],["stoel","around",1,2]],
 Perron:[["lantaarn","wall",1,2],["bank","bank",0,1],["prullenbak","corner",0,1],["koffer","wall",0,1]],
 Wachtkamer:[["bank","bank",1,1],["tv","facing",0,1],["stoel","wall",1,2],["plant","corner",0,1]],
 Stationshal:[["bank","bank",0,1],["plant","corner",1,1],["piano","wall",0,1],["prullenbak","wall",0,1],["koffer","wall",0,1]],
 Kiosk:[["tafel","tafel",1,1],["kast","wall",1,2]],
 Kantoor:[["tafel","tafel",1,1],["stoel","around",1,2],["kast","wall",1,1]],
 Kantine:[["tafel","tafel",1,1],["stoel","around",2,3],["tv","wall",0,1],["prullenbak","corner",0,1]],
 Fietsenstalling:[["lantaarn","corner",1,1],["prullenbak","wall",0,1]],
 Personeel:[["bank","bank",1,1],["tv","facing",0,1],["kast","wall",0,1]],
 Lobby:[["bank","bank",1,1],["tafel","near",0,1],["plant","corner",1,2],["piano","wall",0,1],["koffer","wall",0,1]],
 Bar:[["tafel","tafel",1,1],["stoel","around",2,3],["tv","wall",0,1]],
 Restaurant:[["tafel","tafel",1,2],["stoel","around",2,4],["plant","corner",0,1]],
 "Kamer 1":[["bed","bed",1,1],["kast","wall",0,1],["tv","wall",0,1],["koffer","wall",0,1]],
 "Kamer 2":[["bed","bed",1,1],["kast","wall",0,1],["tv","wall",0,1],["koffer","wall",0,1]],
 Suite:[["bed","bed",1,1],["bank","bank",0,1],["tv","facing",0,1],["plant","corner",0,1],["koffer","wall",0,1]],
 Receptie:[["tafel","tafel",1,1],["stoel","around",1,1],["plant","corner",1,1],["prullenbak","corner",0,1]],
 Vergaderruimte:[["tafel","tafel",1,1],["stoel","around",2,4],["tv","wall",0,1]],
 Kantoortuin:[["tafel","tafel",1,2],["stoel","around",2,3],["kast","wall",0,1],["plant","corner",1,1],["prullenbak","corner",0,1]],
 Pauzeruimte:[["bank","bank",1,1],["tv","facing",0,1],["tafel","tafel",0,1],["plant","corner",0,1]],
 Archief:[["kast","wall",2,3]],
 Directiekamer:[["tafel","tafel",1,1],["stoel","around",1,2],["kast","wall",1,1],["bank","bank",0,1]],
 Serverruimte:[["kast","wall",2,3],["tv","wall",0,1]],
 Eetkamer:[["tafel","tafel",1,1],["stoel","around",2,4],["cadeau","wall",0,1]],
 Zolder:[["kast","wall",1,1],["bed","bed",0,1],["cadeau","corner",1,2]],
 Bibliotheek:[["kast","wall",2,3],["stoel","wall",1,1],["tafel","tafel",0,1]],
 "De verjaardag|Woonkamer":[["bank","bank",1,1],["tv","facing",0,1],["tafel","tafel",0,1],["stoel","around",1,2],["cadeau","wall",1,2],["plant","corner",0,1]],
 "De verjaardag|Hal":[["kast","wall",1,1],["cadeau","wall",1,1],["plant","corner",0,1]],
 Grasveld:[["boom","corner",1,2],["bank","bank",0,1],["tafel","near",0,1],["struik","wall",0,1],["prullenbak","wall",0,1],["lantaarn","wall",0,1]],
 Speeltuin:[["schommel","wall",1,2],["bank","bank",0,1],["boom","corner",0,1],["prullenbak","corner",0,1]],
 Vijver:[["bank","bank",0,1],["boom","corner",1,1],["struik","wall",0,1],["lantaarn","wall",0,1]],
 Terras:[["tafel","tafel",1,2],["stoel","around",2,3],["plant","corner",0,1]],
 Parkeerplaats:[["auto","bank",1,2],["lantaarn","corner",0,1],["prullenbak","wall",0,1]],
 Bos:[["boom","wall",2,3],["struik","wall",1,2],["bank","bank",0,1]],
 IJssalon:[["kast","wall",1,1],["tafel","tafel",1,1],["stoel","around",1,2]],
 Tuin:[["boom","corner",1,2],["bank","bank",0,1],["tafel","near",0,1],["struik","wall",1,2]],
 Eetzaal:[["tafel","tafel",1,2],["stoel","around",2,4],["plant","corner",0,1]],
 "Het restaurant|Keuken":[["fornuis","wall",1,2],["kast","wall",1,1],["tafel","mid",0,1],["prullenbak","corner",0,1]],
 "Het restaurant|Bar":[["tafel","tafel",1,1],["stoel","around",2,3],["tv","wall",0,1]],
 Privézaal:[["tafel","tafel",1,1],["stoel","around",2,3],["plant","corner",0,1]],
 Garderobe:[["koffer","wall",1,2],["bank","bank",0,1],["plant","corner",0,1]],
 Voorraad:[["kast","wall",1,3],["prullenbak","corner",0,1]],
 Wijnkelder:[["kast","wall",1,2],["tafel","mid",0,1]],
 Schilderijenzaal:[["schilderij","wall",2,3],["bank","bank",1,1],["plant","corner",0,1]],
 Beeldenzaal:[["beeld","mid",1,2],["beeld","corner",0,1],["bank","bank",0,1],["plant","corner",0,1]],
 Museumwinkel:[["kast","wall",1,2],["tafel","tafel",1,1],["prullenbak","corner",0,1]],
 "Het museum|Hal":[["plant","corner",1,1],["bank","bank",0,1],["kast","wall",0,1]],
 Schatkamer:[["vitrine","mid",1,2],["vitrine","wall",0,1],["bank","bank",0,1]],
 Museumcafé:[["tafel","tafel",1,1],["stoel","around",2,3],["plant","corner",0,1],["prullenbak","corner",0,1]],
 Depot:[["kast","wall",1,2],["beeld","corner",0,1],["schilderij","wall",0,1],["vitrine","wall",0,1]],
 Kinderzaal:[["tafel","tafel",1,1],["stoel","around",1,3],["vitrine","wall",0,1]],
 Beeldentuin:[["beeld","mid",1,2],["boom","corner",1,1],["struik","wall",0,1],["bank","bank",0,1]],
 Kampeerveld:[["tent","corner",1,2],["tent","wall",0,1],["kampvuur","mid",0,1],["boom","corner",0,1]],
 Caravan:[["bed","bed",1,1],["tafel","tafel",0,1],["stoel","around",0,2],["kast","wall",0,1]],
 Strandje:[["ligstoel","wall",1,1],["bank","bank",0,1],["boom","corner",0,1]],
 Toiletgebouw:[["prullenbak","corner",1,1],["plant","corner",0,1]],
 Kampvuurplek:[["kampvuur","mid",1,1],["bank","bank",1,2],["boom","corner",0,1]],
 Kampwinkel:[["kast","wall",1,2],["tafel","tafel",0,1],["prullenbak","corner",0,1]],
 Meertje:[["bank","bank",0,1],["boom","corner",1,1],["boot","shore",0,1]]};
function murFurnish(N,reg,rooms,occ,lab,R,sn,pre,skip){const obj=pre?pre.slice():Array(N*N).fill(null),mo={},D=[[-1,0],[1,0],[0,-1],[0,1]],
  at=(i,d)=>{const r=(i/N|0)+D[d][0],c=i%N+D[d][1];return r<0||c<0||r>=N||c>=N?-1:r*N+c},
  wall=(i,d)=>{const j=at(i,d);return j<0||reg[j]!==reg[i]},wl=i=>[0,1,2,3].filter(d=>wall(i,d)).length,
  ok=(i,T)=>i>=0&&!obj[i]&&!lab.has(i)&&!(skip&&skip.has(i))&&(MOBJ[T].seat||!occ.has(i)),
  crowd=i=>[0,1,2,3].some(d=>{const j=at(i,d);return j>=0&&obj[j]}),pick0=a=>a.length?a[R()*a.length|0]:null;
 /* Zitmeubels komen vaak onder een persoon, zodat "zat op een ..." iets zegt. */
 let seatT=false;const pick=a=>{const h=seatT&&R()<.65?a.filter(x=>Array.isArray(x)?x[4].some(j=>occ.has(j)):occ.has(x)):[];return pick0(h.length?h:a)};
 for(let k=0;k<rooms.length;k++){const cells=[...Array(N*N).keys()].filter(i=>reg[i]===k),rc=MFUR[sn+"|"+rooms[k][1]]||MFUR[rooms[k][1]];if(!rc)return null;
  let budget=Math.max(2,Math.round(cells.length*.4)),bk=null;
  for(const[T,sl,mn,mx]of rc){const n=mn+(R()*(mx-mn+1)|0);
   seatT=!!MOBJ[T].seat;for(let a=0;a<n&&(a<mn||budget>0);a++){let done=false;
    if(sl==="bank"||sl==="bed"){const opt=[];
     for(const i of cells)for(let d=0;d<4;d++){if(!wall(i,d))continue;
      if(sl==="bank"){const outd=T==="auto"||["gras","zand","steen"].includes(murTex(rooms[k][1]));if(outd&&d>1)continue;const L=T==="auto"?2:cells.length>=12&&R()<.5?3:2,dir=d<2?1:N,cs=[];for(let q=0;q<L;q++){const j=i+q*dir;if(q&&(d<2?(j%N!==i%N+q):false))break;if(j>=N*N||reg[j]!==k||!ok(j,T)||!wall(j,d))break;cs.push(j)}
       if(cs.length===L)opt.push([i,d<2?"h":"v",L,!outd&&(d===1||d===2)?1:0,cs,d])}
      else{const od=d^1,j=at(i,od);if(j>=0&&reg[j]===k&&ok(i,T)&&ok(j,T)){const v=d<2,st=d===1||d===3?j:i;opt.push([st,v?"v":"h",2,d===1||d===3?1:0,[i,j],wl(i)+wl(j)>=3?1:0])}}}
     const b0=opt.filter(o=>!o[4].some(crowd)),b1=sl==="bed"?b0.filter(o=>o[5]):b0,o=pick(b1.length?b1:b0.length?b0:opt);
     if(o){if(sl==="bank")bk=[o[4],o[5]];o[4].forEach(j=>{obj[j]={t:T,m:1}});mo[o[0]]=o[3]?[o[1],o[2],1]:[o[1],o[2]];done=true;budget-=o[2]}}
    else if(sl==="tafel"||sl==="mid"){const mid=cells.filter(i=>ok(i,T)&&wl(i)===0&&!crowd(i)),w1=cells.filter(i=>ok(i,T)&&wl(i)===1&&!crowd(i)),any=cells.filter(i=>ok(i,T)&&!crowd(i)),i=pick(mid.length?mid:w1.length?w1:any);
     if(i!=null){const j=[3,1].map(d=>at(i,d)).find(j=>j>=0&&reg[j]===k&&ok(j,T)&&wl(j)===0&&!crowd(j));
      if(sl==="tafel"&&j!=null&&cells.length>=12&&R()<.6){obj[i]={t:T,m:1};obj[j]={t:T,m:1};mo[i]=[j===i+1?"h":"v",2];budget-=2}else{obj[i]={t:T};budget--}done=true}}
    else if(sl==="facing"){if(!bk)break;const cand=[];for(const b of bk[0]){let j=b,n2=0;while(!wall(j,bk[1]^1)){j=at(j,bk[1]^1);n2++}if(n2>=2&&ok(j,T))cand.push(j)}
     const i=pick(cand);if(i!=null){obj[i]={t:T};budget--;done=true}}
    else{const tg=sl==="around"?"tafel":sl==="facing"?"bank":sl==="near"?"bank":sl==="shore"?"water":null,tc=tg?cells.filter(i=>obj[i]&&obj[i].t===tg):[];if(tg&&!tc.length)break;
     const cand=cells.filter(i=>ok(i,T)&&(sl==="corner"?wl(i)>=2:sl==="wall"?wl(i)>=1&&!crowd(i):sl==="around"||sl==="shore"?tc.some(j=>[0,1,2,3].some(d=>at(j,d)===i)):sl==="near"?tc.some(j=>[0,1,2,3].some(d=>at(j,d)===i))&&!crowd(i)||tc.some(j=>[0,1,2,3].some(d=>at(j,d)===i)):
      tc.some(j=>((j/N|0)===(i/N|0)||j%N===i%N)&&Math.abs((j/N|0)-(i/N|0))+Math.abs(j%N-i%N)>=2)&&wl(i)>=1));
     const pref=sl==="corner"?cand.filter(i=>!crowd(i)):cand,i=pick(pref.length?pref:cand);if(i!=null){obj[i]={t:T};budget--;done=true}}
    if(!done)break}}}
 return{obj,mo}}
/* Park: ondergrond per vakje (1 pad, 2 zand) en een vijver (water, daar kan niemand staan). Het pad loopt als een lijn met één bocht over de buitenruimtes. */
function murGround(N,reg,rooms,occ,lab,R){const gr=Array(N*N).fill(0),pre=Array(N*N).fill(null),nm=i=>rooms[reg[i]][1],out=i=>["Grasveld","Bos","Vijver","Kampeerveld","Meertje"].includes(nm(i)),
  nb=i=>[[-1,0],[1,0],[0,-1],[0,1]].map(([a,b])=>{const r=(i/N|0)+a,c=i%N+b;return r<0||c<0||r>=N||c>=N?-1:r*N+c}).filter(j=>j>=0);
 reg.forEach((k,i)=>{if(nm(i)==="Speeltuin"||nm(i)==="Strandje")gr[i]=2});
 const vk=rooms.findIndex(r=>r[1]==="Vijver"||r[1]==="Meertje");if(vk>=0){const free=i=>reg[i]===vk&&!occ.has(i)&&!lab.has(i)&&!pre[i],st=shuf([...Array(N*N).keys()].filter(free),R)[0];
  if(st!=null){const w=[st];pre[st]={t:"water"};const n=2+(R()*3|0);for(let a=0;a<20&&w.length<n;a++){const j=shuf(nb(w[R()*w.length|0]).filter(free),R)[0];if(j!=null){w.push(j);pre[j]={t:"water"}}}
   if(R()<.6){const b=shuf(w.flatMap(nb).filter(j=>free(j)),R)[0];if(b!=null)gr[b]=2}}}
 let best=null;for(let att=0;att<12;att++){const v=R()<.5,l=1+(R()*(N-2)|0),bend=R()<.5?-1:1+(R()*(N-2)|0),l2=1+(R()*(N-2)|0),cs=[];
  for(let a=0;a<N;a++){const i=v?a*N+l:l*N+a;if(bend>=0&&a===bend){const fr=Math.min(l,l2),to=Math.max(l,l2);for(let b=fr;b<=to;b++)cs.push(v?a*N+b:b*N+a);break}cs.push(i)}
  if(bend>=0){const a0=bend;for(let a=a0+1;a<N;a++)cs.push(v?a*N+l2:l2*N+a)}
  const ok=cs.filter(i=>out(i)&&!pre[i]);if(!best||ok.length>best.length)best=ok}
 if(best&&best.length>=3)best.forEach(i=>{gr[i]=1});
 return{gr,pre,skip:new Set(gr.map((g,i)=>g===1?i:-1).filter(i=>i>=0))}}
function murRooms(N,K,R){for(let att=0;att<300;att++){const reg=Array(N*N).fill(-1);shuf([...Array(N*N).keys()],R).slice(0,K).forEach((c,k)=>{reg[c]=k});
  let free=N*N-K;while(free>0){const fr=[];for(let i=0;i<N*N;i++)if(reg[i]<0)for(const y of nb4(i,N))if(reg[y]>=0)fr.push([i,reg[y]]);const[i,g]=fr[R()*fr.length|0];reg[i]=g;free--}
  const sz=Array(K).fill(0);reg.forEach(g=>sz[g]++);if(Math.min(...sz)>=3&&Math.max(...sz)<=Math.ceil(N*N/K*1.5))return reg}
 return null}
/* Aangrenzende kamers moeten duidelijk verschillende kleuren hebben: schuif een tint op als hij te dicht bij een buur zit. */
/* Natuurlijke kleuren: buiten en groen blijven kloppen met de ondergrond (tint, verzadiging). */
const MTHEME=[350,215,270,28,175,325];
const MNAT={Kampeerveld:[105,45],Kampvuurplek:[95,40],Meertje:[150,36],Strandje:[44,58],Beeldentuin:[110,42],Grasveld:[105,45],Bos:[128,34],Vijver:[150,36],Speeltuin:[42,58],Terras:[30,16],Parkeerplaats:[215,8],Tuin:[108,45],Serre:[140,38],Perron:[215,9],Fietsenstalling:[35,10]};
function murSpread(reg,h0,N,fx){fx=fx||[];const h=h0.slice(),dist=(a,b)=>{const d=Math.abs(a-b)%360;return Math.min(d,360-d)},nbr=h.map(()=>new Set());
 reg.forEach((k,i)=>{if(i%N<N-1&&reg[i+1]!==k){nbr[k].add(reg[i+1]);nbr[reg[i+1]].add(k)}if(i+N<reg.length&&reg[i+N]!==k){nbr[k].add(reg[i+N]);nbr[reg[i+N]].add(k)}});
 for(let k=0;k<h.length;k++)for(let t=0;t<6;t++){const j=[...nbr[k]].find(j=>j<k&&dist(h[j],h[k])<50&&!(fx[j]&&fx[k]));if(j==null)break;const s=fx[k]?j:k;h[s]=(h[s]+70)%360}return h}
const murN=(a,M)=>nb4(a,M.N).filter(j=>M.reg[j]===M.reg[a]);
/* Algemene aanwijzingen (m6): b = "precies één persoon naast een X", e = "precies één lege ruimte", m = "precies een man en een vrouw in kamer k". */
const murBeside=(i,T,M)=>murN(i,M).some(y=>M.obj[y]&&M.obj[y].t===T);
function murGenTxt(g,u,rooms){if(g.t==="m")return`Er waren precies een man en een vrouw ${rooms[g.k][0]}.`;return g.t==="b"?`Er was precies één persoon naast ${murA(g.T,u)} ${MOBJ[g.T].n}.`:"Er was precies één lege ruimte."}
/* Muur aan zijde d (0 noord, 1 zuid, 2 west, 3 oost): rand van het bord of een andere ruimte. */
const murWall=(a,d,M)=>{const N=M.N,r=(a/N|0)+[-1,1,0,0][d],c=a%N+[0,0,-1,1][d];return r<0||c<0||r>=N||c>=N||M.reg[r*N+c]!==M.reg[a]};
const murFree=(i,M)=>!M.obj[i]||!!MOBJ[M.obj[i].t].seat;
/* Is aanwijzing c waar, met pos[persoon]=vakje? */
function murE(c,pos,M){const N=M.N,a=pos[c.p],ra=a/N|0,ca=a%N,rg=M.reg,ob=M.obj,b=c.x!=null?pos[c.x]:-1,rb=b/N|0,cb=b%N;
 switch(c.t){case"room":return rg[a]===c.k;case"notroom":return rg[a]!==c.k;
  case"sit":return!!ob[a]&&ob[a].t===c.T;
  case"nobj":return murN(a,M).some(j=>ob[j]&&ob[j].t===c.T);
  case"lobj":for(let j=0;j<N;j++){const q=c.d?j*N+ca:ra*N+j;if(q!==a&&rg[q]===rg[a]&&ob[q]&&ob[q].t===c.T)return true}return false;
  case"corner":return(ra===0||ra===N-1)&&(ca===0||ca===N-1);case"tb":return ra===0||ra===N-1;case"lr":return ca===0||ca===N-1;
  case"row":return ra===c.k;case"col":return ca===c.k;
  case"np":return Math.abs(ra-rb)+Math.abs(ca-cb)===1&&rg[a]===rg[b];case"same":return rg[a]===rg[b];case"nsame":return rg[a]!==rg[b];
  case"rooms":return c.ks.includes(rg[a]);case"rug":return!!(M.fl&&M.fl[a]);case"norug":return!(M.fl&&M.fl[a]);case"dc":return ca-cb===c.d;case"dr":return ra-rb===c.d;
  case"hi":return ra<rb;case"lo":return ra>rb;case"le":return ca<cb;case"ri":return ca>cb;
  case"gr":return(M.gr?M.gr[a]:0)===c.g;case"ngr":return(M.gr?M.gr[a]:0)!==c.g;
  case"rcorner":return(murWall(a,0,M)||murWall(a,1,M))&&(murWall(a,2,M)||murWall(a,3,M));case"rmid":return![0,1,2,3].some(d=>murWall(a,d,M));
  case"empty":return!ob[a];case"robj":return ob.some((o,j)=>o&&o.t===c.T&&rg[j]===rg[a]);case"nrobj":return!ob.some((o,j)=>o&&o.t===c.T&&rg[j]===rg[a]);
  case"cw":return ca===c.k;case"ce":return N-1-ca===c.k;case"cn":return ra===c.k;case"cs":return N-1-ra===c.k;
  case"diag":return Math.abs(ra-rb)===1&&Math.abs(ca-cb)===1&&rg[a]===rg[b];case"osame":return!!ob[a]&&!!ob[b]&&ob[a].t===ob[b].t&&!!MOBJ[ob[a].t].seat;
  case"alone":return pos.every((q,o)=>o===c.p||q==null||rg[q]!==rg[a]);case"nalone":return pos.some((q,o)=>o!==c.p&&q!=null&&rg[q]===rg[a])}
 return true}
/* Menselijke oplosser. Geeft per persoon de nog mogelijke vakjes, en (met o.why) per persoon de redenen waarom vakjes afvielen.
   Stappen: 1 losse aanwijzingen en bezette rijen/kolommen; 2 + aanwijzingen over twee personen, alleen/niet alleen, het slachtoffer;
   3 + "in deze rij/kolom kan alleen X nog"; 4 + paren;
   5 + "stel dat": heeft iemand nog 2 of 3 plekken, probeer er één en kijk of het dan met stap 1-4 vastloopt. */
function murSolve(M,cl,o){o=o||{};const N=M.N,V=M.V,st=o.st||4,rg=M.reg,R=i=>i/N|0,C=i=>i%N;
 const D=[];for(let p=0;p<N;p++)D.push(o.D0?o.D0[p].slice():o.fix&&o.fix[p]>=0?[o.fix[p]]:[...Array(N*N).keys()].filter(i=>murFree(i,M)));
 const W=o.why?D.map(()=>[]):null,U=o.why?D.map(()=>new Set()):null,X=o.why?D.map(()=>({})):null,pos=[];
 const ord=[];D.forEach((d,p)=>{if(d.length===1)ord.push(p)});
 const cut=(p,keep,r,cj)=>{const a=D[p].filter(keep);if(a.length===D[p].length)return false;if(X)(X[p][r]=X[p][r]||[]).push(...D[p].filter(i=>!a.includes(i)));D[p]=a;if(a.length===1&&!ord.includes(p))ord.push(p);if(W){if(!W[p].includes(r))W[p].push(r);if(cj!=null)U[p].add(cj)}return true};
 const roomsOf=p=>new Set(D[p].map(i=>rg[i]));
 for(let it=0;it<300;it++){let ch=false;
  for(let p=0;p<N;p++)if(D[p].length===1){const x=D[p][0];for(let q=0;q<N;q++)if(q!==p)ch=cut(q,i=>R(i)!==R(x)&&C(i)!==C(x),"@"+p)||ch}
  cl.forEach((c,j)=>{if(c.x!=null||c.t==="alone"||c.t==="nalone")return;ch=cut(c.p,i=>{pos[c.p]=i;return murE(c,pos,M)},"#"+j,j)||ch});
  if(st>=2){
   cl.forEach((c,j)=>{if(c.x==null)return;for(const[u,v]of[[c.p,c.x],[c.x,c.p]]){const dv=D[v].length<=3?"|"+v+"|"+D[v].join(","):"";
     ch=cut(u,i=>D[v].some(y=>{if(R(y)===R(i)||C(y)===C(i))return false;pos[u]=i;pos[v]=y;return murE(c,pos,M)}),"#"+j+dv,j)||ch}});
   cl.forEach((c,j)=>{if(c.t==="alone"){/* Leg vast wie de ruimte al bezet: "Gwen kan alleen nog in de kantoortuin staan, dus Finn niet." */
      for(let q=0;q<N;q++){if(q===c.p)continue;const rq=roomsOf(q);if(rq.size===1){const k=[...rq][0];ch=cut(c.p,i=>rg[i]!==k,"#"+j+"|"+q+"|R"+k,j)||ch}}
      const rs=roomsOf(c.p);if(rs.size===1){const k=[...rs][0];for(let q=0;q<N;q++)if(q!==c.p)ch=cut(q,i=>rg[i]!==k,"#"+j+"|"+c.p+"|S"+k,j)||ch}}
    else if(c.t==="nalone")ch=cut(c.p,i=>D.some((d,q)=>q!==c.p&&d.some(y=>rg[y]===rg[i]&&R(y)!==R(i)&&C(y)!==C(i))),"#"+j,j)||ch});
   (M.gc||[]).forEach((g,j)=>{
    if(g.t==="b"){const bs=i=>murBeside(i,g.T,M),sr=[],ps=[];for(let q=0;q<N;q++){if(D[q].every(bs))sr.push(q);if(D[q].some(bs))ps.push(q)}
     if(sr.length===1)for(let q=0;q<N;q++)if(q!==sr[0])ch=cut(q,i=>!bs(i),"G|"+j+"|a|"+sr[0])||ch;
     if(ps.length===1)ch=cut(ps[0],bs,"G|"+j+"|b")||ch}
    else if(g.t==="m"){for(const s of["m","v"]){const of=[];for(let q=0;q<N;q++)if(M.sx[q]===s)of.push(q);
      const sr=of.filter(q=>D[q].every(y=>rg[y]===g.k)),ps=of.filter(q=>D[q].some(y=>rg[y]===g.k));
      if(sr.length===1)for(const q of of)if(q!==sr[0])ch=cut(q,i=>rg[i]!==g.k,"G|"+j+"|ma|"+sr[0]+"|"+s)||ch;
      if(ps.length===1)ch=cut(ps[0],i=>rg[i]===g.k,"G|"+j+"|mb|"+s)||ch}}
    else{const K=Math.max(...rg)+1,can=[];for(let k=0;k<K;k++){let any=false,sure=false;for(let q=0;q<N;q++){if(D[q].some(y=>rg[y]===k))any=true;if(D[q].every(y=>rg[y]===k))sure=true}if(!sure)can.push({k,any})}
     const none=can.filter(x=>!x.any);
     if(can.length===1)for(let q=0;q<N;q++)ch=cut(q,i=>rg[i]!==can[0].k,"G|"+j+"|a|"+can[0].k)||ch;
     if(none.length===1)for(let k=0;k<K;k++){if(k===none[0].k)continue;const who=[];for(let q=0;q<N;q++)if(D[q].some(y=>rg[y]===k))who.push(q);if(who.length===1)ch=cut(who[0],i=>rg[i]===k,"G|"+j+"|b|"+k)||ch}}});
   const sure=k=>{const a=[];for(let q=0;q<V;q++)if(D[q].every(y=>rg[y]===k))a.push(q);return a},poss=k=>{const a=[];for(let q=0;q<V;q++)if(D[q].some(y=>rg[y]===k))a.push(q);return a};
   ch=cut(V,i=>sure(rg[i]).length<2,"V2")||ch;ch=cut(V,i=>poss(rg[i]).length>0,"V0")||ch;
   const vr=roomsOf(V);if(vr.size===1){const k=[...vr][0],ps=poss(k),cs=sure(k);
    if(ps.length===1)ch=cut(ps[0],i=>rg[i]===k,"V1|"+k)||ch;
    if(cs.length===1)for(let q=0;q<V;q++)if(q!==cs[0])ch=cut(q,i=>rg[i]!==k,"V3|"+k+"|"+cs[0])||ch}}
  if(st>=3)for(const dim of[0,1]){const key=dim?C:R;
   for(let l=0;l<N;l++){const who=[];for(let q=0;q<N;q++)if(D[q].some(x=>key(x)===l))who.push(q);
    if(who.length===1)ch=cut(who[0],x=>key(x)===l,"H|"+dim+"|"+l)||ch}
   if(st>=4){
    for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const ls=new Set([...D[a],...D[b]].map(key));if(ls.size!==2)continue;const L=[...ls].sort((x,y)=>x-y);
     for(let q=0;q<N;q++)if(q!==a&&q!==b)ch=cut(q,x=>!ls.has(key(x)),"P|"+dim+"|"+L.join("|")+"|"+a+"|"+b)||ch}
    for(let l1=0;l1<N;l1++)for(let l2=l1+1;l2<N;l2++){const who=[];for(let q=0;q<N;q++)if(D[q].some(x=>key(x)===l1||key(x)===l2))who.push(q);
     if(who.length===2)for(const q of who)ch=cut(q,x=>key(x)===l1||key(x)===l2,"L|"+dim+"|"+l1+"|"+l2+"|"+who[0]+"|"+who[1])||ch}}}
  if(D.some(d=>!d.length)){if(o.out){o.out.empty=D.findIndex(d=>!d.length);o.out.W=W;o.out.X=X}return null}
  /* Stap 5 alleen als de makkelijkere stappen niets meer opleveren: per persoon met 2-3 plekken één plek uitproberen. */
  if(!ch&&st>=5)for(let q=0;q<N&&!ch;q++){if(D[q].length<2||D[q].length>3)continue;
   for(const i of D[q]){const D0=D.map(d=>d.slice()),out={};D0[q]=[i];
    if(!murSolve(M,cl,{st:4,D0,out})){ch=cut(q,x=>x!==i,"T|"+i+"|"+(out.empty>=0?out.empty:-1))||ch;break}}}
  if(!ch)break}
 return{D,W,U,ord,X}}
const murDone=r=>!!r&&r.D.every(d=>d.length===1);
/* Lukt het (zelden, vooral op Moeilijk) niet om een goede puzzel te vinden, probeer dan nog een ronde, en anders een niveau lager.
   Zo blijft de app nooit hangen op "Puzzel maken...". Puzzels die het eerste keer al lukte, blijven precies hetzelfde. */
function genMur(R,lv,hard,enhanced=true,scenes=false){lv=lv||2;for(let t=0;t<2;t++){const p=genMur0(R,lv,hard,enhanced,scenes);if(p)return p}const q=(lv===3||lv===6)?genMur0(R,lv-1,hard,enhanced,scenes):genMur0(R,2,false,enhanced,scenes);
 /* Lukt het met de vaste plattegronden niet, dan nog één ronde met vrij ingedeelde kamers. */
 return q||(scenes?genMur0(R,lv,hard,enhanced,scenes,true):q)}
function genMur0(R,lv,hard,enhanced,scenes,notpl){lv=lv||2;const N=MLV[lv]||6,V=N-1,easy=(lv===1||lv===4)&&!hard,tough=(lv===3||lv===6)||hard;const SM=enhanced&&tough?5:4;
 let best=null,bs=-1;
 for(let att=0;att<400&&!(best&&att>=(tough&&(!enhanced||best.need<5)?16:6));att++){
  const scn=scenes?MSCENE[R()*MSCENE.length|0]:null;let K=scn?Math.min(scn.r.length,Math.max(4,N-1-(R()<.5?1:0))):Math.max(4,N-1-(R()<.5?1:0));let reg,rooms0=null;
  const tp=!notpl&&scn?murLogPlan(N,K,scn,R):null;
  if(tp){K=tp.names.length;reg=tp.reg;rooms0=tp.names.map(n=>scn.r.find(r=>r[1]===n))}
  else if(scn){const pick=[0,1,2].concat(shuf([...Array(scn.r.length).keys()].slice(3),R)).slice(0,K).map(k=>scn.r[k]),wi=pick.findIndex(r=>MWRAP.includes(r[1])),reg1=murPlan(N,K,wi>=0,R);if(!reg1)continue;reg=reg1;
   const ar=Array(K).fill(0);reg.forEach(g=>ar[g]++);
   const rs=pick.map((r,i)=>[(MSZ[r[1]]||50)+(R()-.5)*30,i]).filter(x=>x[1]!==wi).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),rg=[...Array(K).keys()].filter(g=>!(wi>=0&&g===0)).sort((a,b)=>ar[b]-ar[a]);
   rooms0=Array(K);if(wi>=0)rooms0[0]=pick[wi];rg.forEach((g,n)=>{rooms0[g]=pick[rs[n]]})}
  else{reg=murRooms(N,K,R);if(!reg)continue}
  const rows=shuf([...Array(N).keys()],R),cols=shuf([...Array(N).keys()],R),sol=rows.map((r,p)=>r*N+cols[p]);
  const vk=reg[sol[V]],inV=[];for(let p=0;p<V;p++)if(reg[sol[p]]===vk)inV.push(p);if(inV.length!==1)continue;
  const obj=Array(N*N).fill(null),occ=new Set(sol),kinds=scn?[]:shuf(["stoel","bed","bank","tafel","plant","tv","kast","cadeau","piano"],R);
  let seats=scn?[]:kinds.filter(k=>MOBJ[k].seat).slice(0,2+(R()<.5?1:0)),blocks=scn?[]:kinds.filter(k=>!MOBJ[k].seat).slice(0,3+(R()<.5?1:0));const pk=a=>a[R()*a.length|0],
   okIn=(i,seat)=>rooms0[reg[i]][3].filter(t=>!!MOBJ[t].seat===seat);
  if(!scn)sol.forEach(c=>{if(R()<.4)obj[c]={t:pk(seats)}});
  let nb=Math.round(N*N*.17),ns=Math.round(N*.7);
  const lab=new Set();reg.forEach((k,i)=>{if(![...lab].some(j=>reg[j]===k))lab.add(i)});
  const grd=tp&&(scn.n==="Het park"||scn.n==="De camping")?murGround(N,reg,rooms0,occ,lab,R):null,fur=tp?murFurnish(N,reg,rooms0,occ,lab,R,scn.n,grd&&grd.pre,grd&&grd.skip):null;if(tp&&!fur)continue;if(fur)fur.obj.forEach((o,i)=>{obj[i]=o;if(grd&&o&&o.t==="boot")grd.gr[i]=0});
  if(scn&&!fur){/* Logische indeling: grote meubels langs de muur, planten in hoeken, tafels in het midden, stoelen bij een tafel of langs de muur. */
   const wl=i=>nb4(i,N).length<4?4-nb4(i,N).length+nb4(i,N).filter(y=>reg[y]!==reg[i]).length:nb4(i,N).filter(y=>reg[y]!==reg[i]).length,
    near=(i,t)=>[-1,0,1].some(dy=>[-1,0,1].some(dx=>{const r=(i/N|0)+dy,c=i%N+dx;if(r<0||c<0||r>=N||c>=N||!dy&&!dx)return false;const j=r*N+c;return reg[j]===reg[i]&&obj[j]&&obj[j].t===t})),
    at=(i,t,d,line)=>obj.some((o,j)=>o&&o.t===t&&reg[j]===reg[i]&&Math.max(Math.abs((i/N|0)-(j/N|0)),Math.abs(i%N-j%N))<=d&&(!line||(i/N|0)===(j/N|0)||i%N===j%N)),
    bonus=(t,i)=>t==="bed"?(at(i,"kast",1)?3:0):t==="bank"?(at(i,"tv",3,1)?4:at(i,"piano",2)?1:0):0,
    sc=(t,i)=>{const w=wl(i);return bonus(t,i)+((t==="plant"||t==="boom"||t==="struik")?(w>=2?3:w?1:0):t==="tafel"?(w?1:3):t==="stoel"||t==="cadeau"?(near(i,"tafel")?3:t==="stoel"&&w?1:0):(w?3:0))},
    cnt=(i,t)=>obj.filter((o,j)=>o&&o.t===t&&reg[j]===reg[i]).length,CAP={bed:1,tv:1,piano:1,kast:2,bank:1,boom:3,lantaarn:2},
    put=(i,seat)=>{const a=okIn(i,seat).filter(t=>cnt(i,t)<(CAP[t]||9)).map(t=>[t,sc(t,i)]).filter(x=>x[1]>0);if(!a.length)return false;let x=R()*a.reduce((m,y)=>m+y[1],0);for(const[t,v]of a){x-=v;if(x<0){obj[i]={t};return true}}obj[i]={t:a[0][0]};return true},
    free=shuf([...Array(N*N).keys()].filter(i=>!lab.has(i)),R);
   for(const i of free)if(nb>0&&!occ.has(i)&&put(i,false))nb--;
   for(const i of free)if(!obj[i]&&(occ.has(i)?R()<.4:ns>0)&&put(i,true)&&!occ.has(i))ns--}
  else if(!fur)for(const i of shuf([...Array(N*N).keys()].filter(i=>!occ.has(i)&&!lab.has(i)),R)){if(!scn){if(nb>0){obj[i]={t:pk(blocks)};nb--}else if(ns>0){obj[i]={t:pk(seats)};ns--}else break}
   else{const b=okIn(i,false),a=okIn(i,true);if(nb>0&&b.length){obj[i]={t:pk(b)};nb--}else if(ns>0&&a.length){obj[i]={t:pk(a)};ns--}if(nb<=0&&ns<=0)break}}
  const mo=fur?fur.mo:{};
  if(scn&&!fur){/* Lange voorwerpen: tafel, bank en bed beslaan 2 of 3 vakjes naast elkaar in dezelfde ruimte. */
   const LN={tafel:[2,3],bank:[2,3],bed:[2,2]};
   for(const i of shuf([...Array(N*N).keys()].filter(i=>obj[i]&&LN[obj[i].t]),R)){const T=obj[i].t;if(obj[i].m)continue;const must=T!=="tafel";if(!must&&R()<.2)continue;const L=LN[T][R()<.5?0:1];let done=false;
    for(const[dy,dx]of shuf([[0,1],[1,0]],R)){const cs=[i];let ok=true;
     for(let a=1;a<L&&ok;a++){const r=(i/N|0)+dy*a,c=i%N+dx*a;if(r>=N||c>=N){ok=false;break}const j=r*N+c;if(reg[j]!==reg[i]||obj[j]||lab.has(j)||!MOBJ[T].seat&&occ.has(j))ok=false;else cs.push(j)}
     if(ok&&cs.length===L){cs.slice(1).forEach(j=>{obj[j]={t:T,m:1}});obj[i].m=1;mo[i]=[dy?"v":"h",L];done=true;break}}
    if(must&&!done)obj[i]=undefined}}
  if(scn){const used=new Set(obj.filter(Boolean).map(o=>o.t));seats=[...used].filter(t=>MOBJ[t].seat);blocks=[...used].filter(t=>!MOBJ[t].seat);if(seats.length<1||blocks.length<1)continue}
  const fl=Array(N*N).fill(0);
  if(scn){/* Vloerkleden: in kamers met een houten vloer, over meerdere vakjes, nooit onder een voorwerp. */
   let id=0,cells=0;const lim=Math.round(N*N*.12);
   for(let k=0;k<K;k++){if(murTex(rooms0[k][1])!=="hout"||MNORUG.includes(rooms0[k][1])||R()<.45||cells>=lim)continue;
    const inRoom=[...Array(N*N).keys()].filter(i=>reg[i]===k);
    for(const[h,w]of shuf([[2,2],[1,3],[3,1],[1,2],[2,1]],R)){let done=false;
     /* Liefst een kleed waar iemand op staat, zodat "stond op een kleed" ook echt voorkomt. */
     const wantOcc=R()<.7;for(const pass of wantOcc?[1,0]:[0])for(const s of shuf(inRoom.slice(),R)){if(done)break;const r0=s/N|0,c0=s%N,cs=[];let ok=true;
      for(let a=0;a<h&&ok;a++)for(let b=0;b<w&&ok;b++){const r=r0+a,c=c0+b;if(r>=N||c>=N){ok=false;break}const j=r*N+c;if(reg[j]!==k||obj[j]||lab.has(j)||fl[j])ok=false;else cs.push(j)}
      if(ok&&pass&&!cs.some(j=>occ.has(j)))ok=false;if(ok){id++;cs.forEach(j=>{fl[j]=id});cells+=cs.length;done=true;break}}
     if(done)break}}}
  const M={N,V,reg,obj,fl,gr:grd?grd.gr:null},nameR=rng(hash(sol.join(",")+"|mur-names")),ppl=scn?murCast(V,nameR):(()=>{const seen=new Set(),o=[];for(const x of shuf(murNamePool().slice(),nameR)){const k=x[0].toLocaleLowerCase("nl");if(seen.has(k))continue;seen.add(k);o.push(x);if(o.length===V)break}return o})().sort((a,b)=>a[0]<b[0]?-1:1).concat([MVICT[Math.floor(nameR()*MVICT.length)]]);
  const rooms=scn?rooms0:shuf([...Array(MROOM.length).keys()],R).slice(0,K).map(k=>MROOM[k]);
  M.sx=ppl.map(x=>x[1]);
  if(scn&&!easy){const kinds=[],bs=[];for(const T of new Set([...seats,...blocks]))if(sol.filter(i=>murBeside(i,T,M)).length===1)bs.push({t:"b",T});if(bs.length)kinds.push(bs);
   const e0=Math.max(...reg)+1-new Set(sol.map(i=>reg[i])).size;if(e0===1)kinds.push([{t:"e"}]);
   const ms=[];for(let k=0;k<K;k++){const w=sol.map((i,q)=>reg[i]===k?M.sx[q]:null).filter(Boolean);if(M.sx.every(s=>s==="m"||s==="v")&&w.length===2&&w.includes("m")&&w.includes("v"))ms.push({t:"m",k})}if(ms.length)kinds.push(ms);
   if(!kinds.length)continue;M.gc=[pk(pk(kinds))]}
  const pool=[],add=(c,w)=>{if(murE(c,sol,M))pool.push({c,w})};
  for(let p=0;p<V;p++){
   for(let k=0;k<K;k++){add({p,t:"room",k},3);add({p,t:"notroom",k},.4)}
   for(const T of new Set([...seats,...blocks])){if(MOBJ[T].seat)add({p,t:"sit",T},scn?5:3);add({p,t:"nobj",T},2.5);if((!scn||!easy)&&T!=="water"){add({p,t:"lobj",T,d:0},scn?.5:1);add({p,t:"lobj",T,d:1},scn?.5:1)}}
   add({p,t:"corner"},1);add({p,t:"tb"},.8);add({p,t:"lr"},.8);add({p,t:"row",k:0},.5);add({p,t:"row",k:N-1},.5);add({p,t:"col",k:0},.5);add({p,t:"col",k:N-1},.5);
   add({p,t:"alone"},1.5);add({p,t:"nalone"},.6);if(scn&&fl.some(Boolean)){add({p,t:"rug"},9);add({p,t:"norug"},.6)}
   for(let x=0;x<N;x++){if(x===p)continue;add({p,t:"np",x},2.5);if(x!==V){add({p,t:"same",x},1.2);add({p,t:"nsame",x},.5)}
    if(!scn)for(const t of["hi","lo","le","ri"])add({p,t,x},.5);
    else for(const d of tough?[-2,-1,1,2]:easy?[]:[-1,1]){add({p,t:"dc",x,d},tough?1:.7);add({p,t:"dr",x,d},tough?1:.7)}}
   if(scn)for(let k=0;k<K;k++)for(let k2=k+1;k2<K;k2++)add({p,t:"rooms",ks:[k,k2]},easy?1.4:1);
   if(scn){/* Extra soorten aanwijzingen, zoals in het boek. */
    add({p,t:"rcorner"},1.4);add({p,t:"rmid"},1);add({p,t:"empty"},.8);
    for(const T of new Set([...seats,...blocks]))if(T!=="water"){add({p,t:"robj",T},1);add({p,t:"nrobj",T},.5)}
    if(M.gr)for(const g of[1,2])if(M.gr.includes(g)){add({p,t:"gr",g},2.5);add({p,t:"ngr",g},.6)}
    if(!easy){for(let k=1;k<N-1;k++)for(const t of["cw","ce","cn","cs"])add({p,t,k},.35);
     for(let x=0;x<N;x++)if(x!==p){add({p,t:"diag",x},1.2);if(x!==V)add({p,t:"osame",x},.8)}}}}
  const wpick=a=>{let s=a.reduce((x,y)=>x+y.w,0)*R();for(const e of a){s-=e.w;if(s<=0)return e}return a[a.length-1]};
  const cards=Array.from({length:V},()=>[]),all=()=>cards.flat();const solveAll=()=>{const r=murSolve(M,all(),{st:4});return SM>4&&!murDone(r)&&r?murSolve(M,all(),{st:5}):r};/* Eerst aanvullen tot stap 1-4 genoeg is, daarna bij Moeilijk weghalen zolang "stel dat" het nog oplost. */
  for(let p=0;p<V;p++){const e=wpick(pool.filter(e=>e.c.p===p));cards[p].push(e.c)}
  let rs=murSolve(M,all(),{st:4}),ok=murDone(rs);
  for(let g=0;!ok&&rs&&g<N*2;g++){const open=[];for(let q=0;q<V;q++)if(rs.D[q].length>1&&cards[q].length<3)open.push(q);
   const tgt=open.length?open.sort((a,b)=>rs.D[b].length-rs.D[a].length)[R()<.7?0:R()*open.length|0]:-1;
   const fam=t=>["room","rooms","notroom"].includes(t)?"R":t,cand=pool.filter(e=>(tgt<0?cards[e.c.p].length<3:e.c.p===tgt)&&!cards[e.c.p].includes(e.c)&&!(scn&&cards[e.c.p].some(x=>fam(x.t)===fam(e.c.t))));/* Scènes: niet twee aanwijzingen van dezelfde soort op één kaartje (zoals twee keer "in de … of in de …"). */if(!cand.length)break;
   const e=wpick(cand);cards[e.c.p].push(e.c);rs=murSolve(M,all(),{st:4});ok=murDone(rs)}
  if(!ok)continue;
  for(const c of shuf(all(),R)){const cd=cards[c.p];if(cd.length<2)continue;cd.splice(cd.indexOf(c),1);if(!murDone(solveAll()))cd.push(c)}
  if(cards.some(c=>c.length>3))continue;
  if(M.gc){const g=M.gc;M.gc=null;const redundant=murDone(solveAll());M.gc=g;if(redundant)continue}
  const need=easy?(murDone(murSolve(M,all(),{st:3}))?3:9):[2,3,4,5].find(s=>s<=SM&&murDone(murSolve(M,all(),{st:s})))||9;
  if(easy&&need>3)continue;if(enhanced&&tough&&need<4)continue;
  if(scn&&!tough){/* Zoals in het boek: makkelijk begint met iemand die je direct kunt plaatsen, gemiddeld met een stap waarbij je twee kaartjes combineert. Moeilijk heeft geen beginhulp. */
   const r1=murSolve(M,all(),{st:easy?1:2}),anchors=r1?r1.D.filter(d=>d.length===1).length:0;if(anchors<1)continue}
  const sc=(easy?10-all().length:need*10+all().length)+R();if(sc>bs){bs=sc;
   const flat=all(),uq=scn?[...new Set(obj.filter(Boolean).map(o=>o.t))].filter(t=>obj.filter((o,j)=>o&&o.t===t&&!(o.m&&!mo[j])).length===1):null,txt=c=>murClauseTxt(c,M,ppl,rooms,uq);
   best={N,V,reg,fl:scn&&fl.some(Boolean)?fl:undefined,gr:M.gr&&M.gr.some(Boolean)?M.gr:undefined,gc:M.gc?M.gc.map(g=>Object.assign({},g,{text:murGenTxt(g,uq,rooms)})):undefined,scene:scn?scn.n:undefined,th:scn?MTHEME[Math.abs(hash(sol.join(",")+"|th"))%MTHEME.length]:undefined,hues:scn?rooms.map((r,k)=>MNAT[r[1]]?MNAT[r[1]][0]:(MTHEME[Math.abs(hash(sol.join(",")+"|th"))%MTHEME.length]+[0,18,-18,30,-30,9,-9][k%7]+360)%360):undefined,sats:scn?rooms.map((r,k)=>MNAT[r[1]]?MNAT[r[1]][1]:[34,46,38,50,32,44,40][k%7]):undefined,obj:obj.map(o=>o?o.t:""),mo:Object.keys(mo).length?mo:undefined,rooms:rooms.map(r=>r[1]),arts:rooms.map(r=>r[0]),ppl:ppl.map(x=>x[0]),gen:ppl.map(x=>x[1]),sol,killer:inV[0],
    uniq:uq||undefined,cd:flat.map(c=>Object.assign({},c,{text:txt(c)})),cards:cards.map(cs=>cs.map(c=>flat.indexOf(c))),need}}
 }
 if(best)best.cardTxt=best.cards.map(ix=>murCardTxt(ix.map(j=>best.cd[j]),best));
 return best}
function murClauseTxt(c,M,ppl,rooms,u){const N=M.N,X=c.x!=null?ppl[c.x][0]:"",o=c.T?MOBJ[c.T].n:"",g=ppl[c.p][1],zh=g==="v"?"haar":g==="m"?"zijn":"";
 switch(c.t){case"room":return`Bevond zich ${rooms[c.k][0]}.`;case"rug":return"Stond op een kleed.";case"norug":return"Stond niet op een kleed.";case"rooms":return`Bevond zich ${rooms[c.ks[0]][0]} of ${rooms[c.ks[1]][0]}.`;
  case"dc":{const n=Math.abs(c.d)===1?"één kolom":"twee kolommen";return`Stond precies ${n} ten ${c.d>0?"oosten":"westen"} van ${X}.`}
  case"dr":{const n=Math.abs(c.d)===1?"één rij":"twee rijen";return`Stond precies ${n} ten ${c.d>0?"zuiden":"noorden"} van ${X}.`}case"notroom":return`Was niet ${rooms[c.k][0]}.`;
  case"sit":return`Zat ${MOBJ[c.T].in?"in":"op"} ${murA(c.T,u)} ${o}.`;case"gr":return`Stond op ${c.g===1?"het pad":"zand"}.`;case"ngr":return`Stond niet op ${c.g===1?"het pad":"zand"}.`;case"nobj":return`Bevond zich naast ${murA(c.T,u)} ${o}.`;case"lobj":return zh?`${murA(c.T,u)==="een"?"Er stond een "+o:murA(c.T,u)[0].toUpperCase()+murA(c.T,u).slice(1)+" "+o+" stond"} in ${zh} ${c.d?"kolom":"rij"}, in dezelfde ruimte.`:`${murA(c.T,u)==="een"?"Er stond een "+o:murA(c.T,u)[0].toUpperCase()+murA(c.T,u).slice(1)+" "+o+" stond"} in dezelfde ${c.d?"kolom":"rij"} en in dezelfde ruimte.`;
  case"corner":return"Bevond zich in een hoek van het bord.";case"tb":return"Bevond zich in de bovenste of de onderste rij.";case"lr":return"Bevond zich in de eerste of de laatste kolom.";
  case"row":return`Bevond zich in de ${c.k?"onderste":"bovenste"} rij.`;case"col":return`Bevond zich in de ${c.k?"laatste":"eerste"} kolom.`;
  case"np":return`Stond naast ${X}.`;case"same":return`Was in dezelfde ruimte als ${X}.`;case"nsame":return`Was niet in dezelfde ruimte als ${X}.`;
  case"hi":return`Stond in een hogere rij dan ${X}.`;case"lo":return`Stond in een lagere rij dan ${X}.`;case"le":return`Stond meer naar links dan ${X}.`;case"ri":return`Stond meer naar rechts dan ${X}.`;
  case"alone":return"Was alleen.";case"nalone":return"Was niet alleen.";
  case"rcorner":return`Stond in een hoek van ${zh||"de"} ruimte.`;case"rmid":return"Stond niet tegen een muur.";case"empty":return"Stond op een leeg vakje, zonder meubel.";
  case"robj":return zh?(murA(c.T,u)==="een"?`Er stond een ${o} in ${zh} ruimte.`:`${murA(c.T,u)==="het"?"Het":"De"} ${o} stond in ${zh} ruimte.`):`In dezelfde ruimte stond ${murA(c.T,u)} ${o}.`;case"nrobj":return zh?`Er stond geen ${o} in ${zh} ruimte.`:`In dezelfde ruimte stond geen ${o}.`;
  case"cw":case"ce":case"cn":case"cs":{const hm=g==="v"?"haar":g==="m"?"hem":ppl[c.p][0],n=["nul","één","twee","drie","vier","vijf","zes","zeven"][c.k];return`Er ${c.k===1?"was":"waren"} precies ${n} ${c.k===1?"persoon":"personen"} ten ${{cw:"westen",ce:"oosten",cn:"noorden",cs:"zuiden"}[c.t]} van ${hm}.`}
  case"diag":return`Stond schuin naast ${X}, in dezelfde ruimte.`;case"osame":return`Zat op hetzelfde soort meubel als ${X}.`}return""}
/* Kaartje: zinnen samenvoegen zoals in het boek ("Bevond zich in de keuken, naast een tafel."). */
function murCardTxt(cs,p){const rm=cs.find(c=>c.t==="room");if(rm){const art=p.arts[rm.k],o=cs.find(c=>c!==rm&&(c.t==="nobj"||c.t==="sit"||c.t==="same"));
  if(o){const rest=cs.filter(c=>c!==rm&&c!==o).map(c=>c.text);const X=o.x!=null?p.ppl[o.x]:"",n=o.T?MOBJ[o.T].n:"";
   const m=o.t==="nobj"?`Bevond zich ${art}, naast ${murA(o.T,p.uniq)} ${n}.`:o.t==="sit"?`Zat ${art} ${MOBJ[o.T].in?"in":"op"} ${murA(o.T,p.uniq)} ${n}.`:`Was ${art} met ${X}.`;return[m,...rest].join(" ")}}
 return cs.map(c=>c.text).join(" ")}

//==UI==

