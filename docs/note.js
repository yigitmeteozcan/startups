"use strict";
// What there is to say about one startup, written from the data by fixed rules:
// the signals worth knowing, the facts, what the data doesn't tell, and an
// analyst note in plain text. Shared by the website, the server and the tests.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./match.js"));
  else root.StartupNote = factory(root.ThesisMatch);
})(typeof self !== "undefined" ? self : this, (M) => {
  const SITE = "https://yigitmeteozcan.github.io/startups/";
  const DAY = 86400000;
  const accelerator = (s) => M.ACCELERATOR_NAMES[s] || s;
  const and = (list) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);
  const http = (u) => (/^https?:\/\/[^\s]+\.[^\s]+$/i.test(String(u || "")) ? String(u) : "");

  function short(n) {
    const f = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10);
    if (n >= 999.5e6) return `${f(n / 1e9)}B`;
    if (n >= 999.5e3) return `${f(n / 1e6)}M`;
    return `${Math.max(1, Math.round(n / 1e3))}K`;
  }
  function month(d) {
    const m = /^(\d{4})-(\d{2})/.exec(d || "");
    return m ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m[2] - 1]} ${m[1]}` : "";
  }
  function place(c) {
    const loc = String(c.location || "");
    return loc && (loc.includes(",") || !c.country || loc.includes(c.country)) ? loc : [loc, c.country].filter(Boolean).join(", ");
  }
  // "Raised €12M in a Series A, Nov 2026"
  function roundText(r) {
    const stage = r.stage && !/^(unknown|undisclosed|other)$/i.test(r.stage) ? r.stage : "";
    if (r.amountEur) return `Raised €${short(r.amountEur)}${stage ? ` (${stage})` : ""}, ${month(r.date)}`;
    return `${stage ? `Raised a round (${stage})` : "Raised a round"}, ${month(r.date)}`;
  }

  // What the last visit to its website found ("" while it hasn't been checked).
  function siteCheck(c) {
    const text = { ok: c.websiteMovedTo ? `Opens at ${c.websiteMovedTo}` : "Opens", moved: `Leads to ${c.websiteMovedTo}`, parked: "Domain for sale or no longer theirs", down: "Doesn’t open" }[c.websiteStatus];
    return text ? `${text}, ${Number(String(c.websiteCheckedAt).slice(8))} ${month(c.websiteCheckedAt)}` : "";
  }

  // Reasons to look now, strongest first. Every line is a fact from the data.
  function signals(c, { now = new Date() } = {}) {
    const out = [];
    const since = (days) => new Date(now - days * DAY).toISOString().slice(0, 10);
    if (c.websiteStatus === "parked") out.push({ kind: "gone", text: "Its website is for sale or no longer theirs" });
    if (c.websiteStatus === "down") out.push({ kind: "gone", text: "Its website doesn’t open" });
    if (c.websiteStatus === "moved") out.push({ kind: "gone", text: `Its website now leads to ${c.websiteMovedTo}` });
    const last = (c.rounds || [])[0];
    if (last && last.date >= since(365)) out.push({ kind: "round", text: roundText(last), url: http(last.url) });
    const roles = Number(c.openRoles) || 0;
    if (c.isHiring || roles) out.push({ kind: "hiring", text: roles ? `Hiring for ${roles} ${roles === 1 ? "role" : "roles"}` : "Hiring now", url: roles && c.source === "yc" ? http(`${c.sourceUrl}/jobs`) : "" });
    const press = c.latestNews;
    if (press && press.date >= since(120)) out.push({ kind: "news", text: `In the news, ${month(press.date)}: “${press.title}”`, url: http(press.url) });
    if (c.newSince && c.newSince >= since(30)) out.push({ kind: "new", text: `Just joined ${accelerator(c.source)}, listed since ${Number(c.newSince.slice(8))} ${month(c.newSince)}` });
    if (c.topCompany) out.push({ kind: "top", text: "On Y Combinator’s list of top companies" });
    if (c.isUnicorn) out.push({ kind: "unicorn", text: "Unicorn" });
    if ((c.alsoIn || []).length) out.push({ kind: "also", text: `Backed by ${c.alsoIn.length + 1} accelerators` });
    if (c.status === "acquired") out.push({ kind: "gone", text: c.acquirer ? `Acquired by ${c.acquirer}` : "Acquired" });
    else if (c.status === "public") out.push({ kind: "gone", text: "Listed on a stock exchange" });
    else if (c.status === "inactive") out.push({ kind: "gone", text: "No longer active" });
    else if (c.isExit) out.push({ kind: "gone", text: "Exited" });
    if (c.listed === false) out.push({ kind: "gone", text: `No longer on the ${accelerator(c.source)} portfolio page` });
    return out;
  }

  // [label, value] pairs, only for what is known. `about` marks an estimate.
  function facts(c, { now = new Date() } = {}) {
    const stage = M.stageOf(c, now.getFullYear());
    const usd = Number(c.totalRaised);
    const program = c.program && c.program !== accelerator(c.source) ? c.program : "";
    return [
      ["Accelerator", [[accelerator(c.source), program && !program.includes(accelerator(c.source)) ? `(${program})` : ""].filter(Boolean).join(" "), ...(c.alsoIn || []).map(accelerator)].join(", ")],
      Number(c.year) > now.getFullYear() ? ["Batch", String(c.year)] : [M.yearLabel(c.source), c.year ? String(c.year) : ""],
      ["Founded", c.founded && c.founded !== Number(c.year) ? `${c.founded}${Number(c.year) && c.founded > Number(c.year) ? ", after joining" : ""}` : ""],
      ["Based in", place(c)],
      ["Stage", M.investable(c) && stage.ids ? stage.text : ""],
      ["Team", c.teamSize ? `${Number(c.teamSize).toLocaleString("en-US")} ${Number(c.teamSize) === 1 ? "person" : "people"}` : c.teamSizeRange ? `${c.teamSizeRange} people` : ""],
      ["Raised", usd > 0 ? `$${short(usd)}, as reported by ${accelerator(c.source)}` : ""],
      ["Industries", (c.tags || []).slice(0, 6).join(", ")],
      ["YC partner", c.partner || ""],
      ["Website check", siteCheck(c)],
    ].filter(([, v]) => v);
  }

  // Who the source names as founders. A portfolio sometimes lists everyone at a
  // startup there (one has 100 names, no roles or links): those are shown as
  // what they are, people the source lists.
  function team(c) {
    const people = (c.founders || []).filter((f) => f && f.name);
    const sure = people.length <= 8 || people.some((f) => f.role || f.linkedin);
    return { people, sure, title: sure ? "Founders" : `People listed by ${accelerator(c.source)}` };
  }

  // What to ask, because the data can't say.
  function questions(c, { now = new Date() } = {}) {
    if (!M.investable(c)) return [];
    const out = [];
    if (!(c.rounds || []).length && !(Number(c.totalRaised) > 0)) out.push("How much has it raised so far, and from whom?");
    if (!M.stageOf(c, now.getFullYear()).ids) out.push("What stage is it at?");
    if (!c.teamSize && !c.teamSizeRange) out.push("How big is the team?");
    if (!team(c).people.length || !team(c).sure) out.push("Who are the founders?");
    out.push("Is it raising now, how much and on what terms?");
    return out;
  }

  // The note as Markdown, ready for an email, Notion or a CRM.
  function note(c, { similar = [], investors = [], now = new Date() } = {}) {
    const lines = [`# ${c.name}`];
    if (c.description) lines.push("", c.description.trim());
    lines.push("", ...facts(c, { now }).map(([k, v]) => `${k}: ${v}`));
    if (http(c.website)) lines.push(`Website: ${c.website}`);
    if (http((c.social || {}).linkedin)) lines.push(`LinkedIn: ${c.social.linkedin}`);
    const s = signals(c, { now });
    if (s.length) lines.push("", "## Signals", ...s.map((x) => `- ${x.text}`));
    const { people, title } = team(c);
    if (people.length) {
      lines.push("", `## ${title}`, ...people.map((f) => `- ${[f.name, [f.role, f.active === false && "former"].filter(Boolean).join(", ")].filter(Boolean).join(", ")}${http(f.linkedin) ? `: ${f.linkedin}` : ""}`));
    }
    if ((c.rounds || []).length) {
      lines.push("", "## Known rounds", ...c.rounds.map((r) => `- ${roundText(r).replace(/^Raised /, "")}${(r.investors || []).length ? `, with ${r.investors.join(", ")}` : ""}`), "Rounds: Tech.eu Funding Explorer, CC BY 4.0");
    }
    if (similar.length) lines.push("", "## Similar startups", ...similar.map(({ row }) => `- ${row.name} (${[accelerator(row.source), row.country].filter(Boolean).join(", ")})${row.description ? `: ${row.description}` : ""}`));
    if (investors.length) lines.push("", "## Investors with deals like this in Europe", ...investors.map(({ fund }) => `- ${fund.name}, ${fund.rounds} rounds since 2024`));
    const q = questions(c, { now });
    if (q.length) lines.push("", "## Ask the founders", ...q.map((x) => `- ${x}`));
    lines.push("", `Source: ${SITE}startup.html?id=${encodeURIComponent(c.id || "")} (${now.toISOString().slice(0, 10)})`);
    return lines.join("\n");
  }

  // ── Email ─────────────────────────────────────────────────────────────────
  // Opened in the reader's own mail program, so the message comes from them.
  // Some programs cut a link after about 2,000 characters: the texts stay short.
  const cut = (s, n) => { const t = String(s || "").replace(/\s+/g, " ").trim(); return t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, "")}…` : t; };
  const page = (c) => `${SITE}startup.html?id=${encodeURIComponent(c.id || "")}`;
  function mailto({ to = "", subject, body }) {
    return `mailto:${encodeURIComponent(to).replace("%40", "@")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
  }

  // One startup, for a colleague.
  function mail(c, { now = new Date() } = {}) {
    const people = team(c).sure ? team(c).people.filter((f) => f.active !== false).slice(0, 4) : [];
    const news = signals(c, { now }).slice(0, 3).map((s) => s.text);
    const lines = [c.name, cut(c.description, 260), ""];
    for (const [k, v] of facts(c, { now })) if (!["Website check", "YC partner"].includes(k)) lines.push(`${k}: ${cut(v, 90)}`);
    if (http(c.website)) lines.push(`Website: ${c.website}`);
    if (news.length) lines.push(`Signals: ${cut(news.join("; "), 220)}`);
    if (people.length) lines.push("", "Founders:", ...people.map((f) => `- ${[f.name, cut(f.role, 40)].filter(Boolean).join(", ")}${http(f.linkedin) ? `: ${f.linkedin}` : ""}`));
    lines.push("", `Full profile: ${page(c)}`);
    return { subject: `Have a look at ${c.name}`, body: lines.join("\n") };
  }

  // A first message to the startup, at the general address on its own website.
  function hello(c) {
    if (!c.contactEmail) return null;
    return {
      to: c.contactEmail,
      subject: `Hello ${c.name}`,
      body: `Hi ${c.name} team,\n\nI came across ${c.name} and would like to know more about what you are building.\n\nAre you raising at the moment, and could you share a short deck?\n\nBest regards,\n`,
    };
  }

  // A list, for a colleague: as many as fit, and a link to all of them.
  function mailList(list, { url = "" } = {}) {
    const lines = [];
    let size = 0;
    for (const c of list) {
      const line = `- ${c.name}${c.description ? `: ${cut(c.description, 70)}` : ""}${http(c.website) ? ` ${c.website}` : ""}`;
      if (size + line.length > 1000 || lines.length === 15) break;
      size += line.length;
      lines.push(line);
    }
    if (lines.length < list.length) lines.push(`and ${(list.length - lines.length).toLocaleString("en-US")} more`);
    if (url && url.length < 700) lines.push("", `The whole list: ${url}`);
    return { subject: list.length === 1 ? `Have a look at ${list[0].name}` : `${list.length.toLocaleString("en-US")} startups to look at`, body: lines.join("\n") };
  }

  // The thesis of an investor who would look at this startup, or null when the
  // investor data (European rounds) can't say anything about its country.
  function backers(c, funds, { now = new Date(), limit = 5 } = {}) {
    const themes = [...M.themesOf(c.tags)].filter((t) => !["saas", "ai"].includes(t)).slice(0, 3);
    const thesis = M.clean({
      themes: themes.length ? themes : [...M.themesOf(c.tags)].slice(0, 2),
      places: c.country ? [c.country] : [],
      stages: M.investable(c) ? M.stageOf(c, now.getFullYear()).ids || [] : [],
    });
    if (!M.investable(c) || !thesis.themes.length || !thesis.places.length) return null;
    if (funds.filter((f) => f.countries.some(([k]) => k === c.country)).length < 10) return null;
    return { thesis, list: M.rankFunds(funds, thesis).slice(0, limit) };
  }

  // The names it had before, each once: "Presto (E la Carte)" and "E la Carte"
  // are one old name, and the current name is none.
  function formerNames(c) {
    const key = (s) => M.fold(s).replace(/[^\p{L}\p{N}]+/gu, "");
    const seen = new Set([key(c.name), ""]);
    const out = [];
    for (const n of c.formerNames || []) {
      const [, before, inside] = /^([^(]*)(?:\(([^)]*)\)?)?/.exec(n);
      for (const part of [before, ...(inside || "").split("/")]) {
        const name = part.trim().replace(/^(formerly|previously|was|also|now|fka|f\.\s?k\.\s?a\.?|dba|yc\s?[a-z]*\d+.*|acquired.*)\b[\s:]*/i, "").replace(/^[\s,.]+|[\s,)]+$/g, "");
        if (name.length < 2 || seen.has(key(name)) || key(name) + "inc" === key(c.name)) continue;
        seen.add(key(name));
        out.push(name);
      }
    }
    return out;
  }

  return { signals, formerNames, facts, team, questions, note, mail, hello, mailList, mailto, siteCheck, backers, roundText, place, accelerator, and, month, short };
});
