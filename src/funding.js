// Funding rounds: keeps data/funding.json (every European round since START;
// older rounds are never dropped) in sync with the Tech.eu Funding Explorer, and links rounds
// to the portfolio companies in this dataset.
//
// Linking is strict, because a wrong round on a company page is worse than a
// missing one: the names must match AND the company's website on Tech.eu must be
// the one we have, or the same name and country with only another domain
// ending (acme.io / acme.com) or the same work. "Acme" and "Acme AI" are looked at
// too, and count as one only on the very same website (or, for a portfolio
// without websites, with the same country, work and town). Each candidate costs one API request, so
// they are checked in batches; progress is kept in data/_state/funding.json.
//
// Some portfolios name no website (Entrepreneur First, the EIC, Alchemist). For
// those the name and country must agree, and what the company does or its town:
// then it also gets the website Tech.eu has (`websiteVia` says so).
//
// Env: FUNDING=0 to skip, FUNDING_LOOKUPS (candidates checked per run).

const { named } = require('./funds');
const { syncExits } = require('./past-rounds');
const { syncRaisers } = require('./turkey');
const fs = require('fs');
const path = require('path');
const { createClient, toRound, country, LimitReached, CREDIT, LICENSE } = require('./sources/techeu');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./finalize');
const { namesOf } = require('./clean');
const { writeRounds } = require('./lean');

const START = '2024-01-01';
const LOOKUPS = Number(process.env.FUNDING_LOOKUPS || 150);

// A new firm can take over the address or the name of an older one. Looked up one
// by one: the rounds of this company at Tech.eu are not those of these startups.
const NOT_THEIRS = require('./data/not-their-rounds.json').flatMap((x) => x.ids.map((id) => [x.company.slice(0, 8).toLowerCase(), id]));
// company: its id at Tech.eu, or the address of its page there, which ends in the id's first part.
const theirs = (company, id) => !NOT_THEIRS.some(([c, i]) => i === id && (String(company).toLowerCase().startsWith(c) || String(company).toLowerCase().endsWith(`-${c}`)));
const day = (d) => new Date(d).toISOString().slice(0, 10);

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) {
    return fallback;
  }
}

// One record per line: small daily diffs in git, still plain JSON.
const toLines = (rows) => (rows.length ? `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n` : '[]\n');

const LEGAL = /\s*[,.]?\s+(inc|ltd|limited|gmbh|ag|llc|sas|bv|ab|oy|oyj|aps|srl|spa|plc|corp|a\.?s)\.?$/i;
const nameKey = (s) =>
  String(s || '')
    .replace(/ı/g, 'i')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(LEGAL, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^\p{L}\p{N}]+/gu, '');

// "Zenithon AI" -> "zenithon", "HyImpulse Technologies" -> "hyimpulse"
const EXTRA_WORD = /[\s.-]+(technolog(y|ies)|tech|ai|labs?|group|holdings?|solutions|software|systems|io|app|hq|company|co)\.?$/i;
function looseKey(s) {
  let name = String(s || '').replace(LEGAL, '').trim();
  while (EXTRA_WORD.test(name)) name = name.replace(EXTRA_WORD, '').trim();
  const k = nameKey(name);
  return k.length >= 4 ? k : nameKey(s);
}

// "https://www.acme.io/x" -> "acme"
const domainLabel = (d) => (d.split('.').length > 1 ? d.split('.').slice(0, -1).join('.').replace(/\.(co|com|org)$/, '') : d);

// Portfolio companies by website domain and by name.
function indexPortfolio(companies) {
  const byDomain = new Map();
  for (const c of companies) {
    const d = domainOf(c.website);
    if (!d || SHARED_HOSTS.has(d)) continue;
    if (!byDomain.has(d)) byDomain.set(d, []);
    byDomain.get(d).push(c);
  }
  // A "website" many companies share says nothing about which one it is.
  for (const [d, list] of byDomain) if (new Set(list.map((c) => nameKey(c.name))).size > 3) byDomain.delete(d);
  const byName = new Map(), byLoose = new Map(), moved = new Map();
  for (const [d, list] of byDomain) {
    for (const c of list) {
      for (const n of namesOf(c)) {
        const k = nameKey(n);
        if (k.length < 2) continue;
        if (!byName.has(k)) byName.set(k, new Set());
        byName.get(k).add(d);
        const loose = looseKey(n);
        byLoose.set(loose, (byLoose.get(loose) || new Set()).add(d));
      }
      // The address it has moved to since, or its buyer's: Tech.eu may know that one.
      if (c.websiteMovedTo) moved.set(c.websiteMovedTo, (moved.get(c.websiteMovedTo) || new Set()).add(d));
    }
  }
  return { byDomain, byName, byLoose, moved };
}

// The portfolio domain a Tech.eu company record belongs to, or "".
function confirm(detail, index) {
  const key = nameKey(detail.name);
  const d = domainOf(detail.website);
  const sameName = [...(index.byName.get(key) || [])];
  if (!d || SHARED_HOSTS.has(d)) return '';
  if (sameName.includes(d)) return d;
  const alike = [...(index.byLoose.get(looseKey(detail.name)) || [])];
  if (alike.includes(d)) return d;
  const left = [...(index.moved.get(d) || [])].filter((x) => alike.includes(x));
  if (left.length === 1) return left[0];
  const land = country(detail.country);
  const twins = sameName.filter((x) => domainLabel(x) === domainLabel(d) && index.byDomain.get(x).some((c) => c.country && c.country === land));
  if (twins.length === 1) return twins[0];
  // The company moved to another address since.
  const moved = sameName.filter((x) => index.byDomain.get(x).some((c) => sameWork(detail, c)));
  return moved.length === 1 ? moved[0] : '';
}

// The startups at a domain, and the records of the same startups elsewhere (a
// second accelerator can have an older address).
function withTwins(list, byId) {
  const out = new Set(list);
  for (const c of list) for (const id of c.sameAs || []) if (byId.has(id)) out.add(byId.get(id));
  return [...out];
}

// Portfolio companies without a website of their own, by name.
function indexSiteless(companies) {
  const out = new Map();
  for (const c of companies) {
    if (c.website && !c.websiteVia) continue;
    for (const k of new Set(namesOf(c).map(looseKey))) if (k.length > 1) out.set(k, [...(out.get(k) || []), c]);
  }
  return out;
}

// Words that say what a company does, not that it is one.
const EMPTY_WORDS = new Set('that this with from they their your into more than have been being which while where also other every around without within through across company companies startup startups platform platforms software technology technologies tech solution solutions develop develops developer developing developed build builds building built make makes making help helps helping provide provides provider providing offer offers enable enables enabling using used uses based powered power driven data digital intelligent smart innovative innovation next generation leading leader world first new novel system systems service services product products production produce business businesses customer customers people user users market industry industries industrial better best high large over time real well designed design designs create creates global project projects online mobile application applications tool tools process processes work works management automated automation advanced cost costs quality support performance current currently potential including solve problem need needs reduce improve improving increase efficient efficiency european europe german germany french france danish denmark dutch swiss british london paris berlin'.split(' '));
const telling = (...texts) => new Set((texts.join(' ').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().match(/\p{L}{4,}/gu) || []).filter((w) => !EMPTY_WORDS.has(w)).map((w) => w.slice(0, 6)));

// Is the Tech.eu company of the same name this startup? "Lupa" in London is a
// running coach in one list and software for vets in the other.
function sameWork(detail, c) {
  const key = nameKey(detail.name);
  const exact = namesOf(c).some((n) => nameKey(n) === key);
  if (!exact && !namesOf(c).some((n) => looseKey(n) === looseKey(detail.name))) return false;
  if (!c.country || c.country !== country(detail.country)) return false;
  const ours = telling(c.description, ...(c.tags || []));
  const shared = [...telling(detail.description, ...(detail.sectors || []))].filter((w) => ours.has(w) && !key.includes(w)).length;
  const town = !!detail.city && nameKey(c.location).includes(nameKey(detail.city));
  const twoWords = exact && /\S[\s-]+\S{2}/.test(c.name.trim());
  // The EU's own record has the registered company, so a rare name is enough,
  // when it is the whole name: Defacto lends money, Defacto Technologies designs chips.
  if (c.source === 'eic') return shared > 0 || town || (exact && key.length >= 7);
  return shared > 1 || (shared > 0 && (town || twoWords)) || (town && twoWords);
}

// The short form stored on each portfolio company (all.json -> `rounds`).
const slim = (r) => ({ date: r.date, stage: r.stage, amountEur: r.amountEur, investors: r.investors, ...(r.unnamedInvestors ? { unnamedInvestors: r.unnamedInvestors } : {}), url: r.url });
const newestFirst = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function detailRounds(detail) {
  return (detail.rounds || [])
    .filter((r) => r && /^\d{4}-\d{2}-\d{2}/.test(String(r.date || '')))
    .map((r) => ({
      id: String(r.id),
      date: String(r.date).slice(0, 10),
      stage: r.stage && r.stage !== 'Other' ? r.stage : '',
      amountEur: r.amountEur > 0 ? Math.round(r.amountEur) : null,
      ...(({ investors, unnamedInvestors }) => ({ investors, ...(unnamedInvestors ? { unnamedInvestors } : {}) }))(named({ investors: r.investors })),
      url: `https://funding.tech.eu/deals/${encodeURIComponent(String(r.id))}`,
    }))
    .sort(newestFirst);
}

const emptyState = () => ({ cursor: '', since: '', lookups: {}, pending: [], linked: {}, sites: {} });

// Sync with Tech.eu. Returns { rounds, state, stats }; writes nothing.
async function syncFunding(companies, { rounds = [], state = emptyState(), client = createClient(), lookups = LOOKUPS, now = new Date(), log = console.log } = {}) {
  state = { ...emptyState(), ...state, lookups: { ...state.lookups }, linked: structuredClone(state.linked || {}), sites: { ...state.sites } };
  const today = day(now);
  const known = new Map(rounds.map((r) => [r.id, r]));
  const stats = { added: 0, removed: 0, checked: 0, linked: 0 };
  let limited = '';

  const add = (raw) => {
    const r = filled(seated(toRound(raw)));
    if (!r.id || !r.company || !r.url || !(r.date >= START) || r.date > today) return;
    if (!known.has(r.id)) stats.added++;
    known.set(r.id, r);
  };

  try {
    if (!state.since) {
      // First run: everything since START, then follow the changes feed.
      for await (const page of client.rounds(START)) page.data.forEach(add);
      state.since = `${day(now.getTime() - 86400000)}T00:00:00Z`;
      state.cursor = '';
    } else {
      for await (const page of client.changes(state.since, state.cursor)) {
        page.data.forEach(add);
        for (const gone of page.removed || []) {
          const id = String(gone.id);
          if (known.delete(id)) stats.removed++;
          for (const l of Object.values(state.linked)) l.rounds = l.rounds.filter((r) => r.id !== id);
        }
        if (page.nextCursor) state.cursor = page.nextCursor;
      }
    }
  } catch (err) {
    if (!(err instanceof LimitReached)) throw err;
    limited = err.message;
  }

  // Tech.eu companies whose name matches one of ours and that have not been
  // checked yet: newest rounds first, then what an earlier run left over.
  const index = indexPortfolio(companies);
  const siteless = indexSiteless(companies);
  const candidate = (r) => index.byName.has(nameKey(r.company)) || index.byLoose.has(looseKey(r.company)) || (siteless.get(looseKey(r.company)) || []).some((c) => c.country && c.country === country(r.country));
  const list = [...known.values()].sort(newestFirst);
  const queue = new Set();
  for (const r of list) if (r.companyId && !(r.companyId in state.lookups) && candidate(r)) queue.add(r.companyId);
  for (const id of state.pending || []) if (!(id in state.lookups)) queue.add(id);
  const todo = [...queue];
  if (!limited) {
    for (const id of todo.slice(0, lookups)) {
      let detail;
      try {
        detail = await client.company(id);
      } catch (err) {
        if (err instanceof LimitReached) {
          limited = err.message;
          break;
        }
        if (err.status !== 404) continue; // try again next run
        detail = {};
      }
      stats.checked++;
      const site = domainOf(detail.website);
      const found = site && !SHARED_HOSTS.has(site) ? (siteless.get(looseKey(detail.name)) || []).filter((c) => c.id && !c.website && sameWork(detail, c)) : [];
      for (const c of found) state.sites[c.id] = detail.website;
      if (found.length) index.byDomain.set(site, [...(index.byDomain.get(site) || []), ...found]);
      const domain = found.length ? site : confirm(detail, index);
      state.lookups[id] = domain;
      if (domain) {
        stats.linked++;
        const prev = state.linked[domain];
        const merged = new Map([...(prev ? prev.rounds : []), ...detailRounds(detail)].map((r) => [r.id, r]));
        state.linked[domain] = {
          url: detail.canonicalUrl ? new URL(detail.canonicalUrl, 'https://funding.tech.eu').href : `https://funding.tech.eu/companies/${id}`,
          rounds: [...merged.values()].sort(newestFirst),
        };
      }
    }
  }
  state.pending = todo.filter((id) => !(id in state.lookups));

  // New rounds of companies already linked, and portfolio ids on every round.
  const byId = new Map(companies.map((c) => [c.id, c]));
  for (const r of list) {
    const domain = state.lookups[r.companyId];
    const ours = withTwins((domain && index.byDomain.get(domain)) || [], byId).filter((c) => theirs(r.companyId, c.id));
    const link = domain && state.linked[domain];
    if (link && !link.rounds.some((x) => x.id === r.id)) {
      link.rounds.push({ id: r.id, ...slim(r) });
      link.rounds.sort(newestFirst);
    }
    if (ours.length) {
      r.portfolio = ours.map((c) => c.id).filter(Boolean);
      r.accelerators = [...new Set(ours.map((c) => c.source))];
    } else {
      delete r.portfolio;
      delete r.accelerators;
    }
  }
  if (limited) log(`   ℹ️  Funding: stopped early (${limited}); the rest follows on the next run.`);
  log(`   Funding: ${list.length} rounds (+${stats.added} / -${stats.removed}), ${stats.checked} companies checked, ${stats.linked} linked, ${state.pending.length} to check.`);
  return { rounds: list, state, stats };
}

// Put `rounds` (newest first) on the portfolio companies they belong to.
function applyFunding(companies, state) {
  const linked = (state && state.linked) || {};
  const { byDomain } = indexPortfolio(companies);
  const byId = new Map(companies.map((c) => [c.id, c]));
  let n = 0;
  for (const c of companies) delete c.rounds;
  for (const [domain, l] of Object.entries(linked)) {
    if (!l.rounds.length) continue;
    for (const c of withTwins(byDomain.get(domain) || [], byId)) {
      if (!theirs(l.url, c.id)) continue;
      // Money raised years before the startup existed went to the domain's
      // earlier owner (sift.com, 1998).
      const own = l.rounds.filter((r) => !(c.founded > 0) || +r.date.slice(0, 4) >= c.founded - 2);
      if (!own.length) continue;
      if (c.rounds) { // known at Tech.eu under two names
        const seen = new Set(c.rounds.map((r) => r.url));
        c.rounds = [...c.rounds, ...own.map(slim).filter((r) => !seen.has(r.url))].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
        continue;
      }
      c.rounds = own.map(slim);
      n++;
    }
  }
  return n;
}

const FILES = (rootDir) => ({
  rounds: path.join(rootDir, 'data', 'funding.json'),
  csv: path.join(rootDir, 'data', 'funding.csv'),
  state: path.join(rootDir, 'data', '_state', 'funding.json'),
});

// Where a company really sits, when the feed files it under another country (its
// founders', an investor's). Each one was looked up.
// What the feed says stays on the round as `listedCountry`; the day the feed says
// something else, the feed counts again.
const SEATS = new Map(require('./data/round-seats.json').map((s) => [s.company.toLowerCase(), s]));
const NORTHERN = /^(belfast|derry|londonderry|lisburn|newry)$/i; // Northern Ireland is in the United Kingdom
function seated(raw) {
  const r = named(raw);
  if (r.country === 'Ireland' && NORTHERN.test(r.city)) return { ...r, country: 'United Kingdom', listedCountry: 'Ireland' };
  const s = SEATS.get(String(r.company).toLowerCase());
  return s && r.country === s.listed && (!r.city || r.city === s.city) ? { ...r, country: s.country, city: r.city || s.city, listedCountry: s.listed } : r;
}

// A fact the feed has wrong or not at all, read elsewhere (src/data/checked-rounds.json).
// Only while the feed says what it said that day; what it said stays as `listed`.
const FACTS = new Map(require('./data/checked-rounds.json').facts.map((f) => [f.id, f]));
function filled(r) {
  const f = FACTS.get(r.id);
  return f && Object.entries(f.was).every(([k, v]) => (r[k] ?? null) === v) ? { ...r, ...f.set, listed: f.was, checkedAt: f.url } : r;
}

// A round put on the wrong startup before it was looked up.
function owned(r) {
  const ids = (r.portfolio || []).filter((id) => theirs(r.companyId, id));
  if (ids.length === (r.portfolio || []).length) return r;
  const { portfolio, accelerators, ...own } = r;
  return ids.length ? { ...own, portfolio: ids, accelerators: accelerators.filter((a) => ids.some((id) => id.startsWith(`${a}-`))) } : own;
}

// The rounds kept with each startup of ours get the same split.
function tidyLinked(state) {
  for (const l of Object.values(state.linked || {})) l.rounds = (l.rounds || []).map(named);
  return state;
}
const loadFunding = (rootDir) => ({ rounds: readJson(FILES(rootDir).rounds, []).map((r) => owned(filled(seated({ ...r, country: country(r.country) })))), state: tidyLinked(readJson(FILES(rootDir).state, emptyState())) });

const CSV_COLUMNS = [
  ['Date', (r) => r.date],
  ['Company', (r) => r.company],
  ['Country', (r) => r.country],
  ['City', (r) => r.city],
  ['Sectors', (r) => r.sectors.join(', ')],
  ['Stage', (r) => r.stage],
  ['Amount (EUR)', (r) => r.amountEur ?? ''],
  ['Amount', (r) => r.amount ?? ''],
  ['Currency', (r) => r.currency],
  ['Investors', (r) => r.investors.join(', ')],
  ['Accelerators', (r) => (r.accelerators || []).join(', ')],
  ['Portfolio ID', (r) => (r.portfolio || []).join(', ')],
  ['Link', (r) => r.url],
  ['Source', (r) => r.source],
  ['Unnamed investors', (r) => (r.unnamedInvestors || []).join(', ')],
];
const csvCell = (v) => {
  let s = String(v ?? '').replace(/\s+/g, ' ').trim();
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toFundingCsv = (rounds) => `${[CSV_COLUMNS.map((c) => c[0]), ...rounds.map((r) => CSV_COLUMNS.map((c) => c[1](r)))].map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;

function saveFunding(rootDir, { rounds, state }) {
  const f = FILES(rootDir);
  fs.mkdirSync(path.dirname(f.state), { recursive: true });
  fs.writeFileSync(f.rounds, toLines(rounds));
  fs.writeFileSync(f.csv, toFundingCsv(rounds));
  writeRounds(path.join(rootDir, 'data'), rounds);
  const sorted = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  const section = (o) => `{\n${Object.entries(sorted(o)).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}`;
  fs.writeFileSync(
    f.state,
    `{\n"credit":${JSON.stringify(`${CREDIT} (${LICENSE})`)},\n"since":${JSON.stringify(state.since)},\n"cursor":${JSON.stringify(state.cursor)},\n"pending":${JSON.stringify(state.pending)},\n"lookups":${section(state.lookups)},\n"sites":${section(state.sites || {})},\n"linked":${section(state.linked)}\n}\n`
  );
}

// Load, sync, save. A failure keeps the committed data.
async function updateFunding(companies, { rootDir, ...opts } = {}) {
  const prev = loadFunding(rootDir);
  if (process.env.FUNDING === '0') return prev;
  try {
    const next = await syncFunding(companies, { ...prev, ...opts });
    saveFunding(rootDir, next);
    await syncExits(rootDir).then(({ added, total }) => total && console.log(`   Exits in Europe: ${total} (+${added})`)).catch((err) => console.log(`::warning::Exits were not updated: ${err.message}`));
    await syncRaisers(rootDir, next.rounds).then(({ added, total }) => added && console.log(`   Turkish companies that raised: ${total} (+${added})`)).catch((err) => console.log(`::warning::Turkish companies were not updated: ${err.message}`));
    return next;
  } catch (err) {
    console.log(`::warning::Funding rounds were not updated: ${err.message}`);
    return prev;
  }
}

// Startup id -> the website found with its funding round.
const loadSites = (rootDir) => loadFunding(rootDir).state.sites || {};

module.exports = { looseKey, telling, sameWork, loadSites, detailRounds, syncFunding, applyFunding, updateFunding, loadFunding, saveFunding, toFundingCsv, indexPortfolio, confirm, nameKey, toLines, readJson, START, seated };
