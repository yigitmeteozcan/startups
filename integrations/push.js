#!/usr/bin/env node
// Push startups into your own Airtable base, Notion database or monday.com
// board. One file, no dependencies, Node 18+:
//
//   curl -O https://raw.githubusercontent.com/yigitmeteozcan/startups/main/integrations/push.js
//
//   AIRTABLE_TOKEN=pat... node push.js --to=airtable --base=appXXXXXXXX --country=Turkey
//   NOTION_TOKEN=ntn_...  node push.js --to=notion --page=<page link> --source=yc --hiring
//   MONDAY_TOKEN=...      node push.js --to=monday --industry=Fintech --year-from=2024
//
// Run it again (or daily) and it only adds startups that are not there yet:
// rows are matched on the "Startup ID" column. Existing rows are left alone
// unless you pass --update, and "Pipeline stage" and any column you added
// yourself are never changed. Your token is read from the environment and
// sent only to the tool you are pushing to. See integrations/README.md.

"use strict";

const DATA_URL = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/all.json";
const SITE = "https://yigitmeteozcan.github.io/startups/";
const MATCH_URL = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/docs/match.js";
const DEFAULT_LIMIT = 500;
// monday.com releases a version every quarter and will reject requests without one.
const MONDAY_API_VERSION = "2026-10";

const HELP = `Push startups into Airtable, Notion or monday.com.

  node push.js --to=airtable --base=appXXXX [--table=Startups]          (AIRTABLE_TOKEN)
  node push.js --to=notion   --page=<link> | --database=<link>          (NOTION_TOKEN)
  node push.js --to=monday   [--board=<id>] [--board-name=<name>]       (MONDAY_TOKEN)

Filters (combine freely; commas mean "or"):
  --search=  --source=yc,sosv  --country=Turkey,Germany  --region=  --industry=Fintech
  --status=active,acquired,public,inactive  --year-from=  --year-to=  --since=YYYY-MM-DD
  --new-since=YYYY-MM-DD  --funded-since=YYYY-MM-DD
  --thesis="Seed-stage fintech in Turkey, no crypto"   (needs match.js next to this file)
  --hiring  --unicorn  --exit  --bcorp  --has-founders  --ids=yc-airbnb,yc-stripe

Options:
  --dry-run     show what would be added, without a token and without writing
  --update      also refresh the data columns of startups that are already there
  --limit=N     refuse to push more than N startups (default ${DEFAULT_LIMIT})
  --data=FILE   read a local all.json instead of downloading it

Build a filter visually at ${SITE} and copy the command from "Add to pipeline".`;

// ── Pipeline columns (same as docs/pipeline.js) ────────────────────────────

const SOURCE_LABELS = {
  techstars: "Techstars", yc: "Y Combinator", antler: "Antler", 500: "500 Global", ef: "Entrepreneur First",
  alchemist: "Alchemist", plugandplay: "Plug and Play", sosv: "SOSV (HAX, IndieBio)", speedrun: "a16z speedrun",
  itucekirdek: "İTÜ Çekirdek", sparklabs: "SparkLabs", founderinstitute: "Founder Institute",
  cdl: "Creative Destruction Lab", startx: "StartX", parallel18: "parallel18", era: "ERA",
  seedcamp: "Seedcamp", startmate: "Startmate", startupwiseguys: "Startup Wise Guys", jstartup: "J-Startup",
  iterative: "Iterative", surge: "Surge (Peak XV)", astanahub: "Astana Hub", platanus: "Platanus",
  baobab: "Baobab Network",
  startupchile: "Start-Up Chile",
  villageglobal: "Village Global",
  foundersfactory: "Founders Factory",
  catalonia: "Barcelona & Catalonia Startup Hub",
  sbir: "US SBIR awards",
  kima: "Kima Ventures",
  a16z: "Andreessen Horowitz",
  indexventures: "Index Ventures",
  northzone: "Northzone",
  svangel: "SV Angel",
  pointnine: "Point Nine",
  khosla: "Khosla Ventures",
  imec: "imec.istart",
  workup: "Workup (İş Bankası)", kworks: "KWORKS", lonca: "Lonca (Kuveyt Türk)", pilot: "PİLOT (Türk Telekom)", qnbeyond: "QNBEYOND", turkeyprograms: "More Turkish programs", turkeyraised: "Turkish startups with a round or exit", vc212: "212 and Simya VC",
  aef: "Alibaba Entrepreneurs Fund (HK)",
  zhenfund: "ZhenFund",
  miracleplus: "MiraclePlus",
  eic: "EIC Accelerator (EU)",
};
const STATUS = { active: "Active", inactive: "Inactive", acquired: "Acquired", public: "Public" };
const FIRST_STAGE = "To review";
const STAGES = [FIRST_STAGE, "Contacted", "In talks", "Won", "Passed"];
const ID_COLUMN = "Startup ID";
const STAGE_COLUMN = "Pipeline stage";

const url = (u) => (/^https?:\/\/[^\s]+$/i.test(String(u || "").trim()) ? String(u).trim() : "");
const text = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const option = (v) => text(v).replace(/\s*,\s*/g, " / ");
const people = (c) => (c.founders || []).filter((f) => f && f.name);
const signals = (c) =>
  [
    c.isUnicorn && "Unicorn",
    c.isHiring && c.listed !== false && "Hiring",
    c.topCompany && "Top YC company",
    c.isExit && "Exit",
    c.isBCorp && "B Corp",
    c.listed === false && "No longer listed",
  ].filter(Boolean);

// Latest known funding round: "Series A · €12M · 2026-03-11".
function lastRound(c) {
  const r = (c.rounds || [])[0];
  if (!r) return "";
  const short = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10);
  const n = Number(r.amountUsd || r.amountEur) || 0, sign = r.amountUsd ? "$" : "€";
  const size = !n ? "" : n >= 999.5e6 ? `${sign}${short(n / 1e9)}B` : n >= 999.5e3 ? `${sign}${short(n / 1e6)}M` : `${sign}${Math.max(1, Math.round(n / 1e3))}K`;
  return [text(r.stage) || "Funding round", size, text(r.date)].filter(Boolean).join(" · ");
}

const COLUMNS = [
  ["Company", "title", (c) => text(c.name)],
  [STAGE_COLUMN, "stage", () => FIRST_STAGE],
  ["Website", "url", (c) => url(c.website)],
  ["Description", "long", (c) => text(c.description)],
  ["Country", "select", (c) => option(c.country)],
  ["Location", "text", (c) => text(c.location)],
  ["Industries", "multi", (c) => (c.tags || []).map(option).filter(Boolean)],
  ["Accelerator", "select", (c) => option(SOURCE_LABELS[c.source] || c.source)],
  ["Program", "text", (c) => text(c.program)],
  ["Year", "number", (c) => Number(c.year) || ""],
  ["Company status", "select", (c) => STATUS[c.status] || ""],
  ["Signals", "multi", signals],
  ["Funding stage", "text", (c) => text(c.stage)],
  ["Last round", "text", lastRound],
  ["Total raised (USD)", "number", (c) => Number(c.totalRaised) || ""],
  ["Team size", "text", (c) => text(c.teamSize || c.teamSizeRange)],
  ["Founders", "long", (c) => people(c).map((f) => (f.role ? `${text(f.name)} (${text(f.role)})` : text(f.name))).join("; ")],
  ["Founder LinkedIn", "long", (c) => people(c).map((f) => url(f.linkedin)).filter(Boolean).join(" ")],
  ["Company LinkedIn", "url", (c) => url(c.social && c.social.linkedin)],
  [ID_COLUMN, "text", (c) => text(c.id)],
];

const toRow = (c) => Object.fromEntries(COLUMNS.map(([name, , get]) => [name, get(c)]));
const isEmpty = (v) => v === "" || v == null || (Array.isArray(v) && !v.length);

// ── Arguments and filters (same meaning as the REST API and the explorer) ──

function parseArgs(argv) {
  const out = {};
  for (const a of argv) {
    const m = /^--([a-z][a-z-]*)(?:=([\s\S]*))?$/i.exec(a);
    if (!m) throw new Error(`Unexpected argument "${a}". Options look like --country=Turkey (see --help).`);
    out[m[1].toLowerCase()] = m[2] === undefined ? true : m[2];
  }
  const known = new Set([
    "to", "base", "table", "page", "database", "board", "board-name", "search", "source", "country", "region", "industry",
    "status", "year-from", "year-to", "since", "new-since", "funded-since", "thesis", "hiring", "unicorn", "exit", "bcorp", "has-founders", "ids", "dry-run",
    "update", "limit", "data", "help",
  ]);
  // A mistyped filter must not silently push everything.
  for (const k of Object.keys(out)) if (!known.has(k)) throw new Error(`Unknown option --${k} (see --help).`);
  const flags = new Set(["hiring", "unicorn", "exit", "bcorp", "has-founders", "dry-run", "update", "help"]);
  for (const k of Object.keys(out)) {
    if (!flags.has(k) && (out[k] === true || out[k] === "")) throw new Error(`--${k} needs a value, e.g. --${k}=...`);
    if (flags.has(k) && out[k] !== true) out[k] = !/^(0|false|no)$/i.test(out[k]);
  }
  for (const k of ["year-from", "year-to", "limit"]) {
    if (out[k] !== undefined && !/^\d+$/.test(out[k])) throw new Error(`--${k} must be a number.`);
  }
  for (const k of ["since", "new-since", "funded-since"]) if (out[k] && !/^\d{4}-\d{2}-\d{2}$/.test(out[k])) throw new Error(`--${k} must look like 2026-12-01.`);
  return out;
}

function filterStartups(companies, a) {
  const list = (v) => String(v || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const has = (wanted, value) => !wanted.length || wanted.includes(String(value || "").toLowerCase());
  const terms = String(a.search || "").toLowerCase().split(/\s+/).filter(Boolean);
  const f = Object.fromEntries(["source", "country", "region", "industry", "status", "ids"].map((k) => [k, list(a[k])]));
  const from = a["year-from"] ? Number(a["year-from"]) : null;
  const to = a["year-to"] ? Number(a["year-to"]) : null;
  // "Engineering, Product and Design" is one industry, not two: a value that is
  // an industry as a whole is not split at its comma.
  const whole = String(a.industry || "").trim().toLowerCase();
  if (whole.includes(",") && companies.some((c) => (c.tags || []).some((t) => t.toLowerCase() === whole))) f.industry = [whole];
  const fits = a.thesis ? thesisFilter(a.thesis).fits : () => true;
  const found = companies.filter((c) => {
    if (f.ids.length && !f.ids.includes(String(c.id).toLowerCase())) return false;
    if (c.notStartup && !f.ids.length) return false; // a bank that supports the accelerator, a venture fund
    if (terms.length) {
      const hay = [
        c.name, (c.formerNames || []).join(" "), c.description, (c.tags || []).join(" "), c.location, c.country,
        c.region, c.program, c.source, (c.founders || []).map((p) => p && p.name).join(" "),
      ].filter(Boolean).join("\n").toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    if (!has(f.source, c.source) || !has(f.country, c.country) || !has(f.region, c.region) || !has(f.status, c.status)) return false;
    if (f.industry.length) {
      const tags = (c.tags || []).map((t) => t.toLowerCase());
      if (!f.industry.some((t) => tags.includes(t))) return false;
    }
    if (from != null || to != null) {
      const y = parseInt(c.year, 10);
      if (Number.isNaN(y) || (from != null && y < from) || (to != null && y > to)) return false;
    }
    if (a.hiring && !c.isHiring) return false;
    if (a.unicorn && !c.isUnicorn) return false;
    if (a.exit && !c.isExit) return false;
    if (a.bcorp && !c.isBCorp) return false;
    if (a["has-founders"] && !(c.founders || []).length) return false;
    if (a.since && !(c.firstSeen && c.firstSeen >= a.since)) return false;
    if (a["new-since"] && !(c.newSince && c.newSince >= a["new-since"])) return false;
    if (a["funded-since"] && !((c.rounds || [])[0] && c.rounds[0].date >= a["funded-since"])) return false;
    return fits(c);
  });
  if (f.ids.length) return found; // picked one by one
  // A startup that went through two accelerators has two records: one row is enough.
  const twins = new Set();
  return found.filter((c) => {
    if (twins.has(c.id)) return false;
    for (const id of c.sameAs || []) twins.add(id);
    return true;
  });
}

// --thesis uses the same matching as the website. It is read from a file on
// your disk, never downloaded and run behind your back.
function thesisFilter(thesis) {
  const M = ["./match.js", "../docs/match.js"].reduce((found, file) => {
    if (found) return found;
    try {
      return require(file);
    } catch (err) {
      if (err.code === "MODULE_NOT_FOUND") return null;
      throw err;
    }
  }, null);
  if (!M) throw new Error(`--thesis needs one more file next to push.js:\n  curl -O ${MATCH_URL}`);
  const read = M.readThesis(thesis);
  if (M.isEmpty(read.thesis)) throw new Error("Could not find a sector, country, stage or other filter in --thesis.");
  const fit = M.matcher(read.thesis);
  return { fits: (c) => !!fit(c), readAs: M.describe(read.thesis), notes: read.notes };
}

// ── HTTP with polite retries ────────────────────────────────────────────────

// Reads are retried on rate limits, server and network errors. Writes only on
// 429 ("not processed, slow down"): after any other failure the row may exist
// already, and running the script again picks up what is missing.
function makeClient({ fetchFn, sleep, headers, name, gapMs }) {
  return async function request(method, link, body, { read = method === "GET" } = {}) {
    for (let attempt = 0; ; attempt++) {
      let res;
      try {
        res = await fetchFn(link, {
          method,
          headers: { ...headers, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      } catch (err) {
        if (!read || attempt >= 3) throw new Error(`${name}: ${err.message}`);
        await sleep(2000 * (attempt + 1));
        continue;
      }
      const raw = await res.text();
      let json = null;
      try {
        json = raw ? JSON.parse(raw) : {};
      } catch (_) {
        json = null;
      }
      if (res.ok && json) {
        await sleep(gapMs);
        return json;
      }
      if (attempt < 5 && (res.status === 429 || (read && res.status >= 500))) {
        const wait = Number(res.headers.get("retry-after"));
        await sleep(wait > 0 ? wait * 1000 : res.status === 429 ? 30000 : 3000 * (attempt + 1));
        continue;
      }
      const e = json && (json.error || json);
      const detail = (e && (e.message || e.type || (typeof e === "string" && e) || json.message)) || raw.slice(0, 200);
      const err = new Error(`${name} answered ${res.status}: ${detail}${hint(name, res.status)}`);
      err.status = res.status;
      throw err;
    }
  };
}

function hint(name, status) {
  if (status === 401) return `\n  → Check ${name.split(".")[0].toUpperCase()}_TOKEN.`;
  if (name === "Airtable" && (status === 403 || status === 404)) {
    return "\n  → The token needs the scopes data.records:read, data.records:write, schema.bases:read and schema.bases:write, and access to this base.";
  }
  if (name === "Notion" && (status === 403 || status === 404)) {
    return "\n  → Open the page or database in Notion, then ••• → Connections → add your integration.";
  }
  return "";
}

const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
const choicesIn = (rows, col, max) => [...new Set(rows.flatMap((r) => r[col]).filter((v) => !isEmpty(v)))].slice(0, max);
// Data columns only: what --update may touch.
const withoutStage = (row) => Object.fromEntries(Object.entries(row).filter(([k]) => k !== STAGE_COLUMN));

// Every target implements:
//   prepare(rows)    find or create the table and its missing columns
//   existing()       Map(startup id -> record id)
//   create(rows, done) / update([{ recordId, row }], done)

// ── Airtable ────────────────────────────────────────────────────────────────

function airtable({ args, token, http }) {
  if (!/^app[a-zA-Z0-9]+$/.test(args.base || "")) throw new Error("Airtable needs --base=appXXXXXXXX (it is in the base's link).");
  const request = http({ name: "Airtable", gapMs: 220, headers: { Authorization: `Bearer ${token}` } });
  const api = "https://api.airtable.com/v0";
  const tableName = args.table || "Startups";
  let table = null;
  const field = (kind, name, rows) => {
    const choices = (list) => ({ choices: list.map((n) => ({ name: n })) });
    if (kind === "stage") return { name, type: "singleSelect", options: choices(STAGES) };
    if (kind === "url") return { name, type: "url" };
    if (kind === "long") return { name, type: "multilineText" };
    if (kind === "number") return { name, type: "number", options: { precision: 0 } };
    const found = kind === "select" || kind === "multi" ? choicesIn(rows, name, 100) : [];
    if (found.length) return { name, type: kind === "select" ? "singleSelect" : "multipleSelects", options: choices(found) };
    return { name, type: "singleLineText" };
  };
  const cells = (row) => {
    const out = {};
    for (const [name, value] of Object.entries(row)) {
      if (isEmpty(value)) continue;
      const type = (table.fields.find((f) => f.name === name) || {}).type;
      out[name] = Array.isArray(value) && type !== "multipleSelects" ? value.join(", ") : value;
    }
    return out;
  };
  const link = () => `${api}/${args.base}/${table.id}`;
  return {
    where: () => `https://airtable.com/${args.base}/${table.id}`,
    async prepare(rows) {
      const { tables } = await request("GET", `${api}/meta/bases/${args.base}/tables`);
      table = tables.find((t) => t.name === tableName || t.id === tableName);
      if (!table) {
        table = await request("POST", `${api}/meta/bases/${args.base}/tables`, {
          name: tableName,
          description: `Startups from ${SITE}`,
          fields: COLUMNS.map(([name, kind]) => field(kind, name, rows)),
        });
        return `created the table "${tableName}"`;
      }
      const missing = COLUMNS.filter(([name]) => !table.fields.some((f) => f.name === name));
      for (const [name, kind] of missing) {
        table.fields.push(await request("POST", `${api}/meta/bases/${args.base}/tables/${table.id}/fields`, field(kind, name, rows)));
      }
      return missing.length ? `added ${missing.length} columns to "${tableName}"` : `using the table "${tableName}"`;
    },
    async existing() {
      const found = new Map();
      let offset = "";
      do {
        const q = new URLSearchParams({ pageSize: "100", "fields[]": ID_COLUMN });
        if (offset) q.set("offset", offset);
        const page = await request("GET", `${link()}?${q}`);
        for (const r of page.records) if (r.fields[ID_COLUMN]) found.set(String(r.fields[ID_COLUMN]), r.id);
        offset = page.offset || "";
      } while (offset);
      return found;
    },
    async create(rows, done) {
      for (const part of chunk(rows, 10)) {
        // typecast lets Airtable add select options it has not seen yet.
        await request("POST", link(), { typecast: true, records: part.map((r) => ({ fields: cells(r) })) });
        done(part.length);
      }
    },
    async update(pairs, done) {
      for (const part of chunk(pairs, 10)) {
        await request("PATCH", link(), {
          typecast: true,
          records: part.map((p) => ({ id: p.recordId, fields: cells(withoutStage(p.row)) })),
        });
        done(part.length);
      }
    },
  };
}

// ── Notion ──────────────────────────────────────────────────────────────────

// "https://www.notion.so/me/My-Page-<32 hex>?v=..." or a bare id -> the id.
function notionId(v) {
  const m = /[0-9a-f]{32}$/i.exec(String(v || "").split(/[?#]/)[0].replace(/-/g, ""));
  if (!m) throw new Error(`"${v}" does not look like a Notion link or id.`);
  return m[0];
}

function notion({ args, token, http }) {
  if (!args.page && !args.database) throw new Error("Notion needs --page=<page link> (a database is created there) or --database=<database link>.");
  const request = http({
    name: "Notion",
    gapMs: 350,
    headers: { Authorization: `Bearer ${token}`, "Notion-Version": "2025-09-03" },
  });
  const api = "https://api.notion.com/v1";
  let database = null;
  let sourceId = "";
  let props = {}; // name -> type in the database
  let titleName = "Company";
  const schema = (kind, name, rows) => {
    const options = (list) => ({ options: list.map((n) => ({ name: n.slice(0, 100) })) });
    if (kind === "title") return { title: {} };
    if (kind === "stage") return { select: options(STAGES) };
    if (kind === "select") return { select: options(choicesIn(rows, name, 100)) };
    if (kind === "multi") return { multi_select: options(choicesIn(rows, name, 100)) };
    if (kind === "url") return { url: {} };
    if (kind === "number") return { number: {} };
    return { rich_text: {} };
  };
  // Write each value in whatever type the column has; skip types we can't fill.
  const cells = (row) => {
    const out = {};
    for (const [name, value] of Object.entries(row)) {
      if (isEmpty(value)) continue;
      const target = name === "Company" ? titleName : name;
      const s = (Array.isArray(value) ? value.join(", ") : String(value)).slice(0, 2000);
      const rich = [{ type: "text", text: { content: s } }];
      const type = props[target];
      if (type === "title") out[target] = { title: rich };
      else if (type === "rich_text") out[target] = { rich_text: rich };
      else if (type === "url") out[target] = { url: s };
      else if (type === "number" && typeof value === "number") out[target] = { number: value };
      else if (type === "select") out[target] = { select: { name: s.replace(/,/g, " / ").slice(0, 100) } };
      else if (type === "multi_select") out[target] = { multi_select: [].concat(value).map((n) => ({ name: String(n).replace(/,/g, " / ").slice(0, 100) })) };
    }
    return out;
  };
  const readProps = (p) => {
    props = Object.fromEntries(Object.entries(p).map(([name, def]) => [name, def.type]));
    titleName = Object.keys(props).find((n) => props[n] === "title") || "Company";
  };
  const plain = (p) => ((p && (p.rich_text || p.title)) || []).map((t) => t.plain_text || (t.text && t.text.content) || "").join("");
  return {
    where: () => (database.url ? `${database.url}` : `database ${database.id}`),
    async prepare(rows) {
      if (args.database) {
        database = await request("GET", `${api}/databases/${notionId(args.database)}`);
      } else {
        database = await request("POST", `${api}/databases`, {
          parent: { type: "page_id", page_id: notionId(args.page) },
          title: [{ type: "text", text: { content: "Startup pipeline" } }],
          initial_data_source: { properties: Object.fromEntries(COLUMNS.map(([name, kind]) => [name, schema(kind, name, rows)])) },
        });
      }
      sourceId = ((database.data_sources || [])[0] || {}).id;
      if (!sourceId) throw new Error("Notion: that database has no data source this integration can see.");
      readProps((await request("GET", `${api}/data_sources/${sourceId}`)).properties);
      const missing = COLUMNS.filter(([name, kind]) => kind !== "title" && !props[name]);
      if (missing.length) {
        const body = { properties: Object.fromEntries(missing.map(([name, kind]) => [name, schema(kind, name, rows)])) };
        readProps((await request("PATCH", `${api}/data_sources/${sourceId}`, body)).properties);
      }
      if (!args.database) return `created the database "Startup pipeline"\n  Next time use --database=${database.id} so it adds to this one`;
      return missing.length ? `added ${missing.length} columns to your database` : "using your database";
    },
    async existing() {
      const found = new Map();
      let cursor;
      do {
        const body = { page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) };
        const page = await request("POST", `${api}/data_sources/${sourceId}/query`, body, { read: true });
        for (const r of page.results) {
          const id = plain((r.properties || {})[ID_COLUMN]).trim();
          if (id) found.set(id, r.id);
        }
        cursor = page.has_more ? page.next_cursor : null;
      } while (cursor);
      return found;
    },
    async create(rows, done) {
      for (const r of rows) {
        await request("POST", `${api}/pages`, { parent: { type: "data_source_id", data_source_id: sourceId }, properties: cells(r) });
        done(1);
      }
    },
    async update(pairs, done) {
      for (const p of pairs) {
        await request("PATCH", `${api}/pages/${p.recordId}`, { properties: cells(withoutStage(p.row)) });
        done(1);
      }
    },
  };
}

// ── monday.com ──────────────────────────────────────────────────────────────

function monday({ args, token, http, sleep }) {
  if (args.board && !/^\d+$/.test(args.board)) throw new Error("--board must be the number at the end of the board's link.");
  const request = http({ name: "monday", gapMs: 250, headers: { Authorization: token, "API-Version": MONDAY_API_VERSION } });
  // GraphQL errors arrive with HTTP 200; complexity / rate limits say how long to wait.
  async function gql(query, variables, read = false) {
    for (let attempt = 0; ; attempt++) {
      const res = await request("POST", "https://api.monday.com/v2", { query, variables }, { read });
      const errors = res.errors || (res.error_message ? [{ message: res.error_message, extensions: { code: res.error_code } }] : []);
      if (!errors.length) return res.data;
      const ext = errors[0].extensions || {};
      if (attempt < 5 && /complexity|rate.?limit|concurrency/i.test(`${ext.code} ${errors[0].message}`)) {
        await sleep(1000 * (Number(ext.retry_in_seconds) || 30));
        continue;
      }
      throw new Error(`monday.com: ${errors[0].message}`);
    }
  }
  const TYPE = { stage: "status", url: "link", long: "long_text", number: "numbers" };
  let board = null;
  const column = (name) => board.columns.find((c) => c.title === name);
  const cells = (row) => {
    const out = {};
    for (const [name, value] of Object.entries(row)) {
      const col = name === "Company" ? null : column(name);
      if (!col || isEmpty(value)) continue;
      const s = Array.isArray(value) ? value.join(", ") : String(value);
      if (col.type === "status") out[col.id] = { label: s.slice(0, 30) };
      else if (col.type === "link") out[col.id] = { url: s, text: s.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") };
      else if (col.type === "long_text") out[col.id] = { text: s.slice(0, 2000) };
      else if (["text", "numbers"].includes(col.type)) out[col.id] = s;
    }
    return JSON.stringify(out);
  };
  const itemName = (row) => (row.Company || row[ID_COLUMN]).slice(0, 255);
  return {
    where: () => board.url || `board ${board.id}`,
    async prepare() {
      let created = false;
      if (args.board) {
        const { boards } = await gql("query ($ids: [ID!]) { boards(ids: $ids) { id url columns { id title type } } }", { ids: [args.board] }, true);
        board = boards && boards[0];
        if (!board) throw new Error(`monday.com: no board ${args.board} that this token can see.`);
      } else {
        const name = args["board-name"] || "Startup pipeline";
        const made = await gql(
          "mutation ($name: String!) { create_board(board_name: $name, board_kind: private) { id url columns { id title type } } }",
          { name }
        );
        board = made.create_board;
        created = true;
      }
      const missing = COLUMNS.filter(([name, kind]) => kind !== "title" && !column(name));
      for (const [title, kind] of missing) {
        const made = await gql(
          "mutation ($board: ID!, $title: String!, $type: ColumnType!) { create_column(board_id: $board, title: $title, column_type: $type) { id title type } }",
          { board: board.id, title, type: TYPE[kind] || "text" }
        );
        board.columns.push(made.create_column);
      }
      if (created) return `created a private board\n  Next time use --board=${board.id} so it adds to this one`;
      return missing.length ? `added ${missing.length} columns to your board` : "using your board";
    },
    async existing() {
      const found = new Map();
      const col = column(ID_COLUMN).id;
      const fields = "cursor items { id column_values(ids: $cols) { text } }";
      let page = (await gql(
        `query ($ids: [ID!], $cols: [String!]) { boards(ids: $ids) { items_page(limit: 500) { ${fields} } } }`,
        { ids: [board.id], cols: [col] }, true
      )).boards[0].items_page;
      for (;;) {
        for (const it of page.items) {
          const id = ((it.column_values[0] || {}).text || "").trim();
          if (id) found.set(id, it.id);
        }
        if (!page.cursor) return found;
        page = (await gql(
          `query ($cursor: String!, $cols: [String!]) { next_items_page(limit: 500, cursor: $cursor) { ${fields} } }`,
          { cursor: page.cursor, cols: [col] }, true
        )).next_items_page;
      }
    },
    async create(rows, done) {
      for (const r of rows) {
        await gql(
          "mutation ($board: ID!, $name: String!, $values: JSON!) { create_item(board_id: $board, item_name: $name, column_values: $values, create_labels_if_missing: true) { id } }",
          { board: board.id, name: itemName(r), values: cells(r) }
        );
        done(1);
      }
    },
    async update(pairs, done) {
      for (const p of pairs) {
        await gql(
          "mutation ($board: ID!, $item: ID!, $values: JSON!) { change_multiple_column_values(board_id: $board, item_id: $item, column_values: $values, create_labels_if_missing: true) { id } }",
          { board: board.id, item: p.recordId, values: cells(withoutStage(p.row)) }
        );
        done(1);
      }
    },
  };
}

const TARGETS = {
  airtable: { make: airtable, env: "AIRTABLE_TOKEN", get: "https://airtable.com/create/tokens" },
  notion: { make: notion, env: "NOTION_TOKEN", get: "https://www.notion.so/my-integrations" },
  monday: { make: monday, env: "MONDAY_TOKEN", get: "monday.com → your avatar → Developers → API token" },
};

// ── Main ────────────────────────────────────────────────────────────────────

async function run(argv, { env = process.env, fetchFn = fetch, log = console.log, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const args = parseArgs(argv);
  if (args.help || !argv.length) {
    log(HELP);
    return { added: 0, updated: 0, skipped: 0 };
  }
  const target = TARGETS[String(args.to || "").toLowerCase()];
  if (!target) throw new Error("Say where to push: --to=airtable, --to=notion or --to=monday. (For Google Sheets see integrations/README.md.)");
  const token = env[target.env];
  if (!token && !args["dry-run"]) throw new Error(`Set ${target.env} first. Get a token at ${target.get}`);

  let companies;
  if (args.data) {
    companies = JSON.parse(require("fs").readFileSync(args.data, "utf8"));
  } else {
    log("Downloading the startup dataset...");
    const res = await fetchFn(DATA_URL);
    if (!res.ok) throw new Error(`Could not download the dataset (HTTP ${res.status}).`);
    companies = await res.json();
  }

  if (args.thesis) {
    const { readAs, notes } = thesisFilter(args.thesis);
    log(`Thesis read as: ${readAs}`);
    for (const n of notes) log(`  Note: ${n}.`);
  }
  const rows = filterStartups(companies, args).map(toRow).filter((r) => r.Company && r[ID_COLUMN]);
  log(`${rows.length.toLocaleString("en-US")} startups match.`);
  if (!rows.length) return { added: 0, updated: 0, skipped: 0 };
  const limit = Number(args.limit || DEFAULT_LIMIT);

  if (args["dry-run"]) {
    for (const r of rows.slice(0, 10)) log(`  ${[r.Company, r.Country, r.Accelerator, r.Website].filter(Boolean).join(" · ")}`);
    if (rows.length > 10) log(`  … and ${(rows.length - 10).toLocaleString("en-US")} more`);
    if (rows.length > limit) log(`That is over the limit of ${limit}: narrow the filters or pass --limit=${rows.length}.`);
    log("Dry run: nothing was sent.");
    return { added: 0, updated: 0, skipped: 0, wouldAdd: rows.length };
  }
  if (rows.length > limit) {
    throw new Error(`That is more than ${limit}. Narrow the filters, or pass --limit=${rows.length} if you really want them all.`);
  }

  const http = (opts) => makeClient({ fetchFn, sleep, ...opts });
  const t = target.make({ args, token, http, sleep });
  log(`→ ${args.to}: ${await t.prepare(rows)}`);
  const existing = await t.existing();
  const fresh = rows.filter((r) => !existing.has(r[ID_COLUMN]));
  const known = rows.filter((r) => existing.has(r[ID_COLUMN]));
  const progress = (total, verb) => {
    let n = 0;
    return (k) => {
      const before = n;
      n += k;
      if (n === total || Math.floor(n / 50) > Math.floor(before / 50)) log(`  ${verb} ${n}/${total}`);
    };
  };
  await t.create(fresh, progress(fresh.length, "added"));
  if (args.update && known.length) {
    await t.update(known.map((row) => ({ recordId: existing.get(row[ID_COLUMN]), row })), progress(known.length, "updated"));
  }
  const updated = args.update ? known.length : 0;
  log(`✅ ${fresh.length} added, ${updated} updated, ${known.length - updated} already there.\n   ${t.where()}`);
  return { added: fresh.length, updated, skipped: known.length - updated };
}

module.exports = { run, parseArgs, filterStartups, toRow, notionId, COLUMNS, SOURCE_LABELS, STAGES };

if (require.main === module) {
  run(process.argv.slice(2)).catch((err) => {
    console.error(`\n❌ ${err.message}`);
    process.exit(1);
  });
}
