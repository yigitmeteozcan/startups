"use strict";
// Small cards about Paperfinch, the company that makes this site, shown when
// they fit what somebody is doing: open an analyst note and it says how to get
// a better one. The rules that keep them bearable are in one place, below.
// What was shown is remembered in this browser only; nothing is sent anywhere.

window.Tips = (() => {
  const { h, marks } = window.UI;
  const DEMO = "https://paperfinch.io/demo/";
  const GAME = "https://games.paperfinch.io/";
  const KEY = "startups:tips";
  const MIN = 60000, DAY = 86400000;
  const RULES = { apart: 1 * MIN, perDay: 4, again: 7 * DAY, afterClose: 60 * DAY };

  // on: what has to be clicked. stay: or how long (ms) a page has to be read.
  const TIPS = {
    note: { title: "Want a better note than this one?", text: "This one only knows public data. Forward a founder’s pitch to Paperfinch and get a note written to your fund’s own rules.", on: "[data-tip=note]" },
    pipeline: { title: "Skip the copy and paste", text: "In Paperfinch you reply “push” to a note and the startup is in your pipeline. Messy sheet? Forward it, and it comes back clean.", on: "[data-tip=pipeline], #btn-pipe, #btn-csv, #btn-xl" },
    mail: { title: "Your analysts can answer by email too", text: "Forward a pitch to Paperfinch and you get the analyst note. Reply “push” and it is in your pipeline.", on: ".mail-btn, #btn-mail" },
    founder: { title: "Check the founder in one click", text: "Paperfinch works on any page: select a name to see who it is, then run due diligence checks.", on: ".person-links a, .match-people a" },
    scout: { title: "Find them before they raise", text: "Everyone can see the startups on this page. Paperfinch’s scout looks for founders who match your fund before any round.", on: "#go, #tries button, #btn-link", page: "thesis.html" },
    event: { title: "Too many startups at one event?", text: "Forward the exhibitor list to Paperfinch and it finds the ones worth meeting.", on: ".event .name a, .event-act button" },
    news: { title: "Read funding news with an analyst", text: "Select a founder’s name in an article and Paperfinch shows who it is, or writes a note on the startup.", on: ".round a, .wk-list a", page: "funding.html week.html", stay: 45000 },
    lp: { title: "Raising a fund yourself?", text: "Paperfinch’s LP agent finds and qualifies the investors who could back it.", on: ".fund a", page: "investors.html", stay: 45000 },
    hours: { title: "What would AI save your team?", text: "Paperfinch’s dashboard sets the analyst hours it saves against what the AI costs.", page: "trends.html", stay: 45000 },
    shortlist: { title: "Good shortlist. Who does the homework?", text: "Paperfinch writes the notes, checks the founders and keeps the pipeline up to date, on your own servers." },
    game: { title: "You say no like a VC", text: "Put it to the test: raise a $50M fund, read the pitches and back ten companies in VC Simulator.", cta: "Play the game", url: GAME },
  };

  const here = location.pathname.split("/").pop() || "index.html";
  const fits = (t) => !t.page || t.page.split(" ").includes(here);
  const link = (id) => `${TIPS[id].url || DEMO}?${new URLSearchParams({ utm_source: "startup-portfolios", utm_medium: "tip", utm_campaign: id })}`;

  // ── What was shown, and what may be shown now ───────────────────────────────
  let state = {};
  function read() {
    try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* private window or broken value */ }
    if (typeof state !== "object" || Array.isArray(state)) state = {};
    for (const k of ["seen", "closed"]) if (!state[k] || typeof state[k] !== "object") state[k] = {};
  }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* keeps for this page */ } };
  function allowed(id) {
    read();
    const now = Date.now();
    const times = Object.values(state.seen).filter(Number);
    return !state.off && !(now - state.seen[id] < RULES.again) && !(now - state.closed[id] < RULES.afterClose) &&
      times.every((t) => now - t >= RULES.apart) && times.filter((t) => now - t < DAY).length < RULES.perDay;
  }

  // ── The card ────────────────────────────────────────────────────────────────
  function card(id, cls, onClose) {
    const t = TIPS[id];
    const x = h("button", { type: "button", class: "nudge-x", "aria-label": "Close" }, "×");
    const off = h("button", { type: "button", class: "nudge-off" }, "Don’t show these");
    const el = h("aside", { class: `nudge ${cls}`, "aria-label": "From the makers of this site", dataset: { id } },
      h("div", { class: "nudge-from" }, h("span", { class: "pf-mark", "aria-hidden": "true" }), h("b", {}, "Paperfinch"), h("span", {}, "makes this site")), x,
      h("b", { class: "nudge-title" }, t.title), h("p", {}, t.text),
      h("div", { class: "nudge-acts" }, h("a", { class: "btn btn-sm btn-ink", href: link(id), target: "_blank", rel: "noopener" }, t.cta || "See it in the demo"), off));
    el.querySelector("a").addEventListener("click", () => onClose(false));
    x.addEventListener("click", () => { read(); state.closed[id] = Date.now(); keep(); onClose(true); });
    off.addEventListener("click", () => { read(); state.off = true; keep(); document.querySelectorAll(".nudge").forEach((e) => e.remove()); });
    return el;
  }

  let open = null;
  const inView = (id) => [...document.querySelectorAll(`.nudge-in[data-id="${id}"]`)].some((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
  function pop(id) {
    if (open || inView(id) || !allowed(id)) return;
    state.seen[id] = Date.now();
    keep();
    open = card(id, "nudge-pop", () => { if (open) open.remove(); open = null; });
    document.body.append(open);
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open && open.contains(document.activeElement)) open.querySelector(".nudge-x").click(); });

  // A moment after the click, once the page is in front and no window is open.
  let timer;
  function soon(id, wait = 1600) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (document.hidden || document.querySelector("dialog[open]")) soon(id, 1200);
      else pop(id);
    }, wait);
  }

  // ── What sets them off ──────────────────────────────────────────────────────
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element) || e.target.closest(".nudge")) return;
    const id = Object.keys(TIPS).find((k) => TIPS[k].on && fits(TIPS[k]) && e.target.closest(TIPS[k].on));
    if (id) soon(id);
  }, true);

  const start = { saved: marks.count("saved"), passed: marks.count("passed") };
  addEventListener("marks", () => {
    if (marks.count("saved") - start.saved >= 3) { start.saved = Infinity; soon("shortlist"); }
    if (marks.count("passed") - start.passed >= 5) { start.passed = Infinity; soon("game"); }
  });

  for (const [id, t] of Object.entries(TIPS)) {
    if (!t.stay || !fits(t)) continue;
    let left = t.stay;
    const tick = setInterval(() => { if (document.hidden) return; left -= 1000; if (left <= 0) { clearInterval(tick); soon(id, 0); } }, 1000);
  }

  // One card between the results of a long list, or null when switched off.
  function inline(id) {
    read();
    if (state.off || Date.now() - state.closed[id] < RULES.afterClose) return null;
    const el = card(id, "nudge-in", (closed) => { if (closed) el.remove(); });
    return el;
  }
  // Puts it after the nth result; short lists stay as they are.
  function between(id, nodes, nth = 6) {
    const el = nodes.length > nth + 2 && inline(id);
    return el ? [...nodes.slice(0, nth), el, ...nodes.slice(nth)] : nodes;
  }

  return { inline, between };
})();
