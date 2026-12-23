"use strict";
// "Just raised in Turkey ▾": the visitor's own market, above everybody else's. The
// country comes from the clock of their computer, any other can be picked in the
// line itself, and both stay on their computer. With nothing new there since the
// last visit, the daily question has the place, unless they picked the country.

(async () => {
  const { $, h, euros, fmt, here, picked, everywhere, pickCountry, toast, visit } = window.UI;
  const row = $("near"), quiz = $("quiz");
  if (!row) return;
  const KEY = "startups:near";
  const all = await everywhere();
  const day = new Date().toDateString();
  let last = {};
  try { last = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* private window or broken value */ }
  const mine = all[here] ? here : "United States"; // a clock that names no country on the list
  if (!all[mine] || (!picked && last.newest === all[mine].newest && last.day !== day)) return;

  const thesisOf = (c) => window.ThesisMatch.toParam(window.ThesisMatch.fromParam(`in.${c}`));
  let country = mine;
  const pick = h("select", { class: "near-pick", "aria-label": "Country" }, Object.keys(all).map((c) => h("option", { value: c, selected: c === mine }, c)));
  // As wide as the name in it, not as the longest one of the list.
  const fit = () => { pick.style.width = `${Math.ceil(country.length * 0.56 + 1.9)}em`; };
  pick.addEventListener("change", () => { country = pick.value; pickCountry(country); draw(); });
  const follow = h("button", { type: "button", class: "btn btn-ink" });
  const drawFollow = () => { const on = window.Follow.has("thesis", thesisOf(country)); follow.textContent = on ? "Following" : "Follow"; follow.setAttribute("aria-pressed", String(on)); follow.setAttribute("aria-label", `${follow.textContent} ${country}`); };
  follow.addEventListener("click", () => {
    const on = !window.Follow.has("thesis", thesisOf(country));
    window.Follow.set("thesis", thesisOf(country), on);
    if (on) toast(`Following ${country}`, "New rounds and startups from there wait for you under Today. You can follow as many countries as you like.", { label: "See Today", run: () => visit("today.html") });
    drawFollow();
  });
  addEventListener("follow", drawFollow);
  const what = h("span", {});
  const list = h("span", { class: "near-list" });
  const links = h("span", { class: "near-more" });

  function draw() {
    const there = all[country];
    try { localStorage.setItem(KEY, JSON.stringify({ newest: there.newest, day })); } catch (_) { /* shows again next time */ }
    const rounds = `funding.html?${new URLSearchParams({ country })}`;
    what.textContent = there.latest.length ? "Just raised in " : "Newest in ";
    list.replaceChildren(...(there.latest.length
      ? there.latest.map((r) => h("a", { href: `${rounds}&${new URLSearchParams({ q: r.company })}`, title: `${r.company}, ${fmt(r.date)}${r.from ? `, from ${r.from}` : ""}` }, h("b", {}, r.company), r.eur > 0 && ` ${euros(r.eur)}`))
      : (there.young || []).map((c) => h("a", { href: `startup.html?${new URLSearchParams({ id: c.id })}`, title: c.name }, h("b", {}, c.name), h("span", { class: "near-by" }, ` ${window.ThesisMatch.ACCELERATOR_NAMES[c.from] || ""}`)))));
    links.replaceChildren(...[
      there.latest.length > 0 && h("a", { class: "btn", href: rounds }, `${there.rounds.toLocaleString("en")} ${there.rounds === 1 ? "round" : "rounds"} →`),
      there.startups > 9 && h("a", { class: "btn", href: `./?${new URLSearchParams({ country })}` }, `${there.startups.toLocaleString("en")} startups →`)].filter(Boolean));
    fit();
    drawFollow();
  }
  draw();
  row.replaceChildren(h("b", { class: "quiz-head" }, what, pick), list, h("span", { class: "quiz-do" }, links, follow));
  row.hidden = false;
  if (matchMedia("(max-width: 640px)").matches) { // docs/app.js does the same when it draws the list
    const third = document.querySelectorAll("#results > .card")[2];
    if (third) third.after(row);
  }
  if (quiz) quiz.classList.add("quiz-later"); // on a big screen one line at a time
})();
