// Private rounds in the US as companies must report them -> data/filings.json.
//
// A company that sells shares to investors without going public files a "Form D" with
// the SEC within 15 days of the first sale: who, where, how much is offered, how much
// is sold. Most of these rounds are never in the news. The filings are public records
// of the US government, free to use (sec.gov/privacy).
//
// Kept are facts about the company. The people named on the form (directors, officers,
// who sells), their addresses and the phone number are never read into a row.
//
// Most of the 250 filings a day are not startups: funds, houses, oil wells, listed
// companies, and forms that sell a fairy tale. `isStartup` says which ones stay.
//
// The SEC wants every program to say who runs it and how to reach them. That is
// SEC_CONTACT, a secret of the repository; without it nothing is asked and the file
// stays as it is. At most ten requests a second are allowed; this makes about five.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { nameKey, toLines, readJson } = require('./funding');

const FORM_D = 'SEC Form D';
const SEC = 'https://www.sec.gov';
const DAY = 86400000;
const START = '2025-10-01'; // the day the file begins
const day = (v) => new Date(v).toISOString().slice(0, 10);
const near = (a, b, days) => Math.abs(Date.parse(a) - Date.parse(b)) <= days * DAY;

// ── Which filings are startups ───────────────────────────────────────

const TECH = { 'Other Technology': 'Technology', Computers: 'Computers', Telecommunications: 'Telecom', Biotechnology: 'Biotech', Pharmaceuticals: 'Biotech', 'Other Health Care': 'Health', 'Health Insurance': 'Health', 'Energy Conservation': 'Energy', 'Environmental Services': 'Climate' };
// Here a startup is one of many kinds of business, so more is asked of it.
const MIXED = { Other: '', Manufacturing: 'Manufacturing', 'Business Services': 'Business services', Retailing: 'Retail', Agriculture: 'Agriculture', 'Other Energy': 'Energy', 'Other Banking and Financial Services': 'Fintech', Insurance: 'Insurance', 'Other Travel': 'Travel', 'Airlines and Airports': 'Aerospace' };
const STATES = 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Puerto Rico|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming'.split('|');
const CODES = 'AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|PR|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY'.split('|');
const STATE = new Map(STATES.map((s, i) => [s.toUpperCase(), { name: s, code: CODES[i] }]));
const NOT_A_STARTUP = /\b(acquisitions?|spac|merger|funds?|spv|trust|bancorp|bancshares|reit|realty|real estate|holdco|opco|blocker|feeder|(?:life|title) insurance|annuity|insurance co(?:mpany)?|captive)\b|\b(?:II|III|IV|V|VI|VII|VIII|IX)(?:,? inc\.?)?$/i;
const OTHER_TRADE = /\b(bank\w*|financial holdings?|propert(?:y|ies)|housing|homes?|foundation|church|ministr(?:y|ies)|school|academy|minerals?|mining|mines?|gold|silver|copper|lithium|uranium|rare earths?|oil|petroleum|royalt(?:y|ies)|drilling|land|estates?|hotels?|resorts?|apartments?|capital|partners|ventures|investments?|cattle|ranch|farms?|brew(?:ing|ery)|distill\w*|spirits|vodka|whiske?y|winer?y?|vineyards?|restaurants?|golf|country club|cemetery|film|pictures|entertainment|productions?|lending|mortgage|franchis\w+)\b/i;
const LEAST = 250000; // dollars that are in

function isStartup(f) {
  if (f.type !== 'D' || f.test || f.amendment || f.combination) return false;
  if (f.entity !== 'Corporation' || !(f.industry in TECH || f.industry in MIXED)) return false;
  // A number for its trade is given to companies that report to the public.
  if (f.sic) return false;
  if (!(f.sold >= LEAST) || f.sold > 2e10 || !f.filed) return false;
  if (!STATE.has(f.jurisdiction)) return false;
  // "FX Suites Ltd" of Denver: a hundred million from 10,000 investors, on the first day.
  if (f.offered == null && f.sold >= 2e7 && (!f.firstSale || near(f.firstSale, f.filed, 45)) && (f.investors <= 1 || f.investors >= 1000)) return false;
  if (/\b(?:LTD|LIMITED)\b/i.test(f.name) && f.jurisdiction !== 'DELAWARE' && f.sold >= 1e7) return false;
  if (NOT_A_STARTUP.test(f.name)) return false;
  if (f.industry in MIXED && (f.jurisdiction !== 'DELAWARE' || OTHER_TRADE.test(f.name))) return false;
  // Filed long after the money came in: history, not news.
  return !(f.firstSale && Date.parse(f.filed) - Date.parse(f.firstSale) > 400 * DAY);
}

// ── A row ────────────────────────────────────────────────────────────

const LEGAL = /[\s,]+(?:inc|incorporated|corp|corporation|pbc|p\.b\.c|public benefit corporation|ltd|limited|llc)\.?$/i;
const SHORT = new Set(['the', 'and', 'for', 'new', 'one', 'bio', 'lab', 'air', 'sea', 'sun', 'sky', 'fly', 'eye', 'ear', 'car', 'pay', 'pet', 'red', 'big', 'our', 'you', 'all', 'box', 'art', 'ice', 'key', 'way', 'aid', 'med', 'web', 'net', 'app', 'bot', 'dog', 'cat', 'joy', 'ray', 'oak', 'owl', 'bee', 'pie', 'tea', 'gym', 'fit', 'hub', 'zoo', 'max', 'sam', 'leo', 'of', 'on', 'in', 'by', 'to', 'at', 'go', 'my', 'we', 'up', 'co']);
// "SMART BARREL, INC." -> "Smart Barrel". Names that are not all in capitals stay as written.
function nameOf(entity) {
  let s = String(entity || '').replace(/\s*\/[A-Z]{2,3}\/?\s*$/, '').replace(/\s+/g, ' ').trim();
  for (let i = 0; i < 3 && LEGAL.test(s); i++) s = s.replace(LEGAL, '').replace(/[\s,]+$/, '');
  s = s.replace(/,?\s+an? [\w ]+ corporation$/i, '');
  const letters = s.replace(/[^\p{L}]/gu, '');
  if (letters.length > 4 && letters === letters.toUpperCase()) {
    s = s.split(' ').map((w) => {
      const l = w.replace(/[^\p{L}]/gu, '');
      if (/[\d.&]/.test(w) || (l.length <= 3 && !SHORT.has(l.toLowerCase())) || !/[AEIOUY]/.test(l)) return w;
      return w.toLowerCase().replace(/(^|[-'’(])(\p{L})/gu, (m, a, b) => (/['’]/.test(a) ? m : a + b.toUpperCase()));
    }).join(' ');
  }
  return s;
}
const townOf = (city) => {
  const s = String(city || '').split(',')[0].replace(/\s+/g, ' ').trim();
  return s === s.toUpperCase() || s === s.toLowerCase() ? s.toLowerCase().replace(/(^|[\s.-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : s;
};

// "ONTARIO, CANADA", "ENGLAND, UNITED KINGDOM", "ISRAEL".
const landOf = (s) => (/KOREA/i.test(s) ? 'South Korea' : String(s || '').split(',').pop().trim().toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\bOf\b/g, 'of').replace(/^Unknown$/, ''));

// The form knows no "Seed" or "Series A"; now and then the filer writes it in.
function stageOf(f) {
  const m = /\bseries ([a-h])(?:[- ]?\d)?\b/i.exec(f.about || '');
  if (m) return `Series ${m[1].toUpperCase()}`.replace(/Series [D-H]/, 'Series D+');
  if (/\bpre-?seed\b/i.test(f.about)) return 'Pre-Seed';
  if (/\bseed\b/i.test(f.about)) return 'Seed';
  return f.debt && !f.equity && !f.option && !/\b(?:safe|convertible|simple agreement|equity)\b/i.test(f.about) ? 'Debt' : '';
}
const securityOf = (f) => (/\b(?:safes?|simple agreements?|convertible|future equity)\b/i.test(f.about) || (f.option && f.debt) ? 'SAFE or convertible note' : f.equity ? 'Shares' : f.debt ? 'Debt' : f.option ? 'SAFE, option or warrant' : '');

const dashed = (a) => String(a).replace(/^(\d{10})-?(\d{2})-?(\d{6})$/, '$1-$2-$3');
const pageOf = (f) => `${SEC}/Archives/edgar/data/${Number(f.cik)}/${f.accession.replace(/-/g, '')}/xslFormDX01/primary_doc.xml`;

function toRow(f, { rate = null, company = null } = {}) {
  const state = STATE.get(f.state);
  const eur = rate ? Number((f.sold * rate).toPrecision(3)) : null;
  const ids = company ? [company.id, ...(company.sameAs || [])] : [];
  const field = TECH[f.industry] ?? MIXED[f.industry];
  return {
    id: `sec-${f.accession}`, date: f.filed, company: company ? company.name : nameOf(f.name), legalName: f.name,
    country: state ? (state.name === 'Puerto Rico' ? 'Puerto Rico' : 'United States') : landOf(f.state), city: townOf(f.city), state: state ? state.name : '',
    sectors: company && (company.tags || []).length ? company.tags.slice(0, 3) : [field].filter(Boolean),
    stage: stageOf(f), amount: f.sold, currency: 'USD', amountUsd: f.sold, amountEur: eur,
    ...(f.offered > f.sold ? { offered: f.offered } : {}), ...(f.firstSale ? { firstSale: f.firstSale } : {}),
    ...(f.investors ? { investorCount: f.investors } : {}), security: securityOf(f), ...(f.founded ? { founded: f.founded } : {}),
    investors: [], ...(company && company.website ? { site: company.website } : {}), url: pageOf(f), reportedBy: FORM_D,
    ...(company ? { portfolio: ids, accelerators: [...new Set([company.source, ...(company.alsoIn || [])])] } : {}),
    source: FORM_D,
  };
}

// ── The startup in this dataset ──────────────────────────────────────

// The same name is not enough: also the same town or state. An address in Delaware is
// often the mailbox of the lawyer, so there only a long name counts. A company of three
// years is not the one that joined an accelerator eight years ago.
const MAILBOX = /^(?:dover|lewes|wilmington|newark|middletown|claymont)\b/i;
function finder(companies) {
  const by = new Map();
  const add = (n, c) => { const k = nameKey(nameOf(n)); if (k.length < 3) return; if (!by.has(k)) by.set(k, []); if (!by.get(k).includes(c)) by.get(k).push(c); };
  for (const c of companies) for (const n of [c.name, ...(c.formerNames || [])]) add(n, c);
  const lead = (c) => (c.sameAs || []).length + (c.source === 'yc' ? 5 : 0) + (c.website ? 1 : 0);
  return (f) => {
    const key = nameKey(nameOf(f.name)), state = STATE.get(f.state), all = by.get(key) || [];
    const filed = Number(f.filed.slice(0, 4)), mailbox = MAILBOX.test(f.city);
    const fit = all.filter((c) => {
      if (c.isExit || /^(?:acquired|inactive|public)$/i.test(c.status || '')) return false;
      if (c.country && c.country !== 'United States' && !mailbox) return false;
      const born = Number(c.founded) || Number(c.year) || Number(String(c.batch || '').match(/\d{4}/)) || 0;
      if (born && f.founded && (born < f.founded - 2 || born > f.founded + 6)) return false;
      // Older than five years, and yet it joined Y Combinator last year: another one.
      const exact = c.founded || c.source === 'yc' || c.source === 'speedrun';
      if (born && !f.founded && f.old && born > filed - (exact ? 3 : 0)) return false;
      const place = String(c.location || ''), town = nameKey(townOf(f.city));
      if (!mailbox && town.length > 3 && nameKey(place).includes(town)) return true;
      if (!mailbox && state && (place.includes(state.name) || new RegExp(`\\b${state.code}\\b`).test(place))) return true;
      // No town to compare: then the name must be a rare one that nobody else has.
      const alike = new Set(all.map((x) => x.country || 'United States')).size === 1;
      if (key.length < 8 || !alike) return false;
      const agrees = born && (f.founded ? Math.abs(born - f.founded) <= 2 : exact && born <= filed - 5);
      return mailbox ? !!agrees : !/\d|, [A-Z]{2}\b|,/.test(place) && (!born || !exact || !!agrees);
    });
    return fit.sort((a, b) => lead(b) - lead(a))[0] || null;
  };
}

// ── All rows ─────────────────────────────────────────────────────────

function buildFilings({ forms = [], companies = [], before = [], raises = [], rate = null, since = START }) {
  const find = finder(companies);
  const byId = new Map(companies.map((c) => [c.id, c]));
  const rows = new Map();
  for (const r of before) rows.set(r.id, r);
  for (const f of forms) {
    if (f.filed < since || !isStartup(f)) continue;
    const row = toRow(f, { rate, company: find(f) });
    rows.set(row.id, row);
  }
  // What the news said about the same round. The filing then only confirms it.
  const news = new Map();
  for (const r of raises) if (!r.month) for (const k of new Set([nameKey(r.company), ...(r.portfolio || [])])) { if (!news.has(k)) news.set(k, []); news.get(k).push(r); }
  const out = [];
  for (const r of rows.values()) {
    const { told, ...row } = r;
    if (row.portfolio) { const c = byId.get(row.portfolio[0]); if (c) { row.company = c.name; if (c.website) row.site = c.website; } }
    const story = [nameKey(row.company), ...(row.portfolio || [])].flatMap((k) => news.get(k) || [])
      .find((n) => (near(n.date, row.firstSale || row.date, 75) || near(n.date, row.date, 75)) && (n.amountUsd == null || (row.amountUsd <= n.amountUsd * 1.25 && row.amountUsd >= n.amountUsd * 0.3)));
    if (story) row.told = story.url;
    out.push(row);
  }
  // The same company, first sale and sum, filed twice.
  const seen = new Set();
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.amountUsd - a.amountUsd || (a.id < b.id ? -1 : 1)))
    .filter((r) => { const k = `${nameKey(r.legalName)}|${r.firstSale || r.date}|${r.amount}`; return !seen.has(k) && seen.add(k); });
}

// On the startups, next to the rounds they have. A round known from elsewhere stays as it is.
function applyFilings(companies, filings) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  const newest = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  let n = 0;
  for (const r of filings) {
    if (r.told) continue;
    for (const id of r.portfolio || []) {
      const c = byId.get(id);
      if (!c || (c.rounds || []).some((x) => x.url === r.url || ((near(x.date, r.date, 90) || near(x.date, r.firstSale || r.date, 90)) && x.by !== FORM_D))) continue;
      c.rounds = [...(c.rounds || []), { date: r.date, stage: r.stage, amountEur: r.amountEur, amountUsd: r.amountUsd, investors: [], url: r.url, by: FORM_D }].sort(newest);
      n++;
    }
  }
  return n;
}

// ── Reading sec.gov ──────────────────────────────────────────────────

const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, '&');
const inside = (xml, tag) => { const m = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(xml); return m ? m[1] : ''; };
const text = (xml, tag) => decode(inside(xml, tag)).replace(/\s+/g, ' ').trim();
const yes = (xml, tag) => /^(?:true|1|y)$/i.test(text(xml, tag));
const sum = (s) => (/^\d+(?:\.\d+)?$/.test(s) ? Number(s) : null);

// A filing as sec.gov keeps it (<accession>.txt): a few lines about the filer, then the form.
function readFiling(txt) {
  const xml = inside(txt, 'edgarSubmission') || (/<edgarSubmission[^>]*>([\s\S]*)<\/edgarSubmission>/.exec(txt) || [])[1] || '';
  if (!xml) return null;
  const head = txt.slice(0, txt.indexOf('<edgarSubmission'));
  const issuer = inside(xml, 'primaryIssuer'), at = inside(issuer, 'issuerAddress'), year = inside(issuer, 'yearOfInc');
  const o = inside(xml, 'offeringData'), what = inside(o, 'typesOfSecuritiesOffered'), sales = inside(o, 'offeringSalesAmounts');
  const line = (re) => ((re.exec(head) || [])[1] || '').trim();
  const filed = line(/FILED AS OF DATE:\s*(\d{8})/), first = text(inside(inside(o, 'typeOfFiling'), 'dateOfFirstSale'), 'value');
  return {
    accession: dashed(line(/ACCESSION NUMBER:\s*([\d-]+)/)), cik: text(issuer, 'cik').replace(/^0+/, ''), name: text(issuer, 'entityName'),
    city: text(at, 'city'), state: text(at, 'stateOrCountryDescription').toUpperCase(), jurisdiction: text(issuer, 'jurisdictionOfInc').toUpperCase(),
    entity: text(issuer, 'entityType'), founded: Number(text(year, 'value')) || null, old: yes(year, 'overFiveYears'),
    industry: text(o, 'industryGroupType'), type: text(xml, 'submissionType'), test: text(xml, 'testOrLive') === 'TEST',
    amendment: yes(o, 'isAmendment'), combination: yes(o, 'isBusinessCombinationTransaction'),
    firstSale: /^\d{4}-\d{2}-\d{2}/.test(first) ? first.slice(0, 10) : '', filed: filed.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'),
    equity: yes(what, 'isEquityType'), debt: yes(what, 'isDebtType'), option: yes(what, 'isOptionToAcquireType') || yes(what, 'isSecurityToBeAcquiredType'),
    about: `${text(what, 'descriptionOfOtherType')} ${text(sales, 'clarificationOfResponse')}`.trim(),
    offered: sum(text(sales, 'totalOfferingAmount')), sold: sum(text(sales, 'totalAmountSold')), investors: Number(text(inside(o, 'investors'), 'totalNumberAlreadyInvested')) || 0,
    sic: line(/STANDARD INDUSTRIAL CLASSIFICATION:[^\n[]*\[?(\d{4})/),
  };
}

// The list of a day: form, company, number, date, file. Funds and partnerships can be
// told by their name, so their forms are not opened.
const COMPANY = /\b(?:inc|incorporated|corp|corporation|company|co|pbc|ltd|limited|technologies|labs|therapeutics)\b\.?/i;
const NO_COMPANY = /\b(?:l\.?l\.?c|l\.?p|l\.?l\.?p|series of|fund|funds|trust|spv|reit|partners|partnership)\b\.?/i;
function readIndex(txt) {
  const out = [];
  for (const l of txt.split('\n')) {
    const m = /^D\s{2,}(.+?)\s{2,}(\d+)\s+(\d{8})\s+(edgar\/data\/\d+\/([\d-]+)\.txt)/.exec(l);
    if (m) out.push({ name: m[1].trim(), cik: m[2], date: m[3].replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'), file: m[4], accession: m[5] });
  }
  return out;
}
// "Latest filings", minutes old.
function readLatest(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const t = /^D - (.+?) \((\d{10})\) \(Filer\)$/.exec(text(e, 'title')), a = /accession-number=([\d-]+)/.exec(e);
    return t && a ? { name: t[1], cik: String(Number(t[2])), date: text(e, 'updated').slice(0, 10), accession: a[1], file: `edgar/data/${Number(t[2])}/${a[1]}.txt` } : null;
  }).filter(Boolean);
}
const worthOpening = (x) => COMPANY.test(x.name) && !NO_COMPANY.test(x.name);

// Every working day since START is read once; the days still to do, newest first.
function daysToRead(done, today, since = START) {
  const out = [];
  for (let t = Date.parse(today) - DAY; t >= Date.parse(since); t -= DAY) {
    const d = day(t), week = new Date(t).getUTCDay();
    if (week !== 0 && week !== 6 && !done.has(d)) out.push(d);
  }
  return out;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function readSec({ contact, seen, done, today, most = 900, log = console.log, get = null, pause = 190 }) {
  const ask = get || (async (url) => {
    const res = await fetchWithTimeout(url, { headers: { 'User-Agent': `open-dataset-sync ${contact}`, 'Accept-Encoding': 'gzip, deflate' } }, 30000);
    return { status: res.status, body: res.ok ? await res.text() : '' };
  });
  const forms = [], read = [], days = [];
  let left = most;
  const open = async (list) => {
    for (const x of list) {
      if (seen.has(x.accession)) continue;
      if (left <= 0) return false;
      seen.add(x.accession);
      read.push(x);
      if (!worthOpening(x)) continue;
      left--;
      await wait(pause);
      const { status, body } = await ask(`${SEC}/Archives/${x.file}`);
      if (status === 403 || status === 429) throw new Error(`sec.gov answered ${status}`);
      const f = body && readFiling(body);
      if (f) forms.push({ ...f, accession: f.accession || x.accession, filed: f.filed || x.date });
    }
    return true;
  };
  // A stop halfway keeps what is read; the day is read again next time.
  try {
    for (let page = 0; page < 5; page++) {
      const { status, body } = await ask(`${SEC}/cgi-bin/browse-edgar?action=getcurrent&type=D&company=&dateb=&owner=include&start=${page * 100}&count=100&output=atom`);
      if (status !== 200) throw new Error(`the latest filings: ${status}`);
      const list = readLatest(body), unknown = list.filter((x) => !seen.has(x.accession));
      await open(list);
      if (list.length < 40 || !unknown.length) break;
      await wait(pause);
    }
    for (const d of daysToRead(done, today)) {
      if (left <= 0) break;
      const [y, m] = d.split('-');
      await wait(pause);
      const { status, body } = await ask(`${SEC}/Archives/edgar/daily-index/${y}/QTR${Math.ceil(Number(m) / 3)}/form.${d.replace(/-/g, '')}.idx`);
      // A holiday has no list; one of the last days may still come.
      if (status === 403 || status === 404) { if (!near(d, today, 4)) days.push(d); continue; }
      if (status !== 200) throw new Error(`the list of ${d}: ${status}`);
      if (await open(readIndex(body))) days.push(d);
    }
  } catch (e) { log(`   sec.gov stopped: ${e.message}`); }
  return { forms, read, days };
}

// data/filings-log.json: the days that are done, and the forms of the last days that were
// opened, so none is asked for twice.
async function syncFilings(rootDir, companies, { log = console.log, contact = process.env.SEC_CONTACT, now = new Date(), get = null, pause } = {}) {
  const dir = path.join(rootDir, 'data'), file = path.join(dir, 'filings.json'), logFile = path.join(dir, 'filings-log.json');
  const before = readJson(file, []), had = readJson(logFile, { days: [], opened: {} });
  const funding = readJson(path.join(dir, 'funding.json'), []), raises = readJson(path.join(dir, 'raises.json'), []);
  let forms = [];
  if (contact) {
    const today = day(now), done = new Set(had.days || []);
    const seen = new Set([...Object.keys(had.opened || {}), ...before.map((r) => r.id.slice(4))]);
    const got = await readSec({ contact, seen, done, today, log, get, pause });
    forms = got.forms;
    const opened = Object.fromEntries([...Object.entries(had.opened || {}), ...got.read.map((x) => [x.accession, x.date])].filter(([, d]) => near(d, today, 12)).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
    fs.writeFileSync(logFile, `${JSON.stringify({ days: [...new Set([...done, ...got.days])].sort(), opened }, null, 0)}\n`);
    log(`   ${got.read.length} new forms at the SEC, ${got.forms.length} opened, ${got.days.length} days done`);
  } else log('   SEC_CONTACT is not set: Form D filings stay as they are');
  const rows = buildFilings({ forms, companies, before, raises, rate: usdRate(funding) });
  if (rows.length) fs.writeFileSync(file, toLines(rows));
  require('./lean').writeForms(dir, rows);
  log(`   ${rows.length} rounds from Form D filings (${rows.length - before.length} new)`);
  return rows;
}
const usdRate = (funding) => require('./raises').ratesOf(funding).USD || null;

module.exports = { FORM_D, START, STATE, isStartup, nameOf, townOf, toRow, finder, buildFilings, applyFilings, readFiling, readIndex, readLatest, worthOpening, daysToRead, readSec, syncFilings, usdRate, dashed };
