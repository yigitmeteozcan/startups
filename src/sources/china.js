// Three early-stage programs of Greater China that publish their startups:
//   - Alibaba Hong Kong Entrepreneurs Fund (Hong Kong and the Greater Bay Area),
//   - ZhenFund (Beijing), its English portfolio page,
//   - MiraclePlus (once Y Combinator China), the alumni named on its page.
// What the lists leave out is in src/data/china.js.

const { collapseSpaces } = require('../normalize');
const { decodeHtml, htmlText } = require('../html');
const { fetchWithTimeout } = require('../http');
const { AEF, ZHEN, MIRACLE } = require('../data/china');
const { record, withPages, page, knownPages } = require('./worldwide');

// --- Alibaba Hong Kong Entrepreneurs Fund ----------------------------------------------------------

const AEF_SITE = 'https://www.ent-fund.org';
const AEF_PAUSE = 10000; // robots.txt asks for ten seconds between two pages
const AEF_TAGS = [
  [/fintech|insurtech|regtech/i, 'Fintech'], [/\bAI\b|artificial|physical ai/i, 'AI'], [/health|medtech|life/i, 'Healthcare'], [/biotech/i, 'Biotech'], [/robot/i, 'Robotics'],
  [/green ?tech|recycling/i, 'Cleantech'], [/\bedtech/i, 'Education'], [/gaming|sports/i, 'Gaming'], [/logistic/i, 'Logistics'], [/e-commerce|watch|o2o/i, 'E-commerce'],
  [/proptech|contech/i, 'Real Estate'], [/semiconductor/i, 'Semiconductors'], [/saas|enterprise|software/i, 'SaaS'], [/\bIoT\b/i, 'IoT'], [/media|video|ad tech/i, 'Media'],
  [/travel/i, 'Travel'], [/\bAR\b/, 'AR/VR'], [/auto drive|driving/i, 'Transportation'], [/manufactur|industry 4/i, 'Manufacturing'], [/deeptech/i, 'Deep Tech'],
];

// "Prof. Zhiwei Chen, Dr. Percy Cheng" and "Calvin Sio (Founder) Bob Lei (Co-Founder)"
function people(text) {
  return [...new Set(collapseSpaces(String(text || '').replace(/\([^)]*\)/g, ',').replace(/\b(?:Mr|Ms|Mrs|Dr|Prof|Professor)\b\.?/g, ' ')).split(/,|&|\band\b/).map(collapseSpaces))]
    .filter((n) => /^\p{L}[\p{L}.'’ -]+$/u.test(n) && (/\s/.test(n) || /\p{Script=Han}{2,}/u.test(n)))
    .map((name) => ({ name, role: 'Founder' }));
}

// The page also has the round it is at now, which nobody dates: not taken.
function parseAefPage(html) {
  const info = Object.fromEntries([...String(html).matchAll(/portfolio-detail-info-title">([\s\S]*?)<\/div>\s*<div class="portfolio-detail-info-detail">([\s\S]*?)<\/div>/g)].map((m) => [htmlText(m[1]).replace(/:$/, ''), htmlText(m[2])]));
  const get = (re) => (String(html).match(re) || [])[1] || '';
  const name = htmlText(get(/portfolio-detail-title">\s*<div class="name">([\s\S]*?)<\/div>/));
  if (!name) return null;
  const sector = info.Sector || '';
  const year = ((info['Investment year'] || '').match(/\b20\d\d\b/) || [])[0] || '';
  return {
    name: name.replace(/\s+(?:Holdings?\s+)?(?:Company\s+)?Limited$/i, ''),
    website: decodeHtml(get(/portfolio-detail-website">\s*<a href="([^"]*)"/)),
    description: htmlText(get(/portfolio-detail-detail">([\s\S]*?)<\/div>\s*<\/div>/)).replace(/&reg;|®/g, '').replace(/^\s*•\s*/, '').replace(/\s*•\s*•?\s*/g, ' ').replace(/\*[^*]*HKAI Lab acceleratee\.?/i, '').trim(),
    tags: AEF_TAGS.filter(([re]) => re.test(sector)).map(([, tag]) => tag),
    year,
    founded: Number((String(info['Established in'] || '').match(/\b(?:19|20)\d\d\b/) || [])[0]) || '',
    founders: people(info.Founder),
  };
}

function withFacts(c, facts) {
  if (!facts) return c;
  const { name, country, city, status, website, founders, tags } = facts;
  return { ...c, ...(name ? { name } : {}), ...(tags ? { tags } : {}), ...(country ? { country } : {}), ...(city ? { location: `${city}, ${country}` } : {}), ...(status ? { status } : {}), ...(website ? { website } : {}), ...(founders ? { founders: founders.map((n) => ({ name: n, role: 'Founder' })) } : {}) };
}

async function fetchAef({ fetchFn = fetchWithTimeout, known = knownPages('aef'), wait = AEF_PAUSE } = {}) {
  const list = await page(`${AEF_SITE}/en/portfolio/hk`, fetchFn);
  const ids = [...new Set([...list.matchAll(/\/en\/portfolio\/hk\/details\/(\d+)/g)].map((m) => m[1]))];
  if (!ids.length) throw new Error('the Hong Kong fund’s page returned no companies');
  const slow = async (...args) => { await new Promise((r) => setTimeout(r, wait)); return fetchFn(...args); };
  const facts = (url) => AEF[Number(url.split('/').pop())];
  const items = ids.map((id) => `${AEF_SITE}/en/portfolio/hk/details/${id}`).map((url) => ({ sourceUrl: url, name: (known.get(url) || {}).name || '', program: 'Alibaba Hong Kong Entrepreneurs Fund' }));
  const all = await withPages('aef', items, (html, url) => { const c = parseAefPage(html); return c && withFacts(c, facts(url)); }, { fetchFn: slow, known, concurrency: 1 });
  return all.filter((c) => c.name);
}

// --- ZhenFund -------------------------------------------------------------------------------------

const ZHEN_PAGE = 'https://www.zhenfund.com/en/company';

// The page carries its data as a JavaScript literal. It is read as text, never run.
function parseZhen(html) {
  const s = String(html);
  const from = s.indexOf('() => [[{', Math.max(0, s.indexOf('__sveltekit_')));
  if (from < 0) return [];
  let depth = 0, quote = '', end = from + 6;
  for (; end < s.length; end++) {
    const c = s[end];
    if (quote) { if (c === '\\') end++; else if (c === quote) quote = ''; continue; }
    if (c === '"') quote = c;
    else if (c === '[' || c === '{') depth++;
    else if ((c === ']' || c === '}') && --depth === 0) break;
  }
  const [list] = JSON.parse(s.slice(from + 6, end + 1).replace(/"(?:\\.|[^"\\])*"|([{,])([A-Za-z_]\w*):/g, (m, open, key) => (key ? `${open}"${key}":` : m)));
  return list.map((c) => {
    const name = collapseSpaces(c.name);
    return withFacts({ name, website: c.website, description: collapseSpaces(c.intro), program: 'ZhenFund', sourceUrl: ZHEN_PAGE, tags: zhenTags(c.intro) }, ZHEN[name]);
  }).filter((c) => c.name);
}
const ZHEN_TAGS = [[/artificial intelligence|\bAI\b/i, 'AI'], [/robot/i, 'Robotics'], [/autonomous driving|self-driving|air mobility|kick-scooters|autonomous vehicles/i, 'Transportation'], [/\bchips?\b|GPU/i, 'Semiconductors'],
  [/insurance|brokerage|financial/i, 'Fintech'], [/hospital|healthcare/i, 'Healthcare'], [/skincare|beauty|fragrance/i, 'Consumer'], [/mobile game/i, 'Gaming'], [/social networking/i, 'Social'], [/e-commerce/i, 'E-commerce'], [/sales engagement/i, 'Sales']];
const zhenTags = (text) => ZHEN_TAGS.filter(([re]) => re.test(text || '')).map(([, tag]) => tag);

async function fetchZhen({ fetchFn = fetchWithTimeout } = {}) {
  const list = parseZhen(await page(ZHEN_PAGE, fetchFn));
  if (!list.length) throw new Error('ZhenFund’s page returned no companies');
  return list.map((c) => record('zhenfund', c));
}

// --- MiraclePlus ----------------------------------------------------------------------------------

async function fetchMiracle() {
  return MIRACLE.map(({ chinese, ...c }) => record('miracleplus', { ...c, description: `${c.description}${chinese !== c.name ? ` In Chinese: ${chinese}.` : ''}`, country: 'China', program: 'MiraclePlus' }));
}

module.exports = { CHINA: { aef: fetchAef, zhenfund: fetchZhen, miracleplus: fetchMiracle }, parseAefPage, parseZhen, people, fetchAef };
