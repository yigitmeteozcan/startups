const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { syncFunding, applyFunding, saveFunding, loadFunding, toFundingCsv, indexPortfolio, confirm, nameKey } = require('../src/funding');
const { createClient, toRound, nameOf, LimitReached } = require('../src/sources/techeu');
const { parseHackClub, parseEuCall, parseCommunity, mergeEvents, toEventsCsv } = require('../src/events');
const { buildLive, toFundingFeed, euros } = require('../src/live');

const quiet = { log: () => {}, now: new Date('2026-12-22T12:00:00Z') };
const apiRound = (o = {}) => ({
  id: 'R1', pageUrl: 'https://funding.tech.eu/deals/R1', date: '2026-12-20', stage: 'Seed', amountEur: 3000000, amountNative: 3000000, currency: 'EUR',
  company: { id: 'C1', name: 'Acme', country: 'UK', city: 'London', sectors: ['AI'], pageUrl: 'https://funding.tech.eu/companies/acme-c1' },
  investors: ['Fund One', 'Fund Two'], source: { domain: 'tech.eu' }, ...o,
});
const portfolio = () => [
  { id: 'yc-acme', source: 'yc', name: 'Acme', website: 'https://acme.io', country: 'United Kingdom' },
  { id: 'ef-acme', source: 'ef', name: 'Acme Ltd', website: 'http://www.acme.io/', country: 'United Kingdom' },
  { id: 'yc-other', source: 'yc', name: 'Other', website: 'https://other.com', country: 'France' },
];
// A client that serves fixed pages.
const fake = ({ rounds = [], changes = [], companies = {} }) => {
  const asked = [];
  return {
    asked,
    async *rounds() { yield { data: rounds }; },
    async *changes(since, after) { asked.push({ since, after }); yield* changes; },
    async company(id) {
      asked.push(id);
      if (companies[id] instanceof Error) throw companies[id];
      return companies[id];
    },
  };
};
const detail = (o = {}) => ({ name: 'Acme', website: 'https://www.acme.io', country: 'UK', canonicalUrl: '/companies/acme-c1', rounds: [{ id: 'R1', date: '2026-12-20', stage: 'Seed', amountEur: 3000000, investors: ['Fund One'] }, { id: 'R0', date: '2023-02-01', stage: 'Other', amountEur: null, investors: [] }], ...o });

test('funding: links rounds only when name and website agree', () => {
  const ix = indexPortfolio(portfolio());
  assert.equal(confirm(detail(), ix), 'acme.io');
  assert.equal(confirm(detail({ website: 'https://acme.com' }), ix), 'acme.io', 'same name and country, other ending');
  assert.equal(confirm(detail({ website: 'https://acme.com', country: 'Spain' }), ix), '', 'another country is another company');
  assert.equal(confirm(detail({ website: 'https://acme-robotics.com' }), ix), '', 'a namesake');
  assert.equal(confirm(detail({ website: 'https://linkedin.com/company/acme' }), ix), '', 'shared hosts prove nothing');
  assert.equal(confirm(detail({ website: null }), ix), '');
  assert.equal(nameKey('Şişecam A.Ş.'), nameKey('sisecam'));
  assert.equal(nameKey('Acme GmbH'), 'acme');
});

test('funding: first run, then the changes feed; history, removals and new rounds', async () => {
  const companies = portfolio();
  let client = fake({ rounds: [apiRound(), apiRound({ id: 'R2', company: { id: 'C2', name: 'Nobody', country: 'Türkiye', sectors: [] }, amountEur: null, amountNative: null, stage: 'Other' }), apiRound({ id: 'old', date: '2019-01-01' }), apiRound({ id: 'future', date: '2030-01-01' })], companies: { C1: detail() } });
  let r = await syncFunding(companies, { ...quiet, client });
  assert.deepEqual(r.rounds.map((x) => x.id), ['R1', 'R2']);
  assert.deepEqual(client.asked, ['C1'], 'only name matches cost a request');
  assert.deepEqual(r.rounds[0].portfolio, ['yc-acme', 'ef-acme']);
  assert.deepEqual(r.rounds[0].accelerators, ['yc', 'ef']);
  assert.equal(r.rounds[1].country, 'Turkey');
  assert.equal(r.rounds[1].stage, '', '"Other" is not a stage');
  assert.ok(!('portfolio' in r.rounds[1]));

  assert.equal(applyFunding(companies, r.state), 2);
  assert.deepEqual(companies[0].rounds.map((x) => x.date), ['2026-12-20', '2023-02-01'], 'the full history, newest first');
  assert.ok(!companies[2].rounds);

  client = fake({ changes: [{ data: [apiRound({ id: 'R3', date: '2026-12-22', stage: 'Series A' })], removed: [{ id: 'R1' }], nextCursor: 'cur' }] });
  r = await syncFunding(companies, { ...quiet, ...r, client });
  assert.deepEqual(r.rounds.map((x) => x.id), ['R3', 'R2']);
  assert.equal(r.state.cursor, 'cur');
  assert.deepEqual(client.asked.filter((x) => typeof x === 'string'), [], 'a checked company is not looked up again');
  applyFunding(companies, r.state);
  assert.deepEqual(companies[1].rounds.map((x) => x.stage), ['Series A', '']);

  // Saved files read back the same.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'funding-'));
  saveFunding(root, r);
  const back = loadFunding(root);
  assert.deepEqual(back.rounds, r.rounds);
  assert.deepEqual(back.state.linked, r.state.linked);
  assert.equal(back.state.cursor, 'cur');
});

test('funding: a limit or a failed lookup loses nothing', async () => {
  const many = ['C1', 'C9'].map((id, i) => apiRound({ id: `R${i}`, company: { id, name: 'Acme', country: 'UK', sectors: [] } }));
  const client = fake({ rounds: many, companies: { C1: new LimitReached('wait 3000s'), C9: detail() } });
  const r = await syncFunding(portfolio(), { ...quiet, client });
  assert.equal(r.rounds.length, 2);
  assert.deepEqual(r.state.pending.sort(), ['C1', 'C9'], 'both are checked next time');
  const again = await syncFunding(portfolio(), { ...quiet, ...r, client: fake({ companies: { C1: Object.assign(new Error('x'), { status: 500 }), C9: detail() } }) });
  assert.deepEqual(again.state.pending, ['C1']);
  assert.equal(again.state.lookups.C9, 'acme.io');
});

test('Tech.eu client: follows cursors, waits out short limits, stops at long ones', async () => {
  const urls = [];
  const waits = [];
  const res = (status, body, headers = {}) => ({ ok: status < 400, status, headers: new Headers(headers), json: async () => body });
  const replies = [res(200, { data: [1], nextCursor: 'a__1' }), res(429, {}, { 'retry-after': '20' }), res(200, { data: [2], nextCursor: null })];
  const client = createClient({ fetchFn: async (u) => { urls.push(u); return replies.shift(); }, sleep: async (ms) => { waits.push(ms); } });
  const got = [];
  for await (const p of client.changes('2026-12-01', '')) got.push(...p.data);
  assert.deepEqual(got, [1, 2]);
  assert.ok(urls.every((u) => u.includes('since=2026-12-01')), 'the API needs since on every page');
  assert.match(urls[1], /after=a__1$/);
  assert.deepEqual(waits, [20250]);
  const blocked = createClient({ fetchFn: async () => res(429, {}, { 'retry-after': '3000' }), sleep: async () => {} });
  await assert.rejects(blocked.company('x'), LimitReached);
});

test('funding CSV neutralizes formulas and unsafe links', () => {
  const r = toRound(apiRound({ pageUrl: 'javascript:alert(1)', company: { id: 'C', name: '=1+1', sectors: ['A', 'B'] } }));
  assert.equal(r.url, '');
  const line = toFundingCsv([r]).split('\r\n')[1];
  assert.match(line, /,'=1\+1,/);
  assert.match(line, /"A, B"/);
});

test('events: Hack Club rows', () => {
  const [a, b] = parseHackClub([
    { id: 'x1', name: ' Hack  Day ', website: 'https://hack.day', start: '2027-01-23T15:00:00.000Z', end: '2027-01-24T01:00:00.000Z', city: 'Istanbul', country: 'Turkey', virtual: false },
    { id: 'x2', name: 'Online', website: 'https://o.example', start: '2027-02-01T00:00:00Z', city: 'Nowhere', virtual: true },
    { id: 'x3', name: 'Bad link', website: 'javascript:alert(1)', start: '2027-02-01T00:00:00Z' },
  ]);
  assert.deepEqual([a.name, a.start, a.end, a.mode, a.city], ['Hack Day', '2027-01-23', '2027-01-24', 'in-person', 'Istanbul']);
  assert.deepEqual([b.mode, b.city, b.end], ['online', '', '2027-02-01']);
  assert.throws(() => parseHackClub({ error: 'x' }));
});

test('events: EU calls that startups can use, with the next open deadline', () => {
  const call = (metadata, url = 'https://ec.europa.eu/x/competitive-calls-cs/123') => parseEuCall({ url, metadata }, '2026-12-22');
  const base = { type: ['8'], identifier: ['HORIZON-X'], callTitle: ['First Open Call'], projectAcronym: ['GRAIL'], description: ['<p>For <b>SMEs</b> &amp; start-ups.</p>'], deadlineDate: ['2026-06-01T00:00:00.000+0000', '2027-02-10T00:00:00.000+0000', '2027-09-10T00:00:00.000+0000'], budget: ['1000000'] };
  const e = call(base);
  assert.equal(e.name, 'GRAIL: First Open Call');
  assert.equal(e.deadline, '2027-02-10');
  assert.equal(e.budgetEur, 1000000);
  assert.equal(e.summary, 'For SMEs & start-ups.');
  assert.equal(call({ ...base, deadlineDate: ['2026-06-01T00:00:00.000+0000'] }), null, 'closed');
  assert.equal(call({ ...base, description: ['For museums.'] }), null, 'not for startups');
  assert.equal(call({ ...base, callTitle: ['Internships for SMEs'] }), null);
  assert.equal(call({ ...base, identifier: ['CREA-CULT-2025'] }), null);
  assert.equal(call({ ...base, budget: ['2'] }).budgetEur, null, 'nonsense budgets are dropped');
  const eic = call({ type: ['1'], identifier: ['HORIZON-EIC-2027-ACCELERATOR-01'], title: ['Short proposal'], deadlineDate: ['2027-12-16T00:00:00.000+0000'], budgetOverview: ['{"budgetTopicActionMap":{"1":[{"action":"HORIZON-EIC-2027-ACCELERATOR-01 - X","budgetYearMap":{"2027":"5000000"}}]}}'] });
  assert.equal(eic.name, 'EIC Accelerator: short proposal');
  assert.equal(eic.budgetEur, 5000000);
});

test('events: community entries are checked, not trusted', () => {
  const good = { type: 'competition', name: 'Demo Cup', url: 'https://demo.cup', mode: 'online', deadline: '2027-03-01' };
  const { events, problems } = parseCommunity([good, good, { ...good, name: 'No link', url: 'demo.cup' }, { ...good, name: 'Bad date', deadline: '2027-02-31' }, { ...good, name: 'Bad type', type: 'party' }, null]);
  assert.deepEqual(events.map((e) => e.name), ['Demo Cup']);
  assert.equal(problems.length, 5);
  const real = JSON.parse(fs.readFileSync(path.join(__dirname, '../community/events.json'), 'utf8'));
  assert.deepEqual(parseCommunity(real).problems, [], 'community/events.json is valid');
});

test('events: merging keeps past events and the day an event was first seen', () => {
  const prev = [{ id: 'a', name: 'Old', start: '2026-01-01', firstSeen: '2025-12-01' }, { id: 'b', name: 'B', deadline: '2027-01-10', firstSeen: '2026-12-01' }];
  const out = mergeEvents(prev, [{ id: 'b', name: 'B renamed', deadline: '2027-01-12' }, { id: 'c', name: '=C', deadline: '2027-01-05' }], '2026-12-22');
  assert.deepEqual(out.map((e) => e.id), ['c', 'b', 'a'], 'next deadline first, past last');
  assert.equal(out[1].firstSeen, '2026-12-01');
  assert.equal(out[1].name, 'B renamed');
  assert.equal(out[0].firstSeen, '2026-12-22');
  assert.match(toEventsCsv(out), /,'=C,/);
});

test('live bar: only real, recent changes, worded correctly', () => {
  const now = new Date('2026-12-22T12:00:00Z');
  const co = (o) => ({ id: o.name, source: 'sosv', country: 'China', newSince: '2026-12-22', ...o });
  const live = buildLive({
    now, labels: { sosv: 'SOSV', yc: 'Y Combinator' },
    companies: [co({ name: 'A' }), co({ name: 'B' }), co({ name: 'C', source: 'yc' }), co({ name: 'Solo', country: 'United States', source: 'yc', newSince: '2026-12-21' }), co({ name: 'Old', newSince: '2026-11-01' }), co({ name: 'Late', firstSeen: '2026-12-22', newSince: undefined }), co({ name: 'Nowhere', country: '' })],
    rounds: [{ date: '2026-12-21', company: 'Big', country: 'France', amountEur: 90000000, stage: 'Series B' }, { date: '2026-12-20', company: 'Ours', country: 'Germany', amountEur: 1200000, stage: 'Seed', portfolio: ['x'] }, { date: '2026-12-20', company: 'Quiet', country: 'Spain', amountEur: null }, { date: '2026-10-01', company: 'Past', amountEur: 5e6 }],
    events: [{ type: 'funding-call', name: 'Grant', deadline: '2027-01-05', budgetEur: 1e6 }, { type: 'hackathon', name: 'Hack', start: '2026-12-26', end: '2026-12-27', city: 'Izmir' }, { type: 'hackathon', name: 'Gone', start: '2026-12-01' }, { type: 'hackathon', name: 'Far', start: '2027-06-01' }],
  });
  const texts = live.items.map((i) => i.text);
  assert.ok(texts.includes('3 startups from China added'), 'two sources: none is named');
  assert.ok(texts.includes('Solo from the United States added via Y Combinator'));
  assert.ok(texts.includes('Big from France raised €90M (Series B)'));
  assert.ok(texts.indexOf('Ours from Germany raised €1.2M (Seed)') < texts.indexOf('Big from France raised €90M (Series B)'), 'companies of this dataset first');
  assert.ok(texts.includes('Grant: apply by 2027-01-05'));
  assert.ok(texts.includes('Hack in Izmir starts 2026-12-26'));
  assert.ok(!texts.some((t) => /Old|Late|Past|Gone|Far|Quiet|Nowhere/.test(t)));
  assert.deepEqual(live.totals, { companies: 7, companiesAdded: 5, rounds: 3, raisedEur: 91200000, upcomingEvents: 3 });
  assert.equal(buildLive({ now }).items.length, 0, 'nothing new, nothing shown');
  assert.deepEqual([500, 999600, 1500000, 125400000, 2e9].map(euros), ['€1K', '€1M', '€1.5M', '€125M', '€2B']);
});

test('funding feed: recent rounds only, credited, escaped, stable between runs', () => {
  const r = (o) => ({ ...toRound(apiRound(o)) });
  const rounds = [{ ...r({ company: { id: 'C', name: 'A & <B>', country: 'UK', sectors: ['AI'] } }), accelerators: ['yc'] }, r({ id: 'R9', date: '2025-01-01' }), r({ id: 'R8', pageUrl: 'javascript:alert(1)' })];
  const now = new Date('2026-12-22T12:00:00Z');
  const xml = toFundingFeed(rounds, { labels: { yc: 'Y Combinator' }, now });
  assert.equal(xml.split('<entry>').length, 2, 'no old rounds, none without a link');
  assert.match(xml, /<title>A &amp; &lt;B&gt; \(United Kingdom\) raised €3M \(Seed\)<\/title>/);
  assert.match(xml, /Accelerator: Y Combinator\. Source: Tech\.eu Funding Explorer \(CC BY 4\.0\)/);
  assert.equal(xml, toFundingFeed(rounds, { labels: { yc: 'Y Combinator' }, now: new Date('2026-12-22T18:00:00Z') }));
});

test('funding: a startup without a website is found by name, country and work', async () => {
  const { sameWork } = require('../src/funding');
  const co = (id, name, description, more = {}) => ({ id, source: id.split('-')[0], name, website: '', country: 'United Kingdom', location: 'London', description, tags: [], ...more });
  const vets = { name: 'Lupa', country: 'UK', city: 'London', description: 'a vet services platform', website: 'https://lupapets.com', sectors: ['Software'], rounds: [{ id: 'L1', date: '2026-10-02', amountEur: 1e6, investors: [] }] };
  assert.equal(sameWork(vets, co('techstars-lupa', 'Lupa', 'Building the world\'s smartest running coach.')), false);
  const omnea = { name: 'Omnea', country: 'UK', city: 'London', description: 'Intelligent procurement automation', website: 'https://www.omnea.co/', sectors: ['Software'], rounds: [{ id: 'O1', date: '2026-09-18', stage: 'Series B', amountEur: 42e6, investors: ['Accel'] }] };
  assert.equal(sameWork(omnea, co('ef-omnea', 'Omnea', 'Effortless procurement automation.')), true);
  assert.equal(sameWork(omnea, co('ef-omnea', 'Omnea', 'Effortless procurement automation.', { country: 'France' })), false);
  const list = [co('techstars-lupa', 'Lupa', 'Building the world\'s smartest running coach.'), co('ef-omnea', 'Omnea', 'Effortless procurement automation.')];
  const round = (id, cid, company) => ({ id, pageUrl: `https://funding.tech.eu/deals/${id}`, date: '2026-10-02', stage: '', amountEur: 1e6, company: { id: cid, name: company, country: 'UK', city: 'London', sectors: [] } });
  const client = { rounds: async function* () { yield { data: [round('L1', 'CL', 'Lupa'), round('O1', 'CO', 'Omnea')] }; }, company: async (id) => (id === 'CL' ? vets : omnea) };
  const { rounds, state } = await syncFunding(list, { client, now: new Date('2026-12-22'), log: () => {} });
  assert.deepEqual(state.sites, { 'ef-omnea': 'https://www.omnea.co/' });
  assert.deepEqual(rounds.map((r) => (r.portfolio || []).join()).sort(), ['', 'ef-omnea']);
  const { finalizeCompanies } = require('../src/finalize');
  const out = finalizeCompanies(list, { sites: state.sites });
  assert.deepEqual(out.map((c) => [c.website, c.websiteVia]), [['', undefined], ['https://www.omnea.co/', 'Tech.eu']]);
  assert.equal(applyFunding(out, state), 1);
  assert.equal(out[1].rounds.length, 1);
  assert.equal(finalizeCompanies(out)[1].website, '', 'taken back when the match is');
});

test('websites: no mail filters, no advertising tags, one address', () => {
  const { cleanWebsite } = require('../src/clean');
  assert.equal(cleanWebsite('https://urldefense.com/v3/__http:/www.ventriject.com__;!!Prj2KelAwpywYnARIQsmmHCn!McBq$'), 'http://www.ventriject.com');
  assert.equal(cleanWebsite('https://a.co/x?utm_source=yc&utm_medium=directory'), 'https://a.co/x');
  assert.equal(cleanWebsite('https://a.co/?id=4&gclid=abc#top'), 'https://a.co/?id=4#top');
  assert.equal(cleanWebsite('https://play.google.com/store/apps/details?id=com.a&hl=en'), 'https://play.google.com/store/apps/details?id=com.a&hl=en');
  assert.equal(cleanWebsite('https://www.kawadarobot.co.jp/\n\nhttps://monoist.jp/a'), 'https://www.kawadarobot.co.jp/');
});

test('funding: rounds of the domain\'s earlier owner are left out', () => {
  const c = [{ id: 'yc-sift', source: 'yc', name: 'Sift', website: 'https://sift.com', founded: 2011 }];
  const r = (date) => ({ id: date, date, stage: 'Seed', amountEur: 1, investors: [], url: 'https://funding.tech.eu/deals/x' });
  assert.equal(applyFunding(c, { linked: { 'sift.com': { url: '', rounds: [r('2013-01-01'), r('1999-10-01'), r('1998-01-01')] } } }), 1);
  assert.deepEqual(c[0].rounds.map((x) => x.date), ['2013-01-01']);
});

test('names: all that a startup goes by', () => {
  const { namesOf } = require('../src/clean');
  const n = (name, formerNames) => namesOf({ name, formerNames });
  assert.deepEqual(n('Luciq (formerly Instabug)', ['Instabug']), ['Luciq (formerly Instabug)', 'Luciq', 'Instabug']);
  assert.deepEqual(n('Fermyon (dba ShoppinPal)'), ['Fermyon (dba ShoppinPal)', 'Fermyon', 'ShoppinPal']);
  assert.deepEqual(n('Tressed DBA The Weave Outlet'), ['Tressed DBA The Weave Outlet', 'Tressed', 'The Weave Outlet']);
  assert.deepEqual(n('Playpath fka Segue', ['Segue']), ['Playpath fka Segue', 'Playpath', 'Segue']);
  for (const same of ['EX-IQ', 'Ex-Human', 'EX-Fusion', 'Akasa', 'Omnea', 'BAM (New York)']) assert.deepEqual(n(same), [same]);
});

test('"Acme" and "Acme AI": one on the same website or the same work, never by the name alone', () => {
  const { sameWork, applyFunding } = require('../src/funding');
  const list = [
    { id: 'sosv-zenithon', source: 'sosv', name: 'Zenithon', website: 'https://zenithon.ai', country: 'United Kingdom' },
    { id: 'plugandplay-lovys-fr', source: 'plugandplay', name: 'Lovys', website: 'https://lovys.fr', websiteMovedTo: 'lovys.com', country: 'France', sameAs: ['techstars-lovys'] },
    { id: 'techstars-lovys', source: 'techstars', name: 'Lovys', website: 'https://lovys-insurance.com', country: 'France', sameAs: ['plugandplay-lovys-fr'] },
  ];
  const index = indexPortfolio(list);
  assert.equal(confirm({ name: 'Zenithon AI', website: 'https://www.zenithon.ai/', country: 'United Kingdom' }, index), 'zenithon.ai');
  assert.equal(confirm({ name: 'Zenithon AI', website: 'https://zenithon-games.com', country: 'United Kingdom' }, index), '');
  assert.equal(confirm({ name: 'Lovys', website: 'https://lovys.com', country: 'Portugal' }, index), 'lovys.fr', 'the address it moved to');
  assert.equal(confirm({ name: 'Other', website: 'https://lovys.com', country: 'France' }, index), '');

  const eic = { source: 'eic', name: 'Defacto Technologies', country: 'France', description: 'A paradigm change for system-on-chip design', tags: [] };
  assert.equal(sameWork({ name: 'Defacto', country: 'France', city: 'Paris', description: 'Working capital loans for shops', sectors: ['Fintech'] }, eic), false);
  assert.equal(sameWork({ name: 'Defacto', country: 'France', city: 'Paris', description: 'Tools for chip design', sectors: [] }, eic), true);

  const round = { id: '1', date: '2026-01-05', stage: 'Seed', amountEur: 1e6, investors: [], url: 'https://funding.tech.eu/deals/1' };
  assert.equal(applyFunding(list, { linked: { 'lovys.fr': { rounds: [round] } } }), 2);
  assert.deepEqual(list.map((c) => (c.rounds || []).length), [0, 1, 1], 'also on the same startup at another accelerator');
});

test('investors: a name to look up, or only "existing shareholders", which is kept apart', () => {
  const { named, isGeneric } = require('../src/funds');
  for (const n of ['British Business Bank', 'Superangels', 'Specialist VC', '2150 VC', '50 Partners', 'US Venture Partners', 'European Investment Bank', 'Venture Friends', 'Founders Fund', 'Angel Invest Ventures', 'Business Finland']) assert.ok(!isGeneric(n), n);
  for (const n of ['six international banks', '50 additional investors', 'existing shareholders', 'venture capital', 'Unnamed American investors', 'company’s founders', 'new investors', 'Family Offices', 'business angles']) assert.ok(isGeneric(n), n);
  const r = named({ investors: ['the NATO Innovation Fund', 'new investors', 'Atomico', 'Atomico', ' existing shareholders '] });
  assert.deepEqual(r, { investors: ['NATO Innovation Fund', 'Atomico'], unnamedInvestors: ['new investors', 'existing shareholders'] });
  assert.deepEqual(named(r), r, 'the same again the second time');
  assert.deepEqual(named({ investors: ['Atomico'] }), { investors: ['Atomico'] });
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/funding.json'), 'utf8'));
  assert.deepEqual(all.flatMap((x) => x.investors).filter(isGeneric), []);
  assert.ok(all.filter((x) => (x.unnamedInvestors || []).length).length > 300, 'and nothing is lost');
});

test('one investor written in several ways is one investor, look-alikes stay apart', () => {
  const { investorKey, oneSpelling, buildFunds } = require('../src/funds');
  const same = (...l) => assert.equal(new Set(l.map(investorKey)).size, 1, l.join(' = '));
  same('EIFO', 'Danish Export and Investment Fund (EIFO)', 'The Export and Investment Fund of Denmark (EIFO)', 'Danmarks Eksport- og Investeringsfond (EIFO)');
  same('Point Nine', 'Point Nine Capital'); same('Earlybird', 'Earlybird VC', 'Earlybird Venture Capital'); same('GV', 'Google Ventures', 'GV (Google Ventures)');
  same('Heartfelt', 'APX', 'Heartfelt (formerly APX)'); same('SPRIND', 'SPRIN-D', 'The German Federal Agency for Disruptive Innovation (SPRIND)'); same('Axon Partners Group', 'Axon Partners');
  const apart = (a, b) => assert.notEqual(investorKey(a), investorKey(b), `${a} is not ${b}`);
  apart('ACT Venture Partners', 'Act Venture Capital'); apart('Kindred Capital', 'Kindred Ventures'); apart('Foresight Group', 'Foresight Ventures'); apart('Triple Point', 'TriplePoint Capital');
  apart('Founders Fund', 'Founders Capital'); apart('EQT', 'EQT Ventures'); apart('Bpifrance', 'Burda Principal Investments (BPI)'); apart('BGV (Benhamou Global Ventures)', 'BioGeneration Ventures'); apart('a16z', 'a16z Speedrun');
  const r = (id, investors) => ({ id, company: id, date: '2026-01-01', sectors: [], investors });
  const list = oneSpelling([r('a', ['Point Nine', 'Point Nine Capital']), r('b', ['Point Nine']), r('c', ['Point Nine Capital', 'Else'])]);
  assert.deepEqual(list.map((x) => x.investors), [['Point Nine'], ['Point Nine'], ['Point Nine', 'Else']]);
  assert.equal(buildFunds(list, { min: 1 })[0].rounds, 3);
});

test('a new firm on an old address: its rounds are not put on the older startup', () => {
  const { applyFunding, syncFunding } = require('../src/funding');
  const spott = [
    { id: 'eic-spott', source: 'eic', name: 'Spott', website: 'https://spott.io', country: 'Belgium', description: '' },
    { id: 'yc-spott', source: 'yc', name: 'Spott', website: 'https://spott.io', country: 'Belgium', description: '' },
  ];
  const state = { linked: { 'spott.io': { url: 'https://funding.tech.eu/companies/spott-bb3a8e5c', rounds: [{ id: 'a', date: '2026-09-22', stage: 'Series A', amountEur: 1, investors: [], url: 'u' }] } } };
  applyFunding(spott, state);
  assert.deepEqual(spott.map((c) => (c.rounds || []).length), [0, 1]);
  assert.equal(typeof syncFunding, 'function');
});

test('two startups looked up as different ones are not joined by their address', () => {
  const { finalizeCompanies } = require('../src/finalize');
  const out = finalizeCompanies(['eic', 'yc'].map((source) => ({ id: `${source}-spott`, source, name: 'Spott', website: 'https://spott.io', country: 'Belgium', description: source === 'eic' ? 'Videos you can shop in' : 'Software for recruiters', founders: [], tags: [], year: source === 'eic' ? 2018 : 2025 })));
  assert.deepEqual(out.map((c) => [c.alsoIn, c.sameAs]), [[[], undefined], [[], undefined]]);
});

test('an investor card: habits counted from its rounds', () => {
  const { buildFunds } = require('../src/funds');
  const r = (company, date, stage, amountEur, investors, country = 'Turkey') => ({ id: company + date, company, companyId: company, country, city: '', sectors: ['Gaming'], stage, amountEur, investors, date, url: 'u' });
  const rounds = [
    r('A', '2024-02-01', 'Seed', 1e6, ['e2vc', 'Moon Active']), r('A', '2025-06-01', 'Series A', 9e6, ['Accel']),
    r('B', '2024-03-01', 'Seed', 2e6, ['e2vc']), r('C', '2024-04-01', 'Seed', 3e6, ['e2vc']), r('D', '2026-11-01', 'Seed', 4e6, ['500 Emerging Europe']),
  ];
  const funds = buildFunds(rounds, { min: 1 });
  const f = funds.find((x) => /e2vc|500 Emerging/i.test(x.name));
  assert.equal(f.rounds, 4, 'e2vc under both its names');
  assert.equal(f.startups, 4);
  assert.equal(funds.find((x) => x.name === 'Accel').home.country, 'United States');
});

test('dates of organisers: complete, in order, with a page to check, and first over the conference list', () => {
  const { OFFICIAL, isOfficial, parseOfficial, TYPES } = require('../src/events');
  const day = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  assert.equal(new Set(OFFICIAL.map((e) => e.id)).size, OFFICIAL.length, 'one id each');
  for (const e of OFFICIAL) {
    assert.ok(TYPES.includes(e.type) && e.name && e.source, e.id);
    assert.match(e.url, /^https:\/\//, e.id);
    for (const k of ['start', 'end', 'deadline']) assert.ok(!e[k] || (day.test(e[k]) && !Number.isNaN(Date.parse(e[k]))), `${e.id} ${k}`);
    assert.ok((e.start || e.deadline) && e.start <= e.end && day.test(e.checked), e.id);
  }
  const mine = parseOfficial([{ type: 'summit', name: 'Acme Summit 2027', url: 'https://acme.io', by: 'Acme', start: '2027-05-04', checked: '2026-12-24' }]);
  assert.deepEqual([mine[0].id, mine[0].end, mine[0].mode], ['official-acme-summit-2027-2027-05', '2027-05-04', '']);
  assert.ok(isOfficial({ name: 'Acme Summit', start: '2027-05-05' }, mine));
  assert.ok(!isOfficial({ name: 'Acme Summit', start: '2028-05-05' }, mine), 'the year after is another event');
});

test('a web address standing where a company name belongs becomes a name', () => {
  assert.equal(nameOf('http://www.mynet.com'), 'Mynet');
  assert.equal(nameOf('https://acme-labs.io/'), 'Acme-labs');
  for (const same of ['Booking.com', 'Getir', 'web.ai']) assert.equal(nameOf(same), same);
  assert.equal(nameOf(null), '');
});
