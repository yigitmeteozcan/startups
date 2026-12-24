"use strict";
// What somebody follows (fund theses, investors, founder mafias, their saved startups) and what
// is new about it, from data/feed.json. The first part is plain logic, shared
// with the tests; the second keeps the list in this browser only: nothing about
// it is sent anywhere.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./match.js"));
  else root.Follow = factory(root.ThesisMatch, root.UI);
})(typeof self !== "undefined" ? self : this, (M, UI) => {
  const DAY = 86400000;
  const WINDOW = 7; // days that count as new until somebody marks them as read
  const empty = () => ({ theses: [], investors: [], places: [], since: "", read: [] });

  function clean(raw) {
    const s = empty();
    if (!raw || typeof raw !== "object") return s;
    const texts = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === "string" && x) : []);
    s.theses = [...new Set(texts(raw.theses).map((p) => M.toParam(M.fromParam(p))).filter(Boolean))].slice(0, 20);
    s.investors = [...new Set(texts(raw.investors))].slice(0, 100);
    s.places = [...new Set(texts(raw.places).filter((x) => /^[a-z0-9-]+:./.test(x)))].slice(0, 100); // "stripe:Stripe"
    s.since = /^\d{4}-\d\d-\d\dT/.test(raw.since || "") ? raw.since : "";
    s.read = texts(raw.read).slice(-3000);
    return s;
  }

  // A line of the feed as the thesis matcher expects a startup.
  const asStartup = (i) => ({
    name: i.title, description: i.text || "", tags: i.tags || [], country: i.country || "", source: i.source || (i.sources || [])[0] || "", alsoIn: (i.sources || []).slice(1),
    year: i.year || "", stage: i.kind === "startup" ? i.stage : "", newSince: i.kind === "startup" ? i.date : "", rounds: i.kind === "round" ? [{ stage: i.stage || "", date: i.date, amountEur: i.amountEur || null }] : [],
  });

  const newest = (items) => items.reduce((d, i) => (i.added > d ? i.added : d), "");

  // Everything followed as lists: [{ id, kind, name, items, unread }], first the
  // one with everything "for you". `why` says for each item what it matched.
  function boxes(items, state, { saved = [], now = new Date() } = {}) {
    const from = state.since || `${new Date(now - WINDOW * DAY).toISOString().slice(0, 16)}Z`;
    const read = new Set(state.read);
    const isNew = (i) => i.added > from && !read.has(i.id);
    const why = new Map();
    const list = [];
    const box = (id, kind, name, reason, test) => {
      const hits = items.filter(test);
      for (const i of hits) why.set(i.id, [...(why.get(i.id) || []), typeof reason === "string" ? reason : reason.get(i.id)]);
      list.push({ id, kind, name, items: hits, unread: hits.filter(isNew).length });
    };
    for (const p of state.theses) {
      const thesis = M.fromParam(p);
      const fits = M.matcher(thesis, { now });
      const name = M.describe(thesis);
      const reasons = new Map();
      box(`t:${p}`, "thesis", name, reasons, (i) => {
        if (i.kind === "call" || i.kind === "news") return false;
        const r = fits(asStartup(i));
        if (!r) return false;
        const open = r.reasons.filter((x) => x.state === "unknown").map((x) => x.text.charAt(0).toLowerCase() + x.text.slice(1));
        // Many rounds are reported without a stage: shown, and said so.
        if (open.length > 1 || (open.length && i.kind !== "round")) return false;
        reasons.set(i.id, open.length ? `May fit “${name}”: ${open.join(", ")}` : `Fits “${name}”`);
        return true;
      });
    }
    for (const name of state.investors) {
      const key = M.fold(name);
      box(`i:${name}`, "investor", name, `${name} invested`, (i) => [...(i.investors || []), ...(i.alsoWritten || [])].some((x) => M.fold(x) === key));
    }
    for (const p of state.places) {
      const slug = p.slice(0, p.indexOf(":")), name = p.slice(slug.length + 1);
      box(`p:${p}`, "place", `Ex-${name}`, `Founder left ${name}`, (i) => (i.left || []).includes(slug));
    }
    const mine = new Set(saved);
    if (mine.size) box("saved", "saved", "Saved startups", "You saved it", (i) => i.kind !== "startup" && mine.has(i.startup));
    const all = items.filter((i) => why.has(i.id));
    return { you: { id: "you", kind: "you", name: "For you", items: all, unread: all.filter(isNew).length }, list, why, isNew };
  }

  const api = { boxes, clean, asStartup, newest, WINDOW };
  if (!UI) return api;

  // ── In the browser ──────────────────────────────────────────────────────────
  const KEY = "startups:follow";
  let state = null;
  const read = () => { let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (_) { /* private window or broken value */ } state = clean(raw); return state; };
  const get = () => state || read();
  const say = () => dispatchEvent(new CustomEvent("follow"));
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* full or private: keeps for this page */ }
    say();
  }
  addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) { read(); say(); } });

  const listOf = { thesis: "theses", investor: "investors", place: "places" };
  const keyOf = (kind, key) => (kind === "thesis" ? M.toParam(M.fromParam(key)) : key);
  const has = (kind, key) => get()[listOf[kind]].includes(keyOf(kind, key));
  function set(kind, key, on) {
    const k = keyOf(kind, key);
    if (!k) return;
    const l = get()[listOf[kind]].filter((x) => x !== k);
    state[listOf[kind]] = on ? [...l, k] : l;
    state = clean(state);
    write();
  }
  const markRead = (ids) => { const s = get(); const news = ids.filter((id) => !s.read.includes(id)); if (news.length) { s.read = [...s.read, ...news].slice(-3000); write(); } };
  // Up to the newest line somebody could see, not up to now: a line that is on its
  // way through the CDN must still show up as new.
  const markAll = (feed) => { get().since = newest(feed.items) || state.since; state.read = []; write(); };

  const following = () => get().theses.length + state.investors.length + state.places.length > 0 || UI.marks.count("saved") > 0;
  const current = (feed) => boxes(feed.items, get(), { saved: UI.marks.list("saved") });

  addEventListener("follow", () => document.querySelectorAll(".follow-btn").forEach((b) => b.draw()));

  // "Follow" / "Following" for a thesis, an investor or a founder mafia.
  const SAY = { thesis: "Follow this thesis", place: "Follow this mafia" };
  const THEN = { thesis: () => "New startups and rounds that fit show up under Today.", investor: (name) => `New rounds with ${name} show up under Today.`, place: (name) => `The next startup, round or story of somebody who left ${name} shows up under Today.` };
  function button(kind, key, name, cls = "btn btn-sm") {
    const b = UI.h("button", { type: "button", class: `${cls} follow-btn` });
    const draw = () => { const on = has(kind, key()); b.textContent = on ? "Following" : SAY[kind] || "Follow"; b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", `${b.textContent}${kind === "thesis" ? "" : `: ${name}`}`); };
    draw();
    b.addEventListener("click", () => {
      const on = !has(kind, key());
      set(kind, key(), on);
      if (on) UI.toast("Following", THEN[kind](name), { label: "See Today", run: () => UI.visit("today.html") });
    });
    b.draw = draw;
    return b;
  }

  return { ...api, get, has, set, markRead, markAll, following, current, button };
});
