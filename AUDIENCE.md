# AUDIENCE.md — ZZP Rekenhulp

## Wie zijn ze?

Nederlandse zzp'ers: freelancers en eenmanszaken, vaak in IT, creatief, advies, zorg, bouw en training. Veel van hen komen uit loondienst. Ze zijn vakmensen, geen belastingspecialisten.

Typische momenten waarop ze komen:

- **Net voor of na de start**: "wat houd ik netto over als ik €X per uur vraag?"
- **Bij een aanbod van een opdrachtgever**: "is €75 per uur genoeg om mijn vaste baan op te geven?"
- **Rond de btw-aangifte** (elk kwartaal): "hoeveel moet ik afdragen, en mag ik de btw op die laptop terugvragen?"
- **Als de omzet laag is**: "val ik onder de KOR (€ 20.000)? Is meedoen slim?"
- **Rond de aangifte inkomstenbelasting**: "krijg ik zelfstandigenaftrek? Hoeveel uur moet ik gewerkt hebben?"

## Hun zorgen

- Bang om te weinig opzij te zetten voor belasting en later een naheffing te krijgen.
- Bang voor fouten bij de Belastingdienst; ze willen zeker weten dat het getal klopt.
- Weinig tijd. Administratie is de klus die ze het liefst wegschuiven.
- Wantrouwen tegen sites die een e-mailadres willen of "gratis" zeggen en dan een boekhoudpakket verkopen.

## Toon

- Gewoon Nederlands, **je/jij**. Geen ambtelijke taal ("belastingplichtige", "ondernemer voor de omzetbelasting" alleen als het moet, en dan uitleggen).
- Eerst het antwoord, dan de uitleg. Eén zin boven elk resultaat in mensentaal: "Je houdt ongeveer €3.420 per maand over."
- Eerlijk over wat de rekenhulp **niet** weet (pensioen, AOV, aftrekposten, toeslagen). Geen valse precisie: "ongeveer", en afgeronde bedragen.
- Geen marketingpraat, geen uitroeptekens, geen "ontdek", geen "revolutionair".
- Termen die zzp'ers zelf gebruiken: *omzet*, *winst*, *voorbelasting*, *afdragen*, *opzij zetten*, *aangifte*, *factuur*, *uurtarief*.

## Vertrouwenssignalen

1. **Elk getal heeft een bron en een datum**: Belastingdienst-pagina met controledatum, direct bij de rekenhulp en op de pagina Bronnen.
2. **Geen account, geen e-mail, geen advertenties, geen tracking.** Alles wordt in je browser berekend; wat je invult verlaat je apparaat niet.
3. **Rekenmethode inzichtelijk**: onder elk resultaat "Zo is dit berekend" met alle stappen.
4. **Eerlijke kanttekening**: indicatie, geen belastingadvies; verwijzing naar boekhouder of Belastingdienst bij twijfel.
5. **Jaartal duidelijk zichtbaar**: "Regels 2026".
6. Open broncode en unittests voor elke berekening.

## Hoe zoeken ze informatie?

- Via Google met korte vragen in spreektaal: "zzp netto berekenen", "hoeveel btw afdragen zzp", "kor grens 2026", "zelfstandigenaftrek 2026 bedrag", "uurtarief zzp berekenen".
- Vooral op **mobiel**, vaak tussen opdrachten door of in de trein; soms 's avonds aan de keukentafel met de jaarcijfers erbij.
- Ze klikken op het eerste resultaat dat het antwoord meteen laat zien, en haken af bij lange inleidingen.
- Ze vergelijken vaak twee of drie sites; bronvermelding naar de Belastingdienst geeft de doorslag.
- Ze delen een uitkomst met hun partner of boekhouder (screenshot of link): resultaten moeten zelfstandig leesbaar zijn.

## UI-conventies

- **Bedragen in Nederlands formaat**: `€ 1.234,56`, punt als duizendtal, komma als decimaal. Invoer accepteert `1.234,56` en `1234,56`.
- Percentages met komma: `37,56%`.
- Invoer: een groot invoerveld per vraag, `inputmode="decimal"`, met label bovenaan en een uitleg eronder.
- Resultaat verschijnt **direct bij het typen** (geen "Bereken"-knop nodig), met de belangrijkste uitkomst bovenaan, groot, en de stappen daaronder.
- Per maand **en** per jaar tonen: zzp'ers denken in maandbedragen voor privé, in jaarbedragen voor de belasting.
- Mobile first: één kolom, grote tikdoelen (≥ 44px), geen horizontaal scrollen op 360px.
- Toegankelijk: echte labels, focusstijl, resultaten in `aria-live`, contrast AA, bruikbaar zonder muis, werkt zonder lettertypes van derden.
- Hoofd-navigatie met de vijf rekenhulpen; breadcrumb op gidsen.
- Elke rekenhulp heeft een korte gids ("Hoe werkt dit?") voor mensen die het waarom willen.

## Design direction

**Idee: het kasboek op de keukentafel.** Zzp'ers leven tussen facturen, bonnetjes en een boekhoudmap. De site voelt als een nette administratie: warm papier, inkt, en een resultaat dat eruitziet als een kassabon. Dat is bewust het tegenovergestelde van de andere sites in dit portfolio.

De drie bestaande sites (eu-einvoice-tool, cra-readiness-site, pricing-watch) zijn techniek-gedreven: donker of koel blauw/grijs, monospace/Inter, developer-uitstraling, Engels. De doelgroep hier is breder en praktischer; een donker "dev-tool" thema zou wantrouwen wekken ("is dit officieel?") en niet passen bij Nederlandse ondernemers die vooral rust en duidelijkheid zoeken.

| Aspect | Keuze |
|---|---|
| Sfeer | Papier, inkt, kasboek. Rustig, huiselijk, betrouwbaar; niet "tech" |
| Achtergrond | Warm crème `#f6f1e6` met een heel fijn ruitjespatroon (kasboekpapier), alleen licht thema |
| Tekst | Diepe inktblauw `#1b2a41` |
| Accent | Oranje-rood stempel `#c8431a` voor knoppen en focus (knipoog naar Nederlands oranje, maar gedempt) |
| Positief geld | Bosgroen `#1d6b43` voor netto en "je houdt over" |
| Koppen | Serif (Iowan Old Style / Palatino / Georgia), voelt als gedrukt, geen webfont nodig |
| Lopende tekst en UI | Systeem-sans (`system-ui`), tabelcijfers (`tabular-nums`) voor bedragen |
| Resultaat-kaart | "Kassabon": wit papier met getande onderrand, streepjeslijnen tussen regels, bedragen rechts uitgelijnd met stippellijn ernaartoe |
| Vormen | Weinig afgeronde hoeken; kaarten met 1px inktrand en een lichte "gestempelde" schaduw (versprongen, geen blur) |
| Iconen/illustratie | Alleen een klein inline-SVG logo (rekenmachine-stempel); geen stockfoto's, geen gradients |
| Beweging | Vrijwel geen; getallen springen direct, respecteert `prefers-reduced-motion` |
| Taal | Nederlands, `lang="nl"`, "je" |

Verschil met de portfolio-sites: licht en warm in plaats van donker en koel, serif-koppen in plaats van mono/Inter, papier/kassabon-metafoor in plaats van code/diff-metafoor, oranje-groen op crème in plaats van blauw/geel op zwart.
