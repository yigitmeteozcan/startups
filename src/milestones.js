// What startups of this dataset got done with the authorities ->
// data/milestones.json, newest first, since 2024:
//
//   fda    a medical device the FDA cleared (510(k)) or granted (De Novo)
//          openFDA, public domain (CC0)
//   trial  a clinical study they registered
//          ClinicalTrials.gov, U.S. National Library of Medicine
//
// The authorities write company names, not websites. So a record counts only
// when the name is the same, the startup works in medicine, and nothing says
// it is a namesake elsewhere: "Pearl, Inc." is not the coffee startup Pearl,
// and a cleared laser by a Korean "Ray" is not the Ray from Japan.
// People named in the records (contacts, investigators) are not taken.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { collapseSpaces } = require('./normalize');
const { normalizeCountry } = require('./data/countries');
const { domainOf } = require('./data/unicorns');
const { readJson, toLines, nameKey, START } = require('./funding');
const { namesOf } = require('./clean');
const { once } = require('../docs/find.js');
const M = require('../docs/match.js');

const FDA = 'https://api.fda.gov/device/510k.json';
const TRIALS = 'https://clinicaltrials.gov/api/v2';
const UA = { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/json' };
const STALE = 7 * 86400000; // read again after a week even when a source says nothing changed
const FRESH = { fda: 120, trial: 45 }; // days on the board of movers

// ── Whose is it? ─────────────────────────────────────────────────────────────

const LEGAL = /[\s,]+(?:(?:a )?limited liability(?: company)?|inc(?:orporated)?|corp(?:oration)?|co|company|ltd|limited|l\.?\s?l\.?\s?c|p\.?b\.?c|gmbh|ag|s\.?\s?a\.?\s?s|s\.?a|s\.?a\.?r\.?l|a\.?b|b\.?v|n\.?v|oy|aps|a\/?s|s\.?r\.?l|s\.?p\.?a|pty|plc|k\.?k|s\.?l|sp\.? z o\.?\s?o)\.?[\s.,)]*$/i;
function bare(name) {
  let s = collapseSpaces(String(name || ''));
  while (LEGAL.test(s) && s.replace(LEGAL, '').length > 1) s = s.replace(LEGAL, '');
  return s;
}
// What the legal form says about the country. "Inc" and "Ltd" say too little.
const FORMS = [
  [/\bgmbh\b/i, ['Germany', 'Austria', 'Switzerland']], [/\bpty\b/i, ['Australia', 'South Africa']], [/\boy\b/i, ['Finland']], [/\baps\b/i, ['Denmark']], [/\bs\.?r\.?l\.?$/i, ['Italy', 'Romania', 'Belgium', 'Argentina']],
  [/\bb\.?v\.?$/i, ['Netherlands', 'Belgium']], [/\bs\.?a\.?s\.?$/i, ['France', 'Colombia']], [/\bs\.?l\.?$/i, ['Spain']], [/\bab$/i, ['Sweden']], [/\bl\.?l\.?c\.?$/i, ['United States']], [/\bk\.?k\.?$/i, ['Japan']], [/\bag$/i, ['Germany', 'Switzerland', 'Austria']],
];
const HEALTH = /medic|health|surg|patient|clinic|diagnos|therap|drug|biotech|hospital|implant|disease|cancer|tumou?r|cardi|heart|neuro|brain|nerve|spin(?:e|al)|ortho|dental|teeth|blood|biops|catheter|stent|needle|wound|imaging|x-ray|ultrasound|radiolog|glucose|insulin|diabet|hearing|vision loss|ophthal|retina|sleep|respirat|lung|fertil|pregnan|allerg|immuno|vaccin|antibod|protein|probiotic|wheelchair|prosthe|rehab|menstrua|dermat|skin/;
const inMedicine = (c) => { const t = M.themesOf(c.tags); return t.has('health') || t.has('bio') || HEALTH.test(M.fold(`${c.name} ${c.description} ${(c.tags || []).join(' ')}`)); };

const REGION = new Intl.DisplayNames(['en'], { type: 'region' });
const ODD = { HK: 'Hong Kong', TR: 'Turkey', CZ: 'Czech Republic', MO: 'Macau', PS: 'Palestine' };
function countryOf(code) {
  const c = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '';
  if (ODD[c]) return ODD[c];
  try { return normalizeCountry(REGION.of(c)) || ''; } catch (_) { return ''; }
}

function ownersOf(companies) {
  const by = new Map();
  for (const c of companies) {
    if (!inMedicine(c)) continue;
    for (const n of namesOf(c)) {
      const k = nameKey(bare(n));
      if (k.length < 3) continue;
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(c);
    }
  }
  return (name, code = '') => {
    const key = nameKey(bare(name));
    const land = countryOf(code);
    const form = land ? null : (FORMS.find(([re]) => re.test(collapseSpaces(name).replace(/[\s.,]+$/, ''))) || [])[1];
    // A startup abroad can apply through its US company; with a long name that is no namesake.
    const near = (c) => !land || c.country === land || (land === 'United States' && key.length >= 12);
    const list = (by.get(key) || []).filter((c) => (c.country && c.countryVia !== 'fda' ? near(c) && (!form || form.includes(c.country)) : key.length >= 6));
    // Two startups of one name: nobody can say which one it is.
    return new Set(list.map((c) => domainOf(c.website) || c.id)).size === 1 ? list[0] : null;
  };
}

// ── The two registers ────────────────────────────────────────────────────────

async function ask(url, fetchFn) {
  const res = await fetchFn(url, { headers: UA });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).hostname}`);
  return res.json();
}

const calm = (s) => (s === s.toUpperCase() && /[A-Z]{5}/.test(s) ? s.toLowerCase().replace(/^\p{L}/u, (x) => x.toUpperCase()) : s);
function fdaRow(r, owner) {
  const c = owner(r.applicant, r.country_code);
  const id = String(r.k_number || '');
  if (!c || !/^(K|DEN)\d+$/.test(id) || !/^\d{4}-\d\d-\d\d$/.test(r.decision_date || '') || !/^(SES|DENG)/.test(r.decision_code || '')) return null;
  const novo = id.startsWith('DEN');
  return {
    id: `fda-${id}`, kind: 'fda', date: r.decision_date, startup: c.id, company: c.name, title: calm(collapseSpaces(r.device_name)), country: countryOf(r.country_code), step: novo ? 'De Novo granted' : '510(k) cleared',
    url: `https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/${novo ? 'denovo' : 'pmn'}.cfm?ID=${id}`,
  };
}

const PHASES = { EARLY_PHASE1: 'Early phase 1', PHASE1: 'Phase 1', PHASE2: 'Phase 2', PHASE3: 'Phase 3', PHASE4: 'Phase 4' };
// A short name is shared more often. It has to have a site in the startup's own
// country, or the study has to be about what the startup says it makes.
const COMMON = new Set('study trial clinical patients patient health medical device system safety efficacy effectiveness evaluation evaluate treatment therapy using with from their that this healthy adults users people platform technology company companies based first novel'.split(' '));
const MAKES = /medical (?:device|technolog)|medtech|therapeutic|immunotherap|clinical[- ]stage|pharma|biotech|drug|vaccin|diagnos|implant|catheter|graft|stent|bioactiv|eeg\b|ecg\b|cancer|tumou?r|pathogen|antibod|probiotic|glucose/;
const wordsIn = (t) => new Set(M.fold(t).split(/[^\p{L}]+/u).filter((w) => w.length > 4 && !COMMON.has(w)).map((w) => w.slice(0, 7)));
function plausible(c, p) {
  if (nameKey(bare(c.name)).length > 8 || MAKES.test(M.fold(c.description))) return true;
  const lands = new Set((((p.contactsLocationsModule || {}).locations) || []).map((l) => normalizeCountry(l.country)));
  if (c.country && lands.has(c.country)) return true;
  const theirs = wordsIn(`${p.identificationModule.briefTitle} ${((p.conditionsModule || {}).conditions || []).join(' ')}`);
  return [...wordsIn(`${c.description} ${(c.tags || []).join(' ')}`)].some((w) => theirs.has(w));
}
function trialRow(study, owner) {
  const p = study.protocolSection || {};
  const id = ((p.identificationModule || {}).nctId) || '';
  const sponsor = ((p.sponsorCollaboratorsModule || {}).leadSponsor || {}).name;
  const date = (((p.statusModule || {}).studyFirstPostDateStruct) || {}).date || '';
  const c = sponsor && owner(sponsor);
  if (!c || !/^NCT\d+$/.test(id) || !/^\d{4}-\d\d-\d\d$/.test(date) || !plausible(c, p)) return null;
  const phases = (((p.designModule || {}).phases) || []).map((x) => PHASES[x]).filter(Boolean);
  const status = String((p.statusModule || {}).overallStatus || '').toLowerCase().replace(/_/g, ' ');
  return {
    id: `trial-${id}`, kind: 'trial', date, startup: c.id, company: c.name, title: calm(collapseSpaces(p.identificationModule.briefTitle)), step: phases.join(' and ') || 'Study', status,
    conditions: ((p.conditionsModule || {}).conditions || []).slice(0, 3), url: `https://clinicaltrials.gov/study/${id}`,
  };
}

async function readFda(fetchFn, today) {
  const range = `decision_date:%5B${START.replace(/-/g, '')}+TO+${today.replace(/-/g, '')}%5D`;
  const out = [];
  for (let skip = 0; skip <= 25000; skip += 1000) {
    const { results, meta } = await ask(`${FDA}?search=${range}&sort=decision_date:desc&limit=1000&skip=${skip}`, fetchFn);
    out.push(...results);
    if (skip + 1000 >= meta.results.total) break;
  }
  return out;
}

async function readTrials(fetchFn) {
  const out = [];
  let token = '';
  for (let page = 0; page < 80; page++) {
    const q = new URLSearchParams({ 'filter.advanced': `AREA[LeadSponsorClass]INDUSTRY AND AREA[StudyFirstPostDate]RANGE[${START},MAX]`, fields: 'NCTId,BriefTitle,LeadSponsorName,StudyFirstPostDate,Phase,OverallStatus,Condition,LocationCountry', pageSize: 1000, ...(token ? { pageToken: token } : {}) });
    const d = await ask(`${TRIALS}/studies?${q}`, fetchFn);
    if (!Array.isArray(d.studies)) throw new Error('unexpected answer from ClinicalTrials.gov');
    out.push(...d.studies);
    token = d.nextPageToken;
    if (!token) break;
  }
  return out;
}

// ── All of it ────────────────────────────────────────────────────────────────

async function updateMilestones({ rootDir, companies, now = Date.now(), fetchFn = fetchWithTimeout, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'milestones.json');
  const stateFile = path.join(rootDir, 'data', '_state', 'milestones.json');
  const before = readJson(file, []);
  const state = readJson(stateFile, {});
  const owner = ownersOf(companies);
  const today = new Date(now).toISOString().slice(0, 10);
  // A register is only read when it says that it changed.
  const part = async (kind, version, read, row) => {
    const old = before.filter((x) => x.kind === kind);
    try {
      const v = await version();
      const was = state[kind] || {};
      if (old.length && was.version === v && now - Date.parse(was.readAt) < STALE) return old;
      const rows = (await read()).map((r) => row(r, owner)).filter((x) => x && x.date <= today);
      if (!rows.length && old.length) throw new Error('nothing found');
      state[kind] = { version: v, readAt: new Date(now).toISOString() };
      return [...new Map(rows.map((x) => [x.id, x])).values()];
    } catch (err) {
      log(`::warning::${kind === 'fda' ? 'FDA clearances' : 'Clinical trials'} were not updated: ${err.message}`);
      return old;
    }
  };
  const parts = await Promise.all([
    part('fda', async () => (await ask(`${FDA}?limit=1`, fetchFn)).meta.last_updated, () => readFda(fetchFn, today), fdaRow),
    part('trial', async () => (await ask(`${TRIALS}/version`, fetchFn)).dataTimestamp, () => readTrials(fetchFn), trialRow),
  ]);
  const all = parts.flat().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
  fs.writeFileSync(file, toLines(all));
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 1)}\n`);
  log(`   Milestones: ${parts[0].length} FDA clearances and ${parts[1].length} clinical trials since ${START.slice(0, 4)}, by ${new Set(all.map((x) => x.startup)).size} startups.`);
  return all;
}

// On the startups themselves, newest first: clearances, studies, the US grants
// of data/grants.json and the EU projects of data/eu-projects.json. What is known about one accelerator's entry also
// stands on the other entries of the same startup.
function applyMilestones(companies, list, grants = [], eu = []) {
  const by = new Map();
  const put = (id, x) => { if (!by.has(id)) by.set(id, []); by.get(id).push(x); };
  for (const x of list) put(x.startup, x);
  for (const g of grants) for (const id of g.portfolio || []) put(id, { kind: 'grant', date: g.date, title: g.summary, step: `${g.stage}, ${g.source === 'NIH RePORTER' ? 'NIH' : 'NSF'}`, amountUsd: g.amountUsd, url: g.url });
  for (const x of eu) put(x.startup, { kind: 'eu', date: x.date, title: x.title, step: x.programme, amountEur: x.amountEur, url: x.url });
  let n = 0;
  for (const c of companies) {
    delete c.milestones;
    const mine = [...new Map([c.id, ...(c.sameAs || [])].flatMap((id) => by.get(id) || []).map((x) => [x.url, x])).values()];
    if (!mine.length) continue;
    // The register knows where the maker sits; many accelerators don't say.
    const land = (mine.find((x) => x.kind === 'fda' && x.country) || {}).country;
    if (!c.country && land) c.country = land;
    c.milestones = mine.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 12).map(({ kind, date, title, step, status, amountUsd, amountEur, url }) => ({ kind, date, title, step, ...(status ? { status } : {}), ...(amountUsd ? { amountUsd } : {}), ...(amountEur ? { amountEur } : {}), url }));
    n++;
  }
  return n;
}

// The newest of every startup, for the board of movers.
function healthRows(list, companies, facts, now) {
  const by = new Map(companies.map((c) => [c.id, c]));
  const from = (kind) => new Date(now - FRESH[kind] * 86400000).toISOString().slice(0, 10);
  const seen = new Map();
  for (const x of list) {
    if (!by.has(x.startup) || x.date <= from(x.kind)) continue;
    if (!seen.has(x.startup)) seen.set(x.startup, { x, more: 0 }); else seen.get(x.startup).more++;
  }
  const row = ({ x, more }) => ({ ...facts(by.get(x.startup)), kind: x.kind, date: x.date, title: x.title, step: x.step, ...(more ? { more } : {}), url: x.url });
  return [...seen.values()].map(row);
}

module.exports = { updateMilestones, applyMilestones, healthRows, ownersOf, fdaRow, trialRow, bare, countryOf, inMedicine };
