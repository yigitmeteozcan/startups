"use strict";
// "Check your list": somebody pastes the startups of their own pipeline and sees
// what is known about each: raised, bought, closed, hiring. The matching is in
// lookup.js. Everything happens in this browser: the list is compared here, with
// the same files every other page loads, and no request says what was in it.

(() => {
  const { $, h, load, copy, toast, marks, saveButton, euros, fmt, joined, at, iso, DAY } = window.UI;
  const L = window.Lookup;
  const NAMES = window.ThesisMatch.ACCELERATOR_NAMES;
  const KEY = "startups:check"; // the last list, in this browser only
  const PASTED = "startups:pasted"; // handed over from another page of this site
  const SHOW = 60;
  // Names with something to tell, for a first look. test/lookup.test.js checks that they still do.
  const EXAMPLE = "Preply\nhydrosat.com\nThread\nPlanGrid\nTaktile\nIntenseye\nOverstory\nRaycast\nAtlas\nStripe\nGranter.ai\nA startup nobody knows yet";

  let header = null, rows = [], more = 0, finder = null, since = null, only = "", shown = SHOW, example = false, turn = 0;

  // ── What to say ─────────────────────────────────────────────────────────────
  const HOW = { website: "Same website", name: "Same name", "old name": "By an old name" };
  const WHY = {
    name: "Several startups have this name.", website: "Several startups share this website.", "old name": "Somebody used to be called this.", "similar name": "Close to your spelling.",
    "one letter off": "One letter off.", "name, other website": "Same name, but with another website.", "name, no website here": "Same name. We have no website to compare.",
  };
  const labels = (c) => [...new Set([c.source, ...(c.alsoIn || [])])].map((s) => NAMES[s] || s);
  const facts = (c) => [labels(c).join(", "), joined(c), c.country].filter(Boolean).join(" · ");
  const page = (c) => `startup.html?${new URLSearchParams({ id: c.id })}`;
  const month = (d) => fmt(d, { day: undefined });
  const roundText = (r) => [euros(r.amountEur), r.stage || (r.amountEur ? "" : "Round")].filter(Boolean).join(" ");
  // What would count as news the next time the same list is checked.
  const mark = (c) => [c.status || "", c.acquirer || "", ((c.rounds || [])[0] || {}).date || "", ["parked", "down"].includes(c.websiteStatus) ? 1 : 0].join("|");

  // ── Checking ────────────────────────────────────────────────────────────────
  async function check(text, { mine = true } = {}) {
    const run = ++turn;
    const read = L.parse(text);
    if (!read.rows.length) { $("text").focus(); toast("Nothing to check yet", "Paste names or websites, one per line."); return; }
    ({ header, rows, more } = read);
    example = !mine;
    only = ""; shown = SHOW; since = null;
    $("go").disabled = true;
    $("report").hidden = false;
    $("said").textContent = example ? "Loading an example…" : `Checking ${rows.length.toLocaleString("en")} ${rows.length === 1 ? "line" : "lines"}…`;
    $("chips").replaceChildren(); $("results").replaceChildren(); $("rest").replaceChildren(); $("acts").hidden = true;
    try {
      finder = finder || L.index(await load("list.json", window.Whole.open));
      if (run !== turn) return;
      for (const r of rows) Object.assign(r, finder(r));
      if (rows.some((r) => r.state === "none")) await elsewhere(rows.filter((r) => r.state === "none"));
      if (run !== turn) return;
      const before = kept();
      if (mine && before && before.seen) since = before;
      draw();
      if (mine) keep(text);
    } catch (err) {
      $("said").replaceChildren("Couldn’t load the startups. ", h("small", {}, `${err.message}. Check your connection and press the button again.`));
    } finally { $("go").disabled = false; }
  }

  // In no portfolio: maybe it raised in Europe, or has an office in a technopark.
  async function elsewhere(list) {
    const [raised, parks] = await Promise.all([load("raised.json").catch(() => []), load("technoparks.json").catch(() => ({ parks: [], companies: [] }))]);
    const rounds = new Map(raised.map((r) => [L.tight(r[0]), r]));
    const names = new Map(parks.parks.map((p) => [p.id, p.name]));
    const inPark = new Map();
    for (const c of parks.companies) { inPark.set(L.tight(c.name), c); const s = window.StartupFind.siteOf(c.website); if (s) inPark.set(s, c); }
    for (const r of list) {
      const key = L.tight(r.name || r.site.split(".")[0]);
      const round = key.length > 2 && rounds.get(key), park = (r.site && inPark.get(r.site)) || (r.name && key.length > 2 && inPark.get(key));
      if (round) r.round = { name: round[0], date: round[1], amountEur: round[2], stage: round[3], country: round[4] };
      if (park) r.park = { name: park.name, parks: park.parks.map((p) => names.get(p)).filter(Boolean).join(" and ") };
    }
  }

  // ── This browser's memory ───────────────────────────────────────────────────
  function kept() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } }
  function keep(text) {
    const seen = Object.fromEntries(rows.filter((r) => r.c).map((r) => [r.c.id, mark(r.c)]));
    // Checked twice on one day: compare with the day before, not with an hour ago.
    const was = kept(), today = iso(Date.now());
    const value = was && was.at === today && was.text === text ? { ...was, seen: { ...seen, ...was.seen } } : { text: text.slice(0, 200000), at: today, seen };
    try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (_) { /* full or private */ }
    $("forget").hidden = !kept();
  }
  $("forget").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch (_) { /* private window */ }
    $("text").value = ""; $("forget").hidden = true; $("text").focus({ preventScroll: true });
    check(EXAMPLE, { mine: false });
    toast("Forgotten", "Your list is gone from this browser.");
  });

  // ── Showing it ──────────────────────────────────────────────────────────────
  const isNews = (r) => Boolean(since && r.c && since.seen[r.c.id] !== undefined && since.seen[r.c.id] !== mark(r.c));
  const kinds = (r) => (r.c ? L.signals(r.c).map((s) => s.kind) : r.round && Date.now() - at(r.round.date) <= 365 * DAY ? ["raised"] : []);
  const VIEWS = [["", "All", () => true], ["news", "New since last time", isNews], ...L.SIGNALS.map(([k, label]) => [k, label, (r) => kinds(r).includes(k)]),
    ["ask", "Which one is it?", (r) => r.state === "ask"], ["none", "Not in our data", (r) => r.state === "none" && !r.round && !r.park]];
  const WEIGHT = { raised: 6, sold: 5, gone: 4, soon: 3, hiring: 2 };
  const weight = (r) => (isNews(r) ? 20 : 0) + (r.state === "ask" ? 1.5 : r.state === "none" ? (r.round || r.park ? 1.2 : 0) + Math.max(0, ...kinds(r).map((k) => WEIGHT[k])) : 1 + Math.max(0, ...kinds(r).map((k) => WEIGHT[k])));

  function sentence() {
    const n = (k) => rows.filter(VIEWS.find((v) => v[0] === k)[2]).length;
    const known = rows.filter((r) => r.state === "found" || r.round || r.park).length;
    const news = [[n("raised"), "raised in the last year"], [n("sold"), (x) => (x === 1 ? "was bought or listed" : "were bought or listed")], [n("gone"), (x) => (x === 1 ? "is gone" : "are gone")], [n("ask"), (x) => (x === 1 ? "needs your eye" : "need your eye")]]
      .filter(([x]) => x).map(([x, t]) => `${x} ${typeof t === "function" ? t(x) : t}`);
    return `${example ? `For example, ${rows.length} names.` : `We know ${known === rows.length ? "all" : known.toLocaleString("en")} of ${rows.length.toLocaleString("en")}.`}${news.length ? ` ${news.join(", ")}.` : ""}`;
  }

  function draw() {
    $("said").replaceChildren(sentence(), more ? h("small", {}, `The first ${L.MAX.toLocaleString("en")} lines were checked, ${more.toLocaleString("en")} were left out.`) : since && !rows.some(isNews) ? h("small", {}, `Nothing new since ${fmt(since.at)}.`) : example ? h("small", {}, "This is what you get. Paste your own list above.") : "");
    $("chips").replaceChildren(...VIEWS.map(([k, label, test]) => {
      const count = rows.filter(test).length;
      if (!count || (k && count === rows.length && k !== "news")) return null;
      const b = h("button", { type: "button", class: "toggle", "aria-pressed": String(only === k), dataset: { view: k } }, k === "news" ? `New since ${fmt(since.at, { year: undefined })}` : label, h("b", {}, count.toLocaleString("en")));
      b.addEventListener("click", () => { only = only === k ? "" : k; shown = SHOW; draw(); });
      return b;
    }).filter(Boolean));
    $("acts").hidden = example;
    const mine = rows.filter((r) => r.c && !marks.has("saved", r.c.id)).length;
    $("btn-save").hidden = !mine;
    $("btn-save").textContent = `Save all ${mine.toLocaleString("en")}`;
    const list = rows.filter(VIEWS.find((v) => v[0] === only)[2]).map((r, i) => [weight(r), i, r]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[2]);
    $("results").replaceChildren(h("table", { class: "ck" }, h("thead", {}, h("tr", {}, ["Your list", "Startup", "What is known", "Last round", ""].map((t) => h("th", { scope: "col" }, t || h("span", { class: "sr-only" }, "Save"))))), h("tbody", {}, list.slice(0, shown).map(line))));
    const left = list.length - shown;
    const next = left > 0 && h("button", { type: "button", class: "btn" }, `Show ${Math.min(left, 200).toLocaleString("en")} more`);
    if (next) next.addEventListener("click", () => { shown += 200; draw(); });
    const lost = rows.filter((r) => r.state === "none" && !r.round && !r.park).length;
    $("rest").replaceChildren(...[next, lost > 0 && !example && h("p", { class: "ck-lost" }, `${lost.toLocaleString("en")} ${lost === 1 ? "name is" : "names are"} not in here. This page knows 32 accelerators and rounds in Europe, not every startup. `,
      h("a", { "data-full": "", href: "https://cal.com/paperfinch/demo?utm_source=startup-portfolios&utm_medium=check", target: "_blank", rel: "noopener", "aria-haspopup": "dialog" }, "The full Paperfinch works from your own inbox and pipeline →"))].filter(Boolean));
  }

  function line(r) {
    const td = (label, cls, ...inside) => h("td", { class: cls, "data-label": label }, ...inside);
    const typed = td("Your list", "ck-you", h("span", {}, r.text), r.name && r.site ? h("small", {}, r.site) : "");
    if (r.state === "found") {
      const c = r.c, round = (c.rounds || [])[0], said = L.signals(c);
      return h("tr", { class: isNews(r) ? "is-new" : null }, typed,
        td("Startup", "ck-who", h("a", { href: page(c) }, c.name), isNews(r) && h("span", { class: "badge b-new" }, "new"), h("small", { title: HOW[r.how] || "You picked it" }, facts(c)), !["website", "name"].includes(r.how) && h("small", { class: "ck-how" }, HOW[r.how] || "You picked it")),
        td("What is known", "ck-what", said.length ? said.map((s) => h("span", { class: `badge ck-${s.kind}` }, s.text)) : h("span", { class: "quiet" }, c.status === "active" ? "Active, nothing new" : "Nothing new")),
        td("Last round", "ck-round", round ? [h("span", {}, roundText(round)), h("small", {}, [month(round.date), (round.investors || []).slice(0, 2).join(", ")].filter(Boolean).join(" · "))] : h("span", { class: "quiet" }, "–")),
        td("", "ck-act", saveButton(c)));
    }
    if (r.state === "ask") {
      const pick = (c) => {
        const b = h("button", { type: "button", class: "ck-pick" }, h("b", {}, c.name), h("small", {}, [facts(c), window.StartupFind.siteOf(c.website)].filter(Boolean).join(" · ")));
        b.addEventListener("click", () => { Object.assign(r, { state: "found", how: "picked", c }); draw(); remember(); });
        return b;
      };
      const no = h("button", { type: "button", class: "ck-pick ck-no" }, "None of these");
      no.addEventListener("click", () => { Object.assign(r, { state: "none", options: [] }); draw(); });
      return h("tr", { class: "ck-ask" }, typed, h("td", { colspan: "4", "data-label": "Which one is it?" }, h("p", {}, h("b", {}, r.options.length > 1 ? "Which one is it?" : "Is it this one?"), ` ${WHY[r.how] || ""}`), h("div", { class: "ck-picks" }, r.options.map(pick), no)));
    }
    const search = `https://www.google.com/search?${new URLSearchParams({ q: `${r.text} startup` })}`;
    const told = r.round ? h("a", { href: `funding.html?${new URLSearchParams({ q: r.round.name })}` }, r.round.name) : r.park ? h("a", { href: `parks.html?${new URLSearchParams({ q: r.park.name })}` }, r.park.name) : h("span", { class: "quiet" }, "Not in our data");
    return h("tr", { class: "ck-none" }, typed,
      td("Startup", "ck-who", told, h("small", {}, r.round ? ["In no accelerator here", r.round.country].filter(Boolean).join(" · ") : r.park ? `Office at ${r.park.parks}` : h("a", { href: search, target: "_blank", rel: "noopener" }, "Look it up"))),
      td("What is known", "ck-what", kinds(r).includes("raised") ? h("span", { class: "badge ck-raised" }, "Raised") : h("span", { class: "quiet" }, "–")),
      td("Last round", "ck-round", r.round ? [h("span", {}, roundText(r.round)), h("small", {}, month(r.round.date))] : h("span", { class: "quiet" }, "–")), td("", "ck-act", ""));
  }
  // A line answered by hand belongs to the list too.
  function remember() { const was = kept(); if (example || !was) return; for (const r of rows) if (r.c && was.seen[r.c.id] === undefined) was.seen[r.c.id] = mark(r.c); try { localStorage.setItem(KEY, JSON.stringify(was)); } catch (_) { /* full or private */ } }

  // ── Taking it along: their own columns first, ours behind ───────────────────
  function table() {
    const wide = Math.max(1, ...rows.map((r) => r.cells.length));
    const own = header ? [...header, ...Array(Math.max(0, wide - header.length)).fill("")] : wide === 1 ? ["Your list"] : Array.from({ length: wide }, (_, i) => `Your column ${i + 1}`);
    const head = [...own, "Match", "Startup", "Accelerators", "Joined", "Country", "Status", "What is known", "Last round", "Last round (EUR)", "Last round date", "Investors", "Team size", "Founders", "Website", "Page"];
    return [head, ...rows.map((r) => {
      const c = r.c, round = c ? (c.rounds || [])[0] : r.round;
      const match = c ? (HOW[r.how] || "Picked by you").toLowerCase() : r.state === "ask" ? `unsure: ${r.options.map((o) => `${o.name} (${facts(o)})`).join(" / ")}` : r.round ? "in no accelerator here, a round under this name" : r.park ? `office at ${r.park.parks}` : "not found";
      return [...Array.from({ length: wide }, (_, i) => r.cells[i] || ""), match, c ? c.name : (r.round || r.park || {}).name || "", c ? labels(c).join("; ") : "", c ? joined(c) : "", (c || r.round || {}).country || "", (c && c.status) || "", c ? L.signals(c).map((s) => s.text).join("; ") : "",
        round ? round.stage || "" : "", (round && round.amountEur) || "", round ? round.date : "", round ? (round.investors || []).join("; ") : "", (c && (c.teamSize || c.teamSizeRange)) || "", c ? (c.founders || []).map((f) => f.name).join("; ") : "", (c && c.website) || r.site || "", c ? new URL(page(c), location.href).href : ""];
    })];
  }
  $("btn-export").addEventListener("click", () => {
    const [head, ...lines] = table(), own = head.length - 15, used = new Map();
    const name = (x) => { const n = (used.get(x) || 0) + 1; used.set(x, n); return n > 1 ? `${x} ${n}` : x; };
    window.Export.open({ page: "check", file: "checked-list", noun: ["row", "rows"], all: lines, columns: head.map((x, i) => [name(x || `Your column ${i + 1}`), (r) => r[i], i < own ? "Yours" : "What we know"]) });
  });
  const flat = (v) => { const s = String(v ?? "").replace(/\s+/g, " ").trim(); return /^[=+\-@]/.test(s) ? `'${s}` : s; };
  $("btn-copy").addEventListener("click", (e) => copy(e.currentTarget, table().map((r) => r.map(flat).join("\t")).join("\n"), "Copied, paste it in a sheet"));
  $("btn-save").addEventListener("click", () => {
    const list = rows.filter((r) => r.c && !marks.has("saved", r.c.id)).map((r) => r.c.id);
    for (const id of list) marks.set("saved", id, true);
    draw();
    toast(`Saved ${list.length.toLocaleString("en")}`, "Today tells you when one of them raises or makes the news. On this device only.", { label: "Undo", run: () => { for (const id of list) marks.set("saved", id, false); draw(); } });
  });

  // ── Getting it in ───────────────────────────────────────────────────────────
  const fill = (text) => { $("text").value = text; };
  const go = (text, opts) => check(text, opts).then(() => { if (rows.length) $("report").scrollIntoView({ block: "start", behavior: "smooth" }); });
  $("go").addEventListener("click", () => go($("text").value));
  $("text").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go($("text").value); } });
  $("text").addEventListener("focus", () => load("list.json", window.Whole.open).catch(() => {}), { once: true });
  async function readFile(file) {
    if (!file) return;
    if (/\.(xlsx?|numbers|ods|pdf)$/i.test(file.name)) { toast("This page reads CSV and text", "In your sheet: File, Download, CSV. Or select the column, copy, and paste it here."); return; }
    if (file.size > 5e6) { toast("That file is too big", "Up to 5 MB. Paste only the column with the names."); return; }
    const text = await file.text();
    fill(text.slice(0, 400000));
    go(text);
  }
  $("file").addEventListener("change", (e) => { readFile(e.target.files[0]); e.target.value = ""; });
  for (const type of ["dragover", "drop"]) $("text").addEventListener(type, (e) => { if (!e.dataTransfer || ![...e.dataTransfer.types].includes("Files")) return; e.preventDefault(); if (type === "drop") readFile(e.dataTransfer.files[0]); });

  let handed = "";
  try { handed = sessionStorage.getItem(PASTED) || ""; sessionStorage.removeItem(PASTED); } catch (_) { /* private window */ }
  const last = kept();
  $("forget").hidden = !last;
  if (handed) { fill(handed); go(handed); }
  else if (last && last.text && !new URLSearchParams(location.search).has("example")) { fill(last.text); check(last.text); }
  else check(EXAMPLE, { mine: false }); // what you get, before anybody has typed a thing
})();
