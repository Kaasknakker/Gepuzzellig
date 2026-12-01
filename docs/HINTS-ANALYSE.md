# Hints-analyse — 1 december 2026

Doel: bij alle puzzels logische, duidelijke hints met "ohja!"-momenten. Dit document is de basis om te beslissen wat we bouwen. Er is nog niets aan de teksten veranderd.

## Meetmethode

6 oefenpuzzels per soort, iPhone-harnas (390×844), telkens de hint gevraagd en uitgevoerd tot de puzzel klaar was (`test/visual/_hintstat.mjs`, lokaal). Aantallen = hoe vaak een techniek de hint leverde. Teksten zijn de echte teksten uit de app.

Beperking: Murdoku-telling is nog niet betrouwbaar (zie Murdoku). De andere vijf zijn compleet.

## Gemeenschappelijke problemen (alle puzzels)

1. **Niveau 2 is vaak een standaardvraag.** "Probeer in gedachten een van deze vakjes…" werkt bij elke techniek hetzelfde. Er zit geen eigen inzicht in; het "ohja" ontstaat dus niet.
2. **Er staan geen concrete getallen/gevolgen in.** De speler moet zelf bedenken wát er dan gebeurt. Peters wens ("stel je doet dit, dan gebeurt dat") ontbreekt bijna overal.
3. **Tekst en techniek passen soms niet.** Plus: bij "te groot" en "combinaties" zegt niveau 2 "tel een getal mee", terwijl de oplossing juist wegstrepen is.
4. **Rare zinnen met nul/herhaling.** "Je hebt al 0 omcirkeld", "Daarvan moeten er nog 0 blauw worden", "Het blok is 7 vakjes lang. Er is nog ruimte voor dat blok binnen 7 vakjes."
5. **Jargon.** "kijkgebied", "haakjes/streepjes", "{3}" zonder uitleg, "dubbel omrande vakje" (bij elk niveau 3).
6. **Te lange, abstracte teksten op iPhone** (Star Battle) en op hoge borden verdween de tekst helemaal (Hexcells; opgelost in PR #121).
7. **Geen voorkeur voor de simpelste techniek.** De hint geeft wat de oplosser als eerste vindt, niet wat een mens het makkelijkst ziet.

## Per puzzel

### Nonogram — 1 techniek (99% overlap)
Meer dan 180 hints, bijna allemaal "overlap". Dat is eigenlijk goed nieuws: één techniek goed uitleggen lost bijna alles op.
- Nu: "Schuif dit blok in gedachten helemaal naar de ene kant en daarna naar de andere kant. Welke vakjes horen in beide gevallen bij het blok?"
- Probleem: geen getallen; niveau 3 klinkt als een foutje ("Het blok is 7 vakjes lang. Er is nog ruimte voor dat blok binnen 7 vakjes.").
- Voorstel N1: "Kijk naar de 7 in kolom 3." N2: "Het blok is 7 lang en de kolom is 10 lang. Zet het helemaal bovenaan. Zet het daarna helemaal onderaan. Welke vakjes zitten in allebei?" N3: "Bovenaan beslaat het vakje 1–7, onderaan 4–10. Vakjes 4 t/m 7 zijn dus altijd gevuld."
- Bouwen: numerieke tekst voor overlap (slack = lengte − blokken − spaties), apart een korte variant voor "outside" (komt bijna niet voor).

### Binair — 5 technieken
pair 41%, balance 28%, gap 19%, balanceConflict 7%, different 3%.
- Goed: pair, gap, balance zijn al bijna "stel dat… dan…" (N2 vraagt hoeveel dezelfde tekens er dan achter elkaar staan).
- Zwak: balanceConflict ("Probeer om de beurt een van deze vakjes") en different. Vaag en lang.
- Voorstel pair: N2 "Stel je zet hier ook een rondje: dan staan er drie rondjes naast elkaar. Mag dat?" Met het concrete vakje gemarkeerd.
- Voorstel balance: noem getal ("rij 8 heeft al 4 kruisjes; er horen er maar 4"); N2 "Stel je zet nog een kruisje: hoeveel kruisjes heeft de rij dan?"
- Voorstel balanceConflict: kies één kandidaatvakje en laat zien dat dát tot drie op een rij leidt (de oplosser kent het bewijs).
- Bouwen: concrete vakjes noemen, 'different' herschrijven met de twee rijen naast elkaar.

### Star Battle — 6 technieken, 55% "trial"
trial 55%, remaining 28%, separate 6%, complete 6%, regionsInLines 2%, linesInRegions 1%.
- Probleem 1 (Peter): te ingewikkeld. De N3 voor trial is een lange redenering met "vlak", "overgebleven plekken", "hooguit één ster".
- Probleem 2: trial wordt gekozen terwijl een simpelere techniek vaak ook kan (voorkeur-volgorde: complete → remaining → separate → regionsInLines/linesInRegions → trial).
- Voorstel trial: toon het vakje waar een ster "mag lijken". N2: "Stel je zet hier een ster. Deze 8 vakjes vallen dan af (gemarkeerd). Hoeveel plekken houdt het oranje vlak dan nog over?" N3: "Dan kan oranje geen 2 sterren meer kwijt, dus hier kan geen ster."
- remaining/complete zijn al goed; alleen jargon ("vrij vakje") vereenvoudigen.
- Bouwen: voorkeur-volgorde in `starHint`, vervolgens trial-tekst met gemarkeerde 'afvallers'.

### Hexcells — 2 technieken
count 76%, deduce:constraints 23%.
- count: "Daarvan moeten er nog 0 blauw worden" is onhandig. Beter: "Het getal 1 is al gehaald: alle andere vakjes eromheen zijn zwart."
- deduce:constraints: "haakjes/streepjes" en "{3}" worden niet uitgelegd. De speler snapt niet waarom.
- Voorstel: eerst één zin uitleg bij het soort aanwijzing (aaneengesloten {3} / gescheiden -3-), daarna "Probeer waar de 3 blauwe kunnen liggen: …".
- Ook: kleur in teksten is niet verborgen bij Hexcells, maar de tekst mag geen oplossing verraden vóór niveau 3.
- Bouwen: apart tekstmodel voor 'al gehaald' (afgemaakt getal) en 'ligt vast' (alleen één plek mogelijk), en uitleg per aanwijzingssoort.

### Pluszle — 5 technieken
remaining 27%, tooLarge 20%, essential 20%, combinations 18%, complete 13%.
- Fout: tooLarge en combinations hebben N2 "tel een getal mee" terwijl het antwoord "wegstrepen" is.
- Rare getallen: "al 0 omcirkeld, nog 8 nodig".
- Voorstel tooLarge: N1 "Kijk naar de 9 in rij 1." N2 "De rij moet 8 worden. Past de 9 erbij?" N3 "9 is groter dan 8, dus weg."
- Voorstel essential: N2 "Laat de 5 weg: kun je dan nog 8 halen met de andere getallen?" N3 "Nee, zonder de 5 lukt het niet; dus de 5 hoort erbij."
- combinations: de bruikbare combinaties noemen ("2+4 of 1+5").
- Bouwen: N2 per techniek apart, "al 0"-zin weglaten.

### Murdoku — het zwakst
Telling nog niet betrouwbaar: de lus telde `kill:GEEN-BEWIJS` (2364×) omdat de moordenaar-zet niet door `doStep` werd afgerond (artefact in het meetscript, geen echte uitkomst). De set-zetten (±36) zijn wel te lezen.
- N1 is bijna altijd "Bekijk het kaartje van X" zonder reden.
- N2 is bijna altijd dezelfde zin: "Welke plekken passen nog bij deze aanwijzingen…"
- N3 noemt soms een stap zonder uitleg ("Controleer wie nog in rij 5 past").
- Bewijs-codes (`#clue`, `@occupied`, H, V0–V3, P, L, T) bestaan al, dus er is genoeg om een echte redenering te maken; de tekst gebruikt ze nu te weinig.
- Voorstel N1: "Kijk naar Iris: hoeveel plekken kan zij nog hebben?" (met aantal). N2: "Op haar kaartje staat 'in de serre'. In de serre staan nog maar 2 vrije plekken. In één daarvan staat al iemand in dezelfde rij." N3: "Dus Iris staat op …"
- Bouwen: per bewijscode een vaste zinsopbouw (kaartje → wat valt af → wat blijft over), met aantallen; moordenaar-stap verbeteren.

#### Murdoku als puzzel (nog niet gemeten)
Open vragen die ik wil meten voordat we aan het puzzelontwerp gaan sleutelen:
- Hoeveel zetten per puzzel vragen echt logica (P/L/T) en hoeveel zijn "bezet + kaartje"?
- Zijn alle oplossingen uniek, en is het begin (eerste zet) altijd zichtbaar voor een mens?
- Welke kaartjes zijn dubbelzinnig of te lang (bv. "Stond meer naar links dan Zwaantje")?
Peter: welke puzzel(s) vond je zwak, en wat voelde slecht (te moeilijk, te saai, onduidelijke kaartjes)?

## Voorgestelde bouwvolgorde (1 puzzel per PR)

1. Murdoku-hints (zwakst, het meest gevraagd) + meetscript repareren
2. Hexcells (uitleg + 'al gehaald')
3. Star Battle (voorkeur-volgorde + trial)
4. Pluszle (N2 per techniek corrigeren)
5. Nonogram (numerieke overlap)
6. Binair (balanceConflict/different)

Per PR: nieuwe teksten voor Peter laten lezen vóór mergen, bestaande hintcontroles (`check-hints.mjs`) blijven groen, geen versieverhoging.

## Spelregels bij het schrijven

- N1: wijs aan *waar* je kijkt, met getal ("de 7 in kolom 3").
- N2: één "stel dat…"-vraag met het gevolg zichtbaar (gemarkeerde vakjes).
- N3: de volledige redenering in twee of drie korte zinnen, en dan de zet.
- Nooit "0" in een zin, geen jargon, enkelvoud/meervoud juist.
- Tekst en markering komen uit hetzelfde bewijs.
