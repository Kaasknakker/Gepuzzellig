# Vormgeving van Gepuzzellig

Status: vastgesteld door Peter op 23 december 2026.
Plaatjes: [ontwerpbord, pagina Vaste regels](https://claude.ai/artifact/6VYtV2cHr9hJ2w3dbeH9dy#page-regels).

Dit is de enige bron voor kleuren, letters, maten en bouwstenen. Spreekt een ouder document of ontwerp iets anders af
(`STIJLVOORSTEL.md`, `VERFIJNING-VORMGEVING.md`, de eerste versie van het design system met schreefletters en handschrift), dan geldt dit document.

## Doel

Een warme, rustige puzzelapp voor mensen die elkaar kennen. Professioneel doordat alles gelijk is opgebouwd,
gezellig door de mensen, de puzzelkleuren en de taal. Geen versiering om te versieren.

## De regels

1. **Rond is een mens, een afgerond vierkant is een puzzel.** Zo is altijd meteen duidelijk waar iets over gaat. Wie geen eigen kleur kiest, krijgt er een vaste uit de lijst; zo is niet iedereen blauw.
2. **Eén gekleurd vlak per pagina.** Daar kijk je het eerst. De rest is een witte kaart. Uitzondering: een klare puzzeltegel kleurt zacht in, want die kleur betekent iets.
3. **Eerst het leuke feit, dan het cijfer.** Een overzicht vertelt iets. Een nul, een leeg percentage en "nog niemand" laten we weg. Nooit een ranglijst.
4. **Eén gevulde knop per scherm.** De belangrijkste actie. Andere knoppen zijn rustig of alleen tekst. In een lijst met gelijke acties, zoals Puzzelen, zijn alle knoppen rustig.
5. **Zes lettergroottes, twee diktes.**
6. **Elke kleur heeft één taak.** Kleur is nooit het enige signaal: er staat altijd een woord of teken bij.
7. **Vaste afstanden en hoeken.** Geen maten ertussenin.
8. **Niet:** emoji, kleurverlopen, handschrift, schreefletters, koppen in hoofdletters, schaduw onder gewone kaarten, ranglijsten.

## Pagina's

| Pagina | Vraag die hij beantwoordt | Kleur |
| --- | --- | --- |
| Home | Wat ga ik nu doen? | persoonlijk, hoofdvlak in de kleur van de Puzzel van de dag |
| Puzzelen | Waar heb ik zin in? | persoonlijk |
| Groepen | Wat beleven we samen? | kleur van de groep |
| Profiel | Hoe was mijn puzzeltijd? | persoonlijk |
| Puzzelscherm | – | kleur van de puzzel of de stand; het bord blijft zoals het is |

- Alle overzichten zijn even breed: hooguit 1060 px, met 24 px rand op de iPad en 16 px op de iPhone.
- De paginakop begint overal op dezelfde hoogte: 24 px onder de balk.
- Gegevens die weinig mensen dagelijks nodig hebben, staan een tik verder.
- Ontwerp eerst voor de iPhone (320 px breed moet passen) en grote tekst (130%).

## Letters

Systeemletter: `ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif`.

| Naam | Maat / regel | Dikte | Gebruik |
| --- | --- | --- | --- |
| groot | 34 / 40 (iPhone 28 / 34) | 800 | Alleen in het gekleurde hoofdvlak |
| titel | 28 / 34 (iPhone 26 / 32) | 800 | Eén per pagina |
| kop | 20 / 26 | 800 | Boven een blok of in een kaart |
| naam | 17 / 22 | 800 | Puzzels, mensen, knoppen |
| tekst | 15 / 21 | 600 | Alles wat je leest; 800 als je erop kunt tikken |
| klein | 13 / 18 | 600 | Bijschriften. Nooit kleiner |

De iPhone-maten tellen niet als extra groottes. Cijfers in puzzelborden vallen buiten deze lijst.

## Kleuren

| Naam | Licht | Donker | Taak |
| --- | --- | --- | --- |
| achtergrond | `#f7f3ec` | `#1a1815` | Achter alles |
| kaart | `#fffdf9` | `#25221e` | Kaarten, tegels, balken |
| vlak | `#f0e9dd` | `#322d27` | Rustige knoppen, keuzebalk, lege kalenderdag |
| lijn | `#e2d9ca` | `#3f3a33` | Randen en scheidingen, lege ring |
| tekst | `#2b2722` | `#ecebe6` | Koppen, namen, lopende tekst |
| zacht | `#6b6358` | `#b3aa9c` | Bijschriften en uitleg |
| goed | `#207643` | `#61ad81` | Foutloos en nu bezig |
| fout | `#b63939` | `#dc8080` | Alleen bij fouten en verwijderen |
| hint | `#935e0c` | `#d59738` | Hints |

| Mens of groep | Kleur | Knop | Vlak licht | Tekst licht | Vlak donker | Tekst donker |
| --- | --- | --- | --- | --- | --- | --- |
| blauw | `#2f6fed` | `#2f6eeb` | `#e2e9f7` | `#2e62c8` | `#273145` | `#6b99f2` |
| paars | `#7a52d6` | `#7a52d6` | `#ece5f4` | `#744fc9` | `#352b41` | `#a589e3` |
| turkoois | `#0f9d8c` | `#158375` | `#ddf0ea` | `#187669` | `#213933` | `#3aafa1` |
| groen | `#2f9e44` | `#2e853d` | `#e2f0e0` | `#2e7839` | `#273a25` | `#59b169` |
| oranje | `#d98200` | `#a5670a` | `#faecd6` | `#935e0e` | `#473418` | `#de911f` |
| roze | `#d84b73` | `#c7476b` | `#fae4e6` | `#ae4260` | `#472a2e` | `#e37c99` |
| rood | `#b5483a` | `#b5483a` | `#f5e4de` | `#ab4638` | `#402923` | `#cd847b` |

| Puzzel | Kleur | Knop | Vlak licht | Tekst licht | Vlak donker | Tekst donker |
| --- | --- | --- | --- | --- | --- | --- |
| Binair | `#7a52d6` | `#7a52d6` | `#ece5f4` | `#744fc9` | `#352b41` | `#a589e3` |
| Star Battle | `#c97a00` | `#a56708` | `#f7ebd6` | `#935e0c` | `#443318` | `#d39330` |
| Nonogram | `#0f9d8c` | `#158375` | `#ddf0ea` | `#187669` | `#213933` | `#3aafa1` |
| Hexcells | `#e8590c` | `#c65010` | `#fce6d8` | `#ad4913` | `#4a2c1b` | `#ed7f44` |
| Pluszle | `#2b7bd6` | `#2b76cb` | `#e1ebf4` | `#2b69b0` | `#263341` | `#649fe1` |
| Murdoku | `#b5483a` | `#b5483a` | `#f5e4de` | `#ab4638` | `#402923` | `#cd847b` |

- De app rekent deze tinten uit met `V.kleur(...)`; in de code staat per mens, groep en puzzel alleen de kleur zelf.
- **Kleur** is voor avatars, puzzeliconen, ringen en vinkjes. **Knop** is dezelfde kleur, zo nodig donkerder, zodat witte tekst leesbaar is. **Vlak** is de zachte achtergrond, **tekst** staat daarop.
- Vlakken: 14% kleur op de kaart in licht, 19% in donker. Hun rand: 32% en 38%.
- Gemeten: gewone tekst, zachte tekst en knoptekst halen overal minstens 4,5 : 1. De letter in een avatar haalt 3 : 1 (oranje wordt daarvoor `#d27e01`); de naam staat er altijd bij of in het label voor schermlezers.

## Maten

- **Afstanden:** 4, 8, 12, 16, 24, 32. Binnen een kaart 16, in het hoofdvlak 24, tussen kaarten 12 of 16, tussen blokken 24 of 32.
- **Hoeken:** icoon en kalenderdag 12, knop 14, kaart en tegel 20, mensen en labels rond. Iets binnen een ander vlak: buitenhoek min de tussenruimte.
- **Tikvlak:** minstens 44 × 44. De hoofdknop is 48 hoog.
- **Schaduw:** alleen onder iets dat zweeft, zoals een menu. De gevulde knop heeft een onderrand van 3 px en zakt in als je drukt. Knoppen bewegen niet tijdens scrollen.
- **Beweging:** kort en alleen als het helpt om te volgen wat er gebeurt; uit bij de systeemkeuze voor minder beweging.

## De vijftien bouwstenen

| # | Bouwsteen | Afspraak |
| --- | --- | --- |
| 1 | Navigatiebalk | iPad boven: logo, vier knoppen, weergave. iPhone onder: alleen de vier knoppen. Overal op dezelfde plek. |
| 2 | Paginakop | Titel met één regel eronder; rechts hooguit één label en één ronde knop. |
| 3 | Hoofdvlak | Het ene gekleurde vlak. Eén boodschap, hooguit één knop. |
| 4 | Kaart | Wit, lijn, geen schaduw. Kop en inhoud. |
| 5 | Feit | Een zin met het cijfer erin, met één regel uitleg. |
| 6 | Tegel | Een puzzel op de iPad. Klaar: zacht gekleurd met vinkje. Bezig: ring. Nog te doen: pijltje. |
| 7 | Uitklappaneel | Klapt onder een tegel of rij open in de kleur van de puzzel. Steeds één tegelijk. Geen los venster. De open tegel krijgt de rand en het vlak van de puzzel, en op de iPad staat de naam in het paneel. Op de iPhone zijn rij en paneel één gekleurd vlak, zonder kader erin. |
| 8 | Rij | Icoon of avatar, naam, één regel, rechts een teken. Op de iPhone ook voor puzzels. |
| 9 | Moment | Rond icoon, zin, datum. |
| 10 | Keuzebalk | Twee tot vier keuzes, gekozen is wit. |
| 11 | Knoppen | Gevuld, rustig, tekst en terug. Bij het bord is de gekozen stand gevuld in de kleur van wat je invult (`--mode-knop`): de puzzelkleur, donker voor een kruisje, blauw of zwart bij Hexcells, de verfkleur bij Kleurnonogram en de persoon bij Murdoku. Tekens komen uit één set (`RAND.IC`). |
| 12 | Mensen | Avatar met letter. Volle ring: vandaag gepuzzeld of nu bezig. Eronder in woorden wat iemand doet. Geen aantallen. |
| 13 | Puzzeliconen | De zes vaste tekeningen (`TGLYPH`). |
| 14 | Status | Klaar, bezig, foutloos, fouten, hints. Altijd teken én woord. |
| 15 | Kalender | Drie standen: niets, gepuzzeld, met meer mensen. Elk getal leesbaar. Bij eerdere dagpuzzels: vol is klaar, een rand is nog bezig. In de uitleg staat nooit "donker" of "licht": dat draait om in de donkere weergave. |

**Tekeningen op het Murdoku-bord:** lijnen in `--mlijn` (nooit zwart), dikte ongeveer 1 op een raster van 24, zitmeubels in de tint van hun kamer (`--th`), vloeren hooguit een zweem van een patroon.

Past iets hier niet in, dan is dat eerst een vraag aan Peter en pas daarna een nieuwe bouwsteen.

## Taal

Kort, vriendelijk en in gewone woorden. Volg de woordenlijst in `BESLUITEN.md`. Vertel wat er gebeurde, niet hoe goed het was:
"Aart en Ingrid maakten allebei de Nonogram foutloos", zonder "pas voor de tweede keer". Tijden van anderen zie je pas als je zelf klaar bent.

## Zo bouw je

1. **Per scherm, één PR.** Volgorde: Groepen (klaar), Profiel (klaar, met de instellingen van jezelf en de groep), Home (klaar), Puzzelen (klaar, met Nieuwe puzzel), de rand om de puzzelschermen (klaar, met alle vensters). De hele app volgt nu deze regels; alleen de borden en het jaaroverzicht hebben hun eigen vormgeving.
2. **Nieuw naast oud.** De bouwstenen staan in `css/vorm.css` (alle namen beginnen met `v-`) en worden getekend door `V` in `js/groep.js`. Een omgezet scherm gebruikt alleen die, en zijn oude CSS en HTML gaan in dezelfde PR weg. De bovenbalk, de knoppen bij het bord, het menu, de hint, de uitslag en de vensters staan in `css/rand.css` en `js/rand.js` (`RAND`); een venster open je met `UX.dialog` (`js/ux.js`).
3. **Blijf af van** generatoren, hints, Firebase, historie, momenten en de borden zelf.
4. **Haal oude CSS pas weg als geen enkel bestand hem nog gebruikt**, ook `js/ux.js` (de vensters) niet. De schermvergelijking bevat daarom ook de vensters (`venster-…`).
5. **Klaar als:** geen `!important` op dit scherm, het codebudget daalt, `check-app` is groen, en je hebt het echte scherm bekeken op iPad en iPhone, in licht en donker, met grote tekst, met 2 en 8 groepsleden, een lege dag en lange namen.
6. **Laat het nakijken** door iemand die het niet heeft gemaakt.

### Opdrachten om te kopiëren

**Een scherm ontwerpen**

```
Lees docs/VORMGEVING.md. Ontwerp [scherm] voor iPad liggend en iPhone.
De pagina beantwoordt de vraag uit de tabel Pagina's.
Zet eerst op volgorde wat iemand wil weten, en wat weg kan.
Gebruik alleen de vijftien bouwstenen. Teken met echte situaties:
2 en 8 leden, een lege dag, lange namen.
Maak twee varianten met een andere indeling en kies er zelf één, met reden.
Bouw nog niets.
```

**Een scherm bouwen**

```
Lees docs/VORMGEVING.md en docs/AI-WERKWIJZE.md. Bouw het goedgekeurde
ontwerp van [scherm] in één PR naar develop. Volg "Zo bouw je".
Noem in de PR welke schermen veranderen volgens de schermvergelijking.
```

**Kritisch nakijken, in een nieuwe chat**

```
Jij hebt dit scherm niet gemaakt. Bekijk de screenshots als iemand die de
app voor het eerst zo ziet. Wat valt als eerste op? Wat is onduidelijk?
Wat wijkt af van docs/VORMGEVING.md? Wat kan weg?
Noem de vijf belangrijkste punten, zonder complimenten.
```
