"use strict";
// Trends page. On top a deal is compared with the rounds of the last 12 months
// (data/benchmarks.json, read by bench.js); below, data/trends.json, counted by
// src/trends.js. Every chart has a hover readout and the same numbers as a table.

(() => {
  const { $, h, load, euros, extLink, shareMenu, SITE } = window.UI;
  const B = window.RoundBench;
  const M = window.ThesisMatch;
  const LABEL = new Map(M.THEMES.map((t) => [t.id, t.label]));
  const accel = (id) => (id === "all" ? "All accelerators" : M.ACCELERATOR_NAMES[id] || id);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const YEAR = { Joined: "joined", Founded: "were founded", "Joined or founded": "joined or were founded" };
  const monthName = (m) => `${MONTHS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
  const n = (x) => x.toLocaleString("en-US");
  const pct = (x) => (x == null ? "–" : `${x > 0 && x < 1 ? "<1" : Math.round(x)}%`);
  const change = (now, before) => (now != null && before ? Math.round((now / before - 1) * 100) : null);
  const signed = (x, unit) => `${x > 0 ? "+" : x < 0 ? "−" : "±"}${Math.abs(x)}${unit}`;
  const sum = (list) => list.reduce((a, b) => a + b, 0);

  const NS = "http://www.w3.org/2000/svg";
  function s(tag, attrs = {}, ...kids) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
    el.append(...kids.flat().filter((k) => k != null && k !== false));
    return el;
  }

  let data = null;
  let source = "all";
  let country = "all";
  let measure = "rounds"; // "rounds" | "eur"
  let year = null;        // the cohort year under the pointer, in every small chart

  // ── Shared pieces ───────────────────────────────────────────────────────────
  const tip = h("div", { class: "tip", hidden: true, role: "status" });
  document.body.append(tip);
  function showTip(rows, title, x, y) {
    tip.replaceChildren(h("span", {}, title), ...rows.map(([value, label, key]) => h("div", {}, key && h("i", { class: `key ${key}` }), h("b", {}, value), label && ` ${label}`)));
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2))}px`;
    tip.style.top = `${y - r.height - 12 < 44 ? y + 18 : y - r.height - 12}px`;
  }
  const hideTip = () => { tip.hidden = true; };
  addEventListener("scroll", hideTip, { passive: true });

  function table(head, rows) {
    return h("div", { class: "t-scroll", tabindex: "0" }, h("table", { class: "t-table" },
      h("thead", {}, h("tr", {}, head.map((x) => h("th", { scope: "col" }, x)))),
      h("tbody", {}, rows.map((r) => h("tr", {}, r.map((x, i) => h(i ? "td" : "th", i ? {} : { scope: "row" }, x == null ? "–" : String(x))))))));
  }
  function card(cls, title, sub, chart, asTable, note) {
    const more = h("details", { class: "t-more" }, h("summary", {}, "Show the numbers"));
    more.addEventListener("toggle", () => { if (more.open && more.children.length === 1) more.append(asTable()); });
    return h("section", { class: `t-card ${cls}` }, h("h3", {}, title), sub && h("p", { class: "t-sub" }, sub), chart, note && h("p", { class: "t-note" }, note), more);
  }
  // Draws a chart at the width it really has, so its text stays readable on a
  // phone, and again when that width changes.
  function fluid(draw) {
    const box = h("div", { class: "t-fluid" });
    let was = 0;
    new ResizeObserver(() => {
      const w = Math.round(box.clientWidth);
      if (!w || w === was) return;
      was = w;
      box.replaceChildren(draw(w));
    }).observe(box);
    return box;
  }
  const legend = (items) => h("div", { class: "t-legend" }, items.map(([key, label]) => h("span", {}, h("i", { class: `key ${key}` }), label)));

  // Moves through a chart's columns with the arrow keys, like the pointer does.
  function stepper(svg, count, show) {
    let at = count - 1;
    svg.addEventListener("focus", () => { if (svg.matches(":focus-visible")) show(at); });
    svg.addEventListener("blur", () => show(null));
    svg.addEventListener("keydown", (e) => {
      const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      at = Math.min(count - 1, Math.max(0, to));
      show(at);
    });
  }

  // ── Headline numbers ────────────────────────────────────────────────────────
  function headline() {
    const { cohorts } = data;
    const all = cohorts.sources.all;
    const last = lastYear(all);
    const share = (id, i) => (all.tagged[i] ? (all.themes[id][i] / all.tagged[i]) * 100 : null);
    const same = cohorts.steady || { themes: {}, years: [] };
    const ai = same.themes.ai || [share("ai", last), share("ai", last - 5)];
    const abroad = same.outsideUs;
    const tile = (value, label, foot, href) => h("a", { class: "t-tile", href }, h("b", {}, value), h("span", {}, label), h("small", {}, foot));
    $("stats").replaceChildren(...[
      tile(pct(ai[0]), `of the ${cohorts.years[last]} startups say they work on AI`, `${pct(ai[1])} in ${cohorts.years[last - 5]}, same accelerators`, "thesis.html?thesis=sector.ai"),
      abroad && tile(pct(abroad.now), "of new startups here are outside the US", `${pct(abroad.before)} five years earlier, same accelerators`, "./?view=globe"),
    ].filter(Boolean));
  }
  // The last full 12 months against the 12 before; the running month is left out.
  function window12(c) {
    const full = data.europe.months.length - 1;
    const w = (list) => [sum(list.slice(full - 12, full)), sum(list.slice(full - 24, full - 12))];
    return { rounds: w(c.rounds), eur: w(c.eur) };
  }
  function lastYear(c) {
    for (let i = c.tagged.length - 1; i >= 0; i--) if (c.tagged[i] >= data.cohorts.minCohort) return i;
    return 0;
  }

  // ── Sectors: one small chart per sector, all on the same scale ──────────────
  let panels = [];
  const shares = (c, id) => c.tagged.map((t, i) => (t >= data.cohorts.minCohort && c.themes[id] ? (c.themes[id][i] / t) * 100 : null));

  function sectors() {
    const { years, sources } = data.cohorts;
    const c = sources[source];
    const last = lastYear(c);
    const first = c.tagged.findIndex((t) => t >= data.cohorts.minCohort);
    const back = Math.max(first, last - 5);
    const rows = Object.keys(c.themes).map((id) => ({ id, label: LABEL.get(id), mine: shares(c, id), all: shares(sources.all, id) }))
      .map((r) => ({ ...r, now: r.mine[last] ?? 0, then: r.mine[back] ?? 0 }));
    const shown = [...rows].sort((a, b) => b.now - a.now).slice(0, 12);
    const max = Math.ceil(Math.max(...shown.flatMap((r) => [...r.mine, ...(source === "all" ? [] : r.all)]).filter((x) => x != null)) / 10) * 10;
    const moved = [...rows].map((r) => ({ ...r, d: Math.round(r.now) - Math.round(r.then) })).sort((a, b) => b.d - a.d);
    const say = (list) => list.map((r) => `${r.label} (${signed(r.d, " points")})`).join(", ");
    const up = moved.filter((r) => r.d > 0).slice(0, 3);
    const down = moved.filter((r) => r.d < 0).reverse().slice(0, 3);

    panels = shown.map((r) => panel(r, { years, first, last, back, max }));
    const grid = h("div", { class: "t-small" }, panels.map((p) => p.el));
    grid.addEventListener("pointerleave", () => setYear(null));
    return card("t-wide", "What the startups work on", [
      up.length > 0 && `Up most since ${years[back]}: ${say(up)}. `,
      down.length > 0 && `Down most: ${say(down)}.`,
    ].filter(Boolean).join(""), [
      source !== "all" && legend([["k-accent", accel(source)], ["k-quiet", "All accelerators"]]), grid,
    ], () => table(["Sector", ...years.slice(first, last + 1)], rows.sort((a, b) => b.now - a.now).map((r) => [r.label, ...r.mine.slice(first, last + 1).map(pct)])),
    `Share of the startups that ${YEAR[M.yearLabel(source)]} each year. A sector counts when ${source === "all" ? "the accelerator" : accel(source)} lists it or the startup’s own description says so, and a startup can be in several. Every chart runs from 0 to ${max}%.${source === "all" && data.cohorts.steady && data.cohorts.steady.themes.ai ? ` The list of accelerators isn’t the same every year: within the ${data.cohorts.steady.accelerators.length} that have both years, AI went from ${pct(data.cohorts.steady.themes.ai[1])} to ${pct(data.cohorts.steady.themes.ai[0])}.` : ""} Startups rewrite their descriptions, so older ones may sound more like AI than they were.`);
  }

  function panel(r, { years, first, last, back, max }) {
    const W = 220, H = 92, L = 6, R = 10, T = 8, B = 18;
    const x = (i) => L + ((i - first) / Math.max(1, last - first)) * (W - L - R);
    const y = (v) => T + (1 - v / max) * (H - T - B);
    const line = (list) => {
      let d = "";
      list.forEach((v, i) => { if (v != null && i >= first && i <= last) d += `${d && list[i - 1] != null ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`; });
      return d;
    };
    const dot = s("circle", { r: 4.5, class: "m-dot" });
    const rule = s("line", { y1: T - 4, y2: H - B, class: "m-rule" });
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" },
      s("line", { x1: L, x2: W - R, y1: y(0), y2: y(0), class: "m-axis" }),
      s("line", { x1: L, x2: W - R, y1: y(max / 2), y2: y(max / 2), class: "m-grid" }),
      source !== "all" && s("path", { d: line(r.all), class: "m-line m-quiet" }),
      rule, s("path", { d: line(r.mine), class: "m-line" }), dot,
      s("text", { x: L, y: H - 4, class: "m-text" }, String(years[first])), s("text", { x: W - R, y: H - 4, class: "m-text", "text-anchor": "end" }, String(years[last])));
    const value = h("b");
    const when = h("small");
    const d = Math.round(r.now) - Math.round(r.then);
    const params = new URLSearchParams({ thesis: M.toParam({ themes: [r.id], ...(source === "all" ? {} : { accelerators: [source] }) }) });
    const el = h("a", { class: "t-panel", href: `thesis.html?${params}`, "aria-label": `${r.label}: ${pct(r.now)} in ${years[last]}, ${pct(r.then)} in ${years[back]}. See the startups.` },
      h("span", { class: "t-name" }, r.label), h("span", { class: "t-value" }, value, when), svg);
    const at = (i) => {
      const k = i == null || r.mine[i] == null ? last : i;
      const v = r.mine[k] ?? 0;
      dot.setAttribute("cx", x(k)); dot.setAttribute("cy", y(v));
      rule.setAttribute("x1", x(k)); rule.setAttribute("x2", x(k));
      rule.setAttribute("visibility", i == null ? "hidden" : "visible");
      value.textContent = pct(v);
      when.textContent = i == null ? `${signed(d, "")} since ${years[back]}` : `${years[k]}${source !== "all" && r.all[k] != null ? `, all ${pct(r.all[k])}` : ""}`;
    };
    at(null);
    svg.addEventListener("pointermove", (e) => {
      const b = svg.getBoundingClientRect();
      const px = ((e.clientX - b.left) / b.width) * W;
      setYear(Math.min(last, Math.max(first, first + Math.round(((px - L) / (W - L - R)) * (last - first)))));
    });
    return { el, at };
  }
  function setYear(i) {
    if (i === year) return;
    year = i;
    for (const p of panels) p.at(i);
  }

  // ── Countries: share now against five years earlier ─────────────────────────
  function countries() {
    const { now, before, sources } = data.cohorts;
    const c = sources[source].countries;
    const rows = c.list.map(([k, a, b]) => ({ k, a, b, now: c.now ? (a / c.now) * 100 : 0, before: c.before ? (b / c.before) * 100 : 0 }));
    const span = ([a, b]) => `${a}–${String(b).slice(2)}`;
    // One country can hold most of an accelerator: name it, and chart the rest.
    const big = rows[0] && rows[0].now > 40 ? rows.shift() : null;
    const shown = rows.slice(0, 10);
    const max = Math.max(5, Math.ceil(Math.max(...shown.flatMap((r) => [r.now, r.before]), 0)));
    const list = h("ul", { class: "t-dumb" }, shown.map((r) => {
      const at = (v) => `${(v / max) * 100}%`;
      const old = h("i", { class: "d-old" });
      const cur = h("i", { class: "d-now" });
      const bar = h("i", { class: "d-bar" });
      old.style.left = at(r.before);
      cur.style.left = at(r.now);
      bar.style.left = at(Math.min(r.now, r.before));
      bar.style.width = at(Math.abs(r.now - r.before));
      const params = new URLSearchParams({ country: r.k, yearFrom: now[0], ...(source === "all" ? {} : { source }) });
      const li = h("li", {}, h("a", { href: `./?${params}` }, r.k), h("span", { class: "d-track" }, h("span", {}, bar, c.before > 0 && old, cur)), h("b", {}, one(r.now)));
      li.addEventListener("pointermove", (e) => showTip([[one(r.now), `${span(now)}, ${n(r.a)} startups`, "k-accent"], ...(c.before > 0 ? [[one(r.before), `${span(before)}, ${n(r.b)} startups`, "k-quiet"]] : [])], r.k, e.clientX, e.clientY));
      li.addEventListener("pointerleave", hideTip);
      return li;
    }));
    return card("", "Where they come from", big ? `${big.k}: ${pct(big.now)} of startups that ${YEAR[M.yearLabel(source)]} in ${span(now)}, ${c.before > 0 ? `${pct(big.before)} in ${span(before)}` : "no earlier cohorts"}. The next ten:` : `Share of startups that ${YEAR[M.yearLabel(source)]} in ${span(now)}, by country.`,
      [legend([["k-accent k-dot", span(now)], ...(c.before > 0 ? [["k-quiet k-dot", span(before)]] : [])]), list],
      () => table(["Country", span(now), "Share", span(before), "Share"], c.list.map(([k, a, b]) => [k, n(a), one(c.now ? (a / c.now) * 100 : 0), n(b), c.before ? one((b / c.before) * 100) : "–"])),
      source === "all" && data.cohorts.steady && data.cohorts.steady.outsideUs && `Only the ${data.cohorts.steady.outsideUs.accelerators.length} accelerators with cohorts in both periods: a new one on the list would move a country without anything having changed.`);
  }
  const one = (x) => `${x >= 10 ? Math.round(x) : Math.round(x * 10) / 10}%`;

  // ── Outcomes: what became of each Y Combinator cohort ───────────────────────
  function outcomes() {
    const o = data.outcomes;
    const total = o.years.map((_, i) => o.exited[i] + o.active[i] + o.closed[i]);
    const chart = fluid((W) => {
    const H = 250, L = 36, R = 2, T = 10, B = 24;
    const step = (W - L - R) / o.years.length;
    const bw = Math.min(24, step - 2);
    const y = (v) => T + (1 - v) * (H - T - B);
    const cols = o.years.map((yr, i) => {
      if (!total[i]) return null;
      const x = L + step * i + (step - bw) / 2;
      const e = o.exited[i] / total[i], c = o.closed[i] / total[i];
      const seg = (from, to, cls) => { const a = y(to) + (to < 1 ? 1 : 0), b = y(from) - (from > 0 ? 1 : 0); return b - a > 0.3 && s("rect", { x, y: a, width: bw, height: b - a, class: cls }); };
      return s("g", { class: "m-col" }, seg(0, e, "f-accent"), seg(e, 1 - c, "f-rest"), seg(1 - c, 1, "f-closed"), s("rect", { x: L + step * i, y: T, width: step, height: H - T - B, class: "m-hit" }));
    });
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "t-chart", role: "img", tabindex: "0", "aria-label": "Share of each Y Combinator cohort that was sold or listed, is still going, or closed. Use the arrow keys to read each year." },
      [0, 0.5, 1].map((v) => s("g", {}, s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? "m-grid" : "m-axis" }), s("text", { x: L - 6, y: y(v) + 4, class: "m-text", "text-anchor": "end" }, `${v * 100}%`))),
      cols.filter(Boolean),
      o.years.map((yr, i) => (yr % 5 === 0 || i === o.years.length - 1) && !(yr % 5 === 0 && o.years.length - 1 - i < 2 && i !== o.years.length - 1) && (i === o.years.length - 1 ? s("text", { x: W - R, y: H - 6, class: "m-text", "text-anchor": "end" }, String(yr)) : s("text", { x: L + step * (i + 0.5), y: H - 6, class: "m-text", "text-anchor": "middle" }, String(yr)))));
    const show = (i, x, yy) => {
      cols.forEach((c, k) => c && c.classList.toggle("is-on", k === i));
      if (i == null || !total[i]) { hideTip(); return; }
      const b = svg.getBoundingClientRect();
      showTip([["closed", "k-closed"], ["active", "k-rest"], ["exited", "k-accent"]].map(([k, key]) => [pct((o[k][i] / total[i]) * 100), `${{ exited: "sold or listed", active: "still going", closed: "closed" }[k]} (${n(o[k][i])})`, key]), `Cohorts of ${o.years[i]}, ${n(total[i])} startups`, x ?? b.left + ((L + step * (i + 0.5)) / W) * b.width, yy ?? b.top + 40);
    };
    pointer(svg, W, (px) => Math.floor((px - L) / step), o.years.length, show);
    return svg;
    });
    const old = o.years.map((yr, i) => i).filter((i) => o.years[i] <= o.years[o.years.length - 1] - 10 && o.years[i] > o.years[o.years.length - 1] - 15);
    const share = (k) => (sum(old.map((i) => o[k][i])) / Math.max(1, sum(old.map((i) => total[i])))) * 100;
    return card("", "What became of Y Combinator’s startups", old.length ? `Of those that joined in ${o.years[old[0]]}–${String(o.years[old[old.length - 1]]).slice(2)}, ${pct(share("exited"))} were sold or listed and ${pct(share("closed"))} closed.` : "",
      [legend([["k-accent k-box", "Sold or listed"], ["k-rest k-box", "Still going"], ["k-closed k-box", "Closed"]]), chart],
      () => table(["Year", "Startups", "Sold or listed", "Still going", "Closed"], o.years.map((yr, i) => [yr, n(total[i]), n(o.exited[i]), n(o.active[i]), n(o.closed[i])]).filter((r) => r[1] !== "0")),
      "Status as published by Y Combinator, the only accelerator here that says for each startup whether it closed.");
  }

  // The column under the pointer, from anywhere in the chart.
  function pointer(svg, W, indexOf, count, show) {
    svg.addEventListener("pointermove", (e) => {
      const b = svg.getBoundingClientRect();
      const i = indexOf(((e.clientX - b.left) / b.width) * W);
      show(i >= 0 && i < count ? i : null, e.clientX, e.clientY);
    });
    svg.addEventListener("pointerleave", () => show(null));
    stepper(svg, count, (i) => show(i));
  }

  // ── Europe ──────────────────────────────────────────────────────────────────
  const place = () => (country === "all" ? "Europe" : country);
  function nice(v) {
    const p = 10 ** Math.floor(Math.log10(v));
    return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((x) => x >= v);
  }
  function months() {
    const e = data.europe;
    const c = e.countries[country];
    const list = c[measure];
    const show1 = (v) => (measure === "eur" ? euros(v) || "€0" : n(v));
    const chart = fluid((W) => {
    const H = 260, L = 46, R = 2, T = 14, B = 24;
    const max = nice(Math.max(...list, 1));
    const step = (W - L - R) / list.length;
    const bw = Math.min(24, step - 2);
    const y = (v) => T + (1 - v / max) * (H - T - B);
    const cols = list.map((v, i) => {
      const x = L + step * i + (step - bw) / 2;
      const top = y(v);
      const cut = Math.min(5, bw / 2, (y(0) - top) / 2);
      return s("g", { class: "m-col" },
        v > 0 && s("path", { d: `M${x},${y(0)}V${top}H${x + bw - cut}L${x + bw},${top + cut}V${y(0)}Z`, class: e.months[i] === e.partial ? "f-part" : "f-accent" }),
        s("rect", { x: L + step * i, y: T, width: step, height: H - T - B, class: "m-hit" }));
    });
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "t-chart", role: "img", tabindex: "0", "aria-label": `${measure === "eur" ? "Money raised" : "Funding rounds"} in ${place()} per month. Use the arrow keys to read each month.` },
      [0, max / 2, max].map((v) => s("g", {}, s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? "m-grid" : "m-axis" }), s("text", { x: L - 7, y: y(v) + 4, class: "m-text", "text-anchor": "end" }, measure === "eur" ? (v ? euros(v) : "0") : Number.isInteger(v) ? n(v) : ""))),
      cols,
      e.months.map((m, i) => m.endsWith("-01") && s("text", { x: L + step * i + (step - bw) / 2, y: H - 6, class: "m-text" }, m.slice(0, 4))));
    pointer(svg, W, (px) => Math.floor((px - L) / step), list.length, (i, x, yy) => {
      cols.forEach((g, k) => g.classList.toggle("is-on", k === i));
      if (i == null) { hideTip(); return; }
      const b = svg.getBoundingClientRect();
      showTip([[n(c.rounds[i]), c.rounds[i] === 1 ? "round" : "rounds"], [euros(c.eur[i]) || "€0", "disclosed"]], `${monthName(e.months[i])}${e.months[i] === e.partial ? ", so far" : ""}`, x ?? b.left + ((L + step * (i + 0.5)) / W) * b.width, yy ?? b.top + 40);
    });
    return svg;
    });
    const w = window12(c)[measure];
    const d = change(...w);
    return card("t-wide", measure === "eur" ? `Money raised in ${place()}` : `Funding rounds in ${place()}`,
      `${show1(w[0])} in the last 12 full months${d == null ? "" : `, ${signed(d, "%")} on the 12 before`}.`, chart,
      () => table(["Month", "Rounds", "Disclosed"], e.months.map((m, i) => [monthName(m) + (m === e.partial ? ", so far" : ""), n(c.rounds[i]), euros(c.eur[i]) || "–"]).reverse()),
      ["The light column is this month so far. ", measure === "eur" ? "Only rounds with a public amount count; one very large round can lift a month." : "Recent months still grow a little as rounds are reported late."]);
  }

  // ── The deal: where an amount stands among the rounds like it ───────────────
  let bench = null;
  const deal = { stage: "Seed", sector: "", country: "", eur: 4e6 };
  const SHORT = { "Pre-Seed": "pre-seed", Seed: "seed" };
  const kind = (w) => [w.stage ? `${SHORT[w.stage] || w.stage} rounds` : "rounds", w.sector && `in ${w.sector}`, w.country ? `in ${w.country}` : "in Europe"].filter(Boolean).join(" ");
  const money = (x) => euros(x < 1e6 ? Number(x.toPrecision(2)) : x);

  function answer() {
    const f = B.like(bench, deal);
    if (!f) return card("t-wide", "Too few rounds like this", "Try another stage.", null, () => table(["Rounds"], []));
    const share = B.standing(f.list, deal.eur), word = B.verdict(share);
    const than = share > 45 && share < 55 ? "Right in the middle" : share >= 50 ? `Bigger than ${share}%` : `Smaller than ${100 - share}%`;
    const say = `${money(deal.eur)} is ${word}${word === "normal" ? "" : " for this"}.`;
    const wide = f.dropped.length ? ` ${f.asked ? `Only ${f.asked}` : "No"} ${f.asked === 1 ? "round fits" : f.asked ? "rounds fit" : "round fits"} all of it, so ${f.dropped.length === 2 ? "sector and country are" : `the ${f.dropped[0]} is`} left out here.` : "";
    const p = new URLSearchParams({ period: "365", ...(f.used.stage ? { stage: f.used.stage } : {}), ...(f.used.sector ? { sector: f.used.sector } : {}), ...(f.used.country ? { country: f.used.country } : {}), sort: "amount" });
    const share1 = h("button", { type: "button", class: "btn btn-ink", "aria-haspopup": "menu" }, "Share");
    share1.addEventListener("click", () => shareMenu(share1, { url: `${SITE}trends.html${location.search}`, text: `${money(deal.eur)}: ${than.toLowerCase()} of the ${n(f.count)} ${kind(f.used)} in the last 12 months. The middle one is ${money(f.mid)}.` }));
    const fact = (label, value, foot) => h("div", {}, h("span", {}, label), h("b", {}, value), foot && h("small", {}, foot));
    const d = f.before && change(f.mid, f.before);
    return h("section", { class: "t-card t-wide deal-card" },
      h("h3", { class: "deal-say", role: "status", "aria-live": "polite" }, h("b", { class: `deal-word is-${share < 25 ? "low" : share > 75 ? "high" : "mid"}` }, say), ` ${than} of the ${n(f.count)} ${kind(f.used)} in the last 12 months.${wide}`),
      fluid((W) => spread(f, W)),
      h("p", { class: "t-note" }, "Each column is a size, the shaded part holds the half in the middle. Rounds with a public amount; loans and grants are left out."),
      h("div", { class: "deal-facts" },
        fact("A quarter is below", money(f.low)),
        fact("The middle one", money(f.mid), d == null ? "" : d === 0 ? "same as the year before" : `${signed(d, "%")} on the year before`),
        fact("A quarter is above", money(f.high))),
      h("div", { class: "deal-go" }, h("a", { class: "btn", href: `funding.html?${p}` }, `See the ${n(f.count)} rounds and more`), share1));
  }

  // The rounds as columns, each twice as wide in money as the last, ours marked.
  function spread(f, W) {
    const H = 190, L = 4, R = 4, T = 34, Bt = 24, step = 0.25;
    const at = (v) => Math.log2(v / 1e5) / step / 4;
    const lo = Math.floor(Math.min(at(B.quantile(f.list, 0.01)), at(deal.eur)) * 4) / 4, hi = Math.ceil(Math.max(at(B.quantile(f.list, 0.99)), at(deal.eur)) * 4 + 0.01) / 4;
    const count = Math.max(1, Math.round((hi - lo) * 2)), bins = Array(count).fill(0);
    const bin = (v) => Math.min(count - 1, Math.max(0, Math.floor((at(v) - lo) * 2)));
    for (const v of f.list) bins[bin(v)]++;
    const x = (v) => L + ((Math.min(hi, Math.max(lo, at(v))) - lo) / (hi - lo)) * (W - L - R);
    const max = Math.max(...bins), bw = (W - L - R) / count, y = (v) => T + (1 - v / max) * (H - T - Bt);
    const mine = bin(deal.eur), from = (i) => 1e5 * 2 ** ((lo + i / 2) * 4 * step);
    const cols = bins.map((v, i) => s("g", { class: "m-col" },
      v > 0 && s("rect", { x: L + bw * i + 1, y: y(v), width: Math.max(1, bw - 2), height: y(0) - y(v), class: i === mine ? "f-accent" : "f-part" }),
      s("rect", { x: L + bw * i, y: T, width: bw, height: H - T - Bt, class: "m-hit" })));
    const ticks = [1e5, 3e5, 1e6, 3e6, 1e7, 3e7, 1e8, 3e8, 1e9].filter((v) => at(v) > lo && at(v) < hi && x(v) > 18 && x(v) < W - 22);
    const px = x(deal.eur), side = px > W - 60 ? "end" : px < 60 ? "start" : "middle";
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "t-chart", role: "img", tabindex: "0", "aria-label": `${n(f.count)} rounds by size, with ${money(deal.eur)} marked. Use the arrow keys to read each column.` },
      s("rect", { x: x(f.low), y: T, width: Math.max(1, x(f.high) - x(f.low)), height: H - T - Bt, class: "d-half" }),
      s("line", { x1: L, x2: W - R, y1: y(0), y2: y(0), class: "m-axis" }), cols,
      s("line", { x1: px, x2: px, y1: T - 12, y2: y(0), class: "d-mark" }), s("text", { x: px, y: T - 18, class: "d-label", "text-anchor": side }, money(deal.eur)),
      ticks.map((v) => s("text", { x: x(v), y: H - 6, class: "m-text", "text-anchor": "middle" }, money(v))));
    pointer(svg, W, (p) => Math.floor((p - L) / bw), count, (i, cx, cy) => {
      cols.forEach((g, k) => g.classList.toggle("is-on", k === i));
      if (i == null) { hideTip(); return; }
      const b = svg.getBoundingClientRect();
      showTip([[n(bins[i]), bins[i] === 1 ? "round" : "rounds"]], `${money(from(i))} to ${money(from(i + 1))}`, cx ?? b.left + ((L + bw * (i + 0.5)) / W) * b.width, cy ?? b.top + 30);
    });
    return svg;
  }

  // The middle round of the stage, year by year, with the half in between as a band.
  function history() {
    const stage = deal.stage || "Seed", rows = bench.years[stage] || [];
    const [first, last] = [rows[0], rows[rows.length - 1]];
    const chart = fluid((W) => {
      const H = 230, L = 46, R = 14, T = 12, Bt = 24, max = nice(Math.max(...rows.map((r) => r[4])));
      const x = (i) => L + (i / Math.max(1, rows.length - 1)) * (W - L - R), y = (v) => T + (1 - v / max) * (H - T - Bt);
      const path = (k) => rows.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(r[k]).toFixed(1)}`).join("");
      const dot = s("circle", { r: 4.5, class: "m-dot", cx: x(rows.length - 1), cy: y(last[3]) });
      const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "t-chart", role: "img", tabindex: "0", "aria-label": `Middle ${stage} round per year. Use the arrow keys to read each year.` },
        [0, max / 2, max].map((v) => s("g", {}, s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? "m-grid" : "m-axis" }), s("text", { x: L - 7, y: y(v) + 4, class: "m-text", "text-anchor": "end" }, v ? money(v) : "0"))),
        s("path", { d: `${path(4)}${[...rows].map((r, i) => i).reverse().map((i) => `L${x(i).toFixed(1)},${y(rows[i][2]).toFixed(1)}`).join("")}Z`, class: "d-half" }),
        s("path", { d: path(3), class: "m-line" }), dot,
        rows.map((r, i) => (i % 2 === (rows.length - 1) % 2 || W > 420) && s("text", { x: x(i), y: H - 6, class: "m-text", "text-anchor": i === rows.length - 1 ? "end" : "middle" }, String(r[0]))));
      pointer(svg, W, (p) => Math.round(((p - L) / (W - L - R)) * (rows.length - 1)), rows.length, (i, cx, cy) => {
        const k = i == null ? rows.length - 1 : i;
        dot.setAttribute("cx", x(k)); dot.setAttribute("cy", y(rows[k][3]));
        if (i == null) { hideTip(); return; }
        const b = svg.getBoundingClientRect(), r = rows[i];
        showTip([[money(r[3]), "the middle one", "k-accent"], [`${money(r[2])} to ${money(r[4])}`, "half of them"]], `${r[0]}, ${n(r[1])} rounds`, cx ?? b.left + (x(i) / W) * b.width, cy ?? b.top + 40);
      });
      return svg;
    });
    const name = SHORT[stage] || stage;
    return card("", `Is a ${name} round getting bigger?`, first && last ? `The middle one was ${money(first[3])} in ${first[0]} and is ${money(last[3])} in ${last[0]}.` : "", chart,
      () => table(["Year", "Rounds", "A quarter below", "Middle", "A quarter above"], rows.map((r) => [r[0], n(r[1]), money(r[2]), money(r[3]), money(r[4])]).reverse()), "All of Europe. The band holds the half of the rounds in the middle.");
  }

  // How many come back: a VC's question about its own portfolio.
  function again() {
    const stage = bench.next.some((x) => x.stage === deal.stage) ? deal.stage : "Seed", rows = bench.next.filter((x) => x.stage === stage);
    const up = bench.stages[bench.stages.indexOf(stage) + 1], gap = bench.gaps[up], last = rows[rows.length - 1], name = SHORT[stage] || stage;
    const max = Math.max(...rows.map((r) => r.again24), 1);
    const list = h("ul", { class: "t-bars" }, rows.map((r) => {
      const bar = h("i", {});
      bar.style.width = `${(r.again24 / max) * 100}%`;
      const li = h("li", {}, h("span", {}, String(r.year)), h("span", { class: "b-track" }, bar, h("b", {}, `${r.again24}%`)));
      li.addEventListener("pointermove", (ev) => showTip([[`${r.again24}%`, "raised again within two years"], [`${r.next24}%`, `had a round called ${up}`]], `${n(r.startups)} startups with a first ${name} round in ${r.year}`, ev.clientX, ev.clientY));
      li.addEventListener("pointerleave", hideTip);
      return li;
    }));
    return card("", `How many raise again after ${name === "seed" || name === "pre-seed" ? name : `a ${name}`}?`, `${last.again24}% of the class of ${last.year} within two years.${gap ? ` Startups that raised a ${up} lately had waited ${gap.months} months since their ${name} round, in the middle.` : ""}`,
      list, () => table(["Year", "Startups", "Raised again in 24 months", `${up} in 24 months`, `${up} in 36 months`], rows.map((r) => [r.year, n(r.startups), `${r.again24}%`, `${r.next24}%`, r.next36 == null ? "–" : `${r.next36}%`]).reverse()),
      `Counted from rounds that were announced. Many of them have no stage name, so “${up}” is the lowest it can be.`);
  }

  function reports() {
    const show = (x, unit) => (unit === "eur" ? money(x) : unit === "months" ? `${x} months` : `${x}%`);
    return h("section", { class: "t-card t-wide" }, h("h3", {}, "Can you trust these numbers?"),
      h("p", { class: "t-sub" }, `The same questions, answered by others and by our ${n(bench.rounds)} rounds.`),
      h("div", { class: "t-scroll", tabindex: "0" }, h("table", { class: "t-table t-reports" },
        h("thead", {}, h("tr", {}, ["", "They say", "We count", "Who says it"].map((x) => h("th", { scope: "col" }, x)))),
        h("tbody", {}, bench.reports.map((r) => h("tr", {}, h("th", { scope: "row" }, r.what), h("td", {}, r.said || show(r.theirs, r.unit)), h("td", {}, h("b", {}, show(r.ours, r.unit))), h("td", {}, extLink(r.url, r.by))))))),
      h("p", { class: "t-note" }, "Ours are a little higher on size, because small rounds make the news less often, and a little lower on the next stage, because some rounds are announced without a stage name. Their figures are quoted from the linked articles."));
  }

  function drawBench() {
    hideTip();
    $("bench").replaceChildren(...[answer(), history(), again(), window.Tips.inline(["hours", "scout"]), reports()].filter(Boolean));
  }

  // ── Accelerators side by side ───────────────────────────────────────────────
  function board(list) {
    const link = (a, params, text) => h("a", { href: `./?${new URLSearchParams({ source: a.source, ...params })}` }, text);
    return h("div", { class: "t-scroll", tabindex: "0" }, h("table", { class: "t-table t-board" },
      h("thead", {}, h("tr", {}, ["Accelerator", "Startups", "Unicorns", "Exits", "Exit rate", "Countries"].map((x) => h("th", { scope: "col" }, x)))),
      h("tbody", {}, list.map((a) => h("tr", {}, h("th", { scope: "row" }, link(a, {}, a.label)), h("td", {}, n(a.companies)), h("td", {}, a.unicorns ? link(a, { isUnicorn: 1 }, n(a.unicorns)) : "–"), h("td", {}, a.exits ? link(a, { isExit: 1 }, n(a.exits)) : "–"), h("td", {}, a.exits ? `${a.exitRate}%` : "–"), h("td", {}, n(a.countries)))))));
  }

  // ── Page ────────────────────────────────────────────────────────────────────
  function drawCohorts() { year = null; hideTip(); $("cohorts").replaceChildren(...[sectors(), countries(), outcomes()].filter(Boolean)); }
  function drawEurope() { hideTip(); $("europe").replaceChildren(months()); }
  function readUrl() {
    const p = new URLSearchParams(location.search);
    source = data.cohorts.sources[p.get("source")] ? p.get("source") : "all";
    country = data.europe && data.europe.countries[p.get("country")] ? p.get("country") : "all";
    measure = p.get("show") === "money" ? "eur" : "rounds";
    $("source").value = source;
    $("country").value = country;
    readDeal(p);
    for (const [id, m] of [["m-rounds", "rounds"], ["m-eur", "eur"]]) $(id).setAttribute("aria-pressed", String(m === measure));
  }
  // Seed, any sector, all of Europe, €4M is where the page starts, and is not written.
  function readDeal(p) {
    const has = (id, v) => (v && [...$(id).options].some((o) => o.value === v) ? v : "");
    Object.assign(deal, { stage: p.get("stage") === "any" ? "" : has("stage", p.get("stage")) || "Seed", sector: has("sector", p.get("sector")), country: has("land", p.get("land")), eur: Math.min(5e9, Math.max(5e4, Number(p.get("eur")) * 1e6 || 4e6)) });
    $("stage").value = deal.stage; $("sector").value = deal.sector; $("land").value = deal.country;
    if (Number($("amount").value) * 1e6 !== deal.eur) $("amount").value = String(deal.eur / 1e6);
  }
  function writeUrl() {
    const p = new URLSearchParams({ ...(deal.stage === "Seed" ? {} : { stage: deal.stage || "any" }), ...(deal.sector ? { sector: deal.sector } : {}), ...(deal.country ? { land: deal.country } : {}), ...(deal.eur === 4e6 ? {} : { eur: String(deal.eur / 1e6) }), ...(source === "all" ? {} : { source }), ...(country === "all" ? {} : { country }), ...(measure === "eur" ? { show: "money" } : {}) });
    window.history.replaceState(null, "", `${location.pathname}${String(p) ? `?${p}` : ""}`);
  }
  const option = (v, text) => h("option", { value: v }, text);
  $("source").addEventListener("change", (e) => { source = e.target.value; writeUrl(); drawCohorts(); });
  $("country").addEventListener("change", (e) => { country = e.target.value; writeUrl(); drawEurope(); });
  for (const [id, m] of [["m-rounds", "rounds"], ["m-eur", "eur"]]) $(id).addEventListener("click", () => { measure = m; writeUrl(); readUrl(); drawEurope(); });

  // A new stage starts from its own middle round: €4M says nothing about a Series C.
  for (const [id, k] of [["stage", "stage"], ["sector", "sector"], ["land", "country"]]) $(id).addEventListener("change", (e) => {
    deal[k] = e.target.value;
    if (k === "stage") { const f = B.like(bench, deal); deal.eur = f ? Number(f.mid.toPrecision(2)) : deal.eur; $("amount").value = String(deal.eur / 1e6); }
    writeUrl(); drawBench();
  });
  let typing;
  $("amount").addEventListener("input", () => {
    clearTimeout(typing);
    const v = Number(String($("amount").value).replace(",", ".")) * 1e6;
    if (v >= 5e4 && v <= 5e9) typing = setTimeout(() => { deal.eur = v; writeUrl(); drawBench(); }, 160);
  });
  $("deal").addEventListener("submit", (e) => { e.preventDefault(); $("amount").blur(); });

  const here = new URLSearchParams(location.search);
  load("benchmarks.json").then((d) => {
    bench = d;
    $("stage").append(...d.stages.map((k) => option(k, k)));
    $("sector").append(...d.sectors.map((k) => option(k, k)));
    $("land").append(...[...d.countries].sort().map((k) => option(k, k)));
    readDeal(here);
    drawBench();
  }).catch((err) => { $("bench").replaceChildren(h("div", { class: "loading" }, "Couldn’t load the rounds", h("small", {}, `${err.message}. Check your connection and refresh the page.`))); });
  load("trends.json").then((d) => {
    data = d;
    $("source").replaceChildren(...Object.keys(d.cohorts.sources).map((k) => option(k, accel(k))));
    if (d.europe) $("country").replaceChildren(...Object.keys(d.europe.countries).map((k) => option(k, k === "all" ? "All of Europe" : k)));
    readUrl();
    headline();
    drawCohorts();
    if (d.europe) drawEurope(); else $("eu").hidden = true;
  }).catch((err) => { $("cohorts").replaceChildren(h("div", { class: "loading" }, "Couldn’t load the trends", h("small", {}, `${err.message}. Check your connection and refresh the page.`))); $("eu").hidden = true; $("stats").hidden = true; });
  load("leaderboard.json").then((d) => $("board").replaceChildren(board(d.accelerators))).catch(() => { $("side").hidden = true; });
})();
