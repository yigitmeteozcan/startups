const test = require('node:test');
const assert = require('node:assert/strict');
const { findTwins, withoutLoans } = require('../src/twins');
const { finalizeCompanies } = require('../src/finalize');
const { mergeLiveWithCommitted, committedFor } = require('../src/sources');
const { realText, cleanText } = require('../src/clean');
const LOOKED_UP = require('../src/data/twins.json');

const rec = (id, more = {}) => ({ id, name: 'Cobalt', source: id.split('-')[0], website: '', description: '', country: '', tags: [], founders: [], social: {}, ...more });
const filler = Array.from({ length: 60 }, (_, i) => rec(`x-${i}`, { name: `Startup ${i}`, description: `Software number ${i}` }));
const ids = (list) => findTwins([...list, ...filler]).map((g) => g.map((c) => c.id).sort().join('+'));

test('the same name is not enough, one more fact is', () => {
  assert.deepEqual(ids([rec('a-1', { description: 'Pen testing' }), rec('b-1', { description: 'Blue paint for walls' })]), []);
  assert.deepEqual(ids([rec('a-1', { founders: [{ name: 'Jacob Hansen' }] }), rec('b-1', { founders: [{ name: 'Jacob  HANSEN' }] })]), ['a-1+b-1']);
  assert.deepEqual(ids([rec('a-1', { founders: [{ name: 'Jacob' }] }), rec('b-1', { founders: [{ name: 'Jacob' }] })]), [], 'a first name is not a person');
  const text = 'Penetration testing as a service.';
  assert.deepEqual(ids([rec('a-1', { description: text }), rec('b-1', { description: text.toUpperCase() })]), ['a-1+b-1']);
});

test('name, place and trade: only when it can be nobody else', () => {
  const a = rec('a-1', { description: 'Quantum sensors for hospitals', country: 'France' });
  const b = rec('b-1', { description: 'Hospitals see more with our quantum sensors' });
  assert.deepEqual(ids([a, b]), ['a-1+b-1']);
  assert.deepEqual(ids([a, { ...b, country: 'Japan' }]), [], 'another country');
  assert.deepEqual(ids([a, b, rec('c-1', { description: 'Quantum sensors for hospitals and labs', country: 'Japan' })]), [], 'could be either');
  assert.deepEqual(ids([{ ...a, website: 'https://cobalt.fr' }, { ...b, website: 'https://cobalt.io' }]), [], 'two addresses and an unknown country');
});

test('what a twin lends is marked, and never becomes a fact', () => {
  const founders = [{ name: 'Jacob Hansen' }];
  const own = rec('alchemist-cobalt', { description: 'Penetration testing as a service.' });
  const other = rec('500-cobalt', { source: '500', description: own.description, website: 'https://cobalt.io', location: 'Denver, CO, United States', founders });
  const out = finalizeCompanies([own, other]);
  const lent = out[0];
  assert.deepEqual([lent.website, lent.websiteFrom, lent.founders.length, lent.foundersFrom, lent.country], ['https://cobalt.io', '500-cobalt', 1, '500-cobalt', 'United States']);
  assert.deepEqual([lent.sameAs, lent.alsoIn], [['500-cobalt'], ['500']]);
  assert.deepEqual(finalizeCompanies(out), out, 'a second run changes nothing');
  // The next day's fetch meets the record without the loan.
  const prior = committedFor('alchemist', out);
  assert.deepEqual([prior[0].website, prior[0].founders, 'websiteFrom' in prior[0]], ['', [], false]);
  const next = mergeLiveWithCommitted(prior, [{ ...own, id: undefined }]).companies;
  assert.deepEqual([next.length, next[0].website, next[0].founders.length], [1, '', 0]);
  assert.equal(withoutLoans(other), other);
});

test('texts that say nothing are empty, broken ones are whole', () => {
  for (const t of ['-', '.', 'TBD', 'Yes', 'Vietnam', '�Ƽ�̳���']) assert.equal(realText(cleanText(t)), '', t);
  assert.equal(realText('.lumen - Empowering the blind'), '.lumen - Empowering the blind');
  assert.equal(realText(': SecureCharge FLEX: charging'), 'SecureCharge FLEX: charging');
  assert.equal(realText('Singapore', 'Singapore'), 'Singapore');
  assert.equal(cleanText('your friendsâ€™ activity'), 'your friends’ activity');
});

test('the pairs that were looked up exist, with a reason', () => {
  const by = new Map(JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../data/all.json'))).map((c) => [c.id, c]));
  for (const x of LOOKED_UP) {
    assert.ok(x.why, x.ids.join());
    const [a, b] = x.ids.map((id) => by.get(id));
    assert.ok(a && b, x.ids.join());
    assert.equal((a.sameAs || []).includes(b.id), !x.different, x.ids.join());
  }
});

test('a source that answers with nothing is asked once more, one that refuses is not', async () => {
  const { gatherAll } = require('../src/sources');
  const calls = { shy: 0, shut: 0 };
  const fetchers = {
    shy: async () => (++calls.shy === 1 ? [] : [{ name: 'Acme', website: 'https://acme.com' }]),
    shut: async () => { calls.shut++; throw new Error('HTTP 403 from https://example.com'); },
  };
  const out = await gatherAll({ sources: ['shy', 'shut'], fetchers, committedFile: '/nowhere.json', onLog: () => {}, retryAfterMs: 0 });
  assert.deepEqual(calls, { shy: 2, shut: 1 });
  assert.deepEqual([out.statuses.shy.status, out.companies.length], ['live', 1]);
});

test('a startup with a new name and a new website is still that startup', () => {
  const { finalizeCompanies } = require('../src/finalize');
  const { markNew } = require('../src/newness');
  const { mergeLiveWithCommitted } = require('../src/sources');
  const co = (id, name, more = {}) => ({ id, source: 'yc', name, website: `https://${id}.com`, description: `What ${name} does for its customers`, tags: [], founders: [], year: 2026, program: 'YC Summer 2026', ...more });
  const team = [{ name: 'Adi Singh' }, { name: 'Sven Myhre' }];
  const list = [
    co('yc-reason', 'Reason', { founders: team, firstSeen: '2026-12-04' }), co('yc-folsom', 'Folsom', { founders: team, listed: false }),
    co('yc-bento', 'Bento', { formerNames: ['Hatchways'] }), co('yc-hatchways', 'Hatchways', { listed: false }),
    co('yc-flash', 'Flash', { formerNames: ['Mantle'], founders: [{ name: 'Somebody Else' }] }), co('yc-mantle', 'Mantle', { listed: false, founders: [{ name: 'Kieran White' }] }),
    co('yc-second', 'Second try', { founders: [{ name: 'Dillon Erb' }, { name: 'Daniel Kobran' }] }), co('yc-first', 'First try', { founders: [{ name: 'Dillon Erb' }, { name: 'Daniel Kobran' }], year: 2015 }),
    co('yc-fresh', 'Fresh', { firstSeen: '2026-12-04' })];
  const out = new Map(markNew(finalizeCompanies(list)).map((c) => [c.id, c]));
  assert.deepEqual([...out.values()].map((c) => (c.sameAs || []).join()), ['yc-folsom', 'yc-reason', 'yc-hatchways', 'yc-bento', '', '', '', '', '']);
  assert.deepEqual(out.get('yc-reason').formerNames, ['Folsom']);
  const bare = new Map(finalizeCompanies(list.map((c) => (c.id === 'yc-bento' ? { ...c, website: '', description: '' } : c))).map((c) => [c.id, c])).get('yc-bento');
  assert.deepEqual([bare.website, bare.description], ['', ''], 'the old site and text are not lent to the new name');
  assert.deepEqual([out.get('yc-reason').newSince, out.get('yc-fresh').newSince], [undefined, '2026-12-04'], 'a new name is not a new startup');

  const { companies, added, delisted } = mergeLiveWithCommitted([co('yc-old', 'Old Name')], [{ ...co('x', 'New Name'), id: undefined, formerNames: ['Old Name'] }]);
  assert.deepEqual([companies.length, companies[0].id, companies[0].name, added, delisted], [1, 'yc-old', 'New Name', 0, 0]);
});

test('one LinkedIn page under one name, and a name it had before', () => {
  const { findTwins } = require('../src/twins');
  const co = (id, name, linkedin, more = {}) => ({ id, source: id.split('-')[0], name, website: '', description: '', tags: [], founders: [], social: { linkedin: linkedin && `https://www.linkedin.com/company/${linkedin}` }, ...more });
  const pairs = (list) => findTwins(list).map((g) => g.map((c) => c.id).join('+'));
  assert.deepEqual(pairs([co('yc-airbyte', 'Airbyte', 'airbytehq', { founders: [{ name: 'Michel Tricot' }], description: 'The open standard' }), co('plugandplay-airbyte', 'Airbyte', 'airbytehq', { description: 'Syncs data' })]), ['yc-airbyte+plugandplay-airbyte']);
  assert.deepEqual(pairs([co('techstars-pana', 'Pana', 'panaapp', { founders: [{ name: 'Devon Tivona' }] }), co('yc-pana', 'Pana', 'panaapp', { founders: [{ name: 'Luis Pena' }] })]), [], 'other founders: another startup');
  assert.deepEqual(pairs([co('yc-peoplecq', 'PeopleCQ', '', { formerNames: ['NowPay'], founders: [{ name: 'Mostafa Ashour' }] }), co('500-nowpay', 'NowPay', '', { founders: [{ name: 'Mostafa Ashour' }] })]), ['yc-peoplecq+500-nowpay']);
  assert.deepEqual(pairs([co('yc-new', 'New Name', '', { formerNames: ['Circle'] }), co('500-circle', 'Circle', '')]), [], 'the old name alone says nothing');
});

test('two startups with one address that we know to be different stay two', () => {
  const { apart } = require('../src/twins');
  assert.equal(apart({ id: 'plugandplay-telly' }, { id: 'plugandplay-telly-inc' }), true);
  assert.equal(apart({ id: 'plugandplay-telly-inc' }, { id: 'plugandplay-telly' }), true);
  assert.equal(apart({ id: 'plugandplay-telly' }, { id: 'yc-heap' }), false);
});
