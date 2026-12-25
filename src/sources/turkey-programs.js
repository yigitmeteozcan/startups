// Turkish accelerators and 212 VC. Workup, KWORKS, Lonca, PİLOT, QNBEYOND and the
// smaller ones have no open list a program can read. Their cohorts were announced
// in the news; the names, websites and programs are kept by hand in
// src/data/turkey-programs.json, each with the page it comes from. What a startup
// does is written in our own words, never copied from the article.

const { record } = require('./worldwide');
const { startups } = require('../data/turkey-programs.json');

// One record per startup and source: the first program it was in gives the year,
// all of them are named in extra.programs.
function fromList(source, list = startups) {
  const out = [];
  for (const s of list) {
    const of = s.in.filter(([id]) => id === source).sort((a, b) => a[2] - b[2]);
    if (!of.length) continue;
    const [, program, year, url] = of[0];
    const rec = record(source, {
      name: s.name, website: s.site, description: s.text, tags: s.tags, program, year, sourceUrl: url,
      country: s.country === undefined ? 'Turkey' : s.country, isExit: s.exit === true,
    });
    if (of.length > 1) rec.extra.programs = of.map(([, p, y]) => ({ program: p, year: y }));
    out.push(rec);
  }
  return out;
}

const TURKEY_PROGRAMS = Object.fromEntries(['workup', 'kworks', 'lonca', 'pilot', 'qnbeyond', 'turkeyprograms', 'vc212'].map((id) => [id, async () => fromList(id)]));

module.exports = { TURKEY_PROGRAMS, fromList };
