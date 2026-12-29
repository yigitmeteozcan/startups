const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const T = require('../src/technoparks');
const { nearby } = require('../src/near');
const { MAILBOX } = require('../src/websites');

test('technoparks: a registered name becomes a short one, and stays beside it', () => {
  const short = (legal, site) => T.entry('x', { legal, site }, '').name;
  assert.equal(short('DENTSOFT TEKNOLOJİ YAZILIM VE DANIŞMANLIK HİZMETLERİ A.Ş.', 'http://dentsoft.com.tr'), 'Dentsoft');
  assert.equal(short('ODEON YAZILIM VE TEKNOLOJİ A.Ş.'), 'Odeon Yazılım');
  assert.equal(short('3-D BİLİŞİM TEKNOLOJİLERİ DANIŞMANLIK VE TEKNİK SERVİS ANONİM ŞİRKETİ SARIYER ŞUBESİ'), '3-D Bilişim Teknolojileri');
  assert.equal(short('Skytech ROBOTIK TEKNOLOJILERI ANONIM SIRKETI'), 'Skytech Robotik Teknolojileri');
  assert.equal(short('Cypher Games'), 'Cypher Games');
  assert.equal(T.entry('x', { legal: 'ODEON YAZILIM VE TEKNOLOJİ A.Ş.' }, '').legalName, 'ODEON YAZILIM VE TEKNOLOJİ A.Ş.');
  // I can stand for ı or i: a word that could be either keeps its capitals.
  assert.equal(short('MARIBOTA ARGE VE İNOVASYON LTD. ŞTİ.'), 'MARIBOTA Arge');
  assert.equal(short('INNOBIOTA ARGE VE İNOVASYON LTD. ŞTİ.'), 'Innobiota Arge', 'read by hand');
  assert.equal(short('Türkiye Zeka Vakfı İktisadi İşletmesi'), 'Türkiye Zeka Vakfı');
  assert.equal(short('ÖRNEK ÜNİVERSİTESİ TEKNOLOJİ TRANSFER OFİSİ A.Ş.'), 'Örnek Üniversitesi Teknoloji Transfer Ofisi');
});

test('technoparks: people are left out', () => {
  assert.equal(T.withoutPeople('AHMET ÖRNEK'), '');
  assert.equal(T.withoutPeople('MEHMET ÖRNEK-DENEME YAZILIM'), 'DENEME YAZILIM');
  assert.equal(T.withoutPeople('DENEME BİLİŞİM AHMET ÖRNEK MEHMET ÖRNEK KOLLEKTİF ŞİRKETİ'), 'DENEME BİLİŞİM');
  assert.equal(T.withoutPeople('Uğur Yazılım'), 'Uğur Yazılım');
  assert.equal(T.withoutPeople('CAN ÖRNEK YAZILIM'), '', 'trades under their own name');
  assert.equal(T.withoutPeople('CAN ÖRNEK YAZILIM A.Ş.'), 'CAN ÖRNEK YAZILIM A.Ş.');
  // Registered under a person's name: the brand of the site is the name, unless that is the person again.
  assert.deepEqual([T.entry('x', { legal: 'AHMET ÖRNEK', site: 'http://www.kendoplay.com' }, '').name, T.entry('x', { legal: 'AHMET ÖRNEK', site: 'http://www.kendoplay.com' }, '').legalName], ['Kendoplay', 'Kendoplay']);
  assert.equal(T.entry('x', { legal: 'AHMET ÖRNEK', site: 'http://ornek.com' }, ''), null);
  assert.equal(T.entry('x', { legal: 'AHMET ÖRNEK' }, ''), null);
  assert.equal(T.withoutPeople('CAN TEKNOLOJİ A.Ş.'), 'CAN TEKNOLOJİ A.Ş.');
  const page = '<p class="font-semibold">Kuruluş Tarihi:</p> <p>27.03.2021</p><p>Çalışan Sayısı:</p> <p>9</p><p>Yönetici Adı Soyadı:</p> <p>Ahmet Örnek</p><p>Şirket Mail Adresi:</p><p>a@example.com</p>';
  assert.deepEqual(T.parse.ariPage(page), { founded: 2021, team: 9 });
});

test('technoparks: sector from the park, else from the registered name; only a site of its own counts', () => {
  assert.equal(T.sectorOf('Industrial Design Technologies'), '');
  assert.equal(T.sectorOf('Defense Industry Technologies'), 'Defence');
  assert.equal(T.sectorFromName('LEAN YAZILIM VE BİLİŞİM GIDA TARIM LTD. ŞTİ.'), 'Software');
  assert.equal(T.sectorFromName('KALLİ FİLM İNŞAAT SAĞLIK YAZILIM GIDA LTD. ŞTİ.'), '');
  assert.equal(T.sectorFromName('AVİXA İLAÇ SANAYİ A.Ş.'), 'Health & Biotech');
  assert.equal(T.sectorFromName('Bad Badger Games'), 'Games & Media');
  assert.equal(T.sectorFromName('YÖNPARK EĞİTİM DANIŞMANLIK YAZILIM LTD. ŞTİ.'), 'Software', '"training and consulting" is what every firm writes');
  assert.equal(T.sectorFromName('KROW Eğitim Teknolojileri'), 'Education');
  assert.equal(T.sectorFromName('LCW DİJİTAL TEKNOLOJİ GELİŞTİRME ARGE VE PAZARLAMA A.Ş.'), '');
  assert.equal(T.siteOf('http://https://www.fev.com/en/'), 'https://www.fev.com/en/');
  for (const x of ['', 'yok', 'info@acme.com', 'https://www.linkedin.com/company/acme', 'https://odtuteknokent.com.tr']) assert.equal(T.siteOf(x), '', x);
});

test('technoparks: the lists as the parks write them', () => {
  const row = (u, n) => `<h4 class="blog__title blog__title2"><a href="https://www.technoscope.com.tr/${u}/" title="${n}">${n}</a></h4>`;
  assert.deepEqual(T.parse.mersin(row('acme', 'Acme A.Ş.')), [{ page: 'https://www.technoscope.com.tr/acme/', legal: 'Acme A.Ş.' }]);
  const page = (links) => `<title>Acme Siber A.Ş.\n</title><a href="https://facebook.com/x">x</a><!-- /.page-title --><a href="https://www.technoscope.com.tr/b/">b</a>${links}<footer id="footer"><a href="https://agency.example.com">a</a>`;
  assert.equal(T.parse.mersinPage(page('<a href="http://www.acme.com.tr/">site</a>')).site, 'https://acme.com.tr');
  const sivas = T.parse.sivas('<a href="acme-yazilim-as" class="firma-page-card-link"> <div class="firma-page-card"> <div class="firma-page-title"> Acme Yazılım A.Ş. </div>');
  assert.deepEqual(sivas.map((c) => [c.page, c.legal.trim()]), [['https://www.cumhuriyetteknokent.com/acme-yazilim-as', 'Acme Yazılım A.Ş.']]);
  assert.equal(T.parse.sivasPage('<div class="firma-site-panel"> <div class="firma-section-title"> <h3> <a href="https://acme.com/" target="_blank"> Acme').site, 'https://acme.com/');
  assert.equal(T.parse.muglaPage('<h5 class="fw-bold">Website</h5> <h6 class="mb-0"><a target="_blank" rel="noopener" href="https://acme.com.tr">https://acme.com.tr</a></h6>').site, 'https://acme.com.tr');
  assert.equal(T.siteOf(T.parse.samsunPage('<a rel="nofollow" title="www.acme.com" target="_blank" href="www.acme.com">\n <i class="fa-solid fa-globe red-icon"></i>').site), 'https://www.acme.com');
  assert.equal(T.siteOf('http:///https://www.acme.com.tr'), 'https://www.acme.com.tr');
  assert.equal(T.parse.mersinPage(page('<a href="http://www.acme.com.tr/">site</a><a href="http://customer.com/">c</a>')).site, undefined);
  assert.equal(T.parse.mersinPage(page('<a href="http://customer.com/">c</a>')).site, undefined);
  assert.deepEqual(T.parse.bilisim(`<div class="ndr-grid-item" title='Acme'> <a class="firma_link" href="https://acme.com"> <h3>Acme</h3> </a> </div><div class="ndr-grid-item" title='Solo'> <div><h3>Solo</h3></div></div>`), [{ legal: 'Acme', site: 'https://acme.com' }, { legal: 'Solo', site: undefined }]);
  assert.deepEqual(T.parse.istanbul('<div class="item hideme kulucka nm_a"><div class="text"> <span>Acme</span> <i>Health Sciences Technologies</i></div></div>'), [{ legal: 'Acme', sector: 'Health Sciences Technologies', incubator: true }]);
  assert.deepEqual(T.parse.gosb('<a href="/firmalar/acme" class="company-list__card company-list__card--girisim-ofisi" ><h2>Acme</h2></a>'), [{ legal: 'Acme', page: '/firmalar/acme', incubator: true }]);
  const card = (a, name, sector) => `<a${a} target="_blank">\n <div class="e-bulletin-image-box style-1"><div class="thumb rel"><img src="/x.png" alt="x" /></div><div style="padding:10px">\n<h3 class="title" style="height:50px;">\n ${name}\n</h3>\n<p style="height:50px;">${sector}</p></div></div></a>`;
  assert.deepEqual(T.parse.bilkent(card('', '&#214;RNEK A.Ş.', '') + card(' href="http://acme.com.tr"', 'ACME LTD. ŞTİ.', 'Elektronik, İmalat Sanayi') + card(' href="http://x.edu.tr"', 'BİLKENT ÜNİVERSİTESİ (X)', '')), [{ legal: 'ÖRNEK A.Ş.', site: undefined, sector: '' }, { legal: 'ACME LTD. ŞTİ.', site: 'http://acme.com.tr', sector: 'Elektronik, İmalat Sanayi' }]);
  assert.deepEqual(T.parse.ytu('<a href="http://acme.com.tr" target="_blank"> <div class="service-block_six-inner"> <div class="service-block_six-text">ACME A.Ş.</div>'), [{ legal: 'ACME A.Ş.', site: 'http://acme.com.tr' }]);
});

test('technoparks: one firm in two parks is one line, firms of a group stay apart, nobody is lost', async () => {
  const e = (park, legal, site) => T.entry(park, { legal, site }, '2026-12-23');
  const list = T.together([e('a', 'MİLSOFT YAZILIM TEKNOLOJİLERİ A.Ş.', 'http://milsoft.com.tr'), e('b', 'Milsoft'), e('a', 'NEUTEC AR-GE A.Ş.', 'http://neutec.com.tr'), e('a', 'NEUTEC İLAÇ A.Ş.', 'http://neutec.com.tr')]);
  assert.deepEqual(list.map((c) => [c.name, c.parks]), [['Milsoft', ['a', 'b']], ['Neutec', ['a']], ['Neutec', ['a']]]);

  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'parks-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  let names = ['Aaa', 'Bbb', 'Ccc', 'Ddd', 'Eee', 'Fff'];
  const parks = [{ id: 'p', name: 'Park', city: 'Ankara', url: 'https://park.example/', read: async () => names.map((n) => ({ legal: n, site: `https://${n.toLowerCase()}.com` })) }];
  const run = (now) => T.updateTechnoparks({ rootDir, parks, wait: 0, log: () => {}, now: new Date(now), companies: [{ id: 'yc-aaa', website: 'https://www.aaa.com' }] });
  const first = await run('2026-12-01');
  assert.equal(first.companies[0].companyId, 'yc-aaa');
  names = names.slice(1);
  assert.equal((await run('2026-12-02')).checkedAt, '2026-12-01'); // every second day
  const later = await run('2026-12-10');
  assert.equal(later.companies.length, 6);
  assert.equal(later.companies.find((c) => c.name === 'Aaa').leftAt, '2026-12-10');
  assert.deepEqual(later.companies.map((c) => c.id), first.companies.map((c) => c.id));
  names = ['Bbb']; // a broken page is not an empty park
  assert.equal((await run('2026-12-20')).companies.filter((c) => !c.leftAt).length, 5);
});

test('technoparks: a firm found elsewhere stays when its park cannot be read, and that park is asked again the next day', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'parks-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const proof = { park: 'p', by: 'site', seen: '2026-12-01', url: 'https://zzz.com' };
  const line = (id, more) => ({ id: `tp-${id}`, name: id, legalName: id, parks: ['p'], sector: '', sectorFrom: '', website: `https://${id}.com`, founded: null, team: null, incubator: false, young: false, companyId: '', addedAt: '2026-12-01', ...more });
  const names = ['aaa', 'bbb', 'ccc', 'ddd', 'eee', 'fff'];
  fs.writeFileSync(path.join(rootDir, 'data', 'technoparks.json'), JSON.stringify({ checkedAt: '2026-12-01', parks: [{ id: 'p' }, { id: 'q' }], companies: [...names.map((n) => line(n)), line('zzz', { foundAt: [proof] })] }));
  let down = true, asked = 0;
  const parks = [
    { id: 'p', name: 'P', city: 'Ankara', url: 'https://p.example/', read: async () => { asked++; if (down) throw new Error('HTTP 503'); return names.map((n) => ({ legal: n, site: `https://${n}.com` })); } },
    { id: 'q', name: 'Q', city: 'Ankara', url: 'https://q.example/', read: async () => ['kkk', 'lll', 'mmm', 'nnn', 'ooo'].map((n) => ({ legal: n, site: `https://${n}.com` })) },
  ];
  const run = (now) => T.updateTechnoparks({ rootDir, parks, wait: 0, log: () => {}, now: new Date(now), companies: [] });
  const zzz = (data) => { const c = data.companies.find((x) => x.id === 'tp-zzz'); return [c.parks, c.foundAt, c.leftAt]; };
  const bad = await run('2026-12-05');
  assert.deepEqual(zzz(bad), [['p'], [proof], undefined]);
  assert.deepEqual(bad.parks.map((p) => p.readAt), ['2026-12-01', '2026-12-05']);
  down = false;
  const good = await run('2026-12-06');
  assert.deepEqual([asked, good.parks.map((p) => p.readAt)], [2, ['2026-12-06', '2026-12-05']]);
  assert.deepEqual(zzz(good), [['p'], [proof], undefined]);
  assert.equal(good.companies.filter((c) => c.leftAt).length, 0);
});

test('technoparks: never among the startups, and no personal details', () => {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'technoparks.json'), 'utf8'));
  assert.ok(data.companies.length > 2000);
  assert.equal(new Set(data.companies.map((c) => c.id)).size, data.companies.length);
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'all.json'), 'utf8'));
  const ids = new Set(all.map((c) => c.id));
  assert.ok(!all.some((c) => c.id.startsWith('tp-')));
  for (const c of data.companies) {
    assert.ok(!c.companyId || ids.has(c.companyId), c.id);
    // The one general address the company links on its own site, never a person's.
    if (c.contactEmail) assert.match(c.contactEmail, new RegExp(`^(${MAILBOX.join('|')})@[a-z0-9.-]+$`), c.id);
    assert.doesNotMatch(`${c.name} ${c.legalName} ${c.website} ${c.description || ''}`, /\w@\w|\+90/);
  }
});

test('near: the biggest rounds of the last two months, per country', () => {
  const now = Date.parse('2026-12-23');
  const r = (company, date, amountEur, country = 'Turkey') => ({ company, date, amountEur, country, investors: ['Fund'] });
  const near = nearby([{ id: 'a', name: 'A', country: 'Turkey' }], [r('Small', '2026-12-20', 1e6), r('Big', '2026-12-01', 9e6), r('Quiet', '2026-12-21', null), r('Old', '2026-01-01', 9e9), r('Only', '2026-12-20', 1e6, 'Malta')], now);
  assert.deepEqual(near.Turkey.latest.map((x) => x.company), ['Big', 'Small', 'Quiet']);
  assert.equal(near.Turkey.rounds, 4);
  assert.equal(near.Turkey.newest, '2026-12-21');
  assert.equal(near.Malta, undefined);
  // Nobody raised there lately: the newest startups stand in, so any country can be picked.
  const co = (n, year, more) => ({ id: `cn-${n}`, name: `C${n}`, country: 'China', year, website: `https://c${n}.cn`, description: 'x', ...more });
  const china = nearby([co(1, 2020), co(2, 2025), co(3, 2024, { status: 'inactive' }), co(4, 2023), co(5, 2022), co(6, 2021), { ...co(7, 2026), country: 'Cayman Islands' }], [], now).China;
  assert.deepEqual([china.rounds, china.startups, china.latest.length], [0, 6, 0]);
  assert.deepEqual(china.young.map((c) => c.id), ['cn-2', 'cn-4', 'cn-5', 'cn-6']);
});

test('technoparks: the company writes its own name best', () => {
  assert.equal(T.spelled('CORMIND', ['Yeni nesil yazılım: Cormind, kurumlara']), 'Cormind');
  assert.equal(T.spelled('Fiberlast', [undefined, "FiberLAST’ın lazerleri"]), 'FiberLAST');
  assert.equal(T.spelled('CORMIND', ['CORMIND is here', 'cormind.com']), 'CORMIND');
  assert.equal(T.spelled('Done İletişim', ['Done Iletisim']), 'Done İletişim');
  assert.equal(T.spelled('Hogo Games', ['Hogo makes games']), 'Hogo Games');
});

test('technoparks: a home page text without contact details', () => {
  assert.equal(T.aboutText('Yazılım Şirketi İstanbul +90 (212) 555 00 11 info@example.com.tr'), 'Yazılım Şirketi İstanbul');
  assert.equal(T.aboutText('0212 555 00 11 Acme'), 'Acme');
  assert.equal(T.aboutText('Web sitemiz yapım aşamasındadır.'), '');
  assert.equal(T.aboutText('35 yılı aşkın deneyim, 2024 yılında 500 müşteri'), '35 yılı aşkın deneyim, 2024 yılında 500 müşteri');
});

test('technoparks: a funding round only goes on the company with the same name', () => {
  const c = (id, name) => ({ id, name });
  const list = [c('1', 'Cormind'), c('2', 'Orbina Yazılım'), c('3', 'Apollo IOT'), c('4', 'Turan Teknoloji'), c('5', 'Neutec'), c('6', 'Neutec')];
  const r = (company, country = 'Turkey', date = '2026-01-01') => ({ company, country, date });
  const m = T.matchRounds(list, [r('CORMIND'), r('Cormind', 'Turkey', '2026-05-01'), r('Orbina'), r('Apollo'), r('Turan'), r('Neutec'), r('Cormind', 'France')]);
  assert.deepEqual([...m.keys()], ['1', '2']);
  assert.deepEqual(m.get('1').map((x) => x.date), ['2026-05-01', '2026-01-01']);
});

test('technoparks: a round also goes on the company with the same website', () => {
  const c = (id, website, more) => ({ id, website, ...more });
  const list = [c('1', 'https://www.acme.com.tr/tr'), c('2', 'https://group.com'), c('3', 'http://group.com'), c('4', ''), c('5', 'https://gone.com', { leftAt: '2026-01-01' })];
  const r = (url, companyId, date = '2026-01-01') => ({ url, companyId, date, company: 'Else' });
  const raisers = { a: { site: 'http://acme.com.tr' }, g: { site: 'https://group.com' }, x: { site: 'https://gone.com' }, n: {} };
  const m = T.bySite(list, [r('u1', 'a'), r('u2', 'a', '2026-05-01'), r('u3', 'g'), r('u4', 'x'), r('u5', 'n'), r('u6', 'none')], raisers, new Map());
  assert.deepEqual([...m].map(([id, l]) => [id, l.map((x) => x.url)]), [['1', ['u2', 'u1']]]);
  assert.equal(T.bySite(list, [r('u1', 'a')], raisers, new Map([['9', [r('u1', 'a')]]])).has('1'), false, 'a round matched by name stays where it is');
});

test('funding: a company sits where it says, and what the feed said stays', () => {
  const { loadFunding } = require('../src/funding');
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seats-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  fs.writeFileSync(path.join(rootDir, 'data', 'funding.json'), JSON.stringify([{ company: 'Fal.ai', country: 'Turkey', city: '' }, { company: 'Fal.ai', country: 'Germany', city: '' }, { company: 'Cormind', country: 'Turkey', city: 'Istanbul' }, { company: 'Acme', country: 'Ireland', city: 'Belfast' }, { company: 'Acme', country: 'Ireland', city: 'Dublin' }, { company: 'Light', country: 'Netherlands', city: 'Delft' }]));
  const [a, b, c, north, south, other] = loadFunding(rootDir).rounds;
  assert.deepEqual([a.country, a.city, a.listedCountry], ['United States', 'San Francisco', 'Turkey']);
  assert.equal(b.country, 'Germany');
  assert.equal(c.country, 'Turkey');
  assert.deepEqual([north.country, north.listedCountry, south.country, other.country], ['United Kingdom', 'Ireland', 'Ireland', 'Netherlands']);
  for (const s of require('../src/data/round-seats.json')) assert.ok(s.reason.length > 30, s.company);
});

test('funding: a fact read elsewhere counts only while the feed says what it said', () => {
  const { loadFunding } = require('../src/funding');
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'facts-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const f = require('../src/data/checked-rounds.json').facts.find((x) => x.company === 'HubX');
  const row = (amount) => ({ id: f.id, company: 'HubX', country: 'Turkey', city: 'Izmir', amount, currency: 'USD', amountEur: 1 });
  fs.writeFileSync(path.join(rootDir, 'data', 'funding.json'), JSON.stringify([row(75e6), row(60e6)]));
  const [a, b] = loadFunding(rootDir).rounds;
  assert.deepEqual([a.amount, a.listed.amount, a.checkedAt], [50e6, 75e6, f.url]);
  assert.deepEqual([b.amount, b.listed], [60e6, undefined]);
});

test('technoparks: a line in English for a Turkish page, nothing for an empty one, only while the page says the same', () => {
  const texts = { a: { was: 'Yapay zekâ ile', en: 'AI for farms.', sector: 'Food & Agriculture' }, b: { was: 'Welcome', drop: true } };
  assert.deepEqual(T.told('a', 'Yapay zekâ ile tarım', texts), { description: 'AI for farms.', descriptionOriginal: 'Yapay zekâ ile tarım' });
  assert.deepEqual(T.told('a', 'Yeni bir sayfa', texts), { description: 'AI for farms.', descriptionOriginal: 'Yeni bir sayfa' }, 'new words in Turkish: our English line stays');
  assert.deepEqual(T.told('a', 'Now we make pumps for the sea', texts), { description: 'Now we make pumps for the sea' }, 'new words in English are shown');
  assert.ok(T.inTurkish('Dental yazıcı ve reçine üretimi') && !T.inTurkish('Mühendislik software for the energy sector') && !T.inTurkish('Drones.'));
  assert.deepEqual(T.told('b', 'Welcome to our page', texts), {});
  assert.deepEqual(T.told('c', '', texts), {});
  assert.deepEqual(T.told('f', 'Home. Welcome', { f: { was: 'Home', drop: true, en: 'Makes pumps.' } }), { description: 'Makes pumps.' }, 'their words say nothing, ours do');
  assert.deepEqual(T.told('f', '', { f: { was: 'Home', en: 'Makes pumps.' } }), { description: 'Makes pumps.' }, 'the site does not open today');
  assert.deepEqual(T.told('f', '', { f: { was: 'Home', en: 'Makes pumps.', site: 'other' } }), {}, 'the site was somebody else’s');
  assert.deepEqual(T.told('d', 'Studio led by a person', { d: { was: 'Studio', en: 'Music studio.', alone: true } }), { description: 'Music studio.' });
  assert.deepEqual(T.told('e', '', { e: { en: 'Digital bank.' } }), { description: 'Digital bank.' }, 'a line of ours while the site says nothing');
  assert.deepEqual(T.told('e', 'We are a bank', { e: { en: 'Digital bank.' } }), { description: 'We are a bank' });
  assert.deepEqual(T.sectorToday({ id: 'a', sector: 'Software', sectorFrom: 'park' }, texts), { sector: 'Food & Agriculture', sectorFrom: 'website' });
  assert.deepEqual(T.sectorToday({ id: 'x', sector: 'Defence', sectorFrom: 'park' }, texts), {});
  assert.deepEqual(T.sectorToday({ id: 'x', legalName: 'ACME SİBER GÜVENLİK A.Ş.', sector: 'Software', sectorFrom: 'name' }, texts), { sector: 'Cyber Security', sectorFrom: 'name' });
  // The park files nearly everybody under "Software"; a clear field in the name says more.
  for (const [name, want] of [
    ['EPATİ SİBER GÜVENLİK TEKNOLOJİLERİ SAN. VE TİC. A.Ş.', 'Cyber Security'], ['LAVA LABS OYUN YAZILIM VE PAZARLAMA ANONİM ŞİRKETİ', 'Games & Media'], ['ASNAK LOJİSTİK TEKNOLOJİLERİ A.Ş.', 'Transport & Logistics'],
    ['ALTINOK ARGE AKILLI TARIM TEKNOLOJİLERİ LİMİTED ŞİRKETİ', 'Food & Agriculture'],
    ['MEDİTEK YAZILIM EĞİTİM VE DANIŞMANLIK LİMİTED ŞİRKETİ', ''], ['ÖZBİLEN SOLUTION EĞİTİM VE DANIŞMANLIK LTD. ŞTİ.', ''], ['MERİDYA MÜHENDİSLİK YAZILIM LTD. ŞTİ.', ''],
    ['LODOS YATIRIM ENERJİ İNŞAAT GIDA ANONİM ŞİRKETİ', ''], ['ZİRVE BİLGİ TEKNOLOJİLERİ MEDİKAL TURİZM LTD. ŞTİ.', ''],
  ]) assert.equal(T.clearField(name), want, name);
  assert.deepEqual(T.sectorToday({ id: 'x', legalName: 'ACME OYUN A.Ş.', sector: 'Software', sectorFrom: 'park' }, texts), { sector: 'Games & Media', sectorFrom: 'name' });
  assert.deepEqual(T.sectorToday({ id: 'x', legalName: 'ACME OYUN A.Ş.', sector: 'Software', sectorFrom: 'park', described: true }, texts), {}, 'its own page is read already');
});

test('technoparks: the lines written by hand are complete and carry no contact details', () => {
  const texts = require('../src/data/technopark-texts.json');
  const byHand = new Set(require('../src/data/turkey-by-hand.json').rounds.map((r) => r.url));
  const sectors = new Set(Object.values(texts).map((t) => t.sector).filter(Boolean));
  assert.ok(sectors.size < 20, [...sectors].join(', '));
  for (const [id, t] of Object.entries(texts)) {
    // Without `was` a line stands while the site says nothing; hiding a text always needs the text.
    assert.ok(t.was ? t.en || t.drop || t.sector || t.founded === 0 : !t.drop && (t.en || t.sector || t.name || t.founded !== undefined || t.site || t.deal || t.same), id);
    assert.ok(t.founded === undefined || t.founded === 0 || (Number.isInteger(t.founded) && t.founded > 1900 && t.founded <= 2026), id);
    // A website given by hand, and a line about a company whose own site says nothing, need the page that says so.
    assert.ok(!t.site || t.site === 'other' || (/^https?:\/\/[^\s/]+\.[a-z]{2,}(\/\S*)?$/.test(t.site) && t.src), id);
    // Plain http only for a page of the company's own site, where that is all it has.
    assert.ok(!t.src || ((/^https:\/\/\S+$/.test(t.src) || (/^http:\/\/\S+$/.test(t.src) && t.site && t.src.startsWith(`${t.site}/`))) && (t.en || t.site) && (t.site || (!t.was && !t.drop))), id); // with `site`, the page that gives the address
    assert.ok(!t.deal || /^https:\/\/funding\.tech\.eu\/deals\/[0-9A-F-]{36}$/.test(t.deal) || byHand.has(t.deal), id); // or a round looked up by hand
    assert.ok(!t.foundedSrc || (t.founded && /^https:\/\/\S+$/.test(t.foundedSrc)), id);
    assert.ok(!t.kind || ['institution', 'service'].includes(t.kind), id);
    if (t.en) assert.match(t.en, /^[^@]{5,170}[.!]$/, id);
    assert.doesNotMatch(t.en || '', /\+90|\b0\d{3} \d{3}/, id);
  }
});

test('technoparks: a website read by hand replaces a broken link of the park, and an empty page does not hide our line', () => {
  const notes = require('../src/data/technopark-texts.json');
  const [id, note] = Object.entries(notes).find(([, t]) => /^https:/.test(t.site || ''));
  const data = { companies: [{ id, name: 'Acme', legalName: 'ACME A.Ş.', website: 'http://acme.netacme.net', parks: ['ari'] }] };
  T.withFound(data, {});
  assert.equal(data.companies[0].website, note.site);
  const plain = Object.entries(notes).find(([, t]) => t.en && !t.was && !t.src)[0];
  assert.equal(T.told(plain, T.aboutText('Web sitemiz yapım aşamasındadır.', plain)).description, notes[plain].en);
});

test('technoparks: a line read elsewhere names the page it is from', () => {
  const texts = { 'tp-a': { en: 'Makes tea.', src: 'https://news.test/a' }, 'tp-b': { en: 'Makes tea.' } };
  assert.deepEqual(T.told('tp-a', 'Welcome to our home page', texts), { description: 'Makes tea.', source: 'https://news.test/a' });
  assert.deepEqual(T.told('tp-b', '', texts), { description: 'Makes tea.' });
  assert.deepEqual(T.told('tp-b', 'We make tea.', texts), { description: 'We make tea.' }, 'its own words come first');
});

test('technoparks: EU projects of a company, counted and added up', () => {
  const row = (id, date, o) => ({ id, date, title: `T ${date}`, project: 'P', programme: 'Horizon Europe', url: 'https://cordis.europa.eu/project/id/1', ...o });
  const by = T.euOf([row('tp-a', '2025-01-01', { amountEur: 100, leads: true }), row('tp-b', '2024-05-05', {}), row('tp-a', '2020-01-01', { amountEur: 50 })]);
  assert.deepEqual([by.get('tp-a').projects, by.get('tp-a').leads, by.get('tp-a').amountEur, by.get('tp-a').latest.date], [2, 1, 150, '2025-01-01']);
  assert.ok(!('amountEur' in by.get('tp-b')) && !('leads' in by.get('tp-b')));
});

test('technoparks: the five parks with a page for each company', () => {
  const P = T.parse;
  assert.deepEqual(P.ankara('<a class="company-card" href="/firma/deneme"><span></span><h3>DENEME YAZILIM</h3><p>Yazılım</p></a><a class="company-card" href="/firma/bio"><h3>BİO</h3><p>Mühendislik ve biyoteknoloji</p></a>'),
    [{ page: 'https://www.ankarateknokent.com/firma/deneme', legal: 'DENEME YAZILIM', sector: 'Yazılım' }, { page: 'https://www.ankarateknokent.com/firma/bio', legal: 'BİO', sector: '' }]);
  assert.equal(P.ankaraPage('<dt>Web sitesi</dt><dd><a href="http://www.deneme.com.tr">x</a></dd>').site, 'http://www.deneme.com.tr');
  assert.deepEqual(P.entertech('<a class="firmalar-popup" data-id="42"> <img src="x.png" alt="DENEME A.Ş."></a>'), [{ page: '42', legal: 'DENEME A.Ş.' }]);
  // The e-mail address and the phone number on that page are not read.
  assert.deepEqual(P.entertechPage('<p><strong>Kuruluş Yılı:</strong> 2021</p><p><strong>Faaliyet Alanı:</strong> Yapay Zeka, IoT</p><p><strong>Web Sitesi:</strong> <a>www.deneme.com</a></p><p><strong>E-posta:</strong> a@example.com</p>'),
    { site: 'www.deneme.com', founded: 2021, sector: 'yazılım' });
  assert.deepEqual(P.hacettepe('<div class="firma_adi"><a href="/tr/firma/deneme-1">DENEME</a></div>'), [{ page: 'https://www.hacettepeteknokent.com.tr/tr/firma/deneme-1', legal: 'DENEME' }]);
  assert.equal(P.hacettepePage('<i class="fa-arrow-pointer"></i> www.deneme.com</p>').site, 'www.deneme.com');
  assert.deepEqual(P.antalya('<h3 class="title">DENEME</h3> <p><a class="button" href="https://x.test/deneme">+</a></p>'), [{ legal: 'DENEME', page: 'https://x.test/deneme' }]);
  assert.equal(P.antalyaPage('<a href="https://park.test">park</a><div class="discus-content"><a href="https://deneme.com">x</a></div><div class="discus-photogallery"><a href="https://foto.test">').site, 'https://deneme.com');
  assert.equal(P.antalyaPage('<p>nothing</p>').site, undefined);
  assert.deepEqual(P.ulutek('<h5 class="firma-unvan"><a href="/firma/deneme">Deneme</a></h5>'), [{ page: 'https://ulutekpartnerim.com/firma/deneme', legal: 'Deneme' }]);
  assert.equal(P.ulutekPage('<a href="https://www.deneme.com" target="_blank"><i class="bi bi-globe"></i></a>').site, 'https://www.deneme.com');
});

test('technoparks: names in capitals, managers behind a dash, two firms of one group', () => {
  const short = (legal, site) => T.entry('x', { legal, site }, '').name;
  assert.equal(short('COILTECH'), 'Coiltech');
  assert.equal(short('MARIBOTA'), 'MARIBOTA', 'could be Marıbota');
  assert.equal(short('TALEWORLDS ENTERTAINMENT'), 'Taleworlds Entertainment');
  assert.equal(short('Dallmeıer'), 'Dallmeier');
  assert.equal(short('Işık Yazılım'), 'Işık Yazılım');
  assert.equal(short('HACETTEPE BİLİM MERKEZİ', 'http://www.hacettepe.edu.tr'), 'Hacettepe Bilim Merkezi');
  assert.equal(T.withoutPeople('3 DENEME TEKNOLOJİ A.Ş. / Mesut Örnek'), '3 DENEME TEKNOLOJİ A.Ş.');
  assert.equal(T.withoutPeople('Deneme - Mehmet Örnek'), 'Deneme');
  assert.equal(T.withoutPeople('- Rh Yazılım'), 'Rh Yazılım');
  assert.equal(T.withoutPeople('T.C. Deneme Kurumu'), '');
  const two = T.apart([{ name: 'Drampa', legalName: 'DRAMPA AI' }, { name: 'Drampa', legalName: 'DRAMPA GÖRSEL ANONİM ŞİRKETİ' }]);
  assert.deepEqual(two.map((c) => c.name), ['Drampa AI', 'Drampa Görsel']);
});

test('technoparks: a second reading keeps what is known, and one firm found under two ids did not leave', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'parks-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const file = path.join(rootDir, 'data', 'technoparks.json');
  const line = (id, name, legalName, park, website = '') => ({ id, name, legalName, parks: [park], sector: '', website, incubator: false, addedAt: '2026-12-01' });
  fs.writeFileSync(file, JSON.stringify({ checkedAt: '2026-12-01', parks: [], companies: [
    line('tp-airties', 'AirTies', 'AIRTIES KABLOSUZ İLETİŞİM SANAYİ VE DIŞ TİCARET A.Ş.', 'a', 'https://airties.com'),
    line('tp-ornekan', 'Örnekan', 'ÖRNEKAN', 'b'), line('tp-ornekan-savunma', 'Örnekan Savunma', 'ÖRNEKAN SAVUNMA SANAYİ A.Ş.', 'a', 'https://ornekan.com'),
    line('tp-can', 'Can Örnek Zıpla Yazılım', 'CAN ÖRNEK ZIPLA YAZILIM', 'a'),
    line('tp-orka', 'Orka', 'ORKA', 'b'), line('tp-orka-bilgisayar', 'Orka Bilgisayar', 'ORKA BİLGİSAYAR A.Ş.', 'a', 'https://orka.com')] }));
  const park = (id, list) => ({ id, name: id, city: 'Ankara', url: 'https://park.example/', read: async () => list.concat(['Aaa', 'Bbb', 'Ccc', 'Ddd', 'Eee'].map((n) => `${n} ${id}`)).map((legal) => ({ legal })) });
  const parks = [park('a', ['CAN ÖRNEK ZIPLA YAZILIM', 'AIRTIES KABLOSUZ İLETİŞİM SANAYİ VE DIŞ TİCARET A.Ş.', 'ÖRNEKAN SAVUNMA SANAYİ A.Ş.', 'ORKA BİLGİSAYAR A.Ş.']), park('b', ['ÖRNEKAN', 'ORKA'])];
  for (const now of ['2026-12-10', '2026-12-20']) {
    const { companies } = await T.updateTechnoparks({ rootDir, parks, wait: 0, log: () => {}, now: new Date(now) });
    const at = (id) => companies.find((c) => c.id === id);
    assert.equal(at('tp-airties').name, 'AirTies');
    assert.deepEqual([at('tp-can').leftAt, /örnek/i.test(JSON.stringify(at('tp-can').legalName + at('tp-can').name))], [undefined, false], 'the same line, without the name of the owner');
    assert.equal(at('tp-airties').website, 'https://airties.com');
    assert.deepEqual([at('tp-ornekan').mergedInto, at('tp-ornekan').leftAt], ['tp-ornekan-savunma', undefined]);
    assert.deepEqual(at('tp-ornekan-savunma').parks, ['a', 'b']);
    assert.deepEqual([at('tp-orka').parks, at('tp-orka').mergedInto, at('tp-orka-bilgisayar').parks], [['b'], undefined, ['a']], 'a short word is no proof');
  }
});

test('technoparks: an old firm in the incubator is not young, sales lines go, the funding record fills a missing field', () => {
  const T = require('../src/technoparks');
  assert.equal(Boolean(T.isYoung({ incubator: true, founded: 1992 }, '2026-12-23')), false);
  assert.equal(Boolean(T.isYoung({ incubator: true, founded: null }, '2026-12-23')), true);
  assert.equal(Boolean(T.isYoung({ incubator: false, founded: 2023 }, '2026-12-23')), true);
  assert.equal(T.aboutText('Robots for factories. Book a demo.'), 'Robots for factories.');
  assert.equal(T.aboutText('A game studio. Discover our team and our game.'), 'A game studio.');
  assert.equal(T.aboutText('A game studio. Discover Chained Wheels, our driving game.'), 'A game studio. Discover Chained Wheels, our driving game.');
  assert.equal(T.aboutText('Get started free'), 'Get started free', 'never the whole text');
  // Cut in the middle by the site or by us: the last whole sentence, or a sign that it goes on.
  assert.equal(T.whole('A crafting game studio from Istanbul since 2019. It will be on Steam in Early Access … Okumaya devam et "The game is'), 'A crafting game studio from Istanbul since 2019.');
  assert.equal(T.whole('We make games with small teams, and publish the games of our partner studios. Currently, we […]'), 'We make games with small teams, and publish the games of our partner studios.');
  assert.equal(T.whole('Voice AI for Enterprises'), 'Voice AI for Enterprises', 'a line without a full stop is whole');
  assert.equal(T.whole('Doing what is right for the Soldier, Sailor,'), 'Doing what is right for the Soldier, Sailor…');
  assert.match(T.whole('word '.repeat(79) + 'enduranc'), /word…$/);
  const about = 'Saha satış ve perakende uygulamaları yazılımı. Daha fazlası için bize';
  assert.equal(T.told('x', about, { x: { was: about.slice(0, 60), en: 'Software for field sales and retail.' } }).description, 'Software for field sales and retail.', 'our line still belongs to the page');
  assert.deepEqual(T.sectorOfRound({}, { sector: 'Software', sectorFrom: 'park' }, { sectors: ['Cleantech'] }), { sector: 'Energy & Climate', sectorFrom: 'funding' });
  assert.deepEqual(T.sectorOfRound({ sector: 'Aerospace', sectorFrom: 'website' }, {}, { sectors: ['Cleantech'] }), {});
  assert.deepEqual(T.sectorOfRound({}, { sector: 'Software', sectorFrom: 'website' }, { sectors: ['Fintech'] }), {});
});

test('the note on a park company: known facts, its field, and the question of its line of work', () => {
  const P = require('../docs/parknote');
  const c = { name: 'Cowbell', sector: 'Food & Agriculture', business: 'product', website: 'https://cowbell.example', description: 'Sensors that tell when dairy cows are ill.', founded: 2023, raised: { amountEur: 250000, date: '2026-03-02', stage: 'Seed' }, incubator: true };
  // Money from the EU is a fact of the note, with who led and when the last one was.
  const eu = { projects: 3, leads: 1, amountEur: 1200000, latest: { title: 'T', date: '2026-04-01', url: 'https://cordis.europa.eu/project/id/1' } };
  assert.ok(P.note({ ...c, eu }).why.includes('3 EU research projects with €1.2M of EU money, leading 1, the last one from Apr 2026'));
  assert.ok(P.note({ ...c, eu: { projects: 1, leads: 1, latest: eu.latest } }).why.includes('1 EU research project, as the leader, the last one from Apr 2026'));
  const market = { 'Food & Agriculture': { rounds: 7, mid: 900000, latest: [{ company: 'Cowbell', eur: 250000, date: '2026-03-02' }, { company: 'Farmco', eur: 2e6, date: '2026-01-02', url: 'https://x.example' }] } };
  const n = P.note(c, { parks: ['A', 'B'], market });
  assert.deepEqual(n.why, ['Raised €250K (Seed) in Mar 2026', 'Founded in 2023', 'In the park’s incubator', 'Offices in 2 parks: A and B']);
  assert.match(n.ask[0], /farmer pay every season/);
  assert.equal(n.ask.length, 1, 'the year is known');
  assert.deepEqual(n.field.latest.map((r) => r.company), ['Farmco'], 'not its own round');
  assert.match(n.text, /Market: 7 rounds in Food & Agriculture in Turkey in two years, the middle one €900K\. Last ones: Farmco €2M \(Jan 2026\)\./);
  assert.ok(!/undefined|null|NaN/.test(n.text));
  // Words inside other words: "design" is no signature, "machine learning" no school.
  const ask = (description, sector = 'Software', turkey = true) => P.ask({ description, sector, business: 'product', founded: 2020 }, turkey)[0];
  assert.doesNotMatch(ask('Designs software for ships.'), /certificates/);
  assert.doesNotMatch(ask('Machine learning for factories.'), /parent/);
  assert.match(ask('E-invoicing for shops.'), /tax office/);
  assert.doesNotMatch(ask('E-invoicing for shops.', 'Software', false), /tax office|TR:/);
  assert.deepEqual(P.ask({ business: 'large', description: 'Bank software.' }), []);
  assert.equal(P.full(c), true);
  for (const gap of ['website', 'description', 'sector']) assert.equal(P.full({ ...c, [gap]: '' }), false);
  assert.equal(P.full({ ...c, websiteStatus: 'down' }), false);
});

test('what a park company sells was read by hand: each one once, and all of them exist', () => {
  const lists = require('../src/data/technopark-business.json'), all = Object.values(lists).flat();
  assert.equal(new Set(all).size, all.length);
  const have = new Set(require('../data/technoparks.json').companies.map((c) => c.id));
  assert.deepEqual(all.filter((id) => !have.has(id)), []);
});

test('technoparks: the parks added in December 2026', () => {
  const P = T.parse;
  assert.deepEqual(P.marmaraUni('<h3>Acme Yazılım</h3> <p>ACME YAZILIM A.Ş.</p>'), [{ short: 'Acme Yazılım', legal: 'ACME YAZILIM A.Ş.' }]);
  assert.deepEqual(P.teknopol('<h2 class="g5shop__loop-product-title"><a href="/f">Acme A.Ş.</a></h2><li><strong>Firma Türü:</strong> Kuluçka Firması</li><li><strong>Kategori:</strong> Sağlık</li><li><strong>Telefon:</strong> +90 555 000 00 00</li><li><strong>Web Sitesi:</strong> <a href="https://acme.com">x</a></li>'), [{ legal: 'Acme A.Ş.', sector: ' Sağlık', site: 'https://acme.com', incubator: true }]);
  assert.deepEqual(P.asbu('<a   href="/acme-firmasi-12"> <img src="/a.png" alt="ACME A.Ş.">'), [{ legal: 'ACME A.Ş.' }]);
  assert.deepEqual(P.cankiri('{"data":[{"name":"Acme","sector":"Yazılım","category":"kulucka"}]}'), [{ legal: 'Acme', sector: 'Yazılım', incubator: true }]);
  assert.deepEqual(P.agropark('<tr><td><b>LOGO</b></td><td><b>FİRMALAR</b></td></tr><tr><td><img></td><td><a href="https://acme.com">Zamir T<span>eknoloji</span></a></td></tr>'), [{ legal: 'Zamir Teknoloji', site: 'https://acme.com' }]);
  assert.deepEqual(P.osmaniye('<h5 class="card-title">Acme</h5><a href="https://acme.com">Web</a>'), [{ legal: 'Acme', site: 'https://acme.com' }]);
  assert.deepEqual(P.itu1773('<article class="fk2-kart acilir" data-ara="Acme Acme Yazılım Ltd. Şti. ACME YAZILIM LİMİTED ŞİRKETİ Yazılım A.Ş."><h2 class="fk2-ad">Acme</h2><div class="fk2-alani">Yazılım ve yapay zekâ</div><a class="fk2-dgm" href="https://acme.com">Web</a></article><article class="fk2-kart" data-ara="Solo Yazılım"><h2 class="fk2-ad">Solo</h2></article>'), [{ legal: 'Acme Yazılım Ltd. Şti.', sector: 'Yazılım ve yapay zekâ', site: 'https://acme.com' }, { legal: 'Solo', sector: undefined, site: undefined }]);
  const hand = require('../src/data/parks-by-hand.json');
  for (const id of ['aksaray', 'gtu', 'gaosb', 'bogazici']) assert.ok(hand[id].split(';').every((x) => /^[^|]{2,}(\|[a-z0-9.-]+\.[a-z]{2,})?$/.test(x)), id);
});

test('technoparks: a person who trades alone is no line, a brand beside the name stays', () => {
  for (const x of ['CENGİZ ÇELİK', 'Gülseren Küçükkaya', 'Berat ANIK']) assert.equal(T.entry('konya', { legal: x }, 'x'), null, x);
  assert.equal(T.entry('konya', { legal: 'Filiz Altun - Gayettabi' }, 'x').name, 'Gayettabi');
  assert.equal(T.entry('konya', { legal: 'Rabia Meryem Yılmaz (Lumora)' }, 'x').name, 'Lumora');
  assert.equal(T.entry('konya', { legal: 'Rabia Meryem Yılmaz (Ryilmaz)' }, 'x'), null, 'only the name again');
  assert.equal(T.entry('sivas', { legal: 'Rabia Yılmaz Serbest Muhasebeci Mali Müşavir' }, 'x'), null);
  assert.equal(T.entry('bilkent', { legal: 'AYŞE CAN GÜNEŞ MÜHENDİSLİK ELEKTRİK İNŞAAT LTD. ŞTİ.' }, 'x').name, 'Güneş Mühendislik');
  assert.equal(T.entry('aydin', { legal: 'NOMAD REALMS YAZILIM &amp;amp;amp; OYUN' }, 'x').legalName, 'NOMAD REALMS YAZILIM & OYUN');
  assert.equal(T.entry('konya', { legal: 'Bayram Yazılım Ltd. Şti.' }, 'x').name, 'Bayram Yazılım');
});

test('technoparks: Kadir Has, one heading a company, other headings are none', () => {
  const h = (n, more) => `<h6 class="elementor-heading-title elementor-size-default">${n} </h6>${more}`;
  assert.deepEqual(T.parse.silivri(h('Acme Games', '<p>x</p><span>Detaylı Bilgi</span>') + h('İletişim', '<p>y</p>')), [{ legal: 'Acme Games' }]);
  assert.equal(T.entry('silivri', { legal: 'Meryem Bilginer-Brainy Tech' }, 'x').name, 'Brainy Tech');
});

test('technoparks: OSTİM, DEPARK, and the cards that were passed over before', () => {
  const P = T.parse;
  assert.deepEqual(P.ostim('<a href="https://ostimteknopark.com.tr/tr/company/firmalar-119/acme"><img><span class="title">ACME A.Ş.</span></a>'), [{ page: 'https://ostimteknopark.com.tr/tr/company/firmalar-119/acme', legal: 'ACME A.Ş.' }]);
  const contact = '<h3>İletişim Bilgileri</h3><ul><li><a target="_blank" href="tel:312"></a></li><li><a target="_blank" href="https://team@acme.com"></a></li><li><a target="_blank" href="https://acme.com"></a></li></ul>';
  assert.deepEqual(P.ostimPage(contact), { site: 'https://acme.com' });
  assert.deepEqual(P.depark('<div class="firma-card" data-sektor="yazılım, finans" data-websitesi="https://acme.com"><h3 class="firma-title">ACME A.Ş.</h3></div>'), [{ legal: 'ACME A.Ş.', sector: 'yazılım', site: 'https://acme.com' }]);
  assert.equal(P.osmaniye('<h6 class="card-title fw-semibold">Acme</h6>')[0].legal, 'Acme');
  assert.equal(P.medeniyet('<h3 class="premium-modal-box-modal-title">Acme A.Ş.</h3><p>Logo</p>')[0].legal, 'Acme A.Ş.');
  assert.equal(T.entry('ostim', { legal: 'ALİ VELİ ŞAHIS ŞİRKETİ' }, 'x'), null);
  assert.equal(T.entry('ulutek', { legal: 'Can Yılmaz FindPhoto' }, 'x').name, 'FindPhoto');
  assert.equal(T.entry('depark', { legal: 'TAMER AKÇAY VE ORTAKLARI BİLİŞİM SİSTEMLERİ KOLL. ŞTİ.' }, 'x'), null);
});

test('technoparks: Teknopark Ankara and ATAP, companies only', () => {
  const P = T.parse;
  const list = JSON.stringify({ data: [{ Unvan: 'ACME A.Ş.', FirmaEmail: 'ali@acme.com', Websitesi: 'http://acme.com', KurulusTarihi: '2017-11-03 00:00:00.000', AnaSektorTanimi_Id: 24, KuluckaBaslangicTarihi: '2017-11-13 00:00:00.000', KuluckaBitisTarihi: '2020-10-01 00:00:00.000' }] });
  assert.deepEqual(P.teknoparkAnkara(list, '{"data":[{"Id":24,"Adi":"Yazılım"}]}'), [{ legal: 'ACME A.Ş.', site: 'http://acme.com', sector: 'Yazılım', founded: 2017, incubator: false }]);
  const atap = JSON.stringify({ Items: [{ Name: 'Acme Robotics / Ali VELİ', Executive: 'Ali VELİ', Phone: '555', Email: 'ali@acme.com', Website: 'www.acme.com', EstablishedYear: 2026, Sector: 'TGB Firması', IsActive: true }] });
  assert.deepEqual(P.atap(atap), [{ legal: 'Acme Robotics', site: 'www.acme.com', founded: 2026, incubator: false }]);
  assert.equal(T.entry('atap', { legal: 'Deneme Test' }, 'x'), null);
  assert.equal(T.entry('atap', { legal: 'Seyid Fehmi DİLTEMİZ / SFD Mühendislik' }, 'x').name, 'SFD Mühendislik');
});

test('technoparks: a second list adds only what the first lacks, and both spellings of a firm are one', async () => {
  const card = (name) => `<h4>${name}</h4><p> Girişimin Kategorisi </p> <p>Yazılım</p>`;
  const more = T.parse.startupHouse(card('Add4 Med') + card('Acme Yazılım') + card('Port Aı'));
  assert.deepEqual(more.map((c) => c.legal), ['Add4 Med', 'Acme Yazılım', 'Port AI']);
  assert.deepEqual(T.withMore([{ legal: 'ADD4MED SAĞLIK TEKNOLOJİLERİ A.Ş.' }, { legal: 'ACME A.Ş.' }], more).map((c) => c.legal), ['ADD4MED SAĞLIK TEKNOLOJİLERİ A.Ş.', 'ACME A.Ş.', 'Port AI']);
  // Teknopark İstanbul: from the file, without asking the site; Turkish and English names are one firm.
  const list = await T.PARKS.find((p) => p.id === 'istanbul').read(() => { throw new Error('asked the site'); });
  assert.ok(list.length > 340);
  const both = T.together(['DASAL Havacılık Teknolojileri A.Ş.', 'DASAL Aerospace Technologies'].map((legal) => T.entry('istanbul', { legal }, 'x')));
  assert.equal(both.length, 1);
  assert.equal(T.entry('istanbul', { legal: 'Konsorsiyum' }, 'x'), null);
});

test('technoparks: a company its park does not list is added with the page that places it there', () => {
  const { foundFirms } = require('../src/park-found');
  const firms = [
    { park: 'ari', name: 'Acme Robotik A.Ş.', by: 'paper', seen: '2026-11-01', url: 'https://doi.org/10.1/x' },
    { park: 'ari', name: 'Orion Yazılım A.Ş.', by: 'eu', seen: '2026-10-01', url: 'https://cordis.europa.eu/' },
    { park: 'odtu', name: 'Lyra Enerji A.Ş.', by: 'member', site: 'https://lyra.test' },
    { park: 'odtu', name: 'Vega Medikal A.Ş.', by: 'member', site: 'https://vega.test' },
    { park: 'trabzon', name: 'Kraken Marine', by: 'paper', seen: '2026-11-01', url: 'https://doi.org/10.1/y' },
    { park: 'ari', name: 'Eski Yazılım A.Ş.', by: 'paper', seen: '2025-01-01', url: 'https://doi.org/10.1/z' },
    { park: 'ari', name: 'SSC Yazılım', by: 'paper', seen: '2026-11-01', url: 'https://doi.org/10.1/s' },
  ];
  const sites = { 'lyra.test': { s: 'ok', at: '2026-12-20', pk: 'odtu' }, 'vega.test': { s: 'ok', at: '2026-12-20', pk: '' }, 'nova.test': { s: 'ok', at: '2026-12-21', pk: 'ytu' } };
  const found = foundFirms(sites, [{ name: 'Nova', website: 'https://nova.test', country: 'Turkey' }, { name: 'Else', website: 'https://nova.test', country: 'Germany' }], firms);
  assert.deepEqual(found.map((f) => [f.legal, f.park, f.proof.by]), [['Acme Robotik A.Ş.', 'ari', 'paper'], ['Orion Yazılım A.Ş.', 'ari', 'eu'], ['Lyra Enerji A.Ş.', 'odtu', 'site'], ['Kraken Marine', 'trabzon', 'paper'], ['Eski Yazılım A.Ş.', 'ari', 'paper'], ['SSC Yazılım', 'ari', 'paper'], ['Nova', 'ytu', 'site']], 'one without a date waits for its own website');
  const data = { checkedAt: '2026-12-24', parks: ['ari', 'odtu', 'ytu'].map((id) => ({ id, name: id, country: 'Turkey', companies: 0 })), companies: [
    { id: 'tp-orion', name: 'Orion', legalName: 'ORİON YAZILIM ANONİM ŞİRKETİ', parks: ['ari'], website: '' },
    { id: 'tp-ssc', name: 'SSC Sistem Teknolojileri', legalName: 'SSC SİSTEM TEKNOLOJİLERİ', parks: ['ari'], website: '' },
    { id: 'tp-nova', name: 'Nova', legalName: 'NOVA A.Ş.', parks: ['odtu'], website: 'https://nova.test' },
    { id: 'tp-eski', name: 'Eski Yazılım', legalName: 'Eski Yazılım A.Ş.', parks: ['ari'], website: '', leftAt: '2026-06-01' },
  ] };
  const once = JSON.stringify(T.addFound(data, found));
  assert.equal(JSON.stringify(T.addFound(data, found)), once, 'a second time changes nothing');
  const by = (id) => data.companies.find((c) => c.id === id);
  assert.deepEqual(by('tp-acme-robotik').foundAt, [{ park: 'ari', by: 'paper', seen: '2026-11-01', url: 'https://doi.org/10.1/x' }]);
  assert.equal(by('tp-orion').foundAt, undefined, 'the park lists it');
  assert.equal(data.companies.filter((x) => /ssc/.test(x.id)).length, 1, 'the same brand in the same park is one company');
  assert.deepEqual([by('tp-nova').parks, by('tp-nova').foundAt.length], [['odtu', 'ytu'], 1], 'a second park');
  assert.equal(by('tp-eski').leftAt, '2026-06-01', 'an older page does not bring back what the park took off');
  assert.deepEqual(data.parks.filter((p) => p.partial && p.companies).map((p) => [p.id, p.companies]), [['trabzon', 1]]);
});

test('technoparks: every company added by hand has its proof, and nobody\'s name or contact is in it', () => {
  const { firms } = require('../src/data/technopark-found.json');
  const ids = new Set(T.PARKS.map((p) => p.id));
  for (const f of firms) {
    assert.ok(ids.has(f.park), f.name);
    assert.ok(['register', 'eu', 'paper', 'member', 'incubator', 'news', 'fair', 'site', 'store', 'linkedin'].includes(f.by), f.name);
    assert.ok(f.seen ? /^20\d\d-\d\d-\d\d$/.test(f.seen) && f.seen <= '2026-12-31' && /^https:/.test(f.url) : /^https?:\/\//.test(f.site), f.name);
    assert.deepEqual(Object.keys(f).filter((k) => !['park', 'name', 'by', 'seen', 'url', 'site'].includes(k)), [], f.name);
  }
  assert.equal(new Set(firms.map((f) => `${f.park}|${f.name}`)).size, firms.length);
});

test('technoparks: an address is read for its park, a mention of a park is not', () => {
  const { parksIn } = require('../src/park-address');
  for (const [text, want] of [
    ['Yıldız Teknik Üniversitesi Davutpaşa Kampüsü Teknopark B2 Blok No: 103 Esenler İstanbul', ['ytu']],
    ['Sanayi Mah. Teknopark Bulvarı No:1/4C Kat:2 Teknopark İstanbul Pendik 34906', ['istanbul']],
    ['İTÜ ARI-3 Teknokent Kat 7 No 703 Maslak Sarıyer', ['ari']],
    ['Üniversiteler Mah. Beytepe Lodumlu Köy Yolu Cad. Bilkent Cyberpark Tepe Binası Kat:4 No:5', ['bilkent']],
    ['Mustafa Kemal Mah. Dumlupınar Bulvarı No:280 G Teknokent C Kapısı Kat:4 Çankaya', ['odtu']],
    ['BÜDOTEK Teknopark, Dudullu OSB DES 2. Cadde No:8 Zemin Kat Ümraniye', ['budotek']],
    ['Dicle Üniversitesi Kampüsü Teknokent A Blok No: 12 Sur Diyarbakır', ['dicle']],
    ['Osmanbey Kampüsü Teknokent B Blok Kat: 1 No: 8 Haliliye Şanlıurfa', ['sanliurfa']],
    ['Dicle Cad. No: 4 Teknopark İzmir A8 Blok Urla', ['izmir']],
    ['Bahçelievler Mah. Dr. Cevdet Kara Cad. No: 35/E İç Kapı No: B22 Gölbaşı Ankara', ['ankara']],
    ['Akademi Mah. Gürbulut Sk. No: 67 Selçuklu Konya', ['konya']],
    ['Erzene Mah. Ankara Cad. No:172/67 Bornova İzmir', ['ege']],
    ['Kandilli Mah. Rasathane Cad. No: 104/13 İç Kapı No: 2 Üsküdar', ['bogazici']],
    ['Kınıklı Mah. Hüseyin Yılmaz Cad. No: 67 Pamukkale Denizli', ['pamukkale']],
    ['Dudullu OSB DES 2. Cadde No:81 Ümraniye', []],
    ['Cumhuriyet Mah. Ankara Cad. No:172/67 Kartal İstanbul', []],
    ['Akademi Mah. Gürbulut Sk. No: 675 Selçuklu Konya', []],
    ['We are a member of the ODTÜ Teknokent family and proud of it.', []],
    ['Büyükdere Cad. No: 12 Kat: 3 Levent İstanbul', []],
  ]) assert.deepEqual(parksIn(text), want, text);
});

test('a page that is parked, unfinished or only a greeting says nothing about the company', () => {
  const { aboutText } = require('../src/technoparks');
  for (const text of ['{0} Alan adının premium park sayfasına göz atın.', 'This domain has expired. If you owned this domain, contact us.', 'Porto - Responsive HTML5 Template', 'This is the homepage of the website', 'Noda Bilişim Teknolojilerine Hoş Geldiniz.']) assert.equal(aboutText(text, 'tp-x'), '', text);
  assert.match(aboutText('Akıllı sera sistemleri üretiyoruz.', 'tp-x'), /sera/);
});

test('the spelling of a name taken from a page leaves its marks and dashes behind', () => {
  const { spelled } = require('../src/technoparks');
  assert.equal(spelled('AMEZAY', ['Amezay™ builds tools']), 'Amezay');
  assert.equal(spelled('Stream Delta', ['StreamDelta - Advanced IT']), 'Stream Delta');
});

test('no advert for betting or drugs in the text of a park company', () => {
  const { companies } = require('../data/technoparks.json');
  const advert = /bukmach|\bbahis|\bcasino|superbet|güncel giriş|\bcialis\b|viagra|казин|ставк|купить/i;
  for (const c of companies) assert.ok(!advert.test(`${c.description || ''} ${c.descriptionOriginal || ''}`), c.id);
});

test('no phone number, e-mail or street address in the text of a park company in Turkey', () => {
  const { companies } = require('../data/technoparks.json');
  const contact = /[\w.+-]+@[\w-]+\.\w|(?:^|\D)0 ?\(?[2-58]\d\d\)?[ -]?\d{3}[ -]?\d|\b(?:Mah|Cad|Sok)\..{0,40}No ?[:.] ?\d/;
  for (const c of companies) if (!c.parks.some((p) => p.startsWith('us-'))) assert.ok(!contact.test(`${c.description || ''} ## ${c.descriptionOriginal || ''}`), c.id);
});

test('technoparks: a company from an open register counts only once its own website gives an address in a park', () => {
  const { foundFirms, waiting, candidates } = require('../src/park-found');
  const ask = [['Pusula Yazılım A.Ş.'], ['Deniz Robotik A.Ş.', 'https://deniz.test'], ['Ova Kimya A.Ş.', 'https://ova.test']];
  assert.deepEqual(waiting({}, [], ask).map((f) => f.website), ['https://deniz.test', 'https://ova.test'], 'no website, nothing to ask');
  const sites = { [candidates({}, ask)[0].id]: { at: '2026-12-24', url: 'https://pusula.test/', by: 'name' } };
  assert.equal(waiting(sites, [], ask).length, 3);
  const said = { 'pusula.test': { s: 'ok', at: '2026-12-24', pk: 'ytu' }, 'deniz.test': { s: 'ok', at: '2026-12-24' }, 'ova.test': { s: 'down', at: '2026-12-24', pk: 'ari' } };
  assert.deepEqual(foundFirms(said, [], [], sites, ask), [{ park: 'ytu', legal: 'Pusula Yazılım A.Ş.', site: 'https://pusula.test/', proof: { park: 'ytu', by: 'site', seen: '2026-12-24', url: 'https://pusula.test/' } }]);
  const real = require('../src/data/park-candidates.json').firms;
  assert.ok(real.every(([name, site, at, ...rest]) => name.length > 1 && !rest.length && (site === undefined || /^https?:\/\//.test(site)) && (at === undefined || new URL(at).hostname.replace(/^www\./, '') === new URL(site).hostname.replace(/^www\./, ''))));
});

test('technoparks: every park stands somewhere on the map, in its own country', () => {
  const { places } = require('../src/data/park-places.json');
  const ids = new Set(T.PARKS.map((p) => p.id));
  for (const [id, p] of Object.entries(places)) assert.ok(ids.has(id) && /^Q\d+$/.test(p.wikidata) && ['park', 'campus', 'district'].includes(p.at), id);
  const parks = T.placeParks(T.PARKS.map((p) => ({ id: p.id, city: p.city, region: p.region, country: p.country || 'Turkey' })));
  for (const p of parks) {
    assert.ok(Number.isFinite(p.lat) && Number.isFinite(p.lng) && p.at, `${p.id} has a place`);
    if (p.country === 'Turkey') assert.ok(p.lat > 35.8 && p.lat < 42.2 && p.lng > 25.6 && p.lng < 44.9, p.id);
    if (p.country === 'United States') assert.ok(p.lng < -66, p.id);
  }
});

test('map: places closer than the gap become one bubble, and nothing is lost', () => {
  const vm = require('vm'), fs = require('fs'), path = require('path');
  const window = { UI: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'docs', 'map.js'), 'utf8'), { window });
  const points = Array.from({ length: 200 }, (_, i) => ({ key: i, x: (i * 37) % 500, y: (i * 91) % 400, items: Array(1 + (i % 5)) }));
  const groups = window.StartupMap.group(points, (p) => p, 50);
  assert.equal(groups.reduce((n, g) => n + g.points.length, 0), 200);
  assert.equal(groups.reduce((n, g) => n + g.count, 0), points.reduce((n, p) => n + p.items.length, 0));
  assert.ok(groups.length < 100 && groups.every((a, i) => groups.every((b, j) => i === j || Math.hypot(a.x - b.x, a.y - b.y) >= 50)));
});

test('a card that kept another firm\'s title takes its name from its own page', () => {
  const card = (page, title, site) => `<a href="https://bursateknopark.com/firma/${page}/" title="${title}" class="b">Firma Bilgileri</a> <a href="${site}" class="b">Firma Websitesi</a>`;
  const list = T.parse.bursa(card('amaris', 'Yeni Nesil', 'https://amaris.com') + card('seka', 'Sevinç Kardeşler', 'http://www.sevinckardesler.com/') + card('dr-kochers', 'Codemine', 'https://www.veturel.com/') + card('gna-cevre', 'GNA', '#'));
  assert.deepEqual(list.map((c) => c.legal), ['Amaris', 'Sevinç Kardeşler', 'Dr Kochers', 'GNA']);
});

test('the firm is as old as it says itself, not as its entry in the register', () => {
  const { companies } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'technoparks.json'), 'utf8'));
  const year = (id) => companies.find((c) => c.id === id).founded;
  assert.deepEqual(['tp-billur', 'tp-tabit', 'tp-mildmania'].map(year), [1989, 2004, 2013]);
  assert.ok(companies.every((c) => !c.founded || (c.founded > 1800 && c.founded <= new Date().getUTCFullYear())));
});

test('a founding year names who gives it: the site, an association, the park, or a page about it', () => {
  const { yearFrom } = require('../src/technoparks');
  assert.deepEqual(['', 'https://www.rekare.com.tr/a', 'https://www.yasad.org.tr/x', 'https://www.cyberpark.com.tr/b', 'https://www.ekonomist.com.tr/c'].map((u) => yearFrom(u, 'https://rekare.com.tr')), ['website', 'website', 'association', 'park', 'page']);
});

test('technoparks: a brand found on its own website is the firm the park lists with that website', () => {
  const { joinSame, addFound } = require('../src/technoparks');
  const at = { park: 'odtu', by: 'site', seen: '2026-12-29', url: 'https://www.brandy.com' };
  const firm = (id, legalName, website, more = {}) => ({ id, name: legalName.split(' ')[0], legalName, parks: ['odtu'], sector: '', website, founded: null, team: null, incubator: false, ...more });
  const data = () => ({ checkedAt: '2026-12-29', parks: [{ id: 'odtu', name: 'ODTÜ', country: 'Turkey' }], companies: [firm('tp-avezia', 'AVEZİA ELEKTRONİK A.Ş.', 'http://brandy.com')] });
  // Not added a second time.
  const found = addFound(data(), [{ park: 'odtu', legal: 'Brandy', site: 'https://www.brandy.com', proof: at }]);
  assert.deepEqual(found.companies.map((c) => c.id), ['tp-avezia']);
  // Added twice before: joined, the id stays, the registered name too.
  const twice = data();
  twice.companies.push(firm('tp-brandy', 'Brandy', 'https://www.brandy.com', { foundAt: [at] }));
  joinSame(twice);
  assert.equal(twice.companies[1].mergedInto, 'tp-avezia');
  assert.equal(twice.companies[0].legalName, 'AVEZİA ELEKTRONİK A.Ş.');
  assert.equal(twice.parks[0].companies, 1);
  // Another registered firm on the same website stays a firm of its own.
  const two = data();
  two.companies.push(firm('tp-other', 'DIŞTİCA YAZILIM LTD. ŞTİ.', 'https://www.brandy.com', { foundAt: [at] }));
  joinSame(two);
  assert.equal(two.companies[1].mergedInto, undefined);
});
