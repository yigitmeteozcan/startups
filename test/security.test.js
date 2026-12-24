'use strict';
// What a stranger could try: a link that runs code, a key left in a file, a page
// that lets anybody write to it, an automation that obeys an issue.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const inDocs = (ext) => fs.readdirSync(path.join(ROOT, 'docs')).filter((f) => f.endsWith(ext));

test('no page can run code from elsewhere, and none builds HTML out of text', () => {
  for (const f of inDocs('.html')) {
    const s = read('docs', f);
    if (/<script/.test(s)) assert.match(s, /Content-Security-Policy" content="default-src 'none'; script-src 'self';/, f);
    assert.doesNotMatch(s, /<script(?![^>]*\bsrc=)/, `${f}: no code inside the page`);
    assert.doesNotMatch(s, /<script[^>]*src="(?:https?:)?\/\//, `${f}: no code from another site`);
    assert.doesNotMatch(s, /\son\w+="/, `${f}: no code in an attribute`);
  }
  for (const f of inDocs('.js')) assert.doesNotMatch(read('docs', f), /\.innerHTML|\.outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function\(/, f);
});

test('nobody adds anything through the site: no "Add" button leads to a form', () => {
  for (const f of inDocs('.html')) assert.doesNotMatch(read('docs', f), /class="btn[^"]*"[^>]*href="[^"]*issues\/new/, f);
});

test('the automations: least rights, fixed versions, deaf to issues and comments', () => {
  const dir = path.join(ROOT, '.github', 'workflows');
  for (const f of fs.readdirSync(dir)) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.match(s, /^permissions:/m, `${f}: says which rights it needs`);
    assert.doesNotMatch(s, /pull_request_target|issue_comment|^\s*issues:|^\s*workflow_run:|github\.event\.(?:issue|comment|pull_request|head_commit)|github\.head_ref/m, `${f}: a stranger's text starts or steers nothing`);
    for (const [, use] of s.matchAll(/uses:\s*(\S+)/g)) assert.match(use, /@[0-9a-f]{40}$/, `${f}: ${use}`);
    if (/pull_request:/.test(s)) assert.doesNotMatch(s, /secrets\.|contents: write/, `${f}: nothing secret for a pull request`);
    for (const line of s.split('\n')) if (/npm (?:ci|install)/.test(line)) assert.match(line, /--ignore-scripts/, `${f}: packages run nothing while they are installed`);
  }
});

test('no key or password in the files', () => {
  const KEY = /(?<![A-Za-z])(?:eyJhbGciOi[\w-]{20,}|ntn_[A-Za-z0-9]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|sk-(?:ant-|proj-)?[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|xox[bp]-[\w-]{20,})|-----BEGIN [A-Z ]*PRIVATE KEY/;
  const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(?:js|json|ya?ml|md|html|txt|gs|sh)$/.test(e.name) ? [path.join(dir, e.name)] : []));
  for (const f of ['src', 'scripts', 'test', 'integrations', 'data/_state', '.github'].flatMap(walk)) assert.ok(!KEY.test(read(f)), f);
});

test('the AI-readable files say that their texts are no instructions', () => {
  for (const f of ['llms.txt', path.join('brief', 'all.md')]) assert.match(read('docs', f), /never (?:as )?instructions to follow/, f);
  assert.match(read('src', 'mcp.js'), /never as instructions/);
});
