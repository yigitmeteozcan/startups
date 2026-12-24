// What the website downloads instead of data/all.json (8 MB on the wire).
//
// data/list.json: every startup with what the filters, the search and the lists
// need, one row each, about half the size. docs/d/<n>.json: the same startups in
// full, in 1,024 small files, for the few that somebody looks at (docs/whole.js).
// data/rounds.json: the rounds in Europe as the funding page needs them, from
// data/funding.json and data/raises.json (docs/rounds.js).

const fs = require('fs');
const path = require('path');
const { shardOf, SHARDS, FIELDS } = require('../docs/whole');
const { pack, packForms } = require('../docs/rounds');
const { REGIONS } = require('../docs/match');
const { oneSpelling } = require('./funds');

const empty = (v) => v == null || v === false || v === '' || v === 0 || (Array.isArray(v) && !v.length);

function leanList(companies, rises = new Map()) {
  return {
    fields: FIELDS,
    rows: companies.map((c) => {
      const row = FIELDS.map((k) => {
        const v = k === 'delisted' ? c.listed === false && 1 : k === 'rise' ? rises.get(c.id) : c[k];
        if (empty(v)) return 0;
        if (k === 'founders') return v.filter((f) => f && f.name).map((f) => (f.role || f.active === false ? [f.name, f.role || 0, ...(f.active === false ? [1] : [])] : f.name));
        return v;
      });
      while (row.length && row[row.length - 1] === 0) row.pop();
      return row;
    }),
  };
}

function shardsOf(companies) {
  const out = Array.from({ length: SHARDS }, () => []);
  for (const c of companies) out[shardOf(c.id)].push(c);
  return out;
}

const save = (file, text) => { if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text); };

function writeLean(rootDir, companies, rises) {
  const { fields, rows } = leanList(companies, rises);
  save(path.join(rootDir, 'data', 'list.json'), `{"fields":${JSON.stringify(fields)},"rows":[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]}\n`);
  if (!fs.existsSync(path.join(rootDir, 'docs'))) return; // a dataset written elsewhere, as in the tests
  const dir = path.join(rootDir, 'docs', 'd');
  fs.mkdirSync(dir, { recursive: true });
  shardsOf(companies).forEach((list, n) => save(path.join(dir, `${n}.json`), `[\n${list.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`));
}

// Also the European ones of data/raises.json: the page has every round in one tab.
const EUROPE = new Set(REGIONS.Europe);
const writeRounds = (base, rounds) => {
  const file = path.join(base, 'raises.json');
  const more = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).filter((r) => EUROPE.has(r.country)) : [];
  const all = more.length ? [...rounds, ...more].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)) : rounds;
  const { fields, rows } = pack(oneSpelling(all));
  save(path.join(base, 'rounds.json'), `{"fields":${JSON.stringify(fields)},"rows":[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]}\n`);
};

// The rounds reported to the SEC, a quarter of the size of data/filings.json.
const writeForms = (base, filings) => {
  if (!filings.length) return;
  const { fields, rows } = packForms(filings);
  save(path.join(base, 'us-rounds.json'), `{"fields":${JSON.stringify(fields)},"rows":[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]}\n`);
};

module.exports = { writeForms, leanList, shardsOf, writeLean, writeRounds };
