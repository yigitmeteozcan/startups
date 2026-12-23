// Who may raise next -> data/raise.json (and `raiseSoon` on portfolio startups).
//
// A guess from the past: of all companies in data/funding.json that were at the
// same point after a round, how many announced another one in the next months?
// Then more or less often for what is known about them: how many rounds before,
// the size of the last one, the sector, how many investors and how active those
// are. No other facts go in. A learned model (odds.js) looks at the same rounds,
// and at the country, the city and how soon other startups of the same investors
// came back. The guess is the middle of the two: tested on 13 days in the past it
// sorted startups better than counting alone on all of them.
//
// The guess is tested the way it would have been used: on seven days in the past
// it may only know what was known that day, and what happened next is counted.
// From now on the first list of every month is also kept in
// data/raise-log.json and never changed, so anybody can see how it did.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { model: learned, named } = require('./odds');

const DAY = 86400000;
const MONTH = DAY * 30.44;
const MONTHS = 6; // how far ahead it looks
const STEP = 3; // months in one step of the curve
const STEPS = 13;
const SAME_ROUND = 45 * DAY; // reports this close together are one round
const ACTIVE = 25; // rounds that make an investor an active one
const DAMP = 0.7; // the facts overlap: a large round often has many investors
const TOP = 100;
const PER_PHASE = 400; // startups listed for each phase
const TEST_DAYS_BACK = [18, 16, 14, 12, 10, 8, 6]; // months before the newest round
const NOT_EQUITY = new Set(['Grant', 'Debt', 'Crowdfunding']);
const LATE = 36; // months: older than that says nothing any more

const at = (day) => Date.parse(`${day}T00:00:00Z`);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);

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
function phase(r) {
  if (/^(pre-)?seed$|^early vc$/i.test(r.stage || '')) return 'early';
  if (/^series a$/i.test(r.stage || '')) return 'a';
  if (/^series [b-z]|growth|late/i.test(r.stage || '')) return 'later';
  return (r.amountEur || 0) < 5e6 ? 'early' : r.amountEur < 2e7 ? 'a' : 'later';
}

const size = (eur) => (!eur ? 'unknown' : eur < 5e5 ? '<0.5M' : eur < 1.5e6 ? '<1.5M' : eur < 5e6 ? '<5M' : eur < 2e7 ? '<20M' : '20M+');

// What a guess may look at, for the n-th round of a company.
function facts(round, n, active) {
  const backers = named(round).length;
  return [
    `rounds ${Math.min(n, 3)}`,
    `size ${size(round.amountEur)}`,
    `sector ${(round.sectors || [])[0] || ''}`,
    `backers ${backers === 0 ? 0 : backers < 3 ? 1 : backers < 6 ? 3 : 6}`,
    `active ${named(round).some((x) => active.has(x))}`,
  ];
}

// Every round and what came after it, as far as it was known on `day`.
function learn(companies, day) {
  const seen = new Map();
  for (const list of companies.values()) for (const r of list) if (at(r.date) < day) for (const x of named(r)) seen.set(x, (seen.get(x) || 0) + 1);
  const active = new Set([...seen].filter(([, n]) => n >= ACTIVE).map(([x]) => x));

  const spells = [];
  for (const [key, list] of companies) {
    const known = list.filter((r) => at(r.date) < day);
    known.forEach((round, i) => {
      const next = known[i + 1];
      spells.push({ key, round, n: i + 1, facts: facts(round, i + 1, active), age: ((next ? at(next.date) : day) - at(round.date)) / MONTH, again: Boolean(next) });
    });
  }
  const step = (age) => Math.min(STEPS - 1, Math.floor(age / STEP));
  const curve = Array.from({ length: STEPS }, () => [0, 0]); // [time at risk, new rounds]
  for (const s of spells) {
    const last = step(s.age);
    for (let i = 0; i < last; i++) curve[i][0] += 1;
    curve[last][0] += 0.5;
    if (s.again) curve[last][1] += 1;
  }
  const base = curve.map(([time, n]) => (time ? n / time : 0));

  // How often each fact went with a new round, against what its age alone says.
  const tally = new Map();
  for (const s of spells) {
    const last = step(s.age);
    let expected = 0;
    for (let i = 0; i <= last; i++) expected += (i < last ? 1 : 0.5) * base[i];
    for (const f of s.facts) {
      const t = tally.get(f) || [0, 0];
      t[0] += s.again ? 1 : 0;
      t[1] += expected;
      tally.set(f, t);
    }
  }
  const factor = (f) => {
    const [n, expected] = tally.get(f) || [0, 0];
    return (n + 6) / (expected + 6);
  };
  const counted = (s, months = MONTHS) => {
    const k = s.facts.reduce((x, f) => x * factor(f) ** DAMP, 1);
    let none = 1;
    for (let m = 0; m < months; m += STEP) none *= 1 - Math.min(0.8, base[step(s.age + m)] * k);
    return 1 - none;
  };
  // The middle of what counting says and what the model has learned.
  const odds = learned(companies, day);
  spells.forEach((s, i) => { s.x = odds.spells[i].x; });
  const inside = (p) => Math.log(Math.min(1 - 1e-4, Math.max(1e-4, p)) / (1 - Math.min(1 - 1e-4, Math.max(1e-4, p))));
  const chance = (s, months = MONTHS) => (odds.weights ? 1 / (1 + Math.exp(-(inside(counted(s, months)) + inside(odds.chance(s, months))) / 2)) : counted(s, months));
  // The last round of every company, still waiting for the next one.
  const open = spells.filter((s) => !s.again && s.age < LATE);
  return { base, factor, chance, counted, share: odds.share, open, spells, active };
}

// Equal chances are ordered by a fixed shuffle. The order of the file would
// give the future away: companies that raised lately are at its top.
const shuffle = (key) => crypto.createHash('md5').update(String(key)).digest('hex');
const ranked = (model) => model.open
  .map((s) => ({ ...s, chance: model.chance(s), tie: shuffle(s.key) }))
  .sort((a, b) => b.chance - a.chance || (a.tie < b.tie ? -1 : 1));

function raisedAfter(companies, key, day, months = MONTHS) {
  return (companies.get(key) || []).find((r) => at(r.date) >= day && at(r.date) < day + months * MONTH) || null;
}

// The lists as they would have been on the days of the test.
const pastLists = (companies, newest) => TEST_DAYS_BACK.map((back) => {
  const day = at(iso(newest - back * MONTH)), model = learn(companies, day);
  return { day, list: ranked(model), simple: ranked({ open: model.open, chance: model.counted }) };
});

// Of one startup that raised and one that didn't: how often is the right one higher up?
function pairs(list, hit) {
  let right = 0, yes = 0, no = 0;
  for (let i = list.length - 1; i >= 0; i--) if (hit(list[i])) { yes++; right += no; } else no++;
  return yes && no ? right / (yes * no) : 0;
}

function backtest(companies, newest, only, past = pastLists(companies, newest)) {
  const rows = past.map(({ day, list: whole, simple }) => {
    const mine = (s) => !only || phase(s.round) === only;
    const list = whole.filter(mine);
    const hit = (s) => raisedAfter(companies, s.key, day);
    const top = list.slice(0, TOP);
    return {
      pairs: pairs(list, hit),
      counting: pairs(simple.filter(mine), hit),
      countingHits: simple.filter(mine).slice(0, TOP).filter(hit).length,
      date: iso(day),
      top: top.length,
      hits: top.filter(hit).length,
      said: top.reduce((n, s) => n + s.chance, 0),
      all: list.length,
      allHits: list.filter(hit).length,
    };
  }).filter((r) => r.top === TOP);
  const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  return {
    months: MONTHS,
    top: TOP,
    rate: pct(sum('hits'), sum('top')),
    said: pct(sum('said'), sum('top')),
    usual: pct(sum('allHits'), sum('all')),
    pairs: pct(sum('pairs'), rows.length), // a coin would get 50
    counting: { rate: pct(sum('countingHits'), sum('top')), pairs: pct(sum('counting'), rows.length) }, // without the learned model
    days: rows.map((r) => ({ date: r.date, hits: r.hits, of: r.top, usual: pct(r.allHits, r.all) })),
  };
}

// Share of rounds followed by another one within 18 months, by sector. Rounds
// whose 18 months aren't over count for the time they had (Kaplan-Meier).
function bySector(spells) {
  const groups = new Map();
  for (const s of spells) {
    const k = (s.round.sectors || [])[0];
    if (!k) continue;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(s);
  }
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

// Why, in words a person can check. Facts first, what they usually mean second.
function reasons(s, model) {
  const r = s.round;
  const out = [`Last raised ${monthsAgo(s.age)}`];
  if (s.n > 1) out.push(`${s.n} rounds since 2024`);
  const known = named(r).filter((x) => model.active.has(x));
  // An investor whose startups came back clearly sooner than the time alone says.
  const quick = named(r).map((x) => [x, model.share('investor', x, -1)]).filter(([x, v]) => v >= 0.35 && model.active.has(x)).sort((a, b) => b[1] - a[1])[0];
  if (quick) out.push(`backed by ${quick[0]}, whose startups often raise again soon${known.length > 1 ? `, and by ${known.find((x) => x !== quick[0])}` : ''}`);
  else if (known.length) out.push(`backed by ${known.slice(0, 2).join(' and ')}`);
  const sector = (r.sectors || [])[0];
  if (sector && model.factor(`sector ${sector}`) >= 1.25) out.push(`${sector === 'Semiconductors' ? 'Chip' : sector} startups come back sooner than most`);
  return out;
}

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

function buildRaise({ funding, companies = [], log = [], now = new Date() }) {
  const by = group(funding);
  const newest = Math.max(...[...by.values()].map((l) => at(l[l.length - 1].date)));
  if (!Number.isFinite(newest)) return null;
  const day = newest + DAY;
  const model = learn(by, day);
  const past = pastLists(by, day);
  const test = backtest(by, day, '', past);
  const byPhase = Object.fromEntries(['early', 'a', 'later'].map((x) => [x, (({ rate, said, usual }) => ({ rate, said, usual }))(backtest(by, day, x, past))]));
  const ours = new Map(companies.map((c) => [c.id, c]));

  const list = ranked(model).filter((s) => !(s.round.portfolio || []).some((id) => ours.has(id) && over(ours.get(id))));
  const usual = test.usual / 100 || list.reduce((n, s) => n + s.chance, 0) / (list.length || 1);
  const row = (s) => {
    const r = s.round;
    return {
      company: r.company,
      ...((r.portfolio || []).length ? { id: r.portfolio[0], accelerators: r.accelerators || [] } : {}),
      country: r.country || '',
      city: r.city || '',
      sectors: r.sectors || [],
      chance: Math.round(100 * s.chance),
      times: Math.round((10 * s.chance) / usual) / 10,
      last: { date: r.date, stage: r.stage || '', amountEur: r.amountEur || null, investors: (r.investors || []).slice(0, 6), url: r.url },
      rounds: s.n,
      phase: phase(r),
      why: reasons(s, model),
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
    for (const id of s.round.portfolio || []) if (!soon.has(id)) soon.set(id, { months: MONTHS, chance: Math.round(100 * s.chance), times: Math.round((10 * s.chance) / usual) / 10 });
  }
  const left = { early: PER_PHASE, a: PER_PHASE, later: PER_PHASE };
  return {
    data: {
      generatedAt: now.toISOString(),
      source: 'Our estimate, from the rounds in the Tech.eu Funding Explorer (CC BY 4.0). Announced equity rounds in Europe since 2024 only. Not investment advice.',
      months: MONTHS,
      companies: list.length,
      test: { ...test, byPhase },
      record,
      sectors: bySector(model.spells),
      startups: list.filter((s) => left[phase(s.round)]-- > 0).map(row),
      justFinished: justFinished(companies, now.getTime()),
    },
    log: kept,
    soon,
  };
}

// Writes the files and puts `raiseSoon` on the startups it is true for.
function writeRaise(base, companies, { funding, now = new Date() } = {}) {
  const logFile = path.join(base, 'raise-log.json');
  const built = buildRaise({ funding, companies, log: readJson(logFile, []), now });
  for (const c of companies) delete c.raiseSoon;
  if (!built) return null;
  for (const c of companies) if (built.soon.has(c.id)) c.raiseSoon = built.soon.get(c.id);
  fs.writeFileSync(path.join(base, 'raise.json'), JSON.stringify(built.data));
  fs.writeFileSync(logFile, `${JSON.stringify(built.log)}\n`);
  return built.data;
}

module.exports = { phase, MONTHS, TOP, group, learn, ranked, backtest, bySector, justFinished, buildRaise, writeRaise };
