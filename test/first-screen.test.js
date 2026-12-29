'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const F = require('../docs/find.js');
const M = require('../docs/match.js');
const { firstScreen, writeFirstScreen, FIRST } = require('../src/first-screen');

const NOW = '2026-12-22T06:00:00.000Z';
let n = 0;
const co = (x) => ({ id: `${x.source || 'yc'}-${++n}`, source: 'yc', name: `Co ${n}`, description: 'Makes things', website: 'https://co.example', year: 2020, tags: [], founders: [], ...x });

test('what just happened comes first, then the newest cohorts, closed ones last', () => {
  const list = [
    co({ name: 'Famous', year: 2012, isUnicorn: true }), co({ name: 'Sold', year: 2026, isExit: true }), co({ name: 'Cohort', year: 2026 }), co({ name: 'Undated', year: '' }),
    co({ name: 'Joined', year: 2026, newSince: '2026-12-20' }), co({ name: 'Raised', year: 2025, rounds: [{ date: '2026-12-01' }] }), co({ name: 'Old round', year: 2013, rounds: [{ date: '2026-12-10' }] }),
  ];
  assert.deepEqual(F.freshest(list, NOW).map((c) => c.name), ['Raised', 'Joined', 'Cohort', 'Old round', 'Famous', 'Undated', 'Sold']);
});

test('a startup whose website is gone comes after those whose website opens', () => {
  const list = [co({ name: 'Gone', year: 2025, country: 'Turkey', websiteStatus: 'down' }), co({ name: 'For sale', year: 2025, country: 'Turkey', websiteStatus: 'parked' }), co({ name: 'Opens', year: 2019, country: 'Turkey', websiteStatus: 'ok' })];
  assert.equal(F.freshest(list, NOW)[0].name, 'Opens');
});

test('new, just raised and growing ones take turns', () => {
  const soon = { chance: 13, times: 2.5, phase: 'early' };
  const list = [
    co({ name: 'Raised', year: 2026, rounds: [{ date: '2026-12-20' }] }), co({ name: 'Likely', year: 2025, raiseSoon: soon }), co({ name: 'Grows', year: 2024, rise: { t: 'Team 10 → 25', n: 1 } }),
    co({ name: 'New', year: 2026, newSince: '2026-12-20' }), co({ name: 'New too', year: 2026, newSince: '2026-12-10' }), co({ name: 'Grows less', year: 2024, rise: { t: 'Team 3 → 5', n: 2 } }),
    co({ name: 'Grew, then raised', year: 2026, rise: { t: 'Team 3 → 9', n: 3 }, rounds: [{ date: '2026-12-19' }] }), co({ name: 'Late stage', year: 2015, raiseSoon: { ...soon, phase: 'later' } }), co({ name: 'Sold', year: 2024, isExit: true, rise: { t: 'x', n: 4 } }),
  ];
  assert.deepEqual(F.freshest(list, NOW).map((c) => c.name), ['Raised', 'New', 'Grew, then raised', 'New too', 'Grows', 'Grows less', 'Likely', 'Late stage', 'Sold']);
  assert.equal(F.reason(list[1]), null, 'our own odds are no fact to show');
  assert.equal(F.reason(list[2]).text, 'Team 10 → 25');
  assert.equal(F.reason(list[7]), null, 'a Series D is no secret');
  assert.equal(F.reason(list[0]), null);
});

test('the first screen is the whole world, not one accelerator or one country', () => {
  const places = ['Spain', 'Turkey', 'India', 'Kenya', 'Japan', 'Brazil', 'Poland', 'France'];
  const list = [
    ...Array.from({ length: 60 }, (_, i) => co({ country: 'United States', year: 2027, newSince: `2026-12-${String(1 + (i % 20)).padStart(2, '0')}` })),
    ...Array.from({ length: 40 }, (_, i) => co({ source: ['antler', 'eic', 'imec', '500'][i % 4], country: places[i % 8], year: 2025, rounds: [{ date: '2026-12-01' }] })),
    ...Array.from({ length: 40 }, (_, i) => co({ source: ['antler', 'eic', 'imec', '500'][i % 4], country: places[(i + 3) % 8], year: 2026 })),
  ];
  const out = F.freshest(list, NOW), first = out.slice(0, 30);
  assert.ok(first.filter((c) => c.source === 'yc').length <= 8, 'one accelerator does not fill the screen');
  assert.equal(new Set(first.map((c) => c.country)).size, 9);
  assert.equal(new Set(out).size, list.length, 'nothing is lost or shown twice');
  // The committed data itself.
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'all.json'), 'utf8')), order = F.freshest(all, NOW);
  for (let i = 0; i < 1500; i += 100) assert.ok(order.slice(i, i + 100).filter((c) => c.source === 'yc').length <= 35, `rows ${i} to ${i + 100}`);
  const now = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'first.json'), 'utf8')).companies.slice(0, FIRST);
  assert.ok(new Set(now.map((c) => c.country)).size >= 12 && now.filter((c) => c.source === 'yc').length <= 8);
});

test('a visitor from Turkey sees startups from Turkey among the first ones', () => {
  const list = [...Array.from({ length: 40 }, () => co({ country: 'Spain', year: 2026 })), co({ name: 'Lately', country: 'Turkey', year: '', rounds: [{ date: '2026-07-03' }] }), co({ name: 'Newer', country: 'Turkey', year: '', rounds: [{ date: '2026-10-01' }] }), co({ name: 'Long ago', country: 'Turkey', year: '', rounds: [{ date: '2021-10-01' }] }), co({ name: 'Sold', country: 'Turkey', isExit: true, rounds: [{ date: '2026-10-01' }] })];
  const order = F.freshest(list, NOW), out = F.atHome(order, 'Turkey', NOW);
  assert.deepEqual([out[1].name, out[7].name], ['Newer', 'Lately']);
  assert.deepEqual(new Set(out), new Set(order));
  assert.equal(out.length, order.length);
  assert.equal(F.atHome(order, 'Germany', NOW), order, 'elsewhere the list stays as it is');
});

test('startups with facts missing stand behind the complete ones', () => {
  const list = [co({ name: 'No site', year: 2026, website: '' }), co({ name: 'No country', year: 2026 }), co({ name: 'Complete', year: 2019, country: 'Spain' })];
  assert.deepEqual(F.freshest(list, NOW).map((c) => c.name), ['Complete', 'No country', 'No site']);
});

test('the reason comes from the strongest signal of Movers', () => {
  const { risesOf } = require('../src/rising');
  const out = risesOf([{ id: 'a', signals: [{ kind: 'team', from: 10, to: 1250 }, { kind: 'stars', gain: 5 }] }, { id: 'b', signals: [{ kind: 'nobody knows' }] }, { id: 'c', signals: [{ kind: 'health', step: 'fda' }] }]);
  assert.deepEqual([...out], [['a', { t: 'Team 10 → 1,250', n: 1 }], ['c', { t: 'FDA clearance', n: 2 }]]);
  assert.equal(risesOf().size, 0);
});

test('accelerators take turns, and nothing is lost', () => {
  const list = [...Array.from({ length: 5 }, () => co({ source: 'yc', year: 2026 })), ...Array.from({ length: 2 }, () => co({ source: 'era', year: 2026 }))];
  const out = F.freshest(list, NOW);
  assert.deepEqual(out.map((c) => c.source), ['yc', 'era', 'yc', 'era', 'yc', 'yc', 'yc']);
  assert.deepEqual(new Set(out), new Set(list));
  assert.equal(list[0].source, 'yc', 'the list itself keeps its order');
});

test('the first file has one page, some for every button, and the totals of all', () => {
  const list = [...Array.from({ length: 80 }, (_, i) => co({ year: 2026 - (i % 5), tags: [i % 2 ? 'Fintech' : 'Robotics'] })), co({ isUnicorn: true, isExit: true, founders: [{ name: 'A' }] })];
  const f = firstScreen(list, NOW);
  assert.equal(f.total, 81);
  assert.equal(f.unicorns, 1);
  assert.equal(f.founders, 1);
  assert.deepEqual(f.companies.slice(0, FIRST).map((c) => c.id), F.freshest(list, NOW).slice(0, FIRST).map((c) => c.id));
  assert.equal(f.picks.find((p) => p.id === 'fintech').count, 40);
  assert.ok(f.companies.length < 70);
});

test('every "What do you back?" button is a sector the matcher knows', () => {
  for (const [id, label] of F.PICKS) assert.ok(M.THEMES.some((t) => t.id === id) && label, id);
});

test('the committed first file is small and belongs to the committed data', () => {
  const file = path.join(__dirname, '..', 'docs', 'first.json');
  const f = JSON.parse(fs.readFileSync(file, 'utf8'));
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'all.json'), 'utf8'));
  assert.ok(fs.statSync(file).size < 400 * 1024, 'it is loaded before anything shows');
  assert.equal(f.total, all.length);
  const ids = new Set(all.map((c) => c.id));
  assert.ok(f.companies.length >= FIRST && f.companies.every((c) => ids.has(c.id)));
});

test('a dataset written elsewhere leaves the site alone', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'first-'));
  assert.equal(writeFirstScreen(dir, [co({})], NOW), null);
  assert.deepEqual(fs.readdirSync(dir), []);
});
