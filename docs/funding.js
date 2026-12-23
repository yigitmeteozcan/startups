"use strict";
// Funding rounds page, three lists: every round in Europe (data/rounds.json: Tech.eu
// Funding Explorer, CC BY 4.0, a public directory and headlines), rounds in the US
// and the rest of the world as headlines tell them (data/raises.json) and US startups that won a grant of the
// National Science Foundation or the National Institutes of Health (data/grants.json). Companies in this dataset are
// linked to their profile.

(() => {
  const { $, h, extLink, getJson, euros, at, iso, fmt, roundDay, today, fold, pager, DAY } = window.UI;
  const PER_PAGE = 40;
  const SELECTS = ["period", "country", "sector", "stage", "min", "sort"];
  const STAGES = ["Pre-Seed", "Seed", "Early VC", "Series A", "Series B", "Series C", "Series D+", "Growth/Late", "Grant", "Debt", "Crowdfunding"];
  const SOURCE_SHORT = {
    techstars: "Techstars", yc: "YC", antler: "Antler", 500: "500 Global", ef: "EF", alchemist: "Alchemist", plugandplay: "Plug and Play",
    sosv: "SOSV", speedrun: "a16z speedrun", itucekirdek: "İTÜ Çekirdek", sparklabs: "SparkLabs", founderinstitute: "Founder Institute",
    cdl: "Creative Destruction Lab", startx: "StartX", parallel18: "parallel18", era: "ERA",
    seedcamp: "Seedcamp", startmate: "Startmate", startupwiseguys: "Startup Wise Guys", jstartup: "J-Startup",
    iterative: "Iterative", surge: "Surge (Peak XV)", astanahub: "Astana Hub", platanus: "Platanus",
    baobab: "Baobab Network", startupchile: "Start-Up Chile", villageglobal: "Village Global", foundersfactory: "Founders Factory",
    catalonia: "Barcelona & Catalonia Startup Hub", sbir: "US SBIR awards", kima: "Kima Ventures", a16z: "Andreessen Horowitz", indexventures: "Index Ventures",
    northzone: "Northzone", svangel: "SV Angel", pointnine: "Point Nine", khosla: "Khosla Ventures", imec: "imec.istart",
    aef: "Alibaba Entrepreneurs Fund (HK)", zhenfund: "ZhenFund", miracleplus: "MiraclePlus", eic: "EIC Accelerator (EU)",
  };
  // Sums are never mixed: one list is in euros, the others in dollars.
  const LISTS = {
    eu: {
      get: () => getJson("rounds.json").then(window.Rounds.open).catch(() => getJson("funding.json")), tab: "Europe", noun: ["round", "rounds"], place: (r) => r.country, placeName: ["Country", "All countries"], stages: STAGES,
      money: (n) => euros(n), sum: "disclosed", mid: "median round", find: "Search companies, investors, cities…", sourceTitle: (r) => (/^Tech\.eu/.test(r.source) ? `Tech.eu Funding Explorer${r.reportedBy ? `, reported by ${r.reportedBy}` : ""}` : r.source),
    },
    world: {
      // Those in Europe are in the first list.
      get: () => getJson("raises.json").then((l) => l.filter((r) => !window.ThesisMatch.REGIONS.Europe.includes(r.country))), tab: "US and world", noun: ["round", "rounds"], place: (r) => r.country, placeName: ["Country", "All countries"], stages: STAGES,
      money: (n) => euros(n, "$"), sum: "disclosed", mid: "median round", find: "Search companies, investors, papers…", sourceTitle: (r) => `The story${(r.alsoIn || []).length ? `, also told by ${r.alsoIn.join(", ")}` : ""}`,
    },
    us: {
      get: () => getJson("grants.json"), tab: "US grants", noun: ["grant", "grants"], place: (r) => r.state, placeName: ["State", "All states"], stages: ["SBIR Phase I", "SBIR Phase II", "STTR Phase I", "STTR Phase II", "SBIR Commercialization"],
      money: (n) => euros(n, "$"), sum: "granted", mid: "typical grant", find: "Search companies, technologies, cities…", sourceTitle: (r) => `The award at the ${r.investors[0]}`,
    },
  };
  const loaded = {};
  let list = "eu";
  let L = LISTS.eu;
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
  const fill = (id, entries) => $(id).append(...entries.map(([v, n]) => h("option", { value: v }, `${v} (${n.toLocaleString("en")})`)));

  function start(period) {
    if (period === "ytd") return `${new Date().getFullYear()}-01-01`;
    return Number(period) > 0 ? iso(today() - Number(period) * DAY) : "";
  }

  let near = null;
  function apply(keep) {
    if (near) near.sync();
    const s = Object.fromEntries(SELECTS.map((id) => [id, $(id).value]));
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const from = start(s.period);
    const min = Number(s.min) || 0;
    filtered = rounds.filter((r, i) =>
      terms.every((t) => hay[i].includes(t)) &&
      (!from || r.date >= from) &&
      (!s.country || L.place(r) === s.country) &&
      (!s.sector || r.sectors.includes(s.sector)) &&
      (!s.stage || r.stage === s.stage) &&
      (!min || r.amount >= min) &&
      (!backed || (r.portfolio || []).length > 0));
    if (s.sort === "amount") filtered.sort((a, b) => b.amount - a.amount);
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    render(pages);
    writeUrl();
  }

  function render(pages) {
    const sizes = filtered.map((r) => r.amount).filter(Boolean).sort((a, b) => a - b);
    const stat = (v, label) => h("div", { class: "stat" }, h("b", {}, v), h("span", {}, label));
    $("stats").replaceChildren(
      stat(filtered.length.toLocaleString("en"), L.noun[1]),
      stat(L.money(sizes.reduce((a, b) => a + b, 0)) || "–", L.sum),
      stat(sizes.length ? L.money(sizes[Math.floor((sizes.length - 1) / 2)]) : "–", L.mid),
      stat(filtered.filter((r) => (r.portfolio || []).length).length.toLocaleString("en"), "accelerator-backed"),
    );
    $("count").textContent = `${filtered.length.toLocaleString("en")} ${L.noun[filtered.length === 1 ? 0 : 1]}`;

    // Who invests most in what is on screen: click one to see their rounds.
    const inv = new Map();
    if (list === "eu") for (const r of filtered) for (const x of r.investors) inv.set(x, (inv.get(x) || 0) + 1);
    const top = [...inv.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 10);
    $("investors").hidden = !top.length;
    $("investors").replaceChildren(h("span", { class: "inv-label" }, "Most active investors"), ...top.map(([name, n]) => investorButton(name, n)));

    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["news", "more", "lp", "note"], slice.map(row), 8) : [h("div", { class: "loading" }, `No ${L.noun[1]} match.`, h("small", {}, "Try a longer period or remove a filter."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(pages); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
  }

  function investorButton(name, n) {
    const b = h("button", { type: "button", class: n ? "inv" : "inv-link", title: `Rounds with ${name}` }, name, n && h("b", {}, String(n)));
    b.addEventListener("click", () => { $("q").value = name; apply(); $("q").scrollIntoView({ block: "center" }); });
    return b;
  }

  function row(r) {
    const where = [r.city, L.place(r)].filter((x, i, all) => x && !(i && x.startsWith(`${all[0]},`))).join(", ");
    const people = list === "us" ? [] : [...r.investors.flatMap((x, i) => [i ? ", " : null, investorButton(x)]), (r.unnamedInvestors || []).length > 0 && `${r.investors.length ? " and " : ""}${r.unnamedInvestors.join(", ")}`];
    const ours = (r.portfolio || []).length > 0;
    return h("article", { class: "round" },
      h("time", { datetime: r.month ? r.date.slice(0, 7) : r.date }, roundDay(r)),
      h("div", { class: "round-main" },
        h("div", { class: "name" }, pick.box(r, r.company), extLink(r.companyUrl || r.site || r.url, r.company),
          ours && h("a", { class: "badge b-new", href: `startup.html?${new URLSearchParams({ id: r.portfolio[0] })}`, title: "Founders, links and startups like it" }, `${(r.accelerators || []).map((s) => SOURCE_SHORT[s] || s).join(", ")} →`)),
        r.summary && h("p", { class: "round-what" }, r.summary),
        list === "world" && r.title && h("p", { class: "round-what" }, extLink(r.url, r.title)),
        h("div", { class: "meta" }, where && h("span", {}, where), r.sectors.map((s) => h("span", { class: "chip" }, s))),
        people.length > 0 && h("div", { class: "round-inv" }, people)),
      h("div", { class: "round-side" },
        h("b", { class: r.amount ? "" : "undisclosed" }, r.amount ? (r.currency === "EUR" ? euros(r.amountEur) : L.money(r.amount)) : "Undisclosed"),
        h("span", {}, r.stage || "Round"),
        extLink(r.url, list === "world" ? r.reportedBy : "Source", { title: L.sourceTitle(r) })));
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
    if (list !== "eu") p.set("in", list);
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
  addEventListener("popstate", () => show(listOf(), true));
  $("lists").append(...Object.entries(LISTS).map(([k, x]) => h("button", { type: "button", class: "seg", "data-list": k, "aria-pressed": "false" }, x.tab)));
  $("lists").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-list]");
    if (b && b.dataset.list !== list) show(b.dataset.list);
  });
  const backers = (r) => (r.accelerators || []).map((s) => SOURCE_SHORT[s] || s).join(", ");
  const GRANTS = [
    ["Date", (r) => r.date], ["Company", (r) => r.company], ["What it builds", (r) => r.summary], ["State", (r) => r.state], ["City", (r) => r.city], ["Sectors", (r) => r.sectors.join(", ")], ["Grant", (r) => r.stage],
    ["Amount (USD)", (r) => r.amount], ["Website", (r) => r.site], ["Accelerators", backers], ["Link", (r) => r.url], ["Source", (r) => r.source],
  ];
  const ROUNDS = [
    ["Date", (r) => (r.month ? r.date.slice(0, 7) : r.date)], ["Company", (r) => r.company], ["Country", (r) => r.country], ["City", (r) => r.city], ["Sectors", (r) => r.sectors.join(", ")], ["Stage", (r) => r.stage],
    ["Amount (EUR)", (r) => r.amountEur], ["Investors", (r) => r.investors.join(", ")], ["Accelerators", backers], ["Link", (r) => r.url], ["Source", (r) => r.source],
  ];
  const WORLD = [
    ...ROUNDS.slice(0, 6), ["Amount (USD)", (r) => r.amount || ""], ["Led by", (r) => r.investors.join(", ")], ["Website", (r) => r.site], ["Accelerators", backers], ["Headline", (r) => r.title], ["Reported by", (r) => r.reportedBy], ["Link", (r) => r.url],
  ];
  const pick = window.Export.list({
    page: "funding", noun: () => L.noun, file: () => `${{ us: "us-startup-grants", world: "us-and-world-rounds" }[list] || "funding-rounds"}-${iso(today())}`, key: (r) => `${r.date} ${r.company} ${r.url}`, all: () => rounds,
    card: (r) => ({ name: r.company, about: r.summary || r.title || [r.stage, (r.investors || []).length ? `from ${r.investors.join(", ")}` : ""].filter(Boolean).join(" "), website: r.companyUrl || r.site, country: r.country || (r.state ? "United States" : ""), city: r.city, sector: r.sectors, raised: r.date, amountEur: r.amountEur, from: r.source, link: r.url, id: (r.portfolio || [])[0] }),
    list: () => filtered, shown: () => filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE), columns: () => ({ us: GRANTS, world: WORLD }[list] || ROUNDS),
    line: (r) => `${r.company}: ${[r.amount && L.money(r.amount), r.stage, roundDay(r)].filter(Boolean).join(", ")}${(r.investors || []).length ? `, from ${r.investors.join(", ")}` : ""}`,
    links: [["Only the company names", (r) => [r.company]]],
  });

  // The market as a post: starts with what is chosen here, or with the visitor's country.
  const recap = (start) => window.Recap.open(window.UI, loaded.eu, start);
  $("btn-recap").addEventListener("click", () => {
    if (!loaded.eu) return;
    const p = $("period").value, chosen = $("country").value || $("sector").value;
    recap({ ...(chosen ? { country: $("country").value, sector: $("sector").value } : {}), period: { ytd: "year", 7: "7", 30: "30", 90: "90" }[p] });
  });
  const asked = new URLSearchParams(location.search);

  const listOf = () => { const x = new URLSearchParams(location.search).get("in"); return x === "us" || x === "world" ? x : "eu"; };

  // Show one of the lists: from the address, or empty filters after a click.
  async function show(which, fromUrl) {
    list = which;
    L = LISTS[which];
    document.querySelectorAll("[data-list]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.list === which)));
    document.querySelectorAll("[data-in]").forEach((el) => { el.hidden = el.dataset.in !== which; });
    try {
      if (!loaded[which]) {
        $("results").replaceChildren(h("div", { class: "loading" }, `Loading ${L.noun[1]}…`));
        const data = await L.get();
        // Two papers on one round: one line.
        loaded[which] = (which === "eu" ? window.Recap.once(data) : data).filter((r) => r && r.company && !Number.isNaN(at(r.date))).map((r) => ({ ...r, amount: (which === "world" ? r.amountUsd : r.amountEur || r.amountUsd) || 0 }));
      }
      if (list !== which) return; // another tab was clicked meanwhile
      rounds = loaded[which];
      hay = rounds.map((r) => fold([r.company, r.city, L.place(r), r.country, r.stage, r.summary, r.sectors.join(" "), r.investors.join(" | "), which === "world" && `${r.title} ${r.reportedBy}`].filter(Boolean).join("\n")));
      $("place-label").textContent = L.placeName[0];
      $("country").replaceChildren(h("option", { value: "" }, L.placeName[1]));
      $("sector").replaceChildren(h("option", { value: "" }, "All sectors"));
      $("stage").replaceChildren(h("option", { value: "" }, which === "us" ? "All grants" : "All stages"));
      for (const o of $("min").options) if (o.value) o.textContent = `${L.money(o.value)} or more`;
      $("q").placeholder = L.find;
      fill("country", counts(L.place));
      fill("sector", counts((r) => r.sectors));
      const byStage = new Map(counts((r) => r.stage));
      fill("stage", L.stages.filter((s) => byStage.has(s)).map((s) => [s, byStage.get(s)]));
      if (near) near.remove();
      near = which !== "eu" ? null : window.UI.nearButton($("country"), (c) => rounds.filter((r) => r.country === c).length);
      if (near) $("lists").after(near);
      if (fromUrl) readUrl();
      else { for (const id of SELECTS) if (["country", "sector", "stage"].includes(id)) $(id).value = ""; page = 0; }
      apply(fromUrl);
    } catch (err) {
      $("results").replaceChildren(h("div", { class: "loading" }, `Couldn't load the ${L.noun[1]}.`, h("small", {}, `${err.message}. Check your connection and refresh the page.`)));
    }
  }
  show(listOf(), true).then(() => {
    if (asked.has("recap") && loaded.eu) recap({ country: asked.get("country") ?? undefined, sector: asked.get("sector") || "", period: asked.get("recap") });
  });
})();
