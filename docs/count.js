"use strict";
// The number of startups, moving. It runs up when the page opens, from where it was a
// week ago; what the last update brought comes in over the three hours until the next
// one, one startup at a time; and a new total arrives while the page stays open. It is
// never higher than what the list holds (src/growth.js writes the steps).

(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else root.StartupCount = make();
})(typeof self !== "undefined" ? self : this, () => {
  const PACE = 3 * 3600000;
  const RUN = 1100; // ms, the run up
  const HELD = 150; // most startups held back; the rest of a big update shows at once

  // How many to show now: the total, less those still on their way.
  function paced({ startups, added, at }, now = Date.now()) {
    const left = 1 - (now - Date.parse(at)) / PACE;
    if (!(added > 0) || !(left > 0)) return startups;
    return startups - Math.ceil(Math.min(added, HELD) * Math.min(1, left));
  }

  // The element for the row of numbers; growth can come later, and again.
  function make(h, startups) {
    const num = h("span", {}), up = h("i", { class: "stat-up", hidden: true });
    const box = h("div", { class: "stat stat-count" }, h("b", {}, num, up), h("span", {}, "startups"));
    let growth = { startups }, shown = 0, running = false;
    const put = (n) => {
      shown = n;
      num.textContent = n.toLocaleString("en");
      for (const e of document.querySelectorAll("[data-total]")) e.textContent = (n - e.dataset.total).toLocaleString("en");
    };
    // The same number elsewhere on the page moves along, also with `less` of them
    // hidden by the visitor; any other stays as it is.
    const amount = (n, less = 0) => (n + less === growth.startups ? h("span", { "data-total": String(less), "aria-live": "off" }, (shown - less).toLocaleString("en")) : n.toLocaleString("en"));
    const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

    function run(from, to) {
      if (from >= to || still() || document.hidden) { put(to); return; }
      running = true;
      const start = performance.now();
      const step = (t) => {
        const x = Math.min(1, Math.max(0, (t - start) / RUN));
        put(Math.round(from + (to - from) * (1 - (1 - x) ** 3)));
        if (x < 1) requestAnimationFrame(step); else running = false;
      };
      requestAnimationFrame(step);
    }
    function tick() {
      const n = paced(growth);
      if (running || n === shown) return;
      const more = n > shown;
      put(n);
      if (more && !still()) { num.classList.remove("is-new"); void num.offsetWidth; num.classList.add("is-new"); }
    }
    function grow(next) {
      if (!next || !(next.startups > 0)) return;
      const first = !growth.at && !growth.week;
      growth = next;
      up.hidden = !(next.week > 0);
      up.textContent = `+${Number(next.week || 0).toLocaleString("en")}`;
      up.title = `${Number(next.week || 0).toLocaleString("en")} startups added in the last seven days. What the last update brought is counted in over the three hours after it.`;
      const n = paced(next);
      if (first && next.week > 0) run(Math.max(0, n - next.week), n);
      else tick();
    }
    put(startups);
    setInterval(tick, 1000);
    addEventListener("growth", (e) => grow(e.detail));
    return { box, grow, amount, total: (n) => { if (n > 0 && n !== growth.startups) { growth = { ...growth, startups: n }; tick(); } } };
  }

  return { paced, make, PACE };
});
