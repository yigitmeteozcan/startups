"use strict";
// Connect Claude and other assistants: which app, its steps, and lines to copy.

(() => {
  const { $, h, copy, here } = window.UI;
  const APPS = ["desktop", "code", "cursor", "vscode", "web"];
  function show(app, keep) {
    for (const b of document.querySelectorAll("[data-app]")) b.setAttribute("aria-pressed", String(b.dataset.app === app));
    for (const a of APPS) $(`app-${a}`).hidden = a !== app;
    if (keep) history.replaceState(null, "", `#${app}`);
  }
  $("apps").addEventListener("click", (e) => { const b = e.target.closest("[data-app]"); if (b) show(b.dataset.app, true); });
  for (const line of document.querySelectorAll(".cn-line")) {
    const b = h("button", { type: "button", class: "btn" }, "Copy");
    b.addEventListener("click", () => copy(b, line.querySelector("code").textContent));
    line.append(b);
  }
  // The radar covers Europe and Turkey: ask about the visitor's own country there.
  if (window.ThesisMatch.REGIONS.Europe.includes(here)) $("ask-place").textContent = /^United/.test(here) ? `the ${here}` : here;
  for (const li of $("asks").children) {
    const b = h("button", { type: "button", class: "btn-link btn", "aria-label": "Copy this question" }, "Copy");
    b.addEventListener("click", () => copy(b, li.querySelector("q").textContent));
    li.append(b);
  }
  const asked = location.hash.slice(1);
  show(APPS.includes(asked) ? asked : matchMedia("(max-width: 700px)").matches ? "web" : "desktop");
})();
