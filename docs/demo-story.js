"use strict";
// The words and numbers of the live demo (demo.html): one Monday at a fund, lived
// twice. Every company, person and message here is made up. The minutes are our
// estimates, and the page says so. The chatbot answers the way a good one does:
// well written, honest about what it cannot open, and then the work is yours.

(function (root, story) {
  if (typeof module === "object" && module.exports) module.exports = story;
  else root.DemoStory = story;
})(typeof self !== "undefined" ? self : this, {
  START: 8 * 60 + 30,

  PEOPLE: {
    selin: ["Selin Aksoy", "SA", "#7a5c1e"], deniz: ["Deniz Arman", "DA", "#33658a"], noor: ["Noor Haddad", "NH", "#6a3d6e"], kerem: ["Kerem Uslu", "KU", "#2e6b55"],
    henrik: ["Henrik Aalto", "HA", "#5b6b2e"], mira: ["Mira Koch", "MK", "#9b2c2c"], maya: ["Maya Lind", "ML", "#8a4b2a"], cal: ["Calendar", "31", "#4b4a46"], you: ["You", "ME", "#111318"],
  },

  MAILS: {
    portlane: { from: "selin", t: "08:29", subj: "Portlane: customs declarations for small exporters, €1.2M pre-seed", file: ["Portlane_deck.pdf", "14 pages, 3.8 MB"],
      body: ["Hi,", "I’m Selin, co-founder of Portlane in Izmir. A small exporter spends about two hours on the customs declaration of one shipment, most of it copying numbers from an invoice into a form. We read the invoice and the packing list, pick the product codes and prepare the declaration for the broker to sign.", "14 exporters pay us, €9.2k a month together, up from €3.1k in August. Nobody has cancelled so far. Before this I ran customs operations at a freight forwarder for six years. My co-founder Emre built document reading at a bank.", "We are raising €1.2M pre-seed, €450k is committed. The deck is attached. Would Wednesday or Thursday work for a first call?", "Selin"] },
    hunt: { from: "deniz", t: "08:31", subj: "Founders for Thursday",
      body: ["Morning,", "For Thursday I’d like three or four founders we could meet before anybody else does. AI for one industry, Europe or Turkey, not raised yet, ideally not even announced.", "The last list had companies with a Series A on it. If I can read about them in the news, we are late.", "Deniz"] },
    noor: { from: "noor", t: "08:33", subj: "Re: Next steps after our call", body: ["Hi,", "It has been three weeks since our call, so I wanted to ask where you are. You had asked for the November numbers and a customer reference. I sent the numbers on the 4th.", "We have a term sheet from another fund that runs until next Friday, and I would rather not decide without you.", "Noor, Cellarium"] },
    kerem: { from: "kerem", t: "08:34", subj: "Grid software: what do we know?", body: ["Hey,", "I have a first call tomorrow at 11 with a founder who sells planning software to local grid operators.", "Can you send me half a page? Who is out there, who has raised, where it is still open, and two or three questions that show we did our homework.", "Kerem"] },
    henrik: { from: "henrik", t: "08:35", subj: "Intro: Sølvberg Holding for Fund II", body: ["Hi,", "Thea Sølvberg runs investments at Sølvberg Holding, a family office in Oslo. They put €2–4M into a fund and backed two first-time Nordic managers last year.", "I told her about Fund II and she would like to talk in January. Shall I connect you? A one-page summary would help her.", "Henrik"] },
    deniz: { from: "deniz", t: "08:36", subj: "DD pack on Ferro Robotics, before 12:00", body: ["I’m on with the Ferro founders at noon.", "Please have a pack ready before that: team, ownership, competitors, red flags, and what I should ask. The data room link is in the pipeline.", "Deniz"] },
    mira: { from: "mira", t: "08:37", subj: "Stackmoor: investor update, November", body: ["Hi all,", "MRR closed at €71.4k, up 7.2% on October. Two customers moved to the larger plan, one left because it was acquired. Net burn was €58k, which gives us 19 months. Marta joined as our second account executive.", "Where you can help: introductions to heads of engineering at Nordic fintechs with 50 to 300 people.", "Mira"] },
    maya: { from: "maya", t: "08:38", subj: "Nordgrid Summit: who should we meet?", body: ["Hi,", "I have a pass for the Nordgrid Summit in Oslo, 14 and 15 January. 120 startups are showing and I can meet ten at most.", "Could you go through the list and send me the ones that fit, with one line on each? I would like to ask for meetings today, before the calendars fill up.", "Maya"], list: "Exhibitor list, 120 startups" },
    lunch: { from: "maya", t: "Fri", subj: "Lunch on Tuesday?", body: ["The Thai place at 12:30? I’ll book for four.", "Maya"] },
    meet: { from: "cal", t: "Fri", subj: "Partner meeting, Thursday 10:00", body: ["Partner meeting. Thursday, 10:00 to 11:30.", "Agenda: Quillmark term sheet, new founders, Fund II."] },
  },

  // The deck, as you leaf through it.
  DECKS: { portlane: [
    ["Portlane", "Customs declarations for small exporters", "Izmir · Pre-seed, December 2026"], ["2 hours", "for the declaration of one shipment, mostly copying from an invoice", "Interviews with 31 exporters"],
    ["€3.1k → €9.2k", "a month, August to November. 14 paying customers, none has left", "Monthly recurring revenue"], ["Selin and Emre", "Six years in customs operations. Eight years in document reading", "Team of 4"],
    ["€1.2M", "to cover Turkey and enter Germany. €450k is committed", "18 months"],
  ] },

  // A capable chatbot: a good answer, from what it can reach.
  CHAT: {
    lane1: ["Here is the deck of Portlane, Izmir. Write a first investment note: product, traction, team, market, risks.",
      "**Portlane: first look**\n\n**Product:** Reads invoices and packing lists, suggests product codes and prepares the export declaration.\n**Traction:** 14 paying exporters and €9.2k a month, up from €3.1k in August, according to the deck.\n**Team:** Selin Aksoy, customs operations. Emre, document reading at a bank. Four people.\n**Market:** Established customs suites sell mainly to large exporters.\n**Risks:** Four months of revenue, changing rules, and brokers who may see it as competition.\n\n_This is based on the deck alone. I found little about the company on the web, so I could not check the team or the customers._"],
    lane2: ["Who else sells to small exporters in Turkey? And can you check the founders and the 14 customers?",
      "**Others I found**\n• Two large customs suites, built for big exporters\n• A German tool for small online sellers\n• Local brokers, who do it by hand\n\n**Founders:** Their profiles need a login, so I can’t open them. You can paste the text here.\n\n**Customers:** I can’t confirm the 14 from public pages. Two reference calls would be the usual way.\n\nShall I draft an email that asks for them?"],
    page1: ["people.example/company/loomfield  Give me this company in my pipeline columns: name, what it does, city, round, team, traction, source, note.",
      "I can’t open that page, because it needs a login. From public pages I found this:\n\n**Name:** Loomfield\n**What it does:** Software for textile production\n**City:** Türkiye, city not found\n**Round:** Not found\n**Team:** Not found\n**Traction:** Not found\n\nIf you paste the text of the page, I can fill in the rest."],
    page2: ["Here is the text of the page. Fill the columns again.",
      "**Name:** Loomfield\n**What it does:** Plans the machines and orders of textile mills\n**City:** Denizli\n**Round:** Not mentioned\n**Team:** 11–50, two founders listed\n**Traction:** 23 mills, by their own post\n**Source:** Company page\n**Note:** Early customers in a sector with little software. Open: funding, price per mill, who the founders are.\n\n_Round and founders are not on the page, so I left them open._"],
    hunt1: ["Find founders who build AI for one industry in Europe or Turkey, pre-seed, not raised yet, ideally not announced.",
      "Here are young companies that match the sector and region:\n\n**Kernwerk**, Berlin: planning for machine shops. Seed, €4.1M, May 2026\n**Arvela**, Istanbul: claims software for insurers. Seed, $3M, March 2026\n**Docklight**, Rotterdam: port operations. Series A, €11M, 2025\n**Medira**, Vienna: medical coding. Pre-seed, €1.4M, June 2026\n\n_These have all announced a round. Companies that have announced nothing leave few public traces, so I can’t list them reliably._"],
    hunt2: ["Those have all raised. How do I find the ones who haven’t?",
      "Fair point. There is no public list, but these places give early signs:\n\n• People who left a senior job in the last six months\n• Profiles that say “stealth” or “building something new”\n• New entries in company registers\n• Code projects that grow quickly\n• First posts on Hacker News and similar forums\n\nI can’t watch these for you or link one person across them. I can write the search terms, so you can go through the results."],
    grid: ["Software for local grid operators: who is out there, who has raised, what is still open? Half a page.",
      "**Planning software for grid operators**\n\n**Established:** Large vendors sell planning suites to national and regional operators.\n**Startups:** Most work on forecasting for solar and wind. Fewer work on planning for local operators.\n**What drives it:** More solar, batteries and electric cars, and new reporting rules.\n**Watch:** Operators buy slowly, often through tenders.\n\n_Funding figures I have may be out of date. Please check them before the call._"],
    ferro: ["Due diligence on Ferro Robotics, Munich: team, ownership, competitors, red flags, questions for the founders.",
      "**From public pages**\nRobots that inspect bridges and tunnels. Spun out of a university in 2025, two founders, about nine people. I found four competitors.\n\n**I could not open**\n• The data room and the contracts\n• The company register, for shares and founders\n• The patent register entry\n\n**Questions I would ask**\n• Who owns the patent?\n• Which pilots are paid?\n• What did the last two customers compare you with?\n\n_Treat this as a checklist, not as a finished review._"],
  },

  // What you look up yourself, line after line. The last word is how it ends.
  LOOKS: {
    lane: { q: "Portlane, Selin Aksoy, exporters", head: "Six tabs", go: "Look it up", rows: [["Selin Aksoy", "Freight forwarder, Izmir, 2019 to 2025", "Matches", 1], ["Emre", "No surname in the deck. Three possible profiles", "Unclear", 0], ["Company register", "Registered in May 2026, two shareholders", "Matches", 1], ["Exporter on slide 9", "Mentions Portlane on its own site", "Matches", 1], ["Exporter on slide 9", "Website is down", "Unclear", 0], ["German tool", "Raised €6M in 2024, sells to online shops", "Competitor", 0]], end: "Three things checked, two still open." },
    s1: { q: "“stealth” founder, Europe or Turkey", head: "Profiles 1 to 40", go: "Open the first 40 profiles", rows: [["Founder, Stealth", "Berlin. Ex-payments", "Raised €4M in March", -1], ["Building something new", "Istanbul. Ex-telecom", "Consulting", -1], ["Founder, Stealth", "Lisbon. Ex-marketplace", "Moved to New York", -1], ["Co-founder, Stealth AI", "Paris. PhD", "Joined a lab", -1], ["Exploring", "Warsaw. Ex-bank", "No answer possible", 0], ["Founder in residence", "London", "Works at a fund", -1]], end: "40 profiles opened. One maybe." },
    s2: { q: "“stealth” founder, Europe or Turkey", head: "Profiles 41 to 80", go: "Open the next 40", rows: [["Founder, Stealth", "Munich. Ex-carmaker", "Hardware", -1], ["Building in insurance", "Istanbul. No details", "Maybe", 0], ["Founder, Stealth", "Tallinn", "Seed in 2025", -1], ["Starting something", "Ankara. Ex-defence", "Not AI", -1], ["Founder, Stealth", "Amsterdam", "Closed in June", -1], ["Advisor, Stealth", "Zurich", "Not a founder", -1]], end: "80 profiles opened. Two maybes." },
    s3: { q: "new projects, Hacker News and GitHub", head: "Posts of the last month", go: "Search Hacker News and GitHub", rows: [["A model that reads claims", "214 points, by “etu”", "Who is that?", 0], ["po-agent", "412 stars, anonymous owner", "Who is that?", 0], ["Freight dispatch, open source", "Last change in 2024", "Abandoned", -1], ["Compliance checker", "By a large company", "Not a startup", -1], ["Show: my weekend project", "9 points", "Hobby", -1]], end: "Two good projects. No way to tell who is behind them." },
    ferro: { q: "Ferro Robotics, registers and data room", head: "Data room and registers", go: "Check it yourself", rows: [["Company register", "Two founders, one university", "Matches", 1], ["Founder one", "Six years in robotics research", "Matches", 1], ["Founder two", "Still listed as university staff", "Ask", 0], ["Pilot contracts", "Four PDFs, 61 pages", "Not read", -1], ["Patent register", "Entry in German, owner unclear", "Ask", 0], ["Competitors", "Four websites, no prices", "Thin", 0]], end: "Two open questions. The contracts are still unread." },
  },

  // The company page that somebody sends you.
  PAGE: {
    n: "Loomfield", line: "Production planning for textile mills", meta: ["Software", "Denizli, Türkiye", "2,140 followers", "11–50 employees"], tabs: ["Home", "About", "Posts", "Jobs", "People"],
    about: "Textile mills plan their looms on a whiteboard and a spreadsheet. Loomfield reads the orders, the yarn in stock and the state of every machine, and plans the week. When a machine stops, the plan changes with it.",
    facts: [["Website", "loomfield.example"], ["Industry", "Software"], ["Company size", "11–50"], ["Founded", "2024"], ["Specialities", "Weaving, dyeing, production planning"]],
    posts: [["2 weeks ago", "Mill number 23 is live. 186 looms in Denizli now plan themselves, and the night shift got its first quiet week.", "318 reactions, 41 comments"], ["1 month ago", "We are hiring a second engineer in Denizli who likes machines more than slides.", "96 reactions, 12 comments"]],
    people: [["Burak Sezer", "Co-founder. Ran planning at a mill"], ["Elif Aydın", "Co-founder. Machine data"], ["+12", "Engineering, field team"]],
  },

  // What the Paperfinch scout does with the same question.
  SCOUT: {
    funnel: [41208, 9630, 1184, 96, 4], stages: ["People who changed something this year", "Build for one industry", "Europe or Turkey, no round found", "Several signals point the same way", "Fit your fund and the moment"],
    params: [["Left a senior job", 84], ["Code project growing", 71], ["Launch post and its author", 77], ["Company just registered", 62], ["Domain and email set up", 48], ["First hires", 55], ["No trace of a round", 93], ["Knows the industry from inside", 88], ["Fit with your fund’s rules", 90], ["Path to someone you know", 66]],
    log: [["GitHub", "po-agent: opened 19 days ago, 412 stars, +38 a day"], ["GitHub", "6 of 14 issues come from people who work at factories"], ["Hacker News", "“I taught a model to read insurance claims”, 214 points, by etu"], ["Hacker News", "etu, two years ago: “I run claims automation at an insurer in Istanbul”"],
      ["Profiles", "Head of claims automation, Istanbul: left in October"], ["Matching", "Same person, 3 sources agree"], ["Register", "New company, Istanbul, 11 November, insurance software"], ["Domains", "Freight name bought in November, email set up 12 days ago, page empty"], ["Forums", "The same person asks truckers about dispatch, 9 threads"],
      ["Packages", "Editor extension for compliance: 1,900 installs, no website"], ["Rounds", "No filing, no news, no investor page for 96 people"], ["Your fund", "2 of them are one step away from people you know"], ["Simulation", "1,000 runs for each of 96 founders"], ["Simulation", "4 stay on top in more than 600 runs"]],
  },
  FOUNDERS: [
    { id: "ece", n: "Ece Tunalı", what: "Claims handling for small insurers", city: "Istanbul", c: "#8a4b2a", runs: 712, team: "3", tr: "2 insurers testing", sig: [["Hacker News", "Posted a claims reader as “etu”, 214 points"], ["Hacker News", "Wrote two years ago: “I run claims automation at an insurer in Istanbul”"], ["Profiles", "That job ended in October"], ["Register", "Company registered on 11 November"]], way: "Mira from Stackmoor worked with one of the first hires." },
    { id: "jakub", n: "Jakub Nowak", what: "Buying agent for factories", city: "Warsaw", c: "#33658a", runs: 688, team: "1", tr: "412 stars, +38 a day", sig: [["GitHub", "po-agent opened 19 days ago, 412 stars"], ["GitHub", "6 of 14 issues come from people at factories"], ["GitHub", "Worked on it at night until July, by day since"], ["Profiles", "Head of data at an online shop until July"]], way: "Kerem and Jakub studied at the same faculty." },
    { id: "lea", n: "Lea Hartmann", what: "Dispatch for freight carriers", city: "Berlin", c: "#6a3d6e", runs: 641, team: "2", tr: "9 threads with truckers", sig: [["Domains", "Name bought in November, email set up, page empty"], ["Forums", "Asks truckers how they plan a day, 9 threads"], ["Jobs", "Looks for a founding engineer, freight"], ["Profiles", "Led machine learning at a logistics company"]], way: "No warm way in yet. A first email is drafted." },
    { id: "tomas", n: "Tomás Ferreira", what: "Compliance checks inside the code editor", city: "Lisbon", c: "#2e6b55", runs: 617, team: "2", tr: "1,900 installs", sig: [["Packages", "Editor extension with 1,900 installs, no website"], ["GitHub", "Three banks among the people who report bugs"], ["Profiles", "Left a payments company in August"], ["Register", "Nothing yet. Likely before the company exists"]], way: "Noor from Cellarium follows this work." },
  ],

  NOTES: {
    portlane: { title: "Portlane", trace: ["Read the email and all 14 pages of the deck", "Looked up both founders", "Checked the company register", "Found 9 of the 14 customers", "Compared five competitors", "Held it against your fund’s rules"],
      rows: [
        ["Summary", "Prepares customs declarations for small exporters from their invoices. Early, but the revenue is real and the founder knows the job from inside. [1]"],
        ["Team", "Selin Aksoy ran customs operations at a freight forwarder in Izmir, 2019 to 2025. Emre Kaya built document reading at a bank for eight years. Two more engineers. [2]"],
        ["Traction", "€9.2k a month, from €3.1k in August. Nine of the 14 customers can be found, three name Portlane on their own site. [1][3]"],
        ["Market", "Large customs suites start at about €800 a month. Small exporters pay a broker for each shipment."],
        ["Round", "€1.2M pre-seed, €450k committed. The deck does not say by whom. [1]"],
        ["Risks", "Four months of revenue. Brokers sign the declaration, so Portlane needs them on its side."],
        ["Ask", "How many brokers have signed so far? Who decides, the exporter or the broker? Who committed the €450k?"],
        ["Fit", "Stage, sector and region match your rules. Ticket fits Fund II."],
      ],
      comp: [["Large suites", "Big exporters", "No small plan"], ["German tool", "Online shops", "Not in Turkey"], ["Local brokers", "Everybody", "By hand"]],
      srcs: "1 Deck and email · 2 Public profiles, company register · 3 Customer websites",
      reply: "Hi Selin, thank you, the August to November numbers caught my eye. Could we talk on Wednesday at 10:00 or 14:30? I’d like to understand how brokers work with you." },
    loomfield: { title: "Loomfield", trace: ["Read the company page and its posts", "Found the website, the founders and the register entry", "Searched for rounds and investors", "Filled your columns", "Wrote the note"],
      rows: [
        ["Summary", "Plans the machines and orders of textile mills. 23 mills by their own count, in a sector where most still plan on paper. [1]"],
        ["Team", "Burak Sezer ran planning at a mill in Denizli for nine years. Elif Aydın worked on machine data at an appliance maker. 14 people. [1][2]"],
        ["Traction", "23 mills. Eleven of them can be found by name in posts and references. [1][3]"],
        ["Round", "No round found. A public research grant in 2025. [4]"],
        ["Risks", "Sales need visits to every mill. Outside Turkey untested."],
        ["Ask", "What does a mill pay? How long from first visit to going live?"],
        ["Fit", "Sector and region match. The team is larger than your usual pre-seed."],
      ],
      srcs: "1 Company page · 2 Public profiles · 3 Customer posts · 4 Grant list" },
  },

  // The same six emails, handled at once. `by` is what Paperfinch does with each.
  RUN: {
    noor: { by: "Reads your call notes and the November numbers", out: "Reply drafted", kind: "reply", text: "Hi Noor, thank you for your patience, and for the numbers on the 4th. They answer our main question. One customer reference is still open, could you connect us this week? You will have a clear answer from us by Wednesday, well before your deadline.", rows: [["Why now", "Another term sheet runs out next Friday."], ["From your notes", "You wanted to see churn under 2%. November shows 1.4%."], ["Still open", "One customer reference."]] },
    kerem: { by: "Maps the companies in grid software", out: "Half page ready", kind: "rows", rows: [["In short", "Forecasting is crowded, planning for local operators is not."], ["Raised", "Six startups in forecasting, €74M together since 2023. Two in planning, €5M together."], ["Still open", "About 860 local operators in Germany alone. Most plan in spreadsheets."], ["How they buy", "Tenders above a threshold. Below it, one department head can sign."], ["Ask the founder", "How long from first call to signature? Did anyone buy without a tender? What replaces the spreadsheet on day one?"]] },
    henrik: { by: "Looks into the investor, finds more like it", out: "LP lead added, plus 3 more", kind: "lp", rows: [["Sølvberg Holding", "Oslo", "€2–4M", "Two first-time Nordic managers last year"], ["Brandt Familie", "Hamburg", "€1–3M", "Backed two first funds since 2024"], ["Karaca Yatırım", "Istanbul", "€1–2M", "Invests in software funds, knows Deniz"], ["Lauritz & Co", "Copenhagen", "€2–5M", "Sits on a board with your chair"]], text: "Hi Henrik, yes please, January is perfect. The one-page summary of Fund II for Thea is attached. Thank you for thinking of us." },
    deniz: { by: "Reads the data room and the registers", out: "DD pack, 9 pages", kind: "dd", checks: [["ok", "Shares and founders match the company register"], ["ok", "Both founders’ careers check out, with sources"], ["warn", "Two of the four pilots are unpaid. The contract says so on page 6, the deck does not"], ["warn", "The patent belongs to the university. The licence ends in 2029"], ["warn", "One founder is still employed there until March"], ["ok", "Seven competitors compared, two are closer than the deck admits"]], ask: "Ask at noon: is the patent licence exclusive, and can it be bought before a Series A?" },
    mira: { by: "Reads the numbers out of the text", out: "Numbers logged", kind: "kpi", rows: [["MRR", "€71.4k", "+7.2% on October"], ["Runway", "19 months", "Net burn €58k"], ["Customers", "+2 larger plans", "1 left, acquired"], ["Team", "+1", "Second account executive"]], text: "Two people in your network lead engineering at Nordic fintechs of that size. Both introductions are drafted." },
    maya: { by: "Goes through all 120 startups", out: "5 worth meeting", kind: "rows", rows: [["Nordlum", "Load forecasts for local grid operators. First paid contract in October. Fits Kerem’s call."], ["Halvøy", "Back office for small logistics firms. Eleven customers, two founders from the sector."], ["Isfjord Labs", "Checks supplier contracts against the rules. Pre-seed open now."], ["Brattvik", "Repair guide for offshore crews. One paid pilot."], ["Ravnstad", "Underwater cameras for fish farms. Live on three farms."]], text: "Meeting requests to all five are drafted, around Maya’s two talks." },
  },
  LP_REPLY: "Hi Henrik, yes please, January works well. I’ll send a one-page summary for Thea this week.",
  NOOR_REPLY: "Hi Noor, thanks for the nudge, and for the numbers. We are still discussing it on our side. I’ll come back to you next week.",
  KEREM_REPLY: "Hi Kerem, here is a short overview. I haven’t checked the funding numbers yet, so please be careful with them.",
  DENIZ_REPLY: "Hi Deniz, sorry this is late. Team and register are fine. I couldn’t get through the contracts, and who owns the patent is still open.",

  LPS: [["Aalto Capital", "Helsinki", "€1–2M", "In talks"], ["Meridian Office", "Zurich", "€3–5M", "First call"], ["Tarhan Family Office", "Istanbul", "€1M", "Committed"]],
  KPIS: [["Stackmoor", "October", "€66.6k", "20 months"], ["Bluefen", "November", "€41.0k", "14 months"], ["Corvina Labs", "November", "€23.8k", "17 months"], ["Tidemark", "November", "€118.3k", "22 months"]],

  // The pipeline: a table, as most funds keep it.
  COLS: [["n", "Name"], ["stage", "Stage"], ["what", "What it does"], ["city", "City"], ["round", "Round"], ["team", "Team"], ["tr", "Traction"], ["src", "Source"], ["note", "Note"]],
  GROUPS: [["New this week", ["New"]], ["In progress", ["Screening", "First call", "Diligence", "IC"]], ["Passed", ["Passed"]]],
  BOARD: [
    { id: "quill", n: "Quillmark", stage: "IC", what: "Drafts contracts for in-house lawyers", city: "London", round: "€4M seed", team: "17", tr: "€46k MRR", src: "Portfolio founder", note: "Term sheet on Thursday" }, { id: "ferro", n: "Ferro Robotics", stage: "Diligence", what: "Robots that inspect bridges", city: "Munich", round: "€2M pre-seed", team: "9", tr: "4 pilots", src: "University", note: "Call on Monday, 12:00" },
    { id: "orbit", n: "Orbit Ledger", stage: "First call", what: "Bookkeeping for shipping firms", city: "Amsterdam", round: "€3M seed", team: "12", tr: "€31k MRR", src: "Cold email", note: "Second call in January" }, { id: "cellarium", n: "Cellarium", stage: "Screening", what: "Lab records for biotech", city: "Paris", round: "€2.5M seed", team: "8", tr: "€22k MRR", src: "Demo day", note: "Waits for our answer" },
    { id: "tessel", n: "Tessel", stage: "Screening", what: "X-ray triage for small hospitals", city: "Lyon", round: "€2.5M seed", team: "11", tr: "6 hospitals", src: "Event", note: "Needs a clinical view" }, { id: "arvela", n: "Arvela", stage: "Passed", what: "Claims software for insurers", city: "Istanbul", round: "$3M seed", team: "15", tr: "4 insurers", src: "News", note: "Round closed in March" }, { id: "kernwerk", n: "Kernwerk", stage: "Passed", what: "Planning for machine shops", city: "Berlin", round: "€4.1M seed", team: "13", tr: "19 shops", src: "News", note: "Too late, closed in May" },
  ],
  PORTLANE: { id: "portlane", n: "Portlane", stage: "New", what: "Customs declarations for small exporters", city: "Izmir", round: "€1.2M pre-seed", team: "4", tr: "€9.2k MRR, 14 customers", src: "Email", note: "Note, 5 competitors, 3 questions" },
  LOOMFIELD: { id: "loomfield", n: "Loomfield", stage: "New", what: "Plans machines and orders of textile mills", city: "Denizli", round: "No round found", team: "14", tr: "23 mills", src: "Company page", note: "Note, founders, grant, 2 questions" },
  HAND: {
    portlane: { id: "portlane", n: "Portlane", stage: "New", what: "Customs declarations, exporters", city: "Izmir", round: "€1.2M", team: "4", tr: "14 customers, says deck", src: "Email", note: "Competitors? Who is Emre?" },
    loomfield: { id: "loomfield", n: "Loomfield", stage: "New", what: "Planning for textile mills", city: "Denizli", round: "?", team: "11–50", tr: "23 mills, own post", src: "Company page", note: "Check funding and founders" },
    maybe: { id: "maybe", n: "“Building in insurance”", stage: "New", what: "Insurance, no details", city: "Istanbul", round: "?", team: "?", tr: "?", src: "Profile search", note: "Send a message?" },
  },

  // The partner's phone.
  WA: {
    group: { name: "Deal flow 🔥", sub: "Deniz, Kerem, Maya, Can, You, +3", msgs: [["Kerem", "anyone looked at mintloop? refunds for marketplaces, two ex-payments people, berlin i think"], ["Maya", "yes, heard good things from a customer. raising 1.5 i believe"], ["Can", "my cousin is raising for a coffee van, just saying 😄"], ["Kerem", "ticket size?"], ["Can", "two espressos"]] },
    deniz: { name: "Deniz Arman", sub: "online", msgs: [["", "Founder dinner last night, a few of these were really good"], ["", { photo: "napkin" }], ["", { photo: "slide" }], ["", { photo: "card" }], ["", { voice: "0:47" }], ["", "Can you clean these up and put them in the pipeline? Before lunch if possible 🙏"]] },
  },
  READ: {
    napkin: { q: "What does the napkin say?", names: ["Voltface", "Voltrace", "Valtrace"], right: 1, item: { id: "voltrace", n: "Voltrace", stage: "New", what: "Battery passports", city: "Milan", round: "€1.5M", team: "?", tr: "?", src: "Deniz, dinner", note: "Who is Paolo?" } },
    slide: { q: "And the slide?", names: ["Karsa", "Kansa", "Karsu"], right: 0, item: { id: "karsa", n: "Karsa", stage: "New", what: "Operating rooms", city: "Istanbul", round: "$1.8M", team: "?", tr: "9 hospitals?", src: "Deniz, dinner", note: "Ask Deniz for the deck" } },
  },
  DECK: [
    { id: "voltrace", n: "Voltrace", what: "Battery passports for suppliers of carmakers", city: "Milan", round: "€1.5M pre-seed", team: "5", tr: "2 paid pilots", src: "Deniz, dinner", note: "Founder Paolo, call before Friday", from: "Photo from Deniz: a napkin", photo: "napkin", add: "Read the handwriting and found the company in the Italian register. Paolo is the founder, and the call is due before Friday.", yes: true },
    { id: "karsa", n: "Karsa", what: "Plans the operating rooms of hospitals", city: "Istanbul", round: "$1.8M seed", team: "12", tr: "9 hospitals", src: "Deniz, dinner", note: "Two hospitals confirm it", from: "Photo from Deniz: a slide", photo: "slide", add: "The slide says nine hospitals. Two of them confirm it on their own websites.", yes: true },
    { id: "ferro", n: "Ferro Robotics", what: "Robots that inspect bridges", city: "Munich", round: "€2M pre-seed", from: "Photo from Deniz: a business card", photo: "card", add: "Already in your pipeline, in Diligence. Add Deniz’s photo to that line instead?", yes: true, dup: true },
    { id: "halden", n: "Halden Grid", what: "Planning software for local grid operators", city: "Bergen", round: "€2M pre-seed", team: "6", tr: "3 operators", src: "Deniz, voice message", note: "Compare with Kerem’s call", from: "Voice message from Deniz, 0:47", quote: "“…Halden something, from Bergen, for the grid, raising two…”", add: "Same field as Kerem’s call tomorrow. I linked the half page to it.", yes: true },
    { id: "mintloop", n: "Mintloop", what: "Refunds for online marketplaces", city: "Berlin", round: "€1.5M pre-seed", team: "4", tr: "5 marketplaces", src: "Kerem, group chat", note: "Maya knows a customer", from: "Kerem in Deal flow 🔥", quote: "“anyone looked at mintloop? refunds for marketplaces…”", add: "Both founders come from a payments company. Maya knows a customer.", yes: true },
    { id: "van", n: "A coffee van", what: "Can’s cousin", city: "City unknown", round: "Two espressos", from: "Can in Deal flow 🔥", quote: "“my cousin is raising for a coffee van, just saying 😄”", add: "Probably a joke, and outside your fund’s rules. I would leave it out.", yes: false },
  ],

  CHAPTERS: [
    { id: "pitch", name: "The pitch", hand: "A founder writes. By hand.", pf: "Same email. With Paperfinch.", got: "One line in the pipeline, with two questions still open", pfgot: "Checked, noted, answered and in the pipeline" },
    { id: "page", name: "The company page", hand: "A colleague sends you a link.", pf: "Same page. With the Chrome extension.", got: "Nine columns typed, round and founders still unknown", pfgot: "Nine columns and a note, without leaving the page" },
    { id: "hunt", name: "The hunt", hand: "Find founders nobody knows yet.", pf: "Same question. Asked to the scout.", got: "One maybe, from 80 profiles", pfgot: "Four founders who have not raised or announced", how: "41,208 people read, ten signals weighed together, 1,000 simulations for each of the last 96." },
    { id: "inbox", name: "The inbox", hand: "Six emails, all of them due today.", pf: "Same six emails. One click.", got: "Six answers, and a due diligence that came after the call", pfgot: "Six answers, four LP leads and a DD pack before the call" },
    { id: "phone", name: "The phone", hand: "Your partner sent photos.", pf: "Same photos. Yes or no.", got: "Two startups typed in from photos, the rest still in the chat", pfgot: "Four startups added, one double caught" },
  ],
});
