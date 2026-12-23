// data/benchmarks.json: what a normal round is, and who gets to the next one.
//   rows     the European rounds of the last 24 months with a public amount, small
//            enough to send to the browser: [stage, country, thousand EUR, 0 for the
//            last 12 months or 1 for the 12 before, sectors…]. docs/bench.js reads them.
//   years    the middle round and the quarter above and below it, per stage and year
//   next     of the startups with a first round of a stage in a year, how many raised
//            again, and how many reached the next stage by name
//   reports  the same measures as others publish them, next to ours, with the link
//
// Loans, grants and crowdfunding are left out everywhere. Two in five rounds in the
// news have no stage name: they are in "raised again", and not in "reached the next
// stage", which is therefore the lowest it can be.

const fs = require('fs');
const path = require('path');
const { oneRoundEach } = require('./unique');
const { quantile } = require('../docs/bench');
const REPORTS = require('./data/benchmark-reports.json');

const STAGES = ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Series D+'];
const NOT_EQUITY = /^(?:Debt|Grant|Crowdfunding|ICO)$/;
const FIRST_YEAR = 2019; // before, too few rounds have a stage and an amount
const MIN = 20;          // fewer rounds a year are no benchmark
const MONTH = 86400000 * 30.44;

const back = (day, years) => `${Number(day.slice(0, 4)) - years}${day.slice(4)}`;
const round2 = (x) => (x == null ? null : Number(x.toPrecision(3)));

function rowsOf(list, today) {
  const from = back(today, 2), half = back(today, 1);
  const recent = list.filter((r) => r.date > from && r.date <= today && r.amountEur > 0 && r.country);
  const names = (get) => { const n = new Map(); for (const r of recent) for (const k of get(r)) n.set(k, (n.get(k) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); };
  const sectors = names((r) => r.sectors || []).filter(([, n]) => n >= 2 * MIN).map(([k]) => k);
  const countries = names((r) => [r.country]).filter(([, n]) => n >= 2 * MIN).map(([k]) => k);
  const rows = recent.map((r) => [STAGES.indexOf(r.stage), countries.indexOf(r.country), Math.round(r.amountEur / 1000), r.date > half ? 0 : 1, ...(r.sectors || []).map((s) => sectors.indexOf(s)).filter((i) => i >= 0)])
    .filter((r) => r[2] > 0).sort((a, b) => a[0] - b[0] || a[3] - b[3] || a[2] - b[2]);
  return { from: half, sectors, countries, rows };
}

function yearsOf(list, today) {
  const out = {};
  for (const stage of STAGES) {
    out[stage] = [];
    for (let y = FIRST_YEAR; y <= Number(today.slice(0, 4)); y++) {
      const a = list.filter((r) => r.stage === stage && r.date.startsWith(`${y}`) && r.date <= today && r.amountEur > 0).map((r) => r.amountEur).sort((p, q) => p - q);
      if (a.length >= MIN) out[stage].push([y, a.length, ...[0.25, 0.5, 0.75].map((p) => round2(quantile(a, p)))]);
    }
  }
  return out;
}

function byCompany(list) {
  const by = new Map();
  for (const r of list) { const k = r.companyId || `${r.company}|${r.country}`; (by.get(k) || by.set(k, []).get(k)).push(r); }
  for (const l of by.values()) l.sort((a, b) => (a.date < b.date ? -1 : 1));
  return [...by.values()];
}
const months = (a, b) => (Date.parse(b.date) - Date.parse(a.date)) / MONTH;

// Only years of which every startup had the whole time to raise again.
function nextOf(companies, today) {
  const out = [];
  for (const [i, stage] of STAGES.slice(0, 4).entries()) {
    for (let y = FIRST_YEAR; `${y + 2}-12-31` <= today; y++) {
      let n = 0, again = 0, by24 = 0, by36 = 0;
      for (const l of companies) {
        const first = l.find((r) => r.stage === stage);
        if (!first || !first.date.startsWith(`${y}`)) continue;
        n++;
        const later = l.filter((r) => months(first, r) > 2); // the same round, told twice
        if (later.some((r) => months(first, r) <= 24)) again++;
        const up = later.find((r) => STAGES.indexOf(r.stage) > i);
        if (up && months(first, up) <= 24) by24++;
        if (up && months(first, up) <= 36) by36++;
      }
      if (n >= MIN) out.push({ stage, year: y, startups: n, again24: Math.round((100 * again) / n), next24: Math.round((100 * by24) / n), ...(`${y + 3}` < today.slice(0, 4) ? { next36: Math.round((100 * by36) / n) } : {}) });
    }
  }
  return out;
}

// Months between a round of the last 12 months and the last one of the stage before.
function gapsOf(companies, today) {
  const from = back(today, 1), out = {};
  for (const [i, stage] of STAGES.slice(1, 5).entries()) {
    const gaps = [];
    for (const l of companies) {
      const at = l.findIndex((r) => r.stage === stage && r.date > from && r.date <= today);
      const prev = at > 0 && l.slice(0, at).filter((r) => r.stage === STAGES[i]).pop();
      if (prev && months(prev, l[at]) > 2) gaps.push(months(prev, l[at]));
    }
    if (gaps.length >= MIN) out[stage] = { rounds: gaps.length, months: Math.round(quantile(gaps.sort((a, b) => a - b), 0.5)) };
  }
  return out;
}

function reportsOf(list, companies, today) {
  const mid = ({ stages, from, to }) => { const a = list.filter((r) => (!stages || stages.includes(r.stage)) && r.date >= from && r.date < to && r.amountEur > 0).map((r) => r.amountEur).sort((p, q) => p - q); return a.length >= MIN ? { value: round2(quantile(a, 0.5)), count: a.length } : null; };
  const next = nextOf(companies, today);
  return REPORTS.map(({ ours, ...r }) => {
    let mine = null;
    if (ours.median) mine = mid(ours.median);
    if (ours.next) { const x = next.find((e) => e.stage === ours.next.stage && e.year === ours.next.year); if (x && x.next36 != null) mine = { value: x.next36, count: x.startups }; }
    if (ours.gap) { const g = gapsOf(companies, today)[ours.gap]; if (g) mine = { value: g.months, count: g.rounds }; }
    return mine && { ...r, ours: mine.value, count: mine.count };
  }).filter(Boolean);
}

function benchmarks({ rounds = [], past = [], now = new Date() }) {
  const today = now.toISOString().slice(0, 10);
  const list = oneRoundEach([...past, ...rounds]).filter((r) => r.date && r.date <= today && !NOT_EQUITY.test(r.stage || ''));
  const companies = byCompany(list);
  return { asOf: today, rounds: list.length, stages: STAGES, ...rowsOf(list, today), years: yearsOf(list, today), next: nextOf(companies, today), gaps: gapsOf(companies, today), reports: reportsOf(list, companies, today) };
}

function writeBenchmarks(dir, input) {
  const b = benchmarks(input);
  const { rows, ...rest } = b;
  fs.writeFileSync(path.join(dir, 'benchmarks.json'), `${JSON.stringify(rest).slice(0, -1)},\n"rows":[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]}\n`);
  return b;
}

module.exports = { benchmarks, writeBenchmarks, STAGES };
