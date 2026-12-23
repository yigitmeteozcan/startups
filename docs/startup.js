"use strict";
// startup.html?id=yc-stripe: one startup on its own page, to share or bookmark.
// Reads one small file (whole.js), not the whole dataset.

(() => {
  const { $, h, load, marks, visit } = window.UI;
  const F = window.StartupFind;

  function say(title, text) {
    $("startup").replaceChildren(h("div", { class: "loading" }, title, h("small", {}, text), h("p", {}, h("a", { class: "btn", href: "./" }, "See all startups"))));
    document.title = `${title} | Paperfinch Lite`;
  }

  async function draw() {
    const id = (new URLSearchParams(location.search).get("id") || "").slice(0, 160);
    const source = F.sourceOf(id);
    if (!source) { say("No startup with that link", "It may have been typed wrong. Search for its name instead."); return; }
    // The list we come from leaves the startup here, so its page opens at once.
    let c = null;
    try { c = JSON.parse(sessionStorage.getItem("startups:open")); } catch (_) { /* private window or broken value */ }
    if (!c || c.id !== id) c = null;
    try {
      c ||= await window.Whole.one(id).catch(async () => (await load(`by-source/${source}.json`)).find((x) => x.id === id));
    } catch (err) {
      say("Couldn’t load the startup", `${err.message}. Check your connection and refresh the page.`);
      return;
    }
    if (id !== (new URLSearchParams(location.search).get("id") || "").slice(0, 160)) return; // moved on meanwhile
    if (!c) { say("No startup with that link", "It may have been typed wrong. Search for its name instead."); return; }
    marks.set("opened", c.id, true);
    document.title = `${c.name}${c.description ? `: ${F.cut(c.description, 70)}` : ""} | Paperfinch Lite`;
    $("startup").replaceChildren(window.Profile.render(c, { heading: "h1", onOpen: (to) => { visit(window.Profile.url(to)); return true; } }));
  }

  addEventListener("popstate", draw);
  draw();
})();
