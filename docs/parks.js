"use strict";
// Companies in technoparks, by country (data/technoparks.json), as the parks list
// them. A list of its own: a park rents offices, it does not pick startups, so
// nothing here is counted or shown among the startups.

(() => {
  const { $, h, extLink, load, fold, pager, marks, emailButton, euros, here, copy } = window.UI;
  const { note, full } = window.ParkNote;
  const PER_PAGE = 30;
  const NAMES = window.ThesisMatch.ACCELERATOR_NAMES;
  const TESTS = {
    product: (c) => c.business === "product",
    young: (c) => c.young,
    raised: (c) => Boolean(c.raised),
    eu: (c) => Boolean(c.eu),
    patents: (c) => Boolean(c.patents),
    known: (c) => Boolean(c.companyId),
    saved: (c) => marks.has("parks", c.id),
  };
  const on = Object.fromEntries(Object.keys(TESTS).map((k) => [k, false]));
  const opens = (c) => Boolean(c.website) && !["parked", "down"].includes(c.websiteStatus);
  let market = {};
  let complete = false; // only those with a line on what they do
  const KEYS = ["park", "sector", "sort"];
  let parks = new Map();
  let land = ""; // the country chosen, "" for all
  let start = ""; // the visitor's own, if it has parks here
  const SHORT = { "United States": "the US" };
  let all = [];
  let filtered = [];
  let page = 0;

  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (_) { return ""; } };
  const parkNames = (c) => c.parks.map((p) => (parks.get(p) || {}).name).filter(Boolean);
  const landsOf = (c) => [...new Set(c.parks.map((p) => (parks.get(p) || {}).country || "Turkey"))];
  const country = (c) => landsOf(c).join(", ");
  const cities = (c) => [...new Set(c.parks.map((p) => { const x = parks.get(p) || {}; return [x.city, x.region].filter(Boolean).join(", "); }).filter(Boolean))].join("; ");
  const az = (a, b) => a.name.localeCompare(b.name, "tr");
  const YEAR_AGO = new Date(Date.now() - 365 * window.UI.DAY).toISOString().slice(0, 10);
  // Young and funded first, if they say what they do; then the ones with something to look at: picked by an accelerator, a team, a website.
  const worth = (c) => (c.kind ? -60 : 0) + ({ product: 10, services: -30, large: -40, investor: -30 }[c.business] ?? (full(c) ? -12 : 0)) + (c.corporate ? -20 : 0) + (c.young ? 20 : 0) + (c.raised ? (c.raised.date > YEAR_AGO ? 24 : 12) : 0) + (c.companyId ? 6 : 0) + (c.eu ? 4 : 0) + (c.patents ? 4 : 0) + (c.team >= 5 ? 3 : 0) + (c.founded >= 2023 ? 2 : 0) + (c.description ? 13 : 0) + (opens(c) ? 2 : 0) + (c.sector ? 1 : 0);
  const SORTS = { "": (a, b) => worth(b) - worth(a) || az(a, b), name: az, founded: (a, b) => (b.founded || 0) - (a.founded || 0) || az(a, b), team: (a, b) => (b.team || 0) - (a.team || 0) || az(a, b), raised: (a, b) => (b.raised ? b.raised.date : "").localeCompare(a.raised ? a.raised.date : "") || az(a, b) };

  const month = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" });
  const raisedText = (r) => `${r.amountEur ? `Raised ${euros(r.amountEur)}` : "Raised"}, ${month(r.date)}`;
  const euText = (e) => `${e.projects} EU ${e.projects === 1 ? "project" : "projects"}${e.amountEur ? `, ${euros(e.amountEur)}` : ""}`;
  const patentText = (p) => `${p.applications.toLocaleString("en")} European ${p.applications === 1 ? "patent application" : "patent applications"}${p.granted ? `, ${p.granted.toLocaleString("en")} granted` : ""}`;
  // Not in the park's own list: who says that the company is there.
  const BY = { incubator: "the page of its incubator", register: "the register of legal entities (GLEIF)", eu: "the address in the EU's project database", paper: "the address its people give on a scientific paper", news: "the park's own news", site: "the address on its own website" };
  const foundText = (c) => c.foundAt && c.foundAt.map((f) => `Not on the list of ${(parks.get(f.park) || {}).name || "the park"}: from ${BY[f.by] || "another open source"}, ${month(f.seen)}`).join(". ");
  const SELLS = { services: "services", large: "part of a large company", investor: "investor" };
  function badge(c) {
    if (c.incubator) return h("span", { class: "badge b-uni", title: "The park lists it in its incubator" }, "in the incubator");
    if (c.corporate) return h("span", { class: "badge", title: "The park lists it as an innovation site of a large company" }, "corporate lab");
    if (c.startup && !c.founded) return h("span", { class: "badge b-uni", title: "The park lists it as a startup" }, "startup");
    if (c.kind) return h("span", { class: "badge", title: "In the park's list, but not a company" }, c.kind === "service" ? "Service in the park" : "Institution");
    if (SELLS[c.business]) return h("span", { class: "badge", title: "Read by hand from what it says about itself" }, SELLS[c.business]);
    return c.young && h("span", { class: "badge b-uni" }, `founded ${c.founded}`);
  }
  function mail(c) {
    return { subject: `Technopark company: ${c.name}`, body: [
      c.description || "", c.description ? "" : null, c.legalName !== c.name ? c.legalName : null, `At ${parkNames(c).join(" and ")}, ${cities(c)}`,
      c.sector && `Sector: ${c.sector}`, c.founded && `Founded: ${c.founded}`, c.team && `Team: ${c.team} people`, c.raised && raisedText(c.raised), c.eu && euText(c.eu), c.patents && patentText(c.patents), c.website && `Website: ${c.website}`, "",
      `Found on ${location.origin}${location.pathname}?${new URLSearchParams({ q: c.name })}`,
    ].filter((l) => l !== null && l !== undefined && l !== false && l !== 0).join("\n") };
  }
  // A first mail to the company itself.
  const hello = (c) => ({ to: c.contactEmail, subject: `Hello from an investor, about ${c.name}`, body: `Hi ${c.name} team,\n\nI came across ${c.name}${c.parks.length ? ` at ${parkNames(c).join(" and ")}` : ""} and would like to learn more.\n\nDo you have 20 minutes in the next days?\n\nBest,\n` });
  function saveBtn(c) {
    const b = h("button", { type: "button", class: "btn btn-sm" });
    const draw = () => {
      const is = marks.has("parks", c.id);
      b.textContent = is ? "Saved" : "Save";
      b.setAttribute("aria-pressed", String(is));
      b.setAttribute("aria-label", `${is ? "Remove" : "Save"} ${c.name}`);
    };
    b.addEventListener("click", () => { marks.set("parks", c.id, !marks.has("parks", c.id)); draw(); if (on.saved) apply(true); });
    draw();
    return b;
  }
  // The analyst note opens under the company (docs/parknote.js).
  function noteBtn(c) {
    const b = h("button", { type: "button", class: "btn btn-sm", "aria-expanded": "false", "aria-label": `Analyst note on ${c.name}` }, "Note");
    b.addEventListener("click", () => {
      const row = b.closest("article"), old = row.querySelector(".pn");
      b.setAttribute("aria-expanded", String(!old));
      if (old) { old.remove(); return; }
      const turkey = landsOf(c).includes("Turkey");
      const n = note(c, { parks: parkNames(c), market: turkey ? market : {}, turkey, accelerator: c.companyId ? NAMES[c.companyId.split("-")[0]] : "" });
      const take = h("button", { type: "button", class: "btn btn-sm" }, "Copy the note");
      take.addEventListener("click", () => copy(take, n.text));
      const line = (label, ...x) => h("div", {}, h("dt", {}, label), h("dd", {}, ...x));
      row.append(h("div", { class: "pn" }, h("dl", {},
        n.what && line("Sells", n.what.replace(/^Sells (its own product|services.*)\.$/, (_, x) => `${x[0].toUpperCase()}${x.slice(1)}`)),
        n.why.length > 0 && line("Known", n.why.join(" · ")),
        n.field && line("Its field", `${n.field.text} `, ...n.field.latest.flatMap((r, i) => [i ? ", " : "Last: ", extLink(r.url, r.company), r.eur ? ` ${euros(r.eur)}` : ""])),
        n.ask.length > 0 && line("Ask", h("ul", {}, n.ask.map((q) => h("li", {}, q))))), take));
    });
    return b;
  }
  function card(c) {
    const site = opens(c) && c.website;
    const other = c.companyId && NAMES[c.companyId.split("-")[0]];
    return h("article", { class: "event proj park" }, pick.box(c, c.name),
      h("div", { class: "logo ph", "aria-hidden": "true" }, c.name.slice(0, 2).toLocaleUpperCase(/[çğıöşü]/i.test(c.name) ? "tr" : "en")),
      h("div", { class: "body" },
        h("div", { class: "name" }, (site && extLink(site, c.name)) || c.name, c.raised && extLink(c.raised.url, raisedText(c.raised), { class: "badge b-raised", title: `${c.raised.stage ? `${c.raised.stage}. ` : ""}The round on Tech.eu, under the same name` }), badge(c)),
        c.description ? h("div", { class: "desc", title: c.descriptionOriginal ? `In their words: ${c.descriptionOriginal}` : null }, c.description) : c.legalName !== c.name && h("div", { class: "said" }, c.legalName),
        h("div", { class: "meta" },
          site ? extLink(site, host(site), { class: "chip", title: c.websiteFrom ? "Not from the park: we found it, and the page names this company" : null }) : extLink(`https://www.google.com/search?${new URLSearchParams({ q: `"${c.name}" ${parkNames(c)[0] || ""}` })}`, "Look it up", { class: "chip", title: "The park gives no website. Opens a web search" }),
          extLink(c.linkedin, "LinkedIn", { class: "chip" }),
          extLink(c.twitter, "X", { class: "chip" }),
          c.contactEmail && emailButton(`Write to ${c.contactEmail}`, () => hello(c), "chip chip-mail", { title: "The general address on its own website" }),
          c.sector && h("span", { class: "chip chip-src" }, c.sector),
          c.eu && extLink(c.eu.latest.url, euText(c.eu), { class: "chip", title: `EU research money, on CORDIS. The latest: ${c.eu.latest.title}` }),
          c.patents && extLink(c.patents.latest.url, patentText(c.patents), { class: "chip", title: `At the European Patent Office. The latest${c.patents.latest.title ? `: ${c.patents.latest.title}` : ""}, ${month(c.patents.latest.date)}` }),
          c.foundAt && extLink(c.foundAt[0].url, "Where from", { class: "chip", title: foundText(c) }),
          c.source && extLink(c.source, "Source", { class: "chip", title: "The page this line is from" }),
          c.companyId && h("a", { class: "chip chip-uni", href: `startup.html?${new URLSearchParams({ id: c.companyId })}` }, `Also in ${other || "a portfolio"} →`),
          h("span", {}, [parkNames(c).join(" and "), !c.incubator && c.young ? "" : c.founded && `since ${c.founded}`, c.team && `${c.team.toLocaleString("en")} ${c.team === 1 ? "person" : "people"}`, c.leftAt && "no longer listed"].filter(Boolean).join(" · ")))),
      h("div", { class: "event-act" }, full(c) && noteBtn(c), saveBtn(c), emailButton("Email it", () => mail(c))));
  }

  function apply(keep) {
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const near = $("park").value;
    filtered = all.filter((c) => (!complete || full(c)) && !c.twin && (!land || landsOf(c).includes(land)) && inPark(c, near) && (!$("sector").value || c.sector === $("sector").value) &&
      Object.keys(TESTS).every((k) => !on[k] || TESTS[k](c)) && terms.every((t) => c.hay.includes(t))).sort(SORTS[$("sort").value] || SORTS[""]);
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    $("count").textContent = `${filtered.length.toLocaleString("en")} ${filtered.length === 1 ? "company" : "companies"}`;
    for (const k of Object.keys(on)) $(k).setAttribute("aria-pressed", String(on[k]));
    title();
    $("gaps").hidden = !complete && filtered.every((c) => !full(c));
    $("gaps").textContent = complete ? "Show every company again" : "Show only those with a description";
    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    const none = on.saved && !marks.count("parks");
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["screen"], slice.map(card)) : [h("div", { class: "loading" }, none ? "Nothing saved yet." : "No company matches.", h("small", {}, none ? "Press Save on a company to keep it here, on this device." : "Try fewer words or another park."))]));
    pager($("pager"), page, view === "map" ? 1 : pages, (p) => { page = p; apply(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
    writeUrl();
    if (view === "map") updateMap();
  }

  // ── Map: the same companies, park by park ──
  let view = "list", map = null, mapAt = "Turkey|";
  const AT = { campus: "Shown at its university", district: "Shown in the middle of its district", city: "Shown in the middle of its city" };
  function show(v) {
    view = v === "map" ? "map" : "list";
    for (const x of ["list", "map"]) $(`view-${x}`).setAttribute("aria-pressed", String(view === x));
    $("map-view").hidden = view !== "map";
    $("results").hidden = view === "map";
    if (view !== "map") return;
    map = map || window.StartupMap.mount($("map-view"), {
      noun: ["company", "companies"], places: ["park", "parks"], shapes: "vendor/turkey-region.json", top: 100, bounds: [[36, 26.2], [42, 44.6]],
      title: () => { const v = $("park").value; return v.startsWith("in-") ? `Technoparks in ${v.slice(3)}` : "Technoparks on the map"; },
      hint: "Open one to see who is there.",
      names: (l) => (l.length > 1 ? [`${l[0].city}${l.some((p) => p.city !== l[0].city) ? " and around" : ""}, ${l.length} parks`, l[0].city] : [l[0].place, l[0].city]),
      count: (l) => { const n = new Set(l.flatMap((p) => p.items)).size, k = l.filter((p) => !p.partial).length || l.length; return `${n.toLocaleString("en")} ${n === 1 ? "company" : "companies"} in ${k} ${k === 1 ? "park" : "parks"}`; },
      note: (p) => [p.partial && "Only a few of its companies are known", AT[p.at]].filter(Boolean).join(". "),
      row: (c) => ({ name: c.name, sub: [c.sector, c.description].filter(Boolean).join(" · "), href: opens(c) ? c.website : "" }),
      show: (p) => { $("park").value = p.key; show("list"); apply(); $("results").scrollIntoView({ block: "start" }); },
    });
    map.start().catch(() => {});
    updateMap();
  }
  function updateMap() {
    const v = $("park").value, points = new Map();
    for (const c of filtered) for (const id of c.parks) {
      const p = parks.get(id);
      if (!p || !Number.isFinite(p.lat) || (land && p.country !== land) || (v && (v.startsWith("in-") ? p.city !== v.slice(3) : id !== v))) continue;
      if (!points.has(id)) points.set(id, { key: id, place: p.name, short: p.name, city: p.city, lat: p.lat, lng: p.lng, at: p.at, partial: p.partial, zoom: p.at === "city" ? 11 : 13, items: [] });
      points.get(id).items.push(c);
    }
    map.update([...points.values()]);
    if (points.size && `${land}|${v}` !== mapAt) { mapAt = `${land}|${v}`; map.go(mapAt !== "Turkey|" && [...points.values()]); }
  }

  // A park, or "in-istanbul": every park of the city.
  const inPark = (c, v) => !v || (v.startsWith("in-") ? c.parks.some((p) => (parks.get(p) || {}).city === v.slice(3)) : c.parks.includes(v));

  // What the page is about, and which parks can be picked: those of the country.
  function title() {
    $("where").textContent = land ? `${SHORT[land] ? "US" : `${land}’s`}` : "the";
    $("noun").textContent = land && SHORT[land] ? "research parks." : "technoparks.";
    for (const b of $("lands").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.value === land));
    for (const g of $("park").querySelectorAll("optgroup")) g.hidden = g.disabled = Boolean(land && g.dataset.land !== land);
    const n = (f) => all.filter((c) => !c.twin && (!land || landsOf(c).includes(land)) && f(c)).length;
    $("stats").replaceChildren(...[[n(() => true), "companies"], [[...parks.values()].filter((p) => !p.partial && (!land || p.country === land)).length, "parks"], [n(TESTS.product), "with a product of their own"], [n(TESTS.young), "young ones"], [n(TESTS.raised), "raised since 2024"]].filter((x) => x[0]).map(([v, label]) => h("div", { class: "stat" }, h("b", {}, v.toLocaleString("en")), h("span", {}, label))));
  }
  const landOf = (v) => { const o = v && [...$("park").options].find((x) => x.value === v); return o ? o.parentNode.dataset.land : ""; };
  function choose(country) {
    land = country;
    if (land && landOf($("park").value) && landOf($("park").value) !== land) $("park").value = "";
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    const asked = p.get("country"), lands = [...$("lands").querySelectorAll("button")].map((b) => b.value);
    $("q").value = p.get("q") || "";
    for (const k of KEYS) $(k).value = ([...$(k).options].find((o) => p.get(k) && (o.value === p.get(k) || o.value.startsWith(`${p.get(k)} & `))) || { value: "" }).value;
    // A link to a park, a search or a filter means that one, wherever the visitor is.
    const own = !p.size ? start : "";
    choose(asked === "all" ? "" : lands.includes(asked) ? asked : landOf($("park").value) || own);
    complete = p.get("complete") === "1";
    for (const k of Object.keys(on)) on[k] = p.get(k) === "1";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
    show(p.get("view"));
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    if (land !== start) p.set("country", land || "all");
    for (const k of KEYS) if ($(k).value) p.set(k, $(k).value);
    for (const k of Object.keys(on)) if (on[k]) p.set(k, "1");
    if (complete) p.set("complete", "1");
    if (view === "map") p.set("view", "map");
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history.replaceState(null, "", url);
  }

  const pick = window.Export.list({
    page: "parks", noun: ["company", "companies"], file: () => "technoparks",
    list: () => filtered, all: () => all,
    fact: (c) => (c.raised && c.raised.date) || "", what: () => "raised",
    card: (c) => ({ name: c.name, about: c.description || c.descriptionOriginal, website: c.website, country: country(c), city: cities(c), sector: c.sector, since: c.founded, linkedin: c.linkedin, raised: c.raised && c.raised.date, amountEur: c.raised && c.raised.amountEur, from: parkNames(c), link: `${UI.SITE}parks.html?${new URLSearchParams({ q: c.name })}`, id: c.id }), shown: () => filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE),
    save: (items) => { marks.setMany("parks", items.map((c) => c.id), true); apply(true); return items.length; },
    columns: [
      ["Name", (c) => c.name, "Company"], ["Registered name", (c) => c.legalName, "Company"], ["Park", (c) => parkNames(c).join("; "), "Park"], ["City", cities, "Park"], ["Country", country, "Park"],
      ["Sector", (c) => c.sector, "Company"], ["Sells", (c) => ({ product: "own product", ...SELLS }[c.business] || ""), "Company"], ["Website", (c) => c.website, "Links"], ["Founded", (c) => c.founded, "Company"], ["Team", (c) => c.team, "Company"],
      ["In the incubator", (c) => (c.incubator ? "yes" : ""), "Park"], ["Last raised", (c) => c.raised && c.raised.date, "Money"], ["Amount (EUR)", (c) => c.raised && c.raised.amountEur, "Money"],
      ["Rounds since 2024", (c) => c.raised && c.raised.rounds, "Money"], ["EU projects", (c) => c.eu && c.eu.projects, "Money"], ["EU money (EUR)", (c) => c.eu && c.eu.amountEur, "Money"], ["Latest EU project", (c) => c.eu && c.eu.latest.url, "Money"], ["European patent applications", (c) => c.patents && c.patents.applications, "Company"], ["Patents granted", (c) => c.patents && c.patents.granted, "Company"], ["Latest patent", (c) => c.patents && c.patents.latest.title, "Company"], ["LinkedIn", (c) => c.linkedin, "Links"], ["X", (c) => c.twitter, "Links"], ["Description", (c) => c.description, "Company"], ["In their words", (c) => c.descriptionOriginal, "Company"], ["Source of the description", (c) => c.source, "Links"], ["Analyst note", (c) => (full(c) ? note(c, { parks: parkNames(c), market: landsOf(c).includes("Turkey") ? market : {}, turkey: landsOf(c).includes("Turkey") }).text : ""), "Company"],
      ["Accelerator", (c) => c.companyId && (NAMES[c.companyId.split("-")[0]] || ""), "Park"], ["ID", (c) => c.id, "Company"],
    ],
    presets: [["short", "Short list", ["Name", "Description", "Sector", "Website", "City", "Founded", "LinkedIn"]], ["money", "Money", ["Name", "Website", "Sector", "Founded", "Team", "Last raised", "Amount (EUR)", "Rounds since 2024", "EU projects", "EU money (EUR)"]]],
    line: (c) => [c.name, [c.description || c.sector, c.website].filter(Boolean).join(" ")].filter(Boolean).join(": "),
    links: [["Only the websites", (c) => [c.website]], ["Only the LinkedIn pages", (c) => [c.linkedin]]],
  });
  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  for (const id of KEYS) $(id).addEventListener("change", () => apply());
  for (const k of Object.keys(on)) $(k).addEventListener("click", () => { on[k] = !on[k]; apply(); });

  for (const x of ["list", "map"]) $(`view-${x}`).addEventListener("click", () => { show(x); apply(true); });
  $("gaps").addEventListener("click", () => { complete = !complete; apply(); });
  $("lands").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { choose(b.value); apply(); } });

  load("technoparks.json").then((data) => {
    parks = new Map(data.parks.map((p) => [p.id, p]));
    market = data.market || {};
    all = data.companies.filter((c) => !c.mergedInto).map((c) => ({ ...c, hay: fold([c.name, c.legalName, c.sector, c.description, c.descriptionOriginal, host(c.website), ...c.parks.flatMap((p) => { const x = parks.get(p); return x ? [x.name, x.city, x.region, x.country] : []; })].join("\n")) }));
    // One business registered as two firms (same site, same words) stands here once.
    const once = new Map();
    for (const c of all) { const k = c.description && c.website && `${host(c.website)}|${c.description}`; if (k && once.has(k)) c.twin = once.get(k); else if (k) once.set(k, c.id); }
    const n = (f) => all.filter((c) => !c.twin && f(c)).length;
    const sectors = [...new Set(all.map((c) => c.sector).filter(Boolean))].map((s) => [s, n((c) => c.sector === s)]).sort((a, b) => b[1] - a[1]);
    // By city, the biggest first; a city with more parks can be picked as a whole.
    const cities = [...new Set(data.parks.map((p) => `${p.country}|${p.city}`))].map((k) => { const [country, city] = k.split("|"), list = data.parks.filter((p) => p.city === city && p.country === country); return { country, city, list, n: n((c) => c.parks.some((p) => list.some((x) => x.id === p))) }; }).sort((a, b) => b.n - a.n);
    $("park").append(...cities.map((x) => h("optgroup", { label: x.city, "data-land": x.country },
      x.list.length > 1 && h("option", { value: `in-${x.city}` }, `All of ${x.city} (${x.n.toLocaleString("en")})`),
      x.list.map((p) => h("option", { value: p.id }, `${p.name} (${n((c) => c.parks.includes(p.id)).toLocaleString("en")}${p.partial ? ", a few known" : ""})`)))));
    $("sector").append(...sectors.map(([s, k]) => h("option", { value: s }, `${s} (${k})`)));
    const lands = [...new Set(data.parks.map((p) => p.country))].map((x) => [x, n((c) => landsOf(c).includes(x))]).sort((a, b) => (b[0] === here) - (a[0] === here) || b[1] - a[1]);
    start = lands.some(([x]) => x === here) ? here : "";
    $("lands").replaceChildren(...[...lands, ["", n(() => true)]].map(([x, k]) => h("button", { type: "button", class: "toggle", value: x, "aria-pressed": "false" }, `${x || "All"} `, h("small", {}, k.toLocaleString("en")))));
    $("park-links").replaceChildren(...data.parks.flatMap((p, i) => [i ? ", " : "", extLink(p.url, p.name) || p.name]));
    readUrl();
    apply(true);
  }).catch((err) => { $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the technoparks.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))); });
})();
