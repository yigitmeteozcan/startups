// Renders README.md from the generated dataset (data/meta.json + data/stats.json),
// so the headline counts and endpoint tables never drift from the data.

// Turkish programs without a list of their own: src/data/turkey-programs.json.
const BY_HAND = new Set(Object.keys(require('./sources/turkey-programs').TURKEY_PROGRAMS));

// Short display path for an endpoint URL (CDN or raw GitHub).
function shortPath(url) {
  return String(url).replace(/^.*?\/data\//, '');
}

function row(name, count, url) {
  return `| ${name} | ${count} | [\`${shortPath(url)}\`](${url}) |`;
}

function collectionTable(meta, coll, label, { sortFn } = {}) {
  let items = meta.collections[coll] || [];
  if (sortFn) items = [...items].sort(sortFn);
  const head = `| ${label} | Companies | API |\n|---|---|---|\n`;
  return head + items.map((i) => row(i.name, i.count, i.api)).join('\n');
}

function renderReadme(meta, stats) {
  const B = meta.raw || meta.cdn;
  const date = (stats.generatedAt || meta.generatedAt || '').slice(0, 10);
  const n = (x) => Number(x || 0).toLocaleString();

  const tSource = collectionTable(meta, 'by-source', 'Source');
  const tYear = collectionTable(meta, 'by-year', 'Year', {
    sortFn: (a, b) => Number(b.name) - Number(a.name),
  });
  const tIndustry = collectionTable(meta, 'by-industry', 'Industry');
  const tRegion = collectionTable(meta, 'by-region', 'Region');
  const tCountry = collectionTable(meta, 'by-country', 'Country');
  const tProgram = collectionTable(meta, 'by-program', 'Program');

  const sources = meta.sources || [];
  const sourceLine = sources.length
    ? sources
        .slice()
        .sort((a, b) => b.count - a.count)
        .map((s) => `[${s.label || s.name}](${s.site}) (${n(s.count)})`)
        .join(' · ')
    : '';
  const cYear = (meta.collections['by-year'] || []).length;
  const cIndustry = (meta.collections['by-industry'] || []).length;
  const cRegion = (meta.collections['by-region'] || []).length;
  const cCountry = (meta.collections['by-country'] || []).length;
  const freshness = sources.length
    ? '| Source | Companies | Status | Last live fetch |\n|---|---|---|---|\n' +
      sources
        .slice()
        .sort((a, b) => b.count - a.count)
        .map((s) => {
          const label = BY_HAND.has(s.name) ? '✍️ by hand, from news pages' : s.status === 'live' ? '✅ live' : s.status === 'failed' ? '❌ failed' : '⚠️ cached';
          const when = s.lastLiveFetch ? s.lastLiveFetch.slice(0, 10) : 'unknown';
          return `| [${s.label || s.name}](${s.site}) | ${n(s.count)} | ${label} | ${when} |`;
        })
        .join('\n')
    : '';
  const cProgram = (meta.collections['by-program'] || []).length;
  const pct = (x) => `${Number(x || 0).toFixed(1)}%`;
  const board = (stats.leaderboard || []).length
    ? '| Accelerator | Companies | Exits | Exit rate | Unicorns | Countries | Top country | Years | Founder profiles |\n' +
      '|---|--:|--:|--:|--:|--:|---|---|--:|\n' +
      stats.leaderboard
        .map((r) => {
          const site = (sources.find((s) => s.name === r.source) || {}).site;
          const name = site ? `[${r.label}](${site})` : r.label;
          const years = r.firstYear ? (r.firstYear === r.lastYear ? `${r.firstYear}` : `${r.firstYear}–${r.lastYear}`) : '—';
          return `| ${name} | ${n(r.companies)} | ${n(r.exits)} | ${pct(r.exitRate)} | ${n(r.unicorns)} | ${n(r.countries)} | ${r.topCountry || '—'} | ${years} | ${n(r.founderProfiles)} |`;
        })
        .join('\n')
    : '';

  const GH = 'https://github.com/yigitmeteozcan/startups';
  const E = meta.endpoints || {};
  const ALL = (E.all && E.all.api) || `${B}/all.json`;
  const ALL_CSV = (E.all && E.all.csv) || `${B}/all.csv`;
  const ALL_XLSX = (E.all && E.all.xlsx) || `${B}/all.xlsx`;
  const SITE = 'https://yigitmeteozcan.github.io/startups/';
  const nFunding = (E.funding && E.funding.count) || 0;
  const nEvents = (E.events && E.events.count) || 0;
  const nFunds = (E.funds && E.funds.count) || 0;
  const raise = E.raise || {};
  const nProjects = (E.projects && E.projects.count) || 0;
  const nLaunches = (E.launches && E.launches.count) || 0;
  const nGrants = (E.grants && E.grants.count) || 0;
  const nTurkey = (E.turkeyRounds && E.turkeyRounds.count) || 0;
  const nRaises = (E.raises && E.raises.count) || 0;
  const nFilings = (E.filings && E.filings.count) || 0;
  const nIndie = (E.indie && E.indie.count) || 0;
  const parks = E.technoparks || {};
  const nMovers = (E.movers && E.movers.count) || 0;
  const badge = (label, query, color) =>
    `<img alt="${label}" src="https://img.shields.io/badge/dynamic/json?url=${encodeURIComponent(`${B}/stats.json`)}&query=${encodeURIComponent(query)}&label=${encodeURIComponent(label)}&color=${color}">`;

  return `<h1 align="center">Startup Portfolios API</h1>

<p align="center">
  <b>The free, open API for ${n(stats.startups)} startups backed by the world's top accelerators and funds.</b><br>
  Y Combinator · Techstars · 500 Global · Antler · Plug and Play · Entrepreneur First · Alchemist · SOSV · a16z speedrun · SparkLabs · Founder Institute · İTÜ Çekirdek<br>
  Creative Destruction Lab · StartX · parallel18 · ERA · Seedcamp · Startmate · Startup Wise Guys · J-Startup · Iterative · Surge · Astana Hub · Platanus · Baobab Network · Start-Up Chile · Village Global · Founders Factory · Alibaba Entrepreneurs Fund · ZhenFund · MiraclePlus · EIC Accelerator · imec.istart · Barcelona &amp; Catalonia Startup Hub · US SBIR awards<br>
  Andreessen Horowitz · Index Ventures · Khosla Ventures · Kima Ventures · Northzone · Point Nine · SV Angel<br>
  Turkey: Workup · KWORKS · Lonca · PİLOT · QNBEYOND · Garanti BBVA Partners · Sabancı ARF · Endeavor ScaleUp · 212 · Simya VC and 25 more<br>
  JSON, CSV and Excel — with founder profiles (LinkedIn, X), industries, countries, coordinates and exits. New startups and rounds all through the day. No sign-up, no key.
</p>

<p align="center">
  <a href="${ALL}">${badge('startups', '$.startups', 'blue')}</a>
  <a href="${ALL}">${badge('founders', '$.founders', 'blueviolet')}</a>
  <a href="STATS.md">${badge('updated', '$.generatedAt', 'informational')}</a>
  <a href="${GH}/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/yigitmeteozcan/startups?style=flat&color=yellow"></a>
  <a href="${GH}/actions/workflows/test.yml"><img alt="Tests" src="${GH}/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-green"></a>
</p>

<p align="center">
  <a href="${SITE}"><b>🔎 Open the live explorer</b></a> ·
  <a href="${SITE}parks.html"><b>🏢 Technoparks</b></a> ·
  <a href="${SITE}today.html"><b>📬 What’s new for you</b></a> ·
  <a href="${SITE}thesis.html"><b>🎯 Match your thesis</b></a> ·
  <a href="${SITE}funding.html"><b>💶 Funding rounds</b></a> ·
  <a href="${SITE}alumni.html"><b>🕴️ Founder mafias</b></a> ·
  <a href="${SITE}jobs.html"><b>💼 Startup jobs in Turkey</b></a><br>
  <a href="#-quick-start">Quick start</a> ·
  <a href="#-apis">All endpoints</a> ·
  <a href="#-schema">Schema</a> ·
  <a href="#rest-api-server">REST server</a>
</p>

<p align="center">
  <a href="${SITE}"><img src="docs/screenshot.png" alt="The Startup Portfolios inbox: lists on the left, startups in the middle, the open startup with its signals, facts and founders on the right" width="860"></a>
</p>

> ⭐ **Find this useful? [Star the repo](${GH})** — it's how other founders, investors and researchers discover it.

## ✨ Why this exists

Accelerator portfolios are scattered across more than thirty websites, each with its own format, filters and gaps, and the databases that cover several of them usually ask for an account or a subscription. This project puts them into **one clean, consistent dataset**, looks for new startups all through the day and gives it all away: no sign-up, no key, every record as a file. So you can:

- **Build lead lists** — every YC, Techstars or Antler company in a country or industry, with founder names and LinkedIn profiles.
- **Research markets and investors** — which accelerators back which sectors, how cohorts have shifted year by year, who exited.
- **Ship apps and dashboards** — a free, stable JSON API with no key and no scraping on your side.
- **Train and evaluate models** — a labelled dataset of real companies with descriptions, industries and outcomes (companies in several portfolios are linked via \`alsoIn\`).

**Sources:** ${sourceLine || 'Techstars · Y Combinator · Antler'}

### 📥 Go through startups like an inbox

[The explorer](${SITE}) opens as an inbox: lists on the left, startups in the middle, the full profile on the right.

- **Fast.** Arrow keys or <kbd>J</kbd> <kbd>K</kbd> to move, <kbd>S</kbd> to save, <kbd>E</kbd> to pass. <kbd>Ctrl</kbd> <kbd>K</kbd> (or <kbd>⌘</kbd> <kbd>K</kbd>) finds any startup, investor or thesis from any page.
- **A page for every startup.** Signals, facts, founders, known rounds, similar startups and the investors with deals like it, on a link you can send: [Stripe](${SITE}startup.html?id=yc-stripe).
- **Analyst note.** One click writes it all up as text for an email, Notion or your CRM, with the questions the data can't answer. Fixed rules, no AI.
- **Take a list with you.** Tick the ones you want, or all of them, and pick your columns: one row per startup or per founder, as Excel, CSV or JSON, or copied into Sheets, a mail or a chat. Works on every list of the site.
- **Or as an online sheet.** One button turns up to 1,000 rows into a [table with its own link](${SITE}sheet.html): no account, room for your notes, and one more click into Google Sheets. The rows live in the link itself, nothing is stored.
- **Shortlists.** Saved startups stay on your device. Share them as a link, or [push them into your pipeline](#-push-startups-into-your-pipeline).

### 🎯 Match a fund thesis

Write what a fund backs in plain words and get [the startups that fit](${SITE}thesis.html), best first, with the reasons shown:

> *We back pre-seed and seed fintech and AI startups in Turkey and MENA. No crypto.*

- **It shows its work.** Each startup says what matches (✓), what is probable (≈) and what the data doesn't know (?). Exited, acquired and closed companies are left out.
- **Start from a real fund.** Pick one of ${nFunds ? n(nFunds) : 'thousands of'} investors and the filters fill in from the sectors, countries and stages it has backed in Europe since 2024.
- **Use it anywhere.** Every thesis is a link you can share, a CSV, a list in your [pipeline](#-push-startups-into-your-pipeline), \`--thesis="…"\` in [push.js](integrations/README.md) or \`?thesis=\` on the [REST server](#rest-api-server).
- **It stays with you.** Matching runs in your browser with [plain rules](docs/match.js), no AI service: what you type isn't sent anywhere.

<p align="center">
  <a href="${SITE}thesis.html"><img src="docs/screenshot-thesis.png" alt="Thesis match: a fund thesis written in plain words, the filters read from it, and the startups that fit with the reasons shown" width="760"></a>
</p>

Raising instead? [Investors](${SITE}investors.html) works the other way round: choose your sector, country and stage to see who already backs startups like yours.

${E.alumni ? `### 🕴️ Find founders by where they worked before

[Turkey's startup mafias](${SITE}alumni.html): ${n(E.alumni.turkey.count)} founders who left one of ${n(E.alumni.turkey.places)} Turkish companies, like [Peak](${SITE}alumni.html?from=peak), [Dream Games](${SITE}alumni.html?from=dream-games), [Akbank](${SITE}alumni.html?from=akbank) and [Getir](${SITE}alumni.html?from=getir). Each comes with the startup, its last known round and the proof: the news article that says so, or what founders write about themselves. The job has to come before the startup, and only proven ones are counted, so the real numbers are higher. The [family tree](${SITE}alumni.html?tree=Turkey) shows who came out of which company. The file holds founders from companies elsewhere too (${n(E.alumni.count)} in all, for example [Palantir](${SITE}alumni.html?from=palantir) and [Stripe](${SITE}alumni.html?from=stripe)). Data: [\`alumni.json\`](${E.alumni.api}).

` : ''}${raise.api ? `### 📡 See who may raise next

[Raise radar](${SITE}raise.html) ranks ${n(raise.tested.ranked)} European startups by the odds of a new round in the next ${raise.tested.months} months. A machine learning model (boosted trees) learned them from ${n(raise.tested.learnedFrom)} European rounds since the 1990s: the startup's own pace, the size and stage of the last round, how often other startups of its investors raised again, and how busy its sector and country are. Whoever raised in the last six months is left out, and startups before a Series A have a model of their own. We tested it on ${raise.tested.days} days in the past, using only what was known that day: **${Math.round(raise.tested.rate)}% of the top ${raise.tested.top} raised within ${raise.tested.months} months, against ${Math.round(raise.tested.usual)}% of all; within a year ${Math.round(raise.tested.rateYear)}%, against ${Math.round(raise.tested.usualYear)}%**; of the startups before a Series A, ${Math.round(raise.tested.rateEarly)}% against ${Math.round(raise.tested.usualEarly)}%. The first list of every month is [kept unchanged](${raise.log}), so anyone can check how it did. It is a guess from announced rounds, not investment advice. Data: [\`raise.json\`](${raise.api}).

` : ''}### 📈 Is this round normal?

[Type a deal](${SITE}trends.html): an amount, a stage, a sector, a country. You see where it stands among the European rounds of the last 12 months, with the middle round and the quarters around it, how sizes changed since 2019, and how many startups raise again after that stage. The page shows the same numbers from PitchBook, Carta and Antler next to ours, so you can judge them yourself. Below it: money in Europe per month, what each accelerator picks, where new startups come from and what became of every Y Combinator cohort. All of it is in [\`benchmarks.json\`](${(E.benchmarks && E.benchmarks.api) || `${B}/benchmarks.json`}) and [\`trends.json\`](${(E.trends && E.trends.api) || `${B}/trends.json`}).

<p align="center">
  <a href="${SITE}trends.html"><img src="docs/screenshot-trends.png" alt="Is this round normal? A €4M seed round among the seed rounds of the last 12 months in Europe, with the middle round and the quarters around it" width="760"></a>
</p>

### 🗺️ See them on a map

[Startups on the map](${SITE}?view=map): every startup at its city (or in the middle of its country when the city is unknown). [Turkey's technoparks on the map](${SITE}parks.html?view=map): every park with the companies inside, down to the streets of [OpenStreetMap](https://www.openstreetmap.org/copyright). Your filters stay on, and a click on a place lists who is there. For maps of your own: [\`geo.json\`](${(E.geo && E.geo.api) || `${B}/geo.json`}), and \`lat\` and \`lng\` of every park in [\`technoparks.json\`](${(E.technoparks && E.technoparks.api) || `${B}/technoparks.json`}).

<p align="center">
  <a href="${SITE}parks.html?view=map"><img src="docs/screenshot-map.png" alt="The map of Turkey's technoparks: a bubble for every city with the number of companies, and the parks beside it" width="760"></a>
</p>

${board ? `## 🏆 Accelerator scoreboard

How the portfolios compare, recomputed every day from the data (also as [\`leaderboard.json\`](${(E.leaderboard && E.leaderboard.api) || `${B}/leaderboard.json`})). Exits are what each accelerator or its directory says. Some list every one, many list none, so compare exit rates with care.

${board}

_Rates reflect what each accelerator publishes: some list every startup they have worked with, others only the ones they invested in, and exits / unicorns are only as complete as each source marks them. Treat this as a starting point, not a ranking._

` : ''}## ℹ️ Metadata

> Last updated: **${date}**

- **${n(stats.startups)}** startups across **${sources.length}** portfolio sources, in ${n(stats.total)} records: a startup that went through two accelerators has one for each, linked by \`sameAs\`
- **${cProgram}** accelerator programs / cohorts
- **${cIndustry}** industry verticals
- **${cCountry}** countries · **${cRegion}** world regions, across **${cYear}** cohort years
- 🦄 **${stats.unique.unicorns}** unicorns · 💰 **${n(stats.unique.exits)}** exits · 🌱 **${stats.bCorps}** B Corps · 👤 **${n(stats.founders)}** founder profiles${stats.delisted ? `\n- 📦 **${n(stats.delisted)}** companies no longer listed by their source are kept (\`listed: false\`) — nothing is ever deleted` : ''}

${freshness ? `### Source freshness\n\n${freshness}\n\n_"cached" means the last live fetch failed or looked broken, so the previously committed records were kept rather than dropped._` : ''}

## 🚀 Quick start

Every endpoint is a plain HTTPS GET that returns JSON — no key, no sign-up, CORS enabled, so it works from a backend, a script, a notebook or straight from a web page.

\`\`\`bash
# just Y Combinator
curl ${B}/by-source/yc.json

# just the unicorns
curl ${B}/unicorns.json

# everything (${n(stats.total)} records)
curl ${ALL}
\`\`\`

\`\`\`python
import requests
yc = requests.get("${B}/by-source/yc.json").json()
print(len(yc), "YC companies")
\`\`\`

\`\`\`javascript
// works in the browser too (CORS)
const yc = await fetch("${B}/by-source/yc.json").then((r) => r.json());
\`\`\`

> The JSON files come straight from GitHub and can be read from a browser (CORS). The same paths also work on jsDelivr (\`${meta.cdn}/…\`), but it turns some requests away because this repository is over its size limit, so use it as the second choice. For an app, take the file for one source or slice and keep a copy: GitHub slows down an address that asks very often, and most files change a few times a day at most.


### Recipes

\`\`\`python
import requests

base = "${B}"

# Fintech unicorns
unicorns = requests.get(f"{base}/unicorns.json").json()
fintech = [c for c in unicorns if "Fintech" in c["tags"]]

# Every company from a single program
boulder = requests.get(f"{base}/by-program/techstars-boulder-accelerator.json").json()

# Founders with LinkedIn profiles, e.g. for outreach
companies = requests.get("${ALL}").json()
founders = [(c["name"], f["name"], f["linkedin"]) for c in companies for f in c["founders"] if f["linkedin"]]

# Every startup in one country
germany = requests.get(f"{base}/by-country/germany.json").json()

# Discover every endpoint and its count
meta = requests.get(f"{base}/meta.json").json()
print(meta["collections"]["by-industry"][:3])
\`\`\`

${nFunding ? `## 💶 Funding rounds

**${n(nFunding)} European funding rounds since 2024**, refreshed several times a day from the [Tech.eu Funding Explorer](https://funding.tech.eu/) (CC BY 4.0). Rounds of companies in this dataset are linked to them, so you can go from *who just raised* to *who founded it and which accelerator backed it*.

- **Browse** them on the [funding page](${SITE}funding.html): search by investor, filter by country, sector, stage and size, and export what you need. *Make a post* turns a country or sector into a [picture and a text](${SITE}funding.html?recap=year) for LinkedIn.
- **Get them in Slack or a feed reader:** subscribe to [\`funding.xml\`](${E.funding.atom}) (in Slack with the RSS app: \`/feed subscribe ${E.funding.atom}\`).
- **Per investor:** the [investor pages](${SITE}investors.html) ([\`investors.json\`](${(E.investors && E.investors.api) || `${B}/investors.json`})) show what an investor backs now, its usual round size, co-investors, all its rounds in Europe since the 1990s, its best funded startups and its exits. Only complete records are shown: ten rounds or more, and a home city and website from Wikidata (CC0) or confirmed by the investor's own site. Everybody else with three or more rounds is in [\`funds.json\`](${(E.funds && E.funds.api) || `${B}/funds.json`}).
- **Before 2024:** [\`rounds-past.json\`](${B}/rounds-past.json) has the European rounds from the 1990s to 2023 and [\`europe-exits.json\`](${B}/europe-exits.json) who was bought or went public (Tech.eu, CC BY 4.0).
- **Only what concerns you:** follow a thesis, investors or saved startups on [What’s new](${SITE}today.html) and see what came in since your last visit. No account; the list stays in your browser.
- **As a weekly summary:** [What’s new](${SITE}today.html?post=1) has this week as a text ready to post: the biggest rounds, new startups and deadlines.
- **Per company:** \`rounds\` in the JSON lists every known round, newest first.
- **Coverage:** Europe, including Türkiye and the UK. Elsewhere \`rounds\` has what headlines and SEC filings tell; an empty list does not mean a company never raised.
${nTurkey ? `- **Turkey:** [${n(nTurkey)} rounds of Turkish startups](${SITE}funding.html?in=turkey) since 2008, with what each company does and its website ([\`turkey-rounds.json\`](${E.turkeyRounds.api}), [CSV](${E.turkeyRounds.csv}))${E.turkeyExits ? `, and [${n(E.turkeyExits.count)} Turkish companies that were bought](${SITE}funding.html?in=turkey&only=exits) ([\`turkey-exits.json\`](${E.turkeyExits.api}))` : ''}.
` : ''}${nRaises ? `- **More sources in one list:** [${n(nRaises)} rounds](${SITE}funding.html?in=world) outside Tech.eu since 2024 ([\`raises.json\`](${E.raises.api})). Most are in the US and the rest of the world, read from the news startups list on their pages at Y Combinator, their own announcements, Hacker News, TechNode (China), LatamList (Latin America) and Wamda (Middle East): only what a headline says plainly, with a link to the story. Small European rounds come from the [Barcelona & Catalonia Startup Hub](https://startupshub.catalonia.com/), which gives the month (\`month: true\`).
` : ''}${nFilings ? `- **US rounds from the SEC:** [${n(nFilings)} rounds](${SITE}funding.html?in=world&only=sec) US companies reported to the SEC on a Form D since October 2025 ([\`filings.json\`](${E.filings.api})): how much was sold, of how much, since when and to how many investors. Funds, listed companies and amendments are left out. Many of these rounds are never announced.
- **Live:** [every new round in the world](${SITE}funding.html), newest first; the page looks for new ones by itself.
` : ''}${nGrants ? `- **In the US:** [${n(nGrants)} grants to startups](${SITE}funding.html?in=us) from the National Science Foundation and the National Institutes of Health since 2024 ([\`grants.json\`](${E.grants.api})): who won, for building what, where and how much. The grant takes no shares.
` : ''}
\`\`\`python
rounds = requests.get("${E.funding.api}").json()

# Accelerator-backed companies that raised €5M or more this year
big = [r for r in rounds if r.get("portfolio") and (r["amountEur"] or 0) >= 5e6 and r["date"] >= "2026-01-01"]
\`\`\`

` : ''}${nMovers ? `## 🚀 Movers

<p align="center">
  <a href="${SITE}movers.html"><img src="docs/screenshot-movers.png" alt="Movers: startups that grow fast and are not famous yet, each with what grew and how unusual that is for its size" width="760"></a>
</p>

- [Movers](${SITE}movers.html) ([\`movers.json\`](${E.movers.api})): who is growing fast and not famous yet. Team growth, new jobs, GitHub stars, npm downloads, Hugging Face models and Hacker News, each measured against startups of the same size, so that ten new people at a team of ten count for more than a thousand stars at a famous project. Unicorns, big teams and well-known repositories are left out of the first list. Counted again several times a day.
${E.milestones ? `- **Medicine:** the board also shows who was just cleared by the FDA or registered a clinical study. All ${n(E.milestones.count)} since 2024 are in [\`milestones.json\`](${E.milestones.api}) and on the startups themselves.
` : ''}${E.euProjects ? `- **EU money:** ${n(E.euProjects.startups)} of these startups take part in ${n(E.euProjects.count)} EU research projects, each with its share of the money and the official page ([\`eu-projects.json\`](${E.euProjects.api}), from CORDIS).
` : ''}

` : ''}${nProjects ? `## 🌱 Early projects: hackathon winners and new launches

[${n(nProjects)} projects](${SITE}projects.html) whose teams say on GitHub that they won, placed or were finalists at a hackathon in the last months. The ones still being built weeks after the event come first, because most hackathon projects stop on Sunday evening.${nLaunches ? ` A second list has [${n(nLaunches)} products shown on Hacker News](${SITE}projects.html?list=launches) that sound like a company: customers, prices, a team, a waitlist.` : ''}${nIndie ? ` A third has [${n(nIndie)} independent AI startups](${SITE}projects.html?list=indie) that founders added to an open list themselves, the newest first.` : ''}

<p align="center">
  <a href="${SITE}projects.html"><img src="docs/screenshot-early.png" alt="Early projects: hackathon winners with what the team says it won, whether it is still being built, its website and its topics" width="760"></a>
</p>

- It is the **makers' own claim**, shown as one, and these are projects, not companies yet.
- Found several times a day with the official searches of GitHub and [Hacker News](https://hn.algolia.com/api). No contact details or usernames are collected, and a repository that is deleted or made private leaves the list.
- For AI assistants, the best of both lists as [one short text file](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/leads.md).
- Did you run a hackathon? [Send the list of finalists](${GH}/issues/new?template=add-project.yml). The same form takes a project off the list.

` : ''}${parks.count ? `## 🏢 Turkish technopark directory

**The open directory of companies in Turkey's technoparks** (teknopark, teknokent): [${n(parks.turkey.count)} companies in ${parks.turkey.parks} parks](${SITE}parks.html), from the lists the parks publish. In Turkey: ODTÜ, Bilkent CYBERPARK, İTÜ ARI, Yıldız, Bilişim Vadisi (four campuses, one of them in Baku), Teknopark İstanbul, Teknopark İzmir, GOSB, Erciyes, Ankara, Entertech, Hacettepe, Antalya, Ulutek, Mersin and dozens more, from Aksaray to Zaim. Missing are the parks that publish no list or don't allow it to be read. A company its park's list lacks is added when another open source gives it an address there (the [GLEIF](https://www.gleif.org) register and [OpenAlex](https://openalex.org) papers, both CC0, CORDIS or its own website); \`foundAt\` says which. The file also keeps three research parks in the US and one in Baku (\`parks[].country\`), which the page leaves out. Name, park, sector and website; what the company does, its LinkedIn and X pages and the year it was founded where its own site says so; team size where the park gives it; rounds since 2024, and research projects paid by the EU ([CORDIS](https://cordis.europa.eu), © European Union, CC BY 4.0, matched by registered name); European patents ([linked open EP data](https://data.epo.org/linked-data), European Patent Office, CC BY 4.0, matched by hand). The young ones and those in a park's incubator come first.

**A list of its own.** A technopark rents offices, in Turkey with a tax break for R&D, and picks nobody, so these companies are never mixed with the startups above or counted among them. Company facts only: no people and no phone numbers, and the only e-mail address is a general one (info@) that the company links on its own site. Where a park gives no website, we look for it, and take one only if the page shows the registered company name (\`websiteFrom: "search"\`). A line written by hand from another page carries that page (\`source\`). Universities, associations and other tenants that are no companies are marked (\`kind\`), innovation sites of large firms too (\`corporate\`). Data: [\`technoparks.json\`](${parks.api}).

` : ''}## 🧭 Scouting Engine: find them with your own AI

The dataset has the startups that are already in a portfolio. To find the ones that are not, open the [Scouting Engine](${SITE}scout.html) (the Lite version, one open text file), write a fund's name or who you want to find, and press a button: your own ChatGPT or Claude opens with the message filled in, for **startups and for founders**.

<p align="center">
  <a href="${SITE}scout.html"><img src="docs/screenshot-scout.png" alt="Scouting Engine: a box for who you want to find, with buttons that open ChatGPT or Claude, how it works, and a button to ask your own AI what the file does" width="760"></a>
</p>

- The work is done by [\`SCOUT.md\`](docs/scout.md), a plain text manual your AI follows: what counts as a lead, where to look in each region and sector, how to check a claim, and when to say no.
- Nothing is sent until you press send, and the file never sends a message for you.
- Don't trust it? The page has a second button that asks your AI to explain the file without following it.

${nEvents ? `## 🏁 Demo days, startup events and deadlines

The next [demo days, startup events and deadlines](${SITE}events.html) by date: Y Combinator, Techstars and a16z speedrun demo days, Web Summit, 4YFN, VivaTech, Take Off İstanbul and others, each looked up on the organiser's own page, next to open funding calls and hackathons. Each comes with a draft for your Google, Outlook or Apple calendar, or [all of them at once](${SITE}events.html). The rest comes from [Hack Club Hackathons](https://hackathons.hackclub.com/) (for high school students), the [EU Funding & Tenders Portal](https://ec.europa.eu/info/funding-tenders/opportunities/portal/), the open [conference list](https://github.com/tech-conferences/conference-data) (MIT) and [the community](community/README.md). [Add yours](${GH}/issues/new?template=add-event.yml).

` : ''}## 🔌 Push startups into your pipeline

Send any filtered list to **Google Sheets, Airtable, Notion or monday.com**, with a *Pipeline stage* column ready to work from.

- **No setup:** filter the [explorer](${SITE}), click **Add to pipeline** and pick your tool.
- **A Google Sheet that fills itself every day:** paste in the [Sheets script](integrations/google-sheets.gs), or just this formula for the newest companies:

  \`\`\`
  =IMPORTDATA("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/new.csv")
  \`\`\`

- **Straight into Airtable, Notion or monday.com**, once or on a schedule, without duplicates:

  \`\`\`bash
  AIRTABLE_TOKEN=YOUR_TOKEN node push.js --to=airtable --base=YOUR_BASE_ID --country=Turkey --industry=Fintech
  \`\`\`

[Setup guide for every tool →](integrations/README.md)

## 🤖 Ask your AI assistant

Let Claude, Cursor or VS Code search the dataset for you. Free, no key. [**Connect Claude**](${SITE}connect.html) shows how for each app; for the Claude desktop app it is one file to open.

\`\`\`bash
claude mcp add startups -- npx -y https://yigitmeteozcan.github.io/startups/mcp.tgz
\`\`\`

Then ask in your own words:

> *Which startups fit a pre-seed fintech fund for Turkey and MENA? Leave out crypto.*
>
> *Who leads seed rounds in German climate tech, and what did they back lately?*
>
> *Write me a one-page brief on Stripe's closest competitors in Y Combinator.*

[Claude Desktop, Cursor and VS Code →](${SITE}connect.html) · [the MCP server, and how to host it](integrations/README.md#ai-assistants)

**Or have it read to you.** [Every morning](${SITE}today.html?morning=all) writes the request for a scheduled task: pick a field and a time, and your own ChatGPT or Claude opens with it filled in. Each day it reads one short page ([the AI one](${SITE}brief/ai.md), for example) and tells you what is new.

## 💻 APIs

The base URL for every endpoint is:

\`\`\`
${B}/
\`\`\`

### 🏢 Companies

| Description | API |
|---|---|
| All companies | [\`all.json\`](${ALL}) |
| All companies (CSV) | [\`all.csv\`](${ALL_CSV}) |
| All companies (Excel, refreshed weekly) | [\`all.xlsx\`](${ALL_XLSX}) |
| Unicorns (valued $1B+) | [\`unicorns.json\`](${B}/unicorns.json) |
| Exited companies | [\`exits.json\`](${B}/exits.json) |
| Certified B Corps | [\`b-corps.json\`](${B}/b-corps.json) |
| Current accelerator session | [\`current.json\`](${B}/current.json) |
| YC companies hiring right now (links to their open roles) | [\`hiring.json\`](${B}/hiring.json) · [CSV](${meta.cdn}/hiring.csv) |
| New — companies that just joined an accelerator and were first listed in the last 30 days, newest first | [\`new.json\`](${B}/new.json) · [CSV](${meta.cdn}/new.csv) · [RSS / Atom feed](${meta.cdn}/new.xml) |
${nFunding ? `| Funding rounds since 2024 (Europe), with the accelerators behind them | [\`funding.json\`](${E.funding.api}) · [CSV](${E.funding.csv}) · [RSS / Atom feed](${E.funding.atom}) |\n` : ''}${nGrants ? `| US startups that won an SBIR or STTR grant since 2024 (National Science Foundation, National Institutes of Health) | [\`grants.json\`](${E.grants.api}) |\n` : ''}${nEvents ? `| Hackathons, competitions and funding calls (the CSV has upcoming ones only) | [\`events.json\`](${E.events.api}) · [CSV](${E.events.csv}) |\n` : ''}${nProjects ? `| Early projects: hackathon winners and finalists on GitHub, best signs first | [\`projects.json\`](${E.projects.api}) |\n` : ''}${nLaunches ? `| Hacker News launches that sound like a company, best signs first | [\`launches.json\`](${E.launches.api}) |\n` : ''}${nIndie ? `| Independent AI startups from an open list, newest first | [\`indie.json\`](${E.indie.api}) |\n` : ''}${raise.api ? `| Who may raise next in Europe, an estimate with its test on the past | [\`raise.json\`](${raise.api}) · [monthly lists](${raise.log}) |\n` : ''}| What is new, one short Markdown page per field, for your AI to read | [\`brief/all.md\`](${SITE}brief/all.md) · [\`llms.txt\`](${SITE}llms.txt) |
${nMovers ? `| Startups on the move: GitHub stars, npm downloads, Hugging Face, Hacker News, started hiring, medicine | [\`movers.json\`](${E.movers.api}) |\n` : ''}${E.milestones ? `| FDA clearances and clinical studies of these startups since 2024 | [\`milestones.json\`](${E.milestones.api}) |\n` : ''}${E.euProjects ? `| EU projects these startups take part in since 2014, with the money each one gets (CORDIS) | [\`eu-projects.json\`](${E.euProjects.api}) |\n` : ''}${E.game ? `| Five old startups a day and what became of them | [\`game.json\`](${E.game.api}) |\n` : ''}${nFunds ? `| Investors with three or more European rounds since 2024: sectors, countries, stages, co-investors | [\`funds.json\`](${E.funds.api}) |\n` : ''}${E.alumni ? `| Founders who worked at companies like Palantir, Stripe or Google, with the words it was read from | [\`alumni.json\`](${E.alumni.api}) |\n` : ''}${E.jobs ? `| Open jobs at YC companies: title, place, salary, link | [\`jobs.json\`](${E.jobs.api}) |\n` : ''}${E.news ? `| Press coverage of YC companies, newest first | [\`news.json\`](${E.news.api}) |\n` : ''}| Everything new in the last 30 days in one list: startups, rounds, press, calls, each with the time it was added, and the big names its founders left (\`left\`) | [\`feed.json\`](${(E.feed && E.feed.api) || `${B}/feed.json`}) |
${E.turkeyJobs ? `| Open jobs at startups and technopark companies in Turkey, read on their own careers pages | [\`turkey-jobs.json\`](${E.turkeyJobs.api}) |\n` : ''}${parks.count ? `| Companies in technoparks in Turkey and the US | [\`technoparks.json\`](${parks.api}) |\n` : ''}| Digest of the last 7 and 30 days, with a text ready to post | [\`weekly.json\`](${(E.weekly && E.weekly.api) || `${B}/weekly.json`}) |
| What changed in the last 7 days, as shown in the live bar | [\`live.json\`](${(E.live && E.live.api) || `${B}/live.json`}) |
| Founder directory — every founder profile with company, role and links | [\`founders.json\`](${(E.founders && E.founders.api) || `${B}/founders.json`}) |
| Accelerator scoreboard (exits, unicorns, countries per accelerator) | [\`leaderboard.json\`](${(E.leaderboard && E.leaderboard.api) || `${B}/leaderboard.json`}) |
| Benchmarks: European round sizes by stage, sector and country, the middle round per year, how many startups raise again | [\`benchmarks.json\`](${(E.benchmarks && E.benchmarks.api) || `${B}/benchmarks.json`}) |
| Trend numbers: sectors and countries per cohort, Y Combinator outcomes, European rounds per month and stage | [\`trends.json\`](${(E.trends && E.trends.api) || `${B}/trends.json`}) |
| Small search index: id, name, accelerator, country, year, themes and one line for every startup | [\`search.json\`](${(E.search && E.search.api) || `${B}/search.json`}) |
| Aggregate stats | [\`stats.json\`](${B}/stats.json) |
| Map points — companies grouped by city / country with coordinates | [\`geo.json\`](${B}/geo.json) |
| **Catalog of every endpoint** | [\`meta.json\`](${B}/meta.json) |

### 🏛️ By source

<details open>
<summary>${sources.length} portfolio sources — <a href="${B}/by-source/index.json">index.json</a></summary>

${tSource}

</details>

### 🎓 By year

<details>
<summary>${cYear} cohort years — <a href="${B}/by-year/index.json">index.json</a></summary>

${tYear}

</details>

### 🏭 By industry

<details>
<summary>${cIndustry} industry verticals — <a href="${B}/by-industry/index.json">index.json</a></summary>

${tIndustry}

</details>

### 🌍 By region

<details>
<summary>${cRegion} world regions — <a href="${B}/by-region/index.json">index.json</a></summary>

${tRegion}

</details>

### 🗺️ By country

<details>
<summary>${cCountry} countries — <a href="${B}/by-country/index.json">index.json</a></summary>

${tCountry}

</details>

### 🏷️ By program

<details>
<summary>${cProgram} accelerator programs — <a href="${B}/by-program/index.json">index.json</a></summary>

${tProgram}

</details>

> Tip: pull [\`meta.json\`](${B}/meta.json) once to discover every available URL and count programmatically.

## 📀 Schema

Each company is an object with the following fields:

| Field | Type | Description |
|---|---|---|
| \`id\` | string | Stable unique id, e.g. \`yc-airbnb\` |
| \`source\` | string | Portfolio source (\`techstars\`, \`yc\`, \`antler\`, \`500\`, \`ef\`, \`alchemist\`, \`plugandplay\`, \`sosv\`, \`speedrun\`, \`itucekirdek\`, \`sparklabs\`, \`founderinstitute\`, \`cdl\`, \`startx\`, \`parallel18\`, \`era\`, \`seedcamp\`, \`startmate\`, \`startupwiseguys\`, \`jstartup\`, \`iterative\`, \`surge\`, \`astanahub\`, \`platanus\`, \`baobab\`, \`startupchile\`, \`villageglobal\`, \`foundersfactory\`, \`aef\`, \`zhenfund\`, \`miracleplus\`, \`imec\`, \`catalonia\`, \`sbir\`, \`kima\`, \`a16z\`, \`indexventures\`, \`northzone\`, \`svangel\`, \`pointnine\`, \`khosla\`, \`eic\`, \`workup\`, \`kworks\`, \`lonca\`, \`pilot\`, \`qnbeyond\`, \`turkeyprograms\`, \`vc212\`, \`turkeyraised\`) |
| \`name\` | string | Company name |
| \`description\` | string | Short description |
| \`website\` | string | Company website URL |
| \`logo\` | string | Logo image URL; empty when the source has none or its link has run out |
| \`location\` | string | \`City, State, Country\` |
| \`country\` | string | Normalized country name (e.g. \`USA\` → \`United States\`) |
| \`region\` | string | World region (e.g. Americas) |
| \`subregion\` | string | World subregion (e.g. North America) |
| \`tags\` | string[] | Industry verticals / tags |
| \`year\` | number | Year it joined its first program. For a16z speedrun, Entrepreneur First, SparkLabs and some SOSV startups: the year it was founded |
| \`program\` | string | Accelerator program name |
| \`programSlugs\` | string[] | Program slug(s) |
| \`founders\` | object[] | Founders: \`name\`, \`role\`, \`linkedin\`, and where available \`twitter\`, \`github\`, \`website\`, \`bio\`, \`avatar\`, \`active\` (\`false\` for former founders) (YC profiles are filled in from ycombinator.com; EF, 500, Alchemist, a16z speedrun, SparkLabs and Founder Institute from their portfolios) |
| \`sourceUrl\` | string | The company's page on its source portfolio (YC) |
| \`isExit\` | boolean | Has exited |
| \`isUnicorn\` | boolean | Valued $1B+ |
| \`isBCorp\` | boolean | Certified B Corp |
| \`isCurrentSession\` | boolean | In the current session |
| \`status\` | string | \`active\`, \`inactive\`, \`acquired\` or \`public\` (YC, Alchemist, 500, Founder Institute; only present where the source says) |
| \`teamSize\` | number | Team size (YC, a16z speedrun) |
| \`teamSizeRange\` | string | Team size band, e.g. \`11-50\` (SOSV, Alchemist) |
| \`totalRaised\` | number | Total funding raised in USD, as reported by the source (SOSV, Alchemist) |
| \`rounds\` | object[] | Known funding rounds, newest first: \`date\`, \`stage\`, \`amountEur\`, \`investors\`, \`url\` (European companies, from Tech.eu; from a headline also \`amountUsd\` and \`by\`, the site that told it; only present when known) |
| \`grants\` | object[] | EU grants it won in the EIC Accelerator or the SME Instrument before it, newest first: \`date\`, \`amountEur\`, \`program\`, \`project\`, \`url\` (from CORDIS) |
| \`milestones\` | object[] | On record with the authorities, newest first, up to 12: \`kind\` (\`fda\`, \`trial\`, \`grant\` since 2024, \`eu\` since 2014), \`date\`, \`title\`, \`step\`, \`url\`, for money \`amountUsd\` or \`amountEur\` (openFDA, ClinicalTrials.gov, NSF, NIH, CORDIS) |
| \`raiseSoon\` | object | European startups that may raise soon: \`months\` since the last round, \`chance\` of a new round within six months in percent, \`times\` the usual chance, \`phase\` of the last round (\`early\`, \`a\` or \`later\`). An estimate, see \`raise.json\` |
| \`isHiring\` | boolean | Hiring right now; open roles are at \`jobsUrl\`, or for YC at \`sourceUrl\` + \`/jobs\` |
| \`jobsUrl\`, \`openJobs\` | string, string[] | Its own careers page that names open jobs, read in the last 30 days, and up to six of the titles (only present when known) |
| \`stage\` | string | Stage as the source labels it: \`Early\` / \`Growth\` (YC); \`Pre-Seed\`, \`Seed\`, \`Series A\` … (500, SOSV, Alchemist) |
| \`topCompany\` | boolean | On YC's top companies list (only present when \`true\`) |
| \`firstSeen\` | string | Date the company first appeared in its source portfolio (tracked from November 2026 on). Accelerators also list old companies late, so this alone does not mean new |
| \`newSince\` | string | Same date, only present when the company also joined recently (its batch began within half a year, or its year is the current one). Use this for “new startups” |
| \`founded\` | number | Year the company was founded (YC, Alibaba Entrepreneurs Fund; from Wikidata where \`foundedVia\` says so) |
| \`wikidata\` | string | Its id in [Wikidata](https://www.wikidata.org/), e.g. \`Q7624104\`, to join this data with other open data |
| \`openRoles\` | number | Open jobs on its own careers page or its YC page; the jobs themselves are in \`jobs.json\` |
| \`latestNews\` | object | Newest press article: \`title\`, \`url\`, \`date\` (YC) |
| \`partner\` | string | Its YC group partner |
| \`acquirer\` | string | Who bought it, where the source says |
| \`acquiredYear\`, \`acquiredSource\` | number, string | When it was bought and the page that says so, for sales the portfolio doesn't mention |
| \`websiteStatus\` | string | What the last visit to its website found: \`ok\`, \`moved\` (leads to another company, see \`websiteMovedTo\`), \`parked\` (for sale, unused or taken over by somebody else), \`down\` (failed twice, days apart) or \`unknown\`; \`websiteCheckedAt\` is a day it was seen that way, at most four weeks before the last visit |
| \`contactEmail\` | string | General address (\`info@\`, \`hello@\` …) the company links on its own homepage. Never a person’s address |
| \`nameOriginal\` | string | The name in the portfolio, where \`name\` is another one: how the company writes itself in Latin letters, or the name it goes by today (\`Lready\` is Life360) |
| \`descriptionOriginal\` | string | What the source wrote, where the description is our translation or only its English half |
| \`foundersVia\` | string | Who named the founders, where no portfolio does: \`Wikidata\`, or \`news\`: the article behind the founder mafias ([\`mafias.json\`](src/data/mafias.json)). Not always all of them |
| \`stock\` | string | Where its shares trade, e.g. \`Nasdaq: DDOG\`; \`statusVia\` says who told us (\`Wikidata\`) where the portfolio doesn’t mention that the company went public |
| \`foundersFrom\` | string | Id of the startup’s other record that lists its founders; they are repeated here and counted once |
| \`websiteFrom\` | string | Id of the startup’s other record that lists its website; it is repeated here |
| \`websiteVia\` | string | Who told us the website, where no portfolio names one: \`Tech.eu\`, from the funding round of the company with the same name, country and work |
| \`tagsVia\` | string | \`description\`: the portfolio names no industry; ours was read from what the startup says about itself ([\`industries.json\`](src/data/industries.json)) |
| \`countryVia\` | string | \`website\`: no portfolio says the country, the startup's own website does (its postal address, registration or phone number); \`round\`: the report of its funding round does; \`grant\`: it won a US government grant that only goes to companies there; \`fda\`: its address on a device cleared by the FDA; \`news\`: an article about it; \`Wikidata\`; \`known\`: a well-known company, added by hand |
| \`oneLiner\` | string | What the company wrote in YC's one-line field, where that is cut off or only a few words and \`description\` comes from its longer text |
| \`notStartup\` | string | \`partner\`: a bank, law firm or investor that supports the accelerator and stands in the same list. \`fund\`: a venture fund among the investments. \`services\`: an agency, a consultancy or an accelerator that a directory lists with the startups, without a product of its own. \`test\`: a trial entry somebody left in the portfolio. None of them is counted as a startup |
| \`teamNotes\` | string[] | Lines a source listed as founders that aren’t people |
| \`social\` | object | \`linkedin\`, \`twitter\`, \`facebook\`, \`crunchbase\`, \`github\` URLs. \`post\`: a post about it (often its launch), \`person\`: a founder's profile, where the portfolio links to one of those instead of the company's page |
| \`alsoIn\` | string[] | Other portfolios the same company is in |
| \`sameAs\` | string[] | Ids of the other records of the same company. To count each startup once, keep the first record and skip the ids in its \`sameAs\` |
| \`listed\` | boolean | Only present (as \`false\`) when the company no longer appears in its source portfolio — it is kept, never deleted |
| \`formerNames\` | string[] | Previous names: renames seen in its source portfolio, plus former names YC lists (only present if renamed) |
| \`delistedAt\` | string | Date the company was first missing from its source portfolio (with \`listed: false\`) |
| \`extra\` | object | Selected raw source fields (\`city\`, \`state_province\`, \`country\`, \`investor\`) |

> **CSV note:** \`all.csv\` keeps its original 22 columns in the same order and appends \`id\`, \`location\`, \`founder_roles\`, \`founder_linkedins\`, \`investor\`, \`also_in\`, \`listed\`, \`delisted_at\`, \`former_names\`, \`founder_twitters\`, \`founder_githubs\`, \`founder_websites\`, \`source_url\`, \`status\`, \`team_size\`, \`is_hiring\`, \`stage\`, \`top_company\`, \`first_seen\`, \`team_size_range\`, \`total_raised\`, \`last_round_date\`, \`last_round_stage\` and \`last_round_eur\`. Cells that would start with \`=\`, \`+\`, \`-\` or \`@\` are prefixed with \`'\` so spreadsheet apps don't run them as formulas, and the longest descriptions are cut with \`…\` to keep the file under 20 MB; the JSON is never altered.

### Example

\`\`\`json
{
  "name": "DigitalOcean",
  "description": "Simple, scalable cloud computing solutions built for startups and small-to-midsize businesses.",
  "website": "https://digitalocean.com",
  "location": "New York City, New York, United States",
  "region": "Americas",
  "subregion": "North America",
  "tags": ["Cloudtech and DevOps"],
  "year": 2012,
  "program": "Techstars Boulder Accelerator",
  "isExit": true,
  "isUnicorn": true,
  "isBCorp": false,
  "isCurrentSession": false,
  "social": {
    "linkedin": "https://linkedin.com/company/digitalocean",
    "twitter": "https://twitter.com/digitalocean",
    "facebook": "https://facebook.com/DigitalOceanCloudHosting",
    "crunchbase": "https://crunchbase.com/organization/digitalocean"
  }
}
\`\`\`

## 📊 Stats

See **[STATS.md](STATS.md)** for charts — companies per year, top countries and cities, top programs, leading industries, and more. You can also [browse the raw files](data/) directly in the repo.

## 🔄 How it stays fresh

A scheduled job pulls each source — Techstars from its public search index, Y Combinator from its public company directory, 500 Global, Entrepreneur First, Alchemist, Plug and Play and SOSV from their public JSON endpoints, a16z speedrun, SparkLabs, Founder Institute and İTÜ Çekirdek from their public portfolio pages, Antler via a headless browser, eighteen more programs from Canada to China from their public lists (Astana Hub’s are kept by hand from its news articles, MiraclePlus’s from the alumni it names), seven funds and imec.istart from their portfolio pages (from Andreessen Horowitz and Index Ventures only facts, not their texts), the Barcelona & Catalonia Startup Hub, young US firms with an SBIR research award (the public award file, without any person’s contact details), the EU’s EIC Accelerator from CORDIS, and 33 Turkish programs and 212 VC from lists kept by hand (names, websites and the page that names them; the descriptions are ours) — merges them into one dataset, rebuilds every JSON/CSV/XLSX file, regenerates the stats and this README, and commits the result. Between those daily builds, a small job looks for new startups, funding rounds, hackathons and calls several times a day.

Guard rails keep a bad scrape from damaging the data:

- **Junk filter** — records without a name plus at least one real attribute are rejected.
- **Shrink guard** — if a source suddenly returns far fewer companies than are already committed (below 80%), the live result is treated as broken and the committed records are kept.
- **Fallback** — any source that fails keeps its previously committed records, and the table above shows it as "cached".
- **Nothing is deleted** — a company that disappears from its source portfolio stays in the dataset, flagged \`listed: false\` with the date it was first missed.
- **Alerting** — the job fails (and GitHub emails the owner) on the day a source goes 3+ days without a live fetch, then weekly while it stays that way.

## 🛠️ Run it yourself

\`\`\`bash
npm ci
npm run install:browsers  # Chromium, for the browser-based sources
npm run fetch:data        # fetch every source live and rebuild data/ + README
npm run fetch:live        # only the funding rounds, events and live bar (a few requests)
npm run fetch:new         # are there new startups? 13,000 of them checked in a few seconds
npm run rebuild           # re-render data/ from the committed all.json (no network)
npm test                  # run the test suite
\`\`\`

\`npm run build:data\` is an alias of \`fetch:data\`. Set \`TYPESENSE_API_KEY\` for the fast Techstars path; without it Techstars is scraped in a headless browser (which captures the public search key itself).

If a source is ever wiped by a bad upstream change, restore it from any earlier commit:

\`\`\`bash
npm run restore -- plugandplay <commit-sha>
\`\`\`

### REST API server

\`\`\`bash
npm start                 # http://localhost:3000
\`\`\`

Serves the full multi-source dataset from \`data/all.json\` (or from \`DATA_URL\`, e.g. the CDN, if set):

| Endpoint | Description |
|---|---|
| \`GET /portfolio\` | Companies, paginated (\`page\`, \`limit\` ≤ 500) and filterable: \`search\`, \`source\`, \`industry\`, \`tag\`, \`country\`, \`region\`, \`location\`, \`program\`, \`year\`, \`yearFrom\`, \`yearTo\`, \`unicorn\`, \`exit\`, \`bcorp\`, \`current\`, \`hasFounders\`, \`status\` (e.g. \`acquired,public\`), \`hiring\`, \`since\` (\`YYYY-MM-DD\`, first listed on/after), \`newSince\` (first listed on/after and just joined; what “new” means on the site), \`fundedSince\` (latest known round on/after), \`thesis\` (plain English, e.g. \`Seed-stage fintech in Turkey, no crypto\`: best fit first, each company with its \`thesisFit\`), \`unique=true\` (one record for a startup that is in several portfolios), \`sort\` (\`name-asc\`, \`name-desc\`, \`year-asc\`, \`year-desc\`) |
| \`GET /portfolio.csv\` / \`GET /portfolio.xlsx\` | Same filters, as a download |
| \`GET /portfolio/:idOrName\` | One company by id (\`yc-airbnb\`) or name |
| \`GET /facets\` | Every filter value with counts |
| \`GET /stats\`, \`GET /meta\`, \`GET /sources\`, \`GET /health\` | Stats, endpoint catalog, source freshness, health |
| \`DELETE /cache\`, \`POST /admin/rebuild\` | Admin only: \`Authorization: Bearer $ADMIN_TOKEN\` (or localhost when no token is set) |

\`npm run export -- [file.xlsx] [--source=yc] [--live]\` writes an Excel file of the dataset (\`--live\` re-scrapes Techstars first).

## 🤝 Contributing

Spotted a wrong or missing company? [Open a data issue](${GH}/issues/new?template=data-issue.md). Want another accelerator added? [Suggest it](${GH}/issues/new?template=add-accelerator.yml). Running a hackathon or competition? [Add it](${GH}/issues/new?template=add-event.yml). Code contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). If you use the data in research, GitHub's **"Cite this repository"** button gives you a ready-made citation.

## ⭐ Star history

<a href="https://star-history.com/#yigitmeteozcan/startups&Date"><img src="https://api.star-history.com/svg?repos=yigitmeteozcan/startups&type=Date" alt="Star history chart" width="600"></a>

## 🔍 How the data is kept right

- **Nobody can list themselves.** A startup is here because an accelerator, a fund, a public grant or a funding round names it, and the record says which.
- **Each startup once.** One that went through two accelerators has two records, linked by \`sameAs\`. Totals, trends and lists count it once. Records are linked by website, or by name when a founder, the text or the country and trade fit too, and a startup that took a new name keeps its old record and is not called new ([\`twins.json\`](src/data/twins.json) lists the ones we looked up).
- **Ids never change.** A startup keeps its \`id\` when it is renamed or a namesake joins, so what you saved keeps working.
- **Wrong at the source, right here.** Portfolio pages carry mistakes too, such as the text of another company. What we found is in [\`corrections.json\`](src/data/corrections.json), each with its reason; when the source repairs its page, the source counts again.
- **The name people know.** Some portfolios list a startup under an old name or the one on its papers. Where its own website says otherwise, that name is shown and the listed one stays in \`nameOriginal\` ([\`own-names.json\`](src/data/own-names.json)).
- **In English.** Texts a source has only in another language are translated ([\`translations.json\`](src/data/translations.json)); the original stays in \`descriptionOriginal\`.
- **Websites are visited.** \`websiteStatus\` says whether a site opens, moved or is for sale.
- **Names are not enough.** An FDA clearance, a study or a grant is linked only when name, field and country fit.
- **Found a mistake?** [Tell us](https://github.com/yigitmeteozcan/startups/issues/new?template=data-issue.md), or add a line to \`corrections.json\`.

## 📄 License

The code is [MIT](LICENSE)-licensed. The data is sourced from the public Techstars, Y Combinator, Antler, 500 Global, Entrepreneur First, Alchemist, Plug and Play, SOSV, a16z speedrun, SparkLabs, Founder Institute, İTÜ Çekirdek, Creative Destruction Lab, StartX, parallel18, ERA, Seedcamp, Startmate, Startup Wise Guys, J-Startup, Iterative, Surge, Astana Hub, Platanus, Baobab Network, Start-Up Chile, Village Global, Founders Factory, Alibaba Hong Kong Entrepreneurs Fund, ZhenFund, MiraclePlus, imec.istart, Andreessen Horowitz, Index Ventures, Khosla Ventures, Kima Ventures, Northzone, Point Nine, SV Angel and 212 portfolios, from news articles that name the cohorts of Turkish programs (kept by hand in [turkey-programs.json](src/data/turkey-programs.json), each with its article), from the [Barcelona & Catalonia Startup Hub](https://startupshub.catalonia.com/list-of-startups) (Government of Catalonia), from [SBIR.gov](https://www.sbir.gov/) (US government, public domain) and from the EIC Accelerator’s projects in [CORDIS](https://cordis.europa.eu/) (© European Union, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), names and descriptions shortened) and remains subject to each provider's terms — the MIT license covers the code, not their data. This project is not affiliated with or endorsed by any of them. Some missing countries, founding years, founders, stock exchanges and links are from [Wikidata](https://www.wikidata.org/) (CC0). US grants are from the [NSF Award Search](https://www.nsf.gov/awardsearch/) and [NIH RePORTER](https://reporter.nih.gov/), public data of the US government. FDA clearances are from [openFDA](https://open.fda.gov/) (CC0). Clinical studies are from [ClinicalTrials.gov](https://clinicaltrials.gov/), U.S. National Library of Medicine, read once a day; we match sponsors with startups by name, field and country, and keep the title, phase, status and link. Downloads are from the [npm registry](https://github.com/npm/registry/blob/main/docs/download-counts.md), trending models from [Hugging Face](https://huggingface.co/). Funding rounds are from the [Tech.eu Funding Explorer](https://funding.tech.eu/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)): if you reuse them, credit Tech.eu and link to it; we normalize country names and add the links to accelerators. Hackathons are from [Hack Club Hackathons](https://hackathons.hackclub.com/), conferences from [tech-conferences](https://github.com/tech-conferences/conference-data) (MIT), independent AI startups from [awesome-ai-startups](https://github.com/nowork-studio/awesome-ai-startups) (CC0), and funding calls from the [EU Funding & Tenders Portal](https://ec.europa.eu/info/funding-tenders/opportunities/portal/) (© European Union, reused with the source acknowledged, summaries shortened). City coordinates in \`geo.json\` come from [GeoNames](https://www.geonames.org/) (CC BY 4.0); where the technoparks stand comes from [Wikidata](https://www.wikidata.org/) (CC0); the maps use [Leaflet](https://leafletjs.com) (BSD-2-Clause), [Natural Earth](https://www.naturalearthdata.com/) shapes (public domain) and, close up, pictures of [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL); the explorer is set in [Geist](https://github.com/vercel/geist-font) (SIL OFL 1.1). To request a correction to a company or founder record, [open an issue](https://github.com/yigitmeteozcan/startups/issues/new?template=data-issue.md).
`;
}

module.exports = { renderReadme };
