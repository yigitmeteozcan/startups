'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { finalizeCompanies } = require('../src/finalize');
const INDUSTRIES = require('../src/data/industries.json');

test('industries read from a description fill only blanks, say so, and give way to the portfolio', () => {
  const id = 'iterative-circle-asia';
  assert.deepEqual(INDUSTRIES[id], ['Fintech']);
  const own = { name: 'Circle Asia', source: 'iterative', description: "Vietnam's first credit-led neobank", tags: [] };
  const [c] = finalizeCompanies([own]);
  assert.deepEqual([c.id, c.tags, c.tagsVia], [id, ['Fintech'], 'description']);
  // Read again tomorrow: the same, not a fact of the portfolio by then.
  const [again] = finalizeCompanies([c]);
  assert.deepEqual([again.tags, again.tagsVia], [['Fintech'], 'description']);
  const [theirs] = finalizeCompanies([{ ...own, id, tags: ['Banking'] }]);
  assert.deepEqual([theirs.tags, theirs.tagsVia], [['Banking'], undefined]);
  const [empty] = finalizeCompanies([{ ...own, id, description: '' }]);
  assert.deepEqual([empty.tags, empty.tagsVia], [[], undefined], 'nothing to read it from');
});

test('industries: one to four a startup, in the spelling the portfolios use', () => {
  const all = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'all.json'), 'utf8'));
  const used = new Set(all.filter((c) => !c.tagsVia).flatMap((c) => c.tags || []));
  const ids = new Set(all.map((c) => c.id));
  for (const [id, tags] of Object.entries(INDUSTRIES)) {
    assert.ok(ids.has(id), id);
    assert.ok(tags.length > 0 && tags.length < 5 && new Set(tags).size === tags.length, id);
    for (const t of tags) assert.ok(used.has(t), `${id}: ${t}`);
  }
});
