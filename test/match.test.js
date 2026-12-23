const test = require('node:test');
const assert = require('node:assert');
const M = require('../docs/match');
const { buildFunds, investorKey, isGeneric } = require('../src/funds');
const { parseFilters } = require('../src/query');
const { filterStartups } = require('../integrations/push');

const now = new Date('2026-12-22T12:00:00Z');
const read = (s) => M.parseThesis(s, { now }).thesis;
const co = (x) => ({ id: 'x', name: 'Acme', description: '', tags: [], country: 'Turkey', source: 'antler', founders: [], ...x });
const fit = (c, t) => M.match(co(c), t, { now });

test('a thesis in plain English becomes filters', () => {
  const t = read('We back pre-seed and seed fintech and AI startups in Turkey and the wider MENA region, teams under 30 people. No crypto.');
  assert.deepEqual(t.themes, ['ai', 'fintech']);
  assert.deepEqual(t.notThemes, ['crypto']);
  assert.deepEqual(t.places, ['Turkey', 'MENA']);
  assert.deepEqual(t.stages, ['pre-seed', 'seed']);
  assert.equal(t.teamMax, 30);
});

test('places: groups, longest name first, and "us" is not the US', () => {
  assert.deepEqual(read('fintech in Latin America').places, ['Latin America']);
  assert.deepEqual(read('South African and Kenyan healthtech').places, ['South Africa', 'Kenya']);
  assert.deepEqual(read('Email us if you build fintech').places, []);
  assert.deepEqual(read('US and SEA fintech').places, ['United States', 'Southeast Asia']);
  assert.deepEqual(read('Türkiye').places, ['Turkey']);
  const eu = read('climate tech across Europe excluding the UK');
  assert.deepEqual([eu.places, eu.notPlaces], [['Europe'], ['United Kingdom']]);
});

test('stages: ranges, "up to", early stage and ticket size', () => {
  assert.deepEqual(read('seed to Series B').stages, ['seed', 'series-a', 'series-b']);
  assert.deepEqual(read('Pre-Seed only').stages, ['pre-seed']);
  assert.deepEqual(read('health, up to Series A').stages, ['pre-seed', 'seed', 'series-a']);
  assert.deepEqual(read('early-stage SaaS').stages, ['pre-seed', 'seed', 'series-a']);
  const ticket = M.parseThesis('We write $500k-$2M checks', { now });
  assert.deepEqual(ticket.thesis.stages, ['seed', 'series-a']);
  assert.match(ticket.notes.join(), /\$2M/);
});

test('the way funds really write', () => {
  assert.deepEqual(read('Series A and B enterprise software').stages, ['series-a', 'series-b']);
  assert.deepEqual(read('Series B+ fintechs').stages, ['series-b', 'growth']);
  assert.deepEqual(read('Backing founders at the earliest stages').stages, ['pre-seed']);
  assert.deepEqual(read('fintechs in LatAm').themes, ['fintech']);
  assert.deepEqual(read('We love space, robotics').themes, ['robotics', 'space']);
  assert.deepEqual(read('the consumer space').themes, ['consumer']);
  assert.deepEqual(read('A Berlin-based fund investing in Africa').places, ['Africa']);
  assert.deepEqual(read('We are a German fund. We back founders in Kenya').places, ['Kenya']);
  assert.deepEqual(read('We are a German fund for fintech').places, ['Germany']);
  assert.deepEqual(read('We are based in London and invest in Turkey').places, ['Turkey']);
  const city = M.parseThesis('Founders in Istanbul and London', { now });
  assert.deepEqual(city.thesis.places, ['Turkey', 'United Kingdom']);
  assert.match(city.notes.join(), /by country/);
});

test('exclusions stop where the sentence turns', () => {
  const t = read('Fintech but not crypto, based in Germany');
  assert.deepEqual([t.themes, t.notThemes, t.places, t.notPlaces], [['fintech'], ['crypto'], ['Germany'], []]);
  assert.deepEqual(read('AI is not only software: robotics too').notThemes, []);
  assert.deepEqual(read('no-code tools').notThemes, []);
  const hw = read('B2B SaaS. We do not invest in hardware, gaming or consumer.');
  assert.deepEqual([hw.themes, hw.notThemes], [['saas'], ['consumer', 'robotics', 'gaming']]);
});

test('says what the data cannot tell, and what a year means', () => {
  const { thesis, notes } = M.parseThesis('Female founders, ARR over $1M, founded after 2021', { now });
  assert.equal(thesis.since, 2022);
  assert.match(notes.join('\n'), /revenue[\s\S]*founders are/);
  assert.match(notes.join('\n'), /joined its accelerator/);
});

test('text with nothing usable gives an empty thesis that matches nothing', () => {
  assert.ok(M.isEmpty(read('hello there')));
  assert.equal(M.rank([co({})], read('hello there')).length, 0);
});

test('fit: confirmed, probable, unknown and ruled out', () => {
  const t = read('seed fintech in Turkey');
  const fintech = { tags: ['Fintech'] };
  assert.equal(fit({ ...fintech, rounds: [{ stage: 'Seed', date: '2026-03-01' }] }, t).fit, 'strong');
  assert.equal(fit({ ...fintech, year: '2026' }, t).fit, 'good');
  assert.equal(fit({ ...fintech, year: '2022' }, t).fit, 'possible');
  assert.equal(fit({ ...fintech, rounds: [{ stage: 'Series B', date: '2026-03-01' }] }, t), null);
  assert.equal(fit({ ...fintech, country: 'Germany' }, t), null);
  assert.equal(fit({ tags: ['Gaming'], year: '2026' }, t), null);
  const said = fit({ tags: [], description: 'Payments for small shops', year: '2026' }, t);
  assert.equal(said.fit, 'good');
  assert.match(said.reasons.map((r) => r.text).join(), /Description mentions Fintech/);
});

test('unknowns: kept when little is missing, dropped when most is, hidden on request', () => {
  const t = { themes: ['fintech'], stages: ['seed'], teamMax: 20 };
  assert.equal(fit({ tags: ['Fintech'] }, t), null, 'two of three unknown');
  assert.equal(fit({ tags: ['Fintech'], teamSize: 5 }, t).fit, 'possible');
  assert.equal(fit({ tags: ['Fintech'], teamSize: 5 }, { ...t, confirmed: true }), null);
  assert.equal(fit({ tags: ['Fintech'], teamSize: 50 }, t), null);
});

test('exits, acquired, public and closed companies never match', () => {
  for (const gone of [{ isExit: true }, { status: 'acquired' }, { status: 'public' }, { status: 'inactive' }, { stage: 'Exited' }]) {
    assert.equal(fit({ tags: ['Fintech'], ...gone }, { themes: ['fintech'] }), null, JSON.stringify(gone));
  }
});

test('a company that joined long ago and says no more is not an early-stage match', () => {
  assert.equal(fit({ tags: ['Fintech'], year: '2014', stage: 'Early' }, { themes: ['fintech'], stages: ['seed'] }), null);
});

test('ranks strong fits first', () => {
  const list = [co({ id: 'a', tags: ['Fintech'], year: '2022' }), co({ id: 'b', tags: ['Fintech'], stage: 'Seed', year: '2025' }), co({ id: 'c', tags: ['Fintech'], year: '2026', isHiring: true })];
  assert.deepEqual(M.rank(list, read('seed fintech in Turkey'), { now }).map((r) => [r.company.id, r.fit]), [['b', 'strong'], ['c', 'good'], ['a', 'possible']]);
});

test('links: round trip, readable, and junk is ignored', () => {
  const t = read('Seed fintech in the UK and DACH, up to 25 people, joined since 2023, hiring, mentions "voice agents", from YC. No crypto.');
  const p = M.toParam(t);
  assert.match(p, /^sector\.fintech_not\.crypto_in\.United Kingdom\.DACH_stage\.seed_words\.voice agents_from\.yc_since\.2023_max\.25_hiring$/);
  assert.deepEqual(M.fromParam(p), t);
  assert.ok(M.isEmpty(M.fromParam('sector.nope.__proto___in.Atlantis_constructor.x_from.toString')));
  assert.equal(M.toParam({ words: ['a.b_c<script>'] }), 'words.a b c script');
});

test('every country group only uses known country names, and themes cover common tags', () => {
  const { normalizeCountry } = require('../src/data/countries');
  for (const c of M.COUNTRIES) assert.equal(normalizeCountry(c), c);
  for (const [tag, id] of [['Fintech', 'fintech'], ['Healthcare', 'health'], ['Developer Tools', 'devtools'], ['Climate tech', 'climate'], ['Biotech', 'bio'], ['Legal tech', 'legal'], ['Space tech', 'space'], ['Agtech', 'agri']]) assert.ok(M.themesOfTag(tag).includes(id), tag);
  assert.ok(!M.themesOfTag('Healthcare').includes('ai'));
});

test('investor names: spellings merge, crowds of unnamed people are skipped, real funds are not', () => {
  assert.equal(investorKey('The British Business Bank'), investorKey('British Business Bank'));
  assert.equal(investorKey('NRW.BANK'), investorKey('NRW.Bank'));
  assert.equal(investorKey('European Investment Bank (EIB)'), investorKey('EIB'));
  for (const n of ['existing shareholders', 'Family Offices', 'undisclosed investors', 'several angels']) assert.ok(isGeneric(n), n);
  for (const n of ['British Business Bank', 'Newfund', 'Another VC', 'OurCrowd', 'QED Investors', 'Archangels', 'Founders Fund']) assert.ok(!isGeneric(n), n);
});

test('fund profiles count each round once and turn into a thesis', () => {
  const r = (id, x) => ({ id, company: `C${id}`, date: `2026-0${id}-01`, country: 'Turkey', sectors: ['Fintech'], stage: 'Seed', amountEur: id * 1e6, investors: ['Alpha', 'alpha', 'Beta'], url: 'https://x.test', ...x });
  const funds = buildFunds([r(1), r(2), r(3, { country: 'Germany', stage: 'Series A' }), r(4, { investors: ['Beta'] })]);
  const alpha = funds.find((f) => f.name === 'Alpha');
  assert.equal(alpha.rounds, 3);
  assert.equal(alpha.medianEur, 2e6);
  assert.deepEqual(alpha.countries, [['Turkey', 2], ['Germany', 1]]);
  assert.deepEqual(alpha.with, [['Beta', 3]]);
  assert.deepEqual(alpha.recent.map((x) => x.company), ['C3', 'C2', 'C1']);
  const t = M.fromFund(alpha);
  assert.deepEqual([t.themes, t.places, t.stages], [['fintech'], ['Turkey'], ['seed', 'series-a']]);
  assert.deepEqual(M.rankFunds(funds, { themes: ['fintech'], places: ['Germany'] }).map((x) => x.fund.name).sort(), ['Alpha', 'Beta']);
  assert.equal(M.rankFunds(funds, { themes: ['gaming'] }).length, 0);
});

test('REST: thesis filter, and a thesis that says nothing is an error, not everything', () => {
  assert.deepEqual(parseFilters({ thesis: 'seed fintech in Turkey' }).thesis.thesis.places, ['Turkey']);
  assert.deepEqual(parseFilters({ thesis: 'sector.fintech_in.DACH' }).thesis.thesis.places, ['DACH']);
  assert.equal(parseFilters({}).thesis, null);
  assert.throws(() => parseFilters({ thesis: 'asdf' }), (e) => e.status === 400);
});

test('push.js --thesis uses the same matching', () => {
  const list = [co({ id: 'a', tags: ['Fintech'], stage: 'Seed', year: '2025' }), co({ id: 'b', tags: ['Gaming'], stage: 'Seed', year: '2025' })];
  assert.deepEqual(filterStartups(list, { thesis: 'fintech in Turkey' }).map((c) => c.id), ['a']);
  assert.throws(() => filterStartups(list, { thesis: 'asdf' }), /Could not find/);
});

test('among equal fits the right moment to talk comes first, a round just closed comes last', () => {
  const now = new Date('2026-12-23');
  const base = { source: 'yc', description: 'Payments for shops', tags: ['Fintech'], year: '2025', country: 'Germany', founders: [], website: 'https://a.example' };
  const round = (date) => [{ date, stage: 'Seed', amountEur: 2e6 }];
  const list = [
    { ...base, id: 'yc-closed', name: 'Closed', rounds: round('2026-11-20') },
    { ...base, id: 'yc-quiet', name: 'Quiet' },
    { ...base, id: 'yc-soon', name: 'Soon', rounds: round('2025-05-01'), raiseSoon: { phase: 'early', chance: 15, times: 2.8 } },
    { ...base, id: 'yc-new', name: 'New', newSince: '2026-12-10' },
  ];
  assert.deepEqual(M.rank(list, { themes: ['fintech'] }, { now }).map((x) => x.company.name), ['Soon', 'New', 'Quiet', 'Closed']);
});
