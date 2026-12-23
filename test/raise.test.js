'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const R = require('../src/raise');

const DAY = 86400000;
const day = (n) => new Date(Date.parse('2024-01-01T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
// 900 companies; every third one raises again after about a year.
function market(until = 1080) {
  const out = [];
  for (let i = 0; i < 900; i++) {
    const first = (i * 7) % 900;
    const deal = (n, stage, eur) => ({ company: `Co ${i}`, companyId: `c${i}`, date: day(n), stage, amountEur: eur, sectors: [i % 3 ? 'Fintech' : 'Space'], investors: [`Fund ${i % 20}`], country: 'France', portfolio: [], url: `https://x.example/${i}` });
    if (first < until) out.push(deal(first, 'Seed', 1e6 + i));
    if (i % 3 === 0 && first + 360 < until) out.push(deal(first + 360, 'Series A', 5e6 + i));
  }
  return out;
}

test('a list made for a day in the past does not know what came later', () => {
  const now = Date.parse(`${day(700)}T00:00:00Z`);
  const all = R.ranked(R.learn(R.group(market()), now)).map((s) => [s.key, s.chance]);
  const then = R.ranked(R.learn(R.group(market(700)), now)).map((s) => [s.key, s.chance]);
  assert.ok(all.length > 100);
  assert.deepEqual(all, then);
});

test('the order of the file changes nothing', () => {
  const funding = market();
  const now = new Date(`${day(1080)}T06:00:00Z`);
  const a = R.buildRaise({ funding, now }).data, b = R.buildRaise({ funding: [...funding].reverse(), now }).data;
  assert.deepEqual(a.startups.map((x) => x.company), b.startups.map((x) => x.company));
  assert.deepEqual(a.test, b.test);
});

test('it finds the sector that comes back, and the test counts it', () => {
  const { data } = R.buildRaise({ funding: market(), now: new Date(`${day(1080)}T06:00:00Z`) });
  assert.ok(data.startups.slice(0, 20).every((x) => x.sectors[0] === 'Space'));
  assert.ok(data.test.rate > 1.5 * data.test.usual, `${data.test.rate} vs ${data.test.usual}`);
});

test('grants, loans and reports of the same round are not new rounds', () => {
  const r = (date, stage) => ({ company: 'A', companyId: 'a', date, stage, investors: [] });
  const by = R.group([r('2025-01-10', 'Seed'), r('2025-01-30', 'Seed'), r('2025-06-01', 'Grant'), r('2025-07-01', 'Debt'), r('2026-01-10', 'Series A')]);
  assert.deepEqual(by.get('a').map((x) => x.date), ['2025-01-10', '2026-01-10']);
});

test('the first list of a month is never written again, and flags that are over go', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'raise-'));
  const funding = market();
  const hot = R.buildRaise({ funding, now: new Date(`${day(1080)}T06:00:00Z`) }).data.startups[0];
  for (const r of funding) if (r.company === hot.company) r.portfolio = ['yc-hot'];
  const over = { ...funding.find((r) => r.company !== hot.company && r.sectors[0] === 'Space' && r.stage === 'Seed'), companyId: 'gone', company: 'Gone', date: day(1000), portfolio: ['yc-gone'] };
  funding.push(over);
  const companies = [{ id: 'yc-hot', name: hot.company }, { id: 'yc-gone', name: 'Gone', status: 'acquired' }, { id: 'yc-old', name: 'Old', raiseSoon: { chance: 90 } }];
  const data = R.writeRaise(dir, companies, { funding, now: new Date(`${day(1080)}T06:00:00Z`) });
  assert.ok(companies[0].raiseSoon.times >= 1.5);
  assert.equal(companies[1].raiseSoon, undefined);
  assert.equal(companies[2].raiseSoon, undefined);
  assert.ok(!data.startups.some((x) => x.company === 'Gone'));
  const log = fs.readFileSync(path.join(dir, 'raise-log.json'), 'utf8');
  R.writeRaise(dir, companies, { funding: funding.slice(50), now: new Date(`${day(1081)}T06:00:00Z`) });
  assert.equal(fs.readFileSync(path.join(dir, 'raise-log.json'), 'utf8'), log);
  fs.rmSync(dir, { recursive: true });
});

test('committed radar: chances are honest percentages with a reason and a source', () => {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/raise.json'), 'utf8'));
  assert.ok(data.startups.length > 300);
  for (const x of data.startups) {
    assert.ok(x.chance > 0 && x.chance < 60, `${x.company}: ${x.chance}`);
    assert.ok(x.why.length && x.why.every((w) => typeof w === 'string' && !/undefined|null|NaN/.test(w)), x.company);
    assert.match(x.last.url, /^https:\/\//);
  }
  assert.ok(data.test.rate > data.test.usual);
});

test('a round that is reported again months later is one round', () => {
  const r = (date, amountEur, investors, stage = 'Seed') => ({ company: 'A', companyId: 'a', date, stage, amountEur, investors });
  const dates = (...l) => R.group(l).get('a').map((x) => x.date);
  assert.deepEqual(dates(r('2026-05-18', 7500000, ['xdeck', 'Motive Partners', 'Ralph Müller']), r('2026-09-10', 7500000, ['xdeck', 'Motive Partners', 'SIVentures'])), ['2026-05-18']);
  assert.deepEqual(dates(r('2025-01-15', 174757282, ['NEA']), r('2025-10-30', 173160173, ['Google Ventures'])), ['2025-01-15', '2025-10-30']); // other investors: a new one
  assert.deepEqual(dates(r('2025-01-15', 1e6, ['NEA']), r('2025-10-30', 5e6, ['NEA'])), ['2025-01-15', '2025-10-30']);
});

test('the learned model: a startup is not part of the averages it is judged by', () => {
  const { model } = require('../src/odds');
  const by = R.group(market());
  const m = model(by, Date.parse(`${day(1080)}T00:00:00Z`));
  assert.ok(m.share('sector', 'Space', -1) > 0.3 && m.share('sector', 'Fintech', -1) < -0.3);
  // Only this startup is in its city, and it did raise again: that must not count for itself.
  const own = market().map((r) => (r.company === 'Co 0' ? { ...r, city: 'Alone' } : r));
  const s = model(R.group(own), Date.parse(`${day(1080)}T00:00:00Z`));
  assert.equal(s.share('city', 'Alone, France', s.spells.find((x) => x.key === 'c0').fold), 0);
});
