// Every known funding round of a Turkish startup in one list, from 2008 on:
//
//   data/turkey-rounds.json, .csv        one line each, newest first: who, how much, from whom,
//                                        and what the company does with its website
//   data/_state/turkish-raisers.json     that company line, asked once per company
//
// From data/rounds-past.json (before 2024), data/funding.json and the Turkish ones of
// data/raises.json. Rounds and company lines: Tech.eu Funding Explorer, CC BY 4.0; a round from
// elsewhere names its own page.

const fs = require('fs');
const path = require('path');
const { createClient, LimitReached } = require('./sources/techeu');
const { readPast } = require('./past-rounds');
const { once } = require('../docs/recap');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');

const COUNTRY = 'Turkey';
const CREDIT = 'Tech.eu Funding Explorer';
const stateFile = (root) => path.join(root, 'data', '_state', 'turkish-raisers.json');
const read = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return fallback; } };
// "Ata≈üehir" -> "Ataşehir": UTF-8 that somebody once read as Mac OS Roman.
const MAC = 'ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ';
const repaired = (text) => String(text || '').replace(/[√ƒ≈]./gu, (x) => {
  const b = [...x].map((ch) => MAC.indexOf(ch) + 128);
  return b[1] >= 128 && b[1] < 192 ? Buffer.from(b).toString('utf8') : x;
});

// Listed as Turkish or as startups there, and neither: a Canadian company, an electricity producer, a bank, a bank app in Berlin.
const NOT_OURS = new Set(['verafin', 'akenerji elektrik uretim', 'fibabanka', 'insha']);

// A district, or another way to write the city.
const TOWNS = { 'İzmir': 'Izmir', 'İstanbul': 'Istanbul', ista: 'Istanbul', Sariyer: 'Istanbul', Besiktas: 'Istanbul', 'Ataşehir': 'Istanbul', 'Maslak Mahallesi': 'Istanbul', 'Levent Köyü': 'Istanbul', 'Çankaya': 'Ankara', Gebze: 'Kocaeli', Serdivan: 'Sakarya', Tepebasi: 'Eskişehir', Canakkale: 'Çanakkale', Balikesir: 'Balıkesir' };
const town = (city) => { const c = repaired(city).trim(); return TOWNS[c] || c; };

// Their own line was in Turkish, or no more than a slogan.
const SAID = {
  'Bir Bilene Sor': 'Questions and answers for pupils who prepare for exams.', Otelz: 'Hotel and holiday booking without paying in advance.', Zet: 'Marketplace of designers and their products.',
  'Fiber Games': 'Game studio of people with 20+ years in the industry.', 'Drive YOYO': 'Car sharing: take a car and leave it.', 'Divas Diamond': 'Diamond jewellery.', 'Takım Takip': '', 'Reachpod - Inovaktif Bilisim': '',
};

const loadRaisers = (root) => read(stateFile(root), { companies: {} }).companies;

// "www.hungrigames.co.uk/" -> "https://www.hungrigames.co.uk"; a page on LinkedIn or in an app store is no website.
function siteOf(url) {
  const u = String(url || '').trim();
  if (!u || /[\s@]/.test(u)) return '';
  let at;
  try { at = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`); } catch (_) { return ''; }
  const host = domainOf(at.href);
  if (!host || !host.includes('.') || SHARED_HOSTS.has(host) || /(^|\.)(apple|google|linkedin|instagram|facebook)\.com$/.test(at.hostname)) return '';
  return `${at.protocol}//${at.hostname}`;
}

// "a cloud-based payment gateway" -> "A cloud-based payment gateway."
function lineOf(text) {
  let t = repaired(text).replace(/<[^>]+>/g, ' ').replace(/;(?=\S)/g, ', ').replace(/\s+/g, ' ').trim();
  if (/@|https?:\/\//.test(t) || t.length < 4) return '';
  if (t.length > 220) { const end = t.slice(0, 220).lastIndexOf('. '); t = end > 60 ? t.slice(0, end + 1) : `${t.slice(0, 217).replace(/\s+\S*$/, '')}…`; }
  t = t.replace(/^\p{Ll}(?=\p{Ll}*(?:\s|-))/u, (x) => x.toUpperCase());
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

const toRaiser = (d) => {
  const name = repaired(d.name).trim(), site = siteOf(d.website), city = town(d.city);
  let about = SAID[name] ?? lineOf(d.description);
  if (about.replace(/[.!]$/, '').toLowerCase() === name.toLowerCase()) about = '';
  return { name, ...(city ? { city } : {}), ...(site ? { site } : {}), ...(about ? { about } : {}), ...(d.founded > 1900 ? { founded: Number(d.founded) } : {}) };
};

function saveRaisers(root, companies) {
  const lines = Object.entries(companies).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`);
  fs.writeFileSync(stateFile(root), `{\n"credit":${JSON.stringify(`${CREDIT} (CC BY 4.0)`)},\n"companies":{\n${lines.join(',\n')}\n}\n}\n`);
}

// The companies of new rounds, a few a day.
async function syncRaisers(root, rounds, { client = createClient({ maxRequests: 40 }) } = {}) {
  const companies = loadRaisers(root);
  let added = 0;
  for (const id of new Set(rounds.filter((r) => r.country === COUNTRY && r.companyId).map((r) => r.companyId))) {
    if (companies[id]) continue;
    try { companies[id] = toRaiser(await client.company(id)); added++; } catch (err) {
      if (err instanceof LimitReached) break;
      if (err.status === 404) companies[id] = { name: '' };
    }
  }
  if (added) saveRaisers(root, companies);
  return { added, total: Object.keys(companies).length };
}

function turkishRounds({ rounds = [], raises = [], past = [], raisers = {}, companies = [], parks = [] }) {
  // What this dataset itself says about the company: a startup in a portfolio, or a technopark firm with that round.
  const byId = new Map(companies.map((c) => [c.id, c])), byRound = new Map(parks.filter((c) => c.raised && c.raised.url).map((c) => [c.raised.url + c.name.toLowerCase(), c]));
  const all = [...rounds, ...raises, ...past].filter((r) => r.country === COUNTRY && r.company && r.date && !NOT_OURS.has(r.company.toLowerCase()));
  return once(all.map((r) => ({ ...r, investors: r.investors || [], sectors: r.sectors || [] })))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.company < b.company ? -1 : 1))
    .map((r) => {
      const who = raisers[r.companyId] || {}, own = byId.get((r.portfolio || [])[0]) || byRound.get(r.url + r.company.toLowerCase()) || {};
      return {
        date: r.month ? r.date.slice(0, 7) : r.date, company: repaired(r.company), country: COUNTRY, city: town(r.city) || who.city || '', sectors: r.sectors, stage: r.stage || '',
        amountEur: r.amountEur || null, investors: r.investors.map((x) => repaired(x).trim()), ...(r.unnamedInvestors ? { unnamedInvestors: r.unnamedInvestors } : {}),
        about: who.about || lineOf(own.description), website: who.site || siteOf(r.site) || siteOf(own.website), founded: r.founded || who.founded || own.founded || null,
        ...((r.portfolio || []).length ? { portfolio: r.portfolio, accelerators: r.accelerators } : {}),
        url: r.url, source: r.source && r.source !== CREDIT ? r.reportedBy || r.source : CREDIT,
      };
    });
}

const csvCell = (v) => {
  let s = String(v ?? '').replace(/\s+/g, ' ').trim();
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const COLUMNS = ['date', 'company', 'about', 'website', 'city', 'founded', 'sectors', 'stage', 'amountEur', 'investors', 'url', 'source'];
const toCsv = (rows) => `${[COLUMNS, ...rows.map((r) => COLUMNS.map((k) => (Array.isArray(r[k]) ? r[k].join('; ') : r[k] ?? '')))].map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;

function writeTurkey(base, { rounds, raises, companies, parks }) {
  const root = path.dirname(base);
  const list = turkishRounds({ rounds, raises, past: readPast(root), raisers: loadRaisers(root), companies, parks });
  if (!list.length) return list;
  fs.writeFileSync(path.join(base, 'turkey-rounds.json'), `[\n${list.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
  fs.writeFileSync(path.join(base, 'turkey-rounds.csv'), toCsv(list));
  return list;
}

module.exports = { repaired, siteOf, lineOf, toRaiser, loadRaisers, saveRaisers, syncRaisers, turkishRounds, writeTurkey };
