'use strict';
const test = require('node:test');
const assert = require('node:assert');
const E = require('../src/sources/eic');

const project = (id, org, x = {}) => ({
  id, acronym: 'ACRO', title: 'Highly efficient open silicon for servers', teaser: '', objective: x.objective || `${org.legalName} develops chips for servers that need half the power.`,
  ecSignatureDate: x.date || '2024-05-02', keywords: 'semiconductor',
  relations: { associations: [
    { contenttype: 'call', identifier: x.call || 'HORIZON-EIC-2023-ACCELERATOR-01' },
    { contenttype: 'organization', id: org.id || '1', legalName: org.legalName, shortName: org.shortName, vatNumber: 'FR123', address: { city: org.city || 'MAISONS LAFFITTE', country: org.country || 'FR', street: '1 RUE X' }, relations: { categories: [{ code: org.kind || '/PRC' }] }, attributes: { type: 'coordinator', netEcContribution: '2119768.92' } },
  ] },
});

test('registered names become the names people know', () => {
  const names = { 'FOLLOWHEALTH SL': 'FOLLOWHEALTH', 'SAS UPMEM': 'UPMEM', 'SENSIUS BV': 'SENSIUS', 'KAFFE BUENO APS': 'KAFFE BUENO', 'Company, S.A.': 'Company', 'AGRIVI DOO ZA PROIZVODNJU TRGOVINU I USLUGE': 'AGRIVI', 'Ferroamp Elektronik AB (publ)': 'Ferroamp Elektronik', SA: 'SA' };
  for (const [legal, name] of Object.entries(names)) assert.equal(E.trim(legal), name);
  assert.equal(E.nameOf({ legalName: 'SIPEARL' }, 'SiPearl was spun off from the European Processor Initiative.'), 'SiPearl');
  assert.equal(E.nameOf({ legalName: 'KAFFE BUENO APS' }, 'Upcycling coffee.'), 'Kaffe Bueno');
});

test('one project: startup, grant and town, but no VAT number, street or people', () => {
  const [c] = E.toCompanies([project('190', { legalName: 'SIPEARL' }, { objective: 'SiPearl develops chips for servers that need half the power.' })]);
  assert.equal(c.name, 'SiPearl');
  assert.equal(c.description, 'SiPearl develops chips for servers that need half the power.');
  assert.equal(c.location, 'Maisons Laffitte, France');
  assert.equal(c.program, 'EIC Accelerator');
  assert.deepEqual(c.grants, [{ date: '2024-05-02', amountEur: 2119769, program: 'EIC Accelerator', project: 'ACRO', url: 'https://cordis.europa.eu/project/id/190' }]);
  assert.ok(!/FR123|RUE X/.test(JSON.stringify(c)));
});

test('two grants are one startup, phase 1 and universities are left out', () => {
  const org = { legalName: 'SENSIUS BV', country: 'NL' };
  const list = E.toCompanies([
    project('1', org, { date: '2018-01-05', call: 'H2020-SMEINST-2-2016-2017' }), project('2', org, { date: '2023-03-01' }),
    project('3', { id: '9', legalName: 'SMALL SL' }, { call: 'H2020-SMEINST-1-2014' }), project('4', { id: '8', legalName: 'UNIVERSITY', kind: '/HES' }),
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].year, 2018);
  assert.deepEqual(list[0].grants.map((g) => g.program), ['EIC Accelerator', 'SME Instrument Phase 2']);
});

test('a daily read only adds: it stops at the first page without news and keeps the rest', async () => {
  const before = E.toCompanies([project('1', { legalName: 'OLDER BV' })]).map((c) => ({ ...c, website: 'https://old.example' }));
  const asked = [];
  const fetchFn = async (url) => {
    asked.push(url);
    const p = Number(new URL(url).searchParams.get('p'));
    const hits = p === 1 ? [project('2', { id: '2', legalName: 'NEW BV' }), project('5', { legalName: 'OLDER BV' }, { date: '2026-01-01' })] : [project('1', { legalName: 'OLDER BV' })];
    return { ok: true, json: async () => ({ content: { header: { totalPages: 9 }, hits: hits.map((source) => ({ source })) } }) };
  };
  const list = await E.fetchEic(fetchFn, before);
  assert.equal(asked.length, 2);
  assert.equal(list.length, 2);
  const old = list.find((c) => c.name === 'Older');
  assert.equal(old.website, 'https://old.example');
  assert.equal(old.grants.length, 2);
  assert.equal(old.year, 2024);
});
