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

const NEXT = 5; // startups in the "Who raises next?" line

function firstScreen(companies, generatedAt, raise) {
  const now = new Date(generatedAt);
  const order = F.freshest(companies, generatedAt);
  // The same limits as in docs/app.js.
  const newSince = iso(now - 30 * DAY);
  const fundedSince = iso(now - 365 * DAY);
  const count = (f) => companies.filter(f).length;
  const kept = new Map(order.slice(0, FIRST).map((c) => [c.id, c]));
  const picks = F.PICKS.map(([id, label]) => {
    const hits = F.fitting(order, { themes: [id] }, now);
    for (const c of hits.slice(0, PER_PICK)) kept.set(c.id, c);
    return { id, label, count: hits.length };
  });
  return {
    generatedAt,
    total: companies.length,
    unicorns: count((c) => c.isUnicorn),
    exits: count((c) => c.isExit),
    founders: companies.reduce((n, c) => n + (c.founders || []).length, 0),
    accelerators: new Set(companies.map((c) => c.source)).size,
    boxes: {
      isNew: count((c) => c.newSince && c.newSince >= newSince && c.listed !== false),
      isFunded: count((c) => (c.rounds || []).length > 0 && c.rounds[0].date >= fundedSince),
      isRaising: count((c) => Boolean(c.raiseSoon)),
      isHiring: count((c) => c.isHiring),
      isUnicorn: count((c) => c.isUnicorn),
      isExit: count((c) => c.isExit),
    },
    picks,
    next: ((raise && raise.startups) || []).slice().sort((a, b) => b.chance - a.chance).slice(0, NEXT).map(({ company, country, chance, times }) => ({ company, country, chance, times })),
    companies: [...kept.values()],
  };
}

function writeFirstScreen(rootDir, companies, generatedAt, raise) {
  const dir = path.join(rootDir, 'docs');
  if (!fs.existsSync(dir)) return null; // a dataset written elsewhere, as in the tests
  const first = firstScreen(companies, generatedAt, raise);
  fs.writeFileSync(path.join(dir, 'first.json'), `${JSON.stringify(first)}\n`);
  return first;
}

module.exports = { firstScreen, writeFirstScreen, FIRST, PER_PICK };
