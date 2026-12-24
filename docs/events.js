"use strict";
// Demo days, startup events, deadlines, calls and hackathons: data/events.json.

(() => {
  const { $, h, extLink, getJson, euros, iso, fmt, today, daysFromToday, menu, fold, pager, DAY } = window.UI;
  const PER_PAGE = 30;
  const TYPES = {
    "demo-day": ["Demo day", "Demo days"], summit: ["Startup event", "Startup events"], accelerator: ["Accelerator", "Accelerators"], competition: ["Competition", "Competitions"],
    "funding-call": ["Funding call", "Funding calls"], hackathon: ["Hackathon", "Hackathons"], conference: ["Tech conference", "Tech conferences"],
  };
  const MODES = { online: "Online", "in-person": "In person", hybrid: "Hybrid" };
  let events = [];
  let filtered = [];
  let type = "";
  let past = false;
  let all = false; // with what is there, but not in an investor's way
  let near = null;
  let page = 0;

  // Hackathons for school pupils and conferences for developers; GITEX is where startups exhibit.
  const forSchool = (e) => /high school/i.test(e.audience || "");
  const forDevelopers = (e) => e.type === "conference" && !/\bGITEX\b/.test(e.name);
  const aside = (e) => forSchool(e) || forDevelopers(e);
  const regions = window.ThesisMatch.REGIONS;
  const last = (e) => e.deadline || e.end || e.start;
  const running = (e) => !e.deadline && e.start < iso(today()) && last(e) >= iso(today());

  function apply(keep) {
    const now = iso(today());
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const place = $("place").value;
    const at = Object.hasOwn(regions, place) && new Set(regions[place]);
    filtered = events.filter((e) => {
      const hay = fold([e.name, e.summary, e.city, e.country, e.audience, e.source].join("\n"));
      return (last(e) >= now) !== past && (all || type || terms.length || !aside(e)) && (!type || e.type === type) && terms.every((t) => hay.includes(t)) &&
        (!place || (place === "online" ? e.mode === "online" : at ? at.has(e.country) : e.country === place));
    });
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    $("count").textContent = `${filtered.length.toLocaleString("en")} ${past ? "past" : "upcoming"}`;
    document.querySelectorAll("[data-type]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === type)));
    $("past").setAttribute("aria-pressed", String(past));
    const rest = events.filter((e) => aside(e) && last(e) >= iso(today()));
    const pupils = rest.filter(forSchool).length;
    $("rest").hidden = !rest.length || past || !!type || terms.length > 0;
    $("rest").textContent = all ? "Hide the developer conferences and school hackathons"
      : `Show ${[rest.length - pupils && `${rest.length - pupils} developer conferences`, pupils && `${pupils} hackathons for high school students`].filter(Boolean).join(" and ")} too`;
    if (near) near.sync();
    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["event", "screen"], slice.map(card)) : [h("div", { class: "loading" }, past ? "No past events here yet." : "Nothing upcoming matches.", h("small", {}, "Know one? Add it with the button above."))]));
    pager($("pager"), page, pages, (p) => { page = p; apply(true); $("results").scrollIntoView({ block: "start" }); });
    writeUrl();
  }

  function countdown(e) {
    const n = daysFromToday(e.deadline || e.start);
    if (past) return "ended";
    if (running(e)) return "on now";
    if (n === 0) return e.deadline ? "closes today" : "starts today";
    if (n === 1) return e.deadline ? "closes tomorrow" : "starts tomorrow";
    return `in ${n} days`;
  }

  function card(e) {
    const d = e.deadline || e.start;
    const n = daysFromToday(d);
    const dates = e.deadline
      ? `Apply by ${fmt(e.deadline)}`
      : e.end && e.end !== e.start ? `${fmt(e.start, { year: undefined })} – ${fmt(e.end)}` : fmt(e.start);
    const cal = h("button", { type: "button", class: "btn btn-sm", "aria-haspopup": "menu" }, "Add to calendar");
    cal.addEventListener("click", () => menu(cal, EventCalendar.add(e)));
    return h("article", { class: "event" },
      h("div", { class: `event-date${!past && n >= 0 && n <= 14 ? " soon" : ""}`, "aria-hidden": "true" }, h("b", {}, String(Number(d.slice(8)))), h("span", {}, fmt(d, { day: undefined, year: undefined })), h("i", {}, d.slice(0, 4))),
      h("div", { class: "body" },
        h("div", { class: "name" }, extLink(e.url, e.name) || e.name, h("span", { class: `badge ${n <= 14 && !past ? "b-uni" : "b-delisted"}` }, countdown(e))),
        e.summary && h("div", { class: "desc" }, e.summary),
        h("div", { class: "meta" },
          h("span", { class: "chip chip-src" }, (TYPES[e.type] || [e.type])[0]),
          h("span", {}, dates),
          e.budgetEur && h("span", { class: "chip", title: "Total budget of the call, as published" }, `${euros(e.budgetEur)} total budget`),
          e.type !== "funding-call" && h("span", { class: "chip" }, [e.city, e.country].filter(Boolean).join(", ") || MODES[e.mode] || ""),
          e.audience && h("span", { class: "chip" }, e.audience),
          extLink(e.sourceUrl, e.source, { class: "via" }))),
      !past && h("div", { class: "event-act" }, cal));
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    type = Object.hasOwn(TYPES, p.get("type") || "") ? p.get("type") : "";
    past = p.get("past") === "1";
    all = p.get("all") === "1" || p.get("school") === "1";
    const v = p.get("place") || "";
    $("place").value = [...$("place").options].some((o) => o.value === v) ? v : "";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    if (type) p.set("type", type);
    if ($("place").value) p.set("place", $("place").value);
    if (past) p.set("past", "1");
    if (all) p.set("all", "1");
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history.replaceState(null, "", url);
  }

  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  $("place").addEventListener("change", () => apply());
  $("types").addEventListener("click", (ev) => { const b = ev.target.closest("[data-type]"); if (b) { type = b.dataset.type; apply(); } });
  $("past").addEventListener("click", () => { past = !past; apply(); });
  $("rest").addEventListener("click", () => { all = !all; apply(true); });
  $("subscribe").addEventListener("click", () => menu($("subscribe"), EventCalendar.subscribe()));

  getJson("events.json").then((data) => {
    events = data.filter((e) => e && e.name && last(e));
    const now = iso(today());
    const open = events.filter((e) => last(e) >= now);
    const stat = (v, label) => h("div", { class: "stat" }, h("b", {}, v), h("span", {}, label));
    const n = (...k) => open.filter((e) => k.includes(e.type)).length;
    $("stats").replaceChildren(
      stat(String(n("demo-day")), "demo days"),
      stat(String(n("summit")), "startup events"),
      stat(String(n("accelerator", "competition", "funding-call")), "deadlines"),
      stat(euros(open.reduce((a, e) => a + (e.budgetEur || 0), 0)) || "–", "in open calls"),
      stat(String(open.filter((e) => !aside(e) && daysFromToday(e.deadline || e.start) <= 14).length), "in the next 14 days"),
    );
    $("types").append(...["", ...Object.keys(TYPES).filter((k) => open.some((e) => e.type === k))].map((k) =>
      h("button", { type: "button", class: "seg", "data-type": k, "aria-pressed": "false" }, k ? TYPES[k][1] : "All")));
    const countries = [...new Set(events.map((e) => e.country).filter(Boolean))].sort();
    const some = window.Regions.PICKS.filter((r) => open.some((e) => regions[r].includes(e.country)));
    $("place").append(h("option", { value: "online" }, "Online"), h("optgroup", { label: "Regions" }, some.map((r) => h("option", { value: r }, r))), h("optgroup", { label: "Countries" }, countries.map((c) => h("option", { value: c }, c))));
    near = window.UI.nearButton($("place"), (c) => open.filter((e) => e.country === c).length);
    $("past").before(near);
    readUrl();
    apply(true);
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the events.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
