"use strict";
// Founder mafias: data/alumni.json, made by src/alumni.js. Founders by where they
// worked before, with the words it was read from.

(() => {
  const { $, h, extLink, getJson, iso, today, fold, pager, shareMenu, marks, SITE } = window.UI;
  const PER_PAGE = 25;
  // The names VCs ask for first; all others are in the list next to the search.
  const PICKS = ["palantir", "stripe", "spacex", "openai", "google", "tesla", "airbnb", "uber", "nvidia", "mckinsey"];
  const LATELY = new Date().getFullYear() - 1;
  let data = null, list = [], page = 0, from = "", when = "";
  const placeOf = new Map();
  const nameOf = (slug) => (placeOf.get(slug) || {}).name || slug;
  const brief = (slug) => nameOf(slug).replace(/ \(.*/, ""); // "Meta (Facebook)"
  const n = (x) => x.toLocaleString("en");
  const profile = (x) => `startup.html?${new URLSearchParams({ id: x.id })}`;

  function apply(keep) {
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    // The number on a button is who had a job there; interns come behind them.
    list = data.people.filter((x) => (!from || x.at.some((a) => a.slug === from)) && (!when || x.year >= LATELY) &&
      (!terms.length || ((hay) => terms.every((t) => hay.includes(t)))(fold([x.name, x.startup, ...(x.also || []).map((y) => y.startup), x.what, x.country, ...x.at.flatMap((a) => [a.said, nameOf(a.slug)])].join("\n")))));
    if (from) list = [...list.filter((x) => !internAt(x)), ...list.filter(internAt)];
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    render(pages);
    writeUrl();
  }
  const internAt = (x) => x.at.some((a) => a.slug === from && a.intern);

  function row(x) {
    // One line of proof: about the company that was asked for, else about the first one.
    const proof = x.at.find((a) => a.slug === from) || x.at[0];
    return h("article", { class: "rr rr-new al" },
      h("div", { class: "rr-main" },
        h("div", { class: "al-who" }, h("div", { class: "name" }, pick.box(x, x.name), h("span", {}, x.name), extLink(x.linkedin, "LinkedIn", { class: "al-in", "aria-label": `${x.name} on LinkedIn` })),
        h("p", { class: "al-co" }, h("a", { href: profile(x) }, x.startup), x.year && h("span", {}, String(x.year)), x.over && h("span", { class: "badge b-exit" }, x.over), x.what && h("span", { class: "al-what" }, x.what)),
          x.also && h("p", { class: "al-also" }, "Before: ", x.also.flatMap((y, i) => [i ? ", " : "", h("a", { href: profile(y) }, y.startup), y.year ? ` (${y.year})` : ""]))),
        h("div", {}, h("blockquote", { class: "al-said" }, proof.said),
        h("div", { class: "meta" }, x.at.map((a) => h("button", { type: "button", class: "chip chip-btn", "data-from": a.slug, title: `Everybody who worked at ${brief(a.slug)}` }, `${a.intern ? "Intern at " : "ex-"}${brief(a.slug)}`))))));
  }

  function render(pages) {
    $("who").textContent = from ? brief(from) : "a big name";
    for (const b of document.querySelectorAll("#picks [data-from]")) b.setAttribute("aria-pressed", String(b.dataset.from === from));
    for (const b of document.querySelectorAll("[data-when]")) b.setAttribute("aria-pressed", String(b.dataset.when === when));
    $("from").value = from;
    const interns = from ? list.filter(internAt).length : 0;
    $("count").textContent = `${n(list.length - interns)} ${list.length - interns === 1 ? "founder" : "founders"}${interns ? ` + ${interns} ${interns === 1 ? "intern" : "interns"}` : ""}`;
    $("btn-share").disabled = !list.length;
    const slice = list.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length
      ? window.Tips.between(["before", "scout", "founder", "lite"], slice.map(row), 8)
      : [h("div", { class: "loading" }, "Nobody matches.", h("small", {}, "Try another company, or all years."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(pages); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
  }

  function ranking() {
    const NS = "http://www.w3.org/2000/svg", top = data.places.slice(0, 15), max = top[0].founders;
    $("ranking").replaceChildren(...top.map((p) => {
      const svg = document.createElementNS(NS, "svg"), rect = document.createElementNS(NS, "rect");
      for (const [k, v] of Object.entries({ viewBox: "0 0 100 10", preserveAspectRatio: "none", "aria-hidden": "true" })) svg.setAttribute(k, v);
      for (const [k, v] of Object.entries({ x: 0, y: 0, height: 10, width: (100 * p.founders) / max })) rect.setAttribute(k, v);
      svg.append(rect);
      return h("div", { class: "rr-bar" }, h("button", { type: "button", class: "al-place", "data-from": p.slug }, brief(p.slug)), svg, h("b", {}, n(p.founders)));
    }));
    $("read").textContent = `${n(data.read)} founders wrote a line about themselves on their accelerator’s page, almost all of them at Y Combinator. ${n(data.people.length)} name one of these ${data.places.length} companies as a place they worked.`;
  }

  // ── Address, buttons ────────────────────────────────────────────────────────
  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    from = placeOf.has(p.get("from")) ? p.get("from") : "";
    when = p.get("when") === "new" ? "new" : "";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function params() {
    const p = new URLSearchParams();
    if (from) p.set("from", from);
    if (when) p.set("when", when);
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    return p;
  }
  function writeUrl(push) {
    const p = params();
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history[push ? "pushState" : "replaceState"](null, "", url);
  }

  $("btn-share").addEventListener("click", () => {
    const lines = list.slice(0, 5).map((x) => `• ${x.name}: ${x.startup}${x.year ? ` (${x.year})` : ""}`).join("\n");
    shareMenu($("btn-share"), {
      url: `${SITE}alumni.html${params().size ? `?${params()}` : ""}`,
      text: `${from ? `The ${brief(from)} mafia` : "Founder mafias"}: ${n(list.length)} founders who worked ${from ? "there" : "at companies like Palantir, Stripe or Google"}${when ? ", with a startup from the last two years" : ""}.\n\n${lines}`,
    });
  });
  const pick = window.Export.list({
    page: "alumni", noun: ["founder", "founders"], file: () => `founders-${from || "by-company"}-${iso(today())}`, key: (x) => `${x.id}|${x.name}`,
    list: () => list, shown: () => list.slice(page * PER_PAGE, (page + 1) * PER_PAGE),
    columns: () => [
      ["Founder", (x) => x.name, "Founder"], ["Worked at", (x) => x.at.map((a) => `${brief(a.slug)}${a.intern ? " (intern)" : ""}`).join(", "), "Founder"], ["In their words", (x) => x.at.map((a) => a.said).filter((s, i, l) => l.indexOf(s) === i).join(" / "), "Founder"], ["LinkedIn", (x) => x.linkedin || "", "Founder"],
      ["Startup", (x) => x.startup, "Startup"], ["What it does", (x) => x.what, "Startup"], ["Year", (x) => x.year, "Startup"], ["Country", (x) => x.country || "", "Startup"], ["Today", (x) => x.over || "", "Startup"], ["Earlier startups", (x) => (x.also || []).map((y) => `${y.startup}${y.year ? ` (${y.year})` : ""}`).join(", "), "Startup"], ["Profile", (x) => `${SITE}${profile(x)}`, "Startup"],
    ],
    save: (items) => { const ids = [...new Set(items.map((x) => x.id))]; marks.setMany("saved", ids, true); return ids.length; },
    line: (x) => `${x.name}, ${x.startup}${x.year ? ` (${x.year})` : ""}: ex-${x.at.map((a) => brief(a.slug)).join(", ex-")}`,
  });
  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  $("from").addEventListener("change", () => { from = $("from").value; apply(); });
  document.addEventListener("click", (e) => {
    const b = e.target instanceof Element && e.target.closest("[data-from], [data-when]");
    if (!b || !data) return;
    if ("when" in b.dataset) when = b.dataset.when;
    else {
      from = b.closest("#picks") && from === b.dataset.from ? "" : b.dataset.from;
      if (!b.closest("#picks")) scrollTo({ top: 0 });
    }
    apply();
  });
  addEventListener("popstate", () => { if (data) { readUrl(); apply(true); } });

  getJson("alumni.json").then((d) => {
    data = d;
    for (const p of d.places) placeOf.set(p.slug, p);
    $("lede").replaceChildren(h("span", {}, h("b", {}, n(d.people.length)), ` founders by where they worked before, in their own words. `, h("a", { href: "#how" }, "How it is read")));
    $("picks").replaceChildren(h("b", {}, "Ex-"), ...PICKS.filter((s) => placeOf.has(s)).map((s) => h("button", { type: "button", class: "toggle", "data-from": s, "aria-pressed": "false" }, `${brief(s)} `, h("small", {}, n(placeOf.get(s).founders)))));
    $("from").append(...[...d.places].sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1)).map((p) => h("option", { value: p.slug }, `${p.name} (${p.founders})`)));
    $("when-new").textContent = `Since ${LATELY}`;
    readUrl();
    apply(true);
    ranking();
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the founders.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
