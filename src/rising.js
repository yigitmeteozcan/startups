// Who is moving and not famous yet -> `rising` in data/movers.json.
//
// A list of the most stars is a list of what everybody knows. This one asks
// something else: how unusual is this move for a startup of this size? Each
// signal is compared with all the startups we watch that are about as big, and
// gets "1 in N": N startups of that size, and one of them did as much. A startup
// with two signals that have nothing to do with each other is rarer still, so
// the bits (log2 of N) are added up.
//
//   team       more people than some weeks ago (their accelerator's page)
//   jobs       more open jobs than before, or began to hire
//   stars      their code on GitHub
//   downloads  their npm package against its own last four weeks, not against one
//   asks       looks for people on Hacker News, for the first time in a year
//   talk       Hacker News      models  Hugging Face      health  FDA, studies
//
// Left out: unicorns, exits, teams over 150, code with over 15,000 stars before,
// startups that took over EUR 60 million, and cohorts of more than eight years ago.

const { once } = require('../docs/find.js');

const DAY = 86400000;
const WINDOW = 35; // days a team or job count may go back
const KEEP = 120;
const BIG_TEAM = 150, BIG_STARS = 15000, BIG_MONEY = 60e6, OLD = 8;
const CAP = 9; // bits one signal can bring: a single wild number is not everything
const MOST = 60;

const day = (t) => new Date(t).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

// id -> [[day, people, open jobs], …]: only the days something changed. Jobs are
// null when they were not counted that day: hiring, but nobody read how many.
function keepTeams(companies, kept, now) {
  const today = day(now), from = day(now - KEEP * DAY), out = {};
  for (const c of companies) {
    const team = Number(c.teamSize) || 0, jobs = c.hiringVia === 'website' ? null : Number(c.openRoles) || (c.isHiring ? null : 0);
    const was = kept[c.id] || [];
    if (!team && !was.length) continue;
    const last = was.at(-1);
    const list = !last || last[1] !== team || last[2] !== jobs ? [...was.filter(([d]) => d !== today), [today, team, jobs]] : was;
    // The last count before the window stays: it is the one to compare with.
    const cut = list.findLastIndex(([d]) => d <= from);
    out[c.id] = cut > 0 ? list.slice(cut) : list;
  }
  return out;
}

// What a count was `days` ago; null when nobody had looked yet.
function before(list, at, i) {
  const old = (list || []).filter(([d]) => d <= at);
  return old.length ? old.at(-1)[i] : null;
}

const famous = (c, now) => !!(c.isUnicorn || c.exit || c.isPublic || (Number(c.teamSize) || 0) > BIG_TEAM || /^(acquired|public|inactive|closed)$/i.test(c.status || '') ||
  (c.year && new Date(now).getUTCFullYear() - c.year > OLD) || (c.rounds || []).reduce((n, r) => n + (r.amountEur || 0), 0) > BIG_MONEY);

// "1 in N": of `peers` numbers, how many are at least as high.
function oneIn(value, peers) {
  const n = peers.filter((x) => x >= value).length;
  return Math.max(2, Math.round((peers.length + 1) / Math.max(1, n)));
}
const bits = (n) => Math.min(CAP, Math.log2(n));
const bucket = (n, steps) => steps.findIndex((s) => n < s);
const TEAM_STEPS = [5, 12, 30, 80, Infinity], STAR_STEPS = [150, 600, 2500, 10000, Infinity];
const middle = (l) => { const s = [...l].sort((a, b) => a - b), h = (s.length - 1) / 2; return (s[Math.floor(h)] + s[Math.ceil(h)]) / 2; };
const spread = (l) => { const m = middle(l); return [Math.round(m), middle(l.map((x) => Math.abs(x - m)))]; };

// lists: the boards of src/movers.js. teams: from keepTeams. stars: every
// repository watched, name -> [[day, stars], …]. owners: GitHub account -> company.
function rising({ companies, lists, teams, stars = {}, owners = new Map(), watched = {}, now = Date.now() }) {
  const today = day(now), from = day(now - WINDOW * DAY);
  const byId = new Map(companies.map((c) => [c.id, c]));
  const loved = new Set(); // accounts with a project everybody knows
  for (const [repo, list] of Object.entries(stars)) if (list[0][1] > BIG_STARS) { const c = owners.get(repo.split('/')[0].toLowerCase()); if (c) loved.add(c.id); }
  const found = new Map();
  const add = (id, kind, n, more) => {
    const c = byId.get(id);
    if (!c || loved.has(id) || famous(c, now)) return;
    if (!found.has(id)) found.set(id, []);
    found.get(id).push({ kind, oneIn: n, ...more });
  };

  // People and jobs, against teams of about the same size.
  const grown = [];
  for (const [id, list] of Object.entries(teams)) {
    const c = byId.get(id);
    if (!c) continue;
    const at = list.some(([d]) => d <= from) ? from : list[0][0];
    if (daysBetween(at, today) < 7) continue; // not watched long enough
    const people = before(list, at, 1), jobs = before(list, at, 2), [when, now1, now2] = list.at(-1);
    if (people) grown.push({ id, at: list.find(([d, p]) => d > at && p === now1)?.[0] || when, people, team: now1, jobs, jobsNow: now2, size: bucket(people, TEAM_STEPS), up: now1 > people ? (now1 - people) / Math.sqrt(people + 3) : 0, more: jobs !== null && now2 > jobs ? (now2 - jobs) / Math.sqrt(people + 3) : 0 });
  }
  const bySize = (key) => TEAM_STEPS.map((_, i) => grown.filter((g) => g.size === i).map((g) => g[key]));
  const ups = bySize('up'), mores = bySize('more');
  for (const g of grown) {
    // Three people yesterday and 46 today: the old number was old. It counts, but not as a record.
    if (g.up > 0 && g.team - g.people >= 2) add(g.id, 'team', Math.min(g.team > 5 * g.people ? 40 : Infinity, oneIn(g.up, ups[g.size])), { from: g.people, to: g.team, since: g.at });
    // Few say how many jobs they have, so no record is made of it either.
    if (g.more > 0 && g.jobsNow - g.jobs >= 3) add(g.id, 'jobs', Math.min(40, oneIn(g.more, mores[g.size])), { from: g.jobs, to: g.jobsNow });
  }

  // Stars, against projects with about as many.
  const moves = [];
  for (const [repo, list] of Object.entries(stars)) {
    const c = owners.get(repo.split('/')[0].toLowerCase());
    if (!c || list.length < 2) continue;
    const span = daysBetween(list[0][0], today), was = list[0][1], gain = list.at(-1)[1] - was;
    if (span >= 3) moves.push({ size: bucket(was, STAR_STEPS), pace: Math.max(0, gain) / span / Math.sqrt(was + 50) });
  }
  for (const x of lists.stars || []) {
    const was = x.stars - x.gain;
    if (was > BIG_STARS || x.stars > 3 * BIG_STARS) continue;
    const peers = moves.filter((m) => m.size === bucket(was, STAR_STEPS)).map((m) => m.pace);
    const pace = x.gain / Math.max(3, x.days) / Math.sqrt(was + 50);
    if (peers.length > 30) add(x.id, 'stars', oneIn(pace, peers), { gain: x.gain, days: x.days, stars: x.stars, repo: x.repo, url: x.repoUrl, ...(x.born ? { born: x.born } : {}) });
  }

  // Downloads swing: against the middle of its own weeks before, and by how much they swing.
  for (const x of lists.downloads || []) {
    const old = x.line.slice(0, -1), [mid, swing] = spread(old);
    if (mid < 200) continue;
    const times = x.week / mid, noise = Math.max(swing * 1.5, mid * 0.08);
    const z = (x.week - mid) / noise;
    if (times < 1.15 || z < 2) continue;
    add(x.id, 'downloads', Math.round(Math.min(400, 6 * z * times)), { week: x.week, usual: mid, package: x.package, url: x.packageUrl });
  }

  const sites = Math.max(1000, companies.length);
  (lists.talk || []).filter((x) => x.points >= 20).forEach((x, i) => add(x.id, 'talk', Math.min(500, Math.round(sites / (i + 1) / 20)), { points: x.points, title: x.stories[0].title, url: x.stories[0].url, date: x.stories[0].date }));
  for (const x of lists.models || []) add(x.id, 'models', Math.round(1000 / Math.max(4, x.rank)) + 20, { rank: x.rank, what: x.what, item: x.item, url: x.itemUrl });
  for (const x of lists.health || []) if (daysBetween(x.date, today) <= 30) add(x.id, 'health', x.kind === 'fda' ? 200 : 40, { step: x.kind, title: x.title, date: x.date, url: x.url });
  const began = (lists.hiring || []).filter((x) => !(found.get(x.id) || []).some((s) => s.kind === 'jobs'));
  for (const x of began) add(x.id, 'hiring', Math.max(4, Math.round((watched.hiring || 1000) / began.length / 3)), { since: x.since, roles: x.roles || 0, url: x.jobsUrl });

  // A first post in a year, next to all who posted this month.
  const firsts = (lists.asks || []).filter((x) => x.first);
  for (const x of firsts) if (!(found.get(x.id) || []).some((s) => /^(jobs|hiring)$/.test(s.kind))) add(x.id, 'asks', Math.max(24, Math.min(64, Math.round((4 * lists.asks.length) / firsts.length))), { since: x.since, wants: x.wants, url: x.url });

  const rows = [...found].map(([id, signals]) => {
    signals.sort((a, b) => b.oneIn - a.oneIn);
    // Jobs and people are nearly the same news: the weaker of the two counts for a third.
    const kin = signals.filter((s) => /^(team|jobs|hiring|asks)$/.test(s.kind));
    const score = signals.reduce((n, s) => n + bits(s.oneIn) * (kin.indexOf(s) > 0 ? 0.33 : 1), 0);
    return { id, score, signals };
  }).filter((r) => r.score >= 4.5);
  const best = new Map(rows.map((r) => [r.id, r]));
  // One startup with two records counts once, with everything known about both.
  return once(rows.map((r) => byId.get(r.id))).map((c) => best.get(c.id)).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1)).slice(0, MOST)
    .map((r) => ({ ...r, score: Math.round(r.score * 10) / 10 }));
}

// The strongest signal in two or three words, for the lists: id -> { t: text, n: place }.
const num = (x) => Number(x).toLocaleString('en-US');
const SAID = {
  team: (s) => `Team ${num(s.from)} → ${num(s.to)}`,
  jobs: (s) => `${num(s.to)} open jobs`,
  hiring: () => 'Began to hire',
  asks: () => 'Hiring, first post in a year',
  stars: (s) => `+${num(s.gain)} GitHub stars`,
  downloads: (s) => `Downloads ${num(s.usual)} → ${num(s.week)}`,
  talk: (s) => `${num(s.points)} points on HN`,
  models: (s) => `#${num(s.rank)} on Hugging Face`,
  health: (s) => (s.step === 'fda' ? 'FDA clearance' : 'New clinical study'),
};
const risesOf = (list) => new Map((list || []).filter((x) => x.signals && x.signals[0] && SAID[x.signals[0].kind]).map((x, i) => [x.id, { t: SAID[x.signals[0].kind](x.signals[0]), n: i + 1 }]));

module.exports = { rising, keepTeams, famous, oneIn, risesOf };
