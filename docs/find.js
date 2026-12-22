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
  // the lists at the top, which keeps 28,000 startups under 1 MB on the wire.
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
      return out.sort((a, b) => b.score - a.score || (a.row.key < b.row.key ? -1 : 1)).slice(0, limit);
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

  // "yc-stripe" -> "yc", to know which file holds a startup.
  function sourceOf(id) {
    return Object.keys(M.ACCELERATOR_NAMES).filter((s) => String(id).startsWith(`${s}-`)).sort((a, b) => b.length - a.length)[0] || "";
  }

  return { build, open, cut, words, sourceOf, FIELDS };
});
