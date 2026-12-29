"use strict";
// Open jobs at startups in Turkey: data/turkey-jobs.json, made by src/turkey-jobs.js from
// the companies' own careers pages. One card for a company, its jobs below each other.

(() => {
  const { $, h, extLink, getJson, fmt, euros, fold, pager, shareMenu, SITE } = window.UI;
  const PER_PAGE = 20, SHOW = 5;
  const n = (x) => x.toLocaleString("en");
  const WEEK_AGO = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const ONLY = {
    funded: (x) => Boolean(x.proof.round), mafia: (x) => Boolean(x.proof.from),
    intern: (x, j) => Boolean(j.intern), remote: (x, j) => j.way === "remote" || j.way === "hybrid", new: (x, j) => isNew(j),
  };
  let data = null, list = [], page = 0, team = "", first = "";
  const only = new Set(), opened = new Set();
  // Everything looks new on the day we first read the pages: then only the company's own date counts.
  const isNew = (j) => (j.posted ? j.posted >= WEEK_AGO : Boolean(j.since) && j.since >= WEEK_AGO && j.since > first);
  const cityOf = (x, j) => j.place || x.city || "";
  const cities = (x, j) => cityOf(x, j).split(", ").filter(Boolean);

  function apply(keep) {
    const terms = fold($("q").value).split(/\s+/).filter(Boolean), city = $("city").value;
    list = data.list.map((x) => {
      const about = fold([x.name, x.what, x.sector, ...(x.proof.from || []).map((p) => p.name), ...(x.proof.parks || []).map((p) => p.name), ...(x.proof.programs || [])].join("\n"));
      const jobs = x.jobs.filter((j) => (!team || j.team === team) && (!city || cities(x, j).includes(city)) && [...only].every((k) => ONLY[k](x, j)) &&
        (!terms.length || ((hay) => terms.every((t) => hay.includes(t)))(`${about}\n${fold([j.title, j.team, cityOf(x, j)].join("\n"))}`)));
      return { ...x, jobs };
    }).filter((x) => x.jobs.length);
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    render(pages);
    writeUrl();
  }

  const profile = (x) => (x.id ? `startup.html?${new URLSearchParams({ id: x.id })}` : `parks.html?${new URLSearchParams({ q: x.name })}`);
  function proofs(x) {
    const { round, programs, from, parks } = x.proof;
    return [
      round && h("span", { class: "jb-proof" }, round.url ? extLink(round.url, round.amountEur ? `raised ${euros(round.amountEur)}` : "raised money") : round.amountEur ? `raised ${euros(round.amountEur)}` : "raised money", `, ${fmt(round.date, { day: undefined })}`),
      from && h("span", { class: "jb-proof" }, "founders ex-", from.flatMap((p, i) => [i ? ", " : "", h("a", { href: `alumni.html?${new URLSearchParams({ from: p.slug })}` }, p.name.replace(/ \(.*/, ""))])),
      programs && h("span", { class: "jb-proof" }, programs.slice(0, 2).join(", ")),
      parks && h("span", { class: "jb-proof" }, h("a", { href: `parks.html?${new URLSearchParams({ park: parks[0].id })}` }, parks[0].name)),
    ].filter(Boolean);
  }
  const WAY = { remote: "remote", hybrid: "hybrid", "on-site": "on site" };
  function job(x, j) {
    const facts = [j.place, WAY[j.way], j.intern && "internship"].filter(Boolean).join(" · ");
    return h("li", {}, extLink(j.url, j.title, { class: "jb-title" }), isNew(j) && h("span", { class: "badge b-new" }, "New"), facts && h("span", { class: "jb-facts" }, facts), h("span", { class: "jb-team" }, j.team));
  }
  function row(x) {
    const all = opened.has(x.page), more = x.jobs.length - SHOW, show = all || more < 2 ? x.jobs : x.jobs.slice(0, SHOW);
    return h("article", { class: "rr rr-new jb" }, h("div", { class: "rr-main" },
      h("div", { class: "jb-co" },
        h("div", { class: "name" }, h("a", { href: profile(x) }, x.name), x.city && h("small", {}, x.city)),
        x.what && h("p", { class: "jb-what" }, x.what),
        h("p", { class: "jb-proofs" }, proofs(x)),
        h("p", { class: "jb-seen" }, extLink(x.page, "Its careers page"), `, read ${fmt(x.checked, { year: undefined })}`)),
      h("div", {}, h("ul", { class: "jb-jobs" }, show.map((j) => job(x, j))),
        show.length < x.jobs.length && h("button", { type: "button", class: "btn-more", "data-more": x.page }, `${more} more jobs`))));
  }

  function render(pages) {
    for (const b of document.querySelectorAll("[data-team]")) b.setAttribute("aria-pressed", String(b.dataset.team === team));
    for (const b of document.querySelectorAll("[data-only]")) b.setAttribute("aria-pressed", String(only.has(b.dataset.only)));
    const jobs = list.reduce((k, x) => k + x.jobs.length, 0);
    $("count").textContent = `${n(jobs)} ${jobs === 1 ? "job" : "jobs"} at ${n(list.length)} ${list.length === 1 ? "company" : "companies"}`;
    $("btn-share").disabled = !list.length;
    const slice = list.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? slice.map(row) : [h("div", { class: "loading" }, "No open job matches.", h("small", {}, "Try another team, all cities, or fewer filters."))]));
    pager($("pager"), page, pages, (p) => { page = p; render(pages); writeUrl(true); $("results").scrollIntoView({ block: "start" }); });
  }

  function params() {
    const p = new URLSearchParams();
    if (team) p.set("team", team);
    if ($("city").value) p.set("city", $("city").value);
    for (const k of only) p.set(k, "1");
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    return p;
  }
  function readUrl() {
    const p = new URLSearchParams(location.search), has = (el, v) => [...el.options].some((o) => o.value === v);
    team = data.list.some((x) => x.jobs.some((j) => j.team === p.get("team"))) ? p.get("team") : "";
    $("city").value = has($("city"), p.get("city") || "") ? p.get("city") || "" : "";
    only.clear();
    for (const k of Object.keys(ONLY)) if (p.get(k) === "1") only.add(k);
    $("q").value = p.get("q") || "";
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function writeUrl(push) {
    const p = params();
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (push) history.pushState(null, "", url); else history.replaceState(null, "", url);
  }

  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => data && apply(), 150); });
  $("city").addEventListener("change", () => data && apply());
  document.addEventListener("click", (e) => {
    const b = e.target instanceof Element && e.target.closest("[data-team], [data-only], [data-more]");
    if (!b || !data) return;
    if ("more" in b.dataset) { opened.add(b.dataset.more); render(Math.max(1, Math.ceil(list.length / PER_PAGE))); return; }
    if ("team" in b.dataset) team = team === b.dataset.team ? "" : b.dataset.team;
    else if (only.has(b.dataset.only)) only.delete(b.dataset.only); else only.add(b.dataset.only);
    apply();
  });
  addEventListener("popstate", () => { if (data) { readUrl(); apply(true); } });
  $("btn-share").addEventListener("click", () => {
    const top = list.slice(0, 5).map((x) => `${x.name}: ${x.jobs.slice(0, 2).map((j) => j.title).join(", ")}`).join("\n"), jobs = list.reduce((k, x) => k + x.jobs.length, 0);
    shareMenu($("btn-share"), { url: `${SITE}jobs.html${params().size ? `?${params()}` : ""}`, text: `${n(jobs)} open ${team ? `${team} ` : ""}jobs at startups in Turkey, read on their own careers pages.\n\n${top}` });
  });

  getJson("turkey-jobs.json").then((d) => {
    // Jobs that are only abroad stay in the file: this page is about working in Turkey.
    data = { ...d, list: d.list.map((x) => ({ ...x, jobs: x.jobs.filter((j) => !j.abroad) })).filter((x) => x.jobs.length) };
    const jobs = data.list.flatMap((x) => x.jobs.map((j) => [x, j]));
    first = jobs.reduce((m, [, j]) => (j.since && (!m || j.since < m) ? j.since : m), "");
    const funded = data.list.filter((x) => x.proof.round).length;
    $("lede").replaceChildren(h("span", {}, h("b", {}, n(jobs.length)), ` open jobs at ${n(data.list.length)} companies, ${n(funded)} of them funded. Each one read on the company’s own careers page, none copied from LinkedIn. `, h("a", { href: "#how" }, "Why they are real")));
    const count = (key) => { const m = new Map(); for (const [x, j] of jobs) for (const k of key(x, j)) m.set(k, (m.get(k) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
    $("teams").replaceChildren(...count((x, j) => [j.team]).filter(([k]) => k !== "Other").map(([k, c]) => h("button", { type: "button", class: "toggle", "data-team": k, "aria-pressed": "false" }, `${k} `, h("small", {}, n(c)))));
    $("city").append(...count(cities).filter(([k]) => k !== "Türkiye").map(([k, c]) => h("option", { value: k }, `${k} (${n(c)})`)));
    for (const b of document.querySelectorAll("[data-only]")) b.hidden = !jobs.some(([x, j]) => ONLY[b.dataset.only](x, j));
    const others = d.elsewhere.filter((x) => x.proof.round || x.proof.from || x.proof.programs);
    $("elsewhere").hidden = !others.length;
    $("elsewhere").replaceChildren(h("h2", {}, "Startups that keep their jobs on another site"), h("p", {}, "We don’t read those boards, so we can’t say what is open. The links come from the startups’ own websites."),
      h("ul", { class: "jb-boards" }, others.map((x) => h("li", {}, extLink(x.url, x.name), h("span", {}, x.what)))));
    readUrl();
    apply(true);
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the jobs.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
