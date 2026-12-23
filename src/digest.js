// data/weekly.json: what changed in the last 7 and 30 days, counted from the
// dataset, plus the same thing as a short text people can post or email.

const fs = require('fs');
const path = require('path');
const { lastDay } = require('./events');
const { investorKey, isGeneric } = require('./funds');
const { oneRoundEach } = require('./unique');
const { euros, from } = require('./live');

const PAGE = 'https://yigitmeteozcan.github.io/startups/today.html';
const day = (d) => new Date(d).toISOString().slice(0, 10);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (d) => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`;
// "16–22 Dec 2026", "28 Nov – 4 Dec 2026", "28 Dec 2026 – 3 Jan 2027"
function span(a, b) {
  if (a.slice(0, 7) === b.slice(0, 7)) return `${Number(a.slice(8))}–${short(b)} ${b.slice(0, 4)}`;
  return `${short(a)}${a.slice(0, 4) === b.slice(0, 4) ? '' : ` ${a.slice(0, 4)}`} – ${short(b)} ${b.slice(0, 4)}`;
}
const plural = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
function tally(values) {
  const m = new Map();
  for (const v of values) if (v) m.set(v, (m.get(v) || 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

function digest({ companies = [], rounds = [], events = [], days = 7, now = new Date() }) {
  const to = day(now);
  const start = day(now.getTime() - (days - 1) * 86400000);
  const inside = (d) => d >= start && d <= to;

  const fresh = companies.filter((c) => c.newSince && inside(c.newSince) && c.listed !== false).sort((a, b) => (a.newSince < b.newSince ? 1 : -1));
  const recent = oneRoundEach(rounds.filter((r) => inside(r.date)));
  const bySize = [...recent].filter((r) => r.amountEur).sort((a, b) => b.amountEur - a.amountEur);
  const row = (r) => ({ company: r.company, country: r.country, stage: r.stage, amountEur: r.amountEur, date: r.date, investors: r.investors.slice(0, 5), accelerators: r.accelerators || [], url: r.url });

  // One name per investor, however it was spelled.
  const names = new Map();
  const investors = tally(recent.flatMap((r) => [...new Set(r.investors.filter((n) => !isGeneric(n)).map((n) => {
    const k = investorKey(n);
    if (!names.has(k)) names.set(k, n);
    return k;
  }))])).filter(([, n]) => n > 1).slice(0, 10).map(([k, n]) => [names.get(k), n]);

  const soon = day(now.getTime() + 28 * 86400000);
  const deadlines = events
    .filter((e) => e.deadline && e.deadline >= to && e.deadline <= soon)
    .sort((a, b) => (lastDay(a) < lastDay(b) ? -1 : lastDay(a) > lastDay(b) ? 1 : a.name < b.name ? -1 : 1))
    .slice(0, 8)
    .map((e) => ({ name: e.name, deadline: e.deadline, url: e.url }));

  const out = {
    from: start,
    to,
    label: span(start, to),
    startups: {
      count: fresh.length,
      countries: tally(fresh.map((c) => c.country)).slice(0, 12),
      accelerators: tally(fresh.map((c) => c.source)),
      list: fresh.slice(0, 40).map((c) => ({ id: c.id, name: c.name, country: c.country || '', source: c.source, description: (c.description || '').slice(0, 160), firstSeen: c.firstSeen })),
    },
    rounds: {
      count: recent.length,
      raisedEur: recent.reduce((n, r) => n + (r.amountEur || 0), 0),
      undisclosed: recent.length - bySize.length,
      top: bySize.slice(0, 10).map(row),
      accelerated: recent.filter((r) => (r.accelerators || []).length).sort((a, b) => (b.amountEur || 0) - (a.amountEur || 0)).slice(0, 10).map(row),
      countries: tally(recent.map((r) => r.country)).slice(0, 10),
      investors,
    },
    deadlines,
  };
  out.post = toPost(out, days);
  return out;
}

function toPost(d, days) {
  const lines = [`${days === 7 ? 'This week' : 'The last 30 days'} in startups, ${d.label}`];
  if (d.rounds.count) {
    lines.push('', `${plural(d.rounds.count, 'funding round', 'funding rounds')} in Europe${d.rounds.raisedEur ? `, ${euros(d.rounds.raisedEur)} disclosed. The biggest:` : '.'}`);
    for (const r of d.rounds.top.slice(0, 5)) lines.push(`• ${r.company}${r.country ? ` (${r.country})` : ''}: ${euros(r.amountEur)}${r.stage ? `, ${r.stage}` : ''}`);
  }
  if (d.rounds.investors.length > 2) lines.push('', `Most active investors: ${d.rounds.investors.slice(0, 5).map(([n, k]) => `${n} (${k})`).join(', ')}`);
  if (d.startups.count) {
    const top = d.startups.countries.slice(0, 3).map(([c, n]) => `${n} from ${from(c)}`).join(', ');
    lines.push('', `${plural(d.startups.count, 'startup', 'startups')} new in accelerator portfolios${top ? `: ${top}` : ''}`);
  }
  if (d.deadlines.length) {
    lines.push('', 'Apply soon:');
    const brief = d.deadlines.filter((e) => e.name.length <= 60);
    for (const e of (brief.length ? brief : d.deadlines).slice(0, 3)) lines.push(`• ${e.name}: by ${short(e.deadline)}`);
  }
  lines.push('', `All of it, free and open: ${PAGE}`, 'Funding data: Tech.eu Funding Explorer (CC BY 4.0)');
  return lines.join('\n');
}

function writeDigest(dataDir, input) {
  const now = input.now || new Date();
  // No timestamp: an unchanged week is an unchanged file, so no empty commits.
  const out = { week: digest({ ...input, days: 7, now }), month: digest({ ...input, days: 30, now }) };
  fs.writeFileSync(path.join(dataDir, 'weekly.json'), `${JSON.stringify(out, null, 1)}\n`);
  return out;
}

module.exports = { digest, toPost, writeDigest, span };
