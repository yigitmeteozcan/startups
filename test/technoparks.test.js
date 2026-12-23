const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const T = require('../src/technoparks');
const { nearby } = require('../src/near');

test('technoparks: a registered name becomes a short one, and stays beside it', () => {
  const short = (legal, site) => T.entry('x', { legal, site }, '').name;
  assert.equal(short('DENTSOFT TEKNOLOJİ YAZILIM VE DANIŞMANLIK HİZMETLERİ A.Ş.', 'http://dentsoft.com.tr'), 'Dentsoft');
  assert.equal(short('ODEON YAZILIM VE TEKNOLOJİ A.Ş.'), 'Odeon Yazılım');
  assert.equal(short('3-D BİLİŞİM TEKNOLOJİLERİ DANIŞMANLIK VE TEKNİK SERVİS ANONİM ŞİRKETİ SARIYER ŞUBESİ'), '3-D Bilişim Teknolojileri');
  assert.equal(short('Skytech ROBOTIK TEKNOLOJILERI ANONIM SIRKETI'), 'Skytech Robotik Teknolojileri');
  assert.equal(short('Cypher Games'), 'Cypher Games');
  assert.equal(T.entry('x', { legal: 'ODEON YAZILIM VE TEKNOLOJİ A.Ş.' }, '').legalName, 'ODEON YAZILIM VE TEKNOLOJİ A.Ş.');
  // I can stand for ı or i: a word that could be either keeps its capitals.
  assert.equal(short('INNOBIOTA ARGE VE İNOVASYON LTD. ŞTİ.'), 'INNOBIOTA Arge');
});

test('technoparks: people are left out', () => {
  assert.equal(T.withoutPeople('AHMET ÖRNEK'), '');
  assert.equal(T.withoutPeople('MEHMET ÖRNEK-DENEME YAZILIM'), 'DENEME YAZILIM');
  assert.equal(T.withoutPeople('DENEME BİLİŞİM AHMET ÖRNEK MEHMET ÖRNEK KOLLEKTİF ŞİRKETİ'), 'DENEME BİLİŞİM');
  assert.equal(T.withoutPeople('Uğur Yazılım'), 'Uğur Yazılım');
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
  assert.equal(T.siteOf('http://https://www.fev.com/en/'), 'https://www.fev.com/en/');
  for (const x of ['', 'yok', 'info@acme.com', 'https://www.linkedin.com/company/acme', 'https://odtuteknokent.com.tr']) assert.equal(T.siteOf(x), '', x);
});

test('technoparks: the lists as the parks write them', () => {
  assert.deepEqual(T.parse.bilisim(`<div class="ndr-grid-item" title='Acme'> <a class="firma_link" href="https://acme.com"> <h3>Acme</h3> </a> </div><div class="ndr-grid-item" title='Solo'> <div><h3>Solo</h3></div></div>`), [{ legal: 'Acme', site: 'https://acme.com' }, { legal: 'Solo', site: undefined }]);
  assert.deepEqual(T.parse.istanbul('<div class="item hideme kulucka nm_a"><div class="text"> <span>Acme</span> <i>Health Sciences Technologies</i></div></div>'), [{ legal: 'Acme', sector: 'Health Sciences Technologies', incubator: true }]);
  assert.deepEqual(T.parse.gosb('<a href="/firmalar/acme" class="company-list__card company-list__card--girisim-ofisi" ><h2>Acme</h2></a>'), [{ legal: 'Acme', page: '/firmalar/acme', incubator: true }]);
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
  assert.equal((await run('2026-12-03')).checkedAt, '2026-12-01'); // once a week
  const later = await run('2026-12-10');
  assert.equal(later.companies.length, 6);
  assert.equal(later.companies.find((c) => c.name === 'Aaa').leftAt, '2026-12-10');
  assert.deepEqual(later.companies.map((c) => c.id), first.companies.map((c) => c.id));
  names = ['Bbb']; // a broken page is not an empty park
  assert.equal((await run('2026-12-20')).companies.filter((c) => !c.leftAt).length, 5);
});

test('technoparks: never among the startups, and no contact details', () => {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'technoparks.json'), 'utf8'));
  assert.ok(data.companies.length > 2000);
  assert.equal(new Set(data.companies.map((c) => c.id)).size, data.companies.length);
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'all.json'), 'utf8'));
  const ids = new Set(all.map((c) => c.id));
  assert.ok(!all.some((c) => c.id.startsWith('tp-')));
  for (const c of data.companies) {
    assert.ok(!c.companyId || ids.has(c.companyId), c.id);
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
