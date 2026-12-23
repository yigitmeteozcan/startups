'use strict';
const test = require('node:test');
const assert = require('node:assert');
const W = require('../src/sources/worldwide');
const { gatherAll } = require('../src/sources');
const { repairCompany, dropSharedSocial } = require('../src/finalize');

test('record: the fields every source has, with the dataset’s own words for tags', () => {
  const c = W.record('era', { name: '  Acme  ', description: '—', website: 'acme.com', tags: ['', 'AI'], year: '2024', status: 'acquired', founders: [{ name: ' Ada  Lovelace ' }, { name: '' }], sourceUrl: 'https://x.test/' });
  assert.equal(c.name, 'Acme');
  assert.equal(c.description, '');
  assert.equal(c.year, 2024);
  assert.equal(c.isExit, true);
  assert.deepEqual(c.founders, [{ name: 'Ada Lovelace', role: '', linkedin: '' }]);
  assert.equal(W.record('era', { name: 'A', year: '24' }).year, '');
});

test('CDL: the list card and the lab streams', () => {
  const [c, ...rest] = W.parseCdlList(`<div class="unit"><a href="https://creativedestructionlab.com/companies/acme/"><img src="https://x.test/a.png"></a>
    <p class="companybio-location">Acme &amp; Co</p><p class="companybio-stream">Prime, Climate</p></div><div class="unit">no link</div>`);
  assert.equal(rest.length, 0);
  assert.equal(c.name, 'Acme & Co');
  assert.deepEqual(c.tags, ['Climate']);
});

test('StartX: medical startups are listed twice and kept once', () => {
  const logo = (name, url) => `<div class="logo"><a href="${url}" target="_blank"><img src="/a.png" alt="${name}"></a></div>`;
  const list = W.parseStartx(`${logo('Acme', '')}${logo('Other', 'https://other.com')}<h2>StartX Med Companies</h2>${logo('ACME', 'https://acme.com')}`);
  assert.deepEqual(list.map((c) => [c.name, c.website, c.tags]), [['Acme', 'https://acme.com', ['Health']], ['Other', 'https://other.com', []]]);
});

test('ERA: founders without titles or addresses, batch year, links', () => {
  const [c] = W.parseEra(`<article class="companies-cell"><h2 class="panel__headline">Acme</h2><span class="panel__category">Fintech</span><span class="panel__program">Winter 2024</span>
    <div class="panel__wysiwyg"><p>Payments for shops.</p><p>Founders: Ada Lovelace, PhD and Alan Turing</p><p>[email&nbsp;protected] a@b.co</p><a href="https://acme.com">Website</a><a href="https://www.linkedin.com/company/acme">LinkedIn</a></div></article>`);
  assert.deepEqual(c.founders.map((p) => p.name), ['Ada Lovelace', 'Alan Turing']);
  assert.equal(c.description, 'Payments for shops.');
  assert.equal(c.program, 'ERA Winter 2024');
  assert.equal(c.year, '2024');
  assert.equal(c.linkedin, 'https://www.linkedin.com/company/acme');
});

test('Seedcamp, Startup Wise Guys, Iterative, Baobab, Platanus', () => {
  const [s] = W.parseSeedcamp('<div class="company__item mix" data-x><a href="https://acme.com" class="company__item__link"><span class="company__item__name">Acme</span></a><span class="company__item__year">2019</span><div class="company__item__description__content">Pay.</div>');
  assert.deepEqual([s.name, s.website, s.year, s.description], ['Acme', 'https://acme.com', '2019', 'Pay.']);

  const details = JSON.stringify({ title: 'Acme', description: '<p>Pay.</p>', countryTitle: 'Estonia, Turkey', vertical: '<span>Fintech</span>', links: [{ title: 'Website', value: 'https://acme.com' }], 'info-items': [{ slug: 'batch', value: 'FinTech 2023' }, { slug: 'status', value: 'Exited' }, { slug: 'founders', value: 'Ada Lovelace & Alan Turing' }] });
  const [w] = W.parseWiseGuys(`<div data-details="${details.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></div><div data-details="{broken"></div>`);
  assert.deepEqual([w.name, w.country, w.year, w.status, w.founders.length, w.tags[0]], ['Acme', 'Estonia', '2023', 'acquired', 2, 'Fintech']);

  const card = (n) => `<div class="company-item w-dyn-item"><a href="https://${n}.com"><img src="https://x.test/a.png"><div><div class="company-name">${n}</div><div class="company-description">Does ${n}.</div></div></a></div>`;
  const it = W.parseIterative(`<h2>Summer 2024</h2>${card('acme')}<h2>Winter 2023</h2>${card('beta')}`);
  assert.deepEqual(it.map((c) => [c.name, c.year, c.description]), [['acme', '2024', 'Does acme.'], ['beta', '2023', 'Does beta.']]);

  const [b] = W.parseBaobab('x=[{name:"Acme \\"K\\"",description:"Trucks",country:"Kenya",sector:"Logistics",url:"https://acme.ke"}]');
  assert.deepEqual([b.name, b.country, b.website], ['Acme "K"', 'Kenya', 'https://acme.ke']);

  const [p] = W.parsePlatanus(`<x :companies="$filters.camelizeKeys([{&quot;name&quot;:&quot;Acme&quot;,&quot;slogan&quot;:&quot;Pay&quot;,&quot;webpage&quot;:&quot;https://acme.cl&quot;,&quot;batch&quot;:{&quot;name&quot;:&quot;Batch 2023-1&quot;}}])"></x>`);
  assert.deepEqual([p.name, p.description, p.program, p.year], ['Acme', 'Pay', 'Platanus 2023-1', '2023']);
  assert.deepEqual(W.parsePlatanus('<html></html>'), []);
});

test('J-Startup and Surge: country, cohort, and founders without the co-investors', () => {
  const [j] = W.parseJStartupList('<a href="/en/startups/1-acme.html" data-cats="Robotics, Mobility"><img src="/a.png"><p class="company-name">Acme</p>');
  assert.deepEqual([j.name, j.country], ['Acme', 'Japan']);
  const s = W.parseSurgePage(`<div>Surge 07</div><h1>Acme</h1><div>Founders</div><p class="text-weight-semibold">Ada Lovelace</p><div>Co-Investors</div><p class="text-weight-semibold">Big Fund</p><footer></footer>`);
  assert.deepEqual([s.name, s.program, s.founders.map((p) => p.name)], ['Acme', 'Surge 07', ['Ada Lovelace']]);
});

test('Astana Hub list: every startup has a name, a country and a source', () => {
  const { ASTANA_HUB } = require('../src/data/astana-hub');
  assert.ok(ASTANA_HUB.length > 100);
  for (const c of ASTANA_HUB) assert.ok(c.name && /^https:\/\//.test(c.sourceUrl), c.name);
});

test('sources are read side by side, and come back in the order asked for', async () => {
  const started = [];
  const one = (name, ms) => async () => { started.push(name); await new Promise((r) => setTimeout(r, ms)); return Array.from({ length: 12 }, (_, i) => ({ source: name, name: `${name} company ${i}`, website: `https://${name}${i}.com`, sourceUrl: `https://x.test/${name}/${i}` })); };
  const t = Date.now();
  const out = await gatherAll({ sources: ['a', 'b', 'c'], fetchers: { a: one('a', 120), b: one('b', 60), c: one('c', 1) }, committedFile: '/nowhere.json', onLog: () => {} });
  const list = Array.isArray(out) ? out : out.companies;
  assert.deepEqual([...new Set(list.map((c) => c.source))], ['a', 'b', 'c']);
  assert.ok(Date.now() - t < 175, 'did not wait for each other');
});

test('a link in the wrong field moves to the right one; a link everybody has is dropped', () => {
  const base = { source: 'era', name: 'Acme', website: 'https://www.linkedin.com/company/acme', tags: [], founders: [], social: { linkedin: '', twitter: 'https://www.notion.so', facebook: '', crunchbase: '' }, extra: {} };
  const c = repairCompany(structuredClone(base));
  assert.equal(c.social.linkedin, 'https://www.linkedin.com/company/acme');
  assert.equal(c.social.twitter, '');
  const many = ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => ({ name, social: { linkedin: 'https://www.linkedin.com/company/the-accelerator/' } }));
  dropSharedSocial(many);
  assert.ok(many.every((x) => !x.social.linkedin));
  const few = many.slice(0, 3).map((x) => ({ ...x, social: { linkedin: 'https://www.linkedin.com/company/one' } }));
  dropSharedSocial(few);
  assert.ok(few.every((x) => x.social.linkedin));
  // Three startups, one account, and one of them is called like it: it is that one's.
  const three = ['24Seven', 'DemystData', '1Trolley'].map((name) => ({ name, social: { twitter: 'https://twitter.com/demystdata' } }));
  dropSharedSocial(three);
  assert.deepEqual(three.map((x) => Boolean(x.social.twitter)), [false, true, false]);
});

test('Start-Up Chile, Village Global, Founders Factory', () => {
  const chile = W.parseChilePage(`<h1 class="hero-tertiary__title title-1">Loken </h1> <a class="hero-tertiary__link link" href="https://www.loken.cl/" target="_blank">x</a>
    <div class="hero-tertiary__mail"> <p>Founded by: Carlos Lucero, Pedro Lira and Daniel Godoy</p> </div>
    <div class="hero-tertiary__tag tag-text"> Build </div><div class="hero-tertiary__tag tag-text"> Developer and IT Tools </div><div class="hero-tertiary__tag tag-text"> Q.E.P.D </div>
    <div class="hero-tertiary__paragraph paragraph"><span>Orders between shops.</span> </div> <div class="hero-tertiary__stripe">`);
  assert.deepEqual([chile.website, chile.description, chile.program, chile.tags, chile.status], ['https://www.loken.cl/', 'Orders between shops.', 'Start-Up Chile Build', ['Developer and IT Tools'], 'inactive']);
  assert.deepEqual(chile.founders.map((f) => f.name), ['Carlos Lucero', 'Pedro Lira', 'Daniel Godoy']);

  const card = (name, what, tag, more = '') => `<div class="portfolio-card-logo-wrapper">${more}</div><div class="label text-color-secondary">${tag}</div><a href="https://${name}.ai" class="portfolio-card-link"><div class="h">${name}</div><div class="t">${what}</div></a>`;
  const village = W.parseVillage(`${card('fal', 'Media models', 'AI/ML')}<div class="label text-color-secondary">Founders</div><div class="text-regular font-weight-semibold">Burkay Gur</div>${card('airbase', 'Spend', 'Fintech', '<div>EXIT</div>')}${card('zora', 'Media', 'Consumer')}`);
  assert.deepEqual(village.map((c) => [c.name, c.website, c.status, c.tags, c.founders.map((f) => f.name)]), [['fal', 'https://fal.ai', '', ['AI/ML'], ['Burkay Gur']], ['airbase', 'https://airbase.ai', 'acquired', ['Fintech'], []], ['zora', 'https://zora.ai', '', ['Consumer'], []]]);

  const box = (name, text) => `<div><p class="tag">SaaS &amp; Enterprise</p></div><h3 class="n">${name}</h3><div><p>${text}</p></div><div><a href="https:///www.${name}.com/" title="${name}"><p class="v">Visit site</p></a></div>`;
  const factory = W.parseFactory(box('land', '(Acquired by Infinite Reality) 3D worlds') + box('fund', 'Europe’s leading university VC fund'));
  assert.deepEqual(factory.map((c) => [c.name, c.website, c.description, c.status, c.tags]), [['land', 'https://www.land.com/', '3D worlds', 'acquired', ['SaaS', 'Enterprise']]]);
});
