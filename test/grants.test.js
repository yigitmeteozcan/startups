// US startups with a new grant (NSF Award Search -> data/grants.json).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { updateGrants, parseAward, parseNih } = require('../src/grants');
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

const project = (o) => ({
  appl_id: 11000001, organization: { org_name: 'VOLTA ENERGY, INC.', org_city: 'SAN JOSE', org_state: 'CA', org_country: 'UNITED STATES' }, award_notice_date: '2026-12-18T00:00:00', award_amount: 350000,
  project_title: 'A PATCH THAT READS THE HEART', activity_code: 'R43', award_type: '1', abstract_text: 'Volta Energy builds a cardiac patch.', principal_investigators: [{ full_name: 'Some One' }], ...o,
});

test('NIH grants: the stage from the programme, only the first year, no names of people', () => {
  const x = parseNih(project());
  assert.deepEqual([x.id, x.company, x.summary, x.city, x.state, x.stage, x.amountUsd, x.date, x.url], ['nih-11000001', 'Volta Energy', 'A patch that reads the heart', 'San Jose', 'California', 'SBIR Phase I', 350000, '2026-12-18', 'https://reporter.nih.gov/project-details/11000001']);
  assert.ok(x.sectors.some((s) => /health|biotech/i.test(s)));
  assert.ok(!/Some One/.test(JSON.stringify(x)));
  assert.equal(parseNih(project({ activity_code: 'R01' })), null);
  assert.equal(parseNih(project({ award_amount: 0 })), null);
  assert.equal(parseNih(project({ organization: { org_name: 'X', org_country: 'CANADA' } })), null);
});

test('NIH and NSF together: page by page, and a link only to a startup in medicine', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'grants-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const asked = [];
  const fetchFn = async (url, o) => {
    if (!url.includes('reporter.nih.gov')) return { ok: true, json: async () => ({ response: { award: [], metadata: { totalCount: 0 } } }) };
    const body = JSON.parse(o.body);
    asked.push(body.offset);
    const results = body.offset ? [project({ appl_id: 1 })] : Array.from({ length: 500 }, (_, i) => project({ appl_id: 100 + i, organization: { ...project().organization, org_name: 'OTHER LABS' } }));
    return { ok: true, json: async () => ({ meta: { total: 501 }, results }) };
  };
  const run = (tags) => updateGrants({ rootDir, now: new Date('2026-12-20'), log: () => {}, pause: 0, fetchFn, companies: [{ id: 'yc-volta', name: 'Volta Energy', source: 'yc', tags, website: 'https://volta.example', description: '', country: 'United States' }] });
  const linked = (all) => all.filter((x) => x.portfolio).map((x) => x.id);
  assert.deepEqual(linked(await run(['Energy'])), []);
  assert.deepEqual(linked(await run(['Healthcare'])), ['nih-1']);
  assert.deepEqual(asked.slice(0, 2), [0, 500]);
});

test('grants are kept, new ones join, startups of this dataset are linked, a broken answer changes nothing', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'grants-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const file = path.join(rootDir, 'data', 'grants.json');
  const asked = [];
  const run = (awards) => updateGrants({
    rootDir, now: new Date('2026-12-20'), log: () => {}, companies: [{ id: 'yc-volta', name: 'Volta Energy', source: 'yc', website: 'https://volta.example', country: 'United States' }],
    pause: 0,
    fetchFn: async (url) => { if (url.includes('reporter.nih.gov')) return { ok: false, status: 503 }; asked.push(new URL(url).searchParams.get('dateStart')); return { ok: true, json: async () => ({ response: awards ? { award: awards, metadata: { totalCount: awards.length } } : { serviceNotification: [{ notificationMessage: 'down' }] } }) }; },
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
  for (const x of all) assert.ok(x.company && x.summary && x.amountUsd > 0 && /^https:\/\/(www\.nsf\.gov|reporter\.nih\.gov)\//.test(x.url) && /^\d{4}-\d\d-\d\d$/.test(x.date), x.id);
});

test('whose grant it is: by site, by name and work, and never by a namesake', () => {
  const { matcher } = require('../src/grants');
  const of = matcher([
    { id: 'yc-vest', source: 'yc', name: 'Vest', website: 'http://www.vestfin.com', country: 'United States', description: 'Bringing wider access to financial derivatives.' },
    { id: 'iterative-onward-health', source: 'iterative', name: 'Onward Health', website: '', country: '', description: 'Accelerating clinical research in Southeast Asia' },
    { id: 'cdl-craniosure', source: 'cdl', name: 'CranioSure', website: 'http://www.craniosure.com', country: '', description: 'Uses its app to screen the head shapes of infants' },
    { id: 'yc-circumvent', source: 'yc', name: 'Circumvent', website: 'https://www.circumventpharmaceuticals.com/', country: 'United States', description: 'Monogenic disorders' },
    { id: 'cdl-genassist-inc', source: 'cdl', name: 'GenAssist Inc', website: 'https://genassist.co/', country: '', description: 'A regenerative implant' },
    { id: 'startx-cellular-vehicles', source: 'startx', name: 'Cellular Vehicles', website: '', country: '', description: '' },
    { id: 'ef-labby', source: 'ef', name: 'Labby', website: 'https://labby.co.uk', country: 'United Kingdom', description: 'Milk for cats' },
  ]);
  const ids = (company, summary, more = {}) => of({ company, summary, sectors: [], source: 'NIH RePORTER', state: 'Ohio', ...more }).map((c) => c.id);
  assert.deepEqual(ids('Vest', 'Mobius Accessibility Mounting System'), []);
  assert.deepEqual(ids('Onward Health', 'Companion rideshare for older adults'), []);
  assert.deepEqual(ids('CranioSure', 'Mobile platform for early head shape screening'), ['cdl-craniosure']);
  assert.deepEqual(ids('Circumvent Pharmaceuticals', 'A therapeutic agent for treating CLN1'), ['yc-circumvent']);
  assert.deepEqual(ids('Genassist', 'Clinic-ready product', { site: 'https://genassist.co', source: 'NSF Award Search' }), ['cdl-genassist-inc']);
  assert.deepEqual(ids('Cellular Vehicles', 'A tool that automates cell-laden gels'), ['startx-cellular-vehicles']);
  assert.deepEqual(ids('Labby', 'Milk analyzing technology'), [], 'another country is another company');
});
