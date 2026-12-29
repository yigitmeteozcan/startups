const test = require('node:test');
const assert = require('node:assert/strict');
const { jobsPage, openJobs, isTitle, ownJobs, ownPage } = require('../src/open-jobs');
const { checkSite, applyWebsites, pickSites, remember } = require('../src/websites');

const own = (h) => /(^|\.)acme\.com$/.test(h);

test('open jobs: the careers page a site links to, and its job board', () => {
  assert.equal(jobsPage('<a href="/blog">Blog</a><a class="x" href="/en/careers/">Careers</a>', 'https://acme.com/', own).page, 'https://acme.com/en/careers/');
  assert.equal(jobsPage('<a href="/a%C3%A7%C4%B1k-pozisyonlar">Kariyer</a>', 'https://acme.com/', own).page, 'https://acme.com/a%C3%A7%C4%B1k-pozisyonlar');
  assert.equal(jobsPage('<a href="https://kariyer.acme.com">x</a>', 'https://acme.com/', own).page, 'https://kariyer.acme.com/');
  assert.deepEqual(jobsPage('<a href="https://jobs.lever.co/acme">Jobs</a><a href="https://other.com/careers">y</a>', 'https://acme.com/', own), { page: '', board: 'lever:acme' });
  assert.equal(jobsPage('<script src="https://assets.teamtailor.com/x.js"></script>', 'https://acme.com/', own).board, '');
});

test('open jobs: only a named job counts', () => {
  const at = 'https://acme.com/careers';
  assert.deepEqual(openJobs('<script type="application/ld+json">{"@type":"JobPosting","title":"Growth"}</script>', at), ['Growth']);
  assert.deepEqual(openJobs('<script type="application/ld+json">{"@type":"JobPosting","title":"Growth","validThrough":"2020-01-01"}</script>', at), []);
  assert.deepEqual(openJobs('<a href="/careers/backend"><h3>Backend Developer</h3><p>Istanbul</p></a><a href="/careers/culture">Our culture</a><a href="/about">Product Manager</a>', at), ['Backend Developer']);
  assert.deepEqual(openJobs('<h3>Yazılım Geliştirici</h3><p>Hemen başvur</p><h3>Neden bizimle çalışmalısın?</h3>', at), ['Yazılım Geliştirici']);
  assert.deepEqual(openJobs('<h3>Yazılım Geliştirici</h3><p>Ekibimiz</p>', at), [], 'a team page, nobody is asked to apply');
  assert.deepEqual(openJobs('<p>Şu anda açık pozisyon bulunmamaktadır.</p><a href="/careers/x">Software Engineer</a>', at), []);
  assert.deepEqual(openJobs('<p>There are no open positions at the moment</p><a href="/careers/x">Software Engineer</a>', at), []);
  for (const t of ['Solutions for developers', 'Meet our engineers', 'Content management', 'Yönetim Kurulu', 'How our designers work']) assert.ok(!isTitle(t), t);
  for (const t of ['Senior iOS Engineer', 'Stajyer', 'Satış Temsilcisi', 'Head of Sales', 'Elektronik Mühendisi']) assert.ok(isTitle(t), t);
});

test('open jobs: a job site lists the jobs of others, and a slogan is no job', () => {
  assert.deepEqual(ownJobs(['Internship'], 'https://youth.example/en/jobs/', 'Career platform for students'), []);
  assert.deepEqual(ownJobs(['Data Engineer'], 'https://hr.example/careers', 'Career platform for students'), ['Data Engineer']);
  assert.deepEqual(ownJobs([': Head of Finance', 'Geliştirici DNA’sı', 'Uzman olarak çalışmak', 'Asistan Arıyoruz'], 'https://a.example/kariyer', 'Robots'), ['Head of Finance', 'Asistan']);
});

test('open jobs: a page of the firm that bought the startup is not its own', () => {
  assert.ok(ownPage('https://jobs.kolay.com/', 'http://kolay.com'));
  assert.ok(ownPage('https://skym.ai/careers', 'https://www.skym.tech'));
  assert.ok(!ownPage('https://www.buyer.com/careers/', 'https://startup.com'));
  assert.ok(!ownPage('https://buyer.com.tr/kariyer', 'https://startup.com.tr'));
});

test('open jobs: read with the website, put on the startup, and gone when it gets old', async () => {
  const pages = { 'https://acme.com/': '<title>Acme</title><a href="/careers">Careers</a>', 'https://acme.com/careers': '<a href="/careers/1">Data Engineer</a><a href="/careers/2">Sales Manager</a>' };
  const look = (robots) => checkSite('https://acme.com/', { want: { jobs: true, names: ['acme'] }, lookup: async () => ['93.184.216.34'], fetchFn: async (url) => (url.endsWith('/robots.txt') ? new Response(robots, { headers: { 'content-type': 'text/plain' } }) : new Response(pages[url], { status: pages[url] ? 200 : 404, headers: { 'content-type': 'text/html' } })) });
  assert.equal((await look('User-agent: *\nDisallow: /careers')).j, undefined, 'a careers page closed to programs is not opened');
  const r = await look('');
  assert.equal(r.j, 2);
  assert.equal(r.ju, 'https://acme.com/careers');
  assert.deepEqual(r.jt, ['Data Engineer', 'Sales Manager']);
  const now = Date.now(), c = (more) => ({ id: 'x-acme', source: 'x', name: 'Acme', website: 'https://acme.com', description: 'Robots.', country: 'Turkey', social: {}, ...more });
  const state = { 'acme.com': remember(null, r, now) }, on = c();
  applyWebsites([on], state, now);
  assert.deepEqual([on.isHiring, on.openRoles, on.jobsUrl, on.hiringVia], [true, 2, 'https://acme.com/careers', 'website']);
  applyWebsites([on], state, now + 40 * 86400000);
  assert.deepEqual([on.isHiring, on.openRoles, on.jobsUrl], [undefined, undefined, undefined], 'nobody looked for six weeks');
  const closed = c({ status: 'inactive' });
  applyWebsites([closed], state, now);
  assert.ok(!closed.isHiring);
  // A Turkish startup is asked every week, before the others.
  const asked = pickSites([c(), c({ id: 'y', name: 'Beta', website: 'https://beta.io', country: 'Germany' })], { ...state, 'beta.io': { at: new Date(now).toISOString().slice(0, 10), s: 'ok', d: '', h: '', nm: '', c: '' } }, { now: now + 8 * 86400000 });
  assert.equal(asked[0].domain, 'acme.com');
});
