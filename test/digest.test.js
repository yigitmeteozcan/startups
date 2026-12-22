const test = require('node:test');
const assert = require('node:assert');
const { digest, span } = require('../src/digest');

const now = new Date('2026-12-22T09:00:00Z');
const round = (id, x) => ({ id, company: `C${id}`, country: 'Germany', date: '2026-12-20', stage: 'Seed', amountEur: 1e6, investors: ['Alpha', 'existing shareholders'], sectors: [], url: `https://x.test/${id}`, ...x });

test('digest counts exactly the last seven days', () => {
  const d = digest({
    now,
    rounds: [round('1'), round('2', { amountEur: 5e6, date: '2026-12-16', accelerators: ['yc'] }), round('3', { amountEur: null, investors: ['ALPHA'] }), round('4', { date: '2026-12-15' }), round('5', { date: '2026-12-23' })],
    companies: [
      { id: 'a', name: 'A', country: 'United States', source: 'yc', newSince: '2026-12-22' },
      { id: 'b', name: 'B', country: 'Turkey', source: 'antler', newSince: '2026-12-15' },
      { id: 'd', name: 'Listed late', country: 'Turkey', source: 'antler', firstSeen: '2026-12-22' },
      { id: 'c', name: 'C', country: 'Turkey', source: 'antler' },
    ],
    events: [{ name: 'Call', deadline: '2027-01-05', url: 'https://x.test/call' }, { name: 'Far', deadline: '2027-06-01' }, { name: 'Gone', deadline: '2026-12-01' }],
  });
  assert.deepEqual([d.from, d.to, d.label], ['2026-12-16', '2026-12-22', '16–22 Dec 2026']);
  assert.deepEqual([d.rounds.count, d.rounds.raisedEur, d.rounds.undisclosed], [3, 6e6, 1]);
  assert.deepEqual(d.rounds.top.map((r) => r.company), ['C2', 'C1']);
  assert.deepEqual(d.rounds.accelerated.map((r) => r.company), ['C2']);
  assert.deepEqual(d.rounds.investors, [['Alpha', 3]], 'one investor, however it is spelled');
  assert.deepEqual([d.startups.count, d.startups.list[0].id], [1, 'a']);
  assert.deepEqual(d.deadlines.map((e) => e.name), ['Call']);
  assert.match(d.post, /^This week in startups, 16–22 Dec 2026\n\n3 funding rounds in Europe, €6M disclosed/);
  assert.match(d.post, /1 startup new in accelerator portfolios: 1 from the United States/);
  assert.match(d.post, /Tech\.eu/);
});

test('a quiet week is still a valid digest, and dates read well across months and years', () => {
  const d = digest({ now });
  assert.equal(d.rounds.count, 0);
  assert.doesNotMatch(d.post, /undefined|NaN|raised|Apply/);
  assert.equal(span('2026-11-28', '2026-12-04'), '28 Nov – 4 Dec 2026');
  assert.equal(span('2026-12-28', '2027-01-03'), '28 Dec 2026 – 3 Jan 2027');
});
