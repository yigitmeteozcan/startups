# Integrations

- [Push startups into your pipeline](#push-startups-into-your-pipeline): Google Sheets, Airtable, Notion, monday.com
- [AI assistants](#ai-assistants): let Claude, Cursor or VS Code search the dataset

## Push startups into your pipeline

Get any slice of the dataset into Google Sheets, Airtable, Notion or monday.com, and keep it growing without duplicates.

| You want | Use |
|---|---|
| A one-off list, no setup | **Add to pipeline** in the [explorer](https://yigitmeteozcan.github.io/startups/) |
| A Google Sheet that fills itself every day | [`google-sheets.gs`](google-sheets.gs) |
| Startups pushed straight into Airtable, Notion or monday.com | [`push.js`](push.js) |
| The same, automatically every day | [`push.js` in a GitHub Action](#run-it-every-day) |

Every route produces the same columns: Company, **Pipeline stage** (starts at "To review"), Website, Description, Country, Location, Industries, Accelerator, Program, Year, Company status, Signals (unicorn, hiring, exit, ...), Funding stage, Last round, Total raised, Team size, Founders, Founder LinkedIn, Company LinkedIn and **Startup ID**.

- **Startup ID** is how repeat runs avoid duplicates. Keep that column (you can hide it).
- **Pipeline stage** is yours. It is filled in once and never changed again, and neither is any column you add.

### From the explorer

1. Filter the [explorer](https://yigitmeteozcan.github.io/startups/), or tick the companies you want.
2. Click **Add to pipeline** and choose your tool.
3. Paste (Google Sheets) or import the downloaded file (Airtable, Notion, monday.com). The steps are shown for each.

There is no login, and nothing is sent anywhere: the page only copies or downloads.

### Google Sheets

**Quickest:** paste one of these formulas into an empty tab. Google refreshes it by itself.

```
=IMPORTDATA("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/new.csv")
```

```
=IMPORTDATA("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/hiring.csv")
```

`new.csv` holds companies that joined a portfolio in the last 30 days; `hiring.csv` holds YC companies hiring right now. Rows move as the data changes, so don't type notes next to a formula. For that, use the script:

**With your own filters and notes:**

1. In your sheet, open **Extensions → Apps Script**, delete what is there, paste [`google-sheets.gs`](google-sheets.gs) and save.
2. Set your filters in `CONFIG` at the top (it starts with `country: 'Turkey'`).
3. Reload the sheet. In the new **Startups** menu choose **Sync now**, or **Sync every day**. Google asks for permission the first time.

It only adds startups that are not in the sheet yet, below your rows. You can edit, sort, move and add columns freely.

### Airtable, Notion and monday.com

`push.js` is a single file with no dependencies. It needs [Node.js](https://nodejs.org) 18 or newer and a macOS, Linux or Git Bash terminal.

```bash
curl -O https://raw.githubusercontent.com/yigitmeteozcan/startups/main/integrations/push.js
```

See what a filter matches, without a token and without sending anything:

```bash
node push.js --to=airtable --country=Turkey --dry-run
```

#### Airtable

1. Create a [personal access token](https://airtable.com/create/tokens) with the scopes `data.records:read`, `data.records:write`, `schema.bases:read` and `schema.bases:write`, and give it access to your base.
2. Copy the base ID from the base's link (it starts with `app`).

```bash
AIRTABLE_TOKEN=YOUR_TOKEN node push.js --to=airtable --base=YOUR_BASE_ID --country=Turkey
```

It creates a `Startups` table, or use `--table="My table"` to add to one you have. Airtable's free plan holds 1,000 records per base.

#### Notion

1. Create an [internal integration](https://www.notion.so/my-integrations) and copy its secret.
2. Open the Notion page where the pipeline should live, then **••• → Connections** and add your integration.

```bash
NOTION_TOKEN=YOUR_TOKEN node push.js --to=notion --page='YOUR_PAGE_LINK' --source=yc --hiring
```

The first run creates a "Startup pipeline" database and prints its ID. Use `--database=THAT_ID` from then on (or the link of a database you already have). Add a **Board** view grouped by *Pipeline stage* to drag companies along.

#### monday.com

1. In monday.com, click your avatar → **Developers** → **API token**.
2. Copy the board ID: the number at the end of the board's link (`.../boards/1234567890`).

```bash
MONDAY_TOKEN=YOUR_TOKEN node push.js --to=monday --board=YOUR_BOARD_ID --industry=Fintech --year-from=2024
```

The columns it needs are added next to the ones you have; your own columns (including *Status*) are not touched. No board yet? Leave `--board` out and it creates a private "Startup pipeline" board and prints its ID for next time.

#### Filters and options

| Option | Meaning |
|---|---|
| `--search=`, `--country=`, `--region=`, `--industry=` | Same as in the explorer. Commas mean "or": `--country=Turkey,Germany` |
| `--source=` | `yc`, `techstars`, `antler`, `500`, `ef`, `alchemist`, `plugandplay`, `sosv`, `speedrun`, `itucekirdek`, `sparklabs`, `founderinstitute`, `cdl`, `startx`, `parallel18`, `era`, `seedcamp`, `startmate`, `startupwiseguys`, `jstartup`, `iterative`, `surge`, `astanahub`, `platanus`, `baobab`, `startupchile`, `villageglobal`, `foundersfactory`, `aef`, `zhenfund`, `miracleplus`, `eic` |
| `--status=` | `active`, `acquired`, `public`, `inactive` (where the source says) |
| `--year-from=`, `--year-to=`, `--since=2026-12-01` | Year range; first seen in a portfolio on or after a date |
| `--new-since=2026-12-01` | Recently joined an accelerator and first listed on or after a date; older companies that were listed late are left out |
| `--funded-since=2026-01-01` | Latest known funding round on or after a date (European companies, from Tech.eu) |
| `--thesis="Seed-stage fintech in Turkey, no crypto"` | Startups that fit a fund thesis, in plain words or copied from a [Thesis match](https://yigitmeteozcan.github.io/startups/thesis.html) link. Needs [`match.js`](../docs/match.js) next to `push.js` |
| `--hiring`, `--unicorn`, `--exit`, `--bcorp`, `--has-founders` | Only companies with that signal |
| `--ids=yc-airbnb,yc-stripe` | Exact companies |
| `--dry-run` | Show what matches; send nothing |
| `--update` | Also refresh the data columns of startups you already have (never *Pipeline stage*) |
| `--limit=1000` | Allow more than 500 startups in one go |

The easiest way to build a command: filter the explorer, click **Add to pipeline**, pick your tool and copy the command shown there.

#### Run it every day

In any GitHub repository of yours (it can be private):

1. Add [`push.js`](push.js) to the root of the repository (and [`match.js`](../docs/match.js) if you use `--thesis`).
2. Add [`daily-sync.yml`](daily-sync.yml) as `.github/workflows/daily-sync.yml` and set your filters in it.
3. In **Settings → Secrets and variables → Actions**, add your token as a secret (`AIRTABLE_TOKEN`, `NOTION_TOKEN` or `MONDAY_TOKEN`).

Any scheduler works, for example cron.

### Your token

`push.js` reads the token from the environment and sends it only to the tool you are pushing to. Never paste a token into a website, a chat or a public repository. Keep a copy of the file rather than downloading it on every run, so it only changes when you decide.

Founder names and LinkedIn links come from the accelerators' public pages. If you contact people, follow the privacy and anti-spam rules that apply to you (GDPR, KVKK, CAN-SPAM).

## AI assistants

Ask Claude, Cursor or VS Code about this data in your own words. It is an [MCP](https://modelcontextprotocol.io) server in one file: no key, no dependencies. The [Connect Claude](https://yigitmeteozcan.github.io/startups/connect.html) page has the same steps with buttons to copy.

### Claude on a computer

1. Download [`startups.mcpb`](https://yigitmeteozcan.github.io/startups/startups.mcpb).
2. In the Claude app: **Settings → Desktop app → Manage** next to Extensions (in older versions **Settings → Extensions**).
3. **Advanced settings → Extension Developer → Install Extension…** and choose the file.

### Claude Code

```bash
claude mcp add startups -- npx -y https://yigitmeteozcan.github.io/startups/mcp.tgz
```

### Cursor and other apps

Add this to `~/.cursor/mcp.json`, or to the MCP settings of your app, and restart it (Node 18 or newer):

```json
{
  "mcpServers": {
    "startups": {
      "command": "npx",
      "args": ["-y", "https://yigitmeteozcan.github.io/startups/mcp.tgz"]
    }
  }
}
```

### VS Code

Add this to `.vscode/mcp.json` in your project:

```json
{
  "servers": {
    "startups": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "https://yigitmeteozcan.github.io/startups/mcp.tgz"]
    }
  }
}
```

### claude.ai in a browser or on a phone

These can only use a server that is online all the time, and there is no public one yet. To host your own copy, run the same file with `--http` anywhere that gives you an https address (Node 18, about 250 MB of memory):

```bash
PORT=3333 node startups-mcp.js --http
```

Then add `https://your-address/mcp` as a custom connector in Claude's settings, without sign-in. It is read-only and keeps no data about anyone.

### What it can do

| Tool | What it answers |
|---|---|
| `search_startups` | Startups by words, accelerator, country, sector, year, status, hiring or recent funding |
| `get_startup` | One startup: facts, founders, known rounds, similar startups, investors with deals like it |
| `match_thesis` | Startups that fit a fund thesis in plain words, with the reasons |
| `find_investors` | Who backs a sector, country or stage in Europe, or the record of one investor |
| `funding_rounds` | European rounds since 2024 by company, investor, country, sector, stage or size |
| `likely_to_raise` | European startups by the odds of a new round in six months, with the reasons |
| `growing_fast` | Startups that grow fast and are not famous yet, each signal compared with startups of the same size |
| `founders_from` | Founders who say they worked at Google, Stripe, Palantir, Klarna, Peak and 150 others |
| `whats_new` | The last 7 or 30 days |
| `open_calls` | Upcoming hackathons and funding calls |
| `typical_round` | Is this round normal? The middle round and the quarters around it by stage, sector and country, and how many startups raise again |
| `trends` | How sectors, countries and round sizes are changing |

It only reads. The first question downloads the data (up to 27 MB) and keeps it in memory for three hours. Your questions go to your assistant and nowhere else: the server only downloads public files from GitHub, or from jsDelivr if GitHub doesn't answer. To work offline, clone the repository and run `node integrations/startups-mcp.js --data=/full/path/to/startups/data`.

Working on the server itself? Edit [`src/mcp.js`](../src/mcp.js), then run `npm run build:mcp`: it writes [`startups-mcp.js`](startups-mcp.js) and the two files to install.
