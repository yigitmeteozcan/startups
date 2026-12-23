const test = require('node:test');
const assert = require('node:assert');
const { growthOf, lately } = require('../src/growth');
const { newIn, QUICK } = require('../scripts/fetch-new');
const { SOURCES } = require('../src/sources');

const c = (id, more) => ({ id, name: id, source: 'yc', website: `https://${id}.com`, ...more });
const now = Date.parse('2026-12-23T12:00:00Z');

test('growth: a step for each update that brought startups, none for one that did not', () => {
  const before = [c('a'), c('b')];
  assert.deepEqual(growthOf(before, before, [], now), []);
  const log = growthOf([...before, c('d'), c('e')], before, [], now);
  assert.deepEqual(log, [{ at: '2026-12-23T12:00:00.000Z', added: 2, startups: 4 }]);
  assert.deepEqual(growthOf([...before, c('d'), c('e')], [...before, c('d'), c('e')], log, now), log, 'the same data again changes nothing');
});

test('growth: before there was a log, the days a startup was first seen', () => {
  const list = [c('a', { firstSeen: '2026-12-20' }), c('b', { firstSeen: '2026-12-20' }), c('d', { firstSeen: '2026-10-01' }), c('e')];
  const log = growthOf(list, list, undefined, now);
  assert.deepEqual(log, [{ at: '2026-12-20T06:30:00.000Z', added: 2 }]);
  assert.deepEqual(lately(log, 4, now), { startups: 4, week: 2 });
});

test('growth: what the page gets', () => {
  const log = [{ at: '2026-12-01T00:00:00.000Z', added: 50, startups: 90 }, { at: '2026-12-20T00:00:00.000Z', added: 3, startups: 93 }, { at: '2026-12-23T09:00:00.000Z', added: 7, startups: 100 }];
  assert.deepEqual(lately(log, 100, now), { startups: 100, week: 10, added: 7, at: '2026-12-23T09:00:00.000Z' });
});

test('looking for new startups: only live answers with more than before count', () => {
  assert.deepEqual(newIn({ yc: { status: 'live', count: 12, previous: 10 }, 500: { status: 'live', count: 5, previous: 5 }, eic: { status: 'cached', count: 9, previous: 8 } }), ['yc +2']);
  for (const name of QUICK) assert.ok(SOURCES[name], name);
});
