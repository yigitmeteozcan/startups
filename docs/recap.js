"use strict";
// "Turkey's startups in 2026": the post investors write by hand every month and
// at the end of the year, counted from the rounds on this page and drawn as one
// picture in this browser. Loans, grants and companies on a stock exchange are
// left out. No "up 40% on last year": how many rounds of a country Tech.eu
// records changes from year to year, so such a line would often be wrong.

(() => {
  const M = typeof module === "object" ? require("./match.js") : window.ThesisMatch;
  // The source is about Europe: what it has from elsewhere is a handful, not a market.
  const EUROPE = new Set(M.REGIONS.Europe);
  const DAY = 86400000;
  const W = 1200, H = 1200;
  const NOT_EQUITY = new Set(["Debt", "Grant"]);
  const LISTED = new Set(["inpost", "imec", "nokia", "ubisoft", "nebius", "polestar", "bicycle therapeutics"]);
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const same = (s) => String(s || "").toLowerCase().trim();

  // [id, words for the title, first day, last day]
  function periods(now = Date.now()) {
    const y = new Date(now).getUTCFullYear(), to = iso(now);
    return [
      ["year", `in ${y}`, `${y}-01-01`, to], ["last", `in ${y - 1}`, `${y - 1}-01-01`, `${y - 1}-12-31`],
      ...[[90, "in the last 90 days"], [30, "in the last 30 days"], [7, "in the last 7 days"]].map(([n, words]) => [String(n), words, iso(now - n * DAY), to]),
    ];
  }

  // Two reports of one round count once, as in src/unique.js.
  function sameRound(o, r) {
    const near = (by) => Math.abs(o.amountEur - r.amountEur) <= by * Math.max(o.amountEur, r.amountEur), both = o.amountEur && r.amountEur;
    if (Math.abs(Date.parse(o.date) - Date.parse(r.date)) > 21 * DAY || (both && !near(0.1))) return false;
    const first = (x) => String(x).toLowerCase().replace(/^the /, "").split(/[^\p{L}\p{N}]+/u)[0];
    const together = (o.investors || []).some((x) => (r.investors || []).some((y) => first(x) === first(y)));
    if ((o.investors || []).length && (r.investors || []).length && !together) return false; // two prizes in one month
    if ((o.stage || "") === (r.stage || "")) return true;
    return !(o.stage && r.stage) && !NOT_EQUITY.has(o.stage) && !NOT_EQUITY.has(r.stage) && ((both && near(0.02)) || together);
  }
  function once(rounds) {
    const by = new Map(), out = new Set();
    for (const r of rounds) {
      const key = same(r.company);
      const twin = (by.get(key) || []).find((o) => sameRound(o, r));
      if (twin && !(r.amountEur && !twin.amountEur) && !(r.stage && !twin.stage && r.amountEur)) continue;
      if (twin) out.delete(twin);
      by.set(key, [...(by.get(key) || []).filter((o) => o !== twin), r]);
      out.add(r);
    }
    return [...out];
  }

  function count(rounds, { country = "", sector = "", period = "year" } = {}, now = Date.now()) {
    const [, when, from, to] = periods(now).find((p) => p[0] === period) || periods(now)[0];
    const list = once(rounds.filter((r) => r.date >= from && r.date <= to && (country ? r.country === country : EUROPE.has(r.country)) && (!sector || r.sectors.includes(sector)) && !NOT_EQUITY.has(r.stage) && !LISTED.has(same(r.company))));
    const known = list.filter((r) => r.amountEur > 0).sort((a, b) => b.amountEur - a.amountEur);
    const top = (values) => { const m = new Map(); for (const v of values) m.set(v, (m.get(v) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); };
    return {
      title: `${sector ? `${sector} in ` : ""}${country || "Europe"}`, when, rounds: list.length, known: known.length,
      sum: known.reduce((n, r) => n + r.amountEur, 0), median: known.length ? known[Math.floor(known.length / 2)].amountEur : 0,
      biggest: known.slice(0, 5), investors: top(list.flatMap((r) => [...new Set(r.investors || [])])).filter((x) => x[1] > 1).slice(0, 3),
      sectors: sector ? [] : top(list.flatMap((r) => r.sectors)).slice(0, 3),
    };
  }

  const names = (pairs) => pairs.map(([k, n]) => `${k} (${n})`).join(", ");
  function post(c, euros) {
    return [
      `${c.title} ${c.when}: ${c.sum ? `${euros(c.sum)} raised in ` : ""}${c.rounds.toLocaleString("en-US")} startup ${c.rounds === 1 ? "round" : "rounds"}.`,
      c.biggest.length && `The biggest:\n${c.biggest.map((r, i) => `${i + 1}. ${r.company}, ${euros(r.amountEur)}${r.stage ? ` (${r.stage})` : ""}`).join("\n")}`,
      c.investors.length && `Most active investors: ${names(c.investors)}`,
      c.sectors.length && `Busiest sectors: ${names(c.sectors)}`,
      "Who did I miss?",
      "Publicly known equity rounds. Data: Tech.eu, CC BY 4.0",
    ].filter(Boolean).join("\n\n");
  }

  // The largest size, up to max, at which a text is no wider than width.
  function fit(ctx, text, weight, max, width, min = 20) {
    let size = max;
    do { ctx.font = `${weight} ${size}px Geist, system-ui, sans-serif`; size -= 2; } while (ctx.measureText(text).width > width && size >= min);
    let cut = text;
    while (cut && ctx.measureText(cut === text ? text : `${cut}…`).width > width) cut = cut.slice(0, -1);
    return cut === text ? text : `${cut.trimEnd()}…`;
  }

  function draw(canvas, c, by, euros) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const text = (s, x, y, color, align = "left") => { ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); };
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#3946f0");
    bg.addColorStop(1, "#0f1870");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    text(fit(ctx, c.title, 500, 84, W - 140), 70, 140, "#fff");
    text(fit(ctx, `Startup rounds ${c.when}`, 400, 34, W - 140), 72, 194, "#c9cfff");
    const facts = [[c.sum ? euros(c.sum) : "–", "raised"], [c.rounds.toLocaleString("en-US"), c.rounds === 1 ? "round" : "rounds"], [c.median ? euros(c.median) : "–", "typical round"]];
    facts.forEach(([big, small], i) => {
      const x = 70 + i * 360;
      text(fit(ctx, big, 500, 86, 330), x, 322, "#fff");
      ctx.font = "400 27px Geist, system-ui, sans-serif";
      text(small, x + 2, 364, "#c9cfff");
    });
    // The biggest rounds, each with a bar as long as it is big.
    const most = c.biggest.length ? c.biggest[0].amountEur : 1;
    ctx.font = "500 26px Geist, system-ui, sans-serif";
    if (c.biggest.length) text("The biggest", 72, 452, "#c9cfff");
    c.biggest.forEach((r, i) => {
      const y = 478 + i * 86;
      ctx.fillStyle = "rgba(255, 255, 255, .1)";
      ctx.fillRect(70, y, W - 140, 72);
      ctx.fillStyle = "rgba(140, 156, 255, .55)";
      ctx.fillRect(70, y, Math.max(8, (W - 140) * (r.amountEur / most)), 72);
      const name = fit(ctx, r.company, 500, 34, 560);
      text(name, 94, y + 48, "#fff");
      const at = 94 + ctx.measureText(name).width + 18;
      ctx.font = "400 24px Geist, system-ui, sans-serif";
      const more = [r.stage, r.sectors[0]].filter(Boolean).join(" · ");
      if (at + ctx.measureText(more).width < W - 270) text(more, at, y + 47, "#dfe3ff");
      ctx.font = "500 34px Geist, system-ui, sans-serif";
      text(euros(r.amountEur), W - 94, y + 48, "#fff", "right");
    });
    [["Most active", c.investors], ["Busiest", c.sectors]].filter(([, l]) => l.length).forEach(([label, l], i) => {
      ctx.font = "500 26px Geist, system-ui, sans-serif";
      text(label, 72, 970 + i * 50, "#c9cfff");
      text(fit(ctx, names(l), 400, 28, W - 330, 18), 244, 970 + i * 50, "#fff");
    });
    ctx.strokeStyle = "rgba(255, 255, 255, .28)";
    ctx.beginPath();
    ctx.moveTo(70, 1078);
    ctx.lineTo(W - 70, 1078);
    ctx.stroke();
    text(fit(ctx, by || "yigitmeteozcan.github.io/startups", 500, 28, 560), 70, 1132, "#fff");
    ctx.font = "400 20px Geist, system-ui, sans-serif";
    text("Publicly known equity rounds. Data: Tech.eu, CC BY 4.0", W - 70, by ? 1118 : 1132, "#c9cfff", "right");
    if (by) text("yigitmeteozcan.github.io/startups", W - 70, 1148, "#c9cfff", "right");
    ctx.textAlign = "left";
  }

  // rounds: data/rounds.json, opened. start: the country, sector and period to begin with.
  async function open(UI, rounds, start = {}) {
    const { h, shareMenu, download, euros, fold, here, copy, SITE } = UI;
    document.querySelector(".recap")?.remove();
    const canvas = h("canvas", { width: W, height: H, role: "img" });
    const select = (label, options, value) => { const s = h("select", { "aria-label": label }, options.map(([v, t]) => h("option", { value: v }, t))); s.value = value; if (s.selectedIndex < 0) s.selectedIndex = 0; return s; };
    const all = periods(), early = new Date().getMonth() === 0;
    const few = new Map();
    for (const r of rounds) if (r.date >= all[1][2]) few.set(r.country, (few.get(r.country) || 0) + 1);
    const countries = [...few].filter(([k, n]) => EUROPE.has(k) && n >= 5).map((x) => x[0]).sort();
    const sectors = [...new Set(rounds.flatMap((r) => r.sectors))].sort();
    const place = select("Country", [["", "All of Europe"], ...countries.map((x) => [x, x])], start.country ?? (countries.includes(here) ? here : ""));
    const sector = select("Sector", [["", "All sectors"], ...sectors.map((x) => [x, x])], start.sector || "");
    const period = select("Period", all.map(([id, words]) => [id, words.replace(/^in (the )?/, "").replace(/^l/, "L")]), start.period || (early ? "last" : "year"));
    const by = h("input", { type: "text", maxlength: "60", autocomplete: "organization", placeholder: "Your name or fund, on the picture (optional)", "aria-label": "Your name or fund, on the picture" });
    const none = h("p", { class: "fc-none", role: "status" });
    const words = h("textarea", { rows: "9", "aria-label": "Text of the post", spellcheck: "false" });
    const save = h("button", { type: "button", class: "btn btn-ink" }, "Save picture");
    const text = h("button", { type: "button", class: "btn" }, "Copy text");
    const share = h("button", { type: "button", class: "btn", "aria-haspopup": "menu" }, "Post it");
    const close = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
    const made = h("div", { class: "rc-made" }, canvas, h("div", { class: "rc-side" }, words, h("div", { class: "fc-acts" }, save, text, share)));
    const box = h("dialog", { class: "pipe recap", "aria-labelledby": "rc-title" }, close, h("h2", { id: "rc-title" }, "Your market in one post"),
      h("p", { class: "pipe-sub" }, "Counted from public rounds, without loans and grants. Change the text as you like."), h("div", { class: "rc-pick" }, place, sector, period, by), none, made);
    let c = null;
    const show = () => {
      c = count(rounds, { country: place.value, sector: sector.value, period: period.value });
      none.textContent = c.rounds < 3 ? `Only ${c.rounds} known ${c.rounds === 1 ? "round" : "rounds"} ${c.when}. Pick a longer time or a larger place.` : "";
      made.hidden = c.rounds < 3;
      if (made.hidden) return;
      words.value = post(c, euros);
      paint();
    };
    const paint = () => { draw(canvas, c, by.value.trim(), euros); canvas.setAttribute("aria-label", post(c, euros)); };
    const file = () => `${fold(`${c.title} ${c.when}`).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;
    const picture = () => new Promise((resolve) => { canvas.toBlob(resolve, "image/png"); });
    const link = () => `${SITE}funding.html?${new URLSearchParams({ recap: period.value, ...(place.value ? { country: place.value } : {}), ...(sector.value ? { sector: sector.value } : {}) })}`;
    save.addEventListener("click", async () => { download(file(), "image/png", await picture()); const was = "Save picture"; save.textContent = "Saved"; setTimeout(() => { save.textContent = was; }, 2200); });
    text.addEventListener("click", () => copy(text, `${words.value}\n${link()}`));
    share.addEventListener("click", async () => {
      const files = [new File([await picture()], file(), { type: "image/png" })];
      // Phones hand the picture itself to the app somebody picks.
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files, text: `${words.value}\n${link()}` }); } catch (_) { /* closed */ }
      } else shareMenu(share, { text: words.value, url: link() });
    });
    for (const s of [place, sector, period]) s.addEventListener("change", show);
    by.addEventListener("input", paint);
    close.addEventListener("click", () => box.close());
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => box.remove());
    document.body.append(box);
    try { await document.fonts.load("500 40px Geist"); } catch (_) { /* the fallback font */ }
    show();
    box.showModal();
  }

  const api = { periods, once, count, post, open };
  if (typeof module === "object") module.exports = api; else window.Recap = api;
})();
