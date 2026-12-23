// FDA clearances and clinical studies (openFDA, ClinicalTrials.gov), matched with
// the startups of this dataset by name, field and country.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { updateMilestones, applyMilestones, healthRows, bare } = require('../src/milestones');
const { facts } = require('../src/movers');
const N = require('../docs/note');

const c = (id, name, more = {}) => ({ id, source: 'yc', name, website: `https://${id}.example`, description: 'Medical devices', country: 'United States', tags: ['Healthcare'], ...more });
const cleared = (k_number, applicant, o = {}) => ({ k_number, applicant, country_code: 'US', decision_date: '2026-12-10', decision_code: 'SESE', device_name: 'PULSE MONITOR', contact: 'Some One', ...o });
const study = (nctId, name, o = {}) => ({ protocolSection: { identificationModule: { nctId, briefTitle: o.title || 'A Study of a Patch' }, statusModule: { studyFirstPostDateStruct: { date: o.date || '2026-12-15' }, overallStatus: 'NOT_YET_RECRUITING' }, sponsorCollaboratorsModule: { leadSponsor: { name } }, designModule: { phases: o.phases || [] }, conditionsModule: { conditions: ['Pain'] }, contactsLocationsModule: { locations: [{ country: o.land || 'United States' }] } } });
const answer = ({ fda = [], trials = [], version = '1', down = '' }) => async (url) => {
  if (down && url.includes(down)) return { ok: false, status: 500 };
  if (url.includes('api.fda.gov')) return { ok: true, json: async () => ({ meta: { last_updated: version, results: { total: fda.length } }, results: fda }) };
  if (url.endsWith('/version')) return { ok: true, json: async () => ({ dataTimestamp: version }) };
  return { ok: true, json: async () => ({ studies: trials }) };
};
const NOW = Date.UTC(2026, 11, 20);
const dir = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'milestones-')); fs.mkdirSync(path.join(d, 'data')); return d; };

test('legal forms go from the names of the registers', () => {
  assert.deepEqual(['Endiatx, Inc.', 'Pearl Health Co., Ltd.', 'Ray SAS', 'Co'].map(bare), ['Endiatx', 'Pearl Health', 'Ray', 'Co']);
});

test('a record counts for the startup of that name in medicine and in that country, not for a namesake', async () => {
  const companies = [c('a', 'Pulsewave'), c('b', 'Pearl', { description: 'Coffee machines', tags: ['Food'] }), c('d', 'Rayon Labs', { country: 'Japan' }), c('e', 'Twinly'), c('f', 'Twinly', { source: 'sosv' }), c('g', 'Ora', { description: 'A ring that tracks sleep' })];
  const all = await updateMilestones({
    rootDir: dir(), companies, now: NOW, log: () => {},
    fetchFn: answer({
      fda: [cleared('K260001', 'PULSEWAVE, INC.'), cleared('K260002', 'Pearl, Inc.'), cleared('K260003', 'Rayon Labs', { country_code: 'KR' }), cleared('K260004', 'Twinly'), cleared('K260005', 'Pulsewave', { decision_code: 'XXXX' }), cleared('DEN260006', 'Pulsewave', { decision_code: 'DENG', decision_date: '2026-12-01' })],
      trials: [study('NCT01', 'Pulsewave Inc', { phases: ['PHASE1', 'PHASE2'] }), study('NCT02', 'ORA, Inc.', { title: 'Eye drops for dry eyes', land: 'France' }), study('NCT03', 'Rayon Labs GmbH')],
    }),
  });
  assert.deepEqual(all.map((x) => [x.id, x.startup, x.step]), [['trial-NCT01', 'a', 'Phase 1 and Phase 2'], ['fda-K260001', 'a', '510(k) cleared'], ['fda-DEN260006', 'a', 'De Novo granted']]);
  assert.equal(all[1].title, 'Pulse monitor');
  assert.ok(!/Some One/.test(JSON.stringify(all)), 'people named in the records are not taken');
});

test('an unchanged register is not read again, a silent one keeps its records', async () => {
  const rootDir = dir(), companies = [c('a', 'Pulsewave')], log = () => {};
  const first = { fda: [cleared('K260001', 'Pulsewave')], trials: [study('NCT01', 'Pulsewave')] };
  await updateMilestones({ rootDir, companies, now: NOW, log, fetchFn: answer(first) });
  const asked = [];
  const same = answer(first);
  await updateMilestones({ rootDir, companies, now: NOW + 3600000, log, fetchFn: async (u) => { asked.push(u); return same(u); } });
  assert.equal(asked.length, 2, 'only the two questions for the version');
  const all = await updateMilestones({ rootDir, companies, now: NOW, log, fetchFn: answer({ version: '2', trials: [study('NCT01', 'Pulsewave'), study('NCT04', 'Pulsewave')], down: 'api.fda.gov' }) });
  assert.deepEqual(all.map((x) => x.id).sort(), ['fda-K260001', 'trial-NCT01', 'trial-NCT04']);
});

test('on the startup itself: its other records too, the missing country, grants, and what the page says', () => {
  const list = [{ id: 'fda-K1', kind: 'fda', date: '2026-12-10', startup: 'a', company: 'Pulsewave', title: 'Pulse monitor', country: 'Germany', step: '510(k) cleared', url: 'https://a.example/1' }];
  const grants = [{ date: '2026-11-01', stage: 'SBIR Phase I', source: 'NIH RePORTER', summary: 'A patch', amountUsd: 300000, url: 'https://a.example/2', portfolio: ['b'] }];
  const companies = [c('a', 'Pulsewave', { sameAs: ['b'], country: '' }), c('b', 'Pulsewave', { sameAs: ['a'] }), c('x', 'Other')];
  assert.equal(applyMilestones(companies, list, grants), 2);
  const [a, b, other] = companies;
  assert.equal(a.country, 'Germany');
  assert.equal(b.country, 'United States', 'what is known stays');
  assert.deepEqual(a.milestones.map((x) => x.kind), ['fda', 'grant']);
  assert.deepEqual(b.milestones, a.milestones);
  assert.equal(other.milestones, undefined);
  assert.equal(N.stepText(a.milestones[0]), 'FDA 510(k) cleared, Dec 2026');
  assert.equal(N.stepText(a.milestones[1]), '$300K grant, SBIR Phase I, NIH, Nov 2026');
  assert.ok(N.signals(a, new Date('2026-12-20')).some((s) => /cleared by the FDA/.test(s.text)));
  assert.ok(N.facts(a).some(([k]) => k === 'US grants'));
  assert.ok(N.note(a).includes('## On record'));
});

test('the board: one line per startup, new ones only', () => {
  const x = (id, kind, date) => ({ id, kind, date, startup: 'a', company: 'Pulsewave', title: 'T', step: 'S', url: 'https://a.example' });
  const rows = healthRows([x('1', 'fda', '2026-12-10'), x('2', 'trial', '2026-12-01'), x('3', 'trial', '2026-06-01')], [c('a', 'Pulsewave')], facts, NOW);
  assert.equal(rows.length, 1);
  assert.deepEqual([rows[0].id, rows[0].kind, rows[0].more], ['a', 'fda', 1]);
});

test('the committed milestones belong to startups of this dataset', () => {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/milestones.json'), 'utf8'));
  const ids = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '../data/all.json'), 'utf8')).map((x) => x.id));
  assert.ok(all.length > 400);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  for (const x of all) assert.ok(ids.has(x.startup) && x.title && /^https:\/\/(www\.accessdata\.fda\.gov|clinicaltrials\.gov)\//.test(x.url) && /^\d{4}-\d\d-\d\d$/.test(x.date), x.id);
});

test('a startup abroad that applies through its US company', () => {
  const { ownersOf } = require('../src/milestones');
  const co = (id, name, country) => ({ id, name, country, website: `https://${id}.com`, description: 'Medical device for the heart', tags: ['Healthcare'] });
  const owner = ownersOf([co('a', 'Powerful Medical', 'Slovakia'), co('b', 'Lumen', 'Slovakia')]);
  assert.equal((owner('POWERFUL MEDICAL INC.', 'US') || {}).id, 'a');
  assert.equal(owner('Powerful Medical', 'DE'), null, 'another country is another company');
  assert.equal(owner('Lumen Inc.', 'US'), null, 'a short name is shared by many');
});
