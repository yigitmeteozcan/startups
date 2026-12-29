const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { byHand, repaired, siteOf, lineOf, toRaiser, turkishRounds, turkishExits } = require('../src/turkey');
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

test('one round under two names of the company is one round, and a company has one name', () => {
  const T = { country: 'Turkey', sectors: [], stage: '', site: 'https://acme.com' };
  const list = turkishRounds({ past: [
    { ...T, date: '2026-12-18', company: 'Acme Teknoloji', amountEur: 54509, stage: 'Seed', investors: ['ABC'], url: 'https://a.com/1' },
    { ...T, date: '2026-12-18', company: 'Acme Makine', amountEur: 54500, investors: ['Abc', 'XYZ'], url: 'https://b.com/1' },
    { ...T, date: '2025-01-01', company: 'Oldname', amountEur: 54500, investors: [], site: 'http://www.acme.com', url: 'https://b.com/2' },
    { ...T, date: '2026-12-18', company: 'Other', amountEur: 54500, investors: [], site: 'https://other.com', url: 'https://b.com/3' },
  ] });
  assert.deepEqual(list.map((r) => [r.date, r.company, r.was, r.investors.join()]), [['2026-12-18', 'Acme Teknoloji', undefined, 'ABC,XYZ'], ['2026-12-18', 'Other', undefined, ''], ['2025-01-01', 'Acme Teknoloji', 'Oldname', '']]);
});

test('a Turkish startup with its office abroad is on the list, with the place of the office', () => {
  const row = (company, companyId) => ({ company, companyId, date: '2026-01-27', country: 'United Kingdom', city: 'London', sectors: [], investors: [], url: `https://funding.tech.eu/deals/${company}` });
  const list = turkishRounds({ rounds: [row('Flowla', 'CA1AB003-12B8-4DA9-A368-5F8D1C0C6E63'), row('Somebody', 'X')] });
  assert.deepEqual(list.map((r) => [r.company, r.country, r.seat]), [['Flowla', 'Turkey', 'London, United Kingdom']]);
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

test('who was bought, by whom; a round before that says so', () => {
  const exits = turkishExits({
    exits: [{ date: '2020-06-01', company: 'Peak Games', companyId: 'P', country: 'Turkey', by: 'Allegro;Naspers', type: 'acquisition', valueEur: 1e9, url: 'https://funding.tech.eu/companies/p' }, { date: '2020-01-01', company: 'Verafin', country: 'Turkey', by: 'Nasdaq', type: 'acquisition' }],
    raisers: { P: { name: 'Peak Games', site: 'https://peak.com', about: 'Mobile games.' } },
  });
  assert.deepEqual(exits.map((x) => [x.company, x.by, x.about, x.valueEur]), [['Peak Games', 'Allegro and Naspers', 'Mobile games.', 1e9]]);
  const T = { country: 'Turkey', company: 'Peak Games' };
  const list = turkishRounds({ rounds: [{ ...T, date: '2021-01-01', url: 'b' }], past: [{ ...T, date: '2012-01-01', url: 'a' }], exits });
  assert.deepEqual(list.map((r) => r.exit && r.exit.by), [undefined, 'Allegro and Naspers']);
});

test('a technopark firm of the same name as a company that was bought is not that company', () => {
  const { companies } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'technoparks.json'), 'utf8'));
  assert.equal(companies.find((c) => c.name === 'MilSOFT').exit.by, 'Forte');
  assert.ok(!companies.some((c) => c.exit && /^(Patika|Pozitron)/.test(c.name)));
});

test('rounds and exits by hand: each with its page, in euros, once, and the wrong line gone', () => {
  const { rounds, exits } = byHand({ rates: { 2020: { USD: 0.5 } }, rounds: [{ company: 'Acme', date: '2020-07', amount: 100, currency: 'USD', url: 'https://www.paper.com/1', about: 'Makes things.' }], exits: [{ company: 'Acme', date: '2020-09-01', by: 'Big', url: 'https://paper.com/2' }] });
  assert.deepEqual(turkishRounds({ past: rounds, exits }).map((r) => [r.date, r.amountEur, r.source, r.about, r.exit.by]), [['2020-07', 50, 'paper.com', 'Makes things.', 'Big']]);
  const old = [{ date: '2019-01-01', company: 'ACME', country: 'Turkey', by: 'Big', type: 'acquisition', url: 'x' }];
  assert.deepEqual(turkishExits({ exits: old, hand: exits }).map((x) => [x.date, x.source]), [['2020-09-01', 'paper.com']]);
  assert.deepEqual(turkishExits({ exits: old, hand: [{ ...exits[0], company: 'Acme Games', was: 'Acme' }] }).map((x) => x.company), ['Acme Games']);
  const all = byHand();
  for (const r of [...all.rounds, ...all.exits]) assert.ok(/^https:\/\/\S+$/.test(r.url) && /^20\d\d-\d\d-\d\d$/.test(r.date) && !Number.isNaN(r.amountEur ?? r.valueEur), r.company);
  assert.ok(all.rounds.every((r) => r.date < '2024'));
});
