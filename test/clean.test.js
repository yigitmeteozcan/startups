const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanText, readName, cleanWebsite, readFounder } = require('../src/clean');
const { finalizeCompanies, repairCompany } = require('../src/finalize');
const { companyDetails, applyYcPages, jobsAndNews, profile, isoDate } = require('../src/sources/yc-pages');

const base = (o) => ({ source: 'yc', name: 'Acme', description: 'Makes things', website: 'acme.com', tags: [], year: 2020, founders: [], social: {}, extra: {}, ...o });

test('text: entities, leftover markup, odd spaces and broken accents', () => {
  assert.equal(cleanText('R&amp;D&nbsp;<b>tools</b> &#8211; it&#39;s **fast**'), "R&D tools – it's fast");
  assert.equal(cleanText('&amp;lt;3'), '<3');
  assert.equal(cleanText('a<br>b</p>\n\n\n\nc'), 'a\nb\n\nc');
  assert.equal(cleanText('Juan GarcÃ­a, Berlin fÃ¼r'), 'Juan García, Berlin für');
  assert.equal(cleanText('São Paulo, Àgora, İTÜ'), 'São Paulo, Àgora, İTÜ');
  assert.equal(cleanText('margin < 5% and x > 3; AT&T; a <b'), 'margin < 5% and x > 3; AT&T; a <b');
});

test('names that carry their own history', () => {
  assert.deepEqual(readName('Quo (fka OpenPhone)'), { name: 'Quo', former: ['OpenPhone'], acquired: false, acquirer: '' });
  assert.deepEqual(readName('Oobli (fka. Joywell Foods/MiraculeX)').former, ['Joywell Foods', 'MiraculeX']);
  assert.deepEqual(readName('Forelight.ai (ex-Ween)').former, ['Ween']);
  assert.deepEqual(readName('Swifty (acq. by Revolut)'), { name: 'Swifty', former: [], acquired: true, acquirer: 'Revolut' });
  for (const n of ['Be Human(e)', 'Tactiq (US)', 'Express (Wasp)', 'Extra (Exact)', 'Priority (AI)']) assert.deepEqual(readName(n), { name: n, former: [], acquired: false, acquirer: '' });

  const [c] = finalizeCompanies([base({ name: 'Frontleaf (acquired Zuora)' })]);
  assert.equal(c.id, 'yc-frontleaf-acquired-zuora', 'the id never changes');
  assert.deepEqual([c.name, c.isExit, c.status, c.acquirer], ['Frontleaf (acquired Zuora)', true, 'acquired', 'Zuora']);
});

test('websites typed by hand', () => {
  for (const bad of ['https://#', 'https://Still in Stealth mood', 'https://N/A', 'https://NA']) assert.equal(cleanWebsite(bad), '');
  assert.equal(cleanWebsite('https://\u200bacme.com'), 'https://acme.com');
  assert.equal(cleanWebsite('http://müller.de/x y'), 'http://müller.de/x y');
});

test('founders: titles, letter case, and lines that are not a person', () => {
  const f = (n, r) => { const x = readFounder(n, r); return x.note ? `note: ${x.note}` : [x.name, x.role].filter(Boolean).join(' | '); };
  assert.equal(f('CEO: Martin Dal'), 'Martin Dal | CEO');
  assert.equal(f('Max Sky (CEO, Vault12)'), 'Max Sky | CEO, Vault12');
  assert.equal(f('Benjamin Yang, Director of product development', 'Founder'), 'Benjamin Yang | Founder');
  assert.equal(f('Michael Krilivsky: Co-founder & CEO'), 'Michael Krilivsky | Co-founder & CEO');
  assert.equal(f('LUIS FERNANDO DE LA CRUZ'), 'Luis Fernando de la Cruz');
  assert.equal(f('frost li'), 'Frost Li');
  assert.equal(f('eleazar .'), 'eleazar');
  for (const same of ['Owen Phillips, PhD', 'Muzzammil (MZ) Zaveri', 'José G.', 'AP', "Dane O'Neill", 'Emile Cambry Jr.', '황성훈', 'Ada']) assert.equal(f(same), same);
  assert.equal(f('3 patents'), 'note: 3 patents');
  assert.equal(f('CTO'), 'note: CTO');
  const c = repairCompany(base({ source: 'alchemist', founders: [{ name: 'Ada Lovelace' }, { name: '14+ yrs in system architecture' }] }));
  assert.deepEqual(c.founders.map((x) => x.name), ['Ada Lovelace']);
  assert.deepEqual(c.teamNotes, ['14+ yrs in system architecture'], 'moved, not lost');
  assert.deepEqual(repairCompany(c), c, 'running it again changes nothing');
});

test('founders: schools, mailboxes and past jobs are notes; two people in one line are two people', () => {
  const people = (names, source = 'alchemist', role = '') => { const c = repairCompany(base({ source, founders: names.map((name) => ({ name, role })) })); assert.deepEqual(repairCompany(c), c, 'running it again changes nothing'); return [c.founders.map((x) => [x.name, x.role].filter(Boolean).join(' | ')), c.teamNotes || []]; };
  const notes = ['KU Leuven Belgium', 'Ph.D. in Neurolinguistics', 'Stanford MBA.', 'former HP Fellow', 'Co-Founder RUBRIC', 'Founder of WhiteHat Security', 'Northwestern Medical School', 'Principal Systems Engineer', 'Investor Relations Team Not Needed', 'Lemin Inc.', 'H2O IR'];
  for (const n of notes) assert.deepEqual(people([n], '500'), [[], [n]], n);
  assert.deepEqual(people(['Georges', 'Georges De Feu']), [['Georges De Feu'], ['Georges']]);
  assert.deepEqual(people(['Himza — Founder', 'Atul Sharma- CTO', 'Don Ward —former Microsoft', 'Rick Bentley (UC Berkeley', 'Co-CEO and Co-Founder Grigori Dzekon'])[0], ['Himza | Founder', 'Atul Sharma | CTO', 'Don Ward | former Microsoft', 'Rick Bentley | UC Berkeley', 'Grigori Dzekon | Co-CEO and Co-Founder']);
  assert.deepEqual(people(['Kim Yong-jae, David Joo'], 'sparklabs', 'CEO')[0], ['Kim Yong-jae | CEO', 'David Joo | CEO']);
  assert.deepEqual(people(['김현지, 김슬기'], 'sparklabs')[0], ['김현지', '김슬기']);
  assert.deepEqual(people(['Kaveh Azartash, Dhonam Pemba (Co-Founder)'], 'sparklabs', 'CEO')[0], ['Kaveh Azartash | CEO', 'Dhonam Pemba | Co-Founder']);
  const same = ['Owen Phillips, PhD', 'Thanh Tran, CPA, CMA', 'Preston McGee, Jr.', 'Jasper van Leuven', 'Noah Stanford', 'Mit Patel', 'Anne-Marie Droste', 'Natalia Khosla, MD'];
  assert.deepEqual(people(same, 'yc'), [same, []]);
});

test('hiring ends with the startup; facts are shared between portfolios', () => {
  assert.equal(repairCompany(base({ isHiring: true, listed: false })).isHiring, false);
  assert.equal(repairCompany(base({ isHiring: true, status: 'inactive' })).isHiring, false);
  assert.equal(repairCompany(base({ isHiring: true })).isHiring, true);
  const [yc, ts, other] = finalizeCompanies([
    base({ isExit: true, status: 'acquired', social: { linkedin: 'https://linkedin.com/company/acme' }, extra: { country: 'France' } }),
    base({ source: 'techstars' }),
    base({ source: '500', status: 'active' }),
  ]);
  assert.deepEqual([ts.isExit, ts.status, ts.social.linkedin, ts.country], [true, 'acquired', 'https://linkedin.com/company/acme', yc.country]);
  assert.equal(!!other.isExit, false, 'a status of its own is not overruled');
});

const page = (props) => `<div id="app" data-page="${JSON.stringify({ props }).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></div>`;
const NOW = new Date('2026-12-22T10:00:00Z');

test('YC pages: profiles, founding year, partner, press and jobs', () => {
  const d = companyDetails(page({
    company: { name: 'Acme', linkedin_url: 'linkedin.com/company/Acme-AI/about', twitter_url: 'https://twitter.com/acme?s=20', cb_url: 'https://www.crunchbase.com/organization/acme', github_url: null, fb_url: 'https://facebook.com/', year_founded: 2019, primary_group_partner: { full_name: 'Jo  Doe' } },
    newsItems: [
      { title: 'Old', url: 'https://news.example/1', date: 'Jan 05, 2025' },
      { title: 'New & big', url: 'https://news.example/2?utm_source=yc&id=7', date: 'Aug 04, 2026' },
      { title: 'From the future', url: 'https://news.example/3', date: 'Aug 04, 2031' }, { title: '', url: 'x' },
    ],
    jobPostings: [{ title: 'Engineer', url: '/companies/acme/jobs/1-engineer', location: 'Remote', salaryRange: '$100K - $150K', skills: ['Go'], isIncomplete: false }, { title: 'Bad', url: 'https://evil.example/', isIncomplete: false }],
  }), { now: NOW });
  assert.deepEqual(d, {
    linkedin: 'https://www.linkedin.com/company/Acme-AI', twitter: 'https://x.com/acme', crunchbase: 'https://www.crunchbase.com/organization/acme', founded: 2019, partner: 'Jo Doe',
    news: [{ title: 'New & big', url: 'https://news.example/2?id=7', date: '2026-08-04' }, { title: 'Old', url: 'https://news.example/1', date: '2025-01-05' }],
    jobs: [{ title: 'Engineer', url: 'https://www.ycombinator.com/companies/acme/jobs/1-engineer', location: 'Remote', salary: '$100K - $150K', skills: ['Go'] }],
  });
  assert.equal(companyDetails('<html>nothing</html>'), null);
  assert.equal(profile('twitter', 'https://x.com/intent/post'), '');
  assert.equal(isoDate('Sept 9, 2024'), '2024-09-09');

  const c = { ...base({}), id: 'yc-acme', sourceUrl: 'https://www.ycombinator.com/companies/acme', social: { twitter: 'https://x.com/own' } };
  const pages = { acme: { checkedAt: '2026-12-20', ...d } };
  applyYcPages([c], pages, { now: NOW });
  assert.deepEqual([c.social.twitter, c.social.linkedin, c.founded, c.partner, c.openRoles, c.latestNews.date], ['https://x.com/own', d.linkedin, 2019, 'Jo Doe', 1, '2026-08-04']);
  const { jobs, news } = jobsAndNews([c], pages, { now: NOW });
  assert.deepEqual([jobs[0].startup, jobs[0].checked, news.length, news[0].company], ['yc-acme', '2026-12-20', 2, 'Acme']);
  // Jobs seen too long ago are not shown as open.
  applyYcPages([c], { acme: { ...pages.acme, checkedAt: '2026-11-01' } }, { now: NOW });
  assert.equal(c.openRoles, undefined);
});

test('a word typed twice is one word, a degree sign is one', () => {
  assert.equal(cleanText('Building the the machine economy for for startups and and SMBs'), 'Building the machine economy for startups and SMBs');
  assert.equal(cleanText('Stable at 4 &deg;C'), 'Stable at 4 °C');
  assert.equal(cleanText('All that that says is to top up a A-team'), 'All that that says is to top up a A-team');
});

test('a Facebook page known by its number keeps the number', () => {
  const { profile } = require('../src/sources/yc-pages');
  assert.equal(profile('facebook', 'https://www.facebook.com/profile.php?id=61586231414913'), 'https://www.facebook.com/profile.php?id=61586231414913');
  assert.equal(profile('facebook', 'https://www.facebook.com/profile.php?sk=about&id=615&x=1'), 'https://www.facebook.com/profile.php?id=615');
  assert.equal(profile('facebook', 'https://www.facebook.com/profile.php'), '');
  assert.equal(profile('facebook', 'https://facebook.com/acme/?ref=x'), 'https://www.facebook.com/acme');
});
