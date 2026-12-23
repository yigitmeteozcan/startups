const test = require('node:test');
const assert = require('node:assert');
const { benchmarks } = require('../src/benchmarks');
const B = require('../docs/bench');

const now = new Date('2026-12-23T09:00:00Z');
let id = 0;
const r = (date, amountEur, more = {}) => ({ id: `r${++id}`, date, amountEur, company: `C${id}`, companyId: `c${id}`, country: 'Germany', stage: 'Seed', sectors: ['Fintech'], ...more });
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));

test('a deal is placed among the rounds like it, and the net is cast wider when there are too few', () => {
  const d = benchmarks({ now, rounds: [
    ...many(39, (i) => r('2026-06-01', (i + 1) * 1e6)), ...many(20, () => r('2025-06-01', 2e6)), ...many(40, () => r('2026-05-01', 5e6, { country: 'Turkey', sectors: ['Gaming'] })),
    r('2026-06-01', 9e9, { stage: 'Debt' }), r('2026-06-02', null), r('2027-01-01', 1e6), r('2024-01-01', 1e6),
  ] });
  const f = B.like(d, { stage: 'Seed', sector: 'Fintech', country: 'Germany' });
  assert.deepEqual([f.count, f.low, f.mid, f.high, f.before, f.dropped], [39, 10.5e6, 20e6, 29.5e6, 2e6, []], 'no loan, no unknown amount, no future, nothing older than two years');
  assert.equal(B.standing(f.list, 20e6), 50);
  assert.deepEqual([1, 15, 50, 80, 95].map(B.verdict), ['very small', 'on the small side', 'normal', 'on the large side', 'very large']);
  const t = B.like(d, { stage: 'Seed', sector: 'Fintech', country: 'Turkey' });
  assert.deepEqual([t.asked, t.count, t.dropped, t.mid], [0, 40, ['sector'], 5e6], 'the country says more than the sector');
  assert.equal(B.like(d, { stage: 'Series C', sector: '', country: '' }), null);
});

test('who raises again: every startup of the year had two years to do it, and one round told twice is one', () => {
  const past = many(20, (i) => r('2021-03-01', 1e6, { companyId: `s${i}`, company: `S${i}` }));
  const later = [r('2021-04-01', 1e6, { companyId: 's0', stage: '' }), r('2022-06-01', 5e6, { companyId: 's1', stage: 'Series A' }), r('2022-06-01', 5e6, { companyId: 's2', stage: '' }), r('2023-09-01', 5e6, { companyId: 's3', stage: 'Series A' })];
  const d = benchmarks({ now, past, rounds: [...later, ...many(20, () => r('2025-01-10', 1e6))] });
  assert.deepEqual(d.next, [{ stage: 'Seed', year: 2021, startups: 20, again24: 10, next24: 5, next36: 10 }], '2025 is too young to tell');
});

test('data/benchmarks.json: enough rounds behind every number, and in line with published reports', () => {
  const d = require('../data/benchmarks.json');
  assert.ok(d.rows.length > 4000 && d.rounds > 40000);
  for (const [stage, rows] of Object.entries(d.years)) for (const [y, n, low, mid, high] of rows) assert.ok(n >= 20 && low <= mid && mid <= high, `${stage} ${y}`);
  assert.ok(d.reports.length >= 4);
  for (const x of d.reports) {
    assert.match(x.url, /^https:\/\/[^/]+\/.{8}/);
    if (x.theirs) assert.ok(x.ours > x.theirs * 0.6 && x.ours < x.theirs * 1.5, `${x.what}: ${x.ours} against ${x.theirs}`);
  }
});
