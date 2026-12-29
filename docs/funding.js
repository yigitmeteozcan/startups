"use strict";
// Funding rounds page, five lists: what was just found, from the whole world and
// newest first (data/feed.json, asked again every few minutes), every round in Europe (data/rounds.json: Tech.eu
// Funding Explorer, CC BY 4.0, a public directory and headlines), every known round of a Turkish
// startup since 2008 (data/turkey-rounds.json), rounds in the US
// and the rest of the world as headlines tell them (data/raises.json) and as companies
// report them to the SEC (data/us-rounds.json), and US startups that won a grant of the
// National Science Foundation or the National Institutes of Health (data/grants.json). Companies in this dataset are
// linked to their profile.

(() => {
  const { $, h, extLink, getJson, euros, at, iso, fmt, roundDay, today, fold, pager, daysFromToday, DAY } = window.UI;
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
    workup: "Workup (İş Bankası)", kworks: "KWORKS", lonca: "Lonca (Kuveyt Türk)", pilot: "PİLOT (Türk Telekom)", qnbeyond: "QNBEYOND", turkeyprograms: "More Turkish programs", vc212: "212 and Simya VC", turkeyraised: "Turkish startups with a round or exit",
    aef: "Alibaba Entrepreneurs Fund (HK)", zhenfund: "ZhenFund", miracleplus: "MiraclePlus", eic: "EIC Accelerator (EU)",
  };
  // Sums are never mixed: one list is in euros, the others in dollars.
  const ASK_AGAIN = 3 * 60000;
  const paper = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch (_) { return "Source"; } };
  // The rounds in the feed of the last 30 days, all in dollars: a round told in euros is
  // turned at the rate of the rounds that have both.
  function fromFeed(feed) {
    const list = feed.items.filter((i) => i.kind === "round");
    const both = list.filter((i) => i.amountUsd && i.amountEur).map((i) => i.amountUsd / i.amountEur).sort((a, b) => a - b);
    const rate = both.length ? both[both.length >> 1] : 1.16;
    return list.map((i) => ({
      id: i.id, date: i.date, added: i.added, company: i.title, country: i.country || "", city: i.place || "", sectors: i.tags || [], stage: i.stage || "", investors: i.investors || [], alsoWritten: i.alsoWritten || [],
      amountUsd: i.amountUsd || Math.round((i.amountEur || 0) * rate), amountEur: i.amountEur, currency: "USD", roughly: i.roughly, portfolio: i.startup ? [i.startup] : [], accelerators: i.sources || [], title: i.text || "", url: i.url,
      reportedBy: i.filing ? "SEC filing" : paper(i.url), source: i.filing ? "SEC Form D" : i.url && /funding\.tech\.eu/.test(i.url) ? "Tech.eu Funding Explorer" : "News headlines", filing: !!i.filing,
    }));
  }
  // When a round was found, if that was soon after it was announced; else its day.
  const foundAt = (r) => { const t = Date.parse(r.added); return t - at(r.date) < 2.5 * DAY ? t : at(r.date) + DAY / 2; };
  function foundText(r) {
    const min = Math.max(0, Math.round((Date.now() - foundAt(r)) / 60000));
    if (Date.parse(r.added) !== foundAt(r) || min >= 24 * 60) { const n = -daysFromToday(iso(foundAt(r))); return n === 1 ? "Yesterday" : n < 1 ? "Today" : fmt(r.date, { year: undefined }); }
    return min < 2 ? "Just now" : min < 60 ? `${min} min ago` : `${Math.round(min / 60)} h ago`;
  }
  const LISTS = {
    live: {
      get: () => getJson("feed.json").then(fromFeed), tab: "Live", noun: ["round", "rounds"], place: (r) => r.country, placeName: ["Country", "All countries"], stages: STAGES,
      money: (n) => euros(n, "$"), sum: "disclosed", mid: "median round", find: "Search companies, investors, countries…", sourceTitle: (r) => (r.filing ? "What the company reported to the SEC" : "The story"),
    },
    turkey: {
      get: () => Promise.all([getJson("turkey-rounds.json"), getJson("turkey-exits.json").catch(() => [])]).then(([l, exits]) => [...l, ...exits.map((x) => ({ ...x, stage: x.kind[0].toUpperCase() + x.kind.slice(1), investors: [x.by], amountEur: x.valueEur, bought: true }))]
        .map((r) => ({ ...r, ...(r.date.length === 7 ? { date: `${r.date}-01`, month: true } : {}), site: r.website, summary: r.about }))), tab: "Turkey", noun: ["round", "rounds"], place: (r) => r.city, placeName: ["City", "All cities"], stages: STAGES,
      money: (n) => euros(n), sum: "disclosed", mid: "median round", find: "Search Turkish startups, investors, cities…", sourceTitle: (r) => r.source,
    },
    eu: {
      get: () => getJson("rounds.json").then(window.Rounds.open).catch(() => getJson("funding.json")), tab: "Europe", noun: ["round", "rounds"], place: (r) => r.country, placeName: ["Country", "All countries"], stages: STAGES,
      money: (n) => euros(n), sum: "disclosed", mid: "median round", find: "Search companies, investors, cities…", sourceTitle: (r) => (/^Tech\.eu/.test(r.source) ? `Tech.eu Funding Explorer${r.reportedBy ? `, reported by ${r.reportedBy}` : ""}` : r.source),
    },
    world: {
      // Those in Europe are in the first list.
      get: () => Promise.all([getJson("raises.json"), getJson("us-rounds.json").then(window.Rounds.openForms).catch(() => [])]).then(([l, forms]) => [
        ...l.filter((r) => !window.ThesisMatch.REGIONS.Europe.includes(r.country)), ...forms.filter((r) => !r.told)].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))), tab: "US and world", noun: ["round", "rounds"], place: (r) => r.country, placeName: ["Country", "All countries"], stages: STAGES,
      money: (n) => euros(n, "$"), sum: "disclosed", mid: "median round", find: "Search companies, investors, papers…", sourceTitle: (r) => (r.filing ? "What the company reported to the SEC" : `The story${(r.alsoIn || []).length ? `, also told by ${r.alsoIn.join(", ")}` : ""}`),
    },
    us: {
      get: () => getJson("grants.json"), tab: "US grants", noun: ["grant", "grants"], place: (r) => r.state, placeName: ["State", "All states"], stages: ["SBIR Phase I", "SBIR Phase II", "STTR Phase I", "STTR Phase II", "SBIR Commercialization"],
      money: (n) => euros(n, "$"), sum: "granted", mid: "typical grant", find: "Search companies, technologies, cities…", sourceTitle: (r) => `The award at the ${r.investors[0]}`,
    },
  };
  const loaded = {};
  let list = "live";
  let L = LISTS.live;
  let rounds = [];
  let hay = [];
  let filtered = [];
  let page = 0;
  let backed = false;
  let filed = false;       // only rounds reported to the SEC
  let exits = false;       // Turkey: who was bought, instead of who raised
  const nouns = () => (exits && list === "turkey" ? ["exit", "exits"] : L.noun);
  const fresh = new Set(); // rounds that came in while the page was open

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
      (!backed || (r.portfolio || []).length > 0) &&
      (!filed || list !== "world" || r.filing) &&
      (list !== "turkey" || Boolean(r.bought) === exits));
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
      stat(filtered.length.toLocaleString("en"), nouns()[1]),
      stat(L.money(sizes.reduce((a, b) => a + b, 0)) || "–", L.sum),
      stat(sizes.length ? L.money(sizes[Math.floor((sizes.length - 1) / 2)]) : "–", exits && list === "turkey" ? "median price" : L.mid),
      list === "live" ? stat(new Set(filtered.map((r) => r.country).filter(Boolean)).size.toLocaleString("en"), "countries")
        : exits && list === "turkey" ? stat(sizes.length.toLocaleString("en"), "with a known price")
        : stat(filtered.filter((r) => (r.portfolio || []).length).length.toLocaleString("en"), "accelerator-backed"),
    );
    $("count").textContent = `${filtered.length.toLocaleString("en")} ${nouns()[filtered.length === 1 ? 0 : 1]}`;

    // Who invests most in what is on screen: click one to see their rounds.
    const inv = new Map();
    if (list === "eu" || list === "turkey") for (const r of filtered) for (const x of r.investors) inv.set(x, (inv.get(x) || 0) + 1);
    const top = [...inv.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 10);
    $("investors").hidden = !top.length;
    $("investors").replaceChildren(h("span", { class: "inv-label" }, exits && list === "turkey" ? "Bought more than one" : "Most active investors"), ...top.map(([name, n]) => investorButton(name, n)));
    if (list === "live") drawPlaces();

    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["news", "more", "lp", "note"], slice.map(row), 8) : [h("div", { class: "loading" }, `No ${nouns()[1]} match.`, h("small", {}, "Try a longer period or remove a filter."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(pages); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
  }

  // Live: where the money of the last seven days went, one button a country.
  function drawPlaces() {
    const from = today() - 7 * DAY, by = new Map(), now = $("country").value;
    for (const r of rounds) if (r.country && at(r.date) > from) { const x = by.get(r.country) || { n: 0, sum: 0 }; x.n++; x.sum += r.amount; by.set(r.country, x); }
    const top = [...by].sort((a, b) => b[1].sum - a[1].sum || b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1));
    const mine = top.filter(([c]) => c === window.UI.here || c === now);
    const shown = [...new Set([...mine, ...top.slice(0, 9)])];
    $("investors").hidden = !shown.length;
    $("investors").replaceChildren(h("span", { class: "inv-label" }, "Last 7 days"), ...shown.map(([c, x]) => {
      const b = h("button", { type: "button", class: "inv", "aria-pressed": String(c === now), title: `${x.n} ${L.noun[x.n === 1 ? 0 : 1]} in ${c} in the last seven days` }, c, h("b", {}, euros(x.sum, "$") || String(x.n)));
      b.addEventListener("click", () => { $("country").value = c === now ? "" : c; apply(); });
      return b;
    }));
  }

  // What came in since the page was opened goes on top, without a reload.
  async function askAgain() {
    if (list !== "live" || !loaded.live || document.hidden) return;
    let next;
    try { next = tidy("live", await L.get()); } catch (_) { return; } // offline: the next time
    if (list !== "live") return;
    const had = new Set(loaded.live.map((r) => r.id));
    for (const r of next) if (!had.has(r.id)) fresh.add(r.id);
    loaded.live = next;
    use("live");
    apply(true);
  }
  setInterval(askAgain, ASK_AGAIN);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) askAgain(); });

  // "Sold $6.5M of $8M to 12 investors, first sale 3 Sep 2026"
  const formText = (r) => [
    `${r.stage === "Debt" ? "Borrowed" : "Sold"} ${euros(r.amountUsd, "$")}${r.offered && r.offered > r.amountUsd ? ` of ${euros(r.offered, "$")} offered` : ""}${r.investorCount ? ` to ${r.investorCount.toLocaleString("en")} investor${r.investorCount === 1 ? "" : "s"}` : ""}`,
    r.firstSale && `first sale ${fmt(r.firstSale)}`, r.founded && `founded ${r.founded}`].filter(Boolean).join(", ");

  function investorButton(name, n) {
    const b = h("button", { type: "button", class: n ? "inv" : "inv-link", title: `Rounds with ${name}` }, name, n && h("b", {}, String(n)));
    b.addEventListener("click", () => { $("q").value = name; apply(); $("q").scrollIntoView({ block: "center" }); });
    return b;
  }

  function row(r) {
    const where = [r.city, r.filing && r.state, L.place(r)].filter((x, i, all) => x && all.indexOf(x) === i && !(i && x.startsWith(`${all[0]},`))).join(", ");
    const people = list === "us" ? [] : [...r.investors.flatMap((x, i) => [i ? ", " : null, investorButton(x)]), (r.unnamedInvestors || []).length > 0 && `${r.investors.length ? " and " : ""}${r.unnamedInvestors.join(", ")}`];
    const ours = (r.portfolio || []).length > 0;
    return h("article", { class: "round" },
      h("time", { datetime: r.month ? r.date.slice(0, 7) : r.date, title: list === "live" ? `Announced ${fmt(r.date)}` : null }, fresh.has(r.id) && h("b", { class: "just" }, "New"), list === "live" ? foundText(r) : roundDay(r)),
      h("div", { class: "round-main" },
        h("div", { class: "name" }, pick.box(r, r.company), extLink(r.companyUrl || r.site || r.url, r.company),
          ours && h("a", { class: "badge b-new", href: `startup.html?${new URLSearchParams({ id: r.portfolio[0] })}`, title: "Founders, links and startups like it" }, `${(r.accelerators || []).map((s) => SOURCE_SHORT[s] || s).join(", ")} →`),
          r.exit && h("span", { class: "badge b-exit" }, `Bought by ${r.exit.by}, ${fmt(r.exit.date, { day: undefined })}`)),
        r.summary && h("p", { class: "round-what" }, r.summary),
        list !== "eu" && list !== "us" && r.title && h("p", { class: "round-what" }, extLink(r.url, r.title)),
        list === "world" && r.filing && h("p", { class: "round-what" }, formText(r)),
        h("div", { class: "meta" }, where && h("span", {}, where), r.sectors.map((s) => h("span", { class: "chip" }, s))),
        people.length > 0 && h("div", { class: "round-inv" }, r.bought && "Bought by ", people)),
      h("div", { class: "round-side" },
        h("b", { class: r.amount ? "" : "undisclosed" }, r.amount ? (r.currency === "EUR" ? euros(r.amountEur) : L.money(r.amount)) : r.roughly ? r.roughly.replace(/^\w/, (x) => x.toUpperCase()) : "Undisclosed"),
        h("span", {}, r.stage || "Round"),
        extLink(r.url, list === "world" || list === "live" ? r.reportedBy : "Source", { title: L.sourceTitle(r) })));
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    for (const id of SELECTS) {
      const v = p.get(id) || "";
      $(id).value = [...$(id).options].some((o) => o.value === v) ? v : "";
    }
    setBacked(p.get("backed") === "1");
    setFiled(p.get("only") === "sec");
    setExits(p.get("only") === "exits");
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function writeUrl(push) {
    const p = new URLSearchParams();
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    for (const id of SELECTS) if ($(id).value) p.set(id, $(id).value);
    if (backed) p.set("backed", "1");
    if (filed && list === "world") p.set("only", "sec");
    if (exits && list === "turkey") p.set("only", "exits");
    if (page) p.set("page", String(page + 1));
    // The live list is what the bare address opens; addresses with a filter and no list
    // are older than it and mean Europe.
    if (list === "live" ? p.size || FIRST !== "live" : list !== "eu" || !p.size) { const rest = [...p]; for (const [k] of rest) p.delete(k); p.set("in", list); for (const [k, v] of rest) p.set(k, v); }
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history[push ? "pushState" : "replaceState"](null, "", url);
  }
  function setBacked(on) {
    backed = on;
    $("backed").setAttribute("aria-pressed", String(on));
  }

  function setFiled(on) {
    filed = on;
    $("filed").setAttribute("aria-pressed", String(on));
  }

  function setExits(on) {
    exits = on;
    $("exits").setAttribute("aria-pressed", String(on));
  }

  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  for (const id of SELECTS) $(id).addEventListener("change", () => apply());
  $("backed").addEventListener("click", () => { setBacked(!backed); apply(); });
  $("filed").addEventListener("click", () => { setFiled(!filed); apply(); });
  $("exits").addEventListener("click", () => { setExits(!exits); apply(); });
  $("reset").addEventListener("click", () => { $("q").value = ""; for (const id of SELECTS) $(id).value = ""; setBacked(false); setFiled(false); setExits(false); apply(); });
  $("filters-btn").addEventListener("click", () => $("filters-btn").setAttribute("aria-expanded", String($("filters").classList.toggle("open"))));
  addEventListener("popstate", () => show(listOf(), true));
  $("lists").append(...Object.entries(LISTS).map(([k, x]) => h("button", { type: "button", class: "seg", "data-list": k, "aria-pressed": "false" }, k === "live" && h("i", { class: "on-air", "aria-hidden": "true" }), x.tab)));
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
  const TURKEY = [...ROUNDS.slice(0, 2), ["What it does", (r) => r.about], ["Website", (r) => r.website], ["Founded", (r) => r.founded || ""], ...ROUNDS.slice(3)];
  const EXITS = [["Date", (r) => r.date], ["Company", (r) => r.company], ["Bought by", (r) => r.by], ["Price (EUR)", (r) => r.valueEur || ""], ["What it does", (r) => r.about], ["Website", (r) => r.website], ["City", (r) => r.city], ["Sectors", (r) => r.sectors.join(", ")], ["Link", (r) => r.url], ["Source", (r) => r.source]];
  const WORLD = [
    ...ROUNDS.slice(0, 6), ["Amount (USD)", (r) => r.amount || ""], ["Led by", (r) => r.investors.join(", ")], ["Website", (r) => r.site], ["Accelerators", backers], ["Headline", (r) => r.title], ["Offered (USD)", (r) => r.offered || ""], ["Number of investors", (r) => r.investorCount || ""], ["Reported by", (r) => r.reportedBy], ["Link", (r) => r.url],
  ];
  const LIVE = [...ROUNDS.slice(0, 6), ["Amount (USD)", (r) => r.amount || ""], ["Investors", (r) => r.investors.join(", ")], ["Accelerators", backers], ["Headline", (r) => r.title], ["Reported by", (r) => r.reportedBy], ["Link", (r) => r.url]];
  const pick = window.Export.list({
    page: "funding", noun: () => nouns(), file: () => `${exits && list === "turkey" ? "turkish-startup-exits" : { us: "us-startup-grants", world: "us-and-world-rounds", live: "latest-rounds-worldwide", turkey: "turkish-startup-rounds" }[list] || "funding-rounds"}-${iso(today())}`, key: (r) => `${r.date} ${r.company} ${r.url}`, all: () => rounds,
    card: (r) => ({ name: r.company, about: r.summary || r.title || [r.stage, (r.investors || []).length ? `from ${r.investors.join(", ")}` : ""].filter(Boolean).join(" "), website: r.companyUrl || r.site, country: r.country || (r.state ? "United States" : ""), city: r.city, sector: r.sectors, raised: r.date, amountEur: r.amountEur, from: r.source, link: r.url, id: (r.portfolio || [])[0] }),
    list: () => filtered, shown: () => filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE), columns: () => ({ us: GRANTS, world: WORLD, live: LIVE, turkey: exits ? EXITS : TURKEY }[list] || ROUNDS),
    line: (r) => `${r.company}: ${[r.amount && L.money(r.amount), r.stage, roundDay(r)].filter(Boolean).join(", ")}${(r.investors || []).length ? `, from ${r.investors.join(", ")}` : ""}`,
    links: [["Only the company names", (r) => [r.company]]],
  });

  // The market as a post, for the links that ask for it (?recap=year).
  const recap = (start) => window.Recap.open(window.UI, loaded.eu, start);
  const asked = new URLSearchParams(location.search);

  // Somebody in Turkey starts with the list we know best.
  const FIRST = window.UI.clock === "Turkey" ? "turkey" : "live";
  const OURS = [...SELECTS, "q", "backed", "page", "recap"];
  const listOf = () => { const p = new URLSearchParams(location.search), x = p.get("in"); return Object.hasOwn(LISTS, x || "") ? x : OURS.some((k) => p.has(k)) ? "eu" : FIRST; };

  // Two papers on one round are one line.
  const tidy = (which, data) => (which === "eu" ? window.Recap.once(data) : data).filter((r) => r && r.company && !Number.isNaN(at(r.date)))
    .map((r) => ({ ...r, amount: (which === "world" || which === "live" ? r.amountUsd : r.amountEur || r.amountUsd) || 0 }))
    .sort(which === "live" ? (a, b) => foundAt(b) - foundAt(a) || b.amount - a.amount : () => 0);
  function use(which) {
    rounds = loaded[which];
    hay = rounds.map((r) => fold([r.company, r.city, L.place(r), r.country, r.stage, r.summary, r.sectors.join(" "), [...r.investors, ...(r.alsoWritten || [])].join(" | "), (which === "world" || which === "live") && `${r.title || ""} ${r.reportedBy}`].filter(Boolean).join("\n")));
  }

  // Show one of the lists: from the address, or empty filters after a click.
  async function show(which, fromUrl) {
    list = which;
    L = LISTS[which];
    // Grants are no rounds: no tab for them, but a link to them still opens.
    document.querySelectorAll("[data-list]").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.list === which)); if (b.dataset.list === "us") b.hidden = which !== "us"; });
    document.querySelectorAll("[data-in]").forEach((el) => { el.hidden = el.dataset.in !== which; });
    try {
      if (!loaded[which]) {
        $("results").replaceChildren(h("div", { class: "loading" }, `Loading ${L.noun[1]}…`));
        loaded[which] = tidy(which, await L.get());
      }
      if (list !== which) return; // another tab was clicked meanwhile
      use(which);
      // The live list is a month long.
      for (const o of $("period").options) { if (!o.value) o.textContent = { live: "Last 30 days", turkey: "Since 2008" }[which] || "Since 2024"; else o.hidden = which === "live" && o.value !== "7"; }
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
      near = which !== "eu" || window.UI.here === "Turkey" ? null : window.UI.nearButton($("country"), (c) => rounds.filter((r) => r.country === c).length); // Turkey has a list of its own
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
