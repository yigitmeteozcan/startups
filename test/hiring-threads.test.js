// "Ask HN: Who is hiring?": whose post is it, and is it the first one in a year?

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { readAsks, whose, nameOf, sitesOf, lineOf, wanted } = require('../src/hiring-threads');

const acme = { id: 'yc-acme', name: 'Acme', website: 'https://acme.dev' }, ashby = { id: 'yc-ashby', name: 'Ashby', website: 'https://ashbyhq.com' }, two = { id: 'a-two', name: 'Two Labs', website: 'https://two.ai' };
const sites = new Map([['acme.dev', [acme]], ['ashbyhq.com', [ashby]], ['two.ai', [two]]]);
const html = (line, link = '') => `${line}<p>${link ? `<a href="${link.replace(/\//g, '&#x2F;')}" rel="nofollow">${link}</a>` : ''} write to jobs@two.ai`;
const mine = (text) => whose(nameOf(lineOf(text)), sitesOf(text), sites);

test('a post belongs to the startup it names and links to', () => {
  assert.equal(mine(html('Acme (YC S24) | Engineer | Berlin', 'https://jobs.acme.dev/x')), acme);
  assert.equal(mine(html('Other Co | Engineer', 'https://jobs.ashbyhq.com/other')), null, 'a job page is not its owner');
  assert.equal(mine(html('Other Co | Engineer', 'https://acme.dev/customers')), null, 'a link alone is not enough');
  assert.equal(mine(html('Two Labs | Engineer')), null, 'a mail address is not a website, and we do not read it');
});

test('what they look for: the jobs and the place, without links and addresses', () => {
  assert.equal(wanted('Acme | https://acme.dev | Founding Engineer (Full-stack) | Berlin | Full-time | me@acme.dev', 'Acme'), 'Founding Engineer (Full-stack) · Berlin');
  assert.equal(wanted('Acme | Two jobs | $100k + equity Acme is building the future of', 'Acme'), 'Two jobs · $100k + equity');
});

test('first in a year: only when none of the eleven earlier threads has the name', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asks-'));
  const now = Date.parse('2026-12-20T00:00:00Z');
  const month = (i) => new Date(Date.UTC(2026, 11 - i, 1, 15));
  const thread = (i) => ({ title: `Ask HN: Who is hiring? (${month(i).toLocaleString('en', { month: 'long', timeZone: 'UTC' })} ${month(i).getUTCFullYear()})`, created_at_i: month(i) / 1000, objectID: String(100 + i) });
  const asked = [];
  let old = html('Two Labs | Engineer | no link this time');
  const fetchFn = async (url) => {
    asked.push(url);
    const id = (url.match(/story_(\d+)/) || [])[1];
    const post = (text, n) => ({ comment_text: text, parent_id: Number(id), created_at_i: now / 1000 - 86400, objectID: `${id}${n}` });
    const hits = !id ? [...Array.from({ length: 14 }, (_, i) => thread(i)), { title: 'Ask HN: Who wants to be hired? (December 2026)', created_at_i: 1, objectID: '9' }]
      : id === '100' ? [post(html('Acme | Engineer', 'https://acme.dev'), 1), post(html('Two Labs | Designer', 'https://two.ai/jobs'), 2), { ...post(html('Acme | a reply', 'https://acme.dev'), 3), parent_id: 5 }]
        : id === '103' ? [post(old, 1)] : [];
    return { ok: true, json: async () => ({ hits }) };
  };
  const read = () => readAsks({ rootDir, sites, facts: (c) => ({ id: c.id, company: c.name }), most: 10, now, fetchFn });
  const rows = await read();
  assert.deepEqual(rows.map((x) => [x.id, x.months, x.of, x.first]), [['yc-acme', 1, 12, true], ['a-two', 2, 12, undefined]]);
  assert.equal(rows[0].url, 'https://news.ycombinator.com/item?id=1001');
  const state = fs.readFileSync(path.join(rootDir, 'data/_state/hiring-threads.json'), 'utf8');
  assert.ok(!state.includes('@'), 'no addresses are kept');
  asked.length = 0; old = '';
  assert.deepEqual((await read()).map((x) => x.months), [1, 2], 'months that are over are not read again');
  assert.equal(asked.length, 2);
});

test('the file on the site: every post has its startup and its link', () => {
  const ids = new Set(require('../data/all.json').map((x) => x.id));
  for (const x of require('../data/movers.json').asks || []) {
    assert.ok(ids.has(x.id), x.id);
    assert.match(x.url, /^https:\/\/news\.ycombinator\.com\/item\?id=\d+$/);
    assert.ok(!x.wants.includes('@'), x.wants);
  }
});
