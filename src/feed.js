// data/feed.json: everything that happened in the last 30 days in one list, for
// the "Today" page: startups that joined a portfolio, funding rounds, press
// coverage and new calls. Each line knows when it was added here (`added`), so
// the page can tell what is new since somebody's last visit.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { isGeneric, oneSpelling } = require('./funds');

const DAYS = 30;
const day = (d) => new Date(d).toISOString().slice(0, 10);
const cut = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}…` : t; };
const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

// Empty values are left out: the file is loaded on every visit.
const slim = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length)));

// The address of a story without what is added to follow its readers.
const story = (url) => String(url || '').split(/[?#]/)[0];

// Which of the big names the founders of a startup left (alumni.json), by the
// startup's id, or by name and country when it is in no portfolio.
const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
function leftFrom(people) {
  const by = new Map();
  for (const p of people) {
    if (p.thin) continue;
    const key = p.id || `${plain(p.startup)}|${p.country}`;
    by.set(key, [...new Set([...(by.get(key) || []), ...p.at.filter((a) => !a.intern).map((a) => a.slug)])]);
  }
  return (i) => (i.kind === 'call' ? [] : by.get(i.startup) || by.get(`${plain(i.title)}|${i.country}`) || []);
}

function buildFeed({ companies = [], rounds = [], events = [], news = [], raises = [], filings = [], alumni = [], previous = null, now = new Date() }) {
  const today = day(now);
  const since = day(now.getTime() - (DAYS - 1) * 86400000);
  const recent = (d) => d >= since && d <= today;
  const byId = new Map(companies.map((c) => [c.id, c]));
  // Somebody who follows "Point Nine" also gets the rounds of "Point Nine Capital".
  const spelled = new Map(oneSpelling(rounds).map((r, i) => [rounds[i], r.investors || []]));

  const told = new Set(raises.filter((r) => !r.month && recent(r.date) && r.title).flatMap((r) => (r.portfolio || []).map((id) => `${id}|${story(r.url)}`)));

  const items = [
    ...companies.filter((c) => c.newSince && recent(c.newSince) && c.listed !== false).map((c) => slim({
      id: `s-${c.id}`, kind: 'startup', date: c.newSince, title: c.name, text: cut(c.description, 160), startup: c.id, source: c.source,
      country: c.country, tags: (c.tags || []).slice(0, 6), stage: c.stage, year: Number(c.year) || '',
    })),
    ...rounds.filter((r) => recent(r.date)).map((r) => slim({
      id: `r-${r.id}`, kind: 'round', date: r.date, title: r.company, startup: (r.portfolio || [])[0], sources: r.accelerators, country: r.country,
      tags: (r.sectors || []).slice(0, 6), stage: r.stage, amountEur: r.amountEur, investors: spelled.get(r).filter((x) => !isGeneric(x)), alsoWritten: (r.investors || []).filter((x) => !isGeneric(x) && !spelled.get(r).includes(x)), url: r.url,
    })),
    // Rounds from headlines, in dollars. The press line about the same story is left out.
    ...raises.filter((r) => !r.month && recent(r.date)).map((r) => slim({
      id: `r-${r.id}`, kind: 'round', date: r.date, title: r.company, startup: (r.portfolio || [])[0], sources: r.accelerators, country: r.country,
      tags: (r.sectors || []).slice(0, 6), stage: r.stage, amountEur: r.amountEur, amountUsd: r.amountUsd, roughly: r.roughly, text: r.title, investors: r.investors, url: r.url,
    })),
    // Rounds a company reported to the SEC and no headline tells.
    ...filings.filter((r) => recent(r.date) && !r.told).map((r) => slim({
      id: `r-${r.id}`, kind: 'round', filing: 1, date: r.date, title: r.company, startup: (r.portfolio || [])[0], sources: r.accelerators, country: r.country,
      place: [r.city, r.state].filter(Boolean).join(', '), tags: (r.sectors || []).slice(0, 6), stage: r.stage, amountEur: r.amountEur, amountUsd: r.amountUsd, url: r.url,
    })),
    ...news.filter((n) => recent(n.date) && !told.has(`${n.startup}|${story(n.url)}`)).map((n) => {
      const c = byId.get(n.startup) || {};
      return slim({ id: `n-${hash(`${n.startup}|${n.url}`)}`, kind: 'news', date: n.date, title: n.company, text: cut(n.title, 200), startup: n.startup, source: c.source, country: c.country, tags: (c.tags || []).slice(0, 6), url: n.url });
    }),
    ...events.filter((e) => recent(e.firstSeen || '') && e.type !== 'hackathon' && e.deadline && e.deadline >= today).map((e) => slim({
      id: `e-${e.id}`, kind: 'call', date: e.firstSeen, title: e.name, text: cut(e.summary, 160), country: e.country, deadline: e.deadline, amountEur: e.budgetEur, url: e.url,
    })),
  ];

  // The first feed can't know when things were added: their own date stands in.
  const before = previous && Array.isArray(previous.items) ? new Map(previous.items.map((i) => [i.id, i.added])) : null;
  const left = leftFrom(alumni);
  const stamp = `${now.toISOString().slice(0, 16)}Z`;
  const seen = new Set();
  const out = [];
  for (const i of items) {
    if (seen.has(i.id)) continue;
    seen.add(i.id);
    const { id, kind, date, ...rest } = i;
    out.push({ id, kind, date, added: before ? before.get(id) || stamp : `${date}T06:00Z`, ...rest, ...(left(i).length ? { left: left(i) } : {}) });
  }
  // Newest day first; within a day rounds by size, then press, startups and calls.
  const RANK = { round: 0, news: 1, startup: 2, call: 3 };
  const on = (i) => i.added.slice(0, 10);
  out.sort((a, b) => (on(a) !== on(b) ? (on(a) < on(b) ? 1 : -1) : RANK[a.kind] - RANK[b.kind] || (b.amountEur || 0) - (a.amountEur || 0) || (a.id < b.id ? -1 : 1)));
  return { days: DAYS, items: out };
}

const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return fallback; } };

// One line per item, so the daily change in git is only what is new.
function writeFeed(dataDir, input) {
  const file = path.join(dataDir, 'feed.json');
  const feed = buildFeed({ previous: readJson(file, null), raises: readJson(path.join(dataDir, 'raises.json'), []), filings: readJson(path.join(dataDir, 'filings.json'), []), alumni: readJson(path.join(dataDir, 'alumni.json'), {}).people || [], ...input });
  fs.writeFileSync(file, `{"days":${feed.days},"items":[\n${feed.items.map((i) => JSON.stringify(i)).join(',\n')}\n]}\n`);
  return feed;
}

module.exports = { buildFeed, writeFeed };
