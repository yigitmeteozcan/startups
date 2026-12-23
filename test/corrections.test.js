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
