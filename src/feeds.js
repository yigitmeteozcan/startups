// Startup papers outside Europe and the US that offer their headlines as a feed, and
// whose rules allow a program to read it: China, Latin America, the Middle East and
// North Africa. Used for the rounds in data/raises.json.
//
// Of an item only facts stay (who, how much, which round, which country) and the
// headline as the words of the link; its text is looked through for the country, the
// round and the sum in dollars, and then forgotten.
//
// Looked at in December 2026 and left out, because their rules forbid it: BetaKit,
// e27, Entrackr, PR Newswire, Startup Daily. GlobeNewswire turns programs away.

const { fetchWithTimeout } = require('./http');
const { REGIONS } = require('../docs/match');

const FEEDS = [
  { paper: 'TechNode', url: 'https://technode.com/feed/', country: 'China' },
  { paper: 'LatamList', url: 'https://latamlist.com/feed/' },
  { paper: 'Wamda', url: 'https://www.wamda.com/feed' },
];

const decode = (s) => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&[rl]squo;/g, "'").replace(/&[rl]dquo;/g, '"').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const tag = (x, k) => decode((new RegExp(`<${k}[^>]*>([\\s\\S]*?)</${k}>`).exec(x) || [])[1]).trim();
const words = (s) => decode(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// "Brazilian AI startup", "Saudi Arabia-based", "UAE's": which country a text begins with.
const PEOPLE = {
  Brazilian: 'Brazil', Mexican: 'Mexico', Argentine: 'Argentina', Argentinian: 'Argentina', Chilean: 'Chile', Colombian: 'Colombia', Peruvian: 'Peru', Uruguayan: 'Uruguay', Ecuadorian: 'Ecuador', 'Costa Rican': 'Costa Rica', Panamanian: 'Panama', Guatemalan: 'Guatemala', Dominican: 'Dominican Republic', Bolivian: 'Bolivia', Paraguayan: 'Paraguay', Venezuelan: 'Venezuela',
  Saudi: 'Saudi Arabia', KSA: 'Saudi Arabia', Emirati: 'United Arab Emirates', UAE: 'United Arab Emirates', Dubai: 'United Arab Emirates', 'Abu Dhabi': 'United Arab Emirates', Egyptian: 'Egypt', Jordanian: 'Jordan', Lebanese: 'Lebanon', Kuwaiti: 'Kuwait', Qatari: 'Qatar', Bahraini: 'Bahrain', Omani: 'Oman', Moroccan: 'Morocco', Tunisian: 'Tunisia', Algerian: 'Algeria', Iraqi: 'Iraq', Palestinian: 'Palestine', Libyan: 'Libya', Syrian: 'Syria', Pakistani: 'Pakistan', Turkish: 'Turkey',
  Chinese: 'China', Beijing: 'China', Shanghai: 'China', Shenzhen: 'China', Hangzhou: 'China', 'Hong Kong': 'Hong Kong', Taiwanese: 'Taiwan', Singaporean: 'Singapore', Japanese: 'Japan', Korean: 'South Korea', Indian: 'India', Indonesian: 'Indonesia', Vietnamese: 'Vietnam', Malaysian: 'Malaysia', Thai: 'Thailand', Nigerian: 'Nigeria', Kenyan: 'Kenya', 'South African': 'South Africa',
  US: 'United States', American: 'United States', UK: 'United Kingdom', British: 'United Kingdom', German: 'Germany', French: 'France', Spanish: 'Spain', Portuguese: 'Portugal', Israeli: 'Israel', Canadian: 'Canada', Portugal: 'Portugal',
};
const COUNTRIES = [...new Set([...Object.values(REGIONS).flat(), ...Object.values(PEOPLE)])];
const NAMES = new Map([...COUNTRIES.map((c) => [c, c]), ...Object.entries(PEOPLE)]);
const WORD = new RegExp(`\\b(${[...NAMES.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=\\b)`);
const landIn = (text) => { const m = WORD.exec(String(text || '')); return m ? NAMES.get(m[1]) : ''; };

// The country: the paper's own label, else how the headline or the first sentence names the company.
function countryOf(title, labels, lead, usual = '') {
  const own = labels.find((l) => COUNTRIES.includes(l));
  if (own) return own;
  const near = lead.slice(0, 90); // "Saudi Arabia-based fintech Moneymoon has raised"
  return landIn(title.replace(/\b(?:raises|secures|closes|completes|lands|bags)\b.*$/i, '')) || (usual ? '' : landIn(near)) || usual;
}

function readFeed(xml, { paper = '', country = '' } = {}) {
  return [...String(xml).matchAll(/<item[ >][\s\S]*?<\/item>/g)].map(([x]) => {
    const title = words(tag(x, 'title')), url = tag(x, 'link').split('?')[0];
    const when = Date.parse(tag(x, 'pubDate').replace(/ EET$/, ' +0200').replace(/ EEST$/, ' +0300'));
    if (!title || !/^https:\/\//.test(url) || !(when > 0)) return null;
    const labels = [...x.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/g)].map((m) => decode(m[1]).trim());
    const lead = words(tag(x, 'description')).slice(0, 600);
    return { title, url, date: new Date(when).toISOString().slice(0, 10), points: 0, paper, country: countryOf(title, labels, lead, country), lead };
  }).filter(Boolean);
}

async function fromPapers({ log = console.log, feeds = FEEDS } = {}) {
  const lists = await Promise.all(feeds.map(async (f) => {
    try {
      const res = await fetchWithTimeout(f.url, { headers: { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/rss+xml, application/xml' } }, 60000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return readFeed(await res.text(), f);
    } catch (e) { log(`   ${f.paper} left out this time: ${e.message}`); return []; }
  }));
  log(`   Papers: ${feeds.map((f, i) => `${f.paper} ${lists[i].length}`).join(', ')} headlines`);
  return lists.flat();
}

module.exports = { FEEDS, readFeed, fromPapers, landIn, countryOf };
