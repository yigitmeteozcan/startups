// docs/calendar/*.ics: one file for every event that is still to come, and
// all.ics with all of them, a calendar people can subscribe to. Phones and Macs
// open such a file in their own calendar, which only works from a real address.

const fs = require('fs');
const path = require('path');
const C = require('../docs/calendar.js');

const last = (e) => e.end || e.deadline || e.start || '';

function writeCalendars(rootDir, events, generatedAt) {
  const docs = path.join(rootDir, 'docs');
  if (!fs.existsSync(docs)) return null; // a dataset written elsewhere, as in the tests
  const stamp = new Date(generatedAt);
  const today = stamp.toISOString().slice(0, 10);
  const coming = events.filter((e) => e && e.id && e.name && (e.deadline || e.start) && last(e) >= today)
    .sort((a, b) => ((a.deadline || a.start) < (b.deadline || b.start) ? -1 : 1));
  const dir = path.join(docs, 'calendar');
  fs.mkdirSync(dir, { recursive: true });
  const write = (file, text) => {
    const to = path.join(docs, file);
    // The time stamp alone is no reason for a new version of the file.
    const same = (s) => s.replace(/^DTSTAMP:.*$/gm, '');
    if (fs.existsSync(to) && same(fs.readFileSync(to, 'utf8')) === same(text)) return;
    fs.writeFileSync(to, text);
  };
  for (const e of coming) write(C.file(e), C.ics([e], { stamp }));
  write(C.ALL, C.ics(coming, { name: 'Startup demo days, events and deadlines', stamp }));
  return coming.length;
}

module.exports = { writeCalendars };
