import { RATES, SOURCES, VERIFIED_ON_NL } from './lib/rates2026.mjs';
import { eur, pct } from './lib/format.mjs';
import { netIncome } from './lib/calc.mjs';

const a = (key) => `<a href="${SOURCES[key].url}" rel="noopener">${SOURCES[key].label}</a>`;
const R = RATES;
const ex = netIncome({ omzet: 60000, kosten: 5000 });

export const CALC_PAGES = [
  {
    slug: '', calc: 'net', nav: 'Netto inkomen',
    title: 'Netto inkomen zzp 2026 berekenen: wat houd je over? | ZZP Rekenhulp',
    h1: 'Wat houd je netto over als zzp\'er?',
    desc: 'Vul je omzet en kosten in en zie direct je netto inkomen per maand, inclusief inkomstenbelasting, Zvw, zelfstandigenaftrek en MKB-winstvrijstelling. Regels 2026.',
    lead: 'Vul je omzet en kosten in. Je ziet meteen wat je per maand overhoudt en hoeveel je opzij moet zetten voor de Belastingdienst.',
    guide: 'netto-inkomen-zzp',
    faq: [
      ['Hoeveel netto houd ik over van € 60.000 omzet?', `Met € 5.000 kosten, zelfstandigenaftrek en MKB-winstvrijstelling houd je volgens deze rekenhulp ongeveer ${eur(ex.netto)} per jaar over, dat is ${eur(ex.nettoPerMaand)} per maand. Je betaalt dan ongeveer ${eur(ex.totaalBelasting)} aan inkomstenbelasting en Zvw.`],
      ['Zit btw in mijn omzet?', 'Nee. Vul je omzet in zonder btw. De btw die je op facturen zet is niet van jou: die draag je af aan de Belastingdienst.'],
      ['Is dit exact?', 'Het is een indicatie. De rekenhulp laat pensioen, AOV, hypotheek, toeslagen en een fiscale partner buiten beschouwing. Je definitieve aanslag kan afwijken.'],
    ],
  },
  {
    slug: 'btw-calculator', calc: 'btw', calc2: 'btw-aangifte', nav: 'Btw',
    title: 'Btw berekenen zzp: excl. naar incl. en btw-aangifte',
    h1: 'Btw berekenen: van excl. naar incl., en wat draag je af?',
    desc: 'Reken bedragen om van exclusief naar inclusief btw (21%, 9%, 0%) en bereken je btw-aangifte: ontvangen btw min voorbelasting. Gratis, in je browser.',
    lead: 'Twee dingen die je steeds weer moet uitrekenen: wat is het bedrag met of zonder btw, en hoeveel btw draag je dit kwartaal af.',
    guide: 'btw-zzp',
    faq: [
      ['Hoe reken ik van inclusief naar exclusief btw?', 'Deel het bedrag inclusief btw door 1,21 bij het algemene tarief van 21%. Bij 9% deel je door 1,09.'],
      ['Wat is voorbelasting?', 'De btw die je betaalt op zakelijke inkopen, zoals een laptop of software. Die trek je af van de btw die je van klanten ontving.'],
    ],
  },
  {
    slug: 'kor-calculator', calc: 'kor', nav: 'KOR',
    title: 'Kleineondernemersregeling (KOR) 2026: mag ik meedoen? Check',
    h1: 'Mag ik meedoen met de KOR?',
    desc: `Check in 10 seconden of je omzet onder de KOR-grens van ${eur(R.kor.omzetLimit)} blijft en wat meedoen je oplevert of kost. Bron: Belastingdienst, gecontroleerd ${VERIFIED_ON_NL}.`,
    lead: `De kleineondernemersregeling (KOR) is een btw-vrijstelling voor ondernemers met niet meer dan ${eur(R.kor.omzetLimit)} omzet per kalenderjaar.`,
    guide: 'kor-zzp',
    faq: [
      ['Wat is de KOR-grens in 2026?', `Je omzet mag niet meer zijn dan ${eur(R.kor.omzetLimit)} per kalenderjaar.`],
      ['Wat verandert er als ik meedoe met de KOR?', 'Je rekent geen btw aan klanten, doet geen btw-aangifte en kunt de btw op zakelijke kosten niet terugvragen.'],
    ],
  },
  {
    slug: 'zelfstandigenaftrek-mkb', calc: 'aftrek', nav: 'Aftrek & MKB',
    title: 'Zelfstandigenaftrek en MKB-winstvrijstelling 2026 berekenen',
    h1: 'Zelfstandigenaftrek en MKB-winstvrijstelling: wat scheelt het?',
    desc: `Zelfstandigenaftrek 2026 is ${eur(R.zelfstandigenaftrek)}, MKB-winstvrijstelling ${pct(R.mkbWinstvrijstelling)}. Check je urencriterium (${R.urencriterium.toLocaleString('nl-NL')} uur) en zie wat het je scheelt.`,
    lead: `Controleer of je het urencriterium haalt en wat zelfstandigenaftrek en MKB-winstvrijstelling je in 2026 besparen.`,
    guide: 'zelfstandigenaftrek-mkb-uitleg',
    faq: [
      ['Hoe hoog is de zelfstandigenaftrek in 2026?', `${eur(R.zelfstandigenaftrek)}, als je ondernemer bent, aan het urencriterium voldoet en aan het begin van het jaar de AOW-leeftijd nog niet hebt bereikt.`],
      ['Hoeveel uur is het urencriterium?', `Minimaal ${R.urencriterium.toLocaleString('nl-NL')} uur per kalenderjaar aan je onderneming, en meer tijd aan je onderneming dan aan andere werkzaamheden (die tweede voorwaarde geldt niet altijd).`],
    ],
  },
  {
    slug: 'uurtarief-calculator', calc: 'tarief', nav: 'Uurtarief',
    title: 'Uurtarief zzp berekenen: wat moet ik vragen? (2026)',
    h1: 'Welk uurtarief moet je vragen als zzp\'er?',
    desc: 'Bereken je minimale uurtarief uit je gewenste netto inkomen, kosten en declarabele uren. Met inkomstenbelasting en Zvw 2026. Excl. en incl. btw.',
    lead: 'Begin bij wat je wilt overhouden. De rekenhulp rekent terug naar het uurtarief dat je daarvoor nodig hebt.',
    guide: 'uurtarief-zzp',
    faq: [
      ['Hoe bereken ik mijn uurtarief als zzp\'er?', 'Bepaal je gewenste netto inkomen en kosten, reken terug naar de omzet die je nodig hebt na belasting en Zvw, en deel die door je declarabele uren per jaar.'],
      ['Waarom is mijn uurtarief veel hoger dan een uurloon?', 'Je declareert niet alle uren, je betaalt zelf je pensioen, verzuim en vakantie, en je betaalt inkomstenbelasting en Zvw over je winst.'],
    ],
  },
];

export const GUIDES = [
  {
    slug: 'netto-inkomen-zzp', calcSlug: '', calcName: 'Netto inkomen berekenen',
    title: 'Zzp netto inkomen: zo werkt de berekening in 2026',
    h1: 'Zo bereken je je netto inkomen als zzp\'er',
    desc: 'Van omzet naar netto: winst, zelfstandigenaftrek, MKB-winstvrijstelling, inkomstenbelasting, heffingskortingen en Zvw. Uitleg met cijfers van 2026.',
    body: () => `
<p>Als zzp'er krijg je geen salarisstrook, dus je moet zelf uitrekenen wat je overhoudt. De stappen zijn elk jaar hetzelfde. Hieronder staan ze met de cijfers van 2026.</p>
<h2>Stap 1: omzet min kosten is winst</h2>
<p>Begin met je omzet <strong>zonder btw</strong> en trek je zakelijke kosten af. Wat overblijft is je winst. Over die winst betaal je belasting, niet over je omzet.</p>
<h2>Stap 2: aftrekposten op je winst</h2>
<ul>
<li><strong>Zelfstandigenaftrek:</strong> ${eur(R.zelfstandigenaftrek)} in 2026, als je aan het urencriterium voldoet (zie <a href="../zelfstandigenaftrek-mkb-uitleg/">de uitleg</a>).</li>
<li><strong>Startersaftrek:</strong> ${eur(R.startersaftrek)} extra, in de eerste jaren van je bedrijf.</li>
<li><strong>MKB-winstvrijstelling:</strong> ${pct(R.mkbWinstvrijstelling)} van de winst na ondernemersaftrek. Dit krijg je automatisch.</li>
</ul>
<h2>Stap 3: inkomstenbelasting in box 1</h2>
<p>Wat overblijft is je belastbare winst. In 2026 (tot de AOW-leeftijd) betaal je over de eerste ${eur(R.box1.bracket1Max)} ${pct(R.box1.bracket1Rate, 2)}, daarna ${pct(R.box1.bracket2Rate, 2)} tot ${eur(R.box1.bracket2Max)}, en daarboven ${pct(R.box1.bracket3Rate, 2)}. Dit is inclusief de premies volksverzekeringen.</p>
<p>Daar gaan <strong>heffingskortingen</strong> vanaf: de algemene heffingskorting (maximaal ${eur(R.algemeneHeffingskorting.max)}) en de arbeidskorting (maximaal ${eur(5685)}). Hoe meer je verdient, hoe lager die kortingen.</p>
<h2>Stap 4: Zvw-bijdrage</h2>
<p>Voor je zorgverzekering betaal je als ondernemer een inkomensafhankelijke bijdrage van ${pct(R.zvw.rate, 2)} over je winst, tot een maximum van ${eur(R.zvw.maxIncome)} inkomen. Je betaalt die zelf via een aanslag, niet via een werkgever.</p>
<h2>Rekenvoorbeeld</h2>
<table><thead><tr><th>Onderdeel</th><th class="num">Bedrag</th></tr></thead><tbody>
<tr><td>Omzet</td><td class="num">${eur(60000)}</td></tr>
<tr><td>Kosten</td><td class="num">− ${eur(5000)}</td></tr>
<tr><td>Winst</td><td class="num">${eur(ex.winst)}</td></tr>
<tr><td>Belastbare winst na aftrek en MKB</td><td class="num">${eur(ex.belastbaar)}</td></tr>
<tr><td>Inkomstenbelasting na kortingen</td><td class="num">${eur(ex.inkomstenbelasting)}</td></tr>
<tr><td>Zvw</td><td class="num">${eur(ex.zvw)}</td></tr>
<tr><td><strong>Netto per jaar</strong></td><td class="num"><strong>${eur(ex.netto)}</strong></td></tr>
<tr><td><strong>Netto per maand</strong></td><td class="num"><strong>${eur(ex.nettoPerMaand)}</strong></td></tr>
</tbody></table>
<h2>Wat zit er niet in?</h2>
<p>Pensioen, arbeidsongeschiktheidsverzekering (AOV), hypotheekrenteaftrek, toeslagen en een fiscale partner. Je netto bedrag privé is dus nog lager als je zelf pensioen en AOV betaalt. Zet daarom een deel apart: de rekenhulp toont hoeveel je per maand opzij moet zetten voor belasting en Zvw.</p>
<div class="source"><strong>Bronnen</strong> (gecontroleerd op ${VERIFIED_ON_NL}): ${a('box1')}; ${a('algemeneHeffingskorting')}; ${a('arbeidskorting')}; ${a('zvw')}; ${a('mkb')}; ${a('zelfstandigenaftrek')}.</div>`,
    faq: [
      ['Hoeveel belasting betaalt een zzp\'er?', `Dat hangt af van je winst. Het voorbeeld hierboven (${eur(ex.winst)} winst) komt uit op ongeveer ${pct(ex.effectiefPercentage, 0)} aan inkomstenbelasting en Zvw samen, na aftrekposten en heffingskortingen.`],
      ['Moet ik belasting opzij zetten?', 'Ja. Er wordt geen belasting ingehouden. Zet maandelijks een deel van je winst apart voor inkomstenbelasting en Zvw.'],
    ],
  },
  {
    slug: 'btw-zzp', calcSlug: 'btw-calculator', calcName: 'Btw berekenen',
    title: 'Btw voor zzp\'ers: tarieven, voorbelasting en aangifte uitgelegd',
    h1: 'Btw voor zzp\'ers: kort en duidelijk',
    desc: 'Wat is btw voor een zzp\'er? Tarieven 21%, 9% en 0%, hoe je btw berekent, wat voorbelasting is en hoe je het bedrag voor je aangifte uitrekent.',
    body: () => `
<p>Btw is geen inkomsten van jou. Je int het voor de Belastingdienst en draagt het af. Als ondernemer reken je btw door aan je klanten en trek je de btw op je zakelijke inkopen daarvan af.</p>
<h2>De tarieven</h2>
<ul>
<li><strong>21%:</strong> het algemene tarief. Voor bijna alle diensten die zzp'ers leveren.</li>
<li><strong>9%:</strong> verlaagd tarief, voor een beperkt aantal goederen en diensten.</li>
<li><strong>0%</strong> of een vrijstelling: in speciale gevallen, bijvoorbeeld bij bepaalde grensoverschrijdende leveringen.</li>
</ul>
<h2>Zo reken je btw</h2>
<table><thead><tr><th>Wat je hebt</th><th>Wat je wilt</th><th>Rekensom (21%)</th></tr></thead><tbody>
<tr><td>Bedrag excl. btw</td><td>Bedrag incl. btw</td><td>× 1,21</td></tr>
<tr><td>Bedrag incl. btw</td><td>Bedrag excl. btw</td><td>÷ 1,21</td></tr>
<tr><td>Bedrag incl. btw</td><td>Alleen de btw</td><td>bedrag − (bedrag ÷ 1,21)</td></tr>
</tbody></table>
<h2>Voorbelasting en je aangifte</h2>
<p>De btw die je zelf betaalt op zakelijke inkopen heet <strong>voorbelasting</strong>. In je btw-aangifte reken je: btw die je aan klanten rekende, min voorbelasting. Is het resultaat positief, dan draag je dat bedrag af. Is het negatief, dan krijg je geld terug.</p>
<h2>Doe je mee met de KOR?</h2>
<p>Dan reken je geen btw, doe je geen aangifte en kun je ook geen voorbelasting terugvragen. Lees <a href="../kor-zzp/">meer over de KOR</a>.</p>
<div class="source"><strong>Bronnen</strong> (gecontroleerd op ${VERIFIED_ON_NL}): ${a('btw')}; ${a('korGevolgen')}.</div>`,
    faq: [
      ['Hoeveel btw moet een zzp\'er rekenen?', 'Meestal 21% over je diensten. In een beperkt aantal gevallen geldt 9%, 0% of een vrijstelling.'],
      ['Mag ik de btw op mijn laptop terugvragen?', 'Als je laptop zakelijk wordt gebruikt en je geen gebruikmaakt van de KOR, trek je de btw als voorbelasting af in je aangifte.'],
    ],
  },
  {
    slug: 'kor-zzp', calcSlug: 'kor-calculator', calcName: 'KOR-check',
    title: 'Kleineondernemersregeling (KOR): voorwaarden, grens en gevolgen',
    h1: 'De kleineondernemersregeling (KOR) uitgelegd',
    desc: `De KOR-grens is ${eur(R.kor.omzetLimit)} omzet per jaar. Wat betekent meedoen voor je btw, voorbelasting en facturen? Uitleg met bronnen van de Belastingdienst.`,
    body: () => `
<p>De kleineondernemersregeling (KOR) is een btw-vrijstelling voor kleine ondernemers. Je mag meedoen als je onderneming in Nederland is gevestigd en je omzet niet meer is dan <strong>${eur(R.kor.omzetLimit)} per kalenderjaar</strong>. Het werkt voor eenmanszaken, maar ook voor bijvoorbeeld een vof of bv.</p>
<h2>Wat betekent meedoen?</h2>
<ul>
<li>Je berekent <strong>geen btw</strong> aan je klanten en vermeldt geen btw op je facturen.</li>
<li>Je doet <strong>geen btw-aangifte</strong> (behalve in een paar gevallen, zoals incidentele aangifte).</li>
<li>Je trekt de btw op zakelijke kosten en investeringen <strong>niet af</strong>.</li>
<li>Je bewaart je inkoopfacturen wel.</li>
</ul>
<h2>Wanneer is het slim?</h2>
<p>Het hangt af van je klanten en kosten:</p>
<ul>
<li><strong>Klanten zijn particulieren:</strong> zij kunnen de btw niet terugvragen. Met KOR kun je dezelfde prijs vragen zonder btw af te dragen, of goedkoper zijn.</li>
<li><strong>Klanten zijn bedrijven:</strong> zij trekken btw toch af. Dan scheelt de KOR je vooral administratie, maar je verliest je voorbelasting.</li>
<li><strong>Je hebt grote investeringen:</strong> dan is voorbelasting terugvragen vaak meer waard dan de KOR.</li>
</ul>
<h2>Zakendoen in de EU</h2>
<p>Sinds 1 januari 2025 kunnen ondernemers die zaken doen in andere EU-landen deelnemen aan de kleineondernemersregeling in de EU (EU-KOR). Controleer bij twijfel de aparte uitleg van de Belastingdienst.</p>
<div class="source"><strong>Bronnen</strong> (gecontroleerd op ${VERIFIED_ON_NL}): ${a('kor')}; ${a('korGevolgen')}.</div>`,
    faq: [
      ['Wat is de omzetgrens van de KOR?', `${eur(R.kor.omzetLimit)} omzet per kalenderjaar.`],
      ['Moet ik de KOR aanvragen?', 'Ja, je meldt je zelf aan bij de Belastingdienst. Meedoen is vrijwillig.'],
    ],
  },
  {
    slug: 'zelfstandigenaftrek-mkb-uitleg', calcSlug: 'zelfstandigenaftrek-mkb', calcName: 'Aftrek berekenen',
    title: 'Zelfstandigenaftrek 2026, startersaftrek en MKB-winstvrijstelling',
    h1: 'Zelfstandigenaftrek, startersaftrek en MKB-winstvrijstelling',
    desc: `Zelfstandigenaftrek ${eur(R.zelfstandigenaftrek)}, startersaftrek ${eur(R.startersaftrek)}, MKB-winstvrijstelling ${pct(R.mkbWinstvrijstelling)} en het urencriterium van ${R.urencriterium.toLocaleString('nl-NL')} uur uitgelegd voor 2026.`,
    body: () => `
<p>Als ondernemer mag je een paar bedragen van je winst aftrekken voordat de belasting wordt berekend. Je hoeft ze niet aan te vragen: in je aangifte inkomstenbelasting vul je een paar vragen in en de aftrek wordt automatisch toegepast.</p>
<h2>Zelfstandigenaftrek</h2>
<p>In 2026 is dit <strong>${eur(R.zelfstandigenaftrek)}</strong>. Je krijgt het als je ondernemer bent voor de inkomstenbelasting en aan het <strong>urencriterium</strong> voldoet. Het bedrag is niet hoger dan je winst. Is je winst te laag om het geheel te gebruiken, dan kun je het niet-gerealiseerde deel in de volgende 9 jaar verrekenen. Heb je aan het begin van het jaar de AOW-leeftijd bereikt, dan is het 50% van dit bedrag.</p>
<h2>Startersaftrek</h2>
<p>Een extra <strong>${eur(R.startersaftrek)}</strong> bovenop de zelfstandigenaftrek. Je krijgt het maximaal 3 keer in de eerste 5 jaar dat je ondernemer bent, onder meer als je in de afgelopen 5 jaar niet elk jaar ondernemer was en de zelfstandigenaftrek maximaal 2 keer hebt gebruikt.</p>
<h2>MKB-winstvrijstelling</h2>
<p>In 2026 is dit <strong>${pct(R.mkbWinstvrijstelling)}</strong> van je winst na ondernemersaftrek. Je krijgt dit automatisch als ondernemer.</p>
<h2>Het urencriterium</h2>
<p>Je besteedt in het kalenderjaar minimaal <strong>${R.urencriterium.toLocaleString('nl-NL')} uur</strong> aan je onderneming en je besteedt meer tijd aan je onderneming dan aan andere werkzaamheden (zoals loondienst). Was je in een van de 5 voorafgaande jaren geen ondernemer, dan geldt alleen de eerste voorwaarde.</p>
<ul>
<li>Alle uren tellen mee, ook offertes, administratie, acquisitie en je website, niet alleen gefactureerde uren.</li>
<li>Start je halverwege het jaar? Je moet dan toch ${R.urencriterium.toLocaleString('nl-NL')} uur halen: het wordt niet herrekend.</li>
<li>Je moet je uren aannemelijk kunnen maken, bijvoorbeeld met je agenda, offertes, urenbriefjes en facturen.</li>
</ul>
<h2>Hoeveel scheelt het?</h2>
<p>De Belastingdienst rekent het voordeel van ondernemersaftrek en MKB-winstvrijstelling in 2026 tegen een tarief van ${pct(R.box1.bracket2Rate, 2)}. Zelfstandigenaftrek van ${eur(R.zelfstandigenaftrek)} scheelt dan ongeveer ${eur(R.zelfstandigenaftrek * R.box1.bracket2Rate)}.</p>
<div class="source"><strong>Bronnen</strong> (gecontroleerd op ${VERIFIED_ON_NL}): ${a('zelfstandigenaftrek')}; ${a('mkb')}; ${a('ondernemersaftrek')}; ${a('urencriterium')}.</div>`,
    faq: [
      ['Krijg ik zelfstandigenaftrek met een bijbaan?', 'Alleen als je aan het urencriterium voldoet. Dat betekent minimaal 1.225 uur en meer tijd aan je onderneming dan aan je baan, tenzij je in een van de 5 voorgaande jaren geen ondernemer was.'],
      ['Wat als ik minder dan 1.225 uur werk?', 'Dan krijg je geen zelfstandigenaftrek. De MKB-winstvrijstelling krijg je wel als ondernemer.'],
    ],
  },
  {
    slug: 'uurtarief-zzp', calcSlug: 'uurtarief-calculator', calcName: 'Uurtarief berekenen',
    title: 'Uurtarief zzp berekenen: de formule en een voorbeeld',
    h1: 'Zo bepaal je je uurtarief als zzp\'er',
    desc: 'Uurtarief zzp berekenen in vier stappen: gewenst netto, kosten, belasting en declarabele uren. Met voorbeeld en veelgemaakte fouten.',
    body: () => `
<p>Een uurtarief dat gebaseerd is op wat een ander vraagt, of op je oude uurloon, is meestal te laag. Het klopt pas als je terugrekent vanuit wat je wilt overhouden.</p>
<h2>De vier stappen</h2>
<ol>
<li><strong>Gewenst netto:</strong> wat wil je per maand privé overhouden, inclusief wat je zelf opzij zet voor pensioen, AOV en vakantiegeld?</li>
<li><strong>Zakelijke kosten:</strong> software, verzekeringen, laptop, reizen, accountant.</li>
<li><strong>Belasting:</strong> je hebt meer omzet nodig dan je netto, omdat je inkomstenbelasting en Zvw betaalt. De rekenhulp zoekt de omzet waarbij precies je gewenste netto overblijft.</li>
<li><strong>Declarabele uren:</strong> deel die omzet door het aantal uren dat je écht factureert.</li>
</ol>
<h2>Waarom declarabele uren zo belangrijk zijn</h2>
<p>Je werkt geen 40 uur per week voor klanten. Offertes, administratie, acquisitie, opleiding en ziekte kosten tijd waarvoor je niet betaald krijgt. Reken liever met 25 tot 28 declarabele uren per week en 44 tot 46 werkbare weken dan met 40 en 52. Een veelgemaakte fout is te rekenen met alle werkuren: je tarief valt dan te laag uit.</p>
<h2>Excl. of incl. btw?</h2>
<p>Je uurtarief spreek je af <strong>exclusief btw</strong>. Zakelijke klanten trekken die btw toch terug. De rekenhulp toont ook het tarief inclusief 21% btw voor als je aan particulieren factureert.</p>
<h2>Daarna controleren</h2>
<p>Gebruik de <a href="../../">netto-rekenhulp</a> om je omzet bij dit tarief terug te rekenen naar een netto bedrag per maand. Zo zie je ook hoeveel je per maand opzij moet zetten voor de Belastingdienst.</p>
<div class="source"><strong>Bronnen</strong> (gecontroleerd op ${VERIFIED_ON_NL}): voor de belastingregels zie ${a('box1')} en ${a('zvw')}. Het uurtarief zelf volgt uit eenvoudige rekenkunde, geen wettelijke regel.</div>`,
    faq: [
      ['Wat is een normaal uurtarief voor een zzp\'er?', 'Dat verschilt sterk per beroep en ervaring. Reken daarom vanuit je eigen netto doel in plaats van een gemiddelde: de rekenhulp doet dat voor je.'],
      ['Moet ik rekening houden met vakantie en ziekte?', 'Ja. Als zzp\'er krijg je die uren niet betaald. Trek ze af van je werkbare weken per jaar.'],
    ],
  },
];

export const SOURCE_LIST = [
  ['Inkomstenbelasting box 1 tarieven 2026', 'box1', `${pct(R.box1.bracket1Rate, 2)} / ${pct(R.box1.bracket2Rate, 2)} / ${pct(R.box1.bracket3Rate, 2)}; schijfgrenzen ${eur(R.box1.bracket1Max)} en ${eur(R.box1.bracket2Max)}`],
  ['Algemene heffingskorting 2026', 'algemeneHeffingskorting', `max. ${eur(R.algemeneHeffingskorting.max)}, afbouw ${pct(R.algemeneHeffingskorting.phaseOutRate, 3)} vanaf ${eur(R.algemeneHeffingskorting.phaseOutStart)}`],
  ['Arbeidskorting 2026', 'arbeidskorting', 'max. € 5.685, vijf stappen'],
  ['Zelfstandigenaftrek en startersaftrek 2026', 'zelfstandigenaftrek', `${eur(R.zelfstandigenaftrek)} en ${eur(R.startersaftrek)}`],
  ['MKB-winstvrijstelling', 'mkb', pct(R.mkbWinstvrijstelling)],
  ['Ondernemersaftrek: voordeel tegen 37,56%', 'ondernemersaftrek', pct(R.box1.bracket2Rate, 2)],
  ['Urencriterium', 'urencriterium', `${R.urencriterium.toLocaleString('nl-NL')} uur`],
  ['Zvw-bijdrage vanaf 2026', 'zvw', `${pct(R.zvw.rate, 2)}; max. bijdrage-inkomen ${eur(R.zvw.maxIncome)}`],
  ['Kleineondernemersregeling (KOR)', 'kor', `omzetgrens ${eur(R.kor.omzetLimit)} per kalenderjaar`],
  ['Wat betekent meedoen met de KOR?', 'korGevolgen', 'gevolgen voor facturen, aangifte en voorbelasting'],
  ['Btw-tarieven', 'btw', '21% en 9%'],
];
