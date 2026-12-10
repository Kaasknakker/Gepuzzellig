# Releasecontrole 10 december 2026

Peter heeft op 10 december akkoord gegeven om develop naar main te zetten.

## Wat er verandert

- Webclient v259 → v260 (index.html en sw.js), zodat de service worker de nieuwe bestanden ophaalt.
- `MUR6FROM` = 2026-12-10: nieuwe Murdoku-scènes vanaf vandaag. Peter bevestigde dat nog niemand de Murdoku van 10 december had gespeeld; begonnen voortgang zou anders de oude versie houden (murVersion leest `mv` uit de voortgang).
- Alleen de webclient. `firestore.rules`, `functions/`, `firebase.json`, workflows en `CNAME` (`gepuzzellig.nl`) zijn gelijk aan main.
- `main` heeft geen commits die develop mist (alleen eerdere release-mergecommits en `CNAME`).

## Gecontroleerd

- Alle CI-scripts en het codebudget zijn groen op de release-branch.
- Dagpuzzels van 1 t/m 12 december zijn voor alle zes de types vergeleken tussen main en develop. Ze zijn gelijk, behalve Murdoku vanaf 10 december (bedoeld: nieuwe scènes). Begonnen voortgang van eerdere dagen blijft dus geldig.
- Kwaliteitsronde (reeksen, schermen, data-reads, sync) eerder deze week; zie de gesprekken van 6–9 december.

## Na het samenvoegen

1. Peter voegt de release-PR (base `main`, compare `develop`) samen met **Create a merge commit**.
2. Controleer de Actions en Pages-deploy op de nieuwe main-SHA en https://gepuzzellig.nl/.
3. Open de app op iPad en iPhone: inloggen, bestaande voortgang, dagpuzzel van vandaag hervatten, versie v260.
4. Bij problemen: stoppen en melden. Terugdraaien gaat via een revert-PR van de mergecommit naar main, nooit via reset of force-push.

## Tweede release 10 december (v261)

Peter gaf 's avonds akkoord om develop opnieuw naar main te zetten, vóór middernacht, zodat de nieuwe Murdoku-regel voor iedereen tegelijk ingaat.

- Webclient v260 → v261. Inhoud: #196 (hint alleen met geplaatste personen; m7: óp een bank of bed zitten is niet ernaast, vanaf de dagpuzzel van 11 december) en #197 (korte Murdoku-hints, S40).
- Alleen de webclient. `firestore.rules`, `functions/`, `firebase.json`, workflows en `CNAME` (`gepuzzellig.nl`) zijn gelijk aan main.
- Murdoku-borden van 1 t/m 10 december (alle niveaus, normaal en weekend, groepscast en neutrale namen: 120 borden) zijn gelijk tussen main en develop. Andere puzzelsoorten: geen generatorwijzigingen.
- Moet vóór 11 december 00:00 op main staan. Anders krijgt wie de puzzel van 11 december vóór de release opent het m6-bord, en wie hem daarna opent het m7-bord.
