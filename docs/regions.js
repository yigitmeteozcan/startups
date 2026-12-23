"use strict";
// Whose news comes first in the bar at the top (docs/live.js): the visitor's own
// country, then the countries around it, then the world. Plain logic, shared with
// the tests. The lines of each country are in data/live-places.json.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./match.js"));
  else root.Regions = factory(root.ThesisMatch);
})(typeof self !== "undefined" ? self : this, (M) => {
  // From near to far: a country's own corner first, then its continent.
  const RINGS = ["UK and Ireland", "DACH", "Nordics", "Baltics", "Benelux", "Southern Europe", "GCC", "MENA", "Central and Eastern Europe", "North America", "Latin America",
    "South Asia", "Southeast Asia", "East Asia", "Central Asia and Caucasus", "Oceania", "Sub-Saharan Africa", "Africa", "Asia", "Europe"];
  const PICKS = ["Europe", "North America", "MENA", "Asia", "Latin America", "Africa", "Oceania"];
  const WORLD = "world";
  const SHORT = { "United States": "US", "United Kingdom": "UK", "United Arab Emirates": "UAE", "South Korea": "Korea", "North America": "N. America", "Latin America": "LatAm" };
  const KINDS = [
    { id: "money", label: "Funding", types: ["round", "total", "grant"] }, { id: "new", label: "New startups", types: ["added"] }, { id: "next", label: "May raise soon", types: ["raise"] },
    { id: "events", label: "Events and calls", types: ["event"] }, { id: "moving", label: "On the move", types: ["mover", "health"] }, { id: "launches", label: "Launches", types: ["launch", "project"] },
  ];

  const isRegion = (p) => Object.hasOwn(M.REGIONS, p);
  const isPlace = (p) => p === WORLD || isRegion(p) || M.COUNTRIES.includes(p);
  // [the place itself, what is around it, …], each a set of countries.
  function rings(place) {
    if (!place || place === WORLD) return [];
    if (isRegion(place)) return [new Set(M.REGIONS[place])];
    return [new Set([place]), ...RINGS.filter((r) => M.REGIONS[r].includes(place)).map((r) => new Set(M.REGIONS[r]))];
  }
  // What happened comes before what may happen, and before what to put in a calendar.
  const ORDER = ["round", "added", "mover", "total", "health", "grant", "raise", "event"];
  // One of each kind in turn, so five rounds don't stand in a row.
  function mixed(list) {
    const by = new Map(ORDER.map((t) => [t, []]));
    for (const x of list) by.set(x.type, [...(by.get(x.type) || []), x]);
    const out = [];
    for (let i = 0; out.length < list.length; i++) for (const q of by.values()) if (q[i]) out.push(q[i]);
    return out;
  }
  const ROOM = [12, 6, 4]; // lines from the place itself, from around it, from its continent
  // What only matters to somebody who is near.
  const LOCAL = new Set(["event", "grant"]);

  // The lines of the bar, best first. `world` is live.json, `places` live-places.json.
  function lines(world, places, { place = WORLD, off = [] } = {}) {
    const hidden = new Set(KINDS.filter((k) => off.includes(k.id)).flatMap((k) => k.types));
    const all = world.filter((x) => !hidden.has(x.type));
    const around = rings(place);
    if (!around.length) return all;
    const had = new Set(), near = [];
    around.forEach((ring, i) => {
      const there = places.filter((x) => !hidden.has(x.type) && ring.has(x.country) && !had.has(x.text) && (i === 0 || x.type !== "total"));
      // A region has a hundred lines: the newest of each kind and country first.
      const few = mixed(there.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))).slice(0, ROOM[i]);
      for (const x of few) { had.add(x.text); near.push(x); }
    });
    const nearby = new Set(around.flatMap((r) => [...r]));
    const far = all.filter((x) => !had.has(x.text) && !(LOCAL.has(x.type) && x.country && !nearby.has(x.country)));
    const out = [];
    while (near.length) { out.push(...near.splice(0, 3)); if (far.length) out.push(far.shift()); }
    return [...out, ...far];
  }

  // The name on the bar: the place, or the region around it while the place itself
  // has no news ("MENA" over Turkish news, not "UAE").
  function told(places, place) {
    if (place === WORLD || isRegion(place)) return place;
    const has = (list) => places.some((x) => list.includes(x.country) && x.type !== "total");
    return has([place]) ? place : RINGS.find((r) => M.REGIONS[r].includes(place) && has(M.REGIONS[r])) || WORLD;
  }

  return { lines, told, rings, isRegion, isPlace, KINDS, PICKS, WORLD, short: (p) => (p === WORLD ? "" : SHORT[p] || p) };
});
