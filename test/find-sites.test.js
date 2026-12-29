'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { addresses, whose, findSite, findSites } = require('../src/find-sites');
const { withFound, updateTechnoparks, completeTechnoparks, asSites, joinSame } = require('../src/technoparks');
const { foundedIn, withoutNames, checkSite, pickSites, applyWebsites, belongs } = require('../src/websites');

const PARKS = new Map([['mersin', { id: 'mersin', name: 'Mersin Technoscope', city: 'Mersin' }], ['ankara', { id: 'ankara', name: 'Teknopark Ankara', city: 'Ankara' }], ['odtu', { id: 'odtu', name: 'ODTÜ Teknokent', city: 'Ankara' }]]);
const firm = (legalName, name, parks = ['mersin']) => ({ id: 'tp-x', name, legalName, parks });
const page = (title, body) => `<html><head><title>${title}</title><script>var x = "Zıpzıp Yazılım Ltd. Şti."</script></head><body>${body}</body></html>`;

test('find sites: the addresses a name could have, the likely ones first', () => {
  const list = addresses(firm('AYTECH İNOVASYON BİLİŞİM TEKNOLOJİLERİ SAN. VE TİC. LTD. ŞTİ.', 'Aytech İnovasyon'));
  assert.deepEqual(list.slice(0, 4), ['aytechinovasyon.com.tr', 'aytechinovasyon.com', 'aytech.com.tr', 'aytech.com']);
  assert.ok(list.includes('aytechbilisim.com.tr') && list.includes('aytechteknoloji.com') && list.length < 50);
  assert.deepEqual(addresses(firm('Bilişim Bilgisayar Ltd. Şti.', 'Bilişim Bilgisayar')), [], 'nothing of its own in the name');
});

test('find sites: the registered name on the page is the proof', () => {
  const c = firm('AYTECH İNOVASYON BİLİŞİM TEKNOLOJİLERİ SAN. VE TİC. LTD. ŞTİ.', 'Aytech İnovasyon');
  const is = (body, title = 'Aytech', x = c) => (whose(x, PARKS, page(title, body), title) || {}).by;
  assert.equal(is('<footer>© 2026 Aytech İnovasyon Bilişim Teknolojileri San. Tic. Ltd. Şti.</footer>'), 'name');
  assert.equal(is('AYTECH &#304;NOVASYON B&#304;L. TEK. A.Ş.'), 'name', 'shortened words and character codes');
  assert.equal(is('Aytech İnovasyon Bilişim Teknolojileri ile tanışın'), undefined, 'no legal form, so just a phrase');
  assert.equal(is('Aytech GmbH, Berlin'), undefined, 'another firm of that name');
  assert.equal(is('<!-- Aytech İnovasyon Bilişim Ltd. Şti. -->'), undefined, 'what nobody sees does not count');
});

test('find sites: a short or common name needs the park or the city too', () => {
  const c = firm('TOROS YAZILIM LTD. ŞTİ.', 'Toros Yazılım');
  const is = (body, x = c) => (whose(x, PARKS, page('Toros Yazılım', body), 'Toros Yazılım') || {}).by;
  assert.equal(is('Toros Yazılım Ltd. Şti. Adana'), undefined);
  assert.equal(is('Toros Yazılım Ltd. Şti. Çiftlikköy, Mersin'), 'name');
  assert.equal(is('Toros Yazılım Ltd. Şti. Ankara', firm(c.legalName, c.name, ['ankara'])), undefined, 'half the country is in Ankara');
  assert.equal(is('Toros Yazılım Ltd. Şti. Teknopark Ankara', firm(c.legalName, c.name, ['ankara'])), 'name');
});

test('find sites: a foreign form or a trade word next to the name is not enough', () => {
  const is = (c, title, body) => (whose(c, PARKS, page(title, body), title) || {}).by;
  const design = firm('Posıtıve Desıgn', 'Positive Design', ['ulutek']);
  assert.equal(is(design, 'Positive Design', 'Positive Design Co., Ltd. 2F Innovative Building, Seoul'), undefined);
  assert.equal(is(design, 'Positive Design', 'Positive Design Ltd., Ulutek Teknopark, Bursa'), 'name');
  const tusas = firm('TÜRK HAVACILIK VE UZAY SANAYİ ANONİM ŞİRKETİ', 'Türk Havacılık', ['antalya']);
  assert.equal(is(tusas, 'Aviation blog', 'Türk Havacılık ve Uzay Sanayii TUSAŞ tarafından geliştirilen uçak'), undefined, 'a page about it');
});

test('two lines that are one firm are joined at every rebuild, the old id shows the new one', () => {
  const line = (id, legalName, parks, website = '') => ({ id, name: legalName, legalName, parks, website, founded: null, team: null, sector: '', sectorFrom: '', incubator: false });
  const data = joinSame({ parks: [{ id: 'bilkent' }, { id: 'istanbul' }], companies: [line('tp-obss', 'OBSS', ['istanbul']), line('tp-obss-b', 'OBSS BİLİŞİM BİLGİSAYAR HİZMETLERİ DAN. SAN. VE TİC. A.Ş.', ['bilkent'], 'https://obss.com.tr'), line('tp-orka', 'Orka', ['istanbul']), line('tp-orka-b', 'Orka Bilgisayar', ['bilkent'])] });
  const by = Object.fromEntries(data.companies.map((c) => [c.id, c]));
  assert.equal(by['tp-obss'].mergedInto, 'tp-obss-b');
  assert.deepEqual(by['tp-obss-b'].parks, ['bilkent', 'istanbul']);
  assert.equal(by['tp-orka'].mergedInto || by['tp-orka-b'].mergedInto, undefined, 'a common word stays two');
  assert.deepEqual(data.parks.map((p) => p.companies), [2, 2]);
});

test('find sites: brand in the title and its own park on the page', () => {
  const c = firm('CREAMOBILE', 'Creamobile', ['odtu']);
  assert.equal(whose(c, PARKS, page('Creamobile | Apps', 'ODTÜ Teknokent, Ankara'), 'Creamobile | Apps').by, 'park');
  assert.equal(whose(c, PARKS, page('Creamobile | Apps', 'Bilkent Cyberpark'), 'Creamobile | Apps'), null, 'another park');
  assert.equal(whose(c, PARKS, page('Ice cream', 'ODTÜ Teknokent'), 'Ice cream'), null);
});

test('find sites: opens the contact page when only the name is on the first, skips sites for sale', async () => {
  const c = firm('GALERKİN MÜHENDİSLİK YAZILIM LTD. ŞTİ.', 'Galerkin Mühendislik');
  const site = {
    'https://galerkinmuhendislik.com.tr/': page('This domain is for sale', 'Galerkin Mühendislik Yazılım Ltd. Şti.'),
    'https://galerkin.com.tr/': page('Galerkin', 'Galerkin <a href="/iletisim">İletişim</a>'),
    'https://galerkin.com.tr/iletisim': page('Galerkin', 'Galerkin Mühendislik Yazılım Limited Şirketi'),
  };
  const asked = [];
  const opened = async (u) => { asked.push(u); return site[u] ? { url: u, html: site[u], rules: '' } : null; };
  const exists = async (h) => (Object.keys(site).some((u) => new URL(u).hostname === h) ? h : '');
  const hit = await findSite(c, PARKS, { exists, opened });
  assert.deepEqual([hit.url, hit.by], ['https://galerkin.com.tr/', 'name']);
  assert.equal(asked.length, 3);
  const maybe = [];
  assert.equal(await findSite(c, PARKS, { exists, maybe, opened: async (u) => (/iletisim/.test(u) ? null : opened(u)) }), null, 'no proof, no website');
  assert.deepEqual(maybe.map((m) => m[0]), ['https://galerkin.com.tr/'], 'kept for a person to read');
});

test('find sites: the whole name in the city of its park, on its own address', () => {
  const is = (c, body, host) => (whose(c, PARKS, page('Home', body), 'Home', host) || {}).by;
  const c = firm('MOBİSEM TEKNOLOJİ', 'Mobisem Teknoloji');
  assert.equal(is(c, 'Mobisem Teknoloji, Yenişehir / Mersin', 'www.mobisem.com.tr'), 'town');
  assert.equal(is(c, 'Mobisem Teknoloji, Yenişehir / Mersin', 'firmarehberi.com'), undefined, 'a directory');
  assert.equal(is(c, 'Mobisem Teknoloji, Bursa', 'mobisem.com.tr'), undefined, 'another city');
  assert.equal(is(c, 'Mobisem Teknoloji: Adana, Mersin, Konya, Bursa, Van, Hatay, Muğla', 'mobisem.com.tr'), undefined, 'every city at once');
  const two = firm('MOBİSEM TEKNOLOJİ', 'Mobisem Teknoloji', ['ankara']), three = firm('MOBİSEM GÖRÜNTÜ TEKNOLOJİLERİ', 'Mobisem Görüntü', ['ankara']);
  assert.equal(is(two, 'Mobisem Teknoloji, Ankara', 'mobisem.com.tr'), undefined, 'half the country is in Ankara');
  assert.equal(is(three, 'Mobisem Görüntü Teknolojileri, Çankaya / Ankara', 'mobisem.com.tr'), 'town');
});

test('find sites: a "no" from the earlier way is asked again, and so is a firm whose link is dead', async () => {
  const data = { parks: [...PARKS.values()], companies: [{ ...firm('A B', 'A'), id: '1' }, { ...firm('C D', 'C'), id: '2', website: 'https://dead.com' }, { ...firm('E F', 'E'), id: '3', website: 'https://alive.com' }] };
  const state = { 1: { at: '2026-12-23' } }, now = Date.parse('2026-12-24'), hit = { url: 'https://now.com/', by: 'name', said: 'c d ltd' };
  const gone = (c) => c.website === 'https://dead.com';
  assert.equal((await findSites(data, state, { now, gone, find: async (c) => (c.id === '2' ? hit : null) })).looked, 2);
  assert.equal(state[2].was, 'dead.com');
  assert.equal((await findSites(data, state, { now, gone, find: async () => null })).looked, 0);
  withFound(data, state);
  assert.deepEqual(data.companies.map((c) => c.website || ''), ['', 'https://now.com/', 'https://alive.com']);
});

test('find sites: asks once, remembers a no, and asks again after three months', async () => {
  const data = { parks: [...PARKS.values()], companies: [{ ...firm('A B', 'A'), id: '1' }, { ...firm('C D', 'C'), id: '2', website: 'https://c.com' }, { ...firm('E F', 'E'), id: '3', mergedInto: '1' }] };
  const state = {};
  const now = Date.parse('2026-12-23');
  assert.deepEqual(await findSites(data, state, { now, find: async () => null }), { looked: 1, found: 0, left: 0 });
  assert.deepEqual(state, { 1: { at: '2026-12-23', v: 3 } });
  assert.equal((await findSites(data, state, { now: now + 30 * 86400000, find: async () => ({ url: 'x' }) })).looked, 0);
  assert.equal((await findSites(data, state, { now: now + 91 * 86400000, find: async () => ({ url: 'https://a.com/', by: 'name', said: 'a b ltd' }) })).found, 1);
  assert.equal(state[1].url, 'https://a.com/');
});

test('found websites are filled in, marked, and taken back when the proof is gone', () => {
  const data = { companies: [{ id: '1', name: 'Aytech İnovasyon', legalName: 'Aytech İnovasyon Ltd. Şti.', parks: ['mersin'], website: '' }, { id: '2', name: 'C', legalName: 'C', parks: ['mersin'], website: 'https://c.com' }] };
  withFound(data, { 1: { url: 'https://aytech.com.tr/' }, 2: { url: 'https://other.com/' } });
  assert.deepEqual([data.companies[0].website, data.companies[0].websiteFrom, data.companies[0].name], ['https://aytech.com.tr/', 'search', 'Aytech']);
  assert.deepEqual([data.companies[1].website, data.companies[1].websiteFrom], ['https://c.com', undefined], 'the park knows better');
  withFound(data, {});
  assert.deepEqual([data.companies[0].website, data.companies[0].websiteFrom], ['', undefined]);
});

test('the year a company says it was founded in', () => {
  for (const [text, year] of [
    ['2014 yılında kurulan CnrSoft', 2014], ['Crs Soft was founded in October 2010 by engineers', 2010], ['2021 yılında Yıldız Teknopark’ta kurulmuştur', 2021], ['Kuruluş Yılı: 2012', 2012], ['Şirketimiz 2019’da kuruldu.', 2019],
    ['Agbiyo was founded in Ankara in 2019 to carry out research', 2019], ['was established at the university technopolis area in October 2014, in order to', 2014], ['20 yılı aşkın tecrübe ile 2020 Haziran ayında kurulan TyX', 2020], ['founded in Ankara by two engineers. In 2015', 0],
    ['1998’den bu yana savunma için', 0], ['accredited partner since 2005', 0], ['1981 yılında Avkan Eczanesi’nin kurulmasıyla', 0], ['2015 yılında kuruldu. 2018 yılında kurulan ikinci şirket', 0], ['1998 yılında Hacettepe Üniversitesi bünyesinde kurulan', 0], ['Founded in 2099', 0],
    ['Yönetim kurulunda yer alıyor. 2005’te kurulan Acme Ventures’ın kurucu ortağı', 0], ['2005’te kurulan Acme, Ankara’nın ilk yazılım firması', 2005],
    ['The agreement builds on a technical collaboration established in 2024 that joined both teams.', 0],
  ]) assert.equal(foundedIn(`<p>${text}</p>`), year, text);
});

test('technopark companies: founding year from the about page, contact address and profiles from the home page', async () => {
  const web = {
    'https://daka.com.tr/robots.txt': ['', 'text/plain'],
    'https://daka.com.tr/': ['<title>Daka</title><a href="/hakkimizda">x</a><a href="mailto:info@daka.com.tr">x</a><a href="mailto:ali.veli@daka.com.tr">x</a><a href="https://www.linkedin.com/company/daka-otomasyon">x</a><p>Daka makine üretir.</p>', 'text/html'],
    'https://daka.com.tr/hakkimizda': ['<p>2021 yılında kurulan Daka</p>', 'text/html'],
  };
  const fetchFn = async (u) => new Response(web[u] ? web[u][0] : '', { status: web[u] ? 200 : 404, headers: { 'content-type': web[u] ? web[u][1] : 'text/html' } });
  const r = await checkSite('https://daka.com.tr/', { want: { founded: true, names: ['daka'] }, fetchFn, lookup: async () => ['93.184.216.34'] });
  assert.deepEqual([r.s, r.f, r.mail], ['ok', 2021, 'info@daka.com.tr']);
  assert.match(r.fs, /2021/, 'with the words it came from');

  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'parks-'));
  fs.mkdirSync(path.join(root, 'data'));
  const line = { id: 'tp-daka', name: 'Daka Mühendislik', legalName: 'Daka Mühendislik Ltd. Şti.', parks: ['mersin'], sector: '', sectorFrom: '', website: 'https://daka.com.tr', founded: null, team: null, incubator: false, young: false, companyId: '', addedAt: '2026-12-20' };
  fs.writeFileSync(path.join(root, 'data', 'technoparks.json'), JSON.stringify({ checkedAt: '2026-12-23', parks: [...PARKS.values()], companies: [line] }));
  const daka = (sites) => completeTechnoparks(root, [], sites).companies.find((x) => x.id === 'tp-daka');
  const c = daka({ 'daka.com.tr': { at: '2026-12-23', ...r } });
  assert.deepEqual([c.founded, c.foundedFrom, c.young, c.contactEmail, c.linkedin], [2021, 'website', true, 'info@daka.com.tr', 'https://www.linkedin.com/company/daka-otomasyon']);
  const again = daka({ 'daka.com.tr': { at: '2026-12-23', s: 'ok', f: 0 } });
  assert.deepEqual([again.founded, again.foundedFrom, again.young, again.contactEmail], [null, undefined, false, undefined], 'what the site no longer says is not kept');
});

test('the words a founding year came from are kept without the names of people', () => {
  assert.equal(withoutNames('Daka 2014 yılında Ahmet Yılmaz ve Ayşe Kaya tarafından kurulan bir firmadır', ['daka']), 'Daka 2014 yılında … ve … tarafından kurulan bir firmadır');
  assert.equal(withoutNames('Founded in March 2019 by Jane Doe, Daka builds', ['daka']), 'Founded in March 2019 by … Daka builds');
  const site = [{ id: '1', name: 'Daka', website: 'https://daka.com', country: 'Turkey', description: 'x y z', atPark: true, social: {} }];
  const again = (r) => pickSites(site, { 'daka.com': { at: '2026-12-22', ja: '2026-12-22', s: 'ok', d: 'x', ...r } }, { now: Date.parse('2026-12-23') }).length;
  assert.deepEqual([again({ f: 2014 }), again({ f: 2014, fs: 'x' }), again({ f: 0 })], [1, 0, 0], 'a year without its words is read once more');
});

test('a server without a site is not an open website', async () => {
  const fetchFn = async (u) => new Response(/robots/.test(u) ? '' : '<title>Welcome to nginx!</title>', { headers: { 'content-type': /robots/.test(u) ? 'text/plain' : 'text/html' } });
  assert.deepEqual(await checkSite('https://a.com/', { fetchFn, lookup: async () => ['93.184.216.34'] }), { s: 'down', why: 'blank' });
  const list = [{ id: '1', name: 'A', website: 'https://a.com', social: {} }];
  applyWebsites(list, { 'a.com': { at: '2026-12-23', s: 'ok', t: 'Welcome to nginx!' } });
  assert.equal(list[0].websiteStatus, 'down', 'also for answers from before');
});

test('a LinkedIn page that starts with the one word that is the name', () => {
  const [c] = asSites({ companies: [{ id: '1', name: 'Hal Yazılım', website: 'https://halsoft.com' }] });
  assert.equal(c.core, 'hal');
  assert.equal(belongs('https://www.linkedin.com/company/hal-bilgi', c), true);
  assert.equal(belongs('https://www.linkedin.com/company/halil-usta', { ...c, website: 'https://x.com' }), true === false);
  assert.equal(asSites({ companies: [{ id: '1', name: 'Dijital Varlıklar', website: 'https://a.com' }] })[0].core, '', 'a common word is no name');
});

test('a park read again: what we found ourselves stays, still marked as found', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'parks-'));
  fs.mkdirSync(path.join(root, 'data'));
  const names = ['Daka Mühendislik Ltd. Şti.', 'Beko A.Ş.', 'Ceren A.Ş.', 'Deniz A.Ş.', 'Ege A.Ş.', 'Sisord', 'Sisord Teknoloji'];
  const parks = [{ id: 'mersin', name: 'M', city: 'Mersin', url: 'https://m.example', read: async () => names.map((legal) => ({ legal })) }];
  const found = { 'tp-daka-m-hendislik': { url: 'https://daka.com.tr/' } };
  const web = { 'daka.com.tr': { at: '2026-12-23', s: 'ok', f: 2015 } };
  const go = async (now) => { await updateTechnoparks({ rootDir: root, parks, wait: 0, log: () => {}, now: new Date(now), force: true }); return completeTechnoparks(root, [], web, [], found).companies; };
  const first = await go('2026-12-20'), second = await go('2026-12-27');
  for (const list of [first, second]) {
    const c = list.find((x) => x.id === 'tp-daka-m-hendislik');
    assert.deepEqual([c.website, c.websiteFrom, c.founded, c.foundedFrom], ['https://daka.com.tr/', 'search', 2015, 'website']);
    assert.equal(list.filter((x) => /^Sisord/.test(x.name)).length, 1, 'one firm, written twice');
  }
  names[0] = 'Daka Mühendislik Ltd. Şti.';
  parks[0].read = async () => names.map((legal) => ({ legal, site: /Daka/.test(legal) ? 'https://daka.com' : '', founded: /Daka/.test(legal) ? 2014 : null }));
  const c = (await go('2027-01-03')).find((x) => x.id === 'tp-daka-m-hendislik');
  assert.deepEqual([c.website, c.websiteFrom, c.founded, c.foundedFrom], ['https://daka.com', undefined, 2014, undefined], 'the park says it now');
});

test('the name a company uses on its own site is kept when the portfolio has another', () => {
  const { ownName } = require('../src/websites');
  const page = (title, meta = '') => ownName(`${meta}<title>${title}</title>`, title, 'www.life360.com', ['lready']);
  assert.equal(page('Family Locator | Life360'), 'Life360');
  assert.equal(page('Family app', '<meta property="og:site_name" content="Life360">'), 'Life360');
  assert.equal(page('Life360, once Lready'), '', 'the page knows our name');
  assert.equal(page('A family app'), '', 'no name, no guess');
  const [one] = pickSites([{ id: 'a', name: 'Lready', source: '500', website: 'https://life360.com', description: 'A family locator app.', country: 'United States' }], { 'life360.com': { at: '2026-12-20', s: 'ok' } }, { now: Date.parse('2026-12-23') });
  assert.deepEqual(one.want.called, ['lready']);
  assert.equal(pickSites([{ id: 'a', name: 'Life360', source: '500', website: 'https://life360.com', description: 'A family locator app.', country: 'United States' }], { 'life360.com': { at: '2026-12-20', s: 'ok', c: '' } }, { now: Date.parse('2026-12-23') }).length, 0);
});

test('a name whose park nobody knows: the brand in the title and the address of a park are enough', () => {
  const c = { id: 'ask-arvento', name: 'Kuzgun Robotik', legalName: 'Kuzgun Robotik', parks: [] };
  const at = '<p>Teknopark Bulvarı No:1/4A Pendik İstanbul 34906</p>';
  assert.equal(whose(c, new Map(), `<title>Kuzgun</title>${at}`, 'Kuzgun Robotics').by, 'park');
  assert.equal(whose(c, new Map(), `<title>Başka</title>${at}`, 'Başka'), null, 'another name');
  assert.equal(whose(c, new Map(), '<p>We visited a teknopark</p>', 'Kuzgun Robotics'), null, 'no address');
});
