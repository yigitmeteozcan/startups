"use strict";
// Raise radar: data/raise.json, made by src/raise.js. European startups by how
// likely it is that they announce another round in the next six months, with
// the reason and how good earlier guesses were.

(() => {
  const { $, h, extLink, getJson, euros, iso, fmt, today, fold, pager, shareMenu, marks, SITE } = window.UI;
  const PER_PAGE = 25;
  const PHASES = { "": "All", early: "Pre-seed & seed", a: "Series A", later: "Series B and later" };
  const PICKS = ["AI", "Fintech", "Healthtech", "Energy", "Cybersecurity", "Robotics", "Space", "Software", "Cleantech"];
  let data = null;
  let list = [];
  let page = 0;
  let sector = "";
  let phase = "";
  let tab = "next";

  const oneIn = (pct) => Math.max(1, Math.round(100 / pct));
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const number = (n) => words[n] || String(n);

  let near = null;
  function apply(keep) {
    if (near) near.sync();
    if (tab === "new") {
      list = data.justFinished.filter((x) => matches(x, [x.name, x.description, x.program, x.country, x.themes.join(" ")]));
    } else {
      list = data.startups.filter((x) => (!sector || x.sectors.includes(sector)) && (!phase || x.phase === phase) &&
        matches(x, [x.company, x.country, x.city, x.sectors.join(" "), x.last.investors.join(" | ")]));
    }
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    render(pages);
    writeUrl();
  }
  function matches(x, texts) {
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const hay = terms.length ? fold(texts.join("\n")) : "";
    return (!$("country").value || x.country === $("country").value) && terms.every((t) => hay.includes(t));
  }

  function row(x, i) {
    const l = x.last;
    const name = x.id ? h("a", { href: `startup.html?${new URLSearchParams({ id: x.id })}` }, x.company) : extLink(x.url, x.company);
    return h("article", { class: "rr" },
      h("div", { class: "rr-chance" }, h("b", {}, `${x.times}×`), h("span", {}, "the usual odds"), h("span", { class: "rr-long", title: "The chance of a new round within six and within twelve months" }, `${x.chance}% in 6 months`, x.chance12 ? `, ${x.chance12}% in a year` : "")),
      h("div", { class: "rr-main" },
        h("div", { class: "name" }, pick.box(x, x.company), h("span", { class: "rr-n" }, `${page * PER_PAGE + i + 1}`), name),
        h("div", { class: "meta" }, h("span", {}, [x.city, x.country].filter(Boolean).join(", ")), x.sectors.map((s) => h("span", { class: "chip" }, s))),
        h("p", { class: "rr-why" }, x.why.join(" · "))),
      h("div", { class: "round-side" },
        h("b", { class: l.amountEur ? "" : "undisclosed" }, l.amountEur ? euros(l.amountEur) : "Undisclosed"),
        h("span", {}, `${l.stage || "Last round"}, ${fmt(l.date, { day: undefined })}`),
        extLink(l.url, "Source")));
  }
  function newRow(x) {
    return h("article", { class: "rr rr-new" },
      h("div", { class: "rr-main" },
        h("div", { class: "name" }, pick.box(x, x.name), h("a", { href: `startup.html?${new URLSearchParams({ id: x.id })}` }, x.name)),
        h("p", { class: "desc" }, x.description),
        h("div", { class: "meta" }, h("span", { class: "chip chip-src" }, x.program), x.country && h("span", {}, x.country), x.themes.slice(0, 3).map((s) => h("span", { class: "chip" }, s)))));
  }

  function render(pages) {
    const isNext = tab === "next";
    for (const b of document.querySelectorAll("[data-tab]")) b.setAttribute("aria-pressed", String(b.dataset.tab === tab));
    for (const b of document.querySelectorAll("[data-sector]")) b.setAttribute("aria-pressed", String(b.dataset.sector === sector));
    for (const b of document.querySelectorAll("[data-phase]")) b.setAttribute("aria-pressed", String(b.dataset.phase === phase));
    $("picks").hidden = $("phases").hidden = !isNext;
    const t = data.test.byPhase[phase];
    $("proof").hidden = isNext && !t; // the headline says it for the whole list
    $("proof").replaceChildren(...(isNext
      ? [t && h("b", {}, `Tested on the past: ${Math.round(t.rate)}%`), t && ` of the top ${data.test.top} here raised within six months, ${Math.round(t.long.rate)}% within a year. Usual: ${Math.round(t.usual)}% and ${Math.round(t.long.usual)}%.`].filter(Boolean)
      : [h("b", {}, "No guess here, only a fact: "), "their programme just ended and no round is known yet. This is when most of them raise."]));
    $("count").textContent = `${list.length.toLocaleString("en")} ${list.length === 1 ? "startup" : "startups"}`;
    $("btn-share").disabled = !list.length;
    const slice = list.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length
      ? window.Tips.between(["before", "watching", "raise", "early"], slice.map(isNext ? row : newRow), 8)
      : [h("div", { class: "loading" }, "Nobody matches.", h("small", {}, "Try another sector or country."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(pages); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
  }

  // ── How good is it? ─────────────────────────────────────────────────────────
  function bars(el, rows, max) {
    const SVG = "http://www.w3.org/2000/svg";
    el.replaceChildren(...rows.map(([label, value, text, soft]) => {
      const svg = document.createElementNS(SVG, "svg");
      svg.setAttribute("viewBox", "0 0 100 10");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      const rect = document.createElementNS(SVG, "rect");
      for (const [k, v] of Object.entries({ x: 0, y: 0, height: 10, width: Math.max(0.6, (100 * value) / max) })) rect.setAttribute(k, v);
      svg.append(rect);
      return h("div", { class: `rr-bar${soft ? " is-soft" : ""}` }, h("span", {}, label), svg, h("b", {}, text));
    }));
  }
  function how() {
    const t = data.test;
    bars($("test"), [...t.days.map((d) => [fmt(d.date, { day: undefined }), d.hits, `${d.hits} of ${d.of}`]), ["All startups", t.usual, `${t.usual} of 100`, true]], Math.max(...t.days.map((d) => d.hits)));
    $("pairs").textContent = t.pairs ? `Take one startup that raised and one that did not: the list has the right one higher up ${Math.round(t.pairs)} times out of 100. A coin gets 50. Four of five on the list don’t raise in time, so it is a hint where to look first, not a promise.` : "";
    const C = t.calls;
    $("calls").textContent = `Say you call ten startups on such a day. We tried it 2,000 times: from the list, at least one of the ten raised within six months in ${Math.round(C.list.some)}% of the tries (${C.list.each} of ten on average). Any ten startups: ${Math.round(C.any.some)}% (${C.any.each} of ten).`;
    bars($("sectors"), data.sectors.slice(0, 12).map((s) => [s.sector, s.within18Months, `${Math.round(s.within18Months)}%`]), data.sectors[0].within18Months);
    const rec = data.record.at(-1);
    const hits = data.record.flatMap((x) => x.hits);
    $("record").replaceChildren(
      h("p", {}, "The first list of every month is saved in ", h("a", { href: "https://github.com/yigitmeteozcan/startups/blob/main/data/raise-log.json" }, "a public file"), " and never changed. ",
        hits.length ? `${hits.length} of the startups on it have raised since.` : `The first one is from ${fmt(rec.date)}. Whoever raises from it shows up here.`),
      ...(hits.length ? [h("ul", { class: "wk-list" }, hits.slice(0, 12).map((x) => h("li", {}, extLink(x.url, x.company), ` ${x.amountEur ? euros(x.amountEur) : "a round"}, ${fmt(x.date)}`)))] : []));
  }

  // ── Address, buttons ────────────────────────────────────────────────────────
  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    sector = data.startups.some((x) => x.sectors.includes(p.get("sector"))) ? p.get("sector") : "";
    phase = p.get("phase") === "all" ? "" : p.get("phase") in PHASES && p.has("phase") ? p.get("phase") : p.size ? "" : "early"; // the young ones first: the rest everybody knows
    tab = p.get("tab") === "new" ? "new" : "next";
    const c = p.get("country") || "";
    $("country").value = [...$("country").options].some((o) => o.value === c) ? c : "";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function params() {
    const p = new URLSearchParams();
    if (tab === "new") p.set("tab", "new");
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    if (sector && tab === "next") p.set("sector", sector);
    if (phase && tab === "next") p.set("phase", phase);
    else if (tab === "next" && !p.size && !$("country").value) p.set("phase", "all");
    if ($("country").value) p.set("country", $("country").value);
    return p;
  }
  function writeUrl(push) {
    const p = params();
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history[push ? "pushState" : "replaceState"](null, "", url);
  }
  const what = () => [phase && PHASES[phase], sector, $("country").value && `in ${$("country").value}`].filter(Boolean).join(" ");

  $("btn-share").addEventListener("click", () => {
    const names = list.slice(0, 5).map((x, i) => `${i + 1}. ${x.company || x.name}`).join("\n");
    const w = what();
    shareMenu($("btn-share"), {
      url: `${SITE}raise.html${params().size ? `?${params()}` : ""}`,
      text: tab === "next"
        ? `Who raises next${w ? ` (${w})` : ""}?\n\n${names}\n\nTested on the past: ${Math.round((data.test.byPhase[phase] || data.test).rate)}% of the top ${data.test.top} raised within 6 months. The usual is ${Math.round((data.test.byPhase[phase] || data.test).usual)}%.`
        : `Just out of the accelerator, no round announced yet${w ? ` (${w})` : ""}:\n\n${names}`,
    });
  });
  const page_ = (x) => (x.id ? `${SITE}startup.html?id=${encodeURIComponent(x.id)}` : "");
  const NEXT = [
    ["Company", (x) => x.company, "Company"], ["Country", (x) => x.country, "Company"], ["City", (x) => x.city, "Company"], ["Sectors", (x) => x.sectors.join(", "), "Company"],
    ["Chance in 6 months (%)", (x) => x.chance, "Estimate"], ["Chance in 12 months (%)", (x) => x.chance12 || "", "Estimate"], ["Times the usual", (x) => x.times, "Estimate"], ["Last round", (x) => x.last.date, "Last round"], ["Stage", (x) => x.last.stage, "Last round"],
    ["Amount (EUR)", (x) => x.last.amountEur, "Last round"], ["Investors", (x) => x.last.investors.join(", "), "Last round"], ["Rounds so far", (x) => x.rounds, "Last round"], ["Why", (x) => x.why.join("; "), "Estimate"], ["Link", (x) => x.url, "Last round"], ["Profile", page_, "Company"],
  ];
  const NEWEST = [["Company", (x) => x.name], ["Description", (x) => x.description], ["Program", (x) => x.program], ["Country", (x) => x.country], ["Sectors", (x) => x.themes.join(", ")], ["Link", page_]];
  const pick = window.Export.list({
    page: "raise", file: () => `raise-radar-${iso(today())}`, key: (x) => x.id || x.company,
    card: (x) => (x.company ? { name: x.company, about: `${x.chance}% chance of a new round within six months (our estimate)`, country: x.country, city: x.city, sector: x.sectors, raised: x.last.date, amountEur: x.last.amountEur, from: "Raise radar", link: page_(x) || x.url, id: x.id } : { name: x.name, about: x.description, country: x.country, sector: x.themes, from: x.program, link: page_(x), id: x.id }),
    list: () => list, shown: () => list.slice(page * PER_PAGE, (page + 1) * PER_PAGE), columns: () => (tab === "next" ? NEXT : NEWEST),
    save: (items) => { const ids = items.map((x) => x.id).filter(Boolean); marks.setMany("saved", ids, true); return ids.length; },
    line: (x) => (x.company ? `${x.company}${x.country ? ` (${x.country})` : ""}: ${x.chance}% chance of a new round within six months` : `${x.name}: ${x.description}`),
  });
  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  $("country").addEventListener("change", () => apply());
  document.addEventListener("click", (e) => {
    const b = e.target instanceof Element && e.target.closest("[data-tab], [data-sector], [data-phase]");
    if (!b || !data) return;
    if ("tab" in b.dataset) { tab = b.dataset.tab; }
    else if ("sector" in b.dataset) sector = sector === b.dataset.sector ? "" : b.dataset.sector;
    else phase = b.dataset.phase;
    apply();
  });
  addEventListener("popstate", () => { if (data) { readUrl(); apply(true); } });

  getJson("raise.json").then((d) => {
    data = d;
    const T = d.test;
const C = T.calls;
    $("lede").replaceChildren(h("span", {}, "European startups by their odds of a new round", h("span", { class: "lede-more" }, " in six months"), ", from a model that learned from ", h("b", {}, `${Math.round(d.learned.rounds / 1000)},000 rounds`), ". "),
      h("span", {}, `Call ten from the list, and in ${Math.round(C.list.some)} of 100 tries at least one raises. Any ten: ${Math.round(C.any.some)} of 100. `, h("a", { href: "#how" }, "How we tested it")));
    $("picks").replaceChildren(h("b", {}, "What do you back?"), ...PICKS.map((s) => h("button", { type: "button", class: "toggle", "data-sector": s, "aria-pressed": "false" }, s)));
    $("phases").replaceChildren(...Object.entries(PHASES).map(([k, v]) => h("button", { type: "button", class: "seg", "data-phase": k, "aria-pressed": "false" }, v)));
    const n = new Map();
    for (const x of [...d.startups, ...d.justFinished]) if (x.country) n.set(x.country, (n.get(x.country) || 0) + 1);
    $("country").append(...[...n.keys()].sort().map((c) => h("option", { value: c }, c)));
    near = window.UI.nearButton($("country"), (c) => data.startups.filter((x) => x.country === c).length);
    $("picks").querySelector("b").after(near);
    readUrl();
    apply(true);
    how();
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the radar.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
