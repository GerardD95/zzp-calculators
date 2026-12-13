import { renderResult } from '../lib/render.mjs';
import { parseAmount } from '../lib/format.mjs';

function raw(form) {
  const out = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') out[el.name] = el.checked;
    else if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; }
    else out[el.name] = el.value;
  }
  return out;
}

const params = new URLSearchParams(location.search);
const mobile = matchMedia('(max-width: 47.99rem)');

function prefill(form) {
  for (const el of form.elements) {
    if (!el.name || !params.has(el.name)) continue;
    const val = params.get(el.name);
    if (el.type === 'checkbox') el.checked = val === '1';
    else if (el.type === 'radio') el.checked = el.value === val;
    else el.value = val;
  }
}

function writeUrl(form) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(raw(form))) p.set(k, v === true ? '1' : v === false ? '0' : v);
  history.replaceState(null, '', `${location.pathname}?${p}`);
}

const firstForm = document.querySelector('form[data-calc]');

for (const form of document.querySelectorAll('form[data-calc]')) {
  const out = document.getElementById(form.dataset.out);
  const name = form.dataset.calc;
  const tool = form.closest('.tool');
  const sticky = tool.querySelector('.sticky-result');
  const first = form === firstForm;
  const update = () => {
    out.innerHTML = renderResult(name, raw(form));
    const big = out.querySelector('.big');
    if (big) sticky.querySelector('[data-sticky-value]').textContent = big.textContent;
    sticky.dataset.ready = big ? '1' : '';
    if (first) writeUrl(form);
  };
  // De vaste balk onderaan verschijnt op mobiel zodra het resultaat uit beeld is.
  let visible = false;
  const show = () => { sticky.hidden = !(mobile.matches && sticky.dataset.ready && !visible); };
  form.addEventListener('input', () => { update(); show(); });
  form.addEventListener('change', () => { update(); show(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('focusout', (e) => {
    const el = e.target;
    if (el.matches && el.matches('input[type="text"]')) {
      const n = parseAmount(el.value);
      if (Number.isFinite(n)) el.value = n.toLocaleString('nl-NL', { maximumFractionDigits: 2 });
    }
  });
  if (first && params.size) prefill(form);
  const opts = form.querySelector('details.opts');
  if (opts && [...opts.querySelectorAll('input')].some((i) => parseAmount(i.value) > 0)) opts.open = true;
  update();
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; show(); }).observe(out);
  mobile.addEventListener('change', show);
  show();

  const copy = tool.querySelector('[data-copy]');
  copy?.addEventListener('click', async () => {
    writeUrl(form);
    try { await navigator.clipboard.writeText(location.href); copy.textContent = 'Link gekopieerd'; } catch { copy.textContent = 'Kopieer de link uit de adresbalk'; }
  });
  tool.querySelector('[data-print]')?.addEventListener('click', () => print());
}
