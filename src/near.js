// docs/near.json: who just raised in each country, for the line on the home page
// about the visitor's own market. Which country that is, their browser works out
// from its clock (UI.here in docs/ui.js); this file is the same for everybody.

const fs = require('fs');
const path = require('path');
const F = require('../docs/find.js');

const DAYS = 60;
const SHOW = 4;

function nearby(companies, rounds, now = Date.now()) {
  const since = new Date(now - DAYS * 86400000).toISOString().slice(0, 10);
  // Counted as the list counts them: first the country, then each startup once.
  const there = new Map();
  for (const c of companies) {
    if (!there.has(c.country)) there.set(c.country, []);
    there.get(c.country).push(c);
  }
  const by = new Map();
  for (const r of rounds) if (r.country) by.set(r.country, [...(by.get(r.country) || []), r]);
  const out = {};
  for (const [country, list] of [...by].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const late = list.filter((r) => r.date >= since).sort((a, b) => (b.amountEur || 0) - (a.amountEur || 0) || (a.date < b.date ? 1 : -1));
    const once = late.filter((r, i) => late.findIndex((x) => x.company === r.company) === i);
    if (once.length < 2) continue; // one round is no market
    out[country] = {
      rounds: list.length,
      startups: F.once(there.get(country) || []).length,
      newest: once.map((r) => r.date).sort().pop(),
      latest: once.slice(0, SHOW).map((r) => ({ company: r.company, eur: r.amountEur || 0, date: r.date, from: (r.investors || [])[0] || '' })),
    };
  }
  return out;
}

function writeNear(rootDir, companies, rounds, now) {
  const dir = path.join(rootDir, 'docs');
  if (!fs.existsSync(dir) || !rounds.length) return null;
  const near = nearby(companies, rounds, now);
  fs.writeFileSync(path.join(dir, 'near.json'), `${JSON.stringify(near)}\n`);
  return near;
}

module.exports = { nearby, writeNear, DAYS };
