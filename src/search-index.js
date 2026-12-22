// data/search.json: every startup's id, name, accelerator, country, year,
// sectors and a short description, small enough to load while someone types.
// The format is in docs/find.js, which also reads it.

const fs = require('fs');
const path = require('path');
const { build } = require('../docs/find');

// One startup per line keeps the daily diff to the startups that changed.
function writeSearchIndex(dir, companies) {
  const { startups, ...head } = build(companies);
  const top = JSON.stringify(head).slice(1, -1);
  fs.writeFileSync(path.join(dir, 'search.json'), `{${top},"startups":[\n${startups.map((r) => JSON.stringify(r)).join(',\n')}\n]}\n`);
  return startups.length;
}

module.exports = { writeSearchIndex };
