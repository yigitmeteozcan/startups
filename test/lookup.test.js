const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const L = require('../docs/lookup.js');
const { FIELDS } = require('../docs/whole.js');

const read = (text) => L.parse(text).rows.map((r) => [r.name, r.site]);

test('a pasted list: bullets, notes, addresses and e-mails', () => {
  assert.deepEqual(read('1. Acme - robots for farms\n2) Beta Labs (beta.io)\n- https://www.gamma.dev/pricing\n• Delta: a launcher\nhello@epsilon.com\n[Zeta](https://zeta.co)'),
    [['Acme', ''], ['Beta Labs', 'beta.io'], ['', 'gamma.dev'], ['Delta', ''], ['', 'epsilon.com'], ['Zeta', 'zeta.co']]);
  assert.deepEqual(read('Acme, Beta, Gamma, Inc.'), [['Acme', ''], ['Beta', ''], ['Gamma', '']], 'one line with commas is a list');
  assert.deepEqual(read('https://www.linkedin.com/company/acme-robotics\nsomebody@gmail.com'), [['acme robotics', ''], ['', '']], 'the name from the address; a private mailbox says nothing');
  assert.equal(L.parse('Acme\nacme\n\n  \nAcme').rows.length, 1, 'each once');
  assert.deepEqual(L.parse(' \n ').rows, []);
});

test('rows of a sheet: the right columns, whatever separates them', () => {
  const tab = L.parse('Owner\tCompany\tStage\tWebsite\nAda\tAcme\tSeed\tacme.io\nBob\tBeta\t\t');
  assert.deepEqual(tab.header, ['Owner', 'Company', 'Stage', 'Website']);
  assert.deepEqual(tab.rows.map((r) => [r.name, r.site]), [['Acme', 'acme.io'], ['Beta', '']]);
  assert.deepEqual(tab.rows[0].cells, ['Ada', 'Acme', 'Seed', 'acme.io'], 'their row comes back whole');
  assert.deepEqual(read('name,amount,link\n"Acme, SAS",€5m,https://acme.io\n"Two\nlines",10,'), [['Acme', 'acme.io'], ['Two lines', '']]);
  assert.deepEqual(read('2021-01-01;Acme;acme.io\n2022-01-01;Beta;'), [['Acme', 'acme.io'], ['Beta', '']], 'without a header: the first text, the first address');
  assert.equal(L.parse(Array.from({ length: L.MAX + 5 }, (_, i) => `Name ${i}`).join('\n')).more, 5);
});

const COMPANIES = [
  { id: 'yc-acme', name: 'Acme', source: 'yc', website: 'https://acme.io', year: 2020, sameAs: ['techstars-acme'] },
  { id: 'techstars-acme', name: 'ACME', source: 'techstars', website: 'https://acme.io', year: 2021, sameAs: ['yc-acme'] },
  { id: 'yc-nova', name: 'Nova', source: 'yc', website: 'https://nova.ai', year: 2024 },
  { id: 'antler-nova', name: 'Nova', source: 'antler', year: 2022 },
  { id: 'era-matcha', name: 'Matcha (fka Workback)', source: 'era', website: 'https://matcha.io', formerNames: ['Workback'], websiteMovedTo: 'getmatcha.com' },
  { id: 'cdl-bank', name: 'Big Bank', source: 'cdl', notStartup: 'partner', website: 'https://bigbank.com' },
  { id: 'yc-zeppelin', name: 'Zeppelin', source: 'yc', website: 'https://zeppelin.dev' },
];

test('found only when it is sure, asked when it is not', () => {
  const find = L.index(COMPANIES);
  const one = (text) => { const r = find(L.parse(text).rows[0]); return [r.state, r.how, r.c ? r.c.id : r.options.map((c) => c.id).join()]; };
  assert.deepEqual(one('acme.io'), ['found', 'website', 'yc-acme'], 'two records, one startup');
  assert.deepEqual(one('https://app.acme.io/login'), ['found', 'website', 'yc-acme']);
  assert.deepEqual(one('getmatcha.com'), ['found', 'website', 'era-matcha'], 'the address it moved to');
  assert.deepEqual(one('Matcha'), ['found', 'name', 'era-matcha']);
  assert.deepEqual(one('Workback'), ['found', 'old name', 'era-matcha']);
  assert.deepEqual(one('Nova'), ['ask', 'name', 'yc-nova,antler-nova'], 'a name of two startups is a question');
  assert.deepEqual(one('Acme\tacme-paints.com\nx\ty'), ['ask', 'name, other website', 'yc-acme'], 'same name, somebody else’s site');
  assert.deepEqual(one('Acme GmbH'), ['ask', 'similar name', 'yc-acme']);
  assert.deepEqual(one('Zepelin'), ['ask', 'one letter off', 'yc-zeppelin']);
  assert.deepEqual(one('Big Bank'), ['none', '', ''], 'a partner of an accelerator is no startup');
  assert.deepEqual(one('Nobody Knows'), ['none', '', '']);
});

test('signals: news first, and nothing that contradicts itself', () => {
  const now = Date.parse('2026-12-23');
  const kinds = (c) => L.signals(c, now).map((s) => s.kind);
  assert.deepEqual(kinds({ status: 'active', rounds: [{ date: '2026-11-01' }], raiseSoon: { chance: 9 }, isHiring: true }), ['raised', 'hiring'], 'facts only, no odds');
  assert.deepEqual(kinds({ status: 'active', rounds: [{ date: '2024-11-01' }] }), []);
  assert.deepEqual(kinds({ status: 'inactive', isHiring: true, raiseSoon: { chance: 9 } }), ['gone'], 'closed: not hiring, not raising');
  assert.deepEqual(kinds({ websiteStatus: 'parked' }), ['gone']);
  assert.equal(L.signals({ status: 'acquired', isExit: true, acquirer: 'Google', acquiredYear: 2014 }, now)[0].text, 'Bought by Google, 2014');
  assert.equal(L.signals({ status: 'public', isExit: true }, now)[0].text, 'On the stock market');
});

test('with the real data: startups find themselves, and the example still has something to say', () => {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/all.json'), 'utf8'));
  const find = L.index(all);
  const same = (r, c) => r.c && (r.c.id === c.id || (r.c.sameAs || []).includes(c.id));
  let tried = 0, found = 0, wrong = 0;
  for (let i = 0; i < all.length; i += 13) {
    const c = all[i];
    if (c.notStartup || !c.website) continue;
    const row = L.parse(`Company\tWebsite\n${c.name.replace(/[\t\n"]/g, ' ')}\t${c.website}`).rows[0];
    const r = find(row);
    tried++;
    if (same(r, c)) found++; else if (r.state === 'found') wrong++;
  }
  assert.ok(tried > 1000 && found / tried > 0.97, `${found} of ${tried}`);
  assert.ok(wrong / tried < 0.002, `${wrong} answered with another startup`);
  const text = /const EXAMPLE = "([^"]+)"/.exec(fs.readFileSync(path.join(__dirname, '../docs/check.js'), 'utf8'))[1].replace(/\\n/g, '\n');
  const rows = L.parse(text).rows.map(find);
  const kinds = new Set(rows.filter((r) => r.c).flatMap((r) => L.signals(r.c).map((s) => s.kind)));
  assert.ok(kinds.size >= 4, [...kinds].join());
  assert.ok(rows.some((r) => r.state === 'ask') && rows.some((r) => r.state === 'none'), 'and shows how it asks, and what it does not know');
  for (const k of ['acquirer', 'acquiredYear', 'websiteStatus', 'rounds', 'raiseSoon']) assert.ok(FIELDS.includes(k), `list.json has ${k}`);
});
