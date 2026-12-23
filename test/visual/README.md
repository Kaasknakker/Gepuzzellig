# Schermvergelijking

Laat zien welke schermen een wijziging verandert. Dezelfde screenshots worden twee keer gemaakt: van `develop` en van je
werkmap. Er staan daarom geen plaatjes in de repository, en er hoeft niets te worden bijgehouden.

```sh
node test/visual/vergelijk.mjs                                   # alles
node test/visual/vergelijk.mjs --only=home,groep-vandaag         # alleen deze schermen
node test/visual/vergelijk.mjs --only=home --device=iphone --theme=dark
```

De uitkomst staat in `rapport.html`: voor en na naast elkaar. De schermnamen staan bij `SCREENS` in `snapshot.mjs`.

## Afspraken

- **Verschillen zijn geen fout.** Bij het vernieuwen van een scherm horen ze erbij. Noem in de PR welke schermen veranderen.
- **Verandert er een ander scherm dan bedoeld, dan is de wijziging niet klaar.** Let vooral op `dag-*`, `hint-*`, `bin-*`
  en `mur-*`: de puzzelschermen horen gelijk te blijven als je aan een overzicht werkt.
- **Een scherm dat niet opent of een JavaScript-fout is wel een fout** (rode run).
- Verdwijnt of verandert een knop, werk dan het scherm in `SCREENS` bij in dezelfde PR.

## Hoe het werkt

- De echte `index.html`, CSS en JavaScript draaien in Chromium. `fake-firebase.js` vervangt Firebase; ander internetverkeer wordt geblokkeerd.
- De testdata komt uit `scripts/seed-test-groups.mjs` (Rekensukkels heeft ruim een jaar geschiedenis). `make-fixture.mjs` zet de
  dagresultaten om naar het formaat van de app en laat Peter vandaag Hexcells en Pluszle klaar hebben.
- Het is altijd maandag 14 december 2026, 15:00. `Math.random` ligt vast en animaties staan uit.
- Kleine renderruis telt niet mee: 4 per kleurkanaal, hooguit 10 losse pixels.
- Playwright moet vindbaar zijn, bijvoorbeeld met `NODE_PATH=…/node_modules`.
- Dit is Chromium en geen Safari. Een echte iPad en iPhone blijven nodig, zeker voor het lettertype en de Pencil.
