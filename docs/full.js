"use strict";
// This site is Paperfinch Lite: free, open, public data only. "See the full one"
// puts it next to Paperfinch itself and offers a call. Any element with
// data-full opens the box; without this script its link goes to the calendar.

window.Full = (() => {
  const { h } = window.UI;
  const from = (url, medium, campaign) => `${url}?${new URLSearchParams({ utm_source: "startup-portfolios", utm_medium: medium, ...(campaign ? { utm_campaign: campaign } : {}) })}`;
  const call = (medium, campaign) => from("https://cal.com/paperfinch/demo", medium, campaign);
  const demo = () => "demo.html"; // the live demo, on this site

  const ROWS = [
    ["Finding startups", "37,000+ on a list", "The same list for every fund", "Founders on no list yet", "Its scout joins the dots: code, launch posts, registers, job changes"],
    ["How it picks", "Filters", "You choose country, industry and year", "Finch 1.5, its own model", "Every signal weighed together, then many simulations for each founder"],
    ["The data", "Public pages", "Portfolios, rounds, grants, launches", "Millions of data points", "Academic, financial and company data, weighed together"],
    ["Analyst note", "From public facts", "Good for a first look", "From the pitch in your inbox", "Forward it, and the note comes back by your fund’s own rules"],
    ["Founder check", "Links to click", "LinkedIn, X, GitHub", "One click on a name", "Who it is, then the due diligence checks"],
    ["Pipeline", "You add them", "Sheets, Notion, Airtable, monday", "Reply “push”", "The startup is in your pipeline, with its note"],
    ["Your week", "You read, you type", "Free, for as long as you like", "Like three more associates", "The reading, the checking and the notes are done"],
  ];

  let box = null;
  function build() {
    const cell = ([big, small]) => h("td", {}, h("b", { class: "lite-n" }, big), small);
    const x = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
    const stay = h("button", { type: "button", class: "btn btn-link" }, "Stay with Lite, it’s free");
    box = h("dialog", { class: "pipe lite full", "aria-labelledby": "full-title" }, x,
      h("h2", { id: "full-title" }, "Lite shows you startups. The full one works for you."),
      h("p", { class: "pipe-sub" }, "Everything on this site stays free and open. This is what Paperfinch adds for a fund."),
      h("div", { class: "lite-scroll" }, h("table", {},
        h("thead", {}, h("tr", {}, h("td", {}), h("th", { scope: "col" }, "Lite, this site"), h("th", { scope: "col" }, "Paperfinch"))),
        h("tbody", {}, ROWS.map(([name, a, b, c, d]) => h("tr", {}, h("th", { scope: "row" }, name), cell([a, b]), cell([c, d])))))),
      h("div", { class: "lite-acts" },
        h("a", { class: "btn btn-ink", href: demo() }, "Play the live demo"),
        h("a", { class: "btn", href: call("full"), target: "_blank", rel: "noopener" }, "Book a call"), h("a", { class: "btn", href: "finch-1.5-benchmark.pdf", target: "_blank", rel: "noopener" }, "Benchmark (PDF)"), stay));
    for (const b of [x, stay]) b.addEventListener("click", () => box.close());
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // beside the box
    document.body.append(box);
  }
  function show() {
    if (!box) build();
    document.querySelectorAll("dialog[open]").forEach((d) => { if (d !== box) d.close(); });
    if (!box.open) box.showModal();
  }
  document.addEventListener("click", (e) => {
    const b = e.target instanceof Element && e.target.closest("[data-full]");
    if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab goes to the calendar
    e.preventDefault();
    show();
  });
  if (new URLSearchParams(location.search).get("full") !== null) show();
  return { show, call, demo };
})();
