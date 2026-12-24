"use strict";
// data/rounds.json: the European rounds as the funding page needs them, one row
// each and half the size of data/funding.json. A round's address at Tech.eu is
// its id, and an id is 16 bytes: it is kept as 22 letters instead of twice 36.
// A round from elsewhere has its whole address, and "2026-10" when only the month is
// known. Used by the page and, to write the file, by the build in Node.

(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Rounds = api;
})(typeof self !== "undefined" ? self : this, () => {
  const DEAL = "https://funding.tech.eu/deals/";
  const COMPANY = "https://funding.tech.eu/companies/";
  const UUID = /^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/;
  const FIELDS = ["date", "company", "country", "city", "sectors", "stage", "amountEur", "investors", "reportedBy", "portfolio", "accelerators", "page", "id"];
  const slug = (s) => String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const empty = (v) => v == null || v === "" || v === 0 || (Array.isArray(v) && !v.length);

  const shortId = (id) => btoa(id.replace(/-/g, "").replace(/../g, (x) => String.fromCharCode(parseInt(x, 16)))).replace(/=+$/, "");
  function longId(s) {
    const hex = [...atob(s)].map((c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("").toUpperCase();
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
  }

  // Its page at Tech.eu: the name as in an address, then eight letters.
  function shortPage(r) {
    const u = String(r.companyUrl || "");
    const own = `${COMPANY}${slug(r.company)}-`;
    return u.startsWith(own) && /^[0-9a-f]{8}$/.test(u.slice(own.length)) ? u.slice(own.length) : u;
  }
  const longPage = (r) => (/^[0-9a-f]{8}$/.test(r.page || "") ? `${COMPANY}${slug(r.company)}-${r.page}` : r.page || "");

  function pack(rounds) {
    return {
      fields: FIELDS,
      rows: rounds.map((r) => {
        const known = UUID.test(r.id) && r.url === `${DEAL}${r.id}`;
        const x = { ...r, date: r.month ? r.date.slice(0, 7) : r.date, page: shortPage(r) || (known ? "" : r.site), id: known ? shortId(r.id) : r.url || 0 };
        return FIELDS.map((k) => (empty(x[k]) ? 0 : x[k]));
      }),
    };
  }
  function open({ fields, rows }) {
    return rows.map((row) => {
      const r = { sectors: [], investors: [], stage: "", city: "", country: "", source: "Tech.eu Funding Explorer" };
      for (let i = 0; i < row.length; i++) if (row[i] !== 0) r[fields[i]] = row[i];
      r.url = !r.id ? "" : r.id.includes(":") ? r.id : `${DEAL}${longId(r.id)}`;
      r.companyUrl = longPage(r);
      if (r.reportedBy && r.url && !r.url.startsWith(DEAL)) r.source = r.reportedBy;
      if (r.date.length === 7) { r.date += "-01"; r.month = true; }
      return r;
    });
  }

  // data/us-rounds.json: private rounds in the US as companies report them to the SEC
  // (data/filings.json). The address is the company's number and the filing's.
  const FORM = ["date", "company", "city", "state", "country", "sectors", "stage", "amountUsd", "offered", "firstSale", "investorCount", "security", "founded", "at", "site", "portfolio", "accelerators", "told"];
  const AT = /^https:\/\/www\.sec\.gov\/Archives\/edgar\/data\/(\d+)\/(\d+)\/xslFormDX01\/primary_doc\.xml$/;
  const packForms = (list) => ({
    fields: FORM,
    rows: list.map((r) => {
      const x = { ...r, country: r.country === "United States" ? 0 : r.country, at: (AT.exec(r.url) || []).slice(1).join("/"), told: r.told ? 1 : 0 };
      const row = FORM.map((k) => (empty(x[k]) ? 0 : x[k]));
      while (row[row.length - 1] === 0) row.pop();
      return row;
    }),
  });
  const openForms = ({ fields, rows }) => rows.map((row) => {
    const r = { sectors: [], investors: [], stage: "", city: "", state: "", currency: "USD", reportedBy: "SEC filing", source: "SEC Form D", filing: true };
    row.forEach((v, i) => { if (v !== 0) r[fields[i]] = v; });
    r.country = r.country || "United States";
    r.url = `https://www.sec.gov/Archives/edgar/data/${r.at}/xslFormDX01/primary_doc.xml`;
    return r;
  });
  return { FIELDS, pack, open, packForms, openForms };
});
