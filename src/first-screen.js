// docs/first.json: what the explorer shows before the full list has arrived.
// The full file is 7 MB to download, which takes ten seconds on a phone; this
// one is a few dozen startups and the totals, served with the page itself.

const fs = require('fs');
const path = require('path');
const F = require('../docs/find.js');
const M = require('../docs/match.js');

const FIRST = 30; // one page of the list, PER_PAGE in docs/app.js
const PER_PICK = 12; // for each "What do you back?" button
const DAY = 86400000;

const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

const NEXT = 5; // startups in the "Who raises next?" line, for everybody and for each button

function firstScreen(all, generatedAt, raise, rises = new Map()) {
  const companies = all.map((c) => (rises.has(c.id) ? { ...c, rise: rises.get(c.id) } : c));
  const now = new Date(generatedAt);
  const order = F.freshest(companies, generatedAt);
  // The same limits as in docs/app.js.
  const newSince = iso(now - 30 * DAY);
  const fundedSince = iso(now - 365 * DAY);
  const count = (f) => F.once(companies.filter(f)).length;
  // "Before they raise" is about the young ones, after a seed round at most: a
  // company on its Series D is the likeliest to raise again, and no news.
  const young = ((raise && raise.startups) || []).filter((x) => x.phase === 'early').sort((a, b) => b.chance - a.chance);
  const works = new Map(young.map((x) => [x, new Set(M.themesOf(x.sectors))]));
  const likely = (theme) => young.filter((x) => !theme || works.get(x).has(theme)).slice(0, NEXT).map(({ company, country, chance, times }) => ({ company, country, chance, times }));
  const kept = new Map(F.once(order).slice(0, FIRST).map((c) => [c.id, c]));
  for (const country of F.HOMES) for (const c of F.homeOf(order, country, generatedAt)) kept.set(c.id, c);
  const picks = F.PICKS.map(([id, label]) => {
    const hits = F.once(F.fitting(order, { themes: [id] }, now));
    for (const c of hits.slice(0, PER_PICK)) kept.set(c.id, c);
    return { id, label, count: hits.length, next: likely(id) };
  });
  return {
    generatedAt,
    total: companies.length,
    startups: F.once(companies).length,
    unicorns: count((c) => c.isUnicorn),
    exits: count((c) => c.isExit),
    founders: companies.reduce((n, c) => n + (c.foundersFrom ? 0 : (c.founders || []).length), 0),
    accelerators: new Set(companies.map((c) => c.source).filter((s) => s !== 'turkeyraised')).size,
    boxes: {
      isNew: count((c) => c.newSince && c.newSince >= newSince && c.listed !== false),
      isFunded: count((c) => (c.rounds || []).length > 0 && c.rounds[0].date >= fundedSince),
      isRaising: count((c) => Boolean(c.raiseSoon)),
      isHiring: count((c) => c.isHiring),
      isUnicorn: count((c) => c.isUnicorn),
      isExit: count((c) => c.isExit),
    },
    picks,
    next: likely(''),
    companies: [...kept.values()],
  };
}

function writeFirstScreen(rootDir, companies, generatedAt, raise, growth, rises) {
  const dir = path.join(rootDir, 'docs');
  if (!fs.existsSync(dir)) return null; // a dataset written elsewhere, as in the tests
  const first = { ...firstScreen(companies, generatedAt, raise, rises), growth };
  fs.writeFileSync(path.join(dir, 'first.json'), `${JSON.stringify(first)}\n`);
  return first;
}

module.exports = { firstScreen, writeFirstScreen, FIRST, PER_PICK };
