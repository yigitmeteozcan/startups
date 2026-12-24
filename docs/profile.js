"use strict";
// One startup, in full: what's new about it, the facts, founders, rounds,
// startups like it and investors with deals like it. Drawn both in the
// explorer's reading pane and on startup.html.

window.Profile = (() => {
  const { h, extLink, safeUrl, euros, paid, fmt, load, marks, toast, copy, saveButton, emailButton, logo, fitReasons } = window.UI;
  const M = window.ThesisMatch;
  const F = window.StartupFind;
  const N = window.StartupNote;
  const SITE = "https://yigitmeteozcan.github.io/startups/";

  const index = () => load("search.json", F.open);
  const funds = () => load("investors.json");
  const url = (id) => `startup.html?${new URLSearchParams({ id })}`;

  function section(title, more, ...body) {
    return h("section", { class: "p-sec" }, h("div", { class: "p-sec-head" }, h("h3", {}, title), more), ...body);
  }

  function badges(c) {
    const jobs = /^https:\/\/www\.ycombinator\.com\/companies\/[^/?#]+$/.test(c.sourceUrl || "") ? `${c.sourceUrl}/jobs` : "";
    return [
      c.isUnicorn && h("span", { class: "badge b-uni" }, "Unicorn"),
      c.isExit && h("span", { class: "badge b-exit" }, c.status === "public" ? "Public" : c.status === "acquired" ? "Acquired" : "Exit"),
      c.status === "inactive" && h("span", { class: "badge b-delisted" }, "Inactive"),
      c.isHiring && (jobs ? extLink(jobs, c.openRoles ? `${c.openRoles} open ${c.openRoles === 1 ? "role" : "roles"} →` : "Hiring →", { class: "badge b-hiring", title: `Open roles at ${c.name}` }) : h("span", { class: "badge b-hiring" }, "Hiring")),
      c.notStartup && h("span", { class: "badge b-delisted", title: "In the list of its source, but not counted as a startup" }, { partner: "Partner, not a startup", fund: "Fund, not a startup" }[c.notStartup] || "Services, not a startup"),
      c.isBCorp && h("span", { class: "badge b-bcorp" }, "B Corp"),
    ].filter(Boolean);
  }

  function founder(f) {
    const src = safeUrl(f.avatar);
    let face = h("span", { class: "face", "aria-hidden": "true" }, f.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase());
    if (src) {
      const letters = face;
      face = h("img", { class: "face", src, alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
      face.addEventListener("error", () => face.replaceWith(letters), { once: true });
    }
    const links = [["linkedin", "LinkedIn"], ["twitter", "X"], ["github", "GitHub"], ["website", "Website"]].map(([k, label]) => extLink(f[k], label, { "aria-label": `${f.name}: ${label}` })).filter(Boolean);
    return h("li", { class: "person" }, face, h("div", {},
      h("div", {}, h("b", {}, f.name), (f.role || f.active === false) && h("span", { class: "person-role" }, [f.role, f.active === false && "former"].filter(Boolean).join(", "))),
      links.length > 0 && h("div", { class: "person-links" }, links),
      f.bio && h("p", {}, f.bio)));
  }

  const round = (r) => h("li", {},
    h("b", { class: "wk-num" }, paid(r) || "–"),
    h("div", {}, h("div", {}, extLink(r.url, [r.stage || "Round", fmt(r.date, { day: undefined })].join(", "), { title: r.by || "Tech.eu Funding Explorer" }) || r.stage),
      (r.investors || []).length > 0 && h("small", {}, r.investors.flatMap((x, i) => [i ? ", " : "", h("a", { href: `investors.html?${new URLSearchParams({ q: x })}` }, x)]))));

  // The note is Markdown, for pasting elsewhere; here it reads as a page.
  function sheetOf(text) {
    const out = [];
    for (const block of text.split(/\n(?=#)|\n\n/)) {
      const lines = block.split("\n").filter(Boolean);
      if (!lines.length) continue;
      if (/^#+ /.test(lines[0])) out.push(h("h4", {}, lines.shift().replace(/^#+ /, "")));
      const items = lines.filter((l) => l.startsWith("- "));
      const rest = lines.filter((l) => !l.startsWith("- "));
      if (items.length) out.push(h("ul", {}, items.map((l) => h("li", {}, plainLinks(l.slice(2))))));
      if (rest.length) out.push(h("p", {}, plainLinks(rest.join("\n"))));
    }
    return h("div", { class: "note-text", tabindex: "0" }, out);
  }
  const brief = (s) => (s.length <= 140 ? s : `${s.slice(0, 140).replace(/\s+\S*$/, "")}…`);
  const plainLinks = (t) => t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");

  // What no public page answers, and who does.
  function beyond(c, team) {
    const who = team.sure && team.people[0] ? team.people[0].name : "the founder";
    return section("Not on any public page", null, h("div", { class: "beyond" },
      h("ul", {}, [
        [`Is ${who} who the pitch says?`, "Paperfinch looks behind the name: who it is, then the due diligence checks."],
        ["Does the pitch hold up?", "Forward it, and the analyst note comes back."],
        ["Does it fit your fund?", "Judged by your fund’s own rules, with the reasons."],
      ].map(([q, a]) => h("li", {}, h("b", {}, q), h("span", {}, a)))),
      h("a", { class: "btn btn-ink", "data-full": "", href: window.Full ? window.Full.call("startup") : "https://cal.com/paperfinch/demo", target: "_blank", rel: "noopener", "aria-haspopup": "dialog" }, "See the full one")));
  }

  // options: heading ("h1" on its own page), fit (thesis result), onOpen(id),
  // onPass(c), onPipe(c), until (a promise: what to wait for before loading more).
  function render(c, { heading = "h2", fit = null, onOpen, onPass, onPipe, until = null } = {}) {
    const former = N.formerNames(c);
    const found = { similar: [], investors: [] };

    // ── The strip: what's new, and what to do with it ──
    const pass = h("button", { type: "button", class: "btn btn-sm" });
    const drawPass = () => { const on = marks.has("passed", c.id); pass.textContent = on ? "Passed" : "Pass"; pass.setAttribute("aria-pressed", String(on)); };
    drawPass();
    pass.addEventListener("click", () => {
      const on = !marks.has("passed", c.id);
      marks.set("passed", c.id, on);
      drawPass();
      if (!on) return;
      toast("Passed", `${c.name} won’t show in your lists, on this device only.`, { label: "Undo", run: () => { marks.set("passed", c.id, false); drawPass(); } });
      if (onPass) onPass(c);
    });
    const noteBtn = h("button", { type: "button", class: "btn btn-sm btn-ink", "aria-expanded": "false", "data-tip": "note" }, "Analyst note");
    const sheet = h("section", { class: "note", hidden: true, "aria-label": `Analyst note on ${c.name}` });
    const drawNote = () => {
      const text = N.note(c, found);
      const copyBtn = h("button", { type: "button", class: "btn btn-sm" }, "Copy note");
      copyBtn.addEventListener("click", () => copy(copyBtn, text));
      sheet.replaceChildren(h("div", { class: "note-head" }, h("b", {}, "Analyst note"), h("span", {}, "Written from this data by fixed rules, no AI"), copyBtn), sheetOf(text));
    };
    noteBtn.addEventListener("click", () => {
      if (window.Tips) window.Tips.about({ startup: c.name });
      const open = sheet.hidden;
      if (open) drawNote();
      sheet.hidden = !open;
      noteBtn.setAttribute("aria-expanded", String(open));
    });
    const news = h("p", {});
    const drawNews = () => {
      const signals = N.signals(c);
      news.replaceChildren(...(signals.length
        ? [h("b", {}, signals.length === 1 ? "Signal: " : "Signals: "), ...signals.slice(0, 4).flatMap((s, i) => [i ? " · " : "", s.url ? extLink(s.url, s.text) : s.text])]
        : [h("b", {}, "No recent signal. "), "Nothing new about it in the data."]));
    };
    drawNews();
    const strip = h("div", { class: "strip" },
      h("span", { class: "glyph", "aria-hidden": "true" }), news,
      h("div", { class: "strip-acts" }, saveButton(c), pass, emailButton("Email", () => N.mail(c), "btn btn-sm", { title: "Send this startup to someone, from your own mail app", "data-tip": "mail" }), noteBtn));

    // ── Name, line, links ──
    const soc = c.social || {};
    const share = h("button", { type: "button", class: "link-btn" }, "Copy link");
    share.addEventListener("click", () => copy(share, `${SITE}${url(c.id)}`));
    const pipe = onPipe && h("button", { type: "button", class: "link-btn", "data-tip": "pipeline" }, "Add to pipeline");
    if (pipe) pipe.addEventListener("click", () => onPipe(c));
    const links = [
      extLink(N.site(c).url, N.site(c).label, { title: N.site(c).about || null }), extLink(soc.linkedin, "LinkedIn"), extLink(soc.person, "LinkedIn (a person)"), extLink(soc.twitter, "X"), extLink(soc.post, "A post about it"), extLink(soc.crunchbase, "Crunchbase"), extLink(soc.github, "GitHub"),
      N.hello(c) && emailButton(`Write to ${c.contactEmail}`, () => N.hello(c), "link-btn", { title: "The general address on its own website" }),
      extLink(c.sourceUrl, `${N.accelerator(c.source)} page`), share, pipe || h("a", { href: `./?${new URLSearchParams({ ids: c.id, pipe: 1 })}` }, "Add to pipeline"),
    ].filter(Boolean);
    const head = h("header", { class: "p-head" }, logo(c), h("div", {},
      h(heading, {}, N.today(c), former.length > 0 && h("small", {}, `formerly ${former.join(", ")}`), c.nameOriginal && h("small", {}, /[^\u0000-\u024f\u2000-\u206f]/.test(c.nameOriginal) ? c.nameOriginal : `listed as ${c.nameOriginal}`)),
      h("div", { class: "p-badges" }, badges(c)),
      c.description && h("p", { class: "p-desc" }, c.description),
      h("div", { class: "p-links" }, links)));

    const facts = h("dl", { class: "facts" }, N.facts(c).map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v))));

    const team = N.team(c);
    const ask = h("div", {});
    const drawAsk = () => { const list = N.questions(c, found); ask.replaceChildren(...(list.length ? [section("What to ask", null, h("ul", { class: "asks" }, list.map((q) => h("li", {}, q))))] : [])); };
    drawAsk();
    const similar = h("div", {});
    const investors = h("div", {});
    const more = heading !== "h1" && h("a", { class: "p-full", href: url(c.id) }, "Open its page →");

    const el = h("article", { class: "profile" }, strip, sheet,
      h("div", { class: "p-body" }, head,
        fit && section("Fits your thesis", null, fitReasons(fit.reasons)),
        facts,
        team.people.length > 0 && section(team.title, null, team.sure
          ? h("ul", { class: "people" }, team.people.map(founder))
          : h("p", { class: "p-note" }, `${team.people.length} names, without saying who founded it: ${team.people.map((f) => f.name).join(", ")}.`)),
        (c.rounds || []).length > 0 && section("Known rounds", c.rounds.some((r) => !r.by) ? extLink("https://funding.tech.eu/", "Tech.eu, CC BY 4.0") : h("span", {}, [...new Set(c.rounds.map((r) => r.by))].join(", ")), h("ul", { class: "wk-list" }, c.rounds.map(round))),
        (c.milestones || []).length > 0 && section("On record", h("span", {}, "FDA, clinical studies, US grants, EU projects"), h("ul", { class: "wk-list" }, c.milestones.map((x) => h("li", {}, h("div", {}, extLink(x.url, x.title) || x.title, h("small", {}, N.stepText(x))))))),
        window.Tips && window.Tips.sometimes(["note", "byhand", "week", "founder", "mail", "pipeline"]),
        similar, investors,
        h("p", { class: "p-fix" }, "Is it yours, or is something wrong? ", extLink(`https://github.com/yigitmeteozcan/startups/issues/new?${new URLSearchParams({ template: "data-issue.md", title: `Correct: ${c.name}`, body: `**Startup**\n${c.name} (\`${c.id}\`)\n${SITE}${url(c.id)}\n\n**What should change**\n\n\n**A link that shows it**\n\n` })}`, "Correct it on GitHub →")),
        ask, M.investable(c) && beyond(c, team), more));

    // The rest needs more files: a small one after a moment, so flicking through
    // is free, and two big ones when somebody gets that far or opens the note.
    let near;
    const wanted = new Promise((resolve) => { near = resolve; });
    noteBtn.addEventListener("click", near);
    setTimeout(async () => {
      await until;
      if (!el.isConnected) return;
      const eye = new IntersectionObserver((seen) => { if (seen.some((x) => x.isIntersecting)) { eye.disconnect(); near(); } }, { rootMargin: "400px" });
      for (const x of [similar, el.querySelector(".p-fix")]) eye.observe(x); // or somebody who jumps to the end misses it
      const movers = await load("movers.json").catch(() => null);
      c.moving = N.moving(c, movers);
      if (c.moving.length) drawNews();
      await wanted;
      if (!el.isConnected) return;
      const [ix, all] = await Promise.all([index().catch(() => null), funds().catch(() => [])]);
      if (!el.isConnected) return;
      if (ix) {
        found.similar = ix.similar(c, 6);
        if (found.similar.length) {
          drawAsk();
          similar.replaceChildren(section("Similar startups", h("a", { href: `scout.html?${new URLSearchParams({ mode: "startups", for: `Startups like ${c.name}${c.description ? ` (${brief(c.description)})` : ""}, before they raise. Not ${c.name} itself.` })}`, title: "With your own ChatGPT or Claude" }, "Scout for new ones →"), h("ul", { class: "alike" }, found.similar.map(({ row }) => {
            const a = h("a", { href: url(row.id) }, h("b", {}, row.name), h("span", {}, [N.accelerator(row.source), row.country, row.year].filter(Boolean).join(" · ")), row.description && h("small", {}, row.description));
            if (onOpen) a.addEventListener("click", (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && onOpen(row.id)) e.preventDefault(); });
            return h("li", {}, a);
          }))));
        }
      }
      const who = N.backers(c, all);
      if (who && who.list.length) {
        found.investors = who.list;
        investors.replaceChildren(section("Investors with deals like this", h("a", { href: `investors.html?${new URLSearchParams({ thesis: M.toParam(who.thesis) })}` }, "All of them →"),
          h("ul", { class: "backers" }, who.list.map(({ fund }) => h("li", {}, h("a", { href: `investors.html?${new URLSearchParams({ q: fund.name })}` }, fund.name), h("small", {}, `${fund.rounds} rounds since 2024`)))),
          h("p", { class: "p-note" }, `${M.describe(who.thesis)}. Counted from European rounds (Tech.eu, CC BY 4.0).`)));
      }
      if (!sheet.hidden) drawNote();
    }, 180);
    return el;
  }

  return { render, url };
})();
