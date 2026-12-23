'use strict';
// Research parks outside Turkey, for src/technoparks.js: how each one publishes its
// list. Only parks whose robots.txt and terms allow it (Research Triangle Park and
// University Research Park Madison don't). Companies only: hotels, schools, shops
// and public offices in a park are left out. Facts, no texts, no people.

const { decodeHtml } = require('./html');

const clean = (s) => decodeHtml(String(s ?? '').replace(/<[^>]*>/g, ' ')).replace(/[\s\u200b-\u200f]+/g, ' ').trim();
const all = (re, html) => [...String(html).matchAll(re)];

// The park's word for a field → ours. The first one it names counts.
const FIELD = {
  AgTech: 'Food & Agriculture', 'BioTech and Healthcare': 'Health & Biotech', Sustainability: 'Energy & Climate', FinTech: 'Fintech & Insurance', 'Electronics and Hardware': 'Telecom & Hardware',
  'Materials Technology': 'Materials & Chemistry', 'Business Solutions': 'Consulting & Agencies', 'Software, AI and Analytics': 'Software',
  'Aerospace/Defense': 'Defence', 'Biotech/Health': 'Health & Biotech', Finance: 'Fintech & Insurance', Manufacturing: 'Machines & Engineering', // "Technology/R&D" says nothing: a freight broker has it too
};
const NOT_A_COMPANY = /^(hospitality\/living|education|real estate\/property management|employment\/staffing|non-profit)$/i;
// In the incubator building too, but no startup.
const BIG = /^(viasat|accenture|illinois ventures|university wafer)/i;
// The park links to the page of somebody else.
const NOT_THEIRS = /greentownlabs\.com|ischool\.illinois\.edu|instagram|facebook|burlgranola\.com|isolab\.de/i;
const theirs = (site, title = '') => (NOT_THEIRS.test(site || '') || (/capstone/i.test(site || '') && !/capstone/i.test(title)) ? '' : site);
// Misspelt in the park's list.
const SPELT = { FortemTechnologies: 'Fortem Technologies', Sonanalysts: 'Sonalysts' };
const PUBLIC_OFFICE = /internal revenue|department of|weather (service|forecast)|council of governments|\bauthority\b|university|college|credit union|law firm|therapy|counseling|clinic\b|society\b|foundation\b|\bcent(re|er) for\b|sport & spine|edward jones/i;

const parse = {
  // One table: name, what kind of tenant, fields, building, website.
  illinois: (html) => all(/<tr data-id="\d+">([\s\S]*?)<\/tr>/g, html).map((m) => {
    const [legal, type, field, , site] = all(/<td[^>]*>([\s\S]*?)<\/td>/g, m[1]).map((x) => clean(x[1]));
    if (!legal || !type || (/University Affiliates/.test(type) && !/Incubator/.test(type)) || PUBLIC_OFFICE.test(legal)) return null;
    return { legal, site: theirs(site, legal), sector: Object.keys(FIELD).filter((k) => field.includes(k)).sort((a, b) => field.indexOf(a) - field.indexOf(b)).map((k) => FIELD[k])[0] || '', incubator: /Incubator/.test(type) && !BIG.test(legal), startup: /Startup/.test(type), corporate: /Corporate/.test(type) };
  }).filter(Boolean),
  // The names and fields come from the open interface of the site, the website from the company's page there.
  cummings: (json, fields) => JSON.parse(json).map((t) => {
    const of = (t.tenant_category || []).map((id) => fields.get(id) || '');
    const legal = clean(t.title && t.title.rendered);
    if (!legal || of.some((x) => NOT_A_COMPANY.test(x)) || PUBLIC_OFFICE.test(legal)) return null;
    const field = of.includes('Cybersecurity/IT') ? (/cyber|secur|protex|\bcode\b/i.test(legal) ? 'Cyber Security' : 'Software') : of.includes('Aerospace/Defense') && /aero|aviation|flying|space|orbit|origin/i.test(legal) ? 'Aerospace' : of.includes('Environmental') && /environ/i.test(legal) ? 'Energy & Climate' : of.map((x) => FIELD[x]).find(Boolean) || '';
    return { legal: SPELT[legal] || legal.replace(/: no limits$/i, ''), page: t.link, sector: field, incubator: of.some((x) => /^I²C/.test(x)) && !BIG.test(legal) };
  }).filter(Boolean),
  cummingsPage: (html) => ({ site: theirs((String(html).match(/href="([^"]+)"[^>]*>\s*Visit Website/) || [])[1], (String(html).match(/<title>([^<]*)/) || [])[1] || 'Capstone') }),
  // Global Ventures, the incubator of the park.
  fau: (html) => all(/<a\s+class="fl-module fl-module-box[^"]*"[^>]*href="([^"]+)"(?:(?!<\/a>)[\s\S])*?uabb-infobox-title">([\s\S]*?)<\/h3>/g, html).map((m) => ({ site: theirs(m[1], clean(m[2])), legal: clean(m[2]).replace(/^\p{Lu}{5,}$/u, (w) => w[0] + w.slice(1).toLowerCase()), sector: '', incubator: !BIG.test(clean(m[2])) })),
};

// "OASYS, Inc." → "OASYS"; "Cahaba Federal Solutions (CFS)" → without the short form.
const shortEnglish = (legal) => {
  let s = clean(legal).replace(/\s*\([^)]*\)\s*$/, '');
  for (let was = ''; was !== s;) { was = s; s = s.replace(/,?\s+(inc|llc|l\.l\.c|ltd|corp|p\.c|co)\.?$/i, '').trim(); }
  return s || clean(legal);
};

const CRP = 'https://cummingsresearchpark.com';
const PARKS_ABROAD = [
  { id: 'us-illinois', name: 'University of Illinois Research Park', city: 'Champaign', region: 'Illinois', country: 'United States', url: 'https://researchpark.illinois.edu/tenant-directory/', read: async (get) => parse.illinois(await get('https://researchpark.illinois.edu/tenant-directory/')) },
  { id: 'us-cummings', name: 'Cummings Research Park', city: 'Huntsville', region: 'Alabama', country: 'United States', url: `${CRP}/directory/`, page: (c) => c.page, detail: parse.cummingsPage, read: async (get) => {
    const fields = new Map(JSON.parse(await get(`${CRP}/wp-json/wp/v2/tenant_category?per_page=100`)).map((x) => [x.id, clean(x.name)]));
    const out = [];
    for (let n = 1; n < 9; n++) {
      const text = await get(`${CRP}/wp-json/wp/v2/tenant?per_page=100&page=${n}`);
      out.push(...parse.cummings(text, fields));
      if (JSON.parse(text).length < 100) break;
    }
    return out;
  } },
  { id: 'us-fau', name: 'Research Park at Florida Atlantic', city: 'Boca Raton', region: 'Florida', country: 'United States', url: 'https://researchparkfau.com/global-ventures/global-ventures-companies/', read: async (get) => parse.fau(await get('https://researchparkfau.com/global-ventures/global-ventures-companies/')) },
];
const LAND = new Map(PARKS_ABROAD.map((p) => [p.id, p.country]));
// The country a company's park is in, when it is not the Turkish list.
const abroad = (c) => (c.parks || []).map((p) => LAND.get(p)).find(Boolean) || '';

module.exports = { PARKS_ABROAD, abroad, shortEnglish, parse };
