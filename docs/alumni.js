"use strict";
// Founder mafias: data/alumni.json, made by src/alumni.js. Founders by where they
// worked before, with the words or the article it was read from. The page is about
// companies from Turkey; a link to another one (?from=stripe) still opens its list.

(() => {
  const { $, h, extLink, getJson, iso, today, fmt, euros, fold, pager, shareMenu, marks, SITE } = window.UI;
  const PER_PAGE = 25;
  const LAND = "Turkey", NOBODY = "a Turkish company";
  const LATELY = new Date().getFullYear() - 1;
  const YEAR_AGO = iso(new Date(Date.now() - 365 * 864e5));
  const NOW = { raised: (x) => Boolean(x.round) && x.round.date >= YEAR_AGO.slice(0, x.round.date.length), soon: (x) => Boolean(x.soon), hiring: (x) => Boolean(x.hiring) };
  let data = null, everybody = [], list = [], groups = [], page = 0, from = "", when = "", now = "", tree = "";
  const placeOf = new Map();
  const nameOf = (slug) => (placeOf.get(slug) || {}).name || slug;
  const brief = (slug) => nameOf(slug).replace(/ \(.*/, ""); // "Meta (Facebook)"
  const n = (x) => x.toLocaleString("en");
  // A startup from the news has a page here only if an accelerator backed it.
  const profile = (x) => (x.id ? `startup.html?${new URLSearchParams({ id: x.id })}` : "");
  const link = (x) => (x.id ? `${SITE}${profile(x)}` : x.website || (x.by && x.by.url) || "");

  const isLocal = (slug) => (placeOf.get(slug) || {}).country === LAND;
  const people = () => (from && !isLocal(from) ? everybody : data.people);

  function apply(keep) {
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    // The number on a button is who had a job there; interns come behind them.
    const land = $("country").value;
    list = people().filter((x) => (!land || x.country === land) && (!from || x.at.some((a) => a.slug === from)) && (!when || x.year >= LATELY) &&
      (!terms.length || ((hay) => terms.every((t) => hay.includes(t)))(fold([x.name, x.startup, ...(x.also || []).map((y) => y.startup), x.what, x.country, ...x.at.flatMap((a) => [a.said, nameOf(a.slug)])].join("\n")))));
    if (tree) list = data.people.filter((x) => x.at.some((a) => !a.intern && placeOf.get(a.slug).country === tree));
    if (from) list = [...list.filter((x) => !internAt(x)), ...list.filter(internAt)];
    groups = cards();
    drawNow();
    if (now) groups = groups.filter(([x]) => NOW[now](x));
    if (now === "raised") groups.sort(([a], [b]) => (a.round.date < b.round.date ? 1 : a.round.date > b.round.date ? -1 : 0));
    list = groups.flat();
    const pages = Math.max(1, Math.ceil(groups.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    render(pages);
    writeUrl();
  }
  // Who of them just raised, may raise or hires: how many startups each button leaves.
  function drawNow() {
    let any = false;
    for (const b of document.querySelectorAll("[data-now]")) {
      const k = groups.filter(([x]) => NOW[b.dataset.now](x)).length, on = now === b.dataset.now;
      b.replaceChildren(b.firstChild, h("b", {}, n(k)));
      b.hidden = !k && !on;
      b.setAttribute("aria-pressed", String(on));
      any = any || !b.hidden;
    }
    $("now").hidden = Boolean(tree) || !any;
  }
  const internAt = (x) => x.at.some((a) => a.slug === from && a.intern);

  // One card for a startup, with everybody who founded it: four founders of one
  // startup are one story, told once.
  const cards = () => [...list.reduce((m, x) => { const k = `${x.id || x.startup}|${Boolean(from && internAt(x))}`; return m.set(k, [...(m.get(k) || []), x]); }, new Map()).values()];
  function row(them) {
    const x = them[0], r = x.round;
    const own = (y) => (y.id ? h("a", { href: profile(y) }, y.startup) : y.website ? extLink(y.website, y.startup) : h("b", {}, y.startup));
    const facts = [x.country, x.size && `${n(x.size)} ${x.size === 1 ? "person" : "people"}`, x.hiring && h("span", { class: "al-hire" }, "hiring"),
      r && h("span", {}, r.url ? extLink(r.url, r.eur ? `raised ${euros(r.eur)}` : "new round") : r.eur ? `raised ${euros(r.eur)}` : "new round", `, ${fmt(r.date, { day: undefined })}`)].filter(Boolean);
    // One line of proof for each: about the company that was asked for, else about the
    // first one. The same sentence about several of them stands once.
    const proofs = new Map();
    for (const y of them) { const p = y.at.find((a) => a.slug === from) || y.at[0], k = p.said; proofs.set(k, [...(proofs.get(k) || []), y]); }
    const said = [...proofs].map(([text, who]) => {
      const whose = proofs.size > 1 && h("b", {}, `${who.map((y) => y.name).join(", ")}: `), by = who[0].by;
      return by && text ? h("p", { class: "al-said" }, whose, text, " ", extLink(by.url, by.name)) : h("blockquote", { class: "al-said" }, whose, text);
    });
    const jobs = [...new Map(them.flatMap((y) => y.at).map((a) => [`${a.slug}|${Boolean(a.intern)}`, a])).values()];
    return h("article", { class: "rr rr-new al" },
      h("div", { class: "rr-main" },
        h("div", { class: "al-who" }, h("p", { class: "al-co" }, own(x), x.year && h("span", {}, String(x.year)), x.over && h("span", { class: "badge b-exit" }, x.over), x.what && h("span", { class: "al-what" }, x.what)),
          facts.length > 0 && h("p", { class: "al-facts" }, facts.flatMap((f, i) => (i ? [" · ", f] : [f]))),
          h("div", { class: "al-names" }, them.map((y) => h("div", {}, h("div", { class: "name" }, pick.box(y, y.name), h("span", {}, y.name), extLink(y.linkedin, "LinkedIn", { class: "al-in", "aria-label": `${y.name} on LinkedIn` })),
            y.also && h("p", { class: "al-also" }, "Also founded: ", y.also.flatMap((z, i) => [i ? ", " : "", own(z), z.year ? ` (${z.year})` : ""])))))),
        h("div", {}, said,
          h("div", { class: "meta" }, jobs.map((a) => h("button", { type: "button", class: "chip chip-btn", "data-from": a.slug, title: `Everybody who worked at ${brief(a.slug)}` }, `${a.intern ? "Intern at " : "ex-"}${brief(a.slug)}`))))));
  }

  function render(pages) {
    $("who").textContent = from ? brief(from) : NOBODY;
    for (const b of document.querySelectorAll(".picks [data-from]")) b.setAttribute("aria-pressed", String(b.dataset.from === from));
    for (const b of document.querySelectorAll("[data-when]")) b.setAttribute("aria-pressed", String(!tree && b.dataset.when === when));
    if (from && ![...$("from").options].some((o) => o.value === from)) $("from").append(h("option", { value: from }, `${nameOf(from)} (${placeOf.get(from).founders})`));
    $("from").value = from;
    const interns = from ? list.filter(internAt).length : 0, all = list.length - interns;
    about();
    family();
    if (tree) return pick.sync();
    $("count").textContent = `${n(all)} ${all === 1 ? "founder" : "founders"}${interns ? ` + ${interns} ${interns === 1 ? "intern" : "interns"}` : ""}, ${n(groups.length)} ${groups.length === 1 ? "startup" : "startups"}`;
    $("btn-share").disabled = !list.length;
    const slice = groups.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length
      ? window.Tips.between(["before", "scout", "founder", "lite"], slice.map(row), 8)
      : [h("div", { class: "loading" }, "Nobody matches.", h("small", {}, "Try another company, all years, or fewer filters."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(pages); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
  }

  // The company itself in a line, and what its people did since.
  function about() {
    const p = placeOf.get(from), el = $("place");
    el.hidden = !p;
    if (!p) return;
    const known = [...new Map(people().filter((x) => x.round && x.round.eur && x.at.some((a) => a.slug === from && !a.intern)).map((x) => [x.startup, x])).values()].sort((a, b) => b.round.eur - a.round.eur);
    const figure = (v, what) => h("span", {}, h("b", {}, n(v)), ` ${what}`);
    el.replaceChildren(...[
      h("div", { class: "al-top" }, h("p", { class: "al-nums" }, figure(p.founders, p.founders === 1 ? "founder" : "founders"), figure(p.startups, p.startups === 1 ? "startup" : "startups"), p.hiring > 0 && figure(p.hiring, "hiring now"), p.over > 0 && figure(p.over, "sold, public or closed")), window.Follow.button("place", () => `${p.slug}:${brief(p.slug)}`, brief(p.slug))),
      p.about && h("p", {}, p.about, " ", extLink(p.url, p.source)),
      p.known && h("p", { class: "al-known" }, h("b", {}, "Best known: "), p.known.flatMap((x, i) => [i ? ", " : "", x.id ? h("a", { href: profile(x) }, x.startup) : x.website ? extLink(x.website, x.startup) : x.startup, ` (${x.who[0]}${x.who.length > 1 ? ` +${x.who.length - 1}` : ""})`]), "."),
      known.length > 1 && !(p.known && p.known.length > 2) && h("p", {}, "Largest last rounds: ", known.slice(0, 3).flatMap((x, i) => [i ? ", " : "", `${x.startup} ${euros(x.round.eur)}`]), "."),
    ].filter(Boolean));
  }

  // One country's own companies, and the startups of the people who left each of them.
  // A startup that others have left in turn leads on to its own line.
  const local = (c) => [...placeOf.values()].filter((p) => p.country === c);
  function family() {
    for (const id of ["results", "btn-select", "picks", "count"]) $(id).hidden = Boolean(tree);
    $("tree").hidden = !tree;
    $("btn-tree").setAttribute("aria-pressed", String(Boolean(tree)));
    $("btn-tree").textContent = "Family tree";
    if (!tree) return;
    $("pager").hidden = $("place").hidden = true;
    const all = new Set(), slugOf = new Map(local(tree).map((p) => [fold(p.name), p.slug]));
    const rows = local(tree).map((p) => {
      const them = data.people.filter((x) => x.at.some((a) => a.slug === p.slug && !a.intern)), startups = [...new Map(them.map((x) => [x.startup, x])).values()];
      for (const x of startups) all.add(x.startup);
      return { p, them, startups };
    }).filter((r) => r.startups.length).sort((a, b) => b.startups.length - a.startups.length || b.them.length - a.them.length || (a.p.name < b.p.name ? -1 : 1));
    $("btn-share").disabled = !rows.length;
    const next = (x) => { const s = slugOf.get(fold(x.startup)); return s && rows.some((r) => r.p.slug === s) ? s : ""; };
    $("tree").replaceChildren(
      h("p", { class: "ft-lede" }, h("b", {}, `${rows.length} companies from ${tree}, ${all.size} startups`), " by the people who left them. Click a name for its founders and the article that says so."),
      ...rows.map(({ p, them, startups }) => h("div", { class: "ft-row", id: `ft-${p.slug}` },
        h("div", { class: "ft-from" }, h("button", { type: "button", class: "al-place", "data-from": p.slug }, brief(p.slug)), h("small", {}, `${startups.length} ${startups.length === 1 ? "startup" : "startups"} · ${them.length} ${them.length === 1 ? "founder" : "founders"}`)),
        h("div", { class: "ft-to" }, startups.map((x) => (next(x)
          ? h("a", { class: "ft-chip ft-on", href: `#ft-${next(x)}`, title: `See who left ${x.startup}` }, x.startup, h("small", {}, x.year ? `${x.year} ↓` : "↓"))
          : h("button", { type: "button", class: "ft-chip", "data-startup": x.startup, title: x.what || "" }, x.startup, x.year && h("small", {}, String(x.year)))))))));
  }

  function sources() {
    $("read").textContent = `${n(data.people.filter((x) => x.by).length)} of these founders come from startup news, each linked to the article that says where they worked. ${n(data.people.filter((x) => !x.by).length)} say it themselves on their accelerator’s page.`;
  }

  // ── Address, buttons ────────────────────────────────────────────────────────
  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    from = placeOf.has(p.get("from")) ? p.get("from") : "";
    when = p.get("when") === "new" ? "new" : "";
    now = Object.hasOwn(NOW, p.get("now") || "") ? p.get("now") : "";
    tree = !from && p.get("tree") ? LAND : "";
    const c = p.get("country") || "";
    $("country").value = [...$("country").options].some((o) => o.value === c) ? c : "";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function params() {
    const p = new URLSearchParams();
    if (tree) return new URLSearchParams({ tree });
    if (from) p.set("from", from);
    if (when) p.set("when", when);
    if (now) p.set("now", now);
    if ($("country").value) p.set("country", $("country").value);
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
    if (tree) {
      const top = local(tree).sort((a, b) => b.startups - a.startups).slice(0, 5).map((p) => `• ${brief(p.slug)}: ${p.startups} ${p.startups === 1 ? "startup" : "startups"}`).join("\n");
      return void shareMenu($("btn-share"), { url: `${SITE}alumni.html?${params()}`, text: `The startup family tree of ${tree}: who came out of which company, each with its proof.\n\n${top}` });
    }
    // Names that people know first, then the newest.
    const best = from && !when && !now && !$("q").value.trim() && !$("country").value ? placeOf.get(from).known || [] : [];
    const lines = [...best.map((x) => ({ ...x, name: x.who[0] })), ...list.filter((x) => !best.some((y) => y.startup === x.startup))].slice(0, 5).map((x) => `• ${x.name}: ${x.startup}${x.year ? ` (${x.year})` : ""}`).join("\n");
    shareMenu($("btn-share"), {
      url: `${SITE}alumni.html${params().size ? `?${params()}` : ""}`,
      text: `${from ? `The ${brief(from)} mafia` : "Founder mafias"}: ${n(list.length)} founders who worked ${from ? "there" : "at Turkish companies like Peak, Getir or Akbank"}${when ? ", with a startup from the last two years" : ""}${now ? { raised: ", whose startup just raised", soon: ", whose startup may raise soon", hiring: ", whose startup is hiring" }[now] : ""}.\n\n${lines}`,
    });
  });
  const pick = window.Export.list({
    page: "alumni", noun: ["founder", "founders"], file: () => `founders-${from || "by-company"}-${iso(today())}`, key: (x) => `${x.id || x.startup}|${x.name}`, all: () => (data ? people() : []),
    card: (x) => ({ name: x.name, about: `${x.startup}: ${x.what || ""}`.replace(/: $/, ""), country: x.country, since: x.year, people: x.name, linkedin: x.linkedin, from: `ex-${x.at.map((a) => brief(a.slug)).join(", ex-")}`, link: link(x), website: x.website, id: x.id }),
    list: () => list, shown: () => groups.slice(page * PER_PAGE, (page + 1) * PER_PAGE).flat(),
    columns: () => [
      ["Founder", (x) => x.name, "Founder"], ["Worked at", (x) => x.at.map((a) => `${brief(a.slug)}${a.intern ? " (intern)" : ""}`).join(", "), "Founder"], ["Proof", (x) => x.at.map((a) => a.said).filter((s, i, l) => l.indexOf(s) === i).join(" / "), "Founder"], ["Source", (x) => (x.by ? x.by.url : link(x)), "Founder"], ["LinkedIn", (x) => x.linkedin || "", "Founder"],
      ["Startup", (x) => x.startup, "Startup"], ["What it does", (x) => x.what, "Startup"], ["Year", (x) => x.year, "Startup"], ["Country", (x) => x.country || "", "Startup"], ["Website", (x) => x.website || "", "Startup"], ["People", (x) => x.size || "", "Startup"], ["Hiring", (x) => (x.hiring ? "yes" : ""), "Startup"], ["Last round", (x) => (x.round ? x.round.date : ""), "Startup"], ["Last round (EUR)", (x) => (x.round && x.round.eur) || "", "Startup"], ["Today", (x) => x.over || "", "Startup"], ["Other startups", (x) => (x.also || []).map((y) => `${y.startup}${y.year ? ` (${y.year})` : ""}`).join(", "), "Startup"], ["Profile", (x) => (x.id ? link(x) : ""), "Startup"],
    ],
    save: (items) => { const ids = [...new Set(items.map((x) => x.id).filter(Boolean))]; marks.setMany("saved", ids, true); return ids.length; },
    line: (x) => `${x.name}, ${x.startup}${x.year ? ` (${x.year})` : ""}: ex-${x.at.map((a) => brief(a.slug)).join(", ex-")}`,
  });
  let t;
  $("q").addEventListener("input", () => { tree = ""; clearTimeout(t); t = setTimeout(apply, 150); });
  $("from").addEventListener("change", () => { tree = ""; from = $("from").value; apply(); });
  $("country").addEventListener("change", () => { tree = ""; apply(); });
  document.addEventListener("click", (e) => {
    const b = e.target instanceof Element && e.target.closest("[data-from], [data-when], [data-now], [data-startup], #btn-tree");
    if (!b || !data) return;
    if (b.id === "btn-tree") { [tree, from, $("q").value] = [tree ? "" : LAND, "", ""]; apply(); return; }
    tree = "";
    if ("startup" in b.dataset) { [from, when, now, $("q").value] = ["", "", "", b.dataset.startup]; scrollTo({ top: 0 }); }
    else if ("when" in b.dataset) when = b.dataset.when;
    else if ("now" in b.dataset) now = now === b.dataset.now ? "" : b.dataset.now;
    else {
      from = b.closest(".picks") && from === b.dataset.from ? "" : b.dataset.from;
      if (!b.closest(".picks")) scrollTo({ top: 0 });
    }
    apply();
  });
  addEventListener("popstate", () => { if (data) { readUrl(); apply(true); } });

  getJson("alumni.json").then((d) => {
    // Only founders of whom the whole line is known, and companies that at least three left.
    // The others have a name on the cards and a link of their own, not a line in the menu.
    for (const p of d.places) placeOf.set(p.slug, p);
    everybody = d.people.filter((x) => !x.thin);
    data = { ...d, people: everybody.map((x) => ({ ...x, at: x.at.filter((a) => isLocal(a.slug)) })).filter((x) => x.at.length), places: d.places.filter((p) => p.country === LAND && p.founders >= 3) };
    d = data;
    $("lede").replaceChildren(h("span", {}, h("b", {}, n(d.people.length)), ` founders who worked at a company from Turkey before, each with the proof. `, h("a", { href: "#how" }, "How it is read")));
    const button = (s) => h("button", { type: "button", class: "toggle", "data-from": s, "aria-pressed": "false" }, `${brief(s)} `, h("small", {}, n(placeOf.get(s).founders)));
    $("picks").replaceChildren(h("b", {}, "Ex-"), ...d.places.slice(0, 10).map((p) => button(p.slug)));
    $("btn-tree").hidden = false;
    const per = new Map();
    for (const x of d.people) if (x.country) per.set(x.country, (per.get(x.country) || 0) + 1);
    $("country").append(...[...per].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([c, k]) => h("option", { value: c }, `${c} (${n(k)})`)));
    $("from").append(...[...d.places].sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1)).map((p) => h("option", { value: p.slug }, `${p.name} (${p.founders})`)));
    $("when-new").textContent = `Since ${LATELY}`;
    readUrl();
    apply(true);
    sources();
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the founders.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
