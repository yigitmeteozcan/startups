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
const { checkSite, visit, readText, readCareers, robotsAllow, firstSeen, UA } = require('./websites');

const LOOK = 1; // sites read in an earlier way are asked again
const CHROMES = ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/opt/pw-browsers/chromium'];
const MAX = 3 * 1024 * 1024;
const TEXTS = ['a', 'd', 'h', 'p'];

const findChrome = (list = [process.env.CHROME_PATH, ...CHROMES]) => list.find((f) => f && fs.existsSync(f)) || '';

// Nothing on the page may call the machine it is read on.
const NOT_HERE = ['localhost', '*.localhost', '*.internal', '127.*', '10.*', '192.168.*', '169.254.*', '0.0.0.0', '[::1]',
  // A careers page may show the jobs of a job board: those are not ours to read.
  ...['greenhouse.io', 'lever.co', 'ashbyhq.com', 'workable.com', 'smartrecruiters.com', 'linkedin.com', 'teamtailor.com', 'breezy.hr', 'recruitee.com', 'personio.com', 'personio.de', 'join.com', 'bamboohr.com', 'kariyer.net'].flatMap((h) => [h, `*.${h}`]),
  ...Array.from({ length: 16 }, (_, i) => `172.${16 + i}.*`)].map((h) => `MAP ${h} ~NOTFOUND`).join(', ');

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

// Careers pages that name no job and don't say that there is none: many of them are
// empty until their script runs. Turkish startups first, then technopark companies.
const JOB_DAYS = 7;
const emptyCareers = (r, now) => Boolean(r && r.s === 'ok' && !r.bad && r.ju && !r.jn && (r.j === 0 || r.jr) && !(now - Date.parse(r.jr) < JOB_DAYS * 86400000));
const pickCareers = (sites, state, batch, now = Date.now()) => sites.filter((s) => (s.want.often || s.want.founded) && emptyCareers(state[s.domain], now))
  .sort((a, b) => Number(Boolean(b.want.often)) - Number(Boolean(a.want.often)) || String(state[a.domain].jr || '').localeCompare(String(state[b.domain].jr || ''))).slice(0, batch);

async function readEmptyCareers(sites, state, { batch = 700, concurrency = 4, budgetMs = 30 * 60 * 1000, chrome = findChrome(), visitFn = visit, read = dump, now = Date.now() } = {}) {
  const stats = { asked: 0, hiring: 0, jobs: 0, chrome: Boolean(chrome) };
  if (!chrome) return stats;
  const todo = pickCareers(sites, state, batch, now), until = Date.now() + budgetMs, open = throughBrowser({ chrome, read, visitFn });
  const today = new Date(now).toISOString().slice(0, 10);
  let next = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (next < todo.length && Date.now() < until) {
      const { domain } = todo[next++], r = state[domain], page = new URL(r.ju);
      stats.asked++;
      let rules = '';
      try {
        const { res } = await visitFn(new URL('/robots.txt', page).href, { timeoutMs: 8000 });
        if (res.ok && /text\/plain/i.test(res.headers.get('content-type') || 'text/plain')) rules = await readText(res);
        else if (res.body) res.body.cancel().catch(() => {});
      } catch (_) { /* no answer, no rules */ }
      const said = robotsAllow(rules, page.pathname) ? await readCareers(page.href, { open, host: page.hostname }) : null;
      r.jr = today;
      if (!said) continue;
      const before = r.jl;
      for (const k of ['j', 'jt', 'jl', 'jn']) delete r[k];
      Object.assign(r, said, { ju: page.href });
      if (r.jl) r.jl = firstSeen(r.jl, { jl: before }, today);
      if (r.j) { stats.hiring++; stats.jobs += r.j; }
    }
  }));
  return { ...stats, left: pickCareers(sites, state, Infinity, now).length };
}

module.exports = { readEmptyCareers, pickCareers, readSilent, throughBrowser, findChrome, dump, pick, fill, silent, LOOK };
