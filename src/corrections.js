// What we put right on the records of the portfolios, after their own clean-up.
//
//   data/corrections.json    single facts that are wrong at the source, each with
//                            the reason. A correction only replaces the text it
//                            was made for: when the source repairs its page, the
//                            source counts again.
//   data/translations.json   descriptions a source has only in another language,
//                            the original text -> English. What the source wrote
//                            stays on the record as `descriptionOriginal`.
//   data/names.json          names a source has only in Japanese, Korean or Chinese
//                            letters: how the company itself writes them in Latin
//                            ones (its web address, its English text). The source's
//                            name stays on the record as `nameOriginal`.
//   data/own-names.json      startups a portfolio lists under an old name, the name on
//                            the papers or a typing error ("Lready"), while their own
//                            website and other portfolios say how they are known
//                            ("Life360"). Here too the source's name stays beside it.
//                            The kind of company at the end of a name ("Inc.", "S.L.")
//                            goes the same way, by a rule.
//   data/lines.json         what well-known companies do, where nobody says it (see LINES).
//   data/acquisitions.json   startups whose address now leads to the company that
//                            bought them, which the portfolio doesn't say. Each
//                            one was looked up: buyer, year, and where it says so.
//                            Without a source: the portfolio says it was sold, and
//                            its own text or its address names the buyer.

const { withoutForm } = require('./clean');

const CORRECTIONS = require('./data/corrections.json');
const NAMES = { ...require('./data/names.json'), ...require('./data/own-names.json') };
const TRANSLATIONS = new Map(Object.entries(require('./data/translations.json')).map(([k, v]) => [flat(k), v]));

function flat(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

const OTHER = /[\u3000-\u30ff\u3400-\u9fff\uac00-\ud7af\uff00-\uffef\u0400-\u04ff\u0600-\u06ff\u0e00-\u0e7f]/g;
const share = (s) => (s.match(OTHER) || []).length / Math.max(1, s.replace(/\s/g, '').length);
const isEnglish = (s) => s.length > 14 && /\s/.test(s) && share(s) < 0.05 && !/[\u3040-\u30ff\u3400-\u9fff]{2}/.test(s);

// "Tidal power with a pendulum / 振り子を使った…": the English half.
function englishHalf(text) {
  let left = '', right = '';
  for (const m of text.matchAll(/\s*[/|]\s*|\s+(?=[\u3000-\u30ff\u3400-\u9fff])/g)) {
    const a = text.slice(0, m.index).trim(), b = text.slice(m.index + m[0].length).trim();
    if (isEnglish(a) && share(b) > 0.35) left = a;
    else if (!left && !right && isEnglish(b) && share(a) > 0.35) right = b;
  }
  if (!left && !right) { // one sentence after the other, without a mark between
    const at = text.slice(0, text.search(/[\u3040-\u30ff\u3400-\u9fff]/)).match(/^.*[.!?](?=\s)/);
    if (at && isEnglish(at[0]) && share(text.slice(at[0].length)) > 0.35) left = at[0];
  }
  return (left || right).replace(/(\w) -(\w)/g, '$1-$2');
}

function toEnglish(description) {
  const text = flat(description);
  if (!text) return '';
  return TRANSLATIONS.get(text) || (share(text) > 0.1 ? englishHalf(text) : '');
}

// What a well-known company does, in our own words, where neither its portfolio
// nor its own site says so (data/lines.json). A text of theirs always comes first.
const LINES = new Map(require('./data/lines.json').flatMap((x) => x.ids.map((id) => [id, x.text])));

const BOUGHT = require('./data/acquisitions.json');
const boughtBy = new Map(BOUGHT.flatMap((x) => x.ids.map((id) => [id, x])));

const byId = new Map();
for (const x of CORRECTIONS) { if (!byId.has(x.id)) byId.set(x.id, []); byId.get(x.id).push(x); }

function latinName(c, names = NAMES) {
  const [original, name] = names[c.id] || [];
  const listed = c.nameOriginal && withoutForm(c.nameOriginal) === c.name ? c.nameOriginal : flat(c.name);
  delete c.nameOriginal;
  if (!name || (flat(c.name) !== original && c.name !== name && listed !== original)) { // none, or renamed at the source
    const short = withoutForm(listed);
    if (short !== listed) { c.name = short; c.nameOriginal = listed; }
    return;
  }
  c.name = name;
  c.nameOriginal = original;
  // The same name in two scripts is no former name.
  if (c.formerNames) c.formerNames = c.formerNames.filter((n) => n !== name && flat(n) !== original);
  if (c.formerNames && !c.formerNames.length) delete c.formerNames;
}

// Towns the portfolios misspell, or spell in two ways: one name, so they are found together.
const TOWNS = new Map(Object.entries({
  'San Fransisco': 'San Francisco', Sunnvale: 'Sunnyvale', Okmoes: 'Okemos', Helsinski: 'Helsinki', Tallinna: 'Tallinn', Guijon: 'Gijon', Horshholm: 'Horsholm',
  'Kefar Saba': 'Kfar Saba', 'Kfar Sava': 'Kfar Saba', Herzeliya: 'Herzliya', Misgrav: 'Misgav', 'Tel-Aviv': 'Tel Aviv', Rechovot: 'Rehovot', 'Ramat Gam': 'Ramat Gan',
}));
// A place in capitals (GREAT BARRINGTON, UNITED KINGDOM), but not a short name (USA, NYC).
const LOUD = /^[A-Z][A-Z0-9 -]{2,}$/, SHORT = /^(USA|UAE|NYC|UWI|UBC|MIT|[A-Z]{2,3} [A-Z]{2,3})$/;
// A programme or a region in the place of a sector: it stays on the record as `extra.track`.
const TRACK = /^(Global Overseas Acceleration & Learning \(GOAL\)|Continental Europe \(Amsterdam\/Berlin\))$/;

function correct(companies) {
  for (const c of companies) {
    latinName(c);
    const town = String(c.location || '').split(',')[0];
    if (LOUD.test(town) && !SHORT.test(town)) c.location = town.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) + c.location.slice(town.length);
    if (TOWNS.has(town)) c.location = TOWNS.get(town) + c.location.slice(town.length);
    const track = (c.tags || []).find((t) => TRACK.test(t));
    if (track) { c.tags = c.tags.filter((t) => t !== track); c.extra = { ...c.extra, track }; }
    for (const x of byId.get(c.id) || []) {
      const [social, k] = x.field.split('.'); // "social.linkedin"
      const at = k ? (c[social] = { ...c[social] }) : c, field = k || x.field;
      if (!(x.was ? flat(at[field]).startsWith(x.was) : !at[field])) continue;
      at[field] = x.now;
      if (field === 'country') delete c.countryVia;
      // Some portfolios have only the country as the place: the same mistake twice.
      if (field === 'country' && x.was && flat(c.location).toLowerCase() === x.was.toLowerCase()) c.location = x.now;
    }
    const sale = boughtBy.get(c.id);
    if (sale && (sale.source || c.isExit)) {
      c.isExit = true;
      c.status = 'acquired';
      c.acquirer = c.acquirer || sale.acquirer;
      if (sale.year) c.acquiredYear = sale.year;
      if (sale.source) c.acquiredSource = sale.source;
    }
    if (!flat(c.description) && LINES.has(c.id)) c.description = LINES.get(c.id);
    const english = toEnglish(c.description);
    if (english) { c.descriptionOriginal = c.description; c.description = english; }
  }
  return companies;
}

const isForeign = (text) => share(flat(text)) > 0.1;

module.exports = { correct, latinName, toEnglish, englishHalf, isForeign, CORRECTIONS, BOUGHT, LINES };
