// The daily game: five startups a day, the same for everybody, no spoilers.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { buildGame, writeGame, pool, line } = require('../src/game');

const c = (i, more = {}) => ({ id: `yc-s${i}`, source: 'yc', name: `Zeta${i}`, year: 2015, tags: ['Fintech'], country: 'Chile', description: 'A calmer way to pay the bills of a small shop', ...more });
const list = [...Array.from({ length: 40 }, (_, i) => c(i, { status: 'inactive' })), ...Array.from({ length: 12 }, (_, i) => c(100 + i, { isUnicorn: true, status: 'active' }))];
const now = Date.UTC(2026, 11, 22, 9);

test('a line that gives the answer away is left out', () => {
  const say = (description, more) => line(c(1, { description, ...more }));
  assert.equal(say('A calmer way to pay the bills.'), 'A calmer way to pay the bills');
  for (const s of ['The world’s largest payment network', 'Zeta1 pays your bills for you', 'We were acquired by a bank in Chile', 'Bills for 40,000 shops in Chile', 'Too short', 'Joined Stripe to work on payments']) assert.equal(say(s), '', s);
  assert.equal(say('Billing done by Omega for shops', { formerNames: ['Omega'] }), '');
});

test('the pool: old enough, with a known end, each startup once', () => {
  assert.equal(pool(list, now).length, 52);
  const out = (more) => assert.equal(pool([c(1, more)], now).length, 0, JSON.stringify(more));
  out({ status: 'active' });
  out({ status: 'inactive', year: 2024 });
  out({ status: 'inactive', source: 'techstars' });
  out({ status: 'inactive', isExit: true });
  out({ status: 'inactive', isUnicorn: true });
  assert.equal(pool([c(1, { isUnicorn: true, sameAs: ['x'] }), c(2, { id: 'x', isUnicorn: true, sameAs: ['yc-s1'] })], now).length, 1);
});

test('a day has five startups with one to three that made it, and never changes afterwards', () => {
  const a = buildGame(list, { now });
  assert.equal(Object.keys(a.data.days)[0], '2026-12-16');
  for (const [d, five] of Object.entries(a.data.days)) {
    assert.equal(new Set(five.map((q) => q.id)).size, 5, d);
    const big = five.filter((q) => q.end !== 'closed').length;
    assert.ok(big >= 1 && big <= 3, `${d}: ${big}`);
  }
  const later = buildGame([...list, ...list.map((x, i) => ({ ...x, id: `yc-n${i}` }))], { before: a.data.days, used: a.used, now: now + 3 * 86400000 });
  for (const [d, five] of Object.entries(a.data.days)) if (later.data.days[d]) assert.deepEqual(later.data.days[d], five, d);
  assert.ok(Object.keys(later.data.days).length > Object.keys(a.data.days).length);
  assert.deepEqual(a.data.reality, { from: 2005, to: 2021, startups: 52, big: 12, closed: 40 });
});

test('the files: written, read again, and the ones on the site are ready for the next weeks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'game-'));
  writeGame(dir, list, now);
  const first = fs.readFileSync(path.join(dir, 'game.json'), 'utf8');
  writeGame(dir, list, now);
  assert.equal(fs.readFileSync(path.join(dir, 'game.json'), 'utf8'), first);
  const game = require('../data/game.json');
  const ids = new Set(require('../data/all.json').map((x) => x.id));
  const today = new Date().toISOString().slice(0, 10);
  if (game.days[today]) assert.ok(Object.keys(game.days).filter((d) => d > today).length >= 14, 'two weeks ahead');
  for (const q of Object.values(game.days).flat()) {
    assert.ok(ids.has(q.id), q.id);
    assert.ok(!q.text.toLowerCase().includes(q.name.toLowerCase()), q.name);
    assert.ok(['unicorn', 'listed', 'closed'].includes(q.end));
  }
});
