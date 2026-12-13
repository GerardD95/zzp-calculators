import { RATES } from './rates2026.mjs';

const num = (v) => (Number.isFinite(v) ? v : 0);
const pos = (v) => Math.max(0, num(v));

/** Inkomstenbelasting + premie volksverzekeringen over box 1 (AOW-leeftijd nog niet bereikt), vóór heffingskortingen. */
export function box1Tax(taxable) {
  const t = pos(taxable);
  const b = RATES.box1;
  const s1 = Math.min(t, b.bracket1Max);
  const s2 = Math.min(Math.max(t - b.bracket1Max, 0), b.bracket2Max - b.bracket1Max);
  const s3 = Math.max(t - b.bracket2Max, 0);
  return s1 * b.bracket1Rate + s2 * b.bracket2Rate + s3 * b.bracket3Rate;
}

export function algemeneHeffingskorting(income) {
  const r = RATES.algemeneHeffingskorting;
  const i = pos(income);
  if (i <= r.phaseOutStart) return r.max;
  if (i >= r.phaseOutEnd) return 0;
  return Math.max(0, r.max - r.phaseOutRate * (i - r.phaseOutStart));
}

export function arbeidskorting(income) {
  const i = pos(income);
  for (const step of RATES.arbeidskorting.steps) {
    if (i <= step.upTo) return Math.max(0, step.base + step.rate * (i - step.from));
  }
  return 0;
}

export function zvwContribution(income) {
  return Math.min(pos(income), RATES.zvw.maxIncome) * RATES.zvw.rate;
}

/**
 * Netto inkomen van een zzp'er (eenmanszaak), jaarbasis.
 * Vereenvoudigingen: AOW-leeftijd nog niet bereikt, geen fiscale partner, geen overige aftrekposten
 * (pensioen, AOV, lijfrente), geen toeslagen. Heffingskortingen worden niet uitbetaald.
 */
export function netIncome({ omzet, kosten = 0, urencriterium = true, starter = false }) {
  const revenue = pos(omzet);
  const costs = pos(kosten);
  const winst = revenue - costs;

  let zelfstandigenaftrek = 0;
  let startersaftrek = 0;
  if (urencriterium && winst > 0) {
    if (starter) {
      zelfstandigenaftrek = RATES.zelfstandigenaftrek;
      startersaftrek = RATES.startersaftrek;
    } else {
      zelfstandigenaftrek = Math.min(RATES.zelfstandigenaftrek, winst);
    }
  }

  const winstNaAftrek = winst - zelfstandigenaftrek - startersaftrek;
  const mkbWinstvrijstelling = pos(winstNaAftrek) * RATES.mkbWinstvrijstelling;
  const belastbaar = pos(winstNaAftrek - mkbWinstvrijstelling);

  const belastingVoorKorting = box1Tax(belastbaar);
  const algemeen = algemeneHeffingskorting(belastbaar);
  const arbeid = arbeidskorting(belastbaar);
  const kortingen = Math.min(belastingVoorKorting, algemeen + arbeid);
  const inkomstenbelasting = belastingVoorKorting - kortingen;
  const zvw = zvwContribution(belastbaar);

  const totaalBelasting = inkomstenbelasting + zvw;
  const netto = winst - totaalBelasting;

  return {
    omzet: revenue,
    kosten: costs,
    winst,
    zelfstandigenaftrek,
    startersaftrek,
    winstNaAftrek,
    mkbWinstvrijstelling,
    belastbaar,
    belastingVoorKorting,
    algemeneHeffingskorting: algemeen,
    arbeidskorting: arbeid,
    kortingen,
    inkomstenbelasting,
    zvw,
    totaalBelasting,
    netto,
    nettoPerMaand: netto / 12,
    opzijZettenPerMaand: totaalBelasting / 12,
    effectiefPercentage: winst > 0 ? totaalBelasting / winst : 0,
  };
}

/** Voordeel van ondernemersaftrek en mkb-winstvrijstelling; de Belastingdienst rekent hiervoor met 37,56% in 2026. */
export function aftrekVoordeel(opts) {
  const withDeductions = netIncome({ ...opts, urencriterium: opts.urencriterium ?? true });
  const withoutZa = netIncome({ ...opts, urencriterium: false, starter: false });
  const rate = RATES.box1.bracket2Rate;
  const ondernemersaftrek = withDeductions.zelfstandigenaftrek + withDeductions.startersaftrek;
  return {
    ondernemersaftrek,
    mkbWinstvrijstelling: withDeductions.mkbWinstvrijstelling,
    voordeelOndernemersaftrek: ondernemersaftrek * rate,
    voordeelMkb: withDeductions.mkbWinstvrijstelling * rate,
    voordeelTotaal: (ondernemersaftrek + withDeductions.mkbWinstvrijstelling) * rate,
    nettoVerschilOndernemersaftrek: withDeductions.netto - withoutZa.netto,
    result: withDeductions,
  };
}

/** Urencriterium: minimaal 1.225 uur per kalenderjaar, ook bij starten of stoppen halverwege het jaar. */
export function urencriteriumCheck(hoursPerWeek, weeksWorked) {
  const total = pos(hoursPerWeek) * pos(weeksWorked);
  const required = RATES.urencriterium;
  return {
    total,
    required,
    ok: total >= required,
    missing: Math.max(0, required - total),
    perWeekNeeded: weeksWorked > 0 ? required / weeksWorked : Infinity,
  };
}

export function btwFromExcl(excl, rate) {
  const e = num(excl);
  const btw = e * rate;
  return { excl: e, btw, incl: e + btw };
}

export function btwFromIncl(incl, rate) {
  const i = num(incl);
  const excl = i / (1 + rate);
  return { excl, btw: i - excl, incl: i };
}

/** Btw-aangifte: ontvangen btw min voorbelasting. Positief = afdragen, negatief = terugvragen. */
export function btwAangifte({ ontvangenBtw, voorbelasting }) {
  const saldo = pos(ontvangenBtw) - pos(voorbelasting);
  return { saldo, afdragen: saldo >= 0, bedrag: Math.abs(saldo) };
}

/** Kleineondernemersregeling: omzet niet meer dan € 20.000 per kalenderjaar. */
export function korCheck({ omzet, voorbelasting = 0, rate = RATES.btw.high }) {
  const o = pos(omzet);
  const limit = RATES.kor.omzetLimit;
  return {
    omzet: o,
    limit,
    eligible: o <= limit,
    ruimte: limit - o,
    teVeel: Math.max(0, o - limit),
    // Zakelijke klanten trekken btw toch af; met KOR kun je zelf je voorbelasting niet terugvragen.
    nadeelZakelijk: pos(voorbelasting),
    // Houd je dezelfde totaalprijs aan bij particulieren, dan houd je met KOR de btw zelf.
    voordeelParticulier: o * rate - pos(voorbelasting),
  };
}

/** Omzet (excl. btw) die nodig is voor een gewenst netto jaarbedrag; netto is monotoon stijgend in omzet. */
export function requiredRevenue({ nettoJaar, kosten = 0, urencriterium = true, starter = false }) {
  const target = pos(nettoJaar);
  let lo = pos(kosten);
  let hi = Math.max(lo + target * 3 + 1000, 1000);
  while (netIncome({ omzet: hi, kosten, urencriterium, starter }).netto < target) hi *= 2;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (netIncome({ omzet: mid, kosten, urencriterium, starter }).netto < target) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** Uurtarief: gewenst netto per maand + reserveringen + kosten, gedeeld door declarabele uren. */
export function hourlyRate({
  nettoPerMaand,
  reserveringenPerMaand = 0,
  kostenPerJaar = 0,
  urenPerWeek,
  wekenPerJaar,
  urencriterium = true,
  starter = false,
  btwRate = RATES.btw.high,
}) {
  const hours = pos(urenPerWeek) * pos(wekenPerJaar);
  const nettoJaar = (pos(nettoPerMaand) + pos(reserveringenPerMaand)) * 12;
  const omzet = requiredRevenue({ nettoJaar, kosten: kostenPerJaar, urencriterium, starter });
  const calc = netIncome({ omzet, kosten: kostenPerJaar, urencriterium, starter });
  const rate = hours > 0 ? omzet / hours : Infinity;
  return {
    hours,
    nettoJaar,
    omzet,
    omzetPerMaand: omzet / 12,
    tariefExcl: rate,
    tariefIncl: rate * (1 + btwRate),
    belastingJaar: calc.totaalBelasting,
    calc,
  };
}
