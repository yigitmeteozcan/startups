// European patent applications of companies in Turkey's technoparks -> data/_state/park-patents.json
//
// From the linked open data of the European Patent Office (data.epo.org), CC BY 4.0. The
// data has the applicant's name and country and no more, so which company it is was decided
// by hand: src/data/park-patents.json, the name as the office writes it -> our company.
// Inventors and addresses are not asked for.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { readJson, toLines } = require('./funding');
const { collapseSpaces } = require('./normalize');

const ENDPOINT = 'https://data.epo.org/linked-data/query';
const APPLICANTS = require('./data/park-patents.json');
const STALE = 30 * 86400000;
const PAGE = 5000;

// All applications with an applicant in Turkey, a page at a time: asking for our companies
// by name takes the office's server many times longer.
const question = (offset) => `PREFIX patent: <http://data.epo.org/linked-data/def/patent/> PREFIX vcard: <http://www.w3.org/2006/vcard/ns#>
SELECT ?n ?pub ?date ?title WHERE { { SELECT ?n ?pub WHERE { ?ad patent:countryCode 'TR' . ?a vcard:hasAddress ?ad ; vcard:fn ?n ; patent:vcApplicantOf ?pub } ORDER BY ?pub ?n LIMIT ${PAGE} OFFSET ${offset} }
?pub patent:publicationDate ?date . OPTIONAL { ?pub patent:titleOfInvention ?title . FILTER(lang(?title) = 'en') } }`;

// "METHOD FOR X" -> "Method for x": the office writes titles in capitals. Short words in
// capitals and those with a digit stay ("LED", "5G").
const calmTitle = (t) => { const s = collapseSpaces(t || ''); return s === s.toUpperCase() ? s.replace(/\p{L}[\p{L}'’]*/gu, (w) => w.toLowerCase()).replace(/^\P{L}*\p{L}/u, (x) => x.toUpperCase()).replace(/\b(led|rf|ai|iot|uav|tv|lte|usb|pcb|dna|rna|ofdm|mimo|led|lcd|hvac|3d|gps|wi-fi|nfc)s?\b/g, (w) => w.toUpperCase()) : s; };

// Rows of the answer -> one line per application: A1 and B1 of the same number are one,
// and a B document says that the patent was granted.
function readPatents(rows, applicants = APPLICANTS) {
  const by = new Map();
  for (const { n, pub, date, title } of rows) {
    const id = applicants[n], [, number, kind] = /\/EP\/(\d+)\/([A-Z]\d?)\//.exec(pub) || [];
    if (!id || !number || !/^\d{4}-\d\d-\d\d$/.test(date)) continue;
    const key = `${id}|${number}`, was = by.get(key);
    const now = was || { id, number, date, kind };
    if (date < now.date) Object.assign(now, { date, kind });
    if (/^B/.test(kind)) now.granted = now.granted && now.granted < date ? now.granted : date;
    if (title && !now.title) now.title = calmTitle(title);
    by.set(key, now);
  }
  return [...by.values()].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.number < b.number ? 1 : -1));
}

async function updatePatents({ rootDir, now = Date.now(), fetchFn = fetchWithTimeout, applicants = APPLICANTS, wait = 1500, force = false, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', '_state', 'park-patents.json');
  const before = readJson(file, { checkedAt: '', patents: [] });
  if (!force && before.checkedAt && now - Date.parse(before.checkedAt) < STALE) return before;
  const rows = [];
  for (let offset = 0, got = PAGE; got >= PAGE; offset += PAGE) {
    const res = await fetchFn(`${ENDPOINT}?query=${encodeURIComponent(question(offset))}`, { headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'open-dataset-sync/1.0' } }, 240000);
    if (!res.ok) throw new Error(`patents: HTTP ${res.status}`);
    const page = (await res.json()).results.bindings;
    got = page.length;
    rows.push(...page.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value]))));
    if (wait && got >= PAGE) await new Promise((r) => setTimeout(r, wait));
  }
  const patents = readPatents(rows, applicants);
  if (patents.length < before.patents.length * 0.8) throw new Error(`only ${patents.length} patents, ${before.patents.length} before`);
  const out = { checkedAt: new Date(now).toISOString().slice(0, 10), patents };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `{"checkedAt":"${out.checkedAt}",\n"patents":${toLines(patents).trim()}}\n`);
  log(`   European patents: ${patents.length} applications of ${new Set(patents.map((p) => p.id)).size} companies in technoparks.`);
  return out;
}

const pageOf = (p) => `https://worldwide.espacenet.com/patent/search?q=pn%3DEP${p.number}${p.kind}`;
// What a company's line gets: how many, how many granted, and the newest one.
function patentsOf({ patents = [] } = {}) {
  const by = new Map();
  for (const p of patents) by.set(p.id, [...(by.get(p.id) || []), p]);
  return new Map([...by].map(([id, l]) => {
    const granted = l.filter((p) => p.granted).length, [last] = l;
    return [id, { applications: l.length, ...(granted ? { granted } : {}), latest: { title: last.title || '', number: `EP${last.number}`, date: last.date, url: pageOf(last) } }];
  }));
}

module.exports = { updatePatents, readPatents, patentsOf, calmTitle };
