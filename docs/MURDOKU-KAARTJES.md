# Murdoku: kaartjes opnieuw ontworpen (voorstel)

Meting op 25 puzzels per niveau (scène-modus, m6). Doel: elk niveau voelt consistent, elk kaartje is een logische stap, zoals in het origineel (één zin per persoon, algemene aanwijzingen vanaf gemiddeld).

## Wat er nu is
- Kaartjes komen uit één pool en worden gekozen op wat de solver nodig heeft, niet op hoe het speelt.
- Alle niveaus gebruiken dezelfde soorten. Positiekaartjes ("hogere rij dan X", "meer naar links dan X") zijn ruim een kwart van alle aanwijzingen, ook in makkelijk (26%) en gemiddeld (27%).
- Makkelijk heeft vaak kaartjes als "Er stond een plant in dezelfde kolom als Finn, in dezelfde ruimte." Dat is een lastige zin voor een beginnersniveau.
- Per persoon zijn er 1 tot 3 losse zinnen, soms vreemd gecombineerd ("Was alleen. Stond meer naar rechts dan Daan.").
- Moeilijk (niveau 3/6) gebruikt dezelfde pool als makkelijk; het verschil zit alleen in het aantal stappen dat de solver nodig heeft.

## Wat 13 extra originele puzzels laten zien (Peter, 1 dec)
Zinnen uit de screenshots, in eigen woorden samengevat:
- **Meestal één simpel feit per persoon:** in een kamer, naast een voorwerp, op een voorwerp, in de bovenste rij of laatste kolom, in een hoek van de eigen kamer, alleen.
- **"Of"-kaartjes:** "in de slaapkamer of in de serre", "in de auto of op het bed", "op de vlag van hole 3, 4 of 5". Zo zijn er geen losse positiekaartjes nodig.
- **Persoon-relaties zijn precies:** "precies één kolom ten oosten van X", "één rij ten zuiden van iemand op een vlag", "met X in de woonkamer", "niet met Adonis". Er is geen vage "hogere rij dan X". Onze hi/lo/le/ri-kaartjes zijn dus te vaag en te abstract.
- **Tellen in de zin:** "met precies twee andere mensen", "iedereen in haar gebied stond naast een standbeeld".
- **Voorwerpen en ondergrond:** je kunt zitten op een stoel, paard of bed, staan op een kleed, zand- of padtegel, naast een boom, kast of lantaarnpaal. De ondergrond (kleed, zand, pad, water) is dus ook een kaartje.
- **Tweede zin pas bij moeilijker niveaus:** "Niet de bandiet. Hij stond naast een stoel", "zat in een stoel. Zij was met de bandiet".
- **Algemene aanwijzing bovenaan, elke keer anders (de twist):** een man en een vrouw op het altaar; precies één leeg gebied; precies één persoon naast een tafel (en naast een ton); precies één bandiet; even/oneven aantal mensen per hole; vijf kantoor-eigenaren.
- **Slachtoffer-kaartje is altijd hetzelfde:** "Het slachtoffer. Zij was alleen met de moordenaar."
- **Borden:** 9x9 tot 10x10 voor de standaardniveaus, onregelmatig (ring met gat in het midden, afgeknipte hoeken), groot (rond 16x16) bij expert met veel personen.
- **Hints:** letterbadge voor een persoon, afleiding in 1 tot 3 zinnen. Het eerste hint gaat vaak over de algemene aanwijzing.

Gevolg voor ons ontwerp: schrap hi/lo/le/ri uit de pool en vervang ze door "precies één kolom/rij ten oosten/westen/noorden/zuiden van X", voeg "of"-kaartjes toe, en laat elke puzzel een twist-aanwijzing hebben.

## Voorstel: recepten per niveau
Elk kaartje is één zin per persoon (of twee die bij elkaar horen: kamer + voorwerp).

| Niveau | Kaartjes die er vooral in horen | Beperkt of niet |
|---|---|---|
| Makkelijk (1/4) | kamer, "zat op de X", "naast de X", "in A of B", enkele rij/kolom, kleed/zand | geen persoon-relaties behalve "met X"; minstens 1 direct te plaatsen persoon |
| Gemiddeld (2/5) | kamer + voorwerp samen, "alleen / niet alleen", 1 algemene aanwijzing (de twist) | maximaal 2 exacte relaties ("precies één kolom oost van X") |
| Moeilijk (3/6) | exacte relaties, tellen ("met precies twee anderen"), 2 algemene aanwijzingen | niemand direct te plaatsen |
| Expert (later) | tellen en pariteit, grote borden | |

Algemene aanwijzingen (nieuw): bijvoorbeeld "Er was precies één persoon naast een tafel", "Er was precies één lege kamer", "Er stonden een man en een vrouw in de keuken". De solver moet ze als regel begrijpen.

## Bouwvolgorde
1. Recepten in de generator afdwingen (alleen scène-modus, m6) en meten.
2. Algemene aanwijzingen: solver, generator, tekst.
3. Hints in Murdoku-stijl met het nieuwe kaartjesmodel.

## Let op
Welk screenshot bij welk niveau hoort, is niet altijd zeker; de recepten zijn een voorstel. Peter keurt ze goed voordat er gebouwd wordt.
