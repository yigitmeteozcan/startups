"use strict";
// Investors page: data/funds.json, counted from the rounds in data/funding.json
// (Tech.eu Funding Explorer, CC BY 4.0). With a sector, country or stage chosen,
// investors are ranked by how much of what they back looks like that.

(() => {
  const { $, h, extLink, getJson, euros, iso, fmt, today, fold, pager, DAY } = window.UI;
  const M = window.ThesisMatch;
  const PER_PAGE = 30;
  const SELECTS = ["sector", "country", "stage", "active", "sort"];
  let funds = [];
  let shown = [];
  let brief = ""; // a whole thesis handed over by the thesis page
  let page = 0;

  const themeLabel = (id) => (M.THEMES.find((x) => x.id === id) || { label: id }).label;
  const total = (pairs) => pairs.reduce((n, x) => n + x[1], 0);

  // The thesis page's thesis, narrowed by the menus here.
  function wanted() {
    const t = M.fromParam(brief);
    const pick = (key, v) => (v ? [v] : t[key]);
    return M.clean({ ...t, themes: pick("themes", $("sector").value), places: pick("places", $("country").value), stages: pick("stages", $("stage").value) });
  }

  function apply(keep) {
    const q = fold($("q").value.trim());
    const from = Number($("active").value) > 0 ? iso(today() - Number($("active").value) * DAY) : "";
    const list = funds.filter((f) => (!q || [f.name, ...(f.alsoWritten || [])].some((n) => fold(n).includes(q))) && (!from || f.last >= from));
    const t = wanted();
    const filtering = t.themes.length || t.places.length || t.stages.length;
    shown = filtering ? M.rankFunds(list, t) : list.map((fund) => ({ fund, hits: [] }));
    const sort = $("sort").value;
    if (sort === "rounds") shown.sort((a, b) => b.fund.rounds - a.fund.rounds);
    if (sort === "last") shown.sort((a, b) => (a.fund.last < b.fund.last ? 1 : -1));
    if (sort === "name") shown.sort((a, b) => a.fund.name.localeCompare(b.fund.name, undefined, { sensitivity: "base" }));
    $("brief-row").hidden = !brief;
    $("brief-pill").textContent = brief ? `Backers of: ${M.describe(M.fromParam(brief))}` : "";
    if (!keep) page = 0;
    render(t);
  }

  function render(t) {
    const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
    page = Math.min(Math.max(0, page), pages - 1);
    $("count").textContent = `${shown.length.toLocaleString("en")} ${shown.length === 1 ? "investor" : "investors"}`;
    const slice = shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["lp", "scout"], slice.map((x) => row(x, t))) : [h("div", { class: "loading" }, "No investor matches.", h("small", {}, "Only investors with three or more public European rounds since 2024 are listed."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(t); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
    writeUrl();
  }

  // "Fintech 41%": the share of the fund's deals, wanted ones first and marked.
  function shares(label, pairs, of, name, on) {
    if (!pairs.length) return null;
    const list = [...pairs].sort((a, b) => on(b[0]) - on(a[0])).slice(0, 4);
    return h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, label),
      h("div", { class: "fund-text shares" }, list.map(([k, n]) => h("span", { class: `share${on(k) ? " share-on" : ""}`, title: `${n} of ${of} rounds` }, name(k), h("b", {}, `${Math.max(1, Math.round((n / of) * 100))}%`)))));
  }

  function card(f) {
    const b = h("button", { type: "button", class: "btn btn-sm", "aria-haspopup": "dialog", title: `${f.name} in one picture, to share` }, "Card");
    b.addEventListener("click", () => window.FundCard.open(window.UI, funds, f.name));
    return b;
  }

  function row({ fund: f }, t) {
    const places = M.countriesOf(t.places);
    const fill = (name) => {
      const b = h("button", { type: "button", class: "inv-link", title: `Show ${name}` }, name);
      b.addEventListener("click", () => { brief = ""; for (const id of SELECTS) $(id).value = ""; $("q").value = name; apply(); $("q").scrollIntoView({ block: "center" }); });
      return b;
    };
    return h("article", { class: "fund" },
      h("div", { class: "fund-main" },
        h("div", { class: "name" }, pick.box({ fund: f }, f.name), h("span", {}, f.name)),
        shares("Sectors", f.themes, f.rounds, themeLabel, (k) => t.themes.includes(k)),
        shares("Countries", f.countries, f.rounds, (k) => k, (k) => places.has(k)),
        f.stages.length > 0 && shares("Stages", f.stages, total(f.stages), M.stageLabel, (k) => t.stages.includes(k)),
        h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, "Latest"),
          h("span", { class: "fund-text" }, f.recent.flatMap((r, i) => [i ? ", " : "", extLink(r.url, r.company, { title: `${fmt(r.date)}, Tech.eu Funding Explorer` }) || r.company]))),
        f.with.length > 0 && h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, "Often with"),
          h("span", { class: "fund-text" }, f.with.flatMap(([name], i) => [i ? ", " : "", fill(name)])))),
      h("div", { class: "fund-side" },
        h("div", {}, h("b", {}, f.rounds.toLocaleString("en")), h("span", {}, "rounds since 2024")),
        f.medianEur && h("div", {}, h("b", {}, euros(f.medianEur)), h("span", {}, "usual round")),
        h("div", { class: "fund-links" },
          h("a", { class: "btn btn-sm btn-ink", href: `thesis.html?${new URLSearchParams({ fund: f.name })}`, title: `Accelerator startups that look like what ${f.name} backs` }, "Startups that fit"),
          window.Follow.button("investor", () => f.name, f.name),
          h("a", { class: "btn btn-sm", href: `scout.html?${new URLSearchParams({ mode: "startups", for: `Startups that fit ${f.name}` })}`, title: `Look for startups nobody lists yet that fit ${f.name}, with your own ChatGPT or Claude` }, "Scout"),
          h("a", { class: "btn btn-sm", href: `funding.html?${new URLSearchParams({ q: f.name })}` }, "Its rounds"),
          card(f))));
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    for (const id of SELECTS) {
      const v = p.get(id) || "";
      $(id).value = [...$(id).options].some((o) => o.value === v) ? v : "";
    }
    brief = M.toParam(M.fromParam(p.get("thesis")));
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function writeUrl(push) {
    const p = new URLSearchParams();
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    if (brief) p.set("thesis", brief);
    for (const id of SELECTS) if ($(id).value) p.set(id, $(id).value);
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history[push ? "pushState" : "replaceState"](null, "", url);
  }

  let timer;
  $("q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(apply, 150); });
  for (const id of SELECTS) $(id).addEventListener("change", () => apply());
  $("brief-pill").addEventListener("click", () => { brief = ""; apply(); });
  $("reset").addEventListener("click", () => { brief = ""; $("q").value = ""; for (const id of SELECTS) $(id).value = ""; apply(); });
  $("filters-btn").addEventListener("click", () => $("filters-btn").setAttribute("aria-expanded", String($("filters").classList.toggle("open"))));
  addEventListener("popstate", () => { readUrl(); apply(true); });
  const top = (pairs, name) => pairs.slice(0, 5).map(([k, n]) => `${name(k)} (${n})`).join("; ");
  const names = (pairs) => pairs.map((x) => x[0]).join("; ");
  const pick = window.Export.list({
    page: "investors", noun: ["investor", "investors"], file: () => `investors-${iso(today())}`, key: (x) => x.fund.name,
    list: () => shown, all: () => funds.map((fund) => ({ fund, hits: [] })).filter((x) => !shown.some((y) => y.fund === x.fund)), shown: () => shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE),
    columns: [
      ["Investor", ({ fund: f }) => f.name], ["Rounds since 2024", ({ fund: f }) => f.rounds], ["Latest round", ({ fund: f }) => f.last], ["Median round (EUR)", ({ fund: f }) => f.medianEur],
      ["Sectors", ({ fund: f }) => top(f.themes, themeLabel)], ["Countries", ({ fund: f }) => top(f.countries, (k) => k)], ["Stages", ({ fund: f }) => top(f.stages, M.stageLabel)], ["Often with", ({ fund: f }) => names(f.with)],
      ["Latest companies", ({ fund: f }) => f.recent.map((r) => r.company).join("; ")], ["Accelerator-backed rounds", ({ fund: f }) => f.accelerated], ["Source", () => "Counted from Tech.eu Funding Explorer (CC BY 4.0)"],
    ],
    line: ({ fund: f }) => `${f.name}: ${f.rounds} rounds since 2024, ${names(f.themes.slice(0, 3).map(([k]) => [themeLabel(k)])).replace(/; /g, ", ")}`,
    links: [["Only the names", ({ fund: f }) => [f.name]]],
  });

  getJson("funds.json").then((data) => {
    funds = data;
    const count = (key) => {
      const m = new Map();
      for (const f of funds) for (const [k] of f[key]) m.set(k, (m.get(k) || 0) + 1);
      return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    };
    const fill = (id, entries, name) => $(id).append(...entries.map(([v, n]) => h("option", { value: v }, `${name(v)} (${n.toLocaleString("en")})`)));
    fill("sector", count("themes"), themeLabel);
    fill("country", count("countries"), (k) => k);
    const stages = new Map(count("stages"));
    fill("stage", M.STAGES.filter((s) => stages.has(s.id)).map((s) => [s.id, stages.get(s.id)]), M.stageLabel);
    const asked = new URLSearchParams(location.search).get("card"); // a card somebody shared
    readUrl();
    apply(true);
    $("btn-card").disabled = false;
    $("btn-card").addEventListener("click", () => window.FundCard.open(window.UI, funds, ""));
    if (asked !== null) window.FundCard.open(window.UI, funds, asked);
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the investors.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
