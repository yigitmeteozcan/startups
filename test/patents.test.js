const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { readPatents, patentsOf, calmTitle, updatePatents } = require('../src/patents');

const pub = (n, kind) => `http://data.epo.org/linked-data/data/publication/EP/${n}/${kind}/-`;

test('patents: the application and the grant of one number are one line, and only known applicants count', () => {
  const rows = [
    { n: 'Acme A.S.', pub: pub('3000001', 'B1'), date: '2022-05-04', title: 'METHOD FOR AN LED LAMP' },
    { n: 'Acme A.S.', pub: pub('3000001', 'A1'), date: '2020-01-08', title: 'METHOD FOR AN LED LAMP' },
    { n: 'ACME ANONIM SIRKETI', pub: pub('4000002', 'A1'), date: '2026-02-04' },
    { n: 'Somebody Else', pub: pub('4000003', 'A1'), date: '2026-02-04', title: 'X' },
  ];
  const list = readPatents(rows, { 'Acme A.S.': 'tp-acme', 'ACME ANONIM SIRKETI': 'tp-acme' });
  assert.deepEqual(list.map((p) => [p.number, p.date, p.kind, p.granted || '']), [['4000002', '2026-02-04', 'A1', ''], ['3000001', '2020-01-08', 'A1', '2022-05-04']]);
  assert.deepEqual(patentsOf({ patents: list }).get('tp-acme'), { applications: 2, granted: 1, latest: { title: '', number: 'EP4000002', date: '2026-02-04', url: 'https://worldwide.espacenet.com/patent/search?q=pn%3DEP4000002A1' } });
  assert.equal(calmTitle('METHOD FOR AN LED LAMP'), 'Method for an LED lamp');
  assert.equal(calmTitle('Method for a LED lamp'), 'Method for a LED lamp');
});

test('patents: every applicant matched by hand is a company of ours', () => {
  const ids = new Set(require('../data/technoparks.json').companies.map((c) => c.id));
  for (const [name, id] of Object.entries(require('../src/data/park-patents.json'))) assert.ok(ids.has(id), `${name}: ${id}`);
});

test('patents: read page by page, once a month, and a much shorter answer is not believed', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'patents-'));
  const asked = [];
  const answer = (sizes) => async (url) => {
    const offset = Number(/OFFSET (\d+)/.exec(decodeURIComponent(url))[1]);
    asked.push(offset);
    const row = (i) => ({ n: { value: 'Acme A.S.' }, pub: { value: pub(String(3000000 + offset + i), 'A1') }, date: { value: '2026-01-07' } });
    return { ok: true, json: async () => ({ results: { bindings: Array.from({ length: sizes[offset / 5000] || 0 }, (_, i) => row(i)) } }) };
  };
  const opts = { rootDir, applicants: { 'Acme A.S.': 'tp-acme' }, wait: 0, log: () => {} };
  const day = Date.parse('2026-12-24');
  assert.equal((await updatePatents({ ...opts, now: day, fetchFn: answer([5000, 20]) })).patents.length, 5020);
  assert.deepEqual(asked, [0, 5000]);
  await updatePatents({ ...opts, now: day + 5 * 86400000, fetchFn: answer([1]) });
  assert.equal(asked.length, 2, 'not asked again within the month');
  await assert.rejects(updatePatents({ ...opts, now: day + 40 * 86400000, fetchFn: answer([1]) }), /only 1 patents/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(rootDir, 'data', '_state', 'park-patents.json'))).patents.length, 5020);
});
