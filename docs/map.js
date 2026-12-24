"use strict";
// A map with the companies of a list on it, for the startups (app.js) and the
// technoparks (parks.js). Leaflet and the shapes of the countries are our own files;
// from street level on (TILES_FROM) the picture comes from OpenStreetMap, straight to the
// visitor's browser. Without it the map still works, on the plain shapes.

window.StartupMap = (() => {
  const { $, h, extLink } = window.UI;
  const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  const TILES_FROM = 7;
  const ROWS = 40; // companies named beside the map
  const N = (n) => n.toLocaleString("en");
  const isoOf = (f) => String((f.properties && f.properties.iso2) || "").toLowerCase();
  const icon = (d) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 16 16"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s; };

  let leaflet = null;
  function loadLeaflet() {
    if (!leaflet) {
      leaflet = Promise.all([["link", "href", "vendor/leaflet.css"], ["script", "src", "vendor/leaflet.js"]].map(([tag, at, url]) => new Promise((done, fail) => {
        const el = h(tag, tag === "link" ? { rel: "stylesheet" } : {});
        el[at] = url;
        el.onload = done;
        el.onerror = () => fail(new Error("Couldn't load the map. The list of places beside it still works."));
        document.head.append(el);
      }))).then(() => window.L);
      leaflet.catch(() => { leaflet = null; });
    }
    return leaflet;
  }

  // Places closer together than `gap` pixels become one bubble, named after the biggest.
  function group(points, at, gap) {
    const cells = new Map(), out = [];
    for (const p of points) {
      const { x, y } = at(p), cx = Math.floor(x / gap), cy = Math.floor(y / gap);
      let near = null, best = gap;
      for (let i = cx - 1; i <= cx + 1; i++) for (let j = cy - 1; j <= cy + 1; j++) for (const g of cells.get(`${i},${j}`) || []) {
        const d = Math.hypot(g.x - x, g.y - y);
        if (d < best) { best = d; near = g; }
      }
      if (near) { near.points.push(p); near.count += p.items.length; continue; }
      const g = { x, y, points: [p], count: p.items.length };
      out.push(g);
      const k = `${cx},${cy}`;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(g);
    }
    return out;
  }

  // o: { noun: [one, many], places: [one, many], title(), hint, bounds, shapes, row(item) -> { name, sub, href },
  //      note(point), show(point), country(iso), back() -> { text, go } | null,
  //      names(points) for a bubble, the longest first, count(points) -> text, optional }
  // A point: { key, place, short, lat, lng, whole: true when only the country is known, items }.
  function mount(root, o) {
    let L = null, map = null, ready = null, shapes = null, bubbles = null, streets = null;
    let points = [], lost = 0, picked = "", byIso = new Map(), served = false;

    const tool = (id, label, body, fn) => { const b = h("button", { type: "button", class: "mt", id, "aria-label": label, title: label }, body); b.addEventListener("click", fn); return b; };
    const canvas = h("div", { class: "map-canvas", role: "region", "aria-label": "Map" });
    const status = h("div", { class: "map-status" }, "Loading the map…");
    const wrap = h("div", { class: "map-wrap" }, canvas, status,
      h("div", { class: "map-tools", role: "group", "aria-label": "Map controls" },
        tool("mt-in", "Zoom in", "+", () => map && map.zoomIn()), tool("mt-out", "Zoom out", "−", () => map && map.zoomOut()),
        tool("mt-home", "Whole map", icon("M2.5 7.5 8 3l5.5 4.5M4 6.5V13h8V6.5"), () => home(true)),
        tool("mt-full", "Full screen", icon("M9.7 2.5h3.8v3.8M13.5 2.5 9 7M6.3 13.5H2.5V9.7M2.5 13.5 7 9"), full)));
    const title = h("h2", {}), sub = h("p", { class: "mp-sub" }), places = h("div", { class: "mp-places" }), list = h("div", { class: "mp-list" });
    const show = h("button", { type: "button", class: "btn btn-ink", id: "map-show", hidden: true });
    show.addEventListener("click", () => { const p = points.find((x) => x.key === picked); if (p) o.show(p); });
    root.replaceChildren(wrap, h("aside", { class: "map-panel", "aria-live": "polite" }, title, sub, places, list, show));

    // Real full screen where the browser allows it; elsewhere (iPhone) a layer over the page.
    function cover(yes) { wrap.classList.toggle("is-full", yes); document.documentElement.classList.toggle("no-scroll", yes); $("mt-full").setAttribute("aria-pressed", String(yes)); if (map) map.invalidateSize(); }
    function full() {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (wrap.classList.contains("is-full")) cover(false);
      else if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => cover(true));
      else cover(true);
    }
    document.addEventListener("fullscreenchange", () => { $("mt-full").setAttribute("aria-pressed", String(document.fullscreenElement === wrap)); if (map) map.invalidateSize(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && wrap.classList.contains("is-full")) cover(false); });

    // The whole of it, as big as it fits: here the zoom may stop between two steps.
    function home(fly) {
      if (!map) return;
      map.options.zoomSnap = 0.1;
      map.fitBounds(o.bounds, { animate: Boolean(fly) });
      map.options.zoomSnap = 1;
    }
    let wanted = null; // asked for before the map was there
    function go(some) {
      if (!map) { wanted = some; return; }
      if (!some || !some.length) home(true);
      else map.fitBounds(L.latLngBounds(some.map((p) => [p.lat, p.lng])), { padding: [60, 60], maxZoom: some.length === 1 ? some[0].zoom || 10 : 11 });
    }

    // Paper to blue, by how many of the companies are in the country.
    function fill(f) {
      const n = byIso.get(isoOf(f)) || 0, top = Math.max(1, ...byIso.values());
      if (!n) return "#fbfaf6";
      const t = 0.1 + 0.9 * (Math.log10(n + 1) / Math.log10(top + 1)), mix = (a, b) => Math.round(a + (b - a) * t);
      return `rgb(${mix(246, 164)}, ${mix(246, 174)}, ${mix(250, 252)})`;
    }
    const paint = () => shapes && shapes.setStyle((f) => ({ fillColor: o.country ? fill(f) : f.properties.part === "province" ? "#fdfdfb" : "#ecebe4", color: f.properties.part === "province" ? "#cfd2e6" : "#c9c8bf", weight: f.properties.part === "province" ? 1 : 0.8, fillOpacity: 1 }));

    function start() {
      if (ready) return ready;
      status.hidden = false;
      status.textContent = "Loading the map…";
      ready = Promise.all([loadLeaflet(), fetch(o.shapes).then((r) => (r.ok ? r.json() : null)).catch(() => null)]).then(([lib, land]) => {
        L = lib;
        map = L.map(canvas, { zoomControl: false, minZoom: 0.5, maxZoom: 16, worldCopyJump: false, maxBounds: [[-70, -220], [85, 220]], maxBoundsViscosity: 0.8, zoomAnimation: !matchMedia("(prefers-reduced-motion: reduce)").matches });
        map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
        map.createPane("land").style.zIndex = 150;
        if (land) {
          shapes = L.geoJSON(land, { renderer: L.svg({ pane: "land", padding: 0.5 }), pane: "land", interactive: Boolean(o.country), attribution: '<a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a>' }).addTo(map);
          if (o.country) shapes.eachLayer((l) => {
            const iso = isoOf(l.feature);
            l.bindTooltip(() => h("span", {}, h("b", {}, l.feature.properties.name || ""), byIso.get(iso) ? ` ${N(byIso.get(iso))}` : " none here"), { sticky: true, className: "map-tip" });
            l.on("click", () => { if (byIso.get(iso)) o.country(iso); });
          });
          paint();
        }
        streets = L.tileLayer(TILES, { minZoom: TILES_FROM, maxZoom: 16, maxNativeZoom: 19, className: "map-streets", attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' }).addTo(map);
        streets.on("tileload", () => { served = true; });
        // Blocked or offline: stay with the shapes instead of a grey grid.
        let missed = 0;
        streets.on("tileerror", () => { if (!served && ++missed === 8) streets.remove(); });
        bubbles = L.layerGroup().addTo(map);
        home(false);
        if (wanted) go(wanted);
        map.on("moveend zoomend", draw);
        if (window.ResizeObserver) new ResizeObserver(() => map.invalidateSize()).observe(canvas);
        status.hidden = true;
        draw();
        return map;
      });
      ready.catch((e) => { status.textContent = e.message; ready = null; });
      return ready;
    }

    function draw() {
      if (!map || !bubbles) return;
      const zoom = map.getZoom(), narrow = map.getSize().x < 560, seen = map.getBounds().pad(0.15);
      const all = group(points, (p) => map.project([p.lat, p.lng], zoom), narrow ? 40 : 50);
      // A company in two of these places counts once.
      for (const g of all) if (g.points.length > 1) g.count = new Set(g.points.flatMap((p) => p.items)).size;
      const top = Math.max(1, ...all.map((g) => g.count));
      const at = (g) => map.latLngToContainerPoint([g.points[0].lat, g.points[0].lng]);
      const sizeOf = (g) => Math.round(24 + 26 * Math.sqrt(g.count / top));
      const shown = all.filter((g) => seen.contains([g.points[0].lat, g.points[0].lng])).sort((a, b) => b.count - a.count);
      // A name only where it covers no bubble and no other name.
      const taken = shown.map((g) => { const c = at(g), r = sizeOf(g) / 2; return [c.x - r, c.y - r, c.x + r, c.y + r]; });
      const { x: right } = map.getSize(), free = (b) => b[0] >= 0 && b[2] <= right && taken.every((t) => b[2] < t[0] || b[0] > t[2] || b[3] < t[1] || b[1] > t[3]);
      bubbles.clearLayers();
      for (const g of shown) {
        const [first] = g.points, more = g.points.length - 1, size = sizeOf(g), on = g.points.some((p) => p.key === picked);
        const names = o.names(g.points), [text] = names, c = at(g);
        const boxOf = (s) => { const w = s.length * 6.4 + 10; return [c.x - w / 2, c.y + size / 2 + 3, c.x + w / 2, c.y + size / 2 + 21]; };
        const named = names.find((s) => free(boxOf(s)));
        if (named) taken.push(boxOf(named));
        const el = h("span", { class: `map-dot${on ? " is-on" : ""}${first.whole && !more ? " is-whole" : ""}` }, h("i", {}, N(g.count)), named && h("em", {}, named));
        el.firstChild.style.width = el.firstChild.style.height = `${size}px`;
        const m = L.marker([first.lat, first.lng], { icon: L.divIcon({ html: el, className: "map-mark", iconSize: [size, size] }), riseOnHover: true, zIndexOffset: Math.min(900, g.count), alt: `${text}: ${N(g.count)}` });
        m.bindTooltip(() => h("span", {}, h("b", {}, text), ` ${N(g.count)} ${o.noun[g.count === 1 ? 0 : 1]}`, !more && o.note(first) && h("small", {}, o.note(first))), { direction: "top", offset: [0, -size / 2], className: "map-tip" });
        m.on("click", () => open(g));
        m.addTo(bubbles);
      }
    }

    // One place opens beside the map; more than one comes closer, or opens as a list.
    function open(g) {
      if (g.points.length === 1) return pick(g.points[0].key);
      const box = L.latLngBounds(g.points.map((p) => [p.lat, p.lng]));
      const near = map.getBoundsZoom(box, false, L.point(60, 60));
      if (map.getZoom() < 12 && near > map.getZoom() && box.getNorthEast().distanceTo(box.getSouthWest()) > 300) map.fitBounds(box, { padding: [60, 60], maxZoom: 13 });
      else overview(g.points);
    }

    const back = (text, go) => { const b = h("button", { type: "button", class: "mp-place mp-back" }, h("span", {}, `← ${text}`)); b.addEventListener("click", go); return b; };
    function overview(some) {
      picked = "";
      const own = some || points, total = own.reduce((n, p) => n + p.items.length, 0), max = own.length ? own[0].items.length : 1, out = !some && o.back && o.back();
      title.textContent = some ? `${N(some.length)} ${o.places[1]} here` : o.title();
      sub.textContent = `${o.count ? o.count(own) : `${N(total)} ${o.noun[total === 1 ? 0 : 1]} in ${N(own.length)} ${o.places[own.length === 1 ? 0 : 1]}`}${lost && !some ? `, ${N(lost)} without a known place` : ""}. ${own.length ? o.hint : ""}`;
      places.replaceChildren(...(some ? [back(`All ${o.places[1]}`, () => overview())] : out ? [back(out.text, out.go)] : []), ...own.slice(0, some ? 60 : o.top || 15).map((p) => {
        const bar = h("i", { class: "mp-bar" }), b = h("button", { type: "button", class: "mp-place" }, h("span", {}, p.place), h("span", {}, N(p.items.length)), bar);
        bar.style.width = `${Math.max(2, Math.round((p.items.length / max) * 100))}%`;
        b.addEventListener("click", () => pick(p.key, true));
        return b;
      }));
      list.replaceChildren();
      show.hidden = true;
      draw();
    }
    function pick(key, fly) {
      const p = points.find((x) => x.key === key);
      if (!p) return overview();
      picked = key;
      title.textContent = p.place;
      sub.textContent = [`${N(p.items.length)} ${o.noun[p.items.length === 1 ? 0 : 1]}`, o.note(p)].filter(Boolean).join(". ");
      places.replaceChildren(back(`All ${o.places[1]}`, () => overview()));
      list.replaceChildren(...p.items.slice(0, ROWS).map((c) => { const r = o.row(c), body = [h("b", {}, r.name), r.sub && h("small", {}, r.sub)]; const a = r.href && extLink(r.href, "", { class: "mp-co" }); if (a) a.replaceChildren(...body.filter(Boolean)); return a || h("div", { class: "mp-co" }, body); }));
      show.hidden = false;
      show.textContent = p.items.length > ROWS ? `Show all ${N(p.items.length)} in the list →` : "Show in the list →";
      if (fly && map) map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), p.whole ? 4 : p.zoom || 10), { duration: 0.8 });
      else draw();
      return p;
    }

    return {
      start,
      update(next, unplaced = 0, countries = new Map()) {
        points = next.sort((a, b) => b.items.length - a.items.length || (a.key < b.key ? -1 : 1));
        lost = unplaced;
        byIso = countries;
        paint();
        if (picked && points.some((p) => p.key === picked)) pick(picked); else overview();
      },
      pick,
      go,
      home: () => go(null),
    };
  }

  return { mount, group };
})();
