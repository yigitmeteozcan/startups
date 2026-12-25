'use strict';
// The slides before an export, the work e-mail on the last one, and the first screen.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Gate = require('../docs/gate.js');

const DOCS = path.join(__dirname, '..', 'docs');
const pages = fs.readdirSync(DOCS).filter((f) => f.endsWith('.html')).map((f) => [f, fs.readFileSync(path.join(DOCS, f), 'utf8')]);

test('a work email passes, a private address or a typo does not', () => {
  for (const ok of ['ada@fund.vc', 'a.b@metu.edu.tr', 'x@web-studio.com', 'me@gmailtools.io', 'x@mail.fund.com', ' ada@212.vc ']) assert.equal(Gate.wrong(ok), '', ok);
  for (const no of ['', 'ada', 'ada@fund', 'ada@gmail.com', 'ada@GMAIL.com', 'ada@hotmail.com.tr', 'ada@yahoo.co.uk', 'ada@icloud.com', 'ada@yopmail.com', 'a b@fund.vc', 'a@fund.vc,b@fund.vc']) assert.notEqual(Gate.wrong(no), '', no);
});

test('every page with an export has the slides, loaded before it', () => {
  const withExport = pages.filter(([f, html]) => f !== 'sheet.html' && html.includes('src="export.js"'));
  assert.ok(withExport.length >= 8);
  for (const [f, html] of withExport) assert.ok(html.includes('src="gate.js"') && html.indexOf('src="gate.js"') < html.indexOf('src="export.js"'), f);
});

test('an email is asked for only when there is a place to keep it, and the pages may reach it', () => {
  assert.equal(Boolean(Gate.FORM), Boolean(Gate.MAIL && Gate.NEWS));
  for (const [f, html] of pages) assert.equal(new RegExp(`connect-src[^;]*${Gate.HOST}`).test(html), Boolean(Gate.FORM) && html.includes('src="gate.js"'), f);
});

test('there are several sets of slides, short, in plain words, each with its picture', () => {
  const source = fs.readFileSync(path.join(DOCS, 'gate.js'), 'utf8');
  assert.ok(Gate.SETS.length >= 6);
  assert.equal(new Set(Gate.SETS.map((x) => x.id)).size, Gate.SETS.length);
  for (const set of Gate.SETS) {
    assert.equal(set.slides.length, 3, set.id);
    assert.ok(set.chapter >= 1 && set.chapter <= 6, set.id);
    for (const [title, text, picture] of set.slides) {
      assert.ok(title.length <= 40 && text.length <= 90, `${set.id}: ${title}`);
      assert.match(source, new RegExp(`\\n {6}${picture}: \\(\\) =>`), `${set.id}: no picture "${picture}"`);
      assert.doesNotMatch(`${title} ${text}`, /pipeline|workflow|AI-powered|leverage|seamless|automat/i, set.id);
    }
  }
});
