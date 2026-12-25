// Websites that open but say nothing: the page is empty until its script runs. For
// those only, the page is read the way a visitor sees it, in the Chrome that GitHub's
// machines already have (nothing is installed), and the ordinary reader of
// src/websites.js takes it from there.
//
// The rules stay the same: robots.txt first, our own name on every request, and only
// sites that let us in the ordinary way. A site that refuses us is never tried again here.
// Chrome runs in its sandbox, with an empty profile and none of our environment.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { checkSite, visit, readText, UA } = require('./websites');

const LOOK = 1; // sites read in an earlier way are asked again
const CHROMES = ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/opt/pw-browsers/chromium'];
const MAX = 3 * 1024 * 1024;
const TEXTS = ['a', 'd', 'h', 'p'];

const findChrome = (list = [process.env.CHROME_PATH, ...CHROMES]) => list.find((f) => f && fs.existsSync(f)) || '';

// Nothing on the page may call the machine it is read on.
const NOT_HERE = ['localhost', '*.localhost', '*.internal', '127.*', '10.*', '192.168.*', '169.254.*', '0.0.0.0', '[::1]', ...Array.from({ length: 16 }, (_, i) => `172.${16 + i}.*`)].map((h) => `MAP ${h} ~NOTFOUND`).join(', ');

// The page after its script ran, '' when there is none in time.
function dump(url, { chrome, timeoutMs = 25000, args = [] } = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'read-'));
  return new Promise((done) => {
    const child = spawn(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-dev-shm-usage', '--mute-audio', '--deny-permission-prompts',
      '--blink-settings=imagesEnabled=false', `--user-data-dir=${home}`, `--user-agent=${UA}`, `--host-resolver-rules=${NOT_HERE}`, '--virtual-time-budget=8000', ...args, '--dump-dom', url],
    { env: { PATH: process.env.PATH, HOME: home, TMPDIR: home }, stdio: ['ignore', 'pipe', 'ignore'], detached: true });
    const chunks = [];
    let size = 0, over = false;
    const stop = () => { try { process.kill(-child.pid, 'SIGKILL'); } catch (_) { /* gone already */ } };
    const end = (text) => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      stop();
      fs.rm(home, { recursive: true, force: true, maxRetries: 3 }, () => done(text));
    };
    const timer = setTimeout(() => end(''), timeoutMs);
    child.stdout.on('data', (c) => { if (size < MAX) { chunks.push(c); size += c.length; } });
    child.on('error', () => end(''));
    child.on('close', () => end(Buffer.concat(chunks).toString('utf8')));
  });
}

// The browser's own page about a certificate or a line that broke says nothing about a company.
const BROWSERS_OWN = /<title>\s*(?:Privacy error|Security error)\s*<\/title>|id="main-frame-error"|<body[^>]*class="(?:neterror|ssl)\b/i;
// Like `visit`, but a web page comes back as it looks once its script ran.
function throughBrowser({ chrome, read = dump, visitFn = visit }) {
  return async (url, opts = {}) => {
    const got = await visitFn(url, opts);
    if (!got.res.ok || !/html|^$/i.test(got.res.headers.get('content-type') || '')) return got;
    const plain = await readText(got.res);
    const html = await read(got.url, { chrome });
    return { url: got.url, res: new Response(html.length > 200 && !BROWSERS_OWN.test(html) ? html : plain, { status: got.res.status, headers: { 'content-type': 'text/html; charset=utf-8' } }) };
  };
}

// The sites whose turn it is: open, silent, and somebody still needs a line about them.
const silent = (r) => Boolean(r && r.s === 'ok' && !r.bad && !TEXTS.some((k) => r[k]));
const pick = (sites, state, batch) => sites.filter((s) => s.want.description && silent(state[s.domain]) && state[s.domain].b !== LOOK)
  .sort((a, b) => Number(Boolean(b.want.deep)) - Number(Boolean(a.want.deep))).slice(0, batch);

// Only what was missing is filled in; the answer of the ordinary check stands.
function fill(prev, seen) {
  const next = { ...prev, b: LOOK };
  if (seen.s === 'parked') return { ...next, s: 'parked' };
  if (seen.s !== 'ok') return next;
  for (const k of [...TEXTS, 'pr', 't', 'li', 'x', 'mail']) if (seen[k] && !next[k]) next[k] = seen[k];
  if (seen.f && !next.f) Object.assign(next, { f: seen.f, fs: seen.fs });
  return next;
}

async function readSilent(sites, state, { batch = 400, concurrency = 4, budgetMs = 25 * 60 * 1000, chrome = findChrome(), check = checkSite, visitFn } = {}) {
  const stats = { asked: 0, told: 0, chrome: Boolean(chrome) };
  if (!chrome) return stats;
  const todo = pick(sites, state, batch), until = Date.now() + budgetMs, open = throughBrowser({ chrome, ...(visitFn ? { visitFn } : {}) });
  let next = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (next < todo.length && Date.now() < until) {
      const { domain, url, want } = todo[next++];
      const seen = await check(url, { want: { description: true, names: want.names, founded: want.founded, deep: true }, visit: open });
      state[domain] = fill(state[domain], seen);
      stats.asked++;
      if (!silent(state[domain])) stats.told++;
    }
  }));
  return { ...stats, left: pick(sites, state, Infinity).length };
}

module.exports = { readSilent, throughBrowser, findChrome, dump, pick, fill, silent, LOOK };
