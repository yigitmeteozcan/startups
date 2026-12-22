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
  assert.deepEqual(F.freshest(list, NOW).map((c) => c.name), ['Joined', 'Raised', 'Cohort', 'Old round', 'Famous', 'Undated', 'Sold']);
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
