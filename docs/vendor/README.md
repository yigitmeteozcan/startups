# Vendored files

Self-hosted (rather than loaded from a CDN) so the explorer's Content-Security-Policy can stay `script-src 'self'` / `font-src 'self'`. The map files load only when someone opens a map.

| File | Source | Version | License |
|---|---|---|---|
| `leaflet.js`, `leaflet.css` | [Leaflet](https://leafletjs.com) | 1.9.4 (npm, without the source map line) | BSD-2-Clause, see `leaflet.LICENSE.txt` |
| `turkey-region.json` | [Natural Earth](https://www.naturalearthdata.com/): countries around Turkey (1:50m, cut to 14–56° E, 28–50° N) and the provinces of Turkey (1:10m, as packed in the `datamaps` npm package 0.5.9, MIT), rounded to 0.01° | | Public domain |
| `countries-110m.json` | [Natural Earth](https://www.naturalearthdata.com/) Admin 0 countries, 1:110m, reduced to `{ name, iso2 }` with coordinates rounded to 0.01° (France and Norway given their ISO codes) | from globe.gl 2.46.2's `example/datasets` | Public domain |
| `fonts/Geist-latin.woff2`, `fonts/GeistMono-latin.woff2` (basic letters) and `…-more.woff2` (the rest), weights 400 to 700, cut from the variable fonts with fontTools | [Geist](https://github.com/vercel/geist-font) by Vercel | `geist` npm 1.9.2 | SIL Open Font License 1.1 — see `fonts/OFL-Geist.txt` |

To update Leaflet: `npm pack leaflet@<version>`, copy `package/dist/leaflet.js` and `leaflet.css` here and bump the version above. Street pictures are not kept here: the visitor's browser takes them from [OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/) from zoom 7 on.
