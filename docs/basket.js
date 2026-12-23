"use strict";
// One selection for the whole site: what is ticked among the startups stays
// selected on the technoparks page, and the other way round. Each list hands over
// a short card of what it ticks (name, website, country…), so any page can show
// and export everything together. Kept in this tab only, nothing is sent.

(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Basket = api;
})(typeof self !== "undefined" ? self : this, (root) => {
  const KEY = "startups:basket";
  const MOST = 3000; // cards carried from one page to the others: about 1 MB
  // page -> [title, one, many, address]
  const SECTIONS = {
    startups: ["Startups", "startup", "startups", "./"],
    parks: ["Technoparks", "technopark company", "technopark companies", "parks.html"],
    funding: ["Funding rounds", "funding round", "funding rounds", "funding.html"],
    raise: ["Raise radar", "startup from the radar", "startups from the radar", "raise.html"],
    thesis: ["Thesis match", "thesis match", "thesis matches", "thesis.html"],
    alumni: ["Founder mafias", "founder", "founders", "alumni.html"],
    investors: ["Investors", "investor", "investors", "investors.html"],
  };
  const FIELDS = ["name", "about", "website", "country", "city", "sector", "since", "people", "linkedin", "raised", "amountEur", "from", "link", "id"];
  const COLUMNS = [
    ["Section", (x) => x.section, "What"], ["Name", (x) => x.name, "What"], ["Description", (x) => x.about, "What"], ["Website", (x) => x.website, "Links"],
    ["Country", (x) => x.country, "What"], ["City", (x) => x.city, "What"], ["Sector", (x) => x.sector, "What"], ["Since", (x) => x.since, "What"],
    ["Founders", (x) => x.people, "What"], ["LinkedIn", (x) => x.linkedin, "Links"], ["Last raised", (x) => x.raised, "Money"], ["Amount (EUR)", (x) => x.amountEur, "Money"],
    ["Accelerator, park or source", (x) => x.from, "What"], ["Link", (x) => x.link, "Links"], ["ID", (x) => x.id, "What"],
  ];

  // A startup of ours as a card. The page adds what only it knows (which accelerator).
  const SITE = "https://yigitmeteozcan.github.io/startups/";
  const startup = (c) => {
    const people = (c.founders || []).filter((f) => f && f.name), round = (c.rounds || [])[0] || {};
    return { id: c.id, name: c.name, about: c.description, website: c.website, country: c.country, city: c.location && c.location !== c.country ? c.location : "", sector: (c.tags || c.industries || []).slice(0, 4), since: c.year,
      people: people.map((f) => f.name), linkedin: [(c.social || {}).linkedin, ...people.map((f) => f.linkedin)].filter(Boolean).join(" "), raised: round.date, amountEur: round.amountEur, link: c.id && `${SITE}startup.html?id=${encodeURIComponent(c.id)}` };
  };
  const OURS = ["startups", "raise", "thesis"]; // pages whose rows are startups with an id of ours

  const blank = (v) => v == null || v === "" || v === false || (Array.isArray(v) && !v.length);
  const card = (x) => Object.fromEntries(FIELDS.filter((k) => !blank(x[k])).map((k) => [k, Array.isArray(x[k]) ? x[k].filter(Boolean).join("; ") : x[k]]));

  // What is kept, cleaned: { page: { n, cards: { key: card } } }
  function clean(raw) {
    const out = {};
    for (const page of Object.keys(SECTIONS)) {
      const s = raw && raw[page];
      if (!s || typeof s !== "object" || !(Number(s.n) > 0)) continue;
      out[page] = { n: Number(s.n), cards: s.cards && typeof s.cards === "object" ? s.cards : {} };
    }
    return out;
  }
  // The new state of one page. `items` are what is ticked there now, as far as the
  // page knows them; for a key it doesn't know (yet), the old card stays.
  function put(state, page, keys, items, toCard) {
    const next = { ...state };
    if (!keys.length) { delete next[page]; return next; }
    const old = (state[page] || { cards: {} }).cards;
    const others = Object.entries(state).reduce((n, [p, s]) => n + (p === page ? 0 : Object.keys(s.cards).length), 0);
    const cards = {};
    if (keys.length + others <= MOST) for (const k of keys) { const x = items.get(k); if (x) cards[k] = card(toCard(x)); else if (old[k]) cards[k] = old[k]; }
    next[page] = { n: keys.length, cards };
    return next;
  }

  const counts = (state, but) => Object.entries(state).filter(([p]) => p !== but).map(([page, s]) => ({ page, n: s.n, carried: Object.keys(s.cards).length }));
  const total = (state, but) => counts(state, but).reduce((n, x) => n + x.n, 0);
  const words = (list) => list.map(({ page, n }) => `${n.toLocaleString("en")} ${SECTIONS[page][n === 1 ? 1 : 2]}`);

  // Everything in one list, each thing once: a startup ticked on two pages is one row that names both.
  function rows(state) {
    const out = [], seen = new Map();
    for (const page of Object.keys(SECTIONS)) for (const c of Object.values((state[page] || { cards: {} }).cards)) {
      const same = c.id && OURS.includes(page) ? c.id : "";
      const first = same && seen.get(same);
      if (first) {
        if (!first.section.split("; ").includes(SECTIONS[page][0])) first.section += `; ${SECTIONS[page][0]}`;
        for (const k of FIELDS) if (blank(first[k]) && !blank(c[k])) first[k] = c[k];
        continue;
      }
      const row = { section: SECTIONS[page][0], ...c, ...(same ? { ours: true } : {}) };
      if (same) seen.set(same, row);
      out.push(row);
    }
    return out;
  }

  // What a list page doesn't know about a startup (its website, its founders): from
  // the small files with whole records, just before it is shown or saved.
  async function ready(list) {
    const need = list.filter((x) => x.ours && !x.whole);
    if (!need.length || !root.Whole) return;
    const full = need.map((x) => ({ lean: true, id: x.id }));
    await root.Whole.whole(full);
    need.forEach((x, i) => { if (!full[i].lean) complete(x, full[i]); });
  }
  function complete(row, c) {
    const more = card(startup(c));
    for (const k of FIELDS) if (blank(row[k]) || (k === "linkedin" && more[k])) if (!blank(more[k])) row[k] = more[k];
    row.whole = true;
  }

  const api = { SECTIONS, COLUMNS, MOST, clean, put, counts, total, words, rows, startup, ready, complete };
  if (!root.sessionStorage && typeof module === "object") return api;

  // ── In the browser ──────────────────────────────────────────────────────────
  const read = () => { try { return clean(JSON.parse(sessionStorage.getItem(KEY))); } catch (_) { return {}; } };
  let state = read();
  const write = () => { try { if (Object.keys(state).length) sessionStorage.setItem(KEY, JSON.stringify(state)); else sessionStorage.removeItem(KEY); } catch (_) { /* full or private: lasts for this page */ } };
  addEventListener("pageshow", (e) => { if (e.persisted) { state = read(); dispatchEvent(new Event("basket")); } }); // back button: another page may have changed it
  return {
    ...api,
    get: () => state,
    set(page, keys, items, toCard) { state = put(state, page, keys, items, toCard); write(); },
    // Empties every page's selection; gives back a way to undo it.
    clear() {
      const before = {};
      try { for (const page of ["", ...Object.keys(SECTIONS)]) { const k = page ? `startups:ticked:${page}` : KEY, v = sessionStorage.getItem(k); if (v !== null) before[k] = v; sessionStorage.removeItem(k); } } catch (_) { /* private window */ }
      state = {};
      return () => { try { for (const [k, v] of Object.entries(before)) sessionStorage.setItem(k, v); } catch (_) { /* private window */ } state = read(); };
    },
  };
});
