const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { updateEuProjects, readProgramme, readParks, unzip, table } = require('../src/eu');
const { applyMilestones } = require('../src/milestones');
const N = require('../docs/note.js');

// A small zip file: one packed entry per table.
function zip(files) {
  const parts = [], dir = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const raw = Buffer.from(text), data = zlib.deflateRawSync(raw), n = Buffer.from(name);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(n.length, 26);
    const entry = Buffer.alloc(46); entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt32LE(raw.length, 24); entry.writeUInt16LE(n.length, 28); entry.writeUInt32LE(at, 42);
    parts.push(local, n, data); dir.push(entry, n); at += 30 + n.length + data.length;
  }
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, ...dir, end]);
}
const csv = (head, rows) => `\ufeff${[head, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n')}\n`;
const ORG = ['projectID', 'organisationID', 'vatNumber', 'name', 'shortName', 'activityType', 'country', 'role', 'ecContribution'];
const PRJ = ['id', 'acronym', 'title', 'startDate', 'endDate', 'ecSignatureDate', 'fundingScheme', 'objective'];
const files = {
  'organization.csv': csv(ORG, [
    ['1', '900', 'BE1', 'ACME QUANTUM GMBH', '', 'PRC', 'DE', 'coordinator', '1500000,5'],
    ['2', '900', 'BE1', 'ACME QUANTUM GMBH', '', 'PRC', 'DE', 'participant', '250000'],
    ['2', '901', 'x', 'LITHO CERAMICS SL', '', 'PRC', 'ES', 'participant', '99000.4'],
    ['3', '902', 'x', 'MINUTA SRL', '', 'PRC', 'IT', 'participant', '5'],
    ['2', '903', 'x', 'PEARL SL', '', 'PRC', 'ES', 'participant', '7'],
    ['2', '904', 'x', 'UNIVERSITY OF NOWHERE', '', 'HES', 'ES', 'participant', '7']]),
  'project.csv': csv(PRJ, [
    ['1', 'ACME', 'The grant that is known', '2023-01-01', '2025-01-01', '2022-12-01', 'HORIZON-EIC-ACC-BF', 'x'],
    ['2', 'CERA', 'PRINTING OF TURBINE CERAMICS; "FAST"', '2024-01-01', '2027-01-01', '2023-11-02', 'HORIZON-RIA', 'Lithography for ceramics in turbine engines'],
    ['3', 'STAFF', 'Hiring in restaurants', '2024-01-01', '', '2023-10-02', 'SME-1', 'Restaurants']]),
};
const c = (id, name, more = {}) => ({ id, source: id.split('-')[0], name, description: '', country: 'Spain', website: `https://${id}.com`, tags: [], extra: {}, ...more });
const filler = Array.from({ length: 400 }, (_, i) => c(`yc-${i}`, `Filler ${i}`, { description: `Payments for shops ${i}` }));
const companies = [
  c('eic-acme', 'Acme Quantum', { country: 'Germany', extra: { eicId: '900' }, grants: [{ url: 'https://cordis.europa.eu/project/id/1' }] }),
  c('cdl-litho', 'Litho Ceramics', { description: 'Lithography printers for ceramics' }),
  c('startupchile-minuta', 'Minuta', { country: 'Chile', description: 'Hiring for restaurants' }),
  c('yc-pearl', 'Pearl', { description: 'Coffee machines' }), ...filler];

test('the tables of a zip file, with quotes and semicolons in the text', () => {
  const t = unzip(zip(files), ['project.csv'])['project.csv'];
  assert.deepEqual([...table(t, ['id', 'title'])][1], { id: '2', title: 'PRINTING OF TURBINE CERAMICS; "FAST"' });
  assert.throws(() => unzip(zip(files), ['none.csv']), /no none\.csv/);
  assert.throws(() => [...table(t, ['nothing'])], /no column nothing/);
});

test('an EU project counts by number, or by name, country and field; never for a namesake', () => {
  const rows = readProgramme(files, 'Horizon Europe', companies);
  assert.deepEqual(rows.map((r) => [r.startup, r.project, r.amountEur, r.programme, r.leads]), [['eic-acme', 'CERA', 250000, 'Horizon Europe', undefined], ['cdl-litho', 'CERA', 99000, 'Horizon Europe', undefined]]);
  assert.equal(rows[0].title, 'Printing of turbine ceramics; "fast"');
  assert.ok(!/BE1/.test(JSON.stringify(rows)), 'VAT numbers are not taken');
  const list = companies.slice(0, 2).map((x) => ({ ...x }));
  applyMilestones(list, [], [], rows);
  assert.equal(N.stepText(list[0].milestones[0]), '€250K from the EU, Horizon Europe, Nov 2023');
  assert.deepEqual(N.facts(list[0]).find(([k]) => k === 'EU projects'), ['EU projects', '€250K in one project, the last from Nov 2023']);
});

test('technopark companies: by the whole registered name in Turkey, or by hand, never by half a name', () => {
  const org = csv(ORG, [
    ['1', '10', 'TR1', 'DENEME YAZILIM VE BILISIM TEKNOLOJILERI ANONIM SIRKETI', '', 'PRC', 'TR', 'coordinator', '100000'],
    ['2', '10', 'TR1', 'DENEME YAZILIM VE BILISIM TEKNOLOJILERI ANONIM SIRKETI', '', 'PRC', 'TR', 'participant', '50000'],
    ['2', '11', 'x', 'DENEME', '', 'PRC', 'TR', 'participant', '7'],
    ['2', '12', 'x', 'BASKA AD AS', '', 'PRC', 'TR', 'participant', '20'],
    ['3', '13', 'x', 'ORNEK MAKINA LIMITED SIRKETI', '', 'PRC', 'DE', 'participant', '9']]);
  const parks = { parks: [{ id: 'p', country: 'Turkey' }, { id: 'q', country: 'United States' }], companies: [
    { id: 'tp-deneme', legalName: 'DENEME YAZILIM VE BİLİŞİM TEKNOLOJİLERİ A.Ş.', parks: ['p'] },
    { id: 'tp-hand', legalName: 'ELLE BULUNAN LTD. ŞTİ.', parks: ['p'] },
    { id: 'tp-ornek', legalName: 'ÖRNEK MAKİNA LTD. ŞTİ.', parks: ['p'] }] };
  const rows = readParks({ ...files, 'organization.csv': org }, 'Horizon Europe', parks, { 12: 'tp-hand' });
  assert.deepEqual(rows.map((r) => [r.id, r.project, r.amountEur, Boolean(r.leads)]), [['tp-deneme', 'ACME', 100000, true], ['tp-deneme', 'CERA', 50000, false], ['tp-hand', 'CERA', 20, false]]);
  assert.ok(!/TR1/.test(JSON.stringify(rows)), 'VAT numbers are not taken');
});

test('an unchanged file is not loaded again, and a broken one changes nothing', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eu-')); fs.mkdirSync(path.join(rootDir, 'data'));
  const log = () => {}, now = Date.UTC(2026, 11, 20);
  let loads = 0;
  const web = (version, body) => async (url, o) => ({ ok: true, status: 200, headers: new Map([['last-modified', version]]), arrayBuffer: async () => { loads++; assert.notEqual(o.method, 'HEAD'); return /h2020/.test(url) ? zip({ ...files, 'organization.csv': csv(ORG, []) }) : body; } });
  const first = await updateEuProjects({ rootDir, companies, now, log, fetchFn: web('a', zip(files)) });
  assert.equal(first.length, 2);
  loads = 0;
  await updateEuProjects({ rootDir, companies, now: now + 3600000, log, fetchFn: web('a', zip(files)) });
  assert.equal(loads, 1, 'only the one that had nothing');
  const kept = await updateEuProjects({ rootDir, companies, now, log, fetchFn: web('b', Buffer.from('<html>not a zip, only a page</html>')) });
  assert.deepEqual(kept, first);
});

test('the committed EU projects belong to startups of this dataset', () => {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/eu-projects.json'), 'utf8'));
  const ids = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '../data/all.json'), 'utf8')).map((x) => x.id));
  assert.ok(all.length > 3000);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  for (const x of all) assert.ok(ids.has(x.startup) && /^\d{4}-\d\d-\d\d$/.test(x.date) && x.title && /^https:\/\/cordis\.europa\.eu\/project\/id\/\d+$/.test(x.url), x.id);
});
