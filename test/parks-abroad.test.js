'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { PARKS_ABROAD, abroad, shortEnglish, parse } = require('../src/parks-abroad');
const { updateTechnoparks, completeTechnoparks } = require('../src/technoparks');

const row = (name, type, field, site) => `<tr data-id="1"><td class="rpx-name">${name}</td><td>${type}</td><td>${field}</td><td>60 Drive</td><td>${site}</td></tr>`;

test('Illinois: startups, large firms, and nobody who is no company', () => {
  const list = parse.illinois([
    row('Boston Bioprocess', 'EnterpriseWorks Incubator, Startup', 'AgTech', 'bostonbioprocess.com'),
    row('Deere Lab', 'Corporate Innovation Site', 'Software, AI and Analytics', 'deere.com'),
    row('Cline Center', 'University Affiliates', 'Software, AI and Analytics', 'x.edu'),
    row('Chesterbrook Academy', '', 'Other', 'chesterbrookacademy.com'),
    row('SolarMantle', 'EnterpriseWorks Incubator, Startup', 'Sustainability', 'greentownlabs.com'),
  ].join(''));
  assert.deepEqual(list.map((c) => [c.legal, c.site, c.sector, c.incubator, c.startup, c.corporate]), [
    ['Boston Bioprocess', 'bostonbioprocess.com', 'Food & Agriculture', true, true, false],
    ['Deere Lab', 'deere.com', 'Software', false, false, true],
    ['SolarMantle', '', 'Energy & Climate', true, true, false], // the link is somebody else's
  ]);
});

test('Huntsville: the field and the incubator from its categories, hotels and offices left out', () => {
  const fields = new Map([[1, 'Aerospace/Defense'], [2, 'Hospitality/Living'], [3, 'I²C Company/Hub'], [4, 'Cybersecurity/IT']]);
  const t = (title, ...cats) => ({ title: { rendered: title }, link: `https://x/${title}`, tenant_category: cats });
  const list = parse.cummings(JSON.stringify([t('Blue Origin', 1), t('The Westin', 2), t('CyberProtex LLC', 3, 4), t('Viasat', 3, 4), t('Internal Revenue Service', 1)]), fields);
  assert.deepEqual(list.map((c) => [c.legal, c.sector, c.incubator]), [['Blue Origin', 'Aerospace', false], ['CyberProtex LLC', 'Cyber Security', true], ['Viasat', 'Software', false]]);
  assert.equal(parse.cummingsPage('<a class="b" target="_blank" href="https://www.5sr-hsv.com/"> Visit Website </a>').site, 'https://www.5sr-hsv.com/');
});

test('Florida: name and website of each startup in the incubator', () => {
  const list = parse.fau('<a  class="fl-module fl-module-box x" href="https://bankirr.com/" target="_blank"><div><h3 class="uabb-infobox-title">BANKIRR</h3></div></a><a class="fl-module fl-module-box y" href="https://penti.ai/"><h3 class="uabb-infobox-title">Penti</h3></a>');
  assert.deepEqual(list.map((c) => [c.legal, c.site]), [['Bankirr', 'https://bankirr.com/'], ['Penti', 'https://penti.ai/']]);
});

test('English names lose the legal form, nothing else', () => {
  assert.equal(shortEnglish('OASYS, Inc.'), 'OASYS');
  assert.equal(shortEnglish('Integrated Solutions for Systems, Inc. (IS4S)'), 'Integrated Solutions for Systems');
  assert.equal(shortEnglish('INNOVATION Labs LLC'), 'INNOVATION Labs'); // no Turkish ı
  assert.equal(shortEnglish('Brand, Blackwell & Company, P.C.'), 'Brand, Blackwell & Company');
});

test('the same name in Turkey and the US stays two companies, with rounds of their own', async () => {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'parks-'));
  fs.mkdirSync(path.join(rootDir, 'data'));
  const five = (names) => names.map((legal) => ({ legal }));
  const parks = [
    { id: 'odtu', name: 'ODTÜ', city: 'Ankara', url: 'x', read: async () => five(['Milsoft', 'Kestrel Robotik', 'Helixon', 'Bir Şirket', 'Iki Şirket']) },
    { ...PARKS_ABROAD[0], read: async () => [...five(['Helixon', 'Alpha One', 'Beta Two', 'Gamma Three']), { legal: 'INFINITY Bio, Inc.', startup: true }] },
  ];
  const run = () => updateTechnoparks({ rootDir, parks, wait: 0, force: true, log: () => {}, fetchFn: async () => ({ ok: true, text: async () => '' }) });
  await run();
  await run();
  const rounds = [{ company: 'Helixon', country: 'United States', date: '2026-01-02', amountEur: 5, url: 'u' }];
  const data = completeTechnoparks(rootDir, [], {}, rounds, {});
  const twins = data.companies.filter((c) => c.name === 'Helixon');
  assert.equal(twins.length, 2);
  assert.equal(new Set(twins.map((c) => c.id)).size, 2);
  assert.deepEqual(twins.map((c) => [abroad(c), Boolean(c.raised)]).sort(), [['', false], ['United States', true]]);
  const bio = data.companies.find((c) => c.legalName === 'INFINITY Bio, Inc.');
  assert.equal(bio.name, 'INFINITY Bio');
  assert.equal(bio.young, true, 'the park calls it a startup');
  assert.deepEqual(data.parks.filter((p) => !p.partial).map((p) => [p.id, p.country]), [['odtu', 'Turkey'], ['us-illinois', 'United States']]);
  fs.rmSync(rootDir, { recursive: true });
});

test('a park that links to somebody else gives no website, and a misspelt name is put right', () => {
  const page = (title, site) => `<title>${title} - Cummings Research Park</title><a href="${site}">Visit Website</a>`;
  assert.equal(parse.cummingsPage(page('Pro V&amp;V', 'https://www.capstoneresearchcorp.com/')).site, '');
  assert.equal(parse.cummingsPage(page('Capstone Research', 'https://www.capstoneresearchcorp.com/')).site, 'https://www.capstoneresearchcorp.com/');
  const [t] = parse.cummings(JSON.stringify([{ title: { rendered: 'Sonanalysts' }, link: 'x', tenant_category: [1] }]), new Map([[1, 'Technology/R&amp;D']]));
  assert.deepEqual([t.legal, t.sector], ['Sonalysts', '']);
});
