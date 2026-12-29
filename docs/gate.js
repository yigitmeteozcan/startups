"use strict";
// Before every export: who made this list, in three slides anybody understands.
// There are several sets, each about one thing Paperfinch does, and every export
// shows the next one. The work e-mail is asked for once, on the last slide of the
// first export. Gate.before(run) shows the next set and then runs. The first time
// somebody opens the site a single screen says what it is (Gate.hello).
//
// The e-mails go into the maker's own Google Form and from there into their own
// sheet, nowhere else and never into this repository. FORM is the id in the form's
// link (/forms/d/e/<id>/viewform), MAIL and NEWS are the names of its two questions
// (entry.123). While FORM is empty no e-mail is asked for, because it could not be
// kept: the last slide then gives the list. A page that asks needs
// https://docs.google.com in the connect-src of its policy.

(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Gate = api;
})(typeof self !== "undefined" ? self : this, (root) => {
  const FORM = "1FAIpQLSeiXTC4TO4UKAts8t_ZVyz7HTLYKiZs9XqcFYbJSWM3UkZDjg", MAIL = "entry.1997270331", NEWS = "entry.1344767955";
  const KEY = "startups:gate";
  const HOST = "https://docs.google.com";

  // Mail anybody can open in a minute. Universities are fine: many technopark
  // firms and funds write from there.
  const FREE = /^(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|rocketmail|icloud|me|mac|aol|proton|protonmail|pm|gmx|web|mail|inbox|yandex|ya|qq|163|126|sina|naver|hanmail|daum|mynet|ttmail|superonline|zohomail|hey|duck|fastmail|tutanota|tuta|mailinator|yopmail|guerrillamail|sharklasers|10minutemail|tempmail|temp-mail|trashmail|maildrop|getnada)\.[a-z]{2,4}(\.[a-z]{2})?$/i;
  const SHAPE = /^[^\s@,;<>()"]+@([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
  // "" when it is fine, else what to tell the visitor.
  function wrong(mail) {
    const m = String(mail || "").trim();
    if (!m) return "Type your work email first.";
    if (!SHAPE.test(m)) return "That doesn’t look like an email yet.";
    if (FREE.test(m.split("@")[1])) return "Your work email, please. This one is a private address.";
    return "";
  }

  const read = () => { try { return JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };
  let here = {}; // a private window forgets on reload, but not on the next click
  const write = (x) => { here = { ...read(), ...here, ...x }; try { root.localStorage.setItem(KEY, JSON.stringify(here)); } catch (_) { /* private window */ } };
  const been = () => ({ ...read(), ...here });
  const left = () => !FORM || Boolean(been().left);

  // The answer of the form can't be read from here; only a lost connection shows.
  const send = (mail, news) => root.fetch(`${HOST}/forms/d/e/${FORM}/formResponse`, { method: "POST", mode: "no-cors", credentials: "omit", body: new URLSearchParams({ [MAIL]: mail, [NEWS]: news ? "yes" : "no" }) });

  // ── The sets ────────────────────────────────────────────────────────────────
  // One thing per set: what goes wrong today, what Paperfinch does, what you get.
  // Words a tired partner reads in two seconds. chapter: where the demo shows it.
  const SETS = [
    { id: "pitch", chapter: 1, slides: [
      ["The deal you’ll regret is in your inbox.", "Unread since Tuesday. Another fund has already called them.", "miss"],
      ["Forward it. Go to lunch.", "A chatbot sums up the deck. Paperfinch does the work after it.", "do"],
      ["Come back. Say yes or no.", "Judged by your fund’s own rules, before the other fund calls.", "say"]] },
    { id: "chats", chapter: 5, slides: [
      ["80 unread messages.", "One of them is a great startup. Which one?", "chat"],
      ["Paperfinch reads them all.", "It finds the startups. It skips the rest.", "found"],
      ["You get a short list.", "Who they are, what they do. You pick who to meet.", "short"]] },
    { id: "table", chapter: 2, slides: [
      ["Copy. Paste. Copy. Paste.", "Your startup table doesn’t fill itself in.", "empty"],
      ["With Paperfinch, it does.", "Name, website, founders, city. Every box, filled in for you.", "full"],
      ["Excel, Airtable, Notion, monday.", "Keep the one you use. Just stop typing.", "tools"]] },
    { id: "call", chapter: 4, slides: [
      ["Your call is in 10 minutes.", "You haven’t opened their deck.", "clock"],
      ["Paperfinch did your homework.", "It checked the team, found the competitors and what doesn’t add up.", "sheet"],
      ["You walk in ready.", "And the founder notices.", "talk"]] },
    { id: "early", chapter: 3, slides: [
      ["You read about a startup in the news.", "Too late. Somebody else invested.", "late"],
      ["Paperfinch looks earlier.", "It finds founders before they raise money.", "ahead"],
      ["You write to them first.", "Only people who fit your fund.", "first"]] },
    { id: "voice", chapter: 6, slides: [
      ["“Quick one…” Ten minutes long.", "Your partner sent a voice message from a taxi.", "voice"],
      ["Paperfinch listens for you.", "It writes down the tasks, and does them.", "tasks"],
      ["Not sure? It asks you.", "One short question. You answer. Done.", "reply"]] },
  ];

  function picture(h, kind) {
    const row = (icon, text, cls) => h("span", { class: `gt-row ${cls || ""}` }, h("i", {}, icon), text);
    const bars = (n) => Array.from({ length: n }, () => h("u", {}));
    const grid = (cells, cls) => h("span", { class: `gt-grid ${cls}` }, ["Name", "Website", "Founder", "City"].map((x) => h("b", {}, x)), cells.map((x) => h("i", {}, x)));
    const PIC = {
      miss: () => [h("span", { class: "gt-msg" }, "Tuesday: Hi! We’re raising. Can we talk?"), h("span", { class: "gt-msg" }, "Thursday: Did you see my email?"), h("span", { class: "gt-msg is-hit" }, "Friday: We signed with another fund.")],
      do: () => [row("✓", "Founders checked"), row("✓", "Competitors found"), row("✓", "Note written, reply drafted"), row("✓", "Pipeline filled in")],
      say: () => [h("span", { class: "gt-note" }, h("b", {}, "Your one-page note"), bars(3)), h("span", { class: "gt-two" }, h("b", { class: "is-yes" }, "Meet"), h("b", {}, "Pass"))],
      chat: () => [h("span", { class: "gt-msg" }, "Happy Friday all 🎉"), h("span", { class: "gt-msg" }, "Who has the Wi-Fi password?"), h("span", { class: "gt-msg" }, "My cousin started a robot company"), h("span", { class: "gt-msg" }, "Lunch?"), h("b", { class: "gt-count" }, "80")],
      found: () => [h("span", { class: "gt-msg is-off" }, "Happy Friday all 🎉"), h("span", { class: "gt-msg is-off" }, "Who has the Wi-Fi password?"), h("span", { class: "gt-msg is-hit" }, "My cousin started a robot company"), h("span", { class: "gt-msg is-off" }, "Lunch?")],
      short: () => [row("1", "The robot company"), row("2", "The one from the napkin"), row("3", "The one from Tuesday")],
      empty: () => [grid(["Startup A", "", "", "", "Startup B", "", "", "", "Startup C", "", "", ""], "is-empty")],
      full: () => [grid(["Startup A", "a.com", "Ada", "Izmir", "Startup B", "b.com", "Can", "Berlin", "Startup C", "c.com", "Mia", "Paris"], "is-full")],
      tools: () => [row("✓", "Excel"), row("✓", "Airtable"), row("✓", "Notion"), row("✓", "monday")],
      clock: () => [h("b", { class: "gt-big" }, "10:00"), h("span", { class: "gt-under" }, "until you say hello")],
      sheet: () => [row("✓", "Who is the team?"), row("✓", "Who else does this?"), row("!", "What looks wrong?"), row("?", "What should I ask?")],
      talk: () => [h("span", { class: "gt-msg is-me" }, "Why did your first customer leave?"), h("span", { class: "gt-msg" }, "Wow. You did your homework.")],
      late: () => [h("span", { class: "gt-note gt-paper" }, h("small", {}, "Today’s news"), h("b", {}, "Startup raises €5 million"), bars(2)), h("b", { class: "gt-stamp" }, "Too late")],
      ahead: () => [h("span", { class: "gt-line" }, h("b", { class: "is-now" }, "First code"), h("b", {}, "First customer"), h("b", {}, "First round"), h("b", {}, "The news")), h("span", { class: "gt-here" }, "↑ Paperfinch looks here")],
      first: () => [h("span", { class: "gt-msg is-me" }, "Hi! I like what you’re building. Coffee?"), h("span", { class: "gt-msg" }, "Sure! You’re the first to write.")],
      voice: () => [h("span", { class: "gt-wave" }, h("i", {}, "▶"), h("span", {}, bars(22)), "10:04")],
      tasks: () => [row("✓", "Answer the founder"), row("✓", "Move the meeting"), row("✓", "Send the note"), row("✓", "Update the table")],
      reply: () => [h("span", { class: "gt-msg" }, "Which Can do you mean, the founder or the lawyer?"), h("span", { class: "gt-msg is-me" }, "The founder")],
    };
    return h("div", { class: `gt-pic gt-${kind}`, "aria-hidden": "true" }, PIC[kind]());
  }

  // The next set, one after the other, so that no two exports in a row look the same.
  const turn = () => (Number(been().n) || 0) % SETS.length;

  function show(run) {
    const { h } = root.UI;
    const ask = !left(), set = SETS[turn()];
    const said = h("p", { class: "gt-said", role: "alert" });
    const mail = h("input", { type: "email", id: "gt-mail", autocomplete: "email", inputmode: "email", placeholder: "you@yourfund.com", maxlength: "120", spellcheck: "false" });
    const news = h("input", { type: "checkbox", class: "cb" });
    const slides = set.slides.map(([title, text, pic], i) => h("section", { class: "gt-slide" }, picture(h, pic), h("h2", {}, title), h("p", {}, text,
      i === set.slides.length - 1 && root.Full && [" ", h("a", { class: "gt-see", href: `${root.Full.demo()}#${set.chapter}`, target: "_blank", rel: "noopener" }, "See it work")])));
    if (ask) slides.push(h("section", { class: "gt-slide gt-ask" },
      h("h2", {}, "Your list is ready."), h("p", {}, "Where do you work? Type your work email and it downloads."),
      h("label", { class: "gt-label", for: "gt-mail" }, "Work email"), mail, said,
      h("label", { class: "gt-news" }, news, h("span", {}, "Send me news from Paperfinch too")),
      h("p", { class: "gt-small" }, "Your email goes to the Paperfinch team, who made this list, and to nobody else.")));
    const last = slides.length - 1;
    let at = 0;

    const track = h("div", { class: "gt-track" }, slides);
    const dots = h("span", { class: "gt-dots", "aria-hidden": "true" }, slides.map(() => h("i", {})));
    const step = h("span", { class: "gt-step", role: "status" });
    const back = h("button", { type: "button", class: "btn btn-link gt-back" }, "Back");
    const next = h("button", { type: "submit", class: "btn btn-ink gt-next" }, "Next");
    const form = h("form", { class: "gt-form", novalidate: "" }, track, h("div", { class: "gt-foot" }, back, dots, next));
    const close = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
    const dialog = h("dialog", { class: "pipe gate", "aria-label": "Before your list: what Paperfinch does", dataset: { set: set.id } },
      close, h("p", { class: "gt-top" }, h("span", { class: "pf-mark", "aria-hidden": "true" }), h("b", {}, "Paperfinch"), " made this list. ", step), form);

    function paint() {
      slides.forEach((s, i) => { s.inert = i !== at; });
      [...dots.children].forEach((d, i) => d.classList.toggle("is-now", i === at));
      step.textContent = `${at + 1} of ${slides.length}`;
      back.classList.toggle("is-off", at === 0);
      back.disabled = at === 0;
      next.textContent = at === last ? "Get my list" : "Next";
    }
    const go = (i, quick) => {
      at = Math.max(0, Math.min(last, i));
      paint();
      track.scrollTo({ left: slides[at].offsetLeft - track.offsetLeft, behavior: quick || root.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      if (at === last && ask && !quick) setTimeout(() => mail.focus({ preventScroll: true }), 350);
    };
    // A finger moves the slides too.
    let wait = 0;
    track.addEventListener("scroll", () => { clearTimeout(wait); wait = setTimeout(() => { const i = Math.round(track.scrollLeft / (track.clientWidth || 1)); if (i !== at) { at = Math.max(0, Math.min(last, i)); paint(); } }, 90); }, { passive: true });
    const out = (x) => { write({ ...x, n: turn() + 1 }); dialog.close(); run(); };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (next.disabled) return;
      if (at < last) return go(at + 1);
      if (!ask) return out({ seen: 1 });
      const bad = wrong(mail.value);
      said.textContent = bad;
      mail.setAttribute("aria-invalid", String(Boolean(bad)));
      if (bad) return mail.focus();
      next.disabled = true;
      next.textContent = "One moment…";
      // Did it not arrive? The visitor still gets the list, and is asked the next time.
      const sent = await Promise.race([send(mail.value.trim(), news.checked).then(() => true, () => false), new Promise((r) => setTimeout(() => r(false), 6000))]);
      next.disabled = false;
      out(sent ? { seen: 1, left: 1 } : { seen: 1 });
    });
    back.addEventListener("click", () => go(at - 1));
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("keydown", (e) => { if (e.target === mail) return; if (e.key === "ArrowRight" && at < last) { e.preventDefault(); go(at + 1); } if (e.key === "ArrowLeft" && at) { e.preventDefault(); go(at - 1); } });
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
    go(0, true);
    next.focus({ preventScroll: true });
    return dialog;
  }

  // ── The first time somebody opens the site ──────────────────────────────────
  // One screen: what this is, what to do with it, who made it. A page opened with
  // a search in its link was sent by somebody: that visitor gets what they came for.
  const HELLO = {
    "parks.html": ["Turkey’s technopark companies, in one list.", "Pick a park or a sector."],
    "funding.html": ["Who just raised money, in one list.", "Pick a country or a sector."],
    "investors.html": ["Who invests in what, in one list.", "Pick a sector or a country."],
    "alumni.html": ["Who left to start their own company.", "Pick the company they left."],
    "jobs.html": ["Startup jobs in Turkey, from the startups themselves.", "Pick a team or a city."],
    "raise.html": ["Who may raise money next, in one list.", "Pick a country or a sector."],
    "index.html": ["Thousands of startups, in one list.", "Pick a country or a sector."],
  };
  // Read before the page writes its own filters into the address.
  const sent = Boolean(root.location) && [...new root.URLSearchParams(root.location.search).keys()].some((k) => !/^(utm_|fbclid|gclid|li_|trk|ref$|cards$)/.test(k));
  function hello() {
    const { h } = root.UI, x = been();
    if (x.hello || x.seen || sent || document.querySelector("dialog[open]")) return null;
    const page = HELLO[root.location.pathname.split("/").pop() || "index.html"];
    if (!page) return null;
    const [title, first] = page;
    const line = (n, big, small) => h("li", {}, h("i", { "aria-hidden": "true" }, n), h("span", {}, h("b", {}, big), small));
    const start = h("button", { type: "button", class: "btn btn-ink gt-next" }, "Show me the list");
    const close = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
    const dialog = h("dialog", { class: "pipe gate gt-hello", "aria-labelledby": "gt-hi" }, close,
      h("div", { class: "gt-slide" }, h("h2", { id: "gt-hi" }, title), h("p", {}, "Free. No account."),
        h("ol", { class: "gt-how" }, line("1", "Search", first), line("2", "Tick the ones you like", "Or take them all."), line("3", "Export", "You get an Excel file. We ask your work email once."))),
      h("div", { class: "gt-foot" }, start),
      h("p", { class: "gt-by" }, h("span", { class: "pf-mark", "aria-hidden": "true" }), h("span", {}, h("b", { class: "gt-hook" }, "The deal you’ll regret is in your inbox."), "Forward it to Paperfinch, who made this list. It checks the founders, writes the note and fills your pipeline. You say yes or no. ", root.Full && h("a", { href: root.Full.demo() }, "Watch it work →"))));
    write({ hello: 1 });
    for (const b of [start, close]) b.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
    start.focus({ preventScroll: true });
    return dialog;
  }
  if (root.document && root.UI) setTimeout(hello, 700); // the list is there first

  const before = (run) => show(run);
  return { before, hello, left, wrong, SETS, FORM, MAIL, NEWS, HOST };
});
