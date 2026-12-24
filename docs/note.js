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
  const cutTo = (s, n) => (String(s).length <= n ? String(s) : `${String(s).slice(0, n).replace(/\s+\S*$/, "")}…`);
  function month(d) {
    const m = /^(\d{4})-(\d{2})/.exec(d || "");
    return m ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m[2] - 1]} ${m[1]}` : "";
  }
  function place(c) {
    const loc = [...new Set(String(c.location || "").split(/,\s*/).filter(Boolean))].join(", "); // "Milan, Milan, Italy"
    return loc && (loc.includes(",") || !c.country || loc.includes(c.country)) ? loc : [loc, c.country].filter(Boolean).join(", ");
  }
  // The sum as it was told: dollars from a headline, euros from Tech.eu.
  const paid = (r) => (r.amountUsd ? `$${short(r.amountUsd)}` : r.amountEur ? `€${short(r.amountEur)}` : "");
  // "Raised €12M in a Series A, Nov 2026"
  function roundText(r) {
    const stage = r.stage && !/^(unknown|undisclosed|other)$/i.test(r.stage) ? r.stage : "";
    if (paid(r)) return `Raised ${paid(r)}${stage ? ` (${stage})` : ""}, ${month(r.date)}`;
    return `${stage ? `Raised a round (${stage})` : "Raised a round"}, ${month(r.date)}`;
  }

  // What the last visit to its website found ("" while it hasn't been checked).
  function siteCheck(c) {
    const text = { ok: c.websiteMovedTo ? `Opens at ${c.websiteMovedTo}` : "Opens", moved: `Leads to ${c.websiteMovedTo}`, parked: "Domain for sale or no longer theirs", down: "Doesn’t open" }[c.websiteStatus];
    return text ? `${text}, ${Number(String(c.websiteCheckedAt).slice(8))} ${month(c.websiteCheckedAt)}` : "";
  }

  // Where "Website" leads. An address that somebody else has by now (a casino, a domain
  // seller) is no place to send anybody: the Internet Archive's copy from its own time.
  function site(c) {
    const url = http(c.website);
    if (!url || c.websiteStatus !== "parked") return { url, label: "Website", about: "" };
    const year = Number(c.year) || 2018;
    return { url: `https://web.archive.org/web/${year}1231/${url}`, label: "Old website", about: `The address is no longer theirs. This is the Internet Archive’s copy from around ${year}` };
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
    for (const m of c.moving || []) out.push({ kind: "move", text: m.text, url: http(m.url) });
    const step = (c.milestones || []).find((x) => (x.kind === "fda" || x.kind === "trial") && x.date >= since(365));
    if (step) out.push({ kind: "step", text: step.kind === "fda" ? `${step.step.startsWith("De") ? "New kind of device granted" : "Device cleared"} by the FDA, ${month(step.date)}: ${cutTo(step.title, 60)}` : `New clinical study, ${month(step.date)}: ${cutTo(step.title, 60)}`, url: http(step.url) });
    const won = (c.milestones || []).find((x) => x.kind === "grant" && x.date >= since(365));
    if (won) out.push({ kind: "step", text: `Won $${short(won.amountUsd)} from the US government, ${month(won.date)}`, url: http(won.url) });
    const eu = of(c, "eu").find((x) => x.amountEur && x.date >= since(365));
    if (eu) out.push({ kind: "step", text: `Gets €${short(eu.amountEur)} from the EU, ${month(eu.date)}: ${cutTo(eu.title, 60)}`, url: http(eu.url) });
    if (c.raiseSoon) out.push({ kind: "soon", text: `May raise soon: ${c.raiseSoon.times}× the usual chance`, url: `${SITE}raise.html?${new URLSearchParams({ q: c.name })}` });
    const roles = Number(c.openRoles) || 0;
    if (c.isHiring || roles) out.push({ kind: "hiring", text: roles ? `Hiring for ${roles} ${roles === 1 ? "role" : "roles"}` : "Hiring now", url: roles && c.source === "yc" ? http(`${c.sourceUrl}/jobs`) : "" });
    const press = c.latestNews;
    if (press && press.date >= since(120)) out.push({ kind: "news", text: `In the news, ${month(press.date)}: “${press.title}”`, url: http(press.url) });
    if (c.newSince && c.newSince >= since(30)) out.push({ kind: "new", text: `Just joined ${accelerator(c.source)}, listed since ${Number(c.newSince.slice(8))} ${month(c.newSince)}` });
    if (c.topCompany) out.push({ kind: "top", text: "On Y Combinator’s list of top companies" });
    if (c.isUnicorn) out.push({ kind: "unicorn", text: "Unicorn" });
    if ((c.alsoIn || []).length) out.push({ kind: "also", text: `Backed by ${c.alsoIn.length + 1} accelerators` });
    if (c.status === "acquired") out.push({ kind: "gone", text: c.acquirer ? `Acquired by ${c.acquirer}${c.acquiredYear ? ` (${c.acquiredYear})` : ""}` : "Acquired", url: http(c.acquiredSource) });
    else if (c.status === "public") out.push({ kind: "gone", text: c.stock ? `Listed on a stock exchange (${c.stock})` : "Listed on a stock exchange" });
    else if (c.status === "inactive") out.push({ kind: "gone", text: "No longer active" });
    else if (c.isExit) out.push({ kind: "gone", text: "Exited" });
    if (c.listed === false) out.push({ kind: "gone", text: `No longer on the ${accelerator(c.source)} portfolio page` });
    return out;
  }

  // What data/movers.json says about this startup, or [].
  function moving(c, movers) {
    const mine = new Set([c.id, ...(c.sameAs || [])]);
    const of = (list) => (list || []).find((x) => mine.has(x.id));
    const rise = of(movers && movers.rising), team = rise && rise.signals.find((s) => s.kind === "team");
    const star = of(movers && movers.stars), talk = of(movers && movers.talk), hire = of(movers && movers.hiring), asks = of(movers && movers.asks), npm = of(movers && movers.downloads), hub = of(movers && movers.models);
    return [
      team && { text: `Team grew from ${team.from} to ${team.to} people, seen on ${Number(team.since.slice(8))} ${month(team.since)}`, url: "" },
      star && { text: `+${star.gain.toLocaleString("en-US")} GitHub stars ${star.days < 1 ? "today" : star.days === 1 ? "since yesterday" : `in ${star.days} days`}`, url: star.repoUrl },
      talk && talk.stories[0] && { text: `${talk.points.toLocaleString("en-US")} points on Hacker News this week`, url: talk.stories[0].url },
      npm && { text: `npm downloads up ${npm.percent}% in a week, to ${npm.week.toLocaleString("en-US")}`, url: npm.packageUrl },
      hub && { text: `#${hub.rank} on Hugging Face’s trending ${hub.what}s`, url: hub.itemUrl },
      hire && { text: `Started hiring on ${Number(hire.since.slice(8))} ${month(hire.since)}`, url: "" },
      asks && { text: `Asks for people on Hacker News${asks.first ? ", for the first time in a year" : ""}${asks.wants ? `: ${asks.wants}` : ""}`, url: asks.url },
    ].filter(Boolean);
  }

  // "FDA 510(k) cleared, Dec 2026" for a line of c.milestones
  function stepText(x) {
    const what = x.kind === "fda" ? `FDA ${x.step}` : x.kind === "trial" ? `${x.step === "Study" ? "Clinical study" : `Clinical study, ${x.step.toLowerCase()}`}${x.status ? `, ${x.status}` : ""}` : x.kind === "eu" ? `${x.amountEur ? `€${short(x.amountEur)} from the EU` : "EU project"}, ${x.step}` : `$${short(x.amountUsd)} grant, ${x.step}`;
    return `${what}, ${month(x.date)}`;
  }
  const sumOf = (l) => { const n = l.reduce((sum, x) => sum + (x.amountEur || 0), 0); return n ? `€${short(n)} in ` : ""; };
  const of = (c, kind) => (c.milestones || []).filter((x) => x.kind === kind);
  // [label, value] pairs, only for what is known. `about` marks an estimate.
  function facts(c, { now = new Date() } = {}) {
    const stage = M.stageOf(c, now.getFullYear());
    const usd = Number(c.totalRaised);
    const program = c.program && c.program !== accelerator(c.source) ? c.program : "";
    return [
      ["Accelerator", [[accelerator(c.source), program && !program.includes(accelerator(c.source)) ? `(${program})` : ""].filter(Boolean).join(" "), ...(c.alsoIn || []).map(accelerator)].join(", ")],
      Number(c.year) > now.getFullYear() ? ["Batch", String(c.year)] : [M.yearLabel(c.source), c.year ? String(c.year) : ""],
      ["Founded", c.founded && c.founded !== Number(c.year) ? `${c.founded}${Number(c.year) && c.founded > Number(c.year) ? ", after joining" : ""}` : ""],
      /^remote$/i.test(place(c)) ? ["Works", "Remotely"] : ["Based in", place(c)],
      ["Stage", M.investable(c) && stage.ids ? stage.text : ""],
      ["Team", c.teamSize ? `${Number(c.teamSize).toLocaleString("en-US")} ${Number(c.teamSize) === 1 ? "person" : "people"}` : c.teamSizeRange ? `${c.teamSizeRange} people` : ""],
      ["Raised", usd > 0 ? `$${short(usd)}, as reported by ${accelerator(c.source)}` : ""],
      ["EU grant", (c.grants || []).slice(0, 2).map((g) => `€${short(g.amountEur)} from the ${g.program}, ${String(g.date).slice(0, 4)}`).join("; ")],
      ["EU projects", ((l) => (l.length ? `${sumOf(l)}${l.length === 1 ? "one project" : `${l.length} projects`}, the last from ${month(l[0].date)}` : ""))(of(c, "eu"))],
      ["US grants", ((l) => (l.length ? `$${short(l.reduce((n, x) => n + (x.amountUsd || 0), 0))} in ${l.length === 1 ? "one" : l.length} since 2024, the last in ${month(l[0].date)}` : ""))(of(c, "grant"))],
      ["FDA", ((l) => (l.length ? `${l.length === 1 ? "One device" : `${l.length} devices`} cleared since 2024, the last in ${month(l[0].date)}` : ""))(of(c, "fda"))],
      ["Studies", ((l) => (l.length ? `${l.length} registered since 2024, the last in ${month(l[0].date)}` : ""))(of(c, "trial"))],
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

  // ── What to ask ───────────────────────────────────────────────────────────
  // Questions that decide something about a startup in this field, the narrow
  // fields first. Which of them a startup gets depends on its id, so two of one
  // field don't read the same.
  const ASK = [
    ["bio", ["What is the first indication, and when is the first patient dosed?", "Which result would make them stop?", "Who owns the patents: the company or a university?"]],
    ["space", ["What has flown already, and what flies next?", "How much of the revenue comes from agencies, and how much from companies?"]],
    ["semis", ["Is there working silicon, and at which foundry?", "Which design wins are signed, not promised?"]],
    ["insurance", ["Who carries the risk, and how have the claims looked so far?", "What does it know about a risk that an insurer doesn’t?"]],
    ["crypto", ["What would users miss if the token were gone?", "How much of the volume comes from the same few wallets?"]],
    ["security", ["What did it catch at a customer that their last tool missed?", "Which tool gets switched off once this one is in?"]],
    ["defence", ["Is there a contract with a budget behind it, or a pilot?", "Which countries is it allowed to sell to?"]],
    ["health", ["Who pays for it: the hospital, the insurer or the patient?", "Which approval does it need in its first market, and when is that due?", "What does a clinic do differently since it uses this?"]],
    ["agri", ["What does a farmer get back per hectare in the first season?", "How does it get through a year without a harvest to sell to?"]],
    ["climate", ["What does a customer save in the first year, without subsidies?", "Who signed the first large order, and what made them sign?", "Do customers buy it for the savings or because of the rules?"]],
    ["robotics", ["What does one unit cost to build today, and what at a thousand?", "How many hours does one run before a person has to step in?", "Do customers buy it, rent it or pay for the work it does?"], /robot|drone|hardware|sensor|device|wearable|machine\b|manufactur/],
    ["fintech", ["Does it hold its own licence, or work under a partner’s?", "What does it keep of each transaction after fraud and losses?", "What stops a bank from offering the same thing?"]],
    ["mobility", ["What does one vehicle earn after energy, upkeep and insurance?", "Which city or operator has renewed, and at what price?"]],
    ["logistics", ["What share of a customer’s shipments goes through it?", "Who loses margin when this works, and what will they do about it?"]],
    ["marketplace", ["Which side is harder to get, and what does one cost?", "How many buyers and sellers deal directly after the first order?"]],
    ["edtech", ["Who pays: the school, the parent or the learner, and do they renew?", "How many finish what they start?"]],
    ["proptech", ["How long from the first call to a signed building?", "Whose job on the site gets shorter, and who signs for it?"]],
    ["food", ["How many buy it a second time?", "What is left per item after the shop takes its share?"]],
    ["travel", ["What does a booking cost to win, and how many come back?"]],
    ["gaming", ["How many still play after 30 days?", "What does a new player cost, and what do they bring in?"]],
    ["fashion", ["What share comes back as returns?", "How many buy again without a discount?"]],
    ["legal", ["Who is liable when it gets an answer wrong?"]],
    ["hr", ["What do companies stop paying for once it is in?"]],
    ["devtools", ["How many teams run it in production, and how many of them pay?", "What happens when a cloud provider ships the same thing?", "Who inside a customer fights to keep it?"]],
    ["ai", ["What is still worth paying for when the model underneath gets cheaper, or does this by itself?", "Whose data is it trained on, and do the contracts allow that?", "How often is it wrong, and who notices first?", "What does it cost to serve one customer, and is that going down?"]],
    ["industrial", ["How long does a line stand still while it is put in?", "Which factory has ordered a second one?"]],
    ["commerce", ["What is left of an order after ads and returns?", "How many orders come from people who came back on their own?"]],
    ["media", ["How much of the audience comes on its own, without a platform sending it?"]],
    ["marketing", ["Can a customer show the sale it brought in, or only the clicks?"]],
    ["data", ["Which of its data can’t a rival buy or scrape?"]],
    ["saas", ["How long from the first call to a signed contract?", "What did customers use before, and what did it take to switch?", "Do customers pay more in their second year than in their first?"]],
    ["consumer", ["How many still use it after 30 days?", "How many come from a friend instead of an ad?"]],
  ].map(([id, list, only]) => ({ theme: M.THEMES.find((t) => t.id === id), list, only })).filter((x) => x.theme);
  const pickOf = (id, list) => list[[...String(id || "")].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % list.length];

  // Up to four things worth asking this startup: first what its own record
  // raises, then what its field turns on. Nothing that fits, no questions.
  function questions(c, { similar = [], now = new Date() } = {}) {
    if (!M.investable(c)) return [];
    const out = [];
    const months = (d) => Math.floor((now - Date.parse(`${d}T00:00:00Z`)) / (30.44 * DAY));
    const last = (c.rounds || []).find((r) => r.date && r.stage !== "Grant");
    const grant = (c.grants || [])[0];
    const age = now.getFullYear() - Number(c.year);
    if (c.websiteStatus === "down" || c.websiteStatus === "parked") out.push("Its website is gone. Is it still running, and as what?");
    if (last) {
      const n = months(last.date), sum = paid(last) ? `the ${paid(last)}` : "that round";
      if (n >= 9 && n < 48) out.push(`It last raised ${n} months ago. How long does ${sum} still last, and what has to be true before the next round?`);
      else if (n < 9) out.push(`What does ${paid(last) ? `the ${paid(last)} from ${month(last.date)}` : `the round from ${month(last.date)}`} have to prove, and by when?`);
    } else if (grant && grant.amountEur) {
      const money = `€${short(grant.amountEur)}`, year = String(grant.date).slice(0, 4);
      out.push(pickOf(c.id, now.getFullYear() - year >= 4
        ? [`What came out of the ${money} EU grant from ${year}, and who pays for that today?`, `The EU gave it ${money} in ${year}. Is that product on the market now, and what does it earn?`]
        : [`What is the ${money} EU grant from ${year} building, and what is still missing before it can be sold?`, `The EU put ${money} into it in ${year}. Who is waiting to buy the result?`, `What will be done when the ${money} EU grant from ${year} is spent, and what comes after it?`]));
    }
    const rival = similar.map((x) => x.row || x).find((x) => x && x.name);
    if (rival) out.push(`Why would a customer pick it over ${rival.name}?`);
    if (Number(c.openRoles) >= 8) out.push(`It has ${c.openRoles} open roles. Which one holds everything up?`);
    const words = M.fold(`${(c.tags || []).join(", ")}. ${c.description || ""}`);
    const field = ASK.filter((x) => x.theme.word.test(words) && (!x.only || x.only.test(words))).slice(0, 2);
    for (const x of field) out.push(pickOf(c.id, x.list));
    if (age >= 6 && age < 40 && !last && !grant && out.length < 3) out.push(`It joined ${accelerator(c.source)} in ${c.year}. Is it growing today, holding steady or looking for a buyer?`);
    return out.slice(0, 4);
  }

  // The note as Markdown, ready for an email, Notion or a CRM.
  function note(c, { similar = [], investors = [], now = new Date() } = {}) {
    const lines = [`# ${c.name}`];
    if (c.description) lines.push("", c.description.trim());
    lines.push("", ...facts(c, { now }).map(([k, v]) => `${k}: ${v}`));
    if (http(c.website)) lines.push(`${site(c).label}: ${site(c).url}`);
    if (http((c.social || {}).linkedin)) lines.push(`LinkedIn: ${c.social.linkedin}`);
    const s = signals(c, { now });
    if (s.length) lines.push("", "## Signals", ...s.map((x) => `- ${x.text}`));
    const { people, title } = team(c);
    if (people.length) {
      lines.push("", `## ${title}`, ...people.map((f) => `- ${[f.name, [f.role, f.active === false && "former"].filter(Boolean).join(", ")].filter(Boolean).join(", ")}${http(f.linkedin) ? `: ${f.linkedin}` : ""}`));
    }
    if ((c.rounds || []).length) {
      lines.push("", "## Known rounds", ...c.rounds.map((r) => `- ${roundText(r).replace(/^Raised /, "")}${(r.investors || []).length ? `, with ${r.investors.join(", ")}` : ""}`), `Rounds: ${and([...new Set(c.rounds.map((r) => r.by || "Tech.eu Funding Explorer, CC BY 4.0"))])}`);
    }
    const record = (c.milestones || []).slice(0, 8);
    if (record.length) lines.push("", "## On record", ...record.map((x) => `- ${stepText(x)}${x.title ? `: ${x.title}` : ""}`), `From ${and([...new Set(record.map((x) => ({ fda: "openFDA", trial: "ClinicalTrials.gov", grant: "NSF and NIH award data", eu: "CORDIS, © European Union, CC BY 4.0" })[x.kind]))])}`);
    if (similar.length) lines.push("", "## Similar startups", ...similar.map(({ row }) => `- ${row.name} (${[accelerator(row.source), row.country].filter(Boolean).join(", ")})${row.description ? `: ${row.description}` : ""}`));
    if (investors.length) lines.push("", "## Investors with deals like this in Europe", ...investors.map(({ fund }) => `- ${fund.name}, ${fund.rounds} rounds since 2024`));
    const q = questions(c, { similar, now });
    if (q.length) lines.push("", "## What to ask", ...q.map((x) => `- ${x}`));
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
    if (http(c.website)) lines.push(`${site(c).label}: ${site(c).url}`);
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
      const line = `- ${c.name}${c.description ? `: ${cut(c.description, 70)}` : ""}${http(c.website) ? ` ${site(c).url}` : ""}`;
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
  const BEFORE = /^(.{2,}?)\s*\((?:formerly|previously|former|prev|fka|f\.?\s?\/?k\.?\s?\/?a|was|ex)\b[^)]*\)\s*$/i;
  // "Luciq (formerly Instabug)" is shown as Luciq, with the old name beside it.
  function today(c) {
    const m = (c.formerNames || []).length ? BEFORE.exec(c.name) : null;
    return m ? m[1] : c.name;
  }
  function formerNames(c) {
    // "XGenomes Corp." is not what XGenomes was called before.
    const key = (s) => M.fold(s).replace(/[\s,]+(?:inc|corp|corporation|co|ltd|llc|limited|gmbh|company)\.?$/i, "").replace(/[^\p{L}\p{N}]+/gu, "");
    const seen = new Set([key(c.name), key(today(c)), ""]);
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

  return { signals, moving, stepText, today, formerNames, facts, team, questions, note, mail, hello, mailList, mailto, site, siteCheck, backers, roundText, place, accelerator, and, month, short };
});
