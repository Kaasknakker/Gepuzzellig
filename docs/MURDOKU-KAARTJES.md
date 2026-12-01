# Murdoku: kaartjes opnieuw ontworpen (voorstel)

Meting op 25 puzzels per niveau (scène-modus, m6). Doel: elk niveau voelt consistent, elk kaartje is een logische stap, zoals in het origineel (één zin per persoon, algemene aanwijzingen vanaf gemiddeld).

## Wat er nu is
- Kaartjes komen uit één pool en worden gekozen op wat de solver nodig heeft, niet op hoe het speelt.
- Alle niveaus gebruiken dezelfde soorten. Positiekaartjes ("hogere rij dan X", "meer naar links dan X") zijn ruim een kwart van alle aanwijzingen, ook in makkelijk (26%) en gemiddeld (27%).
- Makkelijk heeft vaak kaartjes als "Er stond een plant in dezelfde kolom als Finn, in dezelfde ruimte." Dat is een lastige zin voor een beginnersniveau.
- Per persoon zijn er 1 tot 3 losse zinnen, soms vreemd gecombineerd ("Was alleen. Stond meer naar rechts dan Daan.").
- Moeilijk (niveau 3/6) gebruikt dezelfde pool als makkelijk; het verschil zit alleen in het aantal stappen dat de solver nodig heeft.

## Voorstel: recepten per niveau
Elk kaartje is één zin per persoon (of twee die bij elkaar horen: kamer + voorwerp).

| Niveau | Kaartjes die er vooral in horen | Beperkt of niet |
|---|---|---|
| Makkelijk (1/4) | kamer, "zat op de X", "naast de X", enkele rij/kolom | geen hoger/lager/links/rechts; maximaal 1 persoon-relatie; minstens 1 direct te plaatsen persoon |
| Gemiddeld (2/5) | kamer + voorwerp samen, "alleen / niet alleen", 1 algemene aanwijzing | maximaal 2 positiekaartjes; minstens 1 stap met twee kaartjes combineren |
| Moeilijk (3/6) | persoon-relaties, positiekaartjes, 2 algemene aanwijzingen | niemand direct te plaatsen |
| Expert (later) | tellen en pariteit, grote borden | |

Algemene aanwijzingen (nieuw): bijvoorbeeld "Niemand zat alleen in een kamer met een bed", "In elke kamer stond hoogstens één persoon naast een tafel". De solver moet ze als regel begrijpen.

## Bouwvolgorde
1. Recepten in de generator afdwingen (alleen scène-modus, m6) en meten.
2. Algemene aanwijzingen: solver, generator, tekst.
3. Hints in Murdoku-stijl met het nieuwe kaartjesmodel.

## Let op
De exacte zinnen van de originele screenshots staan niet in dit document; de recepten zijn gebaseerd op eerdere waarnemingen (één zin per persoon, "de X" bij unieke voorwerpen, algemene aanwijzingen vanaf gemiddeld). Peter keurt de recepten goed voordat er gebouwd wordt.
