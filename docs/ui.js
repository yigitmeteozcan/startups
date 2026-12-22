"use strict";
// Small helpers shared by the live bar, the funding page and the events page.
// Like app.js, everything is built with DOM APIs, never HTML strings, and only
// http(s) links are ever put into the page.

window.UI = (() => {
  const RAW = "https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data";
  const CDN = "https://cdn.jsdelivr.net/gh/yigitmeteozcan/startups@main/data";
  const DAY = 86400000;

  const $ = (id) => document.getElementById(id);

  function safeUrl(u) {
    if (!u) return null;
    try {
      const url = new URL(String(u));
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (_) {
      return null;
    }
  }

  // h("a", { href, class }, "text", childNode, ...)
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "dataset") Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? "" : String(v));
    }
    for (const c of children.flat()) {
      if (c == null || c === false || c === "") continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function extLink(url, text, attrs) {
    const href = safeUrl(url);
    return href ? h("a", { href, target: "_blank", rel: "noopener noreferrer", ...attrs }, text) : null;
  }

  // Raw GitHub first (fresh within minutes), jsDelivr as backup.
  async function getJson(file) {
    let err;
    for (const base of [RAW, CDN]) {
      try {
        const r = await fetch(`${base}/${file}`, { cache: "no-cache" });
        if (r.ok) return await r.json();
        err = new Error(`${file}: HTTP ${r.status}`);
      } catch (e) {
        err = e;
      }
    }
    throw err;
  }

  // 3000000 -> "€3M"
  function euros(n) {
    const v = Number(n);
    if (!(v > 0)) return "";
    const short = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10);
    if (v >= 999.5e6) return `€${short(v / 1e9)}B`;
    if (v >= 999.5e3) return `€${short(v / 1e6)}M`;
    return `€${Math.max(1, Math.round(v / 1e3))}K`;
  }

  // Dates are plain "YYYY-MM-DD"; read them as UTC so nobody sees the day before.
  const at = (d) => Date.parse(`${d}T00:00:00Z`);
  const today = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  const daysFromToday = (d) => Math.round((at(d) - today()) / DAY);
  const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const fmt = (d, opts) => (Number.isNaN(at(d)) ? "" : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC", ...opts }).format(at(d)));

  function ago(d) {
    const n = -daysFromToday(d);
    if (n <= 0) return "today";
    return n === 1 ? "yesterday" : `${n} days ago`;
  }

  function download(name, type, ...parts) {
    const url = URL.createObjectURL(new Blob(parts, { type }));
    const a = h("a", { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  const csvCell = (v) => {
    let s = String(v ?? "").replace(/\s+/g, " ").trim();
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // never run as a formula
    return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = (rows) => rows.map((r) => r.map(csvCell).join(",")).join("\r\n");

  // On a phone the tabs scroll sideways: start with the current one in view.
  const tab = document.querySelector(".tabs [aria-current]");
  if (tab) tab.parentElement.scrollLeft = Math.max(0, tab.offsetLeft - 24);

  // Lower case without accents, so "istanbul" finds "İstanbul".
  const fold = (s) => String(s || "").replace(/ı/g, "i").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // Why a startup fits a fund thesis: ✓ matches, ≈ probably, ? the data doesn't say.
  const FIT_MARK = { yes: ["✓", "Matches"], likely: ["≈", "Probably"], unknown: ["?", "Not known"] };
  const fitReasons = (reasons) => reasons.length > 0 && h("div", { class: "why" }, reasons.map((r) =>
    h("span", { class: `why-${r.state}`, title: `${FIT_MARK[r.state][1]}: ${r.text}` }, h("i", { "aria-hidden": "true" }, FIT_MARK[r.state][0]), r.text)));

  // "Page 2 of 9" with previous / next buttons.
  function pager(el, page, pages, go) {
    el.hidden = pages <= 1;
    const btn = (label, to, off) => {
      const b = h("button", { type: "button", class: "btn", disabled: off }, label);
      b.addEventListener("click", () => go(to));
      return b;
    };
    el.replaceChildren(btn("← Prev", page - 1, page === 0), h("span", { class: "page-of" }, `Page ${page + 1} of ${pages.toLocaleString()}`), btn("Next →", page + 1, page >= pages - 1));
  }

  return { $, h, safeUrl, extLink, getJson, euros, at, iso, fmt, ago, today, daysFromToday, download, csv, fold, pager, fitReasons, DAY };
})();
