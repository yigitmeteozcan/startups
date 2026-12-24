#!/usr/bin/env node
// `node scripts/import-form-d.js <folder>...` — whole quarters of Form D filings at
// once, from the "Form D data sets" of the SEC (public domain, one ZIP a quarter:
// sec.gov/data-research/sec-markets-data/form-d-data-sets). Unpack each ZIP into a
// folder of its own. Read are the tables of filings, issuers and offerings, not the
// ones with people. The daily work is done by src/sec.js.

const fs = require('fs');
const path = require('path');
const { readJson, toLines } = require('../src/funding');
const { buildFilings, usdRate, dashed } = require('../src/sec');

const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
const table = (dir, name) => {
  const [head, ...lines] = fs.readFileSync(path.join(dir, name), 'utf8').split(/\r?\n/);
  const keys = head.split('\t');
  return lines.filter(Boolean).map((l) => { const v = l.split('\t'); return Object.fromEntries(keys.map((k, i) => [k, (v[i] || '').trim()])); });
};
const date = (s) => { const m = /^(\d{1,2})-([A-Z]{3})-(\d{4})$/.exec(s.toUpperCase()); return m ? `${m[3]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
const sum = (s) => (/^\d+(?:\.\d+)?$/.test(s) ? Number(s) : null);
const yes = (s) => /^(?:true|1|y|yes)$/i.test(s);

function quarter(dir) {
  const issuers = new Map(table(dir, 'ISSUERS.tsv').filter((r) => yes(r.IS_PRIMARYISSUER_FLAG)).map((r) => [r.ACCESSIONNUMBER, r]));
  const offers = new Map(table(dir, 'OFFERING.tsv').map((r) => [r.ACCESSIONNUMBER, r]));
  const out = [], days = new Set();
  for (const s of table(dir, 'FORMDSUBMISSION.tsv')) {
    const i = issuers.get(s.ACCESSIONNUMBER), o = offers.get(s.ACCESSIONNUMBER);
    const filed = date(s.FILING_DATE);
    if (filed) days.add(filed);
    if (!i || !o || !filed) continue;
    out.push({
      accession: dashed(s.ACCESSIONNUMBER), cik: i.CIK.replace(/^0+/, ''), name: i.ENTITYNAME, city: i.CITY, state: i.STATEORCOUNTRYDESCRIPTION.toUpperCase(), jurisdiction: i.JURISDICTIONOFINC.toUpperCase(),
      entity: i.ENTITYTYPE, founded: Number(i.YEAROFINC_VALUE_ENTERED) || null, old: i.YEAROFINC_TIMESPAN_CHOICE === 'overFiveYears',
      industry: o.INDUSTRYGROUPTYPE, type: s.SUBMISSIONTYPE, test: s.TESTORLIVE === 'TEST', amendment: yes(o.ISAMENDMENT), combination: yes(o.ISBUSINESSCOMBINATIONTRANS),
      firstSale: /^\d{4}-\d{2}-\d{2}/.test(o.SALE_DATE) ? o.SALE_DATE.slice(0, 10) : date(o.SALE_DATE), filed,
      equity: yes(o.ISEQUITYTYPE), debt: yes(o.ISDEBTTYPE), option: yes(o.ISOPTIONTOACQUIRETYPE) || yes(o.ISSECURITYTOBEACQUIREDTYPE),
      about: `${o.DESCRIPTIONOFOTHERTYPE} ${o.SALESAMTCLARIFICATIONOFRESP}`.trim(), offered: sum(o.TOTALOFFERINGAMOUNT), sold: sum(o.TOTALAMOUNTSOLD), investors: Number(o.TOTALNUMBERALREADYINVESTED) || 0, sic: s.SIC_CODE,
    });
  }
  return { forms: out, days: [...days] };
}

function main(dirs) {
  const data = path.join(__dirname, '..', 'data'), read = (f, or) => readJson(path.join(data, f), or);
  const parts = dirs.map(quarter), before = read('filings.json', []);
  const rows = buildFilings({ forms: parts.flatMap((p) => p.forms), companies: read('all.json', []), before, raises: read('raises.json', []), rate: usdRate(read('funding.json', [])) });
  fs.writeFileSync(path.join(data, 'filings.json'), toLines(rows));
  const log = read('filings-log.json', { days: [], opened: {} });
  // Every working day of a quarter that is in counts as read, also a holiday.
  const all = parts.flatMap((p) => p.days).sort();
  const days = new Set(log.days);
  for (let t = Date.parse(all[0]); t <= Date.parse(all[all.length - 1]); t += 86400000) { const d = new Date(t); if (d.getUTCDay() % 6) days.add(d.toISOString().slice(0, 10)); }
  fs.writeFileSync(path.join(data, 'filings-log.json'), `${JSON.stringify({ days: [...days].sort(), opened: log.opened || {} })}\n`);
  console.log(`${parts.reduce((n, p) => n + p.forms.length, 0)} filings read, ${rows.length} rounds of startups (${rows.length - before.length} new), ${rows.filter((r) => r.portfolio).length} of startups in the dataset, ${rows.filter((r) => r.told).length} also in the news`);
}

if (require.main === module) main(process.argv.slice(2));
module.exports = { quarter };
