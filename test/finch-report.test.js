const test = require('node:test');
const assert = require('node:assert');
const { FINCH, JOBS, MODELS, run, numbers, html } = require('../src/finch-report');

const n = numbers();
const job = (id) => JOBS.find((j) => j.id === id);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('the report works its costs out from the prices and the work', () => {
  assert.equal(FINCH, 0.235);
  assert.deepEqual(n.rows.map((r) => [r.name, r.usd.toFixed(2)]), [['n8n + Sol', '1.34'], ['Zapier + Sol', '1.44'], ['n8n + Opus', '2.27'], ['Zapier + Opus', '2.38'], ['n8n + Astra', '4.15'], ['Zapier + Astra', '4.26']]);
  // By hand, without searches: 10,000 tokens of rules and 3,000 of email read, 1,000 written.
  near(run(MODELS[0], job('update')).usd, 0.013 * 2.5 + 0.001 * 10);
  // One search: the rules are read again, the result and what was written about it are new.
  const one = run(MODELS[0], job('scout'), { searches: 1 });
  near(one.first, (10 + 3 + 0.75) * 2.5 / 1000);
  near(one.again, 10 * 0.1 / 1000);
  // A list pays for one search and one record for each row.
  near(run(MODELS[0], job('excel')).search, 100 * 0.01);
  // No request is long enough for the higher prices that OpenAI asks above 272,000 tokens.
  for (const j of JOBS) assert.ok(10 + j.doc + j.searches * 3.75 < 272, j.name);
});

test('what it claims is what the numbers say, and it says where the gap closes', () => {
  assert.equal(JOBS.length, 10);
  assert.equal(n.wins, 6);
  assert.equal(n.heavy.length, 8);
  for (const t of ['together', 'cheap', 'small', 'allThree', 'plain']) assert.ok(n.tuned[t].usd > FINCH, t);
  assert.ok(n.light5 < FINCH);
  const page = html({ sans: 'a.woff2', mono: 'b.woff2' });
  assert.match(page, /6 of 6/);
  assert.equal((page.match(/<section/g) || []).length, 10);
  assert.ok(page.indexOf('Investment teams should spend their time making decisions') < page.indexOf('$0.235'));
  assert.match(page, /Where there is no gap/);
  assert.match(page, /It is not the price of a subscription/);
  assert.match(page, /Quality was not compared/);
  assert.match(page, /we did not run them/);
  assert.doesNotMatch(page, /undefined|NaN|\[object/);
});

test('the demo quotes the same numbers', () => {
  const demo = require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'demo.js'), 'utf8');
  assert.ok(demo.includes(`The average one costs $${FINCH.toFixed(3)} with Finch`));
  assert.ok(demo.includes(`${n.low.times.toFixed(1)} to ${n.top.times.toFixed(1)} times as much`));
});
