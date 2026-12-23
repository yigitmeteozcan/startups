// How the number of startups grew: `growth` in data/stats.json, docs/first.json and
// data/live.json, for the number on the home page. One line for each update that
// brought new startups, with the total after it. The page lets the last step come in
// over the hours after it, one startup at a time; it never shows more than we have.

const { countStartups } = require('./unique');

const DAY = 86400000;
const KEEP = 60; // steps

// Before there was a log: what each source showed for the first time, day by day.
function fromDates(companies, now) {
  const since = new Date(now - 30 * DAY).toISOString().slice(0, 10);
  const days = new Map();
  for (const c of companies) if (c.firstSeen > since) days.set(c.firstSeen, (days.get(c.firstSeen) || 0) + 1);
  return [...days].sort().map(([d, added]) => ({ at: `${d}T06:30:00.000Z`, added }));
}

function growthOf(companies, before, log, now = Date.now()) {
  const total = countStartups(companies);
  const known = new Set(before.map((c) => c.id));
  // Startups, not records: one that was here through another accelerator adds nothing.
  const added = known.size ? total - countStartups(companies.filter((c) => known.has(c.id))) : 0;
  const steps = [...(Array.isArray(log) ? log : fromDates(before.length ? before : companies, now))];
  if (added > 0) steps.push({ at: new Date(now).toISOString(), added, startups: total });
  return steps.slice(-KEEP);
}

// What a page needs of it.
function lately(log, startups, now = Date.now()) {
  const last = [...(log || [])].reverse().find((s) => s.startups);
  return {
    startups,
    week: (log || []).filter((s) => Date.parse(s.at) > now - 7 * DAY).reduce((n, s) => n + s.added, 0),
    ...(last ? { added: last.added, at: last.at } : {}),
  };
}

module.exports = { growthOf, lately };
