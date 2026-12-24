// Which records are the same startup. Two portfolios often name the same
// website, and then it is easy. The rest is found here: a startup that moved to
// a new address, or one whose portfolio gives no address at all. A shared name
// is never enough (there are five startups called "Circle"); something else has
// to fit as well: a founder, the text, or name, country and what it does.
//
// src/data/twins.json has the pairs a person looked up, under other names.

const { domainOf } = require('./data/unicorns');
const M = require('../docs/match.js');
const LOOKED_UP = require('./data/twins.json');

const plain = (c) => String(c.name || '').normalize('NFKD').toLowerCase()
  .replace(/\s*\(.*?\)|,?\s+(?:inc|ltd|llc|gmbh|corp|limited|co|pte\.? ltd)\.?$/g, '').replace(/[^\p{L}\p{N}]/gu, '');
const person = (f) => String((f && f.name) || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L} ]/gu, ' ').replace(/\s+/g, ' ').trim();
// "Kim" is not enough to know somebody by.
const people = (c) => (c.founders || []).map(person).filter((n) => n.includes(' '));
const page = (c) => { const m = /linkedin\.com\/(company\/[^/?#]+)/i.exec((c.social || {}).linkedin || ''); return m ? m[1].toLowerCase() : ''; };
const text = (c) => String(c.description || '').replace(/\s+/g, ' ').trim().replace(/\.$/, '').toLowerCase();

// Words that say what a startup does; not those every startup uses.
const EMPTY = new Set(`about access across advanced allow allows application applications based become being better build builders building builds business businesses
  capabilities clients community companies company complete connect connects create creates creating customer customers deliver delivers delivering design designed designs develop developed developer developers developing
  develops different digital driven early easily easier easy efficient enable enables enabling engage ensure every everyone experience experiences first founded global growth helping helps high improve improving
  increase industries industry information innovative intelligence intelligent intended large leading learning leverages making manage management market marketplace million mission mobile model models modern needs
  network offer offering offers online operator order organizations other people performance personal personalized platform platforms powered process product products provide provider provides providing quality quickly
  reduce right seamless service services simple single smart software solution solutions startup startups support system systems teams technologies technology their there these through today tools track
  transform turning unique united users using value where which while within without world would artificial machine company's company’s`.split(/\s+/));
const about = (c) => new Set((M.fold(`${c.description || ''} ${c.oneLiner || ''}`).match(/[a-z]{5,}/g) || []).filter((w) => !EMPTY.has(w)).map((w) => w.slice(0, 7)));
// How much two texts have in common: "quantum" says more than "analytics", so a
// word counts for more the fewer startups use it (its information, in bits).
function weigher(companies) {
  const words = new Map();
  const of = (c) => { if (!words.has(c)) words.set(c, about(c)); return words.get(c); };
  const used = new Map();
  for (const c of companies) for (const w of of(c)) used.set(w, (used.get(w) || 0) + 1);
  return (a, b) => {
    const x = of(a);
    const same = [...of(b)].filter((w) => x.has(w));
    return { words: same.length, bits: same.reduce((n, w) => n + Math.log2((companies.length + 1) / (used.get(w) || 1)), 0) };
  };
}
const ENOUGH = 11.5;

const DIFFERENT = new Set(LOOKED_UP.filter((x) => x.different).map((x) => [...x.ids].sort().join(' ')));
const apart = (a, b) => DIFFERENT.has([a.id, b.id].sort().join(' '));

const alike = (a, b) => plain(a) === plain(b);
const host = (c) => { try { return new URL(c.website).hostname.replace(/^www\./, ''); } catch (_) { return ''; } };
const label = (c) => host(c).split('.')[0].replace(/^(?:get|try|use|join|hello|with)-?(?=.{4})|-/g, '');
const agree = (a, b) => !a || !b || a === b;

// How sure: 2 = a fact fits (founder, text), 1 = name, place and trade fit.
function sameStartup(a, b, shared) {
  const theirs = people(b);
  if (people(a).some((n) => theirs.includes(n))) return 2;
  if (text(a).length > 25 && text(a) === text(b)) return 2;
  // One name at one address, also where many have their page (github.com, notion.so).
  if (host(a) && host(a) === host(b) && alike(a, b)) return 2;
  const { words, bits } = shared(a, b);
  // One LinkedIn page under one name, and no other founders: pivots and all.
  if (page(a) && page(a) === page(b) && (words || (alike(a, b) && !(people(a).length && theirs.length)))) return 2;
  if (!agree(a.country, b.country) || plain(a).length < 5) return 0;
  // Two addresses: at least the country has to be known to be the same.
  if (domainOf(a.website) && domainOf(b.website) && (!a.country || a.country !== b.country)) return 0;
  // designlab.com and trydesignlab.com: a long name that is also both addresses needs less.
  if (words && bits >= ENOUGH / 2 && plain(a).length >= 8 && label(a) === plain(a) && label(b) === plain(b)) return 1;
  return words >= 2 && bits >= ENOUGH ? 1 : 0;
}

// groups: lists of records already known to be one startup (same website).
// Returns all groups, with the ones found here added.
function findTwins(companies, groups = []) {
  const up = new Map();
  const root = (c) => { let r = c; while (up.has(r)) r = up.get(r); return r; };
  const join = (a, b) => { const [x, y] = [root(a), root(b)]; if (x !== y) up.set(y, x); };
  for (const g of groups) for (const c of g.slice(1)) join(g[0], c);

  const shared = weigher(companies);
  const byName = new Map();
  for (const c of companies) {
    // Under its old names too: PeopleCQ was NowPay, and still is in 500's list.
    for (const k of new Set([plain(c), ...(c.formerNames || []).map((name) => plain({ name }))])) {
      if (k.length < 2) continue;
      if (!byName.has(k)) byName.set(k, []);
      byName.get(k).push(c);
    }
  }
  for (const list of byName.values()) {
    if (list.length < 2 || list.length > 12) continue;
    const weak = new Map();
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const [a, b] = [list[i], list[j]];
      // Sendwave and Wave, once Sendwave: two in one portfolio are two startups.
      const no = apart(a, b) || (a.source === b.source && !alike(a, b));
      const sure = no ? 0 : sameStartup(a, b, shared);
      if (sure === 2) join(a, b);
      // Two of one portfolio are two startups unless a fact says otherwise.
      else if (sure === 1 && a.source !== b.source && alike(a, b)) for (const [x, y] of [[a, b], [b, a]]) weak.set(x, [...(weak.get(x) || []), y]);
    }
    // It could be either of two startups with this name: then it is neither.
    const one = (c) => new Set(weak.get(c).map(root)).size === 1;
    const pairs = [...weak].flatMap(([c, fits]) => (one(c) ? fits.filter(one).map((o) => [c, o]) : []));
    for (const [a, b] of pairs) join(a, b);
  }

  const byId = new Map(companies.map((c) => [c.id, c]));
  for (const { ids, different } of LOOKED_UP) {
    if (different) continue;
    const found = ids.map((id) => byId.get(id)).filter(Boolean);
    for (const c of found.slice(1)) join(found[0], c);
  }

  const out = new Map();
  for (const c of companies) {
    const r = root(c);
    if (!out.has(r)) out.set(r, []);
    out.get(r).push(c);
  }
  return [...out.values()].filter((g) => g.length > 1);
}

// A startup that took a new name and a new website at once looks like one that
// left its accelerator and one that joined. It is one startup when the accelerator
// names the old name, when the whole team is the same, or the very same text.
// Returns pairs [the record it had, the record it has now].
function renames(companies) {
  const listed = new Map();
  for (const c of companies) {
    if (c.listed === false) continue;
    if (!listed.has(c.source)) listed.set(c.source, []);
    listed.get(c.source).push(c);
  }
  const team = (c) => [...new Set(people(c))].sort();
  const out = [];
  for (const old of companies) {
    if (old.listed !== false) continue;
    const mine = team(old);
    let best = 0, found = [];
    for (const c of listed.get(old.source) || []) {
      if (Boolean(old.year) !== Boolean(c.year) || Math.abs(Number(old.year) - Number(c.year)) > 1) continue;
      const theirs = team(c);
      if (mine.length && theirs.length && !mine.some((n) => theirs.includes(n))) continue;
      let sure = 0;
      if (mine.length > 1 && mine.join() === theirs.join()) sure += 2;
      if (Number(old.year) === Number(c.year) && (c.formerNames || []).some((n) => plain({ name: n }) === plain(old))) sure += 2;
      if (text(old).length > 30 && text(old) === text(c) && old.program === c.program) sure += 2;
      if (sure && Number(old.year) === Number(c.year)) sure += 1;
      if (sure > best) { best = sure; found = [c]; } else if (sure && sure === best) found.push(c);
    }
    if (found.length === 1) out.push([old, found[0]]);
  }
  return out;
}

// What another record of the same startup lent to this one, taken off again:
// before the records are read, so that a loan never turns into a fact.
function withoutLoans(c) {
  if (!c.foundersFrom && !c.foundersVia && !c.statusVia && !c.websiteFrom && !c.websiteVia && !c.countryVia && !c.foundedVia && !c.tagsVia) return c;
  const { foundersFrom, foundersVia, statusVia, websiteFrom, websiteVia, countryVia, foundedVia, tagsVia, ...own } = c;
  if (tagsVia) own.tags = [];
  if (foundedVia) delete own.founded;
  if (foundersFrom || foundersVia) own.founders = [];
  if (statusVia) { delete own.status; delete own.stock; own.isExit = false; }
  if (websiteFrom || websiteVia) own.website = '';
  if (countryVia) { own.country = ''; if (own.extra && own.extra.country) own.extra = { ...own.extra, country: '' }; }
  return own;
}

module.exports = { apart, findTwins, renames, sameStartup, weigher, withoutLoans, plain };
