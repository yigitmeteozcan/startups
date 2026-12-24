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

test('a sector only stands when its move does not hang on one accelerator', () => {
  const make = (source, year, ai, all, tag) => Array.from({ length: all }, (_, i) => ({ source, year, name: `${source} ${year} ${i}`, country: 'France', tags: [i < ai ? 'AI' : 'Logistics', ...(tag && i < tag ? ['Fintech'] : [])] }));
  const five = ['yc', 'antler', 'ef', 'techstars', '500'];
  const companies = five.flatMap((s) => [...make(s, 2026, 30, 40, s === 'yc' ? 30 : 0), ...make(s, 2021, 10, 40)]); // AI up everywhere, fintech only at one
  const k = trends({ companies, now }).cohorts.steady.stands;
  const ai = k.sectors.find((x) => x.id === 'ai');
  assert.deepEqual([ai.now, ai.before, ai.low, ai.high], [75, 25, 50, 50]);
  assert.ok(!k.sectors.some((x) => x.id === 'fintech'), 'one accelerator made it');
  assert.deepEqual([k.startups, k.biggest], [[200, 200], { source: k.biggest.source, share: 20 }]);
  assert.equal(trends({ companies: companies.filter((c) => c.source !== 'yc'), now }).cohorts.steady.stands, null, 'four are too few to tell');
});

test('a year that has only begun is not the newest one', () => {
  const companies = [...Array.from({ length: 100 }, () => c(2026, ['AI'])), ...Array.from({ length: 100 }, () => c(2021, ['AI'])), ...Array.from({ length: 30 }, () => c(2027, ['AI']))].map((x, i) => ({ ...x, name: `S${i}` }));
  assert.deepEqual(trends({ companies, now: new Date('2027-01-20T09:00:00Z') }).cohorts.steady.years, [2026, 2021]);
});

test('europe: the money without the ten biggest rounds of each year', () => {
  const rounds = [...Array.from({ length: 12 }, (_, i) => r('2026-06-01', (i + 1) * 1e6, { company: `A${i}` })), ...Array.from({ length: 11 }, (_, i) => r('2025-06-01', 5e6, { company: `B${i}` }))];
  assert.deepEqual(trends({ rounds, now }).europe.countries.all.withoutTop10, [3e6, 5e6]);
});

test('europe: a news site that drops out of the list is not a fall', () => {
  const some = (n, year, reportedBy, amountEur = 1e6) => Array.from({ length: n }, (_, i) => r(`${year}-0${1 + (i % 9)}-1${i % 9}`, amountEur, { company: `${reportedBy}${year}${i}`, reportedBy }));
  const rounds = [...some(40, 2025, 'gone.com'), ...some(60, 2025, 'here.com'), ...some(66, 2026, 'here.com')];
  const { change } = trends({ rounds, now }).europe.countries.all;
  assert.deepEqual(change.rounds, [-34, -100, 10, 'gone.com']);
  const up = trends({ rounds: [...some(50, 2025, 'a.com'), ...some(50, 2025, 'b.com'), ...some(60, 2026, 'a.com'), ...some(70, 2026, 'b.com')], now }).europe.countries.all.change;
  assert.deepEqual(up.rounds, [30, 20, 40, 'b.com']);
  assert.equal(up.eur[0], 30);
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
