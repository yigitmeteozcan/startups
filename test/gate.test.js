'use strict';
// The three slides before the first export, and the work e-mail on the last one.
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
