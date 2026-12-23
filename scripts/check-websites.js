#!/usr/bin/env node
// `npm run check:websites` — opens the home pages of the startups whose turn it
// is (see src/websites.js) and writes data/_state/websites.json. The daily build
// puts the answers on the companies.
//
// Env: SITES_BATCH (default 1700), SITES_CONCURRENCY (40), SITES_BUDGET_MIN (40).

const fs = require('fs');
const path = require('path');
const { checkWebsites, loadWebsites, saveWebsites } = require('../src/websites');
const { asSites } = require('../src/technoparks');

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  const companies = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'all.json'), 'utf8'));
  const parks = path.join(rootDir, 'data', 'technoparks.json');
  if (fs.existsSync(parks)) companies.push(...asSites(JSON.parse(fs.readFileSync(parks, 'utf8'))));
  const state = loadWebsites(rootDir);
  const stats = await checkWebsites(companies, state, {
    batch: Number(process.env.SITES_BATCH) || 1700,
    concurrency: Number(process.env.SITES_CONCURRENCY) || 40,
    budgetMs: (Number(process.env.SITES_BUDGET_MIN) || 40) * 60 * 1000,
  });
  // No network at all looks like "everything is down": then remember nothing.
  if (stats.checked >= 50 && !stats.ok) throw new Error(`none of ${stats.checked} sites opened; nothing saved.`);
  saveWebsites(rootDir, state);
  const n = (k) => (stats[k] || 0).toLocaleString();
  const line = `Websites: ${n('checked')} checked, ${n('ok')} open, ${n('moved')} moved, ${n('parked')} for sale or parked, ${n('down')} failing, ${n('unknown')} no answer; ${n('known')} known, ${n('left')} left for next time.`;
  console.log(`✅ ${line}`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
}

main()
  .then(() => process.exit(0)) // a slow site must not keep the job alive
  .catch((err) => {
    console.error('❌ Website check failed:', err.message);
    process.exit(1);
  });
