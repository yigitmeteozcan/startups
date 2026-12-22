const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const pipeline = require('../docs/pipeline');
const push = require('../integrations/push');
const { SOURCE_LABELS } = require('../src/dataset');
const { parseFilters, filterCompanies } = require('../src/query');

const ALL = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/all.json'), 'utf8'));
// A spread of real records from every source.
const SAMPLE = ALL.filter((_, i) => i % 97 === 0);
const label = (s) => SOURCE_LABELS[s] || s;
const joined = (v) => (Array.isArray(v) ? v.join(', ') : v);

const startup = (o) => ({
  id: 'yc-acme', source: 'yc', name: 'Acme', description: 'Makes\tthings\nfast', website: 'https://acme.com', location: 'Istanbul, Turkey',
  country: 'Turkey', region: 'Europe', tags: ['Fintech', 'Engineering, Product and Design'], year: 2024, program: 'YC W24', status: 'active',
  isHiring: true, isUnicorn: false, isExit: false, isBCorp: false, teamSize: 12, totalRaised: 500000, stage: 'Early',
  founders: [{ name: 'Ann Lee', role: 'CEO', linkedin: 'https://www.linkedin.com/in/ann' }, { name: 'Bo', role: '', linkedin: 'javascript:alert(1)' }],
  social: { linkedin: 'https://www.linkedin.com/company/acme' },
  rounds: [{ date: '2026-03-11', stage: 'Series A', amountEur: 12000000, investors: ['Fund'], url: 'https://funding.tech.eu/deals/1' }], ...o,
});

// ── One layout everywhere ──

function loadAppsScript(config, files, sheet) {
  const code = fs.readFileSync(path.join(__dirname, '../integrations/google-sheets.gs'), 'utf8');
  const urls = [];
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet.exists && sheet, insertSheet: () => { sheet.exists = true; return sheet; }, toast: (m) => { sheet.toast = m; } }) },
    UrlFetchApp: {
      fetch: (u) => {
        urls.push(u);
        const f = u.split('/data/')[1];
        return { getResponseCode: () => (files[f] ? 200 : 404), getContentText: () => JSON.stringify(files[f]) };
      },
    },
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  Object.assign(ctx.CONFIG, { country: '' }, config);
  return { ctx, urls };
}

// A sheet that, like the real one, refuses ranges outside its grid.
function fakeSheet({ rows = 1000, cols = 26 } = {}) {
  const grid = [];
  const s = {
    exists: false, grid, max: { rows, cols },
    getMaxRows: () => s.max.rows,
    getMaxColumns: () => s.max.cols,
    insertRowsAfter: (_, n) => { s.max.rows += n; },
    insertColumnsAfter: (_, n) => { s.max.cols += n; },
    getLastRow: () => grid.reduce((last, r, i) => ((r || []).some((v) => v !== '' && v !== undefined) ? i + 1 : last), 0),
    getLastColumn: () => Math.max(0, ...grid.map((r) => (r || []).length)),
    setFrozenRows() {},
    getRange(r, c, nr, nc) {
      if (r + nr - 1 > s.max.rows || c + nc - 1 > s.max.cols) throw new Error('The coordinates of the range are outside the dimensions of the sheet.');
      const range = {
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => (grid[r - 1 + i] || [])[c - 1 + j] ?? '')),
        setValues: (v) => {
          v.forEach((row, i) => row.forEach((x, j) => { (grid[r - 1 + i] = grid[r - 1 + i] || [])[c - 1 + j] = x; }));
          return range;
        },
        setFontWeight: () => range,
      };
      return range;
    },
  };
  return s;
}

test('explorer, push.js and the Sheets script produce identical rows', () => {
  const { ctx } = loadAppsScript({}, {}, fakeSheet());
  assert.deepEqual(push.COLUMNS.map((c) => [c[0], c[1]]), pipeline.COLUMNS.map((c) => [c[0], c[1]]));
  assert.deepEqual([...ctx.COLUMNS].map((c) => c[0]), pipeline.HEADERS);
  assert.deepEqual(push.SOURCE_LABELS, { ...SOURCE_LABELS });
  assert.deepEqual({ ...ctx.SOURCE_LABELS }, { ...SOURCE_LABELS });
  for (const c of [startup(), ...SAMPLE]) {
    const want = pipeline.toCells(c, label);
    const fromPush = push.toRow(c);
    const fromSheet = ctx.toRow_(c);
    assert.deepEqual(pipeline.HEADERS.map((x) => joined(fromPush[x])), want, c.id);
    assert.deepEqual(pipeline.HEADERS.map((x) => fromSheet[x]), want, c.id);
  }
});

test('pipeline rows are safe and keep their shape', () => {
  const row = Object.fromEntries(pipeline.toCells(startup(), label).map((v, i) => [pipeline.HEADERS[i], v]));
  assert.equal(row['Pipeline stage'], 'To review');
  assert.equal(row.Description, 'Makes things fast');
  assert.equal(row.Industries, 'Fintech, Engineering / Product and Design', 'commas inside a tag would split it in Airtable / Notion');
  assert.equal(row['Founder LinkedIn'], 'https://www.linkedin.com/in/ann', 'only http(s) links');
  assert.equal(row.Signals, 'Hiring');
  const evil = startup({ name: '=HYPERLINK("http://evil","x")', description: '+1', website: 'javascript:alert(1)' });
  const [, line] = pipeline.toTsv([evil], label).split('\n');
  assert.equal(line.split('\t').length, pipeline.HEADERS.length);
  assert.ok(line.startsWith("'=HYPERLINK"), 'formulas are neutralized');
  assert.equal(line.split('\t')[2], '');
  assert.ok(pipeline.toCsv([evil], label).split('\r\n')[1].startsWith('"\'=HYPERLINK(""http'));
});

// ── Google Sheets script ──

test('Sheets script: adds only new startups, respects moved columns, grows the sheet', () => {
  const sheet = fakeSheet({ rows: 3, cols: 5 });
  const files = { 'by-country/turkey.json': [startup(), startup({ id: 'yc-b', name: '=1+1', tags: ['AI'] })] };
  const { ctx, urls } = loadAppsScript({ country: 'Turkey' }, files, sheet);
  assert.equal(ctx.syncStartups(), 2);
  assert.match(urls[0], /by-country\/turkey\.json$/, 'downloads the small file');
  assert.equal(sheet.grid.length, 3);
  assert.equal(sheet.grid[2][0], "'=1+1");
  assert.equal(ctx.syncStartups(), 0, 'running again adds nothing');

  // The user edits a stage, adds a Notes column in front, and a startup appears.
  sheet.grid[1][1] = 'Won';
  sheet.grid.forEach((r, i) => r.unshift(i ? 'my note' : 'Notes'));
  sheet.max.cols++;
  files['by-country/turkey.json'].push(startup({ id: 'yc-c', name: 'Third' }));
  assert.equal(ctx.syncStartups(), 1);
  assert.equal(sheet.grid[1][2], 'Won', 'edits survive');
  assert.deepEqual(sheet.grid[3].slice(0, 3), ['', 'Third', 'To review']);
});

test('Sheets script: filters, limits and spelling mistakes', () => {
  const rows = [startup(), startup({ id: 'b', tags: ['AI'], year: 2020 }), startup({ id: 'c', isHiring: false })];
  const count = (config, files = { 'all.json': rows, 'hiring.json': rows, 'new.json': rows }) => loadAppsScript(config, files, fakeSheet()).ctx.syncStartups();
  assert.equal(count({}), 3);
  assert.equal(count({ industry: 'fintech' }), 2);
  assert.equal(count({ industry: 'Engineering, Product and Design' }), 2);
  assert.equal(count({ yearFrom: 2024 }), 2);
  assert.equal(count({ onlyHiring: true }), 2);
  assert.equal(count({ search: 'ann ACME' }), 3);
  assert.equal(count({ maxNewRows: 1 }), 1);
  assert.throws(() => count({ country: 'Turky' }), /Check the spelling/);
});

// ── push.js: arguments and filters ──

test('push.js filters agree with the REST API on real data', () => {
  const pairs = [
    [['--country=Turkey,Germany'], { country: 'turkey,germany' }],
    [['--source=yc', '--hiring'], { source: 'yc', hiring: 'true' }],
    [['--industry=Fintech', '--year-from=2022', '--year-to=2024'], { industry: 'fintech', yearFrom: '2022', yearTo: '2024' }],
    [['--status=acquired,public'], { status: 'acquired,public' }],
    [['--search=climate berlin'], { search: 'climate berlin' }],
    [['--since=2026-11-20'], { since: '2026-11-20' }],
    [['--unicorn'], { unicorn: 'true' }],
    [['--funded-since=2020-01-01'], { fundedSince: '2020-01-01' }],
    [['--exit', '--region=Europe'], { exit: 'true', region: 'europe' }],
  ];
  for (const [argv, query] of pairs) {
    const mine = push.filterStartups(ALL, push.parseArgs(argv)).map((c) => c.id);
    assert.deepEqual(mine, filterCompanies(ALL, parseFilters({ ...query, unique: 'true' })).map((c) => c.id), argv.join(' '));
    assert.ok(mine.length > 0, `${argv} matches something`);
  }
});

test('push.js refuses anything that could push the wrong startups', async () => {
  const quiet = { log: () => {}, sleep: async () => {}, env: { AIRTABLE_TOKEN: 't' } };
  const never = async () => { throw new Error('should not be called'); };
  const data = path.join(__dirname, '../data/all.json');
  await assert.rejects(push.run(['--to=airtable', '--base=app1', '--contry=Turkey'], { ...quiet, fetchFn: never }), /Unknown option --contry/);
  await assert.rejects(push.run(['--to=airtable', '--base=app1', '--country'], { ...quiet, fetchFn: never }), /needs a value/);
  await assert.rejects(push.run(['--to=airtable', '--base=app1', `--data=${data}`], { ...quiet, fetchFn: never }), /more than 500/);
  await assert.rejects(push.run(['--to=notion', `--data=${data}`], { ...quiet, fetchFn: never }), /Set NOTION_TOKEN/);
  await assert.rejects(push.run(['--to=trello'], { ...quiet, fetchFn: never }), /Say where to push/);
  const dry = await push.run(['--to=notion', '--country=Turkey', '--dry-run', `--data=${data}`], { ...quiet, env: {}, fetchFn: never });
  assert.ok(dry.wouldAdd > 100, 'a dry run needs no token and sends nothing');
});

test('Notion ids are read from links', () => {
  const id = '0123456789abcdef0123456789abcdef';
  assert.equal(push.notionId(`https://www.notion.so/me/My-Face-Page-${id}?v=ffffffffffffffffffffffffffffffff`), id);
  assert.equal(push.notionId('01234567-89ab-cdef-0123-456789abcdef'), id);
  assert.throws(() => push.notionId('https://www.notion.so/me'), /does not look like/);
});

// ── push.js against fake servers that follow each API's documented shapes ──

const response = (status, body, headers = {}) => ({
  ok: status < 400, status, headers: new Headers(headers), text: async () => JSON.stringify(body), json: async () => body,
});
const DATA = [startup(), startup({ id: 'yc-b', name: 'Beta', website: '', tags: [] }), startup({ id: 'yc-c', name: 'Gamma', country: 'Germany' })];

function harness(handler, env) {
  const calls = [];
  const waits = [];
  const data = { rows: DATA };
  const fetchFn = async (url, opts = {}) => {
    if (String(url).endsWith('/data/all.json')) return response(200, data.rows);
    const call = { url: String(url), method: opts.method, headers: opts.headers, body: opts.body ? JSON.parse(opts.body) : undefined };
    calls.push(call);
    return handler(call, calls);
  };
  const go = (...argv) => push.run(argv, { env, fetchFn, log: () => {}, sleep: async (ms) => { waits.push(ms); } });
  return { go, calls, waits, data };
}

test('Airtable: creates the table once, never duplicates, --update keeps the stage', async () => {
  const db = { tables: [], records: [] };
  let limited = false;
  const { go, calls, waits, data } = harness((c) => {
    assert.ok(c.url.startsWith('https://api.airtable.com/v0/'));
    assert.equal(c.headers.Authorization, 'Bearer pat1');
    if (c.url.endsWith('/meta/bases/app1/tables')) {
      if (c.method === 'GET') return response(200, { tables: db.tables });
      for (const f of c.body.fields) {
        if (/Select/.test(f.type)) assert.ok(f.options.choices.length, `${f.name} has choices`);
        if (f.type === 'number') assert.equal(f.options.precision, 0);
      }
      db.tables.push({ id: 'tbl1', name: c.body.name, fields: c.body.fields });
      return response(200, db.tables[0]);
    }
    if (c.method === 'GET') {
      // Two pages, to exercise the offset.
      const second = new URL(c.url).searchParams.get('offset');
      const half = Math.ceil(db.records.length / 2);
      return response(200, second ? { records: db.records.slice(half) } : { records: db.records.slice(0, half), offset: 'next' });
    }
    if (!limited) {
      limited = true;
      return response(429, { errors: [{ error: 'RATE_LIMIT_REACHED' }] });
    }
    assert.ok(c.body.records.length <= 10);
    const known = new Set(db.tables[0].fields.map((f) => f.name));
    for (const r of c.body.records) for (const k of Object.keys(r.fields)) assert.ok(known.has(k), k);
    if (c.method === 'POST') c.body.records.forEach((r) => db.records.push({ id: `rec${db.records.length}`, fields: r.fields }));
    else c.body.records.forEach((r) => Object.assign(db.records.find((x) => x.id === r.id).fields, r.fields));
    return response(200, { records: [] });
  }, { AIRTABLE_TOKEN: 'pat1' });

  assert.deepEqual(await go('--to=airtable', '--base=app1'), { added: 3, updated: 0, skipped: 0 });
  assert.ok(waits.includes(30000), 'a rate limit is waited out, then retried');
  assert.equal(db.records[0].fields['Pipeline stage'], 'To review');
  assert.deepEqual(db.records[0].fields.Industries, ['Fintech', 'Engineering / Product and Design']);
  assert.ok(!('Website' in db.records[1].fields), 'empty values are left out');

  db.records[0].fields['Pipeline stage'] = 'Won';
  db.records[0].fields.Notes = 'mine';
  data.rows = [{ ...DATA[0], teamSize: 40 }, ...DATA.slice(1), startup({ id: 'yc-d', name: 'Delta' })];
  assert.deepEqual(await go('--to=airtable', '--base=app1'), { added: 1, updated: 0, skipped: 3 });
  assert.equal(db.records[0].fields['Team size'], '12', 'existing rows are untouched by default');
  assert.deepEqual(await go('--to=airtable', '--base=app1', '--update'), { added: 0, updated: 4, skipped: 0 });
  assert.equal(db.records[0].fields['Team size'], '40');
  assert.equal(db.records[0].fields['Pipeline stage'], 'Won');
  assert.equal(db.records[0].fields.Notes, 'mine');
  assert.equal(db.records.length, 4);
  assert.equal(calls.filter((c) => c.method === 'POST' && c.url.endsWith('/tables')).length, 1);
});

test('Airtable: a refused token explains what is missing', async () => {
  const { go } = harness(() => response(403, { error: { type: 'INVALID_PERMISSIONS', message: 'Invalid permissions' } }), { AIRTABLE_TOKEN: 'x' });
  await assert.rejects(go('--to=airtable', '--base=app1'), /403: Invalid permissions[\s\S]*schema\.bases:write/);
});

test('a failed write is not blindly repeated (it may have gone through)', async () => {
  let writes = 0;
  const { go } = harness((c) => {
    if (c.method === 'GET' && c.url.includes('/meta/')) return response(200, { tables: [{ id: 't', name: 'Startups', fields: push.COLUMNS.map(([name]) => ({ name, type: 'singleLineText' })) }] });
    if (c.method === 'GET') return response(200, { records: [] });
    writes++;
    return response(502, {});
  }, { AIRTABLE_TOKEN: 'x' });
  await assert.rejects(go('--to=airtable', '--base=app1'), /502/);
  assert.equal(writes, 1);
});

test('Notion: creates a database under the page, reuses it, maps types', async () => {
  const PAGE = 'a'.repeat(32);
  const DB = 'b'.repeat(32);
  let props = null;
  const pages = [];
  const typed = (defs) => Object.fromEntries(Object.entries(defs).map(([k, v]) => [k, { type: Object.keys(v)[0], ...v }]));
  const { go, calls } = harness((c) => {
    assert.equal(c.headers['Notion-Version'], '2025-09-03');
    const p = c.url.replace('https://api.notion.com/v1', '');
    if (p === '/databases') {
      assert.deepEqual(c.body.parent, { type: 'page_id', page_id: PAGE });
      props = typed(c.body.initial_data_source.properties);
      return response(200, { id: DB, url: 'https://notion.so/db', data_sources: [{ id: 'ds1' }] });
    }
    if (p === `/databases/${DB}`) return response(200, { id: DB, data_sources: [{ id: 'ds1' }] });
    if (p === '/data_sources/ds1' && c.method === 'GET') return response(200, { properties: props });
    if (p === '/data_sources/ds1') { Object.assign(props, typed(c.body.properties)); return response(200, { properties: props }); }
    if (p === '/data_sources/ds1/query') {
      const from = c.body.start_cursor ? 2 : 0;
      return response(200, { results: pages.slice(from, from + 2), has_more: pages.length > from + 2, next_cursor: 'n' });
    }
    if (p === '/pages') {
      assert.deepEqual(c.body.parent, { type: 'data_source_id', data_source_id: 'ds1' });
      for (const [k, v] of Object.entries(c.body.properties)) assert.equal(Object.keys(v)[0], props[k].type, k);
      pages.push({ id: `p${pages.length}`, properties: JSON.parse(JSON.stringify(c.body.properties), (k, v) => (v && v.text && v.text.content ? { ...v, plain_text: v.text.content } : v)) });
      return response(200, {});
    }
    return response(404, { message: p });
  }, { NOTION_TOKEN: 'ntn' });

  assert.deepEqual(await go('--to=notion', `--page=https://www.notion.so/me/Deals-${PAGE}`), { added: 3, updated: 0, skipped: 0 });
  assert.equal(props['Pipeline stage'].type, 'select');
  assert.deepEqual(pages[0].properties.Industries, { multi_select: [{ name: 'Fintech' }, { name: 'Engineering / Product and Design' }] });
  assert.deepEqual(pages[0].properties.Year, { number: 2024 });
  assert.deepEqual(await go('--to=notion', `--database=${DB}`), { added: 0, updated: 0, skipped: 3 }, 'all pages of the query are read');

  // A database of the user's own: its title column and Status stay theirs.
  props = typed({ Name: { title: {} }, Status: { status: {} }, Website: { rich_text: {} } });
  pages.length = 0;
  assert.equal((await go('--to=notion', `--database=${DB}`)).added, 3);
  assert.equal(pages[0].properties.Name.title[0].text.content, 'Acme');
  assert.equal(pages[0].properties.Website.rich_text[0].text.content, 'https://acme.com');
  assert.ok(!('Status' in pages[0].properties) && !('Company' in props));
  assert.ok(calls.every((c) => c.url.startsWith('https://api.notion.com/')));
});

test('monday.com: creates a board, reuses it, waits out complexity limits', async () => {
  const boards = {};
  let n = 0;
  let limited = false;
  const { go, waits } = harness((c) => {
    assert.equal(c.url, 'https://api.monday.com/v2');
    assert.equal(c.headers.Authorization, 'tok');
    assert.match(c.headers['API-Version'], /^\d{4}-\d{2}$/, 'monday.com rejects requests without a version');
    const { query: q, variables: v } = c.body;
    const board = boards[v.board || (v.ids || [])[0]];
    if (q.includes('create_board')) {
      boards['99'] = { id: '99', url: 'https://x.monday.com/boards/99', columns: [{ id: 'name', title: 'Name', type: 'name' }], items: [] };
      return response(200, { data: { create_board: { ...boards['99'], columns: [...boards['99'].columns] } } });
    }
    if (q.includes('create_column')) {
      const col = { id: `c${++n}`, title: v.title, type: v.type };
      board.columns.push(col);
      return response(200, { data: { create_column: col } });
    }
    if (q.includes('create_item')) {
      if (!limited) {
        limited = true;
        return response(200, { errors: [{ message: 'Complexity budget exhausted', extensions: { code: 'COMPLEXITY_BUDGET_EXHAUSTED', retry_in_seconds: 7 } }] });
      }
      assert.match(q, /create_labels_if_missing: true/);
      const values = JSON.parse(v.values);
      for (const id of Object.keys(values)) assert.ok(board.columns.some((x) => x.id === id));
      board.items.push({ id: String(board.items.length + 1), name: v.name, values });
      return response(200, { data: { create_item: { id: 'x' } } });
    }
    if (q.includes('change_multiple_column_values')) {
      Object.assign(board.items.find((i) => i.id === v.item).values, JSON.parse(v.values));
      return response(200, { data: {} });
    }
    const page = (from) => ({
      cursor: from + 2 < Object.values(boards)[0].items.length ? String(from + 2) : null,
      items: Object.values(boards)[0].items.slice(from, from + 2).map((i) => ({ id: i.id, column_values: [{ text: i.values[v.cols[0]] }] })),
    });
    if (q.includes('next_items_page')) return response(200, { data: { next_items_page: page(Number(v.cursor)) } });
    if (q.includes('items_page')) return response(200, { data: { boards: [{ items_page: page(0) }] } });
    return response(200, { data: { boards: board ? [{ ...board, columns: [...board.columns] }] : [] } });
  }, { MONDAY_TOKEN: 'tok' });

  assert.deepEqual(await go('--to=monday'), { added: 3, updated: 0, skipped: 0 });
  assert.ok(waits.includes(7000), 'waits as long as monday.com asks');
  const b = boards['99'];
  const id = (title) => b.columns.find((c) => c.title === title).id;
  assert.deepEqual(b.items[0].values[id('Pipeline stage')], { label: 'To review' });
  assert.deepEqual(b.items[0].values[id('Website')], { url: 'https://acme.com', text: 'acme.com' });
  assert.equal(b.items[0].name, 'Acme');
  b.items[0].values[id('Pipeline stage')] = { label: 'Won' };
  assert.deepEqual(await go('--to=monday', '--board=99', '--update'), { added: 0, updated: 3, skipped: 0 });
  assert.deepEqual(b.items[0].values[id('Pipeline stage')], { label: 'Won' });
  await assert.rejects(go('--to=monday', '--board=5'), /no board 5/);
});
