// docs/near.json: who just raised in each country, for the line on the home page
// about the visitor's own market, and any other they pick. Which country is theirs,
// their browser works out from its clock (UI.here in docs/ui.js); this file is the
// same for everybody. Where nobody raised lately, the newest startups stand there.

const { oneRoundEach } = require('./unique');
const fs = require('fs');
const path = require('path');
const F = require('../docs/find.js');

const DAYS = 60;
const SHOW = 4;
const FEW = 5; // startups a country needs to be on the list
const SEATS = new Set(['Cayman Islands', 'British Virgin Islands']); // an address for the papers, nobody works there

function nearby(companies, rounds, now = Date.now()) {
  const since = new Date(now - DAYS * 86400000).toISOString().slice(0, 10);
  // Counted as the list counts them: first the country, then each startup once.
  const there = new Map();
  for (const c of companies) {
    if (!there.has(c.country)) there.set(c.country, []);
    there.get(c.country).push(c);
  }
  const by = new Map();
  for (const r of oneRoundEach(rounds)) if (r.country) by.set(r.country, [...(by.get(r.country) || []), r]);
  const out = {};
  const countries = [...new Set([...by.keys(), ...there.keys()])].filter((c) => c && !SEATS.has(c)).sort();
  for (const country of countries) {
    const list = by.get(country) || [];
    const startups = F.once(there.get(country) || []);
    const late = list.filter((r) => r.date >= since).sort((a, b) => (b.amountEur || 0) - (a.amountEur || 0) || (a.date < b.date ? 1 : -1));
    const once = late.filter((r, i) => late.findIndex((x) => x.company === r.company) === i);
    // One round is no market, and eight in the United States are no picture of it:
    // the list of rounds is mostly European.
    if (once.length < 2 || list.length * 20 < startups.length) once.length = 0;
    if (!once.length && startups.length < FEW) continue;
    const young = once.length ? [] : startups.filter((c) => c.website && c.description && c.listed !== false && !['inactive', 'acquired', 'public'].includes(c.status) && !c.isExit)
      .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || String(b.newSince || '').localeCompare(String(a.newSince || '')) || (a.name < b.name ? -1 : 1)).slice(0, SHOW);
    out[country] = {
      rounds: list.length,
      startups: startups.length,
      newest: once.map((r) => r.date).sort().pop() || young.map((c) => c.id).join(' '),
      latest: once.slice(0, SHOW).map((r) => ({ company: r.company, eur: r.amountEur || 0, date: r.date, from: (r.investors || [])[0] || '' })),
      ...(young.length ? { young: young.map((c) => ({ id: c.id, name: c.name, from: c.source })) } : {}),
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
