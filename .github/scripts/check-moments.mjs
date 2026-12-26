// Controleert de momentenmotor (js/moments.js) op de afgesproken situaties van het ontwerpbord "Als het stil is",
// op de spelregels (geen afwezigheid, niet vergelijken, "allebei" = zelfde bord op dezelfde dag, variatie),
// op eerlijkheid (mijlpalen alleen bij volledige geschiedenis), op zuiverheid (geen Firestore, invoer onaangeroerd)
// en meet de rekentijd met 15.000 resultaten.
process.env.TZ = "Europe/Amsterdam";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync("js/moments.js", "utf8");
const ctx = vm.createContext({ performance, console });
const M = vm.runInContext(src + "\n;PD_MOMENTS", ctx);
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.error("FAIL: " + msg); } };
const eq = (a, b, msg) => ok(a === b, `${msg}\n   verwacht: ${JSON.stringify(b)}\n   kreeg:    ${JSON.stringify(a)}`);

const NAMES = { bin: "Binair", star: "Star Battle", nono: "Nonogram", hex: "Hexcells", mur: "Murdoku", plus: "Pluszle" };
const TODAY = "2026-12-12"; // zaterdag
const add = (d, n) => M.add(d, n);
const at = (day, h = 20, m = 0) => new Date(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10), h, m).getTime();
const R = (uid, day, type, o = {}) => ({ uid, date: day, puzzleDate: day, completedOn: day, type, secs: o.secs ?? 200, mist: 0, hints: o.hints ?? 0, completedAt: o.at === 0 ? 0 : at(day, o.h ?? 20, o.m ?? 0) });
const PEOPLE = [
  { uid: "peter", name: "Peter", full: true },
  { uid: "aart", name: "Aart", full: true },
  { uid: "ingrid", name: "Ingrid", full: false, since: "2026-01-01" },
];
const run = (rows, extra = {}) => M.build(Object.assign({ rows, people: PEOPLE, me: "peter", today: TODAY, names: NAMES, groupFull: true }, extra));
/* Een vaste geschiedenis: Peter speelt 's avonds Binair, Aart 's ochtends Murdoku/Nonogram, Ingrid in het weekend van alles. */
const history = (from, to) => {
  const out = [];
  for (let d = from; d < to; d = add(d, 1)) {
    const w = (new Date(d + "T12:00:00Z").getUTCDay() + 6) % 7;
    out.push(R("peter", d, "bin.2", { h: 21 }));
    if (w === 0) out.push(R("peter", d, "star.1", { h: 21, m: 30 }));
    out.push(R("aart", d, w % 2 ? "mur.1" : "nono.2", { h: 9 }));
    if (w >= 5) { out.push(R("ingrid", d, "hex.1", { h: 14 })); out.push(R("ingrid", d, "plus.1", { h: 15 })); out.push(R("ingrid", d, "star.1", { h: 15 })); }
  }
  return out;
};
const BASE = history("2025-03-01", TODAY); // tot en met gisteren
const allText = api => JSON.stringify([api.today(), api.home(), api.week(0), api.week(-1), ...PEOPLE.map(p => api.person(p.uid)), api.mine()]);
const FORBIDDEN = [/\bal \d+ (dagen|weken)\b/i, /niet gespeeld sinds/i, /tegelijk/i, /samen gespeeld/i, /sneller dan/i, /meer dan/i, /winnaar/i, /\balleen \w+ heeft/i, /de rest nog niet/i];
const clean = (api, msg) => { const t = allText(api); for (const re of FORBIDDEN) ok(!re.test(t), `${msg}: verboden formulering ${re} in ${t.match(re)}`); };

// 1. Nog niemand gepuzzeld vandaag
{
  const api = run(BASE);
  eq(api.today().line, "Wie begint er vandaag?", "niemand: zin op Vandaag");
  eq(api.today().moments.length, 0, "niemand: geen momenten op Vandaag");
  eq(api.home().line, "Vandaag is er nog niet gepuzzeld.", "niemand: zin op Home");
  eq(api.home().moment, null, "niemand: geen moment op Home");
  clean(api, "niemand");
}
// 2. Alleen één persoon heeft gepuzzeld
{
  const api = run([...BASE, R("peter", TODAY, "bin.2", { h: 21 })]);
  eq(api.today().line, "Peter heeft vandaag gepuzzeld.", "één persoon: zin");
  ok(!api.today().moments.some(m => m.kind === "samen"), "één persoon: geen samen-moment");
  clean(api, "één persoon");
}
// 3. Twee mensen, hetzelfde bord: "allebei", met dezelfde dag als betekenis
{
  const api = run([...BASE, R("peter", TODAY, "nono.2", { h: 21 }), R("aart", TODAY, "nono.2", { h: 10 })]);
  eq(api.today().line, "Aart en Peter hebben vandaag gepuzzeld.", "twee: zin in volgorde van spelen");
  const s = api.today().moments.find(m => m.kind === "samen");
  ok(s && s.text === "Aart en Peter maakten allebei de Nonogram van vandaag.", "twee: samen-moment met 'allebei de Nonogram van vandaag'");
  const anders = run([...BASE, R("peter", TODAY, "nono.2"), R("aart", TODAY, "nono.3")]);
  ok(!anders.today().moments.some(m => m.kind === "samen"), "twee: ander bord (andere variant) is geen samen-moment");
  clean(api, "twee");
}
// 4. Je zit alleen in de groep
{
  const api = run([...BASE.filter(r => r.uid === "peter"), R("peter", TODAY, "bin.2")], { people: [PEOPLE[0]] });
  eq(api.today().line, "Je hebt vandaag gepuzzeld.", "alleen in de groep: zin");
}
// 5. Iemand een paar weken weg en weer terug
{
  const rows = BASE.filter(r => !(r.uid === "ingrid" && r.date >= add(TODAY, -40)));
  const weg = run(rows);
  const p = weg.person("ingrid");
  ok(p.character, "weg: karakterzin blijft staan");
  clean(weg, "weg");
  const terug = run([...rows, R("ingrid", TODAY, "hex.1", { h: 14 })]);
  const m = terug.today().moments.find(x => x.kind === "terug");
  ok(m && m.text === "Ingrid is er weer bij.", "terug: 'Ingrid is er weer bij.'");
  ok(m && !/\d/.test(m.text), "terug: geen aantal dagen in de tekst");
  const kort = run([...BASE.filter(r => !(r.uid === "aart" && r.date >= add(TODAY, -4))), R("aart", TODAY, "mur.1")]);
  ok(!kort.today().moments.some(x => x.kind === "terug"), "terug: niet na een paar dagen weg");
  const weekend = run([...BASE, R("ingrid", TODAY, "hex.1", { h: 14 })]);
  ok(!weekend.today().moments.some(x => x.kind === "terug"), "terug: een weekendpuzzelaar is op zaterdag niet 'weer terug'");
}
// 6. Net begonnen: nieuwe puzzelaar met volledige geschiedenis
{
  const people = [...PEOPLE, { uid: "noor", name: "Noor", full: true }];
  const rows = [...BASE, ...[0, 1, 2, 3, 4, 5].map(i => R("noor", add("2026-12-02", i), i < 4 ? "bin.1" : "star.1"))];
  const api = run(rows, { people });
  eq(api.person("noor").character, "Is net begonnen en speelde al Binair en Star Battle.", "nieuw: karakterzin");
  const mine = run(rows, { people, me: "noor" }).mine();
  eq(mine.story[0], "Je bent op 2 december begonnen en speelde al 6 puzzels.", "nieuw: verhaal op eigen pagina");
  ok(mine.moments.some(m => m.text === "Je eerste puzzel."), "nieuw: je eerste puzzel staat bij de mooie momenten");
  const nieuwVandaag = run([...BASE, R("noor", TODAY, "bin.1")], { people });
  ok(nieuwVandaag.today().moments.some(m => m.text === "Noor puzzelt voor het eerst mee."), "nieuw: welkom op de eerste dag");
  const laterLid = [...PEOPLE, { uid: "noor", name: "Noor", full: false, since: "2026-12-10", joined: "2026-12-10" }];
  eq(run([...BASE, R("noor", "2026-12-11", "bin.1"), R("noor", TODAY, "star.1")], { people: laterLid }).person("noor").character, "Is net begonnen en speelde al Binair en Star Battle.", "nieuw: ook zonder volledige geschiedenis als Noor na jou lid werd");
  const later = [...PEOPLE, { uid: "noor", name: "Noor", full: false, since: TODAY, joined: TODAY }];
  ok(run([...BASE, R("noor", TODAY, "bin.1")], { people: later }).today().moments.some(m => m.text === "Noor puzzelt voor het eerst mee."), "nieuw: ook zonder volledige geschiedenis als Noor na jou lid werd");
  const eerder = [...PEOPLE, { uid: "noor", name: "Noor", full: false, since: TODAY, joined: "2026-01-01" }];
  ok(!run([...BASE, R("noor", TODAY, "bin.1")], { people: eerder }).today().moments.some(m => m.kind === "nieuw"), "nieuw: niet als Noor al lid was voordat jij zicht had");
  const leeg = run([], { people: [{ uid: "peter", name: "Peter", full: true }] }).mine();
  eq(leeg.story[0], "Tijd voor je eerste puzzel.", "nieuw: helemaal leeg");
}
// 7. Een rustige week, een lege week, een gewone week zonder bijzonders
{
  const start = "2026-12-07"; // maandag van deze week
  const zonder = BASE.filter(r => r.date < start);
  const leeg = run(zonder).week(0);
  eq(leeg.lines[0], "Deze week werd er nog niet gepuzzeld.", "lege lopende week");
  eq(run(zonder, { today: start }).week(0).lines[0], "De week is net begonnen.", "maandag zonder puzzels");
  eq(run(BASE.filter(r => r.date < "2026-11-23" || r.date >= "2026-11-30"), { today: "2026-12-06" }).week(-1).lines[0], "Deze week werd er niet gepuzzeld.", "lege week in het verleden");
  const rustig = run([...zonder, R("aart", start, "mur.1")]).week(0);
  eq(rustig.lines.join(" "), "Een rustige puzzelweek. Maandag puzzelde Aart.", "rustige week");
  const gewoon = run([...zonder, R("aart", start, "mur.1"), R("aart", add(start, 1), "mur.1"), R("peter", add(start, 2), "bin.2")]).week(0);
  eq(gewoon.lines[0], "Op drie dagen werd er gepuzzeld.", "gewone week: verhaal");
  eq(gewoon.moments.length, 0, "gewone week: geen opvulling met momenten");
}
// 7b. Elk moment één plek: wat vandaag gebeurt, staat niet ook op Terugkijken of bij Puzzelaars
{
  const api = run([...BASE, R("peter", TODAY, "nono.2", { h: 13 }), R("aart", TODAY, "nono.2", { h: 7 })]);
  const vandaag = api.today().moments.map(m => m.key);
  ok(vandaag.length > 0, "één plek: er zijn momenten vandaag");
  const elders = [...api.week(0).moments, api.person("peter").moment, api.person("aart").moment].filter(Boolean).map(m => m.key);
  ok(!vandaag.some(k => elders.includes(k)), "één plek: dubbel moment " + JSON.stringify(vandaag.filter(k => elders.includes(k))));
  ok(!api.home().moment, "één plek: Home toont geen dagmoment");
}
// 8. Variatie: "Aart was er vroeg bij" hooguit eens per week, en dan geen extra moment
{
  let seen = {}, shown = 0;
  for (let i = 0; i < 7; i++) {
    const day = add("2026-12-14", i);
    const rows = [...history("2025-03-01", day), R("aart", day, "mur.1", { h: 7, m: 12 })];
    const api = run(rows, { today: day, seen });
    const v = api.today().moments.filter(m => m.kind === "vroeg");
    shown += v.length;
    if (i === 0) eq(v[0] && v[0].text, "Aart was er vroeg bij: de eerste puzzel was om 7:12 klaar.", "variatie: tekst vroeg erbij");
    const again = run(rows, { today: day, seen: M.remember(seen, api.today().moments, day) });
    eq(JSON.stringify(again.today().moments.map(m => m.key)), JSON.stringify(api.today().moments.map(m => m.key)), "variatie: op dezelfde dag blijft het moment staan");
    seen = M.remember(seen, api.today().moments, day);
  }
  eq(shown, 1, "variatie: vroeg erbij maar één keer in zeven dagen");
}
// 9. De karakterzin blijft een hele maand gelijk
{
  const a = run(history("2025-03-01", "2026-12-03"), { today: "2026-12-03" }).person("peter").character;
  const extra = history("2025-03-01", "2026-12-28");
  for (const d of ["2026-12-01", "2026-12-28"]) for (let i = 0; i < 25; i++) extra.push(R("peter", d, "v~hex.1~" + i, { h: 8 }));
  const b = run(extra, { today: "2026-12-28" }).person("peter").character;
  eq(b, a, "karakter: gelijk binnen de maand");
  eq(a, "Een avondpuzzelaar met Binair als vaste favoriet.", "karakter: Peter");
  eq(run(BASE).person("aart").character, "Een ochtendpuzzelaar die graag Nonogram en Murdoku speelt.", "karakter: Aart");
  eq(run(BASE).person("ingrid").character, "Een weekendpuzzelaar die van afwisseling houdt.", "karakter: Ingrid");
}
// 9b. Puzzelaars, blok Samen: zelfde puzzel als ondergrens, dagdelen alleen bij verschil
{
  const zondag = BASE.filter(r => r.uid === "peter" && r.type === "bin.2" && (new Date(r.date + "T12:00:00Z").getUTCDay() === 0)).map(r => R("aart", r.date, "bin.2", { h: 10 }));
  const t = run([...BASE, ...zondag]).together();
  const s1 = t.find(m => m.kind === "samen"), s2 = t.find(m => m.kind === "dagdelen");
  ok(s1 && /^(Aart en Peter|Peter en Aart) maakten al (ruim )?[\d.]+ keer dezelfde puzzel\.$/.test(s1.text), "samen: zelfde puzzel " + (s1 && s1.text));
  eq(s2 && s2.text, "Samen dekken jullie de dag: Aart ’s ochtends, Ingrid ’s middags en Peter ’s avonds.", "samen: dagdelen");
  const een = run(BASE.filter(r => r.uid === "peter"), { people: [PEOPLE[0]] }).together();
  eq(een.length, 0, "samen: alleen in de groep geeft niets");
}
// 9c. Jaaroverzicht: ontdekkingen, geen prestaties; alleen bij minstens tien speeldagen; samen met "dezelfde dag"
{
  const zondag = BASE.filter(r => r.uid === "peter" && r.type === "bin.2" && (new Date(r.date + "T12:00:00Z").getUTCDay() === 0)).map(r => R("aart", r.date, "bin.2", { h: 10 }));
  const extra = Array.from({ length: 20 }, (_, i) => R("peter", add("2026-05-01", i), "hex.1", { h: 21 }));
  const J = run([...BASE, ...zondag, ...extra]).year(2026, { groupName: "Rekensukkels" });
  const k = J.slides.map(s => s.kind);
  eq(k.join(","), "intro,dagen,favoriet,moment,nieuw,ritme,samen", "jaar: volgorde van de dia's");
  const d = J.slides.find(s => s.kind === "dagen"), f = J.slides.find(s => s.kind === "favoriet"), r = J.slides.find(s => s.kind === "ritme"), n = J.slides.find(s => s.kind === "nieuw"), s2 = J.slides.find(s => s.kind === "samen");
  ok(/^\d+ dagen$/.test(d.groot), "jaar: dagen " + d.groot);
  eq(f.groot + " / " + f.kop, "Binair / Je oude vertrouwde", "jaar: favoriet");
  eq(r.groot, "’s Avonds", "jaar: ritme");
  ok(/rond <b>21 uur<\/b>/.test(r.tekst), "jaar: piekuur " + r.tekst);
  eq(n.groot, "Hexcells", "jaar: iets nieuws");
  ok(/dezelfde dag/.test(s2.tekst) && !/tegelijk|samen gespeeld/.test(s2.tekst), "jaar: samen = dezelfde dag " + s2.tekst);
  ok(!/minstens/.test(s2.groot), "jaar: zicht vanaf 1 januari is volledig: " + s2.groot);
  const later = PEOPLE.map(p => p.uid === "ingrid" ? Object.assign({}, p, { since: "2026-06-01" }) : p);
  const s3 = run([...BASE, ...zondag, ...extra], { people: later }).year(2026, { groupName: "Rekensukkels" }).slides.find(s => s.kind === "samen");
  ok(/^minstens /.test(s3.groot), "jaar: zicht pas vanaf juni geeft een ondergrens: " + s3.groot);
  const nieuwLid = PEOPLE.map(p => p.uid === "ingrid" ? Object.assign({}, p, { since: "2026-06-01", joined: "2026-06-01" }) : p);
  const s4 = run([...BASE, ...zondag, ...extra], { people: nieuwLid }).year(2026, { groupName: "Rekensukkels" }).slides.find(s => s.kind === "samen");
  ok(!/minstens/.test(s4.groot), "jaar: wie pas later lid werd, maakt de telling niet onvolledig: " + s4.groot);
  ok(/Op naar 2027!$/.test(J.slides[J.slides.length - 1].tekst), "jaar: slot");
  const t = JSON.stringify(J);
  for (const re of [/snelst/i, /reeks/i, /sneller/i, /record/i]) ok(!re.test(t), "jaar: geen prestaties " + re);
  eq(run(BASE.filter(r => r.date < "2026-01-08")).year(2026), null, "jaar: minder dan tien speeldagen geeft geen jaaroverzicht");
}
// 10. Mijlpalen alleen bij volledige geschiedenis (geen schijnzekerheid)
{
  const many = [];
  for (let i = 0; i < 500; i++) { many.push(R("aart", add("2025-08-01", i), "v~mur.1~a" + i)); many.push(R("ingrid", add("2025-08-01", i), "v~mur.1~i" + i)); }
  const api = run([...BASE, ...many], { today: add("2025-08-01", 505) });
  const t = JSON.stringify([api.person("aart"), api.person("ingrid")]);
  ok(/keer Murdoku gespeeld/.test(JSON.stringify(api.person("aart"))) || /puzzels opgelost/.test(JSON.stringify(api.person("aart"))), "mijlpaal: Aart (volledig) krijgt een mijlpaal");
  ok(!/gespeeld|opgelost/.test(JSON.stringify(api.person("ingrid").moment || "")), "mijlpaal: Ingrid (onvolledig) krijgt geen tellende mijlpaal: " + t);
  const zonder = run([...BASE, R("peter", TODAY, "bin.2")], { groupFull: false });
  ok(!JSON.stringify([zonder.home(), zonder.week(0), zonder.week(-1)]).includes("samen de"), "groepsmijlpaal: niet zonder volledige groepsgeschiedenis");
  const met = run(BASE.filter(r => r.date <= "2026-02-01"), { today: "2026-02-01" });
  const wk = Array.from({ length: 30 }, (_, i) => met.week(-i));
  ok(wk.some(w => w.moments.some(m => /^\w+ losten jullie samen de 1\.000e puzzel op\.$/.test(m.text))), "groepsmijlpaal: wel met volledige groepsgeschiedenis");
}
// 11. Uitnodiging alleen met een aanleiding, hooguit één per week, "nee, dank je" telt twee maanden
{
  const rows = [...BASE, ...Array.from({ length: 12 }, (_, i) => R("peter", add("2026-09-01", i), "hex.1"))];
  const api = run(rows);
  eq(api.mine().invite, "hex", "uitnodiging: Hexcells (vaak gespeeld, al een maand niet)");
  eq(run(BASE).mine().invite, null, "uitnodiging: geen aanleiding, geen uitnodiging");
  eq(run(rows, { seen: M.decline({}, "hex", add(TODAY, -10)) }).mine().invite, null, "uitnodiging: na nee, dank je niet terug");
  eq(run(rows, { seen: { "uitnodiging:star": add(TODAY, -2) } }).mine().invite, null, "uitnodiging: hooguit één per week");
}
// 12. Persoonlijke pagina: verhaal en momenten
{
  const api = run([...BASE, R("peter", TODAY, "bin.2")]);
  const m = api.mine();
  ok(/^Je speelde inmiddels <b>[\d.]+ puzzels<\/b>, sinds maart 2025\.$/.test(m.story[0]), "mijn: verhaal begint met aantal en startmaand: " + m.story[0]);
  eq(m.story[1], "Binair is je oude vertrouwde favoriet.", "mijn: favoriet");
  eq(m.story[2], "Je puzzelt het liefst ’s avonds.", "mijn: ritme");
}
// 13. Namen zijn veilig als HTML
{
  const people = [{ uid: "peter", name: "Peter", full: true }, { uid: "x", name: "<img src=x>", full: true }];
  const api = run([R("x", TODAY, "bin.2"), R("peter", TODAY, "bin.2")], { people });
  ok(!allText(api).includes("<img"), "html: naam wordt ge-escaped");
}
// 13b. Zelfde telling als de huidige persoonlijke pagina: dagpuzzels én vrije puzzels, alleen soorten die nu in de app zitten, geen dubbelen
{
  const rows = [R("peter", "2026-12-01", "bin.2"), R("peter", "2026-12-01", "bin.2"), R("peter", "2026-12-02", "v~bin.2~x"), R("peter", "2026-12-03", "kakuro.1"), R("peter", "2026-12-04", "star.1")];
  eq(run(rows).mine().story[0], "Je bent op 1 december begonnen en speelde al 3 puzzels.", "telling: dag + vrij, zonder dubbel en zonder oude soort");
}
// 14. Zuiver: geen Firestore of netwerk, invoer blijft onaangeroerd
{
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const re of [/PD_DB/, /firebase/i, /firestore/i, /getDoc/, /onSnapshot/, /\bfetch\(/, /XMLHttpRequest/, /lastRows/]) ok(!re.test(code), "zuiver: moments.js gebruikt " + re);
  const rows = Object.freeze([...BASE, R("peter", TODAY, "bin.2")].map(r => Object.freeze(r)));
  const api = run(rows);
  try { allText(api); } catch (e) { ok(false, "zuiver: motor wijzigt de invoer (" + e.message + ")"); }
}
// 14b. Geen emoji: niet in de motor en niet in wat hij teruggeeft; elk moment heeft een bekende icoonnaam
{
  const EMOJI = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B50\u2B55\uFE0F]/u;
  ok(!EMOJI.test(src), "geen emoji in js/moments.js");
  const api = run([...BASE, R("peter", TODAY, "nono.2", { h: 7 }), R("aart", TODAY, "nono.2", { h: 7 })]);
  const t = allText(api);
  ok(!EMOJI.test(t), "geen emoji in de teksten van de motor");
  const ICONS = ["mijlpaal", "ster", "eerste", "oud", "samen", "welkom", "vroeg", "laat"];
  const all = [...api.today().moments, ...api.week(-1).moments, ...api.mine().moments, ...PEOPLE.map(p => api.person(p.uid).moment).filter(Boolean)];
  ok(all.length && all.every(m => ICONS.includes(m.icon) && !("emoji" in m)), "elk moment heeft een icoonnaam: " + JSON.stringify(all.map(m => m.icon)));
}
// 15. Rekentijd met 15.000 resultaten (± 800 dagen, drie tot vijf puzzelaars)
{
  const big = [];
  const ppl = [...PEOPLE, { uid: "kees", name: "Kees", full: true }, { uid: "mila", name: "Mila", full: false, since: "2025-06-01" }];
  const T = ["bin.1", "bin.2", "star.1", "nono.2", "hex.1", "mur.1", "plus.1"];
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let d = add(TODAY, -800); big.length < 15000; d = add(d, 1)) for (const p of ppl) { const n = Math.floor(rnd() * 6); for (let i = 0; i < n; i++) big.push(R(p.uid, d, T[Math.floor(rnd() * T.length)], { h: 6 + Math.floor(rnd() * 17), m: Math.floor(rnd() * 60), secs: 60 + Math.floor(rnd() * 600) })); }
  const times = [];
  for (let i = 0; i < 5; i++) { const t0 = performance.now(); const api = run(big, { people: ppl }); allText(api); api.week(-3); times.push(performance.now() - t0); }
  times.sort((a, b) => a - b);
  const med = times[2];
  console.log(`Rekentijd 15.000 regels, alle schermen: mediaan ${med.toFixed(1)} ms (min ${times[0].toFixed(1)}, max ${times[4].toFixed(1)})`);
  ok(med < 120, `rekentijd: ${med.toFixed(1)} ms is te traag (grens 120 ms op CI; een oudere iPad is ruwweg 3 à 5 keer trager)`);
  const inp = { rows: big, people: ppl, me: "peter", today: TODAY, names: NAMES, groupFull: true, seen: {} };
  const a = M.get(inp); const t1 = performance.now(); const b = M.get(inp); const hit = performance.now() - t1;
  ok(a === b, "geheugen: zelfde rijen geven dezelfde uitkomst zonder opnieuw te rekenen");
  ok(hit < 5, `geheugen: tweede keer ${hit.toFixed(2)} ms`);
  ok(M.get(Object.assign({}, inp, { rows: [...big] })) !== a, "geheugen: nieuwe resultaten geven een nieuwe berekening");
}

if (fails) { console.error(`FAIL: ${fails} controle(s) van de momentenmotor mislukt`); process.exit(1); }
/* K19: de kop van de groepspagina is het bijzonderste moment van vandaag. */
{const g=(await import("node:fs")).readFileSync("js/groep.js","utf8"),a=g.indexOf(" const BIJZONDER="),b=g.indexOf(" function hoofd(D)");
 const kop=new Function("zonderPunt","hoofdletter",g.slice(a,b)+";return kopVanVandaag")(x=>x.replace(/\.$/,""),x=>x[0].toUpperCase()+x.slice(1)),m=(kind,text,key="")=>({kind,text,key});
 const gelijk=(x,y,t)=>eq(JSON.stringify(x),JSON.stringify(y),t);
 gelijk(kop([],"Wie begint er vandaag?",0),{kop:"Wie begint er vandaag?",onder:""},"kop: zonder moment de gewone zin");
 gelijk(kop([m("terug","Kees is er weer bij."),m("nieuw","Joost puzzelt voor het eerst mee.")],"Kees en Joost puzzelden al",2),{kop:"Joost puzzelt voor het eerst mee",onder:"Kees en Joost puzzelden al. Kees is er weer bij."},"kop: bijzonderste eerst");
 gelijk(kop([m("vroeg","Aart was er vroeg bij: de eerste puzzel was om 06:12 klaar.")],"Aart puzzelde al",1),{kop:"Aart was er vroeg bij",onder:"De eerste puzzel was om 06:12 klaar."},"kop: uitleg na de dubbele punt eronder");
 gelijk(kop([m("samen","Jij en Aart maakten allebei de Binair van vandaag.","samen:a+b")],"Aart en jij puzzelden al",2),{kop:"Jij en Aart maakten allebei de Binair",onder:""},"kop: niemand dubbel");
 gelijk(kop([m("eerste","Aart speelde vandaag voor het eerst Nonogram.")],"Aart en jij puzzelden al",2),{kop:"Aart speelde voor het eerst Nonogram",onder:"Aart en jij puzzelden al."},"kop: vandaag staat er al boven")}
console.log("OK: momentenmotor – stille situaties, spelregels, eerlijkheid, zuiverheid en rekentijd");
