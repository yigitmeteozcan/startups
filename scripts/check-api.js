#!/usr/bin/env node
// Smoke-test the public API exactly as an outside project would use it:
// fetch the endpoint catalog, then a sample of endpoints from their published
// URLs (jsDelivr CDN or raw GitHub), and check each returns valid JSON with
// the expected number of companies and CORS headers. Used by the daily
// workflow after the CDN cache is refreshed; prints GitHub warnings on failure
// but never fails the build (the data itself is already committed).
//
//   node scripts/check-api.js            # checks the live endpoints
//   META_URL=... node scripts/check-api.js

const { fetchWithTimeout } = require('../src/http');

const META_URL =
  process.env.META_URL || 'https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/meta.json';

async function check(label, url, expectCount) {
  const started = Date.now();
  try {
    const res = await fetchWithTimeout(url, { headers: { Origin: 'https://example.com' } }, 60000);
    const cors = res.headers.get('access-control-allow-origin');
    if (!res.ok) return { label, url, ok: false, detail: `HTTP ${res.status}` };
    const body = await res.json();
    const n = Array.isArray(body) ? body.length : null;
    const problems = [];
    if (expectCount != null && n !== expectCount) problems.push(`expected ${expectCount} records, got ${n}`);
    if (cors !== '*') problems.push(`CORS header is ${cors || 'missing'}`);
    return {
      label,
      url,
      ok: problems.length === 0,
      detail: problems.join('; ') || `${n == null ? 'ok' : `${n} records`} in ${Date.now() - started} ms`,
    };
  } catch (err) {
    return { label, url, ok: false, detail: String(err.message).split('\n')[0] };
  }
}

async function main() {
  const meta = await (await fetchWithTimeout(META_URL, {}, 60000)).json();
  const pick = (coll) => (meta.collections[coll] || [])[0];
  const targets = [
    ['meta.json', META_URL],
    ['stats.json', meta.endpoints.stats.api],
    ['all.json', meta.endpoints.all.api, meta.endpoints.all.count],
    ['unicorns.json', meta.endpoints.unicorns.api, meta.endpoints.unicorns.count],
    ...(meta.endpoints.hiring ? [['hiring.json', meta.endpoints.hiring.api, meta.endpoints.hiring.count]] : []),
    ...(meta.endpoints.funding ? [['funding.json', meta.endpoints.funding.api]] : []),
    ...(meta.endpoints.events ? [['events.json', meta.endpoints.events.api]] : []),
    ...(meta.endpoints.projects ? [['projects.json', meta.endpoints.projects.api]] : []),
    ...(meta.endpoints.launches ? [['launches.json', meta.endpoints.launches.api]] : []),
    ...(meta.endpoints.grants ? [['grants.json', meta.endpoints.grants.api]] : []),
    ...(meta.endpoints.turkeyRounds ? [['turkey-rounds.json', meta.endpoints.turkeyRounds.api]] : []),
    ...(meta.endpoints.turkeyExits ? [['turkey-exits.json', meta.endpoints.turkeyExits.api]] : []),
    ...(meta.endpoints.raises ? [['raises.json', meta.endpoints.raises.api]] : []),
    ...(meta.endpoints.filings ? [['filings.json', meta.endpoints.filings.api]] : []),
    ...(meta.endpoints.indie ? [['indie.json', meta.endpoints.indie.api]] : []),
    ...(meta.endpoints.turkeyJobs ? [['turkey-jobs.json', meta.endpoints.turkeyJobs.api]] : []),
    ...(meta.endpoints.technoparks ? [['technoparks.json', meta.endpoints.technoparks.api]] : []),
    ...(meta.endpoints.movers ? [['movers.json', meta.endpoints.movers.api]] : []),
    ...(meta.endpoints.euProjects ? [['eu-projects.json', meta.endpoints.euProjects.api]] : []),
    ...(meta.endpoints.milestones ? [['milestones.json', meta.endpoints.milestones.api]] : []),
    ...(meta.endpoints.game ? [['game.json', meta.endpoints.game.api]] : []),
    ...(meta.endpoints.funds ? [['funds.json', meta.endpoints.funds.api]] : []),
    ...(meta.endpoints.raise ? [['raise.json', meta.endpoints.raise.api]] : []),
    ...(meta.endpoints.alumni ? [['alumni.json', meta.endpoints.alumni.api]] : []),
    ...(meta.endpoints.weekly ? [['weekly.json', meta.endpoints.weekly.api]] : []),
    ...(meta.endpoints.trends ? [['trends.json', meta.endpoints.trends.api]] : []),
    ...(meta.endpoints.benchmarks ? [['benchmarks.json', meta.endpoints.benchmarks.api]] : []),
    ...(meta.endpoints.search ? [['search.json', meta.endpoints.search.api]] : []),
    ...(meta.endpoints.live ? [['live.json', meta.endpoints.live.api]] : []),
    ...(meta.endpoints.founders ? [['founders.json', meta.endpoints.founders.api, meta.endpoints.founders.count]] : []),
    ...['by-source', 'by-country', 'by-industry', 'by-year']
      .map((c) => pick(c) && [`${c}/${pick(c).slug}.json`, pick(c).api, pick(c).count])
      .filter(Boolean),
  ];
  if (meta.endpoints.geo) targets.push(['geo.json', meta.endpoints.geo.api]);

  const results = [];
  for (const [label, url, count] of targets) results.push(await check(label, url, count));
  for (const r of results) {
    console.log(`${r.ok ? '✅' : '⚠️ '} ${r.label.padEnd(34)} ${r.detail}`);
    if (!r.ok) console.log(`::warning::API check failed for ${r.label} (${r.url}): ${r.detail}`);
  }
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} public endpoints OK`);
}

main().catch((err) => {
  console.log(`::warning::API check could not run: ${err.message}`);
});
