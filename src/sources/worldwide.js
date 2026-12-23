// Sixteen accelerators and startup programs that publish their startups as an
// open list: Creative Destruction Lab, StartX, ERA, parallel18, Seedcamp,
// Startup Wise Guys, Startmate, J-Startup, Iterative, Surge, Baobab Network,
// Platanus, Astana Hub, Start-Up Chile, Village Global and Founders Factory.
//
// Each has a parser (page -> facts, tested on saved snippets) and a fetcher
// (which pages to read). What a list does not say is left empty: a program's
// own city is never taken for the startup's country. Email addresses shown on
// some of these pages are not collected.

const fs = require('fs');
const path = require('path');
const { addHttps, collapseSpaces } = require('../normalize');
const { decodeHtml, htmlText } = require('../html');
const { fetchWithTimeout } = require('../http');
const { COUNTRY_CODES } = require('../data/countries');
const { ASTANA_HUB } = require('../data/astana-hub');

const HEADERS = {
  'User-Agent': 'open-dataset-sync/1.0',
  Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};
const BY_SOURCE = path.resolve(__dirname, '../../data/by-source');
const COUNTRY_OF_CODE = Object.fromEntries(Object.entries(COUNTRY_CODES).map(([name, code]) => [code, name]));
// A startup page that was read before is read again about every two weeks.
const REFRESH_DAYS = 14;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The words each list uses, in the words the rest of the dataset uses.
const TAG_NAMES = {
  'Artificial Intelligence': ['AI'], 'AI & Data': ['AI', 'Data'], 'AI & AI control technology': ['AI'],
  'FinTech & Finance': ['Fintech'], 'Entertainment & Media': ['Entertainment', 'Media'],
  'E-Commerce': ['E-commerce'], 'E-Commerce & Marketplace': ['E-commerce', 'Marketplace'], 'eCommerce & Retail': ['E-commerce', 'Retail'],
  'AgriTech & Food': ['Agriculture', 'Foodtech'], AgriFood: ['Agriculture', 'Foodtech'],
  'HealthTech & Biotech': ['Healthtech', 'Biotech'], 'Healthcare and MedTech': ['Healthcare', 'Medtech'], 'Medical Engineering & Biotechnology': ['Medtech', 'Biotech'],
  'SaaS & Enterprise Software': ['SaaS', 'Enterprise Software'], 'Legal & Compliance': ['Legal tech'], 'Legal and RegTech': ['Legal tech'],
  'HR & Productivity': ['HR Tech'], 'CleanTech & Energy': ['Cleantech', 'Energy'], 'Energy & Society': ['Energy'],
  'Consumer Goods & Retail': ['Consumer', 'Retail'], 'Logistics & Transportation': ['Logistics', 'Transportation'],
  'Marketing & Sales': ['Marketing', 'Sales'], 'Industrial & Manufacturing': ['Manufacturing'], 'Manufacturing & Material': ['Manufacturing', 'Materials'],
  'Tourism & Hospitality': ['Travel', 'Hospitality'], 'Blockchain & Crypto': ['Blockchain'], 'Web 3': ['Web3'],
  'Real Estate & Housing': ['Real Estate'], 'Proptech/Real Estate': ['Real Estate'], 'IoT device & ICT': ['IoT'], Robot: ['Robotics'],
  'Cyber Security': ['Cybersecurity'], 'Cyber & Data': ['Cybersecurity', 'Data'], Defence: ['Defense'], Marketplaces: ['Marketplace'],
  'XR/AR/VR': ['AR/VR'], 'Connectivity and Transporation': ['Transportation'], 'Cleantech and waste managment': ['Cleantech'],
  'Retail, Wholesales and Consumer products': ['Retail', 'Consumer'], 'Developer and IT Tools': ['Developer Tools'], 'Health and Biotech': ['Healthcare', 'Biotech'],
  'Education and Learning': ['Education'], 'AI/ML': ['AI'], 'Aerospace/Defense': ['Aerospace', 'Defense'], 'Media/Telco': ['Media', 'Telecom'],
};
const named = (tag) => (Object.hasOwn(TAG_NAMES, tag) ? TAG_NAMES[tag] : [tag]);

// --- Shared shape -----------------------------------------------------------

function record(source, f) {
  const year = Number(f.year);
  const status = f.status || '';
  return {
    source,
    name: collapseSpaces(f.name),
    description: /\p{L}/u.test(f.description || '') ? shorten(f.description) : '',
    logo: f.logo || '',
    website: siteUrl(f.website),
    sourceUrl: f.sourceUrl || '',
    location: f.location || '',
    region: '',
    subregion: '',
    tags: [...new Set((f.tags || []).map(collapseSpaces).filter(Boolean).flatMap(named))],
    year: year >= 1990 && year <= 2100 ? year : '',
    program: f.program || '',
    programSlugs: [source],
    ...(f.founded ? { founded: f.founded } : {}),
    ...(status ? { status } : {}),
    isExit: status === 'acquired' || status === 'public' || f.isExit === true,
    isUnicorn: false,
    isBCorp: false,
    isCurrentSession: false,
    founders: (f.founders || []).map((p) => ({ name: collapseSpaces(p.name), role: p.role || '', linkedin: p.linkedin || '' })).filter((p) => p.name),
    social: { linkedin: addHttps(f.linkedin || ''), twitter: addHttps(f.twitter || ''), facebook: '', crunchbase: addHttps(f.crunchbase || '') },
    extra: { country: f.country || '' },
  };
}

// "http://" alone, "#" and links to nowhere are not websites.
function siteUrl(url) {
  const u = addHttps(decodeHtml(url || '').trim());
  try {
    return new URL(u).hostname.includes('.') ? u : '';
  } catch (_) {
    return '';
  }
}

// Some programs publish a whole page about a startup. Keep the first sentences.
function shorten(text, max = 600) {
  const t = collapseSpaces(text || '');
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return end > max / 3 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:–-]+$/, '')}…`;
}

const first = (html, re) => (String(html).match(re) || [])[1] || '';
// Comments go first: J-Startup comments out the link of a startup that closed.
const clean = (html) => String(html).replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/gi, '');
const meta = (html, name) => htmlText(first(html, new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]*content="([^"]*)"`)) || first(html, new RegExp(`<meta[^>]+content="([^"]*)"[^>]*(?:name|property)="${name}"`)));
const absolute = (base, url) => {
  try {
    return url ? new URL(decodeHtml(url), base).href : '';
  } catch (_) {
    return '';
  }
};

async function page(url, fetchFn) {
  const res = await fetchFn(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.text();
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    })
  );
  return out;
}

// What the dataset already knows about a source, by the startup's own page.
function knownPages(source, dir = BY_SOURCE) {
  try {
    const list = JSON.parse(fs.readFileSync(path.join(dir, `${source}.json`), 'utf8'));
    return new Map(list.filter((c) => c.sourceUrl).map((c) => [c.sourceUrl, c]));
  } catch (_) {
    return new Map();
  }
}

const KEEP = ['stage', 'teamSize', 'description', 'logo', 'website', 'tags', 'year', 'founded', 'program', 'status', 'isExit', 'founders', 'social', 'location', 'extra'];

// Add to each item what its own page says. New startups are always read; the
// others take turns, so a daily run reads a small part of the pages. An item
// whose page is not read (or fails) keeps what was known.
async function withPages(source, items, read, { fetchFn, known = knownPages(source), concurrency = 4, today = new Date() } = {}) {
  const day = Math.floor(today.getTime() / 864e5) % REFRESH_DAYS;
  const turn = (url) => [...url].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7) % REFRESH_DAYS;
  return mapLimit(items, concurrency, async (item) => {
    const old = known.get(item.sourceUrl);
    if (!old || turn(item.sourceUrl) === day) {
      try {
        const facts = read(await page(item.sourceUrl, fetchFn), item.sourceUrl);
        if (facts) {
          const f = { ...item, ...Object.fromEntries(Object.entries(facts).filter(([, v]) => v && (!Array.isArray(v) || v.length))) };
          const rec = Object.assign(record(source, f), f.stage && { stage: f.stage }, f.teamSize && { teamSize: f.teamSize });
          if (f.raised) rec.extra.raised = f.raised;
          return rec;
        }
      } catch (_) {
        // The list entry still counts.
      }
    }
    const rec = record(source, item);
    if (old) for (const k of KEEP) if (old[k] !== undefined && old[k] !== '') rec[k] = old[k];
    return rec;
  });
}

// Some pages show a startup twice (say, once under "current" and once in its
// batch). Keep one entry with the facts of both and the earlier batch.
function mergeDoubles(items) {
  const seen = new Map();
  for (const c of items) {
    const key = c.name.toLowerCase();
    const had = seen.get(key);
    const sites = had ? [had, c].map((x) => siteUrl(x.website)).filter(Boolean).map((u) => new URL(u).hostname.replace(/^www\./, '')) : [];
    if (!had || (sites.length === 2 && sites[0] !== sites[1])) {
      seen.set(had ? `${key} ${seen.size}` : key, { ...c });
      continue;
    }
    for (const [k, v] of Object.entries(c)) {
      const empty = !had[k] || (Array.isArray(had[k]) && !had[k].length) || (k === 'website' && !siteUrl(had[k]));
      if (v && empty && k !== 'program' && k !== 'year') had[k] = v;
    }
    if (!had.year || (c.year && Number(c.year) <= Number(had.year))) Object.assign(had, { program: c.program, year: c.year });
  }
  return [...seen.values()];
}

const urlsFromSitemap = (xml, re) => [...new Set([...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decodeHtml(m[1])).filter((u) => re.test(u)))];

// --- Creative Destruction Lab (Canada, US, Europe, Australia) ----------------

const CDL = 'https://creativedestructionlab.com/companies/';

function parseCdlList(html) {
  return clean(html)
    .split(/<div class="unit">/)
    .slice(1)
    .map((chunk) => ({
      sourceUrl: first(chunk, /href="(https:\/\/creativedestructionlab\.com\/companies\/[^"#?]+\/)"/),
      // The class is called "location", but it holds the name.
      name: htmlText(first(chunk, /class="companybio-location"[^>]*>([\s\S]*?)<\/p>/)),
      tags: htmlText(first(chunk, /class="companybio-stream"[^>]*>([\s\S]*?)<\/p>/)).split(/,\s*/).filter((t) => t && t !== 'Prime'),
      logo: decodeHtml(first(chunk, /<img[^>]+src="([^"]+)"/)),
      program: 'Creative Destruction Lab',
    }))
    .filter((c) => c.sourceUrl && c.name);
}

function parseCdlPage(html) {
  const s = clean(html);
  const fact = (label) => htmlText(first(s, new RegExp(`<strong>${label}:</strong>([\\s\\S]*?)</p>`)));
  const website = decodeHtml(first(s, /class="[^"]*company-website-link[^"]*"\s+href="([^"]*)"/));
  const site = fact('Site').split(',')[0].trim();
  return {
    description: htmlText(first(s, /<div class="article-body">[\s\S]*?<\/h2>([\s\S]*?)<\/div>/)) || meta(html, 'og:description'),
    website: /creativedestructionlab\.com/i.test(website) ? '' : website,
    program: site ? `Creative Destruction Lab ${site.replace(/^CDL[\s-]*/i, '')}`.trim() : '',
    year: first(fact('Cohort Year'), /(\d{4})/),
  };
}

async function fetchCdl({ fetchFn = fetchWithTimeout, known } = {}) {
  const items = parseCdlList(await page(CDL, fetchFn));
  if (!items.length) throw new Error('Creative Destruction Lab list returned no companies');
  return mergeDoubles(await withPages('cdl', items, parseCdlPage, { fetchFn, known, concurrency: 6 }));
}

// --- StartX (Stanford) --------------------------------------------------------

const STARTX = 'https://startx.com/companies';

function parseStartx(html) {
  const s = clean(html);
  const med = s.indexOf('StartX Med Companies');
  const seen = new Map();
  for (const m of s.matchAll(/<div class="logo">\s*<a href="([^"]*)"[^>]*>\s*<img src="([^"]*)" alt="([^"]*)"/g)) {
    const name = htmlText(m[3]);
    if (!name) continue;
    const key = name.toLowerCase();
    const inMed = med > 0 && m.index > med;
    const had = seen.get(key);
    // Medical startups are listed twice: once with everybody, once on their own.
    if (had) {
      if (inMed) had.tags = ['Health'];
      if (!siteUrl(had.website)) had.website = m[1];
      continue;
    }
    seen.set(key, {
      name,
      website: m[1],
      logo: /\.txt|open-uri/.test(m[2]) ? '' : absolute(STARTX, m[2]),
      tags: inMed ? ['Health'] : [],
      program: 'StartX',
      sourceUrl: STARTX,
    });
  }
  return [...seen.values()];
}

async function fetchStartx({ fetchFn = fetchWithTimeout } = {}) {
  return parseStartx(await page(STARTX, fetchFn)).map((c) => record('startx', c));
}

// --- ERA (New York) -------------------------------------------------------------

const ERA = 'https://www.eranyc.com/companies/';

function parseEra(html) {
  return clean(html)
    .split(/<article class="companies-cell/)
    .slice(1)
    .map((chunk) => {
      const text = first(chunk, /<div class="panel__wysiwyg">([\s\S]*?)<a href=/) || first(chunk, /<div class="panel__wysiwyg">([\s\S]*?)<\/article>/);
      const paragraphs = [...text.matchAll(/<p[^>]*>([\s\S]*?)(?=<\/p>|<p\b|$)/g)].map((m) => htmlText(m[1]));
      const founders = (paragraphs.find((p) => /^founders?\s*:/i.test(p)) || '').replace(/^founders?\s*:\s*/i, '');
      const batch = htmlText(first(chunk, /class="panel__program">([\s\S]*?)<\/span>/)).replace(/current companies/i, '').trim();
      const links = [...chunk.matchAll(/<a href="(https?:[^"]+)"[^>]*>\s*(Website|LinkedIn)\s*</gi)];
      const link = (kind) => decodeHtml((links.find((m) => m[2].toLowerCase() === kind) || [])[1] || '');
      return {
        name: htmlText(first(chunk, /class="panel__headline">([\s\S]*?)<\/h2>/)),
        description: paragraphs.filter((p) => p && !/^founders?\s*:/i.test(p) && !/email\s*protected|@/i.test(p)).join(' ').replace(/\s*Founders?:.*$/i, ''),
        tags: [htmlText(first(chunk, /class="panel__category">([\s\S]*?)<\/span>/))],
        program: batch ? `ERA ${batch}` : 'ERA',
        year: first(batch, /(\d{4})/),
        logo: decodeHtml(first(chunk, /panel__image" style="background-image: url\('([^']+)'/)),
        website: link('website'),
        linkedin: link('linkedin'),
        founders: founders.split(/,|&|\band\b/).map((name) => ({ name: name.trim() })).filter((p) => p.name && !/@|^(?:ph\.?d|m\.?d|mba|dds|jd)\.?$/i.test(p.name)),
        status: /acquired-icon/.test(chunk) ? 'acquired' : '',
        sourceUrl: ERA,
      };
    })
    .filter((c) => c.name);
}

async function fetchEra({ fetchFn = fetchWithTimeout } = {}) {
  return mergeDoubles(parseEra(await page(ERA, fetchFn))).map((c) => record('era', c));
}

// --- parallel18 (Puerto Rico) -----------------------------------------------------

const P18 = 'https://parallel18.com/startup-directory/';

function parseParallel18(html) {
  return clean(html)
    .split(/data-elementor-type="loop-item"/)
    .slice(1)
    .map((chunk) => {
      const industry = [...chunk.matchAll(/jet-listing-dynamic-terms__link">([\s\S]*?)<\/span>/g)].map((m) => htmlText(m[1]));
      const own = first(chunk, /initiatives-([a-z0-9-]+)/);
      const program = /initiatives-p18\b/.test(chunk) ? 'parallel18' : { xpand: 'parallel18 Xpand', bioleap: 'parallel18 BioLeap', vcap: 'parallel18 VCAP' }[own] || 'parallel18';
      return {
        name: htmlText(first(chunk, /<p class="elementor-heading-title[^"]*">([\s\S]*?)<\/p>/)),
        // "Clicky Pass (ClassPass)" links to ClassPass, a different company.
        website: decodeHtml(first(chunk, /<a class="elementor-element[^>]*?href="([^"]*)"/)).replace(/^https?:\/\/(www\.)?classpass\.com\/?$/, ''),
        tags: industry.flatMap((t) => t.split(/\s*,\s*/)),
        program,
        sourceUrl: P18,
      };
    })
    .filter((c) => c.name);
}

// The site asks robots to wait ten seconds between pages.
async function fetchParallel18({ fetchFn = fetchWithTimeout, wait = 10000, maxPages = 40 } = {}) {
  const all = new Map();
  for (let n = 1; n <= maxPages; n++) {
    if (n > 1) await pause(wait);
    const res = await fetchFn(n === 1 ? P18 : `${P18}${n}/`, { headers: HEADERS });
    if (!res.ok) {
      if (n === 1) throw new Error(`HTTP ${res.status} from ${P18}`);
      break;
    }
    const fresh = parseParallel18(await res.text()).filter((c) => !all.has(c.name.toLowerCase()));
    if (!fresh.length) break;
    for (const c of fresh) all.set(c.name.toLowerCase(), c);
  }
  return [...all.values()].map((c) => record('parallel18', c));
}

// --- Seedcamp (Europe) -------------------------------------------------------------

const SEEDCAMP = 'https://seedcamp.com/our-companies/';
const SEEDCAMP_TAGS = {
  ai: 'AI', climate: 'Climate', consumer: 'Consumer', crypto: 'Crypto', 'defense-resilience': 'Defense', 'developer-tools': 'Developer Tools',
  enterprise: 'Enterprise', fintech: 'Fintech', 'health-bio': 'Health', 'infra-dev-tools': 'Developer Tools', marketplaces: 'Marketplaces',
  'robotics-hardware': 'Robotics', security: 'Security',
};

function parseSeedcamp(html) {
  return clean(html)
    .split(/<div class="company__item mix/)
    .slice(1)
    .map((chunk) => ({
      name: htmlText(first(chunk, /class="company__item__name[^"]*">([\s\S]*?)<\/span>/)),
      website: decodeHtml(first(chunk, /<a href="([^"]*)"[^>]*class="[^"]*company__item__link/)),
      year: first(chunk, /class="company__item__year[^"]*">\s*(\d{4})/),
      description: htmlText(first(chunk, /class="company__item__description__content[^"]*">([\s\S]*?)<\/div>/)),
      tags: first(chunk, /^([^"]*)"/).trim().split(/\s+/).map((t) => SEEDCAMP_TAGS[t] || ''),
      program: 'Seedcamp',
      sourceUrl: SEEDCAMP,
    }))
    .filter((c) => c.name);
}

async function fetchSeedcamp({ fetchFn = fetchWithTimeout } = {}) {
  return parseSeedcamp(await page(SEEDCAMP, fetchFn)).map((c) => record('seedcamp', c));
}

// --- Startup Wise Guys (Baltics, Europe, Africa) -------------------------------------

const SWG = 'https://startupwiseguys.com/portfolio/';

function parseWiseGuys(html) {
  return [...String(html).matchAll(/data-details="([^"]+)"/g)]
    .map((m) => {
      try {
        return JSON.parse(decodeHtml(m[1]));
      } catch (_) {
        return null;
      }
    })
    .filter((d) => d && d.title)
    .map((d) => {
      const info = Object.fromEntries((d['info-items'] || []).map((i) => [i.slug, htmlText(i.value)]));
      const link = Object.fromEntries((d.links || []).map((l) => [String(l.title).toLowerCase(), l.value || '']));
      const tags = [...`${d.vertical || ''}${d.subVerticals || ''}`.matchAll(/<span[^>]*>([\s\S]*?)<\/span>/g)].map((m) => htmlText(m[1]));
      // "Gradual (ex-Onboard)"
      const batch = info.batch && info.batch !== 'Direct Investment' ? info.batch : '';
      return {
        name: htmlText(d.title),
        description: htmlText(d.description),
        website: link.website,
        twitter: link.twitter,
        crunchbase: link.crunchbase,
        // "Estonia, Turkey": the first is where it started.
        country: String(d.countryTitle || '').split(',')[0].trim(),
        location: String(d.countryTitle || '').includes(',') ? d.countryTitle.split(',').map((x) => x.trim()).join('; ') : '',
        tags,
        program: batch ? `Startup Wise Guys ${batch}` : 'Startup Wise Guys',
        year: first(batch, /(\d{4})/),
        status: /^exit/i.test(info.status || '') ? 'acquired' : '',
        founders: (info.founders || '').split(/,|&/).map((name) => ({ name: name.trim() })).filter((p) => p.name),
        sourceUrl: SWG,
      };
    });
}

async function fetchWiseGuys({ fetchFn = fetchWithTimeout } = {}) {
  return parseWiseGuys(await page(SWG, fetchFn)).map((c) => {
    const rec = record('startupwiseguys', c);
    // "Exit" there also covers shares sold on, so the status stays open.
    if (rec.status) delete rec.status;
    return rec;
  });
}

// --- Startmate (Australia and New Zealand) ---------------------------------------------

const STARTMATE = 'https://www.startmate.com/portfolio';
const STARTMATE_STATUS = { inactive: 'inactive', acquired: 'acquired', active: 'active' };

// "S25" -> Summer 2025, "MEL20" -> Melbourne 2020
function startmateCohort(code) {
  const m = String(code || '').trim().match(/^([A-Z]+)(\d{2})$/);
  if (!m) return { program: 'Startmate', year: '' };
  const label = { S: 'Summer', W: 'Winter', SYD: 'Sydney', MEL: 'Melbourne', NZ: 'New Zealand' }[m[1]] || m[1];
  return { program: `Startmate ${label} 20${m[2]}`, year: 2000 + Number(m[2]) };
}

function parseStartmateList(html) {
  const s = clean(html);
  const items = s
    .split(/<div role="listitem" class="w-dyn-item">(?=<a href="\/portfolio-companies\/)/)
    .slice(1)
    .map((chunk) => {
      const value = htmlText(first(chunk, /fs-cmsfilter-field="valuation">([\s\S]*?)<\/div>/)).toLowerCase();
      return {
        sourceUrl: absolute(STARTMATE, first(chunk, /href="(\/portfolio-companies\/[^"]+)"/)),
        name: htmlText(first(chunk, /fs-cmsfilter-field="company-name"[^>]*>([\s\S]*?)<\/h3>/)),
        description: htmlText(first(chunk, /<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/)),
        logo: '',
        status: STARTMATE_STATUS[value] || '',
        ...startmateCohort(htmlText(first(chunk, /fs-cmsfilter-field="cohort">([\s\S]*?)<\/div>/))),
      };
    })
    .filter((c) => c.sourceUrl && c.name);
  return { items, pages: [...new Set([...s.matchAll(/href="\?([0-9a-f]+)_page=(\d+)"/g)].map((m) => m[1]))] };
}

function parseStartmatePage(html) {
  const s = clean(html);
  const body = s.slice(Math.max(0, s.search(/<h1/)));
  const own = body.split(/More from/)[0];
  const links = [...own.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ url: decodeHtml(m[1]), text: htmlText(m[2]) }));
  const site = links.find((l) => /visit website/i.test(l.text));
  const linkedin = links.find((l) => /linkedin\.com\/(company|school|showcase)\//i.test(l.url));
  const founders = own
    .split(/<div role="listitem"/)
    .filter((card) => /class="founder_name">/.test(card))
    .map((card) => ({
      name: htmlText(first(card, /class="founder_name">([\s\S]*?)<\/div>/)),
      role: 'Founder',
      linkedin: decodeHtml(first(card, /href="(https?:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/[^"]+)"/)),
    }));
  const tags = [...own.matchAll(/class="pc_chip"><div>([\s\S]*?)<\/div>/g)].map((m) => htmlText(m[1]));
  return { website: site ? site.url : '', linkedin: linkedin ? linkedin.url : '', founders, tags, logo: decodeHtml(first(own, /<img src="([^"]+)"[^>]*class="pc_logo"/)) };
}

async function fetchStartmate({ fetchFn = fetchWithTimeout, known, maxPages = 15 } = {}) {
  const all = new Map();
  const head = parseStartmateList(await page(STARTMATE, fetchFn));
  const add = (items) => items.filter((c) => !all.has(c.sourceUrl) && all.set(c.sourceUrl, c)).length;
  add(head.items);
  // The page holds two lists (cards and rows), each with its own page number.
  for (const key of head.pages) {
    for (let n = 2; n <= maxPages; n++) {
      if (!add(parseStartmateList(await page(`${STARTMATE}?${key}_page=${n}`, fetchFn)).items)) break;
    }
  }
  if (!all.size) throw new Error('Startmate portfolio returned no companies');
  return withPages('startmate', [...all.values()], parseStartmatePage, { fetchFn, known });
}

// --- J-Startup (Japan's government program) ----------------------------------------------

const JSTARTUP = 'https://www.j-startup.go.jp/en/startups/';

function parseJStartupList(html) {
  return [...clean(html).matchAll(/<a href="(\/en\/startups\/[^"]+\.html)"[^>]*data-cats="([^"]*)"[\s\S]*?<img src="([^"]*)"[\s\S]*?class="company-name">([\s\S]*?)<\/p>/g)]
    .map((m) => ({
      sourceUrl: absolute(JSTARTUP, m[1]),
      name: htmlText(m[4]),
      logo: absolute(JSTARTUP, m[3]),
      tags: htmlText(m[2]).split(/,\s*(?=[A-Z])/),
      program: 'J-Startup',
      country: 'Japan',
    }))
    .filter((c) => c.name);
}

function parseJStartupPage(html) {
  const s = clean(html);
  const body = s.slice(Math.max(0, s.search(/<h2 class="m-bottom30px">/)));
  const text = body.split(/<div class="thumbnailBox">/)[0];
  return {
    description: [...text.matchAll(/<p(?![^>]*class="nums)[^>]*>([\s\S]*?)<\/p>/g)].map((m) => htmlText(m[1])).filter(Boolean).join(' '),
    website: decodeHtml(first(text, /<a href="(https?:\/\/[^"]+)"/)),
  };
}

async function fetchJStartup({ fetchFn = fetchWithTimeout, known } = {}) {
  const items = parseJStartupList(await page(JSTARTUP, fetchFn));
  if (!items.length) throw new Error('J-Startup list returned no companies');
  return withPages('jstartup', items, parseJStartupPage, { fetchFn, known });
}

// --- Iterative (Southeast Asia) ------------------------------------------------------------

const ITERATIVE = 'https://www.iterative.vc/companies';

function parseIterative(html) {
  const out = [];
  let batch = '';
  // Headings ("Summer 2024") and startups come in page order.
  for (const m of clean(html).matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>|class="company-item w-dyn-item">([\s\S]*?)<\/div><\/div><\/a><\/div>/g)) {
    if (m[2] === undefined) {
      const title = htmlText(m[1]);
      if (/^(?:scale|summer|winter|spring|fall)\b.*\d{4}$/i.test(title)) batch = title;
      continue;
    }
    out.push({
      name: htmlText(first(m[2], /class="company-name">([\s\S]*?)<\/div>/)),
      description: htmlText(first(m[2], /class="company-description">([\s\S]*)$/)),
      website: decodeHtml(first(m[2], /<a href="([^"]*)"/)),
      logo: decodeHtml(first(m[2], /<img src="([^"]*)"/)),
      program: batch ? `Iterative ${batch}` : 'Iterative',
      year: first(batch, /(\d{4})/),
      sourceUrl: ITERATIVE,
    });
  }
  return out.filter((c) => c.name);
}

async function fetchIterative({ fetchFn = fetchWithTimeout } = {}) {
  return mergeDoubles(parseIterative(await page(ITERATIVE, fetchFn))).map((c) => record('iterative', c));
}

// --- Surge (Peak XV: India and Southeast Asia) -----------------------------------------------

const SURGE = 'https://surge.peakxv.com';

function parseSurgePage(html) {
  const s = clean(html);
  const at = s.search(/<h1/);
  const body = s.slice(Math.max(0, at));
  const own = body.split(/More companies|Related companies|<footer/i)[0];
  const cohort = first(s.slice(Math.max(0, at - 600), at), />\s*Surge (\d{1,2})\s*</);
  // "Founders", then "Co-Investors": two lists that look the same.
  const names = first(own, />\s*Founders?\s*<\/div>([\s\S]*?)(?=>\s*Co-Investors|w-richtext|$)/);
  return {
    name: htmlText(first(body, /<h1[^>]*>([\s\S]*?)<\/h1>/)),
    website: decodeHtml(first(own, /<a[^>]*href="(https?:\/\/[^"]+)"[^>]*class="client-info_link/)),
    description: meta(html, 'description') || htmlText(first(own, /w-richtext">\s*<p[^>]*>([\s\S]*?)<\/p>/)),
    program: cohort ? `Surge ${cohort}` : 'Surge',
    founders: [...names.matchAll(/text-weight-semibold">([^<>]{3,60})</g)].map((m) => ({ name: htmlText(m[1]).replace(/^[\s,‎]+|[\s,‎]+$/g, ''), role: 'Founder' })).filter((p) => /^\p{L}[\p{L}.'’ -]+$/u.test(p.name)),
    logo: decodeHtml(first(s, /<img src="([^"]+)"[^>]*class="client-info_logo"/)),
  };
}

async function fetchSurge({ fetchFn = fetchWithTimeout, known } = {}) {
  // Startups still working in secret are listed as "stealth-…".
  const urls = urlsFromSitemap(await page(`${SURGE}/sitemap.xml`, fetchFn), /\/companies\/(?!stealth)[^/]+$/);
  if (!urls.length) throw new Error('Surge sitemap returned no companies');
  const nameOf = (u) => u.split('/').pop().split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  return withPages('surge', urls.map((u) => ({ sourceUrl: u, name: ((known || knownPages('surge')).get(u) || {}).name || nameOf(u), program: 'Surge' })), parseSurgePage, { fetchFn, known });
}

// --- Baobab Network (Africa) ----------------------------------------------------------------------

const BAOBAB = 'https://thebaobabnetwork.com/portfolio';

// The portfolio sits in the page's own script as a list of plain objects.
function parseBaobab(js) {
  const str = (chunk, key) => {
    const m = chunk.match(new RegExp(`[{,]${key}:("(?:[^"\\\\]|\\\\.)*")`));
    try {
      return m ? JSON.parse(m[1]) : '';
    } catch (_) {
      return '';
    }
  };
  return [...String(js).matchAll(/\{name:"(?:[^"\\]|\\.)*",description:"(?:[^"\\]|\\.)*",country:"[^"]*"[^{}]*\}/g)].map(([chunk]) => ({
    name: str(chunk, 'name'),
    description: str(chunk, 'description'),
    country: str(chunk, 'country'),
    tags: [str(chunk, 'sector')],
    website: str(chunk, 'url'),
    program: 'Baobab Network',
    sourceUrl: BAOBAB,
  }));
}

async function fetchBaobab({ fetchFn = fetchWithTimeout } = {}) {
  const script = first(await page(BAOBAB, fetchFn), /<script[^>]+src="(\/assets\/index-[^"]+\.js)"/);
  if (!script) throw new Error('Baobab Network page has no portfolio script');
  return parseBaobab(await page(absolute(BAOBAB, script), fetchFn)).map((c) => record('baobab', c));
}

// --- Platanus (Chile, Mexico, Colombia) ---------------------------------------------------------------

const PLATANUS = 'https://platan.us/portafolio';

function parsePlatanus(html) {
  const raw = first(html, /:companies="\$filters\.camelizeKeys\(([\s\S]*?)\)"/);
  if (!raw) return [];
  return JSON.parse(decodeHtml(raw)).map((c) => {
    const batch = first(c.batch && c.batch.name, /(\d{4}(?:-\d)?)/);
    return {
      name: c.name,
      description: c.description || c.slogan,
      website: c.webpage,
      country: COUNTRY_OF_CODE[c.country] || '',
      program: batch ? `Platanus ${batch}` : 'Platanus',
      year: first(batch, /(\d{4})/),
      sourceUrl: absolute(PLATANUS, c.profile_path || '/portafolio'),
    };
  });
}

async function fetchPlatanus({ fetchFn = fetchWithTimeout } = {}) {
  return parsePlatanus(await page(PLATANUS, fetchFn)).map((c) => record('platanus', c));
}

// --- Start-Up Chile ----------------------------------------------------------------------------------

const CHILE = 'https://startupchile.org/cms/wp-admin/admin-ajax.php?action=startups&ppp=12&page=';
// The page writes the names of its best-known startups in capitals.
const CHILE_NAMES = { NOTCO: 'NotCo', LAB4U: 'Lab4U', SIMPLIROUTE: 'SimpliRoute' };

function parseChilePage(html) {
  const s = first(clean(html), /hero-tertiary__title([\s\S]*?)hero-tertiary__stripe/);
  const tags = [...s.matchAll(/hero-tertiary__tag [^>]*>([\s\S]*?)<\/div>/g)].map((m) => htmlText(m[1]));
  const STAGE = /^(build|ignite|growth|tsf|scale|seed)\b/i;
  const stage = tags.find((t) => STAGE.test(t));
  const gone = /^q\.?e\.?p\.?d/i; // "rest in peace": how the page marks those that closed
  const people = htmlText(first(s, /hero-tertiary__mail">([\s\S]*?)<\/div>/)).replace(/^[^:]*:/, '');
  return {
    website: decodeHtml(first(s, /hero-tertiary__link[^>]*href="(https?:\/\/[^"]+)"/)),
    description: htmlText(first(s, /hero-tertiary__paragraph[^>]*>([\s\S]*?)<\/div>/)),
    tags: tags.filter((t) => !STAGE.test(t) && !gone.test(t) && !/founder/i.test(t)),
    status: tags.some((t) => gone.test(t)) ? 'inactive' : '',
    program: stage ? `Start-Up Chile ${/^tsf/i.test(stage) ? 'The S Factory' : stage}` : '',
    founders: people.split(/,|\s(?:and|y|&)\s/).map((n) => ({ name: collapseSpaces(n), role: 'Founder' })).filter((p) => /^\p{Lu}[\p{L}.'’ -]+$/u.test(p.name)),
  };
}

async function fetchChile({ fetchFn = fetchWithTimeout, known } = {}) {
  const items = [];
  for (let n = 1; n <= 40; n++) {
    const { posts = [], pages = 0 } = JSON.parse(await page(CHILE + n, fetchFn));
    for (const p of posts) items.push({ name: CHILE_NAMES[p.title] || htmlText(p.title), description: htmlText(p.paragraph), sourceUrl: p.link, logo: p.brand_image || '', program: 'Start-Up Chile' });
    if (!posts.length || n >= pages) break;
  }
  return withPages('startupchile', items, parseChilePage, { fetchFn, known });
}

// --- Village Global (US and worldwide) and Founders Factory (London and worldwide) -------------------
// Both show a choice of their startups on one page.

const VILLAGE = 'https://www.villageglobal.com/portfolio';
function parseVillage(html) {
  const s = clean(html);
  const cards = [...s.matchAll(/<a [^>]*href="([^"]+)"[^>]*class="portfolio-card-link[^"]*"[^>]*>([\s\S]*?)<\/a>/g)];
  return cards.map((m, i) => {
    const before = s.slice(i ? cards[i - 1].index + cards[i - 1][0].length : 0, m.index);
    const after = s.slice(m.index + m[0].length, i + 1 < cards.length ? cards[i + 1].index : m.index + m[0].length);
    const [name, description] = [...m[2].matchAll(/<div[^>]*>([\s\S]*?)<\/div>/g)].map((x) => htmlText(x[1]));
    const own = before.slice(before.lastIndexOf('portfolio-card-logo-wrapper'));
    return {
      name, description, website: decodeHtml(m[1]), sourceUrl: VILLAGE, program: 'Village Global',
      tags: [...own.matchAll(/class="label text-color-secondary">([^<]+)</g)].map((x) => htmlText(x[1])).filter((t) => t !== 'Founders'),
      status: />\s*EXIT\s*</.test(own) ? 'acquired' : '',
      founders: />\s*Founders\s*</.test(after) ? [...first(after, />\s*Founders\s*<([\s\S]*?)(?=portfolio-card-logo-wrapper|$)/).matchAll(/font-weight-semibold">([^<]+)</g)].map((x) => ({ name: htmlText(x[1]), role: 'Founder' })) : [],
    };
  }).filter((c) => c.name);
}
async function fetchVillage({ fetchFn = fetchWithTimeout } = {}) {
  return mergeDoubles(parseVillage(await page(VILLAGE, fetchFn))).map((c) => record('villageglobal', c));
}

const FACTORY = 'https://foundersfactory.com/portfolio/';
function parseFactory(html) {
  return [...clean(html).matchAll(/<p[^>]*>([^<]{2,40})<\/p>\s*<\/div>\s*<h3[^>]*>([\s\S]*?)<\/h3>\s*<div[^>]*>([\s\S]*?)<\/div>\s*<div[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>\s*<p[^>]*>\s*Visit site/g)]
    .map((m) => {
      const text = htmlText(m[3]);
      const sold = /^\(Acquired by [^)]+\)\s*/i;
      return {
        name: htmlText(m[2]), description: text.replace(sold, ''), website: decodeHtml(m[4]).replace(/^(https?:)\/{3,}/, '$1//'), tags: htmlText(m[1]).split(/\s*&\s*/),
        status: sold.test(text) ? 'acquired' : '', sourceUrl: FACTORY, program: 'Founders Factory',
      };
    }).filter((c) => !/\bVC fund\b/.test(c.description)); // a fund they built, not a startup
}
async function fetchFactory({ fetchFn = fetchWithTimeout } = {}) {
  return mergeDoubles(parseFactory(await page(FACTORY, fetchFn))).map((c) => record('foundersfactory', c));
}

// --- Astana Hub (Kazakhstan and Central Asia) ------------------------------------------------------------

// Astana Hub names its finalists in news articles, not in a list a program can
// read, so they are kept by hand in src/data/astana-hub.js with their article.
// A name like "zypl.ai" is also the startup's address.
async function fetchAstanaHub() {
  return ASTANA_HUB.map((c) => record('astanahub', { ...c, website: c.website || (/^[a-z0-9-]+\.[a-z]{2,}$/i.test(c.name) ? c.name.toLowerCase() : '') }));
}

const WORLDWIDE = {
  cdl: fetchCdl,
  startx: fetchStartx,
  parallel18: fetchParallel18,
  era: fetchEra,
  seedcamp: fetchSeedcamp,
  startmate: fetchStartmate,
  startupwiseguys: fetchWiseGuys,
  jstartup: fetchJStartup,
  iterative: fetchIterative,
  surge: fetchSurge,
  astanahub: fetchAstanaHub,
  platanus: fetchPlatanus,
  baobab: fetchBaobab,
  startupchile: fetchChile,
  villageglobal: fetchVillage,
  foundersfactory: fetchFactory,
};

module.exports = {
  WORLDWIDE,
  parseChilePage,
  parseVillage,
  parseFactory,
  record,
  shorten,
  HEADERS,
  first,
  clean,
  page,
  knownPages,
  withPages,
  parseCdlList,
  parseCdlPage,
  parseStartx,
  parseEra,
  parseParallel18,
  parseSeedcamp,
  parseWiseGuys,
  parseStartmateList,
  parseStartmatePage,
  parseJStartupList,
  parseJStartupPage,
  parseIterative,
  parseSurgePage,
  parseBaobab,
  parsePlatanus,
};
