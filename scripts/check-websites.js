#!/usr/bin/env node
// `npm run check:websites` — opens the home pages of the startups whose turn it
// is (see src/websites.js) and writes data/_state/websites.json. The daily build
// puts the answers on the companies.
//
// Before that it looks for the websites of technopark companies whose park gives
// none (src/find-sites.js, data/_state/park-sites.json).
//
// And it asks the websites of the most active investors whether they are where
// we think they are (src/investor-homes.js, data/_state/investor-sites.json).
//
// Once a month it reads the European patent applications of technopark companies
// (src/patents.js, data/_state/park-patents.json).
//
// Env: SITES_BATCH (default 1700), SITES_CONCURRENCY (40), SITES_BUDGET_MIN (40),
// PARKS_BATCH (1700, 0: don't look), BROWSER_BATCH (400, 0: don't).

const fs = require('fs');
const path = require('path');
const { checkWebsites, loadWebsites, saveWebsites, sitesOf } = require('../src/websites');
const { readSilent, readEmptyCareers } = require('../src/browser-read');
const { asSites, withFound } = require('../src/technoparks');
const { waiting, candidates, askAll } = require('../src/park-found');
const { loadRaisers } = require('../src/turkey');
const { findSites, ASKED, loadParkSites, saveParkSites } = require('../src/find-sites');
const { updatePatents } = require('../src/patents');
const { domainOf } = require('../src/data/unicorns');
const { checkInvestors, loadInvestorSites, saveInvestorSites } = require('../src/investor-homes');

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  const companies = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'all.json'), 'utf8'));
  const parks = path.join(rootDir, 'data', 'technoparks.json');
  if (fs.existsSync(parks)) {
    const data = JSON.parse(fs.readFileSync(parks, 'utf8'));
    const found = loadParkSites(rootDir);
    const sites = loadWebsites(rootDir), NOBODY = /^(ENOTFOUND|EAI_AGAIN|ENODATA|no public address|404|410|blank|closed)$/;
    const gone = (c) => { const s = sites[domainOf(c.website)]; return Boolean(s && (s.s === 'parked' || (s.s !== 'ok' && s.s !== 'moved' && NOBODY.test(s.why || '')))); };
    const batch = Number(process.env.PARKS_BATCH ?? 1700);
    const looked = batch ? await findSites(data, found, { batch, gone }) : { looked: 0, found: 0 };
    if (looked.looked) {
      saveParkSites(rootDir, found);
      const line = `Technopark companies without a website: ${looked.looked.toLocaleString()} looked up, ${looked.found.toLocaleString()} found, ${looked.left.toLocaleString()} left for next time.`;
      console.log(`✅ ${line}`);
      if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n\n`);
    }
    // The same for Turkish companies in open registers that may sit in a park nobody listed them for.
    const ask = batch ? await findSites({ parks: data.parks, companies: candidates(found) }, found, { batch, look: ASKED, budgetMs: 15 * 60 * 1000 }) : { looked: 0 };
    if (ask.looked) {
      saveParkSites(rootDir, found);
      console.log(`✅ Companies in open registers: ${ask.looked.toLocaleString()} looked up, ${ask.found.toLocaleString()} websites found.`);
    }
    companies.push(...asSites(withFound(data, found)), ...waiting(found, undefined, askAll(loadRaisers(rootDir))));
  }
  await updatePatents({ rootDir }).catch((err) => console.log(`::warning::European patents were not updated: ${err.message}`));
  const homes = loadInvestorSites(rootDir);
  const asked = await checkInvestors(homes);
  if (asked.checked && (asked.ok || asked.no)) {
    saveInvestorSites(rootDir, homes);
    const line = `Investors: ${asked.checked} websites read, ${asked.ok} name the city we have, ${asked.no} don't, ${asked.closed} didn't open; ${asked.known} confirmed in all.`;
    console.log(`✅ ${line}`);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n\n`);
  }
  const state = loadWebsites(rootDir);
  const stats = await checkWebsites(companies, state, {
    batch: Number(process.env.SITES_BATCH) || 1700,
    concurrency: Number(process.env.SITES_CONCURRENCY) || 40,
    budgetMs: (Number(process.env.SITES_BUDGET_MIN) || 40) * 60 * 1000,
  });
  // No network at all looks like "everything is down": then remember nothing.
  if (stats.checked >= 50 && !stats.ok) throw new Error(`none of ${stats.checked} sites opened; nothing saved.`);
  saveWebsites(rootDir, state);
  // Sites that are empty until their script runs, read as a visitor sees them.
  const more = Number(process.env.BROWSER_BATCH ?? 400);
  const read = more ? await readSilent(sitesOf(companies), state, { batch: more }) : { asked: 0 };
  if (read.asked) {
    saveWebsites(rootDir, state);
    const line = `Silent sites read in a browser: ${read.asked.toLocaleString()} asked, ${read.told.toLocaleString()} say what they do, ${read.left.toLocaleString()} left.`;
    console.log(`✅ ${line}`);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n\n`);
  }
  // Careers pages that only a visitor's browser can see (CAREERS_BATCH, 0: don't look).
  const pages = Number(process.env.CAREERS_BATCH ?? 700);
  const hiring = pages ? await readEmptyCareers(sitesOf(companies), state, { batch: pages }) : { asked: 0 };
  if (hiring.asked) {
    saveWebsites(rootDir, state);
    const line = `Careers pages read in a browser: ${hiring.asked.toLocaleString()} asked, ${hiring.hiring.toLocaleString()} name ${hiring.jobs.toLocaleString()} open jobs, ${hiring.left.toLocaleString()} left.`;
    console.log(`✅ ${line}`);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n\n`);
  }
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
