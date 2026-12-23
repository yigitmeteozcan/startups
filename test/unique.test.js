// Each startup and each round counts once, whoever else reports it.
const test = require('node:test');
const assert = require('node:assert');
const { once, countStartups, oneEach, oneRoundEach } = require('../src/unique');
const { finalizeCompanies } = require('../src/finalize');
const { filterStartups } = require('../integrations/push');

const c = (id, source, more = {}) => ({ id, source, name: 'Acme', year: 2020, website: 'https://acme.com', tags: [], description: '', country: '', founders: [], social: {}, ...more });

test('a startup in two portfolios has two records and counts once, in any order', () => {
  const list = [c('yc-acme', 'yc', { sameAs: ['500-acme'], tags: ['AI'], year: 2021 }), c('500-acme', '500', { sameAs: ['yc-acme'], tags: ['Fintech'], year: 2019, country: 'Chile' }), c('yc-other', 'yc')];
  assert.equal(countStartups(list), 2);
  assert.deepEqual(once(list).map((x) => x.id), ['yc-acme', 'yc-other']);
  assert.deepEqual(once([...list].reverse()).map((x) => x.id), ['yc-other', '500-acme']);
  assert.equal(once(list.slice(1, 2)).length, 1, 'alone it is there: nothing hides it');
  const [one] = oneEach(list);
  assert.deepEqual([one.year, one.country, one.tags.sort()], [2019, 'Chile', ['AI', 'Fintech']], 'the first accelerator, what everybody knows');
});

test('two reports of one round are one round; a second round is not', () => {
  const r = (date, amountEur, more = {}) => ({ company: 'Acme', date, amountEur, stage: 'Seed', ...more });
  assert.equal(oneRoundEach([r('2026-03-01', 1e6), r('2026-03-12', 1.05e6)]).length, 1);
  assert.deepEqual(oneRoundEach([r('2026-03-01', null), r('2026-03-12', 1e6)]).map((x) => x.amountEur), [1e6], 'the one that knows the amount stays');
  assert.equal(oneRoundEach([r('2026-03-01', 1e6), r('2026-03-12', 3e6)]).length, 2);
  assert.equal(oneRoundEach([r('2026-03-01', 1e6), r('2026-06-12', 1e6)]).length, 2);
  assert.equal(oneRoundEach([r('2026-03-01', 1e6), r('2026-03-02', 1e6, { stage: 'Series A' })]).length, 2);
  // Only one paper says the stage: the same sum, or an investor in both, makes it one round.
  assert.deepEqual(oneRoundEach([r('2026-03-01', 1e6, { stage: '' }), r('2026-03-05', 1e6, { stage: 'Seed' })]).map((x) => x.stage), ['Seed']);
  assert.equal(oneRoundEach([r('2026-03-01', null, { stage: '', investors: ['A', 'B'] }), r('2026-03-05', null, { stage: 'Seed', investors: ['B'] })]).length, 1);
  assert.equal(oneRoundEach([r('2026-03-01', null, { stage: '', investors: ['A'] }), r('2026-03-05', null, { stage: 'Seed', investors: ['B'] })]).length, 2);
  assert.equal(oneRoundEach([r('2026-03-01', 1e6, { stage: '' }), r('2026-03-05', 1e6, { stage: 'Debt' })]).length, 2, 'a loan beside a round');
  assert.equal(oneRoundEach([r('2026-03-13', 166e3, { stage: 'Grant', investors: ['InnoBooster'] }), r('2026-03-31', 163e3, { stage: 'Grant', investors: ['Venture Kick'] })]).length, 2, 'two prizes in one month');
  // One firm with two entries at the source; two firms with one name.
  assert.equal(oneRoundEach([r('2026-03-01', 3e6, { companyId: '1', investors: ['A'] }), r('2026-03-02', 3e6, { companyId: '2', investors: ['A'] })]).length, 1);
  assert.equal(oneRoundEach([r('2026-03-01', 3e6, { companyId: '1', investors: ['A'] }), r('2026-03-02', 3e6, { companyId: '2', investors: ['B'] })]).length, 2);
  assert.equal(oneRoundEach([r('2026-03-01', 1e6, { company: '' }), r('2026-03-02', 1e6, { company: '' })]).length, 2, 'without a name nobody knows');
});

test('the same website in two portfolios is the same startup, a shared page is not', () => {
  const out = finalizeCompanies([c('yc-acme', 'yc'), c('500-acme', '500'), c('yc-a', 'yc', { name: 'Alpha', website: 'https://fund.vc' }), c('yc-b', 'yc', { name: 'Beta', website: 'https://fund.vc' })]);
  assert.deepEqual(out[0].sameAs, ['500-acme']);
  assert.deepEqual(out[1].sameAs, ['yc-acme']);
  assert.ok(!out[2].sameAs && !out[3].sameAs);
});

test('nothing in the dataset points to a record that is not there, and it always works both ways', () => {
  const all = require('../data/all.json');
  const by = new Map(all.map((x) => [x.id, x]));
  for (const x of all) for (const id of x.sameAs || []) assert.ok(by.get(id) && by.get(id).sameAs.includes(x.id), `${x.id} -> ${id}`);
  assert.equal(require('../data/meta.json').startups, countStartups(all));
});

test('a pipeline gets one row per startup, and what somebody picked by hand', () => {
  const list = [c('yc-acme', 'yc', { sameAs: ['500-acme'] }), c('500-acme', '500', { sameAs: ['yc-acme'] })];
  assert.deepEqual(filterStartups(list, {}).map((x) => x.id), ['yc-acme']);
  assert.deepEqual(filterStartups(list, { source: '500' }).map((x) => x.id), ['500-acme']);
  assert.equal(filterStartups(list, { ids: 'yc-acme,500-acme' }).length, 2);
});
