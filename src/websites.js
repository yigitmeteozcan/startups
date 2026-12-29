// Is each startup's website still there? A daily job (scripts/check-websites.js)
// opens the home pages of a part of the startups, so that everyone gets checked
// about every two weeks, and keeps the answers in data/_state/websites.json:
//
//   "acme.io": { "at": "2026-12-22", "s": "ok", ... }
//
//   s   ok       the page opens
//       moved    it leads to somebody else's domain (often: acquired) -> `to`
//       parked   the domain is for sale, unused or now somebody else's (betting
//                sites pick up many old ones)
//       down     no such domain, or an error on two checks days apart
//       unknown  blocked us, too slow, ... : says nothing, so nothing is shown
//
//   t is the page's title where it names neither the startup nor its domain.
//   a, pr: technopark companies without a line: what their own pages say they make, and
//   the products in the menu. Notes for whoever writes the line; not shown anywhere.
//
// The same page is read for what the company says about itself: its LinkedIn and
// X profiles, a general contact address it links to (info@, hello@, never a
// person's), its own description when ours is missing or cut off, and the country
// it gives as its own (c, cf: see src/place.js; an empty c: looked, not there).
// Where nobody knows the country and the home page doesn't say, one more page is
// opened, the one with the address: contact, imprint or about (q: 1, looked there).
// j, ju, jt, ja, jb: the jobs open on its careers page (src/open-jobs.js).
// For technopark companies: the year it was founded, where it says so (f, 0: it doesn't).
//
// One request for robots.txt and one for the page, per site. Sites that don't
// want visits from programs are left alone.

const fs = require('fs');
const path = require('path');
const dns = require('dns');
const net = require('net');
const { cleanText, awardText } = require('./clean');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const { profile } = require('./sources/yc-pages');
const { placeOf, textOf } = require('./place');
const { parksIn } = require('./park-address');
const { jobsPage, readJobs, sayNone, ownJobs, ownPage } = require('./open-jobs');

const FILE = path.join('data', '_state', 'websites.json');
const UA = 'open-dataset-sync/1.0';
const HEADERS = { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5', 'Accept-Language': 'en;q=0.9,*;q=0.5' };
const MAX_BYTES = 600 * 1024;
const REFRESH_DAYS = 14;
const KEEP_DAYS = 28; // the same answer again: the published day of the check moves on after this
const JOBS_DAYS = 7;
const JOB_LOOK = 1; // careers pages read in an earlier way are asked again
const HIRING_DAYS = 30; // what a careers page said longer ago is not shown
const RETRY_DAYS = 2; // a failing site is looked at again after this
const day = (d) => new Date(d).toISOString().slice(0, 10);

// ── Addresses ─────────────────────────────────────────────────────────────────
// acme.co.uk, app.acme.io -> acme.co.uk, acme.io
function baseDomain(host) {
  const parts = String(host || '').toLowerCase().replace(/\.$/, '').split('.');
  const two = /^(co|com|org|net|gov|edu|ac|or|ne|go|gen|k12)$/.test(parts[parts.length - 2] || '') && (parts[parts.length - 1] || '').length === 2;
  return parts.slice(two ? -3 : -2).join('.');
}
const brand = (host) => baseDomain(host).split('.')[0].replace(/[^\p{L}\p{N}]/gu, '');

// The list of websites is typed in by strangers: only public web addresses.
function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19));
  }
  const v = ip.toLowerCase();
  if (v.startsWith('::ffff:')) return privateIp(v.slice(7));
  return v === '::' || v === '::1' || /^(fc|fd|fe[89ab]|ff)/.test(v);
}
function publicUrl(value) {
  let u;
  try { u = new URL(value); } catch (_) { return null; }
  const host = u.hostname.toLowerCase();
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && !['80', '443'].includes(u.port))) return null;
  if (net.isIP(host.replace(/^\[|\]$/g, '')) || !host.includes('.') || /\.(local|localhost|internal|lan|home|corp|test|invalid|onion)$/.test(host)) return null;
  return u;
}

class SiteError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}
async function defaultLookup(host) {
  return (await dns.promises.lookup(host, { all: true })).map((a) => a.address);
}
const DOWN_CODES = new Set(['ENOTFOUND', 'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH']);

// Follows redirects by hand so every hop is checked, not only the first.
async function visit(start, { fetchFn = fetch, lookup = defaultLookup, timeoutMs = 15000, maxHops = 6 } = {}) {
  let url = publicUrl(start);
  if (!url) throw new SiteError('unknown', 'not a public address');
  const signal = AbortSignal.timeout(timeoutMs);
  for (let hop = 0; hop <= maxHops; hop++) {
    let ips;
    try { ips = await lookup(url.hostname); } catch (err) { throw new SiteError(err.code === 'ENOTFOUND' || err.code === 'ENODATA' ? 'down' : 'unknown', err.code || 'dns'); }
    if (!ips.length || ips.some(privateIp)) throw new SiteError(ips.length ? 'unknown' : 'down', 'no public address');
    let res;
    try {
      res = await fetchFn(url.href, { headers: HEADERS, redirect: 'manual', signal });
    } catch (err) {
      const code = err.name === 'TimeoutError' ? 'timeout' : (err.cause && err.cause.code) || err.code || err.name;
      throw new SiteError(DOWN_CODES.has(code) ? 'down' : 'unknown', code);
    }
    const to = res.status >= 300 && res.status < 400 && res.headers.get('location');
    if (!to) return { res, url: url.href };
    if (res.body) res.body.cancel().catch(() => {});
    let next = null;
    try { next = publicUrl(new URL(to, url.href).href); } catch (_) { /* handled below */ }
    if (!next) throw new SiteError('unknown', 'redirect to nowhere');
    url = next;
  }
  throw new SiteError('unknown', 'too many redirects');
}

async function readText(res, max = MAX_BYTES) {
  if (!res.body) return '';
  const chunks = [];
  let size = 0;
  try {
    for await (const chunk of res.body) {
      chunks.push(chunk);
      size += chunk.length;
      if (size >= max) break;
    }
  } catch (_) { /* cut off: use what came */ }
  const buf = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  const charset = (/charset=["']?([\w-]+)/i.exec(`${res.headers.get('content-type') || ''} ${buf.subarray(0, 2048).toString('latin1')}`) || [])[1] || 'utf-8';
  try { return new TextDecoder(charset).decode(buf); } catch (_) { return buf.toString('utf8'); }
}

// May a program open the home page? Reads the rules for "*" (and for us).
function robotsAllow(text, pathname = '/') {
  const groups = [];
  let group = null;
  for (const raw of String(text || '').split(/\r?\n/)) {
    const m = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(raw);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === 'user-agent') {
      if (!group || group.rules.length) groups.push(group = { agents: [], rules: [] });
      group.agents.push(value.toLowerCase());
    } else if (group) group.rules.push([key === 'allow', value]);
  }
  const mine = groups.filter((g) => g.agents.some((a) => a !== '*' && UA.startsWith(a)));
  const rules = (mine.length ? mine : groups.filter((g) => g.agents.includes('*'))).flatMap((g) => g.rules).filter(([, v]) => v);
  let best = [true, ''];
  for (const [allow, rule] of rules) {
    const re = new RegExp(`^${rule.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$$/, '\u0000').replace(/\$/g, '\\$').replace('\u0000', '$')}`);
    if (re.test(pathname) && (rule.length > best[1].length || (rule.length === best[1].length && allow))) best = [allow, rule];
  }
  return best[0];
}

// ── What a page says ──────────────────────────────────────────────────────────
const PARKING_HOSTS = /(^|\.)(sedo|sedoparking|hugedomains|dan|afternic|bodis|parkingcrew|above|undeveloped|atom|squadhelp|brandbucket|domainmarket|buydomains|namebright|domains\.godaddy|perfectdomain|parklogic|efty|dynadot|spaceship|markmonitor|hostinger|gandi|networksolutions)\.(com|net|io)$/i;
// Measured on startups whose country is known: "Pte. Ltd." says where a startup is
// registered, not where it works (3 of 8), and the phone number on a contact page
// is often a sales partner's or a branch's.
const weakPlace = (r) => (r.cf === 'reg' && r.c === 'Singapore') || Boolean(r.q && r.cf === 'tel');

const PARKED = /domain (name )?(is|may be|might be) (available )?for (sale|purchase)|buy this domain|this domain (is|has been) (parked|registered at)|parked free,? courtesy of|this (web ?page|domain) is parked|inquire about this domain|make an offer on this domain|future home of something quite cool|location\.href\s*=\s*["']\/lander|sedoparking|parkingcrew|domain for sale|domain name has been registered|domain name registration and reservation|currently parked by|domain intercepted by|namebright - coming soon|registered (?:&|&amp;|and) protected by markmonitor|hosted by doteasy|build a free website - network solutions|domain registered at safenames|alan adının premium park sayfası|this domain has expired|türkiye[’']nin (lider domain (&|&amp;) )?hosting markası|turkticaret\.net domain forwarding|domain bulunamadı - dns|<title>\s*domain parked|^\s*domain parked\s*$|domain im kundenauftrag registriert|^cloudflare registrar$/i;
// An old domain that a betting site or a domain seller has picked up since.
const TAKEN_PAGE = /slot gacor|\bcasinos? (?:online|sin (?:registro|licencia|verificaci[oó]n)|en directo)|\bkasyno\b|\bkasyna\b|tragaperras|apuestas deportivas|casas de apuestas|sweepstakes casinos?|online slots for real money|chicken road (?:game|juego)|\b1win\b|bandar toto|\b\w+toto\s*:|\bmahjong\d{2,}|\bkoin\d{2,}|\bacak\d{2}\b|mk体育|体育官方|mesas en directo|aviator shortlist|hacked by |\bbong88\b|\b(?:bom|mdg|egp)88\b|\bsocolive\b|trực tuyến bóng đá|situs game online|\bdaftar [a-z]{2,6}\d{2,3}\b|crypto (?:casino|gambling)|bat[·.]?365|bet365|投注|EXOTOTO|slot online|online[ -]casinos?\b|\bcasinos? (?:apps for|game:|in canada|uk - login)|real money (?:casino|pokies)|no deposit (?:bonus|offers)|pokies online|poker trực tuyến|spy apps\b|소액결제 현금화|slots · fishing|\bSIAP\d\d|\bKOKO\d{3}|situs (slot|judi|toto|togel|resmi)|\btogel\b|nhà cái|nha cai|bahis site|deneme bonusu|xoilac|soi kèo|judi (online|bola)|trực tiếp bóng đá|link vào \S+ mới nhất|taraftarium|selçuksports|canlı bahis|bahis siteleri|casino bonus|sportsbooks accepting|betting (?:sites|tips)|\bgacor\b|\bmaxwin\b|main game online|anti (?:down|rungkad)|\bRTP (?:live|slot)|คาสิโน|สล็อต|บาคาร่า|หวย|แทงบอล|เว็บตรง|伟德|victor ?1946|彩票|体彩|福彩|飞艇|博彩|棋牌|娱乐城|百家乐|\bcasinos? (?:utan|not on)\b|\bnon[ -]gamstop\b|\bwithdrawal casinos?\b|\bcasino offici|казино|марихуан|мефедрон|букмекер|(?:wow|diablo 4|warcraft) (?:guides|and (?:world|diablo))|boost(?:ing)? guides?.{0,60}(?:achievements|leveling)|cryptocurrency analytics.{0,60}informed decisions/i;
// Read one by one: the page is about another subject than the startup (games,
// bets, coins), or the address now leads to an unrelated shop or club.
const TAKEN_SITES = new Set(['sleektext.com', 'omlet.me', 'nightingaleapp.com', 'everybodydancenow.org', 'vocate.me', 'neptuneffs.com', 'gumusdeposu.com', 'decorworld.com.tw', 'lantermancoalition.org', 'uplette.com', 'littleeye.co', 'yacob.com', 'zenneatech.com', 'kyunano.jp', 'moquality.com', 'mentio.ca', 'vetsoncall.pet', 'checkgoodsapp.com', '7sisters.ru', 'zarpra.it.com', 'accesinternet.ca', 'getcorral.com', 'zestcancer.com',
  // Another firm's text or shop: insurance leads, webinars, a buying guide, a coin game.
  'suyana.finance', 'exchangerobotics.com', 'scorebeyond.com', 'orbiton.space', 'resource-fiber.com', 'advancedmems.com',
  // The page belongs to somebody whose only link is a T-shirt shop or a poker room.
  'navut.com', 'brikorobotics.com', 'compilot.ai', 'zipdial.com']);
// The X account of a betting site at the foot of the page gives a new owner away.
const TAKEN_ACCOUNT = /\/(?:vavada|pin_?88|mahjong\d|1win|mostbet)\w*$/i;
// Not clear whose words these are: the address stays, the text is not taken over.
const UNSURE_SITES = new Set(['solarunion.com', 'modewalk.com', 'classowl.com', 'xpfounders.com', 'h2o.solar']);
// Says nothing about the company.
const EMPTY_TEXT = /\{\{|\blorem ipsum\b|\bwebflow template\b|^made with softr\b|^web ?site created using\b|^this site was generated with\b|\bwordpress [\w ]*theme\b|\bbootstrap \d [\w ]*theme\b|^bluehost\b|^(?:https?:\/\/\S+|.{0,60}\bresm[iîİ] web ?sitesi\W*|.{0,40}\blanding page|welcome to (?:the official (?:corporate )?website|our (?:website|site))\b.{0,60}|now onboarding by invitation only|sign ?up (?:for|to) .{0,40}newsletter.*|there is always a chance to win\.?|(?:home|index|untitled|coming soon|just another wordpress site)\W*)$/i;
// A press article or another company's news page, given as the website.
const NEWS_PAGE = /^https?:\/\/(?:newsroom|news|press|blog)\.|\/(?:newsroom|news|press(?:-releases?)?|blog|articles?|20[12]\d)\//i;
const TAKEN_HOST = /togel|socolive|cakhia|nhacai|xoilac|^situs|bahis|casino|xbet|\d{2,}bet|bet\d{2,}|(jun|ee|new|kl)\d{2,}|\d{2,}phut|soikeo|sunwin|\d{3}batman|fortunerabbit|(^|\.)(dropcatch|namebrokers|expireddomains|dan|sedo|afternic|hugedomains)\.com$|^forsale\./i;
// A page on a service everybody uses says nothing about who owns the startup.
const ANYBODY = /^(google|accounts\.google|github|linkedin|messenger|facebook|instagram|wellfound|ycombinator|apps\.apple|play\.google|startengine|storymaps\.arcgis|app\.youform|mysharetribe)\.com$|(^|\.)(my\.canva\.site|imweb\.me|cloudflareaccess\.com|godaddysites\.com|azure-api\.net|vercel\.app|netlify\.app|webflow\.io|framer\.website|pages\.dev|website\.builders)$/i;
// The page a web server shows before anybody has put a site there.
const BLANK = /^(welcome to nginx|apache2? (debian|ubuntu|centos)|domain default page|default (web site )?page|test page for|iis windows|it works!|index of \/|sorry, the website has been stopped|hello world!?$|my blog\b.{0,5}my wordpress blog|nexcess$|under construction - awesome site in the making|welcome — coming soon$|site ready$|web server's default page|default parallels plesk|.{0,60}hosting hesabı oluşturuldu|site is undergoing maintenance|dieser account ist zur zeit nicht erreichbar|your website title$|this site is under development)/i;
const CLOSED = /account (has been )?suspended|this site has been suspended|website (is )?no longer available|this shop is unavailable|site not found|there isn.t a github pages site here|project not found|no such app|domain not claimed|page isn.t (connected|available)|store is unavailable/i;
const CHALLENGE = /just a moment|attention required|checking your browser|verify you are (a )?human|access denied|captcha/i;

const letters = (s) => String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const attr = (tag, name) => { const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag); return m ? m[1] ?? m[2] ?? m[3] : ''; };

function metaDescription(html) {
  let og = '';
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const name = (attr(tag, 'name') || attr(tag, 'property')).toLowerCase();
    if (name === 'description') return cleanText(attr(tag, 'content')).replace(/\s+/g, ' ');
    if (name === 'og:description') og = cleanText(attr(tag, 'content')).replace(/\s+/g, ' ');
  }
  return og;
}

// Pages without a description: what the title says besides the name ("Acme | Robots
// for farms"), and the first real paragraph. Without mail addresses and phone numbers.
const COMPANY_FORM = /(^|\s)(a\.?\s?ş\.?|ltd\.?|şti\.?|inc\.?|llc|gmbh|limited|anonim|şirketi|sanayi|ticaret|san\.|tic\.)(\s|$)/i;
const NOT_ABOUT = /cookie|çerez|kvkk|javascript|browser|tarayıcı|lorem ipsum|subscribe|newsletter|bülten|all rights reserved|tüm hakları|sign ?up|log ?in|giriş yap|sepet|wordpress|template|copyright|©|404|not found|coming soon|yapım aşama|under construction/i;
function headline(html, title, names) {
  const own = (t) => { const x = letters(t); return x.length < 3 || names.some((n) => n.length > 2 && (n.includes(x) || (x.includes(n) && x.length < n.length + 8))); };
  const og = (html.match(/<meta\b[^>]*og:title[^>]*>/i) || [''])[0];
  for (const text of [title, og ? cleanText(attr(og, 'content')) : '']) {
    const rest = String(text || '').split(/\s+[|–—•·:-]\s+|\s*[|•]\s*|:\s+/).map((t) => t.trim()).filter((t) => t && !own(t) && !/^(home|homepage|index|main|welcome|ana ?sayfa|hoş ?geldiniz)$/i.test(t));
    const best = rest.sort((a, b) => b.length - a.length)[0] || '';
    if (best.length >= 20 && best.split(/\s+/).length >= 3 && !COMPANY_FORM.test(best) && !NOT_ABOUT.test(best)) return best.slice(0, 200);
  }
  return '';
}
function firstWords(html) {
  const body = html.replace(/<(script|style|noscript|nav|header|footer|form|select|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  for (const [, inner] of body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = cleanText(inner.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (text.length < 60 || text.split(' ').length < 9 || NOT_ABOUT.test(text) || /@|\+?\d[\d\s()-]{8,}/.test(text)) continue;
    return text.slice(0, 300);
  }
  return '';
}

// A technopark company we have no line for: what its own pages say it makes, for a
// person to read before a line is written (`a`), and the names of its products and
// services in the menu (`pr`). Never a sentence that names people.
const DOES = /geliştir|üret|tasar|sunuyor|sunan|sunmak|sağlıyor|sağlayan|hizmet|yazılım|platform|çözüm|sistem|cihaz|uygulama|ürün|robot|sensör|analiz|test|eğitim|danışman|develop|build|design|manufactur|provid|offer|software|solution|product|system|device|service|engineer|research/iu;
const PEOPLE = /\b(?:prof|dr|doç|öğr\.? ?gör)\b\.?|kurucu|founder|genel müdür|\bceo\b|\bcto\b|yönetim kurulu|sayın|bey |hanım|tarafından kurul|founded by/iu;
const NO_NEWS = /kişisel veri|gizlilik|privacy|personal data|hosting|\bnginx\b|\bapache\b|theme|tema\b|placeholder|i'm a paragraph|click here|buraya tıkla|teklif al|randevu|abone|kariyer|open position|aydınlatma metni/iu;
const plainText = (inner) => cleanText(inner.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
function whatItDoes(html, max = 700) {
  const body = html.replace(/<(script|style|noscript|nav|header|footer|form|select|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  const said = [metaDescription(html), ...[...html.matchAll(/"description"\s*:\s*"((?:[^"\\]|\\.){30,600})"/g)].slice(0, 2).map((m) => { try { return cleanText(JSON.parse(`"${m[1]}"`)); } catch (_) { return ''; } })];
  for (const [, , inner] of body.matchAll(/<(h[1-3]|p|li|dd|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)) said.push(plainText(inner));
  // A page builder writes its text in boxes, not in paragraphs: read only where nothing else speaks.
  if (!said.some((t) => t && t.length >= 18 && DOES.test(t) && !NOT_ABOUT.test(t))) for (const [, inner] of body.matchAll(/<(?:div|span|h[4-6]|td|strong|section)\b[^>]*>((?:[^<]|<(?:br|b|strong|em|i|span)\b[^>]*>|<\/(?:b|strong|em|i|span)>){30,900})<\//gi)) said.push(plainText(inner));
  const out = [];
  let size = 0;
  for (const text of said) for (const line of text.split(/(?<=[.!?])(?<!(?:^|[\s(])(?:[Dd]r|[Pp]rof|[Dd]oç|[Ss]an|[Tt]ic|[Ll]td|[Şş]ti)\.)\s+(?=[\p{Lu}\d“"])/u)) {
    const t = line.trim();
    if (t.length < 18 || t.split(' ').length < 3 || !DOES.test(t) || NOT_ABOUT.test(t) || NO_NEWS.test(t) || PEOPLE.test(t) || /@|\+?\d[\d\s()-]{8,}/.test(t)) continue;
    const short = t.slice(0, 260);
    if (out.some((o) => o.includes(short) || short.includes(o))) continue;
    if (size + short.length > max) return out.join(' / ');
    out.push(short);
    size += short.length;
  }
  return out.join(' / ');
}
const OFFERS = /(?:^|[/_-])(?:urun(?:ler(?:imiz)?)?|products?|cozum(?:ler(?:imiz)?)?|solutions?|hizmet(?:ler(?:imiz)?)?|services?|projects?|projeler(?:imiz)?|oyunlar(?:imiz)?|games?)(?:[/_-]|$)/;
function menuOf(html, home) {
  const out = [];
  let page = '';
  for (const m of html.matchAll(/<a\b[^>]*?\shref\s*=\s*["']([^"'?]+)[^>]*>([\s\S]{0,400}?)<\/a>/gi)) {
    let u;
    try { u = new URL(m[1].replace(/&amp;/g, '&'), home); } catch (_) { continue; }
    if (!/^https?:$/.test(u.protocol) || baseDomain(u.hostname) !== baseDomain(new URL(home).hostname)) continue;
    const where = letterPath(u.pathname);
    if (!OFFERS.test(where)) continue;
    const text = plainText(m[2]);
    if (!page && u.pathname !== new URL(home).pathname) page = u.origin + u.pathname;
    if (text.length < 3 || text.length > 60 || NOT_ABOUT.test(text) || NO_NEWS.test(text) || PEOPLE.test(text) || /^(tüm|all|ürün|urun|product|hizmet|service|çözüm|solution|detay|devam|read|more|incele|learn|view|git|projeler|projects?)/iu.test(text) || out.includes(text)) continue;
    if (out.length < 14) out.push(text);
  }
  return { names: out.join(', ').slice(0, 320), page };
}
const letterPath = (path) => decodeURIComponentSafe(path).toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/\p{M}/gu, '');

// "2014 yılında kurulan ...", "founded in 2014": the year a company gives itself. Not
// "since 2014" (a product, a certificate), and nothing where a page has several.
const YEAR = '(19[5-9]\\d|20[0-4]\\d)';
const FOUNDED = [
  new RegExp(`(?:^|[^\\d])${YEAR}\\s+(?:yılında|yilinda|senesinde|yılının \\S+ ayında)(?=\\s)([^.!?]{0,60}?)\\skurul(?:an|du|muş|mus|duğu)`, 'giu'),
  new RegExp(`(?:^|[^\\d])${YEAR}\\s?['’‘]?\\s?(?:de|da|te|ta)(?=\\s)([^.!?]{0,40}?)\\skurul(?:an|du|muş|mus|duğu)`, 'giu'),
  new RegExp(`kuruluş(?: yılı| tarihi)?\\s*:\\s*(?:[\\d.]{2,6}\\.)?${YEAR}()(?!\\d)`, 'giu'),
  new RegExp(`\\b(?:founded|established) (?:in|on) (?:\\p{L}{3,9} )?${YEAR}()(?!\\d)`, 'giu'),
  new RegExp(`\\b(?:founded|established) (?:in|at) ([^.!?\\d]{3,70}?) in (?:\\p{L}{3,9} )?${YEAR}(?!\\d)`, 'giu'), // "founded in Ankara in 2019"
  new RegExp(`(?:^|[^\\d])${YEAR}\\s+\\p{L}{4,7} ayında ([^.!?\\d]{0,60}?)kurul(?:an|du|muş|mus)`, 'giu'), // "2020 Haziran ayında kurulan"
];
const SOMEBODY = /derneğ|vakf|üniversite|fakülte|n[ıiuü]n\s|\bholding|\bgrub/iu; // another body was founded
const TOGETHER = /(?:collaboration|partnership|cooperation|relationship|joint venture|programme?|işbirliği|iş birliği)[\s,]*$/iu; // "a collaboration established in 2024"
// "2005'te kurulan Acme'nin kurucu ortağı": the firm somebody on the page comes from.
const THEIRS = /^\s[^.!?]{2,50}['’](?:n?[ıiuü]n)\s[^.!?]{0,30}(?:kurucu|ortağ|yönetici|ceo\b)/iu;
function founding(html, now = Date.now()) {
  const text = cleanText(html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
  const years = new Map();
  for (const re of FOUNDED) for (const m of text.matchAll(re)) {
    const [year, between] = /^\d{4}$/.test(m[1]) ? [Number(m[1]), m[2]] : [Number(m[2]), ''];
    if (!SOMEBODY.test(between || '') && !TOGETHER.test(text.slice(Math.max(0, m.index - 40), m.index)) && !THEIRS.test(text.slice(m.index + m[0].length, m.index + m[0].length + 100)) && year <= new Date(now).getUTCFullYear() && !years.has(year)) years.set(year, text.slice(Math.max(0, m.index - 60), m.index + m[0].length + 30));
  }
  if (years.size !== 1) return { year: 0, said: '' };
  const [[year, said]] = years;
  return { year, said };
}
const foundedIn = (html, now) => founding(html, now).year;
// The words the year came from are kept as proof, but never who founded it: every
// name that is not the company's own becomes "…".
const MONTH = /^(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık|january|february|march|april|may|june|july|august|september|october|november|december|founded|established|kurulu\S*|kurul\S*|şirket\S*|firma\S*|vakf\S*|üniversite\S*|holding\S*|teknokent\S*|teknopark\S*)$/iu;
function withoutNames(said, names) {
  return said.replace(/[\p{L}\p{M}'’.&-]+/gu, (w) => (/^\p{Lu}/u.test(w) && !MONTH.test(w) && !names.some((n) => letters(w).length > 1 && (n.includes(letters(w)) || letters(w).includes(n))) ? '…' : w)).replace(/(…[\s,]*)+/g, '… ').trim();
}

const MAILBOX = ['info', 'hello', 'contact', 'hi', 'team', 'contactus', 'office', 'hey', 'enquiries', 'inquiries', 'enquiry', 'general', 'mail', 'founders', 'sales', 'business', 'partnerships', 'bilgi', 'iletisim', 'merhaba', 'ofis', 'satis'];
// A general address of the company, on its own domain. Never a person's.
function mailbox(html, hosts) {
  const own = new Set(hosts.map(baseDomain));
  const found = new Set();
  for (const m of html.matchAll(/href\s*=\s*["']mailto:([^"'?]+)/gi)) {
    let a = m[1];
    try { a = decodeURIComponent(a); } catch (_) { /* as typed */ }
    const [, box, host] = /^\s*([a-z0-9._+-]+)@([a-z0-9.-]+\.[a-z]{2,})\s*$/i.exec(a) || [];
    if (box && own.has(baseDomain(host)) && MAILBOX.includes(box.toLowerCase())) found.add(`${box}@${host}`.toLowerCase());
  }
  return [...found].sort((a, b) => MAILBOX.indexOf(a.split('@')[0]) - MAILBOX.indexOf(b.split('@')[0]))[0] || '';
}

// What a company calls itself, when its portfolio lists it under another name
// ("Lready", life360.com): the words of the page's title that are also its address,
// as the company writes them ("Life360"). Nothing when the page knows our name.
function ownName(html, title, host, called) {
  const meta = new Map();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const k = (attr(tag, 'name') || attr(tag, 'property')).toLowerCase();
    if (/^(og:site_name|application-name|apple-mobile-web-app-title|og:title)$/.test(k) && !meta.has(k)) meta.set(k, cleanText(attr(tag, 'content')));
  }
  const texts = [...['og:site_name', 'application-name', 'apple-mobile-web-app-title'].map((k) => meta.get(k)), title, meta.get('og:title'), metaDescription(html)].filter(Boolean);
  if (texts.some((t) => called.some((n) => letters(t).includes(n)))) return '';
  const address = new Set([letters(brand(host)), plain(brand(host))]);
  for (const text of texts) {
    const words = text.split(/[\s|–—:·•,]+/).filter(Boolean);
    for (let n = 1; n <= 4; n++) for (let i = 0; i + n <= words.length; i++) {
      const said = words.slice(i, i + n).join(' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
      if (address.has(letters(said))) return said.slice(0, 60);
    }
  }
  return '';
}

// The one profile a page links to; two different ones tell us nothing.
function onlyProfile(html, kind) {
  const found = new Map();
  for (const m of html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
    if (!/linkedin\.com|twitter\.com|\bx\.com/i.test(m[1])) continue;
    if (kind === 'twitter' && !/^(https?:)?\/\/(www\.|mobile\.)?(twitter|x)\.com\//i.test(m[1])) continue;
    const p = profile(kind, m[1].replace(/&amp;/g, '&'));
    if (p) found.set(p.toLowerCase(), p);
  }
  return found.size === 1 ? [...found.values()][0] : '';
}

// How we look for a technopark on a site. Sites looked at in an earlier way are asked again.
const SEAT_LOOK = 3; // 3: a park's own street and number count too
// The same for what a company does: a site that said nothing to an earlier way of reading.
const DEEP_LOOK = 2;

// The page of a site that is likely to carry its address, linked from the home page.
const ADDRESS_PAGES = [
  /^(contact|contacts|contact[-_]?us|get[-_]in[-_]touch|kontakt|contacto|contactanos|contato|contatti|nous-contacter|iletisim)$/,
  /^(impressum|imprint|legal[-_]notice|mentions[-_]legales|aviso[-_]legal)$/,
  /^(about|about[-_]?us|company|our[-_](company|story)|who[-_]we[-_]are|hakkimizda|ueber[-_]uns|uber[-_]uns|quienes[-_]somos|nosotros|a[-_]propos|sobre([-_]nos)?|chi[-_]siamo|om[-_]os)$/,
];
function addressPage(html, home, order = [0, 1, 2]) {
  let best = null;
  for (const m of html.matchAll(/<a\b[^>]*?\shref\s*=\s*["']([^"'#?]+)/gi)) {
    let u;
    try { u = new URL(m[1].replace(/&amp;/g, '&'), home); } catch (_) { continue; }
    if (!/^https?:$/.test(u.protocol) || baseDomain(u.hostname) !== baseDomain(new URL(home).hostname)) continue;
    const last = decodeURIComponentSafe(u.pathname).toLowerCase().replace(/\/+$/, '').split('/').pop().replace(/\.(html?|php|aspx?)$/, '');
    const rank = order.findIndex((i) => ADDRESS_PAGES[i].test(last));
    if (rank >= 0 && (!best || rank < best.rank)) best = { rank, url: u.href };
  }
  return best ? best.url : '';
}

// A company that may sit in a technopark: every page of its site that could give the
// address, best first. "/iletisim-2", "/bize-ulasin" and "/kvkk-aydinlatma-metni" count too,
// and a menu drawn by a script shows no links, so then the two usual addresses are tried.
const SEAT_PAGES = [/iletisim|contact|kontakt|ulas[iı]n|bize-?ulas|irtibat/, /hakk[iı](mizda|nda)|about|kurumsal|biz-?kimiz|impressum|imprint/, /kvkk|aydinlatma|gizlilik|kisisel-?veri/];
const SEAT_READS = 4;
function seatPages(html, home, hint = '') {
  const own = baseDomain(new URL(home).hostname), found = SEAT_PAGES.map(() => []);
  for (const m of html.matchAll(/<a\b[^>]*?\shref\s*=\s*["']([^"'#?]+)/gi)) {
    let u;
    try { u = new URL(m[1].replace(/&amp;/g, '&'), home); } catch (_) { continue; }
    if (!/^https?:$/.test(u.protocol) || baseDomain(u.hostname) !== own || /\.(pdf|docx?|jpe?g|png|webp)$/i.test(u.pathname)) continue;
    const last = decodeURIComponentSafe(u.pathname).toLocaleLowerCase('tr').replace(/\/+$/, '').split('/').pop().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
    const rank = SEAT_PAGES.findIndex((re) => re.test(last));
    if (rank >= 0) found[rank].push(u.href);
  }
  const usual = found[0].length ? [] : ['/iletisim', '/contact'].map((p) => new URL(p, home).href);
  const first = found.flatMap((list) => list.slice(0, 1));
  return [...new Set([...(hint ? [hint] : []), ...found[0].slice(0, 2), ...usual, ...first])].filter((u) => u !== home).slice(0, SEAT_READS);
}

// The park in the address a page shows, or in the address it only tells search engines.
function seatOf(html) {
  const seen = parksIn(textOf(html));
  if (seen.length) return seen;
  const told = [];
  for (const [, ld] of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    for (const [, s] of ld.matchAll(/"(?:streetAddress|addressLocality|addressRegion|postalCode)"\s*:\s*("(?:[^"\\]|\\.)*")/g)) { try { told.push(JSON.parse(s)); } catch (_) { /* not an address */ } }
  }
  return told.length ? parksIn(told.join(', ')) : [];
}

// What a careers page says, null when it did not open on the site itself.
async function readCareers(careers, { open = visit, host, ...opts }) {
  try {
    const there = await open(careers, opts);
    if (!there.res.ok || baseDomain(new URL(there.url).hostname) !== baseDomain(host) || !/html|^$/i.test(there.res.headers.get('content-type') || '')) {
      if (there.res.body) there.res.body.cancel().catch(() => {});
      return null;
    }
    const text = await readText(there.res), jobs = readJobs(text, there.url), board = jobsPage(text, there.url, () => false).board;
    return { j: jobs.length, ju: there.url, js: day(Date.now()), ...(jobs.length ? { jt: jobs.slice(0, 6).map((x) => x.t), jl: jobs.slice(0, 40) } : sayNone(text) ? { jn: 1 } : {}), ...(board ? { jb: board } : {}) };
  } catch (_) { return null; }
}

// Looks at one website. `want.description`: also keep the page's description.
// `visit`: another way to open its pages (src/browser-read.js).
async function checkSite(start, { want = {}, visit: open = visit, ...opts } = {}) {
  const from = new URL(start).hostname;
  let rules = '';
  try {
    // Its rules for programs first. No answer means no rules.
    try {
      const { res } = await visit(new URL('/robots.txt', start).href, { ...opts, timeoutMs: 8000 });
      if (res.ok && /text\/plain/i.test(res.headers.get('content-type') || 'text/plain')) {
        rules = await readText(res, 60000);
        if (!robotsAllow(rules, new URL(start).pathname)) return { s: 'unknown', why: 'robots' };
      } else if (res.body) res.body.cancel().catch(() => {});
    } catch (err) {
      if (err.kind === 'down') throw err;
    }
    const { res, url } = await open(start, opts);
    const host = new URL(url).hostname;
    if (PARKING_HOSTS.test(host) && !PARKING_HOSTS.test(from)) { if (res.body) res.body.cancel().catch(() => {}); return { s: 'parked' }; }
    const type = res.headers.get('content-type') || '';
    const html = /html|^$/i.test(type) ? await readText(res) : '';
    const title = cleanText((/<title[^>]*>([\s\S]{0,300}?)<\/title>/i.exec(html) || [])[1]);
    const small = html.length < 40000 ? html : title;
    if ([404, 410, 500, 502, 504, 521, 522, 523, 525, 530].includes(res.status)) return { s: 'down', why: String(res.status) };
    if (!res.ok || CHALLENGE.test(title)) return { s: 'unknown', why: String(res.status) };
    const said = `${title} ${metaDescription(html)}`;
    if (PARKED.test(small) || TAKEN_PAGE.test(said)) return { s: 'parked' };
    if (BLANK.test(title)) return { s: 'down', why: 'blank' };
    if (CLOSED.test(title) || (html.length < 12000 && CLOSED.test(html))) return { s: 'down', why: 'closed' };
    const out = { s: 'ok' };
    // The page names somebody else: kept, to be able to look into it.
    if (title && (want.names || []).length && !want.names.some((n) => letters(said).includes(n))) out.t = title.slice(0, 90);
    if (title && want.called) out.nm = ownName(html, title, host, want.called);
    if (baseDomain(host) !== baseDomain(from)) {
      out.to = host.replace(/^www\./, '');
      if (brand(host) !== brand(from)) out.s = 'moved';
    }
    let place = placeOf(html, host);
    let seat = want.park ? seatOf(html) : [];
    const read = new Set([url]);
    if (!place && want.place && out.s === 'ok' && res.ok) {
      const next = addressPage(html, url);
      out.q = 1;
      if (next) read.add(next);
      if (next && robotsAllow(rules, new URL(next).pathname)) {
        try {
          const page = await open(next, opts);
          const there = new URL(page.url).hostname;
          if (page.res.ok && baseDomain(there) === baseDomain(host) && /html|^$/i.test(page.res.headers.get('content-type') || '')) { const text = await readText(page.res); place = placeOf(text, there); if (want.park && !seat.length) seat = seatOf(text); }
          else if (page.res.body) page.res.body.cancel().catch(() => {});
        } catch (_) { /* then the home page is all we have */ }
      }
    }
    if (place) Object.assign(out, place);
    else if (want.place) out.c = '';
    // Which technopark the address on its own page stands in ('' for none).
    if (want.park && out.s === 'ok') {
      const next = want.park === 'new' ? seatPages(html, url, want.at) : out.q ? [] : [addressPage(html, url)].filter(Boolean);
      for (const one of next) {
        if (seat.length) break;
        if (read.has(one) || !robotsAllow(rules, new URL(one).pathname)) continue;
        read.add(one);
        try {
          const page = await open(one, opts);
          if (page.res.ok && baseDomain(new URL(page.url).hostname) === baseDomain(host) && /html|^$/i.test(page.res.headers.get('content-type') || '')) seat = seatOf(await readText(page.res));
          else if (page.res.body) page.res.body.cancel().catch(() => {});
        } catch (_) { /* then the other pages are all we have */ }
      }
      out.pk = seat.join(' ');
      if (want.park === 'new') out.pv = SEAT_LOOK;
    }
    if (want.founded && out.s === 'ok') {
      const note = ({ year, said: words }) => { out.f = year; if (year) out.fs = withoutNames(words, want.names || []); };
      note(founding(html));
      const about = !out.f && addressPage(html, url, [2]);
      if (about && robotsAllow(rules, new URL(about).pathname)) {
        try {
          const page = await open(about, opts);
          if (page.res.ok && baseDomain(new URL(page.url).hostname) === baseDomain(host) && /html|^$/i.test(page.res.headers.get('content-type') || '')) note(founding(await readText(page.res)));
          else if (page.res.body) page.res.body.cancel().catch(() => {});
        } catch (_) { /* then nothing is known */ }
      }
    }
    if (want.deep && out.s === 'ok') {
      const { names, page: offer } = menuOf(html, url);
      const parts = [whatItDoes(html, 500)];
      // A menu drawn by a script shows no links: then the two usual pages about the company.
      const about = addressPage(html, url, [2]), usual = about || offer || parts[0] ? [] : ['/hakkimizda', '/about'].map((p) => new URL(p, url).href);
      for (const next of [...new Set([about, offer, ...usual].filter((u) => u && u !== url))]) {
        if (!robotsAllow(rules, new URL(next).pathname)) continue;
        try {
          const page = await open(next, opts);
          if (page.res.ok && baseDomain(new URL(page.url).hostname) === baseDomain(host) && /html|^$/i.test(page.res.headers.get('content-type') || '')) parts.push(whatItDoes(await readText(page.res), 500));
          else if (page.res.body) page.res.body.cancel().catch(() => {});
        } catch (_) { /* then the home page is all we have */ }
      }
      out.a = [...new Set(parts.flatMap((p) => p.split(' / ')).filter(Boolean))].join(' / ').slice(0, 1100);
      if (names) out.pr = names;
      if (!out.a) out.av = DEEP_LOOK;
    }
    if (want.jobs && out.s === 'ok') {
      const { page: careers, board } = jobsPage(html, url, (h) => baseDomain(h) === baseDomain(host));
      Object.assign(out, { ja: day(Date.now()), jv: JOB_LOOK });
      if (board) out.jb = board;
      if (careers && careers !== url && robotsAllow(rules, new URL(careers).pathname)) {
        const said = await readCareers(careers, { ...opts, open, host });
        if (said) { if (board) delete said.jb; Object.assign(out, said); } else out.jx = 1; // linked, and did not open today
      }
    }
    // Kept for a site that moved too: it may be the same startup under a new name.
    const li = onlyProfile(html, 'linkedin');
    const x = onlyProfile(html, 'twitter');
    const mail = mailbox(html, [from, host]);
    if (li) out.li = li;
    if (x) out.x = x;
    if (mail) out.mail = mail;
    if (out.s === 'ok') {
      const text = want.description ? metaDescription(html) : '';
      if (text.length >= 20) out.d = text.slice(0, 400);
      else if (want.description) {
        out.h = headline(html, title, want.names || []);
        const p = firstWords(html);
        if (p) out.p = p;
      }
    }
    return out;
  } catch (err) {
    return { s: err.kind || 'unknown', why: String(err.message || '').slice(0, 40) };
  }
}

// An old "http://" address whose server only answers on https: asked there too.
const NO_ANSWER = /^(timeout|UND_ERR_CONNECT_TIMEOUT|UND_ERR_HEADERS_TIMEOUT|ECONNRESET|ECONNREFUSED|UND_ERR_SOCKET)$/;
// For a technopark company, the other address of the same site: "www." where only that
// one is set up or in the certificate, and plain http where the certificate is wrong.
const NO_NAME = /^(ENOTFOUND|ENODATA|ERR_TLS_CERT_ALTNAME_INVALID|no public address)$/;
const BAD_PAPERS = /^(CERT_HAS_EXPIRED|ERR_TLS_CERT_ALTNAME_INVALID|DEPTH_ZERO_SELF_SIGNED_CERT|SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE)$/;
function otherWays(url, why) {
  const u = new URL(url), out = [];
  if (NO_NAME.test(why)) { const w = new URL(url); w.hostname = /^www\./.test(u.hostname) ? u.hostname.slice(4) : `www.${u.hostname}`; if (publicUrl(w.href)) out.push(w.href); }
  if (u.protocol === 'https:' && (BAD_PAPERS.test(why) || NO_ANSWER.test(why))) out.push(url.replace(/^https:/i, 'http:'));
  return out;
}
async function checkEither(url, opts = {}) {
  const deep = opts.want && opts.want.deep;
  const patient = deep || (opts.want && opts.want.park === 'new');
  const all = patient ? { timeoutMs: 30000, ...opts } : opts;
  const first = await checkSite(url, all);
  if (!['unknown', 'down'].includes(first.s)) return first;
  const ways = [...(/^http:/i.test(url) && NO_ANSWER.test(first.why) ? [url.replace(/^http:/i, 'https:')] : []), ...(patient ? otherWays(url, first.why) : [])];
  for (const way of ways) {
    const second = await checkSite(way, all);
    if (['ok', 'moved', 'parked'].includes(second.s)) return second;
  }
  return first;
}

// ── Which sites, and when ─────────────────────────────────────────────────────
const cutOff = (s) => /(\.\.\.|…)$/.test(String(s || '').trim());
// What a US research award is for (src/sources/backers.js) stands in until the
// startup's own site says what the startup does.
const AWARD_TEXT = /^Working on “.+” with a research award from /;
const wantsText = (c) => !c.description || cutOff(c.description) || AWARD_TEXT.test(c.description) || c.description.trim().toLowerCase() === c.name.trim().toLowerCase();

// "Clara (joinansel.com)" and "Ansel Health, Inc." without what isn't the name.
const bare = (name) => letters(String(name).replace(/\s*\(.*?\)|,?\s+(inc|ltd|llc|gmbh|corp|limited|co)\.?$/gi, ''));
// Is a word of the name, or its first letters, in the address? Then it is its own.
function likeAddress(c, domain) {
  const d = letters(brand(domain)), whole = letters(domain), n = bare(c.name);
  const words = String(c.name).split(/[^\p{L}\p{N}]+/u).filter(Boolean), first = letters(words.map((w) => w[0]).join(''));
  return n.length < 3 || d.length < 4 || whole.includes(n) || n.includes(d) || words.some((w) => w.length > 2 && d.includes(letters(w))) || (first.length > 2 && d.includes(first));
}

// Every site once: { domain, url, want }. Hosts many startups share are left out.
function sitesOf(companies) {
  const by = new Map();
  for (const c of companies) {
    const d = domainOf(c.website);
    if (!d || SHARED_HOSTS.has(d) || !publicUrl(c.website)) continue;
    if (!by.has(d)) by.set(d, []);
    by.get(d).push(c);
  }
  const out = [];
  for (const [domain, list] of by) {
    if (new Set(list.map((c) => c.name.toLowerCase())).size > 3) continue;
    const url = list.map((c) => c.website).sort((a, b) => a.length - b.length)[0];
    const names = [...new Set([...list.flatMap((c) => c.name.split(/\s+/).slice(0, 1).concat(c.name).map(letters)), letters(brand(domain))])].filter((n) => n.length > 2);
    out.push({ domain, url, want: { description: list.some(wantsText), place: list.some((c) => !c.country || c.countryVia), names, jobs: true, ...(list.some((c) => c.country === 'Turkey' && !c.atPark) ? { often: true } : {}), ...(list.some((c) => c.atPark) ? { founded: true } : {}), ...(list.some((c) => c.country === 'Turkey') ? { park: list.some((c) => c.atPark && !c.newToParks) ? 'known' : 'new' } : {}), ...(list.some((c) => c.addressAt) ? { at: list.find((c) => c.addressAt).addressAt } : {}), ...(list.some((c) => c.atPark && c.noLine) ? { deep: true } : {}), ...(list.some((c) => c.atPark || c.nameOriginal || likeAddress(c, domain)) ? {} : { called: list.map((c) => bare(c.name)) }) }, list });
  }
  return out;
}

// The same draw every time, but not in the order of the alphabet.
const spread = (s) => [...s].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 1000003, 7);

function pickSites(companies, state, { batch = 1700, now = Date.now(), refreshDays = REFRESH_DAYS } = {}) {
  const age = (d) => (now - Date.parse(state[d].n || state[d].at)) / 86400000;
  const sites = sitesOf(companies);
  // Who hires changes by the week: the Turkish startups are asked every seven days, and so
  // are the technopark companies that have a careers page; the others there once.
const jobless = (s) => {
    const r = state[s.domain], days = r && (now - Date.parse(r.ja)) / 86400000;
    if (!r || r.s !== 'ok' || !(s.want.often || s.want.founded)) return false;
    return r.ja === undefined || (Boolean(r.ju) && r.jv !== JOB_LOOK) || (days >= JOBS_DAYS && Boolean(s.want.often || r.ju));
  };
  const hires = sites.filter(jobless).sort((a, b) => Number(Boolean(b.want.often)) - Number(Boolean(a.want.often)));
  // Startups we know next to nothing about first: their page describes them.
  const never = sites.filter((s) => !state[s.domain]).sort((a, b) => Number(b.want.description) - Number(a.want.description));
  const failing = sites.filter((s) => state[s.domain] && state[s.domain].bad && state[s.domain].s !== 'down' && age(s.domain) >= RETRY_DAYS);
  const old = sites.filter((s) => state[s.domain] && !failing.includes(s) && age(s.domain) >= refreshDays).sort((a, b) => age(b.domain) - age(a.domain));
  // Read before we also looked at titles, or before we also tried https.
  const again = sites.filter((s) => { const r = state[s.domain]; return r && !failing.includes(s) && ((r.s === 'ok' && ((s.want.description && r.d === undefined && r.h === undefined) || (s.want.called && r.nm === undefined))) || (r.s === 'ok' && s.want.founded && (r.f === undefined || (r.f && !r.fs))) || (s.want.park === 'new' && r.pt !== SEAT_LOOK && ((r.s === 'ok' && !r.pk && r.pv !== SEAT_LOOK) || (r.s === 'unknown' && !r.bad))) || (r.s === 'unknown' && r.why === '23') || (s.want.deep && ((r.s === 'ok' && (r.a === undefined || (!r.a && r.av !== DEEP_LOOK))) || (r.s !== 'ok' && !r.tried)))); })
    .sort((a, b) => Number(state[a.domain].why === '23') - Number(state[b.domain].why === '23') || Number(/^https/i.test(a.url)) - Number(/^https/i.test(b.url)));
  // Startups of which nobody says the country, and as a test of what we read a
  // number of those whose country is known.
  const unread = sites.filter((s) => state[s.domain] && ['ok', 'moved'].includes(state[s.domain].s) && state[s.domain].c === undefined && !failing.includes(s) && !old.includes(s));
  const placeless = unread.filter((s) => s.want.place);
  // Looked at before we also opened the page with the address.
  const half = sites.filter((s) => s.want.place && state[s.domain] && state[s.domain].s === 'ok' && state[s.domain].c === '' && !state[s.domain].q && !failing.includes(s) && !old.includes(s));
  const proof = unread.filter((s) => !s.want.place).sort((a, b) => spread(a.domain) - spread(b.domain)).slice(0, placeless.length + half.length ? Math.min(400, Math.ceil(batch / 10)) : 0)
    .map((s) => ({ ...s, want: { ...s.want, place: true } }));
  const proving = new Set(proof.map((s) => s.domain)); // the fuller look at a site is the one to keep
  const fuller = new Map(proof.map((s) => [s.domain, s]));
  return [...new Set([...hires.filter((s) => s.want.often || state[s.domain].ju), ...failing, ...never, ...again.filter((s) => !proving.has(s.domain)), ...proof, ...placeless, ...half, ...hires, ...old].map((s) => fuller.get(s.domain) || s))].slice(0, batch);
}

// The day a job was first seen on the page stays with it.
function firstSeen(jobs, prev, at) {
  const known = new Map(((prev && prev.jl) || []).map((x) => [x.t.toLowerCase(), x.f]));
  return jobs.map((x) => ({ ...x, f: known.get(x.t.toLowerCase()) || x.f || at }));
}

// One failed visit can be bad luck. A site is down after failing twice, at
// least RETRY_DAYS apart; until then the earlier answer stands.
function remember(prev, result, now = Date.now()) {
  const at = day(now);
  if (result.s === 'down') {
    const since = prev && prev.bad ? prev.bad : at;
    const sure = now - Date.parse(since) >= RETRY_DAYS * 86400000;
    return sure ? { at, s: 'down', bad: since, why: result.why, ...(prev && prev.f ? { f: prev.f, fs: prev.fs } : {}) } : { ...(prev || { s: 'unknown' }), at, bad: since, why: result.why };
  }
  if (result.s === 'unknown' && prev && prev.s !== 'unknown') return { ...prev, at, why: result.why }; // blocked today: keep what we knew
  const next = { at, ...result };
  // Links seen before stay when the page shows none today.
  if (result.s === 'ok' && prev) for (const k of ['li', 'x', 'mail', 'd', 'h', 'p', 'nm', 'a', 'pr', 'pk', 'b']) if (!next[k] && prev[k]) next[k] = prev[k];
  if (result.s === 'ok' && prev && prev.f && prev.fs && !next.f) Object.assign(next, { f: prev.f, fs: prev.fs });
  if (result.s === 'ok' && prev && prev.c && !next.c) Object.assign(next, { c: prev.c, cf: prev.cf, ...(prev.q ? { q: 1 } : {}) });
  if (result.s === 'ok' && prev && prev.ju) {
    // The careers page did not open today, or is empty until its script runs (then
    // src/browser-read.js reads it, `jr`): what it said last stays, with its day.
    if (next.jx || (next.j === 0 && !next.jn && prev.jr && prev.j > 0)) for (const k of ['j', 'ju', 'js', 'jt', 'jl', 'jn', 'jr']) { delete next[k]; if (prev[k] !== undefined) next[k] = prev[k]; }
    else if (next.j === 0 && !next.jn && prev.jr) next.jr = prev.jr;
    if (next.jx && !next.js && prev.ja) next.js = prev.ja;
  }
  if (next.jl) next.jl = firstSeen(next.jl, prev, at);
  // Seen again with the same answer: noted here (`n`), without a new day in
  // every file the startup is in. That day is then at most four weeks old.
  if (prev && !prev.bad && prev.s === next.s && prev.to === next.to && now - Date.parse(prev.at) < KEEP_DAYS * 86400000 && prev.at !== at) Object.assign(next, { at: prev.at, n: at });
  return next;
}

async function checkWebsites(companies, state, { batch, concurrency = 40, budgetMs = 40 * 60 * 1000, now = Date.now(), check = checkEither, log = console.log } = {}) {
  const todo = pickSites(companies, state, { batch, now });
  const until = Date.now() + budgetMs;
  const stats = { checked: 0 };
  let next = 0;
  async function worker() {
    while (next < todo.length && Date.now() < until) {
      const site = todo[next++];
      const result = await check(site.url, { want: site.want });
      state[site.domain] = remember(state[site.domain], result, now);
      if (site.want.park === 'new' && result.s !== 'ok') state[site.domain].pt = SEAT_LOOK; // asked patiently once
      if (site.want.deep) state[site.domain].tried = 1; // read in depth once, also when it did not open
      stats.checked++;
      stats[result.s] = (stats[result.s] || 0) + 1;
      if (stats.checked % 1000 === 0) log(`   ${stats.checked} of ${todo.length} sites checked`);
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
  stats.known = Object.keys(state).length;
  stats.left = todo.length - stats.checked;
  return stats;
}

// ── On the dataset ────────────────────────────────────────────────────────────
// Does "linkedin.com/company/acme-robotics" belong to Acme, acme.io? A page can
// also link to the agency that built it, so the names must have something in common.
function belongs(url, c) {
  const slug = letters(decodeURIComponentSafe(url.split('/').pop()));
  if (slug.length < 2) return false;
  // "Daka Mühendislik": linkedin.com/company/daka-otomasyon starts with the same word.
  if (c.core && c.core.length > 2 && letters(decodeURIComponentSafe(url.split('/').pop()).split(/[-_]/)[0]) === c.core) return true;
  return [letters(c.name), letters(brand(domainOf(c.website)))].some((n) => n.length > 1 && (n === slug || (Math.min(n.length, slug.length) >= 4 && (n.includes(slug) || slug.includes(n) || n.slice(0, 5) === slug.slice(0, 5))) || (n.length >= 3 && slug.startsWith(n))));
}
function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch (_) { return s; } }

// getcerta.com -> certa.ai, kiddowear.com -> kiddo.health: the startup's own new
// address, not a buyer's.
const plain = (s) => letters(s).replace(/^(get|try|use|join|hey|my|we|go|the|with|hello|wear|on)(?=.{3})/, '').replace(/(?<=.{3})(hq|app|labs?|tech|technologies|systems|inc|io|ai|co|health|team|official|global)$/, '');
function sameStartup(host, c) {
  const to = plain(brand(host));
  return [c.name, brand(domainOf(c.website))].map(plain).some((n) => n.length > 1 && (n === to || (Math.min(n.length, to.length) >= 4 && (n.includes(to) || to.includes(n) || n.slice(0, 5) === to.slice(0, 5)))));
}

// Where a startup's website opens today, when that is another address of its own
// ("umamimeats.com" -> "umamibioworks.com" says nothing, "lovys.fr" -> "lovys.com"
// does): two portfolios may each know one of the two.
function opensAt(state) {
  return (c) => {
    const r = state[domainOf(c.website)];
    return r && r.to && (r.s === 'ok' || r.s === 'moved') && sameStartup(r.to, c) && !ANYBODY.test(r.to) && !TAKEN_HOST.test(r.to) && !SHARED_HOSTS.has(r.to) ? r.to : '';
  };
}

// Changes `companies` in place. Only blanks are filled; what a portfolio says
// about a startup is never replaced by what we found.
function applyWebsites(companies, state, now = Date.now()) {
  const own = new Map(sitesOf(companies).flatMap((s) => s.list.map((c) => [c, s.domain])));
  const count = { status: 0, linkedin: 0, twitter: 0, description: 0, contact: 0, country: 0 };
  for (const c of companies) {
    // The name again, or the words of the tool that made the website.
    if (c.description && (letters(c.description) === letters(c.name) || EMPTY_TEXT.test(c.description.trim()))) c.description = awardText((c.extra || {}).award);
    for (const k of ['websiteStatus', 'websiteCheckedAt', 'websiteMovedTo', 'contactEmail']) delete c[k];
    if (c.hiringVia) for (const k of ['isHiring', 'openRoles', 'jobsUrl', 'hiringVia', 'openJobs']) delete c[k];
    const r = own.has(c) && state[own.get(c)];
    if (!r || !['ok', 'moved', 'parked', 'down'].includes(r.s)) continue;
    let status = TAKEN_SITES.has(own.get(c)) || TAKEN_SITES.has(r.to) || TAKEN_ACCOUNT.test(r.x || '') || TAKEN_PAGE.test(`${r.t || ''} ${r.d || ''} ${r.p || ''}`) || PARKED.test(r.t || '') || PARKED.test(r.d || '') || ((r.a || '').length < 200 && PARKED.test(r.a || '')) ? 'parked' : BLANK.test(r.t || '') ? 'down' : r.s;
    if (status === 'moved') {
      if (sameStartup(r.to, c)) status = 'ok';
      else if (TAKEN_HOST.test(r.to)) status = 'parked';
      else if (ANYBODY.test(r.to)) continue;
    }
    c.websiteStatus = status;
    // What the new owner of the address says was never about this startup.
    const theirs = c.description && r.d && c.description.slice(0, 60) === r.d.slice(0, 60);
    if (status === 'parked' ? theirs || TAKEN_PAGE.test(c.description || '') : theirs && UNSURE_SITES.has(own.get(c))) c.description = awardText((c.extra || {}).award);
    c.websiteCheckedAt = r.at;
    count.status++;
    if (r.to && status !== 'parked') c.websiteMovedTo = r.to;
    if (status !== 'ok') continue;
    if (!c.country && r.c && !weakPlace(r)) { c.country = r.c; c.countryVia = 'website'; count.country++; }
    c.social = c.social || {};
    // A person's profile in its place moves over.
    const person = /linkedin\.com\/(in|pub)\//i.test(c.social.linkedin || '');
    if (r.li && (!c.social.linkedin || person) && !/linkedin\.com\/(in|pub)\//i.test(r.li) && belongs(r.li, c)) {
      if (person) c.social.person = c.social.linkedin;
      c.social.linkedin = r.li;
      count.linkedin++;
    }
    if (r.x && !c.social.twitter && belongs(r.x, c)) { c.social.twitter = r.x; count.twitter++; }
    if (r.mail) { c.contactEmail = r.mail; count.contact++; }
    // Y Combinator lists the open jobs of its startups itself.
    const open = r.j > 0 && ownPage(r.ju, c.website) && (c.status !== 'acquired' || letters(r.ju).includes(letters(c.name))) ? ownJobs(r.jt, r.ju, `${c.description || ''} ${r.d || ''}`) : [];
    if (open.length && c.source !== 'yc' && c.status !== 'inactive' && c.listed !== false && now - Date.parse(r.js || r.ja) < HIRING_DAYS * 86400000) { Object.assign(c, { isHiring: true, openRoles: r.j - r.jt.length + open.length, openJobs: open, jobsUrl: r.ju, hiringVia: 'website' }); count.hiring = (count.hiring || 0) + 1; }
    if (r.d && letters(r.d) !== letters(c.name) && wantsText(c) && !UNSURE_SITES.has(own.get(c)) && !EMPTY_TEXT.test(r.d.trim()) && !NEWS_PAGE.test(c.website)) {
      const start = letters(String(c.description).replace(/(\.\.\.|…)$/, '')).slice(0, 25);
      // A cut-off text is only completed by the same text in full.
      if (!start || AWARD_TEXT.test(c.description) || start === letters(c.name) || (cutOff(c.description) && letters(r.d).startsWith(start) && r.d.length > c.description.length)) { c.description = r.d; count.description++; }
    }
  }
  return count;
}

function loadWebsites(rootDir = '.') {
  try { return JSON.parse(fs.readFileSync(path.join(rootDir, FILE), 'utf8')); } catch (_) { return {}; }
}
function saveWebsites(rootDir, state) {
  const file = path.join(rootDir, FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `{\n${Object.keys(state).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(state[k])}`).join(',\n')}\n}\n`);
}

const isTaken = (text) => PARKED.test(text) || TAKEN_PAGE.test(text) || CLOSED.test(text.slice(0, 400)) || BLANK.test(text);

module.exports = { UA, readCareers, firstSeen, HIRING_DAYS, sitesOf, whatItDoes, menuOf, otherWays, ownName, seatPages, seatOf, visit, readText, isTaken, foundedIn, withoutNames, MAILBOX, opensAt, addressPage, checkSite, checkEither, headline, firstWords, checkWebsites, applyWebsites, pickSites, remember, robotsAllow, baseDomain, privateIp, publicUrl, metaDescription, mailbox, onlyProfile, belongs, sameStartup, loadWebsites, saveWebsites };
