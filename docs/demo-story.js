"use strict";
// The words and numbers of the live demo (demo.html): one Monday at a fund, lived
// twice. Every company, person and message here is made up. The minutes are our
// estimates, and the page says so.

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
    portlane: { from: "selin", t: "08:29", subj: "Pre-seed: customs forms for small exporters", file: ["Portlane_deck.pdf", "14 pages"],
      body: ["Hi,", "I’m Selin, co-founder of {Portlane} in Izmir.", "Small exporters still fill in customs forms by hand, about two hours for each shipment. We read the invoice and the packing list and file the declaration for them. 14 exporters pay us today.", "We’re raising €1.2M pre-seed. Deck attached. Could we talk this week?", "Selin"] },
    hunt: { from: "deniz", t: "08:31", subj: "Founders for Thursday",
      body: ["Morning,", "Can you find me a few founders who have told nobody yet? AI for one industry, Europe or Turkey, pre-seed.", "Not the ones everybody is already chasing. I want them before the partner meeting on Thursday.", "Deniz"] },
    noor: { from: "noor", t: "08:33", subj: "Re: Re: Re: Any news?", body: ["Hi again,", "Just checking in on our call three weeks ago. Is there anything you still need from us?", "Noor, Cellarium"] },
    kerem: { from: "kerem", t: "08:34", subj: "What do we think about grid software?", body: ["Hey,", "A founder in that space wants a call with me tomorrow. What do we know? Who is out there? Half a page is enough.", "Kerem"] },
    henrik: { from: "henrik", t: "08:35", subj: "Intro: Sølvberg Holding for Fund II", body: ["Hi,", "Thea Sølvberg runs investments at Sølvberg Holding in Oslo. They put €2–4M into a fund, and backed two new Nordic funds last year.", "I told her about Fund II and she would be glad to talk. Shall I connect you?", "Henrik"] },
    deniz: { from: "deniz", t: "08:36", subj: "DD pack on Ferro Robotics, before 12:00", body: ["I’m on with the Ferro founders at noon.", "I need a pack before that: team, competitors, red flags, what to ask.", "Deniz"] },
    mira: { from: "mira", t: "08:37", subj: "Stackmoor: November update", body: ["Hi all,", "MRR €71k, up 7%. Two upgrades, one customer lost. 19 months of runway. We hired a second salesperson.", "Ask: intros to heads of engineering at Nordic fintechs.", "Mira"] },
    maya: { from: "maya", t: "08:38", subj: "Nordgrid Summit: who should we meet?", body: ["120 startups are showing in Oslo next month and I can see ten at most.", "Can you go through the list and tell me which ones?", "Maya"], list: "Exhibitor list, 120 startups" },
    lunch: { from: "maya", t: "Fri", subj: "Lunch on Tuesday?", body: ["The Thai place at 12:30?", "Maya"] },
    meet: { from: "cal", t: "Fri", subj: "Partner meeting, Thursday 10:00", body: ["Partner meeting. Thursday, 10:00 to 11:30. Big room."] },
  },

  // What a general chatbot says to a tired associate.
  CHAT: {
    lane1: ["what does Portlane do?", "Great question! 🚢 A **port lane** is a marked route that ships follow into a harbour.\n\n**Key benefits of port lanes**\n• Safety\n• Efficiency\n• Fewer collisions\n\nWould you like me to draw a harbour?"],
    lane2: ["no, Portlane the STARTUP. izmir, AI for customs forms, 14 paying exporters, raising €1.2M pre-seed. write an investment note with competitors and risks",
      "You’re absolutely right! Here is your investment note:\n\n**Portlane** is an innovative, AI-powered platform poised to revolutionise global trade. 🚀\n✅ Huge market\n✅ Passionate team\n⚠️ Risks: competition, execution, regulation\n\n_I could not check any of this. I only used what you wrote._"],
    hunt1: ["find me stealth founders. AI for one industry, europe or turkey, pre-seed", "Here are 5 hidden gems you may not have heard of:\n\n**1.** OpenAI\n**2.** Stripe\n**3.** Databricks\n**4.** Canva\n**5.** Revolut\n\nAll five have visionary founders. Shall I write them a cold email?"],
    hunt2: ["STEALTH. as in: nobody knows them yet", "You’re absolutely right, and I apologise! These founders are in stealth:\n\n**1.** Stealth Startup\n**2.** Stealth Startup\n**3.** Stealth AI (formerly Stealth Startup)\n\nI can’t tell you more, because they are in stealth."],
    grid: ["grid software startups, who are the players? half a page", "**Grid software** is software for grids. Key players include large companies, small companies and startups.\n\nIt is a fast-growing market with many opportunities and some challenges."],
    ferro: ["due diligence on Ferro Robotics, munich. team, competitors, red flags", "**Ferro** is the Italian word for iron. Combined with **Robotics**, the name suggests strength.\n\n🚩 Red flags: none that I know of. I don’t know anything about them."],
  },

  // One profile after the other, by hand.
  PROFILES: [["“Building something new 🤫”", "It is a podcast.", "42 min"], ["Founder, Stealth Startup", "Stealth since 2019.", "35 min"], ["ex-Head of AI, now “exploring”", "Raised €9M in March.", "38 min"], ["Founder in Residence", "Is a recruiter.", "25 min"]],

  FOUNDERS: [
    { id: "ece", n: "Ece Tunalı", what: "Claims handling for small insurers", city: "Istanbul", c: "#8a4b2a", sig: [["Oct", "Left as head of claims automation at an insurer"], ["Nov", "Registered a company"], ["Dec", "Two former colleagues joined"]], way: "Your portfolio founder Mira worked with one of them." },
    { id: "jakub", n: "Jakub Nowak", what: "Buying agent for factories", city: "Warsaw", c: "#33658a", sig: [["Jul", "Left as head of data at an online shop"], ["Nov", "Bought a domain, page still empty"], ["Dec", "Looking for a first engineer"]], way: "Kerem and Jakub were at the same university." },
    { id: "lea", n: "Lea Hartmann", what: "Dispatch for freight carriers", city: "Berlin", c: "#6a3d6e", sig: [["Sep", "Left as head of ML at a logistics company"], ["Nov", "Registered a company"], ["Dec", "Asks truckers for calls in a forum"]], way: "No warm way in yet. A first email is drafted." },
    { id: "tomas", n: "Tomás Ferreira", what: "Compliance checks inside the code editor", city: "Lisbon", c: "#2e6b55", sig: [["Aug", "Left a payments company"], ["Nov", "Put up a waiting list"], ["Dec", "400 names on it"]], way: "Noor from Cellarium follows this work closely." },
  ],
  SCAN: ["Who left a senior job this year", "New company registrations", "First hires and empty websites", "Fresh code and waiting lists", "Who your fund already knows", "Your fund’s own rules"],

  NOTE: {
    trace: ["Read the email and all 14 pages of the deck", "Looked up both founders", "Checked the company register", "Compared five competitors", "Held it against your fund’s rules"],
    rows: [
      ["What", "Reads invoices and packing lists, then files the customs declaration for small exporters."],
      ["Team", "Selin ran customs operations at a freight forwarder for six years. The co-founder built document reading at a bank."],
      ["Traction", "14 paying exporters. Three of them name Portlane on their own websites."],
      ["Competitors", "Five found. Two sell only to large exporters, and none files in Turkey."],
      ["Ask about", "The deck says €9k a month, the email gives no number."],
      ["Fit", "Stage, sector and region match your rules."],
    ],
    reply: "Hi Selin, thanks for writing. I’d like to hear more. Does Wednesday 10:00 or 14:30 work?",
  },

  // The same six emails, handled at once. `by` is what Paperfinch does with each.
  RUN: {
    noor: { by: "Checks the notes of your last call", out: "Reply drafted", kind: "reply", text: "Hi Noor, thanks for your patience. We still need the November numbers and one customer call. If you send both this week, you have our answer by next Tuesday." },
    kerem: { by: "Maps the companies in grid software", out: "Half page ready", kind: "rows", rows: [["The question", "Who helps grid operators plan for solar, batteries and electric cars?"], ["Crowded", "Forecasting. Six funded startups, three of them in Germany."], ["Open", "Software for small operators, who still plan in spreadsheets."], ["Ask the founder", "How long does one operator take to sign? The others say 9 to 14 months."]] },
    henrik: { by: "Looks into the investor, finds more like it", out: "LP lead added, plus 3 more", kind: "lp", rows: [["Sølvberg Holding", "Oslo", "€2–4M", "Henrik offers the intro"], ["Brandt Familie", "Hamburg", "€1–3M", "Backed two first funds"], ["Karaca Yatırım", "Istanbul", "€1–2M", "Invests in software funds"], ["Lauritz & Co", "Copenhagen", "€2–5M", "Knows your fund’s chair"]], text: "Hi Henrik, yes please! Fund II fits what Thea described. I’ll send a one-page summary before we speak." },
    deniz: { by: "Runs due diligence on Ferro Robotics", out: "DD pack, 9 pages", kind: "dd", checks: [["ok", "Company, shares and founders match the register"], ["ok", "Both founders did what their CVs say"], ["warn", "Two of the four pilots are unpaid. The deck does not say so"], ["warn", "One founder is still employed by the university"], ["ok", "Six competitors compared, two of them closer than the deck admits"]], ask: "Ask at noon: who owns the patent, the company or the university?" },
    mira: { by: "Reads the numbers out of the text", out: "KPIs logged", kind: "kpi", rows: [["MRR", "€71k", "+7%"], ["Customers", "+2 upgrades", "−1 lost"], ["Runway", "19 months", ""], ["Team", "+1 sales", ""]], text: "Two people in your network lead engineering at Nordic fintechs. Both intros are drafted." },
    maya: { by: "Goes through all 120 startups", out: "5 worth meeting", kind: "rows", rows: [["Nordlum", "Load forecasts for grid operators. First contract signed."], ["Halvøy", "Back office for small logistics firms. Eleven customers."], ["Isfjord Labs", "Checks supplier contracts against the rules."], ["Brattvik", "Repair guide for offshore crews. Paid pilot."], ["Ravnstad", "Underwater cameras for fish farms. Live on three."]], text: "Meeting requests to all five are drafted." },
  },
  LP_REPLY: "Hi Henrik, yes please, that would be great. I’ll send her a one-pager.",
  NOOR_REPLY: "Hi Noor, so sorry for the delay!! We are still discussing internally. I’ll come back to you soon, promise.",
  KEREM_REPLY: "Hi Kerem, pasting what I found. It’s not much. I’ll look again tonight.",
  DENIZ_REPLY: "Hi Deniz, so sorry, I know the call is over. This is all I found. No time for the competitors.",

  LPS: [["Aalto Capital", "Helsinki", "€1–2M", "In talks"], ["Meridian Office", "Zurich", "€3–5M", "First call"]],
  KPIS: [["Stackmoor", "October", "€66k", "20 months"], ["Bluefen", "November", "€41k", "14 months"], ["Corvina Labs", "November", "€23k", "17 months"]],

  STAGES: ["New", "Screening", "First call", "Diligence", "IC"],
  BOARD: [
    { id: "ferro", n: "Ferro Robotics", what: "Inspection robots", city: "Munich", round: "€2M", col: 3 }, { id: "cellarium", n: "Cellarium", what: "Lab records for biotech", city: "Paris", round: "€2.5M", col: 1 },
    { id: "quill", n: "Quillmark", what: "Legal drafting", city: "London", round: "€4M", col: 4 }, { id: "orbit", n: "Orbit Ledger", what: "Books for shipping firms", city: "Amsterdam", round: "€3M", col: 2 }, { id: "tessel", n: "Tessel", what: "X-ray triage", city: "Lyon", round: "€2.5M", col: 1 },
  ],
  PORTLANE: { id: "portlane", n: "Portlane", what: "Customs forms for small exporters", city: "Izmir", round: "€1.2M", col: 0 },

  // The partner's phone.
  WA: {
    group: { name: "Deal flow 🔥", sub: "Deniz, Kerem, Maya, You, +4", msgs: [["Kerem", "anyone looked at mintloop?? refunds for marketplaces, ex-payments people, berlin i think"], ["Maya", "heard good things. raising 1.5?"], ["Can", "my cousin has a coffee van and is raising 😂"], ["Kerem", "in"]] },
    deniz: { name: "Deniz Arman", sub: "online", msgs: [["", "Was at a dinner last night, saw some great startups"], ["", { photo: "napkin" }], ["", { photo: "slide" }], ["", { photo: "card" }], ["", { voice: "0:47" }], ["", "Can you clean these up and put them in the pipeline? Before lunch 🙏"]] },
  },
  READ: {
    napkin: { q: "What does the napkin say?", names: ["Voltface", "Voltrace", "Valtrace"], right: 1, item: { id: "voltrace", n: "Voltrace", what: "battery passports?", city: "Milan", round: "€1.5M", col: 0 } },
    slide: { q: "And the slide?", names: ["Karsa", "Kansa", "Karsu"], right: 0, item: { id: "karsa", n: "Karsa", what: "operating rooms??", city: "Istanbul", round: "$1.8M", col: 0 } },
  },
  DECK: [
    { id: "voltrace", n: "Voltrace", what: "Battery passports for carmakers’ suppliers", city: "Milan", round: "€1.5M", from: "Photo from Deniz: a napkin", photo: "napkin", add: "Read the handwriting, found the company in the Italian register.", yes: true },
    { id: "karsa", n: "Karsa", what: "Plans the operating rooms of hospitals", city: "Istanbul", round: "$1.8M", from: "Photo from Deniz: a slide", photo: "slide", add: "Nine hospitals on the slide. Two of them confirm it on their websites.", yes: true },
    { id: "ferro", n: "Ferro Robotics", what: "Inspection robots", city: "Munich", round: "€2M", from: "Photo from Deniz: a business card", photo: "card", add: "Already in your pipeline, in Diligence. Add Deniz’s photo to that card instead?", yes: true, dup: true },
    { id: "halden", n: "Halden Grid", what: "Planning software for small grid operators", city: "Bergen", round: "€2M", from: "Voice message from Deniz, 0:47", quote: "“…Halden something, from Bergen, for the grid, raising two…”", add: "Fits the half page you sent Kerem this morning.", yes: true },
    { id: "mintloop", n: "Mintloop", what: "Refunds for online marketplaces", city: "Berlin", round: "€1.5M", from: "Kerem in Deal flow 🔥", quote: "“anyone looked at mintloop??”", add: "Both founders come from a payments company. Maya has a contact.", yes: true },
    { id: "van", n: "Can’s cousin’s coffee van", what: "A coffee van", city: "Unknown", round: "Raising from Can", from: "Can in Deal flow 🔥", quote: "“my cousin has a coffee van and is raising 😂”", add: "Outside your fund’s rules. Good coffee, they say.", yes: false },
  ],

  CHAPTERS: [
    { id: "pitch", name: "The pitch", hand: "A founder writes. By hand.", pf: "Same email. With Paperfinch.", got: "1 startup in the pipeline, with a note nobody checked", pfgot: "Checked, noted and in the pipeline" },
    { id: "hunt", name: "The hunt", hand: "Find founders nobody knows yet.", pf: "Same question. Asked to a scout.", got: "0 founders", pfgot: "4 founders who have told nobody yet" },
    { id: "inbox", name: "The inbox", hand: "Six emails. Everybody wants something.", pf: "Same six emails. One click.", got: "A tired inbox and a pack without competitors", pfgot: "Six emails answered, 4 LP leads, 1 DD pack" },
    { id: "phone", name: "The phone", hand: "Your partner sent photos.", pf: "Same photos. Yes or no.", got: "Two startups typed in from blurry photos", pfgot: "4 startups added, 1 double caught, 1 coffee van spared" },
  ],
});
