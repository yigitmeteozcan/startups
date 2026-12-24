"use strict";
// Movers: data/movers.json, made by src/movers.js several times a day. First the
// startups whose move is unusual for their size and that few know yet
// (src/rising.js), then boards side by side: who is starred, installed, tried,
// talked about, hiring, cleared.

(() => {
  const { $, h, extLink, getJson, fmt, safeUrl, shareMenu, SITE } = window.UI;
  const FIRST = matchMedia("(max-width: 1000px)").matches ? 4 : 7; // of each board, before "All"
  const n = (x) => Number(x || 0).toLocaleString("en-US");
  const days = (d) => (d < 1 ? "today" : d === 1 ? "since yesterday" : `in ${d} days`);
  const open = new Set();
  let data = null;
  let small = true; // without the ones everybody knows
  let more = false; // all of the first list

  // What it did, in words, each with where to check it.
  const DID = {
    team: (s) => [`Team ${n(s.from)} → ${n(s.to)}`, `seen ${fmt(s.since, { year: undefined })}`],
    jobs: (s) => [`${n(s.to)} open jobs`, s.from ? `${n(s.from)} a month ago` : "none a month ago"],
    hiring: (s) => ["Began to hire", [s.roles > 0 && `${n(s.roles)} ${s.roles === 1 ? "job" : "jobs"}`, fmt(s.since, { year: undefined })].filter(Boolean).join(", "), s.url],
    asks: (s) => ["Asks for people on Hacker News", "for the first time in a year", s.url],
    stars: (s) => [`+${n(s.gain)} GitHub stars`, days(s.days), s.url],
    downloads: (s) => [`${n(s.week)} npm downloads a week`, `usually ${n(s.usual)}`, s.url],
    talk: (s) => [`${n(s.points)} points on Hacker News`, s.title, s.url],
    models: (s) => [`#${n(s.rank)} on Hugging Face`, `trending ${s.what}`, s.url],
    health: (s) => [s.step === "fda" ? "Cleared by the FDA" : "New clinical study", fmt(s.date, { year: undefined }), s.url],
  };
  function riser(x) {
    const best = Math.max(...x.signals.map((s) => s.oneIn));
    return h("li", { class: "rise" },
      h("div", { class: "rise-main" },
        h("div", { class: "mv-name" }, h("a", { href: `startup.html?${new URLSearchParams({ id: x.id })}` }, x.company), h("small", {}, [x.country, x.year].filter(Boolean).join(" · "))),
        h("p", {}, x.about),
        h("ul", { class: "rise-why" }, x.signals.slice(0, 3).map((s) => { const [what, how, url] = DID[s.kind](s); return h("li", { class: `is-${s.kind}` }, h("b", {}, safeUrl(url) ? extLink(url, what) : what), " ", h("span", {}, how)); }))),
      h("div", { class: "mv-up", title: `Among the startups of its size that we watch, about 1 in ${n(best)} did as much` }, h("b", {}, `1 in ${n(best)}`), h("span", {}, "its size did this")));
  }
  function renderRising() {
    const list = data.rising || [], shown = more ? list : list.slice(0, FIRST === 4 ? 6 : 12);
    $("rising").hidden = !list.length;
    if (!list.length) return;
    const btn = list.length > shown.length && h("button", { type: "button", class: "btn mv-more" }, `All ${n(list.length)}`);
    if (btn) btn.addEventListener("click", () => { more = true; renderRising(); });
    $("rising").replaceChildren(h("ol", {}, shown.map(riser)), btn || "");
  }

  function since(t) {
    const min = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 60000));
    return min < 2 ? "just now" : min < 90 ? `${min} min ago` : min < 2880 ? `${Math.round(min / 60)} h ago` : `on ${fmt(t.slice(0, 10), { year: undefined })}`;
  }

  // The way a number went, as a small line. A few points are no line yet.
  function spark(list) {
    if (!list || list.length < 4) return null;
    const NS = "http://www.w3.org/2000/svg";
    const lo = Math.min(...list), span = Math.max(...list) - lo || 1;
    const svg = document.createElementNS(NS, "svg");
    for (const [k, v] of Object.entries({ viewBox: "0 0 64 20", class: "mv-spark", "aria-hidden": "true" })) svg.setAttribute(k, v);
    const p = document.createElementNS(NS, "polyline");
    p.setAttribute("points", list.map((v, i) => `${(1 + (i * 62) / (list.length - 1)).toFixed(1)},${(18 - (16 * (v - lo)) / span).toFixed(1)}`).join(" "));
    svg.append(p);
    return svg;
  }

  const BOARDS = [
    {
      id: "stars", title: "GitHub stars", sub: () => `In ${data.days.stars} days, or since a new project began`,
      row: (x) => ({ up: `+${n(x.gain)}`, unit: days(x.days), line: spark(x.line), text: x.code || x.about, foot: [extLink(x.repoUrl, x.repo.split("/")[1]), `${n(x.stars)} stars`, x.born && `started ${fmt(x.born, { year: undefined })}`] }),
      none: "Counting began today. The first moves show up tomorrow.",
    },
    {
      id: "talk", title: "Hacker News", sub: () => `Points for stories from their website in ${data.days.talk} days`,
      row: (x) => ({ up: n(x.points), unit: "points", text: extLink(x.stories[0].url, x.stories[0].title), foot: [`${n(x.comments)} comments`, x.stories.length + x.more > 1 && `${x.stories.length + x.more} stories`, fmt(x.stories[0].date, { year: undefined })] }),
      none: "Nobody was talked about this week.",
    },
    {
      id: "hiring", title: "Hiring", sub: () => `New in the last ${data.days.hiring} days, or asking for people on Hacker News this month`,
      // Those who never asked before in a year come first, then new ones by jobs, then the regulars.
      list: () => [...(data.asks || []).filter((x) => x.first), ...(data.hiring || []), ...(data.asks || []).filter((x) => !x.first)],
      row: (x) => (x.of ? { up: x.first ? "First" : `${n(x.months)}×`, unit: x.first ? "post in a year" : `in ${n(x.of)} months`, text: x.wants || x.about, foot: [extLink(x.url, "Post on Hacker News"), `since ${fmt(x.since, { year: undefined })}`] } : { up: x.roles ? n(x.roles) : "New", unit: x.roles ? (x.roles === 1 ? "open job" : "open jobs") : "hiring", text: x.about, foot: [safeUrl(x.jobsUrl) && extLink(x.jobsUrl, "Jobs"), x.team && `team of ${n(x.team)}`, `since ${fmt(x.since, { year: undefined })}`] }),
      none: "Nobody new this week.",
    },
    {
      id: "downloads", title: "npm downloads", sub: () => "Their most installed package, this week against the last",
      row: (x) => ({ up: `+${n(x.percent)}%`, unit: "in a week", line: spark(x.line), text: x.about, foot: [extLink(x.packageUrl, x.package), `${n(x.week)} downloads`, `${n(x.before)} before`] }),
      none: "Nobody grew this week. Downloads fall over the holidays.",
    },
    {
      id: "models", title: "Hugging Face", sub: () => "Among the thousand models, datasets and apps that trend now",
      row: (x) => ({ up: `#${n(x.rank)}`, unit: `trending ${x.what}`, text: x.about, foot: [extLink(x.itemUrl, x.item.split("/")[1]), x.downloads > 0 && `${n(x.downloads)} downloads in 30 days`, `${n(x.likes)} likes`, x.more && `${x.more} more on the list`] }),
      none: "Nothing of theirs trends right now.",
    },
    {
      id: "health", title: "Medicine", sub: () => "Cleared by the FDA, or a new clinical study",
      row: (x) => ({ up: x.kind === "fda" ? "FDA" : "Study", unit: fmt(x.date, { year: undefined }), text: extLink(x.url, x.title), foot: [x.kind === "fda" ? x.step : x.step === "Study" ? "New clinical study" : `New study, ${x.step.toLowerCase()}`, x.more && `${x.more} more lately`] }),
      none: "Nothing new on record.",
    },
  ];
  const ORDER = ["stars", "talk", "health", "models", "downloads", "hiring"];
  BOARDS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

  function item(x, r, i) {
    return h("li", { class: "mv-row" },
      h("span", { class: "mv-n" }, String(i + 1)),
      h("div", { class: "mv-main" },
        h("div", { class: "mv-name" }, h("a", { href: `startup.html?${new URLSearchParams({ id: x.id })}` }, x.company), x.unicorn && h("span", { class: "chip" }, "$1B+"), x.exit && !x.unicorn && h("span", { class: "chip" }, "Exit"), x.country && h("small", {}, x.country)),
        h("p", {}, r.text),
        h("div", { class: "mv-foot" }, r.foot.filter(Boolean).map((f) => h("span", {}, f)))),
      h("div", { class: "mv-up" }, h("b", {}, r.up), h("span", {}, r.unit), r.line));
  }

  // One above the other, the boards need a way down.
  $("jump").replaceChildren(...BOARDS.map((b) => h("a", { class: "chip", href: `#${b.id}` }, b.title)));

  function render() {
    $("results").replaceChildren(...BOARDS.map((b) => {
      const list = (b.list ? b.list() : data[b.id] || []).filter((x) => !small || !(x.unicorn || x.exit));
      const shown = open.has(b.id) ? list : list.slice(0, FIRST);
      const more = list.length > shown.length && h("button", { type: "button", class: "btn mv-more" }, `All ${n(list.length)}`);
      if (more) more.addEventListener("click", () => { open.add(b.id); render(); });
      return h("section", { class: "mv-board", id: b.id, "aria-label": b.title },
        h("h2", {}, b.title), h("p", { class: "mv-sub" }, b.sub()),
        shown.length ? h("ol", {}, shown.map((x, i) => item(x, b.row(x), i))) : h("p", { class: "mv-none" }, b.none),
        more);
    }));
  }

  $("btn-share").addEventListener("click", () => {
    const top = (list, f) => (list || []).slice(0, 5).map(f).join("\n");
    shareMenu($("btn-share"), {
      url: `${SITE}movers.html`,
      text: `Startups on the move that few know yet\n\n${top(data.rising, (x) => { const [what, how] = DID[x.signals[0].kind](x.signals[0]); return `▲ ${x.company}: ${what}, ${how}`; })}\n\nEach one unusual for its size. Which one did you know?`,
    });
  });

  $("btn-small").addEventListener("click", (e) => { small = !small; e.currentTarget.setAttribute("aria-pressed", String(!small)); render(); });

  const get = () => getJson("movers.json").then((d) => {
    data = d;
    $("count").textContent = `Counted ${since(d.updatedAt)}${d.watched.teams ? `: ${n(d.watched.teams)} teams` : ""}, ${n(d.watched.repositories)} GitHub projects${d.watched.packages ? ` and ${n(d.watched.packages)} packages` : ""} watched`;
    $("btn-share").disabled = $("btn-small").disabled = false;
    renderRising();
    render();
  });
  get().then(() => { const at = location.hash && document.getElementById(location.hash.slice(1)); if (at) at.scrollIntoView(); }).then(() => setInterval(() => { if (!document.hidden) get().catch(() => {}); }, 15 * 60000))
    .catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the board.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
