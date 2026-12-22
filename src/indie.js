// Independent AI startups -> data/indie.json: products by founders without a big
// round, from the open list "awesome-ai-startups" (CC0, github.com/nowork-studio).
// The founders add themselves there and somebody reads every entry; the sentence
// about each product is from the list. When an entry was added is kept, because
// the newest are the ones nobody has looked at yet.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { slugify } = require('./finalize');
const { toLines, readJson } = require('./funding');
const { parseCommunity } = require('./projects');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const M = require('../docs/match.js');

const LIST = 'https://raw.githubusercontent.com/nowork-studio/awesome-ai-startups/main/README.md';
// Headings of the list -> what the page calls them.
const KINDS = [
  ['dev', /coding|developer|APIs|infrastructure/i], ['agents', /agents|chatbots/i], ['sales', /marketing|sales|e-commerce/i],
  ['media', /audio|video|image|design|writing/i], ['work', /productivity|analytics|search/i], ['life', /health|education|social/i], ['money', /finance|crypto/i],
];
const LEFT_OUT = /\b(nsfw|porn|xxx|undress\w*|nudify|ai (girl|boy)friend|casino|gambling|betting|escorts?|steroids|essay writer|undetectable ai)\b/i;

// Listed there, but not young: "founded in 2005".
const OLD = /\bfounded in (19\d\d|200\d|201[0-8])\b/i;

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const day = (v) => new Date(v).toISOString().slice(0, 10);

function parseList(markdown) {
  const seen = new Set();
  const out = [];
  let kind = '';
  for (const line of String(markdown).split('\n')) {
    const title = line.match(/^##\s+(.+)/);
    if (title) kind = (KINDS.find(([, word]) => word.test(title[1])) || ['other'])[0];
    const m = line.match(/^[-*] \[([^\]]{1,80})\]\((https?:\/\/[^\s)]+)\)\s*[-–—]\s*(.+)$/);
    if (!m || !kind) continue;
    const domain = domainOf(m[2]);
    const summary = clean(m[3]).replace(/[\s,;:]*…\.?$/, '…');
    if (!domain || seen.has(domain) || SHARED_HOSTS.has(domain) || /(^|\.)(github|gitlab|vercel|netlify|pages)\.(io|com|app|dev)$/.test(domain) || LEFT_OUT.test(`${m[1]} ${summary}`) || OLD.test(summary)) continue;
    seen.add(domain);
    const site = new URL(m[2]);
    for (const k of [...site.searchParams.keys()]) if (/^(ref|utm_\w+|via)$/i.test(k)) site.searchParams.delete(k);
    out.push({ id: `indie-${slugify(domain)}`, name: clean(m[1]).replace(/^(.{2,30}?)\s*(?:\s[—–|-]\s|:\s).+$/, '$1'), summary, kind, site: site.href, url: site.href, themes: M.THEMES.filter((t) => t.id !== 'ai' && t.word.test(M.fold(summary))).map((t) => t.id), source: 'awesome-ai-startups' });
  }
  return out;
}

async function updateIndie({ rootDir, companies = [], now = new Date(), fetchFn = fetchWithTimeout, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'indie.json');
  const before = readJson(file, []);
  const res = await fetchFn(LIST, { headers: { 'User-Agent': 'open-dataset-sync/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} from the open list`);
  const fresh = parseList(await res.text());
  if (fresh.length < Math.max(1, before.length / 2)) throw new Error(`only ${fresh.length} entries in the list, ${before.length} before`);
  const old = new Map(before.map((x) => [x.id, x]));
  const { hide } = parseCommunity(readJson(path.join(rootDir, 'community', 'projects.json'), {}));
  const known = new Set(companies.map((c) => domainOf(c.website)).filter(Boolean));
  const ids = new Set(fresh.map((x) => x.id));
  const all = [...fresh.map((x) => ({ ...x, listedAt: (old.get(x.id) || {}).listedAt || day(now) })), ...before.filter((x) => !ids.has(x.id))]
    .filter((x) => !known.has(domainOf(x.site)) && !hide.has(x.url.toLowerCase().replace(/\/+$/, '')))
    .sort((a, b) => (a.listedAt < b.listedAt ? 1 : a.listedAt > b.listedAt ? -1 : a.name.localeCompare(b.name, 'en')));
  fs.writeFileSync(file, toLines(all));
  log(`   Independent AI startups: ${all.length} (${all.filter((x) => !old.has(x.id)).length} new on the list).`);
  return all;
}

module.exports = { updateIndie, parseList };
