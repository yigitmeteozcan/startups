"use strict";
// One picture about one fund: what kind of investor it is, its place among all
// of them, what it backs and with whom. Counted from the same public rounds as
// the investors page (data/funds.json). The picture is drawn in this browser.

(() => {
  const M = typeof module === "object" ? require("./match.js") : window.ThesisMatch;
  const W = 1200, H = 675;
  const label = (id) => (M.THEMES.find((x) => x.id === id) || { label: id }).label;
  const percent = (n, of) => Math.max(1, Math.round((n / of) * 100));

  // The first one that fits, the rarest first.
  function kind(f, now = Date.now()) {
    const days = (now - Date.UTC(2024, 0, 1)) / 86400000;
    const [sector, inSector] = f.themes[0] || ["", 0];
    const [country, inCountry] = f.countries[0] || ["", 0];
    const staged = f.stages.reduce((n, s) => n + s[1], 0);
    const stage = (...ids) => f.stages.reduce((n, s) => n + (ids.includes(s[0]) ? s[1] : 0), 0);
    const [again, old] = f.raisedNext || [0, 0];
    if (old >= 10 && again / old >= 0.45) return ["The kingmaker", `${again} of the ${old} startups it backed over a year ago have raised another round since.`];
    if (f.rounds >= 60) return ["The marathon runner", `${f.rounds} rounds in Europe since 2024. That is one every ${Math.max(1, Math.round(days / f.rounds))} days.`];
    if (f.accelerated / f.rounds >= 0.4) return ["The accelerator’s friend", `${f.accelerated} of its ${f.rounds} rounds went to startups from an accelerator.`];
    if (f.countries.length >= 8 && inCountry / f.rounds < 0.4) return ["The traveller", `Rounds in ${f.countries.length} countries, and no country has more than ${percent(inCountry, f.rounds)}%.`];
    if (staged >= 3 && stage("series-b", "growth") / staged >= 0.5) return ["The heavyweight", `${stage("series-b", "growth")} of its ${staged} rounds with a known stage were Series B or later.`];
    if (sector && inSector / f.rounds >= 0.6) return ["The specialist", `${percent(inSector, f.rounds)}% of its rounds were in ${label(sector)}.`];
    if (staged >= 3 && stage("pre-seed", "seed") / staged >= 0.75) return ["The early bird", `${stage("pre-seed", "seed")} of its ${staged} rounds with a known stage were seed or earlier.`];
    if (country && inCountry / f.rounds >= 0.8) return ["The local hero", `${percent(inCountry, f.rounds)}% of its rounds were in ${country}.`];
    return ["The all-rounder", `${f.themes.length} sectors, ${f.countries.length} ${f.countries.length === 1 ? "country" : "countries"}, ${f.rounds} rounds.`];
  }

  const rank = (f, funds) => 1 + funds.filter((x) => x.rounds > f.rounds).length;

  function facts(f, funds, euros) {
    const [sector, inSector] = f.themes[0] || [];
    const [country, inCountry] = f.countries[0] || [];
    return [
      [`#${rank(f, funds).toLocaleString("en-US")}`, `most active of ${funds.length.toLocaleString("en-US")}`],
      sector && [label(sector), `${percent(inSector, f.rounds)}% of its rounds`],
      f.medianEur ? [euros(f.medianEur), "usual round"] : country && [country, `${percent(inCountry, f.rounds)}% of its rounds`],
      f.with.length ? [f.with[0][0], `with them ${f.with[0][1]} times`] : [String(f.rounds), "rounds since 2024"],
    ].filter(Boolean).slice(0, 4);
  }

  const post = (f, funds) => {
    const [name, why] = kind(f);
    return `${f.name} is “${name}”.\n\n${why}\n#${rank(f, funds).toLocaleString("en-US")} of ${funds.length.toLocaleString("en-US")} investors by rounds in Europe since 2024.\n\nWhich one is your fund?`;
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

  function draw(canvas, f, funds, euros) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const [type, why] = kind(f);
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#3946f0");
    bg.addColorStop(1, "#0f1870");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // As many dots as rounds, on the right: a busy fund has a busy card.
    ctx.fillStyle = "rgba(255, 255, 255, .34)";
    const across = 14;
    for (let i = 0; i < Math.min(f.rounds, across * 18); i++) {
      ctx.beginPath();
      ctx.arc(W - 72 - (i % across) * 17, 74 + Math.floor(i / across) * 17, 4.2, 0, 7);
      ctx.fill();
    }
    const text = (s, x, y, color) => { ctx.fillStyle = color; ctx.fillText(s, x, y); };
    ctx.font = "500 24px Geist, system-ui, sans-serif";
    text("Fund card", 64, 84, "#c9cfff");
    text(fit(ctx, f.name, 500, 46, 780), 64, 206, "#fff");
    text(fit(ctx, type, 500, 104, 1070), 60, 316, "#fff");
    text(fit(ctx, why, 400, 30, 1070), 64, 372, "#dfe3ff");
    const list = facts(f, funds, euros), wide = (W - 128) / list.length;
    ctx.strokeStyle = "rgba(255, 255, 255, .28)";
    ctx.beginPath();
    ctx.moveTo(64, 436);
    ctx.lineTo(W - 64, 436);
    ctx.stroke();
    list.forEach(([big, small], i) => {
      text(fit(ctx, big, 500, 46, wide - 24, 20), 64 + i * wide, 506, "#fff");
      text(fit(ctx, small, 400, 22, wide - 30, 18), 64 + i * wide, 542, "#c9cfff");
    });
    ctx.font = "500 21px Geist, system-ui, sans-serif";
    text("yigitmeteozcan.github.io/startups", 64, 622, "#fff");
    ctx.font = "400 18px Geist, system-ui, sans-serif";
    ctx.textAlign = "right";
    text("Public rounds in Europe since 2024. Source: Tech.eu, CC BY 4.0", W - 64, 622, "#c9cfff");
    ctx.textAlign = "left";
  }

  // UI: window.UI. funds: data/funds.json. name: the fund to start with, or "".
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
      h("p", { class: "pipe-sub" }, "One card, counted from public rounds in Europe since 2024."), input, names, none, canvas, acts);
    let fund = null;
    const called = (f) => [f.name, ...(f.alsoWritten || [])].map(fold);
    const find = (q) => funds.find((f) => called(f).includes(q)) || (q.length > 2 && funds.find((f) => called(f).some((n) => n.startsWith(q)))) || null;
    const show = () => {
      const q = fold(input.value.trim());
      const hits = q ? funds.filter((f) => called(f).some((n) => n.includes(q))) : funds;
      names.replaceChildren(...hits.slice(0, 12).map((f) => h("option", { value: f.name })));
      const found = q ? find(q) : funds[0];
      none.textContent = q && !found ? "Not found. Only investors with three or more public rounds in Europe since 2024 have a card." : "";
      canvas.hidden = acts.hidden = !found;
      if (!found) return;
      fund = found;
      draw(canvas, fund, funds, euros);
      canvas.setAttribute("aria-label", `${fund.name}: ${kind(fund).join(". ")}`);
    };
    const file = () => `fund-card-${fold(fund.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fund"}.png`;
    const picture = () => new Promise((resolve) => { canvas.toBlob(resolve, "image/png"); });
    save.addEventListener("click", async () => { download(file(), "image/png", await picture()); save.textContent = "Saved, add it to your post"; setTimeout(() => { save.textContent = "Save picture"; }, 2500); });
    share.addEventListener("click", async () => {
      const url = `${SITE}investors.html?${new URLSearchParams({ card: fund.name })}`, text = post(fund, funds);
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

  const api = { kind, rank, facts, post, open };
  if (typeof module === "object") module.exports = api; else window.FundCard = api;
})();
