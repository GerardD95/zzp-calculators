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

for (const form of document.querySelectorAll('form[data-calc]')) {
  const out = document.getElementById(form.dataset.out);
  const name = form.dataset.calc;
  const update = () => { out.innerHTML = renderResult(name, raw(form)); };
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('focusout', (e) => {
    const el = e.target;
    if (el.matches && el.matches('input[type="text"]')) {
      const n = parseAmount(el.value);
      if (Number.isFinite(n)) el.value = n.toLocaleString('nl-NL', { maximumFractionDigits: 2 });
    }
  });
  update();
}
