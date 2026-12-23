// The "pipeline" layout: one row per startup with the columns people need in a
// deal-flow / sales pipeline, in an order that reads well in Google Sheets,
// Airtable, Notion and monday.com. Used by the explorer (browser global
// `StartupPipeline`) and by the dataset writer (require). integrations/push.js
// and integrations/google-sheets.gs are standalone files with the same
// columns; test/integrations.test.js keeps the three in step.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.StartupPipeline = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const STATUS = { active: "Active", inactive: "Inactive", acquired: "Acquired", public: "Public" };
  const FIRST_STAGE = "To review";

  // Only real web links end up in link columns.
  const url = (u) => (/^https?:\/\/[^\s]+$/i.test(String(u || "").trim()) ? String(u).trim() : "");
  const text = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
  // Airtable and Notion split multi-select values on commas.
  const option = (v) => text(v).replace(/\s*,\s*/g, " / ");
  const people = (c) => (c.founders || []).filter((f) => f && f.name);

  function signals(c) {
    return [
      c.isUnicorn && "Unicorn",
      c.isHiring && c.listed !== false && "Hiring",
      c.topCompany && "Top YC company",
      c.isExit && "Exit",
      c.isBCorp && "B Corp",
      c.listed === false && "No longer listed",
    ].filter(Boolean);
  }

  // Latest known funding round: "Series A · €12M · 2026-03-11".
  function lastRound(c) {
    const r = (c.rounds || [])[0];
    if (!r) return "";
    const short = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10);
    const n = Number(r.amountUsd || r.amountEur) || 0, sign = r.amountUsd ? "$" : "€";
    const size = !n ? "" : n >= 999.5e6 ? `${sign}${short(n / 1e9)}B` : n >= 999.5e3 ? `${sign}${short(n / 1e6)}M` : `${sign}${Math.max(1, Math.round(n / 1e3))}K`;
    return [text(r.stage) || "Funding round", size, text(r.date)].filter(Boolean).join(" · ");
  }

  // "Company status" (not "Status"): many boards have a Status column of their
  // own that must not be written to.
  // [column, kind, value]. Kinds tell each tool which column type to use.
  // "Pipeline stage" belongs to the user: it is filled in once and never
  // overwritten. "Startup ID" is what keeps re-imports free of duplicates.
  const COLUMNS = [
    ["Company", "title", (c) => text(c.name)],
    ["Pipeline stage", "stage", () => FIRST_STAGE],
    ["Website", "url", (c) => url(c.website)],
    ["Description", "long", (c) => text(c.description)],
    ["Country", "select", (c) => option(c.country)],
    ["Location", "text", (c) => text(c.location)],
    ["Industries", "multi", (c) => (c.tags || []).map(option).filter(Boolean)],
    ["Accelerator", "select", (c, label) => option(label(c.source))],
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
    ["Startup ID", "text", (c) => text(c.id)],
  ];
  const HEADERS = COLUMNS.map((c) => c[0]);

  // Flat cells (lists joined with commas), in HEADERS order.
  function toCells(c, label = (s) => s) {
    return COLUMNS.map(([, , get]) => {
      const v = get(c, label);
      return Array.isArray(v) ? v.join(", ") : v;
    });
  }

  // Cells starting with = + - @ are run as formulas by spreadsheet apps; the
  // data is scraped from third-party sites, so neutralize them.
  const safe = (v) => {
    const s = String(v == null ? "" : v);
    return /^[=+\-@\t\r]/.test(s) && !/^-+$/.test(s.trim()) ? `'${s}` : s;
  };

  function toCsv(companies, label) {
    const cell = (v) => {
      const s = safe(v);
      return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return [HEADERS, ...companies.map((c) => toCells(c, label))].map((r) => r.map(cell).join(",")).join("\r\n");
  }

  // Tab-separated text for pasting straight into a spreadsheet grid. toCells
  // already collapsed tabs and line breaks.
  function toTsv(companies, label) {
    return [HEADERS, ...companies.map((c) => toCells(c, label))].map((r) => r.map(safe).join("\t")).join("\n");
  }

  function toObjects(companies, label) {
    return companies.map((c) => Object.fromEntries(toCells(c, label).map((v, i) => [HEADERS[i], v])));
  }

  return { COLUMNS, HEADERS, FIRST_STAGE, toCells, toCsv, toTsv, toObjects };
});
