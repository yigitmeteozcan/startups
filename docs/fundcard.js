"use strict";
// One picture about one investor: where it is at home, what it has done, what
// became of it, and what kind of investor that makes it. Counted from public
// rounds in Europe (data/investors.json, which only holds complete records). The
// picture is drawn in this browser.

(() => {
  const M = typeof module === "object" ? require("./match.js") : window.ThesisMatch;
  const W = 1200, H = 675;
  const label = (id) => (M.THEMES.find((x) => x.id === id) || { label: id }).label;
  const percent = (n, of) => Math.max(1, Math.round((n / of) * 100));
  const num = (n) => n.toLocaleString("en-US");

  // The first one that fits, the rarest first. What it backs: since 2024.
  function kind(f) {
    const [sector, inSector] = f.themes[0] || ["", 0];
    const [country, inCountry] = f.countries[0] || ["", 0];
    const staged = f.stages.reduce((n, s) => n + s[1], 0);
    const stage = (...ids) => f.stages.reduce((n, s) => n + (ids.includes(s[0]) ? s[1] : 0), 0);
    const [again, old] = f.raisedNext || [0, 0];
    if (old >= 10 && again / old >= 0.45) return ["The kingmaker", `${again} of the ${old} startups it first backed over a year ago have raised another round since.`];
    if (f.all.exits >= 10 && f.all.exits / f.all.startups >= 0.15) return ["The exit artist", `${f.all.exits} of its ${f.all.startups} startups in Europe were bought or went public.`];
    if (f.lastYear >= 30) return ["The marathon runner", `${f.lastYear} rounds in the last 12 months. That is one every ${Math.max(1, Math.round(365 / f.lastYear))} days.`];
    if (f.accelerated / f.rounds >= 0.4) return ["The accelerator’s friend", `${f.accelerated} of its ${f.rounds} rounds since 2024 went to startups from an accelerator.`];
    if (f.countries.length >= 8 && inCountry / f.rounds < 0.4) return ["The traveller", `Rounds in ${f.countries.length} countries since 2024, and no country has more than ${percent(inCountry, f.rounds)}%.`];
    if (staged >= 5 && stage("series-b", "growth") / staged >= 0.5) return ["The heavyweight", `${stage("series-b", "growth")} of its ${staged} rounds with a known stage since 2024 were Series B or later.`];
    if (f.rounds >= 5 && inSector / f.rounds >= 0.6) return ["The specialist", `${percent(inSector, f.rounds)}% of its rounds since 2024 were in ${label(sector)}.`];
    if (staged >= 5 && stage("pre-seed", "seed") / staged >= 0.75) return ["The early bird", `${stage("pre-seed", "seed")} of its ${staged} rounds with a known stage since 2024 were seed or earlier.`];
    if (f.rounds >= 5 && inCountry / f.rounds >= 0.8) return ["The local hero", `${percent(inCountry, f.rounds)}% of its rounds since 2024 were in ${country}.`];
    return ["The all-rounder", `${f.themes.length} sectors and ${f.countries.length} ${f.countries.length === 1 ? "country" : "countries"} since 2024.`];
  }

  const host = (f) => { try { return new URL(f.home.website).host.replace(/^www\./, ""); } catch (_) { return ""; } };
  const place = (f) => [...new Set([f.home.city, f.home.country])].join(", ");

  // Four numbers, then up to three lines of names.
  function facts(f, euros) {
    const d = f.lastYear - f.yearBefore;
    return [
      [num(f.all.rounds), `rounds in Europe since ${f.all.since}`],
      [num(f.lastYear), d ? `in the last 12 months, ${d > 0 ? "up" : "down"} from ${f.yearBefore}` : "in the last 12 months, like the year before"],
      f.medianEur ? [euros(f.medianEur), "usual size of its rounds"] : [num(f.all.startups), "startups backed in Europe"],
      f.all.exits ? [num(f.all.exits), f.all.exits === 1 ? "startup bought or public" : "startups bought or public"] : [`${percent(f.themes[0][1], f.rounds)}%`, `in ${label(f.themes[0][0])}, its first sector`],
    ];
  }
  const lists = (f) => [
    ["Backs now", [...f.themes.slice(0, 3).map(([k, n]) => `${label(k)} ${percent(n, f.rounds)}%`), ...f.countries.slice(0, 2).map(([k, n]) => `${k} ${percent(n, f.rounds)}%`)]],
    f.biggest && ["Best funded", f.biggest.slice(0, 5).map(([n]) => n)],
    f.exits ? ["Exits", f.exits.slice(0, 4).map(([n, y, by]) => `${n} (${by ? `${by}, ` : ""}${y})`)] : f.with.length > 1 && ["Often with", f.with.slice(0, 4).map(([n]) => n)],
  ].filter(Boolean);

  const post = (f) => {
    const [name, why] = kind(f);
    return `${f.name} is “${name}”.\n\n${why}\n${num(f.all.rounds)} rounds in Europe since ${f.all.since}${f.all.exits > 1 ? `, ${f.all.exits} exits` : ""}. #${num(f.rank)} by rounds since 2024.\n\nWhich one is your fund?`;
  };

  // The largest size, up to max, at which a text is no wider than width.
  function fit(ctx, text, weight, max, width, min = 20) {
    let size = max;
    do { ctx.font = `${weight} ${size}px Geist, system-ui, sans-serif`; size -= 2; } while (ctx.measureText(text).width > width && size >= min);
    if (ctx.measureText(text).width <= width) return text;
    let cut = text;
    while (cut && ctx.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1);
    return `${cut.trimEnd()}…`;
  }

  function draw(canvas, f, euros) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const [type, why] = kind(f);
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#3946f0");
    bg.addColorStop(1, "#0f1870");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const text = (s, x, y, color) => { ctx.fillStyle = color; ctx.fillText(s, x, y); };
    const line = (y) => { ctx.strokeStyle = "rgba(255, 255, 255, .28)"; ctx.beginPath(); ctx.moveTo(64, y); ctx.lineTo(W - 64, y); ctx.stroke(); };
    ctx.font = "500 22px Geist, system-ui, sans-serif";
    ctx.textAlign = "right";
    text(`#${num(f.rank)} in Europe by rounds since 2024`, W - 64, 82, "#c9cfff");
    ctx.textAlign = "left";
    text(fit(ctx, f.name, 500, 54, 640, 28), 64, 92, "#fff");
    text(fit(ctx, `${place(f)}  ·  ${host(f)}`, 400, 25, 1070), 64, 134, "#c9cfff");
    text(fit(ctx, type, 500, 84, 1070), 60, 232, "#fff");
    text(fit(ctx, why, 400, 28, 1070), 64, 280, "#dfe3ff");
    line(316);
    const list = facts(f, euros), wide = (W - 128) / list.length;
    list.forEach(([big, small], i) => {
      text(fit(ctx, big, 500, 50, wide - 24, 20), 64 + i * wide, 376, "#fff");
      text(fit(ctx, small, 400, 19, wide - 18, 15), 64 + i * wide, 408, "#c9cfff");
    });
    line(438);
    lists(f).forEach(([what, names], i) => {
      ctx.font = "400 22px Geist, system-ui, sans-serif";
      text(what, 64, 482 + i * 42, "#c9cfff");
      // Whole names only: the last ones go before one is cut.
      const all = [...names], room = W - 128 - 160;
      ctx.font = "500 21px Geist, system-ui, sans-serif";
      while (all.length > 1 && ctx.measureText(all.join("  ·  ")).width > room) all.pop();
      text(fit(ctx, all.join("  ·  "), 500, 21, room, 18), 224, 482 + i * 42, "#fff");
    });
    ctx.font = "500 20px Geist, system-ui, sans-serif";
    text("yigitmeteozcan.github.io/startups", 64, 634, "#fff");
    ctx.font = "400 17px Geist, system-ui, sans-serif";
    ctx.textAlign = "right";
    text("Announced rounds in Europe. Source: Tech.eu, CC BY 4.0", W - 64, 634, "#c9cfff");
    ctx.textAlign = "left";
  }

  // UI: window.UI. funds: data/investors.json. name: the fund to start with, or "".
  async function open(UI, funds, name) {
    const { h, shareMenu, download, euros, fold, SITE } = UI;
    document.querySelector(".fundcard")?.remove();
    const canvas = h("canvas", { width: W, height: H, role: "img" });
    const input = h("input", { type: "search", list: "fund-names", autocomplete: "off", placeholder: "Type your fund’s name", "aria-label": "Your fund" });
    const names = h("datalist", { id: "fund-names" });
    const none = h("p", { class: "fc-none", role: "status" });
    const save = h("button", { type: "button", class: "btn btn-ink" }, "Save picture");
    const share = h("button", { type: "button", class: "btn", "aria-haspopup": "menu" }, "Share");
    const close = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
    const acts = h("div", { class: "fc-acts" }, save, share);
    const box = h("dialog", { class: "pipe fundcard", "aria-labelledby": "fc-title" }, close, h("h2", { id: "fc-title" }, "What kind of fund are you?"),
      h("p", { class: "pipe-sub" }, "One card, counted from announced rounds in Europe. Only investors whose record is complete have one."), input, names, none, canvas, acts);
    let fund = null;
    const called = (f) => [f.name, ...(f.alsoWritten || [])].map(fold);
    const find = (q) => funds.find((f) => called(f).includes(q)) || (q.length > 2 && funds.find((f) => called(f).some((n) => n.startsWith(q)))) || null;
    const show = () => {
      const q = fold(input.value.trim());
      const hits = q ? funds.filter((f) => called(f).some((n) => n.includes(q))) : funds;
      names.replaceChildren(...hits.slice(0, 12).map((f) => h("option", { value: f.name })));
      const found = q ? find(q) : funds[0];
      none.textContent = q && !found ? "No card yet. We only draw one when we know the home, the website and at least ten rounds in Europe." : "";
      canvas.hidden = acts.hidden = !found;
      if (!found) return;
      fund = found;
      draw(canvas, fund, euros);
      canvas.setAttribute("aria-label", `${fund.name}, ${place(fund)}: ${kind(fund).join(". ")} ${facts(fund, euros).map((x) => x.join(" ")).join(", ")}. ${lists(fund).map(([k, v]) => `${k}: ${v.join(", ")}`).join(". ")}`);
    };
    const file = () => `fund-card-${fold(fund.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fund"}.png`;
    const picture = () => new Promise((resolve) => { canvas.toBlob(resolve, "image/png"); });
    save.addEventListener("click", async () => { download(file(), "image/png", await picture()); save.textContent = "Saved, add it to your post"; setTimeout(() => { save.textContent = "Save picture"; }, 2500); });
    share.addEventListener("click", async () => {
      const url = `${SITE}investors.html?${new URLSearchParams({ card: fund.name })}`, text = post(fund);
      const files = [new File([await picture()], file(), { type: "image/png" })];
      // Phones hand the picture itself to the app somebody picks.
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files, text: `${text}\n${url}` }); } catch (_) { /* closed */ }
      } else shareMenu(share, { text, url });
    });
    input.addEventListener("input", show);
    close.addEventListener("click", () => box.close());
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => box.remove());
    document.body.append(box);
    input.value = name || "";
    try { await document.fonts.load("500 40px Geist"); } catch (_) { /* the fallback font */ }
    show();
    box.showModal();
    if (!name) input.focus();
  }

  const api = { kind, facts, lists, post, open };
  if (typeof module === "object") module.exports = api; else window.FundCard = api;
})();
