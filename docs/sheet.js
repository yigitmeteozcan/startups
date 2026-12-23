"use strict";
// A list as an online sheet. The rows travel inside the link itself, behind the #,
// which a browser never sends anywhere: no account, no server, nothing stored.
// What you change here (title, notes, order) goes into the link too.

(() => {
  const { $, h, extLink, copy, download, toast } = window.UI;
  const { pack, unpack, xlsx, toGoogle, GOOGLE_ID, LINK_MAX } = window.Export;
  const NOTES = "My notes";
  const LIVE = [
    ["New startups, every day", "new.csv"], ["Startups that are hiring", "hiring.csv"], ["Hackathons, competitions and calls", "events.csv"],
  ];
  const nf = (n) => n.toLocaleString("en");
  let data = null, sorted = "", timer = 0;

  const link = async () => `${location.origin}${location.pathname}#${await pack(data)}`;
  async function keep() {
    const url = await link();
    if (url.length <= LINK_MAX) history.replaceState(null, "", url);
    $("os-long").hidden = url.length < 8000;
    $("os-long").textContent = url.length > LINK_MAX ? "Too much for one link now. Shorten your notes, or download it as Excel." : `A long link (${nf(url.length)} characters): fine in an e-mail, some chats cut it.`;
    return url;
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(keep, 400); };

  function cell(v) {
    const s = String(v ?? "");
    if (typeof v === "number") return h("td", { class: "num" }, s);
    const urls = s.split(" ").filter(Boolean);
    if (urls.length && urls.every((u) => /^https?:\/\//i.test(u))) return h("td", {}, urls.map((u, i) => [i ? " " : "", extLink(u, u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")) || u]).flat());
    return h("td", { title: s.length > 90 ? s : null }, s);
  }
  function draw() {
    const at = data.h.indexOf(NOTES);
    const head = h("tr", {}, h("th", { class: "os-n" }, ""), data.h.map((name, i) => {
      const b = h("button", { type: "button", title: `Sort by ${name}` }, name, sorted === `${i}+` ? " ↑" : sorted === `${i}-` ? " ↓" : "");
      b.addEventListener("click", () => sort(i));
      return h("th", { scope: "col", "aria-sort": sorted === `${i}+` ? "ascending" : sorted === `${i}-` ? "descending" : null }, b);
    }));
    const rows = data.r.map((r, y) => h("tr", {}, h("th", { class: "os-n", scope: "row" }, String(y + 1)), r.map((v, x) => {
      if (x !== at) return cell(v);
      const box = h("input", { type: "text", maxlength: "300", placeholder: "Write here", "aria-label": `Note on ${r[0] || `row ${y + 1}`}` });
      box.value = v;
      box.addEventListener("input", () => { r[at] = box.value; later(); });
      return h("td", { class: "os-note" }, box);
    })));
    $("os-table").replaceChildren(h("thead", {}, head), h("tbody", {}, rows));
  }
  function sort(i) {
    const down = sorted === `${i}+`;
    sorted = down ? `${i}-` : `${i}+`;
    const blank = (v) => v === "" || v == null;
    data.r.sort((a, b) => blank(a[i]) - blank(b[i]) || (down ? -1 : 1) * (typeof a[i] === "number" && typeof b[i] === "number" ? a[i] - b[i] : String(a[i]).localeCompare(String(b[i]), "en", { numeric: true })));
    draw();
    later();
  }
  // The notes column is left out of a copy as long as nobody wrote anything.
  const filled = () => { const at = data.h.indexOf(NOTES), keepIt = data.r.some((r) => r[at]); return { head: data.h.filter((_, i) => keepIt || i !== at), rows: data.r.map((r) => r.filter((_, i) => keepIt || i !== at)) }; };
  const fileName = () => `${(data.t || "startups").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "startups"}.xlsx`;

  function show() {
    if (!data.h.includes(NOTES)) { data.h.splice(1, 0, NOTES); data.r.forEach((r) => r.splice(1, 0, "")); }
    $("os-empty").hidden = true;
    $("os-sheet").hidden = false;
    const title = $("os-title");
    title.value = data.t || "Startups";
    title.addEventListener("input", () => { data.t = title.value.slice(0, 120); document.title = data.t || "Online sheet"; later(); });
    document.title = title.value;
    $("os-said").textContent = `${nf(data.r.length)} ${data.r.length === 1 ? "row" : "rows"}${data.d ? `, made on ${data.d}` : ""}`;
    $("os-link").addEventListener("click", async () => copy($("os-link"), await keep(), "Copied, notes too"));
    $("os-google").addEventListener("click", () => toGoogle(data.t || "Startups", async () => filled())
      .then(() => { if (!GOOGLE_ID) window.open("https://sheets.new", "_blank", "noopener"); }, () => toast("Could not do that", "Your browser did not allow it. Download the Excel file: Google Sheets opens it.")));
    $("os-xlsx").addEventListener("click", async () => download(fileName(), "", await xlsx(filled(), "Startups")));
    if (GOOGLE_ID) $("os-paste").textContent = "in your own Drive"; else if (/Mac|iPhone|iPad/.test(navigator.platform)) $("os-paste").textContent = "then press ⌘V";
    draw();
    keep();
  }

  function lists() {
    $("os-live").replaceChildren(...LIVE.map(([name, file]) => {
      const formula = `=IMPORTDATA("https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/${file}")`;
      const b = h("button", { type: "button", class: "btn btn-sm" }, "Copy the formula");
      b.addEventListener("click", () => copy(b, formula));
      return h("li", {}, h("b", {}, name), h("code", {}, formula), b);
    }));
  }

  async function start() {
    lists();
    const packed = location.hash.slice(1);
    if (!packed) return;
    try { data = await unpack(packed); show(); } catch (_) {
      $("os-bad").hidden = false; // cut on the way, or not one of ours
    }
  }
  // Another sheet pasted into the same tab.
  addEventListener("hashchange", () => location.reload());
  start();
})();
