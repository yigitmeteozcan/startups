// Where founders worked before: "ex-Palantir", "5 years at Stripe".
//
// Read from the lines founders write about themselves on their accelerator's page
// (almost all of them Y Combinator). Only a sentence that says they worked there
// counts: "sold to Apple", "turned down Google" and "backed by the founders of
// Stripe" name the same companies and mean something else. What was read is kept
// next to each name, so everybody can check it.

const fs = require('fs');
const path = require('path');

// slug, name shown, and how it is written. Names that are also everyday words
// (Square, Notion, Ramp) only count in a sentence about work, like all others.
const PLACES = [
  ['google', 'Google', 'Google(?! DeepMind)(?:X| X| Brain| Research| Cloud| Maps| Search| Ads| Assistant| AI)?|YouTube|Alphabet'],
  ['meta', 'Meta (Facebook)', 'Meta(?: AI)?|Facebook(?: AI)?|Instagram|WhatsApp|Oculus'],
  ['amazon', 'Amazon', 'Amazon(?: Web Services| Robotics)?|AWS'],
  ['microsoft', 'Microsoft', 'Microsoft(?: Research| Azure)?'],
  ['apple', 'Apple', 'Apple'],
  ['uber', 'Uber', 'Uber(?: ATG| Eats| Freight)?'],
  ['tesla', 'Tesla', 'Tesla(?: Motors| Autopilot)?'],
  ['palantir', 'Palantir', 'Palantir'],
  ['stripe', 'Stripe', 'Stripe'],
  ['spacex', 'SpaceX', 'SpaceX|Starlink'],
  ['airbnb', 'Airbnb', 'Airbnb|AirBnB'],
  ['openai', 'OpenAI', 'OpenAI'],
  ['deepmind', 'DeepMind', '(?:Google )?DeepMind'],
  ['anthropic', 'Anthropic', 'Anthropic'],
  ['nvidia', 'NVIDIA', 'NVIDIA|Nvidia|NVidia'],
  ['waymo', 'Waymo', 'Waymo'],
  ['cruise', 'Cruise', 'Cruise(?: Automation)?'],
  ['nasa', 'NASA', 'NASA(?: JPL)?|JPL'],
  ['anduril', 'Anduril', 'Anduril'],
  ['scale-ai', 'Scale AI', 'Scale ?AI'],
  ['databricks', 'Databricks', 'Databricks'],
  ['snowflake', 'Snowflake', 'Snowflake'],
  ['coinbase', 'Coinbase', 'Coinbase'],
  ['robinhood', 'Robinhood', 'Robinhood'],
  ['plaid', 'Plaid', 'Plaid'],
  ['brex', 'Brex', 'Brex'],
  ['ramp', 'Ramp', 'Ramp'],
  ['rippling', 'Rippling', 'Rippling'],
  ['square', 'Square (Block)', 'Square'],
  ['paypal', 'PayPal', 'PayPal|Paypal'],
  ['twitter', 'Twitter', 'Twitter'],
  ['linkedin', 'LinkedIn', 'LinkedIn|Linkedin'],
  ['snap', 'Snap', 'Snap(?:chat)?'],
  ['pinterest', 'Pinterest', 'Pinterest'],
  ['tiktok', 'TikTok (ByteDance)', 'TikTok|ByteDance|Bytedance'],
  ['reddit', 'Reddit', 'Reddit'],
  ['netflix', 'Netflix', 'Netflix'],
  ['spotify', 'Spotify', 'Spotify'],
  ['dropbox', 'Dropbox', 'Dropbox'],
  ['salesforce', 'Salesforce', 'Salesforce'],
  ['shopify', 'Shopify', 'Shopify'],
  ['figma', 'Figma', 'Figma'],
  ['notion', 'Notion', 'Notion'],
  ['doordash', 'DoorDash', 'DoorDash|Doordash'],
  ['instacart', 'Instacart', 'Instacart'],
  ['lyft', 'Lyft', 'Lyft'],
  ['yahoo', 'Yahoo', 'Yahoo'],
  ['ebay', 'eBay', 'eBay|Ebay'],
  ['ibm', 'IBM', 'IBM(?: Research)?'],
  ['intel', 'Intel', 'Intel'],
  ['oracle', 'Oracle', 'Oracle'],
  ['cisco', 'Cisco', 'Cisco'],
  ['samsung', 'Samsung', 'Samsung(?: Research)?'],
  ['bloomberg', 'Bloomberg', 'Bloomberg'],
  ['mckinsey', 'McKinsey', 'McKinsey(?: (?:&|and) (?:Company|Co\\.?))?'],
  ['bain', 'Bain & Company', 'Bain(?! Capital)(?: (?:&|and) (?:Company|Co\\.?))?'],
  ['bcg', 'BCG', 'BCG|Boston Consulting Group'],
  ['goldman-sachs', 'Goldman Sachs', 'Goldman(?: Sachs)?'],
  ['jpmorgan', 'J.P. Morgan', 'J\\.?P\\.? ?Morgan(?: Chase)?'],
  ['morgan-stanley', 'Morgan Stanley', 'Morgan Stanley'],
  ['citadel', 'Citadel', 'Citadel'],
  ['jane-street', 'Jane Street', 'Jane Street'],
  ['two-sigma', 'Two Sigma', 'Two Sigma'],
].map(([slug, name, written]) => ({ slug, name, re: new RegExp(`(?<![\\w.&]|\\bNot )(?<!(?<!\\b[Ee][Xx])-)(?:${written})(?![\\w-]|\\.(?:com|org|io|ai)\\b|['’]s?\\s+(?:founders?|investors?|former|competitors?)|\\s(?:for|of)\\s(?!\\d))`, 'g') }));

// Between "at" and the name stand only other names, places and joining words:
// "at Convoy, Google and Stripe", "at companies like Tesla".
const LIST = "(?:\\s|,|/|&|\\+|\\band\\b|\\bthen\\b|\\bboth\\b|\\bthe\\b|\\ba\\b|\\blater\\b|\\bbig\\b|\\btech\\b|\\bglobal\\b|\\bwell-known\\b|\\btop\\b|\\b(?:companies|firms|startups|places|orgs|giants|names)\\b|\\bsuch as\\b|\\blike\\b|\\bincluding\\b|\\([^()]{0,60}\\)|\\b[A-Z0-9][\\w.'’&+-]*)*";
const ANCHOR = new RegExp("(?:\\b(?:at|from working at|joined|left|worked (?:for|with)|working for|stints? (?:at|with|in)|years? (?:with|in)|career (?:at|with)|coming (?:most recently )?from)\\b|@\\s?|\\b[Ee]x[-–: ]+(?:@\\s?)?|\\b[Ff]ormer(?:ly)?(?: at)?:?|\\b[Pp]rev(?:iously)?\\b\\.?:?(?: at)?|\\b[Aa]lum(?:ni)? of|\\bfmr\\.?)" + LIST + '$');
// "Ex-Google": also behind the name. "Google alum", "Palantir (2016-2019)".
const AFTER = /^\s?(?:alum(?:ni|nus|na)?\b|veteran\b|\((?:19|20)\d\d|engineer\b|PM\b|employee\b)/;

// The same words in a sentence that means something else.
const NOT = /\b(?:turn(?:ed|ing) down|reject(?:ed|ing)|declin(?:ed|ing)|offers? (?:from|at)|incoming|customers?|clients?|sold (?:\S+ ){0,6}to|selling (?:\S+ ){0,3}to|acqui(?:red|hired|sition|hire)|bought by|exit(?:ed)? to|investors?|invest(?:ed|ing)|backed|funded by|raised|partner(?:ed|ing|s|ships?)? with|compet\w+|budget for|consult(?:ed|ing)? (?:for|with)|contract(?:ed|ing) (?:for|with)|built for|advis(?:ed|or|ing)|sponsored|featured|award|grant from|scholar\w*|fellow\w*|hackathon|saved|ecosystem|integrat\w+|spoke|speaker|talks? at|present(?:ed|ing) at|users? at|used (?:by|at)|teams at|recruit\w+|deployed at|adopted|founders? of|(?:for|to) companies|programs? at|accelerat\w+|bypassed)\b|founder[\w/&, -]{0,12}(?:@|\bat)\s*$/i;
// About customers or pupils, however long the list of names behind it is.
const THEIRS = /\b(?:trusted by|installed|(?:get|got|find|land(?:ed)?) jobs)\b/i;
const INTERN = /\bintern(?:ed|s|ing|ship|ships)?\b/i;

const cleaned = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const plain = (s) => cleaned(s).toLowerCase().replace(/[^a-z0-9]/g, '');
// Sentences, lines and the bars of "CEO @ Acme | ex-Stripe". "Sr." and "Prev." don't end one.
const sentences = (bio) => String(bio || '').split(/\n+|\s[|•·]\s|(?<=[^\s.]{3}[.!?])(?<!\b(?:Prev|prev|Sr|Jr|Dr|Inc|Ltd|fmr|vs|etc)\.)\s+(?=[A-Z0-9@"'(])/).map(cleaned).filter(Boolean);

// [{ slug, said, intern }] for one founder's line about himself or herself.
function workedAt(bio, startup = '') {
  const out = new Map();
  for (const line of sentences(bio)) {
    for (const { slug, name, re } of PLACES) {
      if (out.has(slug) && !out.get(slug).intern) continue;
      if (startup && [plain(name), slug].includes(plain(startup))) continue; // the startup itself
      for (const m of line.matchAll(re)) {
        const before = line.slice(0, m.index), after = line.slice(m.index + m[0].length);
        if (!ANCHOR.test(before) && !AFTER.test(after)) continue;
        // Only the part of the sentence this name stands in: "sold to X; before that at Y".
        const part = before.slice(Math.max(before.lastIndexOf(';'), before.lastIndexOf(' where '), before.search(/\b(?:[Bb]efore that|[Pp]reviously|[Pp]rior to|[Ee]arlier)\b(?!.*\b(?:[Bb]efore that|[Pp]reviously|[Pp]rior to|[Ee]arlier)\b)/), 0));
        if (NOT.test(part.slice(-110)) || THEIRS.test(part) || /^\s?(?:customers?|founders?|investors?|backed|fellow|scholar|for startups|ventures\b|(?:\S+ ){0,2}(?:hackathon|competition|accelerator|award|challenge|cup)\b|i\/o\b)/i.test(after) || /^\s?creator\b/i.test(after)) continue;
        const intern = /^[^,;.]{0,40}\bintern\b/i.test(after) || INTERN.test(part.slice(-70)) || /^\s?(?:[-–:]\s?)?(?:\([^)]*)?intern/i.test(after);
        if (out.has(slug) && intern) continue;
        const from = Math.max(0, m.index - 90), to = m.index + m[0].length + 60;
        const said = `${from ? '…' : ''}${line.slice(from ? line.indexOf(' ', from) + 1 : 0, to >= line.length ? undefined : line.lastIndexOf(' ', to))}${to >= line.length ? '' : '…'}`;
        out.set(slug, { slug, said, ...(intern ? { intern: true } : {}) });
        break;
      }
    }
  }
  return [...out.values()];
}

const short = (s) => { const t = cleaned(s); return t.length <= 130 ? t : `${t.slice(0, t.lastIndexOf(' ', 128))}…`; };
// Not to be invested in any more: sold, on the stock market, or closed.
const over = (c) => (c.status === 'inactive' ? 'Closed' : c.status === 'public' ? 'Public' : c.status === 'acquired' || c.isExit ? 'Acquired' : '');

// Somebody with two startups is one founder: the newest first, the others behind it.
function onePerPerson(people) {
  const by = new Map();
  for (const p of people) {
    const key = p.linkedin ? plain(p.linkedin.replace(/^.*\/in\//i, '')) : `${plain(p.name)}|${p.id}`;
    const first = by.get(key);
    if (!first) { by.set(key, p); continue; }
    if (first.id !== p.id && !(first.also || []).some((x) => x.id === p.id)) (first.also ||= []).push({ id: p.id, startup: p.startup, year: p.year });
    for (const a of p.at) {
      const i = first.at.findIndex((x) => x.slug === a.slug);
      if (i < 0) first.at.push(a);
      else if (first.at[i].intern && !a.intern) first.at[i] = a;
    }
  }
  // Their own earlier startup is no place they worked at.
  return [...by.values()].map((p) => (p.also ? { ...p, at: p.at.filter((a) => !p.also.some((x) => plain(x.startup) === a.slug)) } : p)).filter((p) => p.at.length);
}

// Everybody of whom it is known, newest startups first.
function alumni(companies) {
  const found = [];
  const seen = new Set();
  let read = 0;
  for (const c of companies) {
    if (c.sameAs || c.foundersFrom) continue; // the same startup from a second accelerator
    for (const f of c.founders || []) {
      if (!f.bio) continue;
      const key = `${plain(f.name)}|${plain(c.name)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      read++;
      const at = workedAt(f.bio, c.name);
      if (at.length) found.push({ name: f.name, ...(f.linkedin ? { linkedin: f.linkedin } : {}), id: c.id, startup: c.name, what: short(c.description), year: Number(c.year) || null, ...(c.country ? { country: c.country } : {}), ...(over(c) ? { over: over(c) } : {}), at });
    }
  }
  found.sort((a, b) => (b.year || 0) - (a.year || 0) || (a.startup < b.startup ? -1 : a.startup > b.startup ? 1 : 0));
  const people = onePerPerson(found);
  const places = PLACES.map(({ slug, name }) => {
    const them = people.filter((p) => p.at.some((x) => x.slug === slug && !x.intern));
    return { slug, name, founders: them.length, startups: new Set(them.map((p) => p.id)).size, interns: people.filter((p) => p.at.some((x) => x.slug === slug && x.intern)).length };
  }).filter((p) => p.founders).sort((a, b) => b.founders - a.founders || (a.name < b.name ? -1 : 1));
  return { read, places, people };
}

function writeAlumni(dir, companies) {
  const data = alumni(companies);
  const text = `{"read":${data.read},\n"places":${JSON.stringify(data.places)},\n"people":[\n${data.people.map((p) => JSON.stringify(p)).join(',\n')}\n]}\n`;
  fs.writeFileSync(path.join(dir, 'alumni.json'), text);
  return data;
}

module.exports = { workedAt, alumni, writeAlumni, PLACES };
