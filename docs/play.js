"use strict";
// "Would you have backed it?": five startups a day from data/game.json (made by
// src/game.js), the same five for everybody. On play.html the whole game; on
// the home page the first question, so that one tap already gives an answer.
// Answers stay in this browser.

(() => {
  const { $, h, getJson, shareMenu, SITE } = window.UI;
  const KEY = "startups:play";
  const DAY = 86400000;
  const local = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch (_) { return {}; } };
  const write = (x) => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(x).sort().slice(-400)))); } catch (_) { /* private window: kept for this page */ } };
  let kept = read(); // day -> "10110", 1 = backed
  const big = (q) => q.end !== "closed";
  const right = (q, a) => (a === "1") === big(q);
  const END = { unicorn: "Reached a $1B+ valuation", listed: "Went public", closed: "Closed" };
  const answers = (day) => String(kept[day] || "").replace(/[^01]/g, "").slice(0, 5);
  const answer = (day, yes) => { kept = { ...read(), ...kept }; kept[day] = answers(day) + (yes ? "1" : "0"); write(kept); };
  const about = (q) => [String(q.year), q.field, q.country].filter(Boolean).join(" · ");
  const company = (q) => h("a", { href: `startup.html?${new URLSearchParams({ id: q.id })}` }, q.name);
  const button = (label, yes) => h("button", { type: "button", class: yes ? "btn btn-ink" : "btn", "data-back": yes ? "1" : "0" }, label);

  // Days in a row with all five answered, up to the day given.
  function daysInRow(t = Date.now()) {
    let n = 0;
    for (; answers(local(t)).length === 5; t -= DAY) n++;
    return n;
  }

  // ── One question on the home page ───────────────────────────────────────────
  const strip = $("quiz");
  async function home() {
    const game = await getJson("game.json");
    const day = local();
    const five = game.days[day];
    if (!five) throw new Error("no question today");
    const ask = () => {
      const q = five[0];
      const said = answers(day);
      const row = daysInRow(Date.now() - DAY); // who played yesterday has something to lose
      if (!said) {
        strip.replaceChildren(h("b", { class: "quiz-head" }, row ? `Day ${row + 1} in a row:` : "Would you have backed it?"), h("span", { class: "quiz-line" }, h("q", { title: about(q) }, q.text), h("small", {}, about(q))),
          h("span", { class: "quiz-do" }, button("Pass", false), button("Back it", true)));
      } else {
        const good = right(q, said[0]);
        strip.replaceChildren(h("b", { class: `quiz-head ${good ? "is-good" : "is-bad"}` }, good ? "Good call." : said[0] === "1" ? "That one hurt." : "You passed on it."),
          h("span", { class: "quiz-line", role: "status" }, h("span", {}, company(q), ` ${{ unicorn: "reached a $1B+ valuation", listed: "went public", closed: "closed" }[q.end]}.`)),
          h("span", { class: "quiz-do" }, h("a", { class: "btn btn-ink", href: "play.html" }, said.length > 1 ? "Go on →" : "4 more today →")));
      }
    };
    strip.addEventListener("click", (e) => {
      const b = e.target instanceof Element && e.target.closest("[data-back]");
      if (!b) return;
      answer(day, b.dataset.back === "1");
      ask();
      strip.querySelector("a.btn").focus({ preventScroll: true });
    });
    ask();
  }
  if (strip) {
    // Its room is kept from the start, so nothing moves when it comes.
    if (answers(local()).length >= 5) strip.hidden = true;
    else home().catch(() => { strip.hidden = true; });
    return;
  }

  // ── The game ────────────────────────────────────────────────────────────────
  const box = $("results");
  let game = null;
  let day = "";
  let five = [];
  let at = 0; // the question on the table
  let told = false; // its answer is showing

  const number = (d) => Math.round((Date.parse(d) - Date.parse(game.first)) / DAY) + 1;
  const squares = (d, list) => [...answers(d)].map((a, i) => right(list[i], a));
  function dots() {
    const s = squares(day, five);
    return h("div", { class: "pl-dots", role: "img", "aria-label": `${s.filter(Boolean).length} right of ${s.length}` }, five.map((_, i) => h("i", { class: i < s.length ? (s[i] ? "is-good" : "is-bad") : i === at ? "is-now" : "" })));
  }

  function question() {
    const q = five[at];
    box.replaceChildren(h("section", { class: "pl-card" }, dots(),
      h("p", { class: "pl-about" }, about(q)),
      h("blockquote", {}, `“${q.text}.”`),
      h("div", { class: "pl-do" }, button("Pass", false), button("Back it", true)),
      h("p", { class: "pl-keys" }, h("kbd", {}, "←"), " pass ", h("kbd", {}, "→"), " back it")));
  }
  function reveal() {
    const q = five[at];
    const a = answers(day)[at];
    const good = right(q, a);
    const next = h("button", { type: "button", class: "btn btn-ink", id: "pl-next" }, at + 1 < five.length ? "Next →" : "See how you did →");
    next.addEventListener("click", go);
    box.replaceChildren(h("section", { class: `pl-card is-told ${good ? "is-good" : "is-bad"}` }, dots(),
      h("p", { class: "pl-about" }, about(q)),
      h("blockquote", {}, `“${q.text}.”`),
      h("div", { class: "pl-end", role: "status" }, h("b", {}, company(q)), h("span", {}, END[q.end]), h("em", {}, good ? (a === "1" ? "You are in." : "Well passed.") : a === "1" ? "You lost this one." : "You passed on it.")),
      h("div", { class: "pl-do" }, next)));
    next.focus({ preventScroll: true });
  }

  // Everything this browser ever answered, for the days still in the file.
  function record() {
    let n = 0, ok = 0, backed = 0, won = 0;
    for (const [d, list] of Object.entries(game.days)) for (const [i, a] of [...answers(d)].entries()) {
      n++;
      if (right(list[i], a)) ok++;
      if (a === "1") { backed++; if (big(list[i])) won++; }
    }
    return { n, ok, backed, won, streak: daysInRow() };
  }
  function untilNext() {
    const d = new Date();
    const min = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 60000);
    return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
  }
  function result() {
    const s = squares(day, five);
    const score = s.filter(Boolean).length;
    const missed = five.filter((q, i) => big(q) && answers(day)[i] === "0");
    const r = record();
    const real = game.reality;
    const share = h("button", { type: "button", class: "btn btn-ink", "aria-haspopup": "menu" }, "Share");
    share.addEventListener("click", () => shareMenu(share, {
      url: `${SITE}play.html`,
      text: `Would you have backed it? #${number(day)}\n${s.map((x) => (x ? "🟩" : "🟥")).join("")} ${score}/5${missed.length ? `\nI passed on ${missed.length === 1 ? "a startup" : `${missed.length} startups`} that made it big.` : ""}`,
    }));
    const older = Object.keys(game.days).filter((d) => d < local() && d !== day && answers(d).length < 5).sort().reverse();
    box.replaceChildren(h("section", { class: "pl-card pl-done" }, dots(),
      h("h2", {}, `${score} of 5${score === 5 ? ". Partner material." : score >= 4 ? ". Sharp." : score >= 3 ? ". Better than a coin." : ". It happens to the best."}`),
      h("ul", { class: "pl-list" }, five.map((q, i) => h("li", { class: s[i] ? "is-good" : "is-bad" }, h("b", {}, company(q)), h("span", {}, END[q.end]), h("small", {}, answers(day)[i] === "1" ? "You backed it" : "You passed")))),
      h("div", { class: "pl-do" }, share, older.length > 0 && h("a", { class: "btn", href: `?day=${older[0]}` }, `Play ${older[0] === local(Date.now() - DAY) ? "yesterday’s" : "older"} five`)),
      h("p", { class: "pl-next" }, day === local() ? `The next five come in ${untilNext()}.` : h("a", { href: "play.html" }, "Back to today’s five"), r.streak > 1 && ` ${r.streak} days in a row.`),
      h("dl", { class: "pl-record" }, [[`${r.ok} of ${r.n}`, "right so far"], [r.backed ? `${r.won} of ${r.backed}` : "0", "you backed made it big"], [`${Math.round((100 * real.big) / real.startups)}%`, `of Y Combinator’s startups of ${real.from}–${real.to} did, ${Math.round((100 * real.closed) / real.startups)}% closed`]].map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, b)))),
      h("div", { class: "pl-pf" }, h("span", { class: "pf-mark", "aria-hidden": "true" }), h("p", {}, h("b", {}, "You had one line. "), "Paperfinch reads the whole deck, checks the founders and writes the note before you decide."), h("a", { class: "btn", "data-full": "", href: "https://cal.com/paperfinch/demo?utm_source=startup-portfolios&utm_medium=game", target: "_blank", rel: "noopener", "aria-haspopup": "dialog" }, "See the full one"))));
  }

  function draw() {
    if (at >= five.length) result();
    else if (told) reveal();
    else question();
  }
  function go() { at++; told = false; draw(); }
  function choose(yes) {
    if (told || at >= five.length) return;
    answer(day, yes);
    told = true;
    draw();
  }
  box.addEventListener("click", (e) => { const b = e.target instanceof Element && e.target.closest("[data-back]"); if (b) choose(b.dataset.back === "1"); });
  addEventListener("keydown", (e) => {
    if (!game || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]") || (e.target instanceof Element && e.target.closest("input, textarea, select"))) return;
    if (e.key === "ArrowRight" && !told) choose(true);
    else if (e.key === "ArrowLeft") choose(false);
    else if (e.key === "ArrowRight" && at < five.length) go();
  });

  getJson("game.json").then((g) => {
    game = g;
    const asked = new URLSearchParams(location.search).get("day");
    const all = Object.keys(g.days).sort();
    day = asked && asked < local() && g.days[asked] ? asked : g.days[local()] ? local() : all.filter((d) => d <= local()).pop() || all[0];
    five = g.days[day];
    at = answers(day).length;
    draw();
  }).catch((err) => box.replaceChildren(h("div", { class: "loading" }, "Couldn't load today's five.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
