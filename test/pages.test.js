const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'docs');
const pages = fs.readdirSync(DOCS).filter((f) => f.endsWith('.html'));
const read = (f) => fs.readFileSync(path.join(DOCS, f), 'utf8');

// Two elements called "next" once made the button to page 2 do nothing.
test('no two elements of a page share an id', () => {
  for (const f of pages) {
    const ids = [...read(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], f);
  }
});

test('the scripts and styles of a page exist, and so do the elements the startup list asks for', () => {
  for (const f of pages) {
    const html = read(f);
    const files = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^":?#]+\.(?:js|css))(?:\?[^"]*)?"/g)].map((m) => m[1]);
    for (const x of files) assert.ok(fs.existsSync(path.join(DOCS, x)), `${f}: ${x}`);
  }
  const ids = new Set([...read('index.html').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, id] of read('app.js').matchAll(/\$\("([\w-]+)"\)/g)) assert.ok(ids.has(id), `app.js asks for #${id}`);
});
