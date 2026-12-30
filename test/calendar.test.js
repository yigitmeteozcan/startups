'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const C = require('../docs/calendar.js');
const { writeCalendars } = require('../src/calendar');

const HACK = { id: 'hackclub-1', name: 'Hack, Build & Ship; again', summary: 'Two days of building.', url: 'https://hack.example/a?b=1&c=2', start: '2027-01-30', end: '2027-01-31', city: 'İstanbul', country: 'Turkey' };
const CALL = { id: 'eu-9', name: 'Open call', url: 'https://ec.example/9', deadline: '2027-02-28', start: '2026-12-01' };

test('drafts: the days, the place and the link are filled in', () => {
  const g = new URL(C.google(HACK));
  assert.equal(g.origin + g.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(g.searchParams.get('text'), HACK.name);
  assert.equal(g.searchParams.get('dates'), '20270130/20270201', 'the last day is included');
  assert.equal(g.searchParams.get('location'), 'İstanbul, Turkey');
  assert.ok(g.searchParams.get('details').endsWith(HACK.url));
  assert.equal(new URL(C.google(CALL)).searchParams.get('dates'), '20270228/20270301', 'a call is its deadline');
  const o = new URL(C.outlook(CALL));
  assert.equal(o.searchParams.get('subject'), 'Deadline: Open call');
  assert.equal(o.searchParams.get('allday'), 'true');
  assert.ok(!C.outlook(HACK).includes('+'), 'Outlook would show the plus signs');
});

test('Apple file: valid lines, escaped text, folded by bytes', () => {
  const text = C.ics([HACK], { stamp: new Date('2026-12-22T06:00:00Z') });
  assert.ok(text.startsWith('BEGIN:VCALENDAR\r\n') && text.endsWith('END:VCALENDAR\r\n'));
  for (const line of text.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  const flat = text.replace(/\r\n /g, '');
  assert.ok(flat.includes('SUMMARY:Hack\\, Build & Ship\\; again'));
  assert.ok(flat.includes('DTSTART;VALUE=DATE:20270130\r\nDTEND;VALUE=DATE:20270201'));
  assert.ok(flat.includes('DTSTAMP:20261222T060000Z'));
});

test('files: one per coming event and one with all, not touched when nothing changed', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cal-'));
  assert.equal(writeCalendars(root, [HACK], '2026-12-22T06:00:00Z'), null, 'no docs folder, no files');
  fs.mkdirSync(path.join(root, 'docs'));
  assert.equal(writeCalendars(root, [HACK, CALL, { ...HACK, id: 'old', start: '2026-01-01', end: '2026-01-02' }], '2026-12-22T06:00:00Z'), 2);
  const dir = path.join(root, 'docs/calendar');
  assert.deepEqual(fs.readdirSync(dir).sort(), ['all.ics', 'eu-9.ics', 'hackclub-1.ics']);
  const before = fs.readFileSync(path.join(dir, 'all.ics'), 'utf8');
  assert.equal(before.match(/BEGIN:VEVENT/g).length, 2);
  writeCalendars(root, [HACK, CALL], '2026-12-23T06:00:00Z');
  assert.equal(fs.readFileSync(path.join(dir, 'all.ics'), 'utf8'), before);
  fs.rmSync(root, { recursive: true });
});

test('every event on the site has its calendar file', () => {
  const events = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/events.json'), 'utf8'));
  const list = Array.isArray(events) ? events : events.events;
  const today = new Date().toISOString().slice(0, 10);
  for (const e of list.filter((x) => (x.end || x.deadline || x.start) > today)) assert.ok(fs.existsSync(path.join(__dirname, '../docs', C.file(e))), e.id);
});

test('every job that writes events writes their calendar files too', () => {
  for (const f of ['scripts/fetch-live.js', 'src/dataset.js']) assert.match(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), /^\s+writeCalendars\(/m, f);
});
