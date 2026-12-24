// What we put right on the records: wrong facts, texts in other languages, gaps
// another record of the same startup fills.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { correct, toEnglish, englishHalf, CORRECTIONS } = require('../src/corrections');
const { finalizeCompanies, shareFacts } = require('../src/finalize');

test('texts in two languages keep the English half, one-language ones get the translation we made', () => {
  assert.equal(englishHalf('No waste, and no one left behind. | 誰も、何も捨てられない世界を目指す'), 'No waste, and no one left behind.');
  assert.equal(englishHalf('Support for pregnancy/fertility treatment / 妊娠/不妊治療に取り組んでいるカップル向け'), 'Support for pregnancy/fertility treatment');
  assert.equal(englishHalf('A ring -shaped sensor / 指輪型の超小型センサーで生体情報を取得'), 'A ring-shaped sensor');
  assert.equal(englishHalf('Cooling chips from earth to space. AIと放射冷却メタマテリアルを組み合わせます。'), 'Cooling chips from earth to space.');
  assert.equal(englishHalf('Software and hardware / tools for teams'), '');
  assert.equal(toEnglish('キャッシュフローのマネジメント\n及び予測'), '');
  assert.equal(toEnglish('キャッシュフローのマネジメント及び予測'), 'Cash flow management and forecasting.');
  const [x] = finalizeCompanies([{ source: 'plugandplay', name: 'pipon株式会社', website: 'https://pipon.net', description: 'キャッシュフローのマネジメント及び予測' }]);
  assert.deepEqual([x.id, x.name, x.description, x.descriptionOriginal], ['plugandplay-pipon', 'pipon', 'Cash flow management and forecasting.', 'キャッシュフローのマネジメント及び予測']);
  assert.deepEqual(finalizeCompanies([x]), [x], 'a second run changes nothing');
});

test('a correction only replaces what it was made for', () => {
  const at = (description) => correct([{ id: 'jstartup-rapyuta-robotics', description }])[0].description;
  assert.equal(at('Raksul aims to change the world.'), '');
  assert.equal(at('Robots for warehouses.'), 'Robots for warehouses.');
});

test('a gap is filled from the other record, founders with their origin, and Y Combinator keeps its own', () => {
  const rec = (id, source, more) => ({ id, source, name: 'Acme', website: 'https://acme.com', alsoIn: ['x'], sameAs: ['a', 'b', 'c'].filter((o) => o !== id), founders: [], social: {}, ...more });
  const list = () => [rec('a', 'startx', {}), rec('b', 'sosv', { description: 'Robots', founders: [{ name: 'Ada Lovelace' }] }), rec('c', 'yc', {})];
  const out = shareFacts(list());
  assert.deepEqual(out.map((x) => [x.description, x.founders.length, x.foundersFrom]), [['Robots', 1, 'b'], ['Robots', 1, undefined], ['Robots', 0, undefined]]);
  assert.deepEqual(shareFacts(out.map((x) => ({ ...x }))), out);
});

test('the list of corrections fits the data, and none is left to make', () => {
  const by = new Map(JSON.parse(fs.readFileSync(path.join(__dirname, '../data/all.json'), 'utf8')).map((x) => [x.id, x]));
  for (const x of CORRECTIONS) {
    assert.ok(by.has(x.id) && x.why && (x.was || x.now), x.id);
    if (x.was) assert.ok(!String(by.get(x.id)[x.field]).startsWith(x.was), x.id);
    else assert.ok(by.get(x.id)[x.field], x.id);
  }
});

test('who bought a startup: with a source always, without one only where the portfolio says it was sold', () => {
  const { BOUGHT } = require('../src/corrections');
  assert.ok(BOUGHT.length > 100);
  const known = BOUGHT.find((x) => x.source), plain = BOUGHT.find((x) => !x.source);
  assert.match(known.source, /^https:\/\//);
  const at = (id, isExit) => { const c = correct([{ id, isExit }])[0]; return [c.isExit, c.acquirer, c.acquiredYear, c.acquiredSource]; };
  assert.deepEqual(at(known.ids[0], false), [true, known.acquirer, known.year, known.source]);
  assert.deepEqual(at(plain.ids[0], false), [false, undefined, undefined, undefined]);
  assert.deepEqual(at(plain.ids[0], true), [true, plain.acquirer, undefined, undefined]);
  const all = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'all.json'), 'utf8')).map((c) => c.id));
  assert.deepEqual(BOUGHT.flatMap((x) => x.ids).filter((id) => !all.has(id)), []);
});

test('a name in other letters is written the way the company writes it; its own stays beside it', () => {
  const { latinName } = require('../src/corrections');
  const names = { 'pnp-a': ['ココナラ', 'Coconala'] };
  const read = (c) => { latinName(c, names); return c; };
  assert.deepEqual(read({ id: 'pnp-a', name: 'ココナラ' }), { id: 'pnp-a', name: 'Coconala', nameOriginal: 'ココナラ' });
  // Tomorrow's fetch: the source still says ココナラ, we knew it as Coconala.
  assert.deepEqual(read({ id: 'pnp-a', name: 'ココナラ', formerNames: ['Coconala'] }), { id: 'pnp-a', name: 'Coconala', nameOriginal: 'ココナラ' });
  assert.deepEqual(read({ id: 'pnp-a', name: 'Coconala', nameOriginal: 'ココナラ', formerNames: ['Skill Market'] }), { id: 'pnp-a', name: 'Coconala', nameOriginal: 'ココナラ', formerNames: ['Skill Market'] });
  assert.deepEqual(read({ id: 'pnp-a', name: 'Coconala Holdings', nameOriginal: 'ココナラ' }), { id: 'pnp-a', name: 'Coconala Holdings' }, 'renamed at the source');
  const list = require('../src/data/names.json');
  const all = new Map(require('../data/all.json').map((c) => [c.id, c]));
  for (const [id, [original, name]] of Object.entries(list)) {
    assert.ok(all.has(id), id);
    assert.match(original, /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/, id);
    assert.doesNotMatch(name, /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/, id);
  }
});

test('a startup listed under an old name is shown under the one it uses, with the old one beside it', () => {
  const [c] = correct([{ id: '500-lready', name: 'Lready', tags: [] }]);
  assert.equal(c.name, 'Life360');
  assert.equal(c.nameOriginal, 'Lready');
  const all = new Map(require('../data/all.json').map((x) => [x.id, x]));
  for (const [id, [original, name]] of Object.entries(require('../src/data/own-names.json'))) {
    assert.ok(all.has(id) && original && name && original !== name, id);
    assert.equal(all.get(id).name, name, id);
    assert.equal(all.get(id).nameOriginal, original, id);
  }
});

test('the kind of company leaves the name, and stays beside it', () => {
  const { withoutForm } = require('../src/clean');
  for (const [a, b] of [['NovaResp Technologies Inc.', 'NovaResp Technologies'], ['Polar Star Space CO.,Ltd', 'Polar Star Space'], ['Codigital 360 Solutions Sociedad Limitada.', 'Codigital 360 Solutions'], ['Halophase Pty Ltd', 'Halophase'],
    ['Vermoonagi S.L.', 'Vermoonagi'], ['IB Inc', 'IB Inc'], ['Pair Co', 'Pair Co'], ['Slice', 'Slice'], ['Visas', 'Visas'], ['Zinc', 'Zinc'], ['Life is Tech', 'Life is Tech']]) assert.equal(withoutForm(a), b);
  const once = correct([{ id: 'x-1', name: 'Zolvers SRL', tags: [] }]);
  assert.deepEqual([once[0].name, once[0].nameOriginal], ['Zolvers', 'Zolvers SRL']);
  const twice = correct([{ ...once[0] }]);
  assert.deepEqual([twice[0].name, twice[0].nameOriginal], ['Zolvers', 'Zolvers SRL'], 'and tomorrow again');
  // Tomorrow's fetch finds the same record, and "Telly" and "Telly Inc" stay two.
  const { mergeLiveWithCommitted } = require('../src/sources');
  const prior = [{ id: 'x-telly', name: 'Telly', website: 'https://telly.com' }, { id: 'x-telly-inc', name: 'Telly', nameOriginal: 'Telly Inc', website: 'https://telly.com' }, { id: 'x-old', name: 'New Name', nameOriginal: 'Old Name' }];
  const { companies } = mergeLiveWithCommitted(prior, [{ name: 'Telly', website: 'https://telly.com' }, { name: 'Old Name' }]);
  assert.deepEqual(companies.map((c) => c.id).sort(), ['x-old', 'x-telly', 'x-telly-inc']);
});

test('a misspelled town gets its name, a programme in the place of a sector moves aside', () => {
  const [a, b, c] = correct([
    { id: 'x-1', name: 'A', location: 'Okmoes, Michigan, United States', tags: ['Climate tech'] },
    { id: 'x-2', name: 'B', location: 'Tel-Aviv, Israel', tags: ['Global Overseas Acceleration & Learning (GOAL)'], extra: { city: 'x' } },
    { id: 'x-3', name: 'C', location: 'Tustin, California, United States', tags: [] },
  ]);
  assert.equal(a.location, 'Okemos, Michigan, United States');
  assert.equal(b.location, 'Tel Aviv, Israel');
  assert.deepEqual([b.tags, b.extra], [[], { city: 'x', track: 'Global Overseas Acceleration & Learning (GOAL)' }]);
  assert.equal(c.location, 'Tustin, California, United States', 'a real town, however rare');
});

test('a place in capitals is written like the others, a short name stays', () => {
  const at = (location) => correct([{ id: 'x-1', name: 'X', location }])[0].location;
  assert.equal(at('GREAT BARRINGTON, Massachusetts, United States'), 'Great Barrington, Massachusetts, United States');
  assert.equal(at('UNITED KINGDOM'), 'United Kingdom');
  assert.equal(at('HIPODROMO-CUAUHTEMOC, Federal District, Mexico'), 'Hipodromo-Cuauhtemoc, Federal District, Mexico');
  for (const as of ['USA', 'NYC, USA', 'San Francisco, CA, USA']) assert.equal(at(as), as);
});

test('what a well-known company does: only where nobody says it, each startup once', () => {
  const { LINES, correct } = require('../src/corrections');
  const rows = require('../src/data/lines.json');
  assert.equal(LINES.size, rows.flatMap((x) => x.ids).length, 'no startup twice');
  for (const x of rows) assert.ok(x.text.length > 9 && x.text.length < 110 && /[.]$|\)\.$/.test(x.text) && !/[‘’“”—]/.test(x.text), x.text);
  const [mine, theirs] = correct([{ id: 'a16z-github', name: 'GitHub', description: '' }, { id: 'svangel-github', name: 'GitHub', description: 'Their own text.' }]);
  assert.match(mine.description, /developers/);
  assert.equal(theirs.description, 'Their own text.');
});

test('the country of well-known companies, added by hand: real names, each startup once', () => {
  const lands = require('../src/data/countries.json');
  const all = require('../data/all.json');
  const by = new Map((all.companies || all).map((c) => [c.id, c]));
  const names = new Set([...by.values()].filter((c) => c.countryVia !== 'known').map((c) => c.country));
  const ids = Object.values(lands).flat();
  assert.equal(new Set(ids).size, ids.length);
  for (const [land, list] of Object.entries(lands)) { assert.ok(names.has(land), land); for (const id of list) assert.ok(by.get(id) && by.get(id).country, id); }
});
