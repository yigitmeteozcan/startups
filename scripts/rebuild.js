#!/usr/bin/env node
// `npm run rebuild` — re-render every derived file (slices, CSV, stats, meta,
// README; the XLSX with `-- --xlsx`) from the committed data/all.json without touching the network.
// Use it after changing normalization / output code. Nothing is fetched and no
// company is added or removed.

const fs = require('fs');
const path = require('path');
const { gatherAll, DEFAULT_SOURCES } = require('../src/sources');
const { writeDataset, writeXlsx } = require('../src/dataset');
const { loadFunding, saveFunding } = require('../src/funding');

async function main() {
  const root = path.resolve(__dirname, '..');
  const { companies } = await gatherAll({ sources: DEFAULT_SOURCES, offline: true, onLog: () => {} });
  if (companies.length === 0) throw new Error('data/all.json is empty or missing.');

  // The rounds go through the same rules again (names of investors, countries).
  saveFunding(root, loadFunding(root));

  // sourceStatus omitted: each source's status / lastLiveFetch carries over
  // unchanged from the existing meta.json.
  const stats = writeDataset(companies, { rootDir: root });
  // 7 MB that git can't make smaller, a third of the repository's history: the
  // daily build writes it on Mondays, this one only when asked to.
  const xlsx = path.join(root, 'data', 'all.xlsx');
  if (process.argv.includes('--xlsx') || !fs.existsSync(xlsx)) await writeXlsx(companies, xlsx);
  console.log(`✅ Rebuilt data/ from committed data (${stats.total} companies, no network).`);
  for (const w of stats.warnings) console.log(`⚠️  ${w}`);
  for (const n of stats.notes || []) console.log(`ℹ️  ${n}`);
}

main().catch((err) => {
  console.error('❌ Rebuild failed:', err.message);
  process.exit(1);
});
