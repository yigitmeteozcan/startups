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
  // How often, from the start to three clicks on "Show less". apart: between two
  // cards. again: before the same one returns. between: between two cards that
  // sit in a page's content (0: on every page).
  const RULES = [
    { apart: 40000, perDay: 8, again: 2 * DAY, afterClose: 14 * DAY, between: 0 },
    { apart: 15 * MIN, perDay: 2, again: 7 * DAY, afterClose: 30 * DAY, between: 1 * DAY },
    { apart: 1 * DAY, perDay: 1, again: 14 * DAY, afterClose: 60 * DAY, between: 3 * DAY },
    { apart: 7 * DAY, perDay: 1, again: 30 * DAY, afterClose: 90 * DAY, between: 7 * DAY },
  ];

  // on: what has to be clicked. stay: or how long (ms) a page has to be read.
  const TIPS = {
    note: { title: "Want a better note than this one?", text: "This one only knows public data. Forward a founder’s pitch to Paperfinch and get a note written to your fund’s own rules.", on: "[data-tip=note]" },
    pipeline: { title: "Skip the copy and paste", text: "In Paperfinch you reply “push” to a note and the startup is in your pipeline. Messy sheet? Forward it, and it comes back clean.", on: "[data-tip=pipeline], #btn-pipe" },
    sheet: { title: "Where does this sheet go next?", text: "Forward a messy sheet to Paperfinch and it comes back clean. Reply “push” to a note and the startup is in your pipeline.", on: "#btn-csv, #btn-xl" },
    follow: { title: "And when one of them writes to you?", text: "Forward the pitch to Paperfinch. The analyst note comes back by email, written to your fund’s own rules.", on: ".follow-btn" },
    picks: { title: "Would you have backed them early?", text: "Raise a $50M fund, read the pitches and pick ten companies in VC Simulator.", cta: "Play the game", url: GAME, on: "[data-box=isUnicorn], [data-box=isExit], [data-flag=isUnicorn], [data-flag=isExit]" },
    mail: { title: "Your analysts can answer by email too", text: "Forward a pitch to Paperfinch and you get the analyst note. Reply “push” and it is in your pipeline.", on: ".mail-btn, #btn-mail" },
    founder: { title: "Check the founder in one click", text: "Paperfinch works on any page: select a name to see who it is, then run due diligence checks.", on: ".person-links a, .match-people a, .f-links a", page: "index.html startup.html thesis.html", stay: 60000 },
    scout: { title: "Find them before they raise", text: "Everyone can see the startups on this page. Paperfinch’s scout looks for founders who match your fund before any round.", on: "#go, #tries button, #btn-link", page: "thesis.html" },
    early: { title: "Want these found for you?", text: "Paperfinch’s scout looks for founders who match your fund’s own rules, before any round.", on: ".proj .name a, .proj .event-act button" },
    engine: { title: "Want this without the copy and paste?", text: "The full Scouting Engine runs inside Paperfinch and looks for founders who match your fund’s own rules, before any round.", on: "#open-chatgpt, #open-claude, #copy-all", page: "scout.html" },
    event: { title: "Too many startups at one event?", text: "Forward the exhibitor list to Paperfinch and it finds the ones worth meeting.", on: ".event .name a, .event-act button" },
    news: { title: "Read funding news with an analyst", text: "Select a founder’s name in an article and Paperfinch shows who it is, or writes a note on the startup.", on: ".round a, .wk-list a", page: "funding.html week.html", stay: 30000 },
    lp: { title: "Raising a fund yourself?", text: "Paperfinch’s LP agent finds and qualifies the investors who could back it.", on: ".fund a", page: "investors.html", stay: 30000 },
    hours: { title: "What would AI save your team?", text: "Paperfinch’s dashboard sets the analyst hours it saves against what the AI costs.", page: "trends.html today.html", stay: 30000 },
    screen: { title: "Reading them one by one?", text: "Forward the pitches you get to Paperfinch. Each one comes back as a note written to your fund’s own rules." },
    search: { title: "Still looking?", text: "Paperfinch’s scout looks for founders who match your fund, before any round." },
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
  const rules = () => RULES[Math.min(Number(state.less) || 0, RULES.length - 1)];
  function allowed(id) {
    read();
    const now = Date.now();
    const R = rules();
    const times = Object.values(state.seen).filter(Number);
    return !state.off && !(now - state.seen[id] < R.again) && !(now - state.closed[id] < R.afterClose) &&
      times.every((t) => now - t >= R.apart) && times.filter((t) => now - t < DAY).length < R.perDay;
  }

  // ── The card ────────────────────────────────────────────────────────────────
  function card(id, cls, onClose) {
    const t = TIPS[id];
    const x = h("button", { type: "button", class: "nudge-x", "aria-label": "Close" }, "×");
    const less = h("button", { type: "button", class: "nudge-less" }, "Show less");
    const el = h("aside", { class: `nudge ${cls}`, "aria-label": "From the makers of this site", dataset: { id } },
      h("div", { class: "nudge-from" }, h("span", { class: "pf-mark", "aria-hidden": "true" }), h("b", {}, "Paperfinch"), h("span", {}, "makes this site")), x,
      h("b", { class: "nudge-title" }, t.title), h("p", {}, t.text),
      h("div", { class: "nudge-acts" }, h("a", { class: "btn btn-sm btn-ink", href: link(id), target: "_blank", rel: "noopener" }, t.cta || "See it in the demo"), less));
    el.querySelector("a").addEventListener("click", () => onClose(false));
    x.addEventListener("click", () => { read(); state.closed[id] = Date.now(); keep(); onClose(true); });
    less.addEventListener("click", () => {
      read();
      state.less = Math.min((Number(state.less) || 0) + 1, RULES.length - 1);
      state.closed[id] = Date.now();
      keep();
      inlineOk = false;
      document.querySelectorAll(".nudge").forEach((e) => { if (e !== el) e.remove(); });
      el.replaceChildren(h("p", { role: "status" }, "Done. You’ll see fewer of these."));
      setTimeout(() => onClose(true), 2200);
    });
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
  let opened = 0;
  addEventListener("marks", (e) => {
    if (e.detail !== "opened") opened = 0; // deciding, not only reading
    else if (++opened === 5) soon("screen");
    if (marks.count("saved") - start.saved >= 3) { start.saved = Infinity; soon("shortlist"); }
    if (marks.count("passed") - start.passed >= 5) { start.passed = Infinity; soon("game"); }
  });

  // The third search in a row.
  const asked = new Set();
  document.addEventListener("change", (e) => {
    if (!(e.target instanceof Element) || !e.target.matches("#q") || !e.target.value.trim()) return;
    if (asked.add(e.target.value.trim().toLowerCase()).size === 3) soon("search");
  });

  for (const [id, t] of Object.entries(TIPS)) {
    if (!t.stay || !fits(t)) continue;
    let left = t.stay;
    const tick = setInterval(() => { if (document.hidden) return; left -= 1000; if (left <= 0) { clearInterval(tick); soon(id, 0); } }, 1000);
  }

  // One card in the content of a page, or null when it isn't time for one. Of
  // several that fit, the one shown longest ago.
  read();
  let inlineOk = !state.off && !(Date.now() - state.between < rules().between);
  function inline(ids) {
    read();
    if (!inlineOk || state.off) return null;
    const last = state.in && typeof state.in === "object" ? state.in : (state.in = {});
    const id = [].concat(ids).filter((x) => !(Date.now() - state.closed[x] < rules().afterClose)).sort((a, b) => (last[a] || 0) - (last[b] || 0))[0];
    if (!id) return null;
    last[id] = state.between = Date.now();
    keep();
    const el = card(id, "nudge-in", (closed) => { if (closed) el.remove(); });
    return el;
  }
  // Puts it after the nth result; short lists stay as they are.
  function between(ids, nodes, nth = 6) {
    const el = nodes.length > nth + 2 && inline(ids);
    return el ? [...nodes.slice(0, nth), el, ...nodes.slice(nth)] : nodes;
  }

  // For something opened again and again, like a startup: the second one, then every fourth.
  let calls = 0;
  const sometimes = (ids) => (calls++ % 4 === 1 ? inline(ids) : null);

  return { inline, between, sometimes };
})();
