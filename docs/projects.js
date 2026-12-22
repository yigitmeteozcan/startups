"use strict";
// Early projects: hackathon winners and finalists, from data/projects.json.
// The result is what the team says about itself, and the page says so.

(() => {
  const { $, h, extLink, safeUrl, getJson, iso, fmt, today, fold, pager, marks, emailButton } = window.UI;
  const PER_PAGE = 25;
  const THEMES = new Map(window.ThesisMatch.THEMES.map((t) => [t.id, t.label]));
  const RESULTS = { winner: "Winner", podium: "2nd or 3rd place", finalist: "Finalist", "took-part": "Took part" };
  const SORTS = {
    signals: () => 0, // the file's own order
    newest: (a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0),
    stars: (a, b) => b.stars - a.stars,
  };
  const on = { building: false, site: false, saved: false };
  let projects = [];
  let result = "";
  let page = 0;

  const TESTS = { building: (p) => p.stillBuilding, site: (p) => Boolean(p.site), saved: (p) => marks.has("early", p.id) };

  function apply(keep) {
    const terms = fold($("q").value).split(/\s+/).filter(Boolean);
    const theme = $("theme").value;
    const filtered = projects.filter((p) => (!result || p.result === result) && (!theme || p.themes.includes(theme)) &&
      Object.keys(on).every((k) => !on[k] || TESTS[k](p)) && terms.every((t) => p.hay.includes(t))).sort(SORTS[$("sort").value]);
    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    page = keep ? Math.min(page, pages - 1) : 0;
    $("count").textContent = `${filtered.length.toLocaleString()} ${filtered.length === 1 ? "project" : "projects"}`;
    document.querySelectorAll("[data-result]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.result === result)));
    for (const k of Object.keys(on)) $(k).setAttribute("aria-pressed", String(on[k]));
    const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
    $("results").replaceChildren(...(slice.length ? window.Tips.between(["early", "screen"], slice.map(card)) : [h("div", { class: "loading" }, on.saved && !marks.count("early") ? "Nothing saved yet." : "No project matches.", h("small", {}, on.saved && !marks.count("early") ? "Press Save on a project to keep it here, on this device." : "Try fewer words or another topic."))]));
    pager($("pager"), page, pages, (p) => { page = p; apply(true); $("results").scrollIntoView({ block: "start" }); });
    writeUrl();
  }

  const weeks = (p) => Math.floor((Date.parse(p.pushedAt) - Date.parse(p.createdAt)) / (7 * 86400000));
  const host = (u) => new URL(u).hostname.replace(/^www\./, "");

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

  function mail(p) {
    return { subject: `Early project: ${p.name}`, body: [
      p.about || p.summary, "",
      `${RESULTS[p.result]}${p.event ? `, ${p.event}` : ""} (the team’s own words)`,
      p.site ? `Website: ${p.site}` : "", `Code: ${p.url}`,
      p.stillBuilding ? `Still being built: last change ${fmt(p.pushedAt)}` : "", "",
      `Found on ${location.origin}${location.pathname}?q=${encodeURIComponent(p.name)}`,
    ].filter((l, i, a) => l || a[i - 1]).join("\n") };
  }

  function card(p) {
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
          p.stars > 0 && h("span", { class: "chip" }, `★ ${p.stars.toLocaleString()}`),
          p.themes.slice(0, 3).map((t) => THEMES.has(t) && h("span", { class: "chip chip-src" }, THEMES.get(t))),
          h("span", {}, `${p.source === "GitHub" ? "On GitHub since" : "Shown on"} ${fmt(p.createdAt)}`))),
      h("div", { class: "event-act" }, saveBtn(p), emailButton("Email it", () => mail(p))));
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    $("q").value = p.get("q") || "";
    result = p.get("result") in RESULTS ? p.get("result") : "";
    for (const k of Object.keys(on)) on[k] = p.get(k) === "1";
    for (const id of ["theme", "sort"]) if ([...$(id).options].some((o) => o.value === p.get(id))) $(id).value = p.get(id);
    page = Math.max(0, (parseInt(p.get("page"), 10) || 1) - 1);
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if ($("q").value.trim()) p.set("q", $("q").value.trim());
    if (result) p.set("result", result);
    if ($("theme").value) p.set("theme", $("theme").value);
    if ($("sort").value !== "signals") p.set("sort", $("sort").value);
    for (const k of Object.keys(on)) if (on[k]) p.set(k, "1");
    if (page) p.set("page", String(page + 1));
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    if (url !== `${location.pathname}${location.search}`) history.replaceState(null, "", url);
  }

  let t;
  $("q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 150); });
  for (const id of ["theme", "sort"]) $(id).addEventListener("change", () => apply());
  $("results-by").addEventListener("click", (ev) => { const b = ev.target.closest("[data-result]"); if (b) { result = b.dataset.result; apply(); } });
  for (const k of Object.keys(on)) $(k).addEventListener("click", () => { on[k] = !on[k]; apply(); });

  getJson("projects.json").then((data) => {
    projects = data.filter((p) => p && p.name && safeUrl(p.url)).map((p) => ({ ...p, themes: p.themes || [], hay: fold([p.name, p.summary, p.about, p.event, p.language, (p.themes || []).map((x) => THEMES.get(x)).join(" ")].join("\n")) }));
    const stat = (v, label) => h("div", { class: "stat" }, h("b", {}, v.toLocaleString()), h("span", {}, label));
    const count = (f) => projects.filter(f).length;
    const month = iso(today() - 30 * 86400000);
    $("stats").replaceChildren(
      stat(projects.length, "projects"),
      stat(count((p) => p.stillBuilding), "still being built"),
      stat(count((p) => p.site), "with a website"),
      stat(count((p) => p.createdAt >= month), "from the last 30 days"),
    );
    $("results-by").append(...["", ...Object.keys(RESULTS).filter((k) => projects.some((p) => p.result === k))].map((k) =>
      h("button", { type: "button", class: "seg", "data-result": k, "aria-pressed": "false" }, k ? { winner: "Winners", podium: "2nd & 3rd", finalist: "Finalists", "took-part": "Took part" }[k] : "All")));
    const themes = [...THEMES].map(([id, label]) => [id, label, count((p) => p.themes.includes(id))]).filter((x) => x[2]).sort((a, b) => b[2] - a[2]);
    $("theme").append(...themes.map(([id, label, n]) => h("option", { value: id }, `${label} (${n})`)));
    readUrl();
    apply(true);
  }).catch((err) => $("results").replaceChildren(h("div", { class: "loading" }, "Couldn't load the projects.", h("small", {}, `${err.message}. Check your connection and refresh the page.`))));
})();
