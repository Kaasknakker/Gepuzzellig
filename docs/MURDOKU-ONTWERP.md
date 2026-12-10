# Murdoku: ontwerp en bouwlijst (1 december 2026)

Bron: door Peter aangeleverde screenshots van de originele Murdoku (makkelijk, gemiddeld, moeilijk, expert) en metingen aan onze generator. Dit document beschrijft alleen principes en eigen plannen; er worden geen originele puzzels, tekeningen of teksten overgenomen.

## Moeilijkheidsladder (uit de screenshots)

| Niveau | Bord | Algemene aanwijzingen | Eerste hint | Hints totaal |
| --- | --- | --- | --- | --- |
| Makkelijk | 7×7 | geen | plaatsing uit één kaartje ("er is maar één X, dus Y staat daar") | ±5 |
| Gemiddeld | 8×8–9×9 | één (bv. "man en vrouw op het altaar", "geen ruimte met precies één persoon") | afleiding uit meerdere kaartjes; resultaat is een kamer of rij, nog geen vakje | 5–7 |
| Moeilijk | 9×9–10×10 | één of twee, soms een twist (bandiet, "precies één lege ruimte") | lange afleiding met relaties tussen kaartjes | 6–8 |
| Expert | 12×12–16×16, 15–16 personen | meerdere, ook tellen en pariteit (golfholes, kantoor-eigenaren) | telregels en volgorde ("oostelijk van drie eigenaren") | 8–10 |

Algemeen: één korte zin per persoon; kaartjes met "de X" betekent dat er één exemplaar is; hints noemen de persoon (letterbadge), de afleiding, en wat vervalt ("blokkeer de rest van R6").

## Gemeten bij ons (vóór m6)
- ±40% van de beoordeelbare voorwerpen stond in een kamer waar het niet hoorde.
- Makkelijk: 37% van de puzzels had geen direct plaatsbare persoon; gemiddeld 73%.
- Zowat de helft van de personen had één kaartje; een deel daarvan gaf de plek vrijwel weg.

## Gebouwd (PR #123, generator m6)
- Scènes met passende voorwerpen per kamer; kleurspreiding van buurkamers; scènenaam in de lijst.
- Makkelijk: minimaal één direct plaatsbare persoon (één kaartje). Gemiddeld: minimaal één plaatsing uit twee kaartjes. Moeilijk: geen beginhulp.
- Dagpuzzels t/m 9 december blijven m5 (MUR6FROM = 2026-12-10, de releasedag; op 10 december had nog niemand de Murdoku gespeeld).

## Bouwlijst, in volgorde
1. **Voorwerpen "de" vs "een"** bij makkelijk: kaartjes verwijzen naar een voorwerp dat maar één keer voorkomt ("naast de boom").
2. **Algemene aanwijzingen** (gemiddeld en hoger): "geen ruimte met precies één persoon", "man en vrouw op X", "precies één persoon op een stoel", "precies één lege ruimte". Eerst solver, daarna generator, daarna tekst.
3. **Hints in de Murdoku-stijl** (persoon, afleiding, wat vervalt) met onze 3 niveaus; hergebruik de bewijscodes in `murGuidance`.
4. **Meer kaartsoorten:** "óf" (twee kamers), "met X in kamer Y", man/vrouw, vloersoort ("op een zandtegel").
5. **Twist per puzzel** (bandiet) en **grotere borden** (expert, 12×12+), onregelmatige vormen. Grootste klus; pas na 1–4.

Open vraag: bordgroottes van expert en spelduur op telefoon (12×12+ past slecht op iPhone).
