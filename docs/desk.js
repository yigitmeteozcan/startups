"use strict";
// The desk around every page: the menu bar at the top, the dock that stays in
// view at the bottom, and the command box, opened with ⌘K, Ctrl+K or
// "/", which finds startups and investors by name and reads plain words like
// "seed fintech in Turkey" as a thesis. Nothing typed here is sent anywhere.

(() => {
  const { $, h, load, marks, fmt, visit } = window.UI;
  const M = window.ThesisMatch;
  const F = window.StartupFind;
  const bar = $("menubar");
  if (!bar) return;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || "");

  // ── Icons ───────────────────────────────────────────────────────────────────
  const SVG = "http://www.w3.org/2000/svg";
  function icon(...paths) {
    const el = document.createElementNS(SVG, "svg");
    for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) el.setAttribute(k, v);
    for (const d of paths) {
      const p = document.createElementNS(SVG, "path");
      p.setAttribute("d", d);
      el.append(p);
    }
    return el;
  }
  // Like the calendar on a Mac: today's date on the icon.
  const date = new Date();
  const calendar = h("span", { class: "cal", "aria-hidden": "true" }, h("i", {}, date.toLocaleDateString("en-GB", { weekday: "short" })), h("b", {}, String(date.getDate())));
  const APPS = {
    "today.html": ["Today", "today", calendar, "What is new about the things you follow"],
    "./": ["Startups", "startups", icon("M3.5 13.5 6.6 5h10.8l3.1 8.5V19h-17z", "M3.5 13.5h5l1.4 2.4h4.2l1.4-2.4h5"), "Startups from Y Combinator, Techstars and more. Search, filter, export"],
    "check.html": ["Check", "check", icon("M9.5 6h11M9.5 12h11M9.5 18h11", "m3.2 6 1.3 1.3L7 4.8", "m3.2 12 1.3 1.3L7 10.8", "m3.2 18 1.3 1.3L7 16.8"), "Paste your pipeline: who raised, who closed, who was bought"],
    "raise.html": ["Radar", "raise", icon("M12 20.5a8.5 8.5 0 1 1 8.5-8.5", "M12 16a4 4 0 1 1 4-4", "M12 12 19 5"), "Who may raise in the next 6 months, with the odds"],
    "movers.html": ["Movers", "movers", icon("M4 17.5 10 11l3.6 3.6L20 7.5", "M14.8 7H20.5v5.7"), "Who grows this week: GitHub, Hacker News, hiring, FDA"],
    "projects.html": ["Early", "early", icon("M12 20.5v-9", "M12 13.5c0-3.6-2.4-5.8-7-6 .1 4.2 2.7 6.2 7 6z", "M12 11c0-4 2.5-6.6 7.2-7 .1 4.8-2.6 7.2-7.2 7z"), "Hackathon winners and new launches, before anybody funds them"],
    "scout.html": ["Scout", "scout", icon("M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z"), "Turn your own ChatGPT or Claude into a scout"],
    "thesis.html": ["Thesis", "thesis", icon("M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M12 12h.01"), "Describe your fund, see the startups that fit"],
    "alumni.html": ["Mafias", "alumni", icon("M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z", "M3 19.5c.4-3.4 2.6-5.2 6-5.2s5.6 1.8 6 5.2", "M15.5 5.4a3 3 0 0 1 0 5.8", "M17.6 14.6c2 .7 3.2 2.3 3.4 4.9"), "Founders who worked at Palantir, Stripe, Peak and others"],
    "investors.html": ["Investors", "investors", icon("M3.5 9.5 12 4l8.5 5.5z", "M6 10v7M10 10v7M14 10v7M18 10v7", "M3.5 20h17"), "What each investor backs, how often and at what size"],
    "funding.html": ["Rounds", "funding", icon("M17 6.8a7 7 0 1 0 0 10.4", "M4 10.5h9.5M4 13.5h8.5"), "Who just raised, how much and from whom"],
    "events.html": ["Events", "events", icon("M6 21V4", "M6 5h11.5l-2.6 4 2.6 4H6"), "Dates and deadlines, one click to your calendar"],
    "parks.html": ["Parks", "parks", icon("M5 20.5V7l7-3.5V20.5", "M12 9h7v11.5", "M3 20.5h18", "M8 10.5h1M8 14h1M15 12.5h1M15 16h1"), "Companies inside technoparks in Turkey and the US"],
    "play.html": ["Play", "play", icon("M5 5h14v14H5z", "m9 12.2 2.2 2.2L15.2 9.8"), "Five startups a day: would you have backed them?"],
    "trends.html": ["Trends", "trends", icon("M4 4v16h16", "m7.5 15 3.8-4.8 3 2.8L20 6.5"), "Is this round normal? Sizes, next rounds, sectors"],
  };

  // ── Dock ────────────────────────────────────────────────────────────────────
  const links = [...bar.querySelectorAll(".mb-nav a")];
  // Most of the technoparks are in Turkey: near the front for people there, further back for others.
  const parks = links.findIndex((a) => a.getAttribute("href") === "parks.html");
  if (parks > 2 && window.UI.clock === "Turkey") links.splice(2, 0, ...links.splice(parks, 1));
  // Fifteen icons at once say nothing to somebody new. The bar starts with these four,
  // the rest is behind "More"; a section somebody has opened stays, as on a Mac.
  const CORE = ["./", "raise.html", "funding.html", "parks.html"];
  const KEY = "dock";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };
  const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) { /* then only for this page */ } };
  const kept = read(), current = links.find((a) => a.hasAttribute("aria-current"));
  const opened = Array.isArray(kept.opened) ? kept.opened : [];
  const now = current && current.getAttribute("href");
  if (now && !CORE.includes(now) && APPS[now] && !opened.includes(now)) { opened.push(now); write({ ...kept, opened }); }
  const inDock = (href) => kept.all === true || CORE.includes(href) || opened.includes(href) || !APPS[href];
  const dock = h("nav", { class: "dock", "aria-label": "Sections, as icons" }, links.map((a) => {
    const [label, cls, pic, what] = APPS[a.getAttribute("href")] || [a.textContent, "week", icon(), ""];
    return h("a", { href: a.getAttribute("href"), class: "app", hidden: inDock(a.getAttribute("href")) ? null : true, "aria-current": a.getAttribute("aria-current"), title: what ? `${a.textContent}: ${what}` : a.textContent }, h("span", { class: `tile tile-${cls}` }, pic), h("span", { class: "app-name" }, label));
  }));
  // Next to the sections, as on a real dock: who makes this.
  dock.append(h("span", { class: "dock-line", "aria-hidden": "true" }), h("a", { class: "app app-pf", "data-full": "", href: "https://cal.com/paperfinch/demo?utm_source=startup-portfolios&utm_medium=dock", target: "_blank", rel: "noopener", "aria-haspopup": "dialog", title: "This is Lite. See what the full Paperfinch does" },
    h("span", { class: "tile tile-pf" }, h("span", { class: "pf-mark", "aria-hidden": "true" })), h("span", { class: "app-name" }, "Full one")));
  document.body.append(dock);

  // Fifteen sections are a lot for somebody new: one window says what each is for.
  const GROUPS = [
    ["Find startups", ["./", "projects.html", "alumni.html", "parks.html", "thesis.html"]],
    ["See what moves", ["today.html", "raise.html", "funding.html", "movers.html", "investors.html", "trends.html"]],
    ["Save time", ["check.html", "scout.html", "events.html"]],
  ];
  let inside = null;
  function showInside() {
    if (!inside) {
      const x = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
      const tile = (href) => {
        const a = links.find((l) => l.getAttribute("href") === href), [, cls, pic, what] = APPS[href];
        return h("a", { class: "in-app", href, "aria-current": a.getAttribute("aria-current") }, h("span", { class: `tile tile-${cls}`, "aria-hidden": "true" }, pic.cloneNode(true)), h("span", {}, h("b", {}, a.textContent), h("small", {}, what)));
      };
      const whole = h("input", { type: "checkbox" });
      whole.checked = kept.all === true;
      whole.addEventListener("change", () => {
        kept.all = whole.checked;
        write({ ...kept, opened });
        for (const a of dock.querySelectorAll("a.app[href]:not(.app-pf)")) a.hidden = !inDock(a.getAttribute("href"));
        allApp.hidden = kept.all && !small.matches;
      });
      inside = h("dialog", { class: "pipe inside", "aria-labelledby": "inside-title" }, x, h("h2", { id: "inside-title" }, "What’s inside"),
        h("div", { class: "in-groups" }, GROUPS.map(([title, list]) => h("section", {}, h("h3", {}, title), list.map(tile)))),
        h("label", { class: "in-all" }, whole, " Show all of them in the bar at the bottom"));
      x.addEventListener("click", () => inside.close());
      inside.addEventListener("click", (e) => { if (e.target === inside || e.target.closest("a")) inside.close(); });
      document.body.append(inside);
    }
    inside.showModal();
  }
  const allBtn = h("button", { type: "button", class: "mb-all", "aria-haspopup": "dialog" }, "What’s inside");
  allBtn.addEventListener("click", showInside);
  bar.querySelector(".mb-nav").after(allBtn);
  // On a phone the menu is gone and the row of icons is cut off: there it is near the front.
  const small = matchMedia("(max-width: 1100px)");
  const allApp = h("button", { type: "button", class: "app app-all", "aria-haspopup": "dialog", title: "What’s inside: every section in one sentence" }, h("span", { class: "tile tile-all" }, icon("M5 5h4.5v4.5H5zM14.5 5H19v4.5h-4.5zM5 14.5h4.5V19H5zM14.5 14.5H19V19h-4.5z")), h("span", { class: "app-name" }, "More"));
  allApp.addEventListener("click", showInside);
  const placeAll = () => { if (small.matches) dock.children[1].after(allApp); else dock.querySelector(".dock-line").before(allApp); allApp.hidden = kept.all === true && !small.matches; };
  placeAll();
  small.addEventListener("change", placeAll);

  // How much is new about what somebody follows; nothing is loaded for others.
  const todayApp = dock.querySelector('a[href="today.html"]');
  let badge = null;
  function count() {
    const Fo = window.Follow;
    if (!todayApp || !Fo) return;
    const show = (n) => {
      if (badge) badge.remove();
      badge = n ? h("span", { class: "app-badge" }, n > 99 ? "99+" : String(n), h("span", { class: "sr-only" }, " new")) : null;
      if (badge) todayApp.append(badge);
    };
    if (!Fo.following()) { show(0); return; }
    todayApp.hidden = false; // somebody who follows something has a page to come back to
    load("feed.json").then((feed) => show(Fo.current(feed).you.unread)).catch(() => {});
  }
  addEventListener("follow", count);
  addEventListener("marks", (e) => { if (e.detail !== "opened") count(); });
  count();
  document.documentElement.classList.add("has-dock");
  // On a small screen the row scrolls: this page's own icon has to be in it.
  const mine = dock.querySelector("[aria-current]");
  if (mine && dock.scrollWidth > dock.clientWidth && mine.offsetLeft + mine.offsetWidth > dock.clientWidth - 20) dock.scrollLeft = mine.offsetLeft - (dock.clientWidth - mine.offsetWidth) / 2;
  const here = links.find((a) => a.hasAttribute("aria-current"));
  if (here) bar.querySelector(".mb-brand").append(h("span", { class: "mb-here", "aria-hidden": "true" }, here.textContent));

  // ── Menu bar: freshness and search ──────────────────────────────────────────
  const status = h("span", { class: "mb-status", hidden: true });
  const open = h("button", { type: "button", class: "mb-find", "aria-haspopup": "dialog", "aria-label": "Find a startup or investor", "aria-keyshortcuts": mac ? "Meta+K" : "Control+K" },
    icon("M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z", "m15.5 15.5 5 5"), h("span", {}, "Find"), h("kbd", {}, mac ? "⌘K" : "Ctrl K"));
  bar.querySelector(".mb-side").prepend(status, open);
  load("live.json").then((live) => {
    const mins = Math.round((Date.now() - Date.parse(live.generatedAt)) / 60000);
    if (!(mins >= 0)) return;
    const ago = mins < 2 ? "just now" : mins < 90 ? `${mins} min ago` : mins < 2880 ? `${Math.round(mins / 60)} h ago` : `on ${fmt(live.generatedAt.slice(0, 10), { year: undefined })}`;
    status.replaceChildren(h("i", { "aria-hidden": "true", class: mins < 2880 ? "" : "old" }), `Updated ${ago}`);
    status.title = `${Number(live.totals.companies).toLocaleString("en")} startups`;
    status.hidden = false;
  }).catch(() => {});

  // ── Command box ─────────────────────────────────────────────────────────────
  const GITHUB = "https://github.com/yigitmeteozcan/startups";
  const PLACES = [
    ["Today: what is new for you", "today.html", "today new feed following follow news unread inbox alerts"],
    ["Independent AI startups", "projects.html?list=indie", "indie independent ai startups bootstrapped pre-seed list new products solo founder"],
    ["Make a post about your market: picture and text", "funding.html?recap=year", "post linkedin twitter x share picture recap year review market report country newsletter"],
    ["Fund card: what kind of fund are you?", "investors.html?card=", "fund card share picture my fund rank wrapped type"],
    ["Every morning: your ChatGPT or Claude reads you the news", "today.html?morning=all", "every morning daily automation automate schedule task agent chatgpt gpt claude ai brief news digest email"],
    ["Your saved startups", "./?list=saved", "saved shortlist list starred favourites mine"],
    ["New startups this month", "./?isNew=1", "new latest recent added month"],
    ["Movers: stars, downloads, Hacker News, FDA, hiring", "movers.html", "movers moving trending hot github stars npm downloads hugging face models hacker news hiring jobs fda clearance clinical trials momentum growth signals traction"],
    ["Online sheet: a list as a link, or in Google Sheets", "sheet.html", "online sheet google sheets excel table link share export spreadsheet live formula importdata"],
    ["Check a list: who raised, who closed", "check.html", "check paste list pipeline portfolio csv sheet excel upload import bulk names websites enrich compare moved raised closed acquired demo day"],
    ["Raise radar: who raises next", "raise.html", "raise radar next round soon fundraising predict likely"],
    ["Just out of an accelerator, no round yet", "raise.html?tab=new", "demo day batch graduates new cohort yc raising now"],
    ["Startups that are hiring", "./?isHiring=1", "hiring jobs roles work careers"],
    ["Startups that raised in the last year", "./?isFunded=1", "raised funded money rounds"],
    ["Unicorns", "./?isUnicorn=1", "unicorns billion valuation"],
    ["Startups on a map", "./?view=map", "map globe world places cities"],
    ["Technoparks on a map", "parks.html?view=map", "map technopark teknopark harita cities"],
    ["Scouting Engine: find startups and founders with your own AI", "scout.html", "scouting engine scout find founders startups early hidden ai chatgpt claude prompt md file"],
    ["Hacker News launches", "projects.html?list=launches", "hacker news hn show launches launch products new"],
    ["Early projects: hackathon winners and finalists", "projects.html", "early projects hackathon winners finalists underrated hidden leads github builders side projects"],
    ["Match a fund thesis", "thesis.html", "thesis match fit fund"],
    ["Founder mafias: ex-Palantir, ex-Stripe, ex-SpaceX, ex-Peak", "alumni.html", "founder mafias mafia alumni ex former worked at left palantir stripe spacex google meta facebook amazon apple uber tesla openai deepmind anthropic mckinsey goldman nvidia airbnb coinbase founders background"],
    ["Turkey’s startup family tree: who came out of Peak, Getir, Akbank…", "alumni.html?tree=Turkey", "family tree map turkey turkish türkiye mafia mafya alumni soy ağacı peak getir akbank opsgenie yemeksepeti"],
    ["Founders who worked at Peak", "alumni.html?from=peak", "ex peak games mafia founders alumni turkey turkish istanbul gaming oyun"],
    ["Founders who worked at Dream Games", "alumni.html?from=dream-games", "ex dream games royal match mafia founders alumni turkey turkish istanbul"],
    ["Founders who worked at Palantir", "alumni.html?from=palantir", "ex palantir mafia founders alumni"],
    ["Founders who worked at Stripe", "alumni.html?from=stripe", "ex stripe mafia founders alumni"],
    ["Founders who worked at SpaceX", "alumni.html?from=spacex", "ex spacex mafia founders alumni"],
    ["Founders who worked at Google", "alumni.html?from=google", "ex google xoogler founders alumni"],
    ["Investors and what they back", "investors.html", "investors funds vc backers"],
    ["Funding rounds in Europe", "funding.html", "funding rounds deals raised europe"],
    ["US startups with a new grant", "funding.html?in=us", "us usa america grants sbir sttr nsf seed fund deep tech raised"],
    ["Demo days, startup events and deadlines", "events.html", "demo day days yc techstars speedrun summit web summit slush vivatech take off webrazzi hackathons events competitions grants calls deadlines apply"],
    ["Companies in technoparks", "parks.html", "technoparks teknopark teknokent technopark turkey turkish companies odtü itü arı yıldız bilişim vadisi gosb erciyes izmir r&d"],
    ["Research parks in the US", "parks.html?country=United+States", "technoparks usa america illinois cummings huntsville florida research park incubator companies"],
    ["Young companies in Turkey’s technoparks", "parks.html?country=Turkey&young=1", "teknopark teknokent incubator kuluçka young startups turkey"],
    ["Trends", "trends.html", "trends benchmark benchmarks median round size normal valuation compare deal charts statistics numbers insights share"],
    ["This week, ready to post", "today.html?post=1", "week digest newsletter linkedin post"],
    ["The free API and downloads", `${GITHUB}#-apis`, "api json csv excel download data developers"],
    ["Connect Claude, Cursor or VS Code", "connect.html", "ai assistant mcp server claude cursor chatgpt agent connect"],
    ["Paperfinch, the full one: book a call", "https://cal.com/paperfinch/demo?utm_source=startup-portfolios&utm_medium=find", "full version pricing price call book demo talk contact sales paperfinch associate associates ai analyst agent due diligence notes demo"],
    ["Star it on GitHub", GITHUB, "star github source code repository"],
  ].filter(([, url]) => url.includes("?") || /^(http|connect)/.test(url) || APPS[url] && links.some((a) => a.getAttribute("href") === url));
  const TRY = [
    ["Seed fintech in Turkey", "thesis"], ["Who backs climate startups in Germany?", "investors"],
    ["Your saved startups", "saved"], ["New startups this month", "new"], ["Startups on a map", "map"],
  ];

  let box, input, list, options = [], active = -1, turn = 0;
  let loading = false, go = false; // Enter before the names are there: it waits for them
  const thesisUrl = (page, t) => `${page}?${new URLSearchParams({ thesis: M.toParam(t) })}`;
  const startupUrl = (id) => `startup.html?${new URLSearchParams({ id })}`;
  const where = (r) => [M.ACCELERATOR_NAMES[r.source] || r.source, r.country, r.year].filter(Boolean).join(" · ");

  function build() {
    input = h("input", { type: "text", class: "ask-input", placeholder: "Find a startup or investor, or say what you back…", autocomplete: "off", spellcheck: "false", role: "combobox", "aria-expanded": "true", "aria-controls": "ask-list", "aria-autocomplete": "list", "aria-label": "Find a startup or investor, or say what you back" });
    list = h("div", { class: "ask-list", id: "ask-list", role: "listbox", "aria-label": "Results" });
    box = h("dialog", { class: "ask", "aria-label": "Find anything" },
      h("div", { class: "ask-head" }, h("span", { class: "glyph", "aria-hidden": "true" }), input, h("button", { type: "button", class: "ask-x" }, "Esc")),
      h("p", { class: "ask-hint" }, "A name, or plain words like “seed fintech in Turkey”. What you type stays in your browser."),
      list);
    document.body.append(box);
    box.querySelector(".ask-x").addEventListener("click", () => box.close());
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    input.addEventListener("input", () => { go = false; draw(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (options.length) pick((active + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      } else if (e.key === "Enter" && options[active]) {
        e.preventDefault();
        if (loading && active === 0) go = true; else options[active].click();
      }
    });
  }

  function pick(i) {
    active = i;
    options.forEach((o, n) => o.setAttribute("aria-selected", String(n === i)));
    if (options[i]) { input.setAttribute("aria-activedescendant", options[i].id); options[i].scrollIntoView({ block: "nearest" }); } else input.removeAttribute("aria-activedescendant");
  }

  function follow(e, a) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    box.close();
    if (a.target) return;
    e.preventDefault();
    visit(a.href);
  }

  function item(title, detail, url, kind) {
    const away = /^http/.test(url);
    const a = h("a", { class: "ask-opt", role: "option", tabindex: "-1", href: url, target: away ? "_blank" : null, rel: away ? "noopener" : null, "aria-selected": "false" },
      h("span", { class: "ask-arrow", "aria-hidden": "true" }, "→"), h("span", { class: "ask-title" }, title, detail && h("small", {}, detail)), kind && h("span", { class: "ask-kind" }, kind));
    a.addEventListener("click", (e) => follow(e, a));
    return a;
  }

  function show(items, note) {
    options = items;
    items.forEach((o, i) => { o.id = `ask-${i}`; });
    list.replaceChildren(...items, ...(note ? [h("p", { class: "ask-note" }, note)] : []));
    pick(items.length ? 0 : -1);
  }

  const INVESTOR = /\b(who\s+(backs?|funds?|invests?|finances?)|investors?|vcs?|backers?|funds?\s+(that|who|for|in|backing))\b/i;
  function thesisItems(q) {
    const t = M.parseThesis(q).thesis;
    if (M.isEmpty(t)) return [];
    const says = M.describe(t);
    const who = (t.themes.length || t.places.length || t.stages.length) && item(`Investors: ${says}`, "Ranked by the deals they have done in Europe", thesisUrl("investors.html", t), "Investors");
    const fit = item(`Startups: ${says}`, "Best fit first, with the reasons", thesisUrl("thesis.html", t), "Thesis");
    return (INVESTOR.test(q) ? [who, fit] : [fit, who]).filter(Boolean);
  }
  function placeItems(q) {
    const terms = M.fold(q).split(/\s+/).filter((t) => t.length > 1);
    if (!terms.length) return [];
    return PLACES.filter(([title, , words]) => { const w = M.fold(`${title} ${words}`).split(/\s+/); return terms.every((t) => w.some((x) => x.startsWith(t))); })
      .slice(0, 3).map(([title, url]) => item(title, "", url, "Go to"));
  }

  async function draw() {
    const mine = ++turn;
    const q = input.value.trim();
    loading = !!q;
    const ready = () => { loading = false; if (go && options[0]) { go = false; options[0].click(); } };
    if (!q) {
      const items = TRY.map(([text, what]) => {
        if (what === "thesis" || what === "investors") { const t = M.parseThesis(text).thesis; return item(text, "", thesisUrl(`${what}.html`, t)); }
        const url = { saved: "./?list=saved", new: "./?isNew=1", map: "./?view=map" }[what];
        return (what !== "saved" || marks.count("saved")) && item(text, "", url);
      }).filter(Boolean);
      show(items);
      const last = marks.list("opened").slice(-3).reverse();
      if (!last.length) return;
      const index = await load("search.json", F.open).catch(() => null);
      if (!index || mine !== turn) return;
      const rows = last.map((id) => index.rows.find((r) => r.id === id)).filter(Boolean);
      show([...rows.map((r) => item(r.name, where(r), startupUrl(r.id), "Opened")), ...items]);
      return;
    }
    const theses = thesisItems(q);
    const places = placeItems(q);
    const all = item(`Search startups for “${q.slice(0, 60)}”`, "Names, descriptions, founders and industries", `./?${new URLSearchParams({ q })}`, "Search");
    if (!options.length || !list.querySelector("[data-found]")) show([...theses, ...places, all], "Loading names…");
    let index, funds, left;
    try {
      [index, funds, left] = await Promise.all([load("search.json", F.open), load("funds.json").catch(() => []), load("alumni-names.json").catch(() => [])]);
    } catch (_) {
      if (mine === turn) { show([...theses, ...places, all], "Couldn’t load the names. Check your connection."); ready(); }
      return;
    }
    if (mine !== turn) return;
    const key = M.fold(q);
    const found = index.find(q, 6);
    const named = found.length && found[0].score > 60;
    const rows = found.map(({ row }) => item(row.name, [where(row), row.description].filter(Boolean).join(" · "), startupUrl(row.id), "Startup"));
    for (const r of rows) r.dataset.found = "1";
    const names = (f) => [f.name, ...(f.alsoWritten || [])].map(M.fold);
    const funders = key.length < 2 ? [] : funds.filter((f) => names(f).some((n) => n.startsWith(key) || n.includes(` ${key}`))).slice(0, 3)
      .map((f) => item(f.name, `${f.rounds} rounds in Europe since 2024`, `investors.html?${new URLSearchParams({ q: f.name })}`, "Investor"));
    const mafia = F.leftAs(left, q).map((p) => item(`Founders who left ${p.name}`, `${p.founders.toLocaleString("en")} with ${p.founders === 1 ? "a startup of their own" : "startups of their own"}, each with the proof`, `alumni.html?${new URLSearchParams({ from: p.slug })}`, "Mafia"));
    show(named ? [...rows.slice(0, 1), ...mafia, ...rows.slice(1), ...funders, ...theses, ...places, all] : [...theses, ...mafia, ...funders, ...places, ...rows, all]);
    ready();
  }

  function ask() {
    if (!box) build();
    if (box.open) return;
    input.value = "";
    options = [];
    box.showModal();
    draw();
    input.focus();
  }
  open.addEventListener("click", ask);
  // A whole list pasted into a search box: that is a job for "Check a list".
  document.addEventListener("paste", (e) => {
    if (!e.target.matches || !e.target.matches(".ask-input, #q") || !e.clipboardData) return;
    const text = e.clipboardData.getData("text/plain");
    if (text.split("\n").filter((l) => l.trim()).length < 3) return;
    try { sessionStorage.setItem("startups:pasted", text.slice(0, 400000)); } catch (_) { return; }
    e.preventDefault();
    location.assign("check.html");
  });
  addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || "") || e.target.isContentEditable;
    const combo = (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k";
    if (!combo && !(e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) return;
    if (!combo && document.querySelector("dialog[open]")) return;
    e.preventDefault();
    if (box && box.open) box.close(); else ask();
  });
})();
