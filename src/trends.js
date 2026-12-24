// data/trends.json: the numbers behind the Trends page. Plain counts, so any
// share or change can be worked out (and checked) from them:
//   cohorts   startups per accelerator, cohort year and sector, and by country
//
// Three traps, and what is done about them:
//   - A startup in two accelerators has two records. In "all" it counts once.
//   - Accelerators label differently (Antler has no "AI", Seedcamp only since
//     lately). So a sector counts when a label or the startup's own
//     description says so, for everybody the same way.
//   - The accelerators in the list are not the same ones every year. `steady`
//     compares two periods within the accelerators that have both, each with
//     the same weight in both. `stands` are the sectors whose direction holds
//     whichever accelerator is left out: only those are on the page.
//   outcomes  what became of each Y Combinator cohort (the only accelerator
//             that says for each startup whether it closed)
//   europe    European funding rounds per month and stage, by country

const fs = require('fs');
const path = require('path');
const { THEMES, themesOf, fold } = require('../docs/match');
const { oneEach, oneRoundEach } = require('./unique');

const FIRST_YEAR = 2012;
const MIN_COHORT = 20; // smaller cohorts say little about a trend
const STAGES = ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Series D+'];
const MIN_ROUNDS = 5; // a median of fewer rounds is an anecdote
const MIN_MOVE = 2;   // points: a smaller move is noise

const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const top = (counts, n) => Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
function median(list) {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2);
}

// What a startup works on, from its labels and its own description.
function sectorsOf(c) {
  const text = fold(`${(c.tags || []).join(', ')}. ${c.description || ''}`);
  const ids = new Set(themesOf(c.tags));
  for (const t of THEMES) if (!ids.has(t.id) && t.word.test(text)) ids.add(t.id);
  return ids;
}

// Two periods, the same accelerators, the same mix: [share now, share before].
function steady(list, test, now, before) {
  const by = new Map();
  for (const c of list) {
    const y = Number(c.year);
    const when = y >= now[0] && y <= now[1] ? 0 : y >= before[0] && y <= before[1] ? 1 : -1;
    if (when < 0) continue;
    if (!by.has(c.source)) by.set(c.source, [[0, 0], [0, 0]]);
    const s = by.get(c.source)[when];
    s[1]++;
    if (test(c)) s[0]++;
  }
  const both = [...by].filter(([, [a, b]]) => a[1] >= MIN_COHORT && b[1] >= MIN_COHORT);
  const total = both.reduce((n, [, [a]]) => n + a[1], 0);
  if (!total) return null;
  const share = (i) => Math.round((1000 * both.reduce((n, [, s]) => n + (s[0][1] * s[i][0]) / s[i][1], 0)) / total) / 10;
  return { now: share(0), before: share(1), sources: both.map(([k]) => k).sort() };
}

// Which moves do not hang on one accelerator: the change is measured again without
// each of them, and has to keep its direction and at least MIN_MOVE points.
function stands(list, ids, now, before) {
  const all = steady(list, () => false, now, before);
  if (!all || all.sources.length < 5) return null;
  const count = ([from, to]) => list.filter((c) => all.sources.includes(c.source) && Number(c.year) >= from && Number(c.year) <= to);
  const recent = count(now);
  const parts = all.sources.map((k) => list.filter((c) => c.source !== k && all.sources.includes(c.source)));
  const sectors = ids.map((id) => {
    const has = (c) => c.ids.has(id), s = steady(list, has, now, before);
    const moves = parts.map((p) => steady(p, has, now, before)).filter(Boolean).map((x) => Math.round((x.now - x.before) * 10) / 10);
    return { id, now: s.now, before: s.before, low: Math.min(...moves), high: Math.max(...moves) };
  }).filter((x) => Math.min(Math.abs(x.low), Math.abs(x.high)) >= MIN_MOVE && x.low * x.high > 0)
    .sort((a, b) => (b.now - b.before) - (a.now - a.before) || a.id.localeCompare(b.id));
  const [source, n] = top(recent.reduce((o, c) => ({ ...o, [c.source]: (o[c.source] || 0) + 1 }), {}), 1)[0];
  return { startups: [recent.length, count(before).length], tested: ids.length, biggest: { source, share: Math.round((100 * n) / recent.length) }, sectors };
}

function cohorts(companies, thisYear) {
  companies = companies.map((c) => ({ source: c.source, year: c.year, country: c.country, sameAs: c.sameAs, notStartup: c.notStartup, id: c.id, tags: c.tags, description: c.description, said: Boolean((c.tags || []).length || c.description), ids: sectorsOf(c) }));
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
      const ids = [...c.ids];
      if (c.said) tagged[i]++;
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
  const once = oneEach(companies).map((c) => ({ ...c, ids: sectorsOf(c) }));
  const sources = { all: count(once) };
  // Where they come from: only within the accelerators that have both periods.
  const located = once.filter((c) => c.country);
  const place = steady(located, (c) => c.country !== 'United States', now, before);
  if (place) sources.all.countries = count(located.filter((c) => place.sources.includes(c.source))).countries;
  // The newest year that is there for the most part: half of the year before or more.
  const last = sources.all.tagged.reduce((at, n, i, all) => (n >= MIN_COHORT && n >= (all[i - 1] || 0) / 2 ? i : at), 0);
  const [y1, y0] = [years[last], years[last - 5]];
  const said = once.filter((c) => c.said);
  const like = {
    years: [y1, y0],
    themes: Object.fromEntries(THEMES.map((t) => [t.id, steady(said, (c) => c.ids.has(t.id), [y1, y1], [y0, y0])]).filter(([, s]) => s && (s.now || s.before)).map(([k, s]) => [k, [s.now, s.before]])),
    accelerators: (steady(said, () => false, [y1, y1], [y0, y0]) || { sources: [] }).sources,
    stands: stands(said, THEMES.map((t) => t.id), [y1, y1], [y0, y0]),
    outsideUs: place && { now: place.now, before: place.before, accelerators: place.sources },
  };
  for (const [source, list] of Object.entries(bySource).sort((a, b) => b[1].length - a[1].length)) {
    const n = count(list);
    if (n.tagged.filter((x) => x >= MIN_COHORT).length >= 4) sources[source] = n;
  }
  return { years, now, before, minCohort: MIN_COHORT, steady: like, sources };
}

function outcomes(companies, thisYear) {
  const list = companies.filter((c) => c.source === 'yc' && Number(c.year) <= thisYear);
  const years = range(Math.min(thisYear, ...list.map((c) => Number(c.year)).filter(Boolean)), thisYear);
  const per = (test) => years.map((y) => list.filter((c) => Number(c.year) === y && test(c)).length);
  const gone = (c) => c.status === 'acquired' || c.status === 'public' || c.isExit === true;
  return { source: 'yc', years, exited: per(gone), closed: per((c) => !gone(c) && c.status === 'inactive'), active: per((c) => !gone(c) && c.status !== 'inactive') };
}

// Did it go up or down? Tech.eu reads news sites, and a site that drops out of
// its list looks like a fall: Silicon Canals did in December 2025, and took a
// tenth of Europe's rounds with it. So the change is counted again without each
// site, and for money also without the ten biggest rounds of each year.
// Returns [all, lowest, highest, the site it leans on most], in per cent.
function holds(last, prev, value, big) {
  const change = (a, b) => (b > 0 ? (a / b - 1) * 100 : null);
  const total = (rows, not) => rows.reduce((n, r) => n + (not && r.reportedBy === not ? 0 : value(r)), 0);
  const all = change(total(last), total(prev));
  if (all == null) return null;
  const seen = [[all, '']];
  const sites = new Set([...last, ...prev].map((r) => r.reportedBy).filter(Boolean));
  for (const site of sites) {
    const c = change(total(last, site), total(prev, site));
    if (c != null) seen.push([c, site]);
  }
  if (big) {
    const rest = (rows) => rows.map(value).sort((a, b) => b - a).slice(10).reduce((a, b) => a + b, 0);
    const c = change(rest(last), rest(prev));
    if (c != null) seen.push([c, 'big']);
  }
  seen.sort((a, b) => a[0] - b[0]);
  const low = seen[0], high = seen[seen.length - 1], one = (v) => Math.round(v * 10) / 10;
  return [one(all), one(low[0]), one(high[0]), (all < 0 ? high : low)[1]];
}

function europe(rounds, now) {
  const today = now.toISOString().slice(0, 10);
  const list = oneRoundEach(rounds.filter((r) => r.date && r.date <= today));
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
    const during = (set) => rows.filter((r) => set.has(r.date.slice(0, 7)));
    const year = during(last), before = during(prev);
    const mid = (l) => (l.length >= MIN_ROUNDS ? median(l) : null);
    // One huge round can make a year: the money again without the ten biggest.
    const rest = (l) => Math.round([...l].sort((a, b) => b - a).slice(10).reduce((a, b) => a + b, 0));
    return {
      rounds: n,
      eur: eur.map(Math.round),
      withoutTop10: [rest(amounts.last), rest(amounts.prev)],
      change: { rounds: holds(year, before, () => 1), eur: holds(year, before, (r) => r.amountEur || 0, true) },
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
