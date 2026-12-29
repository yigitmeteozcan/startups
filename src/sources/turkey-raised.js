// Turkish startups that raised money or were sold, whoever backed them: Trendyol, Getir or
// Yemeksepeti were in no accelerator, and a list of Turkey's startups without them is not
// one. Read from data/turkey-rounds.json and data/turkey-exits.json (src/turkey.js), which
// every build writes again, so a startup is here the day after its first known round.
// With them the startups that people of Turkey's founder mafias began (data/alumni.json),
// and MORE: known names that told no round and no sale.
//
// A startup that is in an accelerator's portfolio too gets a record here like in any
// other portfolio, and src/finalize.js links the two.

const fs = require('fs');
const path = require('path');
const { record } = require('./worldwide');
const { domainOf } = require('../data/unicorns');
const { nameOf } = require('./techeu');

const ID = 'turkeyraised';
const DATA = path.join(__dirname, '..', '..', 'data');
const key = (name) => String(name || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]/gu, '');

// Not a startup: a programme, investors, a company that runs others.
const NOT_ONE = new Set(['in4startups', 'artiox', 'fevupbrands', 'diici', 'c2b', 'metatechtr']);
// Sold, but not startups: a bank, a carrier, an agency, a software house of the sixties, the title of a game.
const NOT_SOLD = new Set(['ekollogistics', 'mngcargo', 'tbank', 'bankpozitif', 'dorukfinansman', 'wirecardturkey', 'planettv', 'nebimyazilim', 'milsoft', 'mayen', 'foodmatch3d', 'tilematchhomedesignpuzzle', 'glasshouse', 'sherpa',
  'tmlab', 'treo', 'westerops', 'thinkerfox', 'spectailor', 'brickinstitute', 'tarcom', 'trendyolgo', 'cbksoftsoftwareinc', 'cbksoftsoftware', 'digitalajanslarcom']);
const MORE = [{ company: 'Papara', website: 'https://www.papara.com', about: 'Payment account and card for millions of people in Turkey, a unicorn since 2023.', sectors: ['Fintech'], city: 'Istanbul', url: 'https://www.pymnts.com/digital-payments/2023/papara-becomes-turkeys-first-fintech-unicorn-with-beka-finance-deal/' }];
// How they write their own name.
const NAMES = {
  'Kulunk Teknoloji': 'Külünk Makine',   'HepsiBurada.com': 'Hepsiburada', CicekSepeti: 'Çiçeksepeti', Fundbulucu: 'Fonbulucu', 'iyzi payments': 'iyzico', 'adMingle - Share Your Passion!': 'adMingle',
  'Reachpod - Inovaktif Bilisim': 'Reachpod', 'Obilet.com': 'Obilet', 'Nerde içek': 'Nerde İçek', Dusyeri: 'Düşyeri', Dugun: 'Düğün.com', Odeal: 'Ödeal', Iletmen: 'İletmen', Incir: 'İncir', 'Demiroren Robotik': 'Demirören Robotik',
  'Lastik Borsasi': 'Lastik Borsası', 'Nesa Havacilik': 'Nesa Havacılık', 'App On Yazilim': 'App On Yazılım', 'Geoco Yazilim': 'Geoco Yazılım', 'Palinga Yazilim': 'Palinga Yazılım', 'Hemen Kiralik': 'Hemen Kiralık', Yapisoft: 'Yapısoft', KrediKarti: 'Kredi Kartı',
  VOLE: 'Vole', Hotelrunner: 'HotelRunner',
  'Boutique Experiences': 'Boutiquexperiences', Tasit: 'Taşıt.com', Annelutfen: 'Anne Lütfen',
};
// A line that lost its first letters on the way, or says nothing about the company.
const LINES = {
  ALFATEKSAN: 'Navigation units that work without GPS, and motion sensors, for defence.',
  kolsara: 'Appointment platform for imaging centers, private laboratories and veterinary imaging centers.',
  'Bir Bilene Sor': 'Questions and answers for pupils who prepare for exams.', 'Drive YOYO': 'Car sharing: take a car and leave it.',
  'Loom Games': 'Mobile puzzle games, Pixel Flow among them; valued above $1 billion when Scopely took a majority in 2026.', Rollic: 'Hyper-casual mobile games.', Alictus: 'Casual mobile games.', Arvento: 'Vehicle tracking and fleet management.',
  MehirApp: 'Turns the mehir, the sum promised at the start of a marriage, into a digital contract with a payment plan.',
  GittiGidiyor: 'Online marketplace and auctions.', Pozitron: 'Mobile banking and payment apps.', Hadi: 'Live quiz shows on the phone.', Peki: 'Platform to develop AI assistants.', Mynet: 'Web portal with news, mail and games.',
  'Flat4Day': 'Daily rental flats in Turkey.', 'MARS': 'Manages a company\'s whole financial process from one place.', F4e: 'AI-powered performance management.',
};

// "Occo (formerly Tekbaş Teknoloji)" -> the name and what it was called before.
function named(raw) {
  const m = /^(.*?)\s*\(\s*formerly\s+([^)]+)\)$/i.exec(raw);
  const name = nameOf(m ? m[1] : raw);
  return { name: NAMES[name] || name, was: m ? m[2].trim() : '' };
}

function raised(rounds) {
  const by = new Map(), site = new Map();
  for (const r of rounds) {
    const k = key(named(r.company).name), d = domainOf(r.website);
    if (!k || NOT_ONE.has(k)) continue;
    // The same website under two names ("Külünk Teknoloji", "Külünk Makine"): one startup.
    const at = by.has(k) ? k : (d && site.get(d)) || k;
    if (!by.has(at)) by.set(at, []);
    by.get(at).push(r);
    if (d && !site.has(d)) site.set(d, at);
  }
  return [...by.values()];
}

// Everything we know a Turkish startup from, as lines like those of the rounds. A startup
// that raised is a line already; the others are only added under a name nobody has.
function lines({ rounds = [], exits = [], people = [] }) {
  const has = new Set(rounds.map((r) => key(named(r.company).name)));
  const out = [...rounds];
  const add = (x) => { if (!has.has(key(named(x.company).name))) out.push(x); };
  for (const x of exits) if (!NOT_SOLD.has(key(x.company))) add({ ...x, only: 'Sold', exit: { by: x.by } });
  const sold = new Set(exits.map((x) => key(x.company)));
  for (const p of people) if (p.country === 'Turkey' && !p.thin && !sold.has(key(p.startup))) add({ company: p.startup, website: p.website, about: p.what, founded: p.year, over: p.status, only: 'Started by people of other startups', url: (p.by || {}).url || '', date: '' });
  for (const x of MORE) add({ ...x, only: 'Known without a round', date: '' });
  return out;
}

// Two startups can have one name: Hadi the quiz app and Hadi the games studio.
const same = (a, b) => !domainOf(a) || !domainOf(b) || domainOf(a) === domainOf(b);

function fromRounds(rounds, people = []) {
  const who = new Map();
  for (const p of people) if (p.country === 'Turkey' && !p.thin) who.set(key(p.startup), [...(who.get(key(p.startup)) || []), p]);
  return raised(rounds).map((list) => {
    // The newest line names it, any line may know the rest.
    const has = (k) => (list.find((r) => (Array.isArray(r[k]) ? r[k].length : r[k])) || {})[k];
    const { name, was } = named(list[0].company), first = list[list.length - 1], sale = list.find((r) => r.exit), exit = sale && sale.exit;
    const rec = record(ID, {
      name, website: has('website'), description: LINES[list[0].company] || has('about') || '', tags: [...new Set(list.flatMap((r) => r.sectors || []))],
      year: first.only ? '' : first.date.slice(0, 4), program: first.only || 'Raised a round in Turkey', founders: [...new Set((who.get(key(name)) || []).filter((p) => same(p.website, has('website'))).map((p) => p.name))].map((n) => ({ name: n, role: 'Founder' })), sourceUrl: list[0].url, country: 'Turkey', location: has('seat') || [has('city'), 'Turkey'].filter(Boolean).join(', '),
      ...(has('founded') ? { founded: has('founded') } : {}), ...(exit || list.some((r) => r.over === 'Acquired') ? { status: 'acquired' } : {}),
    });
    if (was) rec.formerNames = [was];
    if (name === 'Loom Games') rec.isUnicorn = true; // no website of its own to tell it by
    if (exit) Object.assign(rec, { acquirer: exit.by, ...(sale.only && sale.date ? { acquiredYear: Number(sale.date.slice(0, 4)), acquiredSource: sale.url } : {}) });
    return rec;
  }).filter((c) => c.website || c.description);
}

const read = (file) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8')); } catch (_) { return []; } };

// The rounds themselves, on every Turkish startup they belong to: also those from before
// 2024, which data/funding.json doesn't have. By name and website, never by name alone
// when both have a website.
const NEAR = 60 * 86400000;
function withTurkishRounds(companies, rounds) {
  const by = new Map();
  for (const list of raised(rounds)) for (const k of new Set(list.map((r) => key(named(r.company).name)))) by.set(k, list);
  const site = new Map([...by.values()].flatMap((list) => list.map((r) => [domainOf(r.website), list]).filter(([d]) => d)));
  let n = 0;
  for (const c of companies) {
    if (c.country !== 'Turkey') continue;
    const d = domainOf(c.website), named_ = by.get(key(c.name));
    const list = (d && site.get(d)) || (named_ && (!d || !named_.some((r) => r.website)) ? named_ : null);
    if (!list) continue;
    for (const r of list) {
      const day = Date.parse(r.date.length < 10 ? `${r.date}-15` : r.date);
      if ((c.founded > 0 && +r.date.slice(0, 4) < c.founded - 2) || (c.rounds || []).some((x) => x.url === r.url || Math.abs(Date.parse(x.date) - day) < NEAR)) continue;
      c.rounds = [...(c.rounds || []), { date: r.date.length < 10 ? `${r.date}-01` : r.date, ...(r.date.length < 10 ? { month: true } : {}), stage: r.stage, amountEur: r.amountEur, investors: r.investors, url: r.url, ...(/tech\.eu/i.test(r.source) ? {} : { by: r.source }) }]
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      n++;
    }
  }
  return n;
}

// The other way round: whose round is it? A round nobody tied to a startup yet, but that
// now stands on one of Turkey's, gets its ids, the accelerator's own record first.
function tied(rounds, companies) {
  const by = new Map();
  for (const c of companies) if (c.country === 'Turkey') for (const r of c.rounds || []) if (r.url) by.set(r.url, [...(by.get(r.url) || []), c]);
  return rounds.map((r) => {
    const of = r.country === 'Turkey' && !(r.portfolio || []).length && by.get(r.url);
    if (!of) return r;
    const list = [...of].sort((a, b) => Number(a.source === ID) - Number(b.source === ID));
    return { ...r, portfolio: list.map((c) => c.id), accelerators: [...new Set(list.map((c) => c.source))] };
  });
}

module.exports = { tied, TURKEY_RAISED: { [ID]: async () => { const people = read('alumni.json').people || []; return fromRounds(lines({ rounds: read('turkey-rounds.json'), exits: read('turkey-exits.json'), people }), people); } }, lines, fromRounds, withTurkishRounds };
