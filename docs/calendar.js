"use strict";
// One event for somebody's calendar: a link that opens a filled-in draft in
// Google Calendar or Outlook, and the file Apple Calendar opens. The files in
// docs/calendar/ are made with the same code by src/calendar.js.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EventCalendar = factory();
})(typeof self !== "undefined" ? self : this, () => {
  const SITE = "https://yigitmeteozcan.github.io/startups/";
  const DAY = 86400000;
  const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const next = (day) => iso(Date.parse(`${day}T00:00:00Z`) + DAY);
  const compact = (day) => day.replace(/-/g, "");

  // Whole days: the deadline, or the days of the event. `to` is the day after.
  function entry(e) {
    return {
      title: e.deadline ? `Deadline: ${e.name}` : e.name,
      from: e.deadline || e.start,
      to: next(e.deadline || e.end || e.start),
      text: `${e.summary ? `${e.summary}\n\n` : ""}${e.url || ""}`.trim(),
      place: [e.city, e.country].filter(Boolean).join(", "),
    };
  }
  const file = (e) => `calendar/${String(e.id).toLowerCase().replace(/[^a-z0-9-]+/g, "-")}.ics`;

  function google(e) {
    const x = entry(e);
    const p = { action: "TEMPLATE", text: x.title, dates: `${compact(x.from)}/${compact(x.to)}`, details: x.text };
    if (x.place) p.location = x.place;
    return `https://calendar.google.com/calendar/render?${new URLSearchParams(p)}`;
  }
  function outlook(e, host = "outlook.live.com") {
    const x = entry(e);
    // Outlook shows a "+" where URLSearchParams writes a space.
    const p = { path: "/calendar/action/compose", rru: "addevent", subject: x.title, startdt: x.from, enddt: x.to, allday: "true", body: x.text, location: x.place };
    return `https://${host}/calendar/0/deeplink/compose?${Object.entries(p).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&")}`;
  }

  // RFC 5545: escaped text, and lines of at most 75 bytes.
  const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
  function fold(line) {
    const enc = new TextEncoder();
    let out = "", size = 0;
    for (const ch of line) {
      const n = enc.encode(ch).length;
      if (size + n > 73) { out += "\r\n "; size = 1; }
      out += ch;
      size += n;
    }
    return out;
  }
  function ics(events, { name = "", stamp = new Date() } = {}) {
    const now = stamp.toISOString().replace(/[-:]|\.\d+/g, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Startup Portfolios//Events//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    if (name) lines.push(`X-WR-CALNAME:${esc(name)}`, "REFRESH-INTERVAL;VALUE=DURATION:P1D", "X-PUBLISHED-TTL:P1D");
    for (const e of events) {
      const x = entry(e);
      lines.push("BEGIN:VEVENT", `UID:${e.id}@startup-portfolios`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${compact(x.from)}`, `DTEND;VALUE=DATE:${compact(x.to)}`,
        `SUMMARY:${esc(x.title)}`, `DESCRIPTION:${esc(x.text)}`);
      if (x.place) lines.push(`LOCATION:${esc(x.place)}`);
      if (e.url) lines.push(`URL:${e.url}`);
      lines.push("TRANSP:TRANSPARENT", "END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    return `${lines.map(fold).join("\r\n")}\r\n`;
  }

  // The rows of the menu under "Add to calendar".
  const add = (e) => [
    { label: "Google Calendar", note: "Opens a draft to save", href: google(e) },
    { label: "Apple Calendar", note: "Opens on iPhone, iPad and Mac", href: file(e), here: true },
    { label: "Outlook", note: "Opens a draft to save", href: outlook(e) },
    { label: "Outlook for work", note: "Microsoft 365", href: outlook(e, "outlook.office.com") },
  ];
  // All of them in one calendar that keeps itself up to date.
  const ALL = "calendar/all.ics";
  const feed = `webcal://${SITE.replace("https://", "")}${ALL}`;
  const subscribe = () => [
    { label: "Google Calendar", note: "Adds a calendar that updates itself", href: `https://calendar.google.com/calendar/render?${new URLSearchParams({ cid: feed })}` },
    { label: "Apple Calendar", note: "Adds a calendar that updates itself", href: feed, here: true },
    { label: "Outlook", note: "Adds a calendar that updates itself", href: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(`${SITE}${ALL}`)}&name=${encodeURIComponent("Startup deadlines")}` },
  ];

  return { entry, file, google, outlook, ics, add, subscribe, ALL };
});
