"use strict";
// The live demo: one Monday at a fund, first by hand, then with Paperfinch.
// Each chapter is a list of steps. A step names the app it happens in, the element
// to press, the minutes it takes in real life, and what it does. The visitor
// presses the element itself, the button in the bar below, or the space bar; or
// lets it run. Nothing typed or clicked here leaves the browser.

(() => {
  const T = window.DemoStory;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BENCH = "finch-1.5-benchmark.pdf";
  const CALL = "https://cal.com/paperfinch/demo?utm_source=startup-portfolios&utm_medium=live-demo";

  // ── Building elements ───────────────────────────────────────────────────────
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "on") el.addEventListener("click", v);
      else if (k === "tone") el.style.background = v;
      else el.setAttribute(k, v === true ? "" : String(v));
    }
    for (const c of kids.flat(3)) if (c != null && c !== false && c !== "") el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return el;
  }
  const NS = "http://www.w3.org/2000/svg";
  const PIC = {
    mail: ["M4 6h16v12H4z", "m4.5 6.5 7.5 6 7.5-6"], chat: ["M4 5h16v11H11l-4 3.5V16H4z"], web: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"],
    board: ["M4 5h4.5v14H4zM10 5h4.5v9H10zM16 5h4v6h-4z"], wa: ["M3.5 4.5h12v8.5H9l-3 2.6V13H3.5z", "M18 9h2.5v8.5H18V20l-3-2.5H9.5v-2"],
    check: ["m5 12.5 4.5 4.5L19 7.5"], x: ["M6 6l12 12M18 6 6 18"], down: ["M7 13V4h9.5l2.5 6.5V13h-5.5l1 5.5-1.6 1.5L8.6 14H7z", "M4 4v9"], up: ["M7 11v9h9.5l2.5-6.5V11h-5.5l1-5.5L12.9 4 8.6 10H7z", "M4 20v-9"], copy: ["M8 8h12v12H8z", "M16 8V4H4v12h4"],
    send: ["M12 19V5M6 11l6-6 6 6"], reply: ["M10 7l-6 5 6 5", "M4 12h10a6 6 0 0 1 6 6"], plus: ["M12 5v14M5 12h14"], back: ["M15 6l-6 6 6 6"], play: ["M8 5l11 7-11 7z"], file: ["M6 3h8l4 4v14H6z", "M14 3v4h4"], warn: ["M12 4 3 19.5h18z", "M12 10v4.5M12 17v.2"], link: ["M10 13.5a4 4 0 0 0 6 .4l2.5-2.5a4 4 0 0 0-5.7-5.7L11.5 7", "M14 10.5a4 4 0 0 0-6-.4l-2.5 2.5a4 4 0 0 0 5.7 5.7l1.3-1.3"], net: ["M5 4h9v16H5z", "M14 9h5v11h-5M8 8h3M8 12h3M8 16h3"], note: ["M6 4h12v16H6z", "M9 8.5h6M9 12h6M9 15.5h3"], mic: ["M12 3.5a2.8 2.8 0 0 0-2.8 2.8v5a2.8 2.8 0 0 0 5.6 0v-5A2.8 2.8 0 0 0 12 3.5z", "M6 11a6 6 0 0 0 12 0M12 17v3.5"], rewind: ["M11 6 4 12l7 6zM20 6l-7 6 7 6z"], pause: ["M8 5v14M16 5v14"],
  };
  function pic(name) {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", "0 0 24 24"); el.setAttribute("class", "ic"); el.setAttribute("aria-hidden", "true");
    for (const d of PIC[name]) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); el.append(p); }
    return el;
  }
  const mark = () => h("span", { class: "mk", "aria-hidden": "true" });
  const face = (id) => { const [, i, c] = T.PEOPLE[id]; return h("span", { class: "face", tone: c, "aria-hidden": "true" }, i); };
  const name = (id) => T.PEOPLE[id][0];
  // **bold**, _small print_ and line breaks, as the chatbot writes them.
  const rich = (s) => s.split("\n").map((line) => h("p", {}, line.split(/(\*\*[^*]+\*\*|_[^_]+_)/).map((x) => (x.startsWith("**") ? h("b", {}, x.slice(2, -2)) : /^_.+_$/.test(x) ? h("em", {}, x.slice(1, -1)) : x))));

  // ── State ───────────────────────────────────────────────────────────────────
  let S = null; // the scene on the screen
  let run = 0; // goes up when a scene is left; what was still running then stops
  let auto = false;
  const score = T.CHAPTERS.map(() => ({ hand: null, pf: null })); // what the visitor really did
  const seen = new Set(); // what has already been drawn once does not fly in again

  const FOUND = T.FOUNDERS.map((f) => ({ id: f.id, n: f.n, stage: "New", what: f.what, city: f.city, round: "Not raised", team: f.team, tr: f.tr, src: `Scout, ${f.ev[0].s}`, note: `${f.ev.length} finds, way in`, by: "pf" }));
  const byPf = (x) => ({ ...x, stage: "New", by: "pf" });
  const after = { pitch: [byPf(T.PORTLANE)], page: [byPf(T.LOOMFIELD)], hunt: FOUND, inbox: [], phone: T.DECK.filter((d) => d.yes && !d.dup).map(byPf), voice: [byPf(T.HALDEN)] };
  const no = (id) => T.CHAPTERS.findIndex((c) => c.id === id);
  const is = (id) => T.CHAPTERS[S.ch].id === id;
  const SIX = ["maya", "mira", "deniz", "henrik", "kerem", "noor"], REST = ["hunt", "portlane", "law", "meet", "ravi", "lunch"];
  const chats = (id) => id === "phone" || id === "voice";
  const listFor = (ch) => (ch < no("hunt") ? REST.slice(1) : ch === no("hunt") ? REST : [...SIX, ...REST]);

  function scene(ch, mode) {
    run++;
    const id = T.CHAPTERS[ch].id, app = chats(id) ? "wa" : id === "page" ? "net" : "mail";
    S = {
      ch, mode, i: 0, busy: false, app, up: [chats(id) ? "mail" : "board", app], veil: null,
      open: null, read: new Set(chats(id) ? listFor(ch) : REST.filter((x) => x !== { pitch: "portlane", hunt: "hunt" }[id])), told: {}, compose: null, exhibitor: 0, leaf: -1,
      chat: [], draft: "", thinking: false, hits: null,
      items: [...T.BOARD, ...T.CHAPTERS.slice(0, ch).flatMap((c) => after[c.id])].map((x) => ({ ...x })), cell: null, view: "deals", lps: [...T.LPS], kpis: [...T.KPIS],
      talk: id === "phone" ? "group" : id === "voice" ? "deniz" : null, hear: "", lines: [], vo: null, who: null, home: false, why: null, photo: null, wrong: null, heard: 0, group: false,
      panel: null, note: null, trace: 0, ask: "", asked: false, sim: false, founders: false, added: new Set(), lanes: null, look: null, approved: false, card: 0, yes: [], no: [],
    };
    score[ch][mode] = { clicks: 0, moves: 0, chars: 0, min: 0 };
    tidy(); paint();
    setTimeout(guard(() => S.veil || S.i || notify(...HELLO[id][mode === "hand" ? 0 : 1])), calm ? 0 : 650);
    if (S.mode === "pf" && id === "phone") S.panel = "found", setTimeout(guard(paint), calm ? 0 : 900);
  }
  const HELLO = {
    pitch: [["Selin Aksoy", T.MAILS.portlane.subj, "mail"], ["Paperfinch", "I’m on. Send me anything.", "pf"]], page: [["Kerem Uslu", "Have you seen Loomfield? Sent you their page", "wa"], ["Paperfinch", "The Chrome extension is on.", "pf"]],
    hunt: [["Deniz Arman", T.MAILS.hunt.subj, "mail"], ["Paperfinch", "The scout is ready.", "pf"]], inbox: [["Mail", "6 new emails", "mail"], ["Paperfinch", "I can take these six.", "pf"]],
    phone: [["Deniz Arman", "3 photos", "wa"], ["Paperfinch", "I found 5 things in your chats.", "pf"]],
    voice: [["Deniz Arman", `Voice message, ${T.VOICE.len}`, "wa"], ["Paperfinch", "Forward it. I’ll listen.", "pf"]],
  };
  const guard = (fn) => { const at = run; return (...a) => (at === run ? fn(...a) : undefined); };
  // A pause that never ends when the scene is gone, so nothing runs on in the next one.
  const wait = (ms) => new Promise((go) => { const at = run; setTimeout(() => at === run && go(), calm ? Math.min(ms, 60) : ms); });
  const tally = () => score[S.ch][S.mode];
  const steps = () => PLAY[S.ch][S.mode];
  const step = () => (S && !S.veil ? steps()[S.i] : null);
  const total = (ch, mode) => PLAY[ch][mode].reduce((n, s) => n + s.min, 0);
  const whole = (mode, to = T.CHAPTERS.length) => T.CHAPTERS.slice(0, to).reduce((n, _, i) => n + total(i, mode), 0);
  const clock = (min) => { const m = T.START + Math.round(min); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
  const span = (min) => { const m = Math.round(min); return m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`; };

  // ── Typing: it goes on by itself, and faster with every key pressed ─────────
  let push = 0;
  async function type(text, put) {
    let n = 0;
    tally().chars += S.mode === "hand" ? text.length : 0;
    while (n < text.length) {
      n = Math.min(text.length, n + (calm ? text.length : 2) + push * 4);
      push = 0;
      put(text.slice(0, n));
      await wait(auto ? 14 : 22);
    }
  }
  const write = (sel) => (s) => { const el = find(sel); if (el) { el.textContent = s; el.classList.add("caret"); } };

  // ── What a step can do ──────────────────────────────────────────────────────
  const openMail = (id) => () => { S.open = id; S.read.add(id); S.compose = null; paint(); };
  const ask = (key) => async () => {
    const [q, a] = T.CHAT[key];
    const last = S.chat[S.chat.length - 1];
    
    await type(q, (s) => { S.draft = s; write("[data-w=draft]")(s); });
    await wait(200);
    S.draft = ""; S.chat.push({ me: q }); S.thinking = true; paint();
    await wait(900);
    S.thinking = false;
    const msg = { bot: "" }; S.chat.push(msg); paint();
    for (const w of a.split(/(?<=\s)/)) { msg.bot += w; const el = find("[data-w=bot]"); if (el) { el.replaceChildren(...rich(msg.bot)); const box = el.closest("[data-scroll]"); box.scrollTop = box.scrollHeight; } await wait(calm ? 0 : 13); }
    msg.done = true;
  };
  const answer = (id, text) => async () => {
    S.open = id; S.compose = { id }; paint();
    await type(text, (s) => { S.compose.text = s; write("[data-w=reply]")(s); });
    await wait(350);
    S.compose = null; S.told[id] = "Answered"; say("Sent");
  };
  const fill = (item) => async () => { // one column after the other, as in any table
    S.view = "deals";
    const row = { id: item.id, by: "hand" };
    for (const [k] of T.COLS) row[k] = "";
    S.items.push(row);
    for (const [k] of T.COLS) {
      S.cell = { id: item.id, k }; paint();
      if (k === "stage") { await wait(260); row[k] = item[k]; } else await type(item[k], (s) => { row[k] = s; write("[data-w=cell]")(s); });
      await wait(90);
    }
    S.cell = null; say("Row saved");
  };
  const look = (key) => async () => {
    S.hits = { key, n: 0 }; paint();
    for (const _ of T.LOOKS[key].rows) { await wait(330); S.hits.n++; paint(); }
    await wait(250);
  };
  const leaf = async () => { for (let i = 0; i < T.DECKS.portlane.length; i++) { S.leaf = i; paint(); await wait(820); } S.leaf = -1; };
  // Paperfinch reads something and writes the note next to it.
  const study = (id, item) => async () => {
    S.panel = "note"; S.note = id; S.trace = 0; paint();
    for (const _ of T.NOTES[id].trace) { await wait(480); S.trace++; paint(); }
    await wait(300); S.items.push(byPf(item)); S.trace = 99;
  };
  const show = (id) => async () => { S.card = id; paint(); await wait(1500); };
  const pick = (key) => (k) => {
    const r = T.READ[key], n = Number(k.split(":")[1]);
    if (n !== r.right) { S.wrong = n; tally().min += 2; say("That company does not exist. Look again."); paint(); return false; }
    S.photo = null; S.wrong = null; paint(); return true;
  };
  const deck = (k) => async () => {
    const d = T.DECK[S.card], yes = k === "yes";
    find(".deck-card")?.classList.add(yes ? "go-yes" : "go-no");
    await wait(260);
    (yes ? S.yes : S.no).push(d.id);
    if (yes && !d.dup) S.items.push(byPf(d));
    S.card++; paint();
  };

  // The long voice message: by hand you hear it go by, Paperfinch keeps every word.
  async function listen() {
    const v = T.VOICE.seg;
    for (let i = 0; i < v.length; i++) {
      S.heard = (i + 1) / v.length; S.hear = v[i].s.replace(/[{}]/g, ""); paint();
      await wait(auto ? 1150 : 950);
    }
    S.hear = ""; 
  }
  async function hearOut() {
    S.vo = { n: 0, done: -1 }; front("pf"); paint();
    for (const x of T.VOICE.seg) { S.vo.n++; paint(); await wait(calm ? 0 : 420 + x.s.length * 6); }
  }

  // ── The six chapters ───────────────────────────────────────────────────────
  const PLAY = [
    { hand: [
      { app: "mail", k: "mail:portlane", min: 2, say: "A founder wrote to you. Open the email.", do: openMail("portlane") },
      { app: "mail", k: "deck", min: 6, say: "Read the deck. 14 pages.", do: leaf },
      { app: "chat", k: "ask", min: 3, say: "Give the deck to your AI chatbot and ask for a note.", do: ask("lane1") },
      { app: "chat", k: "ask", min: 3, say: "A good summary. Now the team, the market and the customers.", do: ask("lane2") },
      { app: "web", k: "next", min: 8, say: "Good answer. You still check what matters, one tab at a time.", do: look("lane") },
      { app: "board", k: "new", min: 7, say: "Now fill the pipeline, one column at a time.", do: fill(T.HAND.portlane) },
    ], pf: [
      { app: "mail", k: "mail:portlane", min: 1, say: "Same email. Open it.", do: openMail("portlane") },
      { app: "mail", k: "pf-send", min: 3, say: "One click: send it to Paperfinch.", do: study("portlane", T.PORTLANE) },
      { app: "mail", k: "pf-reply", min: 1, say: "Deck, founders and customers are checked. Send the reply it wrote.", do: () => { S.told.portlane = "Answered"; S.replied = true; paint(); say("Reply sent"); } },
      { app: "board", k: "item:portlane", min: 0, say: "And the row in your pipeline is already full.", do: show("portlane") },
    ] },
    { hand: [
      { app: "net", k: "copylink", min: 1, say: "Kerem sent you a company page. Copy the link.", do: () => { say("Link copied"); } },
      { app: "chat", k: "ask", min: 3, say: "Paste it into your chatbot and ask for your columns.", do: ask("page1") },
      { app: "chat", k: "ask", min: 2, say: "It found the founders too. Ask for a note and a comparison.", do: ask("page2") },
      { app: "board", k: "new", min: 8, say: "The answer is good. Now carry it into the pipeline, column by column.", do: fill(T.HAND.loomfield) },
    ], pf: [
      { app: "net", k: "pf-add", min: 1, say: "The extension puts a button on the page. Press it.", do: study("loomfield", T.LOOMFIELD) },
      { app: "board", k: "item:loomfield", min: 1, say: "Every column is filled, with a note behind it.", do: show("loomfield") },
    ] },
    { hand: [
      { app: "mail", k: "mail:hunt", min: 2, say: "Your partner needs something. Open the email.", do: openMail("hunt") },
      { app: "chat", k: "ask", min: 4, say: "Ask your chatbot for founders nobody knows yet.", do: ask("hunt1") },
      { app: "chat", k: "ask", min: 3, say: "All of them have raised. Three are in your “Passed” list. Ask again.", do: ask("hunt2") },
      { app: "web", k: "next", min: 40, say: "Three names. Have they raised? Check them, and go on from there.", do: look("s1") },
      { app: "web", k: "next", min: 38, say: "One maybe. Go on.", do: look("s2") },
      { app: "web", k: "next", min: 27, say: "Now Hacker News and GitHub.", do: look("s3") },
      { app: "board", k: "new", min: 6, say: "Write the one maybe into the pipeline.", do: fill(T.HAND.maybe) },
    ], pf: [
      { app: "mail", k: "mail:hunt", min: 1, say: "Same email from your partner.", do: openMail("hunt") },
      { app: "pf", k: "scout", min: 2, say: "Ask the Paperfinch scout the same question.", do: async () => {
        S.asked = true; paint();
        await type(T.CHAT.hunt1[0], (s) => { S.ask = s; write("[data-w=scout]")(s); });
        S.sim = true; paint(); await simulate(); S.founders = true;
      } },
      { app: "pf", k: "why:ece", also: /^why:/, min: 2, say: "Four founders. Open Ece and see how it got there.", rest: 4200, do: async (k) => { S.why = k ? k.slice(4) : "ece"; paint(); await wait(900); } },
      { app: "pf", k: "addall", min: 3, say: "Every step has its source. Add all four.", also: /^add:/, do: async (k) => {
        S.why = null;
        const one = /^add:(.+)/.exec(k || "");
        for (const f of T.FOUNDERS) { if (S.added.has(f.id) || (one && one[1] !== f.id)) continue; S.added.add(f.id); S.items.push(FOUND.find((x) => x.id === f.id)); paint(); if (!one) await wait(240); }
        return S.added.size === T.FOUNDERS.length;
      } },
      { app: "board", k: "item:ece", min: 1, say: "All four are in the pipeline, with the way in.", do: show("ece") },
    ] },
    { hand: [
      { app: "mail", k: "mail:noor", min: 3, say: "Six emails, all due today. Start with the founder who waits.", do: openMail("noor") },
      { app: "mail", k: "reply", min: 6, say: "Write something back.", do: answer("noor", T.NOOR_REPLY) },
      { app: "mail", k: "mail:kerem", min: 2, say: "Next. Your colleague needs research.", do: openMail("kerem") },
      { app: "chat", k: "ask", min: 12, say: "Ask the chatbot for an overview, then read it.", do: ask("grid") },
      { app: "mail", k: "reply", min: 8, say: "Send it on to Kerem.", do: answer("kerem", T.KEREM_REPLY) },
      { app: "mail", k: "mail:henrik", min: 2, say: "Next. This one is a possible investor in your fund.", do: openMail("henrik") },
      { app: "mail", k: "reply", min: 5, say: "Say yes, quickly.", do: answer("henrik", T.LP_REPLY) },
      { app: "board", k: "newlp", min: 8, say: "And type the investor into the LP list.", do: async () => {
        S.view = "lps"; const row = ["", "", "", ""]; S.lps.push(row); paint();
        const v = ["Sølvberg Holding", "Oslo", "€2–4M", "Intro"];
        for (let i = 0; i < 4; i++) await type(v[i], (s) => { row[i] = s; write(`[data-w=lp${i}]`)(s); });
        await wait(200);
      } },
      { app: "mail", k: "mail:deniz", min: 2, out: true, say: "It is past noon, and this one was due at noon.", do: openMail("deniz") },
      { app: "chat", k: "ask", min: 10, say: "Due diligence. Ask the chatbot first.", do: ask("ferro") },
      { app: "web", k: "next", min: 32, say: "Upload the contracts, open the registers, compare.", do: look("ferro") },
      { app: "mail", k: "reply", min: 18, say: "The call is over by now. Send what you have.", do: answer("deniz", T.DENIZ_REPLY) },
      { app: "mail", k: "mail:mira", min: 2, say: "Next. A company of yours sends its numbers.", do: openMail("mira") },
      { app: "board", k: "newkpi", min: 8, say: "Type the numbers into the sheet.", do: async () => {
        S.view = "kpis"; const row = ["", "", "", ""]; S.kpis.unshift(row); paint();
        const v = ["Stackmoor", "November", "€71.4k", "19 months"];
        for (let i = 0; i < 4; i++) await type(v[i], (s) => { row[i] = s; write(`[data-w=kpi${i}]`)(s); });
        await wait(200);
      } },
      { app: "mail", k: "mail:maya", min: 2, say: "Last one. 120 startups, who should you meet?", do: openMail("maya") },
      { app: "mail", k: "list", min: 50, say: "Go through all 120, one by one.", do: async () => { for (let n = 1; n <= 120; n += n < 8 ? 1 : 3) { S.exhibitor = n; const el = find("[data-w=exh]"); if (el) el.textContent = n; else paint(); await wait(45); } S.told.maya = "Tired"; } },
    ], pf: [
      { app: "mail", k: "pf-run", min: 1, say: "Six emails. One click.", do: async () => {
        S.lanes = {}; front("pf"); for (const id of Object.keys(T.RUN)) S.lanes[id] = 0; paint();
        const ids = Object.keys(T.RUN), ends = [3, 5, 4, 8, 6, 7];
        for (let t = 1; t <= 8; t++) { await wait(520); ids.forEach((id, i) => { S.lanes[id] = Math.min(1, t / ends[i]); }); paint(); }
        S.look = "deniz";
      } },
      { app: "pf", k: "lane:deniz", min: 5, say: "All six are done. This is the DD pack, hours before the call.", also: /^lane:/, do: async (k) => { S.look = k ? k.split(":")[1] : "deniz"; paint(); return S.look === "deniz" || undefined; } },
      { app: "pf", k: "lane:henrik", min: 2, say: "It answered Henrik, and found three more investors like that one.", also: /^lane:/, do: async (k) => { S.look = k ? k.split(":")[1] : "henrik"; paint(); return true; } },
      { app: "pf", k: "approve", min: 5, say: "Nothing leaves without you. Read, then send all six.", also: /^lane:/, do: async (k) => {
        if (k && k.startsWith("lane:")) { S.look = k.split(":")[1]; paint(); return false; }
        S.approved = true; for (const id of Object.keys(T.RUN)) S.told[id] = "Answered"; S.lps.push(...T.RUN.henrik.rows.map(([a, b, c]) => [a, b, c, "New"])); paint(); say("Six emails sent"); await wait(1100);
      } },
    ] },
    { hand: [
      { app: "wa", k: "talk:deniz", min: 2, say: "Your partner wrote to you in the chat. It was due before lunch.", do: () => { S.talk = "deniz"; paint(); } },
      { app: "wa", k: "photo:napkin", min: 2, say: "Three photos from a founder dinner. Open the first one.", do: () => { S.photo = "napkin"; paint(); } },
      { app: "wa", k: "name:1", also: /^name:/, min: 5, say: "Which company is it?", do: pick("napkin") },
      { app: "board", k: "new", min: 9, say: "Type it into the pipeline.", do: fill(T.READ.napkin.item) },
      { app: "wa", k: "photo:slide", min: 19, out: true, say: "One down, two photos to go. The same again.", do: async () => {
        S.talk = "deniz"; S.photo = "slide"; paint(); await wait(1200); S.photo = null; S.items.push({ ...T.READ.slide.item, by: "hand" }); paint(); say("Karsa typed in. The card was Ferro, which you had"); await wait(900);
      } },
      { app: "wa", k: "talk:group", min: 26, say: "Then 80 messages in the group.", do: async () => { S.talk = "group"; S.group = true; paint(); await wait(1000); } },
    ], pf: [
      { app: "wa", k: "found", min: 0, say: "Paperfinch has read along. It asks before it adds anything.", do: () => { S.panel = "deck"; S.card = 0; paint(); } },
      ...T.DECK.map((d, i) => ({ app: "wa", k: d.yes ? "yes" : "no", also: /^(yes|no)$/, min: i % 2 ? 0 : 1, say: ["The napkin, cleaned up. Add it?", "The slide. Add it?", "It noticed you already have this one.", "This one was in the group.", "And this one? You decide."][i], do: (k) => deck(k || (d.yes ? "yes" : "no"))() })),
      { app: "board", k: "item:voltrace", min: 0, say: "Three new startups, no typing. Have a look.", do: show("voltrace") },
    ] },
    { hand: [
      { app: "wa", k: "voice", min: 10, say: "Deniz sent a voice message. Almost ten minutes. Listen.", do: listen },
      { app: "notes", k: "jot", min: 14, say: "Play it again and write down what Deniz wants.", do: async () => { for (const n of T.VOICE.notes) { S.lines.push([""]); paint(); await type(n, (t) => { S.lines[S.lines.length - 1][0] = t; write("[data-w=jot]")(t); }); await wait(120); } } },
      { app: "board", k: "new", min: 9, say: "First the startup. You heard the name twice and are still not sure.", do: fill(T.HAND.halden) },
      { app: "notes", k: "rest", min: 54, out: true, say: "Now the other six: emails, a calendar, a search.", do: async () => { for (let i = 0; i < S.lines.length; i++) { S.lines[i][1] = T.VOICE.did[i]; paint(); await wait(520); } notify("Deniz Arman", "Wednesday? I said Thursday 😅 And did you remind me about Paolo?", "wa"); await wait(1500); } },
    ], pf: [
      { app: "wa", k: "pf-voice", min: 1, say: "Same voice message. Send it to Paperfinch.", do: hearOut },
      { app: "pf", k: "who:0", also: /^who:/, min: 1, say: "It understood nine wishes, one of them taken back. It asks about one thing.", rest: 2600, do: async (k) => { S.who = Number(k.slice(4)); paint(); await wait(300); } },
      { app: "pf", k: "doall", min: 3, say: "Read what it will do. Then let it.", rest: 2600, do: async () => {
        const ids = Object.keys(T.VOICE.acts); S.vo.done = 0;
        for (const id of ids) { S.vo.done++; if (id === "halden") S.items.push(byPf(T.HALDEN)); if (id === "tessel") Object.assign(S.items.find((x) => x.id === "tessel"), { stage: "Passed", note: "Look again in June" }); if (id === "orbit") S.items.find((x) => x.id === "orbit").note = "Cohorts asked for"; paint(); await wait(300); }
      } },
      { app: "board", k: "item:halden", min: 0, say: "Halden Grid is in the pipeline, with the right name.", do: show("halden") },
      { app: "pf", k: "home", min: 0, say: "That was the day. See it in numbers.", do: async () => { S.home = true; paint(); await wait(500); } },
      { app: "pf", k: "finish", min: 0, say: "Your Monday in numbers. Look around, then finish.", rest: 6000, do: () => {} },
    ] },
  ];

  // ── Drawing the apps ────────────────────────────────────────────────────────
  const APPS = { mail: "Mail", chat: "Chatbot", web: "Search", net: "Company page", board: "Pipeline", wa: "Chats", notes: "Notes", pf: "Paperfinch" };
  const URLS = { chat: "chatbot.example", web: "search.example", net: "people.example/company/loomfield", wa: "chats.example" }; // these three live in the browser
  const appsFor = () => (S.mode === "pf" ? ["mail", ...(is("page") ? ["net"] : []), "wa", "board", "pf"] : ["mail", "chat", ...(is("page") ? ["net"] : is("phone") || is("voice") ? [] : ["web"]), ...(is("voice") ? ["notes"] : []), "wa", "board"]);
  const press = (k, attrs, ...kids) => h("button", { type: "button", "data-k": k, ...attrs }, ...kids);
  const fresh = (key) => { if (seen.has(key)) return ""; seen.add(key); return " fresh"; };

  function mailApp() {
    const ids = listFor(S.ch), open = S.open && T.MAILS[S.open];
    const unread = ids.filter((id) => !S.read.has(id)).length;
    const list = h("div", { class: "ml", "data-scroll": "ml" },
      h("div", { class: "ml-h" }, h("b", {}, "Inbox"), unread ? h("span", {}, `${unread} unread`) : null,
        S.mode === "pf" && is("inbox") && !S.approved ? press("pf-run", { class: "pfb pfb-run" }, mark(), "Handle my inbox") : null),
      ids.map((id) => {
        const m = T.MAILS[id];
        return press(`mail:${id}`, { class: `mi${S.open === id ? " on" : ""}${S.read.has(id) ? "" : " un"}${S.approved && T.RUN[id] ? " ok" : ""}` }, face(m.from),
          h("span", { class: "mi-t" }, h("span", { class: "mi-a" }, h("b", {}, name(m.from)), h("i", {}, m.t)), h("span", { class: "mi-s" }, m.subj), h("span", { class: "mi-p" }, S.told[id] ? h("em", {}, pic("check"), S.told[id]) : m.body.slice(m.body[0].length < 14 ? 1 : 0).join(" ").replace(/[{}]/g, ""))));
      }));
    if (!open) return h("div", { class: "mail" }, list, h("div", { class: "mr mr-0" }, pic("mail"), h("p", {}, unread ? `${unread} unread. Good morning.` : "Pick an email.")));
    const para = (t) => h("p", {}, t.split(/(\{[^}]+\})/).map((x) => (x)));
    const body = h("div", { class: "mr", "data-scroll": "mr" },
      h("div", { class: "mr-b" },
        h("button", { type: "button", class: "mback", on: () => { if (S.busy) return; S.open = null; paint(); } }, pic("back"), "Inbox"),
        S.mode === "hand" ? press("reply", { class: "tb" }, pic("reply"), "Reply") : null,
        S.mode === "pf" && is("pitch") && !S.panel ? press("pf-send", { class: "pfb" }, mark(), "Send to Paperfinch") : null),
      h("h2", {}, open.subj), h("div", { class: "mr-f" }, face(open.from), h("div", {}, h("b", {}, name(open.from)), h("span", {}, "to you")), h("i", {}, open.t)),
      open.body.map(para),
      open.file ? press("deck", { class: "att att-b att-f" }, pic("file"), h("span", {}, h("b", {}, open.file[0]), open.file[1])) : null,
      open.list ? press("list", { class: "att att-b" }, pic("web"), h("span", {}, h("b", {}, open.list), S.exhibitor ? h("span", {}, "Reading startup ", h("span", { "data-w": "exh" }, S.exhibitor), " of 120…") : "Opens in the browser")) : null,
      S.compose ? h("div", { class: "comp" }, h("span", {}, `To ${name(open.from)}`), h("p", { "data-w": "reply", class: "caret" }, S.compose.text || "")) : null,
      S.told[S.open] === "Answered" && !S.compose ? h("div", { class: "sent" }, pic("check"), "Your answer is sent") : null);
    const leafed = S.leaf >= 0 && T.DECKS.portlane[S.leaf];
    return h("div", { class: "mail has" }, list, body, leafed ? h("div", { class: "light" }, h("div", { class: "slide" }, h("small", {}, leafed[2]), h("b", {}, leafed[0]), h("p", {}, leafed[1]), h("i", {}, `${[1, 3, 9, 11, 14][S.leaf]} of 14`))) : null);
  }

  function chatApp() {
    const cur = step();
    return h("div", { class: "chat" }, h("div", { class: "chat-s", "data-scroll": "chat", "data-end": true },
      S.chat.length ? null : h("div", { class: "chat-0" }, h("b", {}, "What can I help with?")),
      S.chat.map((m, i) => (m.me ? h("div", { class: "cm" }, m.me) : h("div", { class: `cb${m.down ? " bad" : ""}` }, h("span", { class: "cbot", "aria-hidden": "true" }), h("div", {}, h("div", { class: "cb-t", "data-w": i === S.chat.length - 1 ? "bot" : null }, rich(m.bot)),
        m.done && i === S.chat.length - 1 && !S.busy ? h("div", { class: "cb-a" }, h("span", {}, pic("copy")), h("span", {}, pic("up")), h("span", {}, pic("down"))) : null)))),
      S.thinking ? h("div", { class: "cb" }, h("span", { class: "cbot" }), h("div", { class: "dots" }, h("i"), h("i"), h("i"))) : null),
    press("ask", { class: "chat-i" }, h("span", { "data-w": "draft", class: S.draft ? "caret" : "ph" }, S.draft || (cur && cur.k === "ask" ? "Paste and ask…" : "Ask anything")), h("span", { class: "go" }, pic("send"))));
  }

  function webApp() {
    const next = step() && step().app === "web" ? step() : null, i = next ? steps().filter((x) => x.app === "web").indexOf(next) : 0;
    const keys = { pitch: ["lane"], voice: ["lane"], hunt: ["s1", "s2", "s3"], inbox: ["ferro"] }[T.CHAPTERS[S.ch].id] || ["lane"];
    const l = T.LOOKS[S.hits ? S.hits.key : keys[i]], n = S.hits ? S.hits.n : 0, done = S.hits && n >= l.rows.length;
    const to = next && !S.busy ? T.LOOKS[keys[i]] : null;
    return h("div", { class: "web" }, h("div", { class: "web-q" }, h("b", {}, l.q), h("span", {}, l.head)),
      h("div", { class: "hits", "data-scroll": "hits" }, l.rows.slice(0, n).map(([a, b, c, good], k) => h("div", { class: `hit${fresh(`h${run}${S.hits.key}${k}`)}` }, h("span", { class: "dotf", "aria-hidden": "true" }), h("div", {}, h("b", {}, a), h("span", {}, b)), h("em", { class: good > 0 ? "g" : good < 0 ? "r" : "o" }, c))), n ? null : h("p", { class: "hits-0" }, "Open each one, read it, search the name, close it.")),
      h("div", { class: "web-n" }, h("span", {}, done ? l.end : S.busy ? "Reading…" : ""), to ? press("next", { class: "btn" }, to.go) : null));
  }

  // A company page, as somebody shares it. With Paperfinch, its extension adds one button.
  function netApp() {
    const p = T.PAGE, pf = S.mode === "pf", inside = S.items.some((x) => x.id === "loomfield");
    return h("div", { class: "net", "data-scroll": "net" }, h("div", { class: "net-c" },
      h("div", { class: "net-b", "aria-hidden": "true" }), h("div", { class: "net-h" }, h("span", { class: "net-l", "aria-hidden": "true" }, "L"), h("h2", {}, p.n), h("p", {}, p.line), h("p", { class: "dim" }, p.meta.join(" · ")),
        h("div", { class: "net-a" }, h("span", { class: "nb nb-1" }, "+ Follow"), h("span", { class: "nb" }, "Visit website"), pf ? (inside ? h("span", { class: "nb nb-ok" }, pic("check"), "In pipeline") : press("pf-add", { class: "nb nb-pf" }, mark(), S.busy ? "Adding…" : "Add to pipeline")) : press("copylink", { class: "nb" }, pic("link"), "Copy link")),
        h("div", { class: "net-t" }, p.tabs.map((t, i) => h("span", { class: i ? "" : "on" }, t))))),
      h("div", { class: "net-g" }, h("div", { class: "net-c net-p" }, h("div", { class: "net-s" }, h("h3", {}, "About")), h("p", {}, p.about), h("dl", { class: "kv" }, p.facts.map(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]))),
        h("div", { class: "net-c net-p" }, h("h3", {}, "People"), p.people.map(([a, b]) => h("div", { class: "net-m" }, h("span", { class: "dotf" }), h("div", {}, h("b", {}, a), h("span", {}, b)))))),
      p.posts.map(([w, t, n]) => h("div", { class: "net-c net-p" }, h("div", { class: "net-m" }, h("span", { class: "net-l s" }, "L"), h("div", {}, h("b", {}, p.n), h("span", {}, w))), h("p", {}, t), h("small", { class: "dim" }, n))));
  }

  const TONE = { New: "s-n", Screening: "s-s", "First call": "s-f", Diligence: "s-d", IC: "s-i", Passed: "s-p" };
  function boardApp() {
    const tabs = [["deals", "Startups"], ["lps", "Fund investors"], ["kpis", "Portfolio"]], want = step() && /^new./.test(step().k) ? step().k : S.view === "lps" ? "newlp" : S.view === "kpis" ? "newkpi" : "new";
    const head = h("div", { class: "bd-h" }, tabs.map(([v, t]) => h("button", { type: "button", class: S.view === v ? "on" : "", on: () => { if (S.busy) return; S.view = v; paint(); } }, t)), h("span", { class: "sp" }),
      S.mode === "hand" ? press(want, { class: "btn btn-s" }, pic("plus"), { newlp: "New investor", newkpi: "New row", new: "New row" }[want]) : null);
    const table = (cols, rows, w) => h("div", { class: "tbl", "data-scroll": "tbl" }, h("table", {}, h("thead", {}, h("tr", {}, cols.map((c) => h("th", {}, c)))), h("tbody", {}, rows.map((r, n) => h("tr", { class: r.some((x) => x === "") || S.busy && (w === "kpi" ? !n : n === rows.length - 1) ? "new" : "" }, r.map((x, i) => h("td", { "data-w": (w === "kpi" ? n === 0 : n === rows.length - 1) ? `${w}${i}` : null }, x)))))));
    const main = S.view === "lps" ? table(["Investor", "City", "Ticket", "Where we are"], S.lps, "lp") : S.view === "kpis" ? table(["Company", "Month", "MRR", "Runway"], S.kpis, "kpi") : deals();
    return h("div", { class: "bd" }, head, main, S.mode === "pf" && typeof S.card === "string" ? about(S.card) : null);
  }
  function deals() {
    return h("div", { class: "grid", "data-scroll": "grid" }, h("table", {}, h("thead", {}, h("tr", {}, T.COLS.map(([, t]) => h("th", {}, t)))),
      T.GROUPS.map(([g, stages], i) => {
        const rows = S.items.filter((x) => stages.includes(x.stage) || (!i && x.stage === "")); if (!i) rows.reverse();
        return h("tbody", { class: `gr g${i}` }, h("tr", { class: "gh" }, h("th", { colspan: T.COLS.length, scope: "rowgroup" }, h("div", {}, g, h("span", {}, rows.length)))), rows.map(line));
      })));
  }
  function line(x) {
    const cell = ([k]) => {
      const now = S.cell && S.cell.id === x.id && S.cell.k === k;
      if (k === "n") return h("th", { scope: "row", class: now ? "at" : "" }, press(`item:${x.id}`, {}, x.by === "pf" ? mark() : null, h("span", { "data-w": now ? "cell" : null, class: now ? "caret" : "" }, x.n)));
      return h("td", { class: now ? "at" : k === "stage" && x.stage ? `st ${TONE[x.stage]}` : "", title: x[k] || null }, h("span", { "data-w": now ? "cell" : null, class: now ? "caret" : "" }, x[k] || (x.by === "pf" ? "–" : "")));
    };
    return h("tr", { class: `ro${x.by ? ` by-${x.by}` : ""}${x.by === "pf" ? fresh(`${run}${x.id}`).replace("fresh", "flow") : ""}` }, T.COLS.map(cell));
  }
  function about(id) {
    const x = S.items.find((i) => i.id === id), f = T.FOUNDERS.find((i) => i.id === id), d = T.DECK.find((i) => i.id === id), n = T.NOTES[id];
    return h("div", { class: "form about", "data-scroll": "about" }, h("div", { class: "form-h" }, h("b", {}, x.n), h("span", {}, `${x.city} · ${x.round}`)), h("div", { class: "by" }, mark(), `Written by ${T.MODEL}`),
      n ? [kv(n.rows), n.srcs ? h("p", { class: "srcs" }, n.srcs) : null] : kv(f ? [["What", f.what], ["Found", f.sum], ["Sources", f.ev.map((e) => `${e.s}, ${e.t.replace(/^[A-Z](?=[a-z]+$)/, (c) => c.toLowerCase())}`).join(" · ")], ["Round", f.no], ["Way in", f.way]] : [["What", d.what], ["Team", d.team], ["Traction", d.tr], ["Checked", d.add], ["From", d.from]]));
  }
  const kv = (rows) => h("dl", { class: "kv" }, rows.map(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]));

  function waApp() {
    const long = is("voice") && S.talk === "deniz", t = T.WA[S.talk], msgs = long ? [...t.msgs, ["", T.VOICE.before], ["", { voice: T.VOICE.len }], ["", T.VOICE.after]] : t.msgs;
    const row = (id, last, n) => press(`talk:${id}`, { class: `wl${S.talk === id ? " on" : ""}` }, id === "group" ? h("span", { class: "face g" }, "🔥") : face("deniz"), h("span", {}, h("b", {}, T.WA[id].name), h("i", {}, last)), n ? h("em", {}, n) : null);
    const bubble = ([who, m]) => {
      if (m.photo) return press(`photo:${m.photo}`, { class: "wb wp" }, h("img", { src: `demo-photos/${m.photo}.jpg`, alt: { napkin: "Blurry photo of a napkin with handwriting", slide: "Blurry photo of a slide on a stage", card: "Blurry photo of a business card" }[m.photo], width: 600, height: 450 }));
      if (m.voice) return [press("voice", { class: "wb voice" }, h("span", { class: "vp" }, pic("play")), h("span", { class: "vb" }, bars(44, S.heard)), h("small", {}, m.voice)), S.mode === "pf" ? press("pf-voice", { class: "pfb" }, mark(), "Send to Paperfinch") : null];
      return h("div", { class: "wb" }, who ? h("b", {}, who) : null, m);
    };
    const r = S.photo && T.READ[S.photo];
    return h("div", { class: `wa${S.panel ? " haspanel" : ""}` },
      h("div", { class: "wl-l" }, h("div", { class: "wl-h" }, "Chats"), row("deniz", is("voice") ? `Voice message, ${T.VOICE.len}` : "Can you clean these up…", S.mode === "hand" && is("phone") && S.talk !== "deniz" ? 3 : 0), row("group", "Can: two espressos", S.mode === "hand" && is("phone") && !S.group ? 80 : 0)),
      h("div", { class: "wc" }, h("div", { class: "wc-h" }, S.talk === "group" ? h("span", { class: "face g" }, "🔥") : face("deniz"), h("div", {}, h("b", {}, t.name), h("span", {}, t.sub))), h("div", { class: "wc-b", "data-scroll": `wc${S.talk}`, "data-end": true }, msgs.map(bubble)), S.hear ? h("div", { class: "hear" }, pic("mic"), h("p", {}, S.hear)) : h("div", { class: "wc-i" }, "Type a message")),
      r ? h("div", { class: "light" }, h("img", { src: `demo-photos/${S.photo}.jpg`, alt: "The photo, larger and still blurry", width: 600, height: 450 }), h("p", {}, r.q), h("div", {}, r.names.map((n, i) => press(`name:${i}`, { class: `btn btn-w${S.wrong === i ? " wrong" : ""}` }, n)))) : null);
  }

  // A voice message as bars. The same message always has the same shape.
  function bars(n, part) { return h("span", { class: "wave", "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => { const b = h("i", { class: i / n < part ? "on" : "" }); b.style.height = `${22 + 74 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43))}%`; return b; })); }
  function notesApp() {
    return h("div", { class: "nt" }, h("div", { class: "nt-h" }, h("b", {}, "Deniz, voice message"), S.lines.length ? (S.lines.length === T.VOICE.notes.length && !S.busy ? press("rest", { class: "btn btn-s" }, "Do the rest") : null) : press("jot", { class: "btn btn-s" }, "Play and write")),
      h("ul", { "data-scroll": "nt" }, S.lines.map(([t, d], i) => h("li", { class: d ? "ok" : "" }, h("span", { class: "bx" }, d ? pic("check") : null), h("div", {}, h("span", { "data-w": i === S.lines.length - 1 && !d ? "jot" : null, class: S.busy && i === S.lines.length - 1 && !d ? "caret" : "" }, t), d ? h("small", {}, d) : null)))),
      S.lines.length ? null : h("p", { class: "nt-0" }, "An empty page. What was that about Quillmark again?"));
  }

  // ── Paperfinch ──────────────────────────────────────────────────────────────
  const tick = (done, text) => h("li", { class: done ? "ok" : "" }, done ? pic("check") : h("span", { class: "spin" }), text);
  function panel() {
    if (S.panel === "found") return h("aside", { class: "pn pn-s" }, h("div", { class: "pn-h" }, mark(), h("b", {}, "Paperfinch")), h("p", { class: "pn-t" }, "I found ", h("b", {}, "5 things"), " in your chats that look like startups. Shall we go through them?"), press("found", { class: "btn btn-pf" }, "Show me"));
    if (S.panel === "note") {
      const n = T.NOTES[S.note], done = S.trace >= 99;
      return h("aside", { class: "pn", "data-scroll": "pn" }, h("div", { class: "pn-h" }, h("b", {}, done ? n.title : `Reading ${n.title}…`), done ? h("span", { class: "tag" }, "In pipeline") : null),
        done ? [kv(n.rows), n.comp ? h("div", { class: "cmp" }, h("b", {}, "Competitors"), n.comp.map((c) => h("div", {}, c.map((t) => h("span", {}, t))))) : null, h("p", { class: "srcs" }, n.srcs),
          n.reply ? h("div", { class: "dr dr-s" }, h("span", {}, "Reply, ready to send"), h("p", {}, n.reply), S.replied ? h("div", { class: "sent" }, pic("check"), "Sent") : press("pf-reply", { class: "btn btn-pf" }, "Send reply")) : null]
          : h("ul", { class: "tr" }, n.trace.slice(0, S.trace + 1).map((t, i) => tick(i < S.trace, t))));
    }
    const d = T.DECK[S.card];
    if (!d) return h("aside", { class: "pn" }, h("div", { class: "pn-h" }, mark(), h("b", {}, "Done")), h("ul", { class: "tr" }, tick(true, `${S.yes.filter((x) => x !== "ferro").length} startups added, with notes`), tick(true, "1 photo added to a startup you had"), S.no.length ? tick(true, `${S.no.length} left out`) : null));
    return h("aside", { class: "pn" }, h("div", { class: "pn-h" }, mark(), h("b", {}, "Add this one?"), h("span", { class: "tag" }, `${S.card + 1} of ${T.DECK.length}`)),
      h("div", { class: "deck" }, h("div", { class: `deck-card${fresh(`d${run}${S.card}`)}` }, h("div", { class: "src" }, d.photo ? h("img", { src: `demo-photos/${d.photo}.jpg`, alt: "", width: 600, height: 450 }) : h("q", {}, d.quote), h("span", {}, d.from)), h("h3", {}, d.n), h("p", {}, d.what), h("p", { class: "dim" }, `${d.city} · ${d.round}`), h("p", { class: `add${d.dup ? " w" : ""}` }, d.add))),
      h("div", { class: "yn" }, press("no", { class: "btn btn-w" }, pic("x"), "No"), press("yes", { class: "btn btn-pf" }, pic("check"), d.dup ? "Yes, merge" : "Yes, add")));
  }

  function pfApp() {
    if (S.lanes) return runApp();
    if (S.vo && !S.home) return voiceApp();
    if (!is("hunt")) return homeApp();
    const q = press("scout", { class: "pf-q" }, mark(), h("span", { "data-w": "scout", class: S.asked ? (S.sim ? "" : "caret") : "ph" }, S.asked ? S.ask : "Who should it find?"), h("span", { class: "go" }, pic("send")));
    if (S.sim && !S.founders) return lab(q);
    return h("div", { class: `pf${S.why ? " still" : ""}`, "data-scroll": "pf" }, h("h2", {}, "Scout", h("span", { class: "mod" }, T.MODEL)), q, S.founders ? [
      h("div", { class: "pf-r" }, h("div", {}, h("b", {}, "4 founders. None has raised or announced."), h("p", { class: "dim" }, `From ${T.SCOUT.funnel[0].toLocaleString("en")} people, after 1,000 simulations for each of the last ${T.SCOUT.funnel[3]}`)), S.added.size < 4 ? (S.why ? null : press("addall", { class: "btn btn-pf" }, "Add all to pipeline")) : h("span", { class: "tag" }, "All in pipeline")),
      h("div", { class: "fs" }, T.FOUNDERS.map((f) => { const m = h("i", {}); m.style.width = `${f.runs / 10}%`; return h("article", { class: `fc${fresh(`f${run}${f.id}`)}` }, h("header", {}, h("span", { class: "face", tone: f.c }, f.n.split(" ").map((x) => x[0]).join("")), h("div", {}, h("b", {}, f.n), h("span", {}, f.city))), h("p", {}, f.what), h("ul", {}, f.ev.slice(0, 2).map((e) => h("li", {}, h("i", {}, `${e.s}, ${e.t}`), e.q))), press(`why:${f.id}`, { class: "whyb" }, `How it got there, ${f.ev.length} finds`),
        h("div", { class: "runs" }, h("div", {}, m), h("span", {}, `Raises within 9 months in ${f.runs} of 1,000 runs`)), h("p", { class: "way" }, f.way), S.added.has(f.id) ? h("span", { class: "in" }, pic("check"), "In pipeline") : press(`add:${f.id}`, { class: "btn btn-w" }, pic("plus"), "Add to pipeline")); })), S.why ? why(T.FOUNDERS.find((f) => f.id === S.why)) : null]
      : h("div", { class: "sources" }, h("span", {}, "Reads"), ["GitHub", "Hacker News", "Company registers", "Public profiles", "Domains", "Packages", "Forums", "Rounds and filings", "Your fund’s rules"].map((x) => h("b", {}, x))));
  }

  // One find: where it stood, who wrote it, when, and the words.
  const find1 = (e) => h("div", { class: "ev" }, h("div", { class: "ev-h" }, h("b", {}, e.s), h("span", {}, e.w), h("i", {}, e.t)), h("p", {}, e.q), e.m ? h("small", {}, e.m) : null);
  function why(f) {
    return h("div", { class: "why", "data-scroll": "why" }, h("div", { class: "why-h" }, h("div", {}, h("b", {}, f.n), h("span", {}, `${f.what}, ${f.city}`)), h("button", { type: "button", class: "why-x", "aria-label": "Close", on: () => { if (S.busy) return; S.why = null; paint(); } }, pic("x"))),
      h("div", { class: "chain" }, f.ev.map(find1)), h("div", { class: "dr" }, h("span", {}, "What it concludes"), h("p", {}, f.sum)), kv([["Round", f.no], ["Way in", f.way]]), S.added.size < 4 ? h("div", { class: "why-f" }, press("addall", { class: "btn btn-pf" }, "Add all four to pipeline")) : null);
  }

  // The voice message: every word on the left, what it will do on the right.
  function voiceApp() {
    const v = T.VOICE, n = S.vo.n, all = n >= v.seg.length && !(S.busy && S.vo.done < 0 && S.who == null), ids = v.seg.slice(0, n).map((x) => x.a).filter(Boolean);
    const words = (t) => t.split(/(\{[^}]+\})/).map((x) => (x[0] === "{" ? h("mark", {}, x.slice(1, -1)) : x));
    const act1 = (id, i) => { const [k, t, d, w] = v.acts[id], ok = i < S.vo.done, asks = id === "basel" && S.who == null;
      return h("li", { class: `${ok ? "ok" : asks ? "ask" : ""}${fresh(`v${run}${id}`)}` }, h("span", { class: "bx" }, ok ? pic("check") : null), h("div", {}, h("small", {}, k), h("b", {}, t, id === "basel" && S.who != null ? `: ${v.who[1][S.who][0]}` : ""), w ? h("em", {}, w) : null, ok ? h("span", {}, d) : null,
        asks && all ? h("div", { class: "who" }, h("p", {}, v.who[0]), v.who[1].map(([a, b], j) => press(`who:${j}`, { class: "btn btn-w" }, h("span", {}, h("b", {}, a), b)))) : null)); };
    return h("div", { class: "vo" },
      h("div", { class: "vo-l" }, h("div", { class: "vo-h" }, h("b", {}, "Deniz, from the taxi"), h("span", {}, n >= v.seg.length ? v.len : `${v.seg[Math.max(0, n - 1)].t} of ${v.len}`)), bars(90, n / v.seg.length), h("div", { class: "vo-t", "data-scroll": "vot", "data-end": n < v.seg.length ? true : null }, v.seg.slice(0, n).map((x) => h("p", { class: x.a ? "" : "idle" }, h("i", {}, x.t), h("span", {}, words(x.s)))))),
      h("div", { class: "vo-r", "data-scroll": "vor" }, h("div", { class: "vo-h" }, h("b", {}, S.vo.done >= ids.length ? "All eight are done" : all ? "Eight things to do" : "Listening…"), h("span", { class: "mod" }, T.MODEL)),
        h("ul", {}, ids.map(act1)), n >= v.seg.length ? h("p", { class: "dim left" }, v.left) : null,
        all && S.who != null ? (S.vo.done < 0 ? press("doall", { class: "btn btn-pf" }, "Do all eight") : S.vo.done >= ids.length ? press("home", { class: "btn btn-pf" }, "See my Monday in numbers") : null) : null));
  }

  // The panel: what was done today, in numbers. All of it is counted from this demo.
  function homeApp() {
    const P = T.PANEL, to = S.ch + (S.mode === "pf" && S.i > 0 ? 1 : 0), past = T.CHAPTERS.slice(0, to), sum = (m) => past.reduce((n, c) => n + m[c.id], 0);
    const hand = whole("hand", to), pf = whole("pf", to), most = Math.max(...T.CHAPTERS.map((_, i) => total(i, "hand")));
    const stages = ["New", "Screening", "First call", "Diligence", "IC", "Passed"].map((t) => [t, S.items.filter((x) => x.stage === t).length]), top = Math.max(...stages.map((x) => x[1]));
    const len = (v, m, cls) => { const i = h("i", { class: cls }); i.style.width = `${Math.max(v ? 1 : 0, (v / m) * 100)}%`; return h("span", { class: "hb" }, i); };
    const tile = (n, t) => h("div", {}, h("b", { class: "num" }, n), h("span", {}, t));
    return h("div", { class: "pf home", "data-scroll": "home" }, h("div", { class: "home-h" }, h("div", {}, h("p", { class: "mono" }, T.DAY), h("h2", {}, past.length ? "Your day in numbers" : "Good morning")), h("span", { class: "mod" }, T.MODEL), step() && step().k === "finish" ? press("finish", { class: "btn btn-pf" }, "Finish my Monday") : null),
      h("div", { class: "tiles" }, tile(span(hand - pf), "back today"), tile(sum(P.seen), "startups and people read closely"), tile(S.items.filter((x) => x.by === "pf").length, "added to the pipeline"), tile(sum(P.sent), "emails sent, after your yes")),
      h("div", { class: "home-g" },
        h("section", {}, h("h3", {}, "Minutes by job"), h("p", { class: "key" }, h("i", { class: "k-h" }), "By hand", h("i", { class: "k-p" }), "With Paperfinch"), past.length ? past.map((c, i) => h("div", { class: "hr" }, h("span", {}, c.name), h("div", {}, h("div", {}, len(total(i, "hand"), most, "k-h"), h("b", { class: "num" }, total(i, "hand"))), h("div", {}, len(total(i, "pf"), most, "k-p"), h("b", { class: "num" }, total(i, "pf")))))) : h("p", { class: "dim" }, "Nothing yet.")),
        h("section", {}, h("h3", {}, "Pipeline by stage"), stages.map(([t, n]) => h("div", { class: "hr one" }, h("span", {}, t), h("div", {}, h("div", {}, len(n, top, "k-p"), h("b", { class: "num" }, n)))))),
        h("section", {}, h("h3", {}, "Needs you this week"), h("ul", { class: "lst" }, P.next.map(([a, b]) => h("li", {}, h("i", {}, a), b)))),
        h("section", {}, h("h3", {}, "What it knows about your fund"), kv(P.rules)),
        h("section", { class: "wide" }, h("h3", {}, "What it costs"), h("p", {}, "We priced ten pieces of work that a fund does in a normal week: an Excel list of 100 startups, a WhatsApp voice note, a 50-page deck, a scouting run and six more. The average one costs $0.235 with Finch. In a workflow that a fund builds itself with n8n or Zapier, it costs 5.7 to 18.1 times as much. These are running costs, calculated from list prices."), h("a", { href: BENCH, target: "_blank", rel: "noopener" }, `Read the ${T.MODEL} benchmark, 10 pages`))));
  }

  // The laboratory: people as points, the signals that weigh them, and the runs.
  function lab(q) {
    const par = T.SCOUT.params.map(([t]) => h("div", {}, h("span", {}, t), h("b", {}, h("i", { "data-p": "" }))));
    return h("div", { class: "lab" }, q, h("div", { class: "lab-g" },
      h("div", { class: "lab-p" }, h("h3", {}, "What it weighs", h("span", {}, T.MODEL)), par),
      h("div", { class: "lab-c" }, h("canvas", { "data-c": "", role: "img", "aria-label": "Thousands of people as points. Most fade, four remain." }), h("span", { class: "ax" }, "Fits your fund →"), h("span", { class: "ay" }, "Raises soon →"), h("div", { class: "lab-n" }, h("b", { class: "num", "data-n": "" }, T.SCOUT.funnel[0].toLocaleString("en")), h("span", { "data-s": "" }, T.SCOUT.stages[0])), h("div", { class: "lab-r num", "data-r": "" })),
      h("div", { class: "lab-l", "data-l": "" })));
  }
  async function simulate() {
    const at = run, box = WIN.pf.body, $$ = (s) => box.querySelector(s), { funnel, stages, params, stream: log } = T.SCOUT;
    const cv = $$("[data-c]"), g = cv.getContext("2d"), W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d; g.scale(d, d);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, bell = () => (rnd() + rnd() + rnd() + rnd() - 2) / 1.1;
    const low = W < 460 ? 0.2 : 0, last = [[0.72, 0.22 + low], [0.6, 0.38 + low * 0.9], [0.76, 0.54 + low * 0.8], [0.64, 0.72 + low * 0.5]];
    const P = Array.from({ length: 1100 }, (_, i) => ({ x: 0.36 + bell() * 0.3, y: 0.62 + bell() * 0.3, end: i < 4 ? 9 : i < 40 ? 0.62 + rnd() * 0.32 : 0.1 + rnd() ** 1.6 * 0.5, to: i < 4 ? last[i] : i < 40 ? [0.5 + rnd() * 0.42, 0.16 + low + rnd() * 0.55] : null, w: rnd() * 6.3 }));
    const fans = last.flatMap(([x, y], f) => Array.from({ length: 34 }, () => { const a = []; let u = x, v = y; for (let k = 0; k < 16; k++) { a.push([u, v]); u += 0.009 + rnd() * 0.012; v += (rnd() - 0.55) * 0.05; } return { a, f }; }));
    const LONG = calm ? 1 : 17000, bars = box.querySelectorAll("[data-p]"), list = $$("[data-l]"); let shownLines = 0;
    const frame = (t) => {
      g.clearRect(0, 0, W, H);
      g.strokeStyle = "rgba(255,255,255,.07)"; g.lineWidth = 1; g.beginPath(); for (let k = 1; k < 8; k++) { g.moveTo((W * k) / 8, 0); g.lineTo((W * k) / 8, H); g.moveTo(0, (H * k) / 8); g.lineTo(W, (H * k) / 8); } g.stroke();
      const fan = Math.max(0, (t - 0.62) / 0.24);
      if (fan > 0) { g.lineWidth = 0.8; g.strokeStyle = "rgba(170,178,255,.34)"; for (const { a } of fans) { const n = Math.min(a.length, Math.ceil(a.length * fan)); g.beginPath(); a.slice(0, n).forEach(([x, y], k) => (k ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H))); g.stroke(); } }
      P.forEach((p, i) => {
        const pull = p.to ? Math.min(1, Math.max(0, (t - 0.18) / 0.45)) ** 1.5 : 0, jig = 0.006 * (1 - pull);
        const x = (p.x + (p.to ? (p.to[0] - p.x) * pull : 0) + Math.sin(t * 40 + p.w) * jig) * W, y = (p.y + (p.to ? (p.to[1] - p.y) * pull : 0) + Math.cos(t * 34 + p.w) * jig) * H;
        const a = t < p.end ? 1 : Math.max(0, 1 - (t - p.end) / 0.07); if (!a) return;
        g.fillStyle = i < 4 && t > 0.6 ? `rgba(255,255,255,${a})` : p.to && t > 0.35 ? `rgba(150,160,255,${a})` : `rgba(196,202,255,${a * 0.5})`;
        g.beginPath(); g.arc(x, y, i < 4 && t > 0.6 ? 4.5 : p.to && t > 0.35 ? 2.4 : 1.5, 0, 7); g.fill();
        if (i < 4 && t > 0.8) { g.strokeStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(x, y, 9 + Math.sin(t * 60) * 1.5, 0, 7); g.stroke(); g.fillStyle = "#fff"; g.font = "600 13px Geist, sans-serif"; g.textAlign = "right"; g.fillText(T.FOUNDERS[i].n, x - 15, y + 4); }
      });
      const s = Math.min(4, t * 4.6), k = Math.min(3, Math.floor(s)), n = Math.round(funnel[k] * (funnel[k + 1] / funnel[k]) ** Math.min(1, s - k));
      $$("[data-n]").textContent = n.toLocaleString("en"); $$("[data-s]").textContent = stages[Math.min(4, Math.round(s))];
      $$("[data-r]").textContent = t > 0.62 ? `Simulation ${Math.min(1000, Math.round(((t - 0.62) / 0.33) * 1000)).toLocaleString("en")} of 1,000` : "Reading signals";
      bars.forEach((b, j) => { const calmed = Math.min(1, t / 0.7); b.style.width = `${params[j][1] * calmed + (50 + 45 * Math.sin(t * 25 + j * 1.7)) * (1 - calmed)}%`; });
      const want = Math.min(log.length, Math.floor((t / 0.94) * (log.length + 0.5))); 
      while (shownLines < want) {
        const x = log[shownLines++];
        list.append(Array.isArray(x) ? find1(T.FOUNDERS.find((f) => f.id === x[0]).ev[x[1]]) : typeof x === "string" ? h("p", { class: "th" }, mark(), h("span", {}, x)) : h("p", { class: "th no" }, pic("x"), h("span", {}, h("b", {}, x.out), x.why)));
        list.scrollTo({ top: list.scrollHeight, behavior: calm ? "auto" : "smooth" });
      }
    };
    await new Promise((ok) => { let t0 = performance.now(); const f = (now) => { if (at !== run) return; t0 -= push * 500; push = 0; const t = Math.min(1, Math.max(0, (now - t0) / LONG)); frame(t); if (t < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
    await wait(1100);
  }
  function runApp() {
    const ids = Object.keys(T.RUN), done = ids.every((id) => S.lanes[id] >= 1), r = S.look && T.RUN[S.look];
    return h("div", { class: `pf run${r ? " has" : ""}` }, h("div", { class: "lanes", "data-scroll": "lanes" }, h("div", { class: "pf-r" }, h("b", {}, S.approved ? "All six are sent" : done ? "Six emails, ready for you" : "Working on six emails…"), done && !S.approved ? press("approve", { class: "btn btn-pf" }, "Send all six") : null),
      ids.map((id) => { const m = T.MAILS[id], v = S.lanes[id], ok = v >= 1; const bar = h("i", {}); bar.style.width = `${v * 100}%`; return press(`lane:${id}`, { class: `ln${ok ? " ok" : ""}${S.look === id ? " on" : ""}`, disabled: done ? null : true }, face(m.from), h("span", { class: "ln-t" }, h("b", {}, m.subj), h("span", {}, ok ? [pic("check"), T.RUN[id].out] : T.RUN[id].by)), h("span", { class: "ln-b" }, bar)); })),
      r ? h("div", { class: "lk", "data-scroll": `lk${S.look}` }, detail(S.look, r)) : null);
  }
  function detail(id, r) {
    const out = [h("h3", {}, r.out), h("p", { class: "dim" }, `For ${name(T.MAILS[id].from)}: “${T.MAILS[id].subj}”`)];
    if (r.checks) out.push(h("ul", { class: "ck" }, r.checks.map(([s, t]) => h("li", { class: s }, pic(s === "ok" ? "check" : "warn"), t))), h("div", { class: "dr" }, h("p", {}, r.ask)));
    if (r.kind === "rows" || r.kind === "reply") out.push(kv(r.rows));
    if (r.kind === "kpi") out.push(h("div", { class: "kp" }, r.rows.map(([a, b, c]) => h("div", {}, h("span", {}, a), h("b", {}, b), h("i", {}, c)))));
    if (r.kind === "lp") out.push(h("div", { class: "tbl" }, h("table", {}, h("tbody", {}, r.rows.map(([a, b, c, d]) => h("tr", {}, h("td", {}, h("b", {}, a), h("small", {}, d)), h("td", {}, b), h("td", {}, c)))))));
    if (r.text) out.push(h("div", { class: "dr" }, h("span", {}, r.kind === "reply" || r.kind === "lp" ? "Reply, ready to send" : "Next"), h("p", {}, r.text)));
    return out;
  }

  // ── The frame: chapters, the two clocks, the bar with the next step ──────────
  const VIEW = { notes: notesApp, net: netApp, mail: mailApp, chat: chatApp, web: webApp, board: boardApp, wa: waApp, pf: pfApp };
  // Where a window opens: left, top, width and height, in parts of the desk.
  const SPOT = { notes: [40, 12, 52, 78], net: [5, 4, 80, 92], mail: [1.5, 3, 80, 90], chat: [24, 9, 68, 87], web: [22, 10, 68, 82], board: [2.5, 8, 96.5, 88], wa: [8, 4, 82, 90], pf: [8, 4, 90, 92], pn: [62, 8, 37, 86] };
  const WIN = {};
  function windowOf(app) {
    if (WIN[app]) return WIN[app];
    const title = h("b", {}, app === "pn" ? "Paperfinch" : APPS[app]);
    const lights = app === "pn" ? null : h("button", { type: "button", class: "tl", "aria-label": `Close ${APPS[app]}`, on: (e) => { e.stopPropagation(); shut(app); } }, h("i"), h("i"), h("i"));
    const top = h("div", { class: "wbar" }, lights, app === "pn" ? mark() : null, URLS[app] ? h("span", { class: "url" }, title, h("small", {}, URLS[app])) : title);
    const body = h("div", { class: "wbody" }), el = h("section", { class: `win w-${app}`, hidden: true, "aria-label": app === "pn" ? "Paperfinch" : APPS[app] }, top, body);
    el.addEventListener("pointerdown", () => { if (S && !S.busy && app !== "pn" && S.app !== app) setTimeout(() => S.app !== app && !S.busy && go(app), 0); });
    top.addEventListener("pointerdown", (e) => { // carry the window by its title bar
      if (e.button || (e.target instanceof Element && e.target.closest(".tl")) || innerWidth < 820) return;
      const x = e.clientX - el.offsetLeft, y = e.clientY - el.offsetTop, desk = $("desk");
      top.setPointerCapture(e.pointerId); el.classList.add("held");
      const move = (m) => { el.style.left = `${Math.max(80 - el.offsetWidth, Math.min(desk.clientWidth - 80, m.clientX - x))}px`; el.style.top = `${Math.max(0, Math.min(desk.clientHeight - 60, m.clientY - y))}px`; };
      const stop = () => { top.removeEventListener("pointermove", move); el.classList.remove("held"); };
      top.addEventListener("pointermove", move); top.addEventListener("pointerup", stop, { once: true }); top.addEventListener("pointercancel", stop, { once: true });
    });
    $("desk").append(el);
    return (WIN[app] = { el, body });
  }
  function tidy() { for (const [a, w] of Object.entries(WIN)) { spot(a, w.el); w.el.hidden = true; } }
  function spot(app, el) { ["left", "top", "width", "height"].forEach((k, i) => { el.style[k] = `${SPOT[app][i]}%`; }); }
  function front(app) { S.up = S.up.filter((a) => a !== app).concat(app); S.app = app; }
  function shut(app) { if (S.busy || S.up.length < 2) return; S.up = S.up.filter((a) => a !== app); S.app = S.up[S.up.length - 1]; paint(); }
  const panelUp = () => S.panel && S.app !== "board" && S.app !== "pf";
  const find = (sel) => (panelUp() && WIN.pn && WIN.pn.body.querySelector(sel)) || (WIN[S.app] && WIN[S.app].body.querySelector(sel));

  function draw(app, node, z) {
    const w = windowOf(app), keep = {};
    if (w.el.hidden) { if (!w.el.style.left) spot(app, w.el); w.el.hidden = false; w.el.classList.remove("pop"); void w.el.offsetWidth; w.el.classList.add("pop"); }
    for (const el of w.body.querySelectorAll("[data-scroll]")) keep[el.dataset.scroll] = [el.scrollTop, el.scrollLeft];
    w.body.replaceChildren(node);
    w.el.style.zIndex = z; w.el.classList.toggle("top", app === S.app || app === "pn");
    for (const el of w.body.querySelectorAll("[data-scroll]")) { const k = keep[el.dataset.scroll]; el.scrollTop = "end" in el.dataset && (app === "chat" || !k) ? el.scrollHeight : k ? k[0] : 0; if (k) el.scrollLeft = k[1]; }
  }
  function paint() {
    document.body.dataset.mode = S.mode;
    const unread = chats(T.CHAPTERS[S.ch].id) ? 0 : listFor(S.ch).filter((id) => !S.read.has(id) && !S.told[id]).length;
    $("dock").replaceChildren(...appsFor().map((a) => h("button", { type: "button", "data-tab": a, class: `t-${a}${S.up.includes(a) ? " up" : ""}`, "aria-label": `Open ${APPS[a]}` }, a === "pf" ? mark() : pic(a === "notes" ? "note" : a), h("span", {}, APPS[a]), a === "mail" && unread ? h("i", {}, unread) : a === "wa" && is("phone") && S.mode === "hand" && S.i < 1 ? h("i", {}, 3) : null)));
    for (const [a, w] of Object.entries(WIN)) if (a === "pn" ? !panelUp() : !S.up.includes(a)) w.el.hidden = true;
    S.up.forEach((a, i) => draw(a, VIEW[a](), i + 1));
    if (panelUp()) draw("pn", panel(), 20);
    const at = S.cell && WIN.board && WIN.board.body.querySelector(".at"); // the column being filled stays in view
    if (at) { const g = at.closest("[data-scroll]"), a = at.getBoundingClientRect(), b = g.getBoundingClientRect(); if (at.tagName === "TH") g.scrollLeft = 0; else if (a.right > b.right) g.scrollLeft += a.right - b.right + 30; }
    $("appname").textContent = APPS[S.app];
    chapters(); clocks(); bar(); hot();
  }
  const dockOf = (app) => $("dock").querySelector(`[data-tab="${app}"]`);
  const hotEl = () => { const s = step(); if (!s || S.busy) return null; if (S.app !== s.app) return dockOf(s.app); const el = find(`[data-k="${s.k}"]`); return el && !el.offsetParent ? find(".mback") : el; }; // on a phone the list is behind the open email
  function hot() {
    for (const el of document.querySelectorAll(".hot")) el.classList.remove("hot");
    const el = hotEl();
    if (!el) return;
    el.classList.add("hot");
    const box = el.closest("[data-scroll]");
    if (box) { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.bottom > b.bottom || a.top < b.top) box.scrollTop += a.top - b.top - b.height / 3; if (a.right > b.right || a.left < b.left) box.scrollLeft += a.left - b.left - 20; }
  }
  function chapters() {
    $("chapters").replaceChildren(...T.CHAPTERS.map((c, i) => h("button", { type: "button", class: i === S.ch ? "on" : score[i].pf && i < S.ch ? "ok" : "", "aria-current": i === S.ch ? "step" : null, "aria-label": `Chapter ${i + 1}: ${c.name}`, on: () => { auto = false; scene(i, "hand"); } }, h("i", {}, i < S.ch ? pic("check") : i + 1), h("span", {}, c.name))));
  }
  const shown = { hand: 0, pf: 0 }, turn = {};
  function clocks() { // the hands of a clock turn, they do not jump
    const goal = { hand: whole("hand", S.ch) + (S.mode === "hand" ? tally().min : total(S.ch, "hand")), pf: whole("pf", S.ch) + (S.mode === "pf" ? tally().min : 0) };
    for (const id of ["hand", "pf"]) {
      cancelAnimationFrame(turn[id]);
      const from = shown[id], to = goal[id], t0 = performance.now(), ms = calm || Math.abs(to - from) < 1 ? 0 : 700;
      const put = (min) => {
        shown[id] = min;
        $(`${id}-t`).textContent = clock(min); $(`${id}-m`).textContent = Math.round(min) ? span(min) : "not started";
        $(`${id}-b`).style.width = `${Math.min(100, (min / whole("hand")) * 100)}%`;
        if (id === S.mode) $("menuclock").textContent = `Mon ${clock(min)}`;
      };
      const f = (t) => { const p = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1; put(from + (to - from) * p); if (p < 1) turn[id] = requestAnimationFrame(f); };
      f(t0);
    }
  }
  function bar() {
    const s = step(), c = T.CHAPTERS[S.ch], n = steps().length;
    $("say").textContent = s ? s.say : "";
    $("where").textContent = s && S.app !== s.app && !S.busy ? `Open ${APPS[s.app]} in the dock` : S.mode === "hand" ? c.hand : c.pf;
    $("dots").textContent = s ? `${S.i + 1}/${n}` : "";
    $("do").disabled = S.busy || !s;
    $("do").firstChild.textContent = S.busy ? "…" : "Do it";
    $("skip").hidden = S.mode !== "hand";
    $("skip").textContent = s && s.out ? "I get it. Show me Paperfinch" : "Skip to Paperfinch";
    $("skip").classList.toggle("loud", Boolean(s && steps().slice(0, S.i + 1).some((x) => x.out)));
    $("auto").replaceChildren(pic(auto ? "pause" : "play"), h("span", {}, auto ? "Pause" : "Play for me"));
    $("auto").setAttribute("aria-pressed", String(auto));
  }
  let sayT;
  function notify(who, text, app) {
    const t = $("toast");
    t.replaceChildren(h("span", { class: `ni t-${app}` }, app === "pf" ? mark() : pic(app === "notes" ? "note" : app)), h("span", {}, h("b", {}, who), text)); t.classList.add("on");
    clearTimeout(sayT); sayT = setTimeout(() => t.classList.remove("on"), 2600);
  }
  const say = (text) => notify(APPS[S.app], text, S.app);
  function float(min) {
    if (!min || calm) return;
    const el = h("span", { class: "plus" }, `+${min} min`); $(`${S.mode}-c`).append(el); setTimeout(() => el.remove(), 1500);
  }

  // The pointer that shows where the click lands when the demo clicks for you.
  async function point(el) {
    if (!el || calm) return;
    const p = $("pointer"), r = el.getBoundingClientRect();
    p.hidden = false; p.style.transform = `translate(${r.left + Math.min(r.width / 2, 120)}px, ${r.top + r.height / 2}px)`;
    await wait(430); p.classList.add("tap"); el.classList.add("tapped"); await wait(160); p.classList.remove("tap");
  }

  // ── Going forward ───────────────────────────────────────────────────────────
  async function act(byHand, k) {
    const s = step();
    if (!s || S.busy) return;
    if (S.app !== s.app) { // the demo changes the app and goes on in the same go
      S.busy = true; bar(); await point(dockOf(s.app)); S.busy = false;
      go(s.app); if (byHand) return;
      S.busy = true; bar(); await wait(380); S.busy = false; hot();
    }
    S.busy = true; tally().clicks++; bar();
    if (!byHand) { S.busy = false; const el = hotEl(); S.busy = true; await point(el); }
    $("pointer").hidden = !auto;
    hot();
    const next = await s.do(k || s.k);
    S.busy = false;
    if (next === false) { paint(); return beat(); }
    tally().min += s.min; float(s.min); S.i++;
    if (S.i >= steps().length) { paint(); S.busy = true; await wait(650); return finish(); }
    paint(); beat();
  }
  function go(app) { if (S.app === app) return; front(app); tally().moves++; tally().clicks++; if (S.busy) return; paint(); }
  // Playing by itself: the next step after a moment to read.
  let beatT;
  function beat() { clearTimeout(beatT); if (!auto) return; const s = step(); beatT = setTimeout(guard(() => auto && !S.busy && !S.veil && act(false)), calm ? 300 : 700 + (s ? s.say.length * 16 + (s.rest || 0) : 0)); }

  async function skip() {
    if (S.mode !== "hand" || S.veil) return;
    clearTimeout(beatT);
    tally().min = total(S.ch, "hand"); clocks(); finish();
  }
  function finish() {
    run++; S.busy = false; $("pointer").hidden = true;
    tally().min = total(S.ch, S.mode);
    veil(S.mode === "hand" ? "rewind" : S.ch === T.CHAPTERS.length - 1 ? "end" : "next");
  }

  // ── Full screens in between ─────────────────────────────────────────────────
  let veilT;
  function veil(kind) {
    S.veil = kind; paint();
    const box = $("veil"), c = T.CHAPTERS[S.ch], a = score[S.ch].hand, hand = total(S.ch, "hand"), pf = total(S.ch, "pf");
    const main = (text, fn, cls = "btn btn-big") => { const b = h("button", { type: "button", class: cls, id: "veil-go", on: fn }, text); return b; };
    let kids;
    const tag = `${String(S.ch + 1).padStart(2, "0")} / ${c.name}`;
    if (kind === "rewind") {
      const from = whole("hand", S.ch) + hand, digits = h("b", { class: "num" }, clock(from));
      const back = async () => {
        clearTimeout(veilT); b.disabled = true; box.classList.add("back");
        const to = whole("pf", S.ch), t0 = performance.now(), ms = calm ? 1 : 900;
        await new Promise((ok) => { const f = (t) => { const p = Math.min(1, (t - t0) / ms), q = 1 - (1 - p) ** 3; digits.textContent = clock(from + (to - from) * q); strip.show(1 - q); if (p < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
        lift(() => scene(S.ch, "pf"));
      };
      const b = main("Rewind", back), strip = marks([hand], "hand");
      b.prepend(pic("rewind"));
      const stat = (n, t) => h("div", {}, h("b", { class: "num" }, n.toLocaleString("en")), h("span", {}, t));
      kids = [sheet(tag), h("p", { class: "mono blue" }, "By hand"), h("h2", {}, `${span(hand)} gone.`), h("p", { class: "got" }, c.got, "."),
        h("div", { class: "inst" }, h("div", { class: "inst-h mono" }, h("span", {}, "The clock"), h("span", {}, "One mark per minute")), h("div", { class: "inst-r one" }, digits, strip.el)),
        a.clicks > 3 ? h("div", { class: "stats" }, stat(a.clicks, "clicks"), stat(a.moves, "changes of app"), stat(a.chars, "characters typed")) : null, h("div", { class: "go-r" }, b, h("span", {}, "The same thing with Paperfinch."))];
    } else if (kind === "next") {
      const b = main(`Next: ${T.CHAPTERS[S.ch + 1].name.toLowerCase()}`, () => { clearTimeout(veilT); lift(() => scene(S.ch + 1, "hand")); });
      kids = [sheet(tag), h("p", { class: "mono blue" }, `With ${T.MODEL}`), h("h2", {}, `${span(hand - pf)} back.`), h("p", { class: "got" }, c.pfgot, "."), versus([hand], [pf], span(hand), span(pf)), c.how ? h("p", { class: "dim" }, c.how) : null, h("div", { class: "go-r" }, b)];
    } else kids = end();
    box.replaceChildren(h("div", { class: `veil-b v-${kind}` }, kids)); box.hidden = false; box.className = `veil ${kind}`;
    const b = $("veil-go"); if (b) b.focus({ preventScroll: true });
    if (auto && kind !== "end") veilT = setTimeout(() => S.veil === kind && $("veil-go").click(), 2600);
    if (kind === "end") auto = false;
  }
  function lift(fn) { const box = $("veil"); box.classList.add("off"); setTimeout(() => { box.hidden = true; box.className = "veil"; box.replaceChildren(); fn(); beat(); }, calm ? 0 : 260); }
  // The top of every full screen, like the top of a page in the lab book.
  const sheet = (right) => h("div", { class: "sh" }, mark(), h("b", {}, "Paperfinch"), h("span", { class: "sh-m" }, T.MODEL), h("span", { class: "sp" }), h("span", { class: "mono" }, right));
  // Time as marks, one for each minute, with a gap between the jobs.
  function marks(groups, kind, share) {
    if (kind === "pf") groups = [groups.reduce((a, b) => a + b, 0)]; // so few that they stand together
    const cv = h("canvas", { class: "marks", role: "img", "aria-label": `${groups.reduce((a, b) => a + b, 0)} minutes` }), small = innerWidth < 820;
    let gap = 3, w = 6, hh = 9, part = calm ? 1 : 0, rows = 0;
    const cols = (R) => (share || groups).reduce((n, g) => n + Math.ceil(g / R), 0) * (w + gap) + ((share || groups).length - 1) * 7;
    const show = (p) => {
      part = p; const W = cv.clientWidth; if (!W) return;
      gap = small ? 2 : 3; w = small ? 4 : 6; hh = small ? 6 : 9; for (rows = 4; cols(rows) > W && rows < 40;) rows++;
      while (w < 9 && cols(rows) + (share || groups).reduce((n, g) => n + Math.ceil(g / rows), 0) <= W && rows > 4) { w++; hh++; } // fill the line
      if (kind === "pf") rows = Math.min(rows, 6);
      const d = Math.min(2, devicePixelRatio || 1), H = rows * (hh + gap) - gap; cv.style.height = `${H}px`; cv.width = W * d; cv.height = H * d;
      const g = cv.getContext("2d"); g.scale(d, d);
      const all = groups.reduce((a, b) => a + b, 0); let x = 0, k = 0;
      for (const n of groups) { for (let i = 0; i < n; i++, k++) { g.fillStyle = k < all * part ? (kind === "hand" ? "#ffd27d" : "#ffffff") : "rgba(255,255,255,.13)"; g.fillRect(x + Math.floor(i / rows) * (w + gap), (i % rows) * (hh + gap), w, hh); } x += Math.ceil(n / rows) * (w + gap) + 7; }
    };
    const grow = () => { const t0 = performance.now(), ms = calm ? 1 : Math.min(1500, 300 + groups.reduce((a, b) => a + b, 0) * 4), f = (t) => { if (!cv.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); show(p); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    new ResizeObserver(() => show(part)).observe(cv);
    setTimeout(grow, 60);
    return { el: cv, show };
  }
  const versus = (a, b, at, bt) => h("div", { class: "inst" }, h("div", { class: "inst-h mono" }, h("span", {}, "The same work, twice"), h("span", {}, "One mark per minute")),
    h("div", { class: "inst-r" }, h("span", {}, "By hand"), marks(a, "hand").el, h("b", { class: "num" }, at)), h("div", { class: "inst-r" }, h("span", {}, `With ${T.MODEL}`), marks(b, "pf", a).el, h("b", { class: "num" }, bt)));
  const days = (mode) => T.CHAPTERS.map((_, i) => total(i, mode));

  function end() {
    const hand = whole("hand"), pf = whole("pf"), saved = hand - pf;
    const mine = score.reduce((n, s) => ({ hc: n.hc + (s.hand ? s.hand.clicks : 0), pc: n.pc + (s.pf ? s.pf.clicks : 0), mv: n.mv + (s.hand ? s.hand.moves : 0), ch: n.ch + (s.hand ? s.hand.chars : 0) }), { hc: 0, pc: 0, mv: 0, ch: 0 });
    const team = h("input", { type: "range", min: 1, max: 12, value: 3, id: "team", "aria-label": "People on your team" }), week = h("input", { type: "range", min: 1, max: 5, value: 1, id: "days", "aria-label": "Days like this each week" });
    const nt = h("b", {}), nd = h("b", {}), out = h("div", { class: "sum" });
    const sum = () => { const w = (saved / 60) * team.value * week.value; nt.textContent = team.value; nd.textContent = week.value; out.replaceChildren(h("b", {}, `${Math.round(w)} hours`), h("span", {}, w < 38 ? "back every week." : `back every week. Like ${Math.max(1, Math.round(w / 40))} more ${Math.round(w / 40) > 1 ? "people" : "person"} on the team.`)); };
    team.addEventListener("input", sum); week.addEventListener("input", sum); sum();
    const calc = h("div", { class: "calc" }, h("label", {}, h("span", {}, "People on your team ", nt), team), h("label", {}, h("span", {}, "Days like this for each, per week ", nd), week), out);
    return [
      sheet("7 December"), h("p", { class: "mono blue" }, "The same Monday, twice"),
      h("h2", { class: "end-h" }, "Done at ", clock(pf), ". ", h("span", {}, "By hand, at ", clock(hand), ".")),
      versus(days("hand"), days("pf"), span(hand), span(pf)),
      h("table", { class: "sheet-t" }, h("thead", {}, h("tr", {}, ["Job", "By hand", `With ${T.MODEL}`, "Back"].map((t) => h("th", {}, t)))), h("tbody", {}, T.CHAPTERS.map((c, i) => h("tr", {}, h("td", {}, c.name), h("td", {}, span(total(i, "hand"))), h("td", {}, span(total(i, "pf"))), h("td", {}, span(total(i, "hand") - total(i, "pf"))))))),
      mine.hc > 12 ? h("p", { class: "dim" }, `By hand you clicked ${mine.hc} times, changed apps ${mine.mv} times and typed ${mine.ch.toLocaleString("en")} characters. With Paperfinch: ${mine.pc} clicks.`) : null,
      calc,
      h("div", { class: "end-a" }, h("a", { class: "btn btn-big", href: CALL, target: "_blank", rel: "noopener", id: "veil-go" }, "Get this for your fund"), h("a", { class: "btn btn-l", href: BENCH, target: "_blank", rel: "noopener" }, pic("file"), `${T.MODEL} benchmark`), h("button", { type: "button", class: "btn btn-l", on: () => lift(() => { for (const s of score) s.hand = s.pf = null; scene(0, "hand"); }) }, "Once more"), h("a", { class: "btn btn-l", href: "./" }, "Free startup data")),
      h("p", { class: "tiny" }, "Every company and person here is made up. The minutes are our estimates of how long each step takes at a fund; the clicks and characters are your own. For scale: in a survey of 885 investors, funds looked at about 100 companies for each one they backed (", h("a", { href: "https://www.nber.org/papers/w22587", target: "_blank", rel: "noopener" }, "Gompers, Gornall, Kaplan and Strebulaev"), ")."),
    ];
  }

  // ── Listening ───────────────────────────────────────────────────────────────
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!S || !t || S.veil) return;
    const tab = t.closest("[data-tab]"), el = t.closest("[data-k]"), s = step();
    if (tab) { if (!S.busy) { go(tab.dataset.tab); beat(); } return; }
    if (!el || S.busy || !s) return;
    const k = el.dataset.k, home = el.closest(".win");
    if (home && home !== WIN[S.app].el && !home.classList.contains("w-pn")) go(Object.keys(WIN).find((a) => WIN[a].el === home)); // a button in a window further back
    if (S.app === s.app && (k === s.k || (s.also && s.also.test(k)))) return void act(true, k);
    // Not the next step: looking around is free, everything else points to the way.
    if (k.startsWith("mail:")) { S.open = k.slice(5); if (T.MAILS[S.open] && !steps().some((x, i) => i >= S.i && x.k === k)) S.read.add(S.open); return paint(); }
    if (k.startsWith("talk:")) { S.talk = k.slice(5); return paint(); }
    if (k.startsWith("why:")) { S.why = k.slice(4); return paint(); }
    if (k.startsWith("lane:")) { S.look = k.slice(5); return paint(); }
    const h0 = hotEl(); if (h0) { h0.classList.remove("nudge"); void h0.offsetWidth; h0.classList.add("nudge"); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !S || S.veil) return;
    if (S.busy) { if (e.key.length === 1 || e.key === "Backspace") { push++; e.preventDefault(); } return; }
    const s = step();
    if (s && s.also && String(s.also) === "/^(yes|no)$/" && /^[yn]$/i.test(e.key)) return void act(true, /y/i.test(e.key) ? "yes" : "no");
    if ((e.key === " " || e.key === "Enter") && !(e.target instanceof Element && e.target.closest("a, button:not([data-k]):not([data-tab]), input"))) { e.preventDefault(); act(false); }
  });
  $("do").addEventListener("click", () => act(false));
  $("skip").addEventListener("click", skip);
  $("auto").addEventListener("click", () => { auto = !auto; bar(); if (auto) beat(); else { clearTimeout(beatT); $("pointer").hidden = true; } });
  function start(play) { auto = play; $("intro").classList.add("off"); setTimeout(() => { $("intro").hidden = true; }, calm ? 0 : 500); $("stage").hidden = false; scene(0, "hand"); beat(); }
  $("start").addEventListener("click", () => start(false));
  $("watch").addEventListener("click", () => start(true));
  $("intro-v").replaceWith(versus(days("hand"), days("pf"), clock(whole("hand")), clock(whole("pf"))));
  const q = /^#(\d)(pf)?$/.exec(location.hash); // demo.html#3 opens the third chapter
  if (q && T.CHAPTERS[q[1] - 1]) { start(false); scene(q[1] - 1, q[2] || "hand"); }
})();
