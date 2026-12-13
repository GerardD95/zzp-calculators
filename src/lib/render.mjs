import {
  netIncome, aftrekVoordeel, urencriteriumCheck, btwFromExcl, btwFromIncl, btwAangifte, korCheck, hourlyRate,
} from './calc.mjs';
import { RATES, SOURCES, VERIFIED_ON_NL } from './rates2026.mjs';
import { eur, pct, parseAmount } from './format.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const src = (key) => `<a href="${SOURCES[key].url}" rel="noopener">${esc(SOURCES[key].label)}</a>`;

const row = (label, value, cls = '') => `<div class="row ${cls}"><dt>${label}</dt><dd>${value}</dd></div>`;
const lines = (rows) => `<dl class="lines">${rows.join('')}</dl>`;
const group = (t) => `<p class="group">${t}</p>`;
const invalid = `<p class="answer"><span class="bad">Vul een bedrag in</span></p><p class="sub">Gebruik alleen cijfers, bijvoorbeeld 60.000 of 60000,50.</p>`;

const CAVEAT = `Indicatie, geen belastingadvies. Reken je op een exact bedrag, check dan je aangifte of vraag een boekhouder.`;

function how(items) {
  return `<details class="how"><summary>Zo is dit berekend</summary><ol>${items.map((i) => `<li>${i}</li>`).join('')}</ol></details>`;
}

const bad = (...vals) => vals.some((v) => !Number.isFinite(v) || v < 0);

/* ---------------- Netto inkomen ---------------- */
function runNet(v) {
  if (bad(v.omzet, v.kosten)) return invalid;
  const r = netIncome({ omzet: v.omzet, kosten: v.kosten, urencriterium: v.urencriterium, starter: v.starter });
  const perMaand = r.nettoPerMaand;
  v = { ...v, aov: v.aov > 0 ? v.aov : 0, pensioen: v.pensioen > 0 ? v.pensioen : 0 };
  const per = { maand: [perMaand, 'per maand'], jaar: [r.netto, 'per jaar'], week: [r.netto / 52, 'per week'] }[v.periode] ?? [perMaand, 'per maand'];
  const meer = netIncome({ omzet: v.omzet + 10000, kosten: v.kosten, urencriterium: v.urencriterium, starter: v.starter }).netto - r.netto;
  const answer = r.winst <= 0
    ? `<p class="answer">Je maakt geen winst, dus je betaalt geen inkomstenbelasting.</p><p class="sub">Omzet min kosten is ${eur(r.winst)}.</p>`
    : `<p class="answer">Je houdt ongeveer <span class="big">${eur(per[0])}</span> ${per[1]} over.</p>
<p class="sub">Zet ${eur(r.opzijZettenPerMaand)} per maand opzij voor belasting en Zvw, dat is ${eur(r.opzijZettenPerMaand * 3)} per kwartaal (${pct(r.effectiefPercentage)} van je winst).</p>
<p class="note"><strong>Nog niet meegerekend:</strong> AOV en pensioen. Vul ze in bij de invoer en zet er ook iets voor opzij.</p>`;
  const extra = (v.aov || v.pensioen) ? lines([
    row('Netto per jaar', eur(r.netto)),
    ...(v.aov ? [row('AOV-premie', `− ${eur(v.aov * 12)}`, 'minus')] : []),
    ...(v.pensioen ? [row('Pensioen of lijfrente', `− ${eur(v.pensioen)}`, 'minus')] : []),
    row('Over na AOV en pensioen, per maand', eur((r.netto - v.aov * 12 - v.pensioen) / 12), 'total good'),
  ]) + '<p class="caveat">Een eventueel belastingvoordeel op pensioen of lijfrente is niet meegerekend.</p>' : '';
  const rows = [
    group('Van omzet naar winst'),
    lines([
      row('Omzet (excl. btw)', eur(r.omzet)),
      row('Zakelijke kosten', `− ${eur(r.kosten)}`, 'minus'),
      row('Winst', eur(r.winst), 'total'),
    ]),
    group('Aftrekposten op je winst'),
    lines([
      row('Zelfstandigenaftrek', `− ${eur(r.zelfstandigenaftrek)}`, 'minus'),
      ...(r.startersaftrek ? [row('Startersaftrek', `− ${eur(r.startersaftrek)}`, 'minus')] : []),
      row(`MKB-winstvrijstelling (${pct(RATES.mkbWinstvrijstelling)})`, `− ${eur(r.mkbWinstvrijstelling)}`, 'minus'),
      row('Belastbare winst', eur(r.belastbaar), 'total'),
    ]),
    group('Belasting en premies'),
    lines([
      row('Belasting en premies volksverzekeringen, vóór kortingen', eur(r.belastingVoorKorting)),
      row('Algemene heffingskorting', `− ${eur(r.algemeneHeffingskorting)}`, 'minus'),
      row('Arbeidskorting', `− ${eur(r.arbeidskorting)}`, 'minus'),
      row('Inkomstenbelasting en premies', eur(r.inkomstenbelasting)),
      row(`<abbr title="Inkomensafhankelijke bijdrage voor de zorgverzekering">Zvw</abbr>-bijdrage (${pct(RATES.zvw.rate, 2)})`, eur(r.zvw)),
      row('Totaal belasting en Zvw', eur(r.totaalBelasting), 'total'),
    ]),
    group('Wat je overhoudt'),
    lines([
      row('Netto per jaar', eur(r.netto), 'good'),
      row('Netto per maand', eur(perMaand), 'total good'),
      row('Netto per week', eur(r.netto / 52)),
      row('Netto per gewerkt uur (1.225 uur)', eur(r.netto / RATES.urencriterium, 2)),
    ]),
    group('Wat als je meer omzet hebt'),
    `<p class="sub">Met ${eur(10000)} meer omzet houd je ongeveer ${eur(meer)} meer over (marginaal ${pct(meer / 10000)}, inclusief Zvw). De hogere schijf maakt extra omzet minder waard.</p>`,
    extra && group('Na AOV en pensioen'),
    extra,
  ].join('');
  const explain = how([
    `Winst = omzet − zakelijke kosten.`,
    `Zelfstandigenaftrek (${eur(RATES.zelfstandigenaftrek)}) alleen als je aan het urencriterium voldoet; nooit meer dan je winst. Startersaftrek: ${eur(RATES.startersaftrek)} extra.`,
    `MKB-winstvrijstelling: ${pct(RATES.mkbWinstvrijstelling)} van de winst na ondernemersaftrek.`,
    `Box 1: ${pct(RATES.box1.bracket1Rate, 2)} tot ${eur(RATES.box1.bracket1Max)}, ${pct(RATES.box1.bracket2Rate, 2)} tot ${eur(RATES.box1.bracket2Max)}, daarboven ${pct(RATES.box1.bracket3Rate, 2)}.`,
    `Algemene heffingskorting en arbeidskorting gaan van de belasting af (niet verder dan nul).`,
    `Zvw: ${pct(RATES.zvw.rate, 2)} over de belastbare winst, tot ${eur(RATES.zvw.maxIncome)}.`,
    `Niet meegenomen: pensioen, AOV, lijfrente, hypotheek, toeslagen, fiscale partner, AOW-leeftijd. Bronnen: ${src('box1')}, ${src('algemeneHeffingskorting')}, ${src('arbeidskorting')}, ${src('zvw')}.`,
  ]);
  return `${answer}<div class="receipt-lines">${rows}</div>${explain}<p class="caveat">${CAVEAT} Regels 2026, gecontroleerd op ${VERIFIED_ON_NL}.</p>`;
}

/* ---------------- BTW ---------------- */
const RATE_LABEL = { '0.21': '21%', '0.09': '9%', '0': '0%' };
function runBtw(v) {
  if (bad(v.bedrag)) return invalid;
  const rate = Number(v.tarief);
  const isIncl = v.richting === 'incl';
  const r = isIncl ? btwFromIncl(v.bedrag, rate) : btwFromExcl(v.bedrag, rate);
  const answer = isIncl
    ? `<p class="answer">${eur(r.incl, 2)} incl. btw is <span class="big">${eur(r.excl, 2)}</span> excl. btw.</p><p class="sub">Daarin zit ${eur(r.btw, 2)} btw (${RATE_LABEL[v.tarief]}).</p>`
    : `<p class="answer">${eur(r.excl, 2)} excl. btw is <span class="big">${eur(r.incl, 2)}</span> incl. btw.</p><p class="sub">Je rekent ${eur(r.btw, 2)} btw (${RATE_LABEL[v.tarief]}) door aan je klant.</p>`;
  return `${answer}${lines([
    row('Bedrag excl. btw', eur(r.excl, 2)),
    row(`Btw ${RATE_LABEL[v.tarief]}`, eur(r.btw, 2)),
    row('Bedrag incl. btw', eur(r.incl, 2), 'total'),
  ])}<p class="caveat">Tarieven: 21% algemeen, 9% verlaagd voor een beperkt aantal goederen en diensten, 0% of vrijstelling in speciale gevallen. Bron: ${src('btw')}, gecontroleerd op ${VERIFIED_ON_NL}.</p>`;
}

function runBtwAangifte(v) {
  if (bad(v.ontvangen, v.voorbelasting)) return invalid;
  const r = btwAangifte({ ontvangenBtw: v.ontvangen, voorbelasting: v.voorbelasting });
  const answer = r.afdragen
    ? `<p class="answer">Je draagt <span class="big">${eur(r.bedrag, 2)}</span> btw af.</p><p class="sub">Dat is de btw die je van klanten kreeg, min de btw op je zakelijke inkopen.</p>`
    : `<p class="answer">Je krijgt <span class="big">${eur(r.bedrag, 2)}</span> btw terug.</p><p class="sub">Je betaalde meer btw op inkopen dan je van klanten ontving.</p>`;
  return `${answer}${lines([
    row('Btw die je aan klanten rekende', eur(v.ontvangen, 2)),
    row('Voorbelasting (btw op zakelijke inkopen)', `− ${eur(v.voorbelasting, 2)}`, 'minus'),
    row(r.afdragen ? 'Af te dragen' : 'Terug te vragen', eur(r.bedrag, 2), 'total'),
  ])}<p class="caveat">Alleen btw op zakelijke kosten tel je mee, en alleen met een correcte factuur. Doe je mee aan de KOR, dan doe je geen aangifte.</p>`;
}

/* ---------------- KOR ---------------- */
function runKor(v) {
  if (bad(v.omzet, v.voorbelasting)) return invalid;
  const r = korCheck({ omzet: v.omzet, voorbelasting: v.voorbelasting });
  const answer = r.eligible
    ? `<span class="stamp ok">Onder de grens</span><p class="answer">Je omzet is onder de grens: je <span class="big">mag</span> meedoen met de KOR.</p><p class="sub">Je zit ${eur(r.ruimte)} onder de ${eur(r.limit)} per kalenderjaar.</p>`
    : `<span class="stamp">Boven de grens</span><p class="answer">Je omzet is <span class="bad">${eur(r.teVeel)} te hoog</span> voor de KOR.</p><p class="sub">De grens is ${eur(r.limit)} omzet per kalenderjaar. Daarboven reken je gewoon btw.</p>`;
  const wat = r.eligible
    ? `${group('Als je meedoet met de KOR')}${lines([
      row('Btw op je facturen', 'geen'),
      row('Btw-aangifte', 'niet nodig'),
      row('Voorbelasting terugvragen', `niet mogelijk (${eur(r.nadeelZakelijk)})`),
    ])}
<p class="sub">Verkoop je aan <strong>bedrijven</strong> die de btw toch terugvragen, dan kost de KOR je vooral de voorbelasting van ${eur(r.nadeelZakelijk)}, en scheelt het administratie. Verkoop je aan <strong>particulieren</strong> en houd je de prijs gelijk, dan houd je ongeveer ${eur(r.voordeelParticulier)} per jaar meer over.</p>`
    : '';
  return `${answer}${wat}<p class="caveat">Je moet je zelf aanmelden en aan de voorwaarden voldoen (onder meer: gevestigd in Nederland). Controleer het op de Belastingdienst-pagina: ${src('kor')}. Gecontroleerd op ${VERIFIED_ON_NL}.</p>`;
}

/* ---------------- Zelfstandigenaftrek + MKB ---------------- */
function runAftrek(v) {
  if (bad(v.omzet, v.kosten, v.uren, v.weken)) return invalid;
  const u = urencriteriumCheck(v.uren, v.weken);
  const a = aftrekVoordeel({ omzet: v.omzet, kosten: v.kosten, urencriterium: u.ok, starter: v.starter });
  const r = a.result;
  const answer = u.ok
    ? `<span class="stamp ok">Urencriterium gehaald</span><p class="answer">Je aftrek bespaart je ongeveer <span class="big">${eur(a.voordeelTotaal)}</span> per jaar.</p><p class="sub">Je haalt ${Math.round(u.total).toLocaleString('nl-NL')} uur; je hebt minimaal ${RATES.urencriterium.toLocaleString('nl-NL')} uur nodig.</p>`
    : `<span class="stamp">Urencriterium niet gehaald</span><p class="answer">Met ${Math.round(u.total).toLocaleString('nl-NL')} uur mis je de <span class="bad">zelfstandigenaftrek</span>.</p><p class="sub">Je komt ${Math.round(u.missing).toLocaleString('nl-NL')} uur tekort. Bij ${v.weken} weken is dat ${(u.perWeekNeeded).toFixed(1).replace('.', ',')} uur per week. De MKB-winstvrijstelling krijg je wel.</p>`;
  return `${answer}${lines([
    row('Winst', eur(r.winst)),
    row('Zelfstandigenaftrek', `− ${eur(r.zelfstandigenaftrek)}`, 'minus'),
    ...(r.startersaftrek ? [row('Startersaftrek', `− ${eur(r.startersaftrek)}`, 'minus')] : []),
    row(`MKB-winstvrijstelling (${pct(RATES.mkbWinstvrijstelling)})`, `− ${eur(r.mkbWinstvrijstelling)}`, 'minus'),
    row('Belastbare winst', eur(r.belastbaar), 'total'),
    row(`Belastingvoordeel aftrek (${pct(RATES.box1.bracket2Rate, 2)})`, eur(a.voordeelOndernemersaftrek), 'good'),
    row(`Belastingvoordeel MKB (${pct(RATES.box1.bracket2Rate, 2)})`, eur(a.voordeelMkb), 'good'),
  ])}<p class="caveat">De Belastingdienst rekent het voordeel van de ondernemersaftrek en MKB-winstvrijstelling in 2026 tegen ${pct(RATES.box1.bracket2Rate, 2)}. Je echte voordeel kan iets afwijken. Bronnen: ${src('zelfstandigenaftrek')}, ${src('mkb')}, ${src('urencriterium')}. Gecontroleerd op ${VERIFIED_ON_NL}.</p>`;
}

/* ---------------- Uurtarief ---------------- */
function runTarief(v) {
  if (bad(v.netto, v.reserveringen, v.kosten, v.uren, v.weken)) return invalid;
  if (!(v.uren > 0 && v.weken > 0)) return `<p class="answer"><span class="bad">Vul je declarabele uren in</span></p><p class="sub">Uren per week en aantal weken moeten groter zijn dan 0.</p>`;
  const r = hourlyRate({
    nettoPerMaand: v.netto, reserveringenPerMaand: v.reserveringen, kostenPerJaar: v.kosten,
    urenPerWeek: v.uren, wekenPerJaar: v.weken, urencriterium: v.urencriterium, starter: v.starter,
  });
  return `<p class="answer">Vraag minimaal <span class="big">${eur(Math.ceil(r.tariefExcl))}</span> per uur excl. btw.</p>
<p class="sub">Dat is ${eur(Math.ceil(r.tariefIncl))} incl. 21% btw. Je factureert dan ongeveer ${eur(r.omzetPerMaand)} per maand.</p>${lines([
    row('Gewenst netto per jaar (incl. reserveringen)', eur(r.nettoJaar)),
    row('Zakelijke kosten', eur(v.kosten)),
    row('Inkomstenbelasting en Zvw', eur(r.belastingJaar)),
    row('Omzet die je nodig hebt', eur(r.omzet), 'total'),
    row('Declarabele uren per jaar', `${Math.round(r.hours).toLocaleString('nl-NL')} uur`),
    row('Uurtarief excl. btw', eur(r.tariefExcl, 2), 'total good'),
    row('Uurtarief incl. 21% btw', eur(r.tariefIncl, 2)),
  ])}${how([
    'Gewenst netto per jaar = (netto per maand + reserveringen) × 12.',
    'We zoeken de omzet waarbij na kosten, inkomstenbelasting en Zvw precies dat netto overblijft (regels 2026, zie de rekenhulp netto inkomen).',
    'Uurtarief = omzet ÷ declarabele uren.',
    'Reserveringen zijn bedragen die je zelf opzij zet uit je netto, zoals pensioen, arbeidsongeschiktheidsverzekering en vakantiegeld. Ze zijn hier niet fiscaal aftrekbaar gerekend, dus het tarief is aan de veilige kant.',
  ])}<p class="caveat">${CAVEAT} Declarabele uren zijn alleen de uren die je factureert; offertes, administratie en acquisitie kosten ook tijd. Regels 2026, gecontroleerd op ${VERIFIED_ON_NL}.</p>`;
}

/* ---------------- Config ---------------- */
const amount = (name, label, value, opts = {}) => ({ kind: 'amount', name, label, value, ...opts });
const check = (name, label, checked, hint) => ({ kind: 'check', name, label, checked, hint });

export const CALCS = {
  net: {
    run: runNet,
    fields: [
      amount('omzet', 'Omzet per jaar', 60000, { prefix: '€', hint: 'Factuurbedrag zonder 21% btw.', hintHtml: (base) => `Factuurbedrag zonder 21% btw. Bedragen inclusief btw? <a href="${base}btw-calculator/">Reken ze om</a>.` }),
      amount('kosten', 'Zakelijke kosten per jaar', 5000, { prefix: '€', hint: 'Laptop, software, verzekeringen, reiskosten, kantoor. Zonder btw.' }),
      amount('aov', 'AOV-premie per maand (optioneel)', 0, { opt: true, prefix: '€', hint: 'Arbeidsongeschiktheidsverzekering. Laat leeg als je er geen hebt.' }),
      amount('pensioen', 'Pensioen of lijfrente per jaar (optioneel)', 0, { opt: true, prefix: '€', hint: 'Wat je zelf opzij zet voor later.' }),
      { kind: 'radio', name: 'periode', label: 'Toon mijn netto per', options: [['maand', 'Maand'], ['week', 'Week'], ['jaar', 'Jaar']], value: 'maand' },
      check('urencriterium', 'Ik werk minimaal 1.225 uur per jaar aan mijn bedrijf', true, 'Nodig voor zelfstandigenaftrek.'),
      check('starter', 'Ik heb recht op startersaftrek', false, 'Alleen in de eerste jaren van je bedrijf, maximaal 3 keer.'),
    ],
  },
  btw: {
    run: runBtw,
    fields: [
      { kind: 'radio', name: 'richting', label: 'Mijn bedrag is', options: [['excl', 'Exclusief btw'], ['incl', 'Inclusief btw']], value: 'excl' },
      amount('bedrag', 'Bedrag', 1000, { prefix: '€', decimals: true }),
      { kind: 'select', name: 'tarief', label: 'Btw-tarief', options: [['0.21', '21% (algemeen)'], ['0.09', '9% (verlaagd)'], ['0', '0%']], value: '0.21' },
    ],
  },
  'btw-aangifte': {
    run: runBtwAangifte,
    fields: [
      amount('ontvangen', 'Btw die je aan klanten rekende', 2100, { prefix: '€', hint: 'Het totaal van de btw op je facturen in dit kwartaal.' }),
      amount('voorbelasting', 'Btw op je zakelijke inkopen', 400, { prefix: '€', hint: 'Voorbelasting: btw op bonnen en facturen van leveranciers.' }),
    ],
  },
  kor: {
    run: runKor,
    fields: [
      amount('omzet', 'Omzet per kalenderjaar', 15000, { prefix: '€', hint: 'Zonder btw. Tel al je omzet mee.' }),
      amount('voorbelasting', 'Btw op zakelijke kosten per jaar', 300, { prefix: '€', hint: 'Wat je nu terugvraagt of zou kunnen terugvragen.' }),
    ],
  },
  aftrek: {
    run: runAftrek,
    fields: [
      amount('omzet', 'Omzet per jaar', 60000, { prefix: '€', hint: 'Zonder btw.' }),
      amount('kosten', 'Zakelijke kosten per jaar', 5000, { prefix: '€' }),
      amount('uren', 'Uren per week voor je bedrijf', 26, { suffix: 'uur', hint: 'Alle uren tellen: ook offertes, administratie en acquisitie.' }),
      amount('weken', 'Weken dat je ondernemer was', 48, { suffix: 'weken', hint: 'Start je halverwege het jaar, dan moet je alsnog 1.225 uur halen.' }),
      check('starter', 'Ik heb recht op startersaftrek', false),
    ],
  },
  tarief: {
    run: runTarief,
    fields: [
      amount('netto', 'Gewenst netto per maand', 3000, { prefix: '€', hint: 'Wat je privé wilt overhouden.' }),
      amount('reserveringen', 'Reserveringen per maand', 400, { prefix: '€', hint: 'Pensioen, AOV, vakantiegeld, buffer.' }),
      amount('kosten', 'Zakelijke kosten per jaar', 4000, { prefix: '€', hint: 'Zonder btw.' }),
      amount('uren', 'Declarabele uren per week', 25, { suffix: 'uur', hint: 'Alleen uren die je kunt factureren. 40 uur werken is vaak 25 tot 28 declarabel.' }),
      amount('weken', 'Werkbare weken per jaar', 46, { suffix: 'weken', hint: 'Trek vakantie, feestdagen en ziekte af van 52.' }),
      check('urencriterium', 'Ik haal het urencriterium (1.225 uur)', true),
      check('starter', 'Ik heb recht op startersaftrek', false),
    ],
  },
};

export function defaults(name) {
  const v = {};
  for (const f of CALCS[name].fields) {
    if (f.kind === 'check') v[f.name] = f.checked;
    else v[f.name] = f.value;
  }
  return v;
}

export function renderFields(name, idPrefix = name, base = '') {
  const html = (f) => {
    const id = `${idPrefix}-${f.name}`;
    const hint = f.hint ? `<span class="hint" id="${id}-h">${f.hintHtml ? f.hintHtml(base) : esc(f.hint)}</span>` : '';
    const describedby = f.hint ? ` aria-describedby="${id}-h"` : '';
    if (f.kind === 'check') {
      return `<div class="check"><input type="checkbox" id="${id}" name="${f.name}"${f.checked ? ' checked' : ''}${describedby}><label for="${id}">${esc(f.label)}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}</label></div>`;
    }
    if (f.kind === 'radio') {
      return `<fieldset class="field"><legend>${esc(f.label)}</legend><div class="seg">${f.options.map(([val, txt]) => `<label><input type="radio" name="${f.name}" value="${val}"${val === f.value ? ' checked' : ''}>${esc(txt)}</label>`).join('')}</div></fieldset>`;
    }
    if (f.kind === 'select') {
      return `<div class="field"><label for="${id}">${esc(f.label)}</label><div class="input"><select id="${id}" name="${f.name}">${f.options.map(([val, txt]) => `<option value="${val}"${val === f.value ? ' selected' : ''}>${esc(txt)}</option>`).join('')}</select></div></div>`;
    }
    const pre = f.prefix ? `<span aria-hidden="true">${f.prefix}</span>` : '';
    const suf = f.suffix ? `<span class="after" aria-hidden="true">${f.suffix}</span>` : '';
    const shown = f.value.toLocaleString('nl-NL');
    return `<div class="field"><label for="${id}">${esc(f.label)}</label><div class="input">${pre}<input id="${id}" name="${f.name}" type="text" inputmode="decimal" autocomplete="off" value="${shown}"${describedby}>${suf}</div>${hint}</div>`;
  };
  const fields = CALCS[name].fields;
  const main = fields.filter((f) => !f.opt).map(html).join('');
  const opt = fields.filter((f) => f.opt).map(html).join('');
  return main + (opt ? `<details class="opts"><summary>Meer opties: AOV en pensioen</summary><div class="fields">${opt}</div></details>` : '');
}

/** Waarden uit een form-achtig object (strings/booleans) naar getallen. */
export function readValues(name, raw) {
  const v = {};
  for (const f of CALCS[name].fields) {
    const x = raw[f.name];
    if (f.kind === 'amount') v[f.name] = parseAmount(x);
    else if (f.kind === 'check') v[f.name] = !!x;
    else v[f.name] = x;
  }
  return v;
}

export function renderResult(name, raw) {
  return `<p class="badge">Regels 2026 · bijgewerkt ${VERIFIED_ON_NL}</p>${CALCS[name].run(readValues(name, raw ?? defaults(name)))}`;
}
