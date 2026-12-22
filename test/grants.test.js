// US startups with a new grant (NSF Award Search -> data/grants.json).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { updateGrants, parseAward } = require('../src/grants');
const { buildLive } = require('../src/live');

const award = (o) => ({
  id: '2600001', title: 'SBIR Phase II:  A Novel All-Iron Flow Battery.', awardeeName: 'VOLTA ENERGY, INC.', awardeeCity: 'SAN JOSE', awardeeStateCode: 'CA', awardeeCountryCode: 'US',
  date: '12/14/2026', estimatedTotalAmt: '1250000', fundsObligatedAmt: '600000', abstractText: 'Volta Energy builds batteries.', piEmail: 'someone.private@voltaenergy.example', pdPIName: 'Some One', ...o,
});

test('an award becomes a startup with its grant, without the email address or the name of the person in charge', () => {
  const x = parseAward(award());
  assert.deepEqual([x.company, x.summary, x.city, x.state, x.stage, x.amountUsd, x.date, x.site], ['Volta Energy', 'A Novel All-Iron Flow Battery', 'San Jose', 'California', 'SBIR Phase II', 1250000, '2026-12-14', 'https://voltaenergy.example']);
  assert.ok(x.sectors.includes('Climate & energy'));
  assert.ok(!/someone|Some One|@/i.test(JSON.stringify(x)));
  assert.equal(parseAward(award({ piEmail: 'volta@gmail.example' })).site, undefined);
  assert.equal(parseAward(award({ piEmail: 'x@volta.edu' })).site, undefined);
});

test('names lose the legal form, people and other programmes are left out', () => {
  const name = (awardeeName, abstractText = '') => (parseAward(award({ awardeeName, abstractText })) || {}).company;
  assert.equal(name('LUCA AI, LLC'), 'Luca AI');
  assert.equal(name('DRIVE THERAPEUTICS, L.L.C.'), 'Drive Therapeutics');
  assert.equal(name('ARINNA, INC', 'Arinna makes solar cells.'), 'Arinna');
  assert.equal(name('ASIMICA INC', 'AsimicA grows cells.'), 'AsimicA');
  assert.equal(parseAward(award({ awardeeName: 'YEBOAH, AMY', pdPIName: 'Amy Yeboah' })), null);
  assert.equal(parseAward(award({ title: 'Conference: Startups' })), null);
  assert.equal(parseAward(award({ date: '12/14/2023' })), null);
});

test('grants are kept, new ones join, startups of this dataset are linked, a broken answer changes nothing', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'grants-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const file = path.join(rootDir, 'data', 'grants.json');
  const asked = [];
  const run = (awards) => updateGrants({
    rootDir, now: new Date('2026-12-20'), log: () => {}, companies: [{ id: 'yc-volta', name: 'Volta Energy', source: 'yc', website: 'https://volta.example', country: 'United States' }],
    fetchFn: async (url) => { asked.push(new URL(url).searchParams.get('dateStart')); return { ok: true, json: async () => ({ response: awards ? { award: awards, metadata: { totalCount: awards.length } } : { serviceNotification: [{ notificationMessage: 'down' }] } }) }; },
  });
  await run([award()]);
  const all = await run([award({ id: '2600002', awardeeName: 'OTHER LABS LLC', date: '12/16/2026' }), award({ id: '2600003', date: '12/31/2026' })]);
  assert.deepEqual(all.map((x) => [x.id, x.portfolio]), [['nsf-2600002', undefined], ['nsf-2600001', ['yc-volta']]]);
  assert.deepEqual([asked[0], asked[2]], ['01/01/2024', '10/15/2026']);
  const before = fs.readFileSync(file, 'utf8');
  await assert.rejects(run(null), /down/);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  const line = buildLive({ grants: all, rounds: [{ company: 'A', country: 'France', date: '2026-12-19', amountEur: 1e6, investors: [], sectors: [] }], now: new Date('2026-12-20') }).items.find((i) => i.type === 'grant');
  assert.equal(line.text, 'Volta Energy from California won $1.3M from the US government');
  assert.equal(line.url, 'funding.html?in=us&q=Volta%20Energy');
});

test('the committed grants: ids once, amounts, links, no email addresses', () => {
  const text = fs.readFileSync(path.join(__dirname, '..', 'data', 'grants.json'), 'utf8');
  const all = JSON.parse(text);
  assert.ok(all.length > 800);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  assert.ok(!/[\w.]@[\w-]+\./.test(text));
  for (const x of all) assert.ok(x.company && x.summary && x.amountUsd > 0 && /^https:\/\/www\.nsf\.gov\//.test(x.url) && /^\d{4}-\d\d-\d\d$/.test(x.date), x.id);
});
