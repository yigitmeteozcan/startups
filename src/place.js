// The country a startup gives on its own home page. Many accelerators never say
// where their startups are; the startup's own page often does, in one of these:
//
//   ld    its business card for search engines (schema.org address)
//   reg   its registration ("Company number ... registered in England and
//         Wales", "ABN 12 345 678 901", "CNPJ")
//   addr  a postal address ("548 Market St, San Francisco, CA 94104"), or a city
//         and country at the foot of the page ("Toronto, Canada")
//   tel   the country code of the only phone number it links to
//
// Two different countries (offices on two continents, a list of customers) tell
// us nothing, and then nothing is kept.

const { COUNTRIES, COUNTRY_CODES, US_STATES, normalizeCountry } = require('./data/countries');

const BY_CODE = new Map(Object.entries(COUNTRY_CODES).map(([name, code]) => [code, name]));
const STATES = Object.values(US_STATES).filter((s) => s !== 'PR').join('|');
const only = (list) => { const s = new Set(list.filter(Boolean)); return s.size === 1 ? [...s][0] : ''; };

const countryOf = (v) => {
  const s = String((v && typeof v === 'object' ? v.name || v['@id'] : v) || '').trim();
  return /^[A-Za-z]{2}$/.test(s) ? BY_CODE.get(s.toUpperCase()) || normalizeCountry(s) : normalizeCountry(s);
};

// Not the startup's own address: where an event is, a job, a customer who wrote.
const OTHERS = /event|jobposting|person|review|product|offer|article|course|trip|place$/i;
function fromCards(html) {
  const found = [];
  const walk = (o, depth) => {
    if (!o || typeof o !== 'object' || depth > 8) return;
    if (Array.isArray(o)) { for (const x of o.slice(0, 50)) walk(x, depth + 1); return; }
    if (OTHERS.test([].concat(o['@type'] || '').join(' '))) return;
    if (o.addressCountry) found.push(countryOf(o.addressCountry));
    for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object' && k !== 'addressCountry' && !/^(areaServed|review|customer|member|founder|employee|makesOffer|location)/.test(k)) walk(v, depth + 1);
  };
  for (const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { walk(JSON.parse(m[1].trim()), 0); } catch (_) { /* a broken card says nothing */ }
  }
  return found.filter(Boolean);
}

// What a page shows, one line per block.
function textOf(html) {
  return html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template|select)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ', ').replace(/<\/?(?:p|div|li|ul|ol|h\d|section|footer|header|address|td|tr|table|nav|a|article)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#x27;|&#39;|&rsquo;/gi, "'").replace(/&middot;|&bull;/gi, '·')
    .replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n[\s,]*/g, '\n');
}

const REGISTERED = [
  ['United Kingdom', /registered in (?:england|scotland|northern ireland|wales)|registered in the (?:uk|united kingdom)|companies house/i],
  ['Australia', /\b(?:ABN|ACN)[:\s]*\d{2,3}[ ]?\d{3}[ ]?\d{3}\b/],
  ['Brazil', /\bCNPJ[:\s]*\d{2}\.?\d{3}\.?\d{3}\/?\d{4}/],
  ['Mexico', /\bS\.? ?A\.?(?:P\.?I\.?)? de C\.? ?V\b/i],
  ['Germany', /\bHRB ?\d{3,}|\bAmtsgericht\b/],
  ['France', /\b(?:RCS|R\.C\.S\.) [A-Z][a-zé]+|\bSIRE[NT][:\s]*\d{3}/],
  ['Netherlands', /\bKVK(?:[- ]?(?:nr|nummer|number))?\.?[:\s]*\d{8}\b/i],
  ['Denmark', /\bCVR(?:[- .]?(?:nr|no|nummer|number))?\.?[:\s]*(?:DK)?[ ]?\d{2}[ ]?\d{2}[ ]?\d{2}[ ]?\d{2}\b/i],
  ['Sweden', /\borg(?:anisations)?\.?[- ]?(?:nr|nummer|number|no)\.?[:\s]*55\d{4}-\d{4}\b/i],
  ['Italy', /\bP\. ?IVA[:\s]*(?:IT)?\d{11}|\bPartita IVA[:\s]*(?:IT)?\d{11}/i],
  ['India', /\bCIN[:\s]*[UL]\d{5}[A-Z]{2}\d{4}/],
  ['Malaysia', /\bSdn\.? Bhd\b/i],
  ['Singapore', /\bPte\.? Ltd\b/i],
  ['Turkey', /\bMersis\b|\bA\.Ş\.|\bLtd\. ?Şti\b/],
  ['Japan', /〒\d{3}-\d{4}/],
];
const COUNTRY = COUNTRIES.filter((c) => !['Georgia', 'Jersey', 'Jordan', 'Chad'].includes(c)).concat(['USA', 'U.S.A.', 'United States of America', 'UK', 'U.K.', 'England', 'Scotland', 'Türkiye', 'The Netherlands', 'UAE', 'Czech Republic', 'España', 'México', 'Deutschland']).map((c) => c.replace(/\./g, '\\.')).join('|');
const ADDRESS = [
  // Boston, MA 02110. Behind a name with a capital, so that "OR 12345 items" is none.
  [() => 'United States', new RegExp(`[A-Z][A-Za-z.'-]+,? +(?:${STATES})\\.?,? +\\d{5}(?:-\\d{4})?(?!\\d)`, 'g')],
  [() => 'Puerto Rico', /\b(?:PR|Puerto Rico),? +00[679]\d{2}\b/g],
  [() => 'Canada', /\b(?:AB|BC|MB|NB|NL|NS|NT|ON|PE|QC|SK|Ontario|Quebec|Québec|British Columbia|Alberta|Manitoba|Nova Scotia),? +[ABCEGHJ-NPRSTVXY]\d[A-Z][ -]?\d[A-Z]\d\b/g],
  [() => 'United Kingdom', /\b(?:London|Cambridge|Oxford|Manchester|Bristol|Edinburgh|Glasgow|Leeds|Birmingham|Belfast|Cardiff|Sheffield|Nottingham|Liverpool|Newcastle(?: upon Tyne)?|Brighton|Reading|York|Bath)[, \n]+(?:[A-Z][A-Za-z ]+, ?)?[A-Z]{1,2}\d[A-Z\d]? ?\d[ABD-HJLNP-UW-Z]{2}\b/g],
  // Toronto, Canada - on a short line: a sentence that names a country is no address.
  [(m) => normalizeCountry(m[1].replace(/^España$/, 'Spain').replace(/^México$/, 'Mexico').replace(/^Deutschland$/, 'Germany')), new RegExp(`^(?=.{4,140}$)[^\\n]*[\\p{L}\\d.] ?[,·|-] ?(${COUNTRY})\\.?$`, 'gmu')],
];
const PHONE = { 44: 'United Kingdom', 61: 'Australia', 65: 'Singapore', 91: 'India', 49: 'Germany', 33: 'France', 34: 'Spain', 39: 'Italy', 31: 'Netherlands', 46: 'Sweden', 45: 'Denmark', 47: 'Norway', 41: 'Switzerland', 43: 'Austria', 32: 'Belgium', 48: 'Poland', 90: 'Turkey', 81: 'Japan', 82: 'South Korea', 60: 'Malaysia', 62: 'Indonesia', 63: 'Philippines', 66: 'Thailand', 84: 'Vietnam', 52: 'Mexico', 54: 'Argentina', 55: 'Brazil', 56: 'Chile', 57: 'Colombia', 51: 'Peru', 27: 'South Africa', 20: 'Egypt', 64: 'New Zealand', 351: 'Portugal', 353: 'Ireland', 358: 'Finland', 372: 'Estonia', 371: 'Latvia', 370: 'Lithuania', 972: 'Israel', 971: 'United Arab Emirates', 966: 'Saudi Arabia', 852: 'Hong Kong', 886: 'Taiwan', 234: 'Nigeria', 254: 'Kenya', 233: 'Ghana', 1787: 'Puerto Rico', 1939: 'Puerto Rico' };
const PREFIXES = Object.keys(PHONE).sort((a, b) => b.length - a.length);

// An address alone can be the branch office. It only counts when nothing on the
// page speaks for another country: no other country in its short lines, no other
// country's phone number, language or web ending.
const ENDING = { uk: 'United Kingdom', de: 'Germany', fr: 'France', es: 'Spain', it: 'Italy', nl: 'Netherlands', be: 'Belgium', ch: 'Switzerland', at: 'Austria', se: 'Sweden', no: 'Norway', dk: 'Denmark', fi: 'Finland', ee: 'Estonia', lt: 'Lithuania', lv: 'Latvia', pl: 'Poland', cz: 'Czechia', pt: 'Portugal', ie: 'Ireland', gr: 'Greece', tr: 'Turkey', ca: 'Canada', mx: 'Mexico', br: 'Brazil', cl: 'Chile', ar: 'Argentina', pe: 'Peru', au: 'Australia', nz: 'New Zealand', jp: 'Japan', kr: 'South Korea', cn: 'China', sg: 'Singapore', my: 'Malaysia', id: 'Indonesia', vn: 'Vietnam', th: 'Thailand', ph: 'Philippines', in: 'India', pk: 'Pakistan', ae: 'United Arab Emirates', sa: 'Saudi Arabia', eg: 'Egypt', ng: 'Nigeria', ke: 'Kenya', za: 'South Africa', gh: 'Ghana', kz: 'Kazakhstan', uz: 'Uzbekistan', hk: 'Hong Kong', tw: 'Taiwan' };
const ANY_COUNTRY = new RegExp(`(?<![\\p{L}])(${COUNTRY})(?![\\p{L}])`, 'gu');
const SPOKEN = { fr: ['France', 'Canada', 'Belgium', 'Switzerland', 'Luxembourg'], de: ['Germany', 'Austria', 'Switzerland'], es: ['Spain', 'Mexico', 'Argentina', 'Chile', 'Colombia', 'Peru', 'Puerto Rico'], it: ['Italy', 'Switzerland'], ja: ['Japan'], ko: ['South Korea'], pt: ['Portugal', 'Brazil'], tr: ['Turkey'], he: ['Israel'], sv: ['Sweden', 'Finland'], nl: ['Netherlands', 'Belgium'], pl: ['Poland'], da: ['Denmark'], fi: ['Finland'], zh: ['China', 'Taiwan', 'Hong Kong', 'Singapore'] };
function speaksForAnother(c, html, all, host) {
  const end = ENDING[String(host || '').split('.').pop()];
  if (end && end !== c) return true;
  const lang = (/<html[^>]*\slang\s*=\s*["']?([a-z]{2})/i.exec(html) || [])[1];
  if (lang && SPOKEN[lang.toLowerCase()] && !SPOKEN[lang.toLowerCase()].includes(c)) return true;
  const numbers = [...html.matchAll(/(?:tel:|>|\s)\+(\d[\d\s().-]{7,18}\d)/g)].map((m) => m[1].replace(/\D/g, ''));
  for (const n of numbers) { const p = PREFIXES.find((x) => n.startsWith(x)); if (p ? PHONE[p] !== c : n[0] === '1' && !['United States', 'Canada', 'Puerto Rico'].includes(c)) return true; }
  return all.split('\n').some((line) => line.length <= 160 && [...line.matchAll(ANY_COUNTRY)].some((m) => (normalizeCountry(m[1]) || c) !== c));
}

// -> { c: 'Canada', cf: 'addr' }, or null. `host`: the website's address.
function placeOf(html, host = '') {
  const card = fromCards(html);
  if (card.length) { const c = only(card); return c ? { c, cf: 'ld' } : null; }
  const all = textOf(html);
  const foot = all.length > 9000 ? all.slice(-6000) : all;
  const reg = REGISTERED.filter(([, re]) => re.test(foot)).map(([c]) => c);
  const addr = ADDRESS.flatMap(([name, re]) => [...foot.matchAll(re)].map(name)).filter(Boolean);
  if (reg.length || addr.length) {
    const c = only([...reg, ...addr]);
    if (!c || (!reg.length && speaksForAnother(c, html, all, host))) return null;
    return { c, cf: reg.length ? 'reg' : 'addr' };
  }
  const codes = new Set([...html.matchAll(/href\s*=\s*["']tel:([^"']+)/gi)].map((m) => { let t = m[1]; try { t = decodeURIComponent(t); } catch (_) { /* as typed */ } return t.replace(/[^\d+]/g, ''); }).filter((t) => t.startsWith('+')).map((t) => PREFIXES.find((p) => t.slice(1).startsWith(p)) || t.slice(0, 2)));
  const c = codes.size === 1 ? PHONE[[...codes][0]] : '';
  return c ? { c, cf: 'tel' } : null;
}

module.exports = { placeOf, textOf };
