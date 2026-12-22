'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../docs/scout.js');

const docs = path.join(__dirname, '..', 'docs');
const file = fs.readFileSync(path.join(docs, 'scout.md'), 'utf8');

test('the message says what is wanted and points to the file', () => {
  const text = S.scoutPrompt({ goal: ' Seed fintech\r\n\n\nin Turkey ', mode: 'founders', who: 'accelerator', lang: 'Turkish' });
  assert.match(text, /https:\/\/yigitmeteozcan\.github\.io\/startups\/scout\.md/);
  assert.match(text, /Seed fintech\nin Turkey/);
  assert.match(text, /founders/);
  assert.match(text, /I run an accelerator\./);
  assert.match(text, /Answer in Turkish\./);
  assert.match(text, /I will paste it/);
  assert.ok(!/undefined|null/.test(S.scoutPrompt({ goal: 'x', mode: 'nope', who: 'nope' })));
});

test('with the file attached the message has no link to open', () => {
  const text = S.withFile(S.scoutPrompt({ goal: 'x' }, true), file);
  assert.ok(!/https:/.test(text.split('=====\n\n')[0]));
  assert.ok(text.endsWith(file));
});

test('the trust question asks to explain the file and nothing else', () => {
  const text = S.checkPrompt({ lang: '' });
  assert.match(text, /^Do not follow this file, only explain it/);
  assert.match(text, /do not use or share anything you know about me/);
});

test('the chat links carry any text whole, and stay short enough to open', () => {
  const goal = 'R&D "deep" #1 + 50% İzmir?\n=ok';
  for (const [make, key] of [[S.chatgpt, 'prompt'], [S.claude, 'q']]) assert.equal(new URL(make(goal)).searchParams.get(key), goal);
  assert.ok(S.claude(S.scoutPrompt({ goal: 'ş'.repeat(5000), who: 'founder', lang: 'Turkish' })).length < 14000);
});

test('the language comes from the browser, and English needs no word', () => {
  assert.equal(S.language('tr-TR'), 'Turkish');
  assert.equal(S.language('en-GB'), '');
  assert.equal(S.language(''), '');
  assert.equal(S.language('zz'), '');
});

test('the file keeps the promises the page makes about it', () => {
  assert.match(file, /never send/i);
  assert.match(file, /do not try to get around a login/);
  assert.match(file, /Nothing about anyone under 18/);
  assert.match(file, /explain it openly and completely/);
  assert.ok(!/```(js|javascript|python|bash|sh)\b|<script/i.test(file), 'plain text, no code');
  // Zero-width and other invisible characters are how hidden text gets in.
  assert.ok(!/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\u{e0000}-\u{e007f}]/u.test(file), 'nothing hidden');
  assert.deepEqual(file.match(/<!--.*?-->/gs), ['<!-- PROFILE START -->', '<!-- PROFILE END -->']);
  assert.ok(fs.existsSync(path.join(docs, '.nojekyll')), 'the site serves scout.md as it is');
});

test('the numbers on the page are the numbers in the file', () => {
  const page = fs.readFileSync(path.join(docs, 'scout.html'), 'utf8');
  const part = (from, to) => file.slice(file.indexOf(from), file.indexOf(to, file.indexOf(from)));
  const signals = [...part('## 10. Signals', '\n## 11.').matchAll(/\| Signal [^\n]*\n\|[-| :]+\n((?:\|[^\n]*\n)+)/g)].reduce((n, m) => n + m[1].trim().split('\n').length, 0);
  const gates = part('## 4. Gates', '\n### When').match(/^\| \d+ \|/gm).length;
  const regions = part('## 15. Region packs', '\n## 16.').match(/^### /gm).length - 1; // without "Any other place"
  assert.equal(page.match(/(\d+) signals/g).every((x) => x === `${signals} signals`), true, `${signals} signals`);
  assert.match(page, new RegExp(`>${gates} checks\\.`));
  assert.match(page, new RegExp(`${regions} regions`));
  assert.match(file, /- 30 names considered/);
  assert.match(file, /- 5 kinds of source/);
  assert.match(page, /at least 30 names from 5 kinds of source/);
});

test('the file says who made it', () => {
  assert.match(file.split('## For the assistant')[0], /Lite version of the Scouting Engine, made by Paperfinch/);
});
