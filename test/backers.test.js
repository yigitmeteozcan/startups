const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../src/sources/backers');

test('names in capitals are written the way the text writes them', () => {
  assert.equal(B.spoken('ACCEXIBLE', 'Accexible is a startup'), 'Accexible');
  assert.equal(B.spoken('SCIENCE FOR CHANGE'), 'Science for Change');
  assert.equal(B.spoken('ADN INSTITUT'), 'ADN Institut');
  assert.equal(B.spoken('NDA'), 'NDA');
  assert.equal(B.spoken('iPhone Lab'), 'iPhone Lab');
});

test('a CSV that comes in pieces: quotes, commas and line breaks inside cells', async () => {
  const text = 'a,b\r\n"x, ""y""","1\n2"\nlast,';
  for (const size of [1, 3, 100]) {
    const pieces = []; for (let i = 0; i < text.length; i += size) pieces.push(Buffer.from(text.slice(i, i + size)));
    const rows = []; for await (const r of B.csvRows(pieces)) rows.push(r);
    assert.deepEqual(rows, [['a', 'b'], ['x, "y"', '1\n2'], ['last', '']]);
  }
});

test('SBIR: young product companies only, and no person’s contact details', async () => {
  const head = ['Company', 'Award Title', 'Agency', 'Branch', 'Phase', 'Program', 'Tracking', 'Contract', 'Start', 'End', 'Sol', 'Year', 'Topic', 'Award Year', 'Award Amount', 'Duns', 'HUBZone', 'Disadvantaged', 'Woman', 'Number Employees', 'Company Website', 'Address1', 'Address2', 'City', 'State', 'Zip', 'Abstract', 'Contact Name', 'Contact Email'];
  const row = (o) => head.map((k) => ({ Agency: 'National Science Foundation', Phase: 'Phase I', 'Award Year': '2023', 'Award Amount': '$250,000.00', 'Number Employees': '4', City: 'NEW YORK', State: 'NY', 'Contact Name': 'Jane Doe', 'Contact Email': 'jane@acme.com', ...o }[k] || ''));
  const list = await B.readSbir([head,
    row({ Company: 'ACME ROBOTICS, INC.', 'Award Title': 'SBIR Phase I: A robot arm', 'Company Website': 'acme.com' }),
    row({ Company: 'Acme Robotics Inc', 'Award Title': 'A better robot arm', 'Company Website': 'acme.com', 'Award Year': '2024', Phase: 'Phase II' }),
    row({ Company: 'Old Labs Inc', 'Award Year': '2009', 'Company Website': 'old.com' }), row({ Company: 'Old Labs Inc', 'Company Website': 'old.com' }),
    row({ Company: 'Smith Consulting LLC', 'Company Website': 'smith.com' }),
    row({ Company: 'No Site Inc' }),
    row({ Company: 'Big Co', 'Number Employees': '400', 'Company Website': 'big.com' }),
  ]);
  assert.equal(list.length, 1);
  const [c] = list;
  assert.deepEqual([c.name, c.website, c.location, c.year, c.teamSize], ['Acme Robotics', 'https://acme.com', 'New York, New York, United States', 2023, 4]);
  assert.deepEqual(c.award, { title: 'A better robot arm', agency: 'NSF', phase: 'Phase II', year: 2024, count: 2, amountUsd: 500000 });
  assert.ok(!/jane|@/i.test(JSON.stringify(list)));
});

test('Catalonia: the page of a startup, with a real city and without the street', () => {
  const c = B.parseCataloniaPage(`<div id="content-frame"><strong class="company-name">X SL</strong><br> Carrer Major, 1 08901 HOSPITALET DE LLOBREGAT, L' <span><a href="https://x.io/">x</a></span></p>
    <a class="web" href="https://x.io/">Web</a><a class="twitter" href="http://">T</a>
    <div class="description-container"><p>We make x.</p></div>
    <span class="industries information-item">Industries: <strong>Healthtech</strong>, ICT &amp; Electronics </span><span class="technologies information-item">Technologies: <strong>AI &amp; Big Data</strong> </span>
    <span class="founded information-item">Founded: <strong>2017</strong></span><strong id="fundingStageTxt" value="3"></strong><strong id="employeesTxt" value="7"></strong>`);
  assert.equal(c.website, 'https://x.io/');
  assert.equal(c.twitter, '');
  assert.deepEqual(c.tags, ['Healthtech', 'Electronics', 'AI', 'Data']);
  assert.deepEqual([c.founded, c.teamSize, c.stage], [2017, 7, undefined]);
  assert.ok(!/Carrer/.test(JSON.stringify(c)));
});

test('funds that ask not to copy their texts: facts only', () => {
  const [c] = B.parseA16z('<script>window.x = [{"id":"1","title":"Boltz","web":"https:\\/\\/boltz.com","socials":[{"url":"https:\\/\\/x.com\\/boltz_bio"}],"stage":["seed"],"founders":"Ann Lee, Bob Ray","overview":"Their [own] text"}];</script>');
  assert.deepEqual([c.name, c.website, c.twitter, c.stage, c.founders.length], ['Boltz', 'https://boltz.com', 'https://x.com/boltz_bio', 'Seed', 2]);
  assert.ok(!JSON.stringify(c).includes('Their'));
});

test('rounds on a page of the Catalan directory: sum, month, round and who', () => {
  const at = (head, kind, who) => `<span><h3>${head}</h3><p class="percent"><strong>${kind}</strong></p><p><strong>Investors:</strong> ${who}</p></span>`;
  const { raised } = B.parseCataloniaPage(`<div id="content-frame"><div class="container funding"><h2>Funding</h2><div>${[
    at('<strong>9.4M €</strong> (March 2022)', 'Minority stake unknown %', 'Runa capital, Plug and Play, Kibo VenturesK Fund, Business angels, ALBERT ARMENGOL'),
    at('(October 2026)', 'Early VC', 'Cdti; Pablo MartinDemium Capital and other small investors'),
    at('<strong>0.3M €</strong> (July 2020)', 'Capital', 'n.a.'), at('(May 2019)', 'Capital', 'N/A'),
  ].join('')}<p class="small-letter">Source</p></div></div></div>`);
  assert.deepEqual(raised, [
    { date: '2026-10', stage: 'Early VC', amountEur: null, investors: ['CDTI', 'Pablo Martin', 'Demium Capital'] },
    { date: '2022-03', stage: '', amountEur: 9400000, investors: ['Runa capital', 'Plug and Play', 'Kibo Ventures', 'K Fund', 'Albert Armengol'] },
    { date: '2020-07', stage: '', amountEur: 300000, investors: [] },
  ]);
});
