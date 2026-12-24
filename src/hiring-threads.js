// Who asks for people on Hacker News -> `asks` in data/movers.json.
//
// On the first weekday of every month the forum opens "Ask HN: Who is hiring?",
// and startups answer it themselves. Most accelerators and funds don't say which
// of their startups hire; here they say so in their own words. Two things must
// fit before a post counts for a startup: a link to its website, and its name at
// the start of the post. (A link alone is not enough: hundreds of posts link to
// Ashby, whose job pages they use.)
//
// The threads of the last year are read once and kept as pairs of website and
// name in data/_state/hiring-threads.json, so that a startup we add later is
// compared with its own past too. A post in this month's thread and in none of
// the eleven before is the first one in a year.
//
// Taken: which jobs, where, the day and the link. No names, no e-mail addresses.

const fs = require('fs');
const path = require('path');
const { htmlText } = require('./html');
const { readJson } = require('./funding');
const { SHARED_HOSTS } = require('./shared-hosts');

const HN = 'https://hn.algolia.com/api/v1/search_by_date';
const HEADERS = { 'User-Agent': 'open-dataset-sync/1.0' };
const MONTHS = 12, DAY = 86400000;
const TITLE = /^Ask HN: Who is hiring\? \((\w+) (\d{4})\)$/i;
const JOB_SITES = /(^|\.)(ashbyhq|greenhouse|lever|workable|bamboohr|breezy|teamtailor|recruitee|smartrecruiters|personio|rippling|gusto|google|notion|linkedin|github|youtube|ycombinator|workatastartup|wellfound|calendly|cal|loom|medium|substack|techcrunch|forbes|gmail)\.(com|co|io|hr|de|jobs|so|site|dev)$/;

const plain = (s) => String(s || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '');
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:|.–-]+$/, '')}…`);
const day = (t) => new Date(t).toISOString().slice(0, 10);

// The first line of a post: "Acme (YC S24) | Founding Engineer | Berlin | …"
const lineOf = (html) => clean(htmlText(String(html || '').split(/<p>|\n\n/i)[0]));
const nameOf = (line) => plain(line.split(/[|(:–—]| - |\bis\b|https?:/)[0]);
function sitesOf(html) {
  const t = htmlText(String(html || '').replace(/href="([^"]*)"/g, '> $1 <'));
  const hosts = [...t.matchAll(/\b((?:[a-z0-9-]+\.)+[a-z]{2,12})\b/gi)].filter((m) => t[m.index - 1] !== '@').map((m) => m[1].toLowerCase().replace(/^www\./, ''));
  return [...new Set(hosts)].filter((x) => !JOB_SITES.test(x) && !SHARED_HOSTS.has(x)).slice(0, 8);
}

// The startup with that website, if the post begins with its name.
function whose(name, hosts, sites) {
  if (!name) return null;
  for (const host of hosts) {
    const parts = host.split('.');
    const d = parts.map((_, i) => parts.slice(i).join('.')).find((x) => x.includes('.') && sites.has(x));
    if (!d) continue;
    const label = plain(d.split('.').slice(0, -1).join('.'));
    const c = sites.get(d).find((x) => { const n = plain(x.name.replace(/\s*\(.*?\)/g, '')); return n && (name.startsWith(n) || (name.length > 2 && n.startsWith(name))); });
    if (c) return c;
    if (label.length > 2 && name.startsWith(label)) return sites.get(d)[0];
  }
  return null;
}

// "Founding Engineer (Full-stack) | Stockholm, Sweden": without the name, links and addresses.
function wanted(line, company = '') {
  // Some go on with their pitch in the same line: "… + equity Acme is building".
  const pitch = company ? line.indexOf(` ${company} is `) : -1;
  const parts = (pitch > 0 ? line.slice(0, pitch) : line).split(/\s*[|]\s*/).slice(1).map((s) => clean(s.replace(/\(?https?:\/\/\S+/g, '').replace(/\S+@\S+/g, '').replace(/^[\s,;:–-]+|[\s,;:–-]+$/g, '')))
    .filter((s) => s && !/^((?:[a-z0-9-]+\.)+[a-z]{2,8})(\/\S*)?$/i.test(s) && !/^(full[\s-]?time|apply$)/i.test(s) && !/^(we|our|the)\b|^we[’']re\b/i.test(s));
  return cut(parts.join(' · '), 120);
}

async function ask(url, fetchFn) {
  const res = await fetchFn(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} from the Hacker News search`);
  const { hits } = await res.json();
  if (!Array.isArray(hits)) throw new Error('unexpected answer from the Hacker News search');
  return hits;
}
async function postsOf(thread, fetchFn) {
  const hits = await ask(`${HN}?tags=comment,story_${thread.id}&hitsPerPage=1000&attributesToHighlight=none&attributesToRetrieve=comment_text,parent_id,created_at_i,objectID`, fetchFn);
  return hits.filter((x) => String(x.parent_id) === thread.id && x.comment_text).map((x) => ({ id: String(x.objectID), at: x.created_at_i * 1000, line: lineOf(x.comment_text), hosts: sitesOf(x.comment_text) }));
}

// sites: website -> startups, from src/movers.js. Returns null before the first thread.
async function readAsks({ rootDir, sites, facts, most, now = Date.now(), fetchFn }) {
  const file = path.join(rootDir, 'data', '_state', 'hiring-threads.json');
  const kept = readJson(file, {});
  const threads = (await ask(`${HN}?tags=story,author_whoishiring&hitsPerPage=60&attributesToHighlight=none&attributesToRetrieve=title,created_at_i,objectID`, fetchFn))
    .filter((x) => TITLE.test(clean(x.title))).map((x) => ({ id: String(x.objectID), month: day(x.created_at_i * 1000).slice(0, 7) }))
    .sort((a, b) => (a.month < b.month ? 1 : -1)).slice(0, MONTHS);
  if (!threads.length) throw new Error('no "Who is hiring?" thread found');
  const [latest, ...past] = threads;
  // A month that is over changes no more; the one before the latest is read once at its end.
  const past12 = {};
  await Promise.all(past.map(async (t) => {
    past12[t.month] = kept[t.month] || (await postsOf(t, fetchFn)).filter((p) => nameOf(p.line)).map((p) => [nameOf(p.line).slice(0, 40), ...p.hosts]);
  }));
  // How many of the earlier months it posted in, with a link or, once, without one.
  const lists = Object.values(past12);
  const owners = lists.map((list) => new Set(list.map(([name, ...hosts]) => whose(name, hosts, sites)).filter(Boolean).map((c) => c.id)));
  const names = lists.map((list) => new Set(list.map(([name]) => name)));
  const earlier = (c, name) => lists.filter((_, i) => owners[i].has(c.id) || names[i].has(name) || names[i].has(plain(c.name).slice(0, 40))).length;
  const rows = new Map();
  if (now - Date.parse(`${latest.month}-01`) < 45 * DAY) {
    for (const p of (await postsOf(latest, fetchFn)).sort((a, b) => a.at - b.at)) {
      const c = whose(nameOf(p.line), p.hosts, sites);
      if (!c || rows.has(c.id)) continue;
      const before = earlier(c, nameOf(p.line).slice(0, 40));
      rows.set(c.id, { ...facts(c), since: day(p.at), wants: wanted(p.line, c.name), url: `https://news.ycombinator.com/item?id=${encodeURIComponent(p.id)}`, months: before + 1, of: threads.length, ...(!before && threads.length >= 10 ? { first: true } : {}) });
    }
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `{\n${Object.keys(past12).sort().map((m) => `${JSON.stringify(m)}: [\n${past12[m].map((x) => JSON.stringify(x)).join(',\n')}\n]`).join(',\n')}\n}\n`);
  return [...rows.values()].sort((a, b) => a.months - b.months || (a.since < b.since ? 1 : a.since > b.since ? -1 : a.company < b.company ? -1 : 1)).slice(0, most);
}

module.exports = { readAsks, whose, nameOf, sitesOf, lineOf, wanted };
