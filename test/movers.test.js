// Who is moving: new stars on GitHub, stories on Hacker News, new job ads.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { updateMovers, questions, starRows, keepStars, hiringRows, keepHiring, githubNames } = require('../src/movers');
const N = require('../docs/note');

const now = Date.UTC(2026, 11, 22, 9);
const c = (id, more = {}) => ({ id, source: 'yc', name: 'Acme', year: 2024, website: 'https://acme.com', description: 'Tools', country: 'Chile', social: {}, sourceUrl: `https://www.ycombinator.com/companies/${id.slice(3)}`, ...more });
const repo = (full_name, stars, created = '2020-01-01T00:00:00Z') => [full_name, { full_name, html_url: `https://github.com/${full_name}`, description: ':rocket: A tool', stargazers_count: stars, created_at: created }];

test('GitHub names come from real profile links, and the questions stay short', () => {
  const by = githubNames([c('yc-a', { social: { github: 'https://github.com/Acme-Labs/tool' } }), c('yc-b', { social: { github: 'https://github.com/orgs/x' } }), c('yc-c', { social: { github: 'https://evil.example/github' } })]);
  assert.deepEqual([...by.keys()], ['acme-labs']);
  const q = questions(Array.from({ length: 60 }, (_, i) => `some-startup-${i}`));
  assert.ok(q.length > 4 && q.every((x) => x.length <= 256));
});

test('stars: only what was counted is new; a young repository counts from its first day', () => {
  const owners = new Map([['acme', c('yc-a')], ['beta', c('yc-b', { name: 'Beta' })], ['gamma', c('yc-c', { name: 'Gamma' })]]);
  const repos = new Map([repo('acme/tool', 1300), repo('beta/new', 90, '2026-12-12T00:00:00Z'), repo('gamma/old', 5000), repo('else/x', 900)]);
  const rows = starRows(repos, { 'acme/tool': [['2026-12-15', 1000], ['2026-12-20', 1200]] }, owners, now);
  assert.deepEqual(rows.map((x) => [x.id, x.gain, x.days]), [['yc-a', 300, 7], ['yc-b', 90, 10]], 'seen for the first time is not new');
  assert.equal(rows[0].code, 'A tool');
  const kept = keepStars(repos, { 'acme/tool': [['2026-10-01', 1], ['2026-12-22', 1290]] }, now);
  assert.deepEqual(kept['acme/tool'], [['2026-12-22', 1290]], 'the first count of a day stays, old days go');
  assert.deepEqual(kept['gamma/old'], [['2026-12-22', 5000]]);
});

test('hiring: who already was on the first day is not new, who stopped is forgotten', () => {
  const list = [c('yc-a', { isHiring: true, openRoles: 4, teamSize: 9 }), c('yc-b', { isHiring: true }), c('yc-c')];
  assert.deepEqual(keepHiring(list, {}, now), { 'yc-a': '', 'yc-b': '' });
  const kept = keepHiring(list, { 'yc-a': '2026-12-20', 'yc-c': '2026-12-01' }, now);
  assert.deepEqual(kept, { 'yc-a': '2026-12-20', 'yc-b': '2026-12-22' });
  assert.deepEqual(hiringRows(list, { ...kept, 'yc-b': '' }, now).map((x) => [x.id, x.since, x.roles, x.team]), [['yc-a', '2026-12-20', 4, 9]]);
});

test('all of it: a story counts for the owner of the site, and a silent source keeps its last list', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'movers-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const companies = [c('yc-a', { social: { github: 'https://github.com/acme' }, isHiring: true }), c('yc-r', { name: 'Reddit', website: 'https://reddit.com' }), c('yc-n', { name: 'Nothing', website: 'https://bigpaper.com' })];
  const asked = [];
  const answer = (github) => async (url, o) => {
    asked.push([url, o.headers]);
    if (url.startsWith('https://api.github.com/')) return github ? { ok: true, json: async () => ({ items: [repo('acme/tool', 500, '2026-12-10T00:00:00Z')[1]] }) } : { ok: false, status: 403 };
    const hit = (url, points) => ({ title: ' A  story ', url, points, num_comments: 3, created_at_i: now / 1000 - 3600, objectID: '1' });
    return { ok: true, json: async () => ({ hits: [hit('https://blog.acme.com/x', 70), hit('https://old.reddit.com/r/x', 900), hit('https://bigpaper.com/a', 400), hit('https://notacme.com/', 50)] }) };
  };
  const run = (github) => updateMovers({ rootDir, companies, now, fetchFn: answer(github), token: 't', wait: 0, log: () => {} });
  const d = await run(true);
  assert.deepEqual(d.talk.map((x) => [x.id, x.points, x.stories[0].title]), [['yc-a', 70, 'A story']]);
  assert.deepEqual(d.stars.map((x) => [x.id, x.gain]), [['yc-a', 500]]);
  assert.equal(d.hiring.length, 0, 'the first run only takes notes');
  assert.ok(asked.every(([, h]) => h['User-Agent'] === 'open-dataset-sync/1.0'));
  assert.ok(asked.filter(([u]) => !u.startsWith('https://api.github.com/')).every(([, h]) => !h.Authorization), 'the token goes to GitHub only');
  const again = await run(false);
  assert.deepEqual(again.stars.map((x) => x.id), ['yc-a']);
  const say = N.moving({ id: 'x', sameAs: ['yc-a'] }, JSON.parse(fs.readFileSync(path.join(rootDir, 'data/movers.json'), 'utf8'))).map((x) => x.text);
  assert.deepEqual(say, ['+500 GitHub stars in 12 days', '70 points on Hacker News this week']);
});

test('the file on the site: every startup is in the dataset, every link is safe', () => {
  const d = require('../data/movers.json');
  const ids = new Set(require('../data/all.json').map((x) => x.id));
  for (const x of [...d.stars, ...d.talk, ...d.hiring]) assert.ok(ids.has(x.id), x.id);
  for (const u of [...d.stars.map((x) => x.repoUrl), ...d.talk.flatMap((x) => x.stories.map((s) => s.url)), ...d.hiring.map((x) => x.jobsUrl).filter(Boolean)]) assert.match(u, /^https:\/\//);
});

test('rising: unusual for its size, and not what everybody knows', () => {
  const { rising, keepTeams } = require('../src/rising');
  const day0 = Date.parse('2026-11-01T12:00:00Z'), now = Date.parse('2026-12-10T12:00:00Z');
  const co = (id, teamSize, more = {}) => ({ id, name: id, source: 'yc', year: 2025, teamSize, ...more });
  const small = Array.from({ length: 200 }, (_, i) => co(`yc-s${i}`, 5));
  const then = [...small, co('yc-up', 5), co('yc-famous', 5, { isUnicorn: true }), co('yc-old', 5, { year: 2011 }), co('yc-stale', 5)];
  const today = then.map((c) => ({ ...c, teamSize: { 'yc-up': 15, 'yc-famous': 20, 'yc-old': 20, 'yc-stale': 60, 'yc-s1': 6 }[c.id] || c.teamSize }));
  let teams = keepTeams(then, {}, day0);
  teams = keepTeams(today, teams, now);
  assert.deepEqual(teams['yc-up'], [['2026-11-01', 5, 0], ['2026-12-10', 15, 0]]);
  assert.equal(teams['yc-s0'].length, 1, 'a day without news is no line');
  const lists = { downloads: [{ id: 'yc-s2', package: 'a', packageUrl: 'https://www.npmjs.com/package/a', week: 40000, line: [21000, 23000, 18000, 2500, 40000] }, { id: 'yc-s3', package: 'b', packageUrl: 'https://www.npmjs.com/package/b', week: 5000, line: [900, 5200, 800, 5100, 5000] }] };
  const list = rising({ companies: today, lists, teams, now });
  const up = list.find((x) => x.id === 'yc-up').signals[0];
  assert.deepEqual([up.kind, up.from, up.to], ['team', 5, 15]);
  const ids = list.map((x) => x.id);
  assert.ok(!ids.includes('yc-famous') && !ids.includes('yc-old'), 'a unicorn and an old one are no news');
  assert.ok(!ids.includes('yc-s1'), 'one more person is nothing unusual');
  assert.ok(ids.includes('yc-s2') && !ids.includes('yc-s3'), 'downloads against its usual week, not against one bad one');
  assert.ok(list.find((x) => x.id === 'yc-stale').signals[0].oneIn <= 40, 'from 5 to 60 at once: the old number was old');
  // Hiring, but nobody read how many jobs: that is not "none".
  const jobs = keepTeams([co('yc-j', 8, { openRoles: 9, isHiring: true })], keepTeams([co('yc-j', 8, { isHiring: true })], {}, day0), now);
  assert.deepEqual(jobs['yc-j'][0], ['2026-11-01', 8, null]);
  assert.deepEqual(rising({ companies: [co('yc-j', 8, { openRoles: 9, isHiring: true })], lists: {}, teams: jobs, now }), []);
});
