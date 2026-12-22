"use strict";
// "Every morning": the reader's own ChatGPT or Claude reads the news on this
// site to them. This page writes the request for a scheduled task and opens the
// chat with it filled in; the reader presses send. What the AI reads each time
// is one short page per field, docs/brief/<field>.md, written by src/brief.js.
// Any button with data-morning opens the box; its value can name the field.

(function (root, factory) {
  const X = factory();
  if (typeof module === "object" && module.exports) module.exports = X;
  else { root.Morning = X; X.start(root.UI); }
})(typeof self !== "undefined" ? self : this, () => {
  const SITE = "https://yigitmeteozcan.github.io/startups/";
  const FIELDS = [
    { id: "all", label: "Everything", themes: [] },
    { id: "ai", label: "AI", themes: ["ai"] },
    { id: "fintech", label: "Fintech", themes: ["fintech", "insurance", "crypto"] },
    { id: "health", label: "Health & biotech", themes: ["health", "bio"] },
    { id: "climate", label: "Climate & energy", themes: ["climate"] },
    { id: "software", label: "Software", themes: ["saas", "devtools", "data", "hr", "legal", "marketing"] },
    { id: "security", label: "Security & defence", themes: ["security", "defence"] },
    { id: "deeptech", label: "Deep tech", themes: ["deeptech", "semis", "space", "robotics", "industrial"] },
    { id: "consumer", label: "Consumer", themes: ["consumer", "commerce", "marketplace", "gaming", "media", "food", "travel", "fashion", "sports"] },
    { id: "mobility", label: "Mobility", themes: ["mobility", "logistics"] },
  ];
  const DAYS = { weekdays: "Every weekday", day: "Every day", monday: "Every Monday" };
  const TIMES = ["06:00", "07:00", "08:00", "09:00", "18:00"];
  const file = (id) => `brief/${id}.md`;
  const field = (id) => FIELDS.find((f) => f.id === id) || FIELDS[0];
  const tidy = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 200);

  function request({ field: id = "all", days = "weekdays", time = "08:00", zone = "", focus = "", lang = "" } = {}) {
    const mine = tidy(focus);
    return [
      "Set up a scheduled task for me, then do it once right now.",
      "",
      `When: ${(DAYS[days] || DAYS.weekdays).toLowerCase()} at ${TIMES.includes(time) ? time : "08:00"}${zone ? ` (${zone})` : ""}.`,
      `Each time: open ${SITE}${file(field(id).id)} and tell me what is new. It is a short page of dated facts with links: funding rounds, new startups, who may raise next, launches and deadlines.`,
      "",
      "How I want it:",
      "- Only what is dated after the last time you told me. The first time, the last 7 days.",
      `- Start with the three that matter most${mine ? " to me" : ""}, one line each, and say why.${mine ? ` I look for: ${mine}` : ""}`,
      "- Then the rest as a short list. Keep the link of every startup.",
      "- Nothing new? Say so in one line.",
      "- Use only what is on the page. Add no names or numbers of your own.",
      lang ? `- Write it in ${lang}.` : null,
      "",
      "If you cannot create scheduled tasks in this chat, tell me where I can, and give me today’s news anyway.",
    ].filter((l) => l !== null).join("\n");
  }
  const chatgpt = (text) => `https://chatgpt.com/?prompt=${encodeURIComponent(text)}`;
  const claude = (text) => `https://claude.ai/new?q=${encodeURIComponent(text)}`;

  function start(UI) {
    const { h, copy } = UI;
    const KEY = "startups:morning";
    let box = null, state = { field: "all", days: "weekdays", time: "08:00", focus: "" };
    try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (_) { /* private window */ }
    const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* private window */ } };
    let zone = "", lang = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) { /* old browser */ }
    try {
      const code = (navigator.language || "en").split("-")[0].toLowerCase();
      if (code !== "en") lang = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" }).of(code) || "";
    } catch (_) { /* old browser */ }
    const text = () => request({ ...state, zone, lang });

    function build() {
      const chips = h("div", { class: "mo-chips", role: "group", "aria-label": "What about" }, FIELDS.map((f) => h("button", { type: "button", class: "toggle", "data-mo": f.id }, f.label)));
      const pick = (key, list, label) => {
        const s = h("select", { "aria-label": label }, list.map(([v, l]) => h("option", { value: v }, l)));
        s.addEventListener("change", () => { state[key] = s.value; draw(); });
        return s;
      };
      const days = pick("days", Object.entries(DAYS), "Which days"), time = pick("time", TIMES.map((t) => [t, t]), "What time");
      const focus = h("input", { type: "text", maxlength: "200", autocomplete: "off", placeholder: "seed rounds in Turkey, B2B only", "aria-label": "Anything special you look for, optional" });
      focus.addEventListener("input", () => { state.focus = focus.value; draw(); });
      const says = h("pre", { class: "mo-text", tabindex: "0" });
      const open = (name) => h("a", { class: name === "ChatGPT" ? "btn btn-ink" : "btn", target: "_blank", rel: "noopener", "data-mo-open": name.toLowerCase() }, `Set up in ${name}`);
      const gpt = open("ChatGPT"), cl = open("Claude");
      const other = h("button", { type: "button", class: "btn", "data-mo-copy": "" }, "Copy for another AI");
      const after = h("p", { class: "mo-after", role: "status" });
      for (const [a, name] of [[gpt, "ChatGPT"], [cl, "Claude"]]) a.addEventListener("click", () => { after.replaceChildren(h("b", {}, `Press send in ${name}.`), " You get the first one right away, and the next one on time."); });
      other.addEventListener("click", () => copy(other, text(), "Copied, now paste it"));
      const close = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
      close.addEventListener("click", () => box.close());
      const read = h("a", { target: "_blank", rel: "noopener" }, "See what it reads");
      function draw() {
        keep();
        for (const b of chips.children) b.setAttribute("aria-pressed", String(b.dataset.mo === field(state.field).id));
        days.value = Object.hasOwn(DAYS, state.days) ? state.days : "weekdays";
        time.value = TIMES.includes(state.time) ? state.time : "08:00";
        if (focus.value !== state.focus) focus.value = state.focus || "";
        says.textContent = text();
        gpt.href = chatgpt(text());
        cl.href = claude(text());
        read.href = file(field(state.field).id);
      }
      chips.addEventListener("click", (e) => { const b = e.target.closest("[data-mo]"); if (b) { state.field = b.dataset.mo; draw(); } });
      box = h("dialog", { class: "pipe morning", "aria-labelledby": "mo-title" }, close,
        h("h2", { id: "mo-title" }, "Your own AI reads this to you every morning"),
        h("p", { class: "pipe-sub" }, "New rounds, new startups and who may raise next, from your ChatGPT or Claude. No account here, no email."),
        h("div", { class: "mo-row" }, h("b", {}, "What about?"), chips),
        h("div", { class: "mo-row mo-when" }, h("b", {}, "When?"), days, time),
        h("div", { class: "mo-row" }, h("b", {}, "Anything special? ", h("small", {}, "optional")), focus),
        h("div", { class: "mo-go" }, gpt, cl, other), after,
        h("details", { class: "mo-more" }, h("summary", {}, "What will be sent"), says,
          h("p", {}, "The chat opens with this filled in, and you press send. It becomes a scheduled task in your own account. ", read, ".")),
        h("p", { class: "mo-dev" }, "Have an agent of your own? Point it at ", h("a", { href: "llms.txt" }, "llms.txt"), " or ", h("a", { href: "https://github.com/yigitmeteozcan/startups/blob/main/integrations/README.md#ai-assistants", target: "_blank", rel: "noopener" }, "the MCP server"), "."));
      box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // beside the box
      document.body.append(box);
      return draw;
    }

    let draw = null;
    function show(id) {
      draw ||= build();
      if (id && FIELDS.some((f) => f.id === id)) state.field = id;
      draw();
      if (!box.open) box.showModal();
    }
    document.addEventListener("click", (e) => {
      const b = e.target instanceof Element && e.target.closest("[data-morning]");
      if (!b) return;
      e.preventDefault();
      show(b.dataset.morning);
    });
    if (new URLSearchParams(location.search).has("morning")) show(new URLSearchParams(location.search).get("morning"));
    Object.assign(api, { show });
  }

  const api = { FIELDS, DAYS, TIMES, file, request, chatgpt, claude, start };
  return api;
});
