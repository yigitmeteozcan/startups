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

const F = require('../src/forecast');
const { investorKey } = require('../src/funds');
const SMALL = { trees: 40, rate: 0.1, least: 20, ridge: 2, rows: 0.8, facts: 1, lines: 300 }; // a small market, a small model
const small = { how: SMALL, top: 30 };
const line = (all) => F.timeline({ companies: R.group(all), all, investorKey, named: R.named });

test('a list made for a day in the past does not know what came later', () => {
  const now = Date.parse(`${day(800)}T00:00:00Z`);
  const list = (all) => { const tl = line(all); return F.rank(tl, F.learn(tl, now, SMALL), now).map((s) => [s.key, s.chance]); };
  const all = list(market());
  assert.ok(all.length > 100);
  assert.deepEqual(all, list(market(800)));
});

test('who raised in the last six months is not on the list', () => {
  const { data } = R.buildRaise({ funding: market(), now: new Date(`${day(1080)}T06:00:00Z`), ...small });
  const last = data.startups.map((x) => x.last.date).sort().at(-1);
  assert.ok(last <= day(1080 - 182), last);
  assert.ok(market().some((r) => r.date > day(1080 - 182)), 'some did raise');
});

test('who was bought is no longer on the list, from that day on', () => {
  const all = market(), now = Date.parse(`${day(1000)}T00:00:00Z`);
  const keys = (exits) => F.snapshot(F.timeline({ companies: R.group(all), all, exits, investorKey, named: R.named }), now).who.map((w) => w.c.key);
  assert.ok(keys([]).includes('c1'));
  assert.ok(!keys([{ companyId: 'c1', date: day(900) }]).includes('c1'));
  assert.ok(keys([{ companyId: 'c1', date: day(1001) }]).includes('c1'), 'nobody knew that yet');
});

test('the order of the file changes nothing', () => {
  const funding = market();
  const now = new Date(`${day(1080)}T06:00:00Z`);
  const a = R.buildRaise({ funding, now, ...small }).data, b = R.buildRaise({ funding: [...funding].reverse(), now, ...small }).data;
  assert.deepEqual(a.startups.map((x) => x.company), b.startups.map((x) => x.company));
  assert.deepEqual(a.test, b.test);
});

test('it finds the sector that comes back, and the test counts it', () => {
  // The same market 900 days earlier: without a past, no test day could know which sector comes back.
  const before = market(1e6).map((r) => ({ ...r, company: `Old ${r.company}`, companyId: `old-${r.companyId}`, date: new Date(Date.parse(`${r.date}T00:00:00Z`) - 900 * DAY).toISOString().slice(0, 10) }));
  const { data } = R.buildRaise({ funding: [...before, ...market()], now: new Date(`${day(1080)}T06:00:00Z`), ...small });
  assert.ok(data.startups.slice(0, 20).every((x) => x.sectors[0] === 'Space'));
  assert.ok(data.test.rate > 1.5 * data.test.usual, `${data.test.rate} vs ${data.test.usual}`);
  assert.ok(data.test.calls.list.some > data.test.calls.any.some);
  assert.ok(data.test.days.every((d) => d.hits > 20), JSON.stringify(data.test.days));
  assert.equal(data.test.days.length, 13);
  assert.ok(data.test.byPhase.early.calls.list.some > data.test.byPhase.early.calls.any.some, 'each phase has its own test');
  assert.ok(data.startups.every((x) => x.chance12 >= x.chance), 'a year is longer than half a year');
});

test('the model is used for a week, then learned again; its test for a month', () => {
  const funding = market(), at = (n) => ({ funding: funding.filter((r) => r.date < day(n)), now: new Date(`${day(n)}T06:00:00Z`), ...small });
  const { model } = R.buildRaise(at(1060));
  assert.equal(R.buildRaise({ ...at(1064), model }).model, model);
  const next = R.buildRaise({ ...at(1072), model }).model;
  assert.notEqual(next.learned, model.learned);
  assert.deepEqual([next.tested, next.test], [model.tested, model.test]);
});

test('trees: what is not known has its own place, and the same rows give the same trees', () => {
  const T = require('../src/trees');
  const n = 3000, a = new Float32Array(n), b = new Float32Array(n), y = new Uint8Array(n);
  for (let i = 0; i < n; i++) { a[i] = i % 4 ? (i * 37) % 100 : NaN; b[i] = (i * 17) % 53; y[i] = (Number.isNaN(a[i]) || a[i] > 70) && i % 7 ? 1 : 0; }
  const go = () => T.train([a, b], y, new Float64Array(n).fill(1), { trees: 60, rate: 0.2, least: 50, ridge: 1, facts: 1 });
  const m = go(), p = (...row) => T.chance(T.predict(m, row));
  assert.ok(p(NaN, 10) > 0.65 && p(90, 10) > 0.65 && p(20, 10) < 0.1, `${p(NaN, 10)} ${p(90, 10)} ${p(20, 10)}`);
  assert.deepEqual(m, go());
  const why = [0, 0];
  const z = T.predict(m, [90, 10], why);
  assert.ok(why[0] > Math.abs(why[1]) && Number.isFinite(z));
});

test('grants, loans and reports of the same round are not new rounds', () => {
  const r = (date, stage) => ({ company: 'A', companyId: 'a', date, stage, investors: [] });
  const by = R.group([r('2025-01-10', 'Seed'), r('2025-01-30', 'Seed'), r('2025-06-01', 'Grant'), r('2025-07-01', 'Debt'), r('2026-01-10', 'Series A')]);
  assert.deepEqual(by.get('a').map((x) => x.date), ['2025-01-10', '2026-01-10']);
});

test('the first list of a month is never written again, and flags that are over go', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'raise-'));
  const funding = market();
  const hot = R.buildRaise({ funding, now: new Date(`${day(1080)}T06:00:00Z`), ...small }).data.startups[0];
  for (const r of funding) if (r.company === hot.company) r.portfolio = ['yc-hot'];
  const over = { ...funding.find((r) => r.company !== hot.company && r.sectors[0] === 'Space' && r.stage === 'Seed'), companyId: 'gone', company: 'Gone', date: day(1000), portfolio: ['yc-gone'] };
  funding.push(over);
  const companies = [{ id: 'yc-hot', name: hot.company }, { id: 'yc-gone', name: 'Gone', status: 'acquired' }, { id: 'yc-old', name: 'Old', raiseSoon: { chance: 90 } }];
  const data = R.writeRaise(dir, companies, { funding, now: new Date(`${day(1080)}T06:00:00Z`), ...small });
  assert.ok(companies[0].raiseSoon.times >= 1.5);
  assert.equal(companies[1].raiseSoon, undefined);
  assert.equal(companies[2].raiseSoon, undefined);
  assert.ok(!data.startups.some((x) => x.company === 'Gone'));
  const log = fs.readFileSync(path.join(dir, 'raise-log.json'), 'utf8');
  R.writeRaise(dir, companies, { funding: funding.slice(50), now: new Date(`${day(1081)}T06:00:00Z`), ...small });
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
