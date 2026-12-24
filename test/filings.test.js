const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const sec = require('../src/sec');
const { readFeed } = require('../src/feeds');
const { readRaise, buildRaises } = require('../src/raises');

const form = (more) => ({ accession: '0001234567-26-000001', cik: '1234567', name: 'SMART BARREL, INC.', city: 'MIAMI', state: 'FLORIDA', jurisdiction: 'DELAWARE', entity: 'Corporation', founded: 2022, industry: 'Other Technology', type: 'D', firstSale: '2026-10-01', filed: '2026-10-09', equity: true, about: '', offered: 8e6, sold: 6.5e6, investors: 12, sic: '', ...more });
const page = (name, more = '') => `<SEC-DOCUMENT>x
ACCESSION NUMBER:		0001234567-26-000001
CONFORMED SUBMISSION TYPE:	D
FILED AS OF DATE:		20261009
<XML><?xml version="1.0"?>
<edgarSubmission><submissionType>D</submissionType><testOrLive>LIVE</testOrLive>
<primaryIssuer><cik>0001234567</cik><entityName>${name}</entityName><issuerAddress><street1>1 Secret St</street1><city>MIAMI</city><stateOrCountry>FL</stateOrCountry><stateOrCountryDescription>FLORIDA</stateOrCountryDescription></issuerAddress><issuerPhoneNumber>555</issuerPhoneNumber><jurisdictionOfInc>DELAWARE</jurisdictionOfInc><entityType>Corporation</entityType><yearOfInc><withinFiveYears>true</withinFiveYears><value>2022</value></yearOfInc></primaryIssuer>
<relatedPersonsList><relatedPersonInfo><relatedPersonName><firstName>Private</firstName><lastName>Person</lastName></relatedPersonName></relatedPersonInfo></relatedPersonsList>
<offeringData><industryGroup><industryGroupType>Other Technology</industryGroupType></industryGroup><typeOfFiling><newOrAmendment><isAmendment>false</isAmendment></newOrAmendment><dateOfFirstSale><value>2026-10-01</value></dateOfFirstSale></typeOfFiling><typesOfSecuritiesOffered><isEquityType>true</isEquityType></typesOfSecuritiesOffered><businessCombinationTransaction><isBusinessCombinationTransaction>false</isBusinessCombinationTransaction></businessCombinationTransaction><offeringSalesAmounts><totalOfferingAmount>8000000</totalOfferingAmount><totalAmountSold>6500000</totalAmountSold></offeringSalesAmounts><investors><totalNumberAlreadyInvested>12</totalNumberAlreadyInvested></investors>${more}</offeringData></edgarSubmission></XML>`;

test('Form D: which filings are startups', () => {
  assert.ok(sec.isStartup(form()));
  for (const no of [
    { type: 'D/A' }, { amendment: true }, { combination: true }, { entity: 'Limited Partnership' }, { industry: 'Pooled Investment Fund' }, { sic: '7372' }, { sold: 1e5 },
    { name: 'Acme Ventures Fund II, Inc.' }, { industry: 'Manufacturing', jurisdiction: 'TEXAS' }, { industry: 'Other', name: 'Gold Creek Mining Corp' }, { firstSale: '2024-01-01' },
  ]) assert.ok(!sec.isStartup(form(no)), JSON.stringify(no));
});

test('Form D: a name in capitals reads like a name, a short word stays', () => {
  assert.deepEqual(['SMART BARREL, INC.', 'xAI Corp.', 'Socket, Inc.', 'IBX MEDICAL INC'].map(sec.nameOf), ['Smart Barrel', 'xAI', 'Socket', 'IBX Medical']);
});

test('Form D: facts of the company, never the people on the form', () => {
  const f = sec.readFiling(page('SMART BARREL, INC.'));
  assert.deepEqual([f.accession, f.filed, f.sold, f.offered, f.investors, f.firstSale, f.founded, f.sic], ['0001234567-26-000001', '2026-10-09', 6.5e6, 8e6, 12, '2026-10-01', 2022, '']);
  const row = sec.toRow(f, { rate: 0.85 });
  assert.deepEqual([row.id, row.company, row.city, row.state, row.country, row.amountUsd, row.offered], ['sec-0001234567-26-000001', 'Smart Barrel', 'Miami', 'Florida', 'United States', 6.5e6, 8e6]);
  assert.equal(row.url, 'https://www.sec.gov/Archives/edgar/data/1234567/000123456726000001/xslFormDX01/primary_doc.xml');
  assert.doesNotMatch(JSON.stringify([f, row]), /Private|Secret|555/);
  assert.equal(sec.readFiling('<html>busy</html>'), null);
});

test('Form D: the list of a day and the newest filings', () => {
  const line = (type, name) => `${type.padEnd(21)}${name.padEnd(62)}2170568     20261222    edgar/data/2170568/0002170568-26-000001.txt`;
  const got = sec.readIndex([line('D', '1860 LLC'), line('D/A', 'Acme, Inc.'), line('D', 'Smart Barrel, Inc.'), line('DEF 14A', 'Big Corp')].join('\n'));
  assert.deepEqual(got.map((x) => [x.name, x.date, x.accession]), [['1860 LLC', '2026-12-22', '0002170568-26-000001'], ['Smart Barrel, Inc.', '2026-12-22', '0002170568-26-000001']]);
  assert.deepEqual(got.map(sec.worthOpening), [false, true]);
  const entry = (t) => `<entry><title>${t}</title><updated>2026-12-23T17:00:00-05:00</updated><id>urn:tag:sec.gov,2008:accession-number=0002172076-26-000001</id></entry>`;
  assert.deepEqual(sec.readLatest(entry('D - Acme, Inc. (0002172076) (Filer)') + entry('D/A - Acme, Inc. (0002172076) (Filer)')).map((x) => [x.name, x.file]), [['Acme, Inc.', 'edgar/data/2172076/0002172076-26-000001.txt']]);
});

test('Form D: without a contact nothing is asked; with one each filing is opened once', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-'));
  fs.mkdirSync(path.join(dir, 'data'));
  const asked = [];
  const get = async (url) => {
    asked.push(url);
    if (/browse-edgar/.test(url)) return { status: 200, body: '<entry><title>D - SMART BARREL, INC. (0001234567) (Filer)</title><updated>2026-10-09T17:00:00-05:00</updated><id>urn:tag:sec.gov,2008:accession-number=0001234567-26-000001</id></entry>' };
    if (/\.txt$/.test(url)) return { status: 200, body: page('SMART BARREL, INC.') };
    return { status: 404, body: '' };
  };
  const now = new Date('2026-10-09T20:00:00Z'), quiet = { log: () => {}, now, get, pause: 0 };
  const none = await sec.syncFilings(dir, [], { ...quiet, contact: '' });
  assert.deepEqual([none.length, asked.length], [0, 0]);
  const rows = await sec.syncFilings(dir, [{ id: 'yc-smart-barrel', name: 'Smart Barrel', source: 'yc', city: 'Miami', country: 'United States', website: 'https://smartbarrel.test', year: 2022 }], { ...quiet, contact: 'x' });
  assert.deepEqual(rows.map((r) => [r.company, r.portfolio]), [['Smart Barrel', ['yc-smart-barrel']]]);
  const n = asked.filter((u) => /\.txt$/.test(u)).length;
  await sec.syncFilings(dir, [], { ...quiet, contact: 'x' });
  assert.deepEqual([n, asked.filter((u) => /\.txt$/.test(u)).length], [1, 1]);
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'data', 'filings-log.json'), 'utf8'), /Private|Secret/);
  fs.rmSync(dir, { recursive: true });
});

test('us-rounds.json: a filing comes back with its address', () => {
  const Rounds = require('../docs/rounds');
  const row = { ...sec.toRow(sec.readFiling(page('Acme, Inc.'))), told: 'https://techcrunch.com/x' };
  const [back] = Rounds.openForms(JSON.parse(JSON.stringify(Rounds.packForms([row]))));
  for (const k of ['date', 'company', 'city', 'state', 'country', 'amountUsd', 'offered', 'investorCount', 'url']) assert.deepEqual(back[k], row[k], k);
  assert.ok(back.told && back.filing);
});

test('the file itself: no person, no fund, nothing twice', () => {
  const rows = require('../data/filings.json');
  assert.ok(rows.length > 3000);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  assert.ok(rows.every((r) => !r.investors.length && r.amountUsd >= 250000 && r.date >= '2025-10-01' && !/@|\bfund\b/i.test(r.company)));
});

test('papers from China, Latin America and the Middle East: sum, round and country', () => {
  const item = (title, more = '', date = 'Tue, 22 Dec 2026 12:36:52 EET') => `<item><title><![CDATA[${title}]]></title><link>https://www.wamda.com/2026/12/x?utm_source=rss</link>${more}<pubDate>${date}</pubDate></item>`;
  const [a, b, c] = readFeed(item('Saudi Arabia&#039;s Moneymoon raises $6 million to scale P2P lending', '<description>&lt;p&gt;Saudi Arabia-based fintech Moneymoon has raised $6 million in a Series A funding round&lt;/p&gt;</description>')
    + item('Galaxies raises $4M in a seed round', '<category><![CDATA[AI]]></category><category><![CDATA[Brazil]]></category>')
    + item('Tawazoon has a new office', '<description>UAE-based startup Tawazoon</description>'), { paper: 'Wamda' });
  assert.deepEqual([a.title, a.country, a.date, a.url], ["Saudi Arabia's Moneymoon raises $6 million to scale P2P lending", 'Saudi Arabia', '2026-12-22', 'https://www.wamda.com/2026/12/x']);
  assert.deepEqual([b.country, c.country], ['Brazil', 'United Arab Emirates']);
  const rows = buildRaises({ stories: [a, b, c], since: '2026-01-01' });
  assert.deepEqual(rows.map((r) => [r.company, r.country, r.stage, r.amountUsd]).sort(), [['Galaxies', 'Brazil', 'Seed', 4e6], ['Moneymoon', 'Saudi Arabia', 'Series A', 6e6]]);

  const paper = (t) => { const r = readRaise(t, '', '2026', { paper: true }); return r && [r.company, r.amount, r.currency, r.stage, ...(r.roughly ? [r.roughly] : [])]; };
  assert.deepEqual(paper('Brain-computer interface startup NeuroXess raises RMB 700 million in Series B funding'), ['NeuroXess', 7e8, 'CNY', 'Series B']);
  assert.deepEqual(paper('Robotics chip startup Weifan raises hundreds of millions of yuan in angel funding'), ['Weifan', null, '', 'Seed', 'hundreds of millions of yuan']);
  assert.equal(paper('Alibaba raises HK$80 billion through a share placement to fund AI infrastructure'), null);
  assert.equal(paper('AgiBot reportedly raises billions of yuan at valuation above $9 billion'), null);
});
