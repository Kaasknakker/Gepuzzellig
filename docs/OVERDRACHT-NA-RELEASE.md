# Overdracht na de release van 10 december 2026

Startpunt voor een nieuwe chat. Lees eerst `docs/AI-WERKWIJZE.md` (vaste afspraken), daarna dit bestand.

## Stand

- **Productie:** v260 staat sinds 10 december op main (mergecommit `2a3f72f`, PR #194). Alleen de webclient; Firebase-regels, Functions en `CNAME` zijn ongewijzigd. Zie `docs/RELEASECONTROLE-2026-12-10.md`.
- **Nieuwe Murdoku-scènes** (m6) gelden vanaf de dagpuzzel van 10 december (`MUR6FROM` in `js/core.js`). Begonnen voortgang houdt zijn eigen versie (`murVersion` leest `mv`).
- **Open PR's die open blijven:** #111 (minder reads) en #21 (vangnet). Niet sluiten zonder overleg.

## Aanbevolen volgorde

1. **Een week stabiliseren (S0).** Peter en Aart spelen gewoon. Meldingen eerst onderzoeken en rapporteren (ernst, oorzaak, voorstel), pas na akkoord bouwen. Bugs in productie: fix via develop en een nieuwe release, of een gerichte PR naar main alleen met expliciet akkoord.
2. **Reads beperken (#111 en "Bekende schuld" in `docs/VERBETERPLAN.md`).** Reads groeien mee met de geschiedenis en de volledige herlaad bij openen is de grootste post. #111 eerst opnieuw opbouwen vanaf de actuele develop (geen gestapelde PR's), daarna meten.
3. **Nieuwe indeling groeps-, persoonlijke en profielpagina (S2, S8).** Het grootste afgesproken werk na de release.
   - Ontwerp: design-artifact "Gepuzzellig – nieuwe indeling" (https://claude.ai/artifact/R9WBxGRWsFpcaRvkdH5RJW), met de artboards Vandaag, Terugkijken, Puzzelaars, Persoonlijk, Profiel en iPad.
   - Daarin al besloten: icoontjes (rood ✕ met aantal voor fouten, lamp voor hints, groen "✓ foutloos"), chevrons › en ⌄, vrij puzzelen telt mee in de statistiek, groepsreeks telt bij minstens één dagpuzzel per persoon, navigatiebalk vast bovenaan op de hoofdschermen.
   - Nog open: variant telefoon vs. groot scherm voor de groepspagina, "Samen gespeeld", "Mooie momenten".
   - Bouwen in kleine PR's, iPhone eerst. CSS meteen opruimen volgens regel 10.
4. **Kleinere puzzelideeën:**
   - S37: Nonogram, om de 5 vakjes een duidelijkere lijn.
   - S38: Star Battle 8×8 is te makkelijk. Eerst een meetinstrument voor moeilijkheid voor alle generatoren; de eerdere poging gaf ongeldige metingen.
5. **Later / ideeën:**
   - Tijdelijk kerstthema (niveau 1: kleuren en decoratie).
   - 👏-reacties.
   - Afrondscherm "Aart deed deze ook".
   - Persoonlijk thema.
   - Testomgeving met een kopie van productiedata (Peter: voorlopig niet).

## Werkafspraken die in de praktijk belangrijk bleken

- Nederlands, kort, antwoord eerst. Geen "Tekst voor ChatGPT", tenzij gevraagd.
- Branches `claude/<onderwerp>` vanaf de actuele develop. PR via `gh api`. Peter squash-merget naar develop. Releases naar main altijd met **Create a merge commit**.
- Elke PR vanaf de actuele develop (regel 9). Na een merge die dezelfde regels raakt: opnieuw opbouwen in plaats van stapelen.
- Altijd `git add <bestanden>`, nooit `git add -A` (node_modules-incident).
- Draai vóór elke push alle CI-scripts plus het codebudget (`node .github/scripts/check-code-budget.mjs`). Geen nieuwe `!important`, nieuwe kleuren of lettergroottes. Gebruik bestaande variabelen.
- Lokaal testen:
  - `python3 -m http.server 8765` in de repo, met Playwright.
  - `#authgate` weghalen.
  - Dagpuzzels laden: patch `progressList=()=>[]` en `dayProgressLimitReached=()=>false`.
- Murdoku:
  - Hints volgen `docs/CONTROLE-HINTS.md`.
  - Kruisjes gelden per vakje, niet per voorwerp.
  - Eén plaatje per voorwerp per puzzel. Stoel en kast worden per scène gekozen in `murIcon` (`js/puzzles/murdoku.js`).
- iOS-webapp: de statusbalkkleur wordt alleen bij het openen gezet; iOS negeert wijzigingen daarna. Geen doorzichtige statusbalk (die geeft vervaging).
