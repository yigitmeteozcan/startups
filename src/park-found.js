// Companies that sit in a technopark but are missing from its list, each with the page
// that says so: src/data/technopark-found.json, and Turkish startups of this dataset
// whose own website gives an address in a park (src/park-address.js). The same question goes
// to Turkish companies named in open registers (src/data/park-candidates.json).

const { firms: FOUND } = require('./data/technopark-found.json');
const { firms: ASK } = require('./data/park-candidates.json');
const { domainOf } = require('./data/unicorns');
const { slugify } = require('./finalize');

const siteState = (websites, url) => { const s = websites[domainOf(url)]; return s && s.s === 'ok' && s.pk ? s : null; };

// Turkish companies that raised money (data/_state/turkish-raisers.json) are asked too.
function askAll(raisers = {}, ask = ASK) {
  const known = new Set(ask.map((x) => domainOf(x[1])).filter(Boolean));
  return [...ask, ...Object.values(raisers).filter((r) => r.name && r.site && !known.has(domainOf(r.site))).map((r) => [r.name, r.site])];
}

// A register gives the name, seldom the website: src/find-sites.js looks for that, and
// keeps the answer under this id in data/_state/park-sites.json.
const askId = (name) => `ask-${slugify(name)}`;
const candidates = (sites = {}, ask = ASK) => ask.map(([name, site, at]) => ({ id: askId(name), name, legalName: name, parks: [], website: site || (sites[askId(name)] || {}).url || '', ...(at ? { at } : {}) }));

// One line per company and park: { park, legal, site, proof: { park, by, seen, url } }.
function foundFirms(websites = {}, startups = [], firms = FOUND, sites = {}, ask = ASK) {
  const out = [];
  for (const f of firms) {
    if (f.seen) { out.push({ park: f.park, legal: f.name, site: f.site || '', proof: { park: f.park, by: f.by, seen: f.seen, url: f.url || '' } }); continue; }
    // No date: only once its own website names the park, and then that is the proof.
    const s = siteState(websites, f.site);
    if (s) for (const park of s.pk.split(' ')) out.push({ park, legal: f.name, site: f.site, proof: { park, by: 'site', seen: s.n || s.at, url: f.site } });
  }
  for (const c of startups) {
    if (c.country !== 'Turkey' || !c.website || c.status === 'Inactive') continue;
    const s = siteState(websites, c.website);
    if (s) for (const park of s.pk.split(' ')) out.push({ park, legal: c.name, site: c.website, proof: { park, by: 'site', seen: s.n || s.at, url: c.website } });
  }
  for (const c of candidates(sites, ask)) {
    const s = c.website && siteState(websites, c.website);
    if (s) for (const park of s.pk.split(' ')) out.push({ park, legal: c.legalName, site: c.website, proof: { park, by: 'site', seen: s.n || s.at, url: c.website } });
  }
  return out;
}

// For the website check: the ones that wait for a word from their own website.
const waiting = (sites = {}, firms = FOUND, ask = ASK) => [...firms.filter((f) => !f.seen && f.site), ...candidates(sites, ask).filter((c) => c.website).map((c) => ({ name: c.name, site: c.website, at: c.at }))].map((f, i) => ({ id: `found-${i}`, name: f.name.split(' ').slice(0, 2).join(' '), website: f.site, description: '', country: 'Turkey', atPark: true, newToParks: true, ...(f.at ? { addressAt: f.at } : {}), social: {} }));

module.exports = { foundFirms, waiting, candidates, askAll };
