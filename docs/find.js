"use strict";
// Finding startups by name, and startups that look alike, from one small index
// (data/search.json) instead of the full dataset. Used by the command box and
// the startup pages in the browser, and by the build and the tests in Node.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./match.js"));
  else root.StartupFind = factory(root.ThesisMatch);
})(typeof self !== "undefined" ? self : this, (M) => {
  const TEXT = 90; // characters of description kept per startup
  const FIELDS = ["id", "name", "source", "country", "year", "themes", "known", "description"];

  const oneLine = (s) => String(s || "").replace(/\s+/g, " ").trim();
  function cut(s, n) {
    const t = oneLine(s);
    if (t.length <= n) return t;
    const at = t.lastIndexOf(" ", n - 1);
    return `${t.slice(0, at > n / 2 ? at : n - 1).replace(/[\s,.;:–-]+$/, "")}…`;
  }

  // ── The index file ──────────────────────────────────────────────────────────
  // Rows are arrays (see FIELDS); sources, countries and themes are positions in
  // the lists at the top, which keeps 31,000 startups under 1 MB on the wire.
  function build(companies) {
    const lists = { sources: [], countries: [], themes: [] };
    const seen = { sources: new Map(), countries: new Map(), themes: new Map() };
    const at = (key, v) => {
      if (!seen[key].has(v)) { seen[key].set(v, lists[key].length); lists[key].push(v); }
      return seen[key].get(v);
    };
    const startups = companies.map((c) => [
      c.id, c.name, at("sources", c.source), at("countries", c.country || ""), Number(c.year) || 0,
      [...M.themesOf(c.tags)].map((t) => at("themes", t)),
      c.isUnicorn || c.topCompany || c.status === "public" ? 1 : 0,
      cut(c.description, TEXT),
    ]);
    return { fields: FIELDS, ...lists, startups };
  }

  // ── Words ───────────────────────────────────────────────────────────────────
  const STOP = new Set(("the and for with that your you our their from into are its this can not all any has have how who what when where why will but more most than then them they his her was were been being " +
    "make makes making help helps helping using use used based one get gets new way ways via per across company companies startup startups platform business businesses people world first best leading solution solutions build builds building").split(" "));
  const stem = (w) => (w.length > 4 ? w.replace(/ies$/, "y").replace(/(?<!s)s$/, "") : w);
  const words = (s) => [...new Set((M.fold(s).match(/[\p{L}\p{N}]{3,}/gu) || []).filter((w) => !STOP.has(w)).map(stem))];

  function open(raw) {
    const rows = raw.startups.map(([id, name, s, c, year, themes, known, description]) => ({
      id, name, key: M.fold(name), source: raw.sources[s], country: raw.countries[c], year: year || "", themes: themes.map((t) => raw.themes[t]), known: known === 1, description,
    }));

    // Best name matches first; then startups that mention every word.
    function find(query, limit = 6) {
      const q = M.fold(query).replace(/\s+/g, " ").trim();
      if (!q) return [];
      const terms = q.split(" ");
      const out = [];
      for (const r of rows) {
        const k = r.key;
        let score = 0;
        if (k === q) score = 100;
        else if (k.startsWith(q)) score = 80;
        else if (k.includes(` ${q}`)) score = 60;
        else if (q.length > 2 && k.includes(q)) score = 45;
        else if (q.length > 2) {
          const text = r.text ||= `${k} ${M.fold(r.description)}`;
          if (terms.every((t) => text.includes(t))) score = terms.some((t) => k.includes(t)) ? 30 : 15;
        }
        if (score) out.push({ row: r, score: score + (r.known ? 9 : 0) - Math.min(8, k.length / 8) });
      }
      // The same company in two portfolios: where it went first comes first.
      const by = (a, b) => (a.row.key === b.row.key ? (a.row.year || 9999) - (b.row.year || 9999) : a.row.key < b.row.key ? -1 : 1);
      return out.sort((a, b) => b.score - a.score || by(a, b)).slice(0, limit);
    }

    // How rare each word and theme is: sharing "payroll" says more than "app".
    let rare = null;
    function weights() {
      if (rare) return rare;
      const n = new Map();
      for (const r of rows) {
        r.words = words(`${r.name} ${r.description}`);
        for (const w of r.words) n.set(w, (n.get(w) || 0) + 1);
        for (const t of r.themes) n.set(`#${t}`, (n.get(`#${t}`) || 0) + 1);
      }
      rare = (w) => Math.log(1 + rows.length / (1 + (n.get(w) || 0)));
      return rare;
    }

    // Startups that do something close to `c` (a company from the dataset).
    function similar(c, limit = 6) {
      const w = weights();
      const mine = new Set([...words(`${c.description || ""} ${(c.tags || []).join(" ")}`)]);
      const themes = new Set(M.themesOf(c.tags));
      const name = M.fold(c.name);
      const sum = (list) => list.reduce((s, x) => s + w(x) ** 2, 0);
      const mineText = Math.sqrt(sum([...mine])) || 1;
      const mineThemes = Math.sqrt(sum([...themes].map((t) => `#${t}`))) || 1;
      const out = [];
      for (const r of rows) {
        if (r.id === c.id || r.key === name) continue;
        const text = r.words.filter((x) => mine.has(x));
        const shared = r.themes.filter((t) => themes.has(t));
        if (!text.length && !shared.length) continue;
        const score = 0.62 * (sum(text) / (mineText * (Math.sqrt(sum(r.words)) || 1))) +
          0.28 * (sum(shared.map((t) => `#${t}`)) / (mineThemes * (Math.sqrt(sum(r.themes.map((t) => `#${t}`))) || 1))) +
          (r.country && r.country === c.country ? 0.05 : 0) + (r.year && Math.abs(r.year - Number(c.year)) <= 3 ? 0.03 : 0);
        if (score >= 0.2) out.push({ row: r, score, themes: shared });
      }
      return out.sort((a, b) => b.score - a.score).slice(0, limit);
    }

    return { rows, find, similar, size: rows.length };
  }

  // ── What somebody sees first ────────────────────────────────────────────────
  // Not the famous ones from 2012: first the startups that just joined an
  // accelerator or just raised, then the newest cohorts, one accelerator after
  // the other so that no single one fills the screen. Closed, sold and delisted
  // ones come last. Nothing is left out.
  const FRESH = 90; // days
  const OVER = new Set(["inactive", "acquired", "public"]);
  function freshest(companies, asOf) {
    const now = new Date(asOf || Date.now());
    const cut = new Date(now - FRESH * 86400000).toISOString().slice(0, 10);
    const young = now.getUTCFullYear() - 3;
    const rows = companies.map((c) => {
      const year = Number(c.year) || 0;
      const over = c.listed === false || c.isExit || OVER.has(c.status);
      const told = Boolean(c.description && c.website);
      const round = (c.rounds || [])[0];
      const since = over || !told ? "" : [c.newSince || "", round && year >= young ? round.date : ""].sort().pop();
      return { c, since: since >= cut ? since : "", group: since >= cut ? 1e6 : (over ? -1e5 : 0) + year * 2 + (told ? 1 : 0), turn: 0 };
    });
    rows.sort((a, b) => b.group - a.group || (a.since < b.since ? 1 : a.since > b.since ? -1 : 0));
    const turns = new Map();
    for (const r of rows) {
      const key = `${r.group}|${r.c.source}`;
      r.turn = turns.get(key) || 0;
      turns.set(key, r.turn + 1);
    }
    return rows.sort((a, b) => b.group - a.group || a.turn - b.turn).map((r) => r.c);
  }

  // A startup in two portfolios has two records (`sameAs`): the first one in the
  // list stands for both.
  function once(companies) {
    const seen = new Set();
    return companies.filter((c) => {
      for (const id of c.sameAs || []) if (id !== c.id && !seen.has(c.id)) seen.add(id);
      return !seen.has(c.id);
    });
  }

  // "What do you back?": one tap instead of a form. Ids of match.js themes.
  const PICKS = [["ai", "AI"], ["fintech", "Fintech"], ["health", "Health"], ["climate", "Climate"], ["devtools", "Developer tools"], ["robotics", "Robotics"], ["saas", "B2B software"], ["bio", "Biotech"], ["consumer", "Consumer"], ["defence", "Defence"]];
  // The startups that fit, best first; equally good ones keep their order.
  function fitting(companies, thesis, now) {
    const fits = M.matcher(M.clean(thesis), { now });
    return companies.map((c) => ({ c, r: fits(c) })).filter((x) => x.r).sort((a, b) => b.r.score - a.r.score).map((x) => x.c);
  }

  // "yc-stripe" -> "yc", to know which file holds a startup.
  function sourceOf(id) {
    return Object.keys(M.ACCELERATOR_NAMES).filter((s) => String(id).startsWith(`${s}-`)).sort((a, b) => b.length - a.length)[0] || "";
  }

  return { build, open, cut, words, sourceOf, freshest, fitting, once, PICKS, FIELDS };
});
