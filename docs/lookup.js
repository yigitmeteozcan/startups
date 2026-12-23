"use strict";
// Reads a pasted list (names, websites, a few rows of a sheet) and finds each
// line among the startups. Used by check.html in the browser and by the tests in
// Node. It never guesses quietly: every answer says how it was found, and names
// that several startups share come back as a question.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./match.js"), require("./find.js"));
  else root.Lookup = factory(root.ThesisMatch, root.StartupFind);
})(typeof self !== "undefined" ? self : this, (M, F) => {
  const MAX = 2000; // lines
  const DAY = 86400000;
  const tight = (s) => M.fold(s).replace(/[^\p{L}\p{N}]/gu, "");
  const flat = (s) => String(s || "").replace(/\s+/g, " ").trim();

  // ── The pasted text ─────────────────────────────────────────────────────────
  const MAILBOX = /^(?:gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|pm|gmx|web|yandex|mail|qq|163)\.[a-z.]+$/;
  // Pages about a startup, not the startup's own site.
  const ELSEWHERE = /(?:^|\.)(?:linkedin|twitter|x|facebook|instagram|youtube|tiktok|crunchbase|pitchbook|dealroom|tracxn|wellfound|angel|ycombinator|producthunt|github|gitlab|medium|substack|notion|airtable|calendly|docsend|google|dropbox|linktr|apple|wikipedia|techcrunch|tech)\.(?:com|co|io|ee|eu|site|so|org)$/;
  // The name is in the address there: linkedin.com/company/acme, ycombinator.com/companies/acme.
  const PAGE = /(?:linkedin\.com\/company|ycombinator\.com\/companies|crunchbase\.com\/organization|wellfound\.com\/company|producthunt\.com\/products)\/([^/?#\s]+)/i;

  const NAMED = /^(?:company|startup|start-up|organi[sz]ation|account|portfolio company|deal|deal name|target|business|brand|şirket|firma|girişim|startup ismi|unternehmen|empresa|société|entreprise)(?:[ _-]*(?:name|adı|ismi))?$/i;
  const NAME = /^(?:name|ad|adı|isim|title)$/i;
  const SITE = /^(?:web ?-?site|website url|company website|web|url|site|domain|homepage|link|web sitesi)$/i;

  // One table, whatever separates its cells. Quotes may hold separators and line breaks.
  function cells(text, sep) {
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch;
      } else if (ch === '"' && !cell.trim()) { quoted = true; cell = ""; } else if (ch === sep) { row.push(cell); cell = ""; } else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else cell += ch;
    }
    row.push(cell);
    rows.push(row);
    return rows.map((r) => r.map(flat)).filter((r) => r.some(Boolean));
  }

  function separator(lines) {
    const some = lines.slice(0, 40);
    for (const sep of ["\t", ";", ","]) if (some.filter((l) => l.includes(sep)).length >= Math.max(1, some.length * 0.5)) return sep;
    return "";
  }

  // An address, an e-mail or a page about it: what it says about the startup.
  function readAddress(text) {
    const page = PAGE.exec(text);
    if (page) { let slug = page[1]; try { slug = decodeURIComponent(slug); } catch (_) { /* as typed */ } return { name: slug.replace(/[-_]+/g, " "), slug: true }; }
    const mail = /^[^\s@]+@([^\s@]+\.[a-z]{2,})$/i.exec(text);
    if (mail) return MAILBOX.test(mail[1].toLowerCase()) ? {} : { site: mail[1].toLowerCase() };
    const site = F.siteOf(text);
    return site ? (ELSEWHERE.test(site) ? {} : { site }) : null;
  }
  const isName = (t) => /\p{L}/u.test(t) && t.length <= 80 && !readAddress(t) && !/^(?:[€$£₺]|\d[\d.,\s/%-]*[kmb]?$)/i.test(t) && !/^\d{4}-\d\d-\d\d/.test(t);

  // "3. Acme (acme.io) – robots for farms" -> { name: "Acme", site: "acme.io" }
  function readLine(line) {
    let t = flat(line).replace(/^(?:[-*•–·▪►]|\(?\d{1,4}[.)]|\[[ x]?\])\s+/i, "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 $2").replace(/[*_`]{1,3}/g, "").replace(/^#+\s+/, "");
    const whole = readAddress(t);
    if (whole) return { name: whole.name || "", site: whole.site || "", typed: t };
    let site = "", name = "";
    t = t.replace(/\S+/g, (w) => {
      if (!/[.@]/.test(w)) return w;
      const word = w.replace(/^[(<[]+|[)>\],;:]+$/g, "");
      const a = /[\p{L}\p{N}]/u.test(word) && readAddress(word);
      if (!a) return w;
      if (a.site && !site) site = a.site;
      if (a.name && !name) name = a.name;
      return " ";
    });
    const said = flat(t.replace(/[(<[]\s*[)>\]]/g, " ").split(/\s+[-–—|:→]+\s+|\s*[(|]\s*|:\s+|\s+[-–—]+$|,\s/)[0]).replace(/[,;:–—-]+$/, "").trim();
    return { name: said.slice(0, 80) || name, site };
  }

  // -> { header, rows: [{ cells, text, name, site }], more }. `more`: lines beyond the limit.
  function parse(text) {
    const clean = String(text || "").replace(/\r\n?/g, "\n").replace(/[\u200b\ufeff]/g, "");
    const lines = clean.split("\n").filter((l) => l.trim());
    if (!lines.length) return { header: null, rows: [], more: 0 };
    let sep = separator(lines);
    // "Stripe, Airbnb, Lovable" on one line: every word is a line of its own.
    if (lines.length === 1 && (sep === "," || sep === ";")) {
      const parts = lines[0].split(sep).map(flat).filter(Boolean).filter((p) => !/^(?:inc|ltd|llc|gmbh|co|corp|s\.?a|a\.?ş)\.?$/i.test(p));
      return finish(null, parts.map((p) => ({ cells: [p], ...readLine(p) })));
    }
    const table = sep ? cells(clean, sep) : lines.map((l) => [flat(l)]);
    let nameAt = -1, siteAt = -1, header = null;
    const first = table[0];
    const named = first.findIndex((x) => NAMED.test(x)), name = first.findIndex((x) => NAME.test(x)), site = first.findIndex((x) => SITE.test(x));
    if (table.length > 1 && (named >= 0 || name >= 0 || site >= 0)) {
      header = table.shift();
      nameAt = named >= 0 ? named : name;
      siteAt = site;
    }
    return finish(header, table.map((r) => {
      if (r.length === 1) return { cells: r, ...readLine(r[0]) };
      const read = r.map((x) => readAddress(x));
      const own = siteAt >= 0 ? read[siteAt] : read.find((x) => x && x.site);
      const paged = read.find((x) => x && x.name);
      const label = nameAt >= 0 ? r[nameAt] : r.find(isName) || "";
      const l = label ? readLine(label) : { name: "", site: "" };
      return { cells: r, name: l.name || (paged && paged.name) || "", site: (own && own.site) || l.site || "" };
    }));
  }
  function finish(header, rows) {
    const seen = new Set();
    const all = rows.filter((r) => {
      const key = `${tight(r.name)}|${r.site}`, id = key === "|" ? r.cells.join("|") : key;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }).map((r) => ({ cells: r.cells, name: r.name, site: r.site, text: r.name || r.site || r.cells.filter(Boolean).slice(0, 3).join(" · ") }));
    return { header, rows: all.slice(0, MAX), more: Math.max(0, all.length - MAX) };
  }

  // ── Finding them ────────────────────────────────────────────────────────────
  const EXTRA = /(?:\s|-|\.)(?:inc|ltd|limited|llc|gmbh|corp|corporation|co|company|sa|sas|srl|bv|ab|as|oy|aş|a\.ş|labs?|ai|app|hq|io|com|technologies|technology|tech|software|systems|robotics|health|bio|therapeutics)\.?$/iu;
  function core(name) {
    let s = flat(name), next;
    while ((next = s.replace(EXTRA, "").replace(/[,.\s]+$/, "")) !== s && next.length > 2) s = next;
    return tight(s);
  }
  // "Matcha (fka Workback)": people write Matcha, or still Workback.
  function others(name) {
    const m = /^(.*?)\s*\(([^()]*)\)/.exec(name) || /^(.+?)()(?:,\s|\s[–|]\s|:\s).+/.exec(name) || /^(.+?)\s+(?:fka|dba)\s+(.+)$/i.exec(name);
    if (!m) return [];
    const inside = m[2].replace(/^(?:formerly|previously|former|legally|also)?\s*(?:known as)?\s*(?:(?:fka|pka|aka|dba|f\.?\/?k\.?\/?a|a\.?k\.?a|ex|prev|prior|was|fmr|by|acquired(?: by)?|acq)(?![a-z])[.:]*)?\s*[-:]?\s*/i, "");
    return [[m[1], "name"], ...inside.split(/\s*[/,]\s*/).map((n) => [n, "old"])].filter(([n]) => n && !/^(?:inc|ltd|llc|co|acquired|holdings|global|us)\.?$/i.test(n));
  }
  const push = (map, key, v) => { if (!key) return; const l = map.get(key); if (!l) map.set(key, [v]); else if (!l.includes(v)) l.push(v); };
  const known = (c) => (c.isUnicorn || c.topCompany || c.status === "public" ? 1 : 0);

  function index(companies) {
    const reps = F.once(companies);
    const first = new Map();
    for (const c of reps) { first.set(c.id, c); for (const id of c.sameAs || []) if (!first.has(id)) first.set(id, c); }
    const sites = new Map(), moved = new Map(), names = new Map(), old = new Map(), cores = new Map(), starts = new Map();
    for (const rec of companies) {
      const c = first.get(rec.id);
      if (!c) continue; // a partner or a fund, not a startup
      const site = F.siteOf(rec.website), key = tight(rec.name);
      if (site && !ELSEWHERE.test(site)) push(sites, site, c);
      if (rec.websiteMovedTo) push(moved, rec.websiteMovedTo, c);
      push(names, key, c);
      for (const [n, map] of others(rec.name)) if (tight(n).length > 2 && tight(n) !== key) push(map === "name" ? names : old, tight(n), c);
      if (rec.nameOriginal) push(names, tight(rec.nameOriginal), c);
      for (const n of rec.formerNames || []) push(old, tight(n), c);
      const k = core(rec.name);
      if (k.length > 2) push(cores, k, c);
      if (key.length > 4) push(starts, key.slice(0, 2), { key, c });
    }
    const best = (list) => [...list].sort((a, b) => known(b) - known(a) || (Number(b.year) || 0) - (Number(a.year) || 0));

    // -> { state: "found" | "ask" | "none", how, c, options }
    return (row) => {
      const key = tight(row.name);
      const theirs = (c) => F.siteOf(c.website) || c.websiteMovedTo || "";
      const found = (c, how) => ({ state: "found", how, c, options: [c] });
      const ask = (list, how) => ({ state: "ask", how, c: null, options: best(list).slice(0, 5) });
      if (row.site) {
        for (const [map, how] of [[sites, "website"], [moved, "website"]]) {
          const hits = map.get(row.site) || (row.site.split(".").length > 2 && map.get(row.site.split(".").slice(1).join("."))) || [];
          const same = hits.length > 1 && key ? hits.filter((c) => tight(c.name) === key) : hits;
          if (same.length === 1) return found(same[0], how);
          if (hits.length && hits.length < 6) return ask(hits, "website");
        }
      }
      if (key) {
        const same = names.get(key) || [];
        if (row.site) {
          // Their website is another one: somebody else with that name, or an old address.
          const blank = same.filter((c) => !theirs(c));
          if (same.length) return ask(blank.length === 1 && same.length === 1 ? blank : same, blank.length === same.length ? "name, no website here" : "name, other website");
        } else if (same.length === 1) return found(same[0], "name");
        else if (same.length) return ask(same, "name");
        const before = old.get(key) || [];
        if (before.length === 1 && !row.site) return found(before[0], "old name");
        if (before.length) return ask(before, "old name");
        const k = core(row.name), close = k.length > 2 ? cores.get(k) || [] : [];
        if (close.length && close.length < 5) return ask(close, "similar name");
        if (key.length > 5 && !row.site) {
          const typo = (starts.get(key.slice(0, 2)) || []).filter((x) => Math.abs(x.key.length - key.length) <= 1 && F.apart(x.key, key, 1) <= 1).map((x) => x.c);
          if (typo.length && typo.length < 4) return ask([...new Set(typo)], "one letter off");
        }
      } else if (row.site) {
        const same = names.get(tight(row.site)) || names.get(tight(row.site.split(".")[0])) || [];
        if (same.length && same.length < 5) return ask(same, "name, other website");
      }
      return { state: "none", how: "", c: null, options: [] };
    };
  }

  // ── What there is to say about one ──────────────────────────────────────────
  const YEAR = 365;
  const SIGNALS = [
    ["raised", "Raised in the last year"], ["soon", "May raise soon"], ["hiring", "Hiring"], ["sold", "Bought or listed"], ["gone", "Closed, or site gone"],
  ];
  function signals(c, now = Date.now()) {
    const out = [];
    const round = (c.rounds || [])[0];
    if (c.status === "acquired" || (c.isExit && c.status !== "public")) out.push({ kind: "sold", text: c.acquirer ? `Bought by ${c.acquirer}${c.acquiredYear ? `, ${c.acquiredYear}` : ""}` : c.status === "acquired" ? "Bought" : "Exited" });
    else if (c.status === "public") out.push({ kind: "sold", text: "On the stock market" });
    if (c.status === "inactive") out.push({ kind: "gone", text: "Closed" });
    else if (["parked", "down"].includes(c.websiteStatus)) out.push({ kind: "gone", text: "Website is gone" });
    if (round && now - Date.parse(round.date) <= YEAR * DAY) out.push({ kind: "raised", text: "Raised", round });
    const over = out.some((s) => s.kind === "gone" || s.kind === "sold");
    if (c.raiseSoon && !over) out.push({ kind: "soon", text: "May raise soon" });
    if (c.isHiring && c.status !== "inactive") out.push({ kind: "hiring", text: "Hiring" });
    return out;
  }

  return { parse, index, signals, SIGNALS, MAX, tight };
});
