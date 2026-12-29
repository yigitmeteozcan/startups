const test = require('node:test');
const assert = require('node:assert/strict');
const { lines, fromRounds, withTurkishRounds, tied } = require('../src/sources/turkey-raised');

const round = (o) => ({ date: '2026-05-10', company: 'Kule', country: 'Turkey', city: 'Izmir', sectors: ['Fintech'], stage: 'Seed', amountEur: 1e6, investors: ['A Fund'], about: 'Payments for small shops.', website: 'https://kule.com', url: 'https://news.example/kule', source: 'x', ...o });

test('Turkish startups that raised: one record each, under the name they use now', () => {
  const list = fromRounds([round(), round({ date: '2024-02-01', url: 'u2', founded: 2021 }), round({ company: 'Deniz (formerly Liman)', website: 'https://deniz.io', about: '', exit: { by: 'Big Co' } }), round({ company: 'Bos', website: null, about: '' }), round({ company: 'Fev Up Brands', website: 'https://fev.example' })]);
  assert.deepEqual(list.map((c) => c.name), ['Kule', 'Deniz'], 'nothing without a website and a text, nor a company that is no startup');
  const [kule, deniz] = list;
  assert.deepEqual([kule.source, String(kule.year), kule.founded, kule.location], ['turkeyraised', '2024', 2021, 'Izmir, Turkey']);
  assert.deepEqual([deniz.status, deniz.acquirer, deniz.formerNames], ['acquired', 'Big Co', ['Liman']]);
});

test('Turkish startups that were sold or began in a founder mafia are there too, banks and agencies are not', () => {
  const people = [{ name: 'Ada Kaya', startup: 'Kule', country: 'Turkey' }, { name: 'Can Er', startup: 'Bulut', what: 'Weather for farmers', year: 2022, country: 'Turkey', status: 'Acquired', by: { url: 'p' } }, { name: 'X', startup: 'Far', what: 'y', country: 'Germany' }, { name: 'Z', startup: 'Thin', what: 'y', country: 'Turkey', thin: true }];
  const exits = [{ company: 'Yol', by: 'Big Co', date: '2015-05-05', about: 'Maps.', url: 'new' }, { company: 'Yol', by: 'First Co', date: '2011-05-05', about: 'Maps.', url: 'old' }, { company: 'KULE', by: 'Big Co', date: '2026-01-01' }, { company: 'T-Bank', by: 'Papara', date: '2024-01-01', about: 'A bank.' }];
  const list = fromRounds(lines({ rounds: [round()], exits, people }), people);
  assert.deepEqual(list.map((c) => c.name), ['Kule', 'Yol', 'Bulut', 'Papara']);
  const [kule, yol, bulut] = list;
  assert.deepEqual(kule.founders.map((f) => f.name), ['Ada Kaya']);
  assert.deepEqual([yol.year, yol.status, yol.acquirer, yol.acquiredYear, yol.acquiredSource], ['', 'acquired', 'Big Co', 2015, 'new'], 'the year of a sale is not the year it began');
  assert.deepEqual([bulut.founded, bulut.status, bulut.acquirer], [2022, 'acquired', undefined]);
});

test('founders go by name only where the website does not say it is another startup', () => {
  const people = [{ name: 'Ada Kaya', startup: 'Kule', country: 'Turkey', website: 'https://kule.games' }, { name: 'Can Er', startup: 'Kule', country: 'Turkey', website: 'https://www.kule.com' }];
  assert.deepEqual(fromRounds([round()], people)[0].founders.map((f) => f.name), ['Can Er']);
});

test('Turkish startups that raised: rounds go on the right startup only, and get its id', () => {
  const c = (o) => ({ id: 'x-kule', source: 'x', name: 'Kule', country: 'Turkey', website: 'https://www.kule.com/', ...o });
  const list = [c(), c({ id: 'y-kule', website: 'https://kule.dev' }), c({ id: 'z-kule', country: 'Germany' }), c({ id: 'w-kule', website: '' }), c({ id: 'turkeyraised-kule', source: 'turkeyraised' })];
  withTurkishRounds(list, [round(), round({ date: '2026-06-01', url: 'again' })]);
  assert.deepEqual(list.map((x) => (x.rounds || []).length), [1, 0, 0, 1, 1], 'another website or country is another startup, and the same round told twice is one');
  const [t, other] = tied([round(), round({ url: 'else' })], [list[4], list[0]]);
  assert.deepEqual([t.portfolio, other.portfolio], [['x-kule', 'turkeyraised-kule'], undefined], 'the accelerator\'s record first');
});
