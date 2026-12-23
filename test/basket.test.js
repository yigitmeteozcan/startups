'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Basket = require('../docs/basket.js');

const card = (x) => ({ name: x.name, id: x.id, website: x.website, sector: x.sectors });
const items = (list) => new Map(list.map((x) => [x.id, x]));

test('what is ticked on one page stays when another page is used', () => {
  let s = Basket.put({}, 'startups', ['yc-a', 'yc-b'], items([{ id: 'yc-a', name: 'A' }, { id: 'yc-b', name: 'B' }]), card);
  s = Basket.put(s, 'parks', ['tp-x'], items([{ id: 'tp-x', name: 'X' }]), card);
  assert.equal(Basket.total(s), 3);
  assert.equal(Basket.total(s, 'parks'), 2);
  assert.deepEqual(Basket.words(Basket.counts(s)), ['2 startups', '1 technopark company']);
  assert.deepEqual(Basket.rows(s).map((r) => `${r.section} ${r.name}`), ['Startups A', 'Startups B', 'Technoparks X']);
  s = Basket.put(s, 'startups', [], new Map(), card);
  assert.deepEqual(Object.keys(s), ['parks']);
});

test('a page that has not loaded its list yet keeps the cards it had', () => {
  let s = Basket.put({}, 'funding', ['a', 'b'], new Map([['a', { name: 'A' }], ['b', { name: 'B' }]]), card);
  s = Basket.put(s, 'funding', ['a', 'b', 'c'], new Map([['c', { name: 'C' }]]), card);
  assert.deepEqual(Basket.rows(s).map((r) => r.name), ['A', 'B', 'C']);
});

test('the same startup from two pages is one row that names both', () => {
  let s = Basket.put({}, 'startups', ['yc-a'], items([{ id: 'yc-a', name: 'A' }]), card);
  s = Basket.put(s, 'raise', ['yc-a'], items([{ id: 'yc-a', name: 'A', website: 'https://a.co', sectors: ['AI', 'Health'] }]), card);
  const [row, ...rest] = Basket.rows(s);
  assert.equal(rest.length, 0);
  assert.equal(row.section, 'Startups; Raise radar');
  assert.equal(row.website, 'https://a.co');
  assert.equal(row.sector, 'AI; Health');
});

test('too many are counted, not carried', () => {
  const many = Array.from({ length: Basket.MOST + 1 }, (_, i) => ({ id: `yc-${i}`, name: `N${i}` }));
  const s = Basket.put({}, 'startups', many.map((x) => x.id), items(many), card);
  assert.equal(Basket.total(s), Basket.MOST + 1);
  assert.equal(Basket.rows(s).length, 0);
});

test('a startup is completed from its whole record, without losing what the page said', () => {
  const row = { section: 'Raise radar', name: 'A', about: '41% chance', ours: true, id: 'yc-a' };
  Basket.complete(row, { id: 'yc-a', name: 'A', description: 'Makes a.', website: 'https://a.co', founders: [{ name: 'Ada', linkedin: 'https://linkedin.com/in/ada' }], social: { linkedin: 'https://linkedin.com/company/a' } });
  assert.equal(row.about, '41% chance');
  assert.equal(row.people, 'Ada');
  assert.equal(row.linkedin, 'https://linkedin.com/company/a https://linkedin.com/in/ada');
});

test('damaged storage gives an empty selection', () => {
  assert.deepEqual(Basket.clean(null), {});
  assert.deepEqual(Basket.clean({ startups: { n: 'x' }, other: { n: 3 }, parks: { n: 1 } }), { parks: { n: 1, cards: {} } });
});
