"use strict";
// Small cards about the full Paperfinch, shown when they fit what somebody is
// doing on Lite: open an analyst note and it says how to get a better one. The
// first one comes after a few seconds of looking around or after a click that has
// one of its own. The rules that keep them bearable are in one place, below.
// What was shown is remembered in this browser only; nothing is sent anywhere.

window.Tips = (() => {
  const { h, marks } = window.UI;
  const GAME = "https://games.paperfinch.io/";
  const KEY = "startups:cards"; // a new name starts everybody afresh
  const MIN = 60000, DAY = 86400000;
  // How often, from the start to three clicks on "Show less". apart: between two
  // cards. again: before the same one returns. between: between two cards that
  // sit in a page's content (0: on every page).
  const RULES = [
    { apart: 20000, perDay: 24, again: DAY / 4, afterClose: 2 * DAY, between: 0 },
    { apart: 3 * MIN, perDay: 8, again: 1 * DAY, afterClose: 7 * DAY, between: 10 * MIN },
    { apart: 30 * MIN, perDay: 3, again: 3 * DAY, afterClose: 14 * DAY, between: 1 * DAY },
    { apart: 1 * DAY, perDay: 1, again: 14 * DAY, afterClose: 30 * DAY, between: 3 * DAY },
  ];

  const READ = 12000; // on the first page: long enough to have seen what this is
  const REST = 75000; // then one for every so much time in front of a page
  const CALM = 7 * DAY; // "Show less" wears off, one step a week
  // Somebody who keeps clicking sees one after the third thing they do, then
  // after every fourth, also when no card belongs to exactly that click.
  const FIRST = 3, EVERY = 4;

  // on: what has to be clicked, wait: how long (ms) after that. stay: or how long
  // a page has to be read. press: a button of the page to press instead of a link.
  const TIPS = {
    note: { title: (c) => (c.startup ? `Want a better note on ${c.startup}?` : "Want a better note than this one?"), text: (c) => `This one only knows public data. Forward ${c.startup ? "their" : "a founder’s"} pitch to Paperfinch and get a note written to your fund’s own rules.`, on: "[data-tip=note]" },
    byhand: { title: "Still filling your pipeline by hand?", text: "Adding startups, filling in columns, chasing the blanks: it eats your week. Paperfinch does it in minutes, and it lives on your own server.", on: "#btn-pipe, [data-tip=pipeline], #btn-csv, #btn-xl" },
    pipeline: { title: "Skip the copy and paste", text: "In Paperfinch you reply “push” to a note and the startup is in your pipeline. Messy sheet? Forward it, and it comes back clean.", on: "[data-tip=pipeline], #btn-pipe" },
    sheet: { title: "Where does this sheet go next?", text: "Forward a messy sheet to Paperfinch and it comes back clean. Reply “push” to a note and the startup is in your pipeline.", on: ".exp [data-as], #btn-copy" },
    follow: { title: "And when one of them writes to you?", text: "Forward the pitch to Paperfinch. The analyst note comes back by email, written to your fund’s own rules.", on: ".follow-btn" },
    picks: { title: "Would you have backed them early?", text: "Raise a $50M fund, read the pitches and pick ten companies in VC Simulator.", cta: "Play the game", url: GAME, on: "[data-box=isUnicorn], [data-box=isExit], [data-flag=isUnicorn], [data-flag=isExit]" },
    mail: { title: "Your analysts can answer by email too", text: "Forward a pitch to Paperfinch and you get the analyst note. Reply “push” and it is in your pipeline.", on: ".mail-btn, #btn-mail" },
    founder: { title: "Check the founder in one click", text: "Paperfinch works on any page: select a name to see who it is, then run due diligence checks.", on: ".person-links a, .match-people a, .f-links a", page: "index.html startup.html thesis.html", stay: 60000 },
    raise: { title: (c) => (c.sector ? `Everyone can see who raises next in ${c.sector}` : "Everyone can see who raises next"), text: "This list knows announced rounds. Paperfinch’s scout looks for founders who match your fund’s own rules, before the first one.", on: "[data-sector], [data-phase], [data-tab]", wait: 9000, page: "raise.html" },
    scout: { title: "Find them before they raise", text: "Everyone can see the startups on this page. Paperfinch’s scout looks for founders who match your fund before any round.", on: "#go, #tries button, #btn-link", page: "thesis.html" },
    early: { title: "Want these found for you?", text: "Paperfinch’s scout looks for founders who match your fund’s own rules, before any round.", on: ".proj .name a, .proj .event-act button" },
    before: { title: "Find founders before they’re founders", text: "Paperfinch picks up early signals, from Hacker News and beyond, and shows you who to meet before there is a company to list.", on: "#lists button, .proj .name a, .mv-name a", page: "projects.html movers.html" },
    engine: { title: "How were the names?", text: "That was Lite, one text file. The full Scouting Engine knows your fund’s own rules and sends founders to your inbox, before any round.", cta: "Compare the two", press: "[data-lite]", on: "#open-chatgpt, #open-claude, #copy-all", page: "scout.html" },
    picked: { title: (c) => (c.sector ? `Every fund can see this ${c.sector} list` : "Every fund can see this list"), text: (c) => `Paperfinch’s scout looks for ${c.sector ? `${c.sector} ` : ""}founders who match your fund’s own rules, before any round and before any list.`, on: "[data-pick]", wait: 14000, page: "index.html" },
    globe: { title: "Only back certain countries?", text: "Tell Paperfinch once. Its scout keeps to your fund’s regions, sectors and stages.", on: "#view-globe, #gp-show", wait: 20000, page: "index.html" },
    shared: { title: "Sending this to a partner?", text: "Forward the founder’s pitch to Paperfinch and send the analyst note instead.", on: "#btn-share, .p-links button" },
    event: { title: "Too many startups at one event?", text: "Forward the exhibitor list to Paperfinch and it finds the ones worth meeting.", on: ".event .name a, .event-act button" },
    news: { title: "Read funding news with an analyst", text: "Select a founder’s name in an article and Paperfinch shows who it is, or writes a note on the startup.", on: ".round a, .wk-list a", page: "funding.html week.html", stay: 30000 },
    lp: { title: "Raising a fund yourself?", text: "Paperfinch’s LP agent finds and qualifies the investors who could back it.", on: ".fund a", page: "investors.html", stay: 30000 },
    hours: { title: "An associate has 40 hours a week", text: "How many go to reading pitches, checking founders and typing notes? Paperfinch does that part, and its dashboard shows the hours you got back.", page: "trends.html today.html", stay: 25000 },
    more: { title: "Who on your team reads all of these?", text: "Paperfinch is like three more associates: it reads the pitches, checks the founders and writes the notes.", on: "#pager button, .more-btn", page: "index.html funding.html raise.html projects.html investors.html" },
    morning: { title: "Your chat reads the news. Who reads your inbox?", text: "Paperfinch reads every pitch you forward, like three more associates, and answers with a note written to your fund’s own rules.", on: "[data-mo-open], [data-mo-copy]", wait: 2500 },
    // What the makers say about their own work: how it was tested, no result in numbers.
    bench: { lab: "Simulation / ML / Finance", title: "Scouting, run like a research lab", text: "We test Paperfinch in simulation: hundreds of scouting runs, scored on cost, time and accuracy, with methods from machine learning, finance and academic research.", on: "#open-chatgpt, #open-claude, #copy-all, [data-mo-open], [data-mo-copy]", wait: 2500 },
    card: { title: "Now you know your type", text: "Give it to Paperfinch: it reads every pitch by your fund’s own rules, like three more associates.", on: "#btn-card, .fc-acts button", page: "investors.html", wait: 6000 },
    filter: { title: "Filters find what is already listed", text: "Paperfinch’s scout looks for founders who match your fund’s own rules before they are on any list.", on: "#filters-btn, #filters .toggle", wait: 18000 },
    week: { title: "Monday’s homework, done before Monday", text: "Read the pitches, check the founders, write the notes, fill the pipeline: Paperfinch does an associate’s week from your inbox.", page: "week.html startup.html", stay: 40000 },
    watching: { title: "Three associates could check these odds", text: "Or you ask Paperfinch: forward a deck and get the note, the founder check and the pipeline entry back.", page: "raise.html", stay: 30000 },
    screen: { title: "Reading them one by one?", text: "That is an associate’s job, and Paperfinch is like having three more. Forward a pitch and a note comes back, written to your fund’s own rules." },
    search: { title: "Still looking?", text: "Paperfinch’s scout looks for founders who match your fund, before any round." },
    shortlist: { title: "Good shortlist. Who does the homework?", text: "Paperfinch writes the notes, checks the founders and keeps the pipeline up to date, on your own servers." },
    lite: { title: "This is the Lite version", text: "It knows what is public. The full Paperfinch knows your fund: its rules, its inbox and its pipeline." },
    call: { title: "Want this for your own deal flow?", text: "Book a call and see what the full one does with the pitches in your inbox: note, founder check, pipeline." },
    game: { title: "You say no like a VC", text: "Put it to the test: raise a $50M fund, read the pitches and back ten companies in VC Simulator.", cta: "Play the game", url: GAME },
  };

  // For somebody busy on a page: what fits there, whatever they clicked.
  const POOLS = {
    "index.html": ["screen", "byhand", "before", "bench", "lite", "hours", "more", "note", "call", "filter", "pipeline"],
    "startup.html": ["note", "byhand", "founder", "before", "lite", "week", "call", "pipeline"],
    "funding.html": ["news", "before", "byhand", "more", "hours", "lite", "call", "sheet"],
    "raise.html": ["raise", "before", "watching", "lite", "more", "call", "scout"],
    "alumni.html": ["before", "founder", "scout", "lite", "call"],
    "projects.html": ["before", "early", "more", "lite", "hours", "call"],
    "investors.html": ["lp", "more", "lite", "call", "card"],
    "events.html": ["event", "hours", "lite", "call"],
    "thesis.html": ["scout", "bench", "note", "lite", "call"],
    "scout.html": ["engine", "bench", "before", "early", "call"],
    "check.html": ["byhand", "sheet", "pipeline", "lite", "call"],
    "movers.html": ["before", "watching", "early", "lite", "hours", "call"],
    "play.html": ["note", "founder", "lite", "call"],
  };
  const POOL = ["hours", "byhand", "before", "lite", "more", "week", "call"];

  // One quiet line at the end of a page, above the footer.
  const ENDS = {
    "index.html": ["You could hire three associates for this list.", "Or let Paperfinch read the pitches, check the founders and write the notes."],
    "startup.html": ["Got a pitch from a startup like this?", "Forward it to Paperfinch and get the analyst note, written to your fund’s own rules."],
    "projects.html": ["Want these found for you?", "Paperfinch’s scout looks for founders who match your fund’s own rules, before any round."],
    "alumni.html": ["These ones have already started.", "Paperfinch’s scout looks for the next ones while they still work there, by your fund’s own rules."],
    "thesis.html": ["This matches public data.", "Paperfinch works from your fund’s own rules, on the pitches in your inbox."],
    "investors.html": ["Raising a fund yourself?", "Paperfinch’s LP agent finds and qualifies the investors who could back it."],
    "check.html": ["This checks a list once.", "In Paperfinch your pipeline lives: reply “push” to a note and the startup is in it. A messy sheet comes back clean."],
    "movers.html": ["Something moved. Who writes the note?", "Paperfinch does, before your meeting: the deck, the founders, the market, against your fund’s own rules."],
    "raise.html": ["A round is coming. Will you hear of it first?", "Paperfinch’s scout looks for founders who match your fund’s own rules, before any round."],
    "funding.html": ["Read the news with an analyst.", "Select a founder’s name in an article and Paperfinch shows who it is."],
    "events.html": ["A hundred exhibitors, one afternoon?", "Forward the list to Paperfinch and it finds the ones worth meeting."],
    "trends.html": ["An associate has 40 hours a week.", "Paperfinch takes the reading, the checking and the notes, and shows the hours you got back."],
    "today.html": ["Too much to read?", "Forward a newsletter to Paperfinch and it answers with the rounds that fit your fund."],
  };

  // What the visitor is looking at: { startup, sector }. A card that names it is
  // about them, one that doesn't is an ad.
  const now = {};
  const about = (x) => Object.assign(now, x);
  const say = (v) => (typeof v === "function" ? v(now) : v);

  const here = location.pathname.split("/").pop() || "index.html";
  const fits = (t) => !t.page || t.page.split(" ").includes(here);
  const link = (id) => (TIPS[id].url ? `${TIPS[id].url}?${new URLSearchParams({ utm_source: "startup-portfolios", utm_medium: "tip", utm_campaign: id })}` : window.Full.call("tip", id));

  // ── What was shown, and what may be shown now ───────────────────────────────
  let state = {};
  // "?cards=new" shows them as to somebody new, to look at them again.
  if (new URLSearchParams(location.search).get("cards") === "new") { try { localStorage.removeItem(KEY); } catch (_) { /* private window */ } }
  function read() {
    try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* private window or broken value */ }
    if (typeof state !== "object" || Array.isArray(state)) state = {};
    for (const k of ["seen", "closed"]) if (!state[k] || typeof state[k] !== "object") state[k] = {};
  }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* keeps for this page */ } };
  // Seen before this rule existed: they know the site.
  const got = () => Boolean(state.got) || Object.keys(state.seen).length > 0;
  function give() { read(); if (!state.got) { state.got = Date.now(); keep(); } }
  const less = () => Math.max(0, Math.min(Number(state.less) || 0, RULES.length - 1) - Math.floor((Date.now() - (Number(state.lessAt) || Date.now())) / CALM));
  const rules = () => RULES[less()];
  function allowed(id) {
    read();
    const now = Date.now();
    const R = rules();
    const times = Object.values(state.seen).filter(Number);
    return !state.off && got() && !(now - state.seen[id] < R.again) && !(now - state.closed[id] < R.afterClose) &&
      times.every((t) => now - t >= R.apart) && times.filter((t) => now - t < DAY).length < R.perDay;
  }

  // ── The card ────────────────────────────────────────────────────────────────
  function card(id, cls, onClose) {
    const t = TIPS[id];
    const x = h("button", { type: "button", class: "nudge-x", "aria-label": "Close" }, "×");
    const fewer = h("button", { type: "button", class: "nudge-less" }, "Show less");
    const el = h("aside", { class: `nudge ${cls}${t.lab ? " nudge-lab" : ""}`, "aria-label": "From the makers of this site", dataset: { id } },
      h("div", { class: "nudge-from" }, h("span", { class: "pf-mark", "aria-hidden": "true" }), h("b", {}, "Paperfinch"), h("span", {}, "the full one")), x,
      t.lab && h("span", { class: "lab-tag" }, t.lab), h("b", { class: "nudge-title" }, say(t.title)), h("p", {}, say(t.text)),
      h("div", { class: "nudge-acts" }, t.press ? h("button", { type: "button", class: "btn btn-sm btn-ink nudge-go" }, t.cta) : h("a", { class: "btn btn-sm btn-ink nudge-go", href: link(id), target: "_blank", rel: "noopener" }, t.cta || "See the full one"),
        !t.press && !t.url && h("a", { class: "nudge-demo", href: window.Full.demo("tip", id), target: "_blank", rel: "noopener" }, "Demo"), fewer));
    el.querySelector(".nudge-go").addEventListener("click", () => { onClose(false); if (t.press) document.querySelector(t.press).click(); });
    x.addEventListener("click", () => { read(); state.closed[id] = Date.now(); keep(); onClose(true); });
    fewer.addEventListener("click", () => {
      read();
      state.less = Math.min(less() + 1, RULES.length - 1);
      state.lessAt = Date.now();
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
  const fresh = (ids) => ids.filter((x) => allowed(x) && !inView(x)).sort((a, b) => (state.seen[a] || 0) - (state.seen[b] || 0))[0];
  function pop(wanted) {
    if (open) return;
    const id = fresh([wanted]) || fresh(POOLS[here] || POOL);
    if (!id) return;
    state.seen[id] = Date.now();
    keep();
    open = card(id, "nudge-pop", () => { if (open) open.remove(); open = null; });
    document.body.append(open);
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open && open.contains(document.activeElement)) open.querySelector(".nudge-x").click(); });

  // A moment after the click, once the page is in front and no window is open.
  // Clicking on doesn't put it off: the newest reason, at the earliest time.
  const began = Date.now();
  let touched = 0;
  for (const on of ["pointerdown", "keydown"]) addEventListener(on, () => { touched = Date.now(); }, { capture: true, passive: true });
  let timer, due = Infinity;
  function soon(id, wait = 1600) {
    clearTimeout(timer);
    due = Math.min(due, Date.now() + wait);
    timer = setTimeout(() => {
      due = Infinity;
      if (document.hidden || document.querySelector("dialog[open]") || (document.querySelector(".tray") && matchMedia("(max-width: 640px)").matches)) soon(id, 1200);
      else pop(id);
    }, Math.max(900, due - Date.now()));
  }

  // ── What sets them off ──────────────────────────────────────────────────────
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element) || e.target.closest(".nudge")) return;
    // Several fit one click: the one shown longest ago.
    const id = Object.keys(TIPS).filter((k) => TIPS[k].on && fits(TIPS[k]) && e.target.closest(TIPS[k].on)).sort((a, b) => (state.seen[a] || 0) - (state.seen[b] || 0))[0];
    if (id) { give(); soon(id, TIPS[id].wait); }
    if (e.target.closest("button, a, summary, [role=button], .mail") && !e.target.closest(".live, [data-full]")) act(undefined, Boolean(id));
  }, true);
  // Counted over the pages of one visit; opening the next page is one of them.
  const VISIT = "startups:acts";
  let acts = 0;
  try { acts = Number(sessionStorage.getItem(VISIT)) || 0; } catch (_) { /* counts per page then */ }
  function act(wait, own) { // own: this click already has a card about itself
    acts++;
    try { sessionStorage.setItem(VISIT, String(acts)); } catch (_) { /* counts per page then */ }
    if (own || acts < FIRST || (acts - FIRST) % EVERY) return;
    give();
    soon((POOLS[here] || POOL)[0], wait);
  }
  if (acts) setTimeout(() => act(5000), 0);

  const start = { saved: marks.count("saved"), passed: marks.count("passed") };
  let opened = 0;
  addEventListener("marks", (e) => {
    give();
    if (e.detail !== "opened") opened = 0; // deciding, not only reading
    else if (++opened === 4) soon("screen");
    if (marks.count("saved") - start.saved >= 3) { start.saved = Infinity; soon("shortlist"); }
    if (marks.count("passed") - start.passed >= 5) { start.passed = Infinity; soon("game"); }
  });

  // The third search in a row.
  const asked = new Set();
  document.addEventListener("change", (e) => {
    if (e.target instanceof Element && e.target.matches("select")) act();
    if (!(e.target instanceof Element) || !e.target.matches("#q") || !e.target.value.trim()) return;
    act();
    give();
    if (asked.add(e.target.value.trim().toLowerCase()).size === 3) soon("search");
  });

  // Only the time a page is in front counts.
  function after(ms, run) {
    let left = ms;
    const tick = setInterval(() => { if (document.hidden) return; left -= 1000; if (left <= 0 && run()) clearInterval(tick); }, 1000);
  }
  read();
  if (!got()) after(READ, () => { give(); if (due === Infinity && !Object.keys(state.seen).length) soon(here === "index.html" ? "lite" : (POOLS[here] || POOL)[0], 0); return true; });
  setInterval(() => { // time in front of a page counts as well as clicks
    if (document.hidden || !got() || less() || Date.now() - touched < 8000) return; // reading, not busy
    const times = Object.values(state.seen).filter(Number);
    const last = Math.max(began, ...times);
    if (Date.now() - last >= REST && !open && due === Infinity) soon((POOLS[here] || POOL)[0], 0);
  }, 5000);
  for (const [id, t] of Object.entries(TIPS)) if (t.stay && fits(t)) after(t.stay, () => { if (!got()) return false; soon(id, 0); return true; });

  const end = ENDS[here], foot = document.querySelector("footer.wrap");
  if (end && foot && got() && !(less() >= 2)) {
    foot.before(h("aside", { class: "wrap pf-end", "aria-label": "From the makers of this site" }, h("p", {}, h("span", { class: "pf-mark", "aria-hidden": "true" }), h("b", {}, end[0]), ` ${end[1]}`),
      h("a", { href: window.Full.call("end", here.replace(".html", "")), target: "_blank", rel: "noopener" }, "See the full one →")));
  }

  // One card in the content of a page, or null when it isn't time for one. Of
  // several that fit, the one shown longest ago.
  let inlineOk = !state.off && !(Date.now() - state.between < rules().between);
  function inline(ids) {
    read();
    if (!inlineOk || state.off || !got()) return null;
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
    if (!el) return nodes;
    // A long page has room for a second one, about something else.
    const two = nth + 12, other = !less() && nodes.length > two + 2 && inline([].concat(ids).filter((x) => x !== el.dataset.id));
    return other ? [...nodes.slice(0, nth), el, ...nodes.slice(nth, two), other, ...nodes.slice(two)] : [...nodes.slice(0, nth), el, ...nodes.slice(nth)];
  }

  // For something opened again and again, like a startup: every second one.
  let calls = 0;
  const sometimes = (ids) => (calls++ % 2 === 1 ? inline(ids) : null);

  return { inline, between, sometimes, about };
})();
