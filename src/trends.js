// data/trends.json: the numbers behind the Trends page. Plain counts, so any
// share or change can be worked out (and checked) from them:
//   cohorts   startups per accelerator, cohort year and sector, and by country
//   outcomes  what became of each Y Combinator cohort (the only accelerator
//             that says for each startup whether it closed)
//   europe    European funding rounds per month and stage, by country

const fs = require('fs');
const path = require('path');
const { THEMES, themesOf } = require('../docs/match');

const FIRST_YEAR = 2012;
const MIN_COHORT = 20; // smaller cohorts say little about a trend
const STAGES = ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Series D+'];
const MIN_ROUNDS = 5; // a median of fewer rounds is an anecdote

const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const top = (counts, n) => Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
function median(list) {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2);
}

function cohorts(companies, thisYear) {
  const years = range(FIRST_YEAR, thisYear);
  // Three cohorts now against three cohorts five years earlier.
  const now = [thisYear - 2, thisYear];
  const before = [thisYear - 7, thisYear - 5];
  const count = (list) => {
    const startups = years.map(() => 0);
    const tagged = years.map(() => 0);
    const themes = Object.fromEntries(THEMES.map((t) => [t.id, years.map(() => 0)]));
    const places = { now: {}, before: {} };
    for (const c of list) {
      const y = Number(c.year);
      if (c.country) {
        for (const [key, [from, to]] of [['now', now], ['before', before]]) if (y >= from && y <= to) places[key][c.country] = (places[key][c.country] || 0) + 1;
      }
      const i = y - FIRST_YEAR;
      if (!(i >= 0 && i < years.length)) continue;
      startups[i]++;
      const ids = [...themesOf(c.tags)];
      if (ids.length) tagged[i]++;
      for (const id of ids) themes[id][i]++;
    }
    const total = (key) => Object.values(places[key]).reduce((a, b) => a + b, 0);
    return {
      startups, tagged,
      themes: Object.fromEntries(Object.entries(themes).filter(([, v]) => v.some(Boolean))),
      countries: { now: total('now'), before: total('before'), list: top(places.now, 15).map(([k, n]) => [k, n, places.before[k] || 0]) },
    };
  };
  const bySource = {};
  for (const c of companies) (bySource[c.source] ||= []).push(c);
  const sources = { all: count(companies) };
  for (const [source, list] of Object.entries(bySource).sort((a, b) => b[1].length - a[1].length)) {
    const n = count(list);
    if (n.tagged.filter((x) => x >= MIN_COHORT).length >= 4) sources[source] = n;
  }
  return { years, now, before, minCohort: MIN_COHORT, sources };
}

function outcomes(companies, thisYear) {
  const list = companies.filter((c) => c.source === 'yc' && Number(c.year) <= thisYear);
  const years = range(Math.min(thisYear, ...list.map((c) => Number(c.year)).filter(Boolean)), thisYear);
  const per = (test) => years.map((y) => list.filter((c) => Number(c.year) === y && test(c)).length);
  const gone = (c) => c.status === 'acquired' || c.status === 'public' || c.isExit === true;
  return { source: 'yc', years, exited: per(gone), closed: per((c) => !gone(c) && c.status === 'inactive'), active: per((c) => !gone(c) && c.status !== 'inactive') };
}

function europe(rounds, now) {
  const today = now.toISOString().slice(0, 10);
  const list = rounds.filter((r) => r.date && r.date <= today);
  if (!list.length) return null;
  const months = [];
  for (let m = list.reduce((a, r) => (r.date < a ? r.date : a), today).slice(0, 7); m <= today.slice(0, 7);) {
    months.push(m);
    const [y, k] = m.split('-').map(Number);
    m = k === 12 ? `${y + 1}-01` : `${y}-${String(k + 1).padStart(2, '0')}`;
  }
  // The month we are in is not over, so it stays out of every comparison.
  const full = months.slice(0, -1);
  const last = new Set(full.slice(-12));
  const prev = new Set(full.slice(-24, -12));
  const at = new Map(months.map((m, i) => [m, i]));
  const count = (rows) => {
    const n = months.map(() => 0);
    const eur = months.map(() => 0);
    const amounts = { last: [], prev: [] };
    const stages = Object.fromEntries(STAGES.map((s) => [s, { last: [], prev: [] }]));
    for (const r of rows) {
      const m = r.date.slice(0, 7);
      n[at.get(m)]++;
      if (!(r.amountEur > 0)) continue;
      eur[at.get(m)] += r.amountEur;
      const when = last.has(m) ? 'last' : prev.has(m) ? 'prev' : '';
      if (!when) continue;
      amounts[when].push(r.amountEur);
      if (stages[r.stage]) stages[r.stage][when].push(r.amountEur);
    }
    const mid = (l) => (l.length >= MIN_ROUNDS ? median(l) : null);
    return {
      rounds: n,
      eur: eur.map(Math.round),
      median: [mid(amounts.last), mid(amounts.prev)],
      stages: STAGES.map((s) => [s, stages[s].last.length, mid(stages[s].last), mid(stages[s].prev)]),
    };
  };
  const by = {};
  for (const r of list) if (r.country) (by[r.country] ||= []).push(r);
  const names = Object.keys(by).filter((k) => by[k].length >= 60).sort((a, b) => by[b].length - by[a].length || a.localeCompare(b));
  return { months, partial: months[months.length - 1], minRounds: MIN_ROUNDS, countries: { all: count(list), ...Object.fromEntries(names.map((k) => [k, count(by[k])])) } };
}

function trends({ companies = [], rounds = [], now = new Date() }) {
  const year = now.getUTCFullYear();
  return { asOf: now.toISOString().slice(0, 10), cohorts: cohorts(companies, year), outcomes: outcomes(companies, year), europe: europe(rounds, now) };
}

// One accelerator or country per line, so a daily diff stays small.
function writeTrends(dir, input) {
  const t = trends(input);
  const lines = (o) => `{\n${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}`;
  const part = (o, key) => { const { [key]: big, ...rest } = o; return `{${JSON.stringify(rest).slice(1, -1)},${JSON.stringify(key)}:${lines(big)}}`; };
  fs.writeFileSync(path.join(dir, 'trends.json'), `{"asOf":${JSON.stringify(t.asOf)},\n"cohorts":${part(t.cohorts, 'sources')},\n"outcomes":${JSON.stringify(t.outcomes)},\n"europe":${t.europe ? part(t.europe, 'countries') : 'null'}}\n`);
  return t;
}

module.exports = { trends, writeTrends, median };
