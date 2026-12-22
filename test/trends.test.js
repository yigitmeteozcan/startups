const test = require('node:test');
const assert = require('node:assert');
const { trends, median } = require('../src/trends');
const { oneEach } = require('../src/unique');

const now = new Date('2026-12-22T09:00:00Z');
const c = (year, tags, more = {}) => ({ source: 'yc', year, tags, country: 'United States', ...more });
const r = (date, amountEur, more = {}) => ({ date, amountEur, country: 'Germany', stage: 'Seed', ...more });

test('median of odd, even and empty lists', () => {
  assert.deepEqual([median([3, 1, 2]), median([4, 1, 2, 3]), median([])], [2, 3, null]);
});

test('cohorts: sectors are counted once per startup, against those with a known sector', () => {
  const companies = [c(2026, ['Artificial Intelligence', 'AI']), c(2026, ['Fintech']), c(2026, []), c(2021, ['AI'], { country: 'India' }), c('', ['AI']), c(2031, ['AI'])];
  const { cohorts } = trends({ companies, now });
  const i = cohorts.years.indexOf(2026);
  assert.equal(cohorts.years[cohorts.years.length - 1], 2026);
  const all = cohorts.sources.all;
  assert.deepEqual([all.startups[i], all.tagged[i], all.themes.ai[i], all.themes.fintech[i]], [3, 2, 1, 1]);
  assert.deepEqual([cohorts.now, cohorts.before], [[2024, 2026], [2019, 2021]]);
  assert.deepEqual(all.countries, { now: 3, before: 1, list: [['United States', 3, 0]] });
  assert.deepEqual(Object.keys(cohorts.sources), ['all'], 'an accelerator needs a few real cohorts to have a trend');
});

test('outcomes: every startup of a cohort is in exactly one group', () => {
  const list = [c(2015, [], { status: 'acquired', isExit: true }), c(2015, [], { status: 'public' }), c(2015, [], { status: 'inactive' }), c(2015, [], { status: 'active' }), c(2015, [], { source: 'antler' })];
  const { outcomes } = trends({ companies: list, now });
  assert.deepEqual([outcomes.years[0], outcomes.exited[0], outcomes.closed[0], outcomes.active[0]], [2015, 2, 1, 1]);
});

test('europe: the running month is counted but left out of every comparison', () => {
  const rounds = [
    ...[1, 2, 3, 4, 5].map((x) => r('2026-06-01', x * 1e6)),
    ...[1, 1, 2, 3, 3].map((x) => r('2025-06-01', x * 1e6)),
    ...Array.from({ length: 9 }, () => r('2026-12-05', 9e9)),
    r('2026-12-30', 1e6), r('2026-06-02', null), r('2024-01-15', 5e5, { country: 'France' }),
  ];
  const { europe } = trends({ rounds, now });
  assert.equal(europe.months.length, 36);
  assert.equal(europe.partial, '2026-12');
  const all = europe.countries.all;
  assert.deepEqual([all.rounds[35], all.rounds[29], all.eur[29]], [9, 6, 15e6]);
  assert.deepEqual(all.median, [3e6, 2e6]);
  assert.deepEqual(all.stages[1], ['Seed', 5, 3e6, 2e6]);
  assert.deepEqual(all.stages[2], ['Series A', 0, null, null], 'no median from too few rounds');
  assert.equal(trends({ now }).europe, null);
});

test('data/trends.json adds up with the dataset', () => {
  const t = require('../data/trends.json');
  const all = require('../data/all.json');
  const years = new Set(t.cohorts.years);
  assert.equal(t.cohorts.sources.all.startups.reduce((a, b) => a + b, 0), oneEach(all).filter((x) => years.has(Number(x.year))).length, 'each startup once, whatever number of accelerators it went through');
  const o = t.outcomes;
  assert.equal([o.exited, o.closed, o.active].flat().reduce((a, b) => a + b, 0), all.filter((x) => x.source === 'yc' && Number(x.year) && Number(x.year) <= Number(t.asOf.slice(0, 4))).length);
  assert.ok(t.europe.months.length >= 24);
  for (const [name, e] of Object.entries(t.europe.countries)) assert.equal(e.rounds.length, t.europe.months.length, name);
});
