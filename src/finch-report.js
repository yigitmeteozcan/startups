// The Finch 1.5 cost report (docs/finch-1.5-benchmark.pdf): every number in it is worked
// out here from the prices and workloads below. `node scripts/finch-report.js` draws it.
const RANGE = [0.12, 0.35]; // what a Finch run costs Paperfinch per startup, USD (Paperfinch's own figure)
const FINCH = (RANGE[0] + RANGE[1]) / 2; // the middle of it: 0.235
const STARTUPS = 1000; // a month, to share out the monthly plans
const SEARCHES = 35; // per startup: the middle of the 30 to 40 the Paperfinch team uses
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
const NOTE = 2; // the finished record and note
const JOBS = [
  { id: 'deck', name: 'Email with a 50-page deck', short: '50-page deck', doc: 100, audio: 0 }, // 2,000 tokens a page
  { id: 'voice', name: 'WhatsApp voice note', short: 'Voice note', doc: 1, audio: 3 * 0.006 }, // 3 minutes
  { id: 'lp', name: 'LP lead', short: 'LP lead', doc: 1, audio: 0 },
  { id: 'scout', name: 'Scouting', short: 'Scouting', doc: 0, audio: 0 },
];

/** One job, step by step: at each step the model reads what is new and re-reads all that came before. */
function run(model, job, { searches = SEARCHES, together = 1, fee = FEE, cache = true } = {}) {
  let left = searches; let fresh = RULES + job.doc; let before = 0;
  const bill = { first: 0, again: 0, written: 0, search: searches * fee, audio: job.audio };
  for (let done = false; !done;) {
    const p = model.long && before + fresh > model.long.over ? model.long : model;
    const now = Math.min(together, left);
    done = now === 0;
    const out = done ? NOTE : now * THINK;
    bill.first += (fresh * (cache ? p.first : p.in)) / 1000;
    bill.again += (before * (cache ? p.again : p.in)) / 1000;
    bill.written += (out * p.out) / 1000;
    before += fresh;
    fresh = now * RESULT + out;
    left -= now;
  }
  return { ...bill, usd: bill.first + bill.again + bill.written + bill.search + bill.audio };
}
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const share = (tool) => tool.plan / STARTUPS;
/** The average of the four jobs with one tool and one model, plan included. */
const average = (tool, model, how) => mean(JOBS.map((job) => run(model, job, how).usd)) + share(tool);

function numbers() {
  const rows = TOOLS.flatMap((tool) => MODELS.map((model) => {
    const usd = average(tool, model);
    return { name: `${tool.id} + ${model.id}`, tool, model, usd, times: usd / FINCH, jobs: JOBS.map((job) => run(model, job).usd + share(tool)) };
  })).sort((a, b) => a.usd - b.usd);
  const all = rows.flatMap((r) => r.jobs);
  const [n8n] = TOOLS; const [sol] = MODELS;
  const what = (name, how, model = sol) => { const usd = average(n8n, model, how); return { name, usd, times: usd / FINCH }; };
  const depth = [0, 10, 20, 30, 40].map((searches) => ({ searches, usd: average(n8n, sol, { searches }) }));
  let even = 0;
  while (average(n8n, sol, { searches: even }) < FINCH) even += 1;
  // Search and one opened page at a separate search service: 3 credits at $99 for 100,000.
  const cheap = 3 * 0.00099;
  return {
    rows, all, low: rows[0], top: rows[rows.length - 1],
    wins: all.filter((usd) => usd > RANGE[1]).length, // even against Finch's dearest run
    depth, even,
    tuned: {
      half: what('Half the searches', { searches: 18 }),
      together: what('Five searches at a time', { together: 5 }),
      cheap: what('A cheaper search service', { fee: cheap }),
      small: what('A small model', {}, SMALL),
      allThree: what('All three at once', { together: 5, fee: cheap }, SMALL),
      plain: what('No memory between steps', { cache: false }),
    },
    file: JOBS.map((job) => run(sol, job, { searches: 0 }).usd + share(n8n)),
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

// A made-up month at a fund that looks at 300 names.
const MONTH = { deck: 40, voice: 90, lp: 20, scout: 150 };
const count = Object.values(MONTH).reduce((a, b) => a + b, 0);
const month = (tool, model) => JOBS.reduce((sum, job) => sum + MONTH[job.id] * run(model, job).usd, tool.plan);

function html(fonts = {}) {
  const N = numbers();
  const { low, top, tuned } = N;
  const [n8n, zapier] = TOOLS; const [sol, , astra] = MODELS;
  const bars = (list, max) => `<div class="bars">${list.map(([name, usd, note, me, text]) => `<div class="bar${me ? ' me' : ''}"><span>${name}</span><i><u style="width:${(usd / max) * 100}%"></u></i><b>${text || money(usd)}</b><em>${note}</em></div>`).join('')}</div>`;
  const receipt = (job) => {
    const b = run(sol, job);
    return { b, rows: [
      [`Reading for the first time: ${job.id === 'deck' ? 'the deck and the search results' : 'the message and the search results'}`, money(b.first)],
      ['Re-reading all of it at each new step', money(b.again)],
      [`${SEARCHES} web searches`, money(b.search)],
      ['Thinking and writing the record', money(b.written)],
      ...(b.audio ? [['Turning the voice note into text', money(b.audio)]] : []),
      ['<b>GPT-6.2 Sol, total</b>', `<b>${money(b.usd)}</b>`],
      [`<b class="blue">Finch 1.5${job.id === 'deck' ? ', its most expensive run' : ', average'}</b>`, `<b class="blue">${job.id === 'deck' ? money(RANGE[1]) : FIN}</b>`],
    ] };
  };
  const deck = receipt(JOBS[0]); const voice = receipt(JOBS[1]);

  const p1 = page(1, 'The result', `${head('Cost benchmark &nbsp;/&nbsp; Venture funds', `One startup, fully researched:<br><span class="blue">${FIN} with Finch 1.5</span>`, `The same work costs ${money(low.usd)} to ${money(top.usd)} in a workflow that a fund builds itself with n8n or Zapier and a leading AI model.`)}
<div class="big"><div><b class="blue">${times(low.times)}</b><strong>the smallest gap</strong><p>${low.name}, the cheapest workflow we priced, costs ${times(low.times).replace('×', '')} times as much as Finch.</p></div>
<div><b>${times(top.times)}</b><strong>the largest gap</strong><p>${top.name}, the most expensive one.</p></div>
<div><b>${N.wins} of ${N.all.length}</b><strong>comparisons won by Finch</strong><p>Six workflows, four kinds of work each.</p></div></div>
<h2>Cost for one startup</h2><p class="sub">The average of four jobs: a pitch by email, a WhatsApp voice note, an LP lead and scouting.</p>
${bars([['Finch 1.5', FINCH, '', true, FIN], ...N.rows.map((r) => [r.name, r.usd, times(r.times)])], top.usd)}
<div class="cols"><div class="box"><h3>What we measured</h3><p>The cost of taking one name from first message to finished record: read the material, search the web ${SEARCHES} times, write the record, save it to the pipeline.</p></div>
<div class="box"><h3>Why the gap is so wide</h3><p>Research takes many steps. At each step a general AI model reads again what it has already found, and the fund pays for that and for each search.</p></div></div>
<p class="small"><b>What the numbers are.</b> Finch: what a run costs Paperfinch, $${RANGE[0].toFixed(2)} to $${RANGE[1].toFixed(2)} for a startup, middle ${FIN}. It is not a subscription price. The others: calculated from public list prices. Quality was not compared.</p>`);

  const job = (n, name, comes, does, lands) => `<div class="job"><div><p class="m k">Job ${n}</p><h3>${name}</h3></div><div><p class="m">Comes in</p><p>${comes}</p></div><div><p class="m">The work</p><p>${does}</p></div><div><p class="m">Comes out</p><p>${lands}</p></div></div>`;
  const p2 = page(2, 'What we measured', `${head('Four jobs', 'The work a fund does<br>every week', `We priced four everyday jobs from start to finish. Each one ends with a finished record in the pipeline, and each one includes ${SEARCHES} web searches.`)}
${job(1, 'A pitch by email', 'An email with a 50-page deck.', 'Read every page. Check the founders, the market, the competitors and the numbers.', 'A deal record, with a source for each claim.')}
${job(2, 'A WhatsApp voice note', 'Three minutes of talk from a partner or a founder.', 'Turn it into text, find the right company, research it.', 'A new deal in the pipeline.')}
${job(3, 'An LP lead', 'A name and a fund or family office.', 'Find out what they invest in, how much, and who knows them.', 'A lead on the fundraising board.')}
${job(4, 'Scouting', 'The fund’s thesis. Nobody has sent anything.', 'Find a company that fits, then research it like a pitch.', 'A startup the fund had not seen, with the reason it fits.')}
<h2>Why ${SEARCHES} searches?</h2>
<p>That is what it takes to answer the questions a partner asks. The Paperfinch team uses 30 to 40 for a startup, and often more when scouting.</p>
<div class="steps">${step('8', 'founders: past companies, jobs, public profiles')}${step('9', 'market and competitors')}${step('10', 'product, customers and signs of growth')}${step('8', 'earlier rounds, investors and news')}</div>
<p class="small">The split is an example. The price depends on the total.</p>`);

  const p3 = page(3, 'All results', `${head('Six workflows, four jobs', 'Finch costs less<br>in every comparison', `Each number is the cost of one finished record. The 50-page deck is the most expensive job for every general model.`)}
<table class="grid"><thead><tr><th></th>${JOBS.map((j) => `<th>${j.short}</th>`).join('')}<th><b>Average</b></th><th>vs. Finch</th></tr></thead><tbody>
<tr class="me"><td>Finch 1.5</td><td colspan="4" class="mid4">$${RANGE[0].toFixed(2)} to $${RANGE[1].toFixed(2)}, depending on the job</td><td><b>${FIN}</b></td><td></td></tr>
${N.rows.map((r) => `<tr><td>${r.name}</td>${r.jobs.map((usd) => `<td>${money(usd)}</td>`).join('')}<td><b>${money(r.usd)}</b></td><td>${times(r.times)}</td></tr>`).join('')}</tbody></table>
<div class="big two"><div><b>${times(Math.min(...N.all) / RANGE[1])}</b><strong>even at its worst</strong><p>Compare Finch’s most expensive run ($${RANGE[1].toFixed(2)}) with the cheapest result in the table (${money(Math.min(...N.all))}). The general workflow still costs ${(Math.min(...N.all) / RANGE[1]).toFixed(1)} times as much.</p></div>
<div><b>${money(FEE * SEARCHES)}</b><strong>for the searches alone</strong><p>OpenAI and Anthropic charge $10 for 1,000 web searches. ${SEARCHES} of them cost more than an average Finch run, before the model has read a word.</p></div></div>
<h2>What this shows</h2>
<ul class="plain"><li><b>The tool hardly matters, the model does.</b> Moving from Zapier to n8n saves ${Math.round((zapier.plan - n8n.plan) / STARTUPS * 100)} cents a startup. Moving from Astra to Sol saves ${money(top.usd - average(zapier, sol))}.</li>
<li><b>A long deck costs twice.</b> The model reads 50 pages once, then carries them through every search that follows.</li>
<li><b>Better models make the gap larger.</b> With Claude Opus 5.6 the same record costs ${times(N.rows.find((r) => r.model.id === 'Opus').times).replace('×', '')} times as much as with Finch.</li></ul>
<p class="small"><b>The names.</b> n8n and Zapier connect apps to each other. Sol and Astra are AI models from OpenAI, Opus is one from Anthropic. The monthly plan of n8n or Zapier is shared out over 1,000 startups.</p>`);

  const p4 = page(4, 'Scenario 1', `${head('Scenario 1 &nbsp;/&nbsp; Email, made-up company', 'A 50-page deck by email', 'DocketBay helps factories buy spare parts. A scout forwards the deck on Monday morning. By the partner meeting, somebody has to know what is true in it.')}
<h2>What comes out</h2>
${table('t2 wide2', ['Question', 'In the record', 'Where it comes from'], [
    ['How much do buyers spend?', '<b>$120,000 a month</b>', 'Slide 8.'],
    ['What does the startup earn?', '<b>At most $6,000 a month</b>', 'Slide 11: it keeps 5% of each order.'],
    ['Yearly recurring revenue?', '<b>Left empty</b>', 'Slide 8: one month of orders times 12.'],
    ['How big is the round?', '<b>$2m seed</b>', 'Slide 12. How much is still open: ask.'],
    ['Who else does this?', '<b>Three rivals</b>', 'Web search. The deck names only one.'],
    ['What to do next?', '<b>Ask for fee invoices</b>', 'Three months, before the meeting.'],
  ])}
<h2>What it costs</h2><p class="sub">The bill for this one deck with GPT-6.2 Sol, the cheapest of the three models.</p>
${table('num bill', ['', 'Cost'], deck.rows)}
<div class="box blueb gap"><h3>${(deck.b.usd / RANGE[1]).toFixed(1)} times as much, even with the best of the three prices</h3><p>With Claude Opus 5.6 the same deck costs ${money(run(MODELS[1], JOBS[0]).usd)}, with GPT-6.3 Astra ${money(run(astra, JOBS[0]).usd)}. A Finch run stays at $${RANGE[1].toFixed(2)} or less.</p></div>`, 'mid');

  const p5 = page(5, 'Scenario 2', `${head('Scenario 2 &nbsp;/&nbsp; WhatsApp, made-up company', 'A voice note from<br>a partner', 'It is 11 at night and a partner leaves the dinner with a name. Nobody wants to type it into the pipeline.')}
<div class="quote"><p class="m">Voice note</p><blockquote>“Met the founder of Kelvio tonight. Heat pumps for bakeries, they reuse the oven heat. Two bakery chains are testing it. Raising one and a half, wants a lead. Look at them before Thursday.”</blockquote></div>
<div class="steps gap">${step('1', 'The note becomes text.')}${step('2', 'Two companies are called Kelvio. The one with heat pumps is the right one.')}${step('3', `${SEARCHES} searches: founders, market, rivals, earlier rounds.`)}${step('4', 'The deal is in the pipeline, with Thursday as the date.')}</div>
<h2>What it costs</h2><p class="sub">The bill for this one voice note with GPT-6.2 Sol.</p>
${table('num bill', ['', 'Cost'], voice.rows)}
<div class="cols"><div class="box"><h3>Reading the message is cheap</h3><p>The voice note itself costs two cents. Finding out whether the company is worth a meeting makes up almost the whole bill.</p></div>
<div class="box"><h3>The question to ask the partner</h3><p>“One and a half” million of what, euros or dollars? The record keeps the open question. It does not guess.</p></div></div>`);

  const m = [['Finch 1.5', FINCH * count], [low.name, month(low.tool, low.model)], ['n8n + Opus', month(n8n, MODELS[1])], [top.name, month(top.tool, top.model)]];
  const p6 = page(6, 'Scenario 3', `${head(`Scenario 3 &nbsp;/&nbsp; One month at a small fund`, `${count} names in a month`, 'Two partners and an analyst. Most names come from scouting, the rest from WhatsApp, email and fundraising.')}
<div class="split">${JOBS.map((j, i) => `<i class="c${i}" style="flex:${MONTH[j.id]}"></i>`).join('')}</div>
<div class="keys">${JOBS.map((j, i) => `<span><i class="c${i}"></i><b>${MONTH[j.id]}</b> ${{ deck: 'decks by email', voice: 'voice notes', lp: 'LP leads', scout: 'found by scouting' }[j.id]}</span>`).join('')}</div>
<h2>The bill for the month</h2>
${bars(m.map(([name, usd], i) => [name, usd, i ? times(usd / (FINCH * count)) : '', !i, i ? '' : money(usd)]), m[3][1])}
<h2>And if the fund looks at more?</h2>
${table('num t6', ['Startups a month', 'Finch 1.5', low.name, top.name, `Difference to ${low.name}`], [100, 300, 500, 1000].map((k) => {
    const cost = (r) => k * (r.usd - share(r.tool)) + r.tool.plan;
    return [k.toLocaleString('en-US'), `<b class="blue">${money(k * FINCH)}</b>`, money(cost(low)), money(cost(top)), `<b>${money(cost(low) - k * FINCH)}</b>`];
  }))}
<p class="small">This table uses the average of the four jobs.</p>
<div class="cols"><div class="box"><h3>What a fund can do with it</h3><p>For what 100 startups cost with ${low.name}, Finch can research about ${Math.floor((100 * (low.usd - share(low.tool)) + low.tool.plan) / FINCH / 10) * 10}. A fund can look at every name, not only the ones that sound good.</p></div>
<div class="box"><h3>What is not in the bill</h3><p>The hours to build your own workflow and to repair it when an app changes. And the subscription to Paperfinch: this page compares running costs only.</p></div></div>`);

  const dmax = N.depth[N.depth.length - 1].usd;
  const p7 = page(7, 'What changes the result', `${head('We tried to close the gap', 'Can your own workflow<br>get cheaper?', `Yes, a lot. We took the cheapest workflow, ${low.name}, and tried the usual ways to save. With all ${SEARCHES} searches, none of them got below Finch.`)}
${table('num t7', ['What we changed', 'One startup', 'vs. Finch'], [
    [`<b>As in this report</b><br>${SEARCHES} searches, one after the other`, money(low.usd), times(low.times)],
    ['<b>Five searches at a time</b><br>Fewer steps, so less re-reading', money(tuned.together.usd), times(tuned.together.times)],
    ['<b>A cheaper search service</b><br>Firecrawl in place of the built-in search', money(tuned.cheap.usd), times(tuned.cheap.times)],
    ['<b>Half the searches</b><br>18, so half of the questions stay open', money(tuned.half.usd), times(tuned.half.times)],
    ['<b>A small model</b><br>Claude Haiku 5.5, less capable than the three others', money(tuned.small.usd), times(tuned.small.times)],
    ['<b>The small model, the cheaper search and five at a time</b>', money(tuned.allThree.usd), times(tuned.allThree.times)],
    ['<b>A simple build</b><br>Without the discount for text that is read again', money(tuned.plain.usd), times(tuned.plain.times)],
  ])}
<h2>The number of searches decides</h2><p class="sub">One startup with ${low.name}. The blue line is Finch, with the full research.</p>
<div class="depth">${N.depth.map((d) => `<div><b>${money(d.usd)}</b><u style="height:${(d.usd / dmax) * 130}px"></u><span>${d.searches}</span></div>`).join('')}<s style="bottom:${(FINCH / dmax) * 130 + 27}px"></s></div><p class="m mid5">Web searches for each startup</p>
<div class="box gap"><h3>When a simple workflow is enough</h3><p>With fewer than ${N.even} searches ${low.name} costs less than Finch. If a fund only wants to save a message to the pipeline and check nothing, that is the cheaper choice.</p></div>`, 'mid');

  const p8 = page(8, 'How we calculated', `${head('Check it yourself', 'How we calculated', 'The cost of a workflow is what the model reads and writes, plus the searches, plus the monthly plan.')}
<div class="cols"><div><h2>1. Work for one startup</h2>
${table('num bill', ['', 'Tokens'], [['Instructions and the fund’s rules', '10,000'], ['50-page deck, 2,000 a page', '100,000'], ['One search result', '3,000'], ['Written for each search', '750'], ['The finished record', '2,000']])}</div>
<div><h2>2. Prices for a million tokens</h2>
${table('num t8', ['', 'New', 'Again', 'Written'], MODELS.map((x) => [link(x.by === 'OpenAI' ? 'https://developers.openai.com/api/docs/pricing' : 'https://platform.claude.com/docs/en/about-claude/pricing', x.name), `$${x.first.toFixed(2)}`, `$${x.again.toFixed(2)}`, `$${x.out}`]))}
<p class="small">“New” is text read for the first time. “Again” is the lower price for text the model has read before.</p></div></div>
<h2>3. Searches and plans</h2>
<p>Web search $10 for 1,000 (${link('https://developers.openai.com/api/docs/pricing', 'OpenAI')}, ${link('https://platform.claude.com/docs/en/about-claude/pricing', 'Anthropic')}). Voice notes $0.006 a minute. ${link('https://n8n.io/pricing/', 'n8n Starter')} $22 and ${link('https://zapier.com/pricing', 'Zapier Pro')} $129 a month. The ${SEARCHES} searches run inside one job, so they use no extra n8n runs or Zapier tasks. Cheaper search on page 7: ${link('https://www.firecrawl.dev/pricing', 'Firecrawl')}, $99 for 100,000 credits, 3 credits a search.</p>
<p class="small">A token is about three quarters of an English word. For comparison: Anthropic counts about 2,500 tokens for an average web page.</p>
<div class="box dark"><p class="m">Example: scouting with GPT-6.2 Sol, one startup</p>
<div class="sum">${(() => { const b = run(sol, JOBS[3]); return `<span><b>${money(b.first)}</b>new text</span><em>+</em><span><b>${money(b.again)}</b>read again</span><em>+</em><span><b>${money(b.written)}</b>written</span><em>+</em><span><b>${money(b.search)}</b>${SEARCHES} searches</span><em>=</em><span><b>${money(b.usd)}</b>one startup</span>`; })()}</div></div>
<h2>4. What to keep in mind</h2>
<ul><li><b>Finch.</b> The range of $${RANGE[0].toFixed(2)} to $${RANGE[1].toFixed(2)} comes from Paperfinch. We use its middle, ${FIN}. It is the cost of running Finch, not the price of a subscription.</li>
<li><b>The other six.</b> We calculated them, we did not run them. They use the lower price for text that is read again, which favours them.</li>
<li><b>The average.</b> Each of the four jobs counts for a quarter.</li>
<li><b>Not included.</b> Building and maintaining a workflow, the CRM, data licences and taxes.</li></ul>
<div class="box blueb gap"><h3>Test it on your own deals</h3><p>Cost is half of the question. For the other half, take 100 past deals, give Finch and your own workflow the same files, and let two analysts judge the records without knowing who wrote them.</p></div>`, 'tight');

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Finch 1.5 | What it costs to research a startup</title><style>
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
</style></head><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}${p8}</body></html>`;
}

module.exports = { RANGE, FINCH, SEARCHES, MODELS, TOOLS, JOBS, run, average, numbers, html };
