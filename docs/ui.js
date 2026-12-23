"use strict";
// Small helpers shared by the live bar, the funding page and the events page.
// Like app.js, everything is built with DOM APIs, never HTML strings, and only
// http(s) links are ever put into the page.

window.UI = (() => {
  const RAW = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data";
  const CDN = "https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data";
  const DAY = 86400000;

  const $ = (id) => document.getElementById(id);

  function safeUrl(u) {
    if (!u) return null;
    try {
      const url = new URL(String(u));
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (_) {
      return null;
    }
  }

  // h("a", { href, class }, "text", childNode, ...)
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "dataset") Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? "" : String(v));
    }
    for (const c of children.flat()) {
      if (c == null || c === false || c === "") continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function extLink(url, text, attrs) {
    const href = safeUrl(url);
    return href ? h("a", { href, target: "_blank", rel: "noopener noreferrer", ...attrs }, text) : null;
  }

  // Raw GitHub first (fresh within minutes), jsDelivr as backup.
  async function getJson(file) {
    let err;
    for (const base of [RAW, CDN]) {
      try {
        const r = await fetch(`${base}/${file}`, { cache: "no-cache" });
        if (r.ok) return await r.json();
        err = new Error(`${file}: HTTP ${r.status}`);
      } catch (e) {
        err = e;
      }
    }
    throw err;
  }

  // 3000000 -> "€3M"
  function euros(n, sign = "€") {
    const v = Number(n);
    if (!(v > 0)) return "";
    const short = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10);
    if (v >= 999.5e6) return `${sign}${short(v / 1e9)}B`;
    if (v >= 999.5e3) return `${sign}${short(v / 1e6)}M`;
    return `${sign}${Math.max(1, Math.round(v / 1e3))}K`;
  }

  // The sum of a round as it was told: in dollars when a headline said so.
  const paid = (r) => (r.amountUsd ? euros(r.amountUsd, "$") : euros(r.amountEur));

  // Dates are plain "YYYY-MM-DD", or a full time of which only the day counts;
  // read them as UTC so nobody sees the day before.
  const at = (d) => Date.parse(`${String(d).slice(0, 10)}T00:00:00Z`);
  const today = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  const daysFromToday = (d) => Math.round((at(d) - today()) / DAY);
  const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const fmt = (d, opts) => (Number.isNaN(at(d)) ? "" : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC", ...opts }).format(at(d)));

  // When a round was: some sources only say the month.
  const roundDay = (r) => fmt(r.date, r.month ? { day: undefined } : {});

  // "Winter 2027" for a Y Combinator batch, which can lie ahead; else the year it joined.
  const joined = (c) => (/^YC ((?:Winter|Spring|Summer|Fall) \d{4})$/.exec(c.program || "") || [])[1] || (c.year ? String(c.year) : "");

  function ago(d) {
    const n = -daysFromToday(d);
    if (n <= 0) return "today";
    return n === 1 ? "yesterday" : `${n} days ago`;
  }

  function download(name, type, ...parts) {
    const url = URL.createObjectURL(new Blob(parts, { type }));
    const a = h("a", { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  const csvCell = (v) => {
    let s = String(v ?? "").replace(/\s+/g, " ").trim();
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // never run as a formula
    return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = (rows) => rows.map((r) => r.map(csvCell).join(",")).join("\r\n");

  // A data file, turned into something useful once and then kept for the page.
  const kept = new Map();
  const made = new Map();
  function load(file, map = (x) => x) {
    if (!kept.has(file)) {
      const p = made.has(file) ? Promise.resolve().then(made.get(file)) : getJson(file).then(map);
      p.catch(() => kept.delete(file)); // try again next time
      kept.set(file, p);
    }
    return kept.get(file);
  }
  // For pages that already have the data: made on first use, not downloaded.
  const provide = (file, make) => made.set(file, make);

  // ── Saved, passed and recently opened startups ──────────────────────────────
  // Kept in this browser only (localStorage): nothing is sent anywhere.
  const marks = (() => {
    const KEY = "startups:marks";
    const KINDS = ["saved", "passed", "opened", "early", "parks"];
    let sets = null;
    const read = () => {
      let raw = {};
      try { raw = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* private window or broken value */ }
      sets = Object.fromEntries(KINDS.map((k) => [k, new Set(Array.isArray(raw[k]) ? raw[k].filter((x) => typeof x === "string") : [])]));
    };
    const all = (kind) => { if (!sets) read(); return sets[kind]; };
    const say = (kind) => dispatchEvent(new CustomEvent("marks", { detail: kind }));
    const write = (kind) => {
      try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KINDS.map((k) => [k, [...sets[k]]])))); } catch (_) { /* full or private: keeps for this page */ }
      say(kind);
    };
    addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) { read(); say("saved"); } });
    return {
      has: (kind, id) => all(kind).has(id),
      list: (kind) => [...all(kind)],
      count: (kind) => all(kind).size,
      // Saving something you passed on takes it back, and the other way round.
      set(kind, id, on) {
        if (!id) return;
        const s = all(kind);
        s.delete(id);
        if (on) {
          s.add(id);
          if (kind === "saved") all("passed").delete(id);
          if (kind === "passed") all("saved").delete(id);
        }
        while (sets.opened.size > 500) sets.opened.delete(sets.opened.values().next().value);
        write(kind);
      },
      // Many at once: written down and told once.
      setMany(kind, ids, on) {
        const s = all(kind), other = { saved: "passed", passed: "saved" }[kind];
        for (const id of ids) {
          if (!id) continue;
          if (!on) { s.delete(id); continue; }
          s.add(id);
          if (other) all(other).delete(id);
        }
        write(kind);
      },
    };
  })();

  // A small notice in the corner, with an optional "Undo".
  let notice = null;
  function toast(title, text, action) {
    if (!notice) document.body.append(notice = h("div", { class: "notices", role: "status", "aria-live": "polite" }));
    const card = h("div", { class: "notice" }, h("span", { class: "notice-icon", "aria-hidden": "true" }, h("span", { class: "glyph" })), h("div", { class: "notice-text" }, h("b", {}, title), text && h("span", {}, text)));
    const close = () => card.remove();
    if (action) {
      const b = h("button", { type: "button", class: "notice-act" }, action.label);
      b.addEventListener("click", () => { close(); action.run(); });
      card.append(b);
    }
    notice.replaceChildren(card);
    let t = setTimeout(close, 6000);
    card.addEventListener("mouseenter", () => clearTimeout(t));
    card.addEventListener("mouseleave", () => { t = setTimeout(close, 2500); });
  }

  // Goes to a page of this site; when we are already on it, without a reload
  // (every page listed here redraws itself from the address on "popstate").
  const REDRAWS = /\/(|thesis\.html|investors\.html|funding\.html|startup\.html)$/;
  function visit(url) {
    const to = new URL(url, location.href);
    const path = (u) => u.pathname.replace(/index\.html$/, "");
    if (to.origin !== location.origin || path(to) !== path(location) || !REDRAWS.test(path(to))) { location.assign(to); return; }
    history.pushState(null, "", to);
    dispatchEvent(new PopStateEvent("popstate"));
    scrollTo({ top: 0 });
  }

  // Puts text on the clipboard and says so on the button for a moment.
  async function copy(button, text, done = "Copied") {
    const label = button.dataset.label ||= button.textContent;
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch (_) { ok = false; }
    button.textContent = ok ? done : "Couldn’t copy";
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { button.textContent = label; }, 2200);
    return ok;
  }

  // Opens a message in the reader's own mail program. Browsers don't tell when
  // there is none, so the text can also be copied.
  function email(message) {
    const link = h("a", { href: window.StartupNote.mailto(message) });
    document.body.append(link);
    link.click();
    link.remove();
    const text = `${message.to ? `To: ${message.to}\n` : ""}Subject: ${message.subject}\n\n${message.body}`;
    toast("Opening your mail app", "Did nothing open? Copy the text and paste it into a new email.", { label: "Copy text", run: () => { navigator.clipboard.writeText(text).then(() => toast("Copied", "Paste it into a new email."), () => toast("Couldn’t copy", "Your browser didn’t allow it.")); } });
  }
  function emailButton(label, make, cls = "btn btn-sm", attrs = {}) {
    const b = h("button", { type: "button", class: `${cls} mail-btn`, ...attrs }, label);
    b.addEventListener("click", () => email(make()));
    return b;
  }

  // "Save" / "Saved" for one startup; follows changes made elsewhere on the page.
  function saveButton(c, cls = "btn btn-sm") {
    const b = h("button", { type: "button", class: `${cls} save-btn`, dataset: { save: c.id } });
    drawSave(b, c.name);
    b.addEventListener("click", () => {
      const on = !marks.has("saved", c.id);
      marks.set("saved", c.id, on);
      if (on) toast("Saved", `${c.name} is in your list, on this device only.`, { label: "See list", run: () => visit("./?list=saved") });
    });
    return b;
  }
  function drawSave(b, name) {
    const on = marks.has("saved", b.dataset.save);
    if (name) b.dataset.name = name;
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", `${on ? "Saved" : "Save"}: ${b.dataset.name}`);
    b.replaceChildren(h("span", { class: "star", "aria-hidden": "true" }, on ? "★" : "☆"), on ? "Saved" : "Save");
  }
  addEventListener("marks", () => document.querySelectorAll("[data-save]").forEach((b) => drawSave(b)));

  // The country somebody is in, by the clock of their computer, or the one they
  // picked: their own market comes first. Nothing is looked up or sent.
  const ZONES = Object.fromEntries(Object.entries({
    Turkey: "Istanbul", "United Kingdom": "London Belfast", Germany: "Berlin Busingen", France: "Paris", Spain: "Madrid Canary Ceuta", Italy: "Rome",
    Netherlands: "Amsterdam", Belgium: "Brussels", Austria: "Vienna", Switzerland: "Zurich", Sweden: "Stockholm", Norway: "Oslo",
    Denmark: "Copenhagen", Finland: "Helsinki", Ireland: "Dublin", Portugal: "Lisbon Madeira Azores", Poland: "Warsaw", Czechia: "Prague",
    Hungary: "Budapest", Romania: "Bucharest", Bulgaria: "Sofia", Greece: "Athens", Estonia: "Tallinn", Latvia: "Riga",
    Lithuania: "Vilnius", Ukraine: "Kiev Kyiv", Croatia: "Zagreb", Slovenia: "Ljubljana", Slovakia: "Bratislava", Serbia: "Belgrade",
    Luxembourg: "Luxembourg", Malta: "Malta", Cyprus: "Nicosia Famagusta", Israel: "Jerusalem Tel_Aviv", Iceland: "Reykjavik", "United States": "New_York Detroit Chicago Denver Boise Phoenix Los_Angeles Anchorage Honolulu Indianapolis Louisville",
    Canada: "Toronto Montreal Vancouver Edmonton Winnipeg Regina Halifax St_Johns", Mexico: "Mexico_City Monterrey Tijuana Cancun Hermosillo Merida", "Puerto Rico": "Puerto_Rico", Panama: "Panama", Brazil: "Sao_Paulo Fortaleza Recife Bahia Manaus Belem Cuiaba Campo_Grande", Argentina: "Buenos_Aires Cordoba Mendoza",
    Chile: "Santiago", Colombia: "Bogota", Peru: "Lima", Uruguay: "Montevideo", Ecuador: "Guayaquil", China: "Shanghai Urumqi",
    "Hong Kong": "Hong_Kong", Taiwan: "Taipei", Singapore: "Singapore", Japan: "Tokyo", "South Korea": "Seoul", India: "Kolkata Calcutta",
    Pakistan: "Karachi", Bangladesh: "Dhaka", Indonesia: "Jakarta Makassar", Malaysia: "Kuala_Lumpur", Thailand: "Bangkok", Vietnam: "Ho_Chi_Minh Saigon",
    Philippines: "Manila", Mongolia: "Ulaanbaatar", Kazakhstan: "Almaty Aqtobe Qyzylorda", Uzbekistan: "Tashkent Samarkand", Kyrgyzstan: "Bishkek", Azerbaijan: "Baku",
    Georgia: "Tbilisi", Armenia: "Yerevan", "United Arab Emirates": "Dubai", "Saudi Arabia": "Riyadh", Kuwait: "Kuwait", Bahrain: "Bahrain",
    Jordan: "Amman", Lebanon: "Beirut", Egypt: "Cairo", Morocco: "Casablanca", Nigeria: "Lagos", Kenya: "Nairobi",
    Ghana: "Accra", "South Africa": "Johannesburg", Uganda: "Kampala", Tanzania: "Dar_es_Salaam", Ethiopia: "Addis_Ababa", Cameroon: "Douala",
    Senegal: "Dakar", Rwanda: "Kigali", Zambia: "Lusaka", Zimbabwe: "Harare", "Ivory Coast": "Abidjan", Tunisia: "Tunis", Algeria: "Algiers", Qatar: "Qatar", Oman: "Muscat", Iraq: "Baghdad", Iran: "Tehran", "Sri Lanka": "Colombo", Nepal: "Kathmandu Katmandu",
    Cambodia: "Phnom_Penh", Myanmar: "Yangon Rangoon", Tajikistan: "Dushanbe", Belarus: "Minsk", Moldova: "Chisinau", "North Macedonia": "Skopje", "Bosnia and Herzegovina": "Sarajevo", Albania: "Tirane", Montenegro: "Podgorica", Russia: "Moscow Samara Yekaterinburg Novosibirsk",
    "Costa Rica": "Costa_Rica", Guatemala: "Guatemala", "Dominican Republic": "Santo_Domingo", "El Salvador": "El_Salvador", Bolivia: "La_Paz", Paraguay: "Asuncion", Venezuela: "Caracas", Australia: "Sydney Melbourne Brisbane Perth Adelaide Hobart Darwin", "New Zealand": "Auckland",
  }).flatMap(([country, cities]) => cities.split(" ").map((city) => [city, country])));
  const clock = (() => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; return z === "Turkey" ? z : ZONES[z.split("/").pop()] || spoken(); } catch (_) { return ""; } })();
  // A clock that names no country (UTC): then the region of the browser's language,
  // "tr-TR". Not "en-US", which half the world has.
  function spoken() {
    const code = (navigator.languages || [navigator.language]).map((l) => (/^\w{2,3}-(?:\w{4}-)?([A-Z]{2})$/.exec(l) || [])[1]).find((c) => c && c !== "US");
    const name = code ? new Intl.DisplayNames(["en"], { type: "region", fallback: "none" }).of(code) || "" : "";
    return { "Türkiye": "Turkey", "Hong Kong SAR China": "Hong Kong", "Myanmar (Burma)": "Myanmar", "Côte d’Ivoire": "Ivory Coast", "Bosnia & Herzegovina": "Bosnia and Herzegovina" }[name] || name;
  }

  const PICKED = "startups:country";
  const picked = (() => { try { return localStorage.getItem(PICKED) || ""; } catch (_) { return ""; } })();
  const here = picked || clock;
  const pickCountry = (c) => { try { localStorage.setItem(PICKED, c); } catch (_) { /* for this page only */ } dispatchEvent(new CustomEvent("country", { detail: c })); };

  // Who just raised where (docs/near.json, next to the pages), read once a page.
  let nearby = null;
  const everywhere = () => (nearby = nearby || fetch("near.json").then((r) => r.json()).catch(() => ({})));
  const near = () => (here ? everywhere().then((all) => all[here] || null) : Promise.resolve(null));

  // "In Turkey 32": the visitor's own country, one tap away, on a page that can be
  // filtered by country. Follows the list of countries when that is changed.
  function nearButton(select, count) {
    const country = here, n = country ? count(country) : 0;
    const b = h("button", { type: "button", class: "toggle near-btn", hidden: !n, "aria-pressed": "false" }, `In ${country} `, h("small", {}, n.toLocaleString("en")));
    b.sync = () => b.setAttribute("aria-pressed", String(select.value === country));
    b.addEventListener("click", () => { select.value = select.value === country ? "" : country; select.dispatchEvent(new Event("change")); });
    return b;
  }

  // Lower case without accents, so "istanbul" finds "İstanbul".
  const fold = (s) => String(s || "").replace(/ı/g, "i").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // Why a startup fits a fund thesis: ✓ matches, ≈ probably, ? the data doesn't say.
  const FIT_MARK = { yes: ["✓", "Matches"], likely: ["≈", "Probably"], unknown: ["?", "Not known"] };
  const fitReasons = (reasons) => reasons.length > 0 && h("div", { class: "why" }, reasons.map((r) =>
    h("span", { class: `why-${r.state}`, title: `${FIT_MARK[r.state][1]}: ${r.text}` }, h("i", { "aria-hidden": "true" }, FIT_MARK[r.state][0]), r.text)));

  // Logo, or two letters when there is none. Signed CDN links (Plug and Play)
  // stop working after `Expires`: skip those requests.
  function logo(c) {
    const letters = () => h("div", { class: "logo ph", "aria-hidden": "true" }, (c.name || "?").slice(0, 2).toUpperCase());
    const url = safeUrl(c.logo);
    if (!url || /\/missing\.png$/.test(url)) return letters();
    const until = Number(new URL(url).searchParams.get("Expires"));
    if (until > 0 && until * 1000 < Date.now()) return letters();
    const img = h("img", { class: "logo", src: url, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
    img.addEventListener("error", () => img.replaceWith(letters()), { once: true });
    return img;
  }

  // A small menu under a button: [{ label, note, href } or { label, note, run }].
  const SITE = "https://yigitmeteozcan.github.io/startups/";
  let closeMenu = null;
  function menu(button, items) {
    const again = closeMenu && closeMenu.button === button;
    if (closeMenu) closeMenu();
    if (again) return;
    const el = h("div", { class: "menu", role: "menu" }, items.map((x) => {
      const inside = [h("b", {}, x.label), x.note && h("small", {}, x.note)];
      const a = x.href ? h("a", { role: "menuitem", href: x.href, target: x.here ? null : "_blank", rel: "noopener" }, inside) : h("button", { type: "button", role: "menuitem" }, inside);
      a.addEventListener("click", () => { closeMenu(); if (x.run) x.run(); });
      return a;
    }));
    (button.closest("dialog[open]") || document.body).append(el); // a window in front covers the rest of the page
    const r = button.getBoundingClientRect();
    el.style.left = `${Math.max(8, Math.min(r.left, innerWidth - el.offsetWidth - 8))}px`;
    const below = r.bottom + 6 + el.offsetHeight < innerHeight - 90;
    el.style.top = `${Math.max(8, below ? r.bottom + 6 : r.top - 6 - el.offsetHeight)}px`;
    button.setAttribute("aria-expanded", "true");
    const outside = (e) => { if (!el.contains(e.target) && !button.contains(e.target)) closeMenu(); };
    const keys = (e) => {
      const all = [...el.children], i = all.indexOf(document.activeElement);
      if (e.key === "Escape") { closeMenu(); button.focus(); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus(); }
    };
    // A row of buttons that is still settling after a swipe must not close the menu: only a button that moved away does.
    const moved = () => { const now = button.getBoundingClientRect(); if (Math.abs(now.top - r.top) > 24 || Math.abs(now.left - r.left) > 24) closeMenu(); };
    closeMenu = () => {
      el.remove();
      button.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", keys, true);
      removeEventListener("scroll", moved, true);
      closeMenu = null;
    };
    closeMenu.button = button;
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", keys, true);
    addEventListener("scroll", moved, true);
    el.firstChild.focus({ preventScroll: true });
  }

  // Post it: X and LinkedIn open with the text filled in, nothing is sent.
  function shareMenu(button, { text, url }) {
    menu(button, [
      { label: "Post on X", note: "Opens with the text filled in", href: `https://x.com/intent/post?${new URLSearchParams({ text, url })}` },
      { label: "Post on LinkedIn", note: "Opens with the text filled in", href: `https://www.linkedin.com/feed/?${new URLSearchParams({ shareActive: "true", text: `${text}\n\n${url}` })}` },
      { label: "Copy text and link", run: () => navigator.clipboard.writeText(`${text}\n\n${url}`).then(() => toast("Copied", "Text and link are ready to paste."), () => toast("Couldn’t copy", "Your browser didn’t allow it.")) },
      { label: "Copy link only", run: () => navigator.clipboard.writeText(url).then(() => toast("Copied", url), () => toast("Couldn’t copy", "Your browser didn’t allow it.")) },
    ]);
  }

  // "Page 2 of 9" with previous / next buttons.
  function pager(el, page, pages, go) {
    el.hidden = pages <= 1;
    const btn = (label, to, off) => {
      const b = h("button", { type: "button", class: "btn", disabled: off }, label);
      b.addEventListener("click", () => go(to));
      return b;
    };
    el.replaceChildren(btn("← Prev", page - 1, page === 0), h("span", { class: "page-of" }, `Page ${page + 1} of ${pages.toLocaleString("en")}`), btn("Next →", page + 1, page >= pages - 1));
  }

  // Back from a startup, the list is where it was. The lists are drawn after their
  // data is here, too late for the browser's own memory of the place.
  (() => {
    const key = `startups:at:${location.pathname}${location.search}`;
    addEventListener("pagehide", () => { try { sessionStorage.setItem(`startups:at:${location.pathname}${location.search}`, String(Math.round(scrollY))); } catch (_) { /* then from the top */ } });
    const nav = performance.getEntriesByType("navigation")[0];
    let to = 0;
    try { to = nav && nav.type === "back_forward" ? Number(sessionStorage.getItem(key)) || 0 : 0; } catch (_) { /* no memory */ }
    if (to < 200) return;
    const stop = () => { clearInterval(timer); for (const e of ["wheel", "touchstart", "keydown", "mousedown"]) removeEventListener(e, stop); };
    let tries = 0;
    const timer = setInterval(() => {
      if (document.documentElement.scrollHeight - innerHeight >= to) { if (Math.abs(scrollY - to) > 4) scrollTo(0, to); else if (tries > 6) stop(); }
      if (++tries > 40) stop();
    }, 100);
    for (const e of ["wheel", "touchstart", "keydown", "mousedown"]) addEventListener(e, stop, { passive: true });
  })();

  return { $, h, safeUrl, extLink, getJson, euros, paid, joined, at, iso, fmt, roundDay, ago, today, daysFromToday, download, csv, fold, pager, fitReasons, load, provide, marks, toast, visit, copy, saveButton, email, emailButton, logo, menu, shareMenu, here, nearButton, picked, clock, pickCountry, everywhere, near, SITE, DAY };
})();
