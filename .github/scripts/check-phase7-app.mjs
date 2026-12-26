import fs from 'node:fs';
const core=fs.readFileSync('js/core.js','utf8'),fb=fs.readFileSync('js/firebase.js','utf8'),reg=fs.readFileSync('js/puzzle-registry.js','utf8'),html=fs.readFileSync('index.html','utf8'),rules=fs.readFileSync('firestore.rules','utf8');
const need=(src,needle,label)=>{if(!src.includes(needle))throw new Error('Fase 7 ontbreekt: '+label)};
for(const [needle,label] of [['defaultFavorite:true','starterfavorieten'],['dailyLevels:{easy:','semantische moeilijkheid'],['window.PUZZLE_REGISTRY=PUZZLE_REGISTRY','registry export']])need(reg,needle,label);
for(const [needle,label] of [['PLAYER_PREFS','persoonlijke voorkeuren'],['DAILY_PLANS','daily plan gebruik'],['semanticLevel','registry difficulty mapping'],['navGo(b.dataset.nav)','Puzzelen-navigatie (vaste balk)']])need(core,needle,label);
for(const [needle,label] of [['ensureDailyPlan','daily plan snapshot'],['saveDailyDifficulty','dagmoeilijkheid opslaan'],['defaultPrefs(false)','starterset nieuwe speler'],['cleanPrefs(null,true)','legacy backfill']])need(fb,needle,label);
const puz=fs.readFileSync('js/puzzelen.js','utf8');need(puz,'rest=Object.keys(TYPES).filter(t=>!favs.includes(t))','volledige vrije catalogus (jouw puzzels + meer puzzels)');need(puz,'V.blok("Jouw puzzels"','favorieten in Puzzelen');need(puz,'data-favorite-t','favoriet wisselen in Puzzelen');need(core,'UX.dialog("Puzzelvoorkeuren"','dagmoeilijkheid in Profiel › Puzzelvoorkeuren');need(core,'data-daily-diff','dagmoeilijkheid kiezen');need(rules,'match /dailyPlans/{playerId}/days/{date}','daily plan rules');need(rules,'allow update: if false;\n      allow delete: if isDeleting() && ownsPlayer(playerId);','immutable daily plan');
console.log('Fase 7 appcontract: favorieten, moeilijkheid, daily plan, vrije catalogus en navigatie geslaagd.');

if(!core.includes('HVIEW==="puzzles"')) fail('zelfstandige Puzzelen-view ontbreekt');
if(!core.includes('HVIEW=n==="puzzles"?"puzzles":"";renderHome()')) fail('Puzzelen-navigatie opent Puzzelen niet');
/* S8: één vaste balk voor alle hoofdschermen, niet meer per scherm opnieuw getekend. */
if((html.match(/id="appnav"/g)||[]).length!==1||/hmainnav|data-home-nav/.test(core+fs.readFileSync('css/app.css','utf8'))) fail('Vaste navigatiebalk ontbreekt of de oude balk staat er nog');
if(!fs.readFileSync('js/home.js','utf8').includes('alle("[data-vrij]",()=>navGo("puzzles"))')) fail('Vrij puzzelen op Home opent Puzzelen niet');
if(core.includes('setHomeDestination=')) fail('oude verborgen Home/Puzzelen-wissel is nog aanwezig');
