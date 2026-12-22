"use strict";
// "This week" page: data/weekly.json, which the build counts from the dataset.

(() => {
  const { $, h, extLink, getJson, euros, fmt } = window.UI;
  const M = window.ThesisMatch;
  let data = null;
  let period = "week";

  const stat = (v, label) => h("div", { class: "stat" }, h("b", {}, v), h("span", {}, label));
  const link = (page, params, text, attrs) => h("a", { href: `${page}?${new URLSearchParams(params)}`, ...attrs }, text);
  const accel = (id) => M.ACCELERATOR_NAMES[id] || id;

  function section(title, more, ...body) {
    return h("section", { class: "wk" }, h("div", { class: "wk-head" }, h("h2", {}, title), more), ...body);
  }
  const roundRow = (r) => h("li", {},
    h("b", { class: "wk-num" }, r.amountEur ? euros(r.amountEur) : "–"),
    h("div", {}, h("div", { class: "wk-name" }, extLink(r.url, r.company, { title: "Tech.eu Funding Explorer" }) || r.company, r.accelerators.length > 0 && h("span", { class: "badge b-new" }, r.accelerators.map(accel).join(", "))),
      h("small", {}, [r.stage, r.country, r.investors.join(", ")].filter(Boolean).join(" · "))));

  function draw() {
    const d = data[period];
    for (const p of ["week", "month"]) $(`p-${p}`).setAttribute("aria-pressed", String(p === period));
    $("range").textContent = d.label;
    $("stats").replaceChildren(
      stat(d.rounds.count.toLocaleString(), "funding rounds in Europe"),
      stat(euros(d.rounds.raisedEur) || "–", "disclosed"),
      stat(d.startups.count.toLocaleString(), "new accelerator startups"),
      stat(d.deadlines.length.toLocaleString(), "deadlines in the next 4 weeks"),
    );
    $("post").textContent = d.post;
    const empty = (text) => h("p", { class: "wk-empty" }, text);
    $("results").replaceChildren(
      h("div", { class: "wk-col" },
      section("Biggest rounds", link("funding.html", { period: period === "week" ? 7 : 30, sort: "amount" }, "All rounds →"),
        d.rounds.top.length ? h("ol", { class: "wk-list" }, d.rounds.top.map(roundRow)) : empty("No round with a public amount yet.")),
      window.Tips.inline(["news", "scout", "lp"]),
      section("Apply soon", h("a", { href: "events.html" }, "All hackathons & calls →"),
        d.deadlines.length ? h("ul", { class: "wk-list" }, d.deadlines.map((e) => h("li", {}, h("div", {}, h("div", { class: "wk-name" }, extLink(e.url, e.name) || e.name), h("small", {}, `Apply by ${fmt(e.deadline)}`))))) : empty("No deadline in the next four weeks."))),
      h("div", { class: "wk-col" },
      section("Accelerator startups that raised", link("funding.html", { period: period === "week" ? 7 : 30, backed: 1 }, "All of them →"),
        d.rounds.accelerated.length ? h("ol", { class: "wk-list" }, d.rounds.accelerated.map(roundRow)) : empty("None so far.")),
      section("Most active investors", h("a", { href: "investors.html" }, "All investors →"),
        d.rounds.investors.length ? h("ul", { class: "wk-list" }, d.rounds.investors.map(([name, n]) => h("li", { class: "wk-row" }, link("investors.html", { q: name }, name, { class: "wk-name" }), h("small", {}, `${n} rounds`)))) : empty("Nobody has done two rounds yet.")),
      section("New accelerator startups", h("a", { href: "./?isNew=1" }, "All new ones →"),
        d.startups.count > 0 && h("div", { class: "wk-chips" }, d.startups.countries.map(([c, n]) => link("./", { country: c, isNew: 1 }, `${c} ${n}`, { class: "chip" }))),
        d.startups.list.length ? h("ul", { class: "wk-list" }, d.startups.list.slice(0, 12).map((c) => h("li", {}, h("div", {}, link("startup.html", { id: c.id }, c.name, { class: "wk-name" }),
          h("small", {}, [accel(c.source), c.country, c.description].filter(Boolean).join(" · ")))))) : empty("None so far."))),
    );
    const url = `${location.pathname}${period === "month" ? "?period=month" : ""}`;
    if (url !== `${location.pathname}${location.search}`) history.replaceState(null, "", url);
  }

  for (const p of ["week", "month"]) $(`p-${p}`).addEventListener("click", () => { period = p; if (data) draw(); });
  $("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("post").textContent);
      $("copy").textContent = "Copied";
    } catch (_) {
      getSelection().selectAllChildren($("post"));
      $("copy").textContent = "Selected, now copy";
    }
    setTimeout(() => { $("copy").textContent = "Copy text"; }, 2500);
  });

  if (new URLSearchParams(location.search).get("period") === "month") period = "month";
  getJson("weekly.json").then((d) => { data = d; draw(); $("copy").disabled = false; })
    .catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load this week.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
