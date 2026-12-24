// Who uses what startups give away, for the board of movers:
//
//   downloads  their most installed package on npm: downloads in the last seven
//              full days against the seven before, counted once a day
//   models     their models, datasets and apps among the thousand that trend on
//              Hugging Face right now
//
// A package belongs to a startup when it names a repository of the startup's
// own GitHub account; a name on Hugging Face when it is the same as on GitHub
// or on the website, and the organisation there goes by the startup's name.
// Which packages belong to whom is kept in data/_state/npm.json and looked up
// again once a month, a few hundred accounts per run.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { readJson } = require('./funding');
const M = require('../docs/match.js');

const DAY = 86400000;
const UA = { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/json' };
const AGAIN = 30 * DAY;
const PER_RUN = 60; // accounts looked up on npm in one run
const PAUSE = 1300; // between two searches there: a faster run is turned away
const MIN_WEEKLY = 500; // downloads a week
const PER_ACCOUNT = 5; // packages kept for each, the most installed first
const HUB = 'https://huggingface.co';

const plain = (s) => String(s || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '');
const iso = (t) => new Date(t).toISOString().slice(0, 10);

async function ask(url, fetchFn) {
  const res = await fetchFn(url, { headers: UA });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status} from ${new URL(url).hostname}`), { status: res.status });
  return res.json();
}
// A few at a time; one that fails is skipped, a refused one ends the round.
async function each(list, n, run) {
  const queue = list.slice();
  let stop = null;
  await Promise.all(Array.from({ length: n }, async () => {
    while (queue.length && !stop) {
      try { await run(queue.shift()); } catch (err) { if (err.status === 429 || err.status === 403) stop = err; }
    }
  }));
  return stop;
}

// ── npm ──────────────────────────────────────────────────────────────────────

const ownerOf = (repo) => (String(repo || '').match(/github\.com[/:]([A-Za-z0-9-]+)\//i) || [])[1]?.toLowerCase() || '';

// Accounts nobody asked about for a month: the most starred ones first, they
// are the ones with something to install.
async function findPackages(owners, repos, state, { fetchFn, now, perRun, pause }) {
  const best = new Map(); // account -> its most starred repository
  for (const name of repos) { const o = name.split('/')[0].toLowerCase(); if (!best.has(o)) best.set(o, name.split('/')[1]); }
  const due = [...owners.keys()].filter((o) => best.has(o) && !(now - Date.parse((state[o] || {}).at) < AGAIN))
    .sort((a, b) => ((state[a] || {}).at || '').localeCompare((state[b] || {}).at || '')).slice(0, perRun);
  const stop = await each(due, 1, async (o) => {
    const found = new Map();
    for (const text of [...new Set([o, best.get(o)])]) {
      if (pause) await new Promise((r) => setTimeout(r, pause));
      const d = await ask(`https://registry.npmjs.org/-/v1/search?${new URLSearchParams({ text, size: 60 })}`, fetchFn);
      for (const { package: p, downloads } of d.objects || []) {
        if (ownerOf((p.links || {}).repository) === o && downloads && downloads.weekly >= MIN_WEEKLY) found.set(p.name, downloads.weekly);
      }
    }
    state[o] = { at: iso(now), packages: [...found].sort((a, b) => b[1] - a[1]).slice(0, PER_ACCOUNT).map(([n]) => n) };
  });
  return { asked: due.length, stop };
}

// Downloads per day, up to 128 packages at once; names with an @ one by one.
async function readDownloads(names, { fetchFn, now, pause }) {
  const range = `${iso(now - 36 * DAY)}:${iso(now - 2 * DAY)}`; // the last day may not be counted yet
  const out = new Map();
  const put = (d) => { if (d && d.package && Array.isArray(d.downloads)) out.set(d.package, d.downloads.map((x) => x.downloads)); };
  const open = names.filter((n) => !n.startsWith('@')), scoped = names.filter((n) => n.startsWith('@'));
  const packs = Array.from({ length: Math.ceil(open.length / 100) }, (_, i) => open.slice(i * 100, i * 100 + 100));
  const stop = await each([...packs, ...scoped.map((n) => [n])], 1, async (list) => {
    if (pause) await new Promise((r) => setTimeout(r, pause / 2));
    const d = await ask(`https://api.npmjs.org/downloads/range/${range}/${list.map((n) => n.replace('/', '%2F')).join(',')}`, fetchFn);
    if (list.length === 1) put(d); else Object.values(d).forEach(put);
  });
  if (stop && out.size < names.length / 2) throw stop;
  return out;
}

const sum = (l) => l.reduce((a, b) => a + b, 0);
function downloadRows(state, owners, counts, facts, most) {
  const rows = new Map();
  for (const [o, { packages = [] }] of Object.entries(state)) {
    const c = owners.get(o);
    if (!c) continue;
    // The package most people install stands for the startup, not its best climber.
    const name = packages[0], days = counts.get(name);
    if (!days || days.length < 28) continue;
    const weeks = [];
    for (let end = days.length; end >= 7; end -= 7) weeks.unshift(sum(days.slice(end - 7, end)));
    const week = weeks.at(-1), before = weeks.at(-2);
    const gain = week - before;
    if (before < MIN_WEEKLY || gain < 200 || gain / before < 0.05) continue;
    const row = { ...facts(c), package: name, packageUrl: `https://www.npmjs.com/package/${name}`, week, before, percent: Math.round((gain / before) * 100), line: weeks };
    row.score = gain / Math.sqrt(before + 2000);
    if (!rows.has(c.id) || rows.get(c.id).score < row.score) rows.set(c.id, row);
  }
  return [...rows.values()].sort((a, b) => b.score - a.score).slice(0, most).map(({ score, ...x }) => x);
}

async function updateDownloads({ rootDir, owners, repos, facts, most, now, fetchFn = fetchWithTimeout, perRun = PER_RUN, pause = PAUSE }) {
  const file = path.join(rootDir, 'data', '_state', 'npm.json');
  const state = readJson(file, {});
  const { asked, stop } = await findPackages(owners, repos, state, { fetchFn, now, perRun, pause });
  const names = [...new Set(Object.entries(state).filter(([o]) => owners.has(o)).flatMap(([, x]) => (x.packages || []).slice(0, 1)))];
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `{\n${Object.keys(state).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(state[k])}`).join(',\n')}\n}\n`);
  if (!names.length) { if (stop) throw stop; return { rows: [], watched: 0, asked }; }
  const counts = await readDownloads(names, { fetchFn, now, pause });
  // Nobody downloaded anything in a week: npm didn't answer, and the last list is better than none.
  if (!(counts.size ?? Object.keys(counts).length)) throw stop || new Error('no answer from npm');
  return { rows: downloadRows(state, owners, counts, facts, most), watched: names.length, asked };
}

// ── Hugging Face ─────────────────────────────────────────────────────────────

const KINDS = [['models', 'model', ''], ['datasets', 'dataset', 'datasets/'], ['spaces', 'app', 'spaces/']];
// By its website alone a name is only taken for a startup that works with AI:
// the voice lab Supertone is not the Supertone where musicians swap sounds.
const worksWithAi = (c) => M.themesOf(c.tags || []).has('ai') || /\b(ai|a\.i\.|artificial intelligence|machine learning|models?|llms?|neural|deep learning|computer vision|speech)\b/i.test(c.description || '');

async function readModels({ owners, sites, facts, most, fetchFn = fetchWithTimeout }) {
  const byLabel = new Map();
  for (const [domain, list] of sites) { const l = plain(domain.split('.').slice(0, -1).join('')); const c = list.find(worksWithAi); if (c && l.length > 2 && !byLabel.has(l)) byLabel.set(l, c); }
  const lists = await Promise.all(KINDS.map(([api]) => ask(`${HUB}/api/${api}?sort=trendingScore&limit=1000`, fetchFn)));
  if (!lists.every(Array.isArray)) throw new Error('unexpected answer from Hugging Face');
  const maybe = new Map(); // account there -> startup here
  for (const x of lists.flat()) { const o = String(x.id).split('/')[0]; const c = owners.get(o.toLowerCase()) || byLabel.get(plain(o)); if (c) maybe.set(o, c); }
  const sure = new Map();
  await each([...maybe], 4, async ([o, c]) => {
    const org = await ask(`${HUB}/api/organizations/${encodeURIComponent(o)}/overview`, fetchFn); // people have none
    const a = plain(org.fullname), b = plain(c.name.replace(/\s*\(.*?\)|,?\s+(inc|ltd|llc|gmbh|corp|labs?|ai)\.?$/gi, ''));
    // "GEM benchmark" is not the startup Gem: short names have to be the same.
    if (a && b.length > 1 && (a.replace(/(?:labs?|ai|inc)$/, '') === b || a === b || (b.length > 4 && (a.includes(b) || (a.length > 4 && b.includes(a)))))) sure.set(o, c);
  });
  const rows = new Map();
  lists.forEach((list, k) => list.forEach((x, i) => {
    const c = sure.get(String(x.id).split('/')[0]);
    if (!c) return;
    const row = { ...facts(c), item: x.id, what: KINDS[k][1], itemUrl: `${HUB}/${KINDS[k][2]}${x.id}`, rank: i + 1, likes: x.likes || 0, downloads: x.downloads || 0, ...(x.createdAt ? { born: x.createdAt.slice(0, 10) } : {}), heat: x.trendingScore || 0 };
    const other = rows.get(c.id);
    if (!other) rows.set(c.id, { row, more: 0 }); else { other.more++; if (other.row.heat < row.heat) other.row = row; }
  }));
  return [...rows.values()].sort((a, b) => b.row.heat - a.row.heat).slice(0, most).map(({ row: { heat, ...x }, more }) => ({ ...x, ...(more ? { more } : {}) }));
}

module.exports = { updateDownloads, readModels, downloadRows, findPackages, ownerOf };
