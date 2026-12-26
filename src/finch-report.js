// The Finch 1.5 cost report (docs/finch-1.5-benchmark.pdf): every number in it is worked
// out here from the prices and workloads below. `node scripts/finch-report.js` draws it.
const FINCH = 0.235; // the average Finch action, USD: Paperfinch's own estimate of its running cost
const ACTIONS = 1000; // a month, to share out the monthly plans
const FEE = 0.01; // per web search, the price of the built-in search of OpenAI and Anthropic

// USD per million tokens, list prices, December 2026. `again` is text the model has read before
// (cached), `first` is text it reads for the first time and keeps (a cache write).
const MODELS = [
  { id: 'Sol', name: 'GPT-6.2 Sol', by: 'OpenAI', in: 2, first: 2.5, again: 0.1, out: 10 },
  { id: 'Opus', name: 'Claude Opus 5.6', by: 'Anthropic', in: 4, first: 5, again: 0.2, out: 20 },
  { id: 'Astra', name: 'GPT-6.3 Astra', by: 'OpenAI', in: 8, first: 10, again: 0.4, out: 40 },
];
// Dearer for requests of more than 100,000 tokens.
const SMALL = { id: 'Haiku', name: 'Claude Haiku 5.5', first: 0.125, again: 0.01, out: 0.5, long: { over: 100, first: 0.625, again: 0.05, out: 2.5 } };
const TOOLS = [{ id: 'n8n', plan: 22 }, { id: 'Zapier', plan: 129 }];
// Thousand tokens.
const RULES = 10; // instructions, the fund's rules, the fields of the record
const RESULT = 3; // what one search brings back
const THINK = 0.75; // what the model writes for each search
// Ten everyday actions. Thousand tokens: `doc` is what comes in, `note` what is written at the end.
const JOBS = [
  { id: 'excel', name: 'Excel list of 100 startups', rows: 100, doc: 0.1, note: 0.25, searches: 1, audio: 0 }, // each row by itself, with one search
  { id: 'image', name: 'WhatsApp screenshot', doc: 2, note: 2, searches: 35, audio: 0 },
  { id: 'voice', name: 'WhatsApp voice note', doc: 1, note: 2, searches: 35, audio: 3 * 0.006 }, // 3 minutes
  { id: 'link', name: 'Shared LinkedIn post', doc: 1, note: 2, searches: 35, audio: 0 },
  { id: 'deck', name: 'Email with a 50-page deck', doc: 100, note: 2, searches: 35, audio: 0 }, // 2,000 tokens a page
  { id: 'scout', name: 'Scouting for a new startup', doc: 0, note: 2, searches: 40, audio: 0 },
  { id: 'lp', name: 'LP lead', doc: 1, note: 2, searches: 35, audio: 0 },
  { id: 'brief', name: 'Brief for a partner meeting', doc: 5, note: 3, searches: 35, audio: 0 },
  { id: 'call', name: 'Recorded call, 45 minutes', doc: 9, note: 3, searches: 0, audio: 45 * 0.006 },
  { id: 'update', name: 'Founder’s monthly update', doc: 3, note: 1, searches: 0, audio: 0 },
];

/** One job, step by step: at each step the model reads what is new and re-reads all that came before. */
function run(model, job, { searches = job.searches, together = 1, fee = FEE, cache = true } = {}) {
  // In a list the instructions are read once and then only read again, row after row.
  const n = job.rows || 1;
  let left = searches; let fresh = job.rows ? job.doc : RULES + job.doc; let before = job.rows ? RULES : 0;
  const bill = { first: 0, again: 0, written: 0, search: searches * fee, audio: job.audio };
  for (let done = false; !done;) {
    const p = model.long && before + fresh > model.long.over ? model.long : model;
    const now = Math.min(together, left);
    done = now === 0;
    const out = done ? job.note : now * THINK;
    bill.first += (fresh * (cache ? p.first : p.in)) / 1000;
    bill.again += (before * (cache ? p.again : p.in)) / 1000;
    bill.written += (out * p.out) / 1000;
    before += fresh;
    fresh = now * RESULT + out;
    left -= now;
  }
  for (const k of ['first', 'again', 'written', 'search']) bill[k] *= n;
  return { ...bill, usd: bill.first + bill.again + bill.written + bill.search + bill.audio };
}
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const share = (tool) => tool.plan / ACTIONS;
/** The average of the four jobs with one tool and one model, plan included. */
const average = (tool, model, how) => mean(JOBS.map((job) => run(model, job, how).usd)) + share(tool);

const job = (id) => JOBS.find((j) => j.id === id);

function numbers() {
  const [n8n] = TOOLS; const [sol] = MODELS;
  const rows = TOOLS.flatMap((tool) => MODELS.map((model) => {
    const usd = average(tool, model);
    return { name: `${tool.id} + ${model.id}`, tool, model, usd, times: usd / FINCH };
  })).sort((a, b) => a.usd - b.usd);
  const what = (how, model = sol) => { const usd = average(n8n, model, how); return { usd, times: usd / FINCH }; };
  // Search and one opened page at a separate search service: 3 credits at $99 for 100,000.
  const cheap = 3 * 0.00099;
  const all = (job) => job.searches * (job.rows || 1);
  const heavy = JOBS.filter((job) => all(job) > 10);
  const light = JOBS.filter((job) => all(job) <= 10);
  const sum = (jobs) => jobs.reduce((a, job) => a + run(sol, job).usd, 0);
  return {
    rows, low: rows[0], top: rows[rows.length - 1], heavy, light,
    wins: rows.filter((r) => r.usd > FINCH).length,
    searching: sum(heavy) / sum(JOBS), // share of the bill
    light5: run(sol, job('voice'), { searches: 5 }).usd + share(n8n), // a message that is saved, hardly researched
    tuned: {
      together: what({ together: 5 }), cheap: what({ fee: cheap }), small: what({}, SMALL),
      allThree: what({ together: 5, fee: cheap }, SMALL), plain: what({ cache: false }),
    },
  };
}

const money = (n) => (n >= 100 ? `$${Math.round(n).toLocaleString('en-US')}` : `$${n.toFixed(2)}`);
const FIN = `$${FINCH.toFixed(3)}`;
const times = (n) => `${n.toFixed(1)}×`;
const PAGES = 8;

const page = (n, label, body, cls = '') => `<section>
<header><b class="logo"><svg viewBox="0 0 12 14"><path d="M0 0h8l4 4v10H0z"/></svg>Paperfinch</b><span class="v">Finch 1.5</span><span class="m r">${label}</span></header>
<main class="${cls}">${body}</main>
<footer class="m"><a href="https://paperfinch.io/">paperfinch.io</a><span>Cost simulation &nbsp;/&nbsp; Dec 2026</span><span>${n} / ${PAGES}</span></footer></section>`;
const head = (kick, title, lead) => `<p class="m k">${kick}</p><h1>${title}</h1><p class="lead">${lead}</p>`;
const link = (url, t) => `<a href="${url}">${t}</a>`;
const table = (cls, heads, rows) => `<table class="${cls}"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const step = (n, t) => `<div><b>${n}</b><p>${t}</p></div>`;

function html(fonts = {}) {
  const N = numbers();
  const { low, top, tuned } = N;
  const [n8n, zapier] = TOOLS; const [sol, opus, astra] = MODELS;
  const max = top.usd;
  const bar = ([name, usd, note, me]) => `<div class="bar${me ? ' me' : ''}"><span>${name}</span><i><u style="width:${(usd / max) * 100}%"></u></i><b>${me ? FIN : money(usd)}</b><em>${note}</em></div>`;
  // What one action costs with each model.
  const three = (id) => table('num bill plainlast', ['The whole list, built with n8n', 'Cost'], MODELS.map((m) => [m.name, money(run(m, job(id)).usd + share(n8n))]));

  const p1 = page(1, 'The result', `${head('Cost benchmark &nbsp;/&nbsp; Venture funds', `The average action costs<br><span class="blue">${FIN} with Finch 1.5</span>`, 'An action is one piece of work that a fund hands over: push an Excel list to the pipeline, save a WhatsApp voice note as a deal, read a deck, scout for a startup. Most of them need 35 web searches or more.')}
<div class="big"><div><b class="blue">${times(low.times)}</b><strong>the smallest gap</strong><p>${low.name}, the cheapest workflow we priced: ${money(low.usd)} for the average action.</p></div>
<div><b>${times(top.times)}</b><strong>the largest gap</strong><p>${top.name}, the most expensive one: ${money(top.usd)}.</p></div>
<div><b>${N.wins} of ${N.rows.length}</b><strong>workflows cost more than Finch</strong><p>Two automation tools, three leading AI models.</p></div></div>
<h2>Cost of the average action</h2><p class="sub">Ten everyday actions, each counted once. The last column compares with Finch.</p>
<div class="bars">${[['Finch 1.5', FINCH, '', true], ...N.rows.map((r) => [r.name, r.usd, times(r.times)])].map(bar).join('')}</div>
<div class="cols"><div class="box"><h3>What we measured</h3><p>What it costs to get the work done and saved: reading what came in, searching the web when needed, writing the record and pushing it to the pipeline.</p></div>
<div class="box"><h3>Why the gap is so wide</h3><p>Most actions need the web. Each search costs extra, and at each step a general AI model reads again all that it has found so far.</p></div></div>
<p class="small"><b>What the numbers are.</b> Running costs, not subscription prices. Finch: Paperfinch’s own estimate. The others: calculated from list prices. Quality was not compared.</p>`);

  const act = (id, what, does) => { const j = job(id); return [`<b>${what}</b>`, does, j.searches ? `${j.searches * (j.rows || 1)}` : 'None']; };
  const p2 = page(2, 'What we measured', `${head('Ten actions', 'What a fund hands over<br>in a normal week', 'Five actions bring new names into the pipeline. The other five find, prepare and update.')}
<h2>Fill the pipeline</h2>
${table('acts', ['Action', 'What happens', 'Searches'], [
    act('excel', 'Excel list of 100 startups', 'Look up each company, fill the gaps, skip the ones the fund has, push the rest.'),
    act('image', 'WhatsApp screenshot', 'Read the picture, find and research the company, save the deal.'),
    act('voice', 'WhatsApp voice note', 'Turn three minutes of talk into text, research the company, save the deal.'),
    act('link', 'Shared LinkedIn post', 'Read the copied post, find and research the company, save the deal.'),
    act('deck', 'Email with a 50-page deck', 'Read every page, check the claims, save the deal with sources.'),
  ])}
<h2>Find, prepare, update</h2>
${table('acts', ['Action', 'What happens', 'Searches'], [
    act('scout', 'Scouting', 'Find a company that fits the thesis and research it.'),
    act('lp', 'LP lead', 'Find out what they invest in and who knows them, add them to the board.'),
    act('brief', 'Brief for a partner meeting', 'Collect what is known, look for news and rivals, write one page.'),
    act('call', 'Recorded call, 45 minutes', 'Turn it into text, write the notes and the next steps.'),
    act('update', 'Founder’s monthly update', 'Read the email, change the numbers in the record.'),
  ])}
<div class="box gap"><h3>How we get to one number</h3><p>We price each action, add the ten and divide by ten. A fund that searches more pays more than this average. A fund that only saves messages, without research, pays less.</p></div>`);

  const p3 = page(3, 'All prices', `${head('Ten actions, three AI models', 'Without research, cents.<br>With research, dollars.', 'Each number is one action in a workflow built with n8n. Zapier adds 11 cents to each.')}
<table class="grid"><thead><tr><th></th>${MODELS.map((m) => `<th>${m.name}</th>`).join('')}</tr></thead><tbody>
${[...JOBS].sort((a, b) => run(sol, a).usd - run(sol, b).usd).map((j) => `<tr><td>${j.name}</td>${MODELS.map((m) => `<td>${money(run(m, j).usd + share(n8n))}</td>`).join('')}</tr>`).join('')}
<tr class="sumrow"><td>Average action</td>${MODELS.map((m) => `<td><b>${money(average(n8n, m))}</b></td>`).join('')}</tr>
<tr class="me"><td>Finch 1.5, average action</td><td colspan="3"><b>${FIN}</b></td></tr></tbody></table>
<div class="big two"><div><b>${Math.round(N.searching * 100)}%</b><strong>of the bill is work with web search</strong><p>With ${low.name}, the eight actions that search the web make up ${Math.round(N.searching * 100)}% of the cost.</p></div>
<div><b>${money(35 * FEE)}</b><strong>for 35 searches alone</strong><p>OpenAI and Anthropic charge $10 for 1,000 web searches. The text that comes back is charged on top.</p></div></div>
<h2>What this shows</h2>
<ul class="plain"><li><b>The model matters more than the tool.</b> Moving from Zapier to n8n saves ${Math.round(((zapier.plan - n8n.plan) / ACTIONS) * 100)} cents an action. Moving from Astra to Sol saves ${money(average(n8n, astra) - average(n8n, sol))}.</li>
<li><b>Lists and long decks are the most expensive things to send.</b> A list needs a search for each startup. A deck is carried through every search that follows.</li></ul>
<p class="small"><b>The names.</b> n8n and Zapier connect apps to each other. Sol and Astra are AI models from OpenAI, Opus is one from Anthropic.</p>`);

  const p4 = page(4, 'Scenario 1', `${head('Scenario 1 &nbsp;/&nbsp; Excel, made-up list', '100 startups in one file', 'An accelerator sends its new class as an Excel file on Friday evening. The fund wants all of it in the pipeline, without doubles.')}
<div class="steps">${step('100', 'rows in the file')}${step('3', 'are in the file twice')}${step('12', 'are already in the pipeline, their records get the new facts')}${step('85', 'new startups are pushed')}</div>
<h2>What a good result looks like</h2>
${table('t2 wide2', ['In the file', 'In the pipeline', 'Why'], [
    ['“Fintech / AI / B2B”', '<b>Fintech</b>', 'The fund uses one sector for each startup.'],
    ['“raising 500”', '<b>Open question</b>', '500 thousand or 500 million, and in which currency?'],
    ['“Lumo” and “Lumo Labs”', '<b>One record</b>', 'The same website in both rows.'],
    ['No website', '<b>Found for 6 of 9</b>', 'One web search each. The other 3 are marked for a check.'],
  ])}
<h2>What it costs</h2>
<p class="sub">One search for each startup, 100 in all.</p>
${three('excel')}
<div class="cols"><div class="box"><h3>${Math.round(run(sol, job('excel')).usd)} cents a startup, at best</h3><p>With GPT-6.2 Sol the searches alone cost ${money(run(sol, job('excel')).search)}. The rest is reading what they bring back and filling the fields.</p></div>
<div class="box"><h3>Then somebody asks: which ones are good?</h3><p>Researching the 85 new startups with 40 searches each costs another ${money(85 * run(sol, job('scout')).usd)} with Sol.</p></div></div>`);

  const p5 = page(5, 'Scenario 2', `${head('Scenario 2 &nbsp;/&nbsp; WhatsApp, made-up company', 'A picture and a voice note', 'A partner leaves a dinner at 11 at night, sends a photo of a slide and talks into the phone on the way home.')}
<div class="quote"><p class="m">Voice note</p><blockquote>“Met the founder of Kelvio tonight. Heat pumps for bakeries, they reuse the oven heat. Two bakery chains are testing it. Raising one and a half, wants a lead. Look at them before Thursday.”</blockquote></div>
<div class="quote amber"><p class="m">Photo of a slide</p><blockquote>Kelvio. 2 pilots, 14 bakeries. Seed round: €1.5m.</blockquote></div>
<h2>What goes into the pipeline</h2>
${table('t2 wide2', ['Question', 'In the record', 'Where it comes from'], [
    ['Which company?', '<b>Kelvio, heat pumps</b>', 'Web search. Another Kelvio sells software.'],
    ['How big is the round?', '<b>€1.5m seed</b>', 'The photo. The voice note gives no currency.'],
    ['Customers?', '<b>2 pilots, 14 bakeries</b>', 'The photo. Whether they pay: ask.'],
    ['Next step', '<b>Look before Thursday</b>', 'The voice note.'],
  ])}
<h2>What it costs</h2>
${table('num t6', ['One action, built with n8n', ...MODELS.map((m) => m.name)], ['voice', 'image'].map((id) => [job(id).name, ...MODELS.map((m) => money(run(m, job(id)).usd + share(n8n)))]))}
<div class="box gap"><h3>One deal, not two</h3><p>Each message sets off its own 35 searches. The photo and the voice note arrive as two messages. A simple workflow makes two deals out of them. The record should be one, with both files attached.</p></div>`);

  const d = run(sol, job('deck'));
  const p6 = page(6, 'Scenario 3', `${head('Scenario 3 &nbsp;/&nbsp; Email, made-up company', 'A 50-page deck by email', 'DocketBay helps factories buy spare parts. A scout forwards the deck on Monday morning. By the partner meeting, somebody has to know what is true in it.')}
<h2>What goes into the pipeline</h2>
${table('t2 wide2', ['Question', 'In the record', 'Where it comes from'], [
    ['How much do buyers spend?', '<b>$120,000 a month</b>', 'Slide 8.'],
    ['What does the startup earn?', '<b>At most $6,000 a month</b>', 'Slide 11: it keeps 5% of each order.'],
    ['Yearly recurring revenue?', '<b>Left empty</b>', 'Slide 8: one month of orders times 12.'],
    ['Who else does this?', '<b>Three rivals</b>', 'Web search. The deck names only one.'],
    ['What to do next?', '<b>Ask for fee invoices</b>', 'Three months, before the meeting.'],
  ])}
<h2>What it costs</h2><p class="sub">The bill with GPT-6.2 Sol, the cheapest of the three models.</p>
${table('num bill', ['', 'Cost'], [
    ['Reading the deck and the search results', money(d.first)],
    ['Reading all of it again at each new step', money(d.again)],
    [`${job('deck').searches} web searches`, money(d.search)],
    ['Thinking and writing the record', money(d.written)],
    ['Share of the n8n plan', money(share(n8n))],
    ['<b>One deck</b>', `<b>${money(d.usd + share(n8n))}</b>`],
  ])}
<div class="box blueb gap"><h3>The most expensive single company</h3><p>With Claude Opus 5.6 the same deck costs ${money(run(opus, job('deck')).usd + share(n8n))}, with GPT-6.3 Astra ${money(run(astra, job('deck')).usd + share(n8n))}. A third of the Sol bill is for text that the model has already read.</p></div>`);

  const bill = (r, k) => k * (r.usd - share(r.tool)) + r.tool.plan;
  const p7 = page(7, 'What changes the result', `${head('A month, and ways to save', 'What does a fund pay<br>in a month?', 'The table uses the average action, so all ten kinds appear equally often.')}
${table('num t6', ['Actions a month', 'Finch 1.5', low.name, top.name], [100, 300, 500, 1000].map((k) => [k.toLocaleString('en-US'), `<b class="blue">${money(k * FINCH)}</b>`, money(bill(low, k)), money(bill(top, k))]))}
<h2>Can your own workflow get cheaper?</h2><p class="sub">Yes. We took ${low.name} and tried the usual ways to save.</p>
${table('num t7', ['What we changed', 'Average action', 'vs. Finch'], [
    ['<b>As in this report</b>', money(low.usd), times(low.times)],
    ['<b>Five searches at a time</b><br>Fewer steps, so less text is read again', money(tuned.together.usd), times(tuned.together.times)],
    ['<b>A cheaper search service</b><br>Firecrawl in place of the built-in search', money(tuned.cheap.usd), times(tuned.cheap.times)],
    ['<b>A small model</b><br>Claude Haiku 5.5, less capable than the three others', money(tuned.small.usd), times(tuned.small.times)],
    ['<b>All three together</b>', money(tuned.allThree.usd), times(tuned.allThree.times)],
    ['<b>A simple build</b><br>Without the discount for text that is read again', money(tuned.plain.usd), times(tuned.plain.times)],
  ])}
<div class="cols"><div class="box"><h3>Where the gap nearly closes</h3><p>A small model with cheap search, tuned well, costs ${money(tuned.allThree.usd)}. If its records are good enough for the fund, cost is no reason to change.</p></div>
<div class="box"><h3>Where there is no gap</h3><p>A WhatsApp voice note that is only saved, with 5 searches in place of 35, costs ${money(N.light5)} with ${low.name}. That is close to Finch’s average.</p></div></div>
<p class="small">Not in these numbers: the hours to build a workflow and repair it, and the subscription to Paperfinch.</p>`, 'mid');

  const u = run(sol, job('scout'));
  const p8 = page(8, 'How we calculated', `${head('Check it yourself', 'How we calculated', 'The cost of an action is what the model reads and writes, plus the searches, plus a share of the monthly plan.')}
<div class="cols"><div><h2>1. Size of the work</h2>
${table('num bill', ['', 'Tokens'], [['Instructions and the fund’s rules', '10,000'], ['50-page deck', '100,000'], ['One row of the Excel list', '350'], ['45-minute call', '9,000'], ['One search result', '3,000'], ['Written for each search', '750'], ['One finished record', '1,000 to 3,000']])}</div>
<div><h2>2. Prices for a million tokens</h2>
${table('num t8', ['', 'New', 'Again', 'Written'], MODELS.map((x) => [link(x.by === 'OpenAI' ? 'https://developers.openai.com/api/docs/pricing' : 'https://platform.claude.com/docs/en/about-claude/pricing', x.name), `$${x.first.toFixed(2)}`, `$${x.again.toFixed(2)}`, `$${x.out}`]))}
<p class="small">“New” is text read for the first time. “Again” is the lower price for text the model has read before. A token is about three quarters of an English word.</p></div></div>
<h2>3. Searches and plans</h2>
<p>Web search $10 for 1,000 (${link('https://developers.openai.com/api/docs/pricing', 'OpenAI')}, ${link('https://platform.claude.com/docs/en/about-claude/pricing', 'Anthropic')}). Voice $0.006 a minute. ${link('https://n8n.io/pricing/', 'n8n Starter')} $22 and ${link('https://zapier.com/pricing', 'Zapier Pro')} $129 a month, shared by 1,000 actions. ${link('https://www.firecrawl.dev/pricing', 'Firecrawl')} on page 7: $99 for 100,000 credits, 3 a search.</p>
<div class="box dark"><p class="m">Example: scouting with GPT-6.2 Sol, before the monthly plan</p>
<div class="sum"><span><b>${money(u.first)}</b>new text</span><em>+</em><span><b>${money(u.again)}</b>read again</span><em>+</em><span><b>${money(u.written)}</b>written</span><em>+</em><span><b>${money(u.search)}</b>${job('scout').searches} searches</span><em>=</em><span><b>${money(u.usd)}</b>one action</span></div></div>
<h2>4. What to keep in mind</h2>
<ul><li><b>Finch.</b> ${FIN} is Paperfinch’s own estimate of what an average action costs to run. It is not the price of a subscription.</li>
<li><b>The other six.</b> We calculated them, we did not run them. Searches and the rows of a list run inside the action, so they use no extra n8n runs or Zapier tasks.</li>
<li><b>The mix.</b> We chose the ten actions and their size. Another mix gives another average.</li></ul>
<div class="box blueb gap"><h3>Test it on your own work</h3><p>Cost is half of the question. For the other half, give Finch and your own workflow the same 100 messages and files, and let two analysts judge the records without knowing who wrote them.</p></div>`, 'tight');

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Finch 1.5 | What the average action costs</title><style>
@font-face{font-family:G;src:url(${fonts.sans});font-weight:400 700}@font-face{font-family:M;src:url(${fonts.mono});font-weight:400 700}
@page{size:890px 1258px;margin:0}*{margin:0;box-sizing:border-box}body{font:400 16px/1.5 G,sans-serif;color:#111318;letter-spacing:-.008em;-webkit-print-color-adjust:exact}
section{position:relative;width:890px;height:1258px;padding:40px 56px 0 64px;background:#f8f7f3;border-left:10px solid #1a24a8;break-after:page;overflow:hidden}section:last-child{break-after:auto}
section:after{content:"";position:absolute;right:0;top:0;border:18px solid;border-color:#101a7a #101a7a #9aa3ff #9aa3ff}
header{display:flex;align-items:center;gap:12px;padding-bottom:20px;border-bottom:1px solid #d5d2c9}.logo{font-size:21px;font-weight:700;letter-spacing:-.03em;display:flex;gap:8px;align-items:center}.logo svg{width:15px;fill:#4654f5}.v{color:#4654f5;border-left:1px solid #d5d2c9;padding-left:12px}.r{margin-left:auto;padding-right:24px}
.m{font:400 12px/1.4 M,monospace;letter-spacing:.02em;color:#4b4a46}.k{color:#3a47e0}
main{padding-top:30px}h1{font-size:43px;line-height:1.08;letter-spacing:-.04em;font-weight:600;margin:8px 0 12px}.blue{color:#3a47e0}.lead{font-size:18.5px;line-height:1.45;color:#33343a;margin-bottom:24px}
h2{font-size:21px;font-weight:600;letter-spacing:-.025em;margin:26px 0 8px}h3{font-size:17px;font-weight:600;letter-spacing:-.02em;margin-bottom:4px}.sub{color:#4b4a46;margin-bottom:10px}.small{font-size:14.5px;line-height:1.45;color:#4b4a46;margin-top:14px}.small b{color:#111318}.gap{margin-top:20px}
a{color:#3a47e0;text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px}footer a{color:inherit;text-decoration:none}
footer{position:absolute;left:64px;right:56px;bottom:26px;border-top:1px solid #d5d2c9;padding-top:12px;display:flex;justify-content:space-between}
.big{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.big div{border-top:2px solid #111318;padding-top:10px}.big b{display:block;font-size:46px;line-height:1.1;letter-spacing:-.05em;font-weight:600}.big strong{font-weight:600;display:block;margin:2px 0 4px}.big p{font-size:14.5px;line-height:1.45;color:#4b4a46}
.bar{display:grid;grid-template-columns:130px 1fr 66px 48px;align-items:center;gap:12px;height:30px}.bar i{height:14px;display:flex;gap:2px}.bar u{background:#a9a79f;border-radius:0 4px 4px 0}.bar.me u{background:#4654f5}.bar b{font-weight:600;text-align:right;font-variant-numeric:tabular-nums}.bar em{font-style:normal;color:#4b4a46;text-align:right}.bar.me span{font-weight:600}
.bar.two{grid-template-columns:130px 1fr 66px}.bar.two u{background:#4654f5;border-radius:0}.bar.two s{background:#c3c0b6;border-radius:0 4px 4px 0}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}.box{background:#eeece4;padding:16px 20px;font-size:15.5px}.box.dark{background:#111318;color:#e6e6ea;margin-top:20px}.box.dark .m{color:#a9b0ff}.box.dark h3{color:#fff}.box.blueb{background:#e4e7ff}.card{border-top:2px solid #111318;padding-top:12px}.card p+p,.card h3+p{margin-top:6px}.card h3{margin-top:4px;font-size:19px}
.quote{background:#e4e7ff;border-top:2px solid #4654f5;padding:16px 20px}.quote blockquote{font-size:21px;line-height:1.42;letter-spacing:-.02em;margin:8px 0 0}
table{width:100%;border-collapse:collapse;font-size:15.5px}th{text-align:left;font-weight:400;font-size:14px;color:#4b4a46;padding:8px 10px 8px 0;border-bottom:1px solid #111318}td{padding:11px 10px 11px 0;border-bottom:1px solid #d5d2c9;vertical-align:top}td b{font-weight:600}
.t2 td:nth-child(1){width:235px}.t2 td:nth-child(2){width:175px}.t5 td:nth-child(2),.t5 th:nth-child(2){text-align:right;padding-right:36px;width:110px}.t5 td{padding:8px 0}.t8 td:nth-child(1){width:235px}.t8 td:nth-child(3){width:165px}.num td{padding:8px 0}.num td:nth-last-child(-n+2),.num th:nth-last-child(-n+2){text-align:right;padding-right:0;font-variant-numeric:tabular-nums}.t7 td:first-child{width:120px}.t7 td{padding:6px 0}.tight h2{margin:18px 0 4px}.tight .cols{margin-top:0}.tight .lead{margin-bottom:12px}.tight .box{margin-top:16px;padding:12px 20px}.tight .small{margin-top:8px}
.grid th{text-align:right;vertical-align:bottom;padding-right:14px;font-size:13.5px}.grid th b{display:block;color:#111318;font-size:16px;font-weight:600}.grid td{text-align:right;padding:7px 14px 7px 0;line-height:1.3;font-variant-numeric:tabular-nums;border-bottom-color:#e2dfd6}.grid td:first-child{text-align:left;padding-left:12px;vertical-align:middle}.grid small{font-size:13.5px;color:#4b4a46;margin-right:10px}.grid .x{display:inline-block;width:48px;margin:0}.grid .me td{background:#e4e7ff;color:#2b37c8;font-weight:600;padding-top:9px;padding-bottom:9px}.grid .no{background:#ffe3a6}
.split{display:flex;gap:2px;height:26px;margin:14px 0 10px}.g{background:#c3c0b6}.l{background:#9aa3ff}.b{background:#4654f5}.keys{display:flex;gap:26px;font-size:14.5px;margin-top:8px}.keys i{display:inline-block;width:10px;height:10px;margin-right:7px}
.dots{background:#101a7a;padding:18px 20px 8px;display:grid;grid-template-rows:repeat(15,1fr);grid-auto-flow:column;gap:3px;height:176px}.dots i,.keys.on i{display:block}.a{background:#fff}.h{background:#ffc24d}.p{background:#8f99ff}.q{background:#4e5bd8}.keys.on{background:#101a7a;color:#fff;margin:0;padding:8px 20px 16px;justify-content:space-between}.keys.on i{display:inline-block}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-top:22px}.steps div{border-top:2px solid #4654f5;padding-top:8px}.steps b{font-size:29px;line-height:1.2;letter-spacing:-.04em;font-weight:600}.steps p{font-size:14.5px;line-height:1.4;color:#4b4a46}.steps.three{grid-template-columns:repeat(3,1fr)}.steps strong{color:#111318;font-weight:600}
.ch{display:grid;grid-template-columns:185px 1fr;gap:20px;border-top:1px solid #111318;padding:18px 0 20px}.ch h3{font-size:21px;margin:0}.ch .small{margin-top:8px}.ch p+p{margin-top:8px}
.mid h2{margin-top:20px}.mid .lead{margin-bottom:14px}.four{display:grid;grid-template-columns:1fr 1fr;gap:12px 28px}.four p{font-size:14.5px;line-height:1.45;color:#33343a}.four h3{margin-bottom:1px}
.sum{display:flex;justify-content:space-between;align-items:flex-start;margin-top:8px}.sum span{font-size:13px;color:#c9cad2}.sum b{display:block;font-size:22px;color:#fff;font-weight:600;letter-spacing:-.03em}.sum em{font-style:normal;font-size:20px;color:#a9b0ff}
ul{padding-left:18px;font-size:14.5px;line-height:1.45}li{margin-bottom:4px}
.grid .mid4{text-align:center;font-weight:400}.big.two{grid-template-columns:1fr 1fr;margin-top:30px}.plain{list-style:none;padding:0;font-size:16px}.plain li{padding:9px 0;border-top:1px solid #d5d2c9;margin:0}
.job{display:grid;grid-template-columns:170px 1fr 1.35fr 1.15fr;gap:20px;border-top:1px solid #111318;padding:13px 0 16px;font-size:15px;line-height:1.42}.job h3{font-size:19px;line-height:1.2;margin:2px 0 0}.job .m{margin-bottom:4px}.job .k{margin:0}
.bill td{padding:7px 0}.bill td:first-child,.bill th:first-child,.t7 td:first-child,.t7 th:first-child,.t6 td:first-child,.t6 th:first-child{text-align:left;width:auto}.bill tr:nth-last-child(2) td{border-top:1px solid #111318}.bill td:last-child{width:110px}
.t6 td,.t6 th{text-align:right;padding-right:0;font-variant-numeric:tabular-nums}.t7 td{padding:7px 0;line-height:1.35;color:#4b4a46;font-size:14.5px}.t7 td b{color:#111318;font-size:16px}.t7 td:nth-child(n+2){color:#111318;font-size:16px;vertical-align:middle;width:110px}.t8 td:nth-child(n+2),.t8 th:nth-child(n+2){width:auto!important;text-align:right;padding-right:0;padding-left:10px;font-variant-numeric:tabular-nums}.t8 td:nth-child(1){width:auto}
.c0{background:#101a7a}.c1{background:#4654f5}.c2{background:#ffc24d}.c3{background:#9aa3ff}
.depth{position:relative;display:grid;grid-template-columns:repeat(5,1fr);gap:26px;align-items:end;text-align:center}.depth u{display:block;background:#a9a79f;border-radius:4px 4px 0 0;margin-top:4px}.depth b{font-weight:600}.depth span{display:block;height:27px;line-height:27px;border-top:1px solid #111318}.depth s{position:absolute;left:0;right:0;border-top:2px solid #4654f5}.mid5{text-align:center}
.tight ul{margin-bottom:0}.depth b{position:relative;z-index:1;background:#f8f7f3;padding:0 6px}.tight .bill tr:nth-last-child(2) td{border-top:0}.tight .bill td{padding:6px 0}.tight .bill td:last-child{width:80px}.wide2 td{padding-top:9px;padding-bottom:9px}.wide2 td:nth-child(2){width:215px}
.acts td:nth-child(1){width:225px}.acts td:nth-child(3),.acts th:nth-child(3){text-align:right;width:80px;padding-right:0}.acts td{padding:8px 10px 8px 0;font-size:15px}
.grid .sumrow td{border-top:1px solid #111318;background:#eeece4;padding-top:9px;padding-bottom:9px}.quote.amber{background:#fff0cc;border-top-color:#ffc24d;margin-top:12px}.quote.amber blockquote{font-size:18px}.plainlast tr:nth-last-child(2) td{border-top:0!important}.plainlast td{padding:7px 0}
</style></head><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}${p8}</body></html>`;
}

module.exports = { FINCH, MODELS, TOOLS, JOBS, run, average, numbers, html };
