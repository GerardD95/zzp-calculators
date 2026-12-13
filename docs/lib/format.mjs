const nf0 = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** € 1.234 (hele euro's) of € 1.234,56 met decimals=2. Minteken als "−". */
export function eur(value, decimals = 0) {
  if (!Number.isFinite(value)) return '€ –';
  const v = decimals === 0 ? Math.round(value) : Math.round(value * 100) / 100;
  const body = (decimals === 0 ? nf0 : nf2).format(Math.abs(v));
  return `${v < 0 ? '−' : ''}€\u00a0${body}`;
}

export function pct(value, decimals = 1) {
  if (!Number.isFinite(value)) return '–';
  return `${(value * 100).toFixed(decimals).replace('.', ',')}%`;
}

/** Leest "1.234,56", "1234,56", "1234.56", "€ 1.234" en "1 234". Geeft NaN bij onzin, 0 bij leeg. */
export function parseAmount(text) {
  if (text == null) return NaN;
  let s = String(text).replace(/[€\s\u00a0]/g, '').replace(/^−/, '-');
  if (s === '') return 0;
  if (!/^-?[\d.,]+$/.test(s)) return NaN;
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > -1) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (lastDot > -1) {
    // "1.234" of "1.234.567" = duizendtal; "12.5" = decimaal
    const parts = s.split('.');
    const looksThousands = parts.length > 2 || (parts.length === 2 && parts[1].length === 3);
    s = looksThousands ? s.replace(/\./g, '') : s;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}
