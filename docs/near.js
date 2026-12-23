"use strict";
// "Just raised in Turkey": the visitor's own market, above everybody else's. The
// country comes from the clock of their computer and stays on it. With nothing new
// there since the last visit, the daily question has the place.

(async () => {
  const { $, h, euros, fmt, here, near, toast, visit } = window.UI;
  const row = $("near"), quiz = $("quiz");
  if (!row || !here) return;
  const KEY = "startups:near";
  const mine = await near();
  if (!mine || !mine.latest.length) return;
  const day = new Date().toDateString();
  let last = {};
  try { last = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* private window or broken value */ }
  if (last.newest === mine.newest && last.day !== day) return;
  try { localStorage.setItem(KEY, JSON.stringify({ newest: mine.newest, day })); } catch (_) { /* shows again next time */ }

  const thesis = window.ThesisMatch.toParam(window.ThesisMatch.fromParam(`in.${here}`));
  const follow = h("button", { type: "button", class: "btn btn-ink" });
  const draw = () => { const on = window.Follow.has("thesis", thesis); follow.textContent = on ? "Following" : `Follow ${here}`; follow.setAttribute("aria-pressed", String(on)); };
  follow.addEventListener("click", () => {
    const on = !window.Follow.has("thesis", thesis);
    window.Follow.set("thesis", thesis, on);
    if (on) toast(`Following ${here}`, "New rounds and startups from there wait for you under Today.", { label: "See Today", run: () => visit("today.html") });
    draw();
  });
  addEventListener("follow", draw);
  draw();
  const all = `funding.html?${new URLSearchParams({ country: here })}`;
  row.replaceChildren(
    h("b", { class: "quiz-head" }, `Just raised in ${here}`),
    h("span", { class: "near-list" }, mine.latest.map((r) => h("a", { href: `${all}&${new URLSearchParams({ q: r.company })}`, title: `${r.company}, ${fmt(r.date)}${r.from ? `, from ${r.from}` : ""}` }, h("b", {}, r.company), r.eur > 0 && ` ${euros(r.eur)}`))),
    h("span", { class: "quiz-do" }, h("a", { class: "btn", href: all }, `${mine.rounds.toLocaleString("en")} rounds →`), mine.startups > 9 && h("a", { class: "btn", href: `./?${new URLSearchParams({ country: here })}` }, `${mine.startups.toLocaleString("en")} startups →`), follow));
  row.hidden = false;
  if (quiz) quiz.classList.add("quiz-later"); // on a big screen one line at a time
})();
