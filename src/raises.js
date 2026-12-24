// Rounds outside Tech.eu -> data/raises.json. Four places name them freely:
//
//   - the news a startup lists on its own page at Y Combinator (data/news.json)
//   - stories posted on Hacker News, through its public search (hn.algolia.com)
//   - the feeds of papers in China, Latin America and the Middle East (src/feeds.js)
//   - the Barcelona & Catalonia Startup Hub, the directory of the Government of
//     Catalonia: sum, month and investors on the startup's page (extra.raised)
//
// The first three are headlines; Hacker News mostly has startups in the US.
//
// Kept are the facts (who, how much, which round, when, led by whom) and the headline
// as the words of the link to the story, nothing of the story itself. A headline counts when it says plainly that the money is in:
// plans, talks, offers, exits, new funds and lifetime totals are left out. A story
// from Hacker News must be on the startup's own website or in a paper with editors,
// or be told by two sites; everybody can post a link there.
// A few rounds none of them has were looked up one by one (src/data/checked-rounds.json).
//
// European rounds stay in data/funding.json, with investors and cities; a round
// that is there already is left out here.

const fs = require('fs');
const path = require('path');
const { fetchWithTimeout } = require('./http');
const { toLines, readJson, nameKey } = require('./funding');
const { domainOf } = require('./data/unicorns');
const { SHARED_HOSTS } = require('./shared-hosts');
const { readPast } = require('./past-rounds');
const { fromPapers } = require('./feeds');

const API = 'https://hn.algolia.com/api/v1/search_by_date';
const CHECKED = 'Checked by hand';
const START = '2024-01-01';
const DAY = 86400000;
const day = (v) => new Date(v).toISOString().slice(0, 10);
const clean = (s) => String(s ?? '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim();

// ── A headline ───────────────────────────────────────────────────────

const VERB = /\b(raises|raised|has raised|secures|secured|closes|closed|completes|completed|lands|landed|bags|nabs|nets|snags|scores|picks up|pulls in|reels in|grabs|gets|announces|launches with|emerges? (?:from|out of) stealth with|comes out of stealth with|exits stealth with)\b/i;
// Not money that came in: wishes, talks, offers, sales, new funds, totals, other people's money.
const NOT_IN = /\b(to raise|seeks?|seeking|looks? to|looking to|aims?|plans?|planning|could|may|might|wants?|eyes|in talks|talks|considers?|considering|reportedly|rumou?r(?:ed|s)?|report(?:s|ed)?:|nears?|close to|set to|poised|about to|expected|turns? down|rejects?|declin(?:es|ed)|IPO|goes public|SPAC|acquir\w*|acquisition|buys?|bought|sells?|sold|merg\w*|tender|secondary|buyback|lawsuit|sued?|fined?|fraud|settle\w*|charged|shuts?|closing down|layoffs?|lays off|after raising|had raised|once raised|previously raised|only raised|less than|target|goal|how (?:we|i|to)|why|what|who|ask hn|tell hn|lessons|in sales|bookings|donat\w*|charity|campaign|tax(?:es)?|bill|budget|bounty|prize|contract|orders?)\b|\?/i;
const INVESTOR = /\b(?:VC|venture(?: capital)?|hedge fund|private equity|PE|buyout|crypto|investment|asset) (?:firm|fund|manager|investor|giant)\b|\bventure deals\b/i;
const FUND = /\b(?:(?:first|second|third|fourth|fifth|new|debut|inaugural|venture|growth|early[- ]stage|seed|opportunity|climate|VC|\w+ ?II+|\w+ ?IV|[IVX]+) )?funds?(?: [IVX]+)?\b(?! manage| admin| account)|\bfunds? (?:I|II|III|IV|V)\b|\bventure (?:capital )?(?:firm|fund)\b/i;
const MONEY = /(US\$|HK\$|C\$|CA\$|A\$|S\$|NZ\$|R\$|\$|€|£|₹|¥|USD ?|EUR ?|GBP ?|INR ?|RMB ?|CNY ?|HKD ?|SAR ?|AED ?|EGP ?)(\d[\d.,]*)\s?(k|thousand|mm|mn|mio|million|m|bn|billion|b|cr|crore)?\b(\s?\+)?/gi;
const CURRENCY = { 'us$': 'USD', $: 'USD', usd: 'USD', '€': 'EUR', eur: 'EUR', '£': 'GBP', gbp: 'GBP', 'c$': 'CAD', 'ca$': 'CAD', 'a$': 'AUD', 's$': 'SGD', 'nz$': 'NZD', 'r$': 'BRL', '₹': 'INR', inr: 'INR', '¥': '', 'hk$': 'HKD', hkd: 'HKD', rmb: 'CNY', cny: 'CNY', sar: 'SAR', aed: 'AED', egp: 'EGP' };
const UNIT = { k: 1e3, thousand: 1e3, m: 1e6, mm: 1e6, mn: 1e6, mio: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9, cr: 1e7, crore: 1e7 };

function moneyIn(text) {
  const out = [];
  for (const m of text.matchAll(MONEY)) {
    const n = Number(m[2].replace(/[.,]$/, '').replace(/,(?=\d{3}\b)/g, ''));
    const unit = UNIT[(m[3] || '').toLowerCase()];
    const before = text.slice(0, m.index), after = text.slice(m.index + m[0].length);
    // "at $1.5B", "$2.7 billion valuation", "valued at", "tops $100M", "to $300M in total"
    const value = /\b(?:at|at an?|valued at|valuation of|values? \w+ at|worth|for an?|hits?|reach(?:es)?|tops?|surpass\w*|total(?:s|ling|ing)?(?: funding)?(?: to| of)?|bring\w* .*|to)\s*(?:~|over |about |around )?$/i.test(before) && !/\b(?:raises?|raised|closes?|closed|secures?|round|seed|series [a-k]) (?:at|for an?|to)\s*$/i.test(before) || /\b(?:at|valued at)\s*(?:~|over |about |around )?$/i.test(before) || /^\s*(?:\+ )?(?:(?:post|pre)[- ]money )?(?:valuation|in total|total|to date|ARR|market|opportunity|problem|industry)/i.test(after);
    if (!n || !unit) continue;
    const own = /^\s?(CAD|AUD|SGD|NZD|HKD|USD|EUR|GBP|BRL|MXN)\b/.exec(after);
    out.push({ amount: Math.round(n * unit), currency: own ? own[1] : CURRENCY[m[1].trim().toLowerCase()] ?? '', at: m.index, value });
  }
  return out;
}

function stageIn(text) {
  // "raises $8M seed round months after closing pre-seed", "raises $51M and secures $200M in debt": the first one.
  const t = text.replace(/ (?:after|months after|following|and (?:secures|launches|adds)|plus) .*$/i, '');
  if (/\bequity\b/i.test(t) && /\bdebt\b/i.test(t)) return '';
  if (/\bpre[- ]?seed\b/i.test(t)) return 'Pre-Seed';
  // In China the first round is the "angel" round, and "Pre-A" the one before Series A.
  if (/\b(?:angel(?:[- ]plus|\+)? (?:funding|round|financing|investment)|pre[- ]?(?:series )?A\d?\b)/i.test(t)) return 'Seed';
  const s = /\bseries[- ]?([a-k])\d?\b/i.exec(t);
  if (s) return s[1].toUpperCase() <= 'C' ? `Series ${s[1].toUpperCase()}` : 'Series D+';
  if (/\bseed\b/i.test(t)) return 'Seed';
  if (/\b(debt|bonds?|credit (?:facility|line)|loan|financing facilit(?:y|ies)|venture debt)\b/i.test(t)) return 'Debt';
  if (/\bgrants?\b/i.test(t)) return 'Grant';
  if (/\bcrowdfund/i.test(t)) return 'Crowdfunding';
  return '';
}

function leadIn(t) {
  const m = /\bled by ((?:a16z|[A-Z0-9][\w.&'+-]*|of|and)(?: (?:[A-Z0-9][\w.&'+-]*|of|and|&))*)/.exec(t);
  if (!m || /^ (?:firm|fund|giant|company|investor|startup)\b/.test(t.slice(m.index + m[0].length))) return [];
  return m[1].split(/ and | & /).map((x) => x.replace(/[,.]$/, '').replace(/'s .*$/, '').trim()).filter((x) => x.length > 1 && !/^(?:To|For|The|Its|At|With)$/.test(x)).slice(0, 3);
}

// "Exclusive: YC-backed AI startup Acme raises" -> "Acme"
const KIND = /^.*\b(?:startup|start-up|company|firm|platform|maker|provider|unicorn|engine|app|developer|crm|swarm|assistant|bank|broker|exchange|carrier|lab|spinout|spin-off|insurer|lender|neobank|marketplace|fintech|biotech|medtech|healthtech|edtech|insurtech|proptech|foodtech|cleantech|climatetech|deeptech|HRtech|SaaS|agritech|legaltech|chipmaker|carmaker|automaker|alum(?:nus)?|graduate|builder|manufacturer|network|service|operator)s? (?=[\p{Lu}\d])/iu;
function nameIn(before) {
  let s = clean(before).replace(/^((?:[\p{Lu}\d][\p{L}\d.&'+-]*)(?: [\p{Lu}\d][\p{L}\d.&'+-]*){0,2}),? (?:(?:a|an|the|used|which|whose|backed|founded|formerly|maker|creator)\b.*,|(?:crosses|hits|tops|passes|reaches|launches|exits|emerges|comes|rebrands|is now)\b.* and)$/u, '$1').replace(/^(?:[\w' ]{2,24}|Show HN|Exclusive|Breaking|Scoop|News): /i, '').replace(/^(?:(?:YC|Y Combinator)[- ]backed|[\p{L}\d.& -]+?-(?:backed|based|founded|led|powered|focused)) /iu, '');
  if (/^the [\p{Lu}\w]+ (?:for|of) /iu.test(s)) return ''; // "The AWS for Fintech Infrastructure"
  if (/, \p{Lu}/u.test(s)) return ''; // "Nvidia, Google and Bill Gates help …"
  s = s.replace(/^\w+-strapped /i, '').replace(KIND, '').replace(/^(?:maker )?of /i, '').replace(/^\p{Lu}[\p{L}-]+(?: \p{Lu}\p{L}+)?'s (?=[\p{Lu}\d])/u, '').replace(/^.*?\b\p{Lu}[\p{L}.]+ \p{Lu}[\p{L}.]+'s (?=\p{Lu})/u, '');
  s = s.replace(/\s*(?:,.*|\(.*?\)|- .*|– .*|— .*)$/, '').replace(/\b(?:has|just|also|today|officially|quietly)$/i, '').trim();
  const words = s.split(' ');
  if (!s || words.length > 4 || s.length > 40) return '';
  if (!/^[\p{L}\d]/u.test(s) || /^(?:the|a|an|this|these|we|our|i|my|he|she|they|how|former|ex|another|two|three|startups?|founders?|company|companies|team|and|but|it)\b/i.test(s) && words.length !== 1) return '';
  if (/\b(?:startup|start-up|company|firm|platform|maker|provider|unicorn|spinout|marketplace|CEO|founders?|alum|duo|team|unit|subsidiary|group of \w+)s?$/i.test(s) && words.length > 1) return '';
  if (/\b(?:ventures?|partners|capital|equity|VC)$/i.test(s) || /^(?:andreessen horowitz|iconiq|musk|elon musk|sequoia|biggest data center)$/i.test(s)) return ''; // a new fund, or a person
  if (/ of /.test(s) || /^(?:at|in|on|for|with|after|from|engineer|founder|developer|student|teen|couple|singapore|india|china|us|uk|canada|france|germany|japan|israel|eu)\b/i.test(s) && (words.length === 1 || /^(?:at|in|on|for|with|after|from)$/i.test(words[0]))) return ''; // "AI Massage Startup": no name
  if (/^(?:the|this|we|i|he|she|they|it|startups?|company|round|someone)$/i.test(s)) return '';
  // Every word looks like part of a name; one word alone may be small ("fal").
  if (words.length > 1 && !words.every((w) => /^[\p{Lu}\d&+.]/u.test(w) || /^(?:of|and|de|the)$/.test(w))) return '';
  return s;
}

// Companies on a stock exchange that these papers write about every day.
const LISTED = /^(?:Alibaba|Tencent|Baidu|JD\.com|Xiaomi|Huawei|BYD|Meituan|Nio|Xpeng|Li Auto|DJI|Zeekr|Geely|SMIC|Kuaishou|Trip\.com|PDD|Bilibili|NetEase|Lenovo|TikTok|ByteDance|SenseTime|Transsion|UBTech|Mercado Libre|Nubank|Aramco|Noon)$/i;

// What a headline says, or null. `known`: the startup it is about, when that is sure.
function readRaise(title, known, year, { paper = false } = {}) {
  const t = clean(title).replace(/(\d[\d.,]*)\s?(million|billion) (?:yuan|RMB|CNY)\b/gi, 'RMB $1 $2').replace(/\s*[|–—-] ?(?:TechCrunch|Fortune|Forbes|Bloomberg|Reuters|CNBC|Axios|WSJ|VentureBeat|Business Insider|Disrupt Africa|The Information)\b.*$/i, '').replace(/\s*\[(?:video|pdf|audio|\d{4})\]\s*$/i, '');
  const verb = VERB.exec(t);
  if (!verb) return null;
  const told = /\((20\d\d)\)\s*$/.exec(clean(title)); // "(2023)": an old story, posted again
  if (told && year && told[1] !== String(year)) return null;
  const before = t.slice(0, verb.index), rest = t.slice(verb.index);
  // "to automate the grind of tax season": what the money is for doesn't matter here.
  const [cash] = moneyIn(rest);
  const end = cash ? cash.at + rest.slice(cash.at).search(/\s(?:to|for|as|so|while|in order) (?!an? valuation)[a-z]|$/) : rest.length;
  const said = `${before}${rest.slice(0, end)}`;
  // "raises its sales outlook to", "raises pay by", "raises $1.3B in a listing"
  if (cash && /\b(?:outlook|prices?|pay|forecasts?|guidance|sales|rates?|wages?|salar\w+|valuation|stakes?|fees?|dividend|minimum|threshold|cap|awareness|debt ceiling)\b/i.test(rest.slice(verb[0].length, cash.at))) return null;
  if (/\b(?:IPO|listing|market debut|stock (?:sale|offering)|share sale|share placement|token sale|public offering|CHIPS Act|to invest|to back)\b/i.test(t) || NOT_IN.test(said) || INVESTOR.test(said) || (FUND.test(rest.slice(0, end)) && !/\bfunding\b/i.test(rest.match(FUND)[0]))) return null;
  // "nabs $5B valuation, four months after hitting $2B": what came before is not this round.
  const past = rest.search(/\b(?:(?:days?|weeks?|months?|years?) after|after (?:hitting|raising|reaching|closing)|up from|since)\b/i);
  const money = moneyIn(rest).filter((m) => !m.value && (past < 0 || m.at < past));
  const stage = stageIn(rest), all = moneyIn(rest);
  // "gets", "announces", "scores" and the like: only with a round or the word itself.
  const plain = /raise|secure|close|stealth|launches with|land|bag|nab|net|snag|reel|pull|grab|pick/i.test(verb[0]);
  if (!plain && !/\b(?:series [a-k]|seed|funding|financing|round|investment)\b/i.test(rest)) return null;
  if (/close/i.test(verb[0]) && !/\b(?:series [a-k]|seed|funding|financing|round|investment|capital)\b/i.test(rest)) return null;
  // No sum is too little to go on, unless a paper about startups names the round:
  // "raises hundreds of millions of yuan", "raises Series C funding".
  const vague = paper && !all.length && /raise|secure|complete|close/i.test(verb[0]) && /\b(?:tens|hundreds) of millions of|\bseries [a-k]|\bpre-?a\b|\bangel|\bseed\b/i.test(rest);
  if (!money.length && !(stage && all.length) && !vague) return null;
  if (LISTED.test(before.trim())) return null;
  const amount = money[0] || null;
  if (amount && (amount.amount < 50000 || amount.amount > 5e11)) return null;
  let company = '';
  if (known) {
    // The headline of a startup's own page may be about somebody else.
    const k = nameKey(known), b = nameKey(before);
    // "Acme customer Foo raises": the name has to be the last thing before the verb.
    const own = nameIn(before);
    const o = nameKey(own);
    if (!k || (o ? !(o === k || o.startsWith(k) || (o.length >= 3 && k.startsWith(o))) : !b.endsWith(k))) return null;
    company = known;
  } else company = nameIn(before);
  if (!company) return null;
  // "hundreds of millions of yuan": a size, if not a sum.
  const size = amount ? null : /\b(tens|hundreds) of millions of (yuan|RMB|dollars)\b/i.exec(rest);
  return { company, amount: amount ? amount.amount : null, currency: amount ? amount.currency : '', stage, investors: leadIn(t), ...(size ? { roughly: size[0].toLowerCase().replace('rmb', 'yuan') } : {}) };
}

// The headline without the name of the paper at its end: "… | TechCrunch".
const titleOf = (s, host = '') => {
  const site = host.split('.').map(nameKey), whole = nameKey(host);
  const paper = (x) => { const k = nameKey(x).replace(/^the/, ''); return k.length > 2 && (whole.includes(k) || site.some((n) => n.length > 3 && k.startsWith(n))) || /new york times|wall street journal|the information/i.test(x); };
  const t = clean(s).replace(/\s*\[(?:video|pdf|audio|\d{4})\]\s*$/i, '').replace(/^[^|]{1,30}\bblog \| /i, '').replace(/\s+[|–—-] ([^|–—]{2,40})$/u, (m, x) => (paper(x) ? '' : m));
  return t.length > 160 ? `${t.slice(0, 157).replace(/\s+\S*$/, '')}…` : t;
};

// ── Where a story is ─────────────────────────────────────────────────

const PAPERS = new Set(`techcrunch.com bloomberg.com reuters.com wsj.com ft.com nytimes.com fortune.com forbes.com cnbc.com axios.com
theinformation.com venturebeat.com thenextweb.com siliconangle.com businessinsider.com geekwire.com theverge.com wired.com arstechnica.com
economist.com theregister.com zdnet.com spacenews.com payloadspace.com statnews.com fiercebiotech.com endpts.com fiercehealthcare.com
technode.com businesswire.com prnewswire.com globenewswire.com crunchbase.com news.crunchbase.com sifted.eu tech.eu eu-startups.com betakit.com
techcabal.com disrupt-africa.com wamda.com inc42.com entrackr.com yourstory.com e27.co techinasia.com latamlist.com contxto.com
canarymedia.com heatmap.news electrek.co therobotreport.com finextra.com techfundingnews.com alleywatch.com theblock.co coindesk.com
defensenews.com breakingdefense.com semafor.com washingtonpost.com latimes.com sfchronicle.com seattletimes.com bostonglobe.com
sequoiacap.com a16z.com kleinerperkins.com accel.com indexventures.com lsvp.com greylock.com bvp.com khoslaventures.com`.split(/\s+/));
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase(); } catch (_) { return ''; } };
const baseOf = (host) => host.split('.').slice(-2).join('.');
const inPaper = (host) => PAPERS.has(host) || PAPERS.has(baseOf(host));
// thundercompute.com is Thunder Compute, blog.coderabbit.ai is CodeRabbit.
function ownSite(host, company) {
  const k = nameKey(company), names = host.split('.').slice(0, -1).map(nameKey);
  return k.length >= 3 && !inPaper(host) && names.some((n) => n === k || (k.length >= 4 && (n === `get${k}` || n === `use${k}` || n === `try${k}` || n === `join${k}` || n === `${k}ai` || n === `${k}hq` || n === `${k}labs` || k === `${n}ai` || k === `${n}labs`)));
}

// ── Hacker News ──────────────────────────────────────────────────────

const ASK = ['raises series', 'raised series', 'raises seed', 'raised seed', 'raises million', 'raises funding', 'raises round', 'secures funding', 'closes series', 'stealth funding', 'raises', 'series a led by'];

async function fromHackerNews({ since = START, log = console.log } = {}) {
  const hits = new Map();
  const years = [];
  for (let from = Date.parse(since); from < Date.now(); from += 180 * DAY) years.push([from, Math.min(from + 180 * DAY, Date.now())]);
  for (const [from, to] of years) {
    for (const query of ASK) {
      const q = new URLSearchParams({ query, tags: 'story', hitsPerPage: '1000', restrictSearchableAttributes: 'title', typoTolerance: 'false', attributesToRetrieve: 'title,url,created_at,points', attributesToHighlight: '', numericFilters: `created_at_i>=${Math.floor(from / 1000)},created_at_i<${Math.floor(to / 1000)}` });
      const res = await fetchWithTimeout(`${API}?${q}`, { headers: { 'User-Agent': 'open-dataset-sync/1.0' } }, 30000);
      if (!res.ok) throw new Error(`Hacker News search answered ${res.status}`);
      for (const h of (await res.json()).hits || []) if (h.url) hits.set(h.objectID, h);
    }
  }
  log(`   Hacker News: ${hits.size} stories that may be a round`);
  return [...hits.values()].map((h) => ({ title: h.title, url: h.url, date: day(h.created_at), points: h.points || 0 }));
}

// ── All of it ────────────────────────────────────────────────────────

// Rounds that a directory writes on a startup's page, by month: a page lists them
// weeks late and rounds the sum, so anything within 100 days counts as the same.
const HUB = 'Barcelona & Catalonia Startup Hub';
const LIST_DAYS = 100;
const middle = (month) => `${month}-15`;

// The same sum in the same month from the same investors at two startups: one of
// the two pages was filled in with the other's round. [startup, round] of every one.
function listedRounds(companies, isKnown = () => false) {
  const all = [];
  for (const c of companies) if (c.listed !== false) for (const r of (c.extra || {}).raised || []) all.push([c, r]);
  const twins = new Map();
  for (const x of all) {
    const [, r] = x;
    if (!r.amountEur || r.investors.length < 2) continue;
    const k = `${r.date}|${r.amountEur}|${[...r.investors].sort().join('|')}`;
    twins.set(k, [...(twins.get(k) || []), x]);
  }
  const wrong = new Set();
  for (const list of twins.values()) {
    if (new Set(list.map(([c]) => [c.id, ...(c.sameAs || [])].sort()[0])).size < 2) continue;
    const sure = list.filter(([c, r]) => isKnown(c, r));
    for (const x of list) if (!sure.includes(x)) wrong.add(x);
  }
  return all.filter((x) => !wrong.has(x));
}

const near = (a, b, days) => Math.abs(Date.parse(a) - Date.parse(b)) <= days * DAY;
const sameSum = (a, b) => a == null || b == null || (Math.max(a, b) <= Math.min(a, b) * 1.12);

// The same round told twice, by name: close in time, with the same sum or the same stage.
function sameRound(a, b) {
  const x = nameKey(a.company), y = nameKey(b.company);
  // "Colossal" and "Colossal Biosciences", the same sum in the same weeks.
  if (x !== y) return Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x)) && a.amount != null && a.amount === b.amount && near(a.date, b.date, 30);
  if (a.stage && b.stage && a.stage === b.stage && near(a.date, b.date, 150) && sameSum(a.amount, b.amount)) return true;
  // The very same sum half a year later, told by the company itself after the paper.
  if (a.amount != null && a.amount === b.amount && a.amount < 1e8 && a.currency === b.currency && (!a.stage || !b.stage || a.stage === b.stage) && near(a.date, b.date, 200)) return true;
  return near(a.date, b.date, 75) && (a.currency !== b.currency ? near(a.date, b.date, 21) : sameSum(a.amount, b.amount));
}

function strip(url) {
  try {
    const u = new URL(url);
    for (const k of [...u.searchParams.keys()]) if (/^(?:utm_|accesstoken|gift|ref|share|smid|mod|st$|sh$|s$)/i.test(k)) u.searchParams.delete(k);
    u.hash = '';
    return u.toString();
  } catch (_) { return url; }
}

// What the first sentence of the story adds: the round, and the sum in dollars when the
// headline has it in yuan ("RMB 2 billion ($285 million)").
function fromLead(r, lead) {
  const first = clean(lead).slice(0, 420);
  if (!r.stage) { const m = /\b(?:in|its|an?|of) (?:[\w-]+ ){0,3}?((?:pre[- ]?seed|seed|pre-?A\d?|angel|series [a-k]\d?\+?)) (?:\w+ )?(?:round|funding|financing|investment)/i.exec(first); if (m) r.stage = stageIn(`${m[1]} round`); }
  if (r.amount && r.currency === 'CNY') {
    const m = /RMB\s?[\d.,]+ (?:million|billion)[^()$]{0,20}\((?:about |around |approximately |roughly |over )?(?:US)?\$([\d.,]+) (million|billion)/i.exec(first);
    const usd = m && Number(m[1].replace(/,/g, '')) * (m[2].toLowerCase() === 'billion' ? 1e9 : 1e6);
    if (usd && Math.abs(r.amount / usd / PER_DOLLAR.CNY - 1) < 0.12) { r.amount = usd; r.currency = 'USD'; }
  }
}

// What a currency is worth in euros, as in the rounds of the last year that Tech.eu
// gives in both. Good enough to sort and add up; the headline's own sum is kept.
// Currencies European rounds are never in. Three of them are tied to the dollar.
const PER_DOLLAR = { CNY: 7.05, HKD: 7.8, SAR: 3.75, AED: 3.6725 };
function ratesOf(funding) {
  const by = new Map([['EUR', [1]]]);
  const since = day(Date.now() - 365 * DAY);
  for (const r of funding) if (r.amount > 0 && r.amountEur > 0 && r.currency && r.date >= since) { if (!by.has(r.currency)) by.set(r.currency, []); by.get(r.currency).push(r.amountEur / r.amount); }
  const out = {}, median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
  for (const [k, n] of Object.entries(PER_DOLLAR)) if (by.has('USD')) out[k] = median(by.get('USD')) / n;
  for (const [k, l] of by) if (l.length >= 3 || k === 'EUR') out[k] = l.sort((a, b) => a - b)[l.length >> 1];
  return out;
}
const round3 = (n) => (n > 0 ? Number(n.toPrecision(3)) : null);

function buildRaises({ news = [], stories = [], companies = [], funding = [], past = [], before = [], checked = [], since = START, trace = null }) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  const first = (id) => { const c = byId.get(id); const twin = c && (c.sameAs || []).map((x) => byId.get(x)).find((x) => x && x.source === 'yc'); return twin || c; };
  const byHost = new Map();
  for (const c of companies) { const d = domainOf(c.website); if (d && !SHARED_HOSTS.has(d) && !byHost.has(d)) byHost.set(d, c); }

  // "Yann LeCun raises $1B" names a person: the first names of the founders we know.
  const given = new Map();
  for (const c of companies) for (const f of c.founders || []) { const w = String(f.name || '').split(' ')[0]; given.set(w, (given.get(w) || 0) + 1); }
  const person = (name) => { const w = name.split(' '); return w.length === 2 && given.has(w[0]) && /^\p{Lu}\p{L}+$/u.test(w[1]) && !/^(?:AI|Labs?|Health|Bio|Robotics|Energy|Therapeutics|Systems|Technologies|Security|Space|Medical|Finance|Financial|Technology|Software|Networks|Games|Motors|Foods|Data|Cloud|Pay|Power|Capital|Networks|Research|Discovery|Studio|Works|Desk)$/i.test(w[1]); };

  const read = [];
  for (const n of news) {
    if (!n.url || !n.date || n.date < since) continue;
    const r = readRaise(n.title, n.company);
    if (!r) continue;
    const c = first(n.startup);
    if (c) read.push({ ...r, title: n.title, company: c.name, date: n.date, url: strip(n.url), host: hostOf(n.url), startup: c.id, sure: true });
  }
  for (const s of stories) {
    if (s.date < since) continue;
    const r = readRaise(s.title, '', s.date.slice(0, 4), { paper: !!s.paper });
    if (!r) continue;
    if (s.paper) fromLead(r, s.lead);
    const host = hostOf(s.url), own = ownSite(host, r.company);
    if (!own && !s.paper && person(r.company)) continue;
    const c = own ? byHost.get(baseOf(host)) || byHost.get(host) : null;
    read.push({ ...r, title: s.title, date: s.date, url: strip(s.url), host, ...(c ? { startup: c.id } : own ? { site: `https://${baseOf(host)}` } : {}), own, ...(s.country ? { country: s.country } : {}), sure: own || !!s.paper || inPaper(host) });
  }
  read.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  // A name that one story ties to a website or a startup is the same in the others.
  const tied = new Map();
  // Not from the news on a startup's page when the name is a short word: the Atoms that
  // makes shoes is not the Atoms that makes robots.
  for (const r of read) if ((r.startup && (r.own || nameKey(r.company).length >= 8)) || r.site) { const k = nameKey(r.company), v = r.startup || r.site; tied.set(k, tied.has(k) && tied.get(k) !== v ? null : v); }
  for (const r of read) { const v = !r.startup && !r.site && tied.get(nameKey(r.company)); if (v) { r[v.startsWith('https:') ? 'site' : 'startup'] = v; r.tied = true; } }

  if (trace) trace(read);
  const groups = [];
  for (const r of read) {
    const g = groups.find((x) => x.some((y) => sameRound(y, r)));
    if (g) g.push(r); else groups.push([r]);
  }
  const euro = new Map(), ofOurs = new Map(), rates = ratesOf(funding);
  for (const f of funding) for (const id of f.portfolio || []) { if (!ofOurs.has(id)) ofOurs.set(id, []); ofOurs.get(id).push(f); }
  for (const f of funding) { const k = nameKey(f.company); if (!euro.has(k)) euro.set(k, []); euro.get(k).push(f); }

  const gone = new Map();
  for (const f of past) { const k = nameKey(f.company); if (!gone.has(k)) gone.set(k, []); gone.get(k).push(f); }

  // Tech.eu has it: the same weeks, or the same sum of an older story that is shared again.
  const known = (name, ids, date, amount, currency) => {
    const k = nameKey(name), list = [...(euro.get(k) || []), ...ids.flatMap((x) => ofOurs.get(x) || [])];
    const same = (f) => (f.amount && f.currency === currency ? f.amount === amount : rates[currency] && f.amountEur && Math.abs((amount * rates[currency]) / f.amountEur - 1) < 0.06);
    return list.some((f) => near(f.date, date, 60)) || (amount > 0 && [...list, ...(gone.get(k) || [])].some((f) => near(f.date, date, 200) && same(f)));
  };

  const out = [];
  for (const g of groups) {
    const hosts = new Set(g.map((x) => baseOf(x.host)));
    if (!g.some((x) => x.sure) && hosts.size < 2) continue;
    // The first story sets the day; the one that says most gives the facts.
    const best = [...g].sort((a, b) => (b.sure - a.sure) || ((b.amount != null) - (a.amount != null)) || ((b.stage !== '') - (a.stage !== '')) || (b.investors.length - a.investors.length) || (a.date < b.date ? -1 : 1))[0];
    const pick = (k) => (best[k] && best[k].length !== 0 ? best[k] : (g.find((x) => x[k] && x[k].length !== 0) || best)[k]);
    const id = pick('startup'), c = id ? byId.get(id) : null;
    const date = g[0].date;
    const amount = best.amount ?? (g.find((x) => x.amount != null) || {}).amount ?? null;
    if (known(best.company, c ? [c.id, ...(c.sameAs || [])] : [], date, amount, best.currency)) continue;
    const site = c ? c.website : pick('site'), currency = amount == null ? '' : best.currency || (g.find((x) => x.amount != null) || {}).currency || '';
    const eur = amount && rates[currency] ? amount * rates[currency] : null;
    out.push({
      id: `news-${nameKey(best.company).slice(0, 24)}-${date.slice(0, 7)}`, date, company: (c ? c.name : best.company).replace(/[,;]+$/, ''),
      ...(c && c.country ? { country: c.country } : pick('country') ? { country: pick('country') } : {}), ...(c && c.location ? { city: String(c.location).split(',')[0].trim() } : {}),
      sectors: c ? (c.tags || []).slice(0, 3) : [], stage: pick('stage') || '', amount, currency,
      amountUsd: currency === 'USD' ? amount : rates.USD ? round3(eur / rates.USD) : null, amountEur: currency === 'EUR' ? amount : round3(eur),
      ...(amount == null && pick('roughly') ? { roughly: pick('roughly') } : {}),
      investors: pick('investors') || [], ...(site ? { site } : {}), title: titleOf(best.title, best.host), url: best.url, reportedBy: best.host,
      ...(hosts.size > 1 ? { alsoIn: [...hosts].filter((h) => h !== baseOf(best.host)).slice(0, 4) } : {}),
      ...(c ? { portfolio: [c.id, ...(c.sameAs || [])], accelerators: [...new Set([c.source, ...(c.alsoIn || [])])] } : {}),
      source: 'News headlines',
    });
  }
  // The directory's, unless one of the others has it.
  const ofTech = (c, r) => [c, ...(c.sameAs || []).map((x) => byId.get(x)).filter(Boolean)].some((x) => [...(ofOurs.get(x.id) || []), ...(euro.get(nameKey(x.name)) || [])].some((f) => near(f.date, middle(r.date), LIST_DAYS)))
    || (r.amountEur > 0 && (euro.get(nameKey(c.name)) || []).some((f) => near(f.date, middle(r.date), 200) && f.amountEur && Math.abs(r.amountEur / f.amountEur - 1) < 0.06));
  for (const [c, r] of listedRounds(companies, ofTech)) {
    if (`${r.date}-01` < since || ofTech(c, r)) continue;
    const ids = [c.id, ...(c.sameAs || [])];
    if (out.some((x) => (nameKey(x.company) === nameKey(c.name) || (x.portfolio || []).some((i) => ids.includes(i))) && near(x.date, middle(r.date), x.month ? 5 : LIST_DAYS))) continue;
    out.push({
      id: `list-${nameKey(c.name).slice(0, 24)}-${r.date}`, date: `${r.date}-01`, month: true, company: c.name, country: c.country, city: String(c.location || '').split(',')[0].trim(),
      sectors: (c.tags || []).slice(0, 3), stage: r.stage, amount: r.amountEur, currency: r.amountEur ? 'EUR' : '', amountUsd: r.amountEur && rates.USD ? round3(r.amountEur / rates.USD) : null, amountEur: r.amountEur,
      investors: r.investors, ...(c.website ? { site: c.website } : {}), title: '', url: c.sourceUrl, reportedBy: HUB, portfolio: ids, accelerators: [...new Set([c.source, ...(c.alsoIn || [])])], source: HUB,
    });
  }
  // The ones that were looked up.
  for (const r of checked) {
    const c = byId.get(r.startup), ids = c ? [c.id, ...(c.sameAs || [])] : [];
    if (r.date < since || known(r.company, ids, r.date, r.amount, r.currency) || out.some((x) => sameRound(x, r))) continue;
    const eur = r.amount && rates[r.currency] ? r.amount * rates[r.currency] : null;
    out.push({
      id: `seen-${nameKey(r.company).slice(0, 24)}-${r.date.slice(0, 7)}`, date: r.date, ...(r.month ? { month: true } : {}), company: r.company, country: r.country, ...(r.city ? { city: r.city } : {}),
      sectors: r.sectors, stage: r.stage, amount: r.amount, currency: r.currency, amountUsd: r.currency === 'USD' ? r.amount : rates.USD ? round3(eur / rates.USD) : null, amountEur: round3(eur),
      investors: r.investors, ...(c ? { site: c.website } : r.site ? { site: r.site } : {}), title: r.title, url: r.url, reportedBy: hostOf(r.url),
      ...(c ? { portfolio: ids, accelerators: [...new Set([c.source, ...(c.alsoIn || [])])] } : {}), source: CHECKED,
    });
  }
  // What was found once stays, also when its story is no longer listed.
  const all = [...out];
  for (const b of before) if (b.source !== HUB && b.source !== CHECKED && !all.some((x) => x.id === b.id || sameRound(x, b)) && !known(b.company, b.portfolio || [], b.date, b.amount, b.currency)) all.push(b);
  const used = new Set();
  return all.sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : a.company < b.company ? -1 : 1)).filter((r) => !used.has(r.id) && used.add(r.id));
}

// Where the company sits, when the headline does not say it. Two proofs count: a startup
// here with the same website, or its own filing with the SEC in the same months for
// about the same sum. The same name alone is not enough.
const FILED_DAYS = 150;
function located(rows, companies, filings) {
  const at = new Map(), filed = new Map();
  for (const c of companies) {
    const d = c.country && hostOf(c.website);
    if (d) at.set(d, !at.has(d) || at.get(d) === c.country ? c.country : '');
  }
  for (const f of filings) { const k = nameKey(f.company); if (!filed.has(k)) filed.set(k, []); filed.get(k).push(f); }
  return rows.map((r) => {
    if (r.country) return r;
    const f = (filed.get(nameKey(r.company)) || []).find((x) => r.amountUsd > 0 && Math.abs(x.amountUsd / r.amountUsd - 1) < 0.25 && (near(x.date, r.date, FILED_DAYS) || (x.firstSale && near(x.firstSale, r.date, FILED_DAYS))));
    if (f) return { ...r, country: f.country || 'United States', ...(r.city || !f.city ? {} : { city: f.city }) };
    const d = r.site && at.get(hostOf(r.site));
    return d ? { ...r, country: d } : r;
  });
}
const filingsOf = (rootDir) => {
  const { fields = [], rows = [] } = readJson(path.join(rootDir, 'data', 'us-rounds.json'), {});
  return rows.map((r) => Object.fromEntries(fields.map((k, i) => [k, r[i] || ''])));
};

// Put them on the startups, next to the rounds from Tech.eu, newest first; from the
// directory also the ones before 2024.
const newest = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
function applyRaises(companies, raises) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  let n = 0;
  const old = listedRounds(companies).filter(([, r]) => `${r.date}-01` < START);
  for (const [c, r] of old) {
    for (const x of [c, ...(c.sameAs || []).map((id) => byId.get(id)).filter(Boolean)]) {
      if ((x.rounds || []).some((y) => near(y.date, middle(r.date), LIST_DAYS))) continue;
      x.rounds = [...(x.rounds || []), { date: `${r.date}-01`, month: true, stage: r.stage, amountEur: r.amountEur, investors: r.investors, url: c.sourceUrl, by: HUB }].sort(newest);
    }
  }
  for (const r of raises) {
    for (const id of r.portfolio || []) {
      const c = byId.get(id);
      if (!c || (c.rounds || []).some((x) => near(x.date, r.date, 60))) continue;
      c.rounds = [...(c.rounds || []), { date: r.date, ...(r.month ? { month: true } : {}), stage: r.stage, amountEur: r.amountEur, ...(r.amountUsd && r.currency !== 'EUR' ? { amountUsd: r.amountUsd } : {}), investors: r.investors, url: r.url, by: r.reportedBy }].sort(newest);
      n++;
    }
  }
  return n;
}

// For the raise radar, which knows companies by their id at Tech.eu: a round only
// the headlines have, of a startup that is in both.
function forRadar(raises, rounds) {
  const at = new Map();
  for (const f of rounds) for (const id of f.portfolio || []) if (f.companyId && !at.has(id)) at.set(id, f);
  return raises.map((r) => [r, (r.portfolio || []).map((id) => at.get(id)).find(Boolean)]).filter(([, f]) => f)
    .map(([r, f]) => ({ ...r, company: f.company, companyId: f.companyId, country: f.country || r.country || '', city: f.city || '', sectors: f.sectors || [] }));
}

async function syncRaises(rootDir, companies, { log = console.log } = {}) {
  const file = path.join(rootDir, 'data', 'raises.json');
  const before = readJson(file, []);
  const read = (f) => readJson(path.join(rootDir, 'data', f), []);
  let stories = [];
  // The first time everything; after that the last weeks are enough.
  try { stories = await fromHackerNews({ since: before.length ? day(Date.now() - 45 * DAY) : START, log }); } catch (e) { log(`   Hacker News left out this time: ${e.message}`); }
  stories.push(...await fromPapers({ log }));
  const rows = located(buildRaises({ news: read('news.json'), stories, companies, funding: read('funding.json'), past: readPast(rootDir), before, checked: require('./data/checked-rounds.json').rounds }), companies, filingsOf(rootDir));
  if (rows.length) fs.writeFileSync(file, toLines(rows));
  log(`   ${rows.length} rounds outside Tech.eu (${rows.length - before.length} new)`);
  return rows;
}

module.exports = { HUB, CHECKED, listedRounds, readRaise, buildRaises, located, filingsOf, applyRaises, forRadar, ratesOf, syncRaises, fromHackerNews, ownSite, inPaper };
