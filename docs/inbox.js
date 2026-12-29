"use strict";
// The explorer's inbox: lists on the left, startups in the middle, the open
// one on the right. Built for going through many quickly: arrow keys or J / K
// to move, S to save, E to pass, X to tick, M to email, O to open the website. The keys only work
// while the inbox has focus, so they never get in the way of typing.

window.Inbox = (() => {
  const { h, marks, fmt, paid, joined, safeUrl } = window.UI;
  const M = window.ThesisMatch;
  const STEP = 50; // rows drawn at a time, more as you scroll
  const FIT = { strong: "Strong fit", good: "Good fit", possible: "Possible fit" };

  const NS = "http://www.w3.org/2000/svg";
  function icon(size, d, attrs) {
    const el = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    for (const [k, v] of Object.entries({ viewBox: `0 0 ${size} ${size}`, width: size, height: size, "aria-hidden": "true", ...attrs })) el.setAttribute(k, v);
    p.setAttribute("d", d);
    el.append(p);
    return el;
  }
  const LINE = { fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" };
  const OUT = () => icon(16, "M9.7 2.5h3.8v3.8M13.5 2.5 9 7M6.3 13.5H2.5V9.7M2.5 13.5 7 9", LINE);
  const IN = () => icon(16, "M9 3.2V7h3.8M9 7l4.5-4.5M7 12.8V9H3.2M7 9l-4.5 4.5", LINE);
  // The three lights of a Mac window. Unlike most copies of them, they work.
  const LIGHTS = {
    close: () => icon(12, "M3.7 3.7l4.6 4.6M8.3 3.7 3.7 8.3", LINE),
    less: () => icon(12, "M3 6h6", LINE),
    full: () => icon(12, "M3 3h4.4L3 7.4zM9 9H4.6L9 4.6z", { fill: "currentColor" }),
    back: () => icon(12, "M6.6 5.4V1.4l4 4zM5.4 6.6v4l-4-4z", { fill: "currentColor" }),
  };

  // hooks: boxes() -> [{ id, label, count, on, group }], onBox(id), fitOf(c),
  // isNew(c), onOpen(c | null, byHand), onPipe(c), onBack(), byId(id), emptyText(),
  // box(c) -> a tick box, onTick(c), onClose(), onFull(on)
  return function inbox(root, hooks) {
    const boxes = h("nav", { class: "boxes", "aria-label": "Lists" });
    const list = h("div", { class: "mails", role: "group", "aria-label": "Startups" });
    const pane = h("div", { class: "pane" });
    const title = h("span", { class: "win-title", role: "status", "aria-live": "polite" });
    const press = (cls, run) => { const b = h("button", { type: "button", class: cls }); b.addEventListener("click", run); return b; };
    const isFull = () => root.classList.contains("is-full");
    const red = press("light light-close", () => { setFull(false); hooks.onClose(); });
    const yellow = press("light light-less", () => setFull(false));
    const green = press("light light-full", () => setFull(!isFull()));
    const full = press("win-btn win-full", () => setFull(!isFull()));
    red.append(LIGHTS.close());
    yellow.append(LIGHTS.less());
    for (const [b, what] of [[red, "Close the inbox and show a plain list"], [yellow, "Back to the normal size"]]) { b.title = what; b.setAttribute("aria-label", what); }
    const acts = h("div", { class: "win-acts" }); // the explorer puts Export here while the window covers the page
    const head = h("div", { class: "mails-head" }); // and its "Select all" here, right above the boxes
    const back = h("button", { type: "button", class: "win-btn win-back" }, "← Back");
    const key = (k) => h("kbd", {}, k);
    const keys = h("div", { class: "keys", id: "win-keys" }, key("J"), key("K"), " move ", key("S"), " save ", key("E"), " pass ", key("X"), " tick ", key("M"), " email ", key("O"), " site");
    // Six keys at once is noise for somebody new: they show for those who press one, or ask.
    const KEYS = "startups:keys";
    const keysBtn = h("button", { type: "button", class: "win-keys", "aria-controls": "win-keys", "aria-expanded": "false" }, "Keys");
    const showKeys = (on) => { keys.hidden = !on; keysBtn.hidden = on; keysBtn.setAttribute("aria-expanded", String(on)); };
    let knowsKeys = false;
    try { knowsKeys = localStorage.getItem(KEYS) === "1"; } catch (_) { /* private window */ }
    showKeys(knowsKeys);
    const useKeys = () => { if (knowsKeys) return; knowsKeys = true; showKeys(true); try { localStorage.setItem(KEYS, "1"); } catch (_) { /* asks again next time */ } };
    keysBtn.addEventListener("click", useKeys);
    root.append(h("div", { class: "win-bar" }, back, h("div", { class: "win-left" }, h("div", { class: "lights", role: "group", "aria-label": "Window" }, red, yellow, green), keysBtn, keys), title, acts, full), h("div", { class: "win-body" }, boxes, h("div", { class: "mid" }, head, list), pane));
    const more = h("div", { class: "mails-more", "aria-hidden": "true" });

    let items = [];
    let drawn = 0;
    let current = null;
    let name = "";
    const narrow = () => matchMedia("(max-width: 900px)").matches;

    function drawBoxes() {
      let group = "";
      boxes.replaceChildren(...hooks.boxes().flatMap((b) => {
        const btn = h("button", { type: "button", class: "box", "aria-pressed": String(b.on), dataset: { box: b.id || "all" } }, h("span", {}, b.label), b.count != null && h("small", {}, b.id ? b.count.toLocaleString("en") : hooks.amount(b.count)));
        btn.addEventListener("click", () => hooks.onBox(b.id));
        const head = b.group && b.group !== group ? [h("span", { class: "boxes-label" }, b.group)] : [];
        group = b.group || group;
        return [...head, btn];
      }));
    }

    function row(c) {
      const fit = hooks.fitOf(c);
      const last = (c.rounds || [])[0];
      const saved = marks.has("saved", c.id);
      const gone = !c.isExit && c.status !== "inactive" && ["parked", "down"].includes(c.websiteStatus);
      const tags = [fit && FIT[fit.fit], c.isHiring && "Hiring", gone && "Website gone"].filter(Boolean);
      // The last round says more than the year of its accelerator.
      const raised = last && [paid(last) || last.stage || "Raised", fmt(last.date, { day: undefined })].join(", ");
      const why = last && last.date >= hooks.recent() ? null : window.StartupFind.reason(c); // a round of these weeks says more
      const when = why ? why.text : raised || (hooks.isNew(c) ? `New, ${joined(c)}` : joined(c));
      const b = h("button", { type: "button", class: `mail${saved ? " is-saved" : ""}`, "aria-current": c === current ? "true" : null, dataset: { id: c.id } },
        hooks.isNew(c) && !marks.has("opened", c.id) && h("span", { class: "mail-dot", title: "Just joined its accelerator" }),
        h("span", { class: "mail-top" }, h("b", {}, window.StartupNote.today(c)), h("span", why || raised || hooks.isNew(c) ? { class: "mail-raised", title: why ? why.title : raised ? "Its last known round" : `Listed since ${c.newSince}` } : {}, saved && "★ ", when)),
        h("span", { class: "mail-sub" }, [c.source === "turkeyraised" ? String(c.location || "").split(",").slice(0, -1).join(",") : M.ACCELERATOR_NAMES[c.source] || c.source, c.country].filter(Boolean).join(" · ")),
        c.description && h("span", { class: "mail-text" }, c.description),
        tags.length > 0 && h("span", { class: "mail-tags" }, tags.join(" · ")));
      b.addEventListener("click", () => open(c, true));
      const tick = hooks.box(c);
      return h("div", { class: `mail-row${tick.checked ? " selected" : ""}` }, tick, b);
    }

    function draw(until) {
      const next = items.slice(drawn, until);
      more.remove();
      list.append(...next.map(row));
      drawn += next.length;
      if (drawn < items.length) list.append(more);
    }
    const button = (c) => [...list.querySelectorAll(".mail")].find((b) => b.dataset.id === (c && c.id));

    function open(c, byHand) {
      const before = button(current);
      if (before) before.removeAttribute("aria-current");
      current = c;
      if (!c) {
        pane.replaceChildren(h("div", { class: "pane-none" }, hooks.emptyText()));
        root.classList.remove("is-reading");
        hooks.onOpen(null, byHand);
        return;
      }
      if (byHand) marks.set("opened", c.id, true);
      const b = button(c);
      if (b) { b.setAttribute("aria-current", "true"); const dot = b.querySelector(".mail-dot"); if (byHand && dot) dot.remove(); }
      const draw = () => pane.replaceChildren(window.Profile.render(c, { until: hooks.until && hooks.until(), fit: hooks.fitOf(c), onPipe: hooks.onPipe, onPass: () => { if (narrow()) close(); }, onOpen: (id) => { const x = hooks.byId(id); if (x) { open(x, true); pane.scrollTop = 0; } return !!x; } }));
      draw();
      pane.scrollTop = 0;
      // Links, founders' pages and records follow in a moment; the next two too, so flicking through is smooth.
      if (c.lean) window.Whole.whole([c]).then(() => {
        if (current !== c || c.lean) return;
        const top = pane.scrollTop, held = pane.contains(document.activeElement), note = pane.querySelector(".note:not([hidden])");
        draw();
        if (note) pane.querySelector(".strip-acts .btn-ink").click();
        pane.scrollTop = top;
        if (held && button(c)) button(c).focus({ preventScroll: true });
      });
      if (byHand) { const i = items.indexOf(c); window.Whole.whole(items.slice(i + 1, i + 3)); }
      if (byHand) root.classList.add("is-reading"); // on a phone the pane covers the list
      hooks.onOpen(c, byHand);
    }
    // Phone only: put the list back in front of the open startup.
    function close() {
      root.classList.remove("is-reading");
      const b = button(current);
      if (b) b.focus({ preventScroll: true });
      hooks.onOpen(null, true);
    }

    // The list changed (a filter, a save, a pass). Keeps the open startup when
    // it is still there; after a pass, the next one opens.
    // first: somebody just typed something, so the best match opens.
    function show(newItems, label, wanted, first) {
      const at = items.indexOf(current);
      // The same startup can come back as a new record, when the full list replaces the first one.
      if (current && !newItems.includes(current)) current = newItems.find((c) => c.id === current.id) || current;
      const held = list.contains(document.activeElement) || pane.contains(document.activeElement);
      const top = list.scrollTop;
      const kept = items.length > 0 && Math.abs(newItems.length - items.length) <= 1;
      items = newItems;
      title.replaceChildren(...label);
      name = title.textContent;
      drawBoxes();
      const keep = drawn;
      drawn = 0;
      list.replaceChildren();
      let next = wanted ? items.find((c) => c.id === wanted) || hooks.byId(wanted) : first ? items[0] : items.includes(current) ? current : at >= 0 ? items[Math.min(at, items.length - 1)] : items[0];
      if (!next) next = items[0] || null;
      draw(Math.max(STEP, Math.min(keep, 400), items.indexOf(next) < 400 ? items.indexOf(next) + 10 : 0));
      if (!items.length) list.append(h("div", { class: "mail-none" }, hooks.emptyText())); // phones: the pane is not in view
      list.scrollTop = !first && (kept || items.includes(current)) ? top : 0;
      if (next !== current || !next || !pane.firstChild) {
        open(next, false);
        const b = button(next);
        if (held && b) b.focus({ preventScroll: true });
        if (b && (b.offsetTop < list.scrollTop || b.offsetTop + b.offsetHeight > list.scrollTop + list.clientHeight)) list.scrollTop = Math.max(0, b.offsetTop - 60);
      } else if (held) {
        const b = button(next);
        if (b && !pane.contains(document.activeElement)) b.focus({ preventScroll: true });
      }
      if (wanted && next && next.id === wanted && narrow()) root.classList.add("is-reading");
    }

    function move(step) {
      const at = items.indexOf(current);
      const to = items[Math.min(items.length - 1, Math.max(0, at + step))];
      if (!to || to === current) return;
      if (items.indexOf(to) >= drawn) draw(items.indexOf(to) + STEP);
      open(to, true);
      const b = button(to);
      if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); }
    }

    list.addEventListener("scroll", () => { if (drawn < items.length && list.scrollTop + list.clientHeight > list.scrollHeight - 900) draw(drawn + STEP); }, { passive: true });
    root.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches("input:not([type=checkbox]), textarea, select")) return;
      const inList = list.contains(e.target);
      const k = e.key.toLowerCase();
      if ((inList && k === "arrowdown") || k === "j") move(1);
      else if ((inList && k === "arrowup") || k === "k") move(-1);
      else if (k === "s" && current) pane.querySelector(".save-btn").click();
      else if (k === "e" && current) pane.querySelector(".strip-acts .btn:nth-child(2)").click();
      else if (k === "x" && current) hooks.onTick(current);
      else if (k === "m" && current) pane.querySelector(".strip-acts .mail-btn").click();
      else if (k === "o" && current && safeUrl(current.website)) window.open(safeUrl(current.website), "_blank", "noopener");
      else if (k === "f") setFull(!isFull());
      else return;
      if (!inList || !k.startsWith("arrow")) useKeys();
      e.preventDefault();
    });
    function setFull(on) {
      const was = isFull();
      root.classList.toggle("is-full", on);
      document.documentElement.classList.toggle("no-scroll", on);
      const what = on ? "Back to the normal size (F or Esc)" : "Full screen (F)";
      for (const b of [green, full]) { b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", what); b.title = what; }
      green.replaceChildren(on ? LIGHTS.back() : LIGHTS.full());
      full.replaceChildren(on ? IN() : OUT());
      yellow.disabled = !on; // nothing to make smaller
      if (on !== was) hooks.onFull(on);
    }
    setFull(false);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isFull() && !e.defaultPrevented && !document.querySelector("dialog[open], .menu")) setFull(false); });
    back.addEventListener("click", () => hooks.onBack());

    // The next list starts at its first startup, whatever is open now.
    const restart = () => { current = null; items = []; };

    return { show, close, restart, boxes: drawBoxes, head, acts, get current() { return current; }, leave: () => { setFull(false); root.classList.remove("is-reading"); }, narrow };
  };
})();
