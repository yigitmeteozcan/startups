// Who is moving right now -> data/movers.json, lists of startups in this
// dataset, counted again several times a day:
//
//   stars      their code on GitHub: new stars in the last week
//   talk       stories about them on Hacker News in the last week, by points
//   hiring     they began to look for people in the last two weeks, by the day
//              their accelerator's page first said so
//   asks       they ask for people in this month's "Who is hiring?" thread on
//              Hacker News (src/hiring-threads.js)
//   downloads  their packages on npm, this week against the last (src/adoption.js)
//   models     what of theirs trends on Hugging Face (src/adoption.js)
//   health     cleared by the FDA, or a new clinical study (src/milestones.js)
//
//   rising     the ones above whose move is unusual for their size, without the
//              famous ones, and whose team grew (src/rising.js): the first list
//
// GitHub tells how many stars a repository has, not how many are new, so the
// first count of every day is kept for a week in data/_state/movers.json. A
// repository of the last weeks counts from its first day until a week is known.
// What was never seen before is not "new": the first run only takes notes.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { readJson } = require('./funding');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const { updateDownloads, readModels } = require('./adoption');
const { healthRows } = require('./milestones');
const { readAsks } = require('./hiring-threads');
const { rising, keepTeams } = require('./rising');
const { once } = require('../docs/find.js');

const GITHUB = 'https://api.github.com/search/repositories';
const HN = 'https://hn.algolia.com/api/v1/search_by_date';
const DAY = 86400000;
const STARS_DAYS = 7, HIRING_DAYS = 14, TALK_DAYS = 7, STARS_KEPT = 30;
const YOUNG = 30; // days
const MIN_STARS = 40, MIN_GAIN = 3, MIN_POINTS = 5;
const MOST = 150; // rows per list
const NOT_A_NAME = new Set(['orgs', 'organizations', 'apps', 'topics', 'search', 'about', 'features', 'login', 'sponsors', 'marketplace']);

const day = (t) => new Date(t).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.–-]+$/, '')}…`);

// ── Whose is it? ─────────────────────────────────────────────────────────────

// One startup can be in several accelerators; the first record stands for all.
const facts = (c) => ({ id: c.id, company: c.name, country: c.country || '', logo: c.logo || '', about: cut(clean(c.description), 140), source: c.source, year: c.year || null, ...(c.isUnicorn ? { unicorn: true } : {}), ...(c.isExit ? { exit: true } : {}) });

function githubNames(companies) {
  const by = new Map();
  for (const c of companies) {
    const m = String((c.social && c.social.github) || '').match(/github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)(?:[/?#]|$)/i);
    const name = m && m[1].toLowerCase();
    if (name && !NOT_A_NAME.has(name) && !by.has(name)) by.set(name, c);
  }
  return by;
}

// Startups once, but what is on them was written by their users.
const OTHERS_WRITE = new Set(['reddit.com', 'patreon.com', 'posthaven.com', 'scribd.com', 'disqus.com', 'tumblr.com', 'ghost.io', 'issuu.com', 'quora.com', 'twitch.tv', 'imgur.com', 'archive.org', 'wikipedia.org', 'substack.com', 'slideshare.net', 'pastebin.com', 'codepen.io', 'replit.app', 'vercel.app', 'pages.dev', 'fly.dev', 'glitch.me', 'gitbook.io', 'webflow.io', 'framer.website']);
const plain = (s) => String(s || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '');
// "getacme.com" is Acme; the page of a buyer or a newspaper is not.
function ownSite(c, domain) {
  const label = plain(domain.split('.').slice(0, -1).join('.')), whole = plain(domain);
  const name = plain(c.name.replace(/\s*\(.*?\)|,?\s+(inc|ltd|llc|gmbh|corp)\.?$/gi, ''));
  const first = plain(c.name.split(/[\s.,-]/)[0]);
  return name.length > 1 && (label.includes(name) || name.includes(label) || whole.includes(name) || (first.length > 3 && label.includes(first)));
}
function websites(companies) {
  const by = new Map();
  for (const c of companies) {
    const d = domainOf(c.website);
    if (!d || SHARED_HOSTS.has(d) || OTHERS_WRITE.has(d.split('.').slice(-2).join('.')) || !ownSite(c, d)) continue;
    if (!by.has(d)) by.set(d, []);
    by.get(d).push(c);
  }
  // A "website" that differently named startups share says nothing.
  for (const [d, list] of by) if (new Set(list.map((c) => c.name.toLowerCase().slice(0, 4))).size > 2) by.delete(d);
  return by;
}

// ── GitHub ───────────────────────────────────────────────────────────────────

// Up to ten names in one question: the search takes 256 characters.
function questions(names) {
  const out = [];
  let q = '';
  for (const n of names) {
    if (q && `${q} user:${n}`.length > 205) { out.push(q); q = ''; }
    q += `${q ? ' ' : ''}user:${n}`;
  }
  if (q) out.push(q);
  return out.map((x) => `${x} stars:>=${MIN_STARS} fork:false`);
}

async function readStars(names, { fetchFn, token, wait }) {
  const repos = new Map();
  let failed = 0;
  const list = questions(names);
  for (const [i, q] of list.entries()) {
    if (i && wait) await new Promise((r) => setTimeout(r, wait));
    try {
      const res = await fetchFn(`${GITHUB}?${new URLSearchParams({ q, sort: 'stars', per_page: '100' })}`, { headers: { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      for (const r of (await res.json()).items || []) repos.set(r.full_name, r);
    } catch (_) {
      failed++; // these keep yesterday's numbers
    }
  }
  if (failed > list.length / 2) throw new Error(`GitHub answered ${list.length - failed} of ${list.length} questions`);
  return repos;
}

function starRows(repos, kept, owners, now) {
  const today = day(now), from = day(now - STARS_DAYS * DAY);
  const best = new Map();
  for (const [name, r] of repos) {
    const c = owners.get(name.split('/')[0].toLowerCase());
    if (!c) continue;
    const old = (kept[name] || []).filter(([d]) => d >= from && d <= today);
    const born = day(r.created_at);
    const known = old[0] && daysBetween(old[0][0], today) >= STARS_DAYS - 1;
    const young = !known && daysBetween(born, today) <= YOUNG;
    const [since, before] = young ? [born, 0] : old[0] || [today, r.stargazers_count];
    const gain = r.stargazers_count - before;
    if (gain < MIN_GAIN) continue;
    const row = {
      ...facts(c), repo: name, repoUrl: r.html_url, code: cut(clean(r.description).replace(/^(?::\w+:|\p{Extended_Pictographic}|\uFE0F|\s)+/u, ''), 140), stars: r.stargazers_count, gain, days: daysBetween(since, today), ...(young ? { born } : {}),
      line: [...(young ? [0] : []), ...old.map(([, n]) => n), r.stargazers_count],
    };
    // Against its own size, so that a hundred new stars count for more at a small one.
    row.score = (gain * STARS_DAYS) / Math.max(STARS_DAYS, row.days) / Math.sqrt(before + 150);
    const other = best.get(c.id);
    if (!other || other.score < row.score) best.set(c.id, row);
  }
  return [...best.values()].sort((a, b) => b.score - a.score || b.gain - a.gain).slice(0, MOST).map(({ score, ...x }) => x);
}

// The first count of each day, for a month; one line per repository.
function keepStars(repos, kept, now) {
  const today = day(now), from = day(now - STARS_KEPT * DAY);
  const out = {};
  for (const name of new Set([...Object.keys(kept), ...repos.keys()])) {
    const days = (kept[name] || []).filter(([d]) => d >= from);
    const r = repos.get(name);
    if (r && !days.some(([d]) => d === today)) days.push([today, r.stargazers_count]);
    if (days.length) out[name] = days;
  }
  return out;
}

// ── Hacker News ──────────────────────────────────────────────────────────────

async function readTalk(sites, { fetchFn, now }) {
  const by = new Map();
  const from = Math.floor((now - TALK_DAYS * DAY) / 1000);
  let before = Math.floor(now / 1000) + 1;
  for (let page = 0; page < 8; page++) {
    const filters = encodeURIComponent(`created_at_i>${from},created_at_i<${before},points>=${MIN_POINTS}`);
    const res = await fetchFn(`${HN}?tags=story&hitsPerPage=1000&attributesToHighlight=none&attributesToRetrieve=title,url,points,num_comments,created_at_i,objectID&numericFilters=${filters}`, { headers: { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} from the Hacker News search`);
    const { hits } = await res.json();
    if (!Array.isArray(hits)) throw new Error('unexpected answer from the Hacker News search');
    for (const s of hits) {
      // blog.acme.com is Acme too
      const host = domainOf(s.url || '');
      const parts = host.split('.');
      const mine = parts.map((_, i) => parts.slice(i).join('.')).find((d) => d.includes('.') && sites.has(d));
      if (!mine) continue;
      const c = sites.get(mine)[0];
      if (!by.has(c.id)) by.set(c.id, { c, stories: [] });
      by.get(c.id).stories.push({ title: clean(s.title), points: s.points || 0, comments: s.num_comments || 0, date: day(s.created_at_i * 1000), url: `https://news.ycombinator.com/item?id=${encodeURIComponent(s.objectID)}` });
    }
    if (hits.length < 1000) break;
    before = hits.at(-1).created_at_i;
  }
  return [...by.values()].map(({ c, stories }) => {
    stories.sort((a, b) => b.points - a.points);
    return { ...facts(c), points: stories.reduce((n, s) => n + s.points, 0), comments: stories.reduce((n, s) => n + s.comments, 0), stories: stories.slice(0, 3), more: Math.max(0, stories.length - 3) };
  }).sort((a, b) => b.points - a.points).slice(0, MOST);
}

// ── Hiring ───────────────────────────────────────────────────────────────────

// id -> the day it was first seen hiring; "" when it already was on the first
// day anybody looked. One that stopped is forgotten, and new when it is back.
function keepHiring(companies, kept, now) {
  const anyBefore = Object.keys(kept).length > 0;
  return Object.fromEntries(companies.filter((c) => c.isHiring && c.hiringVia !== 'website').map((c) => [c.id, kept[c.id] ?? (anyBefore ? day(now) : '')]));
}
function hiringRows(companies, kept, now) {
  const today = day(now), from = day(now - HIRING_DAYS * DAY);
  return once(companies.filter((c) => c.isHiring && kept[c.id] > from))
    .map((c) => ({ ...facts(c), since: kept[c.id], days: daysBetween(kept[c.id], today), roles: Number(c.openRoles) || null, team: Number(c.teamSize) || null, jobsUrl: c.source === 'yc' && c.sourceUrl ? `${c.sourceUrl}/jobs` : c.sourceUrl || '' }))
    .sort((a, b) => (b.roles || 0) - (a.roles || 0) || a.days - b.days).slice(0, MOST);
}

// ── All of it ────────────────────────────────────────────────────────────────

const toState = (o) => `{\n${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(o[k])}`).join(',\n')}\n}`;

function writeMovers(rootDir, data, { stars, hiring, teams }) {
  const file = path.join(rootDir, 'data', 'movers.json'), stateFile = path.join(rootDir, 'data', '_state', 'movers.json');
  const LISTS = ['rising', 'stars', 'talk', 'hiring', 'asks', 'downloads', 'models', 'health'];
  const lists = LISTS.map((k) => `${JSON.stringify(k)}: [\n${data[k].map((x) => JSON.stringify(x)).join(',\n')}\n]`);
  const head = Object.fromEntries(Object.entries(data).filter(([k]) => !LISTS.includes(k)));
  fs.writeFileSync(file, `{\n${Object.entries(head).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')},\n${lists.join(',\n')}\n}\n`);
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, `{"stars":${toState(stars)},\n"hiring":${toState(hiring)},\n"teams":${toState(teams)}}\n`);
}

async function updateMovers({ rootDir, companies, now = Date.now(), fetchFn = fetchWithTimeout, token = process.env.GITHUB_TOKEN || '', wait = token ? 2200 : 6500, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'movers.json');
  const stateFile = path.join(rootDir, 'data', '_state', 'movers.json');
  const before = readJson(file, {});
  const today = day(now);
  const state = { stars: {}, hiring: {}, teams: {}, ...readJson(stateFile, {}) };
  const listed = companies.filter((c) => c.listed !== false);
  const byId = new Map(listed.map((c) => [c.id, c]));
  const owners = githubNames(listed);
  // One that doesn't answer keeps its last list; the others go on.
  const sites = websites(listed);
  const starred = Object.entries(state.stars).sort((a, b) => b[1].at(-1)[1] - a[1].at(-1)[1]).map(([name]) => name);
  const quiet = (what) => (err) => { log(`::warning::${what} were not updated: ${err.message}`); return null; };
  const [repos, talk, npm, models, asks] = await Promise.all([
    readStars([...owners.keys()], { fetchFn, token, wait }).catch(quiet('GitHub stars')),
    readTalk(sites, { fetchFn, now }).catch(quiet('Hacker News stories')),
    before.downloadsOn === today ? null : updateDownloads({ rootDir, owners, repos: starred, facts, most: MOST, now, fetchFn, ...(wait ? {} : { pause: 0 }) }).catch(quiet('npm downloads')), // npm counts once a day
    readModels({ owners, sites, facts, most: MOST, fetchFn }).catch(quiet('Hugging Face models')),
    readAsks({ rootDir, sites, facts, most: MOST, now, fetchFn }).catch(quiet('Hacker News job posts')),
  ]);
  const hiring = keepHiring(listed, state.hiring, now);
  const stars = repos ? keepStars(repos, state.stars, now) : state.stars;
  const data = {
    updatedAt: new Date(now).toISOString(),
    days: { stars: STARS_DAYS, talk: TALK_DAYS, hiring: HIRING_DAYS },
    watched: { repositories: Object.keys(stars).length, startups: owners.size, hiring: Object.keys(hiring).length, packages: npm ? npm.watched : (before.watched || {}).packages || 0, teams: listed.filter((c) => c.source === 'yc' && c.teamSize).length },
    stars: repos ? starRows(repos, stars, owners, now) : before.stars || [],
    talk: talk || before.talk || [],
    hiring: hiringRows(listed, hiring, now),
    asks: asks || before.asks || [],
    downloadsOn: npm ? today : before.downloadsOn || '',
    downloads: npm ? npm.rows : before.downloads || [],
    models: models || before.models || [],
    health: healthRows(readJson(path.join(rootDir, 'data', 'milestones.json'), []), listed, facts, now),
  };
  const teams = keepTeams(listed.filter((c) => c.source === 'yc'), state.teams, now);
  data.rising = rising({ companies: listed, lists: data, teams, stars, owners, watched: data.watched, now }).map((r) => ({ ...facts(byId.get(r.id)), team: Number(byId.get(r.id).teamSize) || null, ...r }));
  writeMovers(rootDir, data, { stars, hiring, teams });
  log(`   Movers: ${data.rising.length} rising, ${data.stars.length} on GitHub (${data.watched.repositories} repositories watched), ${data.talk.length} on Hacker News, ${data.hiring.length} started hiring, ${data.asks.length} ask for people on Hacker News, ${data.downloads.length} on npm, ${data.models.length} on Hugging Face, ${data.health.length} in medicine.`);
  return data;
}

module.exports = { writeMovers, updateMovers, facts, websites, questions, starRows, keepStars, hiringRows, keepHiring, githubNames };
