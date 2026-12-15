import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Het Jaarplanner-blok staat op de pagina's zodra config/payment.json aan staat (na `npm run build`).
test('Jaarplanner-link staat op de rekenhulp-pagina\'s als betaling aan staat', () => {
  const pay = JSON.parse(readFileSync('config/payment.json', 'utf8'));
  const html = readFileSync('docs/uurtarief-calculator/index.html', 'utf8');
  if (pay.enabled) {
    assert.match(pay.checkoutUrl, /^https:\/\//);
    assert.ok(html.includes(pay.checkoutUrl), 'checkout-URL ontbreekt');
    assert.ok(html.includes('class="plan-cta"'));
  } else {
    assert.ok(!html.includes('plan-cta'));
  }
});
