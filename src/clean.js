// Small text repairs used by finalize.js. Every function can run on its own
// output without changing it again, and none of them throws anything away: what
// is not a person's name moves to `teamNotes`, an old name to `formerNames`.

const { COUNTRY_CODES } = require('./data/countries');

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', eacute: 'é', trade: '™', reg: '®', copy: '©', bull: '•', middot: '·', euro: '€', pound: '£', deg: '°', times: '×', plusmn: '±', micro: 'µ', shy: '', zwnj: '' };
// "&Uuml;niversite", "&ccedil;", "&scaron;": letters with a mark, by their name.
const MARKS = { uml: '\u0308', acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', cedil: '\u0327', caron: '\u030c', ring: '\u030a' };
const letterNamed = (e) => { const m = /^([a-z])(uml|acute|grave|circ|tilde|cedil|caron|ring)$/i.exec(e); const l = m && (m[1] + MARKS[m[2].toLowerCase()]).normalize('NFC'); return l && l.length === 1 ? l : ''; };

function decodeEntities(s) {
  return s.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]{2,8}));/gi, (all, hex, dec, name) => {
    if (name) return NAMED[name.toLowerCase()] ?? (letterNamed(name) || all);
    const code = parseInt(hex || dec, hex ? 16 : 10);
    return code > 31 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : ' ';
  });
}

// "GarcÃ­a" -> "García": UTF-8 that was once read as Latin-1.
function fixAccents(s) {
  return s.replace(/\u00c2[\u0080-\u00bf]|[\u00c3-\u00c5\u00e2][\u0080-\u00bf]{1,2}/g, (part) => {
    const text = Buffer.from(part, 'latin1').toString('utf8');
    return text.includes('\ufffd') ? part : text;
  });
}

// "friendsâ€™" -> "friends’": the same, once read as Windows-1252.
const QUOTES = { '™': '’', '˜': '‘', 'œ': '“', '\u009d': '”', '“': '–', '”': '—', '¦': '…', '¢': '•' };
const fixQuotes = (s) => s.replace(/â€([™˜œ\u009d“”¦¢])/g, (_, c) => QUOTES[c]).replace(/â€/g, '”');

// A description that says nothing ("-", "TBD", "Yes", or only the country), and
// what is left of a longer line at the start (": SecureCharge FLEX", "-) Recycling").
// "NovaResp Technologies Inc." -> "NovaResp Technologies": the kind of company is
// for its papers. A name of one or two letters keeps it ("IB Inc").
const FORM = /(?:\s*,\s*|\s+)(?:co\.?\s*,?\s*ltd|(?:pte|pty|pvt|private)\.?\s*(?:ltd|limited)|ltd|limited|inc|incorporated|l\.?\s?l\.?\s?c|corp|corporation|gmbh|s\.\s?r\.\s?l|s\.\s?l(?:\.\s?u)?|s\.\s?a(?:\.\s?s)?|p\.b\.c|k\.k|b\.v|sociedad limitada)\.?$/i;
const FORM_LOUD = /(?:\s*,\s*|\s+)(?:SLU?|SRL|SAS|PBC|BV)$/;
function withoutForm(name) {
  let s = String(name || '').trim();
  for (;;) {
    const short = s.replace(FORM, '').replace(FORM_LOUD, '').replace(/[\s,]+$/, '');
    if (short === s || short.replace(/[^\p{L}\p{N}]/gu, '').length < 3) return s;
    s = short;
  }
}

function realText(value, name = '') {
  const s = String(value || '').replace(/^(?:[\s:;,|•)\]–—-]|\.(?=\s|$))+/, '').replace(/^\*([^*]{3,60})\*\s*(?:\/\/|[-–:|])\s*/, '');
  const bare = s.replace(/[\s.!]+$/, '');
  if (!/\p{L}{2}/u.test(s) || /^(?:tbd|tba|n\/?a|none|null|undefined|yes|no|test|description|coming soon|stealth)$/i.test(bare)) return '';
  if (COUNTRY_CODES[bare] && bare.toLowerCase() !== String(name).toLowerCase()) return '';
  // Half of it unreadable: another alphabet, lost on the way.
  if ((s.match(/\ufffd/g) || []).length > s.length / 6) return '';
  return calm(s, name);
}

// What a research award says about a startup, until its own website describes it.
const awardText = (a) => (a && a.title && a.agency && a.phase ? `Working on “${a.title}” with a research award from ${a.agency} (${a.phase}, ${a.year}).` : '');

// "TURN STATIC DOCS INTO INSTANT ANSWERS" -> "Turn static docs into instant
// answers". Names, short forms and words with a number stay as they are.
const SHORT = new Map(['AI', 'ML', 'API', 'HR', 'DNA', 'RNA', 'VR', 'AR', 'XR', 'IoT', 'SaaS', 'B2B', 'B2C', 'US', 'USA', 'UK', 'EU', 'ESG', 'CRM', 'ERP', 'LLM', 'GPU', 'EV', 'NFT', 'SME', 'POS', 'UV', 'LED', 'CO2'].map((w) => [w.toUpperCase(), w]));
function calm(s, name) {
  if (/\p{Ll}/u.test(s) || s.length < 15 || (s.match(/\p{Lu}{2,}/gu) || []).length < 3) return s;
  const own = new Map(String(name).split(/\s+/).filter((w) => w.length > 1).map((w) => [w.toUpperCase(), w]));
  return s.replace(/[\p{L}\p{N}]+(?:['’]\p{L}+)?/gu, (w) => SHORT.get(w) || own.get(w) || (/\d/.test(w) ? w : w.toLowerCase()))
    .replace(/(^|[.!?]\s+|\n\s*)(\p{Ll})/gu, (_, before, c) => before + c.toUpperCase());
}

// "R&amp;D&nbsp;<b>tools</b>" -> "R&D tools". Line breaks stay.
function cleanText(value) {
  let s = String(value || '');
  if (!s) return '';
  for (let i = 0; i < 3 && /&(#|[a-z])/i.test(s); i++) {
    const next = decodeEntities(s);
    if (next === s) break;
    s = next;
  }
  return fixQuotes(fixAccents(s))
    .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<\/?(p|div|span|b|i|u|em|strong|a|ul|ol|li|h[1-6]|font|small|sup|sub)(\s[^<>]*)?>/gi, '')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/[\u00a0\u2000-\u200a\u202f\u3000]/g, ' ')
    .replace(/[\u200b\u2060\ufeff\u00ad]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\b(the|and|a|an|to|for|of) \1(?= )/g, '$1') // "for the the machine economy"
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s*To view the company one-page summary,? click here\s*[-:]?\s*https?:\/\/\S+\s*$/i, '')
    .trim();
}

// ── Company names ─────────────────────────────────────────────────────────────
// "Quo (fka OpenPhone)" -> { name: "Quo", former: ["OpenPhone"] }
// "Swifty (acq. by Revolut)" -> { name: "Swifty", acquired: true, acquirer: "Revolut" }
const FORMER = '(?:formerly(?: known as)?|f\\.?\\/?[km]\\.?\\/?a\\.?|p\\.?k\\.?a\\.?|previously(?: known as)?|prev\\.?|prior|former|fmr\\.?|was|ex(?=[-. :]))\\.?';
const RE_FORMER = new RegExp(`^(.+?)\\s*\\(\\s*${FORMER}(?![a-z])\\s*[:\\-]?\\s*([^()]+)\\)$`, 'i');
const RE_FORMER_BARE = /^(.+?)\s+(?:fka|f\/k\/a|f\.k\.a\.?|formerly(?: known as)?)\s+(\S.*)$/i;
const RE_ACQUIRED = /^(.+?)\s*\(\s*(?:acquired|acq(?:\.|[’']d)?)(?![a-z])(?:\s+by)?\s*:?\s*([^()]*)\)$/i;

function readName(value) {
  const full = String(value || '').trim();
  let m = RE_ACQUIRED.exec(full);
  if (m) return { name: m[1].trim(), former: [], acquired: true, acquirer: m[2].trim() };
  m = RE_FORMER.exec(full) || RE_FORMER_BARE.exec(full);
  if (!m) return { name: full, former: [], acquired: false, acquirer: '' };
  const former = m[2].split(/\s*[/,]\s*/).map((s) => s.trim()).filter((s) => s.length > 1 && s.toLowerCase() !== m[1].trim().toLowerCase());
  return { name: m[1].trim(), former, acquired: false, acquirer: '' };
}

// ── Websites ──────────────────────────────────────────────────────────────────
// Typed by hand at the source: "https://#", "https://Still in Stealth mood".
// Also: the address inside a mail filter's link, the first of two addresses, and
// no advertising tags ("?utm_source=…").
const TRACKING = /^(utm_\w+|gclid|fbclid|srsltid|_hs\w+|hsCtaTracking|mc_[ce]id|igshid)$/i;
function cleanWebsite(value) {
  let s = String(value || '').replace(/[\u200b\u2060\ufeff\u00ad]/g, '').trim();
  const inside = /^https?:\/\/urldefense\.(?:com|us)\/v3\/__(https?:\/+[^\s]+?)__;/i.exec(s);
  if (inside) s = inside[1].replace(/^(https?):\/+/i, '$1://');
  s = s.split(/\s+(?=https?:\/\/)/i)[0];
  if (/\?/.test(s)) {
    const [, page, query, hash] = /^([^?#]*)\??([^#]*)(#.*)?$/.exec(s);
    const kept = query.split('&').filter((p) => p && !TRACKING.test(p.split('=')[0]));
    if (kept.length < query.split('&').length) s = page + (kept.length ? `?${kept.join('&')}` : '') + (hash || '');
  }
  if (!s) return '';
  const m = /^https?:\/\/([^/?#]*)/i.exec(s);
  if (!m) return s;
  const host = m[1].replace(/^[^@]*@/, '').replace(/:\d+$/, '');
  if (/\s/.test(host) || !/^[^\s.]+(\.[^\s.]+)+\.?$/.test(host)) return '';
  return s;
}

// A text cut out of a longer one starts in the middle: "To take advantage of
// this opportunity, Solar Materials has developed …" -> "Solar Materials has …".
// Only what stands before the startup's own name (or "we") goes.
const RE_LEAD = /^(?:(?:to|in|at|by|with|within|for|as|thanks to|due to|given|based on|using|through|that is why|this is why|for this reason|therefore|now|today|currently|here|finally|since|after|during|from|unlike|building on|leveraging|drawing on|informed by|focus(?:ed|ing) on)\b[^,;:.]{0,160}|in response),\s+/i;
function intro(text, name) {
  const s = String(text || '');
  const own = String(name || '').toLowerCase();
  const m = RE_LEAD.exec(s) || /^(?:at|in)\s+[^,;:.]{2,40}?\s+(?=we\s)/i.exec(s);
  if (!m || !own) return s;
  const rest = s.slice(m[0].length);
  const low = rest.toLowerCase();
  // What stands in front may say more than the rest.
  if (rest.length < 55 || m[0].length > rest.length * 1.5 || !(low.startsWith(own) || /^(?:we|our company)\s/.test(low))) return s;
  return rest[0].toUpperCase() + rest.slice(1);
}

// Every name a startup goes by: "Luciq (formerly Instabug)" is Luciq and
// Instabug, "Fermyon (dba ShoppinPal)" is also ShoppinPal.
function namesOf(c) {
  const full = String(c.name || '').trim();
  const bare = full.replace(/\s*\((?:f\/?k\/?a|formerly|previously|a\.?k\.?a|d\/?b\/?a|ex-|acq)\b[^)]*\)?.*$/i, '').replace(/\s+(?:-|–)?\s*(?:fka|f\/k\/a|dba|aka)\s+\S.*$/i, '').trim();
  const [, also] = /(?:^|[\s(])(?:a\.?k\.?a\.?|d\/?b\/?a)\s+([^)]+)/i.exec(full) || [];
  return [...new Set([full, bare, (also || '').trim(), ...(c.formerNames || [])])].filter((n) => n && n.length > 1);
}

// ── Founders ──────────────────────────────────────────────────────────────────
const TITLE = '(?:co-?\\s?founders?|founders?(?: (?:and|&) c[a-z]o)?|c[eotpfmbirsd]o|cco|chairman|president|advis[oe]rs?|investors?|team|head of [\\w &]+|director(?: of [\\w &]+)?|vp(?: of)? [\\w &]+)';
const RE_TITLE_FIRST = new RegExp(`^(${TITLE}|ex-[\\w&.]+)\\s*:\\s*(.+)$`, 'i');
const RE_ONLY_TITLE = new RegExp(`^(${TITLE}|school|finally|bios?)\\.?$`, 'i');
const PERSON = "\\p{Lu}[\\p{L}'’.-]*(?:\\s+(?:de|da|di|del|van|von|der|la|le|bin|al|el|\\p{Lu}[\\p{L}'’.-]*)){1,4}";
const RE_PERSON_THEN = new RegExp(`^(${PERSON})\\s*(?::|\\s[-–]\\s)\\s*(.+)$`, 'u');
const RE_PERSON_COMMA_TITLE = new RegExp(`^(${PERSON}),\\s*(${TITLE}\\b.*)$`, 'iu');
const RE_PERSON_PAREN_TITLE = new RegExp(`^(${PERSON})\\s*\\(\\s*(${TITLE}\\b[^)]*)\\)$`, 'iu');
// Lines of a team text that were read as people.
const NOT_A_PERSON = /^https?:|\]?\(?\[?https?:\/\/|^\d|\b(patents?|yrs|years|engineers|funded research|senior member|under 30|semiconductors?|technology|r&d)\b/i;

// Mailbox names, schools, degrees and past jobs from the same kind of text.
const NOT_A_NAME = [
  /\b(?:team|alumni|alumn[ai]|alumnus)\b.*$/i,
  /\bnot needed\b/i,
  /^(?:former|ex)\s/i,
  /^(?:Co-?)?Founder(?: of)?\s+[A-Z]{3,}$/,
  /^(?:co-?)?founder of\s/i,
  /\b(?:universit(?:y|at|ät|é|eit)|college|institute of|school of|medical school)\b/i,
  /^(?:KU Leuven|IIT|MIT|Stanford|Harvard|Cornell|UC Berkeley|UCLA)\b.*\b(?:Belgium|Engineering|MBA|CS|PhD)\b\.?$/i,
  /^(?:ph\.?d\.?|b\.?a\.?|\[?b\.?sc\]?\.?|m\.?sc\.?|mba)\s+(?:in|uc|from|of)\b/i,
  /\bdegree in\b|\]\s+in\s|\bphd founders\b|\bto date$|\badvisory board$/i,
  /^(?:principal |senior |lead |software |systems |infra )*engineer$/i,
  /^technical ceo\.?$/i,
  /\s(?:inc|llc|ltd|gmbh)\.?$|\sIR$/i,
  /\bbackground$|^pioneered\b|^\+\s|^\p{L}+\/\p{L}+$/iu,
  /^(?:(?:MD|MBA|PhD|MSc|JD)[\s,&]*)+$/i,
];
const isNotPerson = (s) => NOT_A_PERSON.test(s) || NOT_A_NAME.some((re) => re.test(s));
// "Co-CEO and Co-Founder Grigori Dzekon", "Himza — Founder", "Atul Sharma- CTO"
const JOB = '(?:co-?ceo|co-?founder|founder|c[eotpfm]o)';
const RE_JOBS_THEN_ANY = new RegExp(`^(${JOB}(?:(?: and | & |, )${JOB})*)\\s+(?=\\S+ \\S)`, 'i');
const RE_DASH_JOB = /^(\p{Lu}[\p{L}'’.]*(?:\s+\p{Lu}[\p{L}'’.]*){0,3})(?:\s+[-–—]\s*|[-–—]\s+)((?:former|ex-|infra|software|co-?founder|founder|engineer|c[eotpfm]o)\b.*)$/iu;
const RE_IS_A = /^(.+?) is an? ([a-z][a-z ]+)$/;
const RE_OPEN_PAREN = /^([^()]+?)\s*\(([^()]+)$/;

// "Kim Yong-jae, David Joo" -> two people. "Owen Phillips, PhD" stays one.
const FULL_NAME = /^(?:\p{Lu}[\p{L}'’.-]*(?:\s+[\p{L}][\p{L}'’.-]*){1,3}|\p{Script=Hangul}{2,4})(?:\s*\([^()]*\))?$/u;
function splitPeople(value) {
  const parts = String(value || '').split(/\s*,\s*|\s+(?:&|and)\s+/).filter(Boolean);
  const people = parts.length > 1 && parts.every((x) => FULL_NAME.test(x) && !isNotPerson(x) && !new RegExp(`\\b${TITLE}\\b`, 'i').test(x.replace(/\([^()]*\)$/, '')));
  return people ? parts : [value];
}

const PARTICLES = new Set(['de', 'da', 'di', 'del', 'dos', 'van', 'von', 'der', 'den', 'la', 'le', 'bin', 'al', 'el', 'y', 'e']);
const capital = (w) => w.replace(/(^|[-'’])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
// "frost li" and "LIU YI SHU" -> "Frost Li", "Liu Yi Shu". Mixed case is left alone.
function nameCase(name) {
  const words = name.split(' ');
  if (words.length < 2 || !words.every((w) => /^\p{L}[\p{L}'’.-]*$/u.test(w))) return name;
  const lower = name === name.toLowerCase() && name !== name.toUpperCase();
  const upper = name === name.toUpperCase() && name !== name.toLowerCase() && words.some((w) => w.length > 3);
  if (!lower && !upper) return name;
  return words.map((w, i) => (i && PARTICLES.has(w.toLowerCase()) ? w.toLowerCase() : capital(w.toLowerCase()))).join(' ');
}

// One founder as listed -> { name, role } or { note } when it isn't a person.
function readFounder(rawName, rawRole = '') {
  let name = cleanText(rawName).replace(/^_+|_+(?=:|$)/g, '').replace(/\*\*/g, '').replace(/^\[([^\][]+)\]$/, '$1').replace(/\s+/g, ' ').replace(/\s+\.$/, '').replace(/[\s,]+$/, '').replace(/^and\s+(?=\p{Lu})/u, '').replace(/(?<=\p{Ll})\s?\d+\p{Ll}?$/u, '').trim();
  let role = String(rawRole || '').trim();
  if (!name) return { name: '', role };
  let m;
  if ((m = RE_TITLE_FIRST.exec(name)) && !isNotPerson(m[2])) {
    name = m[2].trim();
    role = role || m[1].replace(/^co-?\s?founders?$/i, 'Co-founder').replace(/^c[a-z]o$/i, (t) => t.toUpperCase());
  } else if ((m = RE_JOBS_THEN_ANY.exec(name)) && FULL_NAME.test(name.slice(m[0].length)) && !isNotPerson(name.slice(m[0].length))) {
    role = role || m[1];
    name = name.slice(m[0].length);
  } else if ((m = RE_DASH_JOB.exec(name)) || (m = RE_IS_A.exec(name)) || (m = RE_OPEN_PAREN.exec(name))) {
    name = m[1].trim();
    role = role || m[2].trim();
  } else if ((m = RE_PERSON_PAREN_TITLE.exec(name)) || (m = RE_PERSON_COMMA_TITLE.exec(name)) || (m = RE_PERSON_THEN.exec(name))) {
    name = m[1].trim();
    role = role || m[2].trim();
  } else if (RE_ONLY_TITLE.test(name) || isNotPerson(name)) {
    return { note: name };
  }
  return { name: nameCase(name), role };
}

module.exports = { withoutForm, awardText, namesOf, intro, cleanText, realText, decodeEntities, readName, cleanWebsite, readFounder, splitPeople, nameCase };
