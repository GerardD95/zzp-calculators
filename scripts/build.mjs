import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALCS, renderFields, renderResult } from '../src/lib/render.mjs';
import { VERIFIED_ON, VERIFIED_ON_NL, YEAR } from '../src/lib/rates2026.mjs';
import { CALC_PAGES, GUIDES, SOURCE_LIST } from '../src/content.mjs';
import { SOURCES } from '../src/lib/rates2026.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs');
// Canonical basis; bij verhuizen naar Cloudflare Pages: SITE_URL=https://jouwdomein.nl/ npm run build
const BASE = (process.env.SITE_URL || 'https://gerardd95.github.io/zzp-calculators/').replace(/\/?$/, '/');
const INDEXNOW_KEY = 'c3b1f6a47e9d4a2f8e5b0d7c1a96f3e8';
const REPO = 'https://github.com/GerardD95/zzp-calculators';
// Betaalde Jaarplanner: alleen zichtbaar als config/payment.json enabled=true en een https-checkout-URL heeft.
const PAY = JSON.parse(readFileSync(join(ROOT, 'config/payment.json'), 'utf8'));
const PLAN_ON = Boolean(PAY.enabled && /^https:\/\//.test(PAY.checkoutUrl || ''));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const NAV = CALC_PAGES.map((p) => ({ href: p.slug ? `${p.slug}/` : '', label: p.nav, slug: p.slug }));

function layout({ depth, path, title, desc, body, ld = [], current = null, robots = true }) {
  const up = '../'.repeat(depth);
  const canonical = BASE + path;
  const nav = NAV.map((n) => `<li><a href="${up}${n.href}"${current === n.slug ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('');
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
${robots ? '' : '<meta name="robots" content="noindex">\n'}<meta name="theme-color" content="#f6f1e6">
<meta property="og:type" content="website"><meta property="og:locale" content="nl_NL">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/style.css">
${ld.map(json).join('\n')}
</head>
<body>
<a class="skip" href="#main">Naar de inhoud</a>
<header class="site"><div class="wrap">
<a class="brand" href="${up}"><img src="${up}assets/favicon.svg" width="30" height="30" alt="">ZZP Rekenhulp <small>${YEAR}</small></a>
<nav class="main" aria-label="Rekenhulpen"><ul>${nav}</ul></nav>
</div></header>
<main id="main"><div class="wrap">
${body}
</div></main>
<footer class="site"><div class="wrap">
<p><strong>ZZP Rekenhulp</strong>: gratis rekenhulpen voor zelfstandigen in Nederland. Geen account, geen advertenties, geen cookies. Alleen een anonieme bezoekersteller zonder cookies of persoonsgegevens. Wat je invult blijft in je browser.</p>
<ul>${NAV.map((n) => `<li><a href="${up}${n.href}">${esc(n.label)}</a></li>`).join('')}<li><a href="${up}bronnen/">Bronnen en methode</a></li><li><a href="${REPO}">Broncode</a></li></ul>
<p>Onafhankelijk gemaakt door een kleine maker, geen boekhouder en geen onderdeel van de Belastingdienst. Fout gezien? <a href="${REPO}/issues/new?title=Fout%20gemeld&amp;body=Pagina%3A%20">Meld het</a>.</p>
<p>Alle regels van ${YEAR}, gecontroleerd op ${VERIFIED_ON_NL} bij de Belastingdienst. Dit is een indicatie en geen belastingadvies; geen officiële dienst van de Belastingdienst. Twijfel je? Vraag je boekhouder of kijk op <a href="https://www.belastingdienst.nl/">belastingdienst.nl</a>.</p>
</div></footer>
<script src="${up}assets/count.js" data-key="zzp-calculators" defer></script>
</body>
</html>
`;
}

const crumbs = (items, up) => `<nav class="crumbs" aria-label="Kruimelpad">${items.map(([l, h], i) => (i < items.length - 1 ? `<a href="${up}${h}">${esc(l)}</a> › ` : esc(l))).join('')}</nav>`;
const crumbLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([l, h], i) => ({ '@type': 'ListItem', position: i + 1, name: l, item: BASE + h })),
});
const faqLd = (faq) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'nl',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});
const faqHtml = (faq) => `<section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">Veelgestelde vragen</h2>${faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;

function toolBlock(calc, up) {
  const id = `out-${calc}`;
  const label = STICKY[calc];
  return `<div class="tool two">
<form class="card" data-calc="${calc}" data-out="${id}" data-label="${label}" autocomplete="off" aria-label="Invoer"><div class="fields">${renderFields(calc, calc, up)}</div></form>
<div class="result-col"><section class="receipt" id="${id}" aria-live="polite" aria-label="Resultaat">${renderResult(calc)}</section>
<p class="actions"><button type="button" class="linkbtn" data-copy>Kopieer link met deze invoer</button> <button type="button" class="linkbtn" data-print>Print of bewaar als PDF</button></p></div>
<a class="sticky-result" href="#${id}" hidden><span data-sticky-label>${label}</span> <strong data-sticky-value></strong> <span aria-hidden="true">↓</span></a>
</div>`;
}

// Per rekenhulp de vraag waar de Jaarplanner het antwoord op is.
const PLAN_HOOK = {
  net: 'Dit was één schatting. Wil je het hele jaar bijhouden?',
  btw: 'Elk kwartaal weten wat je aan btw afdraagt?',
  kor: 'Twijfel je over de KOR? Met de KOR-schakelaar zie je wat het per kwartaal scheelt.',
  aftrek: 'Wil je per maand weten wat je opzij zet?',
  tarief: 'Je uurtarief uitrekenen met je echte uren, vakantie en kosten?',
};
const planCta = (calc) => (PLAN_ON ? `<aside class="plan-cta" aria-labelledby="plan-h-${calc}">
<p class="kicker">${esc(PLAN_HOOK[calc] || PLAN_HOOK.net)}</p>
<h2 id="plan-h-${calc}">ZZP Jaarplanner 2027 <span class="price">${esc(PAY.price)}</span></h2>
<p>Eén spreadsheet voor je hele jaar: je minimale uurtarief, omzet en uren per maand, kosten met btw eruit, je btw per kwartaal met de uiterste datum en hoeveel je elke maand opzij zet voor inkomstenbelasting en Zvw. Tarieven 2027, en 2026 voor je aangifte, elk tarief met een link naar de Belastingdienst.</p>
<p><a class="btn" href="${esc(PAY.checkoutUrl)}" rel="noopener">Bekijk de Jaarplanner (${esc(PAY.price)})</a></p>
<p class="hint">Excel, werkt ook in Google Sheets en LibreOffice. Eenmalig, geen abonnement. Verkocht door de maker van ZZP Rekenhulp, via Gumroad; het eindbedrag inclusief eventuele btw zie je voordat je betaalt. Een schatting voor je planning, geen belastingadvies. De rekenhulpen op deze site blijven gratis.</p>
</aside>` : '');

const STICKY = { net: 'Netto', btw: 'Btw', 'btw-aangifte': 'Btw-aangifte', kor: 'KOR', aftrek: 'Voordeel', tarief: 'Uurtarief' };
const pages = [];
const add = (path, html) => pages.push([path, html]);

/* Rekenhulp-pagina's */
for (const p of CALC_PAGES) {
  const depth = p.slug ? 1 : 0;
  const up = '../'.repeat(depth);
  const path = p.slug ? `${p.slug}/` : '';
  const guide = GUIDES.find((g) => g.slug === p.guide);
  const home = !p.slug;
  const second = p.calc2 ? `<h2>Btw-aangifte: afdragen of terugvragen?</h2>${toolBlock(p.calc2, up)}` : '';
  const body = `${home ? '' : crumbs([['Home', ''], [p.nav, path]], up)}
<p class="eyebrow">Regels ${YEAR} · gecontroleerd op ${VERIFIED_ON_NL}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
${home ? '<ul class="trust"><li>Gratis, zonder account</li><li>Rekent in je browser</li><li>Cijfers volgens de Belastingdienst</li></ul>' : ''}
${toolBlock(p.calc, up)}
${second}
${planCta(p.calc)}
<p class="source">Cijfers: Belastingdienst, regels ${YEAR}, gecontroleerd op ${VERIFIED_ON_NL}. <a href="${up}bronnen/">Alle bronnen en de rekenmethode</a>.</p>
<noscript><div class="card">Zet JavaScript aan om de invoer aan te passen. Het voorbeeld hierboven toont een standaardberekening.</div></noscript>
<p class="more">Wil je weten hoe dit werkt? <a href="${up}gids/${guide.slug}/">Lees de uitleg: ${esc(guide.calcName)}</a></p>
${home ? `<h2>Meer rekenhulpen</h2><div class="grid">${CALC_PAGES.filter((x) => x.slug).map((x) => `<a class="tile" href="${x.slug}/"><strong>${esc(x.nav === 'Aftrek & MKB' ? 'Zelfstandigenaftrek en MKB' : x.nav === 'KOR' ? 'KOR-check' : x.nav === 'Btw' ? 'Btw berekenen' : 'Uurtarief')}</strong><span>${esc(x.lead)}</span></a>`).join('')}</div>` : ''}
${faqHtml(p.faq)}
<script type="module" src="${up}assets/app.js"></script>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: p.h1, url: BASE + path, inLanguage: 'nl', applicationCategory: 'FinanceApplication', operatingSystem: 'Any', browserRequirements: 'JavaScript', description: p.desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, dateModified: VERIFIED_ON },
    faqLd(p.faq),
    ...(home ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ZZP Rekenhulp', url: BASE, inLanguage: 'nl' }] : [crumbLd([['Home', ''], [p.nav, path]])]),
  ];
  add(path || '', layout({ depth, path, title: p.title, desc: p.desc, body, ld, current: p.slug }));
}

/* Gidsen */
for (const g of GUIDES) {
  const path = `gids/${g.slug}/`;
  const calc = CALC_PAGES.find((c) => c.slug === g.calcSlug);
  const bc = [['Home', ''], ['Uitleg', 'gids/'], [g.h1, path]];
  const body = `${crumbs([['Home', ''], [g.h1, path]], '../../')}
<p class="eyebrow">Uitleg · regels ${YEAR} · gecontroleerd op ${VERIFIED_ON_NL}</p>
<h1>${esc(g.h1)}</h1>
<p class="next"><a class="btn" href="../../${g.calcSlug ? g.calcSlug + '/' : ''}">${esc(g.calcName)}: de rekenhulp</a></p>
<div class="prose">${g.body()}</div>
${planCta(calc.calc)}
${faqHtml(g.faq)}
<div class="next"><a class="btn" href="../../${g.calcSlug ? g.calcSlug + '/' : ''}">Direct uitrekenen: ${esc(calc.nav === 'Aftrek & MKB' ? 'aftrek en MKB' : calc.nav.toLowerCase())}</a><a class="btn alt" href="../../bronnen/">Alle bronnen</a></div>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: 'nl', dateModified: VERIFIED_ON, datePublished: VERIFIED_ON, mainEntityOfPage: BASE + path, author: { '@type': 'Person', name: 'GerardD95', url: 'https://github.com/GerardD95' }, publisher: { '@type': 'Organization', name: 'ZZP Rekenhulp', url: BASE } },
    faqLd(g.faq),
    crumbLd([['Home', ''], [g.h1, path]]),
  ];
  add(path, layout({ depth: 2, path, title: g.title, desc: g.desc, body, ld, current: g.calcSlug }));
}

/* Bronnen */
{
  const path = 'bronnen/';
  const body = `${crumbs([['Home', ''], ['Bronnen en methode', path]], '../')}
<h1>Bronnen en methode</h1>
<p class="lead">Elk getal op deze site komt van de Belastingdienst. Controle: ${VERIFIED_ON_NL}. Kon ik een getal niet vinden bij de bron, dan staat het hier niet.</p>
<div class="prose">
<table><thead><tr><th>Onderwerp</th><th>Waarde ${YEAR}</th></tr></thead><tbody>
${SOURCE_LIST.map(([t, k, v]) => `<tr><td><a href="${SOURCES[k].url}" rel="noopener">${esc(t)}</a></td><td>${esc(v)}</td></tr>`).join('')}
</tbody></table>
<h2>Zo rekenen we</h2>
<ol>
<li>Winst = omzet (zonder btw) − zakelijke kosten.</li>
<li>Zelfstandigenaftrek (en eventueel startersaftrek) gaan van de winst af, maximaal tot de winst. Daarna gaat de MKB-winstvrijstelling van de rest af.</li>
<li>Over de belastbare winst rekenen we box 1 (inkomstenbelasting + premies volksverzekeringen), minus algemene heffingskorting en arbeidskorting (niet lager dan nul).</li>
<li>Zvw-bijdrage over de belastbare winst, tot het maximumbijdrage-inkomen.</li>
<li>Netto = winst − inkomstenbelasting − Zvw.</li>
</ol>
<h2>Wat we niet meenemen</h2>
<ul>
<li>Pensioen, arbeidsongeschiktheidsverzekering (AOV), lijfrente en andere persoonlijke aftrekposten.</li>
<li>Hypotheekrente, toeslagen, fiscale partner, ondernemers met andere inkomsten (zoals loondienst).</li>
<li>Ondernemers die in ${YEAR} de AOW-leeftijd bereiken of al hebben: voor hen gelden andere tarieven en bedragen.</li>
<li>Voordelen zoals investeringsaftrek, kleinschaligheidsinvesteringsaftrek of de bijtelling van privégebruik.</li>
<li>Btw-uitzonderingen en vrijstellingen per branche.</li>
</ul>
<p>De arbeidskorting en algemene heffingskorting berekenen we over de belastbare winst. De uitkomst is bedoeld als indicatie en kan een paar honderd euro afwijken van je definitieve aanslag.</p>
<h2>Kwaliteit</h2>
<p>Alle berekeningen hebben unittests (<code>npm test</code>) in de <a href="${REPO}">openbare broncode</a>. Zie je een fout of een nieuw tarief? Meld het via <a href="${REPO}/issues">GitHub</a>.</p>
</div>`;
  add(path, layout({ depth: 1, path, title: 'Bronnen en methode: zo rekent de ZZP Rekenhulp', desc: `Alle bronnen van de Belastingdienst voor de getallen van ${YEAR} en een uitleg van de rekenmethode.`, body, ld: [crumbLd([['Home', ''], ['Bronnen en methode', path]])] }));
}

/* 404 */
add('404.html', layout({
  depth: 0, path: '404.html', title: 'Pagina niet gevonden', desc: 'Deze pagina bestaat niet.', robots: false,
  body: `<h1>Pagina niet gevonden</h1><p class="lead">Deze pagina bestaat niet of is verplaatst.</p><div class="next"><a class="btn" href="${BASE}">Naar de rekenhulp</a></div>`,
}).replace(/(href|src)="(\.\.\/)*assets\//g, `$1="${BASE}assets/`).replace(/href="(\.\.\/)*(?!https?:|#)([^"]*)"/g, (m, _a, p) => `href="${BASE}${p}"`));

/* Schrijven */
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [p, html] of pages) {
  const file = p.endsWith('.html') ? join(OUT, p) : join(OUT, p, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
cpSync(join(ROOT, 'src/assets'), join(OUT, 'assets'), { recursive: true });
cpSync(join(ROOT, 'src/lib'), join(OUT, 'lib'), { recursive: true });
writeFileSync(join(OUT, '.nojekyll'), '');

const urls = pages.filter(([p]) => p !== '404.html').map(([p]) => p);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${BASE}${u}</loc><lastmod>${VERIFIED_ON}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
writeFileSync(join(OUT, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
writeFileSync(join(ROOT, 'scripts/.urls.json'), JSON.stringify({ base: BASE, key: INDEXNOW_KEY, urls: urls.map((u) => BASE + u) }));
console.log(`gebouwd: ${pages.length} pagina's → docs/ (basis ${BASE})`);
