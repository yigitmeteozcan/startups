"use strict";
// The analyst note on a company in a technopark, by fixed rules from what is known:
// what it sells, what speaks for a look, what rounds in its field look like in its
// country, and the question that decides in its line of work. Nothing is guessed:
// a fact the data does not have becomes a question or is left out.

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ParkNote = factory();
})(typeof self !== "undefined" ? self : this, () => {
  // Line of work → what to ask (→ only in this sector). First match wins, so the narrow ones come first.
  const TOPICS = [
    [/\bflights?\b|bus tickets|car rental/i, "What does it keep of a booking, and how many bookings come without a paid ad?"],
    [/lottery|betting|games of chance/i, "Who holds the licence, and what happens to it when the state tenders again?"],
    [/property|real.estate|homes and cars/i, "Who pays, the agent, the owner or the bank, and how many paid again this year?"],
    [/e-invoic|e-ledger|e-archive|e-document|registered e-mail/i, "TR:The rules of the Turkish tax office made this market. What sells once everybody has it, and does any of it work abroad?"],
    [/\be-?sign|\bsignatures?\b|\bsigning\b|signed online/i, "Is it a licensed provider itself, or does it resell somebody else’s certificates?"],
    [/crowdfunding/i, "How much was raised on it in the last 12 months, and how many of those investors came back?"],
    [/insur(?:ance|er|tech)/i, "How many insurers and agents are connected, and who pays: the agent, or the insurer per policy?"],
    [/core banking|banking software|software for banks/i, "How many banks run on it in production, and how long did the last one take to go live?"],
    [/crypto|bitcoin|blockchain|nft|web3/i, "Which licence does it hold under the current rules, and what does it earn when trading is slow?"],
    [/wallet|(?<!progress )payment|POS\b|e-money|collections?\b/, "What share of each payment stays with it after the bank and the card scheme?"],
    [/debt|receivable/i, "What does it collect that the customer’s own team does not?"],
    [/satellite|\bspace\b|thruster|orbit/i, "What has flown so far, and who pays for the next flight?"],
    [/drone|UAV|unmanned|airborne/i, "Who has bought it for daily use rather than for a trial, and which export permits does it need?"],
    [/electronic warfare|military|defen[cs]e|tactical|radar|sonar|weapon|missile/i, "How much of the revenue is projects for one or two big contractors, and what can be exported without a permit?"],
    [/cyber|firewall|malware|penetration|threat|data diode|identity and access|privileged/i, "Which foreign product does it replace, and does it win on price, on local rules or on the product?"],
    [/hydrogen|electrolys/i, "What is the cost per kilo today, measured by whom, and who has signed for the first plant?"],
    [/batter|energy storage|cathode/i, "How many cycles were tested outside its own lab, and who makes the cells at scale?"],
    [/charging|electric vehicle|EV\b|scooter/, "What does one location earn a month, and after how long does it pay back?"],
    [/carbon (?:foot|account|and|emission|management)|carbon-|CBAM|\bESG\b|sustainability|scope 1/i, "What will customers still pay for when the EU rules are postponed or simplified again?"],
    [/solar|wind (?:farm|energy|power)|wind turbine/i, "Is it paid per project or every year, and what happens to demand when support tariffs change?"],
    [/energy (?:trading|market|management|monitoring)|electricity price|power trading|smart grid|power quality/i, "What saving did a customer measure in the first year, and who checked it?"],
    [/\bwater\b(?!-)|\bwaste|recycl/i, "Who signs the contract, a city or a plant, and how long from the first meeting to the first payment?"],
    [/match-3|casual|puzzle game|mobile gam/i, "What do players bring in over 30 days against what it costs to get one, for the best game?"],
    [/^(?!.*(?:gaming (?:laptop|gear|pc)|News,)).*(?:\bgames?\b|gaming)/i, "How many copies or wishlists does the best game have, and does the studio own it or a publisher?"],
    [/\bdental(?! care)|aligner|orthodon/i, "How many clinics order every month, and how many of last year’s still do?", "Health & Biotech"],
    [/radiolog|patholog|medical imag|PACS|ultrasound/i, "Which approval does it hold (CE, FDA), and how many hospitals use it on real patients every day?"],
    [/\bdrug|cancer|cell therapy|genom|genetic|peptide|bioinformatic|biotech|biosuperior|antibod/i, "What is the strongest result so far, who repeated it, and who owns the patent, the founders or the university?"],
    [/psycholog|therap(?:y|ist)|mental health|wellbeing/i, "Who pays, the person or the employer, and how many come back after the first month?"],
    [/hospital|clinic|patient|telemedicine|health ?care|physician/i, "Is the buyer the ministry, a hospital group or single clinics, and how long does one sale take?"],
    [/medical device|implant|orthop|prosthe|diagnos/i, "Which approval does it hold, and which countries has it sold to?"],
    [/veterinar|\bcows?\b|cattle|dairy|livestock|\bfarm(?!a)|\bcrops?\b|agricultur|beekeep|\bseeds?\b/i, "Does the farmer pay every season, or is it a subsidy that buys the first one?"],
    [/warehouse|WMS|freight|logistics|cargo|courier|parcels? (?:and|lockers)|shuttle|fleet|vehicle tracking|route optimi/i, "What does a customer pay per vehicle or order, and how many left in the last year?"],
    [/marketplace|second-hand|refurbished|online shop|compare prices|price comparison/i, "What share of buyers come back within a year without an ad?"],
    [/marketplaces? .*(?:stock|orders)|one panel|e-commerce (?:platform|software|infrastructure|sites)|ready-made online shops|Shopify/i, "TR:Trendyol and Hepsiburada can close or copy an integration. What keeps the seller here?"],
    [/restaurant|caf[eé]|hotel|booking|appointment|salon/i, "How many places pay every month, and how many of last year’s closed or left?"],
    [/ERP\b|accounting|bookkeeping|payroll|warehouse automation/, "TR:How many customers chose it in the last 12 months over Logo, Mikro or SAP, and why?"],
    [/human resources|\bHR\b|recruit|hiring|employee|talent/i, "Is it bought once by the HR team or used by everybody every week?"],
    [/voice AI|speech|text to speech|transcri|call.?cent/i, "TR:The large models speak Turkish well by now. What does it do that they do not?"],
    [/AI agent|agentic|generative|language model|LLM|AI platform|enterprise AI/i, "What is its own here, and what is an American model under another name? How does the margin look after model costs?"],
    [/computer vision|image processing|video analytics|cameras?\b|image analysis/i, "How long does a new customer take to set up, and does it need its engineers each time?"],
    [/\brobot/i, "How many robots work at paying customers today, and how many hours a day without help?"],
    [/[Pp]redictive maintenance|vibration|condition monitoring|\bOEE\b|\bMES\b|[Dd]igital twin|[Ss]hop.?floor|factory|factories/, "How many factories pay every month, and did any roll it out to a second plant?"],
    [/3D print|additive/i, "What part of the revenue is machines and what part is material or orders that repeat?"],
    [/simulation|CAD\b|finite element|structural design|engineering software/i, "How many licences are renewed each year, and how many are outside Turkey?"],
    [/geographic information|\bGIS\b|\bmaps?\b|geospatial/i, "How much depends on public tenders, and what does a city pay in the second year?"],
    [/smart city|municipal|public bodies|traffic|parking/i, "How many cities pay after the pilot ended, and how late do they pay?"],
    [/\bIoT\b|\bsensors?\b|embedded|telemetry/i, "Does the device bring a monthly fee, or is it sold once?"],
    [/\b[Ll]aser|[Oo]ptic(?!s Tech)|photonic|[Ii]nfrared|[Ss]emiconductor|\bRF\b|[Mm]icrowave|[Aa]ntenna|\b[Cc]hips?\b|[Qq]uantum/, "Who are the first three customers outside research institutes, and what do they order again?"],
    [/telecom|\b5G\b|\bWi-?Fi\b|broadband|mobile operator|bulk SMS/i, "How many operators are customers, and what part of the revenue is the largest one?"],
    [/school|teacher|student|\bexams?\b|e-learning|language learning|learning (?:platform|management|path)|learn(?:s|ers)?\b|education|training|\bcourses?\b|children|tutor/i, "Who pays, the parent, the school or the state, and how many renew for a second year?", "Education"],
    [/mobile apps?|\bapps?\b.*(?:users|downloads)|photo|iPhone/i, "How many users still pay after three months, and what does a new one cost on the App Store?"],
    [/advert|marketing|\bads?\b|influencer|social.media|for brands|brands\b/i, "Does it earn from the ad budget or from a subscription, and what happens when a brand cuts its budget?"],
    [/legal|law\b|contracts?\b|compliance|audit/i, "Which mistake or fine does it prevent, and has a customer put a number on it?"],
    [/automation|control systems?|\bPLC|SCADA|machines|machinery|equipment|\bvalves?\b|hydraulic/i, "How much is sold to customers it did not know before, and what part goes abroad?"],
    [/\bmaterials?\b|coating|\bresins?\b|polymer|composite|\bnano|chemical|\bmagnets?\b/i, "Which customer has qualified the material for series production, and at what volume?"],
    [/software|platform|cloud|data|web/i, "Of last year’s revenue, how much renews by itself and how much was project work?"],
  ];
  const FALLBACK = { product: "What part of the revenue comes from its own product, and what part from projects?", services: "Has any of its work turned into a product that sells again without new hours?" };
  // Its own product, but no line of work above: what decides in the sector.
  const BY_SECTOR = {
    Retail: "What share of buyers come back within a year without an ad?",
    "Health & Biotech": "Which approval or study does the product rest on, and who paid for it?",
    "Machines & Engineering": "How much is sold to customers it did not know before, and what part goes abroad?",
    "Telecom & Hardware": "Is it sold once, or does each device bring a monthly fee?",
    "Food & Agriculture": "Who orders it again without a visit, and what is left after transport and waste?",
    "Energy & Climate": "What saving did a customer measure in the first year, and who checked it?",
    "Games & Media": "What brings the audience back, and does the studio own what it makes?",
    "Materials & Chemistry": "Which customer has qualified the material for series production, and at what volume?",
    "Construction & Real Estate": "Does the builder pay per project or every month, and who on site uses it daily?",
    "Transport & Logistics": "What does a customer pay per vehicle or order, and how many left in the last year?",
  };
  const month = (d) => { const m = /^(\d{4})-(\d{2})/.exec(d || ""); return m ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m[2] - 1]} ${m[1]}` : ""; };
  const money = (n) => (n >= 999.5e3 ? `€${Number((n / 1e6).toPrecision(n >= 1e7 ? 3 : 2))}M` : `€${Math.max(1, Math.round(n / 1e3))}K`);
  const and = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
  const WHAT = { product: "Sells its own product.", services: "Sells services, projects or other firms’ products.", large: "Belongs to a large company or the state, so there is nothing to invest in here.", investor: "An investor or a programme itself." };

  // Everything that has to be there before the page shows a company by default.
  const full = (c) => Boolean(c.website && c.description && c.sector && !c.kind && !c.leftAt && !["parked", "down"].includes(c.websiteStatus));

  // "TR:" stands before a question that only makes sense in Turkey.
  function ask(c, turkey = true) {
    if (c.business === "large" || c.business === "investor") return [];
    const hit = c.business !== "services" && TOPICS.find(([re, q, only]) => (!only || only === c.sector) && (turkey || !q.startsWith("TR:")) && re.test(c.description || ""));
    const out = [hit ? hit[1].replace(/^TR:/, "") : (c.business === "product" && BY_SECTOR[c.sector]) || FALLBACK[c.business] || FALLBACK.product];
    if (!c.founded && c.business !== "services") out.push("When was it founded, and who owns it?");
    return out;
  }

  // market: { sector: { rounds, mid, latest: [{ company, eur, date, url }] } } of the park's country.
  function note(c, { parks = [], market = {}, accelerator = "", turkey = true } = {}) {
    const why = [], m = market[c.sector];
    if (c.raised) why.push(`${c.raised.amountEur ? `Raised ${money(c.raised.amountEur)}` : "Raised a round"}${c.raised.stage ? ` (${c.raised.stage})` : ""} in ${month(c.raised.date)}`);
    if (c.eu) why.push(`${c.eu.projects} EU research ${c.eu.projects === 1 ? "project" : "projects"}${c.eu.amountEur ? ` with ${money(c.eu.amountEur)} of EU money` : ""}${c.eu.leads ? `, ${c.eu.leads === c.eu.projects ? "as the leader" : `leading ${c.eu.leads}`}` : ""}, the last one from ${month(c.eu.latest.date)}`);
    if (c.patents) why.push(`${c.patents.applications} European ${c.patents.applications === 1 ? "patent application" : "patent applications"}${c.patents.granted ? `, ${c.patents.granted} granted` : ""}, the last one from ${month(c.patents.latest.date)}`);
    if (accelerator) why.push(`Picked by ${accelerator}`);
    if (c.founded) why.push(`Founded in ${c.founded}${{ website: ", as its website says", association: ", as its trade association says", park: ", as its technopark says", page: ", according to a page about it" }[c.foundedFrom] || ""}`);
    if (c.incubator) why.push("In the park’s incubator");
    if (c.team) why.push(`${c.team} ${c.team === 1 ? "person" : "people"}`);
    if (parks.length > 1) why.push(`Offices in ${parks.length} parks: ${and(parks)}`);
    const latest = ((m && m.latest) || []).filter((r) => r.company.toLowerCase() !== c.name.toLowerCase()).slice(0, 3);
    const field = m && latest.length ? { text: `${m.rounds} rounds in ${c.sector} in Turkey in two years${m.mid ? `, the middle one ${money(m.mid)}` : ""}.`, latest } : null;
    const q = ask(c, turkey);
    const text = [`${c.name}: ${c.description}`, WHAT[c.business] || "", why.length ? `Known: ${why.join("; ")}.` : "", field && c.business === "product" ? `Market: ${field.text} Last ones: ${latest.map((r) => `${r.company}${r.eur ? ` ${money(r.eur)}` : ""} (${month(r.date)})`).join(", ")}.` : "", q.length ? `Ask: ${q.join(" ")}` : "", c.website].filter(Boolean).join("\n");
    return { what: WHAT[c.business] || "", why, field: c.business === "product" ? field : null, ask: q, text };
  }

  return { note, ask, full, TOPICS, BY_SECTOR, WHAT, money, month };
});
