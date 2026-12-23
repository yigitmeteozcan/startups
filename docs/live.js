"use strict";
// What is new, in two places, both from data/live.json: the tape at the top of
// every page, which runs through the news, and the bell in the menu bar, which
// counts what somebody has not seen yet and lists all of it. Every line is
// real; with nothing new there is no tape. The tape stands still on hover, on
// focus, with its button and for people who prefer less motion. Closed, it is
// away for a day and the news stays under the bell.
// The visitor's own country comes first, then what is around it, then the world
// (docs/regions.js). The country is read from the clock of the device; another
// one, a whole region or the world, and the kinds of news, are picked in the
// box under "Live" and the bell. All of it is remembered in this browser only.

(() => {
  const R = window.Regions;
  const { $, h, getJson, load, ago, fmt, daysFromToday, toast, visit } = window.UI;
  const bar = $("live"), side = document.querySelector(".mb-side");
  if (!bar || !side) return;
  const SPEED = 46; // pixels a second
  const REFRESH = 10 * 60 * 1000;
  const DAY = 86400000;
  const ON_TAPE = 10; // lines in the page at a time; the rest wait their turn
  const KINDS = { added: "New", round: "Funding", grant: "US grant", event: "Coming up", raise: "Watch", launch: "Launched", project: "Building", total: "This week", morning: "For you", card: "For you", mover: "Moving", health: "FDA", play: "Today’s five" };
  const UNDATED = new Set(["raise", "total", "morning", "card", "mover", "play"]);
  const NOT_NEWS = new Set(["total", "morning", "card", "play"]); // on the tape, not under the bell

  // ── What was seen ───────────────────────────────────────────────────────────
  const KEY = "startups:news";
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* private window or broken value */ }
  if (typeof state !== "object" || Array.isArray(state)) state = {};
  if (!Array.isArray(state.seen)) state.seen = [];
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* keeps for this page */ } };
  const keyOf = (x) => { let n = 5381; for (const c of `${x.type}|${x.text}`) n = (n * 33 + c.codePointAt(0)) >>> 0; return n.toString(36); };
  const before = Number(state.last) || 0; // the last visit
  let firstPage = true;
  try { firstPage = !sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, "1"); } catch (_) { /* every page is the first then */ }
  state.last = Date.now();
  keep();

  let items = [];
  let checked = "";
  let world = [], places = [];
  let home = window.UI.here; // by the clock, or picked on the home page
  if (!Array.isArray(state.off)) state.off = [];
  if (!R.isPlace(state.place)) state.place = "";
  const place = () => state.place || (R.isPlace(home) ? home : R.WORLD);
  const news = () => items.filter((x) => !NOT_NEWS.has(x.type));
  const unseen = () => { const seen = new Set(state.seen); return news().filter((x) => !seen.has(keyOf(x))); };
  // Only links within this site, as written by src/live.js.
  const inSite = (u) => (/^(\.\/|(funding|events|startup|week|raise|projects|today|investors|movers|play)\.html)(\?[^#]*)?$/.test(u) ? u : "./");
  const words = (it) => it.text.replace(/\d{4}-\d{2}-\d{2}/g, (d) => fmt(d, { year: undefined }));
  function when(it) {
    if (it.type === "total") return `checked ${since(checked)}`;
    if (UNDATED.has(it.type)) return "";
    const left = daysFromToday(it.date);
    return it.type === "event" ? (left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${left} days`) : ago(it.date);
  }
  function entry(it, cls, just) {
    const a = h("a", { class: cls, href: inSite(it.url) }, h("span", { class: "live-kind", dataset: { kind: it.type } }, just ? "Just in" : it.label || KINDS[it.type] || "New"), h("span", { class: "live-text" }, words(it)), when(it) && h("small", {}, when(it)));
    a.toggleAttribute("data-morning", it.type === "morning"); // opens its box instead of a page
    return a;
  }

  // ── The tape ────────────────────────────────────────────────────────────────
  const track = h("div", { class: "live-track" });
  const view = h("div", { class: "live-view" }, track);
  const where = h("span", { class: "live-where" });
  const tag = h("button", { type: "button", class: "live-tag", "aria-haspopup": "dialog", title: "Choose the region and the kinds of news" }, h("i", { "aria-hidden": "true" }), "Live", where);
  const name = () => { const p = R.short(places.length ? R.told(places, place()) : place()); where.textContent = p || "World"; tag.setAttribute("aria-label", `Live news, ${p ? `${place()} first` : "the whole world"}. Choose region and kinds`); };
  const pause = h("button", { type: "button", class: "live-btn live-pause" });
  const close = h("button", { type: "button", class: "live-btn", "aria-label": "Hide this bar for a day, the news stays under the bell", title: "Hide for a day" }, "✕");
  let next = 0;
  let run = null;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let held = false;
  const fresh = new Set(); // came in while the page was open

  const take = () => { const it = items[next % items.length]; next = (next + 1) % items.length; return entry(it, "live-line", fresh.has(keyOf(it))); };
  function fill() {
    if (run) run.cancel();
    run = null;
    next = 0;
    track.replaceChildren(...Array.from({ length: Math.min(ON_TAPE, items.length) }, take));
    move(1800); // the first lines stand still for a moment, to be read
  }
  // One line at a time moves out on the left and the next one joins on the right.
  function move(delay = 0) {
    const first = track.firstElementChild;
    if (!first || !track.animate || items.length < 3) return;
    const w = first.getBoundingClientRect().width;
    if (!w) return;
    run = track.animate([{ transform: "none" }, { transform: `translateX(-${w}px)` }], { duration: (w / SPEED) * 1000, delay, fill: "forwards" });
    run.onfinish = () => { const done = run; first.remove(); track.append(take()); done.cancel(); view.scrollLeft = 0; move(); };
    hold();
  }
  function hold() {
    if (!run) return;
    if (paused || held) run.pause(); else if (run.playState === "paused") { view.scrollLeft = 0; run.play(); }
  }
  function setPaused(p) {
    paused = p;
    pause.textContent = p ? "▶" : "❚❚";
    pause.setAttribute("aria-label", p ? "Let the news run" : "Stop the news");
    hold();
  }
  view.addEventListener("mouseenter", () => { held = true; hold(); });
  view.addEventListener("mouseleave", () => { held = view.contains(document.activeElement); hold(); });
  view.addEventListener("focusin", () => { held = true; hold(); });
  view.addEventListener("focusout", () => { held = false; hold(); });
  pause.addEventListener("click", () => setPaused(!paused));
  function show(on) {
    state.closed = on ? 0 : Date.now();
    keep();
    bar.hidden = !on || !items.length;
    if (!bar.hidden) fill();
  }
  close.addEventListener("click", () => {
    show(false);
    toast("Hidden for a day", "The news is still under the bell.", { label: "Bring it back", run: () => show(true) });
  });
  bar.replaceChildren(tag, view, h("span", { class: "live-ctl" }, pause, close));
  setPaused(paused);

  // ── The bell ────────────────────────────────────────────────────────────────
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", "aria-hidden": "true", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })) svg.setAttribute(k, v);
  for (const d of ["M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z", "M10 20a2.2 2.2 0 0 0 4 0"]) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); svg.append(p); }
  const badge = h("span", { class: "bell-n", hidden: true });
  const bell = h("button", { type: "button", class: "mb-bell", "aria-haspopup": "dialog", "aria-expanded": "false", hidden: true }, svg, badge);
  const find = side.querySelector(".mb-find");
  if (find) find.before(bell); else side.prepend(bell);

  // Somebody here for the first time gets a dot: a red "36" says nothing yet.
  // After that the number counts what came since.
  function count() {
    if (!before && !state.start && news().length) { state.start = news().map(keyOf); keep(); }
    const old = new Set(state.start || []);
    const all = unseen(), n = all.filter((x) => !old.has(keyOf(x))).length;
    badge.textContent = n > 99 ? "99+" : n ? String(n) : "";
    badge.classList.toggle("is-dot", !n);
    badge.hidden = !all.length;
    bell.hidden = !news().length;
    bell.setAttribute("aria-label", n ? `What’s new: ${n} not seen yet` : all.length ? "What’s new this week" : "What’s new");
  }

  let box = null;
  function shut(back) {
    if (!box) return;
    box.remove();
    box = null;
    bell.setAttribute("aria-expanded", "false");
    if (back) bell.focus();
  }
  function open() {
    if (box) { shut(true); return; }
    const mine = new Set(unseen().map(keyOf));
    const group = (title, l) => l.length > 0 && [h("h3", {}, title), ...l.map((x) => h("li", {}, entry(x, "news-line", fresh.has(keyOf(x)))))];
    const ul = h("ul", {});
    const draw = () => {
      const list = news(), isNew = list.filter((x) => mine.has(keyOf(x)) || !state.seen.includes(keyOf(x))), old = list.filter((x) => !isNew.includes(x));
      ul.replaceChildren(...[group(before ? `New since ${daysSince(before)}` : "Latest", isNew), group(isNew.length ? "Seen before" : "You have seen all of these", old)].flat().filter(Boolean));
      ul.scrollTop = 0;
      for (const x of list) mine.add(keyOf(x));
      state.seen = [...new Set([...list.map(keyOf), ...state.seen])].slice(0, 400);
      keep();
      count();
    };
    const x = h("button", { type: "button", class: "news-x", "aria-label": "Close" }, "×");
    const onTop = h("button", { type: "button", class: "link-btn" });
    const label = () => { onTop.textContent = bar.hidden ? "Show the bar on top" : "Hide the bar on top"; };
    onTop.addEventListener("click", () => { show(bar.hidden); label(); });
    label();
    x.addEventListener("click", () => shut(true));
    box = h("div", { class: "news-box", role: "dialog", "aria-label": "What’s new", tabindex: "-1" },
      h("header", {}, h("b", {}, "What’s new"), h("small", {}, `checked ${since(checked)}`), x),
      choices(draw),
      ul,
      h("footer", {}, onTop, h("button", { type: "button", class: "link-btn", "data-morning": "all" }, "Every morning"), h("a", { href: "today.html" }, "Pick what you follow →")));
    draw();
    document.body.append(box);
    bell.setAttribute("aria-expanded", "true");
    box.focus();
  }
  // Whose news, and which kinds. Works at once, on the bar behind it as well.
  function choices(draw) {
    const option = (v, label = v) => h("option", { value: v }, label);
    const own = R.isPlace(home) ? home : "";
    const known = [...new Set(places.map((x) => x.country))].filter((c) => c !== own).sort();
    const pick = h("select", { "aria-label": "Whose news first" },
      own && option("", `${own} first`), option(R.WORLD, "The whole world"),
      h("optgroup", { label: "Regions" }, R.PICKS.map((p) => option(p))), h("optgroup", { label: "Other countries" }, known.map((c) => option(c))));
    pick.value = state.place || (own ? "" : R.WORLD);
    pick.addEventListener("change", () => {
      const p = pick.value;
      // A country is a home market, for the other pages as well; a region is only for the bar.
      if (p && p !== R.WORLD && !R.isRegion(p)) { state.place = ""; keep(); window.UI.pickCountry(p); } else { state.place = p; keep(); again(); }
      const now = choices(draw);
      row.replaceWith(now);
      now.querySelector("select").focus();
      draw();
    });
    const kinds = R.KINDS.map((k) => {
      const b = h("button", { type: "button", class: "toggle", "aria-pressed": String(!state.off.includes(k.id)) }, k.label);
      b.addEventListener("click", () => {
        const off = state.off.includes(k.id) ? state.off.filter((x) => x !== k.id) : [...state.off, k.id];
        if (off.length === R.KINDS.length) { toast("One has to stay", "To hide the bar itself, press ✕ on it."); return; }
        state.off = off;
        keep();
        b.setAttribute("aria-pressed", String(!off.includes(k.id)));
        again();
        draw();
      });
      return b;
    });
    const p = place(), quiet = p !== R.WORLD && !R.isRegion(p) && !places.some((x) => x.country === p);
    const row = h("div", { class: "news-pick" }, h("label", {}, "News from ", pick), quiet && h("small", {}, `Nothing new from ${p} in the last weeks, so the countries around it come first.`), h("div", { class: "news-kinds", role: "group", "aria-label": "Kinds of news, press one to leave it out" }, kinds));
    return row;
  }
  addEventListener("country", (e) => { home = e.detail; if (!state.place || !R.isRegion(state.place)) state.place = ""; keep(); again(); });
  function since(t) {
    const min = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 60000));
    return min < 2 ? "just now" : min < 90 ? `${min} min ago` : min < 2880 ? `${Math.round(min / 60)} h ago` : ago(t);
  }
  const daysSince = (t) => { const d = Math.round((Date.now() - t) / DAY); return Date.now() - t < DAY / 2 ? "you last looked" : d <= 1 ? "yesterday" : fmt(new Date(t).toISOString().slice(0, 10), { year: undefined }); };
  bell.addEventListener("click", open);
  tag.addEventListener("click", open);
  document.addEventListener("click", (e) => { if (box && e.target instanceof Node && !box.contains(e.target) && !bell.contains(e.target) && !tag.contains(e.target)) shut(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && box) shut(true); });

  // ── The data ────────────────────────────────────────────────────────────────
  // Deadlines that passed since the file was written are not "coming up".
  const lines = () => R.lines(world, places, { place: place(), off: state.off }).filter((x) => x && x.text && x.date && (x.type !== "event" || daysFromToday(x.date) >= 0));
  // Another region or other kinds: the same news in another order, nothing "just in".
  function again() {
    items = lines();
    name();
    bar.hidden = !items.length || Date.now() - (Number(state.closed) || 0) < DAY;
    if (!bar.hidden) fill();
    count();
  }
  function put(live, near) {
    checked = live.generatedAt || "";
    world = live.items || [];
    if (near) places = near.items || [];
    const list = lines();
    const known = new Set(items.map(keyOf));
    const came = items.length ? list.filter((x) => !known.has(keyOf(x)) && !NOT_NEWS.has(x.type)) : [];
    if (items.length && !came.length && list.length === items.length) return;
    for (const x of came) fresh.add(keyOf(x));
    items = [...came, ...list.filter((x) => !came.includes(x))];
    name();
    bar.hidden = !items.length || Date.now() - (Number(state.closed) || 0) < DAY;
    if (!bar.hidden) fill();
    count();
    if (came.length) toast("Just in", words(came[0]), { label: "See it", run: () => visit(inSite(came[0].url)) });
  }
  const grew = (live) => { if (live && live.totals && live.totals.growth) dispatchEvent(new CustomEvent("growth", { detail: live.totals.growth })); }; // docs/count.js
  const around = () => getJson("live-places.json").catch(() => null);
  Promise.all([load("live.json"), around()]).then(([live, near]) => { // the first one is shared with the menu bar and the home page
    put(live, near);
    const n = unseen().length;
    // Back after some hours: how much happened, one tap away.
    if (firstPage && before && Date.now() - before > 4 * 3600000 && n) setTimeout(() => toast(`${n} new since ${daysSince(before)}`, words(unseen()[0]), { label: "Show me", run: () => { if (!box) open(); } }), 900);
    setInterval(() => { if (!document.hidden) Promise.all([getJson("live.json"), around()]).then(([l, near]) => { put(l, near); grew(l); }).catch(() => {}); }, REFRESH);
  }).catch(() => { bar.hidden = true; });
})();
