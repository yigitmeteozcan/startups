"use strict";
// Investors page: data/investors.json, counted from the rounds in the Tech.eu
// Funding Explorer (CC BY 4.0). Only investors whose record is complete are here;
// data/funds.json has all of them, and the page says so when one is looked for. With a sector, country or stage chosen,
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
  let usual = 0; // how many startups raise again after an ordinary investor
  let near = null;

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
    const list = funds.filter((f) => (!q || [f.name, ...(f.alsoWritten || []), (f.home && f.home.city) || ""].some((n) => fold(n).includes(q))) && (!from || f.last >= from));
    const t = wanted();
    const filtering = t.themes.length || t.places.length || t.stages.length;
    shown = filtering ? M.rankFunds(list, t) : list.map((fund) => ({ fund, hits: [] }));
    const sort = $("sort").value;
    if (sort === "rounds") shown.sort((a, b) => b.fund.all.rounds - a.fund.all.rounds);
    if (sort === "active") shown.sort((a, b) => b.fund.lastYear - a.fund.lastYear);
    // From 10 startups on, so that two lucky ones don't make a winner.
    if (sort === "next") { shown = shown.filter(({ fund: f }) => f.raisedNext && f.raisedNext[1] >= 10); shown.sort((a, b) => next(b.fund) - next(a.fund)); }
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
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["lp", "scout"], slice.map((x) => row(x, t))) : [nobody()]));
    pager($("pager"), page, pages, (p) => { page = p; render(t); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
    if (near) near.sync();
    writeUrl();
  }

  // Somebody we know too little about: no half record, but where its rounds are.
  let others = null;
  function nobody() {
    const box = h("div", { class: "loading" }, "No investor matches.", h("small", {}, "Try another sector, country or stage."));
    const q = fold($("q").value.trim());
    if (q.length > 1) {
      others ||= getJson("fund-names.json").catch(() => []);
      others.then((list) => {
        const x = q === fold($("q").value.trim()) && (list.find((n) => fold(n[0]) === q) || list.find((n) => fold(n[0]).startsWith(q)) || list.find((n) => [n[0], ...(n[3] || [])].some((s) => fold(s).includes(q))));
        if (x) box.replaceChildren(`${x[0]} is not on this list.`, h("small", {}, `We only show investors we know well enough: home, website and ten rounds. There ${x[1] === 1 ? "is one round" : `are ${x[1]} rounds`} since 2024 to look at.`), h("a", { class: "btn btn-sm", href: `funding.html?${new URLSearchParams({ q: x[0] })}` }, "Show its rounds"));
      });
    }
    return box;
  }

  // "Fintech 41%": the share of the fund's deals, wanted ones first and marked.
  function shares(label, pairs, of, name, on) {
    if (!pairs.length) return null;
    const list = [...pairs].sort((a, b) => on(b[0]) - on(a[0])).slice(0, 4);
    return h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, label),
      h("div", { class: "fund-text shares" }, list.map(([k, n]) => h("span", { class: `share${on(k) ? " share-on" : ""}`, title: `${n} of ${of} rounds` }, name(k), h("b", {}, `${Math.max(1, Math.round((n / of) * 100))}%`)))));
  }

  const next = (f) => f.raisedNext[0] / f.raisedNext[1];
  const pct = (x) => `${Math.round(x * 100)}%`;

  // "Bonn, Germany · founded 2005 · htgf.de"
  function home(f) {
    const x = f.home;
    const place = [...new Set([x.city, x.country])].filter(Boolean).join(", ");
    const bits = [place, x.since && `founded ${x.since}`, x.website && extLink(x.website, new URL(x.website).host.replace(/^www\./, ""))].filter(Boolean);
    return h("p", { class: "fund-home" }, bits.flatMap((b, i) => (i ? [" · ", b] : [b])));
  }

  // What happened after it came in: another round, and did it pay again?
  function after(f) {
    const r = f.raisedNext, bits = [];
    if (r && r[0]) bits.push(h("span", { class: next(f) >= usual * 1.25 ? "fund-up" : "", title: `${r[0]} of the ${r[1]} startups it first backed over a year ago had another round since` }, h("b", {}, pct(next(f))), ` raised another round (usual: ${pct(usual)})`));
    if (f.again) bits.push(`it came back for ${f.again} of its ${f.startups} startups`);
    if (!bits.length) return null;
    return h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, "Since then"), h("span", { class: "fund-text" }, bits.flatMap((b, i) => (i ? [", ", b] : [b]))));
  }

  // The startups that raised the most, and who bought which.
  const list = (names) => h("span", { class: "fund-text" }, names.flatMap((b, i) => (i ? [", ", b] : [b])));
  const best = (f) => f.biggest && h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, "Best funded"), list(f.biggest.slice(0, 4).map(([n, eur]) => h("span", { title: `${euros(eur)} raised in all, as far as announced` }, n))));
  const exits = (f) => f.exits && h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, "Exits"), list([...f.exits.slice(0, 3).map(([n, year, by]) => `${n} (${by ? `${by}, ` : ""}${year})`), ...(f.all.exits > 3 ? [`${f.all.exits - Math.min(3, f.exits.length)} more`] : [])]));

  // More or fewer rounds than in the year before, only when the change is clear.
  function pace(f) {
    const d = f.lastYear - f.yearBefore, clear = Math.abs(d) >= 3 && Math.abs(d) / Math.max(f.yearBefore, 1) >= 0.25;
    return h("div", { title: `${f.yearBefore} in the 12 months before` }, h("b", {}, f.lastYear.toLocaleString("en")),
      h("span", {}, "in the last 12 months", clear && h("i", { class: d > 0 ? "pace-up" : "pace-down" }, d > 0 ? ` ▲ from ${f.yearBefore}` : ` ▼ from ${f.yearBefore}`)));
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
        home(f),
        shares("Sectors", f.themes, f.rounds, themeLabel, (k) => t.themes.includes(k)),
        shares("Countries", f.countries, f.rounds, (k) => k, (k) => places.has(k)),
        f.stages.length > 0 && shares("Stages", f.stages, total(f.stages), M.stageLabel, (k) => t.stages.includes(k)),
        h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, "Latest"),
          h("span", { class: "fund-text" }, f.recent.flatMap((r, i) => [i ? ", " : "", extLink(r.url, r.company, { title: `${fmt(r.date)}, Tech.eu Funding Explorer` }) || r.company]))),
        f.with.length > 0 && h("div", { class: "fund-line" }, h("span", { class: "fund-label" }, "Often with"),
          h("span", { class: "fund-text" }, f.with.flatMap(([name], i) => [i ? ", " : "", fill(name)]))),
        best(f), exits(f), after(f)),
      h("div", { class: "fund-side" },
        h("div", { title: `In ${f.all.startups} startups. ${f.rounds} of the rounds since 2024.` }, h("b", {}, f.all.rounds.toLocaleString("en")), h("span", {}, `rounds since ${f.all.since}`)),
        pace(f),
        f.medianEur && h("div", {}, h("b", {}, euros(f.medianEur)), h("span", {}, "usual round", f.sizesEur && euros(f.sizesEur[0]) !== euros(f.sizesEur[1]) && h("i", { title: "The middle half of its rounds" }, ` ${euros(f.sizesEur[0])} to ${euros(f.sizesEur[1])}`))),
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
    card: ({ fund: f }) => ({ name: f.name, website: f.home && f.home.website, about: `${f.all.rounds} rounds in Europe since ${f.all.since}, lately most in ${f.countries[0][0]}, latest: ${f.recent.slice(0, 3).map((r) => r.company).join(", ")}`, sector: f.themes.slice(0, 3).map(([k]) => themeLabel(k)), raised: f.last, from: "Tech.eu Funding Explorer (CC BY 4.0)", link: `${UI.SITE}investors.html?${new URLSearchParams({ q: f.name })}` }),
    list: () => shown, all: () => funds.map((fund) => ({ fund, hits: [] })).filter((x) => !shown.some((y) => y.fund === x.fund)), shown: () => shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE),
    columns: [
      ["Investor", ({ fund: f }) => f.name], ["Rounds in Europe", ({ fund: f }) => f.all.rounds], ["First known round", ({ fund: f }) => f.all.since], ["Startups backed in Europe", ({ fund: f }) => f.all.startups], ["Exits", ({ fund: f }) => f.all.exits], ["Known exits", ({ fund: f }) => (f.exits || []).map(([n, y, by]) => `${n} (${by ? `${by}, ` : ""}${y})`).join("; ")], ["Best funded startups", ({ fund: f }) => (f.biggest || []).map((x) => x[0]).join("; ")], ["Rounds since 2024", ({ fund: f }) => f.rounds], ["Latest round", ({ fund: f }) => f.last], ["Median round (EUR)", ({ fund: f }) => f.medianEur],
      ["Home", ({ fund: f }) => (f.home ? [...new Set([f.home.city, f.home.country])].filter(Boolean).join(", ") : "")], ["Founded", ({ fund: f }) => (f.home && f.home.since) || ""], ["Website", ({ fund: f }) => (f.home && f.home.website) || ""],
      ["Rounds, last 12 months", ({ fund: f }) => f.lastYear], ["Rounds, 12 months before", ({ fund: f }) => f.yearBefore], ["Startups backed since 2024", ({ fund: f }) => f.startups], ["Backed again", ({ fund: f }) => f.again], ["Raised another round", ({ fund: f }) => (f.raisedNext ? `${f.raisedNext[0]} of ${f.raisedNext[1]}` : "")],
      ["Sectors", ({ fund: f }) => top(f.themes, themeLabel)], ["Countries", ({ fund: f }) => top(f.countries, (k) => k)], ["Stages", ({ fund: f }) => top(f.stages, M.stageLabel)], ["Often with", ({ fund: f }) => names(f.with)],
      ["Latest companies", ({ fund: f }) => f.recent.map((r) => r.company).join("; ")], ["Accelerator-backed rounds", ({ fund: f }) => f.accelerated], ["Source", () => "Counted from Tech.eu Funding Explorer (CC BY 4.0)"],
    ],
    line: ({ fund: f }) => `${f.name} (${f.home.city}): ${f.all.rounds} rounds in Europe since ${f.all.since}, ${names(f.themes.slice(0, 3).map(([k]) => [themeLabel(k)])).replace(/; /g, ", ")}`,
    links: [["Only the names", ({ fund: f }) => [f.name]]],
  });

  getJson("investors.json").then((data) => {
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
    const known = funds.filter((f) => f.raisedNext);
    usual = known.reduce((n, f) => n + f.raisedNext[0], 0) / Math.max(1, known.reduce((n, f) => n + f.raisedNext[1], 0));
    near = window.UI.nearButton($("country"), (c) => funds.filter((f) => f.countries.some((x) => x[0] === c)).length);
    near.firstChild.data = `Backs ${window.UI.here} `;
    $("near").replaceChildren(near);
    const asked = new URLSearchParams(location.search).get("card"); // a card somebody shared
    readUrl();
    apply(true);
    $("btn-card").disabled = false;
    $("btn-card").addEventListener("click", () => window.FundCard.open(window.UI, funds, ""));
    if (asked !== null) window.FundCard.open(window.UI, funds, asked);
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the investors.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
