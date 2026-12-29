const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { overdue, main, JOBS } = require('../scripts/keep-fresh');

const NOW = Date.parse('2026-12-29T12:00:00Z');
const run = (hours, more) => ({ status: 'completed', conclusion: 'success', created_at: new Date(NOW - hours * 3600e3).toISOString(), display_title: '', ...more });
const live = (what, hours, more) => run(hours, { display_title: `Update live feed: ${what}`, ...more });
const fresh = () => ({ 'update-data.yml': [run(5)], 'check-websites.yml': [run(5)], 'update-live.yml': [live('all', 0.3)] });
const start = (runs) => { const j = overdue(runs, NOW); return j && [j.file, j.inputs && (j.inputs.what || j.inputs.xlsx)]; };

test('keep fresh: starts what is late, one job at a time', () => {
  assert.equal(start(fresh()), null);
  assert.deepEqual(start({ ...fresh(), 'update-data.yml': [run(21)], 'check-websites.yml': [run(30)] }), ['update-data.yml', 'weekly']);
  assert.deepEqual(start({ ...fresh(), 'check-websites.yml': [run(30)] }), ['check-websites.yml', undefined]);
  assert.deepEqual(start({ ...fresh(), 'update-live.yml': [live('rounds', 0.2), live('all', 3)] }), ['update-live.yml', 'all']);
  assert.deepEqual(start({ ...fresh(), 'update-live.yml': [live('all', 1)] }), ['update-live.yml', 'rounds']);
  assert.equal(start({ ...fresh(), 'update-live.yml': [live('rounds', 0.5), live('all', 1)] }), null);
  assert.deepEqual(start({ 'update-data.yml': [] }), ['update-data.yml', 'weekly']);
});

test('keep fresh: waits for a job under way, and after a failed one', () => {
  assert.equal(start({ ...fresh(), 'update-data.yml': [run(30)], 'check-websites.yml': [run(1, { status: 'in_progress', conclusion: null })] }), null);
  assert.ok(start({ ...fresh(), 'update-data.yml': [run(30)], 'check-websites.yml': [run(9, { status: 'queued', conclusion: null }), run(10)] })); // stuck
  const failed = (hours) => ({ ...fresh(), 'update-data.yml': [run(hours, { conclusion: 'failure' }), run(30)] });
  assert.equal(start(failed(1)), null);
  assert.deepEqual(start(failed(3)), ['update-data.yml', 'weekly']);
});

test('keep fresh: asks GitHub to start the job, with inputs the job knows', async () => {
  const sent = [];
  const fetchFn = async (url, o) => {
    if (o.method === 'POST') { sent.push([url, JSON.parse(o.body)]); return { ok: true }; }
    return { ok: true, json: async () => ({ workflow_runs: url.includes('update-data') ? [run(40)] : [run(0.1)] }) };
  };
  await main({ repo: 'a/b', branch: 'main', token: 'x', fetchFn, now: NOW, log: () => {} });
  assert.deepEqual(sent, [['https://api.github.com/repos/a/b/actions/workflows/update-data.yml/dispatches', { ref: 'main', inputs: { xlsx: 'weekly' } }]]);
  const dir = path.join(__dirname, '..', '.github', 'workflows');
  assert.equal((fs.readFileSync(path.join(dir, 'keep-fresh.yml'), 'utf8').match(/cron:/g) || []).length, 25);
  for (const j of JOBS) {
    const text = fs.readFileSync(path.join(dir, j.file), 'utf8');
    assert.match(text, /workflow_dispatch:/);
    for (const [k, v] of Object.entries(j.inputs || {})) assert.match(text, new RegExp(`${k}:[\\s\\S]*options: \\[[^\\]]*${v}`));
    assert.match(text, /next:\n {4}needs: \w+\n {4}if: always\(\)[\s\S]*keep-fresh\.js/);
  }
});

test('keep fresh: a data job that asks at its own end does not count as under way', async () => {
  const sent = [];
  const lists = { 'update-data': [run(5)], 'check-websites': [run(0.5, { id: 7, status: 'in_progress', conclusion: null }), run(25)], 'update-live': [live('all', 4)] };
  const fetchFn = async (url, o) => {
    if (o.method === 'POST') { sent.push(url.match(/workflows\/([\w-]+)/)[1]); return { ok: true }; }
    return { ok: true, json: async () => ({ workflow_runs: lists[url.match(/workflows\/([\w-]+)/)[1]] }) };
  };
  const ask = (more) => main({ repo: 'a/b', branch: 'main', token: 'x', fetchFn, now: NOW, log: () => {}, ...more });
  await ask({});
  assert.deepEqual(sent, []);
  await ask({ me: '7', result: 'success' });
  assert.deepEqual(sent, ['update-live']);
});
