"use strict";
// Thesis match page. The matching itself lives in match.js; this file turns a
// typed thesis into filters people can check and change, and lists what fits.

(() => {
  const { $, h, extLink, getJson, fmt, iso, today, fold, pager, marks, fitReasons, saveButton, emailButton } = window.UI;
  const M = window.ThesisMatch;
  const PER_PAGE = 30;
  const FIT = { strong: "Strong fit", good: "Good fit", possible: "Possible fit" };
  const EXAMPLES = [
    ["Fintech in Türkiye and MENA", "Pre-seed and seed fintech in Turkey and MENA. No crypto."],
    ["Climate hardware in Europe", "Early-stage climate and energy companies in Europe, especially hardware and robotics."],
    ["US dev tools, hiring", "Developer tools and cybersecurity startups in the US that are hiring, teams under 50 people."],
    ["Health in Africa", "Healthtech in Africa, up to Series A."],
    ["“Voice agents” from YC", "YC companies working on “voice agents”, joined since 2024"],
  ];
  const KEEP = "startups:thesis"; // the last thesis, on this device only

  let companies = null;
  let funds = null;
  let t = M.clean({});
  let ranked = [];
  let shown = [];
  let only = "";
  let page = 0;

  // ── The thesis as filters ───────────────────────────────────────────────────
  const themeLabel = (id) => M.THEMES.find((x) => x.id === id).label;
  function chip(label, remove, cls = "") {
    const b = h("button", { type: "button", class: `tchip ${cls}`, "aria-label": `Remove ${label}` }, label, h("i", { "aria-hidden": "true" }, "✕"));
    b.addEventListener("click", remove);
    return b;
  }
  function adder(label, groups, pick) {
    const s = h("select", { class: "tadd", "aria-label": label }, h("option", { value: "" }, label));
    for (const [name, options] of groups) {
      const items = options.map(([v, text]) => h("option", { value: v }, text));
      if (name) s.append(h("optgroup", { label: name }, items)); else s.append(...items);
    }
    s.addEventListener("change", () => s.value && pick(s.value));
    return s;
  }
  const byLabel = (a, b) => (a[1] < b[1] ? -1 : 1);
  const change = (patch) => { t = M.clean({ ...t, ...patch }); note([]); apply(); };
  const without = (key, v) => change({ [key]: t[key].filter((x) => x !== v) });
  const plus = (key, v) => change({ [key]: [...t[key], v] });

  function drawBrief() {
    const themes = (skip) => [["", M.THEMES.filter((x) => !skip.includes(x.id)).map((x) => [x.id, x.label]).sort(byLabel)]];
    const places = (skip) => [
      ["Regions", Object.keys(M.REGIONS).filter((x) => !skip.includes(x)).map((x) => [x, x])],
      ["Countries", M.COUNTRIES.filter((x) => !skip.includes(x)).map((x) => [x, x])],
    ];
    const used = [...t.themes, ...t.notThemes];
    $("themes").replaceChildren(...t.themes.map((id) => chip(themeLabel(id), () => without("themes", id))), adder(t.themes.length ? "Add a sector" : "Any sector", themes(used), (v) => plus("themes", v)));
    $("places").replaceChildren(...t.places.map((p) => chip(p, () => without("places", p))), adder(t.places.length ? "Add a place" : "Anywhere", places([...t.places, ...t.notPlaces]), (v) => plus("places", v)));
    $("nots").replaceChildren(
      ...t.notThemes.map((id) => chip(themeLabel(id), () => without("notThemes", id), "tchip-not")),
      ...t.notWords.map((w) => chip(w, () => without("notWords", w), "tchip-not")),
      ...t.notPlaces.map((p) => chip(p, () => without("notPlaces", p), "tchip-not")),
      adder("Leave out a sector", themes(used), (v) => plus("notThemes", v)),
      adder("Leave out a place", places([...t.places, ...t.notPlaces]), (v) => plus("notPlaces", v)));
    $("stages").replaceChildren(...M.STAGES.map(({ id, label }) => {
      const on = t.stages.includes(id);
      const b = h("button", { type: "button", class: "toggle", "aria-pressed": String(on) }, label);
      b.addEventListener("click", () => {
        change({ stages: on ? t.stages.filter((x) => x !== id) : [...t.stages, id] });
        $("stages").children[M.STAGES.findIndex((x) => x.id === id)].focus();
      });
      return b;
    }));

    // A typed "under 30 people" may not be one of the choices: add it.
    const team = t.teamMin || t.teamMax ? `${t.teamMin}-${t.teamMax}` : "";
    if (team && ![...$("team").options].some((o) => o.value === team)) {
      $("team").append(h("option", { value: team }, t.teamMin && t.teamMax ? `${t.teamMin}–${t.teamMax} people` : t.teamMax ? `Up to ${t.teamMax} people` : `${t.teamMin} people or more`));
    }
    $("team").value = team;
    if (t.since && ![...$("since").options].some((o) => o.value === String(t.since))) $("since").append(h("option", { value: String(t.since) }, `Joined ${t.since} or later`));
    $("since").value = t.since ? String(t.since) : "";
    if (t.accelerators.length > 1 && ![...$("accelerator").options].some((o) => o.value === t.accelerators.join("."))) {
      $("accelerator").append(h("option", { value: t.accelerators.join(".") }, t.accelerators.map((a) => M.ACCELERATOR_NAMES[a]).join(", ")));
    }
    $("accelerator").value = t.accelerators.join(".");
    if (document.activeElement !== $("words")) $("words").value = t.words.join(", ");
    $("hiring").setAttribute("aria-pressed", String(t.hiring));
    $("fresh").setAttribute("aria-pressed", String(t.fresh));
    $("confirmed").setAttribute("aria-pressed", String(t.confirmed));
  }

  function note(notes, fund) {
    $("notes").hidden = !notes.length;
    $("notes").replaceChildren(...notes.map((n) => h("li", {}, n)));
    $("fund-note").hidden = !fund;
    if (fund) {
      $("fund-note").replaceChildren(
        h("b", {}, fund.name), ` took part in ${fund.rounds.toLocaleString("en")} public European rounds since 2024, most recently on ${fmt(fund.last)}. These filters are the sectors, places and stages it backs most. `,
        h("a", { href: `investors.html?${new URLSearchParams({ q: fund.name })}` }, "See its profile"));
    }
  }

  const follow = window.Follow.button("thesis", () => M.toParam(t), "", "btn");
  follow.disabled = true;

  // ── Matching ────────────────────────────────────────────────────────────────
  function apply({ keepPage = false } = {}) {
    drawBrief();
    const empty = M.isEmpty(t);
    if (companies) ranked = empty ? [] : M.rank(companies, t, { once: true });
    if (!keepPage) page = 0;
    const param = M.toParam(t);
    const q = param ? `?${new URLSearchParams({ thesis: param })}` : "";
    $("to-explorer").href = `./${q ? `${q}&pipe=1` : ""}`; // opens the explorer with the pipeline dialog
    $("to-explorer").classList.toggle("off", empty);
    $("to-funds").hidden = !t.themes.length && !t.places.length && !t.stages.length;
    $("to-funds").href = `investors.html${q}`;
    $("to-scout").hidden = $("to-funds").hidden;
    $("to-scout").href = `scout.html?${new URLSearchParams({ mode: "startups", for: M.describe(t) })}`;
    $("btn-link").disabled = empty;
    follow.disabled = empty;
    follow.draw();
    show();
  }

  let drawing = 0;
  function show() {
    if (!companies) return;
    const n = { strong: 0, good: 0, possible: 0 };
    for (const r of ranked) n[r.fit]++;
    if (only && !n[only]) only = "";
    shown = only ? ranked.filter((r) => r.fit === only) : ranked;
    const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
    page = Math.min(Math.max(0, page), pages - 1);
    $("fit-switch").hidden = !ranked.length;
    $("fit-switch").replaceChildren(...[["", "All", ranked.length], ...Object.keys(FIT).map((k) => [k, FIT[k].replace(" fit", ""), n[k]])].map(([k, label, count]) => {
      const b = h("button", { type: "button", class: "seg", "aria-pressed": String(only === k), disabled: !count }, label, h("small", {}, count.toLocaleString("en")));
      b.addEventListener("click", () => { only = k; page = 0; show(); });
      return b;
    }));
    $("count").textContent = ranked.length ? `${shown.length.toLocaleString("en")} ${shown.length === 1 ? "startup" : "startups"}` : "";
    const slice = shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["scout", "note", "founder"], slice.map(row)) : [M.isEmpty(t)
      ? h("div", { class: "loading" }, "Write what you back above, or pick a sector, place or stage.", h("small", {}, `${companies.length.toLocaleString("en")} startups are ready to be matched.`))
      : h("div", { class: "loading" }, "No startup here fits all of that.", h("small", {}, "Remove a filter, or widen the stage or the places."))]));
    // The founders' and company pages of the rows on screen, a moment later.
    const turn = ++drawing;
    window.Whole.whole(slice.map((x) => x.company)).then((more) => {
      if (!more || turn !== drawing) return;
      const old = $("results").querySelectorAll(".match");
      slice.forEach((x, i) => { if (!x.company.lean && old[i] && !old[i].contains(document.activeElement)) old[i].replaceWith(row(x)); });
    });
    pager($("pager"), page, pages, (p) => { page = p; show(); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
    writeUrl();
  }

  function row({ company: c, fit, reasons }) {
    const team = window.StartupNote.team(c);
    const people = (team.sure ? team.people : []).filter((f) => f.active !== false).slice(0, 4).flatMap((f, i) => [i ? ", " : "", extLink(f.linkedin, f.name, { title: `${f.name} on LinkedIn` }) || f.name]);
    const src = [c.source, ...(c.alsoIn || [])].map((s) => M.ACCELERATOR_NAMES[s] || s).join(", ");
    return h("article", { class: "match" },
      h("div", { class: "name" }, pick.box({ company: c }, c.name), extLink(window.StartupNote.site(c).url, c.name) || h("span", {}, c.name), h("span", { class: `badge fit fit-${fit}` }, FIT[fit])),
      c.description && h("div", { class: "desc" }, c.description),
      fitReasons(reasons),
      h("div", { class: "meta" },
        h("span", {}, [src, c.program && !src.includes(c.program) ? c.program : c.year].filter(Boolean).join(" · ")),
        people.length > 0 && h("span", { class: "match-people" }, people),
        c.social && extLink(c.social.linkedin, "Company LinkedIn"),
        c.id && h("a", { href: `startup.html?${new URLSearchParams({ id: c.id })}` }, "Full profile"),
        c.id && emailButton("Email", () => window.StartupNote.mail(c), "link-btn", { "aria-label": `Email ${c.name} to someone` }),
        c.id && saveButton(c, "link-btn")));
  }

  // ── Starting points ─────────────────────────────────────────────────────────
  function read() {
    const text = $("text").value.trim();
    if (!text) { t = M.clean({}); note([]); apply(); return; }
    const r = M.parseThesis(text);
    t = r.thesis;
    note(M.isEmpty(t) ? ["Couldn’t find a sector, place or stage in that. Add one, or pick from the filters below"] : r.notes);
    apply();
  }

  const loadFunds = () => (funds ||= getJson("funds.json").catch((err) => { funds = null; throw err; }));
  function useFund(fund) {
    $("fund").value = fund.name;
    $("text").value = "";
    t = M.fromFund(fund);
    note([], fund);
    apply();
  }

  // Investor search box: type, arrow keys, Enter.
  let options = [];
  let active = -1;
  const closeList = () => { $("fund-list").hidden = true; $("fund").setAttribute("aria-expanded", "false"); $("fund").removeAttribute("aria-activedescendant"); active = -1; };
  async function suggest() {
    let all;
    try { all = await loadFunds(); } catch (_) { return; }
    const q = fold($("fund").value.trim());
    const starts = (f) => fold(f.name).startsWith(q);
    options = (q ? all.filter((f) => [f.name, ...(f.alsoWritten || [])].some((n) => fold(n).includes(q))).sort((a, b) => starts(b) - starts(a)) : all).slice(0, 8);
    active = -1;
    $("fund-list").replaceChildren(...(options.length ? options.map((f, i) => {
      const o = h("div", { class: "combo-opt", role: "option", id: `fund-${i}`, "aria-selected": "false" }, h("span", {}, f.name), h("small", {}, `${f.rounds} rounds`));
      o.addEventListener("mousedown", (e) => { e.preventDefault(); closeList(); useFund(f); });
      return o;
    }) : [h("div", { class: "combo-none" }, "No investor with three or more public European rounds by that name.")]));
    $("fund-list").hidden = document.activeElement !== $("fund");
    $("fund").setAttribute("aria-expanded", String(!$("fund-list").hidden));
  }
  $("fund").addEventListener("focus", suggest);
  $("fund").addEventListener("input", suggest);
  $("fund").addEventListener("blur", closeList);
  $("fund").addEventListener("keydown", (e) => {
    if (e.key === "Escape") return closeList();
    if (e.key === "Enter") { const f = options[active] || options[0]; if (f && $("fund").value.trim()) { closeList(); useFund(f); } return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!options.length || $("fund-list").hidden) return;
    active = (active + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
    [...$("fund-list").children].forEach((o, i) => o.setAttribute("aria-selected", String(i === active)));
    $("fund").setAttribute("aria-activedescendant", `fund-${active}`);
  });

  // ── Link, memory, export ────────────────────────────────────────────────────
  function writeUrl(push) {
    const param = M.toParam(t);
    const p = new URLSearchParams();
    if (param) p.set("thesis", param);
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history[push ? "pushState" : "replaceState"](null, "", url);
    try { if (param) localStorage.setItem(KEEP, param); else localStorage.removeItem(KEEP); } catch (_) { /* private window */ }
  }
  function readUrl() {
    const p = new URLSearchParams(location.search);
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
    t = M.fromParam(p.get("thesis"));
    return p;
  }
  addEventListener("popstate", () => { readUrl(); note([]); apply({ keepPage: true }); });

  $("go").addEventListener("click", () => { read(); if (ranked.length) $("brief").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  $("text").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("go").click(); } });
  let timer;
  $("text").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(read, 500); });
  $("tries").append(...EXAMPLES.map(([label, text]) => {
    const b = h("button", { type: "button", class: "inv" }, label);
    b.addEventListener("click", () => { $("text").value = text; $("fund").value = ""; read(); });
    return b;
  }));
  $("team").addEventListener("change", () => { const [lo, hi] = $("team").value.split("-"); change({ teamMin: lo, teamMax: hi }); });
  $("since").addEventListener("change", () => change({ since: $("since").value }));
  $("accelerator").addEventListener("change", () => change({ accelerators: $("accelerator").value.split(".") }));
  $("words").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => change({ words: $("words").value.split(",") }), 300); });
  $("hiring").addEventListener("click", () => change({ hiring: !t.hiring }));
  $("fresh").addEventListener("click", () => change({ fresh: !t.fresh }));
  $("confirmed").addEventListener("click", () => change({ confirmed: !t.confirmed }));
  $("follow-here").replaceWith(follow);
  $("btn-link").addEventListener("click", async () => {
    const b = $("btn-link");
    try { await navigator.clipboard.writeText(location.href); b.textContent = "Copied"; } catch (_) { b.textContent = "Copy it from the address bar"; }
    setTimeout(() => { b.textContent = "Copy link"; }, 2500);
  });
  const people = ({ company: c }) => (c.founders || []).filter((f) => f && f.name);
  const pick = window.Export.list({
    page: "thesis", file: () => `thesis-match-${iso(today())}`, key: (x) => x.company.id || x.company.name,
    card: (x) => ({ ...window.Basket.startup(x.company), from: M.ACCELERATOR_NAMES[x.company.source] || x.company.source }),
    list: () => shown, all: () => ranked, shown: () => shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE), ready: (items) => window.Whole.whole(items.map((x) => x.company)), people,
    save: (items) => { marks.setMany("saved", items.map((x) => x.company.id), true); show(); return items.length; },
    columns: [
      ["Fit", (x) => FIT[x.fit], "Fit"], ["Company", (x) => x.company.name, "Startup"], ["Why", (x) => x.reasons.filter((r) => r.state !== "unknown").map((r) => r.text).join("; "), "Fit"], ["Not known", (x) => x.reasons.filter((r) => r.state === "unknown").map((r) => r.text).join("; "), "Fit"],
      ["Website", (x) => x.company.website, "Links"], ["Description", (x) => x.company.description, "Startup"], ["Country", (x) => x.company.country, "Startup"], ["Accelerator", (x) => M.ACCELERATOR_NAMES[x.company.source] || x.company.source, "Startup"], ["Year", (x) => Number(x.company.year) || x.company.year, "Startup"],
      ["Founders", (x, p) => (p ? p.name : people(x).map((f) => f.name).join("; ")), "Founders"], ["Founder LinkedIn", (x, p) => (p ? p.linkedin : people(x).map((f) => f.linkedin).filter(Boolean).join(" ")), "Founders"],
      ["Company LinkedIn", (x) => (x.company.social || {}).linkedin, "Links"], ["Startup ID", (x) => x.company.id, "Startup"],
    ],
    presets: [["short", "Short list", ["Fit", "Company", "Description", "Website", "Country", "Accelerator"]], ["founders", "Founders", ["Company", "Fit", "Website", "Founders", "Founder LinkedIn"]]],
    line: ({ company: c }) => [c.name, [c.description, c.website].filter(Boolean).join(" ")].filter(Boolean).join(": "),
    links: [["Only the websites", (x) => [x.company.website]], ["Only the founders’ LinkedIn pages", (x) => people(x).map((f) => f.linkedin)]],
  });

  const year = new Date().getFullYear();
  $("since").append(...[0, 1, 2, 3, 5, 10].map((n) => h("option", { value: String(year - n) }, `Joined ${year - n} or later`)));
  $("accelerator").append(...Object.entries(M.ACCELERATOR_NAMES).map(([id, name]) => h("option", { value: id }, name)));

  // ── Start ───────────────────────────────────────────────────────────────────
  const p = readUrl();
  if (!p.has("thesis") && !p.has("fund")) {
    try { t = M.fromParam(localStorage.getItem(KEEP)); } catch (_) { /* private window */ }
  }
  drawBrief();
  if (p.get("fund")) {
    const want = fold(p.get("fund"));
    loadFunds().then((all) => {
      const f = all.find((x) => fold(x.name) === want) || all.find((x) => (x.alsoWritten || []).some((n) => fold(n) === want));
      if (f) useFund(f);
      else note([`No investor called “${p.get("fund").slice(0, 80)}” has three or more public European rounds here`]);
    }).catch(() => note(["Couldn’t load the fund profiles. Try again in a moment"]));
  }
  getJson("list.json").then((all) => {
    companies = window.Whole.open(all);
    apply({ keepPage: true });
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the startups.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
