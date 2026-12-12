// Geen emoji in de app (besluit Peter, 12 december 2026): ze zien er goedkoop uit en lijken typisch AI-werk.
// Controleert alle bestanden die in de app of de uitnodigingsmail terechtkomen. Teksttekens zoals ✓, ★, ⬢ en ·
// zijn geen emoji en mogen. Gebruik eigen lijniconen (uiicon/uic, MICON) of gewoon tekst.
// proef-layout.html is een gegenereerde kopie (experiments/layout/build.mjs) en wordt overgeslagen.
import fs from "node:fs";
import { execSync } from "node:child_process";

const EMOJI = /[\u{1F000}-\u{1FAFF}]|[☀-➿⬀-⯿]️|[⌚⌛⏩⏪⏫⏬⏰⏳☔☕♈-♓♿⚓⚡⚪⚫⚽⚾⛄⛅⛎⛔⛪⛲⛳⛵⛺⛽✅✊✋✨❌❎❓❔❕❗➕➖➗➰➿⬛⬜⭐⭕]/gu;
const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(f =>
  /^(js\/.*\.js|css\/.*\.css|functions\/[^/]*\.js|[^/]*\.html|manifest\.webmanifest|sw\.js)$/.test(f) && f !== "proef-layout.html");

const hits = [];
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(EMOJI)) hits.push(`${f}:${i + 1}  ${m[0]}  …${line.slice(Math.max(0, m.index - 40), m.index + 30).trim()}…`);
  });
}
if (hits.length) {
  console.error(`FAIL: ${hits.length} emoji in de app. Vervang ze door een lijnicoon of tekst (docs/AI-WERKWIJZE.md, "Geen emoji in de app").`);
  for (const h of hits.slice(0, 40)) console.error("  " + h);
  process.exit(1);
}
console.log(`OK: geen emoji in ${files.length} app-bestanden`);
