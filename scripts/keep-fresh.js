#!/usr/bin/env node
// Looks which data job is late and starts it (.github/workflows/keep-fresh.yml).
//
// GitHub starts timed jobs hours late and leaves many of the frequent ones out. A job that
// is asked for by another job starts at once, so every hour and after every data job
// this looks at the clock and starts what is overdue: one at a time, because they share a line.

const HOUR = 3600e3;
// In this order. `every`: how old the last good run may be; `retry`: how long after a failed one.
const JOBS = [
  { file: 'update-data.yml', name: 'Update dataset', every: 20 * HOUR, retry: 2 * HOUR, inputs: { xlsx: 'weekly' } },
  { file: 'check-websites.yml', name: 'Check websites', every: 20 * HOUR, retry: 4 * HOUR },
  { file: 'update-live.yml', name: 'Update live feed', every: 2.5 * HOUR, retry: HOUR, inputs: { what: 'all' }, not: /: rounds$/ },
  { file: 'update-live.yml', name: 'Update live feed, rounds only', every: 40 * 60e3, retry: HOUR, inputs: { what: 'rounds' } },
];

const age = (run, now) => now - Date.parse(run.run_started_at || run.created_at);

// `runs`: per file its latest runs, newest first. Returns the job to start, or null.
// A short run of the live feed, which says so in its title, does not count as a whole one.
function overdue(runs, now = Date.now()) {
  const all = JOBS.flatMap((j) => runs[j.file] || []);
  if (all.some((r) => r.status !== 'completed' && age(r, now) < 6 * HOUR)) return null; // the line is not free
  for (const job of JOBS) {
    const mine = (runs[job.file] || []).filter((r) => r.status === 'completed' && !(job.not && job.not.test(r.display_title || '')));
    const good = mine.find((r) => r.conclusion === 'success');
    if (good && age(good, now) < job.every) continue;
    if (mine[0] && mine[0].conclusion !== 'success' && age(mine[0], now) < job.retry) continue;
    return job;
  }
  return null;
}

async function main({ repo = process.env.REPO, branch = process.env.BRANCH, token = process.env.GITHUB_TOKEN, me = process.env.ME, result = process.env.RESULT, fetchFn = fetch, now = Date.now(), log = console.log } = {}) {
  const api = async (path, body) => {
    const res = await fetchFn(`https://api.github.com/repos/${repo}/actions/workflows/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'user-agent': 'open-dataset-sync/1.0' },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
    return body ? null : res.json();
  };
  const runs = {};
  for (const j of JOBS) runs[j.file] = (await api(`${j.file}/runs?branch=${encodeURIComponent(branch)}&per_page=30`)).workflow_runs
    // Asked by a data job at its own end: that one is as good as finished.
    .map((r) => (String(r.id) === String(me) ? { ...r, status: 'completed', conclusion: result } : r));
  for (const j of JOBS) {
    const good = runs[j.file].find((r) => r.conclusion === 'success' && !(j.not && j.not.test(r.display_title || '')));
    log(`${j.name}: last good run ${good ? `${(age(good, now) / HOUR).toFixed(1)} hours ago` : 'not known'}`);
  }
  const job = overdue(runs, now);
  if (!job) { log('Nothing is late, or another data job is under way.'); return null; }
  await api(`${job.file}/dispatches`, { ref: branch, ...(job.inputs ? { inputs: job.inputs } : {}) });
  log(`Started: ${job.name}`);
  return job;
}

if (require.main === module) main().catch((err) => { console.error(`::error::${err.message}`); process.exit(1); });
module.exports = { overdue, main, JOBS };
