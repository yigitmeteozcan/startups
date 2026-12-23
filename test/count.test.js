const test = require('node:test');
const assert = require('node:assert');
const { paced, PACE } = require('../docs/count.js');

const at = '2026-12-23T09:00:00.000Z';
const after = (ms) => Date.parse(at) + ms;

test('the number of startups comes in over three hours and never passes the real one', () => {
  const growth = { startups: 29549, week: 134, added: 113, at };
  assert.equal(paced(growth, after(0)), 29549 - 113);
  assert.equal(paced(growth, after(PACE / 2)), 29549 - 57);
  assert.equal(paced(growth, after(PACE)), 29549);
  assert.equal(paced(growth, after(9 * PACE)), 29549);
  assert.equal(paced(growth, after(-PACE)), 29549 - 113, 'a clock that is behind');
  let last = 0;
  for (let m = 0; m <= 200; m += 5) { const n = paced(growth, after(m * 60000)); assert.ok(n >= last && n <= 29549, `after ${m} minutes`); last = n; }
});

test('nothing new, or nothing known: the number stands still', () => {
  assert.equal(paced({ startups: 100, added: 0, at }, after(1)), 100);
  assert.equal(paced({ startups: 100 }, after(1)), 100);
  assert.equal(paced({ startups: 100, added: 5, at: 'no date' }, after(1)), 100);
});

test('a press link keeps the article, not the pass of the person who shared it', () => {
  const { finalizeCompanies } = require('../src/finalize');
  const make = (url) => finalizeCompanies([{ source: 'yc', name: 'Hype', description: 'x', website: 'https://hype.test', latestNews: { title: 'T', url }, founders: [], social: {}, tags: [] }])[0].latestNews.url;
  assert.equal(make('https://news.test/a?accessToken=abc.def&id=3&utm_source=x'), 'https://news.test/a?id=3');
  assert.equal(make('https://news.test/a?story=5'), 'https://news.test/a?story=5');
});

test('count: a big update is not hidden for hours', () => {
  const at = '2026-12-23T12:00:00.000Z', now = Date.parse(at);
  assert.equal(paced({ startups: 36457, added: 6915, at }, now), 36307);
  assert.equal(paced({ startups: 36457, added: 6915, at }, now + 3 * 3600000), 36457);
});
