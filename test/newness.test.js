const test = require('node:test');
const assert = require('node:assert');
const { markNew, isNewcomer } = require('../src/newness');

const c = (o) => ({ name: 'X', source: 'yc', firstSeen: '2026-12-17', ...o });

test('an old startup that was listed late is not new', () => {
  assert.equal(isNewcomer(c({ source: 'techstars', year: 2022, program: 'Techstars Austin 2022' })), false);
  assert.equal(isNewcomer(c({ year: 2013, program: 'YC Summer 2013' })), false);
  assert.equal(isNewcomer(c({ source: 'techstars', year: 2025 })), false);
  assert.equal(isNewcomer(c({ year: 2026, program: 'YC Winter 2026' })), false, 'the batch began almost a year earlier');
});

test('without a year nothing is claimed', () => {
  for (const year of ['', undefined, null, 0, 'soon']) assert.equal(isNewcomer(c({ source: 'plugandplay', year, program: 'Plug and Play' })), false);
});

test('a real newcomer is new', () => {
  assert.equal(isNewcomer(c({ year: 2026, program: 'YC Fall 2026' })), true);
  assert.equal(isNewcomer(c({ year: 2026, program: 'YC Summer 2026' })), true);
  assert.equal(isNewcomer(c({ year: 2027, program: 'YC Winter 2027' })), true);
  assert.equal(isNewcomer(c({ source: 'antler', year: 2026, program: 'Antler' })), true);
  assert.equal(isNewcomer(c({ source: 'antler', year: '2026', firstSeen: '2027-02-10' })), true, 'last year’s class, listed in the first quarter');
  assert.equal(isNewcomer(c({ source: 'antler', year: 2026, firstSeen: '2027-05-10' })), false);
});

test('gone or never tracked is not new, and an old mark is taken back', () => {
  assert.equal(isNewcomer(c({ year: 2026, firstSeen: undefined })), false);
  assert.equal(isNewcomer(c({ year: 2026, isExit: true })), false);
  assert.equal(isNewcomer(c({ year: 2026, status: 'inactive' })), false);
  assert.equal(isNewcomer(c({ year: 2026, listed: false })), false);
  const list = markNew([c({ year: 2026 }), c({ year: 2015, newSince: '2026-12-17' })]);
  assert.deepEqual(list.map((x) => x.newSince), ['2026-12-17', undefined]);
  assert.equal(list[1].firstSeen, '2026-12-17', 'the date it was first listed stays');
});
