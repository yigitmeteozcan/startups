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
  // the lists at the top, which keeps 39,000 startups under 1 MB on the wire.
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

  // ── Looking for one startup ─────────────────────────────────────────────────
  const tight = (s) => M.fold(s).replace(/[^\p{L}\p{N}]/gu, "");
  // "https://www.lovable.dev/pricing" -> "lovable.dev"; "" when it is no address.
  function siteOf(text) {
    const m = /^(?:https?:\/\/)?(?:www\.)?((?:[\p{L}\p{N}-]+\.)+\p{L}{2,})(?:[/?#:].*)?$/iu.exec(String(text || "").trim());
    return m ? m[1].toLowerCase() : "";
  }
  // How well a name fits what was typed. 4: this one. 3: its old name or a founder.
  // 2: the name starts with it. 1: each word starts a word of the name. 0: not the name.
  function closeness(c, query) {
    const site = siteOf(query);
    if (site && siteOf(c.website) === site) return 4;
    if (site && c.websiteMovedTo === site) return 3;
    const q = M.fold(query).replace(/\s+/g, " ").trim(), t = tight(query);
    if (!t) return 0;
    const name = M.fold(c.name);
    if (tight(name) === t) return 4;
    if ([c.nameOriginal, ...(c.formerNames || [])].some((n) => n && tight(n) === t) || (t.length > 5 && (c.founders || []).some((f) => f && tight(f.name) === t))) return 3;
    if (name.startsWith(q)) return 2;
    const words = name.split(/[^\p{L}\p{N}]+/u);
    return q.split(" ").every((w) => words.some((x) => x.startsWith(w))) ? 1 : 0;
  }
  // Somebody who types a name wants that startup on top. A word that starts many
  // names ("solar") is a topic: then only the startup called exactly that goes up.
  const MANY = 12;
  function namedFirst(list, query) {
    const near = new Map();
    for (const c of list) { const n = closeness(c, query); if (n) near.set(c, n); }
    const topic = [...near.values()].filter((n) => n < 3).length > MANY;
    const rank = (c) => { const n = near.get(c) || 0; return topic && n < 3 ? 0 : n && n * 2 + (c.isUnicorn || c.topCompany || c.status === "public" ? 1 : 0); };
    return near.size ? list.map((c, i) => [rank(c), i, c]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[2]) : list;
  }
  // Letters to change, add, drop or swap to get from a to b; more than `max` is max + 1.
  function apart(a, b, max) {
    let two = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
      }
      if (Math.min(...row) > max) return max + 1;
      [two, one] = [one, row];
    }
    return one[b.length];
  }
  // "antropic" -> Anthropic: names one letter off, two in longer ones.
  function meant(list, query, limit = 3) {
    const q = tight(query);
    if (q.length < 4) return [];
    const out = [];
    for (const c of list) {
      if (Math.abs(String(c.name || "").length - q.length) > 8) continue;
      const k = tight(c.name), max = q.length < 7 || k[0] !== q[0] ? 1 : 2;
      if (Math.abs(k.length - q.length) > max) continue;
      const n = apart(q, k, max);
      if (n <= max) out.push([n - (c.known || c.isUnicorn || c.topCompany ? 0.5 : 0), c, k]);
    }
    const seen = new Set();
    return out.sort((a, b) => a[0] - b[0]).filter(([, , k]) => !seen.has(k) && seen.add(k)).slice(0, limit).map((x) => x[1]);
  }

  // "robotics startups in New York" asks for robotics and New York. Only words
  // that say nothing alone go, and never all of them ("The Company").
  const FILLER = new Set("startup startups company companies in from based that which find show me with the of and for a an who are is girisim girisimler girisimleri sirket sirketler sirketleri startuplar startuplari icin".split(" "));
  // The data is in English; the first visitors also type Turkish. Without accents.
  const TURKISH = [["yapay zeka", "ai"], ["saglik", "health"], ["oyun", "gaming"], ["yazilim", "software"], ["egitim", "education"], ["enerji", "energy"], ["savunma", "defen"], ["tarim", "agri"], ["siber guvenlik", "cyber"], ["lojistik", "logistics"], ["finans", "financ"], ["odeme", "payment"], ["perakende", "retail"], ["iklim", "climate"], ["almanya", "germany"], ["ingiltere", "united kingdom"], ["fransa", "france"], ["hollanda", "netherlands"], ["amerika", "united states"], ["ispanya", "spain"], ["cin", "china"]]
    .map(([tr, en]) => [new RegExp(`(?<![\\p{L}\\p{N}])${tr}(?![\\p{L}\\p{N}])`, "gu"), en]);
  function wanted(query) {
    let q = M.fold(query);
    for (const [tr, en] of TURKISH) q = q.replace(tr, en);
    const terms = q.split(/\s+/).filter(Boolean), l = terms.filter((t) => !FILLER.has(t));
    return l.length ? l : terms;
  }
  // Is the word there? Short ones only where a word starts, and "ai" as a word of
  // its own: "paid" and "retail" hold those letters too, half of all startups do.
  const WHOLE = new Set(["ai", "ar", "vr", "xr", "hr", "it", "us", "uk", "eu"]);
  function holds(term) {
    if (!/^[a-z0-9]{1,3}$/.test(term)) return (text) => text.includes(term);
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${term}${WHOLE.has(term) ? "(?![\\p{L}\\p{N}])" : ""}${term === "ai" ? "|artificial intelligence" : ""}`, "u");
    return (text) => re.test(text);
  }
  // "YC Winter 2026" is W26 to everybody there; spring batches are X25.
  function batch(program) {
    const m = /^YC (Winter|Spring|Summer|Fall) 20(\d\d)$/.exec(program || "");
    return m ? `${{ Winter: "W", Spring: "X", Summer: "S", Fall: "F" }[m[1]]}${m[2]}` : "";
  }

  // data/fund-names.json: who invests, [name, rounds in Europe, last date, other
  // spellings]. Somebody who types "Atomico" looks for the investor.
  function backersAs(rows, query, limit = 2) {
    const q = M.fold(query).replace(/\s+/g, " ").trim(), t = tight(q);
    if (t.length < 3) return [];
    const names = (r) => [r[0], ...(r[3] || [])];
    const same = rows.filter((r) => names(r).some((n) => tight(n) === t));
    const begins = same.length ? [] : rows.filter((r) => names(r).some((n) => M.fold(n).startsWith(`${q} `)));
    return [...same, ...(begins.length <= 3 ? begins : [])].slice(0, limit).map(([name, rounds, last]) => ({ name, rounds, last }));
  }

  // data/alumni-names.json: former employers, [code, name, founders]. Somebody who
  // types "Peak" also wants the people who left it.
  function leftAs(rows, query, limit = 1) {
    const q = M.fold(query).replace(/\s+/g, " ").trim(), t = tight(q);
    if (t.length < 3) return [];
    const same = rows.filter(([slug, name]) => tight(name) === t || slug === q);
    const begins = same.length ? [] : rows.filter(([, name]) => M.fold(name).split(/[^\p{L}\p{N}]+/u).some((w) => w === q || (t.length > 3 && w.startsWith(q))));
    return [...same, ...(begins.length <= 2 ? begins : [])].slice(0, limit).map(([slug, name, founders]) => ({ slug, name, founders }));
  }

  // data/raised.json: startups with a known round that are in none of the
  // portfolios, [name, date of the last round, euros, stage, country]. "mistral"
  // finds Mistral AI: the whole name, or its first word.
  function raisedAs(rows, query, limit = 2) {
    const site = siteOf(query);
    const q = M.fold(site ? site.split(".")[0] : query).replace(/\s+/g, " ").trim(), t = tight(q);
    if (t.length < 3) return [];
    const same = [], begins = [];
    for (const [name, date, amountEur, stage, country] of rows) {
      const r = { name, date, amountEur, stage, country };
      if (tight(name) === t) same.push(r); else if (M.fold(name).startsWith(`${q} `)) begins.push(r);
    }
    const newest = (a, b) => (a.date < b.date ? 1 : -1);
    return [...same.sort(newest), ...(begins.length <= 3 ? begins.sort(newest) : [])].slice(0, limit);
  }

  function open(raw) {
    const rows = raw.startups.map(([id, name, s, c, year, themes, known, description]) => ({
      id, name, key: M.fold(name), source: raw.sources[s], country: raw.countries[c], year: year || "", themes: themes.map((t) => raw.themes[t]), known: known === 1, description,
    }));

    // Best name matches first; then startups that mention every word.
    function find(query, limit = 6) {
      const site = siteOf(query); // the index has no addresses: "lovable.dev" is looked up as a name, then as "lovable"
      const whole = M.fold(query).replace(/\s+/g, " ").trim();
      const q = site && !rows.some((r) => r.key === site) ? site.split(".")[0] : whole;
      if (!q) return [];
      const terms = q.split(" ");
      const t = tight(q);
      const out = [];
      for (const r of rows) {
        const k = r.key;
        let score = 0;
        if (k === q) score = 100;
        else if (t.length > 3 && k.length < t.length + 6 && tight(k) === t) score = 95;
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
      if (!out.length) return meant(rows, q, Math.min(limit, 3)).map((row) => ({ row, score: 5, meant: true }));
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
  // Not the famous ones from 2012, and not one accelerator's newest batch: those
  // with a reason to call now, one kind after the other (just joined, just raised,
  // likely to raise, growing fast), with the newest cohorts of the whole world in
  // between. Each time the one whose country and accelerator were seen least in the
  // rows above. Then the other cohorts of the last three years, one accelerator after
  // the other, and the older ones, newest first. Startups we know too little about stand behind the complete ones; closed,
  // sold and delisted ones come last. Nothing is left out.
  const FRESH = 90; // days
  const LIKELY = 1.8; // times the usual odds
  const soon = (c) => Boolean(c.raiseSoon && c.raiseSoon.phase === "early" && c.raiseSoon.times >= LIKELY);
  const NAMED = [
    ["rise", (c) => c.rise && { kind: "rise", text: c.rise.t, title: "Unusual for a startup of its size, see Movers" }],
    ["soon", (c) => soon(c) && { kind: "soon", text: `${Math.round(c.raiseSoon.times)}× likelier to raise`, title: `${c.raiseSoon.chance}% chance of a new round within six months, ${c.raiseSoon.times} times the usual. Our estimate` }],
  ];
  // Why a startup stands where it stands, in a few words; null when there is nothing special.
  const reason = (c) => NAMED.map(([, f]) => f(c)).find(Boolean) || null;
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
      const raised = Boolean(round && round.date >= cut);
      const why = over || !told || raised ? "" : c.newSince >= cut ? "new" : c.rise ? "rise" : soon(c) ? "soon" : "";
      return { c, why, since: since >= cut ? since : "", group: since >= cut ? 1e6 : (over ? -1e5 : 0) + (told && c.country ? 1e4 : told ? 5e3 : 0) + year, turn: 0 };
    });
    rows.sort((a, b) => b.group - a.group || (a.since < b.since ? 1 : a.since > b.since ? -1 : 0));
    const kind = (why) => rows.filter((r) => r.why === why);
    const recent = (r) => r.group >= 1e4 && r.group < 1e6 && (r.c.year ? r.group > 1e4 + young : Number(r.c.founded) > young);
    const lanes = {
      new: kind("new"),
      raised: rows.filter((r) => r.since && r.why === ""),
      soon: kind("soon").sort((x, y) => y.c.raiseSoon.times - x.c.raiseSoon.times),
      rise: kind("rise").sort((x, y) => x.c.rise.n - y.c.rise.n),
      // Every country once, and within a country every accelerator once. A list without
      // dates (İTÜ Çekirdek) counts by the year the startup itself was founded.
      world: inTurn(inTurn(rows.filter((r) => !r.why && !r.since && recent(r)), (r) => `${r.c.country}|${r.c.source}`), (r) => r.c.country),
    };
    const first = mixed(lanes);
    const picked = new Set(first), rest = rows.filter((r) => !picked.has(r));
    const next = inTurn(inTurn(rest.filter(recent), (r) => `${r.c.source}|${r.c.country}`), (r) => r.c.source), late = rest.filter((r) => !recent(r));
    const turns = new Map();
    for (const r of late) {
      const key = `${r.group}|${r.c.source}`;
      r.turn = turns.get(key) || 0;
      turns.set(key, r.turn + 1);
    }
    return first.concat(next, late.sort((a, b) => b.group - a.group || a.turn - b.turn)).map((r) => r.c);
  }
  // One of each `of` after the other: every one once, then every one again.
  function inTurn(rows, of) {
    const seen = new Map();
    const turn = new Map(rows.map((r) => { const k = of(r), n = seen.get(k) || 0; seen.set(k, n + 1); return [r, n]; }));
    return [...rows].sort((a, b) => turn.get(a) - turn.get(b));
  }
  const ROUND = ["raised", "world", "new", "raised", "soon", "world", "rise"];
  const LOOK = 60;  // how far down a lane it looks for another country or accelerator
  const BACK = 12;  // the rows above that count, about one screen
  const ENOUGH = 4; // the same accelerator twice among them
  function mixed(lanes) {
    const out = [], ids = new Set(), left = {};
    for (const k of Object.keys(lanes)) left[k] = [...lanes[k]];
    // It ends with the reasons to call; the rest of the world follows by cohort.
    for (let had = -1, patient = true; ["new", "raised", "soon", "rise"].some((k) => left[k].length); patient = out.length > had) {
      had = out.length;
      for (const k of ROUND) {
        const list = left[k], above = out.slice(-BACK);
        let best = -1, least = Infinity;
        for (let i = 0; i < Math.min(list.length, LOOK); i++) {
          const c = list[i].c;
          let cost = i / LOOK;
          for (const { c: x } of above) cost += (x.source === c.source ? 2 : 0) + (c.country && x.country === c.country ? 1.5 : 0) + (c.country ? 0 : 0.2);
          if (cost < least) { least = cost; best = i; }
        }
        if (best < 0 || (patient && least >= ENOUGH)) continue; // a kind with only more of the same waits its turn
        const [r] = list.splice(best, 1);
        if (ids.has(r.c.id)) continue; // the same startup in another portfolio, see once()
        for (const id of [r.c.id, ...(r.c.sameAs || [])]) ids.add(id);
        out.push(r);
      }
    }
    return out;
  }

  // The visitor's own market among the first ones: every sixth row is a startup from
  // there that raised or joined within a year. For the countries whose startups stand
  // far down otherwise, because their accelerators' lists give no dates.
  const HOMES = ["Turkey"];
  const HOME_ROWS = 10; // so many of them are moved up
  function homeOf(companies, country, asOf) {
    const cut = new Date(new Date(asOf || Date.now()) - 365 * 86400000).toISOString().slice(0, 10);
    const day = (c) => [c.newSince || "", (((c.rounds || [])[0]) || {}).date || ""].sort().pop();
    const seen = new Set();
    return companies.filter((c) => c.country === country && c.listed !== false && !c.isExit && !OVER.has(c.status) && c.description && c.website && day(c) >= cut)
      .sort((a, b) => (day(a) < day(b) ? 1 : day(a) > day(b) ? -1 : a.id < b.id ? -1 : 1))
      .filter((c) => !seen.has(c.id) && [c.id, ...(c.sameAs || [])].every((id) => seen.add(id)))
      .slice(0, HOME_ROWS);
  }
  function atHome(order, country, asOf) {
    const own = HOMES.includes(country) ? homeOf(order, country, asOf) : [];
    if (!own.length) return order;
    const moved = new Set(own), out = order.filter((c) => !moved.has(c));
    own.forEach((c, i) => out.splice(1 + i * 6, 0, c));
    return out;
  }

  // A startup in two portfolios has two records (`sameAs`): the first one in the
  // list stands for both.
  function once(companies) {
    const seen = new Set();
    return companies.filter((c) => {
      if (c.notStartup) return false; // a bank that supports the accelerator, a venture fund, an agency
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

  return { build, open, cut, words, sourceOf, siteOf, apart, closeness, namedFirst, meant, wanted, holds, batch, backersAs, leftAs, raisedAs, freshest, atHome, homeOf, HOMES, reason, fitting, once, PICKS, FIELDS };
});
