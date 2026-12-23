"use strict";
// What is a normal round? Reads data/benchmarks.json (made by src/benchmarks.js):
// finds the rounds like a deal and says where an amount stands among them. Shared
// by the Trends page, the MCP server and the tests.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RoundBench = factory();
})(typeof self !== "undefined" ? self : this, () => {
  const ENOUGH = 15; // fewer rounds than this say little, so the net is cast wider

  // Between two rounds, not only at one: the middle of 1 and 3 is 2.
  function quantile(sorted, p) {
    if (!sorted.length) return null;
    const i = (sorted.length - 1) * p, a = Math.floor(i);
    return sorted[a] + ((sorted[Math.min(a + 1, sorted.length - 1)] - sorted[a]) * (i - a));
  }

  // Amounts in EUR of the last 12 months (`before`: of the 12 before), sorted.
  function amounts(d, { stage, sector, country }, before) {
    const s = d.stages.indexOf(stage), c = d.countries.indexOf(country), k = d.sectors.indexOf(sector);
    return d.rows.filter((r) => r[3] === (before ? 1 : 0) && (!stage || r[0] === s) && (!country || r[1] === c) && (!sector || r.indexOf(k, 4) > 3)).map((r) => r[2] * 1000).sort((a, b) => a - b);
  }

  // The rounds to compare with. Too few of them: first every sector (the country says
  // more about the size), then the whole of Europe, always saying so in `dropped`.
  function like(d, want) {
    const tries = [want];
    if (want.sector) tries.push({ ...want, sector: "" });
    if (want.country) tries.push({ ...want, country: "" }, { ...want, sector: "", country: "" });
    const first = amounts(d, want).length;
    for (const t of tries) {
      const list = amounts(d, t);
      if (list.length < ENOUGH) continue;
      const old = amounts(d, t, true);
      return {
        used: t, list, count: list.length, asked: first,
        dropped: ["country", "sector"].filter((k) => want[k] && !t[k]),
        low: quantile(list, 0.25), mid: quantile(list, 0.5), high: quantile(list, 0.75),
        before: old.length >= ENOUGH ? quantile(old, 0.5) : null,
      };
    }
    return null;
  }

  // Share of the rounds that are smaller; one of the same size counts half.
  function standing(list, amount) {
    let less = 0, same = 0;
    for (const x of list) if (x < amount) less++; else if (x === amount) same++;
    return Math.round((100 * (less + same / 2)) / list.length);
  }
  const verdict = (share) => (share < 10 ? "very small" : share < 25 ? "on the small side" : share <= 75 ? "normal" : share <= 90 ? "on the large side" : "very large");

  return { ENOUGH, quantile, amounts, like, standing, verdict };
});
