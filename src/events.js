// Demo days, startup events, deadlines, hackathons and funding calls -> data/events.json.
//
// Only sources that allow reuse:
//   hackclub   Hack Club Hackathons API (credit + link required)
//   eu         EU Funding & Tenders Portal: EIC calls and "cascade funding"
//              open calls that startups or SMEs can apply to (Commission
//              content, reusable with the source acknowledged)
//   conf       tech-conferences/conference-data on GitHub (MIT), the topics where
//              founders and engineers meet
//   community  community/events.json in this repository (issues / pull requests)
//   official   src/data/official-events.json: dates of demo days, accelerators and
//              startup events, each looked up on the organiser's own page
//
// Devpost and MLH are left out on purpose: their terms don't allow it.
//
// Nothing is deleted: past events stay in the file, with their dates. A source
// that fails keeps its committed events.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { htmlText } = require('./html');
const { toLines, readJson } = require('./funding');
const { slugify } = require('./finalize');

const HEADERS = { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/json' };
const day = (v) => {
  const d = new Date(v);
  return v && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
};
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const text = (s) => clean(htmlText(String(s ?? '').replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, ' ')));
const httpUrl = (u) => {
  try {
    const x = new URL(String(u || '').trim());
    return /^https?:$/.test(x.protocol) ? x.href : '';
  } catch (_) {
    return '';
  }
};
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}…`);

const TYPES = ['demo-day', 'summit', 'accelerator', 'competition', 'funding-call', 'hackathon', 'conference'];
const MODES = ['online', 'in-person', 'hybrid'];

// "Hà Đông" is fine; names with stray combining marks ("Īṭahari̇̄") lose theirs.
const plainName = (s) => (/[\u0300-\u036f]/.test(s.normalize('NFC')) ? s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '') : s);

// ── Hack Club ────────────────────────────────────────────────────────────────

function parseHackClub(rows) {
  if (!Array.isArray(rows)) throw new Error('unexpected response');
  return rows
    .filter((e) => e && e.id && e.name && e.start)
    .map((e) => ({
      id: `hackclub-${slugify(String(e.id))}`,
      type: 'hackathon',
      name: clean(e.name),
      summary: '',
      start: day(e.start),
      end: day(e.end) || day(e.start),
      deadline: '',
      mode: e.virtual ? 'online' : e.hybrid ? 'hybrid' : 'in-person',
      city: e.virtual ? '' : plainName(clean(e.city)),
      country: e.virtual ? '' : clean(e.country),
      audience: 'High school students',
      budgetEur: null,
      url: httpUrl(e.website),
      source: 'Hack Club Hackathons',
      sourceUrl: 'https://hackathons.hackclub.com/',
    }))
    .filter((e) => e.url && e.start);
}

async function fetchHackClub(fetchFn) {
  const res = await fetchFn('https://hackathons.hackclub.com/api/events/upcoming', { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseHackClub(await res.json());
}

// ── EU Funding & Tenders Portal ──────────────────────────────────────────────

const EU_API = 'https://api.tech.ec.europa.eu/search-api/prod/rest/search?apiKey=SEDIA';
const FORTHCOMING = '31094501';
const OPEN = '31094502';
const FOR_STARTUPS = /\b(start-?\s?ups?|scale-?\s?ups?|SMEs?|spin-?\s?offs?|entrepreneurs?|founders?|small and medium)\b/i;
const NOT_FOR_STARTUPS = /\b(internships?|traineeships?|scholarships?|fellowships?|training programme|summer school|cancelled|artistic|literary|performing arts|mini-?workshops?)\b/i;
// Culture, justice, education and nuclear programmes: not for startups.
const OTHER_PROGRAMMES = /^(CREA|CERV|JUST|ERASMUS|EURATOM|AMIF|ISF|BMVI)/i;
// Titles of the EIC topics as the portal gives them are often just codes.
const EIC_NAMES = [
  [/ACCELERATOR-01$/i, 'EIC Accelerator: short proposal'],
  [/ACCELERATOR/i, 'EIC Accelerator'],
  [/PATHFINDEROPEN/i, 'EIC Pathfinder Open'],
];

const first = (m, k) => {
  const v = (m[k] || [])[0];
  return v == null || v === 'undefined' ? '' : v;
};

function euBudget(m) {
  const plain = Number(first(m, 'budget'));
  if (plain >= 1000) return Math.round(plain); // the portal has a few "2"s
  try {
    const o = JSON.parse(first(m, 'budgetOverview') || '{}');
    let sum = 0;
    for (const actions of Object.values(o.budgetTopicActionMap || {})) {
      for (const a of actions) {
        if (a.action && !a.action.startsWith(first(m, 'identifier'))) continue;
        for (const v of Object.values(a.budgetYearMap || {})) sum += Number(v) || 0;
      }
    }
    return sum > 0 ? Math.round(sum) : null;
  } catch (_) {
    return null;
  }
}

function parseEuCall(r, today) {
  const m = (r && r.metadata) || {};
  const cascade = first(m, 'type') === '8';
  const identifier = first(m, 'identifier');
  if (!cascade && !/^HORIZON-EIC-/.test(identifier) && !/pre-accelerator/i.test(first(m, 'title'))) return null;
  // The next deadline that has not passed (calls can have several cut-offs).
  const deadline = (m.deadlineDate || []).map(day).filter((d) => d >= today).sort()[0];
  if (!deadline) return null;
  let name = clean((cascade && first(m, 'callTitle')) || first(m, 'title') || first(m, 'callTitle'));
  const code = !cascade && EIC_NAMES.find(([re]) => re.test(identifier));
  if (code) name = code[1];
  const about = text(first(m, 'description') || first(m, 'descriptionByte')).replace(/^Expected (Impact|Outcomes?):\s*/i, '');
  const all = `${name} ${about} ${text(first(m, 'furtherInformation'))} ${text(first(m, 'beneficiaryAdministration'))}`;
  if (!name || NOT_FOR_STARTUPS.test(name) || OTHER_PROGRAMMES.test(identifier) || (cascade && !FOR_STARTUPS.test(all))) return null;
  const project = clean(first(m, 'projectAcronym'));
  const letters = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  // "First Open Call" says little without the project; codes like "BP26-28" don't help.
  if (cascade && /^[^\d]{2,24}$/.test(project) && !letters(name).includes(letters(project))) name = `${project}: ${name}`;
  const url = httpUrl(r.url);
  if (!url) return null;
  return {
    id: `eu-${slugify(url.split('/').pop())}`,
    type: 'funding-call',
    name: clip(name, 160),
    summary: clip(about, 260),
    start: day(first(m, 'startDate')),
    end: '',
    deadline,
    mode: 'online',
    city: '',
    country: '',
    audience: 'Startups and SMEs',
    budgetEur: euBudget(m),
    url,
    source: 'EU Funding & Tenders Portal',
    sourceUrl: 'https://ec.europa.eu/info/funding-tenders/opportunities/portal/',
  };
}

async function euSearch(fetchFn, searchText, type) {
  const json = (v) => new Blob([JSON.stringify(v)], { type: 'application/json' });
  const out = [];
  for (let page = 1; page <= 6; page++) {
    const form = new FormData();
    form.append('query', json({ bool: { must: [{ terms: { type: [type] } }, { terms: { status: [FORTHCOMING, OPEN] } }] } }), 'query.json');
    form.append('languages', json(['en']), 'languages.json');
    const res = await fetchFn(`${EU_API}&text=${encodeURIComponent(searchText)}&pageSize=100&pageNumber=${page}`, {
      method: 'POST',
      body: form,
      headers: { 'User-Agent': HEADERS['User-Agent'] },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    if (!Array.isArray(j.results)) throw new Error('unexpected response');
    out.push(...j.results);
    if (!j.results.length || out.length >= j.totalResults) break;
  }
  return out;
}

async function fetchEu(fetchFn, today) {
  const rows = [...(await euSearch(fetchFn, '***', '8')), ...(await euSearch(fetchFn, 'EIC', '1'))];
  const out = new Map();
  for (const r of rows) {
    const e = parseEuCall(r, today);
    if (e) out.set(e.id, e);
  }
  return [...out.values()];
}

// ── community/events.json ────────────────────────────────────────────────────

// Returns { events, problems }: an entry with a problem is skipped, not fatal.
function parseCommunity(rows) {
  const events = [];
  const problems = [];
  const ids = new Set();
  (Array.isArray(rows) ? rows : []).forEach((e, i) => {
    const at = `entry ${i + 1} (${clean(e && e.name) || 'no name'})`;
    const date = (k) => (e[k] == null || e[k] === '' || (/^\d{4}-\d{2}-\d{2}$/.test(e[k]) && day(e[k]) === e[k]) ? '' : `${k} must be YYYY-MM-DD`);
    const wrong = !e || typeof e !== 'object'
      ? ['not an object']
      : [
          !clean(e.name) && 'name is missing',
          !httpUrl(e.url) && 'url must be a full http(s) link',
          !TYPES.includes(e.type) && `type must be one of ${TYPES.join(', ')}`,
          !MODES.includes(e.mode) && `mode must be one of ${MODES.join(', ')}`,
          !e.start && !e.deadline && 'start or deadline is needed',
          date('start'), date('end'), date('deadline'),
          e.budgetEur != null && !(Number(e.budgetEur) > 0) && 'budgetEur must be a number',
        ].filter(Boolean);
    if (wrong.length) {
      problems.push(`${at}: ${wrong.join('; ')}`);
      return;
    }
    const id = `community-${slugify(`${e.name}-${e.start || e.deadline}`)}`;
    if (ids.has(id)) {
      problems.push(`${at}: listed twice`);
      return;
    }
    ids.add(id);
    events.push({
      id,
      type: e.type,
      name: clip(clean(e.name), 160),
      summary: clip(clean(e.summary), 260),
      start: e.start || '',
      end: e.end || e.start || '',
      deadline: e.deadline || '',
      mode: e.mode,
      city: clean(e.city),
      country: clean(e.country),
      audience: clean(e.audience),
      budgetEur: e.budgetEur ? Math.round(Number(e.budgetEur)) : null,
      url: httpUrl(e.url),
      source: 'Community',
      sourceUrl: 'https://github.com/yigitmeteozcan/startups/blob/main/community/events.json',
    });
  });
  return { events, problems };
}

// ── src/data/official-events.json ────────────────────────────────────────────

// Kept by hand: the name of the organiser (`by`), the page with the date and the
// day it was looked up (`checked`). What the page doesn't say is left empty.
const officialId = (e) => `official-${slugify(e.name)}-${(e.start || e.deadline).slice(0, 7)}`;
const parseOfficial = (rows) => rows.map((e) => ({
  id: officialId(e),
  type: e.type,
  name: e.name,
  summary: e.summary || '',
  start: e.start || '',
  end: e.end || e.start || '',
  deadline: e.deadline || '',
  mode: e.mode || '',
  city: e.city || '',
  country: e.country || '',
  audience: e.audience || '',
  budgetEur: null,
  url: httpUrl(e.url),
  source: e.by,
  sourceUrl: httpUrl(e.url),
  checked: e.checked,
}));
const OFFICIAL = parseOfficial(require('./data/official-events.json'));
// The same event in the list of conferences: the organiser's own dates win.
const words = (s) => slugify(clean(s)).replace(/-?\b20\d\d\b/g, '');
const isOfficial = (e, list = OFFICIAL) => list.some((o) => words(o.name) === words(e.name) && (o.start || '').slice(0, 4) === (e.start || '').slice(0, 4));

// ── Merge ────────────────────────────────────────────────────────────────────

// The date an event stops being "upcoming".
const lastDay = (e) => e.deadline || e.end || e.start;

function mergeEvents(prev, fresh, today) {
  const old = new Map(prev.map((e) => [e.id, e]));
  const out = new Map(prev.map((e) => [e.id, e]));
  for (const e of fresh) out.set(e.id, { ...e, firstSeen: (old.get(e.id) || {}).firstSeen || today });
  const rank = (e) => (lastDay(e) >= today ? 0 : 1);
  return [...out.values()].sort((a, b) => {
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    const [x, y] = [a.deadline || a.start, b.deadline || b.start];
    const order = x < y ? -1 : x > y ? 1 : a.id < b.id ? -1 : 1;
    return rank(a) ? -order : order;
  });
}

const CSV_COLUMNS = ['type', 'name', 'deadline', 'start', 'end', 'mode', 'city', 'country', 'audience', 'budgetEur', 'url', 'summary', 'source'];
const csvCell = (v) => {
  let s = clean(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toEventsCsv = (events) => `${[CSV_COLUMNS, ...events.map((e) => CSV_COLUMNS.map((c) => e[c]))].map((r) => r.map(csvCell).join(',')).join('\r\n')}\r\n`;

// ── Conferences ──────────────────────────────────────────────────────────────

const CONF = 'https://raw.githubusercontent.com/tech-conferences/conference-data/main/conferences';
const CONF_TOPICS = ['general', 'data', 'product', 'leadership', 'security', 'iot', 'networking', 'api', 'opensource', 'devops', 'ux'];
const PLACES = { 'U.S.A.': 'United States', USA: 'United States', 'U.K.': 'United Kingdom', UK: 'United Kingdom', 'Czech Republic': 'Czechia', Czechia: 'Czechia' };

// "3rd International Conference on Artificial Intelligence and Data Science": a
// name for selling paper slots, not a place where founders meet.
const PAPER_MILL = /\b(international conference|global summit|world congress|global conference) on\b|^artificial intelligence$/i;

function parseConferences(rows) {
  if (!Array.isArray(rows)) throw new Error('unexpected response');
  return rows.filter((e) => e && e.name && !PAPER_MILL.test(clean(e.name)) && httpUrl(e.url) && /^\d{4}-\d\d-\d\d$/.test(e.startDate || '')).map((e) => {
    // "San Francisco, CA" is a city; "Online" is not.
    const city = /^online$/i.test(clean(e.city)) ? '' : clean(e.city);
    const country = /^online$/i.test(clean(e.country)) ? '' : PLACES[clean(e.country)] || clean(e.country);
    return {
      id: `conf-${slugify(clean(e.name))}-${e.startDate.slice(0, 7)}`,
      type: 'conference', name: clean(e.name), summary: '',
      start: e.startDate, end: day(e.endDate) >= e.startDate ? day(e.endDate) : e.startDate, deadline: '',
      mode: city ? (e.online ? 'hybrid' : 'in-person') : 'online', city, country,
      audience: '', url: httpUrl(e.url), source: 'tech-conferences',
    };
  });
}

async function fetchConferences(fetchFn, today) {
  const years = [Number(today.slice(0, 4)), Number(today.slice(0, 4)) + 1];
  const lists = await Promise.all(years.flatMap((y) => CONF_TOPICS.map(async (topic) => {
    const res = await fetchFn(`${CONF}/${y}/${topic}.json`, { headers: HEADERS });
    if (res.status === 404) return []; // nothing in that topic yet
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseConferences(await res.json());
  })));
  // Many are in two topics; only what is still to come is worth adding.
  return [...new Map(lists.flat().map((e) => [e.id, e])).values()].filter((e) => e.end >= today);
}

async function updateEvents({ rootDir, now = new Date(), fetchFn = fetchWithTimeout, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'events.json');
  const today = day(now);
  let events = readJson(file, []);
  const community = parseCommunity(readJson(path.join(rootDir, 'community', 'events.json'), []));
  for (const p of community.problems) log(`::warning::community/events.json ${p}`);
  // A community entry that was edited or removed must not linger.
  // The same goes for a date we corrected ourselves.
  const ours = (e) => e.source === 'Community' || e.id.startsWith('official-');
  events = mergeEvents(events.filter((e) => !ours(e)), [...community.events, ...OFFICIAL].map((e) => ({ ...e, firstSeen: undefined })), today)
    .map((e) => (ours(e) ? { ...e, firstSeen: (readJson(file, []).find((x) => x.id === e.id) || {}).firstSeen || today } : e));
  for (const [name, run] of [['Hack Club', () => fetchHackClub(fetchFn)], ['EU Funding & Tenders', () => fetchEu(fetchFn, today)], ['Conference', () => fetchConferences(fetchFn, today)]]) {
    try {
      const fresh = (await run()).filter((e) => !isOfficial(e));
      if (!fresh.length) throw new Error('no events returned');
      events = mergeEvents(events, fresh, today);
    } catch (err) {
      log(`::warning::${name} events were not updated: ${err.message}`);
    }
  }
  fs.writeFileSync(file, toLines(events));
  const upcoming = events.filter((e) => lastDay(e) >= today);
  fs.writeFileSync(path.join(rootDir, 'data', 'events.csv'), toEventsCsv(upcoming));
  log(`   Events: ${upcoming.length} upcoming (${events.length} in total).`);
  return events;
}

module.exports = { updateEvents, parseHackClub, parseEuCall, parseConferences, parseCommunity, parseOfficial, isOfficial, OFFICIAL, mergeEvents, toEventsCsv, lastDay, TYPES, MODES };
