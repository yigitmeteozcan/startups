// data/live.json: the few lines shown in the live bar at the top of the site
// ("3 startups from China added to SOSV"). Every line is counted from the
// dataset; when nothing happened, there is no line.

const fs = require('fs');
const path = require('path');
const { oneRoundEach } = require('./unique');
const { lastDay } = require('./events');
const { lately } = require('./growth');
const { xmlEscape } = require('./xml');
const { REGIONS } = require('../docs/match');

const EUROPE = new Set(REGIONS.Europe);
const DAYS = 7;
const MAX_ITEMS = 40;
const day = (d) => new Date(d).toISOString().slice(0, 10);

// 3000000 -> "€3M", 6224159 -> "€6.2M"
function euros(n) {
  const short = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10);
  if (n >= 999.5e6) return `€${short(n / 1e9)}B`;
  if (n >= 999.5e3) return `€${short(n / 1e6)}M`;
  return `€${Math.max(1, Math.round(n / 1e3))}K`;
}

// "Turkey" reads fine after "from"; these need "the".
const from = (c) => (/^(United|Netherlands|Philippines|Bahamas|Czech Republic|Dominican Republic)/.test(c) ? `the ${c}` : c);

const line = (t, max = 96) => (t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, '')}…`);
const n = (x) => Number(x).toLocaleString('en-US');

// One line for each kind of news, the same in the list for everybody and in the
// one for each country.
const LINE = {
  round: (r) => ({
    type: 'round', date: r.date, country: r.country, count: 1,
    text: `${r.company}${r.country ? ` from ${from(r.country)}` : ''} raised ${[r.amountEur ? euros(r.amountEur) : 'a new round', r.stage && `(${r.stage})`].filter(Boolean).join(' ')}`,
    url: `funding.html?q=${encodeURIComponent(r.company)}`,
  }),
  // From a headline: in dollars, and often without a country.
  told: (r) => ({
    type: 'round', date: r.date, country: r.country || '', count: 1,
    text: `${r.company}${r.country ? ` from ${from(r.country)}` : ''} raised ${[euros(r.amountUsd).replace('€', '$'), r.stage && `(${r.stage})`].filter(Boolean).join(' ')}`,
    url: `funding.html?${EUROPE.has(r.country) ? '' : 'in=world&'}q=${encodeURIComponent(r.company)}`,
  }),
  // From a filing with the SEC; most of these are in no paper.
  filed: (r) => ({
    type: 'round', label: 'SEC filing', date: r.date, country: r.country || '', count: 1,
    text: `${r.company}${r.state ? ` from ${[r.city, r.state].filter((x, i, all) => x && !(i && x === all[0])).join(', ')}` : r.country ? ` from ${from(r.country)}` : ''} ${r.stage === 'Debt' ? 'borrowed' : 'raised'} ${euros(r.amountUsd).replace('€', '$')}`,
    url: `funding.html?in=world&q=${encodeURIComponent(r.company)}`,
  }),
  grant: (g) => ({
    type: 'grant', date: g.date, country: 'United States', count: 1,
    text: `${g.company} from ${g.state === 'Washington, D.C.' ? g.state : g.state || 'the United States'} won ${euros(g.amountUsd).replace('€', '$')} from the US government`,
    url: `funding.html?in=us&q=${encodeURIComponent(g.company)}`,
  }),
  event: (e) => ({
    type: 'event', date: e.deadline || e.start, country: e.country, count: 1,
    text: e.deadline ? `${e.name}: apply by ${e.deadline}` : `${e.name}${e.city && !e.name.includes(e.city) ? ` in ${e.city}` : e.mode === 'online' ? ' (online)' : ''} ${e.type === 'demo-day' ? 'is on' : 'starts'} ${e.start}`,
    url: `events.html?q=${encodeURIComponent(e.name)}`,
  }),
  raise: (x, today) => ({
    type: 'raise', date: today, country: x.country, count: 1,
    text: `${x.company}${x.country ? ` from ${from(x.country)}` : ''} may raise soon: ${x.times} times the usual chance`,
    url: `raise.html?q=${encodeURIComponent(x.company)}`,
  }),
  health: (x) => ({
    type: 'health', ...(x.kind === 'fda' ? {} : { label: 'Trial' }), date: x.date, country: x.country, count: 1,
    text: line(x.kind === 'fda' ? `${x.company}’s ${x.title} is cleared by the FDA` : `${x.company} registered a clinical study: ${x.title}`, 110),
    url: `startup.html?id=${encodeURIComponent(x.id)}`,
  }),
};
// The rounds of data/raises.json with a day and a sum.
const headlines = (raises, since, today) => raises.filter((r) => !r.month && r.amountUsd && r.date > since && r.date <= today);
// Hackathons for school pupils are on the events page; no investor waits for them.
const forSchool = (e) => /high school/i.test(e.audience || '');
const starred = (x) => ({ id: x.id, country: x.country, text: `${x.company}’s “${x.repo.split('/')[1]}” got ${n(x.gain)} GitHub stars ${x.days < 1 ? 'today' : `in ${x.days} ${x.days === 1 ? 'day' : 'days'}`}` });
const talkedOf = (x) => ({ id: x.id, country: x.country, text: line(`${x.company} on Hacker News, ${n(x.points)} points: ${x.stories[0].title}`) });
const hires = (x) => ({ id: x.id, country: x.country, text: `${x.company}${x.country ? ` from ${from(x.country)}` : ''} started hiring: ${n(x.roles)} open jobs` });
// The unusual move of a startup few know (src/rising.js), in one line.
const RISE = {
  team: (s) => `grew from ${n(s.from)} to ${n(s.to)} people`,
  jobs: (s) => `has ${n(s.to)} open jobs, ${s.from ? n(s.from) : 'none'} a month ago`,
  hiring: (s) => (s.roles ? `began to hire: ${n(s.roles)} open ${s.roles === 1 ? 'job' : 'jobs'}` : 'began to hire'),
  asks: () => 'looks for people on Hacker News, for the first time in a year',
  stars: (s) => `got ${n(s.gain)} GitHub stars ${s.days < 1 ? 'today' : `in ${s.days} ${s.days === 1 ? 'day' : 'days'}`}`,
  downloads: (s) => `is installed ${n(s.week)} times a week on npm, usually ${n(s.usual)}`,
  talk: (s) => `is on Hacker News, ${n(s.points)} points: ${s.title}`,
  models: (s) => `is #${s.rank} on Hugging Face’s trending ${s.what}s`,
  health: (s) => (s.step === 'fda' ? 'got the FDA’s yes' : 'began a clinical study'),
};
const rises = (x) => ({ id: x.id, country: x.country, text: line(`${x.company}${x.country ? ` from ${from(x.country)}` : ''} ${RISE[x.signals[0].kind](x.signals[0])}`) });
const mover = (today) => (x) => ({ type: 'mover', date: today, country: '', count: 1, text: x.text, url: `startup.html?id=${encodeURIComponent(x.id)}` });

function buildLive({ companies = [], rounds = [], events = [], launches = [], projects = [], grants = [], raises = [], filings = [], raise = null, movers = null, growth = null, labels = {}, now = new Date() }) {
  const today = day(now);
  const since = day(now.getTime() - DAYS * 86400000);
  const label = (s) => labels[s] || s;

  // New companies, grouped by the day they appeared and their country.
  const groups = new Map();
  const fresh = companies.filter((c) => c.newSince && c.newSince > since && c.newSince <= today && c.listed !== false);
  for (const c of fresh) {
    const key = `${c.newSince}|${c.country || ''}`;
    if (!groups.has(key)) groups.set(key, { date: c.newSince, country: c.country || '', list: [] });
    groups.get(key).list.push(c);
  }
  const added = [...groups.values()]
    .filter((g) => g.country)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.list.length - a.list.length))
    .map((g) => {
      const n = g.list.length;
      const sources = [...new Set(g.list.map((c) => c.source))];
      const who = n === 1 ? `${g.list[0].name} from ${from(g.country)}` : `${n} startups from ${from(g.country)}`;
      return {
        type: 'added',
        date: g.date,
        country: g.country,
        count: n,
        text: `${who} added${sources.length === 1 ? ` via ${label(sources[0])}` : ''}`,
        url: `./?country=${encodeURIComponent(g.country)}&isNew=1`,
      };
    });

  // Rounds of the last days: companies in this dataset first, then the largest.
  const recent = oneRoundEach(rounds.filter((r) => r.date > since && r.date <= today));
  const funded = recent
    .filter((r) => r.amountEur || (r.portfolio || []).length)
    .sort((a, b) => ((b.portfolio || []).length > 0) - ((a.portfolio || []).length > 0) || (b.amountEur || 0) - (a.amountEur || 0))
    .slice(0, 10)
    .map(LINE.round);

  // Rounds elsewhere, from headlines: a paper is a few days later than the money.
  const abroad = headlines(raises, day(now.getTime() - 14 * 86400000), today)
    .sort((a, b) => ((b.portfolio || []).length > 0) - ((a.portfolio || []).length > 0) || b.amountUsd - a.amountUsd).slice(0, 8)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).map(LINE.told);

  // And in the US from what companies tell the SEC, usually before any paper.
  const quiet = (since) => filings.filter((r) => !r.told && r.amountUsd && r.date > since && r.date <= today);
  const filed = quiet(day(now.getTime() - 10 * 86400000))
    .sort((a, b) => ((b.portfolio || []).length > 0) - ((a.portfolio || []).length > 0) || b.amountUsd - a.amountUsd).slice(0, 8)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).map(LINE.filed);

  // US startups with a new grant; the NSF enters them in batches, so two weeks.
  const granted = grants.filter((g) => g.date > day(now.getTime() - 14 * 86400000) && g.date <= today && g.amountUsd)
    .sort((a, b) => ((b.portfolio || []).length > 0) - ((a.portfolio || []).length > 0) || (a.date < b.date ? 1 : -1)).slice(0, 5).map(LINE.grant);

  // Deadlines and events that are close.
  const soon = day(now.getTime() + 21 * 86400000);
  const next = events
    .filter((e) => e.name.length <= 70 && !forSchool(e)) // the bar is one line
    .filter((e) => (e.deadline ? e.deadline >= today && e.deadline <= soon : e.start >= today && e.start <= soon))
    .sort((a, b) => (lastDay(a) < lastDay(b) ? -1 : 1));
  const kind = (...types) => next.filter((e) => types.includes(e.type));
  const pick = [
    ...kind('demo-day', 'summit').slice(0, 3),
    ...kind('accelerator', 'competition').slice(0, 3),
    ...kind('funding-call').sort((a, b) => (b.budgetEur || 0) - (a.budgetEur || 0)).slice(0, 4),
    ...kind('hackathon').slice(0, 3),
    ...kind('conference').filter((e) => e.city).slice(0, 2),
  ];
  const upcoming = pick.map(LINE.event);

  // Startups with the best odds of a new round, in our own portfolios first.
  const watch = ((raise && raise.startups) || []).filter((x) => x.phase !== 'later').sort((a, b) => b.chance - a.chance).slice(0, 60).sort((a, b) => !!b.id - !!a.id || b.chance - a.chance).slice(0, 7).map((x) => LINE.raise(x, today));
  const launched = launches.filter((x) => x.launchedAt > day(now.getTime() - 14 * 86400000) && x.name && x.summary)
    .sort((a, b) => (a.launchedAt < b.launchedAt ? 1 : a.launchedAt > b.launchedAt ? -1 : (b.score || 0) - (a.score || 0))).slice(0, 7).map((x) => ({
      type: 'launch', date: x.launchedAt, country: '', count: 1, text: line(`${x.name}: ${x.summary}`), url: `projects.html?list=launches&q=${encodeURIComponent(x.name)}`,
    }));
  const building = projects.filter((x) => x.pushedAt > since && x.event && x.name)
    .sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 6).map((x) => ({
      type: 'project', date: x.pushedAt, country: '', count: 1, text: line(`${x.name}, ${x.result === 'winner' ? 'a winner' : 'a finalist'} of ${x.event}, is still building`), url: `projects.html?q=${encodeURIComponent(x.name)}`,
    }));
  // Who is starred, talked about or started hiring this week.
  const M = movers || {};
  const turns = (...lists) => Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.map((l) => l[i]).filter(Boolean)).flat();
  const health = (M.health || []).filter((x) => x.date > day(now.getTime() - 30 * 86400000)).slice(0, 5).map(LINE.health);
  const few = (M.rising || []).slice(0, 12).map(rises);
  const moving = (few.length ? few : turns(
    (M.stars || []).filter((x) => x.gain >= 50).slice(0, 4).map(starred),
    (M.talk || []).filter((x) => x.points >= 40).slice(0, 4).map(talkedOf),
    (M.models || []).slice(0, 3).map((x) => ({ id: x.id, text: line(`${x.company} is #${x.rank} on Hugging Face’s trending ${x.what}s with ${x.item.split('/')[1]}`) })),
    (M.downloads || []).filter((x) => x.percent >= 20 && x.week >= 2000).slice(0, 3).map((x) => ({ id: x.id, text: line(`${x.company}’s “${x.package}” is installed ${x.percent}% more this week on npm`) })),
    (M.hiring || []).filter((x) => x.roles >= 3).slice(0, 4).map(hires),
  )).map(mover(today));

  const sum = recent.reduce((n, r) => n + (r.amountEur || 0), 0);
  const total = recent.length ? [{ type: 'total', date: today, country: '', count: recent.length, text: `${recent.length} rounds in Europe, ${euros(sum)} raised in seven days`, url: 'funding.html?period=7&sort=amount' }] : [];
  const morning = [{ type: 'morning', date: today, country: '', count: 1, text: 'Have your own ChatGPT read this to you every morning', url: 'today.html?morning=all' }];

  // Take turns, so the bar doesn't read like one long list. What just happened
  // comes first, the freshest kind leading; what may happen follows. With
  // nothing new there is no bar, whatever else there is to say.
  const newest = (q) => (q[0] ? q[0].date : '');
  const happened = [moving, funded, abroad, filed, added.slice(0, 10), granted, launched, health].sort((a, b) => (newest(a) < newest(b) ? 1 : newest(a) > newest(b) ? -1 : 0));
  const queues = [...happened, watch, upcoming, building];
  const items = [];
  if (added.length || funded.length || abroad.length || filed.length || upcoming.length) {
    while (items.length < MAX_ITEMS && queues.some((q) => q.length)) for (const q of queues) if (q.length) items.push(q.shift());
    items.splice(5, 0, ...total);
    items.splice(8, 0, ...morning);
    // In January people still look back at the year that is over.
    const [y, m] = [Number(today.slice(0, 4)), today.slice(5, 7)];
    items.splice(13, 0, { type: 'card', date: today, country: '', count: 1, text: `Your market in ${m === '01' ? y - 1 : y}, as a picture for your next post`, url: `funding.html?recap=${m === '01' ? 'last' : 'year'}` });
    items.splice(18, 0, { type: 'card', date: today, country: '', count: 1, text: 'What kind of fund are you? Get your card: rank, type and who you back', url: 'investors.html?card=' });
  }

  return {
    generatedAt: now.toISOString(),
    days: DAYS,
    totals: {
      companies: companies.length,
      ...(growth ? { growth } : {}), // for the number on the home page
      companiesAdded: fresh.length,
      rounds: recent.length,
      raisedEur: recent.reduce((n, r) => n + (r.amountEur || 0), 0),
      upcomingEvents: events.filter((e) => lastDay(e) >= today).length,
    },
    items: items.slice(0, MAX_ITEMS),
  };
}

// data/live-places.json: the same kinds of news for each country, from a longer
// time, because a country has less of it than the world. The bar puts the
// visitor's own country first, then the countries around it (docs/regions.js).
// Without a time of its own, so an unchanged list is an unchanged file.
const PLACE_DAYS = 45;
function buildPlaces({ companies = [], rounds = [], events = [], grants = [], raises = [], filings = [], raise = null, movers = null, now = new Date() }) {
  const today = day(now);
  const ago = (days) => day(now.getTime() - days * 86400000);
  const soon = day(now.getTime() + 75 * 86400000);
  const M = movers || {};
  const few = (list, max, make) => {
    const had = new Map();
    return list.filter((x) => {
      if (!x.country) return false;
      had.set(x.country, (had.get(x.country) || 0) + 1);
      return had.get(x.country) <= max;
    }).map(make);
  };
  const newest = (list, key) => [...list].sort((a, b) => (a[key] < b[key] ? 1 : a[key] > b[key] ? -1 : 0));
  // "Raised a new round" without a number only where there is little else.
  const every = oneRoundEach(rounds.filter((r) => r.date > ago(PLACE_DAYS) && r.date <= today)), told = new Map();
  for (const r of every) if (r.amountEur) told.set(r.country, (told.get(r.country) || 0) + 1);
  const late = every.filter((r) => r.amountEur || !(told.get(r.country) > 2));
  // Three of the largest and what came last, not only the banks' loans.
  const big = few([...late].sort((a, b) => (b.amountEur || 0) - (a.amountEur || 0)), 3, (r) => r);
  const totals = [...new Set(late.map((r) => r.country).filter(Boolean))].map((country) => {
    const month = every.filter((r) => r.country === country && r.date > ago(30));
    const sum = month.reduce((t, r) => t + (r.amountEur || 0), 0);
    return month.length > 2 && sum ? { type: 'total', label: 'This month', date: today, country, count: month.length, text: `${month.length} rounds in ${from(country)}, ${euros(sum)} raised in 30 days`, url: `funding.html?country=${encodeURIComponent(country)}` } : null;
  }).filter(Boolean);
  const items = [
    ...newest([...new Set([...big, ...few(newest(late, 'date'), 5, (r) => r)])], 'date').map(LINE.round),
    ...few(newest(headlines(raises, ago(PLACE_DAYS), today), 'date'), 6, LINE.told),
    ...few(newest(filings.filter((r) => !r.told && r.amountUsd >= 2e6 && r.date > ago(PLACE_DAYS) && r.date <= today), 'date'), 6, LINE.filed),
    ...few(newest(companies.filter((c) => c.newSince && c.newSince > ago(PLACE_DAYS) && c.newSince <= today && c.listed !== false), 'newSince'), 4, (c) => ({
      type: 'added', date: c.newSince, country: c.country, count: 1, text: `${c.name} from ${from(c.country)}${c.description ? `: ${line(c.description, 70)}` : ' added'}`, url: `startup.html?id=${encodeURIComponent(c.id)}`,
    })),
    ...totals,
    ...few(((raise && raise.startups) || []).filter((x) => x.phase !== 'later').sort((a, b) => b.chance - a.chance), 4, (x) => LINE.raise(x, today)),
    ...few(newest(grants.filter((g) => g.date > ago(30) && g.date <= today && g.amountUsd).map((g) => ({ ...g, country: 'United States' })), 'date'), 4, LINE.grant),
    ...few(events.filter((e) => e.name.length <= 70 && !forSchool(e) && (e.deadline || e.start) >= today && (e.deadline || e.start) <= soon).sort((a, b) => (lastDay(a) < lastDay(b) ? -1 : 1)), 3, LINE.event),
    ...few((M.health || []).filter((x) => x.date > ago(60)), 3, LINE.health),
    ...few([...(M.rising || []).map(rises), ...(M.stars || []).filter((x) => x.gain >= 50).map(starred), ...(M.talk || []).filter((x) => x.points >= 40).map(talkedOf), ...(M.hiring || []).filter((x) => x.roles >= 3).map(hires)], 3, (x) => ({ ...mover(today)(x), country: x.country })),
  ];
  return { days: PLACE_DAYS, items };
}

// Atom feed of the rounds of the last FEED_DAYS days, for feed readers and Slack.
// Dated by the newest round, so an unchanged feed is an unchanged file.
const FEED_DAYS = 30;
const FEED_URL = 'https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.xml';
const PAGE_URL = 'https://yigitmeteozcan.github.io/startups/funding.html';
function toFundingFeed(rounds, { labels = {}, now = new Date() } = {}) {
  const since = day(now.getTime() - FEED_DAYS * 86400000);
  const recent = rounds.filter((r) => r.url && r.date > since && r.date <= day(now)).slice(0, 200);
  const entries = recent.map((r) => {
    const backers = (r.accelerators || []).map((s) => labels[s] || s).join(', ');
    const summary = [
      r.investors.length && `Investors: ${r.investors.join(', ')}`,
      r.sectors.length && `Sectors: ${r.sectors.join(', ')}`,
      backers && `Accelerator: ${backers}`,
      'Source: Tech.eu Funding Explorer (CC BY 4.0)',
    ].filter(Boolean).join('. ');
    return [
      '  <entry>',
      `    <title>${xmlEscape(`${r.company}${r.country ? ` (${r.country})` : ''} raised ${[r.amountEur ? euros(r.amountEur) : 'an undisclosed amount', r.stage && `(${r.stage})`].filter(Boolean).join(' ')}`)}</title>`,
      `    <id>${xmlEscape(r.url)}</id>`,
      `    <link href="${xmlEscape(r.url)}"/>`,
      `    <updated>${r.date}T00:00:00Z</updated>`,
      `    <summary>${xmlEscape(summary)}</summary>`,
      ...(backers ? ['    <category term="accelerator-backed"/>'] : []),
      ...r.sectors.slice(0, 5).map((t) => `    <category term="${xmlEscape(t)}"/>`),
      '  </entry>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    '  <title>European startup funding rounds</title>',
    '  <subtitle>Who just raised, how much and from whom. Data: Tech.eu Funding Explorer, CC BY 4.0</subtitle>',
    `  <id>${FEED_URL}</id>`,
    `  <link rel="self" href="${FEED_URL}"/>`,
    `  <link href="${PAGE_URL}"/>`,
    `  <updated>${recent.length ? recent[0].date : since}T00:00:00Z</updated>`,
    '  <author><name>Startup Portfolios API</name></author>',
    ...entries,
    '</feed>',
    '',
  ].join('\n');
}

function writeLive(dataDir, input) {
  const read = (name, fallback) => { try { return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8')); } catch (_) { return fallback; } };
  const stats = input.growth ? null : read('stats.json', null); // between two builds
  if (stats && stats.growth) input = { ...input, growth: lately(stats.growth, stats.startups) };
  input = { launches: read('launches.json', []), projects: read('projects.json', []), grants: read('grants.json', []), raises: read('raises.json', []), filings: read('filings.json', []), raise: read('raise.json', null), movers: read('movers.json', null), ...input };
  const live = buildLive(input);
  if ((input.rounds || []).length) fs.writeFileSync(path.join(dataDir, 'funding.xml'), toFundingFeed(input.rounds, input));
  fs.writeFileSync(path.join(dataDir, 'live.json'), `${JSON.stringify(live, null, 1)}\n`);
  const places = buildPlaces(input);
  fs.writeFileSync(path.join(dataDir, 'live-places.json'), `{"days":${places.days},"items":[\n${places.items.map((x) => JSON.stringify(x)).join(',\n')}\n]}\n`);
  return live;
}

module.exports = { buildLive, buildPlaces, writeLive, toFundingFeed, euros, from, RISE };
