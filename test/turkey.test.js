const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { repaired, siteOf, lineOf, toRaiser, turkishRounds } = require('../src/turkey');
const { askAll } = require('../src/park-found');

test('a website from the funding record: the company’s own, or none', () => {
  assert.equal(siteOf('www.hungrigames.co.uk/'), 'https://www.hungrigames.co.uk');
  assert.equal(siteOf('https://www.colendi.com/en?x=1'), 'https://www.colendi.com');
  for (const no of ['https://www.linkedin.com/company/x', 'https://apps.apple.com/app/1', 'info@acme.com', 'acme', '', null]) assert.equal(siteOf(no), '');
});

test('letters somebody once read in the wrong way are put right', () => {
  assert.equal(repaired('T√úBƒ∞TAK, Ata≈üehir, Boran√ßƒ±lƒ±'), 'TÜBİTAK, Ataşehir, Borançılı');
  assert.equal(repaired('İkas – müşteri'), 'İkas – müşteri');
});

test('what a company does, as one sentence', () => {
  assert.equal(lineOf('a cloud-based payment gateway'), 'A cloud-based payment gateway.');
  assert.equal(lineOf('eKYC for banks'), 'eKYC for banks.');
  assert.equal(lineOf('Write to us: hi@acme.com'), '');
  assert.ok(lineOf(`${'Very long words '.repeat(30)}`).length <= 221);
  assert.deepEqual(toRaiser({ name: 'Acme', website: null, description: null, founded: null }), { name: 'Acme' });
});

test('Turkish rounds from every source, one round once, with the company line', () => {
  const T = { country: 'Turkey', sectors: [], investors: ['ABC'], stage: 'Seed' };
  const list = turkishRounds({
    rounds: [{ ...T, date: '2025-05-02', company: 'Acme', companyId: 'A', amountEur: 1e6, url: 'https://funding.tech.eu/deals/1', source: 'Tech.eu Funding Explorer' }, { ...T, country: 'Germany', date: '2025-01-01', company: 'Berlin' }],
    raises: [{ ...T, date: '2025-05-04', company: 'Acme', amountEur: 1.02e6, url: 'https://paper.com/1', source: 'Checked by hand', reportedBy: 'paper.com' }, { ...T, date: '2026-03-01', month: true, company: 'Bolt', site: 'https://bolt.com.tr', url: 'https://paper.com/2', source: 'Checked by hand', reportedBy: 'paper.com' }],
    past: [{ ...T, date: '2012-01-01', company: 'Acme', companyId: 'A', amountEur: 5e4, url: 'https://funding.tech.eu/deals/2' }],
    raisers: { A: { name: 'Acme', site: 'https://acme.com', about: 'Makes things.' } },
  });
  assert.deepEqual(list.map((r) => [r.date, r.company, r.website, r.about, r.source]), [
    ['2026-03', 'Bolt', 'https://bolt.com.tr', '', 'paper.com'],
    ['2025-05-02', 'Acme', 'https://acme.com', 'Makes things.', 'Tech.eu Funding Explorer'],
    ['2012-01-01', 'Acme', 'https://acme.com', 'Makes things.', 'Tech.eu Funding Explorer'],
  ]);
});

test('Turkish companies that raised are asked for a park address too, each website once', () => {
  assert.deepEqual(askAll({ A: { name: 'Acme', site: 'https://acme.com' }, B: { name: 'Bolt', site: 'https://bolt.com' }, C: { name: 'No site' } }, [['Acme AŞ', 'https://www.acme.com']]), [['Acme AŞ', 'https://www.acme.com'], ['Bolt', 'https://bolt.com']]);
});

test('the published list: newest first, no person or address in it', () => {
  const file = path.join(__dirname, '..', 'data', 'turkey-rounds.json');
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.ok(list.length > 1000);
  assert.ok(list.every((r, i) => !i || list[i - 1].date.slice(0, 7) >= r.date.slice(0, 7)));
  assert.ok(list.every((r) => r.country === 'Turkey' && r.company && !/@/.test(r.about) && !/[ƒ√≈]/.test(JSON.stringify(r)) && (!r.website || /^https?:\/\/[^/]+$/.test(r.website))));
});
