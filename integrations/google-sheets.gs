// Startup pipeline for Google Sheets.
//
// 1. Open a Google Sheet → Extensions → Apps Script, paste this file, save.
// 2. Set your filters in CONFIG below.
// 3. Reload the sheet: a "Startups" menu appears. "Sync now" fills the sheet;
//    "Sync every day" keeps adding new matches each morning.
//
// Only startups that are not in the sheet yet are added (matched on the
// "Startup ID" column), always below your existing rows. Your edits, notes,
// extra columns and column order are never touched. Everything runs inside
// your own Google account; nothing is sent anywhere.
// More: https://github.com/yigitmeteozcan/startups/tree/main/integrations

var CONFIG = {
  sheetName: 'Startups',
  // Leave a filter as '' (or false) to ignore it. Commas mean "or".
  country: 'Turkey',      // e.g. 'Turkey, Germany'
  source: '',             // e.g. 'yc, techstars' (yc, techstars, antler, 500, ef, alchemist,
                          //   plugandplay, sosv, speedrun, itucekirdek, sparklabs, founderinstitute, cdl,
                          //   startx, parallel18, era, seedcamp, startmate, startupwiseguys, jstartup,
                          //   iterative, surge, astanahub, platanus, baobab, startupchile, villageglobal, foundersfactory,
                          //   aef, zhenfund, miracleplus, eic,
                          //   workup, kworks, lonca, pilot, qnbeyond, turkeyprograms, turkeyraised, vc212)
  industry: '',           // e.g. 'Fintech'
  status: '',             // e.g. 'active' (active, acquired, public, inactive)
  search: '',             // words in the name, description, founders, ...
  yearFrom: '',           // e.g. 2024
  yearTo: '',
  onlyHiring: false,      // YC companies hiring right now
  onlyNew: false,         // joined a portfolio in the last 30 days
  maxNewRows: 2000        // safety limit per sync
};

var DATA = 'https://raw.githubusercontent.com/yigitmeteozcan/startups/main/data/';

var SOURCE_LABELS = {
  techstars: 'Techstars', yc: 'Y Combinator', antler: 'Antler', 500: '500 Global', ef: 'Entrepreneur First',
  alchemist: 'Alchemist', plugandplay: 'Plug and Play', sosv: 'SOSV (HAX, IndieBio)', speedrun: 'a16z speedrun',
  itucekirdek: 'İTÜ Çekirdek', sparklabs: 'SparkLabs', founderinstitute: 'Founder Institute',
  cdl: 'Creative Destruction Lab', startx: 'StartX', parallel18: 'parallel18', era: 'ERA',
  seedcamp: 'Seedcamp', startmate: 'Startmate', startupwiseguys: 'Startup Wise Guys', jstartup: 'J-Startup',
  iterative: 'Iterative', surge: 'Surge (Peak XV)', astanahub: 'Astana Hub', platanus: 'Platanus',
  baobab: 'Baobab Network',
  startupchile: 'Start-Up Chile', villageglobal: 'Village Global', foundersfactory: 'Founders Factory',
  catalonia: 'Barcelona & Catalonia Startup Hub',
  sbir: 'US SBIR awards',
  kima: 'Kima Ventures',
  a16z: 'Andreessen Horowitz',
  indexventures: 'Index Ventures',
  northzone: 'Northzone',
  svangel: 'SV Angel',
  pointnine: 'Point Nine',
  khosla: 'Khosla Ventures',
  imec: 'imec.istart',
  workup: 'Workup (İş Bankası)', kworks: 'KWORKS', lonca: 'Lonca (Kuveyt Türk)', pilot: 'PİLOT (Türk Telekom)', qnbeyond: 'QNBEYOND', turkeyprograms: 'More Turkish programs', turkeyraised: 'Turkish startups with a round or exit', vc212: '212 and Simya VC',
  aef: 'Alibaba Entrepreneurs Fund (HK)', zhenfund: 'ZhenFund', miracleplus: 'MiraclePlus', eic: 'EIC Accelerator (EU)'
};
var STATUS_LABELS = { active: 'Active', inactive: 'Inactive', acquired: 'Acquired', public: 'Public' };

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Startups')
    .addItem('Sync now', 'syncStartups')
    .addItem('Sync every day', 'startDailySync')
    .addItem('Stop daily sync', 'stopDailySync')
    .addToUi();
}

function startDailySync() {
  stopDailySync();
  ScriptApp.newTrigger('syncStartups').timeBased().everyDays(1).atHour(8).create();
  syncStartups();
}

function stopDailySync() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'syncStartups') ScriptApp.deleteTrigger(t);
  });
}

function syncStartups() {
  // A startup that went through two accelerators has two records: one row is enough.
  var twins = {};
  var rows = fetchStartups_().filter(matches_).filter(function (c) {
    if (twins[c.id]) return false;
    (c.sameAs || []).forEach(function (id) { twins[id] = true; });
    return true;
  }).map(toRow_);
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(CONFIG.sheetName) || book.insertSheet(CONFIG.sheetName);

  // Find each column by its header, so columns can be moved or added freely.
  var width = sheet.getLastColumn();
  var headers = width ? sheet.getRange(1, 1, 1, width).getValues()[0].map(String) : [];
  var missing = COLUMNS.filter(function (c) { return headers.indexOf(c[0]) < 0; }).map(function (c) { return c[0]; });
  if (missing.length) {
    var moreColumns = headers.length + missing.length - sheet.getMaxColumns();
    if (moreColumns > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), moreColumns);
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    headers = headers.concat(missing);
    sheet.setFrozenRows(1);
  }

  var idColumn = headers.indexOf('Startup ID') + 1;
  var last = Math.max(sheet.getLastRow(), 1);
  var known = {};
  if (last > 1) {
    sheet.getRange(2, idColumn, last - 1, 1).getValues().forEach(function (r) { known[String(r[0])] = true; });
  }
  var fresh = rows.filter(function (r) { return r['Startup ID'] && !known[r['Startup ID']]; });
  var over = fresh.length - CONFIG.maxNewRows;
  if (over > 0) fresh = fresh.slice(0, CONFIG.maxNewRows);
  if (fresh.length) {
    var values = fresh.map(function (r) {
      return headers.map(function (h) { return r[h] === undefined ? '' : safe_(r[h]); });
    });
    var moreRows = last + values.length - sheet.getMaxRows();
    if (moreRows > 0) sheet.insertRowsAfter(sheet.getMaxRows(), moreRows);
    sheet.getRange(last + 1, 1, values.length, headers.length).setValues(values);
  }
  book.toast(
    fresh.length + ' new startups added' + (over > 0 ? ' (' + over + ' more waiting: sync again or narrow the filters)' : '') + '.',
    'Startups'
  );
  return fresh.length;
}

// Download the smallest file that covers the filters.
function fetchStartups_() {
  var one = function (v) { var l = list_(v); return l.length === 1 ? l[0] : ''; };
  var file = 'all.json';
  if (CONFIG.onlyNew) file = 'new.json';
  else if (CONFIG.onlyHiring) file = 'hiring.json';
  else if (one(CONFIG.source)) file = 'by-source/' + slug_(one(CONFIG.source)) + '.json';
  else if (one(CONFIG.country)) file = 'by-country/' + slug_(one(CONFIG.country)) + '.json';
  var res = UrlFetchApp.fetch(DATA + file, { muteHttpExceptions: true });
  if (res.getResponseCode() === 404) throw new Error('No data for "' + file + '". Check the spelling of your filters.');
  if (res.getResponseCode() !== 200) throw new Error('Could not download the startups (HTTP ' + res.getResponseCode() + ').');
  return JSON.parse(res.getContentText());
}

// "Engineering, Product and Design" is one industry, not two: a value that is an
// industry as a whole is not split at its comma.
var industries_ = null;
function wantedIndustries_(all) {
  if (industries_) return industries_;
  var whole = String(CONFIG.industry || '').trim().toLowerCase();
  var one = whole.indexOf(',') >= 0 && (all || []).some(function (c) { return (c.tags || []).some(function (t) { return t.toLowerCase() === whole; }); });
  industries_ = one ? [whole] : list_(CONFIG.industry);
  return industries_;
}

function matches_(c, i, all) {
  var oneOf = function (filter, value) {
    var wanted = list_(filter);
    return !wanted.length || wanted.indexOf(String(value || '').toLowerCase()) >= 0;
  };
  if (!oneOf(CONFIG.country, c.country) || !oneOf(CONFIG.source, c.source) || !oneOf(CONFIG.status, c.status)) return false;
  var industries = wantedIndustries_(all);
  if (industries.length) {
    var tags = (c.tags || []).map(function (t) { return t.toLowerCase(); });
    if (!industries.some(function (t) { return tags.indexOf(t) >= 0; })) return false;
  }
  var year = parseInt(c.year, 10);
  if (CONFIG.yearFrom && !(year >= Number(CONFIG.yearFrom))) return false;
  if (CONFIG.yearTo && !(year <= Number(CONFIG.yearTo))) return false;
  if (CONFIG.onlyHiring && !c.isHiring) return false;
  if (CONFIG.search) {
    var hay = [c.name, c.description, (c.tags || []).join(' '), c.location, c.country, c.region, c.program, c.source,
      (c.formerNames || []).join(' '), (c.founders || []).map(function (f) { return f.name; }).join(' ')].join('\n').toLowerCase();
    if (!String(CONFIG.search).toLowerCase().split(/\s+/).every(function (t) { return hay.indexOf(t) >= 0; })) return false;
  }
  return true;
}

function list_(v) {
  return String(v || '').split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(String);
}
function slug_(v) {
  return String(v).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
// The data is scraped from third-party sites: never let a cell run as a formula.
function safe_(v) {
  var s = String(v);
  return typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && !/^-+$/.test(s.trim()) ? "'" + s : v;
}
function url_(v) {
  var s = String(v || '').trim();
  return /^https?:\/\/[^\s]+$/i.test(s) ? s : '';
}
function text_(v) {
  return String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim();
}
function option_(v) {
  return text_(v).replace(/\s*,\s*/g, ' / ');
}
function people_(c) {
  return (c.founders || []).filter(function (f) { return f && f.name; });
}

var COLUMNS = [
  ['Company', function (c) { return text_(c.name); }],
  ['Pipeline stage', function () { return 'To review'; }],
  ['Website', function (c) { return url_(c.website); }],
  ['Description', function (c) { return text_(c.description); }],
  ['Country', function (c) { return option_(c.country); }],
  ['Location', function (c) { return text_(c.location); }],
  ['Industries', function (c) { return (c.tags || []).map(option_).filter(String).join(', '); }],
  ['Accelerator', function (c) { return option_(SOURCE_LABELS[c.source] || c.source); }],
  ['Program', function (c) { return text_(c.program); }],
  ['Year', function (c) { return Number(c.year) || ''; }],
  ['Company status', function (c) { return STATUS_LABELS[c.status] || ''; }],
  ['Signals', function (c) {
    return [c.isUnicorn && 'Unicorn', c.isHiring && c.listed !== false && 'Hiring', c.topCompany && 'Top YC company',
      c.isExit && 'Exit', c.isBCorp && 'B Corp', c.listed === false && 'No longer listed'].filter(Boolean).join(', ');
  }],
  ['Funding stage', function (c) { return text_(c.stage); }],
  ['Last round', lastRound_],
  ['Total raised (USD)', function (c) { return Number(c.totalRaised) || ''; }],
  ['Team size', function (c) { return text_(c.teamSize || c.teamSizeRange); }],
  ['Founders', function (c) {
    return people_(c).map(function (f) { return f.role ? text_(f.name) + ' (' + text_(f.role) + ')' : text_(f.name); }).join('; ');
  }],
  ['Founder LinkedIn', function (c) {
    return people_(c).map(function (f) { return url_(f.linkedin); }).filter(String).join(' ');
  }],
  ['Company LinkedIn', function (c) { return url_(c.social && c.social.linkedin); }],
  ['Startup ID', function (c) { return text_(c.id); }]
];

function toRow_(c) {
  var row = {};
  COLUMNS.forEach(function (col) { row[col[0]] = col[1](c); });
  return row;
}

// Latest known funding round: "Series A · €12M · 2026-03-11".
function lastRound_(c) {
  const r = (c.rounds || [])[0];
  if (!r) return '';
  const short = function (x) { return String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10); };
  const n = Number(r.amountUsd || r.amountEur) || 0, sign = r.amountUsd ? '$' : '€';
  const size = !n ? '' : n >= 999.5e6 ? sign + short(n / 1e9) + 'B' : n >= 999.5e3 ? sign + short(n / 1e6) + 'M' : sign + Math.max(1, Math.round(n / 1e3)) + 'K';
  return [text_(r.stage) || 'Funding round', size, text_(r.date)].filter(Boolean).join(' · ');
}
