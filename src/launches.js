// Hacker News launches -> data/launches.json: products people showed on Hacker
// News ("Show HN") in the last months, on a website of their own, with what in
// the post sounds like a company: prices, customers, a waitlist, a co-founder. A
// post without any of these is most often a hobby, and left out.
//
// Read through the public Hacker News search (hn.algolia.com), one request per
// run. The post is the maker's own words. Who posted it is not kept: only the
// product, its website, the post and how people reacted.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { htmlText } = require('./html');
const { toLines, readJson } = require('./funding');
const { siteOf, parseCommunity } = require('./projects');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const M = require('../docs/match.js');

const API = 'https://hn.algolia.com/api/v1/search_by_date';
const DAY = 86400000;
const SEARCH_DAYS = 120;
const KEEP_DAYS = 180;
const MIN_POINTS = 5;

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:–—-]+$/, '')}…`);
const day = (v) => new Date(v).toISOString().slice(0, 10);

// ── What the post says ───────────────────────────────────────────────────────

const SIGNS = {
  yc: /\bYC ?[SWFX]\d\d\b|\bY Combinator\b(?!\.com)/i,
  customers: /\b(our|first|paying|early|\d+\+?) (customers?|clients?)\b|\bcustomers? (are|use|include|pay)\b|\bdesign partners?\b/i,
  pricing: /\b(pricing|paid (plan|tier|version)s?|free (trial|tier|plan)|per (seat|month|user)|subscriptions?|\$\d+(\.\d+)?\s?(\/|per |a )(mo|month|seat|user|year)|lifetime (deal|license))\b/i,
  team: /\b(co-?founders?|founders? of|my (startup|company)|our (startup|company|team)|we('re| are) (a (team|startup|company)|building|launching|hiring))\b/i,
  alternative: /\b(alternatives? (to|for)|replacement for|replaces?|instead of) [A-Z]/,
  waitlist: /\b(waitlist|waiting list|early access|private beta|closed beta|beta (users|testers))\b/i,
  business: /\b(for (teams|businesses|companies|agencies|startups|enterprises?|clinics|lawyers|accountants|sales|recruiters|restaurants|manufacturers)|enterprise|SOC ?2|B2B|SaaS)\b/i,
};
const signsIn = (text) => Object.keys(SIGNS).filter((k) => SIGNS[k].test(text));

// Fun, articles and side things: good to read, not a lead.
const NOT_A_PRODUCT = /\b(games?|puzzles?|chess|sudoku|wordle|tetris|doom|minesweeper|arcade|visuali[sz]ations?|visuali[sz]ed|simulat(ion|or)s?|fonts?|wallpapers?|(my|personal) (blog|website|site|portfolio|homepage)|blog post|essays?|book|zine|newsletter|podcast|museum|poems?|poetry|jokes?|hacker news|HN|leaderboard|quiz|trivia|toy|just for fun|for fun|silly|useless|music video|screensaver|clock|calculator|cheat ?sheet|tutorial|course|map of|timeline of|history of|archive of|list of|directory of|collection of|awesome)\b/i;
// Nothing about people under 18.
const MINOR = /\b(?:[89]|1[0-7])[- ]?(?:years?[- ]old|y\/?o)\b|\b(?:high|middle)[- ]?school(?:er|ers| student| senior| junior)?\b|\bteen(?:ager)?\b/i;
const EMAIL = /\S+@\S+\.\S+/g;

// "Show HN: Acme – invoices for dentists" -> Acme, "invoices for dentists"
function readTitle(title, site) {
  const text = clean(title).replace(/^show hn\s*[:–—-]?\s*/i, '').replace(/\s*\(YC [A-Z]\d\d\)/i, '');
  const host = new URL(site).hostname.replace(/^www\./, '');
  const m = text.match(/^(.{2,40}?)\s*(?:\s[–—-]\s|[–—:]\s|,\s(?=an?\b|the\b|open)|\s\(|\sis an?\s)(.+)$/);
  // "I built a tool: it…" has no name in it; the address does.
  const named = m && !/^(i|we|i'?ve|we'?ve|my|our|an?|the|built|made|open[- ]source|how|what|why|free|new|using|turn|build|get|find|make)\b/i.test(m[1]) && m[1].split(' ').length <= 4;
  const say = (named ? m[2] : text).replace(/^\(|\)$/g, '');
  return { name: named ? m[1].trim() : host, summary: clip(say.charAt(0).toUpperCase() + say.slice(1), 200) };
}

function parseLaunch(hit) {
  if (!hit || !hit.title || !hit.objectID || !/^show hn/i.test(clean(hit.title))) return null;
  const { site, ownDomain } = siteOf(hit.url || '');
  const points = Number(hit.points) || 0;
  if (!site || !ownDomain || points < MIN_POINTS || SHARED_HOSTS.has(domainOf(site))) return null;
  const text = clean(htmlText(hit.story_text || '').replace(EMAIL, '').replace(/[([]?\s*https?:\/\/[^\s)\]]+\s*[)\]]?/g, ' ')).replace(/ +([.,;:!?])/g, '$1');
  if (NOT_A_PRODUCT.test(clean(hit.title).replace(/^show hn/i, ''))) return null;
  if (MINOR.test(`${hit.title} ${text}`)) return null;
  const signs = signsIn(`${hit.title} ${text}`);
  if (!signs.length) return null;
  const { name, summary } = readTitle(hit.title, site);
  return {
    id: `hn-${hit.objectID}`,
    name: clip(name, 60),
    summary,
    ...(text.length >= 40 ? { about: clip(text, 280) } : {}),
    signs,
    openSource: /\bopen[- ]?source\b/i.test(`${hit.title} ${text}`),
    site,
    url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
    points,
    comments: Number(hit.num_comments) || 0,
    themes: M.THEMES.filter((t) => t.word.test(M.fold(`${hit.title} ${text}`))).map((t) => t.id),
    launchedAt: day(hit.created_at),
    source: 'Hacker News',
  };
}

// ── Order ────────────────────────────────────────────────────────────────────

const WORTH = { yc: 2, customers: 3, pricing: 2, team: 2, waitlist: 1.5, business: 1, alternative: 1 };
const score = (l) => l.signs.reduce((n, s) => n + WORTH[s], 0) + Math.log2(1 + l.points) / 1.5 + Math.min(2, Math.log2(1 + l.comments) / 3);

function order(list) {
  const seen = new Set();
  return list
    .map((l) => ({ ...l, score: Math.round(score(l) * 10) / 10 }))
    .sort((a, b) => b.score - a.score || (a.launchedAt < b.launchedAt ? 1 : a.launchedAt > b.launchedAt ? -1 : a.id < b.id ? -1 : 1))
    // Shown twice: the better received post counts.
    .filter((l) => !seen.has(domainOf(l.site)) && seen.add(domainOf(l.site)));
}

// ── Fetch ────────────────────────────────────────────────────────────────────

async function updateLaunches({ rootDir, companies = [], now = new Date(), fetchFn = fetchWithTimeout, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'launches.json');
  const before = readJson(file, []);
  const old = new Map(before.map((l) => [l.id, l]));
  const { hide } = parseCommunity(readJson(path.join(rootDir, 'community', 'projects.json'), {}));
  const known = new Set(companies.map((c) => domainOf(c.website)).filter(Boolean));
  const today = day(now);

  const since = Math.floor((now.getTime() - SEARCH_DAYS * DAY) / 1000);
  const found = new Map();
  // Newest first, a thousand at most per answer: the older half needs a second one.
  let until = Math.floor(now.getTime() / 1000);
  for (let i = 0; i < 4; i++) {
    const filters = encodeURIComponent(`created_at_i>${since},created_at_i<=${until},points>=${MIN_POINTS}`);
    const res = await fetchFn(`${API}?tags=show_hn&hitsPerPage=1000&numericFilters=${filters}`, { headers: { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} from Hacker News search`);
    const { hits = [] } = await res.json();
    for (const hit of hits) {
      const l = parseLaunch(hit);
      if (l) found.set(l.id, l);
    }
    if (hits.length < 1000) break;
    until = Number(hits.at(-1).created_at_i) - 1;
  }
  if (!found.size && before.length) throw new Error('no launches in the answer');

  const from = day(now.getTime() - KEEP_DAYS * DAY);
  const all = [...new Map([...before.map((l) => [l.id, l]), ...[...found].map(([id, l]) => [id, { ...l, firstSeen: (old.get(id) || {}).firstSeen || today }])]).values()]
    // Startups that are in the dataset already are not early any more.
    .filter((l) => l.launchedAt >= from && !MINOR.test(`${l.name} ${l.summary} ${l.about || ''}`) && !known.has(domainOf(l.site)))
    .filter((l) => ![l.url, l.site].some((u) => hide.has(u.toLowerCase().replace(/\/+$/, ''))));
  const launches = order(all);
  fs.writeFileSync(file, toLines(launches));
  log(`   Hacker News launches: ${launches.length} (${launches.filter((l) => l.firstSeen === today).length} first seen today).`);
  return launches;
}

module.exports = { updateLaunches, parseLaunch, readTitle, signsIn, order, SIGNS };
