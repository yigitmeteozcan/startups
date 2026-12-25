// The parks give no website for about one company in three. This looks for it: a few
// addresses its name could have, and then what stands on the page. An address
// counts only when the page itself shows whose it is:
//
//   name   the registered name with its legal form ("Aytech İnovasyon Bilişim
//          Teknolojileri San. ve Tic. Ltd. Şti."). A short name also needs the
//          park, or the city, on the page.
//   park   the brand in the page's title, and the company's own park on the page.
//          For a name whose park nobody knows: the address of any park.
//   town   its whole name, word for word, on an address made of that name, in the
//          city of its park, and not one of those pages that name every city.
//
// Answers are kept in data/_state/park-sites.json, one line a company, also when
// nothing was found, with the words that were the proof (`said`). `v` is the way it was
// looked for (LOOK): a "no" from an earlier way is asked once more. `was`: the park's
// link is dead, and this is where the company is now. `maybe`: a page on an address of
// that name, without a proof whose it is, and what it calls itself: never used as a
// website, only read by a person.
//
//   "tp-aytech-inovasyon": { "at": "2026-12-23", "url": "https://...", "by": "name", "said": "..." }
//
// Used by scripts/check-websites.js, with the same rules as there: robots.txt first,
// one or two pages a site, public addresses only.

const fs = require('fs');
const path = require('path');
const dns = require('dns');
const { visit, readText, robotsAllow, seatPages, baseDomain, isTaken } = require('./websites');
const { domainOf } = require('./data/unicorns');
const { withoutForm } = require('./technoparks');
const { parksIn } = require('./park-address');

const FILE = path.join('data', '_state', 'park-sites.json');
const AGAIN_DAYS = 90;
const LOOK = 3, ASKED = 4; // ASKED: names whose park nobody knows, since `park` also counts for them
// LOOK 2: also the about and KVKK pages, pages drawn by a script, and `town`; 3: more addresses, and `maybe`
const day = (d) => new Date(d).toISOString().slice(0, 10);

const fold = (s) => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/\p{M}/gu, '');
const words = (s) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

// Words that say what kind of company it is, not which one.
const KIND = /^(yazilim\w*|teknoloj\w*|technolog\w*|tech|bilisim|bilgi|bilgisayar|muhendisli\w*|arge|ar|ge|arastirma|gelistirme|danismanli\w*|sistem\w*|elektroni\w*|elektrik|hizmet\w*|cozum\w*|otomasyon\w*|enerji|saglik|savunma|makin\w*|iletisim|egitim\w*|medikal|medya|proje|tasarim\w*|oyun|yapim|insaat|tarim|gida|kimya|biyoteknoloji\w*|biyo|inovasyon|inovatif|dijital|digital|internet|telekom\w*|havacilik|uzay|endustri\w*|uretim|pazarlama|reklam\w*|ticaret|sanayi|grup|group|global|software|games?|labs?|merkez\w*|urun\w*|akademi|lojistik|otomotiv|turizm|yatirim|holding|bilimsel|guvenlik|siber|robotik|simulasyon|malzeme\w*|cevre|laboratuvar\w*|ve|and|san|tic|ltd|sti|as|a|s|limited|anonim|sirketi)$/;
// A legal form, and trade words that often stand where one is ("... San. ve Tic."): those alone prove little.
const LEGAL = /^(ltd|limited|sti|sirketi|sirket|anonim|as|inc|corp|llc)$/;
const TURKISH = /^(sti|sirketi|sirket|anonim|as)$/;
const TRADE = /^(san|sanayi\w*|tic|ticaret|co)$/;
const JOIN = /^(ve|and|v)$/;
const PLACES = /^(istanbul|ankara|izmir|turkiye|turkey)$/; // too many companies are there

// ── Addresses to try ──────────────────────────────────────────────────────────
const TAILS = { yazilim: ['yazilim', 'software', 'soft'], teknoloj: ['teknoloji', 'tech', 'tek'], bilisim: ['bilisim'], bilgi: ['bt'], muhendis: ['muhendislik'], oyun: ['games'], savunma: ['savunma'], arge: ['arge'], arastirma: ['arge'], saglik: ['saglik'], elektronik: ['elektronik'], danisman: ['danismanlik'], otomasyon: ['otomasyon'], enerji: ['enerji'], biyo: ['bio', 'biotech'], robot: ['robotik'], makin: ['makina'], grup: ['grup', 'group'] };
const MAIN = ['com.tr', 'com'];
const MORE = ['net', 'tr', 'ai', 'io', 'tech', 'co', 'app', 'org', 'dev', 'net.tr', 'info'];
// What a young company puts before or after its name when the name alone is taken.
const EXTRA = { oyun: ['studio', 'studios'], game: ['studio', 'studios'], yapay: ['ai'], yazilim: ['app', 'labs', 'hq'], teknoloj: ['ai', 'labs', 'tr', 'global'], biyo: ['biyoteknoloji', 'pharma', 'med'], medikal: ['medikal', 'medical', 'med'], tasarim: ['tasarim', 'design'], tarim: ['tarim', 'agro'], kimya: ['kimya'], havacilik: ['havacilik', 'aero', 'aviation'], enerji: ['energy'], robot: ['robotics'], muhendis: ['engineering', 'eng'], elektronik: ['electronics'] };
function namesOf(c) {
  const all = words(withoutForm(c.legalName)).filter((w) => !JOIN.test(w));
  return { all, own: all.filter((w) => !KIND.test(w)) };
}
function addresses(c) {
  const { all, own } = namesOf(c);
  if (!own.length) return [];
  const brand = own.slice(0, 3).join('');
  const plain = [...new Set([words(c.name).join(''), brand, all.slice(0, 2).join('')])].filter((l) => l.length >= 3 && l.length <= 40);
  const tails = [...new Set(all.flatMap((w) => Object.keys(TAILS).filter((k) => w.startsWith(k)).flatMap((k) => TAILS[k])))];
  const extra = [...new Set(all.flatMap((w) => Object.keys(EXTRA).filter((k) => w.startsWith(k)).flatMap((k) => EXTRA[k])))].map((t) => brand + t).filter((l) => l.length <= 40);
  const long = [...tails.map((t) => brand + t), ...(own.length > 1 && own[0].length > 4 ? [own[0]] : []), ...(own.length > 1 ? [own.slice(0, 3).join('-')] : [])].filter((l) => l.length <= 40 && !plain.includes(l));
  return [...new Set([...plain.flatMap((l) => MAIN.map((t) => `${l}.${t}`)), ...[...new Set(long)].flatMap((l) => MAIN.map((t) => `${l}.${t}`)), ...plain.slice(0, 2).flatMap((l) => MORE.map((t) => `${l}.${t}`)), ...extra.flatMap((l) => [`${l}.com`, `${l}.com.tr`])])];
}

// ── Whose page is it? ─────────────────────────────────────────────────────────
const pageText = (html) => html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ')
  .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => ({ nbsp: ' ', amp: '&', ccedil: 'ç', Ccedil: 'Ç', ouml: 'ö', Ouml: 'Ö', uuml: 'ü', Uuml: 'Ü' }[e] || (/^#x/i.test(e) ? String.fromCodePoint(Math.min(0x10ffff, parseInt(e.slice(2), 16) || 32)) : /^#/.test(e) ? String.fromCodePoint(Math.min(0x10ffff, Number(e.slice(1)) || 32)) : ' ')));
// "Yaz." for Yazılım, "Teknoloji" for Teknolojileri; the company's own words in full.
const alike = (mine, theirs) => mine === theirs || (KIND.test(mine) && (mine.startsWith(theirs) ? theirs.length > 1 : theirs.startsWith(mine) && mine.length > 4));
function registered(all, page) {
  let best = null;
  for (let i = 0; i < page.length; i++) {
    if (page[i] !== all[0]) continue;
    let at = i, n = 0;
    while (n < all.length && at < page.length) {
      if (JOIN.test(page[at])) { at += 1; continue; }
      if (!alike(all[n], page[at])) break;
      n += 1;
      at += 1;
    }
    // "A.Ş." comes as two letters.
    const rest = page.slice(at, at + 8);
    const as = rest.some((w, k) => w === 'a' && rest[k + 1] === 's');
    const form = as || rest.some((w) => TURKISH.test(w)) ? 3 : rest.some((w) => LEGAL.test(w)) ? 2 : rest.some((w) => TRADE.test(w)) ? 1 : 0;
    if (form && (!best || n > best.n || (n === best.n && form > best.form))) best = { n, form, said: page.slice(i, at + 5).join(' ') };
  }
  return best;
}
const PARK_WORDS = {
  odtu: /odtu|metutech/, bilkent: /cyberpark|bilkent/, ari: /ari teknokent|itu ari|itu teknokent/, ytu: /yildiz tekno|ytu tekno|yildiz teknik/, istanbul: /teknopark istanbul|kurtkoy|pendik/, izmir: /teknopark izmir|iztek|urla/, gosb: /gosb/, erciyes: /erciyes/, ankara: /teknopark ankara|ivedik/,
  entertech: /entertech|avcilar/, hacettepe: /hacettepe|beytepe/, antalya: /antalya teknokent|akdeniz universitesi|antalya/, ulutek: /ulutek|uludag/, mersin: /mersin|technoscope/, 'bilisim-kocaeli': /bilisim vadisi|muallimkoy|gebze/, 'bilisim-izmir': /bilisim vadisi/, 'bilisim-istanbul': /bilisim vadisi/,
  bogazici: /bogazici/, biruni: /biruni/, medeniyet: /medeniyet/, dijital: /dijitalpark/, budotek: /budotek|dudullu/, zaim: /zaim/, 'marmara-uni': /marmara universitesi/, teknopol: /teknopol/, 'itu-1773': /1773/, gazi: /gazi teknopark|gazi universitesi/, gtu: /gtu|gebze teknik/, ege: /ege teknopark|ege universitesi/, bilimpark: /bilimpark/, 'konya-innopark': /innopark/, gaosb: /gaosb|gaziantep osb/,
};
const ANY_PARK = /teknopark|teknokent|technopark|teknoloji gelistirme bolgesi|\btgb\b|bilisim vadisi|cyberpark/;
const HERE = /\bturkiye\b|\bturkey\b|\bistanbul\b|\bankara\b|\bizmir\b/;
const PROVINCES = new Set('adana adiyaman afyonkarahisar agri aksaray amasya ankara antalya ardahan artvin aydin balikesir bartin batman bayburt bilecik bingol bitlis bolu burdur bursa canakkale cankiri corum denizli diyarbakir duzce edirne elazig erzincan erzurum eskisehir gaziantep giresun gumushane hakkari hatay igdir isparta istanbul izmir kahramanmaras karabuk karaman kars kastamonu kayseri kilis kirikkale kirklareli kirsehir kocaeli konya kutahya malatya manisa mardin mersin mugla mus nevsehir nigde ordu osmaniye rize sakarya samsun sanliurfa siirt sinop sirnak sivas tekirdag tokat trabzon tunceli usak van yalova yozgat zonguldak'.split(' '));
// The whole name as it stands in the park's list, one word after the other.
const inFull = (all, page) => page.some((w, i) => w === all[0] && all.every((x, k) => page[i + k] === x));
function whose(c, parks, html, title, host = '') {
  const { all, own } = namesOf(c);
  if (!own.length) return null;
  const text = pageText(html), page = words(text), flat = page.join(' ');
  const inPark = c.parks.some((p) => PARK_WORDS[p] && PARK_WORDS[p].test(flat));
  const town = c.parks.map((p) => fold((parks.get(p) || {}).city)).some((x) => x && !PLACES.test(x) && flat.includes(x));
  const reg = registered(all, page);
  if (reg && (reg.n === all.length || reg.n >= 3) && reg.n >= own.length) {
    // No two firms in the country may carry the same full trade name.
    const strong = (own.join('').length >= 8 && all.length >= 2) || (reg.n === all.length && all.length >= 3);
    const near = inPark || town || ANY_PARK.test(flat);
    // "Positive Design Co Ltd" can be anywhere; "Türk Havacılık ve Uzay Sanayii" also stands on pages about it.
    const here = reg.form === 3 || (reg.form === 2 ? near || HERE.test(flat) : inPark && ANY_PARK.test(flat));
    if (here && (strong || (near && own.join('').length >= 2))) return { by: 'name', said: reg.said.slice(0, 120) };
  }
  const brand = own.join('');
  if (brand.length >= 5 && ANY_PARK.test(flat) && (c.parks.length ? inPark : parksIn(text).length) && words(title).join('').includes(brand)) return { by: 'park', said: words(title).join(' ').slice(0, 120) };
  // Half the country is in the three big cities: there the name has to say more.
  const big = c.parks.map((p) => fold((parks.get(p) || {}).city)).some((x) => PLACES.test(x) && page.includes(x));
  const site = words(host.replace(/^www\./, '').split('.')[0]).join('');
  if (site.startsWith(own[0]) && brand.length >= 5 && (town ? all.length >= 2 : big && all.length >= 3) && inFull(all, page) && new Set(page.filter((w) => PROVINCES.has(w))).size <= 5) return { by: 'town', said: all.join(' ').slice(0, 120) };
  return null;
}

// ── Looking ───────────────────────────────────────────────────────────────────
async function defaultExists(host) {
  for (const h of [host, `www.${host}`]) {
    try { if ((await dns.promises.resolve4(h)).length) return h; } catch (_) { /* not there */ }
  }
  return '';
}
async function open(url, opts) {
  try {
    const { res } = await visit(new URL('/robots.txt', url).href, { ...opts, timeoutMs: 6000 });
    const rules = res.ok && /text\/plain/i.test(res.headers.get('content-type') || 'text/plain') ? await readText(res, 60000) : '';
    if (!rules && res.body && !res.bodyUsed) res.body.cancel().catch(() => {});
    if (!robotsAllow(rules, '/')) return null;
    const page = await visit(url, { ...opts, timeoutMs: 12000 });
    if (!page.res.ok || !/html|^$/i.test(page.res.headers.get('content-type') || '')) { if (page.res.body) page.res.body.cancel().catch(() => {}); return null; }
    return { url: page.url, html: await readText(page.res), rules };
  } catch (_) { return null; }
}
const titleOf = (html) => pageText((/<title[^>]*>([\s\S]{0,300}?)<\/title>/i.exec(html) || [])[1] || '').trim();
async function findSite(c, parks, { exists = defaultExists, opened = open, tries = 9, maybe = [], ...opts } = {}) {
  let left = tries;
  const dead = c.website ? baseDomain(domainOf(c.website)) : '';
  for (const host of addresses(c)) {
    if (host === dead) continue;
    const there = await exists(host);
    if (!there) continue;
    if (left-- <= 0) break;
    const home = await opened(`https://${there}/`, opts) || await opened(`http://${there}/`, opts);
    if (!home) continue;
    const title = titleOf(home.html);
    if (isTaken(`${title} ${home.html.slice(0, 40000)}`)) continue;
    const site = `${new URL(home.url).origin}/`;
    const at = new URL(home.url).hostname;
    if (dead && baseDomain(at) === dead) continue;
    const seen = whose(c, parks, home.html, title, at);
    if (seen) return { url: site, ...seen };
    // Its name is there, but not whose it is: the contact, about or KVKK page says it.
    // A page drawn by a script says nothing at all, so there the usual addresses are asked.
    const { own } = namesOf(c), text = words(pageText(home.html)).join('');
    if (text.length > 200 && !text.includes(own.join(''))) continue;
    const about = pageText((/<meta[^>]+name=["']description["'][^>]*content="([^"]{0,300})/i.exec(home.html) || [])[1] || '').trim();
    if (HERE.test(fold(pageText(home.html))) || /\.tr$/.test(at) || /[ğışİ]/.test(title + about)) maybe.push([site, `${title} — ${about}`.replace(/\s+/g, ' ').replace(/\S+@\S+|\+?\d[\d ()-]{8,}/g, '').slice(0, 170)]);
    for (const next of seatPages(home.html, home.url).slice(0, 3)) {
      if (!robotsAllow(home.rules || '', new URL(next).pathname)) continue;
      const page = await opened(next, opts);
      const said = page && baseDomain(new URL(page.url).hostname) === baseDomain(at) && whose(c, parks, page.html, title, at);
      if (said) return { url: site, ...said };
    }
  }
  return null;
}

// `gone`: is the website the park gives dead? Then it is looked for like a missing one.
async function findSites(data, state, { batch = 1700, concurrency = 50, budgetMs = 30 * 60 * 1000, now = Date.now(), find = findSite, gone = () => false, look = LOOK, log = console.log } = {}) {
  const parks = new Map(data.parks.map((p) => [p.id, p]));
  const age = (c) => (now - Date.parse(state[c.id].at)) / 86400000;
  const todo = data.companies.filter((c) => (!c.website || (!c.websiteFrom && gone(c))) && !c.mergedInto && !c.leftAt && (!state[c.id] || (!state[c.id].url && ((state[c.id].v || 1) < look || age(c) >= AGAIN_DAYS))))
    .sort((a, b) => Number(Boolean(state[a.id])) - Number(Boolean(state[b.id]))).slice(0, batch); // never asked first
  const until = Date.now() + budgetMs;
  const stats = { looked: 0, found: 0 };
  let next = 0;
  async function worker() {
    while (next < todo.length && Date.now() < until) {
      const c = todo[next++];
      const maybe = [];
      const hit = await find(c, parks, { maybe }).catch(() => null);
      state[c.id] = { at: day(now), v: look, ...(hit || {}), ...(hit && c.website ? { was: domainOf(c.website) } : {}), ...(!hit && maybe.length ? { maybe: maybe.slice(0, 3) } : {}) };
      stats.looked++;
      if (hit) stats.found++;
      if (stats.looked % 250 === 0) log(`   ${stats.looked} of ${todo.length} park companies looked up, ${stats.found} websites found`);
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
  stats.left = todo.length - stats.looked;
  return stats;
}

const load = (rootDir = '.') => { try { return JSON.parse(fs.readFileSync(path.join(rootDir, FILE), 'utf8')); } catch (_) { return {}; } };
function save(rootDir, state) {
  const file = path.join(rootDir, FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `{\n${Object.keys(state).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(state[k])}`).join(',\n')}\n}\n`);
}

module.exports = { ASKED, addresses, registered, whose, findSite, findSites, loadParkSites: load, saveParkSites: save };
