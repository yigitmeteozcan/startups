const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { writeBriefs, updateBriefs } = require('../src/brief');
const { buildLive } = require('../src/live');
const Morning = require('../docs/morning.js');
const Card = require('../docs/fundcard.js');
const M = require('../docs/match.js');

const now = new Date('2026-12-22T12:00:00Z');
const data = {
  companies: [
    { id: 'yc-pay', source: 'yc', name: 'Pay [x](https://evil.example)', description: 'Payments for shops', country: 'Turkey', newSince: '2026-12-20', website: 'https://pay.example' },
    { id: 'yc-old', source: 'yc', name: 'Older', description: 'Payments', country: 'Turkey', newSince: '2026-11-20' },
  ],
  rounds: [
    { date: '2026-12-21', company: 'Bank Co', country: 'France', city: 'Paris', sectors: ['Fintech'], amountEur: 5e6, stage: 'Seed', investors: ['Fund One'], url: 'https://funding.tech.eu/deals/1' },
    { date: '2026-12-21', company: 'Gene Co', country: 'France', sectors: ['Biotech'], amountEur: null, investors: [], url: 'javascript:alert(1)' },
    { date: '2026-10-01', company: 'Past Co', country: 'France', sectors: ['Fintech'], amountEur: 1e6, investors: [], url: 'https://funding.tech.eu/deals/2' },
  ],
  events: [], launches: [], projects: [], raise: null, labels: { yc: 'Y Combinator' },
};

test('briefs: one short page per field, this week only, every line with its date and safe links', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-'));
  fs.mkdirSync(path.join(root, 'docs'));
  writeBriefs(root, { ...data, now });
  const read = (id) => fs.readFileSync(path.join(root, 'docs', Morning.file(id)), 'utf8');
  for (const f of Morning.FIELDS) assert.match(read(f.id), /^# Startup brief/, f.id);
  assert.match(read('all'), /2026-12-21: \*\*Bank Co\*\* \(Paris, France, Fintech\) raised €5M, Seed, from Fund One\. \[source\]\(https:\/\/funding\.tech\.eu\/deals\/1\)/);
  assert.match(read('all'), /Gene Co\*\*.*an undisclosed amount/);
  assert.match(read('fintech'), /Bank Co/);
  assert.doesNotMatch(read('fintech'), /Gene Co/);
  assert.match(read('health'), /Gene Co/);
  assert.doesNotMatch(read('all'), /Past Co|Older|javascript:|\]\(https:\/\/evil/);
  assert.match(read('all'), /Tech\.eu Funding Explorer, CC BY 4\.0/);
  // The same news an hour later: no new file, so no commit for nothing.
  const before = read('all');
  writeBriefs(root, { ...data, now: new Date(now.getTime() + 3600000) });
  assert.equal(read('all'), before);
  fs.rmSync(root, { recursive: true });
});

test('briefs: the ones on the site exist for every field, and both jobs commit them', () => {
  const root = path.join(__dirname, '..');
  assert.equal(typeof updateBriefs, 'function');
  const llms = fs.readFileSync(path.join(root, 'docs/llms.txt'), 'utf8');
  for (const f of Morning.FIELDS) {
    assert.ok(fs.readFileSync(path.join(root, 'docs', Morning.file(f.id)), 'utf8').length > 300, f.id);
    assert.ok(llms.includes(`/startups/${Morning.file(f.id)})`), `llms.txt links ${f.id}`);
    for (const t of f.themes || []) assert.ok(M.THEMES.some((x) => x.id === t), t);
  }
  for (const job of ['update-data.yml', 'update-live.yml']) assert.match(fs.readFileSync(path.join(root, '.github/workflows', job), 'utf8'), /publish\.sh ".*" data .*docs\/brief/);
});

test('every morning: the request names the page, the time and what to leave out, and fits in a link', () => {
  const text = Morning.request({ field: 'fintech', days: 'weekdays', time: '08:00', focus: 'seed in Turkey', zone: 'Europe/Istanbul' });
  assert.match(text, /every weekday at 08:00 \(Europe\/Istanbul\)/);
  assert.match(text, /https:\/\/yigitmeteozcan\.github\.io\/startups\/brief\/fintech\.md/);
  assert.match(text, /seed in Turkey/);
  assert.match(text, /Add no names or numbers of your own/);
  const chat = new URL(Morning.chatgpt(text)), claude = new URL(Morning.claude(text));
  assert.equal(chat.host, 'chatgpt.com');
  assert.equal(chat.searchParams.get('prompt'), text);
  assert.equal(claude.host, 'claude.ai');
  assert.equal(claude.searchParams.get('q'), text);
  assert.ok(chat.href.length < 4000);
});

test('live bar: every kind of news takes its turn, and nothing else fills an empty week', () => {
  const day = '2026-12-21';
  const input = {
    ...data, now,
    launches: [{ name: 'Tool', summary: 'Does a thing', launchedAt: day, score: 5 }, { name: 'Long ago', summary: 'x', launchedAt: '2026-10-01' }],
    projects: [{ name: 'Proj', event: 'Some Hackathon 2026', result: 'winner', pushedAt: day, score: 3 }, { name: 'Asleep', event: 'Other', result: 'winner', pushedAt: '2026-10-01' }],
    raise: { startups: [{ company: 'Next Co', country: 'Spain', chance: 30, times: 5 }] },
    movers: { stars: [{ id: 'yc-star', company: 'Star Co', repo: 'star/tool', gain: 1200, days: 1 }, { id: 'yc-quiet', company: 'Quiet Co', repo: 'quiet/tool', gain: 3, days: 7 }], talk: [{ id: 'yc-talk', company: 'Talk Co', points: 90, stories: [{ title: 'A story' }] }], hiring: [{ id: 'yc-jobs', company: 'Jobs Co', country: 'Chile', roles: 4 }] },
    game: { days: { [now.toISOString().slice(0, 10)]: [{}, { year: 2015, text: 'Boxes for ships' }] } },
  };
  const { items } = buildLive(input);
  const kinds = items.map((x) => x.type);
  for (const k of ['added', 'round', 'launch', 'project', 'raise', 'total', 'morning', 'card', 'mover', 'play']) assert.ok(kinds.includes(k), k);
  assert.equal(kinds[0], 'mover', 'what happened today comes first');
  assert.ok(kinds.indexOf('round') < kinds.indexOf('raise'), 'what happened comes before what may happen');
  const texts = items.map((x) => x.text);
  assert.ok(texts.includes('Next Co from Spain may raise soon: 5 times the usual chance'));
  assert.ok(texts.includes('Proj, a winner of Some Hackathon 2026, is still building'));
  assert.ok(texts.includes('Star Co’s “tool” got 1,200 GitHub stars in 1 day'));
  assert.ok(texts.includes('Jobs Co from Chile started hiring: 4 open jobs'));
  assert.ok(texts.includes('2015: “Boxes for ships.” Would you have backed it?'));
  assert.ok(!texts.some((t) => /Long ago|Asleep|Quiet Co/.test(t)));
  assert.equal(buildLive({ now, launches: input.launches, raise: input.raise }).items.length, 0);
  // The bar only opens pages of this site, and knows every kind.
  const js = fs.readFileSync(path.join(__dirname, '../docs/live.js'), 'utf8');
  const inSite = new RegExp(js.match(/\(\/(\^.+?\$)\/\w*\.test\(/)[1]);
  for (const x of items) {
    assert.match(x.url, inSite, x.url);
    assert.ok(new RegExp(`\\b${x.type}: "`).test(js), x.type);
  }
  assert.doesNotMatch('https://evil.example/', inSite);
});

test('fund card: the type follows from the counts, the rank counts ties once', () => {
  const f = (o) => ({ name: 'F', rounds: 10, themes: [['saas', 2]], countries: [['Germany', 3], ['France', 3]], stages: [], accelerated: 0, with: [], ...o });
  const type = (o) => Card.kind(f(o), Date.UTC(2026, 11, 22))[0];
  assert.equal(type({ rounds: 100 }), 'The marathon runner');
  assert.match(Card.kind(f({ rounds: 100 }), Date.UTC(2026, 11, 22))[1], /one every 11 days/);
  assert.equal(type({ accelerated: 5 }), 'The accelerator’s friend');
  assert.equal(type({ stages: [['series-b', 4], ['seed', 1]] }), 'The heavyweight');
  assert.equal(type({ themes: [['health', 8]] }), 'The specialist');
  assert.equal(type({ stages: [['seed', 5]] }), 'The early bird');
  assert.equal(type({ countries: [['Germany', 9]] }), 'The local hero');
  assert.equal(type({}), 'The all-rounder');
  const funds = [f({ rounds: 9 }), f({ rounds: 9 }), f({ rounds: 5 })];
  assert.deepEqual(funds.map((x) => Card.rank(x, funds)), [1, 1, 3]);
  for (const x of require('../data/funds.json')) {
    const [name, why] = Card.kind(x);
    assert.ok(name && !/undefined|NaN|Infinity/.test(why), `${x.name}: ${why}`);
    assert.ok(Card.post(x, funds).length < 420);
  }
});
