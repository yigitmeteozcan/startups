// US startups that just won a grant -> data/grants.json: America's Seed Fund
// (SBIR and STTR, phase I about $300,000, phase II about $1M and more) at the
// National Science Foundation and the National Institutes of Health. The money
// takes no shares. European rounds are in funding.json.
//
// From the NSF Award Search API and NIH RePORTER, public data of the US
// government. The records also name the people in charge, the NSF's with email
// address and phone number; none of that is taken. The NIH pays year by year:
// its sum is what the first year brought, and later years are not new grants. A website is only added when the company's own domain has the
// company's name in it.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { collapseSpaces } = require('./normalize');
const { toLines, readJson, looseKey, nameKey, telling, START } = require('./funding');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const { nameOf } = require('./sources/eic');
const { inMedicine } = require('./milestones');
const M = require('../docs/match.js');

const API = 'https://api.nsf.gov/services/v1/awards.json';
const NIH = 'https://api.reporter.nih.gov/v2/projects/search';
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

// ── National Institutes of Health ────────────────────────────────────────────

const NIH_STAGES = { R41: 'STTR Phase I', UT1: 'STTR Phase I', R42: 'STTR Phase II', UT2: 'STTR Phase II', R43: 'SBIR Phase I', U43: 'SBIR Phase I', R44: 'SBIR Phase II', U44: 'SBIR Phase II', SB1: 'SBIR Commercialization' };
const NIH_FIELDS = ['ApplId', 'Organization', 'AwardNoticeDate', 'AwardAmount', 'ProjectTitle', 'ActivityCode', 'AwardType', 'AbstractText'];
const PAUSE = 1100; // they ask for one question a second at most

const withHealth = (l) => (l.some((x) => /health|biotech/i.test(x)) ? l : ['Health & medtech', ...l].slice(0, 3));

function parseNih(a) {
  const org = a.organization || {};
  const date = String(a.award_notice_date || '').slice(0, 10);
  const stage = NIH_STAGES[a.activity_code];
  if (!stage || !a.appl_id || !org.org_name || !a.project_title || !(a.award_amount > 0) || (org.org_country && org.org_country !== 'UNITED STATES') || !/^\d{4}-\d\d-\d\d$/.test(date) || date < START) return null;
  const text = collapseSpaces(String(a.abstract_text || ''));
  let summary = collapseSpaces(a.project_title).replace(/\.$/, '');
  if (summary === summary.toUpperCase()) summary = summary.toLowerCase();
  return {
    id: `nih-${a.appl_id}`, date, company: company(org.org_name, text), summary: summary[0].toUpperCase() + summary.slice(1),
    city: calm(String(org.org_city || '')), state: STATES[org.org_state] || '', country: 'United States',
    sectors: withHealth(sectorsOf(summary, text)), stage, amountUsd: Math.round(a.award_amount), investors: ['National Institutes of Health'],
    url: `https://reporter.nih.gov/project-details/${encodeURIComponent(a.appl_id)}`, source: 'NIH RePORTER',
  };
}

async function readNih(from, to, fetchFn, pause = PAUSE) {
  const out = [];
  for (let offset = 0; offset < 14500; offset += 500) {
    if (offset) await new Promise((r) => setTimeout(r, pause));
    const criteria = { award_types: ['1', '2'], exclude_subprojects: true, activity_codes: Object.keys(NIH_STAGES), award_notice_date: { from_date: from, to_date: to } };
    const res = await fetchFn(NIH, { method: 'POST', headers: { 'User-Agent': 'open-dataset-sync/1.0', 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ criteria, include_fields: NIH_FIELDS, offset, limit: 500, sort_field: 'award_notice_date', sort_order: 'desc' }) });
    if (!res.ok) throw new Error(`HTTP ${res.status} from the NIH`);
    const { results, meta } = await res.json();
    if (!Array.isArray(results)) throw new Error('unexpected answer from the NIH');
    out.push(...results);
    if (results.length < 500 || out.length >= ((meta || {}).total || 0)) break;
  }
  return out;
}

// The startups of the portfolios a grant's company can be.
function matcher(companies) {
  const byName = new Map();
  const put = (k, c) => { if (k.length > 3) byName.set(k, (byName.get(k) || new Set()).add(c)); };
  for (const c of companies) {
    if (c.listed === false || c.notStartup) continue;
    put(nameKey(bare(c.name)), c);
    put(looseKey(c.name), c);
    const d = domainOf(c.website); // circumventpharmaceuticals.com of "Circumvent"
    if (d && !SHARED_HOSTS.has(d)) put(nameKey(d.split('.')[0]), c);
  }
  return (x) => {
    const key = nameKey(bare(x.company)), site = domainOf(x.site);
    return [...new Set([...(byName.get(key) || []), ...(byName.get(looseKey(x.company)) || [])])].filter((c) => {
      if (c.country && c.country !== 'United States' && !(c.country === 'Puerto Rico' && x.state === 'Puerto Rico')) return false;
      const d = domainOf(c.website);
      if (site && d === site) return true;
      if (d && key.length >= 10 && nameKey(d.split('.')[0]) === key) return true;
      if (nameKey(bare(c.name)) !== key) return false;
      const words = telling(c.description, ...(c.tags || []));
      const shared = [...telling(x.summary, ...(x.sectors || []))].filter((w) => words.has(w) && !key.includes(w)).length;
      const medical = x.source === 'NIH RePORTER' && inMedicine(c);
      // A rare name, "Cellular Vehicles", when the portfolio says nothing else about it.
      const rare = key.length >= 10 && /\S[\s-]+\S{2}/.test(bare(c.name));
      if (c.country && !['grant', 'fda'].includes(c.countryVia)) return x.source !== 'NIH RePORTER' || medical || (shared > 0 && key.length >= 5);
      // Nobody says the country: then what it does has to agree as well.
      return c.description ? shared > (key.length >= 7 ? 0 : 1) : rare;
    });
  };
}

async function updateGrants({ rootDir, companies = [], now = new Date(), fetchFn = fetchWithTimeout, pause = PAUSE, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'grants.json');
  const before = readJson(file, []);
  const today = now.toISOString().slice(0, 10);
  // Each list goes on from its own newest line, a little back.
  const since = (source) => { const last = before.find((x) => x.source === source); return last ? new Date(Date.parse(last.date) - AGAIN * 86400000).toISOString().slice(0, 10) : START; };
  const from = since('NSF Award Search');
  const start = `${from.slice(5, 7)}/${from.slice(8, 10)}/${from.slice(0, 4)}`;
  const [nsf, nih] = await Promise.all([
    Promise.all(['"SBIR Phase"', '"STTR Phase"'].map((k) => readAll(k, start, fetchFn))).then((x) => x.flat().map(parseAward)),
    readNih(since('NIH RePORTER'), today, fetchFn, pause).then((x) => x.map(parseNih)).catch((err) => { log(`::warning::NIH grants were not updated: ${err.message}`); return []; }),
  ]);
  const rows = new Map(before.map((x) => [x.id, x]));
  let fresh = 0;
  for (const x of [...nsf, ...nih]) {
    if (!x || x.date > today) continue;
    if (!rows.has(x.id)) fresh++;
    rows.set(x.id, x);
  }
  // A startup that is also in one of the portfolios: the same name in the US,
  // and for a grant in medicine one that works in it.
  const oursOf = matcher(companies);
  const all = [...rows.values()].map(({ portfolio, accelerators, ...x }) => {
    const ours = oursOf(x);
    return ours.length ? { ...x, company: bare(ours[0].name), portfolio: ours.map((c) => c.id), accelerators: [...new Set(ours.map((c) => c.source))] } : x;
  }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
  fs.writeFileSync(file, toLines(all));
  log(`   US grants: ${all.length} (${fresh} new), ${all.filter((x) => x.portfolio).length} to startups in this dataset.`);
  return all;
}

module.exports = { updateGrants, matcher, parseAward, parseNih };
