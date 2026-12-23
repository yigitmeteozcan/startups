"use strict";
// Companies in technoparks, by country (data/technoparks.json), as the parks list
// them. A list of its own: a park rents offices, it does not pick startups, so
// nothing here is counted or shown among the startups.

(() => {
  const { $, h, extLink, load, fold, pager, marks, emailButton, euros, here } = window.UI;
  const PER_PAGE = 30;
  const NAMES = window.ThesisMatch.ACCELERATOR_NAMES;
  const TESTS = {
    young: (c) => c.young,
    raised: (c) => Boolean(c.raised),
    site: (c) => Boolean(c.website) && !["parked", "down"].includes(c.websiteStatus),
    known: (c) => Boolean(c.companyId),
    saved: (c) => marks.has("parks", c.id),
  };
  const on = Object.fromEntries(Object.keys(TESTS).map((k) => [k, false]));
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
  const worth = (c) => (c.kind ? -60 : 0) + (c.corporate ? -20 : 0) + (c.young ? 20 : 0) + (c.raised ? (c.raised.date > YEAR_AGO ? 24 : 12) : 0) + (c.companyId ? 6 : 0) + (c.team >= 5 ? 3 : 0) + (c.founded >= 2023 ? 2 : 0) + (c.description ? 13 : 0) + (TESTS.site(c) ? 2 : 0) + (c.sector ? 1 : 0);
  const SORTS = { "": (a, b) => worth(b) - worth(a) || az(a, b), name: az, founded: (a, b) => (b.founded || 0) - (a.founded || 0) || az(a, b), team: (a, b) => (b.team || 0) - (a.team || 0) || az(a, b), raised: (a, b) => (b.raised ? b.raised.date : "").localeCompare(a.raised ? a.raised.date : "") || az(a, b) };

  const month = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" });
  const raisedText = (r) => `${r.amountEur ? `Raised ${euros(r.amountEur)}` : "Raised"}, ${month(r.date)}`;
  function badge(c) {
    if (c.incubator) return h("span", { class: "badge b-uni", title: "The park lists it in its incubator" }, "in the incubator");
    if (c.corporate) return h("span", { class: "badge", title: "The park lists it as an innovation site of a large company" }, "corporate lab");
    if (c.startup && !c.founded) return h("span", { class: "badge b-uni", title: "The park lists it as a startup" }, "startup");
    if (c.kind) return h("span", { class: "badge", title: "In the park's list, but not a company" }, c.kind === "service" ? "Service in the park" : "Institution");
    return c.young && h("span", { class: "badge b-uni" }, `founded ${c.founded}`);
  }
  function mail(c) {
    return { subject: `Technopark company: ${c.name}`, body: [
      c.description || "", c.description ? "" : null, c.legalName !== c.name ? c.legalName : null, `At ${parkNames(c).join(" and ")}, ${cities(c)}`,
      c.sector && `Sector: ${c.sector}`, c.founded && `Founded: ${c.founded}`, c.team && `Team: ${c.team} people`, c.raised && raisedText(c.raised), c.website && `Website: ${c.website}`, "",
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
  function card(c) {
    const site = TESTS.site(c) && c.website;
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
          c.companyId && h("a", { class: "chip chip-uni", href: `startup.html?${new URLSearchParams({ id: c.companyId })}` }, `Also in ${other || "a portfolio"} →`),
          h("span", {}, [parkNames(c).join(" and "), !c.incubator && c.young ? "" : c.founded && `since ${c.founded}`, c.team && `${c.team.toLocaleString("en")} ${c.team === 1 ? "person" : "people"}`, c.leftAt && "no longer listed"].filter(Boolean).join(" · ")))),
      h("div", { class: "event-act" }, saveBtn(c), emailButton("Email it", () => mail(c))));
  }

  function apply(keep) {
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    filtered = all.filter((c) => (!land || landsOf(c).includes(land)) && (!$("park").value || c.parks.includes($("park").value)) && (!$("sector").value || c.sector === $("sector").value) &&
      Object.keys(TESTS).every((k) => !on[k] || TESTS[k](c)) && terms.every((t) => c.hay.includes(t))).sort(SORTS[$("sort").value] || SORTS[""]);
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    $("count").textContent = `${filtered.length.toLocaleString("en")} ${filtered.length === 1 ? "company" : "companies"}`;
    for (const k of Object.keys(on)) $(k).setAttribute("aria-pressed", String(on[k]));
    title();
    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    const none = on.saved && !marks.count("parks");
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["screen"], slice.map(card)) : [h("div", { class: "loading" }, none ? "Nothing saved yet." : "No company matches.", h("small", {}, none ? "Press Save on a company to keep it here, on this device." : "Try fewer words or another park."))]));
    pager($("pager"), page, pages, (p) => { page = p; apply(true); $("results").scrollIntoView({ block: "start" }); });
    pick.sync();
    writeUrl();
  }

  // What the page is about, and which parks can be picked: those of the country.
  function title() {
    $("where").textContent = land ? `${SHORT[land] ? "US" : `${land}’s`}` : "the";
    $("noun").textContent = land && SHORT[land] ? "research parks." : "technoparks.";
    for (const b of $("lands").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.value === land));
    for (const o of $("park").options) o.hidden = o.disabled = Boolean(o.value && land && (parks.get(o.value) || {}).country !== land);
    const n = (f) => all.filter((c) => (!land || landsOf(c).includes(land)) && f(c)).length;
    $("stats").replaceChildren(...[[n(() => true), "companies"], [[...parks.values()].filter((p) => !land || p.country === land).length, "parks"], [n(TESTS.young), "young ones"], [n(TESTS.raised), "raised since 2024"]].filter((x) => x[0]).map(([v, label]) => h("div", { class: "stat" }, h("b", {}, v.toLocaleString("en")), h("span", {}, label))));
  }
  function choose(country) {
    land = country;
    if (land && $("park").value && (parks.get($("park").value) || {}).country !== land) $("park").value = "";
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    const asked = p.get("country"), lands = [...$("lands").querySelectorAll("button")].map((b) => b.value);
    $("q").value = p.get("q") || "";
    for (const k of KEYS) $(k).value = ([...$(k).options].find((o) => p.get(k) && (o.value === p.get(k) || o.value.startsWith(`${p.get(k)} & `))) || { value: "" }).value;
    // A link to a park, a search or a filter means that one, wherever the visitor is.
    const own = !p.size ? start : "";
    choose(asked === "all" ? "" : lands.includes(asked) ? asked : $("park").value ? parks.get($("park").value).country : own);
    for (const k of Object.keys(on)) on[k] = p.get(k) === "1";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    if (land !== start) p.set("country", land || "all");
    for (const k of KEYS) if ($(k).value) p.set(k, $(k).value);
    for (const k of Object.keys(on)) if (on[k]) p.set(k, "1");
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history.replaceState(null, "", url);
  }

  const pick = window.Export.list({
    page: "parks", noun: ["company", "companies"], file: () => "technoparks",
    list: () => filtered, all: () => all,
    card: (c) => ({ name: c.name, about: c.description || c.descriptionOriginal, website: c.website, country: country(c), city: cities(c), sector: c.sector, since: c.founded, linkedin: c.linkedin, raised: c.raised && c.raised.date, amountEur: c.raised && c.raised.amountEur, from: parkNames(c), link: `${UI.SITE}parks.html?${new URLSearchParams({ q: c.name })}`, id: c.id }), shown: () => filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE),
    save: (items) => { marks.setMany("parks", items.map((c) => c.id), true); apply(true); return items.length; },
    columns: [
      ["Name", (c) => c.name, "Company"], ["Registered name", (c) => c.legalName, "Company"], ["Park", (c) => parkNames(c).join("; "), "Park"], ["City", cities, "Park"], ["Country", country, "Park"],
      ["Sector", (c) => c.sector, "Company"], ["Website", (c) => c.website, "Links"], ["Founded", (c) => c.founded, "Company"], ["Team", (c) => c.team, "Company"],
      ["In the incubator", (c) => (c.incubator ? "yes" : ""), "Park"], ["Last raised", (c) => c.raised && c.raised.date, "Money"], ["Amount (EUR)", (c) => c.raised && c.raised.amountEur, "Money"],
      ["Rounds since 2024", (c) => c.raised && c.raised.rounds, "Money"], ["LinkedIn", (c) => c.linkedin, "Links"], ["X", (c) => c.twitter, "Links"], ["Description", (c) => c.description, "Company"], ["In their words", (c) => c.descriptionOriginal, "Company"],
      ["Accelerator", (c) => c.companyId && (NAMES[c.companyId.split("-")[0]] || ""), "Park"], ["ID", (c) => c.id, "Company"],
    ],
    presets: [["short", "Short list", ["Name", "Description", "Sector", "Website", "City", "Founded", "LinkedIn"]], ["money", "Money", ["Name", "Website", "Sector", "Founded", "Team", "Last raised", "Amount (EUR)", "Rounds since 2024"]]],
    line: (c) => [c.name, [c.description || c.sector, c.website].filter(Boolean).join(" ")].filter(Boolean).join(": "),
    links: [["Only the websites", (c) => [c.website]], ["Only the LinkedIn pages", (c) => [c.linkedin]]],
  });
  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  for (const id of KEYS) $(id).addEventListener("change", () => apply());
  for (const k of Object.keys(on)) $(k).addEventListener("click", () => { on[k] = !on[k]; apply(); });

  $("lands").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { choose(b.value); apply(); } });

  load("technoparks.json").then((data) => {
    parks = new Map(data.parks.map((p) => [p.id, p]));
    all = data.companies.filter((c) => !c.mergedInto).map((c) => ({ ...c, hay: fold([c.name, c.legalName, c.sector, c.description, c.descriptionOriginal, host(c.website), ...c.parks.flatMap((p) => { const x = parks.get(p); return x ? [x.name, x.city, x.region, x.country] : []; })].join("\n")) }));
    const n = (f) => all.filter(f).length;
    const sectors = [...new Set(all.map((c) => c.sector).filter(Boolean))].map((s) => [s, n((c) => c.sector === s)]).sort((a, b) => b[1] - a[1]);
    $("park").append(...data.parks.map((p) => h("option", { value: p.id }, `${p.name} (${n((c) => c.parks.includes(p.id)).toLocaleString("en")})`)));
    $("sector").append(...sectors.map(([s, k]) => h("option", { value: s }, `${s} (${k})`)));
    const lands = [...new Set(data.parks.map((p) => p.country))].map((x) => [x, n((c) => landsOf(c).includes(x))]).sort((a, b) => (b[0] === here) - (a[0] === here) || b[1] - a[1]);
    start = lands.some(([x]) => x === here) ? here : "";
    $("lands").replaceChildren(...[...lands, ["", all.length]].map(([x, k]) => h("button", { type: "button", class: "toggle", value: x, "aria-pressed": "false" }, `${x || "All"} `, h("small", {}, k.toLocaleString("en")))));
    readUrl();
    apply(true);
  }).catch((err) => { $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the technoparks.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))); });
})();
