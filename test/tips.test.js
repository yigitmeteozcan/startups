const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const docs = path.join(__dirname, '..', 'docs');
const src = fs.readFileSync(path.join(docs, 'tips.js'), 'utf8');
const between = src.slice(src.indexOf('  const LANE'), src.indexOf(';', src.indexOf('  const POOL =')) + 1);
const box = { GAME: '', state: {}, window: {}, here: 'index.html', document: {}, matchMedia: () => ({}) };
const { TIPS, POOLS, POOL } = vm.runInNewContext(`${between}\n({ TIPS, POOLS, POOL })`, box);
const story = fs.readFileSync(path.join(docs, 'demo-story.js'), 'utf8');
const chapters = story.slice(story.indexOf('CHAPTERS: [')).match(/\{ id: "\w+", name:/g).length;

test('every card a page may show exists', () => {
  for (const [page, ids] of [...Object.entries(POOLS), ['others', POOL]]) for (const id of ids) assert.ok(TIPS[id], `${page}: ${id}`);
});

test('a question has two to four short answers, and each opens a chapter the demo has', () => {
  const asks = Object.entries(TIPS).filter(([, t]) => t.ask);
  assert.ok(asks.length >= 5);
  for (const [id, t] of asks) {
    assert.match(typeof t.title === 'function' ? t.title() : t.title, /\?$/, id);
    assert.ok(t.ask.length >= 2 && t.ask.length <= 4, id);
    for (const [label, title, text, chapter] of t.ask) {
      assert.ok(label.length <= 18 && title && text, `${id}: ${label}`);
      assert.ok(chapter >= 1 && chapter <= chapters, `${id}: ${label} opens chapter ${chapter}`);
    }
  }
});
