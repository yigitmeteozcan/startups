"use strict";
// Early projects, in three lists: hackathon winners and finalists on GitHub
// (data/projects.json) and launches on Hacker News that sound like a company
// (data/launches.json), and AI startups that founders put on an open list
// themselves (data/indie.json). All in the makers' own words, and the page says so.

(() => {
  const { $, h, extLink, safeUrl, load, iso, fmt, today, fold, pager, marks, emailButton } = window.UI;
  const PER_PAGE = 25;
  const THEMES = new Map(window.ThesisMatch.THEMES.map((t) => [t.id, t.label]));
  const RESULTS = { winner: "Winner", podium: "2nd or 3rd place", finalist: "Finalist", "took-part": "Took part" };
  const SIGNS = {
    customers: ["Customers", "customers"], pricing: ["Has prices", "prices"], team: ["Team or company", "a team or company"], waitlist: ["Waitlist or beta", "a waitlist or beta"],
    business: ["For businesses", "businesses as users"], yc: ["Y Combinator", "Y Combinator"], alternative: ["Alternative to…", "being an alternative to a known product"],
  };
  const newer = (key) => (a, b) => (a[key] < b[key] ? 1 : a[key] > b[key] ? -1 : 0);
  const weeks = (p) => Math.floor((Date.parse(p.pushedAt) - Date.parse(p.createdAt)) / (7 * 86400000));
  const host = (u) => new URL(u).hostname.replace(/^www\./, "");
  const about = (n, one, many) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

  const LISTS = {
    hackathons: {
      file: "projects.json", tab: "Hackathon winners", noun: ["project", "projects"], toggles: ["building", "site", "saved"],
      kinds: { winner: "Winners", podium: "2nd & 3rd", finalist: "Finalists", "took-part": "Took part" }, kindOf: (p) => [p.result],
      sorts: { newest: newer("createdAt"), popular: (a, b) => b.stars - a.stars }, popular: "Sort: most stars",
      text: (p) => [p.name, p.summary, p.about, p.event, p.language],
      stats: (n, month) => [[n(() => true), "projects"], [n((p) => p.stillBuilding), "still being built"], [n((p) => p.site), "with a website"], [n((p) => p.createdAt >= month), "from the last 30 days"]],
      card: projectCard,
    },
    launches: {
      file: "launches.json", tab: "Hacker News launches", noun: ["launch", "launches"], toggles: ["open", "saved"],
      kinds: Object.fromEntries(["customers", "pricing", "team", "business", "waitlist"].map((k) => [k, SIGNS[k][0]])), kindOf: (l) => l.signs,
      sorts: { newest: newer("launchedAt"), popular: (a, b) => b.points - a.points }, popular: "Sort: most points",
      text: (l) => [l.name, l.summary, l.about, l.site],
      stats: (n, month) => [[n(() => true), "launches"], [n((l) => l.signs.includes("customers") || l.signs.includes("pricing")), "with customers or prices"], [n((l) => l.openSource), "open source"], [n((l) => l.launchedAt >= month), "from the last 30 days"]],
      card: launchCard,
    },
    indie: {
      file: "indie.json", tab: "Independent AI", noun: ["startup", "startups"], toggles: ["saved"],
      kinds: { dev: "Developer tools", agents: "Agents", sales: "Sales", work: "Work", media: "Video & design", life: "Health & learning", money: "Money" }, kindOf: (x) => [x.kind],
      sorts: { popular: (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }) }, popular: "Sort: name", best: "Sort: newest",
      text: (x) => [x.name, x.summary, x.site],
      stats: (n, month) => [[n(() => true), "startups"], [n((x) => x.listedAt >= month), "from the last 30 days"], [n((x) => x.kind === "dev"), "developer tools"], [n((x) => x.kind === "agents"), "agents"]],
      card: indieCard,
    },
  };
  const TESTS = { building: (p) => p.stillBuilding, site: (p) => Boolean(p.site), open: (l) => l.openSource, saved: (p) => marks.has("early", p.id) };
  const on = Object.fromEntries(Object.keys(TESTS).map((k) => [k, false]));
  let list = "hackathons";
  let items = [];
  let kind = "";
  let page = 0;

  function apply(keep) {
    const L = LISTS[list];
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const theme = $("theme").value;
    const filtered = items.filter((p) => (!kind || L.kindOf(p).includes(kind)) && (!theme || p.themes.includes(theme)) &&
      L.toggles.every((k) => !on[k] || TESTS[k](p)) && terms.every((t) => p.hay.includes(t))).sort(L.sorts[$("sort").value] || (() => 0)); // otherwise the file's own order
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    $("count").textContent = about(filtered.length, ...L.noun);
    document.querySelectorAll("[data-result]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.result === kind)));
    for (const k of Object.keys(on)) $(k).setAttribute("aria-pressed", String(on[k]));
    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    const none = on.saved && !marks.count("early");
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["before", "early", "screen"], slice.map(L.card)) : [h("div", { class: "loading" }, none ? "Nothing saved yet." : `No ${L.noun[0]} matches.`, h("small", {}, none ? "Press Save on a project to keep it here, on this device." : "Try fewer words or another topic."))]));
    pager($("pager"), page, pages, (p) => { page = p; apply(true); $("results").scrollIntoView({ block: "start" }); });
    writeUrl();
  }

  function saveBtn(p) {
    const b = h("button", { type: "button", class: "btn btn-sm" });
    const draw = () => {
      const is = marks.has("early", p.id);
      b.textContent = is ? "Saved" : "Save";
      b.setAttribute("aria-pressed", String(is));
      b.setAttribute("aria-label", `${is ? "Remove" : "Save"} ${p.name}`);
    };
    b.addEventListener("click", () => { marks.set("early", p.id, !marks.has("early", p.id)); draw(); if (on.saved) apply(true); });
    draw();
    return b;
  }
  const mailText = (lines) => lines.filter((l, i, a) => l || a[i - 1]).join("\n");
  const foundOn = (p) => `Found on ${location.origin}${location.pathname}?${new URLSearchParams({ ...(list === "hackathons" ? {} : { list }), q: p.name })}`;
  const themeChips = (p) => p.themes.slice(0, 3).map((t) => THEMES.has(t) && h("span", { class: "chip chip-src" }, THEMES.get(t)));

  // ── Hackathon projects ──────────────────────────────────────────────────────
  function projectMail(p) {
    return { subject: `Early project: ${p.name}`, body: mailText([
      p.about || p.summary, "",
      `${RESULTS[p.result]}${p.event ? `, ${p.event}` : ""} (the team’s own words)`,
      p.site ? `Website: ${p.site}` : "", `Code: ${p.url}`,
      p.stillBuilding ? `Still being built: last change ${fmt(p.pushedAt)}` : "", "",
      foundOn(p),
    ]) };
  }
  function projectCard(p) {
    const n = weeks(p);
    return h("article", { class: "event proj" },
      h("div", { class: `place place-${p.result}`, "aria-hidden": "true" }, { winner: "Won", podium: "2–3", finalist: "Final" }[p.result] || "In"),
      h("div", { class: "body" },
        h("div", { class: "name" }, extLink(p.site || p.url, p.name) || p.name,
          p.stillBuilding && h("span", { class: "badge b-uni", title: `Started ${fmt(p.createdAt)}, last change ${fmt(p.pushedAt)}` }, `still building, ${n} ${n === 1 ? "week" : "weeks"} on`)),
        h("div", { class: "said" }, `Says: ${RESULTS[p.result].toLowerCase()}`, p.event && [", ", h("b", {}, p.event)]),
        h("div", { class: "desc" }, p.about || p.summary),
        h("div", { class: "meta" },
          p.site && extLink(p.site, host(p.site), { class: "chip" }),
          extLink(p.url, p.source === "GitHub" ? "Code on GitHub" : "Link", { class: "chip" }),
          p.stars > 0 && h("span", { class: "chip" }, `★ ${p.stars.toLocaleString("en")}`),
          themeChips(p),
          h("span", {}, `${p.source === "GitHub" ? "On GitHub since" : "Shown on"} ${fmt(p.createdAt)}`))),
      h("div", { class: "event-act" }, saveBtn(p), emailButton("Email it", () => projectMail(p))));
  }

  // ── Hacker News launches ────────────────────────────────────────────────────
  const signs = (l) => l.signs.filter((s) => SIGNS[s]).map((s) => SIGNS[s][1]);
  const and = (words) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
  function launchMail(l) {
    return { subject: `New launch: ${l.name}`, body: mailText([
      l.summary, l.about || "", "", `The post mentions ${and(signs(l))}.`,
      `Website: ${l.site}`, `On Hacker News: ${l.url} (${about(l.points, "point", "points")}, ${about(l.comments, "comment", "comments")}, ${fmt(l.launchedAt)})`, "",
      foundOn(l),
    ]) };
  }
  function launchCard(l) {
    return h("article", { class: "event proj" },
      h("div", { class: "place place-hn", title: `${about(l.points, "point", "points")} on Hacker News` }, `▲ ${l.points}`),
      h("div", { class: "body" },
        h("div", { class: "name" }, extLink(l.site, l.name) || l.name, l.openSource && h("span", { class: "badge b-uni" }, "open source")),
        h("div", { class: "said" }, "The post mentions ", h("b", {}, and(signs(l)))),
        h("div", { class: "desc" }, l.summary, l.about && h("span", { class: "desc-more" }, ` ${l.about}`)),
        h("div", { class: "meta" },
          extLink(l.site, host(l.site), { class: "chip" }),
          extLink(l.url, about(l.comments, "comment", "comments"), { class: "chip", title: "Read the post on Hacker News" }),
          themeChips(l),
          h("span", {}, `Launched ${fmt(l.launchedAt)}`))),
      h("div", { class: "event-act" }, saveBtn(l), emailButton("Email it", () => launchMail(l))));
  }

  // ── Independent AI startups ─────────────────────────────────────────────────
  function indieCard(x) {
    const mail = () => ({ subject: `Independent AI startup: ${x.name}`, body: mailText([x.summary, "", `Website: ${x.site}`, "", foundOn(x)]) });
    return h("article", { class: "event proj" },
      h("div", { class: "place place-hn", "aria-hidden": "true" }, "AI"),
      h("div", { class: "body" },
        h("div", { class: "name" }, extLink(x.site, x.name) || x.name, x.listedAt >= iso(today() - 14 * 86400000) && h("span", { class: "badge b-uni" }, "new on the list")),
        h("div", { class: "desc" }, x.summary),
        h("div", { class: "meta" }, extLink(x.site, host(x.site), { class: "chip" }), LISTS.indie.kinds[x.kind] && h("span", { class: "chip chip-src" }, LISTS.indie.kinds[x.kind]), themeChips(x),
          h("span", {}, `On the list since ${fmt(x.listedAt)}`))),
      h("div", { class: "event-act" }, saveBtn(x), emailButton("Email it", mail)));
  }

  // ── The address, and which list ─────────────────────────────────────────────
  function readUrl() {
    const p = new URLSearchParams(location.search);
    list = Object.hasOwn(LISTS, p.get("list") || "") ? p.get("list") : "hackathons";
    $("q").value = p.get("q") || "";
    kind = Object.hasOwn(LISTS[list].kinds, p.get("result") || "") ? p.get("result") : "";
    for (const k of Object.keys(on)) on[k] = p.get(k) === "1";
    $("sort").value = { newest: "newest", stars: "popular", popular: "popular" }[p.get("sort")] || "signals";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
    return p.get("theme") || "";
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if (list !== "hackathons") p.set("list", list);
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    if (kind) p.set("result", kind);
    if ($("theme").value) p.set("theme", $("theme").value);
    if ($("sort").value !== "signals") p.set("sort", $("sort").value);
    for (const k of LISTS[list].toggles) if (on[k]) p.set(k, "1");
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history.replaceState(null, "", url);
  }

  let turn = 0;
  async function show(theme) {
    const mine = ++turn;
    const L = LISTS[list];
    document.querySelectorAll("[data-list]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.list === list)));
    for (const k of Object.keys(on)) $(k).hidden = !L.toggles.includes(k);
    document.querySelectorAll("[data-about]").forEach((el) => { el.hidden = el.dataset.about !== list; });
    $("sort").querySelector('[value="popular"]').textContent = L.popular;
    $("sort").querySelector('[value="signals"]').textContent = L.best || "Sort: best signs";
    $("sort").querySelector('[value="newest"]').hidden = !L.sorts.newest;
    let data;
    try {
      data = await load(L.file);
    } catch (err) {
      if (mine === turn) $("results").replaceChildren(h("div", { class: "loading" }, `Couldn't load the ${L.noun[1]}.`, h("small", {}, `${err.message}. Check your connection and refresh the page.`)));
      return;
    }
    if (mine !== turn) return;
    items = data.filter((p) => p && p.name && safeUrl(p.url)).map((p) => ({ ...p, themes: p.themes || [], signs: p.signs || [], hay: fold([...L.text(p), (p.themes || []).map((x) => THEMES.get(x)).join(" ")].join("\n")) }));
    const count = (f) => items.filter(f).length;
    $("stats").replaceChildren(...L.stats(count, iso(today() - 30 * 86400000)).map(([v, label]) => h("div", { class: "stat" }, h("b", {}, v.toLocaleString("en")), h("span", {}, label))));
    $("results-by").replaceChildren(...["", ...Object.keys(L.kinds).filter((k) => items.some((p) => L.kindOf(p).includes(k)))].map((k) =>
      h("button", { type: "button", class: "seg", "data-result": k, "aria-pressed": "false" }, k ? L.kinds[k] : "All")));
    const themes = [...THEMES].map(([id, label]) => [id, label, count((p) => p.themes.includes(id))]).filter((x) => x[2]).sort((a, b) => b[2] - a[2]);
    $("theme").replaceChildren(h("option", { value: "" }, "Any topic"), ...themes.map(([id, label, n]) => h("option", { value: id }, `${label} (${n})`)));
    $("theme").value = themes.some(([id]) => id === theme) ? theme : "";
    apply(true);
  }

  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  for (const id of ["theme", "sort"]) $(id).addEventListener("change", () => apply());
  $("results-by").addEventListener("click", (ev) => { const b = ev.target.closest("[data-result]"); if (b) { kind = b.dataset.result; apply(); } });
  for (const k of Object.keys(on)) $(k).addEventListener("click", () => { on[k] = !on[k]; apply(); });
  $("lists").append(...Object.entries(LISTS).map(([k, L]) => h("button", { type: "button", class: "seg", "data-list": k, "aria-pressed": "false" }, L.tab)));
  $("lists").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-list]");
    if (!b || b.dataset.list === list) return;
    list = b.dataset.list;
    kind = "";
    page = 0;
    show($("theme").value);
  });
  show(readUrl());
})();
