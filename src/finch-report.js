// The Finch 1.5 cost report (docs/finch-1.5-benchmark.pdf): every number in it is worked
// out here from the prices and assumptions below. `node scripts/finch-report.js` draws it.
const STARTUPS = 1000;
const FINCH = 0.3; // proposed price per startup, USD
const FINCH_OLD = 1.1; // the Finch 1.0 price
const HOUR = 60; // analyst, USD
const HELD = 80;
const MINUTES = 6; // per held startup
const AUDIO = 180 * 0.006; // minutes of voice notes, USD a minute
const WEB = 16; // Firecrawl Hobby, a month

// USD per million tokens, list prices, December 2026.
const MODELS = [
  { id: 'Sol', name: 'GPT-6.2 Sol', by: 'OpenAI', in: 2, out: 10 },
  { id: 'Opus', name: 'Claude Opus 5.6', by: 'Anthropic', in: 4, out: 20 },
  { id: 'Astra', name: 'GPT-6.3 Astra', by: 'OpenAI', in: 8, out: 40 },
];
const TOOLS = [{ id: 'n8n', plan: 22 }, { id: 'Zapier', plan: 129 }];
// Average thousand tokens per startup, which is million tokens for 1,000 of them.
const READS = [
  { id: 'light', name: 'Light', what: 'Half of each file, once', in: 30, out: 10 },
  { id: 'standard', name: 'Standard', what: 'The whole file, twice', in: 120, out: 16 },
  { id: 'deep', name: 'Deep', what: 'The whole file, five times', in: 300, out: 16 },
];

const finch = FINCH * STARTUPS;
const review = (HELD * MINUTES * HOUR) / 60;
const fixed = (tool) => tool.plan + WEB + AUDIO;
/** Software for the month: the model, the plan, web pages and voice notes. */
const cost = (tool, model, read, off = 1) => (read.in * model.in + read.out * model.out) * off + fixed(tool);

function numbers() {
  const rows = TOOLS.flatMap((tool) => MODELS.map((model) => ({
    name: `${tool.id} + ${model.id}`,
    tool,
    model,
    cells: READS.map((read) => { const usd = cost(tool, model, read); return { read: read.id, usd, times: usd / finch, less: finch < usd }; }),
  })));
  const all = rows.flatMap((r) => r.cells.map((c) => ({ ...c, name: r.name })));
  const [n8n] = TOOLS; const [sol] = MODELS; const [light, standard] = READS;
  const each = (light.in * sol.in + light.out * sol.out) / STARTUPS;
  return {
    finch, review, rows, all,
    wins: all.filter((c) => c.less).length,
    top: all.reduce((a, b) => (b.usd > a.usd ? b : a)),
    lost: all.filter((c) => !c.less),
    halfPrice: cost(n8n, sol, standard, 0.5), // batch discount on the model
    even: (n8n.plan + WEB) / (FINCH - each), // startups a month where the cheapest build catches up
  };
}

const usd = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const times = (n) => `${n.toFixed(1)}×`;

const page = (n, label, body, foot = 'Cost simulation') => `<section>
<header><b class="logo"><svg viewBox="0 0 12 14"><path d="M0 0h8l4 4v10H0z"/></svg>Paperfinch</b><span class="v">Finch 1.5</span><span class="m r">${label}</span></header>
<main${{ 6: ' class="mid"', 7: ' class="tight"' }[n] || ''}>${body}</main>
<footer class="m"><a href="https://paperfinch.io/">paperfinch.io</a><span>${foot} &nbsp;/&nbsp; Dec 2026</span><span>${n} / 8</span></footer></section>`;
const head = (kick, title, lead) => `<p class="m k">${kick}</p><h1>${title}</h1><p class="lead">${lead}</p>`;
const link = (url, t) => `<a href="${url}">${t}</a>`;
const table = (cls, heads, rows) => `<table class="${cls}"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

function html(fonts = {}) {
  const N = numbers();
  const std = N.rows.map((r) => ({ name: r.name, ...r.cells[1] })).sort((a, b) => a.usd - b.usd);
  const max = std[std.length - 1].usd;
  const [lost] = N.lost;
  const bar = (name, value, note, me) => `<div class="bar${me ? ' me' : ''}"><span>${name}</span><i><u style="width:${(value / max) * 100}%"></u></i><b>${usd(value)}</b><em>${note}</em></div>`;
  const both = (name, value, me) => `<div class="bar two${me ? ' me' : ''}"><span>${name}</span><i><u style="width:${(value / (max + review)) * 100}%"></u><s style="width:${(review / (max + review)) * 100}%"></s></i><b>${usd(value + review)}</b></div>`;
  const last = std[std.length - 1];

  const p1 = page(1, 'The answer', `${head('Cost simulation &nbsp;/&nbsp; One month at a venture fund', 'What does it cost to<br><span class="blue">read 1,000 startups?</span>', 'Startups reach a fund by email, WhatsApp and LinkedIn. Somebody has to read each one and write it down. We compared the price of Finch 1.5 with AI workflows that a fund could build itself.')}
<div class="big"><div><b class="blue">${N.wins} of ${N.all.length}</b><strong>comparisons where Finch costs less</strong><p>Two automation tools, three AI models and three ways to read a file, at list prices.</p></div>
<div><b>${times(N.top.times)}</b><strong>the largest gap</strong><p>${N.top.name}, reading every file five times: ${usd(N.top.usd)}. Finch: ${usd(finch)}.</p></div>
<div><b>$${FINCH.toFixed(2)}</b><strong>per startup with Finch 1.5</strong><p>The proposed price. Voice notes and web research are included.</p></div></div>
<h2>Software for one month, 1,000 startups</h2><p class="sub">Every whole file read twice. The last column shows how many times the Finch price that is.</p>
<div class="bars">${bar('Finch 1.5', finch, '', true)}${std.map((c) => bar(c.name, c.usd, times(c.times))).join('')}</div>
<div class="cols"><div class="box"><h3>Where Finch costs more</h3><p>${lost.name} costs ${usd(lost.usd)} if it reads only half of each file. That is ${usd(finch - lost.usd)} less than Finch. Page 6 shows what else can close the gap.</p></div>
<div class="box"><h3>What this report does not show</h3><p>Which one is more accurate. We compared prices on made-up messages. Page 8 describes the test that would compare quality.</p></div></div>
<p class="small"><b>The names.</b> n8n and Zapier connect apps to each other. Sol and Astra are AI models from OpenAI, Opus is one from Anthropic.</p>`);

  const p2 = page(2, 'Example 1: a voice note', `${head('Made-up example &nbsp;/&nbsp; WhatsApp', 'The $120,000 voice note', 'A partner hears “$120,000 last month” and thinks of revenue. The startup keeps only 5% of it. This is what a good record has to get right.')}
<div class="quote"><p class="m">Voice note &nbsp;/&nbsp; 1 min 30 s</p><blockquote>“DocketBay helps factories buy spare parts. Last month, buyers put $120,000 through us. We keep five percent. We’ve got three pilots, but only one of them pays.”</blockquote></div>
<p class="gap">Two days later a scout emails the deck of the same company. Slide 8 says “$1.44m annualized volume”. Slide 12 says the round is $2m.</p>
<h2>What goes into the fund’s records</h2>
${table('t2', ['Question', 'Answer', 'Why'], [
    ['How much do buyers spend?', '<b>$120,000 a month</b>', 'The founder says so, at 0:14.'],
    ['How much does the startup keep?', '<b>$6,000 at most</b>', '5% of $120,000. Less if the two unpaid pilots pay no fee.'],
    ['Yearly recurring revenue?', '<b>Left empty</b>', 'The deck multiplies one month of orders by 12. That is not recurring revenue.'],
    ['Paying pilots?', '<b>1 of 3</b>', 'The founder says so, at 0:41.'],
    ['How big is the round?', '<b>$2m</b>', 'Slide 12. How much is still open is unknown.'],
  ])}
<div class="box gap"><h3>The note for the team</h3><p>DocketBay helps factories find spare parts. Buyers order $120,000 a month and one pilot pays. The startup earns $6,000 a month at most. If the paying factory orders again, that would be the first sign of steady demand.</p></div>
<div class="box dark"><h3>The next step</h3><p>Ask for three months of orders and fee invoices before the partner meeting. Keep both people who sent the company on the same record.</p></div>`);

  const p3 = page(3, 'Example 2: fund fit', `${head('Made-up example &nbsp;/&nbsp; Email', 'One round, two different funds', 'The scout writes “€2.4m seed, room for a lead”. The founder’s last reply says something else, and it changes who can invest.')}
<div class="quote"><p class="m">Founder’s last reply &nbsp;/&nbsp; 18 December</p><blockquote>“The €2.4m includes a €600k grant. Of the €1.8m equity round, €1.45m is spoken for. We’re pricing at €10m post-money. Our two factory trials are still unpaid.”</blockquote></div>
<h2>Only €350k of the €2.4m is still open</h2>
<div class="split"><i class="g" style="flex:600"></i><i class="l" style="flex:1450"></i><i class="b" style="flex:350"></i></div>
<div class="keys"><span><i class="g"></i>€600k grant</span><span><i class="l"></i>€1.45m promised to others</span><span><i class="b"></i>€350k open</span></div>
<p class="sub gap">€350k buys 3.5% of a company worth €10m.</p>
<div class="cols"><div class="card"><p class="m k">Fund A &nbsp;/&nbsp; leads seed rounds</p><h3>Does not fit yet</h3><p>It wants at least 5%, which costs €500k. Only €350k is open, so €150k is missing.</p><p><b>Next step.</b> Ask the founder if any of the promised money could move.</p></div>
<div class="card"><p class="m k">Fund B &nbsp;/&nbsp; belongs to an industrial company</p><h3>Fits the round, too early</h3><p>It writes €250k checks and needs no minimum share. But it wants one paying customer first, and both trials are unpaid.</p><p><b>Next step.</b> Follow up when the first paid order arrives.</p></div></div>
<div class="box dark"><h3>One company, one record for each round</h3><p>Keep who sent it, what the founder changed and when. If the company comes back for a Series A, link the old decision. Do not copy the old reason for saying no.</p></div>
<p class="small">Both funds are made up. They have no effect on the prices.</p>`);

  const ch = (name, n, list, wrong, rule) => `<div class="ch"><div><h3>${name}</h3><p class="blue">${n} startups</p><p class="small">${list}</p></div><div><p><b>What goes wrong.</b> ${wrong}</p><p><b>What the rule does.</b> ${rule}</p></div></div>`;
  const p4 = page(4, 'Where messages get stuck', `${head('How 1,000 startups arrive', 'Where messages get stuck', 'A message can arrive and still be useless: the deck is locked, the number is unclear, or it is the wrong company. Every workflow meets these cases, Finch too.')}
${ch('WhatsApp', 300, '120 voice notes<br>100 texts with links<br>80 screenshots', `A voice note arrives as a file. ${link('https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.whatsapp/', 'n8n')} and ${link('https://help.zapier.com/hc/en-us/articles/40123068069005-How-to-get-started-with-WhatsApp-Business-on-Zapier', 'Zapier')} both accept it, but ${link('https://www.postman.com/meta/whatsapp-business-platform/request/ptjyi84/retrieve-media-url', 'its download link')} works for five minutes only.`, 'Keep the file’s number so that it can be fetched again. If “fifteen” could be “fifty”, ask before writing down a price.')}
${ch('LinkedIn', 200, '125 shared profiles<br>75 copied messages', `A profile can belong to another person with the same name. The ${link('https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.linkedin/', 'n8n')} and ${link('https://help.zapier.com/hc/en-us/articles/8495987891853-How-to-get-started-with-LinkedIn-on-Zapier', 'Zapier')} apps do not look up profiles, and ${link('https://learn.microsoft.com/en-us/linkedin/shared/integrations/people/profile-api', 'LinkedIn')} gives that access to few.`, 'Start from what a colleague shares. Compare the founder with the company’s website and deck. If two companies share a name, a person decides.')}
${ch('Email', 500, '260 decks as PDF<br>140 email threads<br>100 links behind a login', 'In the simulation 24 decks ask for access that the fund does not have. In 12 others the numbers do not agree with each other.', 'Check the date and the unit of each number. Ask for a copy of a locked deck. Keep both numbers until the founder explains.')}
<div class="box gap"><h3>What Finch is meant to add</h3><p>The fund writes down once what it looks for. The same rules then apply to every message, both people who sent a company stay on its record, and the analyst sees which claim needs a check. A team can also build these rules in n8n or Zapier.</p></div>`);

  const step = (n, t) => `<div><b>${n}</b><p>${t}</p></div>`;
  const dots = Array.from({ length: 1200 }, (_, i) => `<i class="${i < 920 ? 'a' : i < 1000 ? 'h' : i < 1160 ? 'p' : 'q'}"></i>`).join('');
  const p5 = page(5, 'What happened in the simulation', `${head('One simulated month', '1,200 messages, 1,000 startups', 'Messages arrive twice, and two people send the same company. If a fund counts each one as new, it counts 200 startups that do not exist.')}
<div class="dots">${dots}</div><div class="keys on"><span><i class="a"></i><b>920</b> ready at once</span><span><i class="h"></i><b>80</b> wait for a person</span><span><i class="p"></i><b>160</b> second introductions</span><span><i class="q"></i><b>40</b> sent twice</span></div>
<div class="steps">${step('1,200', 'messages arrive')}${step('1,160', 'after removing 40 that were sent twice')}${step('1,000', 'after joining 160 second introductions to the same company')}${step('920', 'ready without a person')}</div>
<h2>Why 80 startups waited for a person</h2>
${table('t5', ['What was wrong', 'Startups', 'What the analyst needs'], [
    ['The deck is locked', '24', 'Access or a copy'], ['The founder could be somebody else', '20', 'A check of the name and the website'], ['A number in the voice note is unclear', '16', 'The number in writing'], ['Two numbers do not agree', '12', 'The same definition and the same dates'], ['The screenshot cannot be read', '8', 'The original picture'],
  ])}
<div class="cols"><div class="box"><h3>Without these rules</h3><p>A script that adds a row for every message, and again after every error, makes 1,224 rows. 224 of them repeat a startup.</p></div>
<div class="box"><h3>When saving fails</h3><p>In 24 cases the record was saved but the answer got lost. The rule looks for the record before it tries again. All 24 were there.</p></div></div>
<p class="small"><b>What this proves, and what it does not.</b> We put the 80 problems in ourselves, so this shows that the rules sort them correctly. It does not show that an AI would notice them. The rules can be built on any of the tools.</p>`);

  const cell = (c) => `<td class="${c.less ? '' : 'no'}">${c.less ? '' : '<small>Finch costs more</small>'}<b>${usd(c.usd)}</b><small class="x">${times(c.times)}</small></td>`;
  const p6 = page(6, 'All prices', `${head('Software for 1,000 startups, one month', 'What would a fund pay?', 'Finch has one price. For a workflow that a fund builds itself, the bill depends on the AI model and on how much of each file it reads.')}
<table class="grid"><thead><tr><th></th>${READS.map((r) => `<th><b>${r.name}</b>${r.what}</th>`).join('')}</tr></thead><tbody>
<tr class="me"><td>Finch 1.5</td>${READS.map(() => `<td><b>${usd(finch)}</b><small class="x"></small></td>`).join('')}</tr>
${N.rows.map((r) => `<tr><td>${r.name}</td>${r.cells.map(cell).join('')}</tr>`).join('')}</tbody></table>
<p class="small"><b>How to read it.</b> 2.8× means 2.8 times the Finch price. Yellow means that Finch costs more. Finch 1.0 costs ${usd(FINCH_OLD * STARTUPS)}. These prices leave out the time to build and look after your own workflow.</p>
<h2>With the analyst’s time</h2><p class="sub">Standard reading. The 80 startups that wait take 6 minutes each. At $${HOUR} an hour that adds ${usd(review)} to every option. Finch then costs $${((finch + review) / STARTUPS).toFixed(2)} for each startup.</p>
<div class="bars">${both('Finch 1.5', finch, true)}${[std[0], std.find((c) => c.name === 'n8n + Opus'), last].map((c) => both(c.name, c.usd)).join('')}</div>
<div class="keys"><span><i class="b"></i>Software</span><span><i class="g"></i>Analyst</span></div>
<h2>What can change the answer</h2>
<div class="four"><div><h3>Reading less</h3><p>${lost.name} on light reading is the one case where Finch costs more. To make up for it, Finch would have to save the analyst ${Math.round(((finch - lost.usd) / HOUR) * 60)} minutes a month.</p></div>
<div><h3>Discounts</h3><p>AI companies charge about half if the answer can wait. n8n + Sol would then cost ${usd(N.halfPrice)} on standard reading, less than Finch. Paying less for text that is read again would also shrink the largest gaps.</p></div>
<div><h3>Fewer startups</h3><p>n8n and web research cost $${TOOLS[0].plan + WEB} a month even if nobody writes. Below about ${Math.floor(N.even / 10) * 10} startups a month Finch costs less than every option here, if it has no minimum fee.</p></div>
<div><h3>Quality</h3><p>We assume the same analyst time for all. If one tool makes more mistakes, its real price is higher. Nobody has measured that yet.</p></div></div>`);

  const [n8n, zap] = TOOLS; const astra = MODELS[2]; const s = READS[1];
  const p7 = page(7, 'How we calculated', `${head('Check it yourself', 'How we calculated', 'Three things make the price: how much text the AI reads and writes, what the model costs, and the monthly plans of the tools.')}
<h2>1. How much text for each startup</h2>
${table('num t7', ['Reading', 'What is read', 'Read', 'Written'], READS.map((r) => [`<b>${r.name}</b>`, r.what, `${r.in},000 tokens`, `${r.out},000 tokens`]))}
<p class="small">A token is about three quarters of an English word. We assume 250 short files (20,000 tokens), 500 normal ones (60,000) and 250 long ones (100,000), split over five steps: product, team, market, checking the evidence, and the note.</p>
<div class="cols"><div><h2>2. What the AI costs</h2>
${table('num', ['Per million tokens', 'Read', 'Written'], MODELS.map((m) => [link(m.by === 'OpenAI' ? 'https://developers.openai.com/api/docs/pricing' : 'https://platform.claude.com/docs/en/about-claude/pricing', m.name), `$${m.in}`, `$${m.out}`]))}</div>
<div><h2>3. What the tools cost</h2>
${table('num', ['Plan, paid yearly', 'Includes', 'A month'], [[link('https://n8n.io/pricing/', 'n8n Starter'), '2,500 runs', `$${n8n.plan}`], [link('https://zapier.com/pricing', 'Zapier Pro'), '10,000 tasks', `$${zap.plan}`], [link('https://www.firecrawl.dev/pricing', 'Firecrawl Hobby'), '15,000 credits', `$${WEB}`]])}</div></div>
<div class="box dark"><p class="m">Example: Zapier + Astra, standard reading</p>
<div class="sum"><span><b>$${s.in * astra.in}</b>${s.in}m read × $${astra.in}</span><em>+</em><span><b>$${s.out * astra.out}</b>${s.out}m written × $${astra.out}</span><em>+</em><span><b>$${zap.plan}</b>Zapier</span><em>+</em><span><b>$${WEB}</b>web pages</span><em>+</em><span><b>$${AUDIO.toFixed(2)}</b>voice notes</span><em>=</em><span><b>${usd(cost(zap, astra, s))}</b>a month</span></div></div>
<h2>What else we assumed</h2>
<ul><li><b>Finch.</b> $${FINCH.toFixed(2)} per startup is a proposed price, $${FINCH_OLD.toFixed(2)} is used for Finch 1.0. Both include voice notes and web research.</li>
<li><b>List prices.</b> No discounts for text that is read again or for answers that can wait.</li>
<li><b>Voice notes.</b> 120 notes, 180 minutes, ${link('https://developers.openai.com/api/docs/models/whisper-1', '$0.006 a minute')}.</li>
<li><b>Web pages.</b> 10 pages for a normal startup and one search: 12,000 Firecrawl credits in total.</li>
<li><b>Runs.</b> n8n needs 1,304 runs. Zapier needs 9,584 tasks; one more task for each startup would not fit into this plan.</li>
<li><b>Second introductions.</b> They are added to the record but not read in full. Reading them too would add $64 with Sol and $256 with Astra.</li>
<li><b>Not included.</b> Building and maintaining a workflow, the fund’s CRM, data licences, hosting, message fees and taxes. €1 is $1.10.</li></ul>`, 'finch-1.5-2612 r2');

  const p8 = page(8, 'The test that is missing', `${head('Proposed test &nbsp;/&nbsp; not done yet', 'Would a partner trust the note?', 'A low price is worth little if the note is wrong. A fund can find out with 100 of its own past deals.')}
<div class="steps three">${step('1', '<strong>Take 100 past deals.</strong> 50 emails, 30 WhatsApp messages with 12 voice notes among them, 20 from LinkedIn. Add some that arrive twice.')}${step('2', '<strong>Give both the same.</strong> Finch and the fund’s best workflow today get the same files, the same access and the same rules.')}${step('3', '<strong>Hide the names.</strong> Two analysts judge the notes without knowing who wrote them. A partner decides when they disagree.')}</div>
<h2>What counts as good enough</h2>
${table('t8', ['Question', 'How to count it', 'Goal'], [
    ['Is the record finished?', 'Records that the analysts accept within one working day', '<b>95 of 100</b>'],
    ['Is something important wrong?', 'Made-up revenue, the wrong founder, a round without proof', '<b>None</b>'],
    ['Is there a source for each claim?', 'Claims that the linked page, slide or second really supports', '<b>98%</b>'],
    ['Are the records clean?', 'Startups that appear twice, or two startups joined by mistake', '<b>None</b>'],
    ['Does it save time?', 'Minutes the analyst spends on access, corrections and checks', '<b>Cheaper per good record</b>'],
  ])}
<div class="box blueb gap"><h3>How to decide</h3><p>Add up software, data and the analyst’s hours. Divide by the number of records that were accepted. Choose Finch only if it reaches the goals and this number is lower.</p></div>
<p class="small">These goals are proposals. We have not measured them on real deals. Even no serious mistake in 100 deals leaves room for a true rate of up to about 3%.</p>`);

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Finch 1.5 | What it costs to read 1,000 startups</title><style>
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
</style></head><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}${p8}</body></html>`;
}

module.exports = { FINCH, STARTUPS, MODELS, TOOLS, READS, cost, numbers, html };
