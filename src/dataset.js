const fs = require('fs');
const path = require('path');
const { buildWorkbook } = require('./excel');
const { renderReadme } = require('./readme');
const { finalizeCompanies, shareFacts, slugify } = require('./finalize');
const { correct } = require('./corrections');
const { buildGeo } = require('./geo');
const { toCsv: toPipelineCsv } = require('../docs/pipeline');
const { applyRaises, forRadar, CHECKED } = require('./raises');
const { applyFilings } = require('./sec');
const { applyFunding, loadFunding, loadSites, readJson } = require('./funding');
const { applyMilestones } = require('./milestones');
const { writeLive } = require('./live');
const { growthOf, lately } = require('./growth');
const { writeFunds, writeRaised } = require('./funds');
const { writeDigest } = require('./digest');
const { writeSearchIndex } = require('./search-index');
const { writeFeed } = require('./feed');
const { markNew } = require('./newness');
const { applyYcPages, jobsAndNews, loadPages } = require('./sources/yc-pages');
const { applyWebsites, loadWebsites, opensAt } = require('./websites');
const { applyWikidata, loadWikidata } = require('./wikidata');
const { writeTrends } = require('./trends');
const { writeBenchmarks } = require('./benchmarks');
const { withTurkishRounds, tied } = require('./sources/turkey-raised');
const { byHand, turkishPast, writeTurkey, loadRaisers, turkishExits } = require('./turkey');
const { readPast, readExits } = require('./past-rounds');
const { countStartups, once } = require('./unique');
const { writeGame } = require('./game');
const { writeLeads } = require('./leads');
const { writeFirstScreen } = require('./first-screen');
const { writeNear } = require('./near');
const { completeTechnoparks } = require('./technoparks');
const { loadParkSites } = require('./find-sites');
const { writeLean, writeRounds, writeForms } = require('./lean');
const { writeRaise } = require('./raise');
const { risesOf } = require('./rising');
const { applyNews, writeAlumni } = require('./alumni');
const { writeJobs } = require('./turkey-jobs');
const { writeCalendars } = require('./calendar');
const { updateBriefs } = require('./brief');
const { xmlEscape } = require('./xml');

// jsDelivr refuses to serve files larger than 20 MB, so all.json is written
// compactly (no indentation — identical JSON content) and every file is checked
// against this limit after writing.
const CDN_FILE_LIMIT = 20 * 1024 * 1024;
// Files over the CDN limit are linked from raw.githubusercontent.com instead
// (see CDN_SAFE_BYTES), so that is only worth a note. GitHub itself rejects
// files over 100 MB — that is the one size that needs a person to act.
const GITHUB_FILE_LIMIT = 100 * 1024 * 1024;
const SIZE_WARN_AT = 90 * 1024 * 1024;
// new.json lists companies that joined and were first listed within this many days.
const NEW_DAYS = 30;

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(file, data, { compact = false } = {}) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, compact ? JSON.stringify(data) : JSON.stringify(data, null, 2));
}

function readJsonIfExists(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) {
    return null;
  }
}

// Spreadsheet apps execute cells that start with = + - @ (and tab / CR) as
// formulas ("CSV injection"). The data comes from third-party sites, so such
// cells are prefixed with an apostrophe, the standard neutralizer. A lone "-"
// placeholder is left alone. JSON output is never modified.
function csvSafe(v) {
  const s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-+$/.test(s.trim())) return `'${s}`;
  return s;
}

function csvCell(v) {
  const s = csvSafe(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const lastRound = (c) => (c.rounds || [])[0] || {};

// RFC-4180 CSV. The first 22 columns are unchanged from earlier versions (only
// `country` is now normalized); new columns are appended at the end so
// positional readers keep working.
const CSV_COLUMNS = [
  ['source', (c) => c.source || ''],
  ['name', (c) => c.name],
  ['description', (c) => c.description],
  ['website', (c) => c.website],
  ['city', (c) => c.extra?.city || ''],
  ['state', (c) => c.extra?.state_province || ''],
  ['country', (c) => c.country || c.extra?.country || ''],
  ['region', (c) => c.region],
  ['subregion', (c) => c.subregion],
  ['tags', (c) => (c.tags || []).join('; ')],
  ['year', (c) => c.year],
  ['program', (c) => c.program],
  ['founders', (c) => (c.founders || []).map((f) => f.name).filter(Boolean).join('; ')],
  ['isExit', (c) => c.isExit],
  ['isUnicorn', (c) => c.isUnicorn],
  ['isBCorp', (c) => c.isBCorp],
  ['isCurrentSession', (c) => c.isCurrentSession],
  ['linkedin', (c) => c.social?.linkedin || ''],
  ['twitter', (c) => c.social?.twitter || ''],
  ['facebook', (c) => c.social?.facebook || ''],
  ['crunchbase', (c) => c.social?.crunchbase || ''],
  ['logo', (c) => c.logo],
  // --- appended columns ---
  ['id', (c) => c.id || ''],
  ['location', (c) => c.location || ''],
  // Aligned with `founders`: the n-th entry belongs to the n-th founder.
  ['founder_roles', (c) => (c.founders || []).filter((f) => f.name).map((f) => f.role || '').join('; ')],
  ['founder_linkedins', (c) => (c.founders || []).filter((f) => f.name).map((f) => f.linkedin || '').join('; ')],
  ['investor', (c) => c.extra?.investor || ''],
  ['also_in', (c) => (c.alsoIn || []).join('; ')],
  ['listed', (c) => c.listed !== false],
  ['delisted_at', (c) => (c.listed === false ? c.delistedAt || '' : '')],
  ['former_names', (c) => (c.formerNames || []).join('; ')],
  // Aligned with `founders`, like founder_roles / founder_linkedins.
  ['founder_twitters', (c) => (c.founders || []).filter((f) => f.name).map((f) => f.twitter || '').join('; ')],
  ['founder_githubs', (c) => (c.founders || []).filter((f) => f.name).map((f) => f.github || '').join('; ')],
  ['founder_websites', (c) => (c.founders || []).filter((f) => f.name).map((f) => f.website || '').join('; ')],
  ['source_url', (c) => c.sourceUrl || ''],
  // YC detail (empty for other sources) and first-seen date.
  ['status', (c) => c.status || ''],
  ['team_size', (c) => c.teamSize ?? ''],
  ['is_hiring', (c) => (c.isHiring == null ? '' : c.isHiring)],
  ['stage', (c) => c.stage || ''],
  ['top_company', (c) => (c.topCompany == null ? '' : c.topCompany)],
  ['first_seen', (c) => c.firstSeen || ''],
  ['team_size_range', (c) => c.teamSizeRange || ''],
  ['total_raised', (c) => c.totalRaised ?? ''],
  ['last_round_date', (c) => lastRound(c).date || ''],
  ['last_round_stage', (c) => lastRound(c).stage || ''],
  ['last_round_eur', (c) => lastRound(c).amountEur ?? ''],
  ['founded', (c) => c.founded ?? ''],
  ['open_roles', (c) => c.openRoles ?? ''],
  ['yc_partner', (c) => c.partner || ''],
  ['acquirer', (c) => c.acquirer || ''],
  ['company_github', (c) => c.social?.github || ''],
  ['website_status', (c) => c.websiteStatus || ''],
  ['website_checked_at', (c) => c.websiteCheckedAt || ''],
  ['website_moved_to', (c) => c.websiteMovedTo || ''],
  ['new_since', (c) => c.newSince || ''],
  ['raise_chance_6m', (c) => c.raiseSoon?.chance ?? ''],
  // The portfolio gave a person's profile in the place of the company's page.
  ['person_linkedin', (c) => c.social?.person || ''],
];

function toCsv(companies, longest = Infinity) {
  const lines = [CSV_COLUMNS.map((c) => c[0]).join(',')];
  const cell = ([name, f], c) => { const v = f(c); return csvCell(name === 'description' && String(v || '').length > longest ? `${String(v).slice(0, longest).replace(/\s+\S*$/, '')}…` : v); };
  for (const c of companies) lines.push(CSV_COLUMNS.map((x) => cell(x, c)).join(','));
  return lines.join('\n');
}

// jsDelivr turns away files over 20 MB, and many use its address of all.csv. So the
// longest descriptions are cut there until it fits; all.json and all.xlsx have every word.
function csvThatFits(companies, max = CDN_SAFE_BYTES - 100000) {
  let text = '';
  for (const longest of [Infinity, 500, 400, 330, 280, 240, 200, 160]) {
    text = toCsv(companies, longest);
    if (Buffer.byteLength(text) <= max) break;
  }
  return text;
}

function countBy(companies, keyFn) {
  const map = new Map();
  for (const c of companies) {
    for (const k of [].concat(keyFn(c)).filter((x) => x !== '' && x != null)) {
      map.set(k, (map.get(k) || 0) + 1);
    }
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

// Per-accelerator scoreboard: size, exits, unicorns, reach and founder data.
// Rates depend on what each source publishes (some list every startup they
// ever worked with, others only investments), so compare them with care.
function buildLeaderboard(companies) {
  const groups = new Map();
  for (const c of companies) {
    if (c.source === 'turkeyraised') continue; // rounds, not an accelerator
    if (!groups.has(c.source)) groups.set(c.source, []);
    groups.get(c.source).push(c);
  }
  const rate = (k, n) => (n ? Math.round((1000 * k) / n) / 10 : 0);
  return [...groups.entries()]
    .map(([source, list]) => {
      const years = list
        .map((c) => parseInt(c.year, 10))
        .filter((y) => y >= 1990 && y <= 2100)
        .sort((a, b) => a - b);
      const countries = countBy(list, (c) => c.country);
      const exits = list.filter((c) => c.isExit).length;
      const unicorns = list.filter((c) => c.isUnicorn).length;
      return {
        source,
        label: SOURCE_LABELS[source] || source,
        companies: list.length,
        exits,
        exitRate: rate(exits, list.length),
        unicorns,
        unicornRate: rate(unicorns, list.length),
        countries: countries.length,
        topCountry: countries.length ? countries[0][0] : '',
        firstYear: years.length ? years[0] : null,
        lastYear: years.length ? years[years.length - 1] : null,
        medianYear: years.length ? years[Math.floor(years.length / 2)] : null,
        founderProfiles: list.reduce((n, c) => n + ownFounders(c).length, 0),
        withFounders: list.filter((c) => ownFounders(c).length).length,
        hiring: list.filter((c) => c.isHiring && c.listed !== false).length,
        alsoInOtherPortfolios: list.filter((c) => (c.alsoIn || []).length).length,
      };
    })
    .sort((a, b) => b.companies - a.companies);
}

// Founders a record has from another record of the same startup count there.
const ownFounders = (c) => (c.foundersFrom ? [] : c.founders || []);

// Flat directory of every founder profile, one row per person per company.
// Empty fields are left out to keep the file small.
function buildFounders(companies) {
  const out = [];
  for (const c of companies) {
    for (const f of ownFounders(c)) {
      if (!f || !f.name) continue;
      const row = {
        name: f.name,
        role: f.role || '',
        company: c.name,
        companyId: c.id,
        source: c.source,
        companyWebsite: c.website || '',
        linkedin: f.linkedin || '',
        twitter: f.twitter || '',
        github: f.github || '',
        website: f.website || '',
      };
      for (const k of Object.keys(row)) if (row[k] === '') delete row[k];
      if (f.active === false) row.former = true;
      out.push(row);
    }
  }
  return out;
}

const SITE_URL = 'https://yigitmeteozcan.github.io/startups/';
// Atom feed of newly added companies, so people can follow new startups in
// any feed reader.
function toAtomFeed(recent, { generatedAt, selfUrl }) {
  const entries = recent.slice(0, 200).map((c) => {
    const link = c.website || c.sourceUrl || `${SITE_URL}?q=${encodeURIComponent(c.name)}`;
    const label = SOURCE_LABELS[c.source] || c.source;
    const summary = [c.description, [c.program || label, c.country].filter(Boolean).join(' · ')].filter(Boolean).join(' — ');
    return [
      '  <entry>',
      `    <title>${xmlEscape(`${c.name} (${label})`)}</title>`,
      `    <id>tag:yigitmeteozcan.github.io,${c.newSince}:startup:${xmlEscape(c.id)}</id>`,
      `    <link href="${xmlEscape(link)}"/>`,
      `    <updated>${c.newSince}T00:00:00Z</updated>`,
      `    <summary>${xmlEscape(summary)}</summary>`,
      ...(c.tags || []).slice(0, 5).map((t) => `    <category term="${xmlEscape(t)}"/>`),
      '  </entry>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    '  <title>New startups from the top accelerators</title>',
    '  <subtitle>Companies that just joined a YC, Techstars, 500 Global, Antler, SOSV, a16z speedrun, … portfolio</subtitle>',
    `  <id>${xmlEscape(selfUrl)}</id>`,
    `  <link rel="self" href="${xmlEscape(selfUrl)}"/>`,
    `  <link href="${SITE_URL}?isNew=1"/>`,
    `  <updated>${generatedAt}</updated>`,
    '  <author><name>Startup Portfolios API</name></author>',
    ...entries,
    '</feed>',
    '',
  ].join('\n');
}

function computeStats(companies) {
  return {
    leaderboard: buildLeaderboard(companies),
    generatedAt: new Date().toISOString(),
    total: companies.length,
    // One that is in two portfolios counts once here.
    startups: countStartups(companies),
    unique: { unicorns: once(companies.filter((c) => c.isUnicorn)).length, exits: once(companies.filter((c) => c.isExit)).length },
    bySource: Object.fromEntries(countBy(companies, (c) => c.source)),
    unicorns: companies.filter((c) => c.isUnicorn).length,
    exits: companies.filter((c) => c.isExit).length,
    bCorps: companies.filter((c) => c.isBCorp).length,
    currentSession: companies.filter((c) => c.isCurrentSession).length,
    delisted: companies.filter((c) => c.listed === false).length,
    hiring: companies.filter((c) => c.isHiring && c.listed !== false).length,
    byStatus: Object.fromEntries(countBy(companies, (c) => c.status)),
    founders: companies.reduce((n, c) => n + ownFounders(c).length, 0),
    byYear: Object.fromEntries(countBy(companies, (c) => c.year).sort((a, b) => a[0] - b[0])),
    topCountries: countBy(companies, (c) => c.country || c.extra?.country).slice(0, 15),
    topCities: countBy(companies, (c) => c.extra?.city).slice(0, 15),
    byRegion: countBy(companies, (c) => c.region),
    topPrograms: countBy(companies, (c) => c.program).slice(0, 15),
    topIndustries: countBy(companies, (c) => c.tags).slice(0, 20),
  };
}

function bar(n, max, width = 28) {
  const filled = max > 0 ? Math.round((n / max) * width) : 0;
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

function renderStatsMarkdown(stats) {
  const yearEntries = Object.entries(stats.byYear);
  const maxYear = Math.max(...yearEntries.map(([, n]) => n), 1);
  const yearChart = yearEntries
    .map(([y, n]) => `${y}  ${bar(n, maxYear)} ${n}`)
    .join('\n');

  const list = (rows) =>
    rows.map(([k, n], i) => `${i + 1}. **${k}** — ${n}`).join('\n');

  const sourceRows = Object.entries(stats.bySource || {}).sort((a, b) => b[1] - a[1]);
  const sourceTable = sourceRows.length
    ? '\n\n## By source\n\n| Source | Companies |\n|---|---|\n' +
      sourceRows.map(([k, n]) => `| ${k} | ${n.toLocaleString()} |`).join('\n')
    : '';

  return `# Startup Portfolios — by the numbers

_Auto-generated from the dataset on ${stats.generatedAt.slice(0, 10)}._

| Metric | Count |
|---|---|
| Startups | **${stats.startups.toLocaleString()}** |
| Portfolio entries (a startup in two accelerators has two) | **${stats.total.toLocaleString()}** |
| 🦄 Unicorns ($1B+) | **${stats.unicorns}** |
| 💰 Exits | **${stats.exits}** |
| 🌱 B Corps | **${stats.bCorps}** |
| 👤 Founder profiles | **${(stats.founders || 0).toLocaleString()}** |
| Current session | **${stats.currentSession}** |${sourceTable}

## Companies by first session year

\`\`\`
${yearChart}
\`\`\`

## Top countries
${list(stats.topCountries)}

## Top cities
${list(stats.topCities)}

## Top programs
${list(stats.topPrograms)}

## Top industries
${list(stats.topIndustries)}

## By region
${list(stats.byRegion)}
`;
}

const CDN_BASE =
  process.env.CDN_BASE ||
  'https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data';
// raw.githubusercontent.com has no per-file size limit, sends CORS headers and never
// refused a file, so the API links point here (see `url` in buildMeta).
const RAW_BASE =
  process.env.RAW_BASE ||
  'https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data';
// Above this size a feed or CSV is linked from RAW_BASE too.
const CDN_SAFE_BYTES = 19.5 * 1024 * 1024;

// Per-source freshness for meta.json. `lastLiveFetch` is the last time the
// source was fetched live; it carries over from the previous meta.json while a
// source is being served from committed data.
function buildSourceStatus(bySource, sourceStatus, prevMeta, generatedAt) {
  const prev = new Map(((prevMeta && prevMeta.sources) || []).map((s) => [s.name, s]));
  const out = {};
  for (const name of Object.keys(bySource)) {
    const p = prev.get(name) || {};
    let st = (sourceStatus && sourceStatus[name]) || null;
    // A run for a few sources only (SOURCES=…) says nothing about the others.
    if (st && st.reason === 'not fetched in this run' && p.status) st = null;
    const live = st && st.status === 'live';
    out[name] = {
      status: st ? st.status : p.status || 'cached',
      lastLiveFetch: live ? generatedAt : (st && st.lastLiveFetch) || p.lastLiveFetch || null,
      note: st ? st.reason || '' : p.note || '',
    };
  }
  return out;
}

// A country only its funding rounds know: what most of them say, or else the newest.
function landOf(rounds) {
  const said = new Map();
  for (const r of rounds) if (r.country) for (const id of r.portfolio || []) (said.get(id) || said.set(id, []).get(id)).push(r);
  const times = (list, k) => list.filter((r) => r.country === k).length;
  return new Map([...said].map(([id, list]) => [id, [...list].sort((a, b) => times(list, b.country) - times(list, a.country) || (a.date < b.date ? 1 : -1))[0].country]));
}

// Repair and enrich every record; never drops one. What we learned from company
// pages, websites and the funding feed is kept in data/_state and put on here.
function complete(companies, rootDir = '.') {
  const websites = loadWebsites(rootDir);
  const out = finalizeCompanies(companies, { sites: loadSites(rootDir), opens: opensAt(websites) });
  const pages = loadPages(rootDir);
  applyYcPages(out, pages);
  applyWebsites(out, websites);
  correct(out); // a website's own text can be in another language too
  shareFacts(out);
  if (fs.existsSync(path.join(rootDir, 'data', '_state', 'funding.json'))) {
    const { rounds, state } = loadFunding(rootDir);
    applyFunding(out, state);
    const land = landOf(rounds);
    for (const c of out) if (!c.country && land.has(c.id)) { c.country = land.get(c.id); c.countryVia = 'round'; }
  }
  const file = (name) => readJson(path.join(rootDir, 'data', name), []);
  applyRaises(out, file('raises.json'));
  withTurkishRounds(out, file('turkey-rounds.json'));
  const filings = file('filings.json');
  applyFilings(out, filings);
  // Or the address on what it filed with the SEC.
  const office = new Map(filings.flatMap((r) => (r.portfolio || []).map((id) => [id, r.country])));
  for (const c of out) if (!c.country && office.get(c.id) === 'United States') { c.country = office.get(c.id); c.countryVia = 'filing'; }
  // Or its grant: America's Seed Fund only pays companies in the US.
  const won = new Map(file('grants.json').flatMap((g) => (g.portfolio || []).map((id) => [id, g.state === 'Puerto Rico' ? 'Puerto Rico' : 'United States'])));
  for (const c of out) if (!c.country && won.has(c.id)) { c.country = won.get(c.id); c.countryVia = 'grant'; }
  // Or the address on its device's clearance.
  // (one abroad can also have applied through its US company).
  const cleared = new Map();
  for (const m of file('milestones.json')) if (m.kind === 'fda' && m.country && (!cleared.has(m.startup) || cleared.get(m.startup) === 'United States')) cleared.set(m.startup, m.country);
  for (const c of out) if (!c.country && cleared.has(c.id)) { c.country = cleared.get(c.id); c.countryVia = 'fda'; }
  applyWikidata(out, loadWikidata(rootDir));
  applyNews(out);
  // Last: well-known companies whose country none of these say, added by hand (data/countries.json).
  for (const [country, ids] of Object.entries(require('./data/countries.json'))) {
    const known = new Set(ids);
    for (const c of out) if (!c.country && known.has(c.id)) { c.country = country; c.countryVia = 'known'; }
  }
  applyMilestones(out, file('milestones.json'), file('grants.json'), file('eu-projects.json'));
  return markNew(out);
}

// Write the full sliced dataset to disk.
//   sourceStatus: per-source { status, reason } from gatherAll (optional)
//   prune:        delete slice files no longer referenced by an index
//                 (off by default — nothing is ever deleted unless asked;
//                 enable with PRUNE_STALE_SLICES=1)
function writeDataset(
  companies,
  { outDir = 'data', rootDir = '.', sourceStatus = null, prune = process.env.PRUNE_STALE_SLICES === '1' } = {}
) {
  const base = path.resolve(rootDir, outDir);
  ensureDir(base);
  const prevMeta = readJsonIfExists(path.join(base, 'meta.json'));

  companies = complete(companies, rootDir);
  const growth = growthOf(companies, readJson(path.join(base, 'all.json'), []), (readJsonIfExists(path.join(base, 'stats.json')) || {}).growth);
  // Who may raise next, guessed from the rounds; also noted on the startups.
  const told = readJson(path.join(base, 'raises.json'), []), known = tied(readJson(path.join(base, 'funding.json'), []), companies);
  const raise = writeRaise(base, companies, { funding: [...known, ...forRadar(told, known)] });

  // Full dataset (JSON + CSV; XLSX is written separately).
  writeJson(path.join(base, 'all.json'), companies, { compact: true });
  const rises = risesOf(readJson(path.join(base, 'movers.json'), {}).rising); // why some come first on the site
  writeLean(path.resolve(rootDir), companies, rises);
  fs.writeFileSync(path.join(base, 'all.csv'), csvThatFits(companies));

  // Boolean slices.
  const unicorns = companies.filter((c) => c.isUnicorn);
  const exits = companies.filter((c) => c.isExit);
  const bCorps = companies.filter((c) => c.isBCorp);
  const current = companies.filter((c) => c.isCurrentSession);
  writeJson(path.join(base, 'unicorns.json'), unicorns);
  writeJson(path.join(base, 'exits.json'), exits);
  writeJson(path.join(base, 'b-corps.json'), bCorps);
  writeJson(path.join(base, 'current.json'), current);
  // YC companies hiring right now, and companies that joined a portfolio in
  // the last NEW_DAYS days (newest first).
  const hiring = companies.filter((c) => c.isHiring && c.listed !== false);
  const cutoff = new Date(Date.now() - NEW_DAYS * 86400000).toISOString().slice(0, 10);
  const recent = companies
    .filter((c) => c.newSince && c.newSince >= cutoff && c.listed !== false)
    .sort((a, b) => (a.newSince < b.newSince ? 1 : a.newSince > b.newSince ? -1 : 0));
  writeJson(path.join(base, 'hiring.json'), hiring);
  writeJson(path.join(base, 'new.json'), recent);
  // The same two lists in the pipeline layout, for =IMPORTDATA() in Google
  // Sheets and other tools that read a CSV link.
  const label = (s) => SOURCE_LABELS[s] || s;
  fs.writeFileSync(path.join(base, 'hiring.csv'), toPipelineCsv(hiring, label));
  fs.writeFileSync(path.join(base, 'new.csv'), toPipelineCsv(recent, label));
  const founders = buildFounders(companies);
  writeJson(path.join(base, 'founders.json'), founders, { compact: true });
  // Open jobs and press coverage from the YC company pages, one per line.
  const { jobs, news } = jobsAndNews(companies, loadPages(rootDir));
  const lines = (rows) => (rows.length ? `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n` : '[]\n');
  if (jobs.length) fs.writeFileSync(path.join(base, 'jobs.json'), lines(jobs));
  if (news.length) fs.writeFileSync(path.join(base, 'news.json'), lines(news));

  // Grouped slices. Keys that slugify to the same file name are merged into one
  // slice (previously they silently overwrote each other on disk).
  const groupIndexes = {};
  const pruned = [];
  const groupWrite = (subdir, keyFn) => {
    const groups = new Map(); // slug -> { names: Map(name -> count), list, members }
    for (const c of companies) {
      for (const k of [].concat(keyFn(c)).filter((x) => x !== '' && x != null)) {
        const slug = slugify(k);
        if (!groups.has(slug)) groups.set(slug, { names: new Map(), list: [], members: new Set() });
        const g = groups.get(slug);
        g.names.set(k, (g.names.get(k) || 0) + 1);
        if (!g.members.has(c)) {
          g.members.add(c);
          g.list.push(c);
        }
      }
    }
    const index = {};
    for (const [slug, g] of groups) {
      const name = [...g.names.entries()].sort((a, b) => b[1] - a[1])[0][0];
      writeJson(path.join(base, subdir, `${slug}.json`), g.list);
      index[name] = { slug, count: g.list.length, file: `${subdir}/${slug}.json` };
    }
    writeJson(path.join(base, subdir, 'index.json'), index);
    groupIndexes[subdir] = index;

    if (prune) {
      const live = new Set(Object.values(index).map((v) => `${v.slug}.json`).concat('index.json'));
      for (const f of fs.readdirSync(path.join(base, subdir))) {
        if (f.endsWith('.json') && !live.has(f)) {
          fs.unlinkSync(path.join(base, subdir, f));
          pruned.push(`${subdir}/${f}`);
        }
      }
    }
  };

  groupWrite('by-source', (c) => c.source);
  groupWrite('by-year', (c) => c.year);
  groupWrite('by-program', (c) => c.program);
  groupWrite('by-region', (c) => c.region);
  groupWrite('by-country', (c) => c.country);
  groupWrite('by-industry', (c) => c.tags);

  // Stats (JSON + Markdown).
  const stats = { ...computeStats(companies), growth };
  const lastly = lately(growth, stats.startups);

  // Places for the map (skipped if the geocoding data isn't installed).
  const geo = buildGeo(companies, { generatedAt: stats.generatedAt });
  if (geo) writeJson(path.join(base, 'geo.json'), geo, { compact: true });
  writeJson(path.join(base, 'stats.json'), stats);
  writeJson(path.join(base, 'leaderboard.json'), { generatedAt: stats.generatedAt, accelerators: stats.leaderboard });
  fs.writeFileSync(path.resolve(rootDir, 'STATS.md'), renderStatsMarkdown(stats));

  // Five old startups a day: "Would you have backed it?"
  const game = writeGame(base, companies);

  // The live bar's lines, from today's companies, rounds and events.
  const funding = readJson(path.join(base, 'funding.json'), []);
  if (funding.length) writeRounds(base, funding);
  writeForms(base, readJson(path.join(base, 'filings.json'), []));
  const events = readJson(path.join(base, 'events.json'), []);
  writeLive(base, { companies, rounds: funding, events, labels: SOURCE_LABELS, growth: lastly });
  // What each investor has backed, counted from those rounds.
  const funds = writeFunds(base, funding);
  writeRaised(base, funding);
  writeDigest(base, { companies, rounds: funding, events });
  const root = path.resolve(rootDir), turkish = base === path.join(root, 'data') ? { past: turkishPast(root), raisers: loadRaisers(root), exits: turkishExits({ exits: readExits(root), raisers: loadRaisers(root), hand: byHand().exits }) } : {};
  const alumni = writeAlumni(base, companies, funding, turkish); // the feed says who came from where
  writeFeed(base, { companies, rounds: funding, events, news });
  writeSearchIndex(base, companies);
  writeTrends(base, { companies, rounds: funding });
  writeBenchmarks(base, { rounds: funding, past: readPast(path.dirname(base)) });
  writeLeads(base);
  let turkey = { length: 0, exits: 0 }, turkeyJobs = { jobs: 0, companies: 0 };
  // Only for the dataset the site reads, not for one written elsewhere.
  if (base === path.resolve(rootDir, 'data')) {
    writeFirstScreen(path.resolve(rootDir), companies, stats.generatedAt, raise, lastly, rises);
    writeNear(path.resolve(rootDir), companies, funding);
    completeTechnoparks(path.resolve(rootDir), companies, loadWebsites(rootDir), [...funding, ...readJson(path.join(base, 'raises.json'), []).filter((r) => r.source === CHECKED)], loadParkSites(rootDir), turkish);
    turkey = writeTurkey(base, { rounds: tied(funding, companies), raises: readJson(path.join(base, 'raises.json'), []), companies, parks: readJson(path.join(base, 'technoparks.json'), {}).companies });
    turkeyJobs = writeJobs(base, { companies, websites: loadWebsites(rootDir), labels: SOURCE_LABELS });
    writeCalendars(path.resolve(rootDir), events, stats.generatedAt);
    updateBriefs(path.resolve(rootDir), { companies, labels: SOURCE_LABELS });
  }

  // Meta — the catalog of every endpoint (like yc-oss/api meta.json).
  const counts = {
    all: companies.length,
    unicorns: unicorns.length,
    exits: exits.length,
    bCorps: bCorps.length,
    current: current.length,
    hiring: hiring.length,
    recent: recent.length,
    founders: founders.length,
    jobs: jobs.length,
    news: news.length,
    funding: funding.length,
    funds: funds.length,
    investors: funds.filter((f) => f.full).length,
    raise: raise ? { count: raise.startups.length, ranked: raise.companies, months: raise.months, days: raise.test.days.length, top: raise.test.top, rate: raise.test.rate, usual: raise.test.usual, rateYear: raise.test.long.rate, usualYear: raise.test.long.usual, rateEarly: raise.test.byPhase.early.rate, usualEarly: raise.test.byPhase.early.usual, learnedFrom: raise.learned.rounds } : null,
    alumni: { count: alumni.people.filter((p) => !p.thin).length, places: alumni.places.filter((p) => p.founders >= 3).length, turkey: ((ids) => ({ count: alumni.people.filter((p) => !p.thin && p.at.some((a) => ids.has(a.slug))).length, places: ids.size }))(new Set(alumni.places.filter((p) => p.country === 'Turkey').map((p) => p.slug))), read: alumni.read },
    events: events.length,
    projects: readJson(path.join(base, 'projects.json'), []).length,
    launches: readJson(path.join(base, 'launches.json'), []).length,
    indie: readJson(path.join(base, 'indie.json'), []).length,
    technoparks: (({ companies: list = [], parks = [] }) => ({ count: list.filter((c) => !c.mergedInto).length, parks: parks.filter((p) => !p.partial).length, turkey: ((ids) => ({ count: list.filter((c) => !c.mergedInto && c.parks.some((p) => ids.has(p))).length, parks: parks.filter((p) => ids.has(p.id) && !p.partial).length }))(new Set(parks.filter((p) => p.country === 'Turkey').map((p) => p.id))) }))(readJson(path.join(base, 'technoparks.json'), {})),
    grants: readJson(path.join(base, 'grants.json'), []).length,
    raises: told.length,
    turkeyRounds: turkey.length,
    turkeyExits: turkey.exits,
    turkeyJobs,
    filings: readJson(path.join(base, 'filings.json'), []).length,
    movers: Object.values(readJson(path.join(base, 'movers.json'), {})).filter(Array.isArray).reduce((n, l) => n + l.length, 0),
    milestones: readJson(path.join(base, 'milestones.json'), []).length,
    euProjects: ((l) => ({ count: l.length, startups: new Set(l.map((x) => x.startup)).size }))(readJson(path.join(base, 'eu-projects.json'), [])),
    game: Object.keys(game.days).length,
    startups: stats.startups,
  };
  const status = buildSourceStatus(stats.bySource, sourceStatus, prevMeta, stats.generatedAt);
  const meta = buildMeta({
    counts,
    groupIndexes,
    generatedAt: stats.generatedAt,
    bySource: stats.bySource,
    status,
    dataDir: base,
  });
  writeJson(path.join(base, 'meta.json'), meta);
  fs.writeFileSync(path.join(base, 'new.xml'), toAtomFeed(recent, { generatedAt: stats.generatedAt, selfUrl: meta.endpoints.new.atom }));

  // Keep README counts/tables in sync with the data.
  fs.writeFileSync(path.resolve(rootDir, 'README.md'), renderReadme(meta, stats));

  // Size guard: notes for files served from GitHub instead of the CDN,
  // warnings only when a file approaches GitHub's own hard limit.
  const warnings = [];
  const notes = [];
  for (const f of ['all.json', 'all.csv', 'all.xlsx', 'exits.json']) {
    const p = path.join(base, f);
    if (!fs.existsSync(p)) continue;
    const size = fs.statSync(p).size;
    const mb = (size / 1048576).toFixed(1);
    if (size > SIZE_WARN_AT) {
      warnings.push(
        `${f} is ${mb} MB — GitHub rejects files over ${GITHUB_FILE_LIMIT / 1048576} MB; ` +
          'slim or split it before the next pushes fail.'
      );
    } else if (size > CDN_SAFE_BYTES) {
      notes.push(
        `${f} is ${mb} MB (over jsDelivr's ${CDN_FILE_LIMIT / 1048576} MB limit), ` +
          'so meta.json and the README link it from raw.githubusercontent.com.'
      );
    }
  }

  return { ...stats, warnings, notes, pruned, sources: meta.sources };
}

// Build the endpoint catalog. Every entry carries a ready-to-use CDN URL.
const SOURCE_SITES = {
  techstars: 'https://www.techstars.com/portfolio',
  yc: 'https://www.ycombinator.com/companies',
  antler: 'https://www.antler.co/portfolio',
  500: 'https://500.co/portfolio',
  ef: 'https://www.joinef.com/portfolio/',
  alchemist: 'https://www.alchemistaccelerator.com/portfolio',
  plugandplay: 'https://www.plugandplaytechcenter.com/innovation-services/startups/our-startups',
  sosv: 'https://sosv.com/portfolio/',
  speedrun: 'https://speedrun.a16z.com/companies',
  itucekirdek: 'https://girisimler.itucekirdek.com/',
  sparklabs: 'https://www.sparklabs.co.kr/en/portfolio',
  founderinstitute: 'https://fi.co/graduates',
  cdl: 'https://creativedestructionlab.com/companies/',
  startx: 'https://startx.com/companies',
  parallel18: 'https://parallel18.com/startup-directory/',
  era: 'https://www.eranyc.com/companies/',
  seedcamp: 'https://seedcamp.com/our-companies/',
  startmate: 'https://www.startmate.com/portfolio',
  startupwiseguys: 'https://startupwiseguys.com/portfolio/',
  jstartup: 'https://www.j-startup.go.jp/en/startups/',
  iterative: 'https://www.iterative.vc/companies',
  surge: 'https://surge.peakxv.com/',
  astanahub: 'https://astanahub.com/en/',
  platanus: 'https://platan.us/portafolio',
  baobab: 'https://thebaobabnetwork.com/portfolio',
  startupchile: 'https://startupchile.org/en/portfolio/',
  villageglobal: 'https://www.villageglobal.com/portfolio',
  foundersfactory: 'https://foundersfactory.com/portfolio/',
  aef: 'https://www.ent-fund.org/en/portfolio/hk',
  zhenfund: 'https://www.zhenfund.com/en/company',
  miracleplus: 'https://www.miracleplus.com/en/companies',
  catalonia: 'https://startupshub.catalonia.com/list-of-startups',
  sbir: 'https://www.sbir.gov/awards',
  kima: 'https://www.kimaventures.com/portfolio',
  a16z: 'https://a16z.com/portfolio/',
  indexventures: 'https://www.indexventures.com/companies/',
  northzone: 'https://northzone.com/portfolio',
  svangel: 'https://svangel.com/portfolio',
  pointnine: 'https://www.pointnine.com/all-companies',
  khosla: 'https://www.khoslaventures.com/portfolio',
  imec: 'https://www.imecistart.com/portfolio',
  workup: 'https://www.workup.ist/',
  kworks: 'https://kworks.ku.edu.tr/',
  lonca: 'https://www.loncagirisim.com/',
  pilot: 'https://ttventures.com.tr/pilot',
  qnbeyond: 'https://qnbeyond.com/',
  turkeyprograms: 'https://github.com/yigitmeteozcan/startups/blob/main/src/data/turkey-programs.json',
  vc212: 'https://212.vc/portfolio/',
  turkeyraised: 'https://yigitmeteozcan.github.io/startups/funding.html?in=turkey',
  eic: 'https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en',
};

const SOURCE_LABELS = {
  techstars: 'Techstars',
  yc: 'Y Combinator',
  antler: 'Antler',
  500: '500 Global',
  ef: 'Entrepreneur First',
  alchemist: 'Alchemist',
  plugandplay: 'Plug and Play',
  sosv: 'SOSV (HAX, IndieBio)',
  speedrun: 'a16z speedrun',
  itucekirdek: 'İTÜ Çekirdek',
  sparklabs: 'SparkLabs',
  founderinstitute: 'Founder Institute',
  cdl: 'Creative Destruction Lab',
  startx: 'StartX',
  parallel18: 'parallel18',
  era: 'ERA',
  seedcamp: 'Seedcamp',
  startmate: 'Startmate',
  startupwiseguys: 'Startup Wise Guys',
  jstartup: 'J-Startup',
  iterative: 'Iterative',
  surge: 'Surge (Peak XV)',
  astanahub: 'Astana Hub',
  platanus: 'Platanus',
  baobab: 'Baobab Network',
  startupchile: 'Start-Up Chile',
  villageglobal: 'Village Global',
  foundersfactory: 'Founders Factory',
  aef: 'Alibaba Entrepreneurs Fund (HK)',
  zhenfund: 'ZhenFund',
  miracleplus: 'MiraclePlus',
  catalonia: 'Barcelona & Catalonia Startup Hub',
  sbir: 'US SBIR awards',
  kima: 'Kima Ventures',
  a16z: 'Andreessen Horowitz',
  indexventures: 'Index Ventures',
  northzone: 'Northzone',
  svangel: 'SV Angel',
  pointnine: 'Point Nine',
  khosla: 'Khosla Ventures',
  imec: 'imec.istart',
  workup: 'Workup (İş Bankası)',
  kworks: 'KWORKS',
  lonca: 'Lonca (Kuveyt Türk)',
  pilot: 'PİLOT (Türk Telekom)',
  qnbeyond: 'QNBEYOND',
  turkeyprograms: 'More Turkish programs',
  vc212: '212 and Simya VC',
  turkeyraised: 'Turkish startups with a round or exit',
  eic: 'EIC Accelerator (EU)',
};

function buildMeta({ counts, groupIndexes, generatedAt, bySource = {}, status = {}, dataDir = null }) {
  const tooBigForCdn = (p) => {
    try {
      return Boolean(dataDir) && fs.statSync(path.join(dataDir, p)).size > CDN_SAFE_BYTES;
    } catch (_) {
      return false;
    }
  };
  // GitHub itself answers every time. jsDelivr turns some requests away (in December
  // 2026 about 7 in 100) because the repository is over its 50 MB limit, so only
  // the files that need their own content type stay there: a feed for a feed reader
  // and a CSV that a click should download. Files over 20 MB never work there.
  const url = (p) => `${/\.(xml|csv)$/.test(p) && !tooBigForCdn(p) ? CDN_BASE : RAW_BASE}/${p}`;
  const collection = (subdir) =>
    Object.entries(groupIndexes[subdir] || {})
      .map(([name, info]) => ({
        name,
        slug: info.slug,
        count: info.count,
        api: url(info.file),
      }))
      .sort((a, b) => b.count - a.count);

  return {
    generatedAt,
    sources: Object.keys(bySource).map((name) => ({
      name,
      label: SOURCE_LABELS[name] || name,
      site: SOURCE_SITES[name] || '',
      count: bySource[name],
      ...(status[name] || {}),
    })),
    cdn: CDN_BASE,
    raw: RAW_BASE,
    total: counts.all,
    startups: counts.startups,
    endpoints: {
      all: { count: counts.all, api: url('all.json'), csv: url('all.csv'), xlsx: url('all.xlsx') },
      unicorns: { count: counts.unicorns, api: url('unicorns.json') },
      exits: { count: counts.exits, api: url('exits.json') },
      bCorps: { count: counts.bCorps, api: url('b-corps.json') },
      current: { count: counts.current, api: url('current.json') },
      hiring: { count: counts.hiring || 0, api: url('hiring.json'), csv: url('hiring.csv') },
      new: { count: counts.recent || 0, days: NEW_DAYS, api: url('new.json'), csv: url('new.csv'), atom: url('new.xml') },
      founders: { count: counts.founders || 0, api: url('founders.json') },
      ...(counts.turkeyJobs && counts.turkeyJobs.jobs ? { turkeyJobs: { count: counts.turkeyJobs.jobs, companies: counts.turkeyJobs.companies, api: url('turkey-jobs.json'), note: 'Open jobs at startups and technopark companies in Turkey, read on their own careers pages in the last 30 days, with what shows that the company is real' } } : {}),
      ...(counts.jobs ? { jobs: { count: counts.jobs, api: url('jobs.json') } } : {}),
      ...(counts.news ? { news: { count: counts.news, api: url('news.json') } } : {}),
      ...(counts.funding ? { funding: { count: counts.funding, api: url('funding.json'), csv: url('funding.csv'), atom: url('funding.xml'), credit: 'Tech.eu Funding Explorer (CC BY 4.0), https://funding.tech.eu' } } : {}),
      ...(counts.raises ? { raises: { count: counts.raises, api: url('raises.json'), credit: 'Headlines startups list on their pages at Y Combinator, Hacker News, TechNode, LatamList, Wamda, and the Barcelona & Catalonia Startup Hub (Government of Catalonia)', note: 'Rounds outside Tech.eu, most of them in the United States: who, how much, which round and the address of the story. With month: true only the month is known' } } : {}),
      ...(counts.turkeyRounds ? { turkeyRounds: { count: counts.turkeyRounds, api: url('turkey-rounds.json'), csv: url('turkey-rounds.csv'), credit: 'Tech.eu Funding Explorer (CC BY 4.0), https://funding.tech.eu', note: 'Every known round of a Turkish startup since 2008, with what the company does and its website. A round from elsewhere names its page in `source`' } } : {}),
      ...(counts.turkeyExits ? { turkeyExits: { count: counts.turkeyExits, api: url('turkey-exits.json'), csv: url('turkey-exits.csv'), credit: 'Tech.eu Funding Explorer (CC BY 4.0), https://funding.tech.eu', note: 'Turkish companies that were bought: when, by whom and, where it is known, for how much' } } : {}),
      ...(counts.filings ? { filings: { count: counts.filings, api: url('filings.json'), credit: 'Form D filings, U.S. Securities and Exchange Commission (public records)', note: 'Private rounds in the United States since October 2025 as the companies reported them: how much is sold, of how much offered, since when and to how many investors. Chosen by us from all filings: operating companies in startup fields, no funds, listed companies or amendments. The form names no lead investor and no Series; told has the story when a headline is known' } } : {}),
      ...(counts.events ? { events: { count: counts.events, api: url('events.json'), csv: url('events.csv') } } : {}),
      ...(counts.projects ? { projects: { count: counts.projects, api: url('projects.json'), note: 'Hackathon results as the teams state them on GitHub' } } : {}),
      ...(counts.grants ? { grants: { count: counts.grants, api: url('grants.json'), credit: 'NSF Award Search and NIH RePORTER, public data of the US government', note: 'US startups that won an SBIR or STTR grant of the National Science Foundation or the National Institutes of Health since 2024, newest first.' } } : {}),
      ...(counts.milestones ? { milestones: { count: counts.milestones, api: url('milestones.json'), credit: 'openFDA (CC0) and ClinicalTrials.gov, U.S. National Library of Medicine', note: 'Medical devices of these startups that the FDA cleared, and clinical studies they registered, since 2024. Matched by us on name, field and country' } } : {}),
      ...(counts.euProjects && counts.euProjects.count ? { euProjects: { ...counts.euProjects, api: url('eu-projects.json'), credit: 'CORDIS, © European Union (CC BY 4.0)', note: 'Horizon Europe and Horizon 2020 projects these startups take part in, with the money each one gets. Matched by us: by number for EIC startups, on name, country and field for all others' } } : {}),
      ...(counts.movers ? { movers: { count: counts.movers, api: url('movers.json'), note: 'Startups on the move: GitHub stars, npm downloads, Hugging Face, Hacker News, started hiring, asking for people in "Who is hiring?", FDA clearances and new clinical studies; counted several times a day' } } : {}),
      ...(counts.game ? { game: { count: counts.game, api: url('game.json'), note: 'Would you have backed it? Five old startups a day, with the answers' } } : {}),
      ...(counts.indie ? { indie: { count: counts.indie, api: url('indie.json'), note: 'Independent AI startups from the open list awesome-ai-startups (CC0), newest first.' } } : {}),
      ...(counts.technoparks && counts.technoparks.count ? { technoparks: { ...counts.technoparks, api: url('technoparks.json'), note: 'Companies with an office in technoparks in Turkey and the US, from the parks’ own lists (`parks[].country`); one its park’s list lacks has `foundAt`, with the open source that gives it an address there, and a park with `partial` publishes no list. Not startups of an accelerator, and not counted among them. `raised` is the newest funding round under the same name in the same country (Tech.eu Funding Explorer, CC BY 4.0). `patents`: linked open EP data, European Patent Office (CC BY 4.0)' } } : {}),
      ...(counts.launches ? { launches: { count: counts.launches, api: url('launches.json'), note: 'Products shown on Hacker News that sound like a company, in the makers’ own words' } } : {}),
      ...(counts.funds ? { funds: { count: counts.funds, api: url('funds.json'), credit: 'Counted from Tech.eu Funding Explorer rounds (CC BY 4.0), https://funding.tech.eu' } } : {}),
      ...(counts.investors ? { investors: { count: counts.investors, api: url('investors.json'), credit: 'Counted from Tech.eu Funding Explorer rounds and exits (CC BY 4.0), https://funding.tech.eu; homes from Wikidata (CC0) or the investors’ own websites', note: 'The investors whose record is complete, with all their rounds in Europe, exits and best funded startups' } } : {}),
      ...(counts.raise ? { raise: { count: counts.raise.count, api: url('raise.json'), log: url('raise-log.json'), model: url('raise-model.json'), tested: (({ count, ...rest }) => rest)(counts.raise), note: 'Our estimate of who raises next, with how earlier ones did. Not investment advice' } } : {}),
      ...(counts.alumni && counts.alumni.count ? { alumni: { ...counts.alumni, api: url('alumni.json'), note: 'Founders who worked at companies like Palantir, Stripe or Google, read from what they write about themselves on their accelerator’s page, with the words it was read from; for companies outside the US, like Peak, Careem or Klarna, also from startup news, with the article (`by`); `thin` marks founders of whom the startup’s text, year, country or profile is not known, they are not counted' } } : {}),
      feed: { days: 30, api: url('feed.json') },
      weekly: { api: url('weekly.json') },
      trends: { api: url('trends.json') },
      benchmarks: { api: url('benchmarks.json'), note: 'European rounds of the last 24 months by stage, sector and country, the middle round per year, and how many startups raise again, next to what published reports say' },
      search: { count: counts.all, api: url('search.json') },
      live: { api: url('live.json') },
      leaderboard: { api: url('leaderboard.json') },
      stats: { api: url('stats.json') },
      ...(fs.existsSync(path.join(dataDir || '', 'geo.json')) ? { geo: { api: url('geo.json') } } : {}),
    },
    collections: {
      'by-source': collection('by-source'),
      'by-year': collection('by-year'),
      'by-program': collection('by-program'),
      'by-region': collection('by-region'),
      'by-country': collection('by-country'),
      'by-industry': collection('by-industry'),
    },
  };
}

// XLSX is written separately (async). finalizeCompanies is idempotent, so it is
// safe to pass either raw or already-finalized companies here.
async function writeXlsx(companies, file) {
  ensureDir(path.dirname(file));
  // `file` is <root>/data/all.xlsx: the same details as the other files.
  await buildWorkbook(complete(companies, path.resolve(path.dirname(file), '..'))).xlsx.writeFile(file);
}

module.exports = {
  landOf,
  buildLeaderboard,
  buildFounders,
  toAtomFeed,
  writeDataset,
  writeXlsx,
  computeStats,
  renderStatsMarkdown,
  toCsv,
  csvThatFits,
  csvSafe,
  buildMeta,
  SOURCE_LABELS,
  CDN_FILE_LIMIT,
};
