const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const R = require('../docs/regions.js');
const { buildPlaces, buildLive } = require('../src/live');

const line = (type, country, date, text) => ({ type, country, date, text: text || `${type} ${country} ${date}`, url: './' });
const world = [line('total', '', '2026-12-23', 'Everybody'), line('round', 'Sweden', '2026-12-22'), line('grant', 'United States', '2026-12-22'), line('added', 'Nepal', '2026-12-20'), line('added', '', '2026-12-19', 'Somebody'), line('event', '', '2026-12-27', 'A call'), line('raise', '', '2026-12-27', 'Odds')];
const places = [line('round', 'Turkey', '2026-12-10'), line('added', 'Turkey', '2026-12-12'), line('raise', 'Turkey', '2026-12-23'), line('round', 'Turkey', '2026-12-16'), line('round', 'Egypt', '2026-12-20'), line('total', 'Germany', '2026-12-23'), line('round', 'Germany', '2026-12-23'), line('event', 'Turkey', '2027-01-20')];

test('news bar: the own country first, then around it, then the world', () => {
  const l = R.lines(world, places, { place: 'Turkey' });
  assert.deepEqual(l.slice(0, 3).map((x) => x.type), ['round', 'added', 'round'], 'one kind after the other');
  assert.equal(l[0].date, '2026-12-16', 'the newest round first');
  assert.equal(l[3].text, 'Everybody', 'after three lines of the region one from the world');
  const at = (c) => l.findIndex((x) => x.country === c);
  assert.ok(at('Turkey') < at('Egypt') && at('Egypt') < at('Germany'), 'MENA before the rest of Europe');
  assert.ok(!l.some((x) => x.type === 'total' && x.country === 'Germany'), 'no sums of other countries');
  assert.ok(!l.some((x) => x.type === 'grant'), 'no grant from far away');
  assert.ok(l.every((x) => ['round', 'added', 'total'].includes(x.type)), 'only what happened: no odds, no calendar');
  assert.equal(new Set(l.map((x) => x.text)).size, l.length, 'no line twice');
});

test('news bar: the whole world as it is, a region, and kinds left out', () => {
  assert.deepEqual(R.lines(world, places, {}), world.filter((x) => !['event', 'raise'].includes(x.type)));
  assert.deepEqual(R.lines(world, places, { place: 'Europe' }).filter((x) => places.includes(x)).map((x) => x.country).sort(), ['Germany', 'Germany', 'Turkey', 'Turkey', 'Turkey']);
  const quiet = R.lines(world, places, { place: 'Turkey', off: ['money'] });
  assert.ok(quiet.length && quiet.every((x) => x.type === 'added'));
  for (const p of R.PICKS) assert.ok(R.isRegion(p), p);
  assert.ok(R.isPlace('Turkey') && R.isPlace('world') && !R.isPlace('Atlantis') && !R.isPlace(''));
  // Every kind of news that is told can be left out.
  const kinds = new Set(R.KINDS.flatMap((k) => k.types));
  const js = fs.readFileSync(path.join(__dirname, '../docs/live.js'), 'utf8');
  for (const k of js.match(/const KINDS = \{(.*?)\}/)[1].match(/\w+(?=: ")/g)) assert.ok(kinds.has(k), k);
});

test('news of each country: a few of each kind, real countries only, nothing for schools', () => {
  const now = new Date('2026-12-23T12:00:00Z');
  const round = (i, more) => ({ company: `Co ${i}`, country: 'Turkey', date: `2026-12-${10 + i}`, amountEur: i * 1e6, investors: [], sectors: [], ...more });
  const input = {
    now, companies: [{ id: 'a', name: 'New Co', country: 'Turkey', description: 'Maps for bees', newSince: '2026-12-01' }, { id: 'b', name: 'Old Co', country: 'Turkey', newSince: '2026-01-01' }],
    rounds: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => round(i)).concat(round(0, { company: 'Silent', amountEur: null }), round(1, { company: 'Nowhere', country: '' }), round(1, { company: 'Long ago', date: '2026-06-01' })),
    events: [{ name: 'School Hack', country: 'Turkey', start: '2026-12-28', audience: 'High school students', type: 'hackathon' }, { name: 'Real Hack', country: 'Turkey', city: 'Izmir', start: '2026-12-29', type: 'hackathon' }],
    grants: [], raise: { startups: [{ company: 'Next Co', country: 'Turkey', chance: 30, times: 5 }] },
    movers: { health: [{ id: 'h', company: 'Med', country: 'Turkey', title: 'A study', kind: 'trial', date: '2026-12-20' }] },
  };
  const { items } = buildPlaces(input);
  const texts = items.map((x) => x.text).join('\n');
  assert.ok(items.every((x) => x.country));
  assert.ok(items.filter((x) => x.type === 'round').length <= 8);
  assert.match(texts, /Co 9 from Turkey raised €9M/);
  assert.match(texts, /New Co from Turkey: Maps for bees/);
  assert.match(texts, /10 rounds in Turkey, €45M raised in 30 days/);
  assert.match(texts, /Real Hack in Izmir/);
  assert.doesNotMatch(texts, /School Hack|Silent|Nowhere|Long ago|Old Co/);
  assert.equal(items.find((x) => x.type === 'health').label, 'Trial', 'a registered study is no FDA clearance');
  assert.ok(!buildLive(input).items.some((x) => /School Hack/.test(x.text)));
});

test('the published news of each country: known countries, pages of this site', () => {
  const { items } = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/live-places.json'), 'utf8'));
  const js = fs.readFileSync(path.join(__dirname, '../docs/live.js'), 'utf8');
  const inSite = new RegExp(js.match(/\(\/(\^.+?\$)\/\w*\.test\(/)[1]);
  assert.ok(items.length > 50);
  for (const x of items) { assert.ok(R.isPlace(x.country), x.country); assert.match(x.url, inSite); }
});

test('the bar is named after the region while the country itself has no news', () => {
  const at = (...l) => l.map((country) => ({ type: 'round', country, text: country, date: '2026-12-20' }));
  assert.equal(R.told(at('Turkey', 'Germany'), 'Turkey'), 'Turkey');
  assert.equal(R.told(at('Turkey', 'Germany'), 'United Arab Emirates'), 'MENA');
  assert.equal(R.told(at('Germany'), 'Austria'), 'DACH');
  assert.equal(R.told(at('Germany'), 'Brazil'), 'world');
  assert.equal(R.told([], 'Europe'), 'Europe');
});
