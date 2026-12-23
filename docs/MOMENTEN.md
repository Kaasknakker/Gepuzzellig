# Momentenmotor

`js/moments.js` maakt uit de al geladen resultaten gewone zinnen en mooie momenten voor Home, Vandaag, Terugkijken, Puzzelaars en de persoonlijke pagina. Het ontwerp staat op het canvas, op de borden "(nieuw)" en "Als het stil is".

## Afspraken

- **Eén plek.** Alle logica voor momenten, karakterzinnen, mijlpalen, herinneringen en uitnodigingen zit in dit ene bestand. Schermen vragen alleen iets op; ze rekenen zelf niets uit.
- **Puur.** De motor leest niets uit Firestore en schrijft er niets naartoe. Alle gegevens komen binnen via `build`/`get`. `check-moments.mjs` controleert dit: er zijn geen verwijzingen naar Firestore of het netwerk, en de invoer blijft onaangeroerd.
- **Geen extra reads.** Schermen geven `lastRows` mee. Die rijen komen al binnen via de bestaande listeners (`listenFrom`, met delta-cache). Bij het aansluiten van elk scherm controleren we dit opnieuw, ook bij het wisselen van groep en periode.
- **Rekentijd.** De motor indexeert één keer per nieuwe rijenlijst (`PD_MOMENTS.get` onthoudt de uitkomst). Elke weergave wordt daarna ook onthouden. Hoe lang het rekenen duurt, staat in `api.ms`. Met `?perf=1` komt die tijd ook in het meetlogboek (`PDPERF`).
  - Lokaal gemeten met 15.000 regels: alle schermen samen gemiddeld zo'n 30 ms. De CI drukt bij elke controle de gemeten tijd af.
  - Grens in de test: 120 ms.
- **Telling zoals de huidige app.** Dagpuzzels en vrije puzzels tellen allebei mee, alleen soorten die nu in de app zitten (`names`), en elke puzzel één keer (per persoon, dag en bord).
- **Teksten zijn veilig als HTML.** Namen worden ge-escaped. Getallen in het verhaal staan in `<b>`.
- **Variatie (`seen`).** Wat al getoond is, wordt alleen op het apparaat bewaard: localStorage-sleutel `pdmomenten`, opgeruimd na 90 dagen.
  - Na het tonen: `seen = PD_MOMENTS.remember(seen, momenten, vandaag)`.
  - Na "nee, dank je" op een uitnodiging: `PD_MOMENTS.decline(seen, soort, vandaag)`.

## Aangesloten schermen

- **Profiel** (`js/profiel.js`), alleen je eigen pagina: `mine()` levert de zinnen in het hoofdvlak en Mooie momenten (hetzelfde moment staat er één keer).
  - De motor krijgt precies dezelfde rijen als Alle cijfers (`statsRows`, via `alleenIk`). Daarin is een dagpuzzel die je zowel op het grote scherm als op de telefoon maakte al samengevoegd, en de resultaten gelden voor de gekozen groep. Het totaal in het hoofdvlak is daardoor gelijk aan "alles" bij Alle cijfers.
  - De uitnodiging (`invite`) wordt sinds 23 december niet meer getoond; bij elke puzzel op Profiel staat nu wanneer je hem voor het laatst speelde.

De groepspagina staat in `js/groep.js`; `motor(D)` is daar de ene, gedeelde aanroep voor de groep.

- **Groep · hoofdvlak "Vandaag"**: de dagmomenten van `today()`. De zin zelf ("Aart, Kees en jij puzzelden al") maakt `hoofd(D)` uit `today().who`. `momentPeople` in core.js geeft de leden mee:
  - alleen jijzelf hebt `full`;
  - van anderen is `since` de dag vanaf wanneer jullie allebei lid waren, en `joined` hun eigen startdag in de groep.
  - Wat al getoond is, wordt bewaard zodat er variatie in de momenten zit.

- **Groep · Mooie momenten** (hooguit vier): de weekmomenten van `week(0)`, het nieuwste moment van een puzzelaar (`person(uid)`, zonder trend), uit de oude doos (`oud`) en `together()`.

- **Groep · De puzzelaars**: de karakterzin van `person(uid)`. De trend staat op de pagina van die puzzelaar.

- **Alle dagen**: het weekverhaal (`week(offset).lines`), en bij eerdere weken ook de weekmomenten van die week. Bij deze week staan die al op de groepspagina.

- **Home · groepskaart**: `home()` per groep, met `PD_MOMENTS.build` in plaats van `get`. Home rekent met de groepsactiviteit die het al heeft (een paar dagen); `get` heeft één geheugenplek en die blijft zo voor de groepspagina.

- **Jaaroverzicht**: `year(jaar, {groupName})` op de persoonlijke pagina, van 1 december tot en met 15 januari, als knop in het hoofdvlak van Profiel. Dezelfde aanroep als de groepspagina (`get` met dezelfde rijen en mensen), dus gedeeld geheugen.

## Wat de aanroeper moet meegeven

```js
PD_MOMENTS.get({
  rows: lastRows,                 // resultaten (eigen + groep), zoals ze al geladen zijn
  people: [{uid, name, full, since, joined}],
  me: uid, today: "2026-12-12", names: TYPES,
  groupFull: false,               // true alleen als de hele groepsgeschiedenis zichtbaar is
  bases: [...],                   // optioneel: soorten die je nu kunt spelen (voor de uitnodiging)
  seen: PD_MOMENTS.loadSeen()
})
```

- **`full`**: alle resultaten van deze persoon zijn zichtbaar.
  - Voor jezelf is dat altijd zo.
  - Voor een ander alleen als dat zeker is. Bij de oprichtersgroep geldt dat via de oude resultaten.
  - Zonder `full` geen tellende mijlpalen ("500 keer Murdoku"), geen "voor het eerst" en geen herinneringen uit de oude doos over die persoon.
- **`since`**: vanaf welke dag de resultaten van een ander zichtbaar zijn. Meestal is dat de dag waarop je zelf in de groep kwam. Een "deze maand vaker"-moment kan pas na 120 dagen zicht. "Is er weer bij" kan pas na 7 dagen zicht.
- **`joined`**: de dag waarop iemand in de groep kwam. Die telt mee voor de groepsteller.
- **`groupFull`**: zonder deze vlag geen groepsmijlpalen ("samen de 4.000e puzzel").

## Wat de motor teruggeeft

| Aanroep | Voor | Inhoud |
| --- | --- | --- |
| `today()` | Groep, hoofdvlak | `line` (wie er was) en 0–2 dagmomenten. De tweede alleen als het om iets anders gaat. |
| `home()` | Home | `line`, plus een groepsmijlpaal alleen op de dag zelf. |
| `week(offset)` | Groep en Alle dagen | `lines` (weekverhaal), 0–2 weekmomenten (niet van vandaag), `oud` (uit de oude doos of `null`), `days`. |
| `together()` | Groep, Mooie momenten | "X en Y maakten al ruim N keer dezelfde puzzel" (een ondergrens, vanaf 10 keer) en "Samen dekken jullie de dag: …" (alleen bij 2 tot 4 mensen met verschillende dagdelen). |
| `person(uid)` | Groep en de pagina van een puzzelaar | `character` (vast per kalendermaand; "Is net begonnen…" de eerste maand of de eerste 20 puzzels) en het nieuwste `moment`. |
| `year(jaar, {groupName})` | Jaaroverzicht | Dia's `{kind, kop, groot, tekst, base?, hist?, uids?}`: intro, dagen, favoriet, een mooi moment, iets nieuws, ritme, samen ("op dezelfde dag"; "minstens" als het zicht pas na 1 januari begon). `null` bij minder dan tien speeldagen. Geen snelste tijden of reeksen. |
| `mine()` | Profiel | `story`, `moments` (laatste 60 dagen, hooguit 4, anders je eerste puzzel) en `invite` (een soort of `null`). |
| `when(dag)` | overal | vandaag, gisteren, dinsdag, 3 dec, 3 dec 2025. |

Elk moment ziet er zo uit: `{kind, key, icon, text, day}`. `icon` is een naam (mijlpaal, ster, eerste, oud, samen, welkom, vroeg, laat), geen emoji. De schermen tekenen er een eigen lijnicoon bij (`MICON` in core.js). In de app komen geen emoji.

## Spelregels in de code

1. Alleen wat uit de gegevens blijkt.
2. "Allebei" betekent hetzelfde bord (dezelfde variant) op dezelfde dag.
3. Nooit mensen vergelijken.
4. Nooit afwezigheid benoemen.
   - "Is er weer bij" komt pas na 7 dagen weg, en pas na meer dan twee keer de gewone afstand tussen iemands speeldagen. Een weekendpuzzelaar is op zaterdag dus niet "weer terug".
5. Elk moment heeft één plek. Wat vandaag gebeurt, staat in het hoofdvlak "Vandaag". Pas morgen komt het bij Mooie momenten.
6. Niets bijzonders is niets tonen.
7. Momenten verlopen.
8. Een moment over dezelfde persoon of hetzelfde tweetal komt hooguit eens per week. Soorten momenten die de laatste 3 dagen al te zien waren, komen achteraan.
9. De uitnodiging komt alleen met een aanleiding: een soort minstens 10 keer gespeeld en al 30 dagen niet. Hooguit één per week. Na "nee, dank je" blijft die soort 60 dagen weg.
