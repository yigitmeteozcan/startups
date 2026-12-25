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
    send: ["M12 19V5M6 11l6-6 6 6"], reply: ["M10 7l-6 5 6 5", "M4 12h10a6 6 0 0 1 6 6"], plus: ["M12 5v14M5 12h14"], back: ["M15 6l-6 6 6 6"], play: ["M8 5l11 7-11 7z"], file: ["M6 3h8l4 4v14H6z", "M14 3v4h4"], warn: ["M12 4 3 19.5h18z", "M12 10v4.5M12 17v.2"], rewind: ["M11 6 4 12l7 6zM20 6l-7 6 7 6z"], pause: ["M8 5v14M16 5v14"],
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

  const FOUND = T.FOUNDERS.map((f) => ({ id: f.id, n: f.n, what: f.what, city: f.city, round: "Not raised yet", col: 0, by: "pf" }));
  const after = [[{ ...T.PORTLANE, by: "pf" }], FOUND, [], T.DECK.filter((d) => d.yes && !d.dup).map((d) => ({ ...d, col: 0, by: "pf" }))];
  const listFor = (ch) => (ch === 0 ? ["portlane", "meet", "lunch"] : ch === 1 ? ["hunt", "portlane", "meet", "lunch"] : ch === 2 ? ["maya", "mira", "deniz", "henrik", "kerem", "noor", "hunt", "portlane"] : ["maya", "mira", "deniz", "henrik", "kerem", "noor", "hunt", "portlane"]);

  function scene(ch, mode) {
    run++;
    S = {
      ch, mode, i: 0, busy: false, app: ch === 3 ? "wa" : "mail", up: ch === 3 ? ["mail", "wa"] : ["board", "mail"], veil: null,
      open: null, read: new Set(ch === 3 ? listFor(3) : ch === 0 ? ["meet", "lunch"] : ["meet", "lunch", "portlane", ...(ch > 1 ? ["hunt"] : [])]), told: {}, compose: null, exhibitor: 0,
      chat: [], draft: "", thinking: false,
      items: [...T.BOARD, ...after.slice(0, ch).flat()].map((x) => ({ ...x })), form: null, view: "deals", lps: [...T.LPS], kpis: [...T.KPIS],
      profile: -1, talk: ch === 3 ? "group" : null, photo: null, wrong: null, heard: 0,
      panel: null, trace: 0, scan: -1, ask: "", asked: false, founders: false, added: new Set(), lanes: null, look: null, approved: false, card: 0, yes: [], no: [],
    };
    score[ch][mode] = { clicks: 0, moves: 0, chars: 0, min: 0 };
    tidy(); paint();
    setTimeout(guard(() => S.veil || S.i || notify(...HELLO[ch][mode === "hand" ? 0 : 1])), calm ? 0 : 650);
    if (S.mode === "pf" && ch === 3) S.panel = "found", setTimeout(guard(paint), calm ? 0 : 900);
  }
  const HELLO = [
    [["Selin Aksoy", T.MAILS.portlane.subj, "mail"], ["Paperfinch", "I’m on. Send me anything.", "pf"]], [["Deniz Arman", T.MAILS.hunt.subj, "mail"], ["Paperfinch", "The scout is ready.", "pf"]],
    [["Mail", "6 new emails", "mail"], ["Paperfinch", "I can take these six.", "pf"]], [["Deniz Arman", "3 photos and a voice message", "wa"], ["Paperfinch", "I found 6 things in your chats.", "pf"]],
  ];
  const guard = (fn) => { const at = run; return (...a) => (at === run ? fn(...a) : undefined); };
  // A pause that never ends when the scene is gone, so nothing runs on in the next one.
  const wait = (ms) => new Promise((go) => { const at = run; setTimeout(() => at === run && go(), calm ? Math.min(ms, 60) : ms); });
  const tally = () => score[S.ch][S.mode];
  const steps = () => PLAY[S.ch][S.mode];
  const step = () => (S && !S.veil ? steps()[S.i] : null);
  const total = (ch, mode) => PLAY[ch][mode].reduce((n, s) => n + s.min, 0);
  const whole = (mode, to = 4) => T.CHAPTERS.slice(0, to).reduce((n, _, i) => n + total(i, mode), 0);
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
    if (last) last.down = true, paint();
    await type(q, (s) => { S.draft = s; write("[data-w=draft]")(s); });
    await wait(200);
    S.draft = ""; S.chat.push({ me: q }); S.thinking = true; paint();
    await wait(900);
    S.thinking = false;
    const msg = { bot: "" }; S.chat.push(msg); paint();
    for (const w of a.split(/(?<=\s)/)) { msg.bot += w; const el = find("[data-w=bot]"); if (el) { el.replaceChildren(...rich(msg.bot)); const box = el.closest("[data-scroll]"); box.scrollTop = box.scrollHeight; } await wait(16); }
    msg.done = true;
  };
  const answer = (id, text) => async () => {
    S.open = id; S.compose = { id }; paint();
    await type(text, (s) => { S.compose.text = s; write("[data-w=reply]")(s); });
    await wait(350);
    S.compose = null; S.told[id] = "Answered"; say("Sent");
  };
  const fill = (item, note) => async () => {
    S.view = "deals";
    const rows = [["Name", item.n], ["What it does", item.what], ["City", item.city], ["Round", item.round], ["Stage", "New"], ["Note", note]];
    S.form = { rows: rows.map(([k]) => [k, ""]), at: 0, item }; paint();
    for (let i = 0; i < rows.length; i++) {
      S.form.at = i; paint();
      if (rows[i][0] === "Note" && rows[i][1].length > 60) { S.form.rows[i][1] = rows[i][1]; paint(); await wait(350); continue; }
      await type(rows[i][1], (s) => { S.form.rows[i][1] = s; write(`[data-w=f${i}]`)(s); });
      await wait(120);
    }
    S.form.at = -1; S.form.ready = true;
  };
  const save = () => { S.items.push({ ...S.form.item, by: "hand" }); S.form = null; paint(); say("Saved"); };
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
    if (yes && !d.dup) S.items.push({ ...d, col: 0, by: "pf" });
    S.card++; paint();
  };

  // ── The four chapters ───────────────────────────────────────────────────────
  const PLAY = [
    { hand: [
      { app: "mail", k: "mail:portlane", min: 4, say: "A founder wrote to you. Open the email.", do: openMail("portlane") },
      { app: "mail", k: "copyname", min: 1, say: "Never heard of Portlane. Copy the name.", do: () => say("Copied: Portlane") },
      { app: "chat", k: "ask", min: 3, say: "Ask your chatbot what it is.", do: ask("lane1") },
      { app: "chat", k: "down", min: 6, say: "That is a shipping lane. Thumbs down, ask again.", do: ask("lane2") },
      { app: "chat", k: "copy", min: 3, say: "Not great, but it has to do. Copy it.", do: () => say("Copied. Half of it is emojis") },
      { app: "board", k: "new", min: 8, say: "Now type it into your pipeline.", do: fill(T.PORTLANE, "Portlane is an innovative, AI-powered platform poised to revolutionise global trade. 🚀 Huge market, passionate team…") },
      { app: "board", k: "save", min: 0, say: "Save it.", do: save },
    ], pf: [
      { app: "mail", k: "mail:portlane", min: 1, say: "Same email. Open it.", do: openMail("portlane") },
      { app: "mail", k: "pf-send", min: 2, say: "One click: send it to Paperfinch.", do: async () => {
        S.panel = "note"; S.trace = 0; paint();
        for (const _ of T.NOTE.trace) { await wait(560); S.trace++; paint(); }
        await wait(300); S.items.push({ ...T.PORTLANE, by: "pf" }); S.told.portlane = "In pipeline"; S.trace = 99;
      } },
      { app: "mail", k: "pf-reply", min: 1, say: "It read the deck and checked the founders. Send the reply it wrote.", do: () => { S.told.portlane = "Answered"; S.replied = true; paint(); say("Reply sent"); } },
      { app: "board", k: "item:portlane", min: 0, say: "And it is already in your pipeline. Have a look.", do: async () => { S.card = "portlane"; paint(); await wait(1300); } },
    ] },
    { hand: [
      { app: "mail", k: "mail:hunt", min: 2, say: "Your partner needs something. Open the email.", do: openMail("hunt") },
      { app: "chat", k: "ask", min: 3, say: "Ask your chatbot for stealth founders.", do: ask("hunt1") },
      { app: "chat", k: "down", min: 3, say: "Hidden gems like Stripe. Thumbs down, ask again.", do: ask("hunt2") },
      ...T.PROFILES.map((p, i) => ({ app: "web", k: "next", min: parseInt(p[2], 10), say: ["Fine. You look through profiles yourself.", "Next one.", "Next one…", "One more. Half the morning is gone."][i], do: async () => { S.profile = i; paint(); await wait(500); } })),
    ], pf: [
      { app: "mail", k: "mail:hunt", min: 1, say: "Same email from your partner.", do: openMail("hunt") },
      { app: "pf", k: "scout", min: 1, say: "Ask the Paperfinch scout the same question.", do: async () => {
        S.asked = true; S.scan = 0; paint();
        await type(T.CHAT.hunt1[0], (s) => { S.ask = s; write("[data-w=scout]")(s); });
        for (const _ of T.SCAN) { await wait(420); S.scan++; paint(); }
        await wait(250); S.founders = true;
      } },
      { app: "pf", k: "addall", min: 4, say: "Four founders you have never heard of. Add them.", also: /^add:/, do: async (k) => {
        const one = /^add:(.+)/.exec(k || "");
        for (const f of T.FOUNDERS) { if (S.added.has(f.id) || (one && one[1] !== f.id)) continue; S.added.add(f.id); S.items.push(FOUND.find((x) => x.id === f.id)); paint(); if (!one) await wait(240); }
        return S.added.size === T.FOUNDERS.length;
      } },
      { app: "board", k: "item:ece", min: 0, say: "All four are in the pipeline, each with a reason.", do: async () => { S.card = "ece"; paint(); await wait(1300); } },
    ] },
    { hand: [
      { app: "mail", k: "mail:noor", min: 3, say: "Six emails wait. Start with the founder who keeps asking.", do: openMail("noor") },
      { app: "mail", k: "reply", min: 6, say: "Write something back.", do: answer("noor", T.NOOR_REPLY) },
      { app: "mail", k: "mail:kerem", min: 2, say: "Next. Your colleague needs research.", do: openMail("kerem") },
      { app: "chat", k: "ask", min: 14, say: "Ask the chatbot about grid software.", do: ask("grid") },
      { app: "mail", k: "reply", min: 9, say: "Send Kerem what you have.", do: answer("kerem", T.KEREM_REPLY) },
      { app: "mail", k: "mail:henrik", min: 2, say: "Next. This one is a possible investor in your fund.", do: openMail("henrik") },
      { app: "mail", k: "reply", min: 5, say: "Say yes, quickly.", do: answer("henrik", T.LP_REPLY) },
      { app: "board", k: "newlp", min: 9, say: "And type the investor into the LP list.", do: async () => {
        S.view = "lps"; const row = ["", "", "", ""]; S.lps.push(row); paint();
        const v = ["Sølvberg Holding", "Oslo", "€2–4M", "Intro"];
        for (let i = 0; i < 4; i++) await type(v[i], (s) => { row[i] = s; write(`[data-w=lp${i}]`)(s); });
        await wait(200);
      } },
      { app: "mail", k: "mail:deniz", min: 2, out: true, say: "It is past noon, and this one was due at noon.", do: openMail("deniz") },
      { app: "chat", k: "ask", min: 38, say: "Due diligence, by chatbot.", do: ask("ferro") },
      { app: "mail", k: "reply", min: 21, say: "The call is long over. Send what you have.", do: answer("deniz", T.DENIZ_REPLY) },
      { app: "mail", k: "mail:mira", min: 2, say: "Next. A company of yours sends its numbers.", do: openMail("mira") },
      { app: "board", k: "newkpi", min: 9, say: "Type the numbers into the sheet.", do: async () => {
        S.view = "kpis"; const row = ["", "", "", ""]; S.kpis.unshift(row); paint();
        const v = ["Stackmoor", "November", "€71k", "19 months"];
        for (let i = 0; i < 4; i++) await type(v[i], (s) => { row[i] = s; write(`[data-w=kpi${i}]`)(s); });
        await wait(200);
      } },
      { app: "mail", k: "mail:maya", min: 2, say: "Last one. 120 startups, who should you meet?", do: openMail("maya") },
      { app: "mail", k: "list", min: 55, say: "Open all 120, one by one.", do: async () => { for (let n = 1; n <= 120; n += n < 8 ? 1 : 3) { S.exhibitor = n; const el = find("[data-w=exh]"); if (el) el.textContent = n; else paint(); await wait(45); } S.told.maya = "Tired"; } },
    ], pf: [
      { app: "mail", k: "pf-run", min: 1, say: "Six emails. One click.", do: async () => {
        S.lanes = {}; front("pf"); for (const id of Object.keys(T.RUN)) S.lanes[id] = 0; paint();
        const ids = Object.keys(T.RUN), ends = [3, 5, 4, 8, 6, 7];
        for (let t = 1; t <= 8; t++) { await wait(520); ids.forEach((id, i) => { S.lanes[id] = Math.min(1, t / ends[i]); }); paint(); }
        S.look = "deniz";
      } },
      { app: "pf", k: "lane:deniz", min: 5, say: "All done. This is the due diligence, hours before the call.", also: /^lane:/, do: async (k) => { S.look = k ? k.split(":")[1] : "deniz"; paint(); return S.look === "deniz" || undefined; } },
      { app: "pf", k: "lane:henrik", min: 2, say: "It answered Henrik, and found three more investors like that one.", also: /^lane:/, do: async (k) => { S.look = k ? k.split(":")[1] : "henrik"; paint(); return true; } },
      { app: "pf", k: "approve", min: 5, say: "Nothing leaves without you. Read, then send all six.", also: /^lane:/, do: async (k) => {
        if (k && k.startsWith("lane:")) { S.look = k.split(":")[1]; paint(); return false; }
        S.approved = true; for (const id of Object.keys(T.RUN)) S.told[id] = "Answered"; S.lps.push(...T.RUN.henrik.rows.map(([a, b, c]) => [a, b, c, "New"])); paint(); say("Six emails sent"); await wait(1100);
      } },
    ] },
    { hand: [
      { app: "wa", k: "talk:deniz", min: 2, say: "Your partner wrote to you in the chat. It was due before lunch.", do: () => { S.talk = "deniz"; paint(); } },
      { app: "wa", k: "photo:napkin", min: 2, say: "Startups, as photos. Open the first one.", do: () => { S.photo = "napkin"; paint(); } },
      { app: "wa", k: "name:1", also: /^name:/, min: 5, say: "Which company is it?", do: pick("napkin") },
      { app: "board", k: "new", min: 9, say: "Type it into the pipeline.", do: fill(T.READ.napkin.item, "Ask Deniz. Who is Paolo?") },
      { app: "board", k: "save", min: 0, say: "Save it.", do: save },
      { app: "wa", k: "photo:slide", min: 2, out: true, say: "One down. Open the next photo.", do: () => { S.talk = "deniz"; S.photo = "slide"; paint(); } },
      { app: "wa", k: "name:0", also: /^name:/, min: 5, say: "And this one?", do: pick("slide") },
      { app: "board", k: "new", min: 9, say: "Type it in again.", do: fill(T.READ.slide.item, "9 hospitals? Or 4?") },
      { app: "board", k: "save", min: 0, say: "Save it.", do: save },
      { app: "wa", k: "voice", min: 6, say: "Now the voice message. You play it three times.", do: async () => { for (let i = 1; i <= 30; i++) { S.heard = i / 30; const el = find(".voice i"); if (el) el.style.width = `${(i % 10 || 10) * 10}%`; await wait(70); } say("“Halden something”. Or Holden?"); } },
      { app: "wa", k: "talk:group", min: 26, say: "Then 80 messages in the group.", do: async () => { S.talk = "group"; paint(); await wait(1000); } },
    ], pf: [
      { app: "wa", k: "found", min: 0, say: "Paperfinch has read along. It asks before it adds anything.", do: () => { S.panel = "deck"; S.card = 0; paint(); } },
      ...T.DECK.map((d, i) => ({ app: "wa", k: d.yes ? "yes" : "no", also: /^(yes|no)$/, min: i % 2 ? 0 : 1, say: ["The napkin, cleaned up. Add it?", "The slide. Add it?", "It noticed you already have this one.", "It listened to the voice message too.", "This one was in the group.", "And this one?"][i], do: (k) => deck(k || (d.yes ? "yes" : "no"))() })),
      { app: "board", k: "item:voltrace", min: 0, say: "Four new startups, no typing. Have a look.", do: async () => { S.card = "voltrace"; paint(); await wait(1300); } },
    ] },
  ];

  // ── Drawing the apps ────────────────────────────────────────────────────────
  const APPS = { mail: "Mail", chat: "Chatbot", web: "Profiles", board: "Pipeline", wa: "Chats", pf: "Paperfinch" };
  const URLS = { chat: "chatbot.example", web: "people.example/search", wa: "chats.example" }; // these three live in the browser
  const appsFor = () => (S.mode === "pf" ? ["mail", "wa", "board", "pf"] : S.ch === 1 ? ["mail", "chat", "web", "wa", "board"] : ["mail", "chat", "wa", "board"]);
  const press = (k, attrs, ...kids) => h("button", { type: "button", "data-k": k, ...attrs }, ...kids);
  const fresh = (key) => { if (seen.has(key)) return ""; seen.add(key); return " fresh"; };

  function mailApp() {
    const ids = listFor(S.ch), open = S.open && T.MAILS[S.open];
    const unread = ids.filter((id) => !S.read.has(id)).length;
    const list = h("div", { class: "ml", "data-scroll": "ml" },
      h("div", { class: "ml-h" }, h("b", {}, "Inbox"), unread ? h("span", {}, `${unread} unread`) : null,
        S.mode === "pf" && S.ch === 2 && !S.approved ? press("pf-run", { class: "pfb pfb-run" }, mark(), "Handle my inbox") : null),
      ids.map((id) => {
        const m = T.MAILS[id];
        return press(`mail:${id}`, { class: `mi${S.open === id ? " on" : ""}${S.read.has(id) ? "" : " un"}${S.approved && T.RUN[id] ? " ok" : ""}` }, face(m.from),
          h("span", { class: "mi-t" }, h("span", { class: "mi-a" }, h("b", {}, name(m.from)), h("i", {}, m.t)), h("span", { class: "mi-s" }, m.subj), h("span", { class: "mi-p" }, S.told[id] ? h("em", {}, pic("check"), S.told[id]) : m.body.slice(m.body[0].length < 14 ? 1 : 0).join(" ").replace(/[{}]/g, ""))));
      }));
    if (!open) return h("div", { class: "mail" }, list, h("div", { class: "mr mr-0" }, pic("mail"), h("p", {}, unread ? `${unread} unread. Good morning.` : "Pick an email.")));
    const para = (t) => h("p", {}, t.split(/(\{[^}]+\})/).map((x) => (x[0] === "{" ? press("copyname", { class: "word" }, x.slice(1, -1)) : x)));
    const body = h("div", { class: "mr", "data-scroll": "mr" },
      h("div", { class: "mr-b" },
        h("button", { type: "button", class: "mback", on: () => { if (S.busy) return; S.open = null; paint(); } }, pic("back"), "Inbox"),
        S.mode === "hand" ? press("reply", { class: "tb" }, pic("reply"), "Reply") : null,
        S.mode === "pf" && S.ch === 0 && !S.panel ? press("pf-send", { class: "pfb" }, mark(), "Send to Paperfinch") : null),
      h("h2", {}, open.subj), h("div", { class: "mr-f" }, face(open.from), h("div", {}, h("b", {}, name(open.from)), h("span", {}, "to you")), h("i", {}, open.t)),
      open.body.map(para),
      open.file ? h("div", { class: "att" }, pic("file"), h("span", {}, h("b", {}, open.file[0]), open.file[1])) : null,
      open.list ? press("list", { class: "att att-b" }, pic("web"), h("span", {}, h("b", {}, open.list), S.exhibitor ? h("span", {}, "Reading startup ", h("span", { "data-w": "exh" }, S.exhibitor), " of 120…") : "Opens in the browser")) : null,
      S.compose ? h("div", { class: "comp" }, h("span", {}, `To ${name(open.from)}`), h("p", { "data-w": "reply", class: "caret" }, S.compose.text || "")) : null,
      S.told[S.open] === "Answered" && !S.compose ? h("div", { class: "sent" }, pic("check"), "Your answer is sent") : null);
    return h("div", { class: "mail has" }, list, body);
  }

  function chatApp() {
    const cur = step();
    return h("div", { class: "chat" }, h("div", { class: "chat-s", "data-scroll": "chat", "data-end": true },
      S.chat.length ? null : h("div", { class: "chat-0" }, h("b", {}, "What can I help with?")),
      S.chat.map((m, i) => (m.me ? h("div", { class: "cm" }, m.me) : h("div", { class: `cb${m.down ? " bad" : ""}` }, h("span", { class: "cbot", "aria-hidden": "true" }), h("div", {}, h("div", { class: "cb-t", "data-w": i === S.chat.length - 1 ? "bot" : null }, rich(m.bot)),
        m.done && i === S.chat.length - 1 && !S.busy ? h("div", { class: "cb-a" }, press("copy", { title: "Copy" }, pic("copy"), "Copy"), h("span", { class: "tup" }, pic("up")), press("down", { title: "Bad answer" }, pic("down"), "Bad answer")) : null)))),
      S.thinking ? h("div", { class: "cb" }, h("span", { class: "cbot" }), h("div", { class: "dots" }, h("i"), h("i"), h("i"))) : null),
    press("ask", { class: "chat-i" }, h("span", { "data-w": "draft", class: S.draft ? "caret" : "ph" }, S.draft || (cur && cur.k === "ask" ? "Paste and ask…" : "Ask anything")), h("span", { class: "go" }, pic("send"))));
  }

  function webApp() {
    const p = T.PROFILES[S.profile], left = T.PROFILES.length - S.profile - 1;
    return h("div", { class: "web" }, h("div", { class: "web-q" }, "“stealth” founder Europe OR Turkey", h("span", {}, "4,160 people")),
      h("div", { class: `prof${p ? fresh(`p${run}${S.profile}`) : ""}` }, h("span", { class: "prof-f", "aria-hidden": "true" }), h("div", { class: "sk" }),
        h("b", {}, p ? p[0] : "Founder, Stealth Startup"), h("i", { class: "sk2" }), h("i", { class: "sk2 s" }), p ? h("div", { class: "stamp" }, p[1]) : null),
      h("div", { class: "web-n" }, p ? `${p[2]} later. Founders found: 0` : "Open one, read everything, search the name, close it.", left > 0 || !p ? press("next", { class: "btn" }, p ? "Next profile" : "Open the first profile") : null));
  }

  function boardApp() {
    const tabs = [["deals", "Startups"], ["lps", "Fund investors"], ["kpis", "Portfolio"]];
    const head = h("div", { class: "bd-h" }, tabs.map(([v, t]) => h("button", { type: "button", class: S.view === v ? "on" : "", on: () => { if (S.busy) return; S.view = v; paint(); } }, t)), h("span", { class: "sp" }),
      S.mode === "hand" ? [(step() && /^new./.test(step().k) ? step().k === "newlp" : S.view === "lps") ? press("newlp", { class: "btn btn-s" }, pic("plus"), "New investor") : S.view === "kpis" || (step() && step().k === "newkpi") ? press("newkpi", { class: "btn btn-s" }, pic("plus"), "New row") : press("new", { class: "btn btn-s" }, pic("plus"), "New startup")] : null);
    const table = (cols, rows, w) => h("div", { class: "tbl", "data-scroll": "tbl" }, h("table", {}, h("thead", {}, h("tr", {}, cols.map((c) => h("th", {}, c)))), h("tbody", {}, rows.map((r, n) => h("tr", { class: r.some((x) => x === "") || S.busy && (w === "kpi" ? !n : n === rows.length - 1) ? "new" : "" }, r.map((x, i) => h("td", { "data-w": (w === "kpi" ? n === 0 : n === rows.length - 1) ? `${w}${i}` : null }, x)))))));
    let main;
    if (S.view === "lps") main = table(["Investor", "City", "Ticket", "Where we are"], S.lps, "lp");
    else if (S.view === "kpis") main = table(["Company", "Month", "MRR", "Runway"], S.kpis, "kpi");
    else main = h("div", { class: "cols", "data-scroll": "cols" }, T.STAGES.map((s, i) => { const xs = S.items.filter((x) => x.col === i).reverse(); return h("div", { class: `col c${i}` }, h("h3", {}, s, h("span", {}, xs.length)), xs.map(tile)); }));
    return h("div", { class: "bd" }, head, main, S.form ? form() : null, S.mode === "pf" && typeof S.card === "string" ? about(S.card) : null);
  }
  function tile(x) {
    const cls = `it${x.by ? ` by-${x.by}` : ""}${x.by ? fresh(`${run}${x.id}`) : ""}`;
    return press(`item:${x.id}`, { class: cls }, h("b", {}, x.n), h("span", {}, x.what), h("i", {}, x.city, " · ", x.round), x.by === "pf" ? h("em", {}, mark(), "Note, team and sources") : x.by === "hand" ? h("em", { class: "raw" }, "Typed by hand, not checked") : null);
  }
  function form() {
    return h("div", { class: "form" }, h("div", { class: "form-h" }, h("b", {}, "New startup"), h("span", {}, "6 fields")),
      S.form.rows.map(([k, v], i) => h("label", { class: i === S.form.at ? "at" : "" }, h("span", {}, k), h("span", { class: `fi${i === S.form.at ? " caret" : ""}`, "data-w": `f${i}` }, v))),
      press("save", { class: "btn", disabled: S.form.ready ? null : true }, "Save"));
  }
  function about(id) {
    const x = S.items.find((i) => i.id === id), f = T.FOUNDERS.find((i) => i.id === id), d = T.DECK.find((i) => i.id === id);
    const rows = f ? f.sig.map(([a, b]) => [a, b]).concat([["Way in", f.way]]) : d ? [["What", d.what], ["Checked", d.add], ["From", d.from]] : T.NOTE.rows.slice(0, 5);
    return h("div", { class: "form about" }, h("div", { class: "form-h" }, h("b", {}, x.n), h("span", {}, `${x.city} · ${x.round}`)), h("div", { class: "by" }, mark(), "Filled in by Paperfinch"), kv(rows));
  }
  const kv = (rows) => h("dl", { class: "kv" }, rows.map(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]));

  function waApp() {
    const t = T.WA[S.talk];
    const row = (id, last, n) => press(`talk:${id}`, { class: `wl${S.talk === id ? " on" : ""}` }, id === "group" ? h("span", { class: "face g" }, "🔥") : face("deniz"), h("span", {}, h("b", {}, T.WA[id].name), h("i", {}, last)), n ? h("em", {}, n) : null);
    const bubble = ([who, m]) => {
      if (m.photo) return press(`photo:${m.photo}`, { class: "wb wp" }, h("img", { src: `demo-photos/${m.photo}.jpg`, alt: { napkin: "Blurry photo of a napkin with handwriting", slide: "Blurry photo of a slide on a stage", card: "Blurry photo of a business card" }[m.photo], width: 600, height: 450 }));
      if (m.voice) return press("voice", { class: "wb voice" }, h("span", { class: "vp" }, pic("play")), h("span", { class: "vb" }, h("i", {})), h("small", {}, m.voice));
      return h("div", { class: "wb" }, who ? h("b", {}, who) : null, m);
    };
    const r = S.photo && T.READ[S.photo];
    return h("div", { class: `wa${S.panel ? " haspanel" : ""}` },
      h("div", { class: "wl-l" }, h("div", { class: "wl-h" }, "Chats"), row("deniz", "Can you clean these up…", S.mode === "hand" && S.talk !== "deniz" && !S.heard ? 6 : 0), row("group", "Kerem: in", S.mode === "hand" && S.ch === 3 && S.i < 10 ? 80 : 0)),
      h("div", { class: "wc" }, h("div", { class: "wc-h" }, S.talk === "group" ? h("span", { class: "face g" }, "🔥") : face("deniz"), h("div", {}, h("b", {}, t.name), h("span", {}, t.sub))), h("div", { class: "wc-b", "data-scroll": `wc${S.talk}`, "data-end": true }, t.msgs.map(bubble)), h("div", { class: "wc-i" }, "Type a message")),
      r ? h("div", { class: "light" }, h("img", { src: `demo-photos/${S.photo}.jpg`, alt: "The photo, larger and still blurry", width: 600, height: 450 }), h("p", {}, r.q), h("div", {}, r.names.map((n, i) => press(`name:${i}`, { class: `btn btn-w${S.wrong === i ? " wrong" : ""}` }, n)))) : null);
  }

  // ── Paperfinch ──────────────────────────────────────────────────────────────
  const tick = (done, text) => h("li", { class: done ? "ok" : "" }, done ? pic("check") : h("span", { class: "spin" }), text);
  function panel() {
    if (S.panel === "found") return h("aside", { class: "pn pn-s" }, h("div", { class: "pn-h" }, mark(), h("b", {}, "Paperfinch")), h("p", { class: "pn-t" }, "I found ", h("b", {}, "6 things"), " in your chats that look like startups. Shall we go through them?"), press("found", { class: "btn btn-pf" }, "Show me"));
    if (S.panel === "note") return h("aside", { class: "pn", "data-scroll": "pn" }, h("div", { class: "pn-h" }, mark(), h("b", {}, S.trace < 99 ? "Reading Portlane…" : "Portlane"), S.trace >= 99 ? h("span", { class: "tag" }, "In pipeline") : null),
      S.trace < 99 ? h("ul", { class: "tr" }, T.NOTE.trace.slice(0, S.trace + 1).map((t, i) => tick(i < S.trace, t)))
        : [kv(T.NOTE.rows), h("div", { class: "dr" }, h("span", {}, "Reply to Selin, ready to send"), h("p", {}, T.NOTE.reply), S.replied ? h("div", { class: "sent" }, pic("check"), "Sent") : press("pf-reply", { class: "btn btn-pf" }, "Send reply"))]);
    const d = T.DECK[S.card];
    if (!d) return h("aside", { class: "pn" }, h("div", { class: "pn-h" }, mark(), h("b", {}, "Done")), h("ul", { class: "tr" }, tick(true, `${S.yes.filter((x) => x !== "ferro").length} startups added, with notes`), tick(true, "1 photo added to a startup you had"), S.no.length ? tick(true, `${S.no.length} left out`) : null));
    return h("aside", { class: "pn" }, h("div", { class: "pn-h" }, mark(), h("b", {}, "Add this one?"), h("span", { class: "tag" }, `${S.card + 1} of ${T.DECK.length}`)),
      h("div", { class: "deck" }, h("div", { class: `deck-card${fresh(`d${run}${S.card}`)}` }, h("div", { class: "src" }, d.photo ? h("img", { src: `demo-photos/${d.photo}.jpg`, alt: "", width: 600, height: 450 }) : h("q", {}, d.quote), h("span", {}, d.from)), h("h3", {}, d.n), h("p", {}, d.what), h("p", { class: "dim" }, `${d.city} · ${d.round}`), h("p", { class: `add${d.dup ? " w" : ""}` }, d.add))),
      h("div", { class: "yn" }, press("no", { class: "btn btn-w" }, pic("x"), "No"), press("yes", { class: "btn btn-pf" }, pic("check"), d.dup ? "Yes, merge" : "Yes, add")));
  }

  function pfApp() {
    if (S.lanes) return runApp();
    if (S.ch !== 1) return h("div", { class: "pf pf-0" }, mark(), h("h2", {}, "Ask Paperfinch anything"), h("p", {}, "Scout, analyst note, due diligence, LP search, inbox."));
    return h("div", { class: "pf", "data-scroll": "pf" }, h("h2", {}, "Scout"), press("scout", { class: "pf-q" }, mark(), h("span", { "data-w": "scout", class: S.asked ? (S.founders ? "" : "caret") : "ph" }, S.asked ? S.ask : "Who should it find?"), h("span", { class: "go" }, pic("send"))),
      S.asked && !S.founders ? h("ul", { class: "tr tr-2" }, T.SCAN.map((t, i) => (i <= S.scan ? tick(i < S.scan, t) : h("li", { class: "off" }, t)))) : null,
      S.founders ? [h("div", { class: "pf-r" }, h("b", {}, "4 founders fit your fund. None has raised or announced."), S.added.size < 4 ? press("addall", { class: "btn btn-pf" }, "Add all to pipeline") : h("span", { class: "tag" }, "All in pipeline")),
        h("div", { class: "fs" }, T.FOUNDERS.map((f) => h("article", { class: `fc${fresh(`f${run}${f.id}`)}` }, h("header", {}, h("span", { class: "face", tone: f.c }, f.n.split(" ").map((x) => x[0]).join("")), h("div", {}, h("b", {}, f.n), h("span", {}, f.city))), h("p", {}, f.what), h("ul", {}, f.sig.map(([m, t]) => h("li", {}, h("i", {}, m), t))), h("p", { class: "way" }, f.way), S.added.has(f.id) ? h("span", { class: "in" }, pic("check"), "In pipeline") : press(`add:${f.id}`, { class: "btn btn-w" }, pic("plus"), "Add to pipeline"))))] : null);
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
    if (r.kind === "rows") out.push(kv(r.rows));
    if (r.kind === "kpi") out.push(h("div", { class: "kp" }, r.rows.map(([a, b, c]) => h("div", {}, h("span", {}, a), h("b", {}, b), h("i", {}, c)))));
    if (r.kind === "lp") out.push(h("div", { class: "tbl" }, h("table", {}, h("tbody", {}, r.rows.map(([a, b, c, d]) => h("tr", {}, h("td", {}, h("b", {}, a), h("small", {}, d)), h("td", {}, b), h("td", {}, c)))))));
    if (r.text) out.push(h("div", { class: "dr" }, h("span", {}, r.kind === "reply" || r.kind === "lp" ? "Reply, ready to send" : "Next"), h("p", {}, r.text)));
    return out;
  }

  // ── The frame: chapters, the two clocks, the bar with the next step ──────────
  const VIEW = { mail: mailApp, chat: chatApp, web: webApp, board: boardApp, wa: waApp, pf: pfApp };
  // Where a window opens: left, top, width and height, in parts of the desk.
  const SPOT = { mail: [1.5, 3, 80, 90], chat: [24, 9, 68, 87], web: [28, 12, 62, 80], board: [6, 8, 93, 88], wa: [8, 4, 82, 90], pf: [8, 4, 90, 92], pn: [62, 8, 37, 86] };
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
    for (const el of w.body.querySelectorAll("[data-scroll]")) keep[el.dataset.scroll] = el.scrollTop;
    w.body.replaceChildren(node);
    w.el.style.zIndex = z; w.el.classList.toggle("top", app === S.app || app === "pn");
    for (const el of w.body.querySelectorAll("[data-scroll]")) el.scrollTop = "end" in el.dataset && (app === "chat" || keep[el.dataset.scroll] === undefined) ? el.scrollHeight : keep[el.dataset.scroll] || 0;
  }
  function paint() {
    document.body.dataset.mode = S.mode;
    const unread = S.ch === 3 ? 0 : listFor(S.ch).filter((id) => !S.read.has(id) && !S.told[id]).length;
    $("dock").replaceChildren(...appsFor().map((a) => h("button", { type: "button", "data-tab": a, class: `t-${a}${S.up.includes(a) ? " up" : ""}`, "aria-label": `Open ${APPS[a]}` }, a === "pf" ? mark() : pic(a), h("span", {}, APPS[a]), a === "mail" && unread ? h("i", {}, unread) : a === "wa" && S.ch === 3 && S.mode === "hand" && S.i < 1 ? h("i", {}, 6) : null)));
    for (const [a, w] of Object.entries(WIN)) if (a === "pn" ? !panelUp() : !S.up.includes(a)) w.el.hidden = true;
    S.up.forEach((a, i) => draw(a, VIEW[a](), i + 1));
    if (panelUp()) draw("pn", panel(), 20);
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
    t.replaceChildren(h("span", { class: `ni t-${app}` }, app === "pf" ? mark() : pic(app)), h("span", {}, h("b", {}, who), text)); t.classList.add("on");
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
  function beat() { clearTimeout(beatT); if (!auto) return; const s = step(); beatT = setTimeout(guard(() => auto && !S.busy && !S.veil && act(false)), calm ? 300 : 700 + (s ? s.say.length * 16 : 0)); }

  async function skip() {
    if (S.mode !== "hand" || S.veil) return;
    clearTimeout(beatT);
    tally().min = total(S.ch, "hand"); clocks(); finish();
  }
  function finish() {
    run++; S.busy = false; $("pointer").hidden = true;
    tally().min = total(S.ch, S.mode);
    veil(S.mode === "hand" ? "rewind" : S.ch === 3 ? "end" : "next");
  }

  // ── Full screens in between ─────────────────────────────────────────────────
  let veilT;
  function veil(kind) {
    S.veil = kind; paint();
    const box = $("veil"), c = T.CHAPTERS[S.ch], a = score[S.ch].hand, hand = total(S.ch, "hand"), pf = total(S.ch, "pf");
    const main = (text, fn, cls = "btn btn-big") => { const b = h("button", { type: "button", class: cls, id: "veil-go", on: fn }, text); return b; };
    let kids;
    if (kind === "rewind") {
      const from = whole("hand", S.ch) + hand, digits = h("div", { class: "big" }, clock(from));
      const back = async () => {
        clearTimeout(veilT); b.disabled = true; box.classList.add("back");
        const to = whole("pf", S.ch), t0 = performance.now(), ms = calm ? 1 : 900;
        await new Promise((ok) => { const f = (t) => { const p = Math.min(1, (t - t0) / ms); digits.textContent = clock(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
        lift(() => scene(S.ch, "pf"));
      };
      const b = main("Rewind", back);
      b.prepend(pic("rewind"));
      kids = [h("p", { class: "eye" }, `${c.name}, by hand`), digits, h("h2", {}, `${span(hand)} gone.`), h("p", { class: "got" }, c.got, "."), a.clicks > 3 ? h("p", { class: "dim" }, `You clicked ${a.clicks} times${a.moves ? `, changed apps ${a.moves} times` : ""} and typed ${a.chars.toLocaleString("en")} characters.`) : null, b, h("p", { class: "dim" }, "Now the same thing with Paperfinch.")];
    } else if (kind === "next") {
      const b = main(`Next: ${T.CHAPTERS[S.ch + 1].name.toLowerCase()}`, () => { clearTimeout(veilT); lift(() => scene(S.ch + 1, "hand")); });
      kids = [h("p", { class: "eye" }, `${c.name}, with Paperfinch`), h("div", { class: "vs" }, race("By hand", hand, hand), race("Paperfinch", pf, hand)), h("h2", {}, `${span(hand - pf)} back.`), h("p", { class: "got" }, c.pfgot, "."), b];
    } else kids = end();
    box.replaceChildren(h("div", { class: `veil-b v-${kind}` }, kids)); box.hidden = false; box.className = `veil ${kind}`;
    const b = $("veil-go"); if (b) b.focus({ preventScroll: true });
    if (auto && kind !== "end") veilT = setTimeout(() => S.veil === kind && $("veil-go").click(), 2600);
    if (kind === "end") auto = false;
  }
  function lift(fn) { const box = $("veil"); box.classList.add("off"); setTimeout(() => { box.hidden = true; box.className = "veil"; box.replaceChildren(); fn(); beat(); }, calm ? 0 : 260); }
  function race(label, min, max) { const i = h("i", {}); i.style.width = `${Math.max(1.2, (min / max) * 100)}%`; return h("div", { class: label === "Paperfinch" ? "r-pf" : "r-hand" }, h("span", {}, label), h("div", {}, i), h("b", {}, span(min))); }

  function end() {
    const hand = whole("hand"), pf = whole("pf"), saved = hand - pf, most = Math.max(...T.CHAPTERS.map((_, i) => total(i, "hand")));
    const mine = score.reduce((n, s) => ({ hc: n.hc + (s.hand ? s.hand.clicks : 0), pc: n.pc + (s.pf ? s.pf.clicks : 0), mv: n.mv + (s.hand ? s.hand.moves : 0), ch: n.ch + (s.hand ? s.hand.chars : 0) }), { hc: 0, pc: 0, mv: 0, ch: 0 });
    const team = h("input", { type: "range", min: 1, max: 12, value: 3, id: "team", "aria-label": "People on your team" }), days = h("input", { type: "range", min: 1, max: 5, value: 1, id: "days", "aria-label": "Days like this each week" });
    const nt = h("b", {}), nd = h("b", {}), out = h("div", { class: "sum" });
    const sum = () => { const w = (saved / 60) * team.value * days.value; nt.textContent = team.value; nd.textContent = days.value; out.replaceChildren(h("b", {}, `${Math.round(w)} hours`), h("span", {}, w < 38 ? "back every week." : `back every week. Like ${Math.max(1, Math.round(w / 40))} more ${Math.round(w / 40) > 1 ? "people" : "person"} on the team.`)); };
    team.addEventListener("input", sum); days.addEventListener("input", sum); sum();
    return [
      h("p", { class: "eye" }, "The same Monday, twice"),
      h("h2", { class: "end-h" }, "Done at ", h("span", {}, clock(pf)), ".", h("br"), "By hand, at ", h("s", {}, clock(hand)), ", without lunch."),
      h("div", { class: "vs" }, T.CHAPTERS.map((c, i) => h("div", { class: "vr" }, h("span", {}, c.name), h("div", {}, race("By hand", total(i, "hand"), most), race("Paperfinch", total(i, "pf"), most))))),
      mine.hc > 12 ? h("p", { class: "dim" }, `By hand you clicked ${mine.hc} times, changed apps ${mine.mv} times and typed ${mine.ch.toLocaleString("en")} characters. With Paperfinch: ${mine.pc} clicks.`) : null,
      h("div", { class: "calc" }, h("label", {}, h("span", {}, "People on your team ", nt), team), h("label", {}, h("span", {}, "Days like this for each, per week ", nd), days), out),
      h("div", { class: "end-a" }, h("a", { class: "btn btn-big", href: CALL, target: "_blank", rel: "noopener", id: "veil-go" }, "Get this for your fund"), h("button", { type: "button", class: "btn btn-t", on: () => lift(() => { for (const s of score) s.hand = s.pf = null; scene(0, "hand"); }) }, "Once more"), h("a", { class: "btn btn-t", href: "./" }, "Free startup data")),
      h("p", { class: "tiny" }, "Every company and person here is made up. The minutes are our estimates of how long each step takes at a fund; the clicks and characters are your own."),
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
  $("intro-hand").textContent = clock(whole("hand")); $("intro-pf").textContent = clock(whole("pf"));
  const q = /^#(\d)(pf)?$/.exec(location.hash); // demo.html#3 opens the third chapter
  if (q && T.CHAPTERS[q[1] - 1]) { start(false); scene(q[1] - 1, q[2] || "hand"); }
})();
