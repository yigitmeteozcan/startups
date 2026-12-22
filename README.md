<h1 align="center">Startup Portfolios API</h1>

<p align="center">
  <b>The free, open API for 23,400 startups funded by the world's top accelerators.</b><br>
  Y Combinator · Techstars · 500 Global · Antler · Plug and Play · Entrepreneur First · Alchemist · SOSV · a16z speedrun · SparkLabs · Founder Institute · İTÜ Çekirdek<br>
  JSON, CSV and Excel — with founder profiles (LinkedIn, X), industries, countries, coordinates and exits. Refreshed daily. No key, no rate limits.
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json"><img alt="companies" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2Fyigitmeteozcan%2Fstartups%40main%2Fdata%2Fstats.json&query=%24.total&label=companies&color=blue"></a>
  <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json"><img alt="founders" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2Fyigitmeteozcan%2Fstartups%40main%2Fdata%2Fstats.json&query=%24.founders&label=founders&color=blueviolet"></a>
  <a href="STATS.md"><img alt="updated" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2Fyigitmeteozcan%2Fstartups%40main%2Fdata%2Fstats.json&query=%24.generatedAt&label=updated&color=informational"></a>
  <a href="https://github.com/yigitmeteozcan/startups/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/yigitmeteozcan/startups?style=flat&color=yellow"></a>
  <a href="https://github.com/yigitmeteozcan/startups/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/yigitmeteozcan/startups/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-green"></a>
</p>

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/"><b>🔎 Open the live explorer</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/thesis.html"><b>🎯 Match your thesis</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/investors.html"><b>🏦 Investors</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/funding.html"><b>💶 Funding rounds</b></a><br>
  <a href="https://yigitmeteozcan.github.io/startups/events.html"><b>🏁 Hackathons &amp; calls</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/trends.html"><b>📈 Trends</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/week.html"><b>🗞️ This week</b></a><br>
  <a href="#-quick-start">Quick start</a> ·
  <a href="#-apis">All endpoints</a> ·
  <a href="#-schema">Schema</a> ·
  <a href="#rest-api-server">REST server</a>
</p>

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/"><img src="docs/screenshot.png" alt="The Startup Portfolios inbox: lists on the left, startups in the middle, the open startup with its signals, facts and founders on the right" width="860"></a>
</p>

> ⭐ **Find this useful? [Star the repo](https://github.com/yigitmeteozcan/startups)** — it's how other founders, investors and researchers discover it.

## ✨ Why this exists

Accelerator portfolios are scattered across a dozen different websites, each with its own format, filters and gaps. This project pulls them all into **one clean, consistent dataset** every day and serves it as static files on a CDN, so you can:

- **Build lead lists** — every YC, Techstars or Antler company in a country or industry, with founder names and LinkedIn profiles.
- **Research markets and investors** — which accelerators back which sectors, how cohorts have shifted year by year, who exited.
- **Ship apps and dashboards** — a free, stable JSON API with no key, no rate limits and no scraping on your side.
- **Train and evaluate models** — a labelled dataset of real companies with descriptions, industries and outcomes (companies in several portfolios are linked via `alsoIn`).

**Sources:** [Y Combinator](https://www.ycombinator.com/companies) (6,467) · [Plug and Play](https://www.plugandplaytechcenter.com/innovation-services/startups/our-startups) (5,668) · [Techstars](https://www.techstars.com/portfolio) (5,208) · [500 Global](https://500.co/portfolio) (2,244) · [Antler](https://www.antler.co/portfolio) (1,119) · [SOSV (HAX, IndieBio)](https://sosv.com/portfolio/) (793) · [Entrepreneur First](https://www.joinef.com/portfolio/) (546) · [Alchemist](https://www.alchemistaccelerator.com/portfolio) (515) · [a16z speedrun](https://speedrun.a16z.com/companies) (323) · [İTÜ Çekirdek](https://girisimler.itucekirdek.com/) (229) · [SparkLabs](https://www.sparklabs.co.kr/en/portfolio) (187) · [Founder Institute](https://fi.co/graduates) (101)

### 📥 Go through startups like an inbox

[The explorer](https://yigitmeteozcan.github.io/startups/) opens as an inbox: lists on the left, startups in the middle, the full profile on the right.

- **Fast.** Arrow keys or <kbd>J</kbd> <kbd>K</kbd> to move, <kbd>S</kbd> to save, <kbd>E</kbd> to pass. <kbd>Ctrl</kbd> <kbd>K</kbd> (or <kbd>⌘</kbd> <kbd>K</kbd>) finds any startup, investor or thesis from any page.
- **A page for every startup.** Signals, facts, founders, known rounds, similar startups and the investors with deals like it, on a link you can send: [Stripe](https://yigitmeteozcan.github.io/startups/startup.html?id=yc-stripe).
- **Analyst note.** One click writes it all up as text for an email, Notion or your CRM, with the questions the data can't answer. Fixed rules, no AI.
- **Shortlists.** Saved startups stay on your device. Share them as a link, or [push them into your pipeline](#-push-startups-into-your-pipeline).

### 🎯 Match a fund thesis

Write what a fund backs in plain words and get [the startups that fit](https://yigitmeteozcan.github.io/startups/thesis.html), best first, with the reasons shown:

> *We back pre-seed and seed fintech and AI startups in Turkey and MENA. No crypto.*

- **It shows its work.** Each startup says what matches (✓), what is probable (≈) and what the data doesn't know (?). Exited, acquired and closed companies are left out.
- **Start from a real fund.** Pick one of 2,502 investors and the filters fill in from the sectors, countries and stages it has backed in Europe since 2024.
- **Use it anywhere.** Every thesis is a link you can share, a CSV, a list in your [pipeline](#-push-startups-into-your-pipeline), `--thesis="…"` in [push.js](integrations/README.md) or `?thesis=` on the [REST server](#rest-api-server).
- **It stays with you.** Matching runs in your browser with [plain rules](docs/match.js), no AI service: what you type isn't sent anywhere.

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/thesis.html"><img src="docs/screenshot-thesis.png" alt="Thesis match: a fund thesis written in plain words, the filters read from it, and the startups that fit with the reasons shown" width="760"></a>
</p>

Raising instead? [Investors](https://yigitmeteozcan.github.io/startups/investors.html) works the other way round: choose your sector, country and stage to see who already backs startups like yours.

### 📈 See what's changing

[Trends](https://yigitmeteozcan.github.io/startups/trends.html) turns the dataset into charts you can filter and link to: which sectors each accelerator picks, where new startups come from, what became of every Y Combinator cohort, and how much is raised in Europe each month and at each stage. Every chart has its numbers as a table, and all of them are in [`trends.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/trends.json).

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/trends.html"><img src="docs/screenshot-trends.png" alt="Trends: headline numbers, and one small chart per sector showing its share of accelerator startups since 2012" width="760"></a>
</p>

### 🌍 See where they are

Switch the [explorer](https://yigitmeteozcan.github.io/startups/?view=globe) to **Globe** and spin the planet: every startup is placed at its city (or its country when the city is unknown), filters apply live, and clicking a point lists the companies there. The same data is available as [`geo.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/geo.json) for your own maps.

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/?view=globe"><img src="docs/screenshot-globe.png" alt="Globe view of the explorer: startups placed by city around the world" width="760"></a>
</p>

## 🏆 Accelerator scoreboard

How the portfolios compare, recomputed every day from the data (also as [`leaderboard.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/leaderboard.json)).

| Accelerator | Companies | Exits | Exit rate | Unicorns | Countries | Top country | Years | Founder profiles |
|---|--:|--:|--:|--:|--:|---|---|--:|
| [Y Combinator](https://www.ycombinator.com/companies) | 6,467 | 896 | 13.9% | 44 | 85 | United States | 2005–2027 | 12,152 |
| [Plug and Play](https://www.plugandplaytechcenter.com/innovation-services/startups/our-startups) | 5,668 | 544 | 9.6% | 46 | 76 | Japan | — | 0 |
| [Techstars](https://www.techstars.com/portfolio) | 5,208 | 657 | 12.6% | 27 | 83 | United States | 2007–2026 | 0 |
| [500 Global](https://500.co/portfolio) | 2,244 | 687 | 30.6% | 12 | 77 | United States | 2009–2026 | 5,242 |
| [Antler](https://www.antler.co/portfolio) | 1,119 | 0 | 0.0% | 1 | 25 | United States | 2018–2026 | 0 |
| [SOSV (HAX, IndieBio)](https://sosv.com/portfolio/) | 793 | 44 | 5.5% | 0 | 50 | United States | 1990–2026 | 1,632 |
| [Entrepreneur First](https://www.joinef.com/portfolio/) | 546 | 2 | 0.4% | 0 | 8 | United Kingdom | 2014–2026 | 1,049 |
| [Alchemist](https://www.alchemistaccelerator.com/portfolio) | 515 | 74 | 14.4% | 0 | 34 | United States | 2012–2026 | 1,089 |
| [a16z speedrun](https://speedrun.a16z.com/companies) | 323 | 0 | 0.0% | 0 | 12 | United States | 2018–2026 | 656 |
| [İTÜ Çekirdek](https://girisimler.itucekirdek.com/) | 229 | 0 | 0.0% | 0 | 1 | Turkey | — | 0 |
| [SparkLabs](https://www.sparklabs.co.kr/en/portfolio) | 187 | 31 | 16.6% | 0 | 6 | South Korea | 2000–2024 | 187 |
| [Founder Institute](https://fi.co/graduates) | 101 | 17 | 16.8% | 0 | 33 | United States | — | 119 |

_Rates reflect what each accelerator publishes: some list every startup they have worked with, others only the ones they invested in, and exits / unicorns are only as complete as each source marks them. Treat this as a starting point, not a ranking._

## ℹ️ Metadata

> Last updated: **2026-12-22**

- **23,400** companies across **12** portfolio sources
- **504** accelerator programs / cohorts
- **1103** industry verticals
- **120** countries · **104** world regions, across **31** cohort years
- 🦄 **130** unicorns · 💰 **2,952** exits · 🌱 **29** B Corps · 👤 **22,126** founder profiles
- 📦 **191** companies no longer listed by their source are kept (`listed: false`) — nothing is ever deleted

### Source freshness

| Source | Companies | Status | Last live fetch |
|---|---|---|---|
| [Y Combinator](https://www.ycombinator.com/companies) | 6,467 | ✅ live | 2026-12-22 |
| [Plug and Play](https://www.plugandplaytechcenter.com/innovation-services/startups/our-startups) | 5,668 | ⚠️ cached | 2026-12-22 |
| [Techstars](https://www.techstars.com/portfolio) | 5,208 | ✅ live | 2026-12-22 |
| [500 Global](https://500.co/portfolio) | 2,244 | ✅ live | 2026-12-22 |
| [Antler](https://www.antler.co/portfolio) | 1,119 | ✅ live | 2026-12-22 |
| [SOSV (HAX, IndieBio)](https://sosv.com/portfolio/) | 793 | ✅ live | 2026-12-22 |
| [Entrepreneur First](https://www.joinef.com/portfolio/) | 546 | ✅ live | 2026-12-22 |
| [Alchemist](https://www.alchemistaccelerator.com/portfolio) | 515 | ⚠️ cached | 2026-12-16 |
| [a16z speedrun](https://speedrun.a16z.com/companies) | 323 | ✅ live | 2026-12-22 |
| [İTÜ Çekirdek](https://girisimler.itucekirdek.com/) | 229 | ✅ live | 2026-12-22 |
| [SparkLabs](https://www.sparklabs.co.kr/en/portfolio) | 187 | ✅ live | 2026-12-22 |
| [Founder Institute](https://fi.co/graduates) | 101 | ✅ live | 2026-12-22 |

_"cached" means the last live fetch failed or looked broken, so the previously committed records were kept rather than dropped._

## 🚀 Quick start

Every endpoint is a plain HTTPS GET that returns JSON — no key, no sign-up, CORS enabled, so it works from a backend, a script, a notebook or straight from a web page.

```bash
# just Y Combinator
curl https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/yc.json

# just the unicorns
curl https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/unicorns.json

# everything (23,400 companies)
curl https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json
```

```python
import requests
yc = requests.get("https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/yc.json").json()
print(len(yc), "YC companies")
```

```javascript
// works in the browser too (CORS)
const yc = await fetch("https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/yc.json").then((r) => r.json());
```

> `all.json` is larger than jsDelivr's 20 MB per-file limit, so it is served from raw GitHub (no limit, also CORS-enabled). Every other file — including each source and each slice — is on the jsDelivr CDN. For production apps, prefer the per-source or per-slice files and cache them; the data changes once a day.


### Recipes

```python
import requests

base = "https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data"

# Fintech unicorns
unicorns = requests.get(f"{base}/unicorns.json").json()
fintech = [c for c in unicorns if "Fintech" in c["tags"]]

# Every company from a single program
boulder = requests.get(f"{base}/by-program/techstars-boulder-accelerator.json").json()

# Founders with LinkedIn profiles, e.g. for outreach
companies = requests.get("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json").json()
founders = [(c["name"], f["name"], f["linkedin"]) for c in companies for f in c["founders"] if f["linkedin"]]

# Every startup in one country
germany = requests.get(f"{base}/by-country/germany.json").json()

# Discover every endpoint and its count
meta = requests.get(f"{base}/meta.json").json()
print(meta["collections"]["by-industry"][:3])
```

## 💶 Funding rounds

**10,807 European funding rounds since 2024**, refreshed several times a day from the [Tech.eu Funding Explorer](https://funding.tech.eu/) (CC BY 4.0). Rounds of companies in this dataset are linked to them, so you can go from *who just raised* to *who founded it and which accelerator backed it*.

- **Browse** them on the [funding page](https://yigitmeteozcan.github.io/startups/funding.html): search by investor, filter by country, sector, stage and size, download the CSV.
- **Get them in Slack or a feed reader:** subscribe to [`funding.xml`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.xml) (in Slack with the RSS app: `/feed subscribe https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.xml`).
- **Per investor:** the [investor pages](https://yigitmeteozcan.github.io/startups/investors.html) ([`funds.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funds.json)) count sectors, countries, stages, usual round size and co-investors for everyone with three or more rounds.
- **As a weekly summary:** [This week](https://yigitmeteozcan.github.io/startups/week.html) has the biggest rounds, new startups and deadlines, with a text ready to post.
- **Per company:** `rounds` in the JSON lists every known round, newest first.
- **Coverage:** Europe, including Türkiye and the UK. Companies elsewhere have no `rounds`, which does not mean they never raised.

```python
rounds = requests.get("https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.json").json()

# Accelerator-backed companies that raised €5M or more this year
big = [r for r in rounds if r.get("portfolio") and (r["amountEur"] or 0) >= 5e6 and r["date"] >= "2026-01-01"]
```

## 🏁 Hackathons, competitions and funding calls

Upcoming [hackathons and funding calls](https://yigitmeteozcan.github.io/startups/events.html) that startups can apply to, sorted by deadline, with calendar reminders. They come from [Hack Club Hackathons](https://hackathons.hackclub.com/) (for high school students), the [EU Funding & Tenders Portal](https://ec.europa.eu/info/funding-tenders/opportunities/portal/) and [the community](community/README.md). [Add yours](https://github.com/yigitmeteozcan/startups/issues/new?template=add-event.yml).

## 🔌 Push startups into your pipeline

Send any filtered list to **Google Sheets, Airtable, Notion or monday.com**, with a *Pipeline stage* column ready to work from.

- **No setup:** filter the [explorer](https://yigitmeteozcan.github.io/startups/), click **Add to pipeline** and pick your tool.
- **A Google Sheet that fills itself every day:** paste in the [Sheets script](integrations/google-sheets.gs), or just this formula for the newest companies:

  ```
  =IMPORTDATA("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/new.csv")
  ```

- **Straight into Airtable, Notion or monday.com**, once or on a schedule, without duplicates:

  ```bash
  AIRTABLE_TOKEN=YOUR_TOKEN node push.js --to=airtable --base=YOUR_BASE_ID --country=Turkey --industry=Fintech
  ```

[Setup guide for every tool →](integrations/README.md)

## 💻 APIs

The base URL for every endpoint is:

```
https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/
```

### 🏢 Companies

| Description | API |
|---|---|
| All companies | [`all.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json) |
| All companies (CSV) | [`all.csv`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/all.csv) |
| All companies (Excel, refreshed weekly) | [`all.xlsx`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/all.xlsx) |
| Unicorns (valued $1B+) | [`unicorns.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/unicorns.json) |
| Exited companies | [`exits.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/exits.json) |
| Certified B Corps | [`b-corps.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/b-corps.json) |
| Current accelerator session | [`current.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/current.json) |
| YC companies hiring right now (links to their open roles) | [`hiring.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/hiring.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/hiring.csv) |
| New — companies added to a portfolio in the last 30 days, newest first | [`new.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/new.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/new.csv) · [RSS / Atom feed](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/new.xml) |
| Funding rounds since 2024 (Europe), with the accelerators behind them | [`funding.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.csv) · [RSS / Atom feed](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.xml) |
| Hackathons, competitions and funding calls (the CSV has upcoming ones only) | [`events.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/events.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/events.csv) |
| Investors with three or more European rounds since 2024: sectors, countries, stages, co-investors | [`funds.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funds.json) |
| Digest of the last 7 and 30 days, with a text ready to post | [`weekly.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/weekly.json) |
| What changed in the last 7 days, as shown in the live bar | [`live.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/live.json) |
| Founder directory — every founder profile with company, role and links | [`founders.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/founders.json) |
| Accelerator scoreboard (exits, unicorns, countries per accelerator) | [`leaderboard.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/leaderboard.json) |
| Trend numbers: sectors and countries per cohort, Y Combinator outcomes, European rounds per month and stage | [`trends.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/trends.json) |
| Small search index: id, name, accelerator, country, year, themes and one line for every startup | [`search.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/search.json) |
| Aggregate stats | [`stats.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/stats.json) |
| Map points — companies grouped by city / country with coordinates | [`geo.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/geo.json) |
| **Catalog of every endpoint** | [`meta.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/meta.json) |

### 🏛️ By source

<details open>
<summary>12 portfolio sources — <a href="https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/index.json">index.json</a></summary>

| Source | Companies | API |
|---|---|---|
| yc | 6467 | [`by-source/yc.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/yc.json) |
| plugandplay | 5668 | [`by-source/plugandplay.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/plugandplay.json) |
| techstars | 5208 | [`by-source/techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/techstars.json) |
| 500 | 2244 | [`by-source/500.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/500.json) |
| antler | 1119 | [`by-source/antler.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/antler.json) |
| sosv | 793 | [`by-source/sosv.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/sosv.json) |
| ef | 546 | [`by-source/ef.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/ef.json) |
| alchemist | 515 | [`by-source/alchemist.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/alchemist.json) |
| speedrun | 323 | [`by-source/speedrun.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/speedrun.json) |
| itucekirdek | 229 | [`by-source/itucekirdek.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/itucekirdek.json) |
| sparklabs | 187 | [`by-source/sparklabs.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/sparklabs.json) |
| founderinstitute | 101 | [`by-source/founderinstitute.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-source/founderinstitute.json) |

</details>

### 🎓 By year

<details>
<summary>31 cohort years — <a href="https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/index.json">index.json</a></summary>

| Year | Companies | API |
|---|---|---|
| 2027 | 37 | [`by-year/2027.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2027.json) |
| 2026 | 1258 | [`by-year/2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2026.json) |
| 2025 | 1431 | [`by-year/2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2025.json) |
| 2024 | 1858 | [`by-year/2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2024.json) |
| 2023 | 1791 | [`by-year/2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2023.json) |
| 2022 | 1698 | [`by-year/2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2022.json) |
| 2021 | 1522 | [`by-year/2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2021.json) |
| 2020 | 1219 | [`by-year/2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2020.json) |
| 2019 | 1149 | [`by-year/2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2019.json) |
| 2018 | 960 | [`by-year/2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2018.json) |
| 2017 | 890 | [`by-year/2017.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2017.json) |
| 2016 | 824 | [`by-year/2016.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2016.json) |
| 2015 | 755 | [`by-year/2015.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2015.json) |
| 2014 | 518 | [`by-year/2014.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2014.json) |
| 2013 | 375 | [`by-year/2013.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2013.json) |
| 2012 | 380 | [`by-year/2012.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2012.json) |
| 2011 | 265 | [`by-year/2011.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2011.json) |
| 2010 | 160 | [`by-year/2010.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2010.json) |
| 2009 | 65 | [`by-year/2009.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2009.json) |
| 2008 | 54 | [`by-year/2008.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2008.json) |
| 2007 | 47 | [`by-year/2007.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2007.json) |
| 2006 | 19 | [`by-year/2006.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2006.json) |
| 2005 | 9 | [`by-year/2005.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2005.json) |
| 2004 | 1 | [`by-year/2004.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2004.json) |
| 2002 | 1 | [`by-year/2002.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2002.json) |
| 2000 | 1 | [`by-year/2000.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/2000.json) |
| 1998 | 2 | [`by-year/1998.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/1998.json) |
| 1997 | 1 | [`by-year/1997.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/1997.json) |
| 1996 | 4 | [`by-year/1996.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/1996.json) |
| 1995 | 1 | [`by-year/1995.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/1995.json) |
| 1990 | 1 | [`by-year/1990.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-year/1990.json) |

</details>

### 🏭 By industry

<details>
<summary>1103 industry verticals — <a href="https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/index.json">index.json</a></summary>

| Industry | Companies | API |
|---|---|---|
| Fintech | 2968 | [`by-industry/fintech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fintech.json) |
| AI | 1991 | [`by-industry/ai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai.json) |
| SaaS | 1769 | [`by-industry/saas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saas.json) |
| Artificial intelligence and machine learning | 1685 | [`by-industry/artificial-intelligence-and-machine-learning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/artificial-intelligence-and-machine-learning.json) |
| Mobile | 1164 | [`by-industry/mobile.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mobile.json) |
| Consumer | 1139 | [`by-industry/consumer.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer.json) |
| Healthcare | 1024 | [`by-industry/healthcare.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthcare.json) |
| Infrastructure | 787 | [`by-industry/infrastructure.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/infrastructure.json) |
| Developer Tools | 763 | [`by-industry/developer-tools.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/developer-tools.json) |
| Industrials | 721 | [`by-industry/industrials.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrials.json) |
| Health & Longevity | 660 | [`by-industry/health-longevity.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/health-longevity.json) |
| Engineering, Product and Design | 641 | [`by-industry/engineering-product-and-design.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/engineering-product-and-design.json) |
| Insurtech | 557 | [`by-industry/insurtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/insurtech.json) |
| Climate tech | 540 | [`by-industry/climate-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/climate-tech.json) |
| Health | 537 | [`by-industry/health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/health.json) |
| Healthtech | 489 | [`by-industry/healthtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthtech.json) |
| Deeptech | 482 | [`by-industry/deeptech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/deeptech.json) |
| Energy | 474 | [`by-industry/energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/energy.json) |
| E-commerce | 473 | [`by-industry/e-commerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/e-commerce.json) |
| Brand & Retail | 439 | [`by-industry/brand-retail.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brand-retail.json) |
| Enterprise Software & SaaS | 431 | [`by-industry/enterprise-software-saas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-software-saas.json) |
| Gaming | 428 | [`by-industry/gaming.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/gaming.json) |
| Mobility & Physical AI | 420 | [`by-industry/mobility-physical-ai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mobility-physical-ai.json) |
| Internet of Things | 403 | [`by-industry/internet-of-things.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/internet-of-things.json) |
| Productivity | 397 | [`by-industry/productivity.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/productivity.json) |
| Lifestyles of Health and Sustainability and wellness | 392 | [`by-industry/lifestyles-of-health-and-sustainability-and-wellness.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/lifestyles-of-health-and-sustainability-and-wellness.json) |
| Digital health | 391 | [`by-industry/digital-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/digital-health.json) |
| Supply Chain | 387 | [`by-industry/supply-chain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/supply-chain.json) |
| Cleantech | 366 | [`by-industry/cleantech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cleantech.json) |
| Big Data | 359 | [`by-industry/big-data.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/big-data.json) |
| Marketplace | 356 | [`by-industry/marketplace.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/marketplace.json) |
| HRtech | 353 | [`by-industry/hrtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hrtech.json) |
| Technology, media and telecommunications | 339 | [`by-industry/technology-media-and-telecommunications.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/technology-media-and-telecommunications.json) |
| Manufacturing | 338 | [`by-industry/manufacturing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/manufacturing.json) |
| Media & Advertising | 327 | [`by-industry/media-advertising.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/media-advertising.json) |
| Sustainability | 300 | [`by-industry/sustainability.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sustainability.json) |
| Education | 296 | [`by-industry/education.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/education.json) |
| Robotics | 282 | [`by-industry/robotics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/robotics.json) |
| Content | 282 | [`by-industry/content.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/content.json) |
| Edtech | 279 | [`by-industry/edtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/edtech.json) |
| Cryptocurrency/Blockchain | 264 | [`by-industry/cryptocurrency-blockchain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cryptocurrency-blockchain.json) |
| Generative AI | 264 | [`by-industry/generative-ai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/generative-ai.json) |
| Machine Learning | 259 | [`by-industry/machine-learning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/machine-learning.json) |
| Hard Tech | 257 | [`by-industry/hard-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hard-tech.json) |
| Payments | 257 | [`by-industry/payments.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/payments.json) |
| Analytics | 251 | [`by-industry/analytics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/analytics.json) |
| Food & Beverage | 251 | [`by-industry/food-beverage.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food-beverage.json) |
| Marketing | 250 | [`by-industry/marketing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/marketing.json) |
| Cybersecurity | 247 | [`by-industry/cybersecurity.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cybersecurity.json) |
| Health Tech | 246 | [`by-industry/health-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/health-tech.json) |
| Hardware | 227 | [`by-industry/hardware.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hardware.json) |
| Enterprise & AI | 225 | [`by-industry/enterprise-ai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-ai.json) |
| Marketing tech | 220 | [`by-industry/marketing-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/marketing-tech.json) |
| Agtech | 219 | [`by-industry/agtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/agtech.json) |
| Robotics and Drones | 213 | [`by-industry/robotics-and-drones.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/robotics-and-drones.json) |
| Supply chain technology | 206 | [`by-industry/supply-chain-technology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/supply-chain-technology.json) |
| AI/Machine Learning | 200 | [`by-industry/ai-machine-learning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-machine-learning.json) |
| Real estate tech | 196 | [`by-industry/real-estate-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/real-estate-tech.json) |
| Logistics | 194 | [`by-industry/logistics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/logistics.json) |
| Sales | 193 | [`by-industry/sales.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sales.json) |
| Operations | 189 | [`by-industry/operations.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/operations.json) |
| Open Source | 189 | [`by-industry/open-source.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/open-source.json) |
| Climate | 189 | [`by-industry/climate.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/climate.json) |
| ConsumerTech | 189 | [`by-industry/consumertech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumertech.json) |
| HR Tech | 188 | [`by-industry/hr-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hr-tech.json) |
| Enterprise Software | 187 | [`by-industry/enterprise-software.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-software.json) |
| Real Estate | 185 | [`by-industry/real-estate.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/real-estate.json) |
| Manufacturing and Robotics | 178 | [`by-industry/manufacturing-and-robotics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/manufacturing-and-robotics.json) |
| AI Assistant | 177 | [`by-industry/ai-assistant.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-assistant.json) |
| Real Estate and Construction | 168 | [`by-industry/real-estate-and-construction.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/real-estate-and-construction.json) |
| Security | 168 | [`by-industry/security.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/security.json) |
| Retail | 167 | [`by-industry/retail.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/retail.json) |
| Biotech | 160 | [`by-industry/biotech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biotech.json) |
| Mobility tech | 159 | [`by-industry/mobility-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mobility-tech.json) |
| Healthcare IT | 159 | [`by-industry/healthcare-it.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthcare-it.json) |
| Social | 156 | [`by-industry/social.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/social.json) |
| AI Agents | 156 | [`by-industry/ai-agents.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-agents.json) |
| API | 153 | [`by-industry/api.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/api.json) |
| Medtech | 151 | [`by-industry/medtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/medtech.json) |
| Virtual reality | 149 | [`by-industry/virtual-reality.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/virtual-reality.json) |
| Smart Cities | 147 | [`by-industry/smart-cities.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-cities.json) |
| Travel & Hospitality | 146 | [`by-industry/travel-hospitality.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/travel-hospitality.json) |
| Enterprise | 144 | [`by-industry/enterprise.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise.json) |
| Therapeutics | 144 | [`by-industry/therapeutics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/therapeutics.json) |
| Finance and Accounting | 143 | [`by-industry/finance-and-accounting.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finance-and-accounting.json) |
| Supply Chain and Logistics | 143 | [`by-industry/supply-chain-and-logistics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/supply-chain-and-logistics.json) |
| Human Health | 132 | [`by-industry/human-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/human-health.json) |
| Cloudtech and DevOps | 131 | [`by-industry/cloudtech-and-devops.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cloudtech-and-devops.json) |
| Home and Personal | 125 | [`by-industry/home-and-personal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/home-and-personal.json) |
| Data & Analytics | 125 | [`by-industry/data-analytics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/data-analytics.json) |
| Consumer Health and Wellness | 124 | [`by-industry/consumer-health-and-wellness.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-health-and-wellness.json) |
| Foodtech | 123 | [`by-industry/foodtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/foodtech.json) |
| HealthTech & Biotech | 122 | [`by-industry/healthtech-biotech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthtech-biotech.json) |
| Insurance | 120 | [`by-industry/insurance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/insurance.json) |
| Impact investing | 119 | [`by-industry/impact-investing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/impact-investing.json) |
| Adtech | 114 | [`by-industry/adtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/adtech.json) |
| Consumer Finance | 113 | [`by-industry/consumer-finance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-finance.json) |
| Data Engineering | 111 | [`by-industry/data-engineering.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/data-engineering.json) |
| Proptech | 110 | [`by-industry/proptech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/proptech.json) |
| Consumer Health Services | 110 | [`by-industry/consumer-health-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-health-services.json) |
| Finance | 109 | [`by-industry/finance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finance.json) |
| Enterprise Services | 109 | [`by-industry/enterprise-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-services.json) |
| New Materials & Packaging | 108 | [`by-industry/new-materials-packaging.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/new-materials-packaging.json) |
| Construction | 107 | [`by-industry/construction.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/construction.json) |
| Automation | 106 | [`by-industry/automation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/automation.json) |
| Diagnostics | 105 | [`by-industry/diagnostics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/diagnostics.json) |
| Legal | 104 | [`by-industry/legal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/legal.json) |
| Space tech | 97 | [`by-industry/space-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/space-tech.json) |
| Human Resources | 96 | [`by-industry/human-resources.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/human-resources.json) |
| Biotechnology | 95 | [`by-industry/biotechnology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biotechnology.json) |
| Video | 94 | [`by-industry/video.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/video.json) |
| B2A | 94 | [`by-industry/b2a.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/b2a.json) |
| Social Media | 93 | [`by-industry/social-media.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/social-media.json) |
| Food and Beverage | 93 | [`by-industry/food-and-beverage.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food-and-beverage.json) |
| Crypto / Web3 | 93 | [`by-industry/crypto-web3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/crypto-web3.json) |
| Fashion | 92 | [`by-industry/fashion.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fashion.json) |
| Global Overseas Acceleration & Learning (GOAL) | 91 | [`by-industry/global-overseas-acceleration-learning-goal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/global-overseas-acceleration-learning-goal.json) |
| Mobility | 89 | [`by-industry/mobility.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mobility.json) |
| Mobile commerce | 87 | [`by-industry/mobile-commerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mobile-commerce.json) |
| Housing and Real Estate | 87 | [`by-industry/housing-and-real-estate.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/housing-and-real-estate.json) |
| Media | 87 | [`by-industry/media.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/media.json) |
| Computer Vision | 85 | [`by-industry/computer-vision.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/computer-vision.json) |
| Workflow Automation | 84 | [`by-industry/workflow-automation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/workflow-automation.json) |
| Social Impact | 83 | [`by-industry/social-impact.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/social-impact.json) |
| Compliance | 80 | [`by-industry/compliance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/compliance.json) |
| Recruiting and Talent | 79 | [`by-industry/recruiting-and-talent.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/recruiting-and-talent.json) |
| Legal tech | 78 | [`by-industry/legal-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/legal-tech.json) |
| Sustainable Manufacturing | 78 | [`by-industry/sustainable-manufacturing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sustainable-manufacturing.json) |
| Femtech | 77 | [`by-industry/femtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/femtech.json) |
| Credit and Lending | 77 | [`by-industry/credit-and-lending.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/credit-and-lending.json) |
| Medical Devices | 76 | [`by-industry/medical-devices.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/medical-devices.json) |
| Industrial Bio | 76 | [`by-industry/industrial-bio.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrial-bio.json) |
| Oil and gas | 75 | [`by-industry/oil-and-gas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/oil-and-gas.json) |
| Healthcare Services | 75 | [`by-industry/healthcare-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthcare-services.json) |
| Banking and Exchange | 74 | [`by-industry/banking-and-exchange.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/banking-and-exchange.json) |
| Recruiting | 73 | [`by-industry/recruiting.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/recruiting.json) |
| AIOps | 72 | [`by-industry/aiops.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/aiops.json) |
| Investing | 70 | [`by-industry/investing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/investing.json) |
| Aviation and Space | 70 | [`by-industry/aviation-and-space.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/aviation-and-space.json) |
| Energy & ClimateTech | 70 | [`by-industry/energy-climatetech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/energy-climatetech.json) |
| Ecommerce | 69 | [`by-industry/ecommerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ecommerce.json) |
| Industrial & Manufacturing | 69 | [`by-industry/industrial-manufacturing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrial-manufacturing.json) |
| Entertainment | 68 | [`by-industry/entertainment.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/entertainment.json) |
| Augmented reality | 66 | [`by-industry/augmented-reality.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/augmented-reality.json) |
| Cloud Computing | 66 | [`by-industry/cloud-computing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cloud-computing.json) |
| Automotive | 66 | [`by-industry/automotive.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/automotive.json) |
| Beauty | 65 | [`by-industry/beauty.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/beauty.json) |
| LegalTech | 64 | [`by-industry/legaltech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/legaltech.json) |
| Drug Discovery and Delivery | 63 | [`by-industry/drug-discovery-and-delivery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/drug-discovery-and-delivery.json) |
| Design Tools | 62 | [`by-industry/design-tools.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/design-tools.json) |
| Crypto & Digital Assets | 62 | [`by-industry/crypto-digital-assets.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/crypto-digital-assets.json) |
| Government | 61 | [`by-industry/government.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/government.json) |
| Community | 60 | [`by-industry/community.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/community.json) |
| GovTech | 60 | [`by-industry/govtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/govtech.json) |
| Real Estate & PropTech | 60 | [`by-industry/real-estate-proptech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/real-estate-proptech.json) |
| Food | 59 | [`by-industry/food.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food.json) |
| Defense | 58 | [`by-industry/defense.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/defense.json) |
| Asset Management | 58 | [`by-industry/asset-management.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/asset-management.json) |
| Blockchain | 58 | [`by-industry/blockchain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/blockchain.json) |
| Reinforcement Learning | 58 | [`by-industry/reinforcement-learning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/reinforcement-learning.json) |
| DevOps | 56 | [`by-industry/devops.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/devops.json) |
| Advertising | 55 | [`by-industry/advertising.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/advertising.json) |
| Aerospace | 55 | [`by-industry/aerospace.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/aerospace.json) |
| 3D printing | 54 | [`by-industry/3d-printing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/3d-printing.json) |
| Delivery | 54 | [`by-industry/delivery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/delivery.json) |
| Neobank | 54 | [`by-industry/neobank.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/neobank.json) |
| Consumer Electronics | 53 | [`by-industry/consumer-electronics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-electronics.json) |
| Health & Wellness | 53 | [`by-industry/health-wellness.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/health-wellness.json) |
| eLearning | 53 | [`by-industry/elearning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/elearning.json) |
| Conversational AI | 53 | [`by-industry/conversational-ai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/conversational-ai.json) |
| Industrial | 53 | [`by-industry/industrial.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrial.json) |
| Entertainment / Media | 53 | [`by-industry/entertainment-media.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/entertainment-media.json) |
| Travel & Tourism | 53 | [`by-industry/travel-tourism.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/travel-tourism.json) |
| Real Estate & Construction | 53 | [`by-industry/real-estate-construction.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/real-estate-construction.json) |
| Audiotech | 52 | [`by-industry/audiotech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/audiotech.json) |
| Travel | 52 | [`by-industry/travel.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/travel.json) |
| IoT | 52 | [`by-industry/iot.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/iot.json) |
| Creator Economy | 51 | [`by-industry/creator-economy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/creator-economy.json) |
| Agriculture | 50 | [`by-industry/agriculture.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/agriculture.json) |
| Collaboration | 49 | [`by-industry/collaboration.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/collaboration.json) |
| Apparel and Cosmetics | 49 | [`by-industry/apparel-and-cosmetics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/apparel-and-cosmetics.json) |
| Drones | 49 | [`by-industry/drones.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/drones.json) |
| Deep Learning | 49 | [`by-industry/deep-learning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/deep-learning.json) |
| Advanced Manufacturing | 48 | [`by-industry/advanced-manufacturing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/advanced-manufacturing.json) |
| Food Tech | 48 | [`by-industry/food-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food-tech.json) |
| AI-Enhanced Learning | 47 | [`by-industry/ai-enhanced-learning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-enhanced-learning.json) |
| Manufacturing & Energy | 47 | [`by-industry/manufacturing-energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/manufacturing-energy.json) |
| Industrial IoT | 47 | [`by-industry/industrial-iot.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrial-iot.json) |
| Oncology | 46 | [`by-industry/oncology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/oncology.json) |
| Aerospace & Defense | 46 | [`by-industry/aerospace-defense.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/aerospace-defense.json) |
| Future of work | 45 | [`by-industry/future-of-work.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/future-of-work.json) |
| Messaging | 45 | [`by-industry/messaging.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/messaging.json) |
| Transportation | 45 | [`by-industry/transportation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/transportation.json) |
| Financial Services | 45 | [`by-industry/financial-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/financial-services.json) |
| Media / Entertainment / Creator Economy | 45 | [`by-industry/media-entertainment-creator-economy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/media-entertainment-creator-economy.json) |
| AI Infra | 45 | [`by-industry/ai-infra.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-infra.json) |
| AI-powered Drug Discovery | 44 | [`by-industry/ai-powered-drug-discovery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-powered-drug-discovery.json) |
| Credit & Lending | 44 | [`by-industry/credit-lending.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/credit-lending.json) |
| Future Food | 44 | [`by-industry/future-food.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/future-food.json) |
| Sales Enablement | 43 | [`by-industry/sales-enablement.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sales-enablement.json) |
| Consumer Devices | 41 | [`by-industry/consumer-devices.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-devices.json) |
| Telecommunications | 40 | [`by-industry/telecommunications.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/telecommunications.json) |
| Food Supply Chain Solutions | 40 | [`by-industry/food-supply-chain-solutions.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food-supply-chain-solutions.json) |
| Design | 39 | [`by-industry/design.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/design.json) |
| No-code | 39 | [`by-industry/no-code.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/no-code.json) |
| DevSecOps | 39 | [`by-industry/devsecops.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/devsecops.json) |
| Mental Health Tech | 37 | [`by-industry/mental-health-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mental-health-tech.json) |
| Subscriptions | 37 | [`by-industry/subscriptions.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/subscriptions.json) |
| Drug discovery | 37 | [`by-industry/drug-discovery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/drug-discovery.json) |
| Wellness | 37 | [`by-industry/wellness.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/wellness.json) |
| Data Science | 36 | [`by-industry/data-science.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/data-science.json) |
| Robotic Process Automation | 36 | [`by-industry/robotic-process-automation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/robotic-process-automation.json) |
| Travel, Leisure and Tourism | 35 | [`by-industry/travel-leisure-and-tourism.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/travel-leisure-and-tourism.json) |
| Marketing & Advertising | 35 | [`by-industry/marketing-advertising.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/marketing-advertising.json) |
| Documents | 34 | [`by-industry/documents.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/documents.json) |
| Synthetic Biology | 34 | [`by-industry/synthetic-biology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/synthetic-biology.json) |
| AI Generative Media | 34 | [`by-industry/ai-generative-media.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-generative-media.json) |
| Grocery | 33 | [`by-industry/grocery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/grocery.json) |
| FinOps | 33 | [`by-industry/finops.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finops.json) |
| Dev Tools / Infra | 33 | [`by-industry/dev-tools-infra.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/dev-tools-infra.json) |
| Women's Health | 32 | [`by-industry/women-s-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/women-s-health.json) |
| ClimateTech | 32 | [`by-industry/climatetech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/climatetech.json) |
| Alt Protein | 32 | [`by-industry/alt-protein.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/alt-protein.json) |
| Customer Support | 31 | [`by-industry/customer-support.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/customer-support.json) |
| Nutrition & Wellness | 31 | [`by-industry/nutrition-wellness.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nutrition-wellness.json) |
| Pet tech | 30 | [`by-industry/pet-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/pet-tech.json) |
| Health Insurance | 30 | [`by-industry/health-insurance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/health-insurance.json) |
| Data Visualization | 30 | [`by-industry/data-visualization.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/data-visualization.json) |
| CRM | 30 | [`by-industry/crm.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/crm.json) |
| Telemedicine | 30 | [`by-industry/telemedicine.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/telemedicine.json) |
| Telehealth | 30 | [`by-industry/telehealth.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/telehealth.json) |
| Nanotechnology | 29 | [`by-industry/nanotechnology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nanotechnology.json) |
| Data Labeling | 29 | [`by-industry/data-labeling.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/data-labeling.json) |
| Semiconductors | 29 | [`by-industry/semiconductors.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/semiconductors.json) |
| Databases | 28 | [`by-industry/databases.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/databases.json) |
| Genomics | 28 | [`by-industry/genomics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/genomics.json) |
| eSports | 27 | [`by-industry/esports.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/esports.json) |
| Transportation Services | 27 | [`by-industry/transportation-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/transportation-services.json) |
| Email | 27 | [`by-industry/email.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/email.json) |
| Nonprofit | 27 | [`by-industry/nonprofit.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nonprofit.json) |
| Customer Success | 27 | [`by-industry/customer-success.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/customer-success.json) |
| USEnterprise Software & SaaS2024 | 27 | [`by-industry/usenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenterprise-software-saas2024.json) |
| Crypto | 27 | [`by-industry/crypto.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/crypto.json) |
| Biopharma | 27 | [`by-industry/biopharma.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biopharma.json) |
| Dev Tools & DevOps | 27 | [`by-industry/dev-tools-devops.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/dev-tools-devops.json) |
| Customer Service | 26 | [`by-industry/customer-service.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/customer-service.json) |
| Banking as a Service | 26 | [`by-industry/banking-as-a-service.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/banking-as-a-service.json) |
| Electric Vehicles | 26 | [`by-industry/electric-vehicles.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/electric-vehicles.json) |
| Consumer Products | 26 | [`by-industry/consumer-products.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-products.json) |
| Sports Tech | 26 | [`by-industry/sports-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sports-tech.json) |
| Consumer Bio | 26 | [`by-industry/consumer-bio.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-bio.json) |
| Office Management | 25 | [`by-industry/office-management.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/office-management.json) |
| Housing | 25 | [`by-industry/housing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/housing.json) |
| Satellites | 25 | [`by-industry/satellites.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/satellites.json) |
| Animal Health | 25 | [`by-industry/animal-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/animal-health.json) |
| Trading | 24 | [`by-industry/trading.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/trading.json) |
| Energy & Utilities | 24 | [`by-industry/energy-utilities.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/energy-utilities.json) |
| Music | 23 | [`by-industry/music.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/music.json) |
| Solar Power | 23 | [`by-industry/solar-power.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/solar-power.json) |
| Industrial Equipment | 23 | [`by-industry/industrial-equipment.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrial-equipment.json) |
| AI Models / Research | 23 | [`by-industry/ai-models-research.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-models-research.json) |
| Automotive Technologies | 23 | [`by-industry/automotive-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/automotive-technologies.json) |
| Web Development | 22 | [`by-industry/web-development.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/web-development.json) |
| Fitness | 22 | [`by-industry/fitness.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fitness.json) |
| Neurotechnology | 22 | [`by-industry/neurotechnology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/neurotechnology.json) |
| Space Exploration | 22 | [`by-industry/space-exploration.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/space-exploration.json) |
| Defence & Dual-Use | 22 | [`by-industry/defence-dual-use.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/defence-dual-use.json) |
| B2B Marketplaces | 22 | [`by-industry/b2b-marketplaces.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/b2b-marketplaces.json) |
| Legal & Compliance | 22 | [`by-industry/legal-compliance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/legal-compliance.json) |
| Construction & Real Estate | 22 | [`by-industry/construction-real-estate.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/construction-real-estate.json) |
| Health Technologies | 22 | [`by-industry/health-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/health-technologies.json) |
| SMB | 21 | [`by-industry/smb.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smb.json) |
| Social Network | 21 | [`by-industry/social-network.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/social-network.json) |
| Privacy | 21 | [`by-industry/privacy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/privacy.json) |
| Renewable Energy | 21 | [`by-industry/renewable-energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/renewable-energy.json) |
| Home Services | 21 | [`by-industry/home-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/home-services.json) |
| Agriculture & Farming | 21 | [`by-industry/agriculture-farming.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/agriculture-farming.json) |
| Enterprise SaaS | 21 | [`by-industry/enterprise-saas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-saas.json) |
| Virtual and Augmented Reality | 20 | [`by-industry/virtual-and-augmented-reality.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/virtual-and-augmented-reality.json) |
| Lending | 20 | [`by-industry/lending.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/lending.json) |
| Job and Career Services | 20 | [`by-industry/job-and-career-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/job-and-career-services.json) |
| Market Research | 20 | [`by-industry/market-research.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/market-research.json) |
| NLP | 20 | [`by-industry/nlp.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nlp.json) |
| Retail & Commerce | 20 | [`by-industry/retail-commerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/retail-commerce.json) |
| Telecoms & Media | 20 | [`by-industry/telecoms-media.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/telecoms-media.json) |
| Industrial & Research Tools | 20 | [`by-industry/industrial-research-tools.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrial-research-tools.json) |
| Consumer Packaged Goods | 20 | [`by-industry/consumer-packaged-goods.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-packaged-goods.json) |
| Materials | 20 | [`by-industry/materials.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/materials.json) |
| Marketplaces | 20 | [`by-industry/marketplaces.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/marketplaces.json) |
| Micromobility | 19 | [`by-industry/micromobility.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/micromobility.json) |
| Retail Tech | 19 | [`by-industry/retail-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/retail-tech.json) |
| Electronics | 19 | [`by-industry/electronics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/electronics.json) |
| Regtech | 19 | [`by-industry/regtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/regtech.json) |
| Search | 19 | [`by-industry/search.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/search.json) |
| Deep Tech | 19 | [`by-industry/deep-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/deep-tech.json) |
| Privacy & Cybersecurity | 19 | [`by-industry/privacy-cybersecurity.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/privacy-cybersecurity.json) |
| Aerospace & Defence | 19 | [`by-industry/aerospace-defence.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/aerospace-defence.json) |
| Remote care | 19 | [`by-industry/remote-care.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/remote-care.json) |
| Restaurant Tech | 18 | [`by-industry/restaurant-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/restaurant-tech.json) |
| ML | 18 | [`by-industry/ml.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ml.json) |
| Identity | 18 | [`by-industry/identity.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/identity.json) |
| Education & EdTech | 18 | [`by-industry/education-edtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/education-edtech.json) |
| Monitoring | 17 | [`by-industry/monitoring.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/monitoring.json) |
| Mental Health | 17 | [`by-industry/mental-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mental-health.json) |
| USHealthTech & Biotech2024 | 16 | [`by-industry/ushealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ushealthtech-biotech2024.json) |
| Sportstech | 16 | [`by-industry/sportstech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sportstech.json) |
| Data & Information Tech | 16 | [`by-industry/data-information-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/data-information-tech.json) |
| Commerce / Marketplaces | 16 | [`by-industry/commerce-marketplaces.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/commerce-marketplaces.json) |
| Payroll | 15 | [`by-industry/payroll.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/payroll.json) |
| Remote Work | 15 | [`by-industry/remote-work.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/remote-work.json) |
| Warehouse Management Tech | 15 | [`by-industry/warehouse-management-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/warehouse-management-tech.json) |
| Gene Therapy | 15 | [`by-industry/gene-therapy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/gene-therapy.json) |
| Aviation | 15 | [`by-industry/aviation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/aviation.json) |
| BioTech & Life Sciences | 15 | [`by-industry/biotech-life-sciences.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biotech-life-sciences.json) |
| Web 3 | 15 | [`by-industry/web-3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/web-3.json) |
| Lifetech | 15 | [`by-industry/lifetech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/lifetech.json) |
| AI Voice | 15 | [`by-industry/ai-voice.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-voice.json) |
| Personalization | 14 | [`by-industry/personalization.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/personalization.json) |
| Team Collaboration | 14 | [`by-industry/team-collaboration.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/team-collaboration.json) |
| Energy Storage | 14 | [`by-industry/energy-storage.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/energy-storage.json) |
| Procurement | 14 | [`by-industry/procurement.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/procurement.json) |
| Maritime | 14 | [`by-industry/maritime.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/maritime.json) |
| App | 14 | [`by-industry/app.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/app.json) |
| web3 | 14 | [`by-industry/web3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/web3.json) |
| Adtech / Marketing Tech | 14 | [`by-industry/adtech-marketing-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/adtech-marketing-tech.json) |
| Supply Chain / Logistics | 14 | [`by-industry/supply-chain-logistics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/supply-chain-logistics.json) |
| APIs | 13 | [`by-industry/apis.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/apis.json) |
| Kubernetes | 13 | [`by-industry/kubernetes.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kubernetes.json) |
| Carbon Capture and Removal | 13 | [`by-industry/carbon-capture-and-removal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/carbon-capture-and-removal.json) |
| Airplanes | 13 | [`by-industry/airplanes.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/airplanes.json) |
| USEnterprise Software & SaaS2022 | 13 | [`by-industry/usenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenterprise-software-saas2022.json) |
| Subscription | 13 | [`by-industry/subscription.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/subscription.json) |
| Commerce | 13 | [`by-industry/commerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/commerce.json) |
| Computational Bio | 13 | [`by-industry/computational-bio.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/computational-bio.json) |
| Life sciences | 12 | [`by-industry/life-sciences.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/life-sciences.json) |
| Crowdfunding | 12 | [`by-industry/crowdfunding.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/crowdfunding.json) |
| Fraud Detection | 12 | [`by-industry/fraud-detection.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fraud-detection.json) |
| Scheduling | 12 | [`by-industry/scheduling.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/scheduling.json) |
| Cryptocurrency | 12 | [`by-industry/cryptocurrency.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cryptocurrency.json) |
| DeFi | 12 | [`by-industry/defi.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/defi.json) |
| SingaporeEnterprise Software & SaaS2024 | 12 | [`by-industry/singaporeenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2024.json) |
| Impact | 12 | [`by-industry/impact.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/impact.json) |
| Sports | 12 | [`by-industry/sports.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sports.json) |
| Work | 12 | [`by-industry/work.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/work.json) |
| Pharmaceuticals | 12 | [`by-industry/pharmaceuticals.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/pharmaceuticals.json) |
| Transportation Tech | 12 | [`by-industry/transportation-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/transportation-tech.json) |
| Gov Tech / Defense | 12 | [`by-industry/gov-tech-defense.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/gov-tech-defense.json) |
| Education Technologies | 12 | [`by-industry/education-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/education-technologies.json) |
| Ridesharing | 11 | [`by-industry/ridesharing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ridesharing.json) |
| Advanced Materials | 11 | [`by-industry/advanced-materials.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/advanced-materials.json) |
| Autonomous Trucking | 11 | [`by-industry/autonomous-trucking.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/autonomous-trucking.json) |
| Ghost Kitchens | 11 | [`by-industry/ghost-kitchens.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ghost-kitchens.json) |
| SingaporeEnterprise Software & SaaS2025 | 11 | [`by-industry/singaporeenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2025.json) |
| SME Solution | 11 | [`by-industry/sme-solution.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sme-solution.json) |
| Artificial Intelligence / Machine Learning | 11 | [`by-industry/artificial-intelligence-machine-learning.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/artificial-intelligence-machine-learning.json) |
| Microbiome | 11 | [`by-industry/microbiome.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/microbiome.json) |
| Manufacturing / Industrials | 11 | [`by-industry/manufacturing-industrials.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/manufacturing-industrials.json) |
| Information Technologies | 11 | [`by-industry/information-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/information-technologies.json) |
| Food Service Robots & Machines | 10 | [`by-industry/food-service-robots-machines.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food-service-robots-machines.json) |
| Autonomous Delivery | 10 | [`by-industry/autonomous-delivery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/autonomous-delivery.json) |
| Sleep Tech | 10 | [`by-industry/sleep-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sleep-tech.json) |
| AR | 10 | [`by-industry/ar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ar.json) |
| Chatbot | 10 | [`by-industry/chatbot.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/chatbot.json) |
| USEnterprise Software & SaaS2025 | 10 | [`by-industry/usenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenterprise-software-saas2025.json) |
| IndiaEnterprise Software & SaaS2025 | 10 | [`by-industry/indiaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaenterprise-software-saas2025.json) |
| CloudTech | 10 | [`by-industry/cloudtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cloudtech.json) |
| AI Center of Excellence | 10 | [`by-industry/ai-center-of-excellence.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-center-of-excellence.json) |
| Kids | 9 | [`by-industry/kids.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kids.json) |
| Emerging Markets | 9 | [`by-industry/emerging-markets.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/emerging-markets.json) |
| Investments | 9 | [`by-industry/investments.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/investments.json) |
| Call Center | 9 | [`by-industry/call-center.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/call-center.json) |
| IndiaFintech2025 | 9 | [`by-industry/indiafintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiafintech2025.json) |
| USConsumerTech2024 | 9 | [`by-industry/usconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usconsumertech2024.json) |
| Continental Europe (Amsterdam/Berlin) | 9 | [`by-industry/continental-europe-amsterdam-berlin.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin.json) |
| Agnostic (all) | 9 | [`by-industry/agnostic-all.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/agnostic-all.json) |
| Accounting | 9 | [`by-industry/accounting.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/accounting.json) |
| Fund | 9 | [`by-industry/fund.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fund.json) |
| Sales / GTM | 9 | [`by-industry/sales-gtm.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sales-gtm.json) |
| Financial Technologies | 9 | [`by-industry/financial-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/financial-technologies.json) |
| Smart City | 9 | [`by-industry/smart-city.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-city.json) |
| Artificial Intelligence Technologies | 9 | [`by-industry/artificial-intelligence-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/artificial-intelligence-technologies.json) |
| Talent Acquisition | 8 | [`by-industry/talent-acquisition.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/talent-acquisition.json) |
| Primary Care | 8 | [`by-industry/primary-care.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/primary-care.json) |
| Civic Tech | 8 | [`by-industry/civic-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/civic-tech.json) |
| Metaverse | 8 | [`by-industry/metaverse.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/metaverse.json) |
| Sustainable Fashion | 8 | [`by-industry/sustainable-fashion.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sustainable-fashion.json) |
| Fertility Tech | 8 | [`by-industry/fertility-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fertility-tech.json) |
| Anti-Aging | 8 | [`by-industry/anti-aging.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/anti-aging.json) |
| Enterprise Software & SaaS2026 | 8 | [`by-industry/enterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-software-saas2026.json) |
| AustraliaEnterprise Software & SaaS2023 | 8 | [`by-industry/australiaenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2023.json) |
| AustraliaEnterprise Software & SaaS2024 | 8 | [`by-industry/australiaenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2024.json) |
| UKEnterprise Software & SaaS2024 | 8 | [`by-industry/ukenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenterprise-software-saas2024.json) |
| SingaporeEnterprise Software & SaaS2023 | 8 | [`by-industry/singaporeenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2023.json) |
| GermanyEnterprise Software & SaaS2024 | 8 | [`by-industry/germanyenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyenterprise-software-saas2024.json) |
| UKEnterprise Software & SaaS2025 | 8 | [`by-industry/ukenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenterprise-software-saas2025.json) |
| CPG (Consumer packaged goods) | 8 | [`by-industry/cpg-consumer-packaged-goods.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cpg-consumer-packaged-goods.json) |
| Creative Industry | 8 | [`by-industry/creative-industry.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/creative-industry.json) |
| Augmented Reality / Virtual Reality | 8 | [`by-industry/augmented-reality-virtual-reality.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/augmented-reality-virtual-reality.json) |
| Circular Economy | 8 | [`by-industry/circular-economy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/circular-economy.json) |
| AR / VR | 8 | [`by-industry/ar-vr.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ar-vr.json) |
| Real Estate / Prop Tech | 8 | [`by-industry/real-estate-prop-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/real-estate-prop-tech.json) |
| HR Tech / Talent | 8 | [`by-industry/hr-tech-talent.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hr-tech-talent.json) |
| Wearables and quantified self | 7 | [`by-industry/wearables-and-quantified-self.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/wearables-and-quantified-self.json) |
| SEO | 7 | [`by-industry/seo.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/seo.json) |
| Stocks | 7 | [`by-industry/stocks.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/stocks.json) |
| SMS | 7 | [`by-industry/sms.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sms.json) |
| Self-Driving Vehicles | 7 | [`by-industry/self-driving-vehicles.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/self-driving-vehicles.json) |
| Smart Home Assistants | 7 | [`by-industry/smart-home-assistants.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-home-assistants.json) |
| Cellular Agriculture | 7 | [`by-industry/cellular-agriculture.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cellular-agriculture.json) |
| Fraud Prevention | 7 | [`by-industry/fraud-prevention.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fraud-prevention.json) |
| Cannabis | 7 | [`by-industry/cannabis.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cannabis.json) |
| Podcasts | 7 | [`by-industry/podcasts.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/podcasts.json) |
| Speech Recognition | 7 | [`by-industry/speech-recognition.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/speech-recognition.json) |
| Drug Delivery | 7 | [`by-industry/drug-delivery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/drug-delivery.json) |
| Commercial Space Launch | 7 | [`by-industry/commercial-space-launch.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/commercial-space-launch.json) |
| Geographic Information System | 7 | [`by-industry/geographic-information-system.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/geographic-information-system.json) |
| AustraliaEnterprise Software & SaaS2020 | 7 | [`by-industry/australiaenterprise-software-saas2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2020.json) |
| USFintech2024 | 7 | [`by-industry/usfintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usfintech2024.json) |
| IndiaEnterprise Software & SaaS2023 | 7 | [`by-industry/indiaenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaenterprise-software-saas2023.json) |
| Direct to Consumer | 7 | [`by-industry/direct-to-consumer.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/direct-to-consumer.json) |
| Automotive & Mobility | 7 | [`by-industry/automotive-mobility.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/automotive-mobility.json) |
| HR | 7 | [`by-industry/hr.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hr.json) |
| Chemicals | 7 | [`by-industry/chemicals.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/chemicals.json) |
| Consumer Services | 7 | [`by-industry/consumer-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-services.json) |
| Enterprise Solutions | 7 | [`by-industry/enterprise-solutions.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-solutions.json) |
| Construction technology | 6 | [`by-industry/construction-technology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/construction-technology.json) |
| Dating | 6 | [`by-industry/dating.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/dating.json) |
| Next-gen Network Security | 6 | [`by-industry/next-gen-network-security.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/next-gen-network-security.json) |
| Chat | 6 | [`by-industry/chat.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/chat.json) |
| Calendar | 6 | [`by-industry/calendar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/calendar.json) |
| Biometrics | 6 | [`by-industry/biometrics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biometrics.json) |
| Immigration | 6 | [`by-industry/immigration.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/immigration.json) |
| Feedback | 6 | [`by-industry/feedback.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/feedback.json) |
| Furniture | 6 | [`by-industry/furniture.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/furniture.json) |
| International | 6 | [`by-industry/international.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/international.json) |
| Live | 6 | [`by-industry/live.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/live.json) |
| Auto Commerce | 6 | [`by-industry/auto-commerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/auto-commerce.json) |
| Assistive Tech | 6 | [`by-industry/assistive-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/assistive-tech.json) |
| Remittances | 6 | [`by-industry/remittances.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/remittances.json) |
| Crowdsourcing | 6 | [`by-industry/crowdsourcing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/crowdsourcing.json) |
| Mining | 6 | [`by-industry/mining.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mining.json) |
| Edge Computing Semiconductors | 6 | [`by-industry/edge-computing-semiconductors.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/edge-computing-semiconductors.json) |
| Billing | 6 | [`by-industry/billing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/billing.json) |
| IndonesiaEnterprise Software & SaaS2024 | 6 | [`by-industry/indonesiaenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaenterprise-software-saas2024.json) |
| AustraliaConsumerTech2024 | 6 | [`by-industry/australiaconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaconsumertech2024.json) |
| USConsumerTech2022 | 6 | [`by-industry/usconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usconsumertech2022.json) |
| UKEnterprise Software & SaaS2026 | 6 | [`by-industry/ukenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenterprise-software-saas2026.json) |
| UKEnterprise Software & SaaS2023 | 6 | [`by-industry/ukenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenterprise-software-saas2023.json) |
| BrazilEnterprise Software & SaaS2024 | 6 | [`by-industry/brazilenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilenterprise-software-saas2024.json) |
| USEnterprise Software & SaaS2021 | 6 | [`by-industry/usenterprise-software-saas2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenterprise-software-saas2021.json) |
| CanadaEnterprise Software & SaaS2024 | 6 | [`by-industry/canadaenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaenterprise-software-saas2024.json) |
| IndiaConsumerTech2025 | 6 | [`by-industry/indiaconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaconsumertech2025.json) |
| AustraliaEnterprise Software & SaaS2025 | 6 | [`by-industry/australiaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2025.json) |
| KoreaConsumerTech2023 | 6 | [`by-industry/koreaconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaconsumertech2023.json) |
| USHealthTech & Biotech2025 | 6 | [`by-industry/ushealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ushealthtech-biotech2025.json) |
| FemTech (women's health) | 6 | [`by-industry/femtech-women-s-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/femtech-women-s-health.json) |
| Hospitality | 6 | [`by-industry/hospitality.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hospitality.json) |
| Infra | 6 | [`by-industry/infra.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/infra.json) |
| Carsharing | 5 | [`by-industry/carsharing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/carsharing.json) |
| B2B payments | 5 | [`by-industry/b2b-payments.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/b2b-payments.json) |
| Cloud Workload Protection | 5 | [`by-industry/cloud-workload-protection.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cloud-workload-protection.json) |
| Cashierless Checkout | 5 | [`by-industry/cashierless-checkout.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cashierless-checkout.json) |
| Note-taking | 5 | [`by-industry/note-taking.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/note-taking.json) |
| Nanomedicine | 5 | [`by-industry/nanomedicine.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nanomedicine.json) |
| Air Taxis | 5 | [`by-industry/air-taxis.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/air-taxis.json) |
| Navigation | 5 | [`by-industry/navigation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/navigation.json) |
| Unmanned Vehicle | 5 | [`by-industry/unmanned-vehicle.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/unmanned-vehicle.json) |
| Smart Clothing | 5 | [`by-industry/smart-clothing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-clothing.json) |
| Nanosensors | 5 | [`by-industry/nanosensors.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nanosensors.json) |
| Microfluidics | 5 | [`by-industry/microfluidics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/microfluidics.json) |
| Cell Therapy | 5 | [`by-industry/cell-therapy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cell-therapy.json) |
| Careers | 5 | [`by-industry/careers.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/careers.json) |
| Dental | 5 | [`by-industry/dental.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/dental.json) |
| Medical Robotics | 5 | [`by-industry/medical-robotics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/medical-robotics.json) |
| CRISPR | 5 | [`by-industry/crispr.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/crispr.json) |
| Swarm AI | 5 | [`by-industry/swarm-ai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swarm-ai.json) |
| UKFintech2023 | 5 | [`by-industry/ukfintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukfintech2023.json) |
| SingaporeEnterprise Software & SaaS2022 | 5 | [`by-industry/singaporeenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2022.json) |
| IndiaEnterprise Software & SaaS2024 | 5 | [`by-industry/indiaenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaenterprise-software-saas2024.json) |
| USConsumerTech2023 | 5 | [`by-industry/usconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usconsumertech2023.json) |
| USEnterprise Software & SaaS2023 | 5 | [`by-industry/usenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenterprise-software-saas2023.json) |
| SingaporeConsumerTech2022 | 5 | [`by-industry/singaporeconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2022.json) |
| MalaysiaEnterprise Software & SaaS2025 | 5 | [`by-industry/malaysiaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiaenterprise-software-saas2025.json) |
| USDefence & Dual-Use2024 | 5 | [`by-industry/usdefence-dual-use2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usdefence-dual-use2024.json) |
| KoreaConsumerTech2022 | 5 | [`by-industry/koreaconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaconsumertech2022.json) |
| Leisure & Entretainment | 5 | [`by-industry/leisure-entretainment.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/leisure-entretainment.json) |
| Food Software | 5 | [`by-industry/food-software.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food-software.json) |
| Enterprise/Infra | 5 | [`by-industry/enterprise-infra.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-infra.json) |
| Blockchain / Crypto | 5 | [`by-industry/blockchain-crypto.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/blockchain-crypto.json) |
| Marketing Technologies | 5 | [`by-industry/marketing-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/marketing-technologies.json) |
| Healthcare, Medicaltech | 5 | [`by-industry/healthcare-medicaltech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthcare-medicaltech.json) |
| Recommendation System | 4 | [`by-industry/recommendation-system.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/recommendation-system.json) |
| Airlines | 4 | [`by-industry/airlines.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/airlines.json) |
| Apparel | 4 | [`by-industry/apparel.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/apparel.json) |
| Ticketing | 4 | [`by-industry/ticketing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ticketing.json) |
| Networks | 4 | [`by-industry/networks.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/networks.json) |
| Genetic Engineering | 4 | [`by-industry/genetic-engineering.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/genetic-engineering.json) |
| Quantum Computing | 4 | [`by-industry/quantum-computing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/quantum-computing.json) |
| Sustainable Agriculture | 4 | [`by-industry/sustainable-agriculture.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sustainable-agriculture.json) |
| Home Automation | 4 | [`by-industry/home-automation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/home-automation.json) |
| Industrial Workplace Safety | 4 | [`by-industry/industrial-workplace-safety.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrial-workplace-safety.json) |
| Rocketry | 4 | [`by-industry/rocketry.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/rocketry.json) |
| COVID-19 | 4 | [`by-industry/covid-19.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/covid-19.json) |
| Income Share Agreements | 4 | [`by-industry/income-share-agreements.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/income-share-agreements.json) |
| Robotic Surgery | 4 | [`by-industry/robotic-surgery.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/robotic-surgery.json) |
| NFT | 4 | [`by-industry/nft.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nft.json) |
| Digital Freight Brokerage | 4 | [`by-industry/digital-freight-brokerage.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/digital-freight-brokerage.json) |
| Architecture | 4 | [`by-industry/architecture.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/architecture.json) |
| Hydrogen Energy | 4 | [`by-industry/hydrogen-energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hydrogen-energy.json) |
| Swarm Robotics | 4 | [`by-industry/swarm-robotics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swarm-robotics.json) |
| IndiaConsumerTech2024 | 4 | [`by-industry/indiaconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaconsumertech2024.json) |
| AustraliaHealthTech & Biotech2025 | 4 | [`by-industry/australiahealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiahealthtech-biotech2025.json) |
| IndonesiaEnterprise Software & SaaS2025 | 4 | [`by-industry/indonesiaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaenterprise-software-saas2025.json) |
| IndonesiaIndustrials2024 | 4 | [`by-industry/indonesiaindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaindustrials2024.json) |
| SwedenEnterprise Software & SaaS2025 | 4 | [`by-industry/swedenenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2025.json) |
| KoreaEnterprise Software & SaaS2022 | 4 | [`by-industry/koreaenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaenterprise-software-saas2022.json) |
| USEnergy & ClimateTech2024 | 4 | [`by-industry/usenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenergy-climatetech2024.json) |
| SwedenEnterprise Software & SaaS2021 | 4 | [`by-industry/swedenenterprise-software-saas2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2021.json) |
| IndiaFintech2023 | 4 | [`by-industry/indiafintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiafintech2023.json) |
| UKConsumerTech2023 | 4 | [`by-industry/ukconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukconsumertech2023.json) |
| FinlandEnterprise Software & SaaS2024 | 4 | [`by-industry/finlandenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finlandenterprise-software-saas2024.json) |
| IndonesiaEnterprise Software & SaaS2023 | 4 | [`by-industry/indonesiaenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaenterprise-software-saas2023.json) |
| SingaporeFintech2024 | 4 | [`by-industry/singaporefintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporefintech2024.json) |
| United Arab EmiratesFintech2024 | 4 | [`by-industry/united-arab-emiratesfintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesfintech2024.json) |
| IndiaFintech2024 | 4 | [`by-industry/indiafintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiafintech2024.json) |
| SingaporeFintech2023 | 4 | [`by-industry/singaporefintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporefintech2023.json) |
| NorwayEnterprise Software & SaaS2024 | 4 | [`by-industry/norwayenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayenterprise-software-saas2024.json) |
| CanadaEnterprise Software & SaaS2023 | 4 | [`by-industry/canadaenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaenterprise-software-saas2023.json) |
| KoreaEnterprise Software & SaaS2023 | 4 | [`by-industry/koreaenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaenterprise-software-saas2023.json) |
| UKEnterprise Software & SaaS2022 | 4 | [`by-industry/ukenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenterprise-software-saas2022.json) |
| AustraliaFintech2025 | 4 | [`by-industry/australiafintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2025.json) |
| UKConsumerTech2022 | 4 | [`by-industry/ukconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukconsumertech2022.json) |
| UKEnergy & ClimateTech2022 | 4 | [`by-industry/ukenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenergy-climatetech2022.json) |
| DenmarkEnterprise Software & SaaS2025 | 4 | [`by-industry/denmarkenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkenterprise-software-saas2025.json) |
| NorwayReal Estate & PropTech2021 | 4 | [`by-industry/norwayreal-estate-proptech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayreal-estate-proptech2021.json) |
| MalaysiaEnterprise Software & SaaS2023 | 4 | [`by-industry/malaysiaenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiaenterprise-software-saas2023.json) |
| SingaporeEnterprise Software & SaaS2026 | 4 | [`by-industry/singaporeenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2026.json) |
| Utilities (energy, water, waste) | 4 | [`by-industry/utilities-energy-water-waste.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/utilities-energy-water-waste.json) |
| Gambling | 4 | [`by-industry/gambling.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/gambling.json) |
| Bio | 4 | [`by-industry/bio.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/bio.json) |
| Advertising & Media | 4 | [`by-industry/advertising-media.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/advertising-media.json) |
| Fundraising | 3 | [`by-industry/fundraising.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fundraising.json) |
| GraphQL | 3 | [`by-industry/graphql.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/graphql.json) |
| Location-based | 3 | [`by-industry/location-based.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/location-based.json) |
| Reviews | 3 | [`by-industry/reviews.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/reviews.json) |
| Sustainable Tourism | 3 | [`by-industry/sustainable-tourism.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sustainable-tourism.json) |
| Time Series | 3 | [`by-industry/time-series.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/time-series.json) |
| Fusion Energy | 3 | [`by-industry/fusion-energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fusion-energy.json) |
| Bioplastic | 3 | [`by-industry/bioplastic.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/bioplastic.json) |
| Chatbots | 3 | [`by-industry/chatbots.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/chatbots.json) |
| Diversity & Inclusion | 3 | [`by-industry/diversity-inclusion.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/diversity-inclusion.json) |
| Cryptography | 3 | [`by-industry/cryptography.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cryptography.json) |
| Microinsurance | 3 | [`by-industry/microinsurance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/microinsurance.json) |
| Radar | 3 | [`by-industry/radar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/radar.json) |
| Pediatrics | 3 | [`by-industry/pediatrics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/pediatrics.json) |
| Culture | 3 | [`by-industry/culture.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/culture.json) |
| Alternative Fuels | 3 | [`by-industry/alternative-fuels.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/alternative-fuels.json) |
| Weather | 3 | [`by-industry/weather.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/weather.json) |
| Security Orchestration, Automation and Response (SOAR) | 3 | [`by-industry/security-orchestration-automation-and-response-soar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/security-orchestration-automation-and-response-soar.json) |
| Cultured Meat | 3 | [`by-industry/cultured-meat.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cultured-meat.json) |
| Trust & Safety | 3 | [`by-industry/trust-safety.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/trust-safety.json) |
| AustraliaConsumerTech2023 | 3 | [`by-industry/australiaconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaconsumertech2023.json) |
| AustraliaEnterprise Software & SaaS2021 | 3 | [`by-industry/australiaenterprise-software-saas2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2021.json) |
| SingaporeConsumerTech2021 | 3 | [`by-industry/singaporeconsumertech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2021.json) |
| VietnamEnterprise Software & SaaS2025 | 3 | [`by-industry/vietnamenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamenterprise-software-saas2025.json) |
| SwedenConsumerTech2019 | 3 | [`by-industry/swedenconsumertech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenconsumertech2019.json) |
| AustraliaConsumerTech2026 | 3 | [`by-industry/australiaconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaconsumertech2026.json) |
| NetherlandsEnterprise Software & SaaS2024 | 3 | [`by-industry/netherlandsenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsenterprise-software-saas2024.json) |
| IndiaConsumerTech2026 | 3 | [`by-industry/indiaconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaconsumertech2026.json) |
| KoreaIndustrials2024 | 3 | [`by-industry/koreaindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaindustrials2024.json) |
| SingaporeHealthTech & Biotech2020 | 3 | [`by-industry/singaporehealthtech-biotech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2020.json) |
| FinlandEnterprise Software & SaaS2025 | 3 | [`by-industry/finlandenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finlandenterprise-software-saas2025.json) |
| NetherlandsEnterprise Software & SaaS2025 | 3 | [`by-industry/netherlandsenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsenterprise-software-saas2025.json) |
| SingaporeFintech2020 | 3 | [`by-industry/singaporefintech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporefintech2020.json) |
| AustraliaEnterprise Software & SaaS2022 | 3 | [`by-industry/australiaenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2022.json) |
| AustraliaConsumerTech2025 | 3 | [`by-industry/australiaconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaconsumertech2025.json) |
| KoreaHealthTech & Biotech2025 | 3 | [`by-industry/koreahealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreahealthtech-biotech2025.json) |
| AustraliaIndustrials2026 | 3 | [`by-industry/australiaindustrials2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaindustrials2026.json) |
| IndiaMobility2024 | 3 | [`by-industry/indiamobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiamobility2024.json) |
| CanadaEnterprise Software & SaaS2026 | 3 | [`by-industry/canadaenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaenterprise-software-saas2026.json) |
| BrazilConsumerTech2024 | 3 | [`by-industry/brazilconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilconsumertech2024.json) |
| NetherlandsHealthTech & Biotech2019 | 3 | [`by-industry/netherlandshealthtech-biotech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandshealthtech-biotech2019.json) |
| SingaporeConsumerTech2023 | 3 | [`by-industry/singaporeconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2023.json) |
| SingaporeFintech2022 | 3 | [`by-industry/singaporefintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporefintech2022.json) |
| USFintech2020 | 3 | [`by-industry/usfintech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usfintech2020.json) |
| SwedenEnterprise Software & SaaS2024 | 3 | [`by-industry/swedenenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2024.json) |
| SwedenEnterprise Software & SaaS2020 | 3 | [`by-industry/swedenenterprise-software-saas2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2020.json) |
| IndiaEnterprise Software & SaaS2022 | 3 | [`by-industry/indiaenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaenterprise-software-saas2022.json) |
| USMobility2024 | 3 | [`by-industry/usmobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usmobility2024.json) |
| USIndustrials2025 | 3 | [`by-industry/usindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usindustrials2025.json) |
| DenmarkConsumerTech2024 | 3 | [`by-industry/denmarkconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkconsumertech2024.json) |
| USHealthTech & Biotech2022 | 3 | [`by-industry/ushealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ushealthtech-biotech2022.json) |
| SingaporeIndustrials2023 | 3 | [`by-industry/singaporeindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeindustrials2023.json) |
| KoreaConsumerTech2025 | 3 | [`by-industry/koreaconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaconsumertech2025.json) |
| CanadaEnterprise Software & SaaS2025 | 3 | [`by-industry/canadaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaenterprise-software-saas2025.json) |
| UKHealthTech & Biotech2023 | 3 | [`by-industry/ukhealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukhealthtech-biotech2023.json) |
| AustraliaHealthTech & Biotech2021 | 3 | [`by-industry/australiahealthtech-biotech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiahealthtech-biotech2021.json) |
| KenyaEnterprise Software & SaaS2022 | 3 | [`by-industry/kenyaenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyaenterprise-software-saas2022.json) |
| AustraliaConsumerTech2022 | 3 | [`by-industry/australiaconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaconsumertech2022.json) |
| IndiaConsumerTech2022 | 3 | [`by-industry/indiaconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaconsumertech2022.json) |
| NorwayEnergy & ClimateTech2020 | 3 | [`by-industry/norwayenergy-climatetech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayenergy-climatetech2020.json) |
| USFintech2022 | 3 | [`by-industry/usfintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usfintech2022.json) |
| AustraliaEnterprise Software & SaaS2026 | 3 | [`by-industry/australiaenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2026.json) |
| USFintech2023 | 3 | [`by-industry/usfintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usfintech2023.json) |
| NorwayEnergy & ClimateTech2023 | 3 | [`by-industry/norwayenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayenergy-climatetech2023.json) |
| AustraliaIndustrials2024 | 3 | [`by-industry/australiaindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaindustrials2024.json) |
| IndiaMobility2025 | 3 | [`by-industry/indiamobility2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiamobility2025.json) |
| DenmarkEnergy & ClimateTech2023 | 3 | [`by-industry/denmarkenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkenergy-climatetech2023.json) |
| JapanHealthTech & Biotech2025 | 3 | [`by-industry/japanhealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanhealthtech-biotech2025.json) |
| GermanyEnterprise Software & SaaS2025 | 3 | [`by-industry/germanyenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyenterprise-software-saas2025.json) |
| USIndustrials2024 | 3 | [`by-industry/usindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usindustrials2024.json) |
| NetherlandsEnterprise Software & SaaS2023 | 3 | [`by-industry/netherlandsenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsenterprise-software-saas2023.json) |
| AustraliaConsumerTech2020 | 3 | [`by-industry/australiaconsumertech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaconsumertech2020.json) |
| GermanyEnergy & ClimateTech2022 | 3 | [`by-industry/germanyenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyenergy-climatetech2022.json) |
| SingaporeEnterprise Software & SaaS2021 | 3 | [`by-industry/singaporeenterprise-software-saas2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2021.json) |
| AustraliaFintech2021 | 3 | [`by-industry/australiafintech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2021.json) |
| ConsumerTech2026 | 3 | [`by-industry/consumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumertech2026.json) |
| USEnterprise Software & SaaS2020 | 3 | [`by-industry/usenterprise-software-saas2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenterprise-software-saas2020.json) |
| Banking & Exchange | 3 | [`by-industry/banking-exchange.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/banking-exchange.json) |
| Talent Management | 3 | [`by-industry/talent-management.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/talent-management.json) |
| Gig Economy | 3 | [`by-industry/gig-economy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/gig-economy.json) |
| Vertical AI | 3 | [`by-industry/vertical-ai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vertical-ai.json) |
| Construction Tech | 3 | [`by-industry/construction-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/construction-tech.json) |
| Imaging Technologies | 3 | [`by-industry/imaging-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/imaging-technologies.json) |
| Deep Technology | 3 | [`by-industry/deep-technology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/deep-technology.json) |
| Travel/Events | 3 | [`by-industry/travel-events.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/travel-events.json) |
| Platform | 3 | [`by-industry/platform.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/platform.json) |
| Design, Fashion | 3 | [`by-industry/design-fashion.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/design-fashion.json) |
| Autonomous cars | 2 | [`by-industry/autonomous-cars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/autonomous-cars.json) |
| Coding Bootcamps | 2 | [`by-industry/coding-bootcamps.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/coding-bootcamps.json) |
| Referrals | 2 | [`by-industry/referrals.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/referrals.json) |
| Customization | 2 | [`by-industry/customization.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/customization.json) |
| Booking | 2 | [`by-industry/booking.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/booking.json) |
| Indoor Mapping | 2 | [`by-industry/indoor-mapping.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indoor-mapping.json) |
| Notifications | 2 | [`by-industry/notifications.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/notifications.json) |
| Small Modular Reactors | 2 | [`by-industry/small-modular-reactors.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/small-modular-reactors.json) |
| Conversational Banking | 2 | [`by-industry/conversational-banking.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/conversational-banking.json) |
| Cloud Gaming | 2 | [`by-industry/cloud-gaming.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cloud-gaming.json) |
| Vertical Farming | 2 | [`by-industry/vertical-farming.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vertical-farming.json) |
| VR Health | 2 | [`by-industry/vr-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vr-health.json) |
| Alternative Battery Tech | 2 | [`by-industry/alternative-battery-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/alternative-battery-tech.json) |
| Plant-based Meat | 2 | [`by-industry/plant-based-meat.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/plant-based-meat.json) |
| Cultivated Meat | 2 | [`by-industry/cultivated-meat.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cultivated-meat.json) |
| Election Tech | 2 | [`by-industry/election-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/election-tech.json) |
| IoT Security | 2 | [`by-industry/iot-security.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/iot-security.json) |
| Autonomous Shipping | 2 | [`by-industry/autonomous-shipping.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/autonomous-shipping.json) |
| DAO | 2 | [`by-industry/dao.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/dao.json) |
| Skincare | 2 | [`by-industry/skincare.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/skincare.json) |
| Saudi ArabiaEnterprise Software & SaaS2024 | 2 | [`by-industry/saudi-arabiaenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiaenterprise-software-saas2024.json) |
| UKDefence & Dual-Use2025 | 2 | [`by-industry/ukdefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukdefence-dual-use2025.json) |
| USReal Estate & PropTech2024 | 2 | [`by-industry/usreal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usreal-estate-proptech2024.json) |
| IndonesiaFintech2023 | 2 | [`by-industry/indonesiafintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiafintech2023.json) |
| IndiaDefence & Dual-Use2025 | 2 | [`by-industry/indiadefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiadefence-dual-use2025.json) |
| UKReal Estate & PropTech2024 | 2 | [`by-industry/ukreal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukreal-estate-proptech2024.json) |
| MalaysiaIndustrials2025 | 2 | [`by-industry/malaysiaindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiaindustrials2025.json) |
| IndonesiaHealthTech & Biotech2025 | 2 | [`by-industry/indonesiahealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiahealthtech-biotech2025.json) |
| FranceHealthTech & Biotech2024 | 2 | [`by-industry/francehealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/francehealthtech-biotech2024.json) |
| AustraliaEnterprise Software & SaaS2019 | 2 | [`by-industry/australiaenterprise-software-saas2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenterprise-software-saas2019.json) |
| JapanReal Estate & PropTech2025 | 2 | [`by-industry/japanreal-estate-proptech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanreal-estate-proptech2025.json) |
| BrazilEnterprise Software & SaaS2023 | 2 | [`by-industry/brazilenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilenterprise-software-saas2023.json) |
| UKReal Estate & PropTech2026 | 2 | [`by-industry/ukreal-estate-proptech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukreal-estate-proptech2026.json) |
| USConsumerTech2020 | 2 | [`by-industry/usconsumertech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usconsumertech2020.json) |
| UKHealthTech & Biotech2026 | 2 | [`by-industry/ukhealthtech-biotech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukhealthtech-biotech2026.json) |
| SingaporeEnterprise Software & SaaS2019 | 2 | [`by-industry/singaporeenterprise-software-saas2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2019.json) |
| VietnamFintech2025 | 2 | [`by-industry/vietnamfintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamfintech2025.json) |
| USHealthTech & Biotech2020 | 2 | [`by-industry/ushealthtech-biotech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ushealthtech-biotech2020.json) |
| AustraliaHealthTech & Biotech2023 | 2 | [`by-industry/australiahealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiahealthtech-biotech2023.json) |
| USReal Estate & PropTech2022 | 2 | [`by-industry/usreal-estate-proptech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usreal-estate-proptech2022.json) |
| GermanyEnterprise Software & SaaS2026 | 2 | [`by-industry/germanyenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyenterprise-software-saas2026.json) |
| VietnamConsumerTech2025 | 2 | [`by-industry/vietnamconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamconsumertech2025.json) |
| CanadaFintech2022 | 2 | [`by-industry/canadafintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadafintech2022.json) |
| AustraliaFintech2022 | 2 | [`by-industry/australiafintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2022.json) |
| DenmarkHealthTech & Biotech2025 | 2 | [`by-industry/denmarkhealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkhealthtech-biotech2025.json) |
| KenyaFintech2021 | 2 | [`by-industry/kenyafintech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyafintech2021.json) |
| USEnergy & ClimateTech2023 | 2 | [`by-industry/usenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenergy-climatetech2023.json) |
| SingaporeReal Estate & PropTech2022 | 2 | [`by-industry/singaporereal-estate-proptech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporereal-estate-proptech2022.json) |
| NetherlandsHealthTech & Biotech2024 | 2 | [`by-industry/netherlandshealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandshealthtech-biotech2024.json) |
| United Arab EmiratesConsumerTech2022 | 2 | [`by-industry/united-arab-emiratesconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesconsumertech2022.json) |
| VietnamEnterprise Software & SaaS2023 | 2 | [`by-industry/vietnamenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamenterprise-software-saas2023.json) |
| USConsumerTech2025 | 2 | [`by-industry/usconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usconsumertech2025.json) |
| IndiaHealthTech & Biotech2024 | 2 | [`by-industry/indiahealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiahealthtech-biotech2024.json) |
| USConsumerTech2021 | 2 | [`by-industry/usconsumertech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usconsumertech2021.json) |
| SwedenEnterprise Software & SaaS2019 | 2 | [`by-industry/swedenenterprise-software-saas2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2019.json) |
| NetherlandsEnterprise Software & SaaS2022 | 2 | [`by-industry/netherlandsenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsenterprise-software-saas2022.json) |
| SingaporeConsumerTech2019 | 2 | [`by-industry/singaporeconsumertech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2019.json) |
| GermanyEnterprise Software & SaaS2023 | 2 | [`by-industry/germanyenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyenterprise-software-saas2023.json) |
| GermanyHealthTech & Biotech2022 | 2 | [`by-industry/germanyhealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyhealthtech-biotech2022.json) |
| AustraliaDefence & Dual-Use2025 | 2 | [`by-industry/australiadefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiadefence-dual-use2025.json) |
| SingaporeEnterprise Software & SaaS2020 | 2 | [`by-industry/singaporeenterprise-software-saas2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2020.json) |
| CanadaFintech2025 | 2 | [`by-industry/canadafintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadafintech2025.json) |
| GermanyFintech2024 | 2 | [`by-industry/germanyfintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyfintech2024.json) |
| DenmarkFintech2022 | 2 | [`by-industry/denmarkfintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkfintech2022.json) |
| SwedenEnterprise Software & SaaS2026 | 2 | [`by-industry/swedenenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2026.json) |
| USFintech2021 | 2 | [`by-industry/usfintech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usfintech2021.json) |
| USMobility2025 | 2 | [`by-industry/usmobility2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usmobility2025.json) |
| BrazilIndustrials2023 | 2 | [`by-industry/brazilindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilindustrials2023.json) |
| Saudi ArabiaFintech2025 | 2 | [`by-industry/saudi-arabiafintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiafintech2025.json) |
| IndonesiaEnterprise Software & SaaS2022 | 2 | [`by-industry/indonesiaenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaenterprise-software-saas2022.json) |
| NetherlandsReal Estate & PropTech2023 | 2 | [`by-industry/netherlandsreal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsreal-estate-proptech2023.json) |
| SingaporeHealthTech & Biotech2023 | 2 | [`by-industry/singaporehealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2023.json) |
| UKEnergy & ClimateTech2023 | 2 | [`by-industry/ukenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenergy-climatetech2023.json) |
| Continental Europe (Amsterdam/Berlin)Enterprise Software & SaaS2024 | 2 | [`by-industry/continental-europe-amsterdam-berlin-enterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-enterprise-software-saas2024.json) |
| KoreaConsumerTech2024 | 2 | [`by-industry/koreaconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaconsumertech2024.json) |
| Fintech2026 | 2 | [`by-industry/fintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fintech2026.json) |
| CanadaHealthTech & Biotech2026 | 2 | [`by-industry/canadahealthtech-biotech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadahealthtech-biotech2026.json) |
| JapanConsumerTech2023 | 2 | [`by-industry/japanconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanconsumertech2023.json) |
| IndiaFintech2022 | 2 | [`by-industry/indiafintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiafintech2022.json) |
| DenmarkEnterprise Software & SaaS2024 | 2 | [`by-industry/denmarkenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkenterprise-software-saas2024.json) |
| NetherlandsConsumerTech2022 | 2 | [`by-industry/netherlandsconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsconsumertech2022.json) |
| JapanEnterprise Software & SaaS2025 | 2 | [`by-industry/japanenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanenterprise-software-saas2025.json) |
| DenmarkEnergy & ClimateTech2022 | 2 | [`by-industry/denmarkenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkenergy-climatetech2022.json) |
| NorwayEnterprise Software & SaaS2023 | 2 | [`by-industry/norwayenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayenterprise-software-saas2023.json) |
| NorwayFintech2024 | 2 | [`by-industry/norwayfintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayfintech2024.json) |
| SingaporeConsumerTech2024 | 2 | [`by-industry/singaporeconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2024.json) |
| Saudi ArabiaReal Estate & PropTech2024 | 2 | [`by-industry/saudi-arabiareal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiareal-estate-proptech2024.json) |
| IndonesiaHealthTech & Biotech2023 | 2 | [`by-industry/indonesiahealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiahealthtech-biotech2023.json) |
| SwedenEnterprise Software & SaaS2023 | 2 | [`by-industry/swedenenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2023.json) |
| UKFintech2020 | 2 | [`by-industry/ukfintech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukfintech2020.json) |
| IndiaEnergy & ClimateTech2024 | 2 | [`by-industry/indiaenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaenergy-climatetech2024.json) |
| NorwayFintech2021 | 2 | [`by-industry/norwayfintech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayfintech2021.json) |
| SingaporeEnterprise Software & SaaS2018 | 2 | [`by-industry/singaporeenterprise-software-saas2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenterprise-software-saas2018.json) |
| SingaporeFintech2025 | 2 | [`by-industry/singaporefintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporefintech2025.json) |
| JapanEnterprise Software & SaaS2026 | 2 | [`by-industry/japanenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanenterprise-software-saas2026.json) |
| KenyaFintech2025 | 2 | [`by-industry/kenyafintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyafintech2025.json) |
| GermanyHealthTech & Biotech2024 | 2 | [`by-industry/germanyhealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyhealthtech-biotech2024.json) |
| AustraliaEnergy & ClimateTech2020 | 2 | [`by-industry/australiaenergy-climatetech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenergy-climatetech2020.json) |
| GermanyIndustrials2024 | 2 | [`by-industry/germanyindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyindustrials2024.json) |
| UKConsumerTech2024 | 2 | [`by-industry/ukconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukconsumertech2024.json) |
| Enterprise Software & SaaS2025 | 2 | [`by-industry/enterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-software-saas2025.json) |
| UKReal Estate & PropTech2023 | 2 | [`by-industry/ukreal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukreal-estate-proptech2023.json) |
| United Arab EmiratesEnterprise Software & SaaS2026 | 2 | [`by-industry/united-arab-emiratesenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesenterprise-software-saas2026.json) |
| MalaysiaEnterprise Software & SaaS2026 | 2 | [`by-industry/malaysiaenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiaenterprise-software-saas2026.json) |
| Saudi ArabiaEnterprise Software & SaaS2025 | 2 | [`by-industry/saudi-arabiaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiaenterprise-software-saas2025.json) |
| KoreaIndustrials2023 | 2 | [`by-industry/koreaindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaindustrials2023.json) |
| HealthTech & Biotech2026 | 2 | [`by-industry/healthtech-biotech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthtech-biotech2026.json) |
| IndonesiaConsumerTech2024 | 2 | [`by-industry/indonesiaconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaconsumertech2024.json) |
| SingaporeEnergy & ClimateTech2022 | 2 | [`by-industry/singaporeenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenergy-climatetech2022.json) |
| FranceFintech2023 | 2 | [`by-industry/francefintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/francefintech2023.json) |
| Network Effects | 2 | [`by-industry/network-effects.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/network-effects.json) |
| Female Founders | 2 | [`by-industry/female-founders.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/female-founders.json) |
| Food / AgTech | 2 | [`by-industry/food-agtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/food-agtech.json) |
| Transportation / Mobility | 2 | [`by-industry/transportation-mobility.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/transportation-mobility.json) |
| Climate / Energy | 2 | [`by-industry/climate-energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/climate-energy.json) |
| Defense Technologies | 2 | [`by-industry/defense-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/defense-technologies.json) |
| Recycling | 2 | [`by-industry/recycling.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/recycling.json) |
| Real Estate Technologies | 2 | [`by-industry/real-estate-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/real-estate-technologies.json) |
| Accessibility Technologies | 2 | [`by-industry/accessibility-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/accessibility-technologies.json) |
| Art - Culture - Entertainment | 2 | [`by-industry/art-culture-entertainment.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/art-culture-entertainment.json) |
| Wearable Technologies | 2 | [`by-industry/wearable-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/wearable-technologies.json) |
| Clean Technology | 2 | [`by-industry/clean-technology.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/clean-technology.json) |
| Insurance Technologies | 2 | [`by-industry/insurance-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/insurance-technologies.json) |
| Pet | 2 | [`by-industry/pet.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/pet.json) |
| Maritime Technologies | 2 | [`by-industry/maritime-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/maritime-technologies.json) |
| AI, Healthcare | 2 | [`by-industry/ai-healthcare.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-healthcare.json) |
| AI, ESG | 2 | [`by-industry/ai-esg.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-esg.json) |
| AI, Fashion | 2 | [`by-industry/ai-fashion.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-fashion.json) |
| ESG | 2 | [`by-industry/esg.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/esg.json) |
| Advertisement, Software Development | 2 | [`by-industry/advertisement-software-development.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/advertisement-software-development.json) |
| Advertisement | 2 | [`by-industry/advertisement.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/advertisement.json) |
| E-commerce, SaaS | 2 | [`by-industry/e-commerce-saas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/e-commerce-saas.json) |
| Commerce, F&B | 2 | [`by-industry/commerce-f-b.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/commerce-f-b.json) |
| Agriculture, Agritech | 2 | [`by-industry/agriculture-agritech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/agriculture-agritech.json) |
| Proptech, Real Estate | 2 | [`by-industry/proptech-real-estate.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/proptech-real-estate.json) |
| B2B Software & Services | 2 | [`by-industry/b2b-software-services.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/b2b-software-services.json) |
| Mortgage tech | 1 | [`by-industry/mortgage-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/mortgage-tech.json) |
| Web 3.0/Crypto/Blockchain | 1 | [`by-industry/web-3-0-crypto-blockchain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/web-3-0-crypto-blockchain.json) |
| Smart Locks | 1 | [`by-industry/smart-locks.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-locks.json) |
| Cyber Insurance | 1 | [`by-industry/cyber-insurance.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cyber-insurance.json) |
| 3D Printed Foods | 1 | [`by-industry/3d-printed-foods.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/3d-printed-foods.json) |
| Lab-on-a-chip | 1 | [`by-industry/lab-on-a-chip.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/lab-on-a-chip.json) |
| Computational Storage | 1 | [`by-industry/computational-storage.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/computational-storage.json) |
| Batteryless IoT Sensors | 1 | [`by-industry/batteryless-iot-sensors.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/batteryless-iot-sensors.json) |
| Psychedelics | 1 | [`by-industry/psychedelics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/psychedelics.json) |
| Gardening | 1 | [`by-industry/gardening.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/gardening.json) |
| Art Trading Platforms | 1 | [`by-industry/art-trading-platforms.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/art-trading-platforms.json) |
| Clean Meat | 1 | [`by-industry/clean-meat.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/clean-meat.json) |
| Deepfake Detection | 1 | [`by-industry/deepfake-detection.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/deepfake-detection.json) |
| Lidar | 1 | [`by-industry/lidar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/lidar.json) |
| Livestock Health | 1 | [`by-industry/livestock-health.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/livestock-health.json) |
| Smart Waste Management | 1 | [`by-industry/smart-waste-management.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-waste-management.json) |
| Vaccines | 1 | [`by-industry/vaccines.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vaccines.json) |
| Exascale Computing | 1 | [`by-industry/exascale-computing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/exascale-computing.json) |
| Neuroinformatics | 1 | [`by-industry/neuroinformatics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/neuroinformatics.json) |
| Smart Grid | 1 | [`by-industry/smart-grid.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-grid.json) |
| CanadaConsumerTech2022 | 1 | [`by-industry/canadaconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaconsumertech2022.json) |
| VietnamEnergy & ClimateTech2023 | 1 | [`by-industry/vietnamenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamenergy-climatetech2023.json) |
| NorwayEnergy & ClimateTech2024 | 1 | [`by-industry/norwayenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayenergy-climatetech2024.json) |
| FinlandHealthTech & Biotech2025 | 1 | [`by-industry/finlandhealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finlandhealthtech-biotech2025.json) |
| USEnergy & ClimateTech2026 | 1 | [`by-industry/usenergy-climatetech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenergy-climatetech2026.json) |
| USHealthTech & Biotech2023 | 1 | [`by-industry/ushealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ushealthtech-biotech2023.json) |
| BrazilMobility2024 | 1 | [`by-industry/brazilmobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilmobility2024.json) |
| UKEnergy & ClimateTech2025 | 1 | [`by-industry/ukenergy-climatetech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenergy-climatetech2025.json) |
| IndiaHealthTech & Biotech2025 | 1 | [`by-industry/indiahealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiahealthtech-biotech2025.json) |
| IndiaMobility2021 | 1 | [`by-industry/indiamobility2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiamobility2021.json) |
| Saudi ArabiaIndustrials2024 | 1 | [`by-industry/saudi-arabiaindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiaindustrials2024.json) |
| CanadaReal Estate & PropTech2023 | 1 | [`by-industry/canadareal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadareal-estate-proptech2023.json) |
| SwedenEnergy & ClimateTech2019 | 1 | [`by-industry/swedenenergy-climatetech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenergy-climatetech2019.json) |
| NorwayMobility2024 | 1 | [`by-industry/norwaymobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwaymobility2024.json) |
| IndiaDefence & Dual-Use2026 | 1 | [`by-industry/indiadefence-dual-use2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiadefence-dual-use2026.json) |
| CanadaHealthTech & Biotech2025 | 1 | [`by-industry/canadahealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadahealthtech-biotech2025.json) |
| United Arab EmiratesMobility2025 | 1 | [`by-industry/united-arab-emiratesmobility2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesmobility2025.json) |
| VietnamEnterprise Software & SaaS2026 | 1 | [`by-industry/vietnamenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamenterprise-software-saas2026.json) |
| CanadaFintech2024 | 1 | [`by-industry/canadafintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadafintech2024.json) |
| AustraliaFintech2026 | 1 | [`by-industry/australiafintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2026.json) |
| KenyaConsumerTech2023 | 1 | [`by-industry/kenyaconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyaconsumertech2023.json) |
| CanadaReal Estate & PropTech2024 | 1 | [`by-industry/canadareal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadareal-estate-proptech2024.json) |
| BrazilConsumerTech2023 | 1 | [`by-industry/brazilconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilconsumertech2023.json) |
| NigeriaFintech2026 | 1 | [`by-industry/nigeriafintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nigeriafintech2026.json) |
| USHealthTech & Biotech2021 | 1 | [`by-industry/ushealthtech-biotech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ushealthtech-biotech2021.json) |
| NorwayEnterprise Software & SaaS2021 | 1 | [`by-industry/norwayenterprise-software-saas2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayenterprise-software-saas2021.json) |
| SwedenMobility2022 | 1 | [`by-industry/swedenmobility2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenmobility2022.json) |
| AustraliaMobility2025 | 1 | [`by-industry/australiamobility2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiamobility2025.json) |
| SwedenIndustrials2020 | 1 | [`by-industry/swedenindustrials2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenindustrials2020.json) |
| VietnamEnergy & ClimateTech2022 | 1 | [`by-industry/vietnamenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamenergy-climatetech2022.json) |
| CanadaConsumerTech2024 | 1 | [`by-industry/canadaconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaconsumertech2024.json) |
| AustraliaReal Estate & PropTech2021 | 1 | [`by-industry/australiareal-estate-proptech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiareal-estate-proptech2021.json) |
| AustraliaIndustrials2022 | 1 | [`by-industry/australiaindustrials2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaindustrials2022.json) |
| IndonesiaFintech2022 | 1 | [`by-industry/indonesiafintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiafintech2022.json) |
| CanadaIndustrials2025 | 1 | [`by-industry/canadaindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaindustrials2025.json) |
| SingaporeHealthTech & Biotech2024 | 1 | [`by-industry/singaporehealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2024.json) |
| United Arab EmiratesEnterprise Software & SaaS2025 | 1 | [`by-industry/united-arab-emiratesenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesenterprise-software-saas2025.json) |
| VietnamIndustrials2025 | 1 | [`by-industry/vietnamindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamindustrials2025.json) |
| United Arab EmiratesConsumerTech2025 | 1 | [`by-industry/united-arab-emiratesconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesconsumertech2025.json) |
| SwedenEnergy & ClimateTech2021 | 1 | [`by-industry/swedenenergy-climatetech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenergy-climatetech2021.json) |
| DenmarkReal Estate & PropTech2024 | 1 | [`by-industry/denmarkreal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkreal-estate-proptech2024.json) |
| MalaysiaConsumerTech2023 | 1 | [`by-industry/malaysiaconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiaconsumertech2023.json) |
| UKReal Estate & PropTech2019 | 1 | [`by-industry/ukreal-estate-proptech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukreal-estate-proptech2019.json) |
| IndiaConsumerTech2021 | 1 | [`by-industry/indiaconsumertech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaconsumertech2021.json) |
| MalaysiaReal Estate & PropTech2023 | 1 | [`by-industry/malaysiareal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiareal-estate-proptech2023.json) |
| USEnterprise Software & SaaS2026 | 1 | [`by-industry/usenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenterprise-software-saas2026.json) |
| GermanyConsumerTech2022 | 1 | [`by-industry/germanyconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyconsumertech2022.json) |
| SingaporeHealthTech & Biotech2022 | 1 | [`by-industry/singaporehealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2022.json) |
| SwedenReal Estate & PropTech2024 | 1 | [`by-industry/swedenreal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenreal-estate-proptech2024.json) |
| CanadaEnergy & ClimateTech2023 | 1 | [`by-industry/canadaenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaenergy-climatetech2023.json) |
| UKReal Estate & PropTech2022 | 1 | [`by-industry/ukreal-estate-proptech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukreal-estate-proptech2022.json) |
| SingaporeReal Estate & PropTech2018 | 1 | [`by-industry/singaporereal-estate-proptech2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporereal-estate-proptech2018.json) |
| KoreaEnergy & ClimateTech2024 | 1 | [`by-industry/koreaenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaenergy-climatetech2024.json) |
| SwedenFintech2024 | 1 | [`by-industry/swedenfintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenfintech2024.json) |
| NigeriaEnterprise Software & SaaS2025 | 1 | [`by-industry/nigeriaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nigeriaenterprise-software-saas2025.json) |
| HealthTech & Biotech2021 | 1 | [`by-industry/healthtech-biotech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthtech-biotech2021.json) |
| SingaporeConsumerTech2026 | 1 | [`by-industry/singaporeconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2026.json) |
| UKFintech2022 | 1 | [`by-industry/ukfintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukfintech2022.json) |
| IndiaMobility2026 | 1 | [`by-industry/indiamobility2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiamobility2026.json) |
| USDefence & Dual-Use2025 | 1 | [`by-industry/usdefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usdefence-dual-use2025.json) |
| SwedenEnergy & ClimateTech2020 | 1 | [`by-industry/swedenenergy-climatetech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenergy-climatetech2020.json) |
| Continental Europe (Amsterdam/Berlin)HealthTech & Biotech2024 | 1 | [`by-industry/continental-europe-amsterdam-berlin-healthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-healthtech-biotech2024.json) |
| AustraliaEnergy & ClimateTech2023 | 1 | [`by-industry/australiaenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenergy-climatetech2023.json) |
| SingaporeEnergy & ClimateTech2025 | 1 | [`by-industry/singaporeenergy-climatetech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenergy-climatetech2025.json) |
| UKIndustrials2026 | 1 | [`by-industry/ukindustrials2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukindustrials2026.json) |
| DenmarkMobility2024 | 1 | [`by-industry/denmarkmobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkmobility2024.json) |
| United Arab EmiratesConsumerTech2024 | 1 | [`by-industry/united-arab-emiratesconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesconsumertech2024.json) |
| AustraliaIndustrials2023 | 1 | [`by-industry/australiaindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaindustrials2023.json) |
| USIndustrials2022 | 1 | [`by-industry/usindustrials2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usindustrials2022.json) |
| NetherlandsFintech2023 | 1 | [`by-industry/netherlandsfintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsfintech2023.json) |
| UKMobility2023 | 1 | [`by-industry/ukmobility2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukmobility2023.json) |
| UKReal Estate & PropTech2021 | 1 | [`by-industry/ukreal-estate-proptech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukreal-estate-proptech2021.json) |
| NigeriaIndustrials2025 | 1 | [`by-industry/nigeriaindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nigeriaindustrials2025.json) |
| SingaporeHealthTech & Biotech2021 | 1 | [`by-industry/singaporehealthtech-biotech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2021.json) |
| KoreaFintech2023 | 1 | [`by-industry/koreafintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreafintech2023.json) |
| CanadaReal Estate & PropTech2025 | 1 | [`by-industry/canadareal-estate-proptech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadareal-estate-proptech2025.json) |
| SwedenConsumerTech2022 | 1 | [`by-industry/swedenconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenconsumertech2022.json) |
| UKFintech2021 | 1 | [`by-industry/ukfintech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukfintech2021.json) |
| United Arab EmiratesEnergy & ClimateTech2024 | 1 | [`by-industry/united-arab-emiratesenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesenergy-climatetech2024.json) |
| CanadaIndustrials2022 | 1 | [`by-industry/canadaindustrials2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaindustrials2022.json) |
| UKConsumerTech2020 | 1 | [`by-industry/ukconsumertech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukconsumertech2020.json) |
| FranceEnterprise Software & SaaS2024 | 1 | [`by-industry/franceenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/franceenterprise-software-saas2024.json) |
| MalaysiaReal Estate & PropTech2025 | 1 | [`by-industry/malaysiareal-estate-proptech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiareal-estate-proptech2025.json) |
| BrazilFintech2023 | 1 | [`by-industry/brazilfintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilfintech2023.json) |
| United Arab EmiratesFintech2025 | 1 | [`by-industry/united-arab-emiratesfintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesfintech2025.json) |
| FranceIndustrials2023 | 1 | [`by-industry/franceindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/franceindustrials2023.json) |
| NetherlandsEnergy & ClimateTech2022 | 1 | [`by-industry/netherlandsenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsenergy-climatetech2022.json) |
| JapanIndustrials2026 | 1 | [`by-industry/japanindustrials2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanindustrials2026.json) |
| SingaporeReal Estate & PropTech2019 | 1 | [`by-industry/singaporereal-estate-proptech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporereal-estate-proptech2019.json) |
| UKConsumerTech2019 | 1 | [`by-industry/ukconsumertech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukconsumertech2019.json) |
| IndiaReal Estate & PropTech2023 | 1 | [`by-industry/indiareal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiareal-estate-proptech2023.json) |
| USDefence & Dual-Use2022 | 1 | [`by-industry/usdefence-dual-use2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usdefence-dual-use2022.json) |
| UKConsumerTech2021 | 1 | [`by-industry/ukconsumertech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukconsumertech2021.json) |
| UKConsumerTech2025 | 1 | [`by-industry/ukconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukconsumertech2025.json) |
| KenyaConsumerTech2021 | 1 | [`by-industry/kenyaconsumertech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyaconsumertech2021.json) |
| DenmarkEnergy & ClimateTech2021 | 1 | [`by-industry/denmarkenergy-climatetech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkenergy-climatetech2021.json) |
| VietnamEnterprise Software & SaaS2022 | 1 | [`by-industry/vietnamenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamenterprise-software-saas2022.json) |
| Continental Europe (Amsterdam/Berlin)Enterprise Software & SaaS2023 | 1 | [`by-industry/continental-europe-amsterdam-berlin-enterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-enterprise-software-saas2023.json) |
| IndiaDefence & Dual-Use2023 | 1 | [`by-industry/indiadefence-dual-use2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiadefence-dual-use2023.json) |
| DenmarkEnterprise Software & SaaS2026 | 1 | [`by-industry/denmarkenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkenterprise-software-saas2026.json) |
| KenyaEnterprise Software & SaaS2023 | 1 | [`by-industry/kenyaenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyaenterprise-software-saas2023.json) |
| NorwayConsumerTech2026 | 1 | [`by-industry/norwayconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayconsumertech2026.json) |
| SingaporeEnergy & ClimateTech2021 | 1 | [`by-industry/singaporeenergy-climatetech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeenergy-climatetech2021.json) |
| KenyaIndustrials2023 | 1 | [`by-industry/kenyaindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyaindustrials2023.json) |
| UKHealthTech & Biotech2021 | 1 | [`by-industry/ukhealthtech-biotech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukhealthtech-biotech2021.json) |
| KoreaHealthTech & Biotech2022 | 1 | [`by-industry/koreahealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreahealthtech-biotech2022.json) |
| DenmarkHealthTech & Biotech2026 | 1 | [`by-industry/denmarkhealthtech-biotech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkhealthtech-biotech2026.json) |
| NetherlandsFintech2022 | 1 | [`by-industry/netherlandsfintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsfintech2022.json) |
| NetherlandsConsumerTech2024 | 1 | [`by-industry/netherlandsconsumertech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsconsumertech2024.json) |
| USFintech2026 | 1 | [`by-industry/usfintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usfintech2026.json) |
| IndonesiaReal Estate & PropTech2024 | 1 | [`by-industry/indonesiareal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiareal-estate-proptech2024.json) |
| JapanIndustrials2023 | 1 | [`by-industry/japanindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanindustrials2023.json) |
| SingaporeDefence & Dual-Use2025 | 1 | [`by-industry/singaporedefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporedefence-dual-use2025.json) |
| NorwayMobility2021 | 1 | [`by-industry/norwaymobility2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwaymobility2021.json) |
| SwedenConsumerTech2020 | 1 | [`by-industry/swedenconsumertech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenconsumertech2020.json) |
| MalaysiaHealthTech & Biotech2026 | 1 | [`by-industry/malaysiahealthtech-biotech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiahealthtech-biotech2026.json) |
| SwedenHealthTech & Biotech2022 | 1 | [`by-industry/swedenhealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenhealthtech-biotech2022.json) |
| United Arab EmiratesHealthTech & Biotech2024 | 1 | [`by-industry/united-arab-emirateshealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emirateshealthtech-biotech2024.json) |
| SingaporeMobility2020 | 1 | [`by-industry/singaporemobility2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporemobility2020.json) |
| AustraliaFintech2024 | 1 | [`by-industry/australiafintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2024.json) |
| IndonesiaMobility2024 | 1 | [`by-industry/indonesiamobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiamobility2024.json) |
| JapanMobility2025 | 1 | [`by-industry/japanmobility2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanmobility2025.json) |
| JapanReal Estate & PropTech2023 | 1 | [`by-industry/japanreal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanreal-estate-proptech2023.json) |
| UKEnergy & ClimateTech2026 | 1 | [`by-industry/ukenergy-climatetech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenergy-climatetech2026.json) |
| UKHealthTech & Biotech2022 | 1 | [`by-industry/ukhealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukhealthtech-biotech2022.json) |
| AustraliaHealthTech & Biotech2024 | 1 | [`by-industry/australiahealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiahealthtech-biotech2024.json) |
| MalaysiaHealthTech & Biotech2025 | 1 | [`by-industry/malaysiahealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiahealthtech-biotech2025.json) |
| UKMobility2025 | 1 | [`by-industry/ukmobility2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukmobility2025.json) |
| SingaporeIndustrials2025 | 1 | [`by-industry/singaporeindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeindustrials2025.json) |
| SingaporeMobility2022 | 1 | [`by-industry/singaporemobility2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporemobility2022.json) |
| CanadaConsumerTech2025 | 1 | [`by-industry/canadaconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaconsumertech2025.json) |
| United Arab EmiratesReal Estate & PropTech2025 | 1 | [`by-industry/united-arab-emiratesreal-estate-proptech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesreal-estate-proptech2025.json) |
| KenyaHealthTech & Biotech2025 | 1 | [`by-industry/kenyahealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyahealthtech-biotech2025.json) |
| IndonesiaFintech2024 | 1 | [`by-industry/indonesiafintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiafintech2024.json) |
| KenyaFintech2022 | 1 | [`by-industry/kenyafintech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyafintech2022.json) |
| USIndustrials2026 | 1 | [`by-industry/usindustrials2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usindustrials2026.json) |
| FranceEnterprise Software & SaaS2023 | 1 | [`by-industry/franceenterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/franceenterprise-software-saas2023.json) |
| BrazilMobility2023 | 1 | [`by-industry/brazilmobility2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilmobility2023.json) |
| MalaysiaEnterprise Software & SaaS2024 | 1 | [`by-industry/malaysiaenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiaenterprise-software-saas2024.json) |
| GermanyEnterprise Software & SaaS2022 | 1 | [`by-industry/germanyenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyenterprise-software-saas2022.json) |
| KenyaMobility2023 | 1 | [`by-industry/kenyamobility2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyamobility2023.json) |
| SwedenHealthTech & Biotech2024 | 1 | [`by-industry/swedenhealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenhealthtech-biotech2024.json) |
| USReal Estate & PropTech2023 | 1 | [`by-industry/usreal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usreal-estate-proptech2023.json) |
| UKIndustrials2024 | 1 | [`by-industry/ukindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukindustrials2024.json) |
| DenmarkIndustrials2025 | 1 | [`by-industry/denmarkindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkindustrials2025.json) |
| JapanDefence & Dual-Use2025 | 1 | [`by-industry/japandefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japandefence-dual-use2025.json) |
| AustraliaEnergy & ClimateTech2025 | 1 | [`by-industry/australiaenergy-climatetech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenergy-climatetech2025.json) |
| NorwayIndustrials2023 | 1 | [`by-industry/norwayindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayindustrials2023.json) |
| BrazilFintech2026 | 1 | [`by-industry/brazilfintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilfintech2026.json) |
| KoreaReal Estate & PropTech2025 | 1 | [`by-industry/koreareal-estate-proptech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreareal-estate-proptech2025.json) |
| NetherlandsHealthTech & Biotech2022 | 1 | [`by-industry/netherlandshealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandshealthtech-biotech2022.json) |
| SingaporeHealthTech & Biotech2026 | 1 | [`by-industry/singaporehealthtech-biotech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2026.json) |
| SingaporeConsumerTech2020 | 1 | [`by-industry/singaporeconsumertech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2020.json) |
| SwedenHealthTech & Biotech2021 | 1 | [`by-industry/swedenhealthtech-biotech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenhealthtech-biotech2021.json) |
| Continental Europe (Amsterdam/Berlin)Fintech2021 | 1 | [`by-industry/continental-europe-amsterdam-berlin-fintech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-fintech2021.json) |
| DenmarkIndustrials2022 | 1 | [`by-industry/denmarkindustrials2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkindustrials2022.json) |
| DenmarkHealthTech & Biotech2024 | 1 | [`by-industry/denmarkhealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkhealthtech-biotech2024.json) |
| NorwayReal Estate & PropTech2020 | 1 | [`by-industry/norwayreal-estate-proptech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayreal-estate-proptech2020.json) |
| CanadaEnergy & ClimateTech2024 | 1 | [`by-industry/canadaenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/canadaenergy-climatetech2024.json) |
| USEnergy & ClimateTech2020 | 1 | [`by-industry/usenergy-climatetech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenergy-climatetech2020.json) |
| FinlandConsumerTech2026 | 1 | [`by-industry/finlandconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finlandconsumertech2026.json) |
| Fintech2023 | 1 | [`by-industry/fintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fintech2023.json) |
| AustraliaReal Estate & PropTech2022 | 1 | [`by-industry/australiareal-estate-proptech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiareal-estate-proptech2022.json) |
| AustraliaReal Estate & PropTech2025 | 1 | [`by-industry/australiareal-estate-proptech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiareal-estate-proptech2025.json) |
| NetherlandsFintech2024 | 1 | [`by-industry/netherlandsfintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsfintech2024.json) |
| SingaporeFintech2019 | 1 | [`by-industry/singaporefintech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporefintech2019.json) |
| Continental Europe (Amsterdam/Berlin)ConsumerTech2026 | 1 | [`by-industry/continental-europe-amsterdam-berlin-consumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-consumertech2026.json) |
| NigeriaFintech2025 | 1 | [`by-industry/nigeriafintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nigeriafintech2025.json) |
| UKFintech2025 | 1 | [`by-industry/ukfintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukfintech2025.json) |
| Industrials2026 | 1 | [`by-industry/industrials2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/industrials2026.json) |
| AustraliaEnergy & ClimateTech2019 | 1 | [`by-industry/australiaenergy-climatetech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiaenergy-climatetech2019.json) |
| KoreaEnergy & ClimateTech2022 | 1 | [`by-industry/koreaenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaenergy-climatetech2022.json) |
| JapanIndustrials2025 | 1 | [`by-industry/japanindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanindustrials2025.json) |
| NorwayReal Estate & PropTech2022 | 1 | [`by-industry/norwayreal-estate-proptech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayreal-estate-proptech2022.json) |
| KoreaEnergy & ClimateTech2023 | 1 | [`by-industry/koreaenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaenergy-climatetech2023.json) |
| VietnamMobility2024 | 1 | [`by-industry/vietnammobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnammobility2024.json) |
| KenyaEnterprise Software & SaaS2025 | 1 | [`by-industry/kenyaenterprise-software-saas2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyaenterprise-software-saas2025.json) |
| JapanFintech2026 | 1 | [`by-industry/japanfintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanfintech2026.json) |
| United Arab EmiratesEnterprise Software & SaaS2024 | 1 | [`by-industry/united-arab-emiratesenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/united-arab-emiratesenterprise-software-saas2024.json) |
| AustraliaMobility2026 | 1 | [`by-industry/australiamobility2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiamobility2026.json) |
| Fintech2025 | 1 | [`by-industry/fintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/fintech2025.json) |
| GermanyEnergy & ClimateTech2024 | 1 | [`by-industry/germanyenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyenergy-climatetech2024.json) |
| MalaysiaConsumerTech2026 | 1 | [`by-industry/malaysiaconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiaconsumertech2026.json) |
| Saudi ArabiaConsumerTech2025 | 1 | [`by-industry/saudi-arabiaconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiaconsumertech2025.json) |
| KoreaEnterprise Software & SaaS2024 | 1 | [`by-industry/koreaenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreaenterprise-software-saas2024.json) |
| IndonesiaReal Estate & PropTech2022 | 1 | [`by-industry/indonesiareal-estate-proptech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiareal-estate-proptech2022.json) |
| VietnamHealthTech & Biotech2022 | 1 | [`by-industry/vietnamhealthtech-biotech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamhealthtech-biotech2022.json) |
| KoreaReal Estate & PropTech2023 | 1 | [`by-industry/koreareal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreareal-estate-proptech2023.json) |
| NorwayConsumerTech2020 | 1 | [`by-industry/norwayconsumertech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayconsumertech2020.json) |
| KoreaReal Estate & PropTech2024 | 1 | [`by-industry/koreareal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreareal-estate-proptech2024.json) |
| DenmarkConsumerTech2026 | 1 | [`by-industry/denmarkconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkconsumertech2026.json) |
| NetherlandsConsumerTech2023 | 1 | [`by-industry/netherlandsconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsconsumertech2023.json) |
| SingaporeMobility2024 | 1 | [`by-industry/singaporemobility2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporemobility2024.json) |
| FranceConsumerTech2023 | 1 | [`by-industry/franceconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/franceconsumertech2023.json) |
| KoreaDefence & Dual-Use2025 | 1 | [`by-industry/koreadefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreadefence-dual-use2025.json) |
| AustraliaReal Estate & PropTech2019 | 1 | [`by-industry/australiareal-estate-proptech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiareal-estate-proptech2019.json) |
| Continental Europe (Amsterdam/Berlin)Enterprise Software & SaaS2026 | 1 | [`by-industry/continental-europe-amsterdam-berlin-enterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-enterprise-software-saas2026.json) |
| GermanyIndustrials2023 | 1 | [`by-industry/germanyindustrials2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/germanyindustrials2023.json) |
| NorwayEnergy & ClimateTech2022 | 1 | [`by-industry/norwayenergy-climatetech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayenergy-climatetech2022.json) |
| NorwayConsumerTech2021 | 1 | [`by-industry/norwayconsumertech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayconsumertech2021.json) |
| JapanHealthTech & Biotech2026 | 1 | [`by-industry/japanhealthtech-biotech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanhealthtech-biotech2026.json) |
| VietnamEnterprise Software & SaaS2024 | 1 | [`by-industry/vietnamenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamenterprise-software-saas2024.json) |
| JapanEnterprise Software & SaaS2024 | 1 | [`by-industry/japanenterprise-software-saas2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanenterprise-software-saas2024.json) |
| SwedenFintech2025 | 1 | [`by-industry/swedenfintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenfintech2025.json) |
| IndiaReal Estate & PropTech2024 | 1 | [`by-industry/indiareal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiareal-estate-proptech2024.json) |
| NetherlandsFintech2021 | 1 | [`by-industry/netherlandsfintech2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsfintech2021.json) |
| Saudi ArabiaFintech2024 | 1 | [`by-industry/saudi-arabiafintech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiafintech2024.json) |
| SwedenEnergy & ClimateTech2025 | 1 | [`by-industry/swedenenergy-climatetech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenergy-climatetech2025.json) |
| NetherlandsEnterprise Software & SaaS2019 | 1 | [`by-industry/netherlandsenterprise-software-saas2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsenterprise-software-saas2019.json) |
| SingaporeHealthTech & Biotech2019 | 1 | [`by-industry/singaporehealthtech-biotech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2019.json) |
| NetherlandsDefence & Dual-Use2023 | 1 | [`by-industry/netherlandsdefence-dual-use2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsdefence-dual-use2023.json) |
| IndonesiaEnterprise Software & SaaS2018 | 1 | [`by-industry/indonesiaenterprise-software-saas2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaenterprise-software-saas2018.json) |
| IndiaHealthTech & Biotech2023 | 1 | [`by-industry/indiahealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiahealthtech-biotech2023.json) |
| SwedenEnterprise Software & SaaS2022 | 1 | [`by-industry/swedenenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenenterprise-software-saas2022.json) |
| Defence & Dual-Use2026 | 1 | [`by-industry/defence-dual-use2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/defence-dual-use2026.json) |
| BrazilHealthTech & Biotech2023 | 1 | [`by-industry/brazilhealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilhealthtech-biotech2023.json) |
| NetherlandsReal Estate & PropTech2024 | 1 | [`by-industry/netherlandsreal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsreal-estate-proptech2024.json) |
| NorwayConsumerTech2022 | 1 | [`by-industry/norwayconsumertech2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayconsumertech2022.json) |
| AustraliaReal Estate & PropTech2020 | 1 | [`by-industry/australiareal-estate-proptech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiareal-estate-proptech2020.json) |
| UKHealthTech & Biotech2024 | 1 | [`by-industry/ukhealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukhealthtech-biotech2024.json) |
| FranceHealthTech & Biotech2023 | 1 | [`by-industry/francehealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/francehealthtech-biotech2023.json) |
| NigeriaEnergy & ClimateTech2026 | 1 | [`by-industry/nigeriaenergy-climatetech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nigeriaenergy-climatetech2026.json) |
| AustraliaFintech2023 | 1 | [`by-industry/australiafintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2023.json) |
| NigeriaEnterprise Software & SaaS2026 | 1 | [`by-industry/nigeriaenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/nigeriaenterprise-software-saas2026.json) |
| SpainIndustrials2025 | 1 | [`by-industry/spainindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/spainindustrials2025.json) |
| FranceIndustrials2024 | 1 | [`by-industry/franceindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/franceindustrials2024.json) |
| SwedenConsumerTech2026 | 1 | [`by-industry/swedenconsumertech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenconsumertech2026.json) |
| NetherlandsIndustrials2020 | 1 | [`by-industry/netherlandsindustrials2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/netherlandsindustrials2020.json) |
| KenyaFintech2023 | 1 | [`by-industry/kenyafintech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyafintech2023.json) |
| SwedenFintech2020 | 1 | [`by-industry/swedenfintech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenfintech2020.json) |
| UKFintech2026 | 1 | [`by-industry/ukfintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukfintech2026.json) |
| IndiaIndustrials2025 | 1 | [`by-industry/indiaindustrials2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indiaindustrials2025.json) |
| KenyaConsumerTech2020 | 1 | [`by-industry/kenyaconsumertech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/kenyaconsumertech2020.json) |
| AustraliaReal Estate & PropTech2023 | 1 | [`by-industry/australiareal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiareal-estate-proptech2023.json) |
| FinlandIndustrials2024 | 1 | [`by-industry/finlandindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/finlandindustrials2024.json) |
| AustraliaFintech2019 | 1 | [`by-industry/australiafintech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2019.json) |
| JapanHealthTech & Biotech2024 | 1 | [`by-industry/japanhealthtech-biotech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanhealthtech-biotech2024.json) |
| UKEnterprise Software & SaaS2019 | 1 | [`by-industry/ukenterprise-software-saas2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ukenterprise-software-saas2019.json) |
| SwedenConsumerTech2025 | 1 | [`by-industry/swedenconsumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenconsumertech2025.json) |
| FranceEnergy & ClimateTech2023 | 1 | [`by-industry/franceenergy-climatetech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/franceenergy-climatetech2023.json) |
| DenmarkEnterprise Software & SaaS2022 | 1 | [`by-industry/denmarkenterprise-software-saas2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkenterprise-software-saas2022.json) |
| NorwayReal Estate & PropTech2023 | 1 | [`by-industry/norwayreal-estate-proptech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayreal-estate-proptech2023.json) |
| JapanFintech2025 | 1 | [`by-industry/japanfintech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanfintech2025.json) |
| DenmarkHealthTech & Biotech2023 | 1 | [`by-industry/denmarkhealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/denmarkhealthtech-biotech2023.json) |
| SpainIndustrials2024 | 1 | [`by-industry/spainindustrials2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/spainindustrials2024.json) |
| NorwayReal Estate & PropTech2024 | 1 | [`by-industry/norwayreal-estate-proptech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwayreal-estate-proptech2024.json) |
| Saudi ArabiaMobility2025 | 1 | [`by-industry/saudi-arabiamobility2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/saudi-arabiamobility2025.json) |
| VietnamConsumerTech2023 | 1 | [`by-industry/vietnamconsumertech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnamconsumertech2023.json) |
| VietnamMobility2022 | 1 | [`by-industry/vietnammobility2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vietnammobility2022.json) |
| KoreaMobility2023 | 1 | [`by-industry/koreamobility2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/koreamobility2023.json) |
| DEFAULTEnterprise Software & SaaS2026 | 1 | [`by-industry/defaultenterprise-software-saas2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/defaultenterprise-software-saas2026.json) |
| SwedenMobility2023 | 1 | [`by-industry/swedenmobility2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenmobility2023.json) |
| MalaysiaMobility2026 | 1 | [`by-industry/malaysiamobility2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/malaysiamobility2026.json) |
| IndonesiaEnergy & ClimateTech2024 | 1 | [`by-industry/indonesiaenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/indonesiaenergy-climatetech2024.json) |
| ConsumerTech2025 | 1 | [`by-industry/consumertech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumertech2025.json) |
| SwedenReal Estate & PropTech2019 | 1 | [`by-industry/swedenreal-estate-proptech2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/swedenreal-estate-proptech2019.json) |
| JapanHealthTech & Biotech2023 | 1 | [`by-industry/japanhealthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/japanhealthtech-biotech2023.json) |
| AustraliaFintech2020 | 1 | [`by-industry/australiafintech2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/australiafintech2020.json) |
| SingaporeConsumerTech2018 | 1 | [`by-industry/singaporeconsumertech2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporeconsumertech2018.json) |
| Continental Europe (Amsterdam/Berlin)HealthTech & Biotech2023 | 1 | [`by-industry/continental-europe-amsterdam-berlin-healthtech-biotech2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-healthtech-biotech2023.json) |
| Continental Europe (Amsterdam/Berlin)Fintech2026 | 1 | [`by-industry/continental-europe-amsterdam-berlin-fintech2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/continental-europe-amsterdam-berlin-fintech2026.json) |
| Enterprise Software & SaaS2023 | 1 | [`by-industry/enterprise-software-saas2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/enterprise-software-saas2023.json) |
| USEnergy & ClimateTech2025 | 1 | [`by-industry/usenergy-climatetech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/usenergy-climatetech2025.json) |
| SingaporeHealthTech & Biotech2025 | 1 | [`by-industry/singaporehealthtech-biotech2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/singaporehealthtech-biotech2025.json) |
| BrazilEnergy & ClimateTech2024 | 1 | [`by-industry/brazilenergy-climatetech2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/brazilenergy-climatetech2024.json) |
| NorwayDefence & Dual-Use2025 | 1 | [`by-industry/norwaydefence-dual-use2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/norwaydefence-dual-use2025.json) |
| Debt | 1 | [`by-industry/debt.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/debt.json) |
| CivicTech | 1 | [`by-industry/civictech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/civictech.json) |
| VR/AR | 1 | [`by-industry/vr-ar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/vr-ar.json) |
| Creator Platform/UGC | 1 | [`by-industry/creator-platform-ugc.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/creator-platform-ugc.json) |
| Consumer platform | 1 | [`by-industry/consumer-platform.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/consumer-platform.json) |
| Biotech / Pharma | 1 | [`by-industry/biotech-pharma.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biotech-pharma.json) |
| Social Innovation | 1 | [`by-industry/social-innovation.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/social-innovation.json) |
| Information Security | 1 | [`by-industry/information-security.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/information-security.json) |
| Legal Technologies | 1 | [`by-industry/legal-technologies.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/legal-technologies.json) |
| Unmanned Aerial Vehicles | 1 | [`by-industry/unmanned-aerial-vehicles.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/unmanned-aerial-vehicles.json) |
| Biotech, Agriculture | 1 | [`by-industry/biotech-agriculture.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biotech-agriculture.json) |
| Textile/Clothing | 1 | [`by-industry/textile-clothing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/textile-clothing.json) |
| Biotech, Healthtech | 1 | [`by-industry/biotech-healthtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/biotech-healthtech.json) |
| Retail/FMCG | 1 | [`by-industry/retail-fmcg.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/retail-fmcg.json) |
| Auto Tech | 1 | [`by-industry/auto-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/auto-tech.json) |
| Simulation/Modeling | 1 | [`by-industry/simulation-modeling.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/simulation-modeling.json) |
| Community Management | 1 | [`by-industry/community-management.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/community-management.json) |
| E-commerce, Marketing Tech | 1 | [`by-industry/e-commerce-marketing-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/e-commerce-marketing-tech.json) |
| Commerce, IP business, Logistics, SaaS | 1 | [`by-industry/commerce-ip-business-logistics-saas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/commerce-ip-business-logistics-saas.json) |
| AI, Foodtech | 1 | [`by-industry/ai-foodtech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-foodtech.json) |
| Platform, Medicaltech | 1 | [`by-industry/platform-medicaltech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/platform-medicaltech.json) |
| AI, Distribution, SaaS | 1 | [`by-industry/ai-distribution-saas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-distribution-saas.json) |
| Edu-Tech | 1 | [`by-industry/edu-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/edu-tech.json) |
| AI, ESG, Platform | 1 | [`by-industry/ai-esg-platform.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-esg-platform.json) |
| Digital Health, Able-Tech | 1 | [`by-industry/digital-health-able-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/digital-health-able-tech.json) |
| Others, Manufacturing | 1 | [`by-industry/others-manufacturing.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/others-manufacturing.json) |
| AI, Hardware | 1 | [`by-industry/ai-hardware.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-hardware.json) |
| AI, Entertainment | 1 | [`by-industry/ai-entertainment.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-entertainment.json) |
| Financials | 1 | [`by-industry/financials.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/financials.json) |
| AD Tech | 1 | [`by-industry/ad-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ad-tech.json) |
| E-commerce, Mobility | 1 | [`by-industry/e-commerce-mobility.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/e-commerce-mobility.json) |
| Beauty, Life Style | 1 | [`by-industry/beauty-life-style.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/beauty-life-style.json) |
| Logistics, Platform | 1 | [`by-industry/logistics-platform.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/logistics-platform.json) |
| Healthcare, Medifood | 1 | [`by-industry/healthcare-medifood.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/healthcare-medifood.json) |
| AI, Copywriting | 1 | [`by-industry/ai-copywriting.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-copywriting.json) |
| Bio, Pharmaceuticals | 1 | [`by-industry/bio-pharmaceuticals.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/bio-pharmaceuticals.json) |
| Smart Farm | 1 | [`by-industry/smart-farm.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/smart-farm.json) |
| Cosmetic | 1 | [`by-industry/cosmetic.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cosmetic.json) |
| E-commerce, Energy | 1 | [`by-industry/e-commerce-energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/e-commerce-energy.json) |
| Software | 1 | [`by-industry/software.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/software.json) |
| Sustainability, Energy | 1 | [`by-industry/sustainability-energy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/sustainability-energy.json) |
| HR tech, Human Resource, Proptech, Real Estate | 1 | [`by-industry/hr-tech-human-resource-proptech-real-estate.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/hr-tech-human-resource-proptech-real-estate.json) |
| Cybersecurity, E-Commerce | 1 | [`by-industry/cybersecurity-e-commerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/cybersecurity-e-commerce.json) |
| Entertainment, Media, Sports | 1 | [`by-industry/entertainment-media-sports.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/entertainment-media-sports.json) |
| Gaming/eSports | 1 | [`by-industry/gaming-esports.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/gaming-esports.json) |
| Data Analytics, E-Commerce | 1 | [`by-industry/data-analytics-e-commerce.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/data-analytics-e-commerce.json) |
| E-Commerce, Entertainment, Media, Sports | 1 | [`by-industry/e-commerce-entertainment-media-sports.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/e-commerce-entertainment-media-sports.json) |
| AI, SaaS | 1 | [`by-industry/ai-saas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/ai-saas.json) |
| Others, Data Analytics | 1 | [`by-industry/others-data-analytics.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/others-data-analytics.json) |
| Others, HR tech | 1 | [`by-industry/others-hr-tech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/others-hr-tech.json) |
| Education, Edutech | 1 | [`by-industry/education-edutech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/education-edutech.json) |
| Financial Services, Fintech | 1 | [`by-industry/financial-services-fintech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/financial-services-fintech.json) |
| Edutech | 1 | [`by-industry/edutech.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-industry/edutech.json) |

</details>

### 🌍 By region

<details>
<summary>104 world regions — <a href="https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/index.json">index.json</a></summary>

| Region | Companies | API |
|---|---|---|
| Americas | 5697 | [`by-region/americas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/americas.json) |
| United States of America | 4829 | [`by-region/united-states-of-america.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/united-states-of-america.json) |
| Asia | 3112 | [`by-region/asia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/asia.json) |
| Europe | 1027 | [`by-region/europe.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/europe.json) |
| North America | 902 | [`by-region/north-america.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/north-america.json) |
| EMEA | 824 | [`by-region/emea.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/emea.json) |
| Middle East & Africa | 284 | [`by-region/middle-east-africa.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/middle-east-africa.json) |
| South Asia | 264 | [`by-region/south-asia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/south-asia.json) |
| United Kingdom | 227 | [`by-region/united-kingdom.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/united-kingdom.json) |
| Canada | 218 | [`by-region/canada.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/canada.json) |
| India | 218 | [`by-region/india.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/india.json) |
| Latin America | 163 | [`by-region/latin-america.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/latin-america.json) |
| Middle East | 157 | [`by-region/middle-east.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/middle-east.json) |
| Unspecified | 118 | [`by-region/unspecified.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/unspecified.json) |
| North Asia | 110 | [`by-region/north-asia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/north-asia.json) |
| Africa | 107 | [`by-region/africa.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/africa.json) |
| Southeast Asia | 93 | [`by-region/southeast-asia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/southeast-asia.json) |
| France | 83 | [`by-region/france.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/france.json) |
| Mexico | 77 | [`by-region/mexico.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/mexico.json) |
| Oceania | 74 | [`by-region/oceania.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/oceania.json) |
| Remote | 74 | [`by-region/remote.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/remote.json) |
| Germany | 74 | [`by-region/germany.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/germany.json) |
| Brazil | 69 | [`by-region/brazil.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/brazil.json) |
| Singapore | 53 | [`by-region/singapore.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/singapore.json) |
| Nigeria | 44 | [`by-region/nigeria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/nigeria.json) |
| Israel | 35 | [`by-region/israel.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/israel.json) |
| Indonesia | 30 | [`by-region/indonesia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/indonesia.json) |
| Colombia | 28 | [`by-region/colombia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/colombia.json) |
| Spain | 23 | [`by-region/spain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/spain.json) |
| Sweden | 20 | [`by-region/sweden.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/sweden.json) |
| Argentina | 19 | [`by-region/argentina.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/argentina.json) |
| Netherlands | 18 | [`by-region/netherlands.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/netherlands.json) |
| Australia | 17 | [`by-region/australia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/australia.json) |
| United Arab Emirates | 17 | [`by-region/united-arab-emirates.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/united-arab-emirates.json) |
| Chile | 16 | [`by-region/chile.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/chile.json) |
| Switzerland | 15 | [`by-region/switzerland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/switzerland.json) |
| South Korea | 14 | [`by-region/south-korea.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/south-korea.json) |
| Denmark | 14 | [`by-region/denmark.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/denmark.json) |
| Egypt | 13 | [`by-region/egypt.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/egypt.json) |
| Australia & NZ | 13 | [`by-region/australia-nz.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/australia-nz.json) |
| Pakistan | 12 | [`by-region/pakistan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/pakistan.json) |
| Kenya | 10 | [`by-region/kenya.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/kenya.json) |
| Ireland | 8 | [`by-region/ireland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/ireland.json) |
| Philippines | 8 | [`by-region/philippines.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/philippines.json) |
| Malaysia | 8 | [`by-region/malaysia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/malaysia.json) |
| Peru | 8 | [`by-region/peru.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/peru.json) |
| Norway | 8 | [`by-region/norway.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/norway.json) |
| Hong Kong | 7 | [`by-region/hong-kong.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/hong-kong.json) |
| China | 7 | [`by-region/china.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/china.json) |
| Poland | 7 | [`by-region/poland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/poland.json) |
| Slovenia | 6 | [`by-region/slovenia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/slovenia.json) |
| Turkey | 6 | [`by-region/turkey.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/turkey.json) |
| Austria | 5 | [`by-region/austria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/austria.json) |
| Panama | 5 | [`by-region/panama.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/panama.json) |
| Vietnam | 5 | [`by-region/vietnam.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/vietnam.json) |
| Saudi Arabia | 4 | [`by-region/saudi-arabia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/saudi-arabia.json) |
| Ghana | 3 | [`by-region/ghana.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/ghana.json) |
| Morocco | 3 | [`by-region/morocco.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/morocco.json) |
| South Africa | 3 | [`by-region/south-africa.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/south-africa.json) |
| New Zealand | 3 | [`by-region/new-zealand.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/new-zealand.json) |
| Estonia | 3 | [`by-region/estonia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/estonia.json) |
| Belgium | 3 | [`by-region/belgium.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/belgium.json) |
| Finland | 3 | [`by-region/finland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/finland.json) |
| East Asia | 3 | [`by-region/east-asia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/east-asia.json) |
| Japan | 2 | [`by-region/japan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/japan.json) |
| Portugal | 2 | [`by-region/portugal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/portugal.json) |
| Czechia | 2 | [`by-region/czechia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/czechia.json) |
| Senegal | 2 | [`by-region/senegal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/senegal.json) |
| Ukraine | 2 | [`by-region/ukraine.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/ukraine.json) |
| Croatia | 2 | [`by-region/croatia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/croatia.json) |
| Italy | 2 | [`by-region/italy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/italy.json) |
| Romania | 2 | [`by-region/romania.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/romania.json) |
| Bulgaria | 2 | [`by-region/bulgaria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/bulgaria.json) |
| Georgia | 2 | [`by-region/georgia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/georgia.json) |
| Taiwan | 2 | [`by-region/taiwan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/taiwan.json) |
| Nepal | 1 | [`by-region/nepal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/nepal.json) |
| Bangladesh | 1 | [`by-region/bangladesh.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/bangladesh.json) |
| Russia | 1 | [`by-region/russia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/russia.json) |
| Hungary | 1 | [`by-region/hungary.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/hungary.json) |
| Latvia | 1 | [`by-region/latvia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/latvia.json) |
| Puerto Rico | 1 | [`by-region/puerto-rico.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/puerto-rico.json) |
| Iceland | 1 | [`by-region/iceland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/iceland.json) |
| Greece | 1 | [`by-region/greece.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/greece.json) |
| Iraq | 1 | [`by-region/iraq.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/iraq.json) |
| Kyrgyzstan | 1 | [`by-region/kyrgyzstan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/kyrgyzstan.json) |
| Tanzania | 1 | [`by-region/tanzania.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/tanzania.json) |
| Algeria | 1 | [`by-region/algeria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/algeria.json) |
| Lithuania | 1 | [`by-region/lithuania.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/lithuania.json) |
| Ivory Coast | 1 | [`by-region/ivory-coast.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/ivory-coast.json) |
| Zambia | 1 | [`by-region/zambia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/zambia.json) |
| Ecuador | 1 | [`by-region/ecuador.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/ecuador.json) |
| Cyprus | 1 | [`by-region/cyprus.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/cyprus.json) |
| Costa Rica | 1 | [`by-region/costa-rica.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/costa-rica.json) |
| Uganda | 1 | [`by-region/uganda.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/uganda.json) |
| Bahrain | 1 | [`by-region/bahrain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/bahrain.json) |
| Venezuela | 1 | [`by-region/venezuela.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/venezuela.json) |
| Jordan | 1 | [`by-region/jordan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/jordan.json) |
| Ethiopia | 1 | [`by-region/ethiopia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/ethiopia.json) |
| Uruguay | 1 | [`by-region/uruguay.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/uruguay.json) |
| Democratic Republic of the Congo | 1 | [`by-region/democratic-republic-of-the-congo.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/democratic-republic-of-the-congo.json) |
| Malta | 1 | [`by-region/malta.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/malta.json) |
| Cayman Islands | 1 | [`by-region/cayman-islands.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/cayman-islands.json) |
| Americas - United States | 1 | [`by-region/americas-united-states.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/americas-united-states.json) |
| Global | 1 | [`by-region/global.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-region/global.json) |

</details>

### 🗺️ By country

<details>
<summary>120 countries — <a href="https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/index.json">index.json</a></summary>

| Country | Companies | API |
|---|---|---|
| United States | 12221 | [`by-country/united-states.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/united-states.json) |
| Japan | 2851 | [`by-country/japan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/japan.json) |
| United Kingdom | 1236 | [`by-country/united-kingdom.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/united-kingdom.json) |
| Canada | 826 | [`by-country/canada.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/canada.json) |
| India | 520 | [`by-country/india.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/india.json) |
| Singapore | 484 | [`by-country/singapore.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/singapore.json) |
| Germany | 390 | [`by-country/germany.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/germany.json) |
| France | 371 | [`by-country/france.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/france.json) |
| South Korea | 364 | [`by-country/south-korea.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/south-korea.json) |
| Turkey | 272 | [`by-country/turkey.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/turkey.json) |
| Israel | 247 | [`by-country/israel.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/israel.json) |
| Australia | 237 | [`by-country/australia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/australia.json) |
| Mexico | 225 | [`by-country/mexico.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/mexico.json) |
| United Arab Emirates | 171 | [`by-country/united-arab-emirates.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/united-arab-emirates.json) |
| Netherlands | 135 | [`by-country/netherlands.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/netherlands.json) |
| Indonesia | 134 | [`by-country/indonesia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/indonesia.json) |
| Italy | 128 | [`by-country/italy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/italy.json) |
| Nigeria | 127 | [`by-country/nigeria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/nigeria.json) |
| Brazil | 126 | [`by-country/brazil.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/brazil.json) |
| Spain | 117 | [`by-country/spain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/spain.json) |
| China | 111 | [`by-country/china.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/china.json) |
| Saudi Arabia | 107 | [`by-country/saudi-arabia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/saudi-arabia.json) |
| Sweden | 105 | [`by-country/sweden.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/sweden.json) |
| Malaysia | 98 | [`by-country/malaysia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/malaysia.json) |
| Ireland | 81 | [`by-country/ireland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/ireland.json) |
| Norway | 80 | [`by-country/norway.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/norway.json) |
| Colombia | 77 | [`by-country/colombia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/colombia.json) |
| Egypt | 77 | [`by-country/egypt.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/egypt.json) |
| Denmark | 75 | [`by-country/denmark.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/denmark.json) |
| Argentina | 70 | [`by-country/argentina.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/argentina.json) |
| Switzerland | 66 | [`by-country/switzerland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/switzerland.json) |
| Hong Kong | 58 | [`by-country/hong-kong.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/hong-kong.json) |
| Kenya | 51 | [`by-country/kenya.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/kenya.json) |
| Taiwan | 49 | [`by-country/taiwan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/taiwan.json) |
| Chile | 47 | [`by-country/chile.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/chile.json) |
| Thailand | 47 | [`by-country/thailand.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/thailand.json) |
| Portugal | 46 | [`by-country/portugal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/portugal.json) |
| Finland | 43 | [`by-country/finland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/finland.json) |
| Pakistan | 43 | [`by-country/pakistan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/pakistan.json) |
| Vietnam | 40 | [`by-country/vietnam.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/vietnam.json) |
| Estonia | 34 | [`by-country/estonia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/estonia.json) |
| Philippines | 26 | [`by-country/philippines.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/philippines.json) |
| Austria | 25 | [`by-country/austria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/austria.json) |
| Poland | 24 | [`by-country/poland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/poland.json) |
| South Africa | 24 | [`by-country/south-africa.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/south-africa.json) |
| Peru | 24 | [`by-country/peru.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/peru.json) |
| Belgium | 22 | [`by-country/belgium.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/belgium.json) |
| Cayman Islands | 18 | [`by-country/cayman-islands.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/cayman-islands.json) |
| Jordan | 16 | [`by-country/jordan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/jordan.json) |
| New Zealand | 16 | [`by-country/new-zealand.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/new-zealand.json) |
| Lithuania | 16 | [`by-country/lithuania.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/lithuania.json) |
| Ghana | 13 | [`by-country/ghana.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/ghana.json) |
| Slovenia | 12 | [`by-country/slovenia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/slovenia.json) |
| Georgia | 11 | [`by-country/georgia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/georgia.json) |
| Romania | 11 | [`by-country/romania.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/romania.json) |
| Greece | 10 | [`by-country/greece.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/greece.json) |
| Morocco | 10 | [`by-country/morocco.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/morocco.json) |
| Ecuador | 8 | [`by-country/ecuador.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/ecuador.json) |
| Hungary | 8 | [`by-country/hungary.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/hungary.json) |
| Ukraine | 8 | [`by-country/ukraine.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/ukraine.json) |
| Czechia | 8 | [`by-country/czechia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/czechia.json) |
| Croatia | 8 | [`by-country/croatia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/croatia.json) |
| Armenia | 8 | [`by-country/armenia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/armenia.json) |
| Azerbaijan | 8 | [`by-country/azerbaijan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/azerbaijan.json) |
| Bangladesh | 7 | [`by-country/bangladesh.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/bangladesh.json) |
| Latvia | 7 | [`by-country/latvia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/latvia.json) |
| Bahrain | 7 | [`by-country/bahrain.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/bahrain.json) |
| British Virgin Islands | 7 | [`by-country/british-virgin-islands.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/british-virgin-islands.json) |
| Uruguay | 6 | [`by-country/uruguay.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/uruguay.json) |
| Bulgaria | 5 | [`by-country/bulgaria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/bulgaria.json) |
| Lebanon | 5 | [`by-country/lebanon.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/lebanon.json) |
| Panama | 5 | [`by-country/panama.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/panama.json) |
| Kuwait | 5 | [`by-country/kuwait.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/kuwait.json) |
| Uganda | 4 | [`by-country/uganda.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/uganda.json) |
| Jamaica | 4 | [`by-country/jamaica.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/jamaica.json) |
| Puerto Rico | 4 | [`by-country/puerto-rico.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/puerto-rico.json) |
| Russia | 4 | [`by-country/russia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/russia.json) |
| Kazakhstan | 4 | [`by-country/kazakhstan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/kazakhstan.json) |
| Iceland | 3 | [`by-country/iceland.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/iceland.json) |
| Luxembourg | 3 | [`by-country/luxembourg.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/luxembourg.json) |
| Tanzania | 3 | [`by-country/tanzania.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/tanzania.json) |
| Cameroon | 3 | [`by-country/cameroon.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/cameroon.json) |
| Senegal | 3 | [`by-country/senegal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/senegal.json) |
| Ivory Coast | 3 | [`by-country/ivory-coast.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/ivory-coast.json) |
| Cyprus | 3 | [`by-country/cyprus.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/cyprus.json) |
| Costa Rica | 3 | [`by-country/costa-rica.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/costa-rica.json) |
| Tunisia | 3 | [`by-country/tunisia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/tunisia.json) |
| Bolivia | 2 | [`by-country/bolivia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/bolivia.json) |
| North Macedonia | 2 | [`by-country/north-macedonia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/north-macedonia.json) |
| Trinidad and Tobago | 2 | [`by-country/trinidad-and-tobago.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/trinidad-and-tobago.json) |
| Ethiopia | 2 | [`by-country/ethiopia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/ethiopia.json) |
| Serbia | 2 | [`by-country/serbia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/serbia.json) |
| Oman | 2 | [`by-country/oman.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/oman.json) |
| Cambodia | 2 | [`by-country/cambodia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/cambodia.json) |
| Uzbekistan | 2 | [`by-country/uzbekistan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/uzbekistan.json) |
| Mongolia | 1 | [`by-country/mongolia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/mongolia.json) |
| Sri Lanka | 1 | [`by-country/sri-lanka.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/sri-lanka.json) |
| Kosovo | 1 | [`by-country/kosovo.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/kosovo.json) |
| Slovakia | 1 | [`by-country/slovakia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/slovakia.json) |
| Montenegro | 1 | [`by-country/montenegro.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/montenegro.json) |
| Benin | 1 | [`by-country/benin.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/benin.json) |
| Guernsey | 1 | [`by-country/guernsey.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/guernsey.json) |
| Nepal | 1 | [`by-country/nepal.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/nepal.json) |
| Iraq | 1 | [`by-country/iraq.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/iraq.json) |
| Kyrgyzstan | 1 | [`by-country/kyrgyzstan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/kyrgyzstan.json) |
| Algeria | 1 | [`by-country/algeria.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/algeria.json) |
| Zambia | 1 | [`by-country/zambia.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/zambia.json) |
| Venezuela | 1 | [`by-country/venezuela.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/venezuela.json) |
| Democratic Republic of the Congo | 1 | [`by-country/democratic-republic-of-the-congo.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/democratic-republic-of-the-congo.json) |
| Malta | 1 | [`by-country/malta.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/malta.json) |
| Dominican Republic | 1 | [`by-country/dominican-republic.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/dominican-republic.json) |
| Qatar | 1 | [`by-country/qatar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/qatar.json) |
| Palestine | 1 | [`by-country/palestine.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/palestine.json) |
| Myanmar | 1 | [`by-country/myanmar.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/myanmar.json) |
| Bermuda | 1 | [`by-country/bermuda.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/bermuda.json) |
| Togo | 1 | [`by-country/togo.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/togo.json) |
| Bahamas | 1 | [`by-country/bahamas.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/bahamas.json) |
| Mauritius | 1 | [`by-country/mauritius.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/mauritius.json) |
| El Salvador | 1 | [`by-country/el-salvador.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/el-salvador.json) |
| Isle of Man | 1 | [`by-country/isle-of-man.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-country/isle-of-man.json) |

</details>

### 🏷️ By program

<details>
<summary>504 accelerator programs — <a href="https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/index.json">index.json</a></summary>

| Program | Companies | API |
|---|---|---|
| Plug and Play | 5668 | [`by-program/plug-and-play.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/plug-and-play.json) |
| 500 Global | 1403 | [`by-program/500-global.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/500-global.json) |
| Antler | 1119 | [`by-program/antler.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/antler.json) |
| Entrepreneur First | 546 | [`by-program/entrepreneur-first.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/entrepreneur-first.json) |
| YC Winter 2022 | 401 | [`by-program/yc-winter-2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2022.json) |
| YC Summer 2021 | 390 | [`by-program/yc-summer-2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2021.json) |
| YC Winter 2021 | 337 | [`by-program/yc-winter-2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2021.json) |
| Techstars New York City Accelerator | 279 | [`by-program/techstars-new-york-city-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-new-york-city-accelerator.json) |
| YC Winter 2023 | 275 | [`by-program/yc-winter-2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2023.json) |
| YC Summer 2024 | 251 | [`by-program/yc-summer-2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2024.json) |
| YC Winter 2024 | 250 | [`by-program/yc-winter-2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2024.json) |
| YC Fall 2026 | 243 | [`by-program/yc-fall-2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-fall-2026.json) |
| Techstars Boston Accelerator | 240 | [`by-program/techstars-boston-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-boston-accelerator.json) |
| YC Summer 2022 | 235 | [`by-program/yc-summer-2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2022.json) |
| YC Winter 2020 | 229 | [`by-program/yc-winter-2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2020.json) |
| İTÜ Çekirdek | 229 | [`by-program/i-t-ekirdek.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/i-t-ekirdek.json) |
| YC Summer 2026 | 227 | [`by-program/yc-summer-2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2026.json) |
| YC Summer 2023 | 223 | [`by-program/yc-summer-2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2023.json) |
| Techstars Boulder Accelerator | 216 | [`by-program/techstars-boulder-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-boulder-accelerator.json) |
| YC Summer 2020 | 209 | [`by-program/yc-summer-2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2020.json) |
| YC Winter 2026 | 200 | [`by-program/yc-winter-2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2026.json) |
| YC Spring 2026 | 195 | [`by-program/yc-spring-2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-spring-2026.json) |
| YC Winter 2019 | 194 | [`by-program/yc-winter-2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2019.json) |
| Techstars London Accelerator | 178 | [`by-program/techstars-london-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-london-accelerator.json) |
| YC Summer 2019 | 175 | [`by-program/yc-summer-2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2019.json) |
| YC Summer 2025 | 173 | [`by-program/yc-summer-2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2025.json) |
| YC Winter 2025 | 167 | [`by-program/yc-winter-2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2025.json) |
| Techstars Seattle Accelerator | 165 | [`by-program/techstars-seattle-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-seattle-accelerator.json) |
| YC Fall 2025 | 147 | [`by-program/yc-fall-2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-fall-2025.json) |
| YC Winter 2018 | 146 | [`by-program/yc-winter-2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2018.json) |
| YC Spring 2025 | 146 | [`by-program/yc-spring-2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-spring-2025.json) |
| Techstars Austin Accelerator | 138 | [`by-program/techstars-austin-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-austin-accelerator.json) |
| YC Summer 2018 | 131 | [`by-program/yc-summer-2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2018.json) |
| Techstars Berlin Accelerator | 129 | [`by-program/techstars-berlin-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-berlin-accelerator.json) |
| YC Summer 2017 | 125 | [`by-program/yc-summer-2017.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2017.json) |
| YC Winter 2016 | 122 | [`by-program/yc-winter-2016.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2016.json) |
| Techstars Anywhere Accelerator | 120 | [`by-program/techstars-anywhere-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-anywhere-accelerator.json) |
| Techstars Chicago City Accelerator | 116 | [`by-program/techstars-chicago-city-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-chicago-city-accelerator.json) |
| YC Winter 2017 | 116 | [`by-program/yc-winter-2017.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2017.json) |
| Techstars Space Accelerator | 110 | [`by-program/techstars-space-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-space-accelerator.json) |
| YC Winter 2015 | 110 | [`by-program/yc-winter-2015.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2015.json) |
| YC Summer 2015 | 105 | [`by-program/yc-summer-2015.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2015.json) |
| Techstars Toronto Accelerator | 102 | [`by-program/techstars-toronto-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-toronto-accelerator.json) |
| YC Summer 2016 | 102 | [`by-program/yc-summer-2016.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2016.json) |
| Founder Institute | 101 | [`by-program/founder-institute.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-institute.json) |
| YC Fall 2024 | 94 | [`by-program/yc-fall-2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-fall-2024.json) |
| Techstars Future of Food Powered by Ecolab | 92 | [`by-program/techstars-future-of-food-powered-by-ecolab.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-future-of-food-powered-by-ecolab.json) |
| Techstars Atlanta powered by Cox Enterprises | 86 | [`by-program/techstars-atlanta-powered-by-cox-enterprises.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-atlanta-powered-by-cox-enterprises.json) |
| YC Summer 2012 | 83 | [`by-program/yc-summer-2012.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2012.json) |
| Techstars Tel Aviv Accelerator | 80 | [`by-program/techstars-tel-aviv-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-tel-aviv-accelerator.json) |
| a16z speedrun SR007 | 80 | [`by-program/a16z-speedrun-sr007.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/a16z-speedrun-sr007.json) |
| Build in Tulsa Techstars Accelerator | 79 | [`by-program/build-in-tulsa-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/build-in-tulsa-techstars-accelerator.json) |
| YC Summer 2014 | 78 | [`by-program/yc-summer-2014.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2014.json) |
| YC Winter 2014 | 74 | [`by-program/yc-winter-2014.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2014.json) |
| London Barclays Accelerator, powered by Techstars | 72 | [`by-program/london-barclays-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/london-barclays-accelerator-powered-by-techstars.json) |
| Techstars Music Accelerator | 71 | [`by-program/techstars-music-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-music-accelerator.json) |
| Sustainability Paris Techstars Accelerator | 69 | [`by-program/sustainability-paris-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sustainability-paris-techstars-accelerator.json) |
| Techstars Alabama EnergyTech Accelerator | 67 | [`by-program/techstars-alabama-energytech-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-alabama-energytech-accelerator.json) |
| Techstars Workforce Development Accelerator | 67 | [`by-program/techstars-workforce-development-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-workforce-development-accelerator.json) |
| Techstars Sports Accelerator Powered by Indy | 67 | [`by-program/techstars-sports-accelerator-powered-by-indy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-sports-accelerator-powered-by-indy.json) |
| Techstars Transformative World Torino | 66 | [`by-program/techstars-transformative-world-torino.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-transformative-world-torino.json) |
| YC Winter 2012 | 66 | [`by-program/yc-winter-2012.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2012.json) |
| Techstars Detroit powered by J.P. Morgan | 60 | [`by-program/techstars-detroit-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-detroit-powered-by-j-p-morgan.json) |
| Techstars Chicago powered by J.P. Morgan | 60 | [`by-program/techstars-chicago-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-chicago-powered-by-j-p-morgan.json) |
| YC Summer 2011 | 60 | [`by-program/yc-summer-2011.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2011.json) |
| a16z speedrun SR006 | 60 | [`by-program/a16z-speedrun-sr006.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/a16z-speedrun-sr006.json) |
| Techstars Miami powered by J.P. Morgan | 59 | [`by-program/techstars-miami-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-miami-powered-by-j-p-morgan.json) |
| a16z speedrun SR005 | 59 | [`by-program/a16z-speedrun-sr005.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/a16z-speedrun-sr005.json) |
| New York Barclays Accelerator, powered by Techstars | 57 | [`by-program/new-york-barclays-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/new-york-barclays-accelerator-powered-by-techstars.json) |
| ABN AMRO & Techstars Future of Finance Accelerator | 57 | [`by-program/abn-amro-techstars-future-of-finance-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/abn-amro-techstars-future-of-finance-accelerator.json) |
| Techstars Atlanta powered by J.P. Morgan | 56 | [`by-program/techstars-atlanta-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-atlanta-powered-by-j-p-morgan.json) |
| Comcast NBCUniversal LIFT Labs Accelerator Powered by Techstars | 55 | [`by-program/comcast-nbcuniversal-lift-labs-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/comcast-nbcuniversal-lift-labs-accelerator-powered-by-techstars.json) |
| Techstars Detroit Accelerator | 54 | [`by-program/techstars-detroit-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-detroit-accelerator.json) |
| Techstars Washington DC powered by J.P. Morgan | 53 | [`by-program/techstars-washington-dc-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-washington-dc-powered-by-j-p-morgan.json) |
| YC Summer 2013 | 52 | [`by-program/yc-summer-2013.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2013.json) |
| Techstars Columbus Powered by The Ohio State University | 50 | [`by-program/techstars-columbus-powered-by-the-ohio-state-university.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-columbus-powered-by-the-ohio-state-university.json) |
| Techstars Los Angeles powered by J.P. Morgan | 49 | [`by-program/techstars-los-angeles-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-los-angeles-powered-by-j-p-morgan.json) |
| Techstars New York City powered by J.P. Morgan | 49 | [`by-program/techstars-new-york-city-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-new-york-city-powered-by-j-p-morgan.json) |
| Techstars Oakland powered by J.P. Morgan | 48 | [`by-program/techstars-oakland-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-oakland-powered-by-j-p-morgan.json) |
| YC Winter 2013 | 47 | [`by-program/yc-winter-2013.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2013.json) |
| YC Winter 2011 | 45 | [`by-program/yc-winter-2011.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2011.json) |
| Techstars Cloud | 44 | [`by-program/techstars-cloud.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-cloud.json) |
| Techstars Impact powered by Cox Enterprises | 44 | [`by-program/techstars-impact-powered-by-cox-enterprises.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-impact-powered-by-cox-enterprises.json) |
| Equinor & Techstars Energy Accelerator | 43 | [`by-program/equinor-techstars-energy-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/equinor-techstars-energy-accelerator.json) |
| Distro 1 | 43 | [`by-program/distro-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/distro-1.json) |
| a16z speedrun SR004 | 42 | [`by-program/a16z-speedrun-sr004.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/a16z-speedrun-sr004.json) |
| Techstars Montréal AI Accelerator | 41 | [`by-program/techstars-montr-al-ai-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-montr-al-ai-accelerator.json) |
| METRO Accelerator for Hospitality powered by Techstars | 41 | [`by-program/metro-accelerator-for-hospitality-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/metro-accelerator-for-hospitality-powered-by-techstars.json) |
| Techstars Kansas City Accelerator | 40 | [`by-program/techstars-kansas-city-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-kansas-city-accelerator.json) |
| SparkLabs | 40 | [`by-program/sparklabs.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs.json) |
| STANLEY+Techstars Accelerator | 39 | [`by-program/stanley-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/stanley-techstars-accelerator.json) |
| Barclays Accelerator, Powered by Techstars - Tel Aviv | 38 | [`by-program/barclays-accelerator-powered-by-techstars-tel-aviv.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/barclays-accelerator-powered-by-techstars-tel-aviv.json) |
| Techstars Tokyo Accelerator | 37 | [`by-program/techstars-tokyo-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-tokyo-accelerator.json) |
| Techstars Healthcare, in partnership with Cedars-Sinai | 36 | [`by-program/techstars-healthcare-in-partnership-with-cedars-sinai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-healthcare-in-partnership-with-cedars-sinai.json) |
| Techstars Tech Central Sydney powered by NSW Government | 36 | [`by-program/techstars-tech-central-sydney-powered-by-nsw-government.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-tech-central-sydney-powered-by-nsw-government.json) |
| YC Summer 2010 | 36 | [`by-program/yc-summer-2010.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2010.json) |
| YC Winter 2027 | 35 | [`by-program/yc-winter-2027.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2027.json) |
| Techstars AI Health Baltimore | 32 | [`by-program/techstars-ai-health-baltimore.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-ai-health-baltimore.json) |
| a16z speedrun SR003 | 32 | [`by-program/a16z-speedrun-sr003.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/a16z-speedrun-sr003.json) |
| Techstars Paris Accelerator | 31 | [`by-program/techstars-paris-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-paris-accelerator.json) |
| Techstars Physical Health Fort Worth | 31 | [`by-program/techstars-physical-health-fort-worth.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-physical-health-fort-worth.json) |
| Techstars Web3 Accelerator | 31 | [`by-program/techstars-web3-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-web3-accelerator.json) |
| Techstars Iowa Accelerator | 30 | [`by-program/techstars-iowa-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-iowa-accelerator.json) |
| Air Force Accelerator Powered by Techstars | 30 | [`by-program/air-force-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/air-force-accelerator-powered-by-techstars.json) |
| Techstars Future of Longevity Accelerator | 30 | [`by-program/techstars-future-of-longevity-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-future-of-longevity-accelerator.json) |
| UnitedHealthcare Accelerator Powered by Techstars | 30 | [`by-program/unitedhealthcare-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/unitedhealthcare-accelerator-powered-by-techstars.json) |
| Techstars Sustainability in Partnership with The Nature Conservancy | 30 | [`by-program/techstars-sustainability-in-partnership-with-the-nature-conservancy.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-sustainability-in-partnership-with-the-nature-conservancy.json) |
| The Minnesota Twins Accelerator by Techstars | 30 | [`by-program/the-minnesota-twins-accelerator-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/the-minnesota-twins-accelerator-by-techstars.json) |
| Techstars San Diego powered by San Diego State University | 30 | [`by-program/techstars-san-diego-powered-by-san-diego-state-university.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-san-diego-powered-by-san-diego-state-university.json) |
| MetLife Digital Accelerator powered by Techstars | 29 | [`by-program/metlife-digital-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/metlife-digital-accelerator-powered-by-techstars.json) |
| Techstars & Western Union Accelerator | 29 | [`by-program/techstars-western-union-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-western-union-accelerator.json) |
| Sprint Accelerator, powered by Techstars | 29 | [`by-program/sprint-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sprint-accelerator-powered-by-techstars.json) |
| Techstars Bangalore Accelerator | 29 | [`by-program/techstars-bangalore-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-bangalore-accelerator.json) |
| Alchemist Class 41 | 29 | [`by-program/alchemist-class-41.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-41.json) |
| Techstars Retail Accelerator, in partnership with Target | 28 | [`by-program/techstars-retail-accelerator-in-partnership-with-target.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-retail-accelerator-in-partnership-with-target.json) |
| Techstars Starburst Space Accelerator | 28 | [`by-program/techstars-starburst-space-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-starburst-space-accelerator.json) |
| Techstars Economic Mobility Powered by Samvid Ventures | 28 | [`by-program/techstars-economic-mobility-powered-by-samvid-ventures.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-economic-mobility-powered-by-samvid-ventures.json) |
| Techstars Industries of the Future Accelerator | 28 | [`by-program/techstars-industries-of-the-future-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-industries-of-the-future-accelerator.json) |
| GA 18 | 28 | [`by-program/ga-18.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-18.json) |
| Alexa Accelerator, Powered by Techstars | 27 | [`by-program/alexa-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alexa-accelerator-powered-by-techstars.json) |
| The Heritage Group Accelerator powered by Techstars | 27 | [`by-program/the-heritage-group-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/the-heritage-group-accelerator-powered-by-techstars.json) |
| Techstars Equitech Accelerator | 27 | [`by-program/techstars-equitech-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-equitech-accelerator.json) |
| YC Winter 2010 | 27 | [`by-program/yc-winter-2010.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2010.json) |
| GA 16 | 27 | [`by-program/ga-16.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-16.json) |
| GA 17 | 27 | [`by-program/ga-17.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-17.json) |
| YC Summer 2009 | 26 | [`by-program/yc-summer-2009.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2009.json) |
| GA 15 | 26 | [`by-program/ga-15.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-15.json) |
| GA 25 | 26 | [`by-program/ga-25.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-25.json) |
| GA 20 | 26 | [`by-program/ga-20.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-20.json) |
| Eastern Pacific Accelerator Powered by Techstars | 25 | [`by-program/eastern-pacific-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/eastern-pacific-accelerator-powered-by-techstars.json) |
| GA 27 | 25 | [`by-program/ga-27.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-27.json) |
| a16z speedrun SR001 | 25 | [`by-program/a16z-speedrun-sr001.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/a16z-speedrun-sr001.json) |
| a16z speedrun SR002 | 25 | [`by-program/a16z-speedrun-sr002.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/a16z-speedrun-sr002.json) |
| Techstars Healthcare sponsored by Cedars-Sinai, Point32Health, UCI Health, and UnitedHealthcare | 24 | [`by-program/techstars-healthcare-sponsored-by-cedars-sinai-point32health-uci-health-and-unitedhealthcare.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-healthcare-sponsored-by-cedars-sinai-point32health-uci-health-and-unitedhealthcare.json) |
| ARM Labs Lagos Techstars Accelerator | 24 | [`by-program/arm-labs-lagos-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/arm-labs-lagos-techstars-accelerator.json) |
| HAX Seed 2024 | 24 | [`by-program/hax-seed-2024.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-seed-2024.json) |
| Techstars Payments Powered by Stellar and MoneyGram | 23 | [`by-program/techstars-payments-powered-by-stellar-and-moneygram.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-payments-powered-by-stellar-and-moneygram.json) |
| GA 19 | 23 | [`by-program/ga-19.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-19.json) |
| HAX Seed 2023 | 23 | [`by-program/hax-seed-2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-seed-2023.json) |
| Techstars IoT Accelerator | 22 | [`by-program/techstars-iot-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-iot-accelerator.json) |
| The Riyadh Techstars Accelerator | 22 | [`by-program/the-riyadh-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/the-riyadh-techstars-accelerator.json) |
| Stockholm Techstars Accelerator | 22 | [`by-program/stockholm-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/stockholm-techstars-accelerator.json) |
| YC Summer 2008 | 22 | [`by-program/yc-summer-2008.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2008.json) |
| R/GA Accelerator, powered by Techstars | 21 | [`by-program/r-ga-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/r-ga-accelerator-powered-by-techstars.json) |
| Kaplan EdTech Accelerator, powered by Techstars | 21 | [`by-program/kaplan-edtech-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/kaplan-edtech-accelerator-powered-by-techstars.json) |
| Barclays Accelerator, Powered by Techstars - Cape Town | 21 | [`by-program/barclays-accelerator-powered-by-techstars-cape-town.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/barclays-accelerator-powered-by-techstars-cape-town.json) |
| Techstars San Francisco | 21 | [`by-program/techstars-san-francisco.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-san-francisco.json) |
| Techstars New Orleans Powered by J.P. Morgan | 21 | [`by-program/techstars-new-orleans-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-new-orleans-powered-by-j-p-morgan.json) |
| YC Winter 2008 | 21 | [`by-program/yc-winter-2008.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2008.json) |
| Orbit Startups 2022 | 21 | [`by-program/orbit-startups-2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-2022.json) |
| Techstars Lisbon in Partnership with Semapa Next | 20 | [`by-program/techstars-lisbon-in-partnership-with-semapa-next.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-lisbon-in-partnership-with-semapa-next.json) |
| The Roux Institute Techstars Accelerator | 20 | [`by-program/the-roux-institute-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/the-roux-institute-techstars-accelerator.json) |
| Techstars Hub71 Accelerator | 20 | [`by-program/techstars-hub71-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-hub71-accelerator.json) |
| SAP.iO Foundry, Powered by Techstars Accelerator | 20 | [`by-program/sap-io-foundry-powered-by-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sap-io-foundry-powered-by-techstars-accelerator.json) |
| Techstars SportsTech Melbourne Accelerator | 20 | [`by-program/techstars-sportstech-melbourne-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-sportstech-melbourne-accelerator.json) |
| The Arcadis City of 2030 Accelerator Powered by Techstars | 20 | [`by-program/the-arcadis-city-of-2030-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/the-arcadis-city-of-2030-accelerator-powered-by-techstars.json) |
| BSH Future Home Accelerator Powered by Techstars | 20 | [`by-program/bsh-future-home-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/bsh-future-home-accelerator-powered-by-techstars.json) |
| Alchemist Class 34 | 20 | [`by-program/alchemist-class-34.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-34.json) |
| Alchemist Class 39 | 20 | [`by-program/alchemist-class-39.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-39.json) |
| HAX 2022 | 20 | [`by-program/hax-2022.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-2022.json) |
| Colliers Proptech Accelerator Powered by Techstars | 19 | [`by-program/colliers-proptech-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/colliers-proptech-accelerator-powered-by-techstars.json) |
| Microsoft Accelerator for Windows Azure, powered by Techstars | 19 | [`by-program/microsoft-accelerator-for-windows-azure-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/microsoft-accelerator-for-windows-azure-powered-by-techstars.json) |
| Techstars Dubai Accelerator in Partnership with GINCO | 19 | [`by-program/techstars-dubai-accelerator-in-partnership-with-ginco.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-dubai-accelerator-in-partnership-with-ginco.json) |
| Techstars Impact Accelerator | 19 | [`by-program/techstars-impact-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-impact-accelerator.json) |
| Techstars Healthcare Accelerator powered by Permanente Medicine Mid-Atlantic States | 19 | [`by-program/techstars-healthcare-accelerator-powered-by-permanente-medicine-mid-atlantic-states.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-healthcare-accelerator-powered-by-permanente-medicine-mid-atlantic-states.json) |
| YC Summer 2007 | 19 | [`by-program/yc-summer-2007.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2007.json) |
| GA 26 | 19 | [`by-program/ga-26.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-26.json) |
| Alchemist Class 37 | 19 | [`by-program/alchemist-class-37.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-37.json) |
| Alchemist Class 22 | 19 | [`by-program/alchemist-class-22.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-22.json) |
| Portfolio: Sean O'Sullivan | 19 | [`by-program/portfolio-sean-o-sullivan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/portfolio-sean-o-sullivan.json) |
| Disney Accelerator, powered by Techstars | 18 | [`by-program/disney-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/disney-accelerator-powered-by-techstars.json) |
| METRO Retail Accelerator powered by Techstars | 18 | [`by-program/metro-retail-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/metro-retail-accelerator-powered-by-techstars.json) |
| Alchemist Class 23 | 18 | [`by-program/alchemist-class-23.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-23.json) |
| GA 22 | 17 | [`by-program/ga-22.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-22.json) |
| Alchemist Class 30 | 17 | [`by-program/alchemist-class-30.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-30.json) |
| Alchemist Class 32 | 17 | [`by-program/alchemist-class-32.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-32.json) |
| Alchemist Class 36 | 17 | [`by-program/alchemist-class-36.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-36.json) |
| Alchemist Class 26 | 17 | [`by-program/alchemist-class-26.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-26.json) |
| HAX Seed 2025 | 17 | [`by-program/hax-seed-2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-seed-2025.json) |
| HAX 2020 | 17 | [`by-program/hax-2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-2020.json) |
| YC Winter 2009 | 16 | [`by-program/yc-winter-2009.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2009.json) |
| GA 21 | 16 | [`by-program/ga-21.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-21.json) |
| Alchemist Class 20 | 16 | [`by-program/alchemist-class-20.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-20.json) |
| Alchemist Class 25 | 16 | [`by-program/alchemist-class-25.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-25.json) |
| Portfolio: Bill Liao | 16 | [`by-program/portfolio-bill-liao.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/portfolio-bill-liao.json) |
| Mena 1 | 15 | [`by-program/mena-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-1.json) |
| GA 9 | 15 | [`by-program/ga-9.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-9.json) |
| GA 3 | 15 | [`by-program/ga-3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-3.json) |
| Alchemist Class 19 | 15 | [`by-program/alchemist-class-19.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-19.json) |
| Alchemist Class 27 | 15 | [`by-program/alchemist-class-27.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-27.json) |
| Alchemist Class 31 | 15 | [`by-program/alchemist-class-31.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-31.json) |
| HAX 2021 | 15 | [`by-program/hax-2021.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-2021.json) |
| HAX 2019 | 15 | [`by-program/hax-2019.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-2019.json) |
| SparkLabs Batch 18 | 15 | [`by-program/sparklabs-batch-18.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-18.json) |
| USC and Techstars Accelerator | 14 | [`by-program/usc-and-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/usc-and-techstars-accelerator.json) |
| YC Winter 2007 | 14 | [`by-program/yc-winter-2007.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2007.json) |
| GA 14 | 14 | [`by-program/ga-14.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-14.json) |
| GA 1 | 14 | [`by-program/ga-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-1.json) |
| GA 10 | 14 | [`by-program/ga-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-10.json) |
| Alchemist Class 14 | 14 | [`by-program/alchemist-class-14.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-14.json) |
| Alchemist Class 28 | 14 | [`by-program/alchemist-class-28.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-28.json) |
| Alchemist Class 17 | 14 | [`by-program/alchemist-class-17.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-17.json) |
| Alchemist Class 21 | 14 | [`by-program/alchemist-class-21.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-21.json) |
| Alchemist Class 16 | 14 | [`by-program/alchemist-class-16.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-16.json) |
| Portfolio: Cyril Ebersweiler | 14 | [`by-program/portfolio-cyril-ebersweiler.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/portfolio-cyril-ebersweiler.json) |
| Mena 4 | 13 | [`by-program/mena-4.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-4.json) |
| GA 7 | 13 | [`by-program/ga-7.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-7.json) |
| Misk 1 | 13 | [`by-program/misk-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/misk-1.json) |
| GA 13 | 13 | [`by-program/ga-13.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-13.json) |
| GA 5 | 13 | [`by-program/ga-5.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-5.json) |
| Alchemist Class 15 | 13 | [`by-program/alchemist-class-15.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-15.json) |
| Alchemist Class 33 | 13 | [`by-program/alchemist-class-33.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-33.json) |
| Alchemist Class 35 | 13 | [`by-program/alchemist-class-35.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-35.json) |
| IndieBio SF 13 | 13 | [`by-program/indiebio-sf-13.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-sf-13.json) |
| Techstars London Powered by Polygon | 12 | [`by-program/techstars-london-powered-by-polygon.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-london-powered-by-polygon.json) |
| Techstars Crypto Boston Powered by Algorand | 12 | [`by-program/techstars-crypto-boston-powered-by-algorand.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-crypto-boston-powered-by-algorand.json) |
| GA 2 | 12 | [`by-program/ga-2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-2.json) |
| MENA 7 | 12 | [`by-program/mena-7.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-7.json) |
| MENA 5 | 12 | [`by-program/mena-5.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-5.json) |
| GA 8 | 12 | [`by-program/ga-8.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-8.json) |
| GA 6 | 12 | [`by-program/ga-6.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-6.json) |
| Alchemist Class 40 | 12 | [`by-program/alchemist-class-40.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-40.json) |
| HAX Seed 2026 | 12 | [`by-program/hax-seed-2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-seed-2026.json) |
| IBSF 25H2 2025 | 12 | [`by-program/ibsf-25h2-2025.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ibsf-25h2-2025.json) |
| HAX 2018 | 12 | [`by-program/hax-2018.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-2018.json) |
| Orbit Startups - MOX 12 | 12 | [`by-program/orbit-startups-mox-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-12.json) |
| Orbit Startups - Chinaccelerator 17 | 12 | [`by-program/orbit-startups-chinaccelerator-17.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-17.json) |
| IndieBio SF 12 | 12 | [`by-program/indiebio-sf-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-sf-12.json) |
| IndieBio SF 11 | 12 | [`by-program/indiebio-sf-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-sf-11.json) |
| SparkLabs Batch 13 | 12 | [`by-program/sparklabs-batch-13.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-13.json) |
| Filecoin Techstars Accelerator | 11 | [`by-program/filecoin-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/filecoin-techstars-accelerator.json) |
| Techstars Future of Ecommerce powered by eBay | 11 | [`by-program/techstars-future-of-ecommerce-powered-by-ebay.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-future-of-ecommerce-powered-by-ebay.json) |
| Techstars Allied Space Accelerator | 11 | [`by-program/techstars-allied-space-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-allied-space-accelerator.json) |
| Techstars and Audi Mobility Accelerator | 11 | [`by-program/techstars-and-audi-mobility-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-and-audi-mobility-accelerator.json) |
| GA 12 | 11 | [`by-program/ga-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-12.json) |
| Lucha 7 | 11 | [`by-program/lucha-7.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-7.json) |
| GA 24 | 11 | [`by-program/ga-24.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-24.json) |
| Alchemist Class 18 | 11 | [`by-program/alchemist-class-18.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-18.json) |
| Alchemist Class 24 | 11 | [`by-program/alchemist-class-24.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-24.json) |
| IndieBio SF 15 | 11 | [`by-program/indiebio-sf-15.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-sf-15.json) |
| IndieBio SF 10 | 11 | [`by-program/indiebio-sf-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-sf-10.json) |
| IndieBio SF 14 | 11 | [`by-program/indiebio-sf-14.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-sf-14.json) |
| SparkLabs Batch 16 | 11 | [`by-program/sparklabs-batch-16.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-16.json) |
| Rakuten Accelerator, Powered by Techstars | 10 | [`by-program/rakuten-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/rakuten-accelerator-powered-by-techstars.json) |
| Alchemist Blockchain Techstars Accelerator | 10 | [`by-program/alchemist-blockchain-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-blockchain-techstars-accelerator.json) |
| Microsoft Accelerator for Kinect, powered by Techstars | 10 | [`by-program/microsoft-accelerator-for-kinect-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/microsoft-accelerator-for-kinect-powered-by-techstars.json) |
| Techstars Adelaide | 10 | [`by-program/techstars-adelaide.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-adelaide.json) |
| Northwestern Medicine & Techstars Healthcare Accelerator | 10 | [`by-program/northwestern-medicine-techstars-healthcare-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/northwestern-medicine-techstars-healthcare-accelerator.json) |
| YC Summer 2006 | 10 | [`by-program/yc-summer-2006.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2006.json) |
| Misk 3 | 10 | [`by-program/misk-3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/misk-3.json) |
| Mena 2 | 10 | [`by-program/mena-2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-2.json) |
| Dojo II | 10 | [`by-program/dojo-ii.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dojo-ii.json) |
| Georgia 4 | 10 | [`by-program/georgia-4.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/georgia-4.json) |
| MENA 9 | 10 | [`by-program/mena-9.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-9.json) |
| Alchemist Class 38 | 10 | [`by-program/alchemist-class-38.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-38.json) |
| Alchemist Class 29 | 10 | [`by-program/alchemist-class-29.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-29.json) |
| IndieBio NY 03 | 10 | [`by-program/indiebio-ny-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-03.json) |
| IndieBio 09 | 10 | [`by-program/indiebio-09.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-09.json) |
| Orbit Startups - MOX 08 | 10 | [`by-program/orbit-startups-mox-08.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-08.json) |
| HAX 11 | 10 | [`by-program/hax-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-11.json) |
| IndieBio 03 | 10 | [`by-program/indiebio-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-03.json) |
| Qualcomm Robotics Accelerator, powered by Techstars | 9 | [`by-program/qualcomm-robotics-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/qualcomm-robotics-accelerator-powered-by-techstars.json) |
| Techstars Connection | 9 | [`by-program/techstars-connection.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-connection.json) |
| Virgin Media Accelerator powered by Techstars | 9 | [`by-program/virgin-media-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/virgin-media-accelerator-powered-by-techstars.json) |
| Techstars Boulder | 9 | [`by-program/techstars-boulder.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-boulder.json) |
| Launchpool Web3 Techstars Accelerator | 9 | [`by-program/launchpool-web3-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/launchpool-web3-techstars-accelerator.json) |
| GA 23 | 9 | [`by-program/ga-23.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-23.json) |
| GA 11 | 9 | [`by-program/ga-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-11.json) |
| MENA 6 | 9 | [`by-program/mena-6.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-6.json) |
| GA 28 | 9 | [`by-program/ga-28.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-28.json) |
| Misk 2 | 9 | [`by-program/misk-2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/misk-2.json) |
| Alchemist Class 8 | 9 | [`by-program/alchemist-class-8.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-8.json) |
| Alchemist Class 10 | 9 | [`by-program/alchemist-class-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-10.json) |
| IndieBio NY 2025 H2 | 9 | [`by-program/indiebio-ny-2025-h2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-2025-h2.json) |
| IndieBio NY 09 | 9 | [`by-program/indiebio-ny-09.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-09.json) |
| Orbit Startups - Chinaccelerator 21 | 9 | [`by-program/orbit-startups-chinaccelerator-21.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-21.json) |
| Orbit Startups - Chinaccelerator 10 | 9 | [`by-program/orbit-startups-chinaccelerator-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-10.json) |
| IndieBio 04 | 9 | [`by-program/indiebio-04.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-04.json) |
| IndieBio 06 | 9 | [`by-program/indiebio-06.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-06.json) |
| HAX 09 | 9 | [`by-program/hax-09.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-09.json) |
| SparkLabs Batch 17 | 9 | [`by-program/sparklabs-batch-17.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-17.json) |
| SparkLabs Batch 20 | 9 | [`by-program/sparklabs-batch-20.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-20.json) |
| Nike+ Accelerator, powered by Techstars | 8 | [`by-program/nike-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/nike-accelerator-powered-by-techstars.json) |
| YC Summer 2005 | 8 | [`by-program/yc-summer-2005.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2005.json) |
| GA 34 | 8 | [`by-program/ga-34.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-34.json) |
| GA 4 | 8 | [`by-program/ga-4.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-4.json) |
| GA 33 | 8 | [`by-program/ga-33.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-33.json) |
| GA 29 | 8 | [`by-program/ga-29.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-29.json) |
| MENA 8 | 8 | [`by-program/mena-8.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-8.json) |
| MENA 10 | 8 | [`by-program/mena-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-10.json) |
| Alchemist Class 12 | 8 | [`by-program/alchemist-class-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-12.json) |
| Alchemist Class 13 | 8 | [`by-program/alchemist-class-13.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-13.json) |
| IndieBio SF 16 | 8 | [`by-program/indiebio-sf-16.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-sf-16.json) |
| IndieBio NY 07 | 8 | [`by-program/indiebio-ny-07.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-07.json) |
| Orbit Startups - Chinaccelerator 16 | 8 | [`by-program/orbit-startups-chinaccelerator-16.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-16.json) |
| SparkLabs Batch 15 | 8 | [`by-program/sparklabs-batch-15.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-15.json) |
| SparkLabs Batch 12 | 8 | [`by-program/sparklabs-batch-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-12.json) |
| Techstars Korea Accelerator | 7 | [`by-program/techstars-korea-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-korea-accelerator.json) |
| Techstars Chicago | 7 | [`by-program/techstars-chicago.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-chicago.json) |
| Techstars WaterTech & Sustainability | 7 | [`by-program/techstars-watertech-sustainability.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-watertech-sustainability.json) |
| YC Winter 2006 | 7 | [`by-program/yc-winter-2006.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-winter-2006.json) |
| Dojo III | 7 | [`by-program/dojo-iii.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dojo-iii.json) |
| Lucha 15 | 7 | [`by-program/lucha-15.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-15.json) |
| MENA 11 | 7 | [`by-program/mena-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-11.json) |
| Eurasia 10 | 7 | [`by-program/eurasia-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/eurasia-10.json) |
| Lucha - NONE | 7 | [`by-program/lucha-none.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-none.json) |
| Alchemist Class 9 | 7 | [`by-program/alchemist-class-9.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-9.json) |
| Alchemist Class 5 | 7 | [`by-program/alchemist-class-5.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-5.json) |
| Alchemist Class 4 | 7 | [`by-program/alchemist-class-4.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-4.json) |
| IndieBio NY 01 | 7 | [`by-program/indiebio-ny-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-01.json) |
| dlab 04 | 7 | [`by-program/dlab-04.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dlab-04.json) |
| IndieBio NY 06 | 7 | [`by-program/indiebio-ny-06.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-06.json) |
| IndieBio NY 05 | 7 | [`by-program/indiebio-ny-05.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-05.json) |
| Orbit Startups - MOX 10 | 7 | [`by-program/orbit-startups-mox-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-10.json) |
| IndieBio 08 | 7 | [`by-program/indiebio-08.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-08.json) |
| IndieBio 05 | 7 | [`by-program/indiebio-05.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-05.json) |
| SparkLabs Batch 5 | 7 | [`by-program/sparklabs-batch-5.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-5.json) |
| SparkLabs Batch 14 | 7 | [`by-program/sparklabs-batch-14.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-14.json) |
| SparkLabs Batch 11 | 7 | [`by-program/sparklabs-batch-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-11.json) |
| SparkLabs Batch 10 | 7 | [`by-program/sparklabs-batch-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-10.json) |
| Lucha 12 | 6 | [`by-program/lucha-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-12.json) |
| Georgia 7 | 6 | [`by-program/georgia-7.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/georgia-7.json) |
| Eurasia 7 | 6 | [`by-program/eurasia-7.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/eurasia-7.json) |
| Lucha 18 | 6 | [`by-program/lucha-18.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-18.json) |
| Lucha 6 | 6 | [`by-program/lucha-6.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-6.json) |
| Lucha 9 | 6 | [`by-program/lucha-9.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-9.json) |
| Alchemist Class 7 | 6 | [`by-program/alchemist-class-7.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-7.json) |
| Alchemist Class 6 | 6 | [`by-program/alchemist-class-6.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-6.json) |
| Alchemist Class 11 | 6 | [`by-program/alchemist-class-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-11.json) |
| HAX 08 | 6 | [`by-program/hax-08.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-08.json) |
| IndieBio NY 08 | 6 | [`by-program/indiebio-ny-08.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-08.json) |
| Orbit Startups - MOX 11 | 6 | [`by-program/orbit-startups-mox-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-11.json) |
| IndieBio RebelBio 05 | 6 | [`by-program/indiebio-rebelbio-05.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-05.json) |
| IndieBio NY 02 | 6 | [`by-program/indiebio-ny-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-02.json) |
| Orbit Startups - Chinaccelerator 15 | 6 | [`by-program/orbit-startups-chinaccelerator-15.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-15.json) |
| IndieBio NY 04 | 6 | [`by-program/indiebio-ny-04.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-04.json) |
| IndieBio 02 | 6 | [`by-program/indiebio-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-02.json) |
| Orbit Startups - Chinaccelerator 20 | 6 | [`by-program/orbit-startups-chinaccelerator-20.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-20.json) |
| Orbit Startups - Chinaccelerator 18 | 6 | [`by-program/orbit-startups-chinaccelerator-18.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-18.json) |
| SparkLabs Batch 9 | 6 | [`by-program/sparklabs-batch-9.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-9.json) |
| SparkLabs Batch 8 | 6 | [`by-program/sparklabs-batch-8.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-8.json) |
| Techstars Founder Catalyst Alabama, Techstars WaterTech & Sustainability | 5 | [`by-program/techstars-founder-catalyst-alabama-techstars-watertech-sustainability.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-founder-catalyst-alabama-techstars-watertech-sustainability.json) |
| SF 36 | 5 | [`by-program/sf-36.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sf-36.json) |
| Lucha 10 | 5 | [`by-program/lucha-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-10.json) |
| Dojo I | 5 | [`by-program/dojo-i.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dojo-i.json) |
| Lucha 5 | 5 | [`by-program/lucha-5.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-5.json) |
| Georgia 5 | 5 | [`by-program/georgia-5.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/georgia-5.json) |
| GA 35 | 5 | [`by-program/ga-35.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-35.json) |
| Portfolio: Po Bronson | 5 | [`by-program/portfolio-po-bronson.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/portfolio-po-bronson.json) |
| IndieBio RebelBio 08 | 5 | [`by-program/indiebio-rebelbio-08.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-08.json) |
| HAX 06 | 5 | [`by-program/hax-06.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-06.json) |
| IndieBio Food-X 09 | 5 | [`by-program/indiebio-food-x-09.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-09.json) |
| IndieBio 07 | 5 | [`by-program/indiebio-07.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-07.json) |
| Orbit Startups - Chinaccelerator 19 | 5 | [`by-program/orbit-startups-chinaccelerator-19.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-19.json) |
| IndieBio Food-X 10 | 5 | [`by-program/indiebio-food-x-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-10.json) |
| IndieBio RebelBio 06 | 5 | [`by-program/indiebio-rebelbio-06.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-06.json) |
| URBAN-X 02 | 5 | [`by-program/urban-x-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/urban-x-02.json) |
| Orbit Startups - Chinaccelerator 13 | 5 | [`by-program/orbit-startups-chinaccelerator-13.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-13.json) |
| HAX 10 | 5 | [`by-program/hax-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-10.json) |
| dlab 03 | 5 | [`by-program/dlab-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dlab-03.json) |
| HAX 07 | 5 | [`by-program/hax-07.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-07.json) |
| SparkLabs Batch 4 | 5 | [`by-program/sparklabs-batch-4.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-4.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Atlanta powered by Cox Enterprises | 4 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-cox-enterprises.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-cox-enterprises.json) |
| USC and Techstars Accelerator, USC and Techstars University Catalyst | 4 | [`by-program/usc-and-techstars-accelerator-usc-and-techstars-university-catalyst.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/usc-and-techstars-accelerator-usc-and-techstars-university-catalyst.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Impact powered by Cox Enterprises | 4 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-impact-powered-by-cox-enterprises.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-impact-powered-by-cox-enterprises.json) |
| Lucha 14 | 4 | [`by-program/lucha-14.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-14.json) |
| Lucha 4 | 4 | [`by-program/lucha-4.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-4.json) |
| Lucha 3 | 4 | [`by-program/lucha-3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-3.json) |
| Eurasia 9 | 4 | [`by-program/eurasia-9.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/eurasia-9.json) |
| Alchemist Class 3 | 4 | [`by-program/alchemist-class-3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-3.json) |
| HAX 05 | 4 | [`by-program/hax-05.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-05.json) |
| Orbit Startups - MOX 13 | 4 | [`by-program/orbit-startups-mox-13.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-13.json) |
| Orbit Startups - Chinaccelerator 12 | 4 | [`by-program/orbit-startups-chinaccelerator-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-12.json) |
| IndieBio Food-X 03 | 4 | [`by-program/indiebio-food-x-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-03.json) |
| IndieBio Food-X 02 | 4 | [`by-program/indiebio-food-x-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-02.json) |
| IndieBio Food-X 11 | 4 | [`by-program/indiebio-food-x-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-11.json) |
| Orbit Startups - Chinaccelerator 14 | 4 | [`by-program/orbit-startups-chinaccelerator-14.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-14.json) |
| IndieBio Food-X 07 | 4 | [`by-program/indiebio-food-x-07.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-07.json) |
| Orbit Startups - MOX 06 | 4 | [`by-program/orbit-startups-mox-06.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-06.json) |
| Orbit Startups - MOX 01 | 4 | [`by-program/orbit-startups-mox-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-01.json) |
| Orbit Startups - Chinaccelerator 11 | 4 | [`by-program/orbit-startups-chinaccelerator-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-11.json) |
| IndieBio RebelBio 03 | 4 | [`by-program/indiebio-rebelbio-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-03.json) |
| Orbit Startups - MOX 07 | 4 | [`by-program/orbit-startups-mox-07.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-07.json) |
| IndieBio RebelBio 07 | 4 | [`by-program/indiebio-rebelbio-07.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-07.json) |
| Portfolio: William Bao Bean | 4 | [`by-program/portfolio-william-bao-bean.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/portfolio-william-bao-bean.json) |
| Orbit Startups - MOX 09 | 4 | [`by-program/orbit-startups-mox-09.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-09.json) |
| IndieBio RebelBio 04 | 4 | [`by-program/indiebio-rebelbio-04.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-04.json) |
| Orbit Startups - MOX 04 | 4 | [`by-program/orbit-startups-mox-04.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-04.json) |
| IndieBio 01 | 4 | [`by-program/indiebio-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-01.json) |
| SparkLabs Batch 7 | 4 | [`by-program/sparklabs-batch-7.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-7.json) |
| SparkLabs Batch 6 | 4 | [`by-program/sparklabs-batch-6.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-6.json) |
| SparkLabs Batch 1 | 4 | [`by-program/sparklabs-batch-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-1.json) |
| SparkLabs Batch 19 | 4 | [`by-program/sparklabs-batch-19.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-19.json) |
| SparkLabs Batch 21 | 4 | [`by-program/sparklabs-batch-21.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-21.json) |
| Disney Accelerator, powered by Techstars, Techstars Boulder Accelerator | 3 | [`by-program/disney-accelerator-powered-by-techstars-techstars-boulder-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/disney-accelerator-powered-by-techstars-techstars-boulder-accelerator.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars New York City Accelerator | 3 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-new-york-city-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-new-york-city-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Equitech Accelerator | 3 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-equitech-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-equitech-accelerator.json) |
| Eurasia 8 | 3 | [`by-program/eurasia-8.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/eurasia-8.json) |
| Lucha 8 | 3 | [`by-program/lucha-8.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-8.json) |
| Georgia 6 | 3 | [`by-program/georgia-6.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/georgia-6.json) |
| GA 32 | 3 | [`by-program/ga-32.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-32.json) |
| Lucha 11 | 3 | [`by-program/lucha-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-11.json) |
| IndieBio NY 10 | 3 | [`by-program/indiebio-ny-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-ny-10.json) |
| Orbit Startups 2023 | 3 | [`by-program/orbit-startups-2023.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-2023.json) |
| HAX 03 | 3 | [`by-program/hax-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-03.json) |
| Orbit Startups - MOX 05 | 3 | [`by-program/orbit-startups-mox-05.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-05.json) |
| IndieBio Food-X 06 | 3 | [`by-program/indiebio-food-x-06.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-06.json) |
| HAX 02 | 3 | [`by-program/hax-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-02.json) |
| IndieBio RebelBio 02 | 3 | [`by-program/indiebio-rebelbio-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-02.json) |
| Orbit Startups - MOX 02 | 3 | [`by-program/orbit-startups-mox-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-02.json) |
| Orbit Startups - Chinaccelerator 09 | 3 | [`by-program/orbit-startups-chinaccelerator-09.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-09.json) |
| Orbit Startups - MOX 03 | 3 | [`by-program/orbit-startups-mox-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-03.json) |
| dlab 02 | 3 | [`by-program/dlab-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dlab-02.json) |
| SparkLabs Batch 22 | 3 | [`by-program/sparklabs-batch-22.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-22.json) |
| SparkLabs Batch 23 | 3 | [`by-program/sparklabs-batch-23.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-23.json) |
| SparkLabs Batch 2 | 3 | [`by-program/sparklabs-batch-2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-2.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Space Accelerator | 2 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-space-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-space-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Workforce Development Accelerator | 2 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-workforce-development-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-workforce-development-accelerator.json) |
| Anjal Z Techstars Founder Catalyst, Techstars Atlanta powered by J.P. Morgan | 2 | [`by-program/anjal-z-techstars-founder-catalyst-techstars-atlanta-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/anjal-z-techstars-founder-catalyst-techstars-atlanta-powered-by-j-p-morgan.json) |
| Georgia 3 | 2 | [`by-program/georgia-3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/georgia-3.json) |
| Egypt Scale Up1 | 2 | [`by-program/egypt-scale-up1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/egypt-scale-up1.json) |
| Lucha 2 | 2 | [`by-program/lucha-2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-2.json) |
| Alchemist Class 42 | 2 | [`by-program/alchemist-class-42.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-42.json) |
| Alchemist Class 1 | 2 | [`by-program/alchemist-class-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-1.json) |
| HAX Growth 03 | 2 | [`by-program/hax-growth-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-growth-03.json) |
| Orbit Startups - Chinaccelerator 08 | 2 | [`by-program/orbit-startups-chinaccelerator-08.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-08.json) |
| URBAN-X 01 | 2 | [`by-program/urban-x-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/urban-x-01.json) |
| IndieBio Food-X 05 | 2 | [`by-program/indiebio-food-x-05.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-05.json) |
| IndieBio RebelBio 01 | 2 | [`by-program/indiebio-rebelbio-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-rebelbio-01.json) |
| HAX 04 | 2 | [`by-program/hax-04.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-04.json) |
| HAX China 01 | 2 | [`by-program/hax-china-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-china-01.json) |
| IndieBio Food-X 01 | 2 | [`by-program/indiebio-food-x-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-01.json) |
| HAX China 02 | 2 | [`by-program/hax-china-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-china-02.json) |
| Orbit Startups - Chinaccelerator 06 | 2 | [`by-program/orbit-startups-chinaccelerator-06.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-06.json) |
| IndieBio Food-X 08 | 2 | [`by-program/indiebio-food-x-08.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-08.json) |
| IndieBio Food-X 04 | 2 | [`by-program/indiebio-food-x-04.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-04.json) |
| Alexa Next Stage, Powered by Techstars., Techstars Seattle Accelerator | 1 | [`by-program/alexa-next-stage-powered-by-techstars-techstars-seattle-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alexa-next-stage-powered-by-techstars-techstars-seattle-accelerator.json) |
| Alexa Next Stage, Powered by Techstars., Techstars London Accelerator | 1 | [`by-program/alexa-next-stage-powered-by-techstars-techstars-london-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alexa-next-stage-powered-by-techstars-techstars-london-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Economic Mobility Powered by Samvid Ventures | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-economic-mobility-powered-by-samvid-ventures.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-economic-mobility-powered-by-samvid-ventures.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Industries of the Future Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-industries-of-the-future-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-industries-of-the-future-accelerator.json) |
| Techstars Chicago, Techstars Founder Catalyst Global Fall 2026 Program | 1 | [`by-program/techstars-chicago-techstars-founder-catalyst-global-fall-2026-program.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-chicago-techstars-founder-catalyst-global-fall-2026-program.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Northwestern Medicine & Techstars Healthcare Accelerator | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-northwestern-medicine-techstars-healthcare-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-northwestern-medicine-techstars-healthcare-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Anywhere Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-anywhere-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-anywhere-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Alabama EnergyTech Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-alabama-energytech-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-alabama-energytech-accelerator.json) |
| Founder Innovation Lab Pre-accelerator, Techstars and Audi Mobility Accelerator | 1 | [`by-program/founder-innovation-lab-pre-accelerator-techstars-and-audi-mobility-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-innovation-lab-pre-accelerator-techstars-and-audi-mobility-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Oakland powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-oakland-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-oakland-powered-by-j-p-morgan.json) |
| Founder Catalyst Jeddah, Techstars San Francisco | 1 | [`by-program/founder-catalyst-jeddah-techstars-san-francisco.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-jeddah-techstars-san-francisco.json) |
| MIH for startups powered by Techstars, Techstars Industries of the Future Accelerator | 1 | [`by-program/mih-for-startups-powered-by-techstars-techstars-industries-of-the-future-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mih-for-startups-powered-by-techstars-techstars-industries-of-the-future-accelerator.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Economic Mobility Powered by Samvid Ventures | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-economic-mobility-powered-by-samvid-ventures.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-economic-mobility-powered-by-samvid-ventures.json) |
| Techstars Columbus Powered by The Ohio State University, Techstars Founder Catalyst Alabama | 1 | [`by-program/techstars-columbus-powered-by-the-ohio-state-university-techstars-founder-catalyst-alabama.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-columbus-powered-by-the-ohio-state-university-techstars-founder-catalyst-alabama.json) |
| MIH for startups powered by Techstars, Techstars Starburst Space Accelerator | 1 | [`by-program/mih-for-startups-powered-by-techstars-techstars-starburst-space-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mih-for-startups-powered-by-techstars-techstars-starburst-space-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Detroit powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-detroit-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-detroit-powered-by-j-p-morgan.json) |
| Founder Catalyst Jeddah, Techstars London Accelerator | 1 | [`by-program/founder-catalyst-jeddah-techstars-london-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-jeddah-techstars-london-accelerator.json) |
| Sustainability Paris Techstars Accelerator, Techstars Founder Catalyst Alabama | 1 | [`by-program/sustainability-paris-techstars-accelerator-techstars-founder-catalyst-alabama.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sustainability-paris-techstars-accelerator-techstars-founder-catalyst-alabama.json) |
| STANLEY+Techstars Accelerator, Techstars Boston Accelerator | 1 | [`by-program/stanley-techstars-accelerator-techstars-boston-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/stanley-techstars-accelerator-techstars-boston-accelerator.json) |
| Techstars Founder Catalyst powered by WeXchange, Techstars Washington DC powered by J.P. Morgan | 1 | [`by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-washington-dc-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-washington-dc-powered-by-j-p-morgan.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Equitech Accelerator | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-equitech-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-equitech-accelerator.json) |
| Build in Tulsa Techstars Accelerator, Founder Catalyst in partnership with J.P. Morgan | 1 | [`by-program/build-in-tulsa-techstars-accelerator-founder-catalyst-in-partnership-with-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/build-in-tulsa-techstars-accelerator-founder-catalyst-in-partnership-with-j-p-morgan.json) |
| New York Barclays Accelerator, powered by Techstars, Nike+ Accelerator, powered by Techstars | 1 | [`by-program/new-york-barclays-accelerator-powered-by-techstars-nike-accelerator-powered-by-techstars.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/new-york-barclays-accelerator-powered-by-techstars-nike-accelerator-powered-by-techstars.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Washington DC powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-washington-dc-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-washington-dc-powered-by-j-p-morgan.json) |
| Founder Innovation Lab Pre-accelerator, Sustainability Paris Techstars Accelerator | 1 | [`by-program/founder-innovation-lab-pre-accelerator-sustainability-paris-techstars-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-innovation-lab-pre-accelerator-sustainability-paris-techstars-accelerator.json) |
| Techstars Founder Catalyst powered by WeXchange, Techstars Miami powered by J.P. Morgan | 1 | [`by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-miami-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-miami-powered-by-j-p-morgan.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Atlanta powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-j-p-morgan.json) |
| Sprint Accelerator, powered by Techstars, Techstars Healthcare, in partnership with Cedars-Sinai | 1 | [`by-program/sprint-accelerator-powered-by-techstars-techstars-healthcare-in-partnership-with-cedars-sinai.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sprint-accelerator-powered-by-techstars-techstars-healthcare-in-partnership-with-cedars-sinai.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Seattle Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-seattle-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-seattle-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Miami powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-miami-powered-by-j-p-morgan.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-miami-powered-by-j-p-morgan.json) |
| Techstars Boulder Accelerator, Techstars Retail Accelerator, in partnership with Target | 1 | [`by-program/techstars-boulder-accelerator-techstars-retail-accelerator-in-partnership-with-target.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-boulder-accelerator-techstars-retail-accelerator-in-partnership-with-target.json) |
| Techstars New York City Accelerator, Techstars Retail Accelerator, in partnership with Target | 1 | [`by-program/techstars-new-york-city-accelerator-techstars-retail-accelerator-in-partnership-with-target.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/techstars-new-york-city-accelerator-techstars-retail-accelerator-in-partnership-with-target.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Boulder Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-boulder-accelerator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-boulder-accelerator.json) |
| Y Combinator | 1 | [`by-program/y-combinator.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/y-combinator.json) |
| YC Spring 2027 | 1 | [`by-program/yc-spring-2027.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-spring-2027.json) |
| YC Summer 2027 | 1 | [`by-program/yc-summer-2027.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/yc-summer-2027.json) |
| Distro 1, GA 16 | 1 | [`by-program/distro-1-ga-16.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/distro-1-ga-16.json) |
| GA 30 | 1 | [`by-program/ga-30.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-30.json) |
| Lucha 1 | 1 | [`by-program/lucha-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/lucha-1.json) |
| MENA 12 | 1 | [`by-program/mena-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/mena-12.json) |
| GA 12, Dojo I | 1 | [`by-program/ga-12-dojo-i.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-12-dojo-i.json) |
| Distro 1, GA 13 | 1 | [`by-program/distro-1-ga-13.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/distro-1-ga-13.json) |
| SF 37 | 1 | [`by-program/sf-37.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sf-37.json) |
| Saola | 1 | [`by-program/saola.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/saola.json) |
| Distro 1, GA 11 | 1 | [`by-program/distro-1-ga-11.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/distro-1-ga-11.json) |
| Distro 1, GA 10 | 1 | [`by-program/distro-1-ga-10.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/distro-1-ga-10.json) |
| Distro 1, GA 7, Lucha 2 | 1 | [`by-program/distro-1-ga-7-lucha-2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/distro-1-ga-7-lucha-2.json) |
| GA 6, Distro 1 | 1 | [`by-program/ga-6-distro-1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/ga-6-distro-1.json) |
| Alchemist Class 2 | 1 | [`by-program/alchemist-class-2.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/alchemist-class-2.json) |
| SOSV | 1 | [`by-program/sosv.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sosv.json) |
| SOSV SF 26H1 | 1 | [`by-program/sosv-sf-26h1.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sosv-sf-26h1.json) |
| SOSV NY 2026 | 1 | [`by-program/sosv-ny-2026.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sosv-ny-2026.json) |
| HAX Growth 02 | 1 | [`by-program/hax-growth-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-growth-02.json) |
| Orbit Startups - MOX 14 | 1 | [`by-program/orbit-startups-mox-14.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-mox-14.json) |
| HAX Tokyo 2020 | 1 | [`by-program/hax-tokyo-2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-tokyo-2020.json) |
| dlab 05 | 1 | [`by-program/dlab-05.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dlab-05.json) |
| HAX 01 | 1 | [`by-program/hax-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-01.json) |
| Orbit Startups - Chinaccelerator 03 | 1 | [`by-program/orbit-startups-chinaccelerator-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-03.json) |
| Portfolio: Shawn Broderick | 1 | [`by-program/portfolio-shawn-broderick.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/portfolio-shawn-broderick.json) |
| Orbit Startups - Chinaccelerator 07 | 1 | [`by-program/orbit-startups-chinaccelerator-07.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-07.json) |
| IndieBio Food-X 12 | 1 | [`by-program/indiebio-food-x-12.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/indiebio-food-x-12.json) |
| HAX China 2020 | 1 | [`by-program/hax-china-2020.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-china-2020.json) |
| SELR8R 02 | 1 | [`by-program/selr8r-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/selr8r-02.json) |
| dlab 01 | 1 | [`by-program/dlab-01.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/dlab-01.json) |
| Orbit Startups - Chinaccelerator 02 | 1 | [`by-program/orbit-startups-chinaccelerator-02.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/orbit-startups-chinaccelerator-02.json) |
| HAX China 03 | 1 | [`by-program/hax-china-03.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/hax-china-03.json) |
| InteractX 01 (LEAP) | 1 | [`by-program/interactx-01-leap.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/interactx-01-leap.json) |
| SparkLabs Batch 3 | 1 | [`by-program/sparklabs-batch-3.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/by-program/sparklabs-batch-3.json) |

</details>

> Tip: pull [`meta.json`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/meta.json) once to discover every available URL and count programmatically.

## 📀 Schema

Each company is an object with the following fields:

| Field | Type | Description |
|---|---|---|
| `id` | string | Stable unique id, e.g. `yc-airbnb` |
| `source` | string | Portfolio source (`techstars`, `yc`, `antler`, `500`, `ef`, `alchemist`, `plugandplay`, `sosv`, `speedrun`, `itucekirdek`, `sparklabs`, `founderinstitute`) |
| `name` | string | Company name |
| `description` | string | Short description |
| `website` | string | Company website URL |
| `logo` | string | Logo image URL |
| `location` | string | `City, State, Country` |
| `country` | string | Normalized country name (e.g. `USA` → `United States`) |
| `region` | string | World region (e.g. Americas) |
| `subregion` | string | World subregion (e.g. North America) |
| `tags` | string[] | Industry verticals / tags |
| `year` | number | Year it joined its first program. For a16z speedrun, Entrepreneur First, SparkLabs and some SOSV startups: the year it was founded |
| `program` | string | Accelerator program name |
| `programSlugs` | string[] | Program slug(s) |
| `founders` | object[] | Founders: `name`, `role`, `linkedin`, and where available `twitter`, `github`, `website`, `bio`, `avatar`, `active` (`false` for former founders) (YC profiles are filled in from ycombinator.com; EF, 500, Alchemist, a16z speedrun, SparkLabs and Founder Institute from their portfolios) |
| `sourceUrl` | string | The company's page on its source portfolio (YC) |
| `isExit` | boolean | Has exited |
| `isUnicorn` | boolean | Valued $1B+ |
| `isBCorp` | boolean | Certified B Corp |
| `isCurrentSession` | boolean | In the current session |
| `status` | string | `active`, `inactive`, `acquired` or `public` (YC, Alchemist, 500, Founder Institute; only present where the source says) |
| `teamSize` | number | Team size (YC, a16z speedrun) |
| `teamSizeRange` | string | Team size band, e.g. `11-50` (SOSV, Alchemist) |
| `totalRaised` | number | Total funding raised in USD, as reported by the source (SOSV, Alchemist) |
| `rounds` | object[] | Known funding rounds, newest first: `date`, `stage`, `amountEur`, `investors`, `url` (European companies, from Tech.eu; only present when known) |
| `isHiring` | boolean | Hiring right now; open roles are at `sourceUrl` + `/jobs` (YC) |
| `stage` | string | Stage as the source labels it: `Early` / `Growth` (YC); `Pre-Seed`, `Seed`, `Series A` … (500, SOSV, Alchemist) |
| `topCompany` | boolean | On YC's top companies list (only present when `true`) |
| `firstSeen` | string | Date the company first appeared in its source portfolio (tracked from November 2026 on) |
| `social` | object | `linkedin`, `twitter`, `facebook`, `crunchbase` URLs |
| `alsoIn` | string[] | Other portfolios the same company (same website) is in |
| `listed` | boolean | Only present (as `false`) when the company no longer appears in its source portfolio — it is kept, never deleted |
| `formerNames` | string[] | Previous names: renames seen in its source portfolio, plus former names YC lists (only present if renamed) |
| `delistedAt` | string | Date the company was first missing from its source portfolio (with `listed: false`) |
| `extra` | object | Selected raw source fields (`city`, `state_province`, `country`, `investor`) |

> **CSV note:** `all.csv` keeps its original 22 columns in the same order and appends `id`, `location`, `founder_roles`, `founder_linkedins`, `investor`, `also_in`, `listed`, `delisted_at`, `former_names`, `founder_twitters`, `founder_githubs`, `founder_websites`, `source_url`, `status`, `team_size`, `is_hiring`, `stage`, `top_company`, `first_seen`, `team_size_range`, `total_raised`, `last_round_date`, `last_round_stage` and `last_round_eur`. Cells that would start with `=`, `+`, `-` or `@` are prefixed with `'` so spreadsheet apps don't run them as formulas; the JSON is never altered.

### Example

```json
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
```

## 📊 Stats

See **[STATS.md](STATS.md)** for charts — companies per year, top countries and cities, top programs, leading industries, and more. You can also [browse the raw files](data/) directly in the repo.

## 🔄 How it stays fresh

A scheduled job pulls each source — Techstars from its public search index, Y Combinator from its public company directory, 500 Global, Entrepreneur First, Alchemist, Plug and Play and SOSV from their public JSON endpoints, a16z speedrun, SparkLabs, Founder Institute and İTÜ Çekirdek from their public portfolio pages, and Antler via a headless browser — merges them into one dataset, rebuilds every JSON/CSV/XLSX file, regenerates the stats and this README, and commits the result. Between those daily builds, a small job checks for new funding rounds, hackathons and calls several times a day.

Guard rails keep a bad scrape from damaging the data:

- **Junk filter** — records without a name plus at least one real attribute are rejected.
- **Shrink guard** — if a source suddenly returns far fewer companies than are already committed (below 80%), the live result is treated as broken and the committed records are kept.
- **Fallback** — any source that fails keeps its previously committed records, and the table above shows it as "cached".
- **Nothing is deleted** — a company that disappears from its source portfolio stays in the dataset, flagged `listed: false` with the date it was first missed.
- **Alerting** — the job fails (and GitHub emails the owner) on the day a source goes 3+ days without a live fetch, then weekly while it stays that way.

## 🛠️ Run it yourself

```bash
npm ci
npm run install:browsers  # Chromium, for the browser-based sources
npm run fetch:data        # fetch every source live and rebuild data/ + README
npm run fetch:live        # only the funding rounds, events and live bar (a few requests)
npm run rebuild           # re-render data/ from the committed all.json (no network)
npm test                  # run the test suite
```

`npm run build:data` is an alias of `fetch:data`. Set `TYPESENSE_API_KEY` for the fast Techstars path; without it Techstars is scraped in a headless browser (which captures the public search key itself).

If a source is ever wiped by a bad upstream change, restore it from any earlier commit:

```bash
npm run restore -- plugandplay <commit-sha>
```

### REST API server

```bash
npm start                 # http://localhost:3000
```

Serves the full multi-source dataset from `data/all.json` (or from `DATA_URL`, e.g. the CDN, if set):

| Endpoint | Description |
|---|---|
| `GET /portfolio` | Companies, paginated (`page`, `limit` ≤ 500) and filterable: `search`, `source`, `industry`, `tag`, `country`, `region`, `location`, `program`, `year`, `yearFrom`, `yearTo`, `unicorn`, `exit`, `bcorp`, `current`, `hasFounders`, `status` (e.g. `acquired,public`), `hiring`, `since` (`YYYY-MM-DD`, first seen on/after), `fundedSince` (latest known round on/after), `thesis` (plain English, e.g. `Seed-stage fintech in Turkey, no crypto`: best fit first, each company with its `thesisFit`), `sort` (`name-asc`, `name-desc`, `year-asc`, `year-desc`) |
| `GET /portfolio.csv` / `GET /portfolio.xlsx` | Same filters, as a download |
| `GET /portfolio/:idOrName` | One company by id (`yc-airbnb`) or name |
| `GET /facets` | Every filter value with counts |
| `GET /stats`, `GET /meta`, `GET /sources`, `GET /health` | Stats, endpoint catalog, source freshness, health |
| `DELETE /cache`, `POST /admin/rebuild` | Admin only: `Authorization: Bearer $ADMIN_TOKEN` (or localhost when no token is set) |

`npm run export -- [file.xlsx] [--source=yc] [--live]` writes an Excel file of the dataset (`--live` re-scrapes Techstars first).

## 🤝 Contributing

Spotted a wrong or missing company? [Open a data issue](https://github.com/yigitmeteozcan/startups/issues/new?template=data-issue.md). Want another accelerator added? [Suggest it](https://github.com/yigitmeteozcan/startups/issues/new?template=add-accelerator.yml). Running a hackathon or competition? [Add it](https://github.com/yigitmeteozcan/startups/issues/new?template=add-event.yml). Code contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). If you use the data in research, GitHub's **"Cite this repository"** button gives you a ready-made citation.

## ⭐ Star history

<a href="https://star-history.com/#yigitmeteozcan/startups&Date"><img src="https://api.star-history.com/svg?repos=yigitmeteozcan/startups&type=Date" alt="Star history chart" width="600"></a>

## 📄 License

The code is [MIT](LICENSE)-licensed. The data is sourced from the public Techstars, Y Combinator, Antler, 500 Global, Entrepreneur First, Alchemist, Plug and Play, SOSV, a16z speedrun, SparkLabs, Founder Institute and İTÜ Çekirdek portfolios and remains subject to each provider's terms — the MIT license covers the code, not their data. This project is not affiliated with or endorsed by any of them. Funding rounds are from the [Tech.eu Funding Explorer](https://funding.tech.eu/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)): if you reuse them, credit Tech.eu and link to it; we normalize country names and add the links to accelerators. Hackathons are from [Hack Club Hackathons](https://hackathons.hackclub.com/), and funding calls from the [EU Funding & Tenders Portal](https://ec.europa.eu/info/funding-tenders/opportunities/portal/) (© European Union, reused with the source acknowledged, summaries shortened). City coordinates in `geo.json` come from [GeoNames](https://www.geonames.org/) (CC BY 4.0); the globe uses [globe.gl](https://github.com/vasturiano/globe.gl) (MIT) and [Natural Earth](https://www.naturalearthdata.com/) country shapes (public domain); the explorer is set in [Geist](https://github.com/vercel/geist-font) (SIL OFL 1.1). To request a correction to a company or founder record, [open an issue](https://github.com/yigitmeteozcan/startups/issues/new?template=data-issue.md).
