"use strict";
// Hackathons, competitions and funding calls: data/events.json.

(() => {
  const { $, h, extLink, getJson, euros, iso, fmt, today, daysFromToday, download, fold, pager, DAY } = window.UI;
  const PER_PAGE = 30;
  const TYPES = { hackathon: "Hackathon", competition: "Competition", "funding-call": "Funding call", accelerator: "Accelerator" };
  const MODES = { online: "Online", "in-person": "In person", hybrid: "Hybrid" };
  let events = [];
  let filtered = [];
  let type = "";
  let past = false;
  let page = 0;

  const last = (e) => e.deadline || e.end || e.start;
  const running = (e) => !e.deadline && e.start < iso(today()) && last(e) >= iso(today());

  function apply(keep) {
    const now = iso(today());
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const place = $("place").value;
    filtered = events.filter((e) => {
      const hay = fold([e.name, e.summary, e.city, e.country, e.audience, e.source].join("\n"));
      return (last(e) >= now) !== past && (!type || e.type === type) && terms.every((t) => hay.includes(t)) &&
        (!place || (place === "online" ? e.mode === "online" : e.country === place));
    });
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    $("count").textContent = `${filtered.length.toLocaleString()} ${past ? "past" : "upcoming"}`;
    document.querySelectorAll("[data-type]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === type)));
    $("past").setAttribute("aria-pressed", String(past));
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
    const cal = h("button", { type: "button", class: "btn btn-sm" }, "Add to calendar");
    cal.addEventListener("click", () => download(`${fold(e.name).replace(/[^a-z0-9]+/g, "-").slice(0, 60).replace(/^-|-$/g, "") || "event"}.ics`, "text/calendar;charset=utf-8", ics(e)));
    return h("article", { class: "event" },
      h("div", { class: `event-date${!past && n >= 0 && n <= 14 ? " soon" : ""}`, "aria-hidden": "true" }, h("b", {}, String(Number(d.slice(8)))), h("span", {}, fmt(d, { day: undefined, year: undefined })), h("i", {}, d.slice(0, 4))),
      h("div", { class: "body" },
        h("div", { class: "name" }, extLink(e.url, e.name) || e.name, h("span", { class: `badge ${n <= 14 && !past ? "b-uni" : "b-delisted"}` }, countdown(e))),
        e.summary && h("div", { class: "desc" }, e.summary),
        h("div", { class: "meta" },
          h("span", { class: "chip chip-src" }, TYPES[e.type] || e.type),
          h("span", {}, dates),
          e.budgetEur && h("span", { class: "chip", title: "Total budget of the call, as published" }, `${euros(e.budgetEur)} total budget`),
          e.type !== "funding-call" && h("span", { class: "chip" }, [e.city, e.country].filter(Boolean).join(", ") || MODES[e.mode] || ""),
          e.audience && h("span", { class: "chip" }, e.audience),
          extLink(e.sourceUrl, e.source, { class: "via" }))),
      !past && h("div", { class: "event-act" }, cal));
  }

  // One all-day entry (RFC 5545): the deadline, or the days of the event.
  function ics(e) {
    const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
    const compact = (d) => d.replace(/-/g, "");
    const from = e.deadline || e.start;
    const to = iso(Date.parse(`${e.deadline || e.end || e.start}T00:00:00Z`) + DAY);
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Startup Portfolios//Events//EN", "BEGIN:VEVENT",
      `UID:${e.id}@startup-portfolios`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
      `DTSTART;VALUE=DATE:${compact(from)}`, `DTEND;VALUE=DATE:${compact(to)}`,
      `SUMMARY:${esc(e.deadline ? `Deadline: ${e.name}` : e.name)}`, `DESCRIPTION:${esc(`${e.summary ? `${e.summary}\n` : ""}${e.url}`)}`,
      e.city || e.country ? `LOCATION:${esc([e.city, e.country].filter(Boolean).join(", "))}` : "", `URL:${e.url}`, "END:VEVENT", "END:VCALENDAR"].filter(Boolean);
    // Lines longer than 75 bytes are folded.
    const enc = new TextEncoder();
    return lines.map((l) => {
      let out = "", size = 0;
      for (const ch of l) {
        const n = enc.encode(ch).length;
        if (size + n > 73) { out += "\r\n "; size = 1; }
        out += ch; size += n;
      }
      return out;
    }).join("\r\n") + "\r\n";
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    type = p.get("type") in TYPES ? p.get("type") : "";
    past = p.get("past") === "1";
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
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history.replaceState(null, "", url);
  }

  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  $("place").addEventListener("change", () => apply());
  $("types").addEventListener("click", (ev) => { const b = ev.target.closest("[data-type]"); if (b) { type = b.dataset.type; apply(); } });
  $("past").addEventListener("click", () => { past = !past; apply(); });

  getJson("events.json").then((data) => {
    events = data.filter((e) => e && e.name && last(e));
    const now = iso(today());
    const open = events.filter((e) => last(e) >= now);
    const stat = (v, label) => h("div", { class: "stat" }, h("b", {}, v), h("span", {}, label));
    const n = (k) => open.filter((e) => e.type === k).length;
    $("stats").replaceChildren(
      stat(String(n("hackathon")), "hackathons"),
      stat(String(open.length - n("hackathon")), "calls and competitions"),
      stat(euros(open.reduce((a, e) => a + (e.budgetEur || 0), 0)) || "–", "in open calls"),
      stat(String(open.filter((e) => daysFromToday(e.deadline || e.start) <= 14).length), "in the next 14 days"),
    );
    $("types").append(...["", ...Object.keys(TYPES).filter((k) => events.some((e) => e.type === k))].map((k) =>
      h("button", { type: "button", class: "seg", "data-type": k, "aria-pressed": "false" }, k ? `${TYPES[k]}s` : "All")));
    const countries = [...new Set(events.map((e) => e.country).filter(Boolean))].sort();
    $("place").append(h("option", { value: "online" }, "Online"), ...countries.map((c) => h("option", { value: c }, c)));
    readUrl();
    apply(true);
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the events.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
