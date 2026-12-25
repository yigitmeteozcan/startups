const test = require('node:test');
const assert = require('node:assert/strict');
const { readSilent, throughBrowser, pick, fill, silent, LOOK } = require('../src/browser-read');
const { checkSite, remember } = require('../src/websites');

const site = (domain, want = {}) => ({ domain, url: `https://${domain}`, want: { description: true, names: ['acme'], ...want } });

test('browser: only open sites that say nothing are asked, technopark firms first, each once', () => {
  const state = { 'a.com': { s: 'ok' }, 'b.com': { s: 'ok' }, 'told.com': { s: 'ok', d: 'Makes drones for farms.' }, 'no.com': { s: 'unknown', why: '403' }, 'gone.com': { s: 'down' }, 'done.com': { s: 'ok', b: LOOK } };
  const sites = [...Object.keys(state).map((d) => site(d, d === 'b.com' ? { deep: true } : {})), site('new.com')];
  assert.deepEqual(pick(sites, state, 10).map((s) => s.domain), ['b.com', 'a.com']);
  assert.equal(silent({ s: 'ok', p: 'x' }), false);
});

test('browser: what the page shows after its script fills the gaps and changes nothing else', () => {
  assert.deepEqual(fill({ at: '2026-12-01', s: 'ok', li: 'mine' }, { s: 'ok', d: 'Text', li: 'other', to: 'x.com', f: 2019, fs: 'Since 2019' }), { at: '2026-12-01', s: 'ok', li: 'mine', b: LOOK, d: 'Text', f: 2019, fs: 'Since 2019' });
  assert.deepEqual(fill({ s: 'ok' }, { s: 'unknown', why: 'timeout' }), { s: 'ok', b: LOOK });
  assert.equal(fill({ s: 'ok' }, { s: 'parked' }).s, 'parked');
  assert.equal(remember({ at: '2026-12-01', s: 'ok', d: 'Text', b: LOOK }, { s: 'ok' }, Date.parse('2026-12-20')).b, LOOK);
});

test('browser: robots.txt and a refusal keep the browser away', async () => {
  const read = [];
  const web = (rules, status = 200) => async (url) => ({ url, res: url.endsWith('/robots.txt') ? new Response(rules, { headers: { 'content-type': 'text/plain' } }) : new Response('<html><body><div id="root"></div></body></html>', { status, headers: { 'content-type': 'text/html' } }) });
  const open = (visitFn) => throughBrowser({ chrome: 'x', visitFn, read: async (url) => { read.push(url); return `<html><head><title>Acme</title><meta name="description" content="Software that plans the routes of delivery vans."></head><body>${' '.repeat(300)}</body></html>`; } });
  const want = { description: true, names: ['acme'] };
  const shut = web('User-agent: *\nDisallow: /');
  // robots.txt is read by checkSite itself, so it is answered the way a fetch is.
  const lookup = async () => ['93.184.216.34'];
  const asFetch = (v) => async (url) => (await v(url)).res;
  assert.equal((await checkSite('https://acme.io/', { want, lookup, fetchFn: asFetch(shut), visit: open(shut) })).s, 'unknown');
  const no = web('', 403);
  assert.equal((await checkSite('https://acme.io/', { want, lookup, fetchFn: asFetch(no), visit: open(no) })).s, 'unknown');
  assert.deepEqual(read, []);
  const yes = web('');
  assert.equal((await checkSite('https://acme.io/', { want, lookup, fetchFn: asFetch(yes), visit: open(yes) })).d, 'Software that plans the routes of delivery vans.');
  assert.deepEqual(read, ['https://acme.io/']);
  // The browser's own warning page is not what the company says.
  const warned = throughBrowser({ chrome: 'x', visitFn: yes, read: async () => `<html><head><title>Privacy error</title></head><body class="ssl">${'Attackers might be trying to steal your information. '.repeat(8)}</body></html>` });
  const said = await checkSite('https://acme.io/', { want: { ...want, deep: true }, lookup, fetchFn: asFetch(yes), visit: warned });
  assert.doesNotMatch(JSON.stringify(said), /Attackers|Privacy error/);
});

test('browser: without Chrome nothing happens, with it the answers are counted', async () => {
  const state = { 'a.com': { s: 'ok' }, 'b.com': { s: 'ok' } };
  assert.deepEqual(await readSilent([site('a.com')], state, { chrome: '' }), { asked: 0, told: 0, chrome: false });
  const done = await readSilent([site('a.com'), site('b.com')], state, { chrome: 'x', check: async (url) => (/a\.com/.test(url) ? { s: 'ok', a: 'Builds robots.' } : { s: 'ok' }) });
  assert.deepEqual([done.asked, done.told, done.left], [2, 1, 0]);
  assert.equal(state['a.com'].a, 'Builds robots.');
});
