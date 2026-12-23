// European funding rounds from before data/funding.json begins, and exits:
//
//   data/rounds-past.json   every round in the Tech.eu Funding Explorer dated
//                           before START of src/funding.js, one line each
//   data/europe-exits.json  who was bought, merged or went public, and by whom
//
// Both CC BY 4.0, credit: Tech.eu Funding Explorer. The rounds were read once
// (scripts/fetch-past-rounds.js); new exits are added with every sync. The
// raise radar learns from them and the investor cards count them.

const fs = require('fs');
const path = require('path');
const { toRound, country, createClient } = require('./sources/techeu');

const COLUMNS = ['date', 'company', 'companyId', 'country', 'city', 'sectors', 'stage', 'amountEur', 'investors', 'id', 'founded'];
const NOTE = 'European funding rounds before 2024. Source: Tech.eu Funding Explorer, https://funding.tech.eu/, CC BY 4.0. A round is at https://funding.tech.eu/deals/<id>.';
const EXIT_NOTE = 'European exits. Source: Tech.eu Funding Explorer, https://funding.tech.eu/exits, CC BY 4.0.';

const file = (root) => path.join(root, 'data', 'rounds-past.json');
const exitFile = (root) => path.join(root, 'data', 'europe-exits.json');
const lines = (list) => `[\n${list.map((x) => JSON.stringify(x)).join(',\n')}\n]`;

function writePast(root, rounds) {
  const rows = [...rounds].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1)).map((r) => COLUMNS.map((k) => r[k] ?? null));
  fs.writeFileSync(file(root), `{"note":${JSON.stringify(NOTE)},\n"columns":${JSON.stringify(COLUMNS)},\n"rounds":${lines(rows)}}\n`);
  return rows.length;
}

function readPast(root) {
  let d;
  try { d = JSON.parse(fs.readFileSync(file(root), 'utf8')); } catch (_) { return []; }
  return d.rounds.map((row) => {
    const r = Object.fromEntries(d.columns.map((k, i) => [k, row[i]]));
    return { ...r, url: `https://funding.tech.eu/deals/${r.id}` };
  });
}

const TYPE = { mergers: 'merger', merge: 'merger', 'leveraged buyout': 'buyout', 'management buyout': 'buyout', acquihire: 'acquisition' };
// Coins and rounds after an IPO are no exits.
function toExit(x) {
  const c = x.company || {}, type = TYPE[x.type] || x.type || '';
  if (!x.id || !c.id || !/^\d{4}-\d\d-\d\d/.test(x.date || '') || !['acquisition', 'merger', 'buyout', 'ipo'].includes(type)) return null;
  return { id: x.id, date: x.date.slice(0, 10), type, company: String(c.name || '').trim(), companyId: c.id, country: country(c.country), by: type === 'ipo' ? '' : String(x.acquirors || '').trim(), valueEur: x.valueEur > 0 ? Math.round(x.valueEur) : null, url: String(c.pageUrl || '') };
}
function readExits(root) {
  try { return JSON.parse(fs.readFileSync(exitFile(root), 'utf8')).exits; } catch (_) { return []; }
}
function writeExits(root, exits) {
  const list = [...exits].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1));
  fs.writeFileSync(exitFile(root), `{"note":${JSON.stringify(EXIT_NOTE)},\n"exits":${lines(list)}}\n`);
  return list.length;
}

// The newest pages, until a page brings nothing new.
async function syncExits(root, { client = createClient({ maxRequests: 12 }) } = {}) {
  const known = new Map(readExits(root).map((x) => [x.id, x]));
  if (!known.size) return { added: 0, total: 0 };
  let added = 0;
  for await (const page of client.exits()) {
    let fresh = 0;
    for (const x of page.data.map(toExit).filter(Boolean)) { if (!known.has(x.id)) { added++; fresh++; } known.set(x.id, x); }
    if (!fresh) break;
  }
  if (added) writeExits(root, known.values());
  return { added, total: known.size };
}

module.exports = { COLUMNS, readPast, writePast, readExits, writeExits, toExit, syncExits, toRound };
