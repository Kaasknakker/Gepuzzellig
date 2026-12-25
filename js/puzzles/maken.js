/* ---------- Puzzels maken ----------
   Eén plek waar een puzzel uit een seed gemaakt wordt. Dit bestand draait op twee plekken: gewoon in de pagina, en als worker op de achtergrond.
   Zo blijft het scherm reageren als een moeilijke puzzel een paar seconden kost. Beide geven bij dezelfde seed precies dezelfde puzzel. */
if(typeof document==="undefined"&&typeof self!=="undefined"&&self.importScripts){
 self.importScripts(...["shared","binair","starbattle","nonogram","hexcells","murdoku","pluszle"].map(f=>f+".js"+self.location.search));
 onmessage=e=>{let puzzel="";const{namen}=e.data;if(namen)murNamePool=()=>namen.map(x=>x.slice());try{puzzel=JSON.stringify(maakPuzzel(e.data))}catch(err){console.warn("Puzzel maken op de achtergrond mislukt",err)}postMessage({id:e.data.id,puzzel})};
}
/* a: type, seed, lv, hard, kleur (kleurnonogram), mix (gemengde kleuren), mv/bv/hv (generatorversies), namen (Murdoku: de worker kent de groep niet). */
function maakPuzzel(a){const{type,seed,lv,mv}=a,hard=!!a.hard,R=rng(hash(a.kleur?seed+"|color":seed));
 switch(type){
  case"nono":return a.kleur?genColorNono(R,lv,hard,a.mix):genNono(R,lv,hard);
  case"mur":return genMur(R,lv,hard,mv!=="m4",mv==="m6"||mv==="m7",mv==="m7");
  case"bin":return genBin(R,lv,hard,a.bv!=="b1",a.bv==="b3");
  case"hex":return genHex(R,lv,hard,a.hv!=="h1");
  case"star":return genStar(R,lv,hard);
  case"plus":return genPlus(R,lv,hard)}
 throw new Error("Onbekende puzzelsoort: "+type)}
/* haal(sleutel,a,klaar): klaar krijgt de puzzel als tekst. Alleen het nieuwste verzoek telt; een ouder dat nog bezig is, stopt. Zonder worker maakt de pagina hem zelf. */
const MAKER=(()=>{let w=null,kapot=typeof Worker==="undefined"||typeof document==="undefined",wacht=null,nr=0;const bron=typeof document==="undefined"?"":document.currentScript?.src||"";
 const stop=()=>{if(w)w.terminate();w=null};
 function start(){if(w||kapot)return w;try{w=new Worker(bron)}catch(e){kapot=true;return null}
  w.onmessage=e=>{const x=wacht;if(!x||e.data.id!==x.id)return;wacht=null;x.klaar(e.data.puzzel||JSON.stringify(maakPuzzel(x.a)))};
  w.onerror=e=>{e.preventDefault();kapot=true;stop();const x=wacht;wacht=null;if(x)x.klaar(JSON.stringify(maakPuzzel(x.a)))};return w}
 function haal(sleutel,a,klaar){if(wacht&&wacht.sleutel===sleutel){wacht.klaar=klaar;return}
  if(wacht){wacht=null;stop()}
  if(!start()){klaar(JSON.stringify(maakPuzzel(a)));return}
  wacht={id:++nr,sleutel,a,klaar};w.postMessage({...a,id:nr})}
 return{haal,start}})();
