// data/funds.json: what each investor has actually backed in Europe since 2024,
// counted from the rounds in data/funding.json (Tech.eu, CC BY 4.0). It powers
// "start from a real fund" on the thesis page and the investor directory.
//
// This is a fund's track record in one public source, not its stated strategy.

const fs = require('fs');
const path = require('path');
const { fold, themesOf, STAGE_OF } = require('../docs/match');
const { oneRoundEach } = require('./unique');

const { SAME, KNOWN_AS } = require('./data/investors');

const MIN_ROUNDS = 3;

// "existing shareholders", "undisclosed investors", "family offices"…: any
// number of these adjectives followed by one of these nouns, and nothing else.
const GENERIC = new RegExp(
  '^(?:(?:an?|the|its|all|our|some|several|various|numerous|other|undisclosed|unnamed|unknown|existing|new|previous|current|prior|former|historic|historical|additional|early|renowned|established|senior|retail|financial|group of|pool of|consortium of|network of|members of|investment|venture|startup|strategic|individual|institutional|international|local|global|foreign|european|german|french|british|swiss|private|professional|industry|company|industrial|leading|prominent|notable|public|corporate|experienced|high net worth|and|of|from) )*' +
  '(?:investors?|shareholders?|owners?|backers?|supporters?|customers?|users|executives?|experts?|leaders|specialists?|veterans|insiders|team|syndicates?|consortium|capitalists?|financing|angels?|angel investors?|business ang(?:el|le)s?|angel syndicates?|family offices?|vcs?|funds?|entrepreneurs?|founders?|employees|management(?: team)?|partners?|banks|individuals?|crowd|crowdfunding|private equity|friends(?: and family)?|grants?|others?|undisclosed|unknown|n a)$',
);
// The same with more words around it, for what is not written like a name:
// "six international banks" is nobody, "British Business Bank" and "50 Partners" are.
const WIDER = new RegExp(
  '^(?:(?:an?|the|its|all|our|some|several|various|numerous|multiple|many|\\d+(?= (?:additional|other|more|new) )|two|three|four|five|six|single|other|others|undisclosed|unnamed|anonymous|unknown|existing|new|previous|current|prior|former|ex|historic|historical|additional|early|key|major|top tier|leading|prominent|notable|renowned|established|seasoned|serial|senior|high profile|c level|c suite|wealthy|' +
  'retail|financial|informal|operative|credit|commercial|group of|pool of|consortium of|network of|members of|investment|venture|venture capital|startup|strategic|individual|institutional|specialist|entrepreneurial|dual use|international|domestic|national|regional|local|global|foreign|european|nordic|german|french|british|uk|us|us based|american|silicon valley|swiss|austrian|dutch|belgian|italian|swedish|norwegian|danish|finnish|spanish|estonian|turkish|japanese|israeli|' +
  'private|professional|experienced|industry|company|company s|industrial|public|corporate|business|family|angel|founding|bank|banking|crowd|high net worth|fintech|insurtech|and|of|from|s) )*' +
  '(?:investors?|shareholders?|owners?|backers?|supporters?|customers?|subscribers|users|executives?|experts?|leaders|specialists?|veterans|insiders|stakeholders|team|syndicates?|consortium|capitalists?|financing|angels?|angel investors?|bus(?:iness|ienss) ang(?:el|le)s?|angel syndicates?|angel networks?|family offices?|families|family members|businesses|vcs?|venture capital|funds?|entrepreneurs?|founders?|co founders|employees|management(?: team)?|partners?|private equity firms|institutions|entities|banks?|individuals?|crowd|crowdfunding|private equity|private placement|private capital increase|private investment|funding|friends(?: and family| family)?|family(?: and)? friends|grants?|others?|undisclosed|unknown|number of backers|n a)$',
);
const LIKE_A_NAME = /^(?!(?:Existing|New|Other|Unnamed|Undisclosed|Several|Prominent|Strategic|Private) )(?:[\p{Lu}\d][^\s]*[\s.]+)+(?:Partners|VC|Fund|Bank|Capital)$/u;
// Real funds whose names happen to read like that.
const NOT_GENERIC = new Set(['anothervc', 'europeaninvestmentfund', 'venturefriends', 'specialistvc', 'strategicinvestmentfund', 'globalmanagement']);
// Short forms that appear next to the full name.
const ALIAS = { eicfund: 'europeaninnovationcouncilfund', eic: 'europeaninnovationcouncil', eib: 'europeaninvestmentbank', ebrd: 'europeanbankforreconstructionanddevelopment', htgf: 'hightechgrunderfonds', a16z: 'andreessenhorowitz', zkb: 'zurcherkantonalbank' };

// One key per investor: "The British Business Bank" = "British Business Bank",
// "NRW.Bank" = "NRW.BANK", "CDP Venture Capital Sgr" = "CDP Venture Capital".
const investorKey = (name) => {
  const low = fold(name).trim();
  const known = KNOWN_AS.find(([re]) => re.test(low));
  if (known) return known[1];
  const key = low
    .replace(/\([^)]*\)/g, ' ')
    .replace(/^\s*the\s+/, '')
    .replace(/&/g, 'and')
    .replace(/\b(sgr|s\.?p\.?a|ltd|llp|gmbh|limited|inc)\b\.?/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, '');
  // "Point Nine Capital" is Point Nine: only for names somebody looked at.
  let short = low.replace(/\([^)]*\)/g, ' ').replace(/&/g, 'and').replace(/^\s*the\s+/, '').trim();
  for (let was = ''; was !== short;) { was = short; short = short.replace(/[\s.]+(?:ventures?|vc|capital|partners|fund|group|investments?|management|gmbh|ltd|limited|sgr|s\.?p\.?a)\.?$/, ''); }
  short = short.replace(/[^\p{L}\p{N}]+/gu, '');
  if (SAME.has(short)) return short;
  return ALIAS[key] || key || low;
};
const isGeneric = (name) => {
  const words = fold(name).replace(/[^\p{L}\p{N}+]+/gu, ' ').trim();
  return (GENERIC.test(words) || (WIDER.test(words) && !LIKE_A_NAME.test(String(name).trim()))) && !NOT_GENERIC.has(investorKey(name));
};
// "existing shareholders" is no investor to look up: it moves to a field of its own.
function named(r) {
  const all = (r.investors || []).map((x) => String(x).trim().replace(/^the (?=\p{Lu})/u, '').replace(/^Moon Ac:ve$/, 'Moon Active')).filter(Boolean);
  const others = [...new Set([...(r.unnamedInvestors || []), ...all.filter(isGeneric)])];
  const { unnamedInvestors, ...rest } = r;
  return { ...rest, investors: [...new Set(all.filter((x) => !isGeneric(x)))], ...(others.length ? { unnamedInvestors: others } : {}) };
}

const tally = (m, k) => m.set(k, (m.get(k) || 0) + 1);
const top = (m, n) => [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n);

// Home, founding year and website: from Wikidata, or from the investor's own site
// (src/investor-homes.js: only what that site confirmed).
const HOME = new Map(require('./data/investor-facts.json').investors.map((x) => [investorKey(x.name), x]));
const SAME_CITY = { 'New York City': 'New York' };
function homeOf(key, homes) {
  const { name, ...known } = HOME.get(key) || {}, own = homes.get(key) || {};
  const x = { ...known, ...own, ...Object.fromEntries(Object.entries(known).filter(([, v]) => v)) };
  if (x.city) x.city = SAME_CITY[x.city] || x.city;
  return Object.keys(x).length ? { home: x } : {};
}

const daysBefore = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10);
const part = (sorted, q) => sorted[Math.floor((sorted.length - 1) * q)];

// How a fund behaves, only counted: this year against the year before, the usual
// size, whom it backs again, and how many of its startups raised another round.
function habits(rounds, later, day) {
  const year = daysBefore(day, 365), before = daysBefore(day, 730);
  const sizes = rounds.map((r) => r.amountEur).filter((x) => x > 0).sort((a, b) => a - b);
  const startups = new Map();
  for (const r of rounds) { const k = whose(r); startups.set(k, [...(startups.get(k) || []), r.date].sort()); }
  // A year must have passed, so that the next round could happen.
  const old = [...startups].filter(([, d]) => d[0] <= year);
  const next = old.filter(([k, d]) => later.get(k) >= daysBefore(d[0], -90));
  return {
    lastYear: rounds.filter((r) => r.date > year).length,
    yearBefore: rounds.filter((r) => r.date > before && r.date <= year).length,
    ...(sizes.length > 4 ? { sizesEur: [part(sizes, 0.25), part(sizes, 0.75)] } : {}),
    startups: startups.size,
    again: [...startups.values()].filter((d) => d.length > 1).length,
    ...(old.length > 4 ? { raisedNext: [next.length, old.length] } : {}),
  };
}
const whose = (r) => r.companyId || `${fold(r.company)}|${r.country || ''}`;

// All it ever did, also before 2024: rounds, startups, first year, which of them
// were bought or went public after it came in, and which raised the most.
function wholeStory(all, exits) {
  const out = new Map(), sums = new Map(), names = new Map();
  for (const r of all) {
    const k = whose(r);
    names.set(k, r.company);
    if (!/^(Debt|Grant)$/.test(r.stage || '')) sums.set(k, (sums.get(k) || 0) + (r.amountEur || 0));
    for (const i of new Set((r.investors || []).filter((n) => !isGeneric(n)).map(investorKey))) {
      if (!out.has(i)) out.set(i, { rounds: 0, first: r.date, in: new Map() });
      const f = out.get(i);
      f.rounds++;
      if (r.date < f.first) f.first = r.date;
      if (!(f.in.get(k) < r.date)) f.in.set(k, r.date);
    }
  }
  const sold = new Map();
  for (const x of exits) if (x.companyId && !(sold.get(x.companyId) || {}).date) sold.set(x.companyId, x);
  return (key) => {
    const f = out.get(key);
    if (!f) return {};
    const gone = [...f.in].map(([k, d]) => [sold.get(k), d]).filter(([x, d]) => x && x.date > d).map(([x]) => x);
    const big = [...f.in.keys()].filter((k) => sums.get(k) >= 2e7).sort((a, b) => sums.get(b) - sums.get(a) || (a < b ? -1 : 1));
    return {
      all: { rounds: f.rounds, startups: f.in.size, since: Number(f.first.slice(0, 4)), exits: gone.length },
      ...(big.length ? { biggest: big.slice(0, 5).map((k) => [names.get(k), sums.get(k)]) } : {}),
      ...(gone.length ? { exits: gone.sort((a, b) => (b.type === 'ipo') - (a.type === 'ipo') || (b.valueEur || 0) - (a.valueEur || 0) || (a.date < b.date ? 1 : -1)).slice(0, 5).map((x) => [x.company, x.date.slice(0, 4), x.by || (x.type === 'ipo' ? 'IPO' : '')]) } : {}),
    };
  };
}

// Only a record without holes is shown on the site: at home somewhere, its own
// website, ten rounds or more and one in the last two years.
const isFull = (f, day) => !!(f.home && f.home.city && f.home.country && f.home.website && f.all && f.all.rounds >= 10 && f.last > daysBefore(day, 730) && f.themes.length && f.countries.length && f.stages.length && f.recent.length);

// past: rounds before these (src/past-rounds.js). homes: src/investor-homes.js.
function buildFunds(rounds, { min = MIN_ROUNDS, past = [], exits = [], homes = new Map() } = {}) {
  const funds = new Map();
  const story = wholeStory([...past, ...rounds], exits);
  const day = rounds.reduce((d, r) => (r.date > d ? r.date : d), '');
  const later = new Map(); // the last round of each startup, whoever paid
  for (const r of rounds) if (!(later.get(whose(r)) > r.date)) later.set(whose(r), r.date);
  for (const r of rounds) {
    const seen = new Set();
    for (const name of r.investors || []) {
      if (isGeneric(name)) continue;
      const key = investorKey(name);
      if (seen.has(key)) continue;
      seen.add(key);
      if (!funds.has(key)) funds.set(key, { names: new Map(), rounds: [] });
      const f = funds.get(key);
      tally(f.names, name);
      f.rounds.push(r);
    }
  }
  const nameOf = (key) => top(funds.get(key).names, 1)[0][0];
  const out = [];
  for (const [key, f] of funds) {
    if (f.rounds.length < min) continue;
    const themes = new Map(), countries = new Map(), stages = new Map(), others = new Map();
    for (const r of f.rounds) {
      for (const id of themesOf(r.sectors)) tally(themes, id);
      if (r.country) tally(countries, r.country);
      const s = STAGE_OF[fold(r.stage)];
      if (s) tally(stages, s[0]);
      for (const k of new Set((r.investors || []).filter((n) => !isGeneric(n)).map(investorKey))) if (k !== key) tally(others, k);
    }
    const sizes = f.rounds.map((r) => r.amountEur).filter((x) => x > 0).sort((a, b) => a - b);
    const names = top(f.names, 20).map((x) => x[0]);
    const newest = [...f.rounds].sort((a, b) => (a.date < b.date ? 1 : -1));
    const one = {
      name: names[0],
      ...(names.length > 1 ? { alsoWritten: names.slice(1) } : {}),
      ...homeOf(key, homes),
      ...story(key),
      rounds: f.rounds.length,
      ...habits(f.rounds, later, day),
      last: newest[0].date,
      medianEur: sizes.length ? sizes[Math.floor((sizes.length - 1) / 2)] : null,
      themes: top(themes, 8),
      countries: top(countries, 12),
      stages: top(stages, 5),
      accelerated: f.rounds.filter((r) => (r.portfolio || []).length).length,
      with: top(others, 40).filter((x) => x[1] > 1).slice(0, 5).map(([k, n]) => [nameOf(k), n]),
      recent: newest.slice(0, 3).map((r) => ({ company: r.company, date: r.date, url: r.url })),
    };
    out.push(isFull(one, day) ? { ...one, full: true } : one);
  }
  return out.sort((a, b) => b.rounds - a.rounds || (a.name < b.name ? -1 : 1));
}

function writeFunds(dataDir, rounds) {
  if (!(rounds || []).length) return [];
  const root = path.dirname(dataDir), { readPast, readExits } = require('./past-rounds'), { confirmed, loadInvestorSites } = require('./investor-homes');
  const now = oneRoundEach(rounds), had = new Set(now.map((r) => r.id));
  const past = oneRoundEach(readPast(root).filter((r) => !had.has(r.id)));
  const funds = buildFunds(now, { past, exits: readExits(root), homes: confirmed(loadInvestorSites(root)) });
  fs.writeFileSync(path.join(dataDir, 'funds.json'), `[\n${funds.map((f) => JSON.stringify(f)).join(',\n')}\n]\n`);
  // The complete ones, for the investor page and its cards, with their place among all.
  const full = funds.filter((f) => f.full).map(({ full: _, ...f }) => ({ ...f, rank: 1 + funds.filter((x) => x.rounds > f.rounds).length }));
  fs.writeFileSync(path.join(dataDir, 'investors.json'), `[\n${full.map((f) => JSON.stringify(f)).join(',\n')}\n]\n`);
  // Only the names, for the search on the home page: [name, rounds, last date, other spellings].
  fs.writeFileSync(path.join(dataDir, 'fund-names.json'), `[\n${funds.map((f) => JSON.stringify([f.name, f.rounds, f.last, ...(f.alsoWritten ? [f.alsoWritten] : [])])).join(',\n')}\n]\n`);
  return funds;
}

// data/raised.json: who raised but is in none of the portfolios, with the last
// round of each. The search says so instead of "nothing found".
function writeRaised(dataDir, rounds) {
  const last = new Map();
  for (const r of oneRoundEach(rounds || [])) {
    if ((r.portfolio || []).length || !r.company) continue;
    const k = r.companyId || r.company.toLowerCase();
    if (!last.has(k) || last.get(k)[1] < r.date) last.set(k, [r.company, r.date, r.amountEur || 0, r.stage || '', r.country || '']);
  }
  const rows = [...last.values()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? 1 : -1));
  if (rows.length) fs.writeFileSync(path.join(dataDir, 'raised.json'), `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
  return rows.length;
}

// The rounds with one spelling per investor, the one used most: what the rounds
// page counts and searches. data/funding.json keeps the words of the source.
function oneSpelling(rounds) {
  const names = new Map();
  for (const r of rounds) for (const n of r.investors || []) { const k = investorKey(n); if (!names.has(k)) names.set(k, new Map()); tally(names.get(k), n); }
  const best = new Map([...names].map(([k, m]) => [k, top(m, 1)[0][0]]));
  return rounds.map((r) => ((r.investors || []).length ? { ...r, investors: [...new Set(r.investors.map((n) => best.get(investorKey(n))))] } : r));
}

module.exports = { oneSpelling, buildFunds, writeFunds, writeRaised, investorKey, isGeneric, named };
