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
// weeks, and nearly the same amount (or one of them doesn't know it). When only one
// says the stage, or the company has two entries at the source, an investor in both counts.
const DAY = 86400000;
const near = (o, r, by) => Math.abs(o.amountEur - r.amountEur) <= by * Math.max(o.amountEur, r.amountEur);
// "Maxis" and "Maxis Ventures GSYF" are one investor.
const first = (x) => String(x).toLowerCase().replace(/^the /, '').split(/[^\p{L}\p{N}]+/u)[0];
const together = (o, r) => (o.investors || []).some((x) => (r.investors || []).some((y) => first(x) === first(y)));
function sameRound(o, r) {
  if (Math.abs(Date.parse(o.date) - Date.parse(r.date)) > 21 * DAY) return false;
  const both = o.amountEur && r.amountEur;
  if (both && !near(o, r, 0.1)) return false;
  if ((o.investors || []).length && (r.investors || []).length && !together(o, r)) return false; // two prizes in one month
  if ((o.companyId || '') !== (r.companyId || '') && !(both && near(o, r, 0.02) && together(o, r))) return false;
  if ((o.stage || '') === (r.stage || '')) return true;
  return !(o.stage && r.stage) && ![o.stage, r.stage].some((s) => /^(debt|grant)$/i.test(s || '')) && ((both && near(o, r, 0.02)) || together(o, r));
}
function oneRoundEach(rounds) {
  const by = new Map();
  const drop = new Set();
  const often = new Map();
  for (const r of rounds) if (r.companyId) often.set(r.companyId, (often.get(r.companyId) || 0) + 1);
  // What it knows: the amount, then the stage, then the entry with the longer story.
  const knows = (r) => (r.amountEur ? 100 : 0) + (r.stage ? 50 : 0) + Math.min(49, often.get(r.companyId) || 0);
  for (const r of rounds) {
    const key = String(r.company || r.companyId || '').toLowerCase().trim();
    if (!key) continue; // nobody knows whose round this is
    if (!by.has(key)) by.set(key, []);
    const twin = by.get(key).find((o) => sameRound(o, r));
    if (!twin) { by.get(key).push(r); continue; }
    // The one that knows more stays.
    const worse = knows(r) > knows(twin) ? twin : r;
    drop.add(worse);
    if (worse === twin) by.get(key).splice(by.get(key).indexOf(twin), 1, r);
  }
  return drop.size ? rounds.filter((r) => !drop.has(r)) : rounds;
}

module.exports = { once, countStartups, oneEach, oneRoundEach };
