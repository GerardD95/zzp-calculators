import test from 'node:test';
import assert from 'node:assert/strict';
import {
  box1Tax, algemeneHeffingskorting, arbeidskorting, zvwContribution, netIncome, aftrekVoordeel,
  urencriteriumCheck, btwFromExcl, btwFromIncl, btwAangifte, korCheck, requiredRevenue, hourlyRate,
} from '../src/lib/calc.mjs';
import { eur, pct, parseAmount } from '../src/lib/format.mjs';
import { RATES } from '../src/lib/rates2026.mjs';

const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('box 1: schijven 2026 (35,75% / 37,56% / 49,50%)', () => {
  close(box1Tax(0), 0);
  close(box1Tax(10000), 3575);
  close(box1Tax(38883), 38883 * 0.3575);
  close(box1Tax(50000), 38883 * 0.3575 + (50000 - 38883) * 0.3756);
  close(box1Tax(100000), 38883 * 0.3575 + (78426 - 38883) * 0.3756 + (100000 - 78426) * 0.495);
  close(box1Tax(-500), 0);
});

test('algemene heffingskorting 2026', () => {
  assert.equal(algemeneHeffingskorting(20000), 3115);
  assert.equal(algemeneHeffingskorting(29736), 3115);
  close(algemeneHeffingskorting(50000), 3115 - 0.06398 * (50000 - 29736));
  assert.equal(algemeneHeffingskorting(78426), 0);
  assert.equal(algemeneHeffingskorting(90000), 0);
});

test('arbeidskorting 2026: alle vijf stukken', () => {
  close(arbeidskorting(10000), 0.08324 * 10000);
  close(arbeidskorting(11965), 996, 0.1);
  close(arbeidskorting(20000), 996 + 0.31009 * (20000 - 11965));
  close(arbeidskorting(25845), 5300, 0.5);
  close(arbeidskorting(40000), 5300 + 0.0195 * (40000 - 25845));
  close(arbeidskorting(45592), 5685, 0.5);
  close(arbeidskorting(80000), 5685 - 0.0651 * (80000 - 45592));
  assert.equal(arbeidskorting(140000), 0);
});

test('zvw: 4,85% tot maximumbijdrage-inkomen € 79.409', () => {
  close(zvwContribution(50000), 2425);
  close(zvwContribution(79409), 79409 * 0.0485);
  close(zvwContribution(150000), 79409 * 0.0485);
});

test('netto inkomen: omzet 60.000, kosten 5.000, met urencriterium', () => {
  const r = netIncome({ omzet: 60000, kosten: 5000 });
  assert.equal(r.winst, 55000);
  assert.equal(r.zelfstandigenaftrek, 1200);
  close(r.winstNaAftrek, 53800);
  close(r.mkbWinstvrijstelling, 53800 * 0.127);
  const belastbaar = 53800 * (1 - 0.127);
  close(r.belastbaar, belastbaar);
  const ib = box1Tax(belastbaar) - algemeneHeffingskorting(belastbaar) - arbeidskorting(belastbaar);
  close(r.inkomstenbelasting, ib);
  close(r.zvw, belastbaar * 0.0485);
  close(r.netto, 55000 - ib - belastbaar * 0.0485);
  close(r.nettoPerMaand, r.netto / 12);
  // Rekenvoorbeeld uit de handleiding: ± € 43.000 netto per jaar
  assert.ok(r.netto > 42000 && r.netto < 44500, `netto ${r.netto}`);
});

test('netto inkomen zonder urencriterium: geen zelfstandigenaftrek', () => {
  const a = netIncome({ omzet: 60000, kosten: 5000, urencriterium: false });
  assert.equal(a.zelfstandigenaftrek, 0);
  const b = netIncome({ omzet: 60000, kosten: 5000, urencriterium: true });
  assert.ok(b.netto > a.netto);
});

test('startersaftrek komt bovenop zelfstandigenaftrek (1.200 + 2.123)', () => {
  const r = netIncome({ omzet: 40000, kosten: 0, starter: true });
  assert.equal(r.zelfstandigenaftrek, 1200);
  assert.equal(r.startersaftrek, 2123);
  close(r.winstNaAftrek, 40000 - 3323);
});

test('zelfstandigenaftrek is niet meer dan de winst', () => {
  const r = netIncome({ omzet: 800, kosten: 0 });
  assert.equal(r.zelfstandigenaftrek, 800);
  assert.equal(r.belastbaar, 0);
  assert.equal(r.totaalBelasting, 0);
  assert.equal(r.netto, 800);
});

test('verlies en lege invoer geven geen belasting en geen NaN', () => {
  for (const o of [{ omzet: 1000, kosten: 5000 }, { omzet: NaN }, { omzet: 0 }]) {
    const r = netIncome(o);
    assert.equal(r.totaalBelasting, 0);
    assert.ok(Number.isFinite(r.netto));
  }
});

test('kortingen zijn nooit hoger dan de belasting', () => {
  const r = netIncome({ omzet: 12000, kosten: 0 });
  assert.ok(r.inkomstenbelasting >= 0);
  assert.ok(r.kortingen <= r.belastingVoorKorting + 1e-9);
});

test('hoge winst: derde schijf en zvw-maximum', () => {
  const r = netIncome({ omzet: 200000, kosten: 0 });
  assert.ok(r.belastbaar > RATES.box1.bracket2Max);
  close(r.zvw, RATES.zvw.maxIncome * RATES.zvw.rate);
  assert.equal(r.algemeneHeffingskorting, 0);
  assert.equal(r.arbeidskorting, 0 + arbeidskorting(r.belastbaar));
});

test('netto stijgt altijd mee met omzet (monotoon)', () => {
  let prev = -Infinity;
  for (let o = 0; o <= 250000; o += 2500) {
    const n = netIncome({ omzet: o, kosten: 0 }).netto;
    assert.ok(n >= prev - 1e-9, `daling bij ${o}`);
    prev = n;
  }
});

test('aftrekvoordeel gebruikt 37,56%', () => {
  const v = aftrekVoordeel({ omzet: 60000, kosten: 5000 });
  close(v.voordeelOndernemersaftrek, 1200 * 0.3756);
  close(v.voordeelMkb, 53800 * 0.127 * 0.3756);
  close(v.voordeelTotaal, (1200 + 53800 * 0.127) * 0.3756);
  assert.ok(v.nettoVerschilOndernemersaftrek > 0);
});

test('urencriterium: 1.225 uur', () => {
  const ok = urencriteriumCheck(25, 49);
  assert.equal(ok.total, 1225);
  assert.equal(ok.ok, true);
  const nee = urencriteriumCheck(20, 46);
  assert.equal(nee.ok, false);
  assert.equal(nee.missing, 1225 - 920);
  close(nee.perWeekNeeded, 1225 / 46);
  assert.equal(urencriteriumCheck(0, 0).perWeekNeeded, Infinity);
});

test('btw: 21% en 9% heen en weer', () => {
  const a = btwFromExcl(100, 0.21);
  close(a.btw, 21); close(a.incl, 121);
  const b = btwFromIncl(121, 0.21);
  close(b.excl, 100); close(b.btw, 21);
  const c = btwFromIncl(109, 0.09);
  close(c.excl, 100);
  const z = btwFromExcl(100, 0);
  assert.equal(z.btw, 0);
  assert.equal(btwFromExcl(NaN, 0.21).incl, 0);
});

test('btw-aangifte: afdragen of terugvragen', () => {
  assert.deepEqual(btwAangifte({ ontvangenBtw: 2100, voorbelasting: 400 }), { saldo: 1700, afdragen: true, bedrag: 1700 });
  const t = btwAangifte({ ontvangenBtw: 100, voorbelasting: 600 });
  assert.equal(t.afdragen, false);
  assert.equal(t.bedrag, 500);
});

test('KOR: grens € 20.000 is inclusief', () => {
  assert.equal(korCheck({ omzet: 20000 }).eligible, true);
  assert.equal(korCheck({ omzet: 20000.01 }).eligible, false);
  const k = korCheck({ omzet: 15000, voorbelasting: 300 });
  assert.equal(k.ruimte, 5000);
  assert.equal(k.nadeelZakelijk, 300);
  close(k.voordeelParticulier, 15000 * 0.21 - 300);
  assert.equal(korCheck({ omzet: 25000 }).teVeel, 5000);
});

test('requiredRevenue: netto van het resultaat haalt het doel', () => {
  for (const target of [0, 12000, 36000, 60000, 120000]) {
    const o = requiredRevenue({ nettoJaar: target, kosten: 3000 });
    close(netIncome({ omzet: o, kosten: 3000 }).netto, target, 0.01);
  }
});

test('uurtarief: netto per maand en kosten worden gehaald', () => {
  const r = hourlyRate({ nettoPerMaand: 3000, reserveringenPerMaand: 500, kostenPerJaar: 4000, urenPerWeek: 25, wekenPerJaar: 46 });
  assert.equal(r.hours, 1150);
  assert.equal(r.nettoJaar, 42000);
  close(r.calc.netto, 42000, 0.01);
  close(r.tariefExcl, r.omzet / 1150);
  close(r.tariefIncl, r.tariefExcl * 1.21);
  assert.ok(r.tariefExcl > 42000 / 1150);
  assert.equal(hourlyRate({ nettoPerMaand: 3000, urenPerWeek: 0, wekenPerJaar: 46 }).tariefExcl, Infinity);
});

test('format: bedragen en percentages in nl-NL', () => {
  assert.equal(eur(1234.4), '€\u00a01.234');
  assert.equal(eur(-1234.6), '−€\u00a01.235');
  assert.equal(eur(1234.5, 2), '€\u00a01.234,50');
  assert.equal(pct(0.3756, 2), '37,56%');
  assert.equal(eur(NaN), '€ –');
});

test('parseAmount: Nederlandse en simpele invoer', () => {
  assert.equal(parseAmount('1.234,56'), 1234.56);
  assert.equal(parseAmount('1234,56'), 1234.56);
  assert.equal(parseAmount('1234.56'), 1234.56);
  assert.equal(parseAmount('€ 60.000'), 60000);
  assert.equal(parseAmount('1.234.567'), 1234567);
  assert.equal(parseAmount('12.5'), 12.5);
  assert.equal(parseAmount(''), 0);
  assert.ok(Number.isNaN(parseAmount('abc')));
});
