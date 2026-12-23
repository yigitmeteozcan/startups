const test = require('node:test');
const assert = require('node:assert');
const { CHINA, parseAefPage, parseZhen, people, fetchAef } = require('../src/sources/china');
const { AEF, ZHEN, MIRACLE } = require('../src/data/china');

const aefPage = (name, more = '') => `<div class="portfolio-detail-detail"> <font>•${name} makes robots.&nbsp;<br />• They work. *${name} is the HKAI Lab acceleratee.</font> </div> </div>
  <div class="portfolio-detail-title"> <div class="name">${name} Limited</div> </div>
  <div class="portfolio-detail-website"> <a href="http://www.example.com" target="_blank">x</a> </div>
  ${[['Current fundraising stage:', 'Seed'], ['Investment year:', '2018 - AEF HK Fund 2021 - AEF GBA Fund'], ['Sector:', 'AI / MEDTECH'], ['Founder:', 'Prof. Ada Lam, Ben Wong and Mr. Cai Li'], ['Established in:', '2016']]
    .map(([a, b]) => `<div class="portfolio-detail-info-title">${a}</div> <div class="portfolio-detail-info-detail">${b}</div>`).join(' ')}${more}`;

test('Alibaba’s Hong Kong fund: first investment, founders without titles, no undated round', () => {
  const c = parseAefPage(aefPage('Deneme'));
  assert.deepEqual(c, { name: 'Deneme', website: 'http://www.example.com', description: 'Deneme makes robots. They work.', tags: ['AI', 'Healthcare'], year: '2018', founded: 2016,
    founders: ['Ada Lam', 'Ben Wong', 'Cai Li'].map((name) => ({ name, role: 'Founder' })) });
  assert.equal(parseAefPage('<p>nothing</p>'), null);
  assert.deepEqual(people('Calvin Sio (Founder) Bob Lei (Co-Founder), 余恩源, X').map((p) => p.name), ['Calvin Sio', 'Bob Lei', '余恩源']);
});

test('Alibaba’s Hong Kong fund: country and name by hand, one that was read before is kept', async () => {
  const seen = [];
  const fetchFn = async (url) => { seen.push(url); return { ok: true, text: async () => (/details/.test(url) ? aefPage('viAct Tech') : '<a href="/en/portfolio/hk/details/65"></a><a href="/en/portfolio/hk/details/9999"></a>') }; };
  const known = new Map([['https://www.ent-fund.org/en/portfolio/hk/details/9999', { name: 'Known', description: 'Was here.', website: 'https://known.test', founded: 2011, extra: { country: 'China' } }]]);
  const list = await fetchAef({ fetchFn, known, wait: 0 });
  const one = list.find((c) => c.sourceUrl.endsWith('/65'));
  assert.deepEqual([one.name, one.extra.country, one.year, one.founded], ['viAct', 'Hong Kong', 2018, 2016]);
  const two = list.find((c) => c.sourceUrl.endsWith('/9999'));
  if (!seen.some((u) => u.endsWith('/9999'))) assert.deepEqual([two.name, two.description, two.founded], ['Known', 'Was here.', 2011]);
});

test('ZhenFund: the literal in the page is read as text; an American company stays American', () => {
  const html = '<script>__sveltekit_abc = {}; x.resolve(1, () => [[{id:"1",name:"Horizon",logo:"https://a.test/x?y=1,z:2",intro:"Chips for \\"cars\\" {AI}: robots",website:"https://h.test",relatedStories:[{title:"a",url:"b"}]},{id:"2",name:"HeyGen ",intro:"AI video",website:"https://www.heygen.com/"}]])</script>';
  const list = parseZhen(html);
  assert.deepEqual(list.map((c) => [c.name, c.country, c.status || '', c.website]), [['Horizon Robotics', 'China', 'public', 'https://h.test'], ['HeyGen', 'United States', '', 'https://www.heygen.com/']]);
  assert.equal(list[0].description, 'Chips for "cars" {AI}: robots');
  assert.deepEqual(parseZhen('<p>moved</p>'), []);
});

test('MiraclePlus: the twelve on its page, with the Chinese name to find them by', async () => {
  const list = await CHINA.miracleplus();
  assert.equal(list.length, MIRACLE.length);
  for (const c of list) assert.ok(c.name && c.description && c.tags.length && c.extra.country === 'China', c.name);
  assert.match(list.find((c) => c.name === 'SiliconFlow').description, /硅基流动/);
});

test('what is kept by hand has only known fields', () => {
  for (const [key, f] of [...Object.entries(AEF), ...Object.entries(ZHEN)]) {
    for (const k of Object.keys(f)) assert.ok(['name', 'country', 'city', 'status', 'website', 'founders', 'tags'].includes(k), `${key}: ${k}`);
    if (f.city) assert.ok(f.country, `${key}: a city without its country`);
  }
});
