"use strict";
// Take a list with you. One window for every list on the site: which rows, which
// columns, which format. And the bar that stays in view while something is ticked.
// Everything happens in the browser: the list is not sent anywhere.
//
// A column is [name, value(item, person), group]. A list may have a second row per
// founder: `people(item)` gives them, and `person` is the one the row is about.

(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Export = api;
})(typeof self !== "undefined" ? self : this, (root) => {
  const nf = (n) => n.toLocaleString("en");

  // ── Tables ──────────────────────────────────────────────────────────────────
  const flat = (v) => (typeof v === "number" ? v : String(v ?? "").replace(/\s+/g, " ").trim());
  // Cells starting with = + - @ are run as formulas by spreadsheet apps; the data
  // comes from other people's sites, so neutralize them.
  const safe = (v) => (typeof v === "string" && /^[=+\-@]/.test(v) && !/^-+$/.test(v) ? `'${v}` : String(v));
  const table = (columns, rows) => ({ head: columns.map((c) => c[0]), rows: rows.map(([item, person]) => columns.map((c) => flat(c[1](item, person)))) });
  const csv = ({ head, rows }) => [head, ...rows].map((r) => r.map((v) => { const s = safe(v); return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\r\n");
  const tsv = ({ head, rows }) => [head, ...rows].map((r) => r.map(safe).join("\t")).join("\n");
  const json = ({ head, rows }) => JSON.stringify(rows.map((r) => Object.fromEntries(head.map((k, i) => [k, r[i]]))), null, 1);
  const markdown = ({ head, rows }) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.map((v) => String(v).replace(/\|/g, "\\|")).join(" | ")} |`).join("\n");

  // ── Excel ───────────────────────────────────────────────────────────────────
  // An .xlsx file is a zip with a few XML files in it. Written here, so that no
  // script from anywhere else is needed.
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc32 = (bytes) => { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  async function deflate(bytes) {
    if (typeof CompressionStream !== "function") return null;
    try { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); } catch (_) { return null; } // an older browser: stored as it is
  }
  async function zip(files) {
    const text = new TextEncoder(), parts = [], index = [];
    let at = 0;
    const head = (sig, fields) => {
      const v = new DataView(new ArrayBuffer(4 + fields.reduce((n, [size]) => n + size, 0)));
      v.setUint32(0, sig, true);
      let i = 4;
      for (const [size, n] of fields) { if (size === 2) v.setUint16(i, n, true); else v.setUint32(i, n, true); i += size; }
      return new Uint8Array(v.buffer);
    };
    for (const [name, content] of files) {
      const id = text.encode(name), raw = text.encode(content), small = await deflate(raw), data = small || raw;
      const same = [[2, 20], [2, 0x800], [2, small ? 8 : 0], [2, 0], [2, 0x5a21], [4, crc32(raw)], [4, data.length], [4, raw.length], [2, id.length], [2, 0]];
      const local = head(0x04034b50, same);
      index.push(head(0x02014b50, [[2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), id);
      parts.push(local, id, data);
      at += local.length + id.length + data.length;
    }
    const size = index.reduce((n, x) => n + x.length, 0);
    return new Blob([...parts, ...index, head(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  const letter = (i) => (i < 26 ? "" : letter(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));
  // eslint-disable-next-line no-control-regex
  const xml = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const linkOf = (v) => {
    if (typeof v !== "string" || v.length > 2000 || !/^https?:\/\/\S+$/i.test(v)) return null;
    try { const u = new URL(v).href; return u.split("#").length > 2 ? null : u; } catch (_) { return null; }
  };
  const LINKS = 60000; // Excel opens no more than 65,530 on a sheet
  async function xlsx({ head, rows }, sheet = "Startups") {
    const widths = head.map((x, i) => Math.min(60, Math.max(8, x.length + 2, ...rows.slice(0, 200).map((r) => Math.min(60, String(r[i]).length + 1)))));
    const links = [];
    const cell = (v, ref, style) => {
      if (v === "") return "";
      if (typeof v === "number" && Number.isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
      const link = !style && links.length < LINKS && linkOf(v);
      if (link) links.push([ref, link]);
      return `<c r="${ref}" t="inlineStr"${style || link ? ` s="${style || 2}"` : ""}><is><t xml:space="preserve">${xml(String(v).slice(0, 32000))}</t></is></c>`;
    };
    const lines = [head, ...rows].map((r, y) => `<row r="${y + 1}">${r.map((v, x) => cell(v, letter(x) + (y + 1), y ? 0 : 1)).join("")}</row>`).join("");
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = "http://schemas.openxmlformats.org", M = `${NS}/spreadsheetml/2006/main`, R = `${NS}/officeDocument/2006/relationships`, P = `${NS}/package/2006`;
    const range = `A1:${letter(head.length - 1)}${rows.length + 1}`;
    return zip([
      ["[Content_Types].xml", `${X}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels", `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${xml(sheet.replace(/[\\/?*[\]:]/g, " ").slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels", `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", `${X}<styleSheet xmlns="${M}"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><u/><sz val="11"/><color rgb="FF3646EA"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
      ["xl/worksheets/sheet1.xml", `${X}<worksheet xmlns="${M}" xmlns:r="${R}"><dimension ref="${range}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${lines}</sheetData><autoFilter ref="${range}"/>${links.length ? `<hyperlinks>${links.map(([ref], i) => `<hyperlink ref="${ref}" r:id="rId${i + 1}"/>`).join("")}</hyperlinks>` : ""}</worksheet>`],
      ...(links.length ? [["xl/worksheets/_rels/sheet1.xml.rels", `${X}<Relationships xmlns="${P}/relationships">${links.map(([, u], i) => `<Relationship Id="rId${i + 1}" Type="${R}/hyperlink" Target="${xml(u)}" TargetMode="External"/>`).join("")}</Relationships>`]] : []),
    ]);
  }

  // ── A sheet inside a link ───────────────────────────────────────────────────
  // { t: title, d: day, h: columns, r: rows } packed small enough for an address,
  // behind the # (sheet.html opens it). Browsers don't send that part to anybody.
  const LINK_MAX = 60000;
  const ROWS_MAX = 1000;
  const through = async (bytes, by) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());
  async function pack(data) {
    const small = await through(new TextEncoder().encode(JSON.stringify({ t: data.t, d: data.d, h: data.h, r: data.r })), new CompressionStream("deflate-raw"));
    let s = "";
    for (let i = 0; i < small.length; i += 8192) s += String.fromCharCode(...small.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  // Anybody can write a link: whatever comes out is checked, cut to size and shown as plain text.
  async function unpack(text) {
    if (!/^[\w-]{8,200000}$/.test(text)) throw new Error("not a sheet");
    const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), parts = [];
    for (let size = 0; ;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 4e6) { await reader.cancel(); throw new Error("too big"); }
      parts.push(value);
    }
    const o = JSON.parse(await new Blob(parts).text());
    const line = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
    if (!o || !Array.isArray(o.h) || !Array.isArray(o.r) || !o.h.length || !o.r.length) throw new Error("not a sheet");
    const h = o.h.slice(0, 60).map((x) => line(x, 60));
    return { t: line(o.t, 120), d: line(o.d, 20), h, r: o.r.slice(0, ROWS_MAX).filter(Array.isArray).map((x) => h.map((_, i) => (typeof x[i] === "number" ? x[i] : line(x[i], 4000)))) };
  }

  // ── The window ──────────────────────────────────────────────────────────────
  const KEEP = "startups:export";
  const COPY_MAX = 5000;
  const FIRST = [25, 50, 100, 250, 500, 1000];
  const kept = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (_) { return {}; } };
  const keep = (page, value) => { try { localStorage.setItem(KEEP, JSON.stringify({ ...kept(), [page]: value })); } catch (_) { /* private window */ } };
  const everyone = (items, people) => items.flatMap((x) => { const list = people(x); return list.length ? list.map((p) => [x, p]) : [[x, null]]; });

  // open({ page, file, noun, picked, all, columns, presets, people, ready, line, links, pickThem, send })
  // `also`: [[label, run]], other lists to go to. `parts`: [[label, items]], instead of "All in this list". `note`: a line under them.
  // ── Google Sheets ───────────────────────────────────────────────────────────
  // No sign-in and no permission: the rows are copied, and a window says how to paste
  // them into a new sheet (up to COPY_MAX rows). The new tab opens from that window and
  // not by itself, because nobody reads what to do on a page they have just left.
  const APPLE = /Mac|iPhone|iPad/.test((root.navigator && root.navigator.platform) || "");
  const PASTE = APPLE ? "⌘V" : "Ctrl+V";
  const NEW_SHEET = "https://sheets.new";

  // make(): { head, rows }. Resolves to what to say on the page.
  async function toSheets(make) {
    const { h } = root.UI;
    const t = await make(), n = Math.min(t.rows.length, COPY_MAX), text = tsv({ head: t.head, rows: t.rows.slice(0, COPY_MAX) });
    const copy = () => navigator.clipboard.writeText(text).then(() => true, () => false);
    const again = h("button", { type: "button", class: "btn btn-sm" }, "Show me how");
    const show = (copied) => pasteSteps({ n, all: t.rows.length, copied, copy });
    again.addEventListener("click", async () => show(await copy()));
    show(await copy());
    return [`${nf(n)} ${n === 1 ? "row is" : "rows are"} copied: open a Google Sheet and press ${PASTE}. `, again];
  }

  function pasteSteps({ n, all, copied, copy }) {
    const { h } = root.UI;
    const touch = root.matchMedia && root.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const rows = `${nf(n)} ${n === 1 ? "row" : "rows"}`;
    const title = h("h2", { id: "ps-title" }), low = h("p", { class: "ps-low", role: "status" });
    const x = h("button", { type: "button", class: "pipe-x", "aria-label": "Close" }, "✕");
    const go = h("a", { href: NEW_SHEET, target: "_blank", rel: "noopener noreferrer", class: "btn btn-ink ps-go" }, "Open a new Google Sheet ↗");
    const redo = h("button", { type: "button", class: "link-btn" }, "Copy again");
    const one = h("li", {}, go, h("small", {}, "It opens empty, in your own account. A sheet you already have is fine too."));
    const two = h("li", {},
      h("p", { class: "ps-keys" }, touch ? h("b", {}, "Hold the first cell, tap Paste") : [h("span", {}, "Press"), h("kbd", {}, APPLE ? "⌘" : "Ctrl"), h("kbd", {}, "V"), h("span", {}, "there")]),
      h("small", {}, `${n === 1 ? "The row lands" : `All ${rows} land`} in the sheet, headings on top.`));
    const dialog = h("dialog", { class: "pipe ps", "aria-labelledby": "ps-title" }, x, title, h("ol", { class: "ps-steps" }, one, two), low);
    const say = (ok) => {
      title.textContent = ok ? `${rows} copied. Now paste ${n === 1 ? "it" : "them"}.` : `${rows} ready to copy`;
      redo.textContent = ok ? "Copy again" : "Copy the rows";
      low.replaceChildren(ok ? "Nothing there when you paste? " : "Your browser wants one more click first: ", redo, all > n ? `. These are the first ${nf(n)} of ${nf(all)}: for all of them take Excel, then File → Import in Google Sheets.` : ".");
    };
    redo.addEventListener("click", async () => say(await copy()));
    go.addEventListener("click", () => { one.classList.add("is-done"); two.classList.add("is-next"); });
    x.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => dialog.remove());
    say(copied);
    document.body.append(dialog);
    dialog.showModal();
    go.focus();
  }

  // ── What is new since your last download ────────────────────────────────────
  // A file is out of date the day after. This device keeps which rows were in it
  // (a short number for each, nothing that can be read back), so the next visit
  // can say what came in, who raised and who was bought, and hand over only that.
  const PAST = "exports", PAST_MAX = 4;
  const hash = (s) => { let n = 0x811c9dc5; for (const ch of String(s)) n = Math.imul(n ^ ch.codePointAt(0), 0x01000193) >>> 0; return n; };
  const pack32 = (list) => { const b = new Uint8Array(Uint32Array.from(list).buffer); let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const unpack32 = (s) => new Uint32Array(Uint8Array.from(atob(s), (x) => x.charCodeAt(0)).buffer);
  const past = () => { try { const l = JSON.parse(localStorage.getItem(PAST)); return Array.isArray(l) ? l : []; } catch (_) { return []; } };
  // The filters in the address say which list it was.
  const asked = () => { const q = new URLSearchParams(root.location ? root.location.search : ""); for (const k of [...q.keys()]) if (/^(utm_|c$|id$|ref$|page$|view$)/.test(k)) q.delete(k); q.sort(); return q.toString(); };
  const keyOf = (o, x) => (o.key ? o.key(x) : x.id);
  const factOf = (o, x) => (o.fact ? o.fact(x) : "");
  function remember(o, items, picked) {
    if (!items.length) return;
    const e = { page: o.page, q: picked ? "picked" : asked(), name: o.first || o.file, at: root.UI.iso(root.UI.today()), k: pack32(items.map((x) => hash(keyOf(o, x)))), ...(o.fact ? { f: pack32(items.map((x) => hash(factOf(o, x)))) } : {}) };
    const list = [e, ...past().filter((x) => x.page !== e.page || x.q !== e.q)].slice(0, PAST_MAX);
    // Full: the oldest go first.
    while (list.length) { try { localStorage.setItem(PAST, JSON.stringify(list)); return; } catch (_) { list.pop(); } }
  }
  // e: what remember() kept. now: the same list today. Rows that are new, and rows with news.
  function compare(o, e, now) {
    const k = unpack32(e.k), f = e.f ? unpack32(e.f) : null, had = new Map();
    k.forEach((x, i) => had.set(x, f ? f[i] : 0));
    const fresh = [], news = [];
    for (const x of now) {
      const n = hash(keyOf(o, x));
      if (!had.has(n)) { if (e.q !== "picked") fresh.push(x); } else if (f && had.get(n) !== hash(factOf(o, x))) news.push(x);
    }
    return { fresh, news };
  }

  // The line above a list: "Since your download on 12 Dec: 84 new, 9 raised."
  function since(o, now, everything) {
    const { h, fmt, iso, today } = root.UI;
    const q = asked(), mine = past().filter((x) => x.page === o.page), e = mine.find((x) => x.q === q) || (q ? null : mine.find((x) => x.q === "picked"));
    if (!e) {
      const others = q ? [] : mine.filter((x) => x.q && x.q !== "picked").slice(0, 3);
      return others.length ? h("p", { class: "since" }, "Lists you downloaded: ", others.flatMap((x, i) => [i ? ", " : "", h("a", { href: `?${x.q}` }, `${x.name.replace(/-/g, " ")} (${fmt(x.at)})`)]), ". Open one to see what is new in it.") : null;
    }
    const { fresh, news } = compare(o, e, e.q === "picked" ? everything : now), all = [...fresh, ...news];
    if (!all.length) return null;
    const [one, many] = o.noun || ["startup", "startups"], kinds = new Map();
    for (const x of news) { const w = o.what(x, e.at); kinds.set(w, (kinds.get(w) || 0) + 1); }
    const said = [...(fresh.length ? [`${nf(fresh.length)} new ${fresh.length === 1 ? one : many}`] : []), ...[...kinds].map(([w, n]) => `${nf(n)} ${w}`)];
    const b = h("button", { type: "button", class: "btn btn-sm btn-ink" }, "↓ Only what is new");
    const isNew = new Set(fresh);
    b.addEventListener("click", () => open({ ...o, all, picked: null, also: null, pickThem: null, send: null, file: `${o.file}-since-${e.at}`, columns: [["What is new", (x) => (isNew.has(x) ? `new ${one}` : o.what(x, e.at)), "News"], ...o.columns], presets: (o.presets || []).map(([id, label, cols]) => [id, label, ["What is new", ...cols]]), first: e.name, keepAs: e.q === "picked" ? null : now }));
    return h("div", { class: "since" }, h("p", {}, `Since your ${e.at === iso(today()) ? "download today" : `download on ${fmt(e.at)}`}: `, h("b", {}, said.join(", ")), "."), b);
  }

  // The very first time the visitor sees who made the list (gate.js).
  const open = (o) => (root.Gate ? root.Gate.before(() => show(o)) : show(o));
  function show(o) {
    const { h, download, menu } = root.UI;
    const [one, many] = o.noun || ["startup", "startups"];
    const count = (n, a = one, b = many) => `${nf(n)} ${n === 1 ? a : b}`;
    const last = kept()[o.page] || {};
    const presets = [["all", "Everything", o.columns.map((c) => c[0])], ...(o.presets || [])];
    const names = o.columns.map((c) => c[0]);
    let which = o.parts ? "0" : o.picked && o.picked.length ? "picked" : "all";
    let first = 0;
    let preset = last.preset === "own" || presets.some(([id]) => id === last.preset) ? last.preset : "all";
    let own = new Set((last.own || []).filter((x) => names.includes(x)));
    if (preset === "own" && !own.size) preset = "all";
    let perPerson = Boolean(o.people && last.perPerson);

    const chosen = () => { const on = preset === "own" ? own : new Set(presets.find(([id]) => id === preset)[2]); return o.columns.filter(([name, , , only]) => on.has(name) && (perPerson || !only)); };
    const items = () => { const list = o.parts ? o.parts[Number(which)][1] : which === "picked" ? o.picked : o.all; return which === "all" && first ? list.slice(0, first) : list; };
    const rows = (list) => (perPerson ? everyone(list, o.people) : list.map((x) => [x, null]));

    const press = (b, on) => b.setAttribute("aria-pressed", String(on));
    const button = (label, cls, run, attrs) => { const b = h("button", { type: "button", class: cls, ...attrs }, label); b.addEventListener("click", () => run(b)); return b; };
    const seg = (id, label) => button(label, "seg", () => { which = id; first = 0; some.value = "0"; draw(); }, { dataset: { which: id } });
    const some3 = o.picked && o.picked.length;
    const step = (n, text) => h("h3", { class: "exp-step" }, h("i", { "aria-hidden": "true" }, String(n)), text);
    const some = h("select", { class: "place-select", "aria-label": "How many" }, h("option", { value: "0" }, "or only the first…"), FIRST.filter((n) => !o.parts && n < o.all.length).map((n) => h("option", { value: String(n) }, `The first ${nf(n)}`)));
    some.addEventListener("change", () => { first = Number(some.value); if (first) which = "all"; draw(); });
    const chips = [...presets.map(([id, label]) => button(label, "toggle", () => { preset = id; draw(); }, { dataset: { preset: id } })), button("My own", "toggle", () => { if (!own.size) own = new Set(chosen().map((c) => c[0])); preset = "own"; cols.open = true; draw(); }, { dataset: { preset: "own" } })];
    const boxes = new Map(o.columns.map(([name]) => {
      const b = h("input", { type: "checkbox", class: "cb" });
      b.addEventListener("change", () => { if (preset !== "own") own = new Set(chosen().map((c) => c[0])); if (b.checked) own.add(name); else own.delete(name); preset = "own"; draw(); });
      return [name, b];
    }));
    const groups = [...new Set(o.columns.map((c) => c[2] || "Columns"))];
    const summary = h("summary", {});
    const cols = h("details", { class: "exp-cols" }, summary,
      h("div", { class: "exp-groups" }, groups.map((g) => h("fieldset", {}, h("legend", {}, g), o.columns.filter((c) => (c[2] || "Columns") === g).map(([name, , , only]) => h("label", only ? { dataset: { only: "1" } } : {}, boxes.get(name), name))))),
      button("Untick all", "link-btn", () => { own = new Set(); preset = "own"; draw(); }));
    const each = h("input", { type: "checkbox", class: "cb" });
    each.addEventListener("change", () => { perPerson = each.checked; draw(); });
    const look = h("div", { class: "exp-look", tabindex: "0", "aria-label": "First rows" });
    const said = h("p", { class: "exp-said", role: "status" });
    const sub = h("p", { class: "pipe-sub" });

    const make = [
      ["xlsx", "↓ Excel", "All rows, one file"], ["google", "Google Sheets", "Copy, then paste"], ["csv", "↓ CSV", "For any tool"], ["copy", "Copy", "Paste it anywhere"], ["link", "Online sheet", "A link to share"], ["json", "↓ JSON", "For code"],
    ].map(([id, label, note]) => {
      const b = h("button", { type: "button", class: `pipe-tool${id === "xlsx" ? " is-main" : ""}`, dataset: { as: id } }, h("b", {}, label), h("span", {}, note));
      b.addEventListener("click", () => (id === "copy" ? copyMenu(b) : run(b, () => (id === "link" ? online(b) : id === "google" ? toSheets(full) : file(id)))));
      return b;
    });

    const title = () => o.title || o.file.replace(/-?\d{4}-\d\d-\d\d$/, "").replace(/-/g, " ").replace(/^./, (x) => x.toUpperCase());
    async function run(b, act) {
      const label = b.firstChild.textContent;
      make.forEach((x) => { x.disabled = true; });
      b.firstChild.textContent = "One moment…";
      try { said.replaceChildren(...[].concat(await act())); said.className = "exp-said is-done"; if (!o.parts) remember(o, o.keepAs || items(), !o.keepAs && (which === "picked" || first > 0)); } catch (err) { said.textContent = `That didn’t work: ${err.message}.${b.dataset.as === "link" ? "" : " Check your connection and try again."}`; said.className = "exp-said is-bad"; }
      b.firstChild.textContent = label;
      draw(true);
    }
    async function full() {
      const list = items();
      if (o.ready) await o.ready(list);
      return table(chosen(), rows(list));
    }
    async function file(as) {
      const t = await full(), name = `${o.file}.${as}`;
      if (as === "xlsx") download(name, "", await xlsx(t, many[0].toUpperCase() + many.slice(1)));
      else download(name, as === "csv" ? "text/csv;charset=utf-8" : "application/json", as === "csv" ? "\ufeff" : "", as === "csv" ? csv(t) : json(t)); // BOM: Excel reads accents right
      return `${name} is in your downloads: ${count(t.rows.length, "row", "rows")}, ${count(t.head.length, "column", "columns")}.`;
    }
    // The list as a page of its own (sheet.html), the rows inside its link.
    async function online(b) {
      const n = rows(items()).length;
      if (n > ROWS_MAX) throw new Error(`an online sheet takes ${nf(ROWS_MAX)} rows, this list has ${nf(n)}. Choose fewer in step 1`);
      const t = await full(), used = t.head.map((_, i) => t.rows.some((r) => r[i] !== "")); // no empty columns
      const url = new URL(`sheet.html#${await pack({ t: title(), d: root.UI.iso(root.UI.today()), h: t.head.filter((_, i) => used[i]), r: t.rows.map((r) => r.filter((_, i) => used[i])) })}`, location.href).href;
      if (url.length > LINK_MAX) throw new Error("this is too much for one link. Choose fewer rows or fewer columns");
      const copied = await navigator.clipboard.writeText(url).then(() => true, () => false);
      const a = h("a", { href: url, target: "_blank", rel: "noopener", class: "btn btn-sm btn-ink" }, "Open the sheet");
      return [`${copied ? "The link is copied" : "Your sheet is ready"}: ${count(n, "row", "rows")}, for anybody you send it to. `, a];
    }
    const put = async (b, text, what) => { await navigator.clipboard.writeText(text); return `Copied ${what}. Paste it where you need it.`; };
    function copyMenu(b) {
      const list = () => items().slice(0, COPY_MAX);
      const cut = items().length > COPY_MAX ? ` The first ${nf(COPY_MAX)}, the rest needs a file.` : "";
      const as = (label, note, act) => ({ label, note, run: () => run(b, act) });
      const ready = async () => { const l = list(); if (o.ready) await o.ready(l); return l; };
      const lines = (get) => async () => { const l = (await ready()).flatMap(get).filter(Boolean); if (!l.length) throw new Error("there is nothing like that in this list"); return put(b, [...new Set(l)].join("\n"), `${count(new Set(l).size, "line", "lines")}.${cut}`.replace(/\.$/, "")); };
      menu(b, [
        as("As a table", "For Sheets, Excel, Notion or Airtable", async () => put(b, tsv(table(chosen(), rows(await ready()))), `a table with ${count(rows(list()).length, "row", "rows")}${cut}`)),
        ...(o.line ? [as("As a list", "For a mail or a chat", lines((x) => [o.line(x)]))] : []),
        as("As Markdown", "For ChatGPT, Claude, Notion or GitHub", async () => put(b, markdown(table(chosen(), rows(await ready()))), `${count(rows(list()).length, "row", "rows")} as Markdown${cut}`)),
        ...(o.links || []).map(([label, get]) => as(label, "One per line", lines(get))),
      ]);
    }

    let turn = 0;
    async function preview() {
      const mine = ++turn, list = items().slice(0, 3), c = chosen();
      const show = () => { if (mine !== turn) return; const t = table(c, rows(list).slice(0, 3)); look.replaceChildren(h("table", {}, h("thead", {}, h("tr", {}, t.head.map((x) => h("th", {}, x)))), h("tbody", {}, t.rows.map((r) => h("tr", {}, r.map((v) => h("td", {}, String(v).length > 60 ? `${String(v).slice(0, 58)}…` : String(v)))))))); };
      look.hidden = !c.length || !list.length;
      show();
      if (o.ready) await o.ready(list).then(show, () => {});
    }
    function draw(quiet) {
      const list = items(), c = chosen(), r = rows(list).length;
      dialog.querySelectorAll("[data-which]").forEach((b) => press(b, b.dataset.which === which && !first));
      dialog.querySelectorAll("[data-preset]").forEach((b) => press(b, b.dataset.preset === preset));
      some.parentElement.hidden = some.options.length < 2;
      some.classList.toggle("is-on", first > 0);
      const on = new Set(c.map((x) => x[0]));
      for (const [name, b] of boxes) b.checked = on.has(name);
      cols.querySelectorAll("[data-only]").forEach((l) => { l.hidden = !perPerson; });
      each.checked = perPerson;
      summary.replaceChildren("Choose the columns ", h("span", {}, `${c.length} of ${o.columns.filter((x) => perPerson || !x[3]).length}`));
      sub.textContent = c.length ? `${o.now ? "Something else? Choose it here: " : ""}${count(list.length)}${r !== list.length ? `, ${count(r, "row", "rows")}` : ""}, ${count(c.length, "column", "columns")}.` : "Tick at least one column.";
      make.forEach((b) => { b.disabled = !c.length || !list.length; });
      if (!quiet) { said.textContent = ""; said.className = "exp-said"; }
      keep(o.page, { preset, own: [...own], perPerson });
      preview();
    }

    const dialog = h("dialog", { class: "pipe exp", "aria-labelledby": "exp-title" },
      button("✕", "pipe-x", () => dialog.close(), { "aria-label": "Close" }),
      h("h2", { id: "exp-title" }, o.now ? "Your list" : "Export"), o.now && said, sub,
      step(1, `Which ${many}?`),
      h("div", { class: "exp-row" },
        h("div", { class: "view-switch", role: "group", "aria-label": `Which ${many}` },
          ...(o.parts ? o.parts.map(([label], i) => seg(String(i), label)) : [
            some3 ? seg("picked", `The ${nf(o.picked.length)} you selected${o.also ? " here" : ""}`) : null,
            o.all.length ? seg("all", `All ${nf(o.all.length)} in this list`) : null]),
          ...(o.also || []).map(([label, go]) => button(label, "seg", () => { dialog.close(); go(); }, { dataset: { also: "1" } })),
          o.pickThem ? button(some3 ? "Select more" : "Let me pick", "seg", () => { dialog.close(); o.pickThem(); }, { dataset: { pick: "1" }, title: "Back to the list, to tick the ones you want" }) : null),
        h("label", { class: "exp-some" }, some)),
      o.note && h("p", { class: "exp-note" }, o.note),
      step(2, "Which columns?"),
      h("div", { class: "exp-row", role: "group", "aria-label": "Columns" }, chips),
      cols,
      o.people && h("label", { class: "exp-each" }, each, h("span", {}, "One row per founder", h("small", {}, "for a mail merge"))),
      look,
      step(3, "Download or copy"),
      h("div", { class: "pipe-tools", role: "group", "aria-label": "Format" }, make),
      !o.now && said,
      o.send && h("p", { class: "exp-send" }, "Or ", button(o.send.label, "link-btn", () => { const list = items(); dialog.close(); o.send.run(list); })));
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    draw();
    dialog.showModal();
    // One click is one file: Excel with the columns chosen last time. The window is for other wishes.
    if (o.now) { said.textContent = `Making your file: ${count(items().length)}…`; run(make[0], async () => [`${await file("xlsx")} `, button("Put it in Google Sheets", "btn btn-sm btn-ink", () => make[1].click())]); }
    return dialog;
  }

  // ── Ticking ─────────────────────────────────────────────────────────────────
  // Boxes on the cards of a list, and a bar at the bottom while something is ticked.
  // What is ticked is kept for the whole site (basket.js): `card(item)` is what the
  // other pages show and export of it.
  // picker({ page, results, list, shown, shownAs, key, noun, actions, more, changed, waiting, card })
  const ROW = "article, .mail-row";
  function picker(o) {
    const { h, menu, toast, today, iso } = root.UI;
    const Basket = root.Basket;
    const names = () => (typeof o.noun === "function" ? o.noun() : o.noun) || ["startup", "startups"];
    const KEY = `startups:ticked:${o.page}`;
    const keyOf = o.key || ((x) => x.id);
    let set = new Set();
    try { set = new Set(JSON.parse(sessionStorage.getItem(KEY)) || []); } catch (_) { /* private window */ }
    let from = ""; // the box ticked last: Shift and a click take everything in between
    let asked = false; // "Let me pick": the bar says what to do before anything is ticked
    let bar = null;
    const places = [].concat(o.results);
    const said = o.said || nf; // how the page writes the length of the list

    function box(item, name) {
      const key = keyOf(item);
      const b = h("input", { type: "checkbox", class: "cb", "aria-label": `Select ${name || names()[0]}`, dataset: { key } });
      b.checked = set.has(key);
      return b;
    }
    function paint() {
      for (const place of places) for (const b of place.querySelectorAll(".cb[data-key]")) {
        b.checked = set.has(b.dataset.key);
        b.closest(ROW).classList.toggle("selected", b.checked);
      }
    }
    function sync() {
      paint();
      try { if (set.size) sessionStorage.setItem(KEY, JSON.stringify([...set])); else sessionStorage.removeItem(KEY); } catch (_) { /* full or private: lasts for this page */ }
      carry();
      drawBar();
    }
    // Hands what is ticked here to the selection of the whole site.
    function carry() {
      const items = new Map();
      if (set.size && set.size <= Basket.MOST) for (const x of [...o.list(), ...(o.all ? o.all() : [])]) { const k = keyOf(x); if (set.has(k) && !items.has(k)) items.set(k, x); }
      Basket.set(o.page, [...set], items, o.card);
    }
    const others = () => Basket.total(Basket.get(), o.page);
    const reload = () => { let had = []; try { had = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (_) { /* private window */ } set.clear(); for (const k of had) set.add(k); from = ""; asked = false; changed(); };
    addEventListener("basket", reload);
    // ✕ empties the selection of the whole site; a click brings it back.
    function wipe() {
      const n = set.size + others();
      const back = Basket.clear();
      clear();
      if (n > 1) toast("Selection cleared", `${nf(n)} were selected.`, { label: "Undo", run: () => { back(); reload(); } });
    }
    const changed = () => { sync(); if (o.changed) o.changed(set.size); };
    const add = (items, on = true) => { for (const x of items) if (on) set.add(keyOf(x)); else set.delete(keyOf(x)); changed(); };
    const clear = () => { set.clear(); from = ""; asked = false; changed(); };
    // On a phone the boxes may be off the screen: go to them.
    const start = () => { asked = true; drawBar(); const here = places.find((p) => p.offsetParent); if (here && matchMedia("(max-width: 900px)").matches) here.scrollIntoView({ block: "start" }); };
    const toggle = (item) => add([item], !set.has(keyOf(item)));

    for (const place of places) place.addEventListener("click", (e) => {
      const card = e.target.closest(ROW);
      const b = card && card.querySelector(".cb[data-key]");
      if (!b) return;
      if (e.target !== b) {
        // Once something is ticked, the whole card is the box.
        if (!(set.size || asked) || e.target.closest("a, button, input, label, summary, select") || String(getSelection())) return;
        b.checked = !b.checked;
      }
      const key = b.dataset.key;
      const list = e.shiftKey && from && from !== key ? o.list().map(keyOf) : null;
      const a = list ? list.indexOf(from) : -1, z = list ? list.indexOf(key) : -1;
      for (const k of a >= 0 && z >= 0 ? list.slice(Math.min(a, z), Math.max(a, z) + 1) : [key]) if (b.checked) set.add(k); else set.delete(k);
      from = key;
      changed();
    });
    for (const place of places) place.addEventListener("mousedown", (e) => { if (e.shiftKey && set.size && e.target.closest(ROW)) e.preventDefault(); }); // no blue text

    const count = (n) => `${nf(n)} ${names()[n === 1 ? 0 : 1]}`;
    // The ticked ones in the order of the list, then those the list does not show now.
    function picked() {
      const here = o.list().filter((x) => set.has(keyOf(x))), seen = new Set(here);
      return [...here, ...(o.all ? o.all() : []).filter((x) => set.has(keyOf(x)) && !seen.has(x))];
    }
    function choices() {
      const list = o.list(), page = o.shown();
      return [
        ...(set.size ? [] : [{ label: "I’ll tick them myself", note: "They stay ticked when you search or change lists", run: start }]),
        { label: o.shownAs ? o.shownAs() : "This page", note: count(page.length), run: () => add(page) },
        ...[100, 500].filter((n) => n < list.length && n > page.length).map((n) => ({ label: `The first ${n}`, note: "In the order you see", run: () => add(list.slice(0, n)) })),
        ...(list.length > page.length ? [{ label: "Everything in this list", note: count(list.length), run: () => add(list) }] : []),
        ...(set.size ? [{ label: "The others instead", note: "Swaps what is ticked and what is not", run: () => { const others = list.filter((x) => !set.has(keyOf(x))); add(list, false); add(others); } }, { label: "Nothing", run: clear }] : []),
      ];
    }
    const chooser = (b) => b.addEventListener("click", () => menu(b, choices()));

    // Everything selected on the site in one window. `here` opens the page's own.
    function everything(here) {
      const state = Basket.get(), counts = Basket.counts(state), rows = Basket.rows(state), lost = counts.filter((x) => x.carried < x.n);
      const per = counts.filter((x) => x.carried).map((x) => [Basket.words([x])[0], rows.filter((r) => r.section.split("; ").includes(Basket.SECTIONS[x.page][0]))]);
      open({
        page: "selection", file: `my-selection-${iso(today())}`, noun: ["row", "rows"], picked: rows, all: rows, ready: Basket.ready,
        parts: [[`Everything you selected (${nf(rows.length)})`, rows], ...(per.length > 1 ? per : [])],
        also: here && picked().length ? [[`Only the ${count(picked().length)} here, with all columns`, here]] : null,
        note: lost.length ? `${Basket.words(lost).join(" and ")} ${lost.length === 1 && lost[0].n === 1 ? "is" : "are"} too many to carry along: export ${lost.length > 1 ? "them on their own pages" : "them on their own page"}.` : "",
        columns: Basket.COLUMNS.filter(([name, get]) => ["Website", "LinkedIn", "Founders"].includes(name) || rows.some((r) => { const v = get(r); return v !== undefined && v !== ""; })),
        presets: [["short", "Short list", ["Section", "Name", "Description", "Website", "Country"]]],
        line: (x) => [x.name, [x.about, x.website].filter(Boolean).join(" ")].filter(Boolean).join(": "),
        links: [["Only the websites", (x) => [x.website]], ["Only the LinkedIn pages", (x) => String(x.linkedin || "").split(" ")]],
      });
    }
    // The bar's "Export": with something selected on another page too, all of it.
    const exportAll = (here) => (others() || picked().length < set.size ? everything(here) : here());
    const pages = () => Basket.counts(Basket.get()).map((x) => ({ label: Basket.words([x])[0], note: x.page === o.page ? "On this page" : `Go to ${Basket.SECTIONS[x.page][0]}`, ...(x.page === o.page ? { run: () => {} } : { href: Basket.SECTIONS[x.page][3], here: true }) }));

    function drawBar() {
      const more = others(), picking = asked && !set.size;
      const on = set.size > 0 || picking || more > 0;
      document.documentElement.classList.toggle("has-tray", on);
      document.documentElement.classList.toggle("is-picking", picking);
      if (!on || (o.waiting && o.waiting())) { if (bar) bar.remove(); bar = null; return; }
      const rest = o.list().filter((x) => !set.has(keyOf(x))).length;
      const act = ({ label, run, cls }) => { const b = h("button", { type: "button", class: `btn btn-sm ${cls || ""}`, dataset: { act: label } }, label); b.addEventListener("click", () => run(b)); return b; };
      const away = set.size - o.list().filter((x) => set.has(keyOf(x))).length;
      const what = more > 0 && !picking ? act({ label: Basket.words(Basket.counts(Basket.get())).join(" · "), cls: "btn-link tray-what", run: (b) => menu(b, pages()) }) : null;
      const next = picking ? h("div", { class: "tray tray-how", role: "region", "aria-label": "Selected" },
        h("p", { role: "status" }, h("b", {}, `Tick the ${names()[1]} you want`), h("small", {}, more ? `They join the ${nf(more)} you selected on other pages.` : "They stay ticked when you search or change lists.", h("span", { class: "with-keys" }, " Shift takes all in between."))),
        h("div", { class: "tray-acts" }, act({ label: "✕", cls: "tray-x", run: clear }))) : h("div", { class: `tray${more ? " tray-mixed" : ""}`, role: "region", "aria-label": "Selected" },
        h("p", { role: "status" }, h("b", {}, nf(set.size + more)), " selected", what || (away > 0 ? h("small", {}, `${nf(away)} from other lists`) : set.size < 4 && rest > 0 && h("small", { class: "tray-tip" }, "they stay while you look around"))),
        !more && rest > 0 && h("span", { class: "tray-all" }, act({ label: `Select all ${said(o.list().length)}`, cls: "btn-link", run: () => add(o.list()) })),
        h("div", { class: "tray-acts" }, (o.actions || []).filter((x) => set.size || x.label === "Export").map(act), set.size && o.more ? act({ label: "More", run: (b) => menu(b, o.more()) }) : null, act({ label: "✕", cls: "tray-x", run: wipe })));
      next.querySelector(".tray-x").setAttribute("aria-label", picking ? "Stop selecting" : "Clear the selection");
      if (bar) bar.replaceWith(next); else document.body.append(next);
      bar = next;
    }
    return { set, box, sync, add, clear, start, toggle, choices, chooser, keyOf, picked, others, everything, exportAll };
  }

  // A page with one list: its tick boxes, "Select" and "Export".
  // list({ page, results, list, all, shown, key, noun, file, columns, ready, line, save, ... })
  function list(o) {
    const { $, h, toast } = root.UI;
    const also = () => (pick.others() ? [[`Everything you selected (${nf(pick.set.size + pick.others())})`, () => pick.everything(here)]] : null);
    const here = () => open({ ...o, also: also(), noun: typeof o.noun === "function" ? o.noun() : o.noun, file: o.file(), columns: typeof o.columns === "function" ? o.columns() : o.columns, picked: pick.set.size ? pick.picked() : null, all: o.list(), pickThem: () => pick.start() });
    const go = () => (pick.set.size ? pick.exportAll(here) : here());
    const pick = picker({ ...o, results: $("results"), changed: (n) => { name(); if (o.changed) o.changed(n); }, actions: [
      ...(o.save ? [{ label: "Save", run: () => { const n = o.save(pick.picked()); toast("Saved", `${nf(n)} on this device.`); } }] : []),
      { label: "Export", cls: "btn-ink", run: () => pick.exportAll(here) },
    ] });
    $("btn-export").addEventListener("click", go);
    if ($("btn-select")) pick.chooser($("btn-select"));
    const sync = pick.sync;
    // The button says what it takes: the whole list, or what is ticked.
    function name() { const n = o.list().length, t = pick.set.size && pick.set.size + pick.others(); $("btn-export").replaceChildren(...(t ? [`Export ${nf(t)}`, h("span", { class: "hide-sm" }, " selected")] : n > 1 ? ["Export", h("span", { class: "hide-sm" }, ` all ${nf(n)}`)] : ["Export"])); }
    // The line about the last download, once the whole list is there.
    const line = h("div", { class: "since-at" });
    $("results").before(line);
    const behind = () => { const all = o.all ? o.all() : o.list(); line.replaceChildren(...[all.length ? since({ ...o, noun: typeof o.noun === "function" ? o.noun() : o.noun, file: o.file(), columns: typeof o.columns === "function" ? o.columns() : o.columns }, o.list(), all) : null].filter(Boolean)); };
    return { ...pick, sync() { behind(); for (const id of ["btn-export", "btn-select"]) if ($(id)) $(id).disabled = !o.list().length && !pick.set.size; name(); sync(); } };
  }

  const api = { table, csv, tsv, json, markdown, xlsx, pack, unpack, LINK_MAX, ROWS_MAX, everyone, open, picker, list, since, remember, compare, toSheets, PASTE };
  return api;
});
