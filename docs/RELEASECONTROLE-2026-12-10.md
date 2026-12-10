# Releasecontrole 10 december 2026

Peter heeft op 10 december akkoord gegeven om develop naar main te zetten.

## Wat er verandert

- Webclient v259 → v260 (index.html en sw.js), zodat de service worker de nieuwe bestanden ophaalt.
- `MUR6FROM` = 2026-12-11: nieuwe Murdoku-scènes vanaf de dag na de release.
- Alleen de webclient. `firestore.rules`, `functions/`, `firebase.json`, workflows en `CNAME` (`gepuzzellig.nl`) zijn gelijk aan main.
- `main` heeft geen commits die develop mist (alleen eerdere release-mergecommits en `CNAME`).

## Gecontroleerd

- Alle CI-scripts en het codebudget zijn groen op de release-branch.
- Dagpuzzels van 1 t/m 12 december zijn voor alle zes de types vergeleken tussen main en develop. Ze zijn gelijk, behalve Murdoku op 11 en 12 december (bedoeld: nieuwe scènes). Begonnen voortgang van vandaag en eerder blijft dus geldig.
- Kwaliteitsronde (reeksen, schermen, data-reads, sync) eerder deze week; zie de gesprekken van 6–9 december.

## Na het samenvoegen

1. Peter voegt de release-PR (base `main`, compare `develop`) samen met **Create a merge commit**.
2. Controleer de Actions en Pages-deploy op de nieuwe main-SHA en https://gepuzzellig.nl/.
3. Open de app op iPad en iPhone: inloggen, bestaande voortgang, dagpuzzel van vandaag hervatten, versie v260.
4. Bij problemen: stoppen en melden. Terugdraaien gaat via een revert-PR van de mergecommit naar main, nooit via reset of force-push.
