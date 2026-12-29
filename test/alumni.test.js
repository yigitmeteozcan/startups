const test = require('node:test');
const assert = require('node:assert/strict');
const { workedAt, mend, alumni, PLACES } = require('../src/alumni');

const at = (bio, startup) => workedAt(bio, startup).map((x) => `${x.slug}${x.intern ? ' (intern)' : ''}`).join(', ');

test('where founders worked: only what says they worked there', () => {
  for (const [bio, want] of [
    ['CTO @ Acme | ex-Stripe, Uber', 'uber, stripe'],
    ['Previously a software engineer at Palantir, where I led a team.', 'palantir'],
    ['Prev. SWE @ Meta, Google.', 'google, meta'],
    ['After 8 years at Tesla I founded Acme.', 'tesla'],
    ['Built data tools at companies like SpaceX and NVIDIA.', 'spacex, nvidia'],
    ['Former intern at Amazon.', 'amazon (intern)'],
    ['Ex-Amazon USA Product Marketing Manager Intern.', 'amazon (intern)'],
    ['I learned engineering at places like Meta/Jane Street.', 'meta, jane-street'],
    ['Software developer at Microsoft, intern at Google.', 'google (intern), microsoft'],
    ['Former YouTube creator (150k subs).', ''],
    ['McKinsey alum. Loves tea.', 'mckinsey'],
    ['Researcher at Google DeepMind.', 'deepmind'],
    ['Deepmind, then Harvard.', ''],
    ['Previously with BCG, then a coach.', 'bcg'],
    ['At Lyft, I built the pricing of shared rides.', 'lyft'],
    ['Investment Banker for Citibank in New York.', 'citi'],
    ['Interned at Apple, Tesla and Netflix.', 'apple (intern), netflix (intern), tesla (intern)'],
    ['Software engineer at Stripe. Interned at Apple.', 'apple (intern), stripe'],
    // The same names, another meaning.
    ['Turned down SWE at Palantir to do YC.', ''],
    ['Sold 10,000 generators to companies such as SpaceX and Apple.', ''],
    ['He raised $30M from the founders of Stripe and Twitter.', ''],
    ['1st @ Google DeepMind Hackathon at UCLA.', ''],
    ['A startup showcased at Google I/O 2016.', ''],
    ['Trained 1,000+ engineers and helped them get jobs at Uber, Google, Lyft, Meta.', ''],
    ['Some of his equipment is installed and operational at well-known tech companies including Tesla, SpaceX and Intel.', ''],
    ['Used by teams at Notion and Figma.', ''],
    ['Building Stripe for restaurants.', ''],
    ['Investor at Bain Capital Ventures.', ''],
    ['Led ML at Orbital, a DeepMind spinout.', ''],
    ['Offers from Google and Meta, chose to start up.', ''],
    ['Google acquired my first ML startup.', ''],
    ['', ''], [null, ''],
  ]) assert.equal(at(bio).split(', ').sort().join(', '), want.split(', ').sort().join(', '), bio);
  assert.equal(at('Co-founder and CEO of Airbnb. Before: designer at Airbnb.', 'Airbnb'), '', 'the startup itself');
  assert.equal(workedAt('Previously at Palantir.')[0].said, 'Previously at Palantir.');
});

test('the mafia page asks who raised, may raise or hires with what the data says', () => {
  const read = (f) => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', f), 'utf8');
  const asked = [...read('docs/alumni.html').matchAll(/data-now="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(asked, ['raised', 'soon', 'hiring']);
  const now = read('docs/alumni.js').match(/const NOW = \{(.*)\};/)[1];
  for (const k of asked) assert.ok(now.includes(`${k}: (x)`), k);
});

test('founder mafias: each founder once, newest first, with what became of the startup', () => {
  const co = (id, more) => ({ id, name: id, description: 'Does things', year: 2026, country: 'United States', founders: [{ name: 'Ann', bio: 'ex-Stripe', linkedin: 'https://linkedin.com/in/ann' }], ...more });
  const d = alumni([co('old', { year: 2015, status: 'acquired' }), co('new', { founders: [{ name: 'Ann', bio: 'ex-Stripe', linkedin: 'https://linkedin.com/in/ann' }, { name: 'Di', bio: 'ex-Stripe', linkedin: 'https://www.linkedin.com/in/di/' }] }), co('Rippling', { year: 2017, founders: [{ name: 'Di D.', bio: 'Worked at Google.', linkedin: 'https://linkedin.com/in/di' }] }), co('copy', { foundersFrom: 'new' }), co('none', { founders: [{ name: 'Bo' }] }), co('intern', { year: 2020, founders: [{ name: 'Cy', bio: 'Interned at Stripe.', linkedin: 'https://linkedin.com/in/cy' }] })]);
  assert.deepEqual(d.people.map((p) => p.id), ['new', 'new', 'intern'], 'one row for each person');
  assert.deepEqual(d.people[0].also, [{ id: 'old', startup: 'old', year: 2015 }]);
  assert.deepEqual(d.people[1].at.map((a) => a.slug), ['stripe', 'google']);
  assert.deepEqual(d.places, [{ slug: 'stripe', name: 'Stripe', founders: 2, startups: 1, interns: 1, hiring: 0, over: 0 }, { slug: 'google', name: 'Google', founders: 1, startups: 1, interns: 0, hiring: 0, over: 0 }]);
  assert.equal(alumni([co('sold', { status: 'acquired' })]).people[0].over, 'Acquired');
  assert.equal(d.read, 5);
  const half = alumni([co('nowhere', { country: '' })]);
  assert.deepEqual([half.people[0].thin, half.places], [true, []], 'kept in the file, but not counted and not on the page');
  assert.equal(new Set(PLACES.map((p) => p.slug)).size, PLACES.length);
});

test('founders from the news: each with its article, matched with our records and rounds', () => {
  const press = { places: { peak: { about: 'Games.', source: 'News', url: 'https://news.example/peak' } }, startups: [
    { startup: 'New Games', year: 2024, country: 'Turkey', what: 'Games', source: 'News', url: 'https://news.example/new', people: [{ name: 'Yankı Akpek' }], at: ['peak'], said: 'Worked at Peak.' },
    { startup: 'Old Games', year: 2019, country: 'Turkey', what: 'Games', source: 'News', url: 'https://news.example/old', people: [{ name: 'Yankı Akpek' }], at: ['peak'], said: 'Worked at Peak.' },
    { startup: 'Tale', id: 's-tale', year: 2023, country: 'Turkey', what: 'Games', source: 'News', url: 'https://news.example/tale', team: true, at: ['peak'], said: 'The team is from Peak.' },
  ] };
  const companies = [{ id: 's-tale', name: 'Tale', description: 'x', teamSize: 8, isHiring: true, founders: [{ name: 'Irem', linkedin: 'https://linkedin.com/in/irem' }], rounds: [{ date: '2025-01-01', stage: 'Seed', amountEur: 5 }, { date: '2026-01-01', stage: 'Series A', amountEur: 9 }] }];
  const d = alumni(companies, { press, funding: [{ company: 'New Games', country: 'Turkey', date: '2024-02-01', amountEur: 7 }, { company: 'New Games', country: 'France', date: '2026-02-01', amountEur: 70 }] });
  assert.deepEqual(d.people.map((p) => p.startup), ['New Games', 'Tale'], 'one line per person, the newest startup first');
  assert.deepEqual(d.people[0].also, [{ startup: 'Old Games', year: 2019 }]);
  assert.equal(d.people[0].round.eur, 7, 'the round of the same name in another country is somebody else');
  assert.deepEqual(d.people[1].at, [{ slug: 'peak', said: 'The team is from Peak.', team: true }]);
  assert.equal(d.people[1].round.eur, 9);
  assert.equal(d.people[1].linkedin, 'https://linkedin.com/in/irem');
  assert.deepEqual([d.places[0].founders, d.places[0].startups, d.places[0].hiring, d.places[0].country, d.places[0].source], [2, 2, 1, 'Turkey', 'News']);
});

test('the best known startups of a place: only those that came from it, first founder first', () => {
  const one = (startup, year, slug, more) => ({ startup, top: true, year, country: 'United States', what: 'x', source: 'News', url: 'https://news.example/a', website: 'https://a.example', at: [slug], said: 'Worked there.', people: [{ name: 'Ann' }], ...more });
  const d = alumni([], { press: { places: {}, startups: [one('Later', 2023, 'openai'), one('Rockets', 2002, 'paypal', { people: [{ name: 'Ann' }, { name: 'Bob' }] }), one('Small', 2024, 'paypal', { top: false })] } });
  const known = (slug) => d.places.find((p) => p.slug === slug).known.map((k) => `${k.startup}: ${k.who.join('+')}`);
  assert.deepEqual([known('paypal'), known('openai')], [['Rockets: Ann+Bob'], ['Later: Ann']], 'Ann worked at both, but Rockets came from PayPal');
  assert.ok(d.people.every((p) => !('top' in p)));
});

test('a job after the startup, or of unclear order, makes nobody an ex', () => {
  const read = (bio, o) => workedAt(bio, 'Acme', o).map((a) => `${a.slug}${a.unsure ? '?' : ''}`).join(', ');
  const sold = { gone: true, year: 2016 };
  for (const [bio, o, want] of [
    ['Currently at Slack.', {}, 'slack?'],
    ['Previously at Stripe, now at Google.', {}, 'google?, stripe'],
    ['AI at Stripe.', sold, 'stripe?'],
    ['AI at Stripe.', {}, 'stripe'],
    ['Before starting Acme I worked at Stripe.', sold, 'stripe'],
    ['Co-founder of Acme, ex-Stripe.', sold, 'stripe'],
    ['Ex-Stripe engineer.', { gone: true, year: 2023 }, 'stripe'],
  ]) assert.equal(read(bio, o).split(', ').sort().join(', '), want, bio);
  const d = alumni([{ id: 'x', name: 'Acme', source: 'yc', year: 2016, country: 'France', status: 'acquired', description: 'Maps', founders: [{ name: 'Ann', bio: 'AI at Stripe.', linkedin: 'https://www.linkedin.com/in/ann' }] }]);
  assert.deepEqual([d.places.length, d.people[0].thin, d.people[0].later], [0, true, [{ slug: 'stripe', said: 'AI at Stripe.' }]], 'kept in the file, counted nowhere');
});

test('read by hand: a place put in, taken out, or moved to after the startup', () => {
  const bio = 'Ann loves maps. Stripe Issuing was Ann\'s first product. Then the Apple shop.';
  assert.deepEqual(mend([], bio, { job: ['stripe'] }), [{ slug: 'stripe', said: 'Stripe Issuing was Ann\'s first product.' }], 'with the words as proof');
  assert.deepEqual(mend([], 'Another bio now.', { job: ['stripe'] }), [], 'the bio no longer names it');
  const read = [{ slug: 'stripe', said: 'x' }, { slug: 'apple', said: 'y' }];
  assert.deepEqual(mend(read, bio, { no: ['apple'], later: ['stripe'] }), [{ slug: 'stripe', said: 'x', unsure: true }]);
  assert.deepEqual(mend(read, bio, { intern: ['apple'] })[1], { slug: 'apple', said: 'y', intern: true });
  assert.equal(mend(read, bio, undefined), read);
  const slugs = new Set(PLACES.map((p) => p.slug)), seen = new Set();
  for (const f of require('../src/data/mafia-fixes.json')) {
    assert.ok(!seen.has(f.id + f.name), `${f.id} ${f.name}: once`); seen.add(f.id + f.name);
    const all = ['job', 'no', 'later', 'intern'].flatMap((k) => f[k] || []);
    assert.ok(all.length && new Set(all).size === all.length && all.every((x) => slugs.has(x)), f.id);
    if (f.no) assert.ok(f.why, `${f.id}: says why`);
  }
});

test('the list from the news: every place is known, every startup has its article', () => {
  const press = require('../src/data/mafias.json');
  const slugs = new Set(PLACES.map((p) => p.slug));
  for (const slug of Object.keys(press.places)) assert.ok(slugs.has(slug), slug);
  for (const s of press.startups) {
    // A founder's own site is one page about that founder.
    assert.match(s.url, /own site$/.test(s.source) ? /^https:\/\// : /^https:\/\/[^/]+\/.{5}/, `${s.startup}: the article, not a front page`);
    assert.ok(s.country, `${s.startup}: country`);
    assert.ok(s.what && s.source && (s.team || s.people.length), s.startup);
    for (const p of s.people || [{}]) {
      assert.ok((p.at || s.at).length && (p.at || s.at).every((x) => slugs.has(x)), `${s.startup}: ${p.name}`);
      assert.ok(p.said || s.said, `${s.startup}: ${p.name}`);
      if (p.url) assert.ok(p.source && /^https:\/\/[^/]+\/.{5}/.test(p.url), `${s.startup}: ${p.name}, an article of their own`);
    }
  }
});

test('alumni: a startup in two portfolios keeps its founders, once', () => {
  const founders = [{ name: 'Ann Two', bio: 'Previously at Stripe.', linkedin: 'https://linkedin.com/in/ann-two' }];
  const twin = { name: 'Twin', year: 2024, country: 'France', description: 'Tools for ships.', founders };
  const d = alumni([{ ...twin, id: 'a', source: 'yc', sameAs: ['b'] }, { ...twin, id: 'b', source: 'kima', sameAs: ['a'], foundersFrom: 'a' }]);
  assert.deepEqual(d.people.map((p) => [p.name, p.id]), [['Ann Two', 'a']]);
  const both = alumni([{ ...twin, id: 'a', source: 'yc', sameAs: ['b'] }, { ...twin, id: 'b', source: 'kima', sameAs: ['a'] }]);
  assert.equal(both.people.length, 1);
});

test('a Turkish founder’s startup gets its website and an older round from the funding record', () => {
  const press = { places: [{ slug: 'peak', name: 'Peak', country: 'Turkey' }], startups: [{ startup: 'Acme Games', what: 'Mobile games', country: 'Turkey', at: ['peak'], said: 'The founder worked at Peak.', people: [{ name: 'A B' }], source: 'Paper', url: 'https://paper.com' }] };
  const { people } = alumni([], { press, funding: [{ company: 'Acme Games', country: 'Turkey', date: '2022-05-01', amountEur: 1e6, url: 'https://funding.tech.eu/deals/1' }], sites: new Map([['acmegames', 'https://acme.games']]) });
  assert.equal(people[0].website, 'https://acme.games');
  assert.equal(people[0].round.eur, 1e6);
});

test('a Turkish startup of the mafia page did not begin after its first round', () => {
  const press = require('../src/data/mafias.json');
  const rounds = require('../data/turkey-rounds.json');
  const first = new Map();
  for (const r of rounds) if (!first.has(r.company) || r.date < first.get(r.company)) first.set(r.company, r.date);
  const seen = press.startups.filter((s) => s.country === 'Turkey' && first.has(s.startup));
  assert.ok(seen.length > 20, `${seen.length} with a round`);
  for (const s of seen) assert.ok(s.year <= Number(first.get(s.startup).slice(0, 4)), `${s.startup}: ${s.year}, first round ${first.get(s.startup)}`);
});

test('a Turkish startup of the mafias is tied to its own record, by name when no id is given', () => {
  const companies = [
    { id: 'turkeyraised-abc', source: 'turkeyraised', name: 'ABC Oyun', country: 'Turkey', website: 'https://abc.example', rounds: [{ date: '2025-01-01', amountEur: 5 }] },
    { id: 'techstars-abc', source: 'techstars', name: 'ABC Oyun', country: 'United States', website: 'https://other.example' },
  ];
  const press = { places: {}, startups: [{ startup: 'ABC Oyun', year: 2024, country: 'Turkey', what: 'Games', source: 'S', url: 'https://s.example/a', at: ['peak'], said: 'From Peak.', people: [{ name: 'A B' }] }] };
  const [p] = alumni(companies, { press }).people;
  assert.equal(p.id, 'turkeyraised-abc');
  assert.equal(p.website, 'https://abc.example');
  assert.equal(p.round.date, '2025-01-01');
});
