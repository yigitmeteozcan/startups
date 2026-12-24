const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { readRaise, buildRaises, applyRaises, forRadar, ownSite, inPaper } = require('../src/raises');

const short = (r) => r && [r.company, r.amount, r.stage, r.currency];

test('a headline: who, how much, which round', () => {
  assert.deepEqual(short(readRaise('Socket raises $60M Series C at $1B valuation')), ['Socket', 60e6, 'Series C', 'USD']);
  assert.deepEqual(short(readRaise('AI search startup Exa raises $500M at $7B valuation, a 3x bump in 7 months')), ['Exa', 500e6, '', 'USD']);
  assert.deepEqual(short(readRaise('Lore Space Raises $10M Pre-Seed for 2028 Mars Mission')), ['Lore Space', 10e6, 'Pre-Seed', 'USD']);
  assert.deepEqual(short(readRaise('Mistral raises €3B')), ['Mistral', 3e9, '', 'EUR']);
  assert.deepEqual(short(readRaise("Canada's Kepler raises $430M for the only commercial space relay besides SpaceX")), ['Kepler', 430e6, '', 'USD']);
  assert.deepEqual(short(readRaise('Shield AI, a Startup Making Military Drones, Raises $2B')), ['Shield AI', 2e9, '', 'USD']);
  assert.deepEqual(short(readRaise('Blacksmith has raised Series C funding at $1B to build a CI cloud')), ['Blacksmith', null, 'Series C', ''], 'the $1B is what it is worth');
  assert.equal(readRaise('Boardy AI raises $8M seed round months after closing pre-seed').stage, 'Seed');
  assert.deepEqual(readRaise('Harvey.ai raises $100M Series C led by GV at $1.5B valuation').investors, ['GV']);
  assert.deepEqual(readRaise('Luma AI raises $900M in funding round led by Saudi AI firm Humain').investors, []);
  assert.equal(readRaise('Armilla AI secures $6 million CAD in new funding').currency, 'CAD');
  assert.equal(readRaise('Magnetic raises $5.2M to automate the grind of tax season', 'Magnetic').amount, 5.2e6, 'what it is for does not matter');
  assert.equal(readRaise('Aktoria raises $6 million to scale data collection for robots', 'Aktoria Robotics').company, 'Aktoria Robotics');
});

test('a headline: wishes, sales, funds and people are not a round', () => {
  for (const t of [
    'Bolt looking to raise $450M as Breslow returns', 'OpenAI in Talks to Raise $10B, Adopt Amazon’s AI Chips', 'VC Firm SignalFire Raises $1B, Will Let AI Help Pick Investments',
    'SpaceX Officially Raises $75B in Record-Breaking IPO', 'ASML raises 2026 sales outlook to €36B–€40B', "Singapore raises PM Lawrence Wong's pay by $1M", 'Startup raises $1.9M to revolutionize concrete production',
    'AI Massage Startup Raises $83M, Brings Robots to Equinox', 'At 19, founder raises $11M for Ghost, maker of a $3,499 computer', 'Autodesk agrees to buy PlanGrid for $875 million', 'Giant Ventures raises $250M to invest transatlantically',
    'Skio sells for $105M cash, only raised $8M, founder says', 'OpenAI raises less than half of $30B target', 'Gusto’s path to $1 billion in revenue', 'Chinese PCB Maker Dongshan Raises $1.3B in HK Listing', 'Anthropic raises its valuation to $183B',
  ]) assert.equal(readRaise(t), null, t);
  assert.equal(readRaise('Supabase nabs $5B valuation, four months after hitting $2B'), null);
  assert.equal(readRaise('The AWS for Fintech Infrastructure raises $21M'), null);
  assert.equal(readRaise('Perceptive customer Foo raises $30 million', 'Perceptive'), null, 'somebody else on the startup’s own news page');
  assert.equal(readRaise('Helicity Space raises $5M for fusion engine development (2023)', '', '2024'), null, 'an old story');
});

test('a link anybody can post needs a site of its own, a paper, or a second story', () => {
  assert.ok(ownSite('blog.coderabbit.ai', 'CodeRabbit') && ownSite('thundercompute.com', 'Thunder Compute') && !ownSite('example.com', 'Socket'));
  assert.ok(inPaper('techcrunch.com') && inPaper('news.crunchbase.com') && !inPaper('somebody.substack.com'));
  const s = (title, url, date) => ({ title, url, date });
  const rows = buildRaises({ stories: [
    s('Fakeco raises $90M Series B', 'https://somebody.test/x', '2026-05-01'),
    s('Socket raises $60M Series C', 'https://socket.dev/blog/c?utm_source=x', '2026-05-02'),
    s('Socket raises $60M', 'https://techcrunch.com/socket', '2026-05-01'),
    s('Colossal raises $200M', 'https://techcrunch.com/colossal', '2026-06-01'), s('Colossal Biosciences raises $200M at $10B valuation', 'https://bloomberg.com/colossal', '2026-06-02'),
  ], since: '2026-01-01' });
  assert.deepEqual(rows.map((r) => [r.company, r.date, r.stage]), [['Colossal', '2026-06-01', ''], ['Socket', '2026-05-01', 'Series C']]);
  assert.equal(rows[1].url, 'https://socket.dev/blog/c');
  assert.equal(rows[1].title, 'Socket raises $60M Series C');
  assert.equal(buildRaises({ stories: [s('Socket raises $60M - Tech.eu', 'https://tech.eu/x', '2026-05-01')], since: '2026-01-01' })[0].title, 'Socket raises $60M');
  assert.deepEqual(rows[1].alsoIn, ['techcrunch.com']);
});

test('a round goes to the startup it is about, once', () => {
  const companies = [
    { id: 'yc-acme', source: 'yc', name: 'Acme', website: 'https://acme.dev', country: 'United States', location: 'Austin, TX', tags: ['AI'], sameAs: ['kima-acme'], alsoIn: ['kima'] },
    { id: 'kima-acme', source: 'kima', name: 'Acme', website: 'https://acme.dev', tags: [], sameAs: ['yc-acme'], alsoIn: ['yc'] },
    { id: 'yc-atoms', source: 'yc', name: 'Atoms', website: 'https://atoms.com', tags: [], founders: [{ name: 'Waqas Ali' }] },
  ];
  const news = [{ startup: 'kima-acme', company: 'Acme', title: 'Acme raises $10M seed', url: 'https://techcrunch.com/a', date: '2026-02-01' }, { startup: 'yc-atoms', company: 'Atoms', title: 'Atoms raises $5M', url: 'https://techcrunch.com/s', date: '2026-01-05' }];
  const stories = [{ title: 'Travis Kalanick’s Atoms raises $1.7B', url: 'https://techcrunch.com/k', date: '2026-08-01' }];
  const funding = [{ company: 'X', amount: 100, amountEur: 80, currency: 'USD', date: '2099-01-01' }, { company: 'Y', amount: 100, amountEur: 80, currency: 'USD', date: '2099-01-01' }, { company: 'Z', amount: 100, amountEur: 80, currency: 'USD', date: '2099-01-01' }];
  const rows = buildRaises({ news, stories, companies, funding });
  const by = (id) => rows.filter((r) => (r.portfolio || []).includes(id));
  assert.deepEqual(by('yc-acme').map((r) => [r.amountUsd, r.amountEur, r.accelerators]), [[10e6, 8e6, ['yc', 'kima']]]);
  assert.equal(by('yc-atoms').length, 1, 'the maker of shoes did not raise $1.7B');
  assert.equal(buildRaises({ news, companies, funding: [{ company: 'Acme SAS', date: '2026-02-10', portfolio: ['kima-acme'] }] }).filter((r) => r.company === 'Acme').length, 0, 'Tech.eu has it');

  const told = (d) => ({ startup: 'yc-acme', company: 'Acme', title: 'Acme raises $7.4M', url: `https://techcrunch.com/${d}`, date: d });
  assert.equal(buildRaises({ news: [told('2026-01-05'), told('2026-04-20')], companies }).length, 1, 'the same sum three months later is the same round');
  assert.equal(buildRaises({ news: [told('2026-01-05')], companies, funding, past: [{ company: 'Acme', date: '2025-10-01', amountEur: 5.92e6 }] }).length, 0, 'an old round, shared again');

  assert.equal(applyRaises(companies, rows), 3);
  assert.deepEqual(companies[0].rounds, [{ date: '2026-02-01', stage: 'Seed', amountEur: 8e6, amountUsd: 10e6, investors: [], url: 'https://techcrunch.com/a', by: 'techcrunch.com' }]);
  assert.equal(applyRaises(companies, rows), 0, 'not twice');
  assert.deepEqual(forRadar(rows, [{ company: 'Acme SAS', companyId: 'T1', country: 'France', portfolio: ['yc-acme'] }]).map((r) => [r.companyId, r.country]), [['T1', 'France']]);

  const later = buildRaises({ news: [], companies, before: rows });
  assert.equal(later.length, rows.length, 'what was found once stays');
});

test('rounds a directory writes on a startup\'s page: by month, once, and not a neighbour\'s', () => {
  const at = (id, name, raised, more = {}) => ({ id, name, source: 'catalonia', country: 'Spain', location: 'Barcelona, Spain', tags: ['AI'], website: `https://${id}.com`, sourceUrl: `https://hub.test/${id}`, extra: { raised }, ...more });
  const round = (date, amountEur, ...investors) => ({ date, stage: '', amountEur, investors });
  const companies = [
    at('one', 'One Labs', [round('2026-10', 900000, 'Nara Capital'), round('2026-03', 2e6, 'K Fund'), round('2021-05', 1e5, 'Friends Fund')]),
    at('two', 'Two Labs', [round('2024-05', 2e6, 'K Fund', 'LifeX Ventures')]),
    at('three', 'Three Labs', [round('2024-05', 2e6, 'K Fund', 'LifeX Ventures')]),
  ];
  const tech = (company, date, amountEur) => ({ id: `${company}${date}`, company, date, amountEur, amount: amountEur, currency: 'EUR', investors: [], sectors: [] });
  const funding = [tech('One Labs', '2026-05-20', 2.1e6), tech('Two Labs', '2024-05-02', 2e6)];
  const rows = buildRaises({ companies, funding });
  // March is at Tech.eu in May; the round of Two Labs was copied to Three Labs.
  assert.deepEqual(rows.map((r) => [r.company, r.date, r.month, r.amountEur, r.reportedBy]), [['One Labs', '2026-10-01', true, 900000, 'Barcelona & Catalonia Startup Hub']]);
  applyRaises(companies, rows);
  assert.deepEqual(companies[0].rounds.map((r) => r.date), ['2026-10-01', '2021-05-01']);
  // Corrected on the page: gone from the list.
  companies[0].extra.raised = [];
  assert.equal(buildRaises({ companies, funding, before: rows }).length, 0);
});

test('committed rounds from headlines: every line can be checked', () => {
  const rows = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/raises.json'), 'utf8'));
  assert.ok(rows.length > 500);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  for (const r of rows) {
    assert.ok(r.company && /^20\d\d-\d\d-\d\d$/.test(r.date) && /^https?:\/\//.test(r.url) && r.reportedBy && (r.month ? r.date.endsWith('-01') : r.title) && r.title.length <= 160, r.id);
    assert.ok(r.amount || r.stage || r.roughly || r.investors.length, `${r.id}: nothing about the round`);
    assert.ok(!/\b(startup|firm|CEO)$/i.test(r.company) && r.company.length < 60, r.company);
  }
});

test('the rounds of the directory are still there after a rebuild', () => {
  const { finalizeCompanies } = require('../src/finalize');
  const raised = [{ date: '2025-03', stage: 'Seed', amountEur: 1000000, investors: ['Inveready'] }];
  const [c] = finalizeCompanies([{ source: 'catalonia', name: 'Acme', website: 'https://acme.cat', country: 'Spain', tags: [], extra: { country: 'Spain', raised } }]);
  assert.deepEqual(c.extra.raised, raised);
  const all = require('../data/all.json').filter((x) => ((x.extra || {}).raised || []).length);
  const rows = require('../data/raises.json').filter((r) => r.source === require('../src/raises').HUB);
  assert.ok(all.length > 400 && rows.length > 100, `${all.length} startups, ${rows.length} rounds`);
});

test('rounds and facts that were looked up: each with a page to check, never twice', () => {
  const { rounds, facts } = require('../src/data/checked-rounds.json');
  for (const r of rounds) assert.ok(r.company && /^20\d\d-\d\d-\d\d$/.test(r.date) && (!r.month || r.date.endsWith('-01')) && /^https:/.test(r.url) && r.title.length <= 160 && r.investors.length && (r.amount > 0) === !!r.currency, r.company);
  for (const f of facts) assert.ok(f.id && f.why.length > 30 && /^https:/.test(f.url) && Object.keys(f.was).every((k) => k in f.set), f.company);
  const checked = [{ company: 'Acme', date: '2026-03-02', country: 'Turkey', sectors: ['AI'], stage: 'Seed', amount: 2e6, currency: 'USD', investors: ['One'], title: 'Acme raises $2M', url: 'https://paper.com/acme' }];
  const rate = { company: 'Other', date: '2026-02-01', amount: 1e6, amountEur: 8.7e5, currency: 'USD' };
  const [row] = buildRaises({ checked, funding: [rate, rate, rate] });
  assert.deepEqual([row.id, row.reportedBy, row.source], ['seen-acme-2026-03', 'paper.com', 'Checked by hand']);
  // Once Tech.eu has it, or once it is taken out of the file, it is gone.
  assert.equal(buildRaises({ checked, before: [row], funding: [rate, { ...rate, company: 'Acme', date: '2026-03-10' }] }).length, 0);
  assert.equal(buildRaises({ before: [row] }).length, 0);
});

test('where a company sits: from its website or its own SEC filing, never from the name alone', () => {
  const { located } = require('../src/raises');
  const row = (company, more = {}) => ({ company, date: '2026-05-20', amountUsd: 60e6, ...more });
  const filing = { company: 'Socket', date: '2026-05-29', firstSale: '', amountUsd: 59.4e6, city: 'Dover', country: '' };
  const at = (r, companies = []) => { const [x] = located([r], companies, [filing]); return [x.country, x.city]; };
  assert.deepEqual(at(row('Socket')), ['United States', 'Dover']);
  assert.deepEqual(at(row('Socket', { amountUsd: 5e6 })), [undefined, undefined], 'another sum');
  assert.deepEqual(at(row('Socket', { date: '2025-05-20' })), [undefined, undefined], 'another year');
  assert.deepEqual(at(row('Socket', { country: 'Germany' })), ['Germany', undefined], 'what is known stays');
  const render = [{ name: 'Render', website: 'https://render.com', country: 'United States' }];
  assert.equal(at(row('Render', { site: 'https://www.render.com/' }), render)[0], 'United States');
  assert.equal(at(row('Render'), render)[0], undefined, 'only the name');
  assert.equal(at(row('Render', { site: 'https://render.com' }), [...render, { ...render[0], country: 'Spain' }])[0], undefined, 'two countries');
});
