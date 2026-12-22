// US startups that just won a grant -> data/grants.json: the awards of America's
// Seed Fund at the National Science Foundation (SBIR and STTR, phase I about
// $300,000, phase II about $1M). The money takes no shares.
// European rounds are in funding.json.
//
// From the NSF Award Search API, public data of the US government. The records
// also carry the email address and phone number of the person in charge; they
// are not taken. A website is only added when the company's own domain has the
// company's name in it.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { collapseSpaces } = require('./normalize');
const { toLines, readJson, indexPortfolio, nameKey, START } = require('./funding');
const { nameOf } = require('./sources/eic');
const M = require('../docs/match.js');

const API = 'https://api.nsf.gov/services/v1/awards.json';
const FIELDS = 'id,title,awardeeName,awardeeCity,awardeeStateCode,awardeeCountryCode,date,estimatedTotalAmt,fundsObligatedAmt,abstractText,piEmail,pdPIName';
const PER_PAGE = 100;
const MAX_PAGES = 40;
const AGAIN = 60; // days read again on every run: an award can be entered late
const STATES = Object.fromEntries('AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC Washington, D.C.|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|PR Puerto Rico|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming|GU Guam|VI US Virgin Islands'.split('|').map((x) => [x.slice(0, 2), x.slice(3)]));
const PHASE = /^(SBIR|STTR) (Phase II|Phase I|Fast-Track)\s*:\s*/i;

// "HOMININ.AI INC." -> "Hominin.AI", "LUCA AI, LLC" -> "Luca AI"
const LEGAL = /[\s,]+(?:the|(?:a )?limited liability(?: company)?|p?l\.?\s?l\.?\s?c\.?|inc(?:orporated)?\.?|corp(?:oration)?\.?|co\.?|company|ltd\.?|limited|p\.?b\.?c\.?|l\.?l\.?p\.?|l\.?[cp]\.?)[\s.,]*$/i;
const SHORT = /\b(ai|dna|rna|mrna|3d|ar|vr|xr|iot|uv|led|usa|us|ml|ev|rf|ic|qc)\b/gi;
function bare(name) {
  let s = collapseSpaces(String(name || ''));
  while (LEGAL.test(s) && s.replace(LEGAL, '').length > 1) s = s.replace(LEGAL, '');
  return s;
}
function company(raw, text) {
  const legal = bare(raw);
  const name = nameOf({ legalName: legal, shortName: '' }, text) || legal;
  if (text.includes(name)) return name; // the company's own spelling
  return name.replace(SHORT, (w) => w.toUpperCase()).replace(/\b[b-df-hj-np-tv-xz]{3,4}\b/gi, (w) => w.toUpperCase());
}

// "x@voltaenergy.com" of Volta Energy Inc -> "https://voltaenergy.com"
function siteOf(email, name) {
  const domain = String(email || '').toLowerCase().split('@')[1] || '';
  const label = nameKey(domain.split('.').slice(0, -1).join('.'));
  const key = nameKey(name);
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain) || /\.(edu|gov|mil)$/.test(domain) || label.length < 4 || key.length < 4) return '';
  return key.startsWith(label) || label.startsWith(key) ? `https://${domain}` : '';
}

// A person who applied without a company: "Yeboah, Amy", led by Amy Yeboah.
const wordsOf = (s) => M.fold(s).split(/[^\p{L}]+/u).filter((w) => w.length > 1).sort().join(' ');
const isPerson = (a) => (/^[\p{L}'-]+, [\p{L}'-]+( \p{L}\.?)?$/u.test(a.awardeeName) && !LEGAL.test(a.awardeeName)) || wordsOf(a.awardeeName) === wordsOf(a.pdPIName || '');

const isoDay = (us) => String(us || '').replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, '$3-$1-$2');
const calm = (s) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase()) : s);

// What the title says; when it says nothing, what the text keeps coming back to.
function sectorsOf(title, text) {
  const named = M.THEMES.filter((t) => t.word.test(M.fold(title)));
  if (named.length) return named.slice(0, 3).map((t) => t.label);
  const body = M.fold(text);
  return M.THEMES.filter((t) => t.id !== 'impact').map((t) => [t.label, (body.match(new RegExp(t.word.source, 'g')) || []).length])
    .filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([label]) => label);
}

function parseAward(a) {
  const phase = String(a.title || '').match(PHASE);
  const date = isoDay(a.date);
  if (!phase || !a.id || !a.awardeeName || (a.awardeeCountryCode || 'US') !== 'US' || !/^\d{4}-\d\d-\d\d$/.test(date) || date < START || isPerson(a)) return null;
  const text = collapseSpaces(String(a.abstractText || ''));
  const summary = collapseSpaces(a.title.replace(PHASE, '')).replace(/\.$/, '');
  const name = company(a.awardeeName, text);
  const site = siteOf(a.piEmail, name);
  return {
    id: `nsf-${a.id}`, date, company: name, summary: summary[0].toUpperCase() + summary.slice(1),
    city: calm(String(a.awardeeCity || '')), state: STATES[a.awardeeStateCode] || '', country: 'United States',
    sectors: sectorsOf(summary, text),
    stage: `${phase[1].toUpperCase()} ${phase[2].replace(/phase (i+)/i, (_, n) => `Phase ${n.toUpperCase()}`)}`,
    amountUsd: Math.round(Math.max(Number(a.estimatedTotalAmt) || 0, Number(a.fundsObligatedAmt) || 0)) || null,
    investors: ['National Science Foundation'],
    ...(site ? { site } : {}),
    url: `https://www.nsf.gov/awardsearch/showAward?AWD_ID=${encodeURIComponent(a.id)}`,
    source: 'NSF Award Search',
  };
}

async function readAll(keyword, dateStart, fetchFn) {
  const out = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const q = new URLSearchParams({ keyword, dateStart, rpp: PER_PAGE, offset: page * PER_PAGE, printFields: FIELDS });
    const res = await fetchFn(`${API}?${q}`, { headers: { 'User-Agent': 'open-dataset-sync/1.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} from the NSF`);
    const { response = {} } = await res.json();
    if (!Array.isArray(response.award)) throw new Error(collapseSpaces(JSON.stringify(response.serviceNotification || 'no awards')).slice(0, 200));
    out.push(...response.award);
    if (!response.award.length || out.length >= ((response.metadata || {}).totalCount || 0)) break;
  }
  return out;
}

async function updateGrants({ rootDir, companies = [], now = new Date(), fetchFn = fetchWithTimeout, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'grants.json');
  const before = readJson(file, []);
  const from = before.length ? new Date(Date.parse(before[0].date) - AGAIN * 86400000).toISOString().slice(0, 10) : START;
  const start = `${from.slice(5, 7)}/${from.slice(8, 10)}/${from.slice(0, 4)}`;
  const raw = (await Promise.all(['"SBIR Phase"', '"STTR Phase"'].map((k) => readAll(k, start, fetchFn)))).flat();
  const rows = new Map(before.map((x) => [x.id, x]));
  let fresh = 0;
  for (const a of raw) {
    const x = parseAward(a);
    if (!x || x.date > now.toISOString().slice(0, 10)) continue;
    if (!rows.has(x.id)) fresh++;
    rows.set(x.id, x);
  }
  // A startup that is also in one of the portfolios: the same name in the US.
  const { byName, byDomain } = indexPortfolio(companies);
  const all = [...rows.values()].map(({ portfolio, accelerators, ...x }) => {
    const ours = [...(byName.get(nameKey(x.company)) || [])].flatMap((d) => byDomain.get(d))
      .filter((c) => c.country === 'United States' && nameKey(c.name) === nameKey(x.company) && c.listed !== false);
    return ours.length ? { ...x, company: bare(ours[0].name), portfolio: ours.map((c) => c.id), accelerators: [...new Set(ours.map((c) => c.source))] } : x;
  }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
  fs.writeFileSync(file, toLines(all));
  log(`   US grants: ${all.length} (${fresh} new), ${all.filter((x) => x.portfolio).length} to startups in this dataset.`);
  return all;
}

module.exports = { updateGrants, parseAward };
