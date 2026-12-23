const test = require('node:test');
const assert = require('node:assert/strict');
const { workedAt, alumni, PLACES } = require('../src/alumni');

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
    ['', ''], [null, ''],
  ]) assert.equal(at(bio), want, bio);
  assert.equal(at('Co-founder and CEO of Airbnb. Before: designer at Airbnb.', 'Airbnb'), '', 'the startup itself');
  assert.equal(workedAt('Previously at Palantir.')[0].said, 'Previously at Palantir.');
});

test('founder mafias: each founder once, newest first, with what became of the startup', () => {
  const co = (id, more) => ({ id, name: id, description: 'Does things', year: 2026, founders: [{ name: 'Ann', bio: 'ex-Stripe', linkedin: 'https://linkedin.com/in/ann' }], ...more });
  const d = alumni([co('old', { year: 2015, status: 'acquired' }), co('new', { founders: [{ name: 'Ann', bio: 'ex-Stripe', linkedin: 'https://linkedin.com/in/ann' }, { name: 'Di', bio: 'ex-Stripe', linkedin: 'https://www.linkedin.com/in/di/' }] }), co('Rippling', { year: 2017, founders: [{ name: 'Di D.', bio: 'Worked at Google.', linkedin: 'https://linkedin.com/in/di' }] }), co('copy', { sameAs: 'new' }), co('none', { founders: [{ name: 'Bo' }] }), co('intern', { year: 2020, founders: [{ name: 'Cy', bio: 'Interned at Stripe.' }] })]);
  assert.deepEqual(d.people.map((p) => p.id), ['new', 'new', 'intern'], 'one row for each person');
  assert.deepEqual(d.people[0].also, [{ id: 'old', startup: 'old', year: 2015 }]);
  assert.deepEqual(d.people[1].at.map((a) => a.slug), ['stripe', 'google']);
  assert.deepEqual(d.places, [{ slug: 'stripe', name: 'Stripe', founders: 2, startups: 1, interns: 1 }, { slug: 'google', name: 'Google', founders: 1, startups: 1, interns: 0 }]);
  assert.equal(alumni([co('sold', { status: 'acquired' })]).people[0].over, 'Acquired');
  assert.equal(d.read, 5);
  assert.equal(new Set(PLACES.map((p) => p.slug)).size, PLACES.length);
});
