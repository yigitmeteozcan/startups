const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.self = globalThis; // as in a browser
const Export = require('../docs/export.js');

test('since the last download: what is new, and what has news', () => {
  const kept = {}; const ui = { iso: () => '2026-12-12', today: () => 0 };
  const had = global.localStorage, hadUi = global.UI, self = globalThis;
  self.localStorage = { getItem: (k) => kept[k] || null, setItem: (k, v) => { kept[k] = v; } };
  self.UI = ui;
  try {
    const o = { page: 'startups', file: 'startups-turkey', fact: (c) => c.status || '' };
    Export.remember(o, [{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
    const [e] = JSON.parse(kept.exports);
    assert.deepEqual([e.at, e.page, e.q], ['2026-12-12', 'startups', '']);
    const now = [{ id: 'a' }, { id: 'b', status: 'acquired' }, { id: 'd' }];
    const { fresh, news } = Export.compare(o, e, now);
    assert.deepEqual([fresh.map((c) => c.id), news.map((c) => c.id)], [['d'], ['b']]);
    // A few that were ticked: the rest of the list is not "new".
    Export.remember(o, [{ id: 'b' }], true);
    const p = JSON.parse(kept.exports)[0];
    assert.equal(p.q, 'picked');
    assert.deepEqual(Export.compare(o, p, now).fresh, []);
    assert.equal(Export.compare(o, p, now).news.length, 1);
  } finally { self.localStorage = had; self.UI = hadUi; }
});
