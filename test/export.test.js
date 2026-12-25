'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const Export = require('../docs/export.js');

const COLUMNS = [
  ['Name', (c) => c.name],
  ['Founder', (c, p) => (p ? p.name : (c.people || []).map((x) => x.name).join('; '))],
  ['Year', (c) => c.year],
  ['Website', (c) => c.website],
];
const rows = (list) => list.map((c) => [c, null]);

// The files inside an .xlsx, read from its index the way a spreadsheet app does.
async function unzip(blob) {
  const b = Buffer.from(await blob.arrayBuffer());
  const end = b.length - 22;
  assert.equal(b.readUInt32LE(end), 0x06054b50);
  const files = {};
  for (let i = 0, at = b.readUInt32LE(end + 16); i < b.readUInt16LE(end + 10); i++) {
    assert.equal(b.readUInt32LE(at), 0x02014b50);
    const how = b.readUInt16LE(at + 10), crc = b.readUInt32LE(at + 16), size = b.readUInt32LE(at + 20), raw = b.readUInt32LE(at + 24), n = b.readUInt16LE(at + 28), local = b.readUInt32LE(at + 42);
    const name = b.toString('utf8', at + 46, at + 46 + n);
    assert.equal(b.readUInt32LE(local), 0x04034b50);
    const from = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const data = b.subarray(from, from + size), text = how === 8 ? zlib.inflateRawSync(data) : data;
    assert.equal(text.length, raw, name);
    assert.equal(zlib.crc32 ? zlib.crc32(text) : crc, crc, name);
    files[name] = text.toString('utf8');
    at += 46 + n + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32);
  }
  return files;
}

test('export: tables keep numbers as numbers and one line per cell', () => {
  const t = Export.table(COLUMNS, rows([{ name: ' Two\nlines ', year: 2026, website: null }]));
  assert.deepEqual(t, { head: ['Name', 'Founder', 'Year', 'Website'], rows: [['Two lines', '', 2026, '']] });
});

test('export: CSV and pasted tables cannot run as formulas', () => {
  const t = Export.table(COLUMNS, rows([{ name: '=HYPERLINK("x")', year: -3 }, { name: '-', year: 1 }, { name: 'A, "B"' }]));
  const lines = Export.csv(t).split('\r\n');
  assert.equal(lines[1], '"\'=HYPERLINK(""x"")",,-3,');
  assert.equal(lines[2], '-,,1,');
  assert.equal(lines[3], '"A, ""B""",,,');
  assert.match(Export.tsv(t), /\n'=HYPERLINK/);
});

test('export: one row per founder, and startups without a founder stay', () => {
  const list = [{ name: 'A', people: [{ name: 'x' }, { name: 'y' }] }, { name: 'B', people: [] }];
  assert.deepEqual(Export.table(COLUMNS, Export.everyone(list, (c) => c.people)).rows.map((r) => r.slice(0, 2)), [['A', 'x'], ['A', 'y'], ['B', '']]);
  assert.equal(Export.table(COLUMNS, rows(list)).rows[0][1], 'x; y');
});

test('export: Markdown and JSON', () => {
  const t = Export.table(COLUMNS.slice(0, 1), rows([{ name: 'a|b' }]));
  assert.equal(Export.markdown(t), '| Name |\n| --- |\n| a\\|b |');
  assert.deepEqual(JSON.parse(Export.json(t)), [{ Name: 'a|b' }]);
});

test('export: the Excel file is whole, escaped, and its links work', async () => {
  const list = [
    { name: 'Çağ & <Söhne> "x"\u0007 \ud800', year: 2026, website: 'https://example.com/?a=1&b=2' },
    { name: '=1+1', year: 2025, website: 'javascript:alert(1)' },
    { name: '日本 😀', year: '', website: 'http://not a link' },
  ];
  const files = await unzip(await Export.xlsx(Export.table(COLUMNS, rows(list)), 'Start/ups [1]'));
  assert.deepEqual(Object.keys(files), ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/worksheets/sheet1.xml', 'xl/worksheets/_rels/sheet1.xml.rels']);
  const sheet = files['xl/worksheets/sheet1.xml'];
  assert.match(sheet, /<t xml:space="preserve">Çağ &amp; &lt;Söhne&gt; &quot;x&quot; <\/t>/);
  assert.match(sheet, /<c r="C2"><v>2026<\/v><\/c>/);
  assert.match(sheet, /<c r="A3" t="inlineStr"><is><t xml:space="preserve">=1\+1</, 'text, never a formula');
  assert.match(sheet, /日本 😀/);
  assert.match(sheet, /<autoFilter ref="A1:D4"\/><hyperlinks><hyperlink ref="D2" r:id="rId1"\/><\/hyperlinks>/, 'only the real address is a link');
  assert.match(files['xl/worksheets/_rels/sheet1.xml.rels'], /Target="https:\/\/example\.com\/\?a=1&amp;b=2" TargetMode="External"/);
  assert.match(files['xl/workbook.xml'], /name="Start ups  1 "/);
});

test('a list inside a link comes back as it was, and only as plain text of a fair size', async () => {
  const sheet = { t: 'Fintech for Monday', d: '2026-12-23', h: ['Name', 'Amount', 'Website'], r: [['Çiçek “A”', 1200000, 'https://x.example'], ['Boş', '', '']] };
  const packed = await Export.pack(sheet);
  assert.match(packed, /^[\w-]+$/, 'safe in an address');
  assert.deepEqual(await Export.unpack(packed), sheet);
  await assert.rejects(Export.unpack(packed.slice(0, -12)), undefined, 'cut on the way');
  await assert.rejects(Export.unpack('../../etc'));
  // Somebody else's link: more than text and numbers never gets out of it.
  const odd = await Export.unpack(await Export.pack({ t: { a: 1 }, d: null, h: ['A', 'B'], r: [[{ x: 1 }, '<b>x</b>', 'too many'], 'no row', ['only one']] }));
  assert.deepEqual(odd, { t: '[object Object]', d: '', h: ['A', 'B'], r: [['[object Object]', '<b>x</b>'], ['only one', '']] });
  await assert.rejects(Export.unpack(await Export.pack({ t: 'x', h: [], r: [] })));
  await assert.rejects(Export.unpack(await Export.pack({ t: 'x', d: '', h: ['A'], r: [['a'.repeat(5e6)]] })), /too big/);
});

test('Google Sheets: copied to paste, with no sign-in and nothing asked from Google', () => {
  assert.equal(typeof Export.toSheets, 'function');
  const code = fs.readdirSync(path.join(__dirname, '../docs')).filter((f) => /\.(js|html)$/.test(f)).map((f) => fs.readFileSync(path.join(__dirname, '../docs', f), 'utf8')).join('\n');
  assert.doesNotMatch(code, /accounts\.google\.com|googleusercontent|googleapis\.com\/(auth|upload)/);
});

test('every name the export columns of a page use exists on that page', () => {
  const docs = path.join(__dirname, '..', 'docs');
  const known = new Set('true false null undefined new typeof return const let in of if else window location Math Number String Object Array Date URL URLSearchParams Boolean Set Map Intl JSON UI'.split(' '));
  let pages = 0;
  for (const file of fs.readdirSync(docs).filter((f) => f.endsWith('.js') && f !== 'export.js')) {
    const text = fs.readFileSync(path.join(docs, file), 'utf8');
    const from = text.indexOf('columns: [');
    if (from < 0) continue;
    pages++;
    const rest = text.slice(from + 9).replace(/\$\{([^{}]*)\}/g, '` + $1 + `').replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\/(?:[^/\\\s]|\\.)+\/[a-z]*(?=[.,)])/g, '""');
    let depth = 0, end = 0; // up to the bracket that closes the list
    do { depth += { '[': 1, ']': -1 }[rest[end]] || 0; end++; } while (depth && end < rest.length);
    const bare = rest.slice(0, end);
    for (const m of bare.matchAll(/(\.\.\.|[.\w$])?(?<![\w$])([A-Za-z_$][\w$]*)(?![\w$]|\s*:)/g)) {
      const name = m[2];
      if ((m[1] && m[1] !== '...') || known.has(name)) continue;
      const declared = new RegExp(`(?:const|let|var|function)\\s+${name.replace(/\$/g, '\\$')}\\b|(?:const|let)\\s*\\{[^}]*\\b${name.replace(/\$/g, '\\$')}\\b[^}]*\\}\\s*=|\\b${name.replace(/\$/g, '\\$')}\\b[^()=]*\\)?\\s*=>|,\\s*${name.replace(/\$/g, '\\$')}\\s*=`).test(text);
      assert.ok(declared, `${file}: an export column uses "${name}", which the page does not have`);
    }
  }
  assert.ok(pages >= 3, `only ${pages} pages read`);
});
