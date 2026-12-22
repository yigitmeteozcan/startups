// Small text repairs used by finalize.js. Every function can run on its own
// output without changing it again, and none of them throws anything away: what
// is not a person's name moves to `teamNotes`, an old name to `formerNames`.

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', eacute: 'é', trade: '™', reg: '®', copy: '©', bull: '•', middot: '·', euro: '€', pound: '£', shy: '', zwnj: '' };

function decodeEntities(s) {
  return s.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]{2,8}));/gi, (all, hex, dec, name) => {
    if (name) return NAMED[name.toLowerCase()] ?? all;
    const code = parseInt(hex || dec, hex ? 16 : 10);
    return code > 31 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : ' ';
  });
}

// "GarcÃ­a" -> "García": UTF-8 that was once read as Latin-1.
function fixAccents(s) {
  return s.replace(/[\u00c3-\u00c5\u00e2][\u0080-\u00bf]{1,2}/g, (part) => {
    const text = Buffer.from(part, 'latin1').toString('utf8');
    return text.includes('\ufffd') ? part : text;
  });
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
  return fixAccents(s)
    .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<\/?(p|div|span|b|i|u|em|strong|a|ul|ol|li|h[1-6]|font|small|sup|sub)(\s[^<>]*)?>/gi, '')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/[\u00a0\u2000-\u200a\u202f\u3000]/g, ' ')
    .replace(/[\u200b\u2060\ufeff\u00ad]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ── Company names ─────────────────────────────────────────────────────────────
// "Quo (fka OpenPhone)" -> { name: "Quo", former: ["OpenPhone"] }
// "Swifty (acq. by Revolut)" -> { name: "Swifty", acquired: true, acquirer: "Revolut" }
const FORMER = '(?:formerly(?: known as)?|f\\.?\\/?k\\.?\\/?a\\.?|previously(?: known as)?|prev\\.?|prior|former|fmr\\.?|was|ex(?=[- ]))';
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
function cleanWebsite(value) {
  const s = String(value || '').replace(/[\u200b\u2060\ufeff\u00ad]/g, '').trim();
  if (!s) return '';
  const m = /^https?:\/\/([^/?#]*)/i.exec(s);
  if (!m) return s;
  const host = m[1].replace(/^[^@]*@/, '').replace(/:\d+$/, '');
  if (/\s/.test(host) || !/^[^\s.]+(\.[^\s.]+)+\.?$/.test(host)) return '';
  return s;
}

// ── Founders ──────────────────────────────────────────────────────────────────
const TITLE = '(?:co-?\\s?founders?|founders?(?: (?:and|&) c[a-z]o)?|c[eotpfmbirsd]o|chairman|president|advis[oe]rs?|investors?|team|head of [\\w &]+|director(?: of [\\w &]+)?|vp(?: of)? [\\w &]+)';
const RE_TITLE_FIRST = new RegExp(`^(${TITLE}|ex-[\\w&.]+)\\s*:\\s*(.+)$`, 'i');
const RE_ONLY_TITLE = new RegExp(`^(${TITLE}|school|finally|bios?)\\.?$`, 'i');
const PERSON = "\\p{Lu}[\\p{L}'’.-]*(?:\\s+(?:de|da|di|del|van|von|der|la|le|bin|al|el|\\p{Lu}[\\p{L}'’.-]*)){1,4}";
const RE_PERSON_THEN = new RegExp(`^(${PERSON})\\s*(?::|\\s[-–]\\s)\\s*(.+)$`, 'u');
const RE_PERSON_COMMA_TITLE = new RegExp(`^(${PERSON}),\\s*(${TITLE}\\b.*)$`, 'iu');
const RE_PERSON_PAREN_TITLE = new RegExp(`^(${PERSON})\\s*\\(\\s*(${TITLE}\\b[^)]*)\\)$`, 'iu');
// Lines of a team text that were read as people.
const NOT_A_PERSON = /^https?:|\]?\(?\[?https?:\/\/|^\d|\b(patents?|yrs|years|engineers|funded research|senior member|under 30|semiconductors?|technology|r&d)\b/i;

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
  let name = cleanText(rawName).replace(/^_+|_+(?=:|$)/g, '').replace(/\*\*/g, '').replace(/^\[([^\][]+)\]$/, '$1').replace(/\s+/g, ' ').replace(/\s+\.$/, '').trim();
  let role = String(rawRole || '').trim();
  if (!name) return { name: '', role };
  let m;
  if ((m = RE_TITLE_FIRST.exec(name)) && !NOT_A_PERSON.test(m[2])) {
    name = m[2].trim();
    role = role || m[1].replace(/^co-?\s?founders?$/i, 'Co-founder').replace(/^c[a-z]o$/i, (t) => t.toUpperCase());
  } else if ((m = RE_PERSON_PAREN_TITLE.exec(name)) || (m = RE_PERSON_COMMA_TITLE.exec(name)) || (m = RE_PERSON_THEN.exec(name))) {
    name = m[1].trim();
    role = role || m[2].trim();
  } else if (RE_ONLY_TITLE.test(name) || NOT_A_PERSON.test(name)) {
    return { note: name };
  }
  return { name: nameCase(name), role };
}

module.exports = { cleanText, decodeEntities, readName, cleanWebsite, readFounder, nameCase };
