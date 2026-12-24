// Is an investor really at home where we think it is? src/data/investor-homes.json
// holds proposals (city, country, website) for the most active investors. The
// nightly website check opens each investor's own home page and, where the city
// isn't on it, the page with the address. Only when that site names the investor
// and the city are the facts used (src/funds.js); everything else stays unshown.
//
// data/_state/investor-sites.json: { "pointnine": { "at": "2026-12-23", "ok": 1 } }
//   ok 1: the site names both. ok 0: it doesn't. Without ok: it didn't open.
// The last page tried is the privacy or terms page: the law asks for the address there.
// One request for robots.txt and at most four pages per investor, once a month.

const fs = require('fs');
const path = require('path');
const { visit, readText, robotsAllow, addressPage } = require('./websites');
const { investorKey } = require('./funds');

const FILE = path.join('data', '_state', 'investor-sites.json');
const LIST = require('./data/investor-homes.json').investors;
const AGAIN = 30, RETRY = 3; // days
const DAY = 86400000;
const READS_MORE = '2026-12-24'; // since then one more page is read: a "no" from before is asked again

// How a city is written on its own investors' websites.
const CITY = {
  Munich: ['München', 'Muenchen'], 'St. Pölten': ['St.Pölten', 'Sankt Pölten', 'St. Poelten'], Münster: ['Muenster'], Cologne: ['Köln', 'Koeln'], Vienna: ['Wien'], Zurich: ['Zürich', 'Zuerich'], Milan: ['Milano'], Rome: ['Roma'], Turin: ['Torino'], Naples: ['Napoli'],
  Prague: ['Praha'], Copenhagen: ['København', 'Kobenhavn'], Lisbon: ['Lisboa'], Warsaw: ['Warszawa'], Brussels: ['Bruxelles', 'Brussel'], Antwerp: ['Antwerpen'], Ghent: ['Gent'], Leuven: ['Louvain'],
  Liège: ['Luik'], Geneva: ['Genève', 'Genf'], Basel: ['Bâle'], Athens: ['Athína', 'Αθήνα'], Gothenburg: ['Göteborg'], Bucharest: ['București'], 'The Hague': ['Den Haag', "'s-Gravenhage"],
  Kyiv: ['Kiev'], 'St. Gallen': ['St.Gallen', 'Sankt Gallen'], Nuremberg: ['Nürnberg'], Porto: ['Oporto'], 'San Sebastián': ['Donostia'], Luxembourg: ['Luxemburg'], 'Newcastle upon Tyne': ['Newcastle'], 'Las Palmas': ['Gran Canaria'],
};
const plain = (s) => String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/ø/gi, 'o').replace(/ß/g, 'ss').toLowerCase();
const words = (s) => ` ${plain(s).replace(/&(?:nbsp|#160);/g, ' ').replace(/&amp;/g, '&').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
const seen = (html) => words(html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '));
const structured = (html) => words([...html.matchAll(/<script[^>]+ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(' '));

// The name without what every fund is called: "Point Nine Capital" -> "point nine".
const COMMON = /^(ventures?|venture|capital|partners?|vc|fund|funds|group|investors?|investments?|invest|management|the|gmbh|ltd|sgr)$/;
function called(name) {
  const all = words(name.replace(/\([^)]*\)/g, ' ')).trim().split(' ');
  const own = all.filter((w) => !COMMON.test(w));
  return own.length ? own : all;
}
function names(html, url, name) {
  const own = called(name), title = words(`${(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || ''} ${[...html.matchAll(/<meta[^>]+(?:og:site_name|og:title|application-name)[^>]*>/gi)].map((m) => m[0]).join(' ')}`);
  if (own.every((w) => title.includes(` ${w} `))) return true;
  // A title like "Home": then the address and the words on the page must both say it.
  const host = plain(new URL(url).hostname).replace(/[^a-z0-9]/g, ''), text = seen(html);
  return host.includes(own.join('')) && own.every((w) => text.includes(` ${w} `));
}
const inCity = (html, city) => { const text = seen(html) + structured(html); return [city, ...(CITY[city] || [])].some((c) => text.includes(words(c))); };

const POLICY = /^(privacy([-_](policy|notice|statement))?|data[-_]protection|datenschutz(erklaerung|erklärung)?|politique[-_]de[-_]confidentialite|politica[-_]de[-_]privacidad|(informativa[-_])?privacy[-_]policy|terms([-_](of[-_](use|service)|and[-_]conditions))?|terms[-_]conditions|legal|legal[-_]information|disclaimer|cookie[-_]policy|cookies)$/;
// The first link of that kind on the site itself, the privacy page before the others.
function policyPage(html, home) {
  let best = null;
  for (const m of html.matchAll(/<a\b[^>]*?\shref\s*=\s*["']([^"'#?]+)/gi)) {
    let u;
    try { u = new URL(m[1].replace(/&amp;/g, '&'), home); } catch (_) { continue; }
    if (!/^https?:$/.test(u.protocol) || u.hostname.replace(/^www\./, '') !== new URL(home).hostname.replace(/^www\./, '')) continue;
    const last = plain(u.pathname).replace(/\/+$/, '').split('/').pop().replace(/\.(html?|php|aspx?)$/, '');
    const rank = POLICY.test(last) ? (/^(privacy|datens|politi|informativa|data)/.test(last) ? 0 : 1) : -1;
    if (rank >= 0 && (!best || rank < best.rank)) best = { rank, url: u.href };
  }
  return best ? best.url : '';
}

// A policy also names the city of the data protection office: there the city counts
// only right beside the investor's own name.
function besideName(html, { name, city }) {
  const text = seen(html), own = called(name);
  return [city, ...(CITY[city] || [])].map(words).some((c) => {
    for (let i = text.indexOf(c); i >= 0; i = text.indexOf(c, i + 1)) {
      const around = text.slice(Math.max(0, i - 160), i + c.length + 40);
      if (own.every((w) => around.includes(` ${w} `))) return true;
    }
    return false;
  });
}

// -> { ok: 1 } both said, { ok: 0 } read but not said, {} not read.
async function look(x, { open = visit, read = readText, opts = {} } = {}) {
  const get = async (url) => {
    const { res, url: at } = await open(url, opts);
    if (res.status !== 200) { if (res.body) res.body.cancel().catch(() => {}); return null; }
    return { html: await read(res), at };
  };
  try {
    const rules = await get(new URL('/robots.txt', x.website).href).catch(() => null);
    const allowed = (u) => !rules || /<html/i.test(rules.html) || robotsAllow(rules.html, new URL(u).pathname);
    if (!allowed(x.website)) return {};
    const home = await get(x.website);
    if (!home) return {};
    let named = names(home.html, home.at, x.name), city = inCity(home.html, x.city);
    const seenPages = new Set([home.at]);
    for (const find of [(h, at) => addressPage(h, at, [0, 1, 2]), (h, at) => addressPage(h, at, [1, 2, 0]), policyPage]) {
      if (named && city) break;
      const next = find(home.html, home.at);
      if (!next || seenPages.has(next) || !allowed(next)) continue;
      seenPages.add(next);
      const page = await get(next).catch(() => null);
      if (!page) continue;
      named = named || names(page.html, page.at, x.name);
      city = city || (find === policyPage ? besideName(page.html, x) : inCity(page.html, x.city));
    }
    return { ok: named && city ? 1 : 0 };
  } catch (_) { return {}; }
}

const load = (root) => { try { return JSON.parse(fs.readFileSync(path.join(root, FILE), 'utf8')); } catch (_) { return {}; } };
function save(root, state) {
  const keys = Object.keys(state).sort();
  fs.writeFileSync(path.join(root, FILE), `{\n${keys.map((k) => `${JSON.stringify(k)}:${JSON.stringify(state[k])}`).join(',\n')}\n}\n`);
}

async function checkInvestors(state, { list = LIST, batch = 700, concurrency = 20, budgetMs = 10 * 60 * 1000, now = Date.now(), check = look } = {}) {
  const today = new Date(now).toISOString().slice(0, 10), start = Date.now();
  const due = list.map((x) => ({ x, k: investorKey(x.name) })).filter(({ k }) => !state[k] || (state[k].ok === 0 && state[k].at < READS_MORE) || (now - Date.parse(state[k].at)) / DAY >= ('ok' in state[k] ? AGAIN : RETRY)).slice(0, batch);
  const stats = { checked: 0, ok: 0, no: 0, closed: 0, known: 0 };
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, due.length) }, async () => {
    while (i < due.length && Date.now() - start < budgetMs) {
      const { x, k } = due[i++], r = await check(x), was = state[k];
      stats.checked++;
      // A site that is closed for a day doesn't take back what it said before.
      if ('ok' in r) { state[k] = { at: today, ok: r.ok }; stats[r.ok ? 'ok' : 'no']++; } else { state[k] = { ...(was && 'ok' in was ? { ok: was.ok } : {}), at: today }; stats.closed++; }
    }
  }));
  stats.known = list.filter((x) => (state[investorKey(x.name)] || {}).ok === 1).length;
  return stats;
}

// Investor key -> its home, for those whose own site confirmed it.
const confirmed = (state) => new Map(LIST.map((x) => [investorKey(x.name), x]).filter(([k]) => state[k] && state[k].ok === 1).map(([k, { name, ...rest }]) => [k, { ...rest, checked: state[k].at }]));

module.exports = { called, names, inCity, look, checkInvestors, confirmed, loadInvestorSites: load, saveInvestorSites: save };
