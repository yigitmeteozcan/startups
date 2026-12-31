<h1 align="center">Startup Portfolios API</h1>

<p align="center">
  <b>The free, open API for 37,774 startups backed by the world's top accelerators and funds.</b><br>
  Y Combinator · Techstars · 500 Global · Antler · Plug and Play · Entrepreneur First · Alchemist · SOSV · a16z speedrun · SparkLabs · Founder Institute · İTÜ Çekirdek<br>
  Creative Destruction Lab · StartX · parallel18 · ERA · Seedcamp · Startmate · Startup Wise Guys · J-Startup · Iterative · Surge · Astana Hub · Platanus · Baobab Network · Start-Up Chile · Village Global · Founders Factory · Alibaba Entrepreneurs Fund · ZhenFund · MiraclePlus · EIC Accelerator · imec.istart · Barcelona &amp; Catalonia Startup Hub · US SBIR awards<br>
  Andreessen Horowitz · Index Ventures · Khosla Ventures · Kima Ventures · Northzone · Point Nine · SV Angel<br>
  Turkey: Workup · KWORKS · Lonca · PİLOT · QNBEYOND · Garanti BBVA Partners · Sabancı ARF · Endeavor ScaleUp · 212 · Simya VC and 25 more<br>
  JSON, CSV and Excel — with founder profiles (LinkedIn, X), industries, countries, coordinates and exits. New startups and rounds all through the day. No sign-up, no key.
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json"><img alt="startups" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fyigitmeteozcan%2Fstartups%2Fmain%2Fdata%2Fstats.json&query=%24.startups&label=startups&color=blue"></a>
  <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json"><img alt="founders" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fyigitmeteozcan%2Fstartups%2Fmain%2Fdata%2Fstats.json&query=%24.founders&label=founders&color=blueviolet"></a>
  <a href="STATS.md"><img alt="updated" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fyigitmeteozcan%2Fstartups%2Fmain%2Fdata%2Fstats.json&query=%24.generatedAt&label=updated&color=informational"></a>
  <a href="https://github.com/yigitmeteozcan/startups/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/yigitmeteozcan/startups?style=flat&color=yellow"></a>
  <a href="https://github.com/yigitmeteozcan/startups/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/yigitmeteozcan/startups/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-green"></a>
</p>

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/"><b>🔎 Open the live explorer</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/parks.html"><b>🏢 Technoparks</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/today.html"><b>📬 What’s new for you</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/thesis.html"><b>🎯 Match your thesis</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/funding.html"><b>💶 Funding rounds</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/alumni.html"><b>🕴️ Founder mafias</b></a> ·
  <a href="https://yigitmeteozcan.github.io/startups/jobs.html"><b>💼 Startup jobs in Turkey</b></a><br>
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

Accelerator portfolios are scattered across more than thirty websites, each with its own format, filters and gaps, and the databases that cover several of them usually ask for an account or a subscription. This project puts them into **one clean, consistent dataset**, looks for new startups all through the day and gives it all away: no sign-up, no key, every record as a file. So you can:

- **Build lead lists** — every YC, Techstars or Antler company in a country or industry, with founder names and LinkedIn profiles.
- **Research markets and investors** — which accelerators back which sectors, how cohorts have shifted year by year, who exited.
- **Ship apps and dashboards** — a free, stable JSON API with no key and no scraping on your side.
- **Train and evaluate models** — a labelled dataset of real companies with descriptions, industries and outcomes (companies in several portfolios are linked via `alsoIn`).

**Sources:** [Y Combinator](https://www.ycombinator.com/companies) (6,475) · [Plug and Play](https://www.plugandplaytechcenter.com/innovation-services/startups/our-startups) (5,668) · [Techstars](https://www.techstars.com/portfolio) (5,208) · [Barcelona & Catalonia Startup Hub](https://startupshub.catalonia.com/list-of-startups) (2,462) · [500 Global](https://500.co/portfolio) (2,244) · [EIC Accelerator (EU)](https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en) (2,215) · [US SBIR awards](https://www.sbir.gov/awards) (2,128) · [Creative Destruction Lab](https://creativedestructionlab.com/companies/) (1,923) · [Antler](https://www.antler.co/portfolio) (1,119) · [Kima Ventures](https://www.kimaventures.com/portfolio) (1,015) · [Turkish startups with a round or exit](https://yigitmeteozcan.github.io/startups/funding.html?in=turkey) (913) · [Andreessen Horowitz](https://a16z.com/portfolio/) (900) · [StartX](https://startx.com/companies) (876) · [SOSV (HAX, IndieBio)](https://sosv.com/portfolio/) (793) · [Entrepreneur First](https://www.joinef.com/portfolio/) (546) · [parallel18](https://parallel18.com/startup-directory/) (527) · [Alchemist](https://www.alchemistaccelerator.com/portfolio) (515) · [More Turkish programs](https://github.com/yigitmeteozcan/startups/blob/main/src/data/turkey-programs.json) (431) · [imec.istart](https://www.imecistart.com/portfolio) (396) · [ERA](https://www.eranyc.com/companies/) (384) · [Index Ventures](https://www.indexventures.com/companies/) (335) · [Seedcamp](https://seedcamp.com/our-companies/) (326) · [a16z speedrun](https://speedrun.a16z.com/companies) (323) · [Startmate](https://www.startmate.com/portfolio) (317) · [Startup Wise Guys](https://startupwiseguys.com/portfolio/) (305) · [J-Startup](https://www.j-startup.go.jp/en/startups/) (267) · [İTÜ Çekirdek](https://girisimler.itucekirdek.com/) (229) · [Iterative](https://www.iterative.vc/companies) (199) · [Point Nine](https://www.pointnine.com/all-companies) (198) · [SparkLabs](https://www.sparklabs.co.kr/en/portfolio) (187) · [Workup (İş Bankası)](https://www.workup.ist/) (180) · [SV Angel](https://svangel.com/portfolio) (162) · [Surge (Peak XV)](https://surge.peakxv.com/) (149) · [Northzone](https://northzone.com/portfolio) (143) · [Khosla Ventures](https://www.khoslaventures.com/portfolio) (126) · [Astana Hub](https://astanahub.com/en/) (122) · [KWORKS](https://kworks.ku.edu.tr/) (118) · [Lonca (Kuveyt Türk)](https://www.loncagirisim.com/) (110) · [Founder Institute](https://fi.co/graduates) (101) · [Platanus](https://platan.us/portafolio) (93) · [Alibaba Entrepreneurs Fund (HK)](https://www.ent-fund.org/en/portfolio/hk) (84) · [PİLOT (Türk Telekom)](https://ttventures.com.tr/pilot) (79) · [Baobab Network](https://thebaobabnetwork.com/portfolio) (62) · [QNBEYOND](https://qnbeyond.com/) (60) · [Village Global](https://www.villageglobal.com/portfolio) (54) · [212 and Simya VC](https://212.vc/portfolio/) (48) · [ZhenFund](https://www.zhenfund.com/en/company) (32) · [Founders Factory](https://foundersfactory.com/portfolio/) (29) · [Start-Up Chile](https://startupchile.org/en/portfolio/) (20) · [MiraclePlus](https://www.miracleplus.com/en/companies) (12)

### 📥 Go through startups like an inbox

[The explorer](https://yigitmeteozcan.github.io/startups/) opens as an inbox: lists on the left, startups in the middle, the full profile on the right.

- **Fast.** Arrow keys or <kbd>J</kbd> <kbd>K</kbd> to move, <kbd>S</kbd> to save, <kbd>E</kbd> to pass. <kbd>Ctrl</kbd> <kbd>K</kbd> (or <kbd>⌘</kbd> <kbd>K</kbd>) finds any startup, investor or thesis from any page.
- **A page for every startup.** Signals, facts, founders, known rounds, similar startups and the investors with deals like it, on a link you can send: [Stripe](https://yigitmeteozcan.github.io/startups/startup.html?id=yc-stripe).
- **Analyst note.** One click writes it all up as text for an email, Notion or your CRM, with the questions the data can't answer. Fixed rules, no AI.
- **Take a list with you.** Tick the ones you want, or all of them, and pick your columns: one row per startup or per founder, as Excel, CSV or JSON, or copied into Sheets, a mail or a chat. Works on every list of the site.
- **Or as an online sheet.** One button turns up to 1,000 rows into a [table with its own link](https://yigitmeteozcan.github.io/startups/sheet.html): no account, room for your notes, and one more click into Google Sheets. The rows live in the link itself, nothing is stored.
- **Shortlists.** Saved startups stay on your device. Share them as a link, or [push them into your pipeline](#-push-startups-into-your-pipeline).

### 🎯 Match a fund thesis

Write what a fund backs in plain words and get [the startups that fit](https://yigitmeteozcan.github.io/startups/thesis.html), best first, with the reasons shown:

> *We back pre-seed and seed fintech and AI startups in Turkey and MENA. No crypto.*

- **It shows its work.** Each startup says what matches (✓), what is probable (≈) and what the data doesn't know (?). Exited, acquired and closed companies are left out.
- **Start from a real fund.** Pick one of 2,365 investors and the filters fill in from the sectors, countries and stages it has backed in Europe since 2024.
- **Use it anywhere.** Every thesis is a link you can share, a CSV, a list in your [pipeline](#-push-startups-into-your-pipeline), `--thesis="…"` in [push.js](integrations/README.md) or `?thesis=` on the [REST server](#rest-api-server).
- **It stays with you.** Matching runs in your browser with [plain rules](docs/match.js), no AI service: what you type isn't sent anywhere.

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/thesis.html"><img src="docs/screenshot-thesis.png" alt="Thesis match: a fund thesis written in plain words, the filters read from it, and the startups that fit with the reasons shown" width="760"></a>
</p>

Raising instead? [Investors](https://yigitmeteozcan.github.io/startups/investors.html) works the other way round: choose your sector, country and stage to see who already backs startups like yours.

### 🕴️ Find founders by where they worked before

[Turkey's startup mafias](https://yigitmeteozcan.github.io/startups/alumni.html): 196 founders who left one of 45 Turkish companies, like [Peak](https://yigitmeteozcan.github.io/startups/alumni.html?from=peak), [Dream Games](https://yigitmeteozcan.github.io/startups/alumni.html?from=dream-games), [Akbank](https://yigitmeteozcan.github.io/startups/alumni.html?from=akbank) and [Getir](https://yigitmeteozcan.github.io/startups/alumni.html?from=getir). Each comes with the startup, its last known round and the proof: the news article that says so, or what founders write about themselves. The job has to come before the startup, and only proven ones are counted, so the real numbers are higher. The [family tree](https://yigitmeteozcan.github.io/startups/alumni.html?tree=Turkey) shows who came out of which company. The file holds founders from companies elsewhere too (2,864 in all, for example [Palantir](https://yigitmeteozcan.github.io/startups/alumni.html?from=palantir) and [Stripe](https://yigitmeteozcan.github.io/startups/alumni.html?from=stripe)). Data: [`alumni.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/alumni.json).

### 📡 See who may raise next

[Raise radar](https://yigitmeteozcan.github.io/startups/raise.html) ranks 7,062 European startups by the odds of a new round in the next 6 months. A machine learning model (boosted trees) learned them from 52,972 European rounds since the 1990s: the startup's own pace, the size and stage of the last round, how often other startups of its investors raised again, and how busy its sector and country are. Whoever raised in the last six months is left out, and startups before a Series A have a model of their own. We tested it on 13 days in the past, using only what was known that day: **17% of the top 100 raised within 6 months, against 5% of all; within a year 29%, against 10%**; of the startups before a Series A, 11% against 5%. The first list of every month is [kept unchanged](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/raise-log.json), so anyone can check how it did. It is a guess from announced rounds, not investment advice. Data: [`raise.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/raise.json).

### 📈 Is this round normal?

[Type a deal](https://yigitmeteozcan.github.io/startups/trends.html): an amount, a stage, a sector, a country. You see where it stands among the European rounds of the last 12 months, with the middle round and the quarters around it, how sizes changed since 2019, and how many startups raise again after that stage. The page shows the same numbers from PitchBook, Carta and Antler next to ours, so you can judge them yourself. Below it: money in Europe per month, what each accelerator picks, where new startups come from and what became of every Y Combinator cohort. All of it is in [`benchmarks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/benchmarks.json) and [`trends.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/trends.json).

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/trends.html"><img src="docs/screenshot-trends.png" alt="Is this round normal? A €4M seed round among the seed rounds of the last 12 months in Europe, with the middle round and the quarters around it" width="760"></a>
</p>

### 🗺️ See them on a map

[Startups on the map](https://yigitmeteozcan.github.io/startups/?view=map): every startup at its city (or in the middle of its country when the city is unknown). [Turkey's technoparks on the map](https://yigitmeteozcan.github.io/startups/parks.html?view=map): every park with the companies inside, down to the streets of [OpenStreetMap](https://www.openstreetmap.org/copyright). Your filters stay on, and a click on a place lists who is there. For maps of your own: [`geo.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/geo.json), and `lat` and `lng` of every park in [`technoparks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/technoparks.json).

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/parks.html?view=map"><img src="docs/screenshot-map.png" alt="The map of Turkey's technoparks: a bubble for every city with the number of companies, and the parks beside it" width="760"></a>
</p>

## 🏆 Accelerator scoreboard

How the portfolios compare, recomputed every day from the data (also as [`leaderboard.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/leaderboard.json)). Exits are what each accelerator or its directory says. Some list every one, many list none, so compare exit rates with care.

| Accelerator | Companies | Exits | Exit rate | Unicorns | Countries | Top country | Years | Founder profiles |
|---|--:|--:|--:|--:|--:|---|---|--:|
| [Y Combinator](https://www.ycombinator.com/companies) | 6,475 | 908 | 14.0% | 117 | 85 | United States | 2005–2027 | 12,227 |
| [Plug and Play](https://www.plugandplaytechcenter.com/innovation-services/startups/our-startups) | 5,668 | 597 | 10.5% | 53 | 75 | Japan | — | 61 |
| [Techstars](https://www.techstars.com/portfolio) | 5,208 | 661 | 12.7% | 27 | 83 | United States | 2007–2026 | 25 |
| [Barcelona & Catalonia Startup Hub](https://startupshub.catalonia.com/list-of-startups) | 2,462 | 2 | 0.1% | 2 | 1 | Spain | — | 45 |
| [500 Global](https://500.co/portfolio) | 2,244 | 700 | 31.2% | 20 | 77 | United States | 2009–2026 | 5,209 |
| [EIC Accelerator (EU)](https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en) | 2,215 | 5 | 0.2% | 0 | 35 | Spain | 2015–2026 | 13 |
| [US SBIR awards](https://www.sbir.gov/awards) | 2,128 | 18 | 0.8% | 1 | 1 | United States | 2019–2023 | 21 |
| [Creative Destruction Lab](https://creativedestructionlab.com/companies/) | 1,923 | 32 | 1.7% | 2 | 43 | Canada | 2012–2025 | 344 |
| [Antler](https://www.antler.co/portfolio) | 1,119 | 4 | 0.4% | 2 | 31 | United States | 2018–2026 | 9 |
| [Kima Ventures](https://www.kimaventures.com/portfolio) | 1,015 | 58 | 5.7% | 7 | 30 | France | — | 30 |
| [Andreessen Horowitz](https://a16z.com/portfolio/) | 900 | 213 | 23.7% | 52 | 27 | United States | — | 732 |
| [StartX](https://startx.com/companies) | 876 | 44 | 5.0% | 4 | 21 | United States | — | 9 |
| [SOSV (HAX, IndieBio)](https://sosv.com/portfolio/) | 793 | 47 | 5.9% | 5 | 51 | United States | 1990–2026 | 1,632 |
| [Entrepreneur First](https://www.joinef.com/portfolio/) | 546 | 7 | 1.3% | 0 | 8 | United Kingdom | 2014–2026 | 1,049 |
| [parallel18](https://parallel18.com/startup-directory/) | 527 | 7 | 1.3% | 0 | 18 | Puerto Rico | — | 0 |
| [Alchemist](https://www.alchemistaccelerator.com/portfolio) | 515 | 74 | 14.4% | 3 | 35 | United States | 2012–2026 | 1,014 |
| [More Turkish programs](https://github.com/yigitmeteozcan/startups/blob/main/src/data/turkey-programs.json) | 431 | 1 | 0.2% | 0 | 1 | Turkey | 2018–2026 | 1 |
| [imec.istart](https://www.imecistart.com/portfolio) | 396 | 53 | 13.4% | 0 | 4 | Belgium | 2008–2026 | 1 |
| [ERA](https://www.eranyc.com/companies/) | 384 | 50 | 13.0% | 0 | 4 | United States | 2011–2026 | 774 |
| [Index Ventures](https://www.indexventures.com/companies/) | 335 | 42 | 12.5% | 20 | 22 | United States | — | 167 |
| [Seedcamp](https://seedcamp.com/our-companies/) | 326 | 15 | 4.6% | 2 | 26 | United Kingdom | 2007–2026 | 7 |
| [a16z speedrun](https://speedrun.a16z.com/companies) | 323 | 1 | 0.3% | 0 | 12 | United States | 2018–2026 | 655 |
| [Startmate](https://www.startmate.com/portfolio) | 317 | 8 | 2.5% | 0 | 5 | Australia | 2017–2026 | 397 |
| [Startup Wise Guys](https://startupwiseguys.com/portfolio/) | 305 | 27 | 8.9% | 1 | 40 | Estonia | 2012–2023 | 4 |
| [J-Startup](https://www.j-startup.go.jp/en/startups/) | 267 | 29 | 10.9% | 0 | 1 | Japan | — | 39 |
| [İTÜ Çekirdek](https://girisimler.itucekirdek.com/) | 229 | 1 | 0.4% | 0 | 6 | Turkey | — | 0 |
| [Iterative](https://www.iterative.vc/companies) | 199 | 2 | 1.0% | 1 | 12 | Singapore | 2020–2026 | 0 |
| [Point Nine](https://www.pointnine.com/all-companies) | 198 | 63 | 31.8% | 7 | 33 | Germany | 2008–2026 | 3 |
| [SparkLabs](https://www.sparklabs.co.kr/en/portfolio) | 187 | 31 | 16.6% | 0 | 6 | South Korea | 2000–2024 | 196 |
| [Workup (İş Bankası)](https://www.workup.ist/) | 180 | 1 | 0.6% | 0 | 1 | Turkey | 2017–2026 | 0 |
| [SV Angel](https://svangel.com/portfolio) | 162 | 43 | 26.5% | 67 | 7 | United States | — | 46 |
| [Surge (Peak XV)](https://surge.peakxv.com/) | 149 | 1 | 0.7% | 1 | 13 | India | — | 330 |
| [Northzone](https://northzone.com/portfolio) | 143 | 44 | 30.8% | 2 | 17 | United States | — | 37 |
| [Khosla Ventures](https://www.khoslaventures.com/portfolio) | 126 | 14 | 11.1% | 15 | 11 | United States | — | 31 |
| [Astana Hub](https://astanahub.com/en/) | 122 | 0 | 0.0% | 0 | 11 | Kazakhstan | 2022–2026 | 0 |
| [KWORKS](https://kworks.ku.edu.tr/) | 118 | 0 | 0.0% | 0 | 1 | Turkey | 2020–2026 | 0 |
| [Lonca (Kuveyt Türk)](https://www.loncagirisim.com/) | 110 | 0 | 0.0% | 0 | 1 | Turkey | 2017–2026 | 0 |
| [Founder Institute](https://fi.co/graduates) | 101 | 20 | 19.8% | 2 | 33 | United States | — | 120 |
| [Platanus](https://platan.us/portafolio) | 93 | 0 | 0.0% | 0 | 10 | Chile | 2020–2025 | 0 |
| [Alibaba Entrepreneurs Fund (HK)](https://www.ent-fund.org/en/portfolio/hk) | 84 | 5 | 6.0% | 1 | 7 | Hong Kong | 2016–2026 | 175 |
| [PİLOT (Türk Telekom)](https://ttventures.com.tr/pilot) | 79 | 1 | 1.3% | 0 | 1 | Turkey | 2018–2025 | 0 |
| [Baobab Network](https://thebaobabnetwork.com/portfolio) | 62 | 3 | 4.8% | 0 | 16 | Nigeria | — | 0 |
| [QNBEYOND](https://qnbeyond.com/) | 60 | 2 | 3.3% | 0 | 2 | Turkey | 2020–2026 | 0 |
| [Village Global](https://www.villageglobal.com/portfolio) | 54 | 2 | 3.7% | 1 | 8 | United States | — | 25 |
| [212 and Simya VC](https://212.vc/portfolio/) | 48 | 1 | 2.1% | 1 | 11 | Turkey | — | 0 |
| [ZhenFund](https://www.zhenfund.com/en/company) | 32 | 6 | 18.8% | 1 | 4 | China | — | 6 |
| [Founders Factory](https://foundersfactory.com/portfolio/) | 29 | 1 | 3.4% | 0 | 7 | United Kingdom | — | 0 |
| [Start-Up Chile](https://startupchile.org/en/portfolio/) | 20 | 0 | 0.0% | 1 | 3 | Chile | — | 11 |
| [MiraclePlus](https://www.miracleplus.com/en/companies) | 12 | 0 | 0.0% | 0 | 1 | China | — | 0 |

_Rates reflect what each accelerator publishes: some list every startup they have worked with, others only the ones they invested in, and exits / unicorns are only as complete as each source marks them. Treat this as a starting point, not a ranking._

## ℹ️ Metadata

> Last updated: **2026-12-31**

- **37,774** startups across **50** portfolio sources, in 41,208 records: a startup that went through two accelerators has one for each, linked by `sameAs`
- **746** accelerator programs / cohorts
- **843** industry verticals
- **126** countries · **104** world regions, across **31** cohort years
- 🦄 **246** unicorns · 💰 **3,488** exits · 🌱 **29** B Corps · 👤 **25,634** founder profiles
- 📦 **219** companies no longer listed by their source are kept (`listed: false`) — nothing is ever deleted

### Source freshness

| Source | Companies | Status | Last live fetch |
|---|---|---|---|
| [Y Combinator](https://www.ycombinator.com/companies) | 6,475 | ✅ live | 2026-12-31 |
| [Plug and Play](https://www.plugandplaytechcenter.com/innovation-services/startups/our-startups) | 5,668 | ⚠️ cached | 2026-12-30 |
| [Techstars](https://www.techstars.com/portfolio) | 5,208 | ✅ live | 2026-12-31 |
| [Barcelona & Catalonia Startup Hub](https://startupshub.catalonia.com/list-of-startups) | 2,462 | ✅ live | 2026-12-31 |
| [500 Global](https://500.co/portfolio) | 2,244 | ⚠️ cached | 2026-12-28 |
| [EIC Accelerator (EU)](https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en) | 2,215 | ✅ live | 2026-12-31 |
| [US SBIR awards](https://www.sbir.gov/awards) | 2,128 | ✅ live | 2026-12-31 |
| [Creative Destruction Lab](https://creativedestructionlab.com/companies/) | 1,923 | ✅ live | 2026-12-31 |
| [Antler](https://www.antler.co/portfolio) | 1,119 | ✅ live | 2026-12-31 |
| [Kima Ventures](https://www.kimaventures.com/portfolio) | 1,015 | ✅ live | 2026-12-31 |
| [Turkish startups with a round or exit](https://yigitmeteozcan.github.io/startups/funding.html?in=turkey) | 913 | ✅ live | 2026-12-31 |
| [Andreessen Horowitz](https://a16z.com/portfolio/) | 900 | ✅ live | 2026-12-31 |
| [StartX](https://startx.com/companies) | 876 | ✅ live | 2026-12-31 |
| [SOSV (HAX, IndieBio)](https://sosv.com/portfolio/) | 793 | ✅ live | 2026-12-31 |
| [Entrepreneur First](https://www.joinef.com/portfolio/) | 546 | ✅ live | 2026-12-31 |
| [parallel18](https://parallel18.com/startup-directory/) | 527 | ✅ live | 2026-12-31 |
| [Alchemist](https://www.alchemistaccelerator.com/portfolio) | 515 | ⚠️ cached | 2026-12-16 |
| [More Turkish programs](https://github.com/yigitmeteozcan/startups/blob/main/src/data/turkey-programs.json) | 431 | ✍️ by hand, from news pages | 2026-12-31 |
| [imec.istart](https://www.imecistart.com/portfolio) | 396 | ✅ live | 2026-12-31 |
| [ERA](https://www.eranyc.com/companies/) | 384 | ✅ live | 2026-12-31 |
| [Index Ventures](https://www.indexventures.com/companies/) | 335 | ✅ live | 2026-12-31 |
| [Seedcamp](https://seedcamp.com/our-companies/) | 326 | ✅ live | 2026-12-31 |
| [a16z speedrun](https://speedrun.a16z.com/companies) | 323 | ✅ live | 2026-12-31 |
| [Startmate](https://www.startmate.com/portfolio) | 317 | ✅ live | 2026-12-31 |
| [Startup Wise Guys](https://startupwiseguys.com/portfolio/) | 305 | ✅ live | 2026-12-31 |
| [J-Startup](https://www.j-startup.go.jp/en/startups/) | 267 | ✅ live | 2026-12-31 |
| [İTÜ Çekirdek](https://girisimler.itucekirdek.com/) | 229 | ✅ live | 2026-12-31 |
| [Iterative](https://www.iterative.vc/companies) | 199 | ⚠️ cached | 2026-12-23 |
| [Point Nine](https://www.pointnine.com/all-companies) | 198 | ✅ live | 2026-12-31 |
| [SparkLabs](https://www.sparklabs.co.kr/en/portfolio) | 187 | ✅ live | 2026-12-31 |
| [Workup (İş Bankası)](https://www.workup.ist/) | 180 | ✍️ by hand, from news pages | 2026-12-31 |
| [SV Angel](https://svangel.com/portfolio) | 162 | ✅ live | 2026-12-31 |
| [Surge (Peak XV)](https://surge.peakxv.com/) | 149 | ✅ live | 2026-12-31 |
| [Northzone](https://northzone.com/portfolio) | 143 | ✅ live | 2026-12-31 |
| [Khosla Ventures](https://www.khoslaventures.com/portfolio) | 126 | ✅ live | 2026-12-31 |
| [Astana Hub](https://astanahub.com/en/) | 122 | ✅ live | 2026-12-31 |
| [KWORKS](https://kworks.ku.edu.tr/) | 118 | ✍️ by hand, from news pages | 2026-12-31 |
| [Lonca (Kuveyt Türk)](https://www.loncagirisim.com/) | 110 | ✍️ by hand, from news pages | 2026-12-31 |
| [Founder Institute](https://fi.co/graduates) | 101 | ✅ live | 2026-12-31 |
| [Platanus](https://platan.us/portafolio) | 93 | ✅ live | 2026-12-31 |
| [Alibaba Entrepreneurs Fund (HK)](https://www.ent-fund.org/en/portfolio/hk) | 84 | ✅ live | 2026-12-31 |
| [PİLOT (Türk Telekom)](https://ttventures.com.tr/pilot) | 79 | ✍️ by hand, from news pages | 2026-12-31 |
| [Baobab Network](https://thebaobabnetwork.com/portfolio) | 62 | ✅ live | 2026-12-31 |
| [QNBEYOND](https://qnbeyond.com/) | 60 | ✍️ by hand, from news pages | 2026-12-31 |
| [Village Global](https://www.villageglobal.com/portfolio) | 54 | ✅ live | 2026-12-31 |
| [212 and Simya VC](https://212.vc/portfolio/) | 48 | ✍️ by hand, from news pages | 2026-12-31 |
| [ZhenFund](https://www.zhenfund.com/en/company) | 32 | ✅ live | 2026-12-31 |
| [Founders Factory](https://foundersfactory.com/portfolio/) | 29 | ✅ live | 2026-12-31 |
| [Start-Up Chile](https://startupchile.org/en/portfolio/) | 20 | ✅ live | 2026-12-31 |
| [MiraclePlus](https://www.miracleplus.com/en/companies) | 12 | ✅ live | 2026-12-31 |

_"cached" means the last live fetch failed or looked broken, so the previously committed records were kept rather than dropped._

## 🚀 Quick start

Every endpoint is a plain HTTPS GET that returns JSON — no key, no sign-up, CORS enabled, so it works from a backend, a script, a notebook or straight from a web page.

```bash
# just Y Combinator
curl https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/yc.json

# just the unicorns
curl https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/unicorns.json

# everything (41,208 records)
curl https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json
```

```python
import requests
yc = requests.get("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/yc.json").json()
print(len(yc), "YC companies")
```

```javascript
// works in the browser too (CORS)
const yc = await fetch("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/yc.json").then((r) => r.json());
```

> The JSON files come straight from GitHub and can be read from a browser (CORS). The same paths also work on jsDelivr (`https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/…`), but it turns some requests away because this repository is over its size limit, so use it as the second choice. For an app, take the file for one source or slice and keep a copy: GitHub slows down an address that asks very often, and most files change a few times a day at most.


### Recipes

```python
import requests

base = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data"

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

**10,872 European funding rounds since 2024**, refreshed several times a day from the [Tech.eu Funding Explorer](https://funding.tech.eu/) (CC BY 4.0). Rounds of companies in this dataset are linked to them, so you can go from *who just raised* to *who founded it and which accelerator backed it*.

- **Browse** them on the [funding page](https://yigitmeteozcan.github.io/startups/funding.html): search by investor, filter by country, sector, stage and size, and export what you need. *Make a post* turns a country or sector into a [picture and a text](https://yigitmeteozcan.github.io/startups/funding.html?recap=year) for LinkedIn.
- **Get them in Slack or a feed reader:** subscribe to [`funding.xml`](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.xml) (in Slack with the RSS app: `/feed subscribe https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.xml`).
- **Per investor:** the [investor pages](https://yigitmeteozcan.github.io/startups/investors.html) ([`investors.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/investors.json)) show what an investor backs now, its usual round size, co-investors, all its rounds in Europe since the 1990s, its best funded startups and its exits. Only complete records are shown: ten rounds or more, and a home city and website from Wikidata (CC0) or confirmed by the investor's own site. Everybody else with three or more rounds is in [`funds.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/funds.json).
- **Before 2024:** [`rounds-past.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/rounds-past.json) has the European rounds from the 1990s to 2023 and [`europe-exits.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/europe-exits.json) who was bought or went public (Tech.eu, CC BY 4.0).
- **Only what concerns you:** follow a thesis, investors or saved startups on [What’s new](https://yigitmeteozcan.github.io/startups/today.html) and see what came in since your last visit. No account; the list stays in your browser.
- **As a weekly summary:** [What’s new](https://yigitmeteozcan.github.io/startups/today.html?post=1) has this week as a text ready to post: the biggest rounds, new startups and deadlines.
- **Per company:** `rounds` in the JSON lists every known round, newest first.
- **Coverage:** Europe, including Türkiye and the UK. Elsewhere `rounds` has what headlines and SEC filings tell; an empty list does not mean a company never raised.
- **Turkey:** [1,167 rounds of Turkish startups](https://yigitmeteozcan.github.io/startups/funding.html?in=turkey) since 2008, with what each company does and its website ([`turkey-rounds.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/turkey-rounds.json), [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/turkey-rounds.csv)), and [130 Turkish companies that were bought](https://yigitmeteozcan.github.io/startups/funding.html?in=turkey&only=exits) ([`turkey-exits.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/turkey-exits.json)).
- **More sources in one list:** [928 rounds](https://yigitmeteozcan.github.io/startups/funding.html?in=world) outside Tech.eu since 2024 ([`raises.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/raises.json)). Most are in the US and the rest of the world, read from the news startups list on their pages at Y Combinator, their own announcements, Hacker News, TechNode (China), LatamList (Latin America) and Wamda (Middle East): only what a headline says plainly, with a link to the story. Small European rounds come from the [Barcelona & Catalonia Startup Hub](https://startupshub.catalonia.com/), which gives the month (`month: true`).
- **US rounds from the SEC:** [4,569 rounds](https://yigitmeteozcan.github.io/startups/funding.html?in=world&only=sec) US companies reported to the SEC on a Form D since October 2025 ([`filings.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/filings.json)): how much was sold, of how much, since when and to how many investors. Funds, listed companies and amendments are left out. Many of these rounds are never announced.
- **Live:** [every new round in the world](https://yigitmeteozcan.github.io/startups/funding.html), newest first; the page looks for new ones by itself.
- **In the US:** [3,550 grants to startups](https://yigitmeteozcan.github.io/startups/funding.html?in=us) from the National Science Foundation and the National Institutes of Health since 2024 ([`grants.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/grants.json)): who won, for building what, where and how much. The grant takes no shares.

```python
rounds = requests.get("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/funding.json").json()

# Accelerator-backed companies that raised €5M or more this year
big = [r for r in rounds if r.get("portfolio") and (r["amountEur"] or 0) >= 5e6 and r["date"] >= "2026-01-01"]
```

## 🚀 Movers

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/movers.html"><img src="docs/screenshot-movers.png" alt="Movers: startups that grow fast and are not famous yet, each with what grew and how unusual that is for its size" width="760"></a>
</p>

- [Movers](https://yigitmeteozcan.github.io/startups/movers.html) ([`movers.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/movers.json)): who is growing fast and not famous yet. Team growth, new jobs, GitHub stars, npm downloads, Hugging Face models and Hacker News, each measured against startups of the same size, so that ten new people at a team of ten count for more than a thousand stars at a famous project. Unicorns, big teams and well-known repositories are left out of the first list. Counted again several times a day.
- **Medicine:** the board also shows who was just cleared by the FDA or registered a clinical study. All 749 since 2024 are in [`milestones.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/milestones.json) and on the startups themselves.
- **EU money:** 1,338 of these startups take part in 3,492 EU research projects, each with its share of the money and the official page ([`eu-projects.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/eu-projects.json), from CORDIS).


## 🌱 Early projects: hackathon winners and new launches

[841 projects](https://yigitmeteozcan.github.io/startups/projects.html) whose teams say on GitHub that they won, placed or were finalists at a hackathon in the last months. The ones still being built weeks after the event come first, because most hackathon projects stop on Sunday evening. A second list has [113 products shown on Hacker News](https://yigitmeteozcan.github.io/startups/projects.html?list=launches) that sound like a company: customers, prices, a team, a waitlist. A third has [1,937 independent AI startups](https://yigitmeteozcan.github.io/startups/projects.html?list=indie) that founders added to an open list themselves, the newest first.

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/projects.html"><img src="docs/screenshot-early.png" alt="Early projects: hackathon winners with what the team says it won, whether it is still being built, its website and its topics" width="760"></a>
</p>

- It is the **makers' own claim**, shown as one, and these are projects, not companies yet.
- Found several times a day with the official searches of GitHub and [Hacker News](https://hn.algolia.com/api). No contact details or usernames are collected, and a repository that is deleted or made private leaves the list.
- For AI assistants, the best of both lists as [one short text file](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/leads.md).
- Did you run a hackathon? [Send the list of finalists](https://github.com/yigitmeteozcan/startups/issues/new?template=add-project.yml). The same form takes a project off the list.

## 🏢 Turkish technopark directory

**The open directory of companies in Turkey's technoparks** (teknopark, teknokent): [11,458 companies in 79 parks](https://yigitmeteozcan.github.io/startups/parks.html), from the lists the parks publish. In Turkey: ODTÜ, Bilkent CYBERPARK, İTÜ ARI, Yıldız, Bilişim Vadisi (four campuses, one of them in Baku), Teknopark İstanbul, Teknopark İzmir, GOSB, Erciyes, Ankara, Entertech, Hacettepe, Antalya, Ulutek, Mersin and dozens more, from Aksaray to Zaim. Missing are the parks that publish no list or don't allow it to be read. A company its park's list lacks is added when another open source gives it an address there (the [GLEIF](https://www.gleif.org) register and [OpenAlex](https://openalex.org) papers, both CC0, CORDIS or its own website); `foundAt` says which. The file also keeps three research parks in the US and one in Baku (`parks[].country`), which the page leaves out. Name, park, sector and website; what the company does, its LinkedIn and X pages and the year it was founded where its own site says so; team size where the park gives it; rounds since 2024, and research projects paid by the EU ([CORDIS](https://cordis.europa.eu), © European Union, CC BY 4.0, matched by registered name); European patents ([linked open EP data](https://data.epo.org/linked-data), European Patent Office, CC BY 4.0, matched by hand). The young ones and those in a park's incubator come first.

**A list of its own.** A technopark rents offices, in Turkey with a tax break for R&D, and picks nobody, so these companies are never mixed with the startups above or counted among them. Company facts only: no people and no phone numbers, and the only e-mail address is a general one (info@) that the company links on its own site. Where a park gives no website, we look for it, and take one only if the page shows the registered company name (`websiteFrom: "search"`). A line written by hand from another page carries that page (`source`). Universities, associations and other tenants that are no companies are marked (`kind`), innovation sites of large firms too (`corporate`). Data: [`technoparks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/technoparks.json).

## 🧭 Scouting Engine: find them with your own AI

The dataset has the startups that are already in a portfolio. To find the ones that are not, open the [Scouting Engine](https://yigitmeteozcan.github.io/startups/scout.html) (the Lite version, one open text file), write a fund's name or who you want to find, and press a button: your own ChatGPT or Claude opens with the message filled in, for **startups and for founders**.

<p align="center">
  <a href="https://yigitmeteozcan.github.io/startups/scout.html"><img src="docs/screenshot-scout.png" alt="Scouting Engine: a box for who you want to find, with buttons that open ChatGPT or Claude, how it works, and a button to ask your own AI what the file does" width="760"></a>
</p>

- The work is done by [`SCOUT.md`](docs/scout.md), a plain text manual your AI follows: what counts as a lead, where to look in each region and sector, how to check a claim, and when to say no.
- Nothing is sent until you press send, and the file never sends a message for you.
- Don't trust it? The page has a second button that asks your AI to explain the file without following it.

## 🏁 Demo days, startup events and deadlines

The next [demo days, startup events and deadlines](https://yigitmeteozcan.github.io/startups/events.html) by date: Y Combinator, Techstars and a16z speedrun demo days, Web Summit, 4YFN, VivaTech, Take Off İstanbul and others, each looked up on the organiser's own page, next to open funding calls and hackathons. Each comes with a draft for your Google, Outlook or Apple calendar, or [all of them at once](https://yigitmeteozcan.github.io/startups/events.html). The rest comes from [Hack Club Hackathons](https://hackathons.hackclub.com/) (for high school students), the [EU Funding & Tenders Portal](https://ec.europa.eu/info/funding-tenders/opportunities/portal/), the open [conference list](https://github.com/tech-conferences/conference-data) (MIT) and [the community](community/README.md). [Add yours](https://github.com/yigitmeteozcan/startups/issues/new?template=add-event.yml).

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

## 🤖 Ask your AI assistant

Let Claude, Cursor or VS Code search the dataset for you. Free, no key. [**Connect Claude**](https://yigitmeteozcan.github.io/startups/connect.html) shows how for each app; for the Claude desktop app it is one file to open.

```bash
claude mcp add startups -- npx -y https://yigitmeteozcan.github.io/startups/mcp.tgz
```

Then ask in your own words:

> *Which startups fit a pre-seed fintech fund for Turkey and MENA? Leave out crypto.*
>
> *Who leads seed rounds in German climate tech, and what did they back lately?*
>
> *Write me a one-page brief on Stripe's closest competitors in Y Combinator.*

[Claude Desktop, Cursor and VS Code →](https://yigitmeteozcan.github.io/startups/connect.html) · [the MCP server, and how to host it](integrations/README.md#ai-assistants)

**Or have it read to you.** [Every morning](https://yigitmeteozcan.github.io/startups/today.html?morning=all) writes the request for a scheduled task: pick a field and a time, and your own ChatGPT or Claude opens with it filled in. Each day it reads one short page ([the AI one](https://yigitmeteozcan.github.io/startups/brief/ai.md), for example) and tells you what is new.

## 💻 APIs

The base URL for every endpoint is:

```
https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/
```

### 🏢 Companies

| Description | API |
|---|---|
| All companies | [`all.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json) |
| All companies (CSV) | [`all.csv`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.csv) |
| All companies (Excel, refreshed weekly) | [`all.xlsx`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.xlsx) |
| Unicorns (valued $1B+) | [`unicorns.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/unicorns.json) |
| Exited companies | [`exits.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/exits.json) |
| Certified B Corps | [`b-corps.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/b-corps.json) |
| Current accelerator session | [`current.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/current.json) |
| YC companies hiring right now (links to their open roles) | [`hiring.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/hiring.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/hiring.csv) |
| New — companies that just joined an accelerator and were first listed in the last 30 days, newest first | [`new.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/new.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/new.csv) · [RSS / Atom feed](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/new.xml) |
| Funding rounds since 2024 (Europe), with the accelerators behind them | [`funding.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/funding.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.csv) · [RSS / Atom feed](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/funding.xml) |
| US startups that won an SBIR or STTR grant since 2024 (National Science Foundation, National Institutes of Health) | [`grants.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/grants.json) |
| Hackathons, competitions and funding calls (the CSV has upcoming ones only) | [`events.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/events.json) · [CSV](https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data/events.csv) |
| Early projects: hackathon winners and finalists on GitHub, best signs first | [`projects.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/projects.json) |
| Hacker News launches that sound like a company, best signs first | [`launches.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/launches.json) |
| Independent AI startups from an open list, newest first | [`indie.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/indie.json) |
| Who may raise next in Europe, an estimate with its test on the past | [`raise.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/raise.json) · [monthly lists](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/raise-log.json) |
| What is new, one short Markdown page per field, for your AI to read | [`brief/all.md`](https://yigitmeteozcan.github.io/startups/brief/all.md) · [`llms.txt`](https://yigitmeteozcan.github.io/startups/llms.txt) |
| Startups on the move: GitHub stars, npm downloads, Hugging Face, Hacker News, started hiring, medicine | [`movers.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/movers.json) |
| FDA clearances and clinical studies of these startups since 2024 | [`milestones.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/milestones.json) |
| EU projects these startups take part in since 2014, with the money each one gets (CORDIS) | [`eu-projects.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/eu-projects.json) |
| Five old startups a day and what became of them | [`game.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/game.json) |
| Investors with three or more European rounds since 2024: sectors, countries, stages, co-investors | [`funds.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/funds.json) |
| Founders who worked at companies like Palantir, Stripe or Google, with the words it was read from | [`alumni.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/alumni.json) |
| Open jobs at YC companies: title, place, salary, link | [`jobs.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/jobs.json) |
| Press coverage of YC companies, newest first | [`news.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/news.json) |
| Everything new in the last 30 days in one list: startups, rounds, press, calls, each with the time it was added, and the big names its founders left (`left`) | [`feed.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/feed.json) |
| Open jobs at startups and technopark companies in Turkey, read on their own careers pages | [`turkey-jobs.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/turkey-jobs.json) |
| Companies in technoparks in Turkey and the US | [`technoparks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/technoparks.json) |
| Digest of the last 7 and 30 days, with a text ready to post | [`weekly.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/weekly.json) |
| What changed in the last 7 days, as shown in the live bar | [`live.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/live.json) |
| Founder directory — every founder profile with company, role and links | [`founders.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/founders.json) |
| Accelerator scoreboard (exits, unicorns, countries per accelerator) | [`leaderboard.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/leaderboard.json) |
| Benchmarks: European round sizes by stage, sector and country, the middle round per year, how many startups raise again | [`benchmarks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/benchmarks.json) |
| Trend numbers: sectors and countries per cohort, Y Combinator outcomes, European rounds per month and stage | [`trends.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/trends.json) |
| Small search index: id, name, accelerator, country, year, themes and one line for every startup | [`search.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/search.json) |
| Aggregate stats | [`stats.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/stats.json) |
| Map points — companies grouped by city / country with coordinates | [`geo.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/geo.json) |
| **Catalog of every endpoint** | [`meta.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/meta.json) |

### 🏛️ By source

<details open>
<summary>50 portfolio sources — <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/index.json">index.json</a></summary>

| Source | Companies | API |
|---|---|---|
| yc | 6475 | [`by-source/yc.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/yc.json) |
| plugandplay | 5668 | [`by-source/plugandplay.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/plugandplay.json) |
| techstars | 5208 | [`by-source/techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/techstars.json) |
| catalonia | 2462 | [`by-source/catalonia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/catalonia.json) |
| 500 | 2244 | [`by-source/500.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/500.json) |
| eic | 2215 | [`by-source/eic.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/eic.json) |
| sbir | 2128 | [`by-source/sbir.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/sbir.json) |
| cdl | 1923 | [`by-source/cdl.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/cdl.json) |
| antler | 1119 | [`by-source/antler.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/antler.json) |
| kima | 1015 | [`by-source/kima.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/kima.json) |
| turkeyraised | 913 | [`by-source/turkeyraised.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/turkeyraised.json) |
| a16z | 900 | [`by-source/a16z.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/a16z.json) |
| startx | 876 | [`by-source/startx.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/startx.json) |
| sosv | 793 | [`by-source/sosv.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/sosv.json) |
| ef | 546 | [`by-source/ef.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/ef.json) |
| parallel18 | 527 | [`by-source/parallel18.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/parallel18.json) |
| alchemist | 515 | [`by-source/alchemist.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/alchemist.json) |
| turkeyprograms | 431 | [`by-source/turkeyprograms.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/turkeyprograms.json) |
| imec | 396 | [`by-source/imec.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/imec.json) |
| era | 384 | [`by-source/era.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/era.json) |
| indexventures | 335 | [`by-source/indexventures.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/indexventures.json) |
| seedcamp | 326 | [`by-source/seedcamp.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/seedcamp.json) |
| speedrun | 323 | [`by-source/speedrun.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/speedrun.json) |
| startmate | 317 | [`by-source/startmate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/startmate.json) |
| startupwiseguys | 305 | [`by-source/startupwiseguys.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/startupwiseguys.json) |
| jstartup | 267 | [`by-source/jstartup.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/jstartup.json) |
| itucekirdek | 229 | [`by-source/itucekirdek.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/itucekirdek.json) |
| iterative | 199 | [`by-source/iterative.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/iterative.json) |
| pointnine | 198 | [`by-source/pointnine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/pointnine.json) |
| sparklabs | 187 | [`by-source/sparklabs.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/sparklabs.json) |
| workup | 180 | [`by-source/workup.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/workup.json) |
| svangel | 162 | [`by-source/svangel.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/svangel.json) |
| surge | 149 | [`by-source/surge.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/surge.json) |
| northzone | 143 | [`by-source/northzone.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/northzone.json) |
| khosla | 126 | [`by-source/khosla.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/khosla.json) |
| astanahub | 122 | [`by-source/astanahub.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/astanahub.json) |
| kworks | 118 | [`by-source/kworks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/kworks.json) |
| lonca | 110 | [`by-source/lonca.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/lonca.json) |
| founderinstitute | 101 | [`by-source/founderinstitute.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/founderinstitute.json) |
| platanus | 93 | [`by-source/platanus.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/platanus.json) |
| aef | 84 | [`by-source/aef.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/aef.json) |
| pilot | 79 | [`by-source/pilot.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/pilot.json) |
| baobab | 62 | [`by-source/baobab.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/baobab.json) |
| qnbeyond | 60 | [`by-source/qnbeyond.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/qnbeyond.json) |
| villageglobal | 54 | [`by-source/villageglobal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/villageglobal.json) |
| vc212 | 48 | [`by-source/vc212.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/vc212.json) |
| zhenfund | 32 | [`by-source/zhenfund.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/zhenfund.json) |
| foundersfactory | 29 | [`by-source/foundersfactory.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/foundersfactory.json) |
| startupchile | 20 | [`by-source/startupchile.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/startupchile.json) |
| miracleplus | 12 | [`by-source/miracleplus.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-source/miracleplus.json) |

</details>

### 🎓 By year

<details>
<summary>31 cohort years — <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/index.json">index.json</a></summary>

| Year | Companies | API |
|---|---|---|
| 2027 | 45 | [`by-year/2027.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2027.json) |
| 2026 | 1746 | [`by-year/2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2026.json) |
| 2025 | 2237 | [`by-year/2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2025.json) |
| 2024 | 2684 | [`by-year/2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2024.json) |
| 2023 | 3043 | [`by-year/2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2023.json) |
| 2022 | 2938 | [`by-year/2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2022.json) |
| 2021 | 2664 | [`by-year/2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2021.json) |
| 2020 | 2471 | [`by-year/2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2020.json) |
| 2019 | 2364 | [`by-year/2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2019.json) |
| 2018 | 1562 | [`by-year/2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2018.json) |
| 2017 | 1357 | [`by-year/2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2017.json) |
| 2016 | 1186 | [`by-year/2016.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2016.json) |
| 2015 | 1103 | [`by-year/2015.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2015.json) |
| 2014 | 604 | [`by-year/2014.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2014.json) |
| 2013 | 462 | [`by-year/2013.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2013.json) |
| 2012 | 449 | [`by-year/2012.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2012.json) |
| 2011 | 303 | [`by-year/2011.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2011.json) |
| 2010 | 181 | [`by-year/2010.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2010.json) |
| 2009 | 76 | [`by-year/2009.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2009.json) |
| 2008 | 62 | [`by-year/2008.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2008.json) |
| 2007 | 49 | [`by-year/2007.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2007.json) |
| 2006 | 19 | [`by-year/2006.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2006.json) |
| 2005 | 9 | [`by-year/2005.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2005.json) |
| 2004 | 1 | [`by-year/2004.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2004.json) |
| 2002 | 1 | [`by-year/2002.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2002.json) |
| 2000 | 1 | [`by-year/2000.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/2000.json) |
| 1998 | 2 | [`by-year/1998.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/1998.json) |
| 1997 | 1 | [`by-year/1997.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/1997.json) |
| 1996 | 4 | [`by-year/1996.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/1996.json) |
| 1995 | 1 | [`by-year/1995.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/1995.json) |
| 1990 | 1 | [`by-year/1990.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-year/1990.json) |

</details>

### 🏭 By industry

<details>
<summary>843 industry verticals — <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/index.json">index.json</a></summary>

| Industry | Companies | API |
|---|---|---|
| AI | 4860 | [`by-industry/ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai.json) |
| Fintech | 3683 | [`by-industry/fintech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fintech.json) |
| SaaS | 2513 | [`by-industry/saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/saas.json) |
| Healthcare | 1972 | [`by-industry/healthcare.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthcare.json) |
| Artificial intelligence and machine learning | 1686 | [`by-industry/artificial-intelligence-and-machine-learning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/artificial-intelligence-and-machine-learning.json) |
| Consumer | 1461 | [`by-industry/consumer.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer.json) |
| Data | 1302 | [`by-industry/data.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data.json) |
| Mobile | 1250 | [`by-industry/mobile.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mobile.json) |
| Healthtech | 1244 | [`by-industry/healthtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthtech.json) |
| E-commerce | 1194 | [`by-industry/e-commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce.json) |
| Climate | 1072 | [`by-industry/climate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/climate.json) |
| Health | 963 | [`by-industry/health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/health.json) |
| Developer Tools | 961 | [`by-industry/developer-tools.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/developer-tools.json) |
| Industrials | 875 | [`by-industry/industrials.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrials.json) |
| B2B Software | 843 | [`by-industry/b2b-software.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/b2b-software.json) |
| Manufacturing | 839 | [`by-industry/manufacturing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/manufacturing.json) |
| Energy | 834 | [`by-industry/energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/energy.json) |
| Infrastructure | 801 | [`by-industry/infrastructure.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/infrastructure.json) |
| Gaming | 793 | [`by-industry/gaming.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/gaming.json) |
| Robotics | 710 | [`by-industry/robotics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/robotics.json) |
| Health & Longevity | 660 | [`by-industry/health-longevity.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/health-longevity.json) |
| Digital health | 653 | [`by-industry/digital-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/digital-health.json) |
| Engineering, Product and Design | 645 | [`by-industry/engineering-product-and-design.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/engineering-product-and-design.json) |
| Marketplace | 632 | [`by-industry/marketplace.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketplace.json) |
| Biotech | 626 | [`by-industry/biotech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biotech.json) |
| Deeptech | 618 | [`by-industry/deeptech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/deeptech.json) |
| Enterprise | 608 | [`by-industry/enterprise.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise.json) |
| Foodtech | 584 | [`by-industry/foodtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/foodtech.json) |
| Insurtech | 580 | [`by-industry/insurtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/insurtech.json) |
| Hardware | 575 | [`by-industry/hardware.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hardware.json) |
| Cybersecurity | 566 | [`by-industry/cybersecurity.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cybersecurity.json) |
| Edtech | 555 | [`by-industry/edtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/edtech.json) |
| Media | 542 | [`by-industry/media.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/media.json) |
| Climate tech | 541 | [`by-industry/climate-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/climate-tech.json) |
| Education | 534 | [`by-industry/education.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/education.json) |
| HRtech | 512 | [`by-industry/hrtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hrtech.json) |
| Supply Chain | 489 | [`by-industry/supply-chain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/supply-chain.json) |
| Real Estate | 484 | [`by-industry/real-estate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/real-estate.json) |
| Marketing | 447 | [`by-industry/marketing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketing.json) |
| Cleantech | 446 | [`by-industry/cleantech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cleantech.json) |
| Mobility | 443 | [`by-industry/mobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mobility.json) |
| Automation | 442 | [`by-industry/automation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/automation.json) |
| Brand & Retail | 439 | [`by-industry/brand-retail.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/brand-retail.json) |
| Enterprise Software & SaaS | 433 | [`by-industry/enterprise-software-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-software-saas.json) |
| Agriculture | 431 | [`by-industry/agriculture.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/agriculture.json) |
| Mobility & Physical AI | 420 | [`by-industry/mobility-physical-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mobility-physical-ai.json) |
| Big Data | 418 | [`by-industry/big-data.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/big-data.json) |
| Logistics | 404 | [`by-industry/logistics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/logistics.json) |
| Internet of Things | 403 | [`by-industry/internet-of-things.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/internet-of-things.json) |
| Productivity | 402 | [`by-industry/productivity.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/productivity.json) |
| Lifestyles of Health and Sustainability and wellness | 393 | [`by-industry/lifestyles-of-health-and-sustainability-and-wellness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/lifestyles-of-health-and-sustainability-and-wellness.json) |
| Security | 389 | [`by-industry/security.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/security.json) |
| Analytics | 368 | [`by-industry/analytics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/analytics.json) |
| Construction | 350 | [`by-industry/construction.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/construction.json) |
| Sustainability | 340 | [`by-industry/sustainability.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainability.json) |
| Technology, media and telecommunications | 339 | [`by-industry/technology-media-and-telecommunications.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/technology-media-and-telecommunications.json) |
| Retail | 333 | [`by-industry/retail.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/retail.json) |
| Media & Advertising | 327 | [`by-industry/media-advertising.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/media-advertising.json) |
| Cloud & Edge Computing | 326 | [`by-industry/cloud-edge-computing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cloud-edge-computing.json) |
| Enterprise Software | 308 | [`by-industry/enterprise-software.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-software.json) |
| IoT & Sensors | 307 | [`by-industry/iot-sensors.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/iot-sensors.json) |
| Advertising | 303 | [`by-industry/advertising.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advertising.json) |
| E-commerce & Marketplaces | 294 | [`by-industry/e-commerce-marketplaces.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce-marketplaces.json) |
| Content | 282 | [`by-industry/content.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/content.json) |
| Electronics | 282 | [`by-industry/electronics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/electronics.json) |
| Software | 282 | [`by-industry/software.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/software.json) |
| Food | 274 | [`by-industry/food.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food.json) |
| Biotechnology | 271 | [`by-industry/biotechnology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biotechnology.json) |
| Machine Learning | 267 | [`by-industry/machine-learning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/machine-learning.json) |
| Generative AI | 265 | [`by-industry/generative-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/generative-ai.json) |
| Cryptocurrency/Blockchain | 264 | [`by-industry/cryptocurrency-blockchain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cryptocurrency-blockchain.json) |
| Hard Tech | 258 | [`by-industry/hard-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hard-tech.json) |
| Payments | 257 | [`by-industry/payments.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/payments.json) |
| Sales | 252 | [`by-industry/sales.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sales.json) |
| Food & Beverage | 251 | [`by-industry/food-beverage.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-beverage.json) |
| Health Tech | 247 | [`by-industry/health-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/health-tech.json) |
| Medtech | 239 | [`by-industry/medtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/medtech.json) |
| HR Tech | 238 | [`by-industry/hr-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hr-tech.json) |
| API | 228 | [`by-industry/api.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/api.json) |
| Fintech & Insurtech | 226 | [`by-industry/fintech-insurtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fintech-insurtech.json) |
| Enterprise & AI | 225 | [`by-industry/enterprise-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-ai.json) |
| Greentech & Environment | 225 | [`by-industry/greentech-environment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/greentech-environment.json) |
| Agtech | 222 | [`by-industry/agtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/agtech.json) |
| Marketing tech | 220 | [`by-industry/marketing-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketing-tech.json) |
| Medical devices | 217 | [`by-industry/medical-devices.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/medical-devices.json) |
| Robotics and Drones | 214 | [`by-industry/robotics-and-drones.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/robotics-and-drones.json) |
| AI/Machine Learning | 213 | [`by-industry/ai-machine-learning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-machine-learning.json) |
| Social | 210 | [`by-industry/social.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/social.json) |
| Supply chain technology | 208 | [`by-industry/supply-chain-technology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/supply-chain-technology.json) |
| Finance | 208 | [`by-industry/finance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/finance.json) |
| Beauty | 205 | [`by-industry/beauty.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/beauty.json) |
| GovTech | 203 | [`by-industry/govtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/govtech.json) |
| Open Source | 198 | [`by-industry/open-source.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/open-source.json) |
| Digital Assets | 198 | [`by-industry/digital-assets.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/digital-assets.json) |
| Real estate tech | 196 | [`by-industry/real-estate-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/real-estate-tech.json) |
| Operations | 189 | [`by-industry/operations.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/operations.json) |
| ConsumerTech | 189 | [`by-industry/consumertech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumertech.json) |
| Connectivity | 181 | [`by-industry/connectivity.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/connectivity.json) |
| Traveltech & Leisure | 180 | [`by-industry/traveltech-leisure.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/traveltech-leisure.json) |
| Manufacturing and Robotics | 179 | [`by-industry/manufacturing-and-robotics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/manufacturing-and-robotics.json) |
| AI Assistant | 177 | [`by-industry/ai-assistant.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-assistant.json) |
| Community & Social network | 174 | [`by-industry/community-social-network.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/community-social-network.json) |
| Immersive technologies & digital entertainment | 174 | [`by-industry/immersive-technologies-digital-entertainment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/immersive-technologies-digital-entertainment.json) |
| Smart City | 172 | [`by-industry/smart-city.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-city.json) |
| Space | 171 | [`by-industry/space.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/space.json) |
| Real Estate and Construction | 169 | [`by-industry/real-estate-and-construction.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/real-estate-and-construction.json) |
| Fashion | 167 | [`by-industry/fashion.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fashion.json) |
| Blockchain | 163 | [`by-industry/blockchain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/blockchain.json) |
| IoT | 162 | [`by-industry/iot.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/iot.json) |
| Entertainment | 161 | [`by-industry/entertainment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/entertainment.json) |
| Sustainable mobility | 161 | [`by-industry/sustainable-mobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainable-mobility.json) |
| Semiconductors | 160 | [`by-industry/semiconductors.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/semiconductors.json) |
| Mobility tech | 159 | [`by-industry/mobility-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mobility-tech.json) |
| Healthcare IT | 159 | [`by-industry/healthcare-it.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthcare-it.json) |
| Sports | 159 | [`by-industry/sports.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sports.json) |
| AI Agents | 156 | [`by-industry/ai-agents.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-agents.json) |
| Travel | 152 | [`by-industry/travel.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/travel.json) |
| Virtual reality | 149 | [`by-industry/virtual-reality.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/virtual-reality.json) |
| Travel & Hospitality | 149 | [`by-industry/travel-hospitality.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/travel-hospitality.json) |
| Smart Cities | 147 | [`by-industry/smart-cities.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-cities.json) |
| Legaltech | 146 | [`by-industry/legaltech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/legaltech.json) |
| Therapeutics | 144 | [`by-industry/therapeutics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/therapeutics.json) |
| Finance and Accounting | 143 | [`by-industry/finance-and-accounting.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/finance-and-accounting.json) |
| Supply Chain and Logistics | 143 | [`by-industry/supply-chain-and-logistics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/supply-chain-and-logistics.json) |
| Proptech | 142 | [`by-industry/proptech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/proptech.json) |
| Insurance | 140 | [`by-industry/insurance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/insurance.json) |
| Legal tech | 133 | [`by-industry/legal-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/legal-tech.json) |
| Logistic Tech | 133 | [`by-industry/logistic-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/logistic-tech.json) |
| Human Health | 132 | [`by-industry/human-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/human-health.json) |
| Cloudtech and DevOps | 131 | [`by-industry/cloudtech-and-devops.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cloudtech-and-devops.json) |
| DLT/Blockchain | 127 | [`by-industry/dlt-blockchain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dlt-blockchain.json) |
| Home and Personal | 125 | [`by-industry/home-and-personal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/home-and-personal.json) |
| Data & Analytics | 125 | [`by-industry/data-analytics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-analytics.json) |
| Transportation | 124 | [`by-industry/transportation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/transportation.json) |
| Consumer Health and Wellness | 124 | [`by-industry/consumer-health-and-wellness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-health-and-wellness.json) |
| Sustainable materials | 123 | [`by-industry/sustainable-materials.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainable-materials.json) |
| HealthTech & Biotech | 122 | [`by-industry/healthtech-biotech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthtech-biotech.json) |
| Impact investing | 119 | [`by-industry/impact-investing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/impact-investing.json) |
| Adtech | 117 | [`by-industry/adtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/adtech.json) |
| Social Impact | 117 | [`by-industry/social-impact.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/social-impact.json) |
| Fashion & Design | 116 | [`by-industry/fashion-design.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fashion-design.json) |
| Business Services | 116 | [`by-industry/business-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/business-services.json) |
| Space tech | 115 | [`by-industry/space-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/space-tech.json) |
| Defense | 115 | [`by-industry/defense.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/defense.json) |
| Legal | 114 | [`by-industry/legal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/legal.json) |
| Agritech | 114 | [`by-industry/agritech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/agritech.json) |
| Consumer Finance | 113 | [`by-industry/consumer-finance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-finance.json) |
| Simulation & Digital Twins | 113 | [`by-industry/simulation-digital-twins.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/simulation-digital-twins.json) |
| Data Engineering | 111 | [`by-industry/data-engineering.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-engineering.json) |
| Consumer Health Services | 110 | [`by-industry/consumer-health-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-health-services.json) |
| Enterprise Services | 109 | [`by-industry/enterprise-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-services.json) |
| New Materials & Packaging | 108 | [`by-industry/new-materials-packaging.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/new-materials-packaging.json) |
| Diagnostics | 105 | [`by-industry/diagnostics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/diagnostics.json) |
| Human Resources | 104 | [`by-industry/human-resources.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/human-resources.json) |
| Aerospace | 104 | [`by-industry/aerospace.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/aerospace.json) |
| Quantum | 102 | [`by-industry/quantum.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/quantum.json) |
| Social Media | 98 | [`by-industry/social-media.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/social-media.json) |
| Video | 94 | [`by-industry/video.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/video.json) |
| Compliance | 94 | [`by-industry/compliance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/compliance.json) |
| B2A | 94 | [`by-industry/b2a.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/b2a.json) |
| Food and Beverage | 93 | [`by-industry/food-and-beverage.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-and-beverage.json) |
| Crypto / Web3 | 93 | [`by-industry/crypto-web3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crypto-web3.json) |
| Business Software | 91 | [`by-industry/business-software.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/business-software.json) |
| Drones | 89 | [`by-industry/drones.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/drones.json) |
| Mobile commerce | 88 | [`by-industry/mobile-commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mobile-commerce.json) |
| Housing and Real Estate | 87 | [`by-industry/housing-and-real-estate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/housing-and-real-estate.json) |
| Computer Vision | 87 | [`by-industry/computer-vision.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/computer-vision.json) |
| Workflow Automation | 85 | [`by-industry/workflow-automation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/workflow-automation.json) |
| Health & Wellness | 84 | [`by-industry/health-wellness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/health-wellness.json) |
| Personalized medicine | 84 | [`by-industry/personalized-medicine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/personalized-medicine.json) |
| Decarbonization | 83 | [`by-industry/decarbonization.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/decarbonization.json) |
| Clean Energy | 82 | [`by-industry/clean-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/clean-energy.json) |
| Recruiting and Talent | 80 | [`by-industry/recruiting-and-talent.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/recruiting-and-talent.json) |
| Recycling & Recovery | 80 | [`by-industry/recycling-recovery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/recycling-recovery.json) |
| Sustainable Manufacturing | 78 | [`by-industry/sustainable-manufacturing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainable-manufacturing.json) |
| Femtech | 77 | [`by-industry/femtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/femtech.json) |
| Credit and Lending | 77 | [`by-industry/credit-and-lending.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/credit-and-lending.json) |
| Industrial Bio | 77 | [`by-industry/industrial-bio.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial-bio.json) |
| Ecommerce | 77 | [`by-industry/ecommerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ecommerce.json) |
| Robotics & Collaborative Robotics | 77 | [`by-industry/robotics-collaborative-robotics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/robotics-collaborative-robotics.json) |
| Oil and gas | 75 | [`by-industry/oil-and-gas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/oil-and-gas.json) |
| Healthcare Services | 75 | [`by-industry/healthcare-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthcare-services.json) |
| Banking and Exchange | 74 | [`by-industry/banking-and-exchange.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/banking-and-exchange.json) |
| Talent | 74 | [`by-industry/talent.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/talent.json) |
| Recruiting | 73 | [`by-industry/recruiting.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/recruiting.json) |
| Smart Building | 73 | [`by-industry/smart-building.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-building.json) |
| AIOps | 72 | [`by-industry/aiops.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/aiops.json) |
| Automotive | 71 | [`by-industry/automotive.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/automotive.json) |
| Investing | 70 | [`by-industry/investing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/investing.json) |
| Aviation and Space | 70 | [`by-industry/aviation-and-space.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/aviation-and-space.json) |
| Energy & ClimateTech | 70 | [`by-industry/energy-climatetech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/energy-climatetech.json) |
| Travel & Tourism | 70 | [`by-industry/travel-tourism.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/travel-tourism.json) |
| AI - Reasoning & decision support | 70 | [`by-industry/ai-reasoning-decision-support.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-reasoning-decision-support.json) |
| Industrial & Manufacturing | 69 | [`by-industry/industrial-manufacturing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial-manufacturing.json) |
| Cloud Computing | 68 | [`by-industry/cloud-computing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cloud-computing.json) |
| Augmented reality | 66 | [`by-industry/augmented-reality.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/augmented-reality.json) |
| Telecommunications | 66 | [`by-industry/telecommunications.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/telecommunications.json) |
| Web3 | 66 | [`by-industry/web3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/web3.json) |
| Government | 64 | [`by-industry/government.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/government.json) |
| Design Tools | 63 | [`by-industry/design-tools.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/design-tools.json) |
| Community | 63 | [`by-industry/community.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/community.json) |
| Drug Discovery and Delivery | 63 | [`by-industry/drug-discovery-and-delivery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/drug-discovery-and-delivery.json) |
| Financial Services | 63 | [`by-industry/financial-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/financial-services.json) |
| Crypto & Digital Assets | 62 | [`by-industry/crypto-digital-assets.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crypto-digital-assets.json) |
| Materials | 62 | [`by-industry/materials.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/materials.json) |
| ClimateTech | 61 | [`by-industry/climatetech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/climatetech.json) |
| AR/VR | 61 | [`by-industry/ar-vr.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ar-vr.json) |
| Asset Management | 60 | [`by-industry/asset-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/asset-management.json) |
| Real Estate & PropTech | 60 | [`by-industry/real-estate-proptech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/real-estate-proptech.json) |
| Delivery | 59 | [`by-industry/delivery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/delivery.json) |
| Reinforcement Learning | 59 | [`by-industry/reinforcement-learning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/reinforcement-learning.json) |
| 3D printing | 58 | [`by-industry/3d-printing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/3d-printing.json) |
| DevOps | 57 | [`by-industry/devops.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/devops.json) |
| Additive manufacturing | 57 | [`by-industry/additive-manufacturing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/additive-manufacturing.json) |
| Electric Vehicle & Micromobility | 57 | [`by-industry/electric-vehicle-micromobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/electric-vehicle-micromobility.json) |
| Future of work | 56 | [`by-industry/future-of-work.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/future-of-work.json) |
| Neobank | 55 | [`by-industry/neobank.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/neobank.json) |
| Services & Platform | 55 | [`by-industry/services-platform.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/services-platform.json) |
| Industrial | 54 | [`by-industry/industrial.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial.json) |
| Oceans | 54 | [`by-industry/oceans.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/oceans.json) |
| Marketing / Adtech | 54 | [`by-industry/marketing-adtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketing-adtech.json) |
| Marketplaces & Consumer | 54 | [`by-industry/marketplaces-consumer.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketplaces-consumer.json) |
| Consumer Electronics | 53 | [`by-industry/consumer-electronics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-electronics.json) |
| eLearning | 53 | [`by-industry/elearning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/elearning.json) |
| Conversational AI | 53 | [`by-industry/conversational-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/conversational-ai.json) |
| Entertainment / Media | 53 | [`by-industry/entertainment-media.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/entertainment-media.json) |
| Real Estate & Construction | 53 | [`by-industry/real-estate-construction.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/real-estate-construction.json) |
| Audiotech | 52 | [`by-industry/audiotech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/audiotech.json) |
| Hardware / Robotic | 52 | [`by-industry/hardware-robotic.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hardware-robotic.json) |
| Creator Economy | 51 | [`by-industry/creator-economy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/creator-economy.json) |
| Blue Economy | 51 | [`by-industry/blue-economy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/blue-economy.json) |
| Deep Learning | 50 | [`by-industry/deep-learning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/deep-learning.json) |
| Advanced Manufacturing | 49 | [`by-industry/advanced-manufacturing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advanced-manufacturing.json) |
| Sports Tech | 49 | [`by-industry/sports-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sports-tech.json) |
| Collaboration | 49 | [`by-industry/collaboration.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/collaboration.json) |
| Apparel and Cosmetics | 49 | [`by-industry/apparel-and-cosmetics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/apparel-and-cosmetics.json) |
| Food Tech | 48 | [`by-industry/food-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-tech.json) |
| Design | 47 | [`by-industry/design.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/design.json) |
| AI-Enhanced Learning | 47 | [`by-industry/ai-enhanced-learning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-enhanced-learning.json) |
| Manufacturing & Energy | 47 | [`by-industry/manufacturing-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/manufacturing-energy.json) |
| Industrial IoT | 47 | [`by-industry/industrial-iot.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial-iot.json) |
| Oncology | 46 | [`by-industry/oncology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/oncology.json) |
| Customer Support | 46 | [`by-industry/customer-support.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/customer-support.json) |
| Aerospace & Defense | 46 | [`by-industry/aerospace-defense.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/aerospace-defense.json) |
| Biomedical Engineering | 46 | [`by-industry/biomedical-engineering.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biomedical-engineering.json) |
| Telecom | 46 | [`by-industry/telecom.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/telecom.json) |
| Messaging | 45 | [`by-industry/messaging.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/messaging.json) |
| Media / Entertainment / Creator Economy | 45 | [`by-industry/media-entertainment-creator-economy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/media-entertainment-creator-economy.json) |
| AI Infra | 45 | [`by-industry/ai-infra.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-infra.json) |
| Business Applications | 45 | [`by-industry/business-applications.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/business-applications.json) |
| AI - Data Mining | 45 | [`by-industry/ai-data-mining.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-data-mining.json) |
| AI-powered Drug Discovery | 44 | [`by-industry/ai-powered-drug-discovery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-powered-drug-discovery.json) |
| Credit & Lending | 44 | [`by-industry/credit-lending.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/credit-lending.json) |
| Crypto | 44 | [`by-industry/crypto.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crypto.json) |
| Future Food | 44 | [`by-industry/future-food.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/future-food.json) |
| Sales Enablement | 43 | [`by-industry/sales-enablement.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sales-enablement.json) |
| Consumer Devices | 41 | [`by-industry/consumer-devices.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-devices.json) |
| Food Supply Chain Solutions | 40 | [`by-industry/food-supply-chain-solutions.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-supply-chain-solutions.json) |
| Water cycle technologies | 40 | [`by-industry/water-cycle-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/water-cycle-technologies.json) |
| MediaTech | 40 | [`by-industry/mediatech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mediatech.json) |
| No-code | 39 | [`by-industry/no-code.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/no-code.json) |
| DevSecOps | 39 | [`by-industry/devsecops.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/devsecops.json) |
| Commerce | 39 | [`by-industry/commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/commerce.json) |
| SportsTech | 39 | [`by-industry/sportstech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sportstech.json) |
| Cancer | 39 | [`by-industry/cancer.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cancer.json) |
| Environment | 39 | [`by-industry/environment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/environment.json) |
| Industry | 39 | [`by-industry/industry.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industry.json) |
| Wellness | 38 | [`by-industry/wellness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/wellness.json) |
| Bioeconomy | 38 | [`by-industry/bioeconomy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/bioeconomy.json) |
| Mental Health Tech | 37 | [`by-industry/mental-health-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mental-health-tech.json) |
| Subscriptions | 37 | [`by-industry/subscriptions.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/subscriptions.json) |
| Drug discovery | 37 | [`by-industry/drug-discovery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/drug-discovery.json) |
| Computational Health | 37 | [`by-industry/computational-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/computational-health.json) |
| Connected & Autonomous Vehicle | 37 | [`by-industry/connected-autonomous-vehicle.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/connected-autonomous-vehicle.json) |
| Frontier materials | 37 | [`by-industry/frontier-materials.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/frontier-materials.json) |
| New Space | 37 | [`by-industry/new-space.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/new-space.json) |
| Data Science | 36 | [`by-industry/data-science.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-science.json) |
| Robotic Process Automation | 36 | [`by-industry/robotic-process-automation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/robotic-process-automation.json) |
| Neuro | 36 | [`by-industry/neuro.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/neuro.json) |
| Batteries & Storage | 36 | [`by-industry/batteries-storage.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/batteries-storage.json) |
| Musictech | 36 | [`by-industry/musictech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/musictech.json) |
| Travel, Leisure and Tourism | 35 | [`by-industry/travel-leisure-and-tourism.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/travel-leisure-and-tourism.json) |
| Synthetic Biology | 35 | [`by-industry/synthetic-biology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/synthetic-biology.json) |
| Marketing & Advertising | 35 | [`by-industry/marketing-advertising.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketing-advertising.json) |
| Green chemistry | 35 | [`by-industry/green-chemistry.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/green-chemistry.json) |
| Food/Agritech | 35 | [`by-industry/food-agritech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-agritech.json) |
| Documents | 34 | [`by-industry/documents.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/documents.json) |
| AI Generative Media | 34 | [`by-industry/ai-generative-media.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-generative-media.json) |
| Risk | 34 | [`by-industry/risk.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/risk.json) |
| Advanced Therapies | 34 | [`by-industry/advanced-therapies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advanced-therapies.json) |
| Compute | 34 | [`by-industry/compute.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/compute.json) |
| Saas / Subscription | 34 | [`by-industry/saas-subscription.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/saas-subscription.json) |
| Grocery | 33 | [`by-industry/grocery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/grocery.json) |
| CRM | 33 | [`by-industry/crm.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crm.json) |
| FinOps | 33 | [`by-industry/finops.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/finops.json) |
| Dev Tools / Infra | 33 | [`by-industry/dev-tools-infra.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dev-tools-infra.json) |
| AI - Computer Vision | 33 | [`by-industry/ai-computer-vision.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-computer-vision.json) |
| Women's Health | 32 | [`by-industry/women-s-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/women-s-health.json) |
| Music | 32 | [`by-industry/music.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/music.json) |
| Alt Protein | 32 | [`by-industry/alt-protein.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/alt-protein.json) |
| Smart grid & Distributed networks | 32 | [`by-industry/smart-grid-distributed-networks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-grid-distributed-networks.json) |
| AI - Natural Language Processing | 32 | [`by-industry/ai-natural-language-processing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-natural-language-processing.json) |
| Nutrition & Wellness | 31 | [`by-industry/nutrition-wellness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nutrition-wellness.json) |
| Minerals | 31 | [`by-industry/minerals.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/minerals.json) |
| Omic Sciences | 31 | [`by-industry/omic-sciences.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/omic-sciences.json) |
| Pet tech | 30 | [`by-industry/pet-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/pet-tech.json) |
| Health Insurance | 30 | [`by-industry/health-insurance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/health-insurance.json) |
| Data Visualization | 30 | [`by-industry/data-visualization.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-visualization.json) |
| Telemedicine | 30 | [`by-industry/telemedicine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/telemedicine.json) |
| Telehealth | 30 | [`by-industry/telehealth.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/telehealth.json) |
| Nanotechnology | 29 | [`by-industry/nanotechnology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nanotechnology.json) |
| SMB | 29 | [`by-industry/smb.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smb.json) |
| Data Labeling | 29 | [`by-industry/data-labeling.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-labeling.json) |
| Email | 28 | [`by-industry/email.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/email.json) |
| Databases | 28 | [`by-industry/databases.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/databases.json) |
| Electric Vehicles | 28 | [`by-industry/electric-vehicles.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/electric-vehicles.json) |
| Consumer Products | 28 | [`by-industry/consumer-products.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-products.json) |
| Genomics | 28 | [`by-industry/genomics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/genomics.json) |
| Digital Society | 28 | [`by-industry/digital-society.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/digital-society.json) |
| Micro & Nano electronics | 28 | [`by-industry/micro-nano-electronics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/micro-nano-electronics.json) |
| eSports | 27 | [`by-industry/esports.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/esports.json) |
| Lending | 27 | [`by-industry/lending.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/lending.json) |
| Transportation Services | 27 | [`by-industry/transportation-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/transportation-services.json) |
| Nonprofit | 27 | [`by-industry/nonprofit.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nonprofit.json) |
| Banking as a Service | 27 | [`by-industry/banking-as-a-service.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/banking-as-a-service.json) |
| Customer Success | 27 | [`by-industry/customer-success.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/customer-success.json) |
| Biopharma | 27 | [`by-industry/biopharma.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biopharma.json) |
| Dev Tools & DevOps | 27 | [`by-industry/dev-tools-devops.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dev-tools-devops.json) |
| AI - Other | 27 | [`by-industry/ai-other.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-other.json) |
| AI - Search & Recommendations | 27 | [`by-industry/ai-search-recommendations.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-search-recommendations.json) |
| Customer Service | 26 | [`by-industry/customer-service.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/customer-service.json) |
| Consumer Bio | 26 | [`by-industry/consumer-bio.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-bio.json) |
| Photonics & Quantum Sciences | 26 | [`by-industry/photonics-quantum-sciences.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/photonics-quantum-sciences.json) |
| Office Management | 25 | [`by-industry/office-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/office-management.json) |
| Housing | 25 | [`by-industry/housing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/housing.json) |
| Satellites | 25 | [`by-industry/satellites.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/satellites.json) |
| Trading | 25 | [`by-industry/trading.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/trading.json) |
| Hospitality | 25 | [`by-industry/hospitality.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hospitality.json) |
| Animal Health | 25 | [`by-industry/animal-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/animal-health.json) |
| Deep Tech | 24 | [`by-industry/deep-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/deep-tech.json) |
| Energy & Utilities | 24 | [`by-industry/energy-utilities.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/energy-utilities.json) |
| Data analytics and data management | 24 | [`by-industry/data-analytics-and-data-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-analytics-and-data-management.json) |
| Lifestyle | 24 | [`by-industry/lifestyle.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/lifestyle.json) |
| Neurotechnology | 23 | [`by-industry/neurotechnology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/neurotechnology.json) |
| Solar Power | 23 | [`by-industry/solar-power.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/solar-power.json) |
| Industrial Equipment | 23 | [`by-industry/industrial-equipment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial-equipment.json) |
| AI Models / Research | 23 | [`by-industry/ai-models-research.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-models-research.json) |
| Automotive Technologies | 23 | [`by-industry/automotive-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/automotive-technologies.json) |
| Energy Harvesting | 23 | [`by-industry/energy-harvesting.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/energy-harvesting.json) |
| Infra & Dev Tools | 23 | [`by-industry/infra-dev-tools.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/infra-dev-tools.json) |
| Web Development | 22 | [`by-industry/web-development.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/web-development.json) |
| Fitness | 22 | [`by-industry/fitness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fitness.json) |
| Space Exploration | 22 | [`by-industry/space-exploration.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/space-exploration.json) |
| Defence & Dual-Use | 22 | [`by-industry/defence-dual-use.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/defence-dual-use.json) |
| B2B Marketplaces | 22 | [`by-industry/b2b-marketplaces.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/b2b-marketplaces.json) |
| Legal & Compliance | 22 | [`by-industry/legal-compliance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/legal-compliance.json) |
| Construction & Real Estate | 22 | [`by-industry/construction-real-estate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/construction-real-estate.json) |
| Health Technologies | 22 | [`by-industry/health-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/health-technologies.json) |
| Matter | 22 | [`by-industry/matter.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/matter.json) |
| Vaccines & New biological design | 22 | [`by-industry/vaccines-new-biological-design.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/vaccines-new-biological-design.json) |
| Social Network | 21 | [`by-industry/social-network.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/social-network.json) |
| Privacy | 21 | [`by-industry/privacy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/privacy.json) |
| Market Research | 21 | [`by-industry/market-research.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/market-research.json) |
| Renewable Energy | 21 | [`by-industry/renewable-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/renewable-energy.json) |
| Mental Health | 21 | [`by-industry/mental-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mental-health.json) |
| Home Services | 21 | [`by-industry/home-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/home-services.json) |
| Agriculture & Farming | 21 | [`by-industry/agriculture-farming.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/agriculture-farming.json) |
| Enterprise SaaS | 21 | [`by-industry/enterprise-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-saas.json) |
| Utilities | 21 | [`by-industry/utilities.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/utilities.json) |
| Virtual and Augmented Reality | 20 | [`by-industry/virtual-and-augmented-reality.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/virtual-and-augmented-reality.json) |
| Job and Career Services | 20 | [`by-industry/job-and-career-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/job-and-career-services.json) |
| NLP | 20 | [`by-industry/nlp.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nlp.json) |
| Maritime | 20 | [`by-industry/maritime.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/maritime.json) |
| Retail & Commerce | 20 | [`by-industry/retail-commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/retail-commerce.json) |
| Telecoms & Media | 20 | [`by-industry/telecoms-media.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/telecoms-media.json) |
| Industrial & Research Tools | 20 | [`by-industry/industrial-research-tools.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial-research-tools.json) |
| Consumer Packaged Goods | 20 | [`by-industry/consumer-packaged-goods.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-packaged-goods.json) |
| Marketplaces | 20 | [`by-industry/marketplaces.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketplaces.json) |
| Sharing Economy | 20 | [`by-industry/sharing-economy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sharing-economy.json) |
| Wearables | 20 | [`by-industry/wearables.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/wearables.json) |
| Micromobility | 19 | [`by-industry/micromobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/micromobility.json) |
| Retail Tech | 19 | [`by-industry/retail-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/retail-tech.json) |
| Regtech | 19 | [`by-industry/regtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/regtech.json) |
| Search | 19 | [`by-industry/search.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/search.json) |
| Privacy & Cybersecurity | 19 | [`by-industry/privacy-cybersecurity.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/privacy-cybersecurity.json) |
| Aerospace & Defence | 19 | [`by-industry/aerospace-defence.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/aerospace-defence.json) |
| Remote care | 19 | [`by-industry/remote-care.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/remote-care.json) |
| Supercomputing | 19 | [`by-industry/supercomputing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/supercomputing.json) |
| Restaurant Tech | 18 | [`by-industry/restaurant-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/restaurant-tech.json) |
| ML | 18 | [`by-industry/ml.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ml.json) |
| Identity | 18 | [`by-industry/identity.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/identity.json) |
| Education & EdTech | 18 | [`by-industry/education-edtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/education-edtech.json) |
| Healthcare + Bio | 18 | [`by-industry/healthcare-bio.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthcare-bio.json) |
| Monitoring | 17 | [`by-industry/monitoring.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/monitoring.json) |
| NBS (Nature Based Solutions) | 17 | [`by-industry/nbs-nature-based-solutions.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nbs-nature-based-solutions.json) |
| Bitcoin | 17 | [`by-industry/bitcoin.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/bitcoin.json) |
| Energy & Industrial | 17 | [`by-industry/energy-industrial.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/energy-industrial.json) |
| Fintech & Crypto | 17 | [`by-industry/fintech-crypto.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fintech-crypto.json) |
| Payroll | 16 | [`by-industry/payroll.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/payroll.json) |
| Web 3 | 16 | [`by-industry/web-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/web-3.json) |
| Hr | 16 | [`by-industry/hr.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hr.json) |
| Data & Information Tech | 16 | [`by-industry/data-information-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-information-tech.json) |
| Commerce / Marketplaces | 16 | [`by-industry/commerce-marketplaces.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/commerce-marketplaces.json) |
| Recovery | 16 | [`by-industry/recovery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/recovery.json) |
| Digital Twins | 16 | [`by-industry/digital-twins.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/digital-twins.json) |
| Remote Work | 15 | [`by-industry/remote-work.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/remote-work.json) |
| Warehouse Management Tech | 15 | [`by-industry/warehouse-management-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/warehouse-management-tech.json) |
| Gene Therapy | 15 | [`by-industry/gene-therapy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/gene-therapy.json) |
| Aviation | 15 | [`by-industry/aviation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/aviation.json) |
| BioTech & Life Sciences | 15 | [`by-industry/biotech-life-sciences.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biotech-life-sciences.json) |
| Lifetech | 15 | [`by-industry/lifetech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/lifetech.json) |
| AI Voice | 15 | [`by-industry/ai-voice.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-voice.json) |
| Personalization | 14 | [`by-industry/personalization.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/personalization.json) |
| Team Collaboration | 14 | [`by-industry/team-collaboration.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/team-collaboration.json) |
| Energy Storage | 14 | [`by-industry/energy-storage.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/energy-storage.json) |
| Procurement | 14 | [`by-industry/procurement.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/procurement.json) |
| App | 14 | [`by-industry/app.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/app.json) |
| Adtech / Marketing Tech | 14 | [`by-industry/adtech-marketing-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/adtech-marketing-tech.json) |
| Supply Chain / Logistics | 14 | [`by-industry/supply-chain-logistics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/supply-chain-logistics.json) |
| POCT (Point of Care Testing) | 14 | [`by-industry/poct-point-of-care-testing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/poct-point-of-care-testing.json) |
| Freemium | 14 | [`by-industry/freemium.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/freemium.json) |
| Media & Gaming | 14 | [`by-industry/media-gaming.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/media-gaming.json) |
| APIs | 13 | [`by-industry/apis.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/apis.json) |
| Kubernetes | 13 | [`by-industry/kubernetes.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/kubernetes.json) |
| Carbon Capture and Removal | 13 | [`by-industry/carbon-capture-and-removal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/carbon-capture-and-removal.json) |
| Airplanes | 13 | [`by-industry/airplanes.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/airplanes.json) |
| Subscription | 13 | [`by-industry/subscription.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/subscription.json) |
| Computational Bio | 13 | [`by-industry/computational-bio.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/computational-bio.json) |
| AI - Robotics | 13 | [`by-industry/ai-robotics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-robotics.json) |
| Life sciences | 12 | [`by-industry/life-sciences.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/life-sciences.json) |
| Crowdfunding | 12 | [`by-industry/crowdfunding.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crowdfunding.json) |
| Fraud Detection | 12 | [`by-industry/fraud-detection.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fraud-detection.json) |
| Scheduling | 12 | [`by-industry/scheduling.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/scheduling.json) |
| Cryptocurrency | 12 | [`by-industry/cryptocurrency.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cryptocurrency.json) |
| DeFi | 12 | [`by-industry/defi.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/defi.json) |
| Impact | 12 | [`by-industry/impact.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/impact.json) |
| Work | 12 | [`by-industry/work.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/work.json) |
| Pharmaceuticals | 12 | [`by-industry/pharmaceuticals.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/pharmaceuticals.json) |
| Transportation Tech | 12 | [`by-industry/transportation-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/transportation-tech.json) |
| Gov Tech / Defense | 12 | [`by-industry/gov-tech-defense.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/gov-tech-defense.json) |
| Education Technologies | 12 | [`by-industry/education-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/education-technologies.json) |
| Hydrogen | 12 | [`by-industry/hydrogen.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hydrogen.json) |
| Chemical recycling | 12 | [`by-industry/chemical-recycling.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/chemical-recycling.json) |
| AR/VR/XR | 12 | [`by-industry/ar-vr-xr.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ar-vr-xr.json) |
| Ridesharing | 11 | [`by-industry/ridesharing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ridesharing.json) |
| Advanced Materials | 11 | [`by-industry/advanced-materials.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advanced-materials.json) |
| Autonomous Trucking | 11 | [`by-industry/autonomous-trucking.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/autonomous-trucking.json) |
| Ghost Kitchens | 11 | [`by-industry/ghost-kitchens.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ghost-kitchens.json) |
| SME Solution | 11 | [`by-industry/sme-solution.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sme-solution.json) |
| Artificial Intelligence / Machine Learning | 11 | [`by-industry/artificial-intelligence-machine-learning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/artificial-intelligence-machine-learning.json) |
| Microbiome | 11 | [`by-industry/microbiome.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/microbiome.json) |
| Manufacturing / Industrials | 11 | [`by-industry/manufacturing-industrials.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/manufacturing-industrials.json) |
| Information Technologies | 11 | [`by-industry/information-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/information-technologies.json) |
| HoReCa | 11 | [`by-industry/horeca.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/horeca.json) |
| Cloud | 11 | [`by-industry/cloud.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cloud.json) |
| No industry assigned | 11 | [`by-industry/no-industry-assigned.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/no-industry-assigned.json) |
| Industrial Technology | 11 | [`by-industry/industrial-technology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial-technology.json) |
| Bio & Health | 11 | [`by-industry/bio-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/bio-health.json) |
| Wellness & Beauty | 11 | [`by-industry/wellness-beauty.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/wellness-beauty.json) |
| Food Service Robots & Machines | 10 | [`by-industry/food-service-robots-machines.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-service-robots-machines.json) |
| Autonomous Delivery | 10 | [`by-industry/autonomous-delivery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/autonomous-delivery.json) |
| Sleep Tech | 10 | [`by-industry/sleep-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sleep-tech.json) |
| AR | 10 | [`by-industry/ar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ar.json) |
| Chatbot | 10 | [`by-industry/chatbot.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/chatbot.json) |
| CloudTech | 10 | [`by-industry/cloudtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cloudtech.json) |
| AI Center of Excellence | 10 | [`by-industry/ai-center-of-excellence.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-center-of-excellence.json) |
| Circular Economy | 10 | [`by-industry/circular-economy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/circular-economy.json) |
| Next Gen Computing | 10 | [`by-industry/next-gen-computing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/next-gen-computing.json) |
| Engineering | 10 | [`by-industry/engineering.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/engineering.json) |
| Transaction Fees | 10 | [`by-industry/transaction-fees.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/transaction-fees.json) |
| Kids | 9 | [`by-industry/kids.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/kids.json) |
| Emerging Markets | 9 | [`by-industry/emerging-markets.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/emerging-markets.json) |
| Investments | 9 | [`by-industry/investments.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/investments.json) |
| Call Center | 9 | [`by-industry/call-center.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/call-center.json) |
| Agnostic (all) | 9 | [`by-industry/agnostic-all.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/agnostic-all.json) |
| Accounting | 9 | [`by-industry/accounting.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/accounting.json) |
| Fund | 9 | [`by-industry/fund.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fund.json) |
| Sales / GTM | 9 | [`by-industry/sales-gtm.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sales-gtm.json) |
| Financial Technologies | 9 | [`by-industry/financial-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/financial-technologies.json) |
| Artificial Intelligence Technologies | 9 | [`by-industry/artificial-intelligence-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/artificial-intelligence-technologies.json) |
| Cities | 9 | [`by-industry/cities.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cities.json) |
| Fitness & Wellness | 9 | [`by-industry/fitness-wellness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fitness-wellness.json) |
| Catalysis & biocatalysis | 9 | [`by-industry/catalysis-biocatalysis.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/catalysis-biocatalysis.json) |
| Frontier AI | 9 | [`by-industry/frontier-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/frontier-ai.json) |
| AI - Autonomous Driving/Flying/... | 9 | [`by-industry/ai-autonomous-driving-flying.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-autonomous-driving-flying.json) |
| Talent Acquisition | 8 | [`by-industry/talent-acquisition.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/talent-acquisition.json) |
| Primary Care | 8 | [`by-industry/primary-care.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/primary-care.json) |
| Civic Tech | 8 | [`by-industry/civic-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/civic-tech.json) |
| Metaverse | 8 | [`by-industry/metaverse.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/metaverse.json) |
| Sustainable Fashion | 8 | [`by-industry/sustainable-fashion.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainable-fashion.json) |
| Fertility Tech | 8 | [`by-industry/fertility-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fertility-tech.json) |
| Anti-Aging | 8 | [`by-industry/anti-aging.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/anti-aging.json) |
| CPG (Consumer packaged goods) | 8 | [`by-industry/cpg-consumer-packaged-goods.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cpg-consumer-packaged-goods.json) |
| Creative Industry | 8 | [`by-industry/creative-industry.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/creative-industry.json) |
| Augmented Reality / Virtual Reality | 8 | [`by-industry/augmented-reality-virtual-reality.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/augmented-reality-virtual-reality.json) |
| Real Estate / Prop Tech | 8 | [`by-industry/real-estate-prop-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/real-estate-prop-tech.json) |
| HR Tech / Talent | 8 | [`by-industry/hr-tech-talent.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hr-tech-talent.json) |
| Fashion & Beauty | 8 | [`by-industry/fashion-beauty.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fashion-beauty.json) |
| Urban Mining | 8 | [`by-industry/urban-mining.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/urban-mining.json) |
| Physical AI | 8 | [`by-industry/physical-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/physical-ai.json) |
| Nanotech | 8 | [`by-industry/nanotech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nanotech.json) |
| Wearables and quantified self | 7 | [`by-industry/wearables-and-quantified-self.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/wearables-and-quantified-self.json) |
| Dating | 7 | [`by-industry/dating.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dating.json) |
| SEO | 7 | [`by-industry/seo.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/seo.json) |
| Stocks | 7 | [`by-industry/stocks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/stocks.json) |
| SMS | 7 | [`by-industry/sms.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sms.json) |
| Furniture | 7 | [`by-industry/furniture.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/furniture.json) |
| Self-Driving Vehicles | 7 | [`by-industry/self-driving-vehicles.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/self-driving-vehicles.json) |
| Smart Home Assistants | 7 | [`by-industry/smart-home-assistants.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-home-assistants.json) |
| International | 7 | [`by-industry/international.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/international.json) |
| Cellular Agriculture | 7 | [`by-industry/cellular-agriculture.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cellular-agriculture.json) |
| Fraud Prevention | 7 | [`by-industry/fraud-prevention.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fraud-prevention.json) |
| Cannabis | 7 | [`by-industry/cannabis.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cannabis.json) |
| Podcasts | 7 | [`by-industry/podcasts.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/podcasts.json) |
| Speech Recognition | 7 | [`by-industry/speech-recognition.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/speech-recognition.json) |
| Drug Delivery | 7 | [`by-industry/drug-delivery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/drug-delivery.json) |
| Commercial Space Launch | 7 | [`by-industry/commercial-space-launch.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/commercial-space-launch.json) |
| Geographic Information System | 7 | [`by-industry/geographic-information-system.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/geographic-information-system.json) |
| Direct to Consumer | 7 | [`by-industry/direct-to-consumer.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/direct-to-consumer.json) |
| Automotive & Mobility | 7 | [`by-industry/automotive-mobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/automotive-mobility.json) |
| Chemicals | 7 | [`by-industry/chemicals.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/chemicals.json) |
| Consumer Services | 7 | [`by-industry/consumer-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-services.json) |
| Enterprise Solutions | 7 | [`by-industry/enterprise-solutions.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-solutions.json) |
| Mobility & Automotive | 7 | [`by-industry/mobility-automotive.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mobility-automotive.json) |
| Industry 4.0 | 7 | [`by-industry/industry-4-0.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industry-4-0.json) |
| B2B SaaS | 7 | [`by-industry/b2b-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/b2b-saas.json) |
| Fashion & Luxury | 7 | [`by-industry/fashion-luxury.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fashion-luxury.json) |
| Travel & Leisure | 7 | [`by-industry/travel-leisure.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/travel-leisure.json) |
| FashionTech | 7 | [`by-industry/fashiontech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fashiontech.json) |
| Construction technology | 6 | [`by-industry/construction-technology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/construction-technology.json) |
| Next-gen Network Security | 6 | [`by-industry/next-gen-network-security.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/next-gen-network-security.json) |
| Chat | 6 | [`by-industry/chat.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/chat.json) |
| Calendar | 6 | [`by-industry/calendar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/calendar.json) |
| Biometrics | 6 | [`by-industry/biometrics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biometrics.json) |
| Immigration | 6 | [`by-industry/immigration.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/immigration.json) |
| Feedback | 6 | [`by-industry/feedback.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/feedback.json) |
| Live | 6 | [`by-industry/live.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/live.json) |
| Auto Commerce | 6 | [`by-industry/auto-commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/auto-commerce.json) |
| Assistive Tech | 6 | [`by-industry/assistive-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/assistive-tech.json) |
| Remittances | 6 | [`by-industry/remittances.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/remittances.json) |
| Crowdsourcing | 6 | [`by-industry/crowdsourcing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crowdsourcing.json) |
| Mining | 6 | [`by-industry/mining.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mining.json) |
| Edge Computing Semiconductors | 6 | [`by-industry/edge-computing-semiconductors.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/edge-computing-semiconductors.json) |
| Billing | 6 | [`by-industry/billing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/billing.json) |
| Swarm AI | 6 | [`by-industry/swarm-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/swarm-ai.json) |
| FemTech (women's health) | 6 | [`by-industry/femtech-women-s-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/femtech-women-s-health.json) |
| Infra | 6 | [`by-industry/infra.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/infra.json) |
| Beauty & Wellness | 6 | [`by-industry/beauty-wellness.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/beauty-wellness.json) |
| Market Analytics | 6 | [`by-industry/market-analytics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/market-analytics.json) |
| Carsharing | 5 | [`by-industry/carsharing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/carsharing.json) |
| B2B payments | 5 | [`by-industry/b2b-payments.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/b2b-payments.json) |
| Cloud Workload Protection | 5 | [`by-industry/cloud-workload-protection.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cloud-workload-protection.json) |
| Cashierless Checkout | 5 | [`by-industry/cashierless-checkout.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cashierless-checkout.json) |
| Note-taking | 5 | [`by-industry/note-taking.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/note-taking.json) |
| Ticketing | 5 | [`by-industry/ticketing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ticketing.json) |
| Nanomedicine | 5 | [`by-industry/nanomedicine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nanomedicine.json) |
| Air Taxis | 5 | [`by-industry/air-taxis.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/air-taxis.json) |
| Navigation | 5 | [`by-industry/navigation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/navigation.json) |
| Unmanned Vehicle | 5 | [`by-industry/unmanned-vehicle.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/unmanned-vehicle.json) |
| Smart Clothing | 5 | [`by-industry/smart-clothing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-clothing.json) |
| Nanosensors | 5 | [`by-industry/nanosensors.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nanosensors.json) |
| Microfluidics | 5 | [`by-industry/microfluidics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/microfluidics.json) |
| Cell Therapy | 5 | [`by-industry/cell-therapy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cell-therapy.json) |
| Careers | 5 | [`by-industry/careers.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/careers.json) |
| Dental | 5 | [`by-industry/dental.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dental.json) |
| Medical Robotics | 5 | [`by-industry/medical-robotics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/medical-robotics.json) |
| CRISPR | 5 | [`by-industry/crispr.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crispr.json) |
| Leisure & Entretainment | 5 | [`by-industry/leisure-entretainment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/leisure-entretainment.json) |
| Food Software | 5 | [`by-industry/food-software.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-software.json) |
| Enterprise/Infra | 5 | [`by-industry/enterprise-infra.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-infra.json) |
| Blockchain / Crypto | 5 | [`by-industry/blockchain-crypto.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/blockchain-crypto.json) |
| Marketing Technologies | 5 | [`by-industry/marketing-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketing-technologies.json) |
| Healthcare, Medicaltech | 5 | [`by-industry/healthcare-medicaltech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthcare-medicaltech.json) |
| Carbon Removal | 5 | [`by-industry/carbon-removal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/carbon-removal.json) |
| Dev Tools | 5 | [`by-industry/dev-tools.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dev-tools.json) |
| Communications and networking services | 5 | [`by-industry/communications-and-networking-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/communications-and-networking-services.json) |
| Recruitment | 5 | [`by-industry/recruitment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/recruitment.json) |
| Payment | 5 | [`by-industry/payment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/payment.json) |
| License Fees | 5 | [`by-industry/license-fees.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/license-fees.json) |
| AI - Speech Processing | 5 | [`by-industry/ai-speech-processing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-speech-processing.json) |
| Fundraising | 4 | [`by-industry/fundraising.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fundraising.json) |
| Recommendation System | 4 | [`by-industry/recommendation-system.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/recommendation-system.json) |
| Airlines | 4 | [`by-industry/airlines.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/airlines.json) |
| Apparel | 4 | [`by-industry/apparel.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/apparel.json) |
| Networks | 4 | [`by-industry/networks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/networks.json) |
| Genetic Engineering | 4 | [`by-industry/genetic-engineering.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/genetic-engineering.json) |
| Quantum Computing | 4 | [`by-industry/quantum-computing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/quantum-computing.json) |
| Sustainable Agriculture | 4 | [`by-industry/sustainable-agriculture.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainable-agriculture.json) |
| Home Automation | 4 | [`by-industry/home-automation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/home-automation.json) |
| Industrial Workplace Safety | 4 | [`by-industry/industrial-workplace-safety.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/industrial-workplace-safety.json) |
| Rocketry | 4 | [`by-industry/rocketry.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/rocketry.json) |
| COVID-19 | 4 | [`by-industry/covid-19.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/covid-19.json) |
| Income Share Agreements | 4 | [`by-industry/income-share-agreements.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/income-share-agreements.json) |
| Robotic Surgery | 4 | [`by-industry/robotic-surgery.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/robotic-surgery.json) |
| NFT | 4 | [`by-industry/nft.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/nft.json) |
| Digital Freight Brokerage | 4 | [`by-industry/digital-freight-brokerage.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/digital-freight-brokerage.json) |
| Architecture | 4 | [`by-industry/architecture.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/architecture.json) |
| Hydrogen Energy | 4 | [`by-industry/hydrogen-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hydrogen-energy.json) |
| Swarm Robotics | 4 | [`by-industry/swarm-robotics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/swarm-robotics.json) |
| Utilities (energy, water, waste) | 4 | [`by-industry/utilities-energy-water-waste.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/utilities-energy-water-waste.json) |
| Gambling | 4 | [`by-industry/gambling.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/gambling.json) |
| Bio | 4 | [`by-industry/bio.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/bio.json) |
| Platform | 4 | [`by-industry/platform.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/platform.json) |
| Advertising & Media | 4 | [`by-industry/advertising-media.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advertising-media.json) |
| Property | 4 | [`by-industry/property.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/property.json) |
| Communication | 4 | [`by-industry/communication.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/communication.json) |
| Event management | 4 | [`by-industry/event-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/event-management.json) |
| Green Energy | 4 | [`by-industry/green-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/green-energy.json) |
| Bi | 4 | [`by-industry/bi.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/bi.json) |
| Publishing | 4 | [`by-industry/publishing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/publishing.json) |
| In-App Purchase | 4 | [`by-industry/in-app-purchase.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/in-app-purchase.json) |
| Art | 4 | [`by-industry/art.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/art.json) |
| GraphQL | 3 | [`by-industry/graphql.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/graphql.json) |
| Location-based | 3 | [`by-industry/location-based.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/location-based.json) |
| Reviews | 3 | [`by-industry/reviews.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/reviews.json) |
| Sustainable Tourism | 3 | [`by-industry/sustainable-tourism.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainable-tourism.json) |
| Time Series | 3 | [`by-industry/time-series.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/time-series.json) |
| Fusion Energy | 3 | [`by-industry/fusion-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/fusion-energy.json) |
| Bioplastic | 3 | [`by-industry/bioplastic.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/bioplastic.json) |
| Chatbots | 3 | [`by-industry/chatbots.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/chatbots.json) |
| Diversity & Inclusion | 3 | [`by-industry/diversity-inclusion.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/diversity-inclusion.json) |
| Cryptography | 3 | [`by-industry/cryptography.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cryptography.json) |
| Microinsurance | 3 | [`by-industry/microinsurance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/microinsurance.json) |
| Radar | 3 | [`by-industry/radar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/radar.json) |
| Pediatrics | 3 | [`by-industry/pediatrics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/pediatrics.json) |
| Culture | 3 | [`by-industry/culture.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/culture.json) |
| Alternative Fuels | 3 | [`by-industry/alternative-fuels.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/alternative-fuels.json) |
| Weather | 3 | [`by-industry/weather.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/weather.json) |
| Security Orchestration, Automation and Response (SOAR) | 3 | [`by-industry/security-orchestration-automation-and-response-soar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/security-orchestration-automation-and-response-soar.json) |
| Cultured Meat | 3 | [`by-industry/cultured-meat.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cultured-meat.json) |
| Trust & Safety | 3 | [`by-industry/trust-safety.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/trust-safety.json) |
| Banking & Exchange | 3 | [`by-industry/banking-exchange.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/banking-exchange.json) |
| Talent Management | 3 | [`by-industry/talent-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/talent-management.json) |
| Gig Economy | 3 | [`by-industry/gig-economy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/gig-economy.json) |
| Vertical AI | 3 | [`by-industry/vertical-ai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/vertical-ai.json) |
| Construction Tech | 3 | [`by-industry/construction-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/construction-tech.json) |
| Recycling | 3 | [`by-industry/recycling.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/recycling.json) |
| Imaging Technologies | 3 | [`by-industry/imaging-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/imaging-technologies.json) |
| Deep Technology | 3 | [`by-industry/deep-technology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/deep-technology.json) |
| Travel/Events | 3 | [`by-industry/travel-events.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/travel-events.json) |
| Design, Fashion | 3 | [`by-industry/design-fashion.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/design-fashion.json) |
| Customer Insights | 3 | [`by-industry/customer-insights.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/customer-insights.json) |
| Marketplace Services | 3 | [`by-industry/marketplace-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketplace-services.json) |
| Consumer Retail | 3 | [`by-industry/consumer-retail.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-retail.json) |
| Customer Experience | 3 | [`by-industry/customer-experience.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/customer-experience.json) |
| Restaurant | 3 | [`by-industry/restaurant.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/restaurant.json) |
| Content Creation | 3 | [`by-industry/content-creation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/content-creation.json) |
| Retail & E-commerce | 3 | [`by-industry/retail-e-commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/retail-e-commerce.json) |
| Luxury | 3 | [`by-industry/luxury.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/luxury.json) |
| Pre-Revenue | 3 | [`by-industry/pre-revenue.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/pre-revenue.json) |
| Licensing | 3 | [`by-industry/licensing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/licensing.json) |
| Communications | 3 | [`by-industry/communications.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/communications.json) |
| Local | 3 | [`by-industry/local.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/local.json) |
| Soho | 3 | [`by-industry/soho.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/soho.json) |
| Websites | 3 | [`by-industry/websites.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/websites.json) |
| Marketing Services | 3 | [`by-industry/marketing-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketing-services.json) |
| Photonics | 3 | [`by-industry/photonics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/photonics.json) |
| Pets | 3 | [`by-industry/pets.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/pets.json) |
| Autonomous cars | 2 | [`by-industry/autonomous-cars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/autonomous-cars.json) |
| Coding Bootcamps | 2 | [`by-industry/coding-bootcamps.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/coding-bootcamps.json) |
| Referrals | 2 | [`by-industry/referrals.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/referrals.json) |
| Customization | 2 | [`by-industry/customization.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/customization.json) |
| Booking | 2 | [`by-industry/booking.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/booking.json) |
| Indoor Mapping | 2 | [`by-industry/indoor-mapping.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/indoor-mapping.json) |
| Notifications | 2 | [`by-industry/notifications.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/notifications.json) |
| Small Modular Reactors | 2 | [`by-industry/small-modular-reactors.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/small-modular-reactors.json) |
| Conversational Banking | 2 | [`by-industry/conversational-banking.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/conversational-banking.json) |
| Cloud Gaming | 2 | [`by-industry/cloud-gaming.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cloud-gaming.json) |
| Vertical Farming | 2 | [`by-industry/vertical-farming.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/vertical-farming.json) |
| VR Health | 2 | [`by-industry/vr-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/vr-health.json) |
| Alternative Battery Tech | 2 | [`by-industry/alternative-battery-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/alternative-battery-tech.json) |
| Plant-based Meat | 2 | [`by-industry/plant-based-meat.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/plant-based-meat.json) |
| Cultivated Meat | 2 | [`by-industry/cultivated-meat.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cultivated-meat.json) |
| Election Tech | 2 | [`by-industry/election-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/election-tech.json) |
| IoT Security | 2 | [`by-industry/iot-security.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/iot-security.json) |
| Autonomous Shipping | 2 | [`by-industry/autonomous-shipping.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/autonomous-shipping.json) |
| DAO | 2 | [`by-industry/dao.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dao.json) |
| Skincare | 2 | [`by-industry/skincare.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/skincare.json) |
| Network Effects | 2 | [`by-industry/network-effects.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/network-effects.json) |
| Female Founders | 2 | [`by-industry/female-founders.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/female-founders.json) |
| Food / AgTech | 2 | [`by-industry/food-agtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/food-agtech.json) |
| Transportation / Mobility | 2 | [`by-industry/transportation-mobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/transportation-mobility.json) |
| Climate / Energy | 2 | [`by-industry/climate-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/climate-energy.json) |
| Defense Technologies | 2 | [`by-industry/defense-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/defense-technologies.json) |
| Real Estate Technologies | 2 | [`by-industry/real-estate-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/real-estate-technologies.json) |
| Accessibility Technologies | 2 | [`by-industry/accessibility-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/accessibility-technologies.json) |
| Art - Culture - Entertainment | 2 | [`by-industry/art-culture-entertainment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/art-culture-entertainment.json) |
| Wearable Technologies | 2 | [`by-industry/wearable-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/wearable-technologies.json) |
| Clean Technology | 2 | [`by-industry/clean-technology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/clean-technology.json) |
| Insurance Technologies | 2 | [`by-industry/insurance-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/insurance-technologies.json) |
| Pet | 2 | [`by-industry/pet.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/pet.json) |
| Maritime Technologies | 2 | [`by-industry/maritime-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/maritime-technologies.json) |
| AI, Healthcare | 2 | [`by-industry/ai-healthcare.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-healthcare.json) |
| AI, ESG | 2 | [`by-industry/ai-esg.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-esg.json) |
| AI, Fashion | 2 | [`by-industry/ai-fashion.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-fashion.json) |
| ESG | 2 | [`by-industry/esg.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/esg.json) |
| Advertisement, Software Development | 2 | [`by-industry/advertisement-software-development.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advertisement-software-development.json) |
| Advertisement | 2 | [`by-industry/advertisement.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advertisement.json) |
| E-commerce, SaaS | 2 | [`by-industry/e-commerce-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce-saas.json) |
| Commerce, F&B | 2 | [`by-industry/commerce-f-b.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/commerce-f-b.json) |
| Agriculture, Agritech | 2 | [`by-industry/agriculture-agritech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/agriculture-agritech.json) |
| Proptech, Real Estate | 2 | [`by-industry/proptech-real-estate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/proptech-real-estate.json) |
| B2B Software & Services | 2 | [`by-industry/b2b-software-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/b2b-software-services.json) |
| Events | 2 | [`by-industry/events.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/events.json) |
| Transport | 2 | [`by-industry/transport.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/transport.json) |
| Corporate Development | 2 | [`by-industry/corporate-development.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/corporate-development.json) |
| Podcast | 2 | [`by-industry/podcast.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/podcast.json) |
| Online Streaming | 2 | [`by-industry/online-streaming.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/online-streaming.json) |
| VR | 2 | [`by-industry/vr.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/vr.json) |
| Tourism | 2 | [`by-industry/tourism.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/tourism.json) |
| Team Management | 2 | [`by-industry/team-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/team-management.json) |
| DevTech | 2 | [`by-industry/devtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/devtech.json) |
| Identity Management | 2 | [`by-industry/identity-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/identity-management.json) |
| Other Financial Services | 2 | [`by-industry/other-financial-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/other-financial-services.json) |
| Consumer products manufacturing | 2 | [`by-industry/consumer-products-manufacturing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-products-manufacturing.json) |
| Advertising & Marketing | 2 | [`by-industry/advertising-marketing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/advertising-marketing.json) |
| SpaceTech | 2 | [`by-industry/spacetech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/spacetech.json) |
| Video Production | 2 | [`by-industry/video-production.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/video-production.json) |
| PharmaTech | 2 | [`by-industry/pharmatech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/pharmatech.json) |
| Marketing & Analytics | 2 | [`by-industry/marketing-analytics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/marketing-analytics.json) |
| Sports and Entertainment | 2 | [`by-industry/sports-and-entertainment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sports-and-entertainment.json) |
| Travel Tech | 2 | [`by-industry/travel-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/travel-tech.json) |
| KYC | 2 | [`by-industry/kyc.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/kyc.json) |
| Insurance Premiums | 2 | [`by-industry/insurance-premiums.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/insurance-premiums.json) |
| Mapping | 2 | [`by-industry/mapping.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mapping.json) |
| Dev Ops / Tech Ops | 2 | [`by-industry/dev-ops-tech-ops.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/dev-ops-tech-ops.json) |
| Photos | 2 | [`by-industry/photos.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/photos.json) |
| Personalisation | 2 | [`by-industry/personalisation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/personalisation.json) |
| Makers | 2 | [`by-industry/makers.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/makers.json) |
| Forex | 2 | [`by-industry/forex.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/forex.json) |
| Children | 2 | [`by-industry/children.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/children.json) |
| Mortgage tech | 1 | [`by-industry/mortgage-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/mortgage-tech.json) |
| Web 3.0/Crypto/Blockchain | 1 | [`by-industry/web-3-0-crypto-blockchain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/web-3-0-crypto-blockchain.json) |
| Smart Locks | 1 | [`by-industry/smart-locks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-locks.json) |
| Cyber Insurance | 1 | [`by-industry/cyber-insurance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cyber-insurance.json) |
| 3D Printed Foods | 1 | [`by-industry/3d-printed-foods.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/3d-printed-foods.json) |
| Lab-on-a-chip | 1 | [`by-industry/lab-on-a-chip.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/lab-on-a-chip.json) |
| Computational Storage | 1 | [`by-industry/computational-storage.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/computational-storage.json) |
| Batteryless IoT Sensors | 1 | [`by-industry/batteryless-iot-sensors.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/batteryless-iot-sensors.json) |
| Psychedelics | 1 | [`by-industry/psychedelics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/psychedelics.json) |
| Gardening | 1 | [`by-industry/gardening.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/gardening.json) |
| Art Trading Platforms | 1 | [`by-industry/art-trading-platforms.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/art-trading-platforms.json) |
| Clean Meat | 1 | [`by-industry/clean-meat.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/clean-meat.json) |
| Deepfake Detection | 1 | [`by-industry/deepfake-detection.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/deepfake-detection.json) |
| Lidar | 1 | [`by-industry/lidar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/lidar.json) |
| Livestock Health | 1 | [`by-industry/livestock-health.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/livestock-health.json) |
| Smart Waste Management | 1 | [`by-industry/smart-waste-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-waste-management.json) |
| Vaccines | 1 | [`by-industry/vaccines.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/vaccines.json) |
| Exascale Computing | 1 | [`by-industry/exascale-computing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/exascale-computing.json) |
| Neuroinformatics | 1 | [`by-industry/neuroinformatics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/neuroinformatics.json) |
| Smart Grid | 1 | [`by-industry/smart-grid.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-grid.json) |
| DEFAULT | 1 | [`by-industry/default.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/default.json) |
| Debt | 1 | [`by-industry/debt.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/debt.json) |
| CivicTech | 1 | [`by-industry/civictech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/civictech.json) |
| VR/AR | 1 | [`by-industry/vr-ar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/vr-ar.json) |
| Creator Platform/UGC | 1 | [`by-industry/creator-platform-ugc.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/creator-platform-ugc.json) |
| Consumer platform | 1 | [`by-industry/consumer-platform.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-platform.json) |
| Biotech / Pharma | 1 | [`by-industry/biotech-pharma.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biotech-pharma.json) |
| Social Innovation | 1 | [`by-industry/social-innovation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/social-innovation.json) |
| Information Security | 1 | [`by-industry/information-security.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/information-security.json) |
| Legal Technologies | 1 | [`by-industry/legal-technologies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/legal-technologies.json) |
| Unmanned Aerial Vehicles | 1 | [`by-industry/unmanned-aerial-vehicles.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/unmanned-aerial-vehicles.json) |
| Biotech, Agriculture | 1 | [`by-industry/biotech-agriculture.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biotech-agriculture.json) |
| Textile/Clothing | 1 | [`by-industry/textile-clothing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/textile-clothing.json) |
| Biotech, Healthtech | 1 | [`by-industry/biotech-healthtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/biotech-healthtech.json) |
| Retail/FMCG | 1 | [`by-industry/retail-fmcg.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/retail-fmcg.json) |
| Auto Tech | 1 | [`by-industry/auto-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/auto-tech.json) |
| Simulation/Modeling | 1 | [`by-industry/simulation-modeling.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/simulation-modeling.json) |
| Community Management | 1 | [`by-industry/community-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/community-management.json) |
| E-commerce, Marketing Tech | 1 | [`by-industry/e-commerce-marketing-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce-marketing-tech.json) |
| Commerce, IP business, Logistics, SaaS | 1 | [`by-industry/commerce-ip-business-logistics-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/commerce-ip-business-logistics-saas.json) |
| AI, Foodtech | 1 | [`by-industry/ai-foodtech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-foodtech.json) |
| Platform, Medicaltech | 1 | [`by-industry/platform-medicaltech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/platform-medicaltech.json) |
| AI, Distribution, SaaS | 1 | [`by-industry/ai-distribution-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-distribution-saas.json) |
| Edu-Tech | 1 | [`by-industry/edu-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/edu-tech.json) |
| AI, ESG, Platform | 1 | [`by-industry/ai-esg-platform.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-esg-platform.json) |
| Digital Health, Able-Tech | 1 | [`by-industry/digital-health-able-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/digital-health-able-tech.json) |
| Others, Manufacturing | 1 | [`by-industry/others-manufacturing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/others-manufacturing.json) |
| AI, Hardware | 1 | [`by-industry/ai-hardware.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-hardware.json) |
| AI, Entertainment | 1 | [`by-industry/ai-entertainment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-entertainment.json) |
| Financials | 1 | [`by-industry/financials.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/financials.json) |
| AD Tech | 1 | [`by-industry/ad-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ad-tech.json) |
| E-commerce, Mobility | 1 | [`by-industry/e-commerce-mobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce-mobility.json) |
| Beauty, Life Style | 1 | [`by-industry/beauty-life-style.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/beauty-life-style.json) |
| Logistics, Platform | 1 | [`by-industry/logistics-platform.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/logistics-platform.json) |
| Healthcare, Medifood | 1 | [`by-industry/healthcare-medifood.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/healthcare-medifood.json) |
| AI, Copywriting | 1 | [`by-industry/ai-copywriting.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-copywriting.json) |
| Bio, Pharmaceuticals | 1 | [`by-industry/bio-pharmaceuticals.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/bio-pharmaceuticals.json) |
| Smart Farm | 1 | [`by-industry/smart-farm.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/smart-farm.json) |
| Cosmetic | 1 | [`by-industry/cosmetic.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cosmetic.json) |
| E-commerce, Energy | 1 | [`by-industry/e-commerce-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce-energy.json) |
| Sustainability, Energy | 1 | [`by-industry/sustainability-energy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/sustainability-energy.json) |
| HR tech, Human Resource, Proptech, Real Estate | 1 | [`by-industry/hr-tech-human-resource-proptech-real-estate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/hr-tech-human-resource-proptech-real-estate.json) |
| Cybersecurity, E-Commerce | 1 | [`by-industry/cybersecurity-e-commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cybersecurity-e-commerce.json) |
| Entertainment, Media, Sports | 1 | [`by-industry/entertainment-media-sports.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/entertainment-media-sports.json) |
| Gaming/eSports | 1 | [`by-industry/gaming-esports.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/gaming-esports.json) |
| Data Analytics, E-Commerce | 1 | [`by-industry/data-analytics-e-commerce.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/data-analytics-e-commerce.json) |
| E-Commerce, Entertainment, Media, Sports | 1 | [`by-industry/e-commerce-entertainment-media-sports.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce-entertainment-media-sports.json) |
| AI, SaaS | 1 | [`by-industry/ai-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/ai-saas.json) |
| Others, Data Analytics | 1 | [`by-industry/others-data-analytics.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/others-data-analytics.json) |
| Others, HR tech | 1 | [`by-industry/others-hr-tech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/others-hr-tech.json) |
| Education, Edutech | 1 | [`by-industry/education-edutech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/education-edutech.json) |
| Financial Services, Fintech | 1 | [`by-industry/financial-services-fintech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/financial-services-fintech.json) |
| Edutech | 1 | [`by-industry/edutech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/edutech.json) |
| Media Monitoring SaaS | 1 | [`by-industry/media-monitoring-saas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/media-monitoring-saas.json) |
| Consumer, Enterprise | 1 | [`by-industry/consumer-enterprise.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/consumer-enterprise.json) |
| Learning and Development | 1 | [`by-industry/learning-and-development.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/learning-and-development.json) |
| Climate Finance | 1 | [`by-industry/climate-finance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/climate-finance.json) |
| Aged Care | 1 | [`by-industry/aged-care.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/aged-care.json) |
| Craft | 1 | [`by-industry/craft.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/craft.json) |
| Science | 1 | [`by-industry/science.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/science.json) |
| Photography | 1 | [`by-industry/photography.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/photography.json) |
| Product Development | 1 | [`by-industry/product-development.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/product-development.json) |
| Resource Planning | 1 | [`by-industry/resource-planning.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/resource-planning.json) |
| Lasercutting | 1 | [`by-industry/lasercutting.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/lasercutting.json) |
| Distribution | 1 | [`by-industry/distribution.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/distribution.json) |
| Research | 1 | [`by-industry/research.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/research.json) |
| Online payment processing | 1 | [`by-industry/online-payment-processing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/online-payment-processing.json) |
| MarTech | 1 | [`by-industry/martech.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/martech.json) |
| E-Commerce and Retail | 1 | [`by-industry/e-commerce-and-retail.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/e-commerce-and-retail.json) |
| Property Finance | 1 | [`by-industry/property-finance.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/property-finance.json) |
| Enterprise Data | 1 | [`by-industry/enterprise-data.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/enterprise-data.json) |
| Technology | 1 | [`by-industry/technology.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/technology.json) |
| Telco | 1 | [`by-industry/telco.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/telco.json) |
| Medical Services | 1 | [`by-industry/medical-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/medical-services.json) |
| Regulation | 1 | [`by-industry/regulation.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/regulation.json) |
| Don'T Know/Pre-Revenue | 1 | [`by-industry/don-t-know-pre-revenue.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/don-t-know-pre-revenue.json) |
| Professional Services | 1 | [`by-industry/professional-services.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/professional-services.json) |
| Digital Media | 1 | [`by-industry/digital-media.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/digital-media.json) |
| Redwood City | 1 | [`by-industry/redwood-city.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/redwood-city.json) |
| Connected Devices | 1 | [`by-industry/connected-devices.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/connected-devices.json) |
| It Management | 1 | [`by-industry/it-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/it-management.json) |
| Crafting | 1 | [`by-industry/crafting.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/crafting.json) |
| Cape Town | 1 | [`by-industry/cape-town.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/cape-town.json) |
| Telephony | 1 | [`by-industry/telephony.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/telephony.json) |
| Testing | 1 | [`by-industry/testing.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/testing.json) |
| Deals | 1 | [`by-industry/deals.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/deals.json) |
| Investment | 1 | [`by-industry/investment.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/investment.json) |
| Eindhoven | 1 | [`by-industry/eindhoven.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/eindhoven.json) |
| 3d | 1 | [`by-industry/3d.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/3d.json) |
| Labour | 1 | [`by-industry/labour.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/labour.json) |
| Content Management | 1 | [`by-industry/content-management.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/content-management.json) |
| Trade | 1 | [`by-industry/trade.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-industry/trade.json) |

</details>

### 🌍 By region

<details>
<summary>104 world regions — <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/index.json">index.json</a></summary>

| Region | Companies | API |
|---|---|---|
| Americas | 5698 | [`by-region/americas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/americas.json) |
| United States of America | 4835 | [`by-region/united-states-of-america.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/united-states-of-america.json) |
| Asia | 3112 | [`by-region/asia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/asia.json) |
| Europe | 1026 | [`by-region/europe.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/europe.json) |
| North America | 902 | [`by-region/north-america.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/north-america.json) |
| EMEA | 824 | [`by-region/emea.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/emea.json) |
| Middle East & Africa | 284 | [`by-region/middle-east-africa.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/middle-east-africa.json) |
| South Asia | 264 | [`by-region/south-asia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/south-asia.json) |
| United Kingdom | 230 | [`by-region/united-kingdom.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/united-kingdom.json) |
| India | 219 | [`by-region/india.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/india.json) |
| Canada | 218 | [`by-region/canada.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/canada.json) |
| Latin America | 163 | [`by-region/latin-america.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/latin-america.json) |
| Middle East | 157 | [`by-region/middle-east.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/middle-east.json) |
| Unspecified | 114 | [`by-region/unspecified.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/unspecified.json) |
| North Asia | 110 | [`by-region/north-asia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/north-asia.json) |
| Africa | 107 | [`by-region/africa.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/africa.json) |
| Southeast Asia | 93 | [`by-region/southeast-asia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/southeast-asia.json) |
| France | 83 | [`by-region/france.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/france.json) |
| Mexico | 77 | [`by-region/mexico.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/mexico.json) |
| Oceania | 74 | [`by-region/oceania.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/oceania.json) |
| Remote | 73 | [`by-region/remote.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/remote.json) |
| Germany | 73 | [`by-region/germany.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/germany.json) |
| Brazil | 69 | [`by-region/brazil.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/brazil.json) |
| Singapore | 54 | [`by-region/singapore.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/singapore.json) |
| Nigeria | 43 | [`by-region/nigeria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/nigeria.json) |
| Israel | 35 | [`by-region/israel.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/israel.json) |
| Indonesia | 30 | [`by-region/indonesia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/indonesia.json) |
| Colombia | 29 | [`by-region/colombia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/colombia.json) |
| Spain | 23 | [`by-region/spain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/spain.json) |
| Sweden | 20 | [`by-region/sweden.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/sweden.json) |
| Argentina | 19 | [`by-region/argentina.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/argentina.json) |
| Netherlands | 18 | [`by-region/netherlands.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/netherlands.json) |
| Australia | 17 | [`by-region/australia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/australia.json) |
| United Arab Emirates | 17 | [`by-region/united-arab-emirates.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/united-arab-emirates.json) |
| Chile | 16 | [`by-region/chile.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/chile.json) |
| Switzerland | 15 | [`by-region/switzerland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/switzerland.json) |
| South Korea | 14 | [`by-region/south-korea.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/south-korea.json) |
| Denmark | 14 | [`by-region/denmark.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/denmark.json) |
| Egypt | 13 | [`by-region/egypt.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/egypt.json) |
| Australia & NZ | 13 | [`by-region/australia-nz.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/australia-nz.json) |
| Pakistan | 12 | [`by-region/pakistan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/pakistan.json) |
| Kenya | 11 | [`by-region/kenya.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/kenya.json) |
| Ireland | 8 | [`by-region/ireland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/ireland.json) |
| Philippines | 8 | [`by-region/philippines.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/philippines.json) |
| Poland | 8 | [`by-region/poland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/poland.json) |
| Malaysia | 8 | [`by-region/malaysia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/malaysia.json) |
| Peru | 8 | [`by-region/peru.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/peru.json) |
| Norway | 8 | [`by-region/norway.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/norway.json) |
| Hong Kong | 7 | [`by-region/hong-kong.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/hong-kong.json) |
| Slovenia | 6 | [`by-region/slovenia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/slovenia.json) |
| Turkey | 6 | [`by-region/turkey.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/turkey.json) |
| China | 6 | [`by-region/china.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/china.json) |
| Panama | 5 | [`by-region/panama.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/panama.json) |
| Vietnam | 5 | [`by-region/vietnam.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/vietnam.json) |
| Austria | 4 | [`by-region/austria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/austria.json) |
| New Zealand | 4 | [`by-region/new-zealand.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/new-zealand.json) |
| Finland | 4 | [`by-region/finland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/finland.json) |
| Saudi Arabia | 4 | [`by-region/saudi-arabia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/saudi-arabia.json) |
| Taiwan | 3 | [`by-region/taiwan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/taiwan.json) |
| Ghana | 3 | [`by-region/ghana.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/ghana.json) |
| Morocco | 3 | [`by-region/morocco.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/morocco.json) |
| South Africa | 3 | [`by-region/south-africa.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/south-africa.json) |
| Estonia | 3 | [`by-region/estonia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/estonia.json) |
| Belgium | 3 | [`by-region/belgium.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/belgium.json) |
| East Asia | 3 | [`by-region/east-asia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/east-asia.json) |
| Japan | 2 | [`by-region/japan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/japan.json) |
| Portugal | 2 | [`by-region/portugal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/portugal.json) |
| Czechia | 2 | [`by-region/czechia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/czechia.json) |
| Senegal | 2 | [`by-region/senegal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/senegal.json) |
| Ukraine | 2 | [`by-region/ukraine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/ukraine.json) |
| Croatia | 2 | [`by-region/croatia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/croatia.json) |
| Italy | 2 | [`by-region/italy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/italy.json) |
| Romania | 2 | [`by-region/romania.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/romania.json) |
| Bulgaria | 2 | [`by-region/bulgaria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/bulgaria.json) |
| Georgia | 2 | [`by-region/georgia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/georgia.json) |
| Nepal | 1 | [`by-region/nepal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/nepal.json) |
| Bangladesh | 1 | [`by-region/bangladesh.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/bangladesh.json) |
| Russia | 1 | [`by-region/russia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/russia.json) |
| Hungary | 1 | [`by-region/hungary.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/hungary.json) |
| Latvia | 1 | [`by-region/latvia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/latvia.json) |
| Puerto Rico | 1 | [`by-region/puerto-rico.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/puerto-rico.json) |
| Iceland | 1 | [`by-region/iceland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/iceland.json) |
| Greece | 1 | [`by-region/greece.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/greece.json) |
| Iraq | 1 | [`by-region/iraq.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/iraq.json) |
| Kyrgyzstan | 1 | [`by-region/kyrgyzstan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/kyrgyzstan.json) |
| Tanzania | 1 | [`by-region/tanzania.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/tanzania.json) |
| Algeria | 1 | [`by-region/algeria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/algeria.json) |
| Lithuania | 1 | [`by-region/lithuania.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/lithuania.json) |
| Ivory Coast | 1 | [`by-region/ivory-coast.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/ivory-coast.json) |
| Zambia | 1 | [`by-region/zambia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/zambia.json) |
| Ecuador | 1 | [`by-region/ecuador.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/ecuador.json) |
| Cyprus | 1 | [`by-region/cyprus.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/cyprus.json) |
| Costa Rica | 1 | [`by-region/costa-rica.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/costa-rica.json) |
| Uganda | 1 | [`by-region/uganda.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/uganda.json) |
| Bahrain | 1 | [`by-region/bahrain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/bahrain.json) |
| Venezuela | 1 | [`by-region/venezuela.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/venezuela.json) |
| Jordan | 1 | [`by-region/jordan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/jordan.json) |
| Ethiopia | 1 | [`by-region/ethiopia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/ethiopia.json) |
| Uruguay | 1 | [`by-region/uruguay.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/uruguay.json) |
| Democratic Republic of the Congo | 1 | [`by-region/democratic-republic-of-the-congo.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/democratic-republic-of-the-congo.json) |
| Malta | 1 | [`by-region/malta.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/malta.json) |
| Cayman Islands | 1 | [`by-region/cayman-islands.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/cayman-islands.json) |
| Americas - United States | 1 | [`by-region/americas-united-states.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/americas-united-states.json) |
| Global | 1 | [`by-region/global.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-region/global.json) |

</details>

### 🗺️ By country

<details>
<summary>126 countries — <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/index.json">index.json</a></summary>

| Country | Companies | API |
|---|---|---|
| United States | 16607 | [`by-country/united-states.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/united-states.json) |
| Japan | 3135 | [`by-country/japan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/japan.json) |
| Spain | 2938 | [`by-country/spain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/spain.json) |
| Turkey | 2180 | [`by-country/turkey.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/turkey.json) |
| United Kingdom | 1799 | [`by-country/united-kingdom.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/united-kingdom.json) |
| France | 1342 | [`by-country/france.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/france.json) |
| Canada | 1243 | [`by-country/canada.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/canada.json) |
| Germany | 821 | [`by-country/germany.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/germany.json) |
| India | 594 | [`by-country/india.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/india.json) |
| Singapore | 531 | [`by-country/singapore.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/singapore.json) |
| Belgium | 442 | [`by-country/belgium.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/belgium.json) |
| Israel | 405 | [`by-country/israel.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/israel.json) |
| Netherlands | 376 | [`by-country/netherlands.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/netherlands.json) |
| South Korea | 372 | [`by-country/south-korea.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/south-korea.json) |
| Australia | 355 | [`by-country/australia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/australia.json) |
| Italy | 319 | [`by-country/italy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/italy.json) |
| Sweden | 284 | [`by-country/sweden.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/sweden.json) |
| Mexico | 263 | [`by-country/mexico.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/mexico.json) |
| Denmark | 212 | [`by-country/denmark.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/denmark.json) |
| Norway | 182 | [`by-country/norway.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/norway.json) |
| United Arab Emirates | 180 | [`by-country/united-arab-emirates.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/united-arab-emirates.json) |
| Ireland | 172 | [`by-country/ireland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/ireland.json) |
| Finland | 170 | [`by-country/finland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/finland.json) |
| Nigeria | 157 | [`by-country/nigeria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/nigeria.json) |
| China | 154 | [`by-country/china.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/china.json) |
| Estonia | 152 | [`by-country/estonia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/estonia.json) |
| Switzerland | 151 | [`by-country/switzerland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/switzerland.json) |
| Indonesia | 145 | [`by-country/indonesia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/indonesia.json) |
| Brazil | 142 | [`by-country/brazil.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/brazil.json) |
| Hong Kong | 119 | [`by-country/hong-kong.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/hong-kong.json) |
| Saudi Arabia | 111 | [`by-country/saudi-arabia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/saudi-arabia.json) |
| Chile | 107 | [`by-country/chile.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/chile.json) |
| Malaysia | 105 | [`by-country/malaysia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/malaysia.json) |
| Colombia | 103 | [`by-country/colombia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/colombia.json) |
| Portugal | 93 | [`by-country/portugal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/portugal.json) |
| Austria | 90 | [`by-country/austria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/austria.json) |
| Argentina | 90 | [`by-country/argentina.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/argentina.json) |
| Poland | 79 | [`by-country/poland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/poland.json) |
| Egypt | 78 | [`by-country/egypt.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/egypt.json) |
| Kenya | 68 | [`by-country/kenya.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/kenya.json) |
| Lithuania | 66 | [`by-country/lithuania.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/lithuania.json) |
| Kazakhstan | 54 | [`by-country/kazakhstan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/kazakhstan.json) |
| Thailand | 52 | [`by-country/thailand.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/thailand.json) |
| Taiwan | 50 | [`by-country/taiwan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/taiwan.json) |
| Pakistan | 45 | [`by-country/pakistan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/pakistan.json) |
| Vietnam | 42 | [`by-country/vietnam.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/vietnam.json) |
| Puerto Rico | 42 | [`by-country/puerto-rico.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/puerto-rico.json) |
| Hungary | 35 | [`by-country/hungary.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/hungary.json) |
| South Africa | 31 | [`by-country/south-africa.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/south-africa.json) |
| Peru | 30 | [`by-country/peru.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/peru.json) |
| Slovenia | 29 | [`by-country/slovenia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/slovenia.json) |
| Philippines | 28 | [`by-country/philippines.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/philippines.json) |
| New Zealand | 28 | [`by-country/new-zealand.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/new-zealand.json) |
| Uzbekistan | 27 | [`by-country/uzbekistan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/uzbekistan.json) |
| Greece | 24 | [`by-country/greece.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/greece.json) |
| Latvia | 23 | [`by-country/latvia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/latvia.json) |
| Ukraine | 22 | [`by-country/ukraine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/ukraine.json) |
| Czechia | 21 | [`by-country/czechia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/czechia.json) |
| Iceland | 20 | [`by-country/iceland.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/iceland.json) |
| Jordan | 19 | [`by-country/jordan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/jordan.json) |
| Ghana | 19 | [`by-country/ghana.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/ghana.json) |
| Romania | 18 | [`by-country/romania.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/romania.json) |
| Luxembourg | 16 | [`by-country/luxembourg.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/luxembourg.json) |
| Bulgaria | 14 | [`by-country/bulgaria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/bulgaria.json) |
| Croatia | 14 | [`by-country/croatia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/croatia.json) |
| Georgia | 13 | [`by-country/georgia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/georgia.json) |
| Morocco | 13 | [`by-country/morocco.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/morocco.json) |
| Bangladesh | 11 | [`by-country/bangladesh.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/bangladesh.json) |
| Cayman Islands | 10 | [`by-country/cayman-islands.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/cayman-islands.json) |
| Armenia | 10 | [`by-country/armenia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/armenia.json) |
| Azerbaijan | 10 | [`by-country/azerbaijan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/azerbaijan.json) |
| Mongolia | 9 | [`by-country/mongolia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/mongolia.json) |
| Ecuador | 9 | [`by-country/ecuador.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/ecuador.json) |
| Slovakia | 9 | [`by-country/slovakia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/slovakia.json) |
| Uruguay | 8 | [`by-country/uruguay.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/uruguay.json) |
| Tanzania | 7 | [`by-country/tanzania.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/tanzania.json) |
| Kyrgyzstan | 7 | [`by-country/kyrgyzstan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/kyrgyzstan.json) |
| Bahrain | 7 | [`by-country/bahrain.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/bahrain.json) |
| Uganda | 6 | [`by-country/uganda.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/uganda.json) |
| Cameroon | 6 | [`by-country/cameroon.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/cameroon.json) |
| Panama | 6 | [`by-country/panama.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/panama.json) |
| Ivory Coast | 6 | [`by-country/ivory-coast.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/ivory-coast.json) |
| Cyprus | 6 | [`by-country/cyprus.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/cyprus.json) |
| Kuwait | 6 | [`by-country/kuwait.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/kuwait.json) |
| British Virgin Islands | 6 | [`by-country/british-virgin-islands.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/british-virgin-islands.json) |
| Lebanon | 5 | [`by-country/lebanon.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/lebanon.json) |
| Ethiopia | 5 | [`by-country/ethiopia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/ethiopia.json) |
| Senegal | 5 | [`by-country/senegal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/senegal.json) |
| Russia | 5 | [`by-country/russia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/russia.json) |
| Serbia | 5 | [`by-country/serbia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/serbia.json) |
| Jamaica | 4 | [`by-country/jamaica.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/jamaica.json) |
| Qatar | 4 | [`by-country/qatar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/qatar.json) |
| Costa Rica | 3 | [`by-country/costa-rica.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/costa-rica.json) |
| Tunisia | 3 | [`by-country/tunisia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/tunisia.json) |
| Cambodia | 3 | [`by-country/cambodia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/cambodia.json) |
| Tajikistan | 3 | [`by-country/tajikistan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/tajikistan.json) |
| Sri Lanka | 2 | [`by-country/sri-lanka.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/sri-lanka.json) |
| Bolivia | 2 | [`by-country/bolivia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/bolivia.json) |
| North Macedonia | 2 | [`by-country/north-macedonia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/north-macedonia.json) |
| Trinidad and Tobago | 2 | [`by-country/trinidad-and-tobago.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/trinidad-and-tobago.json) |
| Zambia | 2 | [`by-country/zambia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/zambia.json) |
| Malta | 2 | [`by-country/malta.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/malta.json) |
| Oman | 2 | [`by-country/oman.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/oman.json) |
| Myanmar | 2 | [`by-country/myanmar.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/myanmar.json) |
| Togo | 2 | [`by-country/togo.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/togo.json) |
| Kosovo | 1 | [`by-country/kosovo.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/kosovo.json) |
| Montenegro | 1 | [`by-country/montenegro.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/montenegro.json) |
| Benin | 1 | [`by-country/benin.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/benin.json) |
| Guernsey | 1 | [`by-country/guernsey.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/guernsey.json) |
| Nepal | 1 | [`by-country/nepal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/nepal.json) |
| Iraq | 1 | [`by-country/iraq.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/iraq.json) |
| Algeria | 1 | [`by-country/algeria.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/algeria.json) |
| Venezuela | 1 | [`by-country/venezuela.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/venezuela.json) |
| Democratic Republic of the Congo | 1 | [`by-country/democratic-republic-of-the-congo.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/democratic-republic-of-the-congo.json) |
| Dominican Republic | 1 | [`by-country/dominican-republic.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/dominican-republic.json) |
| Palestine | 1 | [`by-country/palestine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/palestine.json) |
| Bermuda | 1 | [`by-country/bermuda.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/bermuda.json) |
| Bahamas | 1 | [`by-country/bahamas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/bahamas.json) |
| Mauritius | 1 | [`by-country/mauritius.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/mauritius.json) |
| El Salvador | 1 | [`by-country/el-salvador.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/el-salvador.json) |
| Isle of Man | 1 | [`by-country/isle-of-man.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/isle-of-man.json) |
| Seychelles | 1 | [`by-country/seychelles.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/seychelles.json) |
| Iran | 1 | [`by-country/iran.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/iran.json) |
| Guatemala | 1 | [`by-country/guatemala.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/guatemala.json) |
| Zimbabwe | 1 | [`by-country/zimbabwe.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/zimbabwe.json) |
| Guinea | 1 | [`by-country/guinea.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-country/guinea.json) |

</details>

### 🏷️ By program

<details>
<summary>746 accelerator programs — <a href="https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/index.json">index.json</a></summary>

| Program | Companies | API |
|---|---|---|
| Plug and Play | 5668 | [`by-program/plug-and-play.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/plug-and-play.json) |
| Barcelona & Catalonia Startup Hub | 2462 | [`by-program/barcelona-catalonia-startup-hub.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/barcelona-catalonia-startup-hub.json) |
| US SBIR awards | 2128 | [`by-program/us-sbir-awards.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/us-sbir-awards.json) |
| 500 Global | 1403 | [`by-program/500-global.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/500-global.json) |
| SME Instrument Phase 2 | 1150 | [`by-program/sme-instrument-phase-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sme-instrument-phase-2.json) |
| Antler | 1119 | [`by-program/antler.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/antler.json) |
| Kima Ventures | 1015 | [`by-program/kima-ventures.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/kima-ventures.json) |
| Andreessen Horowitz portfolio | 900 | [`by-program/andreessen-horowitz-portfolio.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/andreessen-horowitz-portfolio.json) |
| StartX | 876 | [`by-program/startx.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startx.json) |
| Raised a round in Turkey | 825 | [`by-program/raised-a-round-in-turkey.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/raised-a-round-in-turkey.json) |
| EIC Accelerator | 778 | [`by-program/eic-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eic-accelerator.json) |
| Entrepreneur First | 546 | [`by-program/entrepreneur-first.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/entrepreneur-first.json) |
| Creative Destruction Lab Toronto | 496 | [`by-program/creative-destruction-lab-toronto.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-toronto.json) |
| parallel18 | 456 | [`by-program/parallel18.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/parallel18.json) |
| YC Winter 2022 | 401 | [`by-program/yc-winter-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2022.json) |
| imec.istart | 396 | [`by-program/imec-istart.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/imec-istart.json) |
| YC Summer 2021 | 390 | [`by-program/yc-summer-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2021.json) |
| YC Winter 2021 | 337 | [`by-program/yc-winter-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2021.json) |
| Index Ventures portfolio | 335 | [`by-program/index-ventures-portfolio.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/index-ventures-portfolio.json) |
| Seedcamp | 326 | [`by-program/seedcamp.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/seedcamp.json) |
| EIC Accelerator pilot | 287 | [`by-program/eic-accelerator-pilot.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eic-accelerator-pilot.json) |
| Techstars New York City Accelerator | 279 | [`by-program/techstars-new-york-city-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-new-york-city-accelerator.json) |
| YC Winter 2023 | 275 | [`by-program/yc-winter-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2023.json) |
| J-Startup | 267 | [`by-program/j-startup.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/j-startup.json) |
| Creative Destruction Lab Vancouver | 264 | [`by-program/creative-destruction-lab-vancouver.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-vancouver.json) |
| YC Summer 2024 | 251 | [`by-program/yc-summer-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2024.json) |
| YC Winter 2024 | 250 | [`by-program/yc-winter-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2024.json) |
| YC Fall 2026 | 243 | [`by-program/yc-fall-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-fall-2026.json) |
| Techstars Boston Accelerator | 240 | [`by-program/techstars-boston-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-boston-accelerator.json) |
| YC Summer 2022 | 235 | [`by-program/yc-summer-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2022.json) |
| YC Winter 2020 | 229 | [`by-program/yc-winter-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2020.json) |
| İTÜ Çekirdek | 229 | [`by-program/i-t-ekirdek.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/i-t-ekirdek.json) |
| YC Summer 2026 | 227 | [`by-program/yc-summer-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2026.json) |
| YC Summer 2023 | 223 | [`by-program/yc-summer-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2023.json) |
| Techstars Boulder Accelerator | 216 | [`by-program/techstars-boulder-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-boulder-accelerator.json) |
| YC Summer 2020 | 209 | [`by-program/yc-summer-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2020.json) |
| YC Winter 2026 | 200 | [`by-program/yc-winter-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2026.json) |
| Creative Destruction Lab Montreal | 198 | [`by-program/creative-destruction-lab-montreal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-montreal.json) |
| Point Nine | 198 | [`by-program/point-nine.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/point-nine.json) |
| YC Spring 2026 | 195 | [`by-program/yc-spring-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-spring-2026.json) |
| YC Winter 2019 | 194 | [`by-program/yc-winter-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2019.json) |
| Techstars London Accelerator | 178 | [`by-program/techstars-london-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-london-accelerator.json) |
| YC Summer 2019 | 175 | [`by-program/yc-summer-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2019.json) |
| YC Summer 2025 | 173 | [`by-program/yc-summer-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2025.json) |
| YC Winter 2025 | 167 | [`by-program/yc-winter-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2025.json) |
| Techstars Seattle Accelerator | 165 | [`by-program/techstars-seattle-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-seattle-accelerator.json) |
| SV Angel | 162 | [`by-program/sv-angel.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sv-angel.json) |
| Creative Destruction Lab Rockies | 160 | [`by-program/creative-destruction-lab-rockies.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-rockies.json) |
| YC Fall 2025 | 147 | [`by-program/yc-fall-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-fall-2025.json) |
| YC Winter 2018 | 146 | [`by-program/yc-winter-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2018.json) |
| YC Spring 2025 | 146 | [`by-program/yc-spring-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-spring-2025.json) |
| Creative Destruction Lab Atlantic | 146 | [`by-program/creative-destruction-lab-atlantic.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-atlantic.json) |
| Northzone | 143 | [`by-program/northzone.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/northzone.json) |
| Workup | 140 | [`by-program/workup.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/workup.json) |
| Techstars Austin Accelerator | 138 | [`by-program/techstars-austin-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-austin-accelerator.json) |
| YC Summer 2018 | 131 | [`by-program/yc-summer-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2018.json) |
| Techstars Berlin Accelerator | 129 | [`by-program/techstars-berlin-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-berlin-accelerator.json) |
| Creative Destruction Lab Global | 126 | [`by-program/creative-destruction-lab-global.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-global.json) |
| Khosla Ventures | 126 | [`by-program/khosla-ventures.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/khosla-ventures.json) |
| YC Summer 2017 | 125 | [`by-program/yc-summer-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2017.json) |
| YC Winter 2016 | 122 | [`by-program/yc-winter-2016.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2016.json) |
| Techstars Anywhere Accelerator | 120 | [`by-program/techstars-anywhere-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-anywhere-accelerator.json) |
| Creative Destruction Lab Oxford | 120 | [`by-program/creative-destruction-lab-oxford.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-oxford.json) |
| Techstars Chicago City Accelerator | 116 | [`by-program/techstars-chicago-city-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-chicago-city-accelerator.json) |
| YC Winter 2017 | 116 | [`by-program/yc-winter-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2017.json) |
| Techstars Space Accelerator | 110 | [`by-program/techstars-space-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-space-accelerator.json) |
| YC Winter 2015 | 110 | [`by-program/yc-winter-2015.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2015.json) |
| Lonca (Kuveyt Türk) | 110 | [`by-program/lonca-kuveyt-t-rk.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lonca-kuveyt-t-rk.json) |
| YC Summer 2015 | 105 | [`by-program/yc-summer-2015.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2015.json) |
| Creative Destruction Lab | 104 | [`by-program/creative-destruction-lab.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab.json) |
| Techstars Toronto Accelerator | 102 | [`by-program/techstars-toronto-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-toronto-accelerator.json) |
| YC Summer 2016 | 102 | [`by-program/yc-summer-2016.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2016.json) |
| Founder Institute | 101 | [`by-program/founder-institute.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-institute.json) |
| KWORKS | 97 | [`by-program/kworks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/kworks.json) |
| YC Fall 2024 | 94 | [`by-program/yc-fall-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-fall-2024.json) |
| Techstars Future of Food Powered by Ecolab | 92 | [`by-program/techstars-future-of-food-powered-by-ecolab.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-future-of-food-powered-by-ecolab.json) |
| Techstars Atlanta powered by Cox Enterprises | 86 | [`by-program/techstars-atlanta-powered-by-cox-enterprises.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-atlanta-powered-by-cox-enterprises.json) |
| Alibaba Hong Kong Entrepreneurs Fund | 84 | [`by-program/alibaba-hong-kong-entrepreneurs-fund.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alibaba-hong-kong-entrepreneurs-fund.json) |
| YC Summer 2012 | 83 | [`by-program/yc-summer-2012.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2012.json) |
| Techstars Tel Aviv Accelerator | 80 | [`by-program/techstars-tel-aviv-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-tel-aviv-accelerator.json) |
| a16z speedrun SR007 | 80 | [`by-program/a16z-speedrun-sr007.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/a16z-speedrun-sr007.json) |
| Build in Tulsa Techstars Accelerator | 79 | [`by-program/build-in-tulsa-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/build-in-tulsa-techstars-accelerator.json) |
| PİLOT (Türk Telekom) | 79 | [`by-program/pi-lot-t-rk-telekom.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/pi-lot-t-rk-telekom.json) |
| YC Summer 2014 | 78 | [`by-program/yc-summer-2014.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2014.json) |
| YC Winter 2014 | 74 | [`by-program/yc-winter-2014.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2014.json) |
| London Barclays Accelerator, powered by Techstars | 72 | [`by-program/london-barclays-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/london-barclays-accelerator-powered-by-techstars.json) |
| Techstars Music Accelerator | 71 | [`by-program/techstars-music-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-music-accelerator.json) |
| Sustainability Paris Techstars Accelerator | 69 | [`by-program/sustainability-paris-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sustainability-paris-techstars-accelerator.json) |
| Startup Wise Guys | 69 | [`by-program/startup-wise-guys.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys.json) |
| Creative Destruction Lab Seattle | 68 | [`by-program/creative-destruction-lab-seattle.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-seattle.json) |
| Techstars Alabama EnergyTech Accelerator | 67 | [`by-program/techstars-alabama-energytech-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-alabama-energytech-accelerator.json) |
| Techstars Workforce Development Accelerator | 67 | [`by-program/techstars-workforce-development-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-workforce-development-accelerator.json) |
| Techstars Sports Accelerator Powered by Indy | 67 | [`by-program/techstars-sports-accelerator-powered-by-indy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-sports-accelerator-powered-by-indy.json) |
| Techstars Transformative World Torino | 66 | [`by-program/techstars-transformative-world-torino.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-transformative-world-torino.json) |
| YC Winter 2012 | 66 | [`by-program/yc-winter-2012.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2012.json) |
| Creative Destruction Lab Wisconsin | 65 | [`by-program/creative-destruction-lab-wisconsin.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-wisconsin.json) |
| Sold | 65 | [`by-program/sold.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sold.json) |
| Baobab Network | 62 | [`by-program/baobab-network.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/baobab-network.json) |
| Techstars Detroit powered by J.P. Morgan | 60 | [`by-program/techstars-detroit-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-detroit-powered-by-j-p-morgan.json) |
| Techstars Chicago powered by J.P. Morgan | 60 | [`by-program/techstars-chicago-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-chicago-powered-by-j-p-morgan.json) |
| YC Summer 2011 | 60 | [`by-program/yc-summer-2011.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2011.json) |
| a16z speedrun SR006 | 60 | [`by-program/a16z-speedrun-sr006.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/a16z-speedrun-sr006.json) |
| QNBEYOND | 60 | [`by-program/qnbeyond.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/qnbeyond.json) |
| Techstars Miami powered by J.P. Morgan | 59 | [`by-program/techstars-miami-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-miami-powered-by-j-p-morgan.json) |
| a16z speedrun SR005 | 59 | [`by-program/a16z-speedrun-sr005.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/a16z-speedrun-sr005.json) |
| New York Barclays Accelerator, powered by Techstars | 57 | [`by-program/new-york-barclays-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/new-york-barclays-accelerator-powered-by-techstars.json) |
| ABN AMRO & Techstars Future of Finance Accelerator | 57 | [`by-program/abn-amro-techstars-future-of-finance-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/abn-amro-techstars-future-of-finance-accelerator.json) |
| Techstars Atlanta powered by J.P. Morgan | 56 | [`by-program/techstars-atlanta-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-atlanta-powered-by-j-p-morgan.json) |
| Comcast NBCUniversal LIFT Labs Accelerator Powered by Techstars | 55 | [`by-program/comcast-nbcuniversal-lift-labs-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/comcast-nbcuniversal-lift-labs-accelerator-powered-by-techstars.json) |
| Techstars Detroit Accelerator | 54 | [`by-program/techstars-detroit-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-detroit-accelerator.json) |
| Startmate | 54 | [`by-program/startmate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate.json) |
| Village Global | 54 | [`by-program/village-global.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/village-global.json) |
| Techstars Washington DC powered by J.P. Morgan | 53 | [`by-program/techstars-washington-dc-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-washington-dc-powered-by-j-p-morgan.json) |
| YC Summer 2013 | 52 | [`by-program/yc-summer-2013.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2013.json) |
| Techstars Columbus Powered by The Ohio State University | 50 | [`by-program/techstars-columbus-powered-by-the-ohio-state-university.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-columbus-powered-by-the-ohio-state-university.json) |
| Techstars Los Angeles powered by J.P. Morgan | 49 | [`by-program/techstars-los-angeles-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-los-angeles-powered-by-j-p-morgan.json) |
| Techstars New York City powered by J.P. Morgan | 49 | [`by-program/techstars-new-york-city-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-new-york-city-powered-by-j-p-morgan.json) |
| Creative Destruction Lab Paris | 49 | [`by-program/creative-destruction-lab-paris.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-paris.json) |
| Techstars Oakland powered by J.P. Morgan | 48 | [`by-program/techstars-oakland-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-oakland-powered-by-j-p-morgan.json) |
| YC Winter 2013 | 47 | [`by-program/yc-winter-2013.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2013.json) |
| YC Winter 2011 | 45 | [`by-program/yc-winter-2011.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2011.json) |
| Techstars Cloud | 44 | [`by-program/techstars-cloud.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-cloud.json) |
| Techstars Impact powered by Cox Enterprises | 44 | [`by-program/techstars-impact-powered-by-cox-enterprises.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-impact-powered-by-cox-enterprises.json) |
| Endeavor ScaleUp | 44 | [`by-program/endeavor-scaleup.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/endeavor-scaleup.json) |
| Equinor & Techstars Energy Accelerator | 43 | [`by-program/equinor-techstars-energy-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/equinor-techstars-energy-accelerator.json) |
| YC Winter 2027 | 43 | [`by-program/yc-winter-2027.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2027.json) |
| Distro 1 | 43 | [`by-program/distro-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/distro-1.json) |
| a16z speedrun SR004 | 42 | [`by-program/a16z-speedrun-sr004.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/a16z-speedrun-sr004.json) |
| Techstars Montréal AI Accelerator | 41 | [`by-program/techstars-montr-al-ai-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-montr-al-ai-accelerator.json) |
| METRO Accelerator for Hospitality powered by Techstars | 41 | [`by-program/metro-accelerator-for-hospitality-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/metro-accelerator-for-hospitality-powered-by-techstars.json) |
| Sabancı ARF | 41 | [`by-program/sabanc-arf.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sabanc-arf.json) |
| Techstars Kansas City Accelerator | 40 | [`by-program/techstars-kansas-city-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-kansas-city-accelerator.json) |
| SparkLabs | 40 | [`by-program/sparklabs.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs.json) |
| STANLEY+Techstars Accelerator | 39 | [`by-program/stanley-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/stanley-techstars-accelerator.json) |
| parallel18 Xpand | 39 | [`by-program/parallel18-xpand.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/parallel18-xpand.json) |
| Barclays Accelerator, Powered by Techstars - Tel Aviv | 38 | [`by-program/barclays-accelerator-powered-by-techstars-tel-aviv.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/barclays-accelerator-powered-by-techstars-tel-aviv.json) |
| Techstars Tokyo Accelerator | 37 | [`by-program/techstars-tokyo-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-tokyo-accelerator.json) |
| Techstars Healthcare, in partnership with Cedars-Sinai | 36 | [`by-program/techstars-healthcare-in-partnership-with-cedars-sinai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-healthcare-in-partnership-with-cedars-sinai.json) |
| Techstars Tech Central Sydney powered by NSW Government | 36 | [`by-program/techstars-tech-central-sydney-powered-by-nsw-government.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-tech-central-sydney-powered-by-nsw-government.json) |
| YC Summer 2010 | 36 | [`by-program/yc-summer-2010.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2010.json) |
| Techstars AI Health Baltimore | 32 | [`by-program/techstars-ai-health-baltimore.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-ai-health-baltimore.json) |
| a16z speedrun SR003 | 32 | [`by-program/a16z-speedrun-sr003.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/a16z-speedrun-sr003.json) |
| parallel18 BioLeap | 32 | [`by-program/parallel18-bioleap.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/parallel18-bioleap.json) |
| ZhenFund | 32 | [`by-program/zhenfund.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/zhenfund.json) |
| Techstars Paris Accelerator | 31 | [`by-program/techstars-paris-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-paris-accelerator.json) |
| Techstars Physical Health Fort Worth | 31 | [`by-program/techstars-physical-health-fort-worth.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-physical-health-fort-worth.json) |
| Techstars Web3 Accelerator | 31 | [`by-program/techstars-web3-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-web3-accelerator.json) |
| Techstars Iowa Accelerator | 30 | [`by-program/techstars-iowa-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-iowa-accelerator.json) |
| Air Force Accelerator Powered by Techstars | 30 | [`by-program/air-force-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/air-force-accelerator-powered-by-techstars.json) |
| Techstars Future of Longevity Accelerator | 30 | [`by-program/techstars-future-of-longevity-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-future-of-longevity-accelerator.json) |
| UnitedHealthcare Accelerator Powered by Techstars | 30 | [`by-program/unitedhealthcare-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/unitedhealthcare-accelerator-powered-by-techstars.json) |
| Techstars Sustainability in Partnership with The Nature Conservancy | 30 | [`by-program/techstars-sustainability-in-partnership-with-the-nature-conservancy.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-sustainability-in-partnership-with-the-nature-conservancy.json) |
| The Minnesota Twins Accelerator by Techstars | 30 | [`by-program/the-minnesota-twins-accelerator-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/the-minnesota-twins-accelerator-by-techstars.json) |
| Techstars San Diego powered by San Diego State University | 30 | [`by-program/techstars-san-diego-powered-by-san-diego-state-university.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-san-diego-powered-by-san-diego-state-university.json) |
| Iterative Summer 2020 | 30 | [`by-program/iterative-summer-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-summer-2020.json) |
| MetLife Digital Accelerator powered by Techstars | 29 | [`by-program/metlife-digital-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/metlife-digital-accelerator-powered-by-techstars.json) |
| Techstars & Western Union Accelerator | 29 | [`by-program/techstars-western-union-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-western-union-accelerator.json) |
| Sprint Accelerator, powered by Techstars | 29 | [`by-program/sprint-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sprint-accelerator-powered-by-techstars.json) |
| Techstars Bangalore Accelerator | 29 | [`by-program/techstars-bangalore-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-bangalore-accelerator.json) |
| Alchemist Class 41 | 29 | [`by-program/alchemist-class-41.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-41.json) |
| Founders Factory | 29 | [`by-program/founders-factory.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founders-factory.json) |
| Techstars Retail Accelerator, in partnership with Target | 28 | [`by-program/techstars-retail-accelerator-in-partnership-with-target.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-retail-accelerator-in-partnership-with-target.json) |
| Techstars Starburst Space Accelerator | 28 | [`by-program/techstars-starburst-space-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-starburst-space-accelerator.json) |
| Techstars Economic Mobility Powered by Samvid Ventures | 28 | [`by-program/techstars-economic-mobility-powered-by-samvid-ventures.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-economic-mobility-powered-by-samvid-ventures.json) |
| Techstars Industries of the Future Accelerator | 28 | [`by-program/techstars-industries-of-the-future-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-industries-of-the-future-accelerator.json) |
| GA 18 | 28 | [`by-program/ga-18.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-18.json) |
| Creative Destruction Lab Estonia | 28 | [`by-program/creative-destruction-lab-estonia.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-estonia.json) |
| Boost The Future (Akbank) | 28 | [`by-program/boost-the-future-akbank.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/boost-the-future-akbank.json) |
| HUBrica | 28 | [`by-program/hubrica.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hubrica.json) |
| Garanti BBVA Partners | 28 | [`by-program/garanti-bbva-partners.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/garanti-bbva-partners.json) |
| Alexa Accelerator, Powered by Techstars | 27 | [`by-program/alexa-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alexa-accelerator-powered-by-techstars.json) |
| The Heritage Group Accelerator powered by Techstars | 27 | [`by-program/the-heritage-group-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/the-heritage-group-accelerator-powered-by-techstars.json) |
| Techstars Equitech Accelerator | 27 | [`by-program/techstars-equitech-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-equitech-accelerator.json) |
| YC Winter 2010 | 27 | [`by-program/yc-winter-2010.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2010.json) |
| GA 16 | 27 | [`by-program/ga-16.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-16.json) |
| GA 17 | 27 | [`by-program/ga-17.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-17.json) |
| Creative Destruction Lab Melbourne | 27 | [`by-program/creative-destruction-lab-melbourne.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-melbourne.json) |
| YC Summer 2009 | 26 | [`by-program/yc-summer-2009.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2009.json) |
| GA 15 | 26 | [`by-program/ga-15.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-15.json) |
| GA 25 | 26 | [`by-program/ga-25.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-25.json) |
| GA 20 | 26 | [`by-program/ga-20.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-20.json) |
| Creative Destruction Lab Berlin | 26 | [`by-program/creative-destruction-lab-berlin.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-berlin.json) |
| Creative Destruction Lab Atlanta | 26 | [`by-program/creative-destruction-lab-atlanta.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-atlanta.json) |
| TEKNOFEST Girişim | 26 | [`by-program/teknofest-giri-im.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/teknofest-giri-im.json) |
| Eastern Pacific Accelerator Powered by Techstars | 25 | [`by-program/eastern-pacific-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eastern-pacific-accelerator-powered-by-techstars.json) |
| GA 27 | 25 | [`by-program/ga-27.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-27.json) |
| a16z speedrun SR001 | 25 | [`by-program/a16z-speedrun-sr001.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/a16z-speedrun-sr001.json) |
| a16z speedrun SR002 | 25 | [`by-program/a16z-speedrun-sr002.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/a16z-speedrun-sr002.json) |
| Yapı Kredi FRWRD | 25 | [`by-program/yap-kredi-frwrd.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yap-kredi-frwrd.json) |
| Techstars Healthcare sponsored by Cedars-Sinai, Point32Health, UCI Health, and UnitedHealthcare | 24 | [`by-program/techstars-healthcare-sponsored-by-cedars-sinai-point32health-uci-health-and-unitedhealthcare.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-healthcare-sponsored-by-cedars-sinai-point32health-uci-health-and-unitedhealthcare.json) |
| ARM Labs Lagos Techstars Accelerator | 24 | [`by-program/arm-labs-lagos-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/arm-labs-lagos-techstars-accelerator.json) |
| HAX Seed 2024 | 24 | [`by-program/hax-seed-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-seed-2024.json) |
| AlchemistX & Silicon Valley Residency 2025 | 24 | [`by-program/alchemistx-silicon-valley-residency-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemistx-silicon-valley-residency-2025.json) |
| Techstars Payments Powered by Stellar and MoneyGram | 23 | [`by-program/techstars-payments-powered-by-stellar-and-moneygram.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-payments-powered-by-stellar-and-moneygram.json) |
| GA 19 | 23 | [`by-program/ga-19.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-19.json) |
| HAX Seed 2023 | 23 | [`by-program/hax-seed-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-seed-2023.json) |
| 212 Growth Fund | 23 | [`by-program/212-growth-fund.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/212-growth-fund.json) |
| Techstars IoT Accelerator | 22 | [`by-program/techstars-iot-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-iot-accelerator.json) |
| The Riyadh Techstars Accelerator | 22 | [`by-program/the-riyadh-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/the-riyadh-techstars-accelerator.json) |
| Stockholm Techstars Accelerator | 22 | [`by-program/stockholm-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/stockholm-techstars-accelerator.json) |
| YC Summer 2008 | 22 | [`by-program/yc-summer-2008.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2008.json) |
| Iterative Winter 2024 | 22 | [`by-program/iterative-winter-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-winter-2024.json) |
| Started by people of other startups | 22 | [`by-program/started-by-people-of-other-startups.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/started-by-people-of-other-startups.json) |
| R/GA Accelerator, powered by Techstars | 21 | [`by-program/r-ga-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/r-ga-accelerator-powered-by-techstars.json) |
| Kaplan EdTech Accelerator, powered by Techstars | 21 | [`by-program/kaplan-edtech-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/kaplan-edtech-accelerator-powered-by-techstars.json) |
| Barclays Accelerator, Powered by Techstars - Cape Town | 21 | [`by-program/barclays-accelerator-powered-by-techstars-cape-town.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/barclays-accelerator-powered-by-techstars-cape-town.json) |
| Techstars San Francisco | 21 | [`by-program/techstars-san-francisco.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-san-francisco.json) |
| Techstars New Orleans Powered by J.P. Morgan | 21 | [`by-program/techstars-new-orleans-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-new-orleans-powered-by-j-p-morgan.json) |
| YC Winter 2008 | 21 | [`by-program/yc-winter-2008.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2008.json) |
| Orbit Startups 2022 | 21 | [`by-program/orbit-startups-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-2022.json) |
| Iterative Winter 2025 | 21 | [`by-program/iterative-winter-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-winter-2025.json) |
| Surge 11 | 21 | [`by-program/surge-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-11.json) |
| KWORKS Connect | 21 | [`by-program/kworks-connect.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/kworks-connect.json) |
| Turkish Airlines Terminal | 21 | [`by-program/turkish-airlines-terminal.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/turkish-airlines-terminal.json) |
| Techstars Lisbon in Partnership with Semapa Next | 20 | [`by-program/techstars-lisbon-in-partnership-with-semapa-next.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-lisbon-in-partnership-with-semapa-next.json) |
| The Roux Institute Techstars Accelerator | 20 | [`by-program/the-roux-institute-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/the-roux-institute-techstars-accelerator.json) |
| Techstars Hub71 Accelerator | 20 | [`by-program/techstars-hub71-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-hub71-accelerator.json) |
| SAP.iO Foundry, Powered by Techstars Accelerator | 20 | [`by-program/sap-io-foundry-powered-by-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sap-io-foundry-powered-by-techstars-accelerator.json) |
| Techstars SportsTech Melbourne Accelerator | 20 | [`by-program/techstars-sportstech-melbourne-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-sportstech-melbourne-accelerator.json) |
| The Arcadis City of 2030 Accelerator Powered by Techstars | 20 | [`by-program/the-arcadis-city-of-2030-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/the-arcadis-city-of-2030-accelerator-powered-by-techstars.json) |
| BSH Future Home Accelerator Powered by Techstars | 20 | [`by-program/bsh-future-home-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/bsh-future-home-accelerator-powered-by-techstars.json) |
| Alchemist Class 34 | 20 | [`by-program/alchemist-class-34.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-34.json) |
| Alchemist Class 39 | 20 | [`by-program/alchemist-class-39.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-39.json) |
| HAX 2022 | 20 | [`by-program/hax-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-2022.json) |
| Colliers Proptech Accelerator Powered by Techstars | 19 | [`by-program/colliers-proptech-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/colliers-proptech-accelerator-powered-by-techstars.json) |
| Microsoft Accelerator for Windows Azure, powered by Techstars | 19 | [`by-program/microsoft-accelerator-for-windows-azure-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/microsoft-accelerator-for-windows-azure-powered-by-techstars.json) |
| Techstars Dubai Accelerator in Partnership with GINCO | 19 | [`by-program/techstars-dubai-accelerator-in-partnership-with-ginco.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-dubai-accelerator-in-partnership-with-ginco.json) |
| Techstars Impact Accelerator | 19 | [`by-program/techstars-impact-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-impact-accelerator.json) |
| Techstars Healthcare Accelerator powered by Permanente Medicine Mid-Atlantic States | 19 | [`by-program/techstars-healthcare-accelerator-powered-by-permanente-medicine-mid-atlantic-states.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-healthcare-accelerator-powered-by-permanente-medicine-mid-atlantic-states.json) |
| YC Summer 2007 | 19 | [`by-program/yc-summer-2007.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2007.json) |
| GA 26 | 19 | [`by-program/ga-26.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-26.json) |
| Alchemist Class 37 | 19 | [`by-program/alchemist-class-37.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-37.json) |
| Alchemist Class 22 | 19 | [`by-program/alchemist-class-22.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-22.json) |
| Portfolio: Sean O'Sullivan | 19 | [`by-program/portfolio-sean-o-sullivan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/portfolio-sean-o-sullivan.json) |
| Startmate Summer 2026 | 19 | [`by-program/startmate-summer-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-summer-2026.json) |
| Startmate Winter 2021 | 19 | [`by-program/startmate-winter-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-winter-2021.json) |
| Iterative Summer 2023 | 19 | [`by-program/iterative-summer-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-summer-2023.json) |
| Iterative Summer 2022 | 19 | [`by-program/iterative-summer-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-summer-2022.json) |
| Disney Accelerator, powered by Techstars | 18 | [`by-program/disney-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/disney-accelerator-powered-by-techstars.json) |
| METRO Retail Accelerator powered by Techstars | 18 | [`by-program/metro-retail-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/metro-retail-accelerator-powered-by-techstars.json) |
| Alchemist Class 23 | 18 | [`by-program/alchemist-class-23.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-23.json) |
| Startmate Summer 2021 | 18 | [`by-program/startmate-summer-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-summer-2021.json) |
| GA 22 | 17 | [`by-program/ga-22.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-22.json) |
| Alchemist Class 30 | 17 | [`by-program/alchemist-class-30.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-30.json) |
| Alchemist Class 32 | 17 | [`by-program/alchemist-class-32.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-32.json) |
| Alchemist Class 36 | 17 | [`by-program/alchemist-class-36.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-36.json) |
| Alchemist Class 26 | 17 | [`by-program/alchemist-class-26.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-26.json) |
| HAX Seed 2025 | 17 | [`by-program/hax-seed-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-seed-2025.json) |
| HAX 2020 | 17 | [`by-program/hax-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-2020.json) |
| Iterative Winter 2023 | 17 | [`by-program/iterative-winter-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-winter-2023.json) |
| YC Winter 2009 | 16 | [`by-program/yc-winter-2009.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2009.json) |
| GA 21 | 16 | [`by-program/ga-21.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-21.json) |
| Alchemist Class 20 | 16 | [`by-program/alchemist-class-20.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-20.json) |
| Alchemist Class 25 | 16 | [`by-program/alchemist-class-25.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-25.json) |
| Portfolio: Bill Liao | 16 | [`by-program/portfolio-bill-liao.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/portfolio-bill-liao.json) |
| ERA Summer 2026 | 16 | [`by-program/era-summer-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2026.json) |
| ERA Winter 2024 | 16 | [`by-program/era-winter-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2024.json) |
| Startmate Summer 2025 | 16 | [`by-program/startmate-summer-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-summer-2025.json) |
| Startmate Winter 2026 | 16 | [`by-program/startmate-winter-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-winter-2026.json) |
| Startmate Summer 2022 | 16 | [`by-program/startmate-summer-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-summer-2022.json) |
| Silkway Accelerator Batch 4 | 16 | [`by-program/silkway-accelerator-batch-4.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/silkway-accelerator-batch-4.json) |
| AlchemistX & Silicon Valley Residency 2026 | 16 | [`by-program/alchemistx-silicon-valley-residency-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemistx-silicon-valley-residency-2026.json) |
| Workup Gaming | 16 | [`by-program/workup-gaming.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/workup-gaming.json) |
| in4startups | 16 | [`by-program/in4startups.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/in4startups.json) |
| Başakşehir Living Lab | 16 | [`by-program/ba-ak-ehir-living-lab.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ba-ak-ehir-living-lab.json) |
| Mena 1 | 15 | [`by-program/mena-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-1.json) |
| GA 9 | 15 | [`by-program/ga-9.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-9.json) |
| GA 3 | 15 | [`by-program/ga-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-3.json) |
| Alchemist Class 19 | 15 | [`by-program/alchemist-class-19.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-19.json) |
| Alchemist Class 27 | 15 | [`by-program/alchemist-class-27.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-27.json) |
| Alchemist Class 31 | 15 | [`by-program/alchemist-class-31.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-31.json) |
| HAX 2021 | 15 | [`by-program/hax-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-2021.json) |
| HAX 2019 | 15 | [`by-program/hax-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-2019.json) |
| SparkLabs Batch 18 | 15 | [`by-program/sparklabs-batch-18.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-18.json) |
| ERA Summer 2024 | 15 | [`by-program/era-summer-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2024.json) |
| ERA Summer 2022 | 15 | [`by-program/era-summer-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2022.json) |
| ERA Winter 2022 | 15 | [`by-program/era-winter-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2022.json) |
| ERA Winter 2023 | 15 | [`by-program/era-winter-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2023.json) |
| ERA Winter 2025 | 15 | [`by-program/era-winter-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2025.json) |
| Iterative Summer 2024 | 15 | [`by-program/iterative-summer-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-summer-2024.json) |
| Silkway Accelerator Batch 5 | 15 | [`by-program/silkway-accelerator-batch-5.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/silkway-accelerator-batch-5.json) |
| Silkway Accelerator Batch 6 | 15 | [`by-program/silkway-accelerator-batch-6.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/silkway-accelerator-batch-6.json) |
| Platanus 2023-1 | 15 | [`by-program/platanus-2023-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2023-1.json) |
| Start-Up Chile | 15 | [`by-program/start-up-chile.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/start-up-chile.json) |
| Arya Women | 15 | [`by-program/arya-women.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/arya-women.json) |
| Simya VC | 15 | [`by-program/simya-vc.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/simya-vc.json) |
| USC and Techstars Accelerator | 14 | [`by-program/usc-and-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/usc-and-techstars-accelerator.json) |
| YC Winter 2007 | 14 | [`by-program/yc-winter-2007.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2007.json) |
| GA 14 | 14 | [`by-program/ga-14.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-14.json) |
| GA 1 | 14 | [`by-program/ga-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-1.json) |
| GA 10 | 14 | [`by-program/ga-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-10.json) |
| Alchemist Class 14 | 14 | [`by-program/alchemist-class-14.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-14.json) |
| Alchemist Class 28 | 14 | [`by-program/alchemist-class-28.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-28.json) |
| Alchemist Class 17 | 14 | [`by-program/alchemist-class-17.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-17.json) |
| Alchemist Class 21 | 14 | [`by-program/alchemist-class-21.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-21.json) |
| Alchemist Class 16 | 14 | [`by-program/alchemist-class-16.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-16.json) |
| Portfolio: Cyril Ebersweiler | 14 | [`by-program/portfolio-cyril-ebersweiler.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/portfolio-cyril-ebersweiler.json) |
| ERA Winter 2026 | 14 | [`by-program/era-winter-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2026.json) |
| ERA Summer 2018 | 14 | [`by-program/era-summer-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2018.json) |
| ERA Summer 2021 | 14 | [`by-program/era-summer-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2021.json) |
| ERA Summer 2025 | 14 | [`by-program/era-summer-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2025.json) |
| ERA Summer 2023 | 14 | [`by-program/era-summer-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2023.json) |
| ERA Summer 2019 | 14 | [`by-program/era-summer-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2019.json) |
| Surge 04 | 14 | [`by-program/surge-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-04.json) |
| Surge 05 | 14 | [`by-program/surge-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-05.json) |
| Surge 10 | 14 | [`by-program/surge-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-10.json) |
| Platanus 2022-1 | 14 | [`by-program/platanus-2022-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2022-1.json) |
| Mena 4 | 13 | [`by-program/mena-4.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-4.json) |
| GA 7 | 13 | [`by-program/ga-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-7.json) |
| Misk 1 | 13 | [`by-program/misk-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/misk-1.json) |
| GA 13 | 13 | [`by-program/ga-13.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-13.json) |
| GA 5 | 13 | [`by-program/ga-5.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-5.json) |
| Alchemist Class 15 | 13 | [`by-program/alchemist-class-15.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-15.json) |
| Alchemist Class 33 | 13 | [`by-program/alchemist-class-33.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-33.json) |
| Alchemist Class 35 | 13 | [`by-program/alchemist-class-35.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-35.json) |
| IndieBio SF 13 | 13 | [`by-program/indiebio-sf-13.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-sf-13.json) |
| ERA Winter 2019 | 13 | [`by-program/era-winter-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2019.json) |
| ERA Winter 2020 | 13 | [`by-program/era-winter-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2020.json) |
| Startmate Winter 2025 | 13 | [`by-program/startmate-winter-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-winter-2025.json) |
| Startmate Winter 2023 | 13 | [`by-program/startmate-winter-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-winter-2023.json) |
| Startmate Summer 2023 | 13 | [`by-program/startmate-summer-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-summer-2023.json) |
| Startmate Melbourne 2018 | 13 | [`by-program/startmate-melbourne-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-melbourne-2018.json) |
| Iterative Winter 2022 | 13 | [`by-program/iterative-winter-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-winter-2022.json) |
| Surge 06 | 13 | [`by-program/surge-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-06.json) |
| Workup4Future | 13 | [`by-program/workup4future.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/workup4future.json) |
| Visa Innovation Program | 13 | [`by-program/visa-innovation-program.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/visa-innovation-program.json) |
| Techstars London Powered by Polygon | 12 | [`by-program/techstars-london-powered-by-polygon.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-london-powered-by-polygon.json) |
| Techstars Crypto Boston Powered by Algorand | 12 | [`by-program/techstars-crypto-boston-powered-by-algorand.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-crypto-boston-powered-by-algorand.json) |
| GA 2 | 12 | [`by-program/ga-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-2.json) |
| MENA 7 | 12 | [`by-program/mena-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-7.json) |
| MENA 5 | 12 | [`by-program/mena-5.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-5.json) |
| GA 8 | 12 | [`by-program/ga-8.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-8.json) |
| GA 6 | 12 | [`by-program/ga-6.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-6.json) |
| Alchemist Class 40 | 12 | [`by-program/alchemist-class-40.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-40.json) |
| HAX Seed 2026 | 12 | [`by-program/hax-seed-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-seed-2026.json) |
| IBSF 25H2 2025 | 12 | [`by-program/ibsf-25h2-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ibsf-25h2-2025.json) |
| HAX 2018 | 12 | [`by-program/hax-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-2018.json) |
| Orbit Startups - MOX 12 | 12 | [`by-program/orbit-startups-mox-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-12.json) |
| Orbit Startups - Chinaccelerator 17 | 12 | [`by-program/orbit-startups-chinaccelerator-17.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-17.json) |
| IndieBio SF 12 | 12 | [`by-program/indiebio-sf-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-sf-12.json) |
| IndieBio SF 11 | 12 | [`by-program/indiebio-sf-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-sf-11.json) |
| SparkLabs Batch 13 | 12 | [`by-program/sparklabs-batch-13.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-13.json) |
| ERA Winter 2021 | 12 | [`by-program/era-winter-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2021.json) |
| Startmate Winter 2022 | 12 | [`by-program/startmate-winter-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-winter-2022.json) |
| Startmate Melbourne 2017 | 12 | [`by-program/startmate-melbourne-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-melbourne-2017.json) |
| Surge 07 | 12 | [`by-program/surge-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-07.json) |
| Platanus 2024-2 | 12 | [`by-program/platanus-2024-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2024-2.json) |
| MiraclePlus | 12 | [`by-program/miracleplus.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/miracleplus.json) |
| StartGate Level Up | 12 | [`by-program/startgate-level-up.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startgate-level-up.json) |
| Filecoin Techstars Accelerator | 11 | [`by-program/filecoin-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/filecoin-techstars-accelerator.json) |
| Techstars Future of Ecommerce powered by eBay | 11 | [`by-program/techstars-future-of-ecommerce-powered-by-ebay.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-future-of-ecommerce-powered-by-ebay.json) |
| Techstars Allied Space Accelerator | 11 | [`by-program/techstars-allied-space-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-allied-space-accelerator.json) |
| Techstars and Audi Mobility Accelerator | 11 | [`by-program/techstars-and-audi-mobility-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-and-audi-mobility-accelerator.json) |
| GA 12 | 11 | [`by-program/ga-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-12.json) |
| Lucha 7 | 11 | [`by-program/lucha-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-7.json) |
| GA 24 | 11 | [`by-program/ga-24.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-24.json) |
| Alchemist Class 18 | 11 | [`by-program/alchemist-class-18.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-18.json) |
| Alchemist Class 24 | 11 | [`by-program/alchemist-class-24.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-24.json) |
| IndieBio SF 15 | 11 | [`by-program/indiebio-sf-15.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-sf-15.json) |
| IndieBio SF 10 | 11 | [`by-program/indiebio-sf-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-sf-10.json) |
| IndieBio SF 14 | 11 | [`by-program/indiebio-sf-14.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-sf-14.json) |
| SparkLabs Batch 16 | 11 | [`by-program/sparklabs-batch-16.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-16.json) |
| ERA Winter 2017 | 11 | [`by-program/era-winter-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2017.json) |
| ERA Summer 2020 | 11 | [`by-program/era-summer-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2020.json) |
| ERA Summer 2017 | 11 | [`by-program/era-summer-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2017.json) |
| ERA Winter 2018 | 11 | [`by-program/era-winter-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2018.json) |
| ERA Winter 2016 | 11 | [`by-program/era-winter-2016.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2016.json) |
| Startmate Winter 2024 | 11 | [`by-program/startmate-winter-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-winter-2024.json) |
| Startmate Sydney 2020 | 11 | [`by-program/startmate-sydney-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-sydney-2020.json) |
| Startmate Melbourne 2020 | 11 | [`by-program/startmate-melbourne-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-melbourne-2020.json) |
| Surge 02 | 11 | [`by-program/surge-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-02.json) |
| Surge 12 | 11 | [`by-program/surge-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-12.json) |
| Surge 03 | 11 | [`by-program/surge-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-03.json) |
| Platanus 2023-2 | 11 | [`by-program/platanus-2023-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2023-2.json) |
| Innogate | 11 | [`by-program/innogate.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/innogate.json) |
| FİNTEXT | 11 | [`by-program/fi-ntext.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/fi-ntext.json) |
| StartersHub | 11 | [`by-program/startershub.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startershub.json) |
| Rakuten Accelerator, Powered by Techstars | 10 | [`by-program/rakuten-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/rakuten-accelerator-powered-by-techstars.json) |
| Alchemist Blockchain Techstars Accelerator | 10 | [`by-program/alchemist-blockchain-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-blockchain-techstars-accelerator.json) |
| Microsoft Accelerator for Kinect, powered by Techstars | 10 | [`by-program/microsoft-accelerator-for-kinect-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/microsoft-accelerator-for-kinect-powered-by-techstars.json) |
| Techstars Adelaide | 10 | [`by-program/techstars-adelaide.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-adelaide.json) |
| Northwestern Medicine & Techstars Healthcare Accelerator | 10 | [`by-program/northwestern-medicine-techstars-healthcare-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/northwestern-medicine-techstars-healthcare-accelerator.json) |
| YC Summer 2006 | 10 | [`by-program/yc-summer-2006.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2006.json) |
| Misk 3 | 10 | [`by-program/misk-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/misk-3.json) |
| Mena 2 | 10 | [`by-program/mena-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-2.json) |
| Dojo II | 10 | [`by-program/dojo-ii.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dojo-ii.json) |
| Georgia 4 | 10 | [`by-program/georgia-4.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/georgia-4.json) |
| MENA 9 | 10 | [`by-program/mena-9.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-9.json) |
| Alchemist Class 38 | 10 | [`by-program/alchemist-class-38.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-38.json) |
| Alchemist Class 29 | 10 | [`by-program/alchemist-class-29.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-29.json) |
| IndieBio NY 03 | 10 | [`by-program/indiebio-ny-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-03.json) |
| IndieBio 09 | 10 | [`by-program/indiebio-09.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-09.json) |
| Orbit Startups - MOX 08 | 10 | [`by-program/orbit-startups-mox-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-08.json) |
| HAX 11 | 10 | [`by-program/hax-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-11.json) |
| IndieBio 03 | 10 | [`by-program/indiebio-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-03.json) |
| ERA Winter 2013 | 10 | [`by-program/era-winter-2013.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2013.json) |
| ERA Summer 2013 | 10 | [`by-program/era-summer-2013.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2013.json) |
| ERA Summer 2014 | 10 | [`by-program/era-summer-2014.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2014.json) |
| ERA Winter 2015 | 10 | [`by-program/era-winter-2015.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2015.json) |
| ERA Winter 2012 | 10 | [`by-program/era-winter-2012.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2012.json) |
| ERA Summer 2011 | 10 | [`by-program/era-summer-2011.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2011.json) |
| ERA Summer 2012 | 10 | [`by-program/era-summer-2012.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2012.json) |
| ERA Summer 2016 | 10 | [`by-program/era-summer-2016.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2016.json) |
| ERA Winter 2014 | 10 | [`by-program/era-winter-2014.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-winter-2014.json) |
| ERA Summer 2015 | 10 | [`by-program/era-summer-2015.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/era-summer-2015.json) |
| Startmate Summer 2024 | 10 | [`by-program/startmate-summer-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-summer-2024.json) |
| Startmate Melbourne 2019 | 10 | [`by-program/startmate-melbourne-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-melbourne-2019.json) |
| Startmate Sydney 2018 | 10 | [`by-program/startmate-sydney-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-sydney-2018.json) |
| Startup Wise Guys SaaS Vilnius 2021 | 10 | [`by-program/startup-wise-guys-saas-vilnius-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-vilnius-2021.json) |
| Startup Wise Guys SaaS Bilbao 2022-2023 | 10 | [`by-program/startup-wise-guys-saas-bilbao-2022-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-bilbao-2022-2023.json) |
| Startup Wise Guys SaaS Bilbao 2 2023 | 10 | [`by-program/startup-wise-guys-saas-bilbao-2-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-bilbao-2-2023.json) |
| Iterative Summer 2021 | 10 | [`by-program/iterative-summer-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-summer-2021.json) |
| Surge 08 | 10 | [`by-program/surge-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-08.json) |
| Silkway Accelerator Batch 1 | 10 | [`by-program/silkway-accelerator-batch-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/silkway-accelerator-batch-1.json) |
| Silkway Accelerator Batch 2 | 10 | [`by-program/silkway-accelerator-batch-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/silkway-accelerator-batch-2.json) |
| AlchemistX & Silicon Valley Residency 2024 | 10 | [`by-program/alchemistx-silicon-valley-residency-2024.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemistx-silicon-valley-residency-2024.json) |
| Bayer G4A Turkey | 10 | [`by-program/bayer-g4a-turkey.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/bayer-g4a-turkey.json) |
| Enerjisa İVME | 10 | [`by-program/enerjisa-i-vme.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/enerjisa-i-vme.json) |
| Eksim Pulse | 10 | [`by-program/eksim-pulse.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eksim-pulse.json) |
| Game Factory Booster | 10 | [`by-program/game-factory-booster.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/game-factory-booster.json) |
| 212 NexT | 10 | [`by-program/212-next.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/212-next.json) |
| Qualcomm Robotics Accelerator, powered by Techstars | 9 | [`by-program/qualcomm-robotics-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/qualcomm-robotics-accelerator-powered-by-techstars.json) |
| Techstars Connection | 9 | [`by-program/techstars-connection.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-connection.json) |
| Virgin Media Accelerator powered by Techstars | 9 | [`by-program/virgin-media-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/virgin-media-accelerator-powered-by-techstars.json) |
| Techstars Boulder | 9 | [`by-program/techstars-boulder.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-boulder.json) |
| Launchpool Web3 Techstars Accelerator | 9 | [`by-program/launchpool-web3-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/launchpool-web3-techstars-accelerator.json) |
| GA 23 | 9 | [`by-program/ga-23.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-23.json) |
| GA 11 | 9 | [`by-program/ga-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-11.json) |
| MENA 6 | 9 | [`by-program/mena-6.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-6.json) |
| GA 28 | 9 | [`by-program/ga-28.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-28.json) |
| Misk 2 | 9 | [`by-program/misk-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/misk-2.json) |
| Alchemist Class 8 | 9 | [`by-program/alchemist-class-8.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-8.json) |
| Alchemist Class 10 | 9 | [`by-program/alchemist-class-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-10.json) |
| IndieBio NY 2025 H2 | 9 | [`by-program/indiebio-ny-2025-h2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-2025-h2.json) |
| IndieBio NY 09 | 9 | [`by-program/indiebio-ny-09.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-09.json) |
| Orbit Startups - Chinaccelerator 21 | 9 | [`by-program/orbit-startups-chinaccelerator-21.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-21.json) |
| Orbit Startups - Chinaccelerator 10 | 9 | [`by-program/orbit-startups-chinaccelerator-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-10.json) |
| IndieBio 04 | 9 | [`by-program/indiebio-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-04.json) |
| IndieBio 06 | 9 | [`by-program/indiebio-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-06.json) |
| HAX 09 | 9 | [`by-program/hax-09.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-09.json) |
| SparkLabs Batch 17 | 9 | [`by-program/sparklabs-batch-17.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-17.json) |
| SparkLabs Batch 20 | 9 | [`by-program/sparklabs-batch-20.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-20.json) |
| Startmate Sydney 2019 | 9 | [`by-program/startmate-sydney-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-sydney-2019.json) |
| Startup Wise Guys SaaS Milan 2021 | 9 | [`by-program/startup-wise-guys-saas-milan-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-milan-2021.json) |
| Startup Wise Guys SaaS Milan 2023 | 9 | [`by-program/startup-wise-guys-saas-milan-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-milan-2023.json) |
| Surge 01 | 9 | [`by-program/surge-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-01.json) |
| Surge 09 | 9 | [`by-program/surge-09.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/surge-09.json) |
| Platanus 2024-1 | 9 | [`by-program/platanus-2024-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2024-1.json) |
| Platanus 2022-2 | 9 | [`by-program/platanus-2022-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2022-2.json) |
| Growth Circuit | 9 | [`by-program/growth-circuit.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/growth-circuit.json) |
| Nike+ Accelerator, powered by Techstars | 8 | [`by-program/nike-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/nike-accelerator-powered-by-techstars.json) |
| YC Summer 2005 | 8 | [`by-program/yc-summer-2005.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2005.json) |
| GA 34 | 8 | [`by-program/ga-34.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-34.json) |
| GA 4 | 8 | [`by-program/ga-4.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-4.json) |
| GA 33 | 8 | [`by-program/ga-33.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-33.json) |
| GA 29 | 8 | [`by-program/ga-29.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-29.json) |
| MENA 8 | 8 | [`by-program/mena-8.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-8.json) |
| MENA 10 | 8 | [`by-program/mena-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-10.json) |
| Alchemist Class 12 | 8 | [`by-program/alchemist-class-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-12.json) |
| Alchemist Class 13 | 8 | [`by-program/alchemist-class-13.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-13.json) |
| IndieBio SF 16 | 8 | [`by-program/indiebio-sf-16.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-sf-16.json) |
| IndieBio NY 07 | 8 | [`by-program/indiebio-ny-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-07.json) |
| Orbit Startups - Chinaccelerator 16 | 8 | [`by-program/orbit-startups-chinaccelerator-16.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-16.json) |
| SparkLabs Batch 15 | 8 | [`by-program/sparklabs-batch-15.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-15.json) |
| SparkLabs Batch 12 | 8 | [`by-program/sparklabs-batch-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-12.json) |
| Startup Wise Guys XR Malaga 2022 | 8 | [`by-program/startup-wise-guys-xr-malaga-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-xr-malaga-2022.json) |
| Startup Wise Guys SaaS Milan 2022 | 8 | [`by-program/startup-wise-guys-saas-milan-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-milan-2022.json) |
| Startup Wise Guys SaaS Africa 2023 | 8 | [`by-program/startup-wise-guys-saas-africa-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-africa-2023.json) |
| Iterative Summer 2026 | 8 | [`by-program/iterative-summer-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-summer-2026.json) |
| Iterative Winter 2026 | 8 | [`by-program/iterative-winter-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-winter-2026.json) |
| Iterative Summer 2025 | 8 | [`by-program/iterative-summer-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-summer-2025.json) |
| Workup AStart | 8 | [`by-program/workup-astart.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/workup-astart.json) |
| Techworks | 8 | [`by-program/techworks.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techworks.json) |
| BTM Istanbul | 8 | [`by-program/btm-istanbul.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/btm-istanbul.json) |
| Techstars Korea Accelerator | 7 | [`by-program/techstars-korea-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-korea-accelerator.json) |
| Techstars Chicago | 7 | [`by-program/techstars-chicago.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-chicago.json) |
| Techstars WaterTech & Sustainability | 7 | [`by-program/techstars-watertech-sustainability.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-watertech-sustainability.json) |
| YC Winter 2006 | 7 | [`by-program/yc-winter-2006.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-winter-2006.json) |
| Dojo III | 7 | [`by-program/dojo-iii.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dojo-iii.json) |
| Lucha 15 | 7 | [`by-program/lucha-15.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-15.json) |
| MENA 11 | 7 | [`by-program/mena-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-11.json) |
| Eurasia 10 | 7 | [`by-program/eurasia-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eurasia-10.json) |
| Lucha - NONE | 7 | [`by-program/lucha-none.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-none.json) |
| Alchemist Class 9 | 7 | [`by-program/alchemist-class-9.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-9.json) |
| Alchemist Class 5 | 7 | [`by-program/alchemist-class-5.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-5.json) |
| Alchemist Class 4 | 7 | [`by-program/alchemist-class-4.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-4.json) |
| IndieBio NY 01 | 7 | [`by-program/indiebio-ny-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-01.json) |
| dlab 04 | 7 | [`by-program/dlab-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dlab-04.json) |
| IndieBio NY 06 | 7 | [`by-program/indiebio-ny-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-06.json) |
| IndieBio NY 05 | 7 | [`by-program/indiebio-ny-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-05.json) |
| Orbit Startups - MOX 10 | 7 | [`by-program/orbit-startups-mox-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-10.json) |
| IndieBio 08 | 7 | [`by-program/indiebio-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-08.json) |
| IndieBio 05 | 7 | [`by-program/indiebio-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-05.json) |
| SparkLabs Batch 5 | 7 | [`by-program/sparklabs-batch-5.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-5.json) |
| SparkLabs Batch 14 | 7 | [`by-program/sparklabs-batch-14.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-14.json) |
| SparkLabs Batch 11 | 7 | [`by-program/sparklabs-batch-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-11.json) |
| SparkLabs Batch 10 | 7 | [`by-program/sparklabs-batch-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-10.json) |
| Creative Destruction Lab San Sebastian | 7 | [`by-program/creative-destruction-lab-san-sebastian.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-san-sebastian.json) |
| Creative Destruction Lab Milan | 7 | [`by-program/creative-destruction-lab-milan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-milan.json) |
| Startup Wise Guys SaaS 2019 | 7 | [`by-program/startup-wise-guys-saas-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2019.json) |
| Startup Wise Guys SaaS 2020 | 7 | [`by-program/startup-wise-guys-saas-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2020.json) |
| Startup Wise Guys Fintech 2021 | 7 | [`by-program/startup-wise-guys-fintech-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-fintech-2021.json) |
| Startup Wise Guys SaaS & Cyber 2021 | 7 | [`by-program/startup-wise-guys-saas-cyber-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-cyber-2021.json) |
| Startup Wise Guys SaaS Milan 2021-2022 | 7 | [`by-program/startup-wise-guys-saas-milan-2021-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-milan-2021-2022.json) |
| Startup Wise Guys Sustainability Copenhagen 2022 | 7 | [`by-program/startup-wise-guys-sustainability-copenhagen-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-sustainability-copenhagen-2022.json) |
| Iterative Winter 2021 | 7 | [`by-program/iterative-winter-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-winter-2021.json) |
| Platanus | 7 | [`by-program/platanus.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus.json) |
| Lucha 12 | 6 | [`by-program/lucha-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-12.json) |
| Georgia 7 | 6 | [`by-program/georgia-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/georgia-7.json) |
| Eurasia 7 | 6 | [`by-program/eurasia-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eurasia-7.json) |
| Lucha 18 | 6 | [`by-program/lucha-18.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-18.json) |
| Lucha 6 | 6 | [`by-program/lucha-6.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-6.json) |
| Lucha 9 | 6 | [`by-program/lucha-9.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-9.json) |
| Alchemist Class 7 | 6 | [`by-program/alchemist-class-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-7.json) |
| Alchemist Class 6 | 6 | [`by-program/alchemist-class-6.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-6.json) |
| Alchemist Class 11 | 6 | [`by-program/alchemist-class-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-11.json) |
| HAX 08 | 6 | [`by-program/hax-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-08.json) |
| IndieBio NY 08 | 6 | [`by-program/indiebio-ny-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-08.json) |
| Orbit Startups - MOX 11 | 6 | [`by-program/orbit-startups-mox-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-11.json) |
| IndieBio RebelBio 05 | 6 | [`by-program/indiebio-rebelbio-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-05.json) |
| IndieBio NY 02 | 6 | [`by-program/indiebio-ny-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-02.json) |
| Orbit Startups - Chinaccelerator 15 | 6 | [`by-program/orbit-startups-chinaccelerator-15.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-15.json) |
| IndieBio NY 04 | 6 | [`by-program/indiebio-ny-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-04.json) |
| IndieBio 02 | 6 | [`by-program/indiebio-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-02.json) |
| Orbit Startups - Chinaccelerator 20 | 6 | [`by-program/orbit-startups-chinaccelerator-20.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-20.json) |
| Orbit Startups - Chinaccelerator 18 | 6 | [`by-program/orbit-startups-chinaccelerator-18.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-18.json) |
| SparkLabs Batch 9 | 6 | [`by-program/sparklabs-batch-9.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-9.json) |
| SparkLabs Batch 8 | 6 | [`by-program/sparklabs-batch-8.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-8.json) |
| Creative Destruction Lab Texas | 6 | [`by-program/creative-destruction-lab-texas.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/creative-destruction-lab-texas.json) |
| Startmate Sydney 2017 | 6 | [`by-program/startmate-sydney-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-sydney-2017.json) |
| Startup Wise Guys SaaS 2016 | 6 | [`by-program/startup-wise-guys-saas-2016.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2016.json) |
| Startup Wise Guys SaaS 2019-2020 | 6 | [`by-program/startup-wise-guys-saas-2019-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2019-2020.json) |
| Startup Wise Guys SaaS Tallinn 2022 | 6 | [`by-program/startup-wise-guys-saas-tallinn-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-tallinn-2022.json) |
| Startup Wise Guys Cyber Xcelerator 2022 | 6 | [`by-program/startup-wise-guys-cyber-xcelerator-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyber-xcelerator-2022.json) |
| Startup Wise Guys Fintech 2022 | 6 | [`by-program/startup-wise-guys-fintech-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-fintech-2022.json) |
| Techstars Founder Catalyst Alabama, Techstars WaterTech & Sustainability | 5 | [`by-program/techstars-founder-catalyst-alabama-techstars-watertech-sustainability.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-founder-catalyst-alabama-techstars-watertech-sustainability.json) |
| SF 36 | 5 | [`by-program/sf-36.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sf-36.json) |
| Lucha 10 | 5 | [`by-program/lucha-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-10.json) |
| Dojo I | 5 | [`by-program/dojo-i.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dojo-i.json) |
| Lucha 5 | 5 | [`by-program/lucha-5.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-5.json) |
| Georgia 5 | 5 | [`by-program/georgia-5.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/georgia-5.json) |
| GA 35 | 5 | [`by-program/ga-35.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-35.json) |
| Portfolio: Po Bronson | 5 | [`by-program/portfolio-po-bronson.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/portfolio-po-bronson.json) |
| IndieBio RebelBio 08 | 5 | [`by-program/indiebio-rebelbio-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-08.json) |
| HAX 06 | 5 | [`by-program/hax-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-06.json) |
| IndieBio Food-X 09 | 5 | [`by-program/indiebio-food-x-09.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-09.json) |
| IndieBio 07 | 5 | [`by-program/indiebio-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-07.json) |
| Orbit Startups - Chinaccelerator 19 | 5 | [`by-program/orbit-startups-chinaccelerator-19.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-19.json) |
| IndieBio Food-X 10 | 5 | [`by-program/indiebio-food-x-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-10.json) |
| IndieBio RebelBio 06 | 5 | [`by-program/indiebio-rebelbio-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-06.json) |
| URBAN-X 02 | 5 | [`by-program/urban-x-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/urban-x-02.json) |
| Orbit Startups - Chinaccelerator 13 | 5 | [`by-program/orbit-startups-chinaccelerator-13.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-13.json) |
| HAX 10 | 5 | [`by-program/hax-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-10.json) |
| dlab 03 | 5 | [`by-program/dlab-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dlab-03.json) |
| HAX 07 | 5 | [`by-program/hax-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-07.json) |
| SparkLabs Batch 4 | 5 | [`by-program/sparklabs-batch-4.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-4.json) |
| Startmate New Zealand 2020 | 5 | [`by-program/startmate-new-zealand-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startmate-new-zealand-2020.json) |
| Startup Wise Guys SaaS 2018 | 5 | [`by-program/startup-wise-guys-saas-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2018.json) |
| Startup Wise Guys Cyber Xcelerator 2021-2022 | 5 | [`by-program/startup-wise-guys-cyber-xcelerator-2021-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyber-xcelerator-2021-2022.json) |
| Startup Wise Guys Saas Africa 2022 | 5 | [`by-program/startup-wise-guys-saas-africa-2022.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-africa-2022.json) |
| Startup Wise Guys Sustainability Copenhagen 2023 | 5 | [`by-program/startup-wise-guys-sustainability-copenhagen-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-sustainability-copenhagen-2023.json) |
| Startup Wise Guys XR 2023 | 5 | [`by-program/startup-wise-guys-xr-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-xr-2023.json) |
| Silkway Accelerator Batch 7 | 5 | [`by-program/silkway-accelerator-batch-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/silkway-accelerator-batch-7.json) |
| Platanus 2021-2 | 5 | [`by-program/platanus-2021-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2021-2.json) |
| Platanus 2021-1 | 5 | [`by-program/platanus-2021-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2021-1.json) |
| TRUK | 5 | [`by-program/truk.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/truk.json) |
| B-Stars Mobility | 5 | [`by-program/b-stars-mobility.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/b-stars-mobility.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Atlanta powered by Cox Enterprises | 4 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-cox-enterprises.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-cox-enterprises.json) |
| USC and Techstars Accelerator, USC and Techstars University Catalyst | 4 | [`by-program/usc-and-techstars-accelerator-usc-and-techstars-university-catalyst.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/usc-and-techstars-accelerator-usc-and-techstars-university-catalyst.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Impact powered by Cox Enterprises | 4 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-impact-powered-by-cox-enterprises.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-impact-powered-by-cox-enterprises.json) |
| Lucha 14 | 4 | [`by-program/lucha-14.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-14.json) |
| Lucha 4 | 4 | [`by-program/lucha-4.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-4.json) |
| Lucha 3 | 4 | [`by-program/lucha-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-3.json) |
| Eurasia 9 | 4 | [`by-program/eurasia-9.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eurasia-9.json) |
| Alchemist Class 3 | 4 | [`by-program/alchemist-class-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-3.json) |
| HAX 05 | 4 | [`by-program/hax-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-05.json) |
| Orbit Startups - MOX 13 | 4 | [`by-program/orbit-startups-mox-13.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-13.json) |
| Orbit Startups - Chinaccelerator 12 | 4 | [`by-program/orbit-startups-chinaccelerator-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-12.json) |
| IndieBio Food-X 03 | 4 | [`by-program/indiebio-food-x-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-03.json) |
| IndieBio Food-X 02 | 4 | [`by-program/indiebio-food-x-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-02.json) |
| IndieBio Food-X 11 | 4 | [`by-program/indiebio-food-x-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-11.json) |
| Orbit Startups - Chinaccelerator 14 | 4 | [`by-program/orbit-startups-chinaccelerator-14.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-14.json) |
| IndieBio Food-X 07 | 4 | [`by-program/indiebio-food-x-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-07.json) |
| Orbit Startups - MOX 06 | 4 | [`by-program/orbit-startups-mox-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-06.json) |
| Orbit Startups - MOX 01 | 4 | [`by-program/orbit-startups-mox-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-01.json) |
| Orbit Startups - Chinaccelerator 11 | 4 | [`by-program/orbit-startups-chinaccelerator-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-11.json) |
| IndieBio RebelBio 03 | 4 | [`by-program/indiebio-rebelbio-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-03.json) |
| Orbit Startups - MOX 07 | 4 | [`by-program/orbit-startups-mox-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-07.json) |
| IndieBio RebelBio 07 | 4 | [`by-program/indiebio-rebelbio-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-07.json) |
| Portfolio: William Bao Bean | 4 | [`by-program/portfolio-william-bao-bean.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/portfolio-william-bao-bean.json) |
| Orbit Startups - MOX 09 | 4 | [`by-program/orbit-startups-mox-09.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-09.json) |
| IndieBio RebelBio 04 | 4 | [`by-program/indiebio-rebelbio-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-04.json) |
| Orbit Startups - MOX 04 | 4 | [`by-program/orbit-startups-mox-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-04.json) |
| IndieBio 01 | 4 | [`by-program/indiebio-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-01.json) |
| SparkLabs Batch 7 | 4 | [`by-program/sparklabs-batch-7.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-7.json) |
| SparkLabs Batch 6 | 4 | [`by-program/sparklabs-batch-6.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-6.json) |
| SparkLabs Batch 1 | 4 | [`by-program/sparklabs-batch-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-1.json) |
| SparkLabs Batch 19 | 4 | [`by-program/sparklabs-batch-19.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-19.json) |
| SparkLabs Batch 21 | 4 | [`by-program/sparklabs-batch-21.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-21.json) |
| Startup Wise Guys SaaS 2014-2015 | 4 | [`by-program/startup-wise-guys-saas-2014-2015.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2014-2015.json) |
| Startup Wise Guys SaaS 2015 | 4 | [`by-program/startup-wise-guys-saas-2015.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2015.json) |
| Startup Wise Guys SaaS 2016-2017 | 4 | [`by-program/startup-wise-guys-saas-2016-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2016-2017.json) |
| Startup Wise Guys SaaS 2017-2018 | 4 | [`by-program/startup-wise-guys-saas-2017-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2017-2018.json) |
| Startup Wise Guys CyberXcelerator 2023 | 4 | [`by-program/startup-wise-guys-cyberxcelerator-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyberxcelerator-2023.json) |
| Startup Wise Guys Cyber Growth Bilbao | 4 | [`by-program/startup-wise-guys-cyber-growth-bilbao.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyber-growth-bilbao.json) |
| Platanus 2020 | 4 | [`by-program/platanus-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2020.json) |
| Mastercard Lighthouse | 4 | [`by-program/mastercard-lighthouse.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mastercard-lighthouse.json) |
| Disney Accelerator, powered by Techstars, Techstars Boulder Accelerator | 3 | [`by-program/disney-accelerator-powered-by-techstars-techstars-boulder-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/disney-accelerator-powered-by-techstars-techstars-boulder-accelerator.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars New York City Accelerator | 3 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-new-york-city-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-new-york-city-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Equitech Accelerator | 3 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-equitech-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-equitech-accelerator.json) |
| Eurasia 8 | 3 | [`by-program/eurasia-8.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/eurasia-8.json) |
| Lucha 8 | 3 | [`by-program/lucha-8.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-8.json) |
| Georgia 6 | 3 | [`by-program/georgia-6.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/georgia-6.json) |
| GA 32 | 3 | [`by-program/ga-32.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-32.json) |
| Lucha 11 | 3 | [`by-program/lucha-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-11.json) |
| IndieBio NY 10 | 3 | [`by-program/indiebio-ny-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-ny-10.json) |
| Orbit Startups 2023 | 3 | [`by-program/orbit-startups-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-2023.json) |
| HAX 03 | 3 | [`by-program/hax-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-03.json) |
| Orbit Startups - MOX 05 | 3 | [`by-program/orbit-startups-mox-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-05.json) |
| IndieBio Food-X 06 | 3 | [`by-program/indiebio-food-x-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-06.json) |
| HAX 02 | 3 | [`by-program/hax-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-02.json) |
| IndieBio RebelBio 02 | 3 | [`by-program/indiebio-rebelbio-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-02.json) |
| Orbit Startups - MOX 02 | 3 | [`by-program/orbit-startups-mox-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-02.json) |
| Orbit Startups - Chinaccelerator 09 | 3 | [`by-program/orbit-startups-chinaccelerator-09.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-09.json) |
| Orbit Startups - MOX 03 | 3 | [`by-program/orbit-startups-mox-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-03.json) |
| dlab 02 | 3 | [`by-program/dlab-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dlab-02.json) |
| SparkLabs Batch 22 | 3 | [`by-program/sparklabs-batch-22.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-22.json) |
| SparkLabs Batch 23 | 3 | [`by-program/sparklabs-batch-23.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-23.json) |
| SparkLabs Batch 2 | 3 | [`by-program/sparklabs-batch-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-2.json) |
| Startup Wise Guys SaaS 2013-2014 | 3 | [`by-program/startup-wise-guys-saas-2013-2014.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2013-2014.json) |
| Startup Wise Guys SaaS 2017 | 3 | [`by-program/startup-wise-guys-saas-2017.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2017.json) |
| Startup Wise Guys SaaS 2018-2019 | 3 | [`by-program/startup-wise-guys-saas-2018-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2018-2019.json) |
| Startup Wise Guys Cyber 2019 | 3 | [`by-program/startup-wise-guys-cyber-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyber-2019.json) |
| Startup Wise Guys Fintech 2020 | 3 | [`by-program/startup-wise-guys-fintech-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-fintech-2020.json) |
| Startup Wise Guys Cyber 2020 | 3 | [`by-program/startup-wise-guys-cyber-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyber-2020.json) |
| Startup Wise Guys Sustainability Tallinn 2021 | 3 | [`by-program/startup-wise-guys-sustainability-tallinn-2021.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-sustainability-tallinn-2021.json) |
| Startup Wise Guys Cyber Growth Bilbao 2023 | 3 | [`by-program/startup-wise-guys-cyber-growth-bilbao-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyber-growth-bilbao-2023.json) |
| Startup Wise Guys Web3 2023 | 3 | [`by-program/startup-wise-guys-web3-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-web3-2023.json) |
| Start-Up Chile The S Factory | 3 | [`by-program/start-up-chile-the-s-factory.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/start-up-chile-the-s-factory.json) |
| Workup Agri | 3 | [`by-program/workup-agri.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/workup-agri.json) |
| GENUp | 3 | [`by-program/genup.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/genup.json) |
| Climate Technologies Accelerator | 3 | [`by-program/climate-technologies-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/climate-technologies-accelerator.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Space Accelerator | 2 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-space-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-space-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Workforce Development Accelerator | 2 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-workforce-development-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-workforce-development-accelerator.json) |
| Anjal Z Techstars Founder Catalyst, Techstars Atlanta powered by J.P. Morgan | 2 | [`by-program/anjal-z-techstars-founder-catalyst-techstars-atlanta-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/anjal-z-techstars-founder-catalyst-techstars-atlanta-powered-by-j-p-morgan.json) |
| Georgia 3 | 2 | [`by-program/georgia-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/georgia-3.json) |
| Egypt Scale Up1 | 2 | [`by-program/egypt-scale-up1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/egypt-scale-up1.json) |
| Lucha 2 | 2 | [`by-program/lucha-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-2.json) |
| Alchemist Class 42 | 2 | [`by-program/alchemist-class-42.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-42.json) |
| Alchemist Class 1 | 2 | [`by-program/alchemist-class-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-1.json) |
| HAX Growth 03 | 2 | [`by-program/hax-growth-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-growth-03.json) |
| Orbit Startups - Chinaccelerator 08 | 2 | [`by-program/orbit-startups-chinaccelerator-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-08.json) |
| URBAN-X 01 | 2 | [`by-program/urban-x-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/urban-x-01.json) |
| IndieBio Food-X 05 | 2 | [`by-program/indiebio-food-x-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-05.json) |
| IndieBio RebelBio 01 | 2 | [`by-program/indiebio-rebelbio-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-rebelbio-01.json) |
| HAX 04 | 2 | [`by-program/hax-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-04.json) |
| HAX China 01 | 2 | [`by-program/hax-china-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-china-01.json) |
| IndieBio Food-X 01 | 2 | [`by-program/indiebio-food-x-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-01.json) |
| HAX China 02 | 2 | [`by-program/hax-china-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-china-02.json) |
| Orbit Startups - Chinaccelerator 06 | 2 | [`by-program/orbit-startups-chinaccelerator-06.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-06.json) |
| IndieBio Food-X 08 | 2 | [`by-program/indiebio-food-x-08.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-08.json) |
| IndieBio Food-X 04 | 2 | [`by-program/indiebio-food-x-04.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-04.json) |
| Startup Wise Guys SaaS 2012-2013 | 2 | [`by-program/startup-wise-guys-saas-2012-2013.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2012-2013.json) |
| Startup Wise Guys SaaS 2013 | 2 | [`by-program/startup-wise-guys-saas-2013.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2013.json) |
| Startup Wise Guys Fintech 2018 | 2 | [`by-program/startup-wise-guys-fintech-2018.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-fintech-2018.json) |
| Startup Wise Guys Fintech 2019 | 2 | [`by-program/startup-wise-guys-fintech-2019.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-fintech-2019.json) |
| Startup Wise Guys Sustainability Tallinn 2021, Growth Program | 2 | [`by-program/startup-wise-guys-sustainability-tallinn-2021-growth-program.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-sustainability-tallinn-2021-growth-program.json) |
| Startup Wise Guys Growth Program | 2 | [`by-program/startup-wise-guys-growth-program.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-growth-program.json) |
| Iterative Scale 2025 | 2 | [`by-program/iterative-scale-2025.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/iterative-scale-2025.json) |
| Platanus 2025-1 | 2 | [`by-program/platanus-2025-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/platanus-2025-1.json) |
| Alexa Next Stage, Powered by Techstars., Techstars Seattle Accelerator | 1 | [`by-program/alexa-next-stage-powered-by-techstars-techstars-seattle-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alexa-next-stage-powered-by-techstars-techstars-seattle-accelerator.json) |
| Alexa Next Stage, Powered by Techstars., Techstars London Accelerator | 1 | [`by-program/alexa-next-stage-powered-by-techstars-techstars-london-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alexa-next-stage-powered-by-techstars-techstars-london-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Economic Mobility Powered by Samvid Ventures | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-economic-mobility-powered-by-samvid-ventures.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-economic-mobility-powered-by-samvid-ventures.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Industries of the Future Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-industries-of-the-future-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-industries-of-the-future-accelerator.json) |
| Techstars Chicago, Techstars Founder Catalyst Global Fall 2026 Program | 1 | [`by-program/techstars-chicago-techstars-founder-catalyst-global-fall-2026-program.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-chicago-techstars-founder-catalyst-global-fall-2026-program.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Northwestern Medicine & Techstars Healthcare Accelerator | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-northwestern-medicine-techstars-healthcare-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-northwestern-medicine-techstars-healthcare-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Anywhere Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-anywhere-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-anywhere-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Alabama EnergyTech Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-alabama-energytech-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-alabama-energytech-accelerator.json) |
| Founder Innovation Lab Pre-accelerator, Techstars and Audi Mobility Accelerator | 1 | [`by-program/founder-innovation-lab-pre-accelerator-techstars-and-audi-mobility-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-innovation-lab-pre-accelerator-techstars-and-audi-mobility-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Oakland powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-oakland-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-oakland-powered-by-j-p-morgan.json) |
| Founder Catalyst Jeddah, Techstars San Francisco | 1 | [`by-program/founder-catalyst-jeddah-techstars-san-francisco.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-jeddah-techstars-san-francisco.json) |
| MIH for startups powered by Techstars, Techstars Industries of the Future Accelerator | 1 | [`by-program/mih-for-startups-powered-by-techstars-techstars-industries-of-the-future-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mih-for-startups-powered-by-techstars-techstars-industries-of-the-future-accelerator.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Economic Mobility Powered by Samvid Ventures | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-economic-mobility-powered-by-samvid-ventures.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-economic-mobility-powered-by-samvid-ventures.json) |
| Techstars Columbus Powered by The Ohio State University, Techstars Founder Catalyst Alabama | 1 | [`by-program/techstars-columbus-powered-by-the-ohio-state-university-techstars-founder-catalyst-alabama.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-columbus-powered-by-the-ohio-state-university-techstars-founder-catalyst-alabama.json) |
| MIH for startups powered by Techstars, Techstars Starburst Space Accelerator | 1 | [`by-program/mih-for-startups-powered-by-techstars-techstars-starburst-space-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mih-for-startups-powered-by-techstars-techstars-starburst-space-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Detroit powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-detroit-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-detroit-powered-by-j-p-morgan.json) |
| Founder Catalyst Jeddah, Techstars London Accelerator | 1 | [`by-program/founder-catalyst-jeddah-techstars-london-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-jeddah-techstars-london-accelerator.json) |
| Sustainability Paris Techstars Accelerator, Techstars Founder Catalyst Alabama | 1 | [`by-program/sustainability-paris-techstars-accelerator-techstars-founder-catalyst-alabama.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sustainability-paris-techstars-accelerator-techstars-founder-catalyst-alabama.json) |
| STANLEY+Techstars Accelerator, Techstars Boston Accelerator | 1 | [`by-program/stanley-techstars-accelerator-techstars-boston-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/stanley-techstars-accelerator-techstars-boston-accelerator.json) |
| Techstars Founder Catalyst powered by WeXchange, Techstars Washington DC powered by J.P. Morgan | 1 | [`by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-washington-dc-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-washington-dc-powered-by-j-p-morgan.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Equitech Accelerator | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-equitech-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-equitech-accelerator.json) |
| Build in Tulsa Techstars Accelerator, Founder Catalyst in partnership with J.P. Morgan | 1 | [`by-program/build-in-tulsa-techstars-accelerator-founder-catalyst-in-partnership-with-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/build-in-tulsa-techstars-accelerator-founder-catalyst-in-partnership-with-j-p-morgan.json) |
| New York Barclays Accelerator, powered by Techstars, Nike+ Accelerator, powered by Techstars | 1 | [`by-program/new-york-barclays-accelerator-powered-by-techstars-nike-accelerator-powered-by-techstars.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/new-york-barclays-accelerator-powered-by-techstars-nike-accelerator-powered-by-techstars.json) |
| Founder Catalyst sponsored by Stanley Black & Decker, Techstars Washington DC powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-washington-dc-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-sponsored-by-stanley-black-decker-techstars-washington-dc-powered-by-j-p-morgan.json) |
| Founder Innovation Lab Pre-accelerator, Sustainability Paris Techstars Accelerator | 1 | [`by-program/founder-innovation-lab-pre-accelerator-sustainability-paris-techstars-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-innovation-lab-pre-accelerator-sustainability-paris-techstars-accelerator.json) |
| Techstars Founder Catalyst powered by WeXchange, Techstars Miami powered by J.P. Morgan | 1 | [`by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-miami-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-founder-catalyst-powered-by-wexchange-techstars-miami-powered-by-j-p-morgan.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Atlanta powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-atlanta-powered-by-j-p-morgan.json) |
| Sprint Accelerator, powered by Techstars, Techstars Healthcare, in partnership with Cedars-Sinai | 1 | [`by-program/sprint-accelerator-powered-by-techstars-techstars-healthcare-in-partnership-with-cedars-sinai.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sprint-accelerator-powered-by-techstars-techstars-healthcare-in-partnership-with-cedars-sinai.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Seattle Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-seattle-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-seattle-accelerator.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Miami powered by J.P. Morgan | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-miami-powered-by-j-p-morgan.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-miami-powered-by-j-p-morgan.json) |
| Techstars Boulder Accelerator, Techstars Retail Accelerator, in partnership with Target | 1 | [`by-program/techstars-boulder-accelerator-techstars-retail-accelerator-in-partnership-with-target.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-boulder-accelerator-techstars-retail-accelerator-in-partnership-with-target.json) |
| Techstars New York City Accelerator, Techstars Retail Accelerator, in partnership with Target | 1 | [`by-program/techstars-new-york-city-accelerator-techstars-retail-accelerator-in-partnership-with-target.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/techstars-new-york-city-accelerator-techstars-retail-accelerator-in-partnership-with-target.json) |
| Founder Catalyst in partnership with J.P. Morgan, Techstars Boulder Accelerator | 1 | [`by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-boulder-accelerator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/founder-catalyst-in-partnership-with-j-p-morgan-techstars-boulder-accelerator.json) |
| Y Combinator | 1 | [`by-program/y-combinator.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/y-combinator.json) |
| YC Spring 2027 | 1 | [`by-program/yc-spring-2027.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-spring-2027.json) |
| YC Summer 2027 | 1 | [`by-program/yc-summer-2027.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/yc-summer-2027.json) |
| Distro 1, GA 16 | 1 | [`by-program/distro-1-ga-16.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/distro-1-ga-16.json) |
| GA 30 | 1 | [`by-program/ga-30.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-30.json) |
| Lucha 1 | 1 | [`by-program/lucha-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/lucha-1.json) |
| MENA 12 | 1 | [`by-program/mena-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/mena-12.json) |
| GA 12, Dojo I | 1 | [`by-program/ga-12-dojo-i.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-12-dojo-i.json) |
| Distro 1, GA 13 | 1 | [`by-program/distro-1-ga-13.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/distro-1-ga-13.json) |
| SF 37 | 1 | [`by-program/sf-37.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sf-37.json) |
| Saola | 1 | [`by-program/saola.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/saola.json) |
| Distro 1, GA 11 | 1 | [`by-program/distro-1-ga-11.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/distro-1-ga-11.json) |
| Distro 1, GA 10 | 1 | [`by-program/distro-1-ga-10.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/distro-1-ga-10.json) |
| Distro 1, GA 7, Lucha 2 | 1 | [`by-program/distro-1-ga-7-lucha-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/distro-1-ga-7-lucha-2.json) |
| GA 6, Distro 1 | 1 | [`by-program/ga-6-distro-1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/ga-6-distro-1.json) |
| Alchemist Class 2 | 1 | [`by-program/alchemist-class-2.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/alchemist-class-2.json) |
| SOSV | 1 | [`by-program/sosv.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sosv.json) |
| SOSV SF 26H1 | 1 | [`by-program/sosv-sf-26h1.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sosv-sf-26h1.json) |
| SOSV NY 2026 | 1 | [`by-program/sosv-ny-2026.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sosv-ny-2026.json) |
| HAX Growth 02 | 1 | [`by-program/hax-growth-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-growth-02.json) |
| Orbit Startups - MOX 14 | 1 | [`by-program/orbit-startups-mox-14.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-mox-14.json) |
| HAX Tokyo 2020 | 1 | [`by-program/hax-tokyo-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-tokyo-2020.json) |
| dlab 05 | 1 | [`by-program/dlab-05.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dlab-05.json) |
| HAX 01 | 1 | [`by-program/hax-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-01.json) |
| Orbit Startups - Chinaccelerator 03 | 1 | [`by-program/orbit-startups-chinaccelerator-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-03.json) |
| Portfolio: Shawn Broderick | 1 | [`by-program/portfolio-shawn-broderick.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/portfolio-shawn-broderick.json) |
| Orbit Startups - Chinaccelerator 07 | 1 | [`by-program/orbit-startups-chinaccelerator-07.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-07.json) |
| IndieBio Food-X 12 | 1 | [`by-program/indiebio-food-x-12.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/indiebio-food-x-12.json) |
| HAX China 2020 | 1 | [`by-program/hax-china-2020.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-china-2020.json) |
| SELR8R 02 | 1 | [`by-program/selr8r-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/selr8r-02.json) |
| dlab 01 | 1 | [`by-program/dlab-01.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/dlab-01.json) |
| Orbit Startups - Chinaccelerator 02 | 1 | [`by-program/orbit-startups-chinaccelerator-02.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/orbit-startups-chinaccelerator-02.json) |
| HAX China 03 | 1 | [`by-program/hax-china-03.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/hax-china-03.json) |
| InteractX 01 (LEAP) | 1 | [`by-program/interactx-01-leap.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/interactx-01-leap.json) |
| SparkLabs Batch 3 | 1 | [`by-program/sparklabs-batch-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/sparklabs-batch-3.json) |
| Startup Wise Guys Fintech 2018, Growth Program | 1 | [`by-program/startup-wise-guys-fintech-2018-growth-program.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-fintech-2018-growth-program.json) |
| Startup Wise Guys SaaS 2019, Growth Program | 1 | [`by-program/startup-wise-guys-saas-2019-growth-program.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-2019-growth-program.json) |
| Startup Wise Guys Cyber 2019, Cyber Growth Bilbao 2023 | 1 | [`by-program/startup-wise-guys-cyber-2019-cyber-growth-bilbao-2023.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-cyber-2019-cyber-growth-bilbao-2023.json) |
| Startup Wise Guys SaaS & Cyber 2021, Growth Program | 1 | [`by-program/startup-wise-guys-saas-cyber-2021-growth-program.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/startup-wise-guys-saas-cyber-2021-growth-program.json) |
| Silkway Accelerator Batch 3 | 1 | [`by-program/silkway-accelerator-batch-3.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/silkway-accelerator-batch-3.json) |
| Start-Up Chile Build | 1 | [`by-program/start-up-chile-build.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/start-up-chile-build.json) |
| Start-Up Chile Growth | 1 | [`by-program/start-up-chile-growth.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/start-up-chile-growth.json) |
| Known without a round | 1 | [`by-program/known-without-a-round.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/by-program/known-without-a-round.json) |

</details>

> Tip: pull [`meta.json`](https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/meta.json) once to discover every available URL and count programmatically.

## 📀 Schema

Each company is an object with the following fields:

| Field | Type | Description |
|---|---|---|
| `id` | string | Stable unique id, e.g. `yc-airbnb` |
| `source` | string | Portfolio source (`techstars`, `yc`, `antler`, `500`, `ef`, `alchemist`, `plugandplay`, `sosv`, `speedrun`, `itucekirdek`, `sparklabs`, `founderinstitute`, `cdl`, `startx`, `parallel18`, `era`, `seedcamp`, `startmate`, `startupwiseguys`, `jstartup`, `iterative`, `surge`, `astanahub`, `platanus`, `baobab`, `startupchile`, `villageglobal`, `foundersfactory`, `aef`, `zhenfund`, `miracleplus`, `imec`, `catalonia`, `sbir`, `kima`, `a16z`, `indexventures`, `northzone`, `svangel`, `pointnine`, `khosla`, `eic`, `workup`, `kworks`, `lonca`, `pilot`, `qnbeyond`, `turkeyprograms`, `vc212`, `turkeyraised`) |
| `name` | string | Company name |
| `description` | string | Short description |
| `website` | string | Company website URL |
| `logo` | string | Logo image URL; empty when the source has none or its link has run out |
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
| `rounds` | object[] | Known funding rounds, newest first: `date`, `stage`, `amountEur`, `investors`, `url` (European companies, from Tech.eu; from a headline also `amountUsd` and `by`, the site that told it; only present when known) |
| `grants` | object[] | EU grants it won in the EIC Accelerator or the SME Instrument before it, newest first: `date`, `amountEur`, `program`, `project`, `url` (from CORDIS) |
| `milestones` | object[] | On record with the authorities, newest first, up to 12: `kind` (`fda`, `trial`, `grant` since 2024, `eu` since 2014), `date`, `title`, `step`, `url`, for money `amountUsd` or `amountEur` (openFDA, ClinicalTrials.gov, NSF, NIH, CORDIS) |
| `raiseSoon` | object | European startups that may raise soon: `months` since the last round, `chance` of a new round within six months in percent, `times` the usual chance, `phase` of the last round (`early`, `a` or `later`). An estimate, see `raise.json` |
| `isHiring` | boolean | Hiring right now; open roles are at `jobsUrl`, or for YC at `sourceUrl` + `/jobs` |
| `jobsUrl`, `openJobs` | string, string[] | Its own careers page that names open jobs, read in the last 30 days, and up to six of the titles (only present when known) |
| `stage` | string | Stage as the source labels it: `Early` / `Growth` (YC); `Pre-Seed`, `Seed`, `Series A` … (500, SOSV, Alchemist) |
| `topCompany` | boolean | On YC's top companies list (only present when `true`) |
| `firstSeen` | string | Date the company first appeared in its source portfolio (tracked from November 2026 on). Accelerators also list old companies late, so this alone does not mean new |
| `newSince` | string | Same date, only present when the company also joined recently (its batch began within half a year, or its year is the current one). Use this for “new startups” |
| `founded` | number | Year the company was founded (YC, Alibaba Entrepreneurs Fund; from Wikidata where `foundedVia` says so) |
| `wikidata` | string | Its id in [Wikidata](https://www.wikidata.org/), e.g. `Q7624104`, to join this data with other open data |
| `openRoles` | number | Open jobs on its own careers page or its YC page; the jobs themselves are in `jobs.json` |
| `latestNews` | object | Newest press article: `title`, `url`, `date` (YC) |
| `partner` | string | Its YC group partner |
| `acquirer` | string | Who bought it, where the source says |
| `acquiredYear`, `acquiredSource` | number, string | When it was bought and the page that says so, for sales the portfolio doesn't mention |
| `websiteStatus` | string | What the last visit to its website found: `ok`, `moved` (leads to another company, see `websiteMovedTo`), `parked` (for sale, unused or taken over by somebody else), `down` (failed twice, days apart) or `unknown`; `websiteCheckedAt` is a day it was seen that way, at most four weeks before the last visit |
| `contactEmail` | string | General address (`info@`, `hello@` …) the company links on its own homepage. Never a person’s address |
| `nameOriginal` | string | The name in the portfolio, where `name` is another one: how the company writes itself in Latin letters, or the name it goes by today (`Lready` is Life360) |
| `descriptionOriginal` | string | What the source wrote, where the description is our translation or only its English half |
| `foundersVia` | string | Who named the founders, where no portfolio does: `Wikidata`, or `news`: the article behind the founder mafias ([`mafias.json`](src/data/mafias.json)). Not always all of them |
| `stock` | string | Where its shares trade, e.g. `Nasdaq: DDOG`; `statusVia` says who told us (`Wikidata`) where the portfolio doesn’t mention that the company went public |
| `foundersFrom` | string | Id of the startup’s other record that lists its founders; they are repeated here and counted once |
| `websiteFrom` | string | Id of the startup’s other record that lists its website; it is repeated here |
| `websiteVia` | string | Who told us the website, where no portfolio names one: `Tech.eu`, from the funding round of the company with the same name, country and work |
| `tagsVia` | string | `description`: the portfolio names no industry; ours was read from what the startup says about itself ([`industries.json`](src/data/industries.json)) |
| `countryVia` | string | `website`: no portfolio says the country, the startup's own website does (its postal address, registration or phone number); `round`: the report of its funding round does; `grant`: it won a US government grant that only goes to companies there; `fda`: its address on a device cleared by the FDA; `news`: an article about it; `Wikidata`; `known`: a well-known company, added by hand |
| `oneLiner` | string | What the company wrote in YC's one-line field, where that is cut off or only a few words and `description` comes from its longer text |
| `notStartup` | string | `partner`: a bank, law firm or investor that supports the accelerator and stands in the same list. `fund`: a venture fund among the investments. `services`: an agency, a consultancy or an accelerator that a directory lists with the startups, without a product of its own. `test`: a trial entry somebody left in the portfolio. None of them is counted as a startup |
| `teamNotes` | string[] | Lines a source listed as founders that aren’t people |
| `social` | object | `linkedin`, `twitter`, `facebook`, `crunchbase`, `github` URLs. `post`: a post about it (often its launch), `person`: a founder's profile, where the portfolio links to one of those instead of the company's page |
| `alsoIn` | string[] | Other portfolios the same company is in |
| `sameAs` | string[] | Ids of the other records of the same company. To count each startup once, keep the first record and skip the ids in its `sameAs` |
| `listed` | boolean | Only present (as `false`) when the company no longer appears in its source portfolio — it is kept, never deleted |
| `formerNames` | string[] | Previous names: renames seen in its source portfolio, plus former names YC lists (only present if renamed) |
| `delistedAt` | string | Date the company was first missing from its source portfolio (with `listed: false`) |
| `extra` | object | Selected raw source fields (`city`, `state_province`, `country`, `investor`) |

> **CSV note:** `all.csv` keeps its original 22 columns in the same order and appends `id`, `location`, `founder_roles`, `founder_linkedins`, `investor`, `also_in`, `listed`, `delisted_at`, `former_names`, `founder_twitters`, `founder_githubs`, `founder_websites`, `source_url`, `status`, `team_size`, `is_hiring`, `stage`, `top_company`, `first_seen`, `team_size_range`, `total_raised`, `last_round_date`, `last_round_stage` and `last_round_eur`. Cells that would start with `=`, `+`, `-` or `@` are prefixed with `'` so spreadsheet apps don't run them as formulas, and the longest descriptions are cut with `…` to keep the file under 20 MB; the JSON is never altered.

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

A scheduled job pulls each source — Techstars from its public search index, Y Combinator from its public company directory, 500 Global, Entrepreneur First, Alchemist, Plug and Play and SOSV from their public JSON endpoints, a16z speedrun, SparkLabs, Founder Institute and İTÜ Çekirdek from their public portfolio pages, Antler via a headless browser, eighteen more programs from Canada to China from their public lists (Astana Hub’s are kept by hand from its news articles, MiraclePlus’s from the alumni it names), seven funds and imec.istart from their portfolio pages (from Andreessen Horowitz and Index Ventures only facts, not their texts), the Barcelona & Catalonia Startup Hub, young US firms with an SBIR research award (the public award file, without any person’s contact details), the EU’s EIC Accelerator from CORDIS, and 33 Turkish programs and 212 VC from lists kept by hand (names, websites and the page that names them; the descriptions are ours) — merges them into one dataset, rebuilds every JSON/CSV/XLSX file, regenerates the stats and this README, and commits the result. Between those daily builds, a small job looks for new startups, funding rounds, hackathons and calls several times a day.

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
npm run fetch:new         # are there new startups? 13,000 of them checked in a few seconds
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
| `GET /portfolio` | Companies, paginated (`page`, `limit` ≤ 500) and filterable: `search`, `source`, `industry`, `tag`, `country`, `region`, `location`, `program`, `year`, `yearFrom`, `yearTo`, `unicorn`, `exit`, `bcorp`, `current`, `hasFounders`, `status` (e.g. `acquired,public`), `hiring`, `since` (`YYYY-MM-DD`, first listed on/after), `newSince` (first listed on/after and just joined; what “new” means on the site), `fundedSince` (latest known round on/after), `thesis` (plain English, e.g. `Seed-stage fintech in Turkey, no crypto`: best fit first, each company with its `thesisFit`), `unique=true` (one record for a startup that is in several portfolios), `sort` (`name-asc`, `name-desc`, `year-asc`, `year-desc`) |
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

## 🔍 How the data is kept right

- **Nobody can list themselves.** A startup is here because an accelerator, a fund, a public grant or a funding round names it, and the record says which.
- **Each startup once.** One that went through two accelerators has two records, linked by `sameAs`. Totals, trends and lists count it once. Records are linked by website, or by name when a founder, the text or the country and trade fit too, and a startup that took a new name keeps its old record and is not called new ([`twins.json`](src/data/twins.json) lists the ones we looked up).
- **Ids never change.** A startup keeps its `id` when it is renamed or a namesake joins, so what you saved keeps working.
- **Wrong at the source, right here.** Portfolio pages carry mistakes too, such as the text of another company. What we found is in [`corrections.json`](src/data/corrections.json), each with its reason; when the source repairs its page, the source counts again.
- **The name people know.** Some portfolios list a startup under an old name or the one on its papers. Where its own website says otherwise, that name is shown and the listed one stays in `nameOriginal` ([`own-names.json`](src/data/own-names.json)).
- **In English.** Texts a source has only in another language are translated ([`translations.json`](src/data/translations.json)); the original stays in `descriptionOriginal`.
- **Websites are visited.** `websiteStatus` says whether a site opens, moved or is for sale.
- **Names are not enough.** An FDA clearance, a study or a grant is linked only when name, field and country fit.
- **Found a mistake?** [Tell us](https://github.com/yigitmeteozcan/startups/issues/new?template=data-issue.md), or add a line to `corrections.json`.

## 📄 License

The code is [MIT](LICENSE)-licensed. The data is sourced from the public Techstars, Y Combinator, Antler, 500 Global, Entrepreneur First, Alchemist, Plug and Play, SOSV, a16z speedrun, SparkLabs, Founder Institute, İTÜ Çekirdek, Creative Destruction Lab, StartX, parallel18, ERA, Seedcamp, Startmate, Startup Wise Guys, J-Startup, Iterative, Surge, Astana Hub, Platanus, Baobab Network, Start-Up Chile, Village Global, Founders Factory, Alibaba Hong Kong Entrepreneurs Fund, ZhenFund, MiraclePlus, imec.istart, Andreessen Horowitz, Index Ventures, Khosla Ventures, Kima Ventures, Northzone, Point Nine, SV Angel and 212 portfolios, from news articles that name the cohorts of Turkish programs (kept by hand in [turkey-programs.json](src/data/turkey-programs.json), each with its article), from the [Barcelona & Catalonia Startup Hub](https://startupshub.catalonia.com/list-of-startups) (Government of Catalonia), from [SBIR.gov](https://www.sbir.gov/) (US government, public domain) and from the EIC Accelerator’s projects in [CORDIS](https://cordis.europa.eu/) (© European Union, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), names and descriptions shortened) and remains subject to each provider's terms — the MIT license covers the code, not their data. This project is not affiliated with or endorsed by any of them. Some missing countries, founding years, founders, stock exchanges and links are from [Wikidata](https://www.wikidata.org/) (CC0). US grants are from the [NSF Award Search](https://www.nsf.gov/awardsearch/) and [NIH RePORTER](https://reporter.nih.gov/), public data of the US government. FDA clearances are from [openFDA](https://open.fda.gov/) (CC0). Clinical studies are from [ClinicalTrials.gov](https://clinicaltrials.gov/), U.S. National Library of Medicine, read once a day; we match sponsors with startups by name, field and country, and keep the title, phase, status and link. Downloads are from the [npm registry](https://github.com/npm/registry/blob/main/docs/download-counts.md), trending models from [Hugging Face](https://huggingface.co/). Funding rounds are from the [Tech.eu Funding Explorer](https://funding.tech.eu/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)): if you reuse them, credit Tech.eu and link to it; we normalize country names and add the links to accelerators. Hackathons are from [Hack Club Hackathons](https://hackathons.hackclub.com/), conferences from [tech-conferences](https://github.com/tech-conferences/conference-data) (MIT), independent AI startups from [awesome-ai-startups](https://github.com/nowork-studio/awesome-ai-startups) (CC0), and funding calls from the [EU Funding & Tenders Portal](https://ec.europa.eu/info/funding-tenders/opportunities/portal/) (© European Union, reused with the source acknowledged, summaries shortened). City coordinates in `geo.json` come from [GeoNames](https://www.geonames.org/) (CC BY 4.0); where the technoparks stand comes from [Wikidata](https://www.wikidata.org/) (CC0); the maps use [Leaflet](https://leafletjs.com) (BSD-2-Clause), [Natural Earth](https://www.naturalearthdata.com/) shapes (public domain) and, close up, pictures of [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL); the explorer is set in [Geist](https://github.com/vercel/geist-font) (SIL OFL 1.1). To request a correction to a company or founder record, [open an issue](https://github.com/yigitmeteozcan/startups/issues/new?template=data-issue.md).
