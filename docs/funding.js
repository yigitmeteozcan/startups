"use strict";
// Funding rounds page: data/funding.json (Tech.eu Funding Explorer, CC BY 4.0),
// with the rounds of companies in this dataset linked to their profile.

(() => {
  const { $, h, extLink, getJson, euros, at, iso, fmt, today, download, csv, fold, pager, DAY } = window.UI;
  const PER_PAGE = 40;
  const SELECTS = ["period", "country", "sector", "stage", "min", "sort"];
  const STAGES = ["Pre-Seed", "Seed", "Early VC", "Series A", "Series B", "Series C", "Series D+", "Growth/Late", "Grant", "Debt", "Crowdfunding"];
  const SOURCE_SHORT = {
    techstars: "Techstars", yc: "YC", antler: "Antler", 500: "500 Global", ef: "EF", alchemist: "Alchemist", plugandplay: "Plug and Play",
    sosv: "SOSV", speedrun: "a16z speedrun", itucekirdek: "İTÜ Çekirdek", sparklabs: "SparkLabs", founderinstitute: "Founder Institute",
    cdl: "Creative Destruction Lab", startx: "StartX", parallel18: "parallel18", era: "ERA",
    seedcamp: "Seedcamp", startmate: "Startmate", startupwiseguys: "Startup Wise Guys", jstartup: "J-Startup",
    iterative: "Iterative", surge: "Surge (Peak XV)", astanahub: "Astana Hub", platanus: "Platanus",
    baobab: "Baobab Network", eic: "EIC Accelerator (EU)",
  };
  let rounds = [];
  let hay = [];
  let filtered = [];
  let page = 0;
  let backed = false;

  function counts(fn) {
    const m = new Map();
    for (const r of rounds) for (const v of [].concat(fn(r)).filter(Boolean)) m.set(v, (m.get(v) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  }
  const fill = (id, entries) => $(id).append(...entries.map(([v, n]) => h("option", { value: v }, `${v} (${n.toLocaleString()})`)));

  function start(period) {
    if (period === "ytd") return `${new Date().getFullYear()}-01-01`;
    return Number(period) > 0 ? iso(today() - Number(period) * DAY) : "";
  }

  function apply(keep) {
    const s = Object.fromEntries(SELECTS.map((id) => [id, $(id).value]));
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const from = start(s.period);
    const min = Number(s.min) || 0;
    filtered = rounds.filter((r, i) =>
      terms.every((t) => hay[i].includes(t)) &&
      (!from || r.date >= from) &&
      (!s.country || r.country === s.country) &&
      (!s.sector || r.sectors.includes(s.sector)) &&
      (!s.stage || r.stage === s.stage) &&
      (!min || (r.amountEur || 0) >= min) &&
      (!backed || (r.portfolio || []).length > 0));
    if (s.sort === "amount") filtered.sort((a, b) => (b.amountEur || 0) - (a.amountEur || 0));
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    render(pages);
    writeUrl();
  }

  function render(pages) {
    const sizes = filtered.map((r) => r.amountEur).filter(Boolean).sort((a, b) => a - b);
    const stat = (v, label) => h("div", { class: "stat" }, h("b", {}, v), h("span", {}, label));
    $("stats").replaceChildren(
      stat(filtered.length.toLocaleString(), "rounds"),
      stat(euros(sizes.reduce((a, b) => a + b, 0)) || "–", "disclosed"),
      stat(sizes.length ? euros(sizes[Math.floor((sizes.length - 1) / 2)]) : "–", "median round"),
      stat(filtered.filter((r) => (r.portfolio || []).length).length.toLocaleString(), "accelerator-backed"),
    );
    $("count").textContent = `${filtered.length.toLocaleString()} ${filtered.length === 1 ? "round" : "rounds"}`;
    $("btn-csv").disabled = !filtered.length;

    // Who invests most in what is on screen: click one to see their rounds.
    const inv = new Map();
    for (const r of filtered) for (const x of r.investors) inv.set(x, (inv.get(x) || 0) + 1);
    const top = [...inv.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 10);
    $("investors").hidden = !top.length;
    $("investors").replaceChildren(h("span", { class: "inv-label" }, "Most active investors"), ...top.map(([name, n]) => investorButton(name, n)));

    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["news", "more", "lp", "note"], slice.map(row), 8) : [h("div", { class: "loading" }, "No rounds match.", h("small", {}, "Try a longer period or remove a filter."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(pages); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
  }

  function investorButton(name, n) {
    const b = h("button", { type: "button", class: n ? "inv" : "inv-link", title: `Rounds with ${name}` }, name, n && h("b", {}, String(n)));
    b.addEventListener("click", () => { $("q").value = name; apply(); $("q").scrollIntoView({ block: "center" }); });
    return b;
  }

  function row(r) {
    const where = [r.city, r.country].filter(Boolean).join(", ");
    const people = r.investors.flatMap((x, i) => [i ? ", " : null, investorButton(x)]);
    const ours = (r.portfolio || []).length > 0;
    return h("article", { class: "round" },
      h("time", { datetime: r.date }, fmt(r.date)),
      h("div", { class: "round-main" },
        h("div", { class: "name" }, extLink(r.companyUrl || r.url, r.company),
          ours && h("a", { class: "badge b-new", href: `startup.html?${new URLSearchParams({ id: r.portfolio[0] })}`, title: "Founders, links and startups like it" }, `${(r.accelerators || []).map((s) => SOURCE_SHORT[s] || s).join(", ")} →`)),
        h("div", { class: "meta" }, where && h("span", {}, where), r.sectors.map((s) => h("span", { class: "chip" }, s))),
        r.investors.length > 0 && h("div", { class: "round-inv" }, people)),
      h("div", { class: "round-side" },
        h("b", { class: r.amountEur ? "" : "undisclosed" }, r.amountEur ? euros(r.amountEur) : "Undisclosed"),
        h("span", {}, r.stage || "Round"),
        extLink(r.url, "Source", { title: `Tech.eu Funding Explorer${r.reportedBy ? `, reported by ${r.reportedBy}` : ""}` })));
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    for (const id of SELECTS) {
      const v = p.get(id) || "";
      $(id).value = [...$(id).options].some((o) => o.value === v) ? v : "";
    }
    setBacked(p.get("backed") === "1");
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function writeUrl(push) {
    const p = new URLSearchParams();
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    for (const id of SELECTS) if ($(id).value) p.set(id, $(id).value);
    if (backed) p.set("backed", "1");
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history[push ? "pushState" : "replaceState"](null, "", url);
  }
  function setBacked(on) {
    backed = on;
    $("backed").setAttribute("aria-pressed", String(on));
  }

  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  for (const id of SELECTS) $(id).addEventListener("change", () => apply());
  $("backed").addEventListener("click", () => { setBacked(!backed); apply(); });
  $("reset").addEventListener("click", () => { $("q").value = ""; for (const id of SELECTS) $(id).value = ""; setBacked(false); apply(); });
  $("filters-btn").addEventListener("click", () => $("filters-btn").setAttribute("aria-expanded", String($("filters").classList.toggle("open"))));
  addEventListener("popstate", () => { readUrl(); apply(true); });
  $("btn-csv").addEventListener("click", () => download(`funding-rounds-${iso(today())}.csv`, "text/csv;charset=utf-8", "\ufeff", csv([
    ["Date", "Company", "Country", "City", "Sectors", "Stage", "Amount (EUR)", "Investors", "Accelerators", "Link", "Source"],
    ...filtered.map((r) => [r.date, r.company, r.country, r.city, r.sectors.join(", "), r.stage, r.amountEur || "", r.investors.join(", "), (r.accelerators || []).map((s) => SOURCE_SHORT[s] || s).join(", "), r.url, r.source]),
  ])));

  getJson("funding.json").then((data) => {
    rounds = data.filter((r) => r && r.company && !Number.isNaN(at(r.date)));
    hay = rounds.map((r) => fold([r.company, r.city, r.country, r.stage, r.sectors.join(" "), r.investors.join(" | ")].join("\n")));
    fill("country", counts((r) => r.country));
    fill("sector", counts((r) => r.sectors));
    const byStage = new Map(counts((r) => r.stage));
    fill("stage", STAGES.filter((s) => byStage.has(s)).map((s) => [s, byStage.get(s)]));
    readUrl();
    apply(true);
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the rounds.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
