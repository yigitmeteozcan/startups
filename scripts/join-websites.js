#!/usr/bin/env node
// node scripts/join-websites.js <before> <after> <file>: puts what a website check
// changed (before -> after) on top of <file>, which somebody else changed meanwhile.
// Used by .github/publish.sh; one site per line, as src/websites.js writes them.

const fs = require('fs');

const [before, after, file] = process.argv.slice(2);
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const old = read(before);
const mine = read(after);
const now = read(file);
let joined = 0;
for (const [site, said] of Object.entries(mine)) {
  if (JSON.stringify(old[site]) === JSON.stringify(said)) continue;
  now[site] = said;
  joined += 1;
}
fs.writeFileSync(file, `{\n${Object.keys(now).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(now[k])}`).join(',\n')}\n}\n`);
console.log(`Joined ${joined} answers.`);
