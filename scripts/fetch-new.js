#!/usr/bin/env node
// `npm run fetch:new` — are there new startups? Runs several times a day, before the
// live feed: the portfolios that answer in a single request (13,000 startups in a few
// seconds) are read and compared with what we have. With nothing new, nothing is
// written; otherwise the dataset is built with them. The daily build reads the rest.

process.env.YC_FOUNDER_BATCH = process.env.YC_FOUNDER_BATCH || '40'; // the new ones; the daily build looks at the others again
const fs = require('fs');
const path = require('path');
const { gatherAll, DEFAULT_SOURCES } = require('../src/sources');
const { writeDataset } = require('../src/dataset');
const { enrichYcFounders } = require('../src/sources/yc-founders');

const QUICK = ['yc', '500', 'eic', 'startx', 'era', 'seedcamp', 'platanus', 'villageglobal'];

const newIn = (statuses) => Object.entries(statuses).filter(([, s]) => s.status === 'live' && s.count > s.previous).map(([name, s]) => `${name} +${s.count - s.previous}`);

async function main() {
  const root = path.resolve(__dirname, '..');
  const { companies, statuses } = await gatherAll({ sources: DEFAULT_SOURCES, live: QUICK, retryAfterMs: -1, onLog: () => {} });
  const found = newIn(statuses);
  for (const name of QUICK) if (statuses[name].status !== 'live') console.log(`   ${name} was not read: ${statuses[name].reason}`);
  if (!found.length) { console.log('No new startups.'); return; }
  if (found.some((f) => f.startsWith('yc '))) await enrichYcFounders(companies, { rootDir: root }).catch((err) => console.log(`::warning::YC founder profiles: ${err.message}`));
  // One that did not answer now keeps the state the daily build gave it.
  for (const name of QUICK) if (statuses[name].status !== 'live') statuses[name].reason = 'not fetched in this run';
  const stats = writeDataset(companies, { rootDir: root, sourceStatus: statuses });
  console.log(`✅ New startups: ${found.join(', ')}. ${stats.startups.toLocaleString()} in all.`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'built=true\n');
}

if (require.main === module) main().catch((err) => { console.error('❌ Looking for new startups failed:', err.message); process.exit(1); });

module.exports = { QUICK, newIn };
