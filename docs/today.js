"use strict";
// "Today" page: what is new about the theses, investors and startups somebody
// follows, from data/feed.json. What they follow and what they have read stays
// in their browser (docs/follow.js).

(() => {
  const { $, h, extLink, load, paid, fmt, daysFromToday, marks, saveButton, email, emailButton, copy, toast, logo } = window.UI;
  const M = window.ThesisMatch;
  const Fo = window.Follow;
  const SITE = "https://yigitmeteozcan.github.io/startups/";
  const KINDS = { startup: ["New startup", "Startups"], round: ["Raised", "Rounds"], news: ["In the news", "Press"], call: ["Open call", "Calls"] };
  const here = window.UI.here;
  const STARTERS = [...(here ? [`Startups in ${here}`, `Seed in ${here}`] : []), "AI in the United States", "Seed fintech in Europe", "Climate in Germany", "Health in the United Kingdom"];
  const STEP = 60;
  const FEW = 4;     // of each kind a day, in the list of everything
  const NOUN = { startup: "new startups", round: "rounds", news: "stories", call: "open calls", filing: "rounds reported to the SEC" };
  const opened = new Set(); // "2026-12-23 round": days shown whole

  let feed = null;
  let view = null;   // Follow.current(feed)
  let box = "";      // "" until chosen: "for you" when there is something to show
  let kind = "";
  let shown = STEP;
  let folded = false;

  const accel = (id) => M.ACCELERATOR_NAMES[id] || id;
  const page = (id) => `startup.html?${new URLSearchParams({ id })}`;
  const everything = () => ({ id: "all", kind: "all", name: "Everything, last 30 days", items: feed.items, unread: 0 });
  const lists = () => [view.you, ...view.list];
  const open = () => [...lists(), everything()].find((b) => b.id === box) || (view.list.length ? view.you : everything());

  function dayName(added) {
    const d = added.slice(0, 10);
    const n = daysFromToday(d);
    return n >= 0 ? "Today" : n === -1 ? "Yesterday" : fmt(d, { weekday: "long", year: undefined });
  }

  // ── One line ────────────────────────────────────────────────────────────────
  function headline(i) {
    if (i.filing) return `Raised ${paid(i)}, reported to the SEC`;
    if (i.kind === "round") return [paid(i) ? `Raised ${paid(i)}` : "Raised a round", i.stage].filter(Boolean).join(", ");
    if (i.kind === "startup") return `Joined ${accel(i.source)}`;
    if (i.kind === "news") return "In the news";
    return `Apply by ${fmt(i.deadline)}`;
  }
  const asText = (i) => `${i.title}: ${i.kind === "news" ? i.text : headline(i)}${i.country ? ` (${i.country})` : ""}${(i.investors || []).length ? `, ${i.investors.slice(0, 3).join(", ")}` : ""}`;
  const linkOf = (i) => (i.startup && i.kind !== "news" ? `${SITE}${page(i.startup)}` : i.url || SITE);

  function row(i) {
    const fresh = view.isNew(i);
    const why = view.why.get(i.id) || [];
    const read = () => Fo.markRead([i.id]);
    const name = i.startup ? h("a", { href: page(i.startup) }, i.title) : extLink(i.url, i.title) || h("span", {}, i.title);
    if (name.tagName === "A") name.addEventListener("click", read);
    const press = i.kind === "news" && extLink(i.url, i.text);
    if (press) press.addEventListener("click", read);
    const people = (i.investors || []).slice(0, 5).flatMap((x, n) => [n ? ", " : "", h("a", { href: `funding.html?${new URLSearchParams({ q: x })}`, title: `Rounds with ${x}` }, x)]);
    const source = i.kind === "round" && extLink(i.url, "Source", { "aria-label": `${i.title}: source` });
    return h("article", { class: `td-item${fresh && box !== "all" ? " is-new" : ""}`, dataset: { id: i.id } },
      h("span", { class: `td-kind td-${i.kind}` }, KINDS[i.kind][0]),
      h("div", { class: "td-main" },
        h("h3", {}, name, i.kind !== "news" && h("span", { class: "td-what" }, headline(i))),
        press ? h("p", {}, press) : i.text && h("p", {}, i.text),
        people.length > 0 && h("p", { class: "td-who" }, "From ", people, i.investors.length > 5 && ` and ${i.investors.length - 5} more`),
        h("div", { class: "td-meta" },
          i.kind === "round" && Math.abs(daysFromToday(i.date) - daysFromToday(i.added.slice(0, 10))) > 1 && h("span", {}, `Announced ${fmt(i.date, { year: undefined })}`),
          i.country && h("span", {}, [i.place, i.country].filter(Boolean).join(", ")), (i.tags || []).slice(0, 2).map((t) => h("span", {}, t)),
          (i.sources || []).length > 0 && h("span", {}, `${i.sources.map(accel).join(", ")} startup`),
          why.filter((w) => box === "you" || box === "all" || why.length > 1).slice(0, 2).map((w) => h("span", { class: "td-why" }, w)))),
      h("div", { class: "td-acts" },
        i.startup && saveButton({ id: i.startup, name: i.title }, "link-btn"),
        emailButton("Email", () => ({ subject: asText(i).slice(0, 120), body: `${asText(i)}\n${i.kind !== "news" && i.text ? `${i.text}\n` : ""}\n${linkOf(i)}` }), "link-btn", { "aria-label": `Email ${i.title} to someone` }),
        source));
  }

  // ── The page ────────────────────────────────────────────────────────────────
  function drawLists(now) {
    const item = (b) => {
      const btn = h("button", { type: "button", class: "box", "aria-pressed": String(b.id === now.id) }, h("span", {}, b.name), h("small", { class: b.unread ? "is-unread" : "" }, (b.unread || b.items.length).toLocaleString("en")), b.unread > 0 && h("span", { class: "sr-only" }, " new"));
      btn.addEventListener("click", () => { box = b.id; shown = STEP; draw(); });
      if (!["thesis", "investor", "place"].includes(b.kind)) return btn;
      const x = h("button", { type: "button", class: "td-x", "aria-label": `Stop following ${b.name}` }, "×");
      const key = b.id.slice(2);
      x.addEventListener("click", () => {
        Fo.set(b.kind, key, false);
        toast("Not followed any more", b.name, { label: "Undo", run: () => Fo.set(b.kind, key, true) });
      });
      return h("div", { class: "td-box" }, btn, x);
    };
    const group = (label, kinds) => { const l = view.list.filter((b) => kinds.includes(b.kind)); return l.length ? [h("span", { class: "boxes-label" }, label), ...l.map(item)] : []; };
    $("lists").replaceChildren(...(view.list.length ? [item(view.you)] : []), item(everything()), ...group("Theses", ["thesis"]), ...group("Investors", ["investor"]), ...group("Founder mafias", ["place"]), ...group("Startups", ["saved"]));
    $("starters").hidden = view.list.some((b) => b.kind === "thesis");
  }

  // Forty rounds in one day is a wall: the largest few of each kind, the visitor's
  // own country first, and a line that opens the others.
  function short(items) {
    const days = new Map();
    for (const i of items) {
      const key = `${i.added.slice(0, 10)} ${i.filing ? "filing" : i.kind}`;
      if (!days.has(key)) days.set(key, []);
      days.get(key).push(i);
    }
    return [...days].flatMap(([key, l]) => {
      const near = [...l.filter((i) => here && i.country === here), ...l.filter((i) => !here || i.country !== here)];
      return opened.has(key) || l.length <= FEW + 1 ? near : [...near.slice(0, FEW), { rest: l.length - FEW, key, kind: l[0].filing ? "filing" : l[0].kind, added: l[0].added, next: near[FEW].id }];
    });
  }
  function restButton({ rest, key, kind: k, next }) {
    const b = h("button", { type: "button", class: "td-rest" }, `${rest.toLocaleString("en")} more ${NOUN[k]} that day`);
    b.addEventListener("click", () => {
      opened.add(key);
      draw();
      const a = [...document.querySelectorAll("#results .td-item")].find((x) => x.dataset.id === next)?.querySelector("a");
      if (a) a.focus({ preventScroll: true });
    });
    return b;
  }

  function draw() {
    if (!feed) return;
    view = Fo.current(feed);
    const now = open();
    box = now.id;
    drawLists(now);
    // On a phone the news comes first, the form is one tap away.
    if (!folded && matchMedia("(max-width: 900px)").matches) $("add").open = false;
    folded = true;
    const n = view.you.unread;
    document.title = `${n ? `(${n}) ` : ""}Today in startups: what is new for you`;
    $("lede").textContent = !view.list.length ? "Follow what you back and this page becomes yours: new startups that fit, rounds by the investors you watch, news about the ones you saved."
      : n ? `${n.toLocaleString("en")} new for you${Fo.get().since ? ` since ${fmt(Fo.get().since.slice(0, 10), { year: undefined })}` : " in the last seven days"}.` : "Nothing new for you since you last looked. What is new for everyone is below.";
    const count = (k) => now.items.filter((i) => i.kind === k).length;
    if (kind && !count(kind)) kind = "";
    $("kinds").replaceChildren(...[["", "All", now.items.length], ...Object.keys(KINDS).map((k) => [k, KINDS[k][1], count(k)])].map(([k, label, c]) => {
      const b = h("button", { type: "button", class: "seg", "aria-pressed": String(kind === k), disabled: !c }, label, h("small", {}, c.toLocaleString("en")));
      b.addEventListener("click", () => { kind = k; shown = STEP; draw(); });
      return b;
    }));
    const items = now.items.filter((i) => !kind || i.kind === kind);
    $("read").hidden = !n;
    $("mail").disabled = !items.length;

    const lines = box === "all" && !kind ? short(items) : items;
    const out = [];
    let last = "";
    for (const i of lines.slice(0, shown)) {
      const d = dayName(i.added);
      if (d !== last) out.push(h("h2", { class: "td-day" }, d));
      last = d;
      out.push(i.rest ? restButton(i) : row(i));
    }
    if (!items.length) out.push(quiet());
    if (lines.length > shown) {
      const more = h("button", { type: "button", class: "btn td-more" }, `Show ${Math.min(STEP, lines.length - shown)} more`);
      more.addEventListener("click", () => { shown += STEP; draw(); });
      out.push(more);
    }
    // Somebody who follows one startup has a quiet page: the rest of the news keeps it worth a visit.
    if (now.id === "you" && !kind && items.length < 8) {
      const mine = new Set(items.map((i) => i.id));
      const rest = everything();
      const others = rest.items.filter((i) => !mine.has(i.id)).slice(0, 10);
      if (others.length) {
        const all = h("button", { type: "button", class: "btn td-more" }, `See all ${rest.items.length.toLocaleString("en")} of the last 30 days`);
        all.addEventListener("click", () => { box = "all"; shown = STEP; draw(); scrollTo({ top: 0 }); });
        out.push(h("h2", { class: "td-day" }, "New for everyone"), ...others.map(row), all);
      }
    }
    $("results").replaceChildren(...window.Tips.between(["before", "week", "byhand", "scout", "news", "mail"], out, 9));
  }

  // ── Following something new ─────────────────────────────────────────────────
  function followThesis(text) {
    const { thesis } = M.parseThesis(text);
    if (M.isEmpty(thesis)) { $("thesis-note").textContent = "Couldn’t find a sector, place or stage in that. Try “seed fintech in Turkey”."; return; }
    $("thesis-note").textContent = "";
    $("thesis").value = "";
    const p = M.toParam(thesis);
    Fo.set("thesis", p, true);
    box = `t:${p}`;
    draw();
  }
  // No news this month: the startups that are there already, one tap away. For a
  // country with its name, its number and the newest of them.
  function quiet() {
    const mine = Fo.get().theses;
    const p = box.startsWith("t:") ? box.slice(2) : box === "you" && mine.length === 1 ? mine[0] : "";
    const t = p && M.fromParam(p);
    const country = t && t.places.length === 1 && p === M.toParam(M.fromParam(`in.${t.places[0]}`)) ? t.places[0] : "";
    const there = country && lands[country];
    const left = box.startsWith("p:") && box.slice(2).split(":");
    if (left) return h("div", { class: "loading td-quiet" }, `Nobody who left ${left[1]} was in the news in the last 30 days.`, h("a", { class: "btn", href: `alumni.html?${new URLSearchParams({ from: left[0] })}` }, `See everybody who left ${left[1]} →`));
    const link = p && h("a", { class: "btn", href: country ? `./?${new URLSearchParams({ country })}` : `thesis.html?${new URLSearchParams({ thesis: p })}` }, there ? `See the ${there.startups.toLocaleString("en")} startups from ${country} →` : "See the startups that fit →");
    return h("div", { class: "loading td-quiet" }, country ? `No news from ${country} in the last 30 days.` : "Nothing here in the last 30 days.",
      there && there.young && h("p", {}, "Newest there: ", there.young.flatMap((c, i) => [i ? ", " : "", h("a", { href: `startup.html?${new URLSearchParams({ id: c.id })}` }, c.name)])),
      link || h("small", {}, "Follow a wider thesis, or look at everything."));
  }
  let lands = {};
  // Every country with startups or rounds in the data, their own first.
  window.UI.everywhere().then((all) => {
    lands = all;
    const names = Object.keys(all);
    const option = (c) => h("option", { value: c }, `${c} (${all[c].startups.toLocaleString("en")})`);
    $("country").append(...(all[here] ? [option(here)] : []), ...names.filter((c) => c !== here).map(option));
    $("f-country").hidden = !names.length;
    draw();
  });
  $("f-country").addEventListener("submit", (e) => {
    e.preventDefault();
    const c = $("country").value;
    if (!c) { $("country").focus(); return; }
    const p = M.toParam(M.fromParam(`in.${c}`));
    $("country").value = "";
    Fo.set("thesis", p, true);
    box = `t:${p}`;
    draw();
    toast(`Following ${c}`, "New startups and rounds from there show up on this page.");
  });
  $("f-thesis").addEventListener("submit", (e) => { e.preventDefault(); followThesis($("thesis").value); });
  $("starters").append(...STARTERS.map((t) => { const b = h("button", { type: "button", class: "chip" }, t); b.addEventListener("click", () => followThesis(t)); return b; }));

  let names = null;
  const funds = () => load("fund-names.json").then((all) => {
    if (names) return names;
    names = new Map(all.map(([name]) => [M.fold(name), name]));
    $("funds").append(...all.slice(0, 1500).map(([name]) => h("option", { value: name })));
    return names;
  });
  $("investor").addEventListener("focus", () => funds().catch(() => {}), { once: true });
  $("f-investor").addEventListener("submit", async (e) => {
    e.preventDefault();
    const typed = $("investor").value.trim();
    if (!typed) return;
    const known = await funds().catch(() => new Map());
    const name = known.get(M.fold(typed));
    if (!name) { $("investor-note").textContent = `No investor called “${typed}” with three or more rounds in the data. Pick one from the list.`; return; }
    $("investor-note").textContent = "";
    $("investor").value = "";
    Fo.set("investor", name, true);
    box = `i:${name}`;
    draw();
  });

  $("read").addEventListener("click", () => {
    const before = { since: Fo.get().since, read: [...Fo.get().read] };
    Fo.markAll(feed);
    toast("All read", "New things will show up here with a dot.", { label: "Undo", run: () => { Object.assign(Fo.get(), before); Fo.markRead(["-"]); } });
  });
  $("mail").addEventListener("click", () => {
    const now = open();
    const items = now.items.filter((i) => !kind || i.kind === kind);
    const lines = [];
    let size = 0;
    for (const i of items) {
      const l = `- ${asText(i)}`;
      if (size + l.length > 1100 || lines.length === 14) break;
      size += l.length;
      lines.push(l);
    }
    if (lines.length < items.length) lines.push(`and ${(items.length - lines.length).toLocaleString("en")} more`);
    email({ subject: now.kind === "all" || now.kind === "you" ? "New startups and rounds" : `New: ${now.name}`, body: `${lines.join("\n")}\n\n${SITE}today.html` });
  });

  // This week as a text, ready to post: read only by who opens it.
  const post = $("post-box");
  post.addEventListener("toggle", async () => {
    if (!post.open || !$("copy").disabled) return;
    try {
      $("post").textContent = (await load("weekly.json")).week.post;
      $("copy").disabled = false;
    } catch (err) {
      $("post").textContent = `Couldn’t load it: ${err.message}.`;
    }
  });
  $("copy").addEventListener("click", async () => {
    if (!(await copy($("copy"), $("post").textContent))) getSelection().selectAllChildren($("post"));
  });
  if (new URLSearchParams(location.search).get("post")) post.open = true;

  addEventListener("follow", draw);
  addEventListener("marks", (e) => { if (e.detail !== "opened") draw(); });
  load("feed.json").then((d) => { feed = d; draw(); })
    .catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn’t load what’s new.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
