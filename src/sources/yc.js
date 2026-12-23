// Y Combinator source. YC publishes its full company directory as static JSON
// via the community-maintained `yc-oss/api` mirror, so we can pull it
// browserless (CI-friendly) from raw GitHub — no key, no rate limit.
//
// Each raw YC record is mapped into the shared company shape used across every
// source, with the original record preserved under `extra`.

const { toArray, addHttps } = require('../normalize');
const { fetchWithTimeout } = require('../http');
const { cleanText } = require('../clean');

const YC_URL =
  process.env.YC_API_URL ||
  'https://raw.githubusercontent.com/yc-oss/api/main/companies/all.json';

// "Summer 2009" / "Winter 2012" / "IK12" -> 2009 / 2012 / 2012
function batchYear(batch) {
  const m = String(batch || '').match(/(19|20)\d{2}/) || String(batch || '').match(/(\d{2})$/);
  if (!m) return '';
  const y = m[0].length === 2 ? Number(m[0]) + 2000 : Number(m[0]);
  return y >= 2000 && y <= 2100 ? y : '';
}

// YC uses a site-relative placeholder ("/company/thumb/missing.png") for
// companies without a logo; make every logo an absolute URL.
function absoluteLogo(url) {
  if (!url) return '';
  if (url.startsWith('/') && !url.startsWith('//')) return `https://www.ycombinator.com${url}`;
  return addHttps(url);
}

// YC's status -> lowercase: "active" | "inactive" | "acquired" | "public".
function ycStatus(s) {
  const v = String(s || '').trim().toLowerCase();
  return ['active', 'inactive', 'acquired', 'public'].includes(v) ? v : '';
}

// YC cuts a one-liner after 70 characters ("We run background checks on businesses
// using data from public records…"), and some are two words ("AI tooling"). The
// company's own longer text says it in full: the first sentence there that is
// about the company, after what the one-liner had already finished saying. No such
// sentence: the one-liner stays as it is.
const CUT = /\s*(?:\.\.\.|…)\s*$/;
const flat = (v) => cleanText(v).replace(/\s+/g, ' ').trim();
const bare = (v) => String(v || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const NO_END = /(?:\b(?:Inc|Ltd|Corp|Co|Dr|Mr|Mrs|Ms|St|vs|e\.g|i\.e|U\.S|U\.K|No|approx|etc)|\b\p{L})\.$/u;
function sentences(text) {
  const out = [];
  let from = 0;
  for (const m of text.matchAll(/[.!?](?=\s+["“(*]?[\p{Lu}\p{N}]|\s*$)/gu)) {
    const s = text.slice(from, m.index + 1);
    if (NO_END.test(s)) continue;
    out.push(s.trim());
    from = m.index + 1;
  }
  if (text.slice(from).trim()) out.push(text.slice(from).trim());
  return out;
}
function describe(d) {
  const one = flat(d.one_liner), name = bare(d.name);
  const cut = CUT.test(one), empty = bare(one) === name;
  if (!one || (!cut && !empty && one.length >= 25)) return d.one_liner || d.long_description || '';
  const said = cut ? one.slice(0, one.search(CUT)) : one;
  // The first two paragraphs that are texts, not headings or lines of links.
  const long = cleanText(d.long_description).split('\n')
    .map((p) => p.replace(/^[\s#*•-]+/, '').replace(/([a-z]{3}[.!?])(?=[A-Z][a-z])/g, '$1 ').replace(/\s+/g, ' ').trim())
    .filter((p) => p.length >= 25 && /\s\S+\s\S+\s/.test(p) && !/https?:\/\/\S+$/.test(p) && !/[:?]$/.test(p)).slice(0, 2);
  const lines = long.flatMap(sentences).slice(0, 4);
  const own = (t) => bare(t).startsWith(name.slice(0, 12)) || /^(?:We(?:['’]re| are| have|['’]ve)? |At \S+, we |The company |Our (?:product|platform|software|app|technology|mission|team) )/.test(t);
  const tells = (t) => !/\b(?:founded|started|based|headquartered|acquired|backed|raised|incorporated|graduated|excited|passionate|believe|love|founders?|hiring|dream|worked|graduate|announced|this problem)\b/i.test(t);
  const best = lines.find((t) => t.length >= 25 && t.length <= 260 && bare(said).length > 12 && bare(t).startsWith(bare(said))) ||
    lines.find((t) => t.length >= 25 && t.length <= 260 && own(t) && tells(t));
  if (!best) return d.one_liner;
  if (empty || (bare(said).length > 12 && bare(best).startsWith(bare(said)))) return best;
  // "Real estate data visualization.  Sold to Trulia Dec…": the first half is whole.
  const whole = cut ? (/^.*[.!?](?=\s)/.exec(said) || [''])[0] : said.replace(/[\s.]+$/, '') + (/[!?]$/.test(said) ? '' : '.');
  return whole && !bare(best).includes(bare(whole)) ? `${whole} ${best}` : best;
}

// The one-liner itself, where the description is no longer just that.
const oneLiner = (d) => (d.one_liner && describe(d) !== d.one_liner ? { oneLiner: flat(d.one_liner) } : {});

function normalizeYc(d) {
  const tags = [...new Set([...toArray(d.industries), ...toArray(d.tags)])];
  const batch = d.batch && d.batch !== 'Unspecified' ? d.batch : '';

  return {
    source: 'yc',
    name: d.name || '',
    description: describe(d),
    ...oneLiner(d),
    logo: absoluteLogo(d.small_logo_thumb_url || ''),
    website: addHttps(d.website || ''),
    // The company's page on ycombinator.com (founders are read from it).
    sourceUrl: d.url || (d.slug ? `https://www.ycombinator.com/companies/${d.slug}` : ''),
    location: d.all_locations || '',
    region: toArray(d.regions)[0] || '',
    subregion: '',
    tags,
    year: batchYear(d.batch),
    // Use the batch as the "program" so by-program slices stay meaningful
    // across sources (e.g. "YC Summer 2009").
    program: batch ? `YC ${batch}` : 'Y Combinator',
    programSlugs: batch ? [`yc-${batch.toLowerCase().replace(/\s+/g, '-')}`] : ['y-combinator'],
    // YC marks acquisitions and IPOs via `status`.
    isExit: d.status === 'Acquired' || d.status === 'Public',
    isUnicorn: false, // YC does not expose a $1B+ flag
    isBCorp: false,
    isCurrentSession: false,
    // Extra detail YC publishes for every company.
    status: ycStatus(d.status),
    teamSize: Number.isFinite(d.team_size) && d.team_size > 0 ? d.team_size : null,
    isHiring: d.isHiring === true,
    stage: d.stage === 'Early' || d.stage === 'Growth' ? d.stage : '',
    topCompany: d.top_company === true,
    // Names YC lists for the company before a rename.
    formerNames: [...new Set(toArray(d.former_names).map((n) => String(n || '').trim()))].filter(
      (n) => n && n.toLowerCase() !== String(d.name || '').trim().toLowerCase()
    ),
    nonprofit: d.nonprofit === true,
    founders: [],
    social: {
      linkedin: '',
      twitter: '',
      facebook: '',
      crunchbase: '',
    },
    extra: d,
  };
}

async function fetchYc({ url = YC_URL } = {}) {
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`YC fetch ${res.status}: ${body.slice(0, 200)}`);
  }
  const raw = await res.json();
  if (!Array.isArray(raw)) throw new Error('YC response was not an array');
  return raw.map(normalizeYc);
}

module.exports = { fetchYc, normalizeYc, absoluteLogo, ycStatus, YC_URL, describe };
