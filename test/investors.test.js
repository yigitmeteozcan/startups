'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { buildFunds, investorKey } = require('../src/funds');
const H = require('../src/investor-homes');
const Card = require('../docs/fundcard');

const round = (company, date, more = {}) => ({ id: `${company}${date}`, company, companyId: company, date, stage: 'Seed', sectors: ['AI'], country: 'France', amountEur: 2e6, investors: ['Acme Ventures'], url: `https://x.test/${company}`, ...more });
const now = Array.from({ length: 6 }, (_, i) => round(`N${i}`, `2026-0${i + 1}-01`));
const past = Array.from({ length: 5 }, (_, i) => round(`P${i}`, `201${i}-05-01`, { amountEur: 3e7 }));
const home = new Map([[investorKey('Acme Ventures'), { country: 'France', city: 'Paris', website: 'https://acme.test' }]]);

test('an investor counts from its first known round, with exits after it came in', () => {
  const exits = [{ companyId: 'P0', company: 'P0', date: '2015-01-01', type: 'acquisition', by: 'Big' }, { companyId: 'P4', company: 'P4', date: '2013-01-01', type: 'ipo', by: '' }];
  const [f] = buildFunds(now, { past, exits, homes: home });
  assert.deepEqual(f.all, { rounds: 11, startups: 11, since: 2010, exits: 1 });
  assert.deepEqual(f.exits, [['P0', '2015', 'Big']]);
  assert.equal(f.rounds, 6, 'what it backs now is counted since 2024 as before');
  assert.equal(f.biggest.length, 5);
  assert.equal(f.full, true);
});

test('a record with a hole is not a full one: no home, or too few rounds', () => {
  assert.equal(buildFunds(now, { past })[0].full, undefined);
  assert.equal(buildFunds(now, { homes: home })[0].full, undefined);
});

test('the site of an investor has to name it and its city', async () => {
  const x = { name: 'Acme Ventures', city: 'Munich', website: 'https://acme.test' };
  const site = (pages) => ({ open: async (url) => { const u = new URL(url), html = pages[u.pathname]; return { res: { status: html === undefined ? 404 : 200, html }, url }; }, read: async (res) => res.html });
  assert.deepEqual(await H.look(x, site({ '/': '<title>Acme Ventures</title><p>Leopoldstr. 1, München</p>' })), { ok: 1 });
  assert.deepEqual(await H.look(x, site({ '/': '<title>Acme</title><a href="/imprint">Imprint</a>', '/imprint': '<p>80802 München</p>' })), { ok: 1 });
  assert.deepEqual(await H.look(x, site({ '/': '<title>Acme</title><p>Berlin</p>' })), { ok: 0 });
  assert.deepEqual(await H.look(x, site({ '/': '<title>Domain for sale</title><p>München</p>' })), { ok: 0 });
  assert.deepEqual(await H.look(x, site({ '/': '<title>Acme</title> München', '/robots.txt': 'User-agent: *\nDisallow: /' })), {}, 'it asked not to be read');
  assert.deepEqual(await H.look(x, site({})), {});
  // The privacy page has the address too, but also the city of the data protection office.
  assert.deepEqual(await H.look(x, site({ '/': '<title>Acme</title><a href="/privacy-policy">Privacy</a>', '/privacy-policy': '<p>Acme Ventures GmbH, Leopoldstr. 1, 80802 München</p>' })), { ok: 1 });
  assert.deepEqual(await H.look(x, site({ '/': '<title>Acme</title><a href="/privacy-policy">Privacy</a>', '/privacy-policy': `<p>Acme cares.</p>${'<p>Your rights are yours to use.</p>'.repeat(9)}<p>The office in München answers complaints.</p>` })), { ok: 0 });
});

test('a site that is closed for a day does not take back what it said', async () => {
  const list = [{ name: 'Acme Ventures', city: 'Paris', website: 'https://acme.test' }], state = {}, at = (d) => Date.parse(d);
  await H.checkInvestors(state, { list, now: at('2026-01-01'), check: async () => ({ ok: 1 }) });
  assert.deepEqual(state, { acmeventures: { at: '2026-01-01', ok: 1 } });
  assert.equal((await H.checkInvestors(state, { list, now: at('2026-01-20'), check: async () => ({ ok: 0 }) })).checked, 0, 'once a month');
  await H.checkInvestors(state, { list, now: at('2026-02-10'), check: async () => ({}) });
  assert.equal(state.acmeventures.ok, 1);
});

test('everybody on the investor page is complete, and its card has four numbers', () => {
  const list = require('../data/investors.json');
  assert.ok(list.length > 100);
  for (const f of list) {
    assert.ok(f.home.city && f.home.country && /^https?:\/\//.test(f.home.website) && f.all.rounds >= 10 && f.themes.length && f.countries.length && f.stages.length && f.rank > 0, f.name);
    const text = JSON.stringify([Card.kind(f), Card.facts(f, (n) => `€${n}`), Card.lists(f), Card.post(f)]);
    assert.ok(!/undefined|null|NaN/.test(text), text);
    assert.equal(Card.facts(f, String).length, 4);
  }
});
