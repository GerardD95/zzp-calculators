// Alle getallen voor 2026. Bron en controledatum staan in SOURCES hieronder en op de pagina Bronnen.
// Een getal dat niet bij een officiële bron te verifiëren is, hoort hier niet.

export const YEAR = 2026;
export const VERIFIED_ON = '2026-12-13';
export const VERIFIED_ON_NL = '13 december 2026';

const BD = 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst';

export const RATES = {
  box1: {
    // Schijfgrenzen en tarieven (inclusief premie volksverzekeringen), AOW-leeftijd nog niet bereikt
    bracket1Max: 38883,
    bracket1Rate: 0.3575,
    bracket2Max: 78426,
    bracket2Rate: 0.3756,
    bracket3Rate: 0.495,
  },
  algemeneHeffingskorting: {
    max: 3115,
    phaseOutStart: 29736,
    phaseOutEnd: 78426,
    phaseOutRate: 0.06398,
  },
  arbeidskorting: {
    steps: [
      { upTo: 11965, base: 0, rate: 0.08324, from: 0 },
      { upTo: 25845, base: 996, rate: 0.31009, from: 11965 },
      { upTo: 45592, base: 5300, rate: 0.0195, from: 25845 },
      { upTo: 132920, base: 5685, rate: -0.0651, from: 45592 },
    ],
  },
  zelfstandigenaftrek: 1200,
  startersaftrek: 2123,
  mkbWinstvrijstelling: 0.127,
  urencriterium: 1225,
  zvw: { rate: 0.0485, maxIncome: 79409 },
  kor: { omzetLimit: 20000 },
  btw: { high: 0.21, low: 0.09, zero: 0 },
};

export const SOURCES = {
  box1: {
    label: 'Box 1: uitleg en tarieven (tarieven 2026)',
    url: `${BD}/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/boxen_en_tarieven/box_1`,
  },
  algemeneHeffingskorting: {
    label: 'Tabel algemene heffingskorting 2026',
    url: `${BD}/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/heffingskortingen/algemene_heffingskorting/tabel-algemene-heffingskorting-2026`,
  },
  arbeidskorting: {
    label: 'Tabel arbeidskorting 2026',
    url: `${BD}/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/heffingskortingen/arbeidskorting/tabel-arbeidskorting-2026`,
  },
  zelfstandigenaftrek: {
    label: 'Zelfstandigenaftrek 2026 en startersaftrek',
    url: `${BD}/zakelijk/winst/inkomstenbelasting/veranderingen-inkomstenbelasting-2026/ondernemersaftrek-2026/zelfstandigenaftrek-2026`,
  },
  mkb: {
    label: 'Mkb-winstvrijstelling (12,7% in 2026)',
    url: `${BD}/zakelijk/winst/inkomstenbelasting/inkomstenbelasting_voor_ondernemers/mkb_winstvrijstelling`,
  },
  ondernemersaftrek: {
    label: 'Ondernemersaftrek (voordeel berekend tegen 37,56%)',
    url: `${BD}/zakelijk/winst/inkomstenbelasting/inkomstenbelasting_voor_ondernemers/ondernemersaftrek/ondernemersaftrek`,
  },
  urencriterium: {
    label: 'Urencriterium (1.225 uur)',
    url: `${BD}/zakelijk/winst/inkomstenbelasting/inkomstenbelasting_voor_ondernemers/voorwaarden_urencriterium`,
  },
  zvw: {
    label: 'Percentages inkomensafhankelijke bijdrage Zvw vanaf 2026',
    url: `${BD}/prive/werk_en_inkomen/zorgverzekeringswet/veranderingen-bijdrage-zvw`,
  },
  kor: {
    label: 'Kleineondernemersregeling (KOR)',
    url: `${BD}/zakelijk/btw/hoe_werkt_de_btw/kleineondernemersregeling/kleineondernemersregeling`,
  },
  korGevolgen: {
    label: 'Wat betekent meedoen met de KOR?',
    url: `${BD}/zakelijk/btw/hoe_werkt_de_btw/kleineondernemersregeling/wat-betekent-meedoen-met-de-kleineondernemersregeling/wat-betekent-meedoen-met-de-kleineondernemersregeling`,
  },
  btw: {
    label: 'Btw: tarieven en vrijstellingen (21% en 9%)',
    url: `${BD}/zakelijk/btw/tarieven_en_vrijstellingen/`,
  },
};
