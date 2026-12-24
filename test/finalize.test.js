const test = require('node:test');
const assert = require('node:assert/strict');
const { finalizeCompanies, repairCompany, repairFounders } = require('../src/finalize');

const base = (o) => ({
  source: 'yc', name: 'Acme', description: 'Makes things', logo: '', website: 'acme.com', location: '',
  region: '', subregion: '', tags: [], year: 2020, program: '', programSlugs: [], isExit: false,
  isUnicorn: false, isBCorp: false, isCurrentSession: false, founders: [],
  social: { linkedin: '', twitter: '', facebook: '', crunchbase: '' }, extra: {}, ...o,
});

test('Antler tagline is moved from location back to description', () => {
  const c = repairCompany(base({ source: 'antler', name: '3Square', description: '3Square', location: 'The Decision OS for the AI era.' }));
  assert.equal(c.description, 'The Decision OS for the AI era.');
  assert.equal(c.location, '');
  // A real location is never touched.
  const d = repairCompany(base({ source: 'antler', name: 'X', description: 'Does X', location: 'London' }));
  assert.equal(d.location, 'London');
});

test('founders: duplicates merged without losing roles or LinkedIn', () => {
  const out = repairFounders([
    { name: 'Ahmed  Sidam', role: '', linkedin: '' },
    { name: 'Ahmed Sidam', role: 'CEO', linkedin: 'linkedin.com/in/ahmed' },
    { name: 'arif makhdzir', role: '', linkedin: '' },
    { name: 'Arif Makhdzir', role: 'CTO', linkedin: '' },
  ], '500');
  assert.deepEqual(out.map((f) => [f.name, f.role, f.linkedin]), [
    ['Ahmed Sidam', 'CEO', 'https://linkedin.com/in/ahmed'],
    ['Arif Makhdzir', 'CTO', ''],
  ]);
  // Same name, different LinkedIn profiles: two different people, both kept.
  const twins = repairFounders([
    { name: 'Sam Lee', linkedin: 'https://linkedin.com/in/a' },
    { name: 'Sam Lee', linkedin: 'https://linkedin.com/in/b' },
  ], 'ef');
  assert.equal(twins.length, 2);
});

test('founder links: address typos fixed, other links moved to their own field, nothing lost', () => {
  const fix = (linkedin, more = {}) => { const [f] = repairFounders([{ name: 'Ada', role: '', linkedin, ...more }], 'yc'); return [f.linkedin, f.github || f.twitter || f.website || '']; };
  assert.deepEqual(fix('http://linkedin/in/ada'), ['https://www.linkedin.com/in/ada', '']);
  assert.deepEqual(fix('https://htttp://ca.linkedin.com/in/ada'), ['https://www.linkedin.com/in/ada', '']);
  assert.deepEqual(fix('https://linked.in/in/ada'), ['https://www.linkedin.com/in/ada', '']);
  assert.deepEqual(fix('https://www.google.com/url?sa=t&url=https%3A%2F%2Fwww.linkedin.com%2Fin%2Fada&usg=x'), ['https://www.linkedin.com/in/ada', '']);
  assert.deepEqual(fix('https://github.com/ada'), ['', 'https://github.com/ada']);
  assert.deepEqual(fix('https://x.com/ada'), ['', 'https://x.com/ada']);
  assert.deepEqual(fix('https://ada.dev'), ['', 'https://ada.dev']);
  assert.deepEqual(fix('https://null'), ['', '']);
  assert.deepEqual(fix('http://www.linkedin.com/in/ada'), ['https://www.linkedin.com/in/ada', '']);
  for (const ok of ['https://linkedin.com/in/ada', 'https://pk.linkedin.com/in/ada', 'http://lnkd.in/k69']) assert.equal(fix(ok)[0], ok);
  assert.equal(repairFounders([{ name: 'Ada', linkedin: 'https://ada.dev', website: 'https://ada.org' }], 'yc')[0].linkedin, 'https://ada.dev', 'never overwrites a link');
});

test('names lose leftover punctuation, not their own; years are whole', () => {
  const name = (n) => repairCompany(base({ name: n })).name;
  assert.deepEqual(['Relive -', 'Samaria Inc Ltd,', 'Adsmom Inc.,', 'Warmly,', 'PAUI \u200b', 'A - B'].map(name), ['Relive', 'Samaria Inc Ltd', 'Adsmom Inc.', 'Warmly,', 'PAUI', 'A - B']);
  assert.equal(repairCompany(base({ year: 2018.11 })).year, 2018);
  assert.equal(repairCompany(base({ year: '' })).year, '');
});

test('Alchemist double-spaced names become two founders', () => {
  const out = repairFounders([{ name: 'Edith Harbaugh  John Kodumal', role: '', linkedin: '' }], 'alchemist');
  assert.deepEqual(out.map((f) => f.name), ['Edith Harbaugh', 'John Kodumal']);
});

test('a logo link that has run out, or a placeholder, is no logo', () => {
  const logo = (url) => repairCompany(base({ source: 'plugandplay', logo: url })).logo;
  const soon = Math.round(Date.now() / 1000) + 3600;
  assert.equal(logo('https://cdn.a.test/x.png?Expires=1724756748&Signature=abc'), '');
  assert.equal(logo('https://cdn.a.test/media/startup-no-logo-placeholder.png'), '');
  assert.equal(logo(`https://cdn.a.test/x.png?Expires=${soon}&Signature=abc`), `https://cdn.a.test/x.png?Expires=${soon}&Signature=abc`);
  assert.equal(logo('https://cdn.a.test/x.png'), 'https://cdn.a.test/x.png');
});

test('a relative YC logo becomes absolute, the placeholder is no logo', () => {
  assert.equal(repairCompany(base({ logo: '/company/thumb/acme.png' })).logo, 'https://www.ycombinator.com/company/thumb/acme.png');
  assert.equal(repairCompany(base({ logo: '/company/thumb/missing.png' })).logo, '');
});

test('finalize: canonical tags, unique ids, country, alsoIn, idempotent', () => {
  const input = [
    base({ name: 'Stripe', website: 'stripe.com', tags: ['FinTech'], region: 'United States of America' }),
    base({ source: '500', name: 'Stripe', website: 'https://stripe.com', tags: ['Fintech'], extra: { country: 'USA' } }),
    base({ source: '500', name: 'Other', website: 'https://other.com', tags: ['Fintech'] }),
    base({ name: 'Twin', website: 'a.com' }),
    base({ name: 'Twin', website: 'b.com' }),
    base({ name: 'Twin', website: 'b.com' }),
  ];
  const out = finalizeCompanies(input);
  assert.equal(out.length, input.length, 'never drops a company');
  assert.deepEqual(out.map((c) => c.tags), [['Fintech'], ['Fintech'], ['Fintech'], [], [], []]);
  assert.equal(new Set(out.map((c) => c.id)).size, out.length, 'ids unique');
  assert.equal(out[0].id, 'yc-stripe');
  assert.deepEqual(out[0].alsoIn, ['500']);
  assert.deepEqual(out[1].alsoIn, ['yc']);
  assert.equal(out[0].country, 'United States');
  assert.equal(out[1].country, 'United States');
  assert.equal(out[0].isUnicorn, true, 'known unicorn domain');
  assert.deepEqual(finalizeCompanies(out), out, 'idempotent');
});

test('finalize: a unicorn in one portfolio is a unicorn in every portfolio it is in', () => {
  const co = (source, website, isUnicorn) => ({ source, name: 'Boxy', website, isUnicorn, founders: [], tags: [] });
  const out = finalizeCompanies([co('yc', 'https://boxy.example', false), co('plugandplay', 'http://www.boxy.example/', true), co('yc', 'https://other.example', false)]);
  assert.deepEqual(out.map((c) => c.isUnicorn), [true, true, false]);
});

test('Antler tags that glued country, sector and year together become the sector', () => {
  const { splitGluedTags } = require('../src/finalize');
  const a = (tags, source = 'antler') => ({ source, tags });
  const out = splitGluedTags([a(['ConsumerTech', 'CanadaConsumerTech2022']), a(['UKDefence & Dual-Use2025', 'Industrials']), a(['Defence & Dual-Use']), a(['MarsSomething2025']), a(['Web 2024', 'Expo2024'], 'yc')]);
  assert.deepEqual(out.map((c) => c.tags), [['ConsumerTech'], ['Defence & Dual-Use', 'Industrials'], ['Defence & Dual-Use'], ['MarsSomething2025'], ['Web 2024', 'Expo2024']]);
});

test('an id stays the same when a junk website is cleared', () => {
  const co = (website) => ({ source: 'plugandplay', name: 'Frich', website, tags: [], founders: [], social: {}, extra: {} });
  const out = finalizeCompanies([co('https://www.frich.co.jp'), co('https://N/A')]);
  assert.deepEqual(out.map((c) => [c.id, c.website]), [['plugandplay-frich-frich-co-jp', 'https://www.frich.co.jp'], ['plugandplay-frich-n', '']]);
});

test('a name that says it was acquired beats a status nobody updated', () => {
  const [c] = finalizeCompanies([{ source: 'yc', name: 'Tarjimly (Acquired)', status: 'active', tags: [], founders: [], social: {}, extra: {} }]);
  assert.deepEqual([c.id, c.status, c.isExit], ['yc-tarjimly-acquired', 'acquired', true]);
});

test('a text in capitals is written like any other', () => {
  const say = (description, name = 'Acme') => finalizeCompanies([{ source: 'yc', name, website: 'https://acme.com', description, tags: [], founders: [] }])[0].description;
  assert.equal(say('AC3D IS THE DEVELOPER OF CONSTRUCTION ROBOTICS\nFASTER, CHEAPER, WITH AI', 'AC3D Robotics'), 'AC3D is the developer of construction Robotics\nFaster, cheaper, with AI');
  assert.equal(say('AI FOR HR'), 'AI FOR HR');
  assert.equal(say('CRM and ERP for SMEs'), 'CRM and ERP for SMEs');
});

test('founder lines with rests of the text around them', () => {
  const notes = [];
  const names = (list, source = 'alchemist') => repairFounders(list.map((name) => ({ name })), source, notes).map((f) => f.name + (f.role ? ` (${f.role})` : ''));
  assert.deepEqual(names(['and Peter Lee', 'Raymond Hong & Jake Kyung', 'CCO: Chris Thorup', 'Technical background', 'Broadcom/Beceem', 'Robert "RSnake" Hansen']),
    ['Peter Lee', 'Raymond Hong', 'Jake Kyung', 'Chris Thorup (CCO)', 'Robert "RSnake" Hansen']);
  assert.deepEqual(names(['Sal Luz123y', 'Prime Choi 2', 'Anand Rao', 'Sandy Anderson', 'Owen Phillips, PhD'], '500'), ['Sal Luz', 'Prime Choi', 'Anand Rao', 'Sandy Anderson', 'Owen Phillips, PhD']);
  assert.deepEqual(notes, ['Technical background', 'Broadcom/Beceem']);
});

test('X links lead to an account or are left out', () => {
  const x = (twitter) => finalizeCompanies([{ source: 'techstars', name: 'Acme', website: 'https://acme.com', description: 'Makes things', tags: [], founders: [], social: { twitter } }])[0].social.twitter;
  for (const [from, to] of [
    ['https://twitter.com/@acme', 'https://twitter.com/acme'], ['https://twitter.com/ acme_hq', 'https://twitter.com/acme_hq'], ['https://twitter.com/acme_ (same on Instagram)', 'https://twitter.com/acme_'],
    ['https://twitter.com/1295476419212918784', 'https://twitter.com/i/user/1295476419212918784'], ['https://twitter.com/i/flow/login?redirect_after_login=%2Facme', 'https://twitter.com/acme'],
    ['https://twitter.com/We don\'t have a website.', ''], ['https://twitter.com/acme.com', ''], ['https://x.com/not-available', ''],
    ['https://x.com/acme', 'https://x.com/acme'], ['https://x.com/acme/status/12', ''], ['https://twitter.com/acme?s=20', 'https://twitter.com/acme'],
  ]) assert.equal(x(from) || '', to, from);
});

test('a post is kept as a post, and a profile goes to the founder whose name it has', () => {
  const run = (social, founders = []) => finalizeCompanies([{ source: 'speedrun', name: 'Acme', website: 'https://acme.com', description: 'Makes things', tags: [], founders, social }])[0];
  const c = run({ twitter: 'https://x.com/ada/status/12?s=20', linkedin: 'https://www.linkedin.com/company/acme' });
  assert.deepEqual([c.social.twitter, c.social.post, c.social.linkedin], ['', 'https://x.com/ada/status/12', 'https://www.linkedin.com/company/acme']);
  assert.deepEqual(finalizeCompanies([c]), [c], 'a second run changes nothing');
  const d = run({ linkedin: 'https://www.linkedin.com/in/ada-lovelace-1815/' }, [{ name: 'Ada Lovelace' }, { name: 'Charles Babbage' }]);
  assert.deepEqual(d.founders.map((f) => f.linkedin || ''), ['https://www.linkedin.com/in/ada-lovelace-1815/', '']);
  assert.deepEqual(run({ linkedin: 'https://www.linkedin.com/in/somebody/' }, [{ name: 'Ada Lovelace' }]).founders.map((f) => f.linkedin || ''), ['']);
});

test('a text cut out of a longer one starts with the startup', () => {
  const { intro } = require('../src/clean');
  const rest = 'has developed a patented recycling process for solar modules.';
  assert.equal(intro(`To take advantage of this opportunity, SOLAR MATERIALS ${rest}`, 'Solar Materials'), `SOLAR MATERIALS ${rest}`);
  assert.equal(intro('At CrannMed we are developing resorbable embolic microspheres to unlock its potential.', 'CrannMed'), 'We are developing resorbable embolic microspheres to unlock its potential.');
  for (const [text, name] of [['With a scalable solution that produces carbon-free hydrogen on demand, Sakowin is at the forefront.', 'Sakowin'], ['For teams that ship, a robot that packs boxes and moves them to the truck at night.', 'Acme'], ['In Ovo is a company that develops products for the poultry industry, and we like it.', 'In Ovo']]) assert.equal(intro(text, name), text);
});

test('founder links that lead to nobody go, addresses without "in" are put right', () => {
  const fix = (linkedin, more = {}) => { const [f] = repairFounders([{ name: 'Ada', role: '', linkedin, ...more }], 'yc'); return f; };
  for (const url of ['https://www.linkedin.com/feed/', 'https://www.linkedin.com/company/sosv', 'https://www.linkedin.com/', 'https://www.linkedin.com/in//', 'https://www.linkedin.com/NA',
    'https://www.linkedin.com/profile/public-profile-settings?trk=x', 'https://www.linkedin.com/messaging/thread/60', 'https://www.linkedin.com/mwlite/me', 'https://Ada Lovelace']) assert.equal(fix(url).linkedin, '', url);
  assert.equal(fix('https://linkedin.com/adalovelace').linkedin, 'https://www.linkedin.com/in/adalovelace');
  assert.equal(fix('https://www.linkedin.com/mwlite/in/ada-lovelace-1').linkedin, 'https://www.linkedin.com/in/ada-lovelace-1');
  assert.equal(fix('https://pk.linkedin.com › ada-lovelace-1').linkedin, 'https://www.linkedin.com/in/ada-lovelace-1');
  for (const url of ['https://www.linkedin.com/in/ada', 'https://uk.linkedin.com/in/ada', 'https://www.linkedin.com/profile/view?id=38400550', 'https://www.linkedin.com/company/ada-lovelace', 'https://www.linkedin.com/pub/ada/1/2/3']) assert.equal(fix(url).linkedin, url, 'stays as it is');
  const g = fix('https://github.com/in/ada', { github: 'https://github.com/in/ada' });
  assert.deepEqual([g.linkedin, g.github], ['', 'https://github.com/ada']);
});

test('one founder listed twice is one founder, and the other spelling stays', () => {
  const li = (s) => `https://www.linkedin.com/in/${s}`;
  const people = (founders) => finalizeCompanies([{ source: 'yc', name: 'X Co', slug: 'x', founders }])[0].founders;
  let f = people([{ name: 'Khanh Lê' }, { name: 'Khanh Le', bio: 'Builds things.' }]);
  assert.deepEqual(f.map((x) => [x.name, x.bio, x.otherNames]), [['Khanh Lê', 'Builds things.', ['Khanh Le']]]);
  f = people([{ name: 'Sam Stallings', linkedin: li('samantha12345') }, { name: 'Samantha Stallings', linkedin: `${li('samantha12345')}/` }]);
  assert.deepEqual(f.map((x) => [x.name, x.otherNames]), [['Sam Stallings', ['Samantha Stallings']]]);
  // Two people, one page: it stays with the one it is named after.
  f = people([{ name: 'Subhadeep Das', linkedin: li('subhadeep-das') }, { name: 'Amrutraj Zade', linkedin: li('subhadeep-das') }]);
  assert.deepEqual(f.map((x) => [x.name, x.linkedin]), [['Subhadeep Das', li('subhadeep-das')], ['Amrutraj Zade', '']]);
  // Same name, two pages: two people.
  assert.equal(people([{ name: 'Wei Li', linkedin: li('wei-li-1') }, { name: 'Wei Li', linkedin: li('wei-li-2') }]).length, 2);
});

test('the accelerator\'s own account is not a founder\'s, and a "no picture" file is no logo', () => {
  const [c] = finalizeCompanies([{ source: 'sosv', name: 'Y Co', slug: 'y', logo: 'https://www.ycombinator.com/company/thumb/missing.png', founders: [{ name: 'Ada Lovelace', twitter: 'https://twitter.com/sosv', avatar: 'https:///avatars/thumb/missing.png' }, { name: 'Bo Diaz', twitter: 'https://twitter.com/sosvbo' }] }]);
  assert.equal(c.logo, '');
  assert.deepEqual(c.founders.map((f) => [f.twitter, f.avatar || '']), [['', ''], ['https://twitter.com/sosvbo', '']]);
});

test('links lose where somebody clicked them, and nothing else', () => {
  const { plainLink } = require('../src/finalize');
  for (const [from, to] of [
    ['https://linkedin.com/authwall?trk=gf&sessionRedirect=https%3A%2F%2Flinkedin.com%2Fcompany%2Facme%3Ftrk%3Dx', 'https://linkedin.com/company/acme'],
    ['https://www.linkedin.com/in/ada?utm_source=share&utm_medium=ios_app', 'https://www.linkedin.com/in/ada'],
    ['https://www.linkedin.com/profile/view?id=375271719&trk=hp', 'https://www.linkedin.com/profile/view?id=375271719'],
    ['https://www.facebook.com/profile.php?id=1000', 'https://www.facebook.com/profile.php?id=1000'],
    ['https://crunchbase.com/organization/acme#section-overview', 'https://crunchbase.com/organization/acme'],
    ['https://acme.dev/?page=2', 'https://acme.dev/?page=2'], ['', ''],
  ]) assert.equal(plainLink(from), to);
});

test('links that open nothing, or the page of the tool a site was made with, are left out', () => {
  const { finalizeCompanies } = require('../src/finalize');
  const social = (s, website = 'https://acme.io') => finalizeCompanies([{ id: 'yc-acme', source: 'yc', name: 'Acme', website, founders: [], tags: [], social: { linkedin: '', twitter: '', facebook: '', crunchbase: '', ...s } }])[0].social;
  assert.equal(social({ facebook: 'https://www.facebook.com/profile.php' }).facebook, '');
  assert.equal(social({ facebook: 'https://www.facebook.com/profile.php?id=61586231414913' }).facebook, 'https://www.facebook.com/profile.php?id=61586231414913');
  assert.equal(social({ facebook: 'https://facebook.com/sharer.php' }).facebook, '');
  assert.equal(social({ facebook: 'https://facebook.com/sharekolibree' }).facebook, 'https://facebook.com/sharekolibree');
  assert.equal(social({ twitter: 'https://twitter.com/login' }).twitter, '');
  assert.equal(social({ twitter: 'https://twitter.com/wix' }).twitter, '');
  assert.equal(social({ twitter: 'https://twitter.com/figma' }, 'https://figma.com').twitter, 'https://twitter.com/figma');
  assert.equal(social({ linkedin: 'https://www.linkedin.com/company/acme/admin/dashboard/' }).linkedin, 'https://www.linkedin.com/company/acme/');
  assert.equal(social({ linkedin: 'https://www.linkedin.com/company/acme' }).linkedin, 'https://www.linkedin.com/company/acme');
});
