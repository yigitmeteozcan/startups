// Facts about these startups in Wikidata -> data/_state/wikidata.json, by the
// domain of the website: its id there, country, the year it was founded, its
// LinkedIn and Crunchbase pages. They only fill what no portfolio says.
//
// Wikidata is open data (CC0). Read every two weeks, one question after the
// other: the websites of all companies there with a Crunchbase or LinkedIn page,
// then the facts of those whose website is one of ours. An entry counts when the website is the same and the name fits; two
// that fit, or two different values, say nothing. People are not read.

const fs = require('fs');
const path = require('path');
const { domainOf } = require('./data/unicorns');
const { COUNTRY_CODES } = require('./data/countries');
const { SHARED_HOSTS } = require('./shared-hosts');
const { fetchWithTimeout } = require('./http');
const { namesOf } = require('./clean');
const { looseKey, readJson } = require('./funding');

const API = 'https://query.wikidata.org/sparql';
const UA = { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'text/csv', 'Content-Type': 'application/x-www-form-urlencoded' };
const STALE = 14 * 86400000;
const PAUSE = 2000;
const BATCH = 250;
const BY_CODE = new Map(Object.entries(COUNTRY_CODES).map(([name, code]) => [code, name]));

// P2088 Crunchbase, P4264 LinkedIn, P856 website, P17 country, P571 founded
const sitesWith = (page) => `SELECT ?i ?web WHERE { ?i wdt:${page} ?page ; wdt:P856 ?web }`;
const factsOf = (ids) => `SELECT ?i ?name ?web ?cc ?born ?li ?cb WHERE { VALUES ?i { ${ids.map((q) => `wd:${q}`).join(' ')} } ?i wdt:P856 ?web .
OPTIONAL { ?i wdt:P17/wdt:P297 ?cc } OPTIONAL { ?i wdt:P571 ?born } OPTIONAL { ?i wdt:P4264 ?li } OPTIONAL { ?i wdt:P2088 ?cb }
OPTIONAL { ?i rdfs:label ?name FILTER(LANG(?name) = "en") } }`;
const idOf = (url) => (/Q\d+$/.exec(url || '') || [])[0];

function rowsOf(text) {
  const out = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); out.push(row); row = []; cell = ''; } else cell += ch;
  }
  if (cell || row.length) out.push([...row, cell]);
  const [head = [], ...body] = out;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, k) => [h, r[k]])));
}

const one = (set) => (set.size === 1 ? [...set][0] : '');
const fits = (name, c) => {
  const k = looseKey(name);
  return namesOf(c).map(looseKey).some((n) => n === k || (Math.min(n.length, k.length) >= 4 && (n.includes(k) || k.includes(n))));
};

// rows of the answers -> { domain: { q, c, y, li, cb } } for the startups here
function matchItems(rows, companies) {
  const items = new Map();
  for (const r of rows) {
    const q = idOf(r.i), d = domainOf(r.web);
    if (!q || !d || SHARED_HOSTS.has(d)) continue;
    if (!items.has(q)) items.set(q, { q, name: r.name, sites: new Set(), c: new Set(), y: new Set(), li: new Set(), cb: new Set() });
    const x = items.get(q);
    x.sites.add(d);
    if (BY_CODE.get(r.cc)) x.c.add(BY_CODE.get(r.cc));
    if (/^[12]\d{3}-/.test(r.born || '')) x.y.add(Number(r.born.slice(0, 4)));
    if (/^[\w%.&-]+$/.test(r.li || '')) x.li.add(r.li);
    if (/^[\w-]+$/.test(r.cb || '')) x.cb.add(r.cb);
  }
  const at = new Map();
  for (const x of items.values()) for (const d of x.sites) at.set(d, [...(at.get(d) || []), x]);
  const out = {};
  for (const c of companies) {
    const d = domainOf(c.website);
    const list = (at.get(d) || []).filter((x) => fits(x.name, c));
    if (list.length !== 1 || out[d]) continue;
    const [x] = list;
    out[d] = Object.fromEntries(Object.entries({ q: x.q, name: x.name, c: one(x.c), y: one(x.y), li: one(x.li), cb: one(x.cb) }).filter(([, v]) => v));
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}

const fileOf = (rootDir) => path.join(rootDir, 'data', '_state', 'wikidata.json');
const loadWikidata = (rootDir) => readJson(fileOf(rootDir), {}).sites || {};

async function updateWikidata({ rootDir, companies, now = Date.now(), fetchFn = fetchWithTimeout, pause = PAUSE, log = console.log } = {}) {
  const before = readJson(fileOf(rootDir), {});
  if (before.readAt && now - Date.parse(before.readAt) < STALE) return before.sites;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const ask = async (query) => {
    for (let attempt = 1; ; attempt++) {
      const res = await fetchFn(API, { method: 'POST', headers: UA, body: new URLSearchParams({ query }).toString() }, 90000);
      if (res.ok) { const rows = rowsOf(await res.text()); await wait(pause); return rows; }
      if (attempt === 3) throw new Error(`HTTP ${res.status}`);
      await wait(pause * 8 * attempt);
    }
  };
  const ours = new Set(companies.map((c) => domainOf(c.website)).filter((d) => d && !SHARED_HOSTS.has(d)));
  const ids = new Set();
  for (const page of ['P2088', 'P4264']) for (const r of await ask(sitesWith(page))) if (idOf(r.i) && ours.has(domainOf(r.web))) ids.add(idOf(r.i));
  const rows = [], list = [...ids].sort();
  for (let i = 0; i < list.length; i += BATCH) rows.push(...await ask(factsOf(list.slice(i, i + BATCH))));
  const sites = matchItems(rows, companies);
  const had = Object.keys(before.sites || {}).length, has = Object.keys(sites).length;
  if (has < had * 0.8) throw new Error(`only ${has} startups, ${had} before`);
  fs.mkdirSync(path.dirname(fileOf(rootDir)), { recursive: true });
  const lines = Object.entries(sites).map(([d, x]) => `${JSON.stringify(d)}:${JSON.stringify(x)}`);
  fs.writeFileSync(fileOf(rootDir), `{"readAt":${JSON.stringify(new Date(now).toISOString())},"credit":"Wikidata (CC0)","sites":{\n${lines.join(',\n')}\n}}\n`);
  log(`   Wikidata: ${has} of these startups are there.`);
  return sites;
}

// A former owner of the address, or a new one: founded years after it joined, a
// generation before, or ten years before in another country.
function another(x, c) {
  const joined = Number(c.year);
  if (!x.y || !joined) return false;
  const age = joined - x.y;
  return age < -2 || age > 30 || (age > 10 && Boolean(x.c && c.country && x.c !== c.country));
}

// Fills blanks, and says so (`countryVia`, `foundedVia`).
function applyWikidata(companies, sites) {
  const count = { found: 0, country: 0, founded: 0, linkedin: 0, crunchbase: 0 };
  for (const c of companies) {
    delete c.wikidata;
    const x = sites[domainOf(c.website)];
    if (!x || !fits(x.name, c) || another(x, c)) continue;
    c.wikidata = x.q;
    count.found++;
    if (!c.country && x.c) { c.country = x.c; c.countryVia = 'Wikidata'; count.country++; }
    if (!c.founded && x.y && !(Number(c.year) && x.y > Number(c.year) + 1)) { c.founded = x.y; c.foundedVia = 'Wikidata'; count.founded++; }
    c.social = c.social || {};
    if (!c.social.linkedin && x.li) { c.social.linkedin = `https://www.linkedin.com/company/${x.li}`; count.linkedin++; }
    if (!c.social.crunchbase && x.cb) { c.social.crunchbase = `https://www.crunchbase.com/organization/${x.cb}`; count.crunchbase++; }
  }
  return count;
}

module.exports = { updateWikidata, applyWikidata, loadWikidata, matchItems, rowsOf };
