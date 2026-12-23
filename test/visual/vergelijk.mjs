#!/usr/bin/env node
// Vergelijkt de schermen van deze werkmap met die van develop: eerst dezelfde screenshots van develop, dan van hier.
//   node test/visual/vergelijk.mjs                         alles (ongeveer 15 minuten)
//   node test/visual/vergelijk.mjs --only=groep-vandaag    alleen dit scherm (opties gaan door naar snapshot.mjs)
//   node test/visual/vergelijk.mjs --basis=origin/main     met een andere versie vergelijken
// Uitkomst: test/visual/rapport.html (voor en na naast elkaar), rapport.json en diff/.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url)), ROOT = join(HERE, "../..");
const args = process.argv.slice(2), basis = (args.find(a => a.startsWith("--basis=")) || "--basis=origin/develop").slice(8);
const door = args.filter(a => !a.startsWith("--basis="));
const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8" }).trim();
const run = (...a) => spawnSync(process.execPath, a, { stdio: "inherit", cwd: ROOT }).status ?? 1;

const map = join(mkdtempSync(join(tmpdir(), "gepuzzellig-")), "basis");
git("worktree", "add", "--detach", map, basis);
let fout = 0;
try {
  if (run(join(HERE, "make-fixture.mjs"))) process.exit(2);
  for (const f of ["baseline", "diff", "out", "rapport.json", "rapport.html"]) rmSync(join(HERE, f), { recursive: true, force: true });
  console.log(`\nVoor: ${basis} (${git("rev-parse", "--short", basis)})`);
  // Een scherm dat alleen in deze werkmap bestaat, kan op develop niet openen: dat is hier geen fout.
  run(join(HERE, "snapshot.mjs"), "--update", `--app=${map}`, ...door);
  console.log("\nNa: deze werkmap");
  fout = run(join(HERE, "snapshot.mjs"), ...door);
} finally { git("worktree", "remove", "--force", map); }

const rapport = join(HERE, "rapport.json");
if (existsSync(rapport)) {
  const r = JSON.parse(readFileSync(rapport, "utf8")).results, anders = r.filter(x => x.status !== "gelijk");
  const img = (dir, f) => existsSync(join(HERE, dir, f)) ? `<img src="${dir}/${f}" alt="" loading="lazy">` : "<p>bestaat hier niet</p>";
  writeFileSync(join(HERE, "rapport.html"), `<!doctype html><html lang="nl"><meta charset="utf-8"><title>Schermvergelijking</title>
<style>body{font:16px system-ui;margin:24px;background:#eee}section{margin:0 0 32px}div{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}img{max-width:100%;border:1px solid #999}</style>
<h1>${anders.length} van ${r.length} schermen anders dan ${basis}</h1>
${anders.map(x => `<section><h2>${x.file.replace(".png", "")} · ${x.status}</h2><div>${img("baseline", x.file)}${img("out", x.file)}</div></section>`).join("\n")}</html>`);
  console.log("Voor en na naast elkaar: test/visual/rapport.html");
}
process.exitCode = fout;
