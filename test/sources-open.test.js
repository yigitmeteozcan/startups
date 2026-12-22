// The two open lists on GitHub: independent AI startups (CC0) and conferences (MIT).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { updateIndie, parseList } = require('../src/indie');
const { parseConferences } = require('../src/events');

const LIST = `# Awesome
- [Before any heading](https://no.example) - Not an entry.
## 💻 Coding & Developer Tools
- [Acme — invoices for robots](https://www.acme.example/?ref=awesome&utm_source=x&plan=1) - Sends invoices…
- [Acme again](https://acme.example/two) - Listed twice.
- [Page](https://someone.github.io/thing) - A page, not a company.
- [Old](https://old.example) - An electronics company founded in 2005 by somebody.
- [Bad](javascript:alert(1)) - No.
## 💰 Finance, Crypto & Payments
- [Known](https://known.example) - In a portfolio already.
- [Bets](https://bets.example) - A casino for agents.
- [Coin](https://coin.example) - Payments for shops.
`;

test('independent AI startups: one per website, clean links, nothing old or unfit', () => {
  const list = parseList(LIST);
  assert.deepEqual(list.map((x) => [x.name, x.kind, x.site]), [
    ['Acme', 'dev', 'https://www.acme.example/?plan=1'],
    ['Known', 'money', 'https://known.example/'],
    ['Coin', 'money', 'https://coin.example/'],
  ]);
  assert.equal(list[0].summary, 'Sends invoices…');
  assert.ok(list[2].themes.includes('fintech'));
});

test('independent AI startups: the first date stays, known startups are left out, a broken list changes nothing', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'indie-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const file = path.join(rootDir, 'data', 'indie.json');
  const get = (text) => async () => ({ ok: true, text: async () => text });
  const run = (text, now) => updateIndie({ rootDir, companies: [{ website: 'https://known.example/' }], now: new Date(now), fetchFn: get(text), log: () => {} });
  await run(LIST, '2026-12-01');
  const later = await run(`${LIST}- [New](https://new.example) - Fresh.\n`, '2026-12-20');
  assert.deepEqual(later.map((x) => [x.name, x.listedAt]), [['New', '2026-12-20'], ['Acme', '2026-12-01'], ['Coin', '2026-12-01']]);
  const before = fs.readFileSync(file, 'utf8');
  await assert.rejects(run('<html>nothing</html>', '2026-12-21'));
  assert.equal(fs.readFileSync(file, 'utf8'), before);
});

test('conferences: real ones with a date and a link, countries as everywhere else', () => {
  const row = (o) => ({ name: 'Founders Day', url: 'https://f.example', startDate: '2027-02-09', endDate: '2027-02-10', city: 'London', country: 'U.K.', online: false, ...o });
  const list = parseConferences([
    row(), row({ name: 'Hybrid', online: true }), row({ name: 'Web', city: undefined, country: undefined, online: true, endDate: '' }),
    row({ name: '3rd International Conference on Everything' }), row({ name: 'No link', url: 'javascript:1' }), row({ name: 'No date', startDate: '' }),
  ]);
  assert.deepEqual(list.map((e) => [e.name, e.mode, e.city, e.country, e.start, e.end]), [
    ['Founders Day', 'in-person', 'London', 'United Kingdom', '2027-02-09', '2027-02-10'],
    ['Hybrid', 'hybrid', 'London', 'United Kingdom', '2027-02-09', '2027-02-10'],
    ['Web', 'online', '', '', '2027-02-09', '2027-02-09'],
  ]);
  assert.throws(() => parseConferences({}), /unexpected/);
});

test('the committed list is complete: ids once, names, links, dates', () => {
  const indie = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'indie.json'), 'utf8'));
  assert.ok(indie.length > 1500);
  assert.equal(new Set(indie.map((x) => x.id)).size, indie.length);
  for (const x of indie) assert.ok(x.name && x.summary && /^https?:\/\//.test(x.site) && /^\d{4}-\d\d-\d\d$/.test(x.listedAt), x.id);
});
