'use strict';
// The live demo: made-up people only, every step has its words, and it stays on the website.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const T = require('../docs/demo-story.js');

test('the live demo: everything a step names is in the story', () => {
  const js = read('docs', 'demo.js');
  for (const [, id] of js.matchAll(/k: "mail:([\w-]+)"/g)) assert.ok(T.MAILS[id], id);
  for (const [, key] of js.matchAll(/do: ask\("(\w+)"\)/g)) assert.ok(T.CHAT[key], key);
  for (const [, key] of js.matchAll(/do: look\("(\w+)"\)/g)) assert.ok(T.LOOKS[key], key);
  for (const [, id] of js.matchAll(/study\("(\w+)"/g)) assert.ok(T.NOTES[id], id);
  for (const [, id] of js.matchAll(/k: "photo:(\w+)"/g)) assert.ok(T.READ[id], id);
  // What the scout shows while it looks is in the file of that founder, with a source and a time.
  for (const x of T.SCOUT.stream) if (Array.isArray(x)) assert.ok(T.FOUNDERS.find((f) => f.id === x[0]).ev[x[1]], x.join());
  for (const f of T.FOUNDERS) for (const e of f.ev) assert.ok(e.s && e.w && e.t && e.q, f.id);
  // Every wish in the voice message becomes one action, and nothing else does.
  assert.deepEqual(T.VOICE.seg.map((x) => x.a).filter(Boolean), Object.keys(T.VOICE.acts));
  assert.equal(T.VOICE.notes.length, T.VOICE.did.length);
  for (const c of T.CHAPTERS) assert.ok(c.id in T.PANEL.seen && c.id in T.PANEL.sent, c.id);
  for (const m of Object.values(T.MAILS)) assert.ok(T.PEOPLE[m.from], m.from);
  for (const id of Object.keys(T.RUN)) assert.ok(T.MAILS[id], id);
  // Every row of the pipeline fills every column.
  const passed = T.DECK.filter((d) => d.yes && !d.dup);
  for (const x of [...T.BOARD, ...passed, T.PORTLANE, T.LOOMFIELD, { ...T.HALDEN, stage: 'New' }, ...Object.values(T.HAND), T.READ.napkin.item, T.READ.slide.item]) for (const [k] of T.COLS) assert.ok(x[k] || (k === 'stage' && passed.includes(x)), `${x.id}: ${k}`);
  for (const d of T.DECK) if (d.photo) assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'demo-photos', `${d.photo}.jpg`)), d.photo);
});

test('the live demo says that it is made up, asks the network for nothing, and every page leads to it', () => {
  const html = read('docs', 'demo.html');
  assert.match(html, /Every company and person is made up, and the times are our estimates/);
  assert.doesNotMatch(html, /connect-src/);
  assert.doesNotMatch(read('docs', 'demo.js'), /\bfetch\(|XMLHttpRequest|sendBeacon|localStorage/);
  for (const f of fs.readdirSync(path.join(ROOT, 'docs')).filter((x) => x.endsWith('.html'))) if (/id="menubar"/.test(read('docs', f))) assert.match(read('docs', f), /class="mb-full" href="demo\.html"/, f);
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'finch-1.5-benchmark.pdf')));
  assert.doesNotMatch(read('README.md'), /demo\.html|benchmark\.pdf/); // the README stays free of advertising
});
