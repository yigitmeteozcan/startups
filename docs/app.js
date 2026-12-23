"use strict";
// Startup Portfolios Explorer. All rendering uses DOM APIs (textContent /
// attributes), never HTML strings, so scraped text can't inject markup, and
// every link is checked to be http(s) before it is used.

(() => {
  const RAW = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data";
  const CDN = "https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data";
  const PER_PAGE = 30;

  const SOURCE_LABELS = {
    techstars: "Techstars", yc: "Y Combinator", antler: "Antler", 500: "500 Global",
    ef: "Entrepreneur First", alchemist: "Alchemist", plugandplay: "Plug and Play",
    sosv: "SOSV (HAX, IndieBio)", speedrun: "a16z speedrun", itucekirdek: "İTÜ Çekirdek",
    sparklabs: "SparkLabs", founderinstitute: "Founder Institute",
    cdl: "Creative Destruction Lab", startx: "StartX", parallel18: "parallel18", era: "ERA",
    seedcamp: "Seedcamp", startmate: "Startmate", startupwiseguys: "Startup Wise Guys", jstartup: "J-Startup",
    iterative: "Iterative", surge: "Surge (Peak XV)", astanahub: "Astana Hub", platanus: "Platanus",
    baobab: "Baobab Network", startupchile: "Start-Up Chile", villageglobal: "Village Global", foundersfactory: "Founders Factory",
    catalonia: "Barcelona & Catalonia Startup Hub", sbir: "US SBIR awards", kima: "Kima Ventures", a16z: "Andreessen Horowitz", indexventures: "Index Ventures",
    northzone: "Northzone", svangel: "SV Angel", pointnine: "Point Nine", khosla: "Khosla Ventures", imec: "imec.istart",
    aef: "Alibaba Entrepreneurs Fund (HK)", zhenfund: "ZhenFund", miracleplus: "MiraclePlus", eic: "EIC Accelerator (EU)",
  };
  const SOURCE_SHORT = {
    techstars: "Techstars", yc: "YC", antler: "Antler", 500: "500",
    ef: "EF", alchemist: "Alchemist", plugandplay: "Plug and Play",
    sosv: "SOSV", speedrun: "speedrun", itucekirdek: "İTÜ Çekirdek",
    sparklabs: "SparkLabs", founderinstitute: "FI",
    cdl: "CDL", startx: "StartX", parallel18: "parallel18", era: "ERA", seedcamp: "Seedcamp", startmate: "Startmate",
    startupwiseguys: "SWG", jstartup: "J-Startup", iterative: "Iterative", surge: "Surge", astanahub: "Astana Hub", platanus: "Platanus",
    baobab: "Baobab", startupchile: "Chile", villageglobal: "Village", foundersfactory: "F. Factory",
    catalonia: "Catalonia Hub", sbir: "US SBIR", kima: "Kima", a16z: "a16z", indexventures: "Index",
    northzone: "Northzone", svangel: "SV Angel", pointnine: "Point Nine", khosla: "Khosla", imec: "imec.istart",
    aef: "Alibaba HK", zhenfund: "ZhenFund", miracleplus: "MiraclePlus", eic: "EIC",
  };
  // 1500000 -> "$1.5M"
  const money = (n) => {
    const v = Number(n);
    if (!(v > 0)) return "";
    const short = (x) => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10);
    if (v >= 1e9) return `$${short(v / 1e9)}B`;
    if (v >= 1e6) return `$${short(v / 1e6)}M`;
    return `$${Math.round(v / 1e3)}K`;
  };
  const FLAGS = ["isUnicorn", "isExit", "isBCorp", "hasFounders", "isHiring", "isNew", "isFunded", "isRaising"];
  const SELECTS = ["source", "country", "region", "industry", "status", "yearFrom", "yearTo", "sort"];

  let companies = [];
  let partial = null;     // first.json, until the full list is here
  let ready = false; // the filters in the address have been read
  let view = "list";      // "inbox" | "list" | "globe"
  let thesis = "";        // fund thesis in its link form, see match.js
  let fits = null;        // company -> { fit, reasons } while a thesis is on
  let showFit = false;
  let mine = "";          // "saved" | "passed": your own lists, see UI.marks
  let ids = null;         // Set of ids: a list someone shared as a link
  let openId = "";        // the startup open in the inbox
  let inbox = null;
  let boxCounts = {};
  let place = "";         // geo.json point key, e.g. "us/san-francisco"
  let geo = null;         // data/geo.json
  let idToPoint = null;   // company id -> geo point
  let haystacks = [];
  let passedHidden = 0;
  let filtered = [];
  let page = 0;
  const $ = (id) => document.getElementById(id);
  let onlyTicked = false; // the list shows just what is ticked
  // Ticked startups, with the bar at the bottom.
  const pick = window.Export.picker({
    page: "startups", results: [$("results"), $("inbox")], key: (c) => c.__uid,
    list: () => filtered, all: () => companies, shown: () => shownNow(), card: (c) => ({ ...window.Basket.startup(c), from: [c.source, ...(c.alsoIn || [])].map(sourceLabel).join("; ") }), shownAs: () => (view === "list" ? "This page" : `The first ${PER_PAGE}`), waiting: () => Boolean(partial), said: (n) => amountText(n, passedHidden),
    changed: () => { syncPageCheckbox(); updateToolbar(); if (onlyTicked && !selected.size) apply(); },
    actions: [
      { label: "Save", run: () => markAll("saved") },
      { label: "Add to pipeline", run: () => $("btn-pipe").click() },
      { label: "Export", cls: "btn-ink", run: () => pick.exportAll(exportHere) },
    ],
    more: () => {
      const list = exportData();
      return [
        onlyTicked ? { label: "Show the whole list again", run: () => apply() } : { label: "Show only these", note: "To check them before you export", run: () => apply({ ticked: true }) },
        ...(list.length <= SHARE_MAX ? [{ label: "Copy a link to them", note: "Whoever opens it sees this list", run: () => navigator.clipboard.writeText(linkTo(list)).then(() => UI.toast("Link copied", "Anyone with the link sees these startups."), () => UI.toast("Couldn’t copy", "Your browser didn’t allow it.")) }] : []),
        { label: "Email them", note: "Opens your own mail app", run: () => mailThem(list) },
        { label: "Pass on all of them", note: "They leave your lists. You can undo it", run: () => markAll("passed") },
      ];
    },
  });
  const selected = pick.set;
  const near = document.getElementById("near");
  const flags = { isUnicorn: false, isExit: false, isBCorp: false, hasFounders: false, isHiring: false, isNew: false, isFunded: false, isRaising: false };
  // "New" = just joined its accelerator and first listed within NEW_DAYS of the
  // data date. Old companies that were only listed late have no `newSince`.
  const NEW_DAYS = 30;
  let newCutoff = "9999";
  const isNew = (c) => !!c.newSince && c.newSince >= newCutoff && c.listed !== false;
  // Known funding round (Tech.eu, Europe only) in the 12 months before the data date.
  let fundedCutoff = "9999";
  const lastRound = (c) => (c.rounds || [])[0] || null;
  const isFunded = (c) => !!lastRound(c) && lastRound(c).date >= fundedCutoff;
  const STATUS_LABELS = { active: "Active", acquired: "Acquired", public: "Public (IPO)", inactive: "Inactive" };

  const plural = (n, one, many) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
  const sourceLabel = (s) => SOURCE_LABELS[s] || s;

  // Only absolute http(s) URLs are ever put into href/src.
  function safeUrl(u) {
    if (!u) return null;
    try {
      const url = new URL(String(u));
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (_) {
      return null;
    }
  }

  // Tiny DOM builder: h("a", { href, class }, "text", childNode, ...)
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "dataset") Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? "" : String(v));
    }
    for (const c of children.flat()) {
      if (c == null || c === false || c === "" || c === 0) continue; // never render a stray 0 from `n && el`
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function extLink(url, text, label) {
    const href = safeUrl(url);
    if (!href) return null;
    return h("a", { href, target: "_blank", rel: "noopener noreferrer", "aria-label": label || null, title: label || null }, text);
  }

  const uid = (c, i) => c.id || `${c.source}|${c.name}|${c.website || ""}|${i}`;
  const keepForPage = (c) => { try { sessionStorage.setItem("startups:open", JSON.stringify(c)); } catch (_) { /* full or private: the page loads it */ } };

  // ── Load ────────────────────────────────────────────────────────────────────
  // Raw GitHub first (fresh within minutes of a data push), jsDelivr as backup.
  // "no-cache" revalidates with the server (ETag) instead of re-downloading the
  // full file on every visit.
  async function getJson(file) {
    let lastErr;
    for (const base of [RAW, CDN]) {
      try {
        const r = await fetch(`${base}/${file}`, { cache: "no-cache" });
        if (r.ok) return await r.json();
        lastErr = new Error(`${file}: HTTP ${r.status}`);
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error(`Could not load ${file}`);
  }

  function take(list) {
    companies = list;
    haystacks = [];
    companies.forEach((c, i) => { c.__uid = uid(c, i); });
  }
  const ALSO_CALLED = { Turkey: "Türkiye", "United Kingdom": "UK Britain", "United States": "USA America", "United Arab Emirates": "UAE", Netherlands: "Holland", "South Korea": "Korea", Czechia: "Czech Republic", Germany: "Deutschland" };
  // What a search looks through, written down at the first search. Without
  // accents: "istanbul" finds İstanbul. With the address of the website.
  const haystack = (i) => {
    const c = companies[i];
    if (haystacks[i]) return haystacks[i];
    const said = [c.name, c.nameOriginal, (c.formerNames || []).join(" "), StartupFind.siteOf(c.website), c.websiteMovedTo, ALSO_CALLED[c.country], c.description, (c.tags || []).join(" "), c.location, c.country, c.program, c.year, SOURCE_SHORT[c.source], StartupFind.batch(c.program),
      (c.founders || []).map((f) => f && f.name).join(" ")].filter(Boolean).join("\n");
    return (haystacks[i] = /[^\x00-\x7f]/.test(said) ? ThesisMatch.fold(said) : said.toLowerCase());
  };
  // The words of a search. An address nobody here has is looked up by its name.
  function termsOf(q) {
    const site = StartupFind.siteOf(q);
    if (site) return [companies.some((_, i) => haystack(i).includes(site)) ? site : site.split(".")[0]];
    return StartupFind.wanted(q);
  }
  // Lets the page answer a tap or a scroll between two pieces of work.
  const breathe = () => new Promise((r) => { setTimeout(r); });

  // The list of everything is 3 MB, seconds on a phone, and few people wait for
  // that. What it leaves out comes with whole.js, for the startups on screen.
  // first.json comes with the page and holds the first screen and a dozen
  // startups for each "What do you back?" button. The full list takes over when
  // it is here. Not for links that ask for something: they need all of it.
  const ASKS = ["q", ...SELECTS, ...FLAGS, "place", "thesis", "list", "ids", "open", "page", "pipe"];
  function plainAddress() {
    const p = new URLSearchParams(location.search);
    return !ASKS.some((k) => p.has(k)) && p.get("view") !== "globe";
  }
  function openFirst(first) {
    partial = first;
    take(first.companies);
    renderStats(first);
    takeOdds(first);
    boxCounts = first.boxes;
    readUrl();
    ready = true;
    apply({ keepPage: true });
    showView(view);
  }
  function takeOdds(first) {
    if (counter) counter.grow(first.growth);
    else growth = first.growth;
    odds = { "": first.next, ...Object.fromEntries(first.picks.map((p) => [p.id, p.next])) };
    renderNext();
  }
  let growth = null; // of the number of startups, when it is here before the number
  let arrived;
  const everything = new Promise((resolve) => { arrived = resolve; });

  async function load() {
    try {
      if (plainAddress()) {
        // On its own, so the big download doesn't slow it down; but never waited for long.
        const first = await Promise.race([fetch("first.json").then((r) => (r.ok ? r.json() : null)).catch(() => null), new Promise((r) => { setTimeout(r, 4000); })]);
        if (first && Array.isArray(first.companies) && first.companies.length) openFirst(first);
      }
      // A link to one startup or a search shows the odds too.
      if (!odds) fetch("first.json").then((r) => r.json()).then((first) => { if (!odds) takeOdds(first); }).catch(() => { $("odds").hidden = !odds; });
      const [all, stats] = await Promise.all([getJson("list.json"), getJson("stats.json").catch(() => null)]);
      if (!all || !Array.isArray(all.rows)) throw new Error("Unexpected data format");
      const early = partial;
      await breathe();
      const listed = Whole.open(all);
      if (early) { const had = new Map(early.companies.map((c) => [c.id, c])); for (const c of listed) Whole.fill(c, had.get(c.id)); }
      await breathe();
      const order = StartupFind.freshest(listed, stats && stats.generatedAt);
      await breathe();
      partial = null;
      take(order);
      UI.provide("search.json", () => StartupFind.open(StartupFind.build(companies)));
      renderStats(stats);
      if (growth) { counter.grow(growth); growth = null; }
      await buildFilters();
      await breathe();
      boxCounts = Object.fromEntries([["isNew", isNew], ["isFunded", isFunded], ["isRaising", (c) => c.raiseSoon], ["isHiring", (c) => c.isHiring], ["isUnicorn", (c) => c.isUnicorn], ["isExit", (c) => c.isExit], ["", () => true]].map(([k, f]) => [k, StartupFind.once(companies.filter(f)).length]));
      if (!early) readUrl(); // or what somebody chose in the meantime would be lost
      ready = true;
      arrived();
      if (place || view === "globe") await ensureGeo().catch(() => {});
      apply({ keepPage: true, same: Boolean(early) });
      if (!early || view === "globe") showView(view);
      if (thesis && !early) document.querySelector(".view-row").scrollIntoView({ block: "start" });
      // "Add to pipeline" on the thesis page lands here with ?pipe=1.
      if (new URLSearchParams(location.search).get("pipe") === "1") {
        writeUrl(false);
        if (filtered.length) $("btn-pipe").click();
      }
    } catch (err) {
      document.documentElement.classList.remove("is-early");
      const problem = `${err.message}. Check your connection and refresh the page.`;
      if (partial) { UI.toast("Only the newest startups are here", `The full list didn’t load: ${problem}`); return; }
      $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the dataset.", h("small", {}, problem)));
    }
  }

  // The best odds of a new round: something to look at while the list arrives,
  // and in the sector somebody picks.
  const SECTOR = { ai: "AI", fintech: "Fintech", health: "Healthtech", robotics: "Robotics", saas: "Software", climate: "Cleantech" }; // as raise.html calls them
  let odds = null; // { "": [...], ai: [...] }
  function renderNext(picked = []) {
    if (!odds) return;
    const one = picked.length === 1 ? picked[0] : "";
    const some = picked.some((id) => (odds[id] || []).length); // no such sector in the rounds: the list for all
    const list = some ? picked.flatMap((id) => odds[id] || []).sort((a, b) => b.chance - a.chance).filter((x, i, all) => all.findIndex((y) => y.company === x.company) === i).slice(0, 5) : odds[""];
    const label = one && some && PICKS.find(([id]) => id === one);
    $("odds").replaceChildren(
      h("a", { class: "next-ask", href: "raise.html?phase=early", title: "Our estimate for startups after a pre-seed or seed round, tested on the past" }, label ? `Next in ${label[1]}?` : "Who raises next?"),
      h("div", { class: "next-list" }, (list || []).map((x) => {
        return h("a", { href: `raise.html?q=${encodeURIComponent(x.company)}`, title: `${x.company}${x.country ? `, ${x.country}` : ""}: ${x.chance}% chance of a new round within six months, ${x.times} times the usual. Our estimate` },
          h("b", {}, x.company), h("span", {}, `${x.times}× odds`));
      })),
      h("a", { class: "next-all", href: `raise.html?${new URLSearchParams({ phase: "early", ...(SECTOR[one] ? { sector: SECTOR[one] } : {}) })}` }, "See all →"));
    $("odds").hidden = !list || !list.length;
  }

  let counter = null; // docs/count.js: the number that moves
  const amount = (n, less) => (counter ? counter.amount(n, less) : n.toLocaleString("en"));
  const amountText = (n, less) => { const x = amount(n, less); return x.textContent ?? x; }; // for a label: the number alone
  function renderStats(s) {
    const startups = s?.startups ?? StartupFind.once(companies).length;
    if (counter) counter.total(startups); else counter = window.StartupCount.make(h, startups);
    const stat = (val, label) => h("div", { class: "stat" }, h("b", {}, Number(val || 0).toLocaleString("en")), h("span", {}, label));
    const count = (f) => StartupFind.once(companies.filter(f)).length;
    $("stats").replaceChildren(
      counter.box,
      stat(s?.unique?.unicorns ?? s?.unicorns ?? count((c) => c.isUnicorn), "unicorns"),
      stat(s?.unique?.exits ?? s?.exits ?? count((c) => c.isExit), "exits"),
      stat(s?.founders ?? companies.reduce((n, c) => n + (c.foundersFrom ? 0 : (c.founders || []).length), 0), "founder profiles"),
      stat(s?.accelerators || Object.keys(s?.bySource || {}).length || new Set(companies.map((c) => c.source)).size, "accelerators and funds"),
    );
    $("what-n").textContent = Math.max(1, (s?.accelerators || Object.keys(s?.bySource || {}).length || 42) - 2);
    if (s?.generatedAt) $("updated").textContent = `Updated ${s.generatedAt.slice(0, 10)} · `;
    const asOf = Date.parse(s?.generatedAt || "") || Date.now();
    newCutoff = new Date(asOf - NEW_DAYS * 86400000).toISOString().slice(0, 10);
    fundedCutoff = new Date(asOf - 365 * 86400000).toISOString().slice(0, 10);
  }

  // ── Filters ──────────────────────────────────────────────────────────────────
  function counts(fn) {
    const m = new Map();
    for (const c of companies) for (const v of [].concat(fn(c)).filter((x) => x !== "" && x != null)) m.set(v, (m.get(v) || 0) + 1);
    return m;
  }

  function fillSelect(id, entries, label = (v) => v) {
    const sel = $(id);
    const frag = document.createDocumentFragment();
    for (const [value, n] of entries) frag.append(h("option", { value }, n == null ? label(value) : `${label(value)} (${n.toLocaleString("en")})`));
    sel.append(frag);
  }

  async function buildFilters() {
    const byCount = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
    fillSelect("source", byCount(counts((c) => c.source)), sourceLabel);
    fillSelect("country", byCount(counts((c) => c.country)));
    await breathe();
    fillSelect("region", byCount(counts((c) => c.region)));
    fillSelect("industry", byCount(counts((c) => c.tags)));
    await breathe();
    const statuses = counts((c) => c.status);
    fillSelect("status", ["active", "acquired", "public", "inactive"].filter((v) => statuses.has(v)).map((v) => [v, statuses.get(v)]), (v) => STATUS_LABELS[v] || v);
    $("status-field").hidden = statuses.size === 0;
    // Toggles for data a source may not have yet stay hidden until it does.
    document.querySelector('.toggle[data-flag="isHiring"]').hidden = !companies.some((c) => c.isHiring);
    document.querySelector('.toggle[data-flag="isNew"]').hidden = !companies.some(isNew);
    document.querySelector('.toggle[data-flag="isFunded"]').hidden = !companies.some(isFunded);
    document.querySelector('.toggle[data-flag="isRaising"]').hidden = !companies.some((c) => c.raiseSoon);
    const years = [...counts((c) => c.year).keys()].filter((y) => /^\d{4}$/.test(String(y))).map(Number).sort((a, b) => a - b);
    fillSelect("yearFrom", years.map((y) => [String(y)]));
    fillSelect("yearTo", years.map((y) => [String(y)]));
  }

  function state() {
    const s = { q: $("q").value.trim() };
    for (const id of SELECTS) s[id] = $(id).value;
    for (const f of FLAGS) s[f] = flags[f];
    return s;
  }

  function activeFilterCount() {
    const s = state();
    return SELECTS.filter((id) => id !== "sort" && s[id]).length + FLAGS.filter((f) => s[f]).length + (place ? 1 : 0) + (mine ? 1 : 0);
  }

  function apply({ keepPage = false, same = false, ticked = keepPage && onlyTicked } = {}) {
    if (!companies.length) return;
    onlyTicked = ticked && selected.size > 0;
    const s = state();
    let hidden = 0;
    const terms = termsOf(s.q), tests = terms.map(StartupFind.holds);
    const from = parseInt(s.yearFrom, 10);
    const to = parseInt(s.yearTo, 10);
    const brief = ThesisMatch.fromParam(thesis);
    const fit = thesis ? ThesisMatch.matcher(brief) : null;
    fits = fit ? new Map() : null;
    showFit = Boolean(fit) && !onlyPicks(brief); // "AI" fits "AI": nothing to explain
    filtered = onlyTicked ? companies.filter((c) => selected.has(c.__uid)) : companies.filter((c, i) => {
      if (ids && !ids.has(c.id)) return false;
      if (mine && !UI.marks.has(mine, c.id)) return false;
      if (terms.length && !tests.every((has) => has(haystack(i)))) return false;
      if (s.source && c.source !== s.source) return false;
      if (s.country && c.country !== s.country) return false;
      if (s.region && c.region !== s.region) return false;
      if (s.industry && !(c.tags || []).includes(s.industry)) return false;
      if (s.status && c.status !== s.status) return false;
      if (!Number.isNaN(from) || !Number.isNaN(to)) {
        const y = parseInt(c.year, 10);
        if (Number.isNaN(y)) return false;
        if (!Number.isNaN(from) && y < from) return false;
        if (!Number.isNaN(to) && y > to) return false;
      }
      if (flags.isUnicorn && !c.isUnicorn) return false;
      if (flags.isExit && !c.isExit) return false;
      if (flags.isBCorp && !c.isBCorp) return false;
      if (flags.hasFounders && !(c.founders || []).length) return false;
      if (flags.isHiring && !c.isHiring) return false;
      if (flags.isNew && !isNew(c)) return false;
      if (flags.isFunded && !isFunded(c)) return false;
      if (flags.isRaising && !c.raiseSoon) return false;
      if (place && idToPoint) {
        const pt = idToPoint.get(c.id);
        if (!pt || pt.key !== place) return false;
      }
      if (fit) {
        const r = fit(c);
        if (!r) return false;
        fits.set(c, r);
      }
      // Passed on: out of every list but its own (and lists shared by link).
      if (!mine && !ids && [c.id, ...(c.sameAs || [])].some((id) => UI.marks.has("passed", id))) { hidden++; return false; }
      return true;
    });
    if (!mine && !ids && !onlyTicked) filtered = StartupFind.once(filtered);
    passedHidden = hidden;
    if (partial && !asked() && !onlyTicked) filtered = filtered.slice(0, PER_PAGE); // the others are there for the buttons
    $("ids-pill").hidden = !ids;
    if (ids) $("ids-text").textContent = `Shared list: ${plural(filtered.length, "startup", "startups")}`;
    $("ids-save").hidden = !ids || filtered.every((c) => UI.marks.has("saved", c.id));
    $("mine-saved").hidden = !UI.marks.count("saved") && mine !== "saved";
    $("mine-saved").setAttribute("aria-pressed", String(mine === "saved"));
    $("mine-saved").textContent = `Saved (${UI.marks.count("saved").toLocaleString("en")})`;
    if (fit && !s.sort && !onlyTicked) filtered.sort((a, b) => fits.get(b).score - fits.get(a).score);
    else if (flags.isNew && !s.sort) filtered.sort((a, b) => (a.newSince < b.newSince ? 1 : a.newSince > b.newSince ? -1 : 0));
    if (terms.length && !s.sort) filtered = StartupFind.namedFirst(filtered, s.q);
    $("sort").options[0].textContent = terms.length ? "Sort: best match" : "Sort: fresh first";
    sortFiltered(s.sort);
    typed = s.q !== lastQ && terms.length > 0;
    lastQ = s.q;
    $("thesis-pill").hidden = !thesis || onlyPicks(brief);
    $("thesis-text").textContent = thesis ? `Thesis: ${ThesisMatch.describe(brief)}` : "";
    $("thesis-text").href = `thesis.html?${new URLSearchParams({ thesis })}`;
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    if (!keepPage) page = 0;
    page = Math.min(Math.max(0, page), pages - 1);
    const n = activeFilterCount();
    $("filters-count").hidden = n === 0;
    $("filters-count").textContent = String(n);
    const pill = $("place-pill");
    const pt = place && geo ? geo.points.find((x) => x.key === place) : null;
    pill.hidden = !pt;
    pill.textContent = pt ? pt.place : "";
    drawPicks(brief);
    render(same);
    typed = false;
    alsoRaised(s.q);
    if (view === "globe") updateGlobe();
  }
  let lastQ = "", typed = false;

  // ── Not found, or found somewhere else ──────────────────────────────────────
  const btn = (text, run, cls = "chip") => { const b = h("button", { type: "button", class: cls }, text); b.addEventListener("click", run); return b; };
  const search = (q) => { $("q").value = q; apply(); writeUrl(true); };
  const raisedLine = (r) => h("p", { class: "also" }, h("b", {}, r.name), `${r.country ? ` (${r.country})` : ""} is not in these portfolios. It ${r.amountEur ? `raised ${UI.euros(r.amountEur)}` : "raised a round"} in ${UI.fmt(r.date, { day: undefined })}. `,
    h("a", { href: `funding.html?${new URLSearchParams({ q: r.name })}` }, "See its rounds →"));
  // "pre-seed fintech" is a question about startups, not four letters in a text:
  // offer it as a filter, when that finds more.
  function asFilter(q) {
    const t = ThesisMatch.parseThesis(q).thesis, says = ThesisMatch.describe(t);
    if (!t.themes.length || !(t.places.length || t.stages.length || t.accelerators.length || !filtered.length)) return null;
    const p = ThesisMatch.toParam(t), fit = ThesisMatch.matcher(ThesisMatch.fromParam(p));
    const n = StartupFind.once(companies.filter((c) => fit(c))).length;
    return n > filtered.length ? h("p", { class: "also" }, `${n.toLocaleString("en")} startups fit `, h("b", {}, says), ". ", h("a", { href: `./?${new URLSearchParams({ thesis: p })}` }, "Show them →")) : null;
  }
  const backerLine = (r) => h("p", { class: "also" }, h("b", {}, r.name), ` is an investor: ${r.rounds.toLocaleString("en")} rounds in Europe since 2024, the last in ${UI.fmt(r.last, { day: undefined })}. `,
    h("a", { href: `investors.html?${new URLSearchParams({ q: r.name })}` }, "See what they back →"));
  // Typed a name nobody here has: the European rounds may know it.
  let asking = 0;
  function alsoRaised(q) {
    const mineAsk = ++asking;
    const show = (rows, meant = [], backers = []) => {
      const filter = rows.length || meant.length || backers.length || filtered.length > 10 || partial || mine || ids || q.length < 3 ? null : asFilter(q);
      $("also").replaceChildren(...[filter].filter(Boolean), ...backers.map(backerLine), ...rows.map(raisedLine), ...(meant.length ? [h("div", { class: "also nothing-row" }, h("span", {}, "Did you mean"), meant.map((c) => btn(c.name, () => search(c.name))))] : []));
      $("also").hidden = !$("also").children.length;
    };
    const near = filtered[0] ? StartupFind.closeness(filtered[0], q) : 0;
    if (partial || mine || ids || q.length < 3 || near > 2) { show([]); return; }
    setTimeout(async () => {
      if (mineAsk !== asking) return;
      const [rows, funds] = await Promise.all([UI.load("raised.json").catch(() => []), UI.load("fund-names.json").catch(() => [])]);
      if (mineAsk !== asking) return;
      const raised = StartupFind.raisedAs(rows, q);
      // A few that only mention the word: perhaps a name with a letter wrong.
      show(raised, !raised.length && !near && filtered.length > 0 && filtered.length <= 10 ? StartupFind.meant(companies, q) : [], StartupFind.backersAs(funds, q));
    }, 350);
  }
  // Instead of a dead end: what was probably meant, and a wider search.
  function nothing(s) {
    const words = s.q.split(/\s+/).filter(Boolean);
    const count = (terms) => { const tests = terms.map(StartupFind.holds); return StartupFind.once(companies.filter((_, i) => tests.every((has) => has(haystack(i))))).length; };
    const meant = StartupFind.meant(companies, s.q);
    const wider = words.length < 2 || words.length > 6 ? [] : words.map((_, i) => words.filter((__, k) => k !== i).join(" "))
      .map((q) => [q, count(termsOf(q))]).filter(([, n]) => n).sort((a, b) => a[1] - b[1]).slice(0, 3);
    const all = activeFilterCount() ? count(termsOf(s.q)) : 0;
    const missing = `https://github.com/yigitmeteozcan/startups/issues/new?${new URLSearchParams({ template: "data-issue.md", title: `Missing: ${s.q}` })}`;
    return h("div", { class: "nothing" },
      h("p", {}, h("b", {}, `Nothing for “${s.q}”${activeFilterCount() ? " in this selection" : ""}.`)),
      all > 0 && h("p", {}, btn(`Look in all startups (${all.toLocaleString("en")})`, () => { const q = s.q; $("reset").click(); search(q); }, "btn")),
      meant.length > 0 && h("div", { class: "nothing-row" }, h("span", {}, "Did you mean"), meant.map((c) => btn(c.name, () => search(c.name)))),
      wider.length > 0 && h("div", { class: "nothing-row" }, h("span", {}, "One word less"), wider.map(([q, n]) => btn(`${q} (${n.toLocaleString("en")})`, () => search(q)))),
      h("small", {}, `Here are the startups of ${new Set(companies.map((c) => c.source)).size} accelerators and funds. `, h("a", { href: missing, target: "_blank", rel: "noopener" }, "One is missing?"), " Or look in ", h("a", { href: "projects.html" }, "early projects"), "."));
  }

  // Someone who prefers the list gets the list next time; phones start with it.
  const VIEWS = ["inbox", "list", "globe"];
  function homeView() {
    let kept = "";
    try { kept = localStorage.getItem("startups:view"); } catch (_) { /* private window */ }
    return kept === "inbox" || kept === "list" ? kept : matchMedia("(min-width: 1000px)").matches ? "inbox" : "list";
  }

  function sortFiltered(mode) {
    if (!mode) return;
    const yr = (c) => { const y = parseInt(c.year, 10); return Number.isNaN(y) ? null : y; };
    const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" });
    const byYear = (dir) => (a, b) => {
      const ya = yr(a), yb = yr(b);
      if (ya === null && yb === null) return 0;
      if (ya === null) return 1;
      if (yb === null) return -1;
      return dir * (ya - yb);
    };
    if (mode === "name-asc") filtered.sort(byName);
    if (mode === "name-desc") filtered.sort((a, b) => byName(b, a));
    if (mode === "year-asc") filtered.sort(byYear(1));
    if (mode === "year-desc") filtered.sort(byYear(-1));
  }

  // ── URL state (shareable links, back button) ────────────────────────────────
  function readUrl() {
    const p = new URLSearchParams(location.search);
    if (matchMedia("(max-width: 640px)").matches) $("q").placeholder = "Search, or paste a list…";
    $("q").value = p.get("q") || "";
    for (const id of SELECTS) {
      const v = p.get(id) || "";
      const sel = $(id);
      sel.value = [...sel.options].some((o) => o.value === v) ? v : "";
    }
    for (const f of FLAGS) setFlag(f, p.get(f) === "1");
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
    view = VIEWS.includes(p.get("view")) ? p.get("view") : page > 0 ? "list" : homeView();
    mine = ["saved", "passed"].includes(p.get("list")) ? p.get("list") : "";
    openId = (p.get("open") || "").slice(0, 160);
    const listed = (p.get("ids") || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 200);
    ids = listed.length ? new Set(listed) : null;
    place = (p.get("place") || "").slice(0, 120);
    thesis = ThesisMatch.toParam(ThesisMatch.fromParam(p.get("thesis")));
  }

  function writeUrl(push) {
    if (!ready) return; // or the address would lose filters nobody has read yet
    const s = state();
    const p = new URLSearchParams();
    if (s.q) p.set("q", s.q);
    for (const id of SELECTS) if (s[id]) p.set(id, s[id]);
    for (const f of FLAGS) if (s[f]) p.set(f, "1");
    if (place) p.set("place", place);
    if (thesis) p.set("thesis", thesis);
    if (mine) p.set("list", mine);
    if (ids) p.set("ids", [...ids].join(","));
    if (view !== homeView()) p.set("view", view);
    if (view === "inbox" && openId) p.set("open", openId);
    if (view === "list" && page > 0) p.set("page", String(page + 1));
    const qs = p.toString();
    const url = `${location.pathname}${qs ? `?${qs}` : ""}`;
    if (url === `${location.pathname}${location.search}`) return;
    history[push ? "pushState" : "replaceState"](null, "", url);
  }

  window.addEventListener("popstate", async () => {
    readUrl();
    if (place || view === "globe") await ensureGeo().catch(() => {});
    apply({ keepPage: true });
    showView(view);
  });

  // ── Your lists and shared lists ─────────────────────────────────────────────
  const SHARE_MAX = 200;
  $("mine-saved").addEventListener("click", () => { mine = mine === "saved" ? "" : "saved"; ids = null; apply(); writeUrl(true); });
  $("ids-clear").addEventListener("click", () => { ids = null; apply(); writeUrl(true); });
  $("ids-save").addEventListener("click", () => {
    UI.marks.setMany("saved", filtered.map((c) => c.id), true);
    UI.toast("Saved", `${plural(filtered.length, "startup is", "startups are")} in your list, on this device only.`);
  });
  $("btn-share").addEventListener("click", () => {
    UI.copy($("btn-share"), linkTo(filtered), "Link copied");
  });
  const linkTo = (list) => `${location.origin}${location.pathname}?${new URLSearchParams({ ids: list.map((c) => c.id).join(",") })}`;
  const mailThem = (list) => UI.email(window.StartupNote.mailList(list, { url: list.length <= SHARE_MAX ? linkTo(list) : "" }));
  $("btn-mail").addEventListener("click", () => mailThem(exportData()));
  // Saves, or passes on, everything that is ticked.
  function markAll(kind) {
    const list = exportData().map((c) => c.id), before = new Map(["saved", "passed"].map((k) => [k, list.filter((id) => UI.marks.has(k, id))]));
    if (kind === "passed") selected.clear();
    UI.marks.setMany(kind, list, true);
    pick.sync();
    updateToolbar();
    UI.toast(kind === "saved" ? "Saved" : "Passed", `${plural(list.length, "startup", "startups")}, on this device only.`, { label: "Undo", run: () => { UI.marks.setMany(kind, list, false); for (const [k, was] of before) if (was.length) UI.marks.setMany(k, was, true); } });
  }
  addEventListener("marks", (e) => { if (!ready || e.detail === "opened") return; apply({ keepPage: true }); writeUrl(false); });

  $("thesis-clear").addEventListener("click", () => { thesis = ""; apply(); writeUrl(true); });

  function setFlag(f, on) {
    flags[f] = on;
    const btn = document.querySelector(`.toggle[data-flag="${f}"]`);
    if (btn) btn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  function pageSlice() {
    const start = page * PER_PAGE;
    return filtered.slice(start, start + PER_PAGE);
  }

  const emptyText = () => (!partial && !mine && !ids && state().q ? nothing(state()) : h("p", {}, partial ? `Getting all ${partial.startups.toLocaleString("en")} startups…` : mine === "saved" ? "Nothing saved yet. Open a startup and press Save." : mine === "passed" ? "Nothing here. Startups you pass on end up in this list." : "Try removing a filter or searching for something else."));
  // While the full list is on its way, the totals come from first.json. Null: not known yet.
  function total() {
    if (!partial) return filtered.length;
    if (!asked()) return partial.startups;
    const { themes } = ThesisMatch.fromParam(thesis);
    const pick = thesis && !otherThanThesis() && onlyPicks(ThesisMatch.fromParam(thesis)) && themes.length === 1 && partial.picks.find((p) => p.id === themes[0]);
    return pick ? pick.count : null;
  }
  // The links, pictures and founders' pages of the cards on screen.
  let drawing = 0;
  async function complete(slice) {
    const turn = ++drawing;
    if (view !== "list" || !(await Whole.whole(slice)) || turn !== drawing) return;
    for (const el of $("results").querySelectorAll(".card")) {
      const c = slice.find((x) => x.__uid === el.dataset.key);
      if (c && !c.lean && !el.contains(document.activeElement)) el.replaceWith(card(c));
    }
  }
  function render(same) {
    const slice = pageSlice();
    const list = $("results");
    if (view === "inbox") showInbox();
    if (view !== "list") {
      list.replaceChildren();
    } else if (same && slice.length && slice.map((c) => c.__uid).join() === [...list.querySelectorAll(".card")].map((el) => el.dataset.key).join()) {
      // The full list has the same first page: leave what somebody is reading.
    } else if (slice.length) {
      const cards = window.Tips.between(["byhand", "more", "before", "bench", "scout", "note", "sheet"], slice.map(card));
      // On a phone the visitor's market comes after some startups, not before them.
      if (page === 0 && !place && !selected.size && matchMedia("(max-width: 640px)").matches) {
        if (near && !near.hidden && cards.length > 3) cards.splice(3, 0, near);
      }
      list.replaceChildren(...cards);
    } else {
      list.replaceChildren(h("div", { class: "loading" }, partial ? "One moment" : !state().q && "No matches.", emptyText()));
    }
    complete(slice);
    renderPager();
    syncPageCheckbox();
    pick.sync();
    updateToolbar();
    if (!partial) $("since").replaceChildren(...[window.Export.since({ ...exportWhat(), noun: ["startup", "startups"] }, filtered, companies)].filter(Boolean));
  }

  // ── Inbox ───────────────────────────────────────────────────────────────────
  let pushed = false; // on a phone, "Back" closes the open startup
  const BOXES = [["", "All startups"], ["isNew", "New this month"], ["isRaising", "May raise soon"], ["isFunded", "Raised past year"], ["isHiring", "Hiring now"], ["isUnicorn", "Unicorns"], ["isExit", "Exits"]];
  // The visitor's own country, as a folder of its own.
  let nearCount = 0;
  if (UI.here) UI.near().then((n) => { nearCount = n ? n.startups : 0; if (nearCount && inbox && view === "inbox") inbox.boxes(); });
  const atHome = () => !!UI.here && $("country").value === UI.here;
  function setBox(id) {
    if (id === "near") { UI.visit(`./?${new URLSearchParams({ country: UI.here })}`); return; }
    if (atHome()) $("country").value = "";
    for (const f of FLAGS) setFlag(f, f === id);
    mine = id === "saved" || id === "passed" ? id : "";
    ids = null;
    apply();
    writeUrl(true);
  }
  function showInbox() {
    const byId = (id) => companies.find((c) => c.id === id) || null;
    inbox ||= window.Inbox($("inbox"), {
      boxes: () => {
        const on = FLAGS.filter((f) => flags[f]), home = atHome();
        return [
          ...BOXES.filter(([id]) => !id || boxCounts[id]).map(([id, label]) => ({ id, label, count: id ? boxCounts[id] : partial ? partial.startups : boxCounts[""], on: !mine && !ids && !home && (id ? on.length === 1 && on[0] === id : !on.length) })),
          ...(nearCount > 9 ? [{ id: "near", label: UI.here, count: nearCount, on: home && !mine && !ids && !on.length, group: "Near you" }] : []),
          { id: "saved", label: "Saved", count: UI.marks.count("saved"), on: mine === "saved", group: "Yours" },
          { id: "passed", label: "Passed", count: UI.marks.count("passed"), on: mine === "passed", group: "Yours" },
        ];
      },
      onBox: setBox,
      fitOf: (c) => showFit && fits.get(c),
      isNew,
      recent: () => UI.iso(new Date(UI.today() - 90 * UI.DAY)),
      byId,
      emptyText,
      until: () => (partial ? everything : null),
      onPipe: (c) => sendThese([c], `${c.name}, one row`),
      box: (c) => pick.box(c, c.name),
      onTick: (c) => pick.toggle(c),
      onClose: () => $("view-list").click(),
      // The toolbar is under the window then, so its Export comes along.
      onFull: (on) => (on ? inbox.acts : document.querySelector("#tools .toolbar-actions")).append($("btn-export")),
      amount,
      onOpen: (c, byHand) => {
        if (byHand || openId) openId = c ? c.id : "";
        if (!byHand) return;
        const reading = inbox && inbox.narrow() && !!c;
        writeUrl(reading && !pushed);
        pushed = reading;
      },
      onBack: () => { if (pushed) history.back(); else inbox.close(); },
    });
    if ($("list-tools").parentElement !== inbox.head) inbox.head.append($("list-tools"));
    const box = mine === "saved" ? "Saved" : mine === "passed" ? "Passed" : ids ? "Shared list" : thesis && showFit ? "Fits your thesis" : "Startups";
    if (!openId && pushed) { pushed = false; inbox.close(); }
    $("inbox").hidden = false;
    const n = total();
    inbox.show(filtered, n === null ? [box] : [`${box} · `, amount(n, passedHidden)], openId && !typed && (!inbox.current || inbox.current.id !== openId) ? openId : "", typed);
  }

  // YC lists open roles at <company page>/jobs.
  function hiringBadge(c) {
    const page = safeUrl(c.sourceUrl);
    const jobs = page && /^https:\/\/www\.ycombinator\.com\/companies\/[^/?#]+$/.test(page) ? `${page}/jobs` : "";
    return jobs
      ? h("a", { class: "badge b-hiring", href: jobs, target: "_blank", rel: "noopener noreferrer", title: `Open roles at ${c.name}` }, "Hiring →")
      : h("span", { class: "badge b-hiring" }, "Hiring");
  }

  // "Series A · €12M · Mar 2026", linking to the round on Tech.eu or the story.
  function roundChip(c) {
    const r = lastRound(c);
    const when = new Date(`${r.date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
    const text = [r.stage || "Funding round", UI.paid(r), when].filter(Boolean).join(" · ");
    const more = c.rounds.length > 1 ? `${c.rounds.length} known rounds. ` : "";
    const link = extLink(r.url, text, `${more}Latest round${(r.investors || []).length ? ` with ${r.investors.slice(0, 5).join(", ")}` : ""} (${r.by || "Tech.eu Funding Explorer"})`);
    if (link) link.className = "chip chip-round";
    return link || h("span", { class: "chip" }, text);
  }

  function card(c) {
    const key = c.__uid;
    const isSel = selected.has(key);
    const cb = pick.box(c, c.name);


    // The name opens the startup here, with founders, rounds and startups like it.
    const named = window.StartupNote.today(c) || "(unnamed)";
    const title = c.id ? h("a", { href: Profile.url(c.id) }, named) : extLink(StartupNote.site(c).url, named) || h("span", {}, named);
    const badges = [
      c.isUnicorn && h("span", { class: "badge b-uni" }, "Unicorn"),
      isNew(c) && h("span", { class: "badge b-new", title: `Just joined ${sourceLabel(c.source)}, listed since ${c.newSince}` }, "New"),
      !c.isExit && StartupFind.reason(c) && h("span", { class: "badge b-why", title: StartupFind.reason(c).title }, StartupFind.reason(c).text),
      c.isExit && h("span", { class: "badge b-exit" }, c.status === "public" ? "Public" : c.status === "acquired" ? "Acquired" : "Exit"),
      c.status === "inactive" && h("span", { class: "badge b-delisted", title: `${sourceLabel(c.source)} lists this company as inactive` }, "Inactive"),
      c.isHiring && hiringBadge(c),
      c.topCompany && h("span", { class: "badge b-top", title: "On Y Combinator's list of top companies" }, "Top YC"),
      c.isBCorp && h("span", { class: "badge b-bcorp" }, "B Corp"),
      showFit && fits.get(c) && h("span", { class: `badge fit fit-${fits.get(c).fit}` }, { strong: "Strong fit", good: "Good fit", possible: "Possible fit" }[fits.get(c).fit]),
      c.listed === false && h("span", { class: "badge b-delisted", title: `No longer on the ${sourceLabel(c.source)} portfolio page${c.delistedAt ? ` (since ${c.delistedAt})` : ""}` }, "No longer listed"),
    ];

    // Founders: photo, name (role) and every public profile link we have.
    const team = StartupNote.team(c);
    const founders = (team.sure ? team.people : []).map((f) => {
      const avatarUrl = safeUrl(f.avatar);
      let avatar = null;
      if (avatarUrl) {
        avatar = h("img", { class: "f-avatar", src: avatarUrl, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
        avatar.addEventListener("error", () => avatar.remove(), { once: true });
      }
      const links = [
        extLink(f.linkedin, "LinkedIn", `${f.name} on LinkedIn`),
        extLink(f.twitter, "X", `${f.name} on X`),
        extLink(f.github, "GitHub", `${f.name} on GitHub`),
        extLink(f.website, "Web", `${f.name}'s website`),
      ].filter(Boolean);
      return h("span", { class: "founder", title: f.bio || null },
        avatar,
        h("span", { class: "f-name" }, f.name),
        (f.role || f.active === false) && h("span", { class: "f-role" }, ` (${[f.role, f.active === false && "former"].filter(Boolean).join(", ")})`),
        links.length > 0 && h("span", { class: "f-links" }, links));
    });
    const founderLine = founders.length ? h("div", { class: "founders" }, founders)
      : team.people.length ? h("div", { class: "founders" }, `${team.title}: ${team.people.length} names`) : null;

    const former = StartupNote.formerNames(c);
    const soc = c.social || {};
    const socialLinks = [
      extLink(StartupNote.site(c).url, StartupNote.site(c).label, StartupNote.site(c).about || `${c.name}: website`),
      extLink(soc.linkedin, "LinkedIn", `${c.name} on LinkedIn`), extLink(soc.person, "LinkedIn (a person)", `A person at ${c.name} on LinkedIn`),
      extLink(soc.twitter, "X", `${c.name} on X (Twitter)`),
      extLink(soc.crunchbase, "Crunchbase", `${c.name} on Crunchbase`),
    ].filter(Boolean);

    // Locations like "San Francisco, CA, USA" already name the country.
    const loc = [...new Set(String(c.location || "").split(/,\s*/).filter(Boolean))].join(", ");
    const place = loc && (loc.includes(",") || !c.country || loc.includes(c.country)) ? loc : [loc, c.country].filter(Boolean).join(", ");
    const meta = h("div", { class: "meta" },
      c.source && h("span", { class: "chip chip-src", title: sourceLabel(c.source) }, SOURCE_SHORT[c.source] || c.source),
      (c.alsoIn || []).map((s) => h("span", { class: "chip chip-also", title: `Also in the ${sourceLabel(s)} portfolio` }, `also ${SOURCE_SHORT[s] || s}`)),
      place && h("span", {}, place),
      c.teamSize
        ? h("span", { class: "chip", title: "Team size" }, `${Number(c.teamSize).toLocaleString("en")} ${c.teamSize === 1 ? "person" : "people"}`)
        : c.teamSizeRange && h("span", { class: "chip", title: "Team size" }, `${c.teamSizeRange} people`),
      c.stage && !/^(exit|exited)$/i.test(c.stage) && !(c.source === "yc" && c.stage === "Early") && h("span", { class: "chip", title: "Stage" }, c.stage),
      lastRound(c) && roundChip(c),
      money(c.totalRaised) && h("span", { class: "chip", title: "Total raised, as reported by the source" }, `${money(c.totalRaised)} raised`),
      c.year && h("span", { class: "chip" }, UI.joined(c)),
      c.program && c.program !== `YC ${UI.joined(c)}` && c.program !== sourceLabel(c.source) && c.program !== SOURCE_SHORT[c.source] && h("span", { class: "chip wide" }, c.program),
      (c.tags || []).slice(0, 3).map((t, i) => h("span", { class: i ? "chip wide" : "chip" }, t)),
      socialLinks.length > 0 && h("span", { class: "social" }, socialLinks),
    );

    return h("article", { class: `card${isSel ? " selected" : ""}`, dataset: { key } },
      cb,
      UI.logo(c),
      h("div", { class: "body" },
        c.id && h("div", { class: "card-acts" }, UI.saveButton(c, "link-btn"), UI.emailButton("Email", () => window.StartupNote.mail(c), "link-btn", { "aria-label": `Email ${c.name} to someone` }), h("a", { class: "link-btn", href: Profile.url(c.id), "aria-label": `${c.name}: full profile` }, "Profile →")),
        h("div", { class: "name" }, title, former.length > 0 && h("span", { class: "formerly" }, `formerly ${former.join(", ")}`), badges),
        c.description && h("div", { class: "desc" }, c.description),
        showFit && fits.get(c) && UI.fitReasons(fits.get(c).reasons),
        founderLine,
        meta,
      ),
    );
  }

  // The startup page draws what is already here instead of loading it again.
  $("results").addEventListener("click", (e) => {
    const a = e.target.closest(".card a[href^='startup.html']");
    const c = a && companies.find((x) => x.__uid === a.closest(".card").dataset.key);
    if (c && !c.lean) keepForPage(c);
  });
  // A tap anywhere on a card opens the startup, like its name does. Not while
  // text is being marked, and not on the card's own links and buttons.
  $("results").addEventListener("click", (e) => {
    const card = e.target.closest(".card[data-key]"), a = card && card.querySelector("a[href^='startup.html']");
    if (!a || e.target.closest("a, button, input, label, select, summary, details") || String(getSelection()).trim()) return;
    if (e.ctrlKey || e.metaKey) open(a.href, "_blank", "noopener"); else a.click();
  });
  // What "this page" is: a page of the list, or the top of the inbox.
  const shownNow = () => (view === "list" ? pageSlice() : filtered.slice(0, PER_PAGE));
  // The box on top stands for the whole list, not for a page of it.
  function syncPageCheckbox() {
    const all = selected.size > 0 && filtered.length > 0 && filtered.every((c) => selected.has(c.__uid));
    const cb = $("cb-all");
    cb.checked = all;
    cb.indeterminate = selected.size > 0 && !all;
  }

  $("cb-all").addEventListener("change", (e) => {
    const before = [...selected];
    pick.add(filtered, e.target.checked);
    // A choice made by hand is easily lost here, so it can come back.
    if (e.target.checked && before.length) UI.toast("All of them selected", `You had ${plural(before.length, "startup", "startups")} ticked before.`, { label: `Back to ${before.length === 1 ? "that one" : `those ${before.length.toLocaleString("en")}`}`, run: () => { const had = new Set(before); pick.clear(); pick.add(companies.filter((c) => had.has(c.__uid))); } });
  });
  pick.chooser($("btn-select"));

  // ── Toolbar ───────────────────────────────────────────────────────────────────
  function updateToolbar() {
    const n = selected.size;
    const label = $("sel-label");
    const all = total();
    if (n > 0) label.replaceChildren(h("b", {}, n.toLocaleString("en")), " selected");
    else label.replaceChildren("Select ", ...(all > 1 ? ["all ", amount(all, passedHidden)] : [all === 1 ? "it" : "all"]));
    $("btn-select").textContent = n > 0 ? "Change" : "or just some";
    $("btn-select").disabled = Boolean(partial) || !filtered.length;
    // The number is on the buttons already; what was hidden is worth a line.
    $("count").classList.toggle("is-said", all !== null && !passedHidden);
    $("count").replaceChildren(...(all === null ? [`Searching ${partial.startups.toLocaleString("en")} startups…`] : [amount(all, passedHidden), ` ${all === 1 ? "startup" : "startups"}${passedHidden ? `, ${passedHidden.toLocaleString("en")} you passed on hidden` : ""}`]));
    $("cb-all").disabled = Boolean(partial);
    $("bar").classList.toggle("is-asked", asked() && $("found").hidden);
    $("btn-share").hidden = mine !== "saved" || !filtered.length;
    $("btn-share").disabled = filtered.length > SHARE_MAX;
    $("btn-mail").hidden = !(mine === "saved" && filtered.length);
    $("btn-share").title = filtered.length > SHARE_MAX ? `A link holds up to ${SHARE_MAX} startups` : "Anyone with the link sees these startups";
    const hasData = !partial && (n > 0 || filtered.length > 0);
    $("btn-pipe").disabled = !hasData;
    $("btn-export").disabled = $("btn-tools").disabled = !hasData;
    $("btn-tools").textContent = view !== "inbox" ? "Select, export" : n > 0 ? `Export ${n.toLocaleString("en")}` : "Export"; // the inbox has its boxes in the window
    $("btn-export").replaceChildren(h("span", {}, "Export", ...(!hasData ? [] : n > 0 ? [` ${(n + pick.others()).toLocaleString("en")} selected`] : filtered.length > 1 ? [" all ", amount(filtered.length, passedHidden)] : [])));
    const scope = n > 0 ? `${n.toLocaleString("en")} selected` : `all ${filtered.length.toLocaleString("en")} shown`;
    $("btn-pipe").title = `Send ${scope} to Google Sheets, Airtable, Notion or monday.com`;
    $("btn-export").title = `Excel, CSV, JSON or copy: ${scope}, with the columns you want`;
  }

  // On a phone the downloads wait behind one button, so the startups come first.
  function showTools(open) { $("bar").classList.toggle("tools-open", open); $("btn-tools").setAttribute("aria-expanded", String(open)); }
  $("btn-tools").addEventListener("click", () => { if (view === "inbox") $("btn-export").click(); else showTools(!$("bar").classList.contains("tools-open")); });

  // ── "What do you back?" ─────────────────────────────────────────────────────
  // One tap instead of a form: a thesis with only sectors in it. The answer says
  // how many there are and what can be done with them.
  const PICKS = StartupFind.PICKS;
  const PICK_IDS = new Set(PICKS.map(([id]) => id));
  const onlyPicks = (t) => t.themes.length > 0 && t.themes.every((id) => PICK_IDS.has(id)) && ThesisMatch.toParam(t) === ThesisMatch.toParam({ themes: t.themes });
  const otherThanThesis = () => Boolean(state().q) || activeFilterCount() > 0 || Boolean(ids);
  const asked = () => Boolean(thesis) || otherThanThesis();
  $("picks").append(...PICKS.map(([id, label]) => {
    const b = h("button", { type: "button", class: "toggle", "aria-pressed": "false", dataset: { pick: id } }, label);
    b.addEventListener("click", () => {
      const t = ThesisMatch.fromParam(thesis);
      const themes = t.themes.includes(id) ? t.themes.filter((x) => x !== id) : [...t.themes, id];
      thesis = ThesisMatch.toParam({ ...t, themes });
      ids = null;
      openId = "";
      if (inbox) inbox.restart();
      apply();
      writeUrl(true);
    });
    return b;
  }), h("a", { class: "picks-more", href: "thesis.html" }, "Describe your fund →"));
  const follow = window.Follow.button("thesis", () => thesis, "", "btn btn-sm");
  const scout = h("a", { class: "found-scout", title: "Find startups that are in no accelerator yet, with your own ChatGPT or Claude" }, "Scout for new ones →");
  const found = h("p", { role: "status" });
  $("found").append(found, follow, scout);
  function drawPicks(t) {
    for (const b of $("picks").querySelectorAll("[data-pick]")) b.setAttribute("aria-pressed", String(t.themes.includes(b.dataset.pick)));
    const on = onlyPicks(t);
    renderNext(on ? t.themes : []);
    $("found").hidden = !on;
    const names = on ? t.themes.map((id) => PICKS.find(([x]) => x === id)[1]) : [];
    const what = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "";
    if (window.Tips) window.Tips.about({ sector: what });
    if (!on) return;
    const n = total();
    const searched = $("q").value.trim();
    found.replaceChildren(h("b", {}, n === null ? what : `${n.toLocaleString("en")} ${what}`), ` ${n === 1 ? "startup" : "startups"}${searched ? ` for “${searched}”` : ""}, the most active first`);
    follow.draw();
    scout.href = `scout.html?${new URLSearchParams({ mode: "startups", for: `${what} startups that nobody has funded yet` })}`;
  }

  // ── Export ────────────────────────────────────────────────────────────────────
  let these = null; // the pipeline window for a list of its own: one open startup, or what an export was about
  function sendThese(list, what) {
    these = { list, what };
    $("btn-pipe").disabled = false;
    $("btn-pipe").click();
    $("pipe").addEventListener("close", () => { these = null; updateToolbar(); }, { once: true });
  }
  // Ticked ones in the order of the list, then those the list doesn't show now.
  function exportData() {
    if (these) return these.list;
    if (!selected.size) return filtered;
    const here = filtered.filter((c) => selected.has(c.__uid)), shown = new Set(here);
    return [...here, ...companies.filter((c) => selected.has(c.__uid) && !shown.has(c))];
  }

  const yes = (v) => (v ? "Yes" : "No");
  const people = (c) => (c.founders || []).filter((f) => f && f.name);
  // One founder's value on their own row, everybody's on the startup's row.
  const ofPeople = (get) => (c, p) => (p ? get(p) || "" : people(c).map(get).filter(Boolean).join("; "));
  const roundOf = (c) => lastRound(c) || {};
  const COLUMNS = [
    ["Source", (c) => sourceLabel(c.source || ""), "Accelerator"],
    ["Name", (c) => c.name, "Startup"],
    ["Description", (c) => c.description, "Startup"],
    ["Website", (c) => c.website, "Links"],
    ["Location", (c) => c.location, "Startup"],
    ["Country", (c) => c.country, "Startup"],
    ["Region", (c) => c.region, "Startup"],
    ["Subregion", (c) => c.subregion, "Startup"],
    ["Industries", (c) => (c.tags || []).join("; "), "Startup"],
    ["Year", (c) => Number(c.year) || c.year || "", "Accelerator"],
    ["Program", (c) => c.program, "Accelerator"],
    ["Founders", (c, p) => (p ? p.name : people(c).map((f) => (f.role ? `${f.name} (${f.role})` : f.name)).join("; ")), "Founders"],
    ["Founder Role", ofPeople((f) => f.role), "Founders", true],
    ["Founder LinkedIn", ofPeople((f) => f.linkedin), "Founders"],
    ["Founder X", ofPeople((f) => f.twitter), "Founders"],
    ["Founder GitHub", ofPeople((f) => f.github), "Founders"],
    ["Founder Websites", ofPeople((f) => f.website), "Founders"],
    ["Investor / Acquirer", (c) => c.extra?.investor, "Money"],
    ["IsExit", (c) => yes(c.isExit), "Status"],
    ["IsUnicorn", (c) => yes(c.isUnicorn), "Status"],
    ["IsBCorp", (c) => yes(c.isBCorp), "Status"],
    ["IsCurrentSession", (c) => yes(c.isCurrentSession), "Status"],
    ["LinkedIn", (c) => c.social?.linkedin, "Links"],
    ["Twitter", (c) => c.social?.twitter, "Links"],
    ["Facebook", (c) => c.social?.facebook, "Links"],
    ["Crunchbase", (c) => c.social?.crunchbase, "Links"],
    ["Logo", (c) => c.logo, "Links"],
    ["Also In", (c) => (c.alsoIn || []).map(sourceLabel).join("; "), "Accelerator"],
    ["Still Listed", (c) => (c.listed === false ? `No (since ${c.delistedAt || "?"})` : "Yes"), "Status"],
    ["Status", (c) => STATUS_LABELS[c.status], "Status"],
    ["Team Size", (c) => Number(c.teamSize) || c.teamSize || "", "Startup"],
    ["Hiring", (c) => (c.isHiring == null ? "" : yes(c.isHiring)), "Status"],
    ["Stage", (c) => c.stage, "Money"],
    ["First Seen", (c) => c.firstSeen, "Status"],
    ["Team Size Range", (c) => c.teamSizeRange, "Startup"],
    ["Total Raised (USD)", (c) => Number(c.totalRaised) || "", "Money"],
    ["Last Round", (c) => roundOf(c).stage, "Money"],
    ["Last Round Date", (c) => roundOf(c).date, "Money"],
    ["Last Round (EUR)", (c) => Number(roundOf(c).amountEur) || "", "Money"],
    ["Round Investors", (c) => (roundOf(c).investors || []).join("; "), "Money"],
    ["Profile", (c) => c.id && `${UI.SITE}startup.html?id=${encodeURIComponent(c.id)}`, "Links"],
    ["ID", (c) => c.id, "Startup"],
  ];
  const PRESETS = [
    ["short", "Short list", ["Name", "Description", "Website", "Country", "Industries", "Year", "Source", "LinkedIn"]],
    ["founders", "Founders", ["Name", "Website", "Country", "Founders", "Founder Role", "Founder LinkedIn", "Founder X", "LinkedIn"]],
    ["money", "Money", ["Name", "Website", "Country", "Stage", "Last Round", "Last Round Date", "Last Round (EUR)", "Round Investors", "Total Raised (USD)", "Team Size", "Status"]],
  ];
  const firstLine = (s) => { const t = String(s || "").replace(/\s+/g, " ").trim(), m = /^.{20,160}?[.!?](?=\s|$)/.exec(t); return m ? m[0] : t.length > 160 ? `${t.slice(0, 157).replace(/\s+\S*$/, "")}…` : t; };
  $("btn-export").addEventListener("click", () => (selected.size ? pick.exportAll(exportHere) : exportHere()));
  const exportHere = () => window.Export.open(exportWhat());
  // What changes about a startup after somebody downloaded it: a round, a sale, the end.
  const roundDay = (c) => ((c.rounds || [])[0] || {}).date || "";
  const exportWhat = () => ({
    fact: (c) => `${c.status || ""}|${c.isExit ? 1 : ""}|${roundDay(c)}`,
    what: (c, at) => (roundDay(c) >= at ? "raised" : c.status === "acquired" ? "bought" : c.status === "public" ? "went public" : c.status === "inactive" ? "closed" : "with other news"),
    page: "startups", also: pick.others() ? [[`Everything you selected (${(selected.size + pick.others()).toLocaleString("en")})`, () => pick.everything(exportHere)]] : null, file: `startups-${fileLabel()}`, columns: COLUMNS, presets: PRESETS, people, ready: Whole.whole,
    picked: selected.size ? exportData() : null, all: filtered, pickThem: () => pick.start(),
    send: { label: "send them to Google Sheets, Airtable, Notion or monday", run: (list) => sendThese(list, `${plural(list.length, "startup", "startups")}, one row each`) },
    line: (c) => [`${c.name}${c.country ? ` (${c.country})` : ""}`, [firstLine(c.description), c.website].filter(Boolean).join(" ")].filter(Boolean).join(": "),
    links: [["Only the websites", (c) => [c.website]], ["Only the founders’ LinkedIn pages", (c) => people(c).map((f) => f.linkedin)], ["Only the companies’ LinkedIn pages", (c) => [c.social?.linkedin]]],
  });

  function fileLabel() {
    const s = state();
    const yr = s.yearFrom || s.yearTo ? `${s.yearFrom || "all"}-${s.yearTo || "now"}` : "";
    const parts = [s.q, s.source, s.country, s.region, yr, s.industry].filter(Boolean);
    const label = parts.join("-").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
    return label || "portfolio";
  }

  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ── Add to pipeline ───────────────────────────────────────────────────────────
  // Hands the selected (or shown) startups to Google Sheets, Airtable, Notion
  // or monday.com as a pipeline-ready table. Nothing is sent anywhere from this
  // page and no token is ever asked for: it copies or downloads, then shows the
  // import steps. integrations/push.js does the direct, repeatable sync.
  const GUIDE = "https://github.com/yigitmeteozcan/startups/tree/main/integrations";
  const PUSH_JS = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/integrations/push.js";
  const MATCH_JS = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/docs/match.js";
  const SHEETS_PASTE_MAX = 5000;

  const pipeFile = (ext) => `startup-pipeline-${fileLabel()}.${ext}`;
  function downloadPipelineCsv(data) {
    // No BOM here: these tools read UTF-8 anyway, and "Merge with CSV" in Notion
    // needs the first column to be named exactly "Company".
    download(new Blob([StartupPipeline.toCsv(data, sourceLabel)], { type: "text/csv;charset=utf-8" }), pipeFile("csv"));
  }
  async function downloadPipelineXlsx(data) {
    download(await window.Export.xlsx({ head: StartupPipeline.HEADERS, rows: data.map((c) => StartupPipeline.toCells(c, sourceLabel)) }), pipeFile("xlsx"));
  }

  // The push.js options for what is on screen, or null when they can't say it
  // (a place picked on the globe, or a very long hand-made selection).
  function pushOptions(data) {
    const quote = (v) => `'${String(v).replace(/'/g, "'\\''")}'`;
    if (these || onlyTicked || selected.size || mine || ids) return data.length <= 60 && data.every((c) => c.id) ? [`--ids=${quote(data.map((c) => c.id).join(","))}`] : null;
    if (place) return null;
    const s = state();
    const out = [];
    // Free text can come from a shared link: keep it to plain words.
    const q = s.q.replace(/[^\p{L}\p{N}\p{M} ._-]+/gu, " ").trim();
    if (q) out.push(`--search=${quote(q)}`);
    for (const [id, name] of [["source", "source"], ["country", "country"], ["region", "region"], ["industry", "industry"], ["status", "status"], ["yearFrom", "year-from"], ["yearTo", "year-to"]]) {
      if (s[id]) out.push(`--${name}=${quote(s[id])}`);
    }
    for (const [f, name] of [["isHiring", "hiring"], ["isUnicorn", "unicorn"], ["isExit", "exit"], ["isBCorp", "bcorp"], ["hasFounders", "has-founders"]]) {
      if (s[f]) out.push(`--${name}`);
    }
    if (thesis) out.push(`--thesis=${quote(thesis)}`);
    if (s.isNew) out.push(`--new-since=${newCutoff}`);
    if (s.isFunded) out.push(`--funded-since=${fundedCutoff}`);
    // push.js refuses more than 500 by default; leave room to grow.
    if (data.length > 400) out.push(`--limit=${Math.ceil((data.length * 1.25) / 100) * 100}`);
    return out;
  }

  const PIPE_TOOLS = {
    sheets: {
      name: "Google Sheets",
      async run(data) {
        if (window.Export.GOOGLE_ID) {
          await window.Export.toGoogle("Startup pipeline", async () => ({ head: StartupPipeline.HEADERS, rows: data.map((c) => StartupPipeline.toCells(c, sourceLabel)) }));
          return { made: true };
        }
        if (data.length <= SHEETS_PASTE_MAX) {
          try {
            await navigator.clipboard.writeText(StartupPipeline.toTsv(data, sourceLabel));
            return { copied: true };
          } catch (_) { /* clipboard blocked: fall through to the file */ }
        }
        downloadPipelineCsv(data);
        return { copied: false };
      },
      steps: ({ copied, made }) => made
        ? [["Look at the new tab: Google asks you once, then the sheet opens from your own Drive."]]
        : copied
        ? [["Open a ", ext("https://sheets.new", "new Google Sheet"), " or your own."], ["Click an empty cell and paste (Ctrl+V, or ⌘V on a Mac)."]]
        : [["Open a ", ext("https://sheets.new", "new Google Sheet"), "."], ["Choose File → Import → Upload and pick the file you just downloaded."]],
    },
    airtable: {
      name: "Airtable",
      command: ["AIRTABLE_TOKEN=YOUR_TOKEN", "--to=airtable --base=YOUR_BASE_ID"],
      find: "YOUR_BASE_ID starts with “app” and is in your base’s link.",
      run: (data) => downloadPipelineCsv(data),
      steps: () => [
        ["Open your base in ", ext("https://airtable.com", "Airtable"), " on a computer."],
        ["Click “+ Add or import” → “CSV file” and pick the file you just downloaded."],
        ["Stuck? ", ext("https://support.airtable.com/docs/importing-third-party-data-into-airtable", "Airtable’s import guide")],
      ],
      warn: (n) => n > 1000 && "Airtable’s free plan holds 1,000 records per base. Narrow your filters if you are on it.",
    },
    notion: {
      name: "Notion",
      command: ["NOTION_TOKEN=YOUR_TOKEN", "--to=notion --page='YOUR_PAGE_LINK'"],
      find: "YOUR_PAGE_LINK is any page you connected your integration to; a database is created there. Already have a database? Use --database='ITS_LINK' instead.",
      run: (data) => downloadPipelineCsv(data),
      steps: () => [
        ["In Notion on a computer, open a page’s ••• menu → Import → CSV and pick the file you just downloaded. It becomes a database."],
        ["Adding to a database you already have? Use its ••• menu → Merge with CSV."],
        ["For a pipeline board, make “Pipeline stage” a Select and add a Board view grouped by it."],
        ["Stuck? ", ext("https://www.notion.com/help/import-data-into-notion", "Notion’s import guide")],
      ],
    },
    monday: {
      name: "monday.com",
      command: ["MONDAY_TOKEN=YOUR_TOKEN", "--to=monday --board=YOUR_BOARD_ID"],
      find: "YOUR_BOARD_ID is the number at the end of your board’s link. Leave --board out to get a new private board.",
      async run(data) {
        try {
          await downloadPipelineXlsx(data);
        } catch (_) {
          downloadPipelineCsv(data); // monday.com imports CSV too
        }
      },
      steps: () => [
        ["In ", ext("https://monday.com", "monday.com"), ", import from Excel, either as a new board or into one you have."],
        ["Pick the file you just downloaded and use “Company” as the item name."],
        ["Map “Pipeline stage” to a Status column, and any others you want."],
        ["Stuck? ", ext("https://support.monday.com/hc/en-us/articles/360000219209-Import-files-from-Excel", "monday.com’s import guide")],
      ],
      warn: (n) => n > 8000 && "monday.com imports about 8,000 rows at a time. Narrow your filters or import in parts.",
    },
  };
  function ext(href, label) {
    return h("a", { href, target: "_blank", rel: "noopener noreferrer" }, label);
  }

  function resetPipe() {
    const n = exportData().length;
    $("pipe-sub").textContent = these ? `${these.what}, with a “Pipeline stage” column to work from.` : selected.size
      ? `${plural(n, "selected startup", "selected startups")}, one row each, with a “Pipeline stage” column to work from.`
      : `${plural(n, "startup", "startups")} matching your filters, one row each, with a “Pipeline stage” column to work from. Tick cards first to send only those.`;
    $("pipe-steps").replaceChildren();
    document.querySelectorAll(".pipe-tool").forEach((b) => b.setAttribute("aria-pressed", "false"));
  }

  function commandBlock(tool, data) {
    if (!tool.command) {
      return h("p", { class: "pipe-more" }, "Want the sheet to fill itself every day? ", ext(`${GUIDE}#google-sheets`, "Use the free Google Sheets script"));
    }
    const options = pushOptions(data);
    if (!options) {
      return h("p", { class: "pipe-more" }, `To push straight into ${tool.name} without files, `, ext(GUIDE, "see the sync script"), ".");
    }
    const code = `curl -O ${PUSH_JS}\n${options.some((o) => o.startsWith("--thesis=")) ? `curl -O ${MATCH_JS}\n` : ""}${tool.command[0]} node push.js ${[tool.command[1], ...options].join(" ")}`;
    const copy = h("button", { type: "button", class: "btn" }, "Copy");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = "Copied";
      } catch (_) {
        copy.textContent = "Select and copy";
      }
    });
    return h("details", { class: "pipe-more" },
      h("summary", {}, `Or push straight into ${tool.name} and keep it updated`),
      h("p", {}, "Runs on your computer with your own token (Node.js 18+, macOS / Linux / Git Bash terminal). Run it again any time: it only adds startups that are not there yet. ", ext(GUIDE, "Setup guide")),
      h("pre", { tabindex: "0" }, code),
      h("p", {}, tool.find),
      copy);
  }

  $("btn-pipe").addEventListener("click", () => {
    resetPipe();
    $("pipe").showModal();
    Whole.whole(exportData()).catch(() => {}); // ready by the time a tool is picked
  });
  $("pipe-close").addEventListener("click", () => $("pipe").close());
  // A click on the backdrop lands on the dialog element itself.
  $("pipe").addEventListener("click", (e) => { if (e.target === $("pipe")) $("pipe").close(); });
  document.querySelectorAll(".pipe-tool").forEach((btn) => btn.addEventListener("click", async () => {
    const tool = PIPE_TOOLS[btn.dataset.tool];
    const data = exportData();
    if (!data.length) return;
    document.querySelectorAll(".pipe-tool").forEach((b) => { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); b.disabled = true; });
    try {
      await Whole.whole(data);
      const result = (await tool.run(data)) || {};
      const warning = tool.warn && tool.warn(data.length);
      $("pipe-steps").replaceChildren(
        h("p", { class: "pipe-done" }, `${plural(data.length, "startup", "startups")} ${result.copied ? "copied" : "downloaded"}. Now, in ${tool.name}:`),
        h("ol", {}, tool.steps(result).map((parts) => h("li", {}, parts))),
        ...(warning ? [h("p", { class: "pipe-warn" }, warning)] : []),
        commandBlock(tool, data));
    } catch (err) {
      $("pipe-steps").replaceChildren(h("p", { class: "pipe-warn" }, `That didn't work: ${err.message}. You can still use Export.`));
    } finally {
      document.querySelectorAll(".pipe-tool").forEach((b) => { b.disabled = false; });
    }
  }));

  // ── Pagination ─────────────────────────────────────────────────────────────────
  function renderPager() {
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    $("pager").hidden = view !== "list" || filtered.length <= PER_PAGE;
    $("page-total").textContent = pages.toLocaleString("en");
    $("page-input").max = String(pages);
    $("page-input").value = String(page + 1);
    $("first").disabled = $("prev").disabled = page === 0;
    $("last").disabled = $("next").disabled = page >= pages - 1;
  }

  function goTo(p) {
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const next = Math.min(Math.max(0, p), pages - 1);
    if (next === page) { renderPager(); return; }
    page = next;
    render();
    writeUrl(true);
    $("results").scrollIntoView({ block: "start" });
    $("results").focus({ preventScroll: true });
  }

  $("first").addEventListener("click", () => goTo(0));
  $("prev").addEventListener("click", () => goTo(page - 1));
  $("next").addEventListener("click", () => goTo(page + 1));
  $("last").addEventListener("click", () => goTo(Infinity));
  $("page-input").addEventListener("change", (e) => goTo((parseInt(e.target.value, 10) || 1) - 1));

  // ── Globe ───────────────────────────────────────────────────────────────────
  // data/geo.json groups company ids by place (city, or country centre when the
  // city is unknown). globe.gl is self-hosted and loaded only on first use.
  let geoPromise = null;
  let globe = null;
  let globePromise = null;
  let selectedKey = "";
  let globePoints = [];

  function ensureGeo() {
    if (!geoPromise) {
      geoPromise = getJson("geo.json").then((g) => {
        geo = g;
        idToPoint = new Map();
        for (const pt of g.points) for (const id of pt.ids) idToPoint.set(id, pt);
        return g;
      });
      geoPromise.catch(() => { geoPromise = null; });
    }
    return geoPromise;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`Could not load ${src}`));
      document.head.append(s);
    });
  }

  function webglAvailable() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (_) {
      return false;
    }
  }

  // Tooltip text is rendered as HTML by globe.gl, so escape everything.
  const escHtml = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  // Paperfinch palette: paper countries on a blue desk, ink bars for cities,
  // accent bars for country centres, amber for the selected place.
  const POV_HOME = { lat: 28, lng: -40, altitude: 2.3 };
  const INK = "#111318";
  const ACCENT = "#4f5dff";
  const SELECTED = "#fab219";
  const isoOf = (key) => String(key || "").split("/")[0];
  const shortPlace = (p) => (p.precision === "city" ? p.place.split(", ")[0] : p.place);
  let countryShapes = null;            // GeoJSON features (Natural Earth 110m)
  let isoCounts = new Map();           // "jp" -> startups in the current filter
  let hoverIso = "";

  // Same-origin fetch; on failure the globe falls back to the satellite texture.
  function loadCountryShapes() {
    return fetch("vendor/countries-110m.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((g) => (g && Array.isArray(g.features) ? g.features : null))
      .catch(() => null);
  }

  const shapeIso = (f) => String((f && f.properties && f.properties.iso2) || "").toLowerCase();

  // Mix paper -> periwinkle by how many startups a country has.
  function capColor(f) {
    const iso = shapeIso(f);
    if (iso && iso === hoverIso) return "#ffffff";
    const n = isoCounts.get(iso) || 0;
    if (!n) return "#e6e5de";
    const max = Math.max(1, ...isoCounts.values());
    const t = Math.min(1, Math.log10(n + 1) / Math.log10(max + 1));
    const mix = (a, b) => Math.round(a + (b - a) * t * 0.85);
    return `rgb(${mix(247, 165)}, ${mix(246, 173)}, ${mix(242, 255)})`;
  }

  function polygonTip(f) {
    const iso = shapeIso(f);
    const n = isoCounts.get(iso) || 0;
    const name = (f.properties && f.properties.name) || "";
    return `<b>${escHtml(name)}</b><br>` +
      (n ? `${n.toLocaleString("en")} startup${n === 1 ? "" : "s"}<br><small>Click to filter by this country</small>` : "<small>No startups in the current filter</small>");
  }

  const pointAlt = (d) => 0.014 + Math.min(0.22, Math.log10(d.count + 1) * 0.055);

  // Paper name tags for the biggest places, pinned to the top of their bar.
  // Phones get a wider view of the globe and fewer tags.
  const narrow = () => $("globe").clientWidth < 560;
  const homePov = () => ({ ...POV_HOME, altitude: narrow() ? 3.3 : POV_HOME.altitude });

  // Only tag places well on the visible side, not ones peeking over the rim.
  function facing(elm) {
    if (!globe) return true;
    const pov = globe.pointOfView();
    const r = Math.PI / 180;
    const a = Number(elm.dataset.lat) * r;
    const b = pov.lat * r;
    const dl = (Number(elm.dataset.lng) - pov.lng) * r;
    return Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(dl) > (narrow() ? 0.62 : 0.4);
  }

  function placeTag(d) {
    const wrap = h("div", { class: "gl-tag" });
    wrap.dataset.lat = String(d.lat);
    wrap.dataset.lng = String(d.lng);
    const tag = h("button", { type: "button", class: "gl-chip", title: d.place },
      h("span", {}, shortPlace(d)), h("b", {}, d.count.toLocaleString("en")));
    tag.addEventListener("click", (e) => { e.stopPropagation(); selectPlace(d.key, { fly: true }); });
    wrap.append(tag);
    return wrap;
  }

  // A few readable labels: the biggest places, skipping ones too close to an
  // already-labelled place so they don't overlap.
  function pickLabels(points) {
    const out = [];
    for (const p of points) {
      if (out.length >= (narrow() ? 5 : 10)) break;
      if (out.some((q) => Math.abs(q.lat - p.lat) < 9 && Math.abs(q.lng - p.lng) < 24)) continue;
      out.push(p);
    }
    return out;
  }

  function resizeGlobe() {
    if (!globe) return;
    const el = $("globe");
    if (el.clientWidth && el.clientHeight) globe.width(el.clientWidth).height(el.clientHeight);
  }

  function setSpin(on) {
    if (globe) globe.controls().autoRotate = on;
    $("gt-spin").setAttribute("aria-pressed", on ? "true" : "false");
  }

  function ensureGlobe() {
    if (globePromise) return globePromise;
    const status = $("globe-status");
    status.hidden = false;
    status.textContent = "Loading globe…";
    globePromise = (async () => {
      const [, shapes] = await Promise.all([ensureGeo(), loadCountryShapes()]);
      if (!webglAvailable()) throw new Error("Your browser can't show the 3D globe (WebGL is off). The list of places on the right still works.");
      if (!window.Globe) await loadScript("vendor/globe.gl.min.js");
      const el = $("globe");
      globe = window.Globe({ animateIn: true })(el)
        .backgroundColor("rgba(0,0,0,0)")
        .showAtmosphere(true)
        .atmosphereColor("#9aa3ff")
        .atmosphereAltitude(0.16)
        .pointLat("lat")
        .pointLng("lng")
        .pointAltitude(pointAlt)
        .pointRadius((d) => Math.min(0.75, 0.18 + Math.sqrt(d.count) * 0.012))
        .pointColor((d) => (d.key === selectedKey ? SELECTED : d.precision === "city" ? INK : ACCENT))
        .pointLabel((d) =>
          `<b>${escHtml(d.place)}</b><br>${d.count.toLocaleString("en")} startup${d.count === 1 ? "" : "s"}` +
          (d.precision === "country" ? "<br><small>City unknown — shown at the country centre</small>" : ""))
        .onPointClick((d) => selectPlace(d.key, { fly: true }))
        .onPointHover((d) => { el.style.cursor = d ? "pointer" : ""; })
        .htmlLat("lat")
        .htmlLng("lng")
        .htmlAltitude(pointAlt)
        .htmlElement(placeTag)
        .htmlTransitionDuration(0)
        .htmlElementVisibilityModifier((elm, visible) => elm.classList.toggle("off", !visible || !facing(elm)))
        .width(el.clientWidth)
        .height(el.clientHeight);
      if (shapes) {
        countryShapes = shapes;
        const mat = globe.globeMaterial();
        mat.color.set("#2536c8");
        if (mat.emissive) mat.emissive.set("#0d1670");
        if ("shininess" in mat) mat.shininess = 6;
        globe
          .polygonsData(shapes)
          .polygonAltitude(0.008)
          .polygonCapColor(capColor)
          .polygonSideColor(() => "rgba(17,28,134,.85)")
          .polygonStrokeColor(() => "rgba(17,19,24,.22)")
          .polygonLabel(polygonTip)
          .polygonsTransitionDuration(200)
          .onPolygonHover((f) => {
            hoverIso = f ? shapeIso(f) : "";
            el.style.cursor = f && isoCounts.get(hoverIso) ? "pointer" : "";
            globe.polygonCapColor(capColor).polygonAltitude((g) => (hoverIso && shapeIso(g) === hoverIso ? 0.016 : 0.008));
          })
          .onPolygonClick((f) => selectCountry(shapeIso(f)));
      } else {
        globe.globeImageUrl("vendor/earth-dark.jpg");
      }
      globe.pointOfView(homePov(), 0);
      const controls = globe.controls();
      controls.autoRotateSpeed = 0.35;
      setSpin(true);
      controls.addEventListener("start", () => setSpin(false));
      if (window.ResizeObserver) new ResizeObserver(resizeGlobe).observe(el);
      else window.addEventListener("resize", resizeGlobe);
      status.hidden = true;
      return globe;
    })();
    globePromise.catch((err) => {
      status.hidden = false;
      status.textContent = err.message;
      globePromise = null;
    });
    return globePromise;
  }

  // Aggregate the currently filtered companies per place.
  function placeCounts() {
    const byKey = new Map();
    let unplaced = 0;
    for (const c of filtered) {
      const pt = idToPoint && idToPoint.get(c.id);
      if (!pt) { unplaced++; continue; }
      const e = byKey.get(pt.key) || { key: pt.key, place: pt.place, country: pt.country, lat: pt.lat, lng: pt.lng, precision: pt.precision, count: 0 };
      e.count++;
      byKey.set(pt.key, e);
    }
    return { points: [...byKey.values()].sort((a, b) => b.count - a.count), unplaced };
  }

  function updateGlobe() {
    if (!geo) {
      ensureGeo().then(updateGlobe, () => {
        $("globe-status").hidden = false;
        $("globe-status").textContent = "Couldn't load the map data.";
      });
      return;
    }
    const { points, unplaced } = placeCounts();
    globePoints = points;
    isoCounts = new Map();
    for (const p of points) isoCounts.set(isoOf(p.key), (isoCounts.get(isoOf(p.key)) || 0) + p.count);
    if (globe) {
      globe.pointsData(points).htmlElementsData(pickLabels(points));
      if (countryShapes) globe.polygonCapColor(capColor);
    }
    if (selectedKey && points.some((p) => p.key === selectedKey)) selectPlace(selectedKey);
    else renderOverview(points, unplaced);
  }

  // Click a country: filter everything (list, stats, globe) to it.
  function selectCountry(iso) {
    if (!iso || !isoCounts.get(iso) || !geo) return;
    const pt = geo.points.find((p) => isoOf(p.key) === iso && p.country);
    const name = pt && pt.country;
    const sel = $("country");
    if (!name || ![...sel.options].some((o) => o.value === name)) return;
    sel.value = name;
    place = "";
    selectedKey = "";
    apply();
    writeUrl(true);
    flyToCountry(iso);
  }

  function flyToCountry(iso) {
    const pts = globePoints.filter((p) => isoOf(p.key) === iso);
    if (!globe || !pts.length) return;
    const n = pts.reduce((s, p) => s + p.count, 0);
    const lat = pts.reduce((s, p) => s + p.lat * p.count, 0) / n;
    const lng = pts.reduce((s, p) => s + p.lng * p.count, 0) / n;
    setSpin(false);
    globe.pointOfView({ lat, lng, altitude: 1.4 }, 900);
  }

  function renderOverview(points, unplaced) {
    selectedKey = "";
    const total = points.reduce((n, p) => n + p.count, 0);
    const cf = $("country").value;
    $("gp-title").textContent = cf ? `Startups in ${cf}` : "Startups around the world";
    $("gp-sub").textContent =
      `${total.toLocaleString("en")} startup${total === 1 ? "" : "s"} in ${points.length.toLocaleString("en")} place${points.length === 1 ? "" : "s"}` +
      (unplaced ? ` · ${unplaced.toLocaleString("en")} without a known location` : "") +
      (cf ? "." : ". Click a country to filter, or a bar to see who is there.");
    const rows = [];
    if (cf) {
      const all = h("button", { type: "button", class: "gp-place gp-back" }, h("span", {}, "← All countries"), h("span", {}, ""));
      all.addEventListener("click", () => {
        $("country").value = "";
        place = "";
        apply();
        writeUrl(true);
        if (globe) globe.pointOfView(homePov(), 900);
      });
      rows.push(all);
    }
    const top = points.slice(0, 15);
    const max = top.length ? top[0].count : 1;
    for (const p of top) {
      const bar = h("i", { class: "gp-bar" });
      bar.style.width = `${Math.max(2, Math.round((p.count / max) * 100))}%`;
      const b = h("button", { type: "button", class: "gp-place" }, h("span", {}, p.place), h("span", {}, p.count.toLocaleString("en")), bar);
      b.addEventListener("click", () => selectPlace(p.key, { fly: true }));
      rows.push(b);
    }
    $("gp-places").replaceChildren(...rows);
    $("gp-list").replaceChildren();
    $("gp-show").hidden = true;
    if (globe) globe.pointsData(globePoints);
  }

  function selectPlace(key, { fly = false } = {}) {
    const pt = globePoints.find((p) => p.key === key);
    if (!pt) return;
    selectedKey = key;
    const here = filtered.filter((c) => { const g = idToPoint.get(c.id); return g && g.key === key; });
    $("gp-title").textContent = pt.place;
    $("gp-sub").textContent =
      `${here.length.toLocaleString("en")} startup${here.length === 1 ? "" : "s"}` +
      (pt.precision === "country" ? " · city unknown, shown at the country centre" : "");
    const back = h("button", { type: "button", class: "gp-place gp-back" }, h("span", {}, "← All places"), h("span", {}, ""));
    back.addEventListener("click", () => { renderOverview(globePoints, placeCounts().unplaced); });
    $("gp-places").replaceChildren(back);
    $("gp-list").replaceChildren(
      ...here.slice(0, 40).map((c) => {
        const href = safeUrl(StartupNote.site(c).url);
        const body = [c.name, h("small", {}, [SOURCE_SHORT[c.source] || c.source, c.year, c.description].filter(Boolean).join(" · "))];
        return href
          ? h("a", { class: "gp-co", href, target: "_blank", rel: "noopener noreferrer" }, ...body)
          : h("div", { class: "gp-co" }, ...body);
      })
    );
    const show = $("gp-show");
    show.hidden = false;
    show.textContent = here.length > 40 ? `Show all ${here.length.toLocaleString("en")} in the list →` : "Show in the list →";
    if (globe) {
      globe.pointsData(globePoints);
      if (fly) {
        setSpin(false);
        globe.pointOfView({ lat: pt.lat, lng: pt.lng, altitude: 1.2 }, 900);
      }
    }
  }

  function showView(v) {
    const was = view;
    view = VIEWS.includes(v) ? v : "list";
    document.documentElement.classList.remove("is-early");
    for (const x of VIEWS) $(`view-${x}`).setAttribute("aria-pressed", String(view === x));
    $("globe-view").hidden = view !== "globe";
    $("results").hidden = view !== "list";
    $("inbox").hidden = view !== "inbox";
    $("list-tools").hidden = view === "globe";
    if (view !== "inbox" && inbox) { inbox.leave(); $("tools").prepend($("list-tools")); }
    if (view !== was) render(); else renderPager();
    if (view === "globe") {
      ensureGlobe().then(() => {
        resizeGlobe();
        updateGlobe();
      }, () => updateGlobe());
    }
  }

  for (const x of ["inbox", "list"]) $(`view-${x}`).addEventListener("click", () => {
    try { localStorage.setItem("startups:view", x); } catch (_) { /* private window */ }
    showView(x);
    writeUrl(true);
  });
  $("view-globe").addEventListener("click", () => {
    showView("globe");
    writeUrl(true);
    $("globe-view").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("gp-show").addEventListener("click", () => {
    place = selectedKey;
    showView("list");
    apply();
    writeUrl(true);
    $("results").scrollIntoView({ block: "start" });
  });
  $("place-pill").addEventListener("click", () => {
    place = "";
    apply();
    writeUrl(true);
  });

  // Globe toolbar: zoom, reset, auto-rotate, full screen.
  function zoomBy(f) {
    if (!globe) return;
    const p = globe.pointOfView();
    setSpin(false);
    globe.pointOfView({ lat: p.lat, lng: p.lng, altitude: Math.min(4.5, Math.max(0.3, p.altitude * f)) }, 450);
  }
  $("gt-in").addEventListener("click", () => zoomBy(0.65));
  $("gt-out").addEventListener("click", () => zoomBy(1.5));
  $("gt-reset").addEventListener("click", () => { if (globe) globe.pointOfView(homePov(), 900); });
  $("gt-spin").addEventListener("click", () => setSpin($("gt-spin").getAttribute("aria-pressed") !== "true"));
  // Real full screen where the browser allows it; otherwise (iPhone Safari) a
  // fixed overlay that Escape or the same button closes.
  function setOverlay(on) {
    $("globe-wrap").classList.toggle("is-full", on);
    document.documentElement.classList.toggle("no-scroll", on);
    $("gt-full").setAttribute("aria-pressed", on ? "true" : "false");
  }
  $("gt-full").addEventListener("click", () => {
    const wrap = $("globe-wrap");
    if (document.fullscreenElement) document.exitFullscreen();
    else if (wrap.classList.contains("is-full")) setOverlay(false);
    else if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => setOverlay(true));
    else setOverlay(true);
  });
  document.addEventListener("fullscreenchange", () => {
    $("gt-full").setAttribute("aria-pressed", document.fullscreenElement ? "true" : "false");
    resizeGlobe();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("globe-wrap").classList.contains("is-full")) setOverlay(false);
  });

  // ── Event wiring ──────────────────────────────────────────────────────────────
  let t;
  $("q").addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(() => { apply(); writeUrl(false); }, 150);
  });
  for (const id of SELECTS) $(id).addEventListener("change", () => { apply(); writeUrl(true); });
  document.querySelectorAll(".toggle").forEach((btn) => btn.addEventListener("click", () => {
    const f = btn.dataset.flag;
    setFlag(f, !flags[f]);
    apply();
    writeUrl(true);
  }));
  $("reset").addEventListener("click", () => {
    mine = "";
    ids = null;
    place = "";
    thesis = "";
    $("q").value = "";
    for (const id of SELECTS) $(id).value = "";
    for (const f of FLAGS) setFlag(f, false);
    apply();
    writeUrl(true);
  });
  const showFilters = (open) => { $("filters").classList.toggle("open", open); $("filters-btn").setAttribute("aria-expanded", String(open)); };
  $("filters-btn").addEventListener("click", () => showFilters(!$("filters").classList.contains("open")));

  load();
})();
