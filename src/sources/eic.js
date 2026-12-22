// EIC Accelerator: the startups the European Innovation Council chose since
// 2021, and those of the programme it grew out of (SME Instrument phase 2,
// 2014-2020, called the EIC Accelerator pilot at the end). A few in a hundred
// applicants get in, with a grant of up to 2.5 million euros.
//
// From CORDIS, the EU's public record of the projects it funds: company, town,
// what it builds, amount and date. (c) European Union, reuse allowed with the
// source named (CC BY 4.0). VAT numbers, street addresses and people in the
// record are not taken.
//
// The older programme is finished, so it is read once and then kept. Of the
// current one only what is new is read again.

const fs = require('fs');
const path = require('path');
const { addHttps, collapseSpaces } = require('../normalize');
const { fetchWithTimeout } = require('../http');
const { COUNTRY_CODES } = require('../data/countries');
const M = require('../../docs/match.js');

const SEARCH = 'https://cordis.europa.eu/search';
const NOW = "contenttype='project' AND call/identifier='HORIZON-EIC-*-ACCELERATOR*'";
const BEFORE = ['H2020-SMEINST-2-*', 'H2020-SMEInst-2018-2020-2', 'H2020-EIC-SMEInst-2018-2020-3', 'H2020-EIC-SMEInst-2018-2020-4', 'H2020-EIC-SMEInst-2020-*'].map((c) => `contenttype='project' AND call/identifier='${c}'`);
const PER_PAGE = 50; // more is answered with 10
const MAX_PAGES = 60;
const BY_SOURCE = path.resolve(__dirname, '../../data/by-source');
const COUNTRY_OF_CODE = { ...Object.fromEntries(Object.entries(COUNTRY_CODES).map(([name, code]) => [code, name])), EL: 'Greece', UK: 'United Kingdom' };

// The words the rest of the dataset uses for a sector.
const TAG_OF_THEME = {
  ai: 'AI', fintech: 'Fintech', insurance: 'Insurance', health: 'Healthcare', bio: 'Biotech', climate: 'Climate', security: 'Cybersecurity', edtech: 'Education',
  proptech: 'Construction', mobility: 'Mobility', logistics: 'Logistics', robotics: 'Robotics', semis: 'Semiconductors', space: 'Space', defence: 'Defense', food: 'Foodtech',
  agri: 'Agriculture', gaming: 'Gaming', data: 'Data', travel: 'Travel', industrial: 'Manufacturing', fashion: 'Fashion', telecom: 'Telecom', energy: 'Energy',
};

// ── The name people know ─────────────────────────────────────────────────────
// CORDIS has the registered name: "FOLLOWHEALTH SL", "SAS UPMEM".
const FORMS = 'gmbh(?: ?& ?co\\.? ?kg)?|g\\.?m\\.?b\\.?h\\.?|ag|ug|haftungsbeschraenkt|haftungsbeschrankt|se|kg|ltd|limited|plc|llp|sl|slu|slne|sll|s\\.l\\.?u?\\.?|sa|sau|s\\.a\\.?|sas|sasu|s\\.a\\.s\\.?|sarl|s\\.a\\.r\\.l\\.?|sc|srl|srls|s\\.r\\.l\\.?|spa|s\\.p\\.a\\.?|bv|b\\.v\\.?|nv|n\\.v\\.?|bvba|sprl|ab|a/s|as|asa|aps|oy|oyj|ou|oü|uab|sia|ehf|hf|lda|unipessoal|kft|zrt|nyrt|doo|d\\.o\\.o\\.?|dd|eood|ood|ead|sro|s\\.r\\.o\\.?|sp\\.? ?z\\.? ?o\\.? ?o\\.?|spolka z ograniczona odpowiedzialnoscia|spolka akcyjna|s\\.?a\\.?r\\.?l\\.?-?s?|societa a responsabilita limitata|societa benefit|sociedad limitada|sociedad anonima|aktiengesellschaft|aktiebolag|idiotiki kefalaiouchiki etaireia|ike|epe|monoprosopi|anonymi etaireia|ae|inc|eood|ltda|holding';
const TAIL = new RegExp(`(?:[\\s,.-]+(?:${FORMS}))+[\\s.,]*$`, 'i');
const HEAD = new RegExp('^(?:sas|sarl|sa|uab|sia|ab|as|ou|srl|societe|societe par actions simplifiee)\\s+(?=\\S{3})', 'i');

// Legal wording in the middle: "AGRIVI DOO ZA PROIZVODNJU", "… Zartkoruen Mukodo Rt".
const WORDING = /[\s,-]+(?:d\.?o\.?o\.? (?:za|podjetje|drustvo)\b.*|drustvo (?:s |za ).*|(?:kutato|fejleszto|muszaki|informatikai|kornyezettechnologia\w*|vilagitoeszkoz\S*)\b.*|zart\s?koruen.*|korlatolt felelossegu.*|(?:\S+ )?(?:sanayi|muhendislik|denizcilik|teknolojileri)\b.*|(?:limited|anonim) sirketi.*|spolka (?:zoo|z o\b.*|z ogr.*)|gmbh \S.*|predelava .*|(?:kereskedelmi|biotehnoloske|termelteto)\b.*|societa'? a responsabilita'? limitata.*|- (?:investigacao|biotecnologia|elektrische)\b.*|tovarystvo .*)$/i;
const OPENING = /^(?:limited liability company|pryvatne pidpryiemstvo|przedsiebiorstwo (?:wdrozeniowo-produkcyjne )?|tovarystvo z obmezhenoiu vidpovidalnistiu|obshtestvo s ogranichena otgovornost|private enterprise)\s*/i;

function trim(legal) {
  const all = collapseSpaces(String(legal || '').replace(/["“”„]/g, ' ').replace(/\s*\([^)]*\)\s*$/, ''));
  const s = (all.replace(OPENING, '').replace(WORDING, '')) || all;
  const cut = s.replace(TAIL, '').replace(HEAD, '').replace(/[\s,.-]+$/, '');
  return cut.length > 1 ? cut : s;
}
const shouting = (s) => s === s.toUpperCase() && /\p{Lu}{4}/u.test(s);
const calm = (s) => s.replace(/[\p{L}\p{N}'’]+/gu, (w) => (w.length < 3 || /\d/.test(w) ? w : w[0] + w.slice(1).toLowerCase())).replace(/(?<=\s)(And|Of|For|The|De|La|Le|Et|Und|In|Du|Des|Del|Di|Da|E|Y|I|A|DE|DU|ET|DI|DA|LA|LE|EN|OF|IN)(?=\s)/g, (w) => w.toLowerCase());

// The company spells its own name in the text: "SiPearl was spun off from …".
function spelled(name, text) {
  const at = text.search(new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*')}(?![\\p{L}\\p{N}])`, 'iu'));
  if (at < 0) return '';
  const found = text.slice(at, at + name.length);
  return found.toLowerCase() === name.toLowerCase() && !shouting(found) && /\p{Lu}/u.test(found) ? found : '';
}
function nameOf(org, text) {
  const legal = trim(org.legalName);
  const short = trim(org.shortName);
  const best = short && short.length > 2 && short.length <= legal.length + 4 && !shouting(short) ? short : legal || short;
  return spelled(best, text) || (shouting(best) ? calm(best) : best);
}

// ── What it builds ───────────────────────────────────────────────────────────
const tidy = (s) => collapseSpaces(String(s || '').replace(/&nbsp;|\u00a0/g, ' ').replace(/<[^>]+>/g, ' '));
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
function describe(p, name) {
  const text = tidy(p.objective || p.teaser);
  const sentences = text.match(/[^.!?]+(?:[.!?](?=\s|$)|$)/g) || [];
  const says = /\b(is an?|are|develop(?:s|ed|ing)|makes?|builds?|built|offers?|provides?|has (?:developed|created|built)|produces?|transform(?:s|ing)|enables?|designs?|created?|brings?)\b/i;
  const own = sentences.slice(0, 12).map((s) => s.trim()).find((s) => s.length >= 40 && s.length <= 320 && s.toLowerCase().includes(name.toLowerCase()) && says.test(s) && !/^(this|these|it|its|they|however|but|and|in this|in order|hereto|thus|therefore|moreover|furthermore|so|to (?:solve|address|tackle|overcome|meet|achieve|do)|as a result|with (?:the|this) (?:grant|eic|project))\b/i.test(s));
  if (own) return cap(own);
  const title = tidy(p.title);
  // The title alone is often only the project's name.
  return title.split(' ').length >= 4 ? cap(shouting(title) ? calm(title) : title) : cap((sentences[0] || title).trim().slice(0, 320));
}
function tagsOf(p) {
  const text = M.fold(`${tidy(p.title)}. ${tidy(p.keywords)}. ${tidy(p.teaser)}`);
  return M.THEMES.filter((t) => TAG_OF_THEME[t.id] && t.word.test(text)).map((t) => TAG_OF_THEME[t.id]).slice(0, 4);
}

// ── One project -> the startup and its grant ─────────────────────────────────
const calls = (p) => (p.relations?.associations || []).filter((x) => x.contenttype === 'call').map((x) => String(x.identifier || ''));
function programOf(p) {
  const ids = calls(p).join(' ');
  if (/HORIZON-EIC-\d{4}-ACCELERATOR/i.test(ids)) return 'EIC Accelerator';
  if (/H2020-EIC-SMEInst-(2018-2020-[34]|2020-4)/i.test(ids)) return 'EIC Accelerator pilot';
  if (/H2020-SMEINST-2-|H2020-SMEInst-2018-2020-2/i.test(ids)) return 'SME Instrument Phase 2';
  return '';
}
// CORDIS writes towns without accents, or in the local language.
const TOWNS = { Goteborg: 'Gothenburg', Kobenhavn: 'Copenhagen', Koln: 'Cologne', Munchen: 'Munich', Muenchen: 'Munich', Milano: 'Milan', Torino: 'Turin', Roma: 'Rome', Firenze: 'Florence', Genova: 'Genoa', Venezia: 'Venice', Napoli: 'Naples', Padova: 'Padua', Wien: 'Vienna', Praha: 'Prague', Warszawa: 'Warsaw', Krakow: 'Kraków', Wroclaw: 'Wrocław', Lisboa: 'Lisbon', Bucuresti: 'Bucharest', Sofiya: 'Sofia', Bruxelles: 'Brussels', Brussel: 'Brussels', Antwerpen: 'Antwerp', Gent: 'Ghent', Geneve: 'Geneva', Athina: 'Athens', Nurnberg: 'Nuremberg', Dusseldorf: 'Düsseldorf', Hannover: 'Hanover', Malmo: 'Malmö', Malaga: 'Málaga', Sevilla: 'Seville', 'S-Gravenhage': 'The Hague', "'s-Gravenhage": 'The Hague', 'Den Haag': 'The Hague' };
function town(raw) {
  const s = tidy(raw).split(/\s*[/(]/)[0].replace(/\s*\d{3,}.*$/, '').replace(/[\s,.-]+$/, '');
  const name = shouting(s) ? calm(s) : s;
  return TOWNS[name] || (name.length > 1 ? name : '');
}

// A few companies gave their website. "http://www.x.com" alone is fine too.
function siteOf(org) {
  const url = addHttps(String(org.address?.url || org.organizationURL || '').trim());
  return /^https?:\/\/[^/\s]+\.[a-z]{2,}/i.test(url) ? url : '';
}

function parseProject(p) {
  const program = p && programOf(p);
  if (!program) return null;
  const org = (p.relations.associations || []).find((x) => x.contenttype === 'organization' && x.attributes?.type === 'coordinator');
  if (!org || !org.legalName) return null;
  // Now and then a university or a research centre holds the contract.
  const kind = (org.relations?.categories || []).map((c) => c.code).join(' ');
  if (/HES|REC|PUB/.test(kind) && !/PRC/.test(kind)) return null;
  const text = `${tidy(p.teaser)} ${tidy(p.objective)} ${tidy(p.title)}`;
  const name = nameOf(org, text);
  const country = COUNTRY_OF_CODE[org.address?.country] || '';
  const city = town(org.address?.city);
  const date = p.ecSignatureDate || p.startDate || '';
  const amount = Math.round(Number(org.attributes.netEcContribution || org.attributes.ecContribution || p.ecMaxContribution) || 0);
  const url = `https://cordis.europa.eu/project/id/${p.id}`;
  return {
    org: String(org.id || org.legalName),
    name, description: describe(p, name), website: siteOf(org), country, city, tags: tagsOf(p), year: Number(date.slice(0, 4)) || '',
    grant: { date, amountEur: amount || null, program, project: tidy(p.acronym), url },
  };
}

// A company that got in twice is one startup with two grants.
function toCompanies(projects) {
  const by = new Map();
  for (const p of projects) {
    const x = parseProject(p);
    if (!x) continue;
    if (!by.has(x.org)) by.set(x.org, []);
    if (!by.get(x.org).some((y) => y.grant.url === x.grant.url)) by.get(x.org).push(x);
  }
  return [...by.values()].map((list) => {
    list.sort((a, b) => (a.grant.date < b.grant.date ? 1 : -1));
    const now = list[0], start = list[list.length - 1];
    return {
      source: 'eic', name: now.name, description: now.description, logo: '', website: now.website, sourceUrl: now.grant.url,
      location: [now.city, now.country].filter(Boolean).join(', '), region: '', subregion: '', tags: now.tags,
      year: start.year, program: now.grant.program, programSlugs: ['eic'],
      isExit: false, isUnicorn: false, isBCorp: false, isCurrentSession: false, founders: [],
      social: { linkedin: '', twitter: '', facebook: '', crunchbase: '' },
      extra: { country: now.country, city: now.city, eicId: now.org },
      grants: list.map((x) => x.grant),
    };
  });
}

// ── Reading it ───────────────────────────────────────────────────────────────
async function page(q, n, fetchFn) {
  const url = `${SEARCH}?${new URLSearchParams({ q, p: String(n), num: String(PER_PAGE), srt: '/project/contentUpdateDate:decreasing', format: 'json' })}`;
  const res = await fetchFn(url, { headers: { 'User-Agent': 'open-dataset-sync/1.0', Accept: 'application/json' } }, 90000);
  if (!res.ok) throw new Error(`CORDIS HTTP ${res.status}`);
  const c = (await res.json()).content;
  if (!c || !c.header) throw new Error('CORDIS: unexpected response');
  return { projects: (c.hits || []).map((h) => h.source).filter(Boolean), pages: c.header.totalPages || 1 };
}
async function all(q, fetchFn, known) {
  const out = [];
  for (let n = 1, pages = 1; n <= Math.min(pages, MAX_PAGES); n++) {
    const got = await page(q, n, fetchFn);
    pages = got.pages;
    out.push(...got.projects);
    // Newest first: a page without anything new means the rest is known too.
    if (known.size && !got.projects.some((p) => !known.has(`https://cordis.europa.eu/project/id/${p.id}`))) break;
  }
  return out;
}

function saved(file = path.join(BY_SOURCE, 'eic.json')) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) {
    return [];
  }
}

// What we have, with what is new on top.
function merge(before, fresh) {
  const by = new Map(before.map((c) => [c.extra?.eicId || c.sourceUrl, c]));
  for (const c of fresh) {
    const old = by.get(c.extra.eicId);
    const grants = [...c.grants, ...((old && old.grants) || []).filter((g) => !c.grants.some((x) => x.url === g.url))].sort((a, b) => (a.date < b.date ? 1 : -1));
    by.set(c.extra.eicId, { ...(old || {}), ...c, website: (old && old.website) || c.website, year: Math.min(...grants.map((g) => Number(g.date.slice(0, 4)) || 9999)), grants });
  }
  return [...by.values()];
}

async function fetchEic(fetchFn = fetchWithTimeout, before = saved()) {
  const known = new Set(before.flatMap((c) => (c.grants || []).map((g) => g.url)));
  const projects = await all(NOW, fetchFn, known);
  if (!known.size) for (const q of BEFORE) projects.push(...(await all(q, fetchFn, known)));
  if (!projects.length) throw new Error('CORDIS returned no EIC Accelerator projects');
  return merge(before, toCompanies(projects));
}

module.exports = { fetchEic, parseProject, toCompanies, merge, trim, nameOf, describe };
