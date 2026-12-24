// What a Y Combinator company page says besides its founders: the company's own
// profiles (LinkedIn, X, Crunchbase, GitHub, Facebook), the year it was founded,
// its YC partner, press coverage and open jobs.
//
// yc-founders.js already visits these pages a few hundred at a time; it hands
// each one to companyDetails() and keeps the answer in data/_state/yc-pages.json
// ({ slug: { checkedAt, ... } }). applyYcPages() puts it on the companies when
// the dataset is written, and jobsAndNews() makes data/jobs.json and news.json.

const fs = require('fs');
const path = require('path');
const { collapseSpaces, withoutTracking } = require('../normalize');
const { cleanText } = require('../clean');

const ORIGIN = 'https://www.ycombinator.com';
const FILE = path.join('data', '_state', 'yc-pages.json');
const JOB_DAYS = 21; // a job not seen on its page for this long is not listed

// "Launch HN: PeerDB â\u0080\u0093 Fast ETL | Hacker News": readable letters. A page that only
// says "X" has no headline.
const headline = (title) => { const s = cleanText(title).replace(/[\u0080-\u009f]/g, '').trim(); return /^(x|twitter|linkedin|youtube|instagram|facebook)$/i.test(s) ? '' : s; };

const slugOf = (c) => {
  const m = String(c.sourceUrl || '').match(/ycombinator\.com\/companies\/([^/?#]+)/i);
  return m ? m[1].toLowerCase() : '';
};

// One spelling per profile, and only addresses that really are a profile.
const PROFILES = {
  linkedin: [/linkedin\.com\/(company|school|showcase)\/([^/?#\s]+)/i, (m) => `https://www.linkedin.com/${m[1].toLowerCase()}/${m[2]}`],
  twitter: [/(?:twitter|x)\.com\/(?:#!\/)?@?(\w{1,15})\/?(?:[?#]|$)/i, (m) => (/^(home|share|intent|search|i)$/i.test(m[1]) ? '' : `https://x.com/${m[1]}`)],
  crunchbase: [/crunchbase\.com\/(organization|company)\/([^/?#\s]+)/i, (m) => `https://www.crunchbase.com/organization/${m[2].toLowerCase()}`],
  github: [/github\.com\/(?:orgs\/)?([\w-]+)/i, (m) => `https://github.com/${m[1]}`],
  // On "profile.php?id=61586231414913" the number is the address; without it the link leads nowhere.
  facebook: [/facebook\.com\/((?:profile\.php\?(?:[^#\s]*&)?id=\d+)|(?!sharer|pages\/?$|profile\.php)[^?#\s]+)/i, (m) => `https://www.facebook.com/${m[1].replace(/\?.*\b(id=\d+)$/, '?$1').replace(/\/+$/, '')}`],
};
function profile(kind, url) {
  const [re, make] = PROFILES[kind];
  const m = re.exec(String(url || ''));
  return m ? make(m) : '';
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
// "Aug 04, 2026" -> "2026-08-04"
function isoDate(s) {
  const m = /^([a-z]{3})[a-z]*\.? (\d{1,2}), (\d{4})$/i.exec(collapseSpaces(s));
  const month = m ? MONTHS.indexOf(m[1].toLowerCase()) + 1 : 0;
  return month ? `${m[3]}-${String(month).padStart(2, '0')}-${m[2].padStart(2, '0')}` : '';
}

function webUrl(u) {
  try {
    const url = new URL(String(u), ORIGIN);
    if (!/^https?:$/.test(url.protocol)) return '';
    for (const k of [...url.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mc_)/i.test(k)) url.searchParams.delete(k);
    return url.href;
  } catch (_) {
    return '';
  }
}

function decode(s) {
  return s.replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;|&apos;/gi, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, '&');
}

// The page's data, or null when the page isn't what we expect.
function pageProps(html) {
  for (const m of String(html || '').matchAll(/data-page="([^"]*)"/g)) {
    try {
      const { props } = JSON.parse(decode(m[1]));
      if (props && props.company) return props;
    } catch (_) { /* not this one */ }
  }
  return null;
}

function companyDetails(html, { now = new Date() } = {}) {
  const props = pageProps(html);
  if (!props) return null;
  const c = props.company;
  const today = now.toISOString().slice(0, 10);
  const out = {};
  for (const [kind, url] of [['linkedin', c.linkedin_url], ['twitter', c.twitter_url], ['crunchbase', c.cb_url], ['github', c.github_url], ['facebook', c.fb_url]]) {
    const p = profile(kind, url);
    if (p) out[kind] = p;
  }
  const founded = Number(c.year_founded);
  if (Number.isInteger(founded) && founded >= 1900 && founded <= now.getUTCFullYear()) out.founded = founded;
  const partner = collapseSpaces((c.primary_group_partner || {}).full_name);
  if (partner) out.partner = partner;

  const seen = new Set();
  const news = (Array.isArray(props.newsItems) ? props.newsItems : [])
    .map((n) => ({ title: collapseSpaces(n && n.title), url: withoutTracking(webUrl(n && n.url)), date: isoDate(n && n.date) }))
    .filter((n) => n.title && n.url && n.date && n.date <= today && !seen.has(n.url) && seen.add(n.url))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (news.length) out.news = news.slice(0, 5);

  const jobs = (Array.isArray(props.jobPostings) ? props.jobPostings : [])
    .filter((j) => j && j.title && j.url && !j.isIncomplete)
    .map((j) => {
      const job = { title: collapseSpaces(j.title), url: webUrl(j.url), location: collapseSpaces(j.location), type: collapseSpaces(j.type), role: collapseSpaces(j.prettyRole), salary: collapseSpaces(j.salaryRange), experience: collapseSpaces(j.minExperience), visa: collapseSpaces(j.visa) };
      const skills = (Array.isArray(j.skills) ? j.skills : []).map(collapseSpaces).filter(Boolean).slice(0, 8);
      if (skills.length) job.skills = skills;
      for (const k of Object.keys(job)) if (!job[k]) delete job[k];
      return job;
    })
    .filter((j) => /^https:\/\/www\.ycombinator\.com\/companies\//.test(j.url || ''));
  if (jobs.length) out.jobs = jobs;
  return out;
}

function loadPages(rootDir = '.') {
  try {
    return JSON.parse(fs.readFileSync(path.join(rootDir, FILE), 'utf8'));
  } catch (_) {
    return {};
  }
}
function savePages(rootDir, pages) {
  const file = path.join(rootDir, FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // One company per line: readable changes, small file.
  const lines = Object.keys(pages).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(pages[k])}`);
  fs.writeFileSync(file, `{\n${lines.join(',\n')}\n}\n`);
}

const daysAgo = (now, n) => new Date(now - n * 86400000).toISOString().slice(0, 10);

// Y Combinator lists these on the page of another startup with the same name:
// Pylon of Egypt meters water and power, the one in the stories is for customer support.
const NOT_ITS = { 'yc-pylon-pylonump-com': /usepylon\.com|pylon-lands-17m/ };
const its = (c, n) => !(NOT_ITS[c.id] && NOT_ITS[c.id].test(n.url));

// Changes `companies` in place. Links the company already has are kept.
function applyYcPages(companies, pages, { now = new Date() } = {}) {
  const jobsSince = daysAgo(now, JOB_DAYS);
  for (const c of companies) {
    if (c.source !== 'yc') continue;
    const p = pages[slugOf(c)];
    if (!p) continue;
    c.social = c.social || {};
    for (const k of ['linkedin', 'twitter', 'crunchbase', 'facebook', 'github']) if (p[k] && !c.social[k]) c.social[k] = p[k];
    if (p.founded) c.founded = p.founded;
    if (p.partner) c.partner = p.partner;
    delete c.openRoles;
    delete c.latestNews;
    const gone = c.listed === false || c.status === 'inactive';
    if (!gone && p.jobs && p.checkedAt >= jobsSince) c.openRoles = p.jobs.length;
    const news = (p.news || []).find((n) => its(c, n));
    if (news) c.latestNews = { ...news, title: headline(news.title), url: withoutTracking(news.url) };
  }
  return companies;
}

// Every open job and every press item, with the startup it belongs to.
function jobsAndNews(companies, pages, { now = new Date() } = {}) {
  const jobsSince = daysAgo(now, JOB_DAYS);
  const jobs = [];
  const news = [];
  for (const c of companies) {
    const p = c.source === 'yc' ? pages[slugOf(c)] : null;
    if (!p) continue;
    const who = { startup: c.id, company: c.name };
    if (c.openRoles && p.checkedAt >= jobsSince) for (const j of p.jobs || []) jobs.push({ ...who, ...j, checked: p.checkedAt });
    for (const n of p.news || []) if (its(c, n)) news.push({ ...who, ...n, title: headline(n.title) || `${c.name} in the news`, url: withoutTracking(n.url) });
  }
  news.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.url < b.url ? -1 : 1));
  jobs.sort((a, b) => (a.checked < b.checked ? 1 : a.checked > b.checked ? -1 : a.company.localeCompare(b.company) || (a.url < b.url ? -1 : 1)));
  return { jobs, news };
}

module.exports = { companyDetails, applyYcPages, jobsAndNews, loadPages, savePages, profile, isoDate, slugOf };
