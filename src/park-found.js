// Companies that sit in a technopark but are missing from its list, each with the page
// that says so: src/data/technopark-found.json, and Turkish startups of this dataset
// whose own website gives an address in a park (src/park-address.js).

const { firms: FOUND } = require('./data/technopark-found.json');
const { domainOf } = require('./data/unicorns');

const siteState = (websites, url) => { const s = websites[domainOf(url)]; return s && s.s === 'ok' && s.pk ? s : null; };

// One line per company and park: { park, legal, site, proof: { park, by, seen, url } }.
function foundFirms(websites = {}, startups = [], firms = FOUND) {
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
  return out;
}

// For the website check: the ones that wait for a word from their own website.
const waiting = (firms = FOUND) => firms.filter((f) => !f.seen && f.site).map((f, i) => ({ id: `found-${i}`, name: f.name.split(' ').slice(0, 2).join(' '), website: f.site, description: '', country: 'Turkey', atPark: true, newToParks: true, social: {} }));

module.exports = { foundFirms, waiting };
