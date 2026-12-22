// A startup that went through two accelerators has two records, one for each
// portfolio. `sameAs` (set in src/finalize.js) says which ones belong together;
// this counts and merges them, so that no total or trend has a startup twice.

const { once } = require('../docs/find.js');

const countStartups = (companies) => once(companies).length;

// One record per startup: that of its first accelerator, with everybody's tags.
function oneEach(companies) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  const used = new Set();
  return once(companies).map((c) => {
    const list = [c, ...(c.sameAs || []).map((id) => byId.get(id)).filter((o) => o && !used.has(o.id))];
    for (const o of list) used.add(o.id);
    if (list.length === 1) return c;
    const first = [...list].sort((a, b) => (a.year || 9999) - (b.year || 9999))[0];
    return { ...first, country: first.country || (list.find((o) => o.country) || {}).country || '', tags: [...new Set(list.flatMap((o) => o.tags || []))] };
  });
}

// Two reports of one funding round: the same company and stage within three
// weeks, and nearly the same amount (or one of them doesn't know it).
const DAY = 86400000;
function oneRoundEach(rounds) {
  const by = new Map();
  const drop = new Set();
  for (const r of rounds) {
    const key = r.companyId || r.company;
    if (!key) continue; // nobody knows whose round this is
    if (!by.has(key)) by.set(key, []);
    const twin = by.get(key).find((o) => (o.stage || '') === (r.stage || '') && Math.abs(Date.parse(o.date) - Date.parse(r.date)) <= 21 * DAY &&
      (!o.amountEur || !r.amountEur || Math.abs(o.amountEur - r.amountEur) <= 0.1 * Math.max(o.amountEur, r.amountEur)));
    if (!twin) { by.get(key).push(r); continue; }
    // The one that knows more stays.
    const worse = (r.amountEur ? 1 : 0) > (twin.amountEur ? 1 : 0) ? twin : r;
    drop.add(worse);
    if (worse === twin) by.get(key).splice(by.get(key).indexOf(twin), 1, r);
  }
  return drop.size ? rounds.filter((r) => !drop.has(r)) : rounds;
}

module.exports = { once, countStartups, oneEach, oneRoundEach };
