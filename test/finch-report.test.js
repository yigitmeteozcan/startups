const test = require('node:test');
const assert = require('node:assert');
const { FINCH, RANGE, SEARCHES, JOBS, MODELS, TOOLS, run, average, numbers, html } = require('../src/finch-report');

const n = numbers();

test('the report works its costs out from the prices and the work', () => {
  assert.equal(FINCH.toFixed(3), '0.235');
  assert.deepEqual(n.rows.map((r) => [r.name, r.usd.toFixed(2)]), [['n8n + Sol', '1.42'], ['Zapier + Sol', '1.53'], ['n8n + Opus', '2.47'], ['Zapier + Opus', '2.58'], ['n8n + Astra', '4.56'], ['Zapier + Astra', '4.67']]);
  // By hand, without searches: 10,000 tokens read, 2,000 written.
  assert.equal(run(MODELS[0], JOBS[3], { searches: 0 }).usd.toFixed(4), (0.01 * 2.5 + 0.002 * 10).toFixed(4));
  // One search: the rules are read again, the result and what was written about it are new.
  const one = run(MODELS[0], JOBS[3], { searches: 1 });
  assert.equal(one.first.toFixed(6), ((10 + 3 + 0.75) * 2.5 / 1000).toFixed(6));
  assert.equal(one.again.toFixed(6), (10 * 0.1 / 1000).toFixed(6));
  // No request is long enough for the higher prices that OpenAI asks above 272,000 tokens.
  assert.ok(10 + JOBS[0].doc + SEARCHES * 3.75 < 272);
});

test('what it claims is what the numbers say, and it says where Finch costs more', () => {
  assert.equal(n.wins, n.all.length);
  assert.ok(Math.min(...n.all) > RANGE[1]);
  for (const t of ['together', 'cheap', 'small', 'allThree', 'plain']) assert.ok(n.tuned[t].usd > FINCH, t);
  assert.ok(average(TOOLS[0], MODELS[0], { searches: n.even - 1 }) < FINCH);
  assert.ok(average(TOOLS[0], MODELS[0], { searches: n.even }) >= FINCH);
  const page = html({ sans: 'a.woff2', mono: 'b.woff2' });
  assert.match(page, /24 of 24/);
  assert.match(page, new RegExp(`With fewer than ${n.even} searches n8n \\+ Sol costs less than Finch`));
  assert.match(page, /It is not a subscription price/);
  assert.match(page, /Quality was not compared/);
  assert.doesNotMatch(page, /undefined|NaN|\[object/);
});

test('the demo quotes the same numbers', () => {
  const demo = require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'demo.js'), 'utf8');
  assert.ok(demo.includes(`with ${SEARCHES} web searches, costs $${FINCH.toFixed(3)} with Finch`));
  assert.ok(demo.includes(`${n.low.times.toFixed(1)} to ${n.top.times.toFixed(1)} times as much`));
});
