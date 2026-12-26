const test = require('node:test');
const assert = require('node:assert');
const { numbers, html } = require('../src/finch-report');

const n = numbers();
const at = (name, read) => Math.round(n.rows.find((r) => r.name === name).cells.find((c) => c.read === read).usd);

test('the report works its prices out from the assumptions', () => {
  assert.equal(n.finch, 300);
  assert.equal(n.review, 480);
  assert.deepEqual([at('n8n + Sol', 'light'), at('n8n + Sol', 'standard'), at('Zapier + Astra', 'standard'), at('Zapier + Astra', 'deep')], [199, 439, 1746, 3186]);
});

test('it says where Finch costs more, and never claims more than the numbers', () => {
  assert.equal(n.wins, 17);
  assert.deepEqual(n.lost.map((c) => [c.name, c.read]), [['n8n + Sol', 'light']]);
  const page = html({ sans: 'a.woff2', mono: 'b.woff2' });
  assert.match(page, /17 of 18/);
  assert.match(page, /Where Finch costs more/);
  assert.match(page, /10\.6×/);
  assert.doesNotMatch(page, /undefined|NaN|\[object/);
});

test('the demo quotes the same numbers', () => {
  const demo = require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'demo.js'), 'utf8');
  assert.match(demo, new RegExp(`${n.wins} of ${n.all.length} price comparisons`));
  assert.match(demo, new RegExp(`${n.top.times.toFixed(1)} times as much`.replace('.', '\\.')));
  assert.match(demo, new RegExp(`\\$${((n.finch + n.review) / 1000).toFixed(2)}, analyst included`));
});
