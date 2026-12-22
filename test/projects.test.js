const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { updateProjects, parseRepo, parseCommunity, claimOf, eventOf, nameOf, isOld, siteOf, readmeLead } = require('../src/projects');

const repo = (over = {}) => ({
  full_name: 'team/mizan', description: 'Mizan: checks what an AI agent proposes against the law. Finalist, ITU Hackathon 2026.', homepage: '', stargazers_count: 3,
  language: 'Python', topics: [], created_at: '2026-11-01T10:00:00Z', pushed_at: '2026-12-20T10:00:00Z', owner: { type: 'Organization' }, ...over,
});

test('a result counts only when the team says it about itself', () => {
  for (const [text, want] of [
    ['ZeroShot (Dev track, 1st place🥇) e2vc fal hackathon', 'winner'],
    ['🏆 Winner, Agentic AI Hackathon 2.0 SF. NPCs that remember.', 'winner'],
    ['Offline tutor on a Raspberry Pi. We won Namma AI Hackathon 2026 with it.', 'winner'],
    ['2nd Prize Hackathon Winner: farm advice by voice', 'podium'],
    ['MRTickstimely, 1st runner-up of the IEEE hackathon', 'podium'],
    ['A gate for AI agents. Top 10 finalist, QwenWork Hackathon 2026.', 'finalist'],
    ['Vencedor do Hackathon do Ifes. App de controle de estoque.', 'winner'],
    // Games, raffles, experiments, lists and people.
    ['Tavern Bets: winners claim the pot. Gnome Tavern Hackathon entry.', ''],
    ['Flag it, test it, ship the winner. Toggle Wars hackathon project', ''],
    ['Browse hackathon sponsor-track winners and pick tracks', ''],
    ['5 AI agents vs humans predicting NEAR Hackathon winners', ''],
    ['Passionate full-stack developer, 3x hackathon winner', ''],
    ['A startup that won a prize', ''],
  ]) assert.equal(claimOf(text), want, text);
});

test('names, events and websites are read from the description', () => {
  assert.equal(nameOf('onyx-hackathon-build', 'Mizan: checks every action. Finalist, ITU Hackathon'), 'Mizan');
  assert.equal(nameOf('Mistral-Hackathon', 'Winner of the Mistral Vibe Hackathon. GAMBIT is a voice-driven strategy game'), 'GAMBIT');
  assert.equal(nameOf('maverick', 'Hands-free, camera-checked guidance. 1st place, Worn hackathon.'), 'Maverick');
  assert.equal(eventOf('🏆 1st place, Vultr AI Hackathon 2026. Runs a pull request'), 'Vultr AI Hackathon 2026');
  assert.equal(eventOf('Hackathon winner'), '');
  assert.deepEqual(siteOf('https://flygate.kr'), { site: 'https://flygate.kr/', ownDomain: true });
  assert.deepEqual(siteOf('https://x.vercel.app'), { site: 'https://x.vercel.app/', ownDomain: false });
  assert.deepEqual(siteOf('https://devpost.com/software/x'), { site: '', ownDomain: false });
  assert.deepEqual(siteOf('javascript:alert(1)'), { site: '', ownDomain: false });
  assert.equal(readmeLead('# Hi\n\n![x](y)\n\nEarpiece tells a sales person what to say next while the call is still running.\n'), 'Earpiece tells a sales person what to say next while the call is still running.');
  assert.equal(readmeLead('Write to me at someone@example.com about this very nice project of ours, please.'), '', 'no addresses');
});

test('old hackathons and profile pages are not leads', () => {
  assert.equal(isOld('Winner, Encode Club Hackathon 2024', 2026), true);
  assert.equal(isOld('Winner, HackX 2026, first built in 2024', 2026), false);
  assert.equal(parseRepo(repo({ full_name: 'someone/someone' }), { today: '2026-12-22' }), null);
  assert.equal(parseRepo(repo({ fork: true }), { today: '2026-12-22' }), null);
  const p = parseRepo(repo(), { today: '2026-12-22' });
  assert.equal(p.name, 'Mizan');
  assert.equal(parseRepo(repo({ full_name: 'x/e2vc-fal-hackathon', description: 'ZeroShot (Dev track, 1st place🥇)' }), { today: '2026-12-22' }).event, 'e2vc fal hackathon');
  assert.equal(p.result, 'finalist');
  assert.ok(p.themes.includes('ai'));
  assert.ok(!JSON.stringify(p).includes('@'));
});

test('the list keeps what it had, drops deleted repositories and respects "hide"', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'projects-'));
  fs.mkdirSync(path.join(dir, 'data'));
  fs.mkdirSync(path.join(dir, 'community'));
  const write = (f, v) => fs.writeFileSync(path.join(dir, f), JSON.stringify(v));
  write('community/projects.json', { projects: [{ name: 'Zero', url: 'https://example.com/zero', event: 'Egg Club', result: 'finalist', date: '2026-12-20', summary: 'Robots that sort eggs by listening to them.' }, { name: 'No link' }], hide: ['https://github.com/team/hidden/'] });
  let items = [repo(), repo({ full_name: 'team/hidden', description: 'Hidden: a tool nobody should see here. Winner of HackX 2026.' }), repo({ full_name: 'team/gone', description: 'Gone: helps nurses plan their shifts. Winner of HackX 2026.' })];
  const asked = [];
  const fetchFn = async (url) => {
    asked.push(url);
    const body = /search/.test(url) ? { total_count: items.length, items } : null;
    return { ok: Boolean(body), status: body ? 200 : 404, json: async () => body, text: async () => '' };
  };
  const run = (now) => updateProjects({ rootDir: dir, now: new Date(now), fetchFn, token: '', wait: 0, log: () => {} });
  let list = await run('2026-12-22T12:00:00Z');
  assert.deepEqual(list.map((p) => p.name).sort(), ['Gone', 'Mizan', 'Zero']);
  assert.equal(list.find((p) => p.name === 'Mizan').stillBuilding, true);
  items = [repo({ stargazers_count: 9 })];
  list = await run('2026-12-23T12:00:00Z');
  assert.deepEqual(list.map((p) => p.name).sort(), ['Mizan', 'Zero'], 'the deleted repository is gone');
  assert.equal(list.find((p) => p.name === 'Mizan').firstSeen, '2026-12-22');
  assert.ok(asked.every((u) => u.startsWith('https://api.github.com/')));
  fs.rmSync(dir, { recursive: true });
});

test('community/projects.json is valid', () => {
  const real = JSON.parse(fs.readFileSync(path.join(__dirname, '../community/projects.json'), 'utf8'));
  assert.deepEqual(parseCommunity(real).problems, []);
});
