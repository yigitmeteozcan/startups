// "Would you have backed it?" -> data/game.json: five startups a day, the same
// five for everybody. All the player gets is the year, the field and one line;
// the answer is what became of them.
//
// The pool: startups that joined an accelerator at least five years ago and
// then either got to a $1B+ valuation or the stock market, or closed (only Y
// Combinator says so for each startup). Lines that give it away are left out.
// A day is written once and stays, so nobody gets other questions at night.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { namesOf } = require('./clean');
const { once } = require('../docs/find.js');
const M = require('../docs/match.js');

const DAY = 86400000;
const FIRST_DAY = '2026-12-16'; // number 1
const AHEAD = 21, KEEP = 14; // days
const PER_DAY = 5;
const OLD = 5; // years

const iso = (t) => new Date(t).toISOString().slice(0, 10);
const plain = (s) => M.fold(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const random = (seed) => {
  let i = 0;
  return () => parseInt(crypto.createHash('sha256').update(`${seed}|${i++}`).digest('hex').slice(0, 12), 16) / 2 ** 48;
};

// Success writes itself into a line ("the world's largest…"), and so does the end.
const TELLS = /\b(physical ai|world['’]?s?|worldwide|globally|leading|leader|largest|biggest|first|only|best|top|trusted|millions?|billions?|thousands|nasdaq|nyse|fortune|unicorn|acquired|acquisition|joined|formerly|previously|shut|closed|defunct|sold|was|were|used to|no longer|y combinator|yc|techstars|covid|pandemic|chatgpt|gpt|llms?|generative|agentic|ai[- ](?:agents?|native|powered)|part of|1st)\b|\d{2,}|[#$€£…]|\.\.\./i;

function line(c) {
  const text = String(c.description || '').replace(/\s+/g, ' ').trim().replace(/[.!\s]+$/, '');
  if (text.length < 18 || text.length > 110 || TELLS.test(text) || /[^\x20-\x7e’‘“”–—é]/.test(text)) return '';
  const said = ` ${plain(text)} `;
  for (const n of namesOf(c)) {
    const name = plain(n);
    if (said.replace(/ /g, '').includes(name.replace(/ /g, '')) || name.split(' ').some((w) => w.length > 3 && said.includes(` ${w} `))) return '';
  }
  return /\. [A-Z]/.test(text) ? '' : text; // one sentence
}

function pool(companies, now) {
  const until = new Date(now).getUTCFullYear() - OLD;
  const out = [];
  for (const c of once(companies)) {
    const year = Number(c.year);
    if (!(year >= 2005 && year <= until)) continue;
    const big = c.isUnicorn || c.status === 'public';
    const closed = !big && c.source === 'yc' && c.status === 'inactive' && !c.isExit;
    if ((!big && !closed) || (big && c.status === 'inactive')) continue;
    const text = line(c);
    if (!text) continue;
    const field = M.THEMES.find((t) => t.id !== 'ai' && M.themesOf(c.tags).has(t.id));
    out.push({ id: c.id, name: c.name, year, text, field: field ? field.label : '', country: c.country || '', big, end: c.status === 'public' ? 'listed' : big ? 'unicorn' : 'closed' });
  }
  return out;
}

// How it goes in real life: Y Combinator's startups of those years.
function reality(companies, now) {
  const until = new Date(now).getUTCFullYear() - OLD;
  const list = companies.filter((c) => c.source === 'yc' && c.year >= 2005 && c.year <= until);
  return { from: 2005, to: until, startups: list.length, big: list.filter((c) => c.isUnicorn || c.status === 'public').length, closed: list.filter((c) => c.status === 'inactive' && !c.isUnicorn).length };
}

function buildGame(companies, { before = {}, used = {}, now = Date.now() } = {}) {
  const today = iso(now);
  const all = pool(companies, now);
  const days = {}, last = { ...used };
  const start = iso(Math.max(Date.parse(FIRST_DAY), Date.parse(today) - KEEP * DAY));
  for (let t = Date.parse(start); t <= Date.parse(today) + AHEAD * DAY; t += DAY) {
    const d = iso(t);
    if (before[d]) { days[d] = before[d]; for (const q of before[d]) last[q.id] = d; continue; }
    const rnd = random(d);
    const p = rnd();
    const wins = p < 0.25 ? 1 : p < 0.75 ? 2 : 3;
    // Whoever wasn't asked for longest, then by lot.
    const draw = (big, n) => all.filter((q) => q.big === big).map((q) => ({ q, at: last[q.id] || '', r: rnd() })).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.r - b.r)).slice(0, n).map((x) => x.q);
    const five = [...draw(true, wins), ...draw(false, PER_DAY - wins)].map((q) => ({ q, r: rnd() })).sort((a, b) => a.r - b.r).map((x) => x.q);
    if (five.length < PER_DAY) continue;
    // The first one is also asked on the home page, so it has to say something;
    // as often one that made it as one that didn't.
    const says = (q) => q.text.split(' ').length > 4 && q.text.length <= 62;
    const wish = rnd() < 0.5;
    const first = [(q) => says(q) && !!q.big === wish, says].map((ok) => five.findIndex(ok)).find((i) => i >= 0);
    if (first > 0) five.unshift(...five.splice(first, 1));
    days[d] = five.map(({ big, ...q }) => q);
    for (const q of five) last[q.id] = d;
  }
  return { data: { first: FIRST_DAY, reality: reality(companies, now), days }, used: last };
}

function writeGame(dataDir, companies, now = Date.now()) {
  const file = path.join(dataDir, 'game.json');
  const stateFile = path.join(dataDir, '_state', 'game.json');
  const read = (f, or) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return or; } };
  const { data, used } = buildGame(companies, { before: read(file, {}).days || {}, used: read(stateFile, {}), now });
  const { days, ...head } = data;
  fs.writeFileSync(file, `{${JSON.stringify(head).slice(1, -1)},\n"days":{\n${Object.entries(days).map(([d, q]) => `${JSON.stringify(d)}:${JSON.stringify(q)}`).join(',\n')}\n}}\n`);
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, `${JSON.stringify(Object.fromEntries(Object.entries(used).sort()), null, 0).replace(/","/g, '",\n"')}\n`);
  return data;
}

module.exports = { buildGame, writeGame, pool, line };
