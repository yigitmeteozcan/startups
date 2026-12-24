const test = require('node:test');
const assert = require('node:assert');
const F = require('../docs/find');
const N = require('../docs/note');

const now = new Date('2026-12-22T09:00:00Z');
const companies = [
  { id: 'yc-stripe', name: 'Stripe', source: 'yc', country: 'United States', year: 2009, tags: ['Fintech', 'Payments'], description: 'Economic infrastructure for the internet.', isUnicorn: true, topCompany: true, website: 'https://stripe.com' },
  { id: 'antler-payco', name: 'PayCo', source: 'antler', country: 'Germany', year: 2024, tags: ['Fintech'], description: 'Payments for small shops.', founders: [{ name: 'Ada Example', role: 'CEO', linkedin: 'https://www.linkedin.com/in/ada-example' }], isHiring: true },
  { id: 'techstars-air-lab', name: 'Air Lab', source: 'techstars', country: 'Türkiye', year: 2022, tags: ['Climate'], description: 'Air quality sensors.' },
  { id: '500global-moss', name: 'Moss Garden', source: '500global', country: 'Germany', year: 2023, tags: ['Fintech'], description: 'Payments for shops and restaurants.' },
];

test('search index: small, complete, and finds by name first', () => {
  const raw = F.build(companies);
  assert.equal(raw.startups.length, companies.length);
  const ix = F.open(JSON.parse(JSON.stringify(raw)));
  assert.equal(ix.size, companies.length);
  assert.equal(ix.find('stripe', 5)[0].row.id, 'yc-stripe');
  assert.equal(ix.find('PAYCO', 5)[0].row.name, 'PayCo');
  assert.equal(ix.find('air', 5)[0].row.id, 'techstars-air-lab', 'a name beats a description');
  assert.deepEqual(ix.find('zzzz', 5), []);
  assert.deepEqual(ix.find('', 5), []);
  const [first] = ix.find('payco', 1);
  assert.deepEqual([first.row.source, first.row.country, first.row.year], ['antler', 'Germany', 2024]);
});

test('similar startups share themes and words, and never include the startup itself', () => {
  const ix = F.open(F.build(companies));
  const like = ix.similar(companies[1], 5).map((x) => x.row.id);
  assert.ok(!like.includes('antler-payco'));
  assert.equal(like[0], '500global-moss');
  assert.ok(!like.includes('techstars-air-lab'));
});

test('an id says which file its startup is in, and only for known accelerators', () => {
  assert.equal(F.sourceOf('yc-stripe'), 'yc');
  assert.equal(F.sourceOf('antler-payco'), 'antler');
  for (const bad of ['', 'nope-x', '../yc-x', 'constructor-x', '__proto__-x', undefined]) assert.ok(!F.sourceOf(bad), String(bad));
});

test('signals are facts from the data, newest reasons first', () => {
  const c = { ...companies[1], rounds: [{ date: '2026-11-02', stage: 'Seed', amountEur: 4.2e6, investors: ['Alpha'], url: 'https://x.test/1' }], newSince: '2026-12-10' };
  assert.deepEqual(N.signals(c, { now }).map((s) => s.kind), ['round', 'hiring', 'new']);
  assert.equal(N.signals(c, { now })[0].text, 'Raised €4.2M (Seed), Nov 2026');
  assert.deepEqual(N.signals({ ...c, rounds: [{ date: '2024-01-02', amountEur: 1e6 }], newSince: '2026-01-10', isHiring: false }, { now }), [], 'old news is not a signal');
  assert.ok(!N.signals({ ...c, newSince: undefined, firstSeen: '2026-12-10' }, { now }).some((s) => s.kind === 'new'), 'listed late is not new');
  assert.deepEqual(N.signals({ ...c, rounds: [{ date: '2026-11-02', url: 'javascript:alert(1)' }] }, { now })[0].url, '');
});

test('the analyst note states what is known and asks for the rest', () => {
  const text = N.note(companies[1], { now });
  assert.match(text, /^# PayCo\n\nPayments for small shops\.\n/);
  assert.match(text, /Accelerator: Antler/);
  assert.match(text, /- Ada Example, CEO: https:\/\/www\.linkedin\.com\/in\/ada-example/);
  assert.match(text, /## What to ask\n- .*\?/);
  assert.doesNotMatch(text, /Who are the founders|How big is the team|What stage/);
  assert.match(text, /startup\.html\?id=antler-payco \(2026-12-22\)$/);
  assert.doesNotMatch(text, /undefined|null|NaN/);
  assert.doesNotMatch(N.note({ id: 'yc-x', name: 'X', source: 'yc' }, { now }), /undefined|null|NaN/, 'an almost empty record reads fine too');
  assert.deepEqual(N.questions({ ...companies[0], isExit: true, status: 'acquired' }, { now }), [], 'no questions for a company that is gone');
});

test('what to ask comes from the startup: its field, its last round, its rivals', () => {
  const at = (x) => N.questions({ id: 'yc-a', name: 'A', source: 'yc', year: 2025, tags: [], ...x }, { now, similar: x.similar || [] });
  const bio = at({ description: 'Gene therapy for a rare disease', tags: ['Biotech'] }), fin = at({ description: 'Payments for shops', tags: ['Fintech'] });
  assert.ok(bio.length && fin.length && !bio.some((q) => fin.includes(q)));
  assert.match(at({ rounds: [{ date: '2025-10-01', stage: 'Seed', amountEur: 3e6 }] })[0], /14 months ago.*€3M/);
  assert.match(at({ rounds: [{ date: '2026-11-01', stage: 'Seed', amountEur: 3e6 }] })[0], /€3M from Nov 2026/);
  assert.match(at({ grants: [{ date: '2023-05-02', amountEur: 2.5e6 }] })[0], /€2\.5M/);
  assert.deepEqual(at({ similar: [{ row: { name: 'Rival' } }] }), ['Why would a customer pick it over Rival?']);
  const many = Array.from({ length: 40 }, (_, i) => N.questions({ id: `yc-${i}`, name: 'A', source: 'yc', year: 2025, tags: ['AI'], description: '' }, { now })[0]);
  assert.ok(new Set(many).size >= 3, 'startups of one field do not all get the same question');
});

test('investors are suggested only where the data covers the country', () => {
  const fund = (i, country) => ({ name: `Fund ${i}`, rounds: 5 + i, countries: [[country, 5]], themes: [['fintech', 5]], stages: [['seed', 5]], sectors: [] });
  const funds = Array.from({ length: 12 }, (_, i) => fund(i, 'Germany'));
  const who = N.backers(companies[1], funds, { now });
  assert.ok(who && who.list.length > 0 && who.list.length <= 5);
  assert.equal(N.backers({ ...companies[1], country: 'Brazil' }, funds, { now }), null);
  assert.equal(N.backers({ ...companies[1], status: 'acquired', isExit: true }, funds, { now }), null);
});

test('data/search.json matches the dataset', () => {
  const raw = require('../data/search.json');
  const all = require('../data/all.json');
  assert.equal(raw.startups.length, all.length);
  const ix = F.open(raw);
  const byId = new Map(all.map((c) => [c.id, c]));
  for (const r of raw.startups) assert.ok(byId.has(r[0]), r[0]);
  for (const c of all) assert.equal(F.sourceOf(c.id), c.source, c.id);
  assert.equal(ix.find('stripe', 1)[0].row.id, 'yc-stripe');
});

test('email: a short message about one startup, a list, and a first hello', () => {
  const c = { ...companies[1], website: 'https://payco.de', sourceUrl: 'https://antler.co/x', contactEmail: 'hello@payco.de', description: 'Payments for small shops. '.repeat(40) };
  const m = N.mail(c, { now });
  assert.equal(m.subject, 'Have a look at PayCo');
  assert.match(m.body, /^PayCo\nPayments for small shops\./);
  assert.match(m.body, /Website: https:\/\/payco\.de\n/);
  assert.match(m.body, /- Ada Example, CEO: https:\/\/www\.linkedin\.com\/in\/ada-example/);
  assert.match(m.body, /Full profile: https:\/\/yigitmeteozcan\.github\.io\/startups\/startup\.html\?id=antler-payco$/);
  assert.ok(N.mailto(m).length < 2000, 'mail programs cut longer links');
  assert.doesNotMatch(N.mail({ id: 'yc-x', name: 'X', source: 'yc' }, { now }).body, /undefined|null|NaN/);

  const link = N.mailto(N.hello(c));
  assert.ok(link.startsWith('mailto:hello@payco.de?subject=Hello%20PayCo&body=Hi%20PayCo%20team%2C%0D%0A'), link);
  assert.equal(N.hello(companies[1]), null, 'no address, no button');
  // A name can't add its own recipients or fields to the link.
  assert.ok(!N.mailto(N.mail({ ...c, name: 'A&bcc=x@y.z?cc=1' }, { now })).slice(8).includes('&bcc='));

  const many = Array.from({ length: 40 }, (_, i) => ({ id: `x-${i}`, name: `Startup ${i}`, description: 'Does a thing that takes some words to explain to people', website: `https://startup${i}.example` }));
  const l = N.mailList(many, { url: 'https://example.org/?ids=1' });
  assert.equal(l.subject, '40 startups to look at');
  assert.match(l.body, /\nand \d+ more\n\nThe whole list: https:\/\/example\.org/);
  assert.ok(N.mailto(l).length < 2000);
});

test('what a website check and the press add to the signals', () => {
  const s = (o) => N.signals({ ...companies[0], topCompany: false, isUnicorn: false, ...o }, { now }).map((x) => x.text);
  assert.deepEqual(s({ websiteStatus: 'parked', websiteCheckedAt: '2026-12-20' }), ['Its website is for sale or no longer theirs']);
  assert.deepEqual(s({ websiteStatus: 'moved', websiteMovedTo: 'bigco.com', websiteCheckedAt: '2026-12-20', status: 'acquired', acquirer: 'BigCo' }), ['Its website now leads to bigco.com', 'Acquired by BigCo']);
  assert.deepEqual(s({ websiteStatus: 'ok', websiteCheckedAt: '2026-12-20', openRoles: 1, latestNews: { title: 'Stripe grows', url: 'https://news.example/1', date: '2026-11-24' } }), ['Hiring for 1 role', 'In the news, Nov 2026: “Stripe grows”']);
  assert.deepEqual(s({ latestNews: { title: 'Old', url: 'https://news.example/1', date: '2025-11-24' } }), []);
  assert.deepEqual(N.facts({ ...companies[0], websiteStatus: 'ok', websiteCheckedAt: '2026-12-05' }, { now }).pop(), ['Website check', 'Opens, 5 Dec 2026']);
});

test('former names are listed once, without the current one', () => {
  const f = (name, formerNames) => N.formerNames({ name, formerNames });
  assert.deepEqual(f('microsandbox', ['Super Rad Company (previously Zerocore AI)', 'Super Rad Company']), ['Super Rad Company', 'Zerocore AI']);
  assert.deepEqual(f('Presto', ['E la Carte', 'Presto (E la Carte)']), ['E la Carte']);
  assert.deepEqual(f('Makrwatch', ['themidgame', 'Makrwatch (formerly themidgame)']), ['themidgame']);
  assert.deepEqual(f('OmniVirt', ['Social Nation', 'OmniVirt (Acquired)']), ['Social Nation']);
  assert.deepEqual(f('Imbue', ['Imbue (formerly Generally Intelligent', 'YC17)']), ['Generally Intelligent']);
  assert.deepEqual(f('Acme', undefined), []);
});

test('a batch that has not started yet is a batch, not a year somebody joined', () => {
  const c = { ...companies[0], year: 2027, isUnicorn: false, stage: '' };
  assert.deepEqual(N.facts(c, { now }).find(([k]) => k === 'Batch'), ['Batch', '2027']);
  assert.ok(N.facts({ ...c, year: 2026 }, { now }).some(([k, v]) => k === 'Joined' && v === '2026'));
});

test('a long list of names without roles is not called the founders', () => {
  const Note = require('../docs/note.js');
  const names = (n, more = {}) => ({ id: '500-acme', name: 'Acme', source: '500', year: 2025, founders: Array.from({ length: n }, (_, i) => ({ name: `Person ${i}`, ...more })) });
  assert.deepEqual([Note.team(names(3)).title, Note.team(names(3)).sure], ['Founders', true]);
  assert.deepEqual([Note.team(names(100)).title, Note.team(names(100)).sure], ['People listed by 500 Global', false]);
  assert.equal(Note.team(names(9, { linkedin: 'https://www.linkedin.com/in/x' })).sure, true);
  assert.deepEqual(Note.questions(names(100)), [], 'nothing to say about its field: no questions, not a list of blanks');
  assert.ok(!Note.mail(names(100)).body.includes('Founders:'));
  assert.ok(Note.note(names(100)).includes('## People listed by 500 Global'));
});

test('founded after it joined: said, not left as a riddle', () => {
  const Note = require('../docs/note.js');
  const founded = (year, f) => (Note.facts({ id: 'yc-acme', name: 'Acme', source: 'yc', year, founded: f }).find(([k]) => k === 'Founded') || [])[1];
  assert.deepEqual([founded(2011, 2015), founded(2011, 2009), founded(2011, 2011), founded(null, 2015)], ['2015, after joining', '2009', undefined, '2015']);
});

test('an address that is somebody else’s by now leads to the archive, not to them', () => {
  const Note = require('../docs/note.js');
  const c = { id: 'yc-a', name: 'A', website: 'http://a.com', year: 2016, websiteStatus: 'parked' };
  assert.equal(Note.site(c).url, 'https://web.archive.org/web/20161231/http://a.com');
  assert.equal(Note.site(c).label, 'Old website');
  assert.ok(Note.note(c).includes('Old website: https://web.archive.org/') && !Note.mailList([c]).body.includes(' http://a.com'));
  assert.deepEqual(Note.site({ ...c, websiteStatus: 'ok' }), { url: 'http://a.com', label: 'Website', about: '' });
  assert.equal(Note.site({ name: 'B', websiteStatus: 'parked' }).url, '');
});

test('looking for one startup: the name first, by address, with a letter wrong', () => {
  const co = (name, more = {}) => ({ id: `yc-${name}`, name, source: 'yc', description: '', tags: [], ...more });
  const list = [co('Goldbridge', { description: 'Ramp for real estate' }), co('Ramp Chair'), co('Ramp', { website: 'https://ramp.com' }), co('Andon Labs', { formerNames: ['Vectorview'], website: 'https://www.andonlabs.com/', founders: [{ name: 'Lukas Petersson' }] }), co('Rippling', { isUnicorn: true })];
  assert.deepEqual(F.namedFirst(list, 'ramp').map((c) => c.name).slice(0, 3), ['Ramp', 'Ramp Chair', 'Goldbridge']);
  const near = (q) => F.closeness(list[3], q);
  assert.deepEqual(['andonlabs', 'https://andonlabs.com/about', 'vectorview', 'Lukas Petersson', 'andon', 'labs', 'retail'].map(near), [4, 4, 3, 3, 2, 1, 0]);
  const many = [co('First'), ...Array.from({ length: 20 }, (_, i) => co(`Solar ${i}`)), co('Solar')];
  assert.deepEqual(F.namedFirst(many, 'solar').map((c) => c.name).slice(0, 2), ['Solar', 'First'], 'a topic keeps its order');
  assert.deepEqual(['ripling', 'Rippilng', 'riplling', 'ramp'].map((q) => F.meant(list, q).map((c) => c.name).join()), ['Rippling', 'Rippling', 'Rippling', 'Ramp']);
  assert.deepEqual(F.meant(list, 'xyz'), []);
  assert.deepEqual(['lovable.dev', 'https://www.lovable.dev/x?y', 'AI for law', 'v1.5', 'a.b'].map(F.siteOf), ['lovable.dev', 'lovable.dev', '', '', '']);
  const ix = F.open(JSON.parse(JSON.stringify(F.build(list))));
  assert.equal(ix.find('andonlabs.com')[0].row.name, 'Andon Labs');
  assert.deepEqual(ix.find('ripplign').map((x) => [x.row.name, x.meant]), [['Rippling', true]]);
});

test('startups with a round that are in no portfolio', () => {
  const rows = [['Mistral AI', '2026-12-15', 229e6, '', 'France'], ['Mistral Wind', '2025-01-01', 0, '', 'Spain'], ['Midas', '2026-03-30', 4e7, '', 'Germany']];
  assert.deepEqual(F.raisedAs(rows, 'mistral').map((r) => r.name), ['Mistral AI', 'Mistral Wind']);
  assert.deepEqual(F.raisedAs(rows, 'midas.app').map((r) => r.name), ['Midas']);
  assert.deepEqual(F.raisedAs(rows, 'mi'), []);
  const { writeRaised } = require('../src/funds');
  const fs = require('fs'), dir = fs.mkdtempSync(require('path').join(require('os').tmpdir(), 'raised-'));
  const r = (company, date, more = {}) => ({ id: company + date, company, companyId: company, date, amountEur: 1e6, investors: ['A'], ...more });
  assert.equal(writeRaised(dir, [r('One', '2026-01-01'), r('One', '2026-05-01', { amountEur: 5e6 }), r('Two', '2026-02-01', { portfolio: ['yc-two'] })]), 1);
  assert.deepEqual(JSON.parse(fs.readFileSync(`${dir}/raised.json`)), [['One', '2026-05-01', 5000000, '', '']]);
});

test('a supporter on the list is no startup, and a new address finds the startup', () => {
  const list = [
    { id: 'cdl-bank', name: 'Big Bank', source: 'cdl', notStartup: 'partner', website: 'https://bigbank.com' },
    { id: 'yc-oldname', name: 'Oldname', source: 'yc', website: 'https://oldname.com', websiteMovedTo: 'newname.ai' },
    { id: 'yc-other', name: 'Other', source: 'yc', website: 'https://other.com' },
  ];
  assert.deepEqual(F.once(list).map((c) => c.id), ['yc-oldname', 'yc-other']);
  assert.ok(F.closeness(list[1], 'newname.ai') > F.closeness(list[2], 'newname.ai'));
});

test('a question in plain words finds what its words ask for', () => {
  assert.deepEqual(F.wanted('robotics startups in New York'), ['robotics', 'new', 'york']);
  assert.deepEqual(F.wanted('companies based in Turkey'), ['turkey']);
  assert.deepEqual(F.wanted('The Company'), ['the', 'company'], 'a name of nothing but such words stays');
  assert.deepEqual(F.wanted('İstanbul yapay zeka girişimleri'), ['istanbul', 'ai']);
  assert.deepEqual(F.wanted('Sağlık'), ['health']);
  assert.deepEqual(F.wanted('medicine'), ['medicine'], '"cin" inside a word is not China');
});

test('short words count only as words', () => {
  const ai = F.holds('ai');
  assert.ok(ai('ai for lawyers') && ai('character.ai') && ai('artificial intelligence'));
  assert.ok(!ai('paid retail email') && !ai('aircraft'));
  assert.ok(F.holds('uk')('uk britain') && !F.holds('uk')('ukraine'));
  assert.ok(F.holds('app')('a mobile app') && F.holds('app')('apps') && !F.holds('app')('happy'));
  assert.ok(F.holds('robot')('microrobots'), 'longer ones are found anywhere');
  assert.ok(F.holds('w26')('yc winter 2026\nw26'));
  assert.deepEqual(['YC Winter 2026', 'YC Spring 2025', 'YC Fall 2024', 'YC Summer 2012', 'Startmate Summer 2025', ''].map(F.batch), ['W26', 'X25', 'F24', 'S12', '', '']);
});

test('an investor typed into the search is told apart from a startup', () => {
  const rows = [['Atomico', 60, '2026-12-01'], ['High-Tech Gründerfonds (HTGF)', 152, '2026-12-16', ['HTGF']], ['Seed One', 3, '2026-01-01'], ['Seed Two', 3, '2026-01-01'], ['Seed A', 3, '2026-01-01'], ['Seed B', 3, '2026-01-01'], ['Earlybird Venture Capital', 40, '2026-11-01']];
  assert.deepEqual(F.backersAs(rows, 'atomico'), [{ name: 'Atomico', rounds: 60, last: '2026-12-01' }]);
  assert.equal(F.backersAs(rows, 'htgf')[0].name, 'High-Tech Gründerfonds (HTGF)');
  assert.equal(F.backersAs(rows, 'Earlybird')[0].name, 'Earlybird Venture Capital');
  assert.deepEqual(F.backersAs(rows, 'seed'), [], 'a word that starts many names is a topic');
  assert.deepEqual(F.backersAs(rows, 'AI'), []);
});

test('a former employer typed into the box finds the founders who left it', () => {
  const rows = [['peak', 'Peak', 36], ['dream-games', 'Dream Games', 14], ['good-job-games', 'Good Job Games', 10], ['meta', 'Meta (Facebook)', 183], ['google', 'Google', 255], ['google-x', 'Google X', 4]];
  assert.deepEqual(F.leftAs(rows, 'Peak'), [{ slug: 'peak', name: 'Peak', founders: 36 }]);
  assert.equal(F.leftAs(rows, 'dream')[0].slug, 'dream-games');
  assert.equal(F.leftAs(rows, 'facebook')[0].slug, 'meta');
  assert.equal(F.leftAs(rows, 'google')[0].slug, 'google', 'the one with exactly this name');
  assert.deepEqual(F.leftAs(rows, 'peakflo'), []);
  assert.deepEqual(F.leftAs(rows, 'go'), []);
});
