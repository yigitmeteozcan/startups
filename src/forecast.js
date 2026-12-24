// The model behind the raise radar: the odds that a startup announces a new
// round within some months, learned from every European round since the 1990s.
//
// How it learns: it stands on many days in the past, one every three months for
// six years, and looks at every startup that raised in the three years before.
// For each it notes what was known that day (FACTS below), and whether a new
// round came in the months after. Boosted trees (src/trees.js) learn what went
// with a yes. Nothing that happened after the day is used, and a day counts only
// when its months are over, so the test on past days is what a user would have got.

const { train, predict, chance } = require('./trees');


const DAY = 86400000, MONTH = DAY * 30.44;
const OPEN = 36; // months: a startup that raised longer ago is not looked at
const YEARS = 6, STEP = 3; // how far back it learns, and months between two days
const HALF = 24 * MONTH; // a day two years ago counts half

const FACTS = [
  'age', // months since the last round
  'gap', // months between the last two
  'pace', // age against its own usual gap
  'size', 'sizeVsStage', 'step', 'total', // of the last round; against its stage; against the one before; of all
  'stage', 'rounds', 'backers',
  'follow', 'followBest', // how often other startups of its investors raised again within 18 months
  'active', 'hot', 'known', // rounds its investors did in the last year; and ever
  'sector', 'country', 'city', // how often startups like it raised again within 18 months
  'sectorHeat', 'countryHeat', 'heat', // rounds in the last half year against the year before
  'years', // since it was founded
  'support', // months since its last grant, loan or crowdfunding
  'fields', // sectors it is in
];

// Startups before a Series A have their own model. It learned only from startups like
// them, half a year or more after a round: what brings a later round (many investors,
// a lot of money) says little about them. On 24 days from mid 2024 to mid 2026, of its
// first 100 young startups 12.5 raised within six months, against 11.3 with one model
// for all and 4.9 of any 100: a small gain, on 16 of the days.
const REST = 6; // months
const AGE = FACTS.indexOf('age'), STAGE = FACTS.indexOf('stage'), TOTAL = FACTS.indexOf('total'), A_LOT = Math.log10(1.5e7);
const isYoung = (x) => !(x[STAGE] >= 2) && !(x[TOTAL] >= A_LOT);
const YOUNG = (x) => isYoung(x) && x[AGE] >= REST;

const at = (day) => Date.parse(`${day}T00:00:00Z`);
const mean = (l) => { let s = 0; for (const x of l) s += x; return l.length ? s / l.length : 0; };
function stageOf(r) {
  const s = (r.stage || '').toLowerCase();
  if (s === 'pre-seed') return 0;
  if (s === 'seed' || s === 'early vc') return 1;
  if (s === 'series a') return 2;
  if (s === 'series b') return 3;
  if (s === 'series c') return 4;
  return /series [d-z]|growth|late/.test(s) ? 5 : NaN;
}

// Everything in order of time. companies: Map of key -> its equity rounds, oldest
// first. all: every round, for grants and loans. exits: of src/past-rounds.js.
// investorKey: one key for all spellings of an investor; named: those of a round.
function timeline({ companies, all = [], exits = [], investorKey, named }) {
  const ids = new Map(), id = (k) => { let v = ids.get(k); if (v === undefined) ids.set(k, v = ids.size); return v; };
  const seen = new Map(), inv = (x) => { let v = seen.get(x); if (v === undefined) seen.set(x, v = id(`i${investorKey(x)}`)); return v; };
  const out = new Map(), support = new Map(), list = [], events = [];
  for (const x of exits) if (x.companyId) out.set(x.companyId, Math.min(out.get(x.companyId) ?? Infinity, at(x.date)));
  for (const r of all) if (/^(Grant|Debt|Crowdfunding)$/.test(r.stage || '')) { const k = r.companyId || r.company; if (!support.has(k)) support.set(k, []); support.get(k).push(at(r.date)); }
  const born = new Map();
  for (const r of all) if (r.founded > 1900 && r.companyId && !born.has(r.companyId)) born.set(r.companyId, r.founded);
  for (const [key, rounds] of companies) {
    const c = { key, rounds, t: rounds.map((r) => at(r.date)), exit: out.get(key) ?? Infinity, support: support.get(key) || [], born: born.get(key) || NaN, by: [], ever: [] };
    let ever = [];
    rounds.forEach((r, i) => {
      const mine = [...new Set(named(r).map(inv))];
      ever = [...new Set([...ever, ...mine])];
      c.by.push(mine); c.ever.push(ever);
      const sectors = (r.sectors || []).map((s) => id(`s${s}`));
      const e = { t: c.t[i], next: i + 1 < rounds.length ? c.t[i + 1] : Infinity, sectors, country: id(`c${r.country || ''}`), city: r.city ? id(`y${r.city}, ${r.country}`) : -1, by: mine, size: r.amountEur ? Math.log10(r.amountEur) : NaN, stage: stageOf(r) };
      (c.e = c.e || []).push(e);
      events.push(e);
    });
    list.push(c);
  }
  events.sort((a, b) => a.t - b.t);
  return { list, events, groups: ids.size, investors: ids, inv };
}

// What was known on day t about every startup still open. months: for which of
// them to look up what came after (1, 0, or -1 when it isn't over yet).
function snapshot(tl, t, { months = [], until = Infinity } = {}) {
  const n = tl.groups, yes = new Float64Array(n), of = new Float64Array(n), late = new Float64Array(n), early = new Float64Array(n), year = new Float64Array(n), ever = new Float64Array(n);
  let a = 0, b = 0, h1 = 0, h0 = 0;
  const sizes = new Map();
  for (const e of tl.events) {
    if (e.t >= t) break;
    const ks = [...e.sectors, e.country, ...(e.city >= 0 ? [e.city] : []), ...e.by];
    if (e.t < t - 18 * MONTH && e.t > t - 90 * MONTH) { const y = e.next < e.t + 18 * MONTH ? 1 : 0; a += y; b++; for (const k of ks) { yes[k] += y; of[k]++; } }
    if (e.t >= t - 6 * MONTH) { h1++; for (const k of ks) late[k]++; } else if (e.t >= t - 18 * MONTH) { h0++; for (const k of ks) early[k]++; }
    for (const k of e.by) { ever[k]++; if (e.t >= t - 12 * MONTH) year[k]++; }
    if (e.t >= t - 24 * MONTH && !Number.isNaN(e.size)) { const s = Number.isNaN(e.stage) ? -1 : e.stage; if (!sizes.has(s)) sizes.set(s, []); sizes.get(s).push(e.size); }
  }
  const usual = a / Math.max(1, b);
  const follow = (k, need) => Math.log((yes[k] + need * usual) / (of[k] + need) / usual);
  const heat = (k) => Math.log((late[k] + 5) / (early[k] / 2 + 5));
  const middle = new Map([...sizes].map(([s, l]) => [s, l.sort((x, y) => x - y)[l.length >> 1]]));
  const all = Math.log((h1 + 5) / (h0 / 2 + 5));

  const who = [], X = [], y = months.map(() => []);
  for (const c of tl.list) {
    let i = -1;
    while (i + 1 < c.t.length && c.t[i + 1] < t) i++;
    if (i < 0 || c.exit < t) continue;
    const age = (t - c.t[i]) / MONTH;
    if (age >= OPEN) continue;
    const e = c.e[i], before = c.e[i - 1], gaps = [];
    for (let k = 1; k <= i; k++) gaps.push((c.t[k] - c.t[k - 1]) / MONTH);
    let total = 0;
    for (let k = 0; k <= i; k++) total += c.rounds[k].amountEur || 0;
    const mine = c.ever[i], rates = mine.map((k) => follow(k, 6)), given = c.support.filter((d) => d < t && d > t - OPEN * MONTH);
    const med = middle.get(Number.isNaN(e.stage) ? -1 : e.stage);
    X.push([
      age, gaps.length ? gaps.at(-1) : NaN, gaps.length ? age / Math.max(1, mean(gaps)) : NaN,
      e.size, med === undefined ? NaN : e.size - med, before ? e.size - before.size : NaN, total ? Math.log10(total) : NaN,
      e.stage, i + 1, mine.length,
      mean(rates), rates.length ? Math.max(...rates) : 0,
      Math.log1p(mine.reduce((m, k) => Math.max(m, year[k]), 0)), mean(e.by.map((k) => Math.log1p(year[k]))), Math.log1p(e.by.reduce((m, k) => Math.max(m, ever[k]), 0)),
      mean(e.sectors.map((k) => follow(k, 30))), follow(e.country, 30), e.city >= 0 ? follow(e.city, 20) : 0,
      mean(e.sectors.map(heat)), heat(e.country), all,
      new Date(t).getUTCFullYear() - c.born, given.length ? (t - Math.max(...given)) / MONTH : NaN, e.sectors.length,
    ]);
    who.push({ c, i, age });
    const next = c.t[i + 1] ?? Infinity;
    months.forEach((m, k) => y[k].push(t + m * MONTH > until ? -1 : next < t + m * MONTH ? 1 : 0));
  }
  return { t, who, X, y, follow, heat, year };
}

// Learns from the days whose months were over on day `t`: one model for all, and one
// for the young ones. shots: kept snapshots, by day.
function learn(tl, t, how = {}) {
  const shots = how.shots || new Map(), all = teach(tl, t, { ...how, shots });
  return all && { all, young: teach(tl, t, { ...how, shots, keep: YOUNG }) };
}
function teach(tl, t, { months = 6, shots = new Map(), lines = 2000, keep, ...how } = {}) {
  const cols = FACTS.map(() => []), yes = [], weight = [];
  for (let back = months; back <= YEARS * 12; back += STEP) {
    const d = Math.round((t - back * MONTH) / DAY) * DAY, id = `${d} ${months}`;
    if (!shots.has(id)) { const s = snapshot(tl, d, { months: [months] }); shots.set(id, { X: s.X, y: s.y[0] }); }
    const s = shots.get(id), w = 0.5 ** ((t - d) / HALF);
    for (let i = 0; i < s.X.length; i++) { if (keep && !keep(s.X[i])) continue; for (let f = 0; f < FACTS.length; f++) cols[f].push(s.X[i][f]); yes.push(s.y[i]); weight.push(w); }
  }
  if (yes.length < lines || !yes.includes(1)) return null;
  return train(cols.map((c) => Float32Array.from(c)), Uint8Array.from(yes), Float64Array.from(weight), how);
}

// Every open startup on day t with its chance, the likeliest first.
function rank(tl, model, t, { why = false } = {}) {
  const s = snapshot(tl, t);
  const list = s.who.map((w, i) => {
    const moved = why ? new Float64Array(FACTS.length) : null, z = predict(model.young && isYoung(s.X[i]) ? model.young : model.all, s.X[i], moved);
    return { ...w, key: w.c.key, round: w.c.rounds[w.i], n: w.i + 1, x: s.X[i], z, chance: chance(z), ...(why ? { moved } : {}) };
  });
  return Object.assign(list.sort((a, b) => b.z - a.z || (a.key < b.key ? -1 : 1)), { snap: s });
}



module.exports = { FACTS, MONTH, OPEN, REST, timeline, snapshot, learn, rank };
