"use strict";
// The live bar: rotates through data/live.json ("3 startups from China added
// via SOSV"). Every line is real; with nothing new there is no bar. It pauses
// on hover, focus and with its button, starts paused for people who prefer
// reduced motion, and stays away for a day once closed.

(() => {
  const { $, h, getJson, load, ago, fmt, daysFromToday } = window.UI;
  const bar = $("live");
  if (!bar) return;
  const EVERY = 5500;
  const REFRESH = 10 * 60 * 1000;
  const KINDS = { added: "New", round: "Funding", grant: "US grant", event: "Coming up", raise: "Watch", launch: "Launched", project: "Building", total: "This week", morning: "For you", card: "For you", mover: "Moving", play: "Today’s five" };
  const UNDATED = new Set(["raise", "total", "morning", "card", "mover", "play"]);

  const store = {
    get: () => { try { return Number(localStorage.getItem("live-closed")) || 0; } catch (_) { return 0; } },
    set: () => { try { localStorage.setItem("live-closed", String(Date.now())); } catch (_) { /* private mode */ } },
  };
  if (Date.now() - store.get() < 86400000) { bar.hidden = true; return; }

  let items = [];
  let i = 0;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let hover = false;
  let first = true;
  let checked = "";
  const kind = h("span", { class: "live-kind" });
  const line = h("a", { class: "live-line", href: "./" });
  const when = h("span", { class: "live-when" });
  const prev = h("button", { type: "button", class: "live-btn", "aria-label": "Previous" }, "‹");
  const next = h("button", { type: "button", class: "live-btn", "aria-label": "Next" }, "›");
  const pause = h("button", { type: "button", class: "live-btn live-pause" });
  const close = h("button", { type: "button", class: "live-btn", "aria-label": "Hide this bar for a day" }, "✕");

  // Only links within this site, as written by src/live.js.
  const inSite = (u) => (/^(\.\/|(funding|events|startup|week|raise|projects|today|investors|movers|play)\.html)(\?[^#]*)?$/.test(u) ? u : "./");

  function show(n) {
    i = (n + items.length) % items.length;
    const it = items[i];
    kind.textContent = KINDS[it.type] || "New";
    kind.dataset.kind = it.type;
    line.textContent = it.text.replace(/\d{4}-\d{2}-\d{2}/g, (d) => fmt(d, { year: undefined }));
    line.setAttribute("href", inSite(it.url));
    line.title = line.textContent;
    line.toggleAttribute("data-morning", it.type === "morning"); // opens its box instead of a page
    const left = daysFromToday(it.date);
    when.textContent = it.type === "total" ? `checked ${ago(checked)}` : UNDATED.has(it.type) ? "" : it.type === "event" ? (left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${left} days`) : ago(it.date);
    line.classList.remove("in");
    void line.offsetWidth; // restart the fade
    line.classList.add("in");
  }

  function setPaused(p) {
    paused = p;
    pause.textContent = p ? "▶" : "❚❚";
    pause.setAttribute("aria-label", p ? "Play" : "Pause");
  }

  async function refresh() {
    const live = first ? await load("live.json") : await getJson("live.json"); // shared with the menu bar
    first = false;
    checked = live.generatedAt || "";
    // Deadlines that passed since the file was written are not "coming up".
    const list = (live.items || []).filter((x) => x && x.text && x.date && (x.type !== "event" || daysFromToday(x.date) >= 0));
    const before = items.length ? items[i].text : "";
    const same = JSON.stringify(list.map((x) => x.text)) === JSON.stringify(items.map((x) => x.text));
    items = list;
    if (!items.length) { bar.hidden = true; return; }
    bar.hidden = false;
    if (!same) show(before && items.some((x) => x.text === before) ? items.findIndex((x) => x.text === before) : 0);
  }

  prev.addEventListener("click", () => { setPaused(true); show(i - 1); });
  next.addEventListener("click", () => { setPaused(true); show(i + 1); });
  pause.addEventListener("click", () => setPaused(!paused));
  close.addEventListener("click", () => { store.set(); bar.hidden = true; items = []; });
  bar.addEventListener("mouseenter", () => { hover = true; });
  bar.addEventListener("mouseleave", () => { hover = false; });

  setPaused(paused);
  refresh().then(() => {
    if (!items.length) return;
    bar.replaceChildren(h("span", { class: "live-dot", "aria-hidden": "true" }), kind, line, when, h("span", { class: "live-ctl" }, prev, pause, next, close));
    setInterval(() => {
      if (paused || hover || document.hidden || !items.length || bar.contains(document.activeElement)) return;
      show(i + 1);
    }, EVERY);
    setInterval(() => { if (!document.hidden && !bar.hidden) refresh().catch(() => {}); }, REFRESH);
  }).catch(() => { bar.hidden = true; });
})();
