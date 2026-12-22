// When is a startup new? `firstSeen` only says when it first showed up on its
// accelerator's portfolio page, and accelerators add old companies late all the
// time (a 2013 startup listed in December 2026). So `newSince` is set only when
// the startup also joined recently. When the source doesn't say when it joined,
// it is never called new: a missing "new" costs nothing, a wrong one costs trust.

const DAY = 86400000;
const BATCH_START = { winter: 0, spring: 3, summer: 6, fall: 9 };

// The longest a real newcomer takes to show up on the page.
const BATCH_DAYS = 183; // a dated batch ("YC Summer 2026"): half a year
const YEAR_DAYS = 90; // only a year: this one, or last year's until the end of March

function batchStart(program) {
  const m = /\b(winter|spring|summer|fall)\s+(20\d\d)\b/i.exec(program || '');
  return m ? Date.UTC(Number(m[2]), BATCH_START[m[1].toLowerCase()], 1) : null;
}

const OVER = new Set(['acquired', 'public', 'inactive']);

function isNewcomer(c) {
  const seen = Date.parse(`${c.firstSeen || ''}T00:00:00Z`);
  if (Number.isNaN(seen) || c.listed === false || c.isExit || OVER.has(c.status)) return false;
  const start = batchStart(c.program);
  if (start != null) return start >= seen - BATCH_DAYS * DAY;
  const year = Number(c.year);
  return year > 0 && year >= new Date(seen - YEAR_DAYS * DAY).getUTCFullYear();
}

// Changes `companies` in place.
function markNew(companies) {
  for (const c of companies) {
    if (isNewcomer(c)) c.newSince = c.firstSeen;
    else delete c.newSince;
  }
  return companies;
}

module.exports = { markNew, isNewcomer };
