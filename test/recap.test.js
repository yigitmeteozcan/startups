const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../docs/recap.js');
const { oneRoundEach } = require('../src/unique');

const NOW = Date.UTC(2026, 11, 23);
const euros = (n) => `€${Math.round(n / 1e5) / 10}M`;
const r = (company, amountEur, more = {}) => ({ company, amountEur, date: '2026-06-01', country: 'Turkey', sectors: ['Gaming'], stage: 'Seed', investors: [], ...more });

test('a market post counts equity rounds of startups, each once', () => {
  const list = [
    r('One', 5e6, { investors: ['APY', 'Arya'] }), r('Two', 2e6, { investors: ['APY'] }), r('Three', 0),
    r('One', 5.1e6, { date: '2026-06-10' }), // the same round, reported again
    r('Loan', 9e6, { stage: 'Debt' }), r('Grant', 9e6, { stage: 'Grant' }), r('InPost', 2.8e9, { stage: '' }),
    r('Old', 7e6, { date: '2025-06-01' }), r('Berlin', 7e6, { country: 'Germany' }),
  ];
  const c = R.count(list, { country: 'Turkey' }, NOW);
  assert.deepEqual([c.rounds, c.known, c.sum, c.median], [3, 2, 7e6, 2e6]);
  assert.deepEqual(c.biggest.map((x) => x.company), ['One', 'Two']);
  assert.deepEqual(c.investors, [['APY', 2]]);
  const said = R.post(c, euros);
  assert.match(said, /^Turkey in 2026: €7M raised in 3 startup rounds\./);
  assert.match(said, /Tech\.eu, CC BY 4\.0$/, 'the licence asks for the source');
  assert.doesNotMatch(said, /%|than last year|2025/, 'no comparison the records can\'t carry');
  assert.equal(R.count(list, { country: 'Turkey', period: 'last' }, NOW).sum, 7e6);
  assert.match(R.post(R.count([r('Quiet', 0)], {}, NOW), euros), /^Europe in 2026: 1 startup rounds?\./);
});

test('rounds reported twice are found like everywhere else in the data', () => {
  const rounds = require('../docs/rounds.js').open(require('../data/rounds.json'));
  assert.ok(Math.abs(R.once(rounds).length - oneRoundEach(rounds).length) <= 3);
});
