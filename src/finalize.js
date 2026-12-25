// Final, source-independent clean-up applied to every company right before the
// dataset is written. Runs on both freshly fetched and previously committed
// records, so every step here must be idempotent (running it twice changes
// nothing) and must never drop a company, a founder, or a LinkedIn URL.
//
// Fields are only ever repaired or added, never removed:
//   + id       stable unique key, e.g. "yc-airbnb"
//   + country  normalized country ("USA" / "UNITED STATES" -> "United States")
//   + alsoIn   other portfolios the same company (same website) appears in
//   + sameAs   ids of the other records of the same company
//   + acquirer    who bought it, when the name says so ("Swifty (acq. by Revolut)")
//   + teamNotes   lines of a team text that are not a person ("3 patents")
//   + descriptionOriginal   what the source wrote, where we put it in English
//   + foundersFrom   id of the startup's other record that lists its founders
//   + nameOriginal   the name in its own letters, where we write it in Latin ones
//   + websiteFrom    id of the startup's other record that names its website
//   + websiteVia     who told us the website, when no portfolio does
// Optional detail fields (status, teamSize, teamSizeRange, totalRaised, stage,
// topCompany, nonprofit, formerNames) are
// dropped when empty / false so they only appear where a source provides them.

const { addHttps, cleanTags, collapseSpaces, splitFounderNames, stripUrlSignature, withoutTracking } = require('./normalize');
const { deriveCountry } = require('./data/countries');
const { isKnownUnicorn, domainOf } = require('./data/unicorns');
const { realText, cleanText, intro, cleanWebsite, readFounder, splitPeople, readName } = require('./clean');
const { SHARED_HOSTS } = require('./shared-hosts');
const { apart, findTwins, renames, withoutLoans, plain: nameKey } = require('./twins');
const INDUSTRIES = require('./data/industries.json');
const { correct } = require('./corrections');
const M = require('../docs/match.js');

// Slug used for slice file names (by-industry/fintech.json, ...). Must stay
// byte-for-byte the same as before so existing endpoint URLs keep working.
function slugify(s) {
  return (
    String(s)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'unknown'
  );
}

// Slug for the new `id` field: same idea, but accents are folded first
// ("Café" -> "cafe" rather than "caf").
function idSlug(s) {
  return slugify(String(s).normalize('NFKD').replace(/\p{M}/gu, ''));
}

// Keep `extra` to a small whitelist. The full raw record (YC long_description,
// Q&A, duplicate urls, etc.) bloats all.json past jsDelivr's 20 MB per-file
// limit; these are the only raw fields the CSV/stats/explorer read, and the rounds
// a public directory tells (src/raises.js builds its list from them every time).
// 'programs': every Turkish program a startup was in, when it was more than one.
const EXTRA_KEEP = ['city', 'state_province', 'country', 'investor', 'eicId', 'award', 'raised', 'programs'];
function slimExtra(extra) {
  const e = extra || {};
  const kept = {};
  for (const k of EXTRA_KEEP) if (e[k] != null) kept[k] = e[k];
  return kept;
}

function fixLogo(logo, source) {
  const l = String(logo || '').trim();
  if (!l) return '';
  if (l.startsWith('//')) return `https:${l}`;
  if (l.startsWith('/')) return source === 'yc' ? `https://www.ycombinator.com${l}` : l;
  // Antler's address names the build of its website, which changes every few
  // days, and a random size: one address for good, in the smallest size.
  if (/^https:\/\/www\.antler\.co\/_vercel\/image\?/.test(l)) return l.replace(/&dpl=[^&]*/, '').replace(/&w=\d+/, '&w=640');
  // Plug and Play signs its pictures for a few weeks and then keeps handing out
  // the same dead address; a startup without one gets a grey placeholder.
  if (/no-logo-placeholder/.test(l) || Number((/[?&]Expires=(\d+)/.exec(l) || [])[1] || Infinity) * 1000 < Date.now()) return '';
  if (/^https?:/i.test(l)) return addHttps(l);
  return l;
}

// Clean founder entries without losing any person, role or LinkedIn URL:
//  - whitespace is collapsed ("Ahmed  Sidam" -> "Ahmed Sidam")
//  - Alchemist's "A B  C D" free text is split into two people
//  - exact repeats of the same person (500 Global lists some people twice) are
//    merged, keeping whichever role / LinkedIn either copy has. Two entries with
//    the same name but different LinkedIn URLs stay separate.
// The LinkedIn field is typed in by hand at the source. Typos of the address
// ("linkedin/in/ada", "htttp://www.linkedin.com/in/ada", a Google redirect) are
// put right; a GitHub, X or personal link moves to the field it belongs in.
// Their own feed or settings page, LinkedIn's front page and the accelerator's
// page (SOSV shows it under every founder without a link) lead to nobody.
const NOBODY = /^https?:\/\/(?:[a-z0-9-]+\.)*linkedin\.com\/*(?:$|\?|in\/*$|(?:feed|hp|home|messaging|mynetwork|na|jobs|company\/sosv|mwlite\/me|public-profile\/settings|profile\/(?:preview|public-profile-settings))(?:[/?]|$))/i;
const GITHUB_IN = /^(https?:\/\/github\.com\/)in\//i; // GitHub has no "in"
function repairFounderLinks(f) {
  if (/^http:\/\/(www\.)?(twitter|x)\.com\//i.test(f.twitter || '')) f = { ...f, twitter: f.twitter.replace(/^http:/i, 'https:') };
  const url = String(f.linkedin || '').replace(/^(https?:\/\/)www\.([a-z]{2}\.linkedin\.com)/i, '$1$2')
    .replace(/^http:\/\/((?:[a-z0-9-]+\.)*linkedin\.com\/)/i, 'https://$1');
  if (NOBODY.test(url)) return { ...f, linkedin: '' };
  // The address of the phone site, the settings or a search result, or the name without "in".
  const own = /^https?:\/\/(?:[a-z0-9-]+\.)*linkedin\.com(?:\/mwlite(?:\/profile)?\/in\/|\/public-profile\/in\/|\s*›\s*|\/(?!(?:in|pub|profile|company|school|showcase|posts|sales|mwlite|public-profile)(?:[/?]|$)))([\p{L}\p{N}%_.-]{4,})\/?(?:\?.*)?$/iu.exec(url);
  if (own) return { ...f, linkedin: `https://www.linkedin.com/in/${own[1]}` };
  if (url !== (f.linkedin || '')) return { ...f, linkedin: url };
  if (!url || /^https?:\/\/([a-z0-9-]+\.)*(linkedin\.com|lnkd\.in)(\/|$)/i.test(url)) return f;
  let text = url;
  try { text = decodeURIComponent(url); } catch (_) { /* keep as typed */ }
  const typo = /(?:linkedin|linkdin|linked)(?:\.com|\.in)?\/(in|pub)\/([^\s?&#]+)/i.exec(text) || /^https?:\/\/(?:www\.)?linked\.com\/()([\w-]{4,})\/?$/i.exec(text);
  if (typo) return { ...f, linkedin: `https://www.linkedin.com/${typo[1].toLowerCase() || 'in'}/${typo[2]}` };
  if (/^https?:\/\/((null|none|undefined|n\/a|-)\/?|[^\s/]+\s.*)$/i.test(url)) return { ...f, linkedin: '' };
  const host = (/^https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?:[/?#]|$)/i.exec(url) || [])[1];
  if (!host || /linked|(?<!scholar\.)google/i.test(host)) return f; // can't tell: leave it
  const field = /(^|\.)github\.com$/i.test(host) ? 'github' : /(^|\.)(x|twitter)\.com$/i.test(host) ? 'twitter' : 'website';
  const link = url.replace(GITHUB_IN, '$1');
  return f[field] && f[field] !== url && f[field] !== link ? f : { ...f, linkedin: '', [field]: link };
}

// `notes`, when given, collects lines that turned out not to be a person.
// The accelerator's own account in the place of a founder's, or an address with nobody behind it.
const NOT_A_PERSON = /^https?:\/\/(?:www\.)?(?:twitter|x)\.com\/(?:sosv|indiebio|hax|techstars|ycombinator|500startups|500globalvc|antler\w*|\w)\/?(?:[?#].*)?$/i;
// The picture a portfolio shows when it has none.
const NO_PICTURE = /\/missing\.png|logo-placeholder|assets\/api\/default\/|default-company-avatar|\/dots2-1\.png/i;

// One founder listed twice: "Khanh Lê" and "Khanh Le", or two spellings with one LinkedIn
// page ("Sam Stallings", "Samantha Stallings"). The first entry stays and keeps the other
// spelling. Two people with one page: it belongs to the one whose name is in the address.
function onePerson(list) {
  const page = (f) => { const m = PERSON.exec(f.linkedin || ''); return m ? foldName(m[1]) : ''; };
  const words = (name) => String(name).split(/[\s(),.]+/).map(foldName).filter((w) => w.length > 1);
  const alike = (a, b) => words(a).some((x) => words(b).some((y) => x === y || (x.length > 2 && y.length > 2 && (x.startsWith(y) || y.startsWith(x)))));
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], pa = page(a), pb = page(b), same = pa && pa === pb;
      const spelt = foldName(a.name) === foldName(b.name) && !(pa && pb && !same);
      if (!spelt && !(same && alike(a.name, b.name))) {
        if (!same) continue;
        const its = [a, b].filter((f) => words(f.name).some((w) => pa.includes(w)));
        if (its.length === 1) (its[0] === a ? b : a).linkedin = '';
        continue;
      }
      if (a.name !== b.name) a.otherNames = [...new Set([...(a.otherNames || []), b.name, ...(b.otherNames || [])])].filter((n) => n !== a.name);
      if (a.active === false && b.active !== false) { if (b.active == null) delete a.active; else a.active = b.active; }
      for (const [k, v] of Object.entries(b)) if (v && k !== 'name' && (a[k] == null || a[k] === '')) a[k] = v;
      list.splice(j--, 1);
    }
  }
}

function repairFounders(founders, source, notes = []) {
  const out = [];
  const byName = new Map();
  for (const f of Array.isArray(founders) ? founders : []) {
    if (!f) continue;
    const base = typeof f === 'string' ? { name: f } : f;
    const names = (source === 'alchemist' ? splitFounderNames(base.name) : [base.name]).flatMap((n) => splitPeople(collapseSpaces(n)));
    for (const listed of names) {
      const { name, role, note } = readFounder(listed, (names.length > 1 && readFounder(listed).role) || collapseSpaces(base.role));
      if (note && !notes.includes(note)) notes.push(note);
      if (!name) continue;
      const entry = repairFounderLinks({
        ...base,
        name,
        role,
        linkedin: names.length === 1 ? addHttps(base.linkedin) : '',
      });
      if (entry.twitter) entry.twitter = xLink(entry.twitter);
      if (NOT_A_PERSON.test(entry.twitter || '')) entry.twitter = '';
      if (NO_PICTURE.test(entry.avatar || '')) entry.avatar = '';
      if (entry.github) entry.github = entry.github.replace(GITHUB_IN, '$1');
      if (entry.avatar) entry.avatar = stripUrlSignature(entry.avatar);
      if (entry.bio) entry.bio = cleanText(entry.bio);
      const prev = byName.get(name.toLowerCase());
      if (prev && !(prev.linkedin && entry.linkedin && prev.linkedin !== entry.linkedin)) {
        if (!prev.linkedin) prev.linkedin = entry.linkedin;
        if (entry.role && !prev.role.split(', ').includes(entry.role)) {
          prev.role = prev.role ? `${prev.role}, ${entry.role}` : entry.role;
        }
        for (const [k, v] of Object.entries(entry)) if (v && (prev[k] == null || prev[k] === '')) prev[k] = v;
        continue;
      }
      byName.set(name.toLowerCase(), entry);
      out.push(entry);
    }
  }
  onePerson(out);
  // "Georges" next to "Georges De Feu": the same line, read twice.
  return out.filter((f) => {
    const again = !/\s/.test(f.name) && !f.linkedin && !f.bio && out.some((o) => o !== f && o.name.startsWith(`${f.name} `));
    if (again && !notes.includes(f.name)) notes.push(f.name);
    return !again;
  });
}

// A startup's own pages. Portfolio pages sometimes put one link in the field of
// another ("twitter: notion.so"), a bare "twitter.com", or a LinkedIn page where
// the website belongs. Each link goes to its own field; one that points to
// nobody is left out.
const NETWORKS = {
  linkedin: /(^|\.)linkedin\.com$/,
  twitter: /(^|\.)(twitter|x)\.com$/,
  facebook: /(^|\.)(facebook\.com|fb\.com|fb\.me)$/,
  crunchbase: /(^|\.)crunchbase\.com$/,
};
function readSocial(url) {
  try {
    const u = new URL(url);
    const network = Object.keys(NETWORKS).find((k) => NETWORKS[k].test(u.hostname.toLowerCase()));
    if (!network || /^\/*(https?:?|home|share|intent|search)?\/*$/i.test(u.pathname)) return null;
    // A person's profile is not the company's page.
    return network === 'linkedin' && /^\/(in|pub)\//i.test(u.pathname) ? null : network;
  } catch (_) {
    return null;
  }
}

// "https://twitter.com/@acme", "/ acme" and "/acme (same on Instagram)" are all
// @acme; a sentence, a website or "not-available" is nobody. An account's number
// has an address of its own.
function xLink(url) {
  let path;
  try { path = decodeURIComponent(new URL(url).pathname + new URL(url).search); } catch (_) { return ''; }
  const login = /redirect_after_login=\/([^&/]+)/.exec(path);
  const s = (login ? login[1] : path.replace(/^\/+/, '').replace(/[?#].*$/, '')).trim();
  if (/^\d{12,}$/.test(s)) return `https://twitter.com/i/user/${s}`;
  if (/^(?:i|in|not|dont_use\w*)(?:\/|-|$)/i.test(s)) return /^i\/user\/\d+$/.test(s) ? url : '';
  const m = /^@?(\w{1,25})\.?(?:\s*\([^)]*\))?(\/.*)?$/.exec(s);
  if (!m) return '';
  return path.replace(/^\/+/, '').startsWith(m[1]) && !login && !/\s/.test(s) ? url : `https://twitter.com/${m[1]}`;
}

// The address of a page without where somebody clicked it ("?trk=", "?utm_source=",
// "#section-overview"). LinkedIn's sign-in wall has the page it hides in its own address.
const PLAIN = /(^|\.)(linkedin|twitter|x|crunchbase|github|instagram|facebook)\.com$/;
function plainLink(url) {
  if (!/[?#]/.test(url || '')) return url;
  let u;
  try { u = new URL(url); } catch (_) { return url; }
  const host = u.hostname.toLowerCase();
  if (!PLAIN.test(host)) return url;
  const behind = /linkedin\.com$/.test(host) && /^\/(?:authwall|signup|login|uas)/.test(u.pathname) && (u.searchParams.get('sessionRedirect') || u.searchParams.get('session_redirect'));
  if (behind) return /^https?:\/\/([a-z0-9-]+\.)*linkedin\.com\/./i.test(behind) ? plainLink(behind) : url;
  const id = /^\/(?:profile\/view|profile\.php|people\/)/.test(u.pathname) && u.searchParams.get('id'); // here the number is the address
  if (!u.pathname.replace(/\/+/g, '') || /search/.test(u.pathname) || (/\.php$|\/view$/.test(u.pathname) && !id)) return url;
  return `${u.origin}${u.pathname}${id ? `?id=${encodeURIComponent(id)}` : ''}`;
}
function plainLinks(c) {
  for (const k of Object.keys(c.social || {})) if (typeof c.social[k] === 'string' && k !== 'post' && /[?#]/.test(c.social[k])) c.social = { ...c.social, [k]: plainLink(c.social[k]) };
  if ((c.founders || []).some((f) => /[?#]/.test(`${f.linkedin || ''}${f.twitter || ''}${f.github || ''}`))) {
    c.founders = c.founders.map((f) => ({ ...f, ...Object.fromEntries(['linkedin', 'twitter', 'github'].filter((k) => f[k]).map((k) => [k, plainLink(f[k])])) }));
  }
  return c;
}

const PERSON = /^https?:\/\/(?:[a-z]+\.)?linkedin\.com\/(?:in|pub)\/([^/?#]+)/i;
const foldName = (s) => { let t = String(s || ''); try { t = decodeURIComponent(t); } catch (_) { /* as typed */ } return t.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); };

// A post about the startup (often its launch) is not its page either.
const POST = /linkedin\.com\/(?:posts|feed)\/|(?:twitter|x)\.com\/\w+\/status\/\d+/i;

const MAKERS = /(?:linkedin\.com\/company|facebook\.com|(?:twitter|x)\.com)\/(wix|figma|vercel|framer|webflow|squarespace|shopify|wordpress|godaddy|twitter|techcrunch)\/?$/i;

function repairSocial(social, website) {
  const out = { ...social, linkedin: '', twitter: '', facebook: '', crunchbase: '' };
  let links = Object.keys(NETWORKS).map((k) => [k, addHttps(social[k])]).filter(([, v]) => v);
  const post = links.find(([, v]) => POST.test(v));
  if (post) { out.post = post[1].replace(/\?.*$/, ''); links = links.filter(([, v]) => !POST.test(v)); }
  for (const [k, v] of links) if (readSocial(v) === k || (k === 'linkedin' && NETWORKS.linkedin.test(domainOf(v)))) out[k] = v;
  for (const [, v] of [...links, ['website', website]]) {
    const network = readSocial(v);
    if (network && !out[network]) out[network] = v;
  }
  if (out.twitter) out.twitter = xLink(out.twitter);
  // A list of organisations or a search is nobody's page.
  if (/github\.com\/(?:organizations|orgs|settings|login)?\/?$/i.test(out.github || '')) delete out.github;
  if (/facebook\.com\/search\//i.test(out.facebook)) out.facebook = '';
  // "profile.php" without its number, a share button, a sign-in page.
  if (/facebook\.com\/(?:profile\.php\/?(?:$|\?(?!.*\bid=\d))|sharer\b|dialog\/)/i.test(out.facebook)) out.facebook = '';
  if (/(?:twitter|x)\.com\/(?:login|signup|intent)\b/i.test(out.twitter)) out.twitter = '';
  // The accounts of the tool a website was made with stay in its template.
  for (const k of ['linkedin', 'twitter', 'facebook']) {
    const tool = MAKERS.exec(out[k] || '');
    if (tool && !domainOf(website || '').startsWith(tool[1].toLowerCase().slice(0, 5))) out[k] = '';
  }
  // The page a company manages itself on opens for nobody else.
  out.linkedin = out.linkedin.replace(/(linkedin\.com\/(?:company|school|showcase)\/[^/?#]+)\/(?:about|admin|home|posts|mycompany|people|life|jobs|verification|https:)(?:[/?#].*)?$/i, '$1/');
  return out;
}

// One link on six startups with different names is the accelerator's own page. One on three
// belongs to the startup it is named after (twitter.com/demystdata), or to nobody (twitter.com/a).
function dropSharedSocial(companies) {
  const names = new Map();
  const each = (fn) => companies.forEach((c) => Object.keys(NETWORKS).forEach((k) => c.social && c.social[k] && fn(c, k, `${k} ${c.social[k].toLowerCase().replace(/^https?:\/\/(www\.)?|\/+$/g, '')}`)));
  each((c, k, key) => names.set(key, (names.get(key) || new Set()).add(c.name.toLowerCase())));
  const its = (key, name) => { const n = foldName(name); return n.length > 2 && foldName(key.split('/').slice(1).join('/')).includes(n); };
  each((c, k, key) => {
    const all = names.get(key);
    const firms = new Set([...all].map((name) => foldName(name).slice(0, 5))).size; // "Synervoz" and "Synervoz Communications" are one
    const owned = firms > 2 && !its(key, c.name) && [...all].some((name) => its(key, name));
    if (all.size > 5 || owned || /^twitter (?:twitter|x)\.com\/\w$/.test(key)) c.social = { ...c.social, [k]: '' };
  });
  return companies;
}

function fixAntlerWebsite(url) {
  const m = String(url || '').match(/^https?:\/\/(?:www\.)?antler\.co\/(.*)$/i);
  if (!m) return url || '';
  const rest = m[1].replace(/[#?].*$/, '');
  // "www.buildas.io", "buildas.io/path" -> the real site; "portfolio" -> none.
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(rest) && /\.[a-z]{2,}(\/|$)/i.test(rest) ? rest : '';
}

// "Relive -", "Samaria Inc Ltd,": leftovers of a longer line. The slug, and so
// the id, stays the same. "Warmly," is really called that.
const cleanName = (name) => collapseSpaces(cleanText(name)).replace(/\s+[-–]$/, '').replace(/\b(Inc|Ltd|LLC|Co|Corp)(\.?),$/i, '$1$2')
  .replace(/^(?:株式会社|合同会社|有限会社)\s*(?=\S)|(?<=\S)\s*(?:株式会社|合同会社|有限会社)$/g, '');

function repairCompany(c) {
  const out = { ...c };
  out.name = cleanName(c.name);
  out.description = realText(cleanText(c.description), out.name).replace(/^Devloper\b/, 'Developer');
  if (c.source === 'eic') out.description = intro(out.description, out.name);
  // The portfolio's name stays as it is ("Quo (fka OpenPhone)"), and the id with
  // it; what it says is also put in the field where people look for it.
  const read = readName(out.name);
  const former = [...new Set([...(c.formerNames || []), ...read.former])].filter((n) => n && n !== out.name);
  if (former.length) out.formerNames = former;
  if (read.acquired) {
    out.isExit = true;
    if (!out.status || out.status === 'active') out.status = 'acquired';
    if (read.acquirer) out.acquirer = read.acquirer;
  }
  // SOSV has a founding "year" of 2018.11.
  if (Number(c.year) > 0) out.year = Math.floor(Number(c.year));

  // Antler's card scrape put the company name in `description` and the tagline
  // in `location`. Move the tagline back where it belongs.
  if (
    c.source === 'antler' &&
    c.location &&
    collapseSpaces(c.description) === out.name &&
    collapseSpaces(c.location) !== out.name
  ) {
    out.description = c.location;
    out.location = '';
  }

  // "External" and "Other" say nothing, a postcode hides the country before it.
  if (out.location) out.location = /^(external|other|n\/a)$/i.test(out.location.trim()) ? '' : out.location.replace(/^"?virgin islands; british"?$/i, 'British Virgin Islands').replace(/,\s*\d{4,6}$/, '');
  // Nothing but the name again is no description.
  if (out.description && idSlug(out.description) === idSlug(out.name)) out.description = '';

  // Same scrape: the tagline also lands in `location`, and scheme-less links
  // ("www.buildas.io") were resolved against Antler's own page, giving
  // "https://www.antler.co/www.buildas.io" (or ".../portfolio#" for none).
  if (out.source === 'antler') {
    if (out.location && collapseSpaces(out.location) === collapseSpaces(out.description)) out.location = '';
    out.website = fixAntlerWebsite(c.website);
  }

  out.website = cleanWebsite(addHttps(out.source === 'antler' ? out.website : c.website));
  out.logo = fixLogo(c.logo, c.source);
  if (NO_PICTURE.test(out.logo || '')) out.logo = '';
  out.social = repairSocial(c.social || {}, out.website);
  // Its LinkedIn, X or Crunchbase page is not its website.
  // (Instagram itself is in a portfolio: there the front page is its website.)
  const front = (/^https?:\/\/(?:www\.)?(x|twitter|facebook|linkedin|instagram|google)\.com\/?$/i.exec(out.website) || [])[1];
  if (['linkedin', 'twitter', 'crunchbase'].includes(readSocial(out.website)) || (front && front.toLowerCase() !== String(out.name).toLowerCase())) out.website = '';
  // Nor is the profile of the person who runs it; the link is kept under its name.
  if (PERSON.test(out.website)) { if (!out.social.person && !(c.founders || []).some((f) => PERSON.test(f.linkedin || ''))) out.social.person = out.website; out.website = ''; }
  const notes = [...(c.teamNotes || [])];
  out.founders = repairFounders(c.founders, c.source, notes);
  // The firm's own name in the list of its founders.
  if (/\b(labs?|inc|studios?|group|company)$/i.test(c.name || '')) out.founders = out.founders.filter((f) => { const firm = foldName(f.name) === foldName(c.name); if (firm && !notes.includes(f.name)) notes.push(f.name); return !firm; });
  if (notes.length) out.teamNotes = notes;
  // The portfolio links to a founder's LinkedIn profile where the startup's belongs: it stays, under its name.
  if (PERSON.test(out.social.linkedin || '')) { if (!out.social.person) out.social.person = out.social.linkedin; out.social.linkedin = ''; }
  const owner = PERSON.exec(out.social.person || '');
  if (owner) {
    const slug = foldName(owner[1]);
    const is = (out.founders || []).filter((f) => { const n = String(f.name || '').split(/\s+/).map(foldName).filter((w) => w.length > 1); return n.length > 1 && n.every((w) => slug.includes(w)); });
    if (is.length === 1 && !is[0].linkedin) is[0].linkedin = owner.input;
  }
  // Left the portfolio or closed: an old "hiring" flag says nothing any more.
  if (out.isHiring && (out.listed === false || out.status === 'inactive')) out.isHiring = false;
  // A press link keeps the article, not who shared it or the pass they shared it with.
  if (out.latestNews && out.latestNews.url) out.latestNews = { ...out.latestNews, url: withoutTracking(out.latestNews.url) };
  out.extra = slimExtra(c.extra);
  out.tags = cleanTags(c.tags);
  // Optional detail fields are only kept when they say something.
  for (const k of ['status', 'stage', 'teamSizeRange']) if (!out[k]) delete out[k];
  if (!(Number(out.teamSize) > 0)) delete out.teamSize;
  if (!(Number(out.totalRaised) > 0)) delete out.totalRaised;
  if (Array.isArray(out.formerNames) && out.formerNames.length === 0) delete out.formerNames;
  for (const k of ['topCompany', 'nonprofit']) if (out[k] !== true) delete out[k];
  return out;
}

// "Fintech" (2,075) and "FinTech" (197) are the same industry but used to be
// two categories whose slices overwrote each other on disk. Collapse every
// case-variant onto its most common spelling.
function canonicalizeTags(companies) {
  const variants = new Map(); // lower -> Map(variant -> count)
  for (const c of companies) {
    for (const t of c.tags || []) {
      const low = t.toLowerCase();
      if (!variants.has(low)) variants.set(low, new Map());
      const m = variants.get(low);
      m.set(t, (m.get(t) || 0) + 1);
    }
  }
  const canon = new Map();
  for (const [low, m] of variants) {
    const best = [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
    canon.set(low, best);
  }
  return companies.map((c) => {
    const seen = new Set();
    const tags = [];
    for (const t of c.tags || []) {
      const v = canon.get(t.toLowerCase()) || t;
      if (seen.has(v)) continue;
      seen.add(v);
      tags.push(v);
    }
    return { ...c, tags };
  });
}

// Stable, unique id per company: "<source>-<name-slug>", disambiguated by the
// website domain (then a counter) when two companies in a source share a name.
// Ids are permanent: a record that has one keeps it, also when its startup is
// renamed or a namesake joins; only records without one get a new id. This one
// was made from a website that turned out to be "https://N/A" and is now empty.
const KEPT_IDS = new Map([['plugandplay-frich', 'plugandplay-frich-n']]);

function assignIds(companies) {
  const baseOf = (c) => `${idSlug(c.source || 'unknown')}-${idSlug(c.name)}`;
  const counts = new Map();
  for (const c of companies) counts.set(baseOf(c), (counts.get(baseOf(c)) || 0) + 1);
  const used = new Set();
  const owner = new Map();
  for (const c of companies) if (c.id && !owner.has(c.id)) { owner.set(c.id, c); used.add(c.id); }
  return companies.map((c) => {
    if (c.id && owner.get(c.id) === c) return c;
    const base = baseOf(c);
    let id = base;
    if (counts.get(base) > 1 || used.has(base)) {
      const dom = domainOf(c.website);
      id = dom ? `${base}-${idSlug(dom)}` : KEPT_IDS.get(base) || base;
    }
    if (used.has(id)) {
      let n = 2;
      while (used.has(`${id}-${n}`)) n++;
      id = `${id}-${n}`;
    }
    used.add(id);
    const { id: _old, ...rest } = c;
    return { id, ...rest };
  });
}

// The EU's records rarely name a website. When a startup of the same name and
// country (or, where a portfolio doesn't say the country, of the same field) is
// in another portfolio with its website, it is the same company.
function borrowSites(companies) {
  const key = (s) => String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const without = companies.filter((c) => c.source === 'eic' && !c.website && key(c.name).length > 4);
  if (!without.length) return companies;
  const wanted = new Set(without.map((c) => key(c.name)));
  const by = new Map();
  for (const c of companies) {
    const k = key(c.name);
    if (c.source === 'eic' || !c.website || !wanted.has(k)) continue;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(c);
  }
  const site = new Map();
  for (const c of without) {
    const same = (by.get(key(c.name)) || []).filter((o) => (o.country ? o.country === c.country : sharesTheme(o, c)));
    if (new Set(same.map((o) => domainOf(o.website))).size === 1) site.set(c, same[0].website);
  }
  return companies.map((c) => (site.has(c) ? { ...c, website: site.get(c) } : c));
}
function sharesTheme(a, b) {
  const of = (c) => M.THEMES.filter((t) => t.word.test(M.fold(`${(c.tags || []).join(', ')}. ${c.description || ''}`))).map((t) => t.id);
  const mine = of(a);
  return of(b).some((t) => mine.includes(t));
}

// alsoIn: the other portfolios a company (matched by website domain) is in,
// e.g. SendGrid is in both Techstars and 500 Global.
function assignAlsoIn(companies, opens = () => '') {
  const byDomain = new Map();
  const at = new Map(); // an address -> the one it leads to, for everybody who gives it
  for (const c of companies) if (opens(c)) at.set(domainOf(c.website), opens(c));
  for (const c of companies) {
    const own = domainOf(c.website), d = at.get(own) || own;
    if (!d || SHARED_HOSTS.has(d)) continue;
    if (!byDomain.has(d)) byDomain.set(d, []);
    byDomain.get(d).push(c);
  }
  const alsoIn = new Map();
  const sameAs = new Map();
  const unicorns = new Set();
  const plain = (c) => String(c.name || '').normalize('NFKD').toLowerCase().replace(/\s*\(.*?\)|,?\s+(inc|ltd|llc|gmbh|corp|limited)\.?$/g, '').replace(/[^\p{L}\p{N}]/gu, '');
  for (const list of byDomain.values()) {
    const sources = new Set(list.map((c) => c.source));
    if (sources.size < 2) {
      // Two programmes of one accelerator: only under the same name.
      if (list.length < 2) continue;
      for (const c of list) {
        const same = list.filter((o) => o !== c && plain(o) === plain(c) && !apart(o, c)).map((o) => o.id);
        if (same.length) sameAs.set(c, same);
      }
      continue;
    }
    // A domain used by many companies within one source is a shared host.
    const perSource = new Map();
    for (const c of list) perSource.set(c.source, (perSource.get(c.source) || 0) + 1);
    if ([...perSource.values()].some((n) => n > 3)) continue;
    // A $1B+ valuation is the company's, whichever portfolio reports it.
    const unicorn = list.some((c) => c.isUnicorn);
    // Two startups of one portfolio on one website: only names tell who is who.
    const mixed = list.some((c) => list.some((o) => o.source === c.source && plain(o) !== plain(c)));
    for (const c of list) {
      if (unicorn) unicorns.add(c);
      alsoIn.set(c, [...new Set(list.filter((o) => !apart(o, c)).map((o) => o.source))].filter((s) => s !== c.source).sort());
      const same = list.filter((o) => o !== c && (!mixed || plain(o) === plain(c)) && !apart(o, c)).map((o) => o.id);
      if (same.length) sameAs.set(c, same);
    }
  }
  // And those that share no website: see src/twins.js.
  const byId = new Map(companies.map((c) => [c.id, c]));
  const moved = renames(companies);
  const before = new Map(); // startup -> the names it had
  for (const [old, now] of moved) if (plain(old) !== plain(now)) before.set(now, [...(before.get(now) || []), old.name]);
  for (const group of findTwins(companies, [...[...sameAs].map(([c, ids]) => [c, ...ids.map((id) => byId.get(id))]), ...moved])) {
    for (const c of group) {
      if (group.some((o) => o.isUnicorn)) unicorns.add(c);
      alsoIn.set(c, [...new Set([...(alsoIn.get(c) || []), ...group.map((o) => o.source)])].filter((s) => s !== c.source).sort());
      sameAs.set(c, group.filter((o) => o !== c).map((o) => o.id));
    }
  }
  return companies.map(({ sameAs: _, ...c0 }, i) => {
    const c = companies[i];
    const names = (before.get(c) || []).filter((n) => !(c.formerNames || []).some((x) => plain({ name: x }) === plain({ name: n })));
    return { ...c0, ...(names.length ? { formerNames: [...(c.formerNames || []), ...names] } : {}), isUnicorn: !!c.isUnicorn || unicorns.has(c), alsoIn: alsoIn.get(c) || [], ...(sameAs.has(c) ? { sameAs: sameAs.get(c) } : {}) };
  });
}

// An old version of the Antler reader glued country, sector and year into one
// tag ("CanadaConsumerTech2022"). All three have their own field, so keep only
// the sector. A tag whose sector isn't known is left alone.
function splitGluedTags(companies) {
  const glued = /\S(19|20)\d\d$/;
  const sectors = new Set();
  for (const c of companies) if (c.source === 'antler') for (const t of c.tags || []) if (!glued.test(t)) sectors.add(t);
  const known = [...sectors].sort((a, b) => b.length - a.length);
  return companies.map((c) => {
    if (c.source !== 'antler' || !(c.tags || []).some((t) => glued.test(t))) return c;
    const tags = c.tags.map((t) => (glued.test(t) && known.find((s) => t.slice(0, -4).endsWith(s))) || t);
    return { ...c, tags: [...new Set(tags)] };
  });
}

// Records of one company in several portfolios (same website): what one of them
// says about the company itself also holds for the others. Only blanks are
// filled, and Y Combinator's own status is never overruled.
function shareFacts(companies) {
  const byId = new Map(companies.map((c) => [c.id, c]));
  const done = new Set();
  for (const first of companies) {
    if (done.has(first) || !(first.sameAs || []).length) continue;
    const list = [first, ...first.sameAs.map((id) => byId.get(id))].filter(Boolean);
    for (const c of list) done.add(c);
    const exit = list.find((c) => c.isExit && c.status) || list.find((c) => c.isExit);
    // Best told by a record with the same website.
    const placeOf = (c) => (list.find((o) => o.country && c.website && domainOf(o.website) === domainOf(c.website)) || list.find((o) => o.country) || {});
    // A startup that left the page under one name and is there under another
    // often does something else now: the old text and site are not its own.
    const lends = (o, c) => nameKey(o) === nameKey(c) || (o.listed !== false && c.listed !== false);
    const lender = (c, all) => all.find((o) => nameKey(o) === nameKey(c)) || all.find((o) => lends(o, c));
    const texts = list.filter((c) => c.description).sort((a, b) => b.description.length - a.description.length);
    const sites = list.filter((c) => c.website && !SHARED_HOSTS.has(domainOf(c.website)) && !readSocial(c.website));
    // Y Combinator's founders are checked and have their profiles; a list of six and
    // more in another portfolio often has early employees in it (Stripe: eight).
    const trust = (c) => (c.source === 'yc' && c.founders.length > 1 ? 9 : c.founders.length > 5 ? 0 : c.founders.length);
    const team = list.filter((c) => (c.founders || []).length).sort((a, b) => trust(b) - trust(a))[0];
    for (const c of list) {
      if (exit && !c.isExit && !c.status) {
        c.isExit = true;
        if (exit.status) c.status = exit.status;
        for (const k of ['acquirer', 'acquiredYear', 'acquiredSource']) if (exit[k]) c[k] = exit[k];
      }
      if (!c.country && placeOf(c).country) { const from = placeOf(c); c.country = from.country; if (from.countryVia) c.countryVia = from.countryVia; }
      const said = !c.description && lender(c, texts);
      if (said) c.description = said.description;
      const site = !c.website && lender(c, sites);
      if (site) { c.website = site.website; c.websiteFrom = site.id; }
      // Y Combinator's own pages are read for founders, so its records wait for them.
      if (team && !(c.founders || []).length && c.source !== 'yc') { c.founders = team.founders.map((f) => ({ ...f })); c.foundersFrom = team.id; }
      for (const other of list) {
        for (const [k, v] of Object.entries(other.social || {})) if (v && !(c.social || {})[k]) c.social = { ...c.social, [k]: v };
      }
    }
  }
  return companies;
}

// Where the portfolio doesn't say the country, the ending of the website often
// does. Only endings that were right for at least nine in ten of the startups
// whose country is known (.it, .fr or .id are too often just a nice name).
const ENDINGS = { ca: 'Canada', uk: 'United Kingdom', de: 'Germany', jp: 'Japan', au: 'Australia', kr: 'South Korea', cl: 'Chile', ch: 'Switzerland', tr: 'Turkey', mx: 'Mexico', nl: 'Netherlands', dk: 'Denmark', cn: 'China', hk: 'Hong Kong', sg: 'Singapore', br: 'Brazil', us: 'United States' };
function countryOfSite(website) {
  const d = domainOf(website);
  return (d && !SHARED_HOSTS.has(d) && ENDINGS[d.split('.').pop()]) || '';
}

// `sites`: id -> website of startups whose portfolio names none (src/funding.js).
function finalizeCompanies(companies, { sites = {}, opens } = {}) {
  let out = splitGluedTags(dropSharedSocial(companies.map(withoutLoans).map(repairCompany)));
  out = canonicalizeTags(out);
  out = out.map((c) => ({
    ...c,
    country: deriveCountry(c) || countryOfSite(c.website),
    isUnicorn: !!c.isUnicorn || isKnownUnicorn(c.website),
  }));
  out = correct(assignIds(out)).map(plainLinks);
  // Portfolios that name no industry: read from the description, by hand.
  for (const c of out) if (!(c.tags || []).length && c.description && INDUSTRIES[c.id]) { c.tags = [...INDUSTRIES[c.id]]; c.tagsVia = 'description'; }
  for (const c of out) if (!c.website && sites[c.id]) { c.website = cleanWebsite(addHttps(sites[c.id])); if (c.website) c.websiteVia = 'Tech.eu'; }
  return shareFacts(assignAlsoIn(borrowSites(out), opens));
}

module.exports = {
  finalizeCompanies,
  repairCompany,
  cleanName,
  dropSharedSocial,
  repairFounders,
  plainLink,
  canonicalizeTags,
  splitGluedTags,
  assignIds,
  assignAlsoIn,
  shareFacts,
  slugify,
  idSlug,
  slimExtra,
  fixLogo,
  fixAntlerWebsite,
  SHARED_HOSTS,
};
