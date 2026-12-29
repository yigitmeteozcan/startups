const test = require('node:test');
const assert = require('node:assert/strict');
const { checkSite, checkWebsites, applyWebsites, pickSites, remember, robotsAllow, baseDomain, privateIp, publicUrl, belongs, sameStartup } = require('../src/websites');

const DAY = 86400000;
const NOW = Date.parse('2026-12-22T00:00:00Z');
const html = (body, head = '') => `<!doctype html><html><head><title>Acme</title>${head}</head><body>${body}${' '.repeat(50)}</body></html>`;

// A small web: { "https://acme.io/": Response-like | Error }.
function web(pages, { ip = '93.184.216.34' } = {}) {
  const seen = [];
  return {
    seen,
    lookup: async (host) => {
      if (!Object.keys(pages).some((u) => new URL(u).hostname === host)) throw Object.assign(new Error('no'), { code: 'ENOTFOUND' });
      return [ip];
    },
    fetchFn: async (url) => {
      seen.push(url);
      const p = pages[url];
      if (p instanceof Error) throw p;
      if (p === undefined) return new Response('', { status: 404, headers: { 'content-type': 'text/html' } });
      if (typeof p === 'string') return new Response(p, { status: 200, headers: { 'content-type': url.endsWith('robots.txt') ? 'text/plain' : 'text/html; charset=utf-8' } });
      return new Response(p.body || '', { status: p.status, headers: { 'content-type': 'text/html', ...(p.to ? { location: p.to } : {}) } });
    },
  };
}
const look = (pages, url = 'https://acme.io/', want = {}) => checkSite(url, { ...web(pages), want });
const company = (o) => ({ id: 'x-acme', source: 'ef', name: 'Acme', description: '', website: 'https://acme.io', social: {}, ...o });

test('an open website: profiles, general mailbox and description are read', async () => {
  const r = await look({
    'https://acme.io/': html(
      '<a href="https://www.linkedin.com/company/acme-robotics/?ref=x">in</a><a href="https://uk.linkedin.com/company/acme-robotics">in</a>' +
      '<a href="https://twitter.com/intent/tweet?text=1">share</a><a href="https://x.com/acmehq">X</a>' +
      '<a href="mailto:jane@acme.io">Jane</a><a href="mailto:Hello@acme.io?subject=Hi">Mail</a><a href="mailto:info@agency.com">Agency</a>',
      '<meta name="description" content="Robots &amp; arms for small factories.">'),
  }, undefined, { description: true });
  assert.deepEqual(r, { s: 'ok', li: 'https://www.linkedin.com/company/acme-robotics', x: 'https://x.com/acmehq', mail: 'hello@acme.io', d: 'Robots & arms for small factories.' });
});

test('two different LinkedIn pages, or only personal mail, tell us nothing', async () => {
  const r = await look({ 'https://acme.io/': html('<a href="https://linkedin.com/company/acme">a</a><a href="https://linkedin.com/company/agency">b</a><a href="mailto:jane.doe@acme.io">J</a>') });
  assert.deepEqual(r, { s: 'ok' });
});

const titled = (title) => html('x').replace('<title>Acme</title>', `<title>${title}</title>`);
test('moved, renamed, parked, closed, blocked and missing websites', async () => {
  assert.deepEqual(await look({ 'https://acme.io/': { status: 301, to: 'https://www.bigco.com/acme' }, 'https://www.bigco.com/acme': html('hi') }), { s: 'moved', to: 'bigco.com' });
  assert.deepEqual(await look({ 'https://acme.io/': { status: 302, to: 'https://acme.com/' }, 'https://acme.com/': html('hi') }), { s: 'ok', to: 'acme.com' });
  assert.deepEqual(await look({ 'https://acme.io/': { status: 302, to: '/en' }, 'https://acme.io/en': html('hi') }), { s: 'ok' });
  assert.equal((await look({ 'https://acme.io/': html('This domain is for sale!') })).s, 'parked');
  assert.equal((await look({ 'https://acme.io/': html('', '<meta name="description" content="Situs slot gacor hari ini">') })).s, 'parked');
  for (const taken of ['Eurogrand Casino – Das beste Online-Casino in Österreich', 'Real Money Pokies Online Australia 2026', 'Domain Intercepted by 301Domains', 'NameBright - Coming Soon', 'Top 8 Spy Apps', 'BOM88 - Link đăng nhập', 'Socolive - Trực tiếp bóng đá', 'Situs Game Online Terpercaya']) assert.equal((await look({ 'https://acme.io/': titled(taken) })).s, 'parked', taken);
  for (const blank of ['Hello World', 'My Blog – My WordPress Blog']) assert.equal((await look({ 'https://acme.io/': titled(blank) })).s, 'down', blank);
  for (const fine of ['Acme: fraud checks for casinos and banks', 'Hello World Coffee, a roaster', 'Acme Casino Nights: games for your event']) assert.equal((await look({ 'https://acme.io/': titled(fine) })).s, 'ok', fine);
  assert.equal((await look({ 'https://acme.io/': { status: 302, to: 'https://www.hugedomains.com/x' }, 'https://www.hugedomains.com/x': html('x') })).s, 'parked');
  // A long page that only mentions the words is a real company.
  assert.equal((await look({ 'https://acme.io/': html(`Find out if a domain is for sale. ${'word '.repeat(12000)}`) })).s, 'ok');
  assert.equal((await look({ 'https://acme.io/': { status: 403, body: 'no' } })).s, 'unknown');
  assert.equal((await look({ 'https://acme.io/': html('x').replace('Acme', 'Just a moment...') })).s, 'unknown');
  assert.equal((await look({ 'https://acme.io/': { status: 404, body: 'gone' } })).s, 'down');
  assert.equal((await look({ 'https://other.io/': html('x') })).s, 'down', 'no such domain');
  assert.equal((await look({ 'https://acme.io/': Object.assign(new Error('x'), { name: 'TimeoutError' }) })).s, 'unknown', 'slow is not down');
});

test('robots.txt is respected', async () => {
  const w = web({ 'https://acme.io/robots.txt': 'User-agent: *\nDisallow: /', 'https://acme.io/': html('x') });
  assert.deepEqual(await checkSite('https://acme.io/', w), { s: 'unknown', why: 'robots' });
  assert.deepEqual(w.seen, ['https://acme.io/robots.txt']);
  assert.equal(robotsAllow('User-agent: *\nDisallow: /admin\nDisallow:'), true);
  assert.equal(robotsAllow('User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /'), true);
  assert.equal(robotsAllow('User-agent: a\nUser-agent: *\nDisallow: /\nAllow: /$'), true);
  assert.equal(robotsAllow('User-agent: open-dataset-sync\nDisallow: /'), false);
});

test('only public addresses are opened, on every hop', async () => {
  for (const u of ['http://localhost/', 'http://127.0.0.1/', 'http://169.254.169.254/latest', 'http://[::1]/', 'ftp://acme.io/', 'https://acme.io:8080/', 'https://me:pw@acme.io/', 'http://db.internal/']) assert.equal(publicUrl(u), null, u);
  for (const ip of ['10.0.0.1', '172.20.1.1', '192.168.1.1', '169.254.169.254', '::1', 'fd00::1', '::ffff:10.0.0.1']) assert.equal(privateIp(ip), true, ip);
  assert.equal(privateIp('93.184.216.34'), false);
  const w = web({ 'https://acme.io/': { status: 302, to: 'http://169.254.169.254/' } });
  assert.equal((await checkSite('https://acme.io/', w)).s, 'unknown');
  assert.ok(!w.seen.some((u) => u.includes('169.254')));
  const inside = web({ 'https://acme.io/': html('x') }, { ip: '10.1.2.3' });
  assert.equal((await checkSite('https://acme.io/', inside)).s, 'unknown');
  assert.equal(inside.seen.length, 0);
});

test('a site is down only after failing twice, days apart', () => {
  const ok = { at: '2026-12-01', s: 'ok', li: 'https://www.linkedin.com/company/acme' };
  const first = remember(ok, { s: 'down', why: 'ENOTFOUND' }, NOW);
  assert.equal(first.s, 'ok');
  assert.equal(first.bad, '2026-12-22');
  assert.equal(remember(first, { s: 'down', why: 'ENOTFOUND' }, NOW + DAY / 2).s, 'ok');
  assert.equal(remember(first, { s: 'down', why: 'ENOTFOUND' }, NOW + 2 * DAY).s, 'down');
  assert.equal(remember(undefined, { s: 'down' }, NOW).s, 'unknown');
  const back = remember(first, { s: 'ok' }, NOW + 2 * DAY);
  assert.equal(back.bad, undefined);
  assert.equal(back.li, ok.li, 'a link seen before stays');
  assert.equal(remember(ok, { s: 'unknown', why: '403' }, NOW).s, 'ok', 'blocked today: the earlier answer stands');
});

test('failing sites first, then never checked, then the oldest', async () => {
  const list = ['a', 'b', 'c', 'd', 'e'].map((x) => company({ id: x, name: x, website: `https://${x}.io`, description: 'Makes things for people' }));
  list.push(company({ id: 'li', website: 'https://www.linkedin.com/company/x' }), company({ id: 'none', website: '' }));
  const state = { 'a.io': { at: '2026-12-01', s: 'ok' }, 'b.io': { at: '2026-11-20', s: 'ok' }, 'c.io': { at: '2026-12-19', s: 'ok', bad: '2026-12-19' }, 'd.io': { at: '2026-12-20', s: 'ok' } };
  assert.deepEqual(pickSites(list, state, { now: NOW }).map((s) => s.domain), ['c.io', 'e.io', 'd.io', 'b.io', 'a.io'], 'd.io: open, its country not read yet');
  const read = Object.fromEntries(Object.entries(state).map(([k, v]) => [k, { ...v, c: '', q: 1 }]));
  assert.deepEqual(pickSites(list, read, { now: NOW }).map((s) => s.domain), ['c.io', 'e.io', 'b.io', 'a.io']);
  const stats = await checkWebsites(list, state, { now: NOW, batch: 2, check: async () => ({ s: 'ok' }), log: () => {} });
  assert.equal(stats.checked, 2);
  assert.deepEqual([state['c.io'], state['e.io']], [{ at: '2026-12-22', s: 'ok' }, { at: '2026-12-22', s: 'ok' }]);
});

test('on the companies: blanks are filled, nothing is replaced', () => {
  const state = { 'acme.io': { at: '2026-12-22', s: 'ok', li: 'https://www.linkedin.com/company/acme-robotics', x: 'https://x.com/webagency', mail: 'info@acme.io', d: 'Robots for small factories, made in Izmir.' } };
  const run = (o) => { const c = company(o); applyWebsites([c], state); return c; };
  const c = run({});
  assert.equal(c.websiteStatus, 'ok');
  assert.equal(c.websiteCheckedAt, '2026-12-22');
  assert.equal(c.social.linkedin, 'https://www.linkedin.com/company/acme-robotics');
  assert.equal(c.social.twitter, undefined, 'the agency that built the site is not the startup');
  assert.equal(c.contactEmail, 'info@acme.io');
  assert.equal(c.description, 'Robots for small factories, made in Izmir.');
  assert.equal(run({ description: 'Robots for small fac...' }).description, 'Robots for small factories, made in Izmir.');
  assert.equal(run({ description: 'Something else entirely…' }).description, 'Something else entirely…');
  assert.equal(run({ description: 'We make robots.', social: { linkedin: 'https://linkedin.com/company/own' } }).social.linkedin, 'https://linkedin.com/company/own');
  // The state is gone (another website): so are the fields.
  applyWebsites([c], {});
  assert.equal('websiteStatus' in c || 'contactEmail' in c, false);
  // Betting sites and domain sellers are not a new address; a page on a shared service says nothing.
  for (const [to, want] of [['nhacaiuytin2027.com', 'parked'], ['m.ngsbahis562.com', 'parked'], ['dropcatch.com', 'parked'], ['cakhiatv.living', 'parked'], ['getcorral.com', 'parked'], ['github.com', undefined], ['accounts.google.com', undefined], ['microsoft.com', 'moved'], ['stillfront.com', 'moved']]) {
    const c = company({});
    applyWebsites([c], { 'acme.io': { at: '2026-12-22', s: 'moved', to } });
    assert.deepEqual([c.websiteStatus, c.websiteMovedTo], [want, want === 'moved' ? to : undefined], to);
  }
  const moved = company({});
  applyWebsites([moved], { 'acme.io': { at: '2026-12-22', s: 'moved', to: 'bigco.com', li: 'https://www.linkedin.com/company/acme' } });
  assert.deepEqual([moved.websiteStatus, moved.websiteMovedTo, moved.social.linkedin, moved.website], ['moved', 'bigco.com', undefined, 'https://acme.io']);
});

test('a new address of its own is not a sale', () => {
  const same = (name, website, to) => sameStartup(to, { name, website });
  for (const [n, w, to] of [['Certa', 'https://getcerta.com', 'certa.ai'], ['Zeno Power Systems', 'https://zenopowersystems.com', 'zenopower.com'], ['EMA', 'https://emaapp.co', 'emahealth.ai'], ['Wunder', 'https://wewunder.com', 'wunderpower.com']]) assert.equal(same(n, w, to), true, to);
  for (const [n, w, to] of [['Alyne', 'https://alyne.com', 'mitratech.com'], ['Cobalt', 'https://cobalt.pe', 'factset.com'], ['Tred', 'https://tred.com', 'autotrader.com'], ['Nagish', 'https://talknagish.com', 'rylo.com']]) assert.equal(same(n, w, to), false, to);
  const c = company({ name: 'Certa', website: 'https://getcerta.com' });
  applyWebsites([c], { 'getcerta.com': { at: '2026-12-22', s: 'moved', to: 'certa.ai', li: 'https://www.linkedin.com/company/certa' } });
  assert.deepEqual([c.websiteStatus, c.websiteMovedTo, c.social.linkedin], ['ok', 'certa.ai', 'https://www.linkedin.com/company/certa']);
});

test('names: base domains and whose profile it is', () => {
  assert.equal(baseDomain('www.shop.acme.co.uk'), 'acme.co.uk');
  assert.equal(baseDomain('app.acme.io'), 'acme.io');
  const c = { name: 'Acme Robotics', website: 'https://acmebots.com' };
  for (const [slug, yes] of [['acme', true], ['acmerobotics', true], ['acme-bots', true], ['webflow', false], ['studio-nine', false]]) assert.equal(belongs(`https://www.linkedin.com/company/${slug}`, c), yes, slug);
});

test('sites of startups without a text are visited first', () => {
  const co = (name, description) => ({ name, website: `https://${name}.com`, description, tags: [] });
  const { pickSites } = require('../src/websites');
  assert.deepEqual(pickSites([co('aaa', 'Makes things for people'), co('bbb', ''), co('ccc', 'Sells other things'), co('ddd', '')], {}, { batch: 3 }).map((s) => s.domain), ['bbb.com', 'ddd.com', 'aaa.com']);
});

test('the country a startup gives on its own page, and only a clear one', () => {
  const { placeOf } = require('../src/place');
  const c = (html) => { const p = placeOf(html); return p ? `${p.c}/${p.cf}` : ''; };
  const card = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
  assert.equal(c(card({ '@type': 'Organization', address: { addressCountry: 'US' } })), 'United States/ld');
  assert.equal(c(card({ '@graph': [{ '@type': 'Event', location: { address: { addressCountry: 'DE' } } }, { '@type': 'Organization', address: [{ addressCountry: { name: 'Canada' } }] }] })), 'Canada/ld', 'where its event is, is not where it is');
  assert.equal(c(card({ '@type': 'Organization', address: [{ addressCountry: 'US' }, { addressCountry: 'GB' }] })), '', 'two offices');
  assert.equal(c('<footer><p>548 Market St<br>San Francisco, CA 94104</p></footer>'), 'United States/addr');
  assert.equal(c('<p>MaRS Centre, Toronto, ON M5G 1L7</p>'), 'Canada/addr');
  assert.equal(c('<p>1 Poultry, London EC2R 8EJ</p>'), 'United Kingdom/addr');
  assert.equal(c('<p>Toronto, Canada</p>'), 'Canada/addr');
  assert.equal(c('<p>Toronto, Canada</p><p>Berlin, Germany</p>'), '');
  assert.equal(c('<p>San Juan, PR 00907</p>'), 'Puerto Rico/addr');
  const us = '<p>12 Main St, Boston, MA 02110</p>';
  assert.equal(c(us), 'United States/addr');
  for (const [more, why] of [['<p>Headquarters: Munich, Bavaria in Germany</p>', 'another country named'], ['<a href="tel:+33612345678">+33 6 12 34 56 78</a>', 'a French number']]) assert.equal(c(us + more), '', why);
  assert.equal(placeOf(us, 'acme.fr'), null, 'a French address on the web');
  assert.equal(placeOf(`<html lang="fr">${us}`), null);
  assert.equal(c(`${us}<p>${'We work with shops in Germany and make their returns easy, whatever they sell. '.repeat(3)}</p>`), 'United States/addr', 'a sentence about customers is no address');
  assert.equal(c('<p>We help farmers in Kenya, Canada and India grow more.</p>'), '');
  assert.equal(c('<p>Atlanta, Georgia</p>'), '');
  assert.equal(c('<p>Santa Fe, New Mexico</p>'), '');
  assert.equal(c('<p>Perth ABN 12 345 678 901</p>'), 'Australia/reg');
  assert.equal(c('<a href="tel:+442071234567">Call</a>'), 'United Kingdom/tel');
  assert.equal(c('<a href="tel:+14155551212">Call</a>'), '', 'the United States and Canada share +1');
  assert.equal(c('<a href="tel:+442071234567">a</a><a href="tel:+4930123456">b</a>'), '');
});

test('that country fills a blank, is marked, and goes again when the page no longer says it', () => {
  const { withoutLoans } = require('../src/twins');
  const state = { 'acme.io': { at: '2026-12-22', s: 'ok', c: 'Canada', cf: 'addr' } };
  const run = (o) => { const c = company(o); applyWebsites([c], state); return c; };
  const c = run({ country: '' });
  assert.deepEqual([c.country, c.countryVia], ['Canada', 'website']);
  const say = (more) => { const s = { source: 'x', id: 'x-b', name: 'B', website: 'https://b.io', country: '' }; applyWebsites([s], { 'b.io': { at: '2026-12-20', s: 'ok', ...more } }); return s.country || ''; };
  assert.deepEqual([say({ c: 'Singapore', cf: 'reg' }), say({ c: 'Singapore', cf: 'addr' }), say({ c: 'Japan', cf: 'tel', q: 1 }), say({ c: 'Japan', cf: 'tel' }), say({ c: 'Germany', cf: 'reg', q: 1 })], ['', 'Singapore', '', 'Japan', 'Germany'], 'registered in Singapore, or a phone number of the contact page: no proof');
  assert.deepEqual([run({ country: 'Turkey' }).country, run({ country: 'Turkey' }).countryVia], ['Turkey', undefined], 'the portfolio says it');
  assert.deepEqual([withoutLoans(c).country, withoutLoans(c).countryVia], ['', undefined]);
  assert.equal(remember(state['acme.io'], { s: 'ok', c: '' }, NOW).c, 'Canada', 'seen before stays');
});

test('an address somebody else has now, or one of the startup\'s own under another name', async () => {
  const { opensAt } = require('../src/websites');
  const { assignAlsoIn } = require('../src/finalize');
  const opens = opensAt({ 'lovys.fr': { s: 'ok', to: 'lovys.com' }, 'sold.io': { s: 'moved', to: 'bigbuyer.com' } });
  assert.equal(opens(company({ name: 'Lovys', website: 'https://lovys.fr' })), 'lovys.com');
  assert.ok(!opens(company({ name: 'Sold', website: 'https://sold.io' })), 'a buyer is another company');
  const two = [company({ id: 'a', source: 'yc', name: 'Lovys', website: 'https://lovys.fr' }), company({ id: 'b', source: '500', name: 'Lovys', website: 'https://www.lovys.com' })];
  assert.deepEqual(assignAlsoIn(two, opens).map((x) => (x.sameAs || []).join()), ['b', 'a']);
});

test('Wikidata fills blanks for the same website and name, says so, and is taken off again', () => {
  const { matchItems, applyWikidata, rowsOf } = require('../src/wikidata');
  const { withoutLoans } = require('../src/twins');
  const rows = rowsOf(`i,name,web,cc,born,li,cb
http://www.wikidata.org/entity/Q1,"Acme, Inc.",https://www.acme.io/en,TR,2019-01-01T00:00:00Z,acme-io,acme
http://www.wikidata.org/entity/Q1,"Acme, Inc.",https://www.acme.io/en,TR,2018-01-01T00:00:00Z,acme-io,acme
http://www.wikidata.org/entity/Q2,Big Parent,https://acme.io,US,1950-01-01T00:00:00Z,,big
http://www.wikidata.org/entity/Q3,Beta,https://beta.io,GB,2021-05-01T00:00:00Z,,
`);
  const list = [company({ id: 'a', name: 'Acme', website: 'https://acme.io', country: '' }), company({ id: 'b', name: 'Beta', website: 'https://beta.io', country: 'Germany', year: 2015 })];
  const sites = matchItems(rows, list);
  assert.deepEqual(sites, { 'acme.io': { q: 'Q1', name: 'Acme, Inc.', c: 'Turkey', li: 'acme-io', cb: 'acme' }, 'beta.io': { q: 'Q3', name: 'Beta', c: 'United Kingdom', y: 2021 } }, 'two founding years say nothing');
  applyWikidata(list, sites);
  assert.deepEqual([list[0].country, list[0].countryVia, list[0].wikidata, list[0].founded], ['Turkey', 'Wikidata', 'Q1', undefined]);
  assert.equal(list[0].social.crunchbase, 'https://www.crunchbase.com/organization/acme');
  assert.deepEqual([list[1].country, list[1].founded], ['Germany', undefined], 'the portfolio counts, and it joined years before');
  assert.equal(list[1].wikidata, undefined, 'founded six years after it joined: another company');
  assert.equal(withoutLoans(list[0]).country, '');
});

test('Wikidata: founders and the stock exchange, only for the company itself', () => {
  const { matchItems, applyWikidata } = require('../src/wikidata');
  const { withoutLoans } = require('../src/twins');
  const row = (q, name, web) => ({ i: `http://www.wikidata.org/entity/${q}`, name, web, cc: '', born: '', li: '', cb: '' });
  const at = (q, more) => ({ i: `http://www.wikidata.org/entity/${q}`, ...more });
  const list = [
    company({ id: 'a', name: 'Aurora', website: 'https://aurora.tech' }), company({ id: 'b', name: 'Lawson Entertainment', website: 'https://lawson.co.jp' }),
    company({ id: 'c', name: 'Fanu', website: 'https://fanu.co.jp' }), company({ id: 'd', name: 'Birdy', website: 'https://birdy.co', founders: [{ name: 'Ada Own' }] }),
  ];
  const sites = matchItems([row('Q1', 'Aurora Innovation', 'https://aurora.tech'), row('Q2', 'Lawson', 'https://lawson.co.jp'), row('Q3', 'Fanu', 'https://fanu.co.jp'), row('Q4', 'Birdy', 'https://birdy.co'), row('Q5', 'Birdy Canada', 'https://birdy.co')], list, {
    founders: [at('Q1', { founder: 'Chris Urmson' }), at('Q1', { founder: 'Sterling Anderson (engineer)' }), at('Q4', { founder: 'Someone Else' }), at('Q2', { founder: 'J. J. Lawson' })],
    exchanges: [at('Q1', { exchange: 'Nasdaq', ticker: 'AUR' }), at('Q2', { exchange: 'Tokyo Stock Exchange', ticker: '2651' }), at('Q3', { exchange: 'Tokyo Stock Exchange', ticker: '6954' }), at('Q4', { exchange: 'OTC Markets Group', ticker: 'BRDSQ' })],
  });
  assert.equal(sites['birdy.co'].q, 'Q4', 'two with this website: the one with the very name');
  assert.equal(sites['birdy.co'].x, undefined, 'over the counter is no listing');
  applyWikidata(list, sites);
  assert.deepEqual([list[0].status, list[0].stock, list[0].isExit, list[0].statusVia], ['public', 'Nasdaq: AUR', true, 'Wikidata']);
  assert.deepEqual(list[0].founders.map((f) => f.name), ['Chris Urmson', 'Sterling Anderson']);
  assert.deepEqual([list[1].status, list[1].isExit, (list[1].founders || []).length], [undefined, undefined, 0], 'a part of Lawson is not Lawson');
  assert.deepEqual([list[2].status, list[2].isExit], [undefined, true], 'Tokyo: an exit, it may have left the exchange since');
  assert.deepEqual(list[3].founders, [{ name: 'Ada Own' }], 'the portfolio counts');
  const back = withoutLoans(list[0]);
  assert.deepEqual([back.status, back.stock, back.isExit, back.founders], [undefined, undefined, false, []], 'read again every time');
});

test('the same answer again keeps the published day for four weeks', () => {
  const { remember, pickSites } = require('../src/websites');
  const d = (s) => Date.parse(`${s}T00:00:00Z`);
  const first = remember(null, { s: 'ok', d: 'Text' }, d('2026-12-01'));
  const again = remember(first, { s: 'ok' }, d('2026-12-15'));
  assert.deepEqual([again.at, again.n, again.d], ['2026-12-01', '2026-12-15', 'Text']);
  assert.equal(remember(again, { s: 'moved', to: 'x.io' }, d('2026-12-16')).at, '2026-12-16', 'something new');
  assert.equal(remember(again, { s: 'ok' }, d('2027-01-05')).at, '2027-01-05');
  assert.equal(remember(again, { s: 'ok' }, d('2027-01-05')).n, undefined);
  const list = [company({ id: 'a', website: 'https://acme.io', country: 'Turkey', description: 'Text' })];
  assert.equal(pickSites(list, { 'acme.io': { ...again, c: 'Turkey', pk: '', pv: 2, ja: '2026-12-15' } }, { now: d('2026-12-20'), refreshDays: 14 }).length, 0, 'counted from the last look');
  assert.equal(pickSites(list, { 'acme.io': { ...again, c: 'Turkey' } }, { now: d('2026-12-20'), refreshDays: 14 }).length, 1, 'its address was not read for a technopark yet');
});

test('an old http address is asked on https too, when it does not answer', async () => {
  const { checkEither } = require('../src/websites');
  const asked = [];
  const late = () => { throw Object.assign(new Error('late'), { name: 'TimeoutError', code: 23 }); };
  const opts = { lookup: async () => ['93.184.216.34'], fetchFn: async (url) => {
    asked.push(url);
    if (url.startsWith('http:')) return late();
    if (url.endsWith('/robots.txt')) return new Response('', { status: 404 });
    return new Response('<title>Acme</title><meta name="description" content="Acme builds robots for small farms.">', { headers: { 'content-type': 'text/html' } });
  } };
  const r = await checkEither('http://acme.io/', { ...opts, want: { description: true } });
  assert.equal(r.s, 'ok');
  assert.equal(r.d, 'Acme builds robots for small farms.');
  assert.deepEqual(asked, ['http://acme.io/robots.txt', 'http://acme.io/', 'https://acme.io/robots.txt', 'https://acme.io/']);
  const dead = await checkEither('http://acme.io/', { ...opts, fetchFn: late });
  assert.deepEqual([dead.s, dead.why], ['unknown', 'timeout'], 'and says so in words');
});

test('a page without a description: its title and first paragraph are kept', async () => {
  const { headline, firstWords } = require('../src/websites');
  assert.equal(headline('', 'Acme | Robots for small farms', ['acme']), 'Robots for small farms');
  assert.equal(headline('<meta property="og:title" content="Payment software for hotels - Beta">', 'Beta', ['beta']), 'Payment software for hotels');
  for (const t of ['Acme', 'Ana Sayfa - Helo Teknoloji Girişim A.Ş.', 'Home', 'Welcome to nginx', 'Acme Robots']) assert.equal(headline('', t, ['acme', 'helo']), '', t);
  assert.equal(firstWords('<header><p>Call us today and one of our friendly people will help you out with everything</p></header><p>We use cookies to give you the best experience on our website, please accept them.</p><p>Write to ada@acme.io or call +90 212 555 44 33 and we will answer you as soon as we can.</p><p>Acme builds <b>small robots</b> that pull weeds on organic farms in Turkey and Spain.</p>'),
    'Acme builds small robots that pull weeds on organic farms in Turkey and Spain.');
  const site = (s, more = {}) => ({ at: '2026-12-20', c: '', q: 1, ...s, ...more });
  const list = ['a', 'b', 'c', 'd'].map((x) => company({ id: x, name: x, website: `https://${x}.io`, description: '' }));
  const state = { 'a.io': site({ s: 'ok' }), 'b.io': site({ s: 'ok', h: '' }), 'c.io': site({ s: 'unknown', why: '23' }), 'd.io': site({ s: 'unknown', why: 'timeout' }) };
  assert.deepEqual(pickSites(list, state, { now: Date.parse('2026-12-23') }).map((s) => s.domain), ['a.io', 'c.io'], 'looked at again once');
});

test('where the home page names no place, the page with the address is opened: once, same site, and only if it may be', async () => {
  const { addressPage } = require('../src/websites');
  const home = html('<a href="/about">About</a><a class="x" href="/en/contact/">Write to us</a><a href="https://agency.com/contact">by Agency</a><a href="#contact">x</a>');
  assert.equal(addressPage(home, 'https://acme.io/'), 'https://acme.io/en/contact/');
  assert.equal(addressPage(html('<a href="https://www.acme.io/impressum.html">I</a><a href="/blog/contact-lenses">L</a>'), 'https://acme.io/'), 'https://www.acme.io/impressum.html');
  assert.equal(addressPage(html('<a href="/privacy">P</a><a href="mailto:contact@acme.io">M</a>'), 'https://acme.io/'), '');

  const contact = html('<p>548 Market St, San Francisco, CA 94104</p>');
  const pages = { 'https://acme.io/': home, 'https://acme.io/en/contact/': contact };
  assert.deepEqual(await look(pages, undefined, { place: true }), { s: 'ok', q: 1, c: 'United States', cf: 'addr' });
  // Not wanted, not opened.
  const w = web(pages);
  assert.deepEqual(await checkSite('https://acme.io/', w), { s: 'ok' });
  assert.deepEqual(w.seen, ['https://acme.io/robots.txt', 'https://acme.io/']);
  // Closed to programs, gone, or two countries: nothing is known.
  assert.deepEqual(await look({ ...pages, 'https://acme.io/robots.txt': 'User-agent: *\nDisallow: /en/' }, undefined, { place: true }), { s: 'ok', q: 1, c: '' });
  assert.deepEqual(await look({ 'https://acme.io/': home }, undefined, { place: true }), { s: 'ok', q: 1, c: '' });
  assert.deepEqual(await look({ ...pages, 'https://acme.io/en/contact/': html('<p>548 Market St, San Francisco, CA 94104</p><p>1 High St, London, UK</p>') }, undefined, { place: true }), { s: 'ok', q: 1, c: '' });
});

test('websites without a country are looked at once more, with the address page', () => {
  const c = (d, o) => company({ id: d, name: d, website: `https://${d}`, description: 'Makes things for people', ...o });
  const at = '2026-12-20';
  const state = { 'a.io': { at, s: 'ok', c: '' }, 'b.io': { at, s: 'ok', c: '', q: 1 }, 'c.io': { at, ja: at, s: 'ok' }, 'd.io': { at, s: 'moved', c: '', to: 'x.com' } };
  const picked = pickSites([c('a.io'), c('b.io'), c('c.io', { country: 'Turkey' }), c('d.io')], state, { batch: 100, now: NOW });
  assert.deepEqual(picked.map((s) => [s.domain, s.want.place]), [['c.io', true], ['a.io', true]], 'c.io: country known, a test of what we read');
});

test('the words of a betting page never become the text of a startup, the name alone says nothing', () => {
  const award = { title: 'Novel Membranes', agency: 'NASA', phase: 'Phase II', year: 2020 };
  const text = 'Working on “Novel Membranes” with a research award from NASA (Phase II, 2020).';
  const run = (description, r) => { const c = { id: 'x-a', source: 'x', name: 'Acme Fibers', website: 'https://acme.io', description, extra: { award } }; applyWebsites([c], { 'acme.io': { at: '2026-12-23', s: 'ok', ...r } }); return c; };
  const taken = run('bat365正版唯一官网', { t: 'bat·365(中文)在线平台官方网站', d: 'bat365正版唯一官网' });
  assert.deepEqual([taken.websiteStatus, taken.description], ['parked', text]);
  assert.equal(run('Compare crypto casino options', { t: 'Crypto Casino Singapore', d: 'Compare crypto casino options' }).description, text);
  assert.equal(run('Acme Fibers', { d: 'Acme Fibers' }).description, text);
  assert.equal(run('Acme Fibers', { d: 'Fibers for filters and sensors.' }).description, 'Fibers for filters and sensors.');
});

test('a site taken over by a casino, a poker room or a hacker is no longer the startup\'s', () => {
  const run = (r, description = 'Fibers for filters and sensors.', website = 'https://acme.io') => { const c = { id: 'x-a', source: 'x', name: 'Acme Fibers', website, description, extra: {} }; applyWebsites([c], { [website.slice(8)]: { at: '2026-12-24', s: 'ok', ...r } }); return c; };
  for (const t of ['Casinos online nuevos en España', 'Casino Sin Registro 2026', 'Kasyno internetowe | Polskie Kasyna', 'Mejores Casas de Apuestas Deportivas', 'Casino utan BankID 2026', 'Top UK Casinos Not on GamStop', 'Fast Withdrawal Casinos Australia', 'Брюгге купить Марихуану', 'HARGATOTO : Markas Pusat', 'MAHJONG333: Mengenal', 'KOIN148 ✗ Mengulik', 'HACKED BY SOMEBODY', 'Best Sweepstakes Casinos', 'Domain Registered at Safenames']) assert.equal(run({ t }).websiteStatus, 'parked', t);
  assert.equal(run({ x: 'https://x.com/vavada_eu' }).websiteStatus, 'parked', 'the account at the foot of the page');
  assert.equal(run({ x: 'https://x.com/acmefibers' }).websiteStatus, 'ok');
  for (const t of ['Sporttrade: a marketplace for sports betting', 'Clubs Poker, an online poker network', 'Mahjong Friends: a game for four', 'Toto, smart bathrooms']) assert.equal(run({ t }).websiteStatus, 'ok', t);
  for (const t of ['Your Website Title', 'Site ready', 'Welcome — Coming Soon']) assert.equal(run({ t }).websiteStatus, 'down', t);
  // The new owner's words, copied into the record before the site was found out.
  const theirs = 'Comprehensive insurance and health services for everybody in the country';
  assert.equal(run({ d: theirs }, theirs, 'https://resource-fiber.com').description, '');
});

test('a technopark company without a line: its about and product pages are read too, and no sentence with a person in it', async () => {
  const { checkEither } = require('../src/websites');
  const home = `<title>Mikro A.Ş.</title><nav><a href="/urunler/cip-1">MikroÇip 1</a><a href="/urunler">Ürünlerimiz</a><a href="/hakkimizda">Hakkımızda</a></nav>
    <p>Bu sitede çerez kullanıyoruz ve hizmet sunuyoruz.</p><p>Dr. Ada Kaya tarafından kurulan şirketimiz çip geliştirir.</p>`;
  const pages = { 'https://mikro.com.tr/': home, 'https://mikro.com.tr/hakkimizda': '<p>&Uuml;niversite hastaneleri i&ccedil;in test cihazları geliştiriyoruz. Bize info@mikro.com.tr adresinden yazın.</p>', 'https://mikro.com.tr/urunler/cip-1': '<h2>Tümör hücresi ayırma cihazı</h2>' };
  const seen = [];
  const opts = { lookup: async (host) => { if (host === 'mikro.org') throw Object.assign(new Error('x'), { code: 'ENOTFOUND' }); return ['93.184.216.34']; },
    fetchFn: async (url) => { seen.push(url); const page = pages[url.replace('www.mikro.org', 'mikro.com.tr')]; return page ? new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } }) : new Response('', { status: 404 }); } };
  const deep = { deep: true, names: ['mikro'] };
  const r = await checkSite('https://mikro.com.tr/', { ...opts, want: deep });
  assert.equal(r.a, 'Üniversite hastaneleri için test cihazları geliştiriyoruz. / Tümör hücresi ayırma cihazı');
  assert.equal(r.pr, 'MikroÇip 1');
  assert.equal(seen.length, 4, 'robots.txt, the home page and two more');
  // "www." is tried where only that one is set up; not for a startup we have a line for.
  assert.equal((await checkEither('https://mikro.org/', { ...opts, want: deep })).s, 'ok');
  assert.equal((await checkEither('https://mikro.org/', { ...opts, want: {} })).s, 'down');
  const list = [company({ id: 'm', name: 'm', website: 'https://m.io', description: '', atPark: true, noLine: true, country: 'Turkey' })];
  const at = (more) => ({ 'm.io': { at: '2026-12-20', ja: '2026-12-20', c: 'Turkey', h: '', f: 0, ...more } });
  const next = (more) => pickSites(list, at(more), { now: Date.parse('2026-12-23') }).length;
  assert.deepEqual([next({ s: 'ok' }), next({ s: 'ok', a: '', av: 2 }), next({ s: 'unknown', why: 'timeout' }), next({ s: 'unknown', why: 'timeout', tried: 1 })], [1, 0, 1, 0], 'read in depth once');
});

test('the technopark in the address of a Turkish company is read from its home page or its contact page', async () => {
  const home = '<title>Acme</title><p>We make robots.</p><a href="/iletisim">İletişim</a>';
  const contact = '<title>Acme</title><p>Çifte Havuzlar Mah. Yıldız Teknopark B1 Blok No: 12 Kat: 2 Esenler</p>';
  const r = await look({ 'https://acme.io/': home, 'https://acme.io/iletisim': contact }, 'https://acme.io/', { park: 'new' });
  assert.equal(r.pk, 'ytu');
  assert.equal((await look({ 'https://acme.io/': home }, 'https://acme.io/', { park: 'new' })).pk, '', 'looked, and none named');
  assert.equal((await look({ 'https://acme.io/': home })).pk, undefined, 'nobody asked');
  // A menu with other words for "contact", one drawn by a script, a page we were told of, and an address only search engines see.
  const read = async (pages, more = {}) => (await look(pages, 'https://acme.io/', { park: 'new', ...more })).pk;
  assert.equal(await read({ 'https://acme.io/': '<a href="/bize-ulasin">Bize ulaşın</a>', 'https://acme.io/bize-ulasin': contact }), 'ytu');
  assert.equal(await read({ 'https://acme.io/': '<title>Acme</title><div id="app"></div>', 'https://acme.io/iletisim': contact }), 'ytu');
  assert.equal(await read({ 'https://acme.io/': '<title>Acme</title>', 'https://acme.io/ofis-3': contact }, { at: 'https://acme.io/ofis-3' }), 'ytu');
  assert.equal(await read({ 'https://acme.io/': '<title>Acme</title><script type="application/ld+json">{"address":{"streetAddress":"Y\\u0131ld\\u0131z Teknopark B1 Blok No: 12","addressLocality":"Esenler"}}</script>' }), 'ytu');
  assert.equal((await look({ 'https://acme.io/': home, 'https://acme.io/iletisim': contact }, 'https://acme.io/', { park: 'known' })).pv, undefined);
});

test('a company asked about its technopark in an earlier way is asked again, once', () => {
  const list = [company({ id: 'm', name: 'm', website: 'https://m.io', atPark: true, newToParks: true, country: 'Turkey', description: 'We make robots.' })];
  const asked = (r) => pickSites(list, { 'm.io': { at: '2026-12-20', ja: '2026-12-20', c: 'Turkey', f: 0, nm: '', ...r } }, { now: Date.parse('2026-12-23') }).length;
  assert.deepEqual([asked({ s: 'ok', pk: '' }), asked({ s: 'ok', pk: '', pv: 2 }), asked({ s: 'ok', pk: 'ytu' }), asked({ s: 'unknown', why: 'timeout' }), asked({ s: 'unknown', why: 'timeout', pt: 2 }), asked({ s: 'ok', pk: '', pt: 2 })], [1, 0, 0, 1, 0, 0]);
});

test('a technopark company whose page is all boxes, or has no menu to follow, is still read', async () => {
  const want = { deep: true, description: true };
  const boxes = await look({ 'https://acme.io/': html('<div class="a"><div><span>Fabrikalar için titreşim ölçen <b>kablosuz sensörler</b> geliştiriyoruz.</span></div></div><div>Çerez politikamız ve tüm hizmet koşulları burada yer alır.</div>') }, 'https://acme.io/', want);
  assert.equal(boxes.a, 'Fabrikalar için titreşim ölçen kablosuz sensörler geliştiriyoruz.');
  assert.equal(boxes.av, undefined);
  const drawn = await look({ 'https://acme.io/': html('<div id="root"></div>'), 'https://acme.io/hakkimizda': html('<p>Hastaneler için görüntü analiz yazılımı geliştiriyoruz.</p>') }, 'https://acme.io/', want);
  assert.equal(drawn.a, 'Hastaneler için görüntü analiz yazılımı geliştiriyoruz.');
  const silent = await look({ 'https://acme.io/': html('<div id="root"></div>') }, 'https://acme.io/', want);
  assert.deepEqual([silent.a, silent.av], ['', 2]);
  const list = [{ id: '1', name: 'Acme', website: 'https://acme.io', country: 'Turkey', atPark: true, noLine: true, description: '' }];
  const was = (r) => pickSites(list, { 'acme.io': { at: '2026-12-20', ja: '2026-12-20', s: 'ok', h: '', f: 0, pk: '', ...r } }, { now: Date.parse('2026-12-24') }).length;
  assert.deepEqual([was({ a: '' }), was({ a: '', av: 2 }), was({ a: 'Text.' })], [1, 0, 0]);
});
