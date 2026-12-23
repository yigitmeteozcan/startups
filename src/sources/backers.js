// Startups from more open lists: a public directory (Barcelona & Catalonia
// Startup Hub), the US government's SBIR awards, an incubator (imec.istart) and
// the portfolio pages of investors (Kima Ventures, Andreessen Horowitz, Index
// Ventures, Khosla Ventures, Point Nine, Northzone, SV Angel).
//
// Same rules as in worldwide.js: what a list does not say stays empty. Where a
// site asks not to copy its texts (Andreessen Horowitz, Index Ventures) only
// facts are taken, and the startup's own website describes it. People's email
// addresses and phone numbers in the SBIR file are never read into the dataset.
//
// Not here because their terms or robots.txt say no: Endeavor, Lanzadera,
// Bessemer, Felicis, General Catalyst, Forum Ventures, Accel, GV, HTGF, Capital
// Factory, Venture Kick, ESA BIC, Speedinvest, Balderton.

const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { collapseSpaces } = require('../normalize');
const { decodeHtml, htmlText } = require('../html');
const { awardText } = require('../clean');
const { fetchWithTimeout } = require('../http');
const { normalizeCountry, COUNTRIES } = require('../data/countries');
const { record, page, withPages, HEADERS, first, clean } = require('./worldwide');

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const all = (html, re) => [...String(html).matchAll(re)].map((m) => htmlText(m[1])).filter(Boolean);
const nextData = (html) => JSON.parse(first(html, /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/));

const LITTLE = /^(for|and|the|of|by|to|in|on|at|de|del|la|el|los|las|dels|les|i|y|per|en|with)$/i;
const SHORT = /^(the|my|new|sea|big|sun|sky|one|two|red|air|go|be|we|la|el|los|las|dr|job|pet|car|eco|bio|pay|get|fit|lab|box|app|key|hub|net)$/i;
// "ACCEXIBLE" -> "Accexible": the way the text about it writes the name, or
// each long word with one capital. Short words may be real initials.
function spoken(name, text = '') {
  const n = collapseSpaces(name);
  if (n !== n.toUpperCase() || !/\p{L}{4}/u.test(n)) return n;
  const at = String(text).toLowerCase().indexOf(n.toLowerCase());
  const said = at < 0 ? '' : String(text).slice(at, at + n.length);
  if (said && said !== said.toUpperCase() && said !== said.toLowerCase()) return said;
  return n.replace(/[\p{L}\p{N}'’]+/gu, (w, at) => (at && LITTLE.test(w) ? w.toLowerCase() : (w.length < 4 && !SHORT.test(w)) || /\d/.test(w) ? w : w[0] + w.slice(1).toLowerCase()));
}

// --- Barcelona & Catalonia Startup Hub (Spain) --------------------------------
// The directory of the Government of Catalonia. Free to reuse with credit and a
// link to the list. Its "funding stage" is only how much money came in ("Series A"
// is 1 to 5 million euros of any kind), so it is not taken for a round; the rounds
// themselves, with month and investors, are (src/raises.js).

const CATALONIA = 'https://startupshub.catalonia.com';
const CAT_TAGS = {
  'ICT & Electronics': ['Electronics'], 'Business Services & Software': ['B2B Software'], 'Gov tech & Security': ['GovTech', 'Security'], 'AI & Big Data': ['AI', 'Data'],
  'Contech & Proptech': ['Construction', 'Real Estate'], 'Videogames & Digital Media': ['Gaming', 'Media'], 'Adtech & Media': ['Advertising', 'Media'], 'Beauty & Personal care': ['Beauty'],
};
const catTags = (list) => list.flatMap((t) => (Object.hasOwn(CAT_TAGS, t) ? CAT_TAGS[t] : [t]));
const listed = (html, cls) => htmlText(first(html, new RegExp(`class="${cls} information-item">[^<:]*:([\\s\\S]*?)</span>`))).split(/\s*,\s*/).filter((t) => t && t !== '-');

function parseCataloniaList(html) {
  return [...clean(html).matchAll(/<a\s+href="(\/startup\/[^"]+)"[^>]*>\s*<h3 class="titol">([\s\S]*?)<\/h3>[\s\S]*?<p class="description">([\s\S]*?)<\/p>/g)]
    .map((m) => ({ sourceUrl: CATALONIA + decodeHtml(m[1]), name: spoken(htmlText(m[2]), htmlText(m[3])), description: htmlText(m[3]), program: 'Barcelona & Catalonia Startup Hub', country: 'Spain' }));
}

// "Hospitalet de Llobregat, l'" -> "L'Hospitalet de Llobregat"
const theCity = (s) => collapseSpaces(s).replace(/^(.+?),\s*(l['’]|el|la|les|els|sant)$/i, (_, a, b) => `${b[0].toUpperCase()}${b.slice(1).toLowerCase()}${/['’]$/.test(b) ? '' : ' '}${a}`);

// The rounds on a startup's page: a sum, a month, who put it in and, now and then,
// which round. "Minority stake unknown %" says nothing.
const CAT_STAGE = { 'pre-seed': 'Pre-Seed', seed: 'Seed', 'capital seed': 'Seed', 'early vc': 'Early VC', 'series a': 'Series A', 'series b': 'Series B', 'series c': 'Series C', 'late vc': 'Growth/Late', 'growth equity vc': 'Growth/Late', grant: 'Grant', 'venture debt': 'Debt' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NOBODY = /^(?:n\W?\/?a\W?|n\W? ?d\W?|unknown|other(?:s|\b.*)|gover(?:n)?ment|(?:(?:un|non-)disclosed|private|public|some|several|small|local|international|and|undisclosed private) .*|(?:business )?angels?(?: investors?)?|founders|fundadors|fundadores|undisclosed|estats units|(?:tres|3) ?efes.*|amics .*|diversos .*|inversors .*|investors?|family offices?|crowdfunding|mutual funds.*|\W*)$/i;
// The names of who invested. Now and then a comma was forgotten: "Kibo VenturesK
// Fund", "Pablo MartinDemium Capital"; "MiddleGame Ventures" is one name.
const backersIn = (text) => [...new Set(collapseSpaces(text)
  .replace(/(Capital|Ventures|Partners|Fund|Sabadell)(?=\p{Lu}|\d)/gu, '$1, ').replace(/( \p{Lu}\p{Ll}{3,})(?!Tech|Energy|Rocket|Quest|Group)(\p{Lu}\p{Ll}{3,} )/gu, '$1, $2')
  .replace(/\bplug (?:and|&) play\b/gi, 'Plug\u0001Play').split(/\s*[,;]\s*|\s+(?:and|y)\s+(?=\p{Lu}|some|others?|private|business|small)|\s+& (?=other|small)/u).map((n) => n.replace('\u0001', ' and ').replace(/\s*\([^)]*\)?$/, ''))
  .map((n) => (/^\S{1,5}$/.test(n) ? n : spoken(n))).map((n) => n.replace(/\bcdti\b/i, 'CDTI')).filter((n) => n.length > 1 && !NOBODY.test(n)))];
function parseRaised(own) {
  const box = first(own, /class="container funding">[\s\S]*?<h2>Funding<\/h2>([\s\S]*?)<p class="small-letter">/);
  return [...box.matchAll(/<h3>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3>|$)/g)].map(([, head, rest]) => {
    const when = /\((\p{L}+) (20\d\d)\)/u.exec(htmlText(head)), sum = /([\d.,]+)\s*([KMB])?\s*€/i.exec(htmlText(head));
    if (!when || !MONTHS.includes(when[1])) return null;
    const kind = htmlText(first(rest, /class="percent">([\s\S]*?)<\/p>/)).toLowerCase();
    const investors = backersIn(htmlText(first(rest, /Investors:<\/strong>([\s\S]*?)<\/p>/)));
    const amountEur = sum ? Math.round(Number(sum[1].replace(/,/g, '')) * { K: 1e3, M: 1e6, B: 1e9, '': 1 }[(sum[2] || '').toUpperCase()]) : null;
    return amountEur || investors.length ? { date: `${when[2]}-${String(MONTHS.indexOf(when[1]) + 1).padStart(2, '0')}`, stage: CAT_STAGE[kind] || '', amountEur: amountEur || null, investors } : null;
  }).filter(Boolean).sort((a, b) => (a.date < b.date ? 1 : -1));
}

function parseCataloniaPage(html) {
  const s = clean(html);
  const at = s.indexOf('id="content-frame"');
  if (at < 0) return null;
  const own = s.slice(at);
  const link = (cls) => { const u = decodeHtml(first(own, new RegExp(`<a class="${cls}" href="(https?://[^"]{4,})"`))); return /^https?:\/\/[^/]+\.[a-z]/i.test(u) ? u : ''; };
  const city = theCity(first(htmlText(first(own, /<strong class="company-name"[^>]*>[\s\S]*?<\/strong>([\s\S]*?)<\/p>/)), /\b\d{5}\s+([^\d(]+?)(?:\s*\(|\s+https?:|$)/));
  const people = Number(first(own, /id="employeesTxt" value="(\d+)"/));
  return {
    website: link('web'), twitter: link('twitter'), linkedin: link('linkedin'),
    description: htmlText(first(own, /description-container">[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)),
    tags: catTags([...listed(own, 'industries'), ...listed(own, 'technologies')]),
    founded: Number(htmlText(first(own, /class="founded information-item">[\s\S]*?<strong[^>]*>([\s\S]*?)<\/strong>/))) || '',
    teamSize: people > 0 && people < 5000 ? people : '',
    location: city ? `${city.replace(/^\p{Lu}+$/u, (w) => w[0] + w.slice(1).toLowerCase())}, Spain` : 'Catalonia, Spain',
    raised: parseRaised(own),
  };
}

async function fetchCatalonia({ fetchFn = fetchWithTimeout, known, maxPages = 150 } = {}) {
  const items = [], seen = new Set();
  for (let n = 1; n <= maxPages; n++) {
    const res = await fetchFn(`${CATALONIA}/list-of-startups?pageNumber=${n}`, { method: 'POST', headers: HEADERS });
    if (!res.ok) throw new Error(`HTTP ${res.status} from the Catalonia directory`);
    const html = await res.text();
    const fresh = parseCataloniaList(html).filter((c) => !seen.has(c.sourceUrl) && seen.add(c.sourceUrl));
    items.push(...fresh);
    const last = Math.max(0, ...[...html.matchAll(/eventPagination\((\d+)\)/g)].map((m) => Number(m[1])));
    if (!fresh.length || n >= last) break;
  }
  return withPages('catalonia', items, parseCataloniaPage, { fetchFn, known });
}

// --- imec.istart (Belgium) ------------------------------------------------------

const IMEC = 'https://www.imecistart.com/portfolio';
const field = (html, name) => all(html, new RegExp(`fs-list-field="${name}"[^>]*>([\\s\\S]*?)</`, 'g'));
function parseImecList(html) {
  return clean(html).split('class="portfolio-item ').slice(1).map((s) => ({
    name: field(s, 'name')[0] || '', description: field(s, 'desc')[0] || '', year: field(s, 'year')[0] || '',
    country: normalizeCountry(field(s, 'country')[0] || '') || '',
    status: { acquired: 'acquired', exit: 'acquired', inactive: 'inactive', stopped: 'inactive' }[(field(s, 'status')[0] || '').toLowerCase()] || '',
    tags: [...field(s, 'domain'), ...field(s, 'technologies')].filter((t) => t !== 'Other').map((t) => t.replace(/\s*\(.*\)$/, '')),
    sourceUrl: `https://www.imecistart.com${first(s, /href="(\/portfolio\/[^"?#]+)"/)}`, program: 'imec.istart',
  })).filter((c) => c.name && /portfolio\/./.test(c.sourceUrl));
}
const parseImecPage = (html) => ({ website: decodeHtml([...clean(html).matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).find((u) => !/imec|website-files|linkedin|facebook|instagram|twitter|x\.com|youtube|google|cookie|webflow/i.test(u)) || '') });

// Webflow lists are split in pages: "?d3aa834c_page=2".
async function flowPages(url, parse, fetchFn, max = 60) {
  const out = [], seen = new Set();
  let next = url;
  for (let n = 1; next && n <= max; n++) {
    const html = await page(next, fetchFn);
    const fresh = parse(html).filter((c) => { const k = `${c.name}|${c.website || c.sourceUrl}`; return !seen.has(k) && seen.add(k); });
    if (!fresh.length) break;
    out.push(...fresh);
    const q = [...html.matchAll(/href="\?([0-9a-f]+_page=(\d+))"/g)].find((m) => Number(m[2]) === n + 1);
    next = q ? `${url}?${q[1]}` : '';
    if (next) await pause(300);
  }
  return out;
}
async function fetchImec({ fetchFn = fetchWithTimeout, known } = {}) {
  return withPages('imec', await flowPages(IMEC, parseImecList, fetchFn), parseImecPage, { fetchFn, known });
}

// --- Kima Ventures (France, US and worldwide) ------------------------------------

const KIMA = 'https://www.kimaventures.com/portfolio';
function parseKima(html) {
  return (nextData(html).props.pageProps.companies || []).map((c) => ({
    name: htmlText(c.name), website: c.url || '', description: htmlText(c.description || ''),
    country: normalizeCountry((c.country || {}).name || '') || '', tags: (c.sector || []).map((t) => (typeof t === 'string' ? t : t.name || '')).filter(Boolean),
    sourceUrl: KIMA, program: 'Kima Ventures',
  })).filter((c) => c.name);
}

// --- Andreessen Horowitz (US) -----------------------------------------------------
// Facts only: the text about each company is theirs.

const A16Z = 'https://a16z.com/portfolio/';
function parseA16z(html) {
  const start = html.search(/\[\{"id":"\d+","/);
  if (start < 0) return [];
  // The list is one array inside a script: read up to its closing bracket.
  let depth = 0, text = false, end = start;
  for (; end < html.length; end++) {
    const ch = html[end];
    if (text) { if (ch === '\\') end++; else if (ch === '"') text = false; } else if (ch === '"') text = true; else if (ch === '[' || ch === '{') depth++; else if (ch === ']' || ch === '}') { if (--depth === 0) break; }
  }
  return JSON.parse(html.slice(start, end + 1)).map((c) => {
    const stage = [].concat(c.stage || []);
    const social = (re) => ((c.socials || []).find((s) => re.test(s.url || '')) || {}).url || '';
    return {
      name: htmlText(c.title), website: c.web || '', linkedin: social(/linkedin\.com\/company/i), twitter: social(/(twitter|\/\/(www\.)?x)\.com\//i),
      founded: Number(c.year_founded) || '', stage: stage.includes('seed') ? 'Seed' : '',
      status: stage.includes('m&a') ? 'acquired' : stage.includes('ipo') || stage.includes('spac') ? 'public' : '',
      founders: String(c.founders || '').split(/,|\s(?:and|&)\s/).map((n) => ({ name: htmlText(n), role: 'Founder' })).filter((p) => /^\p{Lu}[\p{L}.'’-]*(\s+[\p{L}.'’-]+){1,4}$/u.test(p.name)),
      sourceUrl: A16Z, program: 'Andreessen Horowitz portfolio',
    };
  }).filter((c) => c.name);
}

// --- Index Ventures (Europe, US) ------------------------------------------------------
// Facts only, as above. Each company's page starts its keywords with the city.

const INDEX = 'https://www.indexventures.com/companies/';
const parseIndexList = (html) => [...String(html).matchAll(/"url":\s*"(https:\/\/www\.indexventures\.com\/companies\/[^"/]+\/)",\s*"name":\s*"((?:[^"\\]|\\.)+)"/g)].map((m) => ({ sourceUrl: m[1], name: htmlText(JSON.parse(`"${m[2]}"`)), program: 'Index Ventures portfolio' }));
const INDEX_CITIES = { London: 'United Kingdom', Paris: 'France', Berlin: 'Germany', Stockholm: 'Sweden', Amsterdam: 'Netherlands', 'San Francisco': 'United States', 'New York': 'United States', 'Los Angeles': 'United States', 'Palo Alto': 'United States', 'Mountain View': 'United States', Boston: 'United States', 'Tel Aviv': 'Israel', Copenhagen: 'Denmark', Helsinki: 'Finland', Dublin: 'Ireland', Munich: 'Germany', Zurich: 'Switzerland', Madrid: 'Spain', Barcelona: 'Spain', Milan: 'Italy', Brussels: 'Belgium', Oslo: 'Norway', Seattle: 'United States', Austin: 'United States', Chicago: 'United States', Toronto: 'Canada', Tallinn: 'Estonia', Vienna: 'Austria', Lisbon: 'Portugal' };
function parseIndexPage(html) {
  const words = decodeHtml(first(html, /<meta[^>]+name="keywords"[^>]+content="([^"]+)"/)).split(/\s*,\s*/).filter(Boolean);
  const city = words.find((w) => Object.hasOwn(INDEX_CITIES, w)) || '';
  const country = city ? INDEX_CITIES[city] : words.map((w) => normalizeCountry(w)).find(Boolean) || '';
  return {
    website: decodeHtml([...clean(html).matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).find((u) => !/indexventures|linkedin|twitter|\/\/x\.com|notoptional|facebook|instagram|youtube|google|typeform|vimeo/i.test(u)) || ''),
    location: city ? `${city}, ${country}` : '', country,
    tags: words.filter((w) => w !== city && !COUNTRIES.includes(w) && !normalizeCountry(w)).slice(city ? 0 : 1),
  };
}
async function fetchIndex({ fetchFn = fetchWithTimeout, known } = {}) {
  return withPages('indexventures', parseIndexList(await page(INDEX, fetchFn)), parseIndexPage, { fetchFn, known });
}

// --- Khosla Ventures (US) -----------------------------------------------------------------

const KHOSLA = 'https://www.khoslaventures.com/portfolio';
const parseKhosla = (html) => [...clean(html).matchAll(/<a[^>]*href="(https?:\/\/[^"]+)"[^>]*class="company-card-wrapper[^"]*"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
  name: htmlText(first(m[2], /back-company-title">([\s\S]*?)<\/div>/)), website: decodeHtml(m[1]), description: htmlText(first(m[2], /company-card-title">([\s\S]*?)<\/div>/)),
  status: /[A-Z]{2,}/.test(htmlText(first(m[2], /stock-ticker-text[^>]*>([\s\S]*?)<\/div>/))) ? 'public' : '', sourceUrl: KHOSLA, program: 'Khosla Ventures',
})).filter((c) => c.name);

// --- Point Nine (Europe) ---------------------------------------------------------------------

const POINTNINE = 'https://www.pointnine.com/all-companies';
const parsePointNine = (html) => clean(html).split('tooltip="source"').slice(1).map((s) => {
  const facts = all(s.slice(0, s.indexOf('hidden-fields')), /<div[^>]*>([^<]+)<\/div>/g);
  const status = facts.find((x) => /^(active|acquired|exited|ipo|public|closed|inactive)$/i.test(x)) || '';
  const country = normalizeCountry(field(s, 'country')[0] || '') || '';
  const at = facts.findIndex((x) => /^\p{Regional_Indicator}{2}/u.test(x));
  const city = at >= 0 && !/^\p{Regional_Indicator}/u.test(facts[at + 1] || '') ? facts[at + 1] : '';
  return {
    name: htmlText(first(s, /sort="name">([\s\S]*?)<\/div>/)), website: decodeHtml(first(s, /href="(https?:\/\/[^"]+)"/)), description: htmlText(first(s, /tooltip="paragraph">([\s\S]*?)<\/p>/)),
    year: facts.find((x) => /^20\d\d$/.test(x)) || '', country, location: city && country && city !== country ? `${city}, ${country}` : country,
    tags: field(s, 'focus'), status: /acquired|exited/i.test(status) ? 'acquired' : /ipo|public/i.test(status) ? 'public' : /closed|inactive/i.test(status) ? 'inactive' : '',
    sourceUrl: POINTNINE, program: 'Point Nine',
  };
}).filter((c) => c.name);

// --- Northzone (Europe, US) ------------------------------------------------------------------------------

const NORTHZONE = 'https://northzone.com/portfolio';
const NZ_INDUSTRY = (t) => !normalizeCountry(t);
function parseNorthzoneList(html) {
  const s = clean(html);
  const at = [...s.matchAll(/href="(\/portfolio\/[^"?#]+)"[^>]*filters5_company-link-absolute/g)];
  return at.map((m, i) => {
    const own = s.slice(m.index, i + 1 < at.length ? at[i + 1].index : m.index + 6000);
    const facts = [...own.matchAll(/fs-cmsfilter-field="industry"[^>]*>([\s\S]*?)<\/div>/g)].map((x) => htmlText(x[1]));
    const status = htmlText(first(own, /fs-cmsfilter-field="status"[^>]*>([\s\S]*?)<\/div>/));
    return {
      name: htmlText(first(own, /fs-cmsfilter-field="name"[^>]*>([\s\S]*?)<\/div>/)), sourceUrl: `https://northzone.com${m[1]}`, tags: facts.filter(NZ_INDUSTRY),
      country: facts.map((t) => normalizeCountry(t)).find(Boolean) || '', status: /ipo|public|listed/i.test(status) ? 'public' : /exit|acquired/i.test(status) ? 'acquired' : '', program: 'Northzone',
    };
  }).filter((c) => c.name);
}
const parseNorthzonePage = (html) => ({ website: decodeHtml(first(clean(html), /<a[^>]*href="(https?:\/\/[^"]+)"[^>]*>(?:(?!<\/a>)[\s\S])*?company website/i)) });
async function fetchNorthzone({ fetchFn = fetchWithTimeout, known } = {}) {
  return withPages('northzone', await flowPages(NORTHZONE, parseNorthzoneList, fetchFn), parseNorthzonePage, { fetchFn, known });
}

// --- SV Angel (US) -----------------------------------------------------------------------------------------------

const SVANGEL = 'https://svangel.com/portfolio';
const parseSvAngel = (html) => ((((nextData(html).props.pageProps.data || {}).investmentsListCollection || {}).items) || []).map((c) => ({
  name: htmlText(c.internalTitle), website: c.url || '', tags: c.sector || [], sourceUrl: SVANGEL, program: 'SV Angel',
})).filter((c) => c.name);

// --- SBIR (US government) -------------------------------------------------------------------------------------------
// The US government's Small Business Innovation Research awards: research money
// without equity, a public file of every award since 1983. Only young firms
// that got their first award in the last years, and no "SBIR mills" that live on
// awards. The file is 370 MB and changes about once a month at most, so it is
// only read when it is newer than the one read last.

const SBIR = 'https://data.www.sbir.gov/awarddatapublic/award_data.csv';
const SBIR_STATE = path.resolve(__dirname, '../../data/_state/sbir.json');
const SBIR_SINCE = 2019, SBIR_MOST = 12, SBIR_TEAM = 50;
const AGENCY = { 'Department of Health and Human Services': 'NIH', 'Department of Defense': 'Department of Defense', 'National Science Foundation': 'NSF', 'Department of Energy': 'Department of Energy', 'National Aeronautics and Space Administration': 'NASA', 'Department of Agriculture': 'USDA', 'Department of Homeland Security': 'Homeland Security', 'Department of Commerce': 'Department of Commerce', 'Department of Education': 'Department of Education', 'Department of Transportation': 'Department of Transportation', 'Environmental Protection Agency': 'EPA' };
// Firms that sell hours, not a product, and titles that say nothing.
const NOT_A_STARTUP = /\b(consult\w*|services|solutions|associates|contract\w*|staffing|engineering|enterprises|research|laborator(y|ies)|institute|university|foundation|partners|holdings|group|farms?|ranch|school|hospital|clinic)\b/i;
const NO_TITLE = /^open (call|topic)|^(n\/?a|tbd|none)$|clear air force stakeholder|innovative defense-related/i;
const US_STATE = 'AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC Washington DC,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,PR Puerto Rico,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming'
  .split(',').reduce((o, s) => ({ ...o, [s.slice(0, 2)]: s.slice(3) }), {});

// Rows of a CSV that comes in pieces; a cell may hold line breaks and commas.
async function* csvRows(chunks) {
  const decoder = new TextDecoder();
  let row = [], cell = '', inside = false, quote = false;
  for await (const chunk of chunks) {
    const s = typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true });
    let from = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      if (quote) { // the character after a quote inside a quoted cell
        quote = false;
        if (ch === 34) { cell += '"'; from = i + 1; continue; }
        inside = false; from = i;
      }
      if (inside) { if (ch === 34) { cell += s.slice(from, i); quote = true; from = i + 1; } continue; }
      if (ch === 34) { cell += s.slice(from, i); inside = true; from = i + 1; } else if (ch === 44) { row.push(cell + s.slice(from, i)); cell = ''; from = i + 1; } else if (ch === 10) { row.push((cell + s.slice(from, i)).replace(/\r$/, '')); cell = ''; from = i + 1; yield row; row = []; }
    }
    if (!quote) cell += s.slice(from);
  }
  if (cell || row.length) { row.push(cell); yield row; }
}

const firmKey = (name) => name.toLowerCase().replace(/&/g, 'and').replace(/\b(inc|incorporated|llc|l\.l\.c|corp|corporation|ltd|limited|company|co|pbc|lp)\b\.?/g, '').replace(/[^a-z0-9]/g, '');
const firmName = (name, text) => spoken(collapseSpaces(name).replace(/\s*,?\s*\b(inc|incorporated|llc|l\.l\.c|corp|corporation|ltd|limited|pbc|p\.b\.c|lp)\b\.?\s*$/i, '').replace(/[\s,]+$/, ''), text);
const FREE_SITE = /^(n\/?a|none|https?:\/\/(n\/?a|none))$|gmail|yahoo\.|linkedin\.com|facebook\.com|sites\.google|wixsite|hotmail|\.edu(\/|$)|\.gov(\/|$)/i;

// One startup per firm, from all its awards.
async function readSbir(rows) {
  let at = null;
  const firms = new Map();
  for await (const row of rows) {
    if (!at) { at = Object.fromEntries(row.map((k, i) => [k.replace(/^\ufeff/, '').trim(), i])); continue; }
    if (row.length < 28) continue;
    const get = (k) => collapseSpaces(row[at[k]] || '');
    const key = firmKey(get('Company')), year = Number(get('Award Year'));
    if (!key || !year) continue;
    const f = firms.get(key) || firms.set(key, { first: 9999, last: 0, n: 0 }).get(key);
    f.n++;
    f.first = Math.min(f.first, year);
    f.sum = (f.sum || 0) + (Number(get('Award Amount').replace(/[$,]/g, '')) || 0);
    if (year >= f.last) {
      const phase = get('Phase');
      Object.assign(f, { last: year, name: get('Company'), title: get('Award Title'), agency: AGENCY[get('Agency')] || get('Agency'), phase, city: get('City'), state: get('State'), team: Math.round(Number(get('Number Employees').replace(/,/g, ''))) || 0, text: String(row[at.Abstract] || '').slice(0, 3000) });
    }
    const site = get('Company Website');
    if (site && !FREE_SITE.test(site)) f.site = site;
  }
  return [...firms.values()]
    .filter((f) => f.first >= SBIR_SINCE && f.n <= SBIR_MOST && f.site && f.team > 0 && f.team <= SBIR_TEAM && !NOT_A_STARTUP.test(f.name) && !/\b(?:since|founded in|established in|incorporated in) (?:19\d\d|200\d)\b/i.test(f.text))
    .map((f) => {
      const state = US_STATE[f.state] || '', city = f.city.toLowerCase().replace(/(^|[\s.-])\p{L}/gu, (w) => w.toUpperCase());
      const title = f.title.replace(/^(sbir|sttr)?\s*(fast[- ]track|direct to phase ii|phase\s+(i|ii|1|2)b?)?\s*[:-]\s*/i, '').replace(/[\s.]+$/, '');
      const from = /^(Department|Homeland)/.test(f.agency) ? `the US ${f.agency}` : f.agency;
      return {
        name: firmName(f.name, f.text), website: /^https?:/i.test(f.site) ? f.site : `https://${f.site}`, country: 'United States', location: [city, state, 'United States'].filter(Boolean).join(', '),
        // Until the startup's own website describes it (src/websites.js).
        description: awardText({ title: NO_TITLE.test(title) ? '' : title, agency: from, phase: f.phase, year: f.last }),
        award: { ...(NO_TITLE.test(title) ? {} : { title }), agency: from, phase: f.phase, year: f.last, count: f.n, amountUsd: Math.round(f.sum) },
        year: f.first, teamSize: f.team, sourceUrl: 'https://www.sbir.gov/awards', program: 'US SBIR awards',
      };
    });
}

async function fetchSbir({ fetchFn = fetchWithTimeout, dir, state = SBIR_STATE } = {}) {
  const bySource = path.join(dir || path.resolve(__dirname, '../../data/by-source'), 'sbir.json');
  const head = await fetchFn(SBIR, { method: 'HEAD', headers: HEADERS });
  if (!head.ok) throw new Error(`HTTP ${head.status} from sbir.gov`);
  const stamp = head.headers.get('last-modified') || '';
  let had = {};
  try { had = JSON.parse(fs.readFileSync(state, 'utf8')); } catch (_) { /* first run */ }
  if (stamp && had.stamp === stamp && fs.existsSync(bySource)) return JSON.parse(fs.readFileSync(bySource, 'utf8')).filter((c) => c.listed !== false);
  const res = await fetchFn(SBIR, { headers: HEADERS }, 900000);
  if (!res.ok) throw new Error(`HTTP ${res.status} from sbir.gov`);
  const out = (await readSbir(csvRows(Readable.fromWeb(res.body)))).map((c) => more(record('sbir', c), c));
  fs.mkdirSync(path.dirname(state), { recursive: true });
  fs.writeFileSync(state, `${JSON.stringify({ stamp, firms: out.length })}\n`);
  return out;
}

// record() of worldwide.js has no place for these.
const more = (rec, c) => {
  if (c.stage) rec.stage = c.stage;
  if (c.teamSize) rec.teamSize = c.teamSize;
  if (c.award) rec.extra.award = c.award;
  return rec;
};
const onePage = (source, url, parse) => async ({ fetchFn = fetchWithTimeout } = {}) => parse(await page(url, fetchFn)).map((c) => more(record(source, c), c));

const BACKERS = {
  catalonia: fetchCatalonia,
  sbir: fetchSbir,
  kima: onePage('kima', KIMA, parseKima),
  a16z: onePage('a16z', A16Z, parseA16z),
  indexventures: fetchIndex,
  northzone: fetchNorthzone,
  svangel: onePage('svangel', SVANGEL, parseSvAngel),
  pointnine: async ({ fetchFn = fetchWithTimeout } = {}) => (await flowPages(POINTNINE, parsePointNine, fetchFn)).map((c) => record('pointnine', c)),
  khosla: onePage('khosla', KHOSLA, parseKhosla),
  imec: fetchImec,
};

module.exports = {
  BACKERS, spoken, csvRows, readSbir, parseCataloniaList, parseCataloniaPage, parseImecList, parseImecPage, parseKima, parseA16z, parseIndexList, parseIndexPage,
  parseKhosla, parsePointNine, parseNorthzoneList, parseNorthzonePage, parseSvAngel,
};
