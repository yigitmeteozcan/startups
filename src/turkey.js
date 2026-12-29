// Every known funding round of a Turkish startup in one list, from 2008 on:
//
//   data/turkey-rounds.json, .csv        one line each, newest first: who, how much, from whom,
//                                        and what the company does with its website
//   data/turkey-exits.json, .csv         who was bought, by whom and when (from data/europe-exits.json)
//   data/_state/turkish-raisers.json     that company line, asked once per company
//
// From data/rounds-past.json (before 2024), data/funding.json and the Turkish ones of
// data/raises.json; what those miss or have wrong is in src/data/turkey-by-hand.json, each line
// with the page that says so. Rounds and company lines: Tech.eu Funding Explorer, CC BY 4.0; a round from
// elsewhere names its own page.

const fs = require('fs');
const path = require('path');
const { createClient, LimitReached } = require('./sources/techeu');
const { readPast, readExits } = require('./past-rounds');
const { once } = require('../docs/recap');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');

const HAND = require('./data/turkey-by-hand.json');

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

// Listed as Turkish or as startups there, and neither: a Canadian company, an electricity producer, a bank, a bank app in Berlin, a Saudi company.
const NOT_OURS = new Set(['oto', 'verafin', 'akenerji elektrik uretim', 'fibabanka', 'insha']);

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
  return { name, ...(city ? { city } : {}), ...(site ? { site } : {}), ...(about ? { about } : {}), ...((d.sectors || []).length ? { sectors: d.sectors } : {}), ...(d.founded > 1900 ? { founded: Number(d.founded) } : {}) };
};

function saveRaisers(root, companies) {
  const lines = Object.entries(companies).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`);
  fs.writeFileSync(stateFile(root), `{\n"credit":${JSON.stringify(`${CREDIT} (CC BY 4.0)`)},\n"companies":{\n${lines.join(',\n')}\n}\n}\n`);
}

// The companies of new rounds, a few a day.
async function syncRaisers(root, rounds, { client = createClient({ maxRequests: 40 }) } = {}) {
  const companies = loadRaisers(root);
  let added = 0;
  for (const id of new Set([...rounds, ...readExits(root)].filter((r) => turkish(r) && r.companyId).map((r) => r.companyId))) {
    if (companies[id]) continue;
    try { companies[id] = toRaiser(await client.company(id)); added++; } catch (err) {
      if (err instanceof LimitReached) break;
      if (err.status === 404) companies[id] = { name: '' };
    }
  }
  if (added) saveRaisers(root, companies);
  return { added, total: Object.keys(companies).length };
}

// "Zynga", and "Allegro and Naspers" for two buyers.
const BUYERS = { 'Kaspi.k': 'Kaspi.kz', 'e&enterprise': 'e& enterprise', 'Obilet.com': 'Obilet' };
// Sold its casual games, not itself, and raised money after that.
const PART = new Set(['good job games']);
const buyers = (by) => BUYERS[by] || repaired(by).split(';').map((x) => x.trim()).filter(Boolean).join(' and ');
const sameName = (name) => repaired(name).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// The lines of src/data/turkey-by-hand.json as rounds and exits. Sums in euros at the average rate of that year.
const hostOf = (url) => new URL(url).hostname.replace(/^www\./, '');
const euros = ({ amount, currency, date }, rates) => (!amount ? null : currency === 'EUR' ? amount : Math.round(amount * rates[date.slice(0, 4)][currency]));
function byHand({ rounds, exits, rates } = HAND) {
  const row = (r) => ({ ...r, date: r.date.length < 10 ? `${r.date}-01` : r.date, ...(r.date.length < 10 ? { month: true } : {}), country: COUNTRY, sectors: r.sectors || [], source: hostOf(r.url) });
  return {
    rounds: rounds.map((r) => ({ ...row(r), investors: r.investors || [], amountEur: euros(r, rates) })),
    exits: exits.map((x) => ({ ...row(x), type: 'acquisition', valueEur: euros(x, rates) })),
  };
}
// Flowla and WeWALK have an office in London and stand there under the United Kingdom; Turkey's list
// has them too, and says where the office is.
const ABROAD = new Set(Object.keys(HAND.abroad.companies));
const turkish = (r) => r.country === COUNTRY || ABROAD.has(r.companyId);
const atHome = (r) => (r.country === COUNTRY ? r : { ...r, country: COUNTRY, seat: [r.city, r.country].filter(Boolean).join(', ') });

// Every round before data/funding.json begins, without the ones a line by hand replaces.
const replaced = new Set(HAND.insteadOf.deals.map((id) => `https://funding.tech.eu/deals/${id}`));
const turkishPast = (root) => [...readPast(root).filter((r) => r.country !== COUNTRY || !replaced.has(r.url)), ...byHand().rounds];

function turkishExits({ exits: known = [], raisers = {}, hand = [] }) {
  const ours = new Set(hand.flatMap((x) => [x.company, x.was || x.company]).map(sameName)); // was: the name the explorer has it under
  const named = new Map(Object.values(raisers).map((r) => [sameName(r.name), r]));
  const exits = [...known.filter((x) => x.country !== COUNTRY || !ours.has(sameName(x.company))), ...hand];
  return exits.filter((x) => x.country === COUNTRY && x.company && x.date && x.by && !NOT_OURS.has(x.company.toLowerCase()) && !PART.has(x.company.toLowerCase())).map((x) => {
    const who = raisers[x.companyId] || named.get(sameName(x.company)) || {};
    return { date: x.date, company: repaired(x.company), by: buyers(x.by), kind: x.type, valueEur: x.valueEur || null, country: COUNTRY, city: x.city || who.city || '', sectors: sectorsOf((x.sectors || []).length ? x.sectors : who.sectors), about: x.about || who.about || '', website: x.site || who.site || '', founded: who.founded || null, url: x.url, source: x.source || CREDIT };
  }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.company < b.company ? -1 : 1));
}

// One round that two sources write under two names of the company ("Kulunk Teknoloji", "Külünk
// Makine"): the same website, the same day and nearly the same sum. The line that says more stays.
function joined(rows) {
  const out = [], at = (r) => siteOf(r.website).replace(/^https?:\/\/(www\.)?/, ''), full = (r) => (r.stage ? 2 : 0) + (r.investors.length ? 1 : 0);
  for (const r of rows) {
    const i = out.findIndex((x) => x.date === r.date && r.website && at(x) === at(r) && x.amountEur && r.amountEur && Math.abs(x.amountEur - r.amountEur) <= 0.03 * Math.max(x.amountEur, r.amountEur));
    if (i < 0) { out.push(r); continue; }
    const [keep, other] = full(r) > full(out[i]) ? [r, out[i]] : [out[i], r];
    const names = new Set(keep.investors.map(sameName));
    out[i] = { ...keep, investors: [...keep.investors, ...other.investors.filter((x) => !names.has(sameName(x)))] };
  }
  // A company has one name, its newest one ("Saykal Electronics" is "Saykal Elektronik" now).
  const newest = new Map(), plain = (name) => sameName(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  for (const r of out) if (r.website && !newest.has(at(r))) newest.set(at(r), r.company);
  return out.map((r) => {
    const name = r.website && newest.get(at(r));
    return !name || name === r.company ? r : { ...r, company: name, ...(plain(name) === plain(r.company) ? {} : { was: r.company }) };
  });
}

function turkishRounds({ rounds = [], raises = [], past = [], raisers = {}, companies = [], parks = [], exits = [] }) {
  const sold = new Map(exits.map((x) => [sameName(x.company), x])), named = new Map(Object.values(raisers).map((r) => [sameName(r.name), r]));
  const said = new Map([...past].reverse().filter((r) => r.about || r.site).map((r) => [sameName(r.company), r])); // on one of its lines by hand
  // What this dataset itself says about the company: a startup in a portfolio, or a technopark firm with that round.
  const byId = new Map(companies.map((c) => [c.id, c])), byRound = new Map(parks.filter((c) => c.raised && c.raised.url).map((c) => [c.raised.url + c.name.toLowerCase(), c]));
  const all = [...rounds, ...raises, ...past].filter((r) => !replaced.has(r.url) && turkish(r) && r.company && r.date && !NOT_OURS.has(r.company.toLowerCase())).map(atHome);
  return joined(once(all.map((r) => ({ ...r, investors: r.investors || [], sectors: r.sectors || [] })))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.company < b.company ? -1 : 1))
    .map((r) => {
      const who = raisers[r.companyId] || named.get(sameName(r.company)) || {}, line = said.get(sameName(r.company)) || {}, own = byId.get((r.portfolio || [])[0]) || byRound.get(r.url + r.company.toLowerCase()) || {};
      return {
        date: r.month ? r.date.slice(0, 7) : r.date, company: repaired(r.company), country: COUNTRY, city: town(r.city) || who.city || '', ...(r.seat ? { seat: r.seat } : {}), sectors: sectorsOf(r.sectors), stage: r.stage || '',
        amountEur: r.amountEur || null, investors: r.investors.map((x) => repaired(x).trim()), ...(r.unnamedInvestors ? { unnamedInvestors: r.unnamedInvestors } : {}),
        about: who.about || line.about || lineOf(own.description), website: who.site || siteOf(r.site || line.site) || siteOf(own.website), founded: r.founded || who.founded || own.founded || null,
        ...(((x) => x && x.date >= r.date.slice(0, 7) ? { exit: { date: x.date, by: x.by } } : {})(sold.get(sameName(r.company)))),
        ...((r.portfolio || []).length ? { portfolio: r.portfolio, accelerators: r.accelerators } : {}),
        url: r.url, source: r.source && r.source !== CREDIT ? r.reportedBy || r.source : CREDIT,
      };
    }));
}

const csvCell = (v) => {
  let s = String(v ?? '').replace(/\s+/g, ' ').trim();
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
// One name for one field: the rounds come from several places, and a filter that says
// "Healthtech" must not miss the ones that say "Health".
const SECTOR = { Health: 'Healthtech', 'Cyber Security': 'Cybersecurity', Agriculture: 'Agritech', HR: 'HRtech', 'Real Estate': 'Proptech', Food: 'Foodtech', 'Artificial Intelligence': 'AI', Mobility: 'Transportation' };
const sectorsOf = (list) => [...new Set((list || []).map((x) => SECTOR[x] || x))];
const COLUMNS = ['date', 'company', 'about', 'website', 'city', 'founded', 'sectors', 'stage', 'amountEur', 'investors', 'url', 'source'];
const EXIT_COLUMNS = ['date', 'company', 'by', 'kind', 'valueEur', 'about', 'website', 'city', 'founded', 'sectors', 'url', 'source'];
const toCsv = (rows, columns = COLUMNS) => `${[columns, ...rows.map((r) => columns.map((k) => (Array.isArray(r[k]) ? r[k].join('; ') : r[k] ?? '')))].map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;

function writeTurkey(base, { rounds, raises, companies, parks }) {
  const root = path.dirname(base);
  const raisers = loadRaisers(root), exits = turkishExits({ exits: readExits(root), raisers, hand: byHand().exits });
  const list = turkishRounds({ rounds, raises, past: turkishPast(root), raisers, companies, parks, exits });
  if (!list.length) return { length: 0, exits: 0 };
  const save = (name, rows, columns) => {
    fs.writeFileSync(path.join(base, `${name}.json`), `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
    fs.writeFileSync(path.join(base, `${name}.csv`), toCsv(rows, columns));
  };
  save('turkey-rounds', list, COLUMNS);
  if (exits.length) save('turkey-exits', exits, EXIT_COLUMNS);
  return { length: list.length, exits: exits.length };
}

module.exports = { repaired, siteOf, lineOf, toRaiser, loadRaisers, saveRaisers, syncRaisers, byHand, turkishPast, turkishRounds, turkishExits, writeTurkey };
