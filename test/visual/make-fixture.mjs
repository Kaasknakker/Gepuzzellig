#!/usr/bin/env node
// Maakt test/visual/fixture.json uit scripts/seed-test-groups.mjs, met een vaste klok.
// Er wordt geen Firebase-project aangeroepen: firebase-admin wordt vervangen door admin-shim/.
import { register } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { FIXED_TIME, AUTH_UID } from "./config.mjs";

register("./admin-shim/hooks.mjs", import.meta.url);
const fixed = Date.parse(FIXED_TIME), RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...a) { super(...(a.length ? a : [fixed])); }
  static now() { return fixed; }
};
const { store } = await import("./admin-shim/firestore.mjs");
// Peter kent elke puzzel al; anders staat de korte uitleg van de eerste keer (js/tutorials.js) over het bord.
const SOORTEN = ["star", "nono", "bin", "hex", "plus", "mur"], elk = v => Object.fromEntries(SOORTEN.map(t => [t, v]));
store["profiles/" + AUTH_UID] = { authUid: AUTH_UID, playerId: "p_" + AUTH_UID, displayName: "Peter", groupId: "g_testrekensukkels", role: "admin", createdAt: fixed - 30 * 864e5, theme: "", accent: "", preferences: { favoritePuzzleTypes: SOORTEN, dailyDifficulty: elk("normal"), tutorials: elk("completed") } };
process.env.GOOGLE_CLOUD_PROJECT = "gepuzzellig-test"; // vereist door het seed-script; er wordt niets verstuurd
await import(pathToFileURL(fileURLToPath(new URL("../../scripts/seed-test-groups.mjs", import.meta.url))).href);
// Correctie: scripts/seed-test-groups.mjs schrijft dagresultaten als "bin.normal", maar de app schrijft
// "bin" (Normaal), "bin.1" (Makkelijk) en "bin.3" (Moeilijk); zie sfx/dailyLevels. Zet ze hier om, zodat
// Home en het groepsoverzicht de testresultaten net zo tellen als echte resultaten.
const LVL = { easy: 1, normal: 2, hard: 3 };
let omgezet = 0;
for (const [k, v] of Object.entries(store)) {
  if (!k.startsWith("groupActivity/") || v.mode !== "daily" || !/\.(easy|normal|hard)$/.test(v.resultType || "")) continue;
  const lvl = LVL[v.difficulty] || 2, type = v.puzzleType + (lvl === 2 ? "" : "." + lvl);
  v.resultType = type; v.puzzleKey = v.puzzleDate + ":" + type; omgezet++;
}
console.log("dagresultaten omgezet naar app-formaat:", omgezet);

// Aanvulling: Peter heeft vandaag Hexcells (foutloos) en Pluszle (met fout en hint) opgelost, zodat Home ook klare tegels
// en vergelijkingen toont. Binair (de Puzzel van de dag), Star Battle en Murdoku blijven speelbaar. Het seed-script blijft ongewijzigd.
const pid = "p_" + AUTH_UID, dag = FIXED_TIME.slice(0, 10);
for (const [t, secs, mist, hints, min] of [["hex", 98, 0, 0, 95], ["plus", 143, 1, 1, 60]]) {
  const key = dag + ":" + t, id = encodeURIComponent(pid + "|" + key).replace(/\./g, "%2E");
  for (const groupId of ["g_testduo", "g_testzes", "g_testrekensukkels"]) {
    const doc = { schemaVersion: 1, groupId, playerId: pid, name: "Peter", puzzleDate: dag, completedOn: dag, puzzleType: t, resultType: t, mode: "daily", difficulty: "normal", variant: "", deviceVariant: "default", puzzleKey: key, secs, mist, hints, hintSteps: {}, completedAt: fixed - min * 60000 };
    store["groupActivity/" + groupId + "/items/" + id] = doc;
    store["playerResults/" + pid + "/items/" + id] = doc;
  }
}

const out = fileURLToPath(new URL("./fixture.json", import.meta.url));
const sorted = Object.fromEntries(Object.keys(store).sort().map(k => [k, store[k]]));
writeFileSync(out, JSON.stringify(sorted, null, 1) + "\n");
console.log("fixture.json:", Object.keys(store).length, "documenten");
