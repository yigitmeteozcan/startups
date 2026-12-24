// EU projects these startups take part in -> data/eu-projects.json, newest
// first: Horizon Europe (since 2021) and Horizon 2020 (2014-2020), with the
// money the startup itself gets. It takes no shares.
//
// From the open data files of CORDIS, (c) European Union, CC BY 4.0. VAT
// numbers, street addresses and contacts in the files are not taken.
//
// A startup of the EIC Accelerator is known there by its number, so its
// projects are certain. For all others the file has the registered name: it
// counts when name and country are the same and the project is about what the
// startup does ("Minuta" of Chile is not "MINUTA SRL").

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { fetchWithTimeout } = require('./http');
const { collapseSpaces } = require('./normalize');
const { domainOf } = require('./data/unicorns');
const { readJson, toLines, looseKey, nameKey } = require('./funding');
const { namesOf } = require('./clean');
const { bare, countryOf } = require('./milestones');
const { weigher } = require('./twins');

const FILES = [
  { key: 'HE', programme: 'Horizon Europe', url: 'https://cordis.europa.eu/data/cordis-HORIZONprojects-csv.zip' },
  { key: 'H2020', programme: 'Horizon 2020', url: 'https://cordis.europa.eu/data/cordis-h2020projects-csv.zip' },
];
const UA = { 'User-Agent': 'open-dataset-sync/1.0' };
const STALE = 14 * 86400000; // read again for the startups that joined since
const LAND = { UK: 'United Kingdom', EL: 'Greece' };
const NAMED = [ // programmes with a name investors know
  [/^SME-1$/, 'SME Instrument, phase 1'], [/^SME-2/, 'SME Instrument, phase 2'], [/^HORIZON-EIC-ACC/, 'EIC Accelerator'],
  [/^HORIZON-EIC/, 'European Innovation Council'], [/^HORIZON-EIT/, 'European Institute of Innovation and Technology'],
];

// ── Reading a zip and its tables ─────────────────────────────────────────────

function unzip(buf, wanted) {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip file');
  const out = {};
  let at = buf.readUInt32LE(end + 16);
  for (let i = buf.readUInt16LE(end + 10); i > 0; i--) {
    if (buf.readUInt32LE(at) !== 0x02014b50) throw new Error('broken zip file');
    const [method, size, long, extra, note, from] = [buf.readUInt16LE(at + 10), buf.readUInt32LE(at + 20), buf.readUInt16LE(at + 28), buf.readUInt16LE(at + 30), buf.readUInt16LE(at + 32), buf.readUInt32LE(at + 42)];
    const name = buf.toString('utf8', at + 46, at + 46 + long);
    if (wanted.includes(name)) {
      const start = from + 30 + buf.readUInt16LE(from + 26) + buf.readUInt16LE(from + 28);
      const data = buf.subarray(start, start + size);
      out[name] = (method ? zlib.inflateRawSync(data) : data).toString('utf8');
    }
    at += 46 + long + extra + note;
  }
  for (const name of wanted) if (!out[name]) throw new Error(`no ${name} in the file`);
  return out;
}

// "a";"b ""c""";"d" -> one object per line, only the columns asked for.
function* table(text, columns) {
  let row = [];
  let head = null;
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  while (i < text.length) {
    let value = '';
    if (text[i] === '"') {
      for (;;) {
        const close = text.indexOf('"', i + 1);
        if (close < 0) return;
        value += text.slice(i + 1, close);
        i = close + 1;
        if (text[i] !== '"') break;
        value += '"';
      }
    } else {
      const from = i;
      while (i < text.length && text[i] !== ';' && text[i] !== '\n') i++;
      value = text.slice(from, i).replace(/\r$/, '');
    }
    row.push(value);
    if (text[i] === '\r') i++;
    const last = i >= text.length || text[i] === '\n';
    i++;
    if (!last) continue;
    if (!head) {
      head = columns.map((c) => row.indexOf(c));
      if (head.includes(-1)) throw new Error(`no column ${columns[head.indexOf(-1)]} in the file`);
    } else if (row.length > 1) yield Object.fromEntries(columns.map((c, k) => [c, row[head[k]] || '']));
    row = [];
  }
}

// ── Whose project is it? ─────────────────────────────────────────────────────

const landOf = (code) => LAND[code] || countryOf(code);

// companies in the files, by their number -> the startup of this dataset
function matchOrganisations(orgs, projects, companies) {
  const byNumber = new Map(companies.filter((c) => (c.extra || {}).eicId).map((c) => [c.extra.eicId, c]));
  const byName = new Map();
  for (const c of companies) {
    // One that is in the EIC Accelerator too has its projects from there.
    if ((c.extra || {}).eicId || !c.country || (c.sameAs || []).some((id) => id.startsWith('eic-'))) continue;
    for (const n of namesOf(c)) {
      for (const k of new Set([nameKey(bare(n)), looseKey(bare(n))])) {
        if (k.length < 4) continue;
        const key = `${k}|${c.country}`;
        if (!byName.has(key)) byName.set(key, new Set());
        byName.get(key).add(c);
      }
    }
  }
  const share = weigher(companies);
  const found = new Map();
  for (const [number, rows] of orgs) {
    if (byNumber.has(number)) { found.set(number, byNumber.get(number)); continue; }
    const land = landOf(rows[0].country);
    const keys = new Set(rows.flatMap((r) => [r.name, r.shortName]).map((n) => nameKey(bare(n))).filter(Boolean));
    const at = (list) => [...new Set(list.flatMap((k) => [...(byName.get(`${k}|${land}`) || [])]))];
    let list = at([...keys]).filter((c) => namesOf(c).some((n) => keys.has(nameKey(bare(n)))));
    // "Acme" is registered as "Acme Technologies": then the work has to agree more.
    const loose = !list.length;
    if (loose) list = at(rows.map((r) => looseKey(bare(r.name))));
    if (!list.length || new Set(list.map((c) => domainOf(c.website) || c.id)).size > 1) continue;
    const fits = rows.some((r) => {
      const p = projects.get(r.projectID);
      if (!p) return false;
      const { words, bits } = share(list[0], { description: `${p.title} ${p.objective.slice(0, 1500)}` });
      if (loose) return words >= 3 && bits >= 14;
      return (words >= 2 && bits >= 11) || (words === 1 && bits >= 6 && nameKey(bare(list[0].name)).length >= 7);
    });
    if (fits) found.set(number, list[0]);
  }
  return found;
}

const calm = (s) => (s === s.toUpperCase() && /[A-Z]{5}/.test(s) ? s.toLowerCase().replace(/^\p{L}/u, (x) => x.toUpperCase()) : s);
function readProgramme(files, programme, companies) {
  const orgs = new Map();
  for (const r of table(files['organization.csv'], ['projectID', 'organisationID', 'name', 'shortName', 'activityType', 'country', 'role', 'ecContribution'])) {
    if (r.activityType !== 'PRC') continue; // universities, institutes, authorities
    if (!orgs.has(r.organisationID)) orgs.set(r.organisationID, []);
    orgs.get(r.organisationID).push(r);
  }
  const projects = new Map();
  for (const p of table(files['project.csv'], ['id', 'acronym', 'title', 'startDate', 'endDate', 'ecSignatureDate', 'fundingScheme', 'objective'])) projects.set(p.id, p);
  const out = [];
  for (const [number, c] of matchOrganisations(orgs, projects, companies)) {
    const known = new Set((c.grants || []).map((g) => g.url)); // what brought it into the EIC portfolio
    for (const r of orgs.get(number)) {
      const p = projects.get(r.projectID);
      const url = `https://cordis.europa.eu/project/id/${r.projectID}`;
      const date = p && [p.ecSignatureDate, p.startDate].find((d) => /^\d{4}-\d\d-\d\d$/.test(d));
      if (!date || known.has(url)) continue;
      const amount = Math.round(Number(String(r.ecContribution).replace(',', '.')) || 0);
      out.push({
        id: `eu-${r.projectID}-${number}`, date, startup: c.id, company: c.name, title: calm(collapseSpaces(p.title)), project: p.acronym,
        programme: (NAMED.find(([re]) => re.test(p.fundingScheme)) || [])[1] || programme, ...(r.role === 'coordinator' ? { leads: true } : {}),
        ...(amount > 0 ? { amountEur: amount } : {}), ...(/^\d{4}-\d\d-\d\d$/.test(p.endDate) ? { until: p.endDate } : {}), url,
      });
    }
  }
  return [...new Map(out.map((x) => [x.id, x])).values()];
}

// ── Turkey's technoparks ─────────────────────────────────────────────────────
// The registered name in the file and in the park's own list, without the legal
// form, must be the same; those the file writes another way were compared by hand
// (src/data/park-eu.json: number of the organisation -> company, 0 for not the same).
const { withoutForm } = require('./technoparks');
const PARK_EU = require('./data/park-eu.json');
const letterKey = (s) => withoutForm(String(s || '')).toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]/g, '');
function readParks(files, programme, parks, byHand = PARK_EU) {
  const turkish = new Set(parks.parks.filter((p) => p.country === 'Turkey').map((p) => p.id));
  const list = parks.companies.filter((c) => !c.mergedInto && c.parks.some((p) => turkish.has(p)));
  const byId = new Map(list.map((c) => [c.id, c])), byName = new Map();
  for (const c of list) { const k = letterKey(c.legalName); if (k.length >= 4) byName.set(k, byName.has(k) ? null : c); }
  const hits = [];
  for (const r of table(files['organization.csv'], ['projectID', 'organisationID', 'name', 'activityType', 'country', 'role', 'ecContribution'])) {
    if (r.country !== 'TR' || r.activityType !== 'PRC') continue;
    const c = r.organisationID in byHand ? byId.get(byHand[r.organisationID]) : byName.get(letterKey(r.name));
    if (c) hits.push([c, r]);
  }
  const wanted = new Set(hits.map(([, r]) => r.projectID)), projects = new Map();
  for (const p of table(files['project.csv'], ['id', 'acronym', 'title', 'startDate', 'endDate', 'ecSignatureDate', 'fundingScheme'])) if (wanted.has(p.id)) projects.set(p.id, p);
  const out = new Map();
  for (const [c, r] of hits) {
    const p = projects.get(r.projectID);
    const date = p && [p.ecSignatureDate, p.startDate].find((d) => /^\d{4}-\d\d-\d\d$/.test(d));
    if (!date) continue;
    const amount = Math.round(Number(String(r.ecContribution).replace(',', '.')) || 0);
    out.set(`${c.id}|${r.projectID}`, { id: c.id, date, title: calm(collapseSpaces(p.title)), project: p.acronym, programme: (NAMED.find(([re]) => re.test(p.fundingScheme)) || [])[1] || programme,
      ...(r.role === 'coordinator' ? { leads: true } : {}), ...(amount > 0 ? { amountEur: amount } : {}), ...(/^\d{4}-\d\d-\d\d$/.test(p.endDate) ? { until: p.endDate } : {}), url: `https://cordis.europa.eu/project/id/${r.projectID}` });
  }
  return [...out.values()];
}
const newestFirst = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : a.id > b.id ? -1 : a.url < b.url ? 1 : -1);

// ── All of it ────────────────────────────────────────────────────────────────

async function updateEuProjects({ rootDir, companies, now = Date.now(), fetchFn = fetchWithTimeout, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'eu-projects.json');
  const stateFile = path.join(rootDir, 'data', '_state', 'eu-projects.json');
  const before = readJson(file, []);
  const state = readJson(stateFile, {});
  const parkFile = path.join(rootDir, 'data', '_state', 'park-eu.json');
  const parks = readJson(path.join(rootDir, 'data', 'technoparks.json'), null);
  const parksBefore = readJson(parkFile, []), atParks = [];
  const parts = [];
  for (const { key, programme, url } of FILES) { // one after the other: they are large
    const was = state[key] || {};
    const old = before.filter((x) => x.framework === key);
    const oldParks = parksBefore.filter((x) => x.framework === key);
    try {
      const head = await fetchFn(url, { method: 'HEAD', headers: UA });
      if (!head.ok) throw new Error(`HTTP ${head.status}`);
      const version = head.headers.get('last-modified') || '';
      if (old.length && was.version === version && now - Date.parse(was.readAt) < STALE) { parts.push(old); atParks.push(...oldParks); continue; }
      const res = await fetchFn(url, { headers: UA }, 240000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const files = unzip(Buffer.from(await res.arrayBuffer()), ['organization.csv', 'project.csv']);
      const rows = readProgramme(files, programme, companies).map((x) => ({ ...x, framework: key }));
      if (rows.length < old.length * 0.8) throw new Error(`only ${rows.length} projects, ${old.length} before`);
      const there = parks ? readParks(files, programme, parks).map((x) => ({ ...x, framework: key })) : [];
      atParks.push(...(there.length < oldParks.length * 0.8 ? oldParks : there));
      state[key] = { version, readAt: new Date(now).toISOString() };
      parts.push(rows);
    } catch (err) {
      log(`::warning::${programme} projects were not updated: ${err.message}`);
      parts.push(old);
      if (!atParks.some((x) => x.framework === key)) atParks.push(...oldParks);
    }
  }
  const all = parts.flat().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
  fs.writeFileSync(file, toLines(all));
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 1)}\n`);
  if (parks) fs.writeFileSync(parkFile, toLines(atParks.sort(newestFirst)));
  log(`   EU projects: ${all.length}, of ${new Set(all.map((x) => x.startup)).size} startups.`);
  return all;
}

module.exports = { updateEuProjects, readProgramme, readParks, newestFirst, unzip, table };
