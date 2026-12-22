const test = require('node:test');
const { once } = require('../docs/find');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { bundle, OUT } = require('../scripts/build-mcp');
const { createServer, createStore, TOOLS } = require('../src/mcp');

const dir = path.join(__dirname, '../data');
const handle = createServer({ load: createStore({ dir }) });
let n = 0;
const ask = async (method, params) => handle({ jsonrpc: '2.0', id: ++n, method, params });
const call = async (name, args = {}) => (await ask('tools/call', { name, arguments: args })).result;
const text = async (name, args) => { const r = await call(name, args); assert.ok(!r.isError, r.content[0].text); return r.content[0].text; };
const all = JSON.parse(fs.readFileSync(path.join(dir, 'all.json'), 'utf8'));

test('the one-file server is built from the current code', () => {
  assert.ok(fs.readFileSync(OUT, 'utf8') === bundle(), 'run `npm run build:mcp`');
});

test('MCP handshake: agrees on a version, lists read-only tools with valid schemas', async () => {
  assert.equal((await ask('initialize', { protocolVersion: '2025-06-18' })).result.protocolVersion, '2025-06-18');
  const hello = (await ask('initialize', { protocolVersion: '1999-01-01' })).result;
  assert.match(hello.protocolVersion, /^202\d-\d\d-\d\d$/);
  assert.deepEqual(hello.capabilities, { tools: {} });
  const { tools } = (await ask('tools/list')).result;
  assert.equal(tools.length, TOOLS.length);
  for (const t of tools) {
    assert.match(t.name, /^[a-z_]{1,64}$/);
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(t.annotations.readOnlyHint, true);
    for (const r of t.inputSchema.required || []) assert.ok(t.inputSchema.properties[r]);
  }
});

test('protocol errors and notifications', async () => {
  assert.equal(await handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  assert.equal(await handle({ jsonrpc: '2.0', id: 1, result: {} }), null);
  assert.equal((await ask('resources/list')).error.code, -32601);
  assert.equal((await ask('tools/call', { name: 'constructor' })).error.code, -32602);
  for (const bad of [null, [], 'x', { id: 1, method: 'ping' }]) assert.equal((await handle(bad)).error.code, -32600);
  assert.deepEqual((await ask('ping')).result, {});
});

test('search: filters agree with the dataset', async () => {
  const total = async (a) => Number((await text('search_startups', { ...a, limit: 1 })).match(/of ([\d,]+)|^([\d,]+) found/).slice(1).find(Boolean).replace(/,/g, ''));
  assert.equal(await total({ accelerator: 'Y Combinator' }), once(all.filter((c) => c.source === 'yc')).length);
  assert.equal(await total({ accelerator: 'yc, antler', country: 'Turkey' }), once(all.filter((c) => ['yc', 'antler'].includes(c.source) && c.country === 'Turkey')).length);
  assert.equal(await total({ year_from: 2024, year_to: 2025 }), once(all.filter((c) => Number(c.year) >= 2024 && Number(c.year) <= 2025)).length);
  assert.equal(await total({ status: 'unicorn' }), once(all.filter((c) => c.isUnicorn)).length);
  assert.match(await text('search_startups', { query: 'Stripe', limit: 1 }), /\*\*Stripe\*\* \(id: /);
  assert.match(await text('search_startups', { query: 'collison', limit: 3 }), /Stripe/);
});

test('search: pages do not overlap', async () => {
  const ids = async (offset) => [...(await text('search_startups', { country: 'Turkey', limit: 20, offset })).matchAll(/\(id: ([^)]+)\)/g)].map((m) => m[1]);
  const [a, b] = [await ids(0), await ids(20)];
  assert.deepEqual([a.length, b.length, new Set([...a, ...b]).size], [20, 20, 40]);
});

test('one startup by id and by name', async () => {
  assert.match(await text('get_startup', { startup: 'yc-airbnb' }), /^# Airbnb\n/);
  assert.match(await text('get_startup', { startup: 'stripe' }), /Patrick Collison/);
  assert.match(await text('get_startup', { startup: 'qqzzxx' }), /No startup called/);
});

test('thesis, investors, rounds, news, calls and trends answer with their source', async () => {
  const fit = await text('match_thesis', { thesis: 'Seed-stage fintech in Turkey, no crypto', limit: 5 });
  assert.match(fit, /^Read as: .*Fintech.*Turkey.*not Crypto/);
  assert.match(fit, /✓ Turkey/);
  assert.match(fit, /thesis\.html\?thesis=/);
  const funds = await text('find_investors', { focus: 'seed climate in Germany', limit: 3 });
  assert.match(funds, /Matching deals: sector \d+ of \d+, place \d+ of \d+/);
  for (const [name, args] of [['funding_rounds', { country: 'Germany', sort: 'largest' }], ['whats_new', { period: 'month' }], ['trends', { accelerator: 'yc', country: 'Germany' }], ['find_investors', { name: 'speedinvest' }]]) {
    const out = await text(name, args);
    assert.match(out, /Tech\.eu.*CC BY 4\.0/, name);
    assert.doesNotMatch(out, /undefined|NaN|\[object/, name);
  }
  await text('open_calls', {});
});

test('wrong arguments get an explanation, not a crash', async () => {
  for (const [name, args, why] of [
    ['search_startups', { nope: 1 }, /Unknown argument/], ['search_startups', { country: 'Narnia' }, /don't know the place/], ['search_startups', { accelerator: 'Hogwarts' }, /don't know the accelerator/],
    ['search_startups', { status: 'dead' }, /must be one of/], ['search_startups', { new_since: 'yesterday' }, /date like/], ['match_thesis', { thesis: 'good vibes' }, /could not read/], ['match_thesis', {}, /could not read/],
    ['get_startup', {}, /Say which startup/], ['find_investors', {}, /Say a sector/], ['trends', { country: 'Japan' }, /No funding trend/],
  ]) {
    const r = await call(name, args);
    assert.equal(r.isError, true, name);
    assert.match(r.content[0].text, why);
  }
  for (const v of [null, 5, {}, ['a'], '(((', '\u0000']) for (const k of ['query', 'country', 'limit']) assert.ok((await call('search_startups', { [k]: v })).content[0].text);
});

test('downloads: falls back to the second host, keeps old data when a refresh fails', async () => {
  let clock = 0, up = true;
  const asked = [];
  const fetch = async (url) => { asked.push(url); if (!up || url.includes('raw.github')) return { ok: false, status: 503 }; return { ok: true, json: async () => ({ v: asked.length }) }; };
  const load = createStore({ fetch, now: () => clock });
  assert.deepEqual(await load('x.json'), { v: 2 });
  assert.match(asked[1], /^https:\/\/cdn\.jsdelivr\.net\//);
  await load('x.json');
  assert.equal(asked.length, 2, 'kept in memory');
  clock = 4 * 3600 * 1000; up = false;
  assert.deepEqual(await load('x.json'), { v: 2 });
  await assert.rejects(load('y.json'), /Could not download y\.json/);
  up = true;
  assert.ok((await load('y.json')).v, 'a failed download can be tried again');
});

test('the file runs on its own over stdin and stdout', async () => {
  const p = spawn(process.execPath, [OUT, `--data=${dir}`], { stdio: ['pipe', 'pipe', 'inherit'] });
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  const msg = JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'whats_new', arguments: {} } });
  p.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' })}\nnot json\n${msg.slice(0, 40)}`);
  p.stdin.end(`${msg.slice(40)}\n`);
  assert.equal(await new Promise((r) => p.on('close', r)), 0);
  const lines = out.trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lines.map((l) => l.id).sort(), [1, 2, null].sort());
  assert.match(lines.find((l) => l.id === 2).result.content[0].text, /Funding in Europe/);
});
