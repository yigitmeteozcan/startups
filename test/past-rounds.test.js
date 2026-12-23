'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const P = require('../src/past-rounds');

const root = path.join(__dirname, '..');
const raw = (id, date, more = {}) => ({ id, date, type: 'acquisition', acquirors: 'Buyer', company: { id: `c${id}`, name: `Co ${id}`, country: 'UK', pageUrl: `https://funding.tech.eu/companies/${id}` }, ...more });

test('rounds before 2024: real dates, a company, a place to check, each once', () => {
  const past = P.readPast(root), ids = new Set(past.map((r) => r.id));
  assert.ok(past.length > 40000);
  assert.equal(ids.size, past.length);
  for (const r of past) if (!r.company || !/^(199\d|20[01]\d|202[0-3])-\d\d-\d\d$/.test(r.date) || !/^https:\/\/funding\.tech\.eu\/deals\/./.test(r.url) || (r.amountEur !== null && !(r.amountEur > 0))) assert.fail(JSON.stringify(r));
  const now = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data/funding.json'), 'utf8')).map((r) => r.id));
  assert.ok(!past.some((r) => now.has(r.id)), 'no round is in both files');
});

test('exits: coins are none, words are the same, new ones are added until a page has nothing new', async () => {
  assert.equal(P.toExit(raw('1', '2025-01-01', { type: 'ico' })), null);
  assert.equal(P.toExit(raw('1', '2025-01-01', { type: 'mergers' })).type, 'merger');
  assert.equal(P.toExit(raw('1', '2025-01-01', { type: 'ipo', acquirors: 'Nasdaq' })).by, '');
  assert.equal(P.toExit(raw('1', '2025-01-01')).country, 'United Kingdom');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'past-'));
  fs.mkdirSync(path.join(dir, 'data'));
  let asked = 0;
  const client = { async* exits() { for (const page of [[raw('3', '2025-03-01'), raw('2', '2025-02-01')], [raw('2', '2025-02-01'), raw('1', '2025-01-01')], [raw('0', '2024-01-01')]]) { asked++; yield { data: page }; } } };
  assert.deepEqual(await P.syncExits(dir, { client }), { added: 0, total: 0 }, 'nothing kept yet: nothing to add to');
  P.writeExits(dir, [P.toExit(raw('1', '2025-01-01')), P.toExit(raw('2', '2025-02-01'))]);
  assert.deepEqual(await P.syncExits(dir, { client }), { added: 1, total: 3 });
  assert.equal(asked, 2);
  assert.deepEqual(P.readExits(dir).map((x) => x.id), ['3', '2', '1']);
  fs.rmSync(dir, { recursive: true });
});
