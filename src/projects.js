// Early projects -> data/projects.json: teams that say they won, placed or were
// finalists at a hackathon, found through GitHub's official search. Most have
// no accelerator, no round and no press yet.
//
//   github     public repositories whose name or description says it
//   community  community/projects.json in this repository (issues / pull requests)
//
// The result is the team's own claim and is shown as one. Nothing about people
// is collected: only the repository, its description and its website. A
// repository that was deleted or made private leaves the list, and so does
// everything under "hide" in community/projects.json.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { toLines, readJson } = require('./funding');
const { slugify } = require('./finalize');
const M = require('../docs/match.js');

const API = 'https://api.github.com';
const DAY = 86400000;
const SEARCH_DAYS = 120;
const KEEP_DAYS = 400;
const RECHECK = 40;
const README_PER_RUN = 150;
const RESULTS = ['winner', 'podium', 'finalist', 'took-part'];

const SEARCHES = [
  'hackathon winner', 'hackathon winners', 'hackathon won', 'hackathon champion', 'hackathon "1st place"', 'hackathon "first place"',
  'hackathon "1st prize"', 'hackathon "2nd place"', 'hackathon "second place"', 'hackathon "3rd place"', 'hackathon "third place"',
  'hackathon "runner up"', 'hackathon finalist', 'hackathon finalists', 'buildathon winner', 'hackathon ganador', 'hackathon vencedor', 'hackathon finalista',
  'devpost winner', 'ethglobal winner', 'ethglobal finalist', '"space apps" winner', '"space apps" "global nominee"', '"space apps" finalist', 'datathon winner', 'datathon "1st place"',
  '"startup weekend" winner', '"hack the north" winner', 'treehacks winner', 'hackmit winner', 'calhacks winner', 'teknofest birinci', 'teknofest finalist', 'hackathon birincisi', 'hackathon gagnant', 'hackathon vincitore', 'hackathon gewinner',
];
// A topic the team put on its own repository says it as well.
const TOPICS = { 'hackathon-winner': 'winner', 'hackathon-winning-project': 'winner', 'hackathon-finalist': 'finalist' };

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}…`);
const day = (v) => {
  const d = new Date(v);
  return v && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
};
const httpUrl = (u) => {
  try {
    const raw = String(u || '').trim();
    const x = new URL(/^[\w-]+(\.[\w-]+)+(\/|$)/.test(raw) ? `https://${raw}` : raw);
    return /^https?:$/.test(x.protocol) && x.hostname.includes('.') && !x.username ? x.href : '';
  } catch (_) {
    return '';
  }
};

// ── What the team says ───────────────────────────────────────────────────────

const HACK = /hack|buildathon/i;
// Contests that don't have "hackathon" in their name.
const CONTEST = /hack|buildathon|datathon|\bspace apps\b|\bethglobal\b|\bteknofest\b|\bstartup weekend\b|\bdevpost\b/i;
const NAMED = /\b((?:NASA )?(?:International )?Space Apps(?: Challenge)?(?: [\p{Lu}][\p{L}]+)?(?: 20\d\d)?|ETHGlobal(?: (?:[\p{Lu}][\p{L}]+|HackMoney)){0,2}(?: 20\d\d)?|TEKNOFEST(?: 20\d\d)?|(?:Techstars )?Startup Weekend(?: [\p{Lu}][\p{L}]+)?(?: 20\d\d)?)/iu;
const FIRST = /🥇|\b(1st|first)[- ]?(place|prize|position)\b|\b(1er|primer|1[ºo]|primeiro) (lugar|premio|prêmio)\b/i;
const PODIUM = /🥈|🥉|\b(2nd|second|3rd|third)[- ]?(place|prize|position)\b|\brunners?[- ]?up\b|\b(2[ºo]|segundo|3[ºo]|tercer|terceiro) (lugar|premio|prêmio)\b/i;
// "Winner of…", "hackathon winner", "we won": but not the winner in a game,
// a raffle or an experiment ("the winner takes the pot").
const WINNER = /🏆|\bhackathon[- ](winners?|winning|champions?)\b|(?<!\b(?:the|a|an|one|its|each|pick|picks|pays?|past|previous|every)\s)\bwinners?\b(?=\s*(?:of\b|at\b|in the\b|@|,|—|–|-|:|·|\||\(|!|\.|$))|\b(?:we|which|that|project|app)\s+won\b|(?:^|[.:;,—–-]\s*)won\b|\b(ganador|vencedor)(a|es|as)?\b|\bbirinci(si|liği)?\b|\b(gagnant|lauréat)e?s?\b|\bvincitor[ei]\b|\bgewinner\b/i;
const FINALIST = /\b(semi-?|grand )?finalists?\b|\bfinalistas?\b|\bglobal nominees?\b/i;
// Things about winners, not by them; and people introducing themselves.
const ABOUT = /\b(past|previous|predict\w*|browse|explore|curated|dataset|csv|archive of|distilled|inspired by|grounded in|most likely to win|for hackathons and|organi[sz]ers?|submissions?|prize escrow|raffle|parimutuel|prediction market|split the pot|takes? the pot|pays? the winner|awesome)\b/i;
const PERSON = /\b(passionate|i am|i'm|my (profile|portfolio|projects)|personal (site|website|portfolio)|portfolio (of|site|website)|(software|full[- ]?stack|web|ai|ml|frontend|backend|mobile) (developer|engineer|enthusiast)|undergraduate|(cs|engineering|computer science|data science) (student|graduate)|case study)\b/i;
const SPAM = /\b(airdrop|casino|betting tips|keygen|cracked?|free download|cheats?|aimbot|onlyfans|xxx|porn)\b|everything[- ]claude[- ]code/i;
const STOPPED = /\b(no longer (maintained|active)|archived|deprecated|abandoned|discontinued)\b/i;

function claimOf(text) {
  const t = clean(text);
  if (!CONTEST.test(t) || ABOUT.test(t) || PERSON.test(t) || SPAM.test(t)) return '';
  if (/runners?[- ]?up/i.test(t)) return 'podium';
  if (FIRST.test(t)) return 'winner';
  if (PODIUM.test(t)) return 'podium';
  if (FINALIST.test(t)) return /\bwinner (of|at)\b/i.test(t) ? 'winner' : 'finalist';
  return WINNER.test(t) ? 'winner' : '';
}

// A repository made this month for a hackathon of 2022 is not news.
function isOld(text, year) {
  const years = (String(text).match(/\b20[12]\d\b/g) || []).map(Number);
  return years.length > 0 && !years.some((y) => y >= year || y === year - 1 && new Date().getUTCMonth() < 2);
}

// "Mizan: checks every action…" -> Mizan; otherwise the repository's name.
const NOT_A_NAME = /\b(place|prize|winners?|won|finalists?|hack\w*|buildathon|runner|top|award|best|project|projeto|proyecto|repo|repository|built|made|team|track|version|prototype|this|it|he|she|we|our|ai|app|a|an|the)\b/i;
const looksNamed = (s) => !NOT_A_NAME.test(s) && s.split(' ').length <= 3 && s.split(' ').every((w) => /^[\p{Lu}\d]|\p{Lu}/u.test(w)) && !/^\d+$/.test(s);
function nameOf(repo, description) {
  const text = clean(description);
  const lead = text.replace(/^[^\p{L}\d]+/u, '').match(/^([\p{Lu}\d][\p{L}\d.+'’ -]{1,28}?)\s*(?:[:—–(|]|\s-\s|\s(?:is|es|é)\s|,\s(?:winner|an?|the)\b)/u);
  if (lead && looksNamed(lead[1].trim())) return lead[1].trim();
  // "Mistral-Hackathon" is the event: the name is further on ("GAMBIT is a…").
  if (HACK.test(repo)) {
    for (const m of text.matchAll(/(?:^|[.:;!)—–-]\s+)([\p{Lu}][\p{L}\d'’-]{2,20}(?: [\p{Lu}][\p{L}\d]+)?)(?=\s+is an?\b|, an?\b|\s*[:—–]\s|\. [\p{Lu}])/gu)) if (looksNamed(m[1])) return m[1];
  }
  const plain = repo.replace(/[-_]+/g, ' ').trim();
  return /[A-Z]/.test(plain) ? plain : plain.replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase());
}

// The hackathon, if the description names one: "Vultr AI Hackathon", "HackTrent 2026".
function eventOf(description) {
  const words = "(?:[\\p{Lu}\\d][\\p{L}\\d.&'’+/-]*|x|X|×|&|of|for|the|in|and|de|do|da)";
  const re = new RegExp(`((?:${words}\\s+){0,8})((?:[\\p{Lu}][\\p{L}]*)?[Hh]ack(?:athon|[\\p{L}\\d]*)|Buildathon)((?:\\s+(?:[\\p{Lu}][\\p{L}]*|20\\d\\d|×|x))*)`, 'gu');
  let best = '';
  for (const m of clean(description).matchAll(re)) {
    let s = clean(m[0]);
    for (let i = 0; i < 6; i++) {
      s = s.replace(/^(?:\d+\s*[x×]\s+)?(?:joint|overall|grand|track|1st|2nd|3rd|\d+th|first|second|third|top[- ]?\d*|place|prize|position|winners?|won|finalistas?|finalists?|vencedor(?:a|es)?|ganador(?:a|es)?|projeto|proyecto|equipo|do|da|del|de|la|el|champions?|runners?[- ]?up|of|at|in|the|for|and|project|best|built|made|x|×|&|a|an|we|our|my|this|national)\s+/i, '');
    }
    s = s.replace(/\s+(winners?|finalists?|champions?|project|repo|team|submission|round|track|x|×|and|we)$/i, '');
    if (/^(hackathon|hackathons|buildathon|hack|hackathon project|hackathon \d+|hack day|hackathon ia|\d+[- ]?(hrs?|hours?|h) .*)$/i.test(s) || s.length < 6 || s.length > 70 || !/^[\p{Lu}\d]/u.test(s)) continue;
    if (s.length > best.length) best = s;
  }
  return best || clean((clean(description).match(NAMED) || [])[1]);
}

// "e2vc-fal-hackathon" for a project called ZeroShot.
function eventOfRepo(repo, name) {
  const s = repo.replace(/[-_]+/g, ' ').trim();
  return HACK.test(s) && !/^hack\w*( \d+)?$/i.test(s) && s.split(' ').length >= 2 && s.length <= 50 && !M.fold(s).includes(M.fold(name)) && !/\b(winners?|project|submission|repo|demo|app)\b/i.test(s) ? s : '';
}

// A website of its own says more than a demo on a free host.
const FREE_HOST = /(^|\.)(vercel\.app|netlify\.app|github\.io|pages\.dev|workers\.dev|web\.app|firebaseapp\.com|onrender\.com|render\.com|railway\.app|streamlit\.app|hf\.space|lovable\.app|replit\.app|repl\.co|herokuapp\.com|fly\.dev|surge\.sh|gitlab\.io|glitch\.me|bolt\.host|base44\.app|manus\.space|run\.app|azurewebsites\.net|azurestaticapps\.net|amplifyapp\.com|cloudfront\.net|ngrok\S*|serverpod\.space|qwenwork\.page|expo\.app|deno\.dev|chatgpt\.site|v0\.app|framer\.(app|website)|webflow\.io|wixsite\.com|wordpress\.com|blogspot\.com|carrd\.co|sites\.google\.com|is-a\.dev|js\.org)$/;
const NOT_A_SITE = /(^|\.)(github\.com|mlh\.com|mlh\.io|canva\.link|lnkd\.in|huggingface\.co|colab\.research\.google\.com|drive\.google\.com|docs\.google\.com|play\.google\.com|apps\.apple\.com|testflight\.apple\.com|instructables\.com|hackster\.io|taikai\.network|akindo\.io|devfolio\.co|hackerearth\.com|encodeclub\.com|youtube\.com|youtu\.be|devpost\.com|linkedin\.com|x\.com|twitter\.com|instagram\.com|facebook\.com|medium\.com|goo\.gl|bit\.ly|t\.me|discord\.gg|discord\.com|loom\.com|vimeo\.com|figma\.com|canva\.com|kaggle\.com|notion\.so|notion\.site|dropbox\.com|npmjs\.com|pypi\.org|arxiv\.org|lablab\.ai|dorahacks\.io|ethglobal\.com|unstop\.com|luma\.com|lu\.ma)$/;
function siteOf(homepage) {
  const url = httpUrl(homepage);
  if (!url) return { site: '', ownDomain: false };
  const host = new URL(url).hostname.replace(/^www\./, '');
  // A bare server address can be anybody's next month.
  if (NOT_A_SITE.test(host) || /^[\d.]+$|:/.test(host)) return { site: '', ownDomain: false };
  // "flygate.kr" is theirs; a page deep in somebody's site or a subdomain may not be.
  const top = new URL(url).pathname.split('/').filter(Boolean).length <= 1;
  const bare = host.split('.').length - (/\.(co|com|org|net|ai|ac|gov|web|my|biz)\.[a-z]{2}$/.test(host) ? 1 : 0) <= 2;
  return { site: url, ownDomain: top && bare && !FREE_HOST.test(host) };
}

const themesIn = (text) => M.THEMES.filter((t) => t.word.test(M.fold(text))).map((t) => t.id);

function parseRepo(r, { today, extra = '' } = {}) {
  if (!r || !r.full_name || r.private || r.fork || r.archived) return null;
  const [owner, repo] = r.full_name.split('/');
  if (owner.toLowerCase() === repo.toLowerCase() || /\.github\.io$|^\.github|awesome|portfolio|^resume$/i.test(repo)) return null;
  const said = clean(r.description);
  if (STOPPED.test(said) || SPAM.test(repo.replace(/[-_]+/g, ' '))) return null;
  const topic = Object.keys(TOPICS).find((t) => (r.topics || []).includes(t));
  const result = claimOf(CONTEST.test(said) ? said : `${said} (${repo.replace(/[-_]+/g, ' ')})`) || (topic && said && !ABOUT.test(said) && !PERSON.test(said) ? TOPICS[topic] : '');
  if (!result || isOld(`${said} ${repo.replace(/[-_]+/g, ' ')}`, Number(today.slice(0, 4)))) return null;
  const { site, ownDomain } = siteOf(r.homepage);
  return {
    id: `github-${slugify(owner)}-${slugify(repo)}`,
    name: clip(nameOf(repo, said), 60),
    summary: clip(said, 280),
    ...(extra ? { about: clip(clean(extra), 240) } : {}),
    result,
    event: eventOf(said) || eventOfRepo(repo, nameOf(repo, said)),
    url: `https://github.com/${r.full_name}`,
    site,
    ownDomain,
    byTeam: Boolean(r.owner && r.owner.type === 'Organization'),
    stars: Number(r.stargazers_count) || 0,
    language: clean(r.language),
    themes: themesIn(`${said} ${extra} ${(r.topics || []).join(' ').replace(/-/g, ' ')}`),
    createdAt: day(r.created_at),
    pushedAt: day(r.pushed_at),
    source: 'GitHub',
  };
}

// The first real paragraph of a README, for descriptions like "Hackathon winner".
function readmeLead(md) {
  const text = String(md || '').replace(/```[\s\S]*?```/g, '\n\n').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ');
  for (const block of text.split(/\n\s*\n/)) {
    if (/^\s*(#|\||[-*+] |\d+\. |>|!\[|\[!\[|---)/.test(block)) continue;
    const s = clean(block.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`~]+/g, ''));
    if (s.length >= 50 && /[a-z\p{L}]{3,} [\p{L}]{2,}/u.test(s) && !/@[\w-]+\.\w|https?:/.test(s)) return s;
  }
  return '';
}

// How much there is to say about the project apart from the prize.
const isBare = (p) => clean(p.summary.replace(new RegExp(p.event.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') || '^$', 'g'), '').replace(/hackathon|winners?|finalists?|place|prize|1st|2nd|3rd|first|second|third|\b20\d\d\b/gi, '')).length < 32;

// ── Signals ──────────────────────────────────────────────────────────────────

const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY);
// Most hackathon projects stop on Sunday evening. The ones that don't are the lead.
const stillBuilding = (p, today) => Boolean(p.pushedAt && p.createdAt) && daysBetween(p.createdAt, p.pushedAt) >= 14 && daysBetween(p.pushedAt, today) <= 30;
function score(p, today) {
  return ({ winner: 3, podium: 2, finalist: 1.5 }[p.result] || 0) + (p.ownDomain ? 3 : p.site ? 1 : 0) + (stillBuilding(p, today) ? 3 : 0) +
    (p.byTeam ? 1 : 0) + Math.min(4, Math.log2(1 + (p.stars || 0))) + (p.source === 'Community' ? 1 : 0) -
    // Named after the event, not after a product.
    (HACK.test(p.name) ? 2 : 0);
}
function order(list, today) {
  const seen = new Set();
  return list
    .map((p) => ({ ...p, stillBuilding: stillBuilding(p, today), score: Math.round(score(p, today) * 10) / 10 }))
    .sort((a, b) => b.score - a.score || (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : a.id < b.id ? -1 : 1))
    // The same project pushed by two people of the team is listed once.
    .filter((p) => {
      const name = M.fold(p.name).replace(/[^\p{L}\d]/gu, '');
      const keys = [p.summary.length >= 40 && M.fold(p.summary).slice(0, 60), p.event && `${name}|${M.fold(p.event)}`].filter(Boolean);
      const twice = keys.some((k) => seen.has(k));
      keys.forEach((k) => seen.add(k));
      return !twice;
    });
}

// ── community/projects.json ──────────────────────────────────────────────────

function parseCommunity(file) {
  const projects = [];
  const problems = [];
  const ids = new Set();
  const { projects: rows = [], hide = [] } = file && typeof file === 'object' && !Array.isArray(file) ? file : {};
  (Array.isArray(rows) ? rows : []).forEach((p, i) => {
    const at = `entry ${i + 1} (${clean(p && p.name) || 'no name'})`;
    const wrong = !p || typeof p !== 'object' ? ['not an object'] : [
      !clean(p.name) && 'name is missing',
      !httpUrl(p.url) && 'url must be a full http(s) link',
      !RESULTS.includes(p.result) && `result must be one of ${RESULTS.join(', ')}`,
      !clean(p.event) && 'event is missing',
      !(/^\d{4}-\d{2}-\d{2}$/.test(p.date || '') && day(p.date) === p.date) && 'date must be YYYY-MM-DD',
    ].filter(Boolean);
    const id = `community-${slugify(`${p && p.name}-${p && p.event}`)}`;
    if (ids.has(id)) wrong.push('listed twice');
    if (wrong.length) return void problems.push(`${at}: ${wrong.join('; ')}`);
    ids.add(id);
    const { site, ownDomain } = siteOf(p.site || p.url);
    projects.push({
      id, name: clip(clean(p.name), 60), summary: clip(clean(p.summary), 280), result: p.result, event: clip(clean(p.event), 80),
      url: httpUrl(p.url), site, ownDomain, byTeam: true, stars: 0, language: '', themes: themesIn(`${p.name} ${p.summary || ''}`),
      createdAt: p.date, pushedAt: '', source: 'Community',
    });
  });
  return { projects, problems, hide: new Set((Array.isArray(hide) ? hide : []).map((u) => String(u).toLowerCase().replace(/\/+$/, ''))) };
}

// ── Fetch ────────────────────────────────────────────────────────────────────

function github(fetchFn, token) {
  const headers = { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  return async (url, accept) => {
    const res = await fetchFn(url, { headers: { ...headers, ...(accept ? { Accept: accept } : {}) } });
    if (res.status === 404 || res.status === 451) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return accept ? res.text() : res.json();
  };
}

// A few at a time; one that fails stays as it was and is tried again next time.
async function each(items, run, atOnce = 5) {
  const queue = [...items];
  await Promise.all(Array.from({ length: atOnce }, async () => {
    while (queue.length) await run(queue.shift()).catch(() => {});
  }));
}

async function updateProjects({ rootDir, now = new Date(), fetchFn = fetchWithTimeout, token = process.env.GITHUB_TOKEN || '', wait = token ? 2200 : 6500, log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'projects.json');
  const today = day(now);
  const before = readJson(file, []);
  const old = new Map(before.map((p) => [p.id, p]));
  const community = parseCommunity(readJson(path.join(rootDir, 'community', 'projects.json'), {}));
  for (const p of community.problems) log(`::warning::community/projects.json ${p}`);
  const get = github(fetchFn, token);
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const since = day(now.getTime() - SEARCH_DAYS * DAY);

  const found = new Map();
  let failed = 0;
  const queries = [...SEARCHES.map((term) => `${term} in:name,description`), ...Object.keys(TOPICS).map((t) => `topic:${t}`)];
  for (const [i, term] of queries.entries()) {
    for (let page = 1; page <= 3; page++) {
      if (i || page > 1) await pause(wait);
      try {
        const q = `${term} created:>=${since} fork:false`;
        const j = await get(`${API}/search/repositories?q=${encodeURIComponent(q)}&per_page=100&page=${page}`);
        for (const r of (j && j.items) || []) {
          const p = parseRepo(r, { today });
          if (p) found.set(p.id, p);
        }
        if (!j || j.total_count <= page * 100) break;
      } catch (err) {
        failed++;
        log(`::warning::GitHub search "${term}" failed: ${err.message}`);
        break;
      }
    }
  }

  const list = new Map(before.filter((p) => p.source === 'GitHub').map((p) => [p.id, p]));
  for (const p of found.values()) {
    const was = old.get(p.id);
    list.set(p.id, { ...p, ...(was && was.about && isBare(p) ? { about: was.about } : {}), firstSeen: (was && was.firstSeen) || today });
  }

  // Say what a "Hackathon winner" with no other description does.
  await each([...list.values()].filter((x) => isBare(x) && x.about == null).slice(0, README_PER_RUN), async (p) => {
    const lead = readmeLead(await get(`${API}/repos/${p.url.slice('https://github.com/'.length)}/readme`, 'application/vnd.github.raw+json'));
    list.set(p.id, { ...p, about: clip(lead, 240), themes: [...new Set([...p.themes, ...themesIn(lead)])] });
  });

  // The ones the search no longer returns: a few per run, in turn.
  const rest = [...list.values()].filter((p) => !found.has(p.id)).sort((a, b) => (a.id < b.id ? -1 : 1));
  if (!failed && rest.length) {
    const from = (Math.floor(now.getTime() / (3 * 3600000)) * RECHECK) % rest.length;
    await each([...rest, ...rest].slice(from, from + Math.min(RECHECK, rest.length)), async (p) => {
      const r = await get(`${API}/repos/${p.url.slice('https://github.com/'.length)}`);
      if (!r || r.private) list.delete(p.id);
      else list.set(p.id, { ...p, ...siteOf(r.homepage), stars: Number(r.stargazers_count) || 0, pushedAt: day(r.pushed_at) || p.pushedAt });
    });
  }

  const all = [...list.values(), ...community.projects.map((p) => ({ ...p, firstSeen: (old.get(p.id) || {}).firstSeen || today }))]
    .filter((p) => !community.hide.has(p.url.toLowerCase().replace(/\/+$/, '')) && daysBetween(p.createdAt, today) <= KEEP_DAYS)
    // Nothing to read about it yet: looked at again next time.
    .filter((p) => p.source === 'Community' || !isBare(p) || p.about);
  const projects = order(all, today);
  fs.writeFileSync(file, toLines(projects));
  log(`   Early projects: ${projects.length} (${projects.filter((p) => p.stillBuilding).length} still being built, ${projects.filter((p) => p.firstSeen === today).length} first seen today).`);
  return projects;
}

module.exports = { updateProjects, parseRepo, parseCommunity, claimOf, eventOf, nameOf, isOld, siteOf, readmeLead, order, stillBuilding, isBare, RESULTS, SEARCHES };
