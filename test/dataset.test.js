const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { writeDataset, toCsv, csvThatFits, csvSafe, landOf } = require('../src/dataset');

const company = (o) => ({
  source: 'yc', name: 'Acme', description: 'Makes things', logo: '', website: 'https://acme.com', location: '',
  region: 'Europe', subregion: '', tags: [], year: 2020, program: 'YC W20', programSlugs: [], isExit: false,
  isUnicorn: false, isBCorp: false, isCurrentSession: false,
  founders: [{ name: 'Jane Doe', role: 'CEO', linkedin: 'https://linkedin.com/in/jane' }],
  social: { linkedin: '', twitter: '', facebook: '', crunchbase: '' }, extra: { country: 'UK' }, ...o,
});

function tmpRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'sp-data-'));
}

test('slices whose names collide on disk are merged, not overwritten', () => {
  const root = tmpRoot();
  writeDataset(
    [
      company({ name: 'A', tags: ['Fintech'] }),
      company({ name: 'B', tags: ['FinTech'] }),
      company({ name: 'C', tags: ['Fin-Tech'] }), // two different tags that slugify to "fin-tech"
      company({ name: 'D', tags: ['Fin Tech'] }),
    ],
    { rootDir: root }
  );
  const dir = path.join(root, 'data', 'by-industry');
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'fintech.json'))).length, 2);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'fin-tech.json'))).length, 2);
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json')));
  for (const v of Object.values(index)) {
    assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'data', v.file))).length, v.count);
  }
});

test('stale slice files are kept unless pruning is requested', () => {
  const root = tmpRoot();
  const stale = path.join(root, 'data', 'by-industry', 'old-category.json');
  fs.mkdirSync(path.dirname(stale), { recursive: true });
  fs.writeFileSync(stale, '[]');
  writeDataset([company({ tags: ['AI'] })], { rootDir: root, prune: false });
  assert.ok(fs.existsSync(stale), 'not deleted by default');
  writeDataset([company({ tags: ['AI'] })], { rootDir: root, prune: true });
  assert.ok(!fs.existsSync(stale), 'deleted when prune=true');
});

test('all.json is compact, keeps founders, and adds id/country', () => {
  const root = tmpRoot();
  writeDataset([company({})], { rootDir: root });
  const raw = fs.readFileSync(path.join(root, 'data', 'all.json'), 'utf8');
  assert.ok(!raw.includes('\n'), 'compact');
  const [c] = JSON.parse(raw);
  assert.equal(c.id, 'yc-acme');
  assert.equal(c.country, 'United Kingdom');
  assert.deepEqual(c.founders, [{ name: 'Jane Doe', role: 'CEO', linkedin: 'https://linkedin.com/in/jane' }]);
  assert.ok(fs.existsSync(path.join(root, 'data', 'by-country', 'united-kingdom.json')));
});

test('meta.json tracks per-source freshness', () => {
  const root = tmpRoot();
  writeDataset([company({})], { rootDir: root, sourceStatus: { yc: { status: 'live', reason: '' } } });
  const m1 = JSON.parse(fs.readFileSync(path.join(root, 'data', 'meta.json')));
  const live = m1.sources.find((s) => s.name === 'yc');
  assert.equal(live.status, 'live');
  assert.ok(live.lastLiveFetch);
  // A later cached run keeps the last live timestamp.
  writeDataset([company({})], { rootDir: root, sourceStatus: { yc: { status: 'cached', reason: 'HTTP 500' } } });
  const m2 = JSON.parse(fs.readFileSync(path.join(root, 'data', 'meta.json')));
  const cached = m2.sources.find((s) => s.name === 'yc');
  assert.equal(cached.status, 'cached');
  assert.equal(cached.lastLiveFetch, live.lastLiveFetch);
  assert.equal(cached.note, 'HTTP 500');
});

test('CSV keeps the original 22 columns first and neutralizes formulas', () => {
  const csv = toCsv([company({ name: '=HYPERLINK("x")', description: 'line\r\nbreak' })]);
  const header = csv.split('\n')[0].split(',');
  assert.deepEqual(header.slice(0, 22), [
    'source', 'name', 'description', 'website', 'city', 'state', 'country', 'region', 'subregion', 'tags',
    'year', 'program', 'founders', 'isExit', 'isUnicorn', 'isBCorp', 'isCurrentSession', 'linkedin',
    'twitter', 'facebook', 'crunchbase', 'logo',
  ]);
  assert.ok(header.includes('founder_linkedins'));
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(csv.includes('"line\r\nbreak"'));
  assert.equal(csvSafe('-'), '-');
  assert.equal(csvSafe('+1 555'), "'+1 555");
  assert.equal(csvSafe('@handle'), "'@handle");
  assert.equal(csvSafe('Normal'), 'Normal');
});

test('a CSV that would be too large for the CDN has its longest descriptions cut, and only those', () => {
  const list = [company({ name: 'Long', description: 'word '.repeat(180) }), company({ name: 'Short', description: 'Makes robots.' })];
  assert.equal(csvThatFits(list), toCsv(list));
  const text = csvThatFits(list, Buffer.byteLength(toCsv(list)) - 300);
  assert.ok(text.includes('word…') && text.includes('Makes robots.') && text.length < toCsv(list).length - 300);
});

test('a small dataset raises no size warnings or notes', () => {
  // all.json over jsDelivr's 20 MB limit is served from GitHub automatically,
  // so it is only a note; warnings are reserved for GitHub's 100 MB limit.
  const stats = writeDataset([company({})], { rootDir: tmpRoot() });
  assert.deepEqual(stats.warnings, []);
  assert.deepEqual(stats.notes, []);
});

test('YC detail fields, hiring.json and new.json', () => {
  const { normalizeYc } = require('../src/sources/yc');
  const yc = normalizeYc({
    name: 'Airbnb', slug: 'airbnb', website: 'http://airbnb.com', batch: 'Winter 2009', status: 'Public',
    team_size: 6132, isHiring: true, stage: 'Growth', top_company: true, nonprofit: false, industries: [], regions: [],
  });
  assert.equal(yc.status, 'public');
  assert.equal(yc.teamSize, 6132);
  assert.equal(yc.isHiring, true);
  assert.equal(yc.stage, 'Growth');
  assert.equal(yc.isExit, true);

  const root = tmpRoot();
  const today = new Date().toISOString().slice(0, 10);
  writeDataset(
    [yc, company({ name: 'Fresh', firstSeen: today, year: new Date().getFullYear() }), company({ name: 'Old', firstSeen: '2001-01-01', year: 2001 }), company({ name: 'Listed late', firstSeen: today, year: 2013 }), company({ name: 'No year', firstSeen: today, year: '' })],
    { rootDir: root }
  );
  const read = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data', f)));
  assert.deepEqual(read('hiring.json').map((c) => c.name), ['Airbnb']);
  assert.deepEqual(read('new.json').map((c) => c.name), ['Fresh']);
  const all = read('all.json');
  const air = all.find((c) => c.name === 'Airbnb');
  assert.equal(air.topCompany, true);
  assert.equal('nonprofit' in air, false, 'false flags are omitted');
  assert.equal('status' in all.find((c) => c.name === 'Fresh'), false, 'no empty detail fields on other sources');
  const meta = read('meta.json');
  assert.equal(meta.endpoints.hiring.count, 1);
  assert.equal(meta.endpoints.new.count, 1);
  const csv = fs.readFileSync(path.join(root, 'data', 'all.csv'), 'utf8').split('\n');
  assert.match(csv[0], /,status,team_size,is_hiring,stage,top_company,first_seen,team_size_range,total_raised,last_round_date,last_round_stage,last_round_eur,founded,open_roles,yc_partner,acquirer,company_github,website_status,website_checked_at,website_moved_to,new_since,raise_chance_6m,person_linkedin$/);
});

test('scoreboard, founder directory and the new-companies Atom feed', () => {
  const root = tmpRoot();
  const today = new Date().toISOString().slice(0, 10);
  writeDataset(
    [
      company({ name: 'A', isExit: true, year: 2010, founders: [{ name: 'Ann', role: 'CEO', linkedin: 'https://linkedin.com/in/ann' }] }),
      company({ name: 'B', year: 2020, founders: [{ name: 'Bo', role: '', linkedin: '', active: false }] }),
      company({ source: 'ef', name: 'C & <Co>', firstSeen: today, year: new Date().getFullYear(), description: 'New "thing"', founders: [] }),
    ],
    { rootDir: root }
  );
  const read = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data', f)));
  const board = read('leaderboard.json').accelerators;
  const yc = board.find((r) => r.source === 'yc');
  assert.equal(yc.companies, 2);
  assert.equal(yc.exits, 1);
  assert.equal(yc.exitRate, 50);
  assert.equal(yc.firstYear, 2010);
  assert.equal(yc.lastYear, 2020);
  assert.equal(yc.founderProfiles, 2);
  assert.equal(yc.label, 'Y Combinator');

  const founders = read('founders.json');
  assert.deepEqual(founders[0], { name: 'Ann', role: 'CEO', company: 'A', companyId: 'yc-a', source: 'yc', companyWebsite: 'https://acme.com', linkedin: 'https://linkedin.com/in/ann' });
  assert.equal(founders[1].former, true);
  assert.equal(read('meta.json').endpoints.founders.count, 2);

  const xml = fs.readFileSync(path.join(root, 'data', 'new.xml'), 'utf8');
  assert.match(xml, /^<\?xml version="1.0" encoding="utf-8"\?>\n<feed xmlns="http:\/\/www.w3.org\/2005\/Atom">/);
  assert.equal((xml.match(/<entry>/g) || []).length, 1);
  assert.ok(xml.includes('<title>C &amp; &lt;Co&gt; (Entrepreneur First)</title>'), 'titles are escaped');
  assert.ok(xml.includes('New &quot;thing&quot;'));
  assert.ok(!/<[^>]*<Co>/.test(xml), 'no raw markup from the data');

  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(readme, /## 🏆 Accelerator scoreboard/);
  assert.match(readme, /\| \[Y Combinator\]\([^)]*\) \| 2 \| 1 \| 50\.0% \|/);
});

test('the light list and the small files hold every startup, and give back the full record', () => {
  const { leanList, shardsOf } = require('../src/lean');
  const Whole = require('../docs/whole');
  const full = [
    { id: 'yc-acme', source: 'yc', name: 'Acme', description: 'Robots', tags: ['AI'], country: 'Turkey', year: 2025, website: 'https://acme.io', logo: 'https://x/y.png', social: { linkedin: 'https://l/acme' }, founders: [{ name: 'Ada', role: 'CEO', linkedin: 'https://l/ada' }, { name: 'Bob', active: false }], listed: false, isExit: false, rounds: [{ date: '2025-01-01' }] },
    { id: 'antler-çay', source: 'antler', name: 'Çay', founders: [], tags: [] },
  ];
  const light = Whole.open(JSON.parse(JSON.stringify(leanList(full))));
  assert.equal(light.length, 2);
  assert.deepEqual([light[0].name, light[0].country, light[0].listed, light[0].logo, light[0].isExit], ['Acme', 'Turkey', false, undefined, undefined]);
  assert.deepEqual(light[0].founders, [{ name: 'Ada', role: 'CEO' }, { name: 'Bob', active: false }]);
  const files = shardsOf(full);
  assert.equal(files.length, Whole.SHARDS);
  for (const [i, c] of full.entries()) {
    Whole.fill(light[i], files[Whole.shardOf(c.id)].find((x) => x.id === c.id));
    assert.deepEqual(light[i], c);
  }
});

test('rounds.json: half the size, and every link comes back as it was', () => {
  const Rounds = require('../docs/rounds');
  const id = '42D62783-D621-4477-B859-B8CB245321A8';
  const rounds = [
    { id, date: '2026-12-22', company: 'Çyta Coat', country: 'Sweden', city: 'Stockholm', sectors: ['Healthtech'], stage: '', amountEur: 6219182, investors: ['Segulah'], url: `https://funding.tech.eu/deals/${id}`, companyUrl: 'https://funding.tech.eu/companies/cyta-coat-df136242', reportedBy: 'eu-startups.com', source: 'Tech.eu Funding Explorer' },
    { id: 'odd', date: '2026-12-21', company: 'Other', country: '', city: '', sectors: [], stage: 'Seed', amountEur: null, investors: [], url: 'https://example.com/a', companyUrl: 'https://funding.tech.eu/companies/renamed-df136243', source: 'Tech.eu Funding Explorer' },
  ];
  const back = Rounds.open(JSON.parse(JSON.stringify(Rounds.pack(rounds))));
  rounds.forEach((r, i) => { for (const k of ['date', 'company', 'country', 'city', 'sectors', 'stage', 'investors', 'url', 'companyUrl', 'source']) assert.deepEqual(back[i][k], r[k], k); });
  assert.equal(back[0].amountEur, 6219182);
});

test('rounds.json: rounds from elsewhere keep their address, their source and their month', () => {
  const Rounds = require('../docs/rounds');
  const [back] = Rounds.open(Rounds.pack([{ id: 'list-one-2026-10', date: '2026-10-01', month: true, company: 'One', country: 'Spain', city: 'Barcelona', sectors: [], stage: '', amountEur: 9e5, investors: ['Nara Capital'], url: 'https://hub.test/one', site: 'https://one.com', reportedBy: 'The Hub' }]));
  assert.deepEqual([back.date, back.month, back.url, back.companyUrl, back.source], ['2026-10-01', true, 'https://hub.test/one', 'https://one.com', 'The Hub']);
});

test('API links: JSON from GitHub itself, feeds and CSV where they keep their type', () => {
  const meta = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../data/meta.json'), 'utf8'));
  const links = JSON.stringify(meta).match(/https:\/\/[^"]+(?<!\/src)\/data\/[^"]+/g);
  assert.ok(links.length > 100);
  for (const l of links) assert.match(l, /\.(xml|csv)$/.test(l) ? /\/data\// : /^https:\/\/raw\.githubusercontent\.com\//, l);
});

test('a country taken from funding rounds is the one most of them say, or the newest', () => {
  const at = (date, country, ...portfolio) => ({ date, country, portfolio });
  const land = landOf([at('2025-01-10', 'Lithuania', 'a'), at('2025-09-04', 'Lithuania', 'a'), at('2026-02-01', 'Netherlands', 'a', 'b'), at('2024-02-01', 'Spain', 'b'), at('2026-03-01', '', 'b'), at('2026-03-01', 'France')]);
  assert.deepEqual([...land], [['a', 'Lithuania'], ['b', 'Netherlands']]);
});
