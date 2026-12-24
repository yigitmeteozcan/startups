const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { buildFeed, writeFeed } = require('../src/feed');
const F = require('../docs/follow');
const M = require('../docs/match');

const now = new Date('2026-12-22T09:15:00Z');
const companies = [
  { id: 'yc-acme', name: 'Acme', source: 'yc', country: 'Türkiye', year: 2026, tags: ['Fintech', 'Payments'], description: 'Payments for small shops.', newSince: '2026-12-21' },
  { id: 'yc-old', name: 'Old Co', source: 'yc', country: 'Germany', year: 2020, tags: ['Climate'], description: 'Solar panels.', firstSeen: '2026-12-20' },
  { id: 'yc-gone', name: 'Gone', source: 'yc', newSince: '2026-12-21', listed: false },
];
const rounds = [
  { id: 'R1', date: '2026-12-20', company: 'Solar GmbH', country: 'Germany', sectors: ['Energy', 'Climate Tech'], stage: 'Seed', amountEur: 3e6, investors: ['Index Ventures', 'Angel A'], url: 'https://funding.tech.eu/deals/R1' },
  { id: 'R2', date: '2026-12-21', company: 'Old Co', country: 'Germany', sectors: ['Climate Tech'], stage: 'Series A', amountEur: 9e6, investors: ['index ventures'], url: 'https://funding.tech.eu/deals/R2', portfolio: ['yc-old'], accelerators: ['yc'] },
  { id: 'R0', date: '2026-10-01', company: 'Long ago', country: 'Germany', sectors: [], stage: '', amountEur: 1e6, investors: [], url: 'https://funding.tech.eu/deals/R0' },
];
const news = [{ startup: 'yc-old', company: 'Old Co', date: '2026-12-19', title: 'Old Co opens in Berlin', url: 'https://news.example/1' }];
const events = [
  { id: 'c1', type: 'accelerator', name: 'Climate call', deadline: '2027-01-10', start: '', firstSeen: '2026-12-20', url: 'https://call.example', country: 'Germany' },
  { id: 'h1', type: 'hackathon', name: 'Hack', start: '2027-01-10', deadline: '', firstSeen: '2026-12-20', url: 'https://hack.example' },
];
const input = { companies, rounds, news, events, now };

test('feed: the last 30 days, newest first, one line per thing', () => {
  const { items } = buildFeed(input);
  assert.deepEqual(items.map((i) => i.id).sort(), [items.find((i) => i.kind === 'news').id, 'e-c1', 'r-R1', 'r-R2', 's-yc-acme'].sort());
  assert.deepEqual(items.map((i) => i.added.slice(0, 10)), [...items.map((i) => i.added.slice(0, 10))].sort().reverse());
  const r2 = items.find((i) => i.id === 'r-R2');
  assert.deepEqual([r2.startup, r2.sources, r2.amountEur], ['yc-old', ['yc'], 9e6], 'a round points at the startup here');
  assert.ok(items.every((i) => Object.values(i).every((v) => v !== '' && v !== null)), 'no empty fields');
});

test('feed: later builds keep when a line was added, and stamp only what is new', () => {
  const first = buildFeed(input);
  const later = buildFeed({ ...input, previous: first, now: new Date('2026-12-22T15:30:00Z'), rounds: [...rounds, { ...rounds[0], id: 'R3', date: '2026-12-15', company: 'Late report' }] });
  const at = (f, id) => f.items.find((i) => i.id === id).added;
  assert.equal(at(later, 'r-R1'), at(first, 'r-R1'));
  assert.equal(at(later, 'r-R3'), '2026-12-22T15:30Z', 'a round reported late is new when it arrives');
});

test('feed: written one line per item, and read back on the next build', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'feed-'));
  writeFeed(dir, input);
  const text = fs.readFileSync(path.join(dir, 'feed.json'), 'utf8');
  assert.equal(text.trim().split('\n').length, JSON.parse(text).items.length + 2);
  writeFeed(dir, { ...input, now: new Date('2026-12-22T18:00:00Z') });
  assert.equal(fs.readFileSync(path.join(dir, 'feed.json'), 'utf8'), text, 'nothing new, same file');
});

test('following a thesis, an investor and saved startups', () => {
  const { items } = buildFeed(input);
  const thesis = M.toParam(M.parseThesis('climate in Germany').thesis);
  const state = F.clean({ theses: [thesis, thesis, ''], investors: ['Index Ventures'], junk: 1 });
  assert.equal(state.theses.length, 1);
  const v = F.boxes(items, state, { saved: ['yc-old'], now });
  const ids = (kind) => v.list.find((b) => b.kind === kind).items.map((i) => i.id);
  assert.deepEqual(ids('thesis').sort(), ['r-R1', 'r-R2']);
  assert.deepEqual(ids('investor').sort(), ['r-R1', 'r-R2'], 'upper and lower case do not matter');
  assert.equal(ids('saved').length, 2, 'its round and its press');
  assert.equal(v.you.items.length, 3, 'a line that matches twice is shown once');
  assert.equal(v.you.unread, 3);
  assert.equal(v.why.get('r-R2').length, 3);
  const seed = F.clean({ theses: [M.toParam(M.parseThesis('seed climate in Germany').thesis)] });
  const open = [{ ...items.find((i) => i.id === 'r-R1'), stage: '' }, items.find((i) => i.id === 'r-R1'), items.find((i) => i.id === 'r-R2')];
  assert.deepEqual([...F.boxes(open.slice(0, 1), seed, { now }).why.values()][0], ['May fit “Seed · Climate & energy · Germany”: stage not known'], 'no stage reported: nothing is claimed');
  assert.match([...F.boxes(open.slice(1), seed, { now }).why.values()][0][0], /^Fits “Seed/);
  assert.equal(F.boxes(open.slice(1), seed, { now }).you.items.length, 1, 'a Series A is not a seed round');
});

test('unread: one line, everything, and what arrives afterwards', () => {
  const first = buildFeed(input);
  const base = { investors: ['Index Ventures'] };
  const unread = (feed, s) => F.boxes(feed.items, F.clean({ ...base, ...s }), { now }).you.unread;
  assert.equal(unread(first, {}), 2);
  assert.equal(unread(first, { read: ['r-R1'] }), 1);
  const since = F.newest(first.items);
  assert.equal(unread(first, { since }), 0);
  const later = buildFeed({ ...input, previous: first, now: new Date('2026-12-22T09:16:00Z'), rounds: [...rounds, { ...rounds[0], id: 'R4' }] });
  assert.equal(unread(later, { since }), 1);
});

test('a broken or empty stored value is an empty list', () => {
  for (const raw of [null, 5, 'x', [], { theses: 'a', investors: [1, null], since: 'yesterday', read: {} }]) assert.deepEqual(F.clean(raw), { theses: [], investors: [], places: [], since: '', read: [] });
  assert.equal(F.boxes([], F.clean(null), { now }).you.unread, 0);
});

test('following a founder mafia: what happens to the startups of people who left', () => {
  const alumni = [
    { name: 'A', id: 'yc-old', startup: 'Old Co', country: 'Germany', at: [{ slug: 'stripe' }, { slug: 'google', intern: true }] },
    { name: 'B', startup: 'Solar GmbH', country: 'Germany', at: [{ slug: 'n26' }] },
    { name: 'C', id: 'yc-acme', startup: 'Acme', country: 'Türkiye', at: [{ slug: 'stripe' }], thin: true },
  ];
  const { items } = buildFeed({ ...input, alumni });
  const left = Object.fromEntries(items.filter((i) => i.left).map((i) => [i.id, i.left.join()]));
  assert.deepEqual([left['r-R2'], left['r-R1'], left['s-yc-acme'], Object.keys(left).length], ['stripe', 'n26', undefined, 3], 'the round and the story of Old Co, the round of a startup in no portfolio; no interns, nobody who is not counted');
  const state = F.clean({ places: ['stripe:Stripe', 'stripe:Stripe', 'no name', 'n26:N26'] });
  assert.deepEqual(state.places, ['stripe:Stripe', 'n26:N26']);
  const { list, you, why } = F.boxes(items, state, { now });
  assert.deepEqual(list.map((b) => [b.name, b.items.length]), [['Ex-Stripe', 2], ['Ex-N26', 1]]);
  assert.equal(you.items.length, 3);
  assert.deepEqual(why.get('r-R2'), ['Founder left Stripe']);
  assert.deepEqual(F.clean({ investors: ['X'] }).places, [], 'a list kept before mafias could be followed');
});
