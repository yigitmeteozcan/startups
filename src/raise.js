// Who may raise next -> data/raise.json (and `raiseSoon` on portfolio startups).
//
// The odds that a startup announces a new equity round in the next months, from
// a model (src/forecast.js) that learned from every European round since the
// 1990s: how long ago the last one was and how that compares with the startup's
// own pace, its size, who paid and how often their other startups raised again,
// how busy the sector and the country are.
//
// Who raised in the last six months is left out: true or not, nobody needs to hear that
// a startup which just closed a round may raise again.
//
// The model is tested the way it would have been used: on thirteen days in the past
// it may only know what was known that day, and what happened next is counted.
// The model and its test are in data/raise-model.json: learned again once a week,
// tested again once a month. The first list of every month is also kept in
// data/raise-log.json and never changed, so anybody can see how it did.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const F = require('./forecast');
const { investorKey, oneSpelling } = require('./funds');
const { readPast, readExits } = require('./past-rounds');

const DAY = 86400000;
const MONTH = F.MONTH;
const MONTHS = 6; // how far ahead it looks
const LONG = 12; // and the second answer
const SAME_ROUND = 45 * DAY; // reports this close together are one round
const ACTIVE = 25; // rounds that make an investor an active one
const TOP = 100;
const PER_PHASE = 400; // startups listed for each phase
const TEST_DAYS_BACK = [18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6]; // months before the newest round
const LEARN_AGAIN = 7, TEST_AGAIN = 30; // days
const TREES = { trees: 140, rate: 0.045, rows: 0.5, facts: 0.5 };
const NOT_EQUITY = new Set(['Grant', 'Debt', 'Crowdfunding']);

const at = (day) => Date.parse(`${day}T00:00:00Z`);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);
const named = (r) => (r.investors || []).filter((x) => !/investors?$|angels?$|undisclosed/i.test(x));

function group(rounds) {
  const by = new Map();
  for (const r of rounds) {
    if (!r || !r.date || NOT_EQUITY.has(r.stage)) continue;
    const key = r.companyId || r.company;
    if (!by.has(key)) by.set(key, []);
    by.get(key).push(r);
  }
  for (const [key, list] of by) {
    list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    by.set(key, list.filter((r, i) => !i || (at(r.date) - at(list[i - 1].date) > SAME_ROUND && !list.slice(0, i).some((x) => reportedAgain(x, r)))));
  }
  return new Map([...by].sort((a, b) => (a[0] < b[0] ? -1 : 1))); // the order of the file must not matter
}

// The same round, reported a second time months later: the same amount, and most
// of the investors are the same.
function reportedAgain(first, r) {
  if (!first.amountEur || !r.amountEur || Math.abs(r.amountEur / first.amountEur - 1) > 0.02 || at(r.date) - at(first.date) > 400 * DAY) return false;
  const a = named(first), b = named(r), both = a.filter((x) => b.includes(x)).length;
  return both > 0 && both >= Math.min(a.length, b.length) / 2;
}

// Where a company stands after its last round: by the name of the round, or by
// its size when nobody gave it a name.
// How far a startup is: the furthest stage it has reached, and never "early" with
// a lot of money behind it (a seed round can be €900M, a later one can be unnamed).
const STEPS = ['early', 'a', 'later'];
function phase(rounds) {
  const list = [].concat(rounds);
  const step = (r) => (/^series a$/i.test(r.stage || '') ? 1 : /^series [b-z]|growth|late/i.test(r.stage || '') ? 2 : 0);
  const total = list.reduce((n, r) => n + (r.amountEur || 0), 0);
  return STEPS[Math.max(...list.map(step), total >= 5e7 ? 2 : total >= 1.5e7 ? 1 : 0)];
}
const phaseOf = (s) => phase(s.c.rounds.slice(0, s.i + 1));


function raisedAfter(companies, key, day, months = MONTHS) {
  return (companies.get(key) || []).find((r) => at(r.date) >= day && at(r.date) < day + months * MONTH) || null;
}

// Of one startup that raised and one that didn't: how often is the right one higher up?
function pairs(list, hit) {
  let right = 0, yes = 0, no = 0;
  for (let i = list.length - 1; i >= 0; i--) if (hit(list[i])) { yes++; right += no; } else no++;
  return yes && no ? right / (yes * no) : 0;
}

// Someone calls ten startups on each of the test days: from the top of the list,
// or any ten. How often did at least one of the ten raise in the months after?
function calls(days, tries = 2000, picks = 10) {
  let seed = 7;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const share = (key) => {
    let some = 0, sum = 0;
    for (let i = 0; i < tries; i++) {
      const hits = days[i % days.length][key], left = new Set();
      while (left.size < Math.min(picks, hits.length)) left.add(Math.floor(rnd() * hits.length));
      const n = [...left].filter((k) => hits[k]).length;
      sum += n; if (n) some++;
    }
    return { some: pct(some, tries), each: Math.round((10 * sum) / tries) / 10 };
  };
  return { picks, list: share('top'), any: share('all') };
}

// The top of a list always looks a bit better than it is: of everybody the model
// liked, those it liked too much come first. So what it says is brought down to
// how often it came true, for each phase: `shrink` is the part of the lead over
// the usual rate that was real, `year` what a point of it is worth in a year.
function scaleOf(days, top) {
  return Object.fromEntries(STEPS.map((step) => {
    const sum = { n: 0, hits: 0, said: 0, all: 0, allHits: 0, ln: 0, long: 0, lall: 0, lallHits: 0 };
    for (const d of days) {
      const list = d.list.filter((x) => x.step === step), first = list.slice(0, top);
      sum.n += first.length; sum.all += list.length;
      for (const x of first) { sum.said += x.chance; sum.hits += x.hit; }
      for (const x of list) sum.allHits += x.hit;
      if (d.back >= LONG) { sum.ln += first.length; sum.lall += list.length; for (const x of first) sum.long += x.long; for (const x of list) sum.lallHits += x.long; }
    }
    if (!sum.n || !sum.ln) return [step, null];
    const usual = sum.allHits / sum.all, usualYear = sum.lallHits / sum.lall, real = sum.hits / sum.n - usual;
    return [step, {
      usual, usualYear,
      shrink: Math.min(1, Math.max(0.2, real / Math.max(0.001, sum.said / sum.n - usual))),
      year: Math.max(1, (sum.long / sum.ln - usualYear) / Math.max(0.001, real)),
    }];
  }));
}
function fair(chance, scale) {
  if (!scale) return { chance, year: null };
  const { usual, usualYear, shrink, year } = scale;
  if (chance <= usual) return { chance, year: (chance / usual) * usualYear };
  const now = usual + (chance - usual) * shrink;
  return { chance: now, year: usualYear + (now - usual) * year };
}

// Nobody who raised in the last months.
const listed = (list) => list.filter((s) => s.age >= F.REST);

// The lists as they would have been on the days of the test, against what came
// next. Each day is brought down (`scaleOf`) by the other days only.
function backtest(tl, companies, newest, { how = TREES, shots, top = TOP } = {}) {
  const days = TEST_DAYS_BACK.map((back) => {
    const day = at(iso(newest - back * MONTH)), model = F.learn(tl, day, { months: MONTHS, shots, ...how });
    return model && { day, back, list: listed(F.rank(tl, model, day)).map((s) => ({ key: s.key, chance: s.chance, step: phaseOf(s), hit: raisedAfter(companies, s.key, day) ? 1 : 0, long: raisedAfter(companies, s.key, day, LONG) ? 1 : 0 })) };
  }).filter(Boolean);
  if (!days.length) return null;
  const said = days.map((d) => {
    const scale = scaleOf(days.filter((x) => x !== d), top);
    return { ...d, list: d.list.map((x) => ({ ...x, ...(({ chance, year }) => ({ chance, year }))(fair(x.chance, scale[x.step])) })).sort((a, b) => b.chance - a.chance) };
  });
  const measure = (only) => {
    const rows = said.map(({ day, back, list: whole }) => {
      const list = whole.filter((x) => !only || x.step === only), first = list.slice(0, top), sum = (l, k) => l.reduce((n, x) => n + x[k], 0);
      return {
        date: iso(day), top: first.length, all: list.length, hits: sum(first, 'hit'), allHits: sum(list, 'hit'), said: sum(first, 'chance'), pairs: pairs(list, (x) => x.hit),
        ...(back >= LONG ? { longTop: first.length, longHits: sum(first, 'long'), longSaid: sum(first, 'year'), longAll: list.length, longAllHits: sum(list, 'long') } : {}),
        draw: { top: first.map((x) => x.hit), all: list.map((x) => x.hit) },
      };
    }).filter((r) => r.top === top);
    const sum = (k) => rows.reduce((n, r) => n + (r[k] || 0), 0);
    return { rows, months: MONTHS, top, rate: pct(sum('hits'), sum('top')), said: pct(sum('said'), sum('top')), usual: pct(sum('allHits'), sum('all')), pairs: pct(sum('pairs'), rows.length), long: { months: LONG, rate: pct(sum('longHits'), sum('longTop')), said: pct(sum('longSaid'), sum('longTop')), usual: pct(sum('longAllHits'), sum('longAll')) } };
  };
  const told = (only) => {
    const { rows, months, top: _, ...rest } = measure(only);
    // pairs: a coin would get 50
    return { ...rest, calls: rows.length ? calls(rows.map((r) => r.draw)) : null, days: rows.map((r) => ({ date: r.date, hits: r.hits, of: r.top, usual: pct(r.allHits, r.all) })) };
  };
  const whole = told('');
  if (!whole.days.length) return null;
  return {
    months: MONTHS, top, rest: F.REST,
    ...whole,
    byPhase: Object.fromEntries(STEPS.map((x) => [x, told(x)])),
    scale: scaleOf(days, top),
  };
}

// The stored model while it is fresh, else a new one from everything known by `day`.
function modelFor(tl, companies, day, stored, { how = TREES, top = TOP } = {}) {
  const age = (k) => (stored && stored[k] ? (day - at(stored[k])) / DAY : Infinity);
  const same = stored && stored.model && stored.model.all && JSON.stringify(stored.facts) === JSON.stringify(F.FACTS);
  if (same && age('learned') <= LEARN_AGAIN && age('tested') <= TEST_AGAIN) return stored;
  const shots = new Map();
  const next = same && age('learned') <= LEARN_AGAIN ? stored : { model: F.learn(tl, day, { months: MONTHS, shots, ...how }), learned: iso(day) };
  if (!next.model) return null;
  const keep = same && age('tested') <= TEST_AGAIN;
  return { note: 'Boosted trees, made by src/raise.js and src/forecast.js, one model for all and one for startups before a Series A: each node is [fact, limit, unknown goes left, left, right, value].', facts: F.FACTS, learned: next.learned, tested: keep ? stored.tested : iso(day), test: keep ? stored.test : backtest(tl, companies, day, { how, shots, top }), model: next.model };
}

// Share of rounds followed by another one within 18 months, by sector, over the
// last six years. Rounds whose 18 months aren't over count for the time they had
// (Kaplan-Meier).
function bySector(companies, day) {
  const groups = new Map();
  for (const list of companies.values()) list.forEach((r, i) => {
    const k = (r.sectors || [])[0], t = at(r.date);
    if (!k || t >= day || t < day - 72 * MONTH) return;
    const next = list[i + 1] && at(list[i + 1].date) < day ? list[i + 1] : null;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push({ age: ((next ? at(next.date) : day) - t) / MONTH, again: !!next });
  });
  const rows = [];
  for (const [sector, list] of groups) {
    if (list.length < 120) continue;
    let left = 1;
    for (let m = 0; m < 18; m++) {
      const risk = list.filter((s) => s.age >= m).length;
      const next = list.filter((s) => s.again && s.age >= m && s.age < m + 1).length;
      if (risk) left *= 1 - next / risk;
    }
    rows.push({ sector, within18Months: Math.round(1000 * (1 - left)) / 10, rounds: list.length });
  }
  return rows.sort((a, b) => b.within18Months - a.within18Months);
}

const monthsAgo = (age) => (age < 1.5 ? 'a month ago' : age < 23.5 ? `${Math.round(age)} months ago` : age < 26 ? 'two years ago' : `${(age / 12).toFixed(1).replace('.0', '')} years ago`);
const euros = (n) => (n >= 1e9 ? `€${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `€${(n / 1e6).toFixed(n < 1e7 ? 1 : 0).replace('.0', '')}M` : `€${Math.round(n / 1e3)}K`);
const more = (z) => Math.round((Math.exp(z) - 1) * 100); // 0.3 -> 35 (% more)

// Why, in words a person can check: what is true of this startup, and only when
// it moved the odds up.
function reasons(s, tl, snap) {
  const r = s.round, x = Object.fromEntries(F.FACTS.map((k, i) => [k, s.x[i]])), up = Object.fromEntries(F.FACTS.map((k, i) => [k, s.moved[i]]));
  const out = [`Last raised ${monthsAgo(s.age)}`], lift = (...k) => k.reduce((n, a) => n + up[a], 0);
  if (s.n > 1) {
    const sum = s.c.rounds.slice(0, s.i + 1).reduce((n, q) => n + (q.amountEur || 0), 0);
    out.push(`${s.n} rounds so far${sum ? `, ${euros(sum)} in all` : ''}`);
    if (x.gap >= 3 && x.gap <= 36 && x.pace >= 0.6 && lift('gap', 'pace') > 0.1) out.push(`the last time it took ${Math.round(x.gap)} months to the next one`);
  }
  // An investor whose startups raise again clearly more often than others.
  const k = (n) => tl.inv(n), backers = named(r).filter((n) => snap.year[k(n)] >= 3);
  const quick = backers.map((n) => [n, snap.follow(k(n), 6)]).filter((q) => q[1] >= 0.3).sort((a, b) => b[1] - a[1])[0];
  if (quick) out.push(`backed by ${quick[0]}, whose startups raise again ${more(quick[1])}% more often than usual`);
  else { const busy = backers.map((n) => [n, snap.year[k(n)]]).filter((q) => q[1] >= 10).sort((a, b) => b[1] - a[1])[0]; if (busy) out.push(`backed by ${busy[0]}, ${busy[1]} rounds in the last year`); }
  const sector = (r.sectors || [])[0];
  if (sector && lift('sector', 'sectorHeat') > 0.05) {
    const hot = tl.investors.get(`s${sector}`), heat = snap.heat(hot), often = snap.follow(hot, 30);
    if (heat >= 0.15) out.push(`${sector} rounds are up ${more(heat)}% in the last half year`);
    else if (often >= 0.12) out.push(`${sector} startups raise again ${more(often)}% more often than usual`);
  }
  if (Number.isFinite(x.support) && x.support < 18 && up.support > 0.03) out.push(`got a grant, a loan or crowdfunding ${monthsAgo(x.support)}`);
  return out;
}

const shuffle = (key) => crypto.createHash('md5').update(String(key)).digest('hex');

// Startups of the newest cohorts without a round we know of: they usually
// raise right after the programme, before any database has them.
const SEASON = { winter: 0, spring: 3, summer: 6, fall: 9 };
function justFinished(companies, now) {
  const out = [];
  for (const c of companies) {
    const m = /\b(Winter|Spring|Summer|Fall)\s+(20\d\d)\b/i.exec(c.program || '');
    if (!m || (c.rounds || []).length || c.isExit || c.listed === false || /inactive|acquired|public|closed/i.test(c.status || '')) continue;
    const start = Date.UTC(Number(m[2]), SEASON[m[1].toLowerCase()], 1);
    const age = (now - start) / MONTH;
    if (age < 1 || age > 7) continue; // still far from a demo day, or long past it
    out.push({ id: c.id, name: c.name, description: String(c.description || '').slice(0, 160), program: c.program, source: c.source, country: c.country || '', themes: c.tags || [], start: iso(start) });
  }
  return out.sort((a, b) => (a.start > b.start ? -1 : a.start < b.start ? 1 : 0) || (shuffle(a.id) < shuffle(b.id) ? -1 : 1)).map(({ start, ...x }) => x);
}

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) {
    return fallback;
  }
};

// Closed, sold and listed companies don't raise like this any more.
const over = (c) => c.isExit || c.listed === false || /inactive|acquired|public|closed/i.test(c.status || '') || c.websiteStatus === 'gone';

function buildRaise({ funding, past = [], exits = [], companies = [], log = [], model: stored = null, now = new Date(), how = TREES, top = TOP }) {
  const had = new Set(funding.map((r) => r.id).filter(Boolean)), all = oneSpelling([...past.filter((r) => !had.has(r.id)), ...funding]);
  const by = group(all);
  const newest = Math.max(...[...by.values()].map((l) => at(l[l.length - 1].date)));
  if (!Number.isFinite(newest)) return null;
  const day = newest + DAY;
  const tl = F.timeline({ companies: by, all, exits, investorKey, named });
  const model = modelFor(tl, by, day, stored, { how, top });
  if (!model || !model.test) return null;
  const test = model.test;
  const ours = new Map(companies.map((c) => [c.id, c]));

  const whole = F.rank(tl, model.model, day, { why: true }), snap = whole.snap;
  const list = listed(whole).filter((s) => !(s.round.portfolio || []).some((id) => ours.has(id) && over(ours.get(id))));
  const usual = test.usual / 100;
  for (const s of list) Object.assign(s, fair(s.chance, test.scale[phaseOf(s)]));
  list.sort((a, b) => b.chance - a.chance || (a.key < b.key ? -1 : 1));
  const row = (s) => {
    const r = s.round;
    return {
      company: r.company,
      ...((r.portfolio || []).length ? { id: r.portfolio[0], accelerators: r.accelerators || [] } : {}),
      country: r.country || '',
      city: r.city || '',
      sectors: r.sectors || [],
      chance: Math.round(100 * s.chance),
      ...(s.year ? { chance12: Math.round(100 * s.year) } : {}),
      times: Math.round((10 * s.chance) / usual) / 10,
      last: { date: r.date, stage: r.stage || '', amountEur: r.amountEur || null, investors: (r.investors || []).slice(0, 6), url: r.url },
      rounds: s.n,
      phase: phaseOf(s),
      why: reasons(s, tl, snap),
      url: r.companyUrl || r.url,
    };
  };

  // The first list of a month is written down once and then only looked at.
  const month = iso(now.getTime()).slice(0, 7);
  const kept = log.some((x) => x.month === month) ? log : [...log, {
    month, date: iso(now.getTime()), knownUntil: iso(newest), list: list.slice(0, TOP).map((s) => ({ key: s.key, company: s.round.company, chance: Math.round(100 * s.chance) })),
  }];
  const record = kept.map((x) => {
    const from = at(x.knownUntil) + DAY;
    const hits = x.list.map((c) => ({ c, r: raisedAfter(by, c.key, from) })).filter((y) => y.r);
    return { month: x.month, date: x.date, of: x.list.length, hits: hits.map(({ c, r }) => ({ company: c.company, date: r.date, stage: r.stage || '', amountEur: r.amountEur || null, url: r.url })) };
  });

  const soon = new Map(); // portfolio id -> the guess
  for (const s of list) {
    if (s.chance < 1.5 * usual) break;
    for (const id of s.round.portfolio || []) if (!soon.has(id)) soon.set(id, { months: MONTHS, chance: Math.round(100 * s.chance), times: Math.round((10 * s.chance) / usual) / 10, phase: phaseOf(s) });
  }
  const left = { early: PER_PHASE, a: PER_PHASE, later: PER_PHASE };
  return {
    data: {
      generatedAt: now.toISOString(),
      source: 'Our estimate, learned from the rounds in the Tech.eu Funding Explorer (CC BY 4.0). Announced equity rounds in Europe only. Not investment advice.',
      months: MONTHS,
      companies: list.length,
      test,
      learned: { on: model.learned, rounds: all.length, tested: model.tested },
      record,
      sectors: bySector(by, day),
      startups: list.filter((s) => left[phaseOf(s)]-- > 0).map(row),
      justFinished: justFinished(companies, now.getTime()),
    },
    log: kept,
    soon,
    model,
  };
}

// Writes the files and puts `raiseSoon` on the startups it is true for.
function writeRaise(base, companies, { funding, now = new Date(), root = path.dirname(base), how, top } = {}) {
  const logFile = path.join(base, 'raise-log.json'), modelFile = path.join(base, 'raise-model.json');
  const stored = readJson(modelFile, null);
  const built = buildRaise({ funding, past: readPast(root), exits: readExits(root), companies, log: readJson(logFile, []), model: stored, now, how, top });
  for (const c of companies) delete c.raiseSoon;
  if (!built) return null;
  for (const c of companies) if (built.soon.has(c.id)) c.raiseSoon = built.soon.get(c.id);
  fs.writeFileSync(path.join(base, 'raise.json'), JSON.stringify(built.data));
  fs.writeFileSync(logFile, `${JSON.stringify(built.log)}\n`);
  if (built.model !== stored) fs.writeFileSync(modelFile, `{${Object.entries(built.model).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}}\n`);
  return built.data;
}

module.exports = { phase, MONTHS, TOP, group, named, backtest, calls, bySector, justFinished, buildRaise, writeRaise };
