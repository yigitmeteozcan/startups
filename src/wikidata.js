// Facts about these startups in Wikidata -> data/_state/wikidata.json, by the
// domain of the website: its id there, country, the year it was founded, who
// founded it, the stock exchange it is on, its LinkedIn and Crunchbase pages.
// They only fill what no portfolio says.
//
// Wikidata is open data (CC0). Read every two weeks, one question after the
// other: the websites of all companies there, then the facts of those whose
// website is one of ours. An entry counts when the website is the same and the
// name fits; two that fit, or two different values, say nothing. Of the people
// only the names of the founders are read.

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

// P2088 Crunchbase, P4264 LinkedIn, P856 website, P17 country, P571 founded,
// P112 founder, P414 stock exchange, P31 kind of thing: a business, a company, a
// public company, an enterprise, a software or a technology company
const sitesWith = (page) => `SELECT ?i ?web WHERE { ?i wdt:${page} ?page ; wdt:P856 ?web }`;
const sitesOf = (kind) => `SELECT ?i ?web WHERE { ?i wdt:P31 wd:${kind} ; wdt:P856 ?web }`;
const PAGES = ['P2088', 'P4264', 'P414', 'P112'], KINDS = ['Q4830453', 'Q783794', 'Q891723', 'Q6881511', 'Q1058914', 'Q18388277'];
const values = (ids) => `VALUES ?i { ${ids.map((q) => `wd:${q}`).join(' ')} }`;
const foundersOf = (ids) => `SELECT ?i ?founder WHERE { ${values(ids)} ?i wdt:P112 ?p . ?p wdt:P31 wd:Q5 ; rdfs:label ?founder FILTER(LANG(?founder) = "en") }`;
// Only where it is today: a listing with an end is over.
const exchangesOf = (ids) => `SELECT ?i ?exchange ?ticker WHERE { ${values(ids)} ?i p:P414 ?s . ?s ps:P414 ?x . ?x rdfs:label ?exchange FILTER(LANG(?exchange) = "en") OPTIONAL { ?s pq:P249 ?ticker } FILTER NOT EXISTS { ?s pq:P582 ?end } }`;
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

const JAPAN = /tokyo|nagoya|osaka|fukuoka|q-board|jasdaq|mothers/i;
const one = (set) => (set.size === 1 ? [...set][0] : '');
const bare = (s) => looseKey(String(s || '').replace(/\s*\([^)]*\)\s*$/, ''));
// "Aurora" is Aurora Innovation; but "Lawson Entertainment" is only a part of Lawson.
const isIt = (name, c) => { const k = bare(name); return namesOf(c).map(bare).some((n) => n === k || (n.length >= 4 && k.startsWith(n))); };
const fits = (name, c) => {
  const k = looseKey(name);
  return namesOf(c).map(looseKey).some((n) => n === k || (Math.min(n.length, k.length) >= 4 && (n.includes(k) || k.includes(n))));
};

// rows of the answers -> { domain: { q, c, y, li, cb, f, x } } for the startups here
function matchItems(rows, companies, { founders = [], exchanges = [] } = {}) {
  const people = new Map(), stock = new Map();
  const add = (map, q, v) => { if (q && v) map.set(q, (map.get(q) || new Set()).add(v)); };
  for (const r of founders) add(people, idOf(r.i), r.founder.replace(/\s*\([^)]*\)$/, '').trim());
  // Traded over the counter is what is left of many a listing.
  for (const r of exchanges) if (!/^OTC/i.test(r.exchange)) add(stock, idOf(r.i), r.ticker ? `${r.exchange}: ${r.ticker}` : r.exchange);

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
    const all = (at.get(d) || []).filter((x) => fits(x.name, c)), same = all.filter((x) => namesOf(c).map(bare).includes(bare(x.name)));
    const list = all.length > 1 && same.length === 1 ? same : all;
    if (list.length !== 1 || out[d]) continue;
    const [x] = list, f = [...(people.get(x.q) || [])], shares = [...(stock.get(x.q) || [])], on = shares.find((e) => JAPAN.test(e)) || shares[0];
    out[d] = { ...Object.fromEntries(Object.entries({ q: x.q, name: x.name, c: one(x.c), y: one(x.y), li: one(x.li), cb: one(x.cb) }).filter(([, v]) => v)), ...(f.length ? { f } : {}), ...(on ? { x: on } : {}) };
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
  for (const query of [...PAGES.map(sitesWith), ...KINDS.map(sitesOf)]) for (const r of await ask(query)) if (idOf(r.i) && ours.has(domainOf(r.web))) ids.add(idOf(r.i));
  const rows = [], founders = [], exchanges = [], list = [...ids].sort();
  for (let i = 0; i < list.length; i += BATCH) {
    const some = list.slice(i, i + BATCH);
    rows.push(...await ask(factsOf(some)));
    founders.push(...await ask(foundersOf(some)));
    exchanges.push(...await ask(exchangesOf(some)));
  }
  const sites = matchItems(rows, companies, { founders, exchanges });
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

// Fills blanks, and says so (`countryVia`, `foundedVia`, `foundersVia`, `statusVia`).
function applyWikidata(companies, sites) {
  const count = { found: 0, country: 0, founded: 0, founders: 0, public: 0, linkedin: 0, crunchbase: 0 };
  for (const c of companies) {
    delete c.wikidata;
    const x = sites[domainOf(c.website)];
    if (!x || !fits(x.name, c) || another(x, c)) continue;
    c.wikidata = x.q;
    count.found++;
    if (!c.country && x.c) { c.country = x.c; c.countryVia = 'Wikidata'; count.country++; }
    if (!c.founded && x.y && !(Number(c.year) && x.y > Number(c.year) + 1)) { c.founded = x.y; c.foundedVia = 'Wikidata'; count.founded++; }
    // Y Combinator's own pages are read for founders, so its records wait for them.
    if (x.f && !(c.founders || []).length && c.source !== 'yc' && isIt(x.name, c)) { c.founders = x.f.map((name) => ({ name, role: 'Founder', linkedin: '' })); c.foundersVia = 'Wikidata'; count.founders++; }
    // On the stock market: no startup to invest in any more, which the portfolio doesn't say.
    // (In Japan many have left the exchange since, and Wikidata doesn't say so: that is an exit, no more.)
    if (x.x && !c.status && isIt(x.name, c)) {
      const old = JAPAN.test(x.x);
      if (!old) Object.assign(c, { status: 'public', stock: x.x, statusVia: 'Wikidata' });
      else if (!c.isExit) c.statusVia = 'Wikidata';
      if (!c.isExit || !old) count.public++;
      c.isExit = true;
    }
    c.social = c.social || {};
    if (!c.social.linkedin && x.li) { c.social.linkedin = `https://www.linkedin.com/company/${x.li}`; count.linkedin++; }
    if (!c.social.crunchbase && x.cb) { c.social.crunchbase = `https://www.crunchbase.com/organization/${x.cb}`; count.crunchbase++; }
  }
  return count;
}

module.exports = { updateWikidata, applyWikidata, loadWikidata, matchItems, rowsOf };
