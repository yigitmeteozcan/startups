"use strict";
// The first export of a visitor: who made this list, in three slides anybody
// understands, and on the last one the work e-mail. After that never again in
// this browser. Gate.before(run) runs at once for somebody who has been through.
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
  const done = () => Boolean(FORM ? been().left : been().seen);

  // The answer of the form can't be read from here; only a lost connection shows.
  const send = (mail, news) => root.fetch(`${HOST}/forms/d/e/${FORM}/formResponse`, { method: "POST", mode: "no-cors", credentials: "omit", body: new URLSearchParams({ [MAIL]: mail, [NEWS]: news ? "yes" : "no" }) });

  function pictures(h) {
    const row = (icon, text, cls) => h("span", { class: `gt-row ${cls || ""}` }, h("i", { "aria-hidden": "true" }, icon), text);
    return [
      h("div", { class: "gt-pic gt-in", "aria-hidden": "true" }, row("✉", "Pitch deck.pdf"), row("✆", "“Look at this startup”"), row("▶", "Voice message, 3:12"), h("b", { class: "gt-go" }, "Forward →")),
      h("div", { class: "gt-pic gt-do", "aria-hidden": "true" }, row("✓", "Reads the deck"), row("✓", "Checks the founders"), row("✓", "Writes the note"), row("✓", "Fills your table")),
      h("div", { class: "gt-pic gt-say", "aria-hidden": "true" }, h("span", { class: "gt-note" }, h("b", {}, "Your one-page note"), h("u", {}), h("u", {}), h("u", {})), h("span", { class: "gt-two" }, h("b", { class: "is-yes" }, "Meet"), h("b", {}, "Pass"))),
    ];
  }

  function show(run) {
    const { h } = root.UI;
    const ask = Boolean(FORM);
    const pics = pictures(h);
    const said = h("p", { class: "gt-said", role: "alert" });
    const mail = h("input", { type: "email", id: "gt-mail", autocomplete: "email", inputmode: "email", placeholder: "you@yourfund.com", maxlength: "120", spellcheck: "false" });
    const news = h("input", { type: "checkbox", class: "cb" });
    const slides = [
      ["A startup writes to you.", "By email, on WhatsApp, or in a long voice message. You forward it to Paperfinch.", pics[0]],
      ["Paperfinch does the homework.", "All of it. You type nothing.", pics[1]],
      ["You just say yes or no.", "The note follows your fund’s own rules. That’s it. That’s Paperfinch.", pics[2]],
    ].map(([title, text, pic]) => h("section", { class: "gt-slide" }, pic, h("h2", {}, title), h("p", {}, text)));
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
    const dialog = h("dialog", { class: "pipe gate", "aria-label": "Before your list: what Paperfinch is" },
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
    const out = (x) => { write(x); dialog.close(); run(); };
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
    // Seen before, but no e-mail yet: straight to that one question.
    go(ask && been().seen ? last : 0, true);
    next.focus({ preventScroll: true });
    return dialog;
  }

  const before = (run) => (done() ? run() : show(run));
  return { before, done, wrong, FORM, MAIL, NEWS, HOST };
});
