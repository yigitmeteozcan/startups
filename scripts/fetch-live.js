#!/usr/bin/env node
// `npm run fetch:live` — the quick update that runs several times a day between
// the daily full builds: new funding rounds, US grants, hackathons and funding calls,
// hackathon winners on GitHub, launches on Hacker News, who is on the move, and the lines in the live bar. The company files are only read.
// `npm run fetch:live -- --rounds` looks for new rounds only and takes a minute.

const path = require('path');
const { updateFunding, readJson } = require('../src/funding');
const { updateEvents } = require('../src/events');
const { updateProjects } = require('../src/projects');
const { updateLaunches } = require('../src/launches');
const { writeNear } = require('../src/near');
const { updateIndie } = require('../src/indie');
const { updateGrants } = require('../src/grants');
const { syncRaises } = require('../src/raises');
const { syncFilings } = require('../src/sec');
const { updateMilestones } = require('../src/milestones');
const { updateEuProjects } = require('../src/eu');
const { updateWikidata } = require('../src/wikidata');
const { updateMovers } = require('../src/movers');
const { writeLive } = require('../src/live');
const { writeFunds } = require('../src/funds');
const { writeDigest } = require('../src/digest');
const { writeFeed } = require('../src/feed');
const { writeTrends } = require('../src/trends');
const { writeLeads } = require('../src/leads');
const { updateBriefs } = require('../src/brief');
const { writeCalendars } = require('../src/calendar');
const { SOURCE_LABELS } = require('../src/dataset');

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  const companies = readJson(path.join(rootDir, 'data', 'all.json'), []);
  if (!companies.length) throw new Error('data/all.json is empty or missing.');
  const { rounds } = await updateFunding(companies, { rootDir });
  const quiet = (what) => (err) => console.log(`::warning::${what} were not updated: ${err.message}`);
  // One after the other: a filing is compared with the headlines.
  const more = () => syncRaises(rootDir, companies).catch(quiet('Rounds from headlines')).then(() => syncFilings(rootDir, companies)).catch(quiet('Rounds from SEC filings'));
  const onlyRounds = process.argv.includes('--rounds');
  if (onlyRounds) await more();
  const [events] = onlyRounds ? [readJson(path.join(rootDir, 'data', 'events.json'), [])] : await Promise.all([
    updateEvents({ rootDir }),
    updateProjects({ rootDir }).catch((err) => console.log(`::warning::Early projects were not updated: ${err.message}`)),
    updateLaunches({ rootDir, companies }).catch((err) => console.log(`::warning::Hacker News launches were not updated: ${err.message}`)),
    more(),
    updateGrants({ rootDir, companies }).catch((err) => console.log(`::warning::US grants were not updated: ${err.message}`)),
    updateMilestones({ rootDir, companies }).catch((err) => console.log(`::warning::FDA clearances and trials were not updated: ${err.message}`)),
    updateEuProjects({ rootDir, companies }).catch((err) => console.log(`::warning::EU projects were not updated: ${err.message}`)),
    updateWikidata({ rootDir, companies }).catch((err) => console.log(`::warning::Wikidata was not read: ${err.message}`)),
    updateIndie({ rootDir, companies }).catch((err) => console.log(`::warning::Independent AI startups were not updated: ${err.message}`)),
  ]);
  // After the projects: both use GitHub's search, which counts its questions.
  if (!onlyRounds) await updateMovers({ rootDir, companies }).catch((err) => console.log(`::warning::Movers were not updated: ${err.message}`));
  const live = writeLive(path.join(rootDir, 'data'), { companies, rounds, events, labels: SOURCE_LABELS });
  writeDigest(path.join(rootDir, 'data'), { companies, rounds, events });
  writeFeed(path.join(rootDir, 'data'), { companies, rounds, events, news: readJson(path.join(rootDir, 'data', 'news.json'), []) });
  writeTrends(path.join(rootDir, 'data'), { companies, rounds });
  writeLeads(path.join(rootDir, 'data'));
  writeCalendars(rootDir, events, Date.now()); // a new event comes with its file
  updateBriefs(rootDir, { companies, labels: SOURCE_LABELS });
  writeNear(rootDir, companies, rounds);
  const funds = writeFunds(path.join(rootDir, 'data'), rounds);
  console.log(`   Investors: ${funds.length} with three or more rounds.`);
  console.log(`✅ Live feed: ${live.items.length} lines.`);
}

main().catch((err) => {
  console.error('❌ Live update failed:', err.message);
  process.exit(1);
});
