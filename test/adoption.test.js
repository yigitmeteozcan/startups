// npm downloads and trending models on Hugging Face, for the board of movers.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { updateDownloads, readModels, ownerOf } = require('../src/adoption');
const { facts } = require('../src/movers');

const c = (id, name, more = {}) => ({ id, source: 'yc', name, website: `https://${id}.example`, description: 'Tools', country: 'Chile', ...more });
const NOW = Date.UTC(2026, 11, 22);
const pack = (name, repository, weekly = 5000) => ({ package: { name, links: { repository } }, downloads: { weekly } });
const days = (...weeks) => ({ downloads: weeks.flatMap((w) => Array(7).fill({ downloads: w / 7 })) });

test('the account of a repository address', () => {
  assert.deepEqual(['git+https://github.com/Acme/tool.git', 'git@github.com:Acme/x.git', 'https://gitlab.com/acme/x', undefined].map(ownerOf), ['acme', 'acme', '', '']);
});

test('downloads: only packages from the startup’s own repositories, the main one speaks for it, looked up once a month', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'npm-'));
  const owners = new Map([['acme', c('a', 'Acme')], ['flat', c('f', 'Flat')], ['bare', c('b', 'Bare')]]);
  const asked = [];
  const fetchFn = async (url) => {
    asked.push(url);
    if (url.includes('/-/v1/search')) {
      const text = new URL(url).searchParams.get('text');
      return { ok: true, json: async () => ({ objects: { acme: [pack('acme-main', 'https://github.com/acme/tool'), pack('@acme/side', 'https://github.com/acme/side'), pack('acme-fan', 'https://github.com/fan/x', 9e6)], flat: [pack('flat', 'https://github.com/flat/flat')] }[text] || [] }) };
    }
    const list = decodeURIComponent(url.split('/').slice(6).join('/')).split(',');
    const all = { 'acme-main': days(7000, 7000, 7000, 7000, 14000), '@acme/side': days(700, 700, 700, 700, 7000), flat: days(7000, 7000, 7000, 7000, 7100) };
    const one = (n) => ({ package: n, ...all[n] });
    return { ok: true, json: async () => (list.length === 1 ? one(list[0]) : Object.fromEntries(list.map((n) => [n, one(n)]))) };
  };
  const run = () => updateDownloads({ rootDir, owners, repos: ['acme/tool', 'flat/flat'], facts, most: 9, now: NOW, fetchFn, pause: 0 });
  const d = await run();
  assert.deepEqual(d.rows.map((x) => [x.id, x.package, x.before, x.week, x.percent]), [['a', 'acme-main', 7000, 14000, 100]]);
  assert.equal(d.rows[0].line.length, 5);
  assert.equal(d.asked, 2, 'an account without a repository is not asked about');
  assert.ok(!asked.some((u) => /fan/.test(u)));
  const n = asked.length;
  assert.equal((await run()).asked, 0);
  assert.ok(asked.slice(n).every((u) => u.includes('api.npmjs.org')), 'known packages are not searched again');
});

test('models: the organisation has to carry the startup’s name', async () => {
  const model = (id, likes) => ({ id, likes, downloads: 10, trendingScore: likes, createdAt: '2026-12-01T00:00:00Z' });
  const fetchFn = async (url) => {
    const org = url.match(/organizations\/([^/]+)\//);
    if (org) return { 'Acme-Labs': { ok: true, json: async () => ({ fullname: 'Acme Labs' }) }, GEM: { ok: true, json: async () => ({ fullname: 'GEM benchmark' }) } }[org[1]] || { ok: false, status: 404 };
    return { ok: true, json: async () => (url.includes('/models') ? [model('someone/x', 99), model('Acme-Labs/one', 50), model('Acme-Labs/two', 20)] : url.includes('/datasets') ? [model('GEM/data', 5)] : [model('person/app', 4)]) };
  };
  const rows = await readModels({ owners: new Map([['acme-labs', c('a', 'Acme')]]), sites: new Map([['gem.com', [c('g', 'Gem')]], ['person.ai', [c('p', 'Person')]]]), facts, most: 9, fetchFn });
  assert.deepEqual(rows.map((x) => [x.id, x.item, x.rank, x.more, x.itemUrl]), [['a', 'Acme-Labs/one', 2, 1, 'https://huggingface.co/Acme-Labs/one']]);
  assert.ok(!('heat' in rows[0]));
});
